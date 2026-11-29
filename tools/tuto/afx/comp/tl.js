// the AFX teaser, scene by scene (160 BPM: a bar is 4 beats, 1.5 s; a scene lasts len bars, 1 if none).
// src [[take, bar, from beat, to beat, its beat (= from if none), flags ('a' sound only, 'v' picture only)]]: always at
// the same place in the bar, so every cut keeps the groove. Camera keys {b, t, d, ease}; words {b, d, text, ...};
// tags {b, d, text, box}. Three acts: intricate (the drill groove, the machines one by one, the HEX toms), violent
// (FUZZ, GLITCH, WTF?!, RADIO, DSTR, DRIVE), then beautiful and clean, never glitched (CHOIR, an 808 it ducks under,
// the VERB's lines set moving, the name).
(function () {
  const root = typeof window !== 'undefined' ? window : globalThis;
  const RED = '#E9472B', ORG = '#F28A1E', YEL = '#E2B414', GRN = '#3FAE6A', SOFT = '#f2f2ee', INK = '#121312', PAPER = '#dadcdb';
  // the page, in the takes' pixels (2560 x 2116: laid out at 1280 x 1058, drawn 2x)
  const SCREEN = [304, 390, 1008, 450], NAME = [326, 410, 648, 120], WAVE = [335, 570, 950, 100], MACH = [280, 310, 2000, 554];
  const KNOBS = [1380, 380, 860, 460], KX = [1462, 1692, 1920, 2148], KY = [470, 704];
  const KN = (c, r) => [KX[c] - 105, KY[r] - 100, 210, 220];
  const PADS = [300, 970, 1960, 130], PAD = i => [302 + 246 * i, 971, 234, 120];
  const STEPX = [302, 423, 544, 664, 797, 918, 1039, 1159, 1292, 1413, 1534, 1654, 1787, 1908, 2029, 2149];
  const STEP = i => [STEPX[i], 1521, 109, 114], STEPS = [300, 1500, 1960, 150];
  const WTF = [2084, 1868, 176, 84], UPPER = [280, 300, 2000, 870];
  const MSCR = [302, 448, 1528, 328], GX = [488, 872, 1258, 1642], GY = [874, 1098];
  const GK = (c, r) => [GX[c] - 100, GY[r] - 90, 200, 210], GROW = [388, 780, 1360, 230], MON = [1684, 472, 120, 46];
  const CRPT = [386, 534, 236, 38], DSTR = [552, 534, 70, 38], DSCR = [302, 448, 1528, 280], METERS = [302, 744, 1528, 34];
  const PICK = [294, 320, 1972, 1200], PROW = r => [470, 330 + 170 * r, 1790, 170];
  // the TONE page (take 3): the track's screen (its spectrum), the AMP row, DUCK in its frame (UNDER T1)
  const TSCR = [302, 416, 1956, 500], AMPROW = [282, 988, 1996, 298], DUCK = [1534, 1076, 232, 188], TONEPG = [282, 400, 1996, 900];
  // the kick's pumping drawn on the picture: it darkens on each 808 (beats 0 and 2) and comes back, like the sound
  const pump = (from, to, amt = 0.2) => u => u < from || u > to ? 0 : amt * Math.exp(-((u % 2) * 0.375) / 0.2);
  const S = [];
  const kicks = [0, 1.75, 2.5, 3.25];
  const every16 = (b0, b1, f) => { const o = []; for (let k = Math.ceil(b0 * 4); k < b1 * 4; k++) { const r = f(k / 4, k); if (r) o.push(r); } return o; };
  const h = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  // ---------------------------------------------------------------- I. intricate
  // 0 — the machines, one on each kick: BD·VA, SD·VA, HEX·TM, SY·RAW
  S.push({ src: [['take1', 0, 0, 4]], gain: 2, shot: false, bg: INK,
    gfx: [{ fn: 'strobe', seq: [[0, 0, INK, SOFT], [1.75, 2, RED, SOFT], [2.5, 25, YEL, INK], [3.25, 9, SOFT, INK]] }],
    glitch: [{ b: 1.55, d: 0.2, n: 12, amp: 180 }, { b: 2.3, d: 0.2, n: 10, amp: 140 }, { b: 3.05, d: 0.2, n: 14, amp: 220, tint: true }, { b: 3.85, d: 0.15, n: 16, amp: 260 }],
    flash: [{ b: 0, d: 0.12 }] });
  // 1 — eight tracks: the whole page, its pads, SD·VA's screen, its knobs
  S.push({ src: [['take1', 2, 0, 4]], gain: 2, pulse: { amt: 0.035 }, shake: 4,
    cam: [{ b: 0, t: 'full' }, { b: 1.75, t: { box: PADS, pad: 1.06 }, ease: 'cut' }, { b: 2.5, t: { box: SCREEN, pad: 1.08 }, ease: 'cut' }, { b: 3.25, t: { box: KNOBS, pad: 1.08 }, ease: 'cut' }],
    dim: u => u < 1.75 ? 0.58 : 0,
    words: [{ b: 0, d: 1.75, text: '8 TRACKS.', w: 1500, hmax: 430, out: 'cut', ghost: 7 }],
    tags: [{ b: 1.75, d: 0.75, text: '8 PADS', box: PADS, side: 'above', cls: 'red' }, { b: 2.5, d: 0.75, text: 'SD·VA', box: NAME, side: 'below', cls: 'red', ring: false }],
    glitch: [{ b: 1.68, d: 0.08, n: 8, amp: 120 }, { b: 2.43, d: 0.08, n: 8, amp: 120 }, { b: 3.18, d: 0.08, n: 8, amp: 120 }] });
  // 2 — ratchets: the snare's page 2, its rolls (3, 6, 8 hits) as they play
  S.push({ src: [['take1', 3, 0, 4]], gain: 2, pulse: { amt: 0.03, beats: [0, 1.75, 2.5, 3, 3.25, 3.5, 3.75] }, shake: u => u >= 3 ? 9 : 3,
    cam: [{ b: 0, t: { box: STEPS, pad: 1.03 } }, { b: 2.5, t: { box: [STEPX[10] - 30, 1440, 960, 220], pad: 1.05, at: [960, 640] }, d: 0.35 }],
    dim: u => u < 2.4 ? 0.35 : 0,
    words: [{ b: 0, d: 2.4, text: 'RATCHETS.', w: 1400, y: 380, hmax: 400, out: 'cut', echo: [1] }],
    gfx: [{ fn: 'ratchet', list: [{ b: 3.0, n: 3, box: STEP(12) }, { b: 3.5, n: 6, box: STEP(14), d: 0.25 }, { b: 3.75, n: 8, box: STEP(15), d: 0.25 }] }],
    tags: [{ b: 3.0, d: 1, text: '×3', box: STEP(12), side: 'below', cls: 'red' }, { b: 3.5, d: 0.5, text: '×6', box: STEP(14), side: 'below', cls: 'red' }, { b: 3.75, d: 0.25, text: '×8', box: STEP(15), side: 'below', cls: 'red' }],
    glitch: [{ b: 3.85, d: 0.15, n: 14, amp: 220 }] });
  // 3 — forty-seven machines: the picker, the pointer running over it
  S.push({ src: [['picker', 0, 0, 4, 0, 'v'], ['take1', 4, 0, 4, 0, 'a']], gain: 2, pulse: { amt: 0.03 }, shake: 4,
    cam: [{ b: 0, t: { box: PICK, pad: 1.02 } }, { b: 1.75, t: { box: PROW(3), pad: 1.02 }, ease: 'cut' }, { b: 2.5, t: { box: PROW(6), pad: 1.02 }, ease: 'cut' }, { b: 3.25, t: { box: PROW(4), pad: 1.02 }, ease: 'cut' }],
    dim: u => u < 1.75 ? 0.5 : 0.3,
    words: [{ b: 0, d: 1.75, text: '47 MACHINES.', w: 1650, hmax: 380, out: 'cut', ghost: 6 }, { b: 1.75, d: 2.25, text: '47 MACHINES.', w: 900, y: 150, hmax: 140, anim: 'punch', out: 'cut', band: INK, bpad: 0.25 }],
    glitch: [{ b: 1.68, d: 0.08, n: 8, amp: 140 }, { b: 2.43, d: 0.08, n: 8, amp: 140 }, { b: 3.18, d: 0.08, n: 8, amp: 140 }] });
  // 4 — acid: SY·RAW's logo, then its screen
  S.push({ src: [['take1', 5, 0, 3.2], ['take1', 5, 3.2, 4, 3.15, 'vf'], ['take1', 5, 3.2, 4, 3.2, 'a']], gain: 2, shot: u => u >= 0.85, bg: RED, pulse: { amt: 0.04 }, shake: 5, push: 0.06,
    cam: [{ b: 0.85, t: { box: SCREEN, pad: 1.05 } }],
    gfx: [{ fn: 'slam', b: 0, d: 0.85, m: 9, bg: RED, color: SOFT }],
    dim: u => u >= 0.85 ? 0.5 : 0,
    words: [{ b: 0.85, d: 3.15, text: 'ACID.', w: 1000, hmax: 600, out: 'cut', ghost: 10, echo: [-1, 1] }],
    glitch: [{ b: 0.75, d: 0.1, n: 12, amp: 200 }, { b: 3.85, d: 0.15, n: 12, amp: 200, tint: true }], rgb: u => u >= 0.85 && (u * 4) % 1 < 0.25 ? 8 : 0 });
  // 5 — HEX toms: HEX·TM's logo; its screen; its steps (on this bar: 3, 4, 7 ×2, 10, 15 ×3), falling in pitch
  S.push({ src: [['take1', 6, 0, 4]], gain: 2, shot: u => u >= 0.75, bg: ORG, pulse: { amt: 0.04, beats: [0, 0.5, 0.75, 1.5, 1.75, 2.25, 2.5, 3.25, 3.5] }, shake: 5,
    cam: [{ b: 0.75, t: { box: SCREEN, pad: 1.05 } }, { b: 2.5, t: { box: STEPS, pad: 1.03 }, ease: 'cut' }],
    gfx: [{ fn: 'slam', b: 0, d: 0.75, m: 25, bg: ORG, color: INK }, { fn: 'ratchet', list: [{ b: 3.5, n: 3, box: STEP(14), d: 0.3 }] }],
    dim: u => u >= 0.75 && u < 2.5 ? 0.5 : 0,
    words: [{ b: 0.75, d: 1.75, text: 'HEX TOMS.', w: 1400, hmax: 420, out: 'cut', ghost: 9 }],
    tags: [{ b: 2.5, d: 1, text: 'HEX·TM', box: STEP(9), side: 'above', cls: 'red', ring: false }, { b: 3.5, d: 0.5, text: '×3', box: STEP(14), side: 'below', cls: 'red' }],
    glitch: [{ b: 0.65, d: 0.1, n: 12, amp: 200 }, { b: 2.43, d: 0.08, n: 10, amp: 160 }, { b: 3.85, d: 0.15, n: 12, amp: 220, tint: true }] });
  // 5 — FX tracks: FUZZ's logo; its screen (FUZZ ← T4: it takes the acid); its MIX going up (seen from the next bar:
  // the knob moves from 8.7)
  S.push({ src: [['take1', 8, 0, 2.5], ['take1', 9, 2.5, 4, 0.6, 'v'], ['take1', 8, 2.5, 4, 2.5, 'a']], gain: 1, shot: u => u >= 1, bg: YEL, pulse: { amt: 0.035 }, shake: 5,
    cam: [{ b: 1, t: { box: SCREEN, pad: 1.05 } }, { b: 2.5, t: { box: KN(2, 1), zmax: 2.3, at: [960, 600] }, ease: 'cut' }],
    gfx: [{ fn: 'slam', b: 0, d: 1, m: 39, bg: YEL, color: INK }],
    dim: u => u >= 1 && u < 2.5 ? 0.55 : 0,
    words: [{ b: 1, d: 1.5, text: 'FX TRACKS.', w: 1500, hmax: 380, out: 'cut', ghost: 8 }],
    tags: [{ b: 2.5, d: 1.5, text: 'MIX', box: KN(2, 1), side: 'above', cls: 'red' }],
    glitch: [{ b: 0.9, d: 0.1, n: 12, amp: 200 }, { b: 2.43, d: 0.08, n: 10, amp: 160 }] });
  // 6 — FUZZ: DRIV going up; then the word
  S.push({ src: [['take1', 10, 0, 4]], gain: 0, shot: u => u < 2.75, bg: RED, pulse: { amt: 0.04 }, shake: u => u < 2.75 ? 6 : 14, tremor: u => u >= 2.75 ? 5 : 0,
    cam: [{ b: 0, t: { box: KN(2, 0), zmax: 2.3, at: [960, 600] } }, { b: 1.75, t: { box: KNOBS, pad: 1.1 }, ease: 'cut' }, { b: 2, t: { box: KN(2, 0), zmax: 2.3, at: [960, 600] }, ease: 'cut' }],
    gfx: [{ fn: 'fill', b: 2.75, d: 1.25, color: RED }],
    tags: [{ b: 0, d: 1.75, text: 'DRIV', box: KN(2, 0), side: 'above', cls: 'red' }, { b: 2, d: 0.75, text: 'DRIV', box: KN(2, 0), side: 'above', cls: 'red' }],
    words: [{ b: 2.75, d: 1.25, text: 'FUZZ.', w: 1300, hmax: 640, out: 'cut', ghost: 16, jitter: 14 }],
    rgb: u => u >= 2.75 ? 14 : 0, glitch: [{ b: 1.68, d: 0.08, n: 8, amp: 160 }, { b: 3.5, d: 0.12, n: 16, amp: 300, tint: true }, { b: 3.85, d: 0.15, n: 18, amp: 320 }] });

  // ---------------------------------------------------------------- II. violent
  // 7 — the master GLITCH switched on
  S.push({ src: [['take1', 12, 0, 4]], gain: 0, pulse: { amt: 0.04 }, shake: u => u >= 2.4 ? 10 : 4, tremor: u => u >= 2.4 ? 3 : 0,
    cam: [{ b: 0, t: { box: [1150, 440, 950, 340], pad: 1.05, zmax: 2.2 } }, { b: 2.4, t: { box: MSCR, pad: 1.06 }, ease: 'cut' }],
    tags: [{ b: 0.6, d: 1.8, text: 'GLITCH', box: MON, side: 'below', cls: 'red' }],
    dim: u => u >= 2.4 ? 0.45 : 0, flash: [{ b: 2.4, d: 0.14 }],
    words: [{ b: 2.4, d: 1.6, text: 'GLITCH.', w: 1400, hmax: 420, out: 'cut', ghost: u => 6 + 12 * h(Math.floor(u * 4)), jump: 60, band: INK, bpad: 0.12 }],
    glitch: every16(2.4, 4, (b, k) => h(k * 1.7) > 0.3 ? { b, d: 0.12, n: 6 + Math.floor(h(k) * 10), amp: 120 + 200 * h(k * 3), tint: h(k * 5) > 0.6 } : null),
    rgb: u => u >= 2.4 && (u * 4) % 1 < 0.3 ? 14 : 0 });
  // 8 — RPT up to 60 %, BRK
  S.push({ src: [['take1', 13, 0, 4]], gain: 0, pulse: { amt: 0.045 }, shake: 10, tremor: 3,
    cam: [{ b: 0, t: { box: GK(1, 0), zmax: 2.4, at: [960, 600] } }, { b: 1.75, t: { box: MSCR, pad: 1.05 }, ease: 'cut' }, { b: 2.5, t: { box: GK(1, 0), zmax: 2.4, at: [960, 600] }, ease: 'cut' }, { b: 3.3, t: { box: GROW, pad: 1.05 }, ease: 'cut' }],
    tags: [{ b: 0, d: 1.75, text: 'RPT', box: GK(1, 0), side: 'above', cls: 'red' }, { b: 3.1, d: 0.15, text: 'RPT 60%', box: GK(1, 0), side: 'above', cls: 'red' }, { b: 3.3, d: 0.7, text: 'BRK', box: GK(3, 0), side: 'above', cls: 'red' }],
    tear: [{ b: 1.5, d: 0.25, n: 8, amp: 300 }, { b: 2.25, d: 0.2, n: 10, amp: 340 }, { b: 3.75, d: 0.25, n: 12, amp: 380 }],
    glitch: every16(0, 4, (b, k) => h(k * 2.3) > 0.55 ? { b, d: 0.1, n: 8, amp: 160, tint: h(k) > 0.7 } : null),
    invert: u => u >= 3.5 && u < 3.62, rgb: u => (u * 4) % 1 < 0.2 ? 12 : 0 });
  // 9 — BEND at 50 %; CRPT up to 35 %
  S.push({ src: [['take1', 16, 0, 2], ['take1', 17, 2, 3.45], ['take1', 17, 3.45, 4, 3.4, 'vf'], ['take1', 17, 3.45, 4, 3.45, 'a']], gain: 0, pulse: { amt: 0.05 }, shake: 12, tremor: 4,
    cam: [{ b: 0, t: { box: GK(2, 0), zmax: 2.4, at: [960, 600] } }, { b: 1, t: { box: GK(2, 0), zmax: 2.0, at: [960, 600] }, d: 0.9, ease: 'smooth' }, { b: 2, t: { box: GK(0, 1), zmax: 2.4, at: [960, 600] }, ease: 'cut' }, { b: 3.25, t: { box: MSCR, pad: 1.05 }, ease: 'cut' }],
    tags: [{ b: 0.85, d: 1.15, text: 'BEND 50%', box: GK(2, 0), side: 'above', cls: 'red' }, { b: 2, d: 1.25, text: 'CRPT 35%', box: GK(0, 1), side: 'above', cls: 'red' }],
    invert: u => (u >= 1.75 && u < 1.85) || (u >= 3.25 && u < 3.35), tear: [{ b: 3.5, d: 0.5, n: 14, amp: 420 }],
    glitch: every16(0, 4, (b, k) => h(k * 3.1) > 0.5 ? { b, d: 0.1, n: 10, amp: 200, tint: true } : null), rgb: u => (u * 4) % 1 < 0.3 ? 16 : 0 });
  // 10 — WTF?! (the random glitch) turned up to 87 % (the picture of the drag a beat ahead of its sound: 18.3 .. 19.3)
  S.push({ src: [['take1', 18, 0, 4, 1.2, 'v'], ['take1', 18, 0, 2, 0, 'a'], ['take1', 19, 2, 4, 2, 'a']], gain: 0, pulse: { amt: 0.05 }, shake: 12, tremor: 4,
    cam: [{ b: 0, t: { box: WTF, zmax: 2.5, at: [960, 700] } }, { b: 2, t: { box: WTF, zmax: 2.2, at: [960, 640] }, ease: 'cut' }],
    dim: u => u < 2 ? 0.25 : 0,
    words: [{ b: 0, d: 2, text: 'WTF?!', w: 1000, hmax: 480, y: 360, out: 'cut', ghost: 12, jump: 50, band: RED, bpad: 0.12 }],
    tags: [{ b: 2, d: 1.35, text: 'WTF?!', box: WTF, side: 'above', cls: 'red' }, { b: 3.35, d: 0.65, text: 'WTF?! 87%', box: WTF, side: 'above', cls: 'red' }],
    glitch: every16(0, 4, (b, k) => h(k * 4.7) > 0.4 ? { b, d: 0.12, n: 12, amp: 260, tint: h(k * 2) > 0.5 } : null),
    tear: [{ b: 1.75, d: 0.25, n: 12, amp: 400 }, { b: 3.5, d: 0.5, n: 16, amp: 500 }], invert: u => u >= 3.75 && u < 3.87, rgb: u => (u * 4) % 1 < 0.35 ? 18 : 0 });
  // 11 — RADIO: its logo; its screen, ON AIR (IMPAKT FM), unmuted on the bar
  S.push({ src: [['take1b', 2, 0, 4]], gain: 0, shot: u => u >= 0.75, bg: RED, pulse: { amt: 0.04 }, shake: 8, tremor: 2,
    cam: [{ b: 0.75, t: { box: SCREEN, pad: 1.05 } }, { b: 2.5, t: { box: WAVE, pad: 1.1, zmax: 2.2 }, ease: 'cut' }],
    gfx: [{ fn: 'slam', b: 0, d: 0.75, m: 46, bg: RED, color: SOFT }],
    dim: u => u >= 0.75 && u < 2.5 ? 0.5 : 0,
    words: [{ b: 0.75, d: 1.75, text: 'RADIO.', w: 1200, hmax: 520, out: 'cut', ghost: 10 }],
    tags: [{ b: 2.5, d: 1.5, text: 'ON AIR', box: [1198, 532, 92, 36], side: 'above', cls: 'red' }, { b: 2.75, d: 1.25, text: 'IMPAKT FM', box: [326, 532, 170, 36], side: 'above', cls: 'red' }],
    glitch: [{ b: 0.65, d: 0.1, n: 14, amp: 220 }, ...every16(2.5, 4, (b, k) => h(k * 5.3) > 0.5 ? { b, d: 0.08, n: 6, amp: 140 } : null)] });
  // 12 — the radio chopped (TUNED STUTTER): a cut on each of its trigs
  S.push({ src: [['take1b', 3, 0, 4]], gain: -2, shake: 10, tremor: 3, kicks: [0, 1.5, 2, 2.75, 3.5], pulse: { amt: 0.06 },
    cam: [{ b: 0, t: { box: SCREEN, pad: 1.03 } }, { b: 1.5, t: { box: WAVE, pad: 1.05, zmax: 2.6 }, ease: 'cut' }, { b: 2, t: { box: PADS, pad: 1.04 }, ease: 'cut' }, { b: 2.75, t: { box: NAME, pad: 1.2, zmax: 2.6 }, ease: 'cut' }, { b: 3.5, t: 'full' , ease: 'cut' }],
    tags: [{ b: 0, d: 1.5, text: 'TUNED STUTTER', box: [410, 760, 280, 50], side: 'above', cls: 'red', ring: false }, { b: 2, d: 0.75, text: 'T7 · RADIO', box: PAD(6), side: 'above', cls: 'red' }],
    flash: [{ b: 1.5, d: 0.08 }, { b: 2, d: 0.08, color: RED }, { b: 2.75, d: 0.08 }, { b: 3.5, d: 0.1, color: RED }],
    glitch: every16(0, 4, (b, k) => h(k * 6.1) > 0.45 ? { b, d: 0.1, n: 10, amp: 220, tint: true } : null), rgb: u => (u * 4) % 1 < 0.3 ? 14 : 0 });
  // 13 — DESTROY: the GLITCH's CRPT on DSTR — the wall comes in
  S.push({ src: [['take1b', 6, 0, 4]], gain: -4, shake: u => u >= 0.68 ? 16 : 4, tremor: u => u >= 0.68 ? 7 : 0, pulse: { amt: 0.05 },
    cam: [{ b: 0, t: { box: CRPT, zmax: 2.6, at: [960, 560] } }, { b: 0.68, t: { box: MSCR, pad: 1.04 }, ease: 'cut' }, { b: 3.25, t: { box: GROW, pad: 1.03 }, ease: 'cut' }],
    tags: [{ b: 0, d: 0.68, text: 'DSTR', box: DSTR, side: 'below', cls: 'red' }],
    flash: [{ b: 0.68, d: 0.16 }], dim: u => u >= 0.68 ? 0.35 : 0,
    words: [{ b: 0.68, d: 3.32, text: 'DESTROY.', w: 1450, hmax: 420, out: 'cut', ghost: u => 10 + 20 * h(Math.floor(u * 8)), jump: 80, band: RED, bpad: 0.12 }],
    glitch: every16(0.68, 4, (b, k) => ({ b, d: 0.2, n: 8 + Math.floor(h(k) * 14), amp: 200 + 300 * h(k * 7), tint: true })),
    tear: every16(1, 4, (b, k) => h(k * 9.1) > 0.5 ? { b, d: 0.2, n: 10, amp: 500 } : null),
    invert: u => u >= 0.68 && (Math.floor(u * 8) % 3 === 0), rgb: u => u >= 0.68 ? 22 : 0 });
  // 14 — DRIVE: the master DRV's model to TRANSIST.
  S.push({ src: [['take1b', 8, 0, 4]], gain: -5, shake: 14, tremor: 6, pulse: { amt: 0.05 },
    cam: [{ b: 0, t: { box: DSCR, pad: 1.04 } }, { b: 2.5, t: { box: GK(0, 0), zmax: 2.4, at: [960, 620] }, ease: 'cut' }],
    dim: u => u < 2.5 ? 0.4 : 0,
    words: [{ b: 0, d: 2.5, text: 'DRIVE.', w: 1100, hmax: 520, out: 'cut', ghost: 16, jump: 60, band: YEL, color: INK, bpad: 0.12 }],
    tags: [{ b: 2.75, d: 1.25, text: 'MODL · TRANSIST.', box: GK(0, 0), side: 'above', cls: 'red' }],
    glitch: every16(0, 4, (b, k) => h(k * 7.7) > 0.3 ? { b, d: 0.15, n: 12, amp: 300, tint: true } : null),
    tear: [{ b: 1.75, d: 0.25, n: 14, amp: 500 }, { b: 3.5, d: 0.5, n: 14, amp: 500 }], invert: u => (u * 4) % 2 >= 1.75, rgb: 20 });
  // 15 — everything at once: a cut on every beat, the machines flashing between
  S.push({ src: [['take1b', 9, 0, 4]], gain: -5, shake: 16, tremor: 7, pulse: { amt: 0.06 },
    shot: u => !((u >= 0.5 && u < 0.75) || (u >= 1.5 && u < 1.75) || (u >= 2.25 && u < 2.5) || (u >= 3.5 && u < 3.75)),
    cam: [{ b: 0, t: { box: DSCR, pad: 1.02 } }, { b: 1, t: { box: GK(1, 0), zmax: 2.4, at: [960, 620] }, ease: 'cut' }, { b: 2, t: { box: METERS, pad: 1.02 }, ease: 'cut' }, { b: 2.5, t: { box: GROW, pad: 1.03 }, ease: 'cut' }, { b: 3, t: { box: DSCR, pad: 1.0, zmax: 1.6 }, ease: 'cut' }],
    gfx: [{ fn: 'slam', b: 0.5, d: 0.25, m: 39, bg: YEL, color: INK }, { fn: 'slam', b: 1.5, d: 0.25, m: 46, bg: RED, color: SOFT }, { fn: 'slam', b: 2.25, d: 0.25, m: 32, bg: SOFT, color: INK }, { fn: 'slam', b: 3.5, d: 0.25, m: 30, bg: INK, color: SOFT }],
    tags: [{ b: 1, d: 0.5, text: 'DRIV', box: GK(1, 0), side: 'above', cls: 'red' }],
    glitch: every16(0, 4, (b, k) => ({ b, d: 0.15, n: 10 + Math.floor(h(k) * 10), amp: 300 + 200 * h(k * 3), tint: true })),
    tear: every16(0, 4, (b, k) => h(k * 3.3) > 0.5 ? { b, d: 0.2, n: 12, amp: 600 } : null),
    invert: u => Math.floor(u * 4) % 3 === 2 && !((u >= 0.5 && u < 0.75) || (u >= 1.5 && u < 1.75) || (u >= 2.25 && u < 2.5) || (u >= 3.5 && u < 3.75)), rgb: 24 });
  // 16 — the peak, then the music folds into itself (repeats, faster and faster) and stops dead
  const rep = [[2, 2.5], [2.5, 3], [3, 3.25], [3.25, 3.5], [3.5, 3.625], [3.625, 3.75], [3.75, 3.8125], [3.8125, 3.875]];
  const repWords = ['FUZZ', 'GLITCH', 'RADIO', 'DRIVE', 'WTF?!', 'DSTR', '47', '8'];
  S.push({ src: [['take1b', 10, 0, 2], ...rep.map(([a, b]) => ['take1b', 10, a, b, 2])], gain: -5, shake: 18, tremor: 8, pulse: { amt: 0.06 },
    shot: u => u < 2,
    cam: [{ b: 0, t: { box: GK(1, 0), zmax: 2.4, at: [960, 620] } }, { b: 1, t: { box: DSCR, pad: 1.02 }, ease: 'cut' }],
    tags: [{ b: 0.2, d: 1.8, text: 'DRIV +16.5dB', box: GK(1, 0), side: 'above', cls: 'red' }],
    gfx: [{ fn: 'grid', b: 2, d: 1.875, bg: INK, rate: 16, shake: 26, thr: 0.8 }],
    words: rep.map(([a, b], i) => ({ b: a, d: b - a, text: repWords[i], w: 1300, hmax: 560, out: 'cut', ghost: 18, anim: 'punch', color: i % 2 ? INK : SOFT, band: i % 2 ? YEL : RED, bpad: 0.1 })),
    glitch: every16(0, 3.875, (b, k) => ({ b, d: 0.2, n: 14, amp: 400, tint: true })), invert: u => u >= 2 && rep.some(([a]) => u >= a && u < a + 0.06),
    rgb: u => u < 3.875 ? 26 : 0, hold: [{ b: 3.875, color: '#000' }] });

  // ---------------------------------------------------------------- III. beautiful (clean: no glitch from here)
  // 17 — CHOIR alone, from silence: its logo coming into focus, its sung triad (POP VOICES: Dm, C), then its screen
  S.push({ len: 2, src: [['take3', 0, 0, 8]], gain: 2, bg: SOFT, mblur: false,
    cam: [{ b: 0, t: { box: SCREEN, pad: 1.16 } }, { b: 2, t: { box: SCREEN, pad: 1.02 }, d: 6, ease: 'smooth' }],
    blur: u => u < 4 ? 18 : Math.max(0, 18 * (1 - (u - 4) / 2.5)),
    gfx: [{ fn: 'calm', b: 0.25, d: 5.4, m: 36, color: ORG, bg: SOFT, bgA: 1, fin: 1.8, fout: 1.8, blur: 22, size: 360, y: 440 }],
    words: [{ b: 1.0, d: 4.6, text: 'CHOIR.', anim: 'calm', out: 'calm', fout: 1.2, fin: 1.4, w: 900, hmax: 240, y: 840, color: INK, track: [0.34, 0.16] }],
    fade: [{ b: 0, d: 1.0, dir: 'in', color: '#000' }] });
  // 18 — the 808 comes in (T1, unmuted on the bar before)
  S.push({ src: [['take3', 2, 0, 4]], gain: 2, axf: 0.06, bg: SOFT, mblur: false,
    cam: [{ b: 0, t: { box: SCREEN, pad: 1.02 } }, { b: 0, t: { box: UPPER, pad: 1.02 }, d: 3.6, ease: 'smooth' }],
    tags: [{ b: 1.2, d: 2.8, text: 'T1 · 808', box: PAD(0), side: 'above', cls: 'ink' }] });
  // 19 — ducking: the VERB track, that carries the CHOIR, under T1: TONE, AMP, DUCK to the top (127); its spectrum pumps
  S.push({ len: 2, src: [['take3', 6, 0, 8]], gain: 2, axf: 0.06, bg: SOFT, mblur: false,
    cam: [{ b: 0, t: { box: TONEPG, pad: 1.02 } }, { b: 0.6, t: { box: DUCK, zmax: 2.2, at: [960, 600] }, d: 2.6, ease: 'smooth' }, { b: 3.9, t: { box: TONEPG, pad: 1.02 }, d: 1.8, ease: 'smooth' }],
    dim: pump(3.8, 8, 0.22),
    tags: [{ b: 0.4, d: 3.3, text: 'DUCK', box: DUCK, side: 'above', cls: 'ink' }, { b: 3.7, d: 0.9, text: 'DUCK 127', box: DUCK, side: 'above', cls: 'ink' }],
    words: [{ b: 4.4, d: 3.6, text: 'DUCKING.', anim: 'calm', out: 'calm', fout: 0.7, fin: 0.7, w: 1000, hmax: 230, y: 330, color: SOFT, track: [0.3, 0.14], band: INK, bpad: 0.22 }] });
  // 20 — the VERB's lines set moving: MORE side, DPTH up to 76 % (SPED 1.3 Hz)
  S.push({ len: 2, src: [['take3', 10, 0, 8]], gain: 2, axf: 0.06, bg: SOFT, mblur: false,
    cam: [{ b: 0, t: { box: MACH, pad: 1.02 } }, { b: 0.3, t: { box: KN(3, 0), zmax: 2.2, at: [1000, 600] }, d: 2.4, ease: 'smooth' }, { b: 4.6, t: { box: SCREEN, pad: 1.04 }, d: 3, ease: 'smooth' }],
    dim: pump(0, 8, 0.16),
    tags: [{ b: 0.4, d: 4, text: 'DPTH', box: KN(3, 0), side: 'above', cls: 'ink' }, { b: 4.4, d: 0.8, text: 'DPTH 76%', box: KN(3, 0), side: 'above', cls: 'ink' }],
    words: [{ b: 4.5, d: 3.5, text: 'MODULATED VERB.', anim: 'calm', out: 'calm', fout: 0.7, fin: 0.7, w: 1400, hmax: 200, y: 870, color: SOFT, track: [0.26, 0.12], band: INK, bpad: 0.22 }] });
  // 21 — back to the CHOIR; the name
  S.push({ len: 3, src: [['take3', 12, 0, 12]], gain: 2, axf: 0.06, fadeOut: [8, 12], bg: SOFT, mblur: false,
    cam: [{ b: 0, t: { box: SCREEN, pad: 1.04 } }, { b: 0, t: { box: SCREEN, pad: 0.96 }, d: 4, ease: 'smooth' }],
    dim: pump(0, 4, 0.14),
    blur: u => u < 2.6 ? 0 : Math.min(24, (u - 2.6) * 10),
    wash: u => u < 3 ? 0 : Math.min(1, (u - 3) / 2),
    gfx: [{ fn: 'wordmark', b: 4.6, d: 7.4, bg: SOFT, color: INK, y: 460, lineAt: 1.0 }],
    fade: [{ b: 10.6, d: 1.4, color: '#000' }] });

  root.TL = { bpm: 160, clips: {
    take1: { V0: 0.8236, A0: 0.9303 },         // V0: bar 0 on the take's picture clock (the step playhead), A0: on its sound (matched to the offline render)
    take1b: { V0: 0.9095, A0: 0.8672 },        // (A0 from its kicks: the random glitch makes every take different)
    take3: { V0: 0.8587, A0: 0.836 },          // (A0 from its envelope against the offline render)
    picker: { V0: 1.616, A0: 1.616 },          // (the sweep's start; its sound is never used)
  }, scenes: S };
  if (typeof module !== 'undefined') module.exports = root.TL;
})();
