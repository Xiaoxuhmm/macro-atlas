/* 04.2 message-vs-truth brute-force test.  Run: node docs/lessons/04.2-msgtest.js  (from macro-atlas root) */
const fs = require('fs'), path = require('path');
let LESSON; global.Atlas = { register: c => { LESSON = c; } };
global.window = global; global.document = {};
eval(fs.readFileSync(path.join(__dirname, '../../lessons/04.2.js'), 'utf8'));
const charts = []; (function walk(x) { if (x && typeof x === 'object') { if (x.type === 'chart' && typeof x.compute === 'function') charts.push(x); Object.values(x).forEach(y => { if (typeof y === 'object') walk(y); }); } })(LESSON.sections);
let bad = 0, n = 0; const fail = (c, v, m) => { if (bad++ < 15) console.log('FAIL', c.title, JSON.stringify(v), m.slice(0, 120)); };
const grid = (ctl, raw) => { const o = []; const N = Math.round((ctl.max - ctl.min) / ctl.step); for (let i = 0; i <= N; i++) o.push(raw ? ctl.min + i * ctl.step : Number((ctl.min + i * ctl.step).toFixed(10))); return o; };
const hund = x => Math.round(x * 100);                 // exact integers for ties
const cstar = (s, d, a) => (1 - s) * Math.pow(s / d, a / (1 - a));
function truthCmp(s0, s1, d, a) {                       // independent: exact integers at a=.5, else log-compare
  if (hund(a) === 50) { const A = hund(s0) * (100 - hund(s0)), B = hund(s1) * (100 - hund(s1)); return Math.sign(B - A); }
  const e = a / (1 - a), L = s => Math.log(1 - s) + e * Math.log(s / d), r = L(s1) - L(s0); return Math.abs(r) < 1e-12 ? 0 : Math.sign(r);
}
function longMin(s0, s1, d, a) { let k = Math.pow(s0 / d, 1 / (1 - a)), m = Infinity; for (let t = 0; t < 4000; t++) { m = Math.min(m, (1 - s1) * Math.pow(k, a)); k = k + s1 * Math.pow(k, a) - d * k; } return m; }
for (const raw of [false, true]) for (const c of charts) {
  const ctl = c.controls || [], id = x => ctl.find(q => q.id === x);
  const has = (...ids) => ids.every(id);
  const run = (v, chk) => { n++; const r = c.compute(v); chk(r.message || '', r, v); };
  if (has('s0', 's1', 'd', 'a') && c.controls.length === 4 && id('s0')) {
    if (raw) continue;
    const S = grid(id('s0')), D = [0.05, 0.08, 0.1, 0.13, 0.15], A = grid(id('a'));
    for (const a of A) for (const d of D) for (const s0 of S) for (const s1 of S) run({ s0, s1, d, a }, (m, r, v) => {
      if (hund(s0) === hund(s1)) { if (!/s 未变/.test(m)) fail(c, v, m); return; }
      const cmp = truthCmp(s0, s1, d, a), lm = longMin(s0, s1, d, a), cO = cstar(s0, d, a), has = re => re.test(m);
      const s0t = Math.sign(hund(s0) - hund(a));
      if (s1 > s0) {
        const want = cmp > 0 ? /长期 c\* 更高/ : cmp === 0 ? /与旧值相同/ : /反而低于旧水平/;
        if (!has(want)) fail(c, v, m);
        if (cmp <= 0 && /长期 c\* 更高/.test(m)) fail(c, v, m);
      } else {
        const pareto = cmp > 0 && lm >= cO - 1e-12, pm = has(/人人受益/) && !has(/不是帕累托|并非每期/);
        if (cmp > 0) { if (pareto !== pm && !(!pareto && has(/并非每期/))) fail(c, v, m); }
        else if (has(/人人受益|整条（无限）路径都高于/)) fail(c, v, m);
        if (cmp === 0 && !has(/长期 c\* 不变/)) fail(c, v, m);
        if (cmp < 0) { if (!has(/长期 c\* 低于旧水平/) || !has(/不是帕累托改进/)) fail(c, v, m);
          const w = s0t > 0 ? /虽高于黄金律/ : s0t === 0 ? /恰在黄金律/ : /不高于黄金律/; if (!has(w)) fail(c, v, m); }
        // never claim better long-run c* when it is not
        if (cmp <= 0 && /仍高于旧 c\*/.test(m)) fail(c, v, m);
      }
    });
  } else if (has('s', 'd', 'a') && c.title.includes('倒 U')) {
    for (const a of grid(id('a'), raw)) for (const d of grid(id('d'), raw)) for (const s of grid(id('s'), raw)) run({ s, d, a }, (m, r, v) => {
      const t = Math.sign(hund(s) - hund(a)), want = t > 0 ? /超过 s_g/ : t === 0 ? /恰在黄金律/ : /低于 s_g/;
      if (!want.test(m) || (t !== 0 && /恰在黄金律/.test(m)) || (t <= 0 && /超过 s_g/.test(m))) fail(c, v, m);
      const mk = r.marks.find(q => q.id === 'n').info.sign, wm = t > 0 ? /下降段/ : t === 0 ? /顶点/ : /上升段/; if (!wm.test(mk)) fail(c, v, mk);
    });
  } else if (has('s', 'd', 'a') && !c.compute.toString().includes('golden') && /比较静态|k\*/.test(c.compute.toString()) && c.compute.toString().includes('f′(k*)')) {
    for (const a of grid(id('a'), raw)) for (const d of grid(id('d'), raw)) for (const s of grid(id('s'), raw)) run({ s, d, a }, (m, r, v) => {
      const t = Math.sign(hund(s) - hund(a)), want = t < 0 ? /k\*<k_g，再多存/ : t === 0 ? /恰在黄金律/ : /动态无效率/;
      if (!want.test(m) || (t >= 0 && /再多存一点/.test(m)) || (t <= 0 && /动态无效率/.test(m))) fail(c, v, m);
      const rd = r.readouts.find(q => /f′\(k\*\) vs/.test(q.label)).value, ws = t < 0 ? '>' : t === 0 ? '=' : '<';
      if (!rd.includes(' ' + ws + ' ')) fail(c, v, rd);
      const tone = r.readouts.find(q => q.label === 'c*').tone; if ((tone === 'bad') !== (t > 0)) fail(c, v, 'tone ' + tone);
    });
  } else if (has('sb', 'a')) {
    for (const a of grid(id('a'), raw)) for (const sb of grid(id('sb'), raw)) run({ sb, a }, (m, r, v) => {
      const low = hund(sb) < 30, yB = Math.pow(sb / 0.1, a / (1 - a)), yR = Math.pow(3, a / (1 - a));
      if (low !== /更低的稳态/.test(m) || low !== (yB < yR - 1e-9)) fail(c, v, m);
      if (low !== /稳态更低/.test(r.series.find(q => q.id === 'B').label)) fail(c, v, 'label');
      if (c.y.max != null) fail(c, v, 'fixed y.max');
    });
  } else if (!raw) console.log('(not message-tested / no relational message):', c.title);
}
console.log(`${n} compute() calls, ${bad} failures`); process.exit(bad ? 1 : 0);
