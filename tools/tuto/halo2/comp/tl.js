// HALO, the experimental cut, bar by bar (80 BPM: a bar is 4 beats, 3 s). src: the capture's bar a scene shows and plays.
// No travelling camera: framings and zooms. The optics do the work: defocus (blur, whole frame or round a focus),
// halation (halo), chromatic fringes (fringe), trails, double exposures (dbl), wear (age).
(function () {
  const root = typeof window !== 'undefined' ? window : globalThis;
  const K = (c, r) => [1354 + 229 * c, 88 + 234 * r, 217, 218];
  const SCREEN = [312, 97, 992, 434], LABEL = [312, 230, 640, 60], KB = [332, 266, 950, 104], MACH = [300, 80, 1970, 480], PADS = [302, 640, 1000, 200];
  const ORG = '#F28A1E', SOFT = '#f7f7f4';
  const at = (box, z, p = [960, 540]) => ({ box, z, at: p });
  // the focus breathes with the pulse: the sub on steps 0, 6, 10 (beats 0, 1.5, 2.5)
  const pulseBlur = (amt, hits = [0, 1.5, 2.5]) => u => hits.reduce((m, h) => u >= h ? Math.max(m, amt * Math.exp(-(u - h) * 0.75 / 0.16)) : m, 0);
  const S = [];
  // 0 — HALO, white on orange, coming into focus as the chord swells in
  S.push({ src: [[0]], gain: 5, shot: false, bg: ORG, vignette: false, grain: 0.06, gfx: [{ fn: 'voices', rise: 3.6, y: 820 }], fade: [{ b: 0, d: 1.2, dir: 'in' }],
    words: [{ b: 0.6, d: 3.4, text: 'IMPAKT', style: 'small', y: 300, size: 40, ls: 0.4, out: 'cut' }, { b: 0.9, d: 3.1, text: 'HALO', w: 760, hmax: 330, y: 540, blur: 40, fin: 2.4, ls0: 0.3, ls1: 0.08, track: 3, fringe: 10, out: 'cut' }] });
  // 1 — WAVE to GLAS, the knob alone in focus
  S.push({ src: [[2]], gain: 3, xf: 1.2, cam: [{ b: 0, t: at(K(1, 1), 2.4) }], zoom: 0.06, blur: 18, focus: K(1, 1), halo: 0.5,
    tags: [{ b: 2.9, d: 1.1, text: 'WAVE · GLAS', box: K(1, 1), side: 'below', ring: true }] });
  // 2 — glass: the screen out of focus, its voices as halos
  S.push({ src: [[3]], gain: 3, cam: [{ b: 0, t: at(KB, 1.9) }], defocus: u => 26 - 10 * smooth(u / 4), halo: 1.5, fringe: 7,
    words: [{ b: 0.4, d: 3.6, text: 'VERRE', w: 900, hmax: 360, y: 540, fringe: 14, out: 'cut' }] });
  // 3 — out of the scale (MEDI): G# MIN9 on the screen, in focus
  S.push({ src: [[5]], gain: 3, xf: 0.8, cam: [{ b: 0, t: at([312, 200, 700, 200], 2.2, [960, 450]) }], blur: 14, focus: [332, 228, 300, 40], halo: 0.7,
    words: [{ b: 0.5, d: 3.5, text: 'HORS GAMME', style: 'lower', out: 'cut' }] });
  // 4 — it opens (SPRD to 100 %): the letters open too; a slow zoom out
  S.push({ src: [[7]], gain: 3, xf: 0.6, cam: [{ b: 0, t: at(KB, 1.9) }], zoom: -0.1, halo: 0.9, fringe: 4, dim: 0.3,
    words: [{ b: 0.2, d: 3.6, text: "S'OUVRE", w: 760, hmax: 300, y: 560, ls0: 0.02, ls1: 0.45, track: 4.5, fin: 0.8, blur: 18 }] });
  // 5 — the switch on VOICE, INV starts: trails
  S.push({ src: [[8]], gain: 3, cam: [{ b: 0, t: at(MACH, 1.22) }], blur: 10, focus: SCREEN, trail: 0.55, halo: 0.6,
    tags: [{ b: 2.7, d: 1.3, text: 'INV', box: K(3, 0), side: 'below', ring: true }] });
  // 6 — it turns over: voices passing octave to octave, long exposure
  S.push({ src: [[9]], gain: 3, cam: [{ b: 0, t: at(KB, 1.9) }], trail: 0.78, halo: 1.0, fringe: 5,
    dbl: { bar: 9, cam: [{ b: 0, t: at(K(3, 0), 2.6) }], a: 0.35, defocus: 10 },
    words: [{ b: 0.3, d: 3.7, text: 'SE RETOURNE', style: 'lower', out: 'cut' }] });
  // 7 — CHRD to CLST: the knob in focus; the cluster lands on the fourth beat
  S.push({ src: [[10]], gain: 3, cam: [{ b: 0, t: at(K(2, 0), 2.4) }, { b: 3.4, t: at(KB, 1.9) }], blur: u => u < 3.4 ? 16 : 0, focus: K(2, 0), halo: u => u < 3.4 ? 0.4 : 1.2, fringe: u => u < 3.4 ? 0 : 14,
    tags: [{ b: 2.6, d: 0.8, text: 'CHRD · CLST', box: K(2, 0), side: 'below', ring: true }],
    words: [{ b: 3.4, d: 0.6, text: 'FROTTE', w: 900, hmax: 360, y: 540, fringe: 22, fin: 0.3, blur: 10, out: 'cut' }] });
  // 8 — the cluster rubs: fringes; WAVE to METL
  S.push({ src: [[11]], gain: 3, cam: [{ b: 0, t: at(KB, 1.9) }, { b: 1.8, t: at(MACH, 1.22) }], halo: 1.0, fringe: u => u < 1.8 ? 14 : 3, blur: u => u < 1.8 ? 0 : 10, focus: K(1, 1),
    words: [{ b: 0, d: 1.8, text: 'FROTTE', w: 900, hmax: 360, y: 540, fringe: 22, cont: true, out: 'cut' }],
    tags: [{ b: 2.5, d: 1.5, text: 'WAVE · METL', box: K(1, 1), side: 'below', ring: true }] });
  // 9 — metal: the screen sharp, burning
  S.push({ src: [[12]], gain: 3, cam: [{ b: 0, t: at(SCREEN, 1.55) }], zoom: 0.08, halo: 1.7, fringe: 6,
    words: [{ b: 0.3, d: 3.7, text: 'MÉTAL', w: 860, hmax: 360, y: 560, fringe: 12, out: 'cut' }] });
  // 10 — it drifts: DTUN at ±32 ct, SHEN up; the AGE knobs
  S.push({ src: [[13]], gain: 3, cam: [{ b: 0, t: at([1340, 80, 930, 230], 1.9, [960, 400]) }], blur: 14, focus: [1340, 80, 930, 230], halo: 0.6,
    words: [{ b: 0.4, d: 3.6, text: 'DÉRIVE', style: 'lower', out: 'cut' }] });
  // 11 — it crumbles (DROP 90 %): the picture wears, the focus slips
  S.push({ src: [[15]], gain: 3, xf: 0.8, cam: [{ b: 0, t: at(SCREEN, 1.6) }], age: 1, halo: 0.9, fringe: 8, defocus: u => { const n = Math.floor(u * 10); return 14 * (Math.sin(n * 12.9898) * 43758.5453 % 1 > 0.62 ? 1 : 0); },
    words: [{ b: 0.4, d: 3.6, text: "S'EFFRITE", w: 1000, hmax: 340, y: 560, fringe: 10, out: 'cut' }] });
  // 12 — the pulse: pad by pad
  S.push({ src: [[16]], gain: 0, cam: [{ b: 0, t: at(PADS, 2.0, [960, 560]) }], blur: 12, focus: [302, 671, 740, 120], halo: 0.5, defocus: pulseBlur(10, [1.5, 2.5]) });
  // 13, 14 — the pulse under the cluster: the focus breathes on each hit; a double exposure; to orange
  S.push({ src: [[17]], gain: -1, cam: [{ b: 0, t: { x: 1280, y: 720, z: 1.0 } }], defocus: pulseBlur(16), halo: 0.8, fringe: 5 });
  S.push({ src: [[18]], gain: -1, cam: [{ b: 0, t: at(KB, 1.9) }], defocus: pulseBlur(18), halo: 1.4, fringe: 8,
    dbl: { bar: 18, cam: [{ b: 0, t: at(PADS, 1.8) }], a: 0.4, defocus: 8 }, fade: [{ b: 3.3, d: 0.7, color: ORG, hold: true }] });
  // 15 — stopped: the chord lets go; the end, white on orange
  S.push({ src: [[20]], gain: 3, fadeOut: [3, 4], shot: false, bg: ORG, vignette: false, grain: 0.06, gfx: [{ fn: 'voices', rise: 1.5, y: 790 }, { fn: 'logo', b0: 1.2, y: 850 }],
    words: [{ b: 0, d: 4, text: 'HALO', w: 760, hmax: 330, y: 390, blur: 30, fin: 1.6, fringe: 8, ls0: 0.2, ls1: 0.08, track: 3, out: 'cut' }, { b: 0.5, d: 3.5, text: 'Des accords pour les nappes et les ambiances', style: 'small', y: 565, size: 38, ls: 0.06, out: 'cut' }] });
  function smooth(u) { u = Math.max(0, Math.min(1, u)); return u * u * u * (u * (6 * u - 15) + 10); }
  root.TL = { bpm: 80, fps: 24, V0: 0.0107, av: -0.094, scenes: S };
  if (typeof module !== 'undefined') module.exports = root.TL;
})();
