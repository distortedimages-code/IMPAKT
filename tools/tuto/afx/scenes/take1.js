// AFX take 1 v4 (120 BPM): the big kick alone, then the percussion one by one (NOISE, DATA, WEST, HEX·TM: each shown,
// then unmuted on the bar), BEND on everything (MIX up, then down), then violent: FUZZ on the WEST, the master GLITCH,
// WTF?!
module.exports = {
  state: '../afx1t.json',
  setup: async a => {
    const G = require('./common')(a);
    await a.eval(() => { const I = window.__impakt; I.selectTrack(0); I.renderAll(); });
    await G.start(); await a.wait(1200); await a.move({ x: 1500, y: 600 }, 150);
  },
  run: async a => {
    const G = require('./common')(a);
    a.mark('play'); await G.tap('#play', 500);
    for (const [bar, pad, name] of [[1, 1, 'noise'], [2, 2, 'data'], [3, 3, 'west'], [4, 5, 'hex']]) {
      await a.until(bar, 6); a.mark(name); await G.tap(`.pad >> nth=${pad}`, 350);
      await a.until(bar, 14); a.mark(name + 'In'); await G.swipe(pad);
    }
    await a.until(5, 8); a.mark('bend'); await G.tap('.pad >> nth=7', 350);
    await a.until(6, 0); a.mark('bmix'); await G.turn('MIX', 108, 1200);
    await a.until(7, 12); a.mark('bmix0'); await G.turn('MIX', -110, 500);
    await a.until(8, 8); a.mark('fuzz'); await G.tap('.pad >> nth=4', 350);
    await a.until(9, 0); a.mark('fmix'); await G.turn('MIX', 126, 900);
    await a.until(10, 4); a.mark('fdriv'); await G.turn('DRIV', 63, 700);
    await a.until(11, 8); a.mark('mastr'); await G.tap('.ptab >> nth=4');
    await a.until(12, 0); a.mark('glch'); await G.tap('#gtabs .tab >> nth=5', 300); await G.tap('#mon', 300);
    await a.until(12, 12); a.mark('rpt'); await G.turn('RPT', 108, 700);
    a.mark('brk'); await G.turn('BRK', 72, 600);
    a.mark('bend2'); await G.turn('BEND', 90, 600);
    a.mark('crpt'); await G.turn('CRPT', 63, 600);
    await a.until(16, 0); a.mark('seq'); await G.tap('.ptab >> nth=0', 350);
    await a.until(16, 8); a.mark('wtf'); await G.drag('#rlive', 130, 900); a.mark('WTF=' + await a.eval(() => document.getElementById('rlive').getAttribute('aria-valuenow')));
    await a.move({ x: 1500, y: 700 }, 900);
    await a.until(19, 0); a.mark('end');
  },
};
