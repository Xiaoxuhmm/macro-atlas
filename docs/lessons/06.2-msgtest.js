/* 06.2 message-vs-truth brute-force test over the FULL slider grids.  Run: node docs/lessons/06.2-msgtest.js  (from macro-atlas root)
   Truth is computed independently (numerical optimisation, not the closed forms used by the page). */
const fs = require('fs'), path = require('path');
let LESSON; global.Atlas = { register: c => { LESSON = c; } };
global.window = global; global.document = {}; global.location = {};
eval(fs.readFileSync(path.join(__dirname, '../../lessons/06.2.js'), 'utf8'));
const blocks = []; (function walk(x) { if (x && typeof x === 'object') { if ((x.type === 'chart' || x.type === 'diagram') && typeof x.compute === 'function') blocks.push(x); Object.values(x).forEach(y => { if (typeof y === 'object') walk(y); }); } })(LESSON.sections);
let bad = 0, n = 0; const fail = (b, v, m) => { if (bad++ < 30) console.log('FAIL', b.title, JSON.stringify(v), m); };
const grid = c => { const o = [], N = Math.round((c.max - c.min) / c.step); for (let i = 0; i <= N; i++) o.push(Number((c.min + i * c.step).toFixed(10))); return o; };
const cart = ctl => ctl.reduce((acc, c) => acc.flatMap(a => grid(c).map(x => Object.assign({}, a, { [c.id]: x }))), [{}]);
const near = (a, b, t) => Math.abs(a - b) <= t;
const by = t => blocks.find(b => b.title.startsWith(t));
const ro = (r, label) => { const x = r.readouts.find(q => q.label.startsWith(label)); return x ? x.value : undefined; };

/* ---- independent numerics for the two-period model ---- */
const Y1 = 100, al = 0.5;
function tern(f, lo, hi) { for (let i = 0; i < 200; i++) { const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; if (f(a) < f(b)) lo = a; else hi = b; } return (lo + hi) / 2; } // maximise concave f
function truth(A, Yb, b, r) {
  const Y2 = K => Yb + A * Math.pow(K, al);
  const W = K => Y1 - K + Y2(K) / (1 + r);
  const K = tern(W, 0, 100);                                         // maximise lifetime resources over investment
  const Wm = W(K), U = c => Math.log(c) + b * Math.log((1 + r) * (Wm - c)); // C2 = (1+r)(W - C1)
  const C1 = tern(U, 1e-9, Wm - 1e-9);
  return { I: K, S: Y1 - C1, CA: Y1 - C1 - K };
}
function truthRaut(A, Yb, b) { // brute-force root of CA(r) by fine scan then bisection
  const f = r => truth(A, Yb, b, r).CA; let lo = -0.5, hi = 3; if (f(lo) > 0 || f(hi) < 0) return null;
  for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (f(m) < 0) lo = m; else hi = m; } return (lo + hi) / 2;
}

/* 1. net vs gross diagram */
{ const b = by('净流不变'); for (const v of cart(b.controls)) { n++; const r = b.compute(v), ca = v.s - v.i, nki = v.i - v.s, gout = v.gin - nki, m = r.message;
  if (!near(ro(r, '经常账户'), ca, 1e-9) || !near(ro(r, '净资本流入'), nki, 1e-9) || !near(ro(r, '总流出'), gout, 1e-9)) fail(b, v, 'readout');
  if (nki > 0 && !/为正：GIN 大于 GOUT，对外净借入，CA 为赤字/.test(m)) fail(b, v, m);
  if (nki < 0 && !/为负：GIN 小于 GOUT，对外净借出，CA 为盈余/.test(m)) fail(b, v, m);
  if (nki === 0 && !/GIN 等于 GOUT/.test(m)) fail(b, v, m);
  if ((v.gin < 0) !== /GIN 为负/.test(m)) fail(b, v, m); if ((gout < 0) !== /GOUT 为负/.test(m)) fail(b, v, m);
  if ((nki > 0) !== (v.gin > gout)) fail(b, v, 'identity'); } }

