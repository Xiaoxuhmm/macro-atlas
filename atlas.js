/* Macro Atlas engine: renders declarative lesson objects (see docs/AUTHORING.md).
   No dependencies. Dark theme only (tokens in atlas.css). */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const LESSONS = {};
  const Atlas = (window.Atlas = { lessons: LESSONS, register(l) { LESSONS[l.id] = l; }, fmt, blocks: {} });

  /* ---------- helpers ---------- */
  function fmt(x, d = 1) {
    if (x === null || x === undefined || Number.isNaN(x) || !Number.isFinite(x)) return '—';
    const v = Number(x).toFixed(d);
    return (v === '-0' || /^-0\.0*$/.test(v)) ? v.slice(1) : v;
  }
  function h(tag, cls, text, parent) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) rich(e, text);
    if (parent) parent.append(e);
    return e;
  }
  // **bold** and `code` only; everything else is plain text (no HTML injection)
  function rich(el, text) {
    String(text).split(/(\*\*[^*]+\*\*|`[^`]+`)/).forEach(part => {
      if (!part) return;
      if (part.startsWith('**')) { const b = document.createElement('strong'); b.textContent = part.slice(2, -2); el.append(b); }
      else if (part.startsWith('`')) { const c = document.createElement('code'); c.textContent = part.slice(1, -1); el.append(c); }
      else el.append(document.createTextNode(part));
    });
  }
  function s(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.append(e);
    return e;
  }
  function textW(str, size) { // estimated rendered width (CJK = 1em, latin ≈ .56em)
    let w = 0;
    for (const ch of String(str)) w += /[⺀-鿿＀-￯　-〿]/.test(ch) ? 1 : 0.56;
    return w * size;
  }
  function wrapLines(str, size, maxW) { // wrap on explicit \n then by width
    const out = [];
    String(str).split('\n').forEach(seg => {
      let cur = '';
      for (const ch of seg) {
        if (textW(cur + ch, size) > maxW && cur) { out.push(cur); cur = ch; } else cur += ch;
      }
      out.push(cur);
    });
    return out;
  }
  function svgText(parent, x, y, str, size, cls, anchor) {
    const t = s('text', { x, y, 'font-size': size, 'text-anchor': anchor || 'middle', class: cls || '' }, parent);
    t.textContent = str; return t;
  }
  function multiText(parent, cx, cy, lines, size, cls, lh) {
    lh = lh || size * 1.25;
    const y0 = cy - (lines.length - 1) * lh / 2;
    return lines.map((ln, i) => svgText(parent, cx, y0 + i * lh + size * 0.35, ln, size, cls));
  }

  const NODE_KINDS = { actor: '主体/部门', market: '市场', var: '变量', stock: '存量', policy: '政策', shock: '冲击', outcome: '结果' };
  const EDGE_KINDS = { money: '资金/付款', real: '实物/服务/要素', causal: '行为因果', identity: '核算恒等式', policy: '政策传导', feedback: '反馈', measure: '度量/观测（非因果）' };

  /* ---------- info panel ---------- */
  const FIELDS = [['what', '是什么'], ['how', '怎么运作'], ['formula', '公式'], ['sign', '方向/符号'], ['horizon', '时间尺度'],
    ['assumption', '前提假设'], ['example', '例子'], ['counter', '反例/例外'], ['pitfall', '常见误解']];
  function fillPanel(panel, item, ctx) {
    panel.replaceChildren();
    if (!item) { h('p', 'muted', ctx.hint || '点击图中的方框或箭头，查看它自己的解释。', panel); return; }
    const info = item.info || {};
    h('h4', null, info.title || item.label || item.id, panel);
    if (ctx.kindLabel) h('span', 'chip', ctx.kindLabel, panel);
    FIELDS.forEach(([k, name]) => {
      if (!info[k]) return;
      const row = h('div', 'prow', null, panel);
      h('b', null, name, row);
      const v = h('span', k === 'formula' ? 'mono' : null, info[k], row);
    });
    if (ctx.links && ctx.links.length) {
      const row = h('div', 'plinks', null, panel);
      ctx.links.forEach(l => { const b = h('button', null, l.text, row); b.type = 'button'; b.onclick = l.fn; });
    }
    if (item.goto) {
      const b = h('button', 'goto', '跳到对应章节 →', panel); b.type = 'button';
      b.onclick = () => jumpTo(item.goto);
    }
  }
  function jumpTo(id) {
    const t = document.getElementById('sec-' + id) || document.getElementById(id);
    if (t) { t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  }

  /* ---------- controls (sliders) ---------- */
  function buildControls(parent, controls, onChange) {
    const vals = {}, inputs = {};
    const wrap = h('div', 'controls', null, parent);
    controls.forEach(c => {
      vals[c.id] = c.value;
      const l = h('label', 'ctl', null, wrap);
      const head = h('span', 'ctlhead', null, l);
      const name = h('span', null, c.label, head);
      const val = h('output', null, null, head);
      const i = h('input', null, null, l); i.type = 'range'; i.min = c.min; i.max = c.max; i.step = c.step || 1; i.value = c.value;
      i.setAttribute('aria-label', c.label);
      const show = () => { val.textContent = fmt(+i.value, c.digits != null ? c.digits : (String(c.step || 1).includes('.') ? String(c.step).split('.')[1].length : 0)) + (c.unit || ''); };
      i.oninput = () => { vals[c.id] = +i.value; show(); onChange(vals); };
      inputs[c.id] = { i, show, def: c.value };
      show();
      if (c.help) h('small', 'muted', c.help, l);
    });
    if (!controls.length) { wrap.style.display = 'none'; return vals; }
    const reset = h('button', 'reset', '重置参数', wrap); reset.type = 'button';
    reset.onclick = () => { for (const k in inputs) { inputs[k].i.value = inputs[k].def; vals[k] = inputs[k].def; inputs[k].show(); } onChange(vals); };
    return vals;
  }
  function readouts(parent) {
    const box = h('div', 'readouts', null, parent);
    return list => {
      box.replaceChildren();
      (list || []).forEach(r => {
        const d = h('div', 'ro' + (r.tone ? ' ' + r.tone : ''), null, box);
        h('small', null, r.label, d); h('strong', null, (typeof r.value === 'number' ? fmt(r.value, r.digits != null ? r.digits : 1) : r.value) + (r.unit || ''), d);
        if (r.note) h('small', 'muted', r.note, d);
      });
    };
  }

  /* ---------- diagram ---------- */
  let uid = 0;
  function clipToBox(from, to, node, gap) { // point on node's rect border along line from→to (from is node center)
    const hw = node.w / 2 + gap, hh = node.h / 2 + gap;
    const dx = to[0] - from[0], dy = to[1] - from[1];
    if (!dx && !dy) return from;
    const t = Math.min(dx ? hw / Math.abs(dx) : Infinity, dy ? hh / Math.abs(dy) : Infinity);
    return [from[0] + dx * t, from[1] + dy * t];
  }
  function diagram(parent, spec) {
    const id = 'd' + (++uid);
    const blk = h('figure', 'fig', null, parent);
    if (spec.title) h('h3', null, spec.title, blk);
    if (spec.question) h('p', 'question', '要回答的问题：' + spec.question, blk);
    const W = spec.w || 720, H = spec.h || 440;
    const cols = h('div', 'figgrid', null, blk);
    const left = h('div', 'figmain', null, cols);
    const panel = h('aside', 'panel', null, cols); panel.setAttribute('aria-live', 'polite');
    let ro = null, vals = {};
    const onCtl = v => { vals = v; apply(); };
    if (spec.controls) { vals = buildControls(left, spec.controls, onCtl); ro = readouts(left); }
    let layerBar = null, layer = spec.defaultLayer || (spec.layers && spec.layers[0].id);
    if (spec.layers) {
      layerBar = h('div', 'layers', null, left);
      spec.layers.forEach(L => {
        const b = h('button', null, L.label, layerBar); b.type = 'button'; b.dataset.layer = L.id;
        b.onclick = () => { layer = L.id; sel = null; applyLayer(); applyStyle(); fillPanel(panel, null, { hint: L.hint }); };
      });
    }
    const scroller = h('div', 'svgwrap', null, left);
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'dgm', role: 'group', 'aria-label': spec.title || '图' }, scroller);
    svg.style.setProperty('--minw', Math.min(W, 760) + 'px'); h('p', 'swipe', '← 图较宽，可左右滑动 →', left);
    // markers
    const defs = s('defs', null, svg);
    Object.keys(EDGE_KINDS).forEach(k => {
      const m = s('marker', { id: `${id}-ah-${k}`, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 11, markerHeight: 11, markerUnits: 'userSpaceOnUse', orient: 'auto-start-reverse' }, defs);
      s('path', { d: 'M0,0 L10,5 L0,10 z', class: 'ah ah-' + k }, m);
    });
    (spec.zones || []).forEach(z => { // background grouping boxes
      const g = s('g', { class: 'zone' }, svg);
      s('rect', { x: z.x, y: z.y, width: z.w, height: z.h, rx: 14 }, g);
      if (z.label) svgText(g, z.x + 12, z.y + 18, z.label, 13, 'zlabel', 'start');
    });
    const gE = s('g', { class: 'edges' }, svg), gN = s('g', { class: 'nodes' }, svg);
    const nodes = {}, edges = {};
    const FS = spec.fontSize || 15;
    spec.nodes.forEach(n => {
      const lines = wrapLines(n.label, FS, (n.w || 150) - 16);
      const subLines = n.sub !== undefined ? wrapLines(n.sub || ' ', FS - 3, (n.w || 150) - 12) : [];
      const w = n.w || Math.max(88, Math.ceil(Math.max(...lines.map(l => textW(l, FS))) + 24));
      const hgt = n.h || Math.max(44, lines.length * FS * 1.3 + subLines.length * (FS - 3) * 1.25 + 16);
      const nn = Object.assign({}, n, { w, h: hgt });
      const g = s('g', { class: `node k-${n.kind || 'var'}`, 'data-id': n.id, 'data-kind': 'node', role: 'button', tabindex: 0, 'aria-label': n.label.replace(/\n/g, ' ') }, gN);
      s('rect', { x: n.x - w / 2, y: n.y - hgt / 2, width: w, height: hgt, rx: 9 }, g);
      const total = lines.length * FS * 1.3 + subLines.length * (FS - 3) * 1.25;
      const top = n.y - total / 2;
      const lt = lines.map((ln, i) => svgText(g, n.x, top + (i + 0.5) * FS * 1.3 + FS * 0.3, ln, FS, 'nl'));
      const st = subLines.map((ln, i) => svgText(g, n.x, top + lines.length * FS * 1.3 + (i + 0.5) * (FS - 3) * 1.25 + (FS - 3) * 0.3, ln, FS - 3, 'ns'));
      nodes[n.id] = { spec: nn, g, lt, st, sub0: n.sub };
      const act = () => select({ type: 'node', id: n.id });
      g.onclick = act; g.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); act(); } };
    });
    (spec.edges || []).forEach(e => {
      const a = nodes[e.from], b = nodes[e.to];
      if (!a || !b) throw new Error(`diagram ${spec.title}: edge ${e.id} references missing node`);
      const kind = e.kind || 'causal';
      const g = s('g', { class: `edge e-${kind}`, 'data-id': e.id, 'data-kind': 'edge', role: 'button', tabindex: 0, 'aria-label': `${a.spec.label.replace(/\n/g, ' ')} → ${b.spec.label.replace(/\n/g, ' ')}：${e.label || ''}` }, gE);
      const A = [a.spec.x, a.spec.y], B = [b.spec.x, b.spec.y];
      let via = e.via ? e.via.slice() : [];
      let d, lp;
      if (e.bend && !via.length) {
        const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1;
        via = [[mx - dy / L * e.bend * 2, my + dx / L * e.bend * 2]];
        const p0 = clipToBox(A, via[0], a.spec, 3), p1 = clipToBox(B, via[0], b.spec, 5);
        d = `M${p0[0]},${p0[1]} Q${via[0][0]},${via[0][1]} ${p1[0]},${p1[1]}`;
        lp = [(p0[0] + 2 * via[0][0] + p1[0]) / 4, (p0[1] + 2 * via[0][1] + p1[1]) / 4];
      } else {
        const p0 = clipToBox(A, via[0] || B, a.spec, 3), p1 = clipToBox(B, via.length ? via[via.length - 1] : A, b.spec, 5);
        const pts = [p0, ...via, p1];
        d = 'M' + pts.map(p => p[0] + ',' + p[1]).join(' L');
        // label position along polyline at fraction labelAt (default .5)
        const segs = []; let tot = 0;
        for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(l); tot += l; }
        let want = tot * (e.labelAt != null ? e.labelAt : 0.5), i = 0;
        while (i < segs.length - 1 && want > segs[i]) { want -= segs[i]; i++; }
        const f = segs[i] ? want / segs[i] : 0;
        lp = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f];
      }
      lp = [lp[0] + (e.dx || 0), lp[1] + (e.dy || 0)];
      s('path', { d, class: 'hit' }, g);
      const path = s('path', { d, class: 'line', 'marker-end': `url(#${id}-ah-${kind})` }, g);
      if (kind === 'identity' || kind === 'measure') path.setAttribute('stroke-dasharray', '6 4');
      const lg = s('g', { class: 'elabel' }, g);
      const lsz = FS - 2, lw = textW(e.label || '', lsz) + 10;
      const bg = s('rect', { x: lp[0] - lw / 2, y: lp[1] - lsz * 0.75, width: lw, height: lsz * 1.5, rx: 4 }, lg);
      const lt = svgText(lg, lp[0], lp[1] + lsz * 0.35, e.label || '', lsz, 'el');
      if (!e.label) lg.setAttribute('display', 'none');
      edges[e.id] = { spec: e, g, path, lt, bg, lg, lp };
      const act = () => select({ type: 'edge', id: e.id });
      g.onclick = act; g.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); act(); } };
    });
    // legend
    const usedN = [...new Set(spec.nodes.map(n => n.kind || 'var'))], usedE = [...new Set((spec.edges || []).map(e => e.kind || 'causal'))];
    const leg = h('div', 'legend', null, left);
    usedN.forEach(k => { const i = h('span', 'lg n-' + k, NODE_KINDS[k], leg); });
    usedE.forEach(k => { const i = h('span', 'lg e-' + k, EDGE_KINDS[k], leg); });
    if (spec.caption) h('p', 'caption', spec.caption, blk);

    let sel = null, dyn = { nodes: {}, edges: {} };
    function visibleEdge(e) { return !spec.layers || !e.layers || e.layers.includes(layer); }
    function visibleNode(n) { return !spec.layers || !n.layers || n.layers.includes(layer); }
    function applyLayer() {
      if (layerBar) [...layerBar.children].forEach(b => b.classList.toggle('active', b.dataset.layer === layer));
      for (const k in edges) edges[k].g.style.display = visibleEdge(edges[k].spec) ? '' : 'none';
      for (const k in nodes) nodes[k].g.style.display = visibleNode(nodes[k].spec) ? '' : 'none';
    }
    function applyStyle() {
      const adj = new Set(), adjE = new Set();
      if (sel && sel.type === 'node') Object.values(edges).forEach(e => { if (visibleEdge(e.spec) && (e.spec.from === sel.id || e.spec.to === sel.id)) { adjE.add(e.spec.id); adj.add(e.spec.from); adj.add(e.spec.to); } });
      if (sel && sel.type === 'edge') { adjE.add(sel.id); adj.add(edges[sel.id].spec.from); adj.add(edges[sel.id].spec.to); }
      svg.classList.toggle('has-sel', !!sel);
      for (const k in nodes) {
        const n = nodes[k], d = dyn.nodes[k] || {};
        n.g.classList.toggle('sel', !!sel && sel.type === 'node' && sel.id === k);
        n.g.classList.toggle('adj', adj.has(k));
        ['good', 'bad', 'warn'].forEach(t => n.g.classList.toggle('tone-' + t, d.tone === t));
        n.g.classList.toggle('off', d.active === false);
        n.st.forEach((t, i) => { if (d.sub != null && i === 0) t.textContent = d.sub; });
      }
      for (const k in edges) {
        const e = edges[k], d = dyn.edges[k] || {};
        e.g.classList.toggle('sel', !!sel && sel.type === 'edge' && sel.id === k);
        e.g.classList.toggle('adj', adjE.has(k));
        e.g.classList.toggle('off', d.active === false);
        e.path.style.strokeWidth = d.width ? d.width : '';
        if (d.label != null) { e.lt.textContent = d.label; const lw = textW(d.label, FS - 2) + 10; e.bg.setAttribute('width', lw); e.bg.setAttribute('x', e.lp[0] - lw / 2); e.lg.setAttribute('display', d.label ? '' : 'none'); }
      }
    }
    function select(it) {
      sel = it; applyStyle();
      if (!it) { fillPanel(panel, null, {}); return; }
      if (it.type === 'node') {
        const n = nodes[it.id].spec;
        const links = [];
        Object.values(edges).forEach(e => {
          if (!visibleEdge(e.spec)) return;
          if (e.spec.to === it.id) links.push({ text: `← ${nodes[e.spec.from].spec.label.replace(/\n/g, '')}：${e.spec.label || ''}`, fn: () => select({ type: 'edge', id: e.spec.id }) });
          if (e.spec.from === it.id) links.push({ text: `→ ${nodes[e.spec.to].spec.label.replace(/\n/g, '')}：${e.spec.label || ''}`, fn: () => select({ type: 'edge', id: e.spec.id }) });
        });
        fillPanel(panel, n, { kindLabel: NODE_KINDS[n.kind || 'var'], links });
      } else {
        const e = edges[it.id].spec, a = nodes[e.from].spec, b = nodes[e.to].spec;
        const item = Object.assign({}, e, { info: Object.assign({ title: `${a.label.replace(/\n/g, '')} → ${b.label.replace(/\n/g, '')}` + (e.label ? `（${e.label}）` : '') }, e.info) });
        fillPanel(panel, item, { kindLabel: EDGE_KINDS[e.kind || 'causal'], links: [{ text: '看起点：' + a.label.replace(/\n/g, ''), fn: () => select({ type: 'node', id: e.from }) }, { text: '看终点：' + b.label.replace(/\n/g, ''), fn: () => select({ type: 'node', id: e.to }) }] });
      }
    }
    function apply() {
      if (spec.compute) {
        const r = spec.compute(vals) || {};
        dyn = { nodes: r.nodes || {}, edges: r.edges || {} };
        if (ro) ro(r.readouts);
        { const m0 = blk.querySelector('.msg'); if (r.message) { if (!m0) h('p', 'msg', null, left); blk.querySelector('.msg').textContent = r.message; } else if (m0) m0.remove(); }
      }
      applyStyle();
    }
    svg.addEventListener('click', ev => { if (ev.target === svg) { select(null); } });
    applyLayer(); apply(); fillPanel(panel, null, {});
    blk._api = { select, setLayer: l => { layer = l; applyLayer(); applyStyle(); }, nodes, edges };
    return blk;
  }

  /* ---------- chart (curves, data series, annotations; optional controls) ---------- */
  function chart(parent, spec) {
    const blk = h('figure', 'fig', null, parent);
    if (spec.title) h('h3', null, spec.title, blk);
    if (spec.question) h('p', 'question', '要回答的问题：' + spec.question, blk);
    const cols = h('div', 'figgrid', null, blk), left = h('div', 'figmain', null, cols), panel = h('aside', 'panel', null, cols);
    let ro = null, vals = {};
    if (spec.controls) { vals = buildControls(left, spec.controls, v => { vals = v; draw(); }); ro = readouts(left); }
    const W = spec.w || 720, H = spec.h || 420, M = { l: 62, r: 22, t: 20, b: 52 };
    const wrap = h('div', 'svgwrap', null, left);
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'dgm chart', role: 'img', 'aria-label': spec.title || '图表' }, wrap);
    if (spec.halo) svg.classList.add('halo');
    svg.style.setProperty('--minw', Math.min(W, 760) + 'px'); h('p', 'swipe', '← 图较宽，可左右滑动 →', left);
    let sel = null, res = null;
    function ticks(min, max, n) { if (!(max - min > 1e-12) || !Number.isFinite(max - min)) return Number.isFinite(min) ? [+min.toFixed(10)] : []; const step0 = (max - min) / n, p = Math.pow(10, Math.floor(Math.log10(step0))), f = step0 / p, st = (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * p; const out = []; for (let v = Math.ceil(min / st) * st, k = 0; v <= max + 1e-9 && k < 200; v += st, k++) out.push(+v.toFixed(10)); return out; }
    function draw() {
      svg.replaceChildren();
      res = spec.compute ? (spec.compute(vals) || {}) : {};
      const series = res.series || spec.series || [], marks = res.marks || spec.marks || [], vl = res.vlines || spec.vlines || [], hl = res.hlines || spec.hlines || [];
      const ext = (ax, get) => { if (spec[ax].min != null && spec[ax].max != null) return [spec[ax].min, spec[ax].max]; let lo = Infinity, hi = -Infinity; series.forEach(sr => sr.pts.forEach(p => { lo = Math.min(lo, get(p)); hi = Math.max(hi, get(p)); })); if (!Number.isFinite(lo) || !Number.isFinite(hi)) { lo = 0; hi = 1; } const pad = hi - lo > 1e-9 ? (hi - lo) * 0.06 : 1; return [spec[ax].min != null ? spec[ax].min : lo - pad, spec[ax].max != null ? spec[ax].max : hi + pad]; };
      const [x0, x1] = ext('x', p => p[0]), [y0, y1] = ext('y', p => p[1]);
      const X = v => M.l + (v - x0) / (x1 - x0) * (W - M.l - M.r), Y = v => H - M.b - (v - y0) / (y1 - y0) * (H - M.t - M.b);
      const clipId = 'c' + (++uid);
      const cp = s('clipPath', { id: clipId }, s('defs', null, svg)); s('rect', { x: M.l, y: M.t, width: W - M.l - M.r, height: H - M.t - M.b }, cp);
      const gg = s('g', { class: 'grid' }, svg);
      ticks(x0, x1, spec.x.ticks || 6).forEach(v => { s('line', { x1: X(v), x2: X(v), y1: M.t, y2: H - M.b }, gg); svgText(gg, X(v), H - M.b + 18, spec.x.fmt ? spec.x.fmt(v) : fmt(v, spec.x.digits != null ? spec.x.digits : 0), 13, 'tick'); });
      ticks(y0, y1, spec.y.ticks || 5).forEach(v => { s('line', { x1: M.l, x2: W - M.r, y1: Y(v), y2: Y(v) }, gg); svgText(gg, M.l - 8, Y(v) + 4, spec.y.fmt ? spec.y.fmt(v) : fmt(v, spec.y.digits != null ? spec.y.digits : 0), 13, 'tick', 'end'); });
      s('rect', { x: M.l, y: M.t, width: W - M.l - M.r, height: H - M.t - M.b, class: 'frame' }, svg);
      if (y0 < 0 && y1 > 0) s('line', { x1: M.l, x2: W - M.r, y1: Y(0), y2: Y(0), class: 'zero' }, svg);
      svgText(svg, (M.l + W - M.r) / 2, H - 10, spec.x.label || '', 14, 'axl');
      const yl = svgText(svg, 16, (M.t + H - M.b) / 2, spec.y.label || '', 14, 'axl'); yl.setAttribute('transform', `rotate(-90 16 ${(M.t + H - M.b) / 2})`);
      const body = s('g', { 'clip-path': `url(#${clipId})` }, svg);
      vl.forEach(v => { s('line', { x1: X(v.x), x2: X(v.x), y1: M.t, y2: H - M.b, class: 'ref' }, body); if (v.label) svgText(body, X(v.x) + 4, M.t + 14, v.label, 12, 'reflabel', 'start'); });
      hl.forEach(v => { s('line', { x1: M.l, x2: W - M.r, y1: Y(v.y), y2: Y(v.y), class: 'ref' }, body); if (v.label) { if (v.x != null) svgText(body, X(v.x), Y(v.y) - 5, v.label, 12, 'reflabel', 'start'); else svgText(body, W - M.r - 4, Y(v.y) - 5, v.label, 12, 'reflabel', 'end'); } });
      (res.bands || spec.bands || []).forEach(b => { s('rect', { x: X(b.x0), y: M.t, width: Math.max(0, X(b.x1) - X(b.x0)), height: H - M.t - M.b, class: 'band' + (b.strong ? ' strong' : '') }, body); if (b.label) svgText(body, X((b.x0 + b.x1) / 2), M.t + 14, b.label, 12, 'reflabel'); });
      const lblGroup = s('g', null, svg);
      series.forEach((sr, i) => {
        const g = s('g', { class: 'series' + (sel === 's:' + sr.id ? ' sel' : ''), 'data-id': sr.id, 'data-kind': 'series', tabindex: 0, role: 'button', 'aria-label': sr.label }, body);
        const d = 'M' + sr.pts.map(p => X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join(' L');
        s('path', { d, class: 'hit' }, g);
        const p = s('path', { d, class: 'line', stroke: sr.color || `var(--c${i % 5})` }, g);
        if (sr.dashed) p.setAttribute('stroke-dasharray', '7 5');
        const last = sr.pts[sr.pts.length - 1], first = sr.pts[0];
        const numAt = typeof sr.labelAt === 'number'; // numeric labelAt = data x near which the label starts (rightwards)
        const lp = numAt ? sr.pts.reduce((a, b) => (Math.abs(b[0] - sr.labelAt) < Math.abs(a[0] - sr.labelAt) ? b : a)) : (sr.labelAt === 'start' ? first : last);
        const anchor = (numAt || sr.labelAt === 'start') ? 'start' : 'end';
        const t = svgText(lblGroup, Math.min(W - M.r - 4, Math.max(M.l + 4, X(lp[0]) + (anchor === 'end' ? -6 : 6))), Y(lp[1]) + (sr.labelDy != null ? sr.labelDy : -8), sr.label, 13, 'slabel', anchor); t.style.fill = sr.color || `var(--c${i % 5})`;
        const act = () => { sel = 's:' + sr.id; fillPanel(panel, sr, { kindLabel: '曲线/数据' }); draw(); };
        g.onclick = act; g.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); act(); } };
      });
      marks.forEach((m, i) => {
        const g = s('g', { class: 'mark' + (sel === 'm:' + m.id ? ' sel' : ''), 'data-id': m.id, 'data-kind': 'mark', tabindex: 0, role: 'button', 'aria-label': m.label }, svg);
        s('circle', { cx: X(m.x), cy: Y(m.y), r: 7 }, g);
        const right = X(m.x) < W * 0.65; svgText(g, X(m.x) + (right ? 11 : -11), Y(m.y) + (m.dy != null ? m.dy : -9), m.label, 13, 'mlabel', right ? 'start' : 'end');
        const act = () => { sel = 'm:' + m.id; fillPanel(panel, m, { kindLabel: '标注点' }); draw(); };
        g.onclick = act; g.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); act(); } };
      });
      if (ro) ro(res.readouts);
      let msg = left.querySelector('.msg'); if (res.message) { if (!msg) msg = h('p', 'msg', null, left); msg.textContent = res.message; } else if (msg) msg.remove();
    }
    draw(); fillPanel(panel, null, { hint: '点击曲线或标注点，查看它的含义、公式和适用条件。' });
    if (spec.caption) h('p', 'caption', spec.caption, blk);
    return blk;
  }

  /* ---------- other blocks ---------- */
  const EQ_KIND = { identity: '恒等式', behavior: '行为方程', equilibrium: '均衡条件', definition: '定义', result: '推导结果' };
  const B = {
    text(p, b) { const w = h('div', 'prose', null, p); (b.paragraphs || [b.text]).forEach(t => h('p', null, t, w)); },
    equation(p, b) {
      const w = h('div', 'eq', null, p);
      if (b.title || b.kind) { const t = h('div', 'eqhead', null, w); if (b.kind) h('span', 'chip ' + b.kind, EQ_KIND[b.kind], t); if (b.title) h('b', null, b.title, t); }
      (b.lines || [b.expr]).forEach(l => { if (typeof l === 'string') h('div', 'mono big', l, w); else { h('div', 'mono big', l.expr, w); if (l.note) h('small', 'muted', l.note, w); } });
      if (b.symbols) { const t = h('table', 'sym', null, w); b.symbols.forEach(r => { const tr = h('tr', null, null, t); h('td', 'mono', r.sym, tr); h('td', null, r.meaning, tr); h('td', 'muted', r.unit || '', tr); }); }
      if (b.note) h('p', 'muted', b.note, w);
    },
    derivation(p, b) {
      const w = h('div', 'eq deriv', null, p);
      h('div', 'eqhead', null, w).append(Object.assign(h('span', 'chip result', '推导'), {}), h('b', null, b.title || ''));
      if (b.assumptions) { const u = h('ul', 'assume', null, w); b.assumptions.forEach(a => h('li', null, a, u)); }
      const ol = h('ol', 'steps', null, w);
      b.steps.forEach(st => { const li = h('li', null, null, ol); h('div', 'mono big', st.expr, li); if (st.why) h('small', 'muted', st.why, li); });
      if (b.result) h('p', 'resultline', b.result, w);
    },
    callout(p, b) { const w = h('div', 'callout ' + (b.tone || 'note'), null, p); const T = { pitfall: '常见误解', counter: '反例与边界', note: '注意', example: '例子', data: '数据', identity: '恒等式 ≠ 因果' }; h('b', null, b.title || T[b.tone || 'note'], w); (b.paragraphs || [b.text]).forEach(t => h('p', null, t, w)); },
    table(p, b) {
      if (b.title) h('h4', null, b.title, p);
      const wrap = h('div', 'tablewrap', null, p), t = h('table', 'data', null, wrap);
      const hr = h('tr', null, null, h('thead', null, null, t)); b.head.forEach(c => h('th', null, c, hr));
      const tb = h('tbody', null, null, t); b.rows.forEach(r => { const tr = h('tr', null, null, tb); r.forEach(c => h('td', null, c, tr)); });
      if (b.note) h('p', 'muted small', b.note, p);
    },
    details(p, b) { const d = h('details', 'lesson-detail', null, p); h('summary', null, b.summary, d); (b.blocks || []).forEach(x => renderBlock(d, x)); },
    diagram, chart,
    custom(p, b) { const w = h('div', 'custom', null, p); b.render(w, { h, s, fmt, buildControls, readouts, fillPanel }); },
    quiz(p, b) { quiz(p, b); }
  };
  function renderBlock(p, b) { if (!B[b.type]) throw new Error('unknown block type ' + b.type); B[b.type](p, b); }
  Atlas.blocks = B;

  function quiz(parent, b) {
    const w = h('div', 'quiz', null, parent);
    let score = 0, done = 0; const total = b.questions.length;
    const sum = h('p', 'qscore', `已完成 0 / ${total}`, w);
    b.questions.forEach((q, qi) => {
      const c = h('div', 'q', null, w);
      h('p', 'qtext', `${qi + 1}. ${q.q}`, c);
      if (q.type) h('span', 'chip', q.type, c);
      let get;
      if (q.options) {
        const o = h('div', 'opts', null, c);
        q.options.forEach((t, i) => { const l = h('label', null, null, o); const r = h('input', null, null, l); r.type = 'radio'; r.name = `q${uid}-${qi}`; r.value = i; h('span', null, t, l); });
        get = () => { const r = o.querySelector('input:checked'); return r ? +r.value : null; };
      } else {
        const i = h('input', 'num', null, c); i.type = 'number'; i.step = 'any'; i.placeholder = '输入数值' + (q.unit ? '（' + q.unit + '）' : ''); get = () => (i.value === '' ? null : +i.value);
      }
      const out = h('div', 'qout', null, c);
      const btn = h('button', null, '提交', c); btn.type = 'button';
      btn.onclick = () => {
        const a = get(); if (a === null) return;
        const ok = q.options ? a === q.answer : Math.abs(a - q.answer) <= (q.tol != null ? q.tol : 0.01 * Math.abs(q.answer));
        out.replaceChildren(); out.className = 'qout ' + (ok ? 'ok' : 'bad');
        h('b', null, ok ? '正确' : '不对', out);
        h('p', null, '解析：' + q.why, out);
        if (q.section) { const g = h('button', null, '回看相关章节 →', out); g.type = 'button'; g.onclick = () => jumpTo(q.section); }
        if (!btn.dataset.done) { btn.dataset.done = 1; done++; if (ok) score++; sum.textContent = `已完成 ${done} / ${total}，答对 ${score}`; }
      };
    });
  }

  /* ---------- lesson page ---------- */
  Atlas.renderLesson = function (root, L, nav) {
    if (root._glObs) root._glObs.disconnect();
    root.replaceChildren();
    const head = h('header', 'lhead', null, root);
    h('div', 'idtag', L.id + ' · ' + L.group, head);
    h('h1', null, L.title, head); h('div', 'en', L.en, head);
    if (L.summary) h('p', 'lead', L.summary, head);
    const meta = h('div', 'lmeta', null, head);
    const ob = h('div', null, null, meta); h('b', null, '学完你应该能：', ob); const ul = h('ul', null, null, ob); L.objectives.forEach(o => h('li', null, o, ul));
    const pr = h('div', null, null, meta); h('b', null, '先修：', pr);
    if (L.prerequisites && L.prerequisites.length) { L.prerequisites.forEach(id => { const b = h('button', 'link', id + (nav.title(id) ? ' ' + nav.title(id) : ''), pr); b.type = 'button'; b.onclick = () => nav.open(id); }); } else h('span', 'muted', ' 无', pr);
    if (L.blanchard) h('p', 'muted small', '教材对应：' + L.blanchard, pr);
    const toc = h('nav', 'toc', null, root); toc.setAttribute('aria-label', '本节目录');
    L.sections.forEach((sec, i) => { const a = h('button', null, `${i + 1} ${sec.title}`, toc); a.type = 'button'; a.onclick = () => jumpTo(sec.id); });
    if (L.quiz) { const a = h('button', null, '测验', toc); a.type = 'button'; a.onclick = () => jumpTo('quiz'); }
    if (L.sources) { const a = h('button', null, '数据与来源', toc); a.type = 'button'; a.onclick = () => jumpTo('sources'); }
    L.sections.forEach((sec, i) => {
      const sx = h('section', 'sec', null, root); sx.id = 'sec-' + sec.id;
      h('h2', null, `${i + 1}. ${sec.title}`, sx);
      if (sec.lead) h('p', 'lead', sec.lead, sx);
      sec.blocks.forEach(b => { try { renderBlock(sx, b); } catch (err) { h('p', 'error', '渲染错误：' + err.message, sx); console.error(L.id, sec.id, err); } });
    });
    if (L.quiz) { const q = h('section', 'sec', null, root); q.id = 'sec-quiz'; h('h2', null, '测验', q); quiz(q, { questions: L.quiz }); }
    if (L.sources) {
      const q = h('section', 'sec', null, root); q.id = 'sec-sources'; h('h2', null, '数据与来源', q);
      const u = h('ul', 'sources', null, q);
      L.sources.forEach(r => { const li = h('li', null, null, u); if (r.url) { const a = h('a', null, r.label, li); a.href = r.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; } else { h('span', null, r.label, li); } if (r.note) h('small', 'muted', ' — ' + r.note, li); });
    }
    if (L.related && L.related.length) {
      const q = h('section', 'sec', null, root); h('h2', null, '相关课程', q); const r = h('div', 'links', null, q);
      L.related.forEach(x => { const id = typeof x === 'string' ? x : x.id; const b = h('button', null, id + ' ' + (nav.title(id) || '') + (x.why ? ' — ' + x.why : ''), r); b.type = 'button'; b.onclick = () => nav.open(id); });
    }
    Atlas.annotate(root, L.gloss);
    Atlas.watchGlossary(root);
  };

  /* ---------- glossary: hover/focus/tap tooltips for abbreviations ---------- */
  // Entries live in glossary.js: window.ATLAS_GLOSSARY = { KEY: [english full name, 中文名, 一句话解释] }.
  // A lesson may add/override entries with L.gloss (same shape) — use for context-specific local symbols.
  let GL = {}, GL_RE = null, GL_KEYS = '';
  function glBuild(extra) {
    GL = Object.assign({}, window.ATLAS_GLOSSARY || {}, extra || {});
    const keys = Object.keys(GL).sort((a, b) => b.length - a.length).map(k => k.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&'));
    GL_KEYS = keys.join('|');
    GL_RE = keys.length ? new RegExp('(?<![A-Za-z0-9_])(' + GL_KEYS + ')(?![A-Za-z0-9_])', 'g') : null;
  }
  Atlas.glossaryKeys = () => Object.keys(GL);
  const GL_SKIP = new Set(['SCRIPT', 'STYLE', 'INPUT', 'TEXTAREA', 'BUTTON', 'ABBR', 'CODE', 'A', 'OPTION', 'SELECT']);
  function glTip() {
    let t = document.getElementById('gltip');
    if (!t) { t = document.createElement('div'); t.id = 'gltip'; t.setAttribute('role', 'tooltip'); t.hidden = true; document.body.append(t); }
    return t;
  }
  function glFill(t, keys) {
    t.replaceChildren();
    keys.forEach(k => {
      const e = GL[k]; if (!e) return;
      const d = document.createElement('div'); d.className = 'gle';
      const a = document.createElement('b'); a.textContent = k; d.append(a, document.createTextNode(' — ' + e[0] + (e[1] ? ' · ' + e[1] : '')));
      if (e[2]) { const n = document.createElement('div'); n.className = 'gln'; n.textContent = e[2]; d.append(n); }
      t.append(d);
    });
  }
  function glShow(el) {
    const keys = (el.getAttribute('data-gl') || '').split('|').filter(k => GL[k]); if (!keys.length) return;
    const t = glTip(); glFill(t, keys); t.hidden = false;
    const r = el.getBoundingClientRect(), tw = t.offsetWidth, th = t.offsetHeight;
    let x = Math.min(Math.max(8, r.left + r.width / 2 - tw / 2), window.innerWidth - tw - 8);
    let y = r.bottom + 8; if (y + th > window.innerHeight - 8) y = Math.max(8, r.top - th - 8);
    t.style.left = x + 'px'; t.style.top = y + 'px';
  }
  function glHide() { const t = document.getElementById('gltip'); if (t) t.hidden = true; }
  function glText(root) {
    if (!GL_RE) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        if (!n.nodeValue || !/[A-Z]/.test(n.nodeValue)) return NodeFilter.FILTER_REJECT;
        for (let p = n.parentNode; p && p !== root.parentNode; p = p.parentNode) {
          if (p.nodeType !== 1) continue;
          if (GL_SKIP.has(p.tagName.toUpperCase()) || p.id === 'gltip' || (p.namespaceURI === NS)) return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach(n => {
      const str = n.nodeValue; GL_RE.lastIndex = 0; let m, last = 0, frag = null;
      while ((m = GL_RE.exec(str))) {
        frag = frag || document.createDocumentFragment();
        if (m.index > last) frag.append(document.createTextNode(str.slice(last, m.index)));
        const ab = document.createElement('abbr'); ab.className = 'gl'; ab.tabIndex = 0; ab.setAttribute('data-gl', m[1]); ab.textContent = m[1]; frag.append(ab);
        last = m.index + m[1].length;
      }
      if (frag) { if (last < str.length) frag.append(document.createTextNode(str.slice(last))); n.replaceWith(frag); }
    });
  }
  function glSvg(root) {
    if (!GL_RE) return;
    (root.nodeType === 1 && root.namespaceURI === NS && root.tagName === 'text' ? [root] : root.querySelectorAll ? [...root.querySelectorAll('svg text')] : []).forEach(t => {
      const keys = new Set(); GL_RE.lastIndex = 0; let m; const str = t.textContent || '';
      while ((m = GL_RE.exec(str))) keys.add(m[1]);
      if (keys.size) { t.setAttribute('data-gl', [...keys].join('|')); t.classList.add('glsvg'); } else if (t.hasAttribute('data-gl')) { t.removeAttribute('data-gl'); t.classList.remove('glsvg'); }
    });
  }
  Atlas.annotate = function (root, extra) { if (extra !== undefined) glBuild(extra); if (!GL_RE) glBuild(); glText(root); glSvg(root); };
  Atlas.watchGlossary = function (root) {
    if (!Atlas._glWired) {
      Atlas._glWired = true;
      const hit = e => e.target && e.target.closest ? e.target.closest('[data-gl]') : null;
      document.addEventListener('mouseover', e => { const el = hit(e); if (el) glShow(el); });
      document.addEventListener('mouseout', e => { if (hit(e)) glHide(); });
      document.addEventListener('focusin', e => { const el = hit(e); if (el) glShow(el); });
      document.addEventListener('focusout', glHide);
      document.addEventListener('click', e => { const el = hit(e); if (el && el.classList.contains('gl')) glShow(el); else glHide(); });
      document.addEventListener('keydown', e => { if (e.key === 'Escape') glHide(); });
      window.addEventListener('scroll', glHide, true);
    }
    if (root._glObs) root._glObs.disconnect();
    let queued = new Set(), raf = 0;
    const flush = () => { raf = 0; const q = [...queued]; queued.clear(); q.forEach(n => { if (n.isConnected) { glText(n); glSvg(n); } }); };
    const obs = new MutationObserver(ms => {
      ms.forEach(m => {
        const t = m.target.nodeType === 3 ? m.target.parentNode : m.target;
        if (t && t.closest && !t.closest('#gltip')) { const svgText = t.closest('svg text'); queued.add(svgText || t); }
        m.addedNodes.forEach(a => { if (a.nodeType === 1 && !a.closest('#gltip')) queued.add(a); });
      });
      if (!raf && queued.size) raf = requestAnimationFrame(flush);
    });
    obs.observe(root, { childList: true, subtree: true, characterData: true });
    root._glObs = obs;
  };
})();
