// IMPAKT tutorial recorder: drives the real page (dist/local) in Chromium with a visible cursor, records the screen
// (CDP screencast) and the instrument's sound (its output node, MediaRecorder), then muxes an MP4 with ffmpeg.
// usage: node rec.js <scenario.js> <out.mp4>
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const path = require('path'), http = require('http'), fs = require('fs'), { execFileSync } = require('child_process');
const dir = '/home/claude/impakt/dist/local';
const W = 1920, H = 1080, ZOOM = 1.5;          // filmed at 1920 x 1080, the page drawn 1.5 x (laid out as at 1280 x 720)
const server = http.createServer((req, res) => {
  const f = path.join(dir, decodeURIComponent(req.url.split('?')[0]).replace(/^\/$/, '/index.html'));
  if (!f.startsWith(dir) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.html') ? 'text/html' : f.endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(8771);

// in the page: the sound tapped at the instrument's output; the cursor drawn over everything
const INIT = () => {
  const orig = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (dest, ...rest) {
    const r = orig.call(this, dest, ...rest);
    if (typeof AudioWorkletNode !== 'undefined' && this instanceof AudioWorkletNode && dest instanceof AudioDestinationNode && !window.__rec) {
      const md = this.context.createMediaStreamDestination(); orig.call(this, md);
      const R = window.__rec = { stream: md.stream, chunks: [], t0: 0 };
      // the sound recorded from its very start (the first click starts the audio)
      const mr = new MediaRecorder(md.stream, { mimeType: 'audio/webm;codecs=opus', audioBitsPerSecond: 256000 });
      mr.ondataavailable = e => R.chunks.push(e.data); R.mr = mr;
      mr.onstart = () => { R.t0 = Date.now() / 1000; };
      mr.start(500);
    }
    return r;
  };
  Object.defineProperty(window, 'devicePixelRatio', { get: () => 1.5 });      // (the screen's canvas drawn sharp at the zoom)
  window.addEventListener('DOMContentLoaded', () => {
    const c = document.createElement('div');
    c.id = '__cur';
    c.innerHTML = '<div class="ring"></div><svg width="30" height="30" viewBox="0 0 30 30"><path d="M3 2 L3 24 L9 18.5 L13 27.5 L17 25.8 L13 17 L21 17 Z" fill="#111" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/></svg>';
    const st = document.createElement('style');
    st.textContent = `#__cur{position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;transform:translate(-100px,-100px);will-change:transform}
      #__cur svg{position:absolute;left:-3px;top:-2px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))}
      #__cur .ring{position:absolute;left:-18px;top:-18px;width:36px;height:36px;border-radius:50%;border:3px solid rgba(233,71,43,.9);opacity:0;transform:scale(.4);transition:opacity .25s,transform .25s}
      #__cur.down .ring{opacity:1;transform:scale(1);background:rgba(233,71,43,.18)}`;
    document.head.appendChild(st); document.documentElement.appendChild(c);   // (outside the zoomed body)
    const mv = e => { c.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; };
    window.addEventListener('mousemove', mv, true); window.addEventListener('pointermove', mv, true);
    window.addEventListener('mousedown', () => c.classList.add('down'), true); window.addEventListener('pointerdown', () => c.classList.add('down'), true);
    window.addEventListener('mouseup', () => c.classList.remove('down'), true); window.addEventListener('pointerup', () => c.classList.remove('down'), true);
  });
};

(async () => {
  const scenario = require(path.resolve(process.argv[2])), out = path.resolve(process.argv[3]);
  const work = fs.mkdtempSync(path.join(path.dirname(out), 'rec-'));
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await page.addInitScript(INIT);
  await page.goto('http://localhost:8771/index.html');
  await page.addStyleTag({ content: `body{zoom:${ZOOM}}` }); await page.evaluate(() => window.dispatchEvent(new Event('resize'))); await page.waitForTimeout(1500);
  if (scenario.setup) await scenario.setup(page);
  // the audio starts with a first gesture: a hidden one, off screen
  await page.evaluate(() => window.__impakt && window.__impakt.ui && 0);
  let pos = { x: W * 0.62, y: H * 0.55 };
  await page.mouse.move(pos.x, pos.y);
  // the cursor's moves: eased, about 60 per second, the page sees them all
  const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const box = async sel => { const b = await page.locator(sel).first().boundingBox(); if (!b) throw new Error('not on screen: ' + sel); return b; };
  const at = async (sel, fx = 0.5, fy = 0.5) => { const b = await box(sel); return { x: b.x + b.width * fx, y: b.y + b.height * fy }; };
  const move = async (p, ms = 700) => {
    const a = { ...pos }, n = Math.max(2, Math.round(ms / 16));
    for (let i = 1; i <= n; i++) { const k = ease(i / n); await page.mouse.move(a.x + (p.x - a.x) * k, a.y + (p.y - a.y) * k); await page.waitForTimeout(16); }
    pos = { ...p };
  };
  const api = {
    page, wait: ms => page.waitForTimeout(ms), at, move,
    click: async (sel, o = {}) => { await move(await at(sel, o.fx, o.fy), o.ms || 700); await page.waitForTimeout(o.before || 150); await page.mouse.down(); await page.waitForTimeout(110); await page.mouse.up(); await page.waitForTimeout(o.after || 250); },
    drag: async (sel, dx, dy, o = {}) => {
      await move(await at(sel, o.fx, o.fy), o.ms || 700); await page.waitForTimeout(200); await page.mouse.down(); await page.waitForTimeout(120);
      const a = { ...pos }, n = Math.max(2, Math.round((o.dur || 900) / 16));
      for (let i = 1; i <= n; i++) { const k = ease(i / n); await page.mouse.move(a.x + dx * k, a.y + dy * k); await page.waitForTimeout(16); }
      pos = { x: a.x + dx, y: a.y + dy }; await page.waitForTimeout(150); await page.mouse.up(); await page.waitForTimeout(250);
    },
    eval: (f, a) => page.evaluate(f, a),
  };
  // recording: the screen (frames with their times) and the sound (from the same clock)
  const cdp = await page.context().newCDPSession(page);
  const frames = [];
  cdp.on('Page.screencastFrame', async f => {
    const file = path.join(work, `f${String(frames.length).padStart(6, '0')}.jpg`);
    fs.writeFileSync(file, Buffer.from(f.data, 'base64'));
    frames.push({ file, t: f.metadata.timestamp });
    cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: W, maxHeight: H, everyNthFrame: 1 });
  const tStart = Date.now() / 1000;
  await scenario.run(api);
  const tEnd = Date.now() / 1000;
  await cdp.send('Page.stopScreencast');
  const aud = await page.evaluate(() => window.__rec && window.__rec.t0 || null);
  const audioB64 = await page.evaluate(() => new Promise(res => {
    const R = window.__rec; if (!R || !R.mr) return res(null);
    R.mr.onstop = async () => { const b = new Blob(R.chunks, { type: 'audio/webm' }); const buf = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i += 32768) s += String.fromCharCode.apply(null, buf.subarray(i, i + 32768)); res(btoa(s)); };
    R.mr.stop();
  }));
  await browser.close(); server.close();
  // the frames held for as long as they were on screen, then 30 fps; the sound placed on the same clock
  const t0 = frames[0].t;
  let list = '';
  for (let i = 0; i < frames.length; i++) {
    const d = (i + 1 < frames.length ? frames[i + 1].t : tEnd) - frames[i].t;
    list += `file '${frames[i].file}'\nduration ${Math.max(0.001, d).toFixed(4)}\n`;
  }
  list += `file '${frames[frames.length - 1].file}'\n`;
  fs.writeFileSync(path.join(work, 'list.txt'), list);
  const args = ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(work, 'list.txt')];
  if (audioB64) {
    fs.writeFileSync(path.join(work, 'audio.webm'), Buffer.from(audioB64, 'base64'));
    const off = aud - t0;          // the sound began this long after the first frame
    args.push('-itsoffset', off.toFixed(3), '-i', path.join(work, 'audio.webm'));
  }
  args.push('-vf', 'fps=30,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-movflags', '+faststart');
  if (audioB64) args.push('-c:a', 'aac', '-b:a', '192k', '-shortest');
  args.push(out);
  execFileSync('ffmpeg', args, { stdio: 'inherit' });
  const span = frames[frames.length - 1].t - t0;
  console.log(JSON.stringify({ frames: frames.length, seconds: +(tEnd - t0).toFixed(2), fps: +(frames.length / span).toFixed(1), audio: !!audioB64, audioOffset: aud ? +(aud - t0).toFixed(3) : null, out }));
  if (!process.env.KEEP) fs.rmSync(work, { recursive: true, force: true });
})();
