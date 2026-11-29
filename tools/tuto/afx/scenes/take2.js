// AFX take 2: after the storm — HALO's chord every bar, its shimmer on VERB brought up, then the RADIO heard far away
module.exports = {
  state: '../afx2.json',
  setup: async a => {
    const G = require('./common')(a);
    await a.eval(() => { const I = window.__impakt; I.selectTrack(5); I.renderAll(); });
    await G.start(); await a.wait(1500); await a.move({ x: 1500, y: 600 }, 150);
  },
  run: async a => {
    const G = require('./common')(a);
    a.mark('play'); await G.tap('#play', 500);
    await a.until(2, 0); a.mark('verb'); await G.tap('.pad >> nth=7', 350);
    await a.until(2, 8); a.mark('vmix'); await G.turn('MIX', 108, 1400);
    await a.until(5, 0); a.mark('radio'); await G.tap('.pad >> nth=6', 350);
    await a.until(5, 13); a.mark('unmute'); await G.swipe(6);
    await a.until(9, 0); a.mark('halo'); await G.tap('.pad >> nth=5', 350);
    await a.move({ x: 1700, y: 1000 }, 1200);
    await a.until(14, 0); a.mark('end');
  },
};
