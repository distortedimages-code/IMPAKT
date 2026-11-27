// the HALO teaser's minimal animations, in orange on light grey or white on orange; drawn from the time alone
(function () {
  const NS = 'http://www.w3.org/2000/svg', SW = 1920, SH = 1080, TOP = 138, BOT = 942;
  const ORG = '#F28A1E', GREY = '#e4e4e0', INK = '#121312', SOFT = '#f7f7f4', MUTE = '#b9b9b3';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const eout = u => 1 - Math.pow(1 - clamp(u, 0, 1), 3);
  const smooth = u => { u = clamp(u, 0, 1); return u * u * u * (u * (6 * u - 15) + 10); };
  const el = (tag, attrs, parent, text) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; };
  const G = window.GFX = {};
  // a light grey panel on the left of the picture, sliding in
  function panel(gx, u, b0 = 0, w = 760) { const k = eout((u - b0) / 1.0); el('rect', { x: -w + w * k, y: TOP, width: w, height: BOT - TOP, fill: GREY }, gx); return k; }

  // voices as bars, like the machine's screen: n bars rising with the swell (title and end)
  G.voices = ({ gx, u, g }) => {
    const n = 5, x0 = SW / 2 - 2 * 46, base = g.y || 860, hs = [120, 64, 92, 150, 78];
    const k = smooth((u - (g.b0 || 0)) / (g.rise || 3.2));
    for (let i = 0; i < n; i++) el('rect', { x: x0 + i * 46 - 9, y: base - hs[i] * k, width: 18, height: hs[i] * k, fill: g.color || SOFT, opacity: 0.9 }, gx);
    el('rect', { x: SW / 2 - 260, y: base + 10, width: 520, height: 3, fill: g.color || SOFT, opacity: 0.5 * k }, gx);
  };

  // the 9TH stacked in the scale: C, E♭, G, B♭, D, one above the other
  G.stack = ({ gx, u }) => {
    const k = panel(gx, u), notes = ['C', 'E♭', 'G', 'B♭', 'D'], x = 380 - 760 * (1 - k);
    el('text', { x, y: 250, 'text-anchor': 'middle', fill: INK, 'font-family': 'Saira', 'font-weight': 800, 'font-size': 40, 'letter-spacing': '.12em' }, gx, 'C MIN9');
    notes.forEach((n, i) => {
      const a = eout((u - 0.5 - i * 0.45) / 0.6); if (a <= 0) return;
      const y = 800 - i * 104 - (1 - a) * 30;
      el('rect', { x: x - 150, y: y - 40, width: 300, height: 80, rx: 40, fill: ORG, opacity: a }, gx);
      el('text', { x, y: y + 18, 'text-anchor': 'middle', fill: SOFT, 'font-family': 'Big Shoulders Display', 'font-weight': 900, 'font-size': 54, opacity: a }, gx, n);
    });
  };

  // the progression as a circle: i VI iv VII, the chord playing in orange, a dot that travels to the next
  G.prog = ({ gx, u, g }) => {
    const k = g.slide === false ? 1 : panel(gx, u); if (g.slide === false) el('rect', { x: 0, y: TOP, width: 760, height: BOT - TOP, fill: GREY }, gx);
    const cx = 380 - 760 * (1 - k), cy = 575, R = 175;
    const N = [['i', 'C MIN9'], ['VI', 'G# MAJ9'], ['iv', 'F MIN9'], ['VII', 'A# 9']];
    el('circle', { cx, cy, r: R, fill: 'none', stroke: MUTE, 'stroke-width': 4 }, gx);
    el('text', { x: cx, y: 214, 'text-anchor': 'middle', fill: INK, 'font-family': 'Saira', 'font-weight': 800, 'font-size': 40, 'letter-spacing': '.12em' }, gx, 'AEON');
    // the travel from the chord before (g.from) to this one (g.cur), over the first beat
    const ang = i => -Math.PI / 2 + i * Math.PI / 2;
    const p = smooth(u / 0.9), a0 = ang(g.from), a1 = ang(g.cur) + (g.cur < g.from ? 2 * Math.PI : 0), aa = a0 + (a1 - a0) * p;
    if (g.from !== g.cur) { const large = 0; el('path', { d: `M${cx + R * Math.cos(a0)} ${cy + R * Math.sin(a0)} A${R} ${R} 0 ${large} 1 ${cx + R * Math.cos(aa)} ${cy + R * Math.sin(aa)}`, fill: 'none', stroke: ORG, 'stroke-width': 8, 'stroke-linecap': 'round' }, gx); }
    N.forEach(([deg, name], i) => {
      const x = cx + R * Math.cos(ang(i)), y = cy + R * Math.sin(ang(i)), on = i === g.cur && p > 0.95;
      el('circle', { cx: x, cy: y, r: 46, fill: on ? ORG : GREY, stroke: on ? ORG : INK, 'stroke-width': 4 }, gx);
      el('text', { x, y: y + 15, 'text-anchor': 'middle', fill: on ? SOFT : INK, 'font-family': 'Big Shoulders Display', 'font-weight': 900, 'font-size': 42 }, gx, deg);
      const lx = x + Math.cos(ang(i)) * 112, ly = y + Math.sin(ang(i)) * 74 + 10;
      el('text', { x: lx, y: ly, 'text-anchor': 'middle', fill: on ? ORG : INK, 'font-family': 'Saira', 'font-weight': 800, 'font-size': 28, 'letter-spacing': '.04em' }, gx, name);
    });
    if (g.from !== g.cur && p < 0.95) el('circle', { cx: cx + R * Math.cos(aa), cy: cy + R * Math.sin(aa), r: 14, fill: ORG }, gx);
  };

  // voice leading: five voices, each moving by a small step (or none) to the next chord
  G.glide = ({ gx, u }) => {
    const k = panel(gx, u, -1);                            // (already in place: it carries on from the scene before)
    const xa = 140, xb = 620, from = [760, 650, 560, 450, 330], to = [760, 680, 560, 470, 360];
    el('text', { x: xa, y: 250, 'text-anchor': 'middle', fill: INK, 'font-family': 'Saira', 'font-weight': 800, 'font-size': 30 }, gx, 'C MIN9');
    el('text', { x: xb, y: 250, 'text-anchor': 'middle', fill: ORG, 'font-family': 'Saira', 'font-weight': 800, 'font-size': 30 }, gx, 'G# MAJ9');
    const p = smooth((u - 0.15) / 1.2);
    from.forEach((y0, i) => {
      const y1 = to[i], mx = (xa + xb) / 2, d = `M${xa} ${y0} C${mx} ${y0} ${mx} ${y1} ${xb} ${y1}`;
      const path = el('path', { d, fill: 'none', stroke: ORG, 'stroke-width': 9, 'stroke-linecap': 'round' }, gx);
      const L = path.getTotalLength(); path.setAttribute('stroke-dasharray', L); path.setAttribute('stroke-dashoffset', L * (1 - p));
      el('circle', { cx: xa, cy: y0, r: 16, fill: INK }, gx);
      if (p > 0.98) el('circle', { cx: xb, cy: y1, r: 16, fill: ORG }, gx);
      else { const pt = path.getPointAtLength(L * p); el('circle', { cx: pt.x, cy: pt.y, r: 14, fill: ORG }, gx); }
    });
  };

  // spread: two brackets drawn apart round the screen's keyboard as the chord opens
  G.spread = ({ gx, u, X, g }) => {
    const kb = [332, 266, 950, 104], r = [kb[0] * X.s + X.tx, kb[1] * X.s + X.ty, kb[2] * X.s, kb[3] * X.s];
    const p = smooth((u - (g.b0 || 0)) / (g.dur || 3)), cx = r[0] + r[2] * 0.56, half = r[2] * (0.1 + 0.36 * p), y0 = r[1] - 14, y1 = r[1] + r[3] + 14;
    for (const s of [-1, 1]) { const x = cx + s * half; el('path', { d: `M${x - s * 26} ${y0} H${x} V${y1} H${x - s * 26}`, fill: 'none', stroke: ORG, 'stroke-width': 8 }, gx); }
    el('line', { x1: cx - half, x2: cx + half, y1: y1 + 34, y2: y1 + 34, stroke: ORG, 'stroke-width': 4, 'stroke-dasharray': '10 10', opacity: 0.8 }, gx);
  };

  // breath: slow rings opening and fading behind the words
  G.breathe = ({ gx, u, g }) => {
    const cx = g.x || 1300, cy = g.y || 520;
    for (let k = 0; k < 4; k++) { const ph = ((u / 4 + k / 4) % 1), r = 80 + ph * 520; el('circle', { cx, cy, r, fill: 'none', stroke: ORG, 'stroke-width': 5, opacity: 0.55 * Math.sin(Math.PI * ph) }, gx); }
  };

  // the end: the logo under the words
  G.logo = ({ gx, u, g }) => {
    const a = eout((u - (g.b0 || 0)) / 0.8); if (a <= 0) return;
    const holder = el('g', { transform: `translate(${SW / 2 - 170} ${(g.y || 850) - 8 * (1 - a)}) scale(0.5)`, opacity: a, color: g.color || SOFT, fill: g.color || SOFT }, gx);
    const inner = el('g', { transform: 'translate(-39 -47.3)' }, holder);
    inner.innerHTML = ASSETS.logo.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  };
})();
