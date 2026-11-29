// take C offline: the dark kick alone, the bass in at bar 1 (the reference for the take's audio grid)
module.exports = { ops: 'afxCt.ops.json', bar: 2, dur: 8, events: (P, G) => [[0, ['play', 1]], [2, ['mute', 3, 0]]] };
