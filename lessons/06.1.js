/* Lesson 06.1 国际收支. 事实来源：docs/lessons/06.1-knowledge.md（数据：IMF BOP/IIP、世界银行 WDI、BEA 新闻稿，访问 2026-12-20）。 */
(function () {
const f = (x, d) => (+x).toFixed(d == null ? 1 : d);
const sg = (x, d) => (x < -1e-9 ? '−' : x > 1e-9 ? '+' : '') + Math.abs(+x).toFixed(d == null ? 1 : d);   // 带符号（真正的减号）
const mn = (x, d) => (x < -1e-9 ? '−' : '') + Math.abs(+x).toFixed(d == null ? 1 : d);                     // 只在负数前加减号
const yearTick = v => String(Math.round(v));
const LESSON_TITLES = { '01.1': '国民经济核算与部门关系', '01.2': '存量、流量与资产负债表', '06.2': '全球资本流动', '06.3': '汇率与平价条件', '06.4': '开放经济政策', '06.5': '汇率制度与三元悖论', '07.2': '财政与债务动态' };
const legend = items => ({ type: 'custom', render(w, K) {
  const row = K.h('div', 'legend', null, w);
  if (!document.getElementById('lg-dash-06-1')) { const st = document.createElement('style'); st.id = 'lg-dash-06-1'; st.textContent = '.legend .lg.dash::before{border-style:dashed}'; document.head.appendChild(st); }
  items.forEach(([name, i, dash]) => { const sp = K.h('span', dash ? 'lg dash' : 'lg', name, row); sp.style.color = `var(--c${i})`; });
} });
const jump = (prefix, ids) => ({ type: 'custom', render(w, K) {
  const row = K.h('div', 'links', null, w);
  K.h('span', 'muted small', prefix, row);
  ids.forEach(id => { const b = K.h('button', 'link', `→ ${id} ${LESSON_TITLES[id]}`, row); b.type = 'button'; b.onclick = () => { location.hash = '#/' + id; }; });
} });

/* ---------- real data: IMF BOP/IIP (SDMX, downloaded 2026-12-20; DB updated 2026-12-18) + World Bank WDI GDP (updated 2026-12-16) ---------- */
const US_CA=[[2016,-380.0],[2017,-348.9],[2018,-419.4],[2019,-404.3],[2020,-589.6],[2021,-855.2],[2022,-972.4],[2023,-931.4],[2024,-1198.6],[2025,-1177.1]];
const US_FA=[[2016,-362.4],[2017,-373.2],[2018,-302.9],[2019,-558.4],[2020,-672.0],[2021,-825.6],[2022,-871.5],[2023,-1025.8],[2024,-1232.3],[2025,-1302.6]];
const US_DN=[[2016,-667.9],[2017,427.7],[2018,-1965.1],[2019,-1870.6],[2020,-227.9],[2021,-3463.7],[2022,1131.3],[2023,-2896.9],[2024,-5004.3],[2025,254.3]];
const US_V=[[2016,-305.5],[2017,800.9],[2018,-1662.2],[2019,-1312.3],[2020,444.1],[2021,-2638.1],[2022,2002.8],[2023,-1871.1],[2024,-3772.0],[2025,1556.9]];
const JP_NX=[[2000,69.1],[2001,26.5],[2002,51.6],[2003,72.5],[2004,94.2],[2005,69.9],[2006,63.0],[2007,83.5],[2008,17.3],[2009,23.3],[2010,78.2],[2011,-39.5],[2012,-101.2],[2013,-125.1],[2014,-128.6],[2015,-23.3],[2016,40.4],[2017,37.6],[2018,1.4],[2019,-8.6],[2020,-7.6],[2021,-21.8],[2022,-157.9],[2023,-72.9],[2024,-39.1],[2025,-26.8]];
const JP_NPI=[[2000,71.4],[2001,67.6],[2002,62.2],[2003,74.4],[2004,95.6],[2005,107.8],[2006,122.3],[2007,139.7],[2008,137.8],[2009,134.8],[2010,155.1],[2011,183.0],[2012,175.7],[2013,181.6],[2014,183.9],[2015,176.0],[2016,176.3],[2017,184.5],[2018,194.1],[2019,197.8],[2020,181.8],[2021,239.9],[2022,267.6],[2023,260.9],[2024,266.9],[2025,280.0]];
const JP_CA=[[2000,130.7],[2001,86.2],[2002,108.9],[2003,139.4],[2004,182.0],[2005,170.1],[2006,174.7],[2007,211.7],[2008,142.1],[2009,145.7],[2010,220.9],[2011,129.6],[2012,60.1],[2013,46.4],[2014,36.4],[2015,136.5],[2016,197.0],[2017,203.2],[2018,177.3],[2019,176.6],[2020,150.0],[2021,196.5],[2022,90.2],[2023,158.3],[2024,193.7],[2025,215.8]];
const CAP_USA=[[2000,-3.78],[2001,-3.58],[2002,-4.07],[2003,-4.46],[2004,-5.10],[2005,-5.64],[2006,-5.81],[2007,-4.98],[2008,-4.58],[2009,-2.51],[2010,-2.75],[2011,-2.78],[2012,-2.43],[2013,-1.91],[2014,-1.99],[2015,-2.14],[2016,-2.02],[2017,-1.78],[2018,-2.03],[2019,-1.88],[2020,-2.76],[2021,-3.60],[2022,-3.73],[2023,-3.35],[2024,-4.09],[2025,-3.83]];
const NP_USA=[[2000,-15.0],[2001,-21.7],[2002,-22.1],[2003,-20.0],[2004,-19.3],[2005,-14.2],[2006,-13.1],[2007,-8.8],[2008,-27.0],[2009,-18.1],[2010,-16.7],[2011,-28.6],[2012,-28.1],[2013,-32.2],[2014,-39.9],[2015,-41.5],[2016,-43.9],[2017,-39.9],[2018,-47.4],[2019,-54.2],[2020,-55.6],[2021,-64.7],[2022,-54.6],[2023,-61.6],[2024,-75.5],[2025,-71.1]];
const CAP_CHN=[[2000,1.68],[2001,1.28],[2002,2.38],[2003,2.56],[2004,3.47],[2005,5.71],[2006,8.31],[2007,9.80],[2008,9.01],[2009,4.69],[2010,3.84],[2011,1.77],[2012,2.48],[2013,1.52],[2014,2.21],[2015,2.60],[2016,1.67],[2017,1.50],[2018,0.17],[2019,0.62],[2020,1.49],[2021,1.63],[2022,2.21],[2023,1.41],[2024,2.47],[2025,3.77]];
const NP_CHN=[[2004,12.1],[2005,15.4],[2006,18.6],[2007,26.4],[2008,29.8],[2009,25.1],[2010,23.9],[2011,20.0],[2012,19.3],[2013,18.7],[2014,15.1],[2015,15.1],[2016,17.3],[2017,16.5],[2018,14.9],[2019,15.8],[2020,15.2],[2021,12.0],[2022,13.2],[2023,15.6],[2024,17.0],[2025,20.9]];
const CAP_DEU=[[2000,-1.77],[2001,-0.45],[2002,1.71],[2003,1.26],[2004,4.27],[2005,4.40],[2006,5.53],[2007,6.52],[2008,5.41],[2009,5.66],[2010,5.59],[2011,6.09],[2012,7.02],[2013,6.55],[2014,7.18],[2015,8.08],[2016,8.88],[2017,8.05],[2018,8.40],[2019,7.83],[2020,6.30],[2021,6.86],[2022,4.09],[2023,5.46],[2024,5.82],[2025,4.39]];
const NP_DEU=[[2000,1.6],[2001,6.4],[2002,-0.0],[2003,0.8],[2004,4.9],[2005,12.3],[2006,13.9],[2007,12.3],[2008,15.6],[2009,21.9],[2010,20.8],[2011,17.0],[2012,22.6],[2013,25.2],[2014,26.1],[2015,33.2],[2016,36.7],[2017,46.7],[2018,50.8],[2019,58.5],[2020,68.7],[2021,66.4],[2022,70.6],[2023,69.9],[2024,75.5],[2025,84.0]];
const CAP_JPN=[[2000,2.59],[2001,1.94],[2002,2.56],[2003,3.05],[2004,3.68],[2005,3.49],[2006,3.76],[2007,4.58],[2008,2.75],[2009,2.73],[2010,3.80],[2011,2.06],[2012,0.95],[2013,0.88],[2014,0.73],[2015,3.01],[2016,3.86],[2017,4.03],[2018,3.44],[2019,3.37],[2020,2.89],[2021,3.76],[2022,2.03],[2023,3.61],[2024,4.62],[2025,4.86]];
const NP_JPN=[[2000,23.0],[2001,30.6],[2002,34.4],[2003,35.3],[2004,36.1],[2005,31.4],[2006,38.9],[2007,47.5],[2008,48.2],[2009,54.6],[2010,54.1],[2011,54.5],[2012,54.6],[2013,58.7],[2014,58.4],[2015,59.9],[2016,56.3],[2017,57.9],[2018,59.8],[2019,62.4],[2020,66.9],[2021,70.0],[2022,71.2],[2023,75.9],[2024,82.0],[2025,81.0]];
const CAP_GBR=[[2000,-1.84],[2001,-1.79],[2002,-2.00],[2003,-1.85],[2004,-2.32],[2005,-1.99],[2006,-3.12],[2007,-3.64],[2008,-3.68],[2009,-2.82],[2010,-2.50],[2011,-1.36],[2012,-2.83],[2013,-4.26],[2014,-4.58],[2015,-4.66],[2016,-5.16],[2017,-3.30],[2018,-3.51],[2019,-2.33],[2020,-2.85],[2021,-0.83],[2022,-2.17],[2023,-2.55],[2024,-2.90],[2025,-3.02]];
const NP_GBR=[[2000,-7.6],[2001,-7.3],[2002,0.1],[2003,-1.4],[2004,-8.8],[2005,-7.9],[2006,-12.1],[2007,-12.6],[2008,5.5],[2009,-16.9],[2010,-7.8],[2011,-8.5],[2012,-25.2],[2013,-15.7],[2014,-17.9],[2015,-15.1],[2016,8.0],[2017,-2.5],[2018,-1.3],[2019,-9.4],[2020,-7.6],[2021,-12.2],[2022,-0.8],[2023,-10.6],[2024,-1.4],[2025,-2.0]];

/* ---------- 示意算例的纯函数（由 docs/lessons/06.1-msgtest.js 在整个滑块网格上对照独立真值） ---------- */
function ledger(v) { // 例 6.1：X 出口(T1) M 进口(T2) P 国外红利(T3) R 汇出(T4) D 债务减免(T6) B 外国人买债券(T5) miss 金融侧漏记
  const CA = v.X - v.M + v.P - v.R, KA = v.D, CKA = CA + KA;
  const dA = v.P - v.R + v.B, dL = -v.X + v.M + v.B - v.D;       // 资产净取得、负债净发生（T1 动用外国人存款 → 负债减少）
  const FAtrue = dA - dL, FA = FAtrue - v.miss, EO = FA - CKA;
  return { CA, KA, CKA, dA, dL, FA, EO, NX: v.X - v.M };
}
function sav(v) { // 例 6.6：Y = 1000（示意）
  const Y = 1000, NF = v.NPI + v.NSI, GNDI = Y + NF, S = GNDI - v.C - v.G, NX = Y - v.C - v.I - v.G, CA = NX + NF;
  return { Y, NF, GNDI, S, NX, CA, CKA: CA + v.KA };
}
function stockflow(v) { // 例 6.2：A0 = 1500，L0 = 2000（示意）；KA = EO = 0 ⇒ FA = CA
  const A0 = 1500, L0 = 2000, dL = v.dA - v.fa, VA = v.rA * A0 / 100, VL = v.rL * L0 / 100, V = VA - VL;   // rA、rL 为整数百分点：A0/100、L0/100 为整数，结果精确
  const A1 = A0 + v.dA + VA, L1 = L0 + dL + VL, N0 = A0 - L0, N1 = A1 - L1;
  return { A0, L0, dL, VA, VL, V, A1, L1, N0, N1, dN: N1 - N0 };
}
const nstar = (ca, g) => ca * (1 + g / 100) / (g / 100);        // ca、g 与结果均以百分数表示

Atlas.register({
  id: '06.1',
  gloss: {
    BoP: ['Balance of payments', '国际收支', '一国居民与非居民在一段时期内全部交易的统计报表（流量），按复式记账：每笔交易记两处。'],
    BOP: ['Balance of Payments Statistics (IMF database)', 'IMF 国际收支统计库', '国际货币基金组织的国际收支数据库，本课美国与五国的流量数据来源之一。'],
    IIP: ['International investment position', '国际投资头寸（表）', '某一时点一国对外金融资产与负债的存量表；资产减负债即 NIIP。IMF 的 IIP 库为头寸数据来源。'],
    FA: ['Financial account (this lesson: net lending sign)', '金融账户差额', '本课：FA = 对外金融资产净取得 − 负债净发生；FA > 0 表示本国对外净借出（资本净流出）。读外部资料先核对符号约定。'],
    KA: ['Capital account', '资本账户差额', '资本转移（如债务减免）与非生产非金融资产（如专利、商标）取得处置的净额；通常远小于 CA、FA。'],
    CKA: ['CA + KA (net lending / borrowing)', '经常账户与资本账户之和', '本课记号：CKA ≡ CA + KA，从本国对国外的角度：正为净借出，负为净借入；与国民账户的净借出 (NL) 相等。'],
    EO: ['Net errors and omissions', '净误差与遗漏', '本课：EO ≡ FA − CKA。统计残差，使账户相加恒成立；不是经济量，不能读成资金去向不明。'],
    NPI: ['Net primary income', '净初次收入', '来自国外的要素收入（雇员报酬、利息、股息等）减付给国外的；CA 的组成项之一。'],
    NSI: ['Net secondary income', '净二次收入', '无对价的经常转移（如汇款、援助）净额；CA 的组成项之一。'],
    GNDI: ['Gross national disposable income', '国民可支配总收入', 'GNDI = Y + NPI + NSI；减去 C 与 G 即国民储蓄 S（01.1 已推导）。'],
    SDMX: ['Statistical Data and Metadata eXchange', '统计数据与元数据交换', 'IMF 等机构提供数据下载所用的标准化接口。'],
    CAB: ['IMF BOP indicator code: current account balance', 'IMF 指标代码：经常账户差额', '本课据账户对账判定其含义：CAB = GS + IN1 + IN2（五国 130 个观测最大误差 0.0035 十亿美元）；代码表未直接核对。'],
    CKAB: ['IMF BOP indicator code: CAB + KAB', 'IMF 指标代码：经常账户与资本账户差额之和', '本课据对账：CKAB = CAB + KAB，等于本课的 CKA；代码表未直接核对。'],
    KAB: ['IMF BOP indicator code: capital account balance', 'IMF 指标代码：资本账户差额', '本课据账户对账判定：CKAB = CAB + KAB；代码表未直接核对。'],
    FAB: ['IMF BOP indicator code: financial account balance', 'IMF 指标代码：金融账户差额', '本课据账户对账判定：与 CAB + KAB + EO 相等，符号为净借出为正；代码表未直接核对。'],
    GS: ['IMF BOP indicator code: goods and services balance', 'IMF 指标代码：商品与服务差额', '即本课的 NX（出口减进口）；含义由 CAB = GS + IN1 + IN2 对账判定。'],
    IN1: ['IMF BOP indicator code: primary income balance', 'IMF 指标代码：初次收入差额', '即本课的 NPI；含义由账户对账判定。'],
    IN2: ['IMF BOP indicator code: secondary income balance', 'IMF 指标代码：二次收入差额', '即本课的 NSI；含义由账户对账判定。'],
    NIIP: ['Net international investment position (N = A − L)', '净国际投资头寸', '本课记为 N：期末对外金融资产 A 减对外金融负债 L（市价）；N < 0 为净债务国。存量，不是外债。'],
    T1: ['Transaction 1 (this lesson)', '示意交易 T1', '本课示意算例：出口 X，外国进口商动用其在本国银行的存款付款。T2–T6 同理，见“复式记账”一节。'],
    T2: ['Transaction 2 (this lesson)', '示意交易 T2', '本课示意算例：进口 M，对方提供贸易信贷（对外负债增加）。'],
    T3: ['Transaction 3 (this lesson)', '示意交易 T3', '本课示意算例：本国居民收到国外子公司红利 P，存入国外银行（对外资产增加）。'],
    T4: ['Transaction 4 (this lesson)', '示意交易 T4', '本课示意算例：向国外亲属汇出 R，从国外存款支付（对外资产减少）。'],
    T5: ['Transaction 5 (this lesson)', '示意交易 T5', '本课示意算例：外国投资者买本国债券 B，对外资产与负债各增加 B，FA 净额不变。'],
    T6: ['Transaction 6 (this lesson)', '示意交易 T6', '本课示意算例：外国对本国免除债务 D，记为资本转移（KA）收入，对外负债减少。'],
    NF: ['NF = NPI + NSI (this lesson)', '国外净收入与转移', '本课图中的缩写：净初次收入与净二次收入之和，即 CA 与 NX 之差。'],
    'NY.GDP.MKTP.CD': ['World Bank WDI indicator: GDP (current US$)', '世界银行指标：现价美元 GDP', '世界银行 WDI 的代码，国内生产总值，现价美元。'],
    'NY.GNS.ICTR.ZS': ['World Bank WDI indicator: gross savings (% of GDP)', '世界银行指标：总储蓄占 GDP 比重', '总储蓄 = 国民总收入 − 总消费 + 净转移（世行口径说明）。'],
    'NE.GDI.TOTL.ZS': ['World Bank WDI indicator: gross capital formation (% of GDP)', '世界银行指标：总资本形成占 GDP 比重', '生产资产的取得扣除处置；不含非生产资产。'],
    'BN.CAB.XOKA.GD.ZS': ['World Bank WDI indicator: current account balance (% of GDP)', '世界银行指标：经常账户余额占 GDP 比重', '世行的 CA/GDP；来源于 IMF 国际收支统计，与 IMF 同源。'],
    'IMF.STA': ['Identifier prefix in IMF SDMX data-flow names', 'IMF 数据流标识前缀', '出现在 IMF 数据下载网址里的数据流标识前缀，仅用于定位 BOP、IIP 数据库。'],
    ca: ['ca = CA / Y', '经常账户差额占 GDP 比率', '本课小写记号：比率。'],
    NL_g: ['Net lending, government (this lesson)', '政府部门净借出', '本课记号：政府储蓄减政府投资；负 = 财政赤字。'],
    NL_p: ['Net lending, private sector (this lesson)', '私人部门净借出', '本课记号：私人储蓄减私人投资；NL_p + NL_g ≡ CA（略去 KA）。'],
    FA_储备: ['FA: reserve assets (this lesson)', 'FA 中的储备资产净取得', '本课记号：官方储备资产的净取得，增加为正。'],
    FA_官方: ['FA: official (this lesson)', 'FA 中的官方部分', '本课教学简化：等于 FA_储备；不含外国官方持有本国资产。'],
    FA_私人: ['FA: remainder (this lesson)', 'FA 中的剩余部分', '本课记号：FA − FA_储备，剩余项，不表示全是私人部门。'],
    ρ_A: ['Revaluation rate of assets (this lesson)', '资产重估率', '本课示意记号：资产价格与汇率变动占期初资产的比例。'],
    ρ_L: ['Revaluation rate of liabilities (this lesson)', '负债重估率', '本课示意记号：负债价格与汇率变动占期初负债的比例。'],
    BEA: ['Bureau of Economic Analysis', '美国经济分析局', '美国商务部下属，编制国民账户与国际收支（ITA）及国际投资头寸统计。']
  },
  summary: '把“一国与世界的账”读成三层：一笔跨境交易记两次（CA、KA 与 FA，误差遗漏 EO 吸收统计差）；CA 恒等于 S − I（会计约束，不是因果）；对外净头寸 NIIP 是存量，每年的变动等于金融账户加估值及其他变动（CA 赤字不等于 NIIP 等额恶化）。用美国 2016–2025 与五国的真实数据，看这些恒等式与数据版本的限度。',
  objectives: [
    '说出国际收支的账户结构（CA 的三项、KA、FA、EO），并按“资产净取得 − 负债净发生”记一笔跨境交易，检验 CA + KA = FA − EO',
    '推导并使用 CA ≡ S − I，说明它是事后会计恒等式而非因果，识别“双赤字 = 因果”的误读',
    '写出 ΔN ≡ FA + V，解释为什么 CA 赤字不等于 NIIP 等额恶化，并用 n* = ca(1+g)/g 算出算术稳态参考',
    '区分贸易差额与经常账户、NIIP 与外债、EO 与“资金外逃”',
    '读美国 2016–2025 与五国的 CA、FA、NIIP 数据，说明期间、单位、来源与数据版本（修订）对结论的影响'
  ],
  prerequisites: ['01.1', '01.2'],
  blanchard: 'Blanchard《Macroeconomics》8e 讲授的开放经济主题范围（商品与金融市场的开放、经常账户与资本流动、贸易差额与对外净头寸等一类主题；本课未查阅原文，章节号未核实，只按主题对应；记号 CA、KA、FA、EO、N、V 为本课选定，推导步骤自行写出）',
  sections: [
    /* ============ 1. overview ============ */
    { id: 'map', title: '整体地图：一笔跨境交易，两处记录，一个存量', lead: '国际收支是“居民与非居民之间的全部交易”的报表。同一笔交易在实物侧与金融侧各记一次；一年的净借出累积成对外头寸，但头寸还会被价格与汇率另外改变。',
      blocks: [
        { type: 'diagram', title: '本课系统总览', question: '一笔跨境交易怎样同时出现在 CA（或 KA）与 FA？年度的净借出怎样变成 NIIP？哪些关系只是恒等式，哪一条是经验反馈？',
          w: 860, h: 600, fontSize: 15,
          nodes: [
            { id: 'tx', x: 430, y: 50, w: 190, label: '居民与非居民的跨境交易', kind: 'actor', goto: 'ledger', info: { what: '商品与服务买卖、收入（工资、利息、股息）、转移（汇款、援助）、金融资产买卖，只要一方是居民、另一方是非居民就属于国际收支。居民按经济活动中心所在地而非国籍划分（通行的统计口径直觉）。', formula: '国际收支是流量表；国际投资头寸是存量表', example: '本国出口商向外国客户发货并收到存款。', counter: '同一国籍的人在国内与国内居民交易，不属于国际收支；跨国公司的海外子公司是非居民。' } },
            { id: 'SI', x: 120, y: 150, label: '国民储蓄减投资', sub: 'S − I', kind: 'var', goto: 'sav', info: { what: '国民储蓄 S 减国内投资 I。国民账户一侧对 CA 的读法。', formula: 'S − I ≡ NX + NPI + NSI ≡ CA', assumption: 'S、I 同为总额口径或同为净额口径；NPI、NSI 与国际收支口径一致（01.1）。', counter: '这是事后核算：不能由此推出“谁导致谁”。', pitfall: '“财政赤字 → 经常账户赤字”不是这个恒等式的内容（见双赤字反例）。' } },
            { id: 'NX', x: 120, y: 260, label: '商品与服务净额', sub: 'NX = X − M', kind: 'var', goto: 'data', info: { what: '出口减进口，贸易差额的一种口径；是 CA 的第一项，不是 CA 本身。', formula: 'CA − NX ≡ NPI + NSI', example: '日本 2011–2015 与 2019–2025 年 NX 为负而 CA 为正（IMF 数据，见“真实数据”一节）。', counter: '日常说的“贸易逆差”可能指商品差额也可能指商品与服务差额，二者都不是 CA。' } },
            { id: 'CA', x: 400, y: 230, w: 180, label: '经常账户 CA', sub: 'NX + NPI + NSI', kind: 'var', goto: 'ledger', info: { what: '商品与服务、初次收入、二次收入三项净额之和，一段时期的流量。', formula: 'CA ≡ NX + NPI + NSI', sign: 'CA > 0 盈余，CA < 0 赤字', horizon: '年度（也有季度）', assumption: '居民与非居民口径；按本国居民角度。', counter: 'CA 赤字不是“亏损”，它是 FA 净借入的另一面；是否划算取决于资产回报与负债成本。' } },
            { id: 'KA', x: 120, y: 380, w: 190, label: '资本账户 KA', sub: '资本转移等，通常很小', kind: 'var', goto: 'ledger', info: { what: '资本转移（如债务减免、投资补助）与非生产非金融资产的取得处置净额。', formula: 'CKA ≡ CA + KA', example: '美国 2025 年 KA 约 +1.1 十亿美元，对比 CA −1,177.1（IMF/BEA）。', counter: '口语里的“资本账户”“资本项目”常指金融账户，要看上下文。' } },
            { id: 'FA', x: 700, y: 330, w: 190, label: '金融账户 FA', sub: 'FA > 0 = 净借出', kind: 'var', goto: 'ledger', info: { what: '对外金融资产的净取得减去负债的净发生（交易口径，含衍生品净额）。', formula: 'FA ≡ ΔA − ΔL', sign: 'FA > 0 净借出（资本净流出）；FA < 0 净借入', assumption: '本课统一的符号约定；外部资料可能相反，先核对。', counter: '总额大于净额：美国 2025 年资产交易 +1,665.0（净额绝对值的 1.28 倍）、负债交易 +2,928.0（2.2 倍），净额 −1,302.6（十亿美元，BEA）。' } },
            { id: 'EO', x: 700, y: 150, w: 190, label: '净误差与遗漏 EO', sub: '≡ FA − CKA', kind: 'var', goto: 'ledger', info: { what: '金融账户与 CA + KA 之差，统计上两侧来自不同来源（海关、银行报告、调查）造成的残差。', formula: 'EO ≡ FA − CKA', example: '美国 2025：EO = −126.6（BEA 称 statistical discrepancy）。', counter: 'EO 是使账户相加恒成立的定义量，不能读成“资金去向不明”或“资本外逃”。' } },
            { id: 'N', x: 400, y: 540, w: 190, label: '净国际投资头寸', sub: 'N = A − L（存量）', kind: 'stock', goto: 'stock', info: { what: '期末对外金融资产 A（市价）减对外金融负债 L，是存量；N < 0 为净债务国。', formula: 'ΔN ≡ FA + V', horizon: '年度更新的存量', assumption: 'A、L 按市价；N 含股权、直接投资、储备与衍生品。', counter: 'N 不是外债（外债只计债务工具）；也不是“国家净财富”（后者含国内非金融资产，见 01.2）。' } },
            { id: 'V', x: 700, y: 540, w: 190, label: '估值及其他变动 V', sub: '≡ ΔN − FA', kind: 'var', goto: 'stock', info: { what: '价格、汇率与其他数量及估值变动的合计，定义为 ΔN 中不由交易解释的部分。', formula: 'V ≡ ΔN − FA', example: '美国 2025：ΔN = +254.3，FA = −1,302.6，V = +1,556.9（十亿美元，IMF 当前版本）。', counter: 'V 是残差式定义，本课不把它拆成价格、汇率和其他三份；它的年度符号可以很不稳定。' } },
            { id: 'REV', x: 120, y: 540, label: '数据版本与修订', kind: 'var', goto: 'data', info: { what: '同一年的 CA、FA、N 会在年度更新中被修订；N 的水平与变动修订可以很大。', example: '美国 2025 年末 N：2026-03 版 −27.54 万亿，2026-06 年度更新后 −21.87 万亿（BEA）。', counter: '不要把任一版本的 N 当作“真值”；展示时必须带版本日期。' } }
          ],
          edges: [
            { id: 'tx_CA', from: 'tx', to: 'CA', kind: 'identity', label: '实物 / 收入 / 转移侧', labelAt: 0.5, dx: 40, info: { what: '货物、服务、收入与经常转移这一面，记入 CA。', formula: '出口、收到的利息与汇款记正，进口、付出记负', counter: '如果是纯金融资产买卖（无实物侧），这一面不存在，两侧都在 FA 内。' } },
            { id: 'tx_FA', from: 'tx', to: 'FA', kind: 'identity', label: '金融侧', via: [[840, 50], [840, 330]], labelAt: 0.15, info: { what: '同一笔交易的另一面：收到或付出的对价体现为对外资产或负债的变化，记入 FA。', formula: '复式记账：实物侧 = 金融侧', counter: '两侧来自不同数据源、时点可能不同，所以有 EO。' } },
            { id: 'NX_CA', from: 'NX', to: 'CA', kind: 'identity', label: '＋ NPI ＋ NSI', info: { what: 'NX 加上净初次收入与净二次收入等于 CA。', formula: 'CA ≡ NX + NPI + NSI', example: '日本 2025：−27 + 280 − 37 ≈ +216（十亿美元，取整）。', counter: 'NPI 可以很大：它是对外资产收益减对外负债成本，与 NX 符号无必然关系。' } },
            { id: 'SI_CA', from: 'SI', to: 'CA', kind: 'identity', label: '≡', info: { what: '国民账户一侧的 CA：S − I。恒等式，两个读法描述同一个数。', formula: 'S − I ≡ CA', assumption: '01.1 的推导；口径一致。', counter: '不是“储蓄决定 CA”。哪个行为变量先动，是 06.2/06.4 的问题。' } },
            { id: 'CA_FA', from: 'CA', to: 'FA', kind: 'identity', label: 'CA + KA = FA − EO', labelAt: 0.5, dy: -6, info: { what: '完整记录下，CA + KA 等于 FA；统计上两侧不等，EO 吸收差异。', formula: 'CA + KA ≡ FA − EO', sign: '同号同量级（EO 小时）', counter: '这是核算关系：不说“CA 赤字导致 FA 净借入”，只说两者是同一件事的两个面。' } },
            { id: 'KA_FA', from: 'KA', to: 'FA', kind: 'identity', label: '', info: { what: 'KA 与 CA 一起构成 CKA，对应 FA 的净借出（再加 EO）。', formula: 'CKA ≡ CA + KA', counter: 'KA 通常很小，常被忽略；美国 2025 年仅约 +1.1，德国 2025 约 −31.7（十亿美元）。' } },
            { id: 'EO_FA', from: 'EO', to: 'FA', kind: 'measure', label: '统计残差', info: { what: 'EO 度量两侧的统计差；它把 FA 与 CKA 之间的缺口算成一个数。', formula: 'EO ≡ FA − CKA', counter: '度量关系，不是资金流动；成因（漏报、时点、估价、来源不同）本课不推断。' } },
            { id: 'FA_N', from: 'FA', to: 'N', kind: 'identity', label: 'ΔN = FA + V', labelAt: 0.5, info: { what: '一年的金融账户交易改变对外资产与负债，累积进存量 N。', formula: 'ΔN ≡ FA + V', sign: 'FA > 0 抬高 N，FA < 0 压低 N（V 不变时）', horizon: '年度', assumption: '同一计价单位；A、L 按市价。', counter: 'V 可与 FA 同量级甚至反号：美国 2025 年 FA = −1,302.6 而 ΔN = +254.3（IMF 当前版本）。' } },
            { id: 'V_N', from: 'V', to: 'N', kind: 'identity', label: '重估', info: { what: '价格、汇率及其他变动不经过交易，也改变 A 与 L 的市价，从而改变 N。', formula: 'V ≈ ρ_A·A₀ − ρ_L·L₀（一阶近似：交易在期末或忽略交叉项，见“存量与流量”一节）', counter: '若 ρ_A = ρ_L = ρ 则 V = ρ·N₀：净债务国（N₀ < 0）在资产与负债普涨时，估值项 V 为负；ΔN 还要加上 FA。' } },
            { id: 'REV_N', from: 'REV', to: 'N', kind: 'measure', label: '水平被修订', labelAt: 0.5, info: { what: '年度更新改变 A、L 的水平，进而改变 N 与 ΔN。这是统计面，不是经济关系。', example: '同一年 2025 的 ΔN 在两个版本相差 1,251.8（−997.5 → +254.3，十亿美元，IMF 转载）。', counter: 'CA、FA 的相对修订较小，N 与 V 的修订可以很大；各项方法变更的单独贡献本课不作归因。' } },
            { id: 'N_CA', from: 'N', to: 'CA', kind: 'feedback', label: '经验反馈（符号不定）', labelAt: 0.78, info: { what: '净头寸改变对外资产收益与负债成本的总额，进而改变 NPI，从而 CA。这是经验倾向，不是恒等式。', formula: 'NPI ≈ r_A·A − r_L·L（近似，r 含利息与股息）', sign: '不确定：取决于资产回报率与负债成本之差，而不只取决于 N 的符号', horizon: '多年', assumption: '以币种与工具结构相同为前提的粗略近似。', example: '美国 N = −71.1% GDP，但 2025 年 NPI 仅约 −0.15% GDP（IMF/WDI）。', counter: 'NPI 与 N 不必同号：中国 N > 0（2025 年 +20.9% GDP）而 NPI = −109.5 十亿美元；日本与德国 N > 0 且 NPI > 0。' } }
          ],
          caption: '图例：虚线 = 会计恒等式（identity）或度量关系（measure）；唯一的反馈边为经验倾向。数据来源与期间见各节。' },
        { type: 'text', paragraphs: [
          '读图：方框是账户或存量，虚线是**会计恒等式或度量关系**（不是因果）；点任何方框或箭头读解释，方框可跳到对应章节。本图**没有任何一条“因为 A 所以 B”的因果边**；唯一的“反馈”边（NIIP → CA）是一条符号不定的经验倾向，不是恒等式。',
          '**方向约定（全课一个符号一个含义）**：一切方向按**本国居民**的角度。FA > 0 表示本国对外**净借出**（对外资产增加多于负债增加），FA < 0 为净借入。“资本流入”要说清是谁的：外国人买本国资产使本国负债增加。N < 0 表示净债务国。若涉及汇率，记小写 e = 本币 / 外币，e 上升 = 本币贬值（仅在提及汇率时使用；06.3 讲决定）。',
          '**范围**：本课只讲“怎么记账”。为什么有人净借出、有人净借入、总流量为何剧烈波动（06.2），汇率由什么决定（06.3），CA 如何依赖相对价格与收入（06.4），汇率制度与官方储备的动机（06.5）都不在这里。国民账户与 S − I = CA 的推导沿用 01.1，存量、流量与重估沿用 01.2，不重推。'
        ] },
        jump('相关课程，点击跳转：', ['01.1', '01.2', '06.2', '06.3', '06.4', '06.5']),
        { type: 'table', title: '记号表（全课一个符号一个含义）', head: ['符号', '含义', '类型'], rows: [
          ['Y', '名义 GDP（同 01.1）', '流量'],
          ['NX = X − M', '商品与服务净出口（数据中为商品与服务差额）', '流量'],
          ['NPI、NSI', '净初次收入（工资、利息、股息等）、净二次收入（汇款、援助等转移）', '流量'],
          ['CA ≡ NX + NPI + NSI', '经常账户差额；> 0 盈余', '流量'],
          ['KA、CKA ≡ CA + KA', '资本账户差额；CA 与 KA 之和（净借出 +，净借入 −）', '流量'],
          ['FA ≡ ΔA − ΔL', '金融账户差额；FA > 0 = 净借出。ΔA、ΔL 为资产净取得、负债净发生（交易口径）', '流量'],
          ['EO ≡ FA − CKA', '净误差与遗漏（统计残差）', '流量'],
          ['A、L、N ≡ A − L', '期末对外金融资产、负债（市价）、净国际投资头寸 NIIP', '存量'],
          ['V ≡ ΔN − FA', '估值及其他非交易变动（残差式定义，本课不拆分）', '流量式'],
          ['ρ_A、ρ_L', '资产、负债的重估率（价格与汇率变动占期初头寸的比例，不含利息股息；示意用）', '比率'],
          ['NL_p、NL_g', '私人、政府部门净借出（储蓄减投资，负 = 净借入或财政赤字）；NL_p + NL_g ≡ S − I ≡ CA（略去 KA）', '流量'],
          ['FA_储备、FA_官方、FA_私人', '储备资产净取得；本课简化 FA_官方 ≡ FA_储备；FA_私人 ≡ FA − FA_储备（剩余项）', '流量'],
          ['ca、ka、n、g', 'CA/Y、KA/Y、N/Y；名义 GDP 增长率 g = Y_t/Y_{t−1} − 1（同币种，年率）', '比率']
        ], note: '一律按本国居民的角度；“资产”“负债”指对外金融资产与负债。汇率记号用小写 e（本币 / 外币，上升 = 本币贬值），仅在提及汇率时使用；本课不使用 σ、λ、π 等记号。' }
      ] },

    /* ============ 2. ledger ============ */
    { id: 'ledger', title: '复式记账：一笔交易为什么出现两次', lead: '实物 / 收入 / 转移侧进 CA 或 KA，金融侧进 FA。完整记录下两边相等；现实中两侧来自不同来源，差额叫 EO。',
      blocks: [
        { type: 'diagram', title: '例（示意）：六笔跨境交易在两侧的记录', question: '同一批交易，CA、KA 与 FA 为什么相等？T5 为什么不改变净额？金融侧漏记一块，哪个账户吸收差额？',
          w: 780, h: 470, fontSize: 15,
          controls: [
            { id: 'X', label: 'T1 出口 X', min: 0, max: 200, step: 20, value: 100, unit: '亿' },
            { id: 'M', label: 'T2 进口 M', min: 0, max: 200, step: 20, value: 80, unit: '亿' },
            { id: 'P', label: 'T3 国外红利 P', min: 0, max: 60, step: 10, value: 30, unit: '亿' },
            { id: 'R', label: 'T4 对外汇出 R', min: 0, max: 40, step: 10, value: 10, unit: '亿' },
            { id: 'D', label: 'T6 债务减免 D', min: 0, max: 20, step: 5, value: 5, unit: '亿' },
            { id: 'B', label: 'T5 外国人买债券 B', min: 0, max: 100, step: 50, value: 50, unit: '亿' },
            { id: 'miss', label: '统计漏记的金融侧', min: 0, max: 60, step: 10, value: 0, unit: '亿' }
          ],
          nodes: [
            { id: 'T', x: 95, y: 230, w: 150, label: '六笔交易', sub: 'T1–T6（示意）', kind: 'actor', info: { what: '居民与非居民之间的六笔交易，单位“亿”，数字是示意。', example: '默认：出口 100、进口 80、红利 30、汇出 10、债务减免 5、买债券 50。', counter: '真实国际收支成千上万笔，各国由海关、银行报告、调查等不同来源编制。' } },
            { id: 'CA', x: 330, y: 60, w: 170, label: '经常账户 CA', sub: 'CA = 40', kind: 'var', info: { what: '实物与收入侧：NX + NPI + NSI。出口、红利记正，进口、汇出记负。', formula: 'CA = (X − M) + P − R', sign: 'X、P 增加使 CA 增加；M、R 增加使 CA 减少', assumption: '示意：只有这四笔进 CA。', counter: 'CA > 0 是盈余；是否“好”不由符号决定。' } },
            { id: 'KA', x: 330, y: 150, w: 170, label: '资本账户 KA', sub: 'KA = 5', kind: 'var', info: { what: '资本转移侧：对本国的债务减免记为资本转移收入。', formula: 'KA = D', assumption: '示意：只有 T6 进 KA。', counter: '债务减免不是出口收入；它没有商品侧，却同样在金融侧留下“负债减少”。' } },
            { id: 'dA', x: 330, y: 300, w: 170, label: '资产净取得 ΔA', sub: 'ΔA = 70', kind: 'var', info: { what: '对外金融资产的净取得（交易口径）：T3 红利存入国外 +P，T4 汇款从国外存款支付 −R，T5 国外同业账户存款 +B。', formula: 'ΔA = P − R + B', counter: '这里只含交易，不含价格或汇率重估（后者在 V）。' } },
            { id: 'dL', x: 330, y: 400, w: 170, label: '负债净发生 ΔL', sub: 'ΔL = 25', kind: 'var', info: { what: '对外金融负债的净发生：T1 动用外国人存款（负债减少 X），T2 贸易信贷（+M），T5 债券（+B），T6 免债（−D）。', formula: 'ΔL = −X + M + B − D', counter: '负债“净发生”可以是负的（偿还或免除）。' } },
            { id: 'FA', x: 600, y: 350, w: 180, label: '金融账户 FA', sub: 'FA = 45', kind: 'var', info: { what: '资产净取得减负债净发生；FA > 0 为净借出。若金融侧有漏记，这里是“观测到的”FA。', formula: 'FA = ΔA − ΔL', sign: 'FA > 0 净借出', assumption: '观测到的 FA = 真实 FA − 漏记。', counter: '总额（ΔA、ΔL）可以大于净额：T5 让两者各增加 B，净额为 0。' } },
            { id: 'EO', x: 600, y: 130, w: 180, label: '净误差与遗漏 EO', sub: 'EO = 0', kind: 'var', info: { what: '观测到的 FA 与 CA + KA 之差：EO ≡ FA − CKA。', formula: 'EO = FA − (CA + KA)', counter: '这是统计差，不是“去向不明的资金”；漏记一侧时它自动出现，恰好使账户相加成立。' } }
          ],
          edges: [
            { id: 'T_CA', from: 'T', to: 'CA', kind: 'identity', label: 'T1 T2 T3 T4', labelAt: 0.5, dx: -30, info: { what: '出口、进口、红利、汇出的实物或收入侧，记入 CA。', formula: 'CA = X − M + P − R', counter: 'T5、T6 不进 CA。' } },
            { id: 'T_KA', from: 'T', to: 'KA', kind: 'identity', label: 'T6', labelAt: 0.45, info: { what: '债务减免的资本转移侧，记入 KA。', formula: 'KA = D', counter: '若把债务减免误记为出口收入，CA 会被高估。' } },
            { id: 'T_dA', from: 'T', to: 'dA', kind: 'identity', label: 'T3 T4 T5', labelAt: 0.55, dy: -14, info: { what: '红利存国外、汇款自国外存款支付、国外同业账户存款：对外资产的变化。', formula: 'ΔA = P − R + B', counter: 'T4 使资产减少：付款动用了对外存款。' } },
            { id: 'T_dL', from: 'T', to: 'dL', kind: 'identity', label: 'T1 T2 T5 T6', labelAt: 0.5, dx: -58, dy: 6, info: { what: '外国人存款被动用（出口付款）、贸易信贷、买债券、债务减免：对外负债的变化。', formula: 'ΔL = −X + M + B − D', counter: '同一笔 T1 在实物侧记 CA +X，金融侧记负债 −X：两侧同时出现。' } },
            { id: 'dA_FA', from: 'dA', to: 'FA', kind: 'identity', label: '＋ΔA', labelAt: 0.5, info: { what: '资产净取得进入 FA（正号）。', formula: 'FA = ΔA − ΔL', counter: '官方储备资产的增加也是这一项的一部分（见下表“金融账户的功能分类”；动机属 06.5）。' } },
            { id: 'dL_FA', from: 'dL', to: 'FA', kind: 'identity', label: '−ΔL', labelAt: 0.5, info: { what: '负债净发生进入 FA（负号）：负债增加使净借出减少。', formula: 'FA = ΔA − ΔL', counter: '外国人买本国债券（负债 +）本身使 FA 减少，对应的资产项（国外存款 +）又使它回升，T5 净额为 0。' } },
            { id: 'CA_EO', from: 'CA', to: 'EO', kind: 'measure', label: '', info: { what: 'CA 进入 CKA，即 EO 的参照：EO = FA − (CA + KA)。', formula: 'EO = FA − CA − KA', counter: '度量关系：EO 只是差额的名字。' } },
            { id: 'KA_EO', from: 'KA', to: 'EO', kind: 'measure', label: '', info: { what: 'KA 也进入 CKA。CKA 是实物与转移侧的净借出，EO 是金融侧观测与它的差。', formula: 'CKA = CA + KA', counter: 'KA 小时差别不大，但会计上不能省。' } },
            { id: 'FA_EO', from: 'FA', to: 'EO', kind: 'measure', label: '', info: { what: '观测的 FA 进入 EO：金融侧少记 m，则 EO = −m。', formula: 'EO = FA − CKA', counter: '多记则 EO 为正；符号本身不带经济含义。' } }
          ],
          compute: v => { const r = ledger(v);
            const caw = r.CA > 0 ? '盈余' : r.CA < 0 ? '赤字' : '为 0', faw = r.FA > 0 ? '净借出' : r.FA < 0 ? '净借入' : '为 0';
            let msg = `CA = ${mn(r.CA, 0)}（${caw}），KA = ${mn(r.KA, 0)}，CA + KA = ${mn(r.CKA, 0)}；金融账户 FA = ΔA − ΔL = ${mn(r.dA, 0)} − ${r.dL < 0 ? '(' + mn(r.dL, 0) + ')' : mn(r.dL, 0)} = ${mn(r.FA, 0)}（${faw}）。`;
            msg += v.miss === 0 ? 'EO = 0：每笔交易的两侧都记到了，账户恰好对平。' : `金融侧漏记 ${v.miss}：EO = FA − (CA + KA) = ${mn(r.EO, 0)}。这只是统计差，不能读成资金去向不明。`;
            if (v.B > 0) msg += `T5（外国人买债券 ${v.B}）使 ΔA 与 ΔL 各增加 ${v.B}，对 FA 净额没有影响：总额变大，净额不变。`;
            return { readouts: [{ label: 'CA', value: r.CA, digits: 0 }, { label: 'KA', value: r.KA, digits: 0 }, { label: '资产净取得 ΔA', value: r.dA, digits: 0 }, { label: '负债净发生 ΔL', value: r.dL, digits: 0 }, { label: '观测 FA', value: r.FA, digits: 0 }, { label: 'EO', value: r.EO, digits: 0, tone: v.miss > 0 ? 'warn' : '' }],
              nodes: { CA: { sub: `CA = ${mn(r.CA, 0)}` }, KA: { sub: `KA = ${mn(r.KA, 0)}` }, dA: { sub: `ΔA = ${mn(r.dA, 0)}` }, dL: { sub: `ΔL = ${mn(r.dL, 0)}` }, FA: { sub: `FA = ${mn(r.FA, 0)}` }, EO: { sub: `EO = ${mn(r.EO, 0)}`, tone: v.miss > 0 ? 'warn' : undefined } },
              edges: { T_CA: { label: `CA ${sg(r.CA, 0)}` }, T_KA: { label: `KA ${sg(r.KA, 0)}`, active: r.KA !== 0 }, dA_FA: { label: `ΔA = ${mn(r.dA, 0)}` }, dL_FA: { label: `−ΔL = ${sg(-r.dL, 0)}` } },
              message: msg }; } },
        { type: 'text', paragraphs: [
          '读图：左边是六笔**示意**交易（单位“亿”，示意，不是真实数据），中间是各笔交易在两侧的记录，右边是汇总。拖动滑块，看哪些账户联动、哪些不动。**T5 是纯金融交易**：外国人买本国债券，资产与负债各增加，FA 总额变大而净额不变。把“金融侧漏记”拉离 0，可以看到 EO 如何出现。',
          '**六笔交易**：T1 出口 X，外国进口商动用其在本国银行的存款付款（对外负债减少）；T2 进口 M，对方提供贸易信贷（对外负债增加）；T3 本国居民收到国外子公司红利 P，存在国外银行（对外资产增加）；T4 本国居民向国外亲属汇出 R，从其国外存款支付（资产减少）；T5 外国投资者买本国政府债券 B，款项经国外同业账户入本国银行（负债 +B，资产 +B）；T6 外国对本国免除债务 D（资本转移收入，负债减少）。'
        ] },
        { type: 'equation', kind: 'identity', title: '国际收支的账户恒等式', lines: ['CA ≡ NX + NPI + NSI', 'CKA ≡ CA + KA', 'FA ≡ ΔA − ΔL（衍生品净额的处理见注）', 'EO ≡ FA − CKA　⇔　CA + KA ≡ FA − EO'],
          symbols: [{ sym: 'CA', meaning: '经常账户差额', unit: '流量，货币单位/年' }, { sym: 'KA', meaning: '资本账户差额', unit: '流量' }, { sym: 'FA', meaning: '金融账户差额（FA > 0 = 净借出）', unit: '流量' }, { sym: 'ΔA、ΔL', meaning: '对外资产净取得、负债净发生（仅交易）', unit: '流量' }, { sym: 'EO', meaning: '净误差与遗漏（统计残差）', unit: '流量' }],
          note: '这是定义与会计恒等式。“EO 能把账户做平”不是经济发现，是 EO 的定义。读外部资料前先核对符号约定：有的资料把金融账户写成“负债净增减资产净增”，符号相反；新闻里的“净资本流入”（外国人净买入本国资产）大致就是 −FA。衍生品：本课把金融衍生品的净交易额并入 FA 的净额口径，美国 2025 年为 −39.7（BEA），所以 FA = 资产交易 − 负债交易 + 衍生品净额（−39.7）；示意算例不含衍生品。' },
        { type: 'callout', tone: 'note', title: '借方、贷方与正负号（本课的记法）', paragraphs: [
          '**CA 与 KA**：居民从非居民获得对价（出口、收到收入或转移）记**贷方 (credit)**，本课记正；居民对非居民的支付（进口、付出收入或转移）记**借方 (debit)**，记负。**FA**：本课直接记“资产净取得 ΔA”与“负债净发生 ΔL”（增加为正），FA = ΔA − ΔL；FA > 0 是净借出。',
          '**一笔交易两处记**：出口 100，外国进口商动用其在本国银行的存款付款。实物侧：CA 贷方，+100。金融侧：对外负债（外国人在本国的存款）减少 100，ΔL = −100，对 FA 的贡献 −(−100) = +100。两侧相等。读外部资料时先核对它对 FA 用的符号（有的资料以“净资本流入”为正）。'] },
        { type: 'table', title: '金融账户的功能分类（FA 是这几类的合计）', head: ['类别', '含义', '本课算例中的位置'], rows: [
          ['直接投资 (direct investment)', '对企业取得控制或重大影响的跨境投资（含关联企业间借贷）', '本课算例未用；美国 2025 年末头寸见“误区与反例”一节的分类表'],
          ['证券投资 (portfolio investment)', '不构成直接投资的股票与债券', 'T5（外国人买本国债券）的负债一侧'],
          ['其他投资 (other investment)', '贷款、存款、贸易信贷等', 'T1–T4、T6 的金融侧（存款、贸易信贷、债务减免）'],
          ['储备资产 (reserve assets)', '货币当局随时可用且受其控制的对外资产（外汇、黄金、特别提款权等）', '只有资产侧；净增加 = 官方净借出，使 FA 增加（Q4）'],
          ['金融衍生品 (financial derivatives)', '期权、远期、互换等合约的净交易额', '按净额记入；示意算例不含']
        ], note: '分类名称为通行分类，各类的细则与阈值本课未逐条核对手册。' },
        { type: 'equation', kind: 'identity', title: 'FA 的拆分：按类别，以及按“官方 / 其他”', lines: ['FA ≡ FA_直接 + FA_证券 + FA_其他 + FA_储备 + FA_衍生品', 'FA_官方 ≡ FA_储备（本课简化：官方 = 储备资产净取得）', 'FA ≡ FA_私人 + FA_官方，其中 FA_私人 ≡ FA − FA_储备'],
          symbols: [{ sym: 'FA_储备', meaning: '储备资产的净取得（增加为正）', unit: '流量' }, { sym: 'FA_官方', meaning: '官方净借出，本课等于 FA_储备', unit: '流量' }, { sym: 'FA_私人', meaning: '其余各类合计，是剩余项（含政府的非储备交易，不表示全是私人部门）', unit: '流量' }],
          note: '这是分类恒等式，也是教学简化：FA_官方 ≡ 储备资产净取得，不含外国官方持有本国资产（负债侧，如外国央行持有本国国债）；这类交易记在负债一侧，落入 FA_私人 这个剩余项，所以 FA_私人 不等于“私人部门”。官方买入外国资产（储备增加）与私人买入外国资产在 FA 中同号记入。为什么央行要积累储备、如何冲销，属 06.5。例：CA + KA = +45，EO = 0，则 FA = 45；若 FA_私人 = +10，则 FA_官方 = +35（测验 Q4）。' },
        { type: 'details', summary: '展开：为什么 CA + KA = FA − EO（逐笔推导，含示意算例对账）', blocks: [
          { type: 'derivation', title: '从复式记账到账户恒等式', assumptions: ['每笔交易同时有实物/收入/转移侧与金融侧，符号统一为“本国对外净借出为正”', '统计上的差异全部归入 EO'],
            steps: [
              { expr: '对每笔交易 j：实物侧 u_j（记入 CA 或 KA）= 金融侧 w_j（记入 FA）', why: '复式记账：赚了对价就有对应的资产增加或负债减少' },
              { expr: 'Σ_j u_j = CA + KA = CKA；Σ_j w_j = FA（完整记录）', why: '把各笔相加，实物侧归 CA 与 KA，金融侧归 FA' },
              { expr: '统计中两侧来自不同来源：FA ≠ CKA', why: '漏报、时点、估价、数据源不同' },
              { expr: '定义 EO ≡ FA − CKA ⇒ CA + KA ≡ FA − EO', why: 'EO 吸收差额，使账户相加恒成立' }
            ], result: '示意算例对账：CA = 100 − 80 + 30 − 10 = 40；KA = 5；CKA = 45；FA = 70 − 25 = 45；EO = 45 − 45 = 0。若 T3 的金融侧（国外存款 +30）漏记，观测 FA = 15，EO = 15 − 45 = −30。' }
        ] },
        { type: 'table', title: '真实数据：美国 2025 年国际收支主要项目（BEA 年度表，2026-06 年度更新，单位十亿美元）', head: ['项目', '数值', '说明'], rows: [
          ['商品与服务差额 NX', '−932.0', '出口减进口'],
          ['净初次收入 NPI', '−47.6', '含雇员报酬与投资收益，净额接近 0'],
          ['净二次收入 NSI', '−197.5', '经常转移'],
          ['经常账户 CA', '−1,177.1', '三项之和（−932.0 − 47.6 − 197.5）；约占 GDP 的 3.83%'],
          ['资本账户 KA', '+1.1', '很小'],
          ['CA + KA = CKA', '−1,176.0', '隐含的净借入'],
          ['金融账户 FA', '−1,302.6', '= 资产交易 +1,665.0 − 负债交易 +2,928.0 + 衍生品净额（−39.7）'],
          ['净误差与遗漏 EO', '−126.6', 'BEA 称 statistical discrepancy；= FA − CKA = −1,302.6 + 1,176.0']
        ], note: '来源：BEA 新闻稿 2026-06-24 及其年度历史表（https://www.bea.gov/sites/default/files/2026-06/ita-iip126-annual-hist.pdf），访问 2026-12-20。IMF BOP 库转载同一数，差别 ≤ 0.01（舍入）；二者同源，不构成独立证据。数据会被后续年度更新修订。GDP 分母取世界银行 WDI 现价美元 30,769.7 十亿美元。' },
        { type: 'callout', tone: 'pitfall', title: '总额与净额', paragraphs: ['美国 2025 年的金融账户**净额**是 −1,302.6，但资产交易（+1,665.0，约为净额绝对值的 1.28 倍）与负债交易（+2,928.0，约 2.2 倍）都大于净额，负债一侧尤其明显。净借出或净借入只是总流量的差；总流量本身在 06.2 讨论。'] },
        { type: 'callout', tone: 'counter', title: 'EO 大不等于资金外逃', paragraphs: ['美国 2025 年 EO = −126.6（占 CA 的 10.8%），德国 EO = +126.2（占其 CA 的 56%），日本 −13.6（美国来自 BEA，德国、日本来自 IMF）。EO 是金融账户与 CA + KA 之差，可能来自漏报、时点错配、估价或数据源不同。本课不推断成因，更不能由 EO 的符号读出“资金去向”。'] }
      ] },

    /* ============ 3. S − I ============ */
    { id: 'sav', title: 'CA ≡ S − I：会计约束，不是因果', lead: '把 CA 从国民账户一侧写出来，就是国民储蓄减国内投资。三者不能同时任意变化，但哪个先变由行为决定。',
      blocks: [
        { type: 'diagram', title: '例（示意）：CA 恒等于 S − I', question: '消费、政府购买、投资或国外净收入变化时，S − I 与 CA 为什么永远相等？NX 与 CA 的符号什么时候相反？',
          w: 780, h: 560, fontSize: 15,
          controls: [
            { id: 'C', label: '私人消费 C', min: 500, max: 700, step: 50, value: 600 },
            { id: 'G', label: '政府购买 G', min: 100, max: 300, step: 50, value: 200 },
            { id: 'I', label: '国内投资 I', min: 100, max: 300, step: 10, value: 190 },
            { id: 'NPI', label: '净初次收入 NPI', min: -40, max: 40, step: 20, value: 20 },
            { id: 'NSI', label: '净二次收入 NSI', min: -30, max: 30, step: 5, value: -5 },
            { id: 'KA', label: '资本账户 KA', min: -10, max: 10, step: 2, value: 2 }
          ],
          nodes: [
            { id: 'CG', x: 130, y: 60, w: 170, label: '消费加政府购买', sub: 'C + G = 800', kind: 'var', info: { what: '私人消费与政府购买之和（国内支出中除投资外的部分）。', formula: 'C + G', counter: '部分消费是进口，不构成对本国产品的需求（01.1）；这里的恒等式不需要区分。' } },
            { id: 'Y', x: 390, y: 60, w: 170, label: '产出 Y', sub: 'Y = 1000（示意）', kind: 'var', info: { what: '名义 GDP。本图固定为 1000（示意）。', formula: 'Y ≡ C + I + G + NX', counter: '本图不让 Y 变化：只演示恒等式，不是“Y 与 CA 的关系”。' } },
            { id: 'S', x: 260, y: 200, w: 170, label: '国民储蓄 S', sub: 'S = 215', kind: 'var', info: { what: '国民可支配总收入扣除 C 与 G：S ≡ Y + NPI + NSI − C − G。', formula: 'S ≡ GNDI − C − G', assumption: '总额口径；S、I 同口径（01.1 的口径说明）。', counter: '这是核算定义，不是“家庭想存多少”。' } },
            { id: 'NX', x: 520, y: 200, w: 170, label: '净出口 NX', sub: 'NX = 10', kind: 'var', info: { what: '产出扣除国内支出：NX ≡ Y − C − I − G。', formula: 'NX ≡ Y − C − I − G', counter: 'NX 是余项：它不由出口行业“单独决定”，在恒等式层面只是差。' } },
            { id: 'NF', x: 130, y: 330, w: 170, label: '国外净收入与转移', sub: 'NPI + NSI = 15', kind: 'var', info: { what: '净初次收入与净二次收入之和，是 GNDI 与 Y 之差，也是 CA 与 NX 之差。', formula: 'NF ≡ NPI + NSI', counter: 'NPI 可大（日本约 +280 十亿美元），使 CA 与 NX 符号相反。' } },
            { id: 'CA', x: 390, y: 330, w: 170, label: '经常账户 CA', sub: 'CA = 25', kind: 'var', info: { what: '在国民账户一侧读：S − I；在国际收支一侧读：NX + NPI + NSI。同一个数。', formula: 'CA ≡ S − I ≡ NX + NPI + NSI', counter: '两个读法的相等是恒等式，不是对数据的“检验”。' } },
            { id: 'I', x: 650, y: 330, w: 150, label: '国内投资 I', sub: 'I = 190', kind: 'var', info: { what: '国内投资（总额口径）。出现在 NX 与 S − I 两处。', formula: 'I', counter: '本课不解释投资由什么决定（见 02.x、05.3）。' } },
            { id: 'KA', x: 130, y: 470, w: 150, label: '资本账户 KA', sub: 'KA = 2', kind: 'var', info: { what: '小额资本转移等；不在 S − I 里，但进入净借出。', formula: 'CKA ≡ CA + KA', counter: '国民账户的净借出 NL ≡ S + 净资本转移 − I − 非生产资产净取得 ≡ CKA。' } },
            { id: 'CKA', x: 390, y: 470, w: 190, label: '净借出 CKA', sub: 'CA + KA = 27', kind: 'outcome', info: { what: 'CA 与 KA 之和；EO = 0 时等于 FA。', formula: 'CKA ≡ CA + KA；FA = CKA + EO', counter: 'CKA > 0 是对外净借出，不是“资金流出的坏事”。' } }
          ],
          edges: [
            { id: 'Y_S', from: 'Y', to: 'S', kind: 'identity', label: '＋ Y', labelAt: 0.75, dx: -22, info: { what: '收入增加（C、G 不变时）抬高 S。', formula: 'S ≡ Y + NF − C − G', counter: '会计关系：Y 增加通常也伴随 C 变化，这里不展开。' } },
            { id: 'Y_NX', from: 'Y', to: 'NX', kind: 'identity', label: '＋ Y', labelAt: 0.5, dx: 16, info: { what: '产出为正项，国内支出为负项，余项是 NX。', formula: 'NX ≡ Y − (C + I + G)', counter: '不是“产出多就出口多”：C、I、G 同时在变。' } },
            { id: 'CG_S', from: 'CG', to: 'S', kind: 'identity', label: '− (C + G)', labelAt: 0.5, dx: -20, info: { what: '消费与政府购买从国民可支配收入中扣除，余下是 S。', formula: 'S ≡ GNDI − C − G', counter: '政府购买增加（财政赤字扩大）使公共储蓄下降；私人储蓄是否同时升，不在恒等式里。' } },
            { id: 'CG_NX', from: 'CG', to: 'NX', kind: 'identity', label: '− (C + G)', labelAt: 0.28, dy: -16, info: { what: '国内支出增加（I 不变）使 NX 下降。', formula: 'NX ≡ Y − C − I − G', counter: '“国内支出多 → NX 少”只是恒等式，不说明进口因何增加（06.4）。' } },
            { id: 'I_NX', from: 'I', to: 'NX', kind: 'identity', label: '− I', labelAt: 0.5, dx: 20, info: { what: '投资从产出中扣除，余项是 NX。', formula: 'NX ≡ Y − C − I − G', counter: '投资上升也可能伴随 S 上升，使 CA 不动。' } },
            { id: 'NF_S', from: 'NF', to: 'S', kind: 'identity', label: '＋ NF', labelAt: 0.5, dx: -18, info: { what: '国外净收入与转移进入国民可支配收入，抬高 S。', formula: 'GNDI ≡ Y + NF', counter: 'NF 在 CA 里再次出现：它同时抬高 S 与 CA，所以 S − I 与 CA 一致。' } },
            { id: 'NF_CA', from: 'NF', to: 'CA', kind: 'identity', label: '＋ NF', labelAt: 0.5, info: { what: '国外净收入与转移是 CA 的第二、三项。', formula: 'CA ≡ NX + NF', counter: '符号取决于对外资产收益与负债成本、汇款与援助的净额。' } },
            { id: 'NX_CA', from: 'NX', to: 'CA', kind: 'identity', label: '＋ NX', labelAt: 0.45, dx: 16, info: { what: '商品与服务净额是 CA 的第一项。', formula: 'CA ≡ NX + NF', counter: 'NX 与 CA 可以符号相反。' } },
            { id: 'S_CA', from: 'S', to: 'CA', kind: 'identity', label: '＋ S', labelAt: 0.5, dx: -16, info: { what: 'CA ≡ S − I 中的 S 一项。', formula: 'CA ≡ S − I', counter: '不是“储蓄越多 CA 越大”的因果；S 增加时 C 或 G 同时减少了。' } },
            { id: 'I_CA', from: 'I', to: 'CA', kind: 'identity', label: '− I', labelAt: 0.5, info: { what: 'CA ≡ S − I 中的 I 一项。', formula: 'CA ≡ S − I', counter: '投资增加使 CA 下降是“其他不变”的会计读法；若 S 同时上升则不然。' } },
            { id: 'CA_CKA', from: 'CA', to: 'CKA', kind: 'identity', label: '＋ CA', labelAt: 0.5, info: { what: 'CA 进入净借出。', formula: 'CKA ≡ CA + KA', counter: '净借出还包括 KA。' } },
            { id: 'KA_CKA', from: 'KA', to: 'CKA', kind: 'identity', label: '＋ KA', labelAt: 0.5, info: { what: 'KA 进入净借出。', formula: 'CKA ≡ CA + KA', counter: 'KA 通常很小。' } }
          ],
          compute: v => { const r = sav(v), SI = r.S - v.I;
            const sw = r.CA > 0 ? '盈余' : r.CA < 0 ? '赤字' : '为 0';
            let msg = `S − I = ${mn(SI, 0)}，恒等于 CA = ${mn(r.CA, 0)}（NX ${mn(r.NX, 0)} + 国外净收入与转移 ${mn(r.NF, 0)}）：CA ${sw}。`;
            msg += r.CA > 0 ? '国民储蓄大于国内投资，多出的部分以对外净借出的形式持有；' : r.CA < 0 ? '国内投资大于国民储蓄，缺口由外国人净融资（对外净借入）；' : 'S 与 I 相等，不需要对外净借出或净借入；';
            msg += `EO = 0 时 FA = CA + KA = ${mn(r.CKA, 0)}（${r.CKA > 0 ? '净借出' : r.CKA < 0 ? '净借入' : '为 0'}）。这是事后核算，不说谁导致谁。`;
            if (r.NX * r.CA < 0) msg += `注意：NX（${mn(r.NX, 0)}）与 CA（${mn(r.CA, 0)}）符号相反，差额来自国外净收入与转移。`;
            return { readouts: [{ label: 'S', value: r.S, digits: 0 }, { label: 'S − I', value: SI, digits: 0 }, { label: 'NX', value: r.NX, digits: 0 }, { label: 'CA', value: r.CA, digits: 0 }, { label: 'CA + KA', value: r.CKA, digits: 0 }],
              nodes: { CG: { sub: `C + G = ${v.C + v.G}` }, S: { sub: `S = ${mn(r.S, 0)}` }, NX: { sub: `NX = ${mn(r.NX, 0)}` }, NF: { sub: `NPI + NSI = ${mn(r.NF, 0)}` }, CA: { sub: `CA = ${mn(r.CA, 0)}` }, I: { sub: `I = ${v.I}` }, KA: { sub: `KA = ${mn(v.KA, 0)}` }, CKA: { sub: `CA + KA = ${mn(r.CKA, 0)}` } },
              edges: {}, message: msg }; } },
        { type: 'text', paragraphs: [
          '01.1 已经推导过 S − I = CA（部门余额恒等式）。这一节只补三件事：带上 NPI、NSI 与 KA；把它放进本课的账户体系；用它澄清“双赤字”。读图：所有边都是**虚线恒等式**；拖动滑块，注意 S − I 与 CA 无论怎么拖都是同一个数。数字是**示意**（Y = 1000）。'
        ] },
        jump('复用：', ['01.1']),
        { type: 'equation', kind: 'identity', title: 'CA = S − I（带 NPI、NSI 与 KA）', lines: ['S ≡ GNDI − C − G，GNDI ≡ Y + NPI + NSI', 'Y ≡ C + I + G + NX', '⇒　S − I ≡ NX + NPI + NSI ≡ CA', 'CKA ≡ CA + KA ≡ NL（国民账户的净借出）'],
          symbols: [{ sym: 'S', meaning: '国民储蓄（总额）', unit: '流量' }, { sym: 'I', meaning: '国内投资（同口径）', unit: '流量' }, { sym: 'GNDI', meaning: '国民可支配总收入', unit: '流量' }, { sym: 'NL', meaning: '净借出 (+) / 净借入 (−)', unit: '流量' }],
          note: '这是事后会计恒等式，成立与否不取决于任何行为假设。S、I 必须同为总额或同为净额口径。' },
        { type: 'details', summary: '展开：从支出恒等式到 CA = S − I（三步）', blocks: [
          { type: 'derivation', title: '推导', assumptions: ['同 01.1：总额口径；NPI、NSI 的口径与国际收支一致'],
            steps: [
              { expr: 'Y ≡ C + I + G + NX', why: '支出法 GDP（NX = 出口 − 进口）' },
              { expr: 'GNDI ≡ Y + NPI + NSI；S ≡ GNDI − C − G', why: '国民可支配总收入减去消费与政府购买即国民储蓄' },
              { expr: 'S − I ≡ Y + NPI + NSI − C − G − I', why: '代入 S 的定义' },
              { expr: 'S − I ≡ (Y − C − I − G) + NPI + NSI ≡ NX + NPI + NSI ≡ CA', why: '重组；括号内由第一行等于 NX' }
            ], result: '示意算例：Y = 1000，NPI = 20，NSI = −5，C = 600，G = 200，I = 190 ⇒ S = 215，S − I = 25；NX = 1000 − 600 − 190 − 200 = 10；CA = 10 + 20 − 5 = 25 ✓。设 KA = +2，则 CKA = 27，EO = 0 时 FA = 27。' }
        ] },
        { type: 'callout', tone: 'identity', paragraphs: ['S − I ≡ CA 对任何经济体、任何时期都成立，所以它**不能被数据“证实”**，也不能被反例“证伪”。两条外部序列相减去重现 CA，检验的是口径一致性，不是恒等式本身。'] },
        { type: 'diagram', title: '例（示意）：私人与政府净借出怎样合成 CA', question: '政府净借出恶化时，CA 必然恶化吗？私人净借出怎样“吸收”？反过来，CA 不变时二者的变动有什么关系？',
          w: 800, h: 300, fontSize: 15,
          controls: [
            { id: 'nlg', label: '政府净借出 NL_g', min: -100, max: 100, step: 10, value: -40 },
            { id: 'nlp', label: '私人净借出 NL_p', min: -100, max: 100, step: 10, value: 20 }
          ],
          nodes: [
            { id: 'GOV', x: 130, y: 70, w: 190, label: '政府净借出 NL_g', sub: 'NL_g = −40', kind: 'policy', info: { what: '政府储蓄减政府投资，约等于税收减转移与政府购买（口径沿用 01.1）；负 = 财政赤字。', formula: 'NL_g ≡ S_g − I_g', example: '示意基准：政府 −40。', counter: '本图把它当自由滑块：现实里赤字扩大会同时改变收入、利率、汇率与私人储蓄，这些行为属 06.2、06.4。' } },
            { id: 'PRI', x: 130, y: 210, w: 190, label: '私人净借出 NL_p', sub: 'NL_p = +20', kind: 'var', info: { what: '私人储蓄减私人投资（住户加企业）。', formula: 'NL_p ≡ S_p − I_p', example: '示意基准：私人 +20。', counter: '私人部门是否随政府赤字同步上升，由行为决定；恒等式只要求在 CA 不变时二者之和不变。' } },
            { id: 'CA', x: 400, y: 140, w: 170, label: '经常账户 CA', sub: 'CA = −20', kind: 'var', info: { what: '部门净借出之和：NL_p + NL_g ≡ S − I ≡ CA。', formula: 'CA ≡ NL_p + NL_g', assumption: '示意：KA = 0；有 KA 时左边是 CKA ≡ CA + KA。', counter: '这是恒等式：CA 的变动恰好等于两个部门净借出变动之和，不说谁先动。' } },
            { id: 'FA', x: 700, y: 140, w: 150, label: '金融账户 FA', sub: 'FA = −20', kind: 'var', info: { what: 'KA = EO = 0 时 FA = CA。', formula: 'FA ≡ CA + KA + EO', counter: '有 EO 时二者不等。' } }
          ],
          edges: [
            { id: 'GOV_CA', from: 'GOV', to: 'CA', kind: 'identity', label: '＋ NL_g', labelAt: 0.5, dy: -8, info: { what: '政府净借出是 CA 的一个加项。', formula: 'CA ≡ NL_p + NL_g', counter: '政府净借出下降使 CA 下降，只在 NL_p 不变时成立；这是会计读法，不是“赤字导致”。' } },
            { id: 'PRI_CA', from: 'PRI', to: 'CA', kind: 'identity', label: '＋ NL_p', labelAt: 0.5, dy: 14, info: { what: '私人净借出是 CA 的另一个加项。', formula: 'CA ≡ NL_p + NL_g', counter: 'NL_p 变化也可以来自投资变化而政府不变（此时 CA 的变动全来自私人部门）。' } },
            { id: 'CA_FA', from: 'CA', to: 'FA', kind: 'identity', label: 'FA = CA', info: { what: 'KA = EO = 0 时金融账户等于经常账户。', formula: 'FA ≡ CA + KA + EO', counter: '度量与会计关系，不是资金流动的因果。' } }
          ],
          compute: v => { const CA = v.nlg + v.nlp, dg = v.nlg + 40, dp = v.nlp - 20, dCA = CA + 20, sw = CA > 0 ? '盈余' : CA < 0 ? '赤字' : '为 0';
            let msg = `CA = NL_p + NL_g = ${mn(v.nlp, 0)} + (${mn(v.nlg, 0)}) = ${mn(CA, 0)}（${sw}）。相对基准（NL_g = −40，NL_p = +20，CA = −20）：政府净借出变动 ${sg(dg, 0)}，私人变动 ${sg(dp, 0)}，CA 变动 ${sg(dCA, 0)}，正好是二者之和。`;
            if (dg < 0) { if (dCA === 0) msg += '政府净借出恶化，私人净借出同额上升，CA 不变：赤字被私人部门吸收。';
              else if (dCA > 0) msg += '私人净借出上升得比政府净借出的恶化更多，CA 反而改善。';
              else if (dp === 0) msg += '私人净借出不变，CA 与政府净借出等额恶化：缺口由外国人净融资。';
              else if (dp > 0) msg += '私人吸收了一部分，CA 恶化幅度小于政府净借出的恶化。';
              else msg += '私人净借出也下降，CA 恶化幅度大于政府净借出的恶化。'; }
            else if (dg === 0) msg += dp === 0 ? '与基准相同。' : '政府净借出不变，CA 的变动全部来自私人净借出（例如投资变化），与财政无关；CA 仍可恶化或改善。';
            else msg += dCA === 0 ? '政府净借出改善，私人净借出同额下降，CA 不变。' : '政府净借出改善；CA 的变动是两部门变动之和。';
            const gw = v.nlg < 0 ? '赤字' : v.nlg > 0 ? '盈余' : '平衡', pw = v.nlp < 0 ? '净借入' : v.nlp > 0 ? '净借出' : '收支平衡';
            const combo = { '-1,-1': '财政与 CA 同为赤字（“双赤字”的会计状态）', '-1,0': '财政赤字而 CA 为 0', '-1,1': '财政赤字而 CA 盈余', '0,-1': 'CA 赤字而财政平衡', '0,0': '财政平衡且 CA 为 0', '0,1': 'CA 盈余而财政平衡', '1,-1': 'CA 赤字而财政盈余', '1,0': '财政盈余而 CA 为 0', '1,1': '财政与 CA 同为盈余' }[Math.sign(v.nlg) + ',' + Math.sign(CA)];
            msg += `此时政府${gw}（NL_g ${mn(v.nlg, 0)}），私人部门${pw}（NL_p ${mn(v.nlp, 0)}），CA ${sw}：${combo}。`;
            msg += '这些只是会计关系，不说谁先动。';
            return { readouts: [{ label: 'NL_g', value: v.nlg, digits: 0 }, { label: 'NL_p', value: v.nlp, digits: 0 }, { label: 'CA = NL_p + NL_g', value: CA, digits: 0 }, { label: 'CA 相对基准的变动', value: dCA, digits: 0 }],
              nodes: { GOV: { sub: `NL_g = ${mn(v.nlg, 0)}` }, PRI: { sub: `NL_p = ${mn(v.nlp, 0)}` }, CA: { sub: `CA = ${mn(CA, 0)}` }, FA: { sub: `FA = ${mn(CA, 0)}` } }, edges: {}, message: msg }; } },
        { type: 'equation', kind: 'identity', title: '部门余额恒等式（私人与政府拆分）', lines: ['NL_p ≡ S_p − I_p，NL_g ≡ S_g − I_g', 'NL_p + NL_g ≡ S − I ≡ CA（KA 小，略去；有 KA 时为 CKA）', 'ΔCA ≡ ΔNL_p + ΔNL_g'],
          symbols: [{ sym: 'NL_p', meaning: '私人部门净借出（储蓄减投资）', unit: '流量' }, { sym: 'NL_g', meaning: '政府部门净借出，负 = 财政赤字', unit: '流量' }, { sym: 'S_p、S_g、I_p、I_g', meaning: '私人与政府的储蓄、投资', unit: '流量' }],
          note: '这是会计恒等式（01.1）。它只说“两个部门净借出的变动之和等于 CA 的变动”；NL_g 恶化时 NL_p 是否上升、CA 是否恶化，由行为（利率、收入、汇率、预期）决定，属 06.2、06.4。' },
        { type: 'callout', tone: 'counter', title: '双赤字：恒等式，不是因果', paragraphs: [
          '恒等式要求：政府净借出恶化时，要么私人净借出上升，要么 CA 恶化（或两者各一部分）。但**没有哪一方“因此”必然发生**。下表用 01.1 的美国数据看两个相邻年份对（同期共同变动，**不是因果检验**）：2022→2023 政府净借出由 −0.97 万亿扩大到 −2.20 万亿（再扩大约 1.23 万亿），CA 却几乎不动（−972.4 → −931.4 十亿美元，略改善），私人净借出由约 0 升到 +1.25 万亿；2023→2024 政府净借出再扩大约 0.15 万亿（到 −2.35 万亿），私人净借出略降（+1.25 → +1.18 万亿），CA 恶化约 0.27 万亿（−931.4 → −1,198.6）。',
          '两对观测方向不同：第一对 CA 与赤字没有同向恶化，第二对同向恶化。两个观测既不能证实、也不能证伪“财政赤字 → CA 赤字”：它们没有控制其他变化，也不是统计检验。反向同样不成立：CA 赤字也可以因投资上升而出现，财政平衡不变。因果由行为决定（06.2、06.4）；这里只是会计约束。'] },
        { type: 'table', title: '美国 2022–2024：政府、私人净借出与 CA（十亿美元，名义，年度）', head: ['年', '政府净借出', '私人净借出', '两者之和', 'CA（IMF）'], rows: [
          ['2022', '−974.7', '−8.0', '−982.7', '−972.4'], ['2023', '−2,200.6', '+1,251.5', '−949.2', '−931.4'], ['2024', '−2,353.6', '+1,175.4', '−1,178.2', '−1,198.6']
        ], note: '政府、私人净借出取自 01.1 页面的数据表（FRED 转载的 BEA 部门账户，01.1 取数日 2026-12-05；本课已于 2026-12-20 重新下载核对，数值一致，来源见来源列表），CA 为本页使用的 IMF 数，与 01.1 采用的数一致。两者之和与 CA 差 10–20 十亿美元，成因本课未分解。三个年份、两对变动，不构成统计检验。' },
        { type: 'table', title: '外部校验：世界银行的储蓄率、投资率与 CA/GDP 只在量级上一致（五国，2000–2024，25 年）', head: ['国家', '均值：（总储蓄 − 总资本形成）− CA/GDP（百分点）', '最大绝对差（百分点，年份）'], rows: [
          ['美国', '−0.01', '1.47（2006）'], ['中国', '+0.08', '0.85（2010）'], ['德国', '−0.38', '1.74（2024）'], ['日本', '−0.05', '0.24（2024）'], ['英国', '+0.01', '0.15（2022）']
        ], note: '来源：世界银行 WDI（NY.GNS.ICTR.ZS、NE.GDI.TOTL.ZS、BN.CAB.XOKA.GD.ZS），库更新 2026-12-16，访问 2026-12-20，三者均占 GDP 的百分比。世行口径：总储蓄 = 国民总收入 − 总消费 + 净转移；总资本形成为生产资产（固定资本形成、存货、贵重物品）的取得扣除处置，不含非生产资产（后者属 KA）。表中差异的成因（口径、数据来源、KA 与统计残差都有可能）未核实，因此只能说“量级一致、不会逐点相等”，不能说“恒等式被验证到某精度”。WDI 的 CA/GDP 与 IMF 数同源，不是独立证据。' }
      ] },

    /* ============ 4. stock vs flow ============ */
    { id: 'stock', title: '流量累积成存量：NIIP 的变动 = 金融账户 + 估值', lead: '一年的净借出只解释对外头寸变化的一部分；价格与汇率另外改变 A 与 L 的市价。CA 赤字与 NIIP 恶化是两件事。',
      blocks: [
        { type: 'diagram', title: '例（示意）：对账——CA 赤字而 N 改善', question: '本期 FA 为负（对外净借入）时，N 一定恶化吗？当资产与负债的重估率相同，净债务国的 N 怎样变化？',
          w: 780, h: 440, fontSize: 15,
          controls: [
            { id: 'fa', label: '金融账户 FA（= CA）', min: -150, max: 150, step: 10, value: -60 },
            { id: 'dA', label: '资产净取得 ΔA（交易）', min: 0, max: 200, step: 20, value: 40 },
            { id: 'rA', label: '资产重估率 ρ_A', min: -20, max: 20, step: 4, value: 8, unit: '%' },
            { id: 'rL', label: '负债重估率 ρ_L', min: -20, max: 20, step: 4, value: 0, unit: '%' }
          ],
          nodes: [
            { id: 'CA', x: 110, y: 70, w: 150, label: '经常账户 CA', sub: 'CA = −60', kind: 'var', info: { what: 'KA = EO = 0 时 CA 等于 FA：本期对外净借入 60。', formula: 'FA = CKA + EO = CA', assumption: '示意：忽略 KA 与 EO。', counter: '真实数据中 EO 不为 0（美国 2025 年 −126.6）。' } },
            { id: 'FA', x: 340, y: 70, w: 160, label: '金融账户 FA', sub: 'FA = −60', kind: 'var', info: { what: '资产净取得减负债净发生：ΔA − ΔL。', formula: 'FA = ΔA − ΔL', counter: '同一个 FA 可以由很大的总额形成：ΔA、ΔL 可以同时很大。' } },
            { id: 'A', x: 620, y: 70, w: 160, label: '期末资产 A₁', sub: 'A₁ = 1660', kind: 'stock', info: { what: '期末对外资产 = 期初 + 净取得 + 重估。', formula: 'A₁ = A₀ + ΔA + ρ_A·A₀', assumption: '一阶近似：交易在期末（新取得的资产当期不重估），重估只作用于期初头寸。', counter: '利息、股息不在这里，进 NPI（流量）。' } },
            { id: 'rA', x: 110, y: 240, w: 150, label: '资产重估率 ρ_A', sub: 'ρ_A = 8%', kind: 'shock', info: { what: '资产的价格与汇率变化（不含利息股息）占期初头寸的比例。', formula: '重估 = ρ_A·A₀', assumption: '示意参数；真实重估无法单独观测，本课不拆其成因。', counter: '外币资产在本币贬值时重估为正（e 上升）。' } },
            { id: 'rL', x: 110, y: 360, w: 150, label: '负债重估率 ρ_L', sub: 'ρ_L = 0%', kind: 'shock', info: { what: '负债的价格与汇率变化占期初负债的比例。', formula: '重估 = ρ_L·L₀', assumption: '示意：负债若以本币计价、债务面值不变则 ρ_L = 0。', counter: '股权与债券的价格变化使负债市价变化；本币债务不受汇率影响。' } },
            { id: 'V', x: 340, y: 300, w: 160, label: '估值变动 V', sub: 'V = 120', kind: 'var', info: { what: 'A 的重估减 L 的重估。示意里把 V 简化为 ρ_A·A₀ − ρ_L·L₀。', formula: 'V ≈ ρ_A·A₀ − ρ_L·L₀', counter: '这是一阶近似；真实 V 还含其他数量变动，本课不拆分。' } },
            { id: 'N', x: 620, y: 300, w: 170, label: '净头寸 N₁', sub: 'N₁ = −440', kind: 'stock', info: { what: '期末净国际投资头寸 N₁ = A₁ − L₁。', formula: 'N₁ = N₀ + FA + V', counter: '一年内 N 可以因 V 大幅改善或恶化，而与 CA 的符号无关。' } },
            { id: 'L', x: 620, y: 180, w: 160, label: '期末负债 L₁', sub: 'L₁ = 2100', kind: 'stock', info: { what: '期末对外负债 = 期初 + 净发生 + 重估。', formula: 'L₁ = L₀ + ΔL + ρ_L·L₀', counter: 'ΔL = ΔA − FA：净借入使负债增加快于资产。' } }
          ],
          edges: [
            { id: 'CA_FA', from: 'CA', to: 'FA', kind: 'identity', label: 'CA = FA', info: { what: 'KA = EO = 0 时，经常账户与金融账户相等。', formula: 'FA ≡ CA + KA + EO', counter: '有 EO 时二者不等。' } },
            { id: 'FA_N', from: 'FA', to: 'N', kind: 'identity', label: '＋ FA', labelAt: 0.5, dx: -36, info: { what: '净借出抬高 N，净借入压低 N（V 不变时）。', formula: 'ΔN ≡ FA + V', counter: '本期 FA 为负，但 V 更大且为正时，N 仍会改善。' } },
            { id: 'rA_V', from: 'rA', to: 'V', kind: 'identity', label: '＋ ρ_A·A₀', labelAt: 0.5, dy: 14, info: { what: '资产重估为正使 V 为正。', formula: 'V ≈ ρ_A·A₀ − ρ_L·L₀', counter: '资产规模越大，同样的 ρ_A 产生的 V 越大。' } },
            { id: 'rL_V', from: 'rL', to: 'V', kind: 'identity', label: '− ρ_L·L₀', labelAt: 0.5, dy: 14, info: { what: '负债重估为正使 V 为负（负债市价上升）。', formula: 'V ≈ ρ_A·A₀ − ρ_L·L₀', counter: '负债若是本币债务，重估主要来自价格而非汇率。' } },
            { id: 'V_N', from: 'V', to: 'N', kind: 'identity', label: '＋ V', info: { what: 'V 直接进入 N 的变动。', formula: 'ΔN ≡ FA + V', counter: '估值与交易的区分是会计分类：同一个资产的利息进 NPI、价格重估进 V。' } },
            { id: 'A_N', from: 'A', to: 'N', kind: 'identity', label: '＋ A₁', labelAt: 0.3, via: [[735, 70], [735, 300]], info: { what: '资产增加使 N 增加。', formula: 'N ≡ A − L', counter: '资产多不等于净头寸好：看 A − L。' } },
            { id: 'L_N', from: 'L', to: 'N', kind: 'identity', label: '− L₁', labelAt: 0.5, info: { what: '负债增加使 N 减少。', formula: 'N ≡ A − L', counter: 'L 中含股权，外国人持有本国股票也是负债（权益负债）。' } }
          ],
          compute: v => { const r = stockflow(v);
            const faw = v.fa > 0 ? '净借出' : v.fa < 0 ? '净借入' : '为 0';
            let msg = `FA = ${mn(v.fa, 0)}（${faw}），V = ${mn(r.V, 0)}，ΔN = FA + V = ${mn(r.dN, 0)}，N₁ = ${mn(r.N1, 0)}。`;
            if (v.fa < 0 && r.dN > 0) msg += 'FA 为负（净借入）而 N 反而改善：V 为正且大于 |FA|。';
            else if (v.fa > 0 && r.dN < 0) msg += 'FA 为正（净借出）而 N 反而恶化：V 为负且大于 FA。';
            else if (r.dN === v.fa) msg += 'V = 0：N 的变动完全等于金融账户。';
            else if (v.fa === 0) msg += 'FA = 0：N 的变动完全来自估值变动 V。';
            else if (r.dN === 0) msg += 'V 恰好抵消 FA：N 不变。';
            else msg += `ΔN 与 FA 同号，V（${mn(r.V, 0)}）使 N 的变动幅度${Math.abs(r.dN) > Math.abs(v.fa) ? '大于' : '小于'} |FA|。`;
            if (v.rA === v.rL && v.rA !== 0) msg += `ρ_A = ρ_L = ${mn(v.rA, 0)}%，估值项 V = ρ·N₀ = ${mn(r.V, 0)}：${r.V < 0 ? 'V 为负，单看这一项压低 N' : 'V 为正，单看这一项抬高 N'}；N 的总变动还要加上 FA（ΔN 见上）。`;
            return { readouts: [{ label: 'FA', value: v.fa, digits: 0 }, { label: 'V', value: r.V, digits: 0 }, { label: 'ΔN = FA + V', value: r.dN, digits: 0 }, { label: '期初 N₀', value: r.N0, digits: 0 }, { label: '期末 N₁', value: r.N1, digits: 0 }],
              nodes: { CA: { sub: `CA = ${mn(v.fa, 0)}` }, FA: { sub: `FA = ${mn(v.fa, 0)}` }, A: { sub: `A₁ = ${f(r.A1, 0)}` }, rA: { sub: `ρ_A = ${mn(v.rA, 0)}%` }, rL: { sub: `ρ_L = ${mn(v.rL, 0)}%` }, V: { sub: `V = ${mn(r.V, 0)}` }, N: { sub: `N₁ = ${mn(r.N1, 0)}` }, L: { sub: `L₁ = ${f(r.L1, 0)}` } },
              edges: {}, message: msg }; } },
        { type: 'text', paragraphs: [
          '01.2 的存量-流量恒等式在这里具体化：期末存量 = 期初存量 + 交易 + 重估 + 其他数量变动。对外资产 A 与负债 L 各写一次，相减，就是 **ΔN ≡ FA + V**。读图（数字是**示意**：乙国期初 A₀ = 1500，L₀ = 2000，N₀ = −500；设 KA = EO = 0，故 FA = CA）：拖动“金融账户”与“资产重估率”，观察 CA 赤字时 N 是否也在恶化。',
          '**汇率记号**：本课若涉及汇率，记小写 e = 本币 / 外币，e 上升 = 本币贬值。外币计价的资产在本币贬值时本币价值上升；汇率由什么决定属于 06.3，这里只用“汇率变化会产生估值”这一会计事实。'
        ] },
        { type: 'equation', kind: 'identity', title: 'NIIP 的存量-流量恒等式', lines: ['N_t ≡ A_t − L_t', 'ΔN_t ≡ N_t − N_{t−1} ≡ FA_t + V_t', 'ΔN ≡ CA + KA + EO + V', 'V ≈ ρ_A·A_{t−1} − ρ_L·L_{t−1}（一阶近似，条件见注）'],
          symbols: [{ sym: 'A、L', meaning: '期末对外金融资产、负债（市价）', unit: '存量' }, { sym: 'N', meaning: '净国际投资头寸 NIIP', unit: '存量' }, { sym: 'FA', meaning: '金融账户（交易）', unit: '流量' }, { sym: 'V', meaning: '估值及其他变动（残差式定义）', unit: '流量式' }, { sym: 'ρ_A、ρ_L', meaning: '不含利息股息的价格与汇率重估率', unit: '占期初头寸比例' }],
          note: '第三式由 ΔN = FA + V 与 FA = CA + KA + EO 合并得到。V 的第四式是近似：假设当期交易发生在期末（新取得的头寸当期不再重估），或忽略交叉项 ρ·ΔA、ρ·ΔL；若交易发生在期初，新取得的头寸也会被重估，需要加上交叉项。若 ρ_A = ρ_L = ρ，则 V = ρ·N_{t−1}：这是估值项，不是 N 的总变动（ΔN = FA + V）。' },
        { type: 'chart', title: '算术稳态参考：持续 CA 占比下 N/GDP 的水平', halo: true, question: '若 ca 与 g 都固定且 KA = EO = V = 0，N/GDP 最终停在哪里？g 越高，这个水平越低还是越高？',
          w: 760, h: 420, x: { min: 2, max: 10, label: '名义 GDP 增长率 g（%/年，同币种）', digits: 0, ticks: 8 }, y: { min: -320, max: 320, label: 'N/GDP 稳态参考 n*（%）', digits: 0, ticks: 6 },
          controls: [{ id: 'ca', label: 'CA/GDP（ca）', min: -6, max: 6, step: 0.5, value: -3, unit: '%' }, { id: 'g', label: '名义增速 g', min: 2, max: 10, step: 0.5, value: 5, unit: '%' }],
          compute: v => { const pts = []; for (let g = 2; g <= 10.0001; g += 0.1) pts.push([g, nstar(v.ca, g)]); const cur = nstar(v.ca, v.g);
            const msg = v.ca === 0 ? 'ca = 0：稳态参考 n* = 0。' : `ca = ${mn(v.ca, 1)}%、g = ${f(v.g, 1)}% → n* = ca(1+g)/g = ${mn(cur, 1)}%（${v.ca < 0 ? '净债务' : '净债权'}）；g 越高，|n*| 越小。这是把当年值当固定参数的算术，不是预测。`;
            return { series: [{ id: 'nstar', label: 'n*(g)', pts, labelAt: v.g > 6 ? 2.4 : 9, labelDy: cur > 0 ? -10 : 18, info: { what: '令 n_t = n_{t−1} = n*，ka = eo = v = 0，ca、g 固定，由 n_t = n_{t−1}/(1+g) + ca 解出。', formula: 'n* = ca·(1+g)/g', sign: 'ca < 0 时 n* < 0；g 越大，|n*| 越小', horizon: '多年（极限）', assumption: 'ca、g 不变；V = 0；名义 GDP 与 N 同币种。', counter: '真实 V 不为 0、ca 与 g 会变；g 以美元计时还受汇率影响。' } }],
              hlines: [{ y: -71.1, label: '美国 2025 年实际 n = −71.1%（IMF/WDI）', x: 2.2 }],
              marks: [{ id: 'now', label: `n* = ${mn(cur, 1)}%`, x: v.g, y: cur, dy: cur > 0 ? 20 : -12, info: { what: '当前 ca 与 g 下的稳态参考。', formula: `${mn(v.ca, 1)}% × (1 + ${f(v.g / 100, 3)}) / ${f(v.g / 100, 3)}`, example: 'ca = −3%，g = 5% → −63%；g = 3% → −103%。', counter: '不是预测：例如美国用 2025 年当年的 ca = −3.83%、g = 5.02% 算得 n* ≈ −80.0%（按未舍入的 ca ≈ −3.825%、g ≈ 5.023%；用这里取整的两位小数输入则为 −80.1%），而实际 n 受 V 的左右。' } }],
              readouts: [{ label: 'n*', value: cur, digits: 1 }, { label: '每年新增 N/GDP（ca）', value: v.ca, digits: 1 }], message: msg }; },
          caption: '稳态参考，非预测。美国 2025 年实际 n = N/GDP = −21,873.6 / 30,769.7 = −71.1%（N 来自 IMF IIP 当前版本，GDP 来自世界银行 WDI，访问 2026-12-20；N 水平会被修订，见“真实数据”一节）。' },
        { type: 'details', summary: '展开：n_t 的滚动式与稳态（推导，并回算美国 2025）', blocks: [
          { type: 'derivation', title: '从 ΔN = FA + V 到 n* = ca(1+g)/g', assumptions: ['n_t = N_t/Y_t，g_t = Y_t/Y_{t−1} − 1（名义，同币种）', 'ca、ka、eo、v 为当年 CA、KA、EO、V 除以 Y_t'],
            steps: [
              { expr: 'N_t = N_{t−1} + CA_t + KA_t + EO_t + V_t', why: 'ΔN ≡ CA + KA + EO + V' },
              { expr: 'N_t/Y_t = (N_{t−1}/Y_{t−1})·(Y_{t−1}/Y_t) + (CA_t + KA_t + EO_t + V_t)/Y_t', why: '两边除以 Y_t，并把 N_{t−1}/Y_t 写成 (N_{t−1}/Y_{t−1})(Y_{t−1}/Y_t)' },
              { expr: 'n_t = n_{t−1}/(1 + g_t) + (ca_t + ka_t + eo_t + v_t)', why: 'Y_{t−1}/Y_t = 1/(1 + g_t)' },
              { expr: '令 n_t = n_{t−1} = n*，ka = eo = v = 0：n* = ca + n*/(1 + g)', why: '稳态与假设' },
              { expr: 'n*·g/(1 + g) = ca ⇒ n* = ca(1 + g)/g', why: '移项' }
            ], result: '示意：ca = −3%，g = 5% → n* = −3% × 1.05/0.05 = −63%；g = 3% → −103%。回算美国 2025：n_2024 = −75.5%（IMF 当前版 N 与 WDI GDP），g = 5.02%，所以 n_2024/(1+g) = −71.9%；当年 (FA + V)/Y = (−1,302.6 + 1,556.9)/30,769.7 = +0.83%；n_2025 = −71.9% + 0.83% = −71.1%，与实际一致。' }
        ] },
        { type: 'callout', tone: 'counter', title: '“CA 赤字多少，NIIP 就恶化多少”不成立', paragraphs: ['美国 2025 年（IMF 当前版本）：CA = −1,177.1，FA = −1,302.6，但 ΔN = +254.3，V = +1,556.9。2024 年则 FA = −1,232.3、V = −3,772.0、ΔN = −5,004.3（十亿美元）。ΔN 与 CA 的关系被 V 彻底改写；V 的年度符号不稳定，其成因本课不拆分，也不作断言。'] },
        { type: 'callout', tone: 'note', title: '算术提示：为什么负债一侧的重估对美国更“重”', paragraphs: ['以美国 2025 年末头寸（IMF IIP：A = 42,909.7，L = 64,783.3 十亿美元）为基数：L 是 A 的 1.51 倍，所以只有 ρ_L 上升 1% 时 V 约 −648，只有 ρ_A 上升 1% 时 V 约 +429。这只是头寸规模不对称的算术，不是对价格或汇率成因的断言；币种构成与资产收益差异留给 06.3 与 08.3，本课未核实。'] }
      ] },

    /* ============ 5. real data ============ */
    { id: 'data', title: '真实数据：美国与五国，以及数据版本', lead: '用 IMF BOP/IIP 与世界银行 WDI 的当前版本看三件事：流量与存量的差别（V 很大）、贸易差额不等于 CA（日本）、同一年的 ΔN 在两个版本里符号可以相反（N 的水平差数万亿美元）。',
      blocks: [
        legend([['CA（实线）', 0], ['FA（实线）', 1], ['V（虚线）', 2, true], ['ΔN（实线）', 3]]),
        { type: 'chart', title: '美国 2016–2025：CA、FA、估值及其他变动 V 与 NIIP 变动', halo: true, question: 'ΔN 为什么不等于 CA？V 的年度符号有多稳定？', w: 780, h: 440,
          x: { min: 2016, max: 2025, label: '年份（流量为全年；N 为年末存量之差）', digits: 0, ticks: 9, fmt: yearTick }, y: { min: -6000, max: 3000, label: '十亿美元', digits: 0, ticks: 9 },
          series: [
            { id: 'ca', label: 'CA', pts: US_CA, labelAt: 2023, labelDy: -12, info: { what: '美国经常账户差额，全部年份为负（赤字）。', formula: 'CA ≡ NX + NPI + NSI', sign: '全部为负', horizon: '年度', assumption: 'IMF BOP 当前版本（2026-12-18 更新）。', counter: '数会被修订；2025 年 CA 在 2026-03 版为 −1,116.0，2026-06 年度更新后为 −1,177.1。' } },
            { id: 'fa', label: 'FA', pts: US_FA, labelAt: 2023, labelDy: 18, info: { what: '美国金融账户差额（净借出为正），全部年份为负（净借入）。', formula: 'FA ≡ ΔA − ΔL', sign: '全部为负', horizon: '年度', assumption: '同上。', counter: 'FA 与 CA 同号同量级（EO 小时）；这是 CA + KA = FA − EO，不是因果。' } },
            { id: 'v', label: 'V', pts: US_V, dashed: true, labelAt: 2017.1, labelDy: -8, info: { what: 'V = ΔN − FA，估值及其他变动。', formula: 'V ≡ ΔN − FA', sign: '符号不稳定：十年里 4 年为正、6 年为负，序列依次为 −、+、−、−、+、−、+、−、−、+（2022 +2,003，2023 −1,871，2024 −3,772，2025 +1,557）', horizon: '年度', assumption: '用当前版本 N 的年末差计算。', counter: '本课不拆分 V 的成因（价格、汇率、其他），也不对符号变化作断言。' } },
            { id: 'dn', label: 'ΔN', pts: US_DN, labelAt: 2023.3, labelDy: 20, info: { what: 'NIIP 的年度变动 = 年末 N − 上年末 N。', formula: 'ΔN ≡ FA + V', sign: '多数年份为负，2017、2022、2025 为正', horizon: '年度', assumption: 'IMF IIP 当前版本；会随修订改变。', counter: '2025 年 ΔN 在 2026-03 版为 −997.5，现版为 +254.3：符号不稳。' } }
          ],
          caption: '来源：IMF BOP（经常账户、金融账户）与 IIP（NIIP），当前版本，库更新 2026-12-18，下载 2026-12-20；单位十亿美元。V 与 ΔN 由年末 N 逐年相减得到（本课计算）。数据含 BEA 2026-06 年度更新，会被修订。接口地址见来源列表。' },
        { type: 'text', paragraphs: [
          '**数据与口径**：IMF 国际收支（BOP）与国际投资头寸（IIP）数据库，通过 SDMX 接口下载，库更新 2026-12-18，下载 2026-12-20；GDP 取世界银行 WDI（现价美元，库更新 2026-12-16）。单位**十亿美元**（除另注），年度；N 为年末存量，FA 与 CA 为全年交易。**这些是当前版本，含美国 BEA 2026-06 年度更新，会被后续更新再次修订**（见本节版本对比表）。',
          '美国数据与 BEA 年度表逐项核对（2025 年各项差 ≤ 0.01，舍入）；但 IMF 与 BEA、世行与 IMF 的 CA 数**同源**，对账只证明转载一致，不构成独立证据。'
        ] },
        { type: 'table', title: '美国 2016–2025 年度数据与十年合计（IMF 当前版本，单位十亿美元，取整）', head: ['年', 'CA', 'FA', 'V = ΔN − FA', 'ΔN', '年末 N'], rows: [
          ['2016', '−380', '−362', '−305', '−668', '−8,258'], ['2017', '−349', '−373', '+801', '+428', '−7,831'], ['2018', '−419', '−303', '−1,662', '−1,965', '−9,796'], ['2019', '−404', '−558', '−1,312', '−1,871', '−11,666'], ['2020', '−590', '−672', '+444', '−228', '−11,894'],
          ['2021', '−855', '−826', '−2,638', '−3,464', '−15,358'], ['2022', '−972', '−872', '+2,003', '+1,131', '−14,227'], ['2023', '−931', '−1,026', '−1,871', '−2,897', '−17,124'], ['2024', '−1,199', '−1,232', '−3,772', '−5,004', '−22,128'], ['2025', '−1,177', '−1,303', '+1,557', '+254', '−21,874'],
          ['合计 2016–2025', '−7,277', '−7,527', '−6,756', '−14,283', '']
        ], note: '十年里 ΔN = −14,283：约 53% 对应 FA（−7,527），约 47% 对应 V（−6,756）。该占比对**当前数据版本**成立，会随修订改变；十个年份的 V 有正有负，符号与大小的成因本课不拆分。各行因取整可能有 ±1 的舍入差。' },
        { type: 'text', paragraphs: ['**读图三点**：①CA 与 FA 同号、同量级（EO 相对小）：这是 CA + KA = FA − EO。②**ΔN 不等于 CA**：V 的绝对值常大于 CA 的绝对值（2021 年 V = −2,638 对 CA = −855）。③V 的符号不稳定（十年里 4 年为正、6 年为负，大小从 +2,003 到 −3,772），图里看不出“持续赤字 → 持续恶化”的稳定对应。'] },
        { type: 'table', title: '同一年的 NIIP 变动 ΔN 在两个数据版本里符号相反（美国 2025；年末 N 两版都为负；单位十亿美元，除另注）', head: ['项目', '2026-03/04 版', '2026-06 年度更新后的当前版（IMF 2026-12-18）'], rows: [
          ['Q4 2025 NIIP（BEA 新闻稿，万亿美元）', '−27.54', '−21.87'],
          ['Q4 2025 资产 / 负债（万亿美元）', '42.96 / 70.49', '42.91 / 64.78'],
          ['年末 N 2023', '−20,416.5', '−17,123.6'],
          ['年末 N 2024', '−26,539.5', '−22,127.9'],
          ['年末 N 2025', '−27,537.0', '−21,873.6'],
          ['ΔN（2025）', '−997.5', '+254.3'],
          ['CA 2025', '−1,116.0', '−1,177.1'],
          ['FA 2025', '−1,212.2', '−1,302.6'],
          ['EO 2025', '−97.2', '−126.6'],
          ['V 2025 = ΔN − FA', '+214.7', '+1,556.9']
        ], note: '来源：BEA 新闻稿（2026-03-25：https://www.bea.gov/news/2026/us-international-transactions-and-investment-position-4th-quarter-and-year-2025 ；2026-06-24 年度更新：https://www.bea.gov/sites/default/files/2026-06/ita-iip126.pdf），年度数为 IMF 同库的 2026-04 版与当前版，访问 2026-12-20。表中 2026-03 版的 CA 与 ΔN 取自 IMF 4 月版，与 BEA 3 月版互证。BEA 年度更新随附方法与基准调查变更说明，但新闻稿没有给出各项变更对这些数的单独贡献，本课不作归因。' },
        { type: 'callout', tone: 'pitfall', title: '教学含义：不要把任何一个 N 当作“真值”', paragraphs: ['同一个年份（2025），两个版本的年末 N 相差 5.66 万亿美元（−27,537.0 对 −21,873.6，约占 2025 年 GDP 的 18%），ΔN 的符号也相反。CA、FA 的修订相对小（FA 修订约 7.5%），N 与 V 的修订大得多。所以：能说的只是“当前版本下 ΔN 为 +254.3”，且要带版本日期；不能写“2025 年美国对外净债务下降了”。'] },
        legend([['美国', 0], ['中国', 1], ['德国', 2], ['日本', 3], ['英国', 4]]),
        { type: 'chart', title: '五国 CA 占 GDP 比率（2000–2025）', halo: true, question: 'CA 盈余的国家（中国、德国、日本）与赤字的国家（美国、英国）如何分布？比率是否稳定？', w: 780, h: 420,
          x: { min: 2000, max: 2025, label: '年份', digits: 0, ticks: 5, fmt: yearTick }, y: { min: -8, max: 12, label: 'CA / GDP（%）', digits: 0, ticks: 10 },
          series: [
            { id: 'usa', label: '美国', pts: CAP_USA, labelAt: 2008.5, labelDy: 16, info: { what: '美国 CA/GDP，2000–2025 年全部为负（约 −1.8% 到 −5.8%）。', formula: 'CA / 名义 GDP（美元）', horizon: '年度', assumption: 'IMF CA ÷ 世界银行现价美元 GDP；当前版本。', counter: '2007 年 −4.98%，2015 年 −2.14%，2025 年 −3.83%：赤字占比不是单调上升。' } },
            { id: 'chn', label: '中国', pts: CAP_CHN, labelAt: 2007, labelDy: -10, info: { what: '中国 CA/GDP，2000–2025 年全部为正，2007 年达峰值 +9.80%。', formula: 'CA / 名义 GDP（美元）', horizon: '年度', assumption: '同上。', counter: '2019 年仅 +0.62%，比率随时间大幅变化。' } },
            { id: 'deu', label: '德国', pts: CAP_DEU, labelAt: 2013, labelDy: -10, info: { what: '德国 CA/GDP，2000、2001 年为负，2002 年起为正（2007 年 +6.52%）。', formula: 'CA / 名义 GDP（美元）', horizon: '年度', assumption: '同上。', counter: '2025 年 +4.39%。' } },
            { id: 'jpn', label: '日本', pts: CAP_JPN, labelAt: 2016, labelDy: -10, info: { what: '日本 CA/GDP，2000–2025 年全部为正（约 +0.7% 到 +4.9%）。', formula: 'CA / 名义 GDP（美元）', horizon: '年度', assumption: '同上。', counter: 'NX 在 2011–2015、2019–2025 年为负而 CA 为正，主要靠 NPI。' } },
            { id: 'gbr', label: '英国', pts: CAP_GBR, labelAt: 2002, labelDy: 18, info: { what: '英国 CA/GDP，2000–2025 年全部为负（约 −0.8% 到 −5.2%）。', formula: 'CA / 名义 GDP（美元）', horizon: '年度', assumption: '同上。', counter: '英国 N/GDP 却从 2015 年 −15.1% 回到 2024 年 −1.4%（见下图），与持续的 CA 赤字不对应。' } }
          ],
          caption: '来源：IMF BOP 经常账户差额 ÷ 世界银行 WDI 现价美元 GDP（NY.GDP.MKTP.CD），2000–2025，当前版本，访问 2026-12-20。IMF 与 WDI 的 CA/GDP 同源。CA 与 GDP 都折成美元；折算口径对比率的影响本课未量化。' },
        legend([['美国', 0], ['中国', 1], ['德国', 2], ['日本', 3], ['英国', 4]]),
        { type: 'chart', title: '五国 NIIP 占 GDP 比率（2000–2025）', halo: true, question: '净债权国与净债务国 N/GDP 的水平和变化，是否与同期 CA 的符号一一对应？', w: 780, h: 420,
          x: { min: 2000, max: 2025, label: '年份（年末存量 ÷ 当年 GDP）', digits: 0, ticks: 5, fmt: yearTick }, y: { min: -90, max: 100, label: 'NIIP / GDP（%）', digits: 0, ticks: 8 },
          series: [
            { id: 'usa', label: '美国', pts: NP_USA, labelAt: 2008.5, labelDy: 20, info: { what: '美国 N/GDP，从 2000 年 −15.0% 降到 2025 年 −71.1%。', formula: 'N / 名义 GDP', horizon: '年度', assumption: 'IMF IIP ÷ WDI GDP；当前版本。', counter: '2025 年末 N 在 2026-03 版为 −27,537.0 十亿美元，年度更新后为 −21,873.6：比率随版本改变。' } },
            { id: 'chn', label: '中国', pts: NP_CHN, labelAt: 2016, labelDy: 22, info: { what: '中国 N/GDP，2007 年 +26.4%，2025 年 +20.9%（本次下载 2000 年无数据，此处从有数据的年份起）。', formula: 'N / 名义 GDP', horizon: '年度', assumption: '同上。', counter: 'CA 盈余多年，N/GDP 却从 2007 年的 +26.4% 降到 2025 年的 +20.9%。' } },
            { id: 'deu', label: '德国', pts: NP_DEU, labelAt: 2013.5, labelDy: -10, info: { what: '德国 N/GDP，2000 年 +1.6%，2025 年 +84.0%，与多年 CA 盈余的方向一致。', formula: 'N / 名义 GDP', horizon: '年度', assumption: '同上。', counter: '一致只是方向；水平还受 V 与美元计价的 GDP 影响。' } },
            { id: 'jpn', label: '日本', pts: NP_JPN, labelAt: 2002, labelDy: -12, info: { what: '日本 N/GDP，2000 年 +23.0%，2025 年 +81.0%。', formula: 'N / 名义 GDP', horizon: '年度', assumption: '同上。', counter: '2022 年 CA = +90.2，但 ΔN = −493（V = −546）。' } },
            { id: 'gbr', label: '英国', pts: NP_GBR, labelAt: 2018, labelDy: 26, info: { what: '英国 N/GDP，2015 年 −15.1%，2024 年 −1.4%，全期 CA 为赤字。', formula: 'N / 名义 GDP', horizon: '年度', assumption: '同上。', counter: '十年 FA 合计为负（净借入 962），ΔN 却为 +364（V = +1,325）。' } }
          ],
          caption: '来源：IMF IIP 的 NIIP ÷ 世界银行 WDI 现价美元 GDP，2000–2025，当前版本，访问 2026-12-20。N 为年末存量，GDP 为当年值；中国 2000 年 IMF 本次下载无该年。非美元国家的 N 与 GDP 折成美元，受汇率换算影响。N 的水平会被修订（美国见上表）。' },
        { type: 'table', title: '2016–2025 十年合计对账：ΔN = FA + V（IMF 当前版本，十亿美元）', head: ['国家', 'ΔN 合计', 'FA 合计', 'CA 合计', 'V = ΔN − FA'], rows: [
          ['美国', '−14,283', '−7,527', '−7,277', '−6,756'], ['中国', '+2,372', '+1,915', '+2,874', '+457'], ['德国', '+3,161', '+2,554', '+2,749', '+607'], ['日本', '+879', '+1,723', '+1,759', '−845'], ['英国', '+364', '−962', '−889', '+1,325']
        ], note: '读法：日本十年 FA 合计（+1,723）约为 ΔN（+879）的两倍，V = −845；英国十年 FA 为负（净借入）而 ΔN 为正，V = +1,325。数据显示 V 很大，但 V 的成因（币种换算、资产价格、其他）本课不拆分，也不对它下因果断言。非美元国家的美元口径还含汇率换算。ΔN 取 2025 与 2015 年末之差。' },
        legend([['NX（商品与服务）', 0], ['NPI（净初次收入）', 1], ['CA（经常账户）', 2]]),
        { type: 'chart', title: '日本 2000–2025：商品与服务净额 NX、净初次收入 NPI 与经常账户 CA', halo: true, question: '日本的 NX 为负时，CA 为什么仍然为正？NPI 在其中起多大作用？', w: 780, h: 420,
          x: { min: 2000, max: 2025, label: '年份', digits: 0, ticks: 5, fmt: yearTick }, y: { min: -200, max: 350, label: '十亿美元', digits: 0, ticks: 11 },
          series: [
            { id: 'nx', label: 'NX（商品与服务）', pts: JP_NX, labelAt: 2013, labelDy: 26, info: { what: '日本商品与服务净额（IMF BOP 当前版本中的商品与服务差额）。2011–2015 与 2019–2025 年为负。', formula: 'NX = X − M', sign: '2016–2018 年为小幅正值（+40、+38、+1）', horizon: '年度', assumption: '十亿美元。', counter: 'NX 为负的年份 CA 仍为正。' } },
            { id: 'npi', label: 'NPI（净初次收入）', pts: JP_NPI, labelAt: 2013, labelDy: 22, info: { what: '日本对外资产收益减对外负债成本等（初次收入净额）。', formula: 'NPI ≈ r_A·A − r_L·L（含雇员报酬，近似）', sign: '全期为正', horizon: '年度', assumption: '日本 N > 0，且 NPI > 0。', counter: 'NPI 与 N 不必同号：中国 N > 0（2025 年 +20.9% GDP）而 NPI = −109.5 十亿美元；美国 N = −71.1% GDP，NPI 仅约 −0.15% GDP。' } },
            { id: 'ca', label: 'CA', pts: JP_CA, labelAt: 2010, labelDy: -12, info: { what: '日本经常账户差额，2000–2025 年全部为正。', formula: 'CA ≡ NX + NPI + NSI', sign: '全期为正', horizon: '年度', assumption: '十亿美元。', counter: 'CA = NX + NPI + NSI；NSI 较小为负（2025 年 −37.4）。' } }
          ],
          caption: '来源：IMF BOP 商品与服务差额、初次收入差额、经常账户差额（当前版本，库更新 2026-12-18，下载 2026-12-20），单位十亿美元。日本数据以美元计（折算口径对数值的影响本课未量化）。' },
        { type: 'table', title: '日本：贸易差额不等于经常账户（十亿美元，IMF BOP，取整）', head: ['年', 'NX', 'NPI', 'NSI', 'CA'], rows: [['2011', '−40', '+183', '−14', '+130'], ['2014', '−129', '+184', '−19', '+36'], ['2019', '−9', '+198', '−13', '+177'], ['2022', '−158', '+268', '−20', '+90'], ['2025', '−27', '+280', '−37', '+216']], note: '各行相加有 ±1 的舍入差。2025 年 CA = −26.8 + 280.0 − 37.4 = 215.8。本课的 NX 一律是商品与服务差额；新闻里的“贸易逆差”常指商品差额，本课没有取商品分项，引用时需先核对口径。' },
        { type: 'table', title: '2025 年五国经常账户的构成与 KA、EO（十亿美元，IMF BOP）', head: ['国家', 'NX', 'NPI', 'NSI', 'CA', 'KA', 'EO'], rows: [
          ['美国', '−932.0', '−47.6', '−197.5', '−1,177.1', '+1.1', '−126.6'], ['中国', '+822.4', '−109.5', '+22.1', '+735.0', '−0.2', '+38.5'], ['德国', '+122.3', '+182.1', '−79.8', '+224.6', '−31.7', '+126.2'], ['日本', '−26.8', '+280.0', '−37.4', '+215.8', '−2.9', '−13.6'], ['英国', '−52.3', '−46.7', '−22.1', '−121.1', '−10.6', '+19.1']
        ], note: 'EO 的大小因国而异（德国 EO 为其 CA 的 56%），本课不解读其含义。中国的 NPI 为负、NSI 为正，美国的 NPI 仅略负；NPI 的符号并不由 N 的符号单独决定。' }
      ] },

    /* ============ 6. pitfalls ============ */
    { id: 'pit', title: '误区、反例与这套账不能回答的问题', lead: '把恒等式、符号约定与数据版本分清，大多数“国际收支故事”就不再自相矛盾。',
      blocks: [
        { type: 'table', title: '常见误解对照', head: ['误解', '正确读法', '证据 / 去哪一节'], rows: [
          ['“贸易逆差就是经常账户逆差”', 'CA = NX + NPI + NSI；NX 与 CA 可以符号相反', '日本 2011–2015、2019–2025 年 NX 为负而 CA 为正（“真实数据”一节）'],
          ['“CA 赤字 = 外国人拿走了我们的钱 / 国家在亏本”', 'CA 赤字对应 FA 净借入：外国人净持有本国资产；是否“亏”看资产回报与负债成本，不能由 CA 本身判断', '美国 N = −71.1% GDP，但 2025 年 NPI 仅约 −0.15% GDP'],
          ['“CA 赤字多少，NIIP 就恶化多少”', 'ΔN = FA + V；V 可与 CA 同量级甚至反号', '美国 2025：CA −1,177.1，ΔN +254.3；英国十年 FA −962、ΔN +364'],
          ['“财政赤字导致经常账户赤字（或反之）”', 'S − I = CA 只是会计约束，因果由行为决定', '美国 2022→2023 政府净借出恶化约 1.23 万亿而 CA 几乎不动，2023→2024 两者同向恶化：同期共同变动，不是因果检验（“CA ≡ S − I”一节）'],
          ['“NIIP = 外债”', 'N 含股权、直接投资、储备与衍生品；外债只计债务工具', '见下表'],
          ['“EO 大说明资金外逃”', 'EO ≡ FA − CKA，是统计残差，成因多', '美国 2025 年 −126.6，德国 +126.2'],
          ['“CA 盈余 = 好，赤字 = 坏”', '恒等式不含价值判断；评价属 06.2、06.4、07.x', '“盈余国放贷、赤字国借款”只是描述'],
          ['“NIIP 是确定的数”', '同一年的 N 在数据版本之间水平可相差数万亿美元，ΔN 的符号可以相反', '美国 2025 年末 N：−27,537.0 对 −21,873.6'],
          ['“金融账户流向 = 资本流动的原因”', 'FA 是记账结果；原因（储蓄缺口、风险偏好、政策）属 06.2', '—'],
          ['“S − I 可以用世行的两条序列验证到 0.1 个百分点”', '实测不行；这是口径问题，不是恒等式失败', '德国 2024 年差 1.74 个百分点']
        ] },
        { type: 'table', title: '美国 2025 年末 NIIP 的分类构成（IMF IIP 当前版本，十亿美元）', head: ['类别', '资产', '负债', '净额'], rows: [
          ['直接投资', '13,818.1', '14,476.4', '−658.3'], ['证券投资（股权与债券）', '19,208.7', '38,201.5', '−18,992.8'], ['其他投资', '6,577.6', '10,186.6', '−3,609.0'], ['储备资产', '1,395.4', '—', '+1,395.4'], ['金融衍生品', '1,909.9', '1,918.8', '−8.9'], ['合计 N = A − L', '42,909.7', '64,783.3', '−21,873.6']
        ], note: '来源：IMF IIP 当前版本（库更新 2026-12-18，下载 2026-12-20）。分类名称按 IMF IIP 通行分类标注，分类代码的含义由加总一致性推断（资产、负债分项之和分别等于总数），代码表未逐条核对。证券投资同时含债务证券与股权，本课未取得细分，因此不能由此表读出“外债”数；外债只含债务工具，与 N 口径不同、不可互换。' },
        { type: 'callout', tone: 'counter', title: '这套会计框架解释不了的', paragraphs: [
          '①**CA 为什么是这个水平**：储蓄、投资、风险偏好属 06.2；相对价格与收入属 06.4。②**V 的成因与符号**：本课不拆成价格、汇率与其他；V 的年度波动对解读 NIIP 极其重要，但这里只能陈述“数据显示 V 很大”。③**N 的修订原因**：BEA 年度更新列出了方法与基准调查变更，新闻稿没有量化各项贡献，本课不归因。④**各国编制差异**：不同国家的来源、特殊目的实体等可能扭曲数据，本课未核实具体国家。⑤**汇率由什么决定、官方储备的动机与冲销**：06.3、06.5。'] }
      ] }
  ],
  quiz: [
    { q: '甲国一年内：出口 200（外国人动用其在甲国的存款支付）、进口 150（对方提供贸易信贷）、收到国外投资收益 40（存入国外账户）、向国外汇出 10（从国外存款支付）。经常账户 CA 是多少？', answer: 80, tol: 0.01, unit: '单位同题', why: 'NX = 200 − 150 = 50；NPI = +40；NSI = −10；CA = 50 + 40 − 10 = 80。金融侧：FA = +200（负债 −200）− 150（负债 +150）+ 40（资产 +40）− 10（资产 −10）= 80；EO = 0。', section: 'ledger', type: '计算' },
    { q: '乙国 GNDI = 1,100，C = 650，G = 250，I = 240；NPI = +30，NSI = −10。NX 是多少？', answer: -60, tol: 0.01, unit: '单位同题', why: 'S = 1,100 − 650 − 250 = 200；CA = S − I = 200 − 240 = −40；NX = CA − NPI − NSI = −40 − 30 + 10 = −60。注意 NX（−60）比 CA（−40）更负：NPI + NSI = +20。', section: 'sav', type: '计算' },
    { q: '对外头寸示意：期初 A₀ = 1500，L₀ = 2000；本期 FA = −60（ΔA = +40，ΔL = +100）；A 的重估 +120，L 无重估。期末 N 是多少？', answer: -440, tol: 0.01, unit: '单位同题', why: 'A₁ = 1500 + 40 + 120 = 1660；L₁ = 2000 + 100 = 2100；N₁ = 1660 − 2100 = −440；ΔN = +60 = FA + V = −60 + 120。CA 赤字（FA = −60），N 却改善。', section: 'stock', type: '计算' },
    { q: '某国 CA + KA = +45，EO = 0，私人部门金融账户净借出为 +10。官方储备资产的净取得是多少？', answer: 35, tol: 0.01, unit: '单位同题', why: 'FA = CKA + EO = 45；FA = FA_私人 + FA_官方，所以 FA_官方 = 45 − 10 = +35（官方净借出，即储备资产净增加）。官方动机与制度属 06.5。本课简化：FA_官方 ≡ 储备资产净取得，其余为 FA_私人。', section: 'ledger', type: '场景' },
    { q: '日本 2025 年：NX = −27，NPI = +280，NSI = −37（十亿美元，取整）。怎么读？', options: ['CA 约 −27：经常账户由商品与服务净额决定，初次与二次收入只是统计误差，可以忽略不计，不进入 CA', 'CA 约 +280：NPI 一项就等于 CA，NX 与 NSI 都属于政府转移，不属于经常账户，所以不必计入', 'CA 无法计算：必须先知道金融账户 FA 与净误差遗漏 EO 才能算出经常账户，三项相加是不够的', 'CA 约 +216：NX 为负，但初次收入为大额正，贸易差额不等于经常账户'], answer: 3, why: 'CA ≡ NX + NPI + NSI = −27 + 280 − 37 ≈ 216（IMF 精确值 215.8）。NX 与 CA 符号相反，说明贸易差额不等于经常账户；NPI 是主要来源。', section: 'data', type: '读表' },
    { q: '美国 2025 年 ΔN：2026-03 版为 −997.5，2026-06 年度更新后为 +254.3（十亿美元）。能否断言“2025 年美国对外净债务下降”？', options: ['不能：ΔN 的符号随版本改变，只能说“当前版本 ΔN 为 +254.3”并带版本日期', '能：年度更新后的版本总是更接近真值，只需引用更新后的 +254.3，不必再提版本日期或原先的数字', '能：CA 一直为赤字，而赤字本来就会使对外净债务下降，所以 ΔN 的符号随版本变化也无所谓', '不能：因为 ΔN 必须等于 CA，而 CA 为负，所以 ΔN 在任何版本里都不可能为正，两个版本必有一版出了错'], answer: 0, why: '同一年的 ΔN 在两版符号相反；BEA 列出多项方法变更但未量化各自贡献；FA 修订约 7.5%，V 修订远大。最后一项错在：ΔN = FA + V，不等于 CA。', section: 'data', type: '数据解释' },
    { q: '“美国 2024 年 CA 赤字 1,199，所以 NIIP 恶化 1,199。”对吗？（IMF 当前版本：ΔN = −5,004，FA = −1,232）', options: ['对：赤字就是对外净借入，NIIP 因此等额恶化，其他项目可以忽略，不需要再考虑任何估值变动', '对：CA 与 NIIP 只是同一个量的两个名字，一个看流量一个看存量，数值上总是相等', '不对：V = ΔN − FA = −3,772，V 可远大于 CA；2025 年 CA 为负而 ΔN 为正', '不对：NIIP 恶化的幅度等于 FA 而不是 CA，二者之间除 EO 以外没有别的项目，所以应当写 1,232 而不是 1,199'], answer: 2, why: 'ΔN ≡ FA + V（≡ CA + KA + EO + V）。2024 年 V = −5,004 + 1,232 = −3,772；2025 年 V = +1,557。最后一项漏了 V。', section: 'stock', type: '概念' },
    { q: 'ca = −3%，g = 5%（名义，同币种），KA = EO = V = 0。算术稳态 n* 是多少（%）？', answer: -63, tol: 0.01, unit: '%', why: 'n* = ca(1 + g)/g = −3% × 1.05 / 0.05 = −63%；g = 3% 时为 −103%。这是算术稳态参考，不是预测：V ≠ 0、ca 与 g 会变。', section: 'stock', type: '计算' },
    { q: '美国 2022→2023 年政府净借出由 −0.97 万亿扩大到 −2.20 万亿，同期 CA 由 −972 变为 −931（十亿美元）；2023→2024 政府净借出再扩大到 −2.35 万亿，CA 恶化到 −1,199。这两对观测对“财政赤字导致经常账户赤字”意味着什么？', options: ['证实该说法：赤字扩大了，CA 就必然恶化，数据中看不到只是因为有噪声，三个观测不足以推翻它', '恒等式要求私人净借出同期上升来吸收赤字，不存在必然的“赤字 → CA 赤字”因果；因果由行为决定', '说明 CA 与财政完全无关：部门余额恒等式不适用于美国，所以两者之间不存在任何会计联系', '说明 EO 吸收了全部差额：统计误差使 CA 保持不变，真实的 CA 其实在恶化，只是没有被记录下来'], answer: 1, why: 'NL_p + NL_g ≡ CA：2022→2023 政府净借出恶化 1.23 万亿而 CA 几乎不动，私人净借出同时上升；2023→2024 私人略降、CA 恶化。两个观测方向不同，是同期共同变动，既不能证实也不能证伪因果；恒等式适用，但不给出因果方向。', section: 'sav', type: '场景' },
    { q: '某年 CA = −1,177.1，KA = +1.1，FA = −1,302.6（十亿美元，美国 2025）。EO 是多少（十亿美元）？', answer: -126.6, tol: 0.2, unit: '十亿美元', why: 'EO ≡ FA − (CA + KA) = −1,302.6 − (−1,176.0) = −126.6。读：金融账户记录的净借入比 CA + KA 隐含的多 126.6；成因不详，不能读成“资金去向不明”。', section: 'ledger', type: '计算' },
    { q: '美国 2025 年末 N = −21,873.6，其中净证券投资 −18,992.8，净储备资产 +1,395.4。能否说“美国外债 21.9 万亿”？', options: ['能：N 为负就是外债，数值等于外债，二者只是叫法不同，不需要区分口径与工具类型', '能：证券投资全部是债券，所以 N 约等于外债加储备，把储备加回去就得到外债，口径没有差别', '不能：外债等于 N 的绝对值乘以 GDP 比率，需要先知道当年 GDP 才能把 N 换算成外债的数字', '不能：N 含股权、直接投资、储备与衍生品，外债只计债务工具，口径不同、不可互换'], answer: 3, why: 'N ≡ Σ(A_k − L_k)，含股权、直接投资权益、衍生品与储备；外债只含债务工具。证券投资同时含债券与股权，本课未取得细分。', section: 'pit', type: '概念' },
    { q: '读图（美国 2016–2025）：下列哪项与图一致？', options: ['CA 与 FA 多数年份同号同量级，V 变化剧烈；十年 ΔN 合计约为 CA 的两倍', 'ΔN 总是与 CA 同号，两者之差只来自 EO，因为 EO 吸收了所有的统计差异，V 在图里并不重要', 'V 除 2022 年外都为负，所以 V 是美国净债务持续恶化的稳定来源，可以用它预测下一年的 ΔN', 'ΔN 在所有年份都等于 FA，V 只是舍入误差，图里看到的差别来自 IMF 与 BEA 的数据口径差异'], answer: 0, why: '十年合计：ΔN = −14,283，CA = −7,277，FA = −7,527，V = −6,756。V 在 2017、2020、2022、2025 为正，不是“除 2022 外都为负”。', section: 'data', type: '图表阅读' },
    { q: '示意：N₀ = −500（A₀ = 1,500，L₀ = 2,000），无交易，所有资产与负债市价都上涨 10%（ρ_A = ρ_L = 10%）。ΔN 是多少？', answer: -50, tol: 0.01, unit: '单位同题', why: 'V = 0.10 × 1,500 − 0.10 × 2,000 = −50 = ρ·N₀；ΔN = V = −50。无交易时 ΔN = V；净债务国在资产与负债普涨时，估值项使 N 更负。关键在资产与负债的重估率是否相同。', section: 'stock', type: '计算' }
  ],
  sources: [
    { label: 'IMF 国际收支统计库 (BOP)：经常账户、资本账户、金融账户、净误差与遗漏及分项（SDMX 接口）', url: 'https://api.imf.org/external/sdmx/2.1/data/IMF.STA,BOP/', note: '美国与中、德、日、英，2000–2025 年度，单位美元，折成十亿美元；库更新 2026-12-18，下载 2026-12-20（请求头 Accept: application/vnd.sdmx.data+csv）。指标 CAB、KAB、FAB、EO、GS、IN1、IN2 的含义由账户对账确认（三个对账误差：CAB = GS + IN1 + IN2 最大 0.0035；CKAB = CAB + KAB 最大 0.0028；FAB − CKAB 与 EO 之差最大 0.0043；均为 130 个观测、十亿美元），指标代码表本次未直接核对；当前版本，会被修订' },
    { label: 'FRED：美国私人净借出 W994RC1A027NBEA、政府净借出 AD01RC1A027NBEA、经常账户 IEABC（BEA 数据转载）', url: 'https://fred.stlouisfed.org/data/W994RC1A027NBEA.txt', note: '年度（IEABC 为季度，四季相加），2022–2024，单位十亿美元；其余两个序列同路径：https://fred.stlouisfed.org/data/AD01RC1A027NBEA.txt、https://fred.stlouisfed.org/data/IEABC.txt。01.1 取数日 2026-12-05，本课已于 2026-12-20 重新下载核对一致；转载自 BEA，会被修订' },
    { label: 'IMF 国际投资头寸库 (IIP)：NIIP 与分类头寸（SDMX 接口）', url: 'https://api.imf.org/external/sdmx/2.1/data/IMF.STA,IIP/', note: '同上，库更新 2026-12-18，下载 2026-12-20；另有 2026-04 版（对应 BEA 2026-03 新闻稿）用于版本对比。分类代码含义由加总一致性推断' },
    { label: '世界银行 WDI：GDP（现价美元）、总储蓄与总资本形成占 GDP、经常账户余额占 GDP', url: 'https://api.worldbank.org/v2/country/USA;CHN;DEU;JPN;GBR/indicator/NY.GDP.MKTP.CD?format=json', note: '指标 NY.GDP.MKTP.CD、NY.GNS.ICTR.ZS、NE.GDI.TOTL.ZS、BN.CAB.XOKA.GD.ZS；库更新 2026-12-16，访问 2026-12-20；世行 CA 数同源于 IMF 国际收支统计，不是独立证据' },
    { label: 'BEA 新闻稿 2026-06-24：美国国际交易与国际投资头寸（Q1 2026 与年度更新）及年度表', url: 'https://www.bea.gov/sites/default/files/2026-06/ita-iip126.pdf', note: '下载并提取文本，逐数核对美国 2025 年度各项、NIIP −21.87 万亿；历史表 …/ita-iip126-annual-hist.pdf；图表为图片未取数。年度更新列出的方法与基准调查变更本课不归因' },
    { label: 'BEA 新闻稿 2026-03-25：美国国际交易与国际投资头寸（2025 年 Q4 与全年）', url: 'https://www.bea.gov/news/2026/us-international-transactions-and-investment-position-4th-quarter-and-year-2025', note: '2026-03 版：CA 赤字约 1.12 万亿美元、NIIP −27.54 万亿；已核对网页正文，未解析其 PDF；IMF 2026-04 版数据与其一致，可互证' }
  ],
  related: [{ id: '01.1', why: '国民账户、部门余额与 S − I = CA 的推导' }, { id: '01.2', why: '存量、流量与资产负债表（重估）' }, { id: '06.2', why: '为什么净借出、总流量与资本流动（FA 的两侧：ΔA 与 ΔL）' }, { id: '06.3', why: '汇率与平价（V 中汇率项的决定）' }, { id: '06.4', why: 'CA 如何依赖相对价格与收入（行为与政策）' }, { id: '06.5', why: '汇率制度、官方储备与三元悖论' }]
});
})();
