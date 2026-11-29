// the AFX teaser v4, take 1 as it starts: the big kick alone (the others muted; the FX tracks on, or their sources fall silent)
const base = require('./song1.js');
module.exports = Object.assign({}, base, { tracks: base.tracks.map((t, i) => [1, 2, 3, 5].includes(i) ? Object.assign({}, t, { mute: 1 }) : t) });
