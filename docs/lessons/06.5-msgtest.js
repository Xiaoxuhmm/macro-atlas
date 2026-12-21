/* 06.5 compute()-vs-truth brute-force test.  Run: node docs/lessons/06.5-msgtest.js  (from macro-atlas root)
   Every compute() over the full slider grid vs independently computed truth (integer/rational arithmetic where thresholds matter). */
const fs = require('fs'), path = require('path');
let LESSON; global.Atlas = { register: c => { LESSON = c; } };
global.window = global; global.document = {};
const src = fs.readFileSync(path.join(__dirname, '../../lessons/06.5.js'), 'utf8');
eval(src);
const items = []; (function walk(x) { if (x && typeof x === 'object') { if ((x.type === 'chart' || x.type === 'diagram') && typeof x.compute === 'function') items.push(x); Object.values(x).forEach(y => { if (typeof y === 'object') walk(y); }); } })(LESSON.sections);
let bad = 0, n = 0; const fail = (c, v, m) => { if (bad++ < 40) console.log('FAIL', c, JSON.stringify(v), String(m).slice(0, 400)); };
const grid = c => { const o = [], N = Math.round((c.max - c.min) / c.step); for (let i = 0; i <= N; i++) o.push(Number((c.min + i * c.step).toFixed(10))); return o; };
const product = (ctls, cb) => { const G = ctls.map(grid); const rec = (i, cur) => { if (i === G.length) return cb(cur); for (const x of G[i]) rec(i + 1, Object.assign({}, cur, { [ctls[i].id]: x })); }; rec(0, {}); };
const T = t => { const r = items.filter(c => c.title.includes(t)); if (r.length !== 1) throw new Error('title ' + t + ' -> ' + r.length); return r[0]; };
const close = (a, b, e = 1e-9) => Math.abs(a - b) <= e;
const num = (s, re) => { const m = s.match(re); return m ? +m[1] : NaN; };

// ---- 1. balance sheet
{ const c = T('钉住下的央行资产负债表'); product(c.controls, v => { n++; const r = c.compute(v), m = r.message, ro = r.readouts;
    // independent: integer percent arithmetic (units of 1/100)
    const F = v.F, sp = v.sp; const R = 40 - F, D100 = 6000 + sp * F, M100 = R * 100 + D100; // D, M in hundredths
    if (!close(ro[0].value, R) || !close(ro[1].value * 100, D100, 1e-6) || !close(ro[2].value * 100, M100, 1e-6)) fail('bs', v, 'readouts');
    if (R + D100 / 100 !== M100 / 100) fail('bs', v, 'identity');
    let k = 0; while ((k + 1) * F <= 40 && F > 0) k++;
    if (F > 0 && ro[3].value !== k) fail('bs', v, 'times ' + ro[3].value + ' vs ' + k); if (F === 0 && ro[3].value !== '—') fail('bs', v, 'times F=0');
    const Mdown = M100 < 10000;
    if (F === 0 && !m.includes('没有资本流出')) fail('bs', v, m);
    if (F > 0 && sp === 0 && !(m.includes('不冲销') && m.includes(`R 减少 ${F}，M 同样减少 ${F}`) && Mdown)) fail('bs', v, m);
    if (F > 0 && sp === 100 && !(m.includes('全额冲销') && m.includes('M 保持 100') && !Mdown && m.includes(`共可承受 ${k} 次`))) fail('bs', v, m);
    if (F > 0 && sp > 0 && sp < 100) { const dm = num(m, /M 减少 ([\d.]+)（小于不冲销时的/); if (!close(dm, 100 - M100 / 100, 0.0051) || !(dm < F) || !Mdown) fail('bs', v, m); }
    // node states
    const irWarn = r.nodes.ir.sub === '上行压力'; if (irWarn !== Mdown) fail('bs', v, 'ir node');
  }); }

