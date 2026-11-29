// AFX take HEX: the kick and the HEX·TM toms alone (GATED TOMS, low, in a room); DEC turned up: bigger, longer
module.exports = {
  state: '../afx1h.json',
  setup: async a => {
    const G = require('./common')(a);
    await a.eval(() => { const I = window.__impakt; I.selectTrack(5); I.renderAll(); });
    await G.start(); await a.wait(1200); await a.move({ x: 1500, y: 600 }, 150);
  },
  run: async a => {
    const G = require('./common')(a);
    a.mark('play'); await G.tap('#play', 500);
    await a.until(1, 4); a.mark('dec'); await G.turn('DEC', 54, 1500);
    await a.move({ x: 1500, y: 900 }, 900);
    await a.until(5, 0); a.mark('end');
  },
};
