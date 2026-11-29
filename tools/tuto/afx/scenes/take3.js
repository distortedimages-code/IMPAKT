// AFX take 3 (135 BPM): towards the pads, clean — HALO's chords and a solo voice following them (CHOIR); made a choir
// (SING up to 4.0, then the VOICE side: PART to TRIAD); the 808 in; the VERB track (HALO's space) ducked under it (TONE,
// AMP: DUCK to the top); its lines set moving (MORE side: DPTH); back to the CHOIR, the 808 out again: the choir alone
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
    await a.until(1, 12); a.mark('sing'); await G.turn('SING', 185, 1500);
    await a.until(3, 0); a.mark('voice'); await a.click('.knob[aria-label="SIDE"] >> text=VOICE', { ms: 350, before: 70, after: 120 });
    await a.until(3, 6); a.mark('part'); await G.turn('PART', 90, 700);
    await a.until(5, 0); a.mark('kick'); await G.swipe(0);
    await a.until(6, 0); a.mark('verb'); await G.tap('.pad >> nth=6', 350);
    await a.until(6, 8); a.mark('tone'); await G.tap('.ptab >> nth=1', 350);
    await a.until(7, 0); a.mark('amp'); await G.tap('button.rtab >> text=AMP', 350);
    await a.until(7, 6); a.mark('duck'); await G.turn('DUCK', 190, 1400);
    await a.until(10, 0); a.mark('seq'); await G.tap('.ptab >> nth=0', 350);
    await a.until(10, 6); a.mark('more'); await a.click('.knob[aria-label="SIDE"] >> text=MORE', { ms: 350, before: 70, after: 120 });
    await a.until(11, 0); a.mark('dpth'); await G.turn('DPTH', 150, 1600);
    await a.until(13, 0); a.mark('choir'); await G.tap('.pad >> nth=1', 350);
    await a.until(13, 12); a.mark('kickout'); await G.swipe(0);
    await a.move({ x: 1700, y: 1000 }, 1200);
    await a.until(17, 0); a.mark('end');
  },
};
