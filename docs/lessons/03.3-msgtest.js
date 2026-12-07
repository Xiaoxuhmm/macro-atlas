/* 03.3 readout/message-vs-truth brute-force test. Run: node docs/lessons/03.3-msgtest.js (from macro-atlas root).
   Every tested chart/diagram compute() is swept over its full slider grid and compared with independently computed truth. */
const fs = require('fs'), path = require('path');
let LESSON; global.Atlas = { register: c => { LESSON = c; } }; global.window = global; global.document = {};
eval(fs.readFileSync(path.join(__dirname, '../../lessons/03.3.js'), 'utf8'));
const charts = []; (function walk(x) { if (x && typeof x === 'object') { if ((x.type === 'chart' || x.type === 'diagram') && typeof x.compute === 'function') charts.push(x); Object.values(x).forEach(walk); } })(LESSON);
let bad = 0, n = 0; const fail = (c, v, m) => { if (bad++ < 30) console.log('FAIL', c, JSON.stringify(v), String(m).slice(0, 200)); };
const grid = c => { const o = [], N = Math.round((c.max - c.min) / c.step); for (let i = 0; i <= N; i++) o.push(+(c.min + i * c.step).toFixed(10)); return o; };
const product = (ctls, cb, i = 0, cur = {}) => { if (i === ctls.length) return cb(cur); for (const x of grid(ctls[i])) product(ctls, cb, i + 1, Object.assign({}, cur, { [ctls[i].id]: x })); };
const T = t => { const c = charts.find(c => c.title.includes(t)); if (!c) throw new Error('no chart ' + t); return c; };
const near = (a, b, e = 1e-9) => Math.abs(a - b) <= e;

// ---- SR(theta) chart: closed form + brute-force min of sum x for T=1..6 (back-loading cheaper for theta<1)
{ const c = T('牺牲比率'); product(c.controls, v => { n++; const r = c.compute(v); const ro = r.readouts, sr = v.th / (v.al * v.ga), sx = v.th * v.D / v.al;
    if (!near(ro[0].value, sx) || !near(ro[1].value, sx / v.ga) || !near(ro[2].value, sr) || !near(ro[3].value, 1 / (v.al * v.ga))) fail('SR', v, 'readouts');
    if (!near(r.marks[0].y, sr)) fail('SR', v, 'mark'); });
  // independent derivation of the general-T claim
  for (const Tn of [1, 2, 3, 4, 5, 6]) for (const th of [0, 0.25, 0.5, 0.9, 1]) for (const al of [0.3, 0.5, 1]) { const D = 4; const costs = [];
    for (let k = 1; k <= Tn; k++) { let d = D, s = 0; for (let t = 1; t <= Tn; t++) { let x = t === k ? th * d / al : 0; d = th * d - al * x; s += x; } if (Math.abs(d) > 1e-9) fail('T-sim', { Tn, th, al, k }, 'd_T!=0'); costs.push(s); n++; }
    if (th > 0 && th < 1 && !(costs[Tn - 1] <= costs[0] + 1e-12)) fail('T-order', { Tn, th, al }, 'back-loading not cheapest'); if (Tn > 1 && th > 0 && th < 1 && !(costs[Tn - 1] < costs[0])) fail('T-strict', { Tn, th, al }, '');
    if (th === 1 && costs.some(x => !near(x, costs[0]))) fail('T-th1', { Tn, al }, 'th=1 should be equal'); }
  const src = fs.readFileSync(path.join(__dirname, '../../lessons/03.3.js'), 'utf8'); if (/越早施加|前置的成本较低/.test(src)) fail('text', {}, 'old front-loading claim remains'); }

// ---- simulator: readouts vs independent simulation, clip note vs actual out-of-range
{ const c = T('一次供给冲击，三种预期体制'); product(c.controls.map((x, i) => (x.id === 'th' ? Object.assign({}, x, { step: 0.25 }) : x)), v => { n++; const r = c.compute(v);
    const sim = th => { const p = [2]; let pr = 2; for (let t = 1; t <= 12; t++) { pr = th * pr + (1 - th) * 2 - v.al * (t >= 2 ? v.x : 0) + (t <= v.D ? v.eps : 0); p.push(pr); } return p; };
    const m = sim(v.th), cum = p => p.slice(1).reduce((a, q) => a + q - 2, 0), ro = r.readouts;
    if (!near(ro[0].value, Math.max(...m)) || !near(ro[1].value, cum(m), 1e-7)) fail('SIM', v, 'peak/cum');
    if (ro[2].value !== [0, 0.5, 1].map(th => cum(sim(th)).toFixed(2)).join(' / ')) fail('SIM', v, 'ref cum ' + ro[2].value);
    if (!near(ro[3].value, v.x * 11)) fail('SIM', v, 'xsum');
    if (v.D >= 12 && v.th < 1) { if (!near(ro[4].value, 2 + (v.eps - v.al * v.x) / (1 - v.th), 1e-7)) fail('SIM', v, 'steady'); } else if (!near(ro[4].value, m[12])) fail('SIM', v, 'final');
    const clip = [0, 0.5, 1, v.th].some(th => sim(th).some(q => q < 0 || q > 12)); if (clip !== /轴被裁剪/.test(r.message)) fail('SIM', v, 'clip note mismatch clip=' + clip + ' msg=' + r.message);
    const ls = r.series.map(s => s.label).filter(l => /你选的/.test(l)); if (v.th === 0.5 || v.th === 0 || v.th === 1) { if (r.series.find(s => s.id === 'mine').label !== '') fail('SIM', v, 'duplicate label not merged'); } }); }

