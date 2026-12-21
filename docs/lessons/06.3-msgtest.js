/* 06.3 message/readout-vs-truth brute-force test.  Run: node docs/lessons/06.3-msgtest.js  (from macro-atlas root)
   Every compute() over the full slider grid vs independently computed truth (BigInt rationals where sign thresholds matter). */
const fs = require('fs'), path = require('path');
let LESSON; global.Atlas = { register: c => { LESSON = c; } };
global.window = global; global.document = {};
eval(fs.readFileSync(path.join(__dirname, '../../lessons/06.3.js'), 'utf8'));
const items = []; (function walk(x) { if (x && typeof x === 'object') { if ((x.type === 'chart' || x.type === 'diagram') && typeof x.compute === 'function') items.push(x); Object.values(x).forEach(y => { if (typeof y === 'object') walk(y); }); } })(LESSON.sections);
let bad = 0, n = 0; const fail = (c, v, m) => { if (bad++ < 40) console.log('FAIL', c, JSON.stringify(v), String(m).slice(0, 400)); };
const grid = c => { const o = [], N = Math.round((c.max - c.min) / c.step); for (let i = 0; i <= N; i++) o.push(Number((c.min + i * c.step).toFixed(10))); return o; };
const product = (ctls, cb) => { const G = ctls.map(grid); const rec = (i, cur) => { if (i === G.length) return cb(cur); for (const x of G[i]) rec(i + 1, Object.assign({}, cur, { [ctls[i].id]: x })); }; rec(0, {}); };
const T = t => { const c = items.find(c => c.title.includes(t)); if (!c) throw new Error('no item ' + t); return c; };
const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
class Q { constructor(n, d = 1n) { if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; this.n = n / g; this.d = d / g; }
  add(o) { return new Q(this.n * o.d + o.n * this.d, this.d * o.d); } sub(o) { return new Q(this.n * o.d - o.n * this.d, this.d * o.d); } mul(o) { return new Q(this.n * o.n, this.d * o.d); } div(o) { return new Q(this.n * o.d, this.d * o.n); }
  cmp(o) { const a = this.n * o.d, b = o.n * this.d; return a < b ? -1 : a > b ? 1 : 0; } num() { return Number(this.n) / Number(this.d); } }
const q = x => { const s = String(x), neg = s.startsWith('-'), [i, fr = ''] = s.replace('-', '').split('.'); return new Q((neg ? -1n : 1n) * BigInt(i + fr), 10n ** BigInt(fr.length)); };
const one = new Q(1n), hundred = q(100);
const fm2 = x => (x < 0 ? '−' : '') + Math.abs(x).toFixed(2);
const sg = (x, d) => (x >= 0 ? '+' : '−') + Math.abs(+x).toFixed(d);
const near = (a, b, t = 1e-9) => Math.abs(a - b) <= t * Math.max(1, Math.abs(b));

// ---- 1 direction converter
{ const c = T('四种读法'); product(c.controls, v => { n++; const r = c.compute(v), m = r.message, e1 = v.e1;
    const g = (e1 / 100 - 1) * 100, d = Math.log(e1 / 100) * 100, inv = (100 / e1 - 1) * 100, bis = 10000 / e1, ro = r.readouts;
    if (!near(ro[0].value, g) || !near(ro[1].value, d) || !near(ro[2].value, inv) || !near(ro[3].value, bis)) fail('conv', v, 'readouts');
    if (e1 > 100) { if (!(m.startsWith('e 上升') && m.includes('本币贬值') && /BIS 型指数 下降到/.test(m) && inv < 0 && r.nodes.say.sub === '本币贬值')) fail('conv', v, m); }
    else if (e1 < 100) { if (!(m.startsWith('e 下降') && m.includes('本币升值') && /BIS 型指数 上升到/.test(m) && inv > 0 && r.nodes.say.sub === '本币升值')) fail('conv', v, m); }
    else if (!m.startsWith('e 未变')) fail('conv', v, m);
    if (e1 !== 100 && !m.includes(`1/e 变化 ${sg(inv, 1)}%`)) fail('conv', v, 'inv text ' + m);
    if (e1 !== 100 && !m.includes(`d = ${sg(d, 1)}，1/e 的对数变化 = ${sg(-d, 1)}`)) fail('conv', v, 'log text');
    if (!r.nodes.e.sub.includes(`${sg(g, 1)}%`)) fail('conv', v, 'node e'); }); }
