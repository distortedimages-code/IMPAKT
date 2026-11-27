# the HALO capture on the transport's grid (80 BPM): the visual grid from the step playhead in the frames, the audio grid
# from the take matched against the offline render, cross-checked on the kicks at the end; per-bar levels; the chords
import json, sys, numpy as np, wave
from PIL import Image
from scipy.signal import fftconvolve, butter, sosfilt
clip = sys.argv[1] if len(sys.argv) > 1 else 'clips/perf'
BAR, STEP = 3.0, 3.0 / 16
m = json.load(open(clip + '/clip.json'))
L = json.load(open('../ram/layout.json'))['work']['steps']
F = sorted(m['frames'], key=lambda f: f['t'])
def ph(fn):
    a = np.asarray(Image.open(clip + '/f/' + fn).convert('L')).astype(float); sc = []
    for (x, y, w, h) in L:
        ring = np.concatenate([a[y+1:y+4, x+8:x+w-8].ravel(), a[y+h-4:y+h-1, x+8:x+w-8].ravel(), a[y+8:y+h-8, x+1:x+4].ravel(), a[y+8:y+h-8, x+w-4:x+w-1].ravel()])
        sc.append(ring.mean())
    sc = np.array(sc); return int(np.argmin(sc)), np.median(sc) - sc.min()
# visual: step changes over a stretch on the PLAY-like layout (CHORD side, bars 2..7)
res = [(f['t'],) + ph(f['n']) for f in F if 4 <= f['t'] <= 20]
ok = [r for r in res if r[2] > 40]; est = []
for a_, b_ in zip(ok, ok[1:]):
    if (b_[1] - a_[1]) % 16 == 1: est.append(((a_[0] + b_[0]) / 2, b_[1]))
pb = np.array(m['bars']); P0 = pb[0]
v = np.array([t - STEP * i - BAR * round((t - STEP * i - P0) / BAR) for t, i in est])
V0 = float(np.median(v))
print(f'visual grid: bar 0 at clip {V0:.4f}  ({len(est)} step changes, spread p10/p90 {np.round(np.percentile(v - V0, [10, 90]) * 1000)} ms)  page bar 0 at {P0:.3f}')
# audio
w = wave.open(clip + '/' + m['audio']['file']); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32).reshape(-1, 2).mean(axis=1) / 32768
wr = wave.open('perf_h.wav'); ref = np.frombuffer(wr.readframes(wr.getnframes()), dtype=np.int16).astype(np.float32).reshape(-1, 2).mean(axis=1) / 32768
r = ref[:sr * 6]; c = x[:sr * 12]; cc = fftconvolve(c, r[::-1], mode='valid'); k0 = int(np.argmax(cc)); a0 = k0 / sr
corr = cc[k0] / np.sqrt((r ** 2).sum() * (c[k0:k0 + len(r)] ** 2).sum())
A0 = a0 + m['audio']['at']
print(f'audio grid: transport start in the audio at {a0:.4f}s (match {corr:.2f}) -> clip {A0:.4f};  visual - audio = {1000 * (V0 - A0):.0f} ms')
# kicks at the end (step 0 of bars 19..22) in clip time by the audio
lo = np.abs(sosfilt(butter(2, 120, 'low', fs=sr, output='sos'), x))
for b in (19, 20, 21, 22):
    t = A0 + BAR * b; i0 = int((t - 0.1 - m['audio']['at']) * sr); seg = lo[i0:i0 + int(0.25 * sr)]
    if len(seg): print(f'  kick bar {b}: {1000 * ((np.argmax(seg > 0.5 * seg.max()) / sr) - 0.1):.0f} ms from the audio grid')
for b in range(23):
    c0 = A0 + BAR * b; i0 = int((c0 - m['audio']['at']) * sr); s = x[i0:i0 + int(BAR * sr)]
    if len(s) < 100: break
    names = [nm for nm, t in m['marks'].items() if c0 <= t < c0 + BAR]
    ch = [n for t, n in m.get('chords', []) if V0 + BAR * b <= t < V0 + BAR * (b + 1)]
    print(f"bar {b:2d} clip {c0:6.2f} rms {10 * np.log10((s ** 2).mean() + 1e-12):6.1f}  {' '.join(ch):28s} {','.join(names)}")
json.dump({'V0': V0, 'A0': A0, 'av': V0 - A0}, open(clip + '/grid.json', 'w'))
