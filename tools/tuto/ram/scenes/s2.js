// scene 2: RAM on track 6
const C = require('../ram_common');
module.exports = {
  setup: async a => { await C.play(a); await a.wait(1200); },
  run: async a => {
    await a.wait(900);
    a.mark('pad'); await a.click('.pad >> nth=5', { ms: 900 }); await a.wait(1500);
    a.mark('picker'); await a.click('#mid', { ms: 900 }); await a.wait(1800);
    a.mark('ram'); await a.click('#mpick button[data-m="27"]', { ms: 1000 }); await a.wait(800);
    a.mark('empty'); await a.move({ x: a.W * 0.6, y: a.H * 0.62 }, 900); await a.wait(4200);
  },
};
