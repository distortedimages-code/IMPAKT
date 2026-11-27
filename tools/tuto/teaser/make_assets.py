# comp/assets.js: the IMPAKT wordmark (inline, currentColor) and waveform envelopes of a few bars of the capture
import json, numpy as np, wave, sys
clip = sys.argv[1] if len(sys.argv) > 1 else 'clips/perf'
svg = open('/home/claude/impakt/brand/impakt-wordmark.svg').read()
m = json.load(open(clip + '/clip.json'))
TL_V0, TL_AV = -1.841, -0.009          # as in comp/tl.js
w = wave.open(clip + '/audio.wav'); sr = w.getframerate()
x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32).reshape(-1, 2).mean(axis=1) / 32768
at = m['audio']['at'] + TL_AV
def env(bar, n=160):
    a0 = TL_V0 + 2 * bar - at; i0 = int(a0 * sr); seg = x[i0:i0 + 2 * sr]
    e = np.array([np.abs(seg[k * len(seg) // n:(k + 1) * len(seg) // n]).max() for k in range(n)])
    return [round(float(v), 3) for v in e / max(e.max(), 1e-6)]
open('comp/assets.js', 'w').write('window.ASSETS=' + json.dumps({'logo': svg, 'env': {str(b): env(b) for b in (3, 23, 29, 18)}}) + ';')
