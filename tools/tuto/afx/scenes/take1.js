// AFX take 1: the drill'n'bass groove, its tracks shown one by one (rolls, acid, hats), then violent: FUZZ on the
// drums and the acid, the master GLITCH, WTF?!, the radio stuttering, BEND on everything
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
    await a.until(4, 0); a.mark('acid'); await G.tap('#pages .pgk >> nth=0', 300); await G.tap('.pad >> nth=3');
    await a.until(5, 8); a.mark('hats'); await G.tap('.pad >> nth=2');
    await a.until(7, 0); a.mark('fuzz'); await G.tap('.pad >> nth=4');
    await a.until(7, 8); a.mark('fmix'); await G.turn('MIX', 126, 900);
    await a.until(8, 10); a.mark('fdriv'); await G.turn('DRIV', 63, 700);
    await a.until(10, 0); a.mark('mastr'); await G.tap('.ptab >> nth=4');
    await a.until(10, 8); a.mark('glch'); await G.tap('#gtabs .tab >> nth=5', 300); await G.tap('#mon', 300);
    await a.until(11, 4); a.mark('rpt'); await G.turn('RPT', 108, 700);
    a.mark('brk'); await G.turn('BRK', 72, 600);
    a.mark('bend'); await G.turn('BEND', 90, 600);
    a.mark('crpt'); await G.turn('CRPT', 63, 600);
    await a.until(15, 0); a.mark('seq'); await G.tap('.ptab >> nth=0', 350);
    await a.until(15, 8); a.mark('wtf'); await G.drag('#rlive', 130, 900); a.mark('WTF=' + await a.eval(() => document.getElementById('rlive').getAttribute('aria-valuenow')));
    await a.until(16, 6); a.mark('radio'); await G.tap('.pad >> nth=6', 300);
    await a.until(16, 13); a.mark('unmute'); await G.swipe(6);
    await a.until(18, 0); a.mark('bendfx'); await G.tap('.pad >> nth=7');
    await a.until(18, 8); a.mark('bmix'); await G.turn('MIX', 144, 800);
    a.mark('peak'); await a.move({ x: 1500, y: 700 }, 900);
    await a.until(22, 0); a.mark('end');
  },
};
