/* Lesson 04.1 — Saving and capital. Source of truth: docs/lessons/04.1-knowledge.md */
(function () {
const LESSON_TITLES = { '01.1': '国民账户与部门', '02.1': '商品市场与乘数', '04.2': '索洛模型', '04.3': '技术与 TFP', '04.4': '人口与分配', '05.3': '跨期消费与投资', '06.2': '全球资本流动', '07.2': '财政与债务动态' };
const jump = (prefix, ids) => ({ type: 'custom', render(w, K) {
  const row = K.h('div', 'links', null, w);
  K.h('span', 'muted small', prefix, row);
  ids.forEach(id => { const b = K.h('button', 'link', `→ ${id} ${LESSON_TITLES[id]}`, row); b.type = 'button'; b.onclick = () => { location.hash = '#/' + id; }; });
} });

/* ---------- 数据（取自已核数据，访问日期 2026-12-06） ---------- */
// FRED A939RX0Q048SBEA 年均值（四季算术平均），chained 2017 $，1947–2025
const US_PC = { 1947:15158,1948:15512,1949:15162,1950:16206,1951:17216,1952:17615,1953:18140,1954:17720,1955:18653,1956:18718,1957:18772,1958:18324,1959:19264,1960:19365,1961:19538,1962:20419,1963:21004,1964:21910,1965:23043,1966:24282,1967:24678,1968:25634,1969:26175,1970:25923,1971:26440,1972:27533,1973:28812,1974:28394,1975:28061,1976:29288,1977:30336,1978:31678,1979:32322,1980:31869,1981:32354,1982:31468,1983:32611,1984:34667,1985:35793,1986:36698,1987:37627,1988:38844,1989:39892,1990:40192,1991:39617,1992:40470,1993:41048,1994:42187,1995:42811,1996:43910,1997:45318,1998:46802,1999:48485,2000:49914,2001:49893,2002:50260,2003:51189,2004:52681,2005:54014,2006:54994,2007:55560,2008:55105,2009:53212,2010:54188,2011:54603,2012:55422,2013:56172,2014:57138,2015:58363,2016:58968,2017:60001,2018:61418,2019:62676,2020:61127,2021:64828,2022:66037,2023:67412,2024:68788,2025:70020 };
// PWT 11.0 rgdpna/pop（2021 US$），节点年份
const PWT_YEARS = [1960, 1965, 1970, 1975, 1980, 1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020, 2023];
const PWT = {
  USA: [21061, 25051, 28187, 30472, 34784, 38915, 43722, 46882, 55171, 59565, 59466, 63509, 65783, 72718],
  KOR: [1901, 2143, 3077, 4511, 6423, 9399, 14602, 21483, 27716, 34581, 41992, 46864, 51538, 56283],
  CHN: [463, 467, 508, 608, 777, 1196, 1610, 2713, 3944, 6100, 10103, 14322, 18527, 21825],
  ARG: [15918, 17349, 19693, 20925, 21603, 18054, 16523, 20550, 21993, 22962, 27693, 28298, 23568, 26754]
};
const l2 = x => Math.log(x) / Math.LN2;
const f1 = (x, d = 1) => (x < 0 ? '−' : '') + Math.abs(x).toFixed(d);
const wan = x => (x >= 10000 ? (x / 10000) + '万' : String(Math.round(x)));

/* 每工人资本动态：k_{t+1} = (1−δ)k_t + s·√k_t（示意：f(k)=√k，N=1） */
const kpath = (k0, s, d, T) => { const a = [k0]; for (let t = 0; t < T; t++) { const k = a[t]; a.push((1 - d) * k + s * Math.sqrt(k)); } return a; };

Atlas.register({
  id: '04.1',
  gloss: {
    GGDC: ['Groningen Growth and Development Centre', '格罗宁根增长与发展中心', '荷兰格罗宁根大学的研究中心，托管 Penn World Table。'],
    S_p: ['Private saving', '私人储蓄', 'S_p = Y − T − C：家庭与企业的可支配收入减消费。'],
    S_g: ['Public saving', '公共储蓄', 'S_g = T − G：政府税收减购买；为负即预算赤字。'],
    I_g: ['Gross government investment', '政府总投资', '政府对固定资本的总支出（本课表中的一列）。'],
    GSAVE: ['FRED series: Gross Saving', '国民总储蓄（FRED 序列）', 'BEA 数据，十亿美元，季调年率，季度。'],
    GGSAVE: ['FRED series: Gross Government Saving', '政府总储蓄（FRED 序列）', '十亿美元，季调年率；FRED 页面标题与单位已核（2026-12-06）。'],
    GPDIA: ['FRED series: Gross Private Domestic Investment (annual)', '私人国内总投资（FRED 年度序列）', 'BEA 数据，十亿美元，年度，含存货与住宅投资。'],
    NETFI: ['FRED series: Balance on Current Account, NIPA\'s', '经常账户余额（NIPA 口径，FRED 序列）', '十亿美元，季调年率，季度；本课用年内四季平均。'],
    A024RC1A027NBEA: ['FRED series: Consumption of fixed capital: Private', '私人固定资本消耗（FRED 序列）', '十亿美元，年度，未季调。'],
    A782RC1A027NBEA: ['FRED series: Gross government investment', '政府总投资（FRED 序列）', '十亿美元，年度。'],
    A939RX0Q048SBEA: ['FRED series: Real gross domestic product per capita', '实际人均 GDP（FRED 序列）', '2017 年链式美元，季调年率，季度，BEA 来源。'],
    K1TTOTL1ES000: ['FRED series: Current-Cost Net Stock of Fixed Assets', '固定资产净存量，现行成本（FRED 序列）', '百万美元，年末；“Total”的具体资产构成页面未写明。'],
    'NY.GDP.PCAP.PP.KD': ['WDI: GDP per capita, PPP (constant 2021 international $)', '人均 GDP（PPP，2021 不变国际元）', '世界银行 WDI 指标代码。'],
    rgdpna: ['PWT: Real GDP at constant 2021 national prices', '2021 国家不变价实际 GDP', '各国自己的不变价 GDP（百万 2021 美元），用于比较各国自身随时间的增长。'],
    rgdpo: ['PWT: Output-side real GDP at chained PPPs', '产出侧链式 PPP 实际 GDP', '百万 2021 美元；早期跨国水平对个别国家不稳，本课不用于早期水平比较。'],
    cgdpo: ['PWT: Output-side real GDP at current PPPs', '产出侧现价 PPP GDP', '用当年 PPP 换算的产出侧 GDP。'],
    cn: ['PWT: Capital stock at current PPPs', '现价 PPP 资本存量', 'PWT 的资本存量变量。'],
    emp: ['PWT: Number of persons engaged', '就业人数', '百万人；含自雇与家庭帮工。'],
    pop: ['PWT: Population', '人口', '百万人。'],
    delta: ['PWT: Average depreciation rate of the capital stock', '资本存量平均折旧率', 'PWT 变量；注意与模型中的常数 δ 不同。'],
    csh_i: ['PWT: Share of gross capital formation at current PPPs', '总资本形成占比', '现价 PPP 下总资本形成占 GDP 的比重。'],
    labsh: ['PWT: Share of labour compensation in GDP at current national prices', '劳动报酬占 GDP 份额', 'PWT 定义；1 − labsh 不能直接读作资本弹性。'],
  },
  summary: '长期里产出由供给决定：K 与 N 通过生产函数产出 Y，储蓄率为 s 的经济把一部分产出变成投资，投资在扣除折旧后积累成资本。本课先学增长率与 70 法则、读美国与跨国的增长事实，再写出生产函数、资本积累方程与储蓄会计，最后推出 Δk = s f(k) − δk，看清为什么资本积累自己会放慢——稳态与收敛留给 04.2。',
  objectives: [
    '用 g = X_t/X_{t−1} − 1 与对数近似计算增长率，推出并正确使用 70 法则及其误差',
    '读懂美国人均实际 GDP 与 PWT 跨国数据：区分水平差与增长率差，并说出数据口径的限制',
    '写出 Y = F(K, N)，区分规模报酬不变与边际报酬递减，由 CRS 推出 y = f(k)',
    '写出 K_{t+1} = (1−δ)K_t + I_t，区分总投资与净投资；区分私人/公共/国民储蓄，说清 S = I 何时是恒等式、何时是因果叙述',
    '推出 k_{t+1} = (1−δ)k_t + s f(k_t) 与 Δk = s f(k) − δk，读“储蓄曲线 vs 折旧线”图，解释资本积累为何放慢',
    '说明同一个“储蓄”在短期（需求决定）与长期（供给决定）里因果方向为何相反'
  ],
  prerequisites: ['01.1', '01.2', '01.3', '02.1'],
  blanchard: 'Blanchard《Macroeconomics》8e 中“长期”部分讲授的主题范围：增长的事实、储蓄与资本积累对产出的作用（本课未查阅原文，章节号未核实，只按主题对应；符号 Y, K, N, F, δ, s, k, y 为通用教材记号，推导步骤按标准做法自行写出）',
  sections: [
    /* ============ 1. overview ============ */
    { id: 'map', title: '整体地图：储蓄如何长成资本，资本又如何长成产出', lead: '长期里，产出由供给决定：K 与 N 经生产函数产出 Y；储蓄把产出的一部分变成投资，投资扣掉折旧才是新增资本。这条环既有正反馈（Y→S→I→K→Y），也有自己的刹车（折旧与递减报酬）。',
      blocks: [
        { type: 'text', paragraphs: [
          '先看整体图：点任何方框或箭头读解释，方框可跳到对应章节。图里的箭头有的是**恒等式**（一定成立，如 I→K 的积累方程），有的是**行为假设**（如 Y→S 的 S = sY），有的是**长期均衡叙述**（S→I，只在封闭、Y 由供给决定时才能当因果读）——这三者在本课里反复被区分。',
          '本课刻意不展开：稳态 k*、黄金律与收敛速度 → 04.2；技术 A、TFP 与增长核算 → 04.3；人口增长 n、人力资本与分配 → 04.4；消费者为何储蓄 → 05.3；开放经济的储蓄—投资缺口 → 06.2；政府债务动态 → 07.2。本课把 A 与 N 固定，s 与 δ 取常数。'] },
        jump('刻意不展开的内容，点击跳转：', ['04.2', '04.3', '04.4', '05.3', '06.2', '07.2']),
        { type: 'diagram', title: '本课系统总览（长期、供给视角）', question: '储蓄从哪里来、通过哪条边变成资本？哪些边是恒等式，哪条边是自限的刹车？',
          w: 780, h: 480, fontSize: 15,
          zones: [{ x: 8, y: 20, w: 215, h: 440, label: '外生与折旧' }, { x: 235, y: 20, w: 190, h: 440, label: '生产' }, { x: 437, y: 20, w: 335, h: 440, label: '储蓄与投资' }],
          nodes: [
            { id: 'N', x: 115, y: 90, w: 150, label: '劳动 N', sub: '本课取常数', kind: 'stock', goto: 'production', info: { what: '就业人数（标准化为工人数）。本课固定不变；N 增长的影响留给 04.4。', formula: 'k = K/N', assumption: '没有人口增长、没有劳动力参与率变化。', counter: 'n ≠ 0 时有效折旧变为 δ + n（只作预告，04.2/04.4 推导）。' } },
            { id: 'A', x: 115, y: 190, w: 150, label: '技术 A', sub: '固定；04.3', kind: 'shock', info: { what: '技术水平隐含在 F 的形状里。本课不让它变化，只为了单独看资本积累。', assumption: '技术固定。', counter: '长期人均增长在这一模型里若无技术进步会停下来，这是 04.2/04.3 的主题；本课不下结论。' } },
            { id: 'dK', x: 115, y: 360, w: 150, label: '折旧 δK', sub: '流量', kind: 'var', goto: 'accum', info: { what: '当期因磨损、老化而损失的资本，等于 δ 乘以期初存量。', formula: 'δK_t', assumption: 'δ 为常数（几何折旧）；这是技术假设，不是统计量 CFC。', counter: '实际折旧率因资产而异：PWT 的美国 delta 1960 为 0.0324，2023 为 0.0479。' } },
            { id: 'Y', x: 330, y: 140, w: 140, label: '产出 Y', sub: 'Y = F(K, N)', kind: 'var', goto: 'production', info: { what: '实际 GDP（本课模型中的总量产出，流量）。长期里要素被充分使用，Y 由供给决定。', formula: 'Y = F(K, N)', assumption: '要素充分利用；短期需求不起作用。', counter: '短期（02.1）里 Y 由需求决定。' } },
            { id: 'K', x: 330, y: 330, w: 140, label: '资本存量 K', sub: '存量', kind: 'stock', goto: 'accum', info: { what: '累计的生产性实物资产（机器、厂房、基础设施、住房）。存量，在期初度量。', formula: 'K_{t+1} = (1−δ)K_t + I_t', assumption: '资本可加总成一个数；总量生产函数是宏观近似。', counter: '资本异质、度量依赖价格或不变价；历史上有争议，本课不展开。' } },
            { id: 'C', x: 540, y: 80, w: 110, label: '消费 C', kind: 'var', goto: 'saving', info: { what: '家庭消费支出。在固定 Y、G 下，储蓄多一单位意味着消费少一单位。', formula: 'Y = C + S + G', assumption: 'Y、G 给定。', counter: 'Y 内生时（短期），C 的变动由 02.1 的乘数决定。' } },
            { id: 'S', x: 540, y: 220, w: 130, label: '国民储蓄 S', sub: 'S = sY（假设）', kind: 'var', goto: 'saving', info: { what: '收入中既不消费也不被政府购买的部分；会计上 S ≡ Y − C − G。', formula: 'S ≡ Y − C − G；行为假设 S = sY', assumption: '储蓄率 s 为常数是第一近似。', counter: 's 随收入、利率、人口结构、制度而变（05.3/04.4）；美国总储蓄/GDP 1960 年 23.4%，2024 年 17.3%。' } },
            { id: 'I', x: 540, y: 400, w: 110, label: '投资 I', sub: '流量', kind: 'var', goto: 'saving', info: { what: '对新资本品的总支出（NIPA 口径含住宅与存货），是流量。买股票不算。', formula: '封闭：I = S', assumption: '封闭经济时 I = S 是事后恒等式。', counter: '开放经济里 S − I = CA，国内投资可由国外储蓄融资。' } },
            { id: 'F', x: 705, y: 400, w: 110, label: '国外储蓄', sub: '开放；06.x', kind: 'actor', info: { what: '开放经济里国外净借给本国的资金，等于经常账户赤字。', formula: 'I = S − CA', assumption: '忽略资本转移与统计误差。', counter: '美国 2024：S − 国内投资 = −4.35 个百分点 GDP。' } },
            { id: 'G', x: 705, y: 190, w: 130, label: '增长率差 → 水平差', sub: '复利', kind: 'outcome', goto: 'growth', info: { what: '增长率的小差异按复利累积成水平的大差异：韩国 1970→2023 人均 ×18.3，美国 ×2.58，阿根廷 ×1.36。', formula: 'X_t = X_0(1+g)^t', assumption: 'g 恒定。', counter: '增长率会变：日本 1970–90 年 3.73%，1990–2023 年 0.80%。' } }
          ],
          edges: [
            { id: 'N-Y', from: 'N', to: 'Y', kind: 'causal', label: '+', info: { what: '工人越多产出越多，但对 N 也是边际报酬递减。', sign: '+，递减', horizon: '同期', assumption: 'K、技术固定。', counter: 'N 增加而 K 不变时，每工人资本 k 反而下降。' } },
            { id: 'A-Y', from: 'A', to: 'Y', kind: 'causal', label: '固定', via: [[200, 190]], info: { what: '技术上移整条生产函数；本课把它固定，不展开。', sign: '+', horizon: '长期', assumption: '本课技术不变。', counter: '技术进步是持续增长的主要候选来源（04.3）。' } },
            { id: 'K-Y', from: 'K', to: 'Y', kind: 'causal', label: '+（递减）', info: { what: '资本越多产出越多，但每多一单位资本带来的增量越来越小。', sign: '+，凹', horizon: '同期', assumption: 'F 递增且对 K 凹；要素充分利用。', counter: '资本被错配或产能闲置（如钢铁产能过剩）时，K↑ 几乎不增产出。', example: '示意：N=100，K 从 100 到 200，Y 只乘 1.414 而非 2。' } },
            { id: 'Y-C', from: 'Y', to: 'C', kind: 'causal', label: '+', info: { what: '收入越高，消费越高。', sign: '+', horizon: '同期', assumption: '本课不展开消费函数。', counter: '消费者为什么储蓄、怎样跨期选择见 05.3。' } },
            { id: 'C-S', from: 'C', to: 'S', kind: 'identity', label: 'S ≡ Y−C−G', info: { what: '国民储蓄的会计定义：固定 Y 与 G 时，C 越高 S 越低。', sign: '−', horizon: '同期', assumption: '恒等式，永远成立。', counter: '恒等式不告诉你是谁决定谁；Y 内生时 C 变会连带改变 Y。' } },
            { id: 'Y-S', from: 'Y', to: 'S', kind: 'causal', label: 'S = sY', info: { what: '行为假设：储蓄是产出的固定比例 s。', sign: '+', horizon: '同期', assumption: 's 常数、外生。', counter: '高收入国家的储蓄率不一定更高；美国总储蓄/GDP 从 1960 年的 23.4% 降到 2024 年的 17.3%。' } },
            { id: 'S-I', from: 'S', to: 'I', kind: 'identity', label: 'S = I', info: { what: '封闭经济里 S = I 是事后恒等式；在长期模型里它又被当成“储蓄率决定投资”的因果叙述。', sign: '+', horizon: '年到十年', assumption: '封闭、金融中介运转、Y 由供给决定。', counter: '短期里（02.1）因果是 I → Y → S；开放经济里 S ≠ I。' } },
            { id: 'F-I', from: 'F', to: 'I', kind: 'money', label: '融资', info: { what: '国内投资的一部分可由国外储蓄融资，使 I > S。', sign: '+', horizon: '同期', assumption: '开放经济，资本可流动。', counter: '为何大国储蓄率与投资率差异持续、资本却没有大量流向穷国，见 06.2。' } },
            { id: 'I-K', from: 'I', to: 'K', kind: 'identity', label: '+I', via: [[540, 330]], info: { what: '积累方程：当期投资在下一期成为资本存量的一部分。', formula: 'K_{t+1} = (1−δ)K_t + I_t', sign: '+', horizon: '下一期起', assumption: '无建设期、无安装成本。', counter: '时间到建与低质量投资使 I 变成有效 K 的效率下降。' } },
            { id: 'K-dK', from: 'K', to: 'dK', kind: 'causal', label: '×δ', info: { what: '资本越多，折旧越多（折旧与存量成比例）。', formula: 'δK', sign: '+', horizon: '同期', assumption: 'δ 为常数。', counter: '实际 δ 随资本构成而变（软件、设备高于建筑）。' } },
            { id: 'dK-K', from: 'dK', to: 'K', kind: 'feedback', label: '−（漏出）', bend: -22, info: { what: '负反馈：折旧使下期资本减少。K 越大，漏出越大，净投资越小。', sign: '−', horizon: '下一期', assumption: '同积累方程。', counter: 'I = 0 时 K 以 δ 的速率衰减，δ = 0.1 的半衰期为 6.58 年（示意）。' } },
            { id: 'Y-G', from: 'Y', to: 'G', kind: 'identity', label: '增长率', labelAt: 0.72, info: { what: '产出（人均）的增长率差随时间复利，扩大成水平差。', formula: '(1+g)^t', sign: '+', horizon: '十年以上', assumption: 'g 恒定。', counter: '低水平本身不蕴含高增长：阿根廷、尼日尔、马达加斯加长期停滞或下降。' } }
          ] },
        { type: 'callout', tone: 'note', paragraphs: ['图里的闭环 Y → S → I → K → Y 是**正反馈**；但它被两处刹车限制：折旧 δK 随 K 上升，以及 f 的凹性使新增资本的边际产出下降。净结果见 §7：k 的增长率逐期下降。'] }
      ] },

    /* ============ 2. growth ============ */
    { id: 'growth', title: '增长率、复利与 70 法则', lead: '长期分析的语言是增长率。先把“水平”与“增长率”分开，再看复利怎样把小差异累积成大差异。',
      blocks: [
        { type: 'text', paragraphs: ['**水平**（level）是某一时点的数，**增长率**（growth rate）是相邻两期的相对变化。国家之间的差距主要是水平差，而差距怎样随时间扩大或缩小，来自增长率的长期差异。下面两个式子是整节的工具。'] },
        { type: 'equation', kind: 'definition', title: '增长率与对数近似', lines: ['g_t ≡ X_t/X_{t−1} − 1', 'ln(1+g) = g − g²/2 + g³/3 − … ≈ g（g 较小）'], symbols: [{ sym: 'X', meaning: '任一水平变量（如 GDP）', unit: '取决于变量' }, { sym: 'g', meaning: '增长率（小数）', unit: '每期' }], note: '域：|g| 较小（g < 10% 时误差通常在 0.5 个百分点量级）。其它常用推论见下面的推导。' },
        { type: 'derivation', title: '乘积与比率的增长率', assumptions: ['忽略二阶项 g_X·g_Y'],
          steps: [
            { expr: 'Z = X·Y ⇒ 1+g_Z = (1+g_X)(1+g_Y)', why: '两期之比相乘' },
            { expr: 'g_Z = g_X + g_Y + g_X g_Y ≈ g_X + g_Y', why: '展开后丢掉二阶小项' },
            { expr: 'y = Y/N ⇒ 1+g_y = (1+g_Y)/(1+g_N)，g_y ≈ g_Y − g_N', why: '比率的增长率约等于分子减分母的增长率' },
            { expr: '例：g_Y = 3%，g_N = 1% ⇒ g_y = 1.03/1.01 − 1 = 1.980% ≈ 2%', why: '精确值与近似值相差 0.02 个百分点' }
          ], result: '每工人（或人均）产出增长约等于总产出增长减人口（就业）增长。' },
        { type: 'equation', kind: 'definition', title: '复利与 70 法则', lines: ['X_t = X_0 (1+g)^t　（g 恒定时为恒等式）', '翻番年数 n：(1+g)^n = 2 ⇒ n = ln2/ln(1+g) ≈ 69.3/G ≈ 70/G　（G = 100g，百分数）'], symbols: [{ sym: 'n', meaning: '水平翻番所需年数', unit: '年' }, { sym: 'G', meaning: '年增长率（百分数）', unit: '%' }], note: '70 法则是近似恒等式：ln(1+g) ≈ g 只在 g 小时好用；用 70 而非 69.3 是因为 70 有更多整除因子。它是算术工具，不是预测——现实中 g 会变。' },
        { type: 'derivation', title: '推出 70 法则', assumptions: ['g 恒定', 'g 较小'],
          steps: [
            { expr: '(1+g)^n = 2', why: '翻番的定义' },
            { expr: 'n·ln(1+g) = ln2 = 0.6931', why: '两边取自然对数' },
            { expr: 'ln(1+g) ≈ g ⇒ n ≈ 0.6931/g = 69.3/G', why: '用对数近似；G 为百分数' },
            { expr: '用 70 代替 69.3', why: '便于心算，误差见下表' }
          ], result: 'G = 2% 约 35 年翻番；G = 7% 约 10 年翻番。' },
        { type: 'chart', title: '70 法则与精确翻番年数', question: '增长率越高，70 法则的误差有多大？它在哪里最不准？', w: 720, h: 400,
          x: { min: 1, max: 10, label: '年增长率 G（%）', digits: 0, ticks: 9 }, y: { min: 0, max: 75, label: '翻番年数', digits: 0, ticks: 5 },
          controls: [{ id: 'g', label: '年增长率 G', min: 1, max: 10, step: 0.5, value: 3.5, unit: '%' }],
          compute: v => { const ex = G => Math.log(2) / Math.log(1 + G / 100); const a = [], b = []; for (let G = 1; G <= 10.001; G += 0.25) { a.push([G, ex(G)]); b.push([G, 70 / G]); }
            return { series: [
              { id: 'exact', label: '精确 ln2/ln(1+g)', pts: a, labelAt: 'end', labelDy: 16, info: { what: '(1+g)^n = 2 的精确解。', formula: 'ln2/ln(1+g)', assumption: 'g 恒定。', counter: '现实增长率会变，不能当预测。' } },
              { id: 'rule', label: '70/G', pts: b, dashed: true, labelAt: 'end', labelDy: -10, info: { what: '70 法则近似。', formula: '70/G', assumption: 'g 小、恒定。', counter: 'G = 1% 时 70 比精确值 69.66 大，G ≥ 3% 时则偏小（如 G = 10%：7.00 vs 7.27）。' } }],
              marks: [{ id: 'cur', label: `G=${v.g}%`, x: v.g, y: ex(v.g), dy: -36, info: { what: '当前滑块处的两个翻番年数。', formula: `ln2/ln(${(1 + v.g / 100).toFixed(3)}) = ${f1(ex(v.g), 2)}`, example: '本课误差表：G=3：70 法则 23.33 vs 精确 23.45；G=5：14.00 vs 14.21；G=10：7.00 vs 7.27。' } }],
              readouts: [{ label: '精确翻番年数', value: ex(v.g), unit: ' 年', digits: 2 }, { label: '70 法则', value: 70 / v.g, unit: ' 年', digits: 2 }, { label: '70 法则误差', value: 70 / v.g - ex(v.g), unit: ' 年', digits: 2 }] }; } },
        { type: 'table', title: '70 法则误差表（脚本核对）', head: ['G（%/年）', '70/G（年）', '精确（年）'], rows: [['1', '70.00', '69.66'], ['2', '35.00', '35.00'], ['3', '23.33', '23.45'], ['5', '14.00', '14.21'], ['7', '10.00', '10.24'], ['10', '7.00', '7.27']], note: '精确值 = ln2/ln(1+G/100)。结论：G = 2%–10% 范围内误差都在约 0.3 年以内（G=10% 时约 0.27 年），但这只是算术，不是增长预测。' },
        { type: 'chart', title: '增长率差 vs 起点差：追赶需要多久？（示意）', question: '起点低但增长快的 B，在什么时候追上起点高、增长慢的 A？', w: 720, h: 400,
          x: { min: 0, max: 80, label: '年数 t', digits: 0, ticks: 8 }, y: { min: 0, max: 8, label: '水平（对数刻度：每格翻一番；起点 10 = 0）', ticks: 8, fmt: v => String(Math.round(10 * Math.pow(2, v))) },
          controls: [{ id: 'gA', label: 'A 的增长率', min: 1, max: 4, step: 0.5, value: 2, unit: '%' }, { id: 'gB', label: 'B 的增长率', min: 1, max: 10, step: 0.5, value: 6, unit: '%' }, { id: 'b0', label: 'B 的起点（A = 100）', min: 5, max: 90, step: 5, value: 20 }],
          compute: v => { const a = [], b = []; for (let t = 0; t <= 80; t += 2) { a.push([t, l2(100 * Math.pow(1 + v.gA / 100, t) / 10)]); b.push([t, l2(v.b0 * Math.pow(1 + v.gB / 100, t) / 10)]); }
            const n = v.gB > v.gA ? Math.log(100 / v.b0) / (Math.log(1 + v.gB / 100) - Math.log(1 + v.gA / 100)) : null;
            const marks = n != null && n <= 80 ? [{ id: 'meet', label: `追平：${f1(n, 1)} 年，水平约 ${Math.round(100 * Math.pow(1 + v.gA / 100, n))}`, x: n, y: l2(100 * Math.pow(1 + v.gA / 100, n) / 10), dy: 22, info: { what: '两条曲线相交的时刻。', formula: 't = ln(A₀/B₀)/[ln(1+g_B) − ln(1+g_A)]', assumption: '两国增长率恒定（示意）。', counter: '现实中增长率会变：日本 1970–90 为 3.73%，1990–2023 降到 0.80%。' } }] : [];
            return { series: [{ id: 'A', label: 'A（示意）', pts: a, labelAt: 'end', labelDy: 18, info: { what: '起点 100，增长率恒定的国家（示意参数）。', assumption: '示意，不是真实国家。' } }, { id: 'B', label: 'B（示意）', pts: b, labelAt: 'end', labelDy: -8, info: { what: '起点较低、增长较快的国家（示意参数）。', assumption: '示意，不是真实国家。' } }], marks,
              readouts: [{ label: '追平所需年数', value: n == null ? 'B 增长不快于 A，永不追平' : f1(n, 2) + ' 年' }], message: n == null ? '' : (n > 80 ? '80 年内追不平（图外）。' : '示意：默认参数（A 起点 100 增 2%，B 起点 20 增 6%）约 41.84 年追平，此时两者都约 229.0。') }; } },
        { type: 'callout', tone: 'pitfall', paragraphs: ['**70 法则不是预测**：它只是复利算术。能追平的前提是增长率能保持——现实里常不能。“增长快”不蕴含“水平会追上”，低水平本身也不蕴含高增长（下一节的阿根廷、尼日尔、马达加斯加）。'] }
      ] },

    /* ============ 3. facts ============ */
    { id: 'facts', title: '增长的事实：美国的趋势与跨国的追赶和停滞', lead: '先看前沿国家的长期趋势（美国约 2%/年），再看追赶（韩国、中国）与长期停滞（阿根廷）。本节只展示事实与口径限制，不下“原因”结论。',
      blocks: [
        { type: 'chart', title: '美国人均实际 GDP，1947–2025（对数刻度）', question: '长期趋势大约是多少？衰退年与趋势是什么关系？趋势本身稳定吗？', w: 760, h: 420,
          x: { min: 1945, max: 2025, label: '年份', ticks: 8, fmt: v => String(Math.round(v)) }, y: { min: 0, max: 3, label: '链式 2017 美元（对数刻度，每格 = 翻一番）', ticks: 3, fmt: v => wan(10000 * Math.pow(2, v)) },
          series: [
            { id: 'pc', label: '美国人均实际 GDP', pts: Object.keys(US_PC).map(y => [+y, l2(US_PC[y] / 10000)]), labelAt: 'end', labelDy: -18, info: { what: '每个日历年四个季度值的算术平均（年率），链式 2017 美元。', formula: 'FRED A939RX0Q048SBEA', assumption: '2026 年只有 Q1–Q3，不使用。数据为 FRED 现行 vintage（2026-12-06 取得），BEA 会修订。', counter: '人均 ≠ 每工人；链式美元使不同年份的分项不可加（01.3）。' } },
            { id: 'tr', label: '2%/年趋势（以 1960 为起点）', pts: [[1960, l2(19365 / 10000)], [2025, l2(19365 * Math.pow(1.02, 65) / 10000)]], dashed: true, labelAt: 'start', labelDy: -16, info: { what: '以 1960 年水平 19,365 为起点、每年增长 2% 的参照直线（对数刻度上是直线）。', formula: '19,365 × 1.02^(t−1960)', assumption: '仅作参照，不是估计的趋势。', counter: '1960→2024 实际年均 2.00%，但分段不同：2000→2019 仅 1.21%，趋势本身在变。' } }],
          marks: [{ id: 'm2009', label: '2009：−3.43%', x: 2009, y: l2(53212 / 10000), dy: 56, info: { what: '2009 年人均实际 GDP 年均值比 2008 年下降 3.43%。', counter: '衰退是围绕趋势的偏离，随后恢复；但迟滞、金融危机的持久损失是反例（02.5/03.1 提及）。' } }, { id: 'm2020', label: '2020：−2.47%', x: 2020, y: l2(61127 / 10000), dy: 56, info: { what: '2020 年下降 2.47%；2021 年反弹 +6.06%。', counter: '年度波动小于趋势按复利的累积。' } }],
          caption: '来源：FRED A939RX0Q048SBEA（Real gross domestic product per capita，Chained 2017 Dollars，季调年率；BEA）。处理：每日历年四季算术平均，1947–2025；FRED 现行 vintage，2026-12-06 取得，BEA 会修订。https://fred.stlouisfed.org/series/A939RX0Q048SBEA' },
        { type: 'table', title: '美国人均实际 GDP 的复合增长（由上面数据计算）', head: ['区间', '年均增长'], rows: [['1950→1960', '1.80%'], ['1960→1980', '2.52%'], ['1980→2000', '2.27%'], ['2000→2019', '1.21%'], ['1960→2024', '2.00%'], ['1950→2025', '1.97%']], note: '70 法则检验：1960→1990：40,192/19,365 = 2.075，即 30 年多一点翻一番（年均约 2.46%，70/2.46 ≈ 28.5 年）。读法：长期水平由趋势主导，衰退是偏离；但分段增长率随起止点而变，2000–2019 低于 1960–2000，趋势本身也在变。' },
        { type: 'chart', title: '四个经济体的人均实际 GDP 指数（PWT 11.0，1970 = 100，对数刻度）', question: '同一个起点 100，五十多年（1970–2023）后差多少？谁追赶，谁停滞？', w: 760, h: 440,
          x: { min: 1970, max: 2023, label: '年份', ticks: 5, fmt: v => String(Math.round(v)) }, y: { min: -1, max: 6, label: '指数，1970 = 100（对数刻度，每格 = 翻一番）', ticks: 7, fmt: v => String(Math.round(100 * Math.pow(2, v))) },
          series: [['USA', '美国', 0, 'var(--c0)'], ['KOR', '韩国', 'end', 'var(--c1)'], ['CHN', '中国', 'end', 'var(--c2)'], ['ARG', '阿根廷', 'end', 'var(--c3)']].map(([c, nm, la, col]) => ({ id: c, label: nm + ' ' + c, color: col, pts: PWT_YEARS.map((y, i) => [y, l2(PWT[c][i] / PWT[c][2])]).filter(p => p[0] >= 1970), labelAt: 'end', labelDy: ({ USA: 14, KOR: -8, CHN: -10, ARG: -10 })[c],
            info: { what: nm + '人均实际 GDP（rgdpna/pop，2021 美元 PPP 单位）相对 1970 年的指数；按各国自身国民账户的增长率画，使各国能在同一轴上比较增长。', formula: 'PWT 11.0：rgdpna/pop', assumption: '只比较各国“自身随时间的增长”，不比较早期跨国水平。', counter: ({ USA: '前沿国家：1970–2023 年均 1.80%（1970–90 为 2.22%，1990–2023 为 1.55%）。', KOR: '追赶：1970–2023 年均 5.64%；1970 年 3,077 → 2023 年 56,283（2021 美元），×18.3。', CHN: '追赶：1970–2023 年均 7.35%。中国 GDP 跨期测量的修订与争论本课未核对，不据此判断增长率被高估或低估。', ARG: '长期停滞：1970–90 年均 −0.87%，1990–2023 为 +1.47%，全期 0.58%；只用国内增长率，不用早期跨国水平。' })[c] } })),
          caption: '来源：Penn World Table 11.0（185 个经济体，1950–2023，2025-10-07 发布），变量 rgdpna/pop；节点年份 1970、1975、…、2020、2023 的十二个点连线（非逐年）。https://www.rug.nl/ggdc/productivity/pwt/ ；Feenstra, Inklaar & Timmer (2015), AER 105(10): 3150–3182。2026-12-06 下载，数据会随版本修订。' },
        { type: 'table', title: '年均增长率（rgdpna/pop，CAGR；括号为翻番年数 ln2/ln(1+g)）', head: ['国家', '1970–2023', '1970–1990', '1990–2023'],
          rows: [['USA', '1.80%（38.8 年）', '2.22%（31.6）', '1.55%（45.0）'], ['KOR', '5.64%（12.6）', '8.10%（8.9）', '4.17%（17.0）'], ['CHN', '7.35%（9.8）', '5.94%（12.0）', '8.22%（8.8）'], ['ARG', '0.58%（119.9）', '−0.87%（负，不翻番）', '1.47%（47.5）'], ['JPN', '1.90%（36.9）', '3.73%（18.9）', '0.80%（86.6）'], ['IND', '3.46%（20.4）', '1.90%（36.8）', '4.41%（16.1）'], ['NER', '−0.60%', '−2.84%', '+0.78%（89.6）'], ['MDG', '−1.16%', '−2.13%', '−0.57%']],
          note: '来源同上（PWT 11.0 rgdpna/pop，2021 美元）。70 法则对账：KOR 70/5.64 = 12.4 年 vs 精确 12.6；ARG 70/0.58 = 120.7 vs 119.9。增长率随时期而变：日本 3.73% → 0.80%，印度 1.90% → 4.41%。' },
        { type: 'table', title: '2023 年的水平差（PWT rgdpo，2021 美元 PPP）', head: ['国家', '人均', '每就业者', '人均 / 美国'],
          rows: [['USA', '72,887', '149,427', '1.000'], ['KOR', '56,280', '102,405', '0.772'], ['CHN', '21,748', '41,185', '0.298'], ['JPN', '44,266', '81,041', '0.607'], ['DEU', '59,983', '110,161', '0.823'], ['ARG', '27,285', '54,519', '0.374'], ['IND', '8,948', '19,206', '0.123'], ['NER', '1,919', '4,866', '0.026'], ['MDG', '1,606', '2,981', '0.022']],
          note: '来源：PWT 11.0 的 rgdpo（产出侧链式 PPP），2023 单点。人均与每就业者之差来自就业/人口比与劳动参与率。交叉核对（世界银行 WDI NY.GDP.PCAP.PP.KD，2021 不变国际元，2023）：USA 74,351.7；KOR 54,029.3；CHN 22,687.3，相对 PWT rgdpo/pop（即 WDI/PWT − 1）分别为 +2.0%、−4.0%、+4.3%——排序与数量级一致，差 2–4% 来自数据版本、人口数据与 PPP 基准处理。**不同来源或版本不可混用。**' },
        { type: 'callout', tone: 'pitfall', title: '数据口径：本页刻意不做的比较', paragraphs: [
          '**不比较早期跨国水平。** 脚本检验发现 rgdpo/pop 与 rgdpna/pop 在早期差异悬殊（例如 rgdpo/pop vs rgdpna/pop：阿根廷 1970 年 4,539 vs 19,693；尼日利亚 1990 年 1,056 vs 3,388），说明至少一套数对个别国家不可靠，本课没有判定哪套更接近真实。因此：(i) 不写“阿根廷 1970 年相当于美国 X%”；(ii) 页面只展示各国内部增长（指数）与 2023 年单点水平。',
          '**不下原因结论。** 追赶或停滞由资本积累（本课）、技术（04.3）、人口与分配（04.4）共同决定，数据本身不告诉我们谁起主要作用。尼日利亚在 PWT 11 的 rgdpo 序列有大幅跳变（1980→1990 人均 5,158 → 1,056），属数据问题，不用作例子。'] },
        { type: 'details', summary: '展开：1960–2023 年 PWT 人均实际 GDP 水平（rgdpna/pop，2021 美元）', blocks: [{ type: 'table', head: ['年份', 'USA', 'KOR', 'CHN', 'ARG'], rows: PWT_YEARS.map((y, i) => [String(y), ...['USA', 'KOR', 'CHN', 'ARG'].map(c => PWT[c][i].toLocaleString('en-US'))]), note: '各国自身不变价序列，按 2021 PPP 汇成同一单位，仅用于各国内部的增长与指数；不要据此比较 1960–1990 年代的跨国水平。' }] }
      ] },

    /* ============ 4. production ============ */
    { id: 'production', title: '生产函数：资本与劳动怎样变成产出', lead: '长期里产出由供给决定：Y = F(K, N)。关键是两个不同的性质——规模报酬不变与边际报酬递减——它们共同让“每工人”形式成为可能，并让资本越多、新增资本越不值钱。',
      blocks: [
        { type: 'equation', kind: 'behavior', title: '总量生产函数', lines: ['Y = F(K, N)　（技术 A 固定，隐含在 F 的形状里）'], symbols: [{ sym: 'Y', meaning: '实际产出', unit: '实际货币/年（流量）' }, { sym: 'K', meaning: '资本存量', unit: '实际货币（存量）' }, { sym: 'N', meaning: '工人数', unit: '人' }], note: '假设：(a) F 对每个要素严格递增；(b) CRS：F(xK, xN) = xF(K, N)；(c) 对每个要素边际报酬递减：∂²F/∂K² < 0，∂²F/∂N² < 0；(d) 要素被充分使用——这就是“长期”假设。域：总量生产函数是宏观近似，假设总资本可加总成一个数；资本异质与度量问题历史上有争议，本课不展开。' },
        { type: 'callout', tone: 'pitfall', title: 'CRS ≠ 边际报酬递减', paragraphs: ['CRS 是**同时**把两种要素放大 x 倍；边际报酬递减是**只**增加一种要素、另一种固定。两者并不矛盾。例：F = K^{1/2}N^{1/2}：F(xK, xN) = (xK)^{1/2}(xN)^{1/2} = xF（CRS ✓）；∂F/∂K = ½K^{−1/2}N^{1/2}，∂²F/∂K² = −¼K^{−3/2}N^{1/2} < 0（递减 ✓）。'] },
        { type: 'derivation', title: '从 CRS 推出每工人形式', assumptions: ['F 满足 CRS', 'N 为工人数'],
          steps: [
            { expr: 'F(xK, xN) = xF(K, N)，对任意 x > 0', why: 'CRS' },
            { expr: '取 x = 1/N：F(K/N, N/N) = F(K, N)/N', why: '令放大倍数为人数的倒数' },
            { expr: '令 k = K/N，y = Y/N：y = F(k, 1) ≡ f(k)', why: '每工人产出只依赖每工人资本' },
            { expr: 'f′(k) = ∂F/∂K = MPK > 0；f″(k) < 0', why: 'F 一次齐次 ⇒ ∂F/∂K 零次齐次，只依赖 k；f″<0 来自边际报酬递减' }
          ], result: '总量问题化成每工人问题：y = f(k)，f 递增且凹。通常再设 f(0) = 0（无资本无产出）；稳态存在所需的 Inada 型条件（f′(0) = ∞，f′(∞) = 0）只在 04.2 使用。' },
        { type: 'chart', title: '每工人生产函数 y = f(k)：切线斜率就是 MPK（示意）', question: '资本越多，每多一单位 k 带来的产出增量怎样变化？', w: 720, h: 400,
          x: { min: 0, max: 16, label: '每工人资本 k', digits: 0, ticks: 8 }, y: { min: 0, max: 5, label: '每工人产出 y', digits: 1, ticks: 5 },
          controls: [{ id: 'k', label: '当前 k', min: 0.5, max: 15, step: 0.5, value: 4 }, { id: 'a', label: 'α（f=k^α，示意非估计）', min: 0.3, max: 0.7, step: 0.05, value: 0.5, digits: 2 }],
          compute: v => { const f = k => Math.pow(k, v.a), m = k => v.a * Math.pow(k, v.a - 1); const pts = []; for (let k = 0; k <= 16.001; k += 0.25) pts.push([k, f(k)]);
            const tl = [[Math.max(0, v.k - 3), f(v.k) + m(v.k) * (Math.max(0, v.k - 3) - v.k)], [Math.min(16, v.k + 3), f(v.k) + m(v.k) * (Math.min(16, v.k + 3) - v.k)]];
            return { series: [{ id: 'f', label: 'y = f(k)', pts, labelAt: 'end', labelDy: -10, info: { what: '每工人生产函数（示意 Cobb–Douglas：f(k) = k^α，由 F = K^α N^{1−α} 经 CRS 得到）。', formula: 'f(k) = F(k, 1)', assumption: 'CRS；f′ > 0，f″ < 0。', counter: '若存在规模外部性或 AK 型技术（04.3），宏观上的“表观”凹性会不同。' } },
              { id: 'tan', label: '切线（斜率 = MPK）', pts: tl, dashed: true, color: 'var(--c3)', labelAt: 'end', labelDy: 18, info: { what: '当前 k 处的切线，斜率就是资本边际产品。', formula: 'MPK = f′(k) = αk^{α−1}', assumption: '竞争市场下 MPK 与资本租金/利率相关，那是 04.4/05.x 的主题。', counter: 'k 越大切线越平：同样一单位资本的贡献越小。' } }],
              marks: [{ id: 'now', label: `k=${v.k}，y=${f1(f(v.k), 3)}，MPK=${f1(m(v.k), 3)}`, x: v.k, y: f(v.k), dy: 24, info: { what: '当前 k 处的产出与边际产品。', formula: `y = ${v.k}^${v.a} = ${f1(f(v.k), 3)}`, example: 'α = 0.5，k = 4：y = 2，MPK = 0.5×4^{−0.5} = 0.25。', counter: '本课数值例：N=100 时 K 从 100 到 110 使 Y 增 4.881，K 从 400 到 410 只增 2.485。' } }],
              readouts: [{ label: '每工人产出 y', value: f(v.k), digits: 3 }, { label: 'MPK = αk^{α−1}', value: m(v.k), digits: 4 }, { label: '平均产品 APK = f(k)/k', value: f(v.k) / v.k, digits: 3 }] }; } },
        { type: 'chart', title: '边际产品 MPK 与平均产品 APK 都随 k 下降（示意）', question: '为什么“k 越大，k 的增长率越低”？这里先看 APK 的形状。', w: 720, h: 360,
          x: { min: 0, max: 16, label: '每工人资本 k', digits: 0, ticks: 8 }, y: { min: 0, max: 3, label: 'MPK、APK', digits: 1, ticks: 6 },
          series: (() => { const a = 0.5, m = [], p = []; for (let k = 0.25; k <= 16.001; k += 0.25) { m.push([k, a * Math.pow(k, a - 1)]); p.push([k, Math.pow(k, a - 1)]); }
            return [{ id: 'apk', label: 'APK = f(k)/k', pts: p, labelAt: 'end', labelDy: -10, info: { what: '每单位资本的平均产出。当 f 严格凹且 f(0) ≥ 0 时，APK 随 k 严格下降。', formula: 'd(f/k)/dk = (kf′ − f)/k² < 0', assumption: 'f 严格凹、f(0) ≥ 0；因 f(k) > kf′(k)。', counter: 'AK 技术（f 线性）下 APK 为常数，无自限，增长内生（04.3 预览）。' } },
              { id: 'mpk', label: 'MPK = f′(k)', pts: m, labelAt: 'end', labelDy: 16, info: { what: '多一单位资本的边际产出。在示意的 α = 0.5 下 MPK = 0.5k^{−0.5}，恰为 APK 的一半。', formula: 'f′(k)', assumption: '同上。', counter: 'MPK < APK 对任何凹的 f 成立；比例 α 只对 Cobb–Douglas 成立。' } }]; })(),
          caption: '示意：f(k) = k^{0.5}。数值例（N = 100，F = √(K×N)）：K = 100、200、400、800 时 Y = 100、141.421、200、282.843，MPK = 0.5000、0.3536、0.2500、0.1768——每次 K 翻倍，Y 只乘 √2 = 1.414。' },
        { type: 'table', title: 'CRS 与递减报酬同时成立（示意：Y = √(K×N)）', head: ['操作', 'K', 'N', 'Y', 'y = Y/N', '读法'],
          rows: [['基准', '400', '100', '200', '2', 'k = 4'], ['只把 K 翻倍', '800', '100', '282.843', '2.828', '只乘 1.414：递减'], ['K、N 同时翻倍', '800', '200', '400', '2', '乘 2：CRS，y 不变'], ['K 100→110（N=100）', '110', '100', '104.881', '—', 'Y 增 4.881（一阶近似 5.0）'], ['K 400→410（N=100）', '410', '100', '202.485', '—', 'Y 增 2.485（一阶近似 2.5）']],
          note: '全部为示意数。每工人例：K=400，N=100 ⇒ k=4，y=2，Y=200。' },
        { type: 'chart', title: '2023 年的跨国横截面：每工人资本与每工人产出（对数刻度，描述统计）', question: '资本多的国家产出也多——这是资本弹性吗？', w: 720, h: 420,
          x: { min: 4, max: 6, label: '每就业者资本 cn/emp（2021 美元 PPP；对数刻度）', ticks: 2, fmt: v => wan(Math.pow(10, v)) }, y: { min: 3.5, max: 5.5, label: '每就业者产出（对数刻度）', ticks: 2, fmt: v => wan(Math.pow(10, v)) },
          series: [{ id: 'ref1', label: '斜率 = 1 的参照线', pts: [[4, 4 - 0.509], [6, 6 - 0.509]], dashed: true, labelAt: 'end', labelDy: 22, info: { what: '过美国点、斜率为 1 的参照线（产出/资本比为常数）。仅用于看散点相对斜率 1 是更平还是更陡，不是估计结果。', assumption: '示意参照线。', counter: '回归斜率 0.786 低于 1，但这不能读作资本弹性。' } }],
          marks: [['NER', 16530, 4866, -14], ['IND', 77306, 19206, -14], ['NGA', 124033, 12689, 20], ['ARG', 217740, 54519, -14], ['CHN', 228804, 41185, 22], ['USA', 482411, 149427, -14], ['KOR', 524597, 102405, 22]].map(([c, kk, yy, dy]) => ({ id: c, label: c, x: Math.log10(kk), y: Math.log10(yy), dy, info: { what: `${c}：每就业者资本 ${kk.toLocaleString('en-US')}，每就业者产出约 ${yy.toLocaleString('en-US')}（2023，2021 美元 PPP）。`, assumption: '产出取 rgdpo/emp，作示意点位；回归本身用 cgdpo/emp，两者口径不同。', counter: c === 'NGA' ? '尼日利亚 K/Y 异常大（约 9.84），提示 PWT 对其资本存量或产出测量不稳。' : '单点不能识别生产函数。' } })),
          caption: '来源：PWT 11.0，2023 年（cn、cgdpo、emp）。175 个有数据的经济体：ln(cgdpo/emp) 对 ln(cn/emp) 的 OLS 斜率 0.786，R² = 0.842；每就业者产出 10%/50%/90% 分位 8,013 / 42,406 / 115,345，每就业者资本分位 21,661 / 213,172 / 628,099（2021 美元 PPP）。图中七个点是示例国家，不是回归样本全部。' },
        { type: 'callout', tone: 'counter', title: '斜率 0.79 不是资本弹性', paragraphs: ['(i) 横截面里资本多的国家同时技术、制度、人力资本也更高，遗漏变量使斜率偏高——这正是 04.3 增长核算的动机；(ii) 散点的凹性只是相关；(iii) 不同国家未必在同一条生产函数上；(iv) 也不能由此说“没有递减报酬”。常见教材取值与 PWT 的 1 − labsh 的关系本课不设数：美国 labsh 2023 年 0.568（1960：0.637，1980：0.624，2000：0.637；PWT 定义），但 1 − labsh 含土地、租金、折旧、市场势力与测量问题，**不能直接读作资本弹性**（分配见 04.4）。'] },
        { type: 'callout', tone: 'note', paragraphs: ['MPK 与竞争市场的利率/资本租金的关系是 04.4/05.x 的内容；本课只用“MPK 递减”这一个性质。'] }
      ] },

    /* ============ 5. accumulation ============ */
    { id: 'accum', title: '资本积累：流量改变存量', lead: '资本是存量，投资与折旧是流量。每期的净变化 = 总投资 − 折旧。这是恒等式，也是后面所有动态的骨架。',
      blocks: [
        { type: 'equation', kind: 'identity', title: '资本积累方程', lines: ['K_{t+1} = (1−δ)K_t + I_t', '⟺ K_{t+1} − K_t = I_t − δK_t　（净投资）'], symbols: [{ sym: 'K_t', meaning: '期初资本存量', unit: '存量' }, { sym: 'I_t', meaning: '总投资（流量）', unit: '每期' }, { sym: 'δ', meaning: '折旧率，0 ≤ δ ≤ 1', unit: '占期初 K 的比例' }, { sym: 'δK_t', meaning: '当期折旧（流量）', unit: '每期' }], note: '假设：(a) 几何（常数比例）折旧——技术假设，现实中折旧模式因资产而异；(b) 当期投资下一期才成为资本；(c) 无投资调整成本、无建设期。BEA 的固定资本消耗 CFC 是对折旧的统计估计，与模型量 δK 定义不同；BEA 固定资产净存量 = 累计投资 − 累计折旧，同理。' },
        { type: 'diagram', title: '存量—流量图：浴缸', question: '净投资为正、为零、为负，各对应 I 与 δK 怎样的相对大小？', w: 720, h: 330, fontSize: 15,
          nodes: [
            { id: 'Kt', x: 120, y: 170, w: 130, label: '期初存量 K_t', kind: 'stock', info: { what: '期初资本存量（存量）。', formula: 'K_t', assumption: '在期初度量。', counter: '存量不是流量：折旧与投资才是每期发生的量。' } },
            { id: 'I', x: 360, y: 60, w: 150, label: '总投资 I', sub: '流入', kind: 'var', info: { what: '本期对新资本品的总支出，流入存量。', formula: 'I_t', assumption: '下一期才成为资本。', counter: '含质量差的投资时，I 变成有效 K 的效率下降。' } },
            { id: 'dK', x: 360, y: 280, w: 150, label: '折旧 δK', sub: '流出', kind: 'var', info: { what: '本期因磨损、老化损失的资本，流出存量。', formula: 'δK_t', assumption: '常数折旧率。', counter: '实证 δ 约 3%–5%（PWT），示意取 0.1 只为数字干净。' } },
            { id: 'K1', x: 600, y: 170, w: 130, label: '下期存量 K（t+1）', kind: 'stock', info: { what: '下期资本存量。', formula: 'K_{t+1} = (1−δ)K_t + I_t', assumption: '积累方程成立。', counter: 'K_{t+1} = K_t + I_t − D_t 是恒等式；D = δK（几何折旧）才是技术假设。' } }
          ],
          edges: [
            { id: 'Kt-K1', from: 'Kt', to: 'K1', kind: 'identity', label: 'K_t', info: { what: '期初存量全额带入下一期；再减去折旧 δK_t（下边那条）、加上投资 I_t（上边那条）。', formula: 'K_{t+1} = K_t − δK_t + I_t', sign: '+', horizon: '下一期', assumption: '同积累方程。', counter: '零投资时只剩 (1−δ)K_t。' } },
            { id: 'I-K1', from: 'I', to: 'K1', kind: 'identity', label: '+ I', info: { what: '总投资加入存量。', sign: '+', horizon: '下一期', assumption: '无建设期。', counter: '在建工程使 I 到 K 有滞后。' } },
            { id: 'Kt-dK', from: 'Kt', to: 'dK', kind: 'causal', label: '× δ', info: { what: '折旧与期初存量成比例。', formula: 'δK_t', sign: '+', horizon: '同期', assumption: 'δ 常数。', counter: '资本构成变化（软件、设备比重上升）会改变平均 δ。' } },
            { id: 'dK-K1', from: 'dK', to: 'K1', kind: 'feedback', label: '− δK', info: { what: '折旧使存量减少，是积累中的漏出（负反馈：K 越大漏出越大）。', sign: '−', horizon: '下一期', assumption: '同积累方程。', counter: 'I = 0 时 K 每期乘以 (1−δ)；δ = 0.1 的半衰期 ln0.5/ln0.9 = 6.58 年（示意）。' } }
          ],
          controls: [{ id: 'K', label: '期初 K（示意）', min: 20, max: 400, step: 10, value: 100 }, { id: 'I', label: '总投资 I（示意）', min: 0, max: 60, step: 1, value: 20 }, { id: 'd', label: '折旧率 δ（示意）', min: 0, max: 30, step: 1, value: 10, unit: '%' }],
          compute: v => { const dep = v.K * v.d / 100, net = v.I - dep, K1 = v.K + net; return {
            readouts: [{ label: '折旧 δK', value: dep, digits: 1 }, { label: '净投资 I − δK', value: net, digits: 1, tone: net < 0 ? 'bad' : '' }, { label: '下期 K', value: K1, digits: 1 }],
            nodes: { Kt: { sub: `${v.K}` }, I: { sub: `流入 ${v.I}` }, dK: { sub: `流出 ${f1(dep, 1)}` }, K1: { sub: `${f1(K1, 1)}` } },
            edges: { 'I-K1': { width: 1.5 + v.I / 12 }, 'dK-K1': { width: 1.5 + dep / 12 } },
            message: net > 0 ? '净投资为正：存量上升。' : net < 0 ? '净投资为负：存量下降。' : '净投资为零：存量不变。' }; } },
        { type: 'text', paragraphs: ['默认示意：K = 100，I = 20，δ = 0.1 ⇒ K_{next} = 0.9×100 + 20 = 110。这是一个恒等式的算术，不依赖任何行为假设。'] },
        { type: 'chart', title: '折旧的漏出：投资停止，资本怎样衰减（示意）', question: '若 I = 0（战争或崩溃），K 多快消失？投资固定时存量会去哪里？', w: 720, h: 380,
          x: { min: 0, max: 30, label: '期数 t', digits: 0, ticks: 6 }, y: { min: 0, max: 200, label: '资本存量 K', digits: 0, ticks: 5 },
          controls: [{ id: 'K0', label: '初始 K（示意）', min: 50, max: 200, step: 10, value: 100 }, { id: 'I', label: '每期固定投资 I（示意）', min: 0, max: 30, step: 1, value: 15 }, { id: 'd', label: '折旧率 δ（示意）', min: 2, max: 20, step: 1, value: 10, unit: '%' }],
          compute: v => { const d = v.d / 100, a = [[0, v.K0]], z = [[0, v.K0]]; for (let t = 0; t < 30; t++) { a.push([t + 1, (1 - d) * a[t][1] + v.I]); z.push([t + 1, (1 - d) * z[t][1]]); }
            const half = Math.log(0.5) / Math.log(1 - d);
            return { series: [...(v.I > 0 ? [{ id: 'fixed', label: '固定 I', pts: a, labelAt: 'end', labelDy: -10, info: { what: '每期投资固定为 I 时的 K 路径。K 向 I/δ 靠近——这是单纯的算术：漏出随 K 上升，直到与 I 相等。', formula: 'K_{t+1} = (1−δ)K_t + I', assumption: '示意参数；I 固定，不是 S = sY。', counter: '真实经济里 I 本身随 Y 变（下节）。' } }] : []),
              { id: 'zero', label: 'I = 0', pts: z, dashed: true, labelAt: 'end', labelDy: -10, info: { what: 'I = 0：K 每期乘以 (1−δ)。', formula: 'K_t = K_0(1−δ)^t', assumption: '无投资。', counter: '半衰期 ln0.5/ln(1−δ)；δ = 0.1 时 6.58 年。' } }],
              
              readouts: [{ label: 'I/δ（固定 I 下 K 的不动点）', value: v.I > 0 ? v.I / d : 'I = 0：无' , digits: 1 }, { label: '半衰期（I=0）', value: half, unit: ' 年', digits: 2 }, { label: '30 期后 K（固定 I）', value: a[30][1], digits: 1 }, { label: '30 期后 K（I=0）', value: z[30][1], digits: 1 }] }; } },
        { type: 'text', paragraphs: ['本课数值例：δ = 0.1、K_0 = 4（每工人）、s = 0：k_t = 4×0.9^t，k_3 = 2.916，k_7 = 1.9132，半衰期 6.58 年。这是动态方程在 s = 0 时的特例（§7）。'] }
      ] },

    /* ============ 6. saving ============ */
    { id: 'saving', title: '储蓄会计：私人、公共与国民储蓄，以及 S = I 到底是什么', lead: '储蓄是流量（收入减消费），不是银行存款。会计上 S ≡ Y − C − G；封闭经济里它事后等于投资，开放经济里差额由国外储蓄填补。',
      blocks: [
        { type: 'equation', kind: 'identity', title: '国民储蓄的会计（复用 01.1）', lines: ['Y ≡ C + I + G + NX', 'S ≡ Y − C − G = (Y − T − C) + (T − G) = S_p + S_g', '封闭（NX = 0）：I ≡ S　　开放：S = I + NX（忽略净要素收入与转移；一般 S − I = CA）'], symbols: [{ sym: 'S_p', meaning: '私人储蓄 Y − T − C', unit: '流量' }, { sym: 'S_g', meaning: '公共储蓄 T − G（<0 即预算赤字）', unit: '流量' }, { sym: 'T', meaning: '净税（此处转移与利息并入）', unit: '流量' }, { sym: 'NX', meaning: '净出口', unit: '流量' }], note: '这是总（gross）储蓄；NDP = GDP − CFC 是净口径（01.3）。“储蓄”在国民核算里是流量，不是金融资产存量；把钱存银行不等于“储蓄增加”。“投资”是购买实物资本品，买股票不算（01.1）。' },
        { type: 'diagram', title: '储蓄会计图（示意，占 Y 的百分比，Y = 100）', question: '改变 T 而不改变 C，S 会怎样？私人与公共之间发生了什么？', w: 800, h: 400, fontSize: 15,
          nodes: [
            { id: 'Y', x: 85, y: 200, w: 100, label: '收入 Y', kind: 'var', info: { what: '产出 = 收入（本图 Y = 100，示意）。', assumption: '示意：Y 固定为 100。', counter: '短期里 Y 不固定，由需求决定（02.1）。' } },
            { id: 'C', x: 250, y: 60, w: 100, label: '消费 C', kind: 'var', info: { what: '家庭消费。', assumption: '示意参数，可调。', counter: 'C 是否随 T 变是行为问题（李嘉图等价，05.3/07.2）。' } },
            { id: 'T', x: 250, y: 200, w: 100, label: '净税 T', kind: 'policy', info: { what: '政府的净税收（转移与利息并入）。', assumption: '示意参数，可调。', counter: '会计上 T 只改变 S 在私人与公共之间的分配，不改变 S = Y − C − G。' } },
            { id: 'G', x: 250, y: 340, w: 100, label: '政府购买 G', kind: 'policy', info: { what: '政府对商品与服务的购买（不含转移）。', assumption: '示意参数，可调。', counter: '政府投资同时属于 G 与 I 的统计口径差别见 01.1。' } },
            { id: 'Sp', x: 430, y: 110, w: 120, label: '私人储蓄 S_p', sub: 'Y − T − C', kind: 'var', info: { what: '家庭与企业的可支配收入减消费。', formula: 'S_p = Y − T − C', assumption: '恒等式。', counter: '企业留存利润也属于私人储蓄。' } },
            { id: 'Sg', x: 430, y: 290, w: 120, label: '公共储蓄 S_g', sub: 'T − G', kind: 'var', info: { what: '政府税收减购买；为负即预算赤字（政府负储蓄）。', formula: 'S_g = T − G', assumption: '恒等式。', counter: '李嘉图等价下私人储蓄会抵消赤字（05.3/07.2，本课不展开）。' } },
            { id: 'S', x: 590, y: 200, w: 120, label: '国民储蓄 S', sub: 'S_p + S_g', kind: 'var', info: { what: '总储蓄 S ≡ Y − C − G。', formula: 'S = S_p + S_g', assumption: '恒等式。', counter: '美国 2024：S = 17.27% GDP。' } },
            { id: 'I', x: 695, y: 70, w: 100, label: '国内投资 I', kind: 'var', info: { what: '国内总投资。', formula: 'I = S − NX', assumption: '忽略净要素收入、资本转移与统计误差。', counter: '恒等式不告诉你因果方向。' } },
            { id: 'NX', x: 695, y: 330, w: 110, label: '净出口 NX', sub: '国外储蓄的另一面', kind: 'var', info: { what: '开放经济里 NX（更一般是经常账户 CA）为负，等于国外净借给本国。', formula: 'S − I = NX（或 CA）', assumption: '忽略净要素收入与转移。', counter: '美国 2024：S − 国内总投资 = −4.35 pp，NETFI = −4.06% GDP。' } }
          ],
          edges: [
            { id: 'Y-Sp', from: 'Y', to: 'Sp', kind: 'identity', label: '+', via: [[220, 130]], dy: -6, info: { what: '收入增加使私人储蓄增加（给定 T、C）。', sign: '+', horizon: '同期', assumption: '恒等式。', counter: '收入变动会连带改变 C（行为）。' } },
            { id: 'C-Sp', from: 'C', to: 'Sp', kind: 'identity', label: '−', info: { what: '给定收入与税，消费越多私人储蓄越少。', sign: '−', horizon: '同期', assumption: '恒等式。', counter: '长期的权衡：今天少消费换明天多产出（黄金律，04.2）。' } },
            { id: 'T-Sp', from: 'T', to: 'Sp', kind: 'identity', label: '−', info: { what: '税收越高，私人可支配收入越低。', sign: '−', horizon: '同期', assumption: '恒等式（C 不变）。', counter: '若 C 随可支配收入下降，则私人储蓄下降较少。' } },
            { id: 'T-Sg', from: 'T', to: 'Sg', kind: 'identity', label: '+', info: { what: '税收越高，公共储蓄越高。', sign: '+', horizon: '同期', assumption: '恒等式。', counter: '会计上 S_p 与 S_g 反向变动、S 不变（C 不变时）。' } },
            { id: 'G-Sg', from: 'G', to: 'Sg', kind: 'identity', label: '−', info: { what: '政府购买越多，公共储蓄越低（赤字更大）。', sign: '−', horizon: '同期', assumption: '恒等式。', counter: '赤字是否被私人储蓄抵消是行为问题。' } },
            { id: 'Sp-S', from: 'Sp', to: 'S', kind: 'identity', label: '+', info: { what: '国民储蓄 = 私人 + 公共。', sign: '+', horizon: '同期', assumption: '恒等式。', counter: '—' } },
            { id: 'Sg-S', from: 'Sg', to: 'S', kind: 'identity', label: '+', info: { what: '公共储蓄为负时拉低国民储蓄。', sign: '+', horizon: '同期到多年', assumption: '私人储蓄不随之上升（非李嘉图等价）。', counter: '李嘉图等价：私人储蓄上升抵消；紧缩时私人储蓄也会变化。' } },
            { id: 'S-I', from: 'S', to: 'I', kind: 'identity', label: 'I = S − NX', info: { what: '封闭经济 NX = 0 时 I = S（事后恒等式）；开放时 I = S − NX。', sign: '+', horizon: '同期', assumption: '恒等式；国内投资的资金可来自本国或国外。', counter: '短期因果是 I → Y → S（02.1）；长期叙述 S → I 仅在 Y 由供给决定、封闭时才合理。' } },
            { id: 'NX-I', from: 'NX', to: 'I', kind: 'identity', label: '− NX', bend: 18, info: { what: 'NX < 0 时国内投资高于国内储蓄，差额由国外储蓄融资。', sign: '−', horizon: '同期', assumption: '忽略净要素收入与转移。', counter: '国外储蓄是否导致国内投资增加，是行为问题（06.2）。' } }
          ],
          controls: [{ id: 'C', label: '消费 C（占 Y，示意）', min: 40, max: 80, step: 1, value: 60, unit: '%' }, { id: 'G', label: '政府购买 G（示意）', min: 10, max: 30, step: 1, value: 20, unit: '%' }, { id: 'T', label: '净税 T（示意）', min: 10, max: 30, step: 1, value: 18, unit: '%' }, { id: 'NX', label: '净出口 NX（示意）', min: -10, max: 10, step: 1, value: 0, unit: '%' }],
          compute: v => { const Sp = 100 - v.T - v.C, Sg = v.T - v.G, S = 100 - v.C - v.G, I = S - v.NX; return {
            readouts: [{ label: 'S_p = Y−T−C', value: Sp, digits: 0 }, { label: 'S_g = T−G', value: Sg, digits: 0, tone: Sg < 0 ? 'warn' : '' }, { label: 'S = Y−C−G', value: S, digits: 0 }, { label: 'I = S − NX', value: I, digits: 0 }],
            nodes: { Sp: { sub: `Y−T−C = ${Sp}` }, Sg: { sub: `T−G = ${Sg}` }, S: { sub: `S_p+S_g = ${S}` }, I: { sub: `${I}` } },
            edges: { 'NX-I': { label: v.NX === 0 ? '− NX（封闭）' : `− NX = ${-v.NX}` } },
            message: '默认值 Y=100，C=60，G=20，T=18 ⇒ S_p=22，S_g=−2，S=20=I。把 T 调到 22（C 不变）：S_p=18，S_g=+2，S 仍为 20——S 只由 Y−C−G 决定，T 只改变分配；T 变化是否影响 C 属于行为问题。' }; } },
        { type: 'callout', tone: 'identity', title: 'S = I：恒等式，还是因果？', paragraphs: ['封闭经济里 S = I 是**事后恒等式**，不含因果。02.1 里的因果是 I → Y → S（投资是需求冲击，储蓄是结果）；04.x 的长期叙述是 S → I（Y 由供给固定时，储蓄率决定投资）。同一个等式在两个时域里被用作方向相反的因果叙述，只有明确“Y 由谁决定”时才合法。开放经济里 S ≠ I，国内投资可由国外储蓄融资。'] },
        { type: 'text', paragraphs: ['美国的数据把这一点摆在眼前：下表所选年份里，除 1960 年外国民总储蓄都低于国内总投资（逐年看，1976 年之后各年均如此；此前 S > I 的年份不少），差额与经常账户逆差大体对应。'] },
        { type: 'chart', title: '美国国民总储蓄与国内总投资占 GDP 的比重（选取年份）', question: '美国国内总投资比储蓄多多少？这差额是什么？', w: 740, h: 400,
          x: { min: 1960, max: 2024, label: '年份（选取 1960、1980、2000、2007、2010、2019、2023、2024；连线非逐年）', ticks: 4, fmt: v => String(Math.round(v)) }, y: { min: 12, max: 26, label: '% of GDP', digits: 0, ticks: 7 },
          series: [
            { id: 'S', label: '国民总储蓄 S', pts: [[1960, 23.41], [1980, 22.06], [2000, 20.74], [2007, 17.35], [2010, 15.29], [2019, 19.33], [2023, 17.77], [2024, 17.27]], labelAt: 'end', labelDy: 26, info: { what: '国民总储蓄 / GDP。', formula: 'GSAVE 年内四季平均 / GDPA', assumption: 'GSAVE 为季调年率，取年内四季平均。2026 年只有 Q1–Q3，表取到 2024。', counter: '总储蓄含补偿折旧的部分；总额 ≠ 净额。' } },
            { id: 'I', label: '国内总投资合计', pts: [[1960, 22.58], [1980, 23.31], [2000, 23.68], [2007, 22.56], [2010, 18.67], [2019, 21.67], [2023, 21.58], [2024, 21.62]], labelAt: 'end', labelDy: -10, info: { what: '私人国内总投资（GPDIA，含存货与住宅）+ 政府总投资（A782RC1A027NBEA），占 GDPA 的比重。', assumption: '两者相加作“国内总投资合计”。', counter: '1980 年残差 −1.55 pp 的原因未逐项分解（未验证）。' } }],
          caption: '来源：FRED/BEA（2026-12-06 取得，现行 vintage）：GSAVE（十亿美元，季调年率，取年内四季平均）；GPDIA（私人国内总投资，年度）；A782RC1A027NBEA（政府总投资，年度）；GDPA（名义 GDP，年度；十亿美元，FRED 页面 2026-12-06 核对）。' },
        { type: 'table', title: '美国储蓄、投资与经常账户（% of GDP）', head: ['年', '国民总储蓄 S', '私人总投资', '政府总投资', '国内总投资合计', 'S − 投资', 'NETFI', '残差*'],
          rows: [['1960', '23.41', '15.94', '6.64', '22.58', '+0.83', '+0.58', '+0.24'], ['1980', '22.06', '18.55', '4.76', '23.31', '−1.25', '+0.30', '−1.55'], ['2000', '20.74', '19.89', '3.79', '23.68', '−2.94', '−3.87', '+0.93'], ['2007', '17.35', '18.47', '4.09', '22.56', '−5.20', '−5.12', '−0.08'], ['2010', '15.29', '14.39', '4.28', '18.67', '−3.38', '−2.92', '−0.46'], ['2019', '19.33', '18.08', '3.59', '21.67', '−2.34', '−2.08', '−0.26'], ['2023', '17.77', '18.06', '3.51', '21.58', '−3.81', '−3.38', '−0.42'], ['2024', '17.27', '18.06', '3.56', '21.62', '−4.35', '−4.06', '−0.29']],
          note: '来源同图（FRED/BEA；NETFI = Balance on Current Account, NIPA’s，十亿美元季调年率，年内四季平均）。*残差 = S − 国内总投资 − NETFI（% GDP），包括资本账户转移、统计误差与分母口径（GDP vs GNI）等；1980 年的 −1.55 较大，原因未逐项分解（未验证）。**口径**：NIPA 的国民总储蓄 GSAVE 是 GNI 口径，政府投资计入投资 I，政府购买 G 在这里仅指政府消费；这样才与 Y = C + I + G + NX 一致（I 含政府投资）。读法：2024 年国民储蓄 17.27% 比国内总投资 21.62% 少 4.35 个百分点，对应经常账户逆差约 4.06% GDP——国内投资的一部分由国外储蓄融资。' },
        { type: 'details', summary: '展开：美国净投资被折旧“吃掉”（私人口径）', blocks: [
          { type: 'table', head: ['年', '私人 CFC / GDP', '私人总投资 / GDP', '私人净国内投资 / GDP', '补偿折旧占私人总投资'], rows: [['1960', '8.89%', '15.94%', '7.06%', '56%'], ['1980', '11.72%', '18.55%', '6.83%', '—'], ['2000', '12.01%', '19.89%', '7.87%', '—'], ['2010', '12.85%', '14.39%', '1.54%', '—'], ['2019', '13.37%', '18.08%', '4.71%', '—'], ['2024', '13.61%', '18.06%', '4.45%', '75%']], note: '来源：FRED/BEA：A024RC1A027NBEA（私人 CFC，十亿美元，年度，NSA）、GPDIA、GDPA，2026-12-06 取得，现行 vintage。口径提醒：GPDI 含存货与住宅；私人 CFC 不含政府资本，所以“私人净国内投资”= GPDI − 私人 CFC 是不完全一致的差（政府的 CFC 未减），仅作方向性说明。表中“—”处手稿未给出该比例。' },
          { type: 'text', paragraphs: ['含义：总投资占 GDP 变化不大，但折旧份额上升使净投资下降——私人总投资中“补偿折旧”的比例由 1960 年的 56%（8.89/15.94）升至 2024 年的 75%（13.61/18.06）。**只有净投资才增加 K**。PWT 美国折旧率 delta 1960 年 0.0324、1980 年 0.0352、2000 年 0.0381、2023 年 0.0479；csh_i 为 0.230、0.244、0.271、0.231。δ 上升与软件、设备在资本中占比上升方向一致，但这一解释**未验证**。示意取 δ = 0.1 只为数字干净，实证 δ 约 3%–5%（PWT）——两者必须区分。'] },
          { type: 'text', paragraphs: ['资本/产出：BEA 固定资产净存量（现行成本，FRED K1TTOTL1ES000，2024 年 91,548,535 百万美元，该序列“Total”的具体资产构成页面未写明）/ 名义 GDP 2024（29,381.0 十亿美元）= 3.12；PWT 美国 cn/cgdpo 2023 = 3.24。二者口径不同、数量级一致，**不等同**。政府总储蓄（GGSAVE，FRED，季调年率）2026Q3 为 −1,259.350（单位与标题已核），只用于说明公共储蓄为负。'] }] }
      ] },

    /* ============ 7. dynamics ============ */
    { id: 'dynamics', title: '储蓄如何积累成资本：Δk = s f(k) − δk', lead: '把储蓄行为 S = sY、封闭经济 I = S 与积累方程合起来，就得到每工人资本的动态方程。关键图是“储蓄曲线 vs 折旧线”：二者之差就是 k 的增量。',
      blocks: [
        { type: 'equation', kind: 'behavior', title: '储蓄行为（本课假设）', lines: ['S_t = sY_t，0 < s < 1　（封闭：I_t = S_t = sY_t）'], symbols: [{ sym: 's', meaning: '国民储蓄率', unit: '比率，常数' }], note: '这是行为假设，不是恒等式。s 其实随收入、利率、人口结构、预期、社会保障制度与金融发展而变（05.3、04.4），常数 s 只是第一近似。' },
        { type: 'derivation', title: '推出每工人资本的动态方程', assumptions: ['N 不变、技术不变、封闭经济', 's、δ 为常数', 'k 不影响 s'],
          steps: [
            { expr: 'K_{t+1} = (1−δ)K_t + sF(K_t, N)', why: '积累方程 + I = S = sY' },
            { expr: 'K_{t+1}/N = (1−δ)K_t/N + sF(K_t, N)/N', why: '两边除以 N' },
            { expr: 'k_{t+1} = (1−δ)k_t + s f(k_t)', why: '用每工人形式 F/N = f(k)' },
            { expr: 'Δk_t ≡ k_{t+1} − k_t = s f(k_t) − δk_t', why: '两边减 k_t' },
            { expr: 'Δk/k = s f(k)/k − δ，f(k)/k = APK 随 k 下降', why: '除以 k；APK 递减见 §4' }
          ], result: 's f(k) 是每工人总储蓄（= 投资）；δk 是每工人折旧，即“保持 k 不变所需的投资”。Δk > 0 当且仅当 s f(k) > δk。k 越大，k 的增长率越低，即使 s、δ 不变。若 N 以速率 n 增长，近似为 Δk ≈ s f(k) − (δ+n)k（预告，04.2/04.4 推导）。' },
        { type: 'chart', title: '储蓄曲线 vs 折旧线（示意：f(k) = √k）', question: '给定 k，储蓄多于还是少于折旧？k 会往哪边走？', w: 720, h: 420,
          x: { min: 0, max: 10, label: '每工人资本 k', digits: 0, ticks: 10 }, y: { min: 0, max: 2, label: '每工人储蓄与折旧', digits: 1, ticks: 10 },
          controls: [{ id: 's', label: '储蓄率 s（示意）', min: 0.05, max: 0.5, step: 0.05, value: 0.2, digits: 2 }, { id: 'd', label: '折旧率 δ（示意）', min: 0.02, max: 0.2, step: 0.01, value: 0.1, digits: 2 }, { id: 'k0', label: '初始 k₀', min: 0.5, max: 9, step: 0.5, value: 1 }, { id: 't', label: '经过期数 t', min: 0, max: 60, step: 1, value: 0 }],
          compute: v => { const path = kpath(v.k0, v.s, v.d, 60), k = path[v.t], y = Math.sqrt(k), sy = v.s * y, dk = v.d * k; const sc = [], dl = []; for (let x = 0; x <= 10.001; x += 0.1) { sc.push([x, v.s * Math.sqrt(x)]); dl.push([x, v.d * x]); }
            const kst = Math.pow(v.s / v.d, 2);
            const marks = [{ id: 'sv', label: `储蓄 sy=${f1(sy, 3)}`, x: k, y: sy, dy: -14, info: { what: '当前 k 处每工人储蓄（= 投资）。', formula: 's√k', assumption: '示意：f(k) = √k。', counter: '这是总投资，不是净投资。' } }, { id: 'dp', label: `折旧 δk=${f1(dk, 3)}`, x: k, y: dk, dy: 22, info: { what: '当前 k 处每工人折旧。', formula: 'δk', assumption: 'δ 为常数。', counter: '实证 δ 约 3%–5%（PWT）；0.1 仅为示意。' } }];
            if (kst <= 10) marks.push({ id: 'ks', label: `k*=${f1(kst, 2)}（预览）`, x: kst, y: v.s * Math.sqrt(kst), dy: -48, info: { what: '预览（04.2 拥有）：储蓄曲线与折旧线的交点，s f(k*) = δk*。示意参数下 k* = (s/δ)²。', formula: 'k* = (s/δ)²（仅 f=√k）', assumption: '预览，本课不做 s、δ 的比较静态，不讨论黄金律与收敛速度。', counter: '模型的“收敛”是同一模型内 k 向自己的 k* 靠近；跨国数据是否收敛是经验问题，取决于是否控制储蓄率、人口、技术（04.2/04.3）。' } });
            return { series: [{ id: 'sf', label: 's f(k)：储蓄 = 投资', pts: sc, labelAt: 'end', labelDy: v.s * Math.sqrt(10) > v.d * 10 ? -10 : 20, info: { what: '每工人总储蓄（= 总投资）曲线，随 k 上升但越来越平。', formula: 's f(k)', assumption: 'f 凹；s 常数。', counter: 's 随收入变化时曲线形状会变。' } }, { id: 'dl', label: 'δk：折旧线', pts: dl, color: 'var(--c3)', labelAt: 'end', labelDy: v.s * Math.sqrt(10) > v.d * 10 ? 22 : -10, info: { what: '每工人折旧（保持 k 不变所需的投资）。直线。', formula: 'δk', assumption: 'δ 常数。', counter: 'n ≠ 0 时直线变陡为 (δ+n)k（预告）。' } }], marks,
              readouts: [{ label: `k_${v.t}`, value: k, digits: 4 }, { label: 'y = √k', value: y, digits: 4 }, { label: 'Δk = sy − δk', value: sy - dk, digits: 4, tone: sy - dk < 0 ? 'bad' : 'good' }, { label: 'k 的增长率 Δk/k', value: 100 * (sy - dk) / k, unit: '%', digits: 2 }, { label: '每工人消费 c = y − sy', value: y - sy, digits: 4 }],
              message: sy > dk ? '储蓄曲线在折旧线上方：Δk > 0，k 上升。' : sy < dk ? '折旧线在储蓄曲线上方：Δk < 0，k 下降（资本过多）。' : 'Δk = 0。' }; } },
        { type: 'chart', title: 'k 的时间路径：从低于或高于交点出发（示意）', question: '为什么 k 的增长会放慢？两个起点的路径怎样都向同一个水平靠近？', w: 720, h: 400,
          x: { min: 0, max: 60, label: '期数 t', digits: 0, ticks: 6 }, y: { min: 0, max: 10, label: '每工人资本 k', digits: 0, ticks: 5 },
          controls: [{ id: 's', label: '储蓄率 s（示意）', min: 0.05, max: 0.5, step: 0.05, value: 0.2, digits: 2 }, { id: 'd', label: '折旧率 δ（示意）', min: 0.02, max: 0.2, step: 0.01, value: 0.1, digits: 2 }, { id: 'k0', label: '低起点 k₀', min: 0.5, max: 4, step: 0.5, value: 1 }, { id: 'k1', label: '高起点 k₀', min: 5, max: 9.5, step: 0.5, value: 9 }],
          compute: v => { const lo = kpath(v.k0, v.s, v.d, 60), hi = kpath(v.k1, v.s, v.d, 60), kst = Math.pow(v.s / v.d, 2);
            return { series: [{ id: 'lo', label: '低起点', pts: lo.map((k, t) => [t, k]), labelAt: 'end', labelDy: 18, info: { what: '起点低于交点：储蓄 > 折旧，k 上升，但增量逐期缩小。', formula: 'k_{t+1} = (1−δ)k_t + s√k_t', assumption: '示意：f = √k，s、δ 常数，N 固定。', counter: '默认 s=0.2、δ=0.1、k₀=1：Δk 由 t=0 的 0.100 降到 t=30 的 0.039。' } }, { id: 'hi', label: '高起点', pts: hi.map((k, t) => [t, k]), color: 'var(--c3)', labelAt: 'start', labelDy: -10, info: { what: '起点高于交点（资本过多）：折旧 > 储蓄，k 下降。', formula: '同上', assumption: '示意。', counter: '默认 k₀=9：t=1 时 k=8.7，t=5 时 7.6849，t=30 时 4.897——仍在下降，尚未到 4。' } }],
              hlines: kst <= 10 ? [{ y: kst, x: 28, label: `预览：k* = (s/δ)² = ${f1(kst, 2)}（04.2）` }] : [],
              readouts: [{ label: 'k₃₀（低起点）', value: lo[30], digits: 3 }, { label: 'k₃₀（高起点）', value: hi[30], digits: 3 }, { label: '低起点 t=0 增长率', value: 100 * (lo[1] / lo[0] - 1), unit: '%', digits: 1 }, { label: '低起点 t=30 增长率', value: 100 * (lo[31] / lo[30] - 1), unit: '%', digits: 1 }] }; } },
        { type: 'table', title: '数值例：f(k) = √k，s = 0.2，δ = 0.1，k₀ = 1，N = 1（示意）', head: ['t', 'k_t', 'y_t', 's·y_t（储蓄=投资）', 'δ·k_t（折旧）', 'Δk_t', 'c_t = y_t − s·y_t'],
          rows: [[0, 1.0000, 1.0000, 0.2000, 0.1000, 0.1000, 0.8000], [1, 1.1000, 1.0488, 0.2098, 0.1100, 0.0998, 0.8390], [2, 1.1998, 1.0953, 0.2191, 0.1200, 0.0991, 0.8763], [3, 1.2989, 1.1397, 0.2279, 0.1299, 0.0980, 0.9117], [5, 1.4936, 1.2221, 0.2444, 0.1494, 0.0951, 0.9777], [10, 1.9488, 1.3960, 0.2792, 0.1949, 0.0843, 1.1168], [20, 2.6792, 1.6368, 0.3274, 0.2679, 0.0594, 1.3095], [30, 3.1758, 1.7821, 0.3564, 0.3176, 0.0388, 1.4257]].map(r => r.map((x, i) => i === 0 ? String(x) : x.toFixed(4))),
          note: '对账：t=0：k₁ = 0.9×1 + 0.2×1 = 1.1；t=1：k₂ = 0.9×1.1 + 0.2×1.0488 = 1.19976 ≈ 1.1998。k 的增长率：t=0 为 10.0%，t=20 为 0.0594/2.6792 = 2.2%，t=30 为 1.2%——**递减**；y 的增长率也递减（t=0→1：4.9%）。全部为示意，不是实证。' },
        { type: 'callout', tone: 'example', title: '三个特例（示意）', paragraphs: ['**初始资本过多**：k₀ = 9，s = 0.2，δ = 0.1：sy = 0.2×3 = 0.6 < δk = 0.9 ⇒ Δk = −0.3，k₁ = 8.7；t=5：7.6849；t=30：4.897（仍向下）。', '**零储蓄**：s = 0 ⇒ k_{t+1} = 0.9k_t，k₀ = 4 ⇒ 3.6、3.24、2.916、2.6244、2.362、2.1258、1.9132（t=7）；半衰期 ln0.5/ln0.9 = 6.58 年。', '**预览，不是本课结论**：由 0.2√k = 0.1k 得 √k = 2，k* = 4，y* = 2。上表 t=30 时 k = 3.18 尚未到 4；k₀=9 路径 t=30 为 4.897，也尚未到 4。稳态求解、比较静态、黄金律、收敛速度由 04.2 负责。'] },
        { type: 'callout', tone: 'note', title: '预览（04.2 拥有，本课不推）', paragraphs: ['在本课这个没有技术进步的模型里，更高的储蓄率 s 会抬高储蓄曲线，因此长期的产出**水平**更高，但**不会**使长期增长率更高：k 的增长终将放慢。这一结论的推导、稳态与比较静态在 04.2；技术进步如何改变增长率见 04.3。'] },
        { type: 'callout', tone: 'counter', title: '边界：这一动态什么时候不成立', paragraphs: ['(1) 若 f 是线性的（AK 型技术），APK 不递减、没有自限，增长内生（04.3 预览）。(2) 若 s 随 Y 下降，同样不收敛。(3) 需求不足的经济里 Y < F(K, N)，S 与 I 的短期路径由 02.1 决定。(4) 模型把 s、δ、投资效率当成外生——为什么它们在国家间、时间上不同（制度、金融摩擦），模型解释不了（04.4/05.x/08.4）。'] }
      ] },

    /* ============ 8. short vs long ============ */
    { id: 'shortlong', title: '短期与长期：同一个“储蓄”，因果方向相反', lead: '短期价格粘性、Y 由需求决定：想多储蓄会压低需求与产出（节约悖论）。长期 Y 由供给决定：多储蓄释放资源、增加投资与资本。两条链并不矛盾，条件不同。',
      blocks: [
        { type: 'diagram', title: '储蓄意愿上升：短期链 vs 长期链', question: '同样是“居民想多储蓄”，在两个时域里最终对产出分别有什么影响？', w: 780, h: 360, fontSize: 15,
          layers: [{ id: 'short', label: '短期：需求决定（02.1）', hint: '价格粘性、闲置产能；Y = Z；S 是结果' }, { id: 'long', label: '长期：供给决定（04.1）', hint: '价格/利率调整使 Y = Y_n；S 决定下期 K' }], defaultLayer: 'short',
          nodes: [
            { id: 'sh', x: 95, y: 170, w: 130, label: '储蓄意愿 ↑', kind: 'shock', info: { what: '居民想少消费、多储蓄（短期：自主消费 c₀ ↓；长期：储蓄率 s ↑）。', assumption: '外生冲击。', counter: '储蓄意愿本身由什么决定见 05.3。' } },
            { id: 'C', x: 270, y: 70, w: 110, label: '消费 C ↓', kind: 'var', info: { what: '储蓄意愿上升直接降低消费。', sign: '−', assumption: '给定收入。', counter: '长期里 C 的下降是“今天少消费换明天多产出”的权衡（黄金律，04.2）。' } },
            { id: 'Z', x: 450, y: 70, w: 120, label: '需求 Z ↓', layers: ['short'], kind: 'var', info: { what: '短期总需求下降。', sign: '+（C→Z）', assumption: '价格粘性、有闲置产能。', counter: '若利率下降、财政扩张等需求支撑配合，需求不一定下降（02.3/03.4 的政策组合）。' } },
            { id: 'Y', x: 640, y: 70, w: 110, label: '产出 Y ↓', layers: ['short'], kind: 'outcome', info: { what: '短期产出由需求决定：Z ↓ ⇒ Y ↓（乘数放大）。', sign: '+（Z→Y）', assumption: 'Y = Z。', counter: '满产时无效（03.x）。' } },
            { id: 'S', x: 440, y: 205, w: 120, label: '储蓄 S', kind: 'var', info: { what: '短期：S ≡ Y − C − G 是**结果**，可能不变或下降（节约悖论）；长期：S = sY 决定投资。', formula: 'S ≡ Y − C − G', assumption: '会计恒等式始终成立。', counter: '恒等式不说明谁决定谁。' } },
            { id: 'I', x: 640, y: 205, w: 100, label: '投资 I', kind: 'var', info: { what: '短期：投资是需求冲击，I → Y → S；长期：I = S（封闭）。', formula: 'I = S（封闭）', assumption: '封闭；长期叙述需金融中介运转。', counter: '开放经济里 I ≠ S。' } },
            { id: 'K', x: 640, y: 310, w: 100, label: '资本 K ↑', layers: ['long'], kind: 'stock', info: { what: '长期投资增加，积累成更多资本。', formula: 'K_{t+1} = (1−δ)K_t + I_t', sign: '+', horizon: '数年到数十年', assumption: '净投资为正。', counter: '增量递减：k 越大 Δk 越小。' } },
            { id: 'Yn', x: 440, y: 310, w: 120, label: '供给产出 Y_n ↑', layers: ['long'], kind: 'outcome', info: { what: '长期供给侧产出 Y_n = F(K, N) 随 K 上升。', formula: 'Y_n = F(K, N)', sign: '+（递减）', assumption: '要素充分利用，价格与利率调整使需求不构成约束。', counter: '需求不足的长期影响（“长期停滞”论，细节未验证）可能压低 Y_n，本课不下断言。' } }
          ],
          edges: [
            { id: 'sh-C', from: 'sh', to: 'C', kind: 'causal', label: '−', info: { what: '更高的储蓄意愿使消费下降。', sign: '−', horizon: '同期', assumption: '给定收入。', counter: '两个时域里这一步相同，分歧发生在后面。' } },
            { id: 'C-Z', from: 'C', to: 'Z', kind: 'causal', layers: ['short'], label: '+', info: { what: '消费是需求的一部分。', sign: '+', horizon: '同期', assumption: '价格粘性。', counter: '开放经济里需求流向国外时乘数更小。' } },
            { id: 'Z-Y', from: 'Z', to: 'Y', kind: 'causal', layers: ['short'], label: '+', info: { what: '需求决定产出（02.1）。', sign: '+', horizon: '季到年', assumption: '价格粘性、闲置产能。', counter: '满产时需求增加只推高价格（03.x）。' } },
            { id: 'Y-S', from: 'Y', to: 'S', kind: 'identity', layers: ['short'], label: 'S ≡ Y−C−G', labelAt: 0.2, info: { what: '短期里储蓄是结果：Y 降得足够多时，S 最终不变或下降。', sign: '+', horizon: '同期', assumption: '恒等式。', counter: '节约悖论：想多储蓄，总储蓄反而可能不增。' } },
            { id: 'I-Z', from: 'I', to: 'Z', kind: 'causal', layers: ['short'], label: '+ 需求冲击', labelAt: 0.3, info: { what: '短期里投资是需求冲击：I ↑ ⇒ Z ↑ ⇒ Y ↑ ⇒ S ↑（02.1）。', sign: '+', horizon: '季到年', assumption: '价格粘性、闲置产能。', counter: '满产时无效。' } },
            { id: 'sh-S', from: 'sh', to: 'S', kind: 'causal', layers: ['long'], label: 'S = sY ↑', info: { what: '长期：Y = Y_n 由供给固定时，s ↑ 直接抬高储蓄。', sign: '+', horizon: '十年以上', assumption: 'Y = Y_n；价格/利率调整使需求不是约束。', counter: '若经济处于需求不足，s ↑ 压低 C，Y ↓，I 也可能 ↓。' } },
            { id: 'S-I', from: 'S', to: 'I', kind: 'identity', layers: ['long'], label: 'S = I', info: { what: '封闭、Y 由供给决定时，储蓄率决定投资。', sign: '+', horizon: '年到十年', assumption: '封闭、金融中介运转。', counter: '开放经济里国内储蓄可流向国外。' } },
            { id: 'I-K', from: 'I', to: 'K', kind: 'identity', layers: ['long'], label: '积累', info: { what: '投资扣掉折旧后积累成资本。', formula: 'K_{t+1} = (1−δ)K_t + I_t', sign: '+', horizon: '下一期起', assumption: '净投资为正。', counter: '折旧漏出使增量逐期缩小。' } },
            { id: 'K-Yn', from: 'K', to: 'Yn', kind: 'causal', layers: ['long'], label: '+', info: { what: '资本增加使供给产出上升，但增量递减。', formula: 'Y_n = F(K, N)', sign: '+，凹', horizon: '同期', assumption: 'F 凹。', counter: '资本被错配时几乎不增产出。' } },
            { id: 'Yn-S', from: 'Yn', to: 'S', kind: 'feedback', layers: ['long'], label: '+（环）', info: { what: '正反馈：产出增加使储蓄增加，进入下一轮积累。', sign: '+', horizon: '多期', assumption: 'S = sY，s 常数。', counter: '被折旧与递减报酬自限（见上一节）。' } }
          ] },
        { type: 'callout', tone: 'note', title: '两条链为什么不矛盾', paragraphs: ['短期链在价格粘性、闲置产能下成立；长期链在要素被充分利用、Y 由供给决定时成立。政策含义：增加储蓄的“时机”与“需求支撑”（利率下降、财政）需要配合（02.3/03.4 的政策组合）。'] },
        { type: 'text', paragraphs: ['**为什么长期分析可以抽象掉周期。** (i) 研究的时域是十年到半世纪，周期波动围绕趋势——这是一个假设，并非总成立：迟滞（hysteresis）与金融危机的持久损失是反例。(ii) 实证上，美国人均实际 GDP 年增长在衰退年为负（2009 年 −3.43%，2020 年 −2.47%），随后恢复，1960–2024 年的趋势增长约 2.00%/年；年度波动小于趋势按复利的累积。(iii) 教学上先隔离供给机制，再合成（03.4 做了中期合成，长期合成只在直觉层）。'] },
        { type: 'table', title: '短期冲击留下长期痕迹：资本版本的“迟滞”（示意）', head: ['t', 'Y', 'I = S = 0.2Y', 'δK', 'K_{t+1}'],
          rows: [['0', '100.000', '20.000', '10.000', '110.000'], ['1', '104.881', '20.976', '11.000', '119.976'], ['2', '109.534', '21.907', '11.998', '129.885']], note: '示意：N = 100，F = √(K×N)，s = 0.2，δ = 0.1，K₀ = 100（与上一节每工人表一致，k = K/N）。若此时需求冲击使 Y < Y_n，改变的是 Y 与 S 的短期路径；周期因素通过**是否改变了 I**（投资下降 ⇒ K 下降）留下持久影响——供给与需求相互作用的最小例，实证上有多大没有在本课核实。' }
      ] },

    /* ============ 9. pitfalls ============ */
    { id: 'pitfalls', title: '误区、反例，以及模型解释不了的事', lead: '这条积累链很干净，但干净的代价是把很多东西当成外生。',
      blocks: [
        { type: 'table', title: '常见误区', head: ['误区', '为什么不对'], rows: [
          ['“S = I 所以储蓄决定投资”', '恒等式不含因果。短期因果是 I → Y → S；长期叙述 S → I 只在封闭且 Y 由供给决定时合理；开放经济 S ≠ I（美国 2024：−4.35 pp）。'],
          ['“多储蓄总是好”', '短期可能压低需求（节约悖论）；长期 s 太高使消费过低（黄金律，04.2）。本课只提示，不做比较静态。'],
          ['“资本多就一定富”', '跨国数据里资本与产出强相关，但斜率 0.79 混入技术差异；资本使用效率与测量也不同（尼日利亚 cn/cgdpo 约 9.84 为数据异常示例）。'],
          ['混淆 CRS 与递减报酬', 'CRS 是同时放大两种要素；递减是只增加一种。'],
          ['混淆人均 GDP 与每工人产出，混淆总额与净额', '人均用总人口为分母，每工人用就业者；总投资的大部分补偿折旧，净投资才增加 K。'],
          ['“70 法则是预测”', '只是复利算术；g 会变（日本 3.73% → 0.80%）。'],
          ['“追赶是自动的”', '韩国、中国追赶，阿根廷、尼日尔、马达加斯加长期停滞或下降；模型的“条件收敛”需要 s、人口、技术等条件相同（04.2）。'],
          ['“把钱存银行 = 储蓄增加”', '国民核算里储蓄是流量：收入减消费，不是金融资产存量。买股票也不是投资。']] },
        { type: 'callout', tone: 'counter', title: '模型解释不了的事', paragraphs: ['(i) 为什么 s 不同、δ 变化、投资效率不同（制度、金融摩擦，04.4/05.x/08.4）；(ii) 技术 A 的来源（04.3）；(iii) 资本异质与加总问题；(iv) 总量生产函数在不同国家是否是同一函数；(v) 需求不足的长期影响（长期停滞论，细节未验证）；(vi) 大国储蓄率与投资率差异持续存在、资本却没有如理论预期大量流向穷国（06.2）。'] },
        { type: 'callout', tone: 'data', title: '本页的 “未验证” 清单', paragraphs: ['Blanchard 8e 具体章节号与记号（未核实）；PWT 早期各国水平的可靠性；中国 GDP 数据质量争论；美国 PWT δ 上升的原因；1980 年 S − I − NETFI 残差的原因；K1TTOTL1ES000 的资产构成；“资本弹性约 1/3”这类常见取值及其与 labsh 的关系；长期停滞、迟滞、剑桥资本争论只作提示；增长数据会随 vintage 修订。本页没有对追赶或停滞的原因下结论。'] }
      ] }
  ],
  quiz: [
    { q: '人均 GDP 年增长 3.5%，70 法则下翻番约需几年？', answer: 20, tol: 0.2, unit: '年', why: '70/3.5 = 20 年；精确 ln2/ln1.035 = 20.15 年，近似很好。', section: 'growth', type: '计算' },
    { q: 'F = √(K×N)，K = 900，N = 100。求 y = Y/N；若 K、N 同时翻倍，y 如何变？', options: ['y = 3；翻倍后 y = 6', 'y = 3；翻倍后 y 不变（Y = 600，N = 200）', 'y = 9；翻倍后 y = 9', 'y = 30；翻倍后 y 增为约 42'], answer: 1, why: 'Y = √(900×100) = 300，k = 9，y = 3；K=1800、N=200 时 Y = 600，y = 3（CRS：y 只依赖 k）。', section: 'production', type: '计算' },
    { q: 'N = 100，F = √(K×N)。K 从 400 增到 410，Y 增加多少？', answer: 2.485, tol: 0.01, unit: '', why: '√(410×100) − 200 = 202.485 − 200 = 2.485；K 从 100 到 110 则增 4.881。同样 10 单位资本在 K 更大时贡献更小（递减）。', section: 'production', type: '计算' },
    { q: 'K = 100，I = 20，δ = 0.1。下期 K 是多少？', answer: 110, tol: 0.01, unit: '', why: 'K_{t+1} = 0.9×100 + 20 = 110。若 I = 0，K 每期乘 0.9，半衰期 6.58 年，第 7 年才低于一半。', section: 'accum', type: '计算' },
    { q: 'Y = 100，C = 60，G = 20，T = 18。国民储蓄 S 是多少？若 T 改为 22（C 不变），S 变为多少？', options: ['S = 20；T = 22 时 S = 24', 'S = 20；T = 22 时 S = 20，只是 S_p = 18、S_g = +2', 'S = 22；T = 22 时 S = 18', 'S = 22；T = 22 时 S = 22'], answer: 1, why: 'S ≡ Y − C − G = 20，与 T 无关；T 只改变分配：S_p = Y−T−C 从 22 降到 18，S_g = T−G 从 −2 升到 +2。C 是否随 T 变是行为问题。', section: 'saving', type: '计算' },
    { q: '读图（储蓄曲线 vs 折旧线）：f(k) = √k，s = 0.2，δ = 0.1。k = 9 时 Δk 是多少？', answer: -0.3, tol: 0.01, unit: '', why: 'sy = 0.2×3 = 0.6，δk = 0.9，Δk = −0.3，k 下降。k = 1 时 Δk = 0.2 − 0.1 = +0.1。', section: 'dynamics', type: '读图' },
    { q: 's = 0，δ = 0.1，k₀ = 4。k₃ 是多少？', answer: 2.916, tol: 0.01, unit: '', why: 'k_t = 4×0.9^t，k₃ = 4×0.729 = 2.916（k₇ = 1.9132）。', section: 'dynamics', type: '计算' },
    { q: '读表：PWT 韩国 1970 年人均 3,077，2023 年 56,283（2021 美元）。年均增长率约为多少（%）？', answer: 5.64, tol: 0.02, unit: '%', why: '倍数 18.29；18.29^{1/53} − 1 = 5.64%；翻番年数 ln2/ln1.0564 = 12.6 年（70 法则 12.4）。', section: 'facts', type: '读表' },
    { q: '某国居民突然提高储蓄率。短期（价格粘性）与长期（Y = Y_n）对产出的影响为何不同？', options: ['短期与长期都是 Y 上升，因为储蓄创造投资', '短期 C ↓ → Z ↓ → Y ↓，投资未必增加（节约悖论）；长期释放的资源转为 I ↑、K ↑，Y_n ↑（要求价格与利率调整使需求不是约束）', '短期 Y 不变，长期 Y 下降', '短期与长期都是 Y 下降，因为 C 下降'], answer: 1, why: '短期 Y 由需求决定；长期 Y 由供给决定。同一个 S = I 在两个时域里因果方向相反。', section: 'shortlong', type: '概念' },
    { q: '判断：“封闭经济里 S = I，所以政府鼓励储蓄就必然提高投资。”', options: ['对：S = I 是恒等式，所以必然', '错或不完整：S = I 是事后恒等式；是否“储蓄 → 投资”取决于 Y 由供给还是需求决定、是否开放、私人储蓄是否抵消'], answer: 1, why: '恒等式不含因果；见储蓄会计一节的 S = I 说明。', section: 'saving', type: '概念' },
    { q: '美国 2024 年国民总储蓄 17.27% GDP，国内总投资合计 21.62%。S − I 是多少个百分点？', answer: -4.35, tol: 0.01, unit: '个百分点', why: '17.27 − 21.62 = −4.35；对应 NETFI −4.06% GDP，残差 −0.29 为资本转移、统计误差与口径。国内投资的一部分由国外储蓄融资。', section: 'saving', type: '情景' },
    { q: 'PWT 2023 横截面 ln(产出/工人) 对 ln(资本/工人) 的斜率 0.786，能否说资本弹性是 0.79、“没有递减报酬”？', options: ['能：斜率就是资本弹性', '不能：遗漏变量（技术、人力资本、制度与资本相关）使斜率偏高，不同国家也未必在同一条生产函数上；需要增长核算（04.3）', '能，因为 R² = 0.842 很高', '不能，因为斜率必须等于 1'], answer: 1, why: '横截面相关不是结构估计；R² 高不能识别因果与弹性。', section: 'production', type: '解读' },
    { q: 'A 起点 100、增 2%/年；B 起点 20、增 6%/年。B 约何时追上 A（年）？', answer: 41.84, tol: 0.02, unit: '年', why: 't = ln5/(ln1.06 − ln1.02) = 41.84 年，此时两者约 229.0。前提是增长率能保持。', section: 'growth', type: '计算' },
    { q: 'Y 增 3%，N 增 1%。每工人产出增长（%）约为多少？', answer: 1.98, tol: 0.02, unit: '%', why: '1.03/1.01 − 1 = 1.980%，近似 g_Y − g_N = 2%。', section: 'growth', type: '计算' },
    { q: '2024 年美国私人总投资 18.06% GDP，私人 CFC 13.61% GDP。私人净国内投资占 GDP 多少（%）？与 1960 年（15.94、8.89）比说明什么？', answer: 4.45, tol: 0.02, unit: '%', why: '18.06 − 13.61 = 4.45%（1960：约 7.06%）。总投资份额略升，但折旧份额大幅上升，净投资下降：补偿折旧占去了更多总投资。口径提醒：私人 CFC 对应私人投资，政府资本未计。', section: 'saving', type: '读表' }
  ],
  sources: [
    { label: 'FRED A939RX0Q048SBEA — Real gross domestic product per capita (BEA)', url: 'https://fred.stlouisfed.org/series/A939RX0Q048SBEA', note: '链式 2017 美元，季调年率；页面更新 2026-11-25，2026-12-06 核对并下载 CSV；每日历年取四季平均，现行 vintage，BEA 会修订' },
    { label: 'FRED GSAVE — Gross Saving', url: 'https://fred.stlouisfed.org/series/GSAVE', note: '十亿美元，季调年率，季度；2026-12-06 核对；年度值取四季平均' },
    { label: 'FRED GPDIA — Gross Private Domestic Investment', url: 'https://fred.stlouisfed.org/series/GPDIA', note: '十亿美元，年度；2026-12-06 核对' },
    { label: 'FRED A782RC1A027NBEA — Gross government investment', url: 'https://fred.stlouisfed.org/series/A782RC1A027NBEA', note: '十亿美元，年度；2026-12-06 核对' },
    { label: 'FRED A024RC1A027NBEA — Consumption of fixed capital: Private', url: 'https://fred.stlouisfed.org/series/A024RC1A027NBEA', note: '十亿美元，年度，NSA；2026-12-06 核对' },
    { label: 'FRED NETFI — Balance on Current Account, NIPA’s', url: 'https://fred.stlouisfed.org/series/NETFI', note: '十亿美元，季调年率，季度；2026-12-06 核对' },
    { label: 'FRED GDPA — Gross Domestic Product (annual)', url: 'https://fred.stlouisfed.org/series/GDPA', note: '数值由 CSV 得到；页面单位 Billions of Dollars（NSA），2026-12-06 核对' },
    { label: 'FRED K1TTOTL1ES000 — Current-Cost Net Stock of Fixed Assets', url: 'https://fred.stlouisfed.org/series/K1TTOTL1ES000', note: '百万美元，年末；标题、单位、频率、数值已核，“Total”的资产构成页面未写明（未验证）' },
    { label: 'FRED GGSAVE — Gross Government Saving', url: 'https://fred.stlouisfed.org/series/GGSAVE', note: 'Billions of Dollars，SAAR；页面元数据 2026-12-06 核对' },
    { label: 'Penn World Table 11.0（GGDC，Groningen）', url: 'https://www.rug.nl/ggdc/productivity/pwt/', note: '185 个经济体，1950–2023，2025-10-07 发布；Excel https://dataverse.nl/api/access/datafile/554105（2026-12-06 下载，变量定义取自 Legend 页）；数据集 DOI 已解析确认（DataCite：Penn World Table version 11.0），见该页面“Cite”处' },
    { label: 'Feenstra, Inklaar & Timmer (2015), The Next Generation of the Penn World Table, American Economic Review 105(10): 3150–3182', url: 'https://www.rug.nl/ggdc/productivity/pwt/', note: '引用格式取自 PWT 页面；文章原文未阅读' },
    { label: 'World Bank WDI NY.GDP.PCAP.PP.KD（API）', url: 'https://api.worldbank.org/v2/country/USA;KOR;CHN/indicator/NY.GDP.PCAP.PP.KD?format=json&date=2023', note: 'API 元数据 lastupdated 2026-11-11，2026-12-06 取得；仅作交叉核对' },
    { label: 'Pearson Global Edition 目录页（仅用于确认主题范围）', url: 'https://www.pearson.com/en-gb/subject-catalog/p/macroeconomics-global-edition/P200000003748/9781292351520', note: '部分核实：该页列出“长期”部分的章标题，但其章节编号自相矛盾且是全球版；Blanchard 8e 正文未查阅，本页不写章节号' }
  ],
  related: [{ id: '04.2', why: '稳态、黄金律与收敛速度' }, { id: '04.3', why: '技术 A、TFP 与增长核算' }, { id: '04.4', why: '人口增长、分配与不平等' }, { id: '05.3', why: '消费者为什么储蓄' }, { id: '06.2', why: '开放经济的储蓄—投资缺口' }, { id: '07.2', why: '政府债务动态' }]
});
})();
