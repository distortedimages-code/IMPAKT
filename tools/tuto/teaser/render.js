// renders the teaser (comp/teaser.html + comp/tl.js) frame by frame through Chromium into ffmpeg, then its sound: the
// capture's audio cut on the same pieces, each scene at its gain, levelled to -14 LUFS under a limiter.
// usage: node render.js out.mp4 [fromSec] [toSec] [--fast] [--fps 60] [--audio]  (--audio: sound only, onto an existing .video.mp4)
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const path = require('path'), http = require('http'), fs = require('fs'), { spawn, execFileSync } = require('child_process');
const root = __dirname;
const args = process.argv.slice(2), fast = args.includes('--fast');
const fpsArg = args.indexOf('--fps'), fps = fpsArg >= 0 ? +args[fpsArg + 1] : 60;
const pos = args.filter((a, i) => !a.startsWith('--') && !(fpsArg >= 0 && i === fpsArg + 1));
const out = path.resolve(pos[0] || 'teaser.mp4');
const TL = require('./comp/tl.js'), BAR = 2, BEAT = 0.5;
const total = TL.scenes.length * BAR;
const from = pos[1] != null ? +pos[1] : 0, to = pos[2] != null ? Math.min(+pos[2], total) : total;
const PORT = 9700 + Math.floor(Math.random() * 200);
const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  const f = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'max-age=3600' }); fs.createReadStream(f).pipe(res);
}).listen(PORT);

(async () => {
  const video = out.replace(/\.mp4$/, '') + '.video.mp4', t0 = Date.now();
  const n0 = Math.round(from * fps), n1 = Math.round(to * fps);
  if (!(args.includes('--audio') && fs.existsSync(video))) {
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: fast ? 0.5 : 1 });
    page.on('pageerror', e => console.log('pageerror', e.message)); page.on('console', m => { if (m.type() === 'error') console.log('console', m.text()); });
    await page.goto(`http://localhost:${PORT}/comp/teaser.html`); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(600);
    const ff = spawn('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', fast ? '26' : '16', '-pix_fmt', 'yuv420p', video], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = n0; i < n1; i++) {
      await page.evaluate(t => window.render(t), i / fps);
      const buf = await page.screenshot({ type: 'jpeg', quality: fast ? 80 : 95 });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if ((i - n0) % 300 === 0) process.stdout.write(`frame ${i - n0}/${n1 - n0} (${((Date.now() - t0) / 1000).toFixed(0)} s)\n`);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); await browser.close();
  }
  server.close();
  // the sound: pieces of the capture (merged where they follow on in the clip at the same gain), placed where the scene plays
  const meta = JSON.parse(fs.readFileSync(path.join(root, 'clips/perf/clip.json')));
  const at = meta.audio.at + TL.av, src = path.join(root, 'clips/perf', meta.audio.file);
  const pieces = [];
  TL.scenes.forEach((sc, j) => (sc.src || []).forEach(([bar, b0, b1]) => {
    const o0 = j * BAR + b0 * BEAT, d = (b1 - b0) * BEAT, c0 = TL.V0 + 2 * bar + b0 * BEAT, g = sc.gain || 0;
    const last = pieces[pieces.length - 1];
    if (last && Math.abs(last.o0 + last.d - o0) < 1e-6 && Math.abs(last.c0 + last.d - c0) < 1e-6 && last.g === g && !sc.fadeOut) last.d += d;
    else pieces.push({ o0, d, c0, g, fadeOut: sc.fadeOut ? [j * BAR + sc.fadeOut[0] * BEAT, (sc.fadeOut[1] - sc.fadeOut[0]) * BEAT] : null });
  }));
  const use = pieces.filter(p => p.o0 + p.d > from && p.o0 < to);
  const parts = use.map((p, k) => {
    const a0 = p.c0 - at, o = Math.max(0, p.o0 - from);
    let f = `[s${k}]atrim=start=${a0.toFixed(4)}:duration=${p.d.toFixed(4)},asetpts=PTS-STARTPTS,afade=t=in:d=0.004,afade=t=out:st=${(p.d - 0.005).toFixed(4)}:d=0.005,volume=${p.g}dB`;
    if (p.fadeOut) f += `,afade=t=out:st=${(p.fadeOut[0] - p.o0).toFixed(3)}:d=${p.fadeOut[1].toFixed(3)}`;
    return f + `,adelay=${Math.round(o * 1000)}:all=1[a${k}]`;
  });
  const graph = `[0:a]asplit=${use.length}${use.map((_, k) => `[s${k}]`).join('')};` + parts.join(';') + ';' +
    use.map((_, k) => `[a${k}]`).join('') + `amix=inputs=${use.length}:normalize=0:dropout_transition=0,atrim=duration=${(to - from).toFixed(3)}`;
  const raw = out.replace(/\.mp4$/, '') + '.raw.wav', wav = out.replace(/\.mp4$/, '') + '.wav';
  execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-i', src, '-filter_complex', graph + '[m]', '-map', '[m]', '-ar', '48000', '-c:a', 'pcm_f32le', raw]);
  // levelled: measured, brought to -14 LUFS, a limiter at -1 dBTP
  const meas = JSON.parse((require('child_process').spawnSync('ffmpeg', ['-hide_banner', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1:LRA=11:print_format=json', '-f', 'null', '-'], { encoding: 'utf8' }).stderr.match(/\{[\s\S]*?\}/) || ['{}'])[0]);
  const gain = -14 - (+meas.input_i || -14);
  execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-i', raw, '-af', `volume=${gain.toFixed(2)}dB,alimiter=limit=0.84:attack=1:release=60:level=disabled`, '-ar', '48000', '-c:a', 'pcm_s24le', wav]);
  execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-i', video, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', out]);
  console.log(JSON.stringify({ out, seconds: +(to - from).toFixed(2), frames: n1 - n0, fps, pieces: use.length, inputLUFS: +meas.input_i, gain: +gain.toFixed(2), renderSec: Math.round((Date.now() - t0) / 1000) }));
})();
