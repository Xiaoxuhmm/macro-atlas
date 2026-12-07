/* 03.4 round-2 brute force: dynamic simulator readouts vs independent convergence classification; freeze detection.
   Run: node docs/lessons/03.4-msgtest2.js  (from macro-atlas root). 13 presets + 2000 random combos (ZLB on in ~half) + B5 repro. */
const path = require('path'), puppeteer = require('../../tools/node_modules/puppeteer-core');
const URL = 'file://' + path.resolve(__dirname, '../../index.html') + '?load=03.4#/03.4';
const LAB = { nu: '政策冲击', perm: 'ν 持续', dG: '永久 ΔG', follow: '央行知道', pi0: '初始通胀', pin: '把 r 钉', pinN: '钉住年数', zlb: '零下限', phi: '规则对通胀', phiy: '规则对缺口', kappa: 'PC 斜率', a: '利率敏感度', t: '查看第' };
const ids = Object.keys(LAB);
const defs = { nu: 0, perm: 0, dG: 0, follow: 1, pi0: 2, pin: 0, pinN: 0, zlb: 0, phi: 1.5, phiy: 0.5, kappa: 0.25, a: 2, t: 1 };
const pick = { nu: [-3, -2, -1, 0, 1, 2, 3], perm: [0, 1], dG: [-48, -36, -24, -12, 0, 12, 24, 48], follow: [0, 1], pi0: [-4, -2, 0, 2, 3, 6, 7, 10], pin: [-3, 0, 2], pinN: [0, 0, 4, 20], zlb: [0, 1], phi: [0.5, 0.8, 1, 1.1, 1.2, 1.5, 2, 3], phiy: [0, 0.5, 1, 1.5], kappa: [0.05, 0.25, 0.6], a: [0.5, 1, 2, 3, 4], t: [1, 14] };
const bis = (g, lo, hi) => { for (let k = 0; k < 200; k++) { const m = (lo + hi) / 2; (g(lo) * g(m) <= 0) ? hi = m : lo = m; } return (lo + hi) / 2; };
function truth(v, T) { const rn = 3 + v.dG / 12, rncb = v.follow ? rn : 3, out = []; let pi = v.pi0;
  for (let t = 1; t <= T; t++) { const pe = pi, nu = (v.perm || t === 1) ? v.nu : 0; let i, r, y, zl = false, iraw = 0;
    if (v.pinN > 0 && t <= v.pinN) { r = rn + v.pin; i = r + pe; y = -v.a * (r - rn); }
    else { const g = y => (rn - y / v.a) - ((rncb + 2 + v.phi * (pe - 2) + v.phiy * y + nu) - pe); y = bis(g, -1e6 * (1 + Math.abs(pe)), 1e6 * (1 + Math.abs(pe))); i = rncb + 2 + v.phi * (pe - 2) + v.phiy * y + nu; r = i - pe;
      iraw = i; if (v.zlb && i < 0) { i = 0; r = -pe; y = -v.a * (r - rn); zl = true; } }
    pi = pe + v.kappa * y; out.push({ t, pe, i, r, y, pi, zl, iraw: zl ? iraw : null }); }
  return out; }
// independent classification: compare terminal state with the two candidate fixed points.
// returns 'none' (no ZLB touch), 'trans', 'stuck', 'div', or 'amb' (too close to tolerance to call)
function classify(v) { const L = truth(v, 400); if (!v.zlb || !L.some(d => d.zl)) return 'none';
  const rn = 3 + v.dG / 12, rho = 1 - v.kappa * v.a * (v.phi - 1) / (1 + v.a * v.phiy), last = L[399], yl = Math.abs(last.y), dp = Math.abs(last.pi - last.pe);
  if (!Number.isFinite(last.pi) || Math.abs(last.pi) > 1e6) return 'div';
  if (yl > 0.002 && yl < 0.05) return 'amb';
  if (yl >= 0.05) return 'div';
  const endZ = L.slice(-50).some(d => d.zl);
  if (!endZ) { if (Math.abs(rho) >= 1) return 'amb'; return 'trans'; }
  return Math.abs(last.pi + rn) < 0.05 ? 'stuck' : 'amb'; }
