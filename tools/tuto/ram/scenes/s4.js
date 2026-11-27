// scene 4: played back, sliced, a slice per step
const C = require('../ram_common');
const lower = async (a, i) => { await a.drag(C.step(i), 0, 60, { ms: 500, dur: 300 }); };
module.exports = {
  setup: async a => { await C.play(a); await C.ramOn(a, 5); await C.take(a, 'T8'); await a.wait(400); },
  run: async a => {
    await a.wait(800);
    a.mark('play'); await a.click(C.sideOpt('SIDE', 0), { ms: 900 }); await a.wait(1600);
    a.mark('trigs'); for (const s of [0, 2, 4, 6, 8, 10, 12, 14]) await a.click(C.step(s), { ms: 300, after: 120 });
    await a.wait(1600);
    a.mark('mute8'); await a.drag('.pad >> nth=7', 0, 70, { ms: 900, dur: 380 }); await a.wait(2600);
    a.mark('slce'); await a.click(C.sideOpt('SLCE', 3), { ms: 900 }); await a.wait(3200);
    a.mark('lift'); await a.dbl(C.step(2), { ms: 900 }); await a.wait(1200);
    a.mark('strt'); await a.turnTo('STRT', 'SL 5/8', { ms: 900, speed: 200 }); await a.wait(1600);
    await lower(a, 2); await a.wait(600);
    a.mark('rev'); await a.dbl(C.step(6), { ms: 900 }); await a.wait(500);
    await a.click(C.sideOpt('MODE', 1), { ms: 800 }); await a.wait(1400);
    await lower(a, 6); await a.wait(600);
    a.mark('tune'); await a.dbl(C.step(10), { ms: 900 }); await a.wait(500);
    await a.turnTo('TUNE', v => parseFloat(v) >= 12, { ms: 800, speed: 260 }); await a.wait(1400);
    await lower(a, 10); await a.wait(600);
    a.mark('listen'); await a.move({ x: a.W * 0.7, y: a.H * 0.45 }, 900); await a.wait(5200);
  },
};
