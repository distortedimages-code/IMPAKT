#!/bin/sh
# a contact sheet of a raw clip: one frame every N seconds (default 2), 960 px wide each, 3 per row
# usage: preview.sh <clip dir> [every seconds] [out.jpg]
clip="$1"; every="${2:-2}"; out="${3:-$clip/sheet.jpg}"
node -e '
const fs = require("fs"), p = require("path");
const [clip, every] = [process.argv[1], +process.argv[2]];
const m = JSON.parse(fs.readFileSync(p.join(clip, "clip.json")));
const pick = []; for (let t = 0.5; t < m.end; t += every) { let f = m.frames[0]; for (const x of m.frames) { if (x.t <= t) f = x; else break; } pick.push(p.join(clip, "f", f.n)); }
fs.writeFileSync(p.join(clip, "sheet.txt"), pick.join("\n"));
' "$clip" "$every"
n=$(wc -l < "$clip/sheet.txt"); n=$((n + 1)); rows=$(( (n + 2) / 3 ))
args=""; i=0
while read -r f; do args="$args -i $f"; i=$((i + 1)); done < "$clip/sheet.txt"
filter=""; j=0; while [ $j -lt $i ]; do filter="$filter[$j:v]scale=640:-1[v$j];"; j=$((j + 1)); done
ins=""; j=0; while [ $j -lt $i ]; do ins="$ins[v$j]"; j=$((j + 1)); done
ffmpeg -v error -y $args -filter_complex "${filter}${ins}xstack=inputs=$i:layout=$(node -e 'const n=+process.argv[1];const L=[];for(let k=0;k<n;k++){L.push(`${(k%3)*640}_${Math.floor(k/3)*360}`)}console.log(L.join("|"))' $i):fill=black" -frames:v 1 "$out"
echo "$out ($i frames)"
