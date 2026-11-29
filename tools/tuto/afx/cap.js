// IMPAKT tutorial capture (v2): drives the real page (dist/local) at 2560 x 1440 (laid out as 1280 x 720, drawn 2x, so the
// edit can zoom in to 1.33x at full sharpness), a visible cursor, and keeps a raw clip: the frames with their times, the
// instrument's sound, and named marks for the edit.  usage: node cap.js <scenario.js> <clip dir>
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const path = require('path'), http = require('http'), fs = require('fs');
const dir = '/home/claude/impakt/dist/local';
const W = 2560, H = +(process.env.CAP_H || 1440), ZOOM = 2;
const PORT = 8800 + Math.floor(Math.random() * 150);
const STATION = path.join(__dirname, process.env.STATION || 'station.mp3');
// the station answers once the audio runs (api.radioGo): a receiver that goes on air before the engine exists never
// tells it so (the page posts its state to a node not yet made) and waits for ever, BUFFERING
let radioGo = null; const radioReady = new Promise(r => { radioGo = r; });
const server = http.createServer((req, res) => {
  if (req.url.split('?')[0] === '/radio.mp3' && fs.existsSync(STATION)) {
    // IMPAKT FM: the file in 4 KB pieces at 128 kbit/s (a little ahead), looped, like a station that never ends
    radioReady.then(() => {
    const buf = fs.readFileSync(STATION); let at = 0, sent = 0; const t0 = Date.now(), rate = 16000;
    res.writeHead(200, { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'no-store', 'icy-name': 'IMPAKT FM' });
    const tick = setInterval(() => {
      const due = (Date.now() - t0) / 1000 * rate + rate * 1.5;
      while (sent < due) { const n = Math.min(4096, buf.length - at); if (!res.write(buf.subarray(at, at + n))) break; at = (at + n) % buf.length; sent += n; }
    }, 50);
    req.on('close', () => clearInterval(tick));
    }); return;
  }
  const f = path.join(dir, decodeURIComponent(req.url.split('?')[0]).replace(/^\/$/, '/index.html'));
  if (!f.startsWith(dir) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.html') ? 'text/html' : f.endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(PORT);

const INIT = z => {
  const orig = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (dest, ...rest) {
    const r = orig.call(this, dest, ...rest);
    if (typeof AudioWorkletNode !== 'undefined' && this instanceof AudioWorkletNode && dest instanceof AudioDestinationNode && !window.__rec) {
      const md = this.context.createMediaStreamDestination(); orig.call(this, md);
      const R = window.__rec = { chunks: [], t0: 0 };
      const mr = new MediaRecorder(md.stream, { mimeType: 'audio/webm;codecs=opus', audioBitsPerSecond: 320000 });
      mr.ondataavailable = e => R.chunks.push(e.data); R.mr = mr;
      mr.onstart = () => { R.t0 = Date.now() / 1000; };
      mr.start(500);
    }
    return r;
  };
  Object.defineProperty(window, 'devicePixelRatio', { get: () => z });
  window.addEventListener('DOMContentLoaded', () => {
    const c = document.createElement('div');
    c.id = '__cur';
    c.innerHTML = '<div class="ring"></div><svg width="44" height="44" viewBox="0 0 30 30"><path d="M3 2 L3 24 L9 18.5 L13 27.5 L17 25.8 L13 17 L21 17 Z" fill="#111" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/></svg>';
    const st = document.createElement('style');
    st.textContent = `#__cur{position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;transform:translate(-200px,-200px);will-change:transform}
      #__cur svg{position:absolute;left:-4px;top:-3px;filter:drop-shadow(0 3px 4px rgba(0,0,0,.35))}
      #__cur .ring{position:absolute;left:-26px;top:-26px;width:52px;height:52px;border-radius:50%;border:4px solid rgba(233,71,43,.95);opacity:0;transform:scale(.4);transition:opacity .2s,transform .2s}
      #__cur.down .ring{opacity:1;transform:scale(1);background:rgba(233,71,43,.18)}`;
    document.head.appendChild(st); document.documentElement.appendChild(c);
    const mv = e => { c.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; };
    for (const ev of ['mousemove', 'pointermove']) window.addEventListener(ev, mv, true);
    for (const ev of ['mousedown', 'pointerdown']) window.addEventListener(ev, () => c.classList.add('down'), true);
    for (const ev of ['mouseup', 'pointerup']) window.addEventListener(ev, () => c.classList.remove('down'), true);
  });
};

(async () => {
  const scenario = require(path.resolve(process.argv[2])), out = path.resolve(process.argv[3]);
  fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(path.join(out, 'f'), { recursive: true });
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  page.on('pageerror', e => console.log('pageerror', e.message));
  await page.addInitScript(INIT, ZOOM);
  // the project to open (built by build.js), installed before the page reads its storage
  if (scenario.state) await page.addInitScript(st => { try { localStorage.setItem('impakt.state.v4', st); } catch (e) {} }, fs.readFileSync(path.resolve(path.dirname(process.argv[2]), scenario.state), 'utf8'));
  // the transport, as the page shows it: bars counted (track 1 wrapping round), the time each one starts
  // the view can be locked (window.__lockY): nothing scrolls it away, focus included
  await page.addInitScript(() => { window.addEventListener('scroll', () => { if (window.__lockY != null && Math.abs(window.scrollY - window.__lockY) > 0.5) window.scrollTo(0, window.__lockY); }, true); });
  await page.addInitScript(() => {
    window.__bar = { bar: -1, step: -1, t: [] };
    setInterval(() => {
      const I = window.__impakt; if (!I || !I.ui || !I.ui.pos) return;
      const st = I.ui.pos.steps[0], B = window.__bar;
      if (st === B.step) return;
      if (st >= 0 && (B.step < 0 || st < B.step)) { B.bar++; B.t.push(Date.now() / 1000); }
      B.step = st;
    }, 4);
  });
  await page.goto(`http://localhost:${PORT}/index.html`);
  await page.addStyleTag({ content: `body{zoom:${ZOOM}} html{scrollbar-width:none} ::-webkit-scrollbar{display:none}` });
  await page.evaluate(() => window.dispatchEvent(new Event('resize'))); await page.waitForTimeout(1500);

  let pos = { x: W * 0.62, y: H * 0.55 };
  const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const box = async sel => { const l = page.locator(sel).first(); const b = await l.boundingBox(); if (!b) throw new Error('not on screen: ' + sel); return b; };   // (no scrolling: the view is locked)
  const at = async (sel, fx = 0.5, fy = 0.5) => { const b = await box(sel); return { x: b.x + b.width * fx, y: b.y + b.height * fy }; };
  // every gesture runs on the clock, whatever each step costs: its length is what was asked
  const tween = async (ms, f) => { const t0 = Date.now(); for (;;) { const u = Math.min(1, (Date.now() - t0) / ms); await f(ease(u)); if (u >= 1) break; await page.waitForTimeout(8); } };
  const move = async (p, ms = 700) => {
    const a = { ...pos };
    await tween(ms, k => page.mouse.move(a.x + (p.x - a.x) * k, a.y + (p.y - a.y) * k));
    pos = { ...p };
  };
  const marks = [];
  const knobSel = name => `.knob[aria-label="${name}"] svg`;
  const api = {
    page, W, H, at, move, knobSel,
    wait: ms => page.waitForTimeout(ms),
    radioGo: () => radioGo(),
    mark: name => { marks.push({ name, t: Date.now() / 1000 }); },
    click: async (sel, o = {}) => { await move(await at(sel, o.fx, o.fy), o.ms || 650); await page.waitForTimeout(o.before || 140); await page.mouse.down(); await page.waitForTimeout(100); await page.mouse.up(); await page.waitForTimeout(o.after || 220); },
    dbl: async (sel, o = {}) => { await move(await at(sel, o.fx, o.fy), o.ms || 650); await page.waitForTimeout(140);
      for (let k = 0; k < 2; k++) { await page.mouse.down(); await page.waitForTimeout(70); await page.mouse.up(); await page.waitForTimeout(110); } await page.waitForTimeout(200); },
    drag: async (sel, dx, dy, o = {}) => {
      await move(await at(sel, o.fx, o.fy), o.ms || 650); await page.waitForTimeout(160); await page.mouse.down(); await page.waitForTimeout(110);
      const a = { ...pos };
      await tween(o.dur || 900, k => page.mouse.move(a.x + dx * k, a.y + dy * k));
      pos = { x: a.x + dx, y: a.y + dy }; await page.waitForTimeout(140); await page.mouse.up(); await page.waitForTimeout(220);
    },
    // a knob turned until it reads `text` (its aria-valuetext), a few pixels at a time
    turnTo: async (name, text, o = {}) => {
      const sel = knobSel(name);
      await move(await at(sel), o.ms || 650); await page.waitForTimeout(160); await page.mouse.down(); await page.waitForTimeout(110);
      const read = () => page.evaluate(n => { const k = document.querySelector(`.knob[aria-label="${n}"]`); return k ? k.getAttribute('aria-valuetext') : null; }, name);
      const ok = typeof text === 'function' ? text : text instanceof RegExp ? (v => text.test(v || '')) : (v => (Array.isArray(text) ? text : [text]).includes(v));
      let v = await read(), y = pos.y, guard = 0;
      const dir = o.dir || -1;                       // -1: up (more), +1: down (less)
      const speed = o.speed || 240;                  // pixels a second, on the clock
      let last = Date.now();
      while (!ok(v) && guard++ < 4000) { await page.waitForTimeout(10); const now = Date.now(); const sp = o.fine && o.fine(v) ? (o.slow || 50) : speed; y += dir * sp * (now - last) / 1000; last = now; await page.mouse.move(pos.x, y); v = await read(); }
      pos = { x: pos.x, y }; await page.waitForTimeout(160); await page.mouse.up(); await page.waitForTimeout(200);
      if (!ok(v)) console.log('turnTo: ' + name + ' stopped at ' + v);
      return v;
    },
    // the page scrolled smoothly to put `sel` (or a y in page pixels) where asked
    scrollTo: async (target, o = {}) => {
      const y1 = typeof target === 'number' ? target : await page.evaluate(([s, f]) => { const e = document.querySelector(s); const r = e.getBoundingClientRect(); return window.scrollY + r.top - innerHeight * f; }, [target, o.f == null ? 0.1 : o.f]);
      const y0 = await page.evaluate(() => window.scrollY);
      await tween(o.ms || 900, k => page.evaluate(y => window.scrollTo(0, y), y0 + (y1 - y0) * k));
    },
    eval: (f, a) => page.evaluate(f, a),
    pos: () => page.evaluate(() => ({ bar: window.__bar.bar, step: window.__bar.step })),
    // wait until the transport reaches step `s` of bar `b` (or later)
    until: async (b, s = 0) => { for (;;) { const p = await page.evaluate(() => [window.__bar.bar, window.__bar.step]); if (p[0] > b || (p[0] === b && p[1] >= s)) return p; await page.waitForTimeout(6); } },
  };
  if (scenario.setup) await scenario.setup(api);
  await page.mouse.move(pos.x, pos.y);
  // the recording: the frames with their times, the sound from its first sample
  const cdp = await page.context().newCDPSession(page);
  const frames = [];
  cdp.on('Page.screencastFrame', async f => {
    const name = `${String(frames.length).padStart(6, '0')}.jpg`;
    fs.writeFileSync(path.join(out, 'f', name), Buffer.from(f.data, 'base64'));
    frames.push({ n: name, t: f.metadata.timestamp });
    cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 88, maxWidth: W, maxHeight: H, everyNthFrame: 1 });
  const tStart = Date.now() / 1000; marks.push({ name: 'start', t: tStart });
  await scenario.run(api);
  const tEnd = Date.now() / 1000; marks.push({ name: 'end', t: tEnd });
  await page.waitForTimeout(300);
  await cdp.send('Page.stopScreencast');
  const barT = await page.evaluate(() => window.__bar.t);
  const audio = await page.evaluate(() => new Promise(res => {
    const R = window.__rec; if (!R || !R.mr) return res(null);
    R.mr.onstop = async () => { const b = new Blob(R.chunks, { type: 'audio/webm' }); const buf = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i += 32768) s += String.fromCharCode.apply(null, buf.subarray(i, i + 32768)); res({ t0: R.t0, b64: btoa(s) }); };
    R.mr.stop();
  }));
  await browser.close(); server.close();
  const t0 = frames[0].t;
  if (audio) {
    fs.writeFileSync(path.join(out, 'audio.webm'), Buffer.from(audio.b64, 'base64'));
    // decoded on its own timestamps (a stretch of silence may come without packets): gaps filled, never closed up
    require('child_process').execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(out, 'audio.webm'), '-af', 'aresample=async=1:first_pts=0', '-ar', '48000', '-ac', '2', path.join(out, 'audio.wav')]);
  }
  // all times relative to the first frame
  const meta = { w: W, h: H, frames: frames.map(f => ({ n: f.n, t: +(f.t - t0).toFixed(4) })), end: +(tEnd - t0).toFixed(3),
    audio: audio ? { file: 'audio.wav', at: +(audio.t0 - t0).toFixed(4) } : null,
    marks: Object.fromEntries(marks.map(m => [m.name, +(m.t - t0).toFixed(3)])), bars: barT.map(t => +(t - t0).toFixed(3)) };
  fs.writeFileSync(path.join(out, 'clip.json'), JSON.stringify(meta));
  console.log(JSON.stringify({ clip: out, frames: frames.length, seconds: meta.end, fps: +(frames.length / meta.end).toFixed(1), audio: !!audio, marks: meta.marks }));
})();