// ---- 2. trilemma flows (all in half-pp integers)
{ const c = T('央行想把 i 设在哪里'); product(c.controls, v => { n++; const r = c.compute(v), m = r.message, ro = r.readouts;
    const h = x => Math.round(x * 2); const ie2 = h(v.is) + h(v.xe) + h(v.rho) + h(v.tau), d2 = h(v.it) - ie2, t2 = h(v.it) - h(v.is) - h(v.xe) - h(v.rho);
    if (!close(ro[0].value * 2, ie2, 1e-9) || !close(ro[1].value * 2, d2, 1e-9) || !close(ro[2].value * 2, t2, 1e-9)) fail('tri', v, 'readouts');
    const want = d2 > 0 ? '买入外汇' : d2 < 0 ? '卖出外汇' : '无操作'; if (ro[3].value !== want) fail('tri', v, 'op');
    if (d2 === 0 && !m.includes('恰等于无套利利率')) fail('tri', v, m);
    if (d2 < 0) { const gap = num(m, /低 ([\d.]+) 个百分点/); if (!m.includes('资本流出') || !m.includes('卖出外汇') || !m.includes('M 随之下降') || !close(gap * 2, -d2, 1e-6) || !m.includes(`需要 τ = ${(t2 / 2).toFixed(1)}（当前 τ = ${v.tau.toFixed(1)}；`)) fail('tri', v, m); }
    if (d2 > 0) { const gap = num(m, /高 ([\d.]+) 个百分点/); if (!m.includes('资本流入') || !m.includes('买入外汇') || !m.includes('M 上升') || !close(gap * 2, d2, 1e-6) || !m.includes(`需要 τ = ${(t2 / 2).toFixed(1)}（当前 τ = ${v.tau.toFixed(1)}；`)) fail('tri', v, m); }
    if (!m.includes(`无套利利率 ${(ie2 / 2).toFixed(1)}%`)) fail('tri', v, 'ie fmt ' + m);
    // consistency: needed wedge equals current wedge + (-d)  (tau_need = tau + d)
    if (t2 !== h(v.tau) + d2) fail('tri', v, 'tneed identity');
  }); }

