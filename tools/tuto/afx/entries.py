# when each part comes in, in a take's sound (bars from its A0): band energies per quarter bar
import sys, json, numpy as np, scipy.io.wavfile as wv
from scipy.signal import butter, sosfilt
take, bands = sys.argv[1], [tuple(map(float, b.split('-'))) for b in sys.argv[2].split(',')]
BAR = 240 / float(sys.argv[3] if len(sys.argv) > 3 else 120); nb = int(sys.argv[4]) if len(sys.argv) > 4 else 11
c = json.load(open(f'clips/{take}/clip.json')); g = json.load(open(f'clips/{take}/grid.json'))
sr, x = wv.read(f'clips/{take}/audio.wav'); x = x.astype(np.float64); x /= 32768 if np.abs(x).max() > 2 else 1; m = x.mean(axis=1) if x.ndim > 1 else x
t0 = g['A0'] - c['audio']['at']
print('band   ' + ' '.join(f'{b:>5d}' for b in range(nb)))
for lo, hi in bands:
    sos = butter(4, [max(lo, 20), min(hi, sr / 2 - 100)], 'bandpass', fs=sr, output='sos') if lo > 0 else butter(4, hi, 'lowpass', fs=sr, output='sos')
    y = sosfilt(sos, m); row = []
    for q in range(nb * 4):
        a = int((t0 + q * BAR / 4) * sr); s = y[a:a + int(BAR / 4 * sr)]
        row.append(20 * np.log10(np.sqrt((s ** 2).mean()) + 1e-9) if len(s) else -99)
    print(f'{int(lo):>5d}-{int(hi):<5d}' + ''.join(f'{v:4.0f}' + ('|' if i % 4 == 3 else '') for i, v in enumerate(row)))
