// the mix, then each track alone for a bar (balance check)
const T = [0, 1, 2, 3, 4, 6, 7];
module.exports = {
  dur: 4 + T.length * 2,
  marks: [[0, 'mix'], ...T.map((t, i) => [4 + i * 2, 'solo T' + (t + 1)])],
  events: () => {
    const e = [[0, ['play', 1]]];
    T.forEach((t, i) => { const at = 4 + i * 2; for (let u = 0; u < 8; u++) e.push([at, ['mute', u, u === t ? 0 : 1]]); });
    return e;
  },
};
