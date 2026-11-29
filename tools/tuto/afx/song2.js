// the AFX teaser, take 2: after the storm — the same HALO pad (SELECTED AMBIENT), one chord every two bars, its shimmer
// on a VERB track that takes HALO and the RADIO (SRC SUM; MIX low at first), and RADIO listening to the station far away (muted at first)
const mid = (i, n) => (i + 0.5) / n;
module.exports = {
  bpm: 160, swing: 0, scale: [0, 2, 3, 5, 7, 8, 10], root: 2,
  radio: [{ kind: 'web', url: '/radio.mp3', name: 'IMPAKT FM' }, null, null, null],
  tracks: [
    { m: 0, pre: 'SQPR:DRILL KICK', q: 0, mute: 1, steps: {} },
    { m: 2, pre: 'AFX:DRILL ROLL', q: 0, mute: 1, steps: {} },
    { m: 4, pre: 'AFX:DRILL HATS', q: 0, mute: 1, steps: {} },
    { m: 9, pre: 'AFX:ACID 303', q: 1, mute: 1, steps: {} },
    { m: 39, pre: 'PNSC:HIGH GAIN WALL', q: 0, p: { A: mid(0, 10), E: 0 }, steps: {} },
    { m: 28, pre: 'AFX:SELECTED AMBIENT', q: 1, gain: 2, len: 32, steps: { 0: {}, 16: { NOTE: -2 } } },
    { m: 46, pre: 'SWL:DEEP FADING', q: 0, mute: 1, gain: -2, p: { A: mid(0, 4) }, steps: { 0: {} } },
    { m: 30, pre: 'GAS:CATHEDRAL SHIMMER', q: 0, p: { A: mid(1, 10), E: 0.15 }, steps: {} },
  ],
};
