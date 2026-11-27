module.exports = { bar: 3, dur: 12, marks: [[0, 'sub'], [3, 'clicks'], [6, 'static'], [9, 'halo']], events: () => {
  const e = [[0, ['play', 1]]], solo = (at, t) => { for (let u = 0; u < 8; u++) e.push([at, ['mute', u, u === t ? 0 : 1]]); };
  solo(0, 0); solo(3, 1); solo(6, 2); solo(9, 5); return e; } };