// ---- 2 Q decomposition
{ const c = T('实际汇率的变化'); product(c.controls, v => { n++; const r = c.compute(v), m = r.message;
    const Q0 = 100 * 100 / 100, Q1 = (100 * Math.exp(v.d / 100)) * (100 * Math.exp(v.pis / 100)) / (100 * Math.exp(v.pi / 100)); // levels e=P*=P=100
    const dq = 100 * Math.log(Q1 / (100 * 100 / 100)) ; // ln(Q1/Q0) with Q0 = 100*100/100
    const di = v.d + v.pis - v.pi; if (!near(dq, di, 1e-9)) fail('Q', v, 'identity numeric');
    const ro = r.readouts, mk = r.marks[0];
    if (!near(ro[0].value, dq, 1e-9) || ro[1].value !== v.pi - v.pis || !near(mk.y, dq, 1e-9) || mk.x !== v.d) fail('Q', v, 'readouts/mark');
    const p = r.series[0].pts; if (!near(p[0][1], -20 + v.pis - v.pi) || !near(p[1][1], 20 + v.pis - v.pi)) fail('Q', v, 'line');
    const sgn = Math.sign(di);
    if (sgn > 0 && !m.startsWith(`Q 上升 ${di} 点：本币实际贬值`)) fail('Q', v, m);
    if (sgn < 0 && !m.startsWith(`Q 下降 ${-di} 点：本币实际升值`)) fail('Q', v, m);
    if (sgn === 0 && !m.startsWith('Q 不变')) fail('Q', v, m);
    const A = m.includes('名义贬值但实际升值'), B = m.includes('名义升值但实际贬值'), C = m.includes('名义汇率没动');
    if (A !== (v.d > 0 && di < 0) || B !== (v.d < 0 && di > 0) || C !== (v.d === 0 && di !== 0)) fail('Q', v, 'flags ' + m); }); }
// ---- 3 relative PPP
{ const c = T('相对 PPP：通胀差'); product(c.controls, v => { n++; const r = c.compute(v), m = r.message;
    let e = 100; for (let k = 0; k < v.n; k++) e = e * (1 + v.pi / 100) / (1 + v.pis / 100);
    const ro = r.readouts, mk = r.marks[0];
    if (!near(ro[0].value, e, 1e-9) || !near(ro[1].value, e - 100, 1e-9) || !near(ro[2].value, v.n * 100 * Math.log((1 + v.pi / 100) / (1 + v.pis / 100)), 1e-9) || !near(mk.y, e, 1e-9)) fail('ppp', v, 'readouts');
    const pts = r.series[0].pts; let e2 = 100; for (let k = 0; k <= 20; k++) { if (!near(pts[k][1], e2, 1e-9)) fail('ppp', v, 'path ' + k); e2 = e2 * (1 + v.pi / 100) / (1 + v.pis / 100); }
    if (v.pi > v.pis) { if (!(m.includes('本币贬值') && e > 100 && m.includes(`高于 π* ${v.pi - v.pis} 点`) && m.includes(`${sg(e - 100, 2)}%`))) fail('ppp', v, m); }
    else if (v.pi < v.pis) { if (!(m.includes('本币升值') && e < 100 && m.includes(`低于 π* ${v.pis - v.pi} 点`) && m.includes(`${sg(e - 100, 2)}%`))) fail('ppp', v, m); }
    else if (!(m.startsWith('π = π*') && e === 100)) fail('ppp', v, m); }); }
// ---- 4 CIP
{ const c = T('CIP：远期报价'); product(c.controls, v => { n++; const r = c.compute(v), m = r.message;
    const E = q(150), i = q(v.i).div(hundred), is = q(v.is).div(hundred), Fq = q(v.Fq), Fs = E.mul(one.add(i)).div(one.add(is));
    // step-by-step: borrow 150 JPY, buy USD at e, deposit, sell forward at Fq
    const owe = E.mul(one.add(i)), usd = one.mul(one.add(is)), back = usd.mul(Fq), profit = back.sub(owe), cmp = Fq.cmp(Fs), ro = r.readouts;
    if (!near(ro[0].value, Fs.num(), 1e-12) || !near(ro[1].value, v.Fq - Fs.num(), 1e-9) || !near(ro[2].value, profit.num(), 1e-9) || !near(ro[3].value, profit.num() / 150 * 100, 1e-9)) fail('cip', v, 'readouts');
    const p = r.series[0].pts; if (!near(p[0][1], (1 + v.is / 100) * 135 / 1.5 - 150 * (1 + v.i / 100) / 1.5, 1e-9) || !near(p[1][1], (1 + v.is / 100) * 160 / 1.5 - 150 * (1 + v.i / 100) / 1.5, 1e-9)) fail('cip', v, 'line');
    if (!near(r.marks[0].x, Fs.num(), 1e-12) || !near(r.marks[1].y, profit.num() / 1.5, 1e-9)) fail('cip', v, 'marks');
    const mm = m.match(/赚 (\d+\.\d+) 日元（(\d+\.\d+)%）/), pf = profit.num();
    if (cmp === 0) { if (!m.startsWith('报价等于无套利值')) fail('cip', v, m); }
    else if (cmp > 0) { if (!(m.includes('高于无套利值') && m.includes('借 150 日元') && m.includes('卖出远期美元，期末无风险赚') && pf > 0 && mm && Math.abs(+mm[1] - pf) <= 0.00501 && Math.abs(+mm[2] - pf / 1.5) <= 0.00501)) fail('cip', v, m); }
    else { if (!(m.includes('低于无套利值') && m.includes('借美元') && pf < 0 && mm && Math.abs(+mm[1] + pf) <= 0.00501 && Math.abs(+mm[2] + pf / 1.5) <= 0.00501)) fail('cip', v, m); } }); }
