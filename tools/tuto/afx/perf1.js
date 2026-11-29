// take 1 offline (120 BPM): the big kick alone, the noise snare in at bar 2, the clicks at 3 (the reference for the
// take's audio grid: its first bars)
module.exports = { ops: 'afx1t.ops.json', bar: 2, dur: 8, events: (P, G) => [[0, ['play', 1]], [4, ['mute', 1, 0]], [6, ['mute', 2, 0]]] };
