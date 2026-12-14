/* 05.4 message-vs-truth brute-force test. Run: node docs/lessons/05.4-msgtest.js (from macro-atlas root) */
const fs = require('fs'), path = require('path');
let L; global.Atlas = { register: c => { L = c; } }; global.window = global; global.document = {};
eval(fs.readFileSync(path.join(__dirname, '../../lessons/05.4.js'), 'utf8'));
const charts = []; (function w(x) { if (x && typeof x === 'object') { if (x.type === 'chart' && x.compute) charts.push(x); Object.values(x).forEach(w); } })(L.sections);
const grid = c => { const N = Math.round((c.max - c.min) / c.step); return Array.from({ length: N + 1 }, (_, i) => +(c.min + i * c.step).toFixed(10)); };
const all = ctl => ctl.reduce((acc, c) => acc.flatMap(o => grid(c).map(v => Object.assign({}, o, { [c.id]: v }))), [{}]);
let bad = 0, n = 0; const fail = (t, v, m) => { if (bad++ < 25) console.log('FAIL', t, JSON.stringify(v), m); };
const num = (m, re) => { const r = m.match(re); return r ? +r[1] : NaN; };
const near = (a, b) => Math.abs(a - b) < 0.006;
for (const c of charts) {
  const t = c.title;
  for (const v of all(c.controls || [])) { n++; const r = c.compute(v), m = r.message || '';
    if (t.startsWith('同一次降息')) { const one = v.sg * v.dl, full = one * v.T;
      if (v.T === 1 ? !/两种 IS 给出同一个/.test(m) : (!new RegExp(`T=${v.T}：含预期的 IS 给出的响应 ${full.toFixed(2)}%，是只看当期 r 的 ${one.toFixed(2)}% 的 ${v.T} 倍`).test(m))) fail(t, v, m); }
    else if (t.startsWith('旧估计')) { const nw = v.rho * v.p + (1 - v.rho) * v.ps, gap = nw - v.p, R = Math.round(v.rho * 100), P = Math.round(v.p * 10), S = Math.round(v.ps * 10);
      if (R === 100) { if (!/ρ=1/.test(m) || Math.abs(gap) > 1e-9) fail(t, v, m); }
      else if (P === S) { if (!/漏项为 0/.test(m) || Math.abs(gap) > 1e-9) fail(t, v, m); }
      else if (v.p > v.ps) { if (!/高于目标：旧规则高估/.test(m) || !(gap < 0) || !near(num(m, /高估预期 ([\d.]+)pp/), -gap)) fail(t, v, m); }
      else if (!/低于目标：旧规则低估/.test(m) || !(gap > 0) || !near(num(m, /低估预期 ([\d.]+)pp/), gap)) fail(t, v, m); }
    else if (t.startsWith('预期到的比例')) { const y = (1 - v.lam) * v.m / (1 + v.kap), p = (v.lam + v.kap) * v.m / (1 + v.kap), L100 = Math.round(v.lam * 100);
      if (L100 === 100) { if (!/λ=1/.test(m) || Math.abs(y) > 1e-12 || !near(p, v.m)) fail(t, v, m); }
      else if (L100 === 0) { if (!/λ=0/.test(m) || !near(num(m, /y=([\d.]+) 最大/), y) || !near(num(m, /π=([\d.]+)（PC/), p)) fail(t, v, m); }
      else { if (!/0<λ<1/.test(m) || !near(num(m, /y=([\d.]+)、/), y) || !near(num(m, /、π=([\d.]+)；/), p) || !(y > 0)) fail(t, v, m); } }
    else if (t.startsWith('8 季')) { const Le = Math.min(v.L, 8 - v.d); let yE = 0, yS = 0; // independent: brute force sum over quarters
      let sum = 0; for (let q = 1; q <= 8; q++) if (q > v.d && q <= v.d + v.L) sum += v.dl; yE = 2 * (sum / 8); yS = v.d === 0 ? 0.25 * v.dl : 0;
      const got = num(m, /y=\+([\d.]+)%/); if (!near(got, yE) || !near(yE, 0.25 * v.dl * Le)) fail(t, v, m);
      if (v.d > 0 && !/y=0/.test(m)) fail(t, v, m); if (v.d === 0 && Le > 1 && !new RegExp(`是只看当季 r（\\+${yS.toFixed(2)}%）的 ${Le} 倍`).test(m)) fail(t, v, m);
      if (v.d === 0 && Le === 1 && !/两种 IS/.test(m)) fail(t, v, m); if ((Le < v.L) !== /截断/.test(m)) fail(t, v, m); }
    else if (t.startsWith('两期例')) { const R = 1 + v.r / 100, d1 = v.x2 / R / (1 + v.b), net = -v.x1 + v.x1 / (1 + v.b);
      // independent budget check: c1 from FOC with W
      const W0 = 80 + 80 / R, W1 = W0 + v.x2 / R, c = W => W / (1 + v.b); if (!near(c(W1) - c(W0), d1)) fail(t, v, 'c1');
      if (v.x2 > 0 ? !(m.includes(`Δc₁=+${d1.toFixed(2)}`) && d1 > 0) : !/未来削减为 0/.test(m)) fail(t, v, m);
      if (v.x1 > 0 ? !(m.includes(`净总需求 ${net.toFixed(2)}（<0）`) && net < 0 && m.includes(`${(1 + v.b).toFixed(2)} 倍`)) : !/当期削减为 0/.test(m)) fail(t, v, m); }
    else if (t.startsWith('损失曲线')) { const { a, b, k } = v; const Lf = (p, pe) => 0.5 * p * p + 0.5 * a * (b * (p - pe) - k) ** 2;
      const argmin = pe => { let bp = 0, bl = 1e9; for (let i = 0; i <= 60000; i++) { const p = i / 10000; const l = Lf(p, pe); if (l < bl) { bl = l; bp = p; } } return [bp, bl]; };
      const [p0, l0] = argmin(0), piD = a * b * k, [pD, lD] = argmin(piD);
      if (Math.abs(pD - piD) > 2e-4 || !near(lD, 0.5 * piD * piD + 0.5 * a * k * k)) fail(t, v, 'D'); const LR = Lf(0, 0);
      if (k === 0) { if (!/k=0/.test(m) || piD !== 0) fail(t, v, m); }
      else { const lc = num(m, /损失降到 ([\d.]+)，/), pc = num(m, /π\^c=([\d.]+)，/); if (!near(lc, l0) || !near(pc, p0) || !(l0 < LR) || !near(num(m, /π\^D=abk=([\d.]+)/), piD) || !near(num(m, /多损失 ½\(abk\)²=([\d.]+)/), lD - LR)) fail(t, v, m + ` truth pc=${p0} lc=${l0}`); } }
    else if (t.startsWith('供给冲击')) { let pi = v.p0; const path = [pi]; for (let i = 1; i <= 8; i++) { pi = v.lam * v.ps + (1 - v.lam) * pi; path.push(pi); }
      const l10 = Math.round(v.lam * 10);
      if (l10 === 10) { if (!/λ=1/.test(m) || !near(path[1], v.ps)) fail(t, v, m); }
      else if (l10 === 0) { if (!/λ=0/.test(m) || !near(path[8], v.p0)) fail(t, v, m); }
      else { let half = 0, e = v.p0 - v.ps, e0 = e; for (let t2 = 1; t2 <= 200; t2++) { e = v.lam * 0 + (1 - v.lam) * e; if (Math.abs(e) <= Math.abs(e0) / 2 + 1e-12) { half = t2; break; } }
        if (!near(num(m, /π_1=([\d.]+)%/), path[1]) || num(m, /至少要 (\d+) 期/) !== half) fail(t, v, m + ` half=${half}`); } }
  }
}
console.log('combos', n, 'fails', bad);