// ---- 5 UIP price form
{ const c = T('UIP 的价格形式'); const seen = {}; product(c.controls, v => { n++; const r = c.compute(v), m = r.message;
    const f1 = (i) => Math.exp(Math.log(v.E) + v.n * (Math.log(1 + v.is / 100) + Math.log(1 + v.phi / 100) - Math.log(1 + i / 100)));
    const et = f1(v.i), et1 = f1(v.i + 1), ch = (et1 / et - 1) * 100, disc = (et / v.E - 1) * 100, ro = r.readouts;
    if (!near(ro[0].value, et, 1e-9) || !near(ro[1].value, disc, 1e-9) || !near(ro[2].value, ch, 1e-9) || !(ch < 0)) fail('uip', v, 'readouts');
    // no-arbitrage check: home deposit n years vs foreign with premium and expected revaluation
    const home = Math.pow(1 + v.i / 100, v.n), foreign = Math.pow((1 + v.is / 100) * (1 + v.phi / 100), v.n) * v.E / et; if (!near(home, foreign, 1e-9)) fail('uip', v, 'arbitrage');
    const pts = r.series[0].pts; pts.forEach(p => { if (!near(p[1], f1(p[0]), 1e-9)) fail('uip', v, 'curve'); });
    { const mk = r.marks, oor = y => y < 64 || y > 216; if (!(mk[0].y >= 60 && mk[0].y <= 220 && mk[1].y >= 60 && mk[1].y <= 220)) fail('uip', v, 'mark outside axis'); if (oor(et) !== mk[0].label.includes('超出图幅') || oor(et1) !== mk[1].label.includes('超出图幅')) fail('uip', v, 'oor flag'); if (!oor(et) && !near(mk[0].y, et, 1e-9)) fail('uip', v, 'mark y'); }
    for (let k = 1; k < pts.length; k++) if (!(pts[k][1] < pts[k - 1][1])) fail('uip', v, 'monotone');
    const lhs = (q(100).add(q(v.is))).mul(q(100).add(q(v.phi))), rhs = hundred.mul(q(100).add(q(v.i))), cmp = lhs.cmp(rhs); // ratio<1 <=> lhs<rhs
    const dm = m.match(/比预期的未来汇率(低|高) (\d+\.\d+)%/), cm = m.match(/e 变化 ([+−])(\d+\.\d+)%/);
    if (cmp < 0) { if (!(dm && dm[1] === '低' && Math.abs(+dm[2] + disc) <= 0.00501 && disc < 0)) fail('uip', v, m); }
    else if (cmp > 0) { if (!(dm && dm[1] === '高' && Math.abs(+dm[2] - disc) <= 0.00501 && disc > 0)) fail('uip', v, m); }
    else if (!(m.startsWith('e_t 等于预期') && Math.abs(disc) < 1e-9)) fail('uip', v, m);
    if (!(cm && cm[1] === '−' && Math.abs(+cm[2] + ch) <= 0.00501)) fail('uip', v, 'change text ' + m);
    const key = [v.i, v.is, v.E, v.n, v.phi].join(); seen[key] = et; });
  // monotonic in each parameter via independent formula on grid neighbours
  const g = Object.fromEntries(c.controls.map(k => [k.id, grid(k)]));
  const F = (i, is, E, nn, phi) => Math.exp(Math.log(E) + nn * (Math.log(1 + is / 100) + Math.log(1 + phi / 100) - Math.log(1 + i / 100)));
  for (const i of g.i) for (const is of g.is) for (const E of g.E) for (const nn of g.n) for (const phi of g.phi) { const b = c.compute({ i, is, E, n: nn, phi }).readouts[0].value;
    if (i + 0.5 <= 8 && !(c.compute({ i: i + 0.5, is, E, n: nn, phi }).readouts[0].value < b)) fail('uip-mono', { i, is, E, nn, phi }, 'i');
    if (is + 0.5 <= 6 && !(c.compute({ i, is: is + 0.5, E, n: nn, phi }).readouts[0].value > b)) fail('uip-mono', { i, is, E, nn, phi }, 'is');
    if (E + 5 <= 160 && !(c.compute({ i, is, E: E + 5, n: nn, phi }).readouts[0].value > b)) fail('uip-mono', { i, is, E, nn, phi }, 'E');
    if (phi + 0.5 <= 3 && !(c.compute({ i, is, E, n: nn, phi: phi + 0.5 }).readouts[0].value > b)) fail('uip-mono', { i, is, E, nn, phi }, 'phi'); } }
