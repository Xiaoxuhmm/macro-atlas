/* 06.4 message-vs-truth brute-force test. Run: node docs/lessons/06.4-msgtest.js (from macro-atlas root) */
const fs = require('fs'), path = require('path');
let L; global.Atlas = { register: c => { L = c; } }; global.window = global; global.document = {};
eval(fs.readFileSync(path.join(__dirname, '../../lessons/06.4.js'), 'utf8'));
const charts = []; (function w(x) { if (x && typeof x === 'object') { if ((x.type === 'chart' || x.type === 'diagram') && x.compute) charts.push(x); Object.values(x).forEach(w); } })(L.sections);
const grid = c => { const N = Math.round((c.max - c.min) / c.step); return Array.from({ length: N + 1 }, (_, i) => +(c.min + i * c.step).toFixed(10)); };
const all = ctl => ctl.reduce((acc, c) => acc.flatMap(o => grid(c).map(v => Object.assign({}, o, { [c.id]: v }))), [{}]);
let bad = 0, n = 0;
charts.forEach(c => (c.controls || []).forEach(k => { const q = (k.value - k.min) / k.step; if (Math.abs(q - Math.round(q)) > 1e-9 || k.value < k.min || k.value > k.max) { console.log('FAIL default off-grid', c.title, k.id, k.value); bad++; } })); const fail = (t, v, m) => { if (bad++ < 25) console.log('FAIL', t, JSON.stringify(v), m); };
const num = (m, re) => { const r = m.match(re); return r ? +r[1].replace('−', '-') : NaN; };
const near = (a, b, t) => Math.abs(a - b) < (t || 0.006);
/* 独立真值：在 Y 上二分（不同于页面在 i 上二分），模型从原始方程重写 */
function truth(p) { const c0 = 200, c1 = .6, T = 200 + (p.dT || 0), G = 200 + (p.dG || 0), b0 = 80, b1 = .1, b2 = 20, m = .2, N = 200, k = .5, l = 25, Ms = 425 + (p.dM || 0), is = 3 + (p.dl || 0), H = p.H || 1, h = p.h || 100, ee = p.ee || 1, dYs = p.dYs || 0;
  const res = Y => { const i = (k * Y - Ms) / l, e = ee * Math.pow((1 + is / 100) / (1 + i / 100), H); const C = c0 + c1 * (Y - T), I = b0 + b1 * Y - b2 * i, NX = N - m * Y + h * (e - 1) + .2 * dYs; return { r: C + I + G + NX - Y, i, e, NX, I, Y }; };
  let lo = 0, hi = 5000; for (let t = 0; t < 300; t++) { const mid = (lo + hi) / 2; if (res(mid).r > 0) lo = mid; else hi = mid; } return res((lo + hi) / 2); }
