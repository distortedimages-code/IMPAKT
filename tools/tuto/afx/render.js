// renders the AFX teaser (comp/afx.html + comp/tl.js) frame by frame through Chromium into ffmpeg, then its sound: the
// takes' sound cut on the same pieces (each scene at its gain), mixed, levelled to -14 LUFS under a limiter.
// usage: node render.js out.mp4 [fromSec] [toSec] [--fast] [--fps 60] [--audio] [--sound]  (--audio: sound only, onto an existing
// .video.mp4; --sound: the sound alone, no picture)
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const path = require('path'), http = require('http'), fs = require('fs'), { spawn, execFileSync, spawnSync } = require('child_process');
const root = __dirname;
const args = process.argv.slice(2), fast = args.includes('--fast');
const fpsArg = args.indexOf('--fps'), fps = fpsArg >= 0 ? +args[fpsArg + 1] : 60;
const pos = args.filter((a, i) => !a.startsWith('--') && !(fpsArg >= 0 && i === fpsArg + 1));
const out = path.resolve(pos[0] || 'teaser_afx.mp4');
const TL = require('./comp/tl.js'), BEAT = 60 / TL.bpm, BAR = 4 * BEAT, PRE = 0.015;
let t = 0; for (const sc of TL.scenes) { sc.len = sc.len || 1; sc.t0 = t; t += sc.len * BAR; }
const total = t;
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
  if (!args.includes('--sound') && !(args.includes('--audio') && fs.existsSync(video))) {
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: fast ? 0.5 : 1 });
    page.on('pageerror', e => console.log('pageerror', e.message)); page.on('console', m => { if (m.type() === 'error') console.log('console', m.text()); });
    await page.goto(`http://localhost:${PORT}/comp/afx.html`); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(800);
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
  // the sound: the pieces (merged where they follow on in the same take at the same gain), placed where their scene plays
  const meta = {}; for (const c of Object.keys(TL.clips)) { const f = path.join(root, 'clips', c, 'clip.json'); if (fs.existsSync(f)) meta[c] = JSON.parse(fs.readFileSync(f)); }
  const pieces = [];
  TL.scenes.forEach(sc => (sc.src || []).filter(s => !(s[5] || '').includes('v')).forEach(s => {
    const [c, bar, b0, b1] = s, cb = s[4] != null ? s[4] : b0;
    const o0 = sc.t0 + b0 * BEAT, d = (b1 - b0) * BEAT, a0 = TL.clips[c].A0 - PRE + BAR * bar + BEAT * cb - meta[c].audio.at, g = sc.gain || 0;
    const last = pieces[pieces.length - 1];
    if (last && last.c === c && Math.abs(last.o0 + last.d - o0) < 1e-6 && Math.abs(last.a0 + last.d - a0) < 1e-6 && last.g === g && !sc.fadeOut && !last.fadeOut) last.d += d;
    else pieces.push({ c, o0, d, a0, g, xf: sc.axf && b0 === 0 ? sc.axf : 0, fadeOut: sc.fadeOut ? [sc.t0 + sc.fadeOut[0] * BEAT, (sc.fadeOut[1] - sc.fadeOut[0]) * BEAT] : null });
  }));
  // (axf: a scene's sound crossfaded with the one before over axf seconds, round the cut, for the slow pads)
  pieces.forEach((p, k) => { if (!p.xf || !k) return; const q = pieces[k - 1], h = p.xf / 2; p.o0 -= h; p.a0 -= h; p.d += h; p.fin = p.xf; q.d += h; q.fout = p.xf; });
  const use = pieces.filter(p => p.o0 + p.d > from && p.o0 < to);
  const clips = [...new Set(use.map(p => p.c))];
  const inputs = clips.flatMap(c => ['-i', path.join(root, 'clips', c, meta[c].audio.file)]);
  const parts = use.map((p, k) => {
    const o = Math.max(0, p.o0 - from), cut = Math.max(0, from - p.o0);
    const fi = p.fin || 0.004, fo = p.fout || 0.005;
    let f = `[s${k}]atrim=start=${(p.a0 + cut).toFixed(4)}:duration=${(p.d - cut).toFixed(4)},asetpts=PTS-STARTPTS,afade=t=in:d=${fi}${p.fin ? ':curve=qsin' : ''},afade=t=out:st=${(p.d - cut - fo).toFixed(4)}:d=${fo}${p.fout ? ':curve=qsin' : ''},volume=${p.g}dB`;
    if (p.fadeOut) f += `,afade=t=out:st=${(p.fadeOut[0] - p.o0 - cut).toFixed(3)}:d=${p.fadeOut[1].toFixed(3)}`;
    return f + `,adelay=${Math.round(o * 1000)}:all=1[a${k}]`;
  });
  const split = clips.map((c, j) => { const ks = use.map((p, k) => p.c === c ? k : -1).filter(k => k >= 0); return `[${j}:a]aformat=sample_fmts=fltp:channel_layouts=stereo,asplit=${ks.length}${ks.map(k => `[s${k}]`).join('')}`; }).join(';');
  const graph = split + ';' + parts.join(';') + ';' + use.map((_, k) => `[a${k}]`).join('') + `amix=inputs=${use.length}:normalize=0:dropout_transition=0,atrim=duration=${(to - from).toFixed(3)}`;
  const raw = out.replace(/\.mp4$/, '') + '.raw.wav', wav = out.replace(/\.mp4$/, '') + '.wav';
  execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', ...inputs, '-filter_complex', graph + '[m]', '-map', '[m]', '-ar', '48000', '-c:a', 'pcm_f32le', raw]);
  const meas = JSON.parse((spawnSync('ffmpeg', ['-hide_banner', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1:LRA=11:print_format=json', '-f', 'null', '-'], { encoding: 'utf8' }).stderr.match(/\{[\s\S]*?\}/) || ['{}'])[0]);
  const gain = -14 - (+meas.input_i || -14);
  // levelled, limited (4x oversampled), encoded; the encoder's own overs measured on the result and the ceiling lowered
  // until the AAC itself peaks under -1 dBTP
  const tp = f => +((spawnSync('ffmpeg', ['-hide_banner', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8' }).stderr.match(/Peak:\s+([-\d.]+) dBFS\s*$/m) || [0, 0])[1]);
  let ceil = 0.84, peak = 0;
  for (let k = 0; k < 4; k++) {
    execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-i', raw, '-af', `volume=${gain.toFixed(2)}dB,lowpass=f=18000,aresample=192000,alimiter=limit=${ceil.toFixed(3)}:attack=1:release=60:level=disabled,aresample=48000`, '-ar', '48000', '-c:a', 'pcm_s24le', wav]);
    const aac = out.replace(/\.mp4$/, '') + '.check.m4a';
    execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-i', wav, '-c:a', 'aac', '-b:a', '320k', aac]);
    peak = tp(aac); fs.unlinkSync(aac);
    if (peak <= -1.0) break;
    ceil *= Math.pow(10, (-1.3 - peak) / 20);
  }
  if (fs.existsSync(video)) execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-i', video, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-shortest', '-movflags', '+faststart', out]);
  console.log(JSON.stringify({ out, seconds: +(to - from).toFixed(2), frames: n1 - n0, fps, pieces: use.length, inputLUFS: +meas.input_i, gain: +gain.toFixed(2), ceiling: +ceil.toFixed(3), aacTruePeak: peak, renderSec: Math.round((Date.now() - t0) / 1000) }));
})();
