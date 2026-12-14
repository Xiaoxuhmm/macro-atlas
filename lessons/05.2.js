/* Lesson 05.2 — Asset pricing. Source of truth: docs/lessons/05.2-knowledge.md */
(function () {
const f = (x, d) => (+x).toFixed(d == null ? 2 : d);
const pct = (x, d) => (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(d == null ? 1 : d) + '%';
const LESSON_TITLES = { '02.2': '货币与政策利率', '02.3': 'IS-LM 模型', '02.4': '风险溢价与信用周期', '02.5': '金融危机', '05.1': '收益率曲线', '05.3': '跨期消费与投资', '05.4': '预期与政策' };
const jump = (prefix, ids) => ({ type: 'custom', render(w, K) {
  const row = K.h('div', 'links', null, w);
  K.h('span', 'muted small', prefix, row);
  ids.forEach(id => { const b = K.h('button', 'link', `→ ${id} ${LESSON_TITLES[id]}`, row); b.type = 'button'; b.onclick = () => { location.hash = '#/' + id; }; });
} });

/* ---- 戈登模型：示意基准 D=3, r=8, g=3 → P=60 ---- */
const GORDON = v => {
  const r = v.rf + v.erp, sp = r - v.g; // 百分点；r_f、ERP、g 均为 0.25 的整数倍，加减精确
  const P = sp > 0 ? v.D * 100 / sp : NaN;
  return { r, sp, P };
};
const Y_MAX = 240;
function gordonCompute(v) {
  const { r, sp, P } = GORDON(v);
  const pts = [], bench = [];
  for (let k = 1; k <= 400; k++) { const x = v.g + 0.05 * k; if (x > 14.0001) break; pts.push([x, v.D * 100 / (x - v.g)]); }
  for (let k = 1; k <= 400; k++) { const x = 3 + 0.05 * k; if (x > 14.0001) break; bench.push([x, 300 / (x - 3)]); }
  const series = [
    { id: 'now', label: '当前', pts, labelAt: 'end', labelDy: -10, info: { what: '在当前 D₁ 与 g 下，价格作为折现率 r 的函数：P = D₁/(r−g)。曲线在 r=g 处发散。', formula: 'P = D₁ / (r − g)', sign: 'r 越大 P 越小；r−g 越小曲线越陡。', assumption: '股利永续以常数 g 增长；r 常数；r>g；r 与 g 同口径（同为实际或同为名义）。', counter: '这是比较静态曲线：现实中 r 变动时 g、ERP 往往同时变，不能把它当作“利率→股价”的因果预测。' } },
    { id: 'bench', label: '', pts: bench, dashed: true, labelAt: 'end', labelDy: 18, color: 'var(--c3)', info: { what: '对照用的虚线：D₁=3、g=3%、r=8% 时 P=60 的那条曲线。', formula: 'P = 3 / (r − 3%)', assumption: '示意数字，非估计。' } }
  ];
  const marks = [], bands = [], vlines = [];
  vlines.push({ x: v.g, label: 'r = g 发散边界' });
  if (v.g > 0) bands.push({ x0: 0, x1: v.g, label: '' });
  if (sp > 0) {
    const out = P > Y_MAX;
    marks.push({ id: 'cur', label: out ? `P=${f(P, 0)}（超出图框）` : `r=${f(r, 2)}% → P=${f(P, 1)}`, x: r, y: Math.min(P, Y_MAX), dy: out ? 18 : (r > 11 ? 36 : -9), info: { what: '当前滑块给出的 r = r_f + ERP 与对应的价格。', formula: `P = ${f(v.D, 1)} / (${f(r, 2)}% − ${f(v.g, 2)}%) = ${f(P, 2)}`, example: out ? '价格超出纵轴上限，圆点停在图框顶部，真实数值见读数。' : '' } });
  }
  const ro = [{ label: '折现率 r = r_f + ERP', value: r, unit: '%', digits: 2 }, { label: 'r − g', value: sp, unit: ' pp', digits: 2, tone: sp <= 0 ? 'bad' : sp < 1 ? 'warn' : '' }];
  let msg;
  if (sp <= 0) {
    ro.push({ label: '价格 P', value: '无有限值', tone: 'bad' }, { label: 'P / D₁', value: '—' });
    msg = `r − g = ${f(sp, 2)} pp ≤ 0：贴现级数发散，戈登公式给不出有限价格。这不是“价格极高”的预测，而是模型失效——永续增长率 g 不能长期不低于折现率 r；请把 g 调到 ${f(r, 2)}% 以下。`;
  } else {
    const d1 = -100 / (sp + 1);
    ro.push({ label: '价格 P', value: P, digits: 1, tone: sp < 1 ? 'warn' : '' }, { label: 'P / D₁（倍）', value: P / v.D, digits: 1 }, { label: 'r 上升 1 pp → P 变动', value: d1, unit: '%', digits: 1 });
    const vs = 100 * v.D !== 60 * sp; // 与示意基准 60 比较：100D 与 60·sp 的整数比较
    const rel = (P / 60 - 1) * 100;
    if (sp < 1) msg = `r − g 只有 ${f(sp, 2)} pp，已逼近发散边界：r 再上升 1 pp，价格就变动 ${f(d1, 1)}%（r−g 变为 ${f(sp + 1, 2)} pp）。价格对折现率和增长率的小变化极其敏感，估值几乎完全取决于难以观测的 r−g。`;
    else msg = `P = D₁/(r−g) = ${f(v.D, 1)} / ${f(sp, 2)}% = ${f(P, 1)}，是 D₁ 的 ${f(P / v.D, 1)} 倍；` + (vs ? `比示意基准 60 ${rel > 0 ? '高' : '低'} ${f(Math.abs(rel), 1)}%。` : '与示意基准 60 相同。') + `r 再上升 1 pp（r−g 变为 ${f(sp + 1, 2)}）价格变动 ${f(d1, 1)}%。`;
  }
  return { series, marks, bands, vlines, readouts: ro, message: msg };
}

/* ---- 泡沫 ---- */
function bubbleCompute(v) {
  const r = v.r / 100, p = v.p / 100, up = (1 + r) / (1 - p);
  const ex = [], sv = [];
  for (let t = 0; t <= 20; t++) { ex.push([t, Math.log10(v.B0 * Math.pow(1 + r, t))]); sv.push([t, Math.log10(v.B0 * Math.pow(up, t))]); }
  const B10e = v.B0 * Math.pow(1 + r, 10), B10s = v.B0 * Math.pow(up, 10), alive = Math.pow(1 - p, 10) * 100;
  const share = B10s / (100 + B10s) * 100;
  const ro = [{ label: '存续时每期膨胀', value: (up - 1) * 100, unit: '%', digits: 2 }, { label: 'B₁₀ 期望 = B₀(1+r)¹⁰', value: B10e, digits: 2 }, { label: 'B₁₀（若仍未破裂）', value: B10s, digits: 2 }, { label: '10 期仍未破裂的概率', value: alive, unit: '%', digits: 1 }, { label: '泡沫占价格（t=10，存续，P*=100 示意）', value: share, unit: '%', digits: 1 }];
  const msg = v.p === 0
    ? `p_burst = 0：泡沫无破裂风险，只需以 r = ${f(v.r, 0)}% 每期增长；两条线重合。B₁₀ = ${f(B10e, 2)}。`
    : `每期破裂概率 p_burst = ${f(v.p, 0)}%：只要泡沫还在，就必须以 ${f((up - 1) * 100, 2)}% 每期膨胀，持有者的“预期”收益才恰好是 r = ${f(v.r, 0)}%（${f(1 - p, 2)}×${f(up, 4)} = ${f(1 + r, 2)}）。10 期后仍未破裂的概率只有 ${f(alive, 1)}%；若仍未破裂，B₁₀ = ${f(B10s, 2)}，而期望值 B₁₀ 仍是 ${f(B10e, 2)}。`;
  return {
    series: [
      { id: 'exp', label: '期望 E[B]（= 无破裂路径）', pts: ex, labelAt: 'start', labelDy: 16, info: { what: '泡沫项的期望路径：E_t[B_{t+1}] = (1+r)B_t，因此无论破裂概率多大，期望都以 r 增长。', formula: 'E[B_t] = B₀(1+r)^t', assumption: '理性泡沫（理论假设）：投资者要求的预期收益仍为 r。', counter: '这是模型内的一致性条件，不证明现实中存在这样的泡沫。' } },
      { id: 'surv', label: '未破裂时的路径', pts: sv, color: 'var(--c1)', labelAt: 'end', labelDy: -10, info: { what: '以概率 1−p_burst 存续时泡沫的实际路径，每期乘以 (1+r)/(1−p_burst)；以概率 p_burst 变为 0。', formula: 'B_{t+1} = (1+r)B_t / (1−p_burst)（存续时）', assumption: '破裂概率每期固定；破裂后泡沫为 0（本课按标准设定自行推出，非原文转录）。', counter: '破裂概率越高，未破裂时必须涨得越快——这就是泡沫“越晚越危险”的数学面，但不等于现实可预测。' } }
    ],
    vlines: [{ x: 10, label: 't = 10' }], readouts: ro, message: msg
  };
}

/* ---- 风险溢价：E5c ---- */
function noarbCompute(v) {
  const rf = v.rf / 100, prem = c => -100 * (1 + rf) * c / 1000;
  const pts = []; for (let c = -50; c <= 50; c += 5) pts.push([c, prem(c)]);
  const pr = prem(v.c);
  const msg = v.c === 0 ? '协方差为 0：该资产收益与折现因子 m 不相关，预期收益 = 无风险收益，风险溢价为 0。单个资产 Cov=0 并不推出风险中性；只有所有资产都如此（m 为常数）才对应风险中性。'
    : v.c < 0 ? `Cov(m, R̃) < 0：这项资产在“坏时期”（m 高）收益低，是糟糕的保险，投资者要求正的风险溢价 ${f(pr, 2)} pp（示意）。`
      : `Cov(m, R̃) > 0：这项资产在“坏时期”收益高，是对冲工具，投资者愿意接受低于无风险利率的预期收益，溢价 ${f(pr, 2)} pp（示意）。`;
  return {
    series: [{ id: 'line', label: '风险溢价 = −(1+R_f)·Cov(m, R̃)', pts, labelAt: 'start', labelDy: -10, info: { what: '给定无风险收益 R_f，资产的预期超额收益由它与随机折现因子 m 的协方差决定。', formula: 'E[R̃] − (1+R_f) = −(1+R_f)·Cov(m, R̃)', sign: 'Cov<0 → 溢价>0；Cov>0 → 溢价<0；Cov=0 → 该资产溢价=0（与 m 不相关；若所有资产都如此，m 为常数，即风险中性）。', assumption: '存在使 E[m R̃]=1 的 m（无套利下的标准结论）；R̃ = 1+收益率。', counter: '纵轴数字依赖对 m 的刻度，横轴取值为示意；真实的 m 来自 05.3 的消费者问题，本课不推导。' } }],
    marks: [{ id: 'cur', label: `溢价 ${f(pr, 2)} pp`, x: v.c, y: pr, dy: v.c < 0 ? 22 : -10, info: { what: '当前协方差对应的风险溢价（示意）。', formula: `−(1+${f(rf, 3)})×${f(v.c / 1000, 3)} = ${f(pr / 100, 4)}` } }],
    readouts: [{ label: '风险溢价（示意）', value: pr, unit: ' pp', digits: 2 }, { label: '预期收益 = R_f + 溢价', value: v.rf + pr, unit: '%', digits: 2 }],
    message: msg
  };
}

/* ---- 住房：用户成本 ---- */
const R_RENT = 24000; // 年租金，示意
function housingCompute(v) {
  const u = v.im + v.tax + v.dep - v.pie;
  const price = u > 0 ? R_RENT / (u / 100) : NaN;
  const wan = price / 10000;
  const YM = 120;
  const pts = [];
  for (let pe = -2; pe <= 6.0001; pe += 0.05) { const uu = v.im + v.tax + v.dep - pe; if (uu > 0.2) pts.push([pe, R_RENT / (uu / 100) / 10000]); }
  const marks = [], ro = [{ label: '用户成本 u = i_m + τ_p + δ − π^e_h', value: u, unit: '%', digits: 2, tone: u <= 0 ? 'bad' : u < 1 ? 'warn' : '' }];
  let msg;
  if (u <= 0) {
    ro.push({ label: '均衡房价 P_h = R/u', value: '无意义', tone: 'bad' });
    msg = `u = ${f(u, 2)}% ≤ 0：预期房价涨幅已经抵消（甚至超过）全部持有成本，“租买无差异”给不出正的有限价格。这说明在该参数下模型失效——持续的高涨幅预期本身不可能永远成立。`;
  } else {
    const d1 = -100 / (u + 1);
    ro.push({ label: '均衡房价 P_h = R/u', value: wan, unit: ' 万元', digits: 1, tone: u < 1 ? 'warn' : '' }, { label: '相对示意基准 40 万', value: (wan / 40 - 1) * 100, unit: '%', digits: 1 }, { label: 'u 上升 1 pp → P_h 变动', value: d1, unit: '%', digits: 1 });
    const out = wan > YM;
    marks.push({ id: 'cur', label: out ? `${f(wan, 0)} 万（超出图框）` : `π^e=${f(v.pie, 1)}% → ${f(wan, 1)} 万`, x: v.pie, y: Math.min(wan, YM), dy: out ? 18 : (v.pie < -1 ? 22 : -9), info: { what: '当前参数下租买无差异的房价（给定年租金 24,000 元，示意）。', formula: `P_h = 24,000 / ${f(u, 2)}% = ${f(price, 0)} 元` } });
    msg = u < 1 ? `u 只有 ${f(u, 2)}%，接近 0：均衡房价对 u 极度敏感，u 再上升 1 pp 房价就变动 ${f(d1, 1)}%。` : `P_h = 24,000 / ${f(u, 2)}% = ${f(price, 0)} 元（${f(wan, 1)} 万元）；预期涨幅再下降 1 pp，u 升至 ${f(u + 1, 2)}%，给定租金下房价变动 ${f(d1, 1)}%。`;
  }
  return {
    series: [{ id: 'ph', label: '均衡房价 P_h（万元）', pts, labelAt: 'start', labelDy: -10, info: { what: '给定年租金 R=24,000 元（示意）和其它成本，均衡房价随预期房价涨幅 π^e_h 的变化。', formula: 'P_h = R / u,  u = i_m(1−τ) + τ_p + δ − π^e_h', sign: 'π^e_h ↑ → u ↓ → P_h ↑；曲线越往右越陡。', assumption: '租买无差异、无交易成本、无信贷约束、忽略风险；本图未含所得税扣除（τ=0）。', counter: '供给限制的城市中租金 R 本身也会随之上升；预期涨幅不可观测，且可能与房价同向自我强化（见下节反馈）。' } }],
    marks, readouts: ro, message: msg
  };
}

/* ---- 托宾 q（示意：Π₁=7，K=100） ---- */
function qCompute(v) {
  const sp = v.r - v.g, V = 700 / sp, q = V / 100;
  const tone = q > 1 ? 'good' : q < 1 ? 'warn' : '';
  return {
    readouts: [{ label: '市值 V = Π₁/(r−g)（示意）', value: V, digits: 1 }, { label: '托宾 q = V / K', value: q, digits: 2, tone }],
    nodes: { r: { sub: `${f(v.r, 1)}%` }, g: { sub: `${f(v.g, 1)}%` }, V: { sub: `${f(V, 1)}` }, q: { sub: `${f(q, 2)}`, tone } },
    edges: { r2V: { width: 1.5 + Math.min(4, 10 / sp), label: `r−g=${f(sp, 1)}` }, V2q: { width: 1.5 + Math.min(4, q * 1.2) } },
    message: q > 1 ? `q = ${f(q, 2)} > 1：市值高于重置成本，在“投资率随 q−1 增加”的行为假设下，企业有动力净投资。` : q < 1 ? `q = ${f(q, 2)} < 1：市值低于重置成本，同一假设下净投资为负或受抑制；折现率每上升都会压低 q。` : 'q = 1.00：市值恰等于重置成本，该假设下净投资为 0。'
  };
}

/* ---- 随机游走小实验（本地伪随机，示意） ---- */
function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function walkSim(mu, sig, seed, n) {
  const rnd = mulberry(seed * 7919 + 13), path = [[0, 100]], inc = [];
  for (let t = 1; t <= n; t++) { const u1 = Math.max(rnd(), 1e-12), u2 = rnd(); const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2); const e = sig * z; inc.push(e); path.push([t, path[t - 1][1] + mu + e]); }
  const m = inc.reduce((a, b) => a + b, 0) / n; let c0 = 0, c1 = 0;
  for (let i = 0; i < n; i++) { c0 += (inc[i] - m) * (inc[i] - m); if (i > 0) c1 += (inc[i] - m) * (inc[i - 1] - m); }
  return { path, ac: c1 / c0 };
}
function walkCompute(v) {
  const N = 120, sim = walkSim(v.mu, v.sig, v.seed, N);
  const mean = [], up = [], dn = [];
  for (let k = 0; k <= N; k += 2) { const m = 100 + v.mu * k, sd = v.sig * Math.sqrt(k); mean.push([k, m]); up.push([k, m + sd]); dn.push([k, m - sd]); }
  const se = 1 / Math.sqrt(N), big = Math.abs(sim.ac) > 2 * se;
  return {
    series: [
      { id: 'band-up', label: '预期 +1σ√k', pts: up, dashed: true, color: 'var(--c3)', labelAt: 'end', labelDy: -8, info: { what: '预期路径加一倍标准差：σ√k 随预测期 k 按平方根扩张。', formula: 'E[P_k] + σ√k', assumption: '增量互不相关、方差相同（随机游走）。' } },
      { id: 'mean', label: '预期路径 100 + μk', pts: mean, color: 'var(--c2)', labelAt: 'end', labelDy: 30, info: { what: '给定今天的信息，未来每一期价格的预期值：只含漂移 μ，与过去涨跌无关。', formula: 'E[P_{t+k} | I_t] = P_t + kμ', assumption: 'EMH 的随机游走特例：E[ε|I]=0。', counter: '漂移 μ 是对风险的补偿，不是“可预测的涨幅”。' } },
      { id: 'band-dn', label: '预期 −1σ√k', pts: dn, dashed: true, color: 'var(--c3)', labelAt: 'end', labelDy: 18, info: { what: '预期路径减一倍标准差。', formula: 'E[P_k] − σ√k' } },
      { id: 'path', label: '一条模拟样本路径', pts: sim.path, color: 'var(--c0)', labelAt: 'start', labelDy: -26, info: { what: '用本地伪随机数生成的一条样本路径（模拟，示意），换“种子”得到另一条。', formula: 'P_{t+1} = P_t + μ + ε_{t+1}', assumption: 'ε 为正态、独立；仅用于直观，不代表任何真实序列。', counter: '真实日度收益有“波动聚集”（见案例 C），本模拟没有。' } }
    ],
    readouts: [{ label: '120 期后预期价格', value: 100 + v.mu * N, digits: 1 }, { label: '120 期后 ±1σ 带宽', value: v.sig * Math.sqrt(N), digits: 1 }, { label: '样本增量一阶自相关', value: sim.ac, digits: 3, note: `n=120 时白噪声标准误约 ${f(se, 2)}` }],
    message: big ? `这条样本的一阶自相关 ${f(sim.ac, 3)} 超过 2 倍标准误（${f(2 * se, 2)}）——但生成过程本身没有任何自相关，这只是抽样偶然（约 5% 的种子会如此）。` : `这条样本的一阶自相关 ${f(sim.ac, 3)}，与 0 无法区分（2 倍标准误 ${f(2 * se, 2)}）：过去涨跌对下一期没有预测力，但价格水平仍围绕预期路径随 √k 扩散。`
  };
}

/* ---- 真实数据（手稿 §6.5/§6.6/§6.8，脚本自算，访问日 2026-12-13） ---- */
// [年（小数）, 月, CAPE, 1/CAPE %, DFII10 月均 %, 差 pp]
const CASE_A = [[2003.0, '2003-01', 22.90, 4.37, 2.29, 2.07], [2007.75, '2007-10', 27.32, 3.66, 2.20, 1.46], [2009.167, '2009-03', 13.32, 7.51, 1.71, 5.80], [2013.0, '2013-01', 21.90, 4.57, -0.61, 5.17], [2019.917, '2019-12', 30.33, 3.30, 0.14, 3.15], [2020.917, '2020-12', 33.77, 2.96, -0.98, 3.94], [2021.917, '2021-12', 38.30, 2.61, -0.99, 3.60], [2022.917, '2022-12', 28.32, 3.53, 1.36, 2.17], [2023.917, '2023-12', 31.45, 3.18, 1.84, 1.34], [2024.667, '2024-09*', 35.23, 2.84, 1.62, 1.22]];
// [月份, CAPE, 其后 10 年年化实际总收益 %]
const CASE_B = [['1929-09', 32.56, -1.4], ['1966-01', 24.06, -1.8], ['1982-08', 6.64, 14.3], ['1999-12', 44.20, -3.2], ['2007-10', 27.32, 5.7], ['2009-03', 13.32, 14.3]];

Atlas.register({
  id: '05.2',
  gloss: {
    DDM: ['Dividend Discount Model', '贴现股利模型', '把股票价格写成全部未来预期股利的现值之和。'],
    EPDV: ['Expected Present Discounted Value', '期望现值', '未来预期现金流按折现率折回今天后的总和。'],
    ERP: ['Equity Risk Premium', '股权风险溢价', '股票预期收益减无风险利率；是预期量、不可直接观测；不是 02.4 中借款人付出的风险溢价 x。'],
    CAPE: ['Cyclically Adjusted Price-to-Earnings ratio', '周期调整市盈率', 'Shiller 口径：实际价格除以过去 10 年实际每股盈利的平均；其倒数 1/CAPE 为实际盈利收益率。'],
    TIPS: ['Treasury Inflation-Protected Securities', '通胀保值国债', '本金随 CPI 调整的美国国债；其收益率常用作实际无风险利率的近似。'],
    DFII10: ['FRED series: Market Yield on U.S. Treasury Securities at 10-Year Constant Maturity, Quoted on an Investment Basis, Inflation-Indexed', '10 年期 TIPS 固定期限收益率（FRED 代码）', '日频，单位 %，来源美联储 H.15；本课用月平均。'],
    EMH: ['Efficient Markets Hypothesis', '有效市场假说', '价格充分反映给定信息集内的可得信息，信息集内无法持续获得经济意义上的超额收益；需配合定价模型检验（联合假设）。'],
    SDF: ['Stochastic Discount Factor', '随机折现因子', '满足 P = E[m(P′+D′)] 的状态相关折现因子 m；本课只作定义，其消费基础在 05.3。'],
    ROE: ['Return on Equity', '股本回报率', '本课指边际再投资的回报率（设为常数），不是会计 ROE。'],
    MPC: ['Marginal Propensity to Consume (out of wealth)', '财富的边际消费倾向', '财富每增加 1 单位引起的消费增加量；本课只作定性讨论，不给数值。'],
    GS10: ['10-year US Treasury yield (Shiller file column)', '10 年期美国国债收益率（Shiller 数据列）', '名义收益率，月均。'],
    'S&P': ['Standard & Poor’s (S&P 500 index)', '标普（500 指数）', 'S&P 500：美国大型上市公司股价指数；Shiller 数据早期为重建序列，1957 年起对应 S&P 500（以 Shiller 文件说明为准，未核到一手原文）。'],
    SP500: ['FRED series: S&P 500', 'FRED 序列：标普 500 指数', '日频价格指数、不含股息，受版权保护；本页只使用其汇总统计，不画原始序列。'],
    CSUSHPINSA: ['FRED series: S&P Cotality Case-Shiller U.S. National Home Price Index (NSA)（FRED 当前标题；Cotality 原名 CoreLogic）', 'Case-Shiller 全美房价指数（未季调）', '月度，指数 2000-01=100。'],
    CUSR0000SEHA: ['FRED series: CPI Rent of Primary Residence (SA)', 'CPI 主要居所租金（季调）', '月度，指数 1982–84=100，来源 BLS；度量租赁住房租金，不是房主的估算租金。'],
    CPI: ['Consumer Price Index', '居民消费价格指数', '衡量城市居民购买一篮子商品与服务价格水平的指数。'],
    BLS: ['Bureau of Labor Statistics', '美国劳工统计局', '发布 CPI、就业等数据的美国政府机构。']
  },
  summary: '资产价格是未来现金流按折现率折回的期望现值。同一套折现公式解释股票、债券与房价对利率、增长预期和风险溢价的敏感性，也界定“泡沫”和“有效市场”这两个常被误用的词。',
  objectives: [
    '用戈登模型算出价格，并在整个滑块范围内判断 r>g 的域与 r−g 趋近 0 时的发散',
    '把折现率写成 r = r_f + ERP，并说清 ERP 与 02.4 的风险溢价 x 为什么不是同一个量',
    '区分恒等式（持有期收益、Campbell–Shiller）、均衡/行为假设（DDM、EMH、财富效应）与理论假设（理性泡沫）',
    '读懂 CAPE、TIPS 收益率与房价指数的真实数据，并说出口径、期间、重叠观测和 vintage 的局限',
    '解释股价如何经财富、托宾 q、融资成本影响总需求，并标明各渠道的证据强度'
  ],
  prerequisites: ['02.2', '02.4'],
  blanchard: '金融市场与预期（教材讲授的主题范围：期望现值、债券与股票定价、泡沫与波动、资产价格与支出；章节号未验证）',
  sections: [
    /* ============ 1 总览 ============ */
    { id: 'overview', title: '总览：一个价格，三个旋钮', lead: '股价 = 预期现金流 ÷ （折现率 − 增长率）。折现率又拆成无风险利率与风险溢价。点击方框跳到对应小节；用“图层”切换三个视角。',
      blocks: [
        { type: 'text', paragraphs: ['先看图。**核心层**是定价公式本身；**宏观联动层**画出价格如何回到支出和产出；**住房层**把同一个公式用于房价。方框上写了“理论假设”的，是不能当作已发生的事实的部分。'] },
        { type: 'diagram', title: '资产定价的系统图', question: '同一个股价（或房价），为什么会同时受政策利率、风险溢价、增长预期和泡沫“信念”影响，又怎样反过来影响宏观？',
          w: 760, h: 470, defaultLayer: 'core',
          layers: [{ id: 'core', label: '1 定价核心', hint: '点击方框或箭头查看含义。' }, { id: 'macro', label: '2 宏观联动', hint: '点击方框或箭头查看含义。' }, { id: 'house', label: '3 住房', hint: '点击方框或箭头查看含义。' }],
          nodes: [
            { id: 'i', x: 80, y: 60, w: 120, label: '政策利率 i', sub: '央行', kind: 'policy', layers: ['core', 'macro'], goto: 'discount', info: { what: '央行控制的短期名义利率（02.2）。意外变动经预期传到无风险利率 r_f。', counter: '已被预期到的加息早已反映在价格里；真正移动价格的是“意外”。' } },
            { id: 'rf', x: 290, y: 60, w: 130, label: '无风险利率 r_f', sub: '实际口径', kind: 'var', layers: ['core'], goto: 'discount', info: { what: '无违约、无通胀不确定的收益；实际口径常用 TIPS 收益率近似。', formula: 'r_f ≈ i − π^e（02.2 的费雪关系）', assumption: '期限结构由 05.1 讲；这里把 r_f 当作给定的一个常数，是简写：价格取决于预期未来短期利率的整条路径，不止当前利率（见“戈登”一节展开块）。' } },
            { id: 'erp', x: 450, y: 60, w: 150, label: '股权风险溢价 ERP', sub: '预期量，不可观测', kind: 'var', layers: ['core'], goto: 'discount', info: { what: '股票预期收益减去无风险利率；投资者承担股权风险要求的补偿。', formula: 'ERP = E[R_stock] − r_f', pitfall: 'ERP 不是 02.4 的 x。x 是借款人付给中介的融资利差；ERP 是股权投资者要求的补偿。危机时两者常同向上升，但那是经验共动，不是同一个量。' } },
            { id: 'r', x: 360, y: 165, w: 150, label: '折现率 r', sub: 'r = r_f + ERP', kind: 'var', layers: ['core'], goto: 'discount', info: { what: '持有该风险资产的投资者每期要求的预期收益率。', formula: 'r = r_f + ERP', assumption: '本课中的 r 是风险资产折现率，不是 02.x 里的实际利率 r（后者约等于这里的 r_f）。' } },
            { id: 'D', x: 90, y: 260, w: 140, label: '预期股利 D₁', sub: '现金流', kind: 'var', layers: ['core', 'macro'], goto: 'gordon', info: { what: '下一期预期每股股利（或利润的预期）。', counter: '回购也是向股东返还现金，纯看股利会低估现金流。' } },
            { id: 'g', x: 90, y: 360, w: 140, label: '增长率 g', sub: '永续常数', kind: 'var', layers: ['core'], goto: 'gordon', info: { what: '预期股利的长期永续增长率。', assumption: '须低于 r；也不能长期高于整体经济增长。', counter: 'g 是模型设定，无法与 r 分别从价格数据中识别。' } },
            { id: 'P', x: 450, y: 260, w: 140, label: '股价 P', sub: '预期现值', kind: 'outcome', layers: ['core', 'macro'], goto: 'gordon', info: { what: '预期现金流的现值：P = D₁/(r−g)。', formula: 'P = D₁ / (r − g)', assumption: '均衡/行为设定：价格 = 理性预期现值，且无泡沫（横截条件）。' } },
            { id: 'B', x: 650, y: 150, w: 140, label: '泡沫项 B', sub: '理论假设', kind: 'shock', layers: ['core'], goto: 'bubble', info: { what: '价格超出基本面价值的部分。理性泡沫要求 E[B′] = (1+r)B。', assumption: '理论假设，不是已被数据证实的事实；事前无法与“基本面上升”区分。', counter: '有限期资产不可能有这样的泡沫。' } },
            { id: 'news', x: 650, y: 360, w: 140, label: '新信息', sub: '“新闻”', kind: 'shock', layers: ['core'], goto: 'emh', info: { what: '关于 D、g、r 的新消息；EMH 下价格对它瞬时调整。', counter: '新闻本身不可预测，但价格水平仍由基本面锚定。' } },
            { id: 'cape', x: 270, y: 360, w: 150, label: '估值比 P/D、CAPE', sub: '恒等式', kind: 'var', layers: ['core'], goto: 'cs', info: { what: '价格与股利或长期盈利之比。', formula: 'D₁/P = r − g（戈登世界）', pitfall: '高估值不等于高估：低 r 或高 g 同样能支持高 P/D。' } },
            { id: 'exp', x: 650, y: 150, w: 140, label: '支出 C、I', sub: '财富、q、融资', kind: 'var', layers: ['macro'], goto: 'channels', info: { what: '股价通过财富效应、托宾 q、融资成本影响的消费和投资。', counter: '证据强度各异（定性判断，未逐篇核实文献）；见“股价→支出”一节。' } },
            { id: 'Y', x: 450, y: 410, w: 140, label: '产出 Y', sub: 'IS 曲线移动', kind: 'outcome', layers: ['macro'], goto: 'channels', info: { what: '总需求变动经乘数放大后的产出（02.1、02.3）。' } },
            { id: 'im', x: 90, y: 60, w: 140, label: '抵押贷款利率 i_m', kind: 'var', layers: ['house'], goto: 'housing', info: { what: '购房融资利率（含自有资金的机会成本）。', counter: '锁定效应使成交量先于价格反应。' } },
            { id: 'tax', x: 270, y: 60, w: 150, label: '房产税与折旧维修', sub: 'τ_p + δ', kind: 'var', layers: ['house'], goto: 'housing', info: { what: '持有住房每年的固定成本率（占房价比例）。' } },
            { id: 'pie', x: 450, y: 60, w: 190, label: '预期房价涨幅 π^e_h', sub: '外推性预期', kind: 'var', layers: ['house'], goto: 'housing', info: { what: '自有者预期的每年房价涨幅，在用户成本里相当于“增长项”。', assumption: '不可观测；若预期是外推近期涨幅，则会自我强化。' } },
            { id: 'u', x: 270, y: 170, w: 150, label: '用户成本 u', sub: '占房价比例', kind: 'var', layers: ['house'], goto: 'housing', info: { what: '拥有一单位住房一年的全部成本率。', formula: 'u = i_m(1−τ) + τ_p + δ − π^e_h' } },
            { id: 'R', x: 90, y: 270, w: 140, label: '年租金 R', sub: '居住服务', kind: 'var', layers: ['house'], goto: 'housing', info: { what: '租房者为同样居住服务支付的年租金。', counter: 'CPI 租金测的是租赁住房，不是房主的估算租金。' } },
            { id: 'Ph', x: 450, y: 270, w: 140, label: '房价 P_h', sub: '= R / u', kind: 'outcome', layers: ['house'], goto: 'housing', info: { what: '租买无差异下的均衡房价。', formula: 'P_h = R / u' } },
            { id: 'cred', x: 650, y: 150, w: 140, label: '抵押品与信贷', kind: 'var', layers: ['house'], goto: 'housing', info: { what: '房价上升抬高抵押品价值、放宽信贷，需求再上升。', assumption: '杠杆、贷款标准决定强度（02.5）。' } },
            { id: 'fin', x: 640, y: 380, w: 190, label: '金融中介资产负债表', sub: '02.5', kind: 'stock', layers: ['house'], goto: 'housing', info: { what: '房价下跌侵蚀银行资产与资本，触发去杠杆（机制在 02.5 讲）。' } }
          ],
          edges: [
            { id: 'i2rf', from: 'i', to: 'rf', kind: 'policy', label: '意外加息', layers: ['core'], info: { what: '意外的政策利率上升推高无风险利率。', sign: '正', horizon: '即时', assumption: '通胀预期不变。', counter: '已预期到的加息不引起价格变动。' } },
            { id: 'rf2r', from: 'rf', to: 'r', kind: 'identity', label: '+', layers: ['core'], info: { what: '折现率的第一个组成部分。', formula: 'r = r_f + ERP（定义）', sign: '+1 对 1', counter: '分解是定义，不是因果：经济内容在于 r_f 和 ERP 由什么决定。' } },
            { id: 'erp2r', from: 'erp', to: 'r', kind: 'identity', label: '+', layers: ['core'], info: { what: '折现率的第二个组成部分。', formula: 'r = r_f + ERP（定义）', sign: '+1 对 1', counter: 'ERP 不可观测，从价格推出时有“循环”风险。' } },
            { id: 'r2P', from: 'r', to: 'P', kind: 'causal', label: '−', layers: ['core'], info: { what: '折现率上升使同一现金流的现值下降。', formula: '∂lnP/∂r = −1/(r−g)', sign: '负', horizon: '即时（价格）', assumption: 'D₁、g 不变。', counter: '若利率上升是因为增长预期上升（g↑），P 可以不降。' } },
            { id: 'D2P', from: 'D', to: 'P', kind: 'causal', label: '+', layers: ['core'], info: { what: '预期现金流上升使价格上升。', sign: '正', horizon: '即时', assumption: 'r 不变；是“预期”而非已实现的股利。', counter: '好消息若已被预期，价格不动。' } },
            { id: 'g2P', from: 'g', to: 'P', kind: 'causal', label: '+（r−g 小则更强）', layers: ['core'], via: [[90, 440], [450, 440]], labelAt: 0.5, info: { what: '增长预期上升使价格上升，且 r−g 越小越敏感。', formula: '∂lnP/∂g = +1/(r−g)', sign: '正', assumption: 'r>g。', counter: 'g 趋近 r 时 P→∞，是模型失效边界。' } },
            { id: 'B2P', from: 'B', to: 'P', kind: 'causal', label: '+（理论）', layers: ['core'], info: { what: '若存在理性泡沫，价格 = 基本面价值 + B。', formula: 'P = P* + B', assumption: '理论假设：B 以 (1+r) 的预期速度增长。', counter: '数据中无法单独识别 B，高估值也可能是低 r 或高 g。' } },
            { id: 'news2P', from: 'news', to: 'P', kind: 'causal', label: '瞬时调整', layers: ['core'], info: { what: '新信息使价格跳到新的预期现值。', sign: '方向取决于新闻', horizon: '日内到月', assumption: 'EMH：竞争、低交易成本。', counter: '过度波动与套利限制是对 EMH 的实质性质疑。' } },
            { id: 'P2cape', from: 'P', to: 'cape', kind: 'identity', label: '÷ 股利或盈利均值', layers: ['core'], info: { what: '估值比是价格除以股利或长期平均盈利的数学运算。', formula: 'CAPE = 实际价格 / 过去 10 年实际盈利均值', counter: '会计准则变化、回购、利润率长期变动都会影响 CAPE，它不是择时工具。' } },
            { id: 'P2exp', from: 'P', to: 'exp', kind: 'causal', label: '财富、q、融资', layers: ['macro'], info: { what: '股价通过多条渠道影响支出。', sign: '正', horizon: '数季至年', assumption: '价格变化被视为持久。', counter: '总体证据偏弱；暂时性涨跌几乎不改变消费。' } },
            { id: 'exp2Y', from: 'exp', to: 'Y', kind: 'real', label: '乘数', layers: ['macro'], info: { what: '支出变动经乘数放大为产出变动。', sign: '正', assumption: '价格不变、有闲置产能（02.1）。', counter: '央行反应会部分或全部抵消。' } },
            { id: 'Y2D', from: 'Y', to: 'D', kind: 'feedback', label: '利润预期', layers: ['macro'], info: { what: '产出下降使利润和股利预期下降，反过来压低股价。', sign: '正', horizon: '数季', assumption: '利润顺周期。', counter: '股价是领先还是滞后经济，本课未核实其统计强度。' } },
            { id: 'D2Pm', from: 'D', to: 'P', kind: 'causal', label: '+', layers: ['macro'], info: { what: '预期股利下降，价格下降（同核心层 D→P）。', sign: '正', horizon: '即时', counter: '若同时 r 下降则可抵消。' } },
            { id: 'i2Pm', from: 'i', to: 'P', kind: 'policy', label: '降息切断回路', layers: ['macro'], info: { what: '货币政策反应：降低 i 使 r_f 下降，抬高价格，切断“价格↓→支出↓→利润↓→价格↓”的循环。', sign: '负（i↑ → P↓）', horizon: '即时', assumption: '央行有空间、传导正常。', counter: '零利率下限处这一渠道受限（07.3）。' } },
            { id: 'im2u', from: 'im', to: 'u', kind: 'causal', label: '+', layers: ['house'], info: { what: '按揭利率越高，持有成本越高。', sign: '正', horizon: '数月', assumption: '自有资金机会成本随之上升。', counter: '固定利率与锁定效应使存量房主不受影响。' } },
            { id: 'tax2u', from: 'tax', to: 'u', kind: 'causal', label: '+', layers: ['house'], info: { what: '税与折旧维修提高持有成本。', sign: '正', assumption: '占房价比例固定。' } },
            { id: 'pie2u', from: 'pie', to: 'u', kind: 'causal', label: '−', layers: ['house'], info: { what: '预期涨幅是持有的收益，从成本里扣除。', formula: 'u = … − π^e_h', sign: '负', counter: '预期不可观测，且常外推近期涨幅。' } },
            { id: 'u2Ph', from: 'u', to: 'Ph', kind: 'causal', label: '−（P_h=R/u）', layers: ['house'], info: { what: '给定租金，用户成本越低，租买无差异的房价越高。', formula: 'P_h = R / u', sign: '负', horizon: '数月至年', assumption: '无交易成本、无信贷约束。', counter: '供给受限的城市对利率不敏感。' } },
            { id: 'R2Ph', from: 'R', to: 'Ph', kind: 'causal', label: '+', layers: ['house'], info: { what: '租金越高，买房的收益（省下的租金）越高。', sign: '正', counter: '租金与价格之比的相对变化不能直接判泡沫。' } },
            { id: 'Ph2pie', from: 'Ph', to: 'pie', kind: 'feedback', label: '外推', layers: ['house'], info: { what: '房价上涨使人们预期继续上涨，进一步压低 u。', sign: '正反馈', horizon: '数月至数年', assumption: '外推性预期、供给弹性低。', counter: '供给大量增加或预期不再外推时回路中断。' } },
            { id: 'Ph2cred', from: 'Ph', to: 'cred', kind: 'feedback', label: '抵押品↑', layers: ['house'], bend: 20, info: { what: '房价上升抬高抵押品价值。', sign: '正', assumption: '贷款按抵押品放贷。' } },
            { id: 'cred2Ph', from: 'cred', to: 'Ph', kind: 'feedback', label: '需求↑', layers: ['house'], bend: 20, info: { what: '信贷放宽使购房需求上升。', sign: '正', counter: '若信贷标准收紧，方向反转。' } },
            { id: 'Ph2fin', from: 'Ph', to: 'fin', kind: 'feedback', label: '房价↓ → 资产↓', layers: ['house'], info: { what: '房价下跌侵蚀银行资产，诱发去杠杆与抛售。', sign: '负', horizon: '数季至数年', assumption: '杠杆高、违约上升。', counter: '细节与反例在 02.5。' } }
          ],
          caption: '示意图：边的符号均为在“其它条件不变”下的方向。理论假设（泡沫）与恒等式（折现率分解、估值比）已分别标出。'
        },
        { type: 'table', title: '本课所有关系分四类', head: ['类别', '例子', '性质'], rows: [['恒等式（核算）', '持有期收益 1+R ≡ (P′+D′)/P；Campbell–Shiller 近似恒等式；r = r_f + ERP 的定义', '永远成立（后者是定义），不含行为假设'], ['均衡 / 行为假设', 'DDM：价格 = 理性预期现值；戈登公式；无套利下的 SDF；EMH；财富效应；q 投资函数', '需要前提，可被证伪'], ['理论假设', '理性泡沫 E[B′]=(1+r)B', '说明泡沫“可能存在”，不说明已发生'], ['经验证据', 'CAPE 与其后收益、1/CAPE−TIPS、日度自相关、Case-Shiller', '有来源、期间、口径与局限']] },
        jump('相关课：', ['02.2', '02.4', '05.1', '05.3', '05.4'])
      ] },

    /* ============ 2 戈登 ============ */
    { id: 'gordon', title: '现值与戈登增长模型', lead: '资产价格 = 未来现金流按折现率折回今天的期望现值。若股利以常数 g 永续增长，价格有闭式解 P = D₁/(r−g)，条件是 r>g。',
      blocks: [
        { type: 'chart', title: '价格随折现率变化：r−g 越小，曲线越陡', question: '把 r_f、ERP 或 g 拨动 1 个百分点，价格变多少？r ≤ g 时会发生什么？', w: 720, h: 420,
          x: { min: 0, max: 14, label: '折现率 r = r_f + ERP（%）', digits: 0, ticks: 7 }, y: { min: 0, max: Y_MAX, label: '价格 P（示意单位）', digits: 0, ticks: 6 },
          controls: [
            { id: 'D', label: '下一期股利 D₁（示意）', min: 0.5, max: 6, step: 0.5, value: 3, digits: 1 },
            { id: 'rf', label: '无风险实际利率 r_f', min: 0, max: 6, step: 0.25, value: 2, unit: '%', digits: 2 },
            { id: 'erp', label: '股权风险溢价 ERP', min: 1, max: 8, step: 0.25, value: 6, unit: '%', digits: 2 },
            { id: 'g', label: '股利永续增长率 g', min: 0, max: 7, step: 0.25, value: 3, unit: '%', digits: 2 }
          ],
          compute: gordonCompute,
          caption: '示意数字，非估计。基准：D₁=3、r_f=2%、ERP=6%、g=3% → r=8%，P=60。实线为当前参数，虚线为基准。ERP 是股权风险溢价，与 02.4 的借款人风险溢价 x 不同。实际口径：r_f、g 都按实际（扣除通胀）计，名义口径同乘通胀因子后价格不变（见下方折叠块）。' },
        { type: 'equation', kind: 'equilibrium', title: '戈登增长模型（模型结果，需 r>g）', lines: ['P = D₁ / (r − g)', 'D₁/P = r − g', 'E[R] = D₁/P + g = r'],
          symbols: [{ sym: 'P', meaning: '今天的价格', unit: '货币/股' }, { sym: 'D₁', meaning: '下一期预期股利', unit: '货币/股/期' }, { sym: 'r', meaning: '折现率（要求的预期收益率）', unit: '每期，小数' }, { sym: 'g', meaning: '股利永续增长率', unit: '每期，小数' }],
          note: '种类：均衡 + 行为（价格 = 理性预期现值）。第二行：股息率 = 折现率 − 增长率。第三行：预期收益 = 股息率 + 资本利得率（稳态下价格也以 g 增长）。' },
        { type: 'derivation', title: '从“预期收益 = r”推出戈登公式', assumptions: ['定价条件（均衡/行为设定）：E_t[1+R_{t+1}] = 1+r，r 常数', '横截条件：lim E_t[P_{t+J}]/(1+r)^J = 0（即无泡沫）', '股利预期以 g 增长：E_t[D_{t+j}] = D₁(1+g)^{j−1}；r>g'],
          steps: [
            { expr: 'P_t = E_t[D_{t+1} + P_{t+1}] / (1+r)', why: '定价条件：1+r = (P′+D′)/P 的预期' },
            { expr: 'P_t = Σ_{j=1..J} E_t[D_{t+j}]/(1+r)^j + E_t[P_{t+J}]/(1+r)^J', why: '向前迭代，用迭代期望法则 E_t E_{t+1} = E_t' },
            { expr: 'P_t = Σ_{j=1..∞} E_t[D_{t+j}]/(1+r)^j', why: '令 J→∞，横截条件使最后一项为 0：基本面价值（DDM）' },
            { expr: 'P_t = [D₁/(1+r)] · Σ_{k=0..∞} q^k,  q = (1+g)/(1+r)', why: '代入增长假设并提出公因子' },
            { expr: 'Σ q^k = 1/(1−q) = (1+r)/(r−g)',  why: '几何级数收敛 ⇔ q<1 ⇔ r>g；否则发散' },
            { expr: 'P_t = D₁ / (r − g)', why: '代回得结果' }
          ], result: '若 r ≤ g，级数不收敛：公式不适用。g 为永续增长，不能长期超过整体经济增长（比较论证，非定理）。' },
        { type: 'callout', tone: 'counter', title: '反例：利率上升，股价未必下跌', paragraphs: ['∂P/∂r<0 是在 D₁、g、ERP 不变时成立的比较静态。下表的“同时上升”一行：r_f 上升 1 pp，但增长预期也上升 1 pp，r−g 没变，价格不变。反过来，紧缩若同时推高 ERP，降幅更大。', '2022 年的真实数据（见“真实数据”一节）显示价格降幅小于单因素预测——这不能说明模型错了，而是同期 g、ERP、盈利也在变。'] },
        { type: 'table', title: '比较静态（示意，基准 D₁=3, r=8%, g=3% → P=60）', head: ['情景', 'r', 'g', 'r−g', 'P', '相对 60'], rows: [['基准', '8%', '3%', '5%', '60', '0%'], ['r_f 或 ERP 上升 1 pp', '9%', '3%', '6%', '50', '−16.7%'], ['g 下降 1 pp', '8%', '2%', '6%', '50', '−16.7%'], ['r 下降 1 pp', '7%', '3%', '4%', '75', '+25.0%'], ['r_f 与 g 同时上升 1 pp', '9%', '4%', '5%', '60', '0%'], ['r_f 与 ERP 各上升 1 pp', '10%', '3%', '7%', '42.9', '−28.6%']] },
        { type: 'details', summary: '展开：名义与实际口径、两阶段增长、盈利—留存—增长（ROE）、利率路径', blocks: [
          { type: 'text', paragraphs: ['**常数 r 是简写：价格取决于预期未来短期利率的整条路径。** 把折现因子 (1+r)^j 换成各期利率的连乘 (1+r₁)(1+r₂)…(1+r_j)，现值才是一般形式。因此股价、房价、长期债券价格对“今天的政策利率”只反应其对预期路径的改变：已被预期的加息不再引起价格变动，对长期资产而言，预期路径的长端比当期短端更重要（期限结构见 05.1）。'] },
          { type: 'table', title: '利率路径 vs 常数利率（示意）：第 5 年末一笔 100 的现值', head: ['折现假设', '各年短期利率', '现值'], rows: [['只看当前利率、假设永远不变', '2%, 2%, 2%, 2%, 2%', '100/1.02⁵ = 90.57'], ['预期逐年上升', '2%, 3%, 4%, 5%, 6%', '100/(1.02×1.03×1.04×1.05×1.06) = 82.23'], ['差异', '当前利率相同，均为 2%', '−9.2%']], note: '示意数字，非预测。两行今天的利率一样，价格差来自预期的未来利率。' },
          { type: 'text', paragraphs: ['**名义 vs 实际（恒等式，口径一致时）**：若名义折现率与名义增长率都含同一通胀 π，即 (1+r^n)=(1+r)(1+π)，(1+g^n)=(1+g)(1+π)，名义 D₁ 也含 (1+π)，则 P = D₁(1+π)/[(1+r)(1+π)−(1+g)(1+π)] = D₁/(r−g)。价格水平不依赖通胀。若企业无法转嫁通胀（g^n 不随之上升），则通胀会压低价格——这是假设，不是定理。'] },
          { type: 'table', title: '两阶段增长（示意）：D₁=2；前 3 年股利增长 10%，之后永续 3%；r=8%', head: ['项目', '数值'], rows: [['前 3 年股利', '2.00, 2.20, 2.42'], ['前 3 年现值', '1.852 + 1.886 + 1.921 = 5.659'], ['第 3 年末终值 P₃ = D₄/(r−g)', '2.4926/0.05 = 49.852'], ['终值折回今天', '49.852/1.08³ = 39.574'], ['P₀', '45.233'], ['对照：单阶段 D₁=2, g=3%', '2/0.05 = 40'], ['终值占总价值', '87.5%']], note: '大部分价值来自远期假设，这是估值对 r、g 极敏感的另一面。' },
          { type: 'equation', kind: 'behavior', title: '再投资与增长', lines: ['g = b · ROE,  D₁ = (1−b)E₁', 'P = (1−b)E₁ / (r − b·ROE)'], symbols: [{ sym: 'b', meaning: '留存率', unit: '小数' }, { sym: 'E₁', meaning: '下一期每股盈利', unit: '货币/股' }, { sym: 'ROE', meaning: '新增再投资的回报率（常数）', unit: '每期' }], note: '∂P/∂b 的符号 = 符号(ROE − r)：只有 ROE>r 时多留存才创造价值；ROE=r 时 P=E₁/r，与 b 无关。示意：E₁=10, b=0.4, ROE=12%, r=8% → g=4.8%，P=187.5，P/E₁=18.75；ROE=8% 时 P=125。' }
        ] },
        jump('相关课：', ['02.2', '05.1'])
      ] },

    /* ============ 3 折现率、随机折现因子、无套利 ============ */
    { id: 'discount', title: '折现率拆成什么：r_f、ERP 与随机折现因子', lead: '折现率 r = 无风险利率 + 股权风险溢价。前者由政策与期限结构决定，后者由“资产收益与坏时期的协方差”决定——这就是无套利下的随机折现因子形式。',
      blocks: [
        { type: 'chart', title: '风险溢价由协方差决定', question: '一项资产在“坏时期”收益低（与折现因子 m 的协方差为负），它的预期收益应当比无风险利率高还是低？', w: 720, h: 380,
          x: { min: -50, max: 50, label: 'Cov(m, R̃)（×10⁻³，示意）', digits: 0, ticks: 5 }, y: { min: -6, max: 6, label: '预期超额收益（pp，示意）', digits: 0, ticks: 6 },
          controls: [{ id: 'rf', label: '无风险利率 R_f', min: 0, max: 6, step: 0.5, value: 2, unit: '%', digits: 1 }, { id: 'c', label: '协方差 Cov(m, R̃) ×10⁻³', min: -50, max: 50, step: 5, value: -25, digits: 0 }],
          compute: noarbCompute,
          caption: '示意数字，非实证。本图只展示风险溢价公式的符号结构；m 的来源（消费者的边际效用）在 05.3。预期收益均等只在风险中性（m 为常数）这个特例下才成立。' },
        { type: 'equation', kind: 'definition', title: '折现率分解（定义式）', lines: ['r = r_f + ERP', 'ERP = E[R_stock] − r_f'], symbols: [{ sym: 'r_f', meaning: '无风险实际利率（常用 TIPS 收益率近似）', unit: '每期' }, { sym: 'ERP', meaning: '股权风险溢价（预期量）', unit: '每期' }], note: '这是定义，不是因果：经济内容在于 r_f 与 ERP 各自由什么决定。历史平均超额收益只是对 ERP 的估计，不是恒等式。' },
        { type: 'equation', kind: 'equilibrium', title: '随机折现因子与风险溢价', lines: ['1 = E_t[ m_{t+1} · (1 + R_{t+1}) ]', '1 + R_f = 1 / E_t[m]', 'E[R̃] − (1+R_f) = −(1+R_f)·Cov(m, R̃)'],
          symbols: [{ sym: 'm', meaning: '随机折现因子（状态相关；坏时期取值高）', unit: '无量纲' }, { sym: 'R̃', meaning: '总收益率 1+R', unit: '无量纲' }, { sym: 'R_f', meaning: '无风险净收益率', unit: '每期' }],
          note: '第一行是均衡（无套利下存在正的 m）；后两行是由它推出的恒等变形。本课只把 m 当定义，其消费基础 m = βu′(c′)/u′(c) 在 05.3。风险中性是 m 为常数的特例。' },
        { type: 'derivation', title: '从 E[mR̃]=1 推出风险溢价公式', assumptions: ['存在 m>0 使得对每个资产 E[m·R̃]=1（无套利的标准结论，本课未证明）', '无风险资产的收益 R_f 确定'],
          steps: [
            { expr: '对无风险资产：E[m](1+R_f) = 1', why: '收益确定，可提出期望' },
            { expr: 'E[mR̃] = E[m]E[R̃] + Cov(m, R̃) = 1', why: '协方差定义' },
            { expr: 'E[R̃] = (1 − Cov(m, R̃)) / E[m] = (1+R_f)(1 − Cov(m, R̃))', why: '代入第一行' },
            { expr: 'E[R̃] − (1+R_f) = −(1+R_f)·Cov(m, R̃)', why: '移项' }
          ], result: 'Cov<0（坏时期收益低）→ 要求正溢价；Cov>0（对冲）→ 溢价可为负；Cov=0 → 该资产预期收益 = R_f；若所有资产都如此（m 为常数），即风险中性下的“预期收益均等”。' },
        { type: 'callout', tone: 'note', title: '本页不给 ERP 的测得值', paragraphs: ['戈登图滑块里默认 ERP=6%（r_f=2%、g=3%）是为了算出整数价格 60 的示意值，不是对美国股权风险溢价的估计，也不是经验事实。ERP 是预期量、不可直接观测；案例 A 的“1/CAPE − DFII10”只是粗略代理，且随时间大幅变动。'] },
        { type: 'callout', tone: 'pitfall', title: '无套利 ≠ 预期收益均等；ERP ≠ 02.4 的 x', paragraphs: ['无套利只保证存在正的 m；各资产预期收益不必相等，差异由协方差决定。预期收益均等是更强的风险中性假设。', 'ERP 是股权投资者要求的补偿（预期量，不可观测）；02.4 的 x 是借款人付给中介的融资利差。危机时二者常同向上升，只是经验共动。另有一个开放争论：用消费基础的 m 与合理的风险厌恶，很难解释观察到的大幅历史股权溢价（“股权溢价之谜”，Mehra–Prescott 1985，书目已核实、未读全文），本页只作模型局限提及。'] },
        jump('相关课：', ['02.4', '05.3'])
      ] },

    /* ============ 4 Campbell–Shiller ============ */
    { id: 'cs', title: '高估值意味着什么：Campbell–Shiller 恒等式', lead: '高价格/股利比，要么来自未来股利增长高，要么来自未来预期收益低；否则价格以后必须下跌。这是近似恒等式加无泡沫条件，它不告诉你哪个原因占主导。',
      blocks: [
        { type: 'diagram', title: '高估值的三种“解释”与识别问题', question: '看到一个很高的 P/D（或 CAPE），数据本身能判定它是“泡沫”吗？', w: 720, h: 380,
          nodes: [
            { id: 'gd', x: 120, y: 80, w: 190, label: '未来股利增长高', sub: '高 g', kind: 'var', info: { what: '预期股利以更快速度增长。', formula: 'Δd 项为正', assumption: '增长预期被理性接受。', counter: '预期可能被后来的现实否定。' } },
            { id: 'rl', x: 120, y: 200, w: 190, label: '未来预期收益低', sub: '低 r（低 r_f 或低 ERP）', kind: 'var', info: { what: '折现率低，同一现金流的现值更高。', formula: '−r 项为正', counter: '低 r 既可能是低无风险利率，也可能是风险偏好改变。' } },
            { id: 'bb', x: 120, y: 320, w: 190, label: '泡沫项 B ≠ 0', sub: '无泡沫条件被违反（理论假设）', kind: 'shock', info: { what: '价格含 B≠0 的部分，横截条件不成立。', assumption: '理论假设（理性泡沫，行为解释同为假设）。', counter: '事前无法与前两者区分。' } },
            { id: 'pd', x: 400, y: 200, w: 160, label: '高 P/D 或 CAPE', sub: '观察到的数据', kind: 'outcome', info: { what: '观察到的估值水平。', formula: 'p − d = k/(1−ρ) + E Σ ρ^j(Δd − r)', assumption: '对数线性近似；年度频率下 ρ=1/(1+D/P)：D/P 约 3–5% 时 ρ≈0.95–0.97。' } },
            { id: 'id', x: 620, y: 200, w: 150, label: '识别问题', sub: 'P 与 D 数据不能裁决', kind: 'var', info: { what: '三种解释都与价格和股利数据兼容，需要关于 r、g 的独立信息（利率、调查预期）。', counter: '高 CAPE 后收益低，同样兼容“时变 r”。' } }
          ],
          edges: [
            { id: 'gd2pd', from: 'gd', to: 'pd', kind: 'identity', label: '+', info: { what: '未来股利增长越高，同样的价格对应的 P/D 越高。', formula: '+ΣρʲΔd', sign: '正', assumption: '无泡沫条件。' } },
            { id: 'rl2pd', from: 'rl', to: 'pd', kind: 'identity', label: '−r', info: { what: '未来预期收益越低，P/D 越高。', formula: '−Σρʲ r', sign: '负（r↓ → P/D↑）', assumption: '无泡沫条件。' } },
            { id: 'bb2pd', from: 'bb', to: 'pd', kind: 'causal', label: '+（理论）', info: { what: '若无泡沫条件被违反，P/D 可以脱离前两项。', sign: '正', assumption: '理论假设。', counter: '不是数据中已被识别的事实。' } },
            { id: 'pd2id', from: 'pd', to: 'id', kind: 'identity', label: '无法分辨', info: { what: '恒等式只约束三者之和，不告诉你哪个占主导。', counter: '需要关于 r 或 g 的独立信息。' } }
          ], caption: '恒等式 + 无泡沫条件；“泡沫”一支是理论假设。' },
        { type: 'equation', kind: 'identity', title: 'Campbell–Shiller 对数线性恒等式（近似）', lines: ['r_{t+1} ≈ k + ρ p_{t+1} + (1−ρ) d_{t+1} − p_t', 'p_t − d_t = k/(1−ρ) + E_t Σ_{j≥0} ρ^j [ Δd_{t+1+j} − r_{t+1+j} ]'],
          symbols: [{ sym: 'p, d', meaning: '对数价格、对数股利', unit: 'ln' }, { sym: 'r_{t+1}', meaning: '对数持有期收益', unit: 'ln(1+R)' }, { sym: 'ρ', meaning: '1/(1+D/P)，均值处', unit: '≈0.95–0.97（年度，D/P 3–5%）' }, { sym: 'k', meaning: '线性化常数', unit: '' }],
          note: '种类：近似恒等式（事后）+ 无泡沫条件 lim ρ^J(p−d)_{t+J} = 0。它说明“高 P/D 必由高未来股利增长或低未来收益解释”，不是行为方程。书目：动态戈登的对数线性式与 ρ、k 见 Campbell & Shiller (1988), Review of Financial Studies 1(3), 195–228（Crossref 核对书目，未读全文）；其盈利与长期平均盈利的讨论见 NBER WP 2511 / Journal of Finance 43(3)。' },
        { type: 'callout', tone: 'identity', paragraphs: ['这是核算式，不是因果。从它推不出“低利率导致泡沫”，也推不出“高 CAPE 就是泡沫”：低 r 可以合理地推高 P/E。理性泡沫理论只证明泡沫“可能”存在（下节）。'] },
        jump('相关课：', ['05.1', '05.3'])
      ] },

    /* ============ 5 泡沫 ============ */
    { id: 'bubble', title: '理性泡沫：理论假设，不是已被证实的事实', lead: '若价格 = 基本面价值 + 泡沫项 B，且 B 的预期增速恰为 r，那么投资者持有泡沫资产也是“理性”的。它说明偏离在数学上可行，不说明历史上发生过。',
      blocks: [
        { type: 'chart', title: '破裂概率越高，未破裂时涨得越快（纵轴为对数刻度）', question: '为什么泡沫的期望仍以 r 增长，但“还没破裂”的那条路径要涨得更快？', w: 720, h: 400,
          x: { min: 0, max: 20, label: '时间 t（期）', digits: 0, ticks: 5 }, y: { min: 0, max: 5, label: '泡沫项 B（对数刻度）', digits: 0, ticks: 5, fmt: v => { const x = Math.pow(10, v); return x >= 1000 ? (x / 1000) + 'k' : String(Math.round(x)); } },
          controls: [{ id: 'B0', label: '初始泡沫 B₀（示意）', min: 1, max: 30, step: 1, value: 10, digits: 0 }, { id: 'r', label: '折现率 r', min: 1, max: 10, step: 1, value: 5, unit: '%', digits: 0 }, { id: 'p', label: '每期破裂概率 p_burst', min: 0, max: 30, step: 1, value: 10, unit: '%', digits: 0 }],
          compute: bubbleCompute,
          caption: '示意模型，非实证。基本面价值设为 P*=100 仅用于计算“泡沫占价格比重”。概率记为 p_burst，以免与通胀 π 混淆；超出纵轴上限的部分被截断，数值见读数。' },
        { type: 'derivation', title: '为什么泡沫项必须满足 E[B′] = (1+r)B', assumptions: ['定价条件：P_t = E_t[D_{t+1}+P_{t+1}]/(1+r)', '基本面解 P* 满足同一条件（但不要求横截条件之外的任何东西）', '理论假设：价格含泡沫项，P = P* + B'],
          steps: [
            { expr: 'P_t = E_t[D_{t+1} + P_{t+1}]/(1+r)', why: '实际价格满足定价条件' },
            { expr: 'P*_t = E_t[D_{t+1} + P*_{t+1}]/(1+r)', why: '基本面价值满足同一条件' },
            { expr: 'B_t = P_t − P*_t = E_t[B_{t+1}]/(1+r)', why: '两式相减，D 项抵消' },
            { expr: 'E_t[B_{t+1}] = (1+r) B_t', why: '整理：泡沫项预期以 r 增长' },
            { expr: '存续时 B_{t+1} = (1+r)B_t / (1−p_burst)', why: '若以概率 p_burst 变为 0，要让预期仍为 (1+r)B_t，存续时必须涨更快（本课按标准设定自行推出，非原文转录）' }
          ], result: '数值检验：B₀=10, r=5%, p_burst=10% → 存续时每期 ×1.1667；E[B₁] = 0.9×(10×1.1667) + 0.1×0 = 10.5 = (1+r)B₀。' },
        { type: 'callout', tone: 'counter', title: '限制与反例', paragraphs: ['(i) B 以 r 增长，若 r 高于经济增长率，泡沫相对经济规模会无限扩大，理论上受限（Tirole 1985，重叠世代分析，书目已核实，条件细节未读）；(ii) 有限期、有明确终值的资产不可能有此泡沫（反向归纳）；(iii) 负泡沫通常被“免费处置”排除；(iv) 经验上，高估值也可由低 r、高 g 解释，事前无法识别。', '泡沫理论是理论假设，不是数据结论；行为金融的非理性解释同样是假设。'] },
        jump('相关课：', ['05.4'])
      ] },

    /* ============ 6 真实数据 ============ */
    { id: 'data', title: '真实数据：1/CAPE 与 TIPS 收益率、CAPE 与其后的收益', lead: '案例 A 用真实数据展示“低实际利率与高估值并存”；案例 B 展示起点估值与其后十年收益的关系，同时给出重叠观测的统计警告。',
      blocks: [
        { type: 'chart', title: '案例 A：1/CAPE 与 10 年期 TIPS 实际收益率（选取的 10 个月份）', question: '2013–2021 年实际利率为负或近零、CAPE 抬升时，1/CAPE 与 TIPS 收益率之差怎样变化？2022 年它又怎样压缩？', w: 720, h: 420,
          x: { min: 2002, max: 2026, label: '年份（选取月份，仅 10 个选取月份，线段不代表中间走势）', digits: 0, ticks: 6 }, y: { min: -2, max: 8, label: '%（实际）/ 百分点', digits: 0, ticks: 5 },
          series: [
            { id: 'ey', label: '1/CAPE（实际盈利收益率）', pts: CASE_A.map(r => [r[0], r[3]]), color: 'var(--c0)', labelAt: 'start', labelDy: -10, info: { what: '1/CAPE：实际价格除以过去 10 年实际盈利均值的倒数，单位 %/年。', formula: '1/CAPE', assumption: 'Shiller 口径；价格为月均（唯一例外：2024-09 行为 9 月 4 日收盘价）。', counter: '会计准则变化、回购替代股利、利润率长期变化都会影响 CAPE。' } },
            { id: 'tips', label: '10 年期 TIPS 收益率（DFII10 月均）', pts: CASE_A.map(r => [r[0], r[4]]), color: 'var(--c1)', labelAt: 'start', labelDy: -10, info: { what: 'FRED DFII10 的月平均，近似实际无风险利率 r_f。', formula: 'DFII10', assumption: '流动性与指数化口径使其不是完美的无风险利率。', counter: '2013–2021 年多数时间为负或接近零。' } },
            { id: 'gap', label: '差 = 1/CAPE − DFII10', pts: CASE_A.map(r => [r[0], r[5]]), color: 'var(--c2)', dashed: true, labelAt: 'end', labelDy: -10, info: { what: '盈利收益率与实际利率之差，是股权溢价的粗略代理（本页自算，非 Shiller 或 FRED 发布）。', formula: '1/CAPE − DFII10', assumption: '盈利不等于预期现金流；隐含 g 的假设。', counter: '不是预期溢价的测量。Shiller 文件自带“Excess CAPE Yield”列，口径未核实，数值不同，请勿混用。' } }
          ],
          marks: [{ id: 'm0903', label: '2009-03：差 5.80', x: 2009.167, y: 5.80, dy: -10, info: { what: '危机低点：1/CAPE 7.51%，TIPS 1.71%，差 5.80 pp，对应高要求收益率。', formula: '7.51 − 1.71 = 5.80' } }, { id: 'm2112', label: '2021-12：差 3.60', x: 2021.917, y: 3.6, dy: 20, info: { what: '1/CAPE 2.61%，TIPS −0.99%，差 3.60 pp：高估值与负实际利率并存。', formula: '2.61 − (−0.99) = 3.60' } }],
          caption: '数据：Shiller ie_data.xls（shillerdata.com 下载版，数据最后一行为 2024-09；Yale 旧链接 econ.yale.edu/~shiller/data/ie_data.xls 同日返回的版本只到 2023-09，两个 vintage 不一致，故本页写“截至 2024-09 的版本”）；FRED DFII10（美联储 H.15，2003-01-02 起，2026-12-13 取得）。差为本页自算（手稿 2026-12-13 复算）。不对 2024-09 之后的估值下结论。口径例外：表中 2024-09* 一行，Shiller 文件注明“Sept price is Sept 4th close”，价格是 9 月 4 日收盘价而非月均，而该行 DFII10 取 9 月整月均值，两列时间窗不一致，1.22 pp 的差只作参考；其余 9 行价格均为月均。10 个月份是人工选取的，图中折线只是把它们顺次连接，不代表中间月份的走势（例如 2007–2013 年之间并非直线变化）。' },
        { type: 'table', title: '案例 A 数据表（月份；CAPE；1/CAPE %；DFII10 月均 %；差 pp）', head: ['月份', 'CAPE', '1/CAPE (%)', 'DFII10 月均 (%)', '差 (pp)'], rows: CASE_A.map(r => [r[1], f(r[2], 2), f(r[3], 2), f(r[4], 2), f(r[5], 2)]),
          note: '*2024-09 的价格为 9 月 4 日收盘价，非月均（见图注）。全样本 2003-01 至 2024-09 共 261 个月（末月同样含此口径例外）：差的最小 0.81（2024-05），最大 5.80（2009-03），均值 3.01，中位数 3.12。读图：(1) 2013–2021 低利率与高估值并存；(2) 2021-12→2022-12，实际利率 +2.35 pp，1/CAPE 只 +0.92 pp，差由 3.60 缩到 2.17；(3) 差是代理，不能读成预期 ERP 下降（盈利与 g 预期都可能变化）。' },
        { type: 'chart', title: '案例 B：CAPE 与其后 10 年年化实际收益（6 个选取月份，含高、低 CAPE 起点）', question: '1/CAPE 高的起点，其后 10 年收益是否更高？这个关系有多可靠？', w: 720, h: 420,
          x: { min: 0, max: 17, label: '起点的 1/CAPE（%）', digits: 0, ticks: 6 }, y: { min: -6, max: 18, label: '其后 10 年年化实际总收益（%）', digits: 0, ticks: 6 },
          series: [{ id: 'fit', label: '全样本回归线（重叠观测，仅作参考）', pts: [[1.5, 0.38 + 0.891 * 1.5], [16, 0.38 + 0.891 * 16]], dashed: true, color: 'var(--c3)', labelAt: 'start', labelDy: -10, info: { what: '1871-01 至 2014-09 月度样本回归：10 年向前年化实际收益 = 0.0038 + 0.891×(1/CAPE)，R²=0.27，n=1605。', formula: 'y = 0.38 + 0.891 x（%）', assumption: '样本内；观测高度重叠。', counter: '有效独立样本约 14 个十年，R² 与显著性被夸大；不是预测规则。' } }],
          marks: CASE_B.map((r, i) => ({ id: 'b' + i, label: r[0].slice(0, 4), x: 100 / r[1], y: r[2], dy: [-14, 18, -10, -12, -10, -10][i], info: { what: `${r[0]}：CAPE ${f(r[1], 2)}（1/CAPE ${f(100 / r[1], 2)}%），其后 10 年年化实际总收益 ${f(r[2], 1)}%/年。`, example: ['大萧条', '', '低估值起点', 'CAPE 样本最高 44.20', '其后 10 年含 2009-03 低点', ''][i] || '', counter: '单点事后结果；该列已用文件内实际总回报指数核对（向前 10 年年化实际总收益，含股息）。' } })),
          caption: '数据：Shiller ie_data.xls（截至 2024-09 版本；该列末行出现在 2014-09；已用文件内的实际总回报指数核对：该列等于 (Real Total Return Price 在 t+120 个月 / 在 t)^(1/10) − 1，即向前 10 年年化实际总收益，含股息）。统计警告：月度重叠观测，有效独立样本约 14 个十年。按 1/CAPE 四分位：2.26–4.99% → 平均后续 3.76%/年；5.01–6.27% → 5.88%；6.27–8.54% → 6.56%；8.54–20.9% → 10.46%。' },
        { type: 'callout', tone: 'pitfall', title: '重叠观测与识别：不能据此证明泡沫', paragraphs: ['高 CAPE 之后收益低，既与“价格偏离基本面后回归”相容，也与“预期收益本就应当低（折现率时变）”相容（Campbell–Shiller 恒等式）。1999-12 的 CAPE 44.2、其后 10 年年化实际收益 −3.2% 是事后结果，不证明当时存在理性泡沫。'] },
        { type: 'table', title: '2022 年：利率上升与股价（真实数据 + 示意戈登对照）', head: ['量', '2021-12', '2022-12', '变化'], rows: [['S&P 500 名义月均价（Shiller）', '4674.8', '3912.4', '−16.3%'], ['S&P 500 实际价格（Shiller Real Price 列，同一实际美元口径）', '5278.6', '4149.9', '−21.4%'], ['GS10（Shiller 文件，月均名义 10 年）', '1.47%', '3.62%', '+2.15 pp'], ['CAPE', '38.30', '28.32', '—'], ['DFII10 月均', '−0.99%', '1.36%', '+2.35 pp']],
          note: '示意对照（不是估计）：若只有 r_f 上升 2.35 pp、ERP 与 g 不变，且 r−g=4–5%（示意），戈登公式给出 P 下降 1−(r−g)/(r−g+2.35) ≈ 32%–37%（r−g=4% → 37%；5% → 32%）。这里的 r_f、g 都是实际口径，故应与实际价格降幅 −21.4% 比较（名义月均价 −16.3% 含通胀，不可直接比）：−21.4% 小于单因素预测的 32%–37%，缺口约 11–16 个百分点，说明同期 g 预期、ERP 或盈利也在变；模型是条件陈述，不能因此说“模型错了”。' },
        jump('相关课：', ['02.2', '02.4'])
      ] },

    /* ============ 7 托宾 q ============ */
    { id: 'q', title: '托宾 q：股价如何变成投资信号', lead: 'q = 企业市场价值 ÷ 资本重置成本。市场价值是预期利润的现值，所以折现率上升或利润预期下降会压低 q，而 q 低于 1 时新增资本不划算。',
      blocks: [
        { type: 'diagram', title: 'r↑ → 市值↓ → q↓ → I↓（示意：Π₁=7，K=100）', question: '折现率每上升一点，托宾 q 降多少？q 跨过 1 之后会发生什么（在哪个假设下）？', w: 720, h: 300,
          nodes: [
            { id: 'r', x: 100, y: 70, w: 130, label: '折现率 r', sub: '', kind: 'var', info: { what: '企业未来利润的折现率。', formula: 'r = r_f + ERP' } },
            { id: 'g', x: 100, y: 190, w: 130, label: '利润增长 g', sub: '', kind: 'var', info: { what: '预期利润永续增长率。', assumption: '须低于 r。' } },
            { id: 'V', x: 320, y: 130, w: 150, label: '市值 V', sub: '', kind: 'var', info: { what: '企业未来利润的现值。', formula: 'V = Π₁/(r−g)', assumption: '戈登设定；Π₁=7（示意）；忽略为实现 g 所需的投资支出，把 Π₁ 当作可分配的现金流。' } },
            { id: 'q', x: 520, y: 130, w: 130, label: '托宾 q', sub: '', kind: 'outcome', info: { what: '市值与资本重置成本之比。', formula: 'q = V / K', assumption: '重置成本 K=100（示意）；边际 q 与平均 q 一致需规模报酬不变等条件。' } },
            { id: 'I', x: 520, y: 250, w: 130, label: '投资 I/K', sub: '行为假设', kind: 'var', info: { what: '带调整成本的投资函数：I/K = φ(q−1)，φ′>0。', formula: 'I/K = φ(q − 1)', assumption: '行为假设；证据强度弱到中等（定性判断，具体文献未核实）。', counter: '有融资约束时，现金流比 q 更能解释投资。' } }
          ],
          edges: [
            { id: 'r2V', from: 'r', to: 'V', kind: 'causal', label: '−', labelAt: 0.4, info: { what: '折现率上升压低市值。', formula: '∂lnV/∂r = −1/(r−g)', sign: '负', assumption: 'Π₁、g 不变。', counter: '增长预期同时上升可抵消。' } },
            { id: 'g2V', from: 'g', to: 'V', kind: 'causal', label: '+', info: { what: '增长预期上升抬高市值。', sign: '正', assumption: 'r>g。' } },
            { id: 'V2q', from: 'V', to: 'q', kind: 'identity', label: '÷ K', info: { what: 'q 的定义：市值除以重置成本。', formula: 'q ≡ V / K', counter: '重置成本的度量本身有误差。' } },
            { id: 'q2I', from: 'q', to: 'I', kind: 'causal', label: '+', info: { what: 'q>1 时新增资本的市值高于成本，激励净投资。', formula: 'I/K = φ(q−1)', sign: '正', horizon: '数季至年', assumption: '存在调整成本；φ 的形状是假设。', counter: '总量数据中 q 的解释力常被报告为有限。' } }
          ],
          controls: [{ id: 'r', label: '折现率 r', min: 4, max: 12, step: 0.5, value: 8, unit: '%', digits: 1 }, { id: 'g', label: '利润增长 g', min: 0, max: 3, step: 0.5, value: 2, unit: '%', digits: 1 }],
          compute: qCompute, caption: '示意数字，非估计。r−g 的范围限定在 1 pp 以上，避免发散。' },
        { type: 'equation', kind: 'definition', title: '托宾 q 与投资（定义 + 行为假设）', lines: ['q ≡ V / K', 'I/K = φ(q − 1),  φ′ > 0'], symbols: [{ sym: 'V', meaning: '企业市场价值', unit: '货币' }, { sym: 'K', meaning: '资本重置成本', unit: '货币' }, { sym: 'φ', meaning: '投资反应函数（带调整成本）', unit: '每期' }], note: 'q 的定义是恒等式；“q>1 则净投资”是行为假设。书目：Tobin (1969)，Journal of Money, Credit and Banking 1(1)，已核对书目，未读全文。' },
        jump('相关课：', ['02.3', '02.4'])
      ] },

    /* ============ 8 住房 ============ */
    { id: 'housing', title: '住房：用户成本与租金/价格', lead: '自有者每年付出的“用户成本”是持有一套房的全部成本率，其中预期房价涨幅是减项。租买无差异时，房价 = 年租金 ÷ 用户成本，在稳态（预期房价涨幅等于租金增速）下与戈登公式同构。',
      blocks: [
        { type: 'chart', title: '预期涨幅进入分母：均衡房价对 π^e_h 的敏感度', question: '在其它成本不变时，预期房价涨幅下降 2 个百分点，均衡房价（给定租金）降多少？', w: 720, h: 400,
          x: { min: -2, max: 6, label: '预期房价年涨幅 π^e_h（%）', digits: 0, ticks: 8 }, y: { min: 0, max: 120, label: '均衡房价 P_h（万元）', digits: 0, ticks: 6 },
          controls: [{ id: 'im', label: '抵押贷款利率 i_m', min: 3, max: 10, step: 0.5, value: 6.5, unit: '%', digits: 1 }, { id: 'tax', label: '房产税率 τ_p', min: 0, max: 3, step: 0.25, value: 1, unit: '%', digits: 2 }, { id: 'dep', label: '折旧维修率 δ', min: 0.5, max: 3, step: 0.25, value: 1.5, unit: '%', digits: 2 }, { id: 'pie', label: '预期房价涨幅 π^e_h', min: -2, max: 6, step: 0.5, value: 3, unit: '%', digits: 1 }],
          compute: housingCompute,
          caption: '示意数字，非估计：年租金固定为 24,000 元；基准 i_m=6.5%、τ_p=1%、δ=1.5%、π^e_h=3% → u=6.0%，P_h=40 万。滑块取 τ=0（不含利息所得税扣除），故面板里 u = i_m + τ_p + δ − π^e_h。预期涨幅 3%→1%：u 6%→8%，P_h 40→30 万（−25%）。' },
        { type: 'equation', kind: 'equilibrium', title: '用户成本与租买无差异', lines: ['u = i_m(1−τ) + τ_p + δ − π^e_h', 'R = u · P_h,  即  P_h = R / u'], symbols: [{ sym: 'u', meaning: '用户成本率', unit: '占房价，每年' }, { sym: 'i_m, τ', meaning: '按揭利率（含自有资金机会成本）、利息税扣除边际税率', unit: '每年' }, { sym: 'τ_p, δ', meaning: '房产税率、折旧维修率', unit: '每年' }, { sym: 'π^e_h', meaning: '预期房价年涨幅', unit: '每年' }, { sym: 'R', meaning: '年租金', unit: '货币/年' }], note: '推导：租房者付 R 得居住服务；自有者放弃 u·P_h 得同样服务，竞争使二者相等。在稳态下（预期房价涨幅 π^e_h 等于租金增速 g_R）与戈登同构：P_h = R/(r_h − g_R)，用户成本里的 −π^e_h 对应增长项；若二者不等则不同构。种类：均衡 + 行为。书目：Poterba (1984)，QJE 99(4)，已核对书目，未读全文。' },
        { type: 'callout', tone: 'counter', title: '反馈与反例', paragraphs: ['预期涨幅 ↑ → u ↓ → 房价 ↑ → 预期涨幅进一步 ↑：若预期是外推的，则自我强化；转折时 π^e_h ↓ 或 i_m ↑ 使 u 上升、价格下降，再通过银行资产负债表反馈（02.5）。', '反例：供给限制的地区租金 R 也上升，房价上涨并非全是“泡沫”；锁定效应使成交量而非价格先反应。'] },
        { type: 'table', title: '案例 D：Case-Shiller 全美房价与 CPI 租金（相对比，不判泡沫）', head: ['量', '数值', '说明'], rows: [['Case-Shiller 全美房价（名义，2000-01=100）：2006-07', '184.608', '1987–2009 区间最高'], ['同：2012-02', '133.987', '2008–2015 区间最低'], ['名义最大回落', '−27.4%', '= 133.987/184.608 − 1（本页自算；未扣通胀）'], ['房价/租金相对比（以 2000-01 为 1）：2006-07', '1.48', '两指数之比，非 R/P 水平'], ['同：2012-02', '0.94', ''], ['同：2020-01 → 2022-06', '+33.0%', ''], ['同：2020-01 → 2026-09', '+18.5%', '']],
          note: '来源：FRED CSUSHPINSA（S&P Cotality（原 CoreLogic）Case-Shiller 全美房价，月度，NSA，2026-09 为 335.754，页面注明数据可能被修订，受版权保护）；FRED CUSR0000SEHA（CPI 主要居所租金，1982–84=100，SA，来源 BLS，2026-11 为 452.315）。租金度量租赁住房、不是房主的估算租金（OER），价格为 NSA 而租金为 SA，口径不同。相对比不是“价格/年租金”水平：同口径的水平未取得；2000–2006 年抵押贷款利率也未取数，因此不对“泡沫”下结论。2006 年前相对比上升 48% 只说明价格涨幅远高于租金，租买无差异要求 u 相应下降才能解释，是否下降未检验。' },
        jump('相关课：', ['02.5'])
      ] },

    /* ============ 9 渠道 ============ */
    { id: 'channels', title: '股价怎样影响支出：三条渠道，证据强度不同', lead: '股价下跌可通过财富、托宾 q 和融资成本压低支出，再经乘数使 IS 曲线左移；产出下降反过来压低利润预期，形成反馈。强度是定性判断，页面不写 MPC 或弹性数字。',
      blocks: [
        { type: 'diagram', title: '股价 → 支出的三条渠道与反馈回路', question: '哪条渠道的证据相对较强，哪条较弱？“股市下跌必然引起衰退”为什么不成立？', w: 800, h: 460,
          nodes: [
            { id: 'P', x: 90, y: 220, w: 120, label: '股价 P', sub: '下跌', kind: 'shock', info: { what: '起点：股价下跌（折现率↑、预期利润↓或风险溢价↑所致）。', counter: '暂时性的涨跌几乎不改变消费。' } },
            { id: 'W', x: 300, y: 60, w: 150, label: '家庭财富 W', sub: '资产−负债', kind: 'stock', info: { what: '家庭财富下降（01.2 的资产负债表恒等式）。', counter: '股票持有在家庭间分布不均（本课未核实具体数据），平均消费倾向不代表分布。' } },
            { id: 'q', x: 300, y: 220, w: 150, label: '托宾 q', sub: '市值/重置成本', kind: 'var', info: { what: '企业市值相对重置成本下降。', formula: 'q = V/K' } },
            { id: 'nw', x: 300, y: 380, w: 170, label: '企业净资产', sub: '→ 外部融资溢价 x↑', kind: 'var', info: { what: '企业净资产与抵押品价值下降，外部融资溢价（02.4 的 x）上升。', assumption: '信息摩擦：外部融资溢价随净资产下降。' } },
            { id: 'C', x: 600, y: 60, w: 110, label: '消费 C', kind: 'var', info: { what: '家庭消费。' } },
            { id: 'I', x: 600, y: 300, w: 110, label: '投资 I', kind: 'var', info: { what: '企业投资。' } },
            { id: 'Y', x: 730, y: 170, w: 120, label: '产出 Y', sub: 'IS 左移 × 乘数', kind: 'outcome', info: { what: '总支出下降使 IS 曲线左移，乘数放大（02.1、02.3）。' } },
            { id: 'D', x: 730, y: 380, w: 130, label: '利润预期 D', kind: 'var', info: { what: '产出下降使利润与股利预期下降。' } }
          ],
          edges: [
            { id: 'P2W', from: 'P', to: 'W', kind: 'identity', label: '资产↓', info: { what: '股票是家庭资产，价格下跌使财富下降。', formula: 'W = 金融资产 + 房产 − 负债', sign: '正', counter: '财富下降 ≠ 消费立即下降。' } },
            { id: 'W2C', from: 'W', to: 'C', kind: 'causal', label: '财富效应：中等偏弱', info: { what: '财富下降使消费减少。', sign: '正', horizon: '数季至年', assumption: '家庭把变动视为永久。', counter: '证据强度：中等偏弱（定性判断，未经本课文献核实）。暂时性变化使效应更小；若持股集中于少数家庭（本课未核实），总量效应也会更小。' } },
            { id: 'P2q', from: 'P', to: 'q', kind: 'identity', label: 'V↓', info: { what: '股价是企业市值的主要部分。', formula: 'q = V/K', counter: '市值与重置成本都有度量误差。' } },
            { id: 'q2I', from: 'q', to: 'I', kind: 'causal', label: 'q 渠道：弱到中等', info: { what: 'q 下降使新增资本的回报低于成本，投资减少。', sign: '正', horizon: '数季至年', assumption: '存在调整成本。', counter: '证据强度：弱到中等（定性判断，具体文献未核实）。有融资约束时现金流更重要。' } },
            { id: 'P2nw', from: 'P', to: 'nw', kind: 'causal', label: '净资产↓', info: { what: '企业股权价值是其净资产的一部分。', sign: '正', assumption: '净资产以市价计值。' } },
            { id: 'nw2I', from: 'nw', to: 'I', kind: 'feedback', label: '融资渠道：危机期较强', info: { what: '外部融资溢价上升使投资下降（金融加速器，02.4）。', sign: '负', horizon: '数季', assumption: '信息摩擦。', counter: '证据强度：危机期较强、平时较弱（定性判断，未核实）。' } },
            { id: 'C2Y', from: 'C', to: 'Y', kind: 'real', label: '乘数', info: { what: '消费下降经乘数放大。', sign: '正', assumption: '价格不变、有闲置产能。', counter: '货币政策反应可抵消。' } },
            { id: 'I2Y', from: 'I', to: 'Y', kind: 'real', label: '乘数', info: { what: '投资下降经乘数放大。', sign: '正', assumption: '同上。' } },
            { id: 'Y2D', from: 'Y', to: 'D', kind: 'feedback', label: '利润↓', info: { what: '产出下降使利润和股利预期下降。', sign: '正', horizon: '数季', assumption: '利润顺周期。' } },
            { id: 'D2P', from: 'D', to: 'P', kind: 'feedback', label: '回到股价', via: [[730, 440], [80, 440]], info: { what: '利润预期下降压低股价，回路闭合（正反馈）。', sign: '正', horizon: '数季', assumption: '乘数>1 且无政策反应。', counter: '央行降息（i↓ → r_f↓）是切断回路的力量；股价是否领先经济，本课未核实统计强度。' } }
          ], caption: '证据强度为定性判断（来源：本课手稿，未逐篇核实文献），因此不写 MPC、弹性等数字。' },
        { type: 'callout', tone: 'pitfall', title: '常见误解：股市下跌必然引起衰退', paragraphs: ['财富效应与 q 渠道证据偏弱；若持股集中于少数家庭（本课未核实）、冲击又是暂时的，则消费几乎不变。真正放大的是融资渠道与反馈（02.4、02.5），而且货币政策反应可以切断回路。'] },
        jump('相关课：', ['02.3', '02.4', '02.5'])
      ] },

    /* ============ 10 EMH ============ */
    { id: 'emh', title: '有效市场与随机游走：不可预测的是新闻，不是价值', lead: 'EMH 说的是：在给定信息集内，收益的超额部分不可预测。这并不等于价格随意——价格水平仍由预期现值决定。',
      blocks: [
        { type: 'chart', title: '随机游走：预期路径与 ±1σ√k 带（模拟，示意）', question: '收益不可预测，为什么未来价格的不确定性仍随预测期 √k 扩大，而预期路径只由漂移决定？', w: 720, h: 400,
          x: { min: 0, max: 120, label: '预测期 k', digits: 0, ticks: 6 }, y: { label: '价格（起点=100）', digits: 0, ticks: 6 },
          controls: [{ id: 'mu', label: '漂移 μ（每期）', min: 0, max: 0.5, step: 0.05, value: 0.1, digits: 2 }, { id: 'sig', label: '波动 σ（每期）', min: 0.5, max: 3, step: 0.5, value: 1.5, digits: 1 }, { id: 'seed', label: '模拟种子', min: 1, max: 30, step: 1, value: 7, digits: 0 }],
          compute: walkCompute,
          caption: '模拟，示意：本地伪随机数生成，不是任何真实序列（真实 SP500 日度序列受版权保护，本页不绘制）。' },
        { type: 'equation', kind: 'behavior', title: '随机游走（EMH 的一个特例）', lines: ['P_{t+1} = P_t + μ + ε_{t+1},  E[ε | I_t] = 0,  Var(ε) = σ²', 'E[P_{t+k} − P_t | I_t] = kμ,  Var = kσ²（ε 互不相关）'], symbols: [{ sym: 'I_t', meaning: 't 期信息集', unit: '' }, { sym: 'μ', meaning: '漂移（对风险的补偿）', unit: '每期' }, { sym: 'σ', meaning: '增量标准差', unit: '每期' }], note: '种类：行为（EMH）。若 r 常数，则“折现后含股利的价格” (P+D)/(1+r) 是鞅，而不是价格本身。' },
        { type: 'callout', tone: 'pitfall', title: '三个常见误解', paragraphs: ['“EMH ⇒ 价格随机”：EMH 对信息集内的超额收益；水平由 E[D]、r 决定。不可预测的是新闻，不是价值。', '“EMH 被金融危机证伪”：EMH 是联合假设（信息有效 + 某个定价模型），拒绝时不知哪一个错；危机的大幅变动也可由折现率或风险溢价大幅变化解释。同时，过度波动与有限套利是对 EMH 的实质性质疑，本课不下结论。', '“价格随机游走 ⇒ 价格与基本面无关”：随机游走是价格变化无记忆，不是价格无锚。'] },
        { type: 'table', title: '案例 C：美国日度收益的汇总统计（FRED SP500，价格指数）', head: ['统计量', '数值', '说明'], rows: [['期间与样本', '2016-12-12 至 2026-12-11，2,514 个观测', '价格指数，不含股息'], ['日对数收益均值', '0.045%/日', ''], ['日对数收益标准差', '1.16%/日（年化约 18.4%）', ''], ['一阶自相关', '−0.144', '若按 iid 白噪声，标准误约 0.02（约 7 倍）；但波动聚集使该标准误偏小，异方差稳健标准误约 0.05（约 2.7 倍）。剔除 2020 全年后仅约 −0.03（约 0.9 倍稳健标准误），即全样本数值主要来自 2020 年少数极端日。ρ²≈2%，经济上小，且未计交易成本'], ['二阶 / 三阶自相关', '+0.087 / −0.024', ''], ['|收益| 的自相关：滞后 1 / 5 / 20', '0.366 / 0.329 / 0.189', '波动聚集：方差可预测']],
          note: '解读：收益近似不可预测但方差可预测，与 EMH 一致（EMH 不限制二阶矩）。一阶自相关为负的原因（可能与非同步成交、微观结构等有关）本课未检验；已检验的是 2020 年的影响：2020 年单年一阶自相关约 −0.35，剔除 2020 全年后全样本约 −0.03（作者自算，稳健标准误约 0.03–0.05）；节假日使“日度”并非完全等间隔。数据来源 S&P Dow Jones Indices，经 FRED SP500；该数据受版权保护，页面只引用汇总统计（由作者计算，非 S&P 发布），不绘制原始序列。' },
        { type: 'details', summary: '展开：本课涉及的文献（书目已核对，未读全文，页面不引用其数值结论）', blocks: [{ type: 'table', head: ['文献', '用在何处', '核实状态'], rows: [['Gordon & Shapiro (1956), Management Science 3(1), 102–110', '戈登模型思想来源', '书目核实'], ['Fama (1970), Journal of Finance 25(2), 383–', 'EMH 与联合假设', '书目核实；末页未验证'], ['Samuelson (1965)', '价格随机波动', '标题与作者存在；原刊页码未验证'], ['Shiller (1981), NBER WP 456', '过度波动', '书目核实；AER 版卷期页未验证'], ['Campbell & Shiller (1988), NBER WP 2511', 'Campbell–Shiller 恒等式', '书目核实；期刊版未验证'], ['Blanchard & Watson (1982), NBER WP 945', '理性泡沫与破裂概率', '书目核实；本页 p_burst 式为自行推出'], ['Tirole (1985), Econometrica 53(5), 1071–', '泡沫存在条件', '书目核实；条件细节未读'], ['Tobin (1969), Journal of Money, Credit and Banking 1(1), 15–', '托宾 q', '书目核实'], ['Mehra & Prescott (1985), JME 15(2), 145–161', '股权溢价之谜', '书目核实；结论未读全文'], ['Poterba (1984), QJE 99(4), 729–', '用户成本', '书目核实'], ['Poterba (2000), JEP 14(2), 99–118；Case, Quigley & Shiller, NBER WP 8606', '财富效应', '书目核实；数值未读，不引用'], ['Bernanke & Kuttner, NBER WP 10402 (2004)', '货币政策意外与股价', '书目核实；估计值未读，不引用']] }] },
        jump('相关课：', ['05.3', '05.4'])
      ] }
  ],
  quiz: [
    { q: '某公司下一期股利 D₁=2.4，要求收益率 r=9%，永续增长 g=4%。戈登模型给出的价格是多少？', answer: 48, tol: 0.01, unit: '', why: 'P = 2.4/(0.09−0.04) = 48。', section: 'gordon', type: '计算' },
    { q: '在上题中，r−g 从 5% 降到 4%（其它不变），价格变动多少百分比？', answer: 25, tol: 0.1, unit: '%', why: 'P 与 1/(r−g) 成正比：(1/0.04)/(1/0.05) − 1 = 25%。r−g 越小，价格对折现率越敏感。', section: 'gordon', type: '计算' },
    { q: '股票今天 60，预期下期股利 3、预期下期价格 61.8。预期持有期收益是多少（%）？', answer: 8, tol: 0.01, unit: '%', why: '(3+61.8−60)/60 = 8%：股息率 5% + 资本利得率 3%；与戈登世界 r = D₁/P + g 一致（g=3%）。', section: 'gordon', type: '计算' },
    { q: '下期盈利 E₁=10，留存率 b=0.4，新增再投资回报 ROE=12%，r=8%。戈登模型给出的价格是多少？', answer: 187.5, tol: 0.1, unit: '', why: 'g = b·ROE = 4.8%，D₁ = 0.6×10 = 6，P = 6/(0.08−0.048) = 187.5。ROE>r，所以留存提升价值；若 ROE=r=8%，P=125，与 b 无关。', section: 'gordon', type: '计算' },
    { q: 'r=6%、g=4% 与 r=8%、g=3% 两家公司，r 各上升 1 个百分点，哪家价格降得多，降幅是多少？', options: ['r=6%、g=4% 的那家，约 −33.3%', 'r=8%、g=3% 的那家，约 −16.7%', '两家一样，都约 −16.7%', '降幅取决于 D₁，无法比较'], answer: 0, why: 'P ∝ 1/(r−g)：第一家 2%→3%，价格变为 0.02/0.03 = 0.667（−33.3%）；第二家 5%→6%，0.05/0.06（−16.7%）。r−g 越小越敏感，与 D₁ 无关。', section: 'gordon', type: '概念' },
    { q: '央行意外加息 50bp，同时市场认为央行掌握了“经济强劲”的私人信息。股价会怎样？', options: ['一定下跌，因为 r_f 上升', '一定上升，因为经济强劲', '两种力量相反：r_f 上升压低价格，增长预期上升抬高价格，净效应可正可负', '不变，因为加息已被预期'], answer: 2, why: 'P = D₁/(r−g)：r_f↑ 使 r↑，但 g（或 D）预期↑ 使 r−g 缩小或现金流上升。净效应取决于相对大小——这是“利率↑ ⇒ 股价必↓”的反例。', section: 'gordon', type: '情景' },
    { q: '一项资产在“坏时期”（随机折现因子 m 高）收益低。无套利下它的预期收益相对无风险利率应当怎样？', options: ['更高，因为 Cov(m, R̃)<0 要求正的风险溢价', '更低，因为它收益低', '相同，因为无套利要求预期收益均等', '无法判断，与 m 无关'], answer: 0, why: 'E[R̃] − (1+R_f) = −(1+R_f)Cov(m, R̃)。Cov<0 → 正溢价。预期收益均等只在风险中性（m 常数、Cov=0）时才成立，无套利本身并不要求。', section: 'discount', type: '概念' },
    { q: 'B₀=10、r=5%、无破裂风险的理性泡沫，10 期后泡沫项多大？', answer: 16.29, tol: 0.02, unit: '', why: 'E[B_{t+1}] = (1+r)B_t，所以 B₁₀ = 10×1.05¹⁰ = 16.29。', section: 'bubble', type: '计算' },
    { q: '继续上题，但每期以 p_burst=10% 的概率破裂。若泡沫 10 期后仍未破裂，B₁₀ 是多少？（保留两位小数）', answer: 46.72, tol: 0.05, unit: '', why: '存续时每期乘 (1+r)/(1−p_burst) = 1.05/0.9 = 1.1667，B₁₀ = 10×1.1667¹⁰ = 46.72。', section: 'bubble', type: '计算' },
    { q: '继续上题：泡沫 10 期后仍未破裂的概率是多少（%）？', answer: 34.9, tol: 0.1, unit: '%', why: '0.9¹⁰ = 0.3487。期望值仍是 16.29：34.9% 的路径涨到 46.72，其余为 0。', section: 'bubble', type: '计算' },
    { q: '案例 A 表中，2021-12 的差为 3.60 pp，2022-12 为 2.17 pp，同期 DFII10 由 −0.99 升到 1.36。下列哪个结论最稳妥？', options: ['股权风险溢价下降了 1.43 pp', '实际利率上升 2.35 pp，而 1/CAPE 只上升 0.92 pp，代理差缩小；但这是代理，不能直接读成预期 ERP 下降', '股价被高估，已经破裂', '模型被证伪'], answer: 1, why: '差是粗略代理：盈利可能随名义增长上升，CAPE 用 10 年平均盈利反应滞后，g 预期上调也会改变读数。不能直接说预期 ERP 下降。', section: 'data', type: '图表' },
    { q: 'Shiller 数据中 1999-12 的 CAPE=44.2，其后 10 年年化实际收益 −3.2%。能否据此证明 1999 年存在理性泡沫？', options: ['能：收益低证明价格被高估', '不能：事后结果；与“时变折现率”也相容；重叠观测夸大统计力；理性泡沫只是理论假设', '能：CAPE 是最高样本', '不能：因为数据只到 2014 年'], answer: 1, why: '高 CAPE 后收益低既与回归基本面相容，也与预期收益本应较低相容；月度重叠观测使有效独立样本只有约 14 个十年。数据兼容泡沫叙事，但不识别泡沫。', section: 'data', type: '概念' },
    { q: '年租金 24,000，用户成本 u=6% 时均衡房价是多少？预期房价涨幅从 3% 降到 1%（u 升至 8%）后，房价变动多少（%）？', answer: -25, tol: 0.1, unit: '%', why: 'P_h = 24,000/0.06 = 400,000；24,000/0.08 = 300,000，变动 −25%。预期涨幅进入分母。', section: 'housing', type: '计算' },
    { q: '案例 D 中价格/租金相对比在 2000–2006 年上升 48%，名义房价 2006-07 至 2012-02 下跌 27.4%。哪个说法对？', options: ['这证明 2006 年存在泡沫', '相对比不是 R/P 水平，口径不同（租赁租金 vs 房主估算租金，NSA vs SA）；用户成本是否下降未检验，所以不能据此判泡沫', '房价下跌 27.4% 是实际（扣除通胀）下跌', '租金下降导致房价下跌'], answer: 1, why: '相对比只说明价格涨幅远高于租金；租买无差异要求 u 相应下降才能解释，而 2000–2006 年的按揭利率与预期都没取数。27.4% 是名义降幅。', section: 'housing', type: '图表' },
    { q: '下列关于股价→支出渠道的说法，哪项符合本课的证据口径？', options: ['财富效应是最强的渠道，MPC 已有公认的确定数值', '财富效应证据中等偏弱，q 渠道弱到中等，融资渠道在危机期较强；这些是定性判断', '股市下跌必然引起衰退', '三条渠道的强度相同'], answer: 1, why: '本课只给定性强度，不写 MPC 或弹性数字；暂时性变动、若持股集中则财富效应更小（本课未核实持股分布）；融资渠道在危机期更突出（02.4、02.5）。', section: 'channels', type: '概念' },
    { q: '“收益不可预测”与“价格由基本面（预期现值）决定”为什么并不矛盾？', options: ['因为 EMH 说价格是随机的', '因为价格 = 预期现值，新信息使预期更新，更新的方向不可预知，故收益的超额部分不可预测；但水平由 E[D]、r 决定', '因为随机游走意味着价格无锚', '二者确实矛盾，EMH 已被证伪'], answer: 1, why: '随机游走是价格变化无记忆，不是价格无锚；若 r 常数，折现后含股利的价格是鞅。', section: 'emh', type: '概念' },
    { q: '案例 C 的一阶自相关全样本为 −0.144（iid 标准误约 0.02，但波动聚集使其偏小；稳健标准误约 0.05，剔除 2020 全年后仅约 −0.03）。能否据此说“日度收益可预测，市场无效”？', options: ['能，显著即可交易获利', '不能：ρ² 约 2%，经济上很小、未计交易成本；且 EMH 不限制二阶矩，|收益| 的自相关恰是波动聚集', '能，因为自相关为负', '不能，因为样本太短'], answer: 1, why: '−0.144 主要来自 2020 年少数极端日：剔除 2020 后约 −0.03；稳健标准误约 0.05，远不如 iid 的 0.02 显著。即便全样本成立，ρ²≈2% 也太小、未计交易成本，经济上不可利用；收益近似不可预测而方差可预测（|收益| 自相关 0.37），与 EMH 一致。', section: 'emh', type: '图表' }
  ],
  sources: [
    { label: 'Robert Shiller, 美国股价、盈利、股利与 CAPE 数据（shillerdata.com）', url: 'https://shillerdata.com', note: '访问日 2026-12-13；下载版 ie_data.xls 最后一行为 2024-09；Yale 旧链接 econ.yale.edu/~shiller/data/ie_data.xls 同日返回版本只到 2023-09，vintage 不一致；“10 Year Annualized Stock Real Return”列已核对为含股息的向前 10 年年化实际总收益（Shiller 文件第 20 列）；“Excess CAPE Yield”列的精确定义未核实，页面不使用' },
    { label: 'FRED DFII10：10 年期 TIPS 固定期限收益率', url: 'https://fred.stlouisfed.org/series/DFII10', note: '日频，单位 %，来源美联储 H.15，2003-01-02 起；本课用月平均；访问日 2026-12-13' },
    { label: 'FRED SP500：S&P 500 指数', url: 'https://fred.stlouisfed.org/series/SP500', note: '价格指数，不含股息；受版权保护，页面不绘制原始序列，只引用手稿计算的汇总统计' },
    { label: 'FRED CSUSHPINSA：Case-Shiller 全美房价指数', url: 'https://fred.stlouisfed.org/series/CSUSHPINSA', note: '月度，2000-01=100，NSA；数据可能被修订；受版权保护' },
    { label: 'FRED CUSR0000SEHA：CPI 主要居所租金', url: 'https://fred.stlouisfed.org/series/CUSR0000SEHA', note: '月度，1982–84=100，SA，来源 BLS；度量租赁住房租金，非房主估算租金' }
  ],
  related: [
    { id: '02.2', why: '政策利率、债价与利率、费雪关系' },
    { id: '02.4', why: '风险溢价 x、金融加速器（ERP 与之不同）' },
    { id: '02.5', why: '房价与金融危机的反馈' },
    { id: '05.1', why: '长期债券定价与期限溢价（本课把 r_f 当作给定）' },
    { id: '05.3', why: '随机折现因子的消费基础' },
    { id: '05.4', why: '理性预期与政策' }
  ]
});
})();
