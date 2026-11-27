# Teaser RAM (40 s)

A short, cut-to-the-beat teaser of the RAM machine on a song of its own (120 BPM, C phrygian, an industrial kit), the
RAM played live in one take: resampled from MAIN, sixteen shuffled slices, the beat muted, −12, reversed, LO-8, stacked
on itself (overdub), PRISM (quantised, an octave up, sixteenths, warp), the beat back.

1. `node build.js state.json` — the song, built in the page with its presets (also `state.ops.json`, `pg.json`).
2. `node off.js perf_c.js perf_c.wav` — the same performance through the engine, offline: per-bar levels to judge the
   sound without ears, and the reference `ana.py` aligns the capture on. (`perf_solo.js`: each track alone.)
3. `node cap.js scenes/perf.js clips/perf` — the capture (frames, `audio.wav`, marks, bar times). Each gesture waits for
   its place in the bar; knobs are turned by an exact number of pixels (1/180 of the range a pixel), so the screen
   reads the value the text says (TUNE −12.0, OVDB 80 %, LEVL +3.0 dB, MIX 100 %, SLIC 1/16, WARP ^1.27).
4. `python3 ana.py clips/perf` (the transport's grid, bar by bar), `python3 sync.py clips/perf 10.5 18` (the step
   playhead in the frames against the audio: the A/V offset). Put the results in `comp/tl.js` (`V0`, `av`).
5. `python3 make_assets.py` (the logo, waveform envelopes), then `node stills.js name t1 t2 …` to check frames and
   `node render.js teaser.mp4` (1080p, 60 fps; the sound cut on the same pieces, levelled to −14 LUFS).

`comp/tl.js` is the edit: one scene per bar, `src` the capture's bars it shows and plays (always at the same place in
the bar, so every cut keeps the groove), the camera, the words, the tags, the effects. `comp/fonts.css` (not kept
here) is the same as `../ram/comp/fonts.css`.