// ---- 6 RIP
{ const c = T('RIP：实际利差'); product(c.controls, v => { n++; const r = c.compute(v), m = r.message;
    const rr = v.i - v.ep, rs = v.is - v.eps, dq = rr - rs, ro = r.readouts, ed = v.i - v.is;
    if (ro[0].value !== rr || ro[1].value !== rs || ro[2].value !== ed || ro[3].value !== dq || r.marks[0].y !== dq) fail('rip', v, 'readouts');
    if (ed + v.eps - v.ep !== dq) fail('rip', v, 'identity'); // E d + E pi* - E pi
    const p = r.series[0].pts; if (p[0][1] !== v.i - rs || p[1][1] !== v.i - 10 - rs) fail('rip', v, 'line');
    const mn = x => String(x).replace('-', '−'); // true minus sign in page text
    if (m.includes('-')) fail('rip', v, 'ASCII hyphen in message');
    if (dq > 0) { if (!(m.includes(`r > r*，UIP 下预期本币实际贬值 ${mn(dq)} 点`) && m.includes(`E[d] = ${mn(ed)}`) && m.includes(`E[π*] − E[π] = ${mn(v.eps - v.ep)}`))) fail('rip', v, m); }
    else if (dq < 0) { if (!(m.includes(`r < r*，UIP 下预期本币实际升值 ${mn(-dq)} 点`) && m.includes(`E[d] = ${mn(ed)}`))) fail('rip', v, m); }
    else if (!(m.includes('r = r*') && m.includes(`E[d] = ${mn(ed)} 点恰好等于预期通胀差`) && ed === v.ep - v.eps)) fail('rip', v, m); }); }
// ---- 7 carry
{ const c = T('日元融资套息'); product(c.controls, v => { n++; const r = c.compute(v), m = r.message;
    const E0 = q(150), i = q(v.i).div(hundred), is = q(v.is).div(hundred), ee = q(v.ee);
    const u = one.add(is).mul(ee).div(E0).sub(one.add(i)), est = E0.mul(one.add(i)).div(one.add(is)), ro = r.readouts;
    // independent: simulate yen principal 150 -> USD -> deposit -> back
    const usd = E0.div(E0), back = usd.mul(one.add(is)).mul(ee), owe = E0.mul(one.add(i)), u2 = back.sub(owe).div(E0);
    if (u2.cmp(u) !== 0) fail('carry', v, 'sim');
    if (!near(ro[0].value, est.num(), 1e-12) || !near(ro[1].value, u.num() * 100, 1e-9) || !near(ro[2].value, u.num() * 100 * v.L, 1e-9) || !near(ro[3].value, (v.ee / 150 - 1) * 100, 1e-9)) fail('carry', v, 'readouts');
    const mv = (v.ee / 150 - 1) * 100, mvT = v.ee > 150 ? `日元贬值 ${mv.toFixed(2)}%` : v.ee < 150 ? `日元升值 ${(-mv).toFixed(2)}%` : '日元汇率不变', uu = u.num() * 100, rr = uu * v.L;
    const cmp = ee.cmp(est);
    if (cmp === 0) { if (!(m.startsWith('e_end 等于盈亏平衡值') && m.includes(mvT) && Math.abs(uu) < 1e-9)) fail('carry', v, m); }
    else if (cmp > 0) { if (!(m.includes('高于盈亏平衡') && m.includes(mvT) && m.includes(`盈利 ${uu.toFixed(2)}%，${v.L}× 杠杆后盈利 ${rr.toFixed(2)}%`) && uu > 0)) fail('carry', v, m); }
    else if (!(m.includes('低于盈亏平衡') && m.includes(mvT) && m.includes(`亏损 ${(-uu).toFixed(2)}%，${v.L}× 杠杆后亏损 ${(-rr).toFixed(2)}%`) && uu < 0)) fail('carry', v, m);
    if (cmp < 0 && (-rr > 100) !== m.includes('本金亏光')) fail('carry', v, 'wipe-out flag ' + m);
    if (cmp < 0 && /杠杆后亏损 -/.test(m)) fail('carry', v, 'sign ' + m);
    if ((v.L > 1) !== (r.series.length === 2)) fail('carry', v, 'series count');
    r.series[0].pts.forEach(p => { const un = (1 + v.is / 100) * p[0] / 150 - (1 + v.i / 100); if (!near(p[1], un * 100 * v.L, 1e-9)) fail('carry', v, 'line'); }); }); }
