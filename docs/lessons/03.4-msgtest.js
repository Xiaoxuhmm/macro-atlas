/* 03.4 message/readout-vs-truth brute-force test.  Run: node docs/lessons/03.4-msgtest.js  (from macro-atlas root)
   Part 1: every chart compute() over a slider grid vs an independently computed state (bisection, simulation).
   Part 2: the dynamic simulator (custom block) driven in headless Chrome; readouts vs independent 400-period simulation. */
const fs = require('fs'), path = require('path');
let LESSON; global.Atlas = { register: c => { LESSON = c; } };
global.window = global; global.document = {};
eval(fs.readFileSync(path.join(__dirname, '../../lessons/03.4.js'), 'utf8'));
const charts = []; (function walk(x) { if (x && typeof x === 'object') { if ((x.type === 'chart' || x.type === 'diagram') && typeof x.compute === 'function') charts.push(x); Object.values(x).forEach(y => { if (typeof y === 'object') walk(y); }); } })(LESSON.sections);
let bad = 0, n = 0; const fail = (c, v, m) => { if (bad++ < 25) console.log('FAIL', c, JSON.stringify(v), String(m).slice(0, 160)); };
const grid = c => { const o = []; const N = Math.round((c.max - c.min) / c.step); for (let i = 0; i <= N; i++) o.push(Number((c.min + i * c.step).toFixed(10))); return o; };
const bis = (f, lo, hi) => { for (let k = 0; k < 200; k++) { const m = (lo + hi) / 2; (f(lo) * f(m) <= 0) ? hi = m : lo = m; } return (lo + hi) / 2; };
const T = title => charts.find(c => c.title.includes(title));
let seed = 7; const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
const product = (ctls, cb) => { const G = ctls.map(grid), tot = G.reduce((q, g) => q * g.length, 1), full = tot <= 150000; const N = full ? tot : 150000;
  for (let k = 0; k < N; k++) { let q = full ? k : -1; const o = {}; ctls.forEach((c, j) => { const g = G[j]; if (full) { o[c.id] = g[q % g.length]; q = Math.floor(q / g.length); } else o[c.id] = g[Math.floor(rnd() * g.length)]; }); cb(o); }
};
const product_old = (ctls, cb, i = 0, cur = {}) => { if (i === ctls.length) return cb(cur); for (const x of grid(ctls[i])) product_old(ctls, cb, i + 1, Object.assign({}, cur, { [ctls[i].id]: x })); };

// ---- IS-MP plane
{ const c = T('IS–MP'); const ctl = c.controls; console.log('IS-MP controls', ctl.map(x => x.id).join());
  // thin the grid: all values of each control but limit product via stride on large ones
  const sub = ctl.map(x => Object.assign({}, x)); product(sub, v => { n++; const r = c.compute(v); const a = 2, rn = 3 + (v.dG || 0) / 12;
    const IS = y => rn - y / a, MP = y => v.rcb + (v.phi - 1) * v.pe + v.phiy * y + v.nu;
    const y = bis(y => IS(y) - MP(y), -1e4, 1e4), rr = IS(y), ro = r.readouts, m = r.message || '';
    if (Math.abs(ro[0].value - y) > 1e-6 || Math.abs(ro[1].value - rr) > 1e-6) fail('ISMP', v, 'readout y/r');
    if (Math.abs(ro[3].value - (rr - rn)) > 1e-6) fail('ISMP', v, 'r-rn');
    const mism = Math.abs(v.rcb - rn) > 1e-9; if (mism !== /误判 r_n/.test(m)) fail('ISMP', v, 'message ' + m + ' rcb=' + v.rcb + ' rn=' + rn); }); }
// ---- stability
{ const c = T('稳定区域'); product(c.controls, v => { n++; const r = c.compute(v);
    // independent rho: unit deviation p, solve y from IS=MP deviation then pi' = p + k y
    const p = 1, y = bis(y => (-v.a * ((v.f - 1) * 0 + 0)) + (-y / v.a) * 0 + (v.a * (-(v.f - 1) * p) - (1 + v.a * v.py) * y), -1e4, 1e4), rho = p + v.k * y;
    const ro = r.readouts, st = Math.abs(rho) < 1, m = r.message || '';
    if (Math.abs(ro[0].value - rho) > 1e-9) fail('stab', v, 'rho'); const edge = Math.abs(Math.abs(rho) - 1) < 1e-9; if (!edge && (ro[0].tone === 'good') !== st) fail('stab', v, 'tone');
    if (!edge && st !== (m === '')) fail('stab', v, 'msg ' + m);
    const hl = ro[1].value; if (Math.abs(rho) > 1e-6) if ((rho > 0 && rho < 1) ? Math.abs(hl - Math.log(.5) / Math.log(rho)) > 1e-9 : hl !== '—') fail('stab', v, 'halflife ' + hl);
    if (Math.abs(ro[2].value - (1 - rho)) > 1e-9) fail('stab', v, 'g'); }); }