/* 2. two-period chart: all 4-d grid */
{ const b = by('第一期的投资'); const ctl = b.controls; const cache = {};
  for (const v of cart(ctl)) { n++; const r = b.compute(v), t = truth(v.A, v.Yb, v.b, v.r / 100), ra = truthRaut(v.A, v.Yb, v.b), m = r.message;
    if (!near(ro(r, '投资 I'), t.I, 2e-5) || !near(ro(r, '储蓄 S'), t.S, 2e-5) || !near(ro(r, '经常账户'), t.CA, 4e-5)) fail(b, v, `readout ${ro(r, '投资 I')} ${t.I} ${ro(r, '储蓄 S')} ${t.S}`);
    const rr = r.readouts.find(q => q.label.startsWith('封闭利率')).value;
    if (ra == null ? rr !== '区间外' : Math.abs(parseFloat(rr) - ra * 100) > 0.006) fail(b, v, `raut ${rr} vs ${ra}`);
    const vl = r.vlines || []; const inr = ra != null && ra * 100 >= 0 && ra * 100 <= 12; if (inr !== (vl.length === 1)) fail(b, v, 'vline');
    if (inr && Math.abs(vl[0].x - ra * 100) > 0.006) fail(b, v, 'vline x');
    if (Math.abs(t.CA) < 0.05) { if (!/几乎为 0/.test(m)) fail(b, v, m); }
    else { if (t.CA > 0 && !/S 大于 I，CA 为正（净借出）/.test(m)) fail(b, v, m); if (t.CA < 0 && !/S 小于 I，CA 为负（净借入）/.test(m)) fail(b, v, m);
      if (ra != null) { const wantHi = v.r / 100 > ra; if (wantHi && !/高于封闭利率/.test(m)) fail(b, v, 'rel ' + m); if (!wantHi && !/低于封闭利率/.test(m)) fail(b, v, 'rel ' + m); } }
    if (Math.abs(t.CA) >= 0.05 && ra != null && (t.CA > 0) !== (v.r / 100 > ra)) fail(b, v, 'CA>0 iff r>raut violated');
    cache[[v.A, v.Yb, v.b, v.r].join('|')] = t; }
  // comparative statics on the whole grid (independent truth)
  const key = v => [v.A, v.Yb, v.b, v.r].join('|');
  for (const v of cart(ctl)) for (const [id, f] of [['b', 'S+'], ['A', 'CA-'], ['Yb', 'CA-'], ['r', 'CA+']]) {
    const g = grid(ctl.find(c => c.id === id)), i = g.indexOf(v[id]); if (i + 1 >= g.length) continue; const w = Object.assign({}, v, { [id]: g[i + 1] }), t0 = cache[key(v)], t1 = cache[key(w)];
    n++; if (f === 'S+' && !(t1.S > t0.S)) fail(b, v, 'β↑ should raise S'); if (f === 'CA-' && !(t1.CA < t0.CA)) fail(b, v, id + '↑ should lower CA'); if (f === 'CA+' && !(t1.CA > t0.CA)) fail(b, v, 'r↑ should raise CA');
    if (id === 'b' && !near(t1.I, t0.I, 1e-3)) fail(b, v, 'I should not depend on β'); if (id === 'Yb' && !near(t1.I, t0.I, 1e-3)) fail(b, v, 'I should not depend on Ybar2');
    if (id === 'A' && !(t1.I > t0.I)) fail(b, v, 'A↑ should raise I'); if (id === 'r' && !(t1.I < t0.I)) fail(b, v, 'r↑ should lower I'); }
  // manuscript table values
  const T = (A, Yb, b, r) => truth(A, Yb, b, r), chk = (t, I, S, CA) => { n++; if (!near(t.I, I, 0.006) || !near(t.S, S, 0.006) || !near(t.CA, CA, 0.011)) fail(b, {}, `table ${JSON.stringify(t)} vs ${I} ${S} ${CA}`); };
  chk(T(7, 65, .96, .04), 11.33, 11.31, -0.01); chk(T(7, 65, .98, .04), 11.33, 12.21, 0.88); chk(T(7, 65, .90, .04), 11.33, 8.51, -2.81); chk(T(9, 65, .96, .04), 18.72, 7.54, -11.18);
  chk(T(7, 80, .96, .04), 11.33, 3.95, -7.37); chk(T(7, 50, .96, .04), 11.33, 18.67, 7.35); chk(T(7, 65, .96, .02), 11.77, 10.46, -1.32); chk(T(7, 65, .96, .06), 10.90, 12.13, 1.23);
  n++; if (!near(truthRaut(7, 65, .96) * 100, 4.02, 0.01)) fail(b, {}, 'baseline raut'); }

