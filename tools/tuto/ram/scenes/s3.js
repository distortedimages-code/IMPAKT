// scene 3: a take of track 8
const C = require('../ram_common');
module.exports = {
  setup: async a => { await C.play(a); await C.ramOn(a, 5); await a.scrollTo(C.WORK, { ms: 60 }); await a.wait(900); },
  run: async a => {
    await a.wait(800);
    a.mark('side'); await a.click(C.sideOpt('SIDE', 3), { ms: 900 }); await a.wait(3200);
    a.mark('src'); await a.turnTo('SRC', 'T8', { ms: 900, speed: 160 }); await a.wait(1800);
    a.mark('take'); await a.move(await a.at(a.knobSel('TAKE')), 800); await a.wait(2400);
    a.mark('recclick'); await a.click(C.step(0), { ms: 900 }); a.mark('rec'); await a.wait(4600);
    a.mark('keep'); await a.click(C.step(0), { ms: 800 }); await a.wait(2600);
    a.mark('takebtn'); await a.move(await a.at('#rnow'), 900); await a.wait(1800);
    await a.click('#rnow', { ms: 200 }); a.mark('takenow'); await a.wait(3000);
  },
};