// ---- misjudged r_n
{ const c = T('误判 r_n'); product(c.controls, v => { n++; const r = c.compute(v), pi = 2 + v.d / (v.phi - 1);
    // independent: simulate the rule to its fixed point with rn_cb = rn - d
    let p = 2; const rncb = v.rn - v.d; for (let k = 0; k < 3000; k++) { const y = bis(y => (v.rn - y / 2) - (rncb + (v.phi - 1) * (p - 2) + 0.5 * y), -1e4, 1e4); p = p + 0.25 * y; }
    const ro = r.readouts, i = v.rn + p, m = r.message || '';
    if (v.phi > 1.6 || true) { if (Math.abs(ro[0].value - p) > 1e-3 + 1e-3 * Math.abs(p) && v.phi > 1.15) fail('mis', v, 'pi ' + ro[0].value + ' vs ' + p); }
    if (Math.abs(ro[1].value - (v.rn + pi)) > 1e-9) fail('mis', v, 'i_ss'); if ((m !== '') !== (v.rn + pi < -1e-9)) fail('mis', v, 'msg ' + m + ' i=' + (v.rn + pi));
    if ((ro[1].tone === 'bad') !== (ro[1].value < -1e-9)) fail('mis', v, 'tone'); }); }
// ---- fiscal
{ const c = T('财政冲击如何分配'); console.log('fiscal title ok', !!c); if (c) { product(c.controls, v => { n++; const r = c.compute(v); const so = r.readouts.find(x => /S − I/.test(x.label)); if (Math.abs(so.value) > 1e-6) fail('fisc', v, 'S-I'); const m = r.message || ''; if (!!v.f !== /央行跟随 r_n：Y 保持 2000/.test(m)) fail('fisc', v, m); }); } }
// ---- ZLB spiral
{ const c = T('ZLB 螺旋'); product(c.controls, v => { n++; const r = c.compute(v); let p = v.pi0; const path = [p]; for (let t = 1; t <= 12; t++) { const y = v.a * (p + v.rn); p = p + v.k * y; path.push(p); }
    const ro = r.readouts, fp = -v.rn, m = r.message || '';
    if (Math.abs(ro[0].value - (1 + v.k * v.a)) > 1e-12 || Math.abs(ro[1].value - path[1]) > 1e-9 || Math.abs(ro[2].value - path[8]) > 1e-9) fail('zlb', v, 'readouts');
    if ((v.pi0 > fp) !== /向上离开/.test(m)) fail('zlb', v, 'msg ' + m);
    if (v.pi0 === fp && m !== '') fail('zlb', v, 'fixed point msg'); }); }
console.log('chart cases', n, 'fails', bad);

