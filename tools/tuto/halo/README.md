# Teaser HALO (48 s, cinematic)

HALO on a slow song of its own (80 BPM, C minor, a dusty kit that comes in at the end), played in one take: a C minor
chord swelling in from silence, then a feature at a time — CHRD on 9TH, PROG on AEON, GLID with HARM on LEAD, SPRD,
BLOOM, AIR and SUB, DTUN and DROP — and the beat. The edit is slow: eased camera moves, depth of field round a focus,
cross-dissolves, a 2.39:1 letterbox, film grain; orange words on a light grey band, white on orange.

1. `node build_halo.js state.json` — the song (and `state.ops.json`, `pg.json` for the offline render).
2. `node off.js perf_h.js perf_h.wav` — the same take offline: per-bar levels, a reference for the grid.
3. `node cap.js scenes/perf.js clips/perf` — the capture; knobs turned by exact amounts (CHRD 48 px, PROG 16 px:
   stepped knobs move 1/(16·n) of the range a pixel, the others 1/180); the chord the screen names is logged (`chords`).
4. `python3 ana_h.py clips/perf` — the visual grid (the step playhead in the frames), the audio grid (the take matched
   on the offline render, checked on the kicks at the end), levels and chords per bar. Put `V0` and `av` in `comp/tl.js`.
5. `node stills.js name t…`, then `node render.js teaser.mp4` (1080p, 24 fps; whole bars, cross-faded where the edit
   jumps, levelled to −14 LUFS).

`comp/fonts.css` (not kept here) is the same as `../ram/comp/fonts.css`; `comp/assets.js` holds the IMPAKT wordmark.
