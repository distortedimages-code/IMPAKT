// scene 9: PRISM, a look: SIDE on OSC, MIX up
const C = require('../ram_common');
const mute = async (a, i) => a.drag(`.pad >> nth=${i}`, 0, 70, { ms: 120, dur: 160 });
module.exports = {
  setup: async a => { await C.play(a); await C.ramOn(a, 5); await C.take(a, 'MAIN', 1); await C.side(a, 'PLAY'); await C.playTrigs(a, [0, 8]);
    for (const i of [1, 2, 3, 4, 6, 7]) await mute(a, i); await a.wait(1200); },
  run: async a => {
    await a.wait(800);
    a.mark('osc'); await a.click(C.sideOpt('SIDE', 1), { ms: 900 }); await a.wait(1600);
    a.mark('mix'); await a.turnTo('MIX', v => parseFloat(v) >= 100 || v === 'FULL', { ms: 800, speed: 220 }); await a.wait(5200);
    a.mark('end9'); await a.wait(800);
  },
};
