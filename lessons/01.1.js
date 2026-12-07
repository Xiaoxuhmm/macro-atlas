/* Lesson 01.1 国民经济核算与部门关系. 事实来源：docs/lessons/01.1-knowledge.md。
   所有「示意」数字为虚构（W1、W2），实证数字均来自手稿已验证的 FRED/BEA 版本（取数日 2026-12-05）。 */
(function () {
const fx = (x, d) => Atlas.fmt(x, d == null ? 1 : d);
const sg = (x, d) => (x > 0 ? '+' : '') + Atlas.fmt(x, d == null ? 0 : d);
const thou = v => Number(v).toLocaleString('en-US');
// 分层图的简写：N = 节点，E = 边（id 自动加层前缀，仅在该层显示）
const N = (L, id, x, y, w, label, sub, kind, what, extra) => Object.assign({ id: L + '_' + id, x, y, w, label, kind: kind || 'var', layers: [L], info: Object.assign({ what }, extra || {}) }, sub ? { sub } : {});
const E = (L, id, from, to, kind, label, what, extra, opt) => Object.assign({ id: L + '_' + id, from: L + '_' + from, to: L + '_' + to, kind, label, layers: [L], info: Object.assign({ what }, extra || {}) }, opt || {});

/* ---------- 纯函数（页面和数值核对共用） ---------- */
const chain = v => { // W1 价值链：每环节增加值 -> 产出 -> 三法
  const o1 = v.va1, o2 = v.va1 + v.va2, o3 = o2 + v.va3;
  const vaT = v.va1 + v.va2 + v.va3, outT = o1 + o2 + o3, icT = o1 + o2;
  const inv = Math.min(v.inv, vaT), C = vaT - inv, W = vaT * v.ws / 100, GOS = vaT - W;
  return { o1, o2, o3, vaT, outT, icT, inv, clamped: v.inv > vaT, C, W, GOS, exp: C + inv, inc: W + GOS };
};
const sectorsNL = v => { // W2：部门 NL = S - I；政府 S = (T-TR) - G
  const nlH = v.sh - v.ih, nlF = v.sf - v.if_, sg_ = v.tnet - v.g, nlG = sg_;
  const priv = nlH + nlF, ca = priv + nlG, nlR = -ca;
  return { nlH, nlF, nlG, priv, ca, nlR, sum: nlH + nlF + nlG + nlR, Sn: v.sh + v.sf + sg_, In: v.ih + v.if_ };
};
const w2 = (() => { // W2 全经济核对
  const C = 600, Ifix = 180, dInv = 20, G = 200, X = 150, M = 110;
  const gdpE = C + Ifix + dInv + G + (X - M);
  const gdi = 560 + 80 + 400, nfi = 30 - 50, gni = gdpE + nfi;
  const Snat = gni - C - G, I = Ifix + dInv, ca = (X - M) + nfi;
  return { gdpE, gdi, gni, Snat, I, ca, ndp: gdpE - 100 };
})();

/* ---------- 图块工厂 ---------- */
const OVERVIEW = {
  type: 'diagram', title: '本课地图：从「一个面包」到「S − I = CA」', w: 760, h: 420,
  question: '整套国民经济核算由哪几块拼成？它们按什么顺序、以什么性质（恒等式还是行为假设）连在一起？',
  caption: '点击任一方框读它自己的解释，再点「跳到对应章节」。实线箭头是核算上的推导顺序（恒等式）；箭头是学习与核算的推进顺序，不是因果箭头；本课的行为因果只出现在每一节的反例与提示里。',
  nodes: [
    { id: 'boundary', x: 110, y: 70, w: 150, label: '生产边界\n什么算 GDP', sub: '第 2 节', kind: 'var', goto: 'boundary', info: { what: '先划定「算什么」：当期、境内、新生产的商品与服务的最终价值（增加值之和）。', how: '二手交易、金融资产买卖、转移支付、资本利得都不是当期生产，不进 GDP。', example: '二手车私人转手不计入；中介佣金计入。', pitfall: '「GDP 是总销售额」是错的：总销售额含中间品重复计算。' } },
    { id: 'ways', x: 380, y: 70, w: 170, label: '三条路径\n生产 = 支出 = 收入', sub: '第 3 节', kind: 'outcome', goto: 'three-ways', info: { what: '同一个 GDP 可以从生产（增加值）、支出（C+I+G+X−M）、收入（工资+税+盈余+折旧）三面计算。', how: '概念上三者相等；统计上因数据来源不同而差一个统计误差；存货变动是让支出法追上生产法的「平衡项」。', formula: 'ΣVA ≡ C+I+G+(X−M) ≡ W+(Tp−Sub)+GOS', horizon: '同期（名义、当期价格）' } },
    { id: 'gni', x: 650, y: 70, w: 150, label: '居民口径\nGDP → GNI → 储蓄', sub: '第 4 节', kind: 'var', goto: 'resident', info: { what: 'GDP 按地域，GNI 按居民。两者相差净对外初次收入；再减去消费 C 与 G 得到国民储蓄。', formula: 'GNI = GDP + 净初次收入；S = GNI + NCT − C − G', example: '外资工厂：产出全进本国 GDP，汇出的利润不进本国 GNI。' } },
    { id: 'sec', x: 650, y: 200, w: 150, label: '制度部门\nNL = S − I', sub: '第 5 节', kind: 'actor', goto: 'sectors', info: { what: '把经济体拆成住户、非金融企业、金融企业、一般政府和国外五个部门（取 SNA 的住户、非金融企业、金融企业、一般政府，加上国外；NPISH 并入住户），各自有收入、用途、储蓄、投资。', formula: 'NL_i = S_i + KT_i − I_i（教学中 KT=0）', how: '净借出为正 = 有剩余资源借给别人；为负 = 须净借入。', pitfall: 'NIPA 自己的部门划分（个人/公司/政府）与本课的五部门不完全重合。' } },
    { id: 'circ', x: 380, y: 200, w: 150, label: '循环流\n实物·收入·金融', sub: '第 6 节', kind: 'market', goto: 'circular', info: { what: '把「生产—收入—支出」的实物与货币流，与「谁借给谁」的金融流放进同一张图（五部门，含银行和金融市场）。', how: '储蓄通过银行（间接融资）或债券/股票市场（直接融资）到达借入者。', example: '银行账上：存款（负债）与政府债券、国外资产（资产）同时增加、同额。' } },
    { id: 'bal', x: 110, y: 200, w: 150, label: '部门余额\n(S_p−I_p)+(T−TR−G)=CA', sub: '第 7 节', kind: 'outcome', goto: 'balances', info: { what: '所有部门（含国外）的净借出之和为零；等价地，国内私人与政府净借出之和等于经常账户。', formula: '(S_p−I_p)+(S_g−I_g) ≡ CA', how: '事后会计恒等式；有滑块可玩。', pitfall: '它不说谁导致谁。' } },
    { id: 'data', x: 110, y: 330, w: 150, label: '真实数据\n美国 2022–2024', sub: '第 8 节', kind: 'stock', goto: 'realdata', info: { what: '用三个年份检查恒等式在真实数据里「基本成立、有 10–20bn 残差」，并看清为什么它不是因果检验。', example: '2022→2023 政府赤字扩大约 1.23 万亿，CA 几乎不动。', counter: '三个观测不构成统计检验。' } },
    { id: 'pit', x: 380, y: 330, w: 150, label: '误区与边界\n恒等式 ≠ 因果', sub: '第 9 节', kind: 'shock', goto: 'pitfalls', info: { what: '12 个常见误解及反例，以及本框架解释不了什么（谁决定 Y、价格、福利）。', how: '把恒等式（事后）、行为假设、均衡条件、经验证据四类陈述分开。', example: '「CA 赤字等于经济差」无法从恒等式得出。' } }
  ],
  edges: [
    { id: 'o1', from: 'boundary', to: 'ways', kind: 'identity', label: '划定后加总', info: { what: '先决定什么算「当期最终产出」，才能谈三种加总方式。', how: '只加增加值（或只加最终支出），否则重复计算。', counter: '总产出 > GDP：美国 2017 基准年总产出约 34.5 万亿 vs GDP 约 19.6 万亿（BEA Handbook ch.2 所述）。' } },
    { id: 'o2', from: 'ways', to: 'gni', kind: 'identity', label: '加净对外收入', info: { what: '产出面的 GDP 转成居民收入面的 GNI。', formula: 'GNI = GDP + 来自国外的初次收入 − 付给国外的初次收入', horizon: '同期', assumption: '居民定义：经济利益中心在本国。' } },
    { id: 'o3', from: 'gni', to: 'sec', kind: 'identity', label: '分到各部门', info: { what: '全国收入与储蓄按部门拆开：每个部门有自己的收入来源、消费和投资。', formula: 'S_nat = ΣS_i', assumption: '部门口径要与全国口径一致（总对总、净对净）。' } },
    { id: 'o4', from: 'sec', to: 'circ', kind: 'money', label: '净借出需要通道', info: { what: '某部门净借出为正，必须有别的部门净借入；资金通过金融企业或金融市场到达。', how: '金融企业自身 NL ≈ 0，只是通道（期限、风险、规模转换在恒等式里看不见）。' } },
    { id: 'o5', from: 'circ', to: 'bal', kind: 'identity', label: '加总：ΣNL=0', info: { what: '循环流里「借出 = 借入」加总为恒等式 ΣNL=0；把国外单列即得 S−I=CA。', formula: 'NL_H + NL_F + NL_G + NL_ROW = 0', assumption: '所有部门完整、核算无遗漏。' } },
    { id: 'o6', from: 'bal', to: 'data', kind: 'identity', label: '拿数据检验', info: { what: '把恒等式带到真实世界：看残差有多大、哪些年份是哪个部门在变。', counter: '残差来源（统计误差、NIPA 与国际账户概念差异、修订时点）未分解，不要归因于单一原因。' } },
    { id: 'o7', from: 'data', to: 'pit', kind: 'identity', label: '数据读不出因果', info: { what: '数据只显示「组成变化」，不能回答「谁导致谁」。', how: '2022→2023：政府赤字扩大而 CA 几乎不变，说明私人部门同时发生了变化。', sign: '只能说同期共同变动，不是因果检验。', horizon: '年度', pitfall: '用恒等式推出「财政赤字导致贸易赤字」。' } }
  ]
};

const SEC_OVERVIEW = {
  id: 'overview', title: '全景：一张图装下整门课', lead: '国民经济核算只回答一件事——一个经济体在一段时间里生产了多少、分给了谁、谁花了、谁存了、谁借给了谁。它是恒等式的体系，不是理论；理论（谁决定 Y）从 02 开始。',
  blocks: [
    { type: 'text', paragraphs: [
      '先把图读一遍，再往下走。本课所有数字都是**名义、当期价格、流量**（stock 与 real 留给 01.2、01.3）。凡标「示意」的数字是虚构的，凡标「实证」的数字附有期间、单位、来源与版本。',
      '学完你应该能把「生产 = 支出 = 收入」「GDP → GNI → 国民储蓄」「部门 NL = S − I」「五部门 NL 之和为 0」「S − I = CA」当成同一条账的不同切面，并说清楚它们为什么**不是**因果关系。' ] },
    OVERVIEW,
    { type: 'table', title: '四类陈述：本课每一句话都属于其中之一', head: ['类别', '含义', '本课的例子', '能否被数据证伪'],
      rows: [
        ['恒等式 identity', '由定义保证，永远成立（统计上仅近似）', 'GDP ≡ C+I+G+(X−M)；NL_i ≡ S_i − I_i；ΣNL ≡ 0', '不能；数据里的偏差只说明测量不完整'],
        ['行为假设 behavior', '关于人怎么做的假设', '「赤字扩大使 CA 恶化」（双赤字）；「S 通过银行变成 I」', '可以，且有反例'],
        ['均衡条件 equilibrium', '模型里市场出清的条件', '封闭经济中储蓄等于投资（融资约束下）；Y = Z（02.1）', '依赖模型'],
        ['经验证据 evidence', '有日期、单位、来源的数据', '美国 2024 GDP − GDI = 84.7bn；2022–2024 部门 NL', '数据会被修订']
      ], note: '后文每个公式都会带上一个标签（恒等式/行为方程/均衡条件/定义），看到标签再读内容。' },
    { type: 'details', summary: '展开：17 条关系总表（from → to，性质，在哪一节展开）', blocks: [
      { type: 'table', head: ['#', '关系', '性质 / 符号', '要点与反例', '节'],
        rows: [
          ['R1', '各行业增加值 → GDP', '恒等 / +', '加总总产出会重复计算（总产出 = GDP + 中间投入）', '2,3'],
          ['R2', '最终支出 C+I+G+X−M → GDP', '恒等 / +', '进口要扣除；存货变动吸收「生产了没卖掉」的部分', '3'],
          ['R3', '收入各项 W+(Tp−Sub)+GOS → GDI', '恒等 / +', 'GDI 与 GDP 的测量差即统计误差', '3'],
          ['R4', 'GDP ↔ GDI', '概念恒等；测量上近似', '美国 2024：GDP − GDI = 84.7bn', '3,8'],
          ['R5', 'GDP → GNI（加净初次收入）', '恒等', '2024 美国 GNP 比 GDP 低 35.9bn', '4'],
          ['R6', 'GNI − C − G（+净经常转移）→ 国民总储蓄', '恒等 / +', '储蓄率口径（NIPA 与家庭调查）不同', '4'],
          ['R7', '部门储蓄 − 投资（+资本转移）→ NL', '恒等；S↑→NL↑，I↑→NL↓', '投资是否由自己储蓄融资是行为问题', '5'],
          ['R8', '全部部门 NL 之和 = 0', '恒等', '真实数据有 10–20bn 残差', '7,8'],
          ['R9', '私人 NL + 政府 NL → CA', '恒等', '谁导致谁，恒等式读不出', '7'],
          ['R10', '政府赤字 → CA 恶化（双赤字）', '行为，不是恒等式；实证结论不一，本课不引用文献', '私人储蓄同步上升时 CA 可不变', '7,8'],
          ['R11', '储蓄 → 投资', '行为 / 封闭经济均衡', '开放经济里国内储蓄可变成国外资产', '7'],
          ['R12', '投资 → 需求 → 收入 → 储蓄', '反馈（02.1）', '满产时投资挤占消费', '7'],
          ['R13', '存货变动 → GDP', '恒等；生产>销售→存货↑', '2020Q2 −283.1，2021Q4 +263.0（十亿美元，年化）', '3'],
          ['R14', '住户净借出 → 金融企业 → 其他部门净借入', '恒等（资金流）+ 行为（谁借给谁）', '可直接融资，也可间接融资', '6'],
          ['R15', '金融资产买卖 → GDP', '无连接', '只有交易佣金/手续费算增加值', '2'],
          ['R16', '资本利得 → 储蓄/收入', '无连接（NIPA 口径）', '但改变净财富（01.2）', '2'],
          ['R17', '国内生产 ↔ 居民口径', '恒等', '外资工厂：产出计入 GDP，只有居民份额计入 GNP', '4']
        ] }
    ] } ]
};

const BOUNDARY_ITEMS = [
  ['二手车私人转手，成交 1 万元', false, '只是所有权转移，不是当期新生产。当期生产的最终价值在车出厂时已经计过一次。'],
  ['上一笔交易的中介佣金 500 元', true, '佣金是当期提供的服务，是中介的增加值。'],
  ['公司新建一座工厂，花 1 亿元', true, '私人固定投资：购买新生产出来的资本品（C7）。'],
  ['政府发放 1,000 亿元失业金', false, '转移支付是再分配，不是对当期生产的购买；它先改变住户收入，之后才通过 C 影响 GDP。'],
  ['人们用 1 亿元购买股票', false, '金融资产换资产；净借贷不变（R15）。「投资」在国民账户里只指购买新生产的资本品或存货。'],
  ['住户在自己家里做饭、带孩子', false, '家务与育儿在 SNA 与 BEA 的生产边界之外（Handbook ch.2）；这也是 GDP 不等于福利的原因之一。'],
  ['自有住房的虚拟租金', true, '估算项：把自住房主当作向自己出租的企业，记入居民消费（Handbook ch.2）。'],
  ['银行提供给客户的隐含服务（利差里的服务费）', true, '估算项（FISIM 类，Handbook ch.2）。'],
  ['股价上涨带来的账面资本利得', false, 'NIPA 收入与储蓄不含资本利得（R16）；它改变净财富（01.2）。'],
  ['面包房当年做了 20 个面包没卖掉', true, '计入：作为存货投资（ΔInv，C8）。生产了就是增加值，支出法靠存货变动补上。'],
  ['住户买一辆进口汽车（车价本身）', false, '不计入本国 GDP（净贡献 0）：车价先记入 C，再从 M 中扣掉，二者抵消；只有本国经销商、运输等环节新增的价值才算本国 GDP（R2）。'],
  ['非法活动（如毒品交易）', null, '概念与美国实践要分开：SNA 2008 主张原则上应纳入；美国账户因数据无法获得而排除（Handbook ch.2）。']
];

const BOUNDARY_MAP = {
  type: 'diagram', title: '生产边界：什么连到 GDP，什么不连', w: 780, h: 520,
  question: '为什么二手车、买股票、失业金、账面资本利得都「没有边」连到 GDP？哪些东西有边？',
  caption: '左边实线：当期新生产的东西，有边连到 GDP。右边的细灰线：没有边（不连接）；点它们看原因和它们去了哪里。',
  nodes: [
    { id: 'GDP', x: 390, y: 250, w: 190, label: 'GDP\n当期·境内·新生产', kind: 'outcome', info: { what: '一个经济体在一段时间内生产的最终商品、服务与结构物的市场价值。', formula: 'GDP = ΣVA = C + I + G + (X − M)', pitfall: '它是增加值之和，不是总销售额，也不是总交易额。' } },
    { id: 'i1', x: 115, y: 80, w: 180, label: '新生产的最终品\nC·I·G·X−M', kind: 'var', info: { what: '当期新生产、卖给最终用户的商品与服务，含新建厂房与新住宅。', example: '新车出厂、新工厂建成、出口一批货。' } },
    { id: 'i2', x: 115, y: 185, w: 180, label: '存货变动 ΔInv\n生产了没卖掉', kind: 'stock', info: { what: '当期生产但没卖出的产品，作为存货投资计入。', formula: 'ΔInv = 产出 − 最终销售', sign: '可为负：卖掉旧存货。' } },
    { id: 'i3', x: 115, y: 290, w: 180, label: '服务与佣金\n中介·经纪·交易手续费', kind: 'var', info: { what: '二手车中介佣金、证券经纪手续费等是当期提供的服务，是增加值。', counter: '佣金算，交易本身（车价、证券价）不算。' } },
    { id: 'i4', x: 115, y: 395, w: 180, label: '估算项\n自有住房虚拟租金、银行隐含服务', kind: 'var', info: { what: '没有市场价格但按惯例估算计入的当期生产（Handbook ch.2）。', pitfall: '这是核算约定：GDP 因此含有估算数。' } },
    { id: 'x1', x: 690, y: 50, w: 150, label: '二手交易\n只换所有权', kind: 'shock', info: { what: '二手车、二手房的买卖只是已有资产换主人，不是当期新生产。', how: '它的价值在新品出厂（或建成）那一年已经计过一次。', counter: '中介佣金与过户服务是新生产，有边（见左侧「服务与佣金」）。' } },
    { id: 'x2', x: 690, y: 135, w: 150, label: '买卖股票与债券\n资产换资产（R15）', kind: 'shock', info: { what: '金融资产买卖只改变谁持有，没有新产品。一级市场新发行也只是融资，不是新的实物生产。', how: '二级市场：买者的资产增加、卖者的资产减少，不计佣金时双方净借贷（NL）不变（一级市场新发行则是发行人的负债增加）。', counter: '「投资 I」只指购买新生产的资本品或存货，不是买证券。' } },
    { id: 'x3', x: 690, y: 220, w: 150, label: '转移支付\n失业金·社保', kind: 'shock', info: { what: '政府对住户的再分配，没有对应的当期生产。', how: '它先改变住户可支配收入，之后通过消费 C 才进入 GDP。', counter: '不是 G。' } },
    { id: 'x4', x: 690, y: 305, w: 150, label: '账面资本利得\n股价房价上涨', kind: 'shock', info: { what: '资产价格上涨不是当期生产，也不计入 NIPA 的收入与储蓄。', how: '它改变净财富（存量），不改变流量账户里的 S 与 NL。', example: '净财富的变化在 01.2。' } },
    { id: 'x5', x: 690, y: 390, w: 150, label: '家务与育儿\n生产边界之外', kind: 'shock', info: { what: '住户在自己家里做饭、带孩子在 SNA 与 BEA 的生产边界之外（Handbook ch.2）。', counter: '这也是 GDP 不等于福利的原因之一。' } },
    { id: 'x6', x: 690, y: 475, w: 150, label: '中间品的销售额\n（重复计算）', kind: 'shock', info: { what: '每个环节卖给下一环节的中间品，只有新增的增加值才算。', formula: 'Σ总产出 = GDP + Σ中间消耗', counter: '把总销售额加起来会高估 GDP。' } }
  ],
  edges: [
    { id: 'e1', from: 'i1', to: 'GDP', kind: 'real', label: '计入', info: { what: '新生产的最终品直接构成 GDP 的支出面。' } },
    { id: 'e2', from: 'i2', to: 'GDP', kind: 'real', label: '计入', info: { what: '存货变动补上「生产了但没卖掉」，使支出法等于生产法。' } },
    { id: 'e3', from: 'i3', to: 'GDP', kind: 'real', label: '计入', info: { what: '佣金与手续费是当期服务的增加值。' } },
    { id: 'e4', from: 'i4', to: 'GDP', kind: 'real', label: '估算计入', info: { what: '估算项按惯例计入 GDP。' } },
    { id: 'n1', from: 'x1', to: 'GDP', kind: 'identity', label: '不连接', via: [[585, 50]], labelAt: 0.72, info: { what: '二手交易与 GDP 之间没有边。', example: '1 万元的二手车转手：GDP + 0；500 元佣金：GDP + 500。' } },
    { id: 'n2', from: 'x2', to: 'GDP', kind: 'identity', label: '不连接', via: [[585, 135]], labelAt: 0.72, info: { what: '金融资产买卖与 GDP 之间没有边（R15）。', example: '用 1 亿元买股票：GDP + 0；经纪佣金另算。' } },
    { id: 'n3', from: 'x3', to: 'GDP', kind: 'identity', label: '不连接', via: [[585, 220]], labelAt: 0.72, info: { what: '转移支付与 GDP 之间没有直接的边。', example: '发 1,000 亿失业金：GDP + 0；住户用它买东西时才通过 C 进入。' } },
    { id: 'n4', from: 'x4', to: 'GDP', kind: 'identity', label: '不连接', via: [[585, 305]], labelAt: 0.72, info: { what: '资本利得与 GDP、收入、储蓄之间没有边（R16）。', example: '股价上涨 20%：GDP + 0，净财富增加。' } },
    { id: 'n5', from: 'x5', to: 'GDP', kind: 'identity', label: '不连接', via: [[585, 390]], labelAt: 0.72, info: { what: '家务与育儿没有边连到 GDP。', example: '请人做同样的家务并付费，则算（市场交易）。' } },
    { id: 'n6', from: 'x6', to: 'GDP', kind: 'identity', label: '不连接', via: [[585, 475]], labelAt: 0.72, info: { what: '中间品销售额没有边连到 GDP；只有增加值有。', formula: 'Σ总产出 − Σ中间消耗 = GDP' } }
  ],
  compute: () => ({ edges: { n1: { width: 1.2 }, n2: { width: 1.2 }, n3: { width: 1.2 }, n4: { width: 1.2 }, n5: { width: 1.2 }, n6: { width: 1.2 } } })
};

const SEC_BOUNDARY = {
  id: 'boundary', title: '什么算 GDP：当期、新生产、最终', lead: 'GDP 是**一个经济体在一段时间内生产的**商品、服务与结构物的市场价值（地域概念）。每个词都排除了一类东西：非当期、非新生产、非境内、非市场。',
  blocks: [
    BOUNDARY_MAP,
    { type: 'text', paragraphs: [
      '核算的第一原则是「不重复」。面包的价值已经包含小麦与面粉的价值，所以不能把每个环节的**销售额**加起来，只能加每个环节新增的**增加值**，或者只加最终买走面包的**最终支出**。',
      '先动手：对下面每一项判断「计入当年 GDP 吗？」，再看判断理由。理由里出现的 R 编号对应上一节关系表。' ] },
    { type: 'details', summary: '练习：12 项「计入当年 GDP 吗？」判断（点开作答）', blocks: [
    { type: 'custom', render: (w, ctx) => {
        const { h } = ctx; let score = 0, done = 0;
        const head = h('p', 'qscore', '已判断 0 / ' + BOUNDARY_ITEMS.length, w);
        BOUNDARY_ITEMS.forEach((it, i) => {
          const row = h('div', 'q', null, w); h('p', 'qtext', `${i + 1}. ${it[0]}`, row);
          const out = h('div', 'qout', null, row);
          [['计入', true], ['不计入', false]].forEach(([t, val]) => {
            const b = h('button', null, t, row); b.type = 'button'; b.style.marginRight = '8px';
            b.onclick = () => {
              const ok = it[1] === null ? null : it[1] === val;
              out.replaceChildren(); out.className = 'qout ' + (ok === null ? '' : ok ? 'ok' : 'bad');
              h('b', null, ok === null ? '没有唯一答案：' : ok ? '正确。' : '再想想。', out); h('p', null, it[2], out);
              if (!row.dataset.d) { row.dataset.d = 1; done++; if (ok) score++; head.textContent = `已判断 ${done} / ${BOUNDARY_ITEMS.length}，答对 ${score}`; }
            };
          });
        });
      } }
    ] },
    { type: 'table', title: '本节的核心概念', head: ['概念', 'English', '定义（本课口径）', '类型'],
      rows: [
        ['国内生产总值 (C1)', 'GDP', '境内当期生产的商品、服务与结构物的市场价值；地域概念', '流量；定义'],
        ['增加值 (C2)', 'Value added', '产出 − 中间消耗', '流量；定义'],
        ['总产出 (C3)', 'Gross output', '各行业销售额含对其他行业的销售；总产出 = GDP + 中间投入总额', '流量'],
        ['中间消耗 (C4)', 'Intermediate consumption', '生产中被用掉的货物与服务投入，不计入最终需求', '流量'],
        ['最终支出 (C5)', 'Final expenditure', '对最终用户的销售：C、私人固定投资、存货变动、净出口、G', '流量']
      ] },
    { type: 'callout', tone: 'pitfall', title: '常见误解：GDP 是总销售额', paragraphs: ['总销售额（总产出）含中间品重复计算。美国 2017 基准年：总产出约 34.5 万亿美元，GDP 约 19.6 万亿美元（BEA NIPA Handbook ch.2 所述）。后面的价值链滑块会让你亲手看到这个差额等于中间投入总额。'] },
    { type: 'callout', tone: 'counter', title: '边界与反例：概念 vs 各国实践', paragraphs: [
      '非法活动：SNA 2008（3.96）主张原则上应纳入，但美国账户因数据无法获得而排除。所以「非法活动不算 GDP」只在美国实践上成立，不是 GDP 概念本身的要求。',
      'GDP 不是福利指标：家务、休闲、环境损耗、收入分配都不在里面；它里面有估算项（自有住房虚拟租金、银行隐含服务）。' ] },
    { type: 'callout', tone: 'identity', paragraphs: ['金融资产买卖与资本利得为什么没有「边」：买股票是资产换资产，只有交易佣金/手续费算增加值；资本利得不进 NIPA 的收入与储蓄（见 R15、R16）。它们会改变净财富，这是 01.2 的内容。'] },
    { type: 'callout', tone: 'pitfall', title: '常见误解：转移支付算在 G 里', paragraphs: ['政府转移支付（社保、失业金）是**再分配**，不是政府对当期生产的购买。本课的 G 指政府为提供商品服务的消费与固定资产投资（口径说明；本页不引用 Handbook 原文）。转移先影响住户可支配收入，再通过 C 进入 GDP。'] }
  ]
};

const CHAIN_DIAGRAM = {
  type: 'diagram', title: '一个面包的价值：生产法 = 支出法 = 收入法（示意 W1）', w: 780, h: 400,
  question: '面包房做了面包、没全部卖掉，三种算法还相等吗？把总产出误当 GDP 会高估多少？',
  fontSize: 15,
  layers: [
    { id: 'prod', label: '生产法：加增加值', hint: '生产法：每个环节「销售额 − 买进的中间品」，再把三个增加值加起来。' },
    { id: 'exp', label: '支出法：加最终支出', hint: '支出法：只数最终用户买走的（C）加上留在仓库的（ΔInv）。' },
    { id: 'inc', label: '收入法：加成本与收入', hint: '收入法：每一分增加值都变成某人的收入（工资或营业盈余）。' }
  ],
  nodes: [
    { id: 'farm', x: 90, y: 70, w: 120, label: '农场\n(小麦)', sub: '产出 30｜VA 30', kind: 'actor', info: { what: '价值链起点：不买中间品，产出全部是增加值。', formula: 'VA₁ = 产出₁ − 0', example: '示意 W1：产出 30，增加值 30。' } },
    { id: 'mill', x: 280, y: 70, w: 120, label: '磨坊\n(面粉)', sub: '产出 70｜VA 40', kind: 'actor', info: { what: '买入小麦做面粉。增加值只算它自己新增的部分。', formula: 'VA₂ = 产出₂ − 中间投入₂（= 农场产出）', example: '示意 W1：产出 70，买入小麦 30，增加值 40。' } },
    { id: 'bakery', x: 470, y: 70, w: 120, label: '面包房\n(面包)', sub: '产出 150｜VA 80', kind: 'actor', info: { what: '买入面粉做面包，卖给住户；卖不掉的留在仓库。', formula: 'VA₃ = 产出₃ − 中间投入₃（= 磨坊产出）', example: '示意 W1：产出 150，买入面粉 70，增加值 80；其中 20 个面包没卖出。' } },
    { id: 'hh', x: 700, y: 70, w: 120, label: '住户\n(最终用户)', sub: '买走 C = 130', kind: 'actor', info: { what: '最终用户：买面包是为了吃，不是为了再生产。', formula: 'C = 总增加值 − ΔInv', example: '示意 W1：C = 130。' } },
    { id: 'inv', x: 540, y: 182, w: 120, label: '仓库\n(存货)', sub: 'ΔInv = +20', kind: 'stock', info: { what: '面包房生产了但本期没卖出的面包，作为存货投资记入支出法。', formula: 'ΔInv = 产出 − 本期最终销售', sign: '可为负：卖掉了以前的存货时（ΔInv<0）。', horizon: '季度/年', pitfall: '这是核算上的平衡项，不代表企业「想要」存货（事前 vs 事后，见 02.1）。' } },
    { id: 'P', x: 200, y: 250, w: 130, label: '生产法\nΣ增加值', sub: 'ΣVA = 150', kind: 'var', layers: ['prod'], info: { what: '把链上所有环节的增加值加起来。', formula: 'GDP = ΣVA = Σ产出 − Σ中间投入', how: '中间品沿链被减去又被加入，互相抵消，剩下最终品的价值。', assumption: '本示意无产品税与补贴。' } },
    { id: 'I', x: 380, y: 250, w: 130, label: '收入法\nW + GOS', sub: 'W 90+GOS 60', kind: 'var', layers: ['inc'], info: { what: '增加值在生产环节被分配为雇员报酬与营业盈余（含折旧）。', formula: 'GDI = W + (Tp − Sub) + GOS', assumption: '本示意无税，GOS 含 CFC。', example: '示意 W1：工资合计 90，营业盈余（含折旧）合计 60。' } },
    { id: 'E', x: 580, y: 288, w: 130, label: '支出法\nC + ΔInv', sub: 'C+ΔInv = 150', kind: 'var', layers: ['exp'], info: { what: '最终用户买走的 + 留在企业的存货。', formula: 'GDP = C + I + G + (X − M)，此处只有 C 与 ΔInv', how: '进口、政府、出口在这条链里都为 0。', pitfall: '漏掉 ΔInv 则支出法 < 生产法。' } },
    { id: 'G', x: 380, y: 350, w: 150, label: 'GDP', sub: '三法同一个数', kind: 'outcome', info: { what: '同一个价值的三个切面。概念上三法相等；统计上收入法与支出法常有统计误差（见下文真实数据）。', formula: 'ΣVA ≡ C+ΔInv ≡ W+GOS', counter: '若把 Σ产出（=GDP+中间投入）当 GDP，会高估中间投入总额。' } }
  ],
  edges: [
    { id: 'f2m', from: 'farm', to: 'mill', kind: 'real', label: '小麦 30', info: { what: '小麦：农场产出，成为磨坊的中间投入。', how: '它的价值被磨坊的产出「包含」，所以不能既算小麦又算面粉的全额。', sign: '实物从上游流向下游，货款反向流。' } },
    { id: 'm2b', from: 'mill', to: 'bakery', kind: 'real', label: '面粉 70', info: { what: '面粉：磨坊产出（含 30 的小麦价值），成为面包房的中间投入。', formula: '70 = 中间投入 30 + 增加值 40' } },
    { id: 'b2h', from: 'bakery', to: 'hh', kind: 'real', label: '面包 130', info: { what: '面包房卖给住户的面包：最终产品的一部分，记入 C。', formula: 'C = 130（示意）', counter: '住户买的是最终品；买面粉做面包的面包房买的是中间品，不进 C。' } },
    { id: 'b2inv', from: 'bakery', to: 'inv', kind: 'real', label: '未售 20', info: { what: '面包房当期生产但没卖出的面包，进入仓库。', formula: 'ΔInv = 产出 − 销售', sign: 'ΔInv>0 表示库存增加。', counter: '存货下降（ΔInv<0）时，当期销售大于当期生产。' } },
    { id: 'fP', from: 'farm', to: 'P', kind: 'identity', label: '30', labelAt: 0.4, info: { what: '农场的增加值汇入生产法加总。', formula: 'VA₁' } },
    { id: 'mP', from: 'mill', to: 'P', kind: 'identity', label: '40', labelAt: 0.4, info: { what: '磨坊的增加值汇入生产法加总（扣除了买入的小麦）。', formula: 'VA₂ = 70 − 30' } },
    { id: 'bP', from: 'bakery', to: 'P', kind: 'identity', label: '80', labelAt: 0.3, info: { what: '面包房的增加值汇入生产法加总（扣除了买入的面粉）。', formula: 'VA₃ = 150 − 70' } },
    { id: 'P2G', from: 'P', to: 'G', kind: 'identity', label: '= GDP', info: { what: '生产法加总得到 GDP。', formula: 'GDP = ΣVA' } },
    { id: 'hE', from: 'hh', to: 'E', kind: 'money', label: 'C 130', labelAt: 0.4, info: { what: '住户的购买支出。', formula: 'C', sign: '+', example: '示意 W1：130。' } },
    { id: 'invE', from: 'inv', to: 'E', kind: 'identity', label: 'ΔInv 20', info: { what: '存货变动被当作「企业自己买下了没卖出的产品」，记入投资。', formula: 'ΔInv', pitfall: '它不是一笔真实的付款，是核算约定，使生产 = 支出。' } },
    { id: 'E2G', from: 'E', to: 'G', kind: 'identity', label: '= GDP', info: { what: '支出法加总得到 GDP。', formula: 'GDP = C + ΔInv（此示意）' } },
    { id: 'fI', from: 'farm', to: 'I', kind: 'money', label: '30', labelAt: 0.4, info: { what: '农场增加值 30 分配成工资与营业盈余。', how: '示意中不单独拆每个环节的工资/盈余，只按总体工资份额分摊。' } },
    { id: 'mI', from: 'mill', to: 'I', kind: 'money', label: '40', labelAt: 0.4, info: { what: '磨坊增加值 40 分配成工资与营业盈余。', how: '增加值 = 工资 + 营业盈余（含折旧），无税时。' } },
    { id: 'bI', from: 'bakery', to: 'I', kind: 'money', label: '80', labelAt: 0.3, info: { what: '面包房增加值 80 分配成工资与营业盈余；未售出面包对应的是还未实现的利润（存货利润的细节见 BEA 对 IVA 的调整）。', how: '收入在生产时就产生，不要等到卖出。' } },
    { id: 'I2G', from: 'I', to: 'G', kind: 'identity', label: '= GDI', info: { what: '收入法加总得到 GDI；概念上 GDI = GDP。', formula: 'GDI = W + (Tp − Sub) + GOS', counter: '统计上 GDP − GDI = 统计误差（美国 2024：84.7bn）。' } }
  ],
  controls: [
    { id: 'va1', label: '农场增加值 VA₁', min: 0, max: 60, step: 5, value: 30 },
    { id: 'va2', label: '磨坊增加值 VA₂', min: 0, max: 80, step: 5, value: 40 },
    { id: 'va3', label: '面包房增加值 VA₃', min: 0, max: 120, step: 5, value: 80 },
    { id: 'inv', label: '面包房未售出 ΔInv', min: -20, max: 60, step: 5, value: 20, help: '负值 = 卖掉了以前的存货；存货增加不能超过当期最终产出（超过时按上限处理）' },
    { id: 'ws', label: '工资占增加值 W/ΣVA', min: 30, max: 90, step: 5, value: 60, unit: '%' }
  ],
  compute: v => {
    const c = chain(v);
    const wd = x => Math.max(1.5, 1.5 + x / 32);
    return {
      readouts: [
        { label: '生产法 ΣVA', value: c.vaT, digits: 0, tone: 'good' },
        { label: '支出法 C+ΔInv', value: c.exp, digits: 0, tone: 'good' },
        { label: '收入法 W+GOS', value: c.inc, digits: 0, tone: 'good' },
        { label: '误当 GDP：Σ总产出', value: c.outT, digits: 0, tone: 'warn', note: '= GDP + 中间投入 ' + c.icT },
        { label: '漏掉存货的支出：只算 C', value: c.C, digits: 0, tone: c.inv === 0 ? '' : 'bad' }
      ],
      nodes: {
        farm: { sub: `产出 ${c.o1}｜VA ${v.va1}` }, mill: { sub: `产出 ${c.o2}｜VA ${v.va2}` }, bakery: { sub: `产出 ${c.o3}｜VA ${v.va3}` },
        hh: { sub: `买走 C = ${fx(c.C, 0)}` }, inv: { sub: `ΔInv = ${sg(c.inv)}` },
        P: { sub: `ΣVA = ${c.vaT}` }, I: { sub: `W ${fx(c.W, 0)}+GOS ${fx(c.GOS, 0)}` }, E: { sub: `C+ΔInv = ${fx(c.exp, 0)}` }, G: { sub: `GDP = ${c.vaT}`, tone: 'good' }
      },
      edges: {
        f2m: { width: wd(c.o1), label: `小麦 ${c.o1}` }, m2b: { width: wd(c.o2), label: `面粉 ${c.o2}` },
        b2h: { width: wd(Math.max(c.C, 0)), label: `面包 ${fx(c.C, 0)}` }, b2inv: { width: wd(Math.abs(c.inv)), label: c.inv >= 0 ? `未售 ${c.inv}` : `取出 ${-c.inv}`, active: c.inv !== 0 },
        fP: { width: wd(v.va1), label: `${v.va1}` }, mP: { width: wd(v.va2), label: `${v.va2}` }, bP: { width: wd(v.va3), label: `${v.va3}` }, P2G: { width: wd(c.vaT) },
        hE: { width: wd(Math.max(c.C, 0)), label: `C ${fx(c.C, 0)}` }, invE: { width: wd(Math.abs(c.inv)), label: `ΔInv ${sg(c.inv)}`, active: c.inv !== 0 }, E2G: { width: wd(c.exp) },
        fI: { width: wd(v.va1), label: `${v.va1}` }, mI: { width: wd(v.va2), label: `${v.va2}` }, bI: { width: wd(v.va3), label: `${v.va3}` }, I2G: { width: wd(c.inc) }
      },
      message: `三法都等于 ${c.vaT}（恒等式）。总产出 ${c.outT} 比 GDP 多出中间投入 ${c.icT}。` + (c.inv > 0 ? `若漏掉存货 ${sg(c.inv)}，支出法只算 C = ${fx(c.C, 0)}，比生产法少 ${c.inv}。` : c.inv < 0 ? `ΔInv 为负：当期卖出的比生产的多 ${-c.inv}（动用旧存货），所以 C = ${fx(c.C, 0)} 比当期增加值多 ${-c.inv}；若漏掉存货变动，支出法会多算 ${-c.inv}。` : '') + (c.clamped ? `（存货增加不能超过当期最终产出 ${c.vaT}，已按 ${c.vaT} 处理。）` : '')
    };
  }
};

({ prod: ['fP', 'mP', 'bP', 'P2G'], exp: ['hE', 'invE', 'E2G'], inc: ['fI', 'mI', 'bI', 'I2G'] }, Object.entries({ prod: ['fP', 'mP', 'bP', 'P2G'], exp: ['hE', 'invE', 'E2G'], inc: ['fI', 'mI', 'bI', 'I2G'] }).forEach(([L, ids]) => ids.forEach(id => { CHAIN_DIAGRAM.edges.find(e => e.id === id).layers = [L]; })));

const FIG_DOT = {
  type: 'chart', title: '实证：美国 2024 年 GDP、GNP、GDI（十亿美元）', w: 720, h: 360,
  question: '同一年、同一经济体，支出法、居民口径和收入法的数字差多少？这个差是经济量还是测量量？',
  x: { min: 0.5, max: 3.5, label: '指标', ticks: 3, fmt: v => ({ 1: 'GDP（支出/产品）', 2: 'GNP（居民，产品）', 3: 'GDI（收入）' })[v] || '' },
  y: { min: 29250, max: 29400, label: '十亿美元（纵轴截断）', ticks: 5, fmt: v => thou(v) },
  marks: [
    { id: 'gdp', label: 'GDP 29,380.991', x: 1, y: 29380.991, info: { what: '2024 年美国国内生产总值：支出法，名义，当期价格。', formula: 'FRED GDPA（BEA）', counter: '数字会随 BEA 年度更新与修订改变；此为 2026-12-05 取到的版本。' } },
    { id: 'gnp', label: 'GNP 29,345.076', x: 2, y: 29345.076, info: { what: '2024 年美国国民生产总值：居民口径，产品侧。GNP − GDP = −35.915，即净对外收入支付约 35.9bn。', formula: 'GNP = GDP − 净对外收入支付', horizon: '年度', counter: '净对外收入支付为正，表示美国居民付给国外的收入多于收到的。' } },
    { id: 'gdi', label: 'GDI 29,296.315', x: 3, y: 29296.315, dy: -12, info: { what: '2024 年美国国内总收入：收入法。GDP − GDI = 84.676（约占 GDP 的 0.29%），即统计误差。', formula: '统计误差 = GDP − GDI（BEA 约定）', assumption: '概念上 GDP = GDI；BEA 认为支出侧数据一般更可靠。', pitfall: '统计误差是测量量，不是「未知的 84.7bn 经济活动」。' } }
  ],
  caption: '2024 日历年，年度；十亿美元，名义。来源：FRED GDPA、GNPA、GDIA（BEA），取数日 2026-12-05（年度序列 FRED 最后更新 2026-09-30）。纵轴被截断，只为看清 0.1–0.3% 的差距。限制与口径见下方折叠。'
};

const FIG_EXP = {
  type: 'chart', title: '实证：美国 2024 年 GDP 的支出构成（十亿美元）', w: 720, h: 380,
  question: 'GDP 里最大的一块是什么？净出口在支出法里是正还是负？',
  x: { min: 0.5, max: 4.5, label: '支出分项', ticks: 4, fmt: v => ({ 1: '个人消费 C', 2: '私人投资 I', 3: '政府 G', 4: '净出口 X−M' })[v] || '' },
  y: { min: -3000, max: 22000, label: '十亿美元', ticks: 5, fmt: v => thou(v) },
  series: [
    { id: 'c', label: '', pts: [[1, 0], [1, 19822.5]], color: 'var(--c0)', info: { title: '个人消费支出 PCE', what: '住户及为住户服务的非营利机构购买（或代其购买）的商品与服务。', formula: 'C', horizon: '年度，名义', counter: '含进口品的购买，进口在净出口里扣除。' } },
    { id: 'i', label: '', pts: [[2, 0], [2, 5306.1]], color: 'var(--c1)', info: { title: '私人国内总投资 GPDI', what: '私人固定投资（含住宅）+ 私人存货变动。其中固定投资 5,271.8，存货变动 34.3。', formula: 'GPDI = I_fixed + ΔInv', pitfall: '不含买股票债券，也不含政府固定投资（政府投资在 G 中）。' } },
    { id: 'g', label: '', pts: [[3, 0], [3, 5133.9]], color: 'var(--c2)', info: { title: '政府消费支出与总投资 GCE', what: '一般政府（联邦+州与地方）为提供商品服务的消费，加上固定资产投资。', formula: 'G', counter: '转移支付与利息不是 G（本课口径）。' } },
    { id: 'nx', label: '', pts: [[4, 0], [4, -881.5]], color: 'var(--c3)', info: { title: '净出口 NX', what: '出口 3,219.3 减进口 4,100.7，为负表示美国当年进口大于出口。', formula: 'NX = X − M = −881.5', pitfall: '净出口为负不等于「GDP 被进口扣掉」：进口品的购买已在 C、I、G 里，扣除只是为了只留本国生产。' } }
  ],
  marks: [
    { id: 'mc', label: '19,822.5', x: 1, y: 19822.5, info: { what: '个人消费的四季平均年率，约占 GDP 的 67.5%。', example: '19,822.5 / 29,381.0 ≈ 0.675。' } },
    { id: 'mi', label: '5,306.1', x: 2, y: 5306.1, dy: -10, info: { what: '私人国内投资的四季平均年率；其中存货变动只有 34.3，但单季可正可负（见存货）。' } },
    { id: 'mg', label: '5,133.9', x: 3, y: 5133.9, dy: -10, info: { what: '政府消费与总投资的四季平均年率。', counter: '不含转移支付，所以「政府占 GDP 比重」与「财政支出占 GDP 比重」不是同一个数。' } },
    { id: 'mn', label: '−881.5', x: 4, y: -881.5, dy: 22, info: { what: '净出口四季平均年率：出口 3,219.3，进口 4,100.7。', sign: '为负：本国 C+I+G 大于本国生产，差额由净进口填补。' } }
  ],
  caption: '2024 年；十亿美元，名义。来源：FRED 季度 PCEC、GPDI、GCE、NETEXP（BEA）；年值取四个季度年率（SAAR）的平均；取数日 2026-12-05。分项相加 = 29,380.990 ≈ 官方年度 GDP 29,380.991（四舍五入）。限制见下方折叠。'
};

const FIG_CBI = {
  type: 'chart', title: '实证：存货变动是最波动的分项之一（美国，选取季度）', w: 720, h: 360,
  question: '存货变动有多大、能否为负？它如何让「生产了」与「卖出了」对上？',
  x: { min: 0.5, max: 4.5, label: '选取的季度（非连续时间序列）', ticks: 4, fmt: v => ({ 1: '2020 Q1', 2: '2020 Q2', 3: '2020 Q3', 4: '2021 Q4' })[v] || '' },
  y: { min: -350, max: 350, label: '私人存货变动，十亿美元，年率（SAAR）', ticks: 7, fmt: v => thou(v) },
  series: [
    { id: 'q1', label: '', pts: [[1, 0], [1, -35.107]], color: 'var(--c0)', info: { title: '2020 Q1', what: '存货小幅下降 35.1（年化，十亿美元）。' } },
    { id: 'q2', label: '', pts: [[2, 0], [2, -283.091]], color: 'var(--c3)', info: { title: '2020 Q2', what: '存货大幅下降 283.1：这一季最终销售超过当期生产（恒等式含义）。', counter: '单季数字在后续修订中会改变；是名义量，含价格变动。' } },
    { id: 'q3', label: '', pts: [[3, 0], [3, 107.683]], color: 'var(--c1)', info: { title: '2020 Q3', what: '存货回升 107.7：这一季生产多于最终销售。', counter: '为什么回升（主动补库还是销售不及预期），恒等式分不开。' } },
    { id: 'q4', label: '', pts: [[4, 0], [4, 263.044]], color: 'var(--c2)', info: { title: '2021 Q4', what: '存货大幅增加 263.0：这一季生产多于最终销售。', counter: '存货增加可能是主动补库，也可能是需求不及预期的非意愿积累；恒等式分不开（见 M5）。' } }
  ],
  marks: [
    { id: 'm1', label: '−35.1', x: 1, y: -35.107, dy: 22, info: { what: '2020 Q1：−35.107（十亿美元，年率）。负值 = 当季存货实物量下降。' } },
    { id: 'm2', label: '−283.1', x: 2, y: -283.091, dy: 22, info: { what: '2020 Q2：−283.091（十亿美元，年率）。负值进入 GDP 的支出法，意味着这一季「卖出的多于生产的」。', formula: 'GDP = C + I_fixed + ΔInv + G + (X−M)' } },
    { id: 'm3', label: '+107.7', x: 3, y: 107.683, info: { what: '2020 Q3：+107.683（十亿美元，年率）。正值 = 当季生产多于最终销售，多出的部分计入存货。' } },
    { id: 'm4', label: '+263.0', x: 4, y: 263.044, info: { what: '2021 Q4：+263.044（十亿美元，年率）。单季就有这么大，说明存货变动对季度 GDP 的影响不可忽视。', horizon: '季度' } }
  ],
  caption: '2020 Q1–Q3 与 2021 Q4 共四个选取季度（不是连续序列）；十亿美元，年率（SAAR），名义。来源：FRED CBI（BEA），取数日 2026-12-05。对照：2024 年四个季度为 −6.6、+79.1、+62.5、+2.3，年平均 34.3。限制见下方折叠。'
};

const SEC_WAYS = {
  id: 'three-ways', title: '三条路径算同一个 GDP', lead: '生产、支出、收入是同一个价值的三个切面。它们相等不是偶然，而是因为「生产出来的东西，要么被买走，要么留下成存货；卖得的钱，又全部分给了某个生产要素或政府」。',
  blocks: [
    { type: 'text', paragraphs: ['先用最小的例子：小麦 → 面粉 → 面包。拖动增加值与存货滑块，观察三条路径始终相等，而总产出始终比 GDP 大。切换上方三个视图，分别看三种加总。'] },
    CHAIN_DIAGRAM,
    { type: 'equation', kind: 'identity', title: 'E1 支出法', lines: ['Y ≡ C + I_fixed + ΔInv + G + (X − M)'], symbols: [
      { sym: 'Y', meaning: '名义 GDP', unit: '货币/期' }, { sym: 'C', meaning: '个人消费支出', unit: '流量' }, { sym: 'I_fixed', meaning: '私人固定投资（含住宅）', unit: '流量' }, { sym: 'ΔInv', meaning: '私人存货变动，可为负', unit: '流量' }, { sym: 'G', meaning: '政府消费与总投资（含政府固定投资）', unit: '流量' }, { sym: 'X − M', meaning: '净出口', unit: '流量' }],
      note: '适用：任何期间的名义账户。它不是需求函数，不说明 C、I、G 由什么决定。反例：把 ΔInv 当作「投资意愿」是错的，它含非意愿积累（02.1）。' },
    { type: 'callout', tone: 'note', title: '口径约定（全课统一，只在这里说明一次）', paragraphs: ['G = 政府消费 + 政府固定投资（政府购买）；I = 私人投资（私人固定投资 + 存货变动）。所以政府储蓄 S_g = T − TR − G 已经扣掉了政府投资，I_g = 0（W2、E9 都按此）。若改用「G 只含消费」，则 I 要取含政府投资的总投资，S_g 不再扣投资，S_g − I_g 与 NL 都不变。'] },
    { type: 'equation', kind: 'identity', title: 'E2 生产法', lines: ['Y ≡ Σ_j VA_j (+ 未含在产出估值内的产品税 − 补贴)', 'VA_j = Output_j − IC_j', 'Σ Output ≡ Y + Σ IC'], symbols: [
      { sym: 'VA_j', meaning: '行业 j 的增加值', unit: '流量' }, { sym: 'IC_j', meaning: '中间消耗', unit: '流量' }],
      note: 'SNA 2008（2.138）与 BEA Handbook ch.2。重复计算警告：Σ 总产出 − GDP = Σ 中间消耗。' },
    { type: 'equation', kind: 'identity', title: 'E3 收入法', lines: ['GDI ≡ W + (Tp − Sub) + NOS + CFC ≡ W + (Tp − Sub) + GOS', 'GOS ≡ NOS + CFC', '统计误差 SD ≡ GDP − GDI'], symbols: [
      { sym: 'W', meaning: '雇员报酬（工资薪金 + 雇主缴纳的养老、保险与社保）', unit: '流量' }, { sym: 'Tp − Sub', meaning: '生产和进口税减补贴（不含所得税）', unit: '流量' }, { sym: 'NOS', meaning: '营业盈余净额（扣除折旧，未扣除利息租金等财产收入支出）', unit: '流量' }, { sym: 'CFC', meaning: '固定资本消耗（NIPA 经济折旧）', unit: '流量' }],
      note: '来源：BEA NIPA Handbook ch.2。BEA 的 GDP 以支出侧为准。' },
    { type: 'equation', kind: 'identity', title: 'E4 三法相等', lines: ['Y(生产) ≡ Y(支出) ≡ GDI(收入)  （概念上）', 'Y − GDI = SD ≠ 0  （统计上）'], note: '这是「概念恒等、统计近似」。数据源不同，季度与早期估计的差更大，也会被修订。' },
    { type: 'derivation', title: '为什么生产法等于支出法：沿着价值链走一遍', assumptions: ['示意 W1；无产品税与补贴；无进口与政府'],
      steps: [
        { expr: 'VA₁ = 30 − 0 = 30;  VA₂ = 70 − 30 = 40;  VA₃ = 150 − 70 = 80', why: '每个环节的增加值 = 产出 − 买进的中间品' },
        { expr: 'ΣVA = 30 + 40 + 80 = 150', why: '中间品在链上「被减去又被加入」互相抵消，只剩最终品价值。' },
        { expr: 'Σ产出 − Σ中间投入 = 250 − 100 = 150', why: '同一结论的另一种写法（E2）。' },
        { expr: '面包 150 = 住户买走 130 + 仓库 20', why: '生产出来的最终品只有两个去处。' },
        { expr: 'C + ΔInv = 130 + 20 = 150 = ΣVA', why: '存货变动补上了「生产了但没卖」的部分，支出法才等于生产法。' },
        { expr: 'W + GOS = 90 + 60 = 150', why: '收入法：增加值全部变成某人的收入（示意数字）。' }],
      result: '若漏掉未售出的 20，支出法只有 130；若把 Σ产出 250 当 GDP，则高估 100。' },
    { type: 'table', title: '收入法与支出法各项的概念', head: ['概念', 'English', '定义', '提示'],
      rows: [
        ['个人消费 (C6)', 'Consumption', '住户及为住户服务的非营利机构购买的商品与服务', '定义；含对进口品的购买'],
        ['总投资 (C7)', 'Gross investment', '对生产出来的资产的购买：私人固定投资 + 存货变动 + 政府固定投资（本课口径见 E1 后说明：政府投资并入 G，I 只含私人投资）', '不含买股票债券'],
        ['存货投资 (C8)', 'Change in private inventories', '私人企业存货实物量变动，按当期平均价格估值；可为负', '生产与最终销售的桥梁'],
        ['政府消费与总投资 (C9)', 'Gov. consumption & gross investment', '一般政府为提供商品服务的支出 + 固定资产投资', '本课口径：不含转移与利息'],
        ['出口、进口、净出口 (C10)', 'X, M, NX', '居民向非居民出售/转让的商品服务；进口反之', 'NX = X − M'],
        ['国内总收入 (C11)', 'GDI', 'W + (Tp−Sub) + NOS + CFC', '收入侧的 GDP'],
        ['雇员报酬 (C12)', 'W', '工资薪金 + 雇主缴纳的养老、保险与社保', ''],
        ['生产和进口税 (C13)', 'Tp', '消费税、关税、销售税、财产税等，不含所得税；补贴为负的 Tp', ''],
        ['营业盈余净额 (C14)', 'NOS', '类利润指标：扣除折旧但未扣除利息、租金等财产收入支出前', 'NOS + CFC = GOS'],
        ['固定资本消耗 (C15)', 'CFC', 'NIPA 的经济折旧（物理损耗、正常过时、意外损坏；不含灾难性损失）', ''],
        ['统计误差 (C16)', 'Statistical discrepancy', 'GDP − GDI（BEA 约定）', '测量量，不是经济量']
      ] },
    FIG_DOT,
    { type: 'details', summary: '展开：这张图的限制与口径', blocks: [{ type: 'text', paragraphs: ['BEA 会做年度更新与后续修订，再查数字会变。GNP 与 GDI 是不同概念口径的量，不应与 GDP 相减后全部解读为「误差」：GNP − GDP 是净对外收入支付，GDP − GDI 才是统计误差。GNP − GDP 的符号随年份而变（2022 年为 +154.8，2023 年为 +66.5，2024 年为 −35.9，十亿美元），不是固定为负。'] }] },
    { type: 'callout', tone: 'identity', title: '读这张图的方式', paragraphs: ['GDP − GDI = 84.676，约占 GDP 的 0.29%。BEA 把它称为统计误差，认为支出侧数据一般更可靠。这并不意味着 GDI「错了」，也不意味着有 84.7bn 的「未知收入」：它是两套数据源对同一个概念量的测量之差。'] },
    FIG_EXP,
    { type: 'details', summary: '展开：支出构成图的限制', blocks: [{ type: 'text', paragraphs: ['年值是 FRED 季度年率（SAAR）四个季度的平均，由本课作者自行计算，不是直接读自 BEA 年度表（未核对 BEA 年表）。其余来源：FRED 季度 EXPGS、IMPGS、FPI、CBI（BEA）。数据会被修订；名义量不能用来比较跨年增长（01.3）。'] }] },
    { type: 'details', summary: '展开：存货变动如何同时是「核算平衡项」与「行为变量」（机制 M5）', blocks: [
      { type: 'text', paragraphs: ['事后账里，ΔInv 是平衡项：生产了没卖掉的，就是存货增加。事前，它是行为变量：企业有目标库存-销售比。'] },
      { type: 'table', head: ['步骤', '内容', '性质'],
        rows: [['1', '需求低于预期 → 非意愿存货积累（ΔInv ↑）→ GDP 在计算上被存货「撑住」', '核算 + 行为'], ['2', '企业随后削减生产 → Y ↓ → 收入 ↓ → 消费 ↓ → 销售更弱（反馈）', '行为（02.1）'], ['3', '反向：需求超预期 → 存货下降（ΔInv<0）→ 补库存 → 生产 ↑', '行为'], ['4', 'ΔInv 事后是平衡项，事前是行为变量', '区分']] } ] },
    FIG_CBI,
    { type: 'details', summary: '展开：存货变动图的限制', blocks: [{ type: 'text', paragraphs: ['BEA NIPA Handbook ch.7 称存货变动是 GDP 波动最大的分项之一。BEA 按平均价格估值并剔除持有利得（IVA）；单季数字会被修订。四个季度是选取的，用来展示正负与量级，不构成时间序列分析。'] }] },
    { type: 'callout', tone: 'counter', title: '边界', paragraphs: ['三法相等是概念上的。真实季度数据里统计误差更大，早期估计会被修订；存货按平均价格估值并剔除持有利得（IVA），所以「存货利润」不进 GDP。'] }
  ]
};

const PLANT = {
  type: 'diagram', title: '居民口径：外资工厂的产出，谁的 GDP、谁的 GNP？（示意）', w: 760, h: 360,
  question: '一家外资工厂在本国产出 100，其中 60 是本国工人的工资、40 汇回国外股东。它给本国 GDP 和 GNP 各加多少？',
  nodes: [
    { id: 'plant', x: 110, y: 180, w: 150, label: '外资工厂\n(境内生产)', sub: '增加值 100', kind: 'actor', info: { what: '位于本国境内的外资工厂。产出在哪里生产，就计入哪里的 GDP。', formula: '增加值 = 工资 + 利润（无税、无折旧的示意）', example: 'BEA Handbook ch.2 以日本车企在美国设厂为例（概念相同）。' } },
    { id: 'GDP', x: 400, y: 60, w: 150, label: '本国 GDP', sub: 'GDP 贡献 100', kind: 'outcome', info: { what: '地域口径：境内的生产全部计入，不问所有者是谁。', formula: 'GDP 贡献 = 增加值', assumption: '此示意只含这一家工厂。' } },
    { id: 'wk', x: 400, y: 180, w: 150, label: '本国工人\n(居民)', sub: '工资 60', kind: 'actor', info: { what: '工人是本国居民，工资是本国居民的初次收入。', formula: '雇员报酬 = 增加值 × 工资份额' } },
    { id: 'own', x: 400, y: 300, w: 150, label: '外国股东\n(非居民)', sub: '汇出 40', kind: 'actor', info: { what: '工厂所有者是非居民；利润汇出是付给国外的初次收入。', formula: '汇出利润 = 增加值 − 工资', counter: '若利润再投资于本国，在核算上仍先记为汇给所有者，再作为其对本国的投资（金融账户，06.1）。' } },
    { id: 'GNP', x: 650, y: 120, w: 150, label: '本国 GNP\n(居民口径)', sub: 'GNP 贡献 60', kind: 'outcome', info: { what: '居民口径：只计本国居民劳动与资本所得。', formula: 'GNP = GDP + 来自国外的收入 − 付给国外的收入', horizon: '同期', example: '美国 2024：GNP 比 GDP 低 35.9bn（净对外收入支付，FRED，十亿美元）。' } }
  ],
  edges: [
    { id: 'p2g', from: 'plant', to: 'GDP', kind: 'identity', label: '计入 100', info: { what: '工厂产出按地域全额计入 GDP。', pitfall: '以为「外资企业的产出不算本国 GDP」。' } },
    { id: 'p2w', from: 'plant', to: 'wk', kind: 'money', label: '工资 60', info: { what: '支付给本国居民的雇员报酬。', sign: '工资份额越高，GNP 与 GDP 越接近。' } },
    { id: 'p2o', from: 'plant', to: 'own', kind: 'money', label: '利润汇出 40', info: { what: '付给非居民的财产/初次收入。', formula: '= 增加值 − 工资', sign: '汇出越多，GNP 越低于 GDP。' } },
    { id: 'w2n', from: 'wk', to: 'GNP', kind: 'identity', label: '居民收入 60', info: { what: '本国居民获得的这部分计入 GNP。', formula: '居民收入 = 工资' } },
    { id: 'g2n', from: 'GDP', to: 'GNP', kind: 'identity', label: '− 汇出 40', info: { what: 'GDP 转成居民口径：减去付给国外的初次收入。', formula: 'GNP − GDP = −净对外收入支付', counter: '一国如果在国外有大量投资，则净初次收入为正，GNP > GDP。' } }
  ],
  controls: [
    { id: 'va', label: '工厂增加值', min: 40, max: 160, step: 10, value: 100 },
    { id: 'ws', label: '工资份额（留在本国）', min: 0, max: 100, step: 5, value: 60, unit: '%' }
  ],
  compute: v => {
    const w = v.va * v.ws / 100, p = v.va - w;
    return {
      readouts: [{ label: 'GDP 贡献', value: v.va, digits: 0 }, { label: 'GNP 贡献', value: w, digits: 0 }, { label: 'GNP − GDP', value: -p, digits: 0, tone: p > 0 ? 'warn' : 'good' }],
      nodes: { plant: { sub: `增加值 ${v.va}` }, GDP: { sub: `GDP 贡献 ${v.va}` }, wk: { sub: `工资 ${fx(w, 0)}` }, own: { sub: `汇出 ${fx(p, 0)}` }, GNP: { sub: `GNP 贡献 ${fx(w, 0)}` } },
      edges: { p2g: { width: 1.5 + v.va / 25, label: `计入 ${v.va}` }, p2w: { width: 1.5 + w / 25, label: `工资 ${fx(w, 0)}` }, p2o: { width: 1.5 + p / 25, label: `利润汇出 ${fx(p, 0)}` }, w2n: { width: 1.5 + w / 25, label: `居民收入 ${fx(w, 0)}` }, g2n: { width: 1.5 + p / 25, label: `− 汇出 ${fx(p, 0)}` } },
      message: `GDP +${v.va}，GNP +${fx(w, 0)}，两者相差 −${fx(p, 0)}（示意；对应测验第 6 题：100、60、40）。`
    };
  }
};

const SEC_RESIDENT = {
  id: 'resident', title: '地域 vs 居民：GDP → GNI → 国民储蓄', lead: 'GDP 问「在哪里生产」，GNI 问「谁拥有、谁赚得」。两者相差净对外初次收入。再从 GNI 里减去消费，就是国民储蓄——这是后面部门余额恒等式的起点。',
  blocks: [
    { type: 'text', paragraphs: ['居民 (resident) 指经济利益中心位于本国、且居住或预期居住 1 年以上的个人、政府、企业、非营利机构等（BEA 对海外公民另有规定）。外资工厂的工人若是本国居民，其工资是本国居民收入；外国股东是非居民，其利润汇出是对外支付。'] },
    PLANT,
    { type: 'equation', kind: 'identity', title: 'E5 居民口径', lines: ['SNA：GNI ≡ GDP + 来自国外的初次收入 − 付给国外的初次收入', 'GNP ≡ GDP − 净对外收入支付（BEA，产品侧）', 'NDP ≡ GDP − CFC；NNP ≡ GNP − CFC', 'BEA：GNI ≡ GNP − 统计误差'], note: 'BEA 用 GNP 指产品侧、GNI 指收入侧；SNA 只用 GNI（收入概念，不是增加值）。SNA 2008 的 GNI 定义见 2.143。第一行（SNA）与第四行（BEA）只在统计误差 = 0 时给出同一个数；本课的示意数字取统计误差 = 0。' },
    { type: 'equation', kind: 'identity', title: 'E6 国民储蓄', lines: ['S_nat ≡ GNI + NCT − C − G'], symbols: [
      { sym: 'NCT', meaning: '净经常转移（来自国外）；本课示意取 0', unit: '流量' }, { sym: 'C', meaning: '住户最终消费', unit: '流量' }, { sym: 'G', meaning: '政府购买（含政府固定投资，见 E1 后的口径约定）', unit: '流量' }],
      note: '推导：全国可支配收入 = GNI + NCT；国民总储蓄 = 可支配收入 − 最终消费（住户 + 政府）；按本课口径，政府投资已并入 G。' },
    { type: 'table', title: 'W2：全经济 GDP → GNI → 国民储蓄（示意，单位：虚构货币/年，名义，总口径）', head: ['步骤', '计算', '结果'],
      rows: [
        ['支出法 GDP', 'C 600 + I_fixed 180 + ΔInv 20 + G 200 + (X 150 − M 110)', thou(w2.gdpE)],
        ['收入法 GDI', 'W 560 + (Tp−Sub) 80 + GOS 400（含 CFC 100，NOS 300）', thou(w2.gdi) + '（统计误差示意取 0）'],
        ['净初次收入', '来自国外 30 − 付给国外 50', '−20'],
        ['GNI', GDP_STR(), thou(w2.gni)],
        ['NDP', 'GDP − CFC 100', thou(w2.ndp)],
        ['国民储蓄 S_nat', 'GNI − C 600 − G 200（NCT = 0）', String(w2.Snat)],
        ['总投资 I', '固定 180 + 存货 20', String(w2.I)],
        ['S_nat − I = CA', 'NX 40 + 净初次收入 −20', String(w2.Snat - w2.I) + ' = ' + w2.ca]
      ], note: '所有 W2 数字均为示意 (illustrative)。核对：支出 = 收入 = 1,040；S_nat − I = 20 = CA。' },
    { type: 'derivation', title: '推导 S_nat − I = CA 的前半（从 GNI 到储蓄）', assumptions: ['NCT = 0；统计误差 = 0；总口径'],
      steps: [
        { expr: 'GNI = Y + NFI', why: 'NFI = 来自国外的净初次收入（居民口径调整）' },
        { expr: 'S_nat = GNI − C − G = Y + NFI − C − G', why: 'E6' },
        { expr: 'Y − C − G = I + NX', why: '支出恒等式 E1 移项（I 含存货）' },
        { expr: 'S_nat = I + NX + NFI = I + CA', why: 'CA = NX + NFI（本课最小定义，NCT = 0）' }],
      result: 'S_nat − I ≡ CA。下一步把 S_nat 与 I 按部门拆开（第 5、7 节）。' },
    { type: 'table', title: '本节的核心概念', head: ['概念', 'English', '定义', '提示'],
      rows: [
        ['国民总收入 (C17)', 'GNI / GNP', '居民口径的收入/产品总量', 'BEA：GNI = GNP − 统计误差'],
        ['净国内产出 (C18)', 'NDP', 'GDP − CFC', '净口径'],
        ['居民 (C19)', 'Resident', '经济利益中心在本国，居住或预期居住 1 年以上', 'BEA 对海外公民另有规定'],
        ['初次收入 (C22)', 'Primary income', '因参与生产或拥有资产而获得的收入', '雇员报酬、财产收入、营业盈余'],
        ['经常转移 / 资本转移 (C23)', 'Current / capital transfers', '无对应物的单方面转移；资本转移改变资产所有权但与当期生产无关', 'NIPA 储蓄排除资本转移'],
        ['可支配收入 (C24)', 'Disposable income', '初次收入 + 净转移 − 经常税', '住户：个人收入 − 个人税'],
        ['储蓄 (C25)', 'Saving', '当期收入中没有用于消费等的部分', '排除资本利得、资本转移、灾害'],
        ['总储蓄 vs 净储蓄 (C26)', 'Gross vs net saving', '净储蓄 = 总储蓄 − CFC', 'S_gross − I_gross = S_net − I_net']
      ] },
    { type: 'callout', tone: 'data', title: '实证：美国 2024（FRED，BEA，十亿美元，名义）', paragraphs: ['GNP 29,345.076，GDP 29,380.991，GNP − GDP = −35.915：净对外收入支付约 35.9bn（BEA 公式：GNP = GDP − 净对外收入支付）。本页不给出 2024 年 GNI 的官方值；BEA 的 GNI = GNP − 统计误差，需要读者自行计算。其他经济体 GDP 与 GNI 的差距可以大得多，本课没有取数，不举具体数字。'] },
    { type: 'callout', tone: 'counter', title: '反例与边界', paragraphs: ['总储蓄与净储蓄不能混用：若 S 是总口径而 I 是净口径，S − I = CA 就差一个 CFC。储蓄 ≠ 净财富变化：NIPA 储蓄不含资本利得，S − I ≠ ΔW（01.2）。GDP 大于 GNI 的国家，GDP 会高估「本国居民可支配的资源」。'] }
  ]
};
function GDP_STR() { return 'GDP 1,040 + 净初次收入 (−20)'; }

const HH_ACCOUNT = {
  type: 'diagram', title: '住户账户：从初次收入到净借出（示意 W2）', w: 800, h: 400,
  question: '工资、股息、转移、税收和消费各变一点，住户的储蓄与净借出怎么变？储蓄为正是否就等于净借出为正？',
  caption: '读法：左边三项收入先汇成税前总收入；税在这里就被扣走，剩下的才是可支配收入 DI。DI 用于消费，没消费的是储蓄；储蓄再扣住宅投资，才是净借出。',
  nodes: [
    { id: 'W', x: 90, y: 60, w: 130, label: '雇员报酬 W', sub: '560', kind: 'var', info: { what: '住户来自生产的工资薪金与雇主缴纳的社保等。', formula: 'W', example: '示意 W2：560。' } },
    { id: 'D', x: 90, y: 170, w: 130, label: '股息与利息', sub: '200', kind: 'var', info: { what: '住户从企业收到的分配性财产收入（本例 200，来自非金融企业）。', formula: '财产收入', example: '示意 W2：200。' } },
    { id: 'T', x: 90, y: 280, w: 130, label: '政府转移', sub: '60', kind: 'policy', info: { what: '失业金、社保等转移支付：住户收入，但不是 G。', formula: 'TR', counter: '转移不是对当期生产的购买，不进 GDP。' } },
    { id: 'GR', x: 285, y: 170, w: 140, label: '税前总收入', sub: '820', kind: 'var', info: { what: '工资、股息利息、转移三项之和，还没扣税。', formula: '税前总收入 = W + 股息利息 + TR = 560 + 200 + 60', example: '示意 W2：820。' } },
    { id: 'tax', x: 285, y: 330, w: 140, label: '所得税', sub: '120', kind: 'policy', info: { what: '住户向政府缴纳的经常税：在形成可支配收入之前就被扣走，成为政府收入。', formula: 'T_h', sign: '税 ↑ → 可支配收入 ↓ → 储蓄 ↓（消费不变时）。', pitfall: '税不是消费，也不是从可支配收入里再扣一次：DI 已经是税后的数。' } },
    { id: 'DI', x: 465, y: 170, w: 140, label: '可支配收入\nDI', sub: '700', kind: 'outcome', info: { what: '税前总收入减经常税：住户可用于消费或储蓄的收入。', formula: 'DI = W + 股息 + TR − 税 = 820 − 120', horizon: '同期' } },
    { id: 'C', x: 650, y: 60, w: 130, label: '消费 C', sub: '600', kind: 'actor', info: { what: '住户最终消费支出。', formula: 'C', counter: '此处 C 是给定的数；消费函数（行为方程）在 02.1。' } },
    { id: 'S', x: 650, y: 180, w: 130, label: '储蓄 S', sub: '100', kind: 'stock', info: { what: '可支配收入中没有被消费的部分（不含资本利得）。', formula: 'S = DI − C' } },
    { id: 'I', x: 725, y: 290, w: 110, label: '住宅投资 I', sub: '60', kind: 'actor', info: { what: '住户购买新建住宅（私人固定投资的一部分）。', formula: 'I_h', pitfall: '买二手房不是投资（只是所有权转移）；买债券也不是。' } },
    { id: 'NL', x: 545, y: 340, w: 160, label: '净借出 NL', sub: '+40', kind: 'outcome', info: { what: '储蓄减投资：正 = 有剩余资源借给别人（购买金融资产净额），负 = 净借入。', formula: 'NL = S − I', example: '示意 W2：+40，对应金融账户里「净获得金融资产 40」。' } }
  ],
  edges: [
    { id: 'wd', from: 'W', to: 'GR', kind: 'money', label: '', info: { what: '工资进入税前总收入。', sign: '+' } },
    { id: 'dd', from: 'D', to: 'GR', kind: 'money', label: '', info: { what: '股息利息进入税前总收入。', sign: '+' } },
    { id: 'td', from: 'T', to: 'GR', kind: 'policy', label: '', info: { what: '政府转移进入税前总收入。', sign: '+', counter: '它同时是政府储蓄的减项（政府净借出 = T − TR − G）。' } },
    { id: 'gt', from: 'GR', to: 'tax', kind: 'policy', label: '', info: { what: '所得税从税前总收入中先扣走，流向政府。', sign: '−', pitfall: '先扣税、后得 DI：不要把税画成从 DI 里再付出去。' } },
    { id: 'gd', from: 'GR', to: 'DI', kind: 'money', label: '', info: { what: '税前总收入扣税之后的余额，就是可支配收入。', formula: 'DI = 税前总收入 − 税', sign: '+' } },
    { id: 'dc', from: 'DI', to: 'C', kind: 'money', label: '', info: { what: '可支配收入中用于消费的部分。', sign: '+C' } },
    { id: 'ds', from: 'DI', to: 'S', kind: 'identity', label: '', info: { what: '没被消费的就是储蓄：DI − C。', formula: 'S = DI − C', horizon: '同期' } },
    { id: 'si', from: 'S', to: 'I', kind: 'identity', label: '', info: { what: '储蓄中被住宅投资占用的部分。', sign: '−（对 NL）', assumption: '本例投资只有住宅；这是核算上的占用，不是「钱从储蓄账户转出」。' } },
    { id: 'snl', from: 'S', to: 'NL', kind: 'identity', label: '', info: { what: '剩余的储蓄就是对别的部门的净借出。', formula: 'NL = S − I', counter: 'S 为正而 NL 为负也可以：若 I > S（例如购房大于储蓄），则净借入。' } }
  ],
  controls: [
    { id: 'w', label: '雇员报酬 W', min: 400, max: 700, step: 10, value: 560 },
    { id: 'd', label: '股息与利息', min: 100, max: 300, step: 10, value: 200 },
    { id: 'tr', label: '政府转移', min: 0, max: 150, step: 10, value: 60 },
    { id: 'tx', label: '所得税', min: 50, max: 250, step: 10, value: 120 },
    { id: 'c', label: '消费 C', min: 400, max: 800, step: 10, value: 600 },
    { id: 'ih', label: '住宅投资', min: 0, max: 150, step: 10, value: 60 }
  ],
  compute: v => {
    const gr = v.w + v.d + v.tr, di = gr - v.tx, s_ = di - v.c, nl = s_ - v.ih;
    return {
      readouts: [{ label: '税前总收入', value: gr, digits: 0 }, { label: '可支配收入 DI', value: di, digits: 0 }, { label: '储蓄 S', value: s_, digits: 0, tone: s_ < 0 ? 'bad' : '' }, { label: '净借出 NL', value: nl, digits: 0, tone: nl < 0 ? 'warn' : 'good' }],
      nodes: { W: { sub: `${v.w}` }, D: { sub: `${v.d}` }, T: { sub: `${v.tr}` }, GR: { sub: `${gr}` }, tax: { sub: `${v.tx}` }, DI: { sub: `${di}` }, C: { sub: `${v.c}` }, S: { sub: `${s_}`, tone: s_ < 0 ? 'bad' : '' }, I: { sub: `${v.ih}` }, NL: { sub: sg(nl), tone: nl < 0 ? 'warn' : 'good' } },
      edges: { wd: { width: 1.5 + v.w / 90, label: `${v.w}` }, dd: { width: 1.5 + v.d / 90, label: `${v.d}` }, td: { width: 1.5 + v.tr / 90, label: `${v.tr}` }, gt: { width: 1.5 + v.tx / 90, label: `税 ${v.tx}` }, gd: { width: 1.5 + di / 90, label: `${di}` }, dc: { width: 1.5 + v.c / 90, label: `C ${v.c}` }, ds: { width: 1.5 + Math.abs(s_) / 40, label: `${s_}` }, si: { width: 1.5 + v.ih / 40, label: `I ${v.ih}` }, snl: { width: 1.5 + Math.abs(nl) / 40, label: sg(nl) } },
      message: nl >= 0 ? `住户净借出 ${nl}：购买金融资产的净额（存款、债券、基金）。` : `住户净借入 ${-nl}：投资大于储蓄，须向其他部门借入。`
    };
  }
};

const W2_TABLE = {
  type: 'table', title: 'W2 部门账户（示意，名义、总口径；单位：虚构货币/年）', head: ['', '住户', '非金融企业', '政府', '国外', '合计（国内三部门；NL 与金融账户行含国外）'],
  rows: [
    ['收入来源', 'W 560；股息利息 200；政府转移 60（= 820）', 'GOS 400；国外财产收入 30（= 430）', '生产税净额 80；企业所得税 30；住户所得税 120（= 230）', '向本国出售进口品 110；来自本国的财产收入 50（= 160）', ''],
    ['支付', '所得税 120', '股息利息 200 给住户；对国外 50；企业所得税 30（= 280）', '转移 60', '购买本国出口品 150；付给本国的财产收入 30（= 180）', ''],
    ['可支配收入', '560+200+60−120 = 700', '400+30−200−50−30 = 150（含 CFC 100，留存净利 50）', '80+30+120−60 = 170', '收入 160 − 支付 180 = −20（= 国外储蓄 = −CA）', '国内三部门 700+150+170 = 1,020 = GNI（国外 −20 单列，不在此合计）'],
    ['最终消费', 'C = 600', '0', 'G = 200', '', ''],
    ['总储蓄 S', '100', '150', '−30', '', '220'],
    ['总投资 I', '住宅 60', '固定 120 + 存货 20 = 140', '0（G 已含政府投资，简化）', '', '200'],
    ['NL = S − I', '+40', '+10', '−30', '−20', '0'],
    ['金融账户', '净获得金融资产 40', '净获得 10', '净发行债务 30', '对本国净负债 20（本国净获得外国资产 20）', '借出 50 = 借入 50']
  ], note: '金融企业只做通道（NL = 0，不单列数字）；NCT = 0，资本转移 = 0。核对：S 之和 100+150−30 = 220 = GNI − C − G；国内三部门 DI 之和 700+150+170 = 1,020 = GNI（国外一列的 −20 是它的收支差额，单列）；NL 之和 40+10−30−20 = 0；CA = 20 = S − I。国外一列从国外的角度记：它向我们卖进口品、收财产收入（收入 110+50 = 160），买我们的出口品、付财产收入（支付 150+30 = 180），差额 −20 就是国外净借入 20 = −CA。' };

const SECT_ACCT = {
  type: 'diagram', title: '另外四个部门的账户：企业、政府、金融企业、国外（示意 W2）', w: 800, h: 420,
  question: '企业投资 140 为什么净借出反而是 +10？政府为什么是 −30？金融企业为什么 NL = 0？国外的 −20 从哪来？',
  caption: '用上方按钮切换部门。每个部门都是同一条链：收入 → 扣除 → 可支配收入 → 储蓄 → 投资 → 净借出（金融企业与国外是它们各自的资产负债或收支两面）。数字全是示意 W2，与上面的部门账户表一一对应。',
  layers: [
    { id: 'f', label: '非金融企业', hint: '企业：收入 430，付出股息 200、对外 50、税 30，剩 150；储蓄 150 比投资 140 多，所以净借出 +10。' },
    { id: 'g', label: '一般政府', hint: '政府：收入 230，转移 60，剩 170；购买 200 大于 170，储蓄 −30，净借入 30。' },
    { id: 'b', label: '金融企业', hint: '金融企业：新增负债 90 = 新增资产 90，NL 0。它是通道，不是借出者。' },
    { id: 'r', label: '国外', hint: '国外：收入 160，支付 180，差 −20 = 国外净借入 = 本国 CA 的镜像。' }
  ],
  nodes: [
    N('f', 'gos', 90, 60, 140, 'GOS 营业盈余', '400', 'var', '企业经营获得的营业盈余，含折旧 CFC 100（NOS 300）。', { formula: 'GOS = NOS + CFC' }),
    N('f', 'rin', 90, 190, 140, '来自国外的财产收入', '30', 'var', '企业从国外收到的财产收入。', { example: '示意 W2：30。' }),
    N('f', 'prim', 290, 120, 130, '分配前收入合计', '430', 'var', 'GOS 与国外财产收入之和，还没付出股息、对外收入和税。', { formula: '400 + 30' }),
    N('f', 'div', 125, 300, 150, '股息利息付给住户', '−200', 'var', '企业向住户分配的财产收入，是住户的收入。', { formula: '200（住户账户里的「股息与利息」）' }),
    N('f', 'rout', 295, 300, 150, '财产收入付给国外', '−50', 'var', '付给国外的财产收入，如汇出利润。', { sign: '减少 GNI。' }),
    N('f', 'ctax', 465, 300, 150, '公司所得税付给政府', '−30', 'policy', '企业缴纳的所得税，是政府收入。', { counter: '不是 Tp：Tp 不含所得税。' }),
    N('f', 'di', 470, 120, 130, '可支配收入 DI', '150', 'outcome', '付完股息、对外收入和税之后留在企业的收入；企业不消费，所以全是储蓄。', { formula: 'DI = 430 − 200 − 50 − 30 = 150' }),
    N('f', 's', 650, 120, 130, '总储蓄 S', '150（含 CFC 100）', 'stock', '企业储蓄 = 留存净利 50 + 折旧 CFC 100。', { pitfall: '比较储蓄率时要同口径：总储蓄含折旧，净储蓄不含。' }),
    N('f', 'i', 715, 260, 120, '投资 I', '140', 'actor', '固定资本形成 120 + 存货变动 20（本课 I 的私人部分，含存货）。', { counter: '企业投资为正，并不等于净借入。' }),
    N('f', 'nl', 560, 380, 170, '净借出 NL', '+10', 'outcome', '储蓄 150 − 投资 140：企业内部储蓄足够自己投资，还有 10 借给别人。', { formula: 'NL = S − I', example: '它为 140 的投资怎样融资，见循环流一节的「企业怎样为投资融资」图。' }),
    E('f', 'e1', 'gos', 'prim', 'money', '400', '营业盈余汇入收入合计。'),
    E('f', 'e2', 'rin', 'prim', 'money', '30', '国外财产收入汇入收入合计。'),
    E('f', 'e3', 'prim', 'div', 'money', '200', '一部分收入以股息利息付给住户。'),
    E('f', 'e4', 'prim', 'rout', 'money', '50', '一部分收入付给国外。'),
    E('f', 'e5', 'prim', 'ctax', 'policy', '30', '一部分收入以所得税付给政府。'),
    E('f', 'e6', 'prim', 'di', 'identity', '150', '收入合计减去三项付出，得可支配收入。', { formula: '430 − 280 = 150' }),
    E('f', 'e7', 'di', 's', 'identity', '150', '企业没有最终消费，所以可支配收入全部是储蓄。', { formula: 'S = DI − 0' }),
    E('f', 'e8', 's', 'i', 'identity', '用去 140', '储蓄中被企业自己的投资占用的部分。', { assumption: '核算上的占用，不是钱从储蓄账户转出。' }),
    E('f', 'e9', 's', 'nl', 'identity', '剩 +10', '剩下的储蓄是对别的部门的净借出。', { formula: 'NL = S − I = 150 − 140' }),

    N('g', 'tp', 100, 60, 150, '生产税净额 Tp−Sub', '80', 'policy', '企业代缴的生产和进口税减补贴，是政府收入。', { counter: '不含所得税。' }),
    N('g', 'ht', 100, 170, 150, '住户所得税', '120', 'policy', '住户缴纳的所得税。', { example: '住户账户里的「所得税」。' }),
    N('g', 'ct', 100, 280, 150, '企业所得税', '30', 'policy', '企业缴纳的所得税。', { example: '企业账户里的「公司所得税」。' }),
    N('g', 'rev', 290, 170, 130, '经常收入合计', '230', 'var', '三项政府收入之和（本例简化，T）。', { formula: 'T = 80 + 120 + 30' }),
    N('g', 'tr', 290, 320, 130, '转移支付', '−60', 'policy', '政府对住户的转移。', { counter: '不是 G，不进 GDP。' }),
    N('g', 'di', 470, 170, 130, '净收入 DI', '170', 'outcome', '收入减转移，是政府可用来购买的收入。', { formula: '230 − 60 = 170' }),
    N('g', 'gg', 660, 70, 130, '政府购买 G', '200', 'actor', '政府消费加政府固定投资（本课口径：政府投资并入 G，I_g = 0）。', { pitfall: '转移与利息不在 G 里。' }),
    N('g', 's', 660, 200, 130, '储蓄 S = DI − G', '−30', 'stock', '净收入小于购买，储蓄为负。', { formula: 'S_g = T − TR − G = 230 − 60 − 200' }),
    N('g', 'nl', 540, 335, 170, '净借出 NL', '−30', 'outcome', '政府净借入 30（赤字）。', { formula: 'NL_G = S_g − I_g = −30 − 0' }),
    N('g', 'debt', 735, 335, 110, '净发债', '+30', 'stock', '赤字的另一面：政府新增的金融负债 30（W2 中由银行持有）。', { formula: 'ΔL_G = −NL_G = 30', example: '谁来买这 30，见部门余额一节的「赤字分叉」图。' }),
    E('g', 'e1', 'tp', 'rev', 'policy', '80', '生产税净额汇入政府收入。'),
    E('g', 'e2', 'ht', 'rev', 'policy', '120', '住户所得税汇入政府收入。'),
    E('g', 'e3', 'ct', 'rev', 'policy', '30', '企业所得税汇入政府收入。'),
    E('g', 'e4', 'rev', 'tr', 'policy', '转移 60', '一部分收入以转移支付付给住户。'),
    E('g', 'e5', 'rev', 'di', 'identity', '170', '收入减转移，得政府净收入。', { formula: '230 − 60' }),
    E('g', 'e6', 'di', 'gg', 'money', 'G 200', '政府用净收入购买商品服务并投资。'),
    E('g', 'e7', 'di', 's', 'identity', '−30', '净收入减去购买，得储蓄。', { formula: 'S_g = 170 − 200' }),
    E('g', 'e8', 's', 'nl', 'identity', '−30', '政府没有（单列的）投资，储蓄就是净借出。', { formula: 'NL_G = S_g − I_g' }),
    E('g', 'e9', 'nl', 'debt', 'identity', '', '净借入必须以新增负债的形式出现。', { formula: 'NL = ΔFA − ΔL；ΔL = 30' }),

    N('b', 'dh', 90, 100, 140, '住户存款', '+30', 'var', '住户把一部分净借出存入银行（另 10 买了企业新股，见循环流）。', { how: '在银行的资产负债表上属于负债方。' }),
    N('b', 'df', 90, 270, 140, '企业存款', '+60', 'var', '企业持有的存款：银行对企业的负债。', { how: '在银行的资产负债表上属于负债方。' }),
    N('b', 'L', 280, 185, 130, '新增负债合计', '+90', 'var', '存款 30 + 60。', { formula: 'ΔL = 90' }),
    N('b', 'A', 500, 185, 130, '新增资产合计', '+90', 'var', '贷款、证券与外国资产之和。', { formula: 'ΔFA = 90' }),
    N('b', 'loan', 715, 50, 130, '贷款给企业', '+30', 'actor', '银行对企业的贷款，是企业的负债。', { how: '在银行的资产负债表上属于资产方。' }),
    N('b', 'cb', 715, 140, 130, '持有公司债', '+10', 'actor', '银行认购企业新发行的债券。', { how: '在银行的资产负债表上属于资产方。' }),
    N('b', 'gb', 715, 230, 130, '持有政府债', '+30', 'actor', '银行持有政府新发行的债券，为赤字融资。', { how: '在银行的资产负债表上属于资产方。' }),
    N('b', 'fa', 715, 320, 130, '外国资产', '+20', 'actor', '银行对国外的借出，是国外的负债。', { how: '在银行的资产负债表上属于资产方。' }),
    N('b', 'nl', 390, 360, 200, 'NL = ΔFA − ΔL', '0（90 − 90）', 'outcome', '金融企业吸收多少负债就买多少资产，自身净借出为 0。', { counter: 'W2 简化：金融企业的增加值（利差、手续费）并入企业、不单列，所以 NL = 0；现实中金融企业 NL 不严格为 0。期限、风险转换在恒等式里看不到。' }),
    E('b', 'e1', 'dh', 'L', 'money', '30', '住户存款是银行的新增负债。'),
    E('b', 'e2', 'df', 'L', 'money', '60', '企业存款是银行的新增负债。'),
    E('b', 'e3', 'L', 'A', 'identity', '来源 = 用途', '银行新增负债与新增资产在账上同额（来源 = 用途），不表示先有负债、后有资产。', { formula: 'ΔL = ΔFA' }),
    E('b', 'e4', 'A', 'loan', 'money', '30', '贷款给企业。'),
    E('b', 'e5', 'A', 'cb', 'money', '10', '认购公司债。'),
    E('b', 'e6', 'A', 'gb', 'money', '30', '买政府债。'),
    E('b', 'e7', 'A', 'fa', 'money', '20', '对外借出。'),
    E('b', 'e8', 'L', 'nl', 'identity', 'ΔL 90', '负债增加。'),
    E('b', 'e9', 'A', 'nl', 'identity', 'ΔFA 90', '资产增加；两者相等，NL 为 0。'),

    N('r', 'm', 90, 60, 150, '向本国出售进口品', '110', 'var', '国外卖给本国的商品服务，是本国进口 M。', { formula: 'M = 110' }),
    N('r', 'pin', 90, 170, 150, '来自本国的财产收入', '50', 'var', '本国企业付给国外的财产收入（汇出利润等）。', { formula: '= 本国「付给国外 50」' }),
    N('r', 'rec', 330, 115, 140, '国外收入合计', '160', 'var', '国外从本国得到的经常收入。', { formula: '110 + 50' }),
    N('r', 'x', 90, 290, 150, '购买本国出口品', '150', 'var', '国外买走本国商品服务，是本国出口 X。', { formula: 'X = 150' }),
    N('r', 'pout', 90, 385, 150, '付给本国的财产收入', '30', 'var', '国外付给本国居民的财产收入。', { formula: '= 本国「来自国外 30」' }),
    N('r', 'pay', 330, 335, 140, '国外支付合计', '180', 'var', '国外对本国的经常支付。', { formula: '150 + 30' }),
    N('r', 'bal', 580, 200, 170, '国外储蓄 = NL_ROW', '−20（160 − 180）', 'outcome', '国外的收入小于支付：国外净借入 20。', { formula: 'NL_ROW = −CA = −20', counter: '国外没有本国意义上的投资，所以 NL 等于它的储蓄。' }),
    N('r', 'fin', 580, 340, 190, '金融账户', '对本国净负债 20', 'stock', '国外净借入 20 的另一面：国外对本国的净负债增加 20，即本国净获得外国资产 20。', { formula: 'ΔL_ROW − ΔFA_ROW = 20' }),
    E('r', 'e1', 'm', 'rec', 'money', '110', '进口品款项是国外的收入。'),
    E('r', 'e2', 'pin', 'rec', 'money', '50', '本国付出的财产收入是国外的收入。'),
    E('r', 'e3', 'x', 'pay', 'money', '150', '国外购买出口品是国外的支付。'),
    E('r', 'e4', 'pout', 'pay', 'money', '30', '国外付给本国的财产收入是国外的支付。'),
    E('r', 'e5', 'rec', 'bal', 'identity', '+160', '收入进入差额。'),
    E('r', 'e6', 'pay', 'bal', 'identity', '−180', '支付减少差额。'),
    E('r', 'e7', 'bal', 'fin', 'identity', '借入 20', '收入小于支付的部分必须由借入弥补。', { formula: 'NL_ROW = ΔFA − ΔL = −20' })
  ]
};

[SECT_ACCT].forEach(D => { D.edges = D.nodes.filter(x => x.from); D.nodes = D.nodes.filter(x => !x.from); });

const M2_CHAIN = {
  type: 'diagram', title: 'M2：一笔收入的旅程，从 GDP 到 S − I（示意 W2）', w: 800, h: 270,
  question: '生产出来的收入怎样一步步变成各部门的储蓄、再变成净借出？',
  caption: '每一步都是恒等式：这里还没有行为。税、转移、股息只在部门之间搬运收入，所以合计不变。',
  nodes: [
    { id: 'm1', x: 95, y: 70, w: 130, label: '1 生产创造的收入\nGDP', sub: '1,040', kind: 'outcome', info: { what: '生产创造收入，GDP 是增加值（初次收入分配给生产要素，居民初次收入合计是 GNI）：工资 560 流向住户，营业盈余 400 留在企业，生产税净额 80 流向政府。', formula: 'GDP = W + (Tp − Sub) + GOS = 560 + 80 + 400' } },
    { id: 'm2', x: 250, y: 190, w: 130, label: '2 加国外净初次收入\nGNI', sub: '1,020', kind: 'var', info: { what: '来自国外 30，付给国外 50：净 −20。', formula: 'GNI = 1,040 − 20 = 1,020' } },
    { id: 'm3', x: 405, y: 70, w: 130, label: '3 再分配\n可支配收入', sub: '住户700+企业150+政府170', kind: 'var', info: { what: '股息、税、转移在部门之间搬运收入，不改变合计。', formula: 'DI 之和 = 700 + 150 + 170 = 1,020 = GNI', example: '股息 200 从企业到住户；税 150 从住户和企业到政府；转移 60 从政府到住户。' } },
    { id: 'm4', x: 560, y: 190, w: 130, label: '4 用途\nC + G', sub: '600 + 200 = 800', kind: 'actor', info: { what: '住户消费 C 和政府购买 G 是最终消费用途。', formula: 'C + G = 800' } },
    { id: 'm5', x: 705, y: 70, w: 130, label: '5 储蓄与投资\nS − I = CA', sub: '220 − 200 = 20', kind: 'outcome', info: { what: '国民储蓄 220，总投资 200：差 20 = CA = 各部门 NL 之和（不含国外）。', formula: 'S_nat − I = 40 + 10 − 30 = 20' } }
  ],
  edges: [
    { id: 'a1', from: 'm1', to: 'm2', kind: 'identity', label: '−20', info: { what: '加上净对外初次收入（−20）。' } },
    { id: 'a2', from: 'm2', to: 'm3', kind: 'policy', label: '税·转移', info: { what: '再分配：只搬运，合计不变。' } },
    { id: 'a3', from: 'm3', to: 'm4', kind: 'money', label: '花掉 800', info: { what: '可支配收入中用于最终消费的部分。' } },
    { id: 'a4', from: 'm4', to: 'm5', kind: 'identity', label: '剩 220', info: { what: '没被花掉的就是国民储蓄；再扣总投资得 NL。', formula: 'S = 1,020 − 800' } }
  ]
};

const STOCK_FLOW = { type: 'custom', render: (w, ctx) => {
  const { h } = ctx;
  const box = h('div', 'callout note', null, w);
  h('b', null, '流量 → 存量：通向 01.2 的链接', box);
  h('p', null, '本课的 NL 是一段时间内的**流量**（S − I）。一个部门的**净财富**（存量）变动 = 净储蓄 + 净资本转移 + 重估（资本利得等）+ 其他数量变化。所以 NL 不等于净财富的增加：用储蓄买新资本品（投资）同样增加净财富，但 NL 不变；股价上涨增加净财富，S 与 NL 也都不变。', box);
  const b = h('button', null, '去 01.2：存量、资产负债表与净财富 →', box); b.type = 'button';
  b.onclick = () => { location.hash = '#/01.2'; };
} };

const SEC_SECTORS = {
  id: 'sectors', title: '五个部门：收入、用途、储蓄、投资与净借出', lead: '把全国账户拆给五个主体：住户、非金融企业、金融企业、一般政府、国外。每个部门自己做一遍「收入 → 用途 → 储蓄 → 投资 → 净借出」。',
  blocks: [
    HH_ACCOUNT,
    { type: 'text', paragraphs: [
      '净借出 (net lending, NL) 是资本账户的平衡项：储蓄加净资本转移，再减去对非金融资产（投资）的净购买。为正，说明该部门有剩余资源借给别人；为负，必须从别处借入。SNA 强调：即使这笔钱只是存在银行里，也是在向银行「借出」。',
      '上面是住户账户，拖动滑块：S 为正不等于 NL 为正，因为还要扣掉住宅投资；税在形成可支配收入之前就扣走了。下面用同样的一条链看另外四个部门，再看一笔收入从 GDP 一路走到 S − I。' ] },
    SECT_ACCT,
    M2_CHAIN,
    { type: 'equation', kind: 'identity', title: 'E7 部门净借出', lines: ['NL_i ≡ S_i + KT_i − I_i', 'i ∈ {住户, 非金融企业, 金融企业, 政府, 国外}'], symbols: [
      { sym: 'S_i', meaning: '部门总储蓄（可支配收入 − 最终消费）', unit: '流量' }, { sym: 'KT_i', meaning: '净资本转移；教学中取 0', unit: '流量' }, { sym: 'I_i', meaning: '总投资：固定资产形成 + 存货变动 + 其他非金融资产净获得', unit: '流量' }],
      note: '来源：SNA 10.28；BEA Handbook ch.2 账户 6。S 与 I 同取总值或同取净值，差值不变。' },
    { type: 'equation', kind: 'identity', title: 'E10 金融账户', lines: ['NL_i ≡ ΔFA_i − ΔL_i'], symbols: [
      { sym: 'ΔFA', meaning: '净获得金融资产', unit: '流量' }, { sym: 'ΔL', meaning: '净承担金融负债', unit: '流量' }],
      note: '原则上与 E7 的 NL 相等（SNA 2.113，10.29）。实际中两种测量并不相同（测量差异），所以真实数据里有残差，见第 8 节。' },
    W2_TABLE,
    STOCK_FLOW,
    { type: 'details', summary: '展开：W2 各部门可支配收入与储蓄是怎么算出来的', blocks: [
      { type: 'derivation', title: 'W2 逐部门', assumptions: ['示意数字；总口径；NCT = 0'],
        steps: [
          { expr: '住户 DI = 560 + 200 + 60 − 120 = 700；S = 700 − 600 = 100；NL = 100 − 60 = +40', why: '住户买新住宅 60，其余 40 净借出' },
          { expr: '企业 DI = 400 + 30 − 200 − 50 − 30 = 150；S = 150（含 CFC 100）；I = 120 + 20 = 140；NL = +10', why: '企业总储蓄 = 留存净利 50 + CFC 100' },
          { expr: '政府 DI = 80 + 30 + 120 − 60 = 170；S = 170 − 200 = −30；I = 0；NL = −30', why: '政府的 S = T − TR − G' },
          { expr: '国外 NL = −(40 + 10 − 30) = −20', why: '对本国的净负债 20：本国净借出给国外 20' }],
        result: '40 + 10 − 30 − 20 = 0。' } ] },
    { type: 'table', title: '本节的核心概念', head: ['概念', 'English', '定义', '提示'],
      rows: [
        ['制度部门 (C20)', 'Institutional sectors', 'SNA 2008：非金融企业、金融企业、一般政府、住户、为住户服务的非营利机构 (NPISH)；加上「国外」作为与非居民交易的对手', '分类'],
        ['NIPA 混合部门 (C21)', 'NIPA mixed sectoring', 'BEA 生产侧：企业、住户与机构、一般政府；收入/支出/储蓄侧：个人、政府、公司', '与本课的五部门不完全重合（NIPA 个人部门含非公司制企业）'],
        ['净借出 (C27)', 'Net lending / borrowing (NL)', '储蓄 + 净资本转移 − 投资；资本账户平衡项', '正 = 借出；负 = 借入'],
        ['金融工具交易 (C28)', 'Transactions in financial instruments', '金融账户：金融资产净获得与负债净承担，平衡项也是 NL', '原则上与资本账户的 NL 相等'],
        ['金融中介 (C30)', 'Financial intermediation', '把一个部门的盈余资金转给另一部门的赤字；自己不一定有净借出', '通道；期限、风险、规模转换恒等式里看不到'],
        ['国外部门 (C31)', 'Rest of the world', '非居民合计；NL = −本国 NL ≈ −CA（忽略资本转移）', '不是一个国家']
      ] },
    { type: 'callout', tone: 'pitfall', title: '常见误解', paragraphs: ['「企业投资为正意味着净借入」：不对，要看它同时有多少内部储蓄（W2 里企业投资 140，却因为储蓄 150 而净借出 10）。「储蓄为正就是净借出为正」：不对，要扣掉投资。「买债券是投资 I」：不对，I 是购买新生产的资本品；买债券只改变资产构成，买者的 NL 不变。若买的是新发行债券，发行人的金融负债同时增加（融资真正发生）；若在二级市场买入已发行的债券，只是和卖者换手；不计佣金时双方的 NL 与 GDP 都不变（佣金本身是增加值，由付费者的储蓄/NL 承担）。'] },
    { type: 'callout', tone: 'counter', title: '边界：不要把 NIPA 的部门当成 SNA 的部门', paragraphs: ['本课取 SNA 的住户、非金融企业、金融企业、一般政府，再加上国外；为住户服务的非营利机构（NPISH）并入住户。美国 NIPA 的部门划分（企业、住户与机构、一般政府；个人、政府、公司）与之不完全重合，所以第 8 节的「私人」「政府」净借贷是 NIPA 口径，与五部门的细分不是一一对应。'] }
  ]
};

const CIRC = {
  type: 'diagram', title: '五部门循环流：实物与要素、支出、金融资金、债权与负债、政府与国外（示意 W2 数字）', w: 800, h: 520,
  question: '一个部门的净借出，资金怎样经由银行或金融市场到达另一个部门的净借入？每一笔资金的另一面（债权与负债）是什么？',
  caption: '箭头方向 = 该项流动的方向（货币箭头指向收款方；实物箭头指向收货方）。数字是示意 W2（虚构货币/年）。视图 3 画资金流，视图 4 画同一批交易的债权与负债，方向与资金相反；视图 4 的箭头指向债权人（资产持有者）：存款债权的箭头指向存款人。本图记录的是来源与用途，不表示资金的先后或因果（例如不表示先有存款、才有贷款）。最细的线是 W2 中没有使用的通道（数值为 0）。每个方框和箭头都可点击。',
  layers: [
    { id: 'inc', label: '1 生产与收入流', hint: '生产创造初次收入：工资、股息利息、税、对外财产收入；再分配后进入各部门的可支配收入。' },
    { id: 'spend', label: '2 支出与最终需求', hint: '支出：住户 C、政府 G、国外 X 向企业购买，企业自己也买资本品与存货（I 140）；实物反向交付；进口款流向国外。' },
    { id: 'fin', label: '3 金融：资金流', hint: '资金从净借出方经银行（间接融资）或一级市场（新发行）流向借入方；二级市场只换手。最细的线 = W2 未使用。银行账上负债与资产同时增加，图不表示先后。' },
    { id: 'claim', label: '4 金融：债权与负债', hint: '同一批交易的另一面：资金流向谁，谁就欠资金给出方一项债权。资金方向与债权方向相反；每项金融资产对应另一方的负债。' },
    { id: 'gov', label: '5 政府与国外', hint: '政府收税、购买、转移；国外购买出口、出售进口、收付财产收入。CA = X − M + 净初次收入 = 150 − 110 + (30 − 50) = 20；国外 NL = −20。' }
  ],
  nodes: [
    { id: 'NFC', x: 330, y: 70, w: 160, label: '非金融企业\n(生产者)', kind: 'actor', info: { what: '做生产、雇人、投资；代为缴纳生产税。是循环流的枢纽。', formula: 'S = 150（含 CFC 100），I = 140（固定 120 + 存货 20），NL = +10', example: '示意 W2。企业既付出工资、股息，也收到住户消费与政府购买。', pitfall: '企业总储蓄含折旧 CFC；比较储蓄时注意总/净口径。' } },
    { id: 'HH', x: 90, y: 380, w: 130, label: '住户', kind: 'actor', info: { what: '提供劳动与资本，获得收入，消费并储蓄。', formula: 'DI = 700，C = 600，S = 100，住宅投资 60，NL = +40', example: '示意 W2：净借出 40，对应金融账户里净获得金融资产 40（存款 30 + 新股 10）。' } },
    { id: 'GOV', x: 600, y: 400, w: 130, label: '一般政府', kind: 'policy', info: { what: '收税、购买商品服务、发放转移；赤字时发行债务。', formula: 'T = 230（80 + 30 + 120），TR = 60，G = 200，S = T − TR − G = −30，NL = −30', example: '示意 W2：净借入 30，由银行持有政府债券。' } },
    { id: 'ROW', x: 725, y: 150, w: 110, label: '国外\n(非居民)', kind: 'actor', info: { what: '非居民合计，不是一个国家。向本国买出口品、卖进口品、收付财产收入。', formula: 'NL_ROW = −CA = −20', example: '示意 W2：国外净借入 20，用来支付本国净出口与净收入超出的部分。' } },
    { id: 'BANK', x: 330, y: 270, w: 170, label: '银行与金融企业\n(间接融资)', sub: 'ΔFA = ΔL = 90', kind: 'market', layers: ['fin', 'claim'], info: { what: '接受存款和其他负债，同时持有贷款、证券与对外资产。是资金的通道。', formula: '新增负债 90（存款 30 + 60）= 新增资产 90（贷款 30 + 公司债 10 + 政府债 30 + 外国资产 20）；NL = 0', assumption: '本图把银行与其他金融企业合并（示意总额）。', counter: '银行不只是通道：它还做期限、风险、规模转换，并创造信用（08.1）；恒等式看不到这些。' } },
    { id: 'MKT', x: 330, y: 455, w: 160, label: '一级市场\n(新证券发行)', sub: '新债 10 + 新股 10', kind: 'market', layers: ['fin'], info: { what: '新发行的债券、股票的场所：借入者把新证券直接卖给借出者，资金直达发行人，发行人的负债真正增加。', how: '直接融资指通过证券而不是贷款合同融资；认购者可以是住户，也可以是银行等机构（W2 中银行认购公司债 10），中介（如承销商）只收手续费。', example: '示意 W2：企业发新股 10（住户认购）、发公司债 10（银行认购）；政府债直接卖给住户在 W2 中为 0。', pitfall: '只有一级市场的新发行才是融资。' } },
    { id: 'SEC', x: 100, y: 485, w: 150, label: '二级市场\n(已发行证券换手)', kind: 'market', layers: ['fin'], info: { what: '买卖已经发行的证券，成交量的绝大部分在这里。', how: '资金从买者流向原持有人，证券反向流动；发行人的负债不变。', counter: '不计佣金时，双方的 NL 与 GDP 都不变；佣金与做市服务是增加值，由付费者的储蓄/NL 承担（R15）。' } },
    { id: 'CB', x: 615, y: 255, w: 110, label: '央行', kind: 'market', layers: ['fin'], info: { what: '属于金融企业部门：发行现金与准备金，买卖政府债。', how: '央行购入政府债（一级或二级），同时发行等额负债（准备金、现金，或直接购自财政部时形成的财政部存款），所以自身 NL = 0。SNA 把央行归入金融企业部门。', assumption: 'W2 为简化把央行并入「金融企业」，对政府的净购债取 0。', counter: '在 SNA 中央行属于金融企业部门；W2 里它与银行并入一格，与银行、政府之间的两条边都取 0。央行购债不改变 NL 恒等式；货币创造与准备金见 08.1，本课不论。' } },
    { id: 'CAPG', x: 85, y: 50, w: 140, label: '资本品与存货\n(企业自己买)', sub: '120 + 20', kind: 'stock', layers: ['spend'], info: { what: '企业购买资本品与存货：企业部门内部的买卖。', how: '这是 GDP 支出面的一块（I），但买者和卖者都是企业，所以在「部门 → 部门」图里只能画成企业对自己。', example: '示意 W2：固定投资 120 + 存货变动 20 = 140。' } },
    { id: 'NLR', x: 725, y: 310, w: 140, label: '国外净借入', sub: 'NL_ROW = −CA = −20', kind: 'outcome', layers: ['gov'], info: { what: '国外对本国的收支差额取负：CA = +20，国外净借入 20。', formula: 'NL_ROW = −(X − M + 净初次收入) = −20', pitfall: '它是 CA 的镜像，不是一个国家的账户。' } }
  ],
  edges: [
    { id: 'lab', from: 'HH', to: 'NFC', kind: 'real', label: '劳动·资本', layers: ['inc'], bend: -26, info: { what: '住户向企业提供劳动与资本服务（要素流）。', how: '实物/要素流与货币流方向相反：要素流向企业，工资和股息流向住户。', counter: '劳动力不是商品，这里只是核算上的「要素服务」。' } },
    { id: 'wage', from: 'NFC', to: 'HH', kind: 'money', label: 'W 560', layers: ['inc'], bend: -26, labelAt: 0.5, info: { what: '企业支付的雇员报酬（工资薪金 + 雇主缴纳的社保）。', formula: 'W = 560（示意）', sign: '生产 → 初次收入；W 属于 GDI。' } },
    { id: 'div', from: 'NFC', to: 'HH', kind: 'money', label: '股息利息 200', layers: ['inc'], bend: -62, info: { what: '企业向住户分配的财产收入（股息、利息）。', formula: '200（示意）', how: '来自营业盈余，属于再分配的初次收入。', pitfall: '股息不是 GDP 的一部分，它是 GDP 已经产生之后的分配。' } },
    { id: 'pin_in', from: 'ROW', to: 'NFC', kind: 'money', label: '财产收入 30', layers: ['inc', 'gov'], bend: 52, info: { what: '本国企业从国外收到的财产收入。', formula: '+30（示意）', sign: '增加 GNI。' } },
    { id: 'pin_out', from: 'NFC', to: 'ROW', kind: 'money', label: '财产收入 50', layers: ['inc', 'gov'], bend: 18, info: { what: '本国企业付给国外的财产收入（如汇出利润）。', formula: '−50（示意）', sign: '减少 GNI；净初次收入 = 30 − 50 = −20。' } },
    { id: 'tp', from: 'NFC', to: 'GOV', kind: 'policy', label: 'Tp−Sub 80', layers: ['inc', 'gov'], bend: -16, info: { what: '企业代缴的生产和进口税减补贴。', formula: '80（示意）', how: '计入 GDI，但不是任何生产要素的收入。', counter: '补贴为负的 Tp：补贴越多，政府收入越少。' } },
    { id: 'ctax', from: 'NFC', to: 'GOV', kind: 'policy', label: '公司税 30', layers: ['inc', 'gov'], bend: -50, info: { what: '企业向政府缴纳的所得税。', formula: '30（示意）', how: '从企业可支配收入中扣除。', pitfall: '不是 Tp：Tp 不含所得税。' } },
    { id: 'htax', from: 'HH', to: 'GOV', kind: 'policy', label: '所得税 120', layers: ['inc', 'gov'], bend: 18, info: { what: '住户缴纳的所得税。', formula: '120（示意）', how: '在形成可支配收入之前扣除，成为政府收入。' } },
    { id: 'tr', from: 'GOV', to: 'HH', kind: 'policy', label: '转移 60', layers: ['inc', 'gov'], bend: 18, info: { what: '政府对住户的转移支付（社保、失业金等）。', formula: '60（示意）', counter: '不是 G：不是对当期生产的购买，不进 GDP。', pitfall: '政府「支出」口径不同：财政支出 ≠ G。' } },

    { id: 'C', from: 'HH', to: 'NFC', kind: 'money', label: 'C 600', layers: ['spend'], bend: -20, info: { what: '住户对企业产品的消费支出。', formula: 'C = 600（示意）', sign: '+ GDP。', counter: 'C 里含进口品；进口在 M 里扣除。' } },
    { id: 'Ires', from: 'HH', to: 'NFC', kind: 'money', label: '住宅投资 60', layers: ['spend'], bend: -58, info: { what: '住户购买新建住宅，是私人固定投资。', formula: '60（示意）', pitfall: '买二手房不算：只是所有权转移。' } },
    { id: 'goods', from: 'NFC', to: 'HH', kind: 'real', label: '商品·住宅', layers: ['spend'], bend: -20, info: { what: '企业交付给住户的商品、服务和新住宅（实物流）。', how: '与 C 的货币流方向相反。' } },
    { id: 'Icap', from: 'NFC', to: 'CAPG', kind: 'money', label: 'I 140', layers: ['spend'], info: { what: '企业购买资本品（固定投资 120）并增加存货（20）。', formula: 'I_f = 120 + 20 = 140（示意）', sign: '+ GDP（支出面的 I）。', counter: '企业投资大于 0 不代表净借入：企业储蓄 150 比 140 还多。' } },
    { id: 'G', from: 'GOV', to: 'NFC', kind: 'money', label: 'G 200', layers: ['spend', 'gov'], bend: -22, info: { what: '政府对商品服务的购买与固定资产投资。', formula: 'G = 200（示意）', counter: '不含转移支付。' } },
    { id: 'gserv', from: 'NFC', to: 'GOV', kind: 'real', label: '公共品采购', layers: ['spend'], bend: -20, info: { what: '企业向政府交付的商品与服务（实物流）。', how: '图中把政府的全部购买简化为向企业采购；政府雇员的报酬（如教师工资，按成本计入 G）实际上流向住户。' } },
    { id: 'X', from: 'ROW', to: 'NFC', kind: 'money', label: 'X 150', layers: ['spend', 'gov'], bend: 14, info: { what: '国外购买本国商品服务的付款（出口）。', formula: 'X = 150（示意）', sign: '+ GDP。' } },
    { id: 'xg', from: 'NFC', to: 'ROW', kind: 'real', label: '出口品', layers: ['spend'], bend: 14, info: { what: '本国企业向国外交付的出口商品服务（实物流）。', how: '与 X 的货币流方向相反。' } },
    { id: 'M', from: 'NFC', to: 'ROW', kind: 'money', label: 'M 110', layers: ['spend', 'gov'], bend: 50, dx: 50, info: { what: '本国各部门购买进口品的付款（图中汇总到企业一侧）。', formula: 'M = 110（示意）', sign: '− GDP（因 C、I、G 里已含进口品，要扣除）。', counter: '由住户、政府、企业分别支付；此处为简化汇总。' } },
    { id: 'imp', from: 'ROW', to: 'NFC', kind: 'real', label: '进口品', layers: ['spend'], bend: 50, info: { what: '国外向本国交付的进口商品服务（实物流）。', how: '与 M 的货币流方向相反。' } },

    { id: 'hh2bank', from: 'HH', to: 'BANK', kind: 'money', label: '存款 +30', layers: ['fin'], info: { what: '住户把净借出的一部分（30）存入银行：住户的金融资产增加，银行的负债增加。', formula: 'ΔFA_H 的一部分 = 30', how: '间接融资：住户与最终借入者之间隔着一家银行。', example: '示意 W2。' } },
    { id: 'nfc2bank', from: 'NFC', to: 'BANK', kind: 'money', label: '存款 +60', layers: ['fin'], bend: 28, dx: -42, info: { what: '企业持有银行存款 60：企业的金融资产，银行的负债。', formula: 'ΔFA_F = 60', counter: '企业同时借入（贷款 30、债券 10、新股 10）和持有存款，净额是 60 − 50 = +10。' } },
    { id: 'bank2nfc', from: 'BANK', to: 'NFC', kind: 'money', label: '贷款 +30', layers: ['fin'], bend: 28, dx: 22, info: { what: '银行对企业的贷款：企业借入 30。', formula: 'ΔL_F 的一部分 = 30', how: '企业总借入 50（贷款 30 + 公司债 10 + 新股 10），总持有金融资产 60（存款），净借出 +10。', pitfall: '净借出 10 ≠ 没有借款。总额与净额不同。' } },
    { id: 'bank2gov', from: 'BANK', to: 'GOV', kind: 'money', label: '政府债 +30', layers: ['fin'], labelAt: 0.36, info: { what: '银行持有政府新发行的债券，为政府赤字 30 融资。', formula: '政府净负债 +30 = −NL_G', how: '政府净借入的数量等于它新增的金融负债。', example: '银行的新增存款（负债）与它持有的国债（资产）在账上同时增加；图只记来源与用途，不记先后。' } },
    { id: 'bank2row', from: 'BANK', to: 'ROW', kind: 'money', label: '对外借出 +20', layers: ['fin'], labelAt: 0.6, info: { what: '本国净获得外国金融资产 20；它的另一面是国外净借入 20。', formula: '= CA = 20', how: '经常账户盈余用对外净借出（金融账户）来「融资」。', counter: '国际账户的符号约定见 06.1。' } },
    { id: 'hh2mkt', from: 'HH', to: 'MKT', kind: 'money', label: '认购新股 +10', layers: ['fin'], info: { what: '住户在一级市场直接认购企业新发行的股票（直接融资）。', how: '这一笔通过证券而不是贷款合同融资，住户直接认购，资金直达发行人。', example: '示意 W2：10。' } },
    { id: 'bank2mkt', from: 'BANK', to: 'MKT', kind: 'money', label: '认购公司债 +10', layers: ['fin'], info: { what: '银行在一级市场认购企业新发行的债券。', how: '银行持有的是证券，不是贷款：同样把资金借给企业。', example: '示意 W2：10。' } },
    { id: 'mkt2nfc', from: 'MKT', to: 'NFC', kind: 'money', label: '新发行 20', layers: ['fin'], via: [[500, 455], [500, 100]], labelAt: 0.46, info: { what: '一级市场把新发行证券的款项交给企业：企业的负债增加 20。', formula: 'ΔL_F 的一部分 = 10 + 10', pitfall: '这是新发行，才是融资；二级市场的买卖不会让企业多拿一分钱。' } },
    { id: 'mkt2gov', from: 'MKT', to: 'GOV', kind: 'money', label: '直购国债 0', layers: ['fin'], labelAt: 0.3, info: { what: '住户在一级市场直接认购政府新发的债券。', how: '风险与期限由最终持有者直接承担。', assumption: 'W2 取 0：政府债全部由银行持有。', counter: '现实中很大部分国债由非银行投资者直接持有。' } },
    { id: 'mkt2sec', from: 'MKT', to: 'SEC', kind: 'identity', label: '换手', layers: ['fin'], info: { what: '新证券发行后，持有者之间的买卖在二级市场进行。', how: '二级市场的成交只在买者和原持有人之间转移资金与证券。', counter: '不改变发行人的负债，不进 GDP；佣金除外。' } },
    { id: 'bank2cb', from: 'BANK', to: 'CB', kind: 'money', label: '准备金 0', layers: ['fin'], labelAt: 0.26, info: { what: '银行在央行的准备金与现金：银行的资产，央行的负债。', assumption: 'W2 为简化取 0（央行并入金融企业）。', counter: '准备金与信用创造的关系见 08.1。' } },
    { id: 'cb2gov', from: 'CB', to: 'GOV', kind: 'money', label: '购债 0', layers: ['fin'], info: { what: '央行购入政府债（一级或二级）：央行的资产增加，同时发行等额负债，自身 NL = 0。', assumption: 'W2 取 0。', counter: '只改变谁持有政府债，不改变 NL 恒等式（私人 NL 上升或 CA 下降仍必须发生）；货币创造见 08.1，本课不论其后果。' } },

    { id: 'c_dep_h', from: 'BANK', to: 'HH', kind: 'identity', label: '存款债权 30', layers: ['claim'], info: { what: '住户存款对应的债权：银行欠住户 30（银行的负债）。', how: '资金从住户流向银行；债权方向相反，从银行指向住户。' } },
    { id: 'c_dep_f', from: 'BANK', to: 'NFC', kind: 'identity', label: '存款债权 60', layers: ['claim'], via: [[255, 170]], labelAt: 0.75, info: { what: '企业存款对应的债权：银行欠企业 60。', how: '资金从企业流向银行；债权方向相反。' } },
    { id: 'c_loan', from: 'NFC', to: 'BANK', kind: 'identity', label: '贷款债务 30', layers: ['claim'], via: [[330, 170]], info: { what: '企业对银行的贷款债务：企业欠银行 30（企业的负债）。', how: '资金从银行流向企业；债权在银行手里，债务在企业身上，方向相反。' } },
    { id: 'c_bond', from: 'NFC', to: 'BANK', kind: 'identity', label: '公司债 10', layers: ['claim'], via: [[405, 170]], dy: 38, info: { what: '企业发行的公司债：企业欠债券持有人（这里是银行）10。', how: '资金从银行经一级市场流向企业；证券（债权）反向。' } },
    { id: 'c_eq', from: 'NFC', to: 'HH', kind: 'identity', label: '新股（股权）10', layers: ['claim'], bend: 55, info: { what: '企业新发行的股票：企业对股东的股权（SNA 中股权也是发行人的金融负债）。', how: '资金从住户经一级市场流向企业；股权证书反向。', counter: '股权与债务的区别：没有固定的偿还义务，剩余收益归股东。' } },
    { id: 'c_gov', from: 'GOV', to: 'BANK', kind: 'identity', label: '政府债 30', layers: ['claim'], info: { what: '政府发行的债券：政府欠债券持有人（这里是银行）30。', formula: 'ΔL_G = 30 = −NL_G', how: '资金从银行流向政府；债权反向。' } },
    { id: 'c_row', from: 'ROW', to: 'BANK', kind: 'identity', label: '对外负债 20', layers: ['claim'], info: { what: '银行对国外的借出，对应国外欠本国银行 20。', formula: 'ΔL_ROW = 20 = −NL_ROW', how: '本国持有的外国资产，就是国外对本国的负债。' } },

    { id: 'nlr', from: 'ROW', to: 'NLR', kind: 'identity', label: 'NL_ROW = −CA', layers: ['gov'], info: { what: '国外 NL 是本国 CA 的镜像。', formula: 'NL_ROW = −(150 − 110 + 30 − 50) = −20' } }
  ],
  compute: () => ({ edges: { mkt2gov: { width: 1.2 }, bank2cb: { width: 1.2 }, cb2gov: { width: 1.2 } } })
};

const FIN_MATRIX = { type: 'table', title: '金融账户总额矩阵（示意，与 W2 的净额一致）', head: ['部门', '净获得金融资产 ΔFA', '净承担金融负债 ΔL', 'NL = ΔFA − ΔL'],
  rows: [
    ['住户', '存款 30 + 新股 10 = 40', '0', '+40'],
    ['非金融企业', '存款 60', '贷款 30 + 公司债 10 + 新股 10 = 50', '+10'],
    ['银行及其他金融企业', '贷款 30 + 公司债 10 + 政府债 30 + 外国资产 20 = 90', '存款 30 + 60 = 90', '0'],
    ['一般政府', '0', '政府债 30', '−30'],
    ['国外', '0', '对本国的负债 20', '−20'],
    ['合计', '40 + 60 + 90 = 190', '50 + 90 + 30 + 20 = 190', '0']
  ], note: '核对：每一项资产都是另一方的负债，所以 ΔFA 合计 = ΔL 合计 = 190。净借出方 40 + 10 = 50，净借入方 30 + 20 = 50。总额拆分是示意（W2 只规定净额），央行并入金融企业、对政府净购债取 0。' };

const FIRM_FUND = {
  type: 'diagram', title: '企业怎样为投资 140 融资（示意拆分，与 W2 一致）', w: 780, h: 440,
  question: '企业投资 140、储蓄 150，为什么还要借钱？钱的来源与去向怎样对上 NL = +10？',
  caption: '来源 = 用途 = 200。内部资金 150（留存净利 50 + 折旧 100）已经够投资 140，但企业同时借入 50、并把 60 放在存款里：总额上又借又存，净额 +10。拆分是示意，W2 只规定净额。',
  nodes: [
    { id: 's1', x: 110, y: 50, w: 170, label: '留存净利', sub: '50', kind: 'var', info: { what: '付完股息、对外收入和税之后留在企业的净利润。', formula: '150 − CFC 100 = 50（示意）' } },
    { id: 's2', x: 110, y: 130, w: 170, label: '折旧 CFC', sub: '100', kind: 'var', info: { what: '固定资本消耗：用来更换旧设备的资金，包含在总储蓄里。', formula: 'CFC = 100（示意）' } },
    { id: 's3', x: 110, y: 220, w: 170, label: '银行贷款', sub: '+30', kind: 'market', info: { what: '间接融资：企业向银行借入。', formula: 'ΔL 的一部分 = 30' } },
    { id: 's4', x: 110, y: 310, w: 170, label: '发行公司债', sub: '+10', kind: 'market', info: { what: '一级市场新发行债券，示意中由银行认购。', formula: 'ΔL 的一部分 = 10' } },
    { id: 's5', x: 110, y: 395, w: 170, label: '发行新股', sub: '+10', kind: 'market', info: { what: '一级市场新发行股票，示意中由住户认购；股权是企业的负债。', formula: 'ΔL 的一部分 = 10' } },
    { id: 'F', x: 390, y: 220, w: 170, label: '非金融企业', sub: '资金来源 200', kind: 'actor', info: { what: '所有资金先汇到企业，再用于投资或持有金融资产。', formula: '来源 200 = 投资 140 + 金融资产 60', counter: '企业总额上既借入又持有金融资产；W2 的 NL 只看净额。' } },
    { id: 'u1', x: 665, y: 120, w: 170, label: '投资 I', sub: '140 = 固定 120 + 存货 20', kind: 'actor', info: { what: '购买新生产的资本品与存货：计入 GDP 的 I。', formula: 'I = 120 + 20' } },
    { id: 'u2', x: 665, y: 290, w: 170, label: '持有金融资产（存款）', sub: '+60', kind: 'stock', info: { what: '企业把一部分资金放在银行存款里：金融资产增加。', formula: 'ΔFA = 60' } },
    { id: 'nl', x: 665, y: 400, w: 170, label: 'NL = ΔFA − ΔL', sub: '60 − 50 = +10', kind: 'outcome', info: { what: '净借出 = 金融资产净增加 − 金融负债净增加，也等于 S − I = 150 − 140。', formula: 'NL = 10', counter: '又借入又存款的企业，净额才是 NL。' } }
  ],
  edges: [
    { id: 'a1', from: 's1', to: 'F', kind: 'money', label: '50', info: { what: '内部资金：留存净利。' } },
    { id: 'a2', from: 's2', to: 'F', kind: 'money', label: '100', info: { what: '内部资金：折旧。' } },
    { id: 'a3', from: 's3', to: 'F', kind: 'money', label: '+30', info: { what: '外部资金：贷款。' } },
    { id: 'a4', from: 's4', to: 'F', kind: 'money', label: '+10', info: { what: '外部资金：公司债。' } },
    { id: 'a5', from: 's5', to: 'F', kind: 'money', label: '+10', info: { what: '外部资金：新股。' } },
    { id: 'b1', from: 'F', to: 'u1', kind: 'money', label: '140', info: { what: '用于投资。' } },
    { id: 'b2', from: 'F', to: 'u2', kind: 'money', label: '60', info: { what: '用于持有存款。' } },
    { id: 'b3', from: 'u2', to: 'nl', kind: 'identity', label: 'ΔFA 60', info: { what: '金融资产增加。' } }
  ]
};

const FINSTRUCT = {
  type: 'diagram', title: '直接融资 vs 间接融资，一级 vs 二级市场（示意）', w: 780, h: 380,
  question: '资金从借出者到借入者有哪几条路？新发行与二手买卖在账上差在哪里？',
  caption: '点击上方三个视图切换。数字是示意：一笔 100 的证券或存款。',
  layers: [
    { id: 'ind', label: '间接融资（经银行）', hint: '住户的存款是银行的负债，借入者的贷款是银行的资产：这两面在银行账上同时出现，图按「来源—用途」画，不表示先有存款才能放贷（银行放贷时同时创造存款，见 08.1）。两道合同：借入者欠银行，银行欠住户。借入者违约的风险首先由银行承担；银行失败的风险由存款人（及保险）承担。' },
    { id: 'dir', label: '直接融资（经一级市场）', hint: '住户直接认购借入者新发行的证券：只有一道合同，风险由最终持有者承担；承销商只收费。' },
    { id: 'sec', label: '一级 vs 二级', hint: '一级：新发行，资金到发行人，负债 ↑。二级：已发行证券换手，资金只在买者与原持有人之间转移，发行人不变。' }
  ],
  nodes: [
    N('ind', 'L', 110, 190, 150, '借出者\n(住户)', '', 'actor', '有剩余资源的部门。', { example: '示意：存入 100。' }),
    N('ind', 'BK', 390, 110, 170, '银行', '资产 100 = 负债 100', 'market', '吸收存款（负债）、发放贷款（资产）。', { counter: '银行承担信用风险与期限转换；恒等式只记 NL = 0。' }),
    N('ind', 'BR', 670, 190, 150, '借入者\n(企业·政府)', '', 'actor', '需要资金的部门。', { example: '示意：借入 100。' }),
    N('dir', 'L', 110, 190, 150, '借出者\n(住户)', '', 'actor', '有剩余资源的部门，直接认购新证券。', { example: '示意：认购 100。' }),
    N('dir', 'PM', 390, 190, 180, '一级市场\n(承销·发行)', '', 'market', '新证券发行的场所。', { counter: '承销商收取手续费，是增加值。' }),
    N('dir', 'BR', 670, 190, 150, '借入者\n(企业·政府)', '', 'actor', '发行证券的部门。', { example: '示意：发行 100。' }),
    N('sec', 'L1', 90, 85, 130, '新买者', '', 'actor', '一级市场认购新证券的投资者。', { example: '示意：100。' }),
    N('sec', 'PM', 330, 85, 130, '一级市场', '', 'market', '新证券的发行场所。', { how: '资金到发行人。' }),
    N('sec', 'BR', 600, 85, 150, '发行人', '负债 +100', 'actor', '新证券的发行人。', { formula: 'ΔL = +100' }),
    N('sec', 'L2', 90, 290, 130, '二手买者', '', 'actor', '在二级市场买入已发行证券的投资者。', { example: '示意：100。' }),
    N('sec', 'SM', 330, 290, 130, '二级市场', '', 'market', '已发行证券的换手。', { how: '成交 100，价款给原持有人。' }),
    N('sec', 'OLD', 600, 290, 150, '原持有人', '资产换成现金', 'actor', '卖出证券的投资者。', { formula: '资产构成变，NL 不变' }),
    N('sec', 'FEE', 490, 195, 150, '佣金', '增加值（小）', 'var', '经纪佣金与做市服务：当期服务，计入 GDP。', { counter: '成交价款 100 本身不计入 GDP。' }),
    E('ind', 'a1', 'L', 'BK', 'money', '存款 100', '住户把资金存入银行。', { sign: '住户 ΔFA +100。' }),
    E('ind', 'a2', 'BK', 'BR', 'money', '贷款 100', '银行把资金贷给借入者。', { sign: '借入者 ΔL +100。' }, { bend: -10 }),
    E('ind', 'a3', 'BK', 'L', 'identity', '存款凭证：银行欠住户', '银行的负债，住户的资产。', { counter: '住户的风险是银行倒闭，不是借入者违约。' }, { bend: 28 }),
    E('ind', 'a4', 'BR', 'BK', 'identity', '借据：借入者欠银行', '借入者的负债，银行的资产。', { counter: '银行承担借入者违约的风险。' }, { bend: 28 }),
    E('dir', 'a1', 'L', 'PM', 'money', '认购 100', '住户把资金直接给一级市场的新证券。', { sign: '住户 ΔFA +100。' }),
    E('dir', 'a2', 'PM', 'BR', 'money', '资金 100', '款项经承销流向发行人。', { sign: '发行人 ΔL +100。' }),
    E('dir', 'a3', 'BR', 'L', 'identity', '证券：借入者欠持有人', '证券是发行人的负债、持有人的资产。', { counter: '风险由最终持有者直接承担。' }, { bend: 70 }),
    E('sec', 'a1', 'L1', 'PM', 'money', '认购 100', '新买者在一级市场认购。'),
    E('sec', 'a2', 'PM', 'BR', 'money', '资金 100', '款项到发行人：融资真正发生。', { sign: '发行人 ΔL +100；GDP 不变。' }),
    E('sec', 'a3', 'L2', 'SM', 'money', '买入 100', '二手买者在二级市场付款。'),
    E('sec', 'a4', 'SM', 'OLD', 'money', '价款 100', '价款给原持有人，不到发行人。', { counter: '发行人没有多收一分钱。' }),
    E('sec', 'a5', 'OLD', 'L2', 'identity', '证券换手', '证券从原持有人转到二手买者。', { formula: '发行人的负债不变' }, { via: [[330, 355]] }),
    E('sec', 'a6', 'SM', 'FEE', 'real', '佣金', '二级市场的服务费，只有这部分计入 GDP。')
  ]
};

[FINSTRUCT].forEach(D => { D.edges = D.nodes.filter(x => x.from); D.nodes = D.nodes.filter(x => !x.from); });

const SEC_CIRC = {
  id: 'circular', title: '循环流：实物、收入与金融流放在同一张图', lead: '「一个部门的净借出必有另一个部门的净借入」，因为超过自身投资的那部分储蓄（净借出）最终以金融资产的形式持有，而每一项金融资产都对应另一方的负债。切换五个视图，分别读生产收入、支出、金融资金流、债权与负债、政府与国外。',
  blocks: [
    CIRC,
    FIN_MATRIX,
    FIRM_FUND,
    FINSTRUCT,
    { type: 'table', title: '五个视图怎么读', head: ['视图', '回答的问题', '流的性质', '核心恒等式'],
      rows: [
        ['1 生产与收入', 'GDP 产生的收入怎样分给各部门', '货币（初次收入与再分配）+ 要素实物流', 'GDI = W + (Tp−Sub) + GOS'],
        ['2 支出', '谁买了最终产品', '货币（支出）+ 实物（商品）反向', 'Y = C + I + G + (X−M)'],
        ['3 金融：资金流', '储蓄如何借给别人，新发行与二手买卖有何不同', '金融工具交易（借出/借入）', 'NL_i = ΔFA_i − ΔL_i'],
        ['4 金融：债权与负债', '同一批交易的另一面是什么', '债权/负债，与资金方向相反', 'ΣΔFA = ΣΔL'],
        ['5 政府与国外', '谁在收税、花钱、对外借贷', '货币 + 国外账户', 'S_g − I_g = T − TR − G；CA = X − M + 净初次收入；NL_ROW = −CA']
      ] },
    { type: 'derivation', title: 'M3：储蓄 → 金融资产 ↔ 负债（金融中介）', assumptions: ['W2 示意；金融企业（含央行）只做通道；总额拆分是示意，净额与 W2 一致'],
      steps: [
        { expr: '住户 NL = +40 → 存款 30 + 认购新股 10，净获得金融资产 40', why: '住户把剩余资源借出' },
        { expr: '企业：借入 50（贷款 30 + 公司债 10 + 新股 10），持有存款 60，NL = 60 − 50 = +10', why: '企业总额上又借又存，净额才是 NL' },
        { expr: '银行：新增负债 = 存款 30 + 60 = 90；新增资产 = 贷款 30 + 公司债 10 + 政府债 30 + 外国资产 20 = 90', why: '资产与负债同时增加，自身 NL = 0' },
        { expr: '政府发债 30（NL = −30）；国外净承担对本国的负债 20（NL = −20）', why: '赤字部门的金融负债净增加 = −NL' },
        { expr: '借出方净额 40 + 10 = 50；借入方净额 30 + 20 = 50；ΣΔFA = ΣΔL = 190', why: '每一项资产都是另一方的负债；债权方向与资金方向相反' },
        { expr: '二级市场买卖：买者 ΔFA +100、卖者 ΔFA −100，发行人 ΔL 不变', why: '换手只改变谁持有，不改变任何部门的 NL，也不进 GDP' }],
      result: '全经济 NL 之和为 0（恒等式）。' },
    { type: 'details', summary: '展开：直接融资 vs 间接融资（文字版）；M2 收入的分配（文字版）', blocks: [
      { type: 'table', head: ['', '间接融资（经银行）', '直接融资（经市场）'],
        rows: [['资金路径', '住户 → 银行 → 借入者', '住户 → 一级市场（新发行）→ 借入者'], ['谁承担风险', '借入者违约的风险首先由银行承担；银行失败的风险由存款人（及保险）承担', '最终持有者'], ['在 NL 核算里', '相同：借出方 NL > 0，借入方 NL < 0', '相同'], ['恒等式看不见的', '期限转换、杠杆、信用创造（08.1）', '流动性、定价（05.2）']] },
      { type: 'table', head: ['M2 步骤', '内容'],
        rows: [['1 初次收入', '生产创造初次收入：W 流向住户，营业盈余留在企业，Tp 流向政府'], ['2 再分配', '企业付股息/利息 → 住户或国外；住户、企业缴税 → 政府；政府转移 → 住户'], ['3 用途', '住户 → C；政府 → G 与转移；企业 → 投资（资本品、存货）'], ['4 储蓄', '储蓄 = 可支配收入 − 消费类支出；企业总储蓄 = 留存利润 + CFC'], ['5 净借出', 'NL_i = S_i − I_i']] }
    ] },
    { type: 'callout', tone: 'counter', title: '边界', paragraphs: ['银行不只是「把储蓄变投资」：银行放贷时同时创造新存款（08.1）。恒等式只管 NL，不说明信用创造；金融资产的买卖只改变资产构成，不进 GDP（R15）。'] }
  ]
};

const BAL = {
  type: 'diagram', title: '部门余额：净借出之和为零，S − I = CA（示意 W2）', w: 760, h: 420,
  question: '住户、企业、政府的净借出一旦确定，国外与经常账户是否就被「决定」了？改变一个部门，必须有哪些部门跟着变？',
  caption: '箭头指向资金借出的方向：净借出为正的部门把资金经金融体系借给净借入的部门；符号反转时箭头反向。数字是示意（W2），不是预测。「改变一个滑块、其余不动」是会计算术，不是经济预测。',
  nodes: [
    { id: 'HH', x: 110, y: 110, w: 150, label: '住户', sub: 'S−I = +40', kind: 'actor', info: { what: '住户净借出 = 储蓄 − 住宅投资。', formula: 'NL_H = S_h − I_h', example: '示意 W2：100 − 60 = +40。' } },
    { id: 'NF', x: 110, y: 310, w: 150, label: '非金融企业', sub: 'S−I = +10', kind: 'actor', info: { what: '企业净借出 = 总储蓄（含 CFC）− 总投资。', formula: 'NL_F = S_f − I_f', example: '示意 W2：150 − 140 = +10。', counter: '企业投资为正并不意味着净借入，要看内部储蓄。' } },
    { id: 'GV', x: 650, y: 110, w: 150, label: '政府', sub: 'T−TR−G = −30', kind: 'policy', info: { what: '政府净借出 = 净税收 − 政府购买；赤字为负。', formula: 'NL_G = T − TR − G', example: '示意 W2：170 − 200 = −30。' } },
    { id: 'RW', x: 650, y: 310, w: 150, label: '国外', sub: 'NL = −20', kind: 'actor', info: { what: '国外净借出 = −CA：本国对外净借出，则国外净借入。', formula: 'NL_ROW = −(NL_H + NL_F + NL_G) = −CA', example: '示意 W2：−20。' } },
    { id: 'FIN', x: 380, y: 210, w: 170, label: '金融体系\n(银行与市场)', kind: 'market', info: { what: '把盈余部门的资金转给赤字部门的通道，自身 NL ≈ 0。', how: '净借出的总和 = 净借入的总和。', counter: '只是通道，不是第六个「有净借出」的部门。' } },
    { id: 'CA', x: 380, y: 370, w: 200, label: '经常账户 CA ≡ S−I', sub: 'CA = +20', kind: 'outcome', info: { what: '本国对国外的净借出，等于私人与政府净借出之和。', formula: 'CA ≡ (S_p−I_p) + (S_g−I_g)', sign: '>0：本国净借出；<0：本国净借入。', pitfall: 'CA 赤字不等于「经济差」，也不等于「政府赤字的结果」。' } },
    { id: 'CHK', x: 380, y: 50, w: 210, label: '核对 ΣNL = 0', sub: '40+10−30−20 = 0', kind: 'var', info: { what: '全部部门（含国外）净借出之和必为 0。', formula: 'ΣNL ≡ 0', assumption: '所有部门完整，核算无遗漏；真实数据里有残差。', horizon: '同期' } }
  ],
  edges: [
    { id: 'hl', from: 'HH', to: 'FIN', kind: 'money', label: '借出 +40', bend: 14, info: { what: '住户净借出：储蓄大于投资，多余部分买入金融资产。', sign: '仅在 S−I>0 时有箭头。' } },
    { id: 'hb', from: 'FIN', to: 'HH', kind: 'money', label: '', bend: 14, info: { what: '住户净借入：投资大于储蓄，需从金融体系借入。', sign: '仅在 S−I<0 时有箭头。' } },
    { id: 'nl', from: 'NF', to: 'FIN', kind: 'money', label: '借出 +10', bend: 14, info: { what: '企业净借出：总储蓄大于总投资。', sign: '仅在 S−I>0 时有箭头。' } },
    { id: 'nb', from: 'FIN', to: 'NF', kind: 'money', label: '', bend: 14, info: { what: '企业净借入：投资大于储蓄，借款或发行证券融资。', sign: '仅在 S−I<0 时有箭头。', example: '典型的高投资企业部门。' } },
    { id: 'gl', from: 'GV', to: 'FIN', kind: 'money', label: '', bend: 14, info: { what: '政府净借出（盈余）：净税收超过购买，政府在偿债或持有金融资产。', sign: '仅在 T−TR−G>0 时有箭头。' } },
    { id: 'gb', from: 'FIN', to: 'GV', kind: 'money', label: '借入 30', bend: 14, info: { what: '政府净借入（赤字）：向金融体系发债融资。', sign: '仅在 T−TR−G<0 时有箭头。', counter: '谁持有政府债（本国私人、银行、国外）由金融结构决定，不是恒等式。' } },
    { id: 'rl', from: 'RW', to: 'FIN', kind: 'money', label: '', bend: 14, info: { what: '国外净借出：本国 CA 为负，国外把资金借给本国。', formula: 'NL_ROW = −CA > 0', sign: '仅在 CA<0 时有箭头。' } },
    { id: 'rb', from: 'FIN', to: 'RW', kind: 'money', label: '借出 20', bend: 14, info: { what: '国外净借入：本国 CA 为正，本国净持有国外资产。', formula: 'NL_ROW = −CA < 0', sign: '仅在 CA>0 时有箭头。' } }
  ],
  controls: [
    { id: 'sh', label: '住户储蓄 S_h', min: 40, max: 160, step: 5, value: 100 },
    { id: 'ih', label: '住户投资 I_h（住宅）', min: 20, max: 100, step: 5, value: 60 },
    { id: 'sf', label: '企业总储蓄 S_f', min: 80, max: 220, step: 5, value: 150 },
    { id: 'if_', label: '企业总投资 I_f', min: 60, max: 220, step: 5, value: 140 },
    { id: 'tnet', label: '政府净税收 T−TR', min: 100, max: 240, step: 5, value: 170 },
    { id: 'g', label: '政府购买 G', min: 120, max: 260, step: 5, value: 200 }
  ],
  compute: v => {
    const r = sectorsNL(v);
    const edge = (val, lendId, borrowId, out) => { out[lendId] = { width: val > 0 ? 1.5 + Math.min(8, val / 8) : 1.5, label: val > 0 ? `借出 ${sg(val)}` : '', active: val > 0 }; out[borrowId] = { width: val < 0 ? 1.5 + Math.min(8, -val / 8) : 1.5, label: val < 0 ? `借入 ${-val}` : '', active: val < 0 }; };
    const E = {}; edge(r.nlH, 'hl', 'hb', E); edge(r.nlF, 'nl', 'nb', E); edge(r.nlG, 'gl', 'gb', E); edge(r.nlR, 'rl', 'rb', E);
    const tone = x => (x < 0 ? 'warn' : '');
    return {
      readouts: [
        { label: '私人净借出 S_p−I_p', value: r.priv, digits: 0 }, { label: '政府净借出 T−TR−G', value: r.nlG, digits: 0, tone: tone(r.nlG) },
        { label: '经常账户 CA', value: r.ca, digits: 0, tone: r.ca < 0 ? 'bad' : 'good' }, { label: '国外 NL = −CA', value: r.nlR, digits: 0 },
        { label: '国民储蓄 S_nat', value: r.Sn, digits: 0 }, { label: '总投资 I', value: r.In, digits: 0, note: 'S_nat − I = ' + (r.Sn - r.In) }
      ],
      nodes: {
        HH: { sub: `S−I = ${sg(r.nlH)}`, tone: tone(r.nlH) }, NF: { sub: `S−I = ${sg(r.nlF)}`, tone: tone(r.nlF) }, GV: { sub: `T−TR−G = ${sg(r.nlG)}`, tone: tone(r.nlG) }, RW: { sub: `NL = ${sg(r.nlR)}`, tone: tone(r.nlR) },
        CA: { sub: `CA = ${sg(r.ca)}`, tone: r.ca < 0 ? 'bad' : 'good' }, CHK: { sub: `${sg(r.nlH)} ${sg(r.nlF)} ${sg(r.nlG)} ${sg(r.nlR)} = ${r.sum}` }
      },
      edges: E,
      message: (v.g !== 200 || v.tnet !== 170) ? `你把政府净借出改成了 ${sg(r.nlG)}。在「其余不变」的会计算术里，CA 随之变成 ${sg(r.ca)}；现实中收入、进口、利率、私人储蓄都会同时反应，CA 不必等于这个数。` : (r.ca < 0 ? '经常账户赤字：国内总支出大于总收入，差额由国外融资。这是恒等式，不说明谁是原因。' : '')
    };
  }
};

const FIG_NL = {
  type: 'chart', title: '实证：美国 2022–2024 年私人、政府净借贷与经常账户（十亿美元）', w: 760, h: 420,
  question: '真实数据里，「私人 + 政府 ≈ CA」成立吗？政府赤字扩大的那年，CA 变了吗？',
  x: { min: 2021.6, max: 2024.4, label: '年份', ticks: 3, fmt: v => String(Math.round(v)) },
  y: { min: -2800, max: 1600, label: '十亿美元，名义', ticks: 6, fmt: v => thou(v) },
  series: [
    { id: 'priv', label: '私人净借出', pts: [[2022, -8.010], [2023, 1251.454], [2024, 1175.350]], color: 'var(--c0)', info: { what: 'NIPA 私人部门净借出（FRED W994RC1A027NBEA）。', horizon: '年度', counter: '该系列是否含统计误差，本课未核实。' } },
    { id: 'gov', label: '政府净借出', pts: [[2022, -974.692], [2023, -2200.648], [2024, -2353.575]], color: 'var(--c1)', info: { what: 'NIPA 政府部门净借出（FRED AD01RC1A027NBEA），为联邦与州、地方之和；负 = 赤字。', sign: '2022→2023 赤字扩大约 1.23 万亿。' } },
    { id: 'sum', label: '两者之和', pts: [[2022, -982.702], [2023, -949.194], [2024, -1178.225]], color: 'var(--c2)', dashed: true, labelDy: -12, info: { what: '私人 + 政府（本课直接相加）。', formula: '−982.7；−949.2；−1,178.2', counter: '与 CA 差 10–20bn，残差来源未分解。' } },
    { id: 'ca', label: '经常账户 CA', pts: [[2022, -972.353], [2023, -931.390], [2024, -1198.620]], color: 'var(--c3)', labelDy: 18, info: { what: 'BEA 国际交易账户的经常账户差额（FRED IEABC，百万美元季度数，本课将四个季度相加转为十亿美元）。', formula: '−972.4；−931.4；−1,198.6', counter: '本课以 FRED 转载值为准；四季相加是本课作者的计算，未与 BEA 页面逐项核对。' } }
  ],
  caption: '2022–2024 日历年，年度；十亿美元，名义。来源：FRED W994RC1A027NBEA（私人 NL）、AD01RC1A027NBEA（政府 NL）、IEABC（经常账户，作者四季相加）；取数日 2026-12-05。限制见下方折叠。'
};

const FORK = {
  type: 'diagram', title: 'M4：政府赤字扩大 20，谁来融资、之后会发生什么？（恒等式 vs 行为分叉）', w: 800, h: 480,
  question: '赤字多出的 20 在恒等式里必然落到哪里？恒等式能说出之后会发生什么吗？哪些是行为假设？',
  caption: '用上方按钮切换。第一个视图是恒等式（一定成立）：赤字必须有人借出。第二个视图是行为假设（可被数据反驳，细节在 02.x、06.x）和反向反馈。恒等式分不出这些路径，也不说谁先动。谁持有政府债（包括央行）不改变第一个视图的二选一。',
  layers: [
    { id: 'id', label: '1 恒等式：私人上升还是 CA 下降', hint: '赤字的另一面是政府新增金融负债 20，必须有部门净获得同额金融资产。谁来借出只有两种可能（或两者之合）：国内私人净借出上升，或国外借出、CA 下降。谁持有这 20 的政府债（住户、银行、央行……）是另一个问题，不改变这个二选一：央行买债同时发行等额准备金，自身 NL = 0，恒等式仍然要求私人 NL 上升或 CA 下降（货币创造见 08.1）。' },
    { id: 'bh', label: '2 行为分叉与反向反馈', hint: '(a)(b)(c)(d) 是行为假设，方向与大小取决于经济条件；红色是反向反馈：CA 下降（资本流入）可压低利率，使赤字更易维持。' }
  ],
  nodes: [
    { id: 'GVd', x: 100, y: 230, w: 150, label: '政府净借出\n−20（赤字扩大）', kind: 'policy', info: { what: '政府购买增加 20、税与转移不变：T − TR − G 下降 20。', formula: 'ΔNL_G = −20', example: '示意 W2：政府 NL −30 → −50。' } },
    { id: 'FIN', x: 340, y: 230, w: 170, label: '必须有部门净借出 20\n（新增政府债）', kind: 'var', layers: ['id'], info: { what: '赤字的另一面是政府新增金融负债 20，必须有部门净获得 20 的金融资产。', formula: 'ΔL_G = 20 = 某些部门的 ΔFA', assumption: '这是恒等式：落到私人还是国外，要看分叉。', counter: '谁持有这批政府债（含央行）不改变结论：央行买债会发行等额准备金，自身 NL = 0，私人 NL 上升或 CA 下降仍必须发生。' } },
    { id: 'PRIV', x: 680, y: 100, w: 180, label: '国内私人\n净借出 +20', kind: 'outcome', info: { what: '国内住户、企业借出 20：私人储蓄上升或私人投资下降。', formula: '(S_p − I_p) 上升 20', example: '住户存款（银行负债）与银行持有的国债（银行资产）同时增加。' } },
    { id: 'CAd', x: 680, y: 300, w: 180, label: '国外借出\nCA −20', kind: 'outcome', info: { what: '国外借出 20：本国净借出下降 20，CA 恶化 20。', formula: 'CA 下降 20', counter: '这是恒等式的另一个解，不是预测。' } },
    { id: 'RE', x: 340, y: 50, w: 170, label: '预期未来税上升\n私人多储蓄', kind: 'var', layers: ['bh'], info: { what: '(d) 李嘉图式：私人部门预期未来税上升，现在多储蓄。', sign: '私人储蓄 ↑，赤字被私人储蓄抵消，CA 不变', horizon: '跨期', counter: '现实中只有部分抵消。' } },
    { id: 'Yup', x: 340, y: 150, w: 150, label: '产出与收入 ↑', kind: 'var', layers: ['bh'], info: { what: '(a) 政府多买商品服务，需求与收入上升（乘数，02.1）。', sign: '+', horizon: '季度–年', assumption: '经济有闲置资源。' } },
    { id: 'Mup', x: 340, y: 310, w: 150, label: '进口 ↑\n利率汇率调整', kind: 'var', layers: ['bh'], info: { what: '(b) 收入上升带动进口；(c) 赤字推高利率可能吸引资本流入、本币升值（06.x）。', sign: '进口 ↑ → CA ↓', horizon: '季度–年', counter: '方向取决于汇率制度与资本流动，并不确定。' } },
    { id: 'RATE', x: 450, y: 440, w: 140, label: '国内利率更低', kind: 'var', layers: ['bh'], info: { what: '资本流入压低国内利率（反向的因果）。', sign: 'CA ↓ → 利率 ↓', horizon: '月–年', counter: '没有固定方向，取决于风险偏好。' } }
  ],
  edges: [
    { id: 'f1', from: 'GVd', to: 'FIN', kind: 'identity', label: '恒等式', layers: ['id'], info: { what: '赤字必须有同额的金融负债：NL = ΔFA − ΔL。', formula: 'NL_G = −ΔL_G' } },
    { id: 'f2', from: 'FIN', to: 'PRIV', kind: 'identity', label: '国内私人借出', layers: ['id'], info: { what: '由国内私人借出：S_p − I_p ↑ 20，CA 不变。', formula: '(S_p−I_p) + (T−TR−G) = CA：+20 − 20 = 0' } },
    { id: 'f3', from: 'FIN', to: 'CAd', kind: 'identity', label: '国外借出', layers: ['id'], info: { what: '由国外借出：私人不变，CA ↓ 20。', formula: '0 − 20 = CA' } },
    { id: 'b1', from: 'GVd', to: 'Yup', kind: 'causal', label: '(a) 需求', layers: ['bh'], info: { what: '(a) 政府支出 → 产出 ↑ → 住户收入 ↑ → 私人储蓄 ↑。', sign: '+', horizon: '季度', counter: '投资可能被挤入，也可能因利率 ↑ 被挤出。' } },
    { id: 'b2', from: 'Yup', to: 'PRIV', kind: 'causal', label: '私人储蓄 ↑', layers: ['bh'], info: { what: '收入上升使私人储蓄上升，私人净借出回升。', sign: '+', horizon: '季度–年' } },
    { id: 'b3', from: 'GVd', to: 'Mup', kind: 'causal', label: '(b)(c)', layers: ['bh'], info: { what: '(b) 进口随收入上升 → CA ↓；(c) 利率与汇率调整。', sign: '多为 CA ↓，但取决于汇率制度', horizon: '季度–年', counter: '汇率升值可能使 CA 进一步恶化，也可能因利率上升压制需求而不变。' } },
    { id: 'b4', from: 'Mup', to: 'CAd', kind: 'causal', label: 'CA ↓', layers: ['bh'], info: { what: '进口增加与汇率调整使 CA 下降。', sign: '−' } },
    { id: 'b5', from: 'GVd', to: 'RE', kind: 'causal', label: '(d) 预期', layers: ['bh'], info: { what: '(d) 私人部门预期未来税上升而增加储蓄。', sign: '私人储蓄 ↑', horizon: '跨期', counter: '依赖理性预期与完全信息，现实中不完全。' } },
    { id: 'b6', from: 'RE', to: 'PRIV', kind: 'causal', label: '私人 NL ↑', layers: ['bh'], info: { what: '私人储蓄上升抵消赤字，CA 可不变。', sign: '+', example: '2022→2023 美国：政府赤字大幅扩大而 CA 几乎不变，同期私人净借出大幅上升（第 8 节）。' } },
    { id: 'r1', from: 'CAd', to: 'RATE', kind: 'feedback', label: '资本流入（恒等）→ 利率↓（假设）', layers: ['bh'], info: { what: '反向：CA 下降恒等于资本净流入（恒等式）；资本流入可能压低国内利率（行为假设）。', sign: 'CA ↓ → 利率 ↓', horizon: '月–年' } },
    { id: 'r2', from: 'RATE', to: 'GVd', kind: 'feedback', label: '赤字更易维持', layers: ['bh'], via: [[100, 440]], info: { what: '反向：利率低、融资容易，赤字更易维持，甚至扩大。', sign: '反馈', counter: '也可能相反：赤字扩大使风险溢价上升。' } }
  ]
};

const SIFB = {
  type: 'diagram', title: 'R11 / R12：储蓄与投资的两条路与一个反馈', w: 760, h: 420,
  question: '储蓄一定变成国内投资吗？投资反过来怎样影响储蓄？',
  caption: '橙色 = 行为假设或均衡条件；红色 = 反馈。开放经济里储蓄可以变成国外资产，国内投资也可以由外国储蓄融资（S ≠ I）。',
  nodes: [
    { id: 'S', x: 90, y: 200, w: 140, label: '国内储蓄 S', kind: 'var', info: { what: '国内各部门的总储蓄。', formula: 'S = GNI + NCT − C − G（E6）' } },
    { id: 'I', x: 330, y: 60, w: 160, label: '国内投资 I', kind: 'var', info: { what: '国内购买新资本品与存货。', formula: 'I = S − CA' } },
    { id: 'FA', x: 340, y: 200, w: 160, label: '国外资产\n（对外净借出）', kind: 'stock', info: { what: '开放经济里，储蓄的一部分变成对国外的净借出。', formula: 'CA = S − I > 0' } },
    { id: 'FS', x: 560, y: 340, w: 140, label: '外国储蓄', kind: 'var', info: { what: '国外借给本国的资金（CA < 0 时）。', formula: '外国储蓄 = −CA' } },
    { id: 'D', x: 640, y: 60, w: 140, label: '总需求', kind: 'var', info: { what: '投资是总需求的一部分。', formula: 'Z = C + I + G + NX（02.1）' } },
    { id: 'Y', x: 640, y: 200, w: 140, label: '收入 Y', kind: 'var', info: { what: '总需求拉动产出，产出即收入。', formula: 'Y = Z（均衡，02.1）' } }
  ],
  edges: [
    { id: 'r11a', from: 'S', to: 'I', kind: 'causal', label: '封闭：S ≡ I（事后）', info: { what: 'R11：封闭经济里事后 S ≡ I；谁带动谁（储蓄决定投资，还是投资带动收入与储蓄）是行为问题。', sign: '+', horizon: '年', assumption: '封闭经济或资本不流动。', counter: '开放经济里 S ≠ I，差额就是 CA。' } },
    { id: 'r11b', from: 'S', to: 'FA', kind: 'identity', label: 'S−I = CA', info: { what: '开放经济里，储蓄超过国内投资的部分变成国外资产。', formula: 'S − I = CA', sign: '+', assumption: '资本可以流动。', counter: '「储蓄 → 国内投资」并不必然。' } },
    { id: 'r11c', from: 'FS', to: 'I', kind: 'causal', label: '外资融资', labelAt: 0.3, info: { what: '国内投资也可由外国储蓄融资（CA < 0）。', sign: '+', example: '投资机会好的国家常见。' } },
    { id: 'r12a', from: 'I', to: 'D', kind: 'causal', label: 'R12 投资→需求', info: { what: 'R12：投资增加使总需求增加。', sign: '+', horizon: '季度', assumption: '有闲置产能。' } },
    { id: 'r12b', from: 'D', to: 'Y', kind: 'causal', label: '需求→收入', info: { what: '需求拉动产出与收入（乘数，02.1）。', sign: '+', horizon: '季度–年' } },
    { id: 'r12c', from: 'Y', to: 'S', kind: 'feedback', label: '收入 ↑ → 储蓄 ↑', via: [[640, 395], [90, 395]], labelAt: 0.5, info: { what: '收入上升使储蓄上升，回到恒等式的另一边。', sign: '+', counter: '满产时投资挤占消费，Y 不能再增加。' } }
  ]
};

const SEC_BAL = {
  id: 'balances', title: '部门余额与 S − I = CA：恒等式 ≠ 因果', lead: '把国民储蓄按部门拆开：私人净借出 + 政府净借出 = 对国外的净借出 = CA。拖动滑块，看一个部门变了，其余部门必须怎样「补」。',
  blocks: [
    { type: 'text', paragraphs: ['这是事后会计恒等式。它不说谁导致谁；它只说「总和一定如此」。下面的图把 W2 的数字放进来，滑块是会计上的假设，不是预测。'] },
    BAL,
    { type: 'equation', kind: 'identity', title: 'E8 国外部门与经常账户', lines: ['CA ≡ X − M + 净初次收入 + 净经常转移', 'NL_ROW ≡ −NL_nation；忽略资本转移时 NL_nation ≡ CA'], symbols: [
      { sym: 'CA', meaning: '经常账户差额；CA>0 = 本国净借出（本课最小定义）', unit: '流量' }, { sym: 'NL_ROW', meaning: '国外净借出 = −本国净借出', unit: '流量' }],
      note: '来源：BEA Handbook account 7。国际收支账户的金融账户符号约定见 06.1。' },
    { type: 'equation', kind: 'identity', title: 'E9 部门余额恒等式', lines: ['(S_p − I_p) + (S_g − I_g) ≡ CA', 'S_g − I_g ≡ T − TR − G'], symbols: [
      { sym: 'S_p − I_p', meaning: '私人（住户 + 企业）净借出', unit: '流量' }, { sym: 'S_g − I_g', meaning: '政府净借出（本课口径：G 含政府投资，I_g = 0）', unit: '流量' }, { sym: 'T', meaning: '政府经常收入（税与其他收入；本例简化）', unit: '流量' }, { sym: 'TR', meaning: '转移、利息、补贴等经常支出（本例简化为转移）', unit: '流量' }],
      note: '适用域：事后会计，任何经济体、任何时期（概念上）。不是均衡条件，不是行为方程。' },
    { type: 'derivation', title: 'E9 完整推导', assumptions: ['NCT = 0；统计误差 = 0；封闭账户无遗漏；忽略资本转移'],
      steps: [
        { expr: 'Y ≡ C + I + G + NX', why: 'E1，I 含存货' },
        { expr: 'GNI ≡ Y + NFI', why: 'NFI = 来自国外的净初次收入' },
        { expr: 'S_nat ≡ GNI − C − G = I + NX + NFI = I + CA', why: '代入 1、2' },
        { expr: 'S_nat − I ≡ CA', why: '整理' },
        { expr: '(S_p − I_p) + (S_g − I_g) ≡ CA', why: 'S_nat = S_p + S_g，I = I_p + I_g（本课口径 I_g = 0，政府投资已并入 G）' },
        { expr: 'S_g − I_g ≡ T − TR − G', why: '政府：G 含政府投资，T 为政府经常收入，TR 为转移等经常支出（简化）' }],
      result: '同样地：NL_H + NL_F + NL_G + NL_ROW ≡ 0（E7 加总）。' },
    { type: 'callout', tone: 'identity', title: '恒等式 ≠ 因果', paragraphs: [
      '恒等式只说：若 CA 变了，则 S − I 必须变；若政府赤字扩大、CA 不变，则私人部门的净借出必须同时上升。它不回答「谁先动」。',
      '它也不适用于事前（ex ante）计划：计划的 S 与 I 不必等于 CA，价格、产出、利率和存货的调整使事后相等；未意愿的存货积累是事后 I 的一部分。',
      '要想知道赤字扩大对 CA 的影响，需要行为模型（02.x、06.x）。' ] },
    FORK,
    { type: 'details', summary: '展开：M4 分叉的文字表', blocks: [
      { type: 'table', head: ['分叉', '路径', '性质', '展开'],
      rows: [
        ['恒等式', '(S_p − I_p) + (T − TR − G) = CA：T−TR−G 下降 20，则私人净借出上升 20 或 CA 下降 20（或两者之合）', '恒等', '本课'],
        ['a', '政府支出 → 产出 ↑ → 住户收入 ↑ → 私人储蓄 ↑；投资可能被挤入或因利率 ↑ 被挤出', '行为', '02.1'],
        ['b', '进口随收入上升 → CA ↓', '行为', '06.x'],
        ['c', '利率与汇率调整', '行为', '06.x'],
        ['d', '私人部门预期未来税收上升而增加储蓄（李嘉图）→ 私人 NL ↑，CA 不变', '行为', '02.x'],
        ['反向', 'CA 下降（资本流入）→ 国内利率更低 → 私人 I ↑，或政府融资更容易 → 赤字更易维持', '行为', '06.x'],
        ['恒等式区分得了吗', '区分不了：两个方向在会计上完全一样', '—', '—']
      ] }
    ] },
    SIFB,
    { type: 'details', summary: '展开：W2 的比较静态与相关的行为关系（R10–R12）', blocks: [
      { type: 'text', paragraphs: [
        '若 G 增加 20，T、TR 不变，其他不变：政府 NL = −50；私人 NL 合计仍为 +50，则 CA 由 +20 降为 0。这里的「其他不变」是很强的假设：G 上升会使 Y 变化，住户收入上升，私人 S 上升，同时 M 上升使 CA 下降。恒等式只给总和约束，具体分配靠行为模型（02.x、06.x）。',
        'R10（行为，非恒等）：政府赤字 → CA 恶化（双赤字）：实证结论不一，本课不引用文献；成立需要私人余额不变、产出不变。反例：私人储蓄同步上升，或衰退使 I 下降，赤字扩大反而伴随 CA 改善。',
        'R11：储蓄 → 投资，封闭经济中的行为/均衡；开放经济下国内储蓄可转化为国外资产，国内投资可由外资融资（S ≠ I，04.1）。',
        'R12：投资 → 需求 → 收入 → 储蓄（凯恩斯式反馈，02.1）：Y ↑ 使 S ↑，回到恒等式。满产时投资挤占消费。' ] } ] },
    { type: 'table', title: '本节的核心概念', head: ['概念', 'English', '定义', '提示'],
      rows: [['经常账户 (C29)', 'Current account, CA', '本课最小定义：CA = NX + 来自国外的净初次收入 + 来自国外的净经常转移', 'BEA account 7：CA = 经常收入 − 经常支付'], ['国外部门 (C31)', 'ROW', '非居民合计；NL_ROW = −本国 NL', '不是一个国家']] },
    { type: 'callout', tone: 'counter', title: '边界与反例', paragraphs: ['CA 赤字意味着国内投资大于国内储蓄，可能因为投资机会好，也可能因为消费过度；恒等式本身分不开。「所有部门 NL 之和为 0」在真实数据里不严格成立：统计误差、NIPA 与国际账户的概念差异和修订会留下残差（见下节）。'] }
  ]
};

const SEC_DATA = {
  id: 'realdata', title: '真实数据：美国 2022–2024 的部门净借贷', lead: '恒等式在真实数据里基本成立，残差只有 CA 的 1–2%。更重要的是，这三年恰好示范了为什么它不是因果。',
  blocks: [
    FIG_NL,
    { type: 'details', summary: '展开：这张图的限制', blocks: [{ type: 'text', paragraphs: ['只有三个观测，不构成统计检验；两条 NIPA 系列与 GDP 的修订时点不同；FRED W994RC1A027NBEA、AD01RC1A027NBEA 最后更新 2026-09-30；经常账户 IEABC 是季度百万美元，由本课作者四季相加并转为十亿美元，未与 BEA 页面逐项核对。残差（CA − 两者之和：+10.3、+17.8、−20.4）可能来自 NIPA 统计误差、NIPA 与国际账户的概念与覆盖差异、资本账户交易与修订时点，本课未分解，不要归因于任何单一原因。'] }] },
    { type: 'table', title: '数据表（十亿美元，名义，年度；取数日 2026-12-05）', head: ['年', '私人 NL', '政府 NL', '两者之和', 'CA（ITA）', '差（CA − 和）'],
      rows: [['2022', '−8.0', '−974.7', '−982.7', '−972.4', '+10.3'], ['2023', '+1,251.5', '−2,200.6', '−949.2', '−931.4', '+17.8'], ['2024', '+1,175.4', '−2,353.6', '−1,178.2', '−1,198.6', '−20.4']],
      note: '来源：FRED W994RC1A027NBEA、AD01RC1A027NBEA（最后更新 2026-09-30）；FRED IEABC（季度，作者四季相加）。残差 10–20bn，占 CA 约 1–2%，本课没有分解其来源。' },
    { type: 'callout', tone: 'data', title: '这组数据告诉我们什么', paragraphs: [
      '2022→2023：政府赤字由 −0.97 万亿扩大到 −2.20 万亿（扩大约 1.23 万亿），同期 CA 几乎不变（−972 → −931），私人净借出从约 0 升到 +1.25 万亿。恒等式成立，但它没有说政府赤字「导致」或「不导致」CA 变化：私人部门同时发生的变化吸收了赤字。',
      '2024：私人 NL 略降、赤字再扩大，CA 比 2023 恶化约 267。',
      '这只是同期共同变动，不是因果检验。' ] },
    { type: 'callout', tone: 'counter', title: '限制', paragraphs: ['（1）三个观测不构成统计检验；（2）NIPA 两条系列与 GDP 的修订日期不同；（3）私人 NL 的口径（是否含统计误差）本课未核实；（4）政府赤字含联邦与州、地方；（5）近年数据仍在修订，本课只用 2022–2024；（6）所有数字会随 BEA 修订改变。'] }
  ]
};

const PIT_ROWS = [
  ['1', 'GDP 是总销售额', '总产出含中间品重复计算；GDP = 总产出 − 中间投入（美国 2017：34.5 万亿 vs 19.6 万亿）', '2,3'],
  ['2', '二手车/二手房买卖算 GDP', '只有当期新生产的增加值（佣金、新房建造）算；二手交易只转移所有权', '2'],
  ['3', '买股票是投资 I', 'I 是购买新生产的资本品或存货；买股票是金融资产交换，NL 不变', '2,5'],
  ['4', '转移支付（社保、失业金）是 G', '是再分配，不是对当期生产的购买；影响住户收入与政府储蓄，再影响 C', '2,6'],
  ['5', 'S − I = CA，所以赤字政府导致贸易赤字（或反之）', '恒等式不是因果（2022→2023 政府赤字扩大 1.23 万亿，CA 几乎不动）；只说事后总和', '7,8'],
  ['6', 'CA 赤字意味着经济差', '恒等式得不出：可能是投资机会好，也可能是消费过度', '7'],
  ['7', 'GDP 越大福利越高', 'GDP 不含家务与育儿、休闲、环境损耗、分配、大部分非市场活动；含自有住房虚拟租金与银行隐含服务等估算项', '2'],
  ['8', '非法活动完全不算', '概念（SNA 2008 3.96：原则上应纳入）vs 美国实践（数据无法获得而排除）', '2'],
  ['9', 'GDP = GNI', '相差净对外初次收入；美国 2024 GNP 比 GDP 低 35.9bn', '4'],
  ['10', '总储蓄 = 净储蓄', '差一个 CFC；比较储蓄率必须同口径', '4,5'],
  ['11', '储蓄 = 净财富变化', 'NIPA 储蓄不含资本利得，S − I ≠ ΔW（01.2）', '4'],
  ['12', '银行把储蓄变投资（简单叙述）', '恒等式只管 NL；不说明银行放贷时创造存款（08.1）', '6']
];

const MISCON = {
  type: 'diagram', title: '12 个误解各犯了哪一类错？', w: 780, h: 380,
  question: '这些常见误解背后，是把哪一类陈述误当成了另一类？',
  caption: '上排是应归入的类别；下排是误解组（下排小字是下表的编号）。点击箭头看为什么要归入那一类。',
  nodes: [
    { id: 'T1', x: 75, y: 60, w: 140, label: '恒等式\n（事后会计）', kind: 'var', info: { what: '由定义保证、永远成立的关系，不说谁导致谁。', example: 'S − I = CA；ΣNL = 0。' } },
    { id: 'T2', x: 230, y: 60, w: 140, label: '行为假设\n（可被反驳）', kind: 'policy', info: { what: '关于人怎么做的假设，可以被数据证伪，需要来源与反例。', example: '银行把储蓄变成投资；双赤字。' } },
    { id: 'T3', x: 465, y: 60, w: 160, label: '定义与边界\n（算什么）', kind: 'var', info: { what: '什么算 GDP、什么算投资 I、什么算转移。', example: '二手车、买股票、转移支付、非法活动。' } },
    { id: 'T4', x: 695, y: 60, w: 140, label: '口径\n总净·居民·存量', kind: 'var', info: { what: '总 vs 净、地域 vs 居民、流量 vs 存量。', example: 'GNI vs GDP；S vs ΔW。' } },
    { id: 'M5', x: 75, y: 300, w: 140, label: '赤字导致贸易赤字\nCA 赤字=经济差', sub: '#5 #6', kind: 'shock', info: { what: '把事后恒等式读成因果或好坏判断。' } },
    { id: 'M12', x: 230, y: 300, w: 140, label: '银行把储蓄变投资', sub: '#12', kind: 'shock', info: { what: '把一个行为叙述当成恒等式。', counter: '银行放贷同时创造存款（08.1）。' } },
    { id: 'M1', x: 385, y: 300, w: 140, label: '总销售额、二手、买股票、转移、非法', sub: '#1 #2 #3 #4 #8', kind: 'shock', info: { what: '没分清什么算当期新生产的最终品。' } },
    { id: 'M7', x: 540, y: 300, w: 140, label: 'GDP 越大福利越高', sub: '#7', kind: 'shock', info: { what: '把一个核算量当成福利指标。', counter: 'GDP 不含家务、休闲、环境损耗、分配。' } },
    { id: 'M9', x: 695, y: 300, w: 140, label: 'GDP = GNI；总 = 净；S = ΔW', sub: '#9 #10 #11', kind: 'shock', info: { what: '混用口径：地域/居民、总/净、流量/存量。' } }
  ],
  edges: [
    { id: 'k5', from: 'M5', to: 'T1', kind: 'identity', label: '只是恒等式', info: { what: '恒等式只给总和约束，因果要靠行为模型。', example: '2022→2023：赤字扩大，CA 几乎不动。' } },
    { id: 'k12', from: 'M12', to: 'T2', kind: 'causal', label: '行为叙述', info: { what: '「银行把储蓄变投资」是行为假设，不是核算恒等式，且不完整。' } },
    { id: 'k1', from: 'M1', to: 'T3', kind: 'identity', label: '边界问题', info: { what: '先问是不是当期新生产的最终品，再算。' } },
    { id: 'k7', from: 'M7', to: 'T3', kind: 'identity', label: '边界问题', info: { what: 'GDP 只数市场生产与少数估算项，福利是另一个问题。', pitfall: 'GDP 不是福利指标。' } },
    { id: 'k9', from: 'M9', to: 'T4', kind: 'identity', label: '口径问题', info: { what: '比较时必须同口径：总对总，净对净；流量对流量。' } }
  ]
};

const SEC_PIT = {
  id: 'pitfalls', title: '误区、边界与这套框架不能回答的问题', lead: '把恒等式（事后）、行为假设、均衡条件、经验证据分开，大多数误解自然消失。',
  blocks: [
    MISCON,
    { type: 'table', title: '12 个常见误解与更正', head: ['#', '误解', '更正与依据', '回看节'], rows: PIT_ROWS },
    { type: 'callout', tone: 'counter', title: '这个框架解释不了什么', paragraphs: [
      '谁决定 Y、C、I（02.1、05.3）；价格水平与名义/实际（01.3）；为什么某国持续赤字（金融结构、汇率、风险偏好，06.x）；资产价格如何影响行为（财富效应，01.2、05.2）；福利、分配与可持续性（GDP 不是福利指标）。',
      '数据层面：支出法与收入法的统计误差、NIPA 与国际账户的差异、数据修订，都使真实账户不严格满足恒等式。' ] },
    { type: 'callout', tone: 'note', title: '与 Blanchard 教材的关系', paragraphs: ['本课覆盖的是「国民经济核算与部门关系」这一主题范围，与 Blanchard《Macroeconomics》8e 的内容相关；章节映射与小节内容本课未核实，也未复述教材原文。'] }
  ]
};

const QUIZ = [
  { q: '（示意 W1）价值链：农场产出 30（无中间投入）→ 磨坊产出 70（买入小麦 30）→ 面包房产出 150（买入面粉 70）。若把各环节总产出之和（250）误当成 GDP，会高估多少？', answer: 100, tol: 0.01, unit: '', type: '计算', section: 'three-ways', why: 'ΣVA = 30 + 40 + 80 = 150；Σ产出 − GDP = 中间投入合计 = 30 + 70 = 100。面包房卖给住户 130、20 留存时，支出法 C + ΔInv = 130 + 20 = 150，与生产法一致。' },
  { q: '（示意 W2）W = 560，Tp − Sub = 80，GOS = 400（其中 CFC = 100），净对外初次收入 −20。净国内产出 NDP 是多少？', answer: 940, tol: 0.01, type: '计算', section: 'resident', why: 'GDI = 560 + 80 + 400 = 1,040（GOS 已含 CFC，不另加）；GNI = 1,040 − 20 = 1,020；NDP = GDP − CFC = 940。' },
  { q: '已知住户 S−I = +40，非金融企业 +10，政府 −30。经常账户 CA 是多少？', answer: 20, tol: 0.01, type: '计算', section: 'balances', why: 'CA = 40 + 10 − 30 = +20（E9）；于是国外部门 NL = −20，四个部门 NL 之和为 0（E7 加总）。' },
  { q: '某国 Y = 1,000，C = 600，G = 200，X = 150，M = 130，净对外收入为 0，无净转移。求总投资 I。', answer: 180, tol: 0.01, type: '计算', section: 'resident', why: 'I = Y − C − G − NX = 1,000 − 600 − 200 − 20 = 180；S = Y − C − G = 200；S − I = 20 = NX = CA。' },
  { q: '政府增加 20 的支出，不加税。若 GDP、私人储蓄和私人投资都保持不变，CA 在会计上如何变？这个假设现实吗？', options: ['CA 下降 20；但假设不现实，因为收入、进口、利率和私人储蓄都会变', 'CA 上升 20，因为政府多花钱增加出口', 'CA 不变，因为恒等式只涉及私人部门', 'CA 下降 20，且这就是因果结论：赤字必然导致经常账户赤字'], answer: 0, type: '情景', section: 'balances', why: '政府 NL −20 → CA −20（会计上）。但「GDP、私人 S 与 I 不变」不现实；恒等式给总和约束，具体变化靠行为模型。选项 D 把恒等式当成因果。' },
  { q: '一家外资工厂在美国年增加值 100，其中 60 是美国居民工资，40 汇回国外股东。该厂对美国 GNP − GDP 的贡献是多少？', answer: -40, tol: 0.01, type: '计算', section: 'resident', why: 'GDP +100；GNP +60（工资），利润 40 是付给国外的初次收入。所以 GNP − GDP = −40。' },
  { q: '读第 8 节的图和表：2022→2023 美国政府净借出由 −975 变为 −2,201（十亿美元），私人 NL 由 −8 变为 +1,251，CA 由 −972 变为 −931。「政府赤字扩大使 CA 恶化」这个说法对吗？', options: ['对：赤字扩大了，所以 CA 一定恶化', '对：因为私人 NL 与 CA 同向变动', '错：政府赤字与 CA 在会计上毫无关系', '不能这样说：恒等式成立，但私人净借出同期大幅上升，吸收了赤字，CA 几乎不动；三个观测也不足以检验因果'], answer: 3, type: '图表阅读', section: 'realdata', why: '恒等式只给总和；2022→2023 私人 NL 上升约 1.26 万亿，使 CA 基本不变；2024 私人 NL 回落、赤字更大，CA 才明显恶化（约 −267）。选项 A 把恒等式当因果；选项 C 忽略了恒等式的会计关系。' },
  { q: '2024 年美国 GDP − GDI = 84.7bn（十亿美元）。这意味着什么？', options: ['GDI 有错，应当以 GDI 为准', '经济里有 84.7bn 未被记录的收入', '它是统计误差：两套数据源对同一概念量的测量之差；BEA 认为支出侧一般更可靠', '它是对外净收入支付'], answer: 2, type: '图表阅读', section: 'three-ways', why: '概念上 GDP = GDI；统计误差是测量量，不是经济量。对外净收入支付是 GNP − GDP = −35.9。' },
  { q: '下列哪一项会计入当年 GDP？', options: ['二手车交易的中介佣金 500 元', '二手车私人转手的成交价 1 万元', '用 1 亿元购买股票', '政府发放 1,000 亿元失业金'], answer: 0, type: '概念', section: 'boundary', why: '佣金是当期提供的服务；二手交易本身只转移所有权，买股票是金融资产交换，失业金是转移支付，都不是对当期生产的购买。' },
  { q: '为什么住户买债券不是投资 I，而企业购买新机器是 I？', options: ['债券更安全，所以不算投资', '企业才有资格投资', 'I 是对生产出来的资产的购买；债券是金融资产，买债券不改变住户的 NL，只改变资产构成（若是新发行债券，发行人的负债同时增加；二级市场买入只是与卖者换手）', '债券只能由银行购买'], answer: 2, type: '概念', section: 'sectors', why: '企业买新机器：I ↑，NL ↓（S 不变时）；住户买债券：S 与 I 不变，NL 不变。新发行债券的发行人负债增加（融资发生）；二级市场买入时资金给了原持有人，发行人负债不变。' },
  { q: '关于事后 (ex post) 与事前 (ex ante)，下列说法正确的是：', options: ['事前计划的 S 与 I 必须等于 CA', '恒等式只适用于封闭经济', '存货变动在事后恒等式里没有作用', '事后核算里 S = I + CA 一定成立（含意愿外存货变动作为平衡）；事前计划不必相等，价格、产出、利率、存货的调整使事后相等'], answer: 3, type: '概念', section: 'balances', why: '未意愿的存货积累是事后 I 的一部分，使事后账平衡。' },
  { q: '若 S 用总储蓄口径而 I 用净投资口径，S − I = CA 还成立吗？', options: ['成立', '不成立，差一个 CFC；必须总对总、净对净', '不成立，差一个统计误差', '只在 CA = 0 时成立'], answer: 1, type: '概念', section: 'resident', why: 'S_gross − I_gross = S_net − I_net；混用则差 CFC。' },
  { q: '（读表）2023 年美国私人 NL 与政府 NL 之和为 −949.2，CA 为 −931.4（十亿美元）。残差 CA − 和 是多少？', answer: 17.8, tol: 0.15, type: '图表阅读', section: 'realdata', why: '−931.4 − (−949.2) = +17.8，约占 CA 的 2%。其来源（统计误差、NIPA 与 ITA 的概念和覆盖差异、修订时点）本课未分解。' },
  { q: '一位住户在二级市场花 100 买入一张已发行的 10 年期国债，卖者是另一位住户。下列哪项正确？', options: ['政府的负债增加 100，政府净借入增加', '买者的 NL 下降 100', '不计佣金时，两位住户的 NL 与 GDP 都不变；政府的负债不变（佣金本身是增加值，由付费者的储蓄/NL 承担）', 'GDP 增加 100，因为发生了一笔 100 的交易'], answer: 2, type: '概念', section: 'circular', why: '二级市场只是证券换手：买者资产构成变（现金 → 国债），卖者相反；发行人（政府）的负债、各部门 NL、GDP 都不变。只有新发行才增加发行人的负债。' },
  { q: '示意 W2 中，银行与其他金融企业吸收存款 90，同时买入贷款 30、公司债 10、政府债 30 和外国资产 20。它自己的净借出 NL 是多少，这说明什么？', options: ['NL = +90：它把所有储蓄借了出去', 'NL = 0：负债增加 90 = 资产增加 90，它是通道；借出方与借入方的净额由住户、企业、政府、国外承担', 'NL = −90：它吸收存款，等于净借入', 'NL = +30：它赚了贷款的钱'], answer: 1, type: '概念', section: 'circular', why: 'NL = ΔFA − ΔL = 90 − 90 = 0。金融企业的资产与负债同时增加，自身不净借出也不净借入；它的利差和手续费是增加值，计入 GDP。' },
  { q: '（读图，第 6 节视图 3 与 4）住户存款 30 存入银行。同一笔交易在「债权与负债」视图里画成什么方向？', options: ['从银行指向住户：银行欠住户 30（银行的负债，住户的资产）', '从住户指向银行：住户欠银行 30', '没有这条边：存款不是债权', '从银行指向政府：银行把钱借给政府'], answer: 0, type: '图表阅读', section: 'circular', why: '资金从住户流向银行，债权方向相反：存款是银行对住户的负债，也是住户的金融资产。' }
];

const SOURCES = [
  { label: 'BEA, NIPA Handbook Chapter 2 "Fundamental Concepts"（2024 年 12 月版）', url: 'https://www.bea.gov/resources/methodologies/nipa-handbook/pdf/chapter-02.pdf', note: 'GDP 定义与三法、GDI、统计误差、居民、部门、账户 6/7、生产边界。已读全文，取阅日 2026-12-05' },
  { label: 'BEA, NIPA Handbook Chapter 7 "Change in Private Inventories"', url: 'https://www.bea.gov/resources/methodologies/nipa-handbook/pdf/chapter-07.pdf', note: '存货定义、波动性、IVA。已读定义段，取阅日 2026-12-05' },
  { label: 'UN et al., System of National Accounts 2008', url: 'https://unstats.un.org/unsd/nationalaccount/docs/SNA2008.pdf', note: '2.17 部门；2.113；2.137–2.144 GDP/GNI；3.96 非法活动；10.28–10.29 净借出。已读引用段，取阅日 2026-12-05' },
  { label: 'FRED：GDPA、GNPA、GDIA（BEA，年度，十亿美元）', url: 'https://fred.stlouisfed.org/data/GDPA.txt', note: '第 3 节 GDP/GNP/GDI；年度序列 FRED 最后更新 2026-09-30；数字会被修订' },
  { label: 'FRED：季度 PCEC、GPDI、GCE、NETEXP、EXPGS、IMPGS、FPI、CBI（BEA）', url: 'https://fred.stlouisfed.org/graph/fredgraph.csv?id=PCEC,GPDI,GCE,NETEXP,EXPGS,IMPGS,FPI,CBI', note: '支出构成（四季平均为本课作者计算）与存货变动；Data Updated 2026-11-25' },
  { label: 'FRED：W994RC1A027NBEA（私人净借出）与 AD01RC1A027NBEA（政府净借出）', url: 'https://fred.stlouisfed.org/data/W994RC1A027NBEA', note: '第 8 节；最后更新 2026-09-30；AD01RC1A027NBEA 见同站对应页面' },
  { label: 'FRED：IEABC（经常账户差额，BEA 国际交易账户，百万美元，季度）', url: 'https://fred.stlouisfed.org/graph/fredgraph.csv?id=IEABC', note: '第 8 节；本课将四个季度相加得年值；取阅日 2026-12-05' }
];

Atlas.register({
  gloss: {
    "R1": ["Relationship R1 (lesson 01.1)","关系 R1","本课关系总表 R1：各行业增加值 → GDP"],
    "R2": ["Relationship R2 (lesson 01.1)","关系 R2","本课关系总表 R2：最终支出 C+I+G+X−M → GDP"],
    "R3": ["Relationship R3 (lesson 01.1)","关系 R3","本课关系总表 R3：收入各项 W+(Tp−Sub)+GOS → GDI"],
    "R4": ["Relationship R4 (lesson 01.1)","关系 R4","本课关系总表 R4：GDP ↔ GDI"],
    "R5": ["Relationship R5 (lesson 01.1)","关系 R5","本课关系总表 R5：GDP → GNI（加净初次收入）"],
    "R6": ["Relationship R6 (lesson 01.1)","关系 R6","本课关系总表 R6：GNI − C − G（+净经常转移）→ 国民总储蓄"],
    "R7": ["Relationship R7 (lesson 01.1)","关系 R7","本课关系总表 R7：部门储蓄 − 投资（+资本转移）→ NL"],
    "R8": ["Relationship R8 (lesson 01.1)","关系 R8","本课关系总表 R8：全部部门 NL 之和 = 0"],
    "R9": ["Relationship R9 (lesson 01.1)","关系 R9","本课关系总表 R9：私人 NL + 政府 NL → CA"],
    "R10": ["Relationship R10 (lesson 01.1)","关系 R10","本课关系总表 R10：政府赤字 → CA 恶化（双赤字）"],
    "R11": ["Relationship R11 (lesson 01.1)","关系 R11","本课关系总表 R11：储蓄 → 投资"],
    "R12": ["Relationship R12 (lesson 01.1)","关系 R12","本课关系总表 R12：投资 → 需求 → 收入 → 储蓄"],
    "R13": ["Relationship R13 (lesson 01.1)","关系 R13","本课关系总表 R13：存货变动 → GDP"],
    "R14": ["Relationship R14 (lesson 01.1)","关系 R14","本课关系总表 R14：住户净借出 → 金融企业 → 其他部门净借入"],
    "R15": ["Relationship R15 (lesson 01.1)","关系 R15","本课关系总表 R15：金融资产买卖 → GDP"],
    "R16": ["Relationship R16 (lesson 01.1)","关系 R16","本课关系总表 R16：资本利得 → 储蓄/收入"],
    "R17": ["Relationship R17 (lesson 01.1)","关系 R17","本课关系总表 R17：国内生产 ↔ 居民口径"],
    "E1": ["Equation E1 (lesson 01.1)","方程 E1","本课方程 E1：支出法"],
    "E2": ["Equation E2 (lesson 01.1)","方程 E2","本课方程 E2：生产法"],
    "E3": ["Equation E3 (lesson 01.1)","方程 E3","本课方程 E3：收入法"],
    "E4": ["Equation E4 (lesson 01.1)","方程 E4","本课方程 E4：三法相等"],
    "E5": ["Equation E5 (lesson 01.1)","方程 E5","本课方程 E5：居民口径"],
    "E6": ["Equation E6 (lesson 01.1)","方程 E6","本课方程 E6：国民储蓄"],
    "E7": ["Equation E7 (lesson 01.1)","方程 E7","本课方程 E7：部门净借出"],
    "E10": ["Equation E10 (lesson 01.1)","方程 E10","本课方程 E10：金融账户"],
    "E8": ["Equation E8 (lesson 01.1)","方程 E8","本课方程 E8：国外部门与经常账户"],
    "E9": ["Equation E9 (lesson 01.1)","方程 E9","本课方程 E9：部门余额恒等式"],
    "M2": ["Mechanism M2 (lesson 01.1)","机制 M2","本课机制 M2：一笔收入的旅程，从 GDP 到 S − I"],
    "M3": ["Mechanism M3 (lesson 01.1)","机制 M3","本课机制 M3：储蓄形成金融资产，同时对应负债（经金融中介）"],
    "M4": ["Mechanism M4 (lesson 01.1)","机制 M4","本课机制 M4：政府赤字扩大后，谁来融资、之后会发生什么"],
    "M5": ["Mechanism M5 (lesson 01.1)","机制 M5","本课机制 M5：存货变动既是核算平衡项，又是行为变量"],
    "C1": ["Concept C1 (lesson 01.1)","概念 C1","本课概念表 C1：国内生产总值"],
    "C2": ["Concept C2 (lesson 01.1)","概念 C2","本课概念表 C2：增加值"],
    "C3": ["Concept C3 (lesson 01.1)","概念 C3","本课概念表 C3：总产出"],
    "C4": ["Concept C4 (lesson 01.1)","概念 C4","本课概念表 C4：中间消耗"],
    "C5": ["Concept C5 (lesson 01.1)","概念 C5","本课概念表 C5：最终支出"],
    "C6": ["Concept C6 (lesson 01.1)","概念 C6","本课概念表 C6：个人消费"],
    "C7": ["Concept C7 (lesson 01.1)","概念 C7","本课概念表 C7：总投资"],
    "C8": ["Concept C8 (lesson 01.1)","概念 C8","本课概念表 C8：存货投资"],
    "C9": ["Concept C9 (lesson 01.1)","概念 C9","本课概念表 C9：政府消费与总投资"],
    "C10": ["Concept C10 (lesson 01.1)","概念 C10","本课概念表 C10：出口、进口、净出口"],
    "C11": ["Concept C11 (lesson 01.1)","概念 C11","本课概念表 C11：国内总收入"],
    "C12": ["Concept C12 (lesson 01.1)","概念 C12","本课概念表 C12：雇员报酬"],
    "C13": ["Concept C13 (lesson 01.1)","概念 C13","本课概念表 C13：生产和进口税"],
    "C14": ["Concept C14 (lesson 01.1)","概念 C14","本课概念表 C14：营业盈余净额"],
    "C15": ["Concept C15 (lesson 01.1)","概念 C15","本课概念表 C15：固定资本消耗"],
    "C16": ["Concept C16 (lesson 01.1)","概念 C16","本课概念表 C16：统计误差"],
    "C17": ["Concept C17 (lesson 01.1)","概念 C17","本课概念表 C17：国民总收入"],
    "C18": ["Concept C18 (lesson 01.1)","概念 C18","本课概念表 C18：净国内产出"],
    "C19": ["Concept C19 (lesson 01.1)","概念 C19","本课概念表 C19：居民"],
    "C20": ["Concept C20 (lesson 01.1)","概念 C20","本课概念表 C20：制度部门"],
    "C21": ["Concept C21 (lesson 01.1)","概念 C21","本课概念表 C21：NIPA 混合部门"],
    "C22": ["Concept C22 (lesson 01.1)","概念 C22","本课概念表 C22：初次收入"],
    "C23": ["Concept C23 (lesson 01.1)","概念 C23","本课概念表 C23：经常转移 / 资本转移"],
    "C24": ["Concept C24 (lesson 01.1)","概念 C24","本课概念表 C24：可支配收入"],
    "C25": ["Concept C25 (lesson 01.1)","概念 C25","本课概念表 C25：储蓄"],
    "C26": ["Concept C26 (lesson 01.1)","概念 C26","本课概念表 C26：总储蓄 vs 净储蓄"],
    "C27": ["Concept C27 (lesson 01.1)","概念 C27","本课概念表 C27：净借出"],
    "C28": ["Concept C28 (lesson 01.1)","概念 C28","本课概念表 C28：金融工具交易"],
    "C29": ["Concept C29 (lesson 01.1)","概念 C29","本课概念表 C29：经常账户"],
    "C30": ["Concept C30 (lesson 01.1)","概念 C30","本课概念表 C30：金融中介"],
    "C31": ["Concept C31 (lesson 01.1)","概念 C31","本课概念表 C31：国外部门"],
    "W1": ["Worked example W1 (lesson 01.1)","算例 W1","本课面包价值链示意算例（虚构数字）：同一价值链用生产、支出、收入三法核对"],
    "W2": ["Worked example W2 (lesson 01.1)","算例 W2","本课五部门账户示意算例（虚构数字）：各部门储蓄、投资、净借出的核对"],
    "KT": ["Capital transfers","资本转移（本课记号 KT）","部门间无对价的资本性转移；净借出 NL = S + KT − I，教学算例中取 0"],
    "TR": ["Transfer payments","转移支付（本课记号 TR）","政府向住户等的无对价支付；政府储蓄 S_g = T − TR − G"],
    "IC": ["Intermediate consumption","中间消耗（本课记号 IC）","生产过程中耗用的、来自其他生产者的货物与服务；增加值 = 产出 − IC"],
    "VA": ["Value added","增加值","产出减中间消耗；各行业增加值加总得到 GDP"],
    "SD": ["Statistical discrepancy","统计误差（本课记号 SD）","按支出法与按收入法得到的 GDP 之差：SD ≡ GDP − GDI"],
    "DI": ["Disposable income","可支配收入（本课记号 DI）","税后可用于消费或储蓄的收入"],
    "FA": ["Financial assets","金融资产（本课记号 FA）","部门持有的金融资产存量；ΔFA 表示其变动"],
    "NFI": ["Net factor income from abroad","来自国外的净初次收入（本课记号 NFI）","本国居民从国外取得的初次收入减付给国外的初次收入；GNI = GDP + NFI"],
    "NCT": ["Net current transfers from abroad","来自国外的净经常转移（本课记号 NCT）","国民储蓄公式 S = GNI + NCT − C − G 中的一项；本课示意取 0"]
  },
  id: '01.1',
  summary: '一个面包怎样被三种方法算成同一个 GDP；从 GDP 到国民储蓄；五个部门的净借出怎样经由银行与市场相互抵消；为什么 S − I = CA 是恒等式而不是因果。',
  objectives: [
    '用生产、支出、收入三条路径算同一个 GDP，并解释为什么概念上相等、统计上差一个统计误差',
    '区分增加值、总产出与中间消耗，解释 GDP 为什么不重复计算，以及什么不在 GDP 里',
    '区分 GDP 与 GNI/GNP（地域 vs 居民）、总 vs 净，并做 GDP → GNI → 国民储蓄的换算',
    '说出五个制度部门的收入、用途、储蓄、投资，会算净借出 NL = S + KT − I',
    '读懂含银行、金融市场（一级/二级）与央行的五部门循环流：实物/收入/支出流与金融工具交易、债权与负债如何对应',
    '推导并使用 (S_p − I_p) + (S_g − I_g) = CA，说清它是事后恒等式而不是因果，并举出会被误读的例子',
    '读懂美国 2022–2024 的真实部门净借贷，说清数据的限制'
  ],
  prerequisites: [],
  blanchard: '本课主题与 Blanchard《Macroeconomics》8e 的内容相关；章节映射与小节内容本课未核实。',
  sections: [SEC_OVERVIEW, SEC_BOUNDARY, SEC_WAYS, SEC_RESIDENT, SEC_SECTORS, SEC_CIRC, SEC_BAL, SEC_DATA, SEC_PIT],
  quiz: QUIZ,
  sources: SOURCES,
  related: [{ id: '01.2', why: '存量、资产负债表与净财富：NL 是存量变化中由交易引起的部分' }, { id: '01.3', why: '名义 vs 实际 GDP、通胀、失业、潜在产出' }, { id: '02.1', why: '商品市场与乘数：谁决定 Y' }, { id: '06.1', why: '国际收支账户的细节与符号约定' }, { id: '08.1', why: '银行如何创造货币' }]
});
window.__lesson011 = { chain, sectorsNL, w2 };
})();
