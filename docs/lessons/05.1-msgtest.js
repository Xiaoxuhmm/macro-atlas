/* 05.1 message/readout-vs-truth brute-force test.  Run: node docs/lessons/05.1-msgtest.js  (from macro-atlas root)
   Every compute() over the full slider grid vs independently computed truth (rational arithmetic where thresholds matter). */
const fs = require('fs'), path = require('path');
let LESSON; global.Atlas = { register: c => { LESSON = c; } };
global.window = global; global.document = {};
eval(fs.readFileSync(path.join(__dirname, '../../lessons/05.1.js'), 'utf8'));
const items = []; (function walk(x) { if (x && typeof x === 'object') { if ((x.type === 'chart' || x.type === 'diagram') && typeof x.compute === 'function') items.push(x); Object.values(x).forEach(y => { if (typeof y === 'object') walk(y); }); } })(LESSON.sections);
let bad = 0, n = 0; const fail = (c, v, m) => { if (bad++ < 30) console.log('FAIL', c, JSON.stringify(v), String(m).slice(0, 300)); };
const grid = c => { const o = [], N = Math.round((c.max - c.min) / c.step); for (let i = 0; i <= N; i++) o.push(Number((c.min + i * c.step).toFixed(10))); return o; };
const product = (ctls, cb) => { const G = ctls.map(grid); const rec = (i, cur) => { if (i === G.length) return cb(cur); for (const x of G[i]) rec(i + 1, Object.assign({}, cur, { [ctls[i].id]: x })); }; rec(0, {}); };
const T = t => items.find(c => c.title.includes(t));
const nums = s => (s.match(/[-+]?\d+\.?\d*/g) || []).map(Number);
// ---- exact rationals (BigInt)
const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
class Q { constructor(n, d = 1n) { if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; this.n = n / g; this.d = d / g; }
  add(o) { return new Q(this.n * o.d + o.n * this.d, this.d * o.d); } sub(o) { return new Q(this.n * o.d - o.n * this.d, this.d * o.d); } mul(o) { return new Q(this.n * o.n, this.d * o.d); } div(o) { return new Q(this.n * o.d, this.d * o.n); }
  cmp(o) { const a = this.n * o.d, b = o.n * this.d; return a < b ? -1 : a > b ? 1 : 0; } num() { return Number(this.n) / Number(this.d); } }
const q = x => { // exact rational from a decimal grid value (multiples of 0.25 / 0.5)
  const s = String(x), [i, f = ''] = s.replace('-', '').split('.'); const sign = s.startsWith('-') ? -1n : 1n; const den = 10n ** BigInt(f.length); return new Q(sign * BigInt(i + f), den); };
// ---- price chart
{ const c = T('价格—收益率'); product(c.controls, v => { n++; const r = c.compute(v);
    let P = 1, P0 = 1; for (let k = 0; k < v.n; k++) { P /= 1 + v.y / 100; P0 /= 1 + 0.04; } P *= 100; P0 *= 100; let Pu = 100; for (let k = 0; k < v.n; k++) Pu /= 1 + (v.y + 1) / 100;
    const ro = r.readouts, m = r.message, up = (Pu / P - 1) * 100;
    if (Math.abs(ro[0].value - P) > 1e-9 || Math.abs(ro[1].value - (P / P0 - 1) * 100) > 1e-9 || Math.abs(ro[2].value - v.n / (1 + v.y / 100)) > 1e-9 || Math.abs(ro[3].value - up) > 1e-9) fail('price', v, 'readouts');
    const w = v.y > 4 ? '收益率高于 4%：价格低于' : v.y < 4 ? '收益率低于 4%：价格高于' : '收益率等于 4%';
    if (!m.includes(w)) fail('price', v, m); if ((v.y > 4) !== (P < P0 - 1e-12) && v.y !== 4) fail('price', v, 'direction');
    const mm = m.match(/精确变 ([-+]\d+\.\d+)%/); if (!mm || Math.abs(+mm[1] - up) > 0.0051 || !(up < 0)) fail('price', v, 'up ' + m); }); }
