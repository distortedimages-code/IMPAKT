// AFX take 1b: already violent (FUZZ, the GLITCH, WTF?!): the RADIO's stutter brought in, then the master at its worst:
// the GLITCH's CRPT on DSTR, the master DRV on BENT and driven
module.exports = {
  state: '../afx1b.json',
  setup: async a => {
    const G = require('./common')(a);
    await a.eval(() => { const I = window.__impakt; I.selectTrack(4); I.renderAll(); });
    await G.start(); await a.wait(1500); await a.move({ x: 1500, y: 600 }, 150);
  },
  run: async a => {
    const G = require('./common')(a);
    a.mark('play'); await G.tap('#play', 500);
    await a.until(1, 0); a.mark('radio'); await G.tap('.pad >> nth=6', 300);
    await a.until(1, 13); a.mark('unmute'); await G.swipe(6);
    await a.until(4, 0); a.mark('mastr'); await G.tap('.ptab >> nth=4', 350);
    await a.until(4, 8); a.mark('glch'); await G.tap('#gtabs .tab >> nth=5', 300);
    await a.until(5, 12); a.mark('dstr'); await G.tap('button[data-g="149"][data-i="2"]', 300);
    await a.until(7, 0); a.mark('drv'); await G.tap('#gtabs .tab >> nth=2', 300);
    await a.until(7, 8); a.mark('modl'); await G.turn('MODL', 96, 700);
    a.mark('ddrv'); await G.turn('DRIV', 63, 600);
    a.mark('peak'); await a.move({ x: 1500, y: 800 }, 900);
    await a.until(12, 0); a.mark('end');
  },
};