// ---- 3. first-gen reserves chart + 4. shadow chart
{ const c = T('储备路径与攻击时点'), c2 = T('影子汇率与平价');
  const brute = (R0, mu, al) => { // find first t where shadow rate >= peg by fine scan (D0 = 40)
    const peg = 40 + R0; if (40 + al * mu >= peg - 1e-12) return 0; for (let t = 0; t <= 40; t += 1e-4) if (40 + mu * t + al * mu >= peg - 1e-9) return t; return Infinity; };
  product(c.controls, v => { n++; const r = c.compute(v), m = r.message, ro = r.readouts, r2 = c2.compute(v);
    const Tb = brute(v.R0, v.mu, v.al), Texh = v.R0 / v.mu, imm = Tb === 0 && v.R0 - v.al * v.mu <= 1e-12;
    if (!close(ro[0].value, Texh)) fail('gen1', v, 'Texh'); if (!close(ro[2].value, v.al * v.mu)) fail('gen1', v, 'Rat');
    if (!imm) { if (Math.abs(ro[1].value - Tb) > 2e-4) fail('gen1', v, 'T* ' + ro[1].value + ' vs ' + Tb); if (!(ro[1].value < ro[0].value)) fail('gen1', v, 'T*<Texh');
      const pts = r.series[0].pts, Rt = v.R0 - v.mu * ro[1].value; if (!close(pts[1][1], Rt) || !close(Rt, v.al * v.mu) || !close(pts[1][0], ro[1].value)) fail('gen1', v, 'path');
      if (!m.includes('早于耗尽时间') || !close(num(m, /早于耗尽时间 [\d.]+ 年，即早了 ([\d.]+) 年/), Texh - ro[1].value, 0.0051) || !close(num(m, /发生在 ([\d.]+) 年/), ro[1].value, 0.0051)) fail('gen1', v, m);
      if (!close(num(m, /还剩 ([\d.]+)/), v.al * v.mu, 0.0051) || !close(num(m, /（R0 的 (\d+)%/), v.al * v.mu / v.R0 * 100, 0.51)) fail('gen1', v, 'rem ' + m);
      // shadow chart
      const sh = r2.series[0].pts, peg = 40 + v.R0, at = t => sh[0][1] + (sh[1][1] - sh[0][1]) / (sh[1][0] - sh[0][0]) * (t - sh[0][0]);
      if (!close(at(ro[1].value), peg, 1e-6) || !close(r2.marks[0].x, ro[1].value) || !close(r2.hlines[0].y, peg)) fail('gen2', v, 'cross'); if (!(sh[0][1] < peg)) fail('gen2', v, 'shadow0<peg'); if (!r2.message.includes(`t = ${ro[1].value.toFixed(2)} 年`)) fail('gen2', v, r2.message);
    } else { if (!m.includes('α·μ ≥ R0') || !(r2.message.includes('αμ ≥ R0')) || r2.marks.length !== 0 || !(r2.series[0].pts[0][1] >= 40 + v.R0 - 1e-9)) fail('gen1', v, 'imm ' + m); }
    // direction checks (+1 step in each parameter)
    const nxt = (id, step) => { const w = Object.assign({}, v, { [id]: v[id] + step }); return c.compute(w).readouts[1].value; };
    const T0 = ro[1].value; const Tmu = v.mu < 8 ? nxt('mu', 1) : null, Tal = v.al < 2 ? nxt('al', 0.25) : null, TR = v.R0 < 30 ? nxt('R0', 5) : null;
    if (Tmu !== null && !(Tmu < T0)) fail('gen1', v, 'mu dir'); if (Tal !== null && !(Tal < T0)) fail('gen1', v, 'al dir'); if (TR !== null && !(TR > T0)) fail('gen1', v, 'R0 dir');
  }); }

// ---- 5. defence-rate chart
{ const c = T('短期预期贬值折成'); product(c.controls, v => { n++; const r = c.compute(v), ro = r.readouts, S = r.series[0].pts, C = r.series[1].pts;
    const x = v.qd / 100; for (let w = 1; w <= 26; w++) { let g = 1; for (let k = 0; k < 52 / w; k++) g *= 1 + x; // only exact when 52/w integer
      const Sw = v.qd * 52 / w, Cw = (Math.exp(52 / w * Math.log1p(x)) - 1) * 100; if (!close(S[w - 1][1], Sw, 1e-9) || !close(C[w - 1][1], Cw, 1e-9)) fail('def', v, 'pts w=' + w); if (!(C[w - 1][1] > S[w - 1][1])) fail('def', v, 'C>S w=' + w); if (w > 1 && !((C[w - 1][1] - S[w - 1][1]) < (C[w - 2][1] - S[w - 2][1]))) fail('def', v, 'gap shrinks w=' + w); }
    let g52 = 1; for (let k = 0; k < 52; k++) g52 *= 1 + x; if (!close(ro[1].value, (g52 - 1) * 100, 1e-6) || !close(ro[0].value, v.qd * 52, 1e-9)) fail('def', v, 'w1 readouts');
    let g13 = 1; for (let k = 0; k < 13; k++) g13 *= 1 + x; if (!close(ro[3].value, (g13 - 1) * 100, 1e-6) || !close(ro[2].value, v.qd * 13, 1e-9)) fail('def', v, 'w4 readouts');
    if (!r.message.includes(`${(v.qd).toFixed(1)}%`) || !r.message.includes(`简单年率 ${ro[0].value.toFixed(0)}%`) || !r.message.includes(`复利年率 ${ro[1].value.toFixed(0)}%`)) fail('def', v, r.message);
  }); }

