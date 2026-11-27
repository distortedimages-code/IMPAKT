// scene 5: the mix resampled (SRC MAIN), the other tracks muted, the DAC, reversed
const C = require('../ram_common');
const mute = async (a, i, o = {}) => a.drag(`.pad >> nth=${i}`, 0, 70, Object.assign({ ms: 500, dur: 300 }, o));
module.exports = {
  setup: async a => { await C.play(a); await C.ramOn(a, 5); await C.take(a, 'T8'); await C.side(a, 'PLAY'); await C.playTrigs(a, [0]); await a.wait(300); },
  run: async a => {
    await a.wait(800);
    a.mark('rec_side'); await a.click(C.sideOpt('SIDE', 3), { ms: 900 }); await a.wait(1500);
    a.mark('main'); await a.turnTo('SRC', 'MAIN', { ms: 800, speed: 150, dir: 1 }); await a.wait(1800);
    a.mark('rec'); await a.click(C.step(0), { ms: 900 }); await a.wait(2700);
    a.mark('keep'); await a.click(C.step(0), { ms: 600 }); await a.wait(1400);
    a.mark('mute'); for (const i of [0, 1, 2, 3, 4, 6, 7]) await mute(a, i, { ms: 420 }); await a.wait(1200);
    a.mark('play'); await a.click(C.sideOpt('SIDE', 0), { ms: 900 }); await a.wait(4200);
    a.mark('dac'); await a.click(C.sideOpt('DAC', 3), { ms: 900 }); await a.wait(4200);
    a.mark('rev'); await a.click(C.sideOpt('MODE', 1), { ms: 900 }); await a.wait(4500);
  },
};