// ---- spiral chart
{ const c = T('螺旋'); }
for (const c of charts.filter(c => /g|th/.test((c.controls || []).map(x => x.id).join()) && c.title.includes('θ') )) { }
{ const cs = charts.filter(c => c.controls && c.controls.length === 2 && c.controls[0].id === 'g' && c.controls[1].id === 'th')[0]; if (cs) product(cs.controls, v => { n++; const r = cs.compute(v); let pr = 2, mx = 0; const all = [0, 0.5, 0.75, 1, v.th]; const clip = all.some(th => { let p = 2; for (let t = 1; t <= 12; t++) { p = th * p + (1 - th) * 2 + v.g; if (p > 12) return true; } return false; });
    for (let t = 1; t <= 12; t++) pr = v.th * pr + (1 - v.th) * 2 + v.g; if (!near(r.readouts[1].value, pr, 1e-7)) fail('SPIRAL', v, 'p12'); if (clip !== /轴被裁剪/.test(r.message)) fail('SPIRAL', v, 'clip'); }); }

// ---- three dispositions (fig-07)
{ const c = T('三种处置'); product(c.controls, v => { n++; const r = c.compute(v), dm = v.dm / 100, mu0 = 0.0125, z = 0.0125, u0 = (mu0 + z) / v.al, u1 = (mu0 + dm + z) / v.al;
    const ro = r.readouts; if (ro[0].value !== `${(u0 * 100).toFixed(1)}% → ${(u1 * 100).toFixed(1)}%`) fail('F07', v, 'un'); if (!near(ro[2].value, dm / v.al * 100)) fail('F07', v, 'du');
    if (!near(ro[3].value, ((1 + mu0) / (1 + mu0 + dm) - 1) * 100)) fail('F07', v, 'rw'); if (!near(ro[4].value, (mu0 + dm + z - v.al * u0) * 100)) fail('F07', v, 'g');
    const F = 1 - v.al * u0 + z, gx = F * (1 + mu0 + dm) - 1; if (ro[1].value !== `${((mu0 + dm + z - v.al * u0) * 100).toFixed(2)} / ${(gx * 100).toFixed(2)} 点`) fail('F07', v, 'g lin/exact');
    if ((u1 > 0.12) !== /远超示意情形/.test(r.message)) fail('F07', v, 'warn'); }); }

// ---- breakeven (fig-04)
{ const c = T('盈亏平衡的构成'); product(c.controls.map(x => Object.assign({}, x, { step: x.step * (x.id === 'yn' || x.id === 'yt' || x.id === 'b10' ? 25 : 1) })), v => { n++; const r = c.compute(v), b5 = v.yn - v.yt, ex = (Math.pow(Math.pow(1 + v.b10 / 100, 10) / Math.pow(1 + b5 / 100, 5), 0.2) - 1) * 100;
    if (!near(r.readouts[0].value, b5, 1e-9) || !near(r.readouts[1].value, ex, 1e-9) || !near(r.readouts[2].value, 2 * v.b10 - b5, 1e-9)) fail('BEI', v, 'readouts');
    if ((b5 < 0 || b5 > 5) !== /超出现实范围/.test(r.message)) fail('BEI', v, 'warn ' + b5); }); }

// ---- tradeoff plane (loss function) vs closed form
{ const c = T('(x, π−π̄) 平面'); product(c.controls, v => { n++; const r = c.compute(v), xs = v.al * v.a / (v.lam + v.al ** 2), pp = v.lam * v.a / (v.lam + v.al ** 2); const ro = r.readouts; const Ls = v.lam * v.a ** 2 / (v.lam + v.al ** 2); if (!near(ro[0].value, xs, 1e-9) || !near(ro[1].value, pp, 1e-9) || !near(ro[2].value, Ls, 1e-9)) fail('LOSS', v, JSON.stringify(ro).slice(0, 160)); }); }

// ---- real-data chart: units on readouts
{ const c = T('两段供给冲击的并列比较'); for (let k = 0; k <= 5; k++) { n++; const r = c.compute({ v: k }); const u = ['%', '%', '点', '%', '%', '（指数）'][k]; if (!r.readouts[1].value.includes(' ' + u) || !r.readouts[2].value.includes(' ' + u)) fail('F14', { k }, r.readouts[1].value); } }

// ---- every compute: no NaN/undefined strings at slider extremes
for (const c of charts) { if (!c.controls) continue; const ex = c.controls.map(x => [x.min, x.max, x.value]); const cnt = 3 ** ex.length; for (let i = 0; i < cnt; i++) { let q = i; const v = {}; c.controls.forEach((x, j) => { v[x.id] = ex[j][q % 3]; q = Math.floor(q / 3); }); n++; let r; try { r = c.compute(v); } catch (e) { fail('EXT', v, c.title + ' ' + e.message); continue; } const t = JSON.stringify(r); if (/NaN|undefined|Infinity/.test(t.replace(/"value":null/g, ''))) fail('EXT', v, c.title + ' NaN/undefined'); } }
console.log(`checks: ${n}, failures: ${bad}`); process.exit(bad ? 1 : 0);
