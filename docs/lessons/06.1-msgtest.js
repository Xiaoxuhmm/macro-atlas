/* 06.1 message/readout-vs-truth brute-force test.  Run: node docs/lessons/06.1-msgtest.js  (from macro-atlas root)
   Every compute() over the FULL slider grid vs independently computed truth (transaction-by-transaction ledger, explicit rationals where relevant),
   plus static numeric claims in the page checked against the embedded data arrays. */
const fs = require('fs'), path = require('path');
let L; global.Atlas = { register: c => { L = c; } }; global.window = global; global.document = {};
const src = fs.readFileSync(path.join(__dirname, '../../lessons/06.1.js'), 'utf8');
eval(src);
const items = []; (function w(x) { if (x && typeof x === 'object') { if ((x.type === 'chart' || x.type === 'diagram') && typeof x.compute === 'function') items.push(x); Object.values(x).forEach(w); } })(L.sections);
const T = t => items.find(c => c.title.includes(t));
const grid = c => { const N = Math.round((c.max - c.min) / c.step); return Array.from({ length: N + 1 }, (_, i) => +(c.min + i * c.step).toFixed(10)); };
const product = (ctl, cb) => { const G = ctl.map(grid); const rec = (i, cur) => { if (i === G.length) return cb(cur); for (const x of G[i]) rec(i + 1, Object.assign({}, cur, { [ctl[i].id]: x })); }; rec(0, {}); };
let bad = 0, n = 0; const fail = (t, v, m) => { if (bad++ < 30) console.log('FAIL', t, JSON.stringify(v), String(m).slice(0, 400)); };
const MINUS = s => s.replace(/−/g, '-');
const MINUS_SUB = s => s.replace(/-/g, '−');
const nums = s => (MINUS(s).match(/-?\d+\.?\d*/g) || []).map(Number);
const eq = (a, b, e = 1e-9) => Math.abs(a - b) <= e;
const ro = (r, label) => (r.readouts.find(x => x.label === label) || {}).value;

// ---------- ledger: explicit transaction list (independent of the ledger() helper)
{ const c = T('六笔跨境交易'); let cnt = 0;
  product(c.controls, v => { n++; cnt++;
    const tx = [ // [CA/KA item, asset change, liability change]; ca=current, ka=capital
      { ca: v.X, asset: 0, liab: -v.X },            // T1 export paid from foreign-held deposits
      { ca: -v.M, asset: 0, liab: v.M },            // T2 import on trade credit
      { ca: v.P, asset: v.P, liab: 0 },             // T3 dividend received, kept abroad
      { ca: -v.R, asset: -v.R, liab: 0 },           // T4 remittance paid from foreign deposit
      { ca: 0, asset: v.B, liab: v.B },             // T5 foreigners buy bonds
      { ka: v.D, asset: 0, liab: -v.D }];           // T6 debt forgiveness
    let CA = 0, KA = 0, dA = 0, dL = 0; tx.forEach(t => { CA += t.ca || 0; KA += t.ka || 0; dA += t.asset; dL += t.liab; });
    const FAtrue = dA - dL; if (FAtrue !== CA + KA) fail('ledger', v, 'two-sided identity broken');
    const FA = FAtrue - v.miss, EO = FA - (CA + KA); const r = c.compute(v), m = MINUS(r.message);
    if (ro(r, 'CA') !== CA || ro(r, 'KA') !== KA || ro(r, '资产净取得 ΔA') !== dA || ro(r, '负债净发生 ΔL') !== dL || ro(r, '观测 FA') !== FA || ro(r, 'EO') !== EO) fail('ledger', v, 'readouts');
    if (EO !== -v.miss) fail('ledger', v, 'EO');
    const caw = CA > 0 ? '盈余' : CA < 0 ? '赤字' : '为 0', faw = FA > 0 ? '净借出' : FA < 0 ? '净借入' : '为 0';
    const dLs = dL < 0 ? `(${dL})` : `${dL}`;
    if (!m.includes(MINUS(`CA = ${CA}（${caw}）`)) || !m.includes(`KA = ${KA}`) || !m.includes(`CA + KA = ${CA + KA}`) || !m.includes(MINUS(`FA = ΔA − ΔL = ${dA} − ${dLs} = ${FA}（${faw}）`))) fail('ledger', v, 'msg1 ' + m);
    if (v.miss === 0 ? !m.includes('EO = 0：每笔交易的两侧都记到了') : !m.includes(MINUS(`金融侧漏记 ${v.miss}：EO = FA − (CA + KA) = ${-v.miss}`))) fail('ledger', v, 'msg eo ' + m);
    if ((v.B > 0) !== m.includes('T5（外国人买债券')) fail('ledger', v, 'T5 sentence'); if (v.B > 0 && !m.includes(`各增加 ${v.B}`)) fail('ledger', v, 'T5 amount');
    // dynamic node subs and edge labels
    if (r.nodes.FA.sub !== `FA = ${FA < 0 ? '−' : ''}${Math.abs(FA)}` || r.nodes.EO.sub !== `EO = ${EO < 0 ? '−' : ''}${Math.abs(EO)}`) fail('ledger', v, 'node subs');
    if ((v.miss > 0) !== (r.nodes.EO.tone === 'warn')) fail('ledger', v, 'tone');
    { const sgn = x => (x < 0 ? '−' : x > 0 ? '+' : '') + Math.abs(x); if (r.edges.dA_FA.label !== `ΔA = ${dA < 0 ? '−' : ''}${Math.abs(dA)}` || r.edges.dL_FA.label !== `−ΔL = ${sgn(-dL)}` || /[−+]\s*[−+]/.test(r.edges.dL_FA.label.replace('−ΔL','')) ) fail('ledger', v, 'edge labels ' + r.edges.dL_FA.label + '|' + r.edges.dA_FA.label); }
    if (v.D === 0 ? r.edges.T_KA.active !== false : r.edges.T_KA.active !== true) fail('ledger', v, 'KA edge active');
  }); console.log('ledger grid', cnt); }

