// a teaser's song (a module: tempo, scale, tracks with presets, steps and locks, the master, the radio), built in the real page with its own presets, saved as a project (state.json) that the capture
// installs before the page loads.  usage: node build.js [out.json]
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const path = require('path'), http = require('http'), fs = require('fs');
const dir = '/home/claude/impakt/dist/local';
const PORT = 8600 + Math.floor(Math.random() * 90);
const server = http.createServer((req, res) => {
  const f = path.join(dir, decodeURIComponent(req.url.split('?')[0]).replace(/^\/$/, '/index.html'));
  if (!f.startsWith(dir) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.html') ? 'text/html' : f.endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(PORT);

// the song: 120 BPM, C phrygian; a driving industrial kit, the RAM on T6 (muted until it is shown, so its first take
// is the beat alone), its PLAY trigs already written: 16 slices, shuffled, a few stutters, two reversed, two transposed
const SONG = require(path.resolve(process.argv[2]));

(async () => {
  const out = path.resolve(process.argv[3] || 'state.json');
  const b = await chromium.launch(); const p = await b.newPage();
  p.on('pageerror', e => console.log('pageerror', e.message));
  await p.goto(`http://localhost:${PORT}/index.html`); await p.waitForTimeout(1500);
  const r = await p.evaluate(async SONG => {
    const I = window.__impakt, P = I.P, G = I.G, MS = 64;
    const mid = (i, n) => (i + 0.5) / n, nv = st => Math.max(0, Math.min(1, 0.5 + st / 48));
    const init = document.getElementById('init'); init.click(); init.click();
    await new Promise(r => setTimeout(r, 200));
    const log = [];
    SONG.tracks.forEach((T, t) => {
      I.selectTrack(t);
      const m = T.m;
      I.changeMachine(m);
      if (T.pre) {
        const e = I.presetEntries(m).find(x => x.kind === 'f' && x.tag + ':' + x.name === T.pre);
        if (!e) { log.push('no preset ' + T.pre); return; }
        const vals = I.presetValues(m, e);
        for (const k in vals) I.setTrackParam(+k, vals[k]);
        I.state.tracks[t].pre = { m, kind: 'f', name: e.name };
      }
    });
    const s = I.state;
    s.g = I.demoState().g.slice(); s.g[G.BPM] = SONG.bpm; s.g[G.SWING] = SONG.swing || 0;
    for (const k in SONG.g || {}) s.g[G[k]] = SONG.g[k];
    s.scale = SONG.scale.reduce((a, n) => a | (1 << ((n + SONG.root) % 12)), 0); s.qroot = SONG.root;
    if (SONG.radio) s.radio = SONG.radio;
    const lockOf = o => { const l = {}; for (const k in o) { if (k === 'r') continue; l[P[k]] = k === 'NOTE' ? nv(o[k]) : o[k]; } return l; };
    SONG.tracks.forEach((T, t) => {
      const tr = s.tracks[t];
      tr.len = T.len || 16; tr.q = T.q == null ? 1 : T.q; tr.mute = T.mute ? 1 : 0;
      if (T.gain) tr.p[P.VOL] = Math.min(1, tr.p[P.VOL] * Math.pow(10, T.gain / 20));
      for (const k in T.p || {}) tr.p[P[k]] = T.p[k];
      for (const i in T.steps || {}) { const o = T.steps[i]; tr.steps[i] = { on: 1, l: lockOf(o) }; if (o.r) tr.steps[i].r = o.r; }
    });
    return { log, state: I.serialState() };
  }, SONG);
  if (r.log.length) console.log(r.log.join('\n'));
  fs.writeFileSync(out, r.state);
  // check: the project loads, and what the knobs say
  const p2 = await b.newPage();
  await p2.addInitScript(s => { try { localStorage.setItem('impakt.state.v4', s); } catch (e) {} }, r.state);
  await p2.goto(`http://localhost:${PORT}/index.html`); await p2.waitForTimeout(1500);
  const chk = await p2.evaluate(() => {
    const I = window.__impakt, s = I.state;
    window.__ops = I.stateOps(s);
    return { bpm: s.g[I.G.BPM], scale: I.scaleName(s.scale, s.qroot), tracks: s.tracks.map((t, i) => `${i + 1} ${I.MACH[Math.floor(t.p[I.P.MACH] * 64)].id} ${t.pre ? t.pre.name : '-'} mute=${t.mute} len=${t.len} trigs=${t.steps.filter(x => x.on).length}`) };
  });
  console.log(JSON.stringify(chk, null, 1));
  const ops = await p2.evaluate(() => window.__ops);
  fs.writeFileSync(out.replace(/\.json$/, '') + '.ops.json', JSON.stringify(ops));
  const P = await p2.evaluate(() => { const o = {}; for (const k in window.__impakt.P) o[k] = window.__impakt.P[k]; return o; });
  const G = await p2.evaluate(() => { const o = {}; for (const k in window.__impakt.G) o[k] = window.__impakt.G[k]; return o; });
  fs.writeFileSync(path.join(path.dirname(out), 'pg.json'), JSON.stringify({ P, G }));
  await b.close(); server.close();
})();
