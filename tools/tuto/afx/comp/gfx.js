// the AFX teaser's graphics, drawn on the canvas (so the glitches that follow tear them too): the machines' own logos
// full screen (slammed, strobed, in a grid, coming calmly into focus), the IMPAKT wordmark at the end. From the time alone.
(function () {
  const SW = 1920, SH = 1080;
  const RED = '#E9472B', ORG = '#F28A1E', YEL = '#E2B414', GRN = '#3FAE6A', SOFT = '#f2f2ee', INK = '#121312', PAPER = '#dadcdb';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, u) => a + (b - a) * u;
  const expo = u => u >= 1 ? 1 : 1 - Math.pow(2, -10 * u);
  const smooth = u => { u = clamp(u, 0, 1); return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  const hash = n => { let x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const M = ASSETS.mach;
  const G = window.GFX = {};
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  // every glyph rasterised once, white, 640 px; the wordmark 2400 px wide
  const GL = {}, LS = 640;
  const toImg = async (svg, w, h) => { const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await im.decode(); const c = mk(w, h); c.getContext('2d').drawImage(im, 0, 0, w, h); return c; };
  let WM = null; const WMW = 2400, WMH = Math.round(2400 * 123.5 / 679.2);
  G.ready = (async () => {
    for (const m of Object.keys(M)) GL[m] = await toImg(M[m].svg.replace(/^<svg[^>]*>/, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="${LS}" height="${LS}" fill="#fff" style="color:#fff">`), LS, LS);
    WM = await toImg(ASSETS.logo.replace(/^<svg /, `<svg width="${WMW}" height="${WMH}" style="color:#fff" `).replace(/fill="currentColor"/g, 'fill="#fff"'), WMW, WMH);
  })();
  // a white bitmap in a colour (cached)
  const tints = new Map();
  function tint(key, src, color) {
    const k = key + color; if (tints.has(k)) return tints.get(k);
    const c = mk(src.width, src.height), g = c.getContext('2d'); g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height);
    tints.set(k, c); if (tints.size > 200) tints.delete(tints.keys().next().value); return c;
  }
  function rrect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  // a machine's logo: its glyph, optionally on its rounded tile as the page draws it, its name and kana below
  function logo(ctx, m, cx, cy, size, o = {}) {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(o.s || 1, o.s || 1); ctx.globalAlpha = o.op == null ? 1 : o.op;
    if (o.blur > 0.3) ctx.filter = `blur(${o.blur}px)`;
    if (o.tile) { ctx.fillStyle = o.tile; rrect(ctx, -size * 0.62, -size * 0.62, size * 1.24, size * 1.24, size * 0.2); ctx.fill(); }
    ctx.drawImage(tint('m' + m, GL[m], o.color || SOFT), -size / 2, -size / 2, size, size);
    if (o.name) {
      const ns = o.nameSize || size * 0.36, y = size * 0.62 + (o.tile ? size * 0.4 : size * 0.3) + ns * 0.72;
      ctx.fillStyle = o.nameColor || o.color || SOFT; ctx.textAlign = 'center'; ctx.font = `900 ${ns}px 'Big Shoulders Display'`; ctx.fillText(M[m].id, 0, y);
      if (o.kana) { ctx.globalAlpha *= 0.8; ctx.font = `600 ${ns * 0.3}px 'Saira'`; ctx.fillText(M[m].kana.split('').join(' '), 0, y + ns * 0.5); }
    }
    ctx.restore();
  }
  G.logoAt = logo;
  const full = (ctx, color) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = color; ctx.fillRect(0, 0, SW, SH); ctx.restore(); };

  // one logo slammed full screen: from big to its place in a few frames, on its colour; its name below
  G.slam = ({ ctx, u, g, BEAT }) => {
    const tau = (u - g.b) * BEAT, e = expo(clamp(tau / 0.1, 0, 1));
    if (g.bg) full(ctx, g.bg);
    const sz = g.size || 430, jx = tau < 0.1 ? (hash(Math.floor(tau * 60)) - .5) * 36 : 0;
    logo(ctx, g.m, SW / 2 + jx + (g.x || 0), g.y || 420, sz, { s: lerp(1.9, 1, e), color: g.color || SOFT, tile: g.tile, name: g.name !== false, kana: true, nameColor: g.nameColor, nameSize: g.nameSize || 150, blur: (1 - e) * 14 });
  };
  // the kick alone: its logo full screen, breathing on each hit (a jump in size that falls back), a ring going out
  G.kick = ({ ctx, u, g, BEAT }) => {
    if (g.bg) full(ctx, g.bg);
    const hits = g.hits || [0], q = ((u % 4) + 4) % 4;
    let dt = 1e9, k = 0; for (const h of hits) { const d = q - h; if (d >= 0 && d < dt) { dt = d; k = h; } }
    const t = dt * BEAT, hit = Math.exp(-t / 0.12), first = u - g.b < 0.12;
    const sz = g.size || 430, cy = g.y || 420;
    // the ring: from the logo outwards, fading
    if (t < 0.6) { ctx.save(); ctx.strokeStyle = g.color || SOFT; ctx.globalAlpha = 0.35 * (1 - t / 0.6); ctx.lineWidth = 10 * (1 - t / 0.6) + 2; ctx.beginPath(); ctx.arc(SW / 2, cy, sz * 0.62 + t * 1400, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
    const jx = t < 0.06 ? (hash(Math.floor(u * 97) + k) - .5) * 24 : 0;
    logo(ctx, g.m, SW / 2 + jx, cy, sz, { s: 1 + (first ? 0.3 : 0.12) * hit, color: g.color || SOFT, name: g.name !== false, kana: true, nameSize: g.nameSize || 150, blur: first ? hit * 10 : 0 });
  };
  // a run of logos, one on each given beat: [beat, machine, background, colour]
  G.strobe = ({ ctx, u, g, BEAT }) => {
    let cur = null; for (const s of g.seq) if (u >= s[0]) cur = s;
    if (cur) G.slam({ ctx, u, BEAT, g: { b: cur[0], m: cur[1], bg: cur[2], color: cur[3], size: g.size, y: g.y, nameSize: g.nameSize, name: g.name } });
  };
  // all the machines in a grid, lit one after another (and at random), shaking: the peak
  G.grid = ({ ctx, u, g }) => {
    if (g.bg) full(ctx, g.bg);
    const order = ASSETS.order, cols = 8, cw = 200, ch = 164, x0 = SW / 2 - (cols - 1) * cw / 2, y0 = SH / 2 - 5 * ch / 2;
    const k = Math.floor(u * (g.rate || 8)), jit = g.shake || 0;
    order.forEach((m, i) => {
      const cx = x0 + (i % cols) * cw + (hash(k * 3 + i) - .5) * jit, cy = y0 + Math.floor(i / cols) * ch + (hash(k * 5 + i) - .5) * jit;
      const lit = (k % order.length) === i || hash(k * 31 + i * 7) > (g.thr || 0.86);
      logo(ctx, m, cx, cy, 74, { tile: lit ? (g.hot || RED) : '#272826', color: lit ? SOFT : '#8d8e89' });
    });
  };
  // the calm one: a logo coming slowly into focus, breathing, fading
  G.calm = ({ ctx, u, g }) => {
    const a = smooth((u - g.b) / (g.fin || 2)) * (1 - smooth((u - (g.b + g.d - (g.fout || 2))) / (g.fout || 2)));
    if (a <= 0.001) return;
    if (g.bg) { ctx.save(); ctx.globalAlpha = g.bgA != null ? g.bgA * a : a; ctx.fillStyle = g.bg; ctx.fillRect(0, 0, SW, SH); ctx.restore(); }
    const s = lerp(0.95, 1.05, smooth((u - g.b) / g.d)), bl = (1 - smooth((u - g.b) / (g.fin || 2))) * (g.blur || 0);
    logo(ctx, g.m, SW / 2, g.y || 440, g.size || 400, { s, color: g.color || ORG, op: a, name: g.name, nameColor: g.nameColor, nameSize: g.nameSize || 110, kana: true, blur: bl });
  };
  // the ratchets drawn over their steps: n little bars, coming faster and faster (CURV)
  G.ratchet = ({ ctx, u, g, X }) => {
    for (const r of g.list) {
      if (u < r.b) continue;
      const bx = r.box, x = bx[0] * X.s + X.tx, y = bx[1] * X.s + X.ty, w = bx[2] * X.s;
      const p = clamp((u - r.b) / (r.d || 0.25), 0, 1);
      ctx.fillStyle = r.color || RED;
      for (let i = 0; i < r.n; i++) { const q = 1 - Math.pow(1 - i / r.n, 1.8); if (q > p + 1e-6) break; ctx.fillRect(x + q * w * 0.92, y - 58, Math.max(6, w / r.n * 0.5), 40); }
    }
  };
  // the end: the IMPAKT wordmark, assembled from slices that slide in and settle; the line below; the dash
  G.wordmark = ({ ctx, u, g, BEAT }) => {
    if (g.bg) full(ctx, g.bg);
    const W = g.w || 1240, H = W * WMH / WMW, x0 = SW / 2 - W / 2, y0 = (g.y || 450) - H / 2;
    const n = 11, tau = (u - g.b) * BEAT, col = g.color || INK, src = tint('wm', WM, col);
    for (let i = 0; i < n; i++) {
      const st = 0.05 * ((i * 7) % n), e = expo(clamp((tau - st) / 0.9, 0, 1)); if (e <= 0.001) continue;
      const dx = (1 - e) * (i % 2 ? 1 : -1) * (600 + 500 * hash(i)) + (tau < 1.0 ? (hash(Math.floor(tau * 24) * 7 + i) - .5) * 60 * (1 - e) : 0);
      const sy = WMH * i / n, sh = WMH / n + 1;
      ctx.globalAlpha = clamp(e * 3, 0, 1); ctx.drawImage(src, 0, sy, WMW, sh, x0 + dx, y0 + H * i / n, W, H / n + 1);
    }
    ctx.globalAlpha = 1;
    // a breath of light across it once settled
    const k = clamp((tau - 1.2) / 1.6, 0, 1);
    if (k > 0 && k < 1 && g.sheen !== false) { ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, W, H); ctx.clip(); const gx = x0 - 300 + (W + 600) * smooth(k); const gr = ctx.createLinearGradient(gx - 160, 0, gx + 160, 0); gr.addColorStop(0, 'rgba(242,138,30,0)'); gr.addColorStop(0.5, 'rgba(242,138,30,.55)'); gr.addColorStop(1, 'rgba(242,138,30,0)'); ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = gr; ctx.fillRect(x0, y0, W, H); ctx.restore(); }
    const tl = g.line || '8-TRACK DRUM SYNTHESIZER', la = g.lineAt || 1.3, nk = clamp(Math.floor((tau - la) * 22), 0, tl.length);
    if (nk > 0) {
      ctx.font = "800 44px 'Saira'"; ctx.textAlign = 'left'; ctx.fillStyle = col;
      const sp = 0.2 * 44, widthOf = s => { let w = 0; for (const ch of s) w += ctx.measureText(ch).width + sp; return w - sp; };
      const fullW = widthOf(tl), dashW = 110, tx = SW / 2 - (fullW + 40 + dashW) / 2, ty = y0 + H + 110;
      let x = tx; for (const ch of tl.slice(0, nk)) { ctx.fillText(ch, x, ty); x += ctx.measureText(ch).width + sp; }
      const e = expo(clamp((tau - la - tl.length / 22) / 0.35, 0, 1));
      if (e > 0) { const dx = tx + fullW + 40; ctx.fillStyle = g.dash || RED; ctx.beginPath(); ctx.moveTo(dx + 12, ty - 30); ctx.lineTo(dx + 12 + dashW * e, ty - 30); ctx.lineTo(dx + dashW * e, ty - 4); ctx.lineTo(dx, ty - 4); ctx.closePath(); ctx.fill(); }
    }
  };
  // the end, dark: the IMPAKT wordmark glitching in rhythm — on each hit (g.hits, beats in the bar, every bar; g.extra,
  // beats of the scene) it tears into bands that jump sideways, splits into red and cyan, jumps in size; between hits it
  // is whole. Assembled from its slices at g.b; the line typed below once settled. g.clean: from this beat on, no more
  // tearing (the last hit's tail)
  G.wmglitch = ({ ctx, u, g, BEAT }) => {
    if (g.bg) full(ctx, g.bg);
    const W = g.w || 1240, H = W * WMH / WMW, cx = SW / 2, cy = g.y || 460, x0 = cx - W / 2, y0 = cy - H / 2;
    const col = g.color || SOFT, src = tint('wm', WM, col), tau = (u - g.b) * BEAT;
    const hits = []; for (let bar = Math.floor(g.b / 4) * 4; bar <= u; bar += 4) for (const h of g.hits || []) hits.push(bar + h);
    for (const h of g.extra || []) hits.push(h);
    let last = -1e9, idx = 0; hits.forEach((h, i) => { if (h <= u && h >= g.b && h > last) { last = h; idx = i; } });
    const dt = (u - last) * BEAT, clean = g.clean != null && u >= g.clean;
    const k = clean ? 0 : Math.exp(-dt / (g.tau || 0.11)), ks = k > 0.04 ? k : 0;
    // the assembly: slices sliding in (the first beat)
    const asm = expo(clamp(tau / 0.45, 0, 1));
    const n = 13, seed = Math.floor(last * 16) * 7 + idx;
    const s = 1 + 0.07 * ks;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-cx, -cy);
    const band = (img, dxAll, alpha, op) => {
      ctx.globalAlpha = alpha; ctx.globalCompositeOperation = op || 'source-over';
      for (let i = 0; i < n; i++) {
        const sy = WMH * i / n, sh = WMH / n + 1;
        let dx = dxAll;
        if (asm < 1) dx += (1 - asm) * (i % 2 ? 1 : -1) * (700 + 400 * hash(i));
        if (ks) { const r = hash(seed * 13 + i); if (r > 0.45) dx += (hash(seed * 29 + i * 3) - .5) * 2 * 260 * ks * (r > 0.85 ? 2 : 1); }
        const dy = ks && hash(seed * 17 + i) > 0.9 ? (hash(seed + i) - .5) * 40 * ks : 0;
        ctx.drawImage(img, 0, sy, WMW, sh, x0 + dx, y0 + H * i / n + dy, W, H / n + 1);
      }
    };
    if (ks) { band(tint('wm', WM, g.c1 || RED), -34 * ks, 0.85, 'source-over'); band(tint('wm', WM, g.c2 || '#33d0d6'), 34 * ks, 0.7, 'source-over'); }
    band(src, 0, clamp(asm * 3, 0, 1));
    ctx.restore(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    // a hit's thin white bars across the screen
    if (ks > 0.3) { ctx.fillStyle = col; for (let i = 0; i < 3; i++) { if (hash(seed * 5 + i) > 0.55) ctx.fillRect(0, hash(seed * 11 + i) * SH, SW, 2 + 8 * hash(seed * 3 + i)); } }
    // the line, typed once settled; the dash
    const tl = g.line || '8-TRACK DRUM SYNTHESIZER', la = g.lineAt || 1.0, nk = clamp(Math.floor((tau - la) * 22), 0, tl.length);
    if (nk > 0) {
      ctx.save(); ctx.font = "800 44px 'Saira'"; ctx.textAlign = 'left'; ctx.fillStyle = col;
      const sp = 0.2 * 44, widthOf = t => { let w = 0; for (const ch of t) w += ctx.measureText(ch).width + sp; return w - sp; };
      const fullW = widthOf(tl), dashW = 110, tx = SW / 2 - (fullW + 40 + dashW) / 2 + (ks > 0.5 ? (hash(seed) - .5) * 30 : 0), ty = y0 + H + 110;
      let x = tx; for (const ch of tl.slice(0, nk)) { ctx.fillText(ch, x, ty); x += ctx.measureText(ch).width + sp; }
      const e = expo(clamp((tau - la - tl.length / 22) / 0.35, 0, 1));
      if (e > 0) { const dx = tx + fullW + 40; ctx.fillStyle = g.dash || RED; ctx.beginPath(); ctx.moveTo(dx + 12, ty - 30); ctx.lineTo(dx + 12 + dashW * e, ty - 30); ctx.lineTo(dx + dashW * e, ty - 4); ctx.lineTo(dx, ty - 4); ctx.closePath(); ctx.fill(); }
      ctx.restore();
    }
  };
  // scanlines; a full-screen colour
  G.scan = ({ ctx }) => { ctx.fillStyle = 'rgba(0,0,0,.18)'; for (let y = 0; y < SH; y += 6) ctx.fillRect(0, y, SW, 2); };
  G.fill = ({ ctx, g }) => full(ctx, g.color);
})();