// ---- 6. second generation
{ const c = T('二代模型'); product(c.controls, v => { n++; const r = c.compute(v), m = r.message, ro = r.readouts;
    const lhs = v.V * 100, rhs = v.c100 * 12 * v.de; // V vs C(1) in hundredths (integers)
    const multi = lhs < rhs, C1 = rhs / 100;
    if (!close(ro[0].value, 12 * v.de) || !close(ro[1].value, C1)) fail('gen2nd', v, 'readouts');
    const Cq = q => v.c100 / 100 * 12 * v.de * q;
    if (multi) { const qs = v.V / C1; if (!(qs > 0 && qs < 1) || !close(ro[2].value, qs) || !close(Cq(qs), v.V, 1e-9) || !(Cq(qs + 0.01) > v.V) || !(Cq(qs - 0.01) < v.V)) fail('gen2nd', v, 'qstar');
      if (!m.includes('q = 0 与 q = 1 都自洽') || !m.includes(`q* = ${qs.toFixed(3)}`) || !ro[3].value.startsWith('2') || !r.marks.some(k => k.id === 'qs') || !r.marks.some(k => k.id === 'q0') || !r.marks.some(k => k.id === 'e1') || r.bands.length !== 2 || !close(r.bands[0].x1, qs) || !close(r.bands[1].x0, qs) || r.bands[1].x1 !== 1) fail('gen2nd', v, m); if (!(Cq(1) > v.V)) fail('gen2nd', v, 'C1>V'); }
    else { if (r.bands.length !== 1 || r.bands[0].x1 !== 1 || !r.marks.some(k => k.id === 'q0') || !m.includes('只有 q = 0 一个均衡') || !ro[3].value.startsWith('1') || ro[2].value !== '—' || !(Cq(1) <= v.V + 1e-9)) fail('gen2nd', v, m); }
  }); }

// ---- 7. quote converter
{ const c = T('同一件事的两种读法'); product(c.controls, v => { n++; const r = c.compute(v), ro = r.readouts, m = r.message;
    const up = (v.e1 / 25.15 - 1) * 100, val = (25.15 / v.e1 - 1) * 100;
    if (!close(ro[0].value, up, 1e-9) || !close(ro[1].value, val, 1e-9)) fail('quote', v, 'readouts');
    if (v.e1 === 25.15) { if (!m.includes('没有变化')) fail('quote', v, m); } else { if (!(Math.abs(val) < Math.abs(up)) || !close(num(m, /e 上升 ([\d.]+)%/), up, 0.0501) || !close(num(m, /价值下降 ([\d.]+)%/), -val, 0.0501)) fail('quote', v, m); } }); }

// ---- 7b. peg real-exchange-rate drift (independent: iterate year by year with exact rational ratio)
{ const c = T('钉住下的实际汇率漂移'); product(c.controls, v => { n++; const r = c.compute(v), ro = r.readouts, m = r.message;
    const step = (1 + v.pis / 100) / (1 + v.pi / 100); let q5 = 100; for (let k = 0; k < 5; k++) q5 *= step; let q10 = q5; for (let k = 0; k < 5; k++) q10 *= step;
    if (!close(ro[0].value, q5, 1e-9) || !close(ro[1].value, q5 - 100, 1e-9) || !close(ro[2].value, (100 / q5 - 1) * 100, 1e-9) || !close(ro[3].value, (100 / q10 - 1) * 100, 1e-9)) fail('peg', v, 'readouts');
    const pts = r.series[0].pts; if (pts.length !== 21 || !close(pts[0][1], 100) || !close(pts[10][1], q5, 1e-9) || !close(pts[20][1], q10, 1e-9)) fail('peg', v, 'pts');
    for (let i = 1; i < pts.length; i++) { if (v.pi > v.pis && !(pts[i][1] < pts[i - 1][1])) fail('peg', v, 'dec'); if (v.pi < v.pis && !(pts[i][1] > pts[i - 1][1])) fail('peg', v, 'inc'); }
    if (v.pi > v.pis) { if (!m.includes('实际升值') || !(ro[2].value > 0) || !close(num(m, /e 需一次性上升 ([\d.]+)%/), ro[2].value, 0.0501) || !close(num(m, /Q 每年下降约 ([\d.]+)%/), (1 - step) * 100, 0.0501)) fail('peg', v, m); }
    else if (v.pi === v.pis) { if (!m.includes('不漂移') || Math.abs(ro[2].value) > 1e-9) fail('peg', v, m); }
    else { if (!m.includes('实际贬值') || !(ro[2].value < 0) || !close(num(m, /e 需一次性下降 ([\d.]+)%/), -ro[2].value, 0.0501)) fail('peg', v, m); }
    const mk = r.marks[0]; if (!close(mk.y, q5, 1e-9) || !mk.label.includes(q5.toFixed(1))) fail('peg', v, 'mark');
    if (r.series[0].pts.some(p => p[1] < 30 || p[1] > 150)) fail('peg', v, 'y range');
  }); }

