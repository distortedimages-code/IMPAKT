#!/bin/bash
# audition up to 8 sounds: aud.sh name 'm|PRESET|steps-json|p-json' ... -> aud/name.json (built), aud/name_T.wav (each solo), stats
set -e
cd "$(dirname "$0")"
name=$1; shift
python3 - "$name" "$@" <<'PY'
import sys, json
name, cands = sys.argv[1], sys.argv[2:]
tr = []
for c in cands:
    m, pre, st, p = (c.split('|') + ['', '', ''])[:4]
    tr.append("{ m: %s, pre: %s, q: 1, steps: %s, p: %s, len: 32 }" % (m, json.dumps(pre), st or "{0:{}}", p or "{}"))
open(f'aud/{name}.song.js', 'w').write("module.exports = { bpm: 120, swing: 0, scale: [0, 2, 3, 5, 7, 8, 10], root: 2, tracks: [%s] };\n" % ',\n'.join(tr))
for i in range(len(cands)):
    ev = [[0, ['play', 1]]] + [[0, ['mute', j, 0 if j == i else 1]] for j in range(8)]
    open(f'aud/{name}_{i}.perf.js', 'w').write("module.exports = { ops: 'aud/%s.ops.json', bar: 2, dur: 4, events: () => %s };\n" % (name, json.dumps(ev)))
PY
node build_afx.js aud/$name.song.js aud/$name.json > aud/$name.build.log 2>&1 || { cat aud/$name.build.log; exit 1; }
grep -E "no preset|pageerror" aud/$name.build.log || true
n=$#
for ((i=0;i<n;i++)); do node off.js aud/${name}_$i.perf.js aud/${name}_$i.wav > /dev/null 2>&1; done
python3 audstat.py $name $n "$@"
