// take A offline (120 BPM): the kick alone, the hats in at bar 1, the snare at 2 (the reference for the take's audio grid)
module.exports = { ops: 'afxAt.ops.json', bar: 2, dur: 8, events: (P, G) => [[0, ['play', 1]], [2, ['mute', 1, 0]], [4, ['mute', 2, 0]]] };
