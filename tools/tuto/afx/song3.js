// the AFX teaser, take 3: towards the pads — CHOIR alone (a sung triad, clean), a chord every bar, D minor: Dm, C,
// Bb, C; its space on a VERB track that takes only the CHOIR (SRC T2, MIX 50 %): the CHOIR is heard through it, so it is
// the VERB track that ducks (DUCK on a track an FX track takes is bypassed: the FX takes it before) under a deep 808
// (muted at first; DUCK at 0 at first), and its lines' modulation (MORE side: SPED 1.3 Hz, DPTH still at first)
const mid = (i, n) => (i + 0.5) / n;
module.exports = {
  bpm: 160, swing: 0, scale: [0, 2, 3, 5, 7, 8, 10], root: 2,
  tracks: [
    { m: 0, pre: 'AFX:ANALORD 808', q: 0, mute: 1, gain: 4, steps: { 0: {}, 8: { VEL: 0.8 } } },
    { m: 36, pre: 'GAS:POP VOICES', q: 1, len: 64, gain: 1, steps: { 0: {}, 16: { NOTE: -2 }, 32: { NOTE: -4 }, 48: { NOTE: -2 } } },
    { m: 4, pre: 'AFX:DRILL HATS', q: 0, mute: 1, steps: {} },
    { m: 9, pre: 'AFX:ACID 303', q: 1, mute: 1, steps: {} },
    { m: 39, pre: 'PNSC:HIGH GAIN WALL', q: 0, p: { A: mid(0, 10), E: 0 }, steps: {} },
    { m: 25, pre: 'AFX:CHEETAH TOM', q: 1, mute: 1, steps: {} },
    { m: 30, pre: 'GAS:CATHEDRAL SHIMMER', q: 0, p: { A: mid(3, 10), E: 0.5, XA: 0.45, XB: 0.05 }, steps: {} },
    { m: 2, pre: 'AFX:DRILL ROLL', q: 0, mute: 1, steps: {} },
  ],
};
