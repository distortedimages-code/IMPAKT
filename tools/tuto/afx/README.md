# Teaser AFX (50 s, v4)

Fifty seconds at 120 BPM (a bar is 2 s) in three acts, all from the real page:

1. **Percussion** — a slow build in D minor (`song1.js`), one track at a time (the take starts from `song1t.js`: the
   kick alone, the others muted, unmuted on the bar): a big kick (HARD, FOLD BOMB: nine tenths of it under 100 Hz),
   alone for two bars, its logo breathing on each hit; then NOISE (SNARE BODY, rolls ×3 ×6 ×8), DATA (+/- CLICK, binary
   clicks), WEST (SILVER BONGO: folder and low-pass gates), the HEX toms (GATED TOMS, falling), each with its own logo
   full screen and its screen; then BEND on everything (T8, ROLL UP on SUM: rolls of repeats, rising; its MIX up to
   60 %), 47 MACHINES (the picker).
2. **Violent** — FX TRACKS (FUZZ on the WEST: MIX 70 %, DRIV), the master GLITCH switched on (RPT, BEND, CRPT), WTF?!
   at 87 %, then the same song already wild (`song1b.js`): the RADIO's stutter (TUNED STUTTER on IMPAKT FM), the
   GLITCH's CRPT on DSTR (a wall), the master DRV on TRANSIST. driven to +16.5 dB; the edit folds the last bar into
   faster and faster repeats and stops dead. On the picture the glitches are short: two-frame flicks and flashes.
3. **Beautiful, and clean (no glitch)** — towards the pads (`song3.js`): HALO's chords (Dm, C, Bb, C) and A VOICE
   following them (CHOIR, TINTINNABULI ALTO, one singer), made A CHOIR (SING up to 4.0, then PART to TRIAD); an 808 on
   T1; DUCKING: the VERB track that carries HALO under T1 (TONE, AMP, DUCK to 127: its spectrum pumps); MODULATED VERB:
   its lines set moving (MORE side, DPTH 76 %, SPED 1.3 Hz); the 808 out again, the choir alone; the IMPAKT wordmark.
   (DUCK on a track that an FX track takes is bypassed — the FX takes it before — so it is the VERB track that ducks.)
   The act's cuts are crossfaded (`axf`).

Loudness, scene by scene (`python3 arc.py teaser_afx_v4.wav`): the kick alone about −22 LUFS (momentary), the
percussion −18 to −14, BEND −13.5, the violent act −12, DRIVE −11.5, the calm act −18 to −15; −14 LUFS integrated,
true peak under −1 dBTP after AAC.

## Steps

```
node build_afx.js song1.js afx1.json        # likewise song1t, song1b, song3
node off.js perf1.js perf1.wav              # offline references (perf1b.js, perf3.js): sound judged by measurement
STATION=station_d.mp3 CAP_H=2116 node cap.js scenes/take1.js clips/take1     # take1b, take3, picker likewise
BPM=120 python3 ana_afx.py clips/take1 perf1.wav    # the grids: picture (step playhead) and sound (matched to the render)
BPM=120 python3 kgrid.py clips/take1b 1 6           # (take1b: its random glitch never matches a render: from its kicks)
BPM=120 python3 envgrid.py clips/take3 perf3.wav 3  # (take3, the pads: from its envelope)
BPM=120 python3 events.py take1             # when each screen, page and knob change shows (to place the scenes)
node make_assets.js                         # comp/assets.js: the 47 machines' logos, the wordmark
node stills.js 1.2 5.6 …                    # stills at output times
node render.js teaser_afx.mp4               # 60 fps; --sound: the sound alone; --audio: new sound on the last picture
python3 arc.py teaser_afx.wav               # the loudness of each scene
```

The analysis scripts take the tempo from `BPM` (135 by default; 160 for the first versions, 120 for v4). `CAP_H=2116`
lays the page out at 1280 × 1058: the whole interface in view, no scrolling. `comp/fonts.css` is the one from
`../teaser/comp`. Under load the page answers gestures late, so each tag and title is placed on the moment the change
actually shows in the take (`events.py`, then a look at the frames), never on the moment it was asked for.

**The station.** RADIO listens to `/radio.mp3`, served by `cap.js` at 128 kbit/s, looped, like a station that never
ends: IMPAKT's own sound (a take of the HALO teaser), pitched up two semitones to D minor. Nothing from the network.

**A bug found on the way (the app, not the tools):** a web receiver that goes on air before the audio engine exists
(a project with a station, opened, before ▶) never tells the engine: the page posts its state to a node not yet made
(`makeRadioWeb` → `postRadio`), the engine waits for it for ever and the screen reads BUFFERING. `cap.js` works round it
by answering the station only once the audio runs (`api.radioGo`).
