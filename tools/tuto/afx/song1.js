// the AFX teaser v4, take 1: percussion in D minor at 120 BPM — a big kick (HARD), a noise snare whose rolls speed up
// and climb (NOISE, ratchets, CURV, JUMP), binary clicks for hats (DATA), west coast bongos (WEST: folder, low-pass gate),
// deep HEX·TM toms (GATED TOMS), FUZZ on the WEST (SRC NBR; MIX at 0), RADIO (tuned stutter, muted), BEND on everything
// (SRC SUM; MIX at 0). song1t.js mutes all but the kick for the take, which brings them in one by one.
const mid = (i, n) => (i + 0.5) / n;
const KICK = process.env.KICK || 'MCRPT:FOLD BOMB', BENDP = process.env.BENDP || 'HUDMO:ROLL UP';
const clicks = Object.fromEntries([...Array(16).keys()].map(i => [i, { VEL: [0.9, 0.3, 0.55, 0.35, 0.8, 0.3, 0.5, 0.4, 0.9, 0.3, 0.55, 0.35, 0.8, 0.35, 0.55, 0.45][i] }]));
clicks[6].r = 2; clicks[11].r = 3; clicks[15].r = 4;
const toms = { 2: { NOTE: 5 }, 3: { NOTE: 3, VEL: 0.6 }, 6: { NOTE: 0, r: 2 }, 9: { NOTE: -2 }, 14: { NOTE: -5, r: 3, RCRV: 0.7 },
  18: { NOTE: 5 }, 21: { NOTE: 0 }, 22: { NOTE: -2, VEL: 0.6 }, 24: { NOTE: -5, r: 2 }, 26: { NOTE: -7, r: 4, RCRV: 0.8, JUMP: mid(10, 25) } };
const bongo = { 1: { NOTE: 7 }, 3: { NOTE: 3, VEL: 0.6 }, 5: { NOTE: 10 }, 8: { NOTE: 0 }, 11: { NOTE: 7, VEL: 0.7 }, 13: { NOTE: 5, r: 2 }, 15: { NOTE: 3, VEL: 0.5 } };
module.exports = {
  bpm: 120, swing: 0, scale: [0, 2, 3, 5, 7, 8, 10], root: 2,
  radio: [{ kind: 'web', url: '/radio.mp3', name: 'IMPAKT FM' }, null, null, null],
  tracks: [
    { m: 22, pre: KICK, q: 0, gain: 2, steps: { 0: {}, 7: { VEL: 0.75 }, 10: {}, 13: { VEL: 0.5, r: 2 } } },
    { m: 7, pre: 'SQPR:SNARE BODY', q: 0, gain: 6, len: 32, steps: { 4: {}, 9: { VEL: 0.35 }, 11: { VEL: 0.3 }, 12: {}, 20: {}, 25: { VEL: 0.4 },
      28: { r: 3, RCRV: 0.8 }, 30: { r: 6, RCRV: 0.8, RVEL: 0.75, JUMP: mid(13, 25) }, 31: { r: 8, RCRV: 0.85, RVEL: 0.8, JUMP: mid(14, 25) } } },
    { m: 20, pre: 'IKEDA:+/- CLICK', q: 0, gain: -2, p: { RPAN: 0.22 }, steps: clicks },
    { m: 41, pre: 'SUBOTNICK:SILVER BONGO', q: 1, gain: 7, steps: bongo },
    { m: 39, pre: 'PNSC:HIGH GAIN WALL', q: 0, p: { A: mid(0, 10), E: 0 }, steps: {} },
    { m: 25, pre: 'ELECTRO:GATED TOMS', q: 1, gain: 6, len: 32, steps: toms },
    { m: 46, pre: 'AFX:TUNED STUTTER', q: 0, mute: 1, p: { A: mid(0, 4) }, steps: { 0: {}, 6: {}, 8: {}, 11: {}, 14: {} } },
    { m: 32, pre: BENDP, q: 0, p: { A: mid(1, 10), E: 0 }, steps: {} },
  ],
};