// ---- hpr chart
{ const c = T('持有 2 年期'); product(c.controls, v => { n++; const r = c.compute(v); const y1 = q(v.y1).div(q(100)), y2 = q(v.y2).div(q(100)), one = new Q(1n);
    const f = one.add(y2).mul(one.add(y2)).div(one.add(y1)).sub(one); const ro = r.readouts, m = r.message;
    if (Math.abs(ro[0].value - f.num() * 100) > 1e-9) fail('hpr', v, 'f'); if (Math.abs(ro[2].value - (f.num() * 100 - v.y2)) > 1e-9) fail('hpr', v, 'f-y2');
    // f vs y2 ordering must match y2 vs y1
    const cmp = f.cmp(y2), want = y2.cmp(y1); if (cmp !== want) fail('hpr', v, 'ordering');
    const w = want > 0 ? '曲线向上' : want < 0 ? '曲线倒挂' : '曲线平坦'; if (!m.startsWith(w)) fail('hpr', v, m);
    // check the claim: h at x slightly above/below f vs y1
    const h = x => Math.pow(1 + v.y2 / 100, 2) / (1 + x / 100) - 1, fn = f.num() * 100; if (!(h(fn + 0.5) < v.y1 / 100 && h(fn - 0.5) > v.y1 / 100)) fail('hpr', v, 'claim'); if (!m.includes(`f = ${fn.toFixed(2)}%`)) fail('hpr', v, 'fmt ' + m); }); }
// ---- curve shapes
{ const c = T('向上、平坦、倒挂'); product(c.controls, v => { n++; const r = c.compute(v), m = r.message, pts = r.series[0].pts;
    const y10 = pts[pts.length - 1][1], y3 = pts[0][1], p2 = pts.find(p => p[0] === 2)[1];
    if (Math.abs(y10 - y3 - v.sp) > 1e-9 || Math.abs(y3 - v.s3) > 1e-9) fail('curve', v, 'endpoints'); if (Math.abs(r.readouts[1].value - (y10 - p2)) > 1e-9) fail('curve', v, '10-2');
    if (v.sp !== 0 && Math.sign(y10 - p2) !== Math.sign(v.sp)) fail('curve', v, 'sign 10-2');
    const w = v.sp > 0 ? '向上（正常）' : v.sp < 0 ? '倒挂' : '平坦'; if (!m.includes('曲线' + w)) fail('curve', v, m);
    const mono = pts.every((p, i) => i === 0 || (v.sp >= 0 ? p[1] >= pts[i - 1][1] - 1e-12 : p[1] <= pts[i - 1][1] + 1e-12)); if (!mono) fail('curve', v, 'monotone'); }); }
// ---- EH curve (exact rational truth)
{ const c = T('设定预期'); product(c.controls, v => { n++; const r = c.compute(v), m = r.message;
    const i1 = q(v.i1), e2 = q(v.e2), eL = q(v.eL); let sum = new Q(0n);
    for (let t = 1; t <= 10; t++) sum = sum.add(t === 1 ? i1 : t >= 5 ? eL : e2.add(eL.sub(e2).mul(new Q(BigInt(t - 2), 3n))));
    const avg10 = sum.div(new Q(10n)), e = avg10.sub(i1), th = q(v.th), slope = e.add(th), q25 = q(0.25);
    const ro = r.readouts; if (Math.abs(ro[0].value - slope.num()) > 1e-6 || Math.abs(ro[1].value - e.num()) > 1e-6 || Math.abs(ro[2].value - v.th) > 1e-12) fail('eh', v, 'readouts');
    const y10 = r.series[2].pts[9][1]; if (Math.abs(y10 - (i1.num() + slope.num())) > 1e-9 || r.series[2].pts[0][1] !== v.i1) fail('eh', v, 'y10');
    const zero = new Q(0n); let shape, why;
    if (slope.cmp(q(-0.25)) < 0) { shape = '倒挂'; why = e.cmp(zero) < 0 && th.cmp(zero) < 0 ? '预期降息与负期限溢价共同压低长端' : e.cmp(zero) < 0 ? '来自预期短期利率走低' : '完全来自负期限溢价'; }
    else if (slope.cmp(q25) > 0) { shape = '向上'; why = e.cmp(zero) > 0 && th.cmp(zero) > 0 ? '预期加息与正期限溢价共同抬高长端' : e.cmp(zero) > 0 ? '来自预期短期利率走高' : '完全来自正期限溢价'; }
    else { shape = '大致平坦'; why = '预期项与溢价项相互抵消或都很小'; }
    if (!m.startsWith('曲线' + shape) || !m.includes(why)) fail('eh', v, shape + '/' + why + ' | ' + m);
    // sanity on the "why" claims: for 倒挂/向上 the cited source must really carry the sign
    if (shape === '倒挂' && why.startsWith('来自预期') && !(e.cmp(zero) < 0 && th.cmp(zero) >= 0)) fail('eh', v, 'why1');
    if (shape === '倒挂' && why.startsWith('完全来自负期限溢价') && !(e.cmp(zero) >= 0 && th.cmp(zero) < 0)) fail('eh', v, 'why2');
    const nums_ = nums(m.slice(0, m.indexOf('。'))); // slope, e, th inside the first sentence
    const sl = m.match(/斜率 ([-+]?\d+\.\d+)pp = 预期路径项 ([-+]?\d+\.\d+)pp \+ 溢价项 ([-+]?\d+\.\d+)pp/); if (!sl || Math.abs(+sl[1] - slope.num()) > 0.0051 || Math.abs(+sl[2] - e.num()) > 0.0051 || Math.abs(+sl[3] - v.th) > 0.0051) fail('eh', v, 'numbers ' + m);
    if (/斜率为负/.test(m) !== (slope.cmp(zero) < 0 && slope.cmp(q(-0.25)) < 0)) fail('eh', v, 'neg wording');
  }); }
