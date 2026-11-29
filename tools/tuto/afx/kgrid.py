# the audio grid from the low onsets (kicks): their times folded on the sixteenth, the phase nearest the page's estimate
import os
BPM = float(os.environ.get('BPM', 135)); BARL = 240 / BPM   # a bar in seconds (BPM=160 for the first versions)
import sys, json, numpy as np, scipy.io.wavfile as wv
from scipy.signal import butter, sosfilt
clip, t0, t1 = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]); STEP = BARL / 16
m = json.load(open(clip + '/clip.json')); sr, x = wv.read(clip + '/audio.wav'); x = x.astype(np.float32).mean(axis=1) / 32768
lo = sosfilt(butter(4, 110, 'low', fs=sr, output='sos'), x); env = np.abs(lo)
h = int(0.005 * sr); e = np.array([env[i:i + h].max() for i in range(0, len(env) - h, h)])
on = [i for i in range(1, len(e)) if e[i] > 0.12 and e[i] > 2.2 * e[max(0, i - 6):i].max()]
ts = np.array(on) * 0.005 + m['audio']['at']; ts = ts[(ts > t0) & (ts < t1)]
# keep one per burst
keep = []; 
for t in ts:
    if not keep or t - keep[-1] > 0.06: keep.append(t)
ts = np.array(keep); ph = np.angle(np.exp(2j * np.pi * ts / STEP).mean()); A = (ph / (2 * np.pi)) * STEP
r = np.abs(np.exp(2j * np.pi * ts / STEP).mean())
est = m['bars'][0] + 0.094
A0 = A + STEP * round((est - A) / STEP)
print(f'{len(ts)} low onsets, coherence {r:.2f}: grid phase -> bar 0 at clip {A0:.4f} (page estimate {est:.4f})')
res = ((ts - A0 + STEP / 2) % STEP) - STEP / 2; print('onset residuals ms p10/p50/p90', np.round(1000 * np.percentile(res, [10, 50, 90])))
