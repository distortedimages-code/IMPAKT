// offline render of the song through the real engine (the page's WebAssembly), with a performance: ops at given times.
// usage: node off.js perf.js out.wav   (perf.js exports { dur, events: (P, G, mid) => [[sec, op], ...] })
// prints, per bar: RMS, peak, the low share (< 150 Hz) and a brightness figure, so the sound can be judged without ears
const fs = require('fs'), path = require('path');
const ROOT = '/home/claude/impakt';
const SR = 48000, BAR = 2;   // 120 BPM
const perf = require(path.resolve(process.argv[2]));
const out = process.argv[3] || 'off.wav';
const ops0 = JSON.parse(fs.readFileSync(path.join(__dirname, perf.ops || 'state.ops.json')));
const { P, G } = JSON.parse(fs.readFileSync(path.join(__dirname, 'pg.json')));
const mid = (i, n) => (i + 0.5) / n;
const x = new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync(path.join(ROOT, 'web/impakt-simd.wasm'))), {}).exports;
x.sk_init(SR);
function apply(o) {
  switch (o[0]) {
    case 'p': x.sk_set_param(o[1], o[2], o[3]); break;
    case 'trig': x.sk_set_trig(o[1], o[2], o[3]); break;
    case 'lock': x.sk_set_lock(o[1], o[2], o[3], o[4]); break;
    case 'clrl': x.sk_clear_locks(o[1], o[2]); break;
    case 'rat': x.sk_set_ratchet(o[1], o[2], o[3]); break;
    case 'len': x.sk_set_len(o[1], o[2]); break;
    case 'spd': x.sk_set_speed(o[1], o[2]); break;
    case 'mute': x.sk_set_mute(o[1], o[2]); break;
    case 'g': x.sk_set_global(o[1], o[2]); break;
    case 'play': x.sk_set_play(o[1]); break;
    case 'reset': x.sk_reset(); break;
    case 'scale': x.sk_set_scale(o[1]); break;
    case 'qtrk': x.sk_set_qtrk(o[1], o[2]); break;
    case 'rec': x.sk_set_rec(o[1], o[2], o[3]); break;
    case 'tlk': x.sk_set_tlk(o[1], o[2], o[3]); break;
    case 'rnow': x.sk_ram_start(o[1]); break;
    case 'rclr': x.sk_ram_clear(o[1]); break;
    case 'pcur': if (x.sk_pat_cur) x.sk_pat_cur(o[1]); break;
    case 'pall': if (x.sk_pat_all) x.sk_pat_all(); break;
    case 'epat': if (x.sk_pat_edit) x.sk_pat_edit(o[1]); break;
    case 'pchg': if (x.sk_pat_chg) x.sk_pat_chg(o[1]); break;
    case 'pchn': if (x.sk_pat_chainlen) x.sk_pat_chainlen(o[1]); break;
    default: console.log('op?', o[0]);
  }
}
ops0.forEach(apply);
const ev = perf.events(P, G, mid).sort((a, b) => a[0] - b[0]);
const N = Math.round(perf.dur * SR), L = new Float32Array(N), R = new Float32Array(N);
const ol = new Float32Array(x.memory.buffer, x.sk_out_l(), 4096), or = new Float32Array(x.memory.buffer, x.sk_out_r(), 4096);
let k = 0;
for (let i = 0; i < N; i += 128) {
  while (k < ev.length && ev[k][0] * SR <= i) apply(ev[k++][1]);
  x.sk_process(128);
  const n = Math.min(128, N - i);
  L.set(ol.subarray(0, n), i); R.set(or.subarray(0, n), i);
}
// the WAV (16-bit stereo)
const buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVE', 8); buf.write('fmt ', 12); buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
let nan = 0;
for (let i = 0; i < N; i++) { for (const [c, a] of [[0, L], [1, R]]) { let v = a[i]; if (!isFinite(v)) { nan++; v = 0; } buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(v * 32767))), 44 + i * 4 + c * 2); } }
fs.writeFileSync(out, buf);
// per bar: RMS, peak, low share, brightness (share above 3 kHz) through one-pole splits
const lines = [];
const marks = (perf.marks || []).slice();
for (let b = 0; b * BAR < perf.dur - 0.01; b++) {
  const i0 = Math.round(b * BAR * SR), i1 = Math.min(N, Math.round((b + 1) * BAR * SR));
  let s2 = 0, pk = 0, lo = 0, hi = 0, lp = 0, lp2 = 0;
  const al = 1 - Math.exp(-2 * Math.PI * 150 / SR), ah = 1 - Math.exp(-2 * Math.PI * 3000 / SR);
  for (let i = i0; i < i1; i++) {
    const v = (L[i] + R[i]) / 2; s2 += v * v; pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i]));
    lp += al * (v - lp); lp2 += ah * (v - lp2); lo += lp * lp; const h = v - lp2; hi += h * h;
  }
  const rms = 10 * Math.log10(s2 / (i1 - i0) + 1e-12), name = marks.filter(m => m[0] >= b * BAR && m[0] < (b + 1) * BAR).map(m => m[1]).join(',');
  lines.push(`bar ${String(b).padStart(2)} ${(b * BAR).toFixed(0).padStart(3)}s  rms ${rms.toFixed(1).padStart(6)}  pk ${(20 * Math.log10(pk + 1e-9)).toFixed(1).padStart(6)}  low ${(100 * lo / (s2 + 1e-12)).toFixed(0).padStart(3)}%  hi ${(100 * hi / (s2 + 1e-12)).toFixed(0).padStart(3)}%  ${name}`);
}
console.log(lines.join('\n') + (nan ? `\nNaN: ${nan}` : ''));
