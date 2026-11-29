# a contact sheet of a take at given bars (on its visual grid): python3 sheet.py take bar1 bar2 ... -> sheet_<take>.jpg
import os
BPM = float(os.environ.get('BPM', 135)); BARL = 240 / BPM   # a bar in seconds (BPM=160 for the first versions)
import sys, json
from PIL import Image, ImageDraw
c = sys.argv[1]; bars = [float(b) for b in sys.argv[2:]]
m = json.load(open(f'clips/{c}/clip.json')); g = json.load(open(f'clips/{c}/grid.json')) if c != 'picker' else {'V0': 0}
F = m['frames']; W, H = 640, 529; cols = 4; rows = (len(bars) + cols - 1) // cols
sh = Image.new('RGB', (W * cols, H * rows), 'black'); d = ImageDraw.Draw(sh)
for k, b in enumerate(bars):
    t = g['V0'] + BARL * b; f = min(F, key=lambda f: abs(f['t'] - t))
    sh.paste(Image.open(f'clips/{c}/f/' + f['n']).resize((W, H)), ((k % cols) * W, (k // cols) * H))
    d.rectangle([(k % cols) * W, (k // cols) * H, (k % cols) * W + 120, (k // cols) * H + 22], fill='black'); d.text(((k % cols) * W + 4, (k // cols) * H + 4), f'{c} {b}', fill='yellow')
sh.save(f'sheet_{c}.jpg', quality=82)