const base = truth({});
for (const c of charts) {
  const t = c.title;
  for (const v of all(c.controls || [])) { n++; const r = c.compute(v), m = r.message || '';
    if (t.startsWith('开放商品市场')) { const a = 1 / (1 - .6 - .1 + v.m), dY = a * (v.dG + .2 * v.dYs), dNX = .2 * v.dYs - v.m * dY, dSI = (1 - .6 - .1) * dY - v.dG;
      if (!near(dNX, dSI, 1e-9)) fail(t, v, 'identity'); { const a1 = (m.match(/ΔNX = ([+\-−]?[\d.]+)/) || [])[1], a2 = (m.match(/Δ\(S−I\) = ([+\-−]?[\d.]+)/) || [])[1]; if (a1 !== a2) fail(t, v, 'displayed NX != S-I: ' + a1 + ' vs ' + a2); } if (!near(num(m, /ΔNX = ([+\-−]?[\d.]+)/), dNX) || !near(num(m, /Δ\(S−I\) = ([+\-−]?[\d.]+)/), dSI)) fail(t, v, m);
      if (v.m === 0 ? !/没有进口漏出/.test(m) : !(/更小/.test(m) && a < 1 / .3 - 1e-9)) fail(t, v, m); if (v.m > 0 && !near(num(m, /降到 ([\d.]+)/), a)) fail(t, v, m); }
    else if (t.startsWith('NX 对实际汇率')) { const nx = Q => v.X0 * Math.pow(Q, v.ex) - 200 * Math.pow(Q, 1 - v.im), d = 1e-6, sl = (nx(1 + d) - nx(1 - d)) / (2 * d), sum = v.ex + v.im, w = v.ex * v.X0 / 200 + v.im;
      const s = num(m, /dNX\/dQ = ([+\-−]?[\d.]+)/); if (!near(s, sl, 0.01)) fail(t, v, m + ' sl=' + sl);
      const dir = Math.abs(sl) < 1e-6 ? '等于 0' : sl > 0 ? '大于 0' : '小于 0'; if (!m.includes('，' + dir + '：') && !m.includes(' ' + dir + '：')) fail(t, v, m + ' dir=' + dir);
      const nv = sum > 1 + 1e-9, wv = w > 1 + 1e-9; const same = nv === wv; if (same ? !/都(不)?成立/.test(m) : (nv ? !/弹性之和大于 1”成立，但加权条件不成立/.test(m) : !/弹性之和不大于 1，但加权条件成立/.test(m))) fail(t, v, m);
      if ((sl > 1e-6) !== wv && Math.abs(sl) > 1e-6) fail(t, v, 'weighted condition vs slope'); }
    else if (t.startsWith('10% 实际贬值')) { const f = tt => 1 - Math.exp(-tt / v.tau), nx = tt => 200 * (1 + v.ex * f(tt) * .1) - 220 * (1 - v.im * f(tt) * .1); let tc = null; for (let k = 0; k <= 200000; k++) { const tt = k * 0.0005; if (nx(tt) > 0) { tc = tt; break; } }
      const Lr = nx(1e6); { const pts = r.series[0].pts; if (pts.some(p => p[1] > 35 || p[1] < -25)) fail(t, v, 'out of y frame'); } if (!near(num(m, /长期(?:值| NX =) ?([+\-−]?[\d.]+)/), Lr, 0.06)) fail(t, v, m + ' L=' + Lr);
      if (Lr > 1e-9) { const got = num(m, /约 ([\d.]+) 年后/); if (tc === null || !near(got, tc, 0.01)) fail(t, v, m + ' tc=' + tc); if ((tc > 5) !== /超出图示的 5 年范围/.test(m)) fail(t, v, 'range note ' + tc); if (/没有越过/.test(m)) fail(t, v, m); } else if (!/没有越过 0/.test(m)) fail(t, v, m);
      const mono = Array.from({ length: 50 }, (_, k) => nx(k * .1)).every((x, k, a) => k === 0 || x >= a[k - 1] - 1e-12); if (!mono) fail(t, v, 'monotone (message says 单调回升)'); if (!near(nx(0), -20, 1e-9)) fail(t, v, 'nx0'); }
    else if (t.startsWith('UIP 下的汇率')) { const e = v.ee * Math.pow((1 + (v.is + v.dl) / 100) / (1 + v.i / 100), v.H), gap = v.i - v.is - v.dl, ex = Math.pow(v.ee / e, 1 / v.H) - 1;
      if (gap > 1e-9) { if (!/i 高于 i\*\+δ：当前 e 低于 e\^e/.test(m) || !(e < v.ee) || !near(num(m, /每年约 ([\d.]+)%/), ex * 100) || !(ex > 0)) fail(t, v, m); }
      else if (gap < -1e-9) { if (!/i 低于 i\*\+δ：当前 e 高于 e\^e/.test(m) || !(e > v.ee || !near(e, v.ee, 0))) fail(t, v, m + ` e=${e}`); }
      else if (!/i = i\*\+δ：当前 e 等于 e\^e/.test(m) || !near(e, v.ee, 1e-12)) fail(t, v, m);
      if (!near(r.readouts[0].value, e, 1e-9)) fail(t, v, 'e readout'); if (r.series[0].pts.some(p => p[1] < 0.5 || p[1] > 1.6)) fail(t, v, 'UIP curve out of frame'); }
    else if (t.startsWith('浮动汇率下的传导')) { const q = { dG: v.dG, dM: v.dM, H: v.H, h: v.h }, A = truth(q), Bs = { Y: (425 + v.dM + 25 * 3) / .5 }, a = { Y: A.Y - base.Y, i: A.i - base.i, e: A.e - base.e, NX: A.NX - base.NX }; const ro = r.readouts;
      if (!near(ro[0].value, a.Y, 1e-4) || !near(ro[1].value, Bs.Y - 1000, 1e-6) || !near(ro[2].value, 2 * v.dG, 1e-6)) fail(t, v, 'ΔY readouts ' + ro.map(x => x.value));
      if (!near(ro[3].value, a.NX, 1e-4)) fail(t, v, 'ΔNX A');
      const eB = 1 + (Bs.Y / 2 - (560 + v.dG) + 60) / v.h; if (!(eB > 0)) fail(t, v, 'B e<=0 ' + eB); if ((Math.abs(eB - 1) > 0.5) !== /超出线性示意模型的适用域/.test(m)) fail(t, v, 'guard msg mismatch ' + (eB - 1)); if (!near(ro[4].value, 200 - .2 * Bs.Y + v.h * (eB - 1) - 0, 1e-6)) fail(t, v, 'ΔNX B');
      const sA = Math.abs(a.e) < 5e-5 ? '不变' : a.e >= 0 ? '贬值' : '升值'; if (v.dG || v.dM) { if (!m.includes('e ' + sA)) fail(t, v, m + ' sA=' + sA); const sB = Math.abs(eB - 1) < 5e-5 ? '不变' : eB - 1 >= 0 ? '贬值' : '升值'; if (!m.includes('e ' + sB + (sB === '不变' ? '' : ' '))) fail(t, v, m + ' sB=' + sB); }
      if (v.dG && v.dM === 0) { if (!/纯财政冲击/.test(m) || !(Math.abs(2 * v.dG) > Math.abs(a.Y) && Math.abs(a.Y) > 1e-9 && Math.abs(Bs.Y - 1000) < 1e-9)) fail(t, v, m + ' fiscal order'); }
      if (v.dM && v.dG === 0) { if (!/纯货币冲击/.test(m) || !(Math.abs(Bs.Y - 1000) > Math.abs(a.Y) && Math.abs(a.Y) > 0)) fail(t, v, m + ' monetary order ' + a.Y); }
      if (v.dG && v.dM === 0 && !(a.i * v.dG > 0 && a.e * v.dG < 0)) fail(t, v, 'fiscal signs i,e'); }
    else if (t.startsWith('开放经济的 IS–LM')) { const A = truth({ dG: v.dG, dM: v.dM, H: v.H }), Yb = (425 + v.dM + 75) / .5, Yf = 1000 + 2 * v.dG, ro = r.readouts, ma = Object.fromEntries(r.marks.map(k => [k.id, k]));
      if (!near(ro[3].value, A.Y - 1000, 1e-4) || !near(ro[4].value, A.i - 3, 1e-4) || !near(ro[5].value, Yb - 1000, 1e-6) || !near(ro[6].value, Yf - 1000, 1e-6)) fail(t, v, 'islm readouts');
      /* IS_A 曲线独立重算并检查 A 点在 IS 与 LM 上 */
      const ISA = (ii, dG) => 2 * (200 - .6 * 200 + 80 + 200 + dG + 200 - 20 * ii + 100 * (Math.pow(1.03 / (1 + ii / 100), v.H) - 1)); const ISE = (ii, dG) => 2 * (200 - 120 + 80 + 200 + dG + 200 - 20 * ii);
      const sA = r.series.find(s => s.id === 'isA'), sE = r.series.find(s => s.id === 'isE'); if (!sA.pts.every(p => near(p[0], ISA(p[1], 0), 1e-6)) || !sE.pts.every(p => near(p[0], ISE(p[1], 0), 1e-6))) fail(t, v, 'IS pts');
      if (v.dG || v.dM) { if (!near(ISA(ma.pa.y, v.dG), ma.pa.x, 1e-5) || !near((.5 * ma.pa.x - 425 - v.dM) / 25, ma.pa.y, 1e-5)) fail(t, v, 'A mark not on IS/LM'); { const bm = ma.pb || ma.e0; if (!!ma.pb === (v.dM === 0)) fail(t, v, 'pb presence'); if (!near(bm.y, 3, 1e-9) || !near(ISE(3, v.dG), ma.pf.x, 1e-6) || !near(bm.x, Yb, 1e-6)) fail(t, v, 'B/F marks'); } if (v.dG && !(r.series.find(s => s.id === 'isA1'))) fail(t, v, 'IS shifted missing'); if (v.dM && !(r.series.find(s => s.id === 'lm1'))) fail(t, v, 'LM shifted missing'); }
      const sl = ISE(3 - .01, 0) - ISE(3 + .01, 0); if (!near(ro[1].value, sl / .02, 1e-6) || !(ro[2].value > ro[1].value) || !(ro[0].value > ro[2].value === /仍比封闭经济陡/.test(m))) fail(t, v, 'slopes ' + ro.map(x => x.value));
      if (v.dM && !/固定汇率下 LM 不能独立移动/.test(m)) fail(t, v, m); if (v.dM) { if (!m.includes('由 ΔM^s 引起的 ΔY = 0')) fail(t, v, 'm1 wording ' + m); if (/主动的 ΔM\^s 被套利抵消，ΔY=0/.test(m)) fail(t, v, 'old m1 wording'); const fy = m.match(/固定汇率的 ΔY = ([\d.−-]+) 全部来自 ΔG/); if (v.dG ? !(fy && near(num(fy[0], /ΔY = ([\d.−-]+)/), 2 * v.dG, 1e-9)) : !!fy) fail(t, v, 'm1 fixed-ΔY parenthetical ' + m); } if (!m.includes('初始均衡')) { /* labels checked via marks below */ } if (r.marks.some(k => /E₀/.test(k.label))) fail(t, v, 'capital E label'); if (v.dG && !m.includes('α_o·ΔG = ' + Math.abs(2 * v.dG).toFixed(0))) fail(t, v, m); }
    else if (t.startsWith('乘数怎样随视野')) { let pg = 0, pm = 9; for (let H = 1; H <= 5; H++) { const g = (truth({ dG: 1, H, h: v.h }).Y - base.Y), mm = (truth({ dM: 1, H, h: v.h }).Y - base.Y); if (H > 1 && !(g < pg + 1e-12 && mm > pm - 1e-12)) fail(t, v, 'monotone H=' + H); pg = g; pm = mm; if (H === 1 && !near(r.readouts[0].value, g, 1e-4)) fail(t, v, 'g1'); if (H === 5 && !near(r.readouts[3].value, mm, 1e-4)) fail(t, v, 'm40'); } }
    else if (t.startsWith('财政冲击 ΔG')) { const g = 30, a = truth({ dG: g, H: v.H, h: v.h }).Y - 1000; if (!(2 * g > a && a > 0)) fail(t, v, 'order ' + a); if (!near(num(m, /A (-?[\d.]+) > B/), a, 0.06)) fail(t, v, m); }
    else if (t.startsWith('货币冲击 ΔM')) { const a = truth({ dM: 40, H: v.H, h: v.h }).Y - 1000; if (!(80 > a && a > 0)) fail(t, v, 'order ' + a); if (!near(num(m, /A (-?[\d.]+) > 固定/), a, 0.06)) fail(t, v, m); }
    else if (t.startsWith('中期实际汇率')) { const Qn = 1 - v.dG / v.h; if (!near(r.readouts[1].value, r.readouts[2].value, 1e-9)) fail(t, v, 'S-I'); if (v.dG && (!/实际升值/.test(m) || !(Qn < 1))) fail(t, v, m); if (v.dG && !near(num(m, /Q_n = ([\d.]+)/), Qn)) fail(t, v, m); }
  }
}
/* 表格数字对独立真值 */
const tb = []; (function w(x) { if (x && typeof x === 'object') { if (x.type === 'table' && x.title && /数值例|其他冲击/.test(x.title)) tb.push(x); Object.values(x).forEach(w); } })(L.sections);
const rows = tb.flatMap(x => x.rows), g1 = rows.find(r => r[0] === 'G +10'); const tr = truth({ dG: 10 }); n++;
if (Math.abs(+g1[2] - (tr.Y - 1000)) > 0.006 || Math.abs(+g1[5] - tr.NX) > 0.006) fail('table', {}, g1.join('|'));
{ const blk = []; (function w(x) { if (x && typeof x === 'object') { if (x.type === 'text' && x.paragraphs && /读第一行/.test(x.paragraphs[0])) blk.push(x.paragraphs[0]); Object.values(x).forEach(w); } })(L.sections); const tx = blk[0] || '';
  const t1 = truth({ dG: 10 }), dY = t1.Y - 1000, dC = .6 * dY, dI = .1 * dY - 20 * (t1.i - 3), dNX = t1.NX; n++;
  const sum = dC + dI + 10 + dNX; if (Math.abs(sum - dY) > 1e-6) fail('read', {}, 'indep sum'); const f2 = x => x.toFixed(2);
  if ((tx.match(new RegExp('= ' + f2(dY).replace('.', '\\.'), 'g')) || []).length < 2 || !tx.includes(f2(dC)) || !tx.includes('(−' + f2(-dI) + ')') || !tx.includes('(−' + f2(-dNX) + ')') || !tx.includes('ΔY/ΔG = ' + f2(dY / 10)) || !tx.includes('合计减少 ' + f2(-(dI + dNX)))) fail('read', {}, tx);
  if (!/ΔY = 10\.88|= 10\.88/.test(tx)) fail('read', {}, 'no 10.88'); }
