// the AFX teaser v5, scene by scene (120 BPM: a bar is 4 beats, 2 s; a scene lasts len bars, 1 if none).
// src [[take, bar, from beat, to beat, its beat (= from if none), flags ('a' sound only, 'v' picture only, 'f' held)]]:
// always at the same place in the bar, so every cut keeps the groove. Camera keys {b, t, d, ease}; words {b, d, text};
// tags {b, d, text, box}. Three acts: a classic beat that gets more complex (the 909 kick alone, then the hats, the snare,
// ghost snares and rolls, a deep bass, a west coast sequence, FM bells: each shown as it comes in); the pads and a voice,
// clean (one voice, then two, three, a choir); dark (a kick with a long decay, a dark bass ducked under it, BEND, the
// master GLITCH), ending on the IMPAKT wordmark glitching on the hits of the sound.
(function () {
  const root = typeof window !== 'undefined' ? window : globalThis;
  const RED = '#E9472B', ORG = '#F28A1E', YEL = '#E2B414', SOFT = '#f2f2ee', INK = '#121312';
  // the page, in the takes' pixels (2560 x 2116: laid out at 1280 x 1058, drawn 2x)
  const SCREEN = [304, 390, 1008, 450], NAME = [326, 410, 648, 120], WAVE = [335, 570, 950, 100], MACH = [280, 310, 2000, 554];
  const KNOBS = [1380, 380, 860, 460], KX = [1462, 1692, 1920, 2148], KY = [470, 704];
  const KN = (c, r) => [KX[c] - 105, KY[r] - 100, 210, 220];
  const PADS = [300, 970, 1960, 130];
  const STEPX = [302, 423, 544, 664, 797, 918, 1039, 1159, 1292, 1413, 1534, 1654, 1787, 1908, 2029, 2149];
  const STEP = i => [STEPX[i], 1521, 109, 114], STEPS = [300, 1500, 1960, 150];
  const WTF = [2084, 1868, 176, 84];
  const MSCR = [302, 448, 1528, 328], GX = [488, 872, 1258, 1642], GY = [874, 1098];
  const GK = (c, r) => [GX[c] - 100, GY[r] - 90, 200, 210], GROW = [388, 780, 1360, 230], GALL = [388, 780, 1360, 450], MON = [1684, 472, 120, 46];
  const CRPT = [386, 534, 236, 38], DSTR = [552, 534, 70, 38], DSCR = [302, 448, 1528, 280];
  const PICK = [294, 320, 1972, 1200], PROW = r => [470, 330 + 170 * r, 1790, 170];
  const TONEPG = [282, 400, 1996, 900], DUCK = [1534, 1076, 232, 188];
  const MP = [280, 290, 2000, 1125], WESTS = [300, 390, 980, 620], WWAVE = [330, 520, 930, 340], VAL = [1040, 668, 260, 72], WIDE = [280, 150, 2000, 1125];
  const S = [];
  const h = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  // the glitches, short: a flick of torn bands on the given beats (two frames), a colour split as brief, an inverted
  // frame; the flashes do the rest
  const flick = (beats, o = {}) => beats.map((b, k) => ({ b, d: o.d || 0.07, n: o.n || 7, amp: o.amp || 110, tint: o.tint != null ? o.tint : h(b * 7 + k) > 0.6 }));
  const near = (beats, d) => u => beats.some(b => u >= b && u < b + d);
  const rgbAt = (beats, amt = 10, d = 0.07) => u => near(beats, d)(u) ? amt : 0;
  const invAt = beats => near(beats, 0.045);
  // a scene's picture held (a still) from beat `from` on, at the take's beat `at` (its sound runs on)
  const hold = (c, bar, from, at) => [[c, bar, 0, from, 0, 'v'], [c, bar, from, 4, at, 'vf'], [c, bar, 0, 4, 0, 'a']];
  const pump = (from, to, amt = 0.2) => u => u < from || u > to ? 0 : amt * Math.exp(-((u % 2) * (60 / 120)) / 0.22);

  // ---------------------------------------------------------------- I. classic, then more and more
  // 0 — the 909 kick alone, on every beat: its logo breathing on each hit
  S.push({ src: [['takeA', 0, 0, 4]], gain: 0, shot: () => false, bg: INK, pulse: { amt: 0.05, beats: [0, 1, 2, 3] }, mblur: false,
    gfx: [{ fn: 'kick', b: 0, d: 4, m: 0, bg: INK, color: SOFT, hits: [0, 1, 2, 3], name: false, y: 400 }],
    words: [{ b: 0, d: 4, text: 'KICK.', w: 900, hmax: 230, y: 850, out: 'cut', ghost: 4 }],
    flash: [{ b: 0, d: 0.1 }] });
  // 1 — the hats (909 CLOSED, the off-beats open): their logo, their screen, their sixteen steps
  S.push({ src: hold('takeA', 1, 3.0, 2.95), gain: 0, shot: u => u >= 0.75, bg: SOFT, pulse: { amt: 0.03 }, shake: 1.5,
    cam: [{ b: 0.75, t: { box: SCREEN, pad: 1.05 } }, { b: 1.9, t: { box: STEPS, pad: 1.03 }, ease: 'cut' }],
    gfx: [{ fn: 'slam', b: 0, d: 0.75, m: 4, bg: SOFT, color: INK }],
    dim: u => u >= 0.75 && u < 1.9 ? 0.5 : 0,
    words: [{ b: 0.75, d: 1.15, text: 'HATS.', w: 1100, hmax: 520, out: 'cut', ghost: 5 }],
    tags: [{ b: 1.9, d: 2.1, text: 'T2 · HH·MT · 16 STEPS', box: STEP(2), side: 'above', cls: 'red', ring: false }],
    glitch: flick([0.72, 1.9], { n: 6, amp: 90 }) });
  // 2 — the snare on 2 and 4 (909 CRACK)
  S.push({ src: hold('takeA', 2, 2.45, 2.4), gain: 0, shot: u => u >= 0.75, bg: RED, pulse: { amt: 0.03 }, shake: 1.5,
    cam: [{ b: 0.75, t: { box: SCREEN, pad: 1.05 } }, { b: 1.75, t: { box: STEPS, pad: 1.03 }, ease: 'cut' }],
    gfx: [{ fn: 'slam', b: 0, d: 0.75, m: 2, bg: RED, color: SOFT }],
    dim: u => u >= 0.75 && u < 1.75 ? 0.5 : 0,
    words: [{ b: 0.75, d: 1.0, text: 'SNARE.', w: 1200, hmax: 520, out: 'cut', ghost: 5 }],
    tags: [{ b: 1.75, d: 2.25, text: 'T3 · SD·VA', box: STEP(4), side: 'above', cls: 'red' }, { b: 2.5, d: 1.5, text: '2 + 4', box: STEP(12), side: 'above', cls: 'red' }],
    glitch: flick([0.72, 1.75], { n: 6, amp: 90 }) });
  // 3 — more: ghost snares and rolls (AMEN GHOST: ratchets)
  S.push({ src: hold('takeA', 3, 3.2, 3.1), gain: 0, pulse: { amt: 0.035 }, shake: 2,
    cam: [{ b: 0, t: { box: SCREEN, pad: 1.05 } }, { b: 1.75, t: { box: STEPS, pad: 1.03 }, ease: 'cut' }],
    gfx: [{ fn: 'ratchet', list: [{ b: 3.5, n: 2, box: STEP(14), d: 0.25 }] }],
    dim: u => u < 1.75 ? 0.45 : 0,
    words: [{ b: 0, d: 1.75, text: 'GHOST NOTES.', w: 1500, hmax: 360, out: 'cut', ghost: 6 }],
    tags: [{ b: 1.75, d: 2.25, text: 'T4 · AMEN GHOST', box: STEP(3), side: 'above', cls: 'red', ring: false }, { b: 3.5, d: 0.5, text: '×2', box: STEP(14), side: 'below', cls: 'red' }],
    glitch: flick([0, 1.75], { n: 6, amp: 90 }) });
  // 4 — the deep bass (REESE SUB), rolling
  S.push({ src: [['takeA', 4, 0, 4]], gain: 0, shot: u => u >= 0.75, bg: ORG, pulse: { amt: 0.04 }, shake: 2,
    cam: [{ b: 0.75, t: { box: SCREEN, pad: 1.05 } }, { b: 2.5, t: { box: STEPS, pad: 1.03 }, ease: 'cut' }],
    gfx: [{ fn: 'slam', b: 0, d: 0.75, m: 9, bg: ORG, color: INK }],
    dim: u => u >= 0.75 && u < 2.5 ? 0.5 : 0,
    words: [{ b: 0.75, d: 1.75, text: 'DEEP BASS.', w: 1450, hmax: 420, out: 'cut', ghost: 6 }],
    tags: [{ b: 2.5, d: 1.5, text: 'T5 · SY·RAW', box: STEP(2), side: 'above', cls: 'red', ring: false }],
    glitch: flick([0.72, 2.5], { n: 7, amp: 100 }) });
  // 5 — the west coast sequence (WEST, WAVE SEQUENCE): its logo, its wave
  S.push({ src: [['takeA', 6, 0, 4]], gain: 0, shot: u => u >= 0.75, bg: YEL, pulse: { amt: 0.035 }, shake: 2, push: 0.05,
    cam: [{ b: 0.75, t: { box: WESTS, pad: 1.04 } }, { b: 2.5, t: { box: WWAVE, pad: 1.06 }, ease: 'cut' }],
    gfx: [{ fn: 'slam', b: 0, d: 0.75, m: 41, bg: YEL, color: INK }],
    dim: u => u >= 0.75 && u < 2.5 ? 0.45 : 0,
    words: [{ b: 0.75, d: 1.75, text: 'WEST COAST.', w: 1500, hmax: 400, out: 'cut', ghost: 6 }, { b: 2.5, d: 1.5, text: 'SEQUENCE.', w: 900, y: 150, hmax: 140, anim: 'punch', out: 'cut', band: INK, bpad: 0.25 }],
    glitch: flick([0.72, 2.5], { n: 7, amp: 100 }) });
  // 6 — FM bells (FM·X, NORD BELL, through the ECHO), then the eight tracks together
  S.push({ len: 2, src: [['takeA', 8, 0, 8]], gain: 0, fadeOut: [7.6, 8], shot: u => u >= 0.75, bg: INK, pulse: { amt: 0.04 }, shake: u => u >= 4 ? 3 : 2,
    cam: [{ b: 0.75, t: { box: SCREEN, pad: 1.05 } }, { b: 2.5, t: { box: KNOBS, pad: 1.08 }, ease: 'cut' }, { b: 4, t: { box: WIDE, pad: 1.0 }, ease: 'cut' }, { b: 4, t: { box: WIDE, pad: 0.94 }, d: 4, ease: 'smooth' }],
    gfx: [{ fn: 'slam', b: 0, d: 0.75, m: 6, bg: INK, color: SOFT }],
    dim: u => (u >= 0.75 && u < 2.5) ? 0.5 : (u >= 4.5 && u < 7.5 ? 0.4 : 0),
    words: [{ b: 0.75, d: 1.75, text: 'FM.', w: 800, hmax: 560, out: 'cut', ghost: 6 }, { b: 4.5, d: 3, text: '8 TRACKS.', w: 1500, hmax: 430, out: 'cut', ghost: 6 }],
    glitch: flick([0.72, 2.5, 4, 4.5, 7.5], { n: 8, amp: 120 }), rgb: rgbAt([4, 7.5], 8), flash: [{ b: 4, d: 0.06 }] });

  // ---------------------------------------------------------------- II. the pads, a voice (clean: no glitch)
  // 7 — a voice: CHOIR, one singer (PART SOLO), following HALO's chords
  S.push({ len: 2, src: [['takeB', 0, 0, 8]], gain: -8, axf: 0.12, bg: SOFT, mblur: false,
    cam: [{ b: 0, t: { box: SCREEN, pad: 1.16 } }, { b: 2, t: { box: SCREEN, pad: 1.02 }, d: 3.4, ease: 'smooth' }, { b: 5.4, t: { box: MP, pad: 1.0 }, d: 1.6, ease: 'smooth' }],
    blur: u => u < 3.6 ? 18 : Math.max(0, 18 * (1 - (u - 3.6) / 2.4)),
    gfx: [{ fn: 'calm', b: 0.25, d: 5, m: 36, color: ORG, bg: SOFT, bgA: 1, fin: 1.6, fout: 1.6, blur: 22, size: 360, y: 440 }],
    words: [{ b: 0.9, d: 4.4, text: 'A VOICE.', anim: 'calm', out: 'calm', fout: 1.0, fin: 1.2, w: 1000, hmax: 240, y: 840, color: INK, track: [0.3, 0.14] }],
    tags: [{ b: 6.2, d: 1.8, text: 'PART · SOLO', box: KN(0, 1), side: 'above', cls: 'ink' }],
    fade: [{ b: 0, d: 0.8, dir: 'in', color: '#000' }] });
  // 8 — two voices (PART +3RD)
  S.push({ src: [['takeB', 2, 0, 4]], gain: -8, axf: 0.06, bg: SOFT, mblur: false,
    cam: [{ b: 0, t: { box: KN(0, 1), zmax: 2.2, at: [960, 520] } }, { b: 1.6, t: { box: SCREEN, pad: 1.03 }, d: 1.2, ease: 'smooth' }],
    tags: [{ b: 0.3, d: 1.3, text: 'PART · +3RD', box: KN(0, 1), side: 'above', cls: 'ink' }, { b: 2.8, d: 1.2, text: 'PART · +3RD', box: VAL, side: 'above', cls: 'ink' }],
    words: [{ b: 0.5, d: 3.3, text: 'TWO VOICES.', anim: 'calm', out: 'calm', fout: 0.5, fin: 0.5, w: 1300, hmax: 220, y: 880, color: SOFT, track: [0.3, 0.14], band: INK, bpad: 0.22 }] });
  // 9 — three (PART TRIAD)
  S.push({ src: [['takeB', 3, 0, 4]], gain: -8, bg: SOFT, mblur: false,
    cam: [{ b: 0, t: { box: VAL, zmax: 2.4, at: [960, 470] } }, { b: 1.8, t: { box: MP, pad: 1.0 }, d: 1.4, ease: 'smooth' }],
    tags: [{ b: 0.6, d: 3.4, text: 'PART · TRIAD', box: KN(0, 1), side: 'above', cls: 'ink' }],
    words: [{ b: 0.6, d: 3.2, text: 'THREE.', anim: 'calm', out: 'calm', fout: 0.5, fin: 0.5, w: 1000, hmax: 240, y: 880, color: SOFT, track: [0.3, 0.14], band: INK, bpad: 0.22 }] });
  // 10 — a choir: the SING side, SING up to 4.0 (four singers to a part)
  S.push({ len: 2, src: [['takeB', 4, 0, 8]], gain: -8, fadeOut: [7.2, 8], bg: SOFT, mblur: false,
    cam: [{ b: 0, t: { box: KN(2, 1), zmax: 2.1, at: [960, 560] } }, { b: 4.1, t: { box: WIDE, pad: 1.0 }, d: 3.6, ease: 'smooth' }],
    tags: [{ b: 0, d: 4.1, text: 'SING', box: KN(2, 1), side: 'above', cls: 'ink' }, { b: 4.1, d: 2.2, text: 'SING 4.0', box: KN(2, 1), side: 'above', cls: 'ink' }],
    words: [{ b: 4.2, d: 3.3, text: 'A CHOIR.', anim: 'calm', out: 'calm', fout: 0.8, fin: 0.9, w: 1000, hmax: 240, y: 880, color: SOFT, track: [0.3, 0.14], band: INK, bpad: 0.22 }],
    fade: [{ b: 7.4, d: 0.6, color: '#000' }] });

  // ---------------------------------------------------------------- III. dark
  // 11 — the kick again, darker: a long decay (HARD, INDUS RUMBLE), its logo breathing on black
  S.push({ src: [['takeC', 0, 0, 4]], gain: 8, shot: () => false, bg: '#000', pulse: { amt: 0.06, beats: [0, 1.5, 2.5, 3.25] }, shake: 3, mblur: false,
    gfx: [{ fn: 'kick', b: 0, d: 4, m: 22, bg: '#000', color: SOFT, hits: [0, 1.5, 2.5, 3.25], name: false, y: 400 }],
    words: [{ b: 0, d: 4, text: 'DARK.', w: 900, hmax: 230, y: 850, out: 'cut', ghost: 6 }],
    flash: [{ b: 0, d: 0.08, color: RED }], glitch: flick([3.25], { n: 6, amp: 90 }) });
  // 12 — the dark bass (DARK BASS: long, its gate held): its logo, its screen, its spectrum
  S.push({ src: [['takeC', 1, 0, 4]], gain: 8, shot: u => u >= 0.75, bg: INK, pulse: { amt: 0.05, beats: [0, 1.5, 2.5, 3.25] }, shake: 3,
    cam: [{ b: 0.75, t: { box: SCREEN, pad: 1.05 } }, { b: 2.6, t: { box: TONEPG, pad: 1.02 }, ease: 'cut' }],
    gfx: [{ fn: 'slam', b: 0, d: 0.75, m: 9, bg: INK, color: SOFT }],
    dim: u => u >= 0.75 && u < 2.6 ? 0.5 : 0,
    words: [{ b: 0.75, d: 1.85, text: 'DARK BASS.', w: 1450, hmax: 420, out: 'cut', ghost: 7 }],
    glitch: flick([0.72, 2.6], { n: 7, amp: 110 }) });
  // 13 — ducked under the kick: TONE, AMP, DUCK to 127 (the bass's spectrum pumps)
  S.push({ src: [['takeC', 2, 0, 4, 2]], gain: 8, pulse: { amt: 0.04, beats: [0, 1, 2.5] }, shake: 3,
    cam: [{ b: 0, t: { box: DUCK, zmax: 2.3, at: [960, 600] } }, { b: 2.6, t: { box: TONEPG, pad: 1.02 }, ease: 'cut' }],
    dim: pump(2.6, 4, 0.28),
    tags: [{ b: 0, d: 2.6, text: 'DUCK', box: DUCK, side: 'above', cls: 'red' }, { b: 2.6, d: 1.4, text: 'DUCK 127', box: DUCK, side: 'above', cls: 'red' }],
    words: [{ b: 2.6, d: 1.4, text: 'DUCKING.', w: 1450, hmax: 400, out: 'cut', ghost: 7, band: INK, bpad: 0.12 }],
    glitch: flick([2.6], { n: 7, amp: 120 }), flash: [{ b: 2.6, d: 0.06 }] });
  // 14 — BEND on the kick and the clap (GLITCH BENDS, SRC SUM): its MIX up to 60 % (the picture 0.4 beat behind the sound)
  S.push({ src: [['takeC', 5, 0, 4, 0.4, 'v'], ['takeC', 5, 0, 4, 0, 'a']], gain: 8, shot: u => u >= 0.75, bg: INK, pulse: { amt: 0.045 }, shake: 4,
    cam: [{ b: 0.75, t: { box: SCREEN, pad: 1.05 } }, { b: 1.5, t: { box: KN(2, 1), zmax: 2.3, at: [960, 600] }, ease: 'cut' }],
    gfx: [{ fn: 'slam', b: 0, d: 0.75, m: 32, bg: INK, color: SOFT }],
    dim: u => u >= 0.75 && u < 1.5 ? 0.5 : 0,
    words: [{ b: 0.75, d: 0.75, text: 'BEND.', w: 1100, hmax: 560, out: 'cut', ghost: 7 }],
    tags: [{ b: 1.5, d: 2.2, text: 'MIX', box: KN(2, 1), side: 'above', cls: 'red' }, { b: 3.7, d: 0.3, text: 'MIX 60%', box: KN(2, 1), side: 'above', cls: 'red' }],
    glitch: flick([0.72, 1.5, 3, 3.7], { n: 8, amp: 140 }), rgb: rgbAt([1.5, 3], 10), flash: [{ b: 3.7, d: 0.06 }] });
  // 15 — the master GLITCH switched on (7.30), then turned up: RPT to 60 % (8.18), CRPT to 35 % (8.96)
  S.push({ len: 2, src: [['takeC', 7, 0, 8]], gain: 8, pulse: { amt: 0.05 }, shake: u => u >= 1.2 ? 8 : 3, tremor: u => u >= 1.2 ? 2 : 0,
    cam: [{ b: 0, t: { box: [1150, 440, 950, 340], pad: 1.05, zmax: 2.2 } }, { b: 1.2, t: { box: MSCR, pad: 1.06 }, ease: 'cut' }, { b: 2.4, t: { box: GK(1, 0), zmax: 2.4, at: [960, 600] }, ease: 'cut' },
      { b: 5.5, t: { box: GK(0, 1), zmax: 2.4, at: [960, 600] }, ease: 'cut' }, { b: 7.84, t: { box: GALL, pad: 1.05 }, ease: 'cut' }],
    dim: u => u >= 1.2 && u < 2.4 ? 0.4 : 0,
    words: [{ b: 1.2, d: 1.2, text: 'GLITCH.', w: 1400, hmax: 420, out: 'cut', ghost: 8, band: INK, bpad: 0.12 }],
    tags: [{ b: 0, d: 1.2, text: 'GLITCH', box: MON, side: 'below', cls: 'red' }, { b: 2.4, d: 2.32, text: 'RPT', box: GK(1, 0), side: 'above', cls: 'red' }, { b: 4.72, d: 0.78, text: 'RPT 60%', box: GK(1, 0), side: 'above', cls: 'red' },
      { b: 5.5, d: 2.34, text: 'CRPT', box: GK(0, 1), side: 'below', cls: 'red' }, { b: 7.84, d: 0.16, text: 'CRPT 35%', box: GK(0, 1), side: 'below', cls: 'red' }],
    flash: [{ b: 1.2, d: 0.12 }],
    glitch: flick([1.2, 1.5, 2.4, 3.25, 4.22, 4.73, 5.06, 5.5, 6.1, 6.98, 7.1, 7.84], { n: 9, amp: 170 }), rgb: rgbAt([1.2, 2.4, 4.22, 5.5, 6.98], 14), invert: invAt([2.4, 5.5]) });
  // 16 — the name, glitching on the hits of the sound
  // (the strongest hits of take C's bars 9 and 10, in beats: found in its sound)
  const H9 = [0.04, 1.1, 1.53, 1.98, 2.56, 2.99, 3.48], H10 = [0.23, 0.67, 0.98, 1.48, 1.73, 2.99, 3.36];
  const HITS = [...H9, ...H10.map(b => b + 4)];
  S.push({ len: 2, src: [['takeC', 9, 0, 8]], gain: 8, shot: () => false, bg: INK, shake: 4, mblur: false,
    gfx: [{ fn: 'wmglitch', b: 0, d: 8, bg: INK, color: SOFT, y: 470, extra: HITS, tau: 0.06, lineAt: 1.2 }],
    glitch: flick([0.04, 1.53, 2.56, 3.15, 4.23, 5.48, 6.99, 7.48], { n: 9, amp: 160 }), rgb: rgbAt([0.04, 2.56, 4.23, 6.99], 14), invert: invAt([1.53, 5.48]),
    flash: [{ b: 0, d: 0.1, color: RED }] });
  // 17 — the last hit and its tail: the name, whole
  S.push({ src: [['takeC', 11, 0, 4]], gain: 8, fadeOut: [0.5, 3.4], shot: () => false, bg: INK, mblur: false,
    gfx: [{ fn: 'wmglitch', b: -8, d: 12, bg: INK, color: SOFT, y: 470, extra: [0.06], clean: 0.5, tau: 0.07, lineAt: 1.2 }],
    glitch: flick([0.06], { n: 9, amp: 160 }),
    fade: [{ b: 3.2, d: 0.8, color: '#000' }] });

  root.TL = { bpm: 120, clips: {
    takeA: { V0: 0.8474, A0: 1.855 },          // V0: bar 0 on the take's picture clock (the step playhead), A0: on its sound (matched to the offline render)
    takeB: { V0: 0.8895, A0: 0.921 },          // (A0 from its envelope against the offline render)
    takeC: { V0: 0.8561, A0: 0.8483 },         // (A0 from its first bars, before the GLITCH)
  }, scenes: S };
  if (typeof module !== 'undefined') module.exports = root.TL;
})();
