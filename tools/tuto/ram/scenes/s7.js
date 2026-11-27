// scene 7: track 7 plays track 6's take (BUF T6), its own trigs, slices and pitch
const C = require('../ram_common');
const mute = async (a, i) => a.drag(`.pad >> nth=${i}`, 0, 70, { ms: 120, dur: 160 });
module.exports = {
  setup: async a => { await C.play(a); await C.ramOn(a, 5); await C.take(a, 'MAIN', 1); await C.side(a, 'PLAY'); await C.playTrigs(a, [0]);
    for (const i of [1, 2, 3, 4, 7]) await mute(a, i); await a.click(C.sideOpt('DAC', 3), C.fast); await a.wait(1200); },
  run: async a => {
    await a.wait(800);
    a.mark('pad7'); await a.click('.pad >> nth=6', { ms: 900 }); await a.wait(900);
    a.mark('mid'); await a.click('#mid', { ms: 900 }); await a.wait(1000);
    a.mark('ram7'); await a.click('#mpick button[data-m="27"]', { ms: 900 }); await a.wait(1000);
    a.mark('rec_side'); await a.click(C.sideOpt('SIDE', 3), { ms: 800 }); await a.wait(900);
    a.mark('buf'); await a.turnTo('BUF', 'T6', { ms: 800, speed: 140 }); await a.wait(1600);
    a.mark('play'); await a.click(C.sideOpt('SIDE', 0), { ms: 800 }); await a.wait(700);
    a.mark('trigs'); for (const s of [0, 3, 6, 10, 13]) await a.click(C.step(s), { ms: 320, after: 120 }); await a.wait(1500);
    a.mark('slce'); await a.click(C.sideOpt('SLCE', 4), { ms: 800 }); await a.wait(1600);
    a.mark('tune'); await a.turnTo('TUNE', v => parseFloat(v) <= -12, { ms: 800, speed: 260, dir: 1 }); await a.wait(1200);
    a.mark('listen'); await a.move({ x: a.W * 0.7, y: a.H * 0.45 }, 900); await a.wait(4500);
  },
};
