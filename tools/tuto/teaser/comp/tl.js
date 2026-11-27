// the teaser, bar by bar (120 BPM: a bar is 4 beats, 2 s). Each scene shows (and plays) pieces of the capture's bars:
// src [[clip bar, from beat, to beat]], always at the same place in the bar, so every cut keeps the groove.
// Camera keys {b: beat, t: target, d: beats, ease}; words {b, d, text, style, x, y, w, hmax}; tags {b, d, text, box}.
(function () {
  const root = typeof window !== 'undefined' ? window : globalThis;
  const K = (c, r) => [1354 + 229 * c, 88 + 234 * r, 217, 218];          // the machine's knobs (column, row)
  const B = {
    full: { x: 1280, y: 720, z: 1 },
    screen: { box: [312, 97, 992, 434], pad: 1.12 },
    machine: { box: [300, 80, 1970, 480], pad: 1.04 },
    pads: { box: [302, 671, 1956, 120], pad: 1.05 },
    steps: { box: [302, 1221, 1956, 114], pad: 1.05 },
    lower: { box: [300, 640, 1960, 720], pad: 1.02 },
  };
  const WAVE = [332, 239, 952, 132], PAD = i => [302 + 246 * i, 671, 234, 120], STEPR = i => [[302, 423, 544, 664, 797, 918, 1039, 1159, 1292, 1413, 1534, 1654, 1787, 1908, 2029, 2149][i], 1237, 109, 114];
  const red = '#E9472B', yel = '#E2B414';
  const S = [];
  const MACH = { box: [300, 80, 1970, 480], pad: 1.04 }, KNOB = (c, r, at = [1350, 540]) => ({ box: K(c, r), zmax: 2.7, at });
  const STEP1 = { box: [290, 1100, 560, 290], zmax: 2.6, at: [700, 760] }, PADS14 = { box: [302, 640, 1000, 200], zmax: 2.2 };
  const SCR = (z = 1.5, y = 360) => ({ x: 808, y, z });
  // 0 — the opening: a take drawn in the dark, the name
  S.push({ src: [[23, 0, 4]], gain: 6, shot: false, bg: '#0b0b0a', gfx: ['intro'],
    words: [{ b: 1.0, d: 3, text: 'IMPAKT', style: 'small', y: 130, size: 46 }, { b: 2.0, d: 2, text: 'RAM', w: 1100, hmax: 640, y: 520, echo: [1, 2] }],
    glitch: [{ b: 3.72, d: 0.28, n: 14, amp: 160 }], rgb: u => u > 3.7 ? 14 : 0 });
  // 1 — the beat, a REC trig on the first step
  S.push({ src: [[2, 0, 4]], hud: true, pulse: 0.03, shake: 5,
    cam: [{ b: 0, t: B.full }, { b: 1.7, t: STEP1 }],
    flash: [{ b: 0, d: 0.16 }], dim: u => u > 2.6 ? 0.62 : 0,
    tags: [{ b: 2.3, d: 1.7, text: 'REC TRIG', box: STEPR(0), side: 'above', ring: true, cls: 'red' }],
    words: [{ b: 2.65, d: 1.35, text: 'UN TRIG', w: 1000, x: 1300, y: 330, out: 'cut' }] });
  // 2 — the take, drawn on the screen as it is recorded
  S.push({ src: [[3, 0, 4]], hud: 'rec', push: 0.07, cam: [{ b: 0, t: { x: 808, y: 430, z: 1.8 } }], lower: 0.75,
    words: [{ b: 0.12, d: 3.88, text: 'UNE PRISE.', w: 1500, y: 830, hmax: 330, out: 'cut' }] });
  // 3 — played back: sixteen slices, in another order
  S.push({ src: [[5, 0, 4]], gain: -2, hud: true, pulse: 0.02, cam: [{ b: 0, t: SCR(1.55, 400) }], dim: 0.72, gfx: ['slices'],
    words: [{ b: 0, d: 4, text: '16 TRANCHES', w: 1300, y: 220, hmax: 260, out: 'cut' }] });
  // 4 — the last of the beat taken away
  S.push({ src: [[8, 0, 4]], gain: -1, hud: true, pulse: 0.02, shake: u => u > 3.5 && u < 3.9 ? 14 : 3,
    cam: [{ b: 0, t: PADS14 }, { b: 3.75, t: B.full, d: 0.3 }],
    tags: [{ b: 1.35, d: 2.65, text: 'MUTE', box: PAD(1), side: 'below', ring: true, cls: 'amb' }, { b: 3.5, d: 0.5, text: 'MUTE', box: PAD(0), side: 'below', ring: true, cls: 'amb' }] });
  // 5 — the RAM alone
  S.push({ src: [[9, 0, 4]], gain: -1, hud: true, push: 0.05, cam: [{ b: 0, t: B.full }, { b: 2.75, t: KNOB(0, 0) }],
    dim: u => u < 2.6 ? 0.62 : 0,
    words: [{ b: 0.0, d: 2.6, text: 'RIEN QUE', style: 'small', y: 300, size: 64 }, { b: 0.25, d: 2.35, text: 'LA RAM', w: 1250, y: 560, hmax: 520, echo: [-1, 1] }] });
  // 6 — an octave down; then to MODE
  S.push({ src: [[10, 0, 4]], gain: -1, hud: true, cam: [{ b: 0, t: KNOB(0, 0) }, { b: 3.0, t: KNOB(0, 1) }],
    words: [{ b: 1.45, d: 1.55, text: '−12', w: 640, x: 520, y: 540, hmax: 600, color: red, out: 'cut' }],
    tags: [{ b: 3.6, d: 0.4, text: 'REV', box: K(0, 1), side: 'above', ring: true, cls: 'red' }] });
  // 7 — reversed; then to the converter
  S.push({ src: [[11, 0, 2], [12, 2, 4]], gain: 5, hud: true, cam: [{ b: 0, t: SCR(1.35) }, { b: 2, t: KNOB(2, 1), ease: 'cut' }],
    dim: u => u < 2 ? 0.6 : 0, gfx: [{ fn: 'arrows', b: 0, d: 2 }], flash: [{ b: 2, d: 0.1, color: red }],
    words: [{ b: 0.05, d: 1.95, text: "À L'ENVERS", w: 1500, y: 560, hmax: 380, anim: 'mirror', out: 'cut' }],
    tags: [{ b: 3.55, d: 0.45, text: 'LO-8', box: K(2, 1), side: 'above', ring: true, cls: 'red' }] });
  // 8 — eight bits
  S.push({ src: [[13, 0, 4]], gain: 6, hud: true, cam: [{ b: 0, t: { x: 1160, y: 330, z: 1.15 } }], pix: u => [26, 14, 34, 18][Math.floor(u) % 4], gfx: ['scan'], dim: 0.35,
    words: [{ b: 0, d: 4, text: '8 BITS', style: 'pix', w: 1400, y: 540, hmax: 420, color: '#f2f2ee', anim: 'count', out: 'cut' }] });
  // 9 — overdub up, a REC trig: it will record itself
  S.push({ src: [[14, 0, 2], [16, 2, 4]], gain: 6, hud: true, cam: [{ b: 0, t: KNOB(0, 1, [1250, 560]) }, { b: 2, t: STEP1, ease: 'cut' }],
    tags: [{ b: 0.3, d: 1.7, text: 'OVERDUB', box: K(0, 1), side: 'above', ring: true, cls: 'red' }, { b: 2.2, d: 1.8, text: 'REC TRIG', box: STEPR(0), side: 'above', ring: true, cls: 'red' }],
    words: [{ b: 2.0, d: 2, text: 'EMPILE.', w: 1000, x: 1300, y: 330, out: 'cut' }], flash: [{ b: 2, d: 0.08 }], dim: u => u >= 2 ? 0.62 : 0 });
  // 10, 11, 12 — the stack: two, three, four layers
  [[17, 2, 0, 2, 1.7, 5], [18, 3, 3, 5, 2.0, 3], [19, 4, 7, 9, 2.3, 1]].forEach(([bar, n, tremor, rgb, z, gain]) => S.push({
    src: [[bar, 0, 4]], gain, hud: 'rec', pulse: 0.035, tremor, shake: 6 + tremor, rgb: u => (u - Math.floor(u)) < 0.18 ? rgb : 0,
    cam: [{ b: 0, t: { x: 808, y: 330, z } }], dim: 0.55, gfx: [{ fn: 'stack', n }],
    words: [{ b: 0, d: 4, text: '×' + n, w: 420 + n * 60, x: 1560, y: 560, hmax: 520 + n * 40, color: red, anim: 'count', out: 'cut', jitter: tremor * 0.8 }],
    glitch: [{ b: 0, d: 0.12, n: 6 + n * 2, amp: 60 + n * 30 }] }));
  // 13 — PRISM: the switch on OSC, the mix about to go up
  S.push({ src: [[20, 0, 4]], hud: true, cam: [{ b: 0, t: MACH }, { b: 2.6, t: KNOB(0, 0, [1250, 560]) }],
    tags: [{ b: 0.6, d: 2.0, text: 'PRISM', box: K(3, 1), side: 'above', ring: true, cls: 'red' }, { b: 2.8, d: 1.2, text: 'MIX', box: K(0, 0), side: 'below', ring: true, cls: 'red' }] });
  // 14 — the take, resynthesised
  S.push({ src: [[21, 0, 4]], gain: 5, hud: true, cam: [{ b: 0, t: KNOB(0, 0, [1250, 560]) }, { b: 1.15, t: SCR(1.4), d: 0.4 }],
    gfx: [{ fn: 'prism', b: 1.2, d: 2.8 }], dim: u => u > 1.15 ? 0.55 : 0, flash: [{ b: 1.15, d: 0.1 }],
    tags: [{ b: 0, d: 1.15, text: 'MIX', box: K(0, 0), side: 'below', ring: true, cls: 'red' }],
    words: [{ b: 1.2, d: 2.8, text: 'MÉTAMORPHOSE', w: 1700, y: 470, hmax: 300, out: 'cut' }] });
  // 15 — the beat in chords
  S.push({ src: [[25, 0, 4]], gain: 2, hud: true, push: 0.06, cam: [{ b: 0, t: SCR(1.4) }], dim: 0.55, gfx: [{ fn: 'prism', stairs: true }],
    words: [{ b: 0.0, d: 4, text: 'LA BATTERIE', style: 'small', y: 300, size: 60 }, { b: 0.2, d: 3.8, text: 'EN ACCORDS', w: 1500, y: 540, hmax: 380, out: 'cut' }] });
  // 16 — the beat back (the kick comes in on the fourth beat)
  S.push({ src: [[26, 0, 4]], gain: 1, hud: true, cam: [{ b: 0, t: PADS14 }, { b: 3, t: B.full, d: 0.3 }],
    pulse: u => u >= 3 ? 0.045 : 0, shake: u => u >= 3 ? 12 : 0, flash: [{ b: 3, d: 0.18 }], glitch: [{ b: 2.85, d: 0.15, n: 12, amp: 200 }],
    dim: u => u < 3 ? 0.3 : 0, gfx: [{ fn: 'prism', b: 0, d: 3, a: 0.5 }] });
  // 17, 18 — everything, cut on the beat; the verbs
  const montage = [B.screen, B.pads, { box: [1340, 80, 930, 480], pad: 1.05 }, B.steps, B.full, SCR(1.5, 330), B.lower, MACH];
  const verbs = ['CAPTURE.', 'DÉCOUPE.', 'RETOURNE.', 'ÉCRASE.', 'EMPILE.', 'TRANSFORME.'];
  [27, 28].forEach((bar, j) => S.push({
    src: [[bar, 0, 4]], gain: j ? 0 : 0.5, hud: true, pulse: 0.05, shake: 10, dim: u => (j * 4 + Math.floor(u)) < 6 ? 0.5 : 0,
    cam: [0, 1, 2, 3].map(b => ({ b, t: montage[j * 4 + b], ease: 'cut' })),
    glitch: [0, 1, 2, 3].map(b => ({ b, d: 0.1, n: 8, amp: 140 })), invert: u => j === 1 && u >= 2 && (u - Math.floor(u)) < 0.12,
    words: verbs.slice(j * 4, j * 4 + 4).map((text, b) => ({ b, d: 1, text, w: 1500, y: 540, hmax: 400, out: 'cut', ghost: 10 })) }));
  // 19 — the end
  S.push({ src: [[29, 0, 4]], fadeOut: [2.4, 4], shot: false, bg: '#0b0b0a', gfx: ['endcard'], flash: [{ b: 0, d: 0.14 }],
    words: [{ b: 0, d: 4, text: 'RAM', w: 1000, y: 470, hmax: 600, echo: [1, 2] }, { b: 0.5, d: 3.5, text: "L'échantillonneur en direct", style: 'small', y: 800, size: 46 }] });
  root.TL = { V0: -1.841, av: -0.009, scenes: S };   // V0: bar 0 of the transport on the clip's (visual) clock; av: added to the audio's start
  if (typeof module !== 'undefined') module.exports = root.TL;
})();
