# an AFX take on the transport's grid (160 BPM): the visual grid from the step playhead in the frames (the bar start that
# best explains every frame's lit step), the audio grid from the take matched against the offline render; per-bar levels
import os
BPM = float(os.environ.get('BPM', 135)); BARL = 240 / BPM   # a bar in seconds (BPM=160 for the first versions)
import json, sys, numpy as np
import scipy.io.wavfile as wv
from PIL import Image
from scipy.signal import fftconvolve, butter, sosfilt
clip, ref = sys.argv[1], sys.argv[2]
BAR, STEP = BARL, BARL / 16
m = json.load(open(clip + '/clip.json'))
L = json.load(open('../tuto/layout.json'))['top']['steps']
F = sorted(m['frames'], key=lambda f: f['t'])
def ph(fn):
    a = np.asarray(Image.open(clip + '/f/' + fn).convert('L')).astype(float); sc = []
    for (x, y, w, h) in L:
        ring = np.concatenate([a[y+1:y+4, x+8:x+w-8].ravel(), a[y+h-4:y+h-1, x+8:x+w-8].ravel(), a[y+8:y+h-8, x+1:x+4].ravel(), a[y+8:y+h-8, x+w-4:x+w-1].ravel()])
        sc.append(ring.mean())
    sc = np.array(sc); return int(np.argmin(sc)), np.median(sc) - sc.min()
res = [(f['t'],) + ph(f['n']) for f in F if f['t'] > 0.5]
ok = [(t, i) for t, i, s in res if s > 40]
xs = np.arange(0, BAR, 0.001)
cnt = np.array([sum(1 for t, i in ok if int(np.floor((t - x) / STEP)) % 16 == i) for x in xs])
best = xs[cnt == cnt.max()]
# the window of offsets that explain the most frames: its middle (the window can wrap round the bar)
if best.max() - best.min() > BAR / 2: best = np.where(best < BAR / 2, best + BAR, best)
V0 = float(np.median(best)) % BAR
# refined: each frame's place in its step, about the best offset; the middle of a step is half a step in
phs = np.array([((t - V0 - STEP * i) % BAR) for t, i in ok]); phs = np.where(phs > BAR / 2, phs - BAR, phs)
phs = phs[np.abs(phs) < 2.5 * STEP]; V0 = V0 + float(np.median(phs)) - STEP / 2
pb = np.array(m['bars']); V0 = V0 - BAR * round((V0 - pb[0]) / BAR)
print(f'visual grid: bar 0 at clip {V0:.4f}  ({cnt.max()}/{len(ok)} frames explained; phase p10/p90 {np.round(1000*np.percentile(phs, [10, 90]))} ms)  page bar 0 at {pb[0]:.3f}')
sr, x = wv.read(clip + '/' + m['audio']['file']); x = x.astype(np.float32).mean(axis=1) / 32768
sr2, r = wv.read(ref); r = r.astype(np.float32).mean(axis=1) / 32768
r0 = r[:sr * 6]; c = x[:sr * 10]; cc = fftconvolve(c, r0[::-1], mode='valid'); k0 = int(np.argmax(cc)); a0 = k0 / sr
corr = cc[k0] / np.sqrt((r0 ** 2).sum() * (c[k0:k0 + len(r0)] ** 2).sum())
A0 = a0 + m['audio']['at']
print(f'audio grid: transport start in the audio at {a0:.4f}s (match {corr:.2f}) -> clip {A0:.4f};  visual - audio = {1000 * (V0 - A0):.0f} ms')
lo = np.abs(sosfilt(butter(2, 120, 'low', fs=sr, output='sos'), x))
for b in (2, 5, 8):
    t = A0 + BAR * b; i0 = int((t - 0.05 - m['audio']['at']) * sr); seg = lo[i0:i0 + int(0.15 * sr)]
    if len(seg): print(f'  kick bar {b}: {1000 * ((np.argmax(seg > 0.5 * seg.max()) / sr) - 0.05):.0f} ms from the audio grid')
for b in range(30):
    c0 = A0 + BAR * b; i0 = int((c0 - m['audio']['at']) * sr); s = x[i0:i0 + int(BAR * sr)]
    if len(s) < 1000: break
    names = [nm for nm, t in m['marks'].items() if V0 + BAR * b <= t < V0 + BAR * (b + 1)]
    print(f"bar {b:2d} clip {c0:6.2f} rms {10 * np.log10((s ** 2).mean() + 1e-12):6.1f} pk {20*np.log10(np.abs(s).max()+1e-9):5.1f}  {','.join(names)}")
json.dump({'V0': V0, 'A0': A0, 'av': V0 - A0}, open(clip + '/grid.json', 'w'))
