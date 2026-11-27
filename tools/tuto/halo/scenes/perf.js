// the HALO teaser's take: a chord that swells in from silence, then, a feature at a time: 9TH, a progression (AEON),
// glide (LEAD), spread, bloom, air and sub, age (detune, dropouts); the beat at the end. Knobs turned by exact amounts.
const C = require('../../ram/ram_common');
module.exports = {
  state: '../state.json',
  setup: async a => {
    await a.eval(() => { const I = window.__impakt; I.selectTrack(5); I.renderAll(); });
    await a.scrollTo(C.WORK, { ms: 60 }); await a.eval(y => { window.__lockY = y; }, C.WORK);
    await a.click('#steps .step >> nth=15', { ms: 100, before: 30, after: 60 }); await a.click('#steps .step >> nth=15', { ms: 60, before: 30, after: 60 });   // (a gesture: the audio starts; the trig put back)
    await a.wait(1500);
    await a.move({ x: a.W * 0.66, y: a.H * 0.5 }, 200);
  },
  run: async a => {
    const read = n => a.eval(n => { const k = document.querySelector(`.knob[aria-label="${n}"]`); return k && k.getAttribute('aria-valuetext'); }, n);
    const turn = async (name, dy, ms = 700) => {
      const p = await a.at(a.knobSel(name)); await a.move(p, 520); await a.wait(140);
      await a.page.mouse.down(); await a.wait(100);
      const t0 = Date.now(); for (;;) { const u = Math.min(1, (Date.now() - t0) / ms); const e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; await a.page.mouse.move(p.x, p.y - dy * e); if (u >= 1) break; await a.wait(8); }
      await a.wait(160); await a.page.mouse.up(); await a.move({ x: p.x, y: p.y - dy }, 1); await a.wait(150);
      a.mark(name + '=' + await read(name));
    };
    const side = async i => { await a.click(C.sideOpt('SIDE', i), { ms: 600 }); };
    a.mark('play'); await a.eval(() => document.getElementById('play').click());
    // the chord, alone; then 9TH
    await a.until(1, 8); await a.move(await a.at(a.knobSel('CHRD')), 1400);
    await a.until(2, 4); a.mark('chrd'); await turn('CHRD', 48, 600);
    // a progression
    await a.until(4, 4); a.mark('prog'); await turn('PROG', 16, 500);
    // glide, voice leading
    await a.until(7, 10); a.mark('voice'); await side(1);
    await a.until(8, 2); a.mark('glid'); await turn('GLID', 117, 800);
    a.mark('harm'); await a.click(C.sideOpt('HARM', 2), { ms: 600 });
    // spread, bloom
    await a.until(10, 0); a.mark('chord'); await side(0);
    await a.until(10, 8); a.mark('sprd'); await turn('SPRD', 108, 2400);
    await a.until(12, 4); a.mark('bloom'); await turn('BLOOM', 99, 1000);
    // air, sub
    await a.until(13, 4); a.mark('tone'); await side(2);
    a.mark('air'); await turn('AIR', 36, 600);
    a.mark('sub'); await turn('SUB', 90, 800);
    // age
    await a.until(15, 2); a.mark('age'); await side(3);
    a.mark('dtun'); await turn('DTUN', 90, 800);
    a.mark('drop'); await turn('DROP', 81, 800);
    // the beat
    const swipe = async i => {
      const p = await a.at(`.pad >> nth=${i}`, 0.5, 0.35); await a.move(p, 260);
      await a.page.mouse.down(); await a.wait(40);
      for (let k = 1; k <= 6; k++) { await a.page.mouse.move(p.x, p.y + k * 13); await a.wait(14); }
      await a.page.mouse.up(); await a.wait(60); await a.move({ x: p.x, y: p.y + 78 }, 1);
    };
    await a.until(18, 4); a.mark('beat'); for (const i of [0, 1, 2, 3]) await swipe(i);
    a.mark('full'); await a.move({ x: a.W * 0.6, y: a.H * 0.42 }, 1400);
    await a.until(23, 0); a.mark('end');
  },
};