/* 3. E6 chart */
{ const b = by('稳态 CA/Y'); for (const v of cart(b.controls)) { n++; const r = b.compute(v), ca = v.g * v.b / 100, m = r.message;
  if (!near(ro(r, '稳态 CA/Y'), ca, 1e-9)) fail(b, v, 'readout');
  if (v.b < 0 && !/为负（净债务国）.*为赤字/.test(m)) fail(b, v, m); if (v.b > 0 && !/为正（净债权国）.*为盈余/.test(m)) fail(b, v, m); if (v.b === 0 && !/= 0/.test(m)) fail(b, v, m);
  const p = r.series[0].pts; if (!near(p[0][1], v.g * p[0][0] / 100, 1e-9) || !near(p[1][1], v.g * p[1][0] / 100, 1e-9)) fail(b, v, 'line');
  // steady state by simulation: b(t+1)(1+g) = b + ca
  let bb = v.b / 100; const g = v.g / 100; for (let t = 0; t < 3; t++) { const nb = (bb + g * v.b / 100) / (1 + g); if (!near(nb, bb, 1e-12)) fail(b, v, 'steady state'); bb = nb; } } }

/* 4. two-bloc world */
{ const b = by('两个集团'); for (const v0 of cart(b.controls)) { const v = Object.assign({ b2: 0.96 }, v0); n++; const r = b.compute(v0), w = v.w / 100, m = r.message;
  const CAw = x => w * truth(7, 65, v.b1, x).CA + (1 - w) * truth(7, 65, v.b2, x).CA; let lo = -0.5, hi = 3; for (let i = 0; i < 80; i++) { const mid = (lo + hi) / 2; if (CAw(mid) < 0) lo = mid; else hi = mid; } const rs = (lo + hi) / 2;
  if (!near(ro(r, '世界出清利率'), rs * 100, 0.006)) fail(b, v, `r* ${ro(r, '世界出清利率')} vs ${rs * 100}`);
  const c1 = truth(7, 65, v.b1, rs).CA, c2 = truth(7, 65, v.b2, rs).CA; if (!near(ro(r, '集团 1 的 CA'), c1, 5e-4) || !near(ro(r, '集团 2 的 CA'), c2, 5e-4)) fail(b, v, 'CA readouts');
  if (!near(w * c1 + (1 - w) * c2, 0, 2e-3)) fail(b, v, 'world CA not zero');
  const ra1 = truthRaut(7, 65, v.b1), ra2 = truthRaut(7, 65, v.b2); const d = Math.round((v.b1 - v.b2) * 100);
  if (d > 0) { if (!/β1 大于 β2/.test(m) || !(ra1 < rs && rs < ra2) || !(c1 > 0 && c2 < 0) || !/集团 1 CA 为正（净借出），集团 2 为负/.test(m)) fail(b, v, 'd>0 ' + m); }
  else if (d < 0) { if (!/β1 小于 β2/.test(m) || !(ra2 < rs && rs < ra1) || !(c1 < 0 && c2 > 0) || !/集团 1 CA 为负（净借入），集团 2 为正/.test(m)) fail(b, v, 'd<0 ' + m); }
  else if (!/β1 等于 β2/.test(m) || !near(rs, ra1, 1e-4) || !near(c1, 0, 2e-3)) fail(b, v, 'd=0 ' + m);
  // saving-glut direction: raising b1 lowers r*
  if (v.b1 + 0.02 <= 1.0001) { const CAw2 = x => w * truth(7, 65, v.b1 + 0.02, x).CA + (1 - w) * truth(7, 65, v.b2, x).CA; let l = -0.5, h = 3; for (let i = 0; i < 80; i++) { const mid = (l + h) / 2; if (CAw2(mid) < 0) l = mid; else h = mid; } if (!((l + h) / 2 < rs)) fail(b, v, 'β1↑ should lower r*'); } } }

