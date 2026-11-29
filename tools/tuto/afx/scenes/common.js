// shared gestures for the AFX takes (the whole interface in view: 1280 x 1058, drawn 2x)
module.exports = a => {
  const read = n => a.eval(n => { const k = document.querySelector(`.knob[aria-label="${n}"]`); return k && k.getAttribute('aria-valuetext'); }, n);
  const drag = async (sel, dy, ms = 700, label) => {
    const p = await a.at(sel); await a.move(p, 380); await a.wait(90);
    await a.page.mouse.down(); await a.wait(70);
    const t0 = Date.now(); for (;;) { const u = Math.min(1, (Date.now() - t0) / ms); const e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; await a.page.mouse.move(p.x, p.y - dy * e); if (u >= 1) break; await a.wait(8); }
    await a.wait(110); await a.page.mouse.up(); await a.move({ x: p.x, y: p.y - dy }, 1); await a.wait(100);
    if (label) a.mark(label);
  };
  return {
    read,
    turn: async (name, dy, ms) => { await drag(a.knobSel(name), dy, ms); a.mark(name + '=' + await read(name)); },
    drag,
    tap: async (sel, ms = 380) => { await a.click(sel, { ms, before: 70, after: 120 }); },
    swipe: async i => {
      const p = await a.at(`.pad >> nth=${i}`, 0.5, 0.35); await a.move(p, 240);
      await a.page.mouse.down(); await a.wait(40);
      for (let k = 1; k <= 6; k++) { await a.page.mouse.move(p.x, p.y + k * 13); await a.wait(14); }
      await a.page.mouse.up(); await a.wait(60); await a.move({ x: p.x, y: p.y + 78 }, 1);
    },
    start: async () => { await a.move({ x: 60, y: 1000 }, 80); await a.page.mouse.down(); await a.wait(50); await a.page.mouse.up(); await a.eval(() => { window.__lockY = 0; }); await a.wait(700); a.radioGo(); },
  };
};
