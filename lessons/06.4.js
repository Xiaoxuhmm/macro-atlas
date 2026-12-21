/* Lesson 06.4 — 开放经济政策。Source of truth: docs/lessons/06.4-knowledge.md
   记号（全组统一）：e = 1 单位外币的本币价格（e↑ = 本币贬值）；Q = e·P* 除以 P；e^e = 预期汇率；E_t[·] 才是期望算子。
   所有“示意”数字不是历史数据；真实数据来自 FRED（表页 https://fred.stlouisfed.org/data/<ID>.txt，访问 2026-12-20）。 */
(function () {
/* ---------- 小工具 ---------- */
const fx = (x, d) => { const s = Number(x).toFixed(d == null ? 2 : d); return /^-0\.?0*$/.test(s) ? s.slice(1) : s; };
const sg = (x, d) => (+fx(x, d) > 0 ? '+' : '') + fx(x, d);
const LESSON_TITLES = { '01.1': '国民账户与部门', '02.3': 'IS-LM 模型', '03.4': 'IS-LM-PC 模型', '05.4': '预期与政策', '06.1': '国际收支', '06.2': '全球资本流动', '06.3': '汇率与平价条件', '06.5': '汇率制度与三元悖论' };
const jump = (prefix, ids) => ({ type: 'custom', render(w, K) {
  const row = K.h('div', 'links', null, w);
  K.h('span', 'muted small', prefix, row);
  ids.forEach(id => { const b = K.h('button', 'link', `→ ${id} ${LESSON_TITLES[id]}`, row); b.type = 'button'; b.onclick = () => { location.hash = '#/' + id; }; });
} });

/* ---------- 真实数据（FRED 表页，2026-12-20 下载；x = 年 + (季−1)/4，即季度起点） ---------- */
const REER = [[2000.0, 97.63], [2000.25, 100.26], [2000.5, 101.42], [2000.75, 103.83], [2001.0, 104.84], [2001.25, 107.21], [2001.5, 106.9], [2001.75, 107.05], [2002.0, 108.41], [2002.25, 106.8], [2002.5, 105.05], [2002.75, 105.34], [2003.0, 103.07], [2003.25, 99.65], [2003.5, 100.03], [2003.75, 96.44], [2004.0, 94.6], [2004.25, 97.39], [2004.5, 96.52], [2004.75, 92.76], [2005.0, 91.67], [2005.25, 93.46], [2005.5, 94.43], [2005.75, 95.16], [2006.0, 93.77], [2006.25, 93.3], [2006.5, 93.1], [2006.75, 91.31], [2007.0, 91.31], [2007.25, 90.07], [2007.5, 88.06], [2007.75, 84.58], [2008.0, 82.7], [2008.25, 81.84], [2008.5, 83.59], [2008.75, 90.25], [2009.0, 92.28], [2009.25, 89.43], [2009.5, 86.89], [2009.75, 84.33], [2010.0, 84.72], [2010.25, 86.09], [2010.5, 84.91], [2010.75, 81.38], [2011.0, 80.33], [2011.25, 78.92], [2011.5, 79.41], [2011.75, 81.77], [2012.0, 81.17], [2012.25, 82.91], [2012.5, 82.82], [2012.75, 81.09]];      // BIS 广义实际有效汇率（FRED RBUSBIS），月度 → 季度均值，2020=100
const NXGDP = [[2000.0, -3.565], [2000.25, -3.537], [2000.5, -3.817], [2000.75, -3.942], [2001.0, -3.846], [2001.25, -3.434], [2001.5, -3.497], [2001.75, -3.468], [2002.0, -3.588], [2002.25, -3.934], [2002.5, -4.075], [2002.75, -4.487], [2003.0, -4.701], [2003.25, -4.595], [2003.5, -4.487], [2003.75, -4.449], [2004.0, -4.747], [2004.25, -5.099], [2004.5, -5.304], [2004.75, -5.591], [2005.0, -5.457], [2005.25, -5.473], [2005.5, -5.714], [2005.75, -6.04], [2006.0, -5.815], [2006.25, -5.773], [2006.5, -5.936], [2006.75, -5.254], [2007.0, -5.2], [2007.25, -5.178], [2007.5, -5.005], [2007.75, -4.959], [2008.0, -5.244], [2008.25, -5.223], [2008.5, -5.285], [2008.75, -4.302], [2009.0, -2.917], [2009.25, -2.492], [2009.5, -2.934], [2009.75, -3.23], [2010.0, -3.449], [2010.25, -3.622], [2010.5, -3.658], [2010.75, -3.42], [2011.0, -3.703], [2011.25, -3.735], [2011.5, -3.624], [2011.75, -3.799], [2012.0, -3.748], [2012.25, -3.488], [2012.5, -3.205], [2012.75, -3.142]];    // NETEXP / GDP ×100（FRED，季调年率，名义），%

/* ---------- 模型（线性示意；全部纯函数，msgtest 对独立数值解检验） ---------- */
const B0 = { c0: 200, c1: 0.6, T: 200, G: 200, b0: 80, b1: 0.1, b2: 20, m: 0.2, ms: 0.2, N: 200, k: 0.5, l: 25, Ms: 425, is: 3 };
const AOf = m => 1 / (1 - B0.c1 - B0.b1 + m);
const AO = AOf(B0.m);
/* reg: 'A' 浮动、e^e 外生；'B' 浮动、静态预期（i = i*+δ）；'F' 钉住在 e0。dG, dM(=ΔM^s), dT, dYs(=ΔY*), H, h, ee(=e^e), dl(=δ, pp) */
function solve(q) {
  const p = Object.assign({ reg: 'A', dG: 0, dM: 0, dT: 0, dYs: 0, H: 1, h: 100, ee: 1, dl: 0, e0: 1 }, q), b = B0;
  const Ao = b.c0 - b.c1 * (b.T + p.dT) + b.b0 + b.G + p.dG + b.N;
  let Y, i, e;
  if (p.reg === 'A') {
    const ey = ii => p.ee * Math.pow((1 + (b.is + p.dl) / 100) / (1 + ii / 100), p.H);
    const Yi = ii => AO * (Ao - b.b2 * ii + p.h * (ey(ii) - 1) + b.ms * p.dYs);
    const g = ii => (b.k * Yi(ii) - (b.Ms + p.dM)) / b.l - ii;
    let lo = -60, hi = 100; for (let n = 0; n < 200; n++) { const mid = (lo + hi) / 2; if (g(mid) > 0) lo = mid; else hi = mid; }
    i = (lo + hi) / 2; e = ey(i); Y = Yi(i);
  } else if (p.reg === 'B') {
    i = b.is + p.dl; Y = (b.Ms + p.dM + b.l * i) / b.k; e = 1 + (Y / AO - Ao + b.b2 * i - b.ms * p.dYs) / p.h;
  } else { i = b.is + p.dl; e = p.e0; Y = AO * (Ao - b.b2 * i + p.h * (e - 1) + b.ms * p.dYs); }
  const NX = b.N - b.m * Y + p.h * (e - 1) + b.ms * p.dYs, I = b.b0 + b.b1 * Y - b.b2 * i, C = b.c0 + b.c1 * (Y - b.T - p.dT);
  return { Y, i, e, NX, I, C, Ms: b.k * Y - b.l * i, G: b.G + p.dG };
}
const BASE = solve({});
const P0 = q => Object.assign({ reg: 'A', dG: 0, dM: 0, dT: 0, dYs: 0, H: 1, h: 100, ee: 1, dl: 0, e0: 1 }, q);
/* (Y,i) 平面：IS 曲线上利率为 ii 时的产出。fixedE=true：汇率钉住在 e0（固定汇率的 IS）；否则 e 由 UIP（A 闭合）随 ii 变 */
function isY(q, ii, fixedE) { const p = P0(q), b = B0, Ao = b.c0 - b.c1 * (b.T + p.dT) + b.b0 + b.G + p.dG + b.N;
  const e = fixedE ? p.e0 : p.ee * Math.pow((1 + (b.is + p.dl) / 100) / (1 + ii / 100), p.H);
  return AO * (Ao - b.b2 * ii + p.h * (e - 1) + b.ms * p.dYs); }
const lmI = (Y, dM) => (B0.k * Y - (B0.Ms + (dM || 0))) / B0.l;
const D = (q) => { const r = solve(q); return { Y: r.Y - BASE.Y, i: r.i - BASE.i, e: r.e - BASE.e, NX: r.NX - BASE.NX, I: r.I - BASE.I, r }; };

const regName = { A: '浮动 A', B: '浮动 B', F: '固定' };
const mkRows = (label, q, regs) => regs.map((reg, k) => { const d = D(Object.assign({ reg }, q)); return [k === 0 ? label : '', regName[reg], sg(d.Y, 2), sg(d.i, 3), fx(d.r.e, 4), sg(d.NX, 2)]; });
const rowsFloat = () => [].concat(mkRows('G +10', { dG: 10 }, ['A', 'B', 'F']), mkRows('M^s +20', { dM: 20 }, ['A', 'B', 'F']));
const rowsShock = () => [].concat(mkRows('外国收入 Y* +100', { dYs: 100 }, ['A', 'B', 'F']), mkRows('税收 T +10', { dT: 10 }, ['A', 'B', 'F']),
  mkRows('预期贬值 e^e = 1.05', { ee: 1.05 }, ['A']), [['', '浮动 B', '不适用（e^e = e）', '', '', '']], mkRows('风险溢价 δ +1pp（B 行是线性 LM 的产物，非结论）', { dl: 1 }, ['A', 'B', 'F']));
/* “读第一/二行”文字：全部由 solve() 现算，保证与表对账 */
function floatReadText() {
  const par = x => (x < 0 ? '(−' + fx(-x) + ')' : fx(x)), sgn = x => (x < 0 ? '−' : '+') + fx(Math.abs(x));
  const g = D({ reg: 'A', dG: 10 }), dC = g.r.C - BASE.C, dI = g.I, hde = 100 * g.e, crowd = B0.b2 * g.i, ind = B0.b1 * g.Y, m = D({ reg: 'A', dM: 20 }), ac = 1 / (1 - B0.c1 - B0.b1), clM = ac / (1 + ac * B0.b2 * B0.k / B0.l);
  return ['**读第一行（A 闭合，ΔG=+10）**：用同一组数对账两次。①**支出法**：ΔY = ΔC + ΔI + ΔG + ΔNX = ' + par(dC) + ' + ' + par(dI) + ' + 10 + ' + par(g.NX) + ' = ' + fx(g.Y) + '（ΔC = c₁ΔY 是诱发消费；ΔI 是**净**投资变化：利率挤出 −b₂Δi = ' + par(-crowd) + '，加上产出诱发 b₁ΔY = ' + par(ind) + '）。②**乘数法**：ΔY = α_o·[ΔG − b₂Δi + h·Δe] = 2×[10 − ' + fx(crowd) + ' ' + (hde < 0 ? '−' : '+') + ' ' + fx(Math.abs(hde)) + '] = ' + fx(g.Y) + '（Δe = ' + fx(g.e, 4) + '）。所以财政乘数 ΔY/ΔG = ' + fx(g.Y / 10, 2) + '。**怎样比较**：①对固定汇率的 2：差额正是利率挤出（' + fx(crowd) + '）与汇率渠道（' + fx(Math.abs(hde)) + '）两条负反馈。②对“i 不变”的封闭乘数 3.33：3.33→2 完全是进口漏出（m=0.2）造成的，与这两条反馈无关，其余才是两条反馈。③对同一套 LM 下的封闭 IS–LM 乘数 ' + fx(clM, 2) + '（封闭经济里同样有利率挤出）：差来自进口漏出与汇率渠道。乘数 ' + fx(g.Y / 10, 2) + ' 仍大于 1，因为诱发消费 ' + sgn(dC) + ' 大于净投资与 NX 的合计减少 ' + fx(-(dI + g.NX)) + '。**读第二行（货币扩张，M^s +20）**：汇率渠道在 H=1 时很小（s_e 只有 0.97%/pp）；NX **下降**不是 ML 失败，而是 Y 上升带来的进口增加（−m·ΔY = ' + par(-B0.m * m.Y) + '）大于汇率渠道（h·Δe = ' + sgn(100 * m.e) + '）。H 越长汇率渠道越强，乘数随之变化：见下图。'];
}
const pctE = de => (de >= 0 ? '贬值 ' : '升值 ') + fx(Math.abs(de) * 100, 2) + '%';

Atlas.register({
  id: '06.4',
  gloss: {
    e: ['e (nominal exchange rate)', '名义汇率 e', '本课（全组统一）：1 单位外币的本币价格，直接标价。e 上升 = 本币贬值，e 下降 = 本币升值。不是自然对数的底，也不是期望算子 E_t[·]。'],
    Q: ['Q (real exchange rate)', '实际汇率 Q', '本课：Q = e·P*/P，一单位外国商品相对本国商品的价格。Q 上升 = 实际贬值，本国商品相对更便宜。'],
    NX: ['NX (net exports)', '净出口', '本课：NX = X − Q·M，以本国商品计价的出口减进口（数量 X、M）。P=P*=1 时等于出口值减进口值。'],
    ML: ['ML (Marshall–Lerner condition)', 'Marshall–Lerner 条件', '使实际贬值改善 NX 的弹性条件：η_X·X/(QM) + η_M > 1；初始贸易平衡时化为 η_X + η_M > 1。'],
    UIP: ['UIP (uncovered interest parity)', '非抛补利率平价', '均衡条件：本币资产与外币资产的预期收益（折成同一货币、含风险溢价 δ）相等。06.3 详讲，本课只当作利率与汇率的接口。'],
    'η_X': ['η_X (export elasticity)', '出口弹性', '本课：出口数量对 Q 的弹性，取正数：%ΔX = η_X·%ΔQ。'],
    'η_M': ['η_M (import elasticity)', '进口弹性', '本课：进口数量对 Q 的弹性的绝对值，取正数：%ΔM = −η_M·%ΔQ。'],
    'α_o': ['α_o (open-economy multiplier)', '开放经济乘数', '本课：α_o = 1/(1−c1−b1+m)，含进口漏出；封闭经济为 1/(1−c1−b1)。'],
    'μ_G': ['μ_G (fiscal multiplier, floating)', '浮动汇率下的财政乘数', '本课：A 闭合下 ΔY/ΔG = α_o/Δ。注意这里没有“利率不变”的假设。'],
    'μ_M': ['μ_M (monetary multiplier, floating)', '浮动汇率下的货币乘数', '本课：A 闭合下 ΔY/ΔM^s。'],
    'M^s': ['M^s (money supply)', '货币供给', '本课：名义货币量（P=1，等于实际货币量）。货币供给一律写 M^s，进口数量写 M。'],
    'e^e': ['e^e (expected exchange rate)', '预期汇率', '本课：预期的 H 年后的即期汇率（本币/外币）。上标 e 表示预期，不是期望算子。'],
    'δ': ['δ (FX risk premium)', '汇率风险溢价', '本课：持有本币资产相对外币资产所要求的额外年化补偿，pp。δ>0 表示本币资产更“风险”；不同于 02.4 的信用溢价与 05.1 的期限溢价。'],
    H: ['H (UIP horizon, years)', 'UIP 视野（年）', '本课：UIP 所用利率的期限，也是 e^e 对应的未来年数；基线 H=1，图中限 1–5。H>1 假设 H 年期利率与 i 同幅度联动。'],
    h: ['h (slope of NX in e)', 'NX 对汇率的斜率', '本课：h = ∂NX/∂e（P=P*=1）。h>0 等价于 Marshall–Lerner 条件在基线点成立。示意值 100。'],
    's_e': ['s_e (exchange-rate sensitivity to i)', '汇率对利率的敏感度', '本课：s_e = −∂e/∂i，每 1 个百分点利率。H=1、i=3%、e=1 时约 0.0097。'],
    'b_eff': ['b_eff (effective interest sensitivity)', '有效利率敏感度', '本课：b_eff = b₂ + h·s_e，利率经投资与经汇率-NX 两条渠道作用。'],
    i: ['i (nominal interest rate)', '名义利率', '本课 IS、LM、UIP 共用的利率，%/年，变化用 pp；预期通胀取 0，故也是实际利率。H=1 时即 1 年期利率；H>1 的约定见 UIP 一节。'],
    'i*': ['i* (foreign interest rate)', '外国利率', '本课：外国同期限（H 年期）利率，小国假设下外生；H=1 时即外国 1 年期（近似政策）利率。'],
    'Q_n': ['Q_n (medium-run real exchange rate)', '中期实际汇率', '本课：Y = Y_n、i = r* 时，IS 决定的实际汇率；Q_n = 1 − ΔG/h（示意）。'],
    'Y_n': ['Y_n (natural level of output)', '自然产出', '中期产出水平：价格调整完成后 Y 回到的水平（03.1、03.4）。'],
    'S_p': ['S_p (private saving)', '私人储蓄', '本课：S_p = Y − T − C。'],
    'S_g': ['S_g (government saving)', '政府储蓄', '本课：S_g = T − G。'],
    'N₀': ['N₀ (autonomous net exports)', '自发净出口', '本课：基线汇率 e=1、外国收入 Y*=Y*₀ 且 Y=0 时 NX 的截距项（示意值 200）。'],
    'A_o': ['A_o (autonomous spending, open economy)', '开放经济自发支出', '本课：A_o = c₀ − c₁T + b₀ + G + N₀。'],
    'X₀': ['X₀ (exports at Q=1)', 'Q=1 时的出口', '本课 Marshall–Lerner 图里的参数：Q=1 时的出口量。'],
    'M₀': ['M₀ (initial imports)', '初始进口量', '本课：贬值前的进口数量。'],
    'Y*': ['Y* (foreign income)', '外国收入', '本课：外国收入，小国假设下外生；Y*₀ 是其基线值（1000）。'],
    'm*': ['m* (foreign income coefficient of exports)', '出口的外国收入系数', '本课：ΔX = m*·ΔY*，基线 0.2。'],
    'r*': ['r* (foreign real interest rate)', '外国实际利率', '本课中期一节：中期小国实际利率等于 r*（强假设）。'],
    'e₀': ['e₀ (pegged exchange rate)', '钉住的汇率', '本课：固定汇率下央行承诺维持的 e 值。'],
    FRED: ['Federal Reserve Economic Data', '美联储经济数据库', '圣路易斯联储的公开经济数据库；本课用其表页下载 BEA 与 BIS 的序列。'],
    BIS: ['Bank for International Settlements', '国际清算银行', '发布有效汇率指数等统计的国际机构；本课用其广义实际有效汇率。'],
    REER: ['Real Effective Exchange Rate', '实际有效汇率', '本币对一篮子贸易伙伴货币的加权实际汇率指数；BIS 约定：上升 = 本币实际升值。本课的 Q 是双边示意概念，二者方向相反（Q↑ = 实际贬值）。'],
    RBUSBIS: ['FRED series: Real Broad Effective Exchange Rate for United States', 'FRED 系列：美国广义实际有效汇率（BIS）', '月度，2020=100，未季调；来源 BIS；上升 = 美元实际升值。物价口径以 BIS 方法说明为准。'],
    NETEXP: ['FRED series: Net Exports of Goods and Services', 'FRED 系列：商品与服务净出口', '十亿美元，季调年率，名义；来源 BEA。'],
    GDP: ['Gross Domestic Product', '国内生产总值', 'FRED 序列 GDP：名义 GDP，十亿美元，季调年率；来源 BEA。'],
    BEA: ['U.S. Bureau of Economic Analysis', '美国经济分析局', '编制美国国民收入与产品账户（NIPA）的机构。'],
    NIPA: ['National Income and Product Accounts', '国民收入与产品账户', '美国国民账户体系（01.1）。'],
    CPI: ['Consumer Price Index', '消费者价格指数', '度量居民消费品价格水平的指数。'],
    pp: ['percentage points', '百分点', '两个百分比之差的单位；利率从 3% 到 4% 是上升 1 个百分点。'],
    QM: ['QM (import bill)', '进口值 Q·M', '本课：进口数量 M 乘以实际汇率 Q，即以本国商品计价的进口账单。'],
    'X/QM': ['X/QM (export-to-import-bill ratio)', '出口与进口值之比', '本课：Marshall–Lerner 加权条件里 η_X 的权重；等于 1 为初始贸易平衡，小于 1 为赤字。'],
    NIIP: ['Net International Investment Position', '净国际投资头寸', '一国对外资产减对外负债的存量（06.1）。']
  },
  summary: '把净出口放进 IS：NX 取决于实际汇率与国内外收入，得到含进口漏出的开放乘数；推出 Marshall–Lerner 条件与 J 曲线；再用 UIP 把利率与汇率接起来，比较浮动汇率（两种预期闭合）与固定汇率下财政与货币政策的效果，并用美国 2000–2012 年的真实数据展示“实际贬值之后 NX/GDP 没有立刻改善”。',
  objectives: [
    '写出开放经济的 IS：NX 是 Q、Y、Y* 的函数，并说清 NX = S − I 是恒等式而 NX(Q, Y, Y*) 是行为假设',
    '推导 Marshall–Lerner 条件，并举出“弹性之和大于 1 但贬值仍恶化 NX”的赤字国反例',
    '解释 J 曲线：价格效应即刻、数量效应滞后，并用示意数值对账',
    '用 UIP 推出 i↑ ⇒ e↓，并说清“e^e 固定”这一前提和视野 H 的作用',
    '比较浮动（A：e^e 外生；B：静态预期）与固定汇率下财政、货币政策的乘数，并说出每个结论依赖的前提',
    '读 FRED 数据：美国 2000–2012 年实际有效汇率与 NX/GDP，并说清为什么它不是 J 曲线或弹性的检验'
  ],
  prerequisites: ['01.1', '02.3', '03.4', '06.1', '06.2', '06.3'],
  blanchard: 'Blanchard《Macroeconomics》8e 讲授的“开放经济商品市场、净出口与实际汇率、Marshall–Lerner 条件、利率平价下的汇率与利率、固定与浮动汇率下的财政与货币政策”主题范围（本课未查阅原文，章节号未核实，只按主题对应；推导、记号与数值例为本课自行写出）',
  sections: [
    /* ============ 1. overview ============ */
    { id: 'map', title: '整体地图：政策怎样经利率、汇率与净出口回到产出', lead: '开放经济把两条新通道接进 IS-LM：汇率经相对价格改变 NX，利率经 UIP 改变汇率。财政与货币政策的效果，取决于这两条通道有多强，以及汇率是否被钉住。',
      blocks: [
        { type: 'diagram', title: '本课系统总览', question: '一次财政或货币扩张经哪些边影响产出和净出口？哪些边会把效应抵消？',
          w: 800, h: 560, fontSize: 15,
          nodes: [
            { id: 'G', x: 90, y: 70, w: 130, label: 'G 财政', kind: 'policy', goto: 'float', info: { what: '政府购买（政策工具）。扩张使总需求增加。', how: '进入 IS：Y = α_o[… + G + …]。', assumption: '税收 T 不变；央行不顺应（M^s 固定）。', counter: '央行若把 i 钉住，G 的效应更大（02.3）。' } },
            { id: 'Ms', x: 90, y: 310, w: 130, label: 'M^s 货币', kind: 'policy', goto: 'float', info: { what: '央行控制的货币供给（浮动汇率下的工具）。', assumption: 'LM：M^s = kY − l·i；P=1。', counter: '央行改用政策利率规则时，i 外生（02.3），本课不取。固定汇率下 M^s 是内生的。' } },
            { id: 'Y', x: 300, y: 70, w: 130, label: 'Y 产出', kind: 'var', goto: 'nx', info: { what: '短期由需求决定的产出（流量）。', formula: 'Y = C + I + G + NX', assumption: '价格粘性、有闲置产能。', counter: '中期 Y 回到自然产出 Y_n，只剩构成与 Q 的变化（见“中期”一节）。' } },
            { id: 'i', x: 300, y: 310, w: 130, label: 'i 利率', kind: 'var', goto: 'uip', info: { what: '本国名义利率（本课等于实际利率）。浮动汇率下由 LM 决定；固定汇率下被钉在 i*+δ。', formula: 'i = (kY − M^s)/l', assumption: '央行固定 M^s。', counter: 'B 闭合（静态预期）下 i = i*+δ，A 闭合下仍由本国 LM 决定。' } },
            { id: 'e', x: 530, y: 310, w: 130, label: 'e 名义汇率', kind: 'market', goto: 'uip', info: { what: '1 单位外币的本币价格；e↑ = 本币贬值。资产价格，对新消息即刻调整。', formula: 'UIP：e = e^e·[(1+i*+δ)/(1+i)]^H', assumption: '资本可流动；e^e、i*、δ 给定。', counter: 'UIP 经验上常失效（06.3），所有“浮动汇率下”的结论都以它为条件。' } },
            { id: 'Q', x: 530, y: 190, w: 130, label: 'Q 实际汇率', kind: 'var', goto: 'nx', info: { what: 'Q = e·P*/P；Q↑ = 实际贬值，本国商品相对更便宜。', formula: 'Q ≡ e·P*/P', assumption: '短期 P、P* 粘性，故 ΔQ = Δe（P=P*=1 时）。', counter: '若 P 随贬值同比例上升，Q 不变：名义贬值没有变成实际贬值。' } },
            { id: 'NX', x: 530, y: 70, w: 130, label: 'NX 净出口', kind: 'outcome', goto: 'ml', info: { what: 'NX = X − Q·M，以本国商品计价的出口减进口。', formula: 'NX ≡ X − Q·M', counter: 'NX 的符号对 Q 的反应取决于弹性（Marshall–Lerner）与时间（J 曲线）。' } },
            { id: 'Ys', x: 725, y: 70, w: 110, label: 'Y* 外国收入', kind: 'shock', goto: 'nx', info: { what: '外国收入（小国假设：外生）。外国需求增加使本国出口增加。', formula: 'ΔX = m*·ΔY*', counter: '大国情形下本国政策会改变 Y*，产生回传（本课不推公式）。' } },
            { id: 'is', x: 725, y: 310, w: 110, label: 'i*、δ、e^e', kind: 'shock', goto: 'uip', info: { what: '外国利率、汇率风险溢价、预期汇率：UIP 的外生输入。', counter: '预期随政策改变是现实（05.4）；本课 A 闭合把 e^e 当参数，是强假设。' } },
            { id: 'P', x: 725, y: 190, w: 110, label: 'P 物价', kind: 'var', goto: 'mid', info: { what: '本国价格水平：短期固定，中期随进口价格与需求调整。', counter: '传递（pass-through）不完全或价格极粘时，这条链很弱。' } },
            { id: 'F', x: 300, y: 470, w: 150, label: 'e₀ 钉住', kind: 'policy', goto: 'fixed', info: { what: '央行承诺把汇率维持在 e₀：必须随时按此价买卖外汇。', assumption: '储备充足；制度细节与可持续性在 06.5。', counter: '储备耗尽或承诺不可信时，钉住会被攻破（06.5）。' } }
          ],
          edges: [
            { id: 'G_Y', from: 'G', to: 'Y', kind: 'causal', label: '+ α_o', info: { what: '政府购买增加使总需求增加，经乘数使产出增加。开放经济乘数小于封闭经济（进口漏出）。', formula: 'ΔY = α_o·ΔG（i、e 不变时）', sign: '+', horizon: '数季', assumption: '产出由需求决定。', counter: '利率或汇率反应会削弱它（浮动汇率）。' } },
            { id: 'Y_i', from: 'Y', to: 'i', kind: 'causal', label: '+ LM', via: [[262, 190]], info: { what: '产出增加使货币需求增加；M^s 固定时 i 上升。LM 是同时成立的均衡条件，Y 与 i 同时决定，不是时间先后。', formula: 'i = (kY − M^s)/l', sign: '+', horizon: '即期', assumption: '央行不顺应；l>0。', counter: '央行把 i 钉住（政策利率规则）则没有这条边。' } },
            { id: 'Ms_i', from: 'Ms', to: 'i', kind: 'causal', label: '− LM', info: { what: 'M^s 增加使 i 下降。', formula: 'Δi = −ΔM^s/l（Y 不变时）', sign: '−', assumption: '同 LM。', counter: '零下限时 i 降不下去（02.3、07.3）。' } },
            { id: 'i_Y', from: 'i', to: 'Y', kind: 'causal', label: '− 投资', via: [[340, 190]], info: { what: 'i 上升使投资下降，进而使产出下降（挤出）。', formula: 'ΔI = −b₂·Δi', sign: '−', horizon: '数季', assumption: 'b₂>0。', counter: '信贷约束主导时利率渠道弱。' } },
            { id: 'i_e', from: 'i', to: 'e', kind: 'causal', label: '− UIP', info: { what: 'i 上升（i*、e^e、δ 给定）使 e 下降（本币升值）。', formula: 'e = e^e·[(1+i*+δ)/(1+i)]^H', sign: '−', horizon: '即刻', assumption: 'e^e 固定、资本可流动。', counter: 'e^e 随紧缩同步上调则响应更大；UIP 经验失效（套息交易）则方向甚至相反。' } },
            { id: 'is_e', from: 'is', to: 'e', kind: 'causal', label: '+', info: { what: 'i*、δ、e^e 上升都使 e 上升（本币贬值）。', sign: '+', horizon: '即刻', assumption: '同 UIP。', counter: 'δ 上升同时可能恶化外币债务者的资产负债表（本课不建模）。' } },
            { id: 'e_Q', from: 'e', to: 'Q', kind: 'identity', label: 'Q = e·P*/P', info: { what: '实际汇率的定义。价格粘性时名义贬值等于实际贬值。', formula: 'Q ≡ e·P*/P', counter: 'P 变动时二者分离。' } },
            { id: 'Q_NX', from: 'Q', to: 'NX', kind: 'causal', label: '± ML/J', info: { what: '实际贬值使出口量上升、进口量下降（数量效应），但使进口账单上升（价格效应）。符号由 Marshall–Lerner 条件决定，短期可为负（J 曲线）。', formula: 'Q·dNX/dQ = η_X·X + (η_M − 1)·QM', sign: '长期 +（ML 成立）；短期可 −', horizon: '价格效应即刻，数量效应数季到数年', assumption: '完全传递。', counter: '赤字国弹性之和大于 1 也可能 −。' } },
            { id: 'NX_Y', from: 'NX', to: 'Y', kind: 'causal', label: '+ AD', bend: -14, info: { what: 'NX 是总需求的一部分：NX 增加使 AD、Y 增加。', formula: 'ΔY = α_o·ΔNX（自发部分）', sign: '+', horizon: '数季', assumption: '产出由需求决定。', counter: '中期 Y = Y_n 时只改变构成。' } },
            { id: 'Y_NX', from: 'Y', to: 'NX', kind: 'feedback', label: '− 进口 mY', via: [[400, 20], [530, 20]], info: { what: '产出上升使进口上升，NX 下降：负反馈，限制扩张。', formula: 'ΔNX = −m·ΔY', sign: '−', horizon: '即刻到数季', assumption: '进口倾向 m>0。', counter: '货币扩张时 Y↑ 的进口效应可能大于汇率渠道，使 NX 下降（见“浮动汇率”一节例子）。' } },
            { id: 'Ys_NX', from: 'Ys', to: 'NX', kind: 'causal', label: '+', info: { what: '外国收入增加使本国出口增加。', formula: 'ΔX = m*·ΔY*', sign: '+', horizon: '数季', assumption: '小国：Y* 外生。', counter: '外国增长来自进口替代时弱。' } },
            { id: 'e_P', from: 'e', to: 'P', kind: 'feedback', label: '+ 传递', info: { what: '贬值使进口品本币价格上升，物价上升（传递）。', sign: '+', horizon: '数季到数年', assumption: '价格非完全粘性；传递>0。', counter: '价格极粘或不完全传递时很弱。' } },
            { id: 'P_Q', from: 'P', to: 'Q', kind: 'feedback', label: '−', info: { what: 'P 上升使 Q = e·P*/P 回落：竞争力收益被通胀侵蚀（负反馈）。与 03.4 的供给项相连。', formula: 'Q ∝ 1/P', sign: '−', horizon: '数季到数年', assumption: '同上。', counter: '本课不推导价格动态。' } },
            { id: 'F_e', from: 'F', to: 'e', kind: 'policy', label: 'e = e₀', info: { what: '钉住：央行承诺 e = e₀，浮动的汇率渠道被切断。', assumption: '承诺可信、储备充足。', counter: '本课只给结论，制度机制见 06.5。' } },
            { id: 'F_Ms', from: 'F', to: 'Ms', kind: 'policy', label: 'M^s 内生', via: [[90, 470]], info: { what: '钉住且资本可流动时，UIP 使 i = i*+δ；为维持这个 i，M^s 只能被动调整。', formula: 'M^s = kY − l(i*+δ)', assumption: '静态且可信。', counter: '央行无法再独立设定 i：这是“货币政策失效”的含义，不是 M^s 不变。' } }
          ] },
        { type: 'text', paragraphs: [
          '读图：箭头是**本课模型里的因果边**（短期、小国、价格粘性）。点击方框或箭头读解释，方框可跳到对应章节。图里有**几个反馈环**，最重要的是：Y→i→Y 与 Y→i→e→NX→Y（利率经投资与汇率渠道回头削弱产出，本课政策传导的核心，负反馈）；Y→进口→NX→Y（进口漏出，负反馈）；e→P→Q（贬值引起物价上升、实际汇率回落，中期，负反馈）。',
          '**记号（本课统一；其它课的记号写法可能不同，对照时以文字方向为准）**：**e = 1 单位外币的本币价格**（本币/外币），**e↑ = 本币贬值**；实际汇率 **Q = e·P*/P**，**Q↑ = 实际贬值**；价格粘性且 P=P*=1 时 Q=e。**e^e** 是预期汇率（上标 e 表示“预期”，本课不用 E_t[·] 表示汇率预期）。i、i* 是本国、外国名义利率（%/年，变化用 pp）：H=1 时是 1 年期利率，H>1 的含义见 UIP 一节；本短期模型取预期通胀为 0，所以 i 也是实际利率。δ 是汇率风险溢价，H 是 UIP 的视野（年）。**M^s** 是货币供给，进口数量写 **M**，二者不要混。**所有方向词以文字为准**：贬值就是本币变便宜。'] },
        jump('相关课程，点击跳转：', ['01.1', '02.3', '03.4', '06.1', '06.3', '06.5']),
        { type: 'details', summary: '展开：本课范围与“06.4 基线”参数', blocks: [{ type: 'text', paragraphs: [
          '**范围**：NX=X−M 与 S−I 的恒等式、国民账户（01.1）与国际收支（06.1），IS-LM（02.3）、IS-LM-PC（03.4），UIP 的推导与经验失效、PPP（06.3），资本流动成因（06.2），制度细节与不可能三角（06.5）都**复用或推迟**，本课只用结论。本课的数值例用“06.4 基线”：c₀=200，c₁=0.6，T=200，G=200，b₀=80，b₁=0.1，b₂=20，m=m*=0.2，h=100，k=0.5，l=25，M^s=425，i*=3，δ=0，e^e=1，H=1，Y*=1000；全部是**示意**，不是经验校准，也不要与 02.3、03.4 的数值混用。'] }] },
        { type: 'callout', tone: 'note', paragraphs: ['**四个必须带走的警示**：①“浮动汇率下财政无效、货币有效”是**静态预期 + 小国 + 价格粘性 + 资本完全流动**下的条件结论，不是通则；②弹性之和大于 1 只对初始平衡成立；③贬值之后 NX 先恶化不等于模型错，也不等于模型对；④真实数据只能描述一个时期，不能当作弹性或 J 曲线的检验。'] }
      ] },
    /* ============ 2. open goods market ============ */
    { id: 'nx', title: '开放经济的商品市场：NX、实际汇率与进口漏出', lead: '把净出口放进 IS：进口随收入上升，让乘数变小；出口随外国收入上升，让外国需求成为本国的自发支出。恒等式 NX = S − I 一直成立，但它不告诉你因果。',
      blocks: [
        { type: 'diagram', title: '开放商品市场：进口漏出与 NX', question: '政府购买增加 ΔG 时，进口倾向 m 怎样改变产出增量和 NX？NX 的变化与 S−I 的变化为什么必然相等？',
          w: 740, h: 380, fontSize: 15,
          nodes: [
            { id: 'G', x: 90, y: 70, w: 130, label: 'ΔG', sub: '', kind: 'policy', info: { what: '政府购买增加（示意，i、e 固定）。' } },
            { id: 'Y', x: 320, y: 70, w: 150, label: 'ΔY', sub: '', kind: 'var', info: { what: '产出变化 = α_o·(ΔG + m*·ΔY*)。', formula: 'α_o = 1/(1−c₁−b₁+m)', assumption: 'i、e 固定；产出由需求决定。', counter: '利率、汇率反应后乘数更小（浮动汇率一节）。' } },
            { id: 'M', x: 320, y: 220, w: 150, label: '进口变化 m·ΔY', sub: '', kind: 'var', info: { what: '收入增加使进口增加，是乘数过程的漏出。', formula: 'ΔM值 = m·ΔY', assumption: '进口倾向 m 为常数（线性示意）。', counter: '进口为奢侈品时 m 随 Y 变化。' } },
            { id: 'Ys', x: 90, y: 220, w: 130, label: 'ΔY*', sub: '', kind: 'shock', info: { what: '外国收入变化（外生）。' } },
            { id: 'X', x: 100, y: 330, w: 170, label: '出口变化 m*·ΔY*', sub: '', kind: 'var', info: { what: '外国收入使本国出口增加。', formula: 'ΔX = m*·ΔY*', assumption: '线性示意。' } },
            { id: 'NX', x: 540, y: 220, w: 160, label: 'ΔNX', sub: '', kind: 'outcome', info: { what: 'NX 的变化 = 出口变化 − 进口变化。', formula: 'ΔNX = m*·ΔY* − m·ΔY', counter: '这是本节固定 e 时的结果；改变 e 还要加 h·Δe。' } },
            { id: 'SI', x: 540, y: 330, w: 160, label: 'Δ(S−I)', sub: '', kind: 'outcome', info: { what: '部门余额：私人储蓄变化 + 政府储蓄变化 − 投资变化，用同一组 ΔY 算出。', formula: 'Δ(S−I) = (1−c₁−b₁)ΔY − ΔG', assumption: '储蓄 S_p = Y−T−C，S_g = T−G。', counter: '这是恒等式的核对，不是说 S−I 决定 NX。' } }
          ],
          edges: [
            { id: 'G_Y', from: 'G', to: 'Y', kind: 'causal', label: '+', info: { what: '购买增加使总需求增加，产出增加。', sign: '+', horizon: '数季', assumption: '产出由需求决定。', counter: '充分就业时只改变构成。' } },
            { id: 'Ys_Y', from: 'Ys', to: 'Y', kind: 'causal', label: '+ m*', via: [[200, 150]], info: { what: '外国收入使出口增加，成为自发需求。', sign: '+', horizon: '数季', assumption: '小国。', counter: '外国增长来自进口替代时弱。' } },
            { id: 'Y_M', from: 'Y', to: 'M', kind: 'causal', label: '+ m', info: { what: '收入增加使进口增加。', formula: 'ΔM值 = m·ΔY', sign: '+', horizon: '即刻到数季', assumption: 'm>0。', counter: 'm 不是常数。' } },
            { id: 'M_NX', from: 'M', to: 'NX', kind: 'identity', label: '− 进口', info: { what: '进口增加使 NX 下降（定义 NX = X − QM）。', formula: 'NX ≡ X − QM', sign: '−', assumption: '本节 Q 固定。' } },
            { id: 'X_NX', from: 'X', to: 'NX', kind: 'identity', label: '+ 出口', via: [[320, 330]], info: { what: '出口增加使 NX 上升（定义）。', formula: 'NX ≡ X − QM', sign: '+' } },
            { id: 'NX_SI', from: 'NX', to: 'SI', kind: 'identity', label: '= S−I', info: { what: '同一个量的两种记账：NX = S − I。恒等式，不含因果。', formula: 'NX ≡ (S_p − I) + (T − G)', counter: '不能由它推出“财政赤字导致贸易赤字”：那需要行为假设。' } },
            { id: 'NX_Y', from: 'NX', to: 'Y', kind: 'feedback', label: '+ AD', via: [[540, 70]], info: { what: 'NX 是总需求的一部分；这条边已包含在乘数 α_o 里。', sign: '+', horizon: '数季', assumption: '同乘数。', counter: '不要把它当作额外一轮。' } }
          ],
          controls: [
            { id: 'm', label: '进口倾向 m', min: 0, max: 0.5, step: 0.05, value: 0.2, digits: 2 },
            { id: 'dG', label: '政府购买增加 ΔG', min: 0, max: 30, step: 5, value: 10, digits: 0 },
            { id: 'dYs', label: '外国收入增加 ΔY*', min: -100, max: 100, step: 50, value: 0, digits: 0 }
          ],
          compute: v => { const a = AOf(v.m), dY = a * (v.dG + B0.ms * v.dYs), dM = v.m * dY, dX = B0.ms * v.dYs, dNX = dX - dM, dSI0 = (1 - B0.c1 - B0.b1) * dY - v.dG, dSI = Math.abs(dSI0 - dNX) < 1e-9 ? dNX : dSI0, cl = 1 / (1 - B0.c1 - B0.b1);
            return { readouts: [{ label: '开放乘数 α_o', value: a, digits: 2 }, { label: '封闭乘数 1/(1−c₁−b₁)', value: cl, digits: 2 }, { label: 'ΔY', value: dY, digits: 2 }, { label: 'ΔNX', value: dNX, digits: 2, tone: dNX < 0 ? 'warn' : 'good' }, { label: 'Δ(S−I) 对账', value: dSI, digits: 2 }],
              nodes: { G: { sub: `+${v.dG}` }, Y: { sub: `ΔY = ${sg(dY)}` }, M: { sub: `${sg(dM)}` }, Ys: { sub: `${sg(v.dYs, 0)}` }, X: { sub: `${sg(dX)}` }, NX: { sub: `${sg(dNX)}` }, SI: { sub: `${sg(dSI)}` } },
              edges: { G_Y: { width: 1.5 + v.dG / 8 }, Ys_Y: { width: 1.5 + Math.abs(v.dYs) / 40, active: v.dYs !== 0 }, Y_M: { width: 1.5 + dM / 5 } },
              message: v.m === 0 ? `m=0：没有进口漏出，α_o 与封闭乘数相同（${fx(a, 2)}）。ΔNX = ${sg(dNX)}，Δ(S−I) = ${sg(dSI)}，二者相等（恒等式）。` : `m=${fx(v.m, 2)}：每 1 单位新增收入有 ${fx(v.m, 2)} 漏到进口，乘数从封闭经济的 ${fx(cl, 2)} 降到 ${fx(a, 2)}（更小）。ΔNX = ${sg(dNX)}，Δ(S−I) = ${sg(dSI)}，二者相等（恒等式）。` }; } },
        { type: 'text', paragraphs: [
          '拖动滑块：m 是进口倾向（每 1 单位新增收入有多少花在进口上），ΔG 是政府购买增加，ΔY* 是外国收入增加。**这一节把 i 与 e 都固定**（汇率与利率的反应在后面几节），所以只看商品市场本身。读法：m 越大，漏出越多，乘数 α_o 越小；NX 的变化 = 出口增加 − 进口增加，并且**必须**与 S−I 的变化对得上（恒等式），这是检查计算的办法。'] },
        { type: 'equation', kind: 'identity', title: '净出口与实际汇率', lines: ['Y ≡ C + I + G + NX', 'NX ≡ X − Q·M', 'Q ≡ e·P*/P', 'NX ≡ S − I'], symbols: [{ sym: 'X, M', meaning: '出口、进口的**数量**（实物量）', unit: '实物单位' }, { sym: 'Q', meaning: '实际汇率；Q↑ = 实际贬值', unit: '本国商品/外国商品' }, { sym: 'e', meaning: '名义汇率：1 单位外币的本币价格；e↑ = 本币贬值', unit: '本币/外币' }, { sym: 'P, P*', meaning: '本国、外国价格水平', unit: '指数' }, { sym: 'S, I', meaning: '总储蓄（私人 + 政府）、投资', unit: '流量' }], note: '本课 NX 以本国商品计价；P=P*=1 时 Q=e，NX = X − e·M。第一、二、三行是定义，第四行是恒等式（01.1、06.1：NX 与经常账户 CA 的差在净收入与转移，本课忽略）。X、M 如何依赖 Q、Y、Y* 是行为假设。' },
        { type: 'equation', kind: 'behavior', title: '开放经济 IS（线性示意）', lines: ['NX = N₀ + m*(Y* − Y*₀) − m·Y + h·(e − 1)', 'Y = α_o·[A_o − b₂·i + h(e−1) + m*(Y*−Y*₀)]', 'α_o = 1/(1 − c₁ − b₁ + m)'], symbols: [{ sym: 'm, m*', meaning: '本国进口倾向；外国对本国出口的收入系数', unit: '无量纲' }, { sym: 'h', meaning: '∂NX/∂e（P=P*=1）。h>0 ⇔ Marshall–Lerner 在基线点成立', unit: '本国商品/(本币/外币)' }, { sym: 'A_o', meaning: 'c₀ − c₁T + b₀ + G + N₀（自发支出）', unit: '实物' }, { sym: 'c₁', meaning: '边际消费倾向：可支配收入每增加 1，消费增加 c₁（基线 0.6）', unit: '无量纲' }, { sym: 'b₁', meaning: '投资对产出的敏感度：Y 每增加 1，投资增加 b₁（基线 0.1）', unit: '无量纲' }, { sym: 'b₂', meaning: '投资对 i 的敏感度（每 pp）', unit: '' }], note: '行为假设 + 均衡条件。适用域：线性近似、|e−1| 不大、产出由需求决定、h>0。基线：Y=1000，i=3，e=1 时 NX=0。' },
        { type: 'derivation', title: '开放乘数（含进口漏出）', assumptions: ['线性；i、e、Y* 固定；T 不变'],
          steps: [{ expr: 'Y = c₀ + c₁(Y−T) + b₀ + b₁Y − b₂i + G + N₀ − mY + …', why: '把 C、I、NX 的行为方程代入 Y = C + I + G + NX' }, { expr: 'Y(1 − c₁ − b₁ + m) = c₀ − c₁T + b₀ − b₂i + G + N₀ + …', why: '把含 Y 的项移到左边' }, { expr: 'Y = α_o·(A_o − b₂i + …)，α_o = 1/(1−c₁−b₁+m)', why: '两边除以括号' }, { expr: 'ΔY/ΔG = α_o < 1/(1−c₁−b₁)', why: 'm>0 时分母更大，乘数更小：进口是漏出' }],
          result: '基线 α_o = 1/(1−0.6−0.1+0.2) = 2，封闭经济为 3.33。' },
        { type: 'table', title: '名义汇率与实际汇率（示意数字）', head: ['情形', 'e', 'P', 'P*', 'Q = e·P*/P', '读法'], rows: [
          ['起点', '1.25', '100', '120', '1.50', '1 单位外国商品 = 1.5 单位本国商品'],
          ['e 上升 10%，P、P* 不变', '1.375', '100', '120', '1.65', 'Q 上升 10%：实际贬值（价格粘性：名义贬值 = 实际贬值）'],
          ['e 上升 10%，P 同比例上升 10%', '1.375', '110', '120', '1.50', 'Q 不变：名义贬值被国内涨价抵消，竞争力没有变化']] },
        { type: 'callout', tone: 'identity', paragraphs: ['**NX = S − I 是恒等式，不是因果**：由它只能说“若 G 增加使 S_g 下降，而 S_p、I 不变，则 NX 必须下降”。**G↑ → NX↓** 是模型结论，要靠“Y、i 不变”的行为假设才成立（见“中期”一节）；NX 同样受 Y*、私人储蓄、投资与风险溢价影响。反例：私人储蓄同时大幅上升，可以让 NX 不变甚至上升。06.1 讲过“双赤字是恒等式而不是因果”。'] },
        { type: 'callout', tone: 'counter', paragraphs: ['**反例与边界**：①价格若随贬值同比例上升，Q 不变（上表第三行）；②以外币（例如美元）计价的出口，短期 X 的本币价格随 e 变、外币价格不变，数量未必动；③产能约束或充分就业时，NX 的改善不能转成产出增加。'] }
      ] },
    /* ============ 3. Marshall–Lerner ============ */
    { id: 'ml', title: 'Marshall–Lerner 条件：贬值什么时候改善 NX', lead: '实际贬值有两个相反的效应：出口与进口的数量变化（改善 NX），以及进口账单变贵（恶化 NX）。弹性够大，数量效应才占优。',
      blocks: [
        { type: 'chart', halo: true, title: 'NX 对实际汇率的反应（示意）', question: '当 η_X + η_M 大于 1 时，实际贬值一定改善 NX 吗？初始赤字有什么影响？', w: 740, h: 400,
          x: { min: 0.8, max: 1.2, label: '实际汇率 Q（Q↑ = 实际贬值）', digits: 2, ticks: 8 }, y: { min: -150, max: 150, label: 'NX（本国商品）', digits: 0 },
          controls: [{ id: 'ex', label: '出口弹性 η_X', min: 0.1, max: 1.5, step: 0.1, value: 0.8, digits: 1 }, { id: 'im', label: '进口弹性 η_M', min: 0.1, max: 1.5, step: 0.1, value: 0.7, digits: 1 }, { id: 'X0', label: 'Q=1 时的出口 X₀（进口值 QM = 200）', min: 120, max: 240, step: 10, value: 200, digits: 0 }],
          compute: v => { const nx = Q => v.X0 * Math.pow(Q, v.ex) - 200 * Math.pow(Q, 1 - v.im); const pts = []; for (let k = 0; k <= 80; k++) { const Q = 0.8 + k * 0.005; pts.push([Q, nx(Q)]); }
            const slope = Math.round(v.ex * 10) * v.X0 / 10 + (Math.round(v.im * 10) - 10) * 20, sum = Math.round(v.ex * 10) + Math.round(v.im * 10), wsum = Math.round(v.ex * 10) * v.X0 / 200 + Math.round(v.im * 10); // slope = η_X·X₀ + (η_M−1)·200；wsum = 10·(η_X·X₀/200 + η_M)
            const rel = slope > 1e-9 ? '大于 0：贬值改善 NX' : slope < -1e-9 ? '小于 0：贬值恶化 NX' : '等于 0：贬值对 NX 的一阶效应为 0';
            const naive = sum > 10, wt = wsum > 10 + 1e-9;
            return { series: [{ id: 'nx', label: 'NX(Q)', pts, labelDy: -10, info: { what: '恒弹性出口与进口函数下，净出口随实际汇率的变化。', formula: 'NX = X₀Q^η_X − 200·Q^(1−η_M)', assumption: '完全传递；其它变量（Y、Y*）不变；弹性为常数。', counter: '短期弹性小（J 曲线）；赤字国需要加权条件。' } }],
              marks: [{ id: 'q1', label: `Q=1：NX=${fx(v.X0 - 200, 0)}`, x: 1, y: v.X0 - 200, dy: -12, info: { what: '初始点：Q=1 时 NX = X₀ − 200。', formula: 'NX₀ = X₀ − QM₀' } }],
              hlines: [{ y: 0, label: 'NX=0', x: 0.81 }],
              readouts: [{ label: 'dNX/dQ（Q=1）', value: slope, digits: 1, tone: slope > 0 ? 'good' : 'bad' }, { label: 'η_X + η_M', value: sum / 10, digits: 1 }, { label: '加权 η_X·X₀/QM + η_M', value: wsum / 10, digits: 2 }],
              message: `在 Q=1 处 dNX/dQ = ${fx(slope, 1)}，${rel}。${naive === wt ? '“弹性之和 > 1”与加权条件' + (naive ? '都成立' : '都不成立') + '。' : naive ? '“弹性之和大于 1”成立，但加权条件不成立：只看弹性之和会判断错。' : '弹性之和不大于 1，但加权条件成立（出口基数大于进口值时 η_X 的权重更大）。'}` }; } },
        { type: 'text', paragraphs: ['拖动滑块：η_X、η_M 是出口、进口数量对 Q 的弹性（取正数）；X₀ 是 Q=1 时的出口，进口值 QM 固定为 200。当 X₀ = 200 时初始贸易平衡；X₀ < 200 是**赤字国**。曲线是恒弹性函数 NX(Q) = X₀·Q^η_X − 200·Q^(1−η_M)。图下方告诉你曲线在 Q=1 处的斜率符号，以及“弹性之和”与“加权条件”是否给出同一个答案。'] },
        { type: 'equation', kind: 'result', title: 'Marshall–Lerner 条件（由行为假设推出的数学结论）', lines: ['Q·dNX/dQ = η_X·X + (η_M − 1)·Q·M', 'dNX/dQ > 0  ⇔  η_X·(X/QM) + η_M > 1', 'X = QM（初始平衡）：η_X + η_M > 1'], symbols: [{ sym: 'η_X', meaning: '出口数量对 Q 的弹性：(dX/X)/(dQ/Q) > 0', unit: '' }, { sym: 'η_M', meaning: '进口数量对 Q 的弹性的绝对值：−(dM/M)/(dQ/Q) > 0', unit: '' }, { sym: 'QM', meaning: '进口值（本国商品计价）', unit: '' }], note: '数学条件（给定弹性）；弹性的大小是经验问题，本页**不给经验弹性数值**。假设：完全传递；弹性在小变动内为常数。' },
        { type: 'derivation', title: '推导 Marshall–Lerner 条件', assumptions: ['P=P*=1；X(Q)、M(Q) 只依赖 Q；NX = X − Q·M'],
          steps: [{ expr: 'dNX/dQ = X′ − M − Q·M′', why: '对 NX = X − QM 求导（乘积法则）' }, { expr: 'Q·dNX/dQ = Q·X′ − QM − Q²M′', why: '两边乘以 Q' }, { expr: 'Q·X′ = η_X·X；Q²M′ = QM·(Q·M′/M) = −η_M·QM', why: '弹性的定义' }, { expr: 'Q·dNX/dQ = η_X·X + (η_M − 1)·QM', why: '代入' }, { expr: 'dNX/dQ > 0 ⇔ η_X·(X/QM) + η_M > 1', why: '两边除以 QM > 0' }],
          result: '初始平衡（X = QM）时化为 η_X + η_M > 1；不平衡时用加权形式。' },
        { type: 'table', title: '反例：赤字国，弹性之和大于 1 但贬值恶化 NX（示意）', head: ['量', '数值', '说明'], rows: [
          ['X₀，QM₀', '160，200', 'NX₀ = −40（赤字国）'],
          ['η_X，η_M', '0.5，0.55', '弹性之和 1.05 > 1'],
          ['加权条件', '0.5×(160/200) + 0.55 = 0.95 < 1', '不满足'],
          ['dNX/dQ', '0.5×160 − 0.45×200 = −10', '贬值使 NX 下降'],
          ['Q: 1 → 1.01', 'NX: −40 → −40.0995', '恒弹性函数 160Q^0.5 − 200Q^0.45 的数值']], note: '“弹性之和大于 1”只对初始平衡成立。同样的弹性，顺差国更容易满足条件。' },
        { type: 'callout', tone: 'counter', paragraphs: ['**模型的边界**：①ML 是**数学条件**，不是经验结论；②完全传递是假设，不完全传递（进口商压缩利润）使价格效应变小；③若以外币计价或以 NX/GDP 为度量，NX≠0 时条件的数值形式会变，本课不处理；④外币计价债务多的国家，贬值还会通过资产负债表收缩支出（本课不建模，只作为“扩张性贬值”的反例点明）。'] }
      ] },
    /* ============ 4. J curve ============ */
    { id: 'jc', title: 'J 曲线：贬值之后 NX 为什么先恶化', lead: '价格效应即刻发生，数量效应滞后。10% 实际贬值的当期，进口数量还没来得及变，进口账单却已经贵了 10%。',
      blocks: [
        { type: 'chart', halo: true, title: '10% 实际贬值后的 NX 路径（示意）', question: '数量弹性需要多久才能让 NX 转正？长期弹性不够时会怎样？', w: 740, h: 380,
          x: { min: -1, max: 5, label: '贬值后的年数（t=0 为冲击时点）', digits: 0, ticks: 6 }, y: { min: -25, max: 35, label: 'NX（本国商品）', digits: 0 },
          controls: [{ id: 'ex', label: '长期出口弹性 η_X', min: 0.2, max: 1.2, step: 0.1, value: 0.8, digits: 1 }, { id: 'im', label: '长期进口弹性 η_M', min: 0.2, max: 1.2, step: 0.1, value: 0.7, digits: 1 }, { id: 'tau', label: '调整时间常数 τ（年）', min: 0.5, max: 3, step: 0.5, value: 1, digits: 1 }],
          compute: v => { const f = t => 1 - Math.exp(-t / v.tau), nx = t => 200 * (1 + v.ex * f(t) * 0.1) - 1.1 * 200 * (1 - v.im * f(t) * 0.1); const pts = [[-1, 0], [0, 0], [0, -20]]; for (let k = 0; k <= 100; k++) pts.push([k * 0.05, nx(k * 0.05)]);
            const L = 20 * v.ex + 22 * v.im - 20, cross = L > 1e-9 ? -v.tau * Math.log(1 - 20 / (20 * v.ex + 22 * v.im)) : null;
            return { series: [{ id: 'nx', label: 'NX', pts, labelAt: 'start', labelDy: 18, info: { what: '冲击前 NX=0；冲击当期降到 −20（纯价格效应）；随后数量调整使 NX 上升。', formula: 'NX(t) = 200(1+0.1η_X(t)) − 1.1·200(1−0.1η_M(t))', assumption: '完全传递；Q 保持 1.1；Y、Y* 不变；弹性路径为示意。', counter: '合同币种、产能约束、进口品难替代都可能让恶化期更长。' } }],
              hlines: [{ y: 0, label: 'NX=0', x: 3.8 }], vlines: [{ x: 0, label: '贬值 10%' }],
              marks: [{ id: 'imp', label: '冲击当期 −20', x: 0, y: -20, dy: 20, info: { what: '数量还没变：NX = 200 − 1.1×200 = −20。', formula: '= −0.1·M₀', counter: '这是完全传递的结果；不完全传递时更小。' } }],
              readouts: [{ label: '长期 NX', value: L, digits: 1, tone: L > 0 ? 'good' : 'bad' }, { label: '转正时间（年）', value: cross == null ? NaN : cross, digits: 2 }],
              message: cross == null ? `长期 NX = ${fx(L, 1)}，不大于 0：数量调整做完之后 NX 仍不高于贬值前，路径只是从 −20 回升，没有越过 0。` : `冲击当期 NX = −20，之后单调回升；约 ${fx(cross, 2)} 年后越过 0${cross > 5 ? '（超出图示的 5 年范围）' : ''}，长期值 ${fx(L, 1)}。` }; } },
        { type: 'text', paragraphs: ['拖动滑块：假设 Q 在 t=0 一次性上升 10%（1→1.1）并保持，出口与进口的数量弹性从 0 逐步升到长期值 η_X、η_M，调整速度由时间常数 τ 决定（示意函数 η(t) = η_L·[1 − exp(−t/τ)]）。基线 X₀ = M₀ = 200，NX₀ = 0。**这是示意，不是经验估计**。'] },
        { type: 'table', title: '三个时点的对账（示意）', head: ['时点', '弹性（η_X, η_M）', 'X', 'M', '进口账单 1.1·M', 'NX'], rows: [
          ['即刻（合同期）', '0, 0', '200', '200', '220.0', '−20.0'],
          ['早期（示意）', '0.4, 0.3', '208', '194', '213.4', '−5.4'],
          ['长期（示意）', '0.8, 0.7', '216', '186', '204.6', '+11.4']], note: '三行是按弹性大小划分的示意情形，与上方滑块的时间常数 τ 无关（滑块默认值（η_X=0.8，η_M=0.7，τ=1）下 NX 在 1 年时约 −0.15、约 1.01 年转正、3 年时约 +9.84）。弹性之和：0 → 0.7（NX 仍低于 0）→ 1.5（NX>0）。一阶近似 h·Δe = +10，精确 +11.4（二阶：Q·M 的乘积）。若用恒弹性函数 X = 200·Q^0.8、M = 200·Q^(−0.7)，Q=1.1 时 NX = +10.04。' },
        { type: 'callout', tone: 'note', paragraphs: ['**术语溯源**：Magee (1973) 讨论了汇率变动后货币合同期与传递（仅核到摘要级）；“J 曲线一词是否出自该文”未验证，本页不作归因。**线性设定下转正的精确门槛** 是 η_X + 1.1·η_M > 1（因为 10% 的离散变化与以 1.1 计价的进口账单），与连续形式的 ML（η_X + η_M > 1）相近但不同。J 曲线的经验强度因国家与商品而异，本页不引用量化经验。'] }
      ] },
    /* ============ 5. UIP ============ */
    { id: 'uip', title: 'UIP：利率怎样决定汇率（以及“e^e 固定”意味着什么）', lead: 'UIP 说：本币资产与外币资产的预期收益相等。给定 i*、δ、e^e，本国利率上升必须伴随当前汇率下降（本币升值），这样才留得出“预期贬值”的补偿。',
      blocks: [
        { type: 'chart', halo: true, title: 'UIP 下的汇率（示意）', question: '利率上升 1 个百分点，汇率变多少？这个数怎样取决于视野 H？', w: 740, h: 400,
          x: { min: 0, max: 10, label: '本国利率 i（%/年）', digits: 0, ticks: 10 }, y: { min: 0.5, max: 1.6, label: '汇率 e（本币/外币）', digits: 1 },
          controls: [{ id: 'i', label: '当前 i（%）', min: 0, max: 10, step: 0.5, value: 3, digits: 1 }, { id: 'H', label: '视野 H（年，1–5）', min: 1, max: 5, step: 1, value: 1, digits: 0 }, { id: 'is', label: '外国利率 i*（%）', min: 0, max: 5, step: 1, value: 3, digits: 0 }, { id: 'dl', label: '风险溢价 δ（pp）', min: 0, max: 2, step: 0.5, value: 0, digits: 1 }, { id: 'ee', label: '预期汇率 e^e', min: 0.9, max: 1.1, step: 0.05, value: 1, digits: 2 }],
          compute: v => { const ef = i => v.ee * Math.pow((1 + (v.is + v.dl) / 100) / (1 + i / 100), v.H); const pts = []; for (let k = 0; k <= 100; k++) pts.push([k * 0.1, ef(k * 0.1)]);
            const e = ef(v.i), si = v.H * e / (100 * (1 + v.i / 100)), gap = v.i - v.is - v.dl, expd = Math.pow(v.ee / e, 1 / v.H) - 1;
            return { series: [{ id: 'e', label: 'e(i)', pts, labelDy: -10, info: { what: 'UIP 解出的当前汇率。', formula: 'e = e^e·[(1+i*+δ)/(1+i)]^H', assumption: '资产完全可替代；e^e、i*、δ 给定；无交易成本。', counter: '“e^e 固定”是模型假设：持久的政策改变会改变预期（05.4），使即期反应远大于这里的斜率。' } }],
              marks: [{ id: 'cur', label: `i=${fx(v.i, 1)} → e=${fx(e, 3)}`, x: v.i, y: e, dy: 24, info: { what: '当前参数下的汇率。', formula: `e = ${fx(v.ee, 2)}·[(1+${fx((v.is + v.dl) / 100, 3)})/(1+${fx(v.i / 100, 3)})]^${v.H}` } }],
              hlines: [{ y: 1, label: 'e=1', x: 8.2 }],
              readouts: [{ label: '汇率 e', value: e, digits: 4 }, { label: 's_e：i 每 +1pp，e 下降', value: si, digits: 4 }, { label: '隐含年均预期贬值', value: expd * 100, digits: 2, unit: '%' }],
              message: gap > 1e-9 ? `i 高于 i*+δ：当前 e 低于 e^e（${fx(e, 3)} < ${fx(v.ee, 2)}），本币资产的高利率要靠“预期贬值”补偿（每年约 ${fx(expd * 100, 2)}%）。` : gap < -1e-9 ? `i 低于 i*+δ：当前 e 高于 e^e（${fx(e, 3)} > ${fx(v.ee, 2)}），低利率要靠“预期升值”补偿。` : `i = i*+δ：当前 e 等于 e^e，没有需要补偿的利差。` }; } },
        { type: 'text', paragraphs: ['拖动滑块：画的是 UIP 解出的**当前**汇率 e 对本国利率 i 的关系。读法：曲线向下——i 越高，e 越低（本币越强）；预期汇率 e^e 抬高整条曲线；视野 H 越长，曲线越陡。**本节只使用 UIP，不评价它在经验上成不成立**（06.3 讲它的失效）。'] },
        { type: 'details', summary: '展开：UIP 里的 i 到底是什么利率？（H 年期利率与政策利率；接 05.1 期限结构）', blocks: [{ type: 'text', paragraphs: [
          '**H=1**：i、i* 就是 1 年期利率，与模型 IS、LM 里的 i（近似政策利率）是同一个变量，一切自洽。',
          '**H>1**：严格的 UIP 比较的是持有 H 年的本币债与外币债，要用 **H 年期利率** i_H。按 05.1 的期限结构，i_H ≈ 未来各期短期利率的预期均值 + 期限溢价。本课把它与 IS、LM 里的 i 当作**同一个变量**，等于假设：政策利率这次的变动被预期**持续 H 年**，且期限溢价不变，于是 H 年期利率与政策利率同幅度变动。若变动只被预期持续一年，H 年期利率只会变约 1/H，汇率的反应比图上对应的 H 曲线小，等价于选用更小的 H。',
          '**所以**：H 在本课是一个“汇率对利率有多敏感”的参数化旋钮（s_e 随 H 增大），不是可以单独观测的现实视野。图中 H 只取 1–5（对应 1–5 年期利率）；更长的视野下“长端利率与政策利率一对一联动”越来越不可信，本课不画。H→∞ 的极限就是 B 闭合（静态预期，汇率对利率的反应无穷大）。']}] },
        { type: 'equation', kind: 'equilibrium', title: 'UIP（含视野 H 与溢价 δ）', lines: ['(1+i)^H = (1+i* + δ)^H · e^e / e', 'e = e^e·[(1+i*+δ)/(1+i)]^H', '近似：i − i* ≈ δ + (1/H)·(e^e − e)/e'], symbols: [{ sym: 'i, i*', meaning: '本国、外国 H 年期利率（公式里用小数，滑块与读数用 pp；H>1 的含义见下方“i 是什么利率”）', unit: '' }, { sym: 'δ', meaning: '汇率风险溢价（年化；公式里与 i* 同为小数，滑块用 pp）', unit: '' }, { sym: 'e^e', meaning: 'H 年后的预期汇率', unit: '本币/外币' }, { sym: 's_e', meaning: '−∂e/∂i ≈ H·e/[100(1+i/100)]（每 pp）', unit: '' }], note: '均衡条件。H=1、i=3、e=1 时 s_e = 0.0097：1pp 的利率上升在 e^e 固定下只推动约 0.97% 的升值；H=5 时约 4.85%。**这就是“e^e 固定”的含义：响应大小取决于视野，不是 UIP 本身。** 本课数值一律用精确式。' },
        { type: 'derivation', title: 'UIP（H=1）', assumptions: ['资产完全可替代；无交易成本；e^e 给定'],
          steps: [{ expr: '1 单位本币存本国：1 + i', why: '本币收益' }, { expr: '换成 1/e 外币存外国，期末按 e^e 换回：(1+i*+δ)·e^e/e', why: '外币收益折回本币，含风险溢价' }, { expr: '无套利：1 + i = (1+i*+δ)·e^e/e', why: '两者相等' }, { expr: 'e = e^e·(1+i*+δ)/(1+i)', why: '解出 e' }],
          result: '∂e/∂i < 0，∂e/∂i* > 0，∂e/∂e^e > 0，∂e/∂δ > 0。' },
        { type: 'table', title: '两种“闭合”（后面两节都用）', head: ['闭合', '对 e^e 的处理', 'UIP 的作用', '内生变量的决定顺序'], rows: [
          ['A：e^e 外生', 'e^e 是给定参数', 'e 随 i 变；i 由 LM 决定', 'Y、i、e 三个方程联立'],
          ['B：静态预期（Mundell–Fleming 经典）', 'e^e = e', 'UIP 退化为 i = i*+δ', 'i 由国外决定 → LM 给 Y → IS 给 e']], note: '两者的差别完全来自对 e^e 的处理，而不是“小国/大国”。B 可看作 A 的极限（汇率对利率的反应无穷大）。' },
        { type: 'callout', tone: 'counter', paragraphs: ['**常见误解**：“UIP 成立所以高利率货币会升值”。UIP 说的是**预期**未来的贬值补偿利差；当前的升值只是 e^e 固定、i 上升的结果。UIP 经验上常失效（套息交易，06.3），所以这一节的符号是**条件结论**。'] }
      ] },
    /* ============ 6. floating ============ */
    { id: 'float', title: '浮动汇率：财政与货币政策怎样传导', lead: '先看 (Y, i) 平面（与 02.3 的 IS–LM 衔接）：政策移动的是哪条曲线，开放经济下 IS 的斜率为何变化。再看传导图：财政扩张使 i 上升，经汇率升值与投资下降两条负反馈削弱自己；货币扩张使 i 下降，汇率渠道（贬值）与投资渠道一起放大它。强弱取决于 e^e 的处理与视野 H。',
      blocks: [
        { type: 'chart', halo: true, title: '开放经济的 IS–LM：(Y, i) 平面（示意；实线冲击前，虚线冲击后）', question: '财政或货币政策移动的是哪条曲线？为什么浮动汇率下 IS 比“e 钉住”的 IS 更平？固定汇率下 LM 为什么不能独立移动？', w: 760, h: 420,
          x: { min: 900, max: 1100, label: '产出 Y（实线＝冲击前，虚线＝冲击后）', digits: 0, ticks: 8 }, y: { min: 0, max: 7, label: 'i（%）', digits: 0, ticks: 7 },
          controls: [{ id: 'dG', label: '政府购买增加 ΔG', min: -20, max: 30, step: 10, value: 10, digits: 0 }, { id: 'dM', label: '货币供给增加 ΔM^s', min: -40, max: 40, step: 20, value: 0, digits: 0 }, { id: 'H', label: '视野 H（年）', min: 1, max: 5, step: 1, value: 5, digits: 0 }],
          compute: v => { const q0 = { H: v.H }, q1 = { H: v.H, dG: v.dG, dM: v.dM };
            const isPts = (q, fixedE) => { const a = []; for (let k = 0; k <= 90; k++) { const ii = k * 0.1; a.push([isY(q, ii, fixedE), ii]); } return a; };
            const lmPts = dM => { const a = []; for (let Y = 900; Y <= 1100; Y += 5) a.push([Y, lmI(Y, dM)]); return a; };
            const A = solve(Object.assign({ reg: 'A' }, q1)), Bq = solve(Object.assign({ reg: 'B' }, q1)), F = solve(Object.assign({ reg: 'F' }, q1));
            const dsl = (q, fixedE) => (isY(q, B0.is - 0.01, fixedE) - isY(q, B0.is + 0.01, fixedE)) / 0.02, closed = B0.b2 / (1 - B0.c1 - B0.b1), sE = dsl(q0, true), sA = dsl(q0, false);
            const shiftG = AO * v.dG, shiftM = v.dM / B0.k, dir = x => (x > 0 ? '右移' : '左移');
            const series = [{ id: 'lm', label: 'LM', pts: lmPts(0), color: 'var(--c0)', labelAt: 1060, labelDy: -10, info: { what: 'LM：M^s = kY − l·i。产出越高货币需求越大，M^s 固定时 i 越高，向右上倾斜。', formula: 'i = (kY − M^s)/l', assumption: '央行固定 M^s；P=1。', counter: '央行改用政策利率规则则 LM 变水平（02.3）。固定汇率下 M^s 内生，LM 不能独立移动。' } },
              { id: 'isA', label: 'IS 浮动', pts: isPts(q0, false), color: 'var(--c1)', labelAt: 905, labelDy: 24, info: { what: '浮动汇率（A 闭合）下的开放 IS：i 上升同时挤出投资并使 e 下降、NX 减少，所以同样的 Δi 对应更大的 ΔY，曲线更平。', formula: '|dY/di| = α_o·(b₂ + h·s_e)', assumption: 'e 由 UIP 随 i 变（e^e 固定）；产出由需求决定。', counter: '与封闭经济比，进口漏出使 α_o 更小（更陡），汇率渠道使 IS 更平，净结果取决于 H、h；基线 H≤5 时仍比封闭经济的 IS 陡。' } },
              { id: 'isE', label: 'IS e 钉住', pts: isPts(q0, true), color: 'var(--c2)', labelAt: 1075, labelDy: 20, info: { what: '汇率钉住在 e₀ 时的开放 IS：只有投资渠道，斜率 α_o·b₂。固定汇率制度下用它。', formula: '|dY/di| = α_o·b₂', assumption: 'e = e₀；i 变动不改变 e。', counter: '钉住不可信或储备耗尽时 e 会动（06.5）。' } }];
            if (v.dM !== 0) series.push({ id: 'lm1', label: 'LM′', pts: lmPts(v.dM), color: 'var(--c0)', dashed: true, labelAt: 1000, labelDy: 18, info: { what: 'ΔM^s 使 LM 水平移动 ΔM^s/k（右移为正）。', formula: 'ΔY = ΔM^s/k（i 不变时）', assumption: '浮动汇率（A、B 闭合）。', counter: '固定汇率下央行不能让 LM 独立移动：M^s 被动调整，LM 总被拉到过 (Y, i*+δ) 的位置。' } });
            if (v.dG !== 0) { series.push({ id: 'isA1', label: 'IS′', labelAt: 1088, labelDy: -12, pts: isPts(q1, false), color: 'var(--c1)', dashed: true, info: { title: 'IS′（虚线，冲击后，浮动含汇率渠道）', what: 'ΔG 使 IS 右移 α_o·ΔG（任一利率下 Y 都增加这么多）。', formula: '水平移动 = α_o·ΔG', assumption: '同 IS。', counter: '利率或汇率反应是沿曲线移动，不是曲线移动。' } }); series.push({ id: 'isE1', label: '', pts: isPts(q1, true), color: 'var(--c2)', dashed: true, info: { title: 'IS′（虚线，冲击后，e 钉住）', what: 'e 钉住的 IS 同样右移 α_o·ΔG。', formula: '水平移动 = α_o·ΔG', assumption: 'e = e₀。' } }); }
            const bAtE0 = Math.abs(Bq.Y - BASE.Y) < 1e-9, shocked = v.dG !== 0 || v.dM !== 0;
            const marks = [{ id: 'e0', label: shocked && bAtE0 ? '初始均衡 = B' : '初始均衡', x: BASE.Y, y: BASE.i, dy: 24, info: { what: shocked && bAtE0 ? '冲击前的均衡，同时也是 B 闭合的新均衡（纯财政冲击下 LM 与 i = i*+δ 的交点不动）。' : '冲击前的均衡：Y=1000，i=3，e=1，NX=0。', counter: '基线是示意参数。' } }];
            if (shocked) { marks.push({ id: 'pa', label: 'A', x: A.Y, y: A.i, dy: -12, info: { what: '浮动 A 闭合的新均衡：IS（含汇率渠道）与 LM 的交点。', formula: `Y=${fx(A.Y, 1)}，i=${fx(A.i, 2)}，e=${fx(A.e, 4)}`, assumption: 'e^e 固定。' } });
              if (!bAtE0) marks.push({ id: 'pb', label: 'B', x: Bq.Y, y: Bq.i, dy: 24, info: { what: '浮动 B 闭合（静态预期）：UIP 把 i 钉在 i*+δ，LM 决定 Y；汇率自由调整使 IS 成立（IS 相当于水平线 i = i*+δ）。', formula: `Y=${fx(Bq.Y, 1)}，i=${fx(Bq.i, 2)}`, assumption: 'e^e = e。' } });
              marks.push({ id: 'pf', label: '固定', x: F.Y, y: F.i, dy: -12, info: { what: '固定汇率：e 钉住，i = i*+δ；IS（e 钉住）与水平线交于此点，M^s 被动调整把 LM 拉过这一点。', formula: `Y=${fx(F.Y, 1)}，i=${fx(F.i, 2)}`, assumption: '钉住可信，资本可流动。' } }); }
            let msg = `IS 斜率 |dY/di|：封闭经济 ${fx(closed, 1)}；开放且 e 钉住 ${fx(sE, 1)}（进口漏出使它更陡）；开放且浮动（含汇率渠道）${fx(sA, 1)}（汇率渠道使它比 e 钉住的更平，H 越大越平；${sA < closed ? '本图范围内仍比封闭经济陡' : '已比封闭经济更平'}）。`;
            if (v.dG === 0 && v.dM === 0) msg += ' 把 ΔG 或 ΔM^s 拖离 0，看哪条曲线移动。';
            else { if (v.dG !== 0) msg += ` ΔG=${sg(v.dG, 0)}：两条 IS 都${dir(v.dG)} α_o·ΔG = ${fx(Math.abs(shiftG), 0)}。`; if (v.dM !== 0) msg += ` ΔM^s=${sg(v.dM, 0)}：LM ${dir(v.dM)} ΔM^s/k = ${fx(Math.abs(shiftM), 0)}；固定汇率下 LM 不能独立移动：M^s 被动调整，主动的 ΔM^s 被套利抵消，由 ΔM^s 引起的 ΔY = 0${v.dG !== 0 ? `（固定汇率的 ΔY = ${fx(F.Y - BASE.Y, 0)} 全部来自 ΔG）` : ''}。`; msg += ` 均衡：A（Y=${fx(A.Y, 1)}，i=${fx(A.i, 2)}）；B（Y=${fx(Bq.Y, 1)}，i=${fx(Bq.i, 2)}）；固定（Y=${fx(F.Y, 1)}，i=${fx(F.i, 2)}）。`; }
            return { series, marks, hlines: [{ y: B0.is, label: 'i = i*+δ', x: 905 }],
              readouts: [{ label: '|dY/di| 封闭 IS', value: closed, digits: 1 }, { label: '|dY/di| e 钉住', value: sE, digits: 1 }, { label: '|dY/di| 浮动含汇率渠道', value: sA, digits: 1 }, { label: 'ΔY（A）', value: A.Y - BASE.Y, digits: 2 }, { label: 'Δi（A，pp）', value: A.i - BASE.i, digits: 3 }, { label: 'ΔY（B）', value: Bq.Y - BASE.Y, digits: 2 }, { label: 'ΔY（固定）', value: F.Y - BASE.Y, digits: 2 }], message: msg }; } },
        { type: 'text', paragraphs: ['读法：实线是冲击前，虚线是冲击后；点击曲线和标注点看解释。**ΔG 移动 IS，ΔM^s 移动 LM。**浮动 A：新均衡在移动后的 IS 与 LM 的交点。浮动 B：UIP 把 i 钉在 i*+δ（图中水平线），均衡在 LM 与这条线的交点（IS 相当于水平线：汇率自由调整，吸收任何 Y）。固定汇率：e 钉住，均衡在“e 钉住的 IS”与水平线的交点，M^s 被动调整把 LM 拉过这一点，所以央行不能独立移动 LM。**IS 斜率**：进口漏出使 α_o 小于封闭乘数（更陡）；汇率渠道使浮动下的 IS 比 e 钉住的更平。H=1 时二者只差约 5%，本图默认 H=5 只是为了让差别看得见；H 的含义见 UIP 一节。'] },
        { type: 'diagram', title: '浮动汇率下的传导（A 闭合）与三种制度对照', question: '同一个 ΔG 或 ΔM^s，在 A、B、固定汇率下对 Y 的影响为什么不同？',
          w: 780, h: 440, fontSize: 15,
          nodes: [
            { id: 'G', x: 90, y: 60, w: 120, label: 'ΔG', sub: '', kind: 'policy', info: { what: '政府购买增加（政策冲击）。', formula: 'ΔY = α_o[ΔG − b₂Δi + hΔe]', assumption: '税收不变；央行固定 M^s。', counter: '央行钉住 i（政策利率规则）时没有后面的 i↑。' } },
            { id: 'Ms', x: 90, y: 330, w: 120, label: 'ΔM^s', sub: '', kind: 'policy', info: { what: '货币供给增加（政策冲击）。', formula: 'Δi = (kΔY − ΔM^s)/l', assumption: '浮动汇率；P=1。', counter: '固定汇率下 M^s 是内生的，主动扩张被套利抵消。' } },
            { id: 'Y', x: 310, y: 60, w: 150, label: 'ΔY', sub: '', kind: 'var', info: { what: '产出变化（A 闭合）。', formula: 'ΔY = α_o[ΔG − b₂Δi + hΔe]', assumption: 'IS：产出由需求决定。' } },
            { id: 'i', x: 310, y: 330, w: 150, label: 'Δi', sub: '', kind: 'var', info: { what: '利率变化（A 闭合），由 LM 决定。', formula: 'Δi = (kΔY − ΔM^s)/l', assumption: '央行固定 M^s；改用政策利率规则则没有这一步。' } },
            { id: 'I', x: 530, y: 190, w: 120, label: 'ΔI', sub: '', kind: 'var', info: { what: '投资变化：利率上升挤出投资，产出上升则诱发投资。', formula: 'ΔI = b₁ΔY − b₂Δi' } },
            { id: 'e', x: 530, y: 330, w: 130, label: 'Δe', sub: '', kind: 'market', info: { what: '汇率变化（A 闭合），由 UIP 决定。', formula: 'e = e^e[(1+i*+δ)/(1+i)]^H', assumption: 'e^e 固定。', counter: 'B 闭合下 Δe 由 IS 决定（见读数）。' } },
            { id: 'NX', x: 700, y: 190, w: 110, label: 'ΔNX', sub: '', kind: 'outcome', info: { what: 'NX 的变化 = −m·ΔY + h·Δe。符号不定。', formula: 'ΔNX = −mΔY + hΔe', counter: '货币扩张时 Y 的进口效应可超过汇率渠道，NX 反而下降。' } }
          ],
          edges: [
            { id: 'G_Y', from: 'G', to: 'Y', kind: 'causal', label: '+ α_o', info: { what: '购买增加，需求扩张。', sign: '+', horizon: '数季', assumption: '产出由需求决定。' } },
            { id: 'Y_i', from: 'Y', to: 'i', kind: 'causal', label: '+ LM', via: [[290, 195]], info: { what: '产出增加使货币需求增加，i 上升（M^s 固定）。', sign: '+', horizon: '即期', assumption: 'k>0；央行不顺应。', counter: '央行钉住 i 则无此边（乘数回到 α_o）。' } },
            { id: 'Ms_i', from: 'Ms', to: 'i', kind: 'causal', label: '− LM', info: { what: '货币供给增加使 i 下降。', sign: '−', horizon: '即期', assumption: '同 LM。', counter: '零下限。' } },
            { id: 'i_I', from: 'i', to: 'I', kind: 'causal', label: '− b₂', info: { what: 'i 上升挤出投资。', formula: 'ΔI = −b₂Δi', sign: '−', horizon: '数季', assumption: 'b₂>0。' } },
            { id: 'I_Y', from: 'I', to: 'Y', kind: 'causal', label: '+ AD', info: { what: '投资是总需求的一部分。', sign: '+', horizon: '数季', assumption: '同 IS。' } },
            { id: 'i_e', from: 'i', to: 'e', kind: 'causal', label: '− UIP', info: { what: 'i 上升使 e 下降（本币升值）。', formula: 'Δe ≈ −s_e·Δi', sign: '−', horizon: '即刻', assumption: 'e^e、i*、δ 不变。', counter: '预期同步上调则更大；UIP 失效则可能反向。' } },
            { id: 'e_NX', from: 'e', to: 'NX', kind: 'causal', label: '+ h', info: { what: 'e 上升（贬值）使 NX 上升（ML 成立）。', formula: 'ΔNX 含 h·Δe', sign: '+', horizon: '数季（J 曲线：短期可为负）', assumption: 'h>0。', counter: 'h<0（ML 不成立）则符号反转。' } },
            { id: 'NX_Y', from: 'NX', to: 'Y', kind: 'feedback', label: '+ AD', via: [[700, 20], [310, 20]], labelAt: 0.5, info: { what: '财政扩张：i↑ → e↓ → NX↓ → Y↓，抵消 G 的效应（负反馈）。货币扩张：i↓ → e↑ → NX↑ → Y↑，放大效应（正向渠道）。', sign: '+（NX→Y）；整个环对财政是负反馈', horizon: '数季', assumption: 'A 闭合。', counter: 'B 闭合下这条环强到完全抵消 G 的效应。' } },
            { id: 'Y_NX', from: 'Y', to: 'NX', kind: 'feedback', label: '− 进口', via: [[620, 60]], labelAt: 0.55, info: { what: 'Y 增加使进口增加，NX 下降。', sign: '−', horizon: '即刻', assumption: 'm>0。', counter: '货币扩张时可使 ΔNX 为负。' } }
          ],
          controls: [
            { id: 'dG', label: '政府购买增加 ΔG', min: -20, max: 30, step: 10, value: 10, digits: 0 },
            { id: 'dM', label: '货币供给增加 ΔM^s', min: -40, max: 40, step: 20, value: 0, digits: 0 },
            { id: 'H', label: '视野 H（年，1–5）', min: 1, max: 5, step: 1, value: 1, digits: 0 },
            { id: 'h', label: 'NX 对 e 的斜率 h', min: 80, max: 200, step: 20, value: 100, digits: 0 }
          ],
          compute: v => { const q = { dG: v.dG, dM: v.dM, H: v.H, h: v.h }, a = D(Object.assign({ reg: 'A' }, q)), b = D(Object.assign({ reg: 'B' }, q)), f = D(Object.assign({ reg: 'F' }, q));
            const eT = d => Math.abs(d) < 5e-5 ? '不变' : pctE(d);
            let msg = '';
            if (v.dG === 0 && v.dM === 0) msg = '把 ΔG 或 ΔM^s 拖离 0。';
            else {
              msg = `ΔY：浮动 A ${sg(a.Y, 2)}，浮动 B ${sg(b.Y, 2)}，固定 ${sg(f.Y, 2)}。A 闭合：i ${sg(a.i, 3)}pp，e ${eT(a.e)}，ΔNX ${sg(a.NX, 2)}；B 闭合：e ${eT(b.e)}，ΔNX ${sg(b.NX, 2)}。`;
              if (Math.abs(b.e) > 0.5) msg += ' 注意：B 闭合下 e 的变动超过 50%，已超出线性示意模型的适用域（|e−1| 不大），这组数值只作符号参考。';
              if (v.dM === 0) msg += '纯财政冲击：浮动汇率削弱它（|固定| > |A| > |B| = 0）。';
              else if (v.dG === 0) msg += '纯货币冲击：浮动汇率放大它（|B| > |A| > |固定| = 0）。';
            }
            return { readouts: [{ label: 'ΔY（A）', value: a.Y, digits: 2 }, { label: 'ΔY（B）', value: b.Y, digits: 2 }, { label: 'ΔY（固定）', value: f.Y, digits: 2 }, { label: 'ΔNX（A）', value: a.NX, digits: 2 }, { label: 'ΔNX（B）', value: b.NX, digits: 2 }, { label: 'ΔNX（固定）', value: f.NX, digits: 2 }],
              nodes: { G: { sub: sg(v.dG, 0) }, Ms: { sub: sg(v.dM, 0) }, Y: { sub: sg(a.Y, 2) }, i: { sub: sg(a.i, 3) + ' pp' }, I: { sub: sg(a.I, 2) }, e: { sub: sg(a.e, 4) }, NX: { sub: sg(a.NX, 2) } },
              edges: { G_Y: { width: 1.5 + Math.abs(v.dG) / 8 }, Ms_i: { width: 1.5 + Math.abs(v.dM) / 15 }, Y_i: { active: true } },
              message: msg }; } },
        { type: 'text', paragraphs: ['拖动滑块：ΔG 与 ΔM^s 是政策冲击，H 是 UIP 视野，h 是 NX 对 e 的斜率。图中方框的副标题是 **A 闭合**（e^e 固定）的变化量；右侧读数同时给出 **B 闭合**（静态预期）与**固定汇率**的结果以作对照。三者来自同一套参数的数值解，全部是**示意**。本节与下一节的所有图 h 都取 80–200。基线下 B 闭合的 Δe = (ΔM^s − ΔG)/h，而本图 ΔG ≤ 30、ΔM^s ≥ −40，所以 |ΔM^s − ΔG| ≤ 70 < 80，e 恒为正；但当 |Δe| 超过 50% 时线性示意已不可信，图下会提示。'] },
        { type: 'equation', kind: 'result', title: '浮动汇率下的乘数（A 闭合，线性化的推导结果）', lines: ['b_eff ≡ b₂ + h·s_e，　Δ ≡ 1 + α_o·k·b_eff/l', 'μ_G = α_o/Δ，　μ_M = α_o·b_eff/(l·Δ)'], symbols: [{ sym: 'b_eff', meaning: '有效利率敏感度：利率经投资与经汇率-NX 两条渠道作用', unit: '' }, { sym: 'μ_G, μ_M', meaning: 'ΔY/ΔG 与 ΔY/ΔM^s', unit: '' }, { sym: 'k, l', meaning: 'LM：M^s = kY − l·i', unit: '' }], note: '对账（基线，H=1）：b_eff = 20.97，Δ = 1.839，μ_G = 1.088，μ_M = 0.912。极限 s_e→∞（B 闭合）：μ_G→0，μ_M→1/k = 2。固定汇率：μ_G = α_o = 2，μ_M = 0。**浮动削弱财政、加强货币**。页面上的数值用精确 UIP 的数值解，与线性化公式在小冲击下一致。' },
        { type: 'derivation', title: '推导 A 闭合的乘数', assumptions: ['IS、LM、UIP 在基线附近线性化；dT = dY* = 0；e^e、i*、δ 不变'],
          steps: [{ expr: 'dY = α_o[dG − b₂·di + h·de]', why: '开放经济 IS 全微分' }, { expr: 'di = (k·dY − dM^s)/l', why: 'LM 全微分' }, { expr: 'de = −s_e·di', why: 'UIP（e^e 固定）' }, { expr: 'dY = α_o[dG − (b₂ + h·s_e)·di]', why: '把 de 代入 IS，得 b_eff = b₂ + h·s_e' }, { expr: 'dY·[1 + α_o·k·b_eff/l] = α_o[dG + b_eff·dM^s/l]', why: '代入 di 并整理' }],
          result: 'μ_G = α_o/Δ，μ_M = α_o·b_eff/(l·Δ)。' },
        { type: 'table', title: '数值例（示意，H=1；精确数值解）', head: ['冲击', '制度', 'ΔY', 'Δi (pp)', 'e', 'ΔNX'], rows: rowsFloat() },
        { type: 'text', paragraphs: floatReadText() },
        { type: 'chart', halo: true, title: '乘数怎样随视野 H 变化（精确数值解，示意）', question: '随着 UIP 视野 H 变长（汇率对利率更敏感），财政乘数与货币乘数各怎样变化，两个极限分别是什么？', w: 740, h: 380,
          x: { min: 1, max: 5, label: '视野 H（年，1–5）', digits: 0, ticks: 4 }, y: { min: 0, max: 2.2, label: '乘数 ΔY/Δ(政策)', digits: 1 },
          controls: [{ id: 'h', label: 'NX 对 e 的斜率 h', min: 80, max: 200, step: 20, value: 100, digits: 0 }],
          compute: v => { const g = [], mm = []; for (let H = 1; H <= 5; H++) { g.push([H, D({ reg: 'A', dG: 1, H, h: v.h }).Y]); mm.push([H, D({ reg: 'A', dM: 1, H, h: v.h }).Y]); }
            return { series: [{ id: 'g', label: '财政乘数 μ_G', pts: g, labelDy: g[4][1] >= mm[4][1] ? -8 : 16, info: { what: 'A 闭合下 ΔY/ΔG，随 H 变长而下降；B 闭合是它的极限 0（本图 H≤5 内远未到达）。', assumption: '同本节模型。', counter: 'e^e 随政策调整时，实际反应可能比固定 e^e 更大。' } }, { id: 'm', label: '货币乘数 μ_M', pts: mm, labelDy: g[4][1] >= mm[4][1] ? 16 : -8, info: { what: 'A 闭合下 ΔY/ΔM^s，随 H 变长而上升；B 闭合是它的极限 1/k = 2（本图 H≤5 内远未到达）。', assumption: '同本节模型。', counter: '数值例的方向在更大 h、H 的网格上未做阈值检验。' } }],
              hlines: [{ y: 2, label: '固定的 μ_G = 2；B 的 μ_M 极限也是 2（巧合相同，含义不同）', x: 1.1 }],
              readouts: [{ label: 'μ_G(H=1)', value: g[0][1], digits: 3 }, { label: 'μ_G(H=5)', value: g[4][1], digits: 3 }, { label: 'μ_M(H=1)', value: mm[0][1], digits: 3 }, { label: 'μ_M(H=5)', value: mm[4][1], digits: 3 }],
              message: `H 从 1 增加到 5：μ_G 从 ${fx(g[0][1], 3)} 降到 ${fx(g[4][1], 3)}（变小），μ_M 从 ${fx(mm[0][1], 3)} 升到 ${fx(mm[4][1], 3)}（变大）；B 闭合的极限分别是 0 与 2，H≤5 内还远没到。` }; } },
        { type: 'callout', tone: 'counter', paragraphs: ['**反例与边界**：①央行用政策利率规则把 i 钉住，则没有 i↑、e↓，财政乘数回到 α_o；②e^e 随紧缩预期上调（持久的政策改变）使即期 e 反应更大；③h<0（ML 不成立）时汇率渠道的符号反转；④本课是**小国**模型：大国的政策会改变 i*、Y*，产生溢出与回传，符号无一般结论（不得当定量结论）；⑤资产负债表（外币债务）、美元融资与估值效应不在模型内。'] }
      ] },
    /* ============ 7. fixed vs B ============ */
    { id: 'fixed', title: '固定汇率与静态预期：两个极端的结论', lead: '固定汇率下 i 被钉在 i*+δ，货币政策不能独立设定利率，财政乘数最大。静态预期（B）下的浮动汇率则相反：财政完全被汇率抵消，货币乘数最大。',
      blocks: [
        { type: 'chart', halo: true, title: '财政冲击 ΔG 对 ΔY 的影响（示意）', question: '同一个 ΔG，哪种制度下产出增加最多？', w: 740, h: 360,
          x: { min: 0, max: 30, label: '政府购买增加 ΔG', digits: 0, ticks: 6 }, y: { min: 0, max: 62, label: 'ΔY', digits: 0 },
          controls: [{ id: 'H', label: '视野 H', min: 1, max: 5, step: 1, value: 1, digits: 0 }, { id: 'h', label: '斜率 h', min: 80, max: 200, step: 20, value: 100, digits: 0 }],
          compute: v => { const mk = reg => { const p = []; for (let g = 0; g <= 30; g += 5) p.push([g, D({ reg, dG: g, H: v.H, h: v.h }).Y]); return p; }; const A = mk('A'), Bp = mk('B'), Fp = mk('F');
            return { series: [{ id: 'F', label: '固定', pts: Fp, labelDy: -8, info: { what: '固定汇率：i 与 e 都被钉住，ΔY = α_o·ΔG。', formula: 'ΔY = α_o·ΔG', assumption: '钉住可信；M^s 被动上升。', counter: '储备耗尽时钉住失效（06.5）。' } }, { id: 'A', label: '浮动 A', pts: A, labelDy: -8, info: { what: 'A 闭合下的财政效应：被 i↑ 与 e↓ 部分抵消。', assumption: 'e^e 固定。', counter: '央行用政策利率规则则回到固定汇率的线。' } }, { id: 'B', label: '浮动 B', pts: Bp, labelDy: -8, info: { what: '静态预期下财政完全无效：NX 被全额挤出。', formula: 'ΔY = 0，Δe = −ΔG/h', assumption: '小国、价格粘性、资本完全流动、e^e=e。', counter: '这是条件结论，不是通则。' } }],
              readouts: [{ label: 'ΔG=30：固定', value: Fp[6][1], digits: 1 }, { label: 'ΔG=30：A', value: A[6][1], digits: 1 }, { label: 'ΔG=30：B', value: Bp[6][1], digits: 1 }],
              message: `ΔG=30 时 ΔY：固定 ${fx(Fp[6][1], 1)} > A ${fx(A[6][1], 1)} > B ${fx(Bp[6][1], 1)}。财政扩张在固定汇率下最有效，在 B 闭合下无效。` }; } },
        { type: 'text', paragraphs: ['下面两张图把同一套参数下三种情形的 ΔY 并排（上图财政冲击，下图货币冲击）：线是 ΔY 对政策冲击大小的反应。**固定汇率只给结论**；央行如何维持钉住、储备与投机攻击见 06.5。拖动 h 与 H 看 A 闭合的线怎样在固定与 B 之间移动。'] },
        { type: 'chart', halo: true, title: '货币冲击 ΔM^s 对 ΔY 的影响（示意）', question: '同一个 ΔM^s，哪种制度下产出增加最多？固定汇率下为什么是 0？', w: 740, h: 360,
          x: { min: 0, max: 40, label: '货币供给增加 ΔM^s', digits: 0, ticks: 8 }, y: { min: 0, max: 85, label: 'ΔY', digits: 0 },
          controls: [{ id: 'H', label: '视野 H', min: 1, max: 5, step: 1, value: 1, digits: 0 }, { id: 'h', label: '斜率 h', min: 80, max: 200, step: 20, value: 100, digits: 0 }],
          compute: v => { const mk = reg => { const p = []; for (let g = 0; g <= 40; g += 10) p.push([g, D({ reg, dM: g, H: v.H, h: v.h }).Y]); return p; }; const A = mk('A'), Bp = mk('B'), Fp = mk('F');
            return { series: [{ id: 'B', label: '浮动 B', pts: Bp, labelDy: -8, info: { what: '静态预期：i 被钉在 i*+δ，ΔY = ΔM^s/k。', formula: 'Y = (M^s + l·i)/k', assumption: '同 B 闭合。', counter: '依赖线性 LM 与 l>0。' } }, { id: 'A', label: '浮动 A', pts: A, labelDy: -8, info: { what: 'A 闭合：利率与汇率部分反应。', assumption: 'e^e 固定。' } }, { id: 'F', label: '固定', pts: Fp, labelDy: -8, info: { what: '固定汇率：M^s 被动调整以维持 i = i*+δ，主动扩张被套利抵消。ΔY = 0。', assumption: '资本可流动；钉住可信。', counter: '资本管制或储备冲销可部分隔离（06.5）。' } }],
              readouts: [{ label: 'ΔM^s=40：B', value: Bp[4][1], digits: 1 }, { label: 'ΔM^s=40：A', value: A[4][1], digits: 1 }, { label: 'ΔM^s=40：固定', value: Fp[4][1], digits: 1 }],
              message: `ΔM^s=40 时 ΔY：B ${fx(Bp[4][1], 1)} > A ${fx(A[4][1], 1)} > 固定 ${fx(Fp[4][1], 1)}。货币扩张在 B 闭合下最有效，在固定汇率下无效（M^s 被动）。` }; } },
        { type: 'table', title: '其他冲击（示意，H=1；精确数值解）', head: ['冲击', '制度', 'ΔY', 'Δi (pp)', 'e', 'ΔNX'], rows: rowsShock() },
        { type: 'text', paragraphs: ['**两个提醒**：①B 闭合下 δ↑（或 i*↑）使 Y **上升**、e 大幅贬值，是因为线性 LM 在 i 上升时要求更高的 Y；这个结果高度依赖线性 LM、l>0 与 e^e = e，**不应当作“风险溢价上升是扩张性的”的一般结论**：固定汇率下它是**收缩**的（i 必须上升以维持汇率），币种错配时贬值还会恶化资产负债表。②B 闭合“预期贬值”一行不适用（e^e = e 已被假设）。**贬值/重估**：固定汇率下 e₀ 从 1 升到 1.1，ML 成立时 ΔY = α_o·h·Δe₀ = 20，NX = +6（对账：C=692，I=122，G=200，NX=6，合计 1020）。这里数量弹性取长期值（ML 成立），**忽略 J 曲线的短期恶化**：同样 10% 的贬值，当期 NX 是 −20（见 J 曲线一节）。'] },
        { type: 'callout', tone: 'pitfall', paragraphs: ['**“固定汇率 = 货币政策无效 = 央行无事可做”是误解**。无效指央行**无法独立设定 i**，不是“M^s 不变”：它仍须动用储备与利率保卫钉住，政策自主性的丧失来自资本流动，而非汇率本身（06.5）。**“浮动汇率下财政无效”**只在 B 闭合下成立；A 闭合下 μ_G > 0，只是比固定汇率弱。'] }
      ] },
    /* ============ 8. medium run ============ */
    { id: 'mid', title: '中期桥接：Y 回到自然产出之后，财政扩张的净效应', lead: '中期价格调整使 Y 回到自然产出 Y_n。此时财政扩张不再增加产出，而是通过实际升值挤出 NX：这是“双赤字”在模型里的含义，也与 S−I 恒等式对账。',
      blocks: [
        { type: 'chart', halo: true, title: '中期实际汇率对财政扩张的反应（示意）', question: '中期 Y = Y_n 时，财政扩张 ΔG 使实际汇率与 NX 各怎样变？为什么与 S−I 对得上？', w: 740, h: 360,
          x: { min: 0, max: 30, label: '政府购买增加 ΔG', digits: 0, ticks: 6 }, y: { min: 0.4, max: 1.05, label: '实际汇率 Q_n', digits: 2 },
          controls: [{ id: 'h', label: '斜率 h', min: 80, max: 200, step: 20, value: 100, digits: 0 }, { id: 'dG', label: '当前 ΔG', min: 0, max: 30, step: 5, value: 10, digits: 0 }],
          compute: v => { const pts = []; for (let g = 0; g <= 30; g += 5) pts.push([g, 1 - g / v.h]); const Qn = 1 - v.dG / v.h, nx = -v.dG, Sp = 1000 - 200 - 680, Sg = 200 - (200 + v.dG), I = 120;
            return { series: [{ id: 'Q', label: 'Q_n', pts, labelDy: -10, info: { what: 'Y = Y_n、i = r* 时，IS 决定的实际汇率。', formula: 'Q_n = 1 − ΔG/h（P=P*=1 的线性式）', assumption: '强：r = r* 固定；Y_n 不变；h>0。', counter: '若汇率名义钉住，实现路径是 P 上升而非 e 下降，中期实际结果一致。' } }],
              marks: [{ id: 'now', label: `ΔG=${v.dG}：Q_n=${fx(Qn, 2)}`, x: v.dG, y: Qn, dy: 24, info: { what: '当前 ΔG 下的中期实际汇率。' } }],
              readouts: [{ label: 'Q_n', value: Qn, digits: 2 }, { label: 'ΔNX', value: nx, digits: 1 }, { label: 'S_p + S_g − I', value: Sp + Sg - I, digits: 1 }],
              message: v.dG === 0 ? 'ΔG=0：Q_n = 1，NX = 0，Y 不变。' : `ΔG=${v.dG}：Q_n = ${fx(Qn, 2)}（实际升值 ${fx(v.dG / v.h * 100, 1)}%），NX = ${fx(nx, 1)}。对账：S_p=${Sp}，S_g=${fx(Sg, 0)}，I=${I}，S_p+S_g−I = ${fx(Sp + Sg - I, 0)} = NX。Y 不变，所以 G 的增加全部转成 NX 的下降。` }; } },
        { type: 'text', paragraphs: ['拖动滑块：在小国、中期实际利率等于国外实际利率 r*（**强假设**：长期 PPP 与预期不再变化，06.3）、Y = Y_n、i 不变的条件下，IS 在 Y_n 处决定实际汇率 Q_n。财政扩张 ΔG 使 Q_n 下降（实际升值）。图中的线是 Q_n，读数给出 NX 与 S−I 的对账。'] },
        { type: 'text', paragraphs: ['**与恒等式的关系**：中期 Y=Y_n、i 不变，则 I 不变（b₂ 与 Y 都不变），C 不变（T 不变），所以 NX = S − I 的下降恰好等于 S_g 的下降 ΔG。恒等式只说“NX 必须下降 ΔG”；**通过哪条路径**（实际升值）是模型给出的。与 03.4 封闭经济的区别：那里赤字扩张经 r_n 挤出 I；开放小国（r = r* 固定）中由 NX 吸收。**反馈**：若贬值使物价上升（传递），实际汇率回落，竞争力收益被侵蚀（总览图的 e→P→Q 环）。货币扩张的中期效应是名义变量同比例变动（货币中性，03.4），Q 回原值，本页**不推导**完整动态。'] },
        { type: 'callout', tone: 'counter', paragraphs: ['**反例**：①私人储蓄同时上升可使 NX 不降；②Y*、风险溢价变化同样改变 NX；③超调动态（Dornbusch 1976，价格粘性 + 理性预期，e^e 内生）本页点到为止，不转述其结果（仅核到摘要级）。'] }
      ] },
    /* ============ 9. data ============ */
    { id: 'data', title: '真实数据：美元实际贬值之后，美国 NX/GDP 做了什么（2000–2012）', lead: '两张图、一张表：BIS 美元广义实际有效汇率在 2002 年初见顶、之后明显下降；而 NX/GDP 在其后三年多里继续恶化。这与“数量调整滞后”相容，但同时有很多混杂因素，所以它不是 J 曲线或弹性的检验。',
      blocks: [
        { type: 'chart', halo: true, title: '美元广义实际有效汇率（BIS，季度均值，2000–2012）', question: '2000–2012 年美元的实际有效汇率走了怎样的路径？', w: 780, h: 340,
          x: { min: 2000, max: 2013, label: '年份', digits: 0, ticks: 13 }, y: { min: 70, max: 115, label: '指数（2020=100）', digits: 0 },
          caption: '数据：FRED RBUSBIS（“Real Broad Effective Exchange Rate for United States”，来源 BIS），月度、指数 2020=100、未季调；本图取每个季度三个月的算术平均（52 个季度，2000Q1–2012Q4）。指数上升 = 美元实际升值（BIS 约定）。物价口径与权重以 BIS 方法说明为准，本页未核。该序列会被修订。FRED 页面：https://fred.stlouisfed.org/series/RBUSBIS ；表页 https://fred.stlouisfed.org/data/RBUSBIS.txt 下载于 2026-12-20（FRED 页面最后更新 2026-12-17）。',
          series: [{ id: 'reer', label: '实际有效汇率', pts: REER, labelAt: 'start', labelDy: 22, info: { what: '美元对一篮子贸易伙伴货币的实际汇率指数，季度均值。', sign: '上升 = 美元实际升值；下降 = 实际贬值', assumption: '广义（贸易加权）、双边价格比的加权平均。', counter: '不是双边汇率，也不是 NX 所用的价格；各国贸易权重随时间变。' } }],
          marks: [{ id: 'pk', label: '2002Q1 峰值 108.4', x: 2002, y: 108.41, dy: -10, info: { what: '2000–2012 年样本里季度均值最高的一个季度。', formula: '108.41（2002Q1）', counter: '月度最高为 2002-02 的 108.72（本页的季度均值略低）。' } }, { id: 'tr', label: '2011Q2 低点 78.9', x: 2011.25, y: 78.92, dy: 20, info: { what: '样本内季度均值最低的季度。', formula: '78.92（2011Q2）', counter: '月度最低为 2011-07 的 78.42。' } }] },
        { type: 'text', paragraphs: ['**怎么读**：上图是美元实际有效汇率（上升 = 美元实际升值，等于“Q 下降”；与本课 Q 方向相反）；下图是 NX/GDP（负 = 贸易赤字）。**窗口选择**：2000–2012 年包含美元高位回落与金融危机，是为了展示“实际汇率变动之后 NX/GDP 的路径”而选的一段，并非随机抽样，也没有与窗口外的时期对照，所以只能当作一次描述，不能代表一般规律。**描述性事实，不是因果推断**：同期还有油价、美国与外国相对增长（Y 对 Y*）、住房繁荣与 2008–09 年危机，这些都会推动 NX/GDP。'] },
        { type: 'chart', halo: true, title: '美国 NX/GDP（BEA，季调年率，2000–2012）', question: '实际汇率见顶后，NX/GDP 什么时候最差？之后改善是因为汇率吗？', w: 780, h: 340,
          x: { min: 2000, max: 2013, label: '年份', digits: 0, ticks: 13 }, y: { min: -7, max: -1, label: 'NX/GDP（%）', digits: 0 },
          caption: '数据：FRED NETEXP（“Net Exports of Goods and Services”）与 GDP，均来自 BEA，名义、十亿美元、季调年率、季度；本图为 NETEXP/GDP×100，2000Q1–2012Q4 共 52 个季度。**修订**：这是 2026-11-25 版本（FRED 页面最后更新），BEA 的历次综合修订会改变历史值。**这不是 J 曲线或弹性的检验，也不是独立的因果证据**：期间有油价、住房繁荣、美国与外国的相对增长、2008–09 年危机期间进口骤降等，本页未量化这些因素，也没有估计任何弹性。来源：https://fred.stlouisfed.org/series/NETEXP 与 https://fred.stlouisfed.org/series/GDP ；表页 https://fred.stlouisfed.org/data/NETEXP.txt 、https://fred.stlouisfed.org/data/GDP.txt 下载于 2026-12-20。',
          series: [{ id: 'nxg', label: 'NX/GDP', pts: NXGDP, labelAt: 'start', labelDy: 20, info: { what: '净出口占 GDP 的比重（%，名义）。', sign: '负 = 贸易赤字', assumption: '名义比率，分子分母同口径。', counter: '比率变化可来自分子或分母；它也受 Y 对 Y* 的相对增长影响。' } }],
          hlines: [{ y: 0, label: '', x: 2000.2 }],
          marks: [{ id: 'bot', label: '2005Q4 最低 −6.04%', x: 2005.75, y: -6.04, dy: 24, info: { what: '样本内 NX/GDP 最低的季度：−804.8 / 13324.2 = −6.04%。', counter: '最低点在 2005Q4，距 REER 峰值 15 个季度；这个时滞里混有很多其它因素。' } }, { id: 'rec', label: '2009Q2 −2.49%', x: 2009.25, y: -2.49, dy: -10, info: { what: '2009Q2：−358.4 / 14381.2 = −2.49%。', counter: '2008–09 年危机期间总需求与进口骤降，这次改善不能归因于汇率。' } }] },
        { type: 'table', title: '关键季度（FRED 数据，作者计算）', head: ['季度', 'REER（2020=100）', 'NX（十亿美元，年率）', 'GDP（十亿美元，年率）', 'NX/GDP（%）'], rows: [
          ['2000Q1', '97.63', '−356.6', '10 002.2', '−3.57'],
          ['2002Q1（REER 峰值）', '108.41', '−386.9', '10 783.5', '−3.59'],
          ['2005Q4（NX/GDP 最低）', '95.16', '−804.8', '13 324.2', '−6.04'],
          ['2007Q4', '84.58', '−729.7', '14 715.1', '−4.96'],
          ['2008Q2', '81.84', '−776.4', '14 865.7', '−5.22'],
          ['2009Q2', '89.43', '−358.4', '14 381.2', '−2.49'],
          ['2011Q2（REER 低点）', '78.92', '−581.1', '15 557.5', '−3.74']], note: '数值由下载的表页计算并四舍五入；NX/GDP 用未四舍五入的 NETEXP 与 GDP 相除。' },
        { type: 'callout', tone: 'data', paragraphs: ['**读法（预先写下的）**：2002Q1→2008Q2 美元实际有效汇率下降约 25%（108.4→81.8）；NX/GDP 在其后三年多里继续恶化（−3.6%→−6.0%，2005Q4 最低），再到 2007Q4 的 −5.0%，2009Q2 的 −2.5%。**与“数量调整滞后”相容**，但同样与“美国相对增长更快使进口增加、油价上涨、危机”相容；单个事件无法区分。2005Q4 之后的改善与 REER 继续下降同时发生，2008Q4 指数的短暂上升本页不作解释，这些都不是 ML 或 J 曲线的检验。要估计弹性需要双边价格、控制 Y 与 Y*，本页没有做。'] },
        { type: 'callout', tone: 'counter', paragraphs: ['**反例思路**：同样的数据也可以讲成“实际汇率几乎不影响 NX/GDP”，两种讲法本页的数据都无法区分——这就是为什么“弹性的大小是经验问题”。'] }
      ] },
    /* ============ 10. limits ============ */
    { id: 'limits', title: '误区、反例与模型解释不了的事', lead: '本节是速查表（无新图）：每个结论都有前提，这里集中列出容易误用的地方。',
      blocks: [
        { type: 'table', title: '十一条误区', head: ['说法', '为什么不对（条件）'], rows: [
          ['“浮动汇率下财政政策无效”', '只在 B 闭合 + 小国 + 完全资本流动 + 价格粘性下成立；A 闭合下 μ_G>0，央行用政策利率规则则更有效。'],
          ['“浮动汇率下货币政策必定改善贸易差额”', 'Y 上升使进口增加；A 闭合例中 ΔNX = −3.23，B 闭合例 +12。结论依赖 ML、m、h、s_e。'],
          ['“弹性之和大于 1 就够了”', '只对初始平衡成立；赤字国需要加权条件。'],
          ['“贬值立刻改善贸易差额”', 'J 曲线：短期价格效应占优；合同币种可使它更长。'],
          ['“汇率由贸易决定”', '本模型里短期汇率由资产市场（UIP）决定，贸易是后果之一；PPP 在 06.3。'],
          ['“固定汇率 = 央行无事可做”', '央行须动用储备与利率保卫钉住；自主性丧失来自资本流动（06.5）。'],
          ['“双赤字 = 财政赤字导致贸易赤字”', 'S−I=NX 是恒等式；G↑→NX↓ 是 i、Y 不变、r=r* 的条件结论。'],
          ['“风险溢价上升 = 扩张性贬值”', 'B 闭合下 Y↑ 是线性 LM 的结果；固定汇率下是收缩；币种错配时贬值使资产负债表恶化。'],
          ['“UIP 成立所以高利率货币升值”', 'UIP 预测的是预期贬值补偿利差；经验上常失效（06.3）。'],
          ['“e^e 固定”是现实', '它是模型假设；持久的政策改变会改变预期，使即期反应远大于 H=1 的 s_e。'],
          ['“资本完全流动 = 利率由国外决定”', '只在 B 闭合（静态预期 + δ 恒定）下 i = i*+δ；A 闭合下 i 仍由本国 LM 决定。']] },
        { type: 'callout', tone: 'counter', paragraphs: ['**模型解释不了的事**：资产负债表与估值效应（06.1、08.x）；美元定价与全球金融周期（06.2、08.3）；预期的形成（05.4）；汇率超调与价格动态（Dornbusch 1976，点到）；ML 弹性的经验大小；大国反馈的定量；非线性与汇率制度转换。**示意数字提醒**：h=100、贸易占 GDP 20% 不是经验校准；B 闭合中 e 变动 6–45%（见两张数值表）是小 h 的产物。'] }
      ] },
    /* ============ 11. relations ============ */
    { id: 'rel', title: '关系总表与因果链', lead: '本节是速查表（无新图）：本课用到的有向关系，含符号、前提与例外；默认折叠。',
      blocks: [
        { type: 'details', summary: '展开：关系总表', blocks: [
          { type: 'table', head: ['从 → 到', '类型', '符号', '期限', '前提', '例外'], rows: [
            ['Q↑ → X↑，M↓', '行为', '+（对 X）；−（对 M）', '数季到数年', '外国买家价格敏感；进口有替代', '以外币计价、必需品进口、产能约束'],
            ['Q↑ → 进口账单↑', '定义', 'NX −（价格效应）', '即刻', '完全传递', '不完全传递'],
            ['Q↑ → NX', '价格 + 数量', '由 ML 决定；短期可 −', '短期 −，中期 +', 'ML 成立', '弹性小；赤字国'],
            ['Y↑ → M↑ → NX↓', '行为', '−', '即刻到数季', 'm>0', 'm 随 Y 变'],
            ['Y*↑ → X↑ → NX↑', '行为', '+', '数季', '小国', '进口替代'],
            ['NX↑ → AD↑ → Y↑', '行为（IS）', '+', '数季', '需求决定产出', 'Y=Y_n 时只改变构成'],
            ['i↑ → e↓', '均衡（UIP）', '−', '即刻', 'e^e、i*、δ 不变', 'e^e 同步上调；UIP 失效'],
            ['i*↑、e^e↑、δ↑ → e↑', '均衡（UIP）', '+', '即刻', '同上', '大国'],
            ['G↑ → Y↑ → i↑', '行为 + 均衡', '+', '即刻到数季', 'M^s 固定', '政策利率规则'],
            ['G↑ → i↑ → e↓ → NX↓ → Y↓', '负反馈环', '整环为负', '数季', 'A 闭合', 'B 闭合：完全抵消'],
            ['M^s↑ → i↓ → e↑ → NX↑ → Y↑', '行为 + 均衡', 'Y +；e +；i −', '数季', 'A/B 闭合；ML', 'NX 可因 Y↑ 的进口而下降'],
            ['钉住 e₀ → i = i*+δ → M^s 内生', '政策', '—', '持续', '资本流动；储备充足', '储备耗尽（06.5）'],
            ['e↑ → P↑ → Q↓', '负反馈', 'e→P +；P→Q −', '数季到数年', '传递 > 0', '价格极粘'],
            ['NX = S − I', '恒等式', '—', '即刻', '净收入与转移 = 0', 'NX 与 CA 差在净收入（06.1）']] }] }
      ] }
  ],
  quiz: [
    { q: '名义汇率 e = 1.25（本币/外币），P = 100，P* = 120。若 e 上升 10%（P、P* 不变），新的实际汇率 Q 是多少？', answer: 1.65, tol: 0.005, unit: '', why: 'Q = e·P*/P：起点 1.25×120/100 = 1.5；e 升到 1.375 后 Q = 1.375×1.2 = 1.65，上升 10%，是实际贬值（价格粘性时名义贬值 = 实际贬值）。', section: 'nx', type: '计算' },
    { q: 'UIP（H=1，δ=0）：i = 5%，i* = 3%，当前 e = 1.00。使 UIP 成立的预期汇率 e^e 是多少？', answer: 1.0194, tol: 0.0005, unit: '', why: 'e^e = e·(1+i)/(1+i*) = 1.05/1.03 = 1.0194，即预期贬值约 1.94%（近似 2pp）。本币利率高，必须预期贬值才没有套利。', section: 'uip', type: '计算' },
    { q: 'X₀ = 240，QM₀ = 300，η_X = η_M = 0.6。Q 上升 1% 时 NX 的一阶变化约为多少？', answer: 0.24, tol: 0.005, unit: '', why: '加权条件 0.6×(240/300)+0.6 = 1.08 > 1，成立；dNX/dQ = 0.6×240 + (0.6−1)×300 = 144 − 120 = 24；Q 上升 1% 即 ΔQ=0.01，ΔNX ≈ 0.24。', section: 'ml', type: '计算' },
    { q: '小国浮动汇率，静态预期（B 闭合），h=100，ΔG=+15。汇率变化 Δe 是多少？', answer: -0.15, tol: 0.005, unit: '', why: 'B 闭合下 Y 被 LM 与 i=i*+δ 钉住，ΔY=0；NX 必须下降 ΔG=15，而 ΔNX = hΔe，所以 Δe = −15/100 = −0.15（本币升值）。', section: 'fixed', type: '计算' },
    { q: '固定汇率，α_o = 2，m = 0.2。政府购买增加 10。ΔNX 是多少？', answer: -4, tol: 0.01, unit: '', why: 'i、e 都被钉住，ΔY = α_o·ΔG = 20；ΔNX = −m·ΔY = −0.2×20 = −4（M^s 被动上升 10）。', section: 'fixed', type: '计算' },
    { q: '赤字国：X₀=160，QM₀=200，η_X=0.5，η_M=0.55。dNX/dQ（Q=1 处）是多少？', answer: -10, tol: 0.01, unit: '', why: 'dNX/dQ = η_X·X + (η_M−1)·QM = 0.5×160 − 0.45×200 = 80 − 90 = −10。弹性之和 1.05 > 1，但加权条件 0.5×0.8+0.55 = 0.95 < 1，贬值恶化 NX。', section: 'ml', type: '计算' },
    { q: '中期 Y = Y_n，i 固定，h = 100，G 增加 10。实际汇率 Q_n 的变化是多少？', answer: -0.1, tol: 0.005, unit: '', why: 'Q_n = 1 − ΔG/h，变化 −0.10（实际升值），NX 下降 10，Y 不变；对账：S_g 下降 10，S_p、I 不变，NX = S − I 下降 10。', section: 'mid', type: '计算' },
    { q: '读第一张数据图：按本页的季度均值，美元实际有效汇率的峰值（2002Q1）与 NX/GDP 的最低点相隔多少个季度？', options: ['0 个季度：二者在同一季度达到极值，说明汇率一变 NX 就同步变化', '15 个季度：峰值在 2002Q1，NX/GDP 最低在 2005Q4', '31 个季度：NX/GDP 最低出现在 2009Q4，远晚于 REER 峰值', '4 个季度：NX/GDP 最低出现在 2003Q1，一年内就见底'], answer: 1, why: 'REER 季度均值峰值在 2002Q1（108.41）；NX/GDP 最低为 2005Q4 的 −6.04%，相隔 15 个季度。这与滞后相容，但混杂因素众多，也不能从这个间隔读出弹性大小或检验 J 曲线。', section: 'data', type: '读图' },
    { q: '小国浮动汇率，央行紧缩（M^s 降低），e^e 固定。关于 i、e、Y、NX，下列哪项正确？', options: ['i↑，e↑（贬值），Y↓，所以 NX 必然上升，因为贬值与产出下降都使 NX 改善', 'i↓，e↑，Y↑，所以 NX 必然下降，因为产出上升使进口增加', 'i↑、e↓（升值）、Y↓；NX 的符号不能事先断定，因为进口下降与升值方向相反', 'i 不变，e↓，Y↓，所以 NX 必然下降，因为升值使出口变得更贵'], answer: 2, why: '紧缩使 i 上升、e 下降（升值）、Y 下降。ΔNX = −mΔY + hΔe：Y 下降使进口下降（NX 上升），升值使 NX 下降，两者相反，符号不定。', section: 'float', type: '场景' },
    { q: '贬值之后 NX 为什么常先恶化？', options: ['价格效应当期就出现、数量调整滞后，短期弹性之和小于 1，所以进口账单先涨', '出口数量在贬值当期就大幅减少，因此 NX 当期立刻恶化并持续', '贬值在任何时间尺度上都使 NX 恶化，因为进口价格总是上升', '进口价格在贬值时下降，所以进口账单立刻变便宜，NX 先改善'], answer: 0, why: '合同、替代和渠道调整需要时间，短期数量弹性小，价格效应占优，NX 先下降；中期弹性变大后 ML 成立，NX 才改善。', section: 'jc', type: '概念' },
    { q: '下列哪个结论不依赖“e^e 固定/静态预期”？', options: ['浮动汇率下 i↑ ⇒ e↓', '浮动汇率下财政政策完全无效（NX 被全额挤出）', '浮动汇率下货币乘数 μ_M = 1/k（Y 完全由 M^s 与 i* 决定）', '固定汇率下的财政乘数等于 α_o，由 IS 直接给出'], answer: 3, why: '前三项依赖 e^e 给定或静态预期（B）；固定汇率下 UIP 被 e = e₀ 的承诺替代，ΔY = α_o·ΔG 由 IS 直接给出。', section: 'fixed', type: '概念' },
    { q: '“弹性之和大于 1，所以实际贬值一定改善 NX”为什么错？', options: ['弹性之和大于 1 总是充分条件，不论初始贸易差额多大，所以这个命题其实是对的', '只对初始平衡成立；赤字国需加权形式 η_X·(X/QM)+η_M > 1', '因为 ML 条件只涉及进口弹性，出口弹性与它无关，所以弹性之和没有意义', '因为出口弹性按定义总是负数，所以弹性之和不可能大于 1，命题前提不成立'], answer: 1, why: '推导得 Q·dNX/dQ = η_X·X + (η_M−1)·QM；X<QM（赤字）时 η_X 的权重更小，需要更大的弹性之和。', section: 'ml', type: '概念' },
    { q: '关于“双赤字”，下列哪个说法最准确？', options: ['NX = S − I 说明财政赤字导致贸易赤字，所以两个赤字总是同时出现', '政府赤字与贸易赤字之间没有任何联系，恒等式只是巧合成立', '恒等式本身不含因果；G↑ → NX↓ 要靠 i、Y、私人储蓄不变等行为假设', '只有固定汇率下才有 NX = S − I，浮动汇率下它并不成立'], answer: 2, why: 'NX = S − I 是核算恒等式，永远成立，但不说明方向；G 增加使 NX 下降需要“Y、i、私人储蓄不变”等行为假设。', section: 'nx', type: '概念' }
  ],
  sources: [
    { label: 'FRED RBUSBIS（BIS，美国广义实际有效汇率，月度，2020=100）', url: 'https://fred.stlouisfed.org/series/RBUSBIS', note: '表页 https://fred.stlouisfed.org/data/RBUSBIS.txt 下载于 2026-12-20；FRED 最后更新 2026-12-17；样本 1994-01 至 2026-11；本页用 2000–2012 的季度均值；可能被修订；物价口径以 BIS 方法说明为准（未核）' },
    { label: 'FRED NETEXP（BEA，商品与服务净出口，十亿美元，季调年率）', url: 'https://fred.stlouisfed.org/series/NETEXP', note: '表页 https://fred.stlouisfed.org/data/NETEXP.txt 下载于 2026-12-20；FRED 最后更新 2026-11-25；名义；BEA 历次修订会改变历史值' },
    { label: 'FRED GDP（BEA，名义 GDP，十亿美元，季调年率）', url: 'https://fred.stlouisfed.org/series/GDP', note: '同上，2026-12-20 下载；NX/GDP 为作者计算（NETEXP/GDP×100）' },
    { label: 'Fleming, J. M. (1962), “Domestic Financial Policies under Fixed and under Floating Exchange Rates,” IMF Staff Papers 9(3): 369–380', url: 'https://ideas.repec.org/a/pal/imfstp/v9y1962i3p369-380.html', note: 'Mundell–Fleming 渊源；书目（卷、期、页码 369–380）经 RePEc 记录核实（2026-12-20），全文未读' },
    { label: 'Mundell, R. A. (1963), “Capital Mobility and Stabilization Policy under Fixed and Flexible Exchange Rates,” Canadian Journal of Economics and Political Science', url: '', note: '链接未核（本页没有核到可引用的稳定链接）；题名与期刊经检索核实；卷期页码只见到一个来源，本页不写；全文未读' },
    { label: 'Dornbusch, R. (1976), “Expectations and Exchange Rate Dynamics,” Journal of Political Economy 84(6): 1161–1176', url: '', note: '链接未核（本页没有核到可引用的稳定链接）；超调模型，仅点到；书目经检索核实，内容仅摘要级，本页不转述其结果' },
    { label: 'Magee, S. P. (1973), “Currency Contracts, Pass-Through, and Devaluation,” Brookings Papers on Economic Activity 1973(1)', url: '', note: '链接未核（本页没有核到可引用的稳定链接）；书目经检索核实；页码二说不一，本页不写；内容仅摘要级；“J 曲线一词是否出自该文”未验证，不作归因' },
    { label: 'Marshall–Lerner 条件的原始出处、经验弹性估计、J 曲线经验强度', url: '', note: '未检索、未验证；本页只用“Marshall–Lerner 条件”这一通用称呼，不给年份、归属与经验弹性数值' }
  ],
  related: [{ id: '01.1', why: 'NX = X − M 与 S − I 恒等式' }, { id: '02.3', why: 'IS-LM 与政策利率' }, { id: '03.4', why: '中期桥接：IS-LM-PC' }, { id: '06.1', why: '国际收支与 CA = S − I' }, { id: '06.2', why: '资本流动与套息的融资背景（本课的小国“资本完全流动”假设在此检验）' }, { id: '06.3', why: '汇率、PPP 与 UIP（本课使用其结论）' }, { id: '06.5', why: '固定汇率的制度细节与不可能三角' }]
});
})();
