# the loudness of each scene of a mix (momentary, mean and max), from the timeline's scene lengths
import subprocess, re, sys, json, numpy as np
f = sys.argv[1]
lens = json.loads(subprocess.run(['node', '-e', "console.log(JSON.stringify(require('./comp/tl.js').scenes.map(s=>s.len||1)))"], capture_output=True, text=True).stdout)
BAR = 240 / json.loads(subprocess.run(['node', '-e', "console.log(require('./comp/tl.js').bpm)"], capture_output=True, text=True).stdout)
out = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
rows = np.array([(float(m.group(1)), float(m.group(2)) if m.group(2) != '-inf' else -99) for l in out.splitlines()
                 for m in [re.search(r't:\s*([\d.]+)\s+TARGET.*?M:\s*(-?[\d.]+|-inf)', l)] if m])
t = 0
for i, l in enumerate(lens):
    a, b = t * BAR, (t + l) * BAR; M = rows[(rows[:, 0] > a) & (rows[:, 0] <= b), 1]; M = M[M > -90]
    print(f'S{i:<2d} {a:5.1f}-{b:5.1f}  M mean {M.mean() if len(M) else -99:6.1f}  max {M.max() if len(M) else -99:6.1f}'); t += l
I = re.findall(r'I:\s*(-?[\d.]+) LUFS', out)[-1]; P = re.findall(r'Peak:\s*(-?[\d.]+)', out)[-1]
print('integrated', I, 'LUFS; true peak', P)
