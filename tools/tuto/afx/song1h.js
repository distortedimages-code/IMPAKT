// the AFX teaser, the HEX take: the same song stripped to its kick and its HEX·TM toms (snare, hats and acid muted), so
// their depth is heard; the take makes them bigger (DEC up)
const base = require('./song1.js');
const S = Object.assign({}, base);
S.tracks = base.tracks.map((t, i) => [1, 2, 3, 6].includes(i) ? Object.assign({}, t, { mute: 1 }) : t);
module.exports = S;
