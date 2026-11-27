// a HALO preset's knobs, page by page, as the page shows them
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const path = require('path'), http = require('http'), fs = require('fs');
const dir = '/home/claude/impakt/dist/local', PORT = 8400 + Math.floor(Math.random() * 90);
const server = http.createServer((req, res) => { const f = path.join(dir, decodeURIComponent(req.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(dir) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.html') ? 'text/html' : f.endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream' }); fs.createReadStream(f).pipe(res); }).listen(PORT);
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto(`http://localhost:${PORT}/index.html`); await p.waitForTimeout(1200);
  for (const name of process.argv.slice(2)) {
    await p.evaluate(name => { const I = window.__impakt; I.selectTrack(5); I.changeMachine(28);
      if (name !== 'INIT') { const e = I.presetEntries(28).find(x => x.kind === 'f' && x.tag + ':' + x.name === name); const v = I.presetValues(28, e); for (const k in v) I.setTrackParam(+k, v[k]); } I.renderAll(); }, name);
    await p.waitForTimeout(200);
    const out = [];
    for (const i of [0, 1, 2, 3]) {
      await p.click(`.knob[aria-label="SIDE"] .sw b[data-i="${i}"]`); await p.waitForTimeout(150);
      out.push(await p.evaluate(() => [...document.querySelectorAll('#app .knob')].filter(k => k.offsetParent && k.closest('.mach, #mach, .machine, body')).slice(0, 8).map(k => k.getAttribute('aria-label') + '=' + k.getAttribute('aria-valuetext')).join(' ')));
    }
    const extra = await p.evaluate(() => { const I = window.__impakt, t = I.state.tracks[5]; return `REV=${t.p[I.P.REV].toFixed(2)} DLY=${t.p[I.P.DLY].toFixed(2)} VOL=${t.p[I.P.VOL].toFixed(2)} DEC=${t.p[I.P.DEC].toFixed(2)} TUNE=${t.p[I.P.TUNE].toFixed(3)}`; });
    console.log('== ' + name + '\n' + out.join('\n') + '\n' + extra);
  }
  await b.close(); server.close();
})();
