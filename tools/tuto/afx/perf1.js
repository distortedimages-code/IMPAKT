// take 1 offline (160 BPM: a bar is 1.5 s)
const B = (bar, step = 0) => bar * 1.5 + step * 0.09375;
module.exports = {
  ops: 'afx1.ops.json', bar: 1.5, dur: 20 * 1.5,
  marks: [[0, 'groove'], [B(6, 8), 'FUZZ mix'], [B(7, 8), 'FUZZ driv'], [B(9, 4), 'GLITCH'], [B(14, 4), 'BEND']],
  events: (P, G, mid) => {
    const e = [[0, ['play', 1]]], ramp = (t0, dur, f, n = 12) => { for (let k = 0; k <= n; k++) e.push([t0 + dur * k / n, f(k / n)]); };
    ramp(B(6, 8), 0.6, k => ['p', 4, P.E, 0.7 * k]);
    ramp(B(7, 8), 0.6, k => ['p', 4, P.B, 0.5 + 0.35 * k]);
    e.push([B(9, 4), ['g', G.XON, 1]]);
    ramp(B(9, 6), 0.5, k => ['g', G.XRPT, 0.6 * k]); ramp(B(10, 0), 0.5, k => ['g', G.XBRK, 0.4 * k]); ramp(B(10, 8), 0.5, k => ['g', G.XBND, 0.5 * k]); ramp(B(11, 4), 0.5, k => ['g', G.XCRP, 0.35 * k]);
    ramp(B(14, 4), 0.5, k => ['p', 7, P.E, 0.8 * k]);
    return e;
  },
};