/* 追加：h 滑块下限统一 ≥80；读第一行的比较口径；jc 表标签；欧拉 e；测验正确项长度 */
charts.forEach(c => (c.controls || []).forEach(k => { if (k.id === 'h' && k.min < 80) fail(c.title, k, 'h min < 80'); }));
{ const ac = 1 / (1 - .6 - .1), cl = ac / (1 + ac * 20 * .5 / 25); n++; if (Math.abs(cl - 1.4286) > 1e-3) fail('closed IS-LM multiplier', {}, cl);
  const tx = (function w(x) { let r = ''; if (x && typeof x === 'object') { if (x.type === 'text' && x.paragraphs && /读第一行/.test(x.paragraphs[0])) return x.paragraphs[0]; for (const y of Object.values(x)) { r = r || w(y); } } return r; })(L.sections);
  if (!tx.includes('1.43') || !/3\.33→2 完全是进口漏出/.test(tx) || /比封闭经济的 3\.33 与固定汇率的 2 都小/.test(tx)) fail('read first row attribution', {}, tx); }
{ const src = fs.readFileSync(path.join(__dirname, '../../lessons/06.4.js'), 'utf8'); n++; if (/e\^\(−t\/τ\)/.test(src)) fail('euler e', {}, 'e^(−t/τ) still in page'); if (/约 1 年（示意）|约 3 年（示意）/.test(src)) fail('jc table labels', {}, 'old labels'); }
{ const ps = new Set(L.prerequisites.concat(L.related.map(r => r.id))); n++; if (!L.prerequisites.includes('06.2') || !L.related.some(r => r.id === '06.2')) fail('06.2 links', {}, ''); }
{ const mc = L.quiz.filter(q => q.options); let shortest = 0, longest = 0; mc.forEach(q => { const ls = q.options.map(o => o.length), c = ls[q.answer]; if (c === Math.min.apply(null, ls) && ls.filter(x => x === c).length === 1) shortest++; if (c === Math.max.apply(null, ls)) longest++; }); n++; if (shortest > 1 || longest > 2) fail('quiz length pattern', {}, 'shortest-correct ' + shortest + ', longest-correct ' + longest); }
console.log('combos', n, 'fails', bad);