// ---------- CA = S - I
{ const c = T('CA 恒等于 S − I'); let cnt = 0;
  product(c.controls, v => { n++; cnt++;
    const Y = 1000; // independent route: saving defined from income side, NX from expenditure side
    const GNDI = Y + v.NPI + v.NSI, S = GNDI - v.C - v.G, NX = Y - (v.C + v.I + v.G), CA = NX + v.NPI + v.NSI, CKA = CA + v.KA;
    if (S - v.I !== CA) fail('sav', v, 'identity (test self-check)');
    const r = c.compute(v), m = MINUS(r.message);
    if (ro(r, 'S') !== S || ro(r, 'S − I') !== S - v.I || ro(r, 'NX') !== NX || ro(r, 'CA') !== CA || ro(r, 'CA + KA') !== CKA) fail('sav', v, 'readouts');
    if (ro(r, 'S − I') !== ro(r, 'CA')) fail('sav', v, 'S-I != CA in readouts');
    if (!m.startsWith(MINUS(`S − I = ${S - v.I}，恒等于 CA = ${CA}（NX ${NX} + 国外净收入与转移 ${v.NPI + v.NSI}）：CA ${CA > 0 ? '盈余' : CA < 0 ? '赤字' : '为 0'}。`))) fail('sav', v, 'msg head ' + m);
    const dir = CA > 0 ? '国民储蓄大于国内投资' : CA < 0 ? '国内投资大于国民储蓄' : 'S 与 I 相等';
    if (!m.includes(dir)) fail('sav', v, 'direction ' + m); if ((S > v.I) !== m.includes('国民储蓄大于国内投资')) fail('sav', v, 'S>I phrase'); if ((S < v.I) !== m.includes('国内投资大于国民储蓄')) fail('sav', v, 'I>S phrase');
    if (!m.includes(MINUS(`FA = CA + KA = ${CKA}（${CKA > 0 ? '净借出' : CKA < 0 ? '净借入' : '为 0'}）`))) fail('sav', v, 'FA phrase ' + m);
    if ((NX * CA < 0) !== m.includes('符号相反')) fail('sav', v, 'sign-opposite phrase');
    if (NX * CA < 0 && (!m.includes(MINUS(`NX（${NX}）`)) || !m.includes(MINUS(`CA（${CA}）`)))) fail('sav', v, 'sign-opposite numbers');
  }); console.log('sav grid', cnt); }

