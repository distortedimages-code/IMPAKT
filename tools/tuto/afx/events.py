# when things change on screen in a take (on its visual grid): python3 events.py take
import os
BPM = float(os.environ.get('BPM', 135)); BARL = 240 / BPM   # a bar in seconds (BPM=160 for the first versions)
import sys, json, numpy as np
from PIL import Image
c = sys.argv[1]; m = json.load(open(f'clips/{c}/clip.json')); V0 = json.load(open(f'clips/{c}/grid.json'))['V0']
R = {'logo': (326, 414, 110, 110), 'name': (440, 420, 300, 90), 'tabs': (380, 180, 1400, 70), 'steppage': (1292, 1600, 500, 30), 'mpanel': (1340, 380, 900, 460)}
prev = {}; out = {k: [] for k in R}
for f in sorted(m['frames'], key=lambda f: f['t']):
    b = (f['t'] - V0) / BARL
    im = Image.open(f'clips/{c}/f/' + f['n']).convert('L')
    for k, (x, y, w, h) in R.items():
        a = np.asarray(im.crop((x, y, x + w, y + h))).astype(float)
        if k in prev and np.abs(a - prev[k]).mean() > (5 if k != 'mpanel' else 12): out[k].append(round(b, 2))
        prev[k] = a
for k, v in out.items(): print(k, v[:40])
print('marks', ' '.join(f'{k}@{(t - V0) / BARL:.2f}' for k, t in sorted(m['marks'].items(), key=lambda x: x[1])))