// ---- policy transmission
{ const c = T('一次政策利率变动'); product(c.controls, v => { n++; const r = c.compute(v), m = r.message;
    const Dq = q(v.D), dth = q(v.dth); const d10 = new Q(BigInt(Math.min(v.k, 10)), 10n).mul(Dq), tot = d10.add(dth); const ro = r.readouts;
    if (Math.abs(ro[0].value - d10.num()) > 1e-9 || Math.abs(ro[1].value - tot.num()) > 1e-9 || Math.abs(ro[2].value - v.k * 10) > 1e-9) fail('pol', v, 'readouts');
    const cur = r.series.find(x => x.id === 'cur').pts; if (r.series.length !== 3 - (v.k === 1) - (v.k === 10)) fail('pol', v, 'series count'); for (let nn = 1; nn <= 10; nn++) { const exp = new Q(BigInt(Math.min(v.k, nn)), BigInt(nn)).mul(Dq).add(dth.mul(new Q(BigInt(nn - 1), 9n))).num(); if (Math.abs(cur[nn - 1][1] - exp) > 1e-9) fail('pol', v, 'pt ' + nn); }
    if (v.D === 0) { if (v.dth === 0 ? m !== '' : !m.includes(`只有期限溢价项：10 年期收益率变 ${(v.dth > 0 ? '+' : '') + v.dth.toFixed(2)}pp`)) fail('pol', v, m); }
    else { const mm = m.match(/政策利率变 ([-+]?\d+\.\d+)pp，预期持续 (\d+) 年：10 年期收益率约变 ([-+]?\d+\.\d+)pp（占 Δ 的 (\d+)%）/); if (!mm || Math.abs(+mm[1] - v.D) > 1e-9 || +mm[2] !== v.k || Math.abs(+mm[3] - d10.num()) > 0.0051 || +mm[4] !== v.k * 10) fail('pol', v, 'msg ' + m);
      if ((v.dth !== 0) !== m.includes('另加期限溢价项')) fail('pol', v, 'dth clause'); else if (v.dth !== 0) { const t2 = m.match(/合计 ([-+]?\d+\.\d+)pp/); if (!t2 || Math.abs(+t2[1] - tot.num()) > 0.0051) fail('pol', v, 'tot ' + m); } } }); }
// ---- BE decomposition
{ const c = T('BE 里装着什么'); product(c.controls, v => { n++; const r = c.compute(v), m = r.message; const be = q(v.pe).add(q(v.irp)).sub(q(v.lp)), nom = q(v.tips).add(be), gap = q(v.irp).sub(q(v.lp)), z = new Q(0n);
    const ro = r.readouts; if (Math.abs(ro[0].value - be.num()) > 1e-9 || Math.abs(ro[1].value - nom.num()) > 1e-9 || Math.abs(ro[2].value - gap.num()) > 1e-9) fail('be', v, 'readouts');
    const w = gap.cmp(z) > 0 ? 'BE 高于预期通胀' : gap.cmp(z) < 0 ? 'BE 低于预期通胀' : 'BE 等于预期通胀'; if (!m.includes(w)) fail('be', v, w + ' | ' + m);
    if (Math.abs(be.num() - v.pe) > 1e-9 !== (gap.cmp(z) !== 0)) fail('be', v, 'consistency'); // BE differs from E[pi] iff gap != 0
    const mm = m.match(/（差 ([-+]?\d+\.\d+)pp）.*BE = (-?\d+\.\d+)%/); if (!mm || Math.abs(+mm[1] - gap.num()) > 0.0051 || Math.abs(+mm[2] - be.num()) > 0.0051) fail('be', v, 'nums ' + m);
    if (r.nodes.be.sub !== `${be.num().toFixed(2)}%` && Math.abs(parseFloat(r.nodes.be.sub) - be.num()) > 0.0051) fail('be', v, 'node sub'); }); }
console.log('charts/diagrams found', items.length, 'cases', n, 'fails', bad); process.exit(bad ? 1 : 0);
