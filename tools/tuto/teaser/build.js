// the teaser's song, built in the real page with its own presets, saved as a project (state.json) that the capture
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
const SONG = {
  bpm: 120, swing: 0, scale: [0, 1, 3, 5, 7, 8, 10], root: 0,
  tracks: [
    { m: 22, pre: 'GSFL:PURSUIT', q: 0, steps: { 0: {}, 4: {}, 8: {}, 12: {}, 14: { VEL: 0.55 } } },
    { m: 5, pre: 'GSFL:WAREHOUSE', q: 0, gain: 5, steps: { 4: {}, 12: {} } },
    { m: 20, pre: 'IKEDA:SINE BIT HAT', q: 0, gain: 3, steps: Object.fromEntries([...Array(16).keys()].map(i => [i, i % 4 === 2 ? {} : { VEL: i % 2 ? 0.5 : 0.35 }])), rat: { 7: 3, 15: 4 } },
    { m: 8, pre: 'AE:GANTZ GRAF', q: 0, steps: { 7: {}, 15: { VEL: 0.8 } } },
    { m: 9, pre: 'GSFL:DARK BASS', q: 1, gain: -2, steps: { 2: {}, 6: {}, 10: { NOTE: 1 }, 14: {}, 15: { NOTE: 3 } } },
    { ram: true },
    { m: 6, pre: 'GSFL:DARK STAB', q: 1, len: 7, steps: { 0: {}, 3: { NOTE: 7 } } },
    { m: 11, pre: 'GSFL:METAL STUTTER', q: 0, gain: 6, steps: { 13: { VEL: 0.8 } } },
  ],
  // the RAM: step -> slice, ratchets, reversed steps, transposed steps
  ram: { slices: [0, 0, 6, 3, 4, 4, 14, 7, 8, 1, 10, 10, 12, 15, 13, 2], rat: { 1: 2, 11: 3, 15: 4 }, rev: [6, 13], tune: { 9: 12, 14: -12 } },
};

(async () => {
  const out = path.resolve(process.argv[2] || 'state.json');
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
      const m = T.ram ? 27 : T.m;
      I.changeMachine(m);
      if (!T.ram) {
        const e = I.presetEntries(m).find(x => x.kind === 'f' && x.tag + ':' + x.name === T.pre);
        if (!e) { log.push('no preset ' + T.pre); return; }
        const vals = I.presetValues(m, e);
        for (const k in vals) I.setTrackParam(+k, vals[k]);
        I.state.tracks[t].pre = { m, kind: 'f', name: e.name };
      }
    });
    const s = I.state;
    s.g = I.demoState().g.slice(); s.g[G.BPM] = SONG.bpm; s.g[G.SWING] = SONG.swing;
    s.scale = SONG.scale.reduce((a, n) => a | (1 << ((n + SONG.root) % 12)), 0); s.qroot = SONG.root;
    const lockOf = o => { const l = {}; if (o.VEL != null) l[P.VEL] = o.VEL; if (o.NOTE != null) l[P.NOTE] = nv(o.NOTE); return l; };
    SONG.tracks.forEach((T, t) => {
      const tr = s.tracks[t];
      tr.len = T.len || 16; tr.q = T.q == null ? 1 : T.q;
      if (T.ram) return;
      if (T.gain) tr.p[P.VOL] = Math.min(1, tr.p[P.VOL] * Math.pow(10, T.gain / 20));
      for (const i in T.steps) { tr.steps[i] = { on: 1, l: lockOf(T.steps[i]) }; }
      for (const i in T.rat || {}) tr.steps[i].r = T.rat[i];
    });
    // the RAM
    const R = s.tracks[5], RM = SONG.ram;
    Object.assign(R.p, { [P.A]: 0, [P.B]: 1, [P.C]: mid(0, 4), [P.D]: mid(4, 5), [P.E]: mid(0, 5), [P.F]: mid(0, 4),
      [P.RSRC]: mid(1, 10), [P.RLEN]: mid(7, 12), [P.RLEV]: 0.5, [P.RTHR]: 0, [P.ROVD]: 0, [P.RMON]: 0, [P.RBUF]: mid(0, 9),
      // PRISM, ready but off (MIX at OFF): 16 saw-ish voices that follow the level, a little brighter, the deepest lows left out
      [P.PVOI]: mid(15, 16), [P.PWAV]: 0.67, [P.PDYN]: 0.5, [P.PTLT]: 0.65, [P.PWID]: 0.62, [P.PGLD]: 0.3, [P.VOL]: 0.9 });
    R.mute = 1; R.q = 0;
    RM.slices.forEach((sl, i) => {
      const l = { [P.A]: mid(sl, 16) };
      if (RM.rev.includes(i)) l[P.C] = mid(1, 4);
      if (RM.tune[i] != null) l[P.TUNE] = 0.5 + RM.tune[i] / 48;
      R.steps[i] = { on: 1, l };
      if (RM.rat[i]) R.steps[i].r = RM.rat[i];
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
