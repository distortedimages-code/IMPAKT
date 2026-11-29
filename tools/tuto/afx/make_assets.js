// comp/assets.js: the IMPAKT wordmark and the 47 machines' own logos, names, kana, as the page draws them
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const path = require('path'), http = require('http'), fs = require('fs');
const dir = '/home/claude/impakt/dist/local', PORT = 8000 + Math.floor(Math.random() * 90);
const server = http.createServer((req, res) => { const f = path.join(dir, decodeURIComponent(req.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(dir) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.html') ? 'text/html' : f.endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream' }); fs.createReadStream(f).pipe(res); }).listen(PORT);
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto(`http://localhost:${PORT}/index.html`); await p.waitForTimeout(1200);
  const r = await p.evaluate(() => {
    const I = window.__impakt, out = {};
    for (let m = 0; m < I.MACH.length; m++) { const M = I.MACH[m]; if (!M) continue; out[m] = { id: M.id, kana: Array.isArray(I.KANA) ? I.KANA[m] : I.KANA[M.id], svg: I.logoSvg(m, 'lg') }; }
    return { mach: out, order: I.ORDER };
  });
  const logo = fs.readFileSync('/home/claude/impakt/brand/impakt-wordmark.svg', 'utf8');
  fs.writeFileSync(path.join(__dirname, 'comp/assets.js'), 'window.ASSETS=' + JSON.stringify({ logo, mach: r.mach, order: r.order }) + ';');
  console.log(Object.keys(r.mach).length, 'machines;', Object.values(r.mach).slice(0, 3).map(x => x.id + ' ' + x.kana).join(', '), '| order', JSON.stringify(r.order).slice(0, 200));
  await b.close(); server.close();
})();
