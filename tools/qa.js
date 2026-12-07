#!/usr/bin/env node
/* Browser QA for a lesson. Usage: node tools/qa.js <lessonId> [--script path/to/lesson.js] [--out dir]
   Opens the real page in Chrome at 1440px and 390px, screenshots, clicks every node/edge/series, drives every slider
   to min/default/max, and reports geometry + console problems as JSON (qa/<id>/report.json) and a text summary. */
const puppeteer = require('puppeteer-core');
const path = require('path'), fs = require('fs');
const args = process.argv.slice(2);
const id = args.find(a => /^\d\d\.\d$/.test(a));
const opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const script = opt('--script');
if (!id) { console.error('usage: node tools/qa.js <id> [--script file] [--out dir]'); process.exit(2); }
const root = path.resolve(__dirname, '..');
const out = path.resolve(opt('--out') || path.join(root, 'qa', id));
fs.mkdirSync(out, { recursive: true });
const url = 'file://' + path.join(root, 'index.html') + (script ? '?script=' + encodeURI(script) : '?load=' + id) + '#/' + id;
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

async function inPage(page) { // runs in the browser; returns issues + per-figure info
  return page.evaluate(async () => {
    const issues = [], figs = [];
    const T = el => (el.textContent || '').replace(/\s+/g, ' ').trim();
    document.querySelectorAll('details').forEach(d => d.open = true);
    const inter = (a, b, pad = 0) => !(a.x + a.width <= b.x + pad || b.x + b.width <= a.x + pad || a.y + a.height <= b.y + pad || b.y + b.height <= a.y + pad);
    const bb = el => { const r = el.getBBox(); return { x: r.x, y: r.y, width: r.width, height: r.height }; };
    const figures = [...document.querySelectorAll('figure.fig')];
    for (let fi = 0; fi < figures.length; fi++) {
      const fig = figures[fi], name = (fig.querySelector('h3') || {}).textContent || ('figure' + fi);
      const svg = fig.querySelector('svg.dgm'); if (!svg) continue;
      const info = { name, kind: svg.classList.contains('chart') ? 'chart' : 'diagram', clicked: 0, uniquePanels: 0, controls: 0, layers: 0 };
      const panel = fig.querySelector('.panel');
      const panelTexts = new Map();
      const vb = svg.viewBox.baseVal;
      const geometry = (tag) => {
        const vis = e => e.getClientRects().length > 0;
        const nodes = [...svg.querySelectorAll('g.node')].filter(vis);
        const rects = nodes.map(g => ({ id: g.dataset.id, ...bb(g.querySelector('rect')), g }));
        rects.forEach((r, i) => {
          const g = r.g; [...g.querySelectorAll('text')].forEach(t => { const b = bb(t); if (b.x < r.x - 1 || b.x + b.width > r.x + r.width + 1 || b.y < r.y - 1 || b.y + b.height > r.y + r.height + 1) issues.push(`[${name}|${tag}] node "${r.id}" text overflows its box (${T(t).slice(0, 24)})`); });
          rects.slice(i + 1).forEach(o => { if (inter(r, o, 1)) issues.push(`[${name}|${tag}] nodes "${r.id}" and "${o.id}" overlap`); });
          if (r.x < vb.x || r.y < vb.y || r.x + r.width > vb.width + 1 || r.y + r.height > vb.height + 1) issues.push(`[${name}|${tag}] node "${r.id}" outside viewBox`);
        });
        const edges = [...svg.querySelectorAll('g.edge')].filter(vis);
        const labels = edges.map(e => { const lg = e.querySelector('.elabel'); if (!lg || lg.getAttribute('display') === 'none') return null; return { id: e.dataset.id, ...bb(lg) }; }).filter(Boolean);
        labels.forEach((l, i) => {
          rects.forEach(r => { if (inter(l, r, 1)) issues.push(`[${name}|${tag}] label of edge "${l.id}" overlaps node "${r.id}"`); });
          labels.slice(i + 1).forEach(o => { if (inter(l, o, 1)) issues.push(`[${name}|${tag}] edge labels "${l.id}" and "${o.id}" overlap`); });
          if (l.x < 0 || l.y < 0 || l.x + l.width > vb.width || l.y + l.height > vb.height) issues.push(`[${name}|${tag}] label of edge "${l.id}" outside viewBox`);
        });
        edges.forEach(e => { // does the line run through a node that is not its endpoint? Does it hit another edge's label?
          const p = e.querySelector('path.line'), len = p.getTotalLength(), id1 = e.dataset.id;
          const lab = e.querySelector('.elabel') && bb(e.querySelector('.elabel'));
          const hitNodes = new Set(), hitLabels = new Set();
          for (let t = 6; t < len - 6; t += 4) { const q = p.getPointAtLength(t);
            rects.forEach(r => { if (q.x > r.x + 2 && q.x < r.x + r.width - 2 && q.y > r.y + 2 && q.y < r.y + r.height - 2) hitNodes.add(r.id); });
            labels.forEach(l => { if (l.id !== id1 && q.x > l.x && q.x < l.x + l.width && q.y > l.y && q.y < l.y + l.height) hitLabels.add(l.id); }); }
          hitNodes.forEach(n => issues.push(`[${name}|${tag}] edge "${id1}" passes through node "${n}"`));
          hitLabels.forEach(n => issues.push(`[${name}|${tag}] edge "${id1}" runs through label of edge "${n}"`));
        });
        // chart text overlaps
        if (info.kind === 'chart') {
          const ts = [...svg.querySelectorAll('.slabel,.mlabel,.reflabel')].filter(vis).map(t => ({ t: T(t), ...bb(t) }));
          ts.forEach((a, i) => { ts.slice(i + 1).forEach(b => { if (inter(a, b, 1)) issues.push(`[${name}|${tag}] chart labels overlap: "${a.t}" / "${b.t}"`); }); if (a.x < 0 || a.x + a.width > vb.width + 1) issues.push(`[${name}|${tag}] chart label clipped: "${a.t}"`); });
        }
        const txt = T(fig); if (/undefined|NaN|\[object/.test(txt)) issues.push(`[${name}|${tag}] figure text contains undefined/NaN`);
      };
      const clickAll = async (tag) => {
        const items = [...svg.querySelectorAll('g.node,g.edge,g.series,g.mark')].filter(e => e.getClientRects().length > 0);
        for (const it of items) {
          it.dispatchEvent(new MouseEvent('click', { bubbles: true })); info.clicked++;
          const key = it.dataset.kind + ':' + it.dataset.id, t = T(panel);
          if (t.length < 25) issues.push(`[${name}|${tag}] panel for ${key} is nearly empty`);
          if (/undefined|NaN/.test(t)) issues.push(`[${name}|${tag}] panel for ${key} contains undefined/NaN`);
          const body = t.replace(/^[^]*?(是什么|怎么运作)/, '$1'); // ignore title/links
          if (panelTexts.has(body) && panelTexts.get(body) !== key) issues.push(`[${name}|${tag}] ${key} has the same explanation as ${panelTexts.get(body)}`);
          panelTexts.set(body, key);
        }
        svg.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      };
      const sig = () => svg.innerHTML.length + ':' + [...svg.querySelectorAll('text')].map(t => t.textContent).join('|') + [...svg.querySelectorAll('path.line')].map(p => p.getAttribute('d') + p.style.strokeWidth).join('');
      // layers
      const layerBtns = [...fig.querySelectorAll('.layers button')];
      const states = layerBtns.length ? layerBtns : [null];
      info.layers = layerBtns.length;
      for (const lb of states) {
        if (lb) lb.click();
        const tag = lb ? 'layer:' + lb.textContent : 'default';
        const ranges = [...fig.querySelectorAll('input[type=range]')]; info.controls = ranges.length;
        const sigs = [];
        const setAll = (which) => ranges.forEach(r => { r.value = which === 'min' ? r.min : which === 'max' ? r.max : r.defaultValue || r.value; r.dispatchEvent(new Event('input', { bubbles: true })); });
        const reset = fig.querySelector('.reset');
        for (const w of ['default', 'min', 'max']) {
          if (ranges.length) { if (w === 'default' && reset) reset.click(); else setAll(w); }
          geometry(tag + '@' + w); sigs.push(sig());
          if (w === 'default') await clickAll(tag);
        }
        if (ranges.length && sigs[1] === sigs[2] && sigs[0] === sigs[1]) issues.push(`[${name}|${tag}] sliders have no visible effect on the figure`);
        // each slider individually min->max must change something
        for (const r of ranges) { r.value = r.min; r.dispatchEvent(new Event('input', { bubbles: true })); const a = sig(); r.value = r.max; r.dispatchEvent(new Event('input', { bubbles: true })); const b = sig(); if (a === b) issues.push(`[${name}|${tag}] slider "${r.getAttribute('aria-label')}" changes nothing between min and max`); }
        if (reset) reset.click();
      }
      info.uniquePanels = panelTexts.size; figs.push(info);
    }
    // page-level
    document.querySelectorAll('.error').forEach(e => issues.push('render error: ' + T(e)));
    return { issues: [...new Set(issues)], figs, scrollW: document.documentElement.scrollWidth, innerW: innerWidth, h2: [...document.querySelectorAll('h2')].map(T), words: T(document.querySelector('main')).length };
  });
}

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const report = { id, url, viewports: {} };
  for (const [vname, w, h] of [['desktop', 1440, 900], ['mobile', 390, 844]]) {
    const page = await browser.newPage(); await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
    const consoleErrors = [];
    page.on('console', m => { if (['error', 'warning'].includes(m.type())) consoleErrors.push(m.type() + ': ' + m.text()); });
    page.on('pageerror', e => consoleErrors.push('pageerror: ' + e.message));
    page.on('requestfailed', r => consoleErrors.push('requestfailed: ' + r.url()));
    await page.goto(url, { waitUntil: 'load' });
    await page.waitForSelector('.lhead, .error', { timeout: 8000 }).catch(() => consoleErrors.push('lesson header never rendered'));
    await new Promise(r => setTimeout(r, 300));
    const dir = path.join(out, vname); fs.mkdirSync(dir, { recursive: true });
    const res = await inPage(page);
    if (res.scrollW > res.innerW + 1) res.issues.push(`page scrolls horizontally (${res.scrollW} > ${res.innerW})`);
    await page.addStyleTag({ content: '.toc,#top,#nav{position:static!important}' }); // sticky bars would cover element screenshots
    await page.screenshot({ path: path.join(dir, 'full.png'), fullPage: true });
    const figs = await page.$$('figure.fig');
    for (let i = 0; i < figs.length; i++) { await figs[i].screenshot({ path: path.join(dir, `fig-${String(i + 1).padStart(2, '0')}.png`) }).catch(() => {}); }
    report.viewports[vname] = { consoleErrors, ...res };
    await page.close();
  }
  await browser.close();
  fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(report, null, 2));
  let bad = 0;
  for (const [v, r] of Object.entries(report.viewports)) {
    console.log(`\n== ${v}: ${r.figs.length} figures, ${r.figs.reduce((a, f) => a + f.clicked, 0)} clicks, page text ${r.words} chars, sections: ${r.h2.length}`);
    r.figs.forEach(f => console.log(`   - ${f.kind} "${f.name}": clicked ${f.clicked}, distinct explanations ${f.uniquePanels}, sliders ${f.controls}, layers ${f.layers}`));
    const all = [...r.consoleErrors.map(e => 'CONSOLE ' + e), ...r.issues];
    bad += all.length; all.forEach(i => console.log('   ✗ ' + i));
  }
  console.log(`\nscreenshots: ${out}/{desktop,mobile}/ ; report: ${out}/report.json ; automated issues: ${bad}`);
  console.log('NOTE: zero automated issues is necessary, not sufficient — you must still LOOK at the screenshots.');
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(3); });
