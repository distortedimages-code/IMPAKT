#!/bin/bash
# the level of each track of a built song alone (FX tracks with their sources), and a build that brings them in:
# parts.sh afxA "0,1,2,3,4,5,6+7" "0:0 1:2 2:4 3:6 4:8 5:12 6+7:16" dur
cd "$(dirname "$0")"; s=$1; groups=$2; build=$3; dur=${4:-20}
python3 - "$s" "$groups" "$build" "$dur" <<'PY'
import sys, json
s, groups, build, dur = sys.argv[1], sys.argv[2].split(','), sys.argv[3].split(), float(sys.argv[4])
for gi, g in enumerate(groups):
    on = [int(t) for t in g.split('+')]
    ev = [[0, ['play', 1]]] + [[0, ['mute', j, 0 if j in on else 1]] for j in range(8)]
    open(f'aud/{s}_g{gi}.perf.js', 'w').write("module.exports = { ops: '%s.ops.json', bar: 2, dur: 4, events: () => %s };\n" % (s, json.dumps(ev)))
ev = [[0, ['play', 1]]] + [[0, ['mute', j, 1]] for j in range(8)]
for b in build:
    ts, t0 = b.split(':'); ev += [[float(t0), ['mute', int(t), 0]] for t in ts.split('+')]
open(f'aud/{s}_build.perf.js', 'w').write("module.exports = { ops: '%s.ops.json', bar: 2, dur: %g, events: () => %s };\n" % (s, dur, json.dumps(ev)))
PY
n=$(echo "$groups" | tr ',' '\n' | wc -l)
for ((i=0;i<n;i++)); do node off.js aud/${s}_g$i.perf.js aud/${s}_g$i.wav >/dev/null 2>&1; done
node off.js aud/${s}_build.perf.js aud/${s}_build.wav >/dev/null 2>&1
python3 - "$s" "$groups" <<'PY'
import sys, numpy as np, scipy.io.wavfile as wv, subprocess, re
s, groups = sys.argv[1], sys.argv[2].split(',')
def lufs(f):
    o = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s*(-?[\d.]+) LUFS', o)[-1])
for i, g in enumerate(groups):
    sr, x = wv.read(f'aud/{s}_g{i}.wav'); x = x.astype(np.float64); x /= 32768 if np.abs(x).max() > 2 else 1
    m = x.mean(axis=1); S = np.abs(np.fft.rfft(m)) ** 2; f = np.fft.rfftfreq(len(m), 1 / sr)
    print(f'tracks {g:6s} LUFS {lufs(f"aud/{s}_g{i}.wav"):6.1f}  peak {20*np.log10(np.abs(x).max()+1e-9):6.1f}  low<120 {S[f<120].sum()/S.sum():4.2f}  cen {(S*f).sum()/S.sum():6.0f}')
sr, x = wv.read(f'aud/{s}_build.wav'); x = x.astype(np.float64); x /= 32768 if np.abs(x).max() > 2 else 1
print('build, per bar (RMS dB, peak dB):', ' '.join(f'{20*np.log10(np.sqrt((x[int(b*2*sr):int((b+1)*2*sr)]**2).mean())+1e-9):.0f}/{20*np.log10(np.abs(x[int(b*2*sr):int((b+1)*2*sr)]).max()+1e-9):.0f}' for b in range(int(len(x)/sr/2))))
PY
