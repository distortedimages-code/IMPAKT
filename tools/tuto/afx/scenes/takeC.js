// AFX take C v5: dark — the long kick alone; the dark bass in; ducked under the kick (TONE, AMP, DUCK to 127); the clap
// and the ticks in; BEND on the kick and the clap (MIX up); the master GLITCH on (RPT, CRPT, BRK)
module.exports = {
  state: '../afxCt.json',
  setup: async a => {
    const G = require('./common')(a);
    await a.eval(() => { const I = window.__impakt; I.selectTrack(0); I.renderAll(); });
    await G.start(); await a.wait(1200); await a.move({ x: 1500, y: 600 }, 150);
  },
  run: async a => {
    const G = require('./common')(a);
    a.mark('play'); await G.tap('#play', 500);
    await a.until(0, 4); a.mark('bass'); await G.tap('.pad >> nth=3', 350);
    await a.until(0, 10); a.mark('bassIn'); await G.swipe(3);
    await a.until(1, 4); a.mark('tone'); await G.tap('.ptab >> nth=1', 350);
    await a.until(1, 10); a.mark('amp'); await G.tap('button.rtab >> text=AMP', 350);
    await a.until(2, 2); a.mark('duck'); await G.turn('DUCK', 190, 900);
    await a.until(3, 0); a.mark('seq'); await G.tap('.ptab >> nth=0', 350);
    await a.until(3, 5); a.mark('perc'); await G.swipe(1); await G.swipe(4);
    await a.until(3, 11); a.mark('bend'); await G.tap('.pad >> nth=2', 350);
    await a.until(4, 2); a.mark('bmix'); await G.turn('MIX', 108, 1000);
    await a.until(5, 0); a.mark('mastr'); await G.tap('.ptab >> nth=4', 350);
    await a.until(5, 6); a.mark('glch'); await G.tap('#gtabs .tab >> nth=5', 300); await G.tap('#mon', 300);
    await a.until(6, 2); a.mark('rpt'); await G.turn('RPT', 108, 600);
    a.mark('crpt'); await G.turn('CRPT', 63, 500);
    await a.move({ x: 1500, y: 800 }, 900);
    await a.until(12, 4); a.mark('end');
  },
};
