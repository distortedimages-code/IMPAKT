# per auditioned sound: peak, RMS over its bars, low share (<100 Hz), centroid, decay (first hit: time to -20 and -40 dB under its peak)
import sys, numpy as np, scipy.io.wavfile as wv
name, n, cands = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
for i in range(n):
    sr, x = wv.read(f'aud/{name}_{i}.wav'); x = x.astype(np.float64)
    if np.abs(x).max() > 2: x /= 32768
    m = x.mean(axis=1) if x.ndim > 1 else x
    pk = 20 * np.log10(np.abs(m).max() + 1e-9); rms = 20 * np.log10(np.sqrt((m ** 2).mean()) + 1e-9)
    S = np.abs(np.fft.rfft(m)) ** 2; f = np.fft.rfftfreq(len(m), 1 / sr)
    low = S[f < 100].sum() / S.sum(); cen = (S * f).sum() / S.sum()
    win = int(sr * 0.01); env = np.sqrt(np.convolve(m[:sr * 2] ** 2, np.ones(win) / win, 'same')) + 1e-9
    e = 20 * np.log10(env); ip = e.argmax(); pe = e[ip]
    def dec(d):
        k = np.where(e[ip:] < pe - d)[0]; return k[0] / sr if len(k) else 2.0
    print(f'{i} {cands[i].split("|")[0]:>2s} {cands[i].split("|")[1]:28s} peak {pk:6.1f} rms {rms:6.1f} low {low:4.2f} cen {cen:6.0f} Hz  dec20 {dec(20):4.2f}s dec40 {dec(40):4.2f}s')
