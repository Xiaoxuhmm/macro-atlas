/* Lesson 06.2 — Global capital flows. Source of truth: docs/lessons/06.2-knowledge.md (data downloaded 2026-12-20; see sources) */
(function () {
const f = (x, d) => (+x).toFixed(d == null ? 2 : d);
const sg = (x, d) => (x > 0 ? '+' : '') + f(x, d == null ? 1 : d);
const LESSON_TITLES = { '01.1': '国民经济核算与部门关系', '01.2': '存量、流量与资产负债表', '02.4': '风险溢价与信用周期', '02.5': '金融危机', '05.1': '收益率曲线', '05.3': '跨期消费与投资', '06.1': '国际收支', '06.3': '汇率与平价条件', '06.4': '开放经济政策', '06.5': '汇率制度与三元悖论' };
const jump = (prefix, ids) => ({ type: 'custom', render(w, K) {
  const row = K.h('div', 'links', null, w);
  K.h('span', 'muted small', prefix, row);
  ids.forEach(id => { const b = K.h('button', 'link', `→ ${id} ${LESSON_TITLES[id]}`, row); b.type = 'button'; b.onclick = () => { location.hash = '#/' + id; }; });
} });

/* ---------- 两期小国模型（示意；E3）：pure functions, brute-force tested in docs/lessons/06.2-msgtest.js ---------- */
const Y1 = 100, ALPHA = 0.5;
function tp(p) { // p: {A, Yb, b, r(decimal)} → I1 = K2*, S1, CA1 ...
  const K2 = Math.pow(ALPHA * p.A / (1 + p.r), 1 / (1 - ALPHA));
  const Y2 = p.Yb + p.A * Math.pow(K2, ALPHA);
  const W = Y1 - K2 + Y2 / (1 + p.r), C1 = W / (1 + p.b), S = Y1 - C1;
  return { I: K2, S, CA: S - K2, C1, C2: p.b * (1 + p.r) * C1, Y2, W };
}
function rAut(p) { // closed-economy rate: CA(r)=0 by bisection on [-0.5, 3]; null if no sign change
  let lo = -0.5, hi = 3;
  if (tp(Object.assign({}, p, { r: lo })).CA > 0 || tp(Object.assign({}, p, { r: hi })).CA < 0) return null;
  for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (tp(Object.assign({}, p, { r: m })).CA < 0) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
function world(v) { // two blocs with weights w and 1-w; clearing: w·CA1(r) + (1-w)·CA2(r) = 0
  const b2 = v.b2 != null ? v.b2 : 0.96, P1 = { A: 7, Yb: 65, b: v.b1 }, P2 = { A: 7, Yb: 65, b: b2 }, w = v.w / 100;
  const CAw = r => w * tp(Object.assign({}, P1, { r })).CA + (1 - w) * tp(Object.assign({}, P2, { r })).CA;
  let lo = -0.5, hi = 3; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (CAw(m) < 0) lo = m; else hi = m; }
  const r = (lo + hi) / 2;
  return { r, ca1: tp(Object.assign({}, P1, { r })).CA, ca2: tp(Object.assign({}, P2, { r })).CA, ra1: rAut(P1), ra2: rAut(P2), P1, P2, w, CAw };
}
const shiftTxt = (c0, c1) => { const z = x => (Math.abs(x) < 1e-9 ? 0 : x); c0 = z(c0); c1 = z(c1); if (c1 > c0) return c0 < 0 ? (c1 < 0 ? '赤字缩小' : c1 === 0 ? '赤字消除' : '由赤字转为盈余') : (c0 === 0 ? '由平衡转为盈余' : '盈余扩大'); return c0 > 0 ? (c1 > 0 ? '盈余缩小' : c1 === 0 ? '盈余消除' : '由盈余转为赤字') : (c0 === 0 ? '由平衡转为赤字' : '赤字扩大'); };
const nwBank = (v, d) => v.k - (100 - v.k) * (v.fp / 100) * (d / 100); // 示意：资产 100（全为本币、价值不变），净值 k，外币负债占负债 fp%，本币贬值 d%

/* ---------- 真实数据（WDI/IMF/FRED 下载于 2026-12-20）---------- */
const US = [ // 年, CA, GIN, GOUT_ex（十亿美元，IMF BOP，2003–2024 逐年；GOUT_ex 不含衍生品净额与官方储备）
  [2003, -510, 912, 373], [2004, -623, 1601, 1061], [2005, -736, 1277, 577], [2006, -803, 2120, 1327], [2007, -721, 2190, 1563], [2008, -677, 462, -322], [2009, -363, 326, 79], [2010, -413, 1391, 957], [2011, -434, 984, 477], [2012, -395, 632, 167], [2013, -322, 1052, 629], [2014, -351, 1109, 869], [2015, -391, 503, 150], [2016, -380, 707, 334], [2017, -349, 1559, 1164], [2018, -419, 712, 425], [2019, -404, 832, 311], [2020, -590, 1622, 946], [2021, -855, 1978, 1077], [2022, -972, 1553, 756], [2023, -931, 1959, 949], [2024, -1199, 1871, 722]];
const THA = [ // 年, CA, GIN, D, P, O, GOUT_ex, 储备净增(IMF R_F), EO, GDP（十亿美元）
  [1994, -8.1, 14.0, 1.4, 2.7, 9.9, 1.8, 4.2, 0.1, 146.7], [1995, -13.6, 25.4, 2.1, 4.1, 19.3, 3.5, 7.2, -1.1, 169.3], [1996, -14.7, 17.9, 2.3, 3.7, 11.8, -1.6, 2.2, -2.6, 183.0],
  [1997, -3.0, -0.8, 3.9, 4.6, -9.2, 2.9, -9.9, -3.2, 150.2], [1998, 14.2, -6.5, 7.3, 0.3, -14.1, 3.5, 1.4, -2.8, 113.7], [1999, 12.4, -5.7, 6.1, -0.1, -11.7, 2.2, 4.6, 0.0, 126.7]];
const INC = [ // WDI：各收入组 CA/GDP（%，窗口内国年之和之比）：[窗口, 窗口中点, [高收入, 中高收入, 中低收入, 低收入]]
  ['1990–99', 1994.5, [-0.49, -1.31, -1.39, -2.69]], ['2000–09', 2004.5, [-0.59, 2.31, 0.86, -4.44]], ['2010–19', 2014.5, [0.70, 0.10, -2.01, -8.83]], ['2020–24', 2022, [0.25, 0.96, -1.40, -6.58]]];
const TIPS = [ // FRED DFII10 年均（%），日度非缺失值的算术平均；2026 为 1 月 2 日至 12 月 17 日
  [2003, 2.06], [2004, 1.83], [2005, 1.81], [2006, 2.31], [2007, 2.29], [2008, 1.77], [2009, 1.66], [2010, 1.15], [2011, 0.55], [2012, -0.48], [2013, 0.07], [2014, 0.44], [2015, 0.45], [2016, 0.27], [2017, 0.46], [2018, 0.83], [2019, 0.4], [2020, -0.6], [2021, -0.91], [2022, 0.43], [2023, 1.68], [2024, 1.94], [2025, 1.96], [2026, 2.28]];
const FH23 = [ // 2010–19 平衡样本：国家, S/Y, I/Y, CA/Y（%，十年算术平均；WDI）
  ['希腊', 8.8, 13.0, -3.8], ['哥斯达黎加', 14.3, 18.8, -3.6], ['英国', 14.7, 18.1, -3.4], ['葡萄牙', 15.7, 17.2, -1.1], ['哥伦比亚', 17.7, 22.4, -4.0], ['美国', 18.4, 20.6, -2.2],
  ['意大利', 19.3, 18.4, 0.8], ['墨西哥', 19.3, 23.5, -1.6], ['加拿大', 20.3, 23.9, -2.9], ['西班牙', 20.7, 19.7, 1.0], ['冰岛', 21.2, 18.1, 3.1], ['法国', 21.6, 22.0, -0.6],
  ['智利', 21.8, 25.4, -3.5], ['芬兰', 22.3, 23.5, -1.1], ['以色列', 25.7, 23.1, 2.5], ['瑞典', 27.1, 23.5, 3.9], ['土耳其', 27.1, 30.3, -3.7], ['荷兰', 27.3, 19.9, 7.4],
  ['德国', 27.3, 20.3, 7.4], ['丹麦', 27.5, 20.4, 7.1], ['挪威', 31.9, 25.7, 8.4], ['瑞士', 34.9, 26.9, 7.8], ['韩国', 35.1, 31.1, 4.3]];
const ols = (() => { const n = FH23.length, ms = FH23.reduce((a, r) => a + r[1], 0) / n, mi = FH23.reduce((a, r) => a + r[2], 0) / n; let sxy = 0, sxx = 0; FH23.forEach(r => { sxy += (r[1] - ms) * (r[2] - mi); sxx += (r[1] - ms) ** 2; }); const b = sxy / sxx; return { b, a: mi - b * ms }; })();

Atlas.register({
  id: '06.2',
  gloss: {
    GIN: ['Gross inflow (this lesson)', '总流入（本课记号）', '本课：非居民对本国的金融负债净发生额（IMF 称 net incurrence of liabilities），占 GDP 或美元量；可为负（非居民净撤出）；含官方部门负债。本课选定的记号，不是 IMF 术语。'],
    GOUT: ['Gross outflow (this lesson)', '总流出（本课记号）', '本课：居民对外金融资产净获得额，含官方储备增加（IMF 称 net acquisition of financial assets）；可为负（居民回收境外资产）。数据表若不含储备与衍生品会写“GOUT_ex”。'],
    GOUT_ex: ['GOUT excluding reserves and derivatives', '总流出（不含储备与衍生品）', '本课数据表：只取直接投资、证券投资与其他投资三项的资产净获得额，因此不含官方储备与衍生品净额。'],
    NKI: ['Net capital inflow (this lesson)', '净资本流入（本课记号）', '本课：NKI ≡ GIN − GOUT，忽略资本账户与误差遗漏时约等于 −CA（= I − S）。正值表示对外净借入。'],
    KA: ['Capital account balance', '资本账户差额', '国际收支中的资本转移与非生产非金融资产净额，通常很小；与 06.1 同义。'],
    EO: ['Net errors and omissions', '净误差与遗漏', '国际收支的统计残差，使 CA + KA + EO = FA 成立；不是经济量。'],
    FA: ['Financial account balance', '金融账户差额', '金融资产净获得减负债净发生（含储备与衍生品净额）；FA > 0 表示对外净借出。本课以 FA = GOUT − GIN（含储备）。与 06.1 同义。'],
    NIL: ['Net incurrence of liabilities', '负债净发生额', 'IMF 国际收支中对外负债的净增加，本课记作 GIN。'],
    NAFA: ['Net acquisition of financial assets', '金融资产净获得额', 'IMF 国际收支中对外金融资产的净增加，本课记作 GOUT。'],
    FDI: ['Foreign Direct Investment', '外国直接投资', '对企业取得持久控制性权益的跨境投资（BoP 的“直接投资”项）；只是总流入的一类。'],
    BoP: ['Balance of Payments', '国际收支', '一国居民与非居民之间交易的系统记录；详见 06.1。'],
    BPM6: ['Balance of Payments Manual, 6th edition', 'IMF《国际收支手册》第六版', 'IMF 国际收支统计的记账口径；本课的 IMF BOP 数据按此口径。'],
    SBA: ['Stand-By Arrangement', '备用安排', 'IMF 的一种贷款安排：成员国在约定期限内、满足条件下可提取一定额度的资金。'],
    SDR: ['Special Drawing Right', '特别提款权', 'IMF 的记账单位，价值由一篮子货币决定；新闻稿同时给出其美元近似值。'],
    HC1: ['Heteroskedasticity-consistent standard error, version 1', '异方差稳健标准误（HC1）', '对普通最小二乘的标准误做异方差修正并乘 n/(n−2) 的小样本调整；描述估计的离散程度，不是显著性检验结论。'],
    FH: ['Feldstein–Horioka', '费尔德斯坦–堀冈', '指 1980 年提出的横截面检验与由此命名的“之谜”。'],
    A: ['A (investment technology, this lesson)', '投资技术参数（本课）', '本课两期模型 Y2 = Ȳ2 + A·K2^α 中资本的生产率；越大，投资机会越好。不是 05.3 的期初净资产，也不是自主支出。'],
    e: ['e (exchange rate, local per foreign)', '汇率 e = 本币/外币', '本币对外币的价格：e 上升 = 本币贬值，与 06.1 一致。本课只用于估值示意，汇率决定在 06.3。'],
    ui: ['ui (regression residual)', '回归残差', '第 i 国 I/Y 对 S/Y 回归的残差；与汇率 e 无关。'],
    b_FH: ['Feldstein–Horioka coefficient (this lesson)', 'F–H 回归斜率（本课记号）', 'I/Y 对 S/Y 的横截面回归斜率；相关的度量，不是资本流动程度的结构参数。'],
    r_aut: ['Autarky (closed-economy) interest rate', '封闭经济利率', '使 S = I（CA = 0）的世界利率；本课两期模型里 CA(r) = 0 的解。'],
    Rd: ['Reserve drawdown', '储备动用', '本课：官方储备动用额（% GDP），使总流出 GOUT 下降。'],
    Rp: ['Repatriation by residents', '居民资金回流', '本课：居民把境外资产变现带回的额度（% GDP），使 GOUT 下降。'],
    fp: ['Foreign-currency share of liabilities', '外币负债占比', '本课示意：银行负债中外币负债所占比例（%）。'],
    'β1': ['β of bloc 1', '集团 1 的贴现因子', '本课两集团模型中集团 1 的贴现因子；越大越耐心。'],
    'β2': ['β of bloc 2', '集团 2 的贴现因子', '本课两集团模型中集团 2 的贴现因子，固定为 0.96。'],
    'R²': ['R-squared', '决定系数', '回归拟合优度，介于 0 与 1；不是斜率大小，也不是因果强度。'],
    'CA/Y': ['Current account as a share of GDP', '经常账户占 GDP 比例', 'CA 除以 Y（GDP 或收入）；本课也写作 CA/GDP。'],
    'NIIP/Y': ['NIIP as a share of GDP', '国际投资头寸净额占 GDP 比例', 'NIIP 除以 Y（GDP）；本课稳态公式里记作 b。'],
    'I/Y': ['Investment as a share of GDP', '投资占 GDP 比例', '国内总投资除以 Y（GDP）；F–H 回归的因变量。'],
    'S/Y': ['Saving as a share of GDP', '储蓄占 GDP 比例', '国民总储蓄除以 Y（GDP）；F–H 回归的自变量。'],
    TIPS: ['Treasury Inflation-Protected Securities', '美国通胀保值国债', '本金随 CPI 调整的美国国债；其收益率常被用作实际利率的市场度量。'],
    DFII10: ['FRED series DFII10', '10 年期 TIPS 固定期限收益率', 'FRED 序列：美国 10 年期通胀指数国债的市场收益率（日度，%），自 2003 年起。'],
    BOP: ['Balance of Payments (statistics)', '国际收支（统计）', 'IMF 国际收支统计数据库（本课“IMF BOP”）；与 BoP 同义。'],
    STA: ['IMF.STA (SDMX agency identifier)', 'IMF 数据流标识中的机构段', '出现在 SDMX 标识 IMF.STA:BOP 中，指明所用的 IMF 国际收支数据流；本课只作版本引用。'],
    SDMX: ['Statistical Data and Metadata eXchange', '统计数据与元数据交换标准', 'IMF 新数据接口所用的数据交换标准；本课只用它下载数据。'],
    'OECD-38': ['OECD members (38 countries)', 'OECD 38 个成员国', '本课指 38 个 OECD 成员（2021-05 哥斯达黎加加入后）；名单经 Wikipedia 二手核对，官网未能直取。'],
    'NB/97/12': ['IMF News Brief No. 97/12', 'IMF 新闻简报 97/12', '1997-07-02 的 IMF 新闻简报，载明泰国自该日起改为管理浮动。'],
    E4: ['E4 (this lesson)', '本课 E4：世界层面出清', 'ΣS(r) = ΣI(r)，即世界 ΣCA ≡ 0；均衡条件。'],
    E6: ['E6 (this lesson)', '本课 E6：NIIP 稳态', 'CA/Y = g·NIIP/Y（NIIP 稳定、忽略估值）。'],
    E7: ['E7 (this lesson)', '本课 E7：突然中断账务', 'ΔCA = φ·GIN0 − Rd − Rp；恒等式。'],
    E9: ['E9 (lesson 01.1)', '01.1 的 E9', '01.1 中推出的恒等式 S − I = CA。'],
    GIN0: ['GIN before the stop', '突前总流入', '突然中断前的 GIN（% GDP）。'],
    GIN1: ['GIN after the stop', '突后总流入', 'GIN1 = (1−φ)·GIN0。'],
    GOUT0: ['GOUT before the stop', '突前总流出', '突然中断前的 GOUT（含储备，% GDP）。'],
    GOUT1: ['GOUT after the stop', '突后总流出', 'GOUT1 = GOUT0 − Rd − Rp。'],
    CA0: ['CA before the stop', '突前经常账户', 'CA0 = GOUT0 − GIN0。'],
    CA1: ['CA in period 1 / after the stop', '第一期（或突后）经常账户', '两期模型：CA1 = S1 − I1；突然中断：CA1 = GOUT1 − GIN1。'],
    CA2: ['CA of bloc 2', '集团 2 的 CA', '本课世界模型里集团 2 的经常账户。'],
    I1: ['I1 (first-period investment)', '第一期投资', '两期模型里的投资，I1 = K2。'],
    I2: ['I2 (investment of bloc 2)', '集团 2 的投资', '本课世界模型里集团 2 的投资。'],
    K1: ['K1 (first-period capital)', '第一期资本', '两期模型里的初始资本，归一化为 0。'],
    K2: ['K2 (second-period capital)', '第二期资本', 'K2 = I1，资本一期后耗尽。'],
    Y1: ['Y1 (first-period income)', '第一期收入', '两期模型的第一期收入，取 100。'],
    Y2: ['Y2 (second-period income)', '第二期收入', 'Y2 = Ȳ2 + A·K2^α。'],
    'Y2/': ['Y2 divided by (1+r)', '第二期收入的现值', '写作 Y2/(1+r)：按世界实际利率折现。'],
    C1: ['C1 (first-period consumption)', '第一期消费', '两期模型的 C1 = W/(1+β)。'],
    C2: ['C2 (second-period consumption)', '第二期消费', 'C2 = β(1+r)·C1。'],
    'C2/': ['C2 divided by (1+r)', '第二期消费的现值', '写作 C2/(1+r)。'],
    'NY.GNS.ICTR.ZS': ['WDI: Gross savings (% of GDP)', 'WDI：国民总储蓄（% GDP）', '世界银行 WDI 指标；总储蓄 = 国民总收入 − 总消费 + 净转移。'],
    'NE.GDI.TOTL.ZS': ['WDI: Gross capital formation (% of GDP)', 'WDI：资本形成总额（% GDP）', '世界银行 WDI 指标；含固定资本形成与存货变动。'],
    'BN.CAB.XOKA.GD.ZS': ['WDI: Current account balance (% of GDP)', 'WDI：经常账户差额（% GDP）', '世界银行 WDI 指标；按当前元数据为商品、服务、收入与转移的差额。'],
    'BN.CAB.XOKA.CD': ['WDI: Current account balance (BoP, current US$)', 'WDI：经常账户差额（现价美元）', '世界银行 WDI 指标；按当前元数据为商品、服务、收入与转移的差额。'],
    'BN.CAB.XOKA': ['WDI: Current account balance (series family)', 'WDI：经常账户差额（系列）', '上述两个经常账户指标的共同前缀。'],
    'NY.GDP.MKTP.CD': ['WDI: GDP (current US$)', 'WDI：GDP（现价美元）', '世界银行 WDI 指标。'],
    'NY.GDP.MKTP.KD.ZG': ['WDI: GDP growth (annual %)', 'WDI：GDP 增长率（年，%）', '世界银行 WDI 指标（实际 GDP 增速）。'],
    'FI.RES.TOTL.CD': ['WDI: Total reserves (includes gold, current US$)', 'WDI：总储备（含黄金，现价美元）', '世界银行 WDI 指标。'],
    'PA.NUS.FCRF': ['WDI: Official exchange rate (LCU per US$, period average)', 'WDI：官方汇率（本币/美元，期间平均）', '世界银行 WDI 指标；本课泰国的 e = 泰铢/美元。'],
    'FD.AST.PRVT.GD.ZS': ['WDI: Domestic credit to private sector by banks (% of GDP)', 'WDI：银行对私人部门的国内信贷（% GDP）', '世界银行 WDI 指标。']
  },
  summary: '把 06.1 的恒等式 CA ≡ S − I 放进行为与证据：区分净流与总流；用两期小国模型说明偏好与投资机会如何决定储蓄、投资与 CA；检验 Feldstein–Horioka 之谜并列出“高相关≠不流动”的替代解释；介绍 Lucas 悖论与全球储蓄过剩、安全资产需求这两个假说；再用 1997 年泰国的真实数据看总流入骤降（sudden stop）的账务与放大。',
  objectives: [
    '区分净流（NKI ≈ −CA）与总流（GIN、GOUT），并用美国 2007→2008 的数据说明“总流入暴跌”不等于净流变化',
    '用两期小国模型推出 I 由 (A, r) 决定、S 由 (β, 一生财富) 决定，并判断 β、A、Ȳ2、r 变化时 CA 的方向',
    '陈述 Feldstein–Horioka 检验的逻辑，读懂 23 国平衡样本在不同窗口的 b_FH，并列出至少 4 个“b_FH 高 ≠ 资本不流动”的替代解释',
    '说明 Lucas 悖论、全球储蓄过剩与安全资产需求为何是对数据的解释假说，哪些部分是恒等式、哪些是行为假设',
    '用 ΔCA = φ·GIN0 − Rd − Rp 说明突然中断时缺口由谁承担，并读懂泰国 1996→1998 的 IMF/世界银行数据',
    '说明资本流入通过信贷、币种与期限错配影响国内金融，以及逆转时的两个正反馈'
  ],
  prerequisites: ['01.1', '01.2', '06.1', '05.3'],
  blanchard: 'Blanchard《Macroeconomics》8e 讲授的“开放经济中的储蓄、投资与经常账户，国际资本流动与金融开放”一类主题范围（本课未查阅原文，章节号未核实，只按主题对应；记号 GIN、GOUT、NKI、b_FH 为本课选定，推导步骤与数值例是自行写出）',
  sections: [
    /* ============ 1. overview ============ */
    { id: 'map', title: '整体地图：谁在流动、为什么流动、流动会怎样结束', lead: '06.1 已经给出会计恒等式：CA ≡ S − I。本课追问三件事：一国的储蓄与投资为何不相等（行为）；资本流动的“净”与“总”有何不同（度量）；总流入突然收缩时会发生什么（脆弱性）。',
      blocks: [
        { type: 'diagram', title: '本课系统总览', question: '储蓄与投资如何通过净流与总流进入 CA？哪些因素会让总流入突然收缩，收缩又怎样回到国内金融？', caption: '读图（手机上可能需左右滑动）：偏好与投资机会决定 S 与 I，二者之差是 CA ≡ S − I，NKI ≡ GIN − GOUT ≈ −CA；风险冲击使 GIN 骤降（突然中断），经资产负债表恶化与国内信贷错配再回到 GIN。虚线是恒等式或度量，实线才是行为因果。',
          w: 860, h: 610, fontSize: 15,
          nodes: [
            { id: 'pref', x: 130, y: 60, w: 160, label: '偏好与预期收入', sub: 'β、Ȳ2', kind: 'var', goto: 'twoperiod', info: { what: '消费者的耐心（贴现因子 β）与对未来非资本收入 Ȳ2 的预期；决定一生财富如何分配到现在与未来。', formula: 'C1 = W/(1+β)（对数效用）', assumption: '两期、对数效用、可按世界利率借贷（05.3）。', counter: '有借贷约束的家庭不能按预期借款，消费取决于当期收入。' } },
            { id: 'opp', x: 400, y: 60, w: 160, label: '投资机会与世界 r', sub: 'A、r', kind: 'var', goto: 'twoperiod', info: { what: '资本的生产率 A 与世界实际利率 r：它们共同决定值得做的投资量。', formula: 'I1 = [αA/(1+r)]^(1/(1−α))', assumption: '小国：r 给定；资本一期后耗尽；规模报酬递减 α = 0.5（示意）。', counter: '大国的投资会影响世界 r（见“全球储蓄过剩”一节）。' } },
            { id: 'glut', x: 670, y: 60, w: 170, label: '全球储蓄过剩 / 安全资产需求', sub: '假说', kind: 'shock', goto: 'glut', info: { what: '两个解释 2000 年代美国赤字与（据称）低实际利率的假说：新兴与资源出口经济体的储蓄上升（Bernanke 2005），或金融发展落后地区缺少可持有的好资产（Caballero–Farhi–Gourinchas 2008）。', assumption: '世界 S(r) = I(r) 出清；摘要级核实。', counter: 'CA 数据与这些假说相容但不能识别它们；实际利率下降还有货币政策、增长预期、人口等其他解释。', pitfall: '它们是假说，不是已证事实。' } },
            { id: 'S', x: 130, y: 190, w: 160, label: '国民总储蓄 S', sub: '流量', kind: 'var', goto: 'twoperiod', info: { what: '国民总收入加净转移减消费与政府支出（01.1）。', formula: 'S = Y − C1（两期模型中，G = 0）', assumption: '两期模型里 G、转移与净要素收入都设为 0 的简化。', counter: '数据里 S − I 与 CA 不严格相等：OECD 2000–2023 国年中 S − I − CA 的最大绝对偏差 10.79 个百分点（WDI）。' } },
            { id: 'I', x: 670, y: 190, w: 160, label: '国内总投资 I', sub: '流量', kind: 'var', goto: 'twoperiod', info: { what: '固定资本形成与存货变动（01.1）。', formula: 'I1 = K2*', assumption: '同上。', counter: '融资摩擦使 I 与国内 S 绑定（见 F–H 一节）。' } },
            { id: 'fh', x: 400, y: 190, w: 160, label: '横截面 b_FH', sub: 'I/Y 对 S/Y 回归', kind: 'outcome', goto: 'fh', info: { what: 'I/Y 对 S/Y 的横截面回归斜率；它是相关的度量，不是资本流动程度的结构参数。', formula: '(I/Y)i = a + b_FH·(S/Y)i + ui', assumption: '窗口平均；OLS。', counter: '共同冲击、政策反应、偿付约束、大国与摩擦都能使它为正；A 的变化会使它为负。若数据严格满足 S − I = CA，则 b_FH = 1 − b_CA（b_CA 为 CA/Y 对 S/Y 的斜率）；WDI 的 S − I − CA 不为零（OECD 2000–23 国年共 900 个观测里最大绝对偏差 10.79 个百分点；2010–19 平衡 23 国十年平均样本里最大为 2.61，墨西哥）。该样本 b_FH = 0.478，按 WDI 的 BN.CAB.XOKA.GD.ZS 算出 b_CA = 0.516、1 − b_CA = 0.484，相近但不相等。' } },
            { id: 'CA', x: 130, y: 320, w: 160, label: '经常账户 CA', sub: 'CA ≡ S − I', kind: 'outcome', goto: 'netgross', info: { what: '正 = 盈余 = 对外净借出。是 S 与 I 之差，不是资本流动的原因。', formula: 'CA ≡ S − I', assumption: '事后核算（01.1 E9；06.1）。', counter: '同一等式可读作“外国储蓄融资了本国投资”或“本国低储蓄导致赤字”，恒等式不分先后。' } },
            { id: 'NKI', x: 400, y: 320, w: 160, label: '净资本流入 NKI', sub: 'GIN − GOUT', kind: 'outcome', goto: 'netgross', info: { what: '总流入减总流出。KA 与 EO 很小时约等于 −CA。', formula: 'NKI ≡ GIN − GOUT ≈ −CA', assumption: 'CA + KA + EO ≡ GOUT − GIN（BPM6 记账）。', counter: 'EO 不小的年份二者有差：泰国 1997 CA −3.02、EO −3.22（十亿美元）。' } },
            { id: 'GIN', x: 670, y: 320, w: 160, label: '总流入 GIN', sub: '可为负', kind: 'var', goto: 'netgross', info: { what: '非居民对本国的净买入与净放贷（负债净发生额）。是流量，不是存量 NIIP。', formula: 'GIN ≡ GIN_D + GIN_P + GIN_O', assumption: 'D 直接投资、P 证券投资、O 其他投资（主要是贷款与存款）。', counter: '非居民净撤出时 GIN < 0（泰国 1997：−0.8 十亿美元）。' } },
            { id: 'GOUT', x: 400, y: 450, w: 160, label: '总流出 GOUT', sub: '含官方储备', kind: 'var', goto: 'netgross', info: { what: '居民对外金融资产净增，含官方储备增加。居民回收境外资产时为负。', formula: 'GOUT ≡ GOUT_D + GOUT_P + GOUT_O + 衍生品 + ΔReserves', assumption: '同 GIN。', counter: '美国 2008 年 GOUT_ex 为 −3220 亿美元：居民在回收对外资产。' } },
            { id: 'fin', x: 130, y: 450, w: 160, label: '国内信贷与错配', sub: '币种 · 期限', kind: 'var', goto: 'finance', info: { what: '资本流入通过银行扩张信贷，并可能累积币种错配（外币负债、本币资产）与期限错配（短借长贷）。', assumption: '银行借外债放本币贷款；监管宽松。', counter: '流入以 FDI 与股权为主时信贷效应弱，也难以迅速撤出。' } },
            { id: 'stop', x: 670, y: 450, w: 160, label: '突然中断', sub: 'GIN 骤降', kind: 'outcome', goto: 'stop', info: { what: '总流入大幅且快速下降（Calvo 1998 系统讨论了这一现象，摘要级），常伴经常账户被迫调整（CA 上升）与产出下降。本课的操作性说法：GIN 的急剧下降，而不是净流下降。', formula: 'ΔCA = φ·GIN0 − Rd − Rp', assumption: 'E7 恒等式；本课不判定原因。', counter: '美国 2008 年 GIN −79% 而净流未降，不是突然中断。' } },
            { id: 'risk', x: 670, y: 560, w: 160, label: '风险冲击', sub: '全球风险↑ / 本国冲击', kind: 'shock', info: { what: '避险情绪上升、全球利率上升或本国政治与金融冲击；摘要级文献（Forbes–Warnock 2012）称全球风险与极端流量事件的关联较强，国内因素通常较弱。', assumption: '触发条件各时期不稳定。', counter: '泰国 1997 年的触发是基本面、传染还是自我实现，文献有分歧，本课不选择。' } }
          ],
          edges: [
            { id: 'pref_S', from: 'pref', to: 'S', kind: 'causal', label: '＋ 更耐心', labelAt: 0.5, info: { what: '更耐心（β 更大）使 C1 下降、S 上升。', sign: '＋', horizon: '一期（跨期选择）', assumption: '小国、完全资本流动、对数效用。', counter: '大国使 r 内生，部分抵消；借贷约束者无法调整。' } },
            { id: 'opp_I', from: 'opp', to: 'I', kind: 'causal', label: '机会 ＋　利率 −', labelAt: 0.5, info: { what: 'A 越大、世界 r 越低，最优投资越多。', sign: 'A：＋；r：−', horizon: '一期', formula: 'I1 = [αA/(1+r)]^(1/(1−α))', assumption: '新古典投资（现值最大化）。', counter: '融资摩擦使投资依赖国内储蓄；不确定与不可逆时企业可能等待。' } },
            { id: 'opp_S', from: 'opp', to: 'S', kind: 'causal', label: '− 经 W', labelAt: 0.55, info: { what: 'A ↑ 使一生财富 W 上升、C1 上升、S 下降：与 I 的反应方向相反。', sign: '−', horizon: '一期', assumption: '同上；可借贷。', counter: '借贷约束下消费不增，S 不降；这是 b_FH 在模型里可为负的原因。' } },
            { id: 'S_CA', from: 'S', to: 'CA', kind: 'identity', label: '＋', labelAt: 0.5, info: { what: 'CA ≡ S − I：S 上升（I 不变）则 CA 上升。恒等式，不说明谁先动。', sign: '＋', horizon: '同一期', assumption: '同一期核算。', counter: '事后恒等不是因果；因果在“偏好与投资机会”那一层。' } },
            { id: 'I_CA', from: 'I', to: 'CA', kind: 'identity', label: '−', labelAt: 0.82, info: { what: 'I 上升（S 不变）则 CA 下降。', sign: '−', horizon: '同一期', assumption: '同上。', counter: '如果投资的回报超过借款成本，CA 赤字不一定是坏事（A ↑ 的情形）。' } },
            { id: 'CA_NKI', from: 'CA', to: 'NKI', kind: 'identity', label: 'NKI ≈ −CA', labelAt: 0.5, info: { what: 'CA 与 NKI 是同一件事的两面：对外净借出的反面是净资本流入为负。', formula: 'CA + KA + EO ≡ GOUT − GIN；NKI ≡ GIN − GOUT', sign: '−（恒等）', assumption: 'KA、EO 小。', counter: 'EO 不小的年份二者有差。' } },
            { id: 'GIN_NKI', from: 'GIN', to: 'NKI', kind: 'identity', label: '＋', labelAt: 0.5, info: { what: '净流 = 总流入 − 总流出。', formula: 'NKI ≡ GIN − GOUT', sign: '＋', horizon: '同一期', assumption: '定义。', counter: '总流入变了，只要总流出同方向同幅度变化，净流可以不变（美国 2008）。' } },
            { id: 'GOUT_NKI', from: 'GOUT', to: 'NKI', kind: 'identity', label: '−', labelAt: 0.75, info: { what: '居民对外净买入越多，净资本流入越少。', formula: 'NKI ≡ GIN − GOUT', sign: '−', horizon: '同一期', assumption: '定义。', counter: '居民回收境外资产（GOUT ↓）会抵消外国人的撤出。' } },
            { id: 'S_fh', from: 'S', to: 'fh', kind: 'measure', label: '度量', info: { what: '度量关系，不是因果：b_FH 是把各国 I/Y 对 S/Y 回归得到的斜率，S 是自变量。', formula: '(I/Y)i = a + b_FH·(S/Y)i + ui', assumption: '窗口平均；每国一个点。', counter: '回归斜率只描述相关，不是资本流动程度的参数。' } },
            { id: 'I_fh', from: 'I', to: 'fh', kind: 'measure', label: '度量', info: { what: '度量关系，不是因果：I 是回归的因变量。', formula: '(I/Y)i = a + b_FH·(S/Y)i + ui', assumption: '同上。', counter: '同上。' } },
            { id: 'glut_I', from: 'glut', to: 'I', kind: 'causal', label: '假说：世界 r↓', labelAt: 0.55, info: { what: '若全球储蓄上升使世界 r 下降，则其他国家（如美国）投资相对储蓄更高。这是假说内容。', sign: 'r：−；其他国家 CA：−', horizon: '数年', assumption: 'Bernanke (2005) 的叙述（摘要级核实，全文未读）。', counter: '本课只有一条美国 10 年 TIPS 序列（2003 年起，无 1990 年代对照），不足以检验。' } },
            { id: 'GIN_fin', from: 'GIN', to: 'fin', kind: 'causal', label: '＋ 信贷', via: [[600, 372], [190, 394]], labelAt: 0.3, info: { what: '总流入（尤其银行借外债）上升使国内信贷扩张。', sign: '＋', horizon: '数季–数年', assumption: '银行用外币借入、本币放贷；监管宽松。', counter: '若流入主要是 FDI 且进入可贸易部门，信贷效应弱。', example: '泰国银行对私人部门信贷/GDP：83.4%（1990）→ 146.3%（1996）（WDI）。' } },
            { id: 'fin_CA', from: 'fin', to: 'CA', kind: 'causal', label: '− 需求·进口', labelAt: 0.5, info: { what: '信贷与资产价格上升抬高国内需求与进口，CA 下降（赤字扩大）。', sign: '−', horizon: '数季', assumption: '汇率不立即调整。', counter: '汇率制度、通胀与产出缺口会改变结果（06.3–06.5）。', example: '泰国 CA/GDP −5.5%（1994）→ −8.0%（1995、1996）。' } },
            { id: 'risk_GIN', from: 'risk', to: 'GIN', kind: 'causal', label: '− 总流入↓', via: [[800, 560], [800, 320]], labelAt: 0.66, info: { what: '避险或冲击使非居民撤出，总流入下降。', sign: '−', horizon: '数周–数季', assumption: '摘要级文献（Forbes–Warnock 2012）。', counter: '各时期不稳定；流入以 FDI/股权为主时降幅小。' } },
            { id: 'GIN_stop', from: 'GIN', to: 'stop', kind: 'identity', label: '定义：φ↑', labelAt: 0.5, info: { what: '“突然中断”在本课指总流入骤降：φ 是总流入下降的比例。', formula: 'GIN1 = (1−φ)·GIN0', assumption: '操作性定义；识别规则在文献中各异。', counter: '总流入下降不必构成“中断”：美国 2008 年 GIN −79% 但净流未降。' } },
            { id: 'stop_GOUT', from: 'stop', to: 'GOUT', kind: 'identity', label: '− Rd、Rp', labelAt: 0.5, info: { what: '缺口可由官方储备动用（Rd）与居民资金回流（Rp）填补：二者都使 GOUT 下降。', formula: 'GOUT1 = GOUT0 − Rd − Rp', sign: '−', horizon: '即期（季度）', assumption: '有储备可动用；居民有境外资产可变现。', counter: '居民同时外逃（GOUT ↑）会加剧缺口。' } },
            { id: 'stop_fin', from: 'stop', to: 'fin', kind: 'feedback', label: '正反馈：资产负债表恶化', via: [[670, 515], [130, 515]], labelAt: 0.58, info: { what: '总流入骤降使产出下降、银行不良上升、汇率贬值（e ↑）使外币负债的本币价值上升；两条正反馈都使外国债权人进一步撤出。', sign: '＋（放大）', horizon: '数周–数季', assumption: '外币负债与银行资产负债表脆弱（02.5）。', counter: '储备充足、有最后贷款人、负债本币化会抑制但不能消除。' } }
          ] },
        { type: 'callout', tone: 'pitfall', paragraphs: ['图里只有“偏好与投资机会 → S、I”“信贷 → CA”“风险 → GIN”这些边是行为因果；S → CA、I → CA、GIN → NKI 是恒等式（虚线），“b_FH”那条是度量（也是虚线）。不要把恒等式箭头读成“因为 S 上升所以 CA 上升”的因果故事。'] },
        { type: 'text', paragraphs: [
          '先区分四类陈述，下文每个框和每条边都按它们标注：**恒等式**（核算上永远成立，如 CA ≡ S − I）、**行为假设**（如两期模型里的消费者与投资者）、**均衡条件**（如世界储蓄等于世界投资）、**经验证据**（数据，带期间、单位与来源）。',
          '**记号**（悬停或点击这些符号可看局部说明）：S、I、CA 沿用 01.1 与 06.1；**GIN** = 总流入（非居民对本国的金融负债净增，可为负），**GOUT** = 总流出（居民对外金融资产净增，含官方储备），**NKI** = 净资本流入 ≡ GIN − GOUT。NKI 为正表示对外净借入。国际收支记账（06.1 的符号）下 CA + KA + EO ≡ FA = GOUT − GIN，所以当 KA 与 EO 很小时 NKI ≈ −CA。b_FH 是本课的回归斜率（不用 β，因为 β 在 05.3 与本课两期模型里是贴现因子）。本课涉及汇率时一律写小写 e = 本币/外币（e 上升 = 本币贬值，与 06.1 一致），汇率决定留给 06.3。'] },
        jump('相关课程，点击跳转：', ['06.1', '01.1', '01.2', '05.1', '05.3', '02.4', '02.5', '06.3', '06.4', '06.5']),
        { type: 'details', summary: '展开：不在本课范围的内容与数据说明', blocks: [{ type: 'text', paragraphs: [
          '**不在本课范围**：BoP 账户结构与记账、NIIP 的估值效应（06.1）；汇率与平价条件（06.3）；开放经济政策（06.4）；制度与三元悖论（06.5）；美元地位与全球美元流动性（08.3，本课只点到）；主权债务可持续性（07.2）。',
          '**数据说明**：真实数据均自行从世界银行 WDI、IMF 国际收支（BOP）数据库与 FRED 下载并计算（访问日 2026-12-20）。本课只有**一条**实际利率序列（FRED DFII10，美国 10 年期通胀指数国债的市场收益率，2003 年起），见“资本流向哪里”一节；除此之外，凡涉及“实际利率下降”的陈述都只是假说的内容，不是本课展示的数据。'] }] }
      ] },

    /* ============ 2. net vs gross ============ */
    { id: 'netgross', title: '净流与总流：同一个 CA，可以对应很不同的流动', lead: 'CA 只看净额。总流入与总流出可以同时暴涨或暴跌而净流不变，因此“资本流动”的风险要看总额。',
      blocks: [
        { type: 'diagram', title: '净流不变，总流可以任意变化（示意）', question: '给定 S 与 I，CA 与 NKI 就确定了。GIN 变化时，什么必须同步变化？', w: 720, h: 330,
          nodes: [
            { id: 'S', x: 110, y: 60, w: 150, label: '储蓄 S', sub: '', kind: 'var', info: { what: '国民总储蓄（% GDP，示意）。', assumption: '示意数字。', counter: '真实 S 数据与 CA 不严格相等（见 F–H 一节）。' } },
            { id: 'I', x: 110, y: 250, w: 150, label: '投资 I', sub: '', kind: 'var', info: { what: '国内总投资（% GDP，示意）。', assumption: '示意数字。', counter: '同上。' } },
            { id: 'CA', x: 330, y: 155, w: 150, label: '经常账户 CA', sub: '', kind: 'outcome', info: { what: 'CA ≡ S − I。', formula: 'CA ≡ S − I', assumption: '核算恒等式。', counter: '不分谁先谁后。' } },
            { id: 'NKI', x: 570, y: 155, w: 150, label: '净资本流入 NKI', sub: '', kind: 'outcome', info: { what: 'NKI ≡ GIN − GOUT ≈ I − S。本图假设 KA = EO = 0。', formula: 'NKI ≡ GIN − GOUT = −CA（KA = EO = 0）', assumption: 'KA、EO 为零（示意）。', counter: 'EO 不为零的年份二者有差。' } },
            { id: 'GIN', x: 570, y: 45, w: 150, label: '总流入 GIN', sub: '', kind: 'var', info: { what: '非居民净买入本国资产（% GDP，滑块给定）。', assumption: '示意数字。', counter: '可为负（非居民净撤出）。' } },
            { id: 'GOUT', x: 570, y: 280, w: 150, label: '总流出 GOUT', sub: '', kind: 'var', info: { what: '居民对外净买入（含储备）。本图中 GOUT = GIN − NKI，随 GIN 同步变化。', formula: 'GOUT = GIN − NKI', assumption: 'KA = EO = 0。', counter: '可为负（居民回收境外资产）。' } }
          ],
          edges: [
            { id: 'S_CA', from: 'S', to: 'CA', kind: 'identity', label: '＋', info: { what: 'CA ≡ S − I。', sign: '＋', assumption: '恒等式。', counter: '不是因果。' } },
            { id: 'I_CA', from: 'I', to: 'CA', kind: 'identity', label: '−', info: { what: 'CA ≡ S − I。', sign: '−', assumption: '恒等式。', counter: '不是因果。' } },
            { id: 'CA_NKI', from: 'CA', to: 'NKI', kind: 'identity', label: 'NKI = −CA', info: { what: '净流入是 CA 的反面。', sign: '−', assumption: 'KA = EO = 0。', counter: 'EO 不为零时有差。' } },
            { id: 'GIN_NKI', from: 'GIN', to: 'NKI', kind: 'identity', label: '＋', info: { what: 'NKI ≡ GIN − GOUT。', sign: '＋', assumption: '定义。', counter: '同时调整 GOUT 即可抵消。' } },
            { id: 'GOUT_NKI', from: 'GOUT', to: 'NKI', kind: 'identity', label: '−', info: { what: 'NKI ≡ GIN − GOUT。', sign: '−', assumption: '定义。', counter: '同时调整 GIN 即可抵消。' } }
          ],
          controls: [
            { id: 's', label: '储蓄 S', min: 15, max: 30, step: 1, value: 22, unit: '% GDP' },
            { id: 'i', label: '投资 I', min: 15, max: 30, step: 1, value: 24, unit: '% GDP' },
            { id: 'gin', label: '总流入 GIN', min: -5, max: 20, step: 1, value: 10, unit: '% GDP' }
          ],
          compute: v => { const ca = v.s - v.i, nki = -ca, gout = v.gin - nki;
            const rel = nki > 0 ? `NKI = ${f(nki, 0)}% 为正：GIN 大于 GOUT，对外净借入，CA 为赤字` : nki < 0 ? `NKI = ${f(nki, 0)}% 为负：GIN 小于 GOUT，对外净借出，CA 为盈余` : 'NKI = 0：GIN 等于 GOUT，CA 为零';
            return {
              readouts: [{ label: '经常账户 CA = S − I', value: ca, unit: '% GDP', digits: 0, tone: ca < 0 ? 'warn' : '' }, { label: '净资本流入 NKI', value: nki, unit: '% GDP', digits: 0 }, { label: '总流出 GOUT = GIN − NKI', value: gout, unit: '% GDP', digits: 0 }],
              nodes: { S: { sub: `S = ${f(v.s, 0)}%` }, I: { sub: `I = ${f(v.i, 0)}%` }, CA: { sub: `CA = ${sg(ca, 0)}%` }, NKI: { sub: `NKI = ${sg(nki, 0)}%` }, GIN: { sub: `GIN = ${sg(v.gin, 0)}%` }, GOUT: { sub: `GOUT = ${sg(gout, 0)}%` } },
              edges: { GIN_NKI: { width: 1.5 + Math.abs(v.gin) * 0.15 }, GOUT_NKI: { width: 1.5 + Math.abs(gout) * 0.15 } },
              message: rel + (v.gin < 0 ? '；GIN 为负：非居民净撤出' : '') + (gout < 0 ? '；GOUT 为负：居民净回收境外资产' : '') + '。把 GIN 调到任意值，净流都不变，变的只是总流。' }; },
          caption: '示意：S、I、GIN 是设定值，不是任何国家的数据；假设 KA = EO = 0。' },
        { type: 'text', paragraphs: ['先看恒等式。国际收支记账下（06.1）CA + KA + EO ≡ GOUT − GIN，这里 GOUT 含官方储备。给定 S、I 就给定了净流，但总流入 GIN 可以取任何值，只要总流出 GOUT 同步变化。拖动 GIN 滑块：净流与 CA 不动，总流出随之改变。'] },
        jump('前置（CA ≡ S − I、记账恒等式、KA 与 EO 的来源）：', ['06.1']),
        { type: 'equation', kind: 'identity', title: '净流、总流与 CA', lines: ['CA ≡ S − I', 'NKI ≡ GIN − GOUT', 'CA + KA + EO ≡ GOUT − GIN'], symbols: [{ sym: 'GIN', meaning: '总流入 = 对外负债净发生额（可为负）', unit: '流量' }, { sym: 'GOUT', meaning: '总流出 = 对外资产净获得额，含官方储备', unit: '流量' }, { sym: 'NKI', meaning: '净资本流入；正 = 对外净借入', unit: '流量' }, { sym: 'KA, EO', meaning: '资本账户、净误差与遗漏（06.1）', unit: '流量' }], note: '前两行是定义与 01.1 的恒等式，第三行是国际收支记账恒等式（06.1，BPM6）。KA、EO 小则 NKI ≈ −CA。泰国 1997：CA −3.02、EO −3.22、FA −6.24（十亿美元），下载数据中 CA + KA + EO − FA = 0.00。' },
        { type: 'chart', title: '美国：总流入、总流出与 CA（2003–2024 逐年）', question: '2007→2008 年美国总流入大幅下降时，CA 与“净”流发生了什么？', w: 760, h: 420,
          x: { min: 2002, max: 2025, label: '年份（2003–2024 逐年）', digits: 0, ticks: 7 }, y: { min: -1400, max: 2500, label: '十亿美元（当年价）', digits: 0, ticks: 6 },
          series: [
            { id: 'gin', label: '总流入 GIN', pts: US.map(r => [r[0], r[2]]), labelAt: 2004, labelDy: -12, info: { what: '非居民对美国的负债净发生额：直接投资 + 证券投资 + 其他投资（IMF BOP 的 L_NIL_T 的 D、P、O 三项）。', formula: 'GIN = D + P + O', assumption: '年度、当年美元；美国衍生品在 IMF 数据中净额报告，不在此项。', counter: '图为 2003–2024 逐年；下表只列 12 个选定年份。' } },
            { id: 'gout', label: '总流出 GOUT_ex', pts: US.map(r => [r[0], r[3]]), labelAt: 'end', labelDy: 22, info: { what: '美国居民对外资产净获得额，只含直接投资、证券投资与其他投资三项（A_NFA_T 的 D、P、O）。**不含官方储备与衍生品**，因此 GIN − GOUT_ex 不等于 −CA。', formula: 'GOUT_ex = D + P + O', assumption: '同上。', counter: '2008 年 GOUT_ex 为 −322（居民回收对外资产）。' } },
            { id: 'ca', label: '经常账户 CA', pts: US.map(r => [r[0], r[1]]), labelAt: 'end', labelDy: 18, info: { what: 'IMF BOP 的经常账户差额。', assumption: '年度、当年美元。', counter: '2003–2024 逐年均为负；无突然中断。' } }
          ],
          vlines: [{ x: 2008, label: '2008' }],
          caption: '来源：IMF BOP（SDMX，api.imf.org；dataflow IMF.STA:BOP 21.0.0，DSD_BOP 24.0.0），美国，年度，十亿美元，BPM6 口径；下载并计算于 2026-12-20；数据库更新日 2026-12-18 引自 06.1 页面，本课未独立核实，此后修订未跟踪。GDP 比率用 WDI NY.GDP.MKTP.CD。**要点**（手机上可能需左右滑动）：2007→2008 GIN 2190→462，GOUT_ex 1563→−322，CA −721→−677；2003–2024 逐年 CA 均为负。' },
        { type: 'table', title: '美国：选定年份的总流与净流（十亿美元，IMF BOP）', head: ['年', 'CA', 'GIN', 'GOUT_ex', 'GIN − GOUT_ex', 'GIN/GDP', 'GOUT_ex/GDP'],
          rows: [
            ['2003', '−510', '912', '373', '539', '8.0%', '3.3%'], ['2005', '−736', '1277', '577', '700', '9.8%', '4.4%'], ['2006', '−803', '2120', '1327', '793', '15.3%', '9.6%'], ['2007', '−721', '2190', '1563', '627', '15.1%', '10.8%'],
            ['2008', '−677', '462', '−322', '785', '3.1%', '−2.2%'], ['2009', '−363', '326', '79', '247', '2.2%', '0.5%'], ['2010', '−413', '1391', '957', '434', '9.2%', '6.4%'], ['2012', '−395', '632', '167', '465', '3.9%', '1.0%'],
            ['2019', '−404', '832', '311', '521', '3.9%', '1.4%'], ['2020', '−590', '1622', '946', '676', '7.6%', '4.4%'], ['2023', '−931', '1959', '949', '1010', '7.0%', '3.4%'], ['2024', '−1199', '1871', '722', '1149', '6.4%', '2.5%']],
          note: '来源：IMF BOP，美国，年度（图为逐年，本表为选定年份）；GDP 为 WDI NY.GDP.MKTP.CD；下载 2026-12-20。GIN − GOUT_ex 与 −CA 的差来自官方储备、衍生品、EO 与 KA（2008 年：IMF 的“不含储备的金融账户差额”为 −752，CA 为 −677，EO 为 −70）。' },
        { type: 'text', paragraphs: [
          '**读法（描述性对账，不是对 2008 年资本流动原因的识别）**：2007→2008 年 GIN 从 2190 降到 462（十亿美元，−79%），而 GIN − GOUT_ex 从 627 变为 785，CA 从 −721 到 −677：外国人撤出的同时，美国居民也在回收对外资产（GOUT_ex 1563 → −322），**净流基本没有下降**。在 GIN 的构成里，其他投资（贷款、存款）从 +687 变为 −402，证券投资从 1157 降到 524。文献（Milesi-Ferretti–Tille 2011，仅核到摘要）称 2008–09 年总资本流动骤降、银行流动受冲击最大、新兴经济体下降持续时间较短；本课未读全文。',
          '**为什么这对“资本流动”很重要**：Forbes–Warnock (2012)（仅核到摘要，未读识别规则）用“外国人净买入的急剧上升/下降（surge、stop）”与“居民对外净买入的急剧上升/下降（flight、retrenchment）”区分总流的来源。本课的操作性说法与之同名但不使用其识别规则。'] },
        { type: 'callout', tone: 'counter', paragraphs: ['美国 2008 年 GIN −79%，却不是突然中断：居民同时回收了对外资产，净融资能力没有下降。**突然中断关心的是“净融资能否继续”以及随之被迫的经常账户调整（CA 上升）**，而不只是总流入下降。反过来，2003–2024 年美国 CA 逐年为负（−322 至 −1199），也没有突然中断：长期赤字本身不是危机条件。']},
        { type: 'details', summary: '展开：数据口径与局限', blocks: [{ type: 'text', paragraphs: ['(1) GIN = IMF 条目 L_NIL_T 的 D_F + P_F + O_F；GOUT_ex = A_NFA_T 的 D_F + P_F + O_F；两者都不含美国的衍生品净额；官方储备的流量（R_F）未下载。(2) IMF 数据会随版本修订；本课所用 dataflow IMF.STA:BOP 21.0.0、DSD_BOP 24.0.0（2026-12-20 经接口核对），数据库更新日 2026-12-18 引自 06.1 页面（本课未独立核实）。(3) 图为 2003–2024 逐年，下表只列 12 个选定年份；2025 年未用。(4) “GIN − GOUT_ex”不是净资本流入，只是三项功能分类的差。'] }] }
      ] },

    /* ============ 3. two-period small open economy ============ */
    { id: 'twoperiod', title: '储蓄与投资为何不相等：两期小国模型', lead: '在完全资本流动的小国里，投资由生产率与世界利率决定，储蓄由偏好与收入路径决定，二者之差就是 CA。这是模型里的行为故事，不是恒等式。',
      blocks: [
        { type: 'chart', title: '第一期的投资 I 与储蓄 S 随世界实际利率变化（示意）', question: '更耐心（β ↑）、投资机会更好（A ↑）、预期未来收入更高（Ȳ2 ↑）、世界 r ↑，各自使 I、S、CA 怎样变化？', w: 760, h: 440,
          x: { min: 0, max: 12, label: '世界实际利率 r（%）', digits: 0, ticks: 6 }, y: { min: -20, max: 30, label: '第一期量（Y1 = 100 的单位）', digits: 0, ticks: 5 },
          controls: [
            { id: 'A', label: '投资技术 A', min: 3, max: 10, step: 1, value: 7, digits: 0 },
            { id: 'b', label: '贴现因子 β', min: 0.88, max: 1, step: 0.02, value: 0.96, digits: 2 },
            { id: 'Yb', label: '第二期非资本收入 Ȳ2', min: 50, max: 90, step: 5, value: 65, digits: 0 },
            { id: 'r', label: '世界实际利率 r', min: 0, max: 12, step: 0.5, value: 4, unit: '%', digits: 1 }
          ],
          compute: v => {
            const P = { A: v.A, Yb: v.Yb, b: v.b }, now = tp(Object.assign({}, P, { r: v.r / 100 })), ra = rAut(P), raP = ra == null ? null : ra * 100;
            const I = [], S = []; for (let r = 0; r <= 12.0001; r += 0.25) { const t = tp(Object.assign({}, P, { r: r / 100 })); I.push([r, t.I]); S.push([r, t.S]); }
            const gap = Math.abs(now.CA) < 0.05 ? 'CA 几乎为 0：世界 r 约等于封闭利率 r_aut' : now.CA > 0 ? `S 大于 I，CA 为正（净借出）` : `S 小于 I，CA 为负（净借入）`;
            const rel = raP == null ? '' : Math.abs(now.CA) < 0.05 ? '' : v.r > raP ? `；世界 r（${f(v.r, 1)}%）高于封闭利率 r_aut（${f(raP, 2)}%）` : `；世界 r（${f(v.r, 1)}%）低于封闭利率 r_aut（${f(raP, 2)}%）`;
            return {
              series: [
                { id: 'I', label: '投资 I', pts: I, labelAt: 'start', labelDy: -10, color: 'var(--c0)', info: { what: '最优投资 I1 = K2*：使资本的边际产品等于 1 + r。r 越高，I 越低。与 β、Ȳ2 无关。', formula: 'I1 = [αA/(1+r)]^(1/(1−α))', sign: 'r：−；A：＋', horizon: '一期', assumption: '行为假设：现值最大化；α = 0.5（示意）；完全资本流动。', counter: '融资摩擦使投资依赖国内储蓄；不可逆性与不确定性使企业等待。' } },
                { id: 'S', label: '储蓄 S', pts: S, labelAt: 'end', labelDy: -10, color: 'var(--c1)', info: { what: '最优储蓄 S1 = Y1 − C1，C1 = W/(1+β)，W = Y1 − I1 + Y2/(1+r)。', formula: 'S1 = Y1 − W/(1+β)', sign: 'β：＋；Ȳ2：−；A：−；r：＋（本模型内可证，见推导最后一步）', horizon: '一期', assumption: '对数效用；可借可贷；r 的符号在一般效用与多期里不定。', counter: '借贷约束者不能借，C1 = Y1 − I1；大国的 r 内生。' } }
              ],
              marks: [
                { id: 'S_now', label: `S = ${f(now.S, 2)}`, x: v.r, y: now.S, dy: now.S >= now.I ? -12 : 22, info: { what: '当前世界 r 下的最优储蓄。', formula: `S1 = ${f(Y1, 0)} − ${f(now.C1, 2)}`, assumption: '见 S 曲线。', counter: '示意参数，不是任何国家的估计。' } },
                { id: 'I_now', label: `I = ${f(now.I, 2)}`, x: v.r, y: now.I, dy: now.S >= now.I ? 22 : -12, info: { what: '当前世界 r 下的最优投资。', formula: `I1 = K2* = ${f(now.I, 2)}`, assumption: '见 I 曲线。', counter: '同上。' } }
              ],
              vlines: raP == null || raP < 0 || raP > 12 ? [] : [{ x: raP, label: `封闭 r_aut = ${f(raP, 2)}%` }],
              readouts: [{ label: '投资 I', value: now.I, digits: 2 }, { label: '储蓄 S', value: now.S, digits: 2 }, { label: '经常账户 CA = S − I', value: now.CA, digits: 2, tone: now.CA < -0.05 ? 'warn' : '' }, { label: '封闭利率 r_aut（%）', value: raP == null ? '区间外' : f(raP, 2) }],
              message: gap + rel + '。' };
          },
          caption: '示意：默认 Y1 = 100，α = 0.5，Ȳ2 = 65，A = 7，β = 0.96，r = 4%，对应 I = 11.33，S = 11.31，CA ≈ −0.01，r_aut ≈ 4.02%。Ȳ2 = 65 是为了使基线 CA ≈ 0 而数值反解（精确 64.97）。参数不是校准，**不得与任何真实国家对应**；一期可理解为多年，此时 r 是每期利率（4% 是每期而非年率）。' },
        { type: 'text', paragraphs: [
          '本节沿用 05.3 的两期对数效用（贴现因子 β），再加入第一期投资：第一期的投资 I1 变成第二期资本 K2，第二期收入 Y2 = Ȳ2 + A·K2^α（Ȳ2 是非资本收入，α = 0.5 为示意，资本一期后耗尽）。小国在世界实际利率 r 上可以借入或借出任意数量（**行为假设**：完全资本流动）。第一期收入 Y1 = 100，初始对外净头寸为 0。',
          '**先看曲线**：下图横轴是世界 r，纵轴是第一期的 I 与 S。两条线在 r = r_aut 处相交：封闭经济只能在这一利率上使 S = I，CA = 0。世界 r 高于 r_aut 时 S > I，CA 为正（净借出）；低于时 CA 为负（净借入）。拖动滑块：β 变化时 I 线完全不动；A 变化时两条线反向移动。'] },
        jump('前置（CA 与 NIIP 的存量-流量关系、S 的私人与政府拆分；两期效用）：', ['06.1', '05.3']),
        { type: 'equation', kind: 'behavior', title: '小国两期模型的最优解（行为 + 均衡）', lines: ['I1 = K2* = [αA/(1+r)]^(1/(1−α))', 'C1 = W/(1+β)，W = Y1 − I1 + Y2/(1+r)', 'S1 = Y1 − C1；CA1 = S1 − I1', 'C2 = Y2 + (1+r)·CA1'], symbols: [{ sym: 'A, α', meaning: '投资技术、资本的指数', unit: '参数' }, { sym: 'Ȳ2', meaning: '第二期非资本收入', unit: '收入单位' }, { sym: 'r', meaning: '世界实际利率（小国视为给定）', unit: '小数' }, { sym: 'W', meaning: '扣除投资后的一生财富现值', unit: '现值' }, { sym: 'r_aut', meaning: '封闭经济下使 S = I 的利率（CA(r) = 0 的解）', unit: '小数' }], note: '假设：K1 = 0 的归一化、第一期无利息收入、资本一期后耗尽、对数效用、可借可贷。**分离性质**：I 只由 (A, r) 决定，S 由 (β, W) 决定，这是“完全资本流动 ⇒ I 与 S 无关”的 F–H 预测的理论来源。CA > 0 ⇔ r > r_aut：在本模型内可由包络定理证明（见下方推导最后一步），并经数值核对（A ∈ {3,…,10}、β ∈ {0.88,…,1.00}、Ȳ2 ∈ {50,…,90} 共 8×7×9 = 504 组参数，r 在 [−30%, 100%] 上以 1 个百分点为步长，CA 随 r 严格递增，0 例反例）；一般效用、多期或大国时不一定成立。' },
        { type: 'derivation', title: '从现值最大化到 I、S 与 CA', assumptions: ['U = ln C1 + β ln C2，0 < β ≤ 1（05.3）', 'Y2 = Ȳ2 + A·K2^α，K2 = I1，资本一期后耗尽', 'r 给定，可无限借贷（完全资本流动）；初始净外资 0'],
          steps: [
            { expr: 'C1 + C2/(1+r) = Y1 − I1 + Y2(I1)/(1+r) ≡ W', why: '预算约束（现值形式）：投资既减少当期可用资源，又提高第二期收入' },
            { expr: 'dW/dI1 = −1 + αA·K2^(α−1)/(1+r) = 0 ⇒ K2* = [αA/(1+r)]^(1/(1−α))', why: '行为假设：先选使 W 最大的投资（W 越大，可达到的消费越多）' },
            { expr: 'C2 = β(1+r)·C1，C1 = W/(1+β)', why: '欧拉方程与预算（05.3 的同式）：给定 W，消费选择与投资分离' },
            { expr: 'S1 = Y1 − C1，CA1 = S1 − I1 = Y1 − C1 − I1', why: '储蓄的定义与 01.1 的恒等式 CA ≡ S − I（本模型 G = 0、无净要素收入）' },
            { expr: 'C2 = (1+r)(Y1 − I1 − C1) + Y2 = Y2 + (1+r)·CA1', why: '从第一期预算与第二期预算消去资产：净借出（CA1 > 0）使 C2 高于 Y2；净借入使 C2 低于 Y2——第二期要还本付息' },
            { expr: 'dW*/dr = −Y2*/(1+r)² < 0 ⇒ C1 = W*/(1+β) ↓，S1 = Y1 − C1 ↑；K2* 随 r 上升而下降 ⇒ I1 随 r 递减；故 CA(r) = S1 − I1 严格递增', why: '包络定理：W* 对 r 求导只算直接项（K2 已最优）。因此只要 r_aut 存在，CA > 0 ⇔ r > r_aut。这是本模型内的结论（要求 Y2* > 0）；一般效用、多期或大国时 S 对 r 的符号不定' }
          ], result: 'I 由 (A, r) 决定，S 由 (β, Ȳ2, A, r) 决定；CA = S − I 是二者之差。偏好与收入预期通过 S 影响 CA，投资机会通过 I 与 W 影响 CA。' },
        { type: 'table', title: '比较静态（示意，只改一个参数，其余同基线）', head: ['情景', 'I', 'S', 'CA', '该参数的因果边'],
          rows: [['基线', '11.33', '11.31', '−0.01', '—'], ['更耐心 β = 0.98', '11.33', '12.21', '+0.88', 'β ↑ → C1 ↓ → S ↑ → CA ↑；I 不变'], ['不耐心 β = 0.90', '11.33', '8.51', '−2.81', '反向'], ['投资更有生产率 A = 9', '18.72', '7.54', '−11.18', 'A ↑ → I ↑ 且 W ↑ → C1 ↑ → S ↓ → CA ↓'], ['预期收入更高 Ȳ2 = 80', '11.33', '3.95', '−7.37', 'Ȳ2 ↑ → W ↑ → C1 ↑ → S ↓ → CA ↓；I 不变'], ['预期收入更低 Ȳ2 = 50', '11.33', '18.67', '+7.35', '反向'], ['世界 r = 2%', '11.77', '10.46', '−1.32', 'r ↓ → I ↑（S 也变，本模型净效应 CA ↓）'], ['世界 r = 6%', '10.90', '12.13', '+1.23', '反向']],
          note: '数字由闭式解计算，并与对 K2 与 C1 的数值最优化对照；在 r ∈ {1,…,8,10}% × A ∈ {3,…,10} × β ∈ {0.88,…,1.00} × Ȳ2 ∈ {50,…,90}（与滑块范围一致）共 9×8×7×9 = 4536 组网格上，β ↑ → CA ↑、A ↑ → CA ↓、Ȳ2 ↑ → CA ↓ 全部成立。**不要被 −11.18 吓到**：一期可理解为多年，数字不是校准。' },
        { type: 'callout', tone: 'counter', paragraphs: ['**模型里 S 与 I 的相关为什么不是正的**：β 变化时 I 完全不变而 S 变；A 变化时 I 上升而 S 下降（反向移动）。若各国主要差异来自 A，则横截面 b_FH 为负而不是正。下一节的真实数据里 b_FH 为正，说明现实中还有这个模型不含的东西：共同冲击、政策反应、偿付约束、融资摩擦等。'] },
        { type: 'details', summary: '展开：封闭经济对照与“全球储蓄过剩”在模型里的含义', blocks: [{ type: 'text', paragraphs: ['封闭经济里 CA = 0，利率由 S(r) = I(r) 调出，即 r_aut。若全世界各国都像基线国，世界 r = r_aut，各国 CA 全为 0。**全球储蓄过剩在这个框架里 = 许多国家的 r_aut 同时下降**（β 上升或预期收入下降），世界 r 随之下降到新的 r_aut 附近。这是模型内的陈述，不是对 2000 年代的检验；见后文“全球储蓄过剩”一节。'] }] },
        { type: 'details', summary: '展开：两期模型省略的 S − I 来源（概念性说明，未建模、未检验）', blocks: [{ type: 'text', paragraphs: [
          '本模型设 G = 0、无净要素收入、人口不变，只有四个驱动：β、A、Ȳ2、r。现实里 S 与 I 的差还来自：**政府储蓄**（S = 私人储蓄 + 政府储蓄；06.1 的“双赤字”只是这条恒等式的拆分，不是因果，财政本身见 07.2）；**人口年龄结构**（影响储蓄率）；**贸易条件与资源价格冲击**（改变收入路径，相当于本模型的 Ȳ2 或 Y1 变化）；**金融深度与融资摩擦**（决定能否按 r 借贷，本模型假设可以）。这些只是方向性提示，本课没有给出各自的数据。'] }] }
      ] },

    /* ============ 4. Feldstein–Horioka ============ */
    { id: 'fh', title: 'Feldstein–Horioka 之谜：投资率与储蓄率为何同动', lead: '完全资本流动下，国内投资不必依赖国内储蓄。可横截面数据里二者高度相关。这个相关能不能解读为“资本不流动”？单靠这个相关，不能下结论。',
      blocks: [
        { type: 'chart', title: '23 国平衡样本的 b_FH：随窗口大幅变化', question: 'b_FH 是稳定的结构参数吗？平衡样本、OECD 非平衡样本与非 OECD 样本的结果相近吗？', w: 760, h: 420,
          x: { min: 1980, max: 2025, label: '窗口中点（1980–89、…、2015–24；2010–19 与 2015–24 有交叠）', digits: 0, ticks: 9 }, y: { min: -0.1, max: 1.1, label: 'b_FH（I/Y 对 S/Y）', digits: 1, ticks: 6 },
          series: [
            { id: 'bal', label: '平衡样本 23 国', pts: [[1984.5, 0.558], [1994.5, 0.672], [2004.5, 0.193], [2014.5, 0.478], [2019.5, 0.473]], labelAt: 1994.5, labelDy: -14, color: 'var(--c0)', info: { what: '每个窗口都有数据的 23 国（其 HC1 标准误：0.146、0.111、0.121、0.079、0.075；R²：0.52、0.75、0.17、0.57、0.65）。', formula: '(I/Y) = a + b_FH·(S/Y) + u', assumption: '窗口平均；平衡样本排除了日本（储蓄序列从 1996 才开始）与若干小型开放经济。', counter: '去一国（尤其韩国）可使 2000–09 的斜率变化 0.1 以上。不是显著性检验。' } },
            { id: 'oecd', label: 'OECD-38 非平衡', pts: [[1984.5, 0.56], [1994.5, 0.64], [2004.5, 0.19], [2014.5, 0.50], [2019.5, 0.51]], labelAt: 'end', labelDy: -14, color: 'var(--c1)', info: { what: '各窗口内有 ≥ 80% 年份数据的 OECD 成员（n = 23、26、36、38、38；HC1 标准误 0.15、0.12、0.10、0.07、0.06）。', assumption: 'OECD 成员名单据 Wikipedia “OECD” 条目的成员与加入年表二手核对（共 38 国，2021 年哥斯达黎加加入后无新增）；OECD 官网成员页返回 403，未能直取，不是官方来源核实。', counter: 'n 随窗口变化，样本构成变化。' } },
            { id: 'non', label: '非 OECD', pts: [[1984.5, 0.25], [1994.5, 0.13], [2004.5, 0.00], [2014.5, 0.25], [2019.5, 0.42]], labelAt: 'start', labelDy: 20, color: 'var(--c3)', info: { what: '非 OECD 国家（n = 67、73、94、117、120；HC1 标准误 0.07、0.18、0.12、0.05、0.08）。', assumption: '同上的数据覆盖规则。', counter: '含小国、产油国与金融中心，只作对照。' } }
          ],
          hlines: [{ y: 1, label: '封闭经济 b = 1' }, { y: 0, label: '朴素预测（完全流动）b = 0', x: 1980.5 }],
          caption: '来源：世界银行 WDI 指标 NY.GNS.ICTR.ZS（国民总储蓄，% GDP）与 NE.GDI.TOTL.ZS（国内资本形成总额，% GDP），https://api.worldbank.org/v2/country/all/indicator/NY.GNS.ICTR.ZS?format=json&per_page=20000&date=1960:2025（投资率把指标换成 NE.GDI.TOTL.ZS），WDI lastupdated 2026-12-16，访问 2026-12-20。窗口平均要求窗口内至少 80% 年份有值；OLS 含常数。非平衡样本的国家数随窗口变化；1970–79 年 OECD 仅 9 国有数据，样本太小，不作结论。**要点**（手机上可能需左右滑动）：平衡样本 b_FH 依次为 0.56、0.67、0.19、0.48、0.47；OECD-38 非平衡样本接近（0.56、0.64、0.19、0.50、0.51）；非 OECD 较低（0.25、0.13、0.00、0.25、0.42）。' },
        { type: 'text', paragraphs: [
          '**检验逻辑**：把各国的 I/Y 对 S/Y 回归，斜率记为 b_FH（本课不用 β，以免与贴现因子混淆）。朴素预测：完全资本流动且无共同因素则 b_FH ≈ 0（见上节分离性质）；封闭经济则 b_FH = 1（因为 I ≡ S）。Feldstein 与 Horioka (1980) 提出：横截面里国内投资率与储蓄率高度相关，似乎与资本高度流动矛盾（本课只核到该文摘要与书目，未读原文，其样本与具体系数本课不引用，**也不拿本课的数字与原文比较**）。文献称 Obstfeld–Rogoff (2000，NBER 工作论文 7777，仅核到摘要) 讨论国际宏观中的若干“谜”，并提出贸易成本可能是 F–H 等谜的共同原因；本课不评价该解释。',
          '**本课的自算**：用世界银行 WDI 的总储蓄（% GDP）与总投资（% GDP）计算各窗口的国家平均，做含常数的 OLS，括号内为 HC1 稳健标准误。**这不是统计显著性检验**（样本小、非随机抽样、窗口交叠）。'] },
        jump('前置（NIIP 与估值效应在此课）：', ['06.1']),
        { type: 'chart', title: '2010–19 平衡样本的横截面：储蓄率与投资率', question: '回归线与 45° 线（封闭经济 I = S）差多少？哪些国家在回归线上方或下方？', w: 760, h: 440,
          x: { min: 5, max: 40, label: '国民总储蓄 S/Y（%，2010–19 平均）', digits: 0, ticks: 7 }, y: { min: 10, max: 35, label: '国内总投资 I/Y（%，2010–19 平均）', digits: 0, ticks: 5 },
          series: [
            { id: 'diag', label: 'I = S（封闭，b = 1）', pts: [[5, 5], [10, 10], [15, 15], [20, 20], [25, 25], [30, 30], [35, 35], [40, 40]], dashed: true, labelAt: 16, labelDy: 20, color: 'var(--c3)', info: { what: '45° 线：封闭经济 I ≡ S。', assumption: '核算恒等式。', counter: '开放经济里离线的距离就是 CA 的相反数。' } },
            { id: 'fit', label: `OLS：斜率 ${f(ols.b, 3)}`, pts: [[5, ols.a + ols.b * 5], [40, ols.a + ols.b * 40]], labelAt: 'end', labelDy: -14, color: 'var(--c0)', info: { what: '23 个点的最小二乘线；斜率 0.478（HC1 标准误 0.079，R² 0.57）。', formula: 'I/Y = a + b_FH·S/Y', assumption: '每国一个点；平均 S/Y 22.6，I/Y 22.0。', counter: '斜率描述相关，不识别资本流动程度；点是 10 年平均，WDI 的 S − I 与 CA 不严格相等。' } }
          ],
          marks: ['希腊', '意大利', '美国', '德国', '土耳其', '瑞士'].map(n => { const r = FH23.find(q => q[0] === n); return { id: 'm' + n, label: `${n}（CA ${sg(r[3], 1)}）`, x: r[1], y: r[2], dy: ({ 希腊: -10, 意大利: 20, 美国: -12, 德国: 22, 土耳其: -12, 瑞士: 20 })[n], info: { what: `${n}：S/Y ${f(r[1], 1)}%，I/Y ${f(r[2], 1)}%，CA/Y ${sg(r[3], 1)}%（均为 2010–19 年算术平均，WDI）。`, assumption: '平均 CA/Y 取 WDI 的 BN.CAB.XOKA.GD.ZS，与 S − I 略有差异。', counter: '单个国家点不能说明资本是否流动。' } }; }),
          caption: '来源：同上，WDI。点是 23 国中选标的 6 个（全部 23 国数据见下方表）；回归线按 23 国的一位小数数据重算（斜率 0.478，与全精度结果一致）。' },
        { type: 'table', title: '平衡样本与非平衡样本的窗口结果', head: ['窗口', '平衡 23 国 b_FH（HC1）', 'R²', '去一国后的斜率范围', 'OECD-38 非平衡（n）', '非 OECD（n）', '全部 WDI 国家（n）'],
          rows: [['1980–89', '0.558（0.146）', '0.52', '0.48（韩国）–0.68（土耳其）', '0.56（0.15），23', '0.25（0.07），67', '0.26（0.08），90'], ['1990–99', '0.672（0.111）', '0.75', '0.51（韩国）–0.70（哥斯达黎加）', '0.64（0.12），26', '0.13（0.18），73', '0.15（0.18），99'], ['2000–09', '0.193（0.121）', '0.17', '0.09（韩国）–0.26（挪威）', '0.19（0.10），36', '0.00（0.12），94', '0.01（0.11），130'], ['2010–19', '0.478（0.079）', '0.57', '0.43（韩国）–0.50（荷兰）', '0.50（0.07），38', '0.25（0.05），117', '0.26（0.05），155'], ['2015–24', '0.473（0.075）', '0.65', '0.43（土耳其）–0.50（丹麦）', '0.51（0.06），38', '0.42（0.08），120', '0.42（0.07），158']],
          note: '同上来源与口径。平衡样本 = 1980–89 至 2015–24 每个窗口都有数据的 23 国：加拿大、智利、哥伦比亚、哥斯达黎加、丹麦、芬兰、法国、德国、希腊、冰岛、以色列、意大利、韩国、墨西哥、荷兰、挪威、葡萄牙、西班牙、瑞典、瑞士、土耳其、英国、美国；它排除日本与若干小型开放经济（爱尔兰、卢森堡、比利时、奥地利等未满足窗口数据要求）。“全部 WDI 国家”含小国、产油国、金融中心，只作对照。括号内为 HC1 标准误，**不是显著性检验结论**。' },
        { type: 'callout', tone: 'data', paragraphs: [
          '**窗口敏感**：同一 23 国，2000–09 的 b_FH 只有 0.19（R² 0.17），1990–99 为 0.67、2010–19 为 0.48。2000–09 窗口的最大正残差：韩国（+7.1 个百分点）、西班牙（+4.8）、冰岛（+3.3）、葡萄牙（+2.7）；最大负残差：挪威（−3.7）、英国（−3.4）、德国（−2.9）、荷兰（−2.3）；这些国家 2000–09 平均 CA/Y：韩国 +1.4、西班牙 −6.0、冰岛 −11.1、葡萄牙 −9.6、挪威 +13.9、德国 +3.3、荷兰 +4.5、英国 −2.5（%）。**原因（欧元区外围的信贷与投资繁荣等）本课没有检验，只作描述。**',
          '**R² 与斜率是两回事**：教学小样本（示意：希腊、意大利、法国、德国、瑞士，2010–19）b_FH = 0.494，R² = 0.89；23 国同期 0.478，R² 0.57。斜率几乎一样，小样本、挑选样本使 R² 虚高。'] },
        { type: 'table', title: '“b_FH 高 ≠ 资本不流动”：至少五个替代解释', head: ['解释', '机制', '种类', '符号与例外'],
          rows: [['长期偿付约束', '长窗口平均 |CA/Y| 受 g·|NIIP/Y| 限定（等号只在 NIIP/Y 稳定的稳态成立），故长窗口 S ≈ I（E6，下方）', '恒等式（稳态）+ 约束', '估值效应、增长变化使短期偏离；青年债务国 |NIIP/Y| 可持续上升'], ['共同冲击', '人口、增长等同时抬高 S 与 I（遗漏变量）', '统计', '若冲击对 S 与 I 方向相反（A ↑ 使 S ↓ I ↑），相关为负'], ['政策反应', '政府以 CA 为目标，使 S 与 I 联动', '行为（内生性）', '需要具体证据，本课不引用'], ['国家规模（大国）', '大国影响世界 r；世界层面 S ≡ I，大国样本自然高相关', '均衡', '本样本里美、德等权重大'], ['融资摩擦', '国内银行主导、投资者本国偏好使 I 依赖国内 S', '行为/假说', '无法由 b_FH 单独识别']],
          note: '本课不能把这些来源分离，所以不能由 b_FH 推断资本流动程度。**低 b_FH 也不等于资本完全自由**（模型里 A 变化使 b_FH 为负）。' },
        { type: 'text', paragraphs: ['**偿付约束的算术（E6）**：设 NIIP 的变化等于 CA（忽略估值，估值效应见 06.1），b ≡ NIIP/Y，名义 GDP 增长率 g。下图拖动 g 与 NIIP/Y：稳态 CA/Y = g·b。这个等式说明，若市场不让 |NIIP/Y| 超过某个水平，长期平均的 |CA/Y| 就大致被 g·|NIIP/Y| 限定（等号只在 b 稳定的稳态成立），S 与 I 在长窗口里必然接近。它**不是**“CA 不能长期为负”：NIIP/Y 稳定在负值时，CA 可以长期为负，值恰为 g·b。'] },
        { type: 'chart', title: '稳态 CA/Y = g·NIIP/Y（示意）', question: '债务国（NIIP/Y 为负）与债权国的稳态 CA/Y 有多大？增长越快，同样的 NIIP/Y 对应的 CA 越大还是越小？', w: 760, h: 380,
          x: { min: -100, max: 60, label: 'NIIP/Y（%）', digits: 0, ticks: 8 }, y: { min: -9, max: 5, label: '稳态 CA/Y（%）', digits: 0, ticks: 7 },
          controls: [{ id: 'g', label: '名义 GDP 增长率 g', min: 1, max: 8, step: 0.5, value: 5, unit: '%', digits: 1 }, { id: 'b', label: 'NIIP/Y（稳态）', min: -100, max: 60, step: 10, value: -60, unit: '%', digits: 0 }],
          compute: v => { const ca = v.g * v.b / 100; const msg = v.b < 0 ? `NIIP/Y 为负（净债务国）：稳态下 CA/Y = g·b = ${f(ca, 1)}%，为赤字；赤字可长期存在，但大小被 g·|b| 限定` : v.b > 0 ? `NIIP/Y 为正（净债权国）：稳态下 CA/Y = ${sg(ca, 1)}%，为盈余` : 'NIIP/Y = 0：稳态下 CA/Y = 0';
            return { series: [{ id: 'ca', label: 'CA/Y = g·b', pts: [[-100, -v.g], [60, 0.6 * v.g]], labelAt: 'end', labelDy: -10, info: { what: '稳态下的 CA/Y 与 NIIP/Y 成正比，比例系数是名义增长率 g。', formula: 'b(1+g) = b + ca ⇒ ca = g·b', sign: 'g：对负的 b 为 −，对正的 b 为 ＋', horizon: '长期', assumption: 'NIIP/Y 稳定在 b；NIIP 的变化 = CA（忽略估值与收益差）。', counter: '估值效应、增长率变化使短期偏离；这不是“CA 不能为负”的结论。' } }],
              marks: [{ id: 'now', label: `b = ${f(v.b, 0)}% → CA/Y = ${f(ca, 1)}%`, x: v.b, y: ca, dy: v.b > 0 ? 22 : -12, info: { what: '当前设定下的稳态点。', formula: `CA/Y = ${f(v.g, 1)}% × ${f(v.b, 0)}% = ${f(ca, 2)}%`, assumption: '示意：g 与 b 是设定值。', counter: '若 g = 5%、b = −60%，则 −3.0%；b 升到 −100%，则 −5.0%；债权国 b = +30% 则 +1.5%。' } }],
              readouts: [{ label: '稳态 CA/Y = g·b', value: ca, unit: '%', digits: 2, tone: ca < 0 ? 'warn' : '' }], message: msg + '。' }; },
          caption: '示意：g、b 为设定值。推导见下，假设 b 稳定，忽略估值与收益差。' },
        { type: 'derivation', title: 'E6：NIIP 稳态与 CA', assumptions: ['NIIP 的变化 = CA（忽略估值效应）', 'b_t ≡ NIIP_t/Y_t，Y 的名义增长率 g', 'b 稳定在 b*'],
          steps: [
            { expr: 'NIIP(t+1) = NIIP(t) + CA(t)', why: '存量-流量关系（06.1，忽略估值）' },
            { expr: 'b(t+1)·(1+g) = b(t) + CA(t)/Y(t)', why: '两边除以 Y(t)，并用 Y(t+1) = (1+g)·Y(t)' },
            { expr: 'b*(1+g) = b* + ca，ca ≡ CA/Y', why: '稳态：b(t+1) = b(t) = b*' },
            { expr: 'ca = g·b*', why: '整理' }
          ], result: '例（示意）：g = 5%、b* = −60% ⇒ CA/Y = −3.0%；g = 3%、b* = −50% ⇒ −1.5%；g = 5%、b* = +30% ⇒ +1.5%。' },
        { type: 'details', summary: '展开：2010–19 平衡样本的 23 国明细（WDI，十年算术平均，%）', blocks: [{ type: 'table', title: '23 国明细', head: ['国家', 'S/Y', 'I/Y', 'CA/Y'], rows: FH23.map(r => [r[0], f(r[1], 1), f(r[2], 1), sg(r[3], 1)]), note: '样本平均 S/Y 22.6，I/Y 22.0；CA/Y 范围 −4.0 至 +8.4。WDI 的总储蓄与总投资不严格满足 S − I = CA：OECD 2000–2023 国年（n = 900）上 S − I − CA 的均值 −0.20，标准差 1.27，最大绝对值 10.79 个百分点。WDI 随各国统计局与 IMF 修订。' }] }
      ] },

    /* ============ 5. glut & Lucas ============ */
    { id: 'glut', title: '资本流向哪里：Lucas 悖论与全球储蓄过剩', lead: '新古典预测资本应从富国流向穷国，数据里并不如此；2000 年代美国持续赤字则催生两个解释假说。本节区分哪些是恒等式、哪些是假说、数据能证明什么。',
      blocks: [
        { type: 'chart', title: '各收入组的 CA/GDP：净流方向与新古典预测对照', question: '若资本按新古典预测从富国流向穷国，低收入与中低收入组的 CA 应为负、高收入组应为正。四个窗口里实际如何？', w: 760, h: 420,
          x: { min: 1990, max: 2026, label: '窗口中点（1990–99、2000–09、2010–19、2020–24）', digits: 0, ticks: 6 }, y: { min: -10, max: 4, label: 'CA/GDP（%）', digits: 0, ticks: 7 },
          series: [
            { id: 'hi', label: '高收入', pts: INC.map(r => [r[1], r[2][0]]), labelAt: 'end', labelDy: 30, color: 'var(--c0)', info: { what: '世界银行当前分类的高收入组：窗口内所有有数据的国年 CA 之和除以 GDP 之和。', assumption: '现价美元汇总；分类用 WDI 当前（2026-12）分类并追溯固定。', counter: '高收入组含美国（长期赤字）与德国、日本、石油出口国等（盈余），净数掩盖方向分歧。' } },
            { id: 'mhi', label: '中高收入', pts: INC.map(r => [r[1], r[2][1]]), labelAt: 'end', labelDy: -10, color: 'var(--c1)', info: { what: '中高收入组的 CA/GDP（同口径）。2000–09 为 +2.31%，是四个窗口里最高的盈余。', assumption: '同上；该组由中国、俄罗斯等大经济体与石油出口国主导。', counter: '组成效应：少数大国决定组均值，不是“每个中高收入国家”都盈余。' } },
            { id: 'mlo', label: '中低收入', pts: INC.map(r => [r[1], r[2][2]]), labelAt: 'end', labelDy: 18, color: 'var(--c2)', info: { what: '中低收入组的 CA/GDP（同口径）。', assumption: '同上。', counter: '含石油出口国与小国，覆盖不全。' } },
            { id: 'lo', label: '低收入', pts: INC.map(r => [r[1], r[2][3]]), labelAt: 'end', labelDy: -10, color: 'var(--c3)', info: { what: '低收入组的 CA/GDP（同口径）：四个窗口都为负，最低 −8.83%（2010–19）。', assumption: '同上。WDI 的 CA 含转移。', counter: '低收入组的 CA 含官方援助与侨汇，不是私人资本净流入；该指标在低收入国家是否含官方转移本课未核实。' } }
          ],
          hlines: [{ y: 0, label: 'CA = 0' }],
          caption: '来源：同下表（WDI BN.CAB.XOKA.CD 与 NY.GDP.MKTP.CD，访问 2026-12-20；分类按 WDI 当前分类追溯固定）；线只连接四个窗口。**要点**（手机上可能需左右滑动）：2000–09 中高收入组 +2.31%、高收入组 −0.59%；低收入组四个窗口都为负，最低 −8.83%（2010–19，含援助与侨汇）。这是净数的粗略汇总，不是对 Lucas 悖论的检验。' },
        { type: 'table', title: '各收入组的 CA/GDP（WDI，窗口内国年之和之比，%）', head: ['窗口', '高收入', '中高收入', '中低收入', '低收入'], rows: INC.map(r => [r[0]].concat(r[2].map(x => (x > 0 ? '+' : '−') + Math.abs(x).toFixed(2)))),
          note: '来源：WDI 指标 BN.CAB.XOKA.CD（经常账户差额，现价美元）与 NY.GDP.MKTP.CD；访问 2026-12-20。每组把窗口内**所有有 CA 与 GDP 数据的国年**的 CA 之和除以 GDP 之和；分类用 WDI 当前（2026-12）分类并追溯固定。**局限**：覆盖不全，各年国家数不同；组成由中国、俄罗斯与石油出口国主导；CA 是净数，看不到总流；现价美元汇总；不能区分 FDI 与债务；低收入组的 CA 含官方援助与侨汇（WDI 的 CA 含转移），不是私人资本净流入；该指标是否在低收入国家含官方转移，本课未核实，读数须谨慎。' },
        { type: 'text', paragraphs: ['**读法**：2000–09 年中高收入组整体为 CA 盈余（+2.31%）、高收入组略赤字（−0.59%）：这一时期净流不是“从富国流向穷国”，与 Lucas 悖论相容；也与下文的“全球储蓄过剩”叙述相容，但数据不能识别原因。低收入组的 CA 长期为负（最大 −8.83%），大量来自援助与侨汇，不能当作私人资本净流入。**后两个窗口**：2010–19（高收入 +0.70%、中低收入 −2.01%、低收入 −8.83%）与 2020–24（+0.25%、−1.40%、−6.58%）里，高收入组净借出、中低与低收入组净借入，符号与新古典预测（资本从富国流向穷国）一致；中高收入组为盈余（+0.10%、+0.96%），则与“越穷越借入”的排序不一致。所以 Lucas 悖论更多是规模与分布问题（净流远小于预测、各组内部与组间差异大），不是每个窗口方向都相反；粗略汇总不能检验它。'] },
        { type: 'text', paragraphs: [
          '**Lucas 悖论（概念，不推）**：若两国生产函数相同（Y = A K^α L^(1−α)）、规模报酬不变、资本完全流动，则资本劳动比相同；穷国 K/L 低，边际产品高，资本应流入。可现实里净流量远小于这个预测，且有时方向相反。Lucas (1990)（二手摘要，原文未读）提出人力资本外部性等解释；文献称 Alfaro、Kalemli-Özcan 与 Volosovych (2008) 的结果是 1970–2000 年制度质量是主要解释（仅二手摘要，期刊页码未核实）；另有 Reinhart–Rogoff 的 NBER 工作论文提出信用风险（仅核到标题与摘要片段）。**本课不选择其中一个。** Lucas 悖论是关于净流方向与规模的观察，不是否定投资的边际产品差异。' ] },
        { type: 'diagram', title: '三个命题：预测、观察与解释假说', question: '哪一步是恒等式、哪一步是度量、哪些边只是假说？数据能识别其中的哪一个？', caption: '读图（手机上可能需左右滑动）：上排是新古典预测、观察到的净流与三类解释（预测与观察之间是度量，不是因果）；中排是两个假说与“其他解释”；下排是它们共同指向的“世界实际利率↓”和美国 CA 赤字，以及恒等式 ΣCA ≡ 0。标“假说”的边本课没有识别证据。', w: 900, h: 480, fontSize: 15,
          nodes: [
            { id: 'lucas', x: 130, y: 60, w: 190, label: 'Lucas 预测', sub: '富国→穷国', kind: 'var', info: { what: '新古典预测：若生产函数相同、资本完全流动，穷国资本劳动比低、边际产品高，资本应净流入穷国。', formula: 'Y = A K^α L^(1−α)；MPK = αA(K/L)^(α−1)', assumption: '相同 A 与技术、规模报酬不变、完全流动。', counter: '这是一个预测，不是事实；与数据的比较是度量，不是因果。' } },
            { id: 'obs', x: 430, y: 60, w: 190, label: '观察：净流方向与规模', sub: '收入组 CA/GDP', kind: 'outcome', info: { what: '本课数据：2000–09 年中高收入组 CA 盈余 +2.31%，高收入组 −0.59%；低收入组的 CA 为负但含援助与侨汇。', assumption: 'WDI 的 CA（净数，现价美元，当前分类）。', counter: '净数看不到总流与构成；组成效应明显；不能读成私人资本净流动。' } },
            { id: 'inst', x: 730, y: 60, w: 190, label: '制度、人力资本、信用风险', sub: '摘要级文献', kind: 'var', info: { what: '三类被文献提出的解释：人力资本外部性（Lucas 1990）、制度质量（Alfaro 等 2008）、违约与信用风险（Reinhart–Rogoff）。', assumption: '仅摘要级核实；本课不选择其中一个。', counter: '这些解释之间不互斥，本课没有识别它们的证据。' } },
            { id: 'glut', x: 130, y: 210, w: 190, label: '全球储蓄过剩', sub: '假说（Bernanke 2005）', kind: 'shock', info: { what: '新兴与资源出口经济体的储蓄上升，压低世界实际利率，使美国等国 I − S 更高、CA 更负。', assumption: '世界 ΣS = ΣI；摘要级核实。', counter: '与 CA 数据相容，但不能被它识别；本课的 TIPS 序列无 1990 年代对照。', pitfall: '是假说，不是已证事实。' } },
            { id: 'other', x: 430, y: 210, w: 190, label: '货币政策 / 增长 / 人口', sub: '其他解释', kind: 'shock', info: { what: '对低实际利率的其他可能解释：货币政策立场、增长预期、人口年龄结构等。', assumption: '本课未建模、未检验。', counter: '同一批数据与这些解释同样相容。' } },
            { id: 'safe', x: 730, y: 210, w: 190, label: '安全资产需求', sub: '假说（Caballero 等）', kind: 'shock', info: { what: '金融发展落后地区无法产生足够多的好资产，资本流向美国，使美国 CA 为负。', assumption: 'Caballero–Farhi–Gourinchas (2008)，仅摘要级核实。', counter: '与“全球储蓄过剩”预测相近的 CA 模式但机制不同；本课没有区分二者的证据。', pitfall: '是假说，不是已证事实。' } },
            { id: 'rate', x: 280, y: 380, w: 190, label: '世界实际利率↓（据称）', sub: '本课无充分证据', kind: 'outcome', info: { what: '两个假说共同的中间环节：世界实际利率低。本课只有一条美国 10 年 TIPS 序列（2003 年起），无 1990 年代对照。', assumption: 'DFII10 年均 2003–2008 为 1.77–2.31%。', counter: '这条序列不足以证实或否定“下降”。' } },
            { id: 'usca', x: 570, y: 380, w: 170, label: '美国 CA 赤字', sub: '2003–2024 逐年为负', kind: 'outcome', info: { what: '美国 CA（IMF BOP）2003–2024 年逐年为负（−322 至 −1199 十亿美元）。', assumption: '年度、当年美元。', counter: '赤字本身不是危机条件；与两个假说都相容。' } },
            { id: 'sumca', x: 820, y: 380, w: 130, label: '世界 ΣCA ≡ 0', sub: '恒等式', kind: 'var', info: { what: '世界层面 ΣS ≡ ΣI，因而各国 CA 加总为零：一国赤字对应他国盈余。', formula: 'ΣCA ≡ 0', assumption: '核算恒等式；数据中的非零值来自误差与遗漏。', counter: '恒等式不说谁是原因，也不能区分“储蓄过剩”与“安全资产”。' } }
          ],
          edges: [
            { id: 'lucas_obs', from: 'lucas', to: 'obs', kind: 'measure', label: '预测 vs 观察', info: { what: '度量/比较关系，不是因果：把预测的资本流向与数据里的净流方向对照。', assumption: 'CA 作为净流的粗略代理。', counter: 'CA 是净数；预测针对私人资本的边际产品，二者口径不同。' } },
            { id: 'inst_obs', from: 'inst', to: 'obs', kind: 'causal', label: '假说：解释差距', info: { what: '这些因素被文献用来解释为什么净流与预测不符（人力资本、制度、违约风险）。', sign: '解释差距（方向依解释而异）', horizon: '长期', assumption: '摘要级；本课不选择。', counter: '没有识别证据；各解释可并存。' } },
            { id: 'glut_rate', from: 'glut', to: 'rate', kind: 'causal', label: '假说 −', info: { what: '全球储蓄上升使世界实际利率下降。', sign: '−', horizon: '数年', assumption: '世界 S(r) = I(r) 出清（见下面的两集团模型）。', counter: '本课的模型只是示意；真实世界里利率还受其他因素影响。' } },
            { id: 'other_rate', from: 'other', to: 'rate', kind: 'causal', label: '其他解释 −', info: { what: '货币政策、增长预期与人口等也可使实际利率下降。', sign: '−（方向依具体因素）', horizon: '数年', assumption: '本课未建模。', counter: '无法由本课的数据与这些解释区分。' } },
            { id: 'rate_usca', from: 'rate', to: 'usca', kind: 'causal', label: 'r↓→CA↓', info: { what: '世界利率低时，美国投资相对于国内储蓄更高，CA 更负（两期模型里 r 下降使 CA 下降）。', sign: 'r↓ → CA↓', horizon: '数年', formula: 'CA(r) 在两期模型内严格递增', assumption: '小国近似；美国是大国，会影响世界 r。', counter: '大国使 r 内生；美国的 CA 还受财政与消费偏好影响。' } },
            { id: 'safe_usca', from: 'safe', to: 'usca', kind: 'causal', label: '假说 ＋ 赤字', info: { what: '对美元安全资产的需求使资本流入美国，CA 更负。', sign: '＋（赤字扩大）', horizon: '数年', assumption: '摘要级；机制不同于储蓄过剩。', counter: '08.3 深入；不构成美元地位长期稳定的证明。' } },
            { id: 'usca_sum', from: 'usca', to: 'sumca', kind: 'identity', label: '他国盈余', info: { what: '世界加总为零：美国 CA 为负，则其他国 CA 加总为正。', formula: 'ΣCA ≡ 0', sign: '−（对其他国）', horizon: '同一期', assumption: '核算恒等式。', counter: '2006 年有数据国家加总 +76（误差、遗漏与覆盖缺口），不是经济含义。' } }
          ] },
        { type: 'text', paragraphs: ['**2006 年的对照（示意性，不是检验）**：WDI 国家级 CA（当年美元）：美国 −803（十亿美元），当年国家级赤字合计 −1323 的 60.7%；盈余前几位中国 +232、日本 +175、德国 +168、沙特阿拉伯 +103、俄罗斯 +92。把有数据的国家相加，2006 年盈余合计 1399、赤字合计 −1323，净 +76（177 国）；2012 年净 +271，2024 年净 +396（174 国）。**世界 CA 加总理论上为零**，这些非零值反映误差与遗漏、覆盖缺口，不是“世界对火星有盈余”，更不能写成“全球储蓄过剩 = 世界 CA 盈余”。'] },
        { type: 'chart', title: '美国 10 年期 TIPS 实际收益率（年均，FRED DFII10）', question: '2000 年代中期的美国实际收益率是否“特别低”？这条序列能否区分“全球储蓄过剩”与其他解释？', w: 760, h: 400,
          x: { min: 2003, max: 2027, label: '年份（2026 年为 1 月 2 日至 12 月 17 日的均值）', digits: 0, ticks: 6 }, y: { min: -1.5, max: 3, label: '%（日度数据的年算术平均）', digits: 1, ticks: 5 },
          series: [{ id: 'tips', label: 'DFII10 年均', pts: TIPS, labelAt: 'end', labelDy: -12, color: 'var(--c0)', info: { what: '美国 10 年期固定期限通胀指数国债（TIPS）的市场收益率，日度数据取年内算术平均。', assumption: '日度；缺失日（假日）不计；2026 年只到 12 月 17 日。', counter: '单一国家、单一期限的市场收益率，含流动性与通胀风险补偿，不等于“世界实际利率”；序列从 2003 年才开始。' } }],
          marks: [
            { id: 't03', label: '2003：2.06', x: 2003, y: 2.06, dy: -12, info: { what: '2003 年年均 2.06%（序列第一年）。', assumption: '日度均值。', counter: '无更早数据。' } },
            { id: 't08', label: '2008：1.77', x: 2008, y: 1.77, dy: -12, info: { what: '2008 年年均 1.77%。', assumption: '同上。', counter: '金融危机年，日度波动大。' } },
            { id: 't12', label: '2012：−0.48', x: 2012, y: -0.48, dy: 22, info: { what: '2012 年年均 −0.48%（序列第一次出现负的年均）。', assumption: '同上。', counter: '本课不评价原因。' } },
            { id: 't21', label: '2021：−0.91', x: 2021, y: -0.91, dy: 22, info: { what: '2021 年年均 −0.91%（序列年均最低）。', assumption: '同上。', counter: '本课不评价原因。' } }
          ],
          hlines: [{ y: 0, label: '0' }],
          caption: '来源：FRED，Market Yield on U.S. Treasury Securities at 10-Year Constant Maturity, Quoted on an Investment Basis, Inflation-Indexed（DFII10），日度，百分比，来源 H.15（美联储）；FRED 页面显示 Last Updated 2026-12-18，数据到 2026-12-17；访问并自行计算年均于 2026-12-20。**要点**（手机上可能需左右滑动）：2003–2008 年均 1.77–2.31%；2010–2021 每年均低于 1.77%（2012、2020、2021 为负）；2023–2026 为 1.68–2.28%。' },
        { type: 'text', paragraphs: ['**读法（不是识别）**：2003–2008 年年均 1.77–2.31%；2010–2021 年每年都低于其中最低的 1.77%，其中 2012、2020、2021 为负；2023–2026 年回到 1.7–2.3%。这条序列 2003 年才开始，**没有 1990 年代的对照**，所以不能据此说 2000 年代中期的实际利率“下降了”；它也只是美国一个期限的市场收益率（含流动性与通胀风险补偿），不等于世界实际利率。因此它只是背景：既没有证实、也没有否定“全球储蓄过剩”，本课仍把它标为假说。'] },
        { type: 'text', paragraphs: ['**均衡条件（E4）**：世界层面 ΣS(r) = ΣI(r)，即 ΣCA ≡ 0。**全球储蓄过剩假说**（Bernanke 2005 年 3 月 10 日 Sandridge Lecture，本课未读全文，仅摘要级）称：新兴与资源出口经济体的储蓄率与对外净借出上升，压低世界实际利率，使美国等国 I − S 更高、CA 更负。**安全资产需求假说**（Caballero–Farhi–Gourinchas，AER 2008，仅摘要级）称：金融发展落后的地区无法产生足够多的好资产，资本流向美国使美国 CA 为负。两者都是**假说**：它们与同一批 CA 数据相容，本课没有区分它们的证据；本课只有一条美国 10 年 TIPS 序列（见上图），不足以检验。用下图可以看到：在模型里，一个高储蓄偏好集团（β1 更大）的出现使世界出清利率下降，该集团 CA 为正。'] },
        { type: 'chart', title: '两个集团的世界：储蓄偏好上升如何压低出清利率（模型示意）', question: '集团 1 更耐心（β1 ↑）时，世界出清利率 r* 与两个集团的 CA 怎样变化？', w: 760, h: 440,
          x: { min: 0, max: 12, label: '世界实际利率 r（%）', digits: 0, ticks: 6 }, y: { min: -8, max: 8, label: '各集团 CA（Y1 = 100 的单位）', digits: 0, ticks: 4 },
          controls: [
            { id: 'b1', label: '集团 1 的 β1', min: 0.88, max: 1, step: 0.02, value: 0.98, digits: 2 },
            { id: 'w', label: '集团 1 的权重', min: 10, max: 90, step: 10, value: 50, unit: '%', digits: 0 }
          ],
          compute: v => {
            const W = world(v), c1 = [], c2 = [], cw = []; for (let r = 0; r <= 12.0001; r += 0.25) { const a = tp(Object.assign({}, W.P1, { r: r / 100 })).CA, b = tp(Object.assign({}, W.P2, { r: r / 100 })).CA; c1.push([r, a]); c2.push([r, b]); cw.push([r, W.w * a + (1 - W.w) * b]); }
            const rs = W.r * 100, d = Math.round((v.b1 - 0.96) * 100);
            const msg = d > 0 ? `β1 大于 β2：集团 1 更耐心，r* = ${f(rs, 2)}% 介于两集团的封闭利率 ${f(W.ra1 * 100, 2)}%（集团 1）与 ${f(W.ra2 * 100, 2)}%（集团 2）之间；集团 1 CA 为正（净借出），集团 2 为负` : d < 0 ? `β1 小于 β2：集团 1 更不耐心，r* = ${f(rs, 2)}% 介于两集团的封闭利率 ${f(W.ra2 * 100, 2)}%（集团 2）与 ${f(W.ra1 * 100, 2)}%（集团 1）之间；集团 1 CA 为负（净借入），集团 2 为正` : `β1 等于 β2：两集团相同，r* = ${f(rs, 2)}% 等于封闭利率，两集团 CA 均为 0`;
            return {
              series: [
                { id: 'c1', label: '集团 1 的 CA', pts: c1, labelAt: 'end', labelDy: -10, color: 'var(--c0)', info: { what: '集团 1 在各世界 r 下的 CA（两期模型，A = 7、Ȳ2 = 65，β = β1）。', formula: 'CA1(r) = S1 − I1', sign: '随 r 上升（本模型内可证）', assumption: '示意：两个集团除 β 外相同。', counter: '真实世界的差异不止偏好：金融发展、制度、人口等。' } },
                { id: 'c2', label: '集团 2 的 CA', pts: c2, labelAt: 'start', labelDy: v.b1 > 0.96 ? 20 : -10, color: 'var(--c1)', info: { what: '集团 2 在各世界 r 下的 CA（β2 = 0.96）。', formula: 'CA2(r) = S2 − I2', assumption: '同上。', counter: '同上。' } },
                { id: 'cw', label: '世界加权 CA', pts: cw, dashed: true, labelAt: 8, labelDy: 46, color: 'var(--c3)', info: { what: '权重 w 与 1−w 的加权和；在 r* 处等于零（E4：世界 ΣCA = 0）。', formula: 'w·CA1 + (1−w)·CA2 = 0', assumption: '均衡条件：世界储蓄 = 世界投资。', counter: '真实 CA 加总不为零（误差与遗漏）。' } }
              ],
              vlines: [{ x: rs, label: `r* = ${f(rs, 2)}%` }],
              marks: [{ id: 'm1', label: `集团 1：${f(W.ca1, 2)}`, x: rs, y: W.ca1, dy: W.ca1 >= W.ca2 ? -10 : 20, info: { what: '出清利率下集团 1 的 CA。', assumption: '示意。', counter: '不是任何真实国家。' } }, { id: 'm2', label: `集团 2：${f(W.ca2, 2)}`, x: rs, y: W.ca2, dy: W.ca1 >= W.ca2 ? 20 : -10, info: { what: '出清利率下集团 2 的 CA。', assumption: '示意。', counter: '不是任何真实国家。' } }],
              readouts: [{ label: '世界出清利率 r*', value: rs, unit: '%', digits: 2 }, { label: '集团 1 的封闭利率', value: W.ra1 * 100, unit: '%', digits: 2 }, { label: '集团 2 的封闭利率', value: W.ra2 * 100, unit: '%', digits: 2 }, { label: '集团 1 的 CA', value: W.ca1, digits: 2 }, { label: '集团 2 的 CA', value: W.ca2, digits: 2 }],
              message: msg + '。这是模型内的演示，不是对 2000 年代的检验。' };
          },
          caption: '示意：两个集团除 β 外完全相同（A = 7，Ȳ2 = 65，Y1 = 100），集团 2 固定为 β2 = 0.96。把 β1 调高相当于“世界储蓄偏好上升”：该集团的封闭利率下降，世界出清利率 r* 随之下降。r* 由 w·CA1(r) + (1−w)·CA2(r) = 0 数值求得。' },
        { type: 'callout', tone: 'pitfall', paragraphs: ['“全球储蓄过剩”**不是已被证明的事实**。它的恒等式部分只是 CA ≡ S − I（有些国家 S 大于 I，另一些国家小于）；行为部分（谁的储蓄为何上升、世界 r 如何响应）是假说。同一批 CA 数据与“安全资产需求”相容，也可以与货币政策、增长预期、人口等对低实际利率的其他解释相容；本课只有一条美国 10 年 TIPS 序列，也没有识别策略。'] },
        { type: 'details', summary: '展开：美元资产的特殊地位（只点到，08.3 深入）', blocks: [{ type: 'text', paragraphs: ['文献称（Gourinchas–Rey 2007，仅摘要级）美国对外资产的收益高于对外负债的收益，构成上“短借长贷”；上节美国 2008 年的数据显示，外国人撤出（GIN −79%）的同时美国居民回收对外资产，净流未降。这两件事能说明美国融资的具体机制，但**不能推出美国“无限”融资能力，更不构成美元地位长期稳定的证明**。美元地位、全球美元流动性与“过度特权”的论证属于 08.3。'] }] }
      ] },

    /* ============ 6. sudden stop ============ */
    { id: 'stop', title: '突然中断：总流入骤降时账务怎样平衡', lead: '总流入下降 φ 的缺口，账务上只能由三种东西填补：官方储备动用、居民资金回流、经常账户被迫调整（CA 上升）。这是恒等式；谁来承担是行为与经验问题。',
      blocks: [
        { type: 'diagram', title: '突然中断的账务（示意）', question: '总流入下降 φ 时，储备动用 Rd 与居民回流 Rp 要多大，才能不迫使 CA 被迫调整（上升）？', w: 760, h: 380,
          nodes: [
            { id: 'gin', x: 130, y: 70, w: 170, label: '总流入 GIN', sub: '', kind: 'var', info: { what: '突后总流入 GIN1 = (1−φ)·GIN0。', formula: 'GIN1 = (1−φ)·GIN0', assumption: '示意数字。', counter: 'φ = 1 表示完全中断（GIN1 = 0），本图 φ ≤ 1；真实数据里 GIN 可以变负（非居民净撤出）。' } },
            { id: 'gout', x: 430, y: 70, w: 170, label: '总流出 GOUT', sub: '', kind: 'var', info: { what: '含官方储备。突后总流出 GOUT1 = GOUT0 − Rd − Rp。', formula: 'GOUT1 = GOUT0 − Rd − Rp', assumption: '假设居民没有新增外逃（Rp ≥ 0 只代表回流）。', counter: '居民外逃（GOUT ↑）会加剧缺口，本图不含。' } },
            { id: 'res', x: 650, y: 40, w: 150, label: '储备动用 Rd', sub: '', kind: 'policy', info: { what: '央行动用官方储备：使 GOUT 下降（账务上是资产减少）。', formula: 'Rd ≥ 0', assumption: '有可动用的储备。', counter: '储备不足时无法承担；远期头寸不在本图。' } },
            { id: 'rep', x: 650, y: 130, w: 150, label: '居民回流 Rp', sub: '', kind: 'actor', info: { what: '居民把境外资产变现带回：使 GOUT 下降。', formula: 'Rp ≥ 0', assumption: '居民有境外资产可变现。', counter: '居民同时外逃时反向。' } },
            { id: 'ca', x: 280, y: 280, w: 200, label: '经常账户 CA1', sub: '', kind: 'outcome', info: { what: 'CA1 = GOUT1 − GIN1（KA = EO = 0）。ΔCA = φ·GIN0 − Rd − Rp。', formula: 'CA1 = GOUT1 − GIN1；ΔCA = φ·GIN0 − Rd − Rp', assumption: '恒等式 E7；KA = EO = 0。', counter: '泰国 1997 年 EO 为 −3.2 十亿美元，不为零。' } }
          ],
          edges: [
            { id: 'gin_ca', from: 'gin', to: 'ca', kind: 'identity', label: '−（GIN ↓ 使 CA ↑）', labelAt: 0.5, info: { what: 'CA ≡ GOUT − GIN：总流入下降，若其他不变，CA 必须上升（赤字缩小或转为盈余）。', formula: 'CA1 = GOUT1 − GIN1', sign: '−', horizon: '即期（季度）', assumption: '恒等式；KA = EO = 0。', counter: '“CA 上升”是被迫收缩，往往伴 I ↓、Y ↓，不等于“改善”。' } },
            { id: 'gout_ca', from: 'gout', to: 'ca', kind: 'identity', label: '＋', labelAt: 0.45, info: { what: '总流出越多（净增持外国资产），CA 越大。', formula: 'CA1 = GOUT1 − GIN1', sign: '＋', horizon: '即期', assumption: '同上。', counter: '居民回流（GOUT ↓）与储备动用都使 CA 下降，即缓冲了被迫收缩。' } },
            { id: 'res_gout', from: 'res', to: 'gout', kind: 'identity', label: '−', info: { what: '动用储备使总流出下降。', sign: '−', assumption: '定义。', counter: '储备耗尽后不可持续。' } },
            { id: 'rep_gout', from: 'rep', to: 'gout', kind: 'identity', label: '−', info: { what: '居民回流使总流出下降。', sign: '−', assumption: '定义。', counter: '居民外逃使 GOUT ↑，需要另行建模。' } }
          ],
          controls: [
            { id: 'gin0', label: '突前总流入 GIN0', min: 5, max: 25, step: 1, value: 15, unit: '% GDP' },
            { id: 'gout0', label: '突前总流出 GOUT0', min: 0, max: 15, step: 1, value: 7, unit: '% GDP' },
            { id: 'phi', label: '总流入下降比例 φ', min: 0, max: 100, step: 10, value: 60, unit: '%' },
            { id: 'rd', label: '储备动用 Rd', min: 0, max: 12, step: 1, value: 4, unit: '% GDP' },
            { id: 'rp', label: '居民回流 Rp', min: 0, max: 8, step: 1, value: 2, unit: '% GDP' }
          ],
          compute: v => { const phi = v.phi / 100, ca0 = v.gout0 - v.gin0, gin1 = (1 - phi) * v.gin0, gout1 = v.gout0 - v.rd - v.rp, ca1 = gout1 - gin1, dca = ca1 - ca0, gap = phi * v.gin0;
            const w = Math.abs(dca) < 1e-9 ? '缓冲恰好填满缺口：CA 不必调整（ΔCA = 0）' : dca > 0 ? `缓冲（Rd + Rp = ${f(v.rd + v.rp, 0)}）小于缺口（${f(gap, 1)}）：CA 被迫上升 ${f(dca, 1)} 个百分点（${shiftTxt(ca0, ca1)}）` : `缓冲（Rd + Rp = ${f(v.rd + v.rp, 0)}）大于缺口（${f(gap, 1)}）：CA 比突前下降 ${f(-dca, 1)} 个百分点（${shiftTxt(ca0, ca1)}）`;
            return {
              readouts: [{ label: '突前 CA0 = GOUT0 − GIN0', value: ca0, unit: '% GDP', digits: 1 }, { label: '缺口 φ·GIN0', value: gap, unit: '% GDP', digits: 1 }, { label: '突后 CA1', value: ca1, unit: '% GDP', digits: 1, tone: dca > 1e-9 ? 'warn' : '' }, { label: 'ΔCA = φ·GIN0 − Rd − Rp', value: dca, unit: '百分点', digits: 1 }],
              nodes: { gin: { sub: `${f(v.gin0, 0)} → ${f(gin1, 1)}` }, gout: { sub: `${f(v.gout0, 0)} → ${f(gout1, 1)}` }, res: { sub: `Rd = ${f(v.rd, 0)}` }, rep: { sub: `Rp = ${f(v.rp, 0)}` }, ca: { sub: `${f(ca0, 1)} → ${f(Math.abs(ca1) < 1e-9 ? 0 : ca1, 1)}`, tone: dca > 1e-9 ? 'warn' : '' } },
              edges: { res_gout: { width: 1.5 + v.rd * 0.4 }, rep_gout: { width: 1.5 + v.rp * 0.4 } },
              message: w + '。这是恒等式；真实中谁来承担（I ↓ 还是 S ↑）与汇率反应（06.3、06.4）是另一回事。' }; },
          caption: '示意：基线 GIN0 = 15，GOUT0 = 7（CA0 = −8），φ = 60%，Rd = 4，Rp = 2 ⇒ ΔCA = 9 − 6 = +3，CA1 = −5。φ = 100% 且无缓冲：ΔCA = +15，CA1 = +7。均为设定值，不是任何国家的数据。' },
        { type: 'text', paragraphs: ['**突然中断 (sudden stop)** 在本课指总流入大幅且快速下降，常伴经常账户被迫调整（CA 上升）与产出下降。Calvo (1998) 系统讨论了这一现象（仅核到摘要，全文未读；本课不断言该术语的起源）；摘要称即便 CA 赤字完全由 FDI 融资也可能发生，股权与长期债务融资可能减弱此类危机，且他没有提供预测框架。本课不判定一次中断的原因（基本面、传染、自我实现，文献有分歧）。下图用恒等式 E7：设突前 GIN0、GOUT0（均 % GDP，GOUT 含储备），突后 GIN1 = (1−φ)·GIN0，GOUT1 = GOUT0 − Rd − Rp。'] },
        jump('前置（FA、EO 的符号与记账）：', ['06.1']),
        { type: 'table', title: '四个示意情景（% GDP）', head: ['情景', 'GIN0', 'GOUT0', 'CA0', 'φ', 'Rd', 'Rp', 'ΔCA', 'CA1'], rows: [['A 完全中断、无缓冲', '15', '7', '−8', '1.0', '0', '0', '+15', '+7'], ['B 中断 60%、储备 4、回流 2', '15', '7', '−8', '0.6', '4', '2', '+3', '−5'], ['C 中断 60%、储备 9', '15', '7', '−8', '0.6', '9', '0', '0', '−8'], ['D 中断 30%、储备 0、回流 3', '15', '7', '−8', '0.3', '0', '3', '+1.5', '−6.5']], note: '核对：A：CA1 = 7 − 0 = 7；B：GOUT1 = 1，GIN1 = 6，CA1 = −5；C：GOUT1 = −2，GIN1 = 6，CA1 = −8；D：GOUT1 = 4，GIN1 = 10.5，CA1 = −6.5。' },
        { type: 'derivation', title: 'E7：突然中断的账务', assumptions: ['KA = EO = 0（否则 CA 的定义要加入它们）', 'GOUT 含官方储备', 'Rd、Rp 为 % GDP'],
          steps: [
            { expr: 'CA ≡ GOUT − GIN', why: '国际收支记账（06.1）：CA + KA + EO ≡ GOUT − GIN，KA = EO = 0' },
            { expr: 'GIN1 = (1−φ)·GIN0，GOUT1 = GOUT0 − Rd − Rp', why: '定义 φ、Rd、Rp' },
            { expr: 'CA1 = GOUT1 − GIN1 = (GOUT0 − GIN0) + φ·GIN0 − Rd − Rp', why: '代入并整理' },
            { expr: 'ΔCA = CA1 − CA0 = φ·GIN0 − Rd − Rp', why: '减去 CA0 = GOUT0 − GIN0' },
            { expr: 'ΔCA = 0 ⇔ Rd + Rp = φ·GIN0', why: '无需 CA 调整的条件' }
          ], result: '恒等式，没有行为假设。缓冲不足（Rd + Rp < φ·GIN0）则 CA 被迫上升（经常账户调整，视 CA0 可表现为赤字缩小、转为盈余或盈余扩大）；账务上这是 CA = S − I 中 I ↓ 与 S ↑ 的某种组合，哪一项承担是经验问题。' },
        { type: 'chart', title: '泰国：总流入、CA 与储备（十亿美元）', question: '1996→1997 年总流入的缺口由什么承担？', w: 760, h: 420,
          x: { min: 1994, max: 1999, label: '年份', digits: 0, ticks: 5 }, y: { min: -20, max: 30, label: '十亿美元', digits: 0, ticks: 5 },
          series: [
            { id: 'gin', label: '总流入 GIN', pts: THA.map(r => [r[0], r[2]]), labelAt: 1995, labelDy: -10, color: 'var(--c0)', info: { what: '非居民的负债净发生额：直接投资 + 证券投资 + 其他投资。1994–96 主要是其他投资（贷款）；1997 年起转为负。', formula: 'GIN = D + P + O', assumption: '年度、美元。', counter: '年度数据掩盖季度内的时序；1998 年直接投资流入反升至 7.3 十亿美元，但其他投资净撤出 14.1。' } },
            { id: 'ca', label: '经常账户 CA', pts: THA.map(r => [r[0], r[1]]), labelAt: 1998, labelDy: -12, color: 'var(--c1)', info: { what: 'CA 从 −14.7（1996）到 −3.0（1997）到 +14.2（1998）。', assumption: '同上。', counter: 'CA 反转同时受汇率贬值与衰退影响，本课不能分离。' } },
            { id: 'res', label: '储备净增（IMF R_F）', pts: THA.map(r => [r[0], r[7]]), labelAt: 1995, labelDy: -12, color: 'var(--c3)', info: { what: 'IMF R_F 的官方储备净增：1996 +2.2、1997 −9.9。', assumption: '与 FA − (GOUT_ex − GIN) 逐年对账一致（泰国衍生品净额为 0.0）；央行远期头寸不在内。', counter: '储备资产流量，不含远期头寸与估值变动。' } }
          ],
          vlines: [{ x: 1997, label: '1997' }],
          caption: '来源：IMF BOP（泰国，年度，美元；dataflow IMF.STA:BOP 21.0.0），下载 2026-12-20；数据库更新日 2026-12-18 引自 06.1 页面（未独立核实），此后修订未跟踪。**要点**（手机上可能需左右滑动）：GIN 由 1996 年 +17.9 变为 1997 年 −0.8（1998 年 −6.5）；CA −14.7 → −3.0 → +14.2；储备净增 +2.2 → −9.9 → +1.4。' },
        { type: 'text', paragraphs: ['**真实案例：1997 年泰国**。事件日期（已核实）：1997-07-02 泰国汇率制度改为“管理浮动”（IMF 新闻简报 NB/97/12，“Effective July 2, 1997”）；1997-08-20 IMF 新闻稿 97/37 发布：备用安排 (SBA) 授权提款至多 SDR 29 亿（约 39 亿美元），34 个月；各来源总融资约 127 亿美元。（正式求助日期与董事会批准日期的各种说法，本课未核实，不写。）下表与图使用 IMF BOP（BPM6，年度，美元）与 WDI，自行下载并计算（2026-12-20）。'] },
        { type: 'table', title: '泰国的总流入与账务（十亿美元，年度）', head: ['年', 'CA', 'GIN', '其中 D', '其中 P', '其中 O（贷款存款）', 'GOUT_ex', '储备净增（IMF R_F）', 'EO', 'GDP'],
          rows: THA.map(r => [String(r[0]), sg(r[1], 1), sg(r[2], 1).replace('+', ''), f(r[3], 1), f(r[4], 1), f(r[5], 1), f(r[6], 1), sg(r[7], 1), sg(r[8], 1), f(r[9], 1)]),
          note: '来源：IMF BOP，泰国（接口网址见来源列表），下载 2026-12-20；GDP（现价美元）来自 WDI NY.GDP.MKTP.CD。GIN = L_NIL_T 的 D+P+O；GOUT_ex = A_NFA_T 的 D+P+O；**储备净增直接取自 IMF 的 R_F（A_T，官方储备资产的净获得）**，并与 FA − (GOUT_ex − GIN)（泰国衍生品净额为 0.0）逐年对账一致。**GIN 含全部非居民、全部部门，含官方部门负债**（按 BPM6，使用 IMF 信贷记入其他投资负债），不是纯私人资本。CA + KA + EO − FA 在 1994–2000 每年均为 0.00。' },
        { type: 'text', paragraphs: [
          '**账务（1996→1997）**：总流入 GIN 由 +17.9 变为 −0.8，下降 18.65（约占 1996 年 GDP 的 10.2%）；居民对外资产净增 GOUT_ex 由 −1.6 变为 +2.9（+4.5）；储备净增由 +2.2 变为 −9.9（−12.1）；CA 由 −14.7 变为 −3.0（+11.7）；EO 由 −2.6 变为 −3.2（−0.6）。核对：ΔFA = 4.5 + 18.65 − 12.1 = +11.05 ≈ ΔCA + ΔEO = 11.1（四舍五入）。**读法**：1997 年的总流入缺口主要由储备动用（12.1）与经常账户调整（CA 上升 11.7）承担，居民对外资产净增还抵消了 4.5。'
        ] },
        { type: 'details', summary: '展开：1996→1998 的总流入占比、官方部门分解与 WDI 实体变量', blocks: [{ type: 'text', paragraphs: [
          '**总流入占 GDP**：1995 年 15.0%、1996 年 9.8%、1997 年 −0.5%、1998 年 −5.7%（分母 GDP 随美元贬值下降，比率受分母影响）。**1996→1998**：GIN 减少 24.4（约 1996 年 GDP 的 13.3%）。银行等存款机构的其他投资负债净发生额（IMF 条目 O_FL1_S122）：1994 +14.3、1995 +13.2、1996 +2.9、1997 −3.0、1998 −11.8、1999 −11.6（十亿美元）。**GIN 含官方部门**：1997 年 O 项 −9.2 ≈ 存款机构 −3.0 + 官方部门（货币当局与政府，含 IMF 贷款）+3.4 + 其他部门（O_FL1_S1Z，含非金融企业）−9.6；1998 年 −14.1 ≈ −11.8 + 4.9 − 7.3（十亿美元，四舍五入可差 0.1；官方部门为央行贷款与存款、政府贷款三项之和）。可见 O 项里私人部门的净撤出比 O 项总额更大，官方融资部分抵消，不能把 GIN 整体读成纯私人资本。',
          '**WDI 的实体变量**：CA/GDP −5.5%（1994）、−8.0%（1995、1996）、−2.0%（1997）、**+12.5%（1998）**；I/Y 42.5%（1996）→ 34.3%（1997）→ **20.1%（1998）**，S/Y 34.6% → 32.3% → 31.7%。1996→1998：I/Y 下降 22.4 个百分点，S/Y 下降 2.9 个百分点：投资下降是主要部分（WDI 的 CA 与 S − I 口径略有差异，所以不写精确占比）。商品与服务进口（BoP 借方）：1996 年 83.5 → 1997 年 72.4 → 1998 年 48.5（−42%，十亿美元）。实际 GDP 增速：+5.7%（1996）、−2.8%（1997）、**−7.6%（1998）**、+4.6%（1999）。汇率（年均，泰铢/美元，即 e = 本币/外币）：25.3（1996）→ 31.4（1997）→ **41.4**（1998）：e 上升 = 泰铢贬值。总储备（含黄金，WDI）：38.6（1996）→ **26.9**（1997）→ 29.5（1998）（十亿美元）。'] }] },
        { type: 'table', title: '同一方法下的五个国家（不是独立证据）', head: ['国家', 'GIN：1996 → 1998（十亿美元）', 'CA/GDP：1996 → 1998（%）', '1998 年实际 GDP 增速（%）'], rows: [['泰国', '+17.9 → −6.5', '−8.0 → +12.5', '−7.6'], ['韩国', '+48.9 → −1.0', '−3.9 → +10.1', '−4.9'], ['印尼', '+11.4 → −3.8', '−3.4 → +4.3', '−13.1'], ['马来西亚', '+5.3 → +2.7（仍为正；1999 缺 O 项）', '−4.4 → +13.2', '−7.4'], ['菲律宾', '+12.7 → +1.1', '−4.2 → +2.1', '−0.5']],
          note: '来源：IMF BOP（GIN 与 CA）、WDI（GDP 与增速），同样的计算方法，下载 2026-12-20；**马来西亚的 CA/GDP 用 WDI 的 BN.CAB.XOKA.CD 除以 GDP**（IMF 的马来西亚 CA 只有本币序列）。**这些不是独立证据**（同一地区、同一冲击），也不支持“总流入降幅越大衰退越深”的统计结论（n = 5，口径未控制）。' },
        { type: 'callout', tone: 'counter', paragraphs: ['**局限（必须随案例阅读）**：(1) 年度数据掩盖季度内时序；(2) 储备远期头寸（泰国央行远期合约）不在表内；(3) 本课不判定中断的原因（基本面、传染、自我实现）；(4) 单一国家，不是统计证据；(5) CA 反转同时受贬值与衰退影响，**不能分离**；(6) EO 不小（1997 年 −3.2，不到 GIN 缺口的 1/5，但不可忽略）。'] },
        { type: 'diagram', title: '突然中断的两条正反馈', question: '总流入骤降为什么可能自我放大？官方储备与最后贷款人分别在哪一步打断回路？', caption: '读图（手机上可能需左右滑动）：正反馈 1：总流入↓ → 投资与产出↓ → 银行不良↑ → 再撤出 → 总流入再↓；正反馈 2：总流入↓ → 汇率贬值 e↑ → 外币债务负担↑ → 再撤出。官方储备作用于 e 与外币债务负担，最后贷款人作用于银行不良与再撤出。', w: 960, h: 560, fontSize: 15,
          nodes: [
            { id: 'gin', x: 110, y: 235, w: 150, label: '总流入↓', sub: 'φ ↑', kind: 'shock', info: { what: '外国债权人撤出或不展期。', formula: 'GIN1 = (1−φ)·GIN0', assumption: '触发原因本课不判定。', counter: '美国 2008 年 GIN 骤降但净流未降，没有触发该回路。' } },
            { id: 'inv', x: 300, y: 80, w: 150, label: '投资与产出↓', sub: '被迫调整', kind: 'outcome', info: { what: 'CA 被迫上升（经常账户调整）时，账务上是 I ↓ 与 S ↑ 的组合；I ↓ 经乘数（02.1）使 Y ↓。', formula: 'CA ≡ S − I', assumption: '需求端产出决定；价格黏性。', counter: '出口强劲或实际汇率贬值带动出口时产出下降较小（06.4）。' } },
            { id: 'bank', x: 580, y: 80, w: 150, label: '银行不良↑', sub: '净值↓', kind: 'var', info: { what: '产出下降与资产价格下跌使银行损失上升。', assumption: '银行资产负债表脆弱（02.5）。', counter: '资本充足、有最后贷款人时损失可被吸收。' } },
            { id: 'lolr', x: 850, y: 80, w: 150, label: '最后贷款人 / 资本缓冲', sub: '政策', kind: 'policy', info: { what: '最后贷款人（LOLR）向有偿付能力但缺流动性的银行提供流动性；资本缓冲吸收损失。它们作用在“银行不良 → 再撤出”这条边上。', assumption: '银行本身有偿付能力；以本币负债为主时央行可发行本币。', counter: '外币负债无法靠本币创造；银行资不抵债时不是流动性问题，最后贷款人不能替代资本。' } },
            { id: 'bs', x: 850, y: 235, w: 150, label: '再撤出', sub: '展期失败', kind: 'outcome', info: { what: '资产负债表恶化使外国债权人拒绝展期，总流入进一步下降。', assumption: '债权人预期恶化。', counter: '官方融资（如泰国 1997-08 的 IMF 备用安排与总融资）可部分替代。' } },
            { id: 'E', x: 300, y: 390, w: 150, label: '汇率贬值 e↑', sub: '本币/外币', kind: 'var', info: { what: '资本外流使本币承压：e = 本币/外币上升表示本币贬值。汇率如何决定见 06.3。', assumption: '浮动或被迫放弃钉住。', counter: '本课不推汇率决定。' } },
            { id: 'fx', x: 580, y: 390, w: 150, label: '外币债务负担↑', sub: '币种错配', kind: 'stock', info: { what: '外币负债的本币价值随 e 上升而上升；本币收入不变时，资产负债表恶化。', formula: '本币价值 = e × 外币负债', assumption: '币种错配、未对冲。', counter: '负债本币化或已对冲时，此回路弱。' } },
            { id: 'res', x: 440, y: 505, w: 170, label: '官方储备/干预', sub: '政策（Rd）', kind: 'policy', info: { what: '动用官方储备：以外币直接满足外币支付，或进入外汇市场抑制本币贬值。它作用在“总流入↓ → e↑”与“外币债务负担↑”两处。', formula: 'GOUT1 = GOUT0 − Rd − Rp（见上一图）', assumption: '有可动用的储备（含黄金的总储备，WDI）。', counter: '储备有限：泰国 1997 年储备净增 −9.9 十亿美元、总储备 38.6 → 26.9（1996 → 1997），仍未阻止贬值与撤出；央行远期头寸不在表中。' } }
          ],
          edges: [
            { id: 'gin_inv', from: 'gin', to: 'inv', kind: 'causal', label: '− 被迫调整', info: { what: '缺口无法由储备与回流填补时 CA 被迫上升，账务上 I 下降。', sign: '−', horizon: '数季', assumption: 'E7。', counter: '储备充足可延缓。' } },
            { id: 'inv_bank', from: 'inv', to: 'bank', kind: 'causal', label: '产出↓ 损失↑', info: { what: '产出与收入下降使贷款违约上升。', sign: '＋（对不良贷款）', horizon: '数季', assumption: '外币债务与资产价格联动。', counter: '最后贷款人、资本缓冲。' } },
            { id: 'bank_bs', from: 'bank', to: 'bs', kind: 'feedback', label: '正反馈 1', info: { what: '银行损失使外国债权人撤出：Y ↓ → 银行不良 ↑ → 总流入进一步 ↓。', sign: '＋（放大）', horizon: '数月–数季', assumption: '债权人对银行信用担忧。', counter: '政府担保、官方融资、最后贷款人打断。' } },
            { id: 'lolr_bank', from: 'lolr', to: 'bank', kind: 'policy', label: '− 吸收损失', info: { what: '最后贷款人提供流动性、资本缓冲吸收损失，使“产出下降”不必转成“银行不良上升”。', sign: '−（对银行不良）', horizon: '即期–数月', assumption: '银行有偿付能力；缓冲足够。', counter: '资不抵债的银行需要资本重组而不是流动性；外币流动性受限于储备。' } },
            { id: 'lolr_bs', from: 'lolr', to: 'bs', kind: 'policy', label: '− 稳定预期', info: { what: '可信的流动性支持使债权人不必抢先撤出，打断正反馈 1。', sign: '−（对再撤出）', horizon: '即期', assumption: '承诺可信；有财政与货币空间。', counter: '承诺不可信或本币负债之外的外币缺口，最后贷款人无能为力；也有道德风险。' } },
            { id: 'gin_E', from: 'gin', to: 'E', kind: 'causal', label: '＋ 资本外流', info: { what: '总流入下降与外汇需求使本币承压（e ↑）。', sign: '＋', horizon: '数周', assumption: '汇率不被钉死；机制见 06.3。', counter: '钉住汇率时压力体现为储备下降。' } },
            { id: 'E_fx', from: 'E', to: 'fx', kind: 'causal', label: '＋ 估值', info: { what: '本币贬值使外币负债的本币价值上升。', formula: '本币价值 = e × 外币负债', sign: '＋', horizon: '即期', assumption: '币种错配、未对冲。', counter: '见下一节的示意。' } },
            { id: 'fx_bs', from: 'fx', to: 'bs', kind: 'feedback', label: '正反馈 2', info: { what: '资产负债表恶化使债权人再次撤出。', sign: '＋（放大）', horizon: '数周–数月', assumption: '同上。', counter: '本币负债、对冲、官方流动性。' } },
            { id: 'res_E', from: 'res', to: 'E', kind: 'policy', label: '− 干预', info: { what: '出售外币资产、干预汇市，抑制本币贬值。', sign: '−（对 e）', horizon: '即期', assumption: '有储备且干预可信。', counter: '储备耗尽后无法维持；投机压力大时干预可能加速储备流失。' } },
            { id: 'res_fx', from: 'res', to: 'fx', kind: 'policy', label: '− 外币流动性', info: { what: '以储备直接偿付到期外币债务或向银行提供外币，降低外币债务负担；负担下降后，“外币债务负担 → 再撤出”那条边才会随之减弱。', sign: '−（对外币债务负担）', horizon: '即期–数月', assumption: '储备足以覆盖短期外币负债；偿付的外币债务减少总外币负债，若是央行向银行再提供外币，则银行的净外币头寸不一定变化。', counter: '储备只覆盖有限额度；外币负债规模过大时无效。“再撤出”的下降是 fx → 再撤出 那条边上的间接作用，不是本边的符号。' } },
            { id: 'bs_gin', from: 'bs', to: 'gin', kind: 'feedback', label: '总流入再↓', info: { what: '再次撤出回到总流入，完成回路。', sign: '＋（放大）', horizon: '数周', assumption: '同上。', counter: '本课没有泰国数据来量化两条回路，只引用汇率与信贷/GDP。' } }
          ] }
      ] },

    /* ============ 7. domestic finance ============ */
    { id: 'finance', title: '资本流入如何改变国内金融：信贷、错配与逆转', lead: '资本流入本身不坏。风险来自它进入银行、变成短期外币债务去支持本币长期资产，并在逆转时被放大。',
      blocks: [
        { type: 'chart', title: '泰国：银行对私人部门信贷/GDP（选定年份）', question: '1990–1996 年流入扩张期，信贷/GDP 怎样变化？逆转后又怎样？', w: 760, h: 380,
          x: { min: 1990, max: 2000, label: '年份（仅所列年份有数据点，线只起连接作用）', digits: 0, ticks: 5 }, y: { min: 60, max: 180, label: '信贷/GDP（%）', digits: 0, ticks: 6 },
          series: [{ id: 'cr', label: '银行信贷/GDP', pts: [[1990, 83.4], [1993, 108.0], [1996, 146.3], [1997, 166.5], [1999, 127.7], [2000, 105.1]], labelAt: 'end', labelDy: -10, color: 'var(--c0)', info: { what: '银行对私人部门的国内信贷占 GDP 的比例（WDI）。', assumption: '银行对私人部门的国内信贷占 GDP 的比例；本课未核对分子分母的逐项变动。', counter: '这是描述，不是流入导致信贷扩张的因果识别；其他原因（国内政策、需求）未排除。' } }],
          vlines: [{ x: 1997, label: '1997' }],
          caption: '来源：WDI 指标 FD.AST.PRVT.GD.ZS；访问 2026-12-20。只列了 6 个年份，线只起连接作用，不代表中间年份。**要点**（手机上可能需左右滑动）：信贷/GDP 83.4%（1990）→ 146.3%（1996）→ 166.5%（1997）→ 105.1%（2000）。' },
        { type: 'text', paragraphs: [
          '**行为链**（本课只作行为陈述，机制细节在 02.4、02.5）：(1) 总流入（尤其银行借外债）上升 → 国内信贷扩张；(2) 信贷与资产价格上升 → 需求与进口上升 → CA 下降；(3) 同时累积币种错配（外币负债、本币资产）与期限错配（短期负债支持长期资产）；(4) 触发后总流入骤降 → 突然中断（上节）。**反例**：流入以 FDI 与股权为主时不易迅速撤出，信贷效应也较弱；FDI 也非绝对安全（泰国 1998 年 FDI 流入反升至 7.3 十亿美元，但其他投资净撤出 14.1）。文献称（Forbes–Warnock 2012，仅摘要级）全球风险与极端流量事件的关联较强、国内因素通常较弱。',
          '**前期积累的数据**：泰国银行对私人部门信贷/GDP（WDI FD.AST.PRVT.GD.ZS，选定年份）。1997 年的 166.5% 高于 1996 年；该比率的分子与分母（本币口径）的逐项变动本课未核对。'] },
        { type: 'text', paragraphs: ['**币种错配的算术（示意）**：设一家银行资产 100（全为本币、价值不变），净值 k，负债 100 − k，其中外币负债占负债的比例为 fp。汇率 e = 本币/外币；e 上升 d% 表示本币贬值 d%，外币负债的本币价值上升 d%。若没有对冲：净值 = k − (100 − k)·fp·d。这只是估值的算术，不含贬值对资产价值的反向影响与对冲；汇率如何决定见 06.3。'] },
        { type: 'table', title: '资本流入的其他渠道与政策应对（概念性归纳，不是本课的识别结果）', head: ['渠道或应对', '机制', '方向与例外', '归属课'],
          rows: [
            ['流入 → 实际汇率升值', '流入使本币需求上升，名义或实际汇率升值，抑制出口、增加进口', 'NX 下降，是 CA 下降的一条渠道；钉住汇率下表现为储备增加与国内货币扩张；中央银行的冲销干预可部分抵消，本课不展开', '06.3、06.4、06.5'],
            ['流入 → 资产价格', '流入压低融资成本、推高股价与房价，抵押品价值上升，信贷约束放松', '可形成信贷与资产价格的正反馈；流入以 FDI 进入可贸易部门时较弱', '02.4、02.5'],
            ['资本流动管理（资本管制）', '对流入或流出征税、设限额或最低持有期', '本课不评价有效性；可能被绕过；与三元悖论相关', '06.5'],
            ['宏观审慎政策', '限制银行外币借款与贷款成数、设逆周期资本缓冲，直接针对错配与信贷扩张', '针对金融体系的风险而不是流量本身；执行与效果取决于制度，本课没有国别证据', '02.5'],
            ['官方储备与最后贷款人', '在突然中断时填补外币缺口、稳定债权人预期（见上节的两条反馈图）', '储备有限；本币央行不能无限创造外币流动性', '本课、06.5']],
          note: '这是对机制的概括性说明；本课只有泰国的信贷/GDP 与币种错配算术，没有为每条渠道提供独立数据。表中“归属课”指该机制的主要讲授位置，仅作导航。' },
        { type: 'chart', title: '银行净值与本币贬值幅度（示意）', question: '外币负债占比越高、资本越薄，多大幅度的本币贬值会使净值变为负？', w: 760, h: 400,
          x: { min: 0, max: 100, label: '本币贬值幅度 d（%，e 上升）', digits: 0, ticks: 5 }, y: { min: -100, max: 20, label: '净值（资产 = 100）', digits: 0, ticks: 6 },
          controls: [{ id: 'k', label: '净值 k（占资产）', min: 5, max: 15, step: 1, value: 10, unit: '%', digits: 0 }, { id: 'fp', label: '外币负债占负债比例', min: 0, max: 100, step: 10, value: 50, unit: '%', digits: 0 }, { id: 'd', label: '当前本币贬值幅度 d', min: 0, max: 100, step: 5, value: 25, unit: '%', digits: 0 }],
          compute: v => { const nw = nwBank(v, v.d), pts = [[0, v.k], [100, nwBank(v, 100)]], dstar = v.fp > 0 ? 10000 * v.k / ((100 - v.k) * v.fp) : null;
            const msg = nw > 1e-9 ? `当前 d = ${f(v.d, 0)}%：净值 ${f(nw, 2)} 为正` : nw < -1e-9 ? `当前 d = ${f(v.d, 0)}%：净值 ${f(nw, 2)} 为负（技术性资不抵债）` : `当前 d = ${f(v.d, 0)}%：净值恰为 0`;
            return { series: [{ id: 'nw', label: '净值', pts, labelAt: 'end', labelDy: -10, color: 'var(--c0)', info: { what: '净值随本币贬值幅度线性下降；斜率 −(100 − k)·fp。', formula: '净值 = k − (100 − k)·fp·d', sign: 'd：−；fp：使下降更陡', horizon: '即期（估值）', assumption: '资产全为本币、价值不变；外币负债未对冲；一次性估值。', counter: '本币资产价格与出口收入对贬值的反应、对冲、外币资产都会改变；示意，不是对任何银行的估计。' } }],
              hlines: [{ y: 0, label: '净值 = 0' }], marks: [{ id: 'now', label: `d = ${f(v.d, 0)}% → ${f(nw, 1)}`, x: v.d, y: nw, dy: v.d > 60 ? 22 : -12, info: { what: '当前设定下的净值。', formula: `${f(v.k, 0)} − ${f(100 - v.k, 0)}×${f(v.fp / 100, 2)}×${f(v.d / 100, 2)}`, assumption: '见曲线。', counter: '示意。' } }],
              readouts: [{ label: '当前净值', value: nw, digits: 2, tone: nw < -1e-9 ? 'bad' : '' }, { label: '使净值为 0 的贬值幅度', value: dstar == null ? '无（无外币负债）' : f(dstar, 1) + '%' }], message: msg + '。期限错配（短期负债展期失败）是另一条独立的脆弱性，本图未画。' }; },
          caption: '示意：资产 100，全为本币资产；净值 k，外币负债占负债的 fp，未对冲。例：k = 10、fp = 50% 时，d* = 22.2%。不是对泰国银行体系的估计。' },
        { type: 'callout', tone: 'pitfall', paragraphs: ['**“资本流入 = FDI”是误解**：FDI 只是总流入的一类。泰国 1994–96 年的总流入主要是其他投资（贷款，O），1996 年 D、P、O 分别为 2.3、3.7、11.8（十亿美元）。**“CA 赤字国一定会遭遇危机”也不对**：美国 CA 赤字在 2003–2024 年逐年为负，没有突然中断；关键在融资来源、币种与资产负债表（美元地位属 08.3）。'] }
      ] },

    /* ============ 8. limits ============ */
    { id: 'limits', title: '常见误解、反例与模型解释不了的事', lead: '同一等式可以讲出很多故事，本课的证据只能支持其中一部分。',
      blocks: [
        { type: 'table', title: '常见误解与更准确的说法', head: ['误解', '更准确的说法', '依据'],
          rows: [['CA 赤字国被外国人“占便宜”', 'CA ≡ S − I，赤字只是国内储蓄少于投资，由外国储蓄补足；好坏取决于投资回报（A ↑ 的情形）', '两期模型'], ['F–H 系数高说明资本不流动', '高 b_FH 有多种来源；同一 OECD 平衡样本 2000–09 的 b_FH 只有 0.19，说明它不是稳定的结构参数', '23 国数据'], ['F–H 系数低说明资本完全流动', '同样不对；模型里 A 变化使 b_FH 为负，不是“完全流动”的证据', '两期模型'], ['总流入下降 = 突然中断', '美国 2008 年 GIN −79% 而净流不变', 'IMF BOP'], ['突然中断必然是基本面差', '本课不选择；Calvo 摘要称即便 CA 赤字完全由 FDI 融资也可发生，且没有提供预测框架', '文献摘要'], ['资本应从富国流向穷国', '这是新古典预测；2000–09 年中高收入组整体为 CA 盈余；解释有人力资本、制度质量、信用风险等，本课不选择', 'WDI 汇总'], ['全球储蓄过剩已被证明', '是假说；CA 数据与之相容但不能识别；实际利率下降还有其他解释', '文献摘要'], ['WDI 的 S − I 严格等于 CA', '不严格：OECD 2000–23 国年最大绝对偏差 10.79 个百分点', 'WDI'], ['储备充足就不会有突然中断', '储备只改变账务分担（E7）；两条正反馈与居民外逃可使缓冲失效（本课未量化）', 'E7']],
          note: '各条的数据来源见前文各节与来源列表。' },
        { type: 'callout', tone: 'counter', paragraphs: ['**本课模型解释不了**：(a) 为什么 F–H 系数跨时间与跨样本变化这么大；(b) 突然中断的触发与传染；(c) 为什么资本流向美国的“安全资产需求”能持续这么久（08.3）；(d) 2000 年代 CA 数字与实际利率之间的因果关系（本课只有一条美国 10 年 TIPS 序列，无识别）。**数据层面的未核实项**：IMF 数据库更新日（引自 06.1，未独立核实）与此后的修订；OECD 官网成员名单（官网返回 403，已用 Wikipedia 二手核对）；泰国央行远期头寸；WDI 的 BN.CAB.XOKA 在低收入国家是否含官方转移；FH 原文的样本与系数。'] }
      ] }
  ],
  quiz: [
    { q: '某国 S = 24% GDP，I = 21% GDP（KA = EO = 0）。净资本流入 NKI（% GDP）是多少？', answer: -3, tol: 0.01, unit: '% GDP', why: 'CA = S − I = +3%；NKI ≡ GIN − GOUT ≈ −CA = −3%（净流出，即对外净借出）。', section: 'netgross', type: '计算' },
    { q: '某国 GIN = 15% GDP，GOUT（含储备）= 7% GDP。总流入下降 60%，居民回流 2、储备动用 4（均 % GDP）。新的 CA（% GDP）是多少？', answer: -5, tol: 0.01, unit: '% GDP', why: 'CA0 = 7 − 15 = −8；ΔCA = φ·GIN0 − Rd − Rp = 0.6×15 − 4 − 2 = +3；CA1 = −5。（GOUT1 = 1，GIN1 = 6，CA1 = 1 − 6 = −5。）', section: 'stop', type: '计算' },
    { q: '同上（GIN0 = 15，φ = 60%），要保持 CA 不变，需要 Rd + Rp 为多少（% GDP）？', answer: 9, tol: 0.01, unit: '% GDP', why: '无需 CA 调整的条件：Rd + Rp = φ·GIN0 = 0.6×15 = 9。', section: 'stop', type: '计算' },
    { q: '名义 GDP 增速 g = 4%，NIIP/Y 稳定在 −75%。稳态 CA/Y（%）是多少？', answer: -3, tol: 0.01, unit: '%', why: 'ca = g·b* = 0.04 × (−0.75) = −3.0%。假设 b 稳定且忽略估值与收益差。', section: 'fh', type: '计算' },
    { q: '两期小国模型：只把 β 由 0.96 提高到 0.98（其余为基线）。I、S、CA 如何变化？', options: ['I、S 都上升，所以 CA 变化方向无法确定', 'I 下降而 S 上升：更耐心的家庭把更多资源转给未来，使投资下降，所以 CA 变化很小', 'I 不变；S 上升；CA 由约 −0.01 升到 +0.88', 'S 不变而 I 上升，所以 CA 下降'], answer: 2, why: 'I1 = [αA/(1+r)]^(1/(1−α)) 只取决于 A 与 r，β 只进入消费，所以 I 不变；C1 = W/(1+β) 下降使 S 上升，CA = S − I 上升。这就是“分离性质”。', section: 'twoperiod', type: '模型' },
    { q: '读表：泰国 1996→1997，CA 改善多少（十亿美元，保留一位小数）？', answer: 11.7, tol: 0.05, unit: '十亿美元', why: 'CA 由 −14.7 变为 −3.0，改善 11.7；同期 GIN 减少 18.65，储备净增由 +2.2 变为 −9.9（−12.1），GOUT_ex 增加 4.5。', section: 'stop', type: '读表' },
    { q: '2007→2008 年，美国 GIN 从 2190 降到 462（十亿美元），CA 几乎不变（−721 → −677）。能否说美国发生了突然中断？', options: ['不能：居民同时回收了对外资产（GOUT_ex 1563 → −322），净流基本未变', '能：总流入下降 79%，满足“总流入大幅且快速下降”，而且 CA 没有改善，所以美国一定发生了突然中断', '能：CA 没有改善，说明美国在 2008 年已经完全失去了外部融资，只能靠国内储蓄来支付全部投资', '无法判断：IMF 数据不含 GOUT，所以对该年的任何结论都没有数据依据，也无法区分总流与净流，更谈不上与别的年份比较，因而这一问没有答案'], answer: 0, why: '本课的操作性说法是“总流入骤降且净融资受影响”；美国 2008 年 GIN −79%，但 GOUT_ex 同时降到负值，GIN − GOUT_ex 由 627 变为 785，没有被迫的 CA 调整（CA 上升）。', section: 'netgross', type: '读图' },
    { q: '关于 Feldstein–Horioka 回归斜率 b_FH，哪项说法最恰当？', options: ['b_FH 越接近 0，说明资本越不受限制，所以它是资本流动程度的稳定结构参数，可以在不同国家与不同时期之间直接比较，并据此排名', 'b_FH 对窗口敏感（同一 23 国：2000–09 为 0.19，1990–99 为 0.67），不宜当作稳定的结构参数', '只要 b_FH 为正，就足以证明该国实行了资本管制，因为资本自由流动时斜率必为 0', 'b_FH 为正是统计显著性检验的结论，说明资本不流动，并且这个结论对所有窗口都成立'], answer: 1, why: 'b_FH 是横截面相关的度量，共同冲击、政策反应、偿付约束、大国与融资摩擦都能使它为正，A 的变化会使它为负；本课也没有做显著性检验。', section: 'fh', type: '概念' },
    { q: '两期模型中，“投资机会更好（A ↑）”使 CA 下降而 S 也下降。这与横截面 b_FH 为正是否矛盾？', options: ['矛盾：说明模型是错的，应当放弃完全资本流动假设，并且改用封闭经济模型来解释数据', '不矛盾：因为 A ↑ 使 I 与 S 同时上升，所以横截面 b_FH 在模型里为正', '无法判断：b_FH 是横截面统计量，与两期模型的结论没有任何关系，也不能互相对照', '不矛盾：A ↑ 使 I 升 S 降，b_FH 为负；正斜率另有其他原因'], answer: 3, why: 'A ↑ → I ↑ 且 W ↑ → C1 ↑ → S ↓，CA = S − I ↓。S 与 I 反向移动，若国家差异主要来自 A，则 b_FH 为负。模型不包含共同冲击、政策反应或摩擦，所以只解释“分离性质”。', section: 'twoperiod', type: '概念' },
    { q: '一国银行大量借入短期美元贷款，用于本币长期放贷，近年总流入以银行贷款为主。若全球风险厌恶突然上升，最可能的描述是哪项？', options: ['总流入基本不变，因为银行放出的是长期贷款，不能提前收回，所以资产负债表不受影响', '账务上 GIN 下降只会由 CA 上升（调整）来填补，储备与居民回流都不起作用，行为上也不会有任何放大机制，所以结果完全可以预测', '缺口由 Rd、Rp 或 ΔCA 填补；期限与币种错配可形成正反馈', '总流入下降使 CA 恶化，因为 CA ≡ GIN − GOUT，所以 GIN 下降必然使 CA 下降'], answer: 2, why: 'E7：ΔCA = φ·GIN0 − Rd − Rp，是恒等式；行为链（期限与币种错配）是上一节两条正反馈图里的回路。若流入以 FDI/股权为主则降幅较小。第四项符号错：CA ≡ GOUT − GIN，总流入下降使 CA 上升。', section: 'finance', type: '场景' },
    { q: '读表：2000–09 年中高收入组 CA/GDP 为 +2.31%、高收入组 −0.59%。这是否说明“资本从穷国流向富国”？', options: ['能：中高收入国家都在向高收入国家净借出，所以这就是资本从穷国流向富国的直接证据', '能：低收入组 CA 为 −4.44% 说明私人资本大量流入穷国，与其余两组一起构成完整图景', '无法比较：CA 只适用于美国，其他国家的 CA 与资本流动没有关系，所以不能做任何结论', '不能：这是含大经济体的净流粗略汇总，低收入组 CA 含援助与侨汇'], answer: 3, why: '只部分相容：数据支持净流没有“从富国到穷国”，但不能把 CA 读成私人资本净流动，更看不到总流方向与构成（FDI 或债务）。', section: 'glut', type: '读表' },
    { q: '教学小样本（希腊、意大利、法国、德国、瑞士，2010–19）b_FH = 0.494，R² = 0.89；23 国同期 b_FH = 0.478，R² = 0.57。这说明什么？', options: ['小样本更可靠，因为 R² 更高，所以应当以 0.494 与 0.89 作为 b_FH 的估计', '斜率相近；小样本、挑选样本使 R² 虚高，R² 与斜率衡量的是不同的东西', '23 国样本的斜率更小，所以说明这 23 个国家的资本比 5 个国家更自由地流动', '两个 R² 的差证明小样本里资本流动性更差，所以 5 国样本比 23 国样本更能代表世界'], answer: 1, why: '斜率几乎相同，R² 的差异来自样本构成与挑选；不能由此推断资本流动性。', section: 'fh', type: '概念' },
    { q: '示意：一家银行资产 100（全为本币），净值 10，负债 90 中外币负债占 50%，未对冲。本币贬值多少（%）净值降为 0？', answer: 22.2, tol: 0.1, unit: '%', why: '外币负债 = 90 × 50% = 45（按贬值前汇率）；净值 = 10 − 45·d = 0 ⇒ d = 22.2%。示意，忽略贬值对资产价值的影响与对冲。', section: 'finance', type: '计算' },
    { q: '把有数据的国家的 CA（当年美元）相加，2006 年盈余合计 1399、赤字合计 −1323（十亿美元），净 +76。应该怎样解读？', options: ['世界对火星有盈余，说明全球储蓄过剩已被证明，可直接写成全球储蓄过剩等于世界 CA 盈余', '世界 CA 加总理论上为零；+76 反映误差与遗漏、覆盖缺口，不是经济含义', '+76 说明 WDI 的 CA 数据有错误，应当丢弃该年的全部数据，改用别的数据库', '世界 CA 加总应当等于世界 GDP 的 1%，+76 是正常现象'], answer: 1, why: '世界层面 ΣS ≡ ΣI，因而 ΣCA ≡ 0；非零值来自统计误差与覆盖缺口。2012 年净 +271，2024 年净 +396（174 国），同样不是经济含义。', section: 'glut', type: '概念' },
    { q: '读图：美国 10 年期 TIPS 收益率年均 2008 年为 1.77%，2012 年为 −0.48%（FRED DFII10，2003 年起）。这条序列能否检验“全球储蓄过剩压低了 2000 年代的实际利率”？', options: ['不能：序列无 1990 年代对照，水平变化也可有货币政策等多种原因', '能：2003–2008 年的年均都高于 2012 年，说明全球储蓄过剩在 2000 年代已被证明，所以这条序列识别了该假说', '能：2012 年年均为负，直接证明全球储蓄过剩在 2012 年达到顶峰，因此该序列既识别了原因也给出了时间', '不能：FRED 不提供美国的实际利率数据，所以这条序列没有任何用途，也无法画出年均值图'], answer: 0, why: '这是单一国家、单一期限的市场收益率，序列 2003 年才开始，没有“之前”的对照；它的水平变化不能识别原因。本课仍把全球储蓄过剩标为假说。', section: 'glut', type: '读图' }
  ],
  sources: [
    { label: 'World Bank, World Development Indicators（WDI）API', url: 'https://api.worldbank.org/v2/country/all/indicator/NY.GNS.ICTR.ZS?format=json&per_page=20000&date=1960:2025', note: '指标 NY.GNS.ICTR.ZS、NE.GDI.TOTL.ZS、BN.CAB.XOKA.GD.ZS、BN.CAB.XOKA.CD、NY.GDP.MKTP.CD、NY.GDP.MKTP.KD.ZG、FI.RES.TOTL.CD、PA.NUS.FCRF、FD.AST.PRVT.GD.ZS；WDI lastupdated 2026-12-16，下载并自行计算于 2026-12-20；随各国统计局与 IMF 修订。OECD-38 名单见下方 Wikipedia 条目的二手核对。马来西亚 CA 取 WDI。' },
    { label: 'IMF Balance of Payments（BOP）SDMX 接口，美国与泰国等', url: 'https://api.imf.org/external/sdmx/2.1/data/IMF.STA,BOP/THA.*.*.*.A?startPeriod=1993&endPeriod=2001', note: 'dataflow IMF.STA:BOP 21.0.0；DSD_BOP 24.0.0（2026-12-20 经接口核对）；年度，美元，BPM6；L_NIL_T、A_NFA_T、A_T/R_F（官方储备资产流量）、CA、FA、EO 等；下载并自行计算于 2026-12-20；数据库更新日 2026-12-18 引自 06.1 页面，本课未独立核实；此后修订未跟踪。美国 GOUT_ex 不含衍生品与储备；泰国储备净增直接取 R_F。' },
    { label: 'FRED：Market Yield on U.S. Treasury Securities at 10-Year Constant Maturity, Quoted on an Investment Basis, Inflation-Indexed（DFII10）', url: 'https://fred.stlouisfed.org/series/DFII10', note: '来源 H.15（美联储）；日度，百分比；页面显示 Last Updated 2026-12-18，数据 2003-01-02 至 2026-12-17；经公开表页 https://fred.stlouisfed.org/data/DFII10.txt 取得（2026-12-20），年均为本课自行计算。' },
    { label: 'IMF 新闻简报 NB/97/12（1997-07-02）', url: 'https://www.imf.org/en/News/Articles/2015/09/29/18/03/nb9712', note: '泰国自 1997-07-02 起改为管理浮动（“Effective July 2, 1997”）；已读。' },
    { label: 'IMF 新闻稿 97/37（1997-08-20 发布）', url: 'https://www.imf.org/en/News/Articles/2015/09/14/01/49/pr9737', note: 'SBA 至多 SDR 29 亿（约 39 亿美元），34 个月；总融资约 127 亿美元；已读。页面只给出发布日期，董事会批准日期未核实。' },
    { label: 'OECD, “OECD welcomes Costa Rica as its 38th Member”（2021-05-25）', url: 'https://www.oecd.org/en/about/news/press-releases/2021/05/oecd-welcomes-costa-rica-as-its-38th-member.html', note: '成员数 38。官网页面当日（2026-12-20）返回 403，未直取，标题、日期与“第 38 个成员”经检索确认。' },
    { label: 'Wikipedia, “OECD”（成员与加入年表）', url: 'https://en.wikipedia.org/wiki/OECD', note: '二手核对：38 个成员与本课所用的三字母国家代码名单逐国一致，哥斯达黎加（2021-05）之后无新增；访问 2026-12-20。OECD 官网成员页返回 403，未能直取，所以不是官方来源核实。' },
    { label: 'Obstfeld & Rogoff (2000), The Six Major Puzzles in International Macroeconomics, NBER Working Paper 7777', url: 'https://www.nber.org/papers/w7777', note: '仅摘要级；页码有两说，不写页码。' },
    { label: 'Reinhart & Rogoff, Serial Default and the “Paradox” of Rich-to-Poor Capital Flows, NBER Working Paper 10296', url: 'https://www.nber.org/papers/w10296', note: '仅核到标题与摘要片段，未读。' },
    { label: 'Bernanke (2005-03-10), The Global Saving Glut and the U.S. Current Account Deficit, Sandridge Lecture, Richmond', url: 'https://www.federalreserve.gov/boardDocs/Speeches/2005/200503102/', note: '日期与标题经检索核实；全文未读，论点仅摘要级。' },
    { label: 'Caballero, Farhi & Gourinchas (2008), An Equilibrium Model of “Global Imbalances” and Low Interest Rates, AER 98(1): 358–393', url: 'https://www.nber.org/papers/w11996', note: '书目与摘要核实；全文未读。' },
    { label: 'Gourinchas & Rey (2007), From World Banker to World Venture Capitalist, NBER Working Paper 11563', url: 'https://www.nber.org/papers/w11563', note: '摘要级；08.3 深入。' },
    { label: 'Forbes & Warnock (2012), Capital Flow Waves: Surges, Stops, Flight, and Retrenchment, Journal of International Economics 88(2): 235–251', url: 'https://www.nber.org/papers/w17351', note: '摘要级核实；识别规则未读，本课不引用。' },
    { label: 'Feldstein & Horioka (1980), Domestic Saving and International Capital Flows, Economic Journal 90(358): 314–329', note: '无链接（未核实可访问页面），仅书目/摘要级：书目经 RePEc 核实；原文未读，其样本与系数本课不引用。' },
    { label: 'Lucas (1990), Why Doesn’t Capital Flow from Rich to Poor Countries?, American Economic Review 80(2): 92–96', note: '无链接（未核实可访问页面），仅书目/摘要级：书目经检索核实，内容仅二手摘要，原文未读。' },
    { label: 'Alfaro, Kalemli-Özcan & Volosovych (2008), Review of Economics and Statistics', note: '无链接（未核实可访问页面），仅书目/摘要级：仅二手摘要，卷期与页码未核实。' },
    { label: 'Calvo (1998), Capital Flows and Capital-Market Crises: The Simple Economics of Sudden Stops, Journal of Applied Economics 1(1): 35–54', note: '无链接（未核实可访问页面），仅书目/摘要级：书目与摘要经 RePEc 与大学库页核实，全文未读；本课不断言“sudden stop”一词的起源。' },
    { label: 'Milesi-Ferretti & Tille (2011), The Great Retrenchment: International Capital Flows during the Global Financial Crisis, Economic Policy 26(66)', note: '无链接（未核实可访问页面），仅书目/摘要级：仅摘要，全文未读。' },
    { label: 'Blanchard, Macroeconomics, 8th ed.（本课未查阅）', note: '无链接（书籍），仅书目级：未查阅原书，章节号未验证，只按主题范围对应。' }
  ],
  related: [{ id: '06.1', why: 'BoP 记账恒等式、CA 与 NIIP 的存量-流量关系（本课的前置）' }, { id: '06.3', why: '汇率决定与平价条件（本课只用 e 作估值示意）' }, { id: '06.4', why: 'NX 与实际汇率、开放经济政策' }, { id: '06.5', why: '汇率制度、三元悖论与资本管制' }, { id: '01.1', why: 'CA ≡ S − I 的来源' }, { id: '01.2', why: 'NIIP 是存量，GIN、GOUT 是流量' }, { id: '05.3', why: '两期模型、欧拉方程与对数效用' }, { id: '05.1', why: '期限溢价与低实际利率的背景' }, { id: '02.4', why: '风险溢价与信用周期' }, { id: '02.5', why: '金融危机的放大机制' }]
});
})();
