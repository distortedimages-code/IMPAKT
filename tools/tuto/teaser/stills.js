// stills of the teaser at given times (s): node stills.js prefix t1 t2 ...  -> st/<prefix>_<t>.jpg, and a sheet
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const path = require('path'), http = require('http'), fs = require('fs');
const root = __dirname, PORT = 9400 + Math.floor(Math.random() * 300);
const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  const f = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
}).listen(PORT);
(async () => {
  const [prefix, ...ts] = process.argv.slice(2);
  fs.mkdirSync(path.join(root, 'st'), { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', e => console.log('pageerror', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('console', m.text()); });
  await p.goto(`http://localhost:${PORT}/comp/teaser.html`); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
  const out = [];
  for (const t of ts) { await p.evaluate(t => window.render(t), +t); const f = path.join(root, 'st', `${prefix}_${t}.jpg`); await p.screenshot({ path: f, type: 'jpeg', quality: 85 }); out.push(f); }
  await b.close(); server.close();
  if (out.length > 1) {
    const cols = Math.min(4, out.length), rows = Math.ceil(out.length / cols);
    require('child_process').execFileSync('ffmpeg', ['-v', 'error', '-y', ...out.flatMap(f => ['-i', f]), '-filter_complex',
      out.map((_, i) => `[${i}:v]scale=480:270[v${i}]`).join(';') + ';' + out.map((_, i) => `[v${i}]`).join('') + `xstack=inputs=${out.length}:layout=` + out.map((_, i) => `${(i % cols) * 480}_${Math.floor(i / cols) * 270}`).join('|') + (out.length < cols * rows ? `:fill=black` : ''),
      path.join(root, 'st', prefix + '_sheet.jpg')]);
  }
  console.log(out.length, 'stills');
})();