/* 5. sudden stop diagram (message wording re-tested after VA m5 / VC minor-1: CA0 >= 0 and deficit->surplus cases) */
{ const b = by('突然中断的账务'); const R3 = x => Math.round(x * 1e6) / 1e6; let cnt = { up: {}, down: {} };
  for (const v of cart(b.controls)) { n++; const r = b.compute(v), phi = v.phi / 100, m = r.message;
  const ca0 = R3(v.gout0 - v.gin0), gin1 = v.gin0 * (1 - phi), gout1 = v.gout0 - v.rd - v.rp, ca1 = R3(gout1 - gin1), dca = ca1 - ca0, gap = phi * v.gin0;
  if (!near(ro(r, '突后 CA1'), ca1, 1e-9) || !near(ro(r, 'ΔCA'), dca, 1e-6) || !near(ro(r, '缺口'), gap, 1e-9) || !near(ro(r, '突前 CA0'), ca0, 1e-9)) fail(b, v, 'readout');
  if (!near(dca, gap - v.rd - v.rp, 1e-6)) fail(b, v, 'ΔCA identity');
  { const sub = r.nodes.ca.sub; if (/[-−]0\.0(?!\d)/.test(sub)) fail(b, v, 'ca node sub shows negative zero: ' + sub); if (Math.abs(ca1) < 1e-9 && !/→ 0\.0$/.test(sub)) fail(b, v, 'ca node sub zero: ' + sub); }
  // independent classification of the CA movement from signs only
  const sgn = x => (x > 1e-9 ? 1 : x < -1e-9 ? -1 : 0), s0 = sgn(ca0), s1 = sgn(ca1);
  const upWord = { '-1,-1': '赤字缩小', '-1,0': '赤字消除', '-1,1': '由赤字转为盈余', '0,1': '由平衡转为盈余', '1,1': '盈余扩大' };
  const dnWord = { '1,1': '盈余缩小', '1,0': '盈余消除', '1,-1': '由盈余转为赤字', '0,-1': '由平衡转为赤字', '-1,-1': '赤字扩大' };
  if (Math.abs(dca) < 1e-9) { if (!/恰好填满.*CA 不必调整/.test(m) || /收缩|被迫上升|下降/.test(m)) fail(b, v, m); }
  else if (dca > 0) { const w = upWord[s0 + ',' + s1]; cnt.up[w] = (cnt.up[w] || 0) + 1;
    if (!w || !m.includes('小于缺口') || !m.includes('CA 被迫上升 ' + (+dca).toFixed(1) + ' 个百分点（' + w + '）') || /收缩|更负/.test(m) || !(v.rd + v.rp < gap)) fail(b, v, m); }
  else { const w = dnWord[s0 + ',' + s1]; cnt.down[w] = (cnt.down[w] || 0) + 1;
    if (!w || !m.includes('大于缺口') || !m.includes('CA 比突前下降 ' + (+(-dca)).toFixed(1) + ' 个百分点（' + w + '）') || /收缩|更负/.test(m) || !(v.rd + v.rp > gap)) fail(b, v, m); } }
  console.log('stop-message categories seen', JSON.stringify(cnt)); }

/* 6. bank balance sheet */
{ const b = by('银行净值'); for (const v of cart(b.controls)) { n++; const r = b.compute(v), nw = v.k - (100 - v.k) * (v.fp / 100) * (v.d / 100), m = r.message, dstar = v.fp > 0 ? 100 * v.k / ((100 - v.k) * v.fp / 100) : null;
  if (!near(ro(r, '当前净值'), nw, 1e-9)) fail(b, v, 'readout');
  const sh = r.readouts[1].value; if (dstar == null ? !/无/.test(sh) : !near(parseFloat(sh), dstar, 0.051)) fail(b, v, 'd* ' + sh);
  if (nw > 1e-9 && !/为正/.test(m)) fail(b, v, m); if (nw < -1e-9 && !/为负/.test(m)) fail(b, v, m);
  if (dstar != null && ((v.d > dstar + 1e-9) !== (nw < -1e-9))) fail(b, v, 'd vs d*'); } }


