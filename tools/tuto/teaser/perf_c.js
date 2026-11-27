// the arc as the capture plays it, in bars (2 s): gestures land just before the bar they change
const OTHERS = [0, 1, 2, 3, 4, 6, 7];
const B = (bar, step = 0) => bar * 2 + step * 0.125;
module.exports = {
  dur: 66,
  marks: [[B(0), 'beat'], [B(3), 'TAKE'], [B(5), 'ram+beat'], [B(7), 'ram alone'], [B(9), 'tune'], [B(11), 'REV'], [B(13), 'LO-8'], [B(15), 'stack'], [B(20), 'prism'], [B(24), 'slic+warp'], [B(27), 'drop']],
  events: (P, G, mid) => {
    const e = [[0, ['play', 1]]];
    e.push([B(2, 11), ['rec', 5, 0, 1]], [B(3, 6), ['rec', 5, 0, 0]]);
    e.push([B(4, 11), ['mute', 5, 0]]);
    OTHERS.forEach((t, i) => e.push([B(6, 2) + i * 0.4, ['mute', t, 1]]));
    e.push([B(8, 13), ['p', 5, P.TUNE, 0.25]]);
    e.push([B(10, 14), ['p', 5, P.C, mid(1, 4)]]);
    e.push([B(12, 14), ['p', 5, P.E, mid(4, 5)]]);
    e.push([B(13, 12), ['p', 5, P.ROVD, 0.8]], [B(14, 6), ['p', 5, P.RLEV, 0.594]], [B(14, 13), ['rec', 5, 0, 1]], [B(19, 4), ['rec', 5, 0, 0]]);
    e.push([B(19, 13), ['p', 5, P.PMIX, 1]], [B(21, 13), ['p', 5, P.PQNT, mid(1, 2)]], [B(22, 13), ['p', 5, P.POCT, mid(3, 5)]],
           [B(23, 13), ['p', 5, P.PSLC, mid(2, 7)]], [B(24, 13), ['p', 5, P.PWRP, 0.75]]);
    [0, 1, 4, 2, 3, 6, 7].forEach((t, i) => e.push([B(26, 10) + i * 0.25, ['mute', t, 0]]));
    return e;
  },
};
