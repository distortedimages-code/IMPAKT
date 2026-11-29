// take 2 offline: HALO, VERB's MIX up at bar 2 (the reference for the audio grid; RADIO cannot play here)
const B = (bar, step = 0) => bar * 1.5 + step * 0.09375;
module.exports = { ops: 'afx2.ops.json', bar: 1.5, dur: 14 * 1.5,
  events: (P, G) => { const e = [[0, ['play', 1]]]; for (let k = 0; k <= 12; k++) e.push([B(2, 8) + 1.4 * k / 12, ['p', 7, P.E, 0.15 + 0.6 * k / 12]]); return e; } };
