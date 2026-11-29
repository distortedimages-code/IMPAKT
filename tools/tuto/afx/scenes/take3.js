// AFX take 3: towards the pads — CHOIR alone, clean; the 808 in; the VERB track (the CHOIR is heard through it) ducked
// under it (TONE, AMP: DUCK up to the top); then its lines set moving (MORE side: DPTH); back to the CHOIR
module.exports = {
  state: '../afx3.json',
  setup: async a => {
    const G = require('./common')(a);
    await a.eval(() => { const I = window.__impakt; I.selectTrack(1); I.renderAll(); });
    await G.start(); await a.wait(1500); await a.move({ x: 1500, y: 600 }, 150);
  },
  run: async a => {
    const G = require('./common')(a);
    a.mark('play'); await G.tap('#play', 500);
    await a.until(1, 12); a.mark('kick'); await G.swipe(0);
    await a.until(3, 0); a.mark('verb'); await G.tap('.pad >> nth=6', 350);
    await a.until(4, 0); a.mark('tone'); await G.tap('.ptab >> nth=1', 350);
    await a.until(4, 8); a.mark('amp'); await G.tap('button.rtab >> text=AMP', 350);
    await a.until(5, 4); a.mark('duck'); await G.turn('DUCK', 190, 1400);
    await a.until(8, 0); a.mark('seq'); await G.tap('.ptab >> nth=0', 350);
    await a.until(8, 8); a.mark('more'); await a.click('.knob[aria-label="SIDE"]', { ms: 350, fy: 0.75, before: 70, after: 120 });
    await a.until(9, 4); a.mark('dpth'); await G.turn('DPTH', 150, 1600);
    await a.until(12, 0); a.mark('choir'); await G.tap('.pad >> nth=1', 350);
    await a.move({ x: 1700, y: 1000 }, 1200);
    await a.until(16, 0); a.mark('end');
  },
};
