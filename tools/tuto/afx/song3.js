// the AFX teaser, take 3: towards the pads, clean — HALO's chords (Dm, C, Bb, C: a bar each) and a solo voice
// following them (CHOIR, TINTINNABULI ALTO, one singer: SING 1.0, PART SOLO; the chords' own notes, two a bar, gliding),
// then the take makes it a choir (SING up to 4.0, PART to TRIAD); an 808 on T1 (muted at first); HALO's space on a VERB
// track that takes HALO (SRC T3): the VERB track ducks under T1 (DUCK 0 at first: on a track an FX track takes, DUCK
// is bypassed) and its lines are set moving (MORE side: SPED 1.3 Hz, DPTH still at first). The CHOIR stays dry of it.
const mid = (i, n) => (i + 0.5) / n;
const voice = { 0: { NOTE: 15 }, 8: { NOTE: 12 }, 16: { NOTE: 14 }, 24: { NOTE: 10 }, 32: { NOTE: 12 }, 40: { NOTE: 8 }, 48: { NOTE: 10 }, 56: { NOTE: 14 } };
module.exports = {
  bpm: 120, swing: 0, scale: [0, 2, 3, 5, 7, 8, 10], root: 2,
  tracks: [
    { m: 0, pre: 'AFX:ANALORD 808', q: 0, mute: 1, gain: 4, steps: { 0: {}, 8: { VEL: 0.8 } } },
    { m: 36, pre: 'PÄRT:TINTINNABULI ALTO', q: 1, len: 64, gain: 3, p: { E: 0 }, steps: voice },
    { m: 28, pre: 'AFX:SELECTED AMBIENT', q: 1, len: 64, gain: 8, steps: { 0: {}, 16: { NOTE: -2 }, 32: { NOTE: -4 }, 48: { NOTE: -2 } } },
    { m: 9, pre: 'AFX:ACID 303', q: 1, mute: 1, steps: {} },
    { m: 39, pre: 'PNSC:HIGH GAIN WALL', q: 0, p: { A: mid(0, 10), E: 0 }, steps: {} },
    { m: 25, pre: 'ELECTRO:GATED TOMS', q: 1, mute: 1, steps: {} },
    { m: 30, pre: 'GAS:CATHEDRAL SHIMMER', q: 0, p: { A: mid(4, 10), E: 0.5, XA: 0.45, XB: 0.05 }, steps: {} },
    { m: 2, pre: 'AFX:DRILL ROLL', q: 0, mute: 1, steps: {} },
  ],
};
