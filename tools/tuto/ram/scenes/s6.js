// scene 6: the RAM recording itself (SRC T6) with overdub: a layer more each time round
const C = require('../ram_common');
const mute = async (a, i) => a.drag(`.pad >> nth=${i}`, 0, 70, { ms: 120, dur: 160 });
module.exports = {
  setup: async a => { await C.play(a); await C.ramOn(a, 5); await C.take(a, 'MAIN', 1); await C.side(a, 'PLAY'); await C.playTrigs(a, [0]);
    for (const i of [0, 1, 2, 3, 4, 6, 7]) await mute(a, i); await a.click(C.sideOpt('DAC', 3), C.fast); await a.wait(1500); },
  run: async a => {
    await a.wait(800);
    a.mark('rec_side'); await a.click(C.sideOpt('SIDE', 3), { ms: 900 }); await a.wait(1300);
    a.mark('self'); await a.turnTo('SRC', 'T6', { ms: 800, speed: 150 }); await a.wait(1500);
    a.mark('ovdb'); await a.turnTo('OVDB', v => parseFloat(v) >= 50, { ms: 800, speed: 200 }); await a.wait(1500);
    a.mark('levl'); await a.turnTo('LEVL', v => parseFloat(v) <= -6, { ms: 800, speed: 160, dir: 1 }); await a.wait(1500);
    a.mark('rec'); await a.click(C.step(0), { ms: 900 }); await a.wait(10000);
    a.mark('keep'); await a.click(C.step(0), { ms: 700 }); await a.wait(3500);
  },
};
