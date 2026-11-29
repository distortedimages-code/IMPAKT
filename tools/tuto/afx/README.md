# Teaser AFX (46 s, v5)

Forty-six seconds at 120 BPM (a bar is 2 s) in three acts, all from the real page:

1. **Classic, then more and more** (`songA.js`; the take starts from `songAt.js`: the kick alone, the others muted,
   each shown, then unmuted on the bar) — a 909 kick on every beat (BD·VA, ACRID 909), its logo breathing on each hit;
   the hats (HH·MT, 909 CLOSED, sixteenths, the off-beats open); the snare on 2 and 4 (SD·VA, 909 CRACK); ghost snares
   and rolls (SD·VA, AMEN GHOST, ratchets); a deep rolling bass (SY·RAW, REESE SUB); a west coast sequence (WEST, WAVE
   SEQUENCE); FM bells (FM·X, NORD BELL) through an ECHO; the eight tracks together.
2. **The pads and a voice, clean (no glitch)** (`songB.js`) — HALO's chords (Dm, C, Bb, C) under a VERB track, and a
   solo voice following them (CHOIR, TINTINNABULI ALTO, PART SOLO), then two voices (PART +3RD), three (TRIAD), then a
   choir (the SING side, SING up to 4.0).
3. **Dark** (`songC.js`, the take from `songCt.js`) — a kick with a long rumbling decay (HARD, INDUS RUMBLE: about a
   second to −40 dB), alone, on black; a dark sustained bass (SY·RAW, DARK BASS, its decay and gate held); ducked under
   the kick (TONE, AMP, DUCK to 127); a warehouse clap and ticks; BEND on the kick and the clap (T3, GLITCH BENDS, SRC
   SUM, MIX to 60 %); the master GLITCH switched on (RPT 60 %, CRPT 35 %); the IMPAKT wordmark glitching on the hits of
   the sound (`GFX.wmglitch`: its hits are the strongest onsets of the take's last bars), then whole on the last hit.

**DUCK and level.** DUCK follows what track 1 puts out (`gk = 1 − DUCK · min(1, 1.5 · |T1|)`), after its VOL: a quiet
kick ducks by a decibel or two. The dark song's tracks are turned up 10 dB with the master turned down (MVOL 0.4), so
the bass dips by 7 to 10 dB under each kick.

Loudness, scene by scene (`python3 arc.py teaser_afx_v5.wav`): the kick alone about −22 LUFS (momentary), the build
rising to −14, the voices −19 to −17.5, the dark kick −18, the dark act −14 to −12 at the name; −15 LUFS integrated,
true peak under −1 dBTP. The sound is encoded at 320 kbit/s: at 256 kbit/s the AAC overshot by 3.5 dB on the 909's
highs, and the true-peak loop then pulled the whole mix down.

## Steps

```
node build_afx.js songA.js afxA.json        # likewise songAt, songB, songC, songCt
./aud.sh kicks '0|AFX:ACRID 909' '22|MCRPT:INDUS RUMBLE' …   # audition presets (level, low share, centroid, decay)
./parts.sh afxA "0,1,2,3,4,5,6+7" "0:0 1:2 2:4 …" 20         # each track's level alone, and a build bringing them in
node off.js perfA.js perfA.wav              # offline references (perfB.js, perfC.js): sound judged by measurement
CAP_H=2116 node cap.js scenes/takeA.js clips/takeA           # takeB, takeC likewise
BPM=120 python3 ana_afx.py clips/takeA perfA.wav    # the grids: picture (step playhead) and sound (matched to the render)
BPM=120 python3 envgrid.py clips/takeB perfB.wav 3  # (take B, the pads: the sound grid from its envelope)
BPM=120 python3 events.py takeA             # when each screen, page and knob change shows (to place the scenes)
python3 entries.py takeA "0-80,8000-16000,…" 120 11 # when each part comes in, in the take's sound
node stills.js 1.2 5.6 …                    # stills at output times
node render.js teaser_afx.mp4               # 60 fps; --sound: the sound alone; --audio: new sound on the last picture
python3 arc.py teaser_afx.wav               # the loudness of each scene
```

The analysis scripts take the tempo from `BPM` (135 by default; 120 since v4). `CAP_H=2116` lays the page out at
1280 × 1058: the whole interface in view, no scrolling. `comp/fonts.css` is the one from `../teaser/comp`. Under load
the page answers gestures late, so each tag and title is placed on the moment the change shows in the take
(`events.py`, then a look at the frames: the master's GLITCH page shows OFF for a beat before its ON lights), and a
scene's picture is held (`hold` in `tl.js`) before the next track takes the screen.

**A bug found on the way (the app, not the tools):** a web receiver that goes on air before the audio engine exists
(a project with a station, opened, before ▶) never tells the engine: the page posts its state to a node not yet made
(`makeRadioWeb` → `postRadio`), the engine waits for it for ever and the screen reads BUFFERING. `cap.js` works round it
by answering the station only once the audio runs (`api.radioGo`).
