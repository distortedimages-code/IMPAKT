// the edit of the RAM tutorial: scenes one after another; a scene's time u runs from 0 to its dur
// (clip scenes play their clip's segments at 1x; boxes are frame pixels of the 2560 x 1440 capture)
(function () {
  const L = (typeof window !== 'undefined' && window.LAYOUT) || require('./layout.json');
  const W = L.work, R = L.workRec, T = L.top;
  const pad = (Lv, i) => Lv.pads[i], stp = i => W.steps[i];
  const K = n => (R.knobs[n] || W.knobs[n]);
  const union = (...bs) => { const x0 = Math.min(...bs.map(b => b[0])), y0 = Math.min(...bs.map(b => b[1])), x1 = Math.max(...bs.map(b => b[0] + b[2])), y1 = Math.max(...bs.map(b => b[1] + b[3])); return [x0, y0, x1 - x0, y1 - y0]; };
  const knobsBlock = union(W.knobs.TUNE, W.knobs.SIDE);
  const RED = '#E9472B', GRN = '#3FAE6A', ORG = '#F28A1E';
  const stepsRow = union(W.steps[0], W.steps[15]);
  const S = [];

  // 0 — the opening
  S.push({ id: 's0', dur: 8, bg: '#0b0c0b', anim: 'title', audio: { clip: 'beat', segs: [[1.0, 9.0]] }, fadeIn: 0.6,
    texts: [
      { t: 0.5, d: 7.2, big: true, text: 'RAM', y: 330, font: "900 300px/1 'Big Shoulders Display', sans-serif" },
      { t: 1.5, d: 6.2, big: true, text: 'L’ÉCHANTILLONNEUR EN DIRECT D’IMPAKT', y: 660, font: "400 40px/1 'Silkscreen', monospace", color: '#c9cac4', ls: '.08em' },
    ] });

  // 1 — the idea: two layers of trigs
  S.push({ id: 's1', dur: 20, anim: 'principle', chapter: '<b>●</b> LE PRINCIPE', audio: { clip: 'beat', segs: [[9.0, 29.0]] },
    texts: [
      { t: 2.0, d: 4.6, dot: GRN, k: 'REC', kc: GRN, text: 'les trigs REC enregistrent', pos: [190, 860] },
      { t: 7.4, d: 5.4, dot: RED, k: 'PLAY', kc: RED, text: 'les trigs PLAY rejouent la prise', pos: [190, 860] },
      { t: 13.2, d: 6.2, text: 'les deux couches tournent en même temps', sub: 'un trig REC en début de mesure rafraîchit la prise à chaque tour', pos: [190, 860] },
    ] });

  // 2 — RAM on track 6 (the top of the page)
  S.push({ id: 's2', dur: 14.2, clip: 's2', segs: [[0.3, 14.5]], chapter: '<b>●</b> METTRE RAM SUR UNE PISTE',
    cam: [{ t: 0, z: 1 }, { t: 3.6, box: [280, 300, 2000, 830], pad: 1.05, dur: 1.0 }, { t: 9.6, box: T.screen, pad: 1.2, zmax: 1.9, dur: 1.1 }],
    texts: [
      { t: 0.45, d: 2.6, ring: pad(T, 5), rect: true, rpad: 10 },
      { t: 0.6, d: 2.6, k: 'PAD 6', text: 'choisir la piste', near: pad(T, 5), side: 'above' },
      { t: 3.6, d: 2.4, ring: T.mid, rect: true, rpad: 10 },
      { t: 3.8, d: 3.0, text: 'toucher le nom de la machine', near: T.mid, side: 'below' },
      { t: 7.3, d: 2.4, k: 'T6', text: 'piste 6 → RAM', pos: 'bl' },
      { t: 10.4, d: 3.5, text: 'l’écran attend sa première prise', pos: 'bl' },
    ] });

  // 3 — case 1: a take of track 8 (the working view)
  S.push({ id: 's3', dur: 30.4, clip: 's3', segs: [[0.4, 30.8]], chapter: '<b style="color:#3FAE6A">●</b> CAS 1 · ÉCHANTILLONNER UNE PISTE',
    cam: [{ t: 0, z: 1 }, { t: 0.9, box: knobsBlock, pad: 1.15, dur: 0.9 }, { t: 12.6, z: 1, dur: 1.0 }, { t: 15.6, box: W.screen, pad: 1.15, zmax: 1.9, dur: 1.0 },
      { t: 19.4, z: 1, dur: 0.9 }, { t: 23.6, box: union(L.workRec.rnow, W.steps[15], W.steps[8]), pad: 1.5, zmax: 1.8, dur: 1.0 }, { t: 27.4, box: W.screen, pad: 1.15, zmax: 1.9, dur: 1.0 }],
    texts: [
      { t: 0.5, d: 2.6, ring: W.sideOpts[3], rect: true, rpad: 8, color: GRN },
      { t: 0.8, d: 4.3, k: 'SIDE → REC', kc: GRN, text: 'les pas posent des trigs REC', sub: 'les potards règlent la prise', pos: 'bl' },
      { t: 5.2, d: 4.2, ring: K('SRC'), rpad: 6 },
      { t: 5.4, d: 4.0, k: 'SRC', text: 'la source', sub: 'IN · MAIN · T1 … T8', pos: 'bl' },
      { t: 9.7, d: 3.0, ring: K('TAKE'), rpad: 6 },
      { t: 9.8, d: 3.0, k: 'TAKE', text: 'la durée : 1 mesure', pos: 'bl' },
      { t: 13.0, d: 2.4, ring: stp(0), rect: true, rpad: 8, color: GRN },
      { t: 13.2, d: 2.4, dot: GRN, text: 'un trig REC sur le pas 1', pos: 'bl' },
      { t: 16.0, d: 3.4, text: 'la prise se dessine', sub: 'et recommence à chaque tour tant que le trig est là', pos: 'bl' },
      { t: 19.6, d: 3.6, ring: stp(0), rect: true, rpad: 8 },
      { t: 19.8, d: 3.6, text: 'trig retiré : la prise reste', pos: 'bl' },
      { t: 23.8, d: 3.4, ring: L.workRec.rnow, rect: true, rpad: 8 },
      { t: 24.0, d: 3.4, k: 'TAKE', text: 'une prise tout de suite, même à l’arrêt', pos: 'bl' },
    ] });

  // 4 — played back, sliced (marks of clip s4 minus 0.4)
  S.push({ id: 's4', dur: 54.4, clip: 's4', segs: [[0.4, 54.8]], chapter: '<b>●</b> REJOUER ET DÉCOUPER',
    cam: [{ t: 0, z: 1 }, { t: 0.6, box: knobsBlock, pad: 1.15, dur: 0.8 }, { t: 3.5, z: 1, dur: 0.8 }, { t: 18.0, box: union(W.screen, W.knobs.SLCE), pad: 1.08, dur: 0.9 },
      { t: 22.6, z: 1, dur: 0.8 }, { t: 25.9, box: union(W.screen, W.knobs.STRT), pad: 1.08, dur: 0.8 }, { t: 29.6, z: 1, dur: 0.8 },
      { t: 33.0, box: union(W.screen, W.knobs.MODE), pad: 1.08, dur: 0.8 }, { t: 36.4, z: 1, dur: 0.8 }, { t: 40.8, box: union(W.screen, W.knobs.TUNE), pad: 1.08, dur: 0.8 },
      { t: 44.6, z: 1, dur: 0.8 }, { t: 48.6, box: W.screen, pad: 1.15, zmax: 1.9, dur: 1.0 }],
    inset: [{ t: 18.5, d: 7.0, anim: 'slices', box: W.wave, n: 8 }],
    texts: [
      { t: 0.5, d: 2.4, ring: W.sideOpts[0], rect: true, rpad: 8 },
      { t: 0.6, d: 3.0, k: 'SIDE → PLAY', kc: RED, text: 'les pas posent des trigs PLAY', pos: 'bl' },
      { t: 3.9, d: 8.8, dot: RED, text: 'chaque trig PLAY rejoue la prise', pos: 'bl' },
      { t: 13.1, d: 2.8, ring: pad(W, 7), rect: true, rpad: 8 },
      { t: 13.3, d: 4.2, k: 'PAD 8 ↓', text: 'glisser vers le bas : piste coupée', sub: 'on n’entend plus que la RAM', pos: 'bl' },
      { t: 18.0, d: 2.6, ring: W.slceOpts[3], rect: true, rpad: 8 },
      { t: 18.2, d: 4.3, k: 'SLCE', text: 'la prise en 8 tranches égales', sub: 'OFF · 2 · 4 · 8 · 16', pos: 'bl' },
      { t: 22.7, d: 2.9, ring: stp(2), rect: true, rpad: 8, color: ORG },
      { t: 22.8, d: 3.0, text: 'double-clic sur un pas = p-lock', pos: 'bl' },
      { t: 26.0, d: 3.0, ring: W.knobs.STRT, rpad: 6 },
      { t: 26.1, d: 4.2, k: 'STRT', text: 'ce pas joue la tranche 5', sub: 'SL 5/8', pos: 'bl' },
      { t: 32.8, d: 3.0, ring: W.modeOpts[1], rect: true, rpad: 8 },
      { t: 33.0, d: 4.0, k: 'MODE', text: 'celui-ci à l’envers', sub: 'FWD · REV · LOOP · PING', pos: 'bl' },
      { t: 40.6, d: 3.4, ring: W.knobs.TUNE, rpad: 6 },
      { t: 40.8, d: 4.0, k: 'TUNE', text: 'celui-là une octave au-dessus', pos: 'bl' },
      { t: 48.8, d: 5.0, text: 'quatre notes de basse, un nouveau motif', pos: 'bl' },
    ] });

  // 5 — case 2: the mix resampled (clip s5, the run of mutes cut short: 0.4–18.4, then 27.6–46.4)
  S.push({ id: 's5', dur: 36.8, clip: 's5', segs: [[0.4, 18.4], [27.6, 46.4]], chapter: '<b style="color:#3FAE6A">●</b> CAS 2 · RÉÉCHANTILLONNER LE MIX',
    cam: [{ t: 0, z: 1 }, { t: 0.5, box: knobsBlock, pad: 1.15, dur: 0.8 }, { t: 7.6, z: 1, dur: 0.8 }, { t: 8.6, box: W.screen, pad: 1.15, zmax: 1.9, dur: 0.9 },
      { t: 12.0, z: 1, dur: 0.8 }, { t: 18.6, box: knobsBlock, pad: 1.15, dur: 0.8 }, { t: 21.4, box: W.screen, pad: 1.15, zmax: 1.9, dur: 0.9 },
      { t: 24.6, box: union(W.screen, W.knobs.DAC), pad: 1.08, dur: 0.8 }, { t: 30.4, box: union(W.screen, W.knobs.MODE), pad: 1.08, dur: 0.8 }],
    texts: [
      { t: 0.4, d: 2.6, ring: W.sideOpts[3], rect: true, rpad: 8, color: GRN },
      { t: 3.4, d: 4.0, ring: K('SRC'), rpad: 6 },
      { t: 3.5, d: 4.0, k: 'SRC = MAIN', text: 'tout ce que vous entendez', pos: 'bl' },
      { t: 8.0, d: 3.8, dot: GRN, text: 'une mesure de tout le mix', pos: 'bl' },
      { t: 12.4, d: 2.8, text: 'trig REC retiré : la prise reste', pos: 'bl' },
      { t: 15.2, d: 2.7, ring: union(pad(W, 0), pad(W, 1)), rect: true, rpad: 10 },
      { t: 15.3, d: 2.6, text: 'les autres pistes coupées', pos: 'bl' },
      { t: 18.7, d: 5.5, text: 'il ne reste que la RAM : elle rejoue votre beat', pos: 'bl' },
      { t: 24.6, d: 3.0, ring: W.dacOpts[3], rect: true, rpad: 8 },
      { t: 24.8, d: 5.0, k: 'DAC', text: 'SP-12 : le son d’un vieil échantillonneur', pos: 'bl' },
      { t: 30.5, d: 2.8, ring: W.modeOpts[1], rect: true, rpad: 8 },
      { t: 30.7, d: 5.4, k: 'MODE', text: 'REV : le beat à l’envers', pos: 'bl' },
    ] });

  // 6 — case 3: the RAM recording itself (clip s6 minus 0.4)
  S.push({ id: 's6', dur: 31.1, clip: 's6', segs: [[0.4, 31.5]], chapter: '<b style="color:#3FAE6A">●</b> CAS 3 · SE RÉÉCHANTILLONNER SOI-MÊME',
    cam: [{ t: 0, z: 1 }, { t: 0.5, box: knobsBlock, pad: 1.15, dur: 0.8 }, { t: 14.2, z: 1, dur: 0.8 }],
    inset: [{ t: 15.2, d: 10.4, anim: 'loop' }],
    texts: [
      { t: 3.2, d: 3.8, ring: K('SRC'), rpad: 6 },
      { t: 3.3, d: 3.8, k: 'SRC = T6', text: 'la piste s’enregistre elle-même', sub: 'après son filtre et son DAC', pos: 'bl' },
      { t: 7.3, d: 3.6, ring: K('OVDB'), rpad: 6 },
      { t: 7.4, d: 3.6, k: 'OVDB', text: '50 % : l’ancienne prise reste sous la nouvelle', pos: 'bl' },
      { t: 11.0, d: 3.4, ring: K('LEVL'), rpad: 6 },
      { t: 11.1, d: 3.4, k: 'LEVL', text: 'un peu plus bas : les couches ne s’emballent pas', pos: 'bl' },
      { t: 14.8, d: 10.6, dot: GRN, text: 'à chaque tour, une couche de plus, un peu plus abîmée', pos: 'tl' },
      { t: 26.3, d: 4.4, text: 'trig retiré quand le son vous plaît', pos: 'bl' },
    ] });

  // 7 — one track records, several play (clip s7: 0.4–2.0, 5.9–13.0, 15.3–20.0, 23.9–33.5)
  S.push({ id: 's7', dur: 23.0, clip: 's7', segs: [[0.4, 2.0], [5.9, 13.0], [15.3, 20.0], [23.9, 33.5]], chapter: '<b>●</b> UNE PISTE ENREGISTRE, PLUSIEURS JOUENT',
    cam: [{ t: 0, z: 1 }, { t: 4.3, box: knobsBlock, pad: 1.15, dur: 0.8 }, { t: 8.8, z: 1, dur: 0.6 }, { t: 13.5, box: knobsBlock, pad: 1.15, dur: 0.8 }, { t: 19.8, box: W.screen, pad: 1.15, zmax: 1.9, dur: 0.9 }],
    texts: [
      { t: 0.3, d: 1.6, ring: pad(W, 6), rect: true, rpad: 8 },
      { t: 1.8, d: 2.4, k: 'T7', text: 'piste 7 → RAM', pos: 'bl' },
      { t: 6.9, d: 2.4, ring: K('BUF'), rpad: 6 },
      { t: 7.0, d: 4.2, k: 'BUF = T6', text: 'jouer le tampon d’une autre piste', pos: 'bl' },
      { t: 9.0, d: 3.0, arrow: [pad(W, 5), pad(W, 6)], color: ORG },
      { t: 11.3, d: 2.0, dot: RED, text: 'ses propres trigs', pos: 'bl' },
      { t: 13.6, d: 3.1, k: 'SLCE', text: '16 tranches', pos: 'bl' },
      { t: 16.9, d: 3.0, k: 'TUNE', text: '−12 : une octave en dessous', pos: 'bl' },
      { t: 20.1, d: 2.7, text: 'une prise, deux pistes', pos: 'bl' },
    ] });

  // 8 — the input and the threshold (an animation)
  S.push({ id: 's8', dur: 18, anim: 'input', chapter: '<b>●</b> L’ENTRÉE ET LE SEUIL', audio: { clip: 'beat', segs: [[23.5, 41.5]], gain: 0.7 },
    texts: [
      { t: 1.0, d: 5.0, k: 'SRC = IN', text: 'micro, interface, ou l’entrée du plugin dans le DAW', pos: [190, 860] },
      { t: 6.4, d: 5.6, k: 'THRS', kc: ORG, text: 'la prise attend que le son dépasse le seuil', pos: [190, 860] },
      { t: 12.4, d: 5.2, k: 'MONI', text: 's’entendre à travers la piste', pos: [190, 860] },
    ] });

  // 9 — PRISM, a look (clip s9)
  S.push({ id: 's9', dur: 12.3, clip: 's9', segs: [[0.3, 12.6]], chapter: '<b>●</b> POUR ALLER PLUS LOIN : PRISM',
    cam: [{ t: 0, z: 1 }, { t: 0.4, box: knobsBlock, pad: 1.15, dur: 0.8 }, { t: 4.6, box: W.screen, pad: 1.15, zmax: 1.9, dur: 1.0 }],
    texts: [
      { t: 0.4, d: 2.8, ring: W.sideOpts[1], rect: true, rpad: 8 },
      { t: 0.5, d: 3.0, k: 'SIDE → OSC', text: 'les pages de PRISM', pos: 'bl' },
      { t: 3.7, d: 3.4, k: 'MIX', text: 'la prise rejouée par des oscillateurs', pos: 'bl' },
      { t: 7.4, d: 4.4, text: 'une batterie devient un nuage d’accords', sub: 'le sujet d’un prochain tuto', pos: 'bl' },
    ] });

  // 10 — the recap
  S.push({ id: 's10', dur: 16, bg: '#0b0c0b', anim: 'recap', audio: { clip: 'beat', segs: [[2.0, 18.0]], gain: 0.8 }, fadeOut: 1.2,
    texts: [
      { t: 0.6, d: 15, big: true, text: 'EN RÉSUMÉ', y: 230, font: "900 96px/1 'Big Shoulders Display', sans-serif" },
      { t: 1.6, d: 14, big: true, text: '<span style="color:#3FAE6A">●</span> REC enregistre · <span style="color:#E9472B">●</span> PLAY rejoue', y: 400, font: "600 52px/1.2 'Saira', sans-serif" },
      { t: 3.6, d: 12, big: true, text: '<span style="color:#F28A1E">SRC</span> IN · MAIN · T1–T8 — <span style="color:#F28A1E">TAKE</span> la durée', y: 500, font: "600 52px/1.2 'Saira', sans-serif" },
      { t: 5.6, d: 10, big: true, text: '<span style="color:#F28A1E">SLCE + STRT</span> découper, rejouer par tranche', y: 600, font: "600 52px/1.2 'Saira', sans-serif" },
      { t: 7.6, d: 8, big: true, text: '<span style="color:#F28A1E">OVDB</span> empiler · <span style="color:#F28A1E">BUF</span> partager une prise', y: 700, font: "600 52px/1.2 'Saira', sans-serif" },
      { t: 9.6, d: 6, big: true, text: 'vos prises sont gardées avec le projet', y: 800, font: "500 44px/1.2 'Saira', sans-serif", color: '#b9bab4' },
    ] });

  const TL = { fps: 30, scenes: S };
  if (typeof window !== 'undefined') window.TIMELINE = TL; else module.exports = TL;
})();
