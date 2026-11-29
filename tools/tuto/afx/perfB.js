// take B offline: the pads and the solo voice (the reference for the take's audio grid, from its envelope)
module.exports = { ops: 'afxB.ops.json', bar: 2, dur: 8, events: (P, G) => [[0, ['play', 1]]] };
