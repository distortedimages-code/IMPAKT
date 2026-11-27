// the HALO take, offline, timed as the capture plays it (80 BPM: a bar is 3 s)
const B = (bar, step = 0) => bar * 3 + step * 0.1875;
module.exports = {
  bar: 3, dur: 23 * 3,
  marks: [[B(0), 'swell'], [B(2, 6), 'CHRD 9TH'], [B(4, 6), 'PROG AEON'], [B(8, 6), 'GLID+LEAD'], [B(10, 10), 'SPRD'], [B(12, 6), 'BLOOM'], [B(13, 8), 'AIR+SUB'], [B(15, 8), 'DTUN+DROP'], [B(18, 10), 'beat']],
  events: (P, G, mid) => {
    const e = [[0, ['play', 1]]];
    e.push([B(2, 6), ['p', 5, P.A, mid(6, 12)]]);
    e.push([B(4, 6), ['p', 5, P.B, mid(1, 28)]]);
    e.push([B(8, 6), ['p', 5, P.HGLD, 0.65]], [B(8, 12), ['p', 5, P.HARM, mid(2, 3)]]);
    for (let k = 0; k <= 20; k++) e.push([B(10, 10) + k * 0.125, ['p', 5, P.C, 0.15 + 0.7 * k / 20]]);
    e.push([B(12, 6), ['p', 5, P.E, 0.55]], [B(13, 8), ['p', 5, P.HAIR, 0.3]], [B(14, 2), ['p', 5, P.HSUB, 0.5]]);
    e.push([B(15, 8), ['p', 5, P.GDTN, 0.5]], [B(16, 2), ['p', 5, P.GDRP, 0.45]]);
    [0, 1, 2, 3].forEach((t, i) => e.push([B(18, 10) + i * 0.4, ['mute', t, 0]]));
    return e;
  },
};
