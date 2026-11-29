// the AFX teaser, take 1b: the same song already violent (where take 1 leaves it): FUZZ on the acid at
// MIX 70 %, DRIV 100 %; the master GLITCH on (RPT 60 %, BRK 40 %, BEND 50 %, CRPT 35 %), WTF?! at 87 %. The take
// brings in the RADIO's stutter, then the master at its worst: the GLITCH's CRPT on DSTR, the DRV on BENT, driven.
const S = JSON.parse(JSON.stringify(require('./song1.js'), (k, v) => v));
const base = require('./song1.js');
S.tracks = base.tracks.map(t => Object.assign({}, t, { p: Object.assign({}, t.p), steps: t.steps }));
S.tracks[4].p.E = 0.7; S.tracks[4].p.B = 1.0;
S.g = { XON: 1, XRPT: 0.6, XBRK: 0.4, XBND: 0.5, XCRP: 0.35, XRND: 0.87 };
module.exports = S;
