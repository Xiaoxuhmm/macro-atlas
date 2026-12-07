// usage: node tools/glosscheck.js <lessonId>   — lists abbreviation-like tokens on the rendered page lacking a glossary entry
const path = require('path'), puppeteer = require('./node_modules/puppeteer-core');
const id = process.argv[2]; if (!id) { console.error('usage: node tools/glosscheck.js <id>'); process.exit(2); }
(async () => {
  const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
  const pg = await b.newPage(); await pg.setViewport({ width: 1440, height: 900 });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file://' + path.resolve(__dirname, '..', 'index.html') + '?load=' + id + '#/' + id);
  await new Promise(r => setTimeout(r, 800));
  // open every <details>, click every node/edge/series so info panels render, then collect all text
  const out = await pg.evaluate(async () => {
    document.querySelectorAll('details').forEach(d => d.open = true);
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const found = new Map(); // token -> where
    const dotted = Object.keys(Object.assign({}, window.ATLAS_GLOSSARY, (window.Atlas.lessons[location.hash.slice(2)] || {}).gloss || {})).filter(k => k.includes('.'));
    const scan = (txt, where) => { dotted.forEach(k => { txt = txt.split(k).join(' '); }); (txt.match(/(?<![A-Za-z0-9_])[A-Z][A-Za-z0-9&\/-]*[A-Z0-9][A-Za-z0-9&\/-]*(?![A-Za-z0-9_])|(?<![A-Za-z0-9_])[A-Z]{2,}(?![A-Za-z0-9_])/g) || []).forEach(t => { if (!found.has(t)) found.set(t, where); }); };
    const keys = Object.keys(Object.assign({}, window.ATLAS_GLOSSARY, (window.Atlas.lessons[location.hash.slice(2)] || {}).gloss || {}));
    const sweep = where => { const root = document.getElementById('main'); const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode; if (n.parentNode.closest('script,style,#gltip')) continue; scan(n.nodeValue, where); } };
    sweep('page');
    for (const el of document.querySelectorAll('.node, .edge, .series, .mark')) { el.dispatchEvent(new MouseEvent('click', { bubbles: true })); await sleep(20); sweep('info/panel'); }
    const ok = t => keys.includes(t) || /^[A-Z]$/.test(t) || /^[IVXL]+$/.test(t) || /^[A-Z][a-z]/.test(t) && !/[A-Z].*[A-Z]/.test(t.slice(1)) && !t.includes('/') && !/\d/.test(t) || /^S\d+$/.test(t);
    const all = [...found.entries()].filter(([t]) => !(ok(t) || (t.includes('/') && t.split('/').every(p => ok(p) || /^\d+$/.test(p)))));
    return all.map(([t, w]) => t + '\t' + w);
  });
  console.log(out.length ? 'MISSING glossary entries (' + out.length + '):\n' + out.join('\n') : 'glosscheck: all abbreviation-like tokens covered');
  if (errs.length) console.log('page errors:', errs);
  await b.close();
})();