// ---------- stock-flow
{ const c = T('对账——CA 赤字'); let cnt = 0;
  product(c.controls, v => { n++; cnt++;
    const A0 = 1500, L0 = 2000, dA = v.dA, dL = dA - v.fa;                 // FA = dA - dL by construction
    const A1 = A0 + dA + A0 * v.rA / 100, L1 = L0 + dL + L0 * v.rL / 100, N1 = A1 - L1, N0 = A0 - L0, dN = N1 - N0, V = dN - v.fa;
    if (!eq(V, A0 * v.rA / 100 - L0 * v.rL / 100)) fail('stock', v, 'V self-check');
    const r = c.compute(v), m = MINUS(r.message);
    if (!eq(ro(r, 'FA'), v.fa) || !eq(ro(r, 'V'), V) || !eq(ro(r, 'ΔN = FA + V'), dN) || !eq(ro(r, '期初 N₀'), N0) || !eq(ro(r, '期末 N₁'), N1)) fail('stock', v, 'readouts');
    if (!m.startsWith(MINUS(`FA = ${v.fa}（${v.fa > 0 ? '净借出' : v.fa < 0 ? '净借入' : '为 0'}），V = ${Math.round(V)}，ΔN = FA + V = ${Math.round(dN)}，N₁ = ${Math.round(N1)}。`))) fail('stock', v, 'head ' + m);
    const s1 = Math.sign(v.fa), s2 = Math.sign(dN);
    const has = t => m.includes(t);
    let want;
    if (dN === v.fa) want = 'V = 0'; else if (v.fa === 0) want = 'FA = 0：'; else if (dN === 0) want = 'V 恰好抵消'; else if (v.fa < 0 && dN > 0) want = 'FA 为负（净借入）而 N 反而改善'; else if (v.fa > 0 && dN < 0) want = 'FA 为正（净借出）而 N 反而恶化'; else want = 'ΔN 与 FA 同号';
    if (!has(want)) fail('stock', v, 'case ' + want + ' | ' + m);
    if (want === 'ΔN 与 FA 同号') { if (s1 !== s2) fail('stock', v, 'same-sign claim false'); if (has('幅度大于 |FA|') !== (Math.abs(dN) > Math.abs(v.fa)) || has('幅度小于 |FA|') !== (Math.abs(dN) < Math.abs(v.fa))) fail('stock', v, 'bigger/smaller'); }
    if (has('反而改善') && !(v.fa < 0 && dN > 0 && V > -v.fa)) fail('stock', v, 'improve claim'); if (has('反而恶化') && !(v.fa > 0 && dN < 0 && -V > v.fa)) fail('stock', v, 'worsen claim');
    const eqrho = v.rA === v.rL && v.rA !== 0; if (eqrho !== has('V = ρ·N₀')) fail('stock', v, 'equal rho phrase');
    if (eqrho) { if (!eq(V, v.rA / 100 * N0)) fail('stock', v, 'V=rho N0'); if (has('V 为负，单看这一项压低 N') !== (V < 0) || has('V 为正，单看这一项抬高 N') !== (V > 0)) fail('stock', v, 'rho direction'); if (has('N 更负') || has('N 更正')) fail('stock', v, 'old N-level phrase'); if (!has(MINUS(`V = ρ·N₀ = ${Math.round(V)}`))) fail('stock', v, 'rho number'); if (!has(MINUS(`ρ_A = ρ_L = ${v.rA}%`))) fail('stock', v, 'rho minus'); if (/ρ_[AL] = -/.test(r.message) || /ρ_[AL] = -/.test(r.nodes.rA.sub + r.nodes.rL.sub)) fail('stock', v, 'ASCII hyphen'); }
    if (r.nodes.rA.sub !== MINUS_SUB(`ρ_A = ${v.rA}%`) || r.nodes.rL.sub !== MINUS_SUB(`ρ_L = ${v.rL}%`)) fail('stock', v, 'rho sub')
    if (r.nodes.N.sub !== `N₁ = ${N1 < 0 ? '−' : ''}${Math.abs(Math.round(N1))}`) fail('stock', v, 'N sub');
  }); console.log('stock grid', cnt); }


