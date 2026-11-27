// renders the edit (comp/comp.html + comp/timeline.js) frame by frame through Chromium into ffmpeg, then lays the sound
// of each scene (its clip's audio over the same segments) under it.  usage: node render.js out.mp4 [fromSec] [toSec] [--fast]
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const path = require('path'), http = require('http'), fs = require('fs'), { spawn, execFileSync } = require('child_process');
const root = __dirname;
const args = process.argv.slice(2), fast = args.includes('--fast'), pos = args.filter(a => !a.startsWith('--'));
const out = path.resolve(pos[0] || 'out.mp4');
const PORT = 9100 + Math.floor(Math.random() * 300);
const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  const f = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'max-age=3600' });
  fs.createReadStream(f).pipe(res);
}).listen(PORT);
fs.writeFileSync(path.join(root, 'comp/layout.json'), fs.readFileSync(path.join(root, 'layout.json')));
delete require.cache[require.resolve('./comp/timeline.js')];
const TL = require('./comp/timeline.js');
const total = TL.scenes.reduce((a, s) => a + s.dur, 0);
const from = pos[1] != null ? +pos[1] : 0, to = pos[2] != null ? Math.min(+pos[2], total) : total;
const fps = TL.fps || 30;

(async () => {
  const video = out.replace(/\.mp4$/, '') + '.video.mp4';
  const audioOnly = args.includes('--audio') && fs.existsSync(video);
  const n0 = Math.round(from * fps), n1 = Math.round(to * fps), t0 = Date.now();
  if (!audioOnly) {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: fast ? 0.5 : 1 });
  page.on('pageerror', e => console.log('pageerror', e.message));
  page.on('console', m => { if (m.type() === 'error') console.log('console', m.text()); });
  await page.goto(`http://localhost:${PORT}/comp/comp.html`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(800);
  const scale = [];
  const ff = spawn('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', ...scale,
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', fast ? '26' : '17', '-pix_fmt', 'yuv420p', video], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = n0; i < n1; i++) {
    await page.evaluate(t => window.render(t), i / fps);
    const buf = await page.screenshot({ type: 'jpeg', quality: fast ? 80 : 94 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if ((i - n0) % 150 === 0) process.stdout.write(`frame ${i - n0}/${n1 - n0} (${((Date.now() - t0) / 1000).toFixed(0)} s)\n`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  await browser.close();
  }
  server.close();
  // the sound: each scene's clip audio over its segments, placed at the scene's start, short fades at the joins
  const inputs = [], parts = []; let acc = 0, k = 0;
  for (const sc of TL.scenes) {
    const a = sc.audio || (sc.clip ? { clip: sc.clip, segs: sc.segs } : null);
    const start = acc; acc += sc.dur;
    if (!a || start + sc.dur <= from || start >= to) continue;
    const meta = JSON.parse(fs.readFileSync(path.join(root, 'clips', a.clip, 'clip.json')));
    if (!meta.audio) continue;
    let off = 0;
    for (const [c0, c1] of a.segs) {
      const d = Math.min(c1 - c0, sc.dur - off); if (d <= 0) break;
      const s0 = c0 - meta.audio.at;                    // in the audio file
      const at = start + off - from;                     // on the output
      inputs.push('-i', path.join(root, 'clips', a.clip, meta.audio.file));
      const g = a.gain == null ? 1 : a.gain, fi = Math.min(0.25, d / 4), fo = Math.min(0.3, d / 4);
      let atrim = `atrim=start=${Math.max(0, s0).toFixed(3)}:duration=${d.toFixed(3)},asetpts=PTS-STARTPTS`;
      const lead = s0 < 0 ? -s0 : 0;
      parts.push(`[${k + 1}:a]${atrim},adelay=${Math.round((Math.max(0, at) + lead) * 1000)}:all=1,afade=t=in:st=${(Math.max(0, at) + lead).toFixed(3)}:d=${fi},afade=t=out:st=${(Math.max(0, at) + d - fo).toFixed(3)}:d=${fo},volume=${g}[a${k}]`);
      k++; off += d;
    }
  }
  const dur = (to - from).toFixed(3);
  if (k) {
    const mix = parts.join(';') + ';' + Array.from({ length: k }, (_, i) => `[a${i}]`).join('') + `amix=inputs=${k}:normalize=0:dropout_transition=0,atrim=duration=${dur},alimiter=limit=0.95[aout]`;
    execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-i', video, ...inputs, '-filter_complex', mix, '-map', '0:v', '-map', '[aout]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], { stdio: 'inherit' });
    fs.unlinkSync(video);
  } else fs.renameSync(video, out);
  console.log(JSON.stringify({ out, seconds: +(to - from).toFixed(2), frames: n1 - n0, renderSec: Math.round((Date.now() - t0) / 1000) }));
})();
