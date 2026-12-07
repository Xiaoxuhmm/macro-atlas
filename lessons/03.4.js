/* Lesson 03.4 — IS-LM-PC. Source of truth: docs/lessons/03.4-knowledge.md
   All parameters are the lesson's own ILLUSTRATIVE "03.4 baseline" (not 02.3's). */
(function () {
const LESSON_TITLES = { '02.3': 'IS-LM 模型', '03.2': '菲利普斯曲线', '03.3': '预期与供给冲击', '04.1': '储蓄与资本', '05.4': '预期与政策', '06.4': '开放经济政策', '07.1': '规则与可信度', '07.2': '财政与债务动态', '07.3': '货币政策的局限', '02.4': '风险溢价与信用周期', '02.5': '金融危机' };
const jump = (prefix, ids) => ({ type: 'custom', render(w, K) {
  const row = K.h('div', 'links', null, w);
  K.h('span', 'muted small', prefix, row);
  ids.forEach(id => { const b = K.h('button', 'link', `→ ${id} ${LESSON_TITLES[id]}`, row); b.type = 'button'; b.onclick = () => { location.hash = '#/' + id; }; });
} });

/* ---------- 模型引擎（示意参数；与手稿 E7 完全一致） ---------- */
function sim(P) { // P: a,k,phi,phiy,pistar,rn(t),rncb,nu(t),zlb,rfix(t)|null,pi0,T
  const out = []; let pi = P.pi0;
  for (let t = 1; t <= P.T; t++) {
    const pe = pi, rn = P.rn(t), nu = P.nu(t), rf = P.rfix ? P.rfix(t) : null; let i, r, y, zl = false;
    if (rf != null) { r = rf; i = r + pe; y = -P.a * (r - rn); }
    else {
      const pp = pe - P.pistar;
      y = (P.a * (rn - P.rncb - nu) - P.a * (P.phi - 1) * pp) / (1 + P.a * P.phiy);
      i = P.rncb + P.pistar + P.phi * pp + P.phiy * y + nu; r = i - pe;
      if (P.zlb && i < 0) { i = 0; r = -pe; y = -P.a * (r - rn); zl = true; }
    }
    const pn = pe + P.k * y; out.push({ t, pe, i, r, y, pi: pn, zl }); pi = pn;
  }
  return out;
}
const RHO = (a, k, phi, phiy) => 1 - k * a * (phi - 1) / (1 + a * phiy);

/* ---------- 真实数据（手稿 §6.4，FRED + CBO + NY Fed，访问 2026-12-06） ---------- */
const CSV = `1978,7.93,6.68,1.25,1.23,8.99,3.62,6.07
1979,11.19,8.99,2.21,0.88,13.25,3.67,5.85
1980,13.36,13.25,0.10,-2.02,12.35,3.58,7.17
1981,16.38,12.35,4.02,-1.82,8.91,3.68,7.62
1982,12.26,8.91,3.35,-6.22,3.83,2.93,9.71
1983,9.09,3.83,5.26,-4.79,3.79,3.19,9.60
1984,10.22,3.79,6.44,-1.12,4.04,3.61,7.51
1985,8.10,4.04,4.06,-0.45,3.79,3.77,7.19
1986,6.80,3.79,3.01,-0.39,1.19,3.59,7.00
1987,6.66,1.19,5.47,-0.20,4.33,3.54,6.17
1988,7.57,4.33,3.24,0.87,4.41,3.74,5.49
1989,9.22,4.41,4.80,1.60,4.64,3.71,5.26
1990,8.10,4.64,3.46,0.69,6.25,3.57,5.62
1991,5.69,6.25,-0.57,-2.00,2.98,2.93,6.85
1992,3.52,2.98,0.54,-1.14,2.97,2.84,7.49
1993,3.02,2.97,0.06,-1.14,2.81,2.52,6.91
1994,4.20,2.81,1.39,-0.03,2.60,2.54,6.10
1995,5.84,2.60,3.24,-0.27,2.53,2.53,5.59
1996,5.30,2.53,2.77,0.34,3.38,2.81,5.41
1997,5.46,3.38,2.08,1.06,1.70,3.07,4.94
1998,5.35,1.70,3.66,1.41,1.61,3.31,4.50
1999,4.97,1.61,3.36,1.88,2.68,3.60,4.22
2000,6.24,2.68,3.56,1.75,3.44,3.76,3.97
2001,3.89,3.44,0.45,-0.78,1.60,3.34,4.74
2002,1.67,1.60,0.06,-1.74,2.48,2.94,5.78
2003,1.13,2.48,-1.35,-1.35,2.04,2.65,5.99
2004,1.35,2.04,-0.69,-0.06,3.34,2.62,5.54
2005,3.21,3.34,-0.13,0.85,3.34,2.59,5.08
2006,4.96,3.34,1.63,1.28,2.52,2.61,4.61
2007,5.02,2.52,2.50,1.19,4.11,2.54,4.62
2008,1.93,4.11,-2.18,-0.63,-0.02,1.95,5.80
2009,0.16,-0.02,0.18,-4.66,2.81,0.92,9.28
2010,0.18,2.81,-2.64,-3.34,1.44,0.95,9.61
2011,0.10,1.44,-1.34,-3.25,3.06,0.82,8.93
2012,0.14,3.06,-2.92,-2.64,1.76,0.80,8.07
2013,0.11,1.76,-1.65,-2.33,1.51,0.74,7.36
2014,0.09,1.51,-1.42,-1.73,0.65,0.80,6.16
2015,0.13,0.65,-0.52,-0.82,0.64,0.86,5.27
2016,0.40,0.64,-0.24,-1.05,2.05,0.90,4.88
2017,1.00,2.05,-1.05,-0.63,2.13,0.94,4.36
2018,1.83,2.13,-0.30,0.28,2.00,1.14,3.89
2019,2.16,2.00,0.16,0.74,2.32,1.20,3.68
2020,0.38,2.32,-1.94,-3.28,1.32,1.30,8.10
2021,0.08,1.32,-1.24,0.81,7.17,1.54,5.35
2022,1.68,7.17,-5.49,0.92,6.40,1.31,3.65
2023,5.02,6.40,-1.38,1.20,3.32,1.07,3.62
2024,5.14,3.32,1.83,1.49,2.87,0.91,4.02
2025,4.21,2.87,1.34,1.40,2.65,0.91,4.26`;
const DATA = CSV.split('\n').map(l => { const a = l.split(',').map(Number); return { yr: a[0], ffr: a[1], pprev: a[2], rex: a[3], gap: a[4], pi: a[5], rstar: a[6], u: a[7] }; });
const f2 = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(2);
const n2 = v => (v < 0 ? '−' : '') + Math.abs(v).toFixed(2);
const rows = (a, b, withU) => DATA.filter(d => d.yr >= a && d.yr <= b).map(d => {
  const base = [String(d.yr), n2(d.ffr), n2(d.pprev), n2(d.rex), f2(d.gap), n2(d.pi), f2(+(d.pi - d.pprev).toFixed(2)), n2(d.rstar), f2(+(d.rex - d.rstar).toFixed(2))];
  if (withU) base.push(n2(d.u)); return base; });

/* ---------- 自写滑块（可由预设按钮统一设置） ---------- */
function mkControls(K, parent, specs, onChange) {
  const { h, fmt } = K, vals = {}, ins = {};
  const wrap = h('div', 'controls', null, parent);
  specs.forEach(c => {
    vals[c.id] = c.value;
    const l = h('label', 'ctl', null, wrap), head = h('span', 'ctlhead', null, l);
    h('span', null, c.label, head); const out = h('output', null, null, head);
    const i = h('input', null, null, l); i.type = 'range'; i.min = c.min; i.max = c.max; i.step = c.step; i.value = c.value; i.setAttribute('aria-label', c.label);
    const dg = String(c.step).includes('.') ? String(c.step).split('.')[1].length : 0;
    const show = () => { out.textContent = (c.fmt ? c.fmt(+i.value) : fmt(+i.value, dg)) + (c.unit || ''); };
    i.oninput = () => { vals[c.id] = +i.value; show(); onChange(vals); };
    ins[c.id] = { i, show }; show();
    if (c.help) h('small', 'muted', c.help, l);
  });
  return { vals, set(o, silent) { for (const k in ins) { const v = k in o ? o[k] : specs.find(x => x.id === k).value; ins[k].i.value = v; vals[k] = +v; ins[k].show(); } if (!silent) onChange(vals); } };
}
const niceTicks = (lo, hi, n) => { const st0 = (hi - lo) / n, p = Math.pow(10, Math.floor(Math.log10(st0))), f = st0 / p, st = (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * p, o = []; if (!(hi - lo > 1e-9) || !Number.isFinite(st) || !(st > 0)) return Number.isFinite(lo) ? [+lo.toFixed(10)] : []; for (let v = Math.ceil(lo / st) * st, k = 0; v <= hi + 1e-9 && k < 200; v += st, k++) o.push(+v.toFixed(10)); return o; };

/* ---------- 动态模拟器（时序 + 冲击类型 + 参数） ---------- */
const DYN_DEF = { phi: 1.5, phiy: 0.5, kappa: 0.25, a: 2, nu: 0, perm: 0, dG: 0, follow: 1, pi0: 2, pin: 0, pinN: 0, zlb: 0, t: 1 };
const DYN_SCEN = [
  { id: 'A', label: 'A 一次性货币紧缩', set: { nu: 2 }, msg: '例 A：第 1 期 ν=+2。y₁=−2，π₁=1.5；之后规则让 r 略低于 r_n 把 π 推回目标，y 变为小幅为正，价格水平永久低约 4%（见 E9 与 M2）。' },
  { id: 'B', label: 'B 永久货币放松', set: { nu: -1, perm: 1 }, msg: '例 B：永久 ν=−1。y、r 回到 3，π 渐升至 4，i 到 7：实际变量不变，名义变量变（货币中性，M7）。' },
  { id: 'C1', label: 'C-i 财政扩张·央行跟随', set: { dG: 24, follow: 1 }, msg: '例 C-i：ΔG=+24 使 r_n=5；央行知道并把规则截距调到 5：y=0，π=2，i=7，I 被挤出 24。' },
  { id: 'C2', label: 'C-ii 财政扩张·央行不知情', set: { dG: 24, follow: 0 }, msg: '例 C-ii：r_n 升到 5 而央行仍按 3：y>0、π 加速，最终 π=2+2/(φ−1)=6，i=11（E10）。' },
  { id: 'D1', label: 'D-i 赤字削减·央行跟随', set: { dG: -24, follow: 1 }, msg: '例 D-i：r_n 降到 1，央行即刻跟随：y=0、π=2、i=3；I 增加 24，没有衰退。' },
  { id: 'D2', label: 'D-ii 赤字削减·不知情（无 ZLB）', set: { dG: -24, follow: 0 }, msg: '例 D-ii：央行不知情，y<0，π 降到 −2，规则要求 i=−1：违反 ZLB，所以这条路径只在“忽略 ZLB”时成立。' },
  { id: 'D3', label: 'D-iii 同上并加 ZLB', set: { dG: -24, follow: 0, zlb: 1 }, msg: '例 D-iii：约第 14 期起 i 触及 0，缺口变深（线性模型在大偏离处不可信，数字仅示意）。' },
  { id: 'D4', label: 'D-iv ZLB 通缩螺旋', set: { dG: -24, follow: 1, zlb: 1, pi0: -2 }, msg: '例 D-iv：r_n=1、π₀=−2、i 已为 0。π 每期以斜率 1+κa=1.5 远离 −r_n=−1：π：−2.5、−3.25、−4.375…（正反馈，E11）。' },
  { id: 'E1', label: 'E-1 反通胀（规则）', set: { pi0: 6 }, msg: '例 E-1：π₀=6，目标 2。规则下反通胀缓慢（φ_y=0.5、φ−1=0.5 偏温和）；累计 Σy→−16 %·年（E9）。' },
  { id: 'E2', label: 'E-2 反通胀（冷火鸡）', set: { pi0: 6, pin: 2, pinN: 4 }, msg: '例 E-2：r 钉在 r_n+2 共 4 年：y=−4/年，π 每年降 1，4 年后到 2，累计也是 −16 %·年，与规则路径相同（E9）。' },
  { id: 'F', label: 'F 实际利率钉在 r_n 之下', set: { pin: -1, pinN: 20 }, msg: '例 F：r̄=2<r_n=3：y=+2 每期，π 每年 +0.5，加速论螺旋永不停——r≠r_n 不是中期均衡。' },
  { id: 'G', label: 'G φ=0.8（违反泰勒原则）', set: { nu: 2, phi: 0.8 }, msg: '例 G：φ=0.8 ⇒ ρ=1.05：一次性紧缩后的偏离不衰减，反而缓慢放大（R6 正反馈）。' },
  { id: 'R', label: '重置（无冲击）', set: {}, msg: '无冲击：经济停在 y=0、π=2、r=3、i=5。拖动滑块自行制造冲击。' }
];
function dynBlock() { return { type: 'custom', render(w, K) {
  const { h, s, fmt } = K, fig = h('div', 'dynfig', null, w);
  h('h3', null, '动态模拟器：IS–MP–PC 的逐期时序（示意参数）', fig);
  h('p', 'question', '要回答的问题：同样的模型，不同类型的冲击（货币、财政、央行误判 r_n、反通胀、ZLB）之后，y、π、i、r 各走怎样的路径？哪条路径累计损失相同，哪条会发散？', fig);
  h('p', 'muted small', '一期 = 一年（示意）。时序：① π^e_t=π_{t−1}（给定）→ ② 央行按规则设 i_t → ③ r_t=i_t−π^e_t → ④ IS 给出 y_t → ⑤ PC 给出 π_t → ⑥ π^e_{t+1}=π_t。t=0 是给定的初始条件（y=0、r=3、i=r+π₀），不必满足规则；π₀≠2 时它不是稳态。点预设按钮复现手稿的例子，再拖滑块改参数。', fig);
  const bar = h('div', 'links', null, fig); bar.style.marginBottom = '8px';
  const btns = {};
  const specs = [
    { id: 'nu', label: '政策冲击 ν（pp）', min: -3, max: 3, step: 0.5, value: 0 }, { id: 'perm', label: 'ν 持续（0=仅第 1 期，1=永久）', min: 0, max: 1, step: 1, value: 0, fmt: v => (v ? '永久' : '一次性') },
    { id: 'dG', label: '永久 ΔG（r_n 改变 ΔG/12）', min: -48, max: 48, step: 4, value: 0 }, { id: 'follow', label: '央行知道新 r_n？（1=知道，0=不知）', min: 0, max: 1, step: 1, value: 1, fmt: v => (v ? '知道' : '不知') },
    { id: 'pi0', label: '初始通胀 π₀（%）', min: -4, max: 10, step: 1, value: 2 }, { id: 'pin', label: '把 r 钉在 r_n 之外的幅度（pp）', min: -3, max: 3, step: 0.5, value: 0 },
    { id: 'pinN', label: '钉住年数（0=不钉住）', min: 0, max: 20, step: 1, value: 0 }, { id: 'zlb', label: '零下限 ZLB（i≥0）', min: 0, max: 1, step: 1, value: 0, fmt: v => (v ? '开' : '关') },
    { id: 'phi', label: '规则对通胀偏离的反应 φ', min: 0.5, max: 3, step: 0.1, value: 1.5 }, { id: 'phiy', label: '规则对缺口的反应 φ_y', min: 0, max: 1.5, step: 0.1, value: 0.5 },
    { id: 'kappa', label: 'PC 斜率 κ（示意）', min: 0.05, max: 0.6, step: 0.05, value: 0.25 }, { id: 'a', label: '利率敏感度 a（示意）', min: 0.5, max: 4, step: 0.5, value: 2 },
    { id: 't', label: '查看第 t 期的 ①–⑥ 步', min: 1, max: 20, step: 1, value: 1 }
  ];
  const ctl = mkControls(K, fig, specs, () => redraw());
  const vals = ctl.vals;
  const ro = K.readouts(fig), msg = h('p', 'msg', null, fig);
  const wrap = h('div', 'svgwrap', null, fig);
  const W = 780, H = 560, svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'dgm', role: 'img', 'aria-label': '动态模拟器：y、π、i、r 的时间路径' }, wrap);
  wrap.style.minWidth = '0';
  const stepBox = h('div', 'callout note', null, fig);
  const tw = h('div', 'tablewrap', null, fig);
  let curMsg = DYN_SCEN[DYN_SCEN.length - 1].msg;
  DYN_SCEN.forEach(sc => { const b = h('button', 'link', sc.label, bar); b.type = 'button'; btns[sc.id] = b; b.onclick = () => { ctl.set(Object.assign({}, sc.set), true); curMsg = sc.msg; Object.values(btns).forEach(x => x.classList.remove('on')); b.classList.add('on'); redraw(); }; });
  function params(v, T) {
    const rnN = 3 + v.dG / 12, rncb = v.follow ? rnN : 3;
    return { a: v.a, k: v.kappa, phi: v.phi, phiy: v.phiy, pistar: 2, rn: () => rnN, rncb, nu: t => (v.perm || t === 1 ? v.nu : 0), zlb: !!v.zlb, rfix: v.pinN > 0 ? (t => (t <= v.pinN ? rnN + v.pin : null)) : null, pi0: v.pi0, T };
  }
  function redraw() {
    const v = vals, P = params(v, 20), path = sim(P), long = sim(params(v, 400)), rnN = P.rn(1);
    const t0 = { t: 0, pe: v.pi0, i: 3 + v.pi0, r: 3, y: 0, pi: v.pi0 };
    const all = [t0].concat(path);
    svg.replaceChildren();
    const PAN = [
      { key: 'y', title: '产出缺口 y（%）', x: 70, y: 36, ref: [[0, 'y=0']] },
      { key: 'pi', title: '通胀 π（%/年）', x: 440, y: 36, ref: [[2, 'π*=2']] },
      { key: 'i', title: '名义政策利率 i（%）', x: 70, y: 316, ref: [[0, 'i=0']] },
      { key: 'r', title: '实际利率 r（%）', x: 440, y: 316, ref: [[rnN, `r_n=${fmt(rnN, 1)}`]] }
    ];
    const pw = 300, ph = 200, col = { y: 'var(--c0)', pi: 'var(--c3)', i: 'var(--c1)', r: 'var(--c2)' };
    PAN.forEach(p => {
      const g = s('g', null, svg), vs = all.map(d => d[p.key]).concat(p.ref.map(r => r[0]));
      const LIM = 40; let clipped = vs.some(x => Math.abs(x) > LIM); const vc = vs.map(x => Math.max(-LIM, Math.min(LIM, x)));
      let lo = Math.min(...vc), hi = Math.max(...vc); const pad = hi - lo > 1e-9 ? (hi - lo) * 0.1 : 1; lo -= pad; hi += pad;
      const X = tt => p.x + tt / 20 * pw, Y = vv => p.y + ph - (Math.max(lo, Math.min(hi, vv)) - lo) / (hi - lo) * ph;
      const t1 = s('text', { x: p.x, y: p.y - 12, 'font-size': 14, 'font-weight': 600, fill: col[p.key] }, g); t1.textContent = p.title;
      if (clipped) { const cn = s('text', { x: p.x + pw, y: p.y - 12, 'font-size': 12, 'text-anchor': 'end', fill: 'var(--bad, #e5484d)' }, g); cn.textContent = `轴已截断于 ±${LIM}`; }
      s('rect', { x: p.x, y: p.y, width: pw, height: ph, class: 'frame' }, g);
      niceTicks(lo, hi, 4).forEach(tv => { s('line', { x1: p.x, x2: p.x + pw, y1: Y(tv), y2: Y(tv), stroke: '#263243' }, g); const tx = s('text', { x: p.x - 6, y: Y(tv) + 4, 'font-size': 12, 'text-anchor': 'end', fill: 'var(--muted)' }, g); tx.textContent = fmt(tv, Math.abs(tv) < 10 && hi - lo < 8 ? 1 : 0); });
      [0, 5, 10, 15, 20].forEach(tv => { const tx = s('text', { x: X(tv), y: p.y + ph + 16, 'font-size': 12, 'text-anchor': 'middle', fill: 'var(--muted)' }, g); tx.textContent = tv; });
      const xl = s('text', { x: p.x + pw / 2, y: p.y + ph + 32, 'font-size': 12, 'text-anchor': 'middle', fill: 'var(--muted)' }, g); xl.textContent = 't（年）';
      p.ref.forEach(r => { s('line', { x1: p.x, x2: p.x + pw, y1: Y(r[0]), y2: Y(r[0]), class: 'ref' }, g); const tx = s('text', { x: p.x + pw - 4, y: Y(r[0]) - 4, 'font-size': 12, 'text-anchor': 'end', fill: 'var(--muted)' }, g); tx.textContent = r[1]; });
      s('line', { x1: X(v.t), x2: X(v.t), y1: p.y, y2: p.y + ph, stroke: '#6b7f97', 'stroke-width': 1 }, g);
      s('path', { d: 'M' + all.map(d => X(d.t).toFixed(1) + ',' + Y(d[p.key]).toFixed(1)).join(' L'), fill: 'none', stroke: col[p.key], 'stroke-width': 2.4 }, g);
      all.forEach(d => s('circle', { cx: X(d.t), cy: Y(d[p.key]), r: d.t === v.t ? 5 : 2.4, fill: col[p.key] }, g));
    });
    // readouts
    const rho = RHO(v.a, v.kappa, v.phi, v.phiy), stable = Math.abs(rho) < 1;
    const pinned = !!P.rfix, bind = !!v.zlb && long.some(d => d.zl);
    // 按实际动态判定：末段是否收敛（|Δπ|、|y| 均小）、末期是否仍被 ZLB 绑定
    const L = long.length, lastD = long[L - 1], prevD = long[L - 2];
    const conv = long.every(d => Number.isFinite(d.pi) && Math.abs(d.pi) < 1e6) && Math.abs(lastD.y) < 0.01 && Math.abs(lastD.pi - prevD.pi) < 0.01;
    const endBind = bind && long.slice(-50).some(d => d.zl), zTrans = bind && conv && !endBind, zStuck = bind && conv && endBind, zDiv = bind && !conv;
    const sumY = long.reduce((q, d) => q + d.y, 0), z = rnN - P.rncb - (v.perm ? v.nu : 0);
    const ss = !zStuck && !zDiv && !pinned && v.phi > 1 && stable ? 2 + z / (v.phi - 1) : null;
    const sel = path[v.t - 1];
    ro([
      { label: `第 ${v.t} 期 y / π`, value: `${fmt(sel.y, 2)}% / ${fmt(sel.pi, 2)}%`, tone: sel.y < -0.005 ? 'warn' : '' },
      { label: `第 ${v.t} 期 i / r`, value: `${fmt(sel.i, 2)}% / ${fmt(sel.r, 2)}%`, tone: sel.i < -0.005 ? 'bad' : '' },
      zTrans ? { label: '根 ρ（E7，ZLB 退出后的规则）', value: fmt(rho, 3), tone: stable ? 'good' : 'bad', note: 'ZLB 暂时生效但路径收敛：ρ 适用于离开 ZLB 之后的路径' + (stable && rho > 0 && rho < 1 ? `（半衰期 ${fmt(Math.log(0.5) / Math.log(rho), 2)} 年）` : '') }
        : zStuck ? { label: '根 ρ（E7，仅 ZLB 不绑定时有效）', value: fmt(rho, 3), tone: 'warn', note: 'ZLB 持续约束：路径停在 ZLB 不动点（π=−r_n，y=0），ρ 不适用；该点对偏离不稳' }
        : zDiv ? { label: '根 ρ（E7，仅 ZLB 不绑定时有效）', value: fmt(rho, 3), tone: 'bad', note: `不适用：i 触及 0 后斜率为 1+κa=${fmt(1 + v.kappa * v.a, 2)}（>1，发散）` }
        : pinned ? { label: '根 ρ（E7，规则下）', value: fmt(rho, 3), tone: '', note: '不适用：r 被钉住，路径不由规则决定' }
        : { label: '根 ρ（E7）', value: fmt(rho, 3), tone: stable ? 'good' : 'bad', note: stable ? (rho > 0 && rho < 1 ? `半衰期 ${fmt(Math.log(0.5) / Math.log(rho), 2)} 年` : '振荡衰减') : '不稳定：偏离不衰减' },
      { label: '累计 Σy（前 400 期，%·年）', value: zTrans || (!bind && stable) ? fmt(sumY, 2) : zStuck ? '不适用（停在 ZLB 不动点）' : '发散/不适用' },
      { label: '稳态 π（E10，忽略 ZLB）', value: ss == null ? (zDiv || !stable ? '—（不收敛）' : zStuck ? '—（停在 ZLB 不动点）' : '—') : fmt(ss, 2) + '%', note: ss == null ? (!stable ? '不稳定：路径发散，不会到达稳态' : zDiv ? 'ZLB 持续约束/发散：路径发散，无此稳态' : zStuck ? 'ZLB 持续约束：不收敛到规则稳态，停在 π=−r_n' : '钉住/φ≤1 时无此公式') : '' }
    ]);
    msg.textContent = curMsg + (v.zlb ? ' ZLB 开：i<0 的期数以 i=0 代替（线性模型在大偏离处不可信）。' : '');
    // step box
    const pv = v.t === 1 ? t0 : path[v.t - 2];
    stepBox.replaceChildren();
    h('b', null, `第 ${v.t} 期逐步（对账 E7）`, stepBox);
    const ol = h('ol', null, null, stepBox);
    [`① π^e_${v.t} = π_${v.t - 1} = ${fmt(sel.pe, 3)}%`, `② 规则设 i_${v.t} = ${fmt(sel.i, 3)}%${sel.zl ? '（ZLB 绑定）' : ''}`, `③ r_${v.t} = i − π^e = ${fmt(sel.r, 3)}%`, `④ IS：y_${v.t} = −a(r − r_n) = ${fmt(sel.y, 3)}%（r_n=${fmt(rnN, 2)}）`, `⑤ PC：π_${v.t} = π^e + κy = ${fmt(sel.pi, 3)}%`, `⑥ 下一期 π^e_${v.t + 1} = ${fmt(sel.pi, 3)}%`].forEach(x => h('li', null, x, ol));
    // table
    tw.replaceChildren();
    const tb = h('table', 'data', null, tw), hr = h('tr', null, null, h('thead', null, null, tb));
    ['t', 'π^e', 'i', 'r', 'y', 'π'].forEach(c => h('th', null, c, hr));
    const body = h('tbody', null, null, tb);
    path.forEach(d => { const tr = h('tr', null, null, body); [d.t, d.pe, d.i, d.r, d.y, d.pi].forEach((c, k) => h('td', null, k === 0 ? String(c) : n3(c), tr)); if (d.t === v.t) tr.style.background = '#1d3043'; });
  }
  const n3 = x => (x < 0 ? '−' : '') + Math.abs(x).toFixed(3);
  redraw();
} }; }

/* ---------- 构成条形（短期 r 不变 vs 中期 r=r_n） ---------- */
const CAL = { c0: 200, c1: 0.6, T: 200, b0: 306, b1: 0.1, b2: 12, G: 250, Yn: 2000 };
function comp(dG, dT, follow) {
  const c = CAL, T = c.T + dT, G = c.G + dG, A = c.c0 - c.c1 * T + c.b0 + G, al = 1 / (1 - c.c1 - c.b1), rn = (A - c.Yn / al) / c.b2;
  const r = follow ? rn : 3, Y = al * (A - c.b2 * r), C = c.c0 + c.c1 * (Y - T), I = c.b0 + c.b1 * Y - c.b2 * r, Sp = Y - T - C, Sg = T - G;
  return { T, G, A, al, rn, r, Y, C, I, Sp, Sg, S: Sp + Sg };
}

const GL = {};
for (let n = 1; n <= 19; n++) GL['R' + n] = ['Relation R' + n, '关系 R' + n, '本课关系总表（手稿）中的第 ' + n + ' 条有向关系。'];
for (let n = 1; n <= 10; n++) GL['M' + n] = ['Mechanism M' + n, '机制 M' + n, '本课因果链清单中的第 ' + n + ' 条机制。'];
for (let n = 1; n <= 14; n++) GL['E' + n] = ['Equation E' + n, '式 E' + n, '本课方程清单中的第 ' + n + ' 个方程（标签对应手稿编号）。'];
Object.assign(GL, {
  'E-1': ['Example E-1', '例 E-1', '本课数值例 E-1：规则下的反通胀（π₀=6）。'],
  'E-2': ['Example E-2', '例 E-2', '本课数值例 E-2：冷火鸡式反通胀（r 钉在 r_n+2 共 4 年）。'],
  E6c: ['Assumption E6c (Lesson 03.2)', '假设 E6c（03.2）', '03.2 的加速论预期假设：π^e = π_{t−1}。'],
  'COVID-19': ['Coronavirus disease 2019', '2019 冠状病毒病', '2020 年起的全球疫情；本页仅指其对 r* 估计方法的影响。'],
  MP: ['Monetary policy (MP) relation', '货币政策（MP）关系', '本课把央行反应函数（利率规则）称为 MP 块；在 02.3 中相当于“政策利率版 LM”。'],
  PC: ['Phillips curve', '菲利普斯曲线', '通胀偏离预期与产出缺口（或失业缺口）之间的关系，见 03.2。'],
  'IS–MP': ['IS–MP plane', 'IS–MP 平面', '以产出缺口 y 为横轴、实际利率 r 为纵轴，画 IS 与 MP 两条线求当期解的图。'],
  HLW: ['Holston–Laubach–Williams model', 'HLW 模型', '用半结构模型估计自然利率 r* 的方法；纽约联储发布其估计（Holston, Laubach & Williams）。'],
  NSA: ['Not seasonally adjusted', '未季节调整', '数据未剔除季节性波动。'],
  FFR: ['Federal funds rate (FEDFUNDS, annual mean)', '联邦基金利率（年均）', '本页表格中 FEDFUNDS 月度序列的年内平均，单位 %。'],
  NY: ['New York (Fed = Federal Reserve Bank of New York)', '纽约', 'NY Fed 指纽约联邦储备银行。'],
  SR: ['Sacrifice ratio', '牺牲比率', '使通胀永久下降 1 个百分点所累计损失的产出；本课为 SR = 1/κ（03.2）。'],
  SIEPR: ['Stanford Institute for Economic Policy Research', '斯坦福经济政策研究所', '本页只用其网页核实 Taylor 规则的“1.5×通胀+0.5×缺口+1”形式。'],
  AD: ['Aggregate demand relation (reduced form)', '总需求关系（简化形式）', '本课指把 IS 与 MP 合并后得到的 y_t 对 π_{t−1} 与冲击的反应：y = [a z − a(φ−1)p]/(1+aφ_y)。'],
  CB: ['Central bank', '央行', '本页上标 cb 表示“央行的估计值”。'],
  UNRATE: ['Civilian Unemployment Rate (FRED id)', '失业率（FRED 系列号）', '月度、季调，%；本页取年均值。']
});

Atlas.register({
  id: '03.4',
  gloss: GL,
  summary: '把三块拼成一个会走路的模型：MP 规则定名义利率、IS 把实际利率变成产出缺口、PC 把缺口变成通胀，通胀再成为下一期的预期。先把一个期间内的时序看清，再用一阶差分方程回答：什么冲击会怎样走回中期均衡、央行误判中性利率 r_n 会怎样、货币为何在中期中性、赤字削减为何在中期只改变构成、ZLB 为何失稳；最后用 1978–2025 美国数据读它能解释什么、不能解释什么。',
  objectives: [
    '写出 IS、MP、PC 三块的方程并标明每块的性质（均衡 / 政策行为 / 行为+经验），画出一个期间内 ①–⑥ 的时序',
    '定义中期均衡（y=0, π=π^e, r=r_n），从 IS 推出中性实际利率 r_n，并说明任何需求冲击等价于 r_n 的移动',
    '推导 p_t = ρ p_{t−1} + 冲击 的一阶差分方程，给出稳定条件（φ>1 且 g<2）、收敛速度，并计算反通胀的累计产出损失',
    '运行并解释货币紧缩/放松、财政扩张/紧缩、反通胀（渐进 vs 冷火鸡）、央行误判 r_n、ZLB 通缩螺旋',
    '说清“货币在中期中性”与“赤字削减在中期改变构成而非产出”的精确含义与限度',
    '用 1978–1987 与 2018–2025 的 FRED / CBO / 纽约联储数据读“实际利率 vs r*”“缺口 vs 通胀变化”，并知道哪些结论不能下',
    '列出模型做不了的事：ZLB 下的非常规政策、金融摩擦、滞后性、预期变化、供给冲击、r_n 的不可观测'
  ],
  prerequisites: ['02.3', '03.2'],
  blanchard: 'Blanchard《Macroeconomics》8e 讲授的“把各市场合起来：从短期到中期”主题范围（出版社目录列有相关章名；本课未查阅教材正文，章节号与各节标题未验证，故不写章节号）。本页的记号（y, κ, a, r_n, φ, ν）与推导步骤是按标准教材做法自行写出，不是教材原文转录；教材中 IS-LM-PC 的具体记号、是否令央行直接设定实际利率等，均未验证。',
  sections: [
    /* ================= 1. 总览 ================= */
    { id: 'map', title: '整体地图：三块如何拼成一个动态系统', lead: '一个期间内：MP 规则定名义利率 i，减去预期通胀得到实际利率 r；IS 把 r 变成产出缺口 y；PC 把 y 变成通胀 π；π 成为下一期的预期。三块加起来，才有“冲击之后经济怎么走回去”。',
      blocks: [
        { type: 'text', paragraphs: [
          '先看图：**左块 MP**（央行规则，政策行为）、**中块 IS**（商品市场均衡）、**右块 PC**（价格行为，来自 03.2）。方框副标题里的 ①–⑥ 就是一个期间内的先后次序。点击任何方框或箭头读解释；用上方“视图”按钮可只看稳定回路、不稳定回路或冲击入口。',
          '本课刻意不展开（推迟的内容）：预期怎样形成与去锚定、供给冲击 → 03.3（本课取 π^e_t = π_{t−1}，最简后顾）；货币规则与可信度 → 07.1；债务可持续性 → 07.2；ZLB 下的非常规政策 → 07.3；开放经济 → 06.4；资本积累使 Y_n 变化 → 04.1。Y_n 在本课固定；“中期”= 资本、技术、Y_n 不变的期限。',
          '**所有数值参数都是本课自己的示意（03.4 baseline）**，与 02.3 的 b0=400、b2=20 不同，不得混用。记号提醒：PC 斜率 κ（本课，= 03.2 的 α_w×γ）、乘数 α、IS 的利率敏感度 a，是三个不同的量；03.2 里的 PC 斜率在本课记作 α_w，以免与乘数 α 混淆。'] },
        jump('相关课程（点击跳转）：', ['02.3', '03.2', '03.3', '07.1', '07.3', '06.4']),
        { type: 'diagram', title: '三块总览：MP → r → IS → y → PC → π → π^e', question: '一个期间内，信息按什么次序流动？哪些环是稳定的负反馈，哪些在 φ<1 或实际利率被钉住时变成不稳定的正反馈？',
          w: 800, h: 560, fontSize: 15,
          layers: [{ id: 'all', label: '全部', hint: '全部关系。' }, { id: 'stable', label: '稳定回路（φ>1）', hint: 'π 偏高 → i 升幅大于 π → r↑ → y↓ → π↓。' }, { id: 'unstable', label: '不稳定回路（i 固定或 φ<1）', hint: 'π↑ → π^e↑ → r↓ → y↑ → π↑。' }, { id: 'shocks', label: '冲击与锚', hint: '冲击移动 r_n 或规则截距，π* 是名义锚。' }],
          zones: [{ x: 6, y: 30, w: 264, h: 515, label: 'MP 块：央行规则（政策）' }, { x: 280, y: 30, w: 250, h: 515, label: 'IS 块：商品市场（均衡）' }, { x: 540, y: 30, w: 254, h: 515, label: 'PC 块：价格（行为+经验）' }],
          nodes: [
            { id: 'pistar', x: 70, y: 90, w: 112, label: '通胀目标 π*', kind: 'policy', layers: ['all', 'shocks'], goto: 'mp', info: { what: '央行的长期通胀目标，在规则里是名义锚。本课取 2%（示意；美联储公开的长期目标是 PCE 通胀 2%，见来源）。', formula: 'i = r_n^cb + π* + φ(π^e − π*) + …', sign: '给定 π^e：∂i/∂π* = 1−φ（φ>1 时为负，目标上调使 i 下降）；稳态 π^e=π* 同步上升时 i 随之 +1（i_ss = r_n+π*）', assumption: '规则含锚，且 φ>1；锚决定中期通胀的水平。', counter: '目标不可信时，π^e 不再跟随 π*（03.3、07.1）。' } },
            { id: 'nu', x: 205, y: 90, w: 112, label: '政策冲击 ν', kind: 'shock', layers: ['all', 'shocks'], goto: 'dyn', info: { what: '规则截距的外生变动：ν>0 为货币紧缩，ν<0 为放松。', formula: 'ν_t（pp）', sign: 'ν↑ → i↑', horizon: '即时', assumption: '外生；可一次性或永久。', example: '例 A：ν₁=+2；例 B：永久 ν=−1。', counter: '现实中的“冲击”往往是对 r_n 的误判，而不是随机截距（M8）。' } },
            { id: 'mp', x: 138, y: 195, w: 232, label: 'MP：泰勒型规则', sub: '② 设 i_t', kind: 'policy', layers: ['all', 'stable', 'shocks'], goto: 'mp', info: { what: '央行反应函数：对通胀偏离与产出缺口作出反应的名义利率规则；货币量 M 内生，只是副产品。', formula: 'i_t = r_n^cb + π* + φ(π^e_t − π*) + φ_y y_t + ν_t', assumption: '行为/政策假设，不是恒等式，也不是教材必然的形式；r_n^cb 是央行对 r_n 的估计。', counter: '02.3 的经典 LM（M 外生、i 内生）是央行不顺应的特例。', pitfall: '“LM 还是向上倾斜的货币需求曲线”——在本课 LM 块就是这条规则。' } },
            { id: 'i', x: 138, y: 330, w: 170, label: '名义政策利率 i_t', kind: 'var', layers: ['all', 'stable', 'unstable', 'shocks'], info: { what: '央行直接设定的短期名义利率（美国对应联邦基金利率）。', formula: 'i ≥ 0（ZLB）', horizon: '即时', assumption: '央行能把 i 设到规则值；i<0 被零下限阻止（E11）。', counter: '规则值为负时 i 只能取 0，模型因此可能失稳（§ZLB）。' } },
            { id: 'pe', x: 138, y: 470, w: 232, label: '预期通胀 π^e_t', sub: '① = π_{t−1}（给定）', kind: 'var', layers: ['all', 'stable', 'unstable'], goto: 'dyn', info: { what: '本课用最简后顾预期：本期预期 = 上期实现的通胀；也对应央行只能看到已实现通胀的信息约束。', formula: 'π^e_t = π_{t−1}', assumption: '行为/简化假设（加速论，03.2 E6c）；预期形成是 03.3 的主题。', counter: '锚定预期时系数小于 1，反馈环被切断。' } },
            { id: 'shock', x: 405, y: 90, w: 222, label: '需求冲击：G、T、信心、风险溢价 x', kind: 'shock', layers: ['all', 'shocks'], goto: 'is', info: { what: '任何改变自发支出 A 的因素；在模型里等价于 r_n 的移动。', formula: 'ΔA → Δr_n = ΔA÷b2', sign: 'G↑、信心↑、x↓ → r_n↑；T↑ → r_n↓', horizon: '即时到中期', assumption: 'Y_n 固定、IS 线性。', example: '财政扩张 ΔG=+24 → r_n 由 3 升到 5。', counter: '开放经济中部分被净出口吸收（06.4）。' } },
            { id: 'rn', x: 405, y: 200, w: 200, label: '中性实际利率 r_n', kind: 'var', layers: ['all', 'shocks'], goto: 'is', info: { what: '使 y=0 的实际利率，由 IS 在 Y_n 处解出；不是央行的目标，而是模型内的均衡定义。', formula: 'r_n = (A − Y_n/α)/b2', assumption: '基准 r_n=3；现实中的 r*（如 HLW）只是对它的估计。', counter: '不可观测，估计依赖模型与样本（§数据）。' } },
            { id: 'is', x: 405, y: 315, w: 232, label: 'IS：y_t = −a(r_t − r_n)', sub: '④ 求 y_t', kind: 'market', layers: ['all', 'stable', 'unstable', 'shocks'], goto: 'is', info: { what: '商品市场均衡的缺口形式：实际利率高于 r_n 时产出缺口为负。', formula: 'y = −a(r − r_n)，a = 100·α·b2/Y_n = 2.0', sign: '负：r↑ → y↓', horizon: '本模型取同期（现实有数季滞后）', assumption: '封闭；线性；一期内乘数完全实现；参数示意。', counter: '利率弹性小（a 小）或信贷渠道主导时，r 对 y 的影响不同（02.4）。' } },
            { id: 'r', x: 405, y: 450, w: 232, label: '实际利率 r_t = i_t − π^e_t', sub: '③', kind: 'var', layers: ['all', 'stable', 'unstable'], goto: 'is', info: { what: '事前（ex ante）实际利率：名义利率减去预期通胀（Fisher 近似）。IS 用的是它，而不是事后实际利率。', formula: 'r = i − π^e（精确：1+r = (1+i)/(1+π^e)）', assumption: '近似式在高利率、高通胀时误差不可忽略；本课路径一律按近似式。', counter: '事后 r（用实现的 π）≠ 事前 r；表格里用 π_{t−1} 只是后顾代理。' } },
            { id: 'y', x: 665, y: 200, w: 180, label: '产出缺口 y_t', kind: 'var', layers: ['all', 'stable', 'unstable', 'shocks'], goto: 'is', info: { what: '实际产出相对自然产出 Y_n 的百分比偏离：y = 100(Y−Y_n)/Y_n。', formula: 'y ≡ 100(Y − Y_n)/Y_n', assumption: '定义；Y_n 不可观测，缺口依赖估计（CBO），会修订。', counter: '真实数据里 y 为估计量，见数据一节的局限。' } },
            { id: 'pc', x: 665, y: 320, w: 232, label: 'PC：π_t − π^e_t = κ y_t', sub: '⑤ 求 π_t', kind: 'market', layers: ['all', 'stable', 'unstable', 'shocks'], goto: 'pc', info: { what: '03.2 的菲利普斯曲线（产出缺口形式）：缺口为正时通胀高于预期。', formula: 'π − π^e = κ y + ε，κ = α_w γ = 0.25（示意）', sign: '正：y↑ → π↑', horizon: '数季到数年（本模型同期）', assumption: '线性；ε 留给 03.3；κ 现实中较小且时变。', counter: '2021–25 的数据与后顾 PC 不符（数据一节）。' } },
            { id: 'pi', x: 665, y: 470, w: 180, label: '通胀 π_t', sub: '⑥ → 下一期 π^e', kind: 'outcome', layers: ['all', 'stable', 'unstable', 'shocks'], goto: 'dyn', info: { what: '本期实现的通胀；一期后成为 π^e_{t+1}。', formula: 'π_t = π^e_t + κ y_t', assumption: '后顾预期下 π_t − π_{t−1} = κ y_t。', counter: '中期 π=π^e 只是条件，水平由规则里的锚 π* 决定（E6、E10）。' } }
          ],
          edges: [
            { id: 'pistar_mp', from: 'pistar', to: 'mp', kind: 'policy', label: '锚', layers: ['all', 'shocks'], info: { what: '目标 π* 进入规则：当 π^e=π* 且 y=0 时，规则给出 i = r_n^cb + π*。', sign: '给定 π^e：1−φ（φ>1 时为负）；稳态中 π^e=π* 同步上升时 +1', assumption: '央行把目标写进反应函数。', counter: '目标不被相信时该锚无力。' } },
            { id: 'nu_mp', from: 'nu', to: 'mp', kind: 'policy', label: '+ν', layers: ['all', 'shocks'], info: { what: '政策冲击抬高（或压低）规则给出的 i。', sign: '+', horizon: '即时', assumption: 'ν 外生。', counter: '永久 ν 改变的是稳态通胀水平 −ν/(φ−1)，不是实际变量（E10）。' } },
            { id: 'pe_mp', from: 'pe', to: 'mp', kind: 'policy', label: '+φ', via: [[262, 440], [262, 230]], labelAt: 0.5, layers: ['all', 'stable'], info: { what: '预期（上期）通胀高于目标时，规则抬高 i；φ>1 时 i 的升幅大于 π 的升幅，实际利率上升。', formula: 'Δi = φ Δπ^e', sign: '+φ（对 r：φ−1）', horizon: '即时', assumption: 'φ>1 为稳定条件（泰勒原则的本模型形式）。', counter: '央行忽视通胀（φ≤1）时不稳定（R6、E8）。' } },
            { id: 'y_mp', from: 'y', to: 'mp', kind: 'policy', label: '+φ_y', via: [[665, 250], [300, 250]], labelAt: 0.86, layers: ['all', 'stable'], info: { what: '产出缺口为正（过热）时规则抬高 i。', formula: 'Δi = φ_y y', sign: '+', horizon: '即时', assumption: '同期反应；y 与 i 联立求解（E7 步骤 3–4）。', counter: '央行只盯通胀时 φ_y=0；真实央行看到的 y 是估计量。' } },
            { id: 'mp_i', from: 'mp', to: 'i', kind: 'policy', label: '', layers: ['all', 'stable', 'shocks'], info: { what: '央行按规则设定 i；货币量 M 由此内生，M = P·Y·L(i)。', formula: 'i_t = 规则值（且 ≥ 0）', assumption: '央行能随意设定短期利率（02.2）。', counter: '规则值为负时被 ZLB 截断。' } },
            { id: 'i_r', from: 'i', to: 'r', kind: 'identity', label: '+1', labelAt: 0.25, layers: ['all', 'stable', 'unstable'], info: { what: 'Fisher 恒等：π^e 给定时，i 上升一点，r 上升一点。', formula: 'r = i − π^e', sign: '+1', horizon: '即时', assumption: 'π^e 本期固定（后顾）。', counter: '若 π^e 同步上升（新费雪效应），r 升得更少。' } },
            { id: 'pe_r', from: 'pe', to: 'r', kind: 'identity', label: '−1', layers: ['all', 'stable', 'unstable'], info: { what: 'i 给定时，预期通胀越高，实际利率越低。', formula: '∂r/∂π^e = −1（i 固定）', sign: '−1', horizon: '即时', assumption: 'i 不变（央行不反应）。', counter: '央行同时抬高 i 则这条边被抵消，r 的净变化为 φ−1。', example: '“实际利率被通胀侵蚀”（1970s 的叙述）。' } },
            { id: 'r_is', from: 'r', to: 'is', kind: 'causal', label: '−a', layers: ['all', 'stable', 'unstable'], info: { what: '实际利率抬高压低投资（及部分消费），再经乘数放大，使产出缺口为负。', formula: 'y = −a(r − r_n)', sign: '负', horizon: '数季到一年（本模型同期）', assumption: 'a>0；02.3 的 I(Y, r) 与乘数。', counter: 'a 小或信贷渠道主导时弱（02.4）。', example: '1981–82 的高实际利率与深度缺口（数据一节）。' } },
            { id: 'rn_is', from: 'rn', to: 'is', kind: 'causal', label: '', layers: ['all', 'shocks'], info: { what: '同一个 r 下，r_n 越高（需求越强），y 越高：IS 以 r − r_n 的形式含有 r_n。', formula: '∂y/∂r_n = +a', sign: '+', horizon: '中期', assumption: 'Y_n 固定、IS 线性。', counter: 'ZLB 下 r 不能随 r_n 变化时，短期结果不同。' } },
            { id: 'shock_rn', from: 'shock', to: 'rn', kind: 'causal', label: '± ΔA÷b2', layers: ['all', 'shocks'], info: { what: '需求冲击经自发支出 A 改变 r_n：ΔG=+24 → Δr_n=+2；ΔT=+24 → Δr_n=−1.2。', formula: 'Δr_n = ΔA÷b2', sign: 'G↑ +；T↑ −（系数 c1）', horizon: '中期', assumption: '封闭、线性、Y_n 固定。', counter: '债务/李嘉图等价会改变 T 的效应（07.2）。' } },
            { id: 'is_y', from: 'is', to: 'y', kind: 'causal', label: '', layers: ['all', 'stable', 'unstable', 'shocks'], info: { what: 'IS 给出本期的产出缺口 y_t。', formula: 'y_t = −a(r_t − r_n)', horizon: '同期', assumption: '一期内乘数完全实现。', counter: '真实调整有滞后，本模型把它压缩成同期。' } },
            { id: 'y_pc', from: 'y', to: 'pc', kind: 'causal', label: '', layers: ['all', 'stable', 'unstable', 'shocks'], info: { what: '缺口为正使通胀高于预期，为负使通胀低于预期。', formula: 'π − π^e = κ y', sign: '+', horizon: '数季到数年', assumption: 'κ>0；线性（03.2）。', counter: 'PC 平坦（κ 小）或非线性时传导变弱。', example: '1981–83 的负缺口伴随通胀下降。' } },
            { id: 'pe_pc', from: 'pe', to: 'pc', kind: 'causal', label: '+1', via: [[405, 395], [540, 395]], labelAt: 0.82, layers: ['all', 'stable', 'unstable'], info: { what: '预期通胀以系数 1 进入 PC：缺口为零时 π=π^e。', formula: 'π = π^e + κ y', sign: '+1', horizon: '合同期', assumption: '无货币幻觉。', counter: '锚定预期时系数对近期通胀小于 1（03.3）。' } },
            { id: 'pc_pi', from: 'pc', to: 'pi', kind: 'causal', label: '', layers: ['all', 'stable', 'unstable', 'shocks'], info: { what: 'PC 决定本期实现的通胀 π_t。', formula: 'π_t = π^e_t + κ y_t', horizon: '同期', assumption: '供给冲击 ε=0（03.3）。', counter: '供给冲击使 π 偏离而 y 不变（R18）。' } },
            { id: 'pi_pe', from: 'pi', to: 'pe', kind: 'feedback', label: '下一期 +1', via: [[665, 520], [138, 520]], layers: ['all', 'stable', 'unstable'], info: { what: '本期通胀成为下一期的预期通胀：把一期系统变成动态系统的反馈。', formula: 'π^e_{t+1} = π_t', sign: '+1', horizon: '一期', assumption: '后顾预期。', counter: '锚定预期时系数小于 1（03.3）。', example: '1970s 通胀螺旋的机制之一。' } }
          ] },
        { type: 'details', summary: '展开：关系总表（R1–R19，方向、类型、符号、期限、假设与例外）', blocks: [
          { type: 'table', title: '本课 19 条有向关系', head: ['#', '从 → 到', '类型', '符号 / 期限', '假设与例外'], rows: [
            ['R1', '政策利率 i↑ → 实际利率 r↑（π^e 给定）', '恒等（Fisher）', '+；即时', 'π^e 当期固定。例外：π^e 同步上升（预期去锚定/新费雪效应）则 r 升得更少。'],
            ['R2', 'r↑ → 产出缺口 y↓', '行为', '−；本模型取同期（现实数季到一年）', '02.3 的 I(Y,r) 与乘数，a>0。例外：利率弹性小或信贷渠道主导（02.4）。'],
            ['R3', 'y↓ → 通胀变化 (π−π^e)↓', '行为（PC）', '+；数季到数年', 'κ>0、线性。例外：PC 平坦、非线性、供给冲击（03.2）。'],
            ['R4', 'π_t↑ → π^e_{t+1}↑', '行为（预期形成）', '+，系数 1；一期', '后顾预期。例外：锚定预期时系数<1（03.3）。'],
            ['R5', 'π^e↑ → r↓（i 给定）', '恒等', '−；即时', 'i 不变。例外：央行同时提高 i。'],
            ['R6', 'π↑ → π^e↑ → r↓ → y↑ → π↑', '正反馈', '+；多期', 'i 固定或 φ<1。例外：φ>1 时央行把 r 抬起，反馈变负。'],
            ['R7', 'π_{t−1}↑ → i↑（规则）', '政策', '+φ；即时', '规则。例外：央行忽视通胀。'],
            ['R8', 'π_{t−1}↑ → r↑（若 φ>1）', '政策+恒等', '+(φ−1)；即时', 'φ>1。例外：φ<1 时 r↓，不稳定。'],
            ['R9', 'y↑ → i↑（φ_y）', '政策', '+；即时', '同期反应。例外：央行只盯通胀（φ_y=0）。'],
            ['R10', 'R7/R8 → r → y → π：π 偏高 → r↑ → y↓ → π↓', '负反馈（稳定回路）', '−；多期', 'φ>1。例外：滞后过长会振荡（ρ<0）。'],
            ['R11', 'G↑（或 T↓、信心↑、x↓）→ A↑ → r_n↑', '行为/均衡', '+；中期', 'Y_n 固定、IS 线性。例外：ZLB 下 r 不能随 r_n 变化时短期不同。'],
            ['R12', 'r_n↑ 而央行不跟（r 不变）→ y↑ → π 加速', '政策失误', '+；数年', '央行不知 r_n。例外：央行学习 r_n（本课未建模）。'],
            ['R13', 'r_n↑ 且央行跟（r=r_n）→ Y=Y_n，I 被挤出', '均衡', 'I−，G+；中期', '封闭、Y_n 固定、S=I。例外：开放经济由净出口吸收（06.4）；长期资本积累（04.1）。'],
            ['R14', 'G↓（赤字削减）→ r_n↓ → 若央行同降 r → I↑', '均衡', 'I+；中期', '同上。例外：央行不降/降不到（ZLB）→ 衰退。'],
            ['R15', '永久 ν<0（货币扩张）→ 稳态 π↑，y、r 不变', '均衡（中性）', 'π+；多年', '规则含锚、φ>1。例外：滞后性/可信度改变 π* 本身。'],
            ['R16', 'ZLB：π↓ → r=−π^e↑ → y↓ → π↓', '正反馈（通缩螺旋）', '+；多期', 'i=0、后顾预期。例外：预期锚定（03.3）；非常规政策（07.3）。'],
            ['R17', 'y<0 持续 → u_n↑ / Y_n↓（滞后性）', '经验/行为', '−（对 Y_n）；多年', '滞后性存在。例外：有的衰退无此效应；2008 后的争议未在本课验证。'],
            ['R18', '供给冲击 ε↑ → π↑（y 不变）→ 央行抬 r → y↓', '行为+政策', '+；数季', 'ε 外生，见 03.3。例外：预期锚定则 π^e 不动。'],
            ['R19', 'r_n 不可观测 → 央行用估计 r_n^cb；误差 Δ → 稳态 π=π*+Δ/(φ−1)', '均衡', '±；多年', '线性、规则固定。例外：央行在线学习修正。']
          ] }] },
        { type: 'details', summary: '展开：概念清单（定义、类型、恒等/行为）', blocks: [
          { type: 'table', title: '本课术语', head: ['术语', '英文 / 记号', '定义', '类型 / 性质'], rows: [
            ['产出缺口', 'output gap, y', 'y ≡ 100(Y−Y_n)/Y_n（% of Y_n）；y>0 过热，y<0 衰退', '比率；定义（Y_n 需估计）'],
            ['自然产出', 'natural output, Y_n', '与自然失业率 u_n 对应、π=π^e 时的产出（03.2）；不可观测', '流量；模型内均衡定义'],
            ['名义政策利率', 'policy rate, i', '央行直接设定的短期名义利率', '价格；政策'],
            ['实际利率（事前）', 'real rate, r = i − π^e', 'Fisher 近似；用预期通胀', '价格；定义'],
            ['预期通胀 / 通胀 / 目标', 'π^e, π, π*', 'π^e_t = π_{t−1}（后顾，最简）；π 为价格水平变化率；π* 为锚', '比率；行为 / 定义 / 政策'],
            ['中性（自然）实际利率', 'neutral real rate, r_n（文献中常记 r*）', '使 y=0 的实际利率：r_n = [A − Y_n/α]/b2', '价格；均衡（模型内）；估计值属经验'],
            ['自发支出', 'autonomous spending, A', 'A ≡ c0 − c1·T + b0 + G（含信心、风险溢价的变动）', '流量；定义'],
            ['利率敏感度 a', 'sensitivity of the gap', 'a = 100·α·b2/Y_n：r 升 1 pp，y 降 a 个百分点', '无量纲；合成参数'],
            ['斜率 κ', 'PC slope', 'κ = α_w γ，示意 0.25（pp 每 %）', '无量纲；行为参数'],
            ['泰勒型规则', 'Taylor-type rule', '含 φ（对通胀偏离）、φ_y（对缺口）、ν（冲击）的反应函数', '政策/行为'],
            ['中期均衡', 'medium-run equilibrium', 'y=0，π=π^e，r=r_n；资本、技术、Y_n 不变', '均衡条件'],
            ['货币中性', 'neutrality of money', '永久的货币政策变动在中期只改变名义变量', '模型性质'],
            ['财政紧缩 / 赤字', 'fiscal consolidation / G−T', '以 G↓ 或 T↑ 削减预算赤字；本课忽略利息与转移', '政策 / 流量'],
            ['国民储蓄', 'national saving, S = S_p + S_g', '封闭经济 S=I；S_p=Y−T−C；S_g=T−G', '流量；恒等'],
            ['零下限', 'zero lower bound', 'i ≥ 0', '约束'],
            ['滞后性', 'hysteresis', '衰退永久降低 Y_n（或抬高 u_n）', '经验/行为（争议）']
          ] }] }
      ] },

    /* ================= 2. IS 块 ================= */
    { id: 'is', title: 'IS 块：从 02.3 的 IS 到“缺口形式”与中性利率 r_n', lead: '把 02.3 的 IS 写成对 Y_n 的偏离：y = −a(r − r_n)。r_n 是使 y=0 的实际利率；任何需求冲击都只是 r_n 的移动。',
      blocks: [
        { type: 'text', paragraphs: [
          '本课的 IS 复用 02.3 的线性形式，但把政策利率换成**实际利率 r**（Fisher：r = i − π^e，**恒等/定义**，近似式）。参数是本课的示意基准：c0=200，c1=0.6，T=200，b0=306，b1=0.1，b2=12，G=250，Y_n=2000（与 02.3 不同）。',
          '性质区分：消费、投资函数是**行为假设**；Y = C+I+G 与 y 的定义是**恒等/定义**；IS 与 r_n 是**均衡条件/均衡定义**；现实中的 r* 是对 r_n 的**经验估计**。'] },
        { type: 'equation', kind: 'identity', title: 'E1 Fisher 关系（定义）', lines: ['r_t = i_t − π^e_t    （精确：1 + r = (1 + i)/(1 + π^e)）'], symbols: [{ sym: 'r', meaning: '事前实际利率', unit: '%/年' }, { sym: 'i', meaning: '名义政策利率', unit: '%/年' }, { sym: 'π^e', meaning: '预期通胀', unit: '%/年' }], note: '近似误差约为 r·π^e 量级（二阶），高通胀、高利率（如 i=11%、π^e=6%）时不可忽略；本课路径一律按近似式 r=i−π^e 计算。事前 r（用 π^e）≠ 事后 r（用实现的 π）：IS 用前者。' },
        { type: 'derivation', title: 'E2 由 02.3 的 IS 推出缺口形式（基准数值对账）', assumptions: ['封闭经济；c1+b1<1；I 不依赖 π^e 之外的预期', '一期内乘数完全实现（本课简化，不含 02.3 的商品市场调整滞后）', '线性近似，|r−r_n| 不大；I≥0；y 在 ±10% 内'],
          steps: [
            { expr: 'Y = C + I + G = c0 + c1(Y − T) + b0 + b1 Y − b2 r + G', why: '恒等式 + 行为方程（02.3 E1–E3，以 r 代替 i）' },
            { expr: 'Y = α(A − b2 r)，A = c0 − c1 T + b0 + G，α = 1/(1 − c1 − b1)', why: '解出 Y；α=1/0.3=10/3' },
            { expr: 'A = 200 − 120 + 306 + 250 = 636；Y = (636 − 12 r)/0.3 = 2120 − 40 r', why: '代入基准参数' },
            { expr: '令 Y = Y_n = 2000 ⇒ r_n = (636 − 0.3×2000)/12 = 36/12 = 3', why: 'r_n 的定义' },
            { expr: 'Y − Y_n = −α b2 (r − r_n) = −40(r − r_n)', why: '两式相减' },
            { expr: 'y_t = −a(r_t − r_n)，a = 100·α b2/Y_n = 100×(10/3)×12/2000 = 2.0', why: '除以 Y_n 并乘 100' },
            { expr: '对账 r=3：C=200+0.6(2000−200)=1280；I=306+200−36=470；G=250；1280+470+250=2000 ✓', why: '检验' }],
          result: '缺口形式 y = −a(r − r_n)，基准 a=2.0（偏大，仅为数值整洁，非现实估计）、r_n=3。' },
        { type: 'equation', kind: 'equilibrium', title: 'E3 中性实际利率与比较静态', lines: ['r_n ≡ (A − Y_n/α)/b2      含风险溢价 x（02.4）：r_n = (A − Y_n/α)/b2 − x', '∂r_n/∂G = 1/b2；∂r_n/∂T = −c1/b2；∂r_n/∂b0 = 1/b2；∂r_n/∂x = −1'], symbols: [{ sym: 'A', meaning: '自发支出 c0 − c1T + b0 + G', unit: '流量' }, { sym: 'α', meaning: '乘数 1/(1−c1−b1)（02.1），≠ PC 斜率（03.2 记作 α，本课记作 α_w）', unit: '无量纲' }, { sym: 'b2', meaning: '投资对 r 的敏感度', unit: '每 pp' }, { sym: 'x', meaning: '风险溢价', unit: 'pp' }], note: '读法：任何需求冲击 = r_n 的移动。ΔG=+24 ⇒ Δr_n=+2.0（r_n=5）；ΔG=−24 ⇒ r_n=1。若 A 变化 ΔA（Y_n 固定）：y = −a(r − r_n − ΔA÷b2)。r_n 是模型内的均衡定义；HLW 的 r* 是对它的估计（NY Fed 页面原话：the real short-term interest rate expected to prevail when an economy is at full strength and inflation is stable）。' },
        { type: 'chart', title: 'IS–MP 平面：当期 y 与 r 由两条线的交点决定', question: '给定上期通胀偏离 p_e = π^e − π*，IS 线（由 r_n 决定位置）与 MP 线（由规则决定斜率与截距）的交点 y_t 在哪里？φ 与 φ_y 怎样改变斜率？央行不知道 r_n（r_n^cb≠r_n）时交点有什么变化？', w: 760, h: 440,
          x: { min: -8, max: 8, label: '产出缺口 y（%）', digits: 0, ticks: 8 }, y: { min: -2, max: 10, label: '实际利率 r（%）', digits: 0, ticks: 6 },
          controls: [
            { id: 'dG', label: '永久 ΔG（r_n 变化 ΔG/12）', min: -24, max: 24, step: 4, value: 0, digits: 0 },
            { id: 'rcb', label: '央行估计 r_n^cb（%）', min: 0, max: 8, step: 0.5, value: 3, digits: 1 },
            { id: 'pe', label: '上期通胀偏离 p_e = π^e − π*（pp）', min: -4, max: 6, step: 1, value: 2, digits: 0 },
            { id: 'phi', label: 'φ', min: 0.5, max: 3, step: 0.1, value: 1.5, digits: 1 },
            { id: 'phiy', label: 'φ_y', min: 0, max: 1.5, step: 0.1, value: 0.5, digits: 1 },
            { id: 'nu', label: '政策冲击 ν（pp）', min: -3, max: 3, step: 0.5, value: 0, digits: 1 }],
          compute: v => {
            const a = 2, rn = 3 + v.dG / 12, mp = y => v.rcb + (v.phi - 1) * v.pe + v.phiy * y + v.nu, is = y => rn - y / a;
            const ys = (a * (rn - v.rcb - v.nu) - a * (v.phi - 1) * v.pe) / (1 + a * v.phiy), rs = is(ys), pts = f => [[-8, f(-8)], [8, f(8)]];
            return { series: [
              { id: 'is', label: 'IS：r = r_n − y/a', pts: pts(is), labelAt: 'start', labelDy: 22, info: { what: 'IS 线：给定 r_n，实际利率越高，产出缺口越负。斜率 −1/a。', formula: 'r = r_n − y/a', assumption: 'a=2、线性；ΔG 改变 r_n 使线上下平移。', counter: '利率弹性小则线更陡。' } },
              { id: 'mp', label: 'MP：r = r_n^cb + (φ−1)p_e + φ_y y + ν', pts: pts(mp), labelAt: 'end', labelDy: -8, info: { what: 'MP 线：规则决定的实际利率，随 y 上升（斜率 φ_y）；截距含 (φ−1)p_e，故通胀偏高且 φ>1 时线上移。', formula: 'r = r_n^cb + (φ−1)p_e + φ_y y + ν', assumption: '规则用 π^e（=π_{t−1}）；i 不受 ZLB 约束。', counter: 'φ<1 时截距随 p_e 下移，不稳定。' } }],
              hlines: [{ y: rn, label: `r_n=${rn.toFixed(1)}` }],
              marks: (Math.abs(ys) < 7 && rs > -1.5 && rs < 9.5) ? [{ id: 'sol', label: `y=${ys.toFixed(2)}, r=${rs.toFixed(2)}`, x: ys, y: rs, dy: 24, info: { what: '当期解：IS 与 MP 的交点。', formula: 'y = [a z − a(φ−1)p_e]/(1+aφ_y)，z = (r_n − r_n^cb) − ν', assumption: '基准 a=2。', example: '默认值：p_e=2、φ=1.5、φ_y=0.5 ⇒ y=−1，r=3.5。', counter: '该点不是中期均衡：只有 y=0 且 r=r_n 才是。' } }] : [],
              readouts: [{ label: '当期 y（%）', value: ys, digits: 2 }, { label: '当期 r（%）', value: rs, digits: 2 }, { label: '下期通胀变化 κy（pp，κ=0.25）', value: 0.25 * ys, digits: 3 }, { label: 'r − r_n（pp）', value: rs - rn, digits: 2, tone: rs > rn ? 'warn' : '' }],
              message: v.rcb !== rn ? '央行估计的 r_n^cb 与真实 r_n 不同：交点偏离 y=0，这是误判 r_n 的短期后果（后文 E10）。' : '' };
          },
          caption: '示意参数（03.4 baseline），不是估计值。IS 的位置由 r_n 决定；MP 的斜率 φ_y、截距 (φ−1)p_e + r_n^cb + ν。' },
        { type: 'callout', tone: 'pitfall', paragraphs: ['“中性利率 r_n 是央行的选择”是错的：它是 IS 在 Y_n 处决定的实际利率；央行的任务是让 r 贴近 r_n、同时用规则里的锚 π* 钉住通胀。r_n 也不是常数：A、x 变，Y_n 变（04.x），估计值也随模型与样本变。'] },
        { type: 'callout', tone: 'counter', paragraphs: ['边界：IS 为线性近似，只在 |r−r_n| 不大、I≥0 的范围成立；一期内乘数完全实现是简化（02.3 的调整滞后在此被压缩）；开放经济下需求冲击部分被净出口吸收（06.4）；金融摩擦使 x 内生变化（02.4、02.5）。'] }
      ] },

    /* ================= 3. MP 与 PC ================= */
    { id: 'mp', title: 'MP 块：把 LM 换成央行规则（泰勒型）', lead: '02.2 已说明央行直接设定政策利率、货币量内生。于是 IS-LM-PC 里的 LM 块就是央行的反应函数：i 对通胀偏离与产出缺口作出反应。',
      blocks: [
        { type: 'equation', kind: 'behavior', title: 'E4 MP：泰勒型规则（政策/行为假设，不是恒等式）', lines: ['i_t = r_n^cb + π* + φ(π^e_t − π*) + φ_y y_t + ν_t', 'r_t = i_t − π^e_t = r_n^cb + (φ−1) p^e_t + φ_y y_t + ν_t，    p^e_t ≡ π^e_t − π*'], symbols: [{ sym: 'r_n^cb', meaning: '央行对 r_n 的估计（基准 3）', unit: '%' }, { sym: 'π*', meaning: '通胀目标（基准 2，示意）', unit: '%/年' }, { sym: 'φ', meaning: '对通胀偏离的反应（基准 1.5）', unit: '无量纲' }, { sym: 'φ_y', meaning: '对产出缺口的反应（基准 0.5）', unit: '无量纲' }, { sym: 'ν', meaning: '政策冲击/规则截距变动（>0 为紧缩）', unit: 'pp' }], note: '规则用 π^e_t（=π_{t−1}）而不是当期 π_t：避免 π_t 与 y_t 联立，也对应央行只能看到已实现通胀的信息约束（简化假设）。φ=1、φ_y=0 时 r 固定在 r_n^cb；φ→∞ 时盯住通胀。i 受 i≥0（ZLB）约束。' },
        { type: 'text', paragraphs: [
          '**LM 在哪里？** 02.3 的 LM 是货币市场均衡 M/P = Y·L(i)。当央行把 i 设成规则值时它自动满足：M 内生 = P·Y·L(i)。所以本课的 MP 块**就是**政策利率版 LM；货币量 M 的路径只是副产品，本页不画它的数值路径（L(i) 的具体函数形式未提供）。',
          '**历史上的“泰勒规则”**（Taylor 1993，一个特定的政策建议，不是央行必须遵守的公式）的形式是 i = π + 0.5y + 0.5(π−2) + 2 = 1.5π + 0.5y + 1（“1.5 倍通胀 + 0.5 倍缺口 + 1”经斯坦福 SIEPR 页面核实；其中 2% 目标与通胀口径细节本课未读原文）。本课用 r_n^cb=3 是示意，与 Taylor 原版（等价于 r_n^cb=2）不同。',
          '**“泰勒原则”**：名义利率对通胀的反应大于一比一（φ>1），实际利率才会随通胀上升。本课在 E8 里把它变成一个可检验的稳定条件。（该名称的归属本课未核。）'] },
        { type: 'table', title: '三块的类型一览', head: ['块', '方程', '性质', '参数（示意）'], rows: [
          ['Fisher', 'r = i − π^e', '恒等/定义（近似）', '—'],
          ['IS', 'y = −a(r − r_n)', '均衡条件（由行为方程合成）', 'a=2，r_n=3'],
          ['MP', 'i = r_n^cb + π* + φ(π^e−π*) + φ_y y + ν', '政策/行为假设', 'φ=1.5，φ_y=0.5，π*=2，r_n^cb=3'],
          ['PC', 'π − π^e = κ y (+ε)', '行为 + 经验（03.2）', 'κ=0.25，ε=0'],
          ['预期', 'π^e_t = π_{t−1}', '行为/简化假设', '—']] },
        { type: 'callout', tone: 'pitfall', paragraphs: ['“Taylor 规则是央行必须遵守的公式”是误解：它是描述或建议；教材与本课都把它当作央行反应函数的一个行为假设。同样，“LM 还是向上倾斜的货币需求曲线”也不对：02.3 的经典 LM（M 外生）是央行不顺应的特例。'] }
      ] },
    { id: 'pc', title: 'PC 块：直接取自 03.2', lead: 'π_t − π^e_t = κ y_t。把 03.2 的“失业缺口形式”经奥肯定律换成产出缺口，再令 π^e_t = π_{t−1}，就得到 π_t − π_{t−1} = κ y_t。',
      blocks: [
        { type: 'equation', kind: 'behavior', title: 'E5 PC（行为 + 经验；03.2 复用）', lines: ['π_t − π^e_t = κ y_t + ε_t，    κ = α_w γ', 'π^e_t = π_{t−1}  ⇒  π_t − π_{t−1} = κ y_t'], symbols: [{ sym: 'κ', meaning: 'PC 斜率（对产出缺口），基准 0.25', unit: 'pp 每 %' }, { sym: 'α_w', meaning: 'PC 斜率（对失业缺口）：03.2 记作 α，本课记作 α_w，基准 0.5', unit: '无量纲' }, { sym: 'γ', meaning: '奥肯系数（u−u_n = −γ y，u 以 pp、y 以 %），基准 0.5（示意）', unit: '无量纲' }, { sym: 'ε', meaning: '供给冲击项（本课取 0，留给 03.3）', unit: 'pp' }], note: '推导回顾：03.2 的 π − π^e = −α(u − u_n)（本课把 α 记作 α_w）与奥肯 u − u_n = −γ y 合成 π − π^e = α_w γ y（u、π 以百分点计、y 以 % 计；若 u 以小数计则奥肯式带 /100，合成后 κ 需乘 100 才是 pp 每 %）。κ=0.25 沿用 03.2 的示意值；现实中 κ 较小且时变（03.2、03.3）。牺牲比率 SR = 1/κ = 4 %GDP·年 每 pp。' },
        { type: 'callout', tone: 'pitfall', paragraphs: ['记号提醒：**κ**（PC 对产出缺口的斜率）、**α_w**（PC 对失业缺口的斜率，03.2 里记作 α）、**α**（支出乘数 1/(1−c1−b1)=10/3）是三个不同的量；**a**（IS 对实际利率的敏感度，=2）是第四个。'] }
      ] },

    /* ================= 4. 动态 ================= */
    { id: 'dyn', title: '动态：冲击之后怎么走——时序、简化形式与稳定性', lead: '三块合起来是一阶差分方程 p_t = ρ p_{t−1} + 冲击。先自己玩模拟器，再看它背后的代数、稳定条件和累计损失。',
      blocks: [
        dynBlock(),
        { type: 'derivation', title: 'E7 简化形式：AD 关系与一阶差分方程', assumptions: ['线性；规则用滞后通胀 π_{t−1}；r_n,t 与 ν_t 为外生路径', 'p_t ≡ π_t − π*；净需求冲击 z_t ≡ (r_n,t − r_n^cb) − ν_t（需求冲击与政策冲击等价、符号相反）'],
          steps: [
            { expr: 'IS：y_t = −a(r_t − r_n,t)', why: 'E2' },
            { expr: 'MP + Fisher：r_t = r_n^cb + (φ−1)p_{t−1} + φ_y y_t + ν_t', why: 'E4，π^e_t=π_{t−1}' },
            { expr: 'y_t = −a[(r_n^cb − r_n,t) + (φ−1)p_{t−1} + φ_y y_t + ν_t] = a z_t − a(φ−1)p_{t−1} − aφ_y y_t', why: '把 2 代入 1；y_t 同时出现在两边' },
            { expr: 'y_t = [a z_t − a(φ−1) p_{t−1}] / (1 + aφ_y)', why: '解出 y_t（AD 关系）。基准：a/(1+aφ_y)=2/2=1，a(φ−1)/(1+aφ_y)=0.5，故 y_t = z_t − 0.5 p_{t−1}' },
            { expr: 'PC：p_t = p_{t−1} + κ y_t', why: 'E5' },
            { expr: 'p_t = ρ p_{t−1} + κ a z_t/(1+aφ_y)，ρ = 1 − κ a(φ−1)/(1+aφ_y)', why: '代入。基准 ρ = 1 − 0.25×0.5 = 0.875，冲击项 = 0.25 z' }],
          result: '基准：y_t = z_t − 0.5 p_{t−1}；p_t = 0.875 p_{t−1} + 0.25 z_t。' },
        { type: 'derivation', title: 'E8 稳定性与收敛速度', assumptions: ['一阶差分方程 p_t = ρ p_{t−1} + s_t；φ_y ≥ 0', '本节结论是模型内的数学结论，不是现实估计'],
          steps: [
            { expr: '稳定 ⇔ |ρ| < 1 ⇔ 0 < g ≡ κ a(φ−1)/(1+aφ_y) < 2', why: 'ρ = 1 − g（本页用 g 表示回路增益，避免与政府购买 G 混淆）' },
            { expr: 'φ>1 ⇒ g>0 ⇒ ρ<1：偏离衰减（泰勒原则的本模型形式：i 的升幅大于 π 的升幅，r 才上升，负反馈 R10）', why: '' },
            { expr: 'φ<1 ⇒ ρ>1：例 φ=0.8：ρ = 1 − 0.25×2×(−0.2)/(1+2×0.5) = 1.05，缓慢发散（R6 正反馈）', why: '' },
            { expr: 'g>1 ⇒ ρ<0（振荡）；g>2 发散（“过度反应”）；基准 g=0.125 远在安全区', why: '' },
            { expr: '半衰期 = ln 0.5 / ln ρ = 5.19 年（基准 ρ=0.875）', why: '示意参数的产物，不是现实估计' },
            { expr: 'φ=1 且 φ_y=0（r 固定）⇒ ρ=1：p 为单位根，“任何通胀水平都是中期均衡”，初始偏离永不衰减', why: '' }],
          result: '稳定条件 φ>1（且 g<2）；基准半衰期约 5.2 年（示意）。' },
        { type: 'chart', title: '稳定区域：回路增益与根 ρ 随 φ 的变化', question: 'φ 在哪个区间 |ρ|<1？φ<1 时为什么不稳定？κ、a、φ_y 如何改变收敛速度？', w: 760, h: 400,
          x: { min: 0, max: 3, label: '规则对通胀的反应 φ', digits: 1, ticks: 6 }, y: { min: -1.5, max: 2, label: '根 ρ = 1 − κa(φ−1)/(1+aφ_y)', digits: 1, ticks: 7 },
          controls: [{ id: 'k', label: 'κ（示意）', min: 0.05, max: 0.6, step: 0.05, value: 0.25, digits: 2 }, { id: 'a', label: 'a（示意）', min: 0.5, max: 4, step: 0.5, value: 2, digits: 1 }, { id: 'py', label: 'φ_y', min: 0, max: 1.5, step: 0.1, value: 0.5, digits: 1 }, { id: 'f', label: '当前 φ', min: 0.5, max: 3, step: 0.1, value: 1.5, digits: 1 }],
          compute: v => { const pts = []; for (let f = 0; f <= 3.0001; f += 0.05) pts.push([f, RHO(v.a, v.k, f, v.py)]); const r = RHO(v.a, v.k, v.f, v.py), st = Math.abs(r) < 1;
            return { series: [{ id: 'rho', label: 'ρ(φ)', pts, labelAt: 'start', labelDy: -12, info: { what: '一阶差分方程的根。|ρ|<1 时偏离衰减；φ=1 时 ρ=1（单位根）。', formula: 'ρ = 1 − κ a (φ−1)/(1+aφ_y)', assumption: '线性；规则用滞后通胀；参数示意。', counter: 'g>2 时 ρ<−1 发散（过度反应）；本图 φ≤3 内基准参数不会触及。' } }],
              vlines: [{ x: 1, label: 'φ=1（泰勒原则）' }], hlines: [{ y: 1, label: 'ρ=1' }, { y: -1, label: 'ρ=−1' }],
              marks: [{ id: 'cur', label: `φ=${v.f.toFixed(1)}: ρ=${r.toFixed(3)}`, x: v.f, y: r, dy: -14, info: { what: '当前 φ 下的根。', formula: `ρ = ${r.toFixed(4)}`, example: '基准 φ=1.5 ⇒ ρ=0.875；φ=0.8 ⇒ ρ=1.05。', counter: '这是模型内的数学性质，不是对真实央行 φ 的估计。' } }],
              readouts: [{ label: 'ρ', value: r, digits: 3, tone: st ? 'good' : 'bad' }, { label: '半衰期（年）', value: r > 0 && r < 1 ? Math.log(0.5) / Math.log(r) : '—', digits: 2 }, { label: '回路增益 g = 1 − ρ', value: 1 - r, digits: 3 }],
              message: st ? '' : '|ρ|≥1：偏离不会自行衰减（φ≤1：正反馈；g>2：过度反应）。' }; } },
        { type: 'derivation', title: 'E9 累计产出损失与牺牲比率（路径无关）', assumptions: ['后顾预期 π^e=π_{t−1}、线性 PC、无滞后性'],
          steps: [
            { expr: 'p_t − p_{t−1} = κ y_t', why: 'E5' },
            { expr: 'Σ_{t≥1} y_t = (p_∞ − p_0)/κ', why: '从 p_0 到 p_∞ 求和（望远镜）' },
            { expr: '反通胀：p_∞ = 0，p_0 = π_0 − π* ⇒ Σ y = −p_0/κ', why: '与路径无关' },
            { expr: '基准 κ=0.25，π_0=6，p_0=4：Σ y = −16 %·年；SR = 1/κ = 4 %GDP·年 每 pp（与 03.2 一致）', why: '' },
            { expr: '一次性紧缩（例 A）：p_∞=p_0=0 ⇒ Σ y = 0；但价格水平永久降低 Σ p = p_1/(1−ρ) = −0.5/0.125 = −4%', why: '' }],
          result: '在 π^e=π_{t−1} 下，快慢反通胀的累计代价相同（线性）。“快速反通胀代价更小”（Ball 1994 等）需要预期或 PC 偏离此假设；本页不引用 Ball 的具体数值（未验证）。' },
        { type: 'details', summary: '展开：手稿的完整数值例（A 到 G），每一例都可用上面的模拟器复现', blocks: [
          { type: 'text', paragraphs: ['全部为**示意**。基准：c0=200，c1=0.6，T=200，b0=306，b1=0.1，b2=12，G=250，Y_n=2000 ⇒ α=10/3，A=636，r_n=3，a=2.0；κ=0.25；π*=2；r_n^cb=3；φ=1.5，φ_y=0.5。起点 t=0：π_0=2，y_0=0，r=3，i=5，C=1280，I=470。路径用 y_t = z_t − 0.5 p_{t−1}，p_t = p_{t−1} + 0.25 y_t 手算可复现。'] },
          { type: 'table', title: '例 A 一次性货币紧缩 ν₁=+2（z₁=−2）', head: ['t', 'π^e', 'i', 'r', 'y', 'π'], rows: [['1', '2.000', '6.000', '4.000', '−2.000', '1.500'], ['2', '1.500', '4.375', '2.875', '+0.250', '1.5625'], ['3', '1.5625', '4.4531', '2.8906', '+0.2188', '1.6172'], ['4', '1.6172', '4.5215', '2.9043', '+0.1914', '1.6650'], ['5', '1.6650', '4.5813', '2.9163', '+0.1675', '1.7069'], ['6', '1.7069', '4.6336', '2.9267', '+0.1465', '1.7435'], ['8', '1.7756', '4.7195', '2.9439', '+0.1122', '1.8037'], ['12', '1.8685', '4.8356', '2.9671', '+0.0658', '1.8849']], note: '核对 t=2：i = 3+2+1.5(−0.5)+0.5×0.25 = 4.375；r = 2.875；y = −2(2.875−3) = 0.25。累计 Σ_{t=1}^{12}(π_t−2) = −3.194；极限 −4.0（价格水平永久低约 4%）；Σ y（至无穷）= 0。紧缩的实际代价（−2%）一年内出现，之后规则让 r 略低于 r_n 把 π 推回目标。' },
          { type: 'table', title: '例 B 永久货币放松 ν=−1（z=+1）：p_t = 2(1−0.875^t)', head: ['t', 'i', 'r', 'y', 'π'], rows: [['1', '4.500', '2.500', '+1.000', '2.250'], ['2', '4.8125', '2.5625', '+0.875', '2.4688'], ['5', '5.5345', '2.7069', '+0.5862', '2.9742'], ['12', '6.4245', '2.8849', '+0.2302', '3.5972'], ['20', '6.8023', '2.9605', '+0.0791', '3.8616'], ['80', '6.9999', '3.0000', '0.0000', '4.0000']], note: '稳态：y=0，r=3，π=4，i=7（=r_n+π）。放松的永久后果是更高通胀与更高名义利率，产出与实际利率不变。注意：若永久放松改变了 π* 的可信度，则 φ>1 与后顾预期都会变（03.3）。' },
          { type: 'table', title: '例 C-ii 财政扩张 ΔG=+24，央行不知情（r_n=5，r_n^cb=3，z=+2）', head: ['t', 'i', 'r', 'y', 'π'], rows: [['1', '6.000', '4.000', '+2.000', '2.500'], ['2', '6.625', '4.125', '+1.750', '2.9375'], ['3', '7.1719', '4.2344', '+1.5312', '3.3203'], ['5', '8.0691', '4.4138', '+1.1724', '3.9484'], ['12', '9.8490', '4.7698', '+0.4604', '5.1943'], ['20', '10.6045', '4.9209', '+0.1582', '5.7232'], ['80', '10.9999', '5.0000', '0.0000', '6.0000']], note: 'C-i（央行跟随 r_n^cb=5，z=0）：y=0，π=2，r=5，i=7；构成 C=1280，G=274，I=446。C-ii 稳态 π=2+2/0.5=6，i=3+2+1.5×4=11。对照短期固定 r=3 的乘数：ΔY=αΔG=+80（y=+4%）；规则下 y₁ 只有 +2（φ_y 抑制）。' },
          { type: 'table', title: '例 D-ii 赤字削减 ΔG=−24，央行不知情（r_n=1，z=−2；忽略 ZLB）', head: ['t', 'i', 'r', 'y', 'π'], rows: [['1', '4.000', '2.000', '−2.000', '1.500'], ['2', '3.375', '1.875', '−1.750', '1.0625'], ['3', '2.8281', '1.7656', '−1.5312', '0.6797'], ['5', '1.9309', '1.5862', '−1.1724', '0.0516'], ['6', '1.5645', '1.5129', '−1.0258', '−0.2048'], ['12', '0.1510', '1.2302', '−0.4604', '−1.1943'], ['20', '−0.6045', '1.0791', '−0.1582', '−1.7232'], ['80', '−1.0000', '1.0000', '0.0000', '−2.0000']], note: 'D-i（央行跟随 r_n^cb=1）：y=0，π=2，r=1，i=3；G=226，I=494（+24）。D-ii 稳态 π=−2、i=−1：违反 ZLB。D-iii（加 ZLB）：约 t=13 起 i≈0，t=14：π^e=−1.295，r=1.295，y=−0.590（无 ZLB 时 −0.3525），π=−1.4426；t=20：π=−6.041（y=−6.72）——线性模型在大偏离处不可信，t=14 之后的数字不可当预测。D-iv（直接 ZLB 螺旋，r_n=1，π_0=−2，i=0）：π = −2.5、−3.25、−4.375、−6.0625、−8.5938、−12.3906、−18.0859、−26.6289（t=1…8），y 每期约 ×1.5。' },
          { type: 'table', title: '例 E-1 反通胀（规则）与 E-2 冷火鸡', head: ['t', 'E-1 i', 'E-1 r', 'E-1 y', 'E-1 π', 'E-2 r', 'E-2 y', 'E-2 π'], rows: [['1', '10.000', '4.000', '−2.000', '5.500', '5', '−4', '5'], ['2', '9.375', '3.875', '−1.750', '5.0625', '5', '−4', '4'], ['3', '8.8281', '3.7656', '−1.5312', '4.6797', '5', '−4', '3'], ['4', '—', '—', '—', '—', '5', '−4', '2'], ['5', '7.9309', '3.5862', '−1.1724', '4.0516', '3', '0', '2'], ['10', '6.5033', '3.3007', '−0.6013', '3.0523', '—', '—', '—'], ['12', '6.1510', '3.2302', '−0.4604', '2.8057', '—', '—', '—']], note: 'E-1：π_0=6（起点 y_0=0，r=3，i=9）。π 降到 3 需约 10 年（示意参数下很慢）。E-2：r=5（=r_n+2）t=1..4，t=5 起 r=3；i 路径 11、10、9、8，然后 5。两者累计都是 −16 %·年（E9）；区别在深度（−2 vs −4）、持续期、i 路径与政治经济风险。' },
          { type: 'table', title: '例 F 与例 G', head: ['例', '设定', '结果'], rows: [['F', '实际利率钉在 r̄=2（<r_n=3）', 'y=+2 每期；π：2.5、3.0、3.5、4.0、4.5、5.0（t=1..6，每年 +0.5=κy）。加速论螺旋永不停：r≠r_n 不是中期均衡。'], ['G', 'φ=0.8 与 φ=1.5，ν₁=+2', 'p：φ=0.8 时 −0.5、−0.525、−0.551…（ρ=1.05，发散但很慢）；φ=1.5 时 −0.5、−0.4375…（ρ=0.875）。']] }] },
        { type: 'details', summary: '展开：因果链 M1–M10（含反馈，正反两个方向）', blocks: [
          { type: 'table', head: ['链', '内容'], rows: [
            ['M1 一个期间内的三块联立', 'π_{t−1}（已知）→ π^e_t → [MP] i_t → r_t = i_t − π^e_t → [IS] y_t → [PC] π_t = π^e_t + κ y_t → π^e_{t+1}。y_t 同时出现在 MP（φ_y）与 IS 里，联立解为 E7 步骤 4。'],
            ['M2 货币紧缩（反向：放松）', 'ν↑ → i↑ → r↑ → y↓ → π_t<π^e_t → 下期 π^e↓ → 规则下 (φ−1)p<0，r 低于 r_n^cb，y 回升 → 最终 π→π*、y→0、r→r_n；价格水平永久低于无冲击路径（Σp=−4%）。反向：一次性 ν↓ → y>0、π 暂升，价格水平永久升高。'],
            ['M3 财政扩张', 'ΔG>0 → A↑ → r_n↑。(a) 央行跟随：y=0，I 等量被挤出（E12）；(b) 央行不跟：y>0 → π 加速 → 规则抬高 r → 稳态 π=π*+Δr_n/(φ−1)。'],
            ['M4 财政紧缩（赤字削减）', 'ΔG<0 → r_n↓。(a) 央行即刻把 r 降到新 r_n：y=0，I↑ 等量；(b) 央行不降：y<0 → 通缩；(c) r_n 本来就低、降不到：ZLB → 衰退+通缩螺旋。若 r 固定：短期 ΔY=αΔG=−80（y=−4%）。'],
            ['M5 稳定回路（φ>1）', 'π 高 → i 升幅 > π 升幅 → r↑ → y↓ → π↓（R7–R10）。φ<1：r↓ → y↑ → π↑，发散（R6）。'],
            ['M6 反通胀：渐进 vs 冷火鸡', '规则：y 第一年 −2，π 以 ρ=0.875 衰减；冷火鸡：r=r_n+2 持续 4 年，y=−4/年。累计相同（E9）。'],
            ['M7 货币中性（中期）', '永久 ν=−1：y 先 +1，随后 π 渐升；y→0，r→r_n，π→4，i→7。实际变量不变，名义变量变。反向（永久紧缩 ν>0）→ 稳态 π=0。'],
            ['M8 央行误判 r_n', '真 r_n ≠ r_n^cb → y 与 π 偏离 → π 永久偏离 π*+Δ/(φ−1)，直到规则“找到”正确的实际利率（E10）；φ 越接近 1 偏离越大；央行学习可缩小偏离，本课未建模。'],
            ['M9 ZLB 螺旋', 'r_n 很低 + 负需求冲击 → 规则要求 i<0 → i=0 → π↓ → r=−π^e↑ → y↓ → π↓…（E11）。反方向无对称：过热时 i 可以无限升。'],
            ['M10 滞后性（IS-LM-PC 之外）', '长时间 y<0 → 技能退化、投资减少 → Y_n↓（或 u_n↑）→ 中期均衡本身移动。模型中 Y_n 外生，因此无法给出。']] }] }
      ] },

    /* ================= 5. 中期均衡、中性、误判 ================= */
    { id: 'neutral', title: '中期均衡、货币中性与央行误判 r_n', lead: '中期均衡 y=0、π=π^e、r=r_n 只决定实际变量；通胀水平由规则里的锚 π* 决定。央行若不知道 r_n，规则会让通胀永久偏离目标。',
      blocks: [
        { type: 'derivation', title: 'E6 / E10 中期均衡与误判 r_n 的稳态', assumptions: ['z 为常数；线性；忽略 ZLB 与央行学习', '中期：资本、技术、Y_n 不变'],
          steps: [
            { expr: '中期均衡三条件：(i) y=0；(ii) π=π^e（PC，需 y=0）；(iii) r=r_n（IS，需 y=0）', why: 'E6' },
            { expr: '因此 i = r_n + π。但 PC 与 IS 都只给出 y=0 与 r=r_n，对 π 的水平无约束', why: '“π=π^e 不决定通胀水平”' },
            { expr: '规则要求 i = r_n^cb + π* + φ(π − π*)，与 i = r_n + π 联立：(φ−1)(π − π*) = r_n − r_n^cb', why: '规则提供锚' },
            { expr: 'π_ss = π* + (r_n − r_n^cb)/(φ−1) = π* + z/(φ−1)', why: '也可由稳态 p_t=p_{t−1} 直接得到：p_ss = z/(φ−1)（E7）' },
            { expr: '基准 φ=1.5：z=+2 ⇒ p_ss=+4（π=6，i=3+2+1.5×4=11）；z=−2 ⇒ p_ss=−4（π=−2），但 i = 3+2+1.5(−4) = −1 <0，违反 ZLB', why: '央行若知道 r_n，z=0，π_ss=π*' },
            { expr: '永久政策冲击 ν：z=−ν，p_ss = −ν/(φ−1)；ν=−1 ⇒ p_ss=+2，π=4', why: '例 B 的稳态' }],
          result: '规则通过让通胀偏离目标“找到”了正确的实际利率：此时 y=0、r=r_n（真值）。φ 越接近 1，同样的误判造成的通胀偏离越大。' },
        { type: 'chart', title: '误判 r_n 的稳态：通胀与名义利率', question: '真 r_n 比央行估计高/低 Δ 时，长期通胀和名义利率是多少？φ 越小、误判越大，会怎样？什么时候会撞上 ZLB？', w: 760, h: 420,
          x: { min: -4, max: 4, label: '误差 Δ = r_n − r_n^cb（pp）', digits: 0, ticks: 8 }, y: { min: -8, max: 16, label: '稳态值（%）', digits: 0, ticks: 6 },
          controls: [{ id: 'phi', label: 'φ', min: 1.1, max: 3, step: 0.1, value: 1.5, digits: 1 }, { id: 'rn', label: '真实 r_n（%）', min: 0, max: 6, step: 0.5, value: 5, digits: 1 }, { id: 'd', label: '当前误差 Δ', min: -4, max: 4, step: 0.5, value: 2, digits: 1 }],
          compute: v => { const pi = d => 2 + d / (v.phi - 1), ii = d => (v.rn - d) + 2 + v.phi * (d / (v.phi - 1)), pts = f => { const o = []; for (let d = -4; d <= 4.0001; d += 0.25) o.push([d, f(d)]); return o; };
            return { series: [
              { id: 'pi', label: '稳态通胀 π_ss', pts: pts(pi), labelAt: 'end', labelDy: 18, info: { what: '规则下的长期通胀：π* + Δ/(φ−1)。', formula: 'π_ss = π* + Δ/(φ−1)', assumption: '线性；φ>1；忽略 ZLB 与央行学习。', counter: '央行会学习、修正 r_n^cb（本课未建模）。' } },
              { id: 'i', label: '稳态名义利率 i_ss', pts: pts(ii), labelAt: 'start', labelDy: -26, info: { what: '长期名义利率：r_n^cb + π* + φ p_ss，其中 r_n^cb = r_n − Δ。', formula: 'i_ss = r_n + π_ss', assumption: '同上；i<0 的部分在现实中被 ZLB 截断，图中保留是为看违反程度。', counter: 'i_ss<0 的区域模型不再自洽（E11）。' } }],
              hlines: [{ y: 0, label: 'i=0（ZLB）' }],
              marks: (pi(v.d) > -6 && pi(v.d) < 14) ? [{ id: 'cur', label: `Δ=${v.d.toFixed(1)}: π=${pi(v.d).toFixed(1)}`, x: v.d, y: pi(v.d), dy: -12, info: { what: '当前误差下的稳态通胀。', formula: `π_ss = 2 + ${v.d.toFixed(1)}/${(v.phi - 1).toFixed(1)}`, example: '基准 φ=1.5、Δ=+2、真 r_n=5（例 C-ii）⇒ π=6、i=11；Δ=−2 且真 r_n=1（例 D-ii）⇒ π=−2、i=−1（违反 ZLB）；真 r_n=5 而 Δ=−2 时 i=3，不违反。', counter: '这是示意参数下的线性结果。' } }] : [],
              readouts: [{ label: '稳态通胀 π_ss（%）', value: pi(v.d), digits: 2 }, { label: '稳态名义利率 i_ss（%）', value: ii(v.d), digits: 2, tone: ii(v.d) < -1e-9 ? 'bad' : '' }, { label: '稳态实际利率（=r_n）', value: v.rn, digits: 1 }],
              message: ii(v.d) < -1e-9 ? 'i_ss<0：违反零下限，现实中央行只能把 i 设为 0，模型进入 ZLB 区（见后文）。' : '' }; } },
        { type: 'text', paragraphs: [
          '**货币中性在本模型里的精确含义。** 永久的货币政策变动（永久 ν）在中期只改变名义变量：π、i 变，y、r、产出构成不变（例 B：π 由 2 到 4，i 由 5 到 7）。一次性的 ν 之后，价格水平永久低（或高）于无冲击路径（例 A：−4%），实际变量回到 Y_n、r_n。这是**中期**结论：短期（IS–MP 阶段）货币政策有实际效应（例 A 的 −2%）。“中性 ≠ 货币无用”。',
          '**限度。** (1) 本模型 IS 只含 r，所以“超中性”（永久通胀率变化对实际变量无影响）在这里成立；在含 i 影响 M/P 与 IS 的更完整模型里不一定成立。(2) 货币量 M = P·Y·L(i)：i 永久上升使实际货币余额需求下降，M/P 的水平也永久降低（超中性只对 y、r 与产出构成成立，M/P 不是），所以“货币增长 = 通胀”只在 i 不变的稳态内精确成立；L(i) 的具体函数形式本页未提供，也不画 M 的路径。(3) 若永久放松改变 π* 的可信度，φ>1 与后顾预期的假设本身会变（03.3、07.1）。'] }
      ] },

    /* ================= 6. 财政构成 ================= */
    { id: 'fiscal', title: '财政：赤字与赤字削减在短期与中期的不同', lead: '中期 Y=Y_n 固定，所以 Y = C+I+G 意味着 G 的变化要由 I（和 C）等量反向承担：赤字削减改变的是产出的构成，不是水平。短期是否衰退，取决于央行能否把 r 降到新的 r_n。',
      blocks: [
        { type: 'derivation', title: 'E12 中期构成（恒等式 + 均衡）', assumptions: ['封闭经济、Y_n 不变、b2>0', '开放经济下赤字可由外国储蓄/净出口吸收，不必挤出 I（06.4）；长期还会通过资本积累改变 Y_n（04.1）'],
          steps: [
            { expr: 'Y = C + I + G ⇒ ΔI = −ΔG − ΔC（Y 固定）', why: '恒等式' },
            { expr: '国民储蓄：封闭经济 S = Y − C − G = I；S = S_p + S_g；S_p = Y − T − C；S_g = T − G', why: '恒等式（01.1）' },
            { expr: 'G 永久 ΔG（T 不变）：ΔC=0 ⇒ ΔI = −ΔG；经 r_n：ΔI = −b2 Δr_n = −b2(ΔG÷b2) = −ΔG ✓', why: '用 I = b0 + b1 Y − b2 r，Y 固定' },
            { expr: 'T 永久 ΔT（G 不变）：ΔC = −c1 ΔT；ΔA = −c1 ΔT；Δr_n = −c1 ΔT÷b2；ΔI = +c1 ΔT；ΔC + ΔI = 0 ✓', why: '' },
            { expr: 'ΔT=+24：r_n = 3 − 0.6×24/12 = 1.8；C = 200+0.6(2000−224) = 1265.6；I = 306+200−12×1.8 = 484.4；C+I+G = 1265.6+484.4+250 = 2000 ✓', why: '逐项对账' }],
          result: '中期：财政紧缩使 r_n 下降、I 上升（如果央行把 r 同步降到新 r_n）。' },
        { type: 'diagram', title: '财政冲击如何分配：短期（r 不变）与中期（r=r_n）', question: '同一个 ΔG 或 ΔT，在央行把 r 钉住不动和央行跟随 r_n 时，Y、C、I 与 S_p、S_g 各自怎样变？储蓄恒等式 S=I 在哪里被检验？',
          w: 800, h: 440, fontSize: 14,
          controls: [{ id: 'dG', label: '永久 ΔG', min: -48, max: 48, step: 24, value: 0, digits: 0 }, { id: 'dT', label: '永久 ΔT', min: -48, max: 48, step: 24, value: 0, digits: 0 }, { id: 'f', label: '央行跟随 r_n（1=是，0=否）', min: 0, max: 1, step: 1, value: 1, digits: 0 }],
          nodes: [
            { id: 'G', x: 95, y: 70, w: 130, label: '政府购买 G', sub: ' ', kind: 'policy', info: { what: '外生财政变量，直接是总需求的一部分。', formula: 'G = 250 + ΔG', sign: '+', example: 'ΔG=+24：G=274。', counter: '满产时更多体现为价格上升；开放经济下部分漏出（06.4）。' } },
            { id: 'T', x: 95, y: 190, w: 130, label: '净税 T', sub: ' ', kind: 'policy', info: { what: '外生净税；先改变可支配收入，再按 c1 改变消费。', formula: 'T = 200 + ΔT；ΔC = −c1ΔT', sign: '− （对 A）', counter: '预期未来再加税时消费效应可能接近 0（李嘉图等价，07.2）。' } },
            { id: 'A', x: 285, y: 130, w: 160, label: '自发支出 A', sub: ' ', kind: 'var', info: { what: 'IS 中与 Y 无关的支出：c0 − c1T + b0 + G。', formula: 'A = 636 + ΔG − 0.6ΔT', sign: 'G +，T −0.6', assumption: '定义；线性。', counter: '信心与风险溢价也会移动 A（02.4）。' } },
            { id: 'rn', x: 285, y: 270, w: 160, label: '中性利率 r_n', sub: ' ', kind: 'var', info: { what: '使 Y=Y_n 的实际利率：(A − 600)/12。', formula: 'r_n = (A − Y_n/α)/b2', sign: 'ΔA↑ → r_n↑', assumption: 'Y_n=2000 固定。', counter: 'r_n 可能低到 ZLB 绑定（E11）。' } },
            { id: 'r', x: 285, y: 390, w: 160, label: '实际利率 r', sub: ' ', kind: 'var', info: { what: '央行跟随时 r=r_n；不跟随时短期 r 固定为 3。', formula: 'r = r_n 或 3', assumption: '由滑块选择央行行为。', counter: '央行跟随要求它知道 r_n，且 i 不触及 ZLB。' } },
            { id: 'Y', x: 500, y: 190, w: 140, label: '产出 Y', sub: ' ', kind: 'outcome', info: { what: '跟随时 Y=Y_n=2000；不跟随时 Y=α(A − b2 r)（短期乘数）。', formula: 'Y = α(A − b2 r)', sign: '不跟随：ΔY=αΔG', example: 'ΔG=+24、r 不变：Y=2080；ΔG=−24：Y=1920。', counter: '短期乘数一期内完全实现是简化。' } },
            { id: 'I', x: 500, y: 390, w: 140, label: '投资 I', sub: ' ', kind: 'var', info: { what: '投资 = b0 + b1·Y − b2·r。', formula: 'I = 306 + 0.1Y − 12r', sign: 'r↑ → I↓；Y↑ → I↑', assumption: '行为方程。', counter: '中期 G↑ 时 I 被挤出等量（封闭经济）。' } },
            { id: 'C', x: 500, y: 70, w: 140, label: '消费 C', sub: ' ', kind: 'var', info: { what: '消费 = c0 + c1(Y − T)。', formula: 'C = 200 + 0.6(Y − T)', sign: 'Y↑ +，T↑ −', assumption: '行为方程。', counter: '中期 T 不变时 C 不变（Y=Y_n）。' } },
            { id: 'Sp', x: 690, y: 70, w: 150, label: '私人储蓄 S_p', sub: ' ', kind: 'stock', info: { what: '私人储蓄（流量）：Y − T − C。', formula: 'S_p = Y − T − C', assumption: '恒等式。', counter: '名为 stock 的节点样式仅作视觉区分，S_p 是流量。' } },
            { id: 'Sg', x: 690, y: 200, w: 150, label: '政府储蓄 S_g', sub: ' ', kind: 'stock', info: { what: '政府储蓄（流量）：T − G，赤字时为负。', formula: 'S_g = T − G', assumption: '恒等式；忽略利息与转移。', counter: '债务与利息动态见 07.2。' } },
            { id: 'S', x: 690, y: 390, w: 150, label: '国民储蓄 S = I', sub: ' ', kind: 'outcome', info: { what: '封闭经济下国民储蓄 S = S_p + S_g 恒等于 I。', formula: 'S = S_p + S_g ≡ I', assumption: '封闭经济。', counter: '开放经济里 S−I = 经常账户（06.x）。' } }
          ],
          edges: [
            { id: 'G_A', from: 'G', to: 'A', kind: 'causal', label: '+1', info: { what: 'G 一单位直接抬高 A 一单位。', formula: '∂A/∂G=1', sign: '+', assumption: '线性。', counter: '部分漏出时系数更小。' } },
            { id: 'T_A', from: 'T', to: 'A', kind: 'causal', label: '−c1', info: { what: '税收通过消费倾向减少 A：只有 c1 比例的税转化为消费减少。', formula: '∂A/∂T = −c1 = −0.6', sign: '−', counter: '李嘉图等价下系数接近 0。' } },
            { id: 'A_rn', from: 'A', to: 'rn', kind: 'causal', label: '÷b2', info: { what: 'A 每增加 b2，r_n 增加 1 个百分点。', formula: 'Δr_n = ΔA÷b2', sign: '+', horizon: '中期', assumption: 'Y_n 固定。', counter: 'ZLB 下 r 不能随之变化时短期不同。' } },
            { id: 'rn_r', from: 'rn', to: 'r', kind: 'policy', label: '央行跟随', info: { what: '央行把 r 设到 r_n（跟随）；否则 r 保持 3。', formula: 'r = r_n 或 3', sign: '+', assumption: '央行知道 r_n 且不受 ZLB 约束。', counter: '误判 r_n 时见 E10；ZLB 时见 E11。' } },
            { id: 'A_Y', from: 'A', to: 'Y', kind: 'causal', label: '×α', info: { what: 'r 不变时，A 的变化经乘数 α 放大为 Y 的变化。', formula: 'ΔY = αΔA（r 固定）', sign: '+', horizon: '短期', assumption: '一期内乘数完全实现。', counter: '央行跟随时 Y 回到 Y_n，该边被中和。' } },
            { id: 'r_I', from: 'r', to: 'I', kind: 'causal', label: '−b2', info: { what: '实际利率上升压低投资。', formula: '∂I/∂r = −12', sign: '−', assumption: '行为方程。', counter: '信贷渠道可能主导（02.4）。' } },
            { id: 'Y_I', from: 'Y', to: 'I', kind: 'causal', label: '+b1'  , info: { what: '产出上升带动投资（加速器式）。', formula: '∂I/∂Y = 0.1', sign: '+', assumption: '行为方程。', counter: '中期 Y 固定时该边不起变化作用。' } },
            { id: 'Y_C', from: 'Y', to: 'C', kind: 'causal', label: '+c1', info: { what: '可支配收入带动消费。', formula: '∂C/∂Y = 0.6', sign: '+', assumption: '行为方程。', counter: '预期收入变化时消费可能提前反应（05.3）。' } },
            { id: 'C_Sp', from: 'C', to: 'Sp', kind: 'identity', label: '', info: { what: 'S_p = Y − T − C：消费越多私人储蓄越少。', formula: 'S_p = Y − T − C', sign: '−', assumption: '恒等式。', counter: '—' } },
            { id: 'G_Sg', from: 'G', to: 'Sg', kind: 'identity', label: '−1', via: [[250, 25], [580, 25], [580, 200]], labelAt: 0.5, info: { what: 'S_g = T − G：G 越多政府储蓄越少（赤字越大）。', formula: 'S_g = T − G', sign: '−', assumption: '恒等式。', counter: '忽略利息与转移。' } },
            { id: 'Sp_S', from: 'Sp', to: 'S', kind: 'identity', label: '+', via: [[782, 70], [782, 390]], info: { what: '国民储蓄包含私人储蓄。', formula: 'S = S_p + S_g', assumption: '恒等式。', counter: '—' } },
            { id: 'Sg_S', from: 'Sg', to: 'S', kind: 'identity', label: '+', info: { what: '国民储蓄包含政府储蓄。', formula: 'S = S_p + S_g', assumption: '恒等式。', counter: '—' } },
            { id: 'I_S', from: 'I', to: 'S', kind: 'identity', label: '= S', info: { what: '封闭经济的储蓄-投资恒等式：S ≡ I；读数中的 S−I 应恒为 0，是对账检验。', formula: 'S ≡ I', assumption: '封闭经济。', counter: '开放经济里差额是经常账户（06.x）。' } }
          ],
          compute: v => { const c = comp(v.dG, v.dT, v.f), b = comp(0, 0, 1);
            return { readouts: [{ label: 'Y', value: c.Y, digits: 1 }, { label: 'C', value: c.C, digits: 1 }, { label: 'I', value: c.I, digits: 1, tone: c.I < b.I - 0.05 ? 'warn' : '' }, { label: 'G', value: c.G, digits: 0 }, { label: 'r_n / r', value: `${c.rn.toFixed(2)} / ${c.r.toFixed(2)}` }, { label: 'S_p / S_g', value: `${c.Sp.toFixed(1)} / ${c.Sg.toFixed(1)}` }, { label: 'S − I（应为 0）', value: c.S - c.I, digits: 2, tone: Math.abs(c.S - c.I) < 0.01 ? 'good' : 'bad' }, { label: '赤字 G−T', value: c.G - c.T, digits: 0 }],
              nodes: { G: { sub: String(c.G) }, T: { sub: String(c.T) }, A: { sub: c.A.toFixed(1) }, rn: { sub: c.rn.toFixed(2) + '%' }, r: { sub: c.r.toFixed(2) + '%' }, Y: { sub: c.Y.toFixed(1) }, I: { sub: c.I.toFixed(1) }, C: { sub: c.C.toFixed(1) }, Sp: { sub: c.Sp.toFixed(1) }, Sg: { sub: c.Sg.toFixed(1) }, S: { sub: c.S.toFixed(1) } },
              edges: { A_Y: { active: !v.f }, rn_r: { active: !!v.f } },
              message: v.f ? '央行跟随 r_n：Y 保持 2000，构成变化：ΔI = −ΔG − ΔC。' : '央行把 r 固定在 3：Y 按乘数变化（ΔY=αΔG），这是短期结果；中期要靠央行把 r 调到 r_n。' }; } },
        { type: 'table', title: 'E12 基准对账表（Y=2000，央行跟随 r_n；示意）', head: ['情形', 'r_n', 'C', 'I', 'G', 'T', 'Y', 'G−T', 'S_p', 'S_g', 'S=I'], rows: [
          ['基准', '3', '1280', '470', '250', '200', '2000', '50', '520', '−50', '470'],
          ['ΔG=+24', '5', '1280', '446', '274', '200', '2000', '74', '520', '−74', '446'],
          ['ΔG=−24', '1', '1280', '494', '226', '200', '2000', '26', '520', '−26', '494'],
          ['ΔT=+24（G=250）', '1.8', '1265.6', '484.4', '250', '224', '2000', '26', '510.4', '−26', '484.4']] },
        { type: 'callout', tone: 'counter', paragraphs: ['两个常见误解。“赤字削减必然引起衰退”：短期取决于央行能否降 r；r 可降到新 r_n 时 y=0，只有构成变化（D-i）。“赤字削减必然提高投资”：只在封闭、Y_n 固定、b2>0 的模型里成立；开放经济、ZLB、滞后性下不一定（06.4、E11、M10）。赤字削减的真正理由可能是债务可持续性（07.2），本课只讨论构成。'] }
      ] },

    /* ================= 7. ZLB ================= */
    { id: 'zlb', title: 'ZLB：为什么零下限使模型失稳', lead: '一旦 i 卡在 0，通缩提高实际利率，更深的衰退带来更低的通胀：正反馈。在后顾预期下，这条螺旋的斜率是 1+κa>1。',
      blocks: [
        { type: 'derivation', title: 'E11 ZLB 与通缩螺旋', assumptions: ['i_t = max(0, 规则值)；i=0；后顾预期 π^e=π_{t−1}', '线性模型，大偏离处数字无意义；预期锚定（03.3）或非常规政策（07.3）可打破该螺旋'],
          steps: [
            { expr: 'i=0 ⇒ r_t = −π^e_t = −π_{t−1}', why: 'Fisher' },
            { expr: 'y_t = −a(−π_{t−1} − r_n) = a(π_{t−1} + r_n)', why: 'IS' },
            { expr: 'π_t = π_{t−1} + κ a(π_{t−1} + r_n)', why: 'PC' },
            { expr: '不动点 π = −r_n（y=0）；斜率 1 + κa = 1.5 > 1：不稳定', why: 'π_{t−1} < −r_n ⇒ y<0 ⇒ π 更低 ⇒ r 更高（R16）' },
            { expr: '例：r_n=1，π_0=−2：y_1 = 2×(−1) = −2，π_1 = −2 + 0.25×(−2) = −2.5；π：−2.5、−3.25、−4.375、−6.0625…', why: '每期偏离 ×1.5；数字仅示意' }],
          result: '在后顾预期 + ZLB 下，“把 r_n 压低”的负需求冲击会触发通缩螺旋。反方向没有对称性：过热时 i 可以无限升。' },
        { type: 'chart', title: 'ZLB 螺旋：偏离 −r_n 的距离每期放大 1+κa', question: 'i 卡在 0 时，π 的路径如何随初始通胀、κ、a 与 r_n 变化？哪一组参数使螺旋慢到几乎看不见？', w: 760, h: 400,
          x: { min: 0, max: 12, label: '期数 t', digits: 0, ticks: 6 }, y: { min: -30, max: 6, label: '通胀 π（%）', digits: 0, ticks: 6 },
          controls: [{ id: 'pi0', label: '初始通胀 π₀（%）', min: -4, max: 2, step: 0.5, value: -2, digits: 1 }, { id: 'rn', label: 'r_n（%）', min: 0, max: 4, step: 0.5, value: 1, digits: 1 }, { id: 'k', label: 'κ（示意）', min: 0.05, max: 0.6, step: 0.05, value: 0.25, digits: 2 }, { id: 'a', label: 'a（示意）', min: 0.5, max: 4, step: 0.5, value: 2, digits: 1 }],
          compute: v => { const pts = [[0, v.pi0]]; let p = v.pi0; for (let t = 1; t <= 12; t++) { p = p + v.k * v.a * (p + v.rn); pts.push([t, p]); } const slope = 1 + v.k * v.a, fp = -v.rn;
            return { series: [{ id: 'spiral', label: 'π_t（i=0）', pts, labelAt: 'start', labelDy: 22, info: { what: 'i=0 时 π 的路径：π_t = π_{t−1} + κa(π_{t−1}+r_n)。', formula: 'π_t − (−r_n) = (1+κa)(π_{t−1} − (−r_n))', assumption: '后顾预期；线性；i 固定为 0。', counter: '线性模型在大偏离处不可信；预期锚定或非常规政策（07.3）可打破螺旋。' } }],
              hlines: [{ y: fp, label: `不动点 π=−r_n=${fp.toFixed(1)}` }],
              readouts: [{ label: '斜率 1+κa', value: slope, digits: 2, tone: 'bad' }, { label: '第 1 期 π', value: pts[1][1], digits: 3 }, { label: '第 8 期 π', value: pts[8][1], digits: 2 }],
              message: v.pi0 > fp ? 'π₀ 高于 −r_n：y>0，路径向上离开不动点（过热方向）；ZLB 只在 π 低于 −r_n 时形成通缩螺旋。' : '' }; },
          caption: '示意参数。D-iv 例：r_n=1，π₀=−2，κ=0.25，a=2。' }
      ] },

    /* ================= 8. 数据 ================= */
    { id: 'data', title: '真实数据：1978–1987 的 Volcker 紧缩与 2018–2025', lead: '用 FRED / CBO / 纽约联储数据读模型：实际利率是否高于 r*，缺口与通胀变化怎样。这些读法只能说明方向，不能识别结构参数。',
      blocks: [
        { type: 'callout', tone: 'data', title: '数据口径（访问 2026-12-06，该日 vintage，之后可能修订）', paragraphs: [
          'FEDFUNDS：联邦基金有效利率，%，月度，NSA，来源 Federal Reserve Board H.15，本页取年内月均（表中记作 FFR）。CPIAUCSL：CPI-U 全项，指数 1982–84=100，月度，SA，BLS；通胀 π_t = 12 月对上年 12 月变化%（Dec–Dec）。GDPC1：实际 GDP，十亿 2017 年链式美元，季度，SAAR，BEA。GDPPOT：CBO 实际潜在 GDP，同单位，季度；产出缺口 y = 100(GDPC1/GDPPOT − 1)，取年内四个季度均值。GDPPOT 是 CBO 当前（回溯）估计，不是当年决策者的估计；其 2026-02 版与 2026Q3 的 GDPC1 版本不同，2026 年的缺口不可靠，所以表只到 2025 年。UNRATE：失业率年均，%，月度，SA。',
          'r_ex-ante ≡ FFR 年均 − π_{t−1}（上年 Dec–Dec CPI 通胀）：与本模型 π^e_t=π_{t−1} 一致，**不是**调查或市场预期，仅是后顾代理。r*（HLW）：纽约联储 Holston–Laubach–Williams“Natural Rate (r*)”，美国，年化%，单边（one-sided）估计，终点 2026Q2，本页取年内四季度均值；纽约联储声明该估计不是纽约联储、联储系统或 FOMC 的官方预测。HLW 估计的不确定区间本页未取得，因此图中不画误差带。'] },
        { type: 'chart', title: '事后后顾实际利率 vs HLW 的 r*（美国，1978–2025，年度）', question: '实际利率高于还是低于 r*？1981–84、2010 年代、2022 与 2024–25 各是什么位置？这与“r>r_n ⇒ y<0”的方向一致吗？', w: 780, h: 440,
          x: { min: 1978, max: 2025, label: '年', digits: 0, ticks: 8, fmt: v => String(Math.round(v)) }, y: { min: -6, max: 8, label: '%', digits: 0, ticks: 7 },
          series: [
            { id: 'rex', label: 'r_ex-ante = FFR − π_{t−1}', pts: DATA.map(d => [d.yr, d.rex]), color: 'var(--c1)', labelAt: 'start', labelDy: 66, info: { what: '联邦基金利率年均减去上年 Dec–Dec CPI 通胀：与 π^e_t=π_{t−1} 一致的后顾事前实际利率代理。', formula: 'r_ex-ante = FFR − π_{t−1}', assumption: '后顾代理，不是调查或市场预期；口径不同（年均利率 vs Dec–Dec 通胀）。', counter: '通胀快速变化的年份误差大（如 1980、2022）；头条 CPI 含能源。', example: '2022：−5.49；1984：+6.44。' } },
            { id: 'rstar', label: 'r*（HLW，单边）', pts: DATA.map(d => [d.yr, d.rstar]), color: 'var(--c2)', labelAt: 'end', labelDy: -26, info: { what: '纽约联储 HLW 模型对自然实际利率的估计（四季度均值）。是对 r_n 的估计，不是观测。', formula: 'r*（年化%，US）', assumption: '依赖 HLW 模型与样本；终点 2026Q2；不确定区间未取得。', counter: '不要把它当作“真值”；NY Fed 声明不是官方预测。' } }],
          caption: '来源：FRED FEDFUNDS、CPIAUCSL（BLS，SA，Dec–Dec）；NY Fed Holston–Laubach–Williams（2026-12-06 取得；终点 2026Q2）。r_ex-ante 在原始精度上计算后四舍五入。局限见下。' },
        { type: 'chart', title: '产出缺口与通胀（美国，1978–2025，年度）', question: '深度缺口（1982、2009–2012、2020）后通胀如何变化？2021–25 缺口小而通胀高，这与 κ=0.25 的后顾 PC 一致吗？', w: 780, h: 440,
          x: { min: 1978, max: 2025, label: '年', digits: 0, ticks: 8, fmt: v => String(Math.round(v)) }, y: { min: -8, max: 14, label: '%', digits: 0, ticks: 6 },
          series: [
            { id: 'gap', label: '产出缺口 y（%）', pts: DATA.map(d => [d.yr, d.gap]), color: 'var(--c0)', labelAt: 'end', labelDy: 78, info: { what: '实际 GDP 相对 CBO 潜在 GDP 的百分比偏离，年内四季度均值。', formula: 'y = 100(GDPC1/GDPPOT − 1)', assumption: 'CBO 潜在产出是现行（回溯）估计，不是当年决策者所用；vintage 2026-02。', counter: '缺口随潜在产出估计修订；季度最低 1982Q4 −7.29%，2020Q2 −8.83%。' } },
            { id: 'pi', label: '通胀 π（%）', pts: DATA.map(d => [d.yr, d.pi]), color: 'var(--c3)', labelAt: 'end', labelDy: -85, info: { what: 'CPI-U 全项 12 月对上年 12 月的变化率。', formula: 'π_t = CPI_Dec,t / CPI_Dec,t−1 − 1', assumption: '头条 CPI 含能源与食品。', counter: '与 PCE 口径不同（01.3、03.2）。' } }],
          caption: '来源：FRED GDPC1（BEA）、GDPPOT（CBO，Last updated 2026-02-27）、CPIAUCSL（BLS）；2026-12-06 取得。' },
        { type: 'table', title: '表 6.1：1978–1987（Volcker 紧缩与反通胀）', head: ['年', 'FFR 年均 %', 'π_{t−1} %', 'r_ex-ante', '缺口 y %', 'π_t %', 'Δπ', 'r*(HLW)', 'r_ex-ante − r*'], rows: rows(1978, 1987, false), note: 'Δπ = π_t − π_{t−1}。1982 季度最低缺口：1982Q4 −7.29%。月度 FFR 最高：1981-06 的 19.10%。两位小数相减可能与列间数字差 0.01（原始精度计算）。' },
        { type: 'table', title: '表 6.2：2018–2025（疫情与 2022 起的紧缩周期）', head: ['年', 'FFR 年均 %', 'π_{t−1} %', 'r_ex-ante', '缺口 y %', 'π_t %', 'Δπ', 'r*(HLW)', 'r_ex-ante − r*', 'u 年均 %'], rows: rows(2018, 2025, true), note: '季度缺口：2020Q2 −8.83%，2021Q4 +2.08%。u 为 UNRATE 年均（%；2025 年缺 10 月观测，为 11 个月均值）。2026 年未入表（GDPPOT 为 2026-02 版）。' },
        { type: 'details', summary: '展开：1978–2025 完整年度数据（≤120 点，FRED + CBO + NY Fed，2026-12-06）', blocks: [
          { type: 'table', head: ['年', 'FFR 年均', 'π_{t−1}', 'r_ex-ante', '缺口 y', 'π_t', 'r*(HLW)', 'UNRATE 年均'], rows: DATA.map(d => [String(d.yr), n2(d.ffr), n2(d.pprev), n2(d.rex), n2(d.gap), n2(d.pi), n2(d.rstar), n2(d.u)]), note: '列：FEDFUNDS 年均 %；π_{t−1}=上年 Dec–Dec CPI；r_ex-ante = FFR − π_{t−1}；缺口 = 100(GDPC1/GDPPOT−1) 四季均值；π_t=Dec–Dec；HLW r*（US）四季均值；UNRATE 年均（2025 年缺 10 月观测，为 11 个月均值）。r_ex-ante 在原始精度上计算后取两位，个别行与列间相减可差 0.01。2009 年 π_{t−1}=−0.02（2008 Dec–Dec CPI −0.02%）。' }] },
        { type: 'text', paragraphs: [
          '**读法 1：1979→1983 的反通胀。** π 从 13.25 降到 3.79（降 9.468 点；与 03.2 同口径）；1980–83 缺口之和 −14.85 %·年（−2.02−1.82−6.22−4.79）。比值 14.85/9.47 ≈ 1.57 %GDP·年 每 pp；κ=0.25 时 E9 预期 SR=4。隐含 κ≈0.64（**粗算，不是结构估计**）。观测代价小于后顾模型的预测，说明预期、供给冲击、测量等在起作用（03.3 回收），不等于 PC 失效。',
          '**读法 2：MP/IS。** 1981–84 的 r_ex-ante 约 3.4–6.4%（1981–82 仅比 r* 高 0.3–0.4 pp，却对应缺口 −1.8、−6.2：幅度远超 a=2 能解释的量，后顾通胀代理在通胀快速回落期低估了实际紧缩程度；事后实际利率 FFR−π_t 1982 年约 8.4%），高于当时 HLW 的 r*（约 2.9–3.7）+0.3 至 +2.8 个百分点——方向与“r>r_n ⇒ y<0 ⇒ π↓”一致。1980 年 r_ex-ante 仅 0.10（π_{t−1}=13.25 很高，名义利率 13.36）。',
          '**读法 3：1984 与 1986。** 1984：缺口只有 −1.12，r_ex-ante 却是 6.44，超出 r* 2.82。一个可能的解释是 r_n 被抬高（A 增加），但本课未验证同期财政量级；另一可能是 HLW 估计不精确，或事后 π 代理不等于预期。这里只作“待检验的假说”，不下结论。1986：π=1.19（Δπ −2.60），缺口仅 −0.39：同一缺口下 Δπ 变化很大，说明 PC 里存在供给项 ε（03.3；具体供给冲击的数据本课未验证）。',
          '**读法 4：2021–22。** 名义利率仍低而 π_{t−1} 升高 ⇒ 后顾代理下 r_ex-ante 深度为负（2022：−5.49，较 r* 低 6.80 pp）。按 IS–MP：强烈扩张；但缺口只有 +0.8–0.9%，而通胀 7.17%：与 κ=0.25 的后顾 PC 不符（Δπ=+5.85 对应 y=+0.81，κ 需约 7）。本模型**不能**解释 2021 年通胀的跳升，只能说明政策实际利率很低；解释须引入供给冲击、预期与非线性（03.2、03.3）。',
          '**读法 5：2023–25。** r_ex-ante 由 −1.38 升到 +1.83 / +1.34；2024、2025 超过 r* 的幅度为 +0.91、+0.43（2023 仍低于 r* 2.45）；而缺口仍为正（+1.2–1.5%），通胀却下降（Δπ<0）。后顾 PC 给出 Δπ=κy>0；观测相反 ⇒ 供给冲击消退、预期锚定、或 CBO 潜在产出估计偏差（缺口被低估/高估），**三者不能由本表区分**。',
          '**读法 6：r* 的下降。** HLW 估计显示美国 r* 由 1980 年代的约 2.9–3.8% 降到 2010–2017 年的 0.74–0.95%，2018–19 年回到 1.14、1.20，仍明显低于 1980 年代（见完整数据表）。这是 HLW 模型的结果，不是 r_n 的直接观测；用途是说明 r_n 随时间变化（E3：A、x 变化），并且 r_n 低意味着降息空间小，ZLB 更易触及（E11）。**本页读法失灵之处：** 2010–2017 年 r_ex-ante 全部低于 r*（约 −2.9 至 −0.2 对 0.7–0.95），缺口却一直为负（−0.6 至 −3.3），与“r<r_n ⇒ y>0”方向相反；ZLB、信贷渠道、QE 与代理误差都可能解释，本页不能区分，列入“模型解释不了”。'] },
        { type: 'callout', tone: 'counter', title: '局限（必读）', paragraphs: [
          '(a) CBO 缺口是回溯估计，不是当年政策者所见；(b) HLW 单边估计受模型与样本影响，不确定区间未取得，不要给“误差带”；(c) π_{t−1} 代理 π^e，在通胀快速变化的年份误差大；(d) Dec–Dec 通胀与年均利率口径不同；(e) 头条 CPI 含能源；(f) FRED 现行 vintage ≠ 当时的实时数据；(g) 同期政策操作程序、信贷管制、财政等本课未验证；(h) 货币政策对产出的影响约需若干季，具体时滞未验证，本模型取同期；(i) JOLTS 等供给变量未纳入。2026 年未入表。'] }
      ] },

    /* ================= 9. 局限 ================= */
    { id: 'limits', title: '误区、反例与模型做不了的事', lead: '知道模型在哪里失效，和会用它同样重要。',
      blocks: [
        { type: 'callout', tone: 'pitfall', title: '常见误区', paragraphs: [
          '1. “IS-LM-PC 里 LM 还是向上倾斜的货币需求曲线”：本课的 MP 块是央行规则，M 内生（E4、E13）。  2. “中期 π=π^e 就决定了通胀水平”：错，π=π^e 对任何水平成立；水平靠规则里的锚 π*（E6、E10）。  3. “中性利率是央行的选择/政策目标”：它由 IS 决定。  4. “货币中性 = 货币政策无用”：中性只对中期实际变量，例 A 的 −2% 是真实的短期损失。  5. “财政赤字削减必然引起衰退” 与 6. “赤字削减必然提高投资”：见上一节的条件。  7. “r_n 是常数”：A、x、Y_n 变，估计值也随模型与样本变。  8. “ex ante r 与 ex post r 一样”：差在预期误差；表格用的是 π_{t−1} 代理。  9. “Taylor 规则是央行必须遵守的公式”：它是描述或建议。'] },
        { type: 'callout', tone: 'counter', title: '反例与现实对照', paragraphs: [
          '2022：r_ex-ante −5.49、缺口 +0.92、通胀 6.40%：后顾 PC（κ=0.25）无法解释通胀水平（03.2/03.3）。2024–25：r_ex-ante > r*（2023 年仍低于 r* 2.45）、缺口 >0（2023–25 均 >0）、Δπ<0（2023–25 均 <0）：按线性后顾 PC 应加速却下降（供给/预期/缺口估计）。1986：缺口 −0.39，π 下降 2.6 pp。情景 D：不知情的央行可使稳态通缩；现实央行会学习（模型无）。'] },
        { type: 'table', title: '模型解释不了的事（与应去哪一课）', head: ['缺口', '为什么', '去哪'], rows: [
          ['ZLB 下的非常规政策及效果', '本课只展示 ZLB 使模型失稳', '07.3'],
          ['金融摩擦：x 内生变化、信贷收缩', 'IS 只含当期 r', '02.4、02.5'],
          ['滞后性：衰退改变 Y_n', 'Y_n 在本课外生固定', 'M10；04.x'],
          ['预期变化：去锚定、理性预期、前瞻指引', 'π^e=π_{t−1}；IS 不含前瞻', '03.3、05.4'],
          ['供给冲击', 'ε 取 0', '03.3'],
          ['开放经济：汇率渠道、净出口吸收赤字', '封闭经济', '06.4'],
          ['财政可持续性', '只讨论流量与构成，不含债务动态', '07.2'],
          ['长期：资本积累使 Y_n 随 I 变化', '“中期”= Y_n 不变', '04.1–04.2'],
          ['实际调整的滞后', '本模型取同期；具体时滞未验证', '—'],
          ['r_n、Y_n、κ 的测量不确定性', '不可观测；估计会修订', '数据一节']] },
        jump('下一步（点击跳转）：', ['03.3', '07.3', '06.4', '07.2'])
      ] }
  ],
  quiz: [
    { q: '基准（c0=200，c1=0.6，T=200，b0=306，b1=0.1，b2=12，G=250，Y_n=2000）下，中性实际利率 r_n 是多少（%）？', answer: 3, tol: 0.01, unit: '%', why: 'A=200−120+306+250=636；α=10/3；r_n=(636−0.3×2000)/12=36/12=3（E2、E3）。', section: 'is', type: '计算' },
    { q: '同上基准，央行把实际利率 r 设为 4.5。产出缺口 y 是多少（%）？', answer: -3, tol: 0.01, unit: '%', why: 'Y=2120−40×4.5=1940；y=100×(1940−2000)/2000=−3，也即 −a(r−r_n)=−2×1.5（E2）。', section: 'is', type: '计算' },
    { q: 'G 永久减少 24（T 不变，央行跟随新 r_n）。中期的投资 I 是多少？', answer: 494, tol: 0.01, why: 'Δr_n=−24/12=−2，r_n=1；I=306+0.1×2000−12×1=494；对账 C+I+G=1280+494+226=2000（E3、E12）。', section: 'fiscal', type: '计算' },
    { q: '一次性货币紧缩 ν₁=+2，其余基准。第 1 期的通胀 π₁ 是多少（%）？', answer: 1.5, tol: 0.001, unit: '%', why: 'z₁=−2；y₁=z₁−0.5p₀=−2；π₁=2+0.25×(−2)=1.5（E7）。', section: 'dyn', type: '计算' },
    { q: 'π₀=6，目标 2，κ=0.25。要把通胀降到目标，累计需要多少 %·年的负缺口（填正数）？', answer: 16, tol: 0.01, unit: '%·年', why: 'Σy=−p₀/κ=−4/0.25=−16；冷火鸡用 y=−4 则需 4 年（E9）；规则路径累计也是 16。', section: 'dyn', type: '计算' },
    { q: 'a=2，κ=0.25，φ_y=0.5。φ=0.8 时根 ρ 是多少？', answer: 1.05, tol: 0.001, why: 'ρ=1−κa(φ−1)/(1+aφ_y)=1−0.25×2×(−0.2)/2=1.05>1，不稳定；φ=1.5 时 ρ=0.875 稳定（E8）。', section: 'dyn', type: '计算' },
    { q: '真 r_n 比央行估计高 2 pp，φ=1.5，π*=2。长期名义利率 i 是多少（%）？', answer: 11, tol: 0.01, unit: '%', why: 'π_ss=2+2/0.5=6；i=3+2+1.5×4=11（r=5=真 r_n）（E10）。', section: 'neutral', type: '计算' },
    { q: '封闭经济，央行把 r 固定在 3 不动。赤字削减 ΔG=−24 的短期效果 ΔY 是多少？', answer: -80, tol: 0.01, why: '短期乘数 ΔY=αΔG=(10/3)×(−24)=−80（y=−4%）。若央行把 r 降到新 r_n=1，则中期 Y 不变、I+24（E12、M4）。', section: 'fiscal', type: '场景' },
    { q: 'r_n=1，当前 π=−2，i 已为 0，后顾预期，a=2，κ=0.25。下一期 π 是多少（%）？这条路径稳定吗？', answer: -2.5, tol: 0.001, unit: '%', why: 'y=a(π+r_n)=2×(−1)=−2；π=−2+0.25×(−2)=−2.5；斜率 1+κa=1.5>1，不稳定（E11）。', section: 'zlb', type: '场景' },
    { q: '表 6.1：1980–83 缺口之和 −14.85 %·年，1979→1983 通胀降 9.47 pp。这个比值隐含的 κ 约为多少？这个估计可靠吗？', options: ['κ≈0.64，是结构估计，可靠', 'κ≈0.64，只是粗算，不可靠（π_{t−1} 代理 π^e、供给冲击、CBO 回溯缺口、年份少）', 'κ≈0.25，与模型完全一致', 'κ≈1.57，可靠'], answer: 1, why: '9.47/14.85≈0.64（对比 κ=0.25）；但代理预期、供给冲击、回溯缺口与样本太小使它不能当作结构估计（E9、数据一节）。', section: 'data', type: '图表阅读' },
    { q: '表 6.2：2024 年 r_ex-ante=+1.83、r*=0.91、缺口 +1.49、Δπ=−0.45。后顾 PC（κ=0.25）预测的 Δπ 是多少？符号对吗？', options: ['+0.37；符号相反，需供给冲击消退/预期锚定/缺口估计偏误来解释', '+0.37；符号相同', '−0.37；符号相同', '0；PC 平坦'], answer: 0, why: 'Δπ=κy=0.25×1.49=+0.37；观测 −0.45，符号相反；本表不能区分三种可能的解释（E5、读法 5）。', section: 'data', type: '图表阅读' },
    { q: '永久货币放松（ν=−1）之后，下列哪项在中期不变？', options: ['通胀 π 与名义利率 i', '产出缺口 y、实际利率 r=r_n 与产出构成', '价格水平', '货币量 M 的增速'], answer: 1, why: '变：π 由 2 到 4，i 由 5 到 7（名义变量）；不变：y=0、r=r_n=3、构成（M7、E10）。', section: 'neutral', type: '概念' },
    { q: '为什么 PC 与 IS 不能单独决定通胀水平？', options: ['因为 PC 的斜率太小', '因为 π=π^e 对任意通胀水平都成立（单位根），水平由规则里的锚 π* 与 φ>1 提供', '因为通胀由货币量唯一决定', '因为 y=0 时 π=0'], answer: 1, why: 'E6、E8：中期条件只给出 y=0 与 r=r_n；锚在规则里。', section: 'neutral', type: '概念' },
    { q: '下列哪组使 r_n 上升？（假设 Y_n、b2 不变）', options: ['G↑、信心（b0）↑', 'G↑、风险溢价 x↑', 'T↑、G↓', '央行 φ↑'], answer: 0, why: 'r_n=(A−Y_n/α)/b2−x：G↑、b0↑ 使 A↑，r_n↑；x↑ 与 T↑ 使 r_n↓；φ 不影响 r_n（E3）。', section: 'is', type: '概念' },
    { q: '下列哪一项是 IS-LM-PC（本课）无法处理的？', options: ['一次性货币紧缩的路径', 'ZLB 下 QE 的效果', '央行误判 r_n 的稳态', '赤字削减的中期构成'], answer: 1, why: 'ZLB 下的非常规政策（还有金融摩擦、滞后性、预期变化）在模型之外（07.3）。', section: 'limits', type: '概念' }
  ],
  sources: [
    { label: 'FRED FEDFUNDS（联邦基金有效利率）', url: 'https://fred.stlouisfed.org/series/FEDFUNDS', note: '%，月度，NSA，来源 Federal Reserve Board H.15；本课取年内月均；页面与 CSV 于 2026-12-06 取得（末值 2026-11）。' },
    { label: 'FRED CPIAUCSL（CPI-U 全项）', url: 'https://fred.stlouisfed.org/series/CPIAUCSL', note: '指数 1982–84=100，月度，SA，BLS；通胀取 Dec–Dec；2026-12-06 取得（最新观测 2026-10）。' },
    { label: 'FRED GDPC1（实际 GDP）', url: 'https://fred.stlouisfed.org/series/GDPC1', note: '十亿 2017 年链式美元，季度，SAAR，BEA；2026-12-06 取得（Last updated 2026-11-25）。' },
    { label: 'FRED GDPPOT（CBO 实际潜在 GDP）', url: 'https://fred.stlouisfed.org/series/GDPPOT', note: '十亿 2017 年链式美元，季度，来源 CBO；回溯的现行估计、Last updated 2026-02-27，不是当年决策者所用；含到 2036 年的预测。' },
    { label: 'FRED UNRATE（失业率）', url: 'https://fred.stlouisfed.org/series/UNRATE', note: '%，月度，SA；本课取年均（CSV，2026-12-06）。' },
    { label: '纽约联储 Natural Rate (r*)：Holston–Laubach–Williams 估计', url: 'https://www.newyorkfed.org/research/policy/rstar', note: '美国，年化%，单边估计，终点 2026Q2；本课取年内四季度均值（xlsx 于 2026-12-06 下载）。纽约联储声明估计不是官方预测；估计的不确定区间本课未取得。' },
    { label: 'Holston, Laubach & Williams (2023), Measuring the Natural Rate of Interest after COVID-19, NY Fed Staff Reports no. 1063', url: 'https://www.newyorkfed.org/research/policy/rstar', note: '书目由上述 xlsx 文件头确认（Staff Reports no. 1063, June 2023）；论文正文本课未读。' },
    { label: 'FOMC Statement on Longer-Run Goals and Monetary Policy Strategy', url: 'https://www.federalreserve.gov/monetarypolicy/monetary-policy-strategy-tools-and-communications-statement-on-longer-run-goals-monetary-policy-strategy-2025.htm', note: '页面标注 Adopted effective January 24, 2012; as amended effective August 22, 2025；用于 PCE 通胀 2% 的长期目标。本课未逐字引用。' },
    { label: 'Taylor (1993), Discretion versus Policy Rules in Practice, Carnegie-Rochester Conference Series on Public Policy 39:195–214', url: 'https://siepr.stanford.edu/news/marking-30-years-taylor-rule', note: '部分核实：“1.5×通胀+0.5×缺口+1”的形式由 SIEPR 页面（2023-05-30）核实；论文原文本课未读，其中 2% 目标与通胀口径等细节未核实。' },
    { label: 'Pearson, Macroeconomics, Global Edition（8th ed.，Olivier Blanchard）目录页', url: 'https://www.pearson.com/en-gb/subject-catalog/p/macroeconomics-global-edition/P200000003748/9781292351520', note: '仅用于核实章名 “Putting All Markets Together: From the Short to the Medium Run” 的存在（Global Edition，2026-12-06）；各节标题与章节号未验证，本课不写章节号。教材正文本课未查阅。' },
    { label: 'Ball (1994)，NBER w4306：What Determines the Sacrifice Ratio?', url: 'https://www.nber.org/papers/w4306', note: '本课不新引；Ball (1994) 的具体数值未引用。' }
  ],
  related: [{ id: '02.3', why: 'IS 与政策利率版 LM 的来源' }, { id: '03.2', why: 'PC、κ、牺牲比率' }, { id: '03.3', why: '预期怎样形成、供给冲击' }, { id: '07.1', why: '规则与可信度' }, { id: '07.2', why: '财政债务动态' }, { id: '07.3', why: 'ZLB 下的非常规政策' }, { id: '06.4', why: '开放经济下的财政与货币政策' }]
});
})();
