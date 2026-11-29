// AFX take B v5: the pads and a solo voice (CHOIR on its VOICE side: PART SOLO), then two voices (PART +3RD), three
// (TRIAD), then a choir (the SING side: SING up to 4.0). Clean: no glitch
module.exports = {
  state: '../afxB.json',
  setup: async a => {
    const G = require('./common')(a);
    await a.eval(() => { const I = window.__impakt; I.selectTrack(1); I.renderAll(); });
    await G.start();
    await a.click('.knob[aria-label="SIDE"] >> text=VOICE', { ms: 300, before: 60, after: 120 });
    await a.wait(1200); await a.move({ x: 1500, y: 600 }, 150);
  },
  run: async a => {
    const G = require('./common')(a);
    a.mark('play'); await G.tap('#play', 500);
    await a.until(1, 5); a.mark('duo'); a.mark('PART=' + await a.turnTo('PART', '+3RD', { speed: 150, ms: 450 }));
    await a.until(2, 6); a.mark('trio'); a.mark('PART=' + await a.turnTo('PART', 'TRIAD', { speed: 200, ms: 300 }));
    await a.until(3, 6); a.mark('singside'); await a.click('.knob[aria-label="SIDE"] >> text=SING', { ms: 350, before: 70, after: 120 });
    await a.until(3, 12); a.mark('sing'); await G.turn('SING', 185, 1300); a.mark('SING=' + await G.read('SING'));
    await a.move({ x: 1700, y: 1000 }, 1200);
    await a.until(7, 0); a.mark('end');
  },
};
