// take 1b offline (its first bars: the reference for the audio grid; then DSTR, the DRV on TRANSIST., driven)
const B = (bar, step = 0) => bar * 1.5 + step * 0.09375;
module.exports = { ops: 'afx1b.ops.json', bar: 1.5, dur: 12 * 1.5,
  events: (P, G) => [[0, ['play', 1]], [B(6, 0), ['g', G.XCMD, 2.5 / 3]], [B(8, 0), ['g', G.DMOD, 5.5 / 8]], [B(9, 0), ['g', G.DDRV, 0.55]]] };