/* 7. static real-data charts: claims in page text vs the plotted points (values themselves re-derived from WDI / IMF / FRED downloads by an independent script, 2026-12-20) */
{ const chart = t => { let r; (function walk(x) { if (x && typeof x === 'object') { if (x.type === 'chart' && x.title.startsWith(t)) r = x; Object.values(x).forEach(y => { if (typeof y === 'object') walk(y); }); } })(LESSON.sections); return r; };
  const tips = chart('美国 10 年期 TIPS').series[0].pts, tv = Object.fromEntries(tips); n += 6;
  const rng = (a, b) => { const v = []; for (let y = a; y <= b; y++) v.push(tv[y]); return v; };
  if (Math.min(...rng(2003, 2008)) !== 1.77 || Math.max(...rng(2003, 2008)) !== 2.31) fail({ title: 'tips' }, {}, '2003-08 range');
  if (!(Math.max(...rng(2010, 2021)) < 1.77)) fail({ title: 'tips' }, {}, '2010-21 below 1.77');
  if (JSON.stringify(tips.filter(r => r[1] < 0).map(r => r[0])) !== '[2012,2020,2021]') fail({ title: 'tips' }, {}, 'negative years');
  if (Math.min(...rng(2023, 2026)) !== 1.68 || Math.max(...rng(2023, 2026)) !== 2.28) fail({ title: 'tips' }, {}, '2023-26 range');
  const inc = chart('各收入组'), tab = (function f(x) { let r; (function walk(y) { if (y && typeof y === 'object') { if (y.type === 'table' && y.title.startsWith('各收入组')) r = y; Object.values(y).forEach(z => { if (typeof z === 'object') walk(z); }); } })(x); return r; })(LESSON.sections);
  inc.series.forEach((se, j) => se.pts.forEach((pt, i) => { n++; const cell = tab.rows[i][j + 1].replace('−', '-').replace('+', ''); if (Math.abs(parseFloat(cell) - pt[1]) > 1e-9) fail({ title: 'inc' }, {}, 'table vs chart ' + se.id + i); }));
  const us = chart('美国：总流入').series.find(q => q.id === 'ca').pts; n++; if (!(us.length === 22 && us.every(p => p[1] < 0) && Math.min(...us.map(p => p[1])) === -1199 && Math.max(...us.map(p => p[1])) === -322)) fail({ title: 'US' }, {}, 'US CA all negative range -322..-1199'); }

// quiz numeric answers vs independent arithmetic
{ const q = LESSON.quiz; n += 7; const A = x => q.find(z => z.q.startsWith(x)).answer;
  if (A('某国 S = 24%') !== -3) fail({ title: 'quiz' }, {}, 'q1'); if (A('某国 GIN = 15%') !== (7 - 4 - 2) - (15 * 0.4)) fail({ title: 'quiz' }, {}, 'q2');
  if (A('同上（GIN0') !== 0.6 * 15) fail({ title: 'quiz' }, {}, 'q3'); if (!near(A('名义 GDP 增速'), 0.04 * -0.75 * 100, 1e-9)) fail({ title: 'quiz' }, {}, 'q4');
  if (!near(A('读表：泰国'), -3.0 - (-14.7), 1e-9)) fail({ title: 'quiz' }, {}, 'q6'); if (!near(A('示意：一家银行'), 100 * 10 / 45, 0.06)) fail({ title: 'quiz' }, {}, 'q12');
  const ans = q.filter(z => z.options).map(z => z.answer), lens = q.filter(z => z.options).map(z => z.options.map(o => o.length)); console.log('option answer positions', ans.join(','), '| correct is longest in', q.filter(z => z.options).filter(z => z.options[z.answer].length === Math.max(...z.options.map(o => o.length))).length, 'of', ans.length); }

console.log(`msgtest 06.2: ${n} cases, ${bad} failures; compute blocks tested: ${blocks.length}`);
process.exit(bad ? 1 : 0);
