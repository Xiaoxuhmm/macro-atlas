/* Lesson 02.3 IS-LM. Source of truth: docs/lessons/02.3-knowledge.md. All parameters are ILLUSTRATIVE (示意). */
(function () {
  /* ---------- model (illustrative parameter set from manuscript 6.1 / 例 B) ---------- */
  const K = { c0: 200, c1: 0.6, T: 200, G: 300, b0: 400, b1: 0.1, b2: 20, d1: 0.4, d2: 20, MP: 840, ibar: 4 };
  function model(o) {
    const p = Object.assign({ dG: 0, dT: 0, db0: 0 }, K, o || {});
    p.A = p.c0 - p.c1 * (p.T + p.dT) + p.b0 + p.db0 + p.G + p.dG;
    p.k = 1 - p.c1 - p.b1; p.alpha = 1 / p.k; return p;
  }
  const isY = (p, i) => (p.A - p.b2 * i) / p.k;            // IS: Y as function of i
  const isI = (p, Y) => (p.A - p.k * Y) / p.b2;            // IS: i as function of Y
  const lmI = (p, Y) => Math.max(0, (p.d1 * Y - p.MP) / p.d2); // classic LM with i>=0 floor
  function eqPolicy(p) { const i = Math.max(0, p.ibar); return { Y: isY(p, i), i, zlb: p.ibar < 0 }; }
  function eqClassic(p) {
    const Y = p.alpha * (p.A + p.b2 * p.MP / p.d2) / (1 + p.alpha * p.b2 * p.d1 / p.d2), i = (p.d1 * Y - p.MP) / p.d2;
    return i < 0 ? { Y: isY(p, 0), i: 0, zlb: true } : { Y, i, zlb: false };
  }
  function comps(p, e) { return { C: p.c0 + p.c1 * (e.Y - p.T - p.dT), I: p.b0 + p.db0 + p.b1 * e.Y - p.b2 * e.i, G: p.G + p.dG }; }
  const f1 = (x, d = 1) => (Math.abs(x) < 5e-10 ? 0 : x).toFixed(d);
  const sgn = (x, d = 1) => (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(d);
  const same = (a, b) => Math.abs(a.Y - b.Y) < 1e-6 && Math.abs(a.i - b.i) < 1e-6;
  // IS line clipped to chart window x:[x0,x1], i:[i0,i1]
  function isLine(p, x0, x1, i0, i1) {
    const lo = Math.max(x0, isY(p, i1)), hi = Math.min(x1, isY(p, i0));
    return [[lo, isI(p, lo)], [hi, isI(p, hi)]];
  }
  const GHOST = '#7f8b99';
  /* real data (FRED, accessed 2026-12-05; monthly; see sources) */
  const FF1 = [[1979.5,10.47],[1979.583,10.94],[1979.667,11.43],[1979.75,13.77],[1979.833,13.18],[1979.917,13.78],[1980,13.82],[1980.083,14.13],[1980.167,17.19],[1980.25,17.61],[1980.333,10.98],[1980.417,9.47],[1980.5,9.03],[1980.583,9.61],[1980.667,10.87],[1980.75,12.81],[1980.833,15.85],[1980.917,18.9],[1981,19.08],[1981.083,15.93],[1981.167,14.7],[1981.25,15.72],[1981.333,18.52],[1981.417,19.1],[1981.5,19.04],[1981.583,17.82],[1981.667,15.87],[1981.75,15.08],[1981.833,13.31],[1981.917,12.37],[1982,13.22],[1982.083,14.78],[1982.167,14.68],[1982.25,14.94],[1982.333,14.45],[1982.417,14.15],[1982.5,12.59],[1982.583,10.12],[1982.667,10.31],[1982.75,9.71],[1982.833,9.2],[1982.917,8.95],[1983,8.68]]; // FEDFUNDS 1979-07..1983-01, x = year + (month-1)/12
  const UN1 = [[1979.5,5.7],[1979.583,6],[1979.667,5.9],[1979.75,6],[1979.833,5.9],[1979.917,6],[1980,6.3],[1980.083,6.3],[1980.167,6.3],[1980.25,6.9],[1980.333,7.5],[1980.417,7.6],[1980.5,7.8],[1980.583,7.7],[1980.667,7.5],[1980.75,7.5],[1980.833,7.5],[1980.917,7.2],[1981,7.5],[1981.083,7.4],[1981.167,7.4],[1981.25,7.2],[1981.333,7.5],[1981.417,7.5],[1981.5,7.2],[1981.583,7.4],[1981.667,7.6],[1981.75,7.9],[1981.833,8.3],[1981.917,8.5],[1982,8.6],[1982.083,8.9],[1982.167,9],[1982.25,9.3],[1982.333,9.4],[1982.417,9.6],[1982.5,9.8],[1982.583,9.8],[1982.667,10.1],[1982.75,10.4],[1982.833,10.8],[1982.917,10.8],[1983,10.4]]; // UNRATE 1979-07..1983-01
  const FF2 = [[2008.5,2.01],[2008.583,2],[2008.667,1.81],[2008.75,0.97],[2008.833,0.39],[2008.917,0.16],[2009,0.15],[2009.083,0.22],[2009.167,0.18],[2009.25,0.15],[2009.333,0.18],[2009.417,0.21],[2009.5,0.16],[2009.583,0.16],[2009.667,0.15],[2009.75,0.12],[2009.833,0.12],[2009.917,0.12],[2010,0.11],[2010.083,0.13],[2010.167,0.16],[2010.25,0.2],[2010.333,0.2],[2010.417,0.18],[2010.5,0.18],[2010.583,0.19],[2010.667,0.19],[2010.75,0.19],[2010.833,0.19],[2010.917,0.18]]; // FEDFUNDS 2008-07..2010-12
  const UN2 = [[2008.5,5.8],[2008.583,6.1],[2008.667,6.1],[2008.75,6.5],[2008.833,6.8],[2008.917,7.3],[2009,7.8],[2009.083,8.3],[2009.167,8.7],[2009.25,9],[2009.333,9.4],[2009.417,9.5],[2009.5,9.5],[2009.583,9.6],[2009.667,9.8],[2009.75,10],[2009.833,9.9],[2009.917,9.9],[2010,9.8],[2010.083,9.8],[2010.167,9.9],[2010.25,9.9],[2010.333,9.6],[2010.417,9.4],[2010.5,9.4],[2010.583,9.5],[2010.667,9.5],[2010.75,9.4],[2010.833,9.8],[2010.917,9.3]]; // UNRATE 2008-07..2010-12
  /* ---------- small UI helpers (custom blocks) ---------- */
  const CODE_RE = /(?<![\d.])(0[1-7]\.[1-9])(?!\d)/;
  const knownLesson = id => id !== '02.3' && (window.ATLAS_CURRICULUM || []).some(c => c.id === id);
  function codeBtn(code, parent, h) {
    const t = ((window.ATLAS_CURRICULUM || []).find(c => c.id === code) || {}).title;
    const b = h('button', 'link', code, parent); b.type = 'button'; b.title = t ? '打开 ' + code + ' ' + t : '打开 ' + code;
    b.style.cssText = 'padding:0 7px;margin:0 2px;font-size:inherit;border-radius:5px';
    b.onclick = () => { location.hash = '#/' + code; };
    return b;
  }
  function linkified(parent, text, h) { // lesson codes like 03.4 become buttons that open that lesson
    String(text).split(new RegExp(CODE_RE.source, 'g')).forEach((part, i) => {
      if (!part) return;
      if (i % 2 === 1 && knownLesson(part)) codeBtn(part, parent, h); else h('span', null, part, parent);
    });
  }
  function ltable(title, head, rows, note) { // table whose cells turn lesson codes into links
    return { type: 'custom', render(w, c) {
      const h = c.h; if (title) h('h4', null, title, w);
      const wrap = h('div', 'tablewrap', null, w), t = h('table', 'data', null, wrap);
      const hr = h('tr', null, null, h('thead', null, null, t)); head.forEach(x => h('th', null, x, hr));
      const tb = h('tbody', null, null, t);
      rows.forEach(r => { const tr = h('tr', null, null, tb); r.forEach(cell => { const td = h('td', null, null, tr); linkified(td, cell, h); }); });
      if (note) { const p = h('p', 'muted small', null, w); linkified(p, note, h); }
    } };
  }
  function chainBlock(title, steps, note) { // short causal chain drawn as pills
    return { type: 'custom', render(w, c) {
      const h = c.h, box = h('div', 'callout note', null, w);
      h('b', null, title, box);
      const row = h('div', null, null, box); row.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:6px 4px;margin:8px 0';
      steps.forEach((st, i) => {
        if (i) { const a = h('span', null, '→', row); a.style.cssText = 'color:var(--teal);font-weight:700'; }
        const p = h('span', null, st, row); p.style.cssText = 'background:#121923;border:1px solid var(--border);border-radius:99px;padding:2px 12px;font-size:14.5px;line-height:1.6';
      });
      if (note) { const p = h('p', null, null, box); linkified(p, note, h); }
    } };
  }
  function compBlock() { // stacked C/I/G bars for the policy mix (classic LM version, numbers computed by this page's model)
    return { type: 'custom', render(w, c) {
      const { h, s } = c, fig = h('figure', 'fig', null, w);
      h('h3', null, '政策组合的构成：同一个 Y，不同的 C / I / G', fig);
      h('p', 'question', '要回答的问题：财政与货币政策反向搭配时，Y 几乎不变，但 C、I、G 各自怎么变？i 去了哪里？', fig);
      const main = h('div', null, null, fig), pre = h('div', 'layers', null, main);
      const vals = c.buildControls(main, [
        { id: 'dG', label: '政府购买变动 ΔG', min: -100, max: 100, step: 10, value: 0, digits: 0 },
        { id: 'dM', label: '实际货币余额变动 Δ(M/P)', min: -100, max: 100, step: 20, value: 0, digits: 0 }
      ], () => draw());
      const setTo = (g, m) => { const ins = main.querySelectorAll('input[type=range]'); ins[0].value = g; ins[1].value = m; ins[0].dispatchEvent(new Event('input')); ins[1].dispatchEvent(new Event('input')); };
      [['B4：财政紧缩 + 货币宽松', -60, 60], ['反向：财政扩张 + 货币紧缩', 60, -60], ['只做财政扩张', 60, 0]].forEach(([t, g, m]) => { const b = h('button', null, t, pre); b.type = 'button'; b.onclick = () => setTo(g, m); });
      const ro = c.readouts(main), wrap = h('div', 'svgwrap', null, main);
      const svg = s('svg', { viewBox: '0 0 640 350', role: 'img', 'aria-label': '基准与新均衡的 C、I、G 堆叠柱' }, wrap);
      svg.style.cssText = 'display:block;width:100%;height:auto' + (window.matchMedia && window.matchMedia('(max-width:760px)').matches ? ';min-width:560px' : '');
      h('p', 'swipe', '← 图较宽，可左右滑动 →', main);
      const msg = h('p', 'msg', null, main), note = h('p', 'muted', '点击任一柱段，查看这一项由什么决定、这次为什么变化。', main);
      const EXPL = { C: 'C = c0 + c1(Y − T)：消费只随 Y 与 T 变化，本图 T 不变，所以 C 的变化 = 0.6 × ΔY。', I: 'I = b0 + b1·Y − b2·i：Y 上升使 I 增加（0.1×ΔY），i 上升使 I 减少（20×Δi）；B4 里 Y 不变，i 从 4.286 降到 1.286，所以 I 增加 20×3=60。', G: 'G 是外生政策变量，直接等于基准 300 加上 ΔG。' };
      h('p', 'caption', '经典版 LM（M/P=840 为基准），封闭经济，示意参数；Y 与各分项取自本页模型的联立解。全部是比较静态，不含调整时间。', fig);
      const T = (x, y, str, size, anchor, fill) => { const t = s('text', { x, y, 'font-size': size, 'text-anchor': anchor || 'middle', fill: fill || '#e3e9f1' }, svg); t.textContent = str; return t; };
      function draw() {
        svg.replaceChildren();
        const p0 = model({}), p = model({ dG: vals.dG, MP: K.MP + vals.dM }), e0 = eqClassic(p0), e = eqClassic(p), q0 = comps(p0, e0), q = comps(p, e);
        const base = 300, sc = 250 / 2700, Y = v => base - v * sc;
        [0, 1000, 2000].forEach(v => { s('line', { x1: 80, x2: 620, y1: Y(v), y2: Y(v), stroke: '#263243' }, svg); T(72, Y(v) + 5, String(v), 16, 'end', '#9fb0c3'); });
        const cols = [['C 消费', 'var(--c0)', 'C'], ['I 投资', 'var(--c1)', 'I'], ['G 政府购买', 'var(--c2)', 'G']];
        [[q0, 110, '基准'], [q, 300, '当前设置']].forEach(([qq, x0, name]) => {
          let acc = 0;
          cols.forEach(([nm, col, k]) => { const v = qq[k], y1 = Y(acc + v), hh = v * sc; const rc = s('rect', { x: x0, y: y1, width: 130, height: hh, fill: col, stroke: '#0f141b' }, svg); rc.style.cursor = 'pointer'; rc.addEventListener('click', () => { note.textContent = nm + '（' + name + '，' + f1(v, 1) + '）：' + EXPL[k]; }); T(x0 + 65, y1 + hh / 2 + 6, `${k} ${f1(v, 1)}`, 17, 'middle', '#0f141b'); acc += v; });
          T(x0 + 65, base + 26, name + ' Y=' + f1(acc, 1), 17);
        });
        [['C', q.C - q0.C], ['I', q.I - q0.I], ['G', q.G - q0.G], ['Y', e.Y - e0.Y]].forEach(([k, d], i) => T(450, 70 + i * 26, `Δ${k} = ${sgn(d, 1)}`, 18, 'start', k === 'Y' ? '#e8b96b' : '#e3e9f1'));
        T(450, 70 + 4 * 26 + 6, `i：${f1(e0.i, 2)} → ${f1(e.i, 2)}`, 18, 'start', '#7fb6ee');
        ro([{ label: 'Y*', value: e.Y, digits: 2 }, { label: 'i*', value: e.i, digits: 3, unit: '%' }, { label: 'ΔY', value: e.Y - e0.Y, digits: 2 }, { label: 'ΔC', value: q.C - q0.C, digits: 2 }, { label: 'ΔI', value: q.I - q0.I, digits: 2 }, { label: 'ΔG', value: q.G - q0.G, digits: 0 }]);
        msg.textContent = e.zlb ? '触及零下限：i 被截在 0，经典 LM 的水平段上货币量不再起作用。'
          : (vals.dG === -60 && vals.dM === 60 ? 'B4：Y 不变（2314.29）；G 减 60，I 增 60（605.71），C 不变，i 从 4.286 降到 1.286。'
          : (vals.dG === 60 && vals.dM === -60 ? '反向组合：Y 仍是 2314.29；G 增 60，I 减到 485.71（−60），i 升到 7.29，C 不变。同样的 Y，构成与利率完全不同。'
          : '试试两个预设：同一个 Y，I 与 G 一增一减。'));
      }
      draw();
    } };
  }
  const causalState = { ver: 0 }; // LM version used by the section-8 causal diagram (set by the toggle above it)
  function causalToggle() {
    return { type: 'custom', render(w, c) {
      const h = c.h, bar = h('div', 'layers', null, w);
      const lab = h('span', 'muted', 'LM 版本：', bar); lab.style.alignSelf = 'center';
      const bs = [['政策利率版（i 由央行钉住）', 0], ['经典版（M 固定，LM 向上）', 1]].map(([t, v]) => {
        const b = h('button', v === causalState.ver ? 'active' : null, t, bar); b.type = 'button';
        b.onclick = () => {
          causalState.ver = v; bs.forEach((x, j) => x.classList.toggle('active', j === v));
          const fig = w.nextElementSibling, inp = fig && fig.querySelector('input[type=range]');
          if (inp) inp.dispatchEvent(new Event('input'));
        };
        return b;
      });
    } };
  }

  Atlas.register({
    gloss: {
    "R1": ["Relationship R1 (lesson 02.3)","关系 R1","本课关系总表 R1：Y → I"],
    "R2": ["Relationship R2 (lesson 02.3)","关系 R2","本课关系总表 R2：i → I"],
    "R3": ["Relationship R3 (lesson 02.3)","关系 R3","本课关系总表 R3：Y → C"],
    "R4": ["Relationship R4 (lesson 02.3)","关系 R4","本课关系总表 R4：T → C → Y"],
    "R5": ["Relationship R5 (lesson 02.3)","关系 R5","本课关系总表 R5：G → Y"],
    "R6": ["Relationship R6 (lesson 02.3)","关系 R6","本课关系总表 R6：C, I, G → Y"],
    "R7": ["Relationship R7 (lesson 02.3)","关系 R7","本课关系总表 R7：Y → i（经典 LM）"],
    "R8": ["Relationship R8 (lesson 02.3)","关系 R8","本课关系总表 R8：M/P → i"],
    "R9": ["Relationship R9 (lesson 02.3)","关系 R9","本课关系总表 R9：i → Y（经 I）"],
    "R10": ["Relationship R10 (lesson 02.3)","关系 R10","本课关系总表 R10：i_央行 → i"],
    "R11": ["Relationship R11 (lesson 02.3)","关系 R11","本课关系总表 R11：Y↑ → i↑"],
    "R12": ["Relationship R12 (lesson 02.3)","关系 R12","本课关系总表 R12：G↑ → i↑ → I↓（挤出）"],
    "R13": ["Relationship R13 (lesson 02.3)","关系 R13","本课关系总表 R13：Y → Y（乘数反馈）"],
    "R14": ["Relationship R14 (lesson 02.3)","关系 R14","本课关系总表 R14：低 Y → 价格下行 → M/P↑ → i↓ → Y↑"],
    "R15": ["Relationship R15 (lesson 02.3)","关系 R15","本课关系总表 R15：i = 0 → LM 变水平"],
    "E1": ["Equation E1 (lesson 02.3)","方程 E1","本课方程 E1：消费函数"],
    "E2": ["Equation E2 (lesson 02.3)","方程 E2","本课方程 E2：投资函数"],
    "E3": ["Equation E3 (lesson 02.3)","方程 E3","本课方程 E3：由商品市场均衡推出 IS"],
    "E4": ["Equation E4 (lesson 02.3)","方程 E4","本课方程 E4：经典版 LM（货币需求 + 市场出清）"],
    "E5": ["Equation E5 (lesson 02.3)","方程 E5","本课方程 E5：政策利率版 LM"],
    "E6": ["Equation E6 (lesson 02.3)","方程 E6","本课方程 E6：联立 IS 与 LM：例 B1 的解与挤出公式"],
    "E7": ["Equation E7 (lesson 02.3)","方程 E7","本课方程 E7：零下限下的 LM"],
    "E8": ["Equation E8 (lesson 02.3)","方程 E8","本课方程 E8：调整动态（示意，非 IS-LM 本身）"],
    "M1": ["Mechanism M1 (lesson 02.3)","机制 M1","本课机制 M1：财政扩张（政策利率版）"],
    "M2": ["Mechanism M2 (lesson 02.3)","机制 M2","本课机制 M2：财政扩张（经典版，有利率挤出）"],
    "M3": ["Mechanism M3 (lesson 02.3)","机制 M3","本课机制 M3：货币扩张（政策利率版）"],
    "M4": ["Mechanism M4 (lesson 02.3)","机制 M4","本课机制 M4：货币扩张（经典版）"],
    "M5": ["Mechanism M5 (lesson 02.3)","机制 M5","本课机制 M5：紧缩（M1–M4 的反向）"],
    "M6": ["Mechanism M6 (lesson 02.3)","机制 M6","本课机制 M6：政策组合"],
    "M7": ["Mechanism M7 (lesson 02.3)","机制 M7","本课机制 M7：零下限"],
    "M8": ["Mechanism M8 (lesson 02.3)","机制 M8","本课机制 M8：IS-LM 之外的价格调整自动机制（预览，03.4）"],
    "M9": ["Mechanism M9 (lesson 02.3)","机制 M9","本课机制 M9：双向反馈汇总"],
    "A1": ["Worked example A1","算例 A1","本课算例 A 组（政策利率版）的基准情形，ī = 4"],
    "A3": ["Worked example A3","算例 A3","算例 A 组：财政扩张"],
    "A4": ["Worked example A4","算例 A4","算例 A 组：减税"],
    "A5": ["Worked example A5","算例 A5","算例 A 组：货币扩张"],
    "A6": ["Worked example A6","算例 A6","算例 A 组：紧缩"],
    "B1": ["Worked example B1","算例 B1","本课算例 B 组（经典版 LM）的基准情形"],
    "B2": ["Worked example B2","算例 B2","算例 B 组：财政扩张"],
    "B3": ["Worked example B3","算例 B3","算例 B 组：货币扩张"],
    "B4": ["Worked example B4","算例 B4","算例 B 组：政策组合（财政紧缩 + 货币宽松）"],
    "B5": ["Worked example B5","算例 B5","算例 B 组：反向组合（财政扩张 + 货币紧缩）"],
    "Y0": ["Reference output Y0","参照产出（本课记号 Y0）","政策利率规则 i = max(0, ī + φ(Y−Y0)/100) 中的参照产出，示意值 2333.3"]
    },
    id: '02.3',
    summary: 'IS-LM 把“商品市场均衡”和“货币市场（或央行利率规则）”叠在同一张 (Y, i) 图上：IS 说利率如何通过投资影响产出，LM 说产出如何反过来影响利率。本课所有数字都是示意参数，用来看清方向、大小和边界，而不是预测。',
    objectives: [
      '写出 I = I(Y, i) 并解释符号；由 Y = C + I + G 推导 IS，说出斜率与平移因素',
      '区分 LM 的两个版本（央行设定 i 的水平线 / 货币量固定的向上曲线）及其关系',
      '求解 (Y*, i*)，做财政、货币、政策组合的比较静态，并算出挤出的大小',
      '解释零下限 (ZLB) 与流动性陷阱对 IS-LM 的改变，以及哪些结论因此失效',
      '说出 IS-LM 省略了什么，并把 1980-82、2008-09 的带日期数据对应到模型，同时知道对应的局限'
    ],
    prerequisites: ['02.1', '02.2'],
    blanchard: 'Blanchard《Macroeconomics》(8e) 讲授的 IS-LM 主题范围（本课按主题组织，未逐页对照教材原文；章节号与具体措辞未验证，故不标注）',
    sections: [
      /* ===================== 1 overview ===================== */
      { id: 'overview', title: '全景：两个市场、一个均衡、几条边界', lead: '先看整张地图：财政和货币政策分别移动 IS 和 LM，两条线的交点给出 (Y*, i*)；零下限和 IS-LM 之外的力量决定这张图什么时候不再适用。',
        blocks: [
          { type: 'text', paragraphs: ['**一句话**：IS 是“给定利率，商品市场要求多少产出”；LM 是“给定产出，货币市场（或央行规则）要求多少利率”。两条线都是**均衡条件的轨迹**，不是需求曲线或供给曲线，也不是因果路径。', '点击方框跳到对应小节；点击每个方框和箭头看它自己的说明。本课价格固定、预期通胀为 0，所以 i 同时是实际利率。'] },
          { type: 'diagram', title: '本课系统总图', question: '财政政策、货币政策、投资和零下限分别通过哪条线进入均衡？哪些东西在图之外？',
            w: 760, h: 440, fontSize: 15,
            nodes: [
              { id: 'fisc', x: 110, y: 70, w: 160, label: '财政政策 G、T', sub: '移动 IS', kind: 'policy', goto: 'is', info: { what: '政府购买 G 与净税 T，本课视为外生政策变量。', how: '改变自发支出 A，使 IS 平移。', formula: 'ΔA = ΔG − c1·ΔT', example: '示意参数下 ΔG=+60 使 IS 在固定 i 上右移 200。', counter: 'T 的作用小于等量 G：只有 c1 比例先变成消费。' } },
              { id: 'inv', x: 110, y: 200, w: 160, label: '投资 I(Y, i)', sub: '决定 IS 形状', kind: 'var', goto: 'invest', info: { what: '企业与住宅投资，随产出增加、随利率减少。', how: '销售上升需要更多资本（加速器），利率上升抬高融资成本。', formula: 'I = b0 + b1·Y − b2·i', sign: '对 Y 为 +，对 i 为 −', assumption: '线性示意；I ≥ 0；b1 在 0 到 1 之间。', counter: '企业对利率不敏感或信贷配给时，b2 的作用很弱。' } },
              { id: 'mon', x: 110, y: 340, w: 160, label: '货币政策 ī 或 M/P', sub: '设定 LM', kind: 'policy', goto: 'lm', info: { what: '央行要么直接设定政策利率 ī，要么固定名义货币量 M。', how: '前者使 LM 为水平线，后者使 LM 向上倾斜。', formula: 'i = ī  或  M/P = Y·L(i)', assumption: '本课假定央行能控制短端利率，具体操作留给 02.2。', counter: '长端利率与信贷利率不一定跟随政策利率（02.4）。' } },
              { id: 'is', x: 380, y: 135, w: 150, label: 'IS 曲线', sub: '商品市场均衡', kind: 'market', goto: 'is', info: { what: '使 Y = C + I + G 成立的 (Y, i) 组合，在 (Y, i) 平面向下倾斜。', how: 'i 越高，投资越少，均衡产出越低。', formula: 'Y = α(A − b2·i)', sign: '斜率 −(1−c1−b1)/b2 < 0', assumption: '封闭经济、价格固定、产能闲置、0 < c1+b1 < 1。', pitfall: 'IS 不是“需求曲线”，曲线外的点是商品市场不均衡点。' } },
              { id: 'lm', x: 380, y: 340, w: 150, label: 'LM 曲线', sub: '货币市场 / 央行规则', kind: 'market', goto: 'lm', info: { what: '使货币市场均衡、或使央行规则成立的 (Y, i) 组合。', how: '经典版向上倾斜：产出越高，货币需求越大，需要更高的 i 才能让需求回到固定供给。政策利率版是水平线。', formula: 'M/P = Y·L(i)  或  i = ī', sign: '经典版斜率 d1/d2 > 0', counter: '到零下限变成水平段。' } },
              { id: 'zlb', x: 380, y: 410, w: 150, label: '零下限 i ≥ 0', sub: 'LM 的底', kind: 'shock', goto: 'zlb', info: { what: '持有现金的利率为 0，常规政策利率难以显著低于 0。', how: '把 LM 在 i=0 处变成水平段：再增加货币量也压不低 i。', formula: 'i = max(ī, 0)', assumption: '示意：不讨论负利率能走多远。', counter: '这只让常规降息失效，不等于所有货币政策失效。' } },
              { id: 'eq', x: 640, y: 235, w: 150, label: '均衡 (Y*, i*)', sub: 'IS 与 LM 的交点', kind: 'outcome', goto: 'eq', info: { what: '两个市场同时均衡的产出与利率。', how: '解 IS 与 LM 联立方程；再做比较静态。', formula: '政策利率版：i* = ī，Y* = α(A − b2·ī)', assumption: '比较静态：不描述从一个均衡走到另一个均衡的时间路径（见动态小节）。', pitfall: '“均衡”不等于现实就在这里，也不代表这是好结果。' } },
              { id: 'dyn', x: 640, y: 70, w: 150, label: '调整动态', sub: '商品市场需数期', kind: 'var', goto: 'dyn', info: { what: 'IS 平移后，产出按每期缩小缺口的比例逐步逼近新均衡。', formula: 'Y_t − Y* = (c1+b1)^t (Y_0 − Y*)', horizon: '数个季度', assumption: 'i 固定，0 < c1+b1 < 1。', counter: '这是 IS-LM 之外的补充，速度不是实证估计。' } },
              { id: 'out', x: 640, y: 390, w: 150, label: 'IS-LM 之外', sub: '价格·预期·摩擦·开放', kind: 'shock', goto: 'limits', info: { what: '价格调整、预期、风险溢价与银行、汇率与资本流动、财政可持续性。', how: '它们要么改变 IS/LM 的位置，要么改变“价格固定”的前提。', example: '风险溢价上升会令 IS 左移（02.4）；价格调整见 03.4。', counter: '把这些都放进一张二维图是不可能的，所以要知道图在哪里停止。' } }
            ],
            edges: [
              { id: 'f_is', from: 'fisc', to: 'is', kind: 'policy', label: '移动 IS', info: { what: 'G↑ 或 T↓ 使自发支出 A 上升，IS 右移。', sign: '正向：右移 αΔG；ΔT 为 −α·c1·ΔT。', horizon: '支出渠道约一至数个季度。', assumption: '非李嘉图、产能闲置。', counter: '若家庭预期未来加税，T 的效应可能接近零。' } },
              { id: 'i_is', from: 'inv', to: 'is', kind: 'causal', label: '决定斜率', info: { what: '投资对 i 的反应 b2 决定 IS 多陡，对 Y 的反应 b1 影响乘数。', sign: 'b2 越小 IS 越陡；c1+b1 越大 IS 越平。', example: 'b2=20 时 IS 为 i = 39 − 0.015·Y。', counter: 'b2=0 时 IS 垂直，货币政策无效。' } },
              { id: 'm_lm', from: 'mon', to: 'lm', kind: 'policy', label: '设定 LM', info: { what: '央行的反应函数决定 LM 形状：固定 M 为向上，钉住 i 为水平。', how: '经典版 M/P↑ 使 LM 下移；政策利率版 ī↓ 使水平线下移。', sign: '宽松使 LM 下移。', counter: '泰勒型规则（部分顺应）：φ 较小时介于水平线与经典 LM 之间；φ 本身可以任意大，也可以比经典 LM 更陡。' } },
              { id: 'z_lm', from: 'zlb', to: 'lm', kind: 'policy', label: '给 LM 设底', dx: 58, info: { what: '（此边画成“政策传导”样式只是为了连线，含义是约束。）无论央行想把 i 降到多低，LM 不会低于 i=0。', sign: '约束，不是因果推动。', assumption: '现金利率为 0。', counter: '下限不一定恰好是 0：欧洲央行 2019-09-12 的新闻稿宣布把存款便利利率下调 10 个基点至 −0.50%（来源见页尾）。负利率能走多远本课不展开。' } },
              { id: 'is_eq', from: 'is', to: 'eq', kind: 'causal', label: '', labelAt: 0.5, info: { what: '（此边画成“行为因果”样式只是为了连线，含义是均衡约束。）IS 给出商品市场对 (Y, i) 的约束。', how: '均衡点必须同时落在 IS 上。', sign: '约束关系（均衡条件），不是“IS 推动均衡”的因果。', pitfall: 'IS 上的点只是商品市场均衡，不是“政策传导路径”。' } },
              { id: 'lm_eq', from: 'lm', to: 'eq', kind: 'causal', label: '', info: { what: '（此边画成“行为因果”样式只是为了连线，含义是均衡约束。）LM 给出货币市场或央行规则对 (Y, i) 的约束。', how: '均衡点必须同时落在 LM 上。', sign: '约束关系（均衡条件），不是“LM 推动均衡”的因果。', counter: '政策利率版下均衡的 i 直接等于 ī，不需要“求交点”也能读出。' } },
              { id: 'eq_inv', from: 'eq', to: 'inv', kind: 'feedback', label: 'Y、i 回到 I', bend: 28, info: { what: '均衡的 Y 和 i 反过来决定投资，I 再进入 IS。', sign: 'Y↑ 使 I↑（挤入）；i↑ 使 I↓（挤出）。', horizon: '同一均衡内同时决定。', counter: '两股力量方向相反，净效应取决于 b1、b2 与 LM 形状。' } },
              { id: 'eq_dyn', from: 'eq', to: 'dyn', kind: 'causal', label: '到达路径', info: { what: '均衡点是调整路径的终点；路径本身由乘数反馈决定。', horizon: '数期。', counter: '现实中价格和预期会同时调整，路径更复杂。' } },
              { id: 'out_eq', from: 'out', to: 'eq', kind: 'feedback', label: '改变前提', info: { what: 'IS-LM 之外的力量可令 IS 或 LM 移位，或使“价格固定”失效。', horizon: '数年（价格调整）；金融冲击可很快。', example: '低产出压低通胀，使 M/P 上升，LM 下移（03.4）。', counter: '这是预览，不属于本课推导。' } }
            ], caption: '图例说明：“IS→均衡”“LM→均衡”“零下限→LM”三条边沿用“行为因果”或“政策传导”的线型，只是为了连线，含义是均衡约束，不是因果推动（引擎没有单独的“约束”线型）。边上的时间尺度（一至数个季度、数年）均为示意，不是实证估计。' },
          ltable('本课明确推迟的内容（点击课程编号打开）', ['内容', '推迟到', '原因'], [
            ['乘数的分步推导、消费函数细节', '02.1（前置）', '本课直接使用乘数'],
            ['货币需求微观基础、准备金、利率走廊', '02.2（前置）', '本课只假定央行能设定 i'],
            ['风险溢价 x、信用利差、银行与信贷渠道', '02.4', '需要金融摩擦'],
            ['金融危机、去杠杆', '02.5', '同上'],
            ['价格调整、菲利普斯曲线、产出缺口收敛', '03.2、03.4', '本课价格固定（概览见第 8 节）'],
            ['预期（期限结构、前瞻指引、预期通胀）', '05.1、05.4、03.3', '本课预期通胀为 0'],
            ['开放经济（汇率、净出口）', '06.4', '本课为封闭经济'],
            ['政府债务动态、李嘉图等价', '07.2', '本课 T 外生'],
            ['QE、负利率等非常规政策细节', '07.3', '本课只指出零下限的存在与含义']
          ], '最重要的一个延伸是 02.4：把风险溢价 x 放进 IS（用 i + x 代替 i），解释为什么政策利率下降不一定带来信贷利率下降。'),
          { type: 'table', title: '概念清单：四种东西不要混', head: ['概念', '英文', '定义', '类型 · 性质'], rows: [
            ['产出/收入 Y', 'output / income', '实际 GDP；本课等于实际收入', '流量 · 核算'],
            ['可支配收入', 'disposable income', 'Y − T（忽略转移）', '流量 · 恒等'],
            ['消费 C', 'consumption', 'C = c0 + c1(Y−T)，0<c1<1', '流量 · 行为'],
            ['投资 I', 'investment', 'I = I(Y, i)，对 Y 增、对 i 减', '流量 · 行为'],
            ['政府购买 G、税收 T', 'government spending, taxes', '外生政策变量，G 不含转移', '流量 · 外生'],
            ['名义利率 i', 'nominal interest rate', '一期债券名义利率（%/年）；本课令预期通胀为 0，故 i=r', '比率 · 简化'],
            ['实际利率 r', 'real interest rate', 'r = i − π^e（近似）', '比率 · 定义'],
            ['价格水平 P', 'price level', '本课固定', '价格指数 · 假设'],
            ['货币量 M、实际余额 M/P', 'money, real balances', '央行供给的名义货币；除以价格得实际余额', '存量 · 政策'],
            ['货币需求', 'money demand', 'M^d = P·Y·L(i)，L′(i)<0', '存量 · 行为'],
            ['债券价格', 'bond price', '一年期零息债 P_B = 面值/(1+i)', '价格 · 定义恒等'],
            ['IS / LM 关系', 'IS / LM relation', '商品市场 / 货币市场（或央行规则）的均衡轨迹', '— · 均衡条件'],
            ['挤出', 'crowding out', '财政扩张推高 i，降低私人投资', '— · 机制'],
            ['零下限、流动性陷阱', 'ZLB, liquidity trap', '名义利率下限；货币与债券近乎完全替代，M 增加不再压低 i', '— · 约束 / 状态'],
            ['政策组合', 'policy mix', '财政与货币政策的搭配', '— · —']
          ], note: '恒等式（Y = C+I+G、债券价格公式、r 的定义）永远成立；行为假设（C、I、L 函数）可被证伪；均衡条件（Y=Z、M^s=M^d）依赖模型；证据见“现实案例”。ex ante（计划）与 ex post（实现）：IS 用的是“计划支出 = 产出”。' }
        ] },

      /* ===================== 2 investment ===================== */
      { id: 'invest', title: '投资为什么依赖产出和利率', lead: 'IS-LM 比简单乘数模型多出的关键一步：投资不再是外生常数，而是 I = I(Y, i)。',
        blocks: [
          { type: 'text', paragraphs: ['下图固定产出 Y，画投资随利率下降的线；拖动 Y 看整条线上移（加速器），拖动 b2 看线变平或变陡（利率敏感度）。'] },
          { type: 'chart', title: '投资函数：I 随 i 下降、随 Y 上升', question: '同样的利率变化，在 b2 大和 b2 小的经济里，投资各变化多少？Y 变化如何移动整条线？',
            w: 720, h: 380,
            x: { min: 0, max: 12, label: '利率 i（百分点）', digits: 0, ticks: 6 }, y: { min: 0, max: 1000, label: '投资 I（示意单位）', digits: 0, ticks: 6 },
            controls: [{ id: 'Y', label: '产出 Y', min: 1800, max: 2800, step: 1, value: 2333, digits: 0 }, { id: 'b2', label: '利率敏感度 b2', min: 5, max: 40, step: 1, value: 20, digits: 0 }],
            compute: v => {
              const Y = v.Y, I = i => K.b0 + K.b1 * Y - v.b2 * i, I0 = i => K.b0 + K.b1 * 2333.33 - K.b2 * i;
              return {
                series: [
                  { id: 'cur', label: `I = 400 + 0.1·Y − ${v.b2}·i`, pts: [[0, I(0)], [12, I(12)]], labelAt: 'start', labelDy: -10, info: { what: '当前 Y 与 b2 下的投资函数，纵轴为投资。', formula: 'I = b0 + b1·Y − b2·i', sign: '对 i：−b2；对 Y：+b1', how: '线的位置由 b0 + b1·Y 决定，斜率由 b2 决定。', assumption: '线性近似；I ≥ 0；示意参数。', counter: '信贷配给时，投资主要取决于能否借到钱而不是利率。' } },
                  { id: 'ref', label: '基准 (Y=2333, b2=20)', pts: [[0, I0(0)], [12, I0(12)]], dashed: true, color: GHOST, labelAt: 'end', labelDy: 18, info: { what: '示意基准投资函数，用来对照移动。', formula: 'I = 400 + 233.3 − 20·i', example: 'i=4 时 I = 553.3，与例 A 的核对一致。', pitfall: '虚线只是参照，不是另一个经济体。' } }
                ],
                marks: [{ id: 'at4', label: `i=4 时 I=${f1(I(4))}`, x: 4, y: I(4), dy: -12, info: { what: '在 i=4% 这一点读出的投资。', formula: `400 + 0.1×${f1(Y, 0)} − ${v.b2}×4`, example: '比较两条线在 i=4 的纵坐标差，就是 Y 变化带来的 b1·ΔY。', counter: '这是静态读数，不含 I 对未来 Y 的反馈。' } }],
                readouts: [{ label: '每升 1 个百分点 i，I 变化', value: -v.b2, unit: '', digits: 0 }, { label: '每增 100 单位 Y，I 变化', value: K.b1 * 100, digits: 0 }, { label: 'i=4 时 I', value: I(4), digits: 1 }]
              };
            }, caption: '示意参数：b0=400、b1=0.1。b2 的真实大小在不同经济和不同期限差别很大，本课不给经验值。' },
          { type: 'equation', kind: 'behavior', title: 'E1 消费函数', lines: ['C = c0 + c1·(Y − T)'], symbols: [{ sym: 'c0', meaning: '自发消费', unit: '同 Y' }, { sym: 'c1', meaning: '边际消费倾向，0 < c1 < 1', unit: '无' }, { sym: 'Y − T', meaning: '可支配收入（恒等）', unit: '同 Y' }], note: '有效域：Y−T 附近的小范围线性近似。暂时性收入变化的 c1 可能更小（05.3）。' },
          { type: 'equation', kind: 'behavior', title: 'E2 投资函数', lines: ['一般式：I = I(Y, i)，∂I/∂Y > 0，∂I/∂i < 0', '线性示例：I = b0 + b1·Y − b2·i'], symbols: [{ sym: 'b0', meaning: '自发投资（信心、风险溢价下降使它上升）', unit: '同 Y' }, { sym: 'b1', meaning: '对产出的反应，0 < b1 < 1', unit: '无' }, { sym: 'b2', meaning: '对利率的反应，b2 > 0', unit: '每百分点' }], note: '域：I ≥ 0，即 b0 + b1·Y − b2·i ≥ 0。理由是行为叙述：(a) 销售上升需要更多资本（加速器）；(b) 利率上升抬高融资成本、降低项目净现值。' },
          { type: 'callout', tone: 'pitfall', title: '常见误解：投资取决于“名义”还是“实际”利率？', paragraphs: ['投资应取决于**实际**利率 r = i − π^e。IS-LM 把预期通胀设为 0，所以 i = r。这是简化，不是事实；一旦预期通胀非零，进入 I 的是 r，而政策工具是 i（见 03.3、05.4）。'] },
          { type: 'callout', tone: 'counter', title: '反例与边界', paragraphs: ['产能严重过剩时 b1 的作用弱；企业对利率不敏感或银行配给信贷时 b2 很小。b2 → 0 的极端情形下 IS 垂直，货币政策无法通过 i 影响产出（见 IS 小节）。'] }
        ] },

      /* ===================== 3 IS ===================== */
      { id: 'is', title: 'IS 曲线：商品市场均衡', lead: '令产出等于总需求，把 I(Y, i) 代入，就得到一条“利率越高、均衡产出越低”的曲线。',
        blocks: [
          chainBlock('IS 为什么向下倾斜（沿曲线比较两个均衡，不是时间顺序）', ['利率 i↑', '投资 I↓（−b2）', '总需求 Z↓', '产出 Y↓（再 ×α）'], '反过来：i↓ → I↑ → Z↑ → Y↑。b2 越小，同样的 Δi 带来的 ΔI 越小，所以 IS 越陡；乘数 α 越大，IS 越平。'),
          { type: 'chart', title: '可拖动的 IS 曲线', question: '哪些变量使 IS 平移，哪些变量改变斜率？IS 外的点说明什么？',
            w: 760, h: 440,
            x: { min: 1500, max: 3300, label: '产出 Y', digits: 0, ticks: 7 }, y: { min: 0, max: 14, label: '利率 i（%）', digits: 0, ticks: 7 },
            controls: [
              { id: 'dG', label: '政府购买变动 ΔG', min: -60, max: 60, step: 10, value: 0, digits: 0 },
              { id: 'dT', label: '税收变动 ΔT', min: -60, max: 60, step: 10, value: 0, digits: 0 },
              { id: 'db0', label: '投资信心变动 Δb0', min: -100, max: 100, step: 20, value: 0, digits: 0 },
              { id: 'b2', label: '利率敏感度 b2', min: 10, max: 40, step: 2, value: 20, digits: 0 },
              { id: 'b1', label: '对产出反应 b1', min: 0.05, max: 0.15, step: 0.05, value: 0.1, digits: 2 }
            ],
            compute: v => {
              const p = model({ dG: v.dG, dT: v.dT, db0: v.db0, b2: v.b2, b1: v.b1 }), p0 = model({});
              const line = q => isLine(q, 1500, 3300, 0, 14);
              const Yr = 2333.33, Yl = 1800, Zat = (Y, i) => p.c0 + p.c1 * (Y - p.T - p.dT) + p.b0 + p.db0 + p.b1 * Y - p.b2 * i + p.G + p.dG, Zhi = Zat(Yr, 8), Zlo = Zat(Yl, 2);
              // side of the current IS is derived from the sign of Z - Y (never hard-coded)
              const cmp = (Zv, Yv) => (Math.abs(Zv - Yv) < 0.5 ? '≈' : Zv > Yv ? '>' : '<');
              const loc = (Zv, Yv) => (Math.abs(Zv - Yv) < 0.5 ? '几乎在 IS 上' : Zv > Yv ? '在 IS 下方' : '在 IS 上方');
              const dyn = (Zv, Yv) => (Math.abs(Zv - Yv) < 0.5 ? 'Z ≈ Y：此点（几乎）就在 IS 上，没有推力' : Zv > Yv ? 'Z > Y：存货被动减少，产出上升（向右，回到 IS）' : 'Z < Y：存货被动积累，产出下降（向左，回到 IS）');
              const slope = -p.k / p.b2;
              return {
                series: [
                  { id: 'is', label: '当前 IS', pts: line(p), labelAt: 'start', labelDy: 60, info: { what: '使 Y = C + I + G 成立的 (Y, i) 组合。', formula: `Y = ${f1(p.alpha, 3)}·(${f1(p.A, 0)} − ${p.b2}·i)`, sign: `斜率 di/dY = −${f1(p.k, 2)}/${p.b2} = ${f1(slope, 4)}`, assumption: '封闭、价格固定、产能闲置，0 < c1+b1 < 1。', pitfall: '它是均衡轨迹，不是因果路径：沿 IS 移动不是政策动作。' } },
                  { id: 'is0', label: '基准 IS', pts: line(p0), dashed: true, color: GHOST, labelAt: 'start', labelDy: -8, info: { what: '示意基准 IS：Y = 2600 − 66.67·i，等价于 i = 39 − 0.015·Y。', example: '与例 A 的 ī=4、Y=2333.33 一致。', pitfall: '虚线是参照，用来看出移动量，而不是预测。' } }
                ],
                vlines: [], hlines: [{ y: 4 }],
                marks: [
                  { id: 'on', label: `i=4 时 Y=${f1(isY(p, 4), 1)}`, x: isY(p, 4), y: 4, dy: -12, info: { what: '在当前 IS 上，i=4 对应的均衡产出。', formula: `(${f1(p.A, 0)} − ${p.b2}×4)/${f1(p.k, 2)}`, example: '基准下为 2333.33。', counter: '这不等于“央行把 i 设到 4 就会得到这个 Y”——那需要 LM 为水平线。' } },
                  { id: 'ptHi', label: `(2333, 8)：Z=${f1(Zhi, 0)} ${cmp(Zhi, Yr)} Y，${loc(Zhi, Yr)}`, x: Yr, y: 8, dy: -10, info: { what: `测试点 (Y=2333.3, i=8)，在当前参数下它${loc(Zhi, Yr)}：该点的总需求 Z 与产出 Y 比较决定它在哪一侧。`, formula: `Z = C + I + G = ${f1(Zhi, 1)}；Y = 2333.3；Z − Y = ${sgn(Zhi - Yr, 1)}`, sign: dyn(Zhi, Yr), counter: '“曲线外”的点不是均衡，存货与计划外变化把经济推回曲线；拖动滑块，曲线移过测试点时上下关系会翻转。' } },
                  { id: 'ptLo', label: `(1800, 2)：Z=${f1(Zlo, 0)} ${cmp(Zlo, Yl)} Y，${loc(Zlo, Yl)}`, x: Yl, y: 2, dy: -10, info: { what: `测试点 (Y=1800, i=2)，在当前参数下它${loc(Zlo, Yl)}：产出更低、利率更低，总需求与产出的差决定它在哪一侧。`, formula: `Z = C + I + G = ${f1(Zlo, 1)}；Y = 1800；Z − Y = ${sgn(Zlo - Yl, 1)}`, sign: dyn(Zlo, Yl), horizon: '商品市场数期调整（见动态）。', assumption: '产能有闲置，供给能随需求扩张。' } }
                ],
                readouts: [{ label: '乘数 α = 1/(1−c1−b1)', value: p.alpha, digits: 2 }, { label: 'IS 斜率（i/Y）', value: slope, digits: 4 }, { label: 'ΔA 自发支出', value: p.A - p0.A, digits: 1 }, { label: '固定 i 下 IS 右移', value: isY(p, 4) - isY(p0, 4), digits: 1 }]
              };
            }, caption: '示意参数：c0=200，c1=0.6，T=200，G=300，b0=400，b1=0.1，b2=20。' },
          { type: 'text', paragraphs: ['拖动时请自己确认三件事：ΔG 与 Δb0 都令 IS 右移（A 增加）；ΔT 为负（减税）移动幅度小于等量的 ΔG（只有 c1 比例）；b2 变小则线变陡，b1 变大则线变平（乘数变大）。'] },
          { type: 'derivation', title: 'E3 由商品市场均衡推出 IS', assumptions: ['封闭经济、价格固定、产能闲置', 'i 不影响 C（现实中也影响，见 05.3）', '线性行为方程，0 < c1 + b1 < 1'],
            steps: [
              { expr: 'Y = C + I + G', why: '均衡条件：计划支出 = 产出（Y = Z）' },
              { expr: 'Y = c0 + c1(Y−T) + b0 + b1·Y − b2·i + G', why: '代入 E1、E2' },
              { expr: 'Y(1 − c1 − b1) = c0 − c1·T + b0 + G − b2·i', why: '把含 Y 的项移到左边' },
              { expr: 'A ≡ c0 − c1·T + b0 + G，α ≡ 1/(1 − c1 − b1)', why: '定义自发支出与乘数' },
              { expr: 'IS：Y = α(A − b2·i)  即  i = [A − (1−c1−b1)·Y]/b2', why: '解出 Y，或解出 i' }
            ], result: '示意参数：A = 200 − 120 + 400 + 300 = 780，α = 3.333，Y = 2600 − 66.67·i，等价 i = 39 − 0.015·Y。' },
          { type: 'equation', kind: 'equilibrium', title: 'IS 的斜率与平移', lines: ['斜率：di/dY = −(1 − c1 − b1)/b2 < 0', 'ΔG：IS 右移 α·ΔG；ΔT：右移 −α·c1·ΔT', '固定 Y 时：i 上移 ΔA / b2'], note: '有效域：需 c1+b1 < 1；示意画图域 Y ∈ [1500, 3300]、i ∈ [0, 14]；基准参数下此域内 I ≥ 0（滑块取极端组合时 I 可能为负，只作数学延伸看待）。b2 越小越陡，c1+b1 越接近 1 越平。' },
          { type: 'callout', tone: 'counter', title: '极端情形：b2 = 0', paragraphs: ['若投资对利率完全不敏感，IS 垂直：货币政策无法改变 Y，财政乘数就是 α 且没有挤出。把 b2 滑到最小值，观察 IS 如何变陡。'] },
          { type: 'callout', tone: 'pitfall', title: '常见误解', paragraphs: ['“IS 是需求曲线”“LM 是供给曲线”都是错的：两条线都是均衡条件的轨迹。另一个误解是把沿 IS 的移动当作因果：IS 上的点只表示商品市场出清，没有说谁推动了谁。'] }
        ] },

      /* ===================== 4 LM ===================== */
      { id: 'lm', title: 'LM 曲线：两个版本', lead: '货币市场给 (Y, i) 的约束有两种常见写法：央行直接设定 i，或央行固定货币量。它们不矛盾，只是央行的反应函数不同。',
        blocks: [
          { type: 'chart', title: '货币市场：为什么 LM 向上倾斜', question: 'M/P 固定时，产出 Y 上升为什么会推高利率？M/P 增加又为什么压低利率？',
            w: 760, h: 420,
            x: { min: 400, max: 1200, label: '实际货币量（横轴）：供给 M/P 与需求 M^d', digits: 0, ticks: 8 }, y: { min: 0, max: 16, label: '利率 i（%）', digits: 0, ticks: 8 },
            controls: [
              { id: 'Y', label: '产出 Y', min: 2100, max: 2700, step: 20, value: 2300, digits: 0 },
              { id: 'MP', label: '实际货币余额 M/P', min: 760, max: 1000, step: 20, value: 840, digits: 0 }
            ],
            compute: v => {
              const d1 = K.d1, d2 = K.d2, Md = (Y, i) => d1 * Y - d2 * i, iraw = (d1 * v.Y - v.MP) / d2, istar = Math.max(0, iraw), over = iraw < 0;
              const i0 = (d1 * 2300 - 840) / d2;
              return {
                series: [
                  { id: 'ms', label: '供给 M/P', pts: [[v.MP, 16], [v.MP, 0]], color: 'var(--c2)', labelAt: 'start', labelDy: 20, info: { what: '实际货币供给：央行决定名义量 M，价格固定时 M/P 就是实际余额，与 i 无关，所以是一条竖线。', formula: `M/P = ${v.MP}`, sign: '横轴位置由央行改变 M 决定（公开市场操作）', assumption: '价格固定；货币量外生；经典版 LM 的前提。', counter: '政策利率版里央行随时调整 M 去满足需求，这条竖线会跟着需求移动，i 才能被钉住。' } },
                  { id: 'md', label: '需求 M^d', pts: [[Md(v.Y, 0), 0], [Md(v.Y, 16), 16]], color: 'var(--c1)', labelAt: 'end', labelDy: 20, info: { what: '给定 Y 时，货币需求随 i 上升而下降（持币机会成本变高）。', formula: `M^d = ${K.d1}·Y − ${d2}·i = ${f1(d1 * v.Y, 0)} − ${d2}·i`, sign: '对 i：向下倾斜；Y 上升使整条线向右移', how: 'Y 越高，交易越多，同样的 i 下需要的货币越多。', assumption: '线性示意：d1=0.4，d2=20，只有货币与债券两种资产。', counter: '在 i=0 附近货币与债券近乎完全替代，需求线变得极平（零下限）。' } },
                  { id: 'md0', label: '基准需求', pts: [[Md(2300, 0), 0], [Md(2300, 16), 16]], dashed: true, color: GHOST, labelAt: 'end', labelDy: 42, info: { what: '基准产出 Y=2300 时的货币需求，用来对照 Y 变化使需求右移多少。', formula: 'M^d = 920 − 20·i', example: 'M/P=840 时与竖线交于 i=4；Y 增加 100，需求线右移 40，在同一 M/P 处 i 上升 2。', pitfall: '虚线只是参照。' } }
                ],
                hlines: [{ y: istar }],
                marks: [{ id: 'eqm', label: over ? 'i*=0：货币供过于求（零下限）' : `均衡 i* = ${f1(istar, 2)}%`, x: v.MP, y: istar, dy: over ? -12 : -14, info: { what: over ? '在 i=0 处货币需求仍低于供给，利率被压在下限 0。' : '货币供给竖线与货币需求线的交点：货币市场出清的利率。', formula: over ? `M^d(i=0) = ${f1(d1 * v.Y, 0)} < M/P = ${v.MP}` : `i* = (d1·Y − M/P)/d2 = (${f1(d1 * v.Y, 0)} − ${v.MP})/20 = ${f1(iraw, 3)}`, how: 'i 高于 i*：货币供过于求，居民买债券，债券价格上升、i 下降；i 低于 i*：反过来。', example: '基准 Y=2300、M/P=840 时 i*=4；把 Y 拉高 100，i* 升到 6，这就是 LM 的斜率 d1/d2=0.02（每 100 单位 Y 对应 2 个点）。', counter: '这是 M 固定的经典版；央行钉住 i 时，竖线会随 Y 自动移动，LM 水平。' } }],
                readouts: [{ label: '货币市场均衡 i*', value: istar, digits: 2, unit: '%' }, { label: '债券价格 100/(1+i*)', value: 100 / (1 + istar / 100), digits: 2 }, { label: 'Y 增加 100，i* 变化（M/P 固定）', value: d1 * 100 / d2, digits: 1 }, { label: 'M/P 增加 20，i* 变化（Y 固定）', value: -20 / d2, digits: 1 }],
                message: over ? '货币供给超过 i=0 时的需求：均衡利率被零下限截住，再增加 M/P 也不会让 i 更低（流动性陷阱的前奏）。' : (v.Y > 2300 ? 'Y 比基准高：M^d 右移，在固定的 M/P 处需求超过供给，要靠更高的 i 才能压回去——这就是沿 LM 向上。' : (v.Y < 2300 ? 'Y 比基准低：M^d 左移，同样的 M/P 下均衡 i 更低。' : (v.MP !== 840 ? 'M/P 变动：竖线左右移动，i* 反方向变化（Y 不变时，M/P 增加 20 使 i* 降 1 点）。' : '拖动 Y：看 M^d 右移和 i* 上升。')))
              };
            }, caption: '示意：M^d = d1·Y − d2·i，d1=0.4，d2=20（i 为百分点）；纵轴 i，横轴货币量。M/P 在这里是实际货币供给，由央行控制。i<0 部分不画。' },
          chainBlock('LM 为什么向上倾斜（经典版：M 固定）', ['产出 Y↑', '交易性货币需求 M^d↑', 'M/P 固定：货币供不应求', '居民卖债券，债券价格↓', '利率 i↑'], '沿 LM 向上 = 在固定的 M/P 下，更高的 Y 需要更高的 i 才能让货币需求回落到供给。政策利率版没有这条链：央行把 i 钉住，并随 Y 调整 M。'),
          { type: 'chart', title: 'LM 的三种形状', question: '同一个产出变化，在三种央行规则下利率各怎么变？M/P、ī、φ、d1 各移动或旋转哪条线？',
            w: 760, h: 440,
            x: { min: 1700, max: 3100, label: '产出 Y', digits: 0, ticks: 7 }, y: { min: 0, max: 14, label: '利率 i（%）', digits: 0, ticks: 7 },
            controls: [
              { id: 'MP', label: '实际货币余额 M/P', min: 700, max: 1000, step: 20, value: 840, digits: 0 },
              { id: 'd1', label: '交易需求系数 d1', min: 0.3, max: 0.6, step: 0.05, value: 0.4, digits: 2 },
              { id: 'ibar', label: '政策利率 ī', min: 2, max: 8, step: 0.5, value: 4, digits: 1 },
              { id: 'phi', label: '规则反应 φ（点/百单位 Y）', min: 0, max: 3, step: 0.25, value: 0.5, digits: 2, help: 'd1=0.4 时，φ=2 的规则线斜率（φ/100=0.02）等于经典 LM 的 d1/d2=0.02；φ>2 比经典 LM 更陡（一般条件是 φ=100·d1/d2）。' }
            ],
            compute: v => {
              const p = model({ MP: v.MP, d1: v.d1 }), knee = v.MP / v.d1, top = (14 * K.d2 + v.MP) / v.d1;
              const phiAt = Y => v.ibar + v.phi * (Y - 2333.33) / 100; // exact rule line, never clamped before drawing
              const rulePts = (() => { // draw i = max(0, ī + φ(Y−Y0)/100), cut analytically where it meets i=0 and i=14
                if (v.phi === 0) return [[1700, v.ibar], [3100, v.ibar]];
                const Yz = 2333.33 - v.ibar * 100 / v.phi, Yt = 2333.33 + (14 - v.ibar) * 100 / v.phi, a = phiAt(1700), b = phiAt(3100), pts = [[1700, Math.min(14, Math.max(0, a))]];
                if (a < 0 && Yz < 3100) pts.push([Yz, 0]);
                if (b > 14) pts.push([Yt, 14]); else pts.push([3100, Math.max(0, b)]);
                return pts;
              })();
              return {
                series: [
                  { id: 'classic', label: '经典版 LM（M 固定）', pts: [[1700, 0], [knee, 0], [top, 14]], labelAt: 'end', labelDy: 20, info: { what: '货币量固定时，使货币市场出清的 (Y, i)。', formula: `i = (${v.d1}·Y − M/P)/20，M/P=${v.MP}`, sign: `斜率 d1/d2 = ${f1(v.d1 / K.d2, 3)} > 0`, how: 'Y 越高交易需求越多，需更高的 i 才能让货币需求回到固定供给。', assumption: '只有货币与债券两种资产，货币不付息，M 外生。', counter: '在 i=0 以下没有意义，故画成水平段（见零下限）。' } },
                  { id: 'policy', label: '政策利率版：i = ī', pts: [[1700, v.ibar], [3100, v.ibar]], labelAt: 'start', labelDy: -8, info: { what: '央行把 i 钉在 ī，并内生调整 M 满足货币需求。', formula: 'i = ī；M = P·Y·L(ī)', sign: '斜率 0（水平线）', how: 'Y 上升时货币需求上升，央行被动增加 M。', assumption: '央行完全顺应；ī ≥ 下限。', counter: '所以这条线与经典版并不矛盾：只是央行反应函数不同。' } },
                  { id: 'rule', label: '部分顺应规则', pts: rulePts, dashed: true, color: 'var(--c4)', labelAt: rulePts.length && phiAt(3100) > 14 ? 'start' : 'end', labelDy: phiAt(3100) > 14 ? (phiAt(1700) <= 1.2 ? -10 : 18) : -12, info: { what: '泰勒型规则：产出高于参考点 Y0=2333.3 时央行抬高利率。', formula: `i = max(0, ${v.ibar} + ${v.phi}·(Y − 2333.3)/100)`, sign: 'φ=0 退化为水平线；φ 越大越陡；d1=0.4 时 φ=2 的斜率与经典 LM 相同（一般为 φ=100·d1/d2）', assumption: '示意规则，参考点 Y0 与系数均为示意；图中按精确公式画线，只在 i=0（水平段）与 i=14（图框）处截断。', counter: 'φ → 很大时接近“固定产出”的垂直线，不接近经典版（后者斜率由 d1/d2 决定）。' } }
                ],
                marks: [{ id: 'cross', label: `交点 (${f1(2333.33, 0)}, ${f1(v.ibar, 1)})`, x: 2333.33, y: v.ibar, dy: 22, info: { what: '政策利率版 LM 与规则线在参考产出 Y0=2333.3 处相交。', formula: `i = ī = ${v.ibar}`, example: '在 Y0 这一点，所有“央行顺应程度”不同的规则给出同一个 i；差别在 Y 偏离 Y0 时才出现。', counter: '这只是规则的参考点设定，不是经济规律。' } }],
                readouts: [{ label: 'i=0 时对应 Y（经典版拐点）', value: knee, digits: 0 }, { label: '经典 LM 斜率 d1/d2', value: v.d1 / K.d2, digits: 3 }, { label: 'Y=2333.3 时经典版 i', value: lmI(p, 2333.33), digits: 2 }]
              };
            }, caption: '经典版：M/P = d1·Y − d2·i，d2=20，线性近似。有效域：d1·Y − d2·i ≥ 0 且 i ≥ 0。规则线与 φ 为示意，不是任何央行的真实规则。' },
          { type: 'equation', kind: 'behavior', title: 'E4 经典版 LM（货币需求 + 市场出清）', lines: ['货币需求：M^d = P·Y·L(i)，L′(i) < 0', '均衡：M/P = Y·L(i)', '线性示例：M/P = d1·Y − d2·i  ⇒  i = (d1·Y − M/P)/d2'], symbols: [{ sym: 'Y', meaning: '交易需求随收入上升', unit: '同 Y' }, { sym: 'i', meaning: '持币机会成本', unit: '%' }, { sym: 'M/P', meaning: '实际货币余额（央行控制 M）', unit: '同 Y' }, { sym: 'd1, d2', meaning: '对 Y、i 的货币需求系数', unit: '—' }], note: '平移：M/P↑ 使 LM 下移（同一 Y 下 i 更低）；P↑ 等价于 M/P↓ 使 LM 上移。假设：只有货币与债券，货币不付息，央行用公开市场操作改变 M。域：d1·Y − d2·i ≥ 0 且 i ≥ 0。' },
          { type: 'equation', kind: 'definition', title: '债券价格与利率的联系', lines: ['一年期零息债：P_B = 100/(1 + i)'], note: 'i↑ 等价于 P_B↓；持币者放弃利息 i，所以持币的机会成本就是 i。', symbols: [{ sym: 'i = 2%', meaning: `P_B = ${f1(100 / 1.02, 2)}`, unit: '' }, { sym: 'i = 4%', meaning: `P_B = ${f1(100 / 1.04, 2)}`, unit: '' }, { sym: 'i = 8%', meaning: `P_B = ${f1(100 / 1.08, 2)}`, unit: '' }] },
          { type: 'equation', kind: 'equilibrium', title: 'E5 政策利率版 LM', lines: ['i = ī（央行设定）', '为使 i = ī，央行内生调整 M：M = P·Y·L(ī)'], note: '在 (Y, i) 平面是水平线；Y↑ 时 M 被动增加。域：ī ≥ 有效下限（约 0）。E5 与 E4 不矛盾：E4 是央行不顺应（M 固定），E5 是完全顺应，中间是部分顺应（如泰勒型规则 i = ī + φ(Y−Y_n)，φ>0 时 LM 向上倾斜）。' },
          { type: 'callout', tone: 'pitfall', title: '常见误解：LM 总是向上倾斜', paragraphs: ['政策利率版水平，零下限处有水平段，部分顺应的规则版斜率由 φ 决定（φ 较小时介于水平线与经典 LM 之间，φ 很大时可比经典 LM 更陡）。同一个“LM”标签下有不同的央行行为假设；做比较静态前先问：央行此刻在做什么？'] },
          { type: 'callout', tone: 'counter', title: '模型的另一个边界', paragraphs: ['“ΔM 一定增加 M/P”只在价格固定时成立；若 P 随之上升（接近满产），M/P 不变，LM 不动。本课价格固定，所以 M/P 的变动就是 M 的变动。'] }
        ] },

      /* ===================== 5 equilibrium & policy ===================== */
      { id: 'eq', title: '均衡与政策：财政、货币与政策组合', lead: '把 IS 与 LM 放在一起求交点，然后分别拖动 ΔG、ΔT、ī 和 M/P。两个版本的区别集中在一点：财政扩张会不会推高利率。',
        blocks: [
          ltable('谁移动哪条线（速查；示意参数）', ['变量变化', '移动哪条线', '方向', '大小', '前提 / 备注'], [
            ['G 增加 1 单位', 'IS', '右移', '固定 i 下 Y 增加 α·ΔG = 3.33 单位', '价格固定、产能闲置；经典 LM 下实际 ΔY 更小（挤出）'],
            ['T 下降 1 单位（减税）', 'IS', '右移', 'α·c1 = 2 单位', '小于等量 G；若家庭预期未来加税可能接近 0（07.2）'],
            ['c0 增加（消费信心）', 'IS', '右移', 'α·Δc0', '行为变化，不是政策'],
            ['b0 增加（投资信心、风险溢价下降）', 'IS', '右移', 'α·Δb0', 'b0 下降则左移；风险溢价见 02.4'],
            ['b2 变小（投资对 i 更不敏感）', 'IS', '变陡', '斜率 −(1−c1−b1)/b2', 'b2 → 0 时 IS 垂直'],
            ['c1+b1 变大（乘数变大）', 'IS', '变平', 'α = 1/(1−c1−b1)', 'c1+b1 ≥ 1 时模型不稳定'],
            ['M/P 增加（M↑ 或 P↓）', 'LM（经典）', '下移', '固定 Y 下 i 降 Δ(M/P)/d2 = 0.05·Δ(M/P)', '到 i=0 即零下限，再增加无效'],
            ['M/P 减少（M↓ 或 P↑）', 'LM（经典）', '上移', '同上，方向相反', '价格固定时 ΔM 就是 Δ(M/P)'],
            ['政策利率 ī 下调', 'LM（政策利率版）', '水平线下移', '每降 1 点，Y 增加 α·b2 = 66.67', 'ī 低于 0 时被零下限截到 0'],
            ['d1 变大（货币需求对 Y 更敏感）', 'LM（经典）', '变陡', '斜率 d1/d2', ''],
            ['d2 变大（货币需求对 i 更敏感）', 'LM（经典）', '变平', '斜率 d1/d2，趋于 0', '极端情形近似水平的 LM'],
            ['零下限 i ≥ 0', 'LM', '在 i=0 出现水平段', '—', '常规降息与增加 M 在此失效']
          ], '“移动”都按固定另一个坐标来读；均衡点真正移动多少，要联立 IS 与 LM（例 A、例 B）。大小只对本页示意参数成立。'),
          { type: 'chart', title: '例 A：政策利率版（i 由央行钉住）', question: '财政扩张、减税、降息各使 Y 变化多少？这个版本里有没有挤出？',
            w: 760, h: 440,
            x: { min: 1700, max: 3100, label: '产出 Y', digits: 0, ticks: 7 }, y: { min: 0, max: 14, label: '利率 i（%）', digits: 0, ticks: 7 },
            controls: [
              { id: 'dG', label: '政府购买变动 ΔG', min: -100, max: 100, step: 10, value: 0, digits: 0 },
              { id: 'dT', label: '税收变动 ΔT', min: -100, max: 100, step: 10, value: 0, digits: 0 },
              { id: 'ibar', label: '政策利率 ī', min: 1, max: 7, step: 0.5, value: 4, digits: 1 }
            ],
            compute: v => {
              const p0 = model({}), p = model({ dG: v.dG, dT: v.dT, ibar: v.ibar }), e0 = eqPolicy(p0), e = eqPolicy(p), c = comps(p, e), c0 = comps(p0, e0);
              const line = q => isLine(q, 1700, 3100, 0, 14), moved = !same(e, e0);
              const marks = [];
              if (!moved) marks.push({ id: 'eqnew', label: '均衡', x: e.Y, y: e.i, dy: -14, info: { what: '基准均衡：IS 与水平 LM 的交点。', formula: 'Y* = (780 − 20×4)/0.3 = 2333.33', example: '核对：C=1480，I=553.33，G=300，总和 2333.33。', counter: '这是一个静态均衡，不含价格与预期调整。' } });
              else { marks.push({ id: 'eqold', label: '基准', x: e0.Y, y: e0.i, dy: -14, info: { what: '基准均衡 (2333.33, 4)，仅用于对照。', formula: 'Y0 = 2333.33', counter: '这是对照点而非预测。' } }); marks.push({ id: 'eqnew', label: '新均衡', x: e.Y, y: e.i, dy: -14, info: { what: '调整后的均衡：IS 与新的水平 LM 的交点。', formula: `Y* = (${f1(p.A, 0)} − 20×${v.ibar})/0.3 = ${f1(e.Y, 2)}`, how: '财政变量只移动 IS；ī 变化移动 LM（水平线）。', counter: '因为央行钉住 i，财政扩张不推高利率，没有利率挤出。' } }); }
              return {
                series: [
                  { id: 'is', label: '当前 IS', pts: line(p), labelAt: 'start', labelDy: 60, info: { what: '当前参数下的 IS。', formula: `Y = (${f1(p.A, 0)} − 20·i)/0.3`, sign: 'G↑、T↓、b0↑ 使它右移', assumption: '价格固定，产能闲置。', pitfall: '它的移动是政策的结果，沿线移动不是。' } },
                  { id: 'lm', label: `LM：i = ${f1(v.ibar, 1)}`, pts: [[1700, e.i], [3100, e.i]], color: 'var(--c2)', labelAt: 'end', labelDy: -8, info: { what: '央行钉住的政策利率线。', formula: 'i = ī', sign: '降息使它下移，升息使它上移', how: '例 A 中 ī: 4→3 使 Y 从 2333.33 升到 2400。', counter: '政策利率能否真正传导到信贷利率，见 02.4。' } },
                  { id: 'is0', label: '基准 IS', pts: line(p0), dashed: true, color: GHOST, labelAt: 'start', labelDy: -8, info: { what: '基准 IS，对照用。', formula: 'Y = 2600 − 66.67·i', example: 'ΔG=+60 使其右移 200。', pitfall: '虚线不是另一个经济体。' } }
                ],
                marks,
                readouts: [{ label: 'Y*', value: e.Y, digits: 2 }, { label: 'ΔY 相对基准', value: e.Y - e0.Y, digits: 2, tone: e.Y >= e0.Y ? 'good' : 'warn' }, { label: 'C', value: c.C, digits: 2 }, { label: 'I', value: c.I, digits: 2 }, { label: 'G', value: c.G, digits: 0 }, { label: 'C+I+G − Y（应为 0）', value: c.C + c.I + c.G - e.Y, digits: 2 }],
                message: v.dG === 0 && v.dT === 0 && v.ibar === 4 ? '试试：ΔG=+60 → ΔY=+200；ΔT=−60 → ΔY=+120；ī=3 → ΔY=+66.67。' : `ΔY = ${sgn(e.Y - e0.Y, 2)}；央行钉住 i，利率没有因财政变动而变化。`
              };
            } },
          { type: 'chart', title: '例 B：经典版（M 固定，LM 向上）', question: '同样的 ΔG，在 LM 向上倾斜时为什么产出变化更小？挤出了多少？',
            w: 760, h: 440,
            x: { min: 1700, max: 3100, label: '产出 Y', digits: 0, ticks: 7 }, y: { min: 0, max: 14, label: '利率 i（%）', digits: 0, ticks: 7 },
            controls: [
              { id: 'dG', label: '政府购买变动 ΔG', min: -100, max: 100, step: 10, value: 0, digits: 0 },
              { id: 'dT', label: '税收变动 ΔT', min: -100, max: 100, step: 10, value: 0, digits: 0 },
              { id: 'dM', label: '实际货币余额变动 Δ(M/P)', min: -100, max: 100, step: 10, value: 0, digits: 0 }
            ],
            compute: v => {
              const p0 = model({}), p = model({ dG: v.dG, dT: v.dT, MP: K.MP + v.dM }), pf = model({ dG: v.dG, dT: v.dT });
              const e0 = eqClassic(p0), e = eqClassic(p), ef = eqClassic(pf), c = comps(p, e), c0 = comps(p0, e0);
              const dA = pf.A - p0.A, fixed = p0.alpha * dA, actual = ef.Y - e0.Y, crowd = fixed - actual;
              const line = q => isLine(q, 1700, 3100, 0, 14);
              const lmPts = q => [[1700, 0], [q.MP / q.d1, 0], [(14 * q.d2 + q.MP) / q.d1, 14]];
              const moved = !same(e, e0), marks = [];
              if (!moved) marks.push({ id: 'eqnew', label: '均衡', x: e.Y, y: e.i, dy: 4, info: { what: '基准均衡：IS 与向上 LM 的交点。', formula: 'Y* = 16200/7 = 2314.29，i* = 30/7 = 4.286', example: '核对：C=1468.57，I=545.71，G=300；货币市场 0.4×2314.29 − 20×4.286 = 840。', counter: '与例 A 的 2333.33 不同，因为这里 i 不是 4 而是被 LM 决定。' } });
              else { marks.push({ id: 'eqold', label: '基准', x: e0.Y, y: e0.i, dy: 4, info: { what: '基准均衡 (2314.29, 4.286)，对照用。', formula: 'Y0 = 16200/7', counter: '对照点而非预测。' } }); marks.push({ id: 'eqnew', label: '新均衡', x: e.Y, y: e.i, dy: 4, info: { what: '调整后的均衡：IS 与 LM 的新交点。', formula: `Y* = ${f1(e.Y, 2)}，i* = ${f1(e.i, 3)}`, how: 'G↑ 使 IS 右移、Y↑、货币需求↑，M 固定因此 i↑，I 下降。', counter: e.zlb ? '此处触及零下限，LM 水平段上货币量不再起作用。' : '若央行顺应（钉住 i），这个 i 的上升不会发生（见例 A）。' } }); }
              return {
                series: [
                  { id: 'is', label: '当前 IS', pts: line(p), labelAt: 'start', labelDy: 60, info: { what: '当前参数下的 IS（财政变量移动它）。', formula: `Y = (${f1(p.A, 0)} − 20·i)/0.3`, sign: 'ΔG>0 或 ΔT<0 右移', pitfall: '经典版里 IS 右移之后均衡不会沿 IS 滑到“固定 i”的点。' } },
                  { id: 'lm', label: 'LM（当前）', pts: lmPts(p), color: 'var(--c1)', labelAt: 'end', labelDy: 20, info: { what: '经典版 LM：M/P 固定时的向上曲线，i=0 以下为水平段。', formula: `i = max(0, 0.02·Y − ${f1(p.MP / 20, 1)})`, sign: 'Δ(M/P)>0 使其下移', how: 'M/P 从 840 到 880 使 Y 升到 2371.43、i 降到 3.429（例 B3）。', counter: '到 i=0 后再增 M/P 无效（流动性陷阱）。' } },
                  { id: 'is0', label: '基准 IS', pts: line(p0), dashed: true, color: GHOST, labelAt: 'start', labelDy: -8, info: { what: '基准 IS。', example: 'ΔG=+60 使它右移 200，但均衡只移动 85.71。', pitfall: '虚线是参照。' } },
                  { id: 'lm0', label: 'LM（基准）', pts: lmPts(p0), dashed: true, color: GHOST, labelAt: 'start', labelDy: -8, info: { what: '基准 LM：i = 0.02·Y − 42。', formula: 'M/P = 840', example: 'Y 低于 2100 时 i 的下限为 0，水平段。', pitfall: '虚线是参照。' } }
                ],
                marks,
                readouts: [{ label: 'Y*', value: e.Y, digits: 2 }, { label: 'i*', value: e.i, digits: 3 }, { label: 'ΔY 相对基准', value: e.Y - e0.Y, digits: 2 }, { label: 'ΔI', value: c.I - c0.I, digits: 2 }, { label: 'ΔC', value: c.C - c0.C, digits: 2 }, { label: '挤出（财政部分，相对固定 i）', value: dA === 0 ? '—' : `${f1(crowd, 2)}（${f1(crowd / fixed * 100, 1)}%）` }],
                message: (dA !== 0 && crowd < -1e-9 ? '读数“挤出”为负：这里没有挤出。ΔA<0（紧缩）时，经典 LM 下 Y 与货币需求下降、i 随之下降、I 回升，缓冲了紧缩，实际 |ΔY| 小于固定 i 的 α·|ΔA|；负号是这一缓冲（反向的利率效应），不是政策组合（货币部分另算）。' : '') + (e.zlb ? '触及零下限：i 被钉在 0，货币量增加不再降低 i。' : (v.dG === 60 && v.dT === 0 && v.dM === 0 ? '例 B2：ΔG=+60，Y=2400，i=6.0；ΔY=85.71，挤出 114.29（57.1%）。' : (v.dG === -60 && v.dM === 60 && v.dT === 0 ? '例 B4 政策组合：Y 不变，i 降到 1.286，投资替代政府支出。' : (v.dG === 60 && v.dM === -60 && v.dT === 0 ? '例 B5 反向组合：Y 不变（2314.29），i 升到 7.286，I 降到 485.71（−60）。' : ''))))
              };
            }, caption: '挤出定义：固定 i 时的财政乘数效应 α·ΔA 减去经典版中实际的 ΔY。该滑块组合下仅在 ΔG 或 ΔT 变动时有意义。' },
          { type: 'derivation', title: 'E6 联立 IS 与 LM：例 B1 的解与挤出公式', assumptions: ['线性 IS（A=780，α=1/0.3）与线性 LM（M/P = 0.4Y − 20i，M/P=840）', '0 < c1+b1 < 1；i ≥ 0 且 L ≥ 0'],
            steps: [
              { expr: 'IS：i = 39 − 0.015·Y', why: '由 E3（示意参数）' },
              { expr: 'LM：i = 0.02·Y − 42', why: '由 E4（M/P=840）' },
              { expr: '39 − 0.015·Y = 0.02·Y − 42 ⇒ 0.035·Y = 81', why: '令两式相等' },
              { expr: 'Y* = 16200/7 = 2314.29，i* = 30/7 = 4.286', why: '解出' },
              { expr: 'ΔY = α·ΔG / (1 + α·b2·d1/d2)', why: '一般式：把 LM 代入 IS，固定 M/P' },
              { expr: 'ΔG=60：200 / (1 + 3.333×20×0.4/20) = 200/2.3333 = 85.71', why: '代数核对，与图一致' }
            ], result: '挤出 = 200 − 85.71 = 114.29，占固定 i 效应的 57.1%。分解：ΔC = 51.43，ΔG = 60，ΔI = 20×(−1.714) + 0.1×85.71 = −25.7；合计 85.7。' },
          { type: 'table', title: '算例 A / B 的结果与核对（示意）', head: ['情形', '操作', 'Y', 'i', '核对'], rows: [
            ['A1 基准（ī=4）', '—', '2333.33', '4', 'C=1480，I=553.33，G=300，和=2333.33'],
            ['A3 财政扩张', 'ΔG=+60', '2533.33', '4', 'IS：(840−80)/0.3 = 2533.33；ΔY=200'],
            ['A4 减税', 'ΔT=−60', '2453.33', '4', 'ΔA = 0.6×60 = 36，ΔY = 120（税乘数 2 < 支出乘数 3.33）'],
            ['A5 货币扩张', 'ī: 4→3', '2400', '3', 'I=580，C=1520，G=300，和=2400'],
            ['A6 紧缩', 'ΔG=−60；ī: 4→5', '2133.33；2266.67', '4；5', '与 A3、A5 对称'],
            ['B1 经典版基准', 'M/P=840', '2314.29', '4.286', 'I=545.71，C=1468.57'],
            ['B2 财政扩张', 'ΔG=+60', '2400', '6.0', 'ΔY=85.71，挤出 114.29（57.1%）'],
            ['B3 货币扩张', 'M/P: 840→880', '2371.43', '3.429', 'ΔY=57.14；i 只降 0.857（Y 上升抬高货币需求）'],
            ['B4 政策组合', 'ΔG=−60 且 M/P=900', '2314.29（不变）', '1.286', 'I=605.71 比基准多 60，C 不变，G 减 60'],
            ['B5 反向组合（本页模型自行计算）', 'ΔG=+60 且 M/P=780', '2314.29（不变）', '7.286', 'I=485.71 比基准少 60，C 不变，G 增 60']
          ], note: '全部为示意参数的数值结果，不是预测。A4 的新 Y 由基准加 120 得到。' },
          { type: 'text', paragraphs: ['**政策组合 (policy mix)**：财政紧缩 + 货币扩张可以维持 Y 不变而改变构成——G 下降 60，I 上升 60（B4）。相反组合“财政扩张 + 货币紧缩”在示意参数下同样维持 Y，但 i 升到约 7.29、I 降到约 485.7（本页模型自行计算：ΔG=+60，M/P=780，下图可直接验证）。这说明 **同一个 Y 可以对应完全不同的 (i, G, I) 构成**；Y 往往是最容易观察的变量，而构成才是政策组合的核心。'] },
          compBlock(),
          { type: 'callout', tone: 'counter', title: '“挤出总会发生”是误解', paragraphs: ['挤出在经典版 LM 且央行不顺应时发生；央行把 i 钉在某个水平（政策利率版，包括承诺把 i 保持在 0）时为零；经典版里若扩张还没把 Y 推过 LM 的拐点（仍在零下限水平段），也为零。反过来也存在“挤入”：Y 上升通过加速器 b1 带动 I 增加，只要 i 不上升太多。'] }
        ] },

      /* ===================== 6 ZLB ===================== */
      { id: 'zlb', title: '零下限与流动性陷阱', lead: '当需求冲击大到“需要负利率”才能弥补，IS-LM 的结论会发生变化：降息和增加货币量都顶到下限；只要央行把 i 保持在 0，财政扩张就没有挤出（经典版 M 固定时，ΔG 足够大会把 Y 推过 LM 的拐点，挤出重新出现）。',
        blocks: [
          { type: 'chart', title: '例 C：投资信心崩塌与零下限', question: '需要的利率是多少？零下限处的均衡产出是多少？财政扩张和增加货币量各起什么作用？',
            w: 760, h: 460,
            x: { min: 1500, max: 3700, label: '产出 Y', digits: 0, ticks: 8 }, y: { min: -12, max: 18, label: '利率 i（%）', digits: 0, ticks: 6 },
            controls: [
              { id: 'b0', label: '自发投资 b0（基准 400）', min: 100, max: 400, step: 50, value: 100, digits: 0 },
              { id: 'dG', label: '政府购买变动 ΔG', min: 0, max: 210, step: 30, value: 0, digits: 0 },
              { id: 'MP', label: '实际货币余额 M/P', min: 840, max: 1400, step: 80, value: 840, digits: 0 },
              { id: 'Yn', label: '目标产出 Y_n（示意）', min: 2200, max: 2500, step: 50, value: 2300, digits: 0 }
            ],
            compute: v => {
              const p = model({ b0: v.b0, dG: v.dG, MP: v.MP }), ireq = (p.A - p.k * v.Yn) / p.b2, Y0 = isY(p, 0), gap = v.Yn - Y0;
              const ep = eqPolicy(Object.assign({}, p, { ibar: ireq })), ec = eqClassic(p), ecb = eqClassic(model({ b0: v.b0, dG: 0, MP: v.MP })), feas = ireq >= -1e-9, marks = [];
              marks.push({ id: 'pol', label: feas ? `政策利率版：Y=Y_n，i=${f1(ireq, 1)}` : `ZLB 均衡 (${f1(Y0, 0)}, 0)`, x: ep.Y, y: ep.i, dy: feas ? -14 : -26, info: { what: feas ? '所需利率为非负，央行可把 i 降到该水平，使 Y 达到目标。' : '所需利率为负，央行最多把 i 降到 0；均衡停在 IS 与 i=0 的交点。', formula: feas ? `i = (A − 0.3·Y_n)/20 = ${f1(ireq, 2)}` : `Y = α·A = ${f1(Y0, 2)}`, example: v.b0 === 100 && v.dG === 0 ? '例 C：Y = 1600，缺口 700（占 Y_n 的 30.4%）。' : v.b0 === 300 && v.dG === 0 ? 'b0=300：Y=2266.67，所需 i=−0.5%，仍越界一点。' : '拖动 b0、ΔG 观察 ZLB 是否约束。', counter: (feas ? '' : (same(ec, ep) ? '此时经典版 LM 的均衡与它重合（同一点），所以只标一次。' : '经典版的均衡在另一点（见下方标注）。')) + '本图不讨论负利率能走多远；静态均衡，实际会有价格与预期反应。' } });
              if (!feas) marks.push({ id: 'need', label: `Y_n 所需 i=${f1(ireq, 1)}%（不可行）`, x: v.Yn, y: ireq, dy: -12, info: { what: '要让产出回到目标需要的利率。', formula: `(${f1(p.A, 0)} − 0.3×${v.Yn})/20 = ${f1(ireq, 2)}`, how: '该点在 IS 上，但在 i=0 之下。', counter: '只有利率能为负才可行；这里按 i ≥ 0 处理。' } });
              if (!same(ec, ep)) marks.push({ id: 'cls', label: `经典 LM 均衡 (${f1(ec.Y, 0)}, ${f1(ec.i, 1)})`, x: ec.Y, y: ec.i, dy: 2, info: { what: '经典版 LM 与当前 IS 的交点。', formula: ec.zlb ? 'LM 在 i=0 水平：均衡 i=0' : `i=${f1(ec.i, 2)}`, how: ec.zlb ? '此时再增加 M/P 不改变均衡：这就是流动性陷阱。' : '未触及下限时，增加 M/P 仍能降低 i、提高 Y。', counter: '零下限是 LM 的约束，不是模型的失败。' } });
              const isNeg = isLine(p, 1500, 3700, 0, 18), isNg = isLine(p, 1500, 3700, -12, 0);
              const lmc = [[1500, 0], [Math.max(1500, p.MP / p.d1), 0], [(18 * p.d2 + p.MP) / p.d1, 18]];
              return {
                series: [
                  { id: 'isf', label: 'IS', pts: isNeg, labelAt: 'start', labelDy: -14, info: { what: '当前 b0、ΔG 下的 IS，利率非负的部分。', formula: `Y = (${f1(p.A, 0)} − 20·i)/0.3`, sign: 'b0 下降使 IS 左移（信心崩塌）', assumption: '价格固定。', pitfall: '可行段之外的虚线是数学延伸，不是政策选项。' } },
                  { id: 'isn', label: 'IS 延伸', pts: isNg, dashed: true, color: GHOST, labelAt: 'start', labelDy: 40, info: { what: 'IS 在 i<0 部分的数学延伸。', formula: 'i < 0', counter: '在 i ≥ 0 的约束下，这段不在可选集合内。' } },
                  { id: 'lmz', label: '经典 LM（下限 i=0）', pts: lmc, color: 'var(--c1)', labelAt: 'end', labelDy: 20, info: { what: '经典版 LM，在 i=0 处是水平段。', formula: `i = max(0, 0.02·Y − ${f1(p.MP / 20, 1)})`, sign: '水平段上 M/P 变动对 i 没有影响', how: '货币与债券在 i=0 近乎完全替代：多出来的货币只是被持有。', counter: '若 M 增加改变了预期或风险溢价，则不在这个模型内（见 02.4、05.4）。' } }
                ],
                hlines: [{ y: 0, label: 'ZLB：i = 0' }], vlines: [{ x: v.Yn }],
                marks,
                readouts: [{ label: '目标 Y_n 所需 i', value: Math.abs(ireq) < 5e-10 ? 0 : ireq, digits: 2, unit: '%', tone: ireq < -1e-9 ? 'bad' : 'good' }, { label: 'i=0 处的 Y', value: Y0, digits: 2 }, { label: '缺口 Y_n − Y', value: Math.max(0, gap), digits: 1 }, { label: '缺口占 Y_n', value: Math.max(0, gap) / v.Yn * 100, digits: 1, unit: '%' }, { label: '还需追加 ΔG（i 钉在 0 时无挤出）', value: Math.max(0, gap) / p.alpha, digits: 1 }],
                message: (() => {
                  let m;
                  if (feas) { m = `所需 i = ${f1(ireq, 2)}% ≥ 0：央行常规降息即可，零下限不构成约束。`; if (v.dG > 0) m += `当前 ΔG=${v.dG}：政策利率版（i 钉在 ${f1(ep.i, 1)}）Y=${f1(ep.Y, 2)}；经典版（M/P=${v.MP} 固定）Y=${f1(ec.Y, 2)}，i=${f1(ec.i, 2)}${ec.i <= 0.005 ? '（仍在水平段，无挤出）' : (ecb.i > 0.005 ? '（经典版均衡本来就在 LM 向上段，ΔG 推高 i，出现部分挤出）' : '（ΔG 已把 Y 推过 LM 拐点，出现部分挤出）')}。`; return m; }
                  m = `所需 i = ${f1(ireq, 1)}%，不可行；零下限均衡 Y=${f1(Y0, 1)}，缺口 ${f1(gap, 0)}（占 Y_n 的 ${f1(gap / v.Yn * 100, 1)}%）。`;
                  m += `若央行承诺把 i 保持在 0，再追加 ΔG≈${f1(gap / p.alpha, 0)} 即可补足缺口，且无挤出。`;
                  if (v.dG > 0) m += `当前 ΔG=${v.dG}：政策利率版（i 钉在 0）Y=${f1(ep.Y, 2)}；经典版（M/P=${v.MP} 固定）Y=${f1(ec.Y, 2)}，i=${f1(ec.i, 2)}${ec.i <= 0.005 ? '（仍在水平段，无挤出）' : (ecb.i > 0.005 ? '（经典版均衡本来就在 LM 向上段，ΔG 推高 i，出现挤出）' : '（ΔG 已把 Y 推过 LM 拐点，出现挤出）')}。`;
                  else if (v.MP > 840) m += '经典版下增加 M/P 不改变均衡：货币量压不到 i<0。';
                  return m;
                })()
              };
            }, caption: '例 C 为示意：b0 由 400 降至 100，Y_n=2300 是外生设定（不在 IS-LM 内）。' },
          { type: 'equation', kind: 'equilibrium', title: 'E7 零下限下的 LM', lines: ['政策利率版：i = max(ī, 0)', '经典版：L(i) 在 i=0 近乎水平，LM 在 i=0 变成水平段（流动性陷阱）'], note: '若 IS 与 i=0 的交点所对应的 Y 仍低于目标产出，央行就用尽了常规降息空间；M↑ 只改变持币结构，不降低 i。' },
          { type: 'table', title: '例 C 数字（示意）', head: ['情形', 'A', '所需 i', 'i=0 处 Y', '说明'], rows: [
            ['b0=400（基准）', '780', '4（取 Y_n=2333.3 时）', '2600', '常规降息够用'],
            ['b0=300', '680', '−0.5%（Y_n=2300）', '2266.67', '轻微越界'],
            ['b0=100', '480', '−10.5%（Y_n=2300）', '1600', '缺口 700，占 Y_n 的 30.4%；央行把 i 保持在 0 时 ΔG=210 可补足（=700/3.333）']
          ], note: '各行 Y_n 不同：第 1 行取 Y_n=2333.3，其余取 2300。“政策利率版”（央行把 i 保持在 0）下 ΔG=210 使 Y=2300，i=0，无挤出。“经典版”（M/P=840 固定）下同样的 ΔG=210 得到 Y=2185.71、i=1.71：ΔG 超过约 150（A 超过 630）后，IS 在 i=0 处的 Y 越过 LM 的拐点（Y=2100），货币市场重新起作用，相对 Y=1600 只增加 585.71（而不是 700），挤出 114.29。ΔG=0 时增加 M/P（滑块范围内）不改变 Y=1600。' },
          { type: 'callout', tone: 'pitfall', title: '常见误解：零下限下货币政策完全无效', paragraphs: ['只是**常规降息**与“压低短端 i”这条渠道无效。非常规政策（QE、前瞻指引、调整通胀目标）可能有效，但它们改变的是预期与风险溢价，不在本课的 IS-LM 里（07.3、05.4）。'] },
          { type: 'callout', tone: 'counter', title: '不对称与静态局限', paragraphs: ['零下限只限制扩张，不限制紧缩；扩张还可能受产能约束（价格上升，见 03.4）。本例 Y=1600 是静态均衡；现实中低产出会压低通胀，若发生通缩，实际利率反而上升，使调整更慢甚至发散（Fisher 债务通缩，M8）。'] }
        ] },

      /* ===================== 7 dynamics ===================== */
      { id: 'dyn', title: '例 D：调整路径', lead: '静态模型给出终点；乘数反馈告诉你多久到达。金融市场（i）即时调整，商品市场需数期。',
        blocks: [
          { type: 'chart', title: 'Y 如何逼近新的均衡', question: '一次 ΔG 后，产出每期弥补多大比例的缺口？c1+b1 越接近 1，路径发生什么？',
            w: 720, h: 400,
            x: { min: 0, max: 12, label: '期数 t', digits: 0, ticks: 12 }, y: { min: 2300, max: 3000, label: '产出 Y', digits: 0, ticks: 7 },
            controls: [{ id: 'dG', label: 'ΔG（t=0 一次性）', min: 0, max: 120, step: 10, value: 60, digits: 0 }, { id: 'k', label: 'c1+b1', min: 0.4, max: 0.8, step: 0.05, value: 0.7, digits: 2 }],
            compute: v => {
              const Y0 = 2333.33, Ys = Y0 + v.dG / (1 - v.k), pts = []; for (let t = 0; t <= 12; t++) pts.push([t, Ys - (Ys - Y0) * Math.pow(v.k, t)]);
              const Yt = t => Ys - (Ys - Y0) * Math.pow(v.k, t);
              return {
                series: [{ id: 'path', label: 'Y_t', pts, labelAt: 'end', labelDy: 20, info: { what: '商品市场逐期调整：Y_{t+1} = Z_t，i 固定。', formula: 'Y_t − Y* = (c1+b1)^t·(Y_0 − Y*)', sign: '0 < c1+b1 < 1 时单调收敛', horizon: '约数个季度', assumption: '示意：i 固定，起点 Y_0 = 2333.33；调整速度由 c1+b1 决定。', counter: '这不是实证估计的季度速度；c1+b1 ≥ 1 时模型不稳定。' } }],
                hlines: [{ y: Ys, label: `新均衡 Y* = ${f1(Ys, 1)}` }],
                marks: [{ id: 't1', label: `t=1: ${f1(Yt(1), 2)}`, x: 1, y: Yt(1), dy: 22, info: { what: '第一期：缺口缩小到 k 倍。', formula: `Y_1 = Y* − (Y*−Y_0)·${f1(v.k, 2)}`, example: '基准 ΔG=60、k=0.7 时 Y_1 = 2393.33。', counter: '若 ΔG=0，路径是一条水平线。' } }, { id: 't4', label: `t=4: ${f1(Yt(4), 2)}`, x: 4, y: Yt(4), dy: 22, info: { what: '第四期的产出。', formula: 'Y_4 = Y* − (Y*−Y_0)·k^4', example: '基准下 Y_4 = 2485.31；仍有约 24% 的缺口未补。', counter: 'k 越大，收敛越慢。' } }],
                readouts: [{ label: 'Y*（新均衡）', value: Ys, digits: 2 }, { label: '每期缩小缺口比例 (1−k)', value: (1 - v.k) * 100, unit: '%', digits: 0 }, { label: 'Y_1', value: Yt(1), digits: 2 }, { label: 'Y_2', value: Yt(2), digits: 2 }, { label: 'Y_3', value: Yt(3), digits: 2 }, { label: 'Y_4', value: Yt(4), digits: 2 }]
              };
            }, caption: '示意：基准 ΔG=60、c1+b1=0.7 时 Y_t = 2533.33 − 200×0.7^t，Y_1=2393.33，Y_2=2435.33，Y_3=2464.73，Y_4=2485.31。起点固定为 Y_0=2333.33；它只在 c1+b1=0.7 时与本课基准一致，改动 c1+b1 只是看收敛速度的示意。' },
          { type: 'equation', kind: 'equilibrium', title: 'E8 调整动态（示意，非 IS-LM 本身）', lines: ['Y_{t+1} = Z_t = A − b2·i + (c1+b1)·Y_t', 'Y_t − Y* = (c1+b1)^t·(Y_0 − Y*)'], note: 'i 固定，0 < c1+b1 < 1 时单调收敛，每期缩小缺口比例 (1−c1−b1)。金融市场（i）即时调整，商品市场需数期。当 c1+b1 ≥ 1，模型不稳定。' },
          { type: 'callout', tone: 'note', title: '这和“IS-LM 是静态模型”并不矛盾', paragraphs: ['IS-LM 比较的是均衡点；E8 是一个独立的补充，描述 IS 平移后产出如何走向新均衡。它假定价格不变、i 钉在一处，并不意味着现实中产出会这样平滑地调整。'] }
        ] },

      /* ===================== 8 mechanisms ===================== */
      { id: 'mech', title: '因果总图与机制', lead: '把 G、T、M、i 到 C、I、Y 的链条放在一张图里：先看全部，再按图层分别看财政、货币、反馈。',
        blocks: [
          causalToggle(),
          { type: 'diagram', title: '因果流：政策 → i / C / I → Y', question: '财政和货币政策分别从哪条边进入 Y？哪条边构成“挤出”？切换版本后哪条边失效？',
            w: 780, h: 480, fontSize: 15,
            layers: [{ id: 'all', label: '全部', hint: '全部关系。' }, { id: 'fiscal', label: '财政渠道', hint: '财政：G、T → C、I、Y 与乘数反馈。' }, { id: 'money', label: '货币渠道', hint: '货币：ī 或 M/P → i → I → Y，以及零下限。' }, { id: 'fb', label: '反馈环', hint: '乘数环与挤出环。' }],
            controls: [
              { id: 'dG', label: '政府购买变动 ΔG', min: -100, max: 100, step: 10, value: 0, digits: 0 },
              { id: 'dT', label: '税收变动 ΔT', min: -100, max: 100, step: 10, value: 0, digits: 0 },
              { id: 's', label: '货币宽松：LM 在固定 Y 处下移（点）', min: 0, max: 6, step: 0.5, value: 0, digits: 1, help: '政策利率版：ī 降 s 点；经典版：M/P 增加 20·s。' }
            ],
            nodes: [
              { id: 'G', x: 90, y: 60, w: 120, label: '政府购买 G', sub: ' ', kind: 'policy', layers: ['all', 'fiscal'], info: { what: '外生财政变量。', how: '直接是总需求的一部分。', formula: 'ΔG', sign: '+', example: '示意：ΔG=+60 使固定 i 下 Y 增加 200。', counter: '满产时 G 增加主要变成价格上升，而非产出。' } },
              { id: 'T', x: 90, y: 170, w: 120, label: '税收 T', sub: ' ', kind: 'policy', layers: ['all', 'fiscal'], info: { what: '外生净税。', how: '先改变可支配收入，再按 c1 比例改变消费。', formula: '消费 −c1·ΔT', sign: '−', counter: '预期未来再加税时，T 下降的消费效应可能接近 0（李嘉图等价，07.2）。' } },
              { id: 'MON', x: 90, y: 340, w: 130, label: '央行', sub: ' ', kind: 'policy', layers: ['all', 'money'], info: { what: '政策利率版下是 ī，经典版下是 M/P。', how: '设定利率或货币量，决定 LM 的位置。', formula: 'i = ī  或  M/P', counter: '央行也可以设定二者之间的反应函数。' } },
              { id: 'ZLB', x: 90, y: 430, w: 130, label: 'i ≥ 0', sub: ' ', kind: 'shock', layers: ['all', 'money'], info: { what: '零下限约束。', how: '宽松幅度无法使 i 低于 0。', counter: '基准 i=4：政策利率版宽松幅度 s 超过 4 点时触及；经典版在本图的滑块范围内（s≤6）单靠宽松触不到，但同时大幅紧缩财政（ΔG=−100 且 ΔT=+100）时，即使不放松货币也会触及（无约束的 i=−0.29，被截到 0）。更多见零下限小节。' } },
              { id: 'i', x: 330, y: 340, w: 120, label: '利率 i', sub: ' ', kind: 'var', layers: ['all', 'money', 'fb'], info: { what: '均衡利率。', how: '政策利率版由央行设定；经典版由货币市场出清决定。', formula: 'i = ī  或  i = (d1·Y − M/P)/d2', sign: '宽松使其下降', counter: '这是短端政策利率，长端利率与信贷利率不一定同步（02.4）。' } },
              { id: 'C', x: 380, y: 130, w: 120, label: '消费 C', sub: ' ', kind: 'var', layers: ['all', 'fiscal', 'fb'], info: { what: '家庭消费。', formula: 'C = c0 + c1(Y−T)', how: '随可支配收入变化。', sign: 'Y 上升 +c1，T 上升 −c1', counter: '暂时性收入变动的 c1 可能较小。' } },
              { id: 'I', x: 570, y: 340, w: 120, label: '投资 I', sub: ' ', kind: 'var', layers: ['all', 'fiscal', 'money', 'fb'], info: { what: '企业与住宅投资。', formula: 'I = b0 + b1·Y − b2·i', how: '随产出增加、随利率减少。', sign: 'Y：+b1；i：−b2', counter: '信贷配给时对 i 不敏感。' } },
              { id: 'Y', x: 690, y: 205, w: 120, label: '产出 Y', sub: ' ', kind: 'outcome', layers: ['all', 'fiscal', 'money', 'fb'], info: { what: '均衡产出。', how: 'Y = C + I + G 与 LM 同时成立。', formula: 'Y* = α(A − b2·i*)', sign: '政策扩张为 +', pitfall: 'Y 是均衡结果；不要把它当作直接可控的输入。' } },
              { id: 'Md', x: 580, y: 435, w: 150, label: '货币需求 M^d', sub: ' ', kind: 'market', layers: ['all', 'fb'], info: { what: '交易需求，随 Y 增加、随 i 减少。', formula: 'M^d = P·Y·L(i)', how: '经典版里 M 固定，所以需求增加要靠 i 上升来抵消。', counter: '政策利率版下 M 被动增加，没有这条压力。' } }
            ],
            edges: [
              { id: 'g_y', from: 'G', to: 'Y', kind: 'policy', label: '+ΔG', layers: ['all', 'fiscal'], via: [[400, 40], [650, 40]], labelAt: 0.5, info: { what: 'G 本身就是总需求的一部分，直接计入 Y。', sign: '+，大小为 1 倍（再乘以乘数）', horizon: '一至数个季度', assumption: '产能闲置，价格固定。', counter: '满产时变成通胀。' } },
              { id: 't_c', from: 'T', to: 'C', kind: 'policy', label: '−c1·ΔT', layers: ['all', 'fiscal'], info: { what: '税收上升使可支配收入下降，消费按 c1 比例下降。', sign: '−', horizon: '同期到一年', assumption: '非李嘉图。', example: '示意：ΔT=−60 使 ΔA=36。', counter: '税的乘数小于等量 G 的乘数。' } },
              { id: 'c_y', from: 'C', to: 'Y', kind: 'identity', label: '', layers: ['all', 'fiscal', 'fb'], info: { what: 'C 是总需求的一部分。', how: 'Y = C + I + G 的恒等部分。', pitfall: '恒等式不告诉你因果顺序，反馈由 Y→C 那条边表达。' } },
              { id: 'i_y', from: 'I', to: 'Y', kind: 'identity', label: '', layers: ['all', 'fiscal', 'money', 'fb'], info: { what: 'I 是总需求的一部分。', how: 'Y = C + I + G 的恒等部分。', counter: '库存投资吸收短期计划外差异（ex post）。' } },
              { id: 'y_c', from: 'Y', to: 'C', kind: 'feedback', label: '+c1', layers: ['all', 'fiscal', 'fb'], bend: -40, info: { what: '收入上升使消费上升，再回到总需求，形成乘数。', sign: '+，正反馈', horizon: '多期', assumption: '0 < c1+b1 < 1。', counter: 'c1+b1 ≥ 1 时模型不稳定。' } },
              { id: 'y_i', from: 'Y', to: 'I', kind: 'feedback', label: '+b1', layers: ['all', 'fiscal', 'fb'], bend: -45, info: { what: '销售上升使投资上升（加速器），再回到总需求。', sign: '+，正反馈', horizon: '数季度', assumption: 'b1 在 0 到 1 之间。', counter: '产能过剩时 b1 很小。' } },
              { id: 'm_i', from: 'MON', to: 'i', kind: 'policy', label: '设定 i', layers: ['all', 'money'], info: { what: '央行通过 ī 或 M/P 设定 i。', sign: '宽松使 i 下降', horizon: '即时（金融市场）', assumption: '央行能控制短端。', counter: '经典版里 i 还受 Y 影响。' } },
              { id: 'z_i', from: 'ZLB', to: 'i', kind: 'policy', label: 'i≥0', layers: ['all', 'money'], info: { what: '零下限限制 i。', sign: '约束', how: '把 LM 钉在水平段。', assumption: '现金利率为 0。', counter: '平时“待命”（标签：i≥0 未触及）；宽松幅度大到使 i 想低于 0 时，标签变为“i 钉在 0”，边变粗，节点变色。' } },
              { id: 'i_i', from: 'i', to: 'I', kind: 'causal', label: '−b2·Δi', layers: ['all', 'money', 'fb'], info: { what: '利率上升降低投资，下降提高投资。', sign: '−', horizon: '示意：数个季度（非实证估计）', assumption: '线性示意；R2。', counter: '企业对利率不敏感或信贷配给时弱。' } },
              { id: 'y_md', from: 'Y', to: 'Md', kind: 'causal', label: '需求↑', layers: ['all', 'fb'], via: [[745, 435]], info: { what: '产出上升使交易需求增加。', sign: '+', horizon: '即时', how: 'M^d = P·Y·L(i)。', counter: '政策利率版里央行会被动供给，不引起利率变动。' } },
              { id: 'md_i', from: 'Md', to: 'i', kind: 'feedback', label: '推高 i', layers: ['all', 'fb'], via: [[330, 435]], info: { what: '经典版：M 固定，货币需求上升推高 i，I 下降，抵消部分 Y 的上升。', sign: '+ 对 i；− 对 I', horizon: '即时到一年', assumption: '经典版 LM，央行不顺应。', counter: '政策利率版里此边失效；零下限时 i 不再上升。' } }
            ],
            compute: v => {
              const cl = causalState.ver === 1, p0 = model({}), pe = model({ dG: v.dG, dT: v.dT, ibar: K.ibar - v.s, MP: K.MP + 20 * v.s });
              const e0 = cl ? eqClassic(p0) : eqPolicy(p0), e = cl ? eqClassic(pe) : eqPolicy(pe), c0 = comps(p0, e0), c = comps(pe, e);
              const w = x => 2 + Math.min(10, Math.abs(x) / 15);
              return {
                readouts: [{ label: 'Y*', value: e.Y, digits: 2 }, { label: 'ΔY', value: e.Y - e0.Y, digits: 2 }, { label: 'i*', value: e.i, digits: 3 }, { label: 'Δi', value: e.i - e0.i, digits: 3 }, { label: 'ΔC', value: c.C - c0.C, digits: 2 }, { label: 'ΔI', value: c.I - c0.I, digits: 2 }],
                nodes: { G: { sub: `G=${f1(c.G, 0)}` }, T: { sub: `T=${f1(K.T + v.dT, 0)}` }, MON: { sub: cl ? `M/P=${f1(pe.MP, 0)}` : `ī=${f1(pe.ibar, 1)}` }, ZLB: { sub: e.zlb ? '已触及：i 钉在 0' : '底线 0', tone: e.zlb ? 'warn' : '' }, i: { sub: `i=${f1(e.i, 2)}`, tone: e.i < e0.i - 1e-9 ? 'good' : (e.i > e0.i + 1e-9 ? 'warn' : '') }, C: { sub: `C=${f1(c.C, 1)}` }, I: { sub: `I=${f1(c.I, 1)}` }, Y: { sub: `Y=${f1(e.Y, 1)}`, tone: e.Y >= e0.Y ? 'good' : 'warn' }, Md: { sub: cl ? `M^d=${f1(pe.MP, 0)}（=供给）` : 'M 被动调整' } },
                edges: { g_y: { width: w(v.dG), label: `ΔG ${sgn(v.dG, 0)}` }, t_c: { width: w(v.dT * K.c1), label: `ΔC ${sgn(-K.c1 * v.dT, 0)}` }, y_c: { width: w(c.C - c0.C), label: `ΔC ${sgn(c.C - c0.C, 0)}` }, y_i: { width: w(c.I - c0.I), label: `ΔI ${sgn(K.b1 * (e.Y - e0.Y), 0)}` }, i_i: { width: w(-K.b2 * (e.i - e0.i)), label: `ΔI ${sgn(-K.b2 * (e.i - e0.i), 0)}` }, m_i: { width: w(K.b2 * (e.i - e0.i)), label: `Δi ${sgn(e.i - e0.i, 2)}` }, md_i: cl ? { label: `Δi ${sgn(e.i - e0.i, 2)}` } : { label: '本版无此边', width: 1.5 }, y_md: { label: cl ? `ΔM^d ${sgn(K.d1 * (e.Y - e0.Y), 0)}` : '央行供给' }, z_i: { width: e.zlb ? 6 : 2, label: e.zlb ? 'i 钉在 0' : 'i≥0 未触及' } },
                message: (cl ? '经典版：Y 变动 → M^d 同向变动 → i 同向变动 → I 反向变动，是挤出环（扩张时抵消一部分 Y 的上升，紧缩时缓冲 Y 的下降）。' : '政策利率版：i 由央行钉住，挤出边（M^d→i）不起作用。') + (e.zlb ? ' 已触及零下限：i 被截在 0，宽松不再降低 i。' : '')
              };
            }, caption: '边上的数字是相对基准的变化（示意参数）。i≥0 边在宽松幅度很大时才起约束。图中的时间尺度（季度、年）都是示意量级，不是实证估计。宽松滑块对两个版本是同一个度量（LM 在固定 Y 处下移 s 点）：比较的是均衡反应，经典版里 Y 上升会抬高货币需求，均衡 i 降得更少（s=2 即例 B3，i 只降 0.857）。' },
          chainBlock('M8 价格调整（IS-LM 之外的预览，细节在 03.4）', ['产出 Y 低于目标 Y_n', '失业↑', '通胀下降（P 涨得更慢，极端时 P↓）', 'M 固定时，价格水平下降使 M/P↑', 'LM 下移，i↓', 'Y↑'], '示意：P 下降约 4.5% 相当于 M/P 从 840 升到 880，即例 B3（经典版 Y 2314.29 → 2371.43，i 4.286 → 3.429）。若处于零下限且发生通缩，实际利率 i−π^e 反而上升，调整变慢甚至反向（Fisher 债务通缩）。IS-LM 的价格固定假设在这里被放弃：见 03.2、03.3、03.4。'),
          ltable('机制 M1–M9（因果链）', ['编号', '机制', '链条', '要点'], [
            ['M1', '财政扩张（政策利率版）', 'G↑ → AD↑ → Y↑ → C↑（c1）、I↑（b1）→ 再次 Y↑（乘数 α）；i 固定，无利率挤出', 'ΔY = α·ΔG；反向对称'],
            ['M2', '财政扩张（经典版）', 'G↑ → IS 右移 → Y↑ → M^d↑（M 固定）→ i↑ → I↓（b2）→ 部分抵消 Y↑', 'ΔY = α·ΔG / (1 + α·b2·d1/d2) < α·ΔG；Y→i→Y 为负反馈'],
            ['M3', '货币扩张（政策利率版）', 'ī 降 Δ → I↑ b2·Δ → Y↑ α·b2·Δ（乘数内含）；央行同时提供更多 M', 'ī: 4→3，ΔY=+66.67'],
            ['M4', '货币扩张（经典版）', 'M↑（公开市场买债）→ P_B↑（i↓）→ I↑ → Y↑ → M^d↑ → 部分抵消 i 的下降', 'i 最终下降小于最初：B3 中只降 0.857'],
            ['M5', '紧缩', 'M1–M4 反向', '不对称：零下限限制扩张，不限制紧缩；扩张还可受产能约束（03.4）'],
            ['M6', '政策组合', 'G↓ + 货币宽松 → Y 可不变，I↑、G↓；反向组合 i 大幅上升、I 受挤出', '同一 Y 的不同 (i, G, I) 构成是核心'],
            ['M7', '零下限', '负需求冲击 → IS 左移 → 央行降 i 到 0 → 仍不足 → Y 低于目标；若央行承诺把 i 保持在 0，财政乘数 = α，货币扩张无效', '前提：i 被钉在 0 才无挤出；经典版 M 固定时 ΔG 过大会把 Y 推过 LM 拐点（例 C 表：ΔG=210 时 Y=2185.71，i=1.71）'],
            ['M8', 'IS-LM 之外的自动调整（预览，03.4）', 'Y<Y_n → 失业 → 通胀下降 →（M 固定时，价格水平下降使）M/P↑ → i↓ → Y↑；若零下限且通缩，实际利率反而上升', 'Fisher 债务通缩可使调整变慢甚至发散'],
            ['M9', '双向反馈汇总', '(a) Y→I→Y（乘数）；(b) Y→M^d→i→I→Y（挤出环）；(c) 价格→M/P→i→Y（IS-LM 外，03.4）；(d) i→I→Y→税收→赤字（财政反馈，07.2）', '本课推导 (a)(b)，(c)(d) 只预览']
          ]),
          ltable('关系表 R1–R15（方向与例外）', ['#', '关系', '类型', '符号', '期限', '例外 / 假设'], [
            ['R1', 'Y → I', '行为', '+', '季度–年', '产能过剩时弱；金融约束下可能为 0'],
            ['R2', 'i → I', '行为', '−', '示意：数个季度', '利率弹性可能很小；信贷配给时主要渠道是可得性'],
            ['R3', 'Y → C', '行为', '+（c1）', '同期/一年', '暂时性收入变化 c1 小（05.3）'],
            ['R4', 'T → C → Y', '政策', 'T↑ → C↓，Y↓（c1·α）', '季度', '预期未来税变化时可能为零'],
            ['R5', 'G → Y', '政策', '+（α）', '季度', '价格固定、产能闲置；满产时变通胀；挤出'],
            ['R6', 'C, I, G → Y', '恒等 + 均衡', '+', '—', '存货吸收短期差异'],
            ['R7', 'Y → i（经典 LM）', '均衡/行为', '+', '即时', '央行以 i 为目标时无此关系'],
            ['R8', 'M/P → i', '政策', '−', '即时', '零下限下无效'],
            ['R9', 'i → Y（经 I）', '行为链', '−', '示意：约一年或更长', '利率弹性小则弱'],
            ['R10', 'i_央行 → i', '政策', '+1', '即时', '长端与风险溢价不一定跟随（02.4）'],
            ['R11', 'Y↑ → i↑', '反馈', '+', '—', '政策利率版无此项'],
            ['R12', 'G↑ → i↑ → I↓（挤出）', '反馈', '− 于 I', '即时到一年', '央行钉住 i（含钉在零下限）时为 0；经典版里大小为 α·b2·d1/d2 的函数'],
            ['R13', 'Y → Y（乘数反馈）', '反馈', '+', '多期', '0 < c1+b1 < 1；≥1 不稳定'],
            ['R14', '低 Y → 价格下行 → M/P↑ → i↓ → Y↑', '反馈（IS-LM 外）', '自动调整', '数年', '通缩使实际债务负担上升（03.4）'],
            ['R15', 'i = 0 → LM 变水平', '约束', '—', '—', '现金利率为 0；ECB 于 2019-09-12 宣布把存款便利利率降到 −0.50%（ECB 新闻稿），下限不一定恰好为 0（本课不展开）']
          ], '“期限”一列都是示意量级（数个季度、一年左右），不是实证估计；本课没有给出任何经验滞后的来源。'),
          { type: 'details', summary: '展开：本课没有解释的东西', blocks: [ltable('', ['现象', '去哪里学'], [['通胀与失业的权衡', '03.2、03.4'], ['预期与前瞻指引', '05.4'], ['金融摩擦与信贷紧缩', '02.4、02.5'], ['汇率与资本流动', '06.4'], ['财政可持续性', '07.2'], ['长期增长', '04 章（长期增长）'], ['供给冲击', '03.3']])] }
        ] },

      /* ===================== 9 cases ===================== */
      { id: 'cases', title: '现实案例：两段带日期的美国数据', lead: '把模型对应到现实，但只使用已核实的数字，并写明对应的局限。',
        blocks: [
          { type: 'chart', title: '1979–1982：联邦基金利率与失业率（逐月）', question: '在 1980–82 年，政策利率的大幅上升与失业率的上升是否方向一致？能否因此证明货币紧缩“导致”失业上升？',
            w: 760, h: 420,
            x: { min: 1979.5, max: 1983.2, label: '年份', digits: 0, ticks: 4 }, y: { min: 0, max: 22, label: '%', digits: 0, ticks: 6 },
            vlines: [{ x: 1979 + 9 / 12, label: '1979-10' }, { x: 1981.5, label: '1981-07' }],
            series: [
              { id: 'ff', label: '联邦基金利率', pts: FF1, labelAt: 'end', labelDy: 24, info: { what: 'FRED FEDFUNDS，月均，%，未季调；1979-07 至 1983-01 的全部 43 个月。', how: '相邻月份用直线连接。图中可以看到 1980 年的两次大波动：1980-04 17.61 → 1980-07 9.03 → 1981-01 19.08。', assumption: '名义利率；当时通胀数据本课未验证，因此不能据此推断实际利率。', example: '1979-10 13.77；1980-04 17.61；1980-07 9.03；1981-06 19.10（本窗口最高）；1981-12 12.37；1982-12 8.95。', counter: '名义利率下降不等于政策放松，要与通胀对照（本课未取得通胀数据）。' } },
              { id: 'un', label: '失业率', pts: UN1, color: 'var(--c1)', labelAt: 'start', labelDy: 20, info: { what: 'FRED UNRATE，季调，%；1979-07 至 1983-01 的全部月份。', how: '起点 1979-07 为 5.7；1980-07 升到 7.8，1980-08 至 1981-08 在 7.2–7.7 之间徘徊（1981-07 为 7.2），之后上升到 1982-11 与 12 月的 10.8（窗口最高）。', assumption: '随季调与年度修订可能轻微变化。', example: '1981-07 7.2 → 1982-11 10.8，上升 3.6 个百分点（起点 1981-07 只是为了与题目对应，窗口内并非失业率的最低点：1979 年各月更低）。', counter: '这一上升期同期还有其他冲击；衰退的起止日期本课未核实。' } }
            ],
            caption: '来源：FRED FEDFUNDS、UNRATE（链接见页尾“来源”），访问日期 2026-12-05。单位：%。逐月数据，窗口 1979-07 至 1983-01，相邻月份直线连接；数据可能被修订。' },
          { type: 'text', paragraphs: ['**IS-LM 对应**：政策利率版里 LM 大幅上移（ī↑）→ i↑ → I↓（投资中对利率敏感的部分）→ Y↓、失业↑。数据方向与此一致。', '**但这不是证明**：一致不等于因果。本课没有验证通胀数据（所以不知道实际利率究竟多高），也没有验证当时的政策操作细节、信贷管制、财政变动的量级、汇率与油价等同期冲击。因此这里只做“方向一致”的模型对应，并可作“紧货币 + 财政不紧缩 → 高利率”的教学示例（财政松的量级未验证，不能当作事实）。'] },
          { type: 'chart', title: '2008–2010：零利率与失业率', question: '政策利率到 0 之后，失业率为什么仍然上升到 10%？IS-LM 能解释什么、不能解释什么？',
            w: 760, h: 420,
            x: { min: 2008.5, max: 2011.1, label: '年-月', digits: 1, ticks: 5, fmt: v => { const m = Math.round(v * 12), y = Math.floor(m / 12); return y + '-' + String(m - y * 12 + 1).padStart(2, '0'); } }, y: { min: -1, max: 11, label: '%', digits: 0, ticks: 6 },
            series: [
              { id: 'ff2', label: '联邦基金有效利率', pts: FF2, labelAt: 'end', labelDy: -12, info: { what: 'FRED FEDFUNDS 月均，%：2008-07 至 2010-12 的全部月份。', how: '2008-09 1.81；2008-10 0.97；2008-11 0.39；2008-12 0.16；之后贴着零线：2009 年各月在 0.12 到 0.22 之间，2010 年各月在 0.11 到 0.20 之间。', assumption: '2011 年及以后本课未使用，也未核实零利率何时结束。', counter: '零下限的存在不等于利率恰好为 0，有效利率可略高于下限。' } },
              { id: 'un2', label: '失业率（季调）', pts: UN2, color: 'var(--c1)', labelAt: 'end', labelDy: 30, info: { what: 'FRED UNRATE，季调，%：2008-07 至 2010-12 的全部月份。', how: '2008-12 7.3；2009-02 8.3；2009-10 10.0；2010-12 9.3。', example: '10.0（2009-10）为 2008-07 至 2010-12 窗口内的最高点。', counter: '窗口之外是否有更高点本课未核实，“峰值”仅限此窗口。' } }
            ],
            vlines: [{ x: 2008 + 8 / 12, label: '2008-09' }, { x: 2008.96, label: 'FOMC 12-16' }],
            caption: '来源：FRED FEDFUNDS、UNRATE（同上，访问 2026-12-05），逐月数据，窗口 2008-07 至 2010-12；虚线竖线为 2008-12-16 FOMC 声明日；声明见页尾“来源”（Federal Reserve 2008-12-16 FOMC 声明）。贴近零线的那条线就是 2009–2010 年的“零利率”（纵轴下端留出 −1 的空白，让它不被坐标轴盖住）。' },
          { type: 'callout', tone: 'data', title: '已核实的事实（2008-12-16）', paragraphs: ['FOMC 把联邦基金目标利率设为 0–¼%，并写道 “weak economic conditions are likely to warrant exceptionally low levels of the federal funds rate for some time”；同一声明还写道 “the Federal Reserve will purchase large quantities of agency debt and mortgage-backed securities”。来源：federalreserve.gov 新闻稿，访问 2026-12-05。'] },
          { type: 'text', paragraphs: ['**IS-LM 对应**（按模型叙述，本课没有核实各部门的数据）：若私人需求下滑，表现为 IS 左移；政策利率触到下限；LM 水平段使“增加货币量”在利率层面失效；只要央行把 i 钉在 0，财政扩张使 IS 右移而没有利率挤出（对应例 C 的逻辑）。', '**局限**：2008-12-16 的 FOMC 声明重申（原文为“As previously announced, …”，即前文已宣布）Fed “will purchase large quantities of agency debt and mortgage-backed securities”（购买大量机构债与抵押贷款支持证券，即 QE 型操作），并预告低利率将持续 “for some time”（前瞻指引）；IS-LM 只含短期利率，无法描述这两种工具。乘数估计范围极大且依赖识别方法；银行与信用问题（02.4–02.5）可能使 IS 对 i 的反应变弱（本课未核实）。**不要用本案例得出“财政乘数等于某个数”。**'] },
          { type: 'details', summary: '展开：财政刺激的评估数字——部分验证（二手）', blocks: [{ type: 'callout', tone: 'note', paragraphs: ['国会预算办公室 (CBO) 对 2009 年美国复苏与再投资法案 (ARRA) 有事后评估（2015-02-20 发布，针对 2014 年）。据搜索结果摘要转述：2009–2019 预算影响“接近 8400 亿美元”，2014 年使实际 GDP 增加“一小部分至 0.2%”，全职等价就业“微量至 20 万”；其对 2013 年的前一版估计为 GDP +0.1% 至 +0.4%。**本课未能直接打开 CBO 页面核对原文，上述数字只是二手转述，不应作为已核实事实引用。**', '本课同样没有核实 ARRA 的签署日期、原始规模、零利率结束日、州与地方政府同期紧缩的抵消作用，所以这里不陈述。'] }] }
        ] },

      /* ===================== 10 limits ===================== */
      { id: 'limits', title: '误解、反例与模型的边界', lead: '十个最容易出错的地方，以及 IS-LM 省略掉的东西。',
        blocks: [
          ltable('十个常见误解', ['误解', '纠正'], [
            ['IS 是需求曲线、LM 是供给曲线', 'IS 和 LM 都是均衡条件的轨迹，不是供需曲线。'],
            ['LM 总是向上倾斜', '政策利率版水平；零下限处有水平段；规则版斜率由 φ 决定（φ 较小时介于两者之间，φ 较大时比经典 LM 更陡）。'],
            ['货币扩张降 i，所以“钱便宜”', '短期政策利率不等于长端或信贷利率；风险溢价可抵消（02.4）。'],
            ['挤出总是发生', '央行钉住 i（含把 i 钉在 0）时为零；经典版里扩张未把 Y 推过 LM 拐点时也为零；也存在挤入（加速器 b1 > 0）。'],
            ['IS-LM 能预测价格或通胀', '价格固定，模型不预测通胀。'],
            ['i 就是实际利率', '这只是预期通胀为 0 的简化；一般 r = i − π^e 才进入 I。'],
            ['零下限下货币政策完全无效', '只是常规降息无效；QE、前瞻指引、通胀目标调整可能有效（07.3、05.4）。'],
            ['均衡就是现实', '模型是比较静态；调整需要时间（见 E8），价格与预期也在变。'],
            ['ΔM 一定增加 M/P', '若 P 随之上升（接近满产），M/P 不变；本课价格固定。'],
            ['斜率符号：IS 向上或 LM 向下', 'IS 在 (Y, i) 平面向下，经典 LM 向上；若 b2=0，IS 垂直，货币政策无效，财政乘数为 α 且无挤出。']
          ]),
          { type: 'callout', tone: 'identity', paragraphs: ['Y = C + I + G 是恒等式（均衡时成立）；IS 与 LM 是均衡条件；C、I、L 是行为假设；真实数据只能检验后者。四类陈述要分开说。'] },
          { type: 'callout', tone: 'counter', title: '在什么情况下 IS-LM 会失效？', paragraphs: ['接近满产：产出不再随需求扩张，价格上升。预期通胀不再为 0：实际利率与名义利率分开。金融危机：风险溢价与信贷渠道改变 IS 对 i 的反应。开放经济：汇率与净出口进入 IS。长期：资本积累与技术进步。']}
        ] }
    ],
    quiz: [
      { q: '示意参数：c0=200，c1=0.6，T=200，G=300，b0=400，b1=0.1，b2=20，政策利率 ī=4%。均衡 Y* 是多少？', answer: 2333.33, tol: 0.05, unit: '', type: '计算', why: 'Y = (A − b2·ī)/(1−c1−b1) = (780 − 80)/0.3 = 2333.33。', section: 'is' },
      { q: '同上，ī 不变，ΔG = +60，Y 变化多少？', answer: 200, tol: 0.05, unit: '', type: '计算', why: 'α = 1/0.3 = 3.33，ΔY = 3.33 × 60 = 200。若是经典 LM（i = 0.02Y − 42）则只有 85.71，因为 i 上升挤出了投资。', section: 'eq' },
      { q: '同上，减税 ΔT = −60（政策利率版）对 Y 的影响是多少？', answer: 120, tol: 0.05, unit: '', type: '计算', why: 'ΔA = c1×60 = 36，ΔY = 3.333×36 = 120；税乘数 c1·α = 2，小于支出乘数 3.33。', section: 'eq' },
      { q: '经典版例 B：ΔG=+60 后，相对固定 i 的乘数效应（200），被挤出多少？', answer: 114.29, tol: 0.05, unit: '', type: '计算', why: '实际 ΔY = 85.71，挤出 = 200 − 85.71 = 114.29，占 57.1%。', section: 'eq' },
      { q: '央行把政策利率从 4% 降到 3%，其他不变，Y 如何变化？', options: ['+33.3', '+66.67', '+200', '不变'], answer: 1, type: '场景', why: 'ΔY = α·b2·Δ = 3.333×20×1 = 66.67，Y 升到 2400。', section: 'eq' },
      { q: '财政紧缩（G↓）+ 货币扩张（M/P↑）同时发生，Y 与构成可能怎样？', options: ['Y 一定下降', 'Y 可以不变，G 减少、I 增加', 'Y 一定上升', 'I 一定下降'], answer: 1, type: '场景', why: '例 B4：ΔG=−60 且 M/P=900，Y 不变（2314.29），i 降到 1.286，I 增加 60。这就是政策组合：同一 Y 的构成不同。', section: 'eq' },
      { q: '为什么政策利率版的 LM 是一条水平线？', options: ['货币需求与利率无关', '央行以利率规则为目标并内生调整 M', '价格水平固定', '债券价格不变'], answer: 1, type: '解释', why: '央行把 i 钉在 ī，需要多少 M 就供给多少 M，所以对任何 Y，i 都等于 ī。', section: 'lm' },
      { q: '为什么投资对利率越不敏感（b2 越小），IS 越陡？', options: ['乘数变小了', '斜率为 −(1−c1−b1)/b2，需要更大的 i 变化才能抵消 Y 的变化', 'IS 与 LM 的斜率相同', '利率不再影响 C'], answer: 1, type: '解释', why: 'di/dY = −(1−c1−b1)/b2，b2 越小，同样的 ΔY 对应更大的 i 变化，所以曲线越陡。', section: 'is' },
      { q: '图表阅读：IS 因信心崩塌左移，且央行已把 i 降到 0并承诺保持在 0。此时财政扩张的乘数是多少？为何不被挤出？', options: ['小于 α，因为 i 会上升', '等于 α，因为央行不加息，i 被钉在 0', '等于 1', '为 0，因为 IS 垂直'], answer: 1, type: '图表阅读', why: '零下限下 i 被钉在 0，财政扩张不会推高利率，所以乘数就是 α，没有挤出（例 C：ΔG=210 补足缺口 700）。前提是央行把 i 保持在 0；若是 M 固定的经典 LM 且 ΔG 把 Y 推过拐点，就不再成立（ΔG=210 时 Y=2185.71，i=1.71）。', section: 'zlb' },
      { q: '例 C：b0 降到 100 时，目标 Y_n=2300 需要的利率约为多少？', answer: -10.5, tol: 0.05, unit: '%', type: '计算', why: '需要 i = (480 − 0.3×2300)/20 = −10.5%，低于 0，不可行。零下限下 Y=1600。', section: 'zlb' },
      { q: '下列哪一项不是财政扩张不被挤出的情形？', options: ['央行钉住政策利率', '处于零下限且央行把 i 保持在 0', '央行固定 M、LM 向上倾斜且离零下限很远', '产能闲置且央行顺应'], answer: 2, type: '反例', why: '经典版 LM 且央行不顺应时，G↑ 使 Y↑、M^d↑、i↑，I 被挤出。其余三种情形（零下限须以央行把 i 保持在 0 为前提）利率不会因财政扩张上升。', section: 'eq' },
      { q: 'IS-LM 对价格水平的假设是什么？它在什么情况下失效？', options: ['价格可变，随时出清', '价格固定；接近满产或通胀变化时失效', '价格等于 1', '价格与利率成正比'], answer: 1, type: '概念', why: '本课价格固定、产能闲置；接近满产、通胀预期变化时需要价格调整（03.4）。', section: 'limits' },
      { q: '数据解读：1981-07 联邦基金约 19.0%、失业 7.2%（起点只是题目设定），到 1982-12 失业 10.8%。能否据此证明紧缩货币“导致”失业上升？', options: ['可以，两者方向一致', '不能：只能说方向一致，还需识别其他冲击、实际利率与滞后', '可以，因为 FRED 是官方数据', '不能，因为数据不可靠'], answer: 1, type: '数据解读', why: '相关不等于因果。本课没有验证通胀、财政量级、其他冲击与滞后，所以只能说方向一致。', section: 'cases' },
      { q: '把名义利率与实际利率分开后，投资应取决于哪一个？IS-LM 的简化是什么？', options: ['名义利率；预期通胀等于通胀', '实际利率；IS-LM 令预期通胀为 0，使 i = r', '实际利率；IS-LM 令 i 恒为 0', '都不取决于'], answer: 1, type: '概念', why: '投资取决于实际利率 r = i − π^e。IS-LM 简化为 π^e=0，所以 i=r，这是简化而非事实。', section: 'invest' },
      { q: '例 D：ΔG=+60，c1+b1=0.7，从 Y_0=2333.33 出发，Y_1 是多少？', answer: 2393.33, tol: 0.05, unit: '', type: '计算', why: 'Y* = 2533.33，Y_1 = 2533.33 − 200×0.7 = 2393.33，每期缩小 30% 缺口。', section: 'dyn' }
    ],
    sources: [
      { label: 'FRED：联邦基金有效利率（FEDFUNDS）', url: 'https://fred.stlouisfed.org/data/FEDFUNDS.txt', note: '月均，%，未季调；访问 2026-12-05（另于 fredgraph.csv 重新下载核对）；用到 1979-07 至 1983-01、2008-07 至 2010-12 的全部月份；可能被修订' },
      { label: 'FRED：失业率（UNRATE）', url: 'https://fred.stlouisfed.org/data/UNRATE.txt', note: '季调，%；访问 2026-12-05（另于 fredgraph.csv 重新下载核对）；用到同样两个窗口的全部月份；随季调与年度修订可能轻微变化' },
      { label: 'ECB：2019-09-12 货币政策决定新闻稿', url: 'https://www.ecb.europa.eu/press/pr/date/2019/html/ecb.mp190912~08de50b4d2.en.html', note: '已核实，访问 2026-12-05；原文：“The interest rate on the deposit facility will be decreased by 10 basis points to -0.50%”；页面未写生效日，故只引用 2019-09-12 的决定' },
      { label: 'Federal Reserve：2008-12-16 FOMC 声明', url: 'https://www.federalreserve.gov/newsevents/pressreleases/monetary20081216b.htm', note: '已核实，访问 2026-12-05；引用了目标区间 0 到 ¼%、“exceptionally low levels … for some time”、“purchase large quantities of agency debt and mortgage-backed securities”' },
      { label: 'CBO：ARRA 2014 评估（部分验证，二手）', url: 'https://cbo.gov/publication/49958', note: '页面未能直接打开，数字仅来自搜索摘要，不作为事实陈述' },
      { label: 'CBO：ARRA 2013 评估（部分验证，二手）', url: 'https://cbo.gov/publication/45122', note: '同上' }
    ],
    related: [
      { id: '02.4', why: '风险溢价使 IS 用 i + x（最重要的延伸）' }, { id: '02.5', why: '金融危机' }, { id: '03.2', why: '菲利普斯曲线：价格如何调整' }, { id: '03.3', why: '预期与供给冲击' }, { id: '03.4', why: '价格调整进入 IS-LM' },
      { id: '05.1', why: '预期与期限结构' }, { id: '05.4', why: '前瞻指引与预期' }, { id: '06.4', why: '开放经济：汇率进入 IS' }, { id: '07.2', why: '政府债务与李嘉图等价' }, { id: '07.3', why: 'QE 与非常规政策' }
    ]
  });
})();
