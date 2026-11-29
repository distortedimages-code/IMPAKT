// take A starts on the kick alone (the ECHO, an FX track, stays on: its source, the FM, is muted)
const S = require('./songA.js'); S.tracks = S.tracks.map((t, i) => i >= 1 && i <= 6 ? { ...t, mute: 1 } : t); module.exports = S;
