// the explanatory animations: drawn in SVG from the scene's time alone (one frame = one call), in IMPAKT's colours
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const RED = '#E9472B', GRN = '#3FAE6A', ORG = '#F28A1E', INK = '#121312', KEY = '#ecedea', LCD = '#0f100f', SOFT = '#f2f2ee', GREY = '#8b8d88';
  const el = (tag, attrs, parent, text) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const eout = u => 1 - Math.pow(1 - clamp(u, 0, 1), 3);
  const ein = u => Math.pow(clamp(u, 0, 1), 3);
  // a drum-like take: transients that ring out, the same every frame (seeded)
  function takeShape(seed, n) {
    let s = seed >>> 0; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    const hits = [0, .19, .25, .38, .5, .63, .69, .81, .88].map(p => ({ p, a: .45 + .55 * r(), d: .04 + .08 * r() }));
    const v = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = i / n; let a = .03 + .03 * r(); for (const h of hits) if (x >= h.p) a = Math.max(a, h.a * Math.exp(-(x - h.p) / h.d)); v[i] = a * (.75 + .25 * r()); }
    return v;
  }
  function wave(g, x, y, w, h, v, upto, color, from = 0) {
    const n = v.length, bw = w / n; let d = '';
    for (let i = Math.floor(from * n); i < Math.floor(upto * n); i++) { const a = v[i] * h / 2; d += `M${(x + i * bw).toFixed(1)} ${(y - a).toFixed(1)}V${(y + a).toFixed(1)}`; }
    if (d) el('path', { d, stroke: color, 'stroke-width': Math.max(1.5, bw * 0.8), fill: 'none' }, g);
  }
  const STEP = 60 / 124 / 2;            // a step of the drawing: an eighth at 124 BPM (the beat underneath, half time)
  const ANIM = window.ANIM = {};

  // scene 0: a take being drawn behind the title, a blinking REC
  ANIM.title = (A, u) => {
    const v = takeShape(7, 260), x = 260, w = 1400, y = 880;
    const p = clamp((u - 0.4) / 5.5, 0, 1);
    wave(A, x, y, w, 120, v, p, '#3a3c38');
    if (p > 0 && p < 1) el('line', { x1: x + w * p, x2: x + w * p, y1: y - 80, y2: y + 80, stroke: RED, 'stroke-width': 4 }, A);
    const on = Math.floor(u * 2) % 2 === 0;
    el('circle', { cx: 960 - 70, cy: 300, r: 14, fill: on ? RED : '#3a1610' }, A);
    el('text', { x: 960 - 44, y: 311, fill: on ? SOFT : '#55574f', 'font-family': 'Silkscreen', 'font-size': 32, 'letter-spacing': '.1em' }, A, 'REC');
  };

  // scene 1: two layers of trigs on one row of steps; REC fills the take, PLAY plays slices of it
  ANIM.principle = (A, u) => {
    const n = 16, sw = 84, gap = 12, x0 = (1920 - (n * (sw + gap) - gap)) / 2, ys = 300;
    const bufY = 560, bufH = 220, bufW = n * (sw + gap) - gap;
    const REC = [0], PLAY = [0, 4, 8, 12];
    const tRec = 1.0, pass1 = 1.6, tPlay = 6.4, pass2 = 7.6;
    // which step the playhead is on: pass 1 from pass1, passes 2 and 3 from pass2
    let head = -1, pass = 0, k = 0;
    if (u >= pass1 && u < pass1 + n * STEP) { k = (u - pass1) / STEP; head = Math.floor(k); pass = 1; }
    else if (u >= pass2 && u < pass2 + 2 * n * STEP) { k = ((u - pass2) / STEP) % n; head = Math.floor(k); pass = 2 + Math.floor((u - pass2) / (n * STEP)); }
    // the steps
    for (let i = 0; i < n; i++) {
      const a = eout((u - 0.05 * i) / 0.4); if (a <= 0) continue;
      const x = x0 + i * (sw + gap), g = el('g', { opacity: a, transform: `translate(0 ${(1 - a) * 20})` }, A);
      el('rect', { x, y: ys, width: sw, height: sw, rx: 10, fill: i === head ? '#ffffff' : KEY, stroke: i % 4 === 0 ? '#b9bbb5' : '#cfd1cc', 'stroke-width': 2 }, g);
      el('text', { x: x + sw / 2, y: ys + sw - 14, 'text-anchor': 'middle', fill: '#7d7f7a', 'font-family': 'Saira', 'font-weight': 600, 'font-size': 20 }, g, String(i + 1));
      if (REC.includes(i) && u >= tRec) { const b = eout((u - tRec) / 0.3); el('rect', { x: x + 14, y: ys + 10, width: (sw - 28) * b, height: 9, rx: 4, fill: GRN }, g); }
      if (PLAY.includes(i) && u >= tPlay + 0.15 * PLAY.indexOf(i)) { const b = eout((u - tPlay - 0.15 * PLAY.indexOf(i)) / 0.3); el('rect', { x: x + 14, y: ys + 24, width: (sw - 28) * b, height: 9, rx: 4, fill: RED }, g); }
      if (i === head) el('rect', { x: x - 4, y: ys - 4, width: sw + 8, height: sw + 8, rx: 13, fill: 'none', stroke: INK, 'stroke-width': 4 }, g);
    }
    // the take, on a screen
    const ab = eout((u - 0.3) / 0.5); if (ab <= 0) return;
    const g = el('g', { opacity: ab }, A);
    el('rect', { x: x0 - 16, y: bufY - 16, width: bufW + 32, height: bufH + 70, rx: 18, fill: LCD }, g);
    el('text', { x: x0, y: bufY + bufH + 38, fill: GREY, 'font-family': 'Silkscreen', 'font-size': 22, 'letter-spacing': '.08em' }, g, 'LA PRISE');
    const v1 = takeShape(11, 300), v2 = takeShape(23, 300), mid = bufY + bufH / 2;
    // recorded: pass 1 draws it; each later pass from step 1 draws it again (the REC trig refreshes the take)
    let recP = 0, old = null, cur = v1;
    if (pass === 1) recP = k / n; else if (u >= pass1 + n * STEP) recP = 1;
    if (pass >= 2) { cur = pass === 2 ? v2 : v1; old = pass === 2 ? v1 : v2; recP = k / n; }
    const sliceW = bufW / 4;
    // the slices (once PLAY trigs are on)
    if (u >= tPlay) for (let s = 1; s < 4; s++) el('line', { x1: x0 + s * sliceW, x2: x0 + s * sliceW, y1: bufY + 6, y2: bufY + bufH - 6, stroke: '#3a3c38', 'stroke-width': 2, 'stroke-dasharray': '6 6' }, g);
    if (old) wave(g, x0, mid, bufW, bufH - 30, old, 1, '#4a4c47', recP);
    wave(g, x0, mid, bufW, bufH - 30, cur, recP, pass >= 1 && recP < 1 ? GRN : '#9a9c96');
    // a PLAY trig: its slice lights up red while it plays
    if (pass >= 2) {
      const hit = PLAY.filter(p => p <= head).pop();
      if (hit != null) { const sl = PLAY.indexOf(hit), since = (k - hit) * STEP, fade = clamp(1 - since / (4 * STEP), 0, 1);
        if (fade > 0) { el('rect', { x: x0 + sl * sliceW, y: bufY + 4, width: sliceW, height: bufH - 8, fill: RED, opacity: 0.22 * fade }, g); wave(g, x0 + sl * sliceW, mid, sliceW, bufH - 30, cur.subarray(sl * 75, sl * 75 + 75), 1, RED); }
      }
    }
    if ((pass === 1 || pass >= 2) && recP > 0 && recP < 1) el('line', { x1: x0 + bufW * recP, x2: x0 + bufW * recP, y1: bufY + 4, y2: bufY + bufH - 4, stroke: GRN, 'stroke-width': 4 }, g);
  };

  // scene 4: the 8 slices numbered over the take on IMPAKT's own screen (box of the waveform in frame pixels)
  ANIM.slices = (A, u, o, X) => {
    const [x, y, w, h] = [o.box[0] * X.s + X.tx, o.box[1] * X.s + X.ty, o.box[2] * X.s, o.box[3] * X.s];
    const n = o.n || 8, sw = w / n, a = o.a == null ? 1 : o.a;
    const g = el('g', { opacity: a }, A);
    for (let i = 0; i < n; i++) {
      const b = eout((u - 0.12 * i) / 0.35); if (b <= 0) continue;
      const lit = o.lit && o.lit(u) === i;
      el('rect', { x: x + i * sw + 3, y: y - 54, width: sw - 6, height: 42, rx: 6, fill: lit ? RED : INK, opacity: b }, g);
      el('text', { x: x + i * sw + sw / 2, y: y - 24, 'text-anchor': 'middle', fill: SOFT, 'font-family': 'Silkscreen', 'font-size': 24, opacity: b }, g, String(i + 1));
      if (i) el('line', { x1: x + i * sw, x2: x + i * sw, y1: y - 10, y2: y + h, stroke: ORG, 'stroke-width': 3, opacity: b * 0.9 }, g);
    }
  };
  // scene 6: the loop of a track recording itself; a layer more each time round (a panel, top right)
  ANIM.loop = (A, u, o) => {
    const a = o.a == null ? 1 : o.a, x = 1180, y = 690, w = 680, h = 330;
    const g = el('g', { opacity: a, transform: `translate(0 ${(1 - eout(a)) * -20})` }, A);
    el('rect', { x, y, width: w, height: h, rx: 18, fill: INK, opacity: 0.94 }, g);
    const box = (bx, by, bw, bh, label, col) => { el('rect', { x: bx, y: by, width: bw, height: bh, rx: 10, fill: 'none', stroke: col, 'stroke-width': 3 }, g); el('text', { x: bx + bw / 2, y: by + bh / 2 + 9, 'text-anchor': 'middle', fill: SOFT, 'font-family': 'Silkscreen', 'font-size': 26 }, g, label); };
    box(x + 40, y + 60, 150, 70, 'T6', RED);
    box(x + 300, y + 40, 340, 110, '', GRN);
    el('text', { x: x + 470, y: y + 178, 'text-anchor': 'middle', fill: GREY, 'font-family': 'Silkscreen', 'font-size': 20 }, g, 'LA PRISE');
    // layers: the older ones fainter, a new one each bar (60/124*4 s)
    const bar = 60 / 124 * 4, nL = Math.min(5, 1 + Math.floor(u / bar)), ph = (u % bar) / bar;
    for (let l = 0; l < nL; l++) {
      const age = nL - 1 - l, v = takeShape(31 + l * 7, 120);
      wave(g, x + 312, y + 95, 316, 80 * Math.pow(0.8, age), v, l === nL - 1 ? ph : 1, l === nL - 1 ? GRN : `rgba(210,212,205,${0.55 * Math.pow(0.7, age)})`);
    }
    el('line', { x1: x + 312 + 316 * ph, x2: x + 312 + 316 * ph, y1: y + 50, y2: y + 140, stroke: GRN, 'stroke-width': 3 }, g);
    // the arrows: out of the track into the take, and back
    const arr = (d) => { el('path', { d, fill: 'none', stroke: ORG, 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-dasharray': '10 9', 'stroke-dashoffset': -u * 40 }, g); };
    arr(`M${x + 190} ${y + 95} L${x + 296} ${y + 95}`);
    arr(`M${x + 470} ${y + 154} Q${x + 470} ${y + 270} ${x + 300} ${y + 270} L${x + 150} ${y + 270} Q${x + 115} ${y + 270} ${x + 115} ${y + 136}`);
    el('text', { x: x + 40, y: y + h - 22, fill: GREY, 'font-family': 'Silkscreen', 'font-size': 20 }, g, `SRC T6 · OVDB 50% · TOUR ${nL}`);
  };

  // scene 8: the input and its threshold: the level rises, ARMED waits, the take starts once it is past THRS
  ANIM.input = (A, u) => {
    const cx = 960, base = 640;
    const ap = eout(u / 0.6), g = el('g', { opacity: ap }, A);
    // the microphone
    const mx = 330, my = 470;
    el('rect', { x: mx - 46, y: my - 120, width: 92, height: 170, rx: 46, fill: 'none', stroke: INK, 'stroke-width': 8 }, g);
    for (let i = 0; i < 4; i++) el('line', { x1: mx - 26, x2: mx + 26, y1: my - 80 + i * 26, y2: my - 80 + i * 26, stroke: GREY, 'stroke-width': 5 }, g);
    el('path', { d: `M${mx - 80} ${my - 10} Q${mx - 80} ${my + 110} ${mx} ${my + 110} Q${mx + 80} ${my + 110} ${mx + 80} ${my - 10}`, fill: 'none', stroke: INK, 'stroke-width': 8 }, g);
    el('line', { x1: mx, x2: mx, y1: my + 110, y2: my + 170, stroke: INK, 'stroke-width': 8 }, g);
    el('text', { x: mx, y: my + 230, 'text-anchor': 'middle', fill: '#5d5f5a', 'font-family': 'Silkscreen', 'font-size': 24 }, g, 'MICRO · INTERFACE · DAW');
    // into IN
    el('path', { d: `M${mx + 120} ${my} L${cx - 330} ${my}`, stroke: ORG, 'stroke-width': 5, 'stroke-dasharray': '12 10', 'stroke-dashoffset': -u * 50, fill: 'none' }, g);
    el('rect', { x: cx - 320, y: my - 50, width: 160, height: 100, rx: 12, fill: INK }, g);
    el('text', { x: cx - 240, y: my + 13, 'text-anchor': 'middle', fill: SOFT, 'font-family': 'Silkscreen', 'font-size': 38 }, g, 'IN');
    el('text', { x: cx - 240, y: my - 66, 'text-anchor': 'middle', fill: GREY, 'font-family': 'Silkscreen', 'font-size': 22 }, g, 'SRC');
    // the level meter and its threshold
    const lx = cx - 60, ly = 250, lh = 420, thr = 0.62;
    const lvl = u < 3 ? 0.08 + 0.05 * Math.sin(u * 13) : u < 7.5 ? 0.12 + 0.06 * Math.sin(u * 17) + 0.03 * Math.sin(u * 41) : Math.min(0.95, 0.3 + 0.55 * Math.abs(Math.sin((u - 7.5) * 5.2)) * Math.exp(-((u - 7.5) % 1.2) * 1.2));
    el('rect', { x: lx, y: ly, width: 70, height: lh, rx: 10, fill: INK }, g);
    el('rect', { x: lx + 10, y: ly + lh - 10 - (lh - 20) * lvl, width: 50, height: (lh - 20) * lvl, rx: 4, fill: lvl > thr ? RED : GRN }, g);
    el('line', { x1: lx - 20, x2: lx + 90, y1: ly + lh - 10 - (lh - 20) * thr, y2: ly + lh - 10 - (lh - 20) * thr, stroke: ORG, 'stroke-width': 4 }, g);
    el('text', { x: lx + 100, y: ly + lh - 10 - (lh - 20) * thr + 8, fill: ORG, 'font-family': 'Silkscreen', 'font-size': 24 }, g, 'THRS');
    // the take: ARMED blinks until the level is past THRS, then it records
    const tx = cx + 190, ty = 330, tw = 600, th = 260, started = u >= 7.6;
    el('rect', { x: tx, y: ty, width: tw, height: th, rx: 16, fill: LCD }, g);
    if (!started) { if (Math.floor(u * 2.5) % 2 === 0) { el('rect', { x: tx + tw - 170, y: ty + 20, width: 150, height: 40, rx: 4, fill: ORG }, g); el('text', { x: tx + tw - 95, y: ty + 49, 'text-anchor': 'middle', fill: INK, 'font-family': 'Silkscreen', 'font-size': 24 }, g, 'ARMED'); } }
    else {
      const p = clamp((u - 7.6) / 6, 0, 1), v = takeShape(5, 220);
      el('rect', { x: tx + tw - 170, y: ty + 20, width: 150, height: 40, rx: 4, fill: RED }, g);
      el('text', { x: tx + tw - 95, y: ty + 49, 'text-anchor': 'middle', fill: SOFT, 'font-family': 'Silkscreen', 'font-size': 24 }, g, 'REC ' + Math.round(p * 100) + '%');
      wave(g, tx + 20, ty + 160, tw - 40, 150, v, p, GRN);
      el('line', { x1: tx + 20 + (tw - 40) * p, x2: tx + 20 + (tw - 40) * p, y1: ty + 80, y2: ty + 240, stroke: RED, 'stroke-width': 4 }, g);
    }
    el('text', { x: tx, y: ty + th + 44, fill: GREY, 'font-family': 'Silkscreen', 'font-size': 22 }, g, 'LA PRISE');
  };

  // scene 10: a quiet backdrop: a row of steps, REC and PLAY trigs
  ANIM.recap = (A, u) => {
    const n = 16, sw = 44, gap = 8, x0 = (1920 - (n * (sw + gap) - gap)) / 2, y = 120;
    for (let i = 0; i < n; i++) {
      const a = eout((u - 0.04 * i) / 0.4); if (a <= 0) continue;
      const x = x0 + i * (sw + gap), head = Math.floor(u / STEP) % n === i;
      el('rect', { x, y, width: sw, height: sw, rx: 6, fill: head ? '#3a3c38' : '#232522', opacity: a }, A);
      if (i === 0) el('rect', { x: x + 8, y: y + 6, width: sw - 16, height: 5, rx: 2, fill: GRN, opacity: a }, A);
      if (i % 4 === 0) el('rect', { x: x + 8, y: y + 14, width: sw - 16, height: 5, rx: 2, fill: RED, opacity: a }, A);
    }
  };
  window.ANIM_UTIL = { el, takeShape, wave, eout, ein, clamp, RED, GRN, ORG, INK, KEY, LCD, SOFT, GREY, STEP };
})();
