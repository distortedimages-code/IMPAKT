// take C starts on the kick alone (BEND, an FX track, stays on: it carries the kick and the clap)
const S = require('./songC.js'); S.tracks = S.tracks.map((t, i) => [1, 3, 4].includes(i) ? { ...t, mute: 1 } : t); module.exports = S;