// ---------- sector split: NL_p + NL_g = CA, independent truth by sector accounting
{ const c = T('私人与政府净借出'); let cnt = 0; var combos = new Set();
  product(c.controls, v => { n++; cnt++;
    const Sp = 300 + v.nlp, Ip = 300, Sg = v.nlg + 50, Ig = 50; // build NL from savings and investment so the identity is not assumed
    const S = Sp + Sg, I = Ip + Ig, CA = S - I; const g0 = -40, p0 = 20;
    if (CA !== v.nlg + v.nlp) fail('sec', v, 'self-check');
    const r = c.compute(v), m = MINUS(r.message), dg = v.nlg - g0, dp = v.nlp - p0, dCA = CA - (g0 + p0);
    if (ro(r, 'CA = NL_p + NL_g') !== CA || ro(r, 'CA 相对基准的变动') !== dCA || ro(r, 'NL_g') !== v.nlg || ro(r, 'NL_p') !== v.nlp) fail('sec', v, 'readouts');
    if (!m.includes(`= ${CA}（${CA > 0 ? '盈余' : CA < 0 ? '赤字' : '为 0'}）`)) fail('sec', v, 'head ' + m);
    if (!m.includes(`政府净借出变动 ${dg > 0 ? '+' : ''}${dg}，私人变动 ${dp > 0 ? '+' : ''}${dp}，CA 变动 ${dCA > 0 ? '+' : ''}${dCA}`)) fail('sec', v, 'deltas ' + m);
    const has = t => m.includes(t); const flags = { absorb: has('赤字被私人部门吸收'), improve: has('CA 反而改善'), equal: has('等额恶化'), part: has('小于政府净借出的恶化'), more: has('大于政府净借出的恶化') };
    if (dg < 0) { const want = dCA === 0 ? 'absorb' : dCA > 0 ? 'improve' : dp === 0 ? 'equal' : dp > 0 ? 'part' : 'more'; for (const k in flags) if (flags[k] !== (k === want)) fail('sec', v, 'branch ' + k + ' want ' + want + ' | ' + m);
      if (flags.part && !(Math.abs(dCA) < Math.abs(dg))) fail('sec', v, 'part magnitude'); if (flags.more && !(Math.abs(dCA) > Math.abs(dg))) fail('sec', v, 'more magnitude'); if (flags.equal && !(dCA === dg)) fail('sec', v, 'equal magnitude'); }
    else for (const k in flags) if (flags[k]) fail('sec', v, 'branch for dg>=0 ' + k);
    if (dg === 0 && dp !== 0 && (!has('政府净借出不变，CA 的变动全部来自私人净借出'))) fail('sec', v, 'dg=0');
    { // state sentence: independent truth over every sign combination of NL_g, NL_p, CA
      const gw = v.nlg < 0 ? '赤字' : v.nlg > 0 ? '盈余' : '平衡', pw = v.nlp < 0 ? '净借入' : v.nlp > 0 ? '净借出' : '收支平衡', cw = CA < 0 ? '赤字' : CA > 0 ? '盈余' : '为 0';
      let tag; if (v.nlg < 0) tag = CA < 0 ? '财政与 CA 同为赤字' : CA === 0 ? '财政赤字而 CA 为 0' : '财政赤字而 CA 盈余';
      else if (v.nlg === 0) tag = CA < 0 ? 'CA 赤字而财政平衡' : CA === 0 ? '财政平衡且 CA 为 0' : 'CA 盈余而财政平衡';
      else tag = CA < 0 ? 'CA 赤字而财政盈余' : CA === 0 ? '财政盈余而 CA 为 0' : '财政与 CA 同为盈余';
      if (!m.includes(`此时政府${gw}（NL_g ${v.nlg}），私人部门${pw}（NL_p ${v.nlp}），CA ${cw}：${tag}`)) fail('sec', v, 'state ' + m);
      // every combination phrase must appear only when its premise is true
      const phrases = { '财政与 CA 同为赤字': v.nlg < 0 && CA < 0, '财政赤字而 CA 为 0': v.nlg < 0 && CA === 0, '财政赤字而 CA 盈余': v.nlg < 0 && CA > 0, 'CA 赤字而财政平衡': v.nlg === 0 && CA < 0, '财政平衡且 CA 为 0': v.nlg === 0 && CA === 0, 'CA 盈余而财政平衡': v.nlg === 0 && CA > 0, 'CA 赤字而财政盈余': v.nlg > 0 && CA < 0, '财政盈余而 CA 为 0': v.nlg > 0 && CA === 0, '财政与 CA 同为盈余': v.nlg > 0 && CA > 0 };
      for (const k in phrases) if (m.includes(k) !== phrases[k]) fail('sec', v, 'phrase ' + k + ' ' + m);
      combos.add(Math.sign(v.nlg) + ',' + Math.sign(CA));
    } if (dg > 0 && ((dCA === 0) !== has('私人净借出同额下降，CA 不变'))) fail('sec', v, 'dg>0');
    if (r.nodes.CA.sub !== MINUS_SUB(`CA = ${CA}`) || r.nodes.FA.sub !== MINUS_SUB(`FA = ${CA}`)) fail('sec', v, 'node subs');
  }); console.log('sector grid', cnt, 'sign combos covered', combos.size, '/ 9'); if (combos.size !== 9) fail('sec', {}, 'not all 9 combos in grid'); }