// ---- 8 Fama
{ const c = T('为什么斜率可以为负'); product(c.controls, v => { n++; const r = c.compute(v), m = r.message;
    const V = q(v.v), C = q(v.c), valid = C.mul(C).cmp(V) <= 0, den = one.add(V).add(q(2).mul(C)), ro = r.readouts;
    if (!valid) { if (!m.startsWith('不可能的组合') || r.marks.length) fail('fama', v, m); return; }
    if (den.cmp(new Q(0n)) === 0) { if (!(m.startsWith('利差的方差') && r.marks.length === 0)) fail('fama', v, m); return; }
    // beta from definitions: x = Ed + FXP; Cov(d,x)=Cov(Ed,x)=Var(Ed)+Cov; Var(x)=den
    const num = one.add(C), beta = num.div(den), b = beta.num();
    if (!near(ro[0].value, b, 1e-9) || !near(ro[1].value, den.num(), 1e-9) || !near(ro[2].value, v.v + v.c, 1e-9) || !near(r.marks[0].y, b, 1e-9)) fail('fama', v, 'readouts');
    // beta <0 iff 1+c<0 ; beta<1 iff v+c>0 (den>0)
    const s0 = beta.cmp(new Q(0n)), s1 = beta.cmp(one);
    if ((s0 < 0) !== (num.cmp(new Q(0n)) < 0)) fail('fama', v, 'cond0');
    if ((s1 < 0) !== (V.add(C).cmp(new Q(0n)) > 0)) fail('fama', v, 'cond1');
    if (s0 < 0) { if (!(m.includes(`β = ${fm2(b)} < 0`) && m.includes(`Var(E d) + Cov = ${fm2(1 + v.c)} < 0`))) fail('fama', v, m); }
    else if (s0 === 0) { if (!m.startsWith('β = 0')) fail('fama', v, m); }
    else if (s1 < 0) { if (!(m.includes(`β = ${fm2(b)}，介于 0 与 1 之间`) && m.includes(`Var(FXP) + Cov = ${fm2(v.v + v.c)} > 0`))) fail('fama', v, m); }
    else if (s1 > 0) { if (!(m.includes(`β = ${fm2(b)} > 1`) && m.includes(`Var(FXP) + Cov = ${fm2(v.v + v.c)} < 0`))) fail('fama', v, m); }
    else if (!m.startsWith('β = 1')) fail('fama', v, m);
    if (/-\d/.test(m)) fail('fama', v, 'ascii hyphen minus in ' + m);
    r.series[0].pts.forEach(p => { if (!near(p[1], (1 + p[0]) / (1 + v.v + 2 * p[0]), 1e-9) || p[1] < -2 - 1e-9 || p[1] > 1.5 + 1e-9) fail('fama', v, 'curve/axis'); }); }); }
// ---- quiz: multiple choice position / length-rank report (rule: correct option must not be systematically longest or shortest)
{ const mc = LESSON.quiz.filter(q => q.options); const pos = mc.map(q => q.answer), rk = mc.map(q => { const L = q.options.map(o => [...o].length); return L.filter(x => x > L[q.answer]).length + 1; });
  console.log('quiz MC answer positions', pos.join(','), 'length rank of correct (1 = longest, 4 = shortest)', rk.join(','));
  if (rk.filter(x => x === 1).length > 2 || rk.filter(x => x === 4).length > 2) fail('quiz', {}, 'correct option too often longest/shortest');
  LESSON.quiz.forEach((q, i) => { if (!q.why || !q.section) fail('quiz', { i }, 'missing why/section'); if (q.options && (q.answer < 0 || q.answer >= q.options.length)) fail('quiz', { i }, 'answer index'); }); }
console.log(`checked ${n} grid points over ${items.length} compute() items; failures: ${bad}`);
process.exit(bad ? 1 : 0);
