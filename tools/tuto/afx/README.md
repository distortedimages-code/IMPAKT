# Teaser AFX (44 s, v3)

Forty-four seconds at 135 BPM in three acts, all from the real page:

1. **Intricate** — a drill'n'bass groove in D minor (`song1.js`): kick, snare rolls that speed up and climb (ratchets
   ×3 ×6 ×8, CURV, JUMP), ping-pong hats, an acid line, deep HEX·TM toms (GATED TOMS: low, in a room). The machines
   one by one (their own logos full screen, on the kicks), 8 TRACKS, RATCHETS, 47 MACHINES (the picker), ACID, then a
   break on the kick and the HEX toms alone (`song1h.js`, the HEX take), their DEC turned up: HEX TOMS.
2. **Violent** — FX TRACKS (FUZZ on the acid: MIX, DRIV), the master GLITCH switched on (RPT, BEND, CRPT), WTF?! at
   87 %, then the same song already wild (`song1b.js`): the RADIO's stutter (TUNED STUTTER on IMPAKT FM), the GLITCH's
   CRPT on DSTR (a wall), the master DRV on TRANSIST. driven to +16.5 dB; the edit folds the last bar into faster and
   faster repeats and stops dead. On the picture the glitches are short: two-frame flicks and flashes on the hits.
3. **Beautiful, and clean (no glitch)** — towards the pads (`song3.js`): HALO's chords (Dm, C, Bb, C) and A VOICE
   following them (CHOIR, TINTINNABULI ALTO, one singer), made A CHOIR (SING up to 4.0, then PART to TRIAD); an 808 on
   T1; DUCKING: the VERB track that carries HALO under T1 (TONE, AMP, DUCK to 127: its spectrum pumps); MODULATED VERB:
   its lines set moving (MORE side, DPTH 76 %, SPED 1.3 Hz); the 808 out again, the choir alone; the IMPAKT wordmark.
   (DUCK on a track that an FX track takes is bypassed — the FX takes it before — so it is the VERB track that ducks.)
   The act's cuts are crossfaded (`axf`).

## Steps

```
node build_afx.js song1.js afx1.json        # likewise song1b, song1h, song3
node off.js perf1.js perf1.wav              # offline references (perfh.js, perf3.js): sound judged by measurement
STATION=station_d.mp3 CAP_H=2116 node cap.js scenes/take1.js clips/take1     # takehex, take1b, take3, picker likewise
python3 ana_afx.py clips/take1 perf1.wav    # the grids: picture (step playhead) and sound (matched to the render)
python3 kgrid.py clips/take1b 1 6           # (take1b: its random glitch never matches a render: the grid from its kicks)
python3 envgrid.py clips/take3 perf3.wav 3  # (take3, the pads: from its envelope)
python3 events.py take1                     # when each screen, page and knob change shows (to place the scenes)
node make_assets.js                         # comp/assets.js: the 47 machines' logos, the wordmark
node stills.js 1.2 5.6 …                    # stills at output times
node render.js teaser_afx.mp4               # 60 fps; --sound: the sound alone
```

The analysis scripts take the tempo from `BPM` (135; 160 for the first versions). `CAP_H=2116` lays the page out at 1280 × 1058: the whole interface in view, no scrolling. `comp/fonts.css` is the one
from `../teaser/comp`.

**The station.** RADIO listens to `/radio.mp3`, served by `cap.js` at 128 kbit/s, looped, like a station that never
ends: IMPAKT's own sound (a take of the HALO teaser), pitched up two semitones to D minor. Nothing from the network.

**A bug found on the way (the app, not the tools):** a web receiver that goes on air before the audio engine exists
(a project with a station, opened, before ▶) never tells the engine: the page posts its state to a node not yet made
(`makeRadioWeb` → `postRadio`), the engine waits for it for ever and the screen reads BUFFERING. `cap.js` works round it
by answering the station only once the audio runs (`api.radioGo`).