// ---------- steady state chart
{ const c = T('算术稳态参考'); let cnt = 0;
  product(c.controls, v => { n++; cnt++;
    const r = c.compute(v), m = MINUS(r.message), ca = v.ca, g = v.g;
    // independent steady state: iterate n_t = n_{t-1}/(1+g) + ca to convergence
    let nn = 0; for (let k = 0; k < 4000; k++) nn = nn / (1 + g / 100) + ca;
    const cur = r.marks[0].y; if (Math.abs(cur - nn) > 1e-6 * Math.max(1, Math.abs(nn))) fail('nstar', v, `closed form ${cur} vs iterate ${nn}`);
    if (!eq(ro(r, 'n*'), cur)) fail('nstar', v, 'readout');
    const pts = r.series[0].pts; for (const [gg, y] of pts) { let z = 0; for (let k = 0; k < 4000; k++) z = z / (1 + gg / 100) + ca; if (Math.abs(y - z) > 1e-6 * Math.max(1, Math.abs(z))) { fail('nstar', v, 'pts at g=' + gg); break; } }
    if (ca !== 0) { for (let i = 1; i < pts.length; i++) if (!(Math.abs(pts[i][1]) < Math.abs(pts[i - 1][1]))) { fail('nstar', v, 'monotone |n*| in g'); break; } if (!m.includes('g 越高，|n*| 越小')) fail('nstar', v, 'phrase'); if (m.includes('净债务') !== (ca < 0) || m.includes('净债权') !== (ca > 0)) fail('nstar', v, 'creditor/debtor word'); const mm = m.match(/→ n\* = ca\(1\+g\)\/g = (-?\d+\.\d)%/); if (!mm || Math.abs(+mm[1] - cur) > 0.051) fail('nstar', v, 'n* in msg ' + m); }
    else if (!m.includes('n* = 0')) fail('nstar', v, 'zero ' + m);
    if (Math.abs(cur) > 320) fail('nstar', v, 'outside y axis ' + cur); if (pts.some(p => Math.abs(p[1]) > 320)) fail('nstar', v, 'curve outside y axis');
  }); console.log('nstar grid', cnt); }

