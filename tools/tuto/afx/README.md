# Teaser AFX (40 s)

Forty seconds at 160 BPM in three acts, all from the real page:

1. **Intricate** — a drill'n'bass groove in D minor (`song1.js`): kick, snare rolls that speed up and climb (ratchets
   ×3 ×6 ×8, CURV, JUMP), ping-pong hats, an acid line. The machines one by one (their own logos full screen, on the
   kicks), 8 TRACKS, RATCHETS, 47 MACHINES (the picker), ACID, FX TRACKS (FUZZ on the acid: MIX, DRIV).
2. **Violent** — the master GLITCH switched on (RPT, BRK, BEND, CRPT), WTF?! at 87 %, then the same song already wild
   (`song1b.js`): the RADIO's stutter (TUNED STUTTER on IMPAKT FM), the GLITCH's CRPT on DSTR (a wall), the master DRV
   on TRANSIST. driven to +16.5 dB; the edit folds the last bar into faster and faster repeats and stops dead.
3. **Beautiful** — after the storm (`song2.js`): HALO's chord swelling from silence, its shimmer on a VERB track (SRC
   SUM: HALO and the radio) brought up to 75 %, the RADIO far away (DEEP FADING), the IMPAKT wordmark.

## Steps

```
node build_afx.js song1.js afx1.json        # likewise song1b.js -> afx1b.json, song2.js -> afx2.json
node off.js perf1.js perf1.wav              # offline references (perf1b.js, perf2.js): sound judged by measurement
STATION=station_d.mp3 CAP_H=2116 node cap.js scenes/take1.js clips/take1     # take1b, take2, picker likewise
python3 ana_afx.py clips/take1 perf1.wav    # the grids: picture (step playhead) and sound (matched to the render)
python3 kgrid.py clips/take1b 1 6           # (take1b: its random glitch never matches a render: the grid from its kicks)
node make_assets.js                         # comp/assets.js: the 47 machines' logos, the wordmark
node stills.js 1.2 5.6 …                    # stills at output times
node render.js teaser_afx.mp4               # 60 fps; --sound: the sound alone
```

`CAP_H=2116` lays the page out at 1280 × 1058: the whole interface in view, no scrolling. `comp/fonts.css` is the one
from `../teaser/comp`.

**The station.** RADIO listens to `/radio.mp3`, served by `cap.js` at 128 kbit/s, looped, like a station that never
ends: IMPAKT's own sound (a take of the HALO teaser), pitched up two semitones to D minor. Nothing from the network.

**A bug found on the way (the app, not the tools):** a web receiver that goes on air before the audio engine exists
(a project with a station, opened, before ▶) never tells the engine: the page posts its state to a node not yet made
(`makeRadioWeb` → `postRadio`), the engine waits for it for ever and the screen reads BUFFERING. `cap.js` works round it
by answering the station only once the audio runs (`api.radioGo`).
