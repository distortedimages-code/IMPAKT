// the HALO teaser's song, built in the real page with its own presets, saved as a project (state.json) that the capture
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
  bpm: 80, swing: 0.1, scale: [0, 2, 3, 5, 7, 8, 10], root: 0,
  tracks: [
    { m: 0, pre: 'BOC:DUSTY BOOMBAP', q: 0, mute: 1, steps: { 0: {}, 7: { VEL: 0.6 }, 10: {} } },
    { m: 2, pre: 'BOC:BOOMBAP', q: 0, mute: 1, steps: { 4: {}, 12: {} } },
    { m: 4, pre: 'BOC:TAPE HAT', q: 0, mute: 1, steps: { 2: {}, 6: {}, 10: {}, 14: {}, 15: { VEL: 0.4 } } },
    { m: 6, pre: 'BOC:DX PIANO', q: 1, mute: 1, gain: -3, steps: { 0: { NOTE: 12 }, 6: { NOTE: 7 }, 11: { NOTE: 3 } } },
    { m: 9, pre: null, q: 1, mute: 0, steps: {} },
    { halo: true },
    { m: 18, pre: null, q: 1, mute: 0, steps: {} },
    { m: 7, pre: null, q: 0, mute: 0, steps: {} },
  ],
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
      const m = T.halo ? 28 : T.m;
      I.changeMachine(m);
      if (!T.halo && T.pre) {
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
      tr.len = T.len || 16; tr.q = T.q == null ? 1 : T.q; tr.mute = T.mute ? 1 : 0;
      if (T.halo) return;
      if (T.gain) tr.p[P.VOL] = Math.min(1, tr.p[P.VOL] * Math.pow(10, T.gain / 20));
      for (const i in T.steps) { tr.steps[i] = { on: 1, l: lockOf(T.steps[i]) }; }
      for (const i in T.rat || {}) tr.steps[i].r = T.rat[i];
    });
    // HALO on T6: a clean, slow chord (C minor triad), one trig a bar; the rest is turned up during the take
    const H = s.tracks[5];
    Object.assign(H.p, { [P.TUNE]: 0.5, [P.DEC]: 0.72, [P.A]: mid(3, 12), [P.B]: mid(0, 28), [P.C]: 0.15, [P.D]: 0.2, [P.E]: 0, [P.F]: mid(0, 4),
      [P.HSWL]: 0.76, [P.HGLD]: 0, [P.HMOD]: mid(0, 12), [P.HINV]: 0, [P.HARM]: mid(1, 3), [P.HDRF]: 0.3, [P.HWID]: 0.6,
      [P.HAIR]: 0.1, [P.HUNI]: 0, [P.HCUT]: 1, [P.HOPN]: 0, [P.HSUB]: 0,
      [P.GDTN]: 0, [P.GVAR]: 0, [P.GSHN]: 0, [P.GDRP]: 0, [P.HVIB]: 0, [P.HWRM]: 0,
      [P.REV]: 0.5, [P.DLY]: 0.12, [P.VOL]: 0.8 });
    H.q = 1; H.mute = 0; H.pre = null;
    H.steps[0] = { on: 1, l: {} };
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
