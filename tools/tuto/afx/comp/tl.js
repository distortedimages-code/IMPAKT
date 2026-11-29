// the AFX teaser v3, scene by scene (135 BPM: a bar is 4 beats, 1.78 s; a scene lasts len bars, 1 if none).
// src [[take, bar, from beat, to beat, its beat (= from if none), flags ('a' sound only, 'v' picture only, 'f' held)]]:
// always at the same place in the bar, so every cut keeps the groove. Camera keys {b, t, d, ease}; words {b, d, text};
// tags {b, d, text, box}. Three acts: intricate (the drill groove, the machines one by one, a break on the deep HEX
// toms), violent (FUZZ, GLITCH, WTF?!, RADIO, DSTR, DRIVE: the glitches on the picture short, quick flashes), then
// beautiful and clean, never glitched (a solo voice over HALO's chords, made a choir; an 808 the pads duck under; the
// VERB's lines set moving; the choir alone, the name).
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
  const S = [];
  const h = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  // the glitches, short: a flick of torn bands on the given beats (two frames), a colour split as brief, an inverted
  // frame; the flashes do the rest
  const flick = (beats, o = {}) => beats.map((b, k) => ({ b, d: o.d || 0.07, n: o.n || 7, amp: o.amp || 110, tint: o.tint != null ? o.tint : h(b * 7 + k) > 0.6 }));
  const near = (beats, d) => u => beats.some(b => u >= b && u < b + d);
  const rgbAt = (beats, amt = 10, d = 0.07) => u => near(beats, d)(u) ? amt : 0;
  const invAt = beats => near(beats, 0.045);
  const pump = (from, to, amt = 0.2) => u => u < from || u > to ? 0 : amt * Math.exp(-((u % 2) * (60 / 135)) / 0.22);

  // ---------------------------------------------------------------- I. intricate
  // 0 — the machines, one on each kick: BD·VA, SD·VA, HEX·TM, SY·RAW
  S.push({ src: [['take1', 0, 0, 4]], gain: 2, shot: false, bg: INK,
    gfx: [{ fn: 'strobe', seq: [[0, 0, INK, SOFT], [1.75, 2, RED, SOFT], [2.5, 25, YEL, INK], [3.25, 9, SOFT, INK]] }],
    glitch: flick([1.7, 2.45, 3.2, 3.9], { n: 9, amp: 140 }), flash: [{ b: 0, d: 0.12 }] });
  // 1 — eight tracks: the whole page; its pads; SD·VA's screen; its knobs
  S.push({ src: [['take1', 2, 0, 4]], gain: 2, pulse: { amt: 0.03 }, shake: 3,
    cam: [{ b: 0, t: 'full' }, { b: 1.75, t: { box: PADS, pad: 1.06 }, ease: 'cut' }, { b: 2.5, t: { box: SCREEN, pad: 1.08 }, ease: 'cut' }, { b: 3.25, t: { box: KNOBS, pad: 1.08 }, ease: 'cut' }],
    dim: u => u < 1.75 ? 0.58 : 0,
    words: [{ b: 0, d: 1.75, text: '8 TRACKS.', w: 1500, hmax: 430, out: 'cut', ghost: 5 }],
    tags: [{ b: 1.75, d: 0.75, text: '8 PADS', box: PADS, side: 'above', cls: 'red' }, { b: 2.5, d: 0.75, text: 'SD·VA', box: NAME, side: 'below', cls: 'red', ring: false }],
    glitch: flick([1.75, 2.5, 3.25], { n: 6, amp: 90 }) });
  // 2 — ratchets: the snare's page 2, its rolls (3, 6, 8 hits) as they play
  S.push({ src: [['take1', 3, 0, 4]], gain: 2, pulse: { amt: 0.03, beats: [0, 1.75, 2.5, 3, 3.25, 3.5, 3.75] }, shake: u => u >= 3 ? 6 : 2,
    cam: [{ b: 0, t: { box: STEPS, pad: 1.03 } }, { b: 2.5, t: { box: [STEPX[10] - 30, 1440, 960, 220], pad: 1.05, at: [960, 640] }, ease: 'cut' }],
    dim: u => u < 2.5 ? 0.35 : 0,
    words: [{ b: 0, d: 2.5, text: 'RATCHETS.', w: 1400, y: 380, hmax: 400, out: 'cut', echo: [1] }],
    gfx: [{ fn: 'ratchet', list: [{ b: 3.0, n: 3, box: STEP(12) }, { b: 3.5, n: 6, box: STEP(14), d: 0.25 }, { b: 3.75, n: 8, box: STEP(15), d: 0.25 }] }],
    tags: [{ b: 3.0, d: 1, text: '×3', box: STEP(12), side: 'below', cls: 'red' }, { b: 3.5, d: 0.5, text: '×6', box: STEP(14), side: 'below', cls: 'red' }, { b: 3.75, d: 0.25, text: '×8', box: STEP(15), side: 'below', cls: 'red' }],
    flash: [{ b: 3.75, d: 0.08 }] });
  // 3 — forty-seven machines: the picker, the pointer running over it
  S.push({ src: [['picker', 0, 0, 4, 0, 'v'], ['take1', 4, 0, 4, 0, 'a']], gain: 2, pulse: { amt: 0.03 }, shake: 3,
    cam: [{ b: 0, t: { box: PICK, pad: 1.02 } }, { b: 1.75, t: { box: PROW(3), pad: 1.02 }, ease: 'cut' }, { b: 2.5, t: { box: PROW(6), pad: 1.02 }, ease: 'cut' }, { b: 3.25, t: { box: PROW(4), pad: 1.02 }, ease: 'cut' }],
    dim: u => u < 1.75 ? 0.5 : 0.3,
    words: [{ b: 0, d: 1.75, text: '47 MACHINES.', w: 1650, hmax: 380, out: 'cut', ghost: 5 }, { b: 1.75, d: 2.25, text: '47 MACHINES.', w: 900, y: 150, hmax: 140, anim: 'punch', out: 'cut', band: INK, bpad: 0.25 }],
    glitch: flick([1.75, 2.5, 3.25], { n: 6, amp: 90 }) });
  // 4 — acid: SY·RAW's logo, then its screen
  S.push({ src: [['take1', 5, 0, 4]], gain: 2, shot: u => u >= 0.75, bg: RED, pulse: { amt: 0.035 }, shake: 3, push: 0.05,
    cam: [{ b: 0.75, t: { box: SCREEN, pad: 1.05 } }],
    gfx: [{ fn: 'slam', b: 0, d: 0.75, m: 9, bg: RED, color: SOFT }],
    dim: u => u >= 0.75 ? 0.5 : 0,
    words: [{ b: 0.75, d: 3.25, text: 'ACID.', w: 1000, hmax: 600, out: 'cut', ghost: 7, echo: [-1, 1] }],
    glitch: flick([0.72, 3.9], { n: 9, amp: 130 }), flash: [{ b: 2.5, d: 0.06, color: RED }] });
  // 5, 6 — the break: the kick and the HEX toms alone (GATED TOMS: low, in a room), their DEC turned up, then their steps
  S.push({ src: [['takehex', 1, 0, 4]], gain: 5, shot: u => u >= 0.75, bg: ORG, pulse: { amt: 0.03 }, shake: 2, mblur: false,
    cam: [{ b: 0.75, t: { box: SCREEN, pad: 1.05 } }, { b: 2.25, t: { box: KN(1, 0), zmax: 2.2, at: [960, 600] }, d: 1.2, ease: 'smooth' }],
    gfx: [{ fn: 'slam', b: 0, d: 0.75, m: 25, bg: ORG, color: INK }],
    dim: u => u >= 0.75 && u < 2.25 ? 0.5 : 0,
    words: [{ b: 0.75, d: 1.5, text: 'HEX TOMS.', w: 1400, hmax: 420, out: 'cut', ghost: 6 }],
    tags: [{ b: 2.5, d: 1.5, text: 'DEC', box: KN(1, 0), side: 'above', cls: 'red' }],
    glitch: flick([0.72], { n: 8, amp: 120 }) });
  S.push({ src: [['takehex', 2, 0, 4]], gain: 5, pulse: { amt: 0.03, beats: [0, 0.5, 0.75, 1.5, 1.625, 2.25, 2.5, 3.25, 3.5] }, shake: 2,
    cam: [{ b: 0, t: { box: STEPS, pad: 1.03 } }, { b: 2.75, t: { box: KN(1, 0), zmax: 2.2, at: [960, 600] }, ease: 'cut' }],
    gfx: [{ fn: 'ratchet', list: [{ b: 1.5, n: 2, box: STEP(6), d: 0.2 }] }],
    tags: [{ b: 0, d: 2.75, text: 'HEX·TM', box: STEP(9), side: 'above', cls: 'red', ring: false }, { b: 1.5, d: 1.25, text: '×2', box: STEP(6), side: 'below', cls: 'red' },
      { b: 2.75, d: 0.15, text: 'DEC', box: KN(1, 0), side: 'above', cls: 'red' }, { b: 2.9, d: 1.1, text: 'DEC 114', box: KN(1, 0), side: 'above', cls: 'red' }],
    flash: [{ b: 2.75, d: 0.06 }, { b: 3.92, d: 0.08 }] });

  // ---------------------------------------------------------------- II. violent
  // 7 — FX tracks: FUZZ's logo; its screen (FUZZ ← T4: it takes the acid); its MIX at 70 %, DRIV going up
  S.push({ src: [['take1', 7, 0, 4]], gain: 1, shot: u => u >= 0.75, bg: YEL, pulse: { amt: 0.035 }, shake: 4,
    cam: [{ b: 0.75, t: { box: SCREEN, pad: 1.05 } }, { b: 2.5, t: { box: KNOBS, pad: 1.08 }, ease: 'cut' }],
    gfx: [{ fn: 'slam', b: 0, d: 0.75, m: 39, bg: YEL, color: INK }],
    dim: u => u >= 0.75 && u < 2.5 ? 0.55 : 0,
    words: [{ b: 0.75, d: 1.75, text: 'FX TRACKS.', w: 1500, hmax: 380, out: 'cut', ghost: 6 }],
    tags: [{ b: 2.5, d: 0.8, text: 'MIX 70%', box: KN(2, 1), side: 'below', cls: 'red' }, { b: 3.3, d: 0.7, text: 'DRIV', box: KN(2, 0), side: 'above', cls: 'red' }],
    glitch: flick([0.72, 2.5, 3.9], { n: 8, amp: 130 }), rgb: rgbAt([2.5, 3.25], 8), flash: [{ b: 3.25, d: 0.06, color: RED }] });
  // 8 — the master GLITCH switched on (10.33)
  S.push({ src: [['take1', 10, 0, 4]], gain: 0, pulse: { amt: 0.04 }, shake: u => u >= 1.3 ? 7 : 3, tremor: u => u >= 1.3 ? 1.5 : 0,
    cam: [{ b: 0, t: { box: [1150, 440, 950, 340], pad: 1.05, zmax: 2.2 } }, { b: 1.3, t: { box: MSCR, pad: 1.06 }, ease: 'cut' }],
    tags: [{ b: 0.2, d: 1.1, text: 'GLITCH', box: MON, side: 'below', cls: 'red' }],
    dim: u => u >= 1.3 ? 0.45 : 0, flash: [{ b: 1.3, d: 0.12 }, { b: 2.5, d: 0.06, color: RED }, { b: 3.25, d: 0.06 }],
    words: [{ b: 1.3, d: 2.7, text: 'GLITCH.', w: 1400, hmax: 420, out: 'cut', ghost: 7, band: INK, bpad: 0.12 }],
    glitch: flick([1.3, 1.75, 2.5, 3.25, 3.75], { n: 9, amp: 160 }), rgb: rgbAt([1.3, 2.5, 3.25], 12), invert: invAt([2.5]) });
  // 9 — RPT up to 60 %; then BEND at 50 % and CRPT up to 35 % (the page leaves for SEQ at 14.87: its last frame held)
  S.push({ src: [['take1', 11, 0, 2], ['take1', 14, 2, 3.4], ['take1', 14, 3.4, 4, 3.35, 'vf'], ['take1', 14, 3.4, 4, 3.4, 'a']], gain: 0, pulse: { amt: 0.045 }, shake: 7, tremor: 1.5,
    cam: [{ b: 0, t: { box: GK(1, 0), zmax: 2.4, at: [960, 600] } }, { b: 2, t: { box: GALL, pad: 1.05 }, ease: 'cut' }],
    tags: [{ b: 0, d: 1.3, text: 'RPT', box: GK(1, 0), side: 'above', cls: 'red' }, { b: 1.3, d: 0.7, text: 'RPT 60%', box: GK(1, 0), side: 'above', cls: 'red' },
      { b: 2, d: 2, text: 'BEND 50%', box: GK(2, 0), side: 'above', cls: 'red' }, { b: 2.4, d: 1.6, text: 'CRPT 35%', box: GK(0, 1), side: 'below', cls: 'red' }],
    glitch: flick([0, 1, 1.75, 2, 2.5, 3, 3.25, 3.75], { n: 8, amp: 150 }), rgb: rgbAt([1, 2, 3], 12), invert: invAt([3.5]), flash: [{ b: 2, d: 0.08 }] });
  // 10 — WTF?! (the random glitch) turned up to 87 % (its picture: the drag, 15.2 .. 16.2)
  S.push({ src: [['take1', 15, 0, 4, 0.8, 'v'], ['take1', 15, 0, 2, 0, 'a'], ['take1', 16, 2, 4, 2, 'a']], gain: 0, pulse: { amt: 0.05 }, shake: 8, tremor: 2,
    cam: [{ b: 0, t: { box: WTF, zmax: 2.5, at: [960, 700] } }, { b: 2, t: { box: WTF, zmax: 2.2, at: [960, 640] }, ease: 'cut' }],
    dim: u => u < 2 ? 0.25 : 0,
    words: [{ b: 0, d: 2, text: 'WTF?!', w: 1000, hmax: 480, y: 360, out: 'cut', ghost: 9, band: RED, bpad: 0.12 }],
    tags: [{ b: 2, d: 1.2, text: 'WTF?!', box: WTF, side: 'above', cls: 'red' }, { b: 3.2, d: 0.8, text: 'WTF?! 87%', box: WTF, side: 'above', cls: 'red' }],
    glitch: flick([0, 0.75, 1.75, 2.5, 2.75, 3.25, 3.5, 3.75], { n: 10, amp: 180 }), rgb: rgbAt([0, 1.75, 2.5, 3.5], 14), invert: invAt([1.75, 3.75]), flash: [{ b: 2, d: 0.06, color: RED }] });
  // 11 — RADIO: its logo; its screen, ON AIR (IMPAKT FM), its stutter in on the bar
  S.push({ src: [['take1b', 2, 0, 4]], gain: -2, shot: u => u >= 0.75, bg: RED, pulse: { amt: 0.04 }, shake: 6, tremor: 1.5,
    cam: [{ b: 0.75, t: { box: SCREEN, pad: 1.05 } }, { b: 2.5, t: { box: WAVE, pad: 1.1, zmax: 2.2 }, ease: 'cut' }],
    gfx: [{ fn: 'slam', b: 0, d: 0.75, m: 46, bg: RED, color: SOFT }],
    dim: u => u >= 0.75 && u < 2.5 ? 0.5 : 0,
    words: [{ b: 0.75, d: 1.75, text: 'RADIO.', w: 1200, hmax: 520, out: 'cut', ghost: 8 }],
    tags: [{ b: 2.5, d: 1.5, text: 'ON AIR', box: [1198, 532, 92, 36], side: 'above', cls: 'red' }, { b: 2.75, d: 1.25, text: 'IMPAKT FM', box: [326, 532, 170, 36], side: 'above', cls: 'red' }],
    glitch: flick([0.72, 2.5, 3, 3.5], { n: 8, amp: 140 }), rgb: rgbAt([2.5, 3.5], 10), flash: [{ b: 3, d: 0.06 }] });
  // 12 — DESTROY: the GLITCH's CRPT on DSTR (6.10): the wall comes in
  S.push({ src: [['take1b', 6, 0, 4]], gain: -8, shake: u => u >= 0.4 ? 10 : 3, tremor: u => u >= 0.4 ? 3 : 0, pulse: { amt: 0.05 },
    cam: [{ b: 0, t: { box: CRPT, zmax: 2.6, at: [960, 560] } }, { b: 0.4, t: { box: MSCR, pad: 1.04 }, ease: 'cut' }, { b: 3.25, t: { box: GROW, pad: 1.03 }, ease: 'cut' }],
    tags: [{ b: 0, d: 0.4, text: 'DSTR', box: DSTR, side: 'below', cls: 'red' }],
    flash: [{ b: 0.4, d: 0.14 }, { b: 1.75, d: 0.06, color: RED }, { b: 2.5, d: 0.06 }, { b: 3.25, d: 0.06, color: RED }], dim: u => u >= 0.4 ? 0.35 : 0,
    words: [{ b: 0.4, d: 3.6, text: 'DESTROY.', w: 1450, hmax: 420, out: 'cut', ghost: 10, band: RED, bpad: 0.12 }],
    glitch: flick([0.4, 0.75, 1, 1.75, 2, 2.5, 2.75, 3.25, 3.5, 3.75], { n: 10, amp: 200 }), rgb: rgbAt([0.4, 1, 1.75, 2.5, 3.25], 16, 0.09), invert: invAt([1, 2.75]) });
  // 13 — DRIVE: the master DRV's model to TRANSIST. (8.48)
  S.push({ src: [['take1b', 8, 0, 4]], gain: -8, shake: 9, tremor: 3, pulse: { amt: 0.05 },
    cam: [{ b: 0, t: { box: DSCR, pad: 1.04 } }, { b: 1.75, t: { box: GK(0, 0), zmax: 2.4, at: [960, 620] }, ease: 'cut' }, { b: 3.25, t: { box: DSCR, pad: 1.0, zmax: 1.6 }, ease: 'cut' }],
    dim: u => u < 1.75 ? 0.4 : 0,
    words: [{ b: 0, d: 1.75, text: 'DRIVE.', w: 1100, hmax: 520, out: 'cut', ghost: 10, band: YEL, color: INK, bpad: 0.12 }],
    tags: [{ b: 1.9, d: 1.35, text: 'MODL · TRANSIST.', box: GK(0, 0), side: 'above', cls: 'red' }],
    glitch: flick([0, 0.75, 1.75, 2.5, 3.25, 3.5, 3.75], { n: 10, amp: 200 }), rgb: rgbAt([0, 1.75, 3.25], 16, 0.09), invert: invAt([2.5]), flash: [{ b: 1.75, d: 0.06 }, { b: 3.25, d: 0.06, color: RED }] });
  // 14 — driven to +16.5 dB; then the music folds into itself (repeats, faster and faster) and stops dead
  const rep = [[2, 2.5], [2.5, 3], [3, 3.25], [3.25, 3.5], [3.5, 3.625], [3.625, 3.75], [3.75, 3.8125], [3.8125, 3.875]];
  const repWords = ['FUZZ', 'GLITCH', 'RADIO', 'DRIVE', 'WTF?!', 'DSTR', '47', '8'];
  S.push({ src: [['take1b', 10, 0, 2], ...rep.map(([a, b]) => ['take1b', 10, a, b, 2])], gain: -8, shake: 10, tremor: 3, pulse: { amt: 0.05 },
    shot: u => u < 2,
    cam: [{ b: 0, t: { box: GK(1, 0), zmax: 2.4, at: [960, 620] } }, { b: 1, t: { box: DSCR, pad: 1.02 }, ease: 'cut' }],
    tags: [{ b: 0, d: 1, text: 'DRIV +16.5dB', box: GK(1, 0), side: 'above', cls: 'red' }],
    gfx: [{ fn: 'grid', b: 2, d: 1.875, bg: INK, rate: 16, shake: 14, thr: 0.84 }],
    words: rep.map(([a, b], i) => ({ b: a, d: b - a, text: repWords[i], w: 1300, hmax: 560, out: 'cut', ghost: 10, anim: 'punch', color: i % 2 ? INK : SOFT, band: i % 2 ? YEL : RED, bpad: 0.1 })),
    glitch: flick([0, 0.75, 1, 1.75, ...rep.map(r => r[0])], { n: 10, amp: 200 }), invert: invAt(rep.map(r => r[0])), rgb: rgbAt([0, 1, 1.75, 2, 2.5, 3], 16, 0.09),
    flash: [{ b: 1, d: 0.06 }], hold: [{ b: 3.875, color: '#000' }] });

  // ---------------------------------------------------------------- III. beautiful (clean: no glitch from here)
  // 15 — a voice: CHOIR, one singer (SING 1.0), following HALO's chords (Dm, C), from silence
  S.push({ len: 2, src: [['take3', 0, 0, 8]], gain: -4, bg: SOFT, mblur: false,
    cam: [{ b: 0, t: { box: SCREEN, pad: 1.16 } }, { b: 2, t: { box: SCREEN, pad: 1.02 }, d: 6, ease: 'smooth' }],
    blur: u => u < 3.6 ? 18 : Math.max(0, 18 * (1 - (u - 3.6) / 2.4)),
    gfx: [{ fn: 'calm', b: 0.25, d: 5, m: 36, color: ORG, bg: SOFT, bgA: 1, fin: 1.6, fout: 1.6, blur: 22, size: 360, y: 440 }],
    words: [{ b: 0.9, d: 4.4, text: 'A VOICE.', anim: 'calm', out: 'calm', fout: 1.0, fin: 1.2, w: 1000, hmax: 240, y: 840, color: INK, track: [0.3, 0.14] }],
    tags: [{ b: 6, d: 2, text: 'SING 1.0', box: KN(2, 1), side: 'above', cls: 'ink' }],
    fade: [{ b: 0, d: 1.0, dir: 'in', color: '#000' }] });
  // 16 — a choir: SING to 4.0 (four singers), then the VOICE side: PART to TRIAD (harmonised in three)
  S.push({ len: 2, src: [['take3', 3, 0, 8]], gain: -4, axf: 0.08, bg: SOFT, mblur: false,
    cam: [{ b: 0, t: { box: MACH, pad: 1.02 } }, { b: 4.5, t: { box: KN(0, 1), zmax: 2.0, at: [900, 560] }, d: 2.4, ease: 'smooth' }],
    tags: [{ b: 0, d: 2.2, text: 'SING 4.0', box: KN(2, 1), side: 'above', cls: 'ink' }, { b: 4.6, d: 2.8, text: 'PART', box: KN(0, 1), side: 'above', cls: 'ink' }, { b: 7.4, d: 0.6, text: 'PART · TRIAD', box: KN(0, 1), side: 'above', cls: 'ink' }],
    words: [{ b: 1.2, d: 3.4, text: 'A CHOIR.', anim: 'calm', out: 'calm', fout: 0.8, fin: 0.9, w: 1000, hmax: 240, y: 880, color: SOFT, track: [0.3, 0.14], band: INK, bpad: 0.22 }] });
  // 17 — ducking: an 808 on T1; the VERB track that carries HALO under it (TONE, AMP: DUCK to 127): its spectrum pumps
  S.push({ len: 2, src: [['take3', 8, 0, 8]], gain: -4, axf: 0.08, bg: SOFT, mblur: false,
    cam: [{ b: 0, t: { box: DUCK, zmax: 2.2, at: [960, 600] } }, { b: 3.3, t: { box: TONEPG, pad: 1.02 }, d: 1.8, ease: 'smooth' }],
    dim: pump(3.3, 8, 0.22),
    tags: [{ b: 0, d: 3.2, text: 'DUCK', box: DUCK, side: 'above', cls: 'ink' }, { b: 3.2, d: 1.4, text: 'DUCK 127', box: DUCK, side: 'above', cls: 'ink' }],
    words: [{ b: 4.4, d: 3.6, text: 'DUCKING.', anim: 'calm', out: 'calm', fout: 0.7, fin: 0.7, w: 1000, hmax: 230, y: 330, color: SOFT, track: [0.3, 0.14], band: INK, bpad: 0.22 }] });
  // 18 — the VERB's lines set moving: MORE side, DPTH up to 76 % (SPED 1.3 Hz)
  S.push({ src: [['take3', 12, 0, 4]], gain: -4, axf: 0.08, bg: SOFT, mblur: false,
    cam: [{ b: 0, t: { box: KN(3, 0), zmax: 2.2, at: [1000, 600] } }, { b: 2.6, t: { box: MACH, pad: 1.02 }, d: 1.4, ease: 'smooth' }],
    dim: pump(0, 4, 0.14),
    tags: [{ b: 0, d: 2.5, text: 'DPTH', box: KN(3, 0), side: 'above', cls: 'ink' }, { b: 2.5, d: 1.5, text: 'DPTH 76%', box: KN(3, 0), side: 'above', cls: 'ink' }],
    words: [{ b: 0.6, d: 3.4, text: 'MODULATED VERB.', anim: 'calm', out: 'calm', fout: 0.6, fin: 0.6, w: 1400, hmax: 200, y: 880, color: SOFT, track: [0.26, 0.12], band: INK, bpad: 0.22 }] });
  // 19 — the choir alone (the 808 out again), back on its screen; the name
  S.push({ len: 3, src: [['take3', 14, 0, 12]], gain: -4, axf: 0.08, fadeOut: [8, 12], bg: SOFT, mblur: false,
    cam: [{ b: 0, t: { box: SCREEN, pad: 1.04 } }, { b: 0, t: { box: SCREEN, pad: 0.96 }, d: 4, ease: 'smooth' }],
    blur: u => u < 2.6 ? 0 : Math.min(24, (u - 2.6) * 10),
    wash: u => u < 3 ? 0 : Math.min(1, (u - 3) / 2),
    gfx: [{ fn: 'wordmark', b: 4.4, d: 7.6, bg: SOFT, color: INK, y: 460, lineAt: 1.0 }],
    fade: [{ b: 10.6, d: 1.4, color: '#000' }] });

  root.TL = { bpm: 135, clips: {
    take1: { V0: 0.9420, A0: 0.9411 },         // V0: bar 0 on the take's picture clock (the step playhead), A0: on its sound (matched to the offline render)
    takehex: { V0: 0.9385, A0: 0.9386 },
    take1b: { V0: 0.9321, A0: 0.8628 },        // (A0 from its kicks: the random glitch makes every take different)
    take3: { V0: 1.0267, A0: 1.028 },          // (A0 from its envelope against the offline render)
    picker: { V0: 1.616, A0: 1.616 },          // (the sweep's start; its sound is never used)
  }, scenes: S };
  if (typeof module !== 'undefined') module.exports = root.TL;
})();
