// the experimental HALO take: a soft 9TH turned to glass, sent out of the scale (MEDI), opened, inverted, made a
// cluster, metal and shimmer, detuned, worn; a pulse of clicks and sub under it; the transport stopped: it lets go
const C = require('../../ram/ram_common');
module.exports = {
  state: '../state.json',
  setup: async a => {
    await a.eval(() => { const I = window.__impakt; I.selectTrack(5); I.renderAll(); });
    await a.scrollTo(C.WORK, { ms: 60 }); await a.eval(y => { window.__lockY = y; }, C.WORK);
    // a click in the empty margin (a user gesture: the audio starts), nothing under it
    await a.move({ x: 60, y: 900 }, 100); await a.page.mouse.down(); await a.wait(60); await a.page.mouse.up();
    await a.wait(1500); await a.move({ x: a.W * 0.66, y: a.H * 0.5 }, 200);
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
    const swipe = async i => {
      const p = await a.at(`.pad >> nth=${i}`, 0.5, 0.35); await a.move(p, 260);
      await a.page.mouse.down(); await a.wait(40);
      for (let k = 1; k <= 6; k++) { await a.page.mouse.move(p.x, p.y + k * 13); await a.wait(14); }
      await a.page.mouse.up(); await a.wait(60); await a.move({ x: p.x, y: p.y + 78 }, 1);
    };
    a.mark('play'); await a.eval(() => document.getElementById('play').click());
    await a.until(1, 8); await a.move(await a.at(a.knobSel('WAVE')), 1400);
    await a.until(2, 4); a.mark('wave'); await turn('WAVE', 108, 800);
    await a.until(4, 4); a.mark('prog'); await turn('PROG', 176, 700);
    await a.until(6, 2); a.mark('sprd'); await turn('SPRD', 126, 2500);
    await a.until(8, 0); a.mark('voice'); await side(1);
    await a.until(8, 6); a.mark('inv'); await turn('INV', 135, 2500);
    await a.until(10, 0); a.mark('chord'); await side(0);
    await a.until(10, 4); a.mark('chrd'); await turn('CHRD', 80, 600);
    await a.until(11, 4); a.mark('metl'); await turn('WAVE', 40, 500);
    await a.until(12, 2); a.mark('age'); await side(3);
    await a.until(12, 6); a.mark('dtun'); await turn('DTUN', 144, 800);
    a.mark('shen'); await turn('SHEN', 108, 800);
    await a.until(14, 4); a.mark('drop'); await turn('DROP', 162, 800);
    a.mark('warm'); await turn('WARM', 108, 800);
    await a.until(16, 2); a.mark('pulse'); for (const i of [0, 1, 2]) await swipe(i);
    a.mark('full'); await a.move({ x: a.W * 0.6, y: a.H * 0.42 }, 1400);
    await a.until(20, 0); a.mark('stop'); await a.eval(() => document.getElementById('play').click());
    await a.wait(6500); a.mark('end');
  },
};
