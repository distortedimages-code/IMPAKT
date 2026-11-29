// AFX take 1 (135 BPM): the drill'n'bass groove, its tracks shown (rolls, acid), then violent: FUZZ on the acid, the
// master GLITCH, WTF?!
module.exports = {
  state: '../afx1.json',
  setup: async a => {
    const G = require('./common')(a);
    await a.eval(() => { const I = window.__impakt; I.selectTrack(0); I.renderAll(); });
    await G.start(); await a.wait(1200); await a.move({ x: 1500, y: 600 }, 150);
  },
  run: async a => {
    const G = require('./common')(a);
    a.mark('play'); await G.tap('#play', 500);
    await a.until(1, 8); a.mark('snare'); await G.tap('.pad >> nth=1');
    await a.until(2, 6); a.mark('page2'); await G.tap('#pages .pgk >> nth=1');
    await a.until(3, 12); a.mark('acid'); await G.tap('#pages .pgk >> nth=0', 300); await G.tap('.pad >> nth=3');
    await a.until(5, 8); a.mark('fuzz'); await G.tap('.pad >> nth=4');
    await a.until(6, 4); a.mark('fmix'); await G.turn('MIX', 126, 900);
    await a.until(7, 8); a.mark('fdriv'); await G.turn('DRIV', 63, 700);
    await a.until(9, 0); a.mark('mastr'); await G.tap('.ptab >> nth=4');
    await a.until(9, 8); a.mark('glch'); await G.tap('#gtabs .tab >> nth=5', 300); await G.tap('#mon', 300);
    await a.until(10, 4); a.mark('rpt'); await G.turn('RPT', 108, 700);
    a.mark('brk'); await G.turn('BRK', 72, 600);
    a.mark('bend'); await G.turn('BEND', 90, 600);
    a.mark('crpt'); await G.turn('CRPT', 63, 600);
    await a.until(14, 0); a.mark('seq'); await G.tap('.ptab >> nth=0', 350);
    await a.until(14, 8); a.mark('wtf'); await G.drag('#rlive', 130, 900); a.mark('WTF=' + await a.eval(() => document.getElementById('rlive').getAttribute('aria-valuenow')));
    await a.move({ x: 1500, y: 700 }, 900);
    await a.until(17, 0); a.mark('end');
  },
};
