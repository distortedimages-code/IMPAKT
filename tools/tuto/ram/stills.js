// stills of the edit at given seconds: node stills.js out_prefix t1 t2 ...
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const path = require('path'), http = require('http'), fs = require('fs');
const root = __dirname, PORT = 9500 + Math.floor(Math.random() * 300);
const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json', '.jpg': 'image/jpeg' };
const server = http.createServer((req, res) => { const f = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); }).listen(PORT);
(async () => {
  const [prefix, ...ts] = process.argv.slice(2);
  const browser = await chromium.launch(); const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('pageerror', e => console.log('pageerror', e.message));
  await page.goto(`http://localhost:${PORT}/comp/comp.html`); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(600);
  for (const t of ts) { await page.evaluate(x => window.render(x), +t); await page.screenshot({ path: `${prefix}_${t}.jpg`, type: 'jpeg', quality: 85 }); }
  await browser.close(); server.close(); console.log('ok', ts.length);
})();
