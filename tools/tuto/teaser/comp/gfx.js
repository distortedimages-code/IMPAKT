// the teaser's little animations: drawn from the time alone, one call per frame
(function () {
  const NS = 'http://www.w3.org/2000/svg', SW = 1920, SH = 1080, BEAT = 0.5;
  const RED = '#E9472B', ORG = '#F28A1E', YEL = '#E2B414', GRN = '#3FAE6A', SOFT = '#f2f2ee', INK = '#121312';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const expo = u => u >= 1 ? 1 : 1 - Math.pow(2, -10 * u);
  const smooth = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  const hash = n => { let x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  const WAVE = [332, 239, 952, 132];                  // the take on the machine's screen (frame px)
  const PERM = [0, 0, 6, 3, 4, 4, 14, 7, 8, 1, 10, 10, 12, 15, 13, 2], REV = [6, 13], TUNE = { 9: '+12', 14: '−12' };
  const G = window.GFX = {};

  // a waveform as bars (an envelope of the real sound), drawn up to p
  function bars(ctx, env, x, y, w, h, p, color, head) {
    const n = env.length, bw = w / n;
    ctx.fillStyle = color;
    for (let i = 0; i < Math.floor(n * p); i++) { const a = Math.max(2, env[i] * h / 2); ctx.fillRect(x + i * bw + 1, y - a, Math.max(1.5, bw - 3), 2 * a); }
    if (head && p > 0 && p < 1) { ctx.fillStyle = RED; ctx.fillRect(x + w * p - 3, y - h / 2 - 20, 6, h + 40); }
  }

  // the opening: a take being drawn in the dark, its head in red
  G.intro = ({ ctx, u }) => {
    const env = ASSETS.env['23'], p = clamp(u / 2, 0, 1);
    bars(ctx, env, 160, 820, 1600, 150, p, u < 2 ? '#4a4c47' : '#2c2d2a', true);
  };

  // sixteen slices of the take on screen, moved into the order the steps play them; the one playing lifted in red
  G.slices = async ({ ctx, u, c, img, frameAt }) => {
    const im = await img(frameAt(c));
    const n = 16, gap = 8, x0 = 150, wT = (1620 - (n - 1) * gap) / n, sw = WAVE[2] / n, hT = WAVE[3] * wT / sw * 0.9, y0 = 600;
    const step = Math.floor(u * 4) % 16;
    const k = smooth(clamp((u - 0.35) / 0.9, 0, 1));
    ctx.save();
    for (let i = 0; i < n; i++) {
      const s = PERM[i], xs = x0 + s * (wT + gap), xd = x0 + i * (wT + gap);
      const ki = smooth(clamp((u - 0.35 - i * 0.025) / 0.8, 0, 1));
      const x = xs + (xd - xs) * ki, lift = i === step && k > 0.95 ? -26 : 0;
      ctx.save(); ctx.translate(x + wT / 2, y0 + lift);
      if (REV.includes(i) && ki > 0.5) ctx.scale(-1, 1);
      ctx.fillStyle = '#0f100f'; ctx.fillRect(-wT / 2, -hT / 2, wT, hT);
      ctx.drawImage(im, WAVE[0] + s * sw, WAVE[1], sw, WAVE[3], -wT / 2, -hT / 2, wT, hT);
      ctx.restore();
      if (i === step && k > 0.95) { ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.strokeRect(x - 3, y0 + lift - hT / 2 - 3, wT + 6, hT + 6); }
      // the step under it, and what it plays
      ctx.font = "400 24px 'Silkscreen'"; ctx.textAlign = 'center'; ctx.fillStyle = i === step && k > 0.95 ? RED : '#c9cac5';
      ctx.fillText(String(i + 1), xd + wT / 2, y0 + hT / 2 + 48);
      if (k > 0.95 && (REV.includes(i) || TUNE[i])) { ctx.fillStyle = YEL; ctx.fillText(REV.includes(i) ? 'REV' : TUNE[i], xd + wT / 2, y0 - hT / 2 - 22); }
    }
    ctx.restore();
  };

  // reversed: chevrons running right to left
  G.arrows = ({ gx, u }) => {
    for (let k = 0; k < 3; k++) {
      const p = ((u * 0.9 + k / 3) % 1), x = 1900 - p * 2100, a = Math.sin(Math.PI * p);
      el('path', { d: `M${x} 885 l88 -108 h62 l-88 108 l88 108 h-62 z`, fill: RED, opacity: 0.9 * a }, gx);
    }
  };

  // the stack: the take on screen, n layers deep, each one a little further back
  G.stack = async ({ ctx, u, g, c, img, frameAt }) => {
    const im = await img(frameAt(c)), n = g.n || 2;
    const w = 1300, h = WAVE[3] * w / WAVE[2] * 1.15, cx = SW / 2 - 120, cy = 560;
    const f = u - Math.floor(u), bump = Math.exp(-f * BEAT / 0.08);
    for (let k = n - 1; k >= 0; k--) {
      const off = k * 46 * (1 + 0.15 * bump), sc = 1 - k * 0.06;
      const x = cx - w * sc / 2 + off, y = cy - h * sc / 2 - off;
      ctx.globalAlpha = k === 0 ? 1 : 0.75 - k * 0.12;
      ctx.fillStyle = '#0f100f'; ctx.fillRect(x - 10, y - 10, w * sc + 20, h * sc + 20);
      ctx.drawImage(im, WAVE[0], WAVE[1], WAVE[2], WAVE[3], x, y, w * sc, h * sc);
      ctx.strokeStyle = k === 0 ? RED : '#55574f'; ctx.lineWidth = 5; ctx.strokeRect(x - 10, y - 10, w * sc + 20, h * sc + 20);
    }
    ctx.globalAlpha = 1;
  };

  // PRISM: oscillators as lines rising from the floor; with stairs, they jump on each sixteenth, on a scale
  G.prism = ({ gx, u, g }) => {
    const n = 22, a = clamp((u - (g.b || 0)) / 0.5, 0, 1) * (g.a == null ? 0.9 : g.a);
    const step = g.stairs ? Math.floor(u * 4) : Math.floor(u * 1.5);
    for (let i = 0; i < n; i++) {
      const deg = [0, 1, 3, 5, 7, 8, 10][Math.floor(hash(i * 3.1 + step * 0.37) * 7)];
      const x = 150 + (i + deg / 12) * (1620 / n);
      const hgt = (0.25 + 0.75 * hash(i * 7.7 + step * 1.3)) * 520 * a;
      const col = i % 3 === 0 ? RED : i % 3 === 1 ? ORG : YEL;
      el('line', { x1: x, x2: x, y1: 1040, y2: 1040 - hgt, stroke: col, 'stroke-width': 7, 'stroke-linecap': 'round', opacity: 0.9 }, gx);
      el('circle', { cx: x, cy: 1040 - hgt, r: 9, fill: col }, gx);
    }
  };

  // the end: the take drawn once more under the name, the logo
  G.endcard = ({ ctx, gx, u }) => {
    const env = ASSETS.env['29'];
    bars(ctx, env, 260, 905, 1400, 70, clamp(u / 1.5, 0, 1), '#3a3c38', false);
    const a = expo(clamp((u - 1.0) / 0.4, 0, 1));
    if (a > 0) {
      const holder = document.createElementNS(NS, 'g');
      holder.setAttribute('transform', `translate(${SW / 2 - 170} ${985 - 10 * (1 - a)}) scale(0.5)`); holder.setAttribute('opacity', a);
      holder.innerHTML = ASSETS.logo.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
      holder.setAttribute('color', SOFT); holder.setAttribute('fill', SOFT);
      // the logo's own viewBox is 39 47.3 679.2 123.5: put it at the origin
      const inner = document.createElementNS(NS, 'g'); inner.setAttribute('transform', 'translate(-39 -47.3)'); while (holder.firstChild) inner.appendChild(holder.firstChild); holder.appendChild(inner);
      gx.appendChild(holder);
    }
  };

  // scanlines over a pixelated picture
  G.scan = ({ ctx }) => { ctx.fillStyle = 'rgba(0,0,0,.22)'; for (let y = 0; y < SH; y += 6) ctx.fillRect(0, y, SW, 2); };
})();