// ---- Part 2: dynamic simulator in Chrome
const puppeteer = require('../../tools/node_modules/puppeteer-core');
function truth(v, T) { // independent simulation, bisection per period
  const rn = 3 + v.dG / 12, rncb = v.follow ? rn : 3, out = []; let pi = v.pi0;
  for (let t = 1; t <= T; t++) { const pe = pi, nu = (v.perm || t === 1) ? v.nu : 0; let i, r, y;
    if (v.pinN > 0 && t <= v.pinN) { r = rn + v.pin; i = r + pe; y = -2 * 0 - v.a * (r - rn); }
    else { const f = y => (rn - y / v.a) - (rncb + v.phi * pe - 2 * (v.phi - 1) + v.phiy * y + nu - pe + 0) ; // r_IS - r_MP, i=rncb+2+phi(pe-2)+phiy y+nu, r=i-pe
      const g = y => (rn - y / v.a) - ((rncb + 2 + v.phi * (pe - 2) + v.phiy * y + nu) - pe); y = bis(g, -1e6 * (1 + Math.abs(pe)), 1e6 * (1 + Math.abs(pe))); i = rncb + 2 + v.phi * (pe - 2) + v.phiy * y + nu; r = i - pe;
      if (v.zlb && i < 0) { i = 0; r = -pe; y = -v.a * (r - rn); } }
    pi = pe + v.kappa * y; out.push({ t, pe, i, r, y, pi }); }
  return out;
}
(async () => {
  const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
  const page = await b.newPage(); const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.goto('file://' + path.resolve(__dirname, '../../index.html') + '?load=03.4#/03.4'); await new Promise(r => setTimeout(r, 1500));
  const ids = ['nu', 'perm', 'dG', 'follow', 'pi0', 'pin', 'pinN', 'zlb', 'phi', 'phiy', 'kappa', 'a', 't'];
  const defs = { nu: 0, perm: 0, dG: 0, follow: 1, pi0: 2, pin: 0, pinN: 0, zlb: 0, phi: 1.5, phiy: 0.5, kappa: 0.25, a: 2, t: 1 };
  const rng = (() => { let s = 12345; return () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296; })();
  const pick = { nu: [-3, -1, 0, 2, 3], perm: [0, 1], dG: [-48, -24, 0, 24, 48], follow: [0, 1], pi0: [-4, -2, 2, 6, 10], pin: [-3, 0, 2], pinN: [0, 4, 20], zlb: [0, 1], phi: [0.5, 0.8, 1, 1.1, 1.5, 3], phiy: [0, 0.5, 1.5], kappa: [0.05, 0.25, 0.6], a: [0.5, 2, 4], t: [1, 14] };
  const cases = []; for (let k = 0; k < 500; k++) { const v = Object.assign({}, defs); ids.forEach(i => { if (rng() < 0.35) v[i] = pick[i][Math.floor(rng() * pick[i].length)]; }); cases.push(v); }
  cases.push(Object.assign({}, defs, { phi: 3, phiy: 0, kappa: 0.6, a: 4 }), Object.assign({}, defs, { dG: -24, follow: 0, zlb: 1 }), Object.assign({}, defs, { dG: -24, zlb: 1, pi0: -2 }));
  let m2 = 0;
  for (const v of cases) {
    const res = await page.evaluate((v, ids) => {
      const fig = document.querySelector('input[aria-label^="查看第"]'); if (!fig) return null; const root = fig.closest('.controls').parentElement; return ((fig) => {
      ids.forEach(id => { const inp = fig.querySelector(`input[aria-label^="${({ nu: '政策冲击', perm: 'ν 持续', dG: '永久 ΔG', follow: '央行知道', pi0: '初始通胀', pin: '把 r 钉', pinN: '钉住年数', zlb: '零下限', phi: '规则对通胀', phiy: '规则对缺口', kappa: 'PC 斜率', a: '利率敏感度', t: '查看第' })[id]}"]`); inp.value = v[id]; inp.dispatchEvent(new Event('input')); });
      return [...fig.querySelectorAll('.readouts .ro')].map(d => ({ cls: d.className, label: d.querySelector('small').textContent, val: d.querySelector('strong').textContent, note: (d.querySelectorAll('small')[1] || {}).textContent || '' }));
      })(root);
    }, v, ids);
    if (!res) { console.log('dyn figure not found'); break; } m2++;
    const P = truth(v, 20), L = truth(v, 400), sel = P[v.t - 1];
    if (P.every(d => Math.abs(d.y) < 1e-9)) continue; // exactly on an unstable equilibrium: float noise decides ZLB touch, not meaningful
    const rho = 1 - v.kappa * v.a * (v.phi - 1) / (1 + v.a * v.phiy), stable = Math.abs(rho) < 1, bind = !!v.zlb && L.some(d => d.i === 0), pinned = v.pinN > 0;
    const num = s => parseFloat(String(s).replace('−', '-'));
    const [r0, r1, r2, r3, r4] = res;
    const [yy, pp] = r0.val.split('/').map(num); if (Math.abs(yy - sel.y) > 6e-3 || Math.abs(pp - sel.pi) > 6e-3 + 1e-9 * Math.abs(sel.pi)) fail('dyn', v, 'y/pi ' + r0.val);
    // rho readout state
    const roOK = bind ? (/不适用/.test(r2.note) && !/good/.test(r2.cls)) : pinned ? /不适用/.test(r2.note) : stable ? (/good/.test(r2.cls) && (rho > 0 ? /半衰期/.test(r2.note) : /振荡/.test(r2.note))) : (/bad/.test(r2.cls) && /不稳定/.test(r2.note));
    if (!roOK) fail('dyn', v, 'rho readout ' + r2.val + '|' + r2.cls + '|' + r2.note + ' stable=' + stable + ' bind=' + bind);
    if (stable && !bind && !pinned && rho > 0 && rho < 1) { const hl = Math.log(.5) / Math.log(rho); if (Math.abs(num(r2.note.replace(/[^0-9.\-−]/g, '')) - hl) > 0.01) fail('dyn', v, 'half-life ' + r2.note); }
    // sum y
    const sumY = L.reduce((q, d) => q + d.y, 0), shown = stable && !bind;
    if (shown ? Math.abs(num(r3.val) - sumY) > 0.01 + 1e-6 * Math.abs(sumY) : !/发散/.test(r3.val)) fail('dyn', v, 'sumY ' + r3.val + ' truth ' + sumY + ' shown ' + shown);
    // steady state
    const ssShow = !bind && !pinned && v.phi > 1 && stable;
    if (ssShow) { const z = (3 + v.dG / 12) - (v.follow ? 3 + v.dG / 12 : 3) - (v.perm ? v.nu : 0), want = 2 + z / (v.phi - 1);
      if (Math.abs(num(r4.val) - want) > 0.01) fail('dyn', v, 'ss ' + r4.val + ' vs ' + want);
      const last = L[L.length - 1].pi; if (Math.abs(last - want) > 0.05 && Math.pow(Math.abs(rho), 400) * (Math.abs(v.pi0 - want) + 1) > 0.01 === false) fail('dyn', v, 'ss not reached by sim ' + last + ' vs ' + want); }
    else if (!/^—/.test(r4.val)) fail('dyn', v, 'ss should be dash: ' + r4.val + ' stable=' + stable);
    if (/NaN|undefined|Infinity/.test(JSON.stringify(res))) fail('dyn', v, 'NaN');
  }
  console.log('dyn cases', m2, 'page errors', errs.length, errs.slice(0, 2)); console.log(bad ? 'TOTAL FAILS ' + bad : 'ALL PASS'); await b.close(); process.exit(bad ? 1 : 0);
})();
