# the audio grid of a slow take (pads: no kick to find): its envelope (5 ms RMS, in dB) matched to the offline render's
# near the page's estimate. python3 envgrid.py clips/take ref.wav [bars]
import os
BPM = float(os.environ.get('BPM', 135)); BARL = 240 / BPM   # a bar in seconds (BPM=160 for the first versions)
import sys, json, numpy as np, scipy.io.wavfile as wv
clip, ref = sys.argv[1], sys.argv[2]; nb = float(sys.argv[3]) if len(sys.argv) > 3 else 3
m = json.load(open(clip + '/clip.json'))
sr, x = wv.read(clip + '/audio.wav'); x = x.astype(np.float32).mean(axis=1) / 32768
_, r = wv.read(ref); r = r.astype(np.float32).mean(axis=1) / 32768
h = int(sr * 0.005); env = lambda s: np.array([np.sqrt((s[i:i + h] ** 2).mean()) for i in range(0, len(s) - h, h)])
er = np.log(env(r[:int(sr * BARL * nb)]) + 1e-5); ex = np.log(env(x) + 1e-5)
est = m['bars'][0] + 0.094; i_est = int((est - m['audio']['at']) / 0.005)
best = max((np.corrcoef(ex[i_est + d:i_est + d + len(er)], er)[0, 1], d) for d in range(-80, 81))
A0 = est + best[1] * 0.005
print(f'envelope match {best[0]:.3f}: bar 0 at clip {A0:.4f} (page estimate {est:.4f})')
g = json.load(open(clip + '/grid.json')) if __import__('os').path.exists(clip + '/grid.json') else {}
g['A0'] = A0; json.dump(g, open(clip + '/grid.json', 'w'))