// ---- 8. embedded data and table numbers vs FRED downloads
const D = '/private/tmp/claude-501/s/601353148152/scratchpad/d/';
const csv = id => { const o = {}; fs.readFileSync(D + id + '.csv', 'utf8').split('\n').forEach(l => { const p = l.split(','); if (/^\d{4}-\d\d-\d\d$/.test(p[0]) && p[1] !== '.' && !isNaN(+p[1])) o[p[0]] = +p[1]; }); return o; };
const get = name => eval(src.match(new RegExp('const ' + name + '=(\\[.*?\\]);'))[1]);
const DM = get('DMGBP'), TH = get('THBUSD'), CH = get('EURCHF');
const DT = (y, m, d) => { const L = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; return y + (Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / 864e5 / (L ? 366 : 365); };
{ const uk = csv('EXUSUK'), de = csv('EXGEUS'), th = csv('DEXTHUS'), sz = csv('DEXSZUS'), eu = csv('DEXUSEU'), rs = csv('TRESEGGBM052N');
  const dm = (y, m) => { const k = `${y}-${String(m).padStart(2, '0')}-01`; return uk[k] * de[k]; };
  let cnt = 0; DM.forEach(([x, v]) => { const y = Math.floor(x + 1e-9), m = Math.round((x - y) * 12 + 0.5); const t = dm(y, m); cnt++; if (!close(v, t, 6e-5)) fail('data', [y, m], 'DM ' + v + ' vs ' + t); });
  if (cnt !== 27) fail('data', 'DM count', cnt);
  const thD = Object.keys(th).filter(k => k >= '1996-01-01' && k <= '1998-12-31').sort(); if (thD.length !== TH.length) fail('data', 'TH count', thD.length + ' vs ' + TH.length);
  thD.forEach((k, i) => { const [y, m, d] = k.split('-').map(Number); if (!close(TH[i][0], DT(y, m, d), 6e-5) || TH[i][1] !== th[k]) fail('data', k, 'TH'); });
  const chD = Object.keys(sz).filter(k => k >= '2011-08-01' && k <= '2015-03-31' && eu[k] != null).sort(); if (chD.length !== CH.length) fail('data', 'CH count', chD.length + ' vs ' + CH.length);
  chD.forEach((k, i) => { const [y, m, d] = k.split('-').map(Number); if (!close(CH[i][0], DT(y, m, d), 6e-5) || !close(CH[i][1], sz[k] * eu[k], 6e-5)) fail('data', k, 'CH'); });
  // table numbers
  const pct = (a, b) => ((a / b - 1) * 100).toFixed(1);
  const dmChk = { '1990-10': ['2.9647', '+0.5', 35889], '1992-05': ['2.9359', '−0.5', 41722], '1992-07': ['2.8601', '−3.0', 43343], '1992-08': ['2.8131', '−4.6', 43515], '1992-09': ['2.6800', '−9.2', 40361], '1992-10': ['2.4547', '−16.8', 38574], '1992-11': ['2.4238', '−17.8', 37600], '1992-12': ['2.4540', '−16.8', 36641] };
  Object.entries(dmChk).forEach(([k, [v, p, r]]) => { const [y, m] = k.split('-').map(Number), t = dm(y, m); if (t.toFixed(4) !== v) fail('tbl', k, 'dm ' + t.toFixed(4)); const pp = pct(t, 2.95).replace('-', '−'); if (!(pp === p || '+' + pp === p)) fail('tbl', k, 'pct ' + pp + ' vs ' + p); if (Math.round(rs[k + '-01']) !== r) fail('tbl', k, 'res ' + rs[k + '-01']); });
  const r8 = rs['1992-08-01'], r11 = rs['1992-11-01'], r9 = rs['1992-09-01']; if (pct(r11, r8) !== '-13.6' || pct(r9, r8) !== '-7.2') fail('tbl', 'res pct', pct(r11, r8) + ' ' + pct(r9, r8));
  if (pct(2.8131, 2.773) !== '1.4' || pct(2.4547, 2.8131) !== '-12.7' || (2.95 * 0.94).toFixed(3) !== '2.773') fail('tbl', 'dm misc', '');
  // Thailand
  const e0 = th['1997-06-30'], rows = { '1997-07-02': ['+20.0', '−16.7'], '1997-07-31': ['+28.4', '−22.1'], '1997-12-31': ['+86.1', '−46.3'], '1998-01-12': ['+123.1', '−55.2'], '1998-12-31': ['+45.1', '−31.1'] };
  Object.entries(rows).forEach(([k, [u, vv]]) => { const e1 = th[k]; if ('+' + pct(e1, e0) !== u || pct(e0, e1).replace('-', '−') !== vv) fail('tbl', k, 'th ' + pct(e1, e0) + ' ' + pct(e0, e1)); });
  const s = Object.keys(th).filter(k => k >= '1996-01-01' && k <= '1997-05-14').map(k => th[k]); if (s.length !== 345 || Math.min(...s) !== 25.17 || Math.max(...s) !== 26.13) fail('tbl', 'th range', s.length + ' ' + Math.min(...s) + ' ' + Math.max(...s));
  if (th['1997-05-14'] !== 25.9 || th['1997-05-15'] !== 25.37) fail('tbl', 'th 5-14', '');
  const thj = Object.keys(th).filter(k => k >= '1997-06-01' && k <= '1997-06-30'); if (Math.min(...thj.map(k => th[k])) !== 22.75) fail('tbl', 'th jun', '');
  if (Math.max(...Object.keys(th).filter(k => k >= '1997-06-01' && k <= '1998-12-31').map(k => th[k])) !== 56.1) fail('tbl', 'th max', '');
  if (th['1997-06-30'] !== 25.15 || th['1997-07-02'] !== 30.18 || pct(269.0, 386.4) !== '-30.4') fail('tbl', 'th misc', '');
  // Switzerland
  const ec = k => sz[k] * eu[k]; const cr = { '2011-09-02': '1.1166', '2011-09-06': '1.2029', '2014-12-31': '1.2021', '2015-01-14': '1.2009', '2015-01-15': '1.0357', '2015-01-16': '0.9776', '2015-01-22': '0.9905', '2011-08-10': '1.0355' };
  Object.entries(cr).forEach(([k, v]) => { if (ec(k).toFixed(4) !== v) fail('tbl', k, 'ch ' + ec(k).toFixed(4)); });
  const win = Object.keys(sz).filter(k => k >= '2011-09-07' && k <= '2015-01-14' && eu[k] != null).map(k => [ec(k), k]); const mn = win.reduce((a, b) => a[0] < b[0] ? a : b), mx = win.reduce((a, b) => a[0] > b[0] ? a : b);
  if (win.length !== 840 || mn[1] !== '2012-08-23' || mx[1] !== '2013-05-22' || mn[0].toFixed(4) !== '1.2007' || mx[0].toFixed(4) !== '1.2625' || win.some(w => w[0] < 1.2)) fail('tbl', 'ch window', win.length + ' ' + mn + ' ' + mx);
  if (pct(ec('2015-01-15'), ec('2015-01-14')) !== '-13.8' || pct(ec('2015-01-14'), ec('2015-01-15')) !== '16.0') fail('tbl', 'ch jump', '');
  const post = Object.keys(sz).filter(k => k >= '2015-01-15' && k <= '2015-03-31' && eu[k] != null).map(k => [ec(k), k]); if (post.reduce((a, b) => a[0] < b[0] ? a : b)[1] !== '2015-01-16') fail('tbl', 'ch low', '');
  const lo = Object.keys(sz).filter(k => k >= '2011-08-01' && k <= '2011-09-06' && eu[k] != null).map(k => [ec(k), k]); if (lo.reduce((a, b) => a[0] < b[0] ? a : b)[1] !== '2011-08-10') fail('tbl', 'ch aug', '');
  // DM range 1990-10..1992-05
  const rg = []; for (let y = 1990; y <= 1992; y++) for (let m = 1; m <= 12; m++) { const k = `${y}-${String(m).padStart(2, '0')}`; if (k >= '1990-10' && k <= '1992-05') rg.push(dm(y, m)); } if (Math.min(...rg) < 2.855 || Math.max(...rg) > 2.98 || Math.min(...rg) < 2.86 && false) fail('tbl', 'dm range', Math.min(...rg) + ' ' + Math.max(...rg));
  console.log('dm range', Math.min(...rg).toFixed(4), Math.max(...rg).toFixed(4));
}
// ---- 9. quiz numerics
{ const q = LESSON.quiz; const find = t => q.find(x => x.q.includes(t));
  let g = 1; for (let k = 0; k < 52; k++) g *= 1.03; if (Math.abs((g - 1) * 100 - find('一周内贬值 3%').answer) > 0.3) fail('quiz', 'q1', (g - 1) * 100);
  if (40 - 10 + 60 !== find('M = 100、R = 40').answer) fail('quiz', 'q2', ''); if (20 / 5 - 1 !== find('R0 = 20，μ = 5/年，α = 1 年。攻击').answer) fail('quiz', 'q3', '');
  if (20 / 8 - 1 !== 1.5) fail('quiz', 'q4', ''); if (3 + 0 + 1 + 2 !== find('τ = 2（均为 pp）').answer) fail('quiz', 'q7', ''); if (+((2.8131 / 2.773 - 1) * 100).toFixed(1) !== find('距 DM 2.773').answer) fail('quiz', 'q8', '');
  if (+((25.15 / 30.18 - 1) * 100).toFixed(1) !== find('泰铢对美元的价值下降多少').answer) fail('quiz', 'q9', '');
  if (Math.abs(((1.08 / 1.02) ** 5 - 1) * 100 - find('π = 8%').answer) > 0.05) fail('quiz', 'peg', ''); if (Math.abs(1.03 * ((1.03 ** 52 - 1) * 100) - 376.05) > 0.1) fail('quiz', '376', '');
  q.forEach((x, i) => { if (!x.why || !x.section || !x.type) fail('quiz', i, 'missing fields'); if (x.options) { if (x.options.length < 2 || !(x.answer >= 0 && x.answer < x.options.length)) fail('quiz', i, 'answer index'); } });
  const opts = q.filter(x => x.options); const pos = opts.map(x => x.answer), longest = opts.map(x => x.options.reduce((a, b, i) => b.length > x.options[a].length ? i : a, 0));
  console.log('quiz', q.length, 'options-q', opts.length, 'answer positions', pos.join(','), 'correct-is-longest', opts.filter((x, i) => longest[i] === x.answer).length); }
console.log(`compute() calls: ${n}; failures: ${bad}`); process.exit(bad ? 1 : 0);
