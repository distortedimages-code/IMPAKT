// the HALO teaser, bar by bar (80 BPM: a bar is 4 beats, 3 s). src: the capture's bar a scene shows and plays.
// Cinematic: slow eased moves (d in beats), depth of field round a focus, cross-dissolves (xf, beats), a letterbox,
// orange words on a light grey band, white on orange.
(function () {
  const root = typeof window !== 'undefined' ? window : globalThis;
  const K = (c, r) => [1354 + 229 * c, 88 + 234 * r, 217, 218];
  const SCREEN = [312, 97, 992, 434], LABEL = [312, 210, 640, 110], KB = [332, 266, 950, 104], PADS = [302, 671, 1956, 120];
  const ORG = '#F28A1E', SOFT = '#f7f7f4';
  const scr = (z = 1.6, at = [960, 520]) => ({ box: SCREEN, z, at });
  const knob = (c, r, z = 2.2, at = [1250, 540]) => ({ box: K(c, r), z, at });
  const S = [];
  // 0 — the title, white on orange, as the chord swells in from silence
  S.push({ src: [[0]], gain: 5, shot: false, bg: ORG, vignette: false, grain: 0.05, gfx: [{ fn: 'voices', rise: 3.6, y: 820 }],
    fade: [{ b: 0, d: 1.2, dir: 'in', color: '#000' }],
    words: [{ b: 0.6, d: 3.4, text: 'IMPAKT', style: 'small', y: 300, size: 40, ls: 0.4, out: 'cut' }, { b: 1.0, d: 3.0, text: 'HALO', w: 760, hmax: 330, y: 540, ls0: 0.5, ls1: 0.08, track: 3.2, out: 'cut' }] });
  // 1 — one chord
  S.push({ src: [[1]], gain: 4, xf: 1.4, cam: [{ b: 0, t: scr(1.35) }, { b: 0.2, t: scr(1.7, [960, 470]), d: 3.8 }], dof: 0.9, focus: SCREEN,
    words: [{ b: 1.0, d: 3.0, text: 'UN ACCORD', style: 'lower', out: 'cut' }] });
  // 2 — CHRD to 9TH, the chord's name changing on the screen
  S.push({ src: [[2]], gain: 4, xf: 0.8, cam: [{ b: 0, t: knob(2, 0, 2.3) }, { b: 2.5, t: { box: LABEL, z: 2.5, at: [960, 470] }, d: 1.4 }], dof: 1, focus: K(2, 0),
    tags: [{ b: 1.7, d: 1.3, text: 'CHRD', box: K(2, 0), side: 'below', ring: true }] });
  // 3 — always in tune: the 9TH stacked in the scale
  S.push({ src: [[3]], gain: 4, xf: 0.6, cam: [{ b: 0, t: { box: SCREEN, z: 1.5, at: [1340, 520] } }], push: 0.05, dof: 1, focus: SCREEN, dim: 0.25, gfx: ['stack'],
    words: [{ b: 1.2, d: 2.8, text: 'TOUJOURS JUSTE', style: 'lower', x0: 760, out: 'cut' }] });
  // 4 — PROG on AEON
  S.push({ src: [[4]], gain: 4, xf: 0.8, cam: [{ b: 0, t: knob(3, 0, 2.0, [1150, 540]) }, { b: 0.1, t: knob(3, 0, 2.4, [1150, 540]), d: 3.9 }], dof: 1, focus: K(3, 0),
    tags: [{ b: 2.7, d: 1.3, text: 'PROG · AEON', box: K(3, 0), side: 'below', ring: true }] });
  // 5, 6 — it moves on: the circle of the progression, A# 9 then C MIN9
  S.push({ src: [[7]], gain: 4, xf: 1.0, cam: [{ b: 0, t: { box: SCREEN, z: 1.45, at: [1340, 470] } }], push: 0.05, dof: 0.9, focus: SCREEN, gfx: [{ fn: 'prog', from: 2, cur: 3 }],
    words: [{ b: 0.9, d: 3.1, text: "QUI S'ENCHAÎNE", style: 'lower', x0: 760, out: 'cut' }] });
  S.push({ src: [[8]], gain: 4, cam: [{ b: 0, t: { box: SCREEN, z: 1.45 * 1.05, at: [1340, 470] } }], push: 0.05, dof: 0.9, focus: SCREEN, gfx: [{ fn: 'prog', from: 3, cur: 0, slide: false }],
    words: [{ b: 0, d: 3.4, text: "QUI S'ENCHAÎNE", style: 'lower', x0: 760, cont: true }] });
  // 7 — it glides (GLID, LEAD): the voices move by small steps into G# MAJ9
  S.push({ src: [[9]], gain: 4, cam: [{ b: 0, t: { box: SCREEN, z: 1.6, at: [1340, 470] } }], push: 0.04, dof: 0.9, focus: SCREEN, gfx: ['glide'],
    words: [{ b: 0.4, d: 3.6, text: 'QUI GLISSE', style: 'lower', x0: 760, out: 'cut' }] });
  // 8 — to SPRD
  S.push({ src: [[10]], gain: 4, cam: [{ b: 0, t: scr(1.4) }, { b: 1.9, t: knob(0, 1, 2.2, [1100, 560]), d: 1.8 }], dof: u => u < 1.9 ? 0.6 : 1, focus: K(0, 1),
    tags: [{ b: 2.9, d: 1.1, text: 'SPRD', box: K(0, 1), side: 'below', ring: true }] });
  // 9 — it opens: the chord spreads over the octaves
  S.push({ src: [[11]], gain: 4, cam: [{ b: 0, t: { box: KB, z: 1.75, at: [960, 470] } }, { b: 0.1, t: { box: KB, z: 1.6, at: [960, 470] }, d: 3.9 }], dof: 0.9, focus: KB,
    gfx: [{ fn: 'spread', b0: 0, dur: 3.2 }], words: [{ b: 0.6, d: 3.4, text: "QUI S'OUVRE", style: 'lower', out: 'cut' }] });
  // 10 — it breathes (BLOOM, AIR)
  S.push({ src: [[13]], gain: 3, xf: 1.2, cam: [{ b: 0, t: { box: [300, 80, 1970, 480], z: 1.25 } }, { b: 0.1, t: { box: [300, 80, 1970, 480], z: 1.38 }, d: 3.9 }], dof: 0.7, focus: SCREEN,
    gfx: [{ fn: 'breathe', x: 1400, y: 470 }], words: [{ b: 0.6, d: 3.4, text: 'QUI RESPIRE', style: 'lower', out: 'cut' }] });
  // 11 — it ages (DTUN, DROP): worn tape
  S.push({ src: [[17]], gain: 0, xf: 1.2, cam: [{ b: 0, t: { box: [300, 80, 1970, 480], z: 1.3, at: [960, 470] } }, { b: 0.1, t: { box: K(0, 0), z: 1.9, at: [1250, 470] }, d: 3.9 }], dof: 0.6, focus: [1354, 88, 900, 218],
    age: 1, words: [{ b: 0.6, d: 3.4, text: 'QUI VIEILLIT', style: 'lower', out: 'cut' }] });
  // 12 — the beat comes in, pad by pad (the kick on the third beat)
  S.push({ src: [[18]], gain: 0, xf: 0.8, cam: [{ b: 0, t: { box: [302, 640, 1000, 200], z: 2.0, at: [960, 520] } }, { b: 0.2, t: { box: [302, 640, 1000, 200], z: 2.15, at: [960, 520] }, d: 3.8 }], dof: 0.8, focus: [302, 671, 980, 120],
    fade: [{ b: 2.45, d: 0.12, color: SOFT }, { b: 2.57, d: 0.5, dir: 'in', color: SOFT }] });
  // 13, 14 — everything: slow, wide; then the screen
  S.push({ src: [[19]], gain: 0, cam: [{ b: 0, t: { x: 1280, y: 720, z: 1.0 } }, { b: 0, t: { x: 1180, y: 640, z: 1.12 }, d: 4 }], dof: 0.25, focus: [300, 80, 1970, 900], drift: 1.6 });
  S.push({ src: [[20]], gain: 0, xf: 1.0, cam: [{ b: 0, t: scr(1.55, [960, 520]) }, { b: 0, t: scr(1.8, [960, 520]), d: 4 }], dof: 0.9, focus: SCREEN,
    fade: [{ b: 3.0, d: 1.0, color: ORG, hold: true }] });
  // 15 — the end, white on orange
  S.push({ src: [[21]], gain: 0, fadeOut: [1.6, 4], shot: false, bg: ORG, vignette: false, grain: 0.05, gfx: [{ fn: 'voices', rise: 1.5, y: 790 }, { fn: 'logo', b0: 1.2, y: 850 }],
    words: [{ b: 0, d: 4, text: 'HALO', w: 760, hmax: 330, y: 390, ls0: 0.2, ls1: 0.08, track: 3, fin: 0.6, out: 'cut' }, { b: 0.5, d: 3.5, text: 'Des accords pour les nappes et les ambiances', style: 'small', y: 565, size: 38, ls: 0.06, out: 'cut' }] });
  root.TL = { bpm: 80, V0: -0.0457, av: -0.063, scenes: S };    // V0: bar 0 on the clip's (visual) clock; av: added to the audio's start
  if (typeof module !== 'undefined') module.exports = root.TL;
})();
