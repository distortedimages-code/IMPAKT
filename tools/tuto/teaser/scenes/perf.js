// the teaser's performance, one take: the beat resampled (MAIN), the RAM alone, pitched down, reversed, crushed (LO-8),
// stacked on itself (overdub), turned into chords (PRISM), the beat back under it. Every gesture waits for its place in
// the bar (the transport's position), so the changes land where the edit cuts.
const C = require('../../ram/ram_common');
const num = v => parseFloat(String(v || '').replace('−', '-').replace('^', '').replace('×', ''));
module.exports = {
  state: '../state.json',
  setup: async a => {
    await a.click('#play', C.fast); await a.wait(300);
    await a.scrollTo(C.WORK, { ms: 60 }); await a.eval(y => { window.__lockY = y; }, C.WORK);
    await a.click('.pad >> nth=5', C.fast); await a.wait(1200);
    await a.move({ x: a.W * 0.66, y: a.H * 0.5 }, 200);
  },
  run: async a => {
    // a pad swiped down, quickly (mute / unmute)
    const swipe = async i => {
      const p = await a.at(`.pad >> nth=${i}`, 0.5, 0.35); await a.move(p, 170);
      await a.page.mouse.down(); await a.wait(40);
      for (let k = 1; k <= 6; k++) { await a.page.mouse.move(p.x, p.y + k * 13); await a.wait(14); }
      await a.page.mouse.up(); await a.wait(60);
      await a.move({ x: p.x, y: p.y + 78 }, 1);
    };
    // a knob turned by an exact amount (the page: 1/180 of the range a pixel, upward = more), its reading logged
    const read = n => a.eval(n => { const k = document.querySelector(`.knob[aria-label="${n}"]`); return k && k.getAttribute('aria-valuetext'); }, n);
    const turn = async (name, dy, ms = 700) => {
      const p = await a.at(a.knobSel(name)); await a.move(p, 420); await a.wait(120);
      await a.page.mouse.down(); await a.wait(90);
      const t0 = Date.now(); for (;;) { const u = Math.min(1, (Date.now() - t0) / ms); const e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; await a.page.mouse.move(p.x, p.y - dy * e); if (u >= 1) break; await a.wait(8); }
      await a.wait(140); await a.page.mouse.up(); await a.move({ x: p.x, y: p.y - dy }, 1); await a.wait(150);
      a.mark(name + '=' + await read(name));
    };
    const B = (await a.pos()).bar + 1;
    a.mark('beat'); a.mark('B=' + B);
    await a.until(B, 4); await a.move(await a.at(C.sideOpt('SIDE', 3)), 700);
    // the take: REC side, a REC trig on the first step (bar B+2 is recorded), taken off again
    await a.until(B, 10); a.mark('side_rec'); await a.click(C.sideOpt('SIDE', 3), { ms: 300 });
    await a.until(B + 1, 0); a.mark('rec_on'); await a.click(C.step(0), { ms: 450 }); a.mark('rec_placed');
    await a.until(B + 2, 9); a.mark('rec_off'); await a.click(C.step(0), { ms: 200 });
    await a.until(B + 3, 0); a.mark('side_play'); await a.click(C.sideOpt('SIDE', 0), { ms: 500 });
    // the RAM on, over the beat; then the beat taken away, track by track
    await a.until(B + 3, 8); a.mark('ram_on'); await swipe(5);
    await a.until(B + 5, 0); a.mark('strip'); for (const i of [7, 6, 3, 2, 4, 1, 0]) await swipe(i);
    a.mark('alone'); await a.move({ x: a.W * 0.55, y: a.H * 0.42 }, 900);
    // pitched down an octave, reversed, crushed
    await a.until(B + 7, 8); a.mark('tune'); await turn('TUNE', -45, 800); a.mark('tune_done');
    await a.until(B + 9, 10); a.mark('rev'); await a.click(C.sideOpt('MODE', 1), { ms: 550 });
    await a.until(B + 11, 10); a.mark('dac'); await a.click(C.sideOpt('DAC', 4), { ms: 550 });
    // the stack: REC side, overdub, a little hotter, the RAM recording itself every bar
    await a.until(B + 12, 4); a.mark('side_rec2'); await a.click(C.sideOpt('SIDE', 3), { ms: 500 });
    a.mark('ovdb'); await turn('OVDB', 144, 700);
    a.mark('levl'); await turn('LEVL', 17, 500);
    await a.until(B + 13, 8); a.mark('stack_on'); await a.click(C.step(0), { ms: 450 }); a.mark('stack_placed');
    await a.until(B + 18, 8); a.mark('stack_off'); await a.click(C.step(0), { ms: 400 });
    // PRISM: the take resynthesised, quantised to the scale, an octave up, caught in sixteenths, warped into bells
    await a.until(B + 19, 0); a.mark('side_osc'); await a.click(C.sideOpt('SIDE', 1), { ms: 500 });
    a.mark('mix'); await turn('MIX', 190, 800);
    await a.until(B + 20, 10); a.mark('qnt'); await a.click(C.sideOpt('QNT', 1), { ms: 500 });
    await a.until(B + 21, 10); a.mark('oct'); await a.click(C.sideOpt('OCT', 3), { ms: 500 });
    await a.until(B + 22, 4); a.mark('side_spec'); await a.click(C.sideOpt('SIDE', 2), { ms: 500 });
    a.mark('slic'); await turn('SLIC', 64, 500);
    await a.until(B + 23, 10); a.mark('warp'); await turn('WARP', 45, 600);
    // the beat back
    await a.until(B + 25, 4); a.mark('drop'); for (const i of [0, 1, 4, 2, 3, 6, 7]) await swipe(i);
    a.mark('full'); await a.move({ x: a.W * 0.6, y: a.H * 0.45 }, 900);
    await a.until(B + 29, 0); a.mark('end');
  },
};
