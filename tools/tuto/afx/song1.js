// the AFX teaser, take 1: drill'n'bass in D minor at 160 BPM — kick, snare rolls that speed up and climb (ratchets,
// CURV, JUMP), drill hats in ping-pong, an acid line; FUZZ on the acid (SRC NBR: on the drums it darkens and quietens them; MIX at 0), HALO resting, RADIO
// (tuned stutter, muted), BEND on everything (SRC SUM: FUZZ's sound, HALO, RADIO; MIX at 0). The take turns it violent.
const mid = (i, n) => (i + 0.5) / n;
const hats = Object.fromEntries([...Array(16).keys()].map(i => [i, { VEL: [0.9, 0.35, 0.6, 0.4, 0.85, 0.35, 0.55, 0.45, 0.9, 0.35, 0.6, 0.4, 0.85, 0.4, 0.6, 0.5][i] }]));
hats[6].r = 2; hats[11].r = 3; hats[15].r = 4;
const acidN = { 0: 0, 1: 0, 3: 12, 4: 0, 6: 7, 7: 10, 8: 0, 10: 12, 11: 3, 12: 0, 14: 15, 15: 12 };
const acid = Object.fromEntries(Object.entries(acidN).map(([i, n]) => [i, { NOTE: n + 12, VEL: [0, 3, 7, 10, 14].includes(+i) ? 1 : 0.6 }]));
module.exports = {
  bpm: 160, swing: 0, scale: [0, 2, 3, 5, 7, 8, 10], root: 2,
  radio: [{ kind: 'web', url: '/radio.mp3', name: 'IMPAKT FM' }, null, null, null],
  tracks: [
    { m: 0, pre: 'SQPR:DRILL KICK', q: 0, steps: { 0: {}, 7: { VEL: 0.8 }, 10: {}, 13: { VEL: 0.55, r: 2 } } },
    { m: 2, pre: 'AFX:DRILL ROLL', q: 0, len: 32, steps: { 4: {}, 9: { VEL: 0.35 }, 11: { VEL: 0.3 }, 12: {}, 20: {}, 25: { VEL: 0.4 },
      28: { r: 3, RCRV: 0.8 }, 30: { r: 6, RCRV: 0.8, RVEL: 0.75, JUMP: mid(13, 25) }, 31: { r: 8, RCRV: 0.85, RVEL: 0.8, JUMP: mid(14, 25) } } },
    { m: 4, pre: 'AFX:DRILL HATS', q: 0, gain: 3, p: { RPAN: 0.22, RTUN: 0.6 }, steps: hats },
    { m: 9, pre: 'AFX:ACID 303', q: 1, gain: 1, steps: acid },
    { m: 39, pre: 'PNSC:HIGH GAIN WALL', q: 0, p: { A: mid(0, 10), E: 0 }, steps: {} },
    { m: 28, pre: 'AFX:SELECTED AMBIENT', q: 1, gain: -3, len: 32, steps: { 0: {}, 16: { NOTE: -2 } } },
    { m: 46, pre: 'AFX:TUNED STUTTER', q: 0, mute: 1, p: { A: mid(0, 4) }, steps: { 0: {}, 6: {}, 8: {}, 11: {}, 14: {} } },
    { m: 32, pre: 'AFX:DRILL REPEATS', q: 0, p: { A: mid(1, 10), E: 0 }, steps: {} },
  ],
};
