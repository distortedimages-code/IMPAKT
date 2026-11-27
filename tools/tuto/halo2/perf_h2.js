// the experimental HALO take, offline (80 BPM: a bar is 3 s)
const B = (bar, step = 0) => bar * 3 + step * 0.1875;
module.exports = {
  bar: 3, dur: 24 * 3,
  marks: [[B(0), 'swell'], [B(2, 8), 'GLAS'], [B(4, 8), 'MEDI'], [B(6, 6), 'SPRD'], [B(8, 8), 'INV'], [B(10, 6), 'CLST'], [B(11, 6), 'METL'], [B(12, 8), 'DTUN SHEN'], [B(14, 6), 'DROP WARM'], [B(16, 4), 'pulse'], [B(20, 0), 'stop']],
  events: (P, G, mid) => {
    const e = [[0, ['play', 1]]], ramp = (t0, dur, p, a, b, n = 24) => { for (let k = 0; k <= n; k++) e.push([t0 + dur * k / n, ['p', 5, p, a + (b - a) * k / n]]); };
    ramp(B(2, 8), 0.8, P.D, 0.2, 0.8, 8);
    e.push([B(4, 8), ['p', 5, P.B, mid(11, 28)]]);
    ramp(B(6, 6), 2.5, P.C, 0.3, 1.0);
    ramp(B(8, 8), 2.5, P.HINV, 0, 0.75);
    e.push([B(10, 6), ['p', 5, P.A, mid(11, 12)]]);
    ramp(B(11, 6), 0.6, P.D, 0.8, 1.0, 6);
    ramp(B(12, 8), 0.8, P.GDTN, 0, 0.8, 8); ramp(B(13, 2), 0.8, P.GSHN, 0, 0.6, 8);
    ramp(B(14, 6), 0.8, P.GDRP, 0, 0.9, 8); ramp(B(15, 2), 0.8, P.HWRM, 0, 0.6, 8);
    [0, 1, 2].forEach((t, i) => e.push([B(16, 4) + i * 0.5, ['mute', t, 0]]));
    e.push([B(20, 0), ['play', 0]]);
    return e;
  },
};
