// the AFX teaser v5, take A: a classic beat that gets more complex, in D minor at 120 BPM — a 909 kick on every beat
// (BD·VA, ACRID 909), closed hats on the sixteenths (HH·MT, 909 CLOSED, the off-beats open), a 909 snare on 2 and 4
// (SD·VA, 909 CRACK), ghost snares and rolls (SD·VA, AMEN GHOST: ratchets), a deep rolling bass (SY·RAW, REESE SUB),
// a west coast sequence (WEST, WAVE SEQUENCE), FM bells (FM·X, NORD BELL) through an echo (ECHO on T6).
// songAt.js mutes all but the kick for the take, which brings the others in one by one.
const mid = (i, n) => (i + 0.5) / n;
const P = process.env;
const hats = Object.fromEntries([...Array(16).keys()].map(i => [i, i % 4 === 2 ? { VEL: 1, DEC: 0.55 } : { VEL: [0.75, 0.3, 0, 0.45][i % 4] }]));
const ghost = { 3: { VEL: 0.3 }, 7: { VEL: 0.25 }, 9: { VEL: 0.35 }, 14: { VEL: 0.4, r: 2 }, 19: { VEL: 0.3 }, 22: { VEL: 0.35 }, 25: { VEL: 0.3 },
  27: { VEL: 0.45, r: 3, RCRV: 0.7 }, 29: { VEL: 0.4 }, 30: { VEL: 0.5, r: 4, RCRV: 0.8, RVEL: 0.7 }, 31: { VEL: 0.6, r: 6, RCRV: 0.85, RVEL: 0.75 } };
const bass = { 0: { NOTE: 0, VEL: 0.8 }, 2: { NOTE: 0 }, 3: { NOTE: 0, VEL: 0.55 }, 6: { NOTE: 0 }, 7: { NOTE: 12, VEL: 0.5 }, 10: { NOTE: 0 }, 11: { NOTE: 3, VEL: 0.6 }, 14: { NOTE: 5 },
  16: { NOTE: -2, VEL: 0.8 }, 18: { NOTE: -2 }, 19: { NOTE: -2, VEL: 0.55 }, 22: { NOTE: -2 }, 23: { NOTE: 10, VEL: 0.5 }, 26: { NOTE: -4 }, 27: { NOTE: -2, VEL: 0.6 }, 30: { NOTE: 3 } };
const seq = { 0: { NOTE: 12 }, 1: { NOTE: 19, VEL: 0.5 }, 2: { NOTE: 15 }, 3: { NOTE: 24, VEL: 0.6 }, 4: { NOTE: 12, VEL: 0.7 }, 5: { NOTE: 22 }, 6: { NOTE: 15, VEL: 0.5 }, 7: { NOTE: 19 },
  8: { NOTE: 10 }, 9: { NOTE: 17, VEL: 0.5 }, 10: { NOTE: 14 }, 11: { NOTE: 22, VEL: 0.6 }, 12: { NOTE: 10, VEL: 0.7 }, 13: { NOTE: 19 }, 14: { NOTE: 14, VEL: 0.5 }, 15: { NOTE: 17 } };
const bells = { 0: { NOTE: 24 }, 3: { NOTE: 27, VEL: 0.7 }, 6: { NOTE: 29 }, 10: { NOTE: 26, VEL: 0.8 }, 16: { NOTE: 22 }, 19: { NOTE: 26, VEL: 0.7 }, 22: { NOTE: 31 }, 26: { NOTE: 29, VEL: 0.8 }, 28: { NOTE: 27, VEL: 0.6 } };
module.exports = {
  bpm: 120, swing: 0, scale: [0, 2, 3, 5, 7, 8, 10], root: 2,
  tracks: [
    { m: 0, pre: 'AFX:ACRID 909', q: 0, gain: +(P.GK || 0), p: { DEC: +(P.KDEC || 0.5) }, steps: { 0: {}, 4: {}, 8: {}, 12: {} } },
    { m: 4, pre: 'AFX:909 CLOSED', q: 0, gain: +(P.GH || -8), steps: hats },
    { m: 2, pre: 'AFX:909 CRACK', q: 0, gain: +(P.GS || 0), steps: { 4: {}, 12: {} } },
    { m: 2, pre: 'SQPR:AMEN GHOST', q: 0, gain: +(P.GG || 2), len: 32, steps: ghost },
    { m: 9, pre: 'LFO:REESE SUB', q: 1, gain: +(P.GB || 0), len: 32, steps: bass },
    { m: 41, pre: 'CIANI:WAVE SEQUENCE', q: 1, gain: +(P.GW || 4), steps: seq },
    { m: 6, pre: 'AE:NORD BELL', q: 1, gain: +(P.GF || 9), len: 32, steps: bells },
    { m: 31, pre: 'PLAID:PING PONG', q: 0, p: { A: mid(8, 10), E: +(P.EM || 0.35) }, steps: {} },
  ],
};
