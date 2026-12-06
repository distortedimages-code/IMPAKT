// IMPAKT — BREAK: a loop's tempo and bars from its hits (v95). Own implementation.
//
// A file named without its tempo used to get it from its length alone (1, 2, 4 or 8 bars, the tempo nearest 130): right
// for a loop cut on its bars, wrong for one with a tail, a pickup, half a bar more, or whose bars could be read two ways.
// Here the hits decide, the length helps:
//  THE HITS   the loop in three bands (the kick's under 150 Hz, the snare's 200 Hz .. 2.5 kHz, the cymbals' over 5 kHz,
//             as the engine reads its slices), each band's rise every 2 ms, summed: where something starts, how hard,
//             and whether it is a kick (the low band leads) or a snare (the middle one does).
//  A TEMPO    is judged on three things: how close its 16ths fall to the hits (against what a grid that dense would
//             catch by chance: a faster tempo gets no credit for its finer grid), whether its beats carry the groove
//             (kicks on 1 and 3, snares on 2 and 4: what tells a tempo from its double or its half), and a gentle
//             preference for the breaks' own tempos (around 105).
//  THE BARS   a tempo that the length fits (1, 2, 4 or 8 bars within 1.5 %: a loop cut on its bars) is taken exactly,
//             if the hits agree with it; otherwise the tempo the hits find, refined, and as many whole bars as the file
//             holds (the tail left out).
const BRK_TEMPO = (() => {
  const R = 32000, HOP = 64;
  // Butterworth sections on the bilinear transform (the engine's: sk_break.cpp)
  const biq = (fc, q, hp) => {
    const K = Math.tan(Math.PI * fc / R), K2 = K * K, n = 1 / (1 + K / q + K2);
    return hp ? [n, -2 * n, n, 2 * (K2 - 1) * n, (1 - K / q + K2) * n] : [K2 * n, 2 * K2 * n, K2 * n, 2 * (K2 - 1) * n, (1 - K / q + K2) * n];
  };
  // each band's energy per hop
  function bands(x) {
    const C = [biq(150, 0.5412, false), biq(150, 1.3066, false), biq(200, 0.7071, true), biq(2500, 0.7071, false), biq(5000, 0.5412, true), biq(5000, 1.3066, true)];
    const z = C.map(() => [0, 0]), H = Math.floor(x.length / HOP), E = [new Float64Array(H), new Float64Array(H), new Float64Array(H)];
    for (let h = 0; h < H; h++) {
      let a0 = 0, a1 = 0, a2 = 0;
      for (let i = h * HOP; i < (h + 1) * HOP; i++) {
        const v = x[i];
        let y = v;
        for (let k = 0; k < 6; k++) {
          const c = C[k], s = z[k], u = k === 2 || k === 4 ? v : y, o = c[0] * u + s[0];
          s[0] = c[1] * u - c[3] * o + s[1]; s[1] = c[2] * u - c[4] * o;
          y = o;
          if (k === 1) a0 += o * o; else if (k === 3) a1 += o * o; else if (k === 5) a2 += o * o;
        }
      }
      E[0][h] = a0 / HOP; E[1][h] = a1 / HOP; E[2][h] = a2 / HOP;
    }
    return E;
  }
  // where things start: the rise of each band's log energy (the kick's over longer windows), summed; the hits, its peaks
  // above most of the loop's, each with its strength and what leads it
  function hits(x) {
    const E = bands(x), H = E[0].length, mean = E.map(e => { let m = 0; for (const v of e) m += v; return m / Math.max(H, 1); });
    const o = new Float64Array(H);
    for (let h = 0; h < H; h++) {
      let s = 0;
      for (let k = 0; k < 3; k++) {
        const fl = 0.02 * mean[k] + 1e-12, nA = k ? 1 : 3, nB = k ? 3 : 5;
        let now = 0, na = 0, pr = 0, np = 0;
        for (let j = h; j < Math.min(h + nA, H); j++) { now += E[k][j]; na++; }
        for (let j = Math.max(h - nB, 0); j < h; j++) { pr += E[k][j]; np++; }
        const e1 = Math.log2(now / Math.max(na, 1) + fl), e0 = np ? Math.log2(pr / np + fl) : e1;
        s += Math.max(e1 - e0, 0) * 0.30103;
      }
      o[h] = s;
    }
    // (a hit: a rise above most of the loop's, of 2 dB at least, and a seventh of the loudest ones': a long room's
    // flutter is no hit)
    const sorted = Array.from(o).sort((a, b) => a - b), thr = Math.max(sorted[Math.floor(H * 0.75)] || 0, 0.2, 0.15 * (sorted[Math.floor(H * 0.995)] || 0));
    const W = Math.round(0.015 * R / HOP), A = Math.round(0.03 * R / HOP), out = [];
    for (let h = 1; h < H - 1; h++) {
      if (o[h] <= thr) continue;
      let peak = true;
      for (let j = Math.max(0, h - W); j <= Math.min(H - 1, h + W) && peak; j++) if (o[j] > o[h] || (o[j] === o[h] && j < h)) peak = false;
      if (!peak) continue;
      // (what leads: each band's energy over 30 ms after it, against the band's mean)
      const lead = [0, 0, 0];
      for (let k = 0; k < 3; k++) { let a = 0; for (let j = h; j < Math.min(h + A, H); j++) a += E[k][j]; lead[k] = a / A / (mean[k] + 1e-12); }
      const cls = lead[0] > 1.4 * lead[1] && lead[0] > 1 ? 1 : (lead[1] > 1.4 * lead[0] && lead[1] > 1 ? 2 : 0);
      out.push({ t: h * HOP / R, s: o[h], cls });
    }
    out.o = o;
    return out;
  }
  // how much the loop looks like itself a bar later (its onsets, a little blurred, against themselves); 1 when the
  // file is too short to tell
  function again(o, lag) {
    const L = Math.round(lag * R / HOP), n = o.length - L;
    if (L < 1 || n * HOP / R < 0.8) return 1;
    let xy = 0, xx = 0, yy = 0;
    for (let h = 1; h < n - 1; h++) {
      const a = o[h - 1] + 2 * o[h] + o[h + 1], b = o[h + L - 1] + 2 * o[h + L] + o[h + L + 1];
      xy += a * b; xx += a * a; yy += b * b;
    }
    return Math.max(0, xy / Math.sqrt(xx * yy + 1e-12));
  }
  // how a tempo fits the hits, anchored on the first one, on a grid of 16ths (or of triplet eighths: a shuffle): the
  // share of their strength on it (against chance), times its groove (kicks on its 1 and 3 and snares on its 2 and 4,
  // or a half-time's snare on 3, worth less; the first hit on the downbeat, or a beat before it: a pickup, worth a
  // little less), times how alike its bars are, times the preference
  const SIG = 0.011;
  function score(H, T, t0, per) {
    per = per || 4;
    const d = 60 / T / per, beat = per, half = 2 * per;
    let on = 0, tot = 0, nK = 0, nS = 0;
    const gK = new Float64Array(half), gS = new Float64Array(half);
    for (const h of H) {
      const q = (h.t - t0) / d, k = Math.round(q), e = (q - k) * d, w = Math.exp(-0.5 * (e / SIG) ** 2);
      on += h.s * w; tot += h.s;
      const m = ((k % half) + half) % half;
      if (h.cls === 1) { nK += h.s; gK[m] += h.s * w; }
      if (h.cls === 2) { nS += h.s; gS[m] += h.s * w; }
    }
    // (kicks on 1 and 3 (m 0), snares on 2 and 4 (m one beat); a half-time's snare on 3, a bar of two halves: the
    // snare where the next half's kick would be (on the whole bar: m 2 beats of 4 when the kicks sit on 1 only)
    const bb = ph => (gK[(half - ph) % half] + gS[(beat - ph + half) % half] + 0.1) / (nK + nS + 0.2);
    let gq = 0, kq = 0, sq = 0;
    for (const h of H) {
      const k = Math.round((h.t - t0) / d), m4 = ((k % (2 * half)) + 2 * half) % (2 * half), w = 1;
      if (h.cls === 1 && m4 === 0) kq += h.s * w;
      if (h.cls === 2 && m4 === half) sq += h.s * w;
    }
    const ht = (kq + sq + 0.1) / (nK + nS + 0.2);
    const groove = Math.max(bb(0), 0.9 * bb(beat), 0.6 * ht);
    const chance = Math.min(0.95, SIG * Math.sqrt(2 * Math.PI) / d), fit = Math.max(0, (on / (tot + 1e-12) - chance) / (1 - chance));
    const pref = Math.exp(-0.5 * (Math.log2(T / 105) / 0.5) ** 2);
    return fit * (0.4 + groove) * (0.5 + 0.5 * pref) * (0.25 + 0.75 * again(H.o, 240 / T));
  }
  const score2 = (H, T, t0) => Math.max(score(H, T, t0, 4), 0.97 * score(H, T, t0, 3));
  // the tempo and bars of a loop x (mono, 32 kHz, from just before its first hit); null if the hits say nothing
  function guess(x) {
    const secs = x.length / R, H = hits(x);
    if (H.length < 4) return null;
    const t0 = H[0].t, BARS = [1, 2, 4, 8];
    // the hits' own best: a sweep of 60 .. 200, refined
    let best = { T: 0, sc: -1 };
    for (let T = 60; T <= 200; T += 0.25) { const sc = score2(H, T, t0); if (sc > best.sc) best = { T, sc }; }
    for (let T = best.T - 0.3; T <= best.T + 0.3; T += 0.01) { const sc = score2(H, T, t0); if (sc > best.sc) best = { T, sc }; }
    // the length's: a loop cut on its bars, if the hits find it nearly as good
    let len = null;
    for (const b of BARS) {
      const T = b * 240 / secs;
      if (T < 60 || T > 200) continue;
      const sc = score2(H, T, t0);
      if (!len || sc > len.sc) len = { T, b, sc };
    }
    if (len && len.sc >= 0.85 * best.sc) return { bpm: len.T, bars: len.b, from: 'length' };
    // else the hits' tempo; the whole bars the file holds (a breath of slack), 20 s at most
    const bar = 240 / best.T;
    let bars = Math.floor((secs + 0.03 * bar) / bar);
    while (bars > 1 && bars * bar > 20 + 1e-6) bars--;
    if (bars < 1) return null;
    return { bpm: best.T, bars: Math.min(8, bars), from: 'hits' };
  }
  return { guess, hits, score: score2 };
})();
if (typeof module !== 'undefined') module.exports = BRK_TEMPO;
