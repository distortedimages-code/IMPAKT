// AFX take A v5 (120 BPM): a classic beat that gets more complex — the 909 kick alone, then, each shown and unmuted on
// the bar: the hats, the snare, the ghost snares and rolls, the deep bass, the west coast sequence, the FM bells
module.exports = {
  state: '../afxAt.json',
  setup: async a => {
    const G = require('./common')(a);
    await a.eval(() => { const I = window.__impakt; I.selectTrack(0); I.renderAll(); });
    await G.start(); await a.wait(1200); await a.move({ x: 1500, y: 600 }, 150);
  },
  run: async a => {
    const G = require('./common')(a);
    a.mark('play'); await G.tap('#play', 500);
    for (const [bar, pad, name] of [[0, 1, 'hats'], [1, 2, 'snare'], [2, 3, 'ghost'], [3, 4, 'bass'], [5, 5, 'west'], [7, 6, 'fm']]) {
      await a.until(bar, 6); a.mark(name); await G.tap(`.pad >> nth=${pad}`, 350);
      await a.until(bar, 14); a.mark(name + 'In'); await G.swipe(pad);
    }
    await a.move({ x: 1500, y: 700 }, 900);
    await a.until(11, 0); a.mark('end');
  },
};
