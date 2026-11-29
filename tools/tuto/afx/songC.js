// the AFX teaser v5, take C: dark — a kick with a long, rumbling decay (HARD, INDUS RUMBLE), a warehouse clap on the
// third beat (CP·NZ), BEND on both (T3, SRC SUM; MIX at 0), a dark sustained bass (SY·RAW, DARK BASS: long decay,
// gate held) ducked under the kick (DUCK at 0 at first), dark ticks (HH·MT). songCt.js mutes all but the kick.
const mid = (i, n) => (i + 0.5) / n;
const P = process.env;
const ticks = Object.fromEntries([...Array(16).keys()].map(i => [i, { VEL: [0.7, 0.25, 0.45, 0.3][i % 4] }]));
module.exports = {
  bpm: 120, swing: 0, scale: [0, 2, 3, 5, 7, 8, 10], root: 2,
  g: P.CG ? JSON.parse(P.CG) : { MVOL: 0.4 },
  tracks: [
    { m: 22, pre: P.KD || 'MCRPT:INDUS RUMBLE', q: 0, gain: +(P.GK || 10), steps: { 0: {}, 6: { VEL: 0.7 }, 10: {}, 13: { VEL: 0.45 } } },
    { m: 5, pre: 'GSFL:WAREHOUSE', q: 0, gain: +(P.GS || 10), steps: { 8: {} } },
    { m: 32, pre: P.BENDP || 'AE:GLITCH BENDS', q: 0, p: { A: mid(+(P.BSRC || 1), 10), E: +(P.BE || 0) }, steps: {} },
    { m: 9, pre: 'GSFL:DARK BASS', q: 1, gain: +(P.GB || 10), len: 32, p: { DEC: 0.95, GATE: 1, DUCK: +(P.DK || 0) }, steps: { 0: { NOTE: 0 }, 16: { NOTE: -4 } } },
    { m: 4, pre: 'GSFL:TICK TICK', q: 0, gain: +(P.GT || 5), steps: ticks },
    { m: 7, pre: 'GSFL:INDUSTRIAL HISS', q: 0, mute: 1, steps: {} },
    { m: 46, pre: 'AFX:TUNED STUTTER', q: 0, mute: 1, steps: {} },
    { m: 30, pre: 'GAS:CATHEDRAL SHIMMER', q: 0, mute: 1, p: { A: mid(0, 10), E: 0 }, steps: {} },
  ],
};
