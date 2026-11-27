// the boxes the edit aims at (frame pixels, 2560 x 1440), at the top of the page and in the working view
const C = require('../ram_common');
const fs = require('fs');
module.exports = {
  setup: async a => {},
  run: async a => {
    const boxes = async () => a.eval(() => {
      const q = (s, all) => { const es = all ? [...document.querySelectorAll(s)] : [document.querySelector(s)]; return es.filter(Boolean).map(e => { const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)]; }); };
      const k = n => q(`.knob[aria-label="${n}"]`)[0];
      return { play: q('#play')[0], mid: q('#mid')[0], screen: q('#screen')[0], machine: q('#machmod')[0], wave: q('#screen canvas')[0] || null,
        pads: q('.pad', true), steps: q('#steps .step', true), lockbar: q('#lockbar')[0], picker: q('#mpick')[0], rnow: q('#rnow')[0] || null, sideOpts: q('.knob[aria-label="SIDE"] .sw b', true), slceOpts: q('.knob[aria-label="SLCE"] .sw b', true), modeOpts: q('.knob[aria-label="MODE"] .sw b', true), dacOpts: q('.knob[aria-label="DAC"] .sw b', true),
        knobs: Object.fromEntries(['TUNE', 'DEC', 'STRT', 'LEN', 'MODE', 'SLCE', 'DAC', 'SIDE', 'SRC', 'TAKE', 'LEVL', 'THRS', 'OVDB', 'MONI', 'BUF', 'MIX'].map(n => [n, k(n)]).filter(([, v]) => v)) };
    });
    const out = {};
    await C.ramOn(a, 5); await a.wait(300);
    out.top = await boxes();
    await a.scrollTo(C.WORK, { ms: 60 }); await a.wait(300);
    out.work = await boxes();
    await C.side(a, 'REC'); await a.wait(300);
    out.workRec = await boxes();
    fs.writeFileSync('layout.json', JSON.stringify(out, null, 1));
    console.log(Object.keys(out.work.knobs).join(' '), 'screen', JSON.stringify(out.work.screen), 'machine', JSON.stringify(out.work.machine));
  },
};
