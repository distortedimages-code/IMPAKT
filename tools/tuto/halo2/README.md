# Teaser HALO, experimental cut (48 s)

HALO made strange in one take (80 BPM, C minor): a soft 9TH turned to glass (WAVE GLAS), sent out of the scale (PROG
MEDI: G# MIN9, C MIN9, E MIN9), opened (SPRD 100 %), inverted (INV 75 %), made a cluster (CHRD CLST), metal (WAVE METL),
detuned (DTUN ±32 ct) with shimmer (SHEN 60 %), worn (DROP 90 %, WARM 60 %); a pulse of clicks, static and sub under it
(IKEDA, AE, PNSC presets); the transport stopped, the chord lets go.

The edit (`comp/halo2.html`, `comp/tl.js`) keeps the camera still — framings and zooms — and lets the optics move:
a real gaussian defocus (whole frame or round a focus, done at half size: no pixels), pulled in and out, and on the
pulse breathing with each hit; halation (the brightest parts, blurred and tinted orange, screened back); chromatic
fringes; trails (frames that linger); double exposures; worn film. Words come into focus; orange on light grey, white
on orange.

Same steps as `../halo`: `node build_halo2.js state.json`, `node off.js perf_h2.js perf_h2.wav`, `node cap.js
scenes/perf.js clips/perf`, `python3 ana_h2.py clips/perf` (visual grid from the playhead, audio grid checked on the
sub at bars 17–19), then `node stills.js …` and `node render.js teaser.mp4` (24 fps). The audio-start gesture is a
click in the empty margin (a click on a step can end up as a double click: p-lock mode).
