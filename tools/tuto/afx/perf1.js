// take 1 offline (135 BPM): the groove as it starts (the reference for the take's audio grid)
module.exports = { ops: 'afx1.ops.json', bar: 240 / 135, dur: 7 * 240 / 135, events: (P, G) => [[0, ['play', 1]]] };