let bad = 0; const fail = (...a) => { if (bad++ < 30) console.log('FAIL', ...a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).map(s => s.slice(0, 260))); };
const num = s => parseFloat(String(s).replace('−', '-'));
(async () => {
  const launch = () => puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', protocolTimeout: 8000 });
  let b = await launch(), page, errs = [], freezes = 0, n = 0, cnt = { none: 0, trans: 0, stuck: 0, div: 0, amb: 0 };
  const open = async () => { page = await b.newPage(); page.on('pageerror', e => errs.push(String(e))); await page.goto(URL); await new Promise(r => setTimeout(r, 1500)); };
  await open();
  const run = async (v, preset) => { try { return await page.evaluate((v, ids, LAB, preset) => {
      const inp0 = document.querySelector('input[aria-label^="查看第"]'); if (!inp0) return null; const fig = inp0.closest('.controls').parentElement;
      const get = id => fig.querySelector(`input[aria-label^="${LAB[id]}"]`);
      if (preset) { const btn = [...fig.querySelectorAll('.links button')].find(x => x.textContent.startsWith(preset)); btn.click(); v = {}; ids.forEach(id => v[id] = +get(id).value); }
      else ids.forEach(id => { const inp = get(id); inp.value = v[id]; inp.dispatchEvent(new Event('input')); });
      return { v, ro: [...fig.querySelectorAll('.readouts .ro')].map(d => ({ cls: d.className, val: d.querySelector('strong').textContent, note: (d.querySelectorAll('small')[1] || {}).textContent || '' })), svg: fig.querySelectorAll('svg text').length };
    }, v, ids, LAB, preset); } catch (e) { freezes++; fail('FREEZE/timeout', v, preset, String(e).slice(0, 80)); try { await page.close({ runBeforeUnload: false }); } catch (_) {} try { await b.close(); } catch (_) {} b = await launch(); await open(); return 'frz'; } };
  const check = (res, tag) => { if (!res || res === 'frz') return; n++; const v = res.v, ro = res.ro, cls = classify(v);
    if (/NaN|undefined|Infinity/.test(JSON.stringify(ro))) fail('NaN', tag, v);
    const P = truth(v, 20), L = truth(v, 400), sel = P[v.t - 1];
    const [r0, r1, r2, r3, r4] = ro, [yy, pp] = r0.val.split('/').map(num);
    if (Math.abs(yy - sel.y) > 6e-3 || Math.abs(pp - sel.pi) > 6e-3 + 1e-9 * Math.abs(sel.pi)) fail('y/pi', tag, v, r0.val);
    const fz = L.find(d => d.zl); if (L.slice(0, 5).every(d => Math.abs(d.y) < 1e-6) || (fz && Math.abs(fz.iraw) < 1e-6)) return; // knife-edge: float noise decides ZLB touch
    cnt[cls]++; if (cls === 'amb') return;
    const rho = 1 - v.kappa * v.a * (v.phi - 1) / (1 + v.a * v.phiy), stable = Math.abs(rho) < 1, pinned = v.pinN > 0, sumY = L.reduce((q, d) => q + d.y, 0);
    const txt = r2.note + '|' + r3.val + '|' + r4.val + '|' + r4.note;
    if (cls === 'trans') {
      if (!/ZLB 暂时生效但路径收敛/.test(r2.note) || /发散|不适用/.test(r2.note + r3.val) || Math.abs(num(r3.val) - sumY) > 0.01 + 1e-6 * Math.abs(sumY)) fail('trans', tag, v, txt);
      if (!pinned && v.phi > 1 && stable) { const z = (3 + v.dG / 12) - (v.follow ? 3 + v.dG / 12 : 3) - (v.perm ? v.nu : 0); if (Math.abs(num(r4.val) - (2 + z / (v.phi - 1))) > 0.01) fail('trans ss', tag, v, r4.val); }
    } else if (cls === 'stuck') { if (!/ZLB 持续约束/.test(r2.note) || /发散/.test(r2.note) || /^—/.test(r4.val) === false) fail('stuck', tag, v, txt); }
    else if (cls === 'div') { if (!/发散/.test(r2.note) || !/发散/.test(r3.val) || !/^—/.test(r4.val)) fail('div', tag, v, txt); }
    else { // no ZLB touch: legacy checks
      const roOK = pinned ? /不适用/.test(r2.note) : stable ? (/good/.test(r2.cls) && (rho > 0 ? /半衰期/.test(r2.note) : /振荡/.test(r2.note))) : (/bad/.test(r2.cls) && /不稳定/.test(r2.note));
      if (!roOK) fail('rho', tag, v, r2.val, r2.note);
      if (stable ? Math.abs(num(r3.val) - sumY) > 0.01 + 1e-6 * Math.abs(sumY) : !/发散/.test(r3.val)) fail('sumY', tag, v, r3.val, sumY);
      const ssShow = !pinned && v.phi > 1 && stable; if (ssShow ? !/%$/.test(r4.val) : !/^—/.test(r4.val)) fail('ss', tag, v, r4.val); } };
  // B5 repro + freeze
  const rep = Object.assign({}, defs, { phi: 1.2, phiy: 0, follow: 0, dG: -24, pi0: 7, perm: 1, nu: -3 });
  const rr = await run(rep); if (rr === 'frz') console.log('B5 repro FREEZES'); else { console.log('B5 repro ok, readouts:', JSON.stringify(rr.ro.map(x => x.val))); check(rr, 'B5'); }
  // B4 repros
  check(await run(Object.assign({}, defs, { dG: -48, follow: 1, nu: -3, perm: 0, zlb: 1 })), 'B4a');
  check(await run(Object.assign({}, defs, { dG: -48, follow: 1, nu: -3, perm: 1, zlb: 1 })), 'B4b');
  // 13 presets
  const labels = await page.evaluate(() => [...document.querySelectorAll('.dynfig .links button')].map(x => x.textContent.slice(0, 3)));
  console.log('presets', labels.length); for (const l of labels) check(await run({}, l), 'preset ' + l);
  // random
  let seed = 99; const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
  for (let k = 0; k < 2000; k++) { const v = Object.assign({}, defs); ids.forEach(i => { if (rnd() < 0.5) v[i] = pick[i][Math.floor(rnd() * pick[i].length)]; }); if (rnd() < 0.5) v.zlb = 1; check(await run(v), 'rand' + k); }
  console.log('checked', n, 'classes', JSON.stringify(cnt), 'freezes', freezes, 'page errors', errs.length, errs.slice(0, 2));
  console.log(bad ? 'TOTAL FAILS ' + bad : 'ALL PASS'); await b.close(); process.exit(bad ? 1 : 0);
})();
