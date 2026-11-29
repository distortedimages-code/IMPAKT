# per bar: RMS, peak, crest, the share above 4 kHz, spectral flatness (noisiness), for a wav, from a given offset
import sys, numpy as np, scipy.io.wavfile as wv
f = sys.argv[1]; off = float(sys.argv[2]) if len(sys.argv) > 2 else 0; BAR = 1.5
sr, x = wv.read(f); x = x.astype(np.float32); x = (x.mean(axis=1) if x.ndim > 1 else x) / (32768 if x.max() > 2 else 1)
for b in range(int((len(x) / sr - off) / BAR)):
    s = x[int((off + b * BAR) * sr):int((off + (b + 1) * BAR) * sr)]
    if len(s) < 1000: break
    S = np.abs(np.fft.rfft(s * np.hanning(len(s)))) ** 2; fr = np.fft.rfftfreq(len(s), 1 / sr)
    r = 10 * np.log10((s ** 2).mean() + 1e-12); p = 20 * np.log10(np.abs(s).max() + 1e-9)
    hi = S[fr > 4000].sum() / S.sum(); band = S[(fr > 200) & (fr < 12000)] + 1e-20
    flat = np.exp(np.log(band).mean()) / band.mean()
    print(f'bar {b:2d} rms {r:6.1f} pk {p:5.1f} crest {p - r:5.1f} hi {100 * hi:4.1f}% flat {flat:.3f}')
