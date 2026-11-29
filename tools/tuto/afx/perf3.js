// take 3 offline (135 BPM): the CHOIR alone through its VERB (the reference for the take's grid: the envelope of its first bars)
module.exports = { ops: 'afx3.ops.json', bar: 240 / 135, dur: 6 * 240 / 135, events: (P, G) => [[0, ['play', 1]]] };
