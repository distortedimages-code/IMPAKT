# a contact sheet of the rendered video at given times: python3 vsheet.py video.mp4 out.jpg t1 t2 ...
import sys, subprocess, os
from PIL import Image, ImageDraw
v, out, ts = sys.argv[1], sys.argv[2], [float(t) for t in sys.argv[3:]]
W, H, cols = 480, 270, 4; rows = (len(ts) + cols - 1) // cols
sh = Image.new('RGB', (W * cols, H * rows), 'black'); d = ImageDraw.Draw(sh)
for k, t in enumerate(ts):
    f = f'/tmp/claude-0/-home-claude/ab255aa4-f1f0-5ac0-b26f-07ce16b8956b/scratchpad/afx/st/v_{t:.2f}.jpg'
    subprocess.run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-ss', str(t), '-i', v, '-frames:v', '1', '-q:v', '3', f], check=True)
    x, y = (k % cols) * W, (k // cols) * H; sh.paste(Image.open(f).resize((W, H)), (x, y)); d.rectangle([x, y, x + 54, y + 15], fill='black'); d.text((x + 3, y + 2), f'{t:.2f}', fill='yellow')
sh.save(out, quality=85)