// ---------- static numeric claims vs embedded data
{ src.split('\n').filter(l => /^const (US_|JP_|CAP_|NP_)/.test(l)).forEach(l => (0, eval)(l.replace(/^const /, 'var '))); const yv = (a, y) => a.find(p => p[0] === y)[1];
  const us = { ca: US_CA, fa: US_FA, dn: US_DN, v: US_V }; const sum = a => a.reduce((s, p) => s + p[1], 0);
  const chk = (c, m) => { n++; if (!c) fail('static', {}, m); };
  chk(eq(sum(US_DN), -14283, 0.6) && eq(sum(US_FA), -7527, 0.6) && eq(sum(US_CA), -7277, 0.6) && eq(sum(US_V), -6756, 0.6), 'US ten-year sums');
  chk(Math.round(sum(US_FA) / sum(US_DN) * 100) === 53 && Math.round(sum(US_V) / sum(US_DN) * 100) === 47, '53/47');
  US_DN.forEach(([y, d], i) => chk(eq(d, US_FA[i][1] + US_V[i][1], 0.11), 'dn=fa+v ' + y));
  chk(US_V.filter(p => p[1] > 0).map(p => p[0]).join() === '2017,2020,2022,2025', 'V positive years'); chk(US_DN.filter(p => p[1] > 0).map(p => p[0]).join() === '2017,2022,2025', 'dN positive years');
  chk(US_CA.every(p => p[1] < 0) && US_FA.every(p => p[1] < 0), 'CA, FA all negative'); chk(Math.abs(yv(US_V, 2021)) > Math.abs(yv(US_CA, 2021)), '2021 |V|>|CA|');
  // table rows (rounded) match arrays
  const rows = []; (function w(x) { if (x && typeof x === 'object') { if (x.type === 'table' && x.title && x.title.startsWith('美国 2016–2025 年度')) rows.push(x); Object.values(x).forEach(w); } })(L.sections);
  const tb = rows[0].rows; const num = s => +s.replace(/[−]/g, '-').replace(/[+,]/g, '');
  tb.slice(0, 10).forEach(r => { const y = +r[0]; chk(Math.abs(num(r[1]) - yv(US_CA, y)) <= 0.51 && Math.abs(num(r[2]) - yv(US_FA, y)) <= 0.51 && Math.abs(num(r[3]) - yv(US_V, y)) <= 0.51 && Math.abs(num(r[4]) - yv(US_DN, y)) <= 0.51, 'table row ' + y); });
  // vintage table arithmetic
  chk(eq(-997.5 + 1212.2, 214.7, 1e-9) && eq(254.3 + 1302.6, 1556.9, 1e-9), 'vintage V'); chk(eq(-27537.0 + 26539.5, -997.5, 1e-9) && eq(-21873.6 + 22127.9, 254.3, 1e-9), 'vintage dN'); chk(eq(42.96 - 70.49, -27.53, 0.011) && eq(42.91 - 64.78, -21.87, 0.011), 'Q4 A-L');
  chk(Math.abs((-27537.0) - (-21873.6) + 5663.4) < 1e-9, '5.66 trillion'); chk(Math.round(Math.abs((-1302.6) - (-1212.2)) / 1212.2 * 1000) / 10 === 7.5, 'FA revision 7.5%');
  chk(eq(-1116.0 - 0 + 0, -1116.0), 'x'); chk(Math.round(2927.959 / 1302.623 * 10) / 10 === 2.2, '2.2x'); chk(eq(1665.027 - 2927.959 - 39.691, -1302.623, 0.0005), 'US FA gross'); chk(eq(-931.960 - 47.591 - 197.515, -1177.066, 0.0005), 'US CA comps');
  chk(eq(-1302.623 - (-1177.066 + 1.064), -126.621, 0.0006), 'US EO'); chk(Math.round(126.620 / 1177.066 * 1000) / 10 === 10.8, 'EO/CA US'); chk(Math.round(126.2 / 224.6 * 100) === 56, 'EO/CA DEU');
  chk(Math.round(-47.6 / 30769.7 * 10000) / 100 === -0.15, 'NPI/GDP'); chk(Math.round(-1177.066 / 30769.7 * 10000) / 100 === -3.83, 'CA/GDP'); chk(Math.round(-21873.6 / 30769.7 * 1000) / 10 === -71.1, 'n 2025');
  chk(Math.round(-75.527 / 1.0502 * 10) / 10 === -71.9 && eq(Math.round((-1302.6 + 1556.9) / 30769.7 * 10000) / 100, 0.83) && Math.round((-75.527 / (30769.7 / 29298.013) + (-1302.6 + 1556.9) / 30769.7 * 100) * 10) / 10 === -71.1, 'n recursion');
  chk(Math.round((30769.7 / 29298.013 - 1) * 10000) / 100 === 5.02, 'g 2025'); chk(Math.round(-3.83 * 1.0502 / 0.0502 * 10) / 10 === -80.1 || Math.round(-3.826 * 1.0502 / 0.0502 * 10) / 10 === -80.0, 'n* US ~ -80');
  chk(eq(-3 * 1.05 / 0.05, -63, 1e-9) && eq(-3 * 1.03 / 0.03, -103, 1e-9), 'n* examples');
  // asset / liability classification sums
  chk(eq(13818.1 + 19208.7 + 6577.6 + 1395.4 + 1909.9, 42909.7, 0.05) && eq(14476.4 + 38201.5 + 10186.6 + 1918.8, 64783.3, 0.05) && eq(-658.3 - 18992.8 - 3609.0 + 1395.4 - 8.9, -21873.6, 0.05), 'IIP classes');
  // japan
  chk(eq(yv(JP_NX, 2016), 40.4, 0.1) && eq(yv(JP_NX, 2017), 37.6, 0.1) && eq(yv(JP_NX, 2018), 1.4, 0.1), 'JP NX 2016-18');
  chk(JP_NX.filter(p => p[1] < 0).map(p => p[0]).join() === '2011,2012,2013,2014,2015,2019,2020,2021,2022,2023,2024,2025', 'JP NX negative years'); chk(JP_CA.every(p => p[1] > 0) && JP_NPI.every(p => p[1] > 0), 'JP CA,NPI > 0');
  chk(eq(-26.8 + 280.0 - 37.4, 215.8, 0.05), 'JP 2025'); chk(eq(yv(JP_NX, 2025), -26.8, 0.1) && eq(yv(JP_CA, 2025), 215.8, 0.1) && eq(yv(JP_NPI, 2025), 280.0, 0.1), 'JP 2025 data');
  // five-country sign claims in infos
  chk(CAP_USA.every(p => p[1] < 0) && CAP_GBR.every(p => p[1] < 0) && CAP_CHN.every(p => p[1] > 0) && CAP_JPN.every(p => p[1] > 0), 'CA/GDP signs');
  const mm = a => [Math.min(...a.map(p => p[1])), Math.max(...a.map(p => p[1]))]; chk(eq(mm(CAP_GBR)[0], -5.16, 0.01) && eq(mm(CAP_GBR)[1], -0.83, 0.01) && eq(mm(CAP_USA)[0], -5.81, 0.01) && eq(mm(CAP_USA)[1], -1.78, 0.01) && eq(mm(CAP_JPN)[0], 0.73, 0.01) && eq(mm(CAP_JPN)[1], 4.86, 0.01), 'ranges');
  chk(CAP_DEU.filter(p => p[1] < 0).map(p => p[0]).join() === '2000,2001', 'DEU neg years'); chk(eq(yv(CAP_CHN, 2007), 9.8, 0.005) && CAP_CHN.every(p => p[1] <= 9.8 + 1e-9), 'CHN peak 2007');
  chk(eq(yv(NP_USA, 2000), -15.0, 0.05) && eq(yv(NP_USA, 2025), -71.1, 0.05) && eq(yv(NP_GBR, 2015), -15.1, 0.05) && eq(yv(NP_GBR, 2024), -1.4, 0.05) && eq(yv(NP_DEU, 2000), 1.6, 0.05) && eq(yv(NP_DEU, 2025), 84.0, 0.05) && eq(yv(NP_JPN, 2000), 23.0, 0.05) && eq(yv(NP_JPN, 2025), 81.0, 0.05) && eq(yv(NP_CHN, 2007), 26.4, 0.05) && eq(yv(NP_CHN, 2025), 20.9, 0.05), 'N/GDP anchors');
  // the 10-year five-country table internal consistency
  [['美国', -14283, -7527, -6756], ['中国', 2372, 1915, 457], ['德国', 3161, 2554, 607], ['日本', 879, 1723, -845], ['英国', 364, -962, 1325]].forEach(r => chk(Math.abs(r[1] - r[2] - r[3]) <= 1, 'ten-year recon ' + r[0]));
  // CA composition 2025
  [[-932.0, -47.6, -197.5, -1177.1], [822.4, -109.5, 22.1, 735.0], [122.3, 182.1, -79.8, 224.6], [-26.8, 280.0, -37.4, 215.8], [-52.3, -46.7, -22.1, -121.1]].forEach(r => chk(eq(r[0] + r[1] + r[2], r[3], 0.11), 'CA comps ' + r));
  // V sign wording vs data: sequence and counts
  chk(US_V.map(p => p[1] > 0 ? '+' : '-').join('') === '-+--+-+--+', 'V sign sequence'); chk(US_V.filter(p => p[1] > 0).length === 4 && US_V.filter(p => p[1] < 0).length === 6, '4 pos 6 neg'); chk(Math.max(...US_V.map(p => p[1])) > 2002 && Math.max(...US_V.map(p => p[1])) < 2003 && Math.min(...US_V.map(p => p[1])) < -3771 && Math.min(...US_V.map(p => p[1])) > -3773, 'V range');
  // N sign same, dN sign opposite across vintages
  chk(-27537.0 < 0 && -21873.6 < 0 && -997.5 < 0 && 254.3 > 0, 'N same sign, dN opposite');
  // double-deficit table: 01.1 values and quoted changes
  const gv = [-974.7, -2200.6, -2353.6], pv = [-8.0, 1251.5, 1175.4], ca3 = [-972.4, -931.4, -1198.6]; chk(eq(yv(US_CA, 2022), ca3[0], 0.05) && eq(yv(US_CA, 2023), ca3[1], 0.05) && eq(yv(US_CA, 2024), ca3[2], 0.05), 'CA matches 01.1'); gv.forEach((g, i) => chk(eq(g + pv[i], [-982.7, -949.2, -1178.2][i], 0.11), 'sum row ' + i));
  chk(eq(gv[1] - gv[0], -1225.9, 0.1) && eq(gv[2] - gv[1], -153.0, 0.1) && eq(pv[2] - pv[1], -76.1, 0.1) && eq(ca3[1] - ca3[0], 41.0, 0.1) && eq(ca3[2] - ca3[1], -267.2, 0.1), 'double-deficit changes');
  // derivative closure and gross/net multiples
  chk(eq(1665.027 - 2927.959 + (-39.691), -1302.623, 0.0005), 'FA closure with derivatives'); chk(Math.round(1665.027 / 1302.623 * 100) / 100 === 1.28 && Math.round(2927.959 / 1302.623 * 10) / 10 === 2.2, 'gross/net multiples');
  // L/A and 1% arithmetic
  chk(Math.round(64783.3 / 42909.7 * 100) / 100 === 1.51 && Math.round(0.01 * 64783.3) === 648 && Math.round(0.01 * 42909.7) === 429, 'L/A and 1% effects');
  // China counterexample for NPI vs N
  chk(eq(yv(NP_CHN, 2025), 20.9, 0.05), 'CHN N>0');
  // quiz keys
  L.quiz.forEach((q, i) => { n++; if (q.options) { if (!(q.answer >= 0 && q.answer < q.options.length)) fail('quiz', i, 'answer index'); } else if (typeof q.answer !== 'number') fail('quiz', i, 'numeric answer'); if (!q.why || !q.section) fail('quiz', i, 'why/section'); if (!L.sections.some(s => s.id === q.section)) fail('quiz', i, 'section id ' + q.section); });
  const opts = L.quiz.filter(q => q.options); const pos = opts.map(q => q.answer), longest = opts.map(q => { const l = q.options.map(o => o.length); return l.indexOf(Math.max(...l)) === q.answer; });
  console.log('MC answer positions', pos.join(','), '| correct is longest:', longest.filter(Boolean).length + '/' + opts.length);
  // numeric quiz answers recomputed
  const qa = L.quiz.filter(q => !q.options).map(q => q.answer); console.log('numeric answers', qa.join(','));
  chk((200 - 150) + 40 - 10 === 80, 'Q1'); chk(1100 - 650 - 250 - 240 + 0 - 0 === -40 && (-40 - 30 + 10) === -60, 'Q2'); chk((1500 + 40 + 120) - (2000 + 100) === -440, 'Q3'); chk(45 - 10 === 35, 'Q4'); chk(eq(-1302.6 - (-1177.1 + 1.1), -126.6, 1e-9), 'Q10'); chk(0.1 * 1500 - 0.1 * 2000 === -50, 'Q13');
}
console.log(bad ? `FAILED ${bad} of ${n}` : `OK: ${n} checks, 0 failures`); process.exit(bad ? 1 : 0);
