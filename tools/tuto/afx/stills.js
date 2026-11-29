// stills of the AFX teaser at given output times: node stills.js t1 t2 ... -> st/afx_<t>.jpg (and a sheet)
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const path = require('path'), http = require('http'), fs = require('fs');
const root = __dirname, PORT = 9500 + Math.floor(Math.random() * 200);
const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json', '.jpg': 'image/jpeg' };
const server = http.createServer((req, res) => { const f = path.join(root, decodeURIComponent(req.url.split('?')[0])); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); }).listen(PORT);
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', e => console.log('pageerror', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('console', m.text()); });
  await p.goto(`http://localhost:${PORT}/comp/afx.html`); await p.waitForTimeout(800);
  fs.mkdirSync(path.join(root, 'st'), { recursive: true });
  const ts = process.argv.slice(2).map(Number);
  for (const t of ts) { await p.evaluate(t => window.render(t), t); await p.screenshot({ path: path.join(root, 'st', `afx_${t.toFixed(2)}.jpg`), type: 'jpeg', quality: 80 }); }
  await b.close(); server.close();
  const { execFileSync } = require('child_process');
  const files = ts.map(t => path.join(root, 'st', `afx_${t.toFixed(2)}.jpg`));
  const cols = 4, rows = Math.ceil(files.length / cols);
  execFileSync('python3', ['-c', `
import sys
from PIL import Image, ImageDraw
fs = sys.argv[1:]; W, H = 480, 270; cols = ${cols}
sh = Image.new('RGB', (W * cols, H * ${rows}), 'black'); d = ImageDraw.Draw(sh)
for k, f in enumerate(fs):
    im = Image.open(f).resize((W, H)); x, y = (k % cols) * W, (k // cols) * H; sh.paste(im, (x, y)); d.rectangle([x, y, x + 64, y + 16], fill='black'); d.text((x + 3, y + 3), f.split('_')[-1][:-4], fill='yellow')
sh.save('${path.join(root, 'st', 'sheet.jpg')}', quality=85)`, ...files]);
})();
