// IMPAKT — the factory breaks (v95): a drummer, a kit and a room, all made here. Own implementation.
//
// BREAK's factory banks are not recordings: each one is played, when it is first needed, by this kit into a slot. The
// grooves are written down (sk_drums.cpp: the 20 grooves, in the spirit of the breaks the jungle, hip-hop and
// big-beat records were built on; the docs say which), played with a drummer's feel (the snare a little behind, the
// ghost notes softer, a swing, no two hits quite the same) and recorded.
//
//  THE KIT   every drum is one object, struck again while it rings (a modal model: the modes of a circular membrane,
//            or a cymbal's partials, each a damped rotation): the bass drum (a felt beater, its pitch falling
//            as it rings: the head's tension), the snare (its two heads, and the wires buzzing on the head's motion;
//            rimshots, cross-sticks), the hi-hats (closed, open, the pedal; an open hat choked by the next closed),
//            the ride (its wash building up), a crash, three toms, bongos, congas, a tambourine.
//  THE TAKE  a pass before the loop (its tails ring into the start: the loop goes round seamlessly), the room (early
//            reflections and a small diffuse tail, sized per groove: a dry booth to a stairwell), the bus compressor,
//            the tape (its saturation, its low bump, the top it loses), the record's band. The level as BREAK's own
//            loading aims for, -17 dBFS RMS, the peaks rounded off under -0.5 dBFS (a record's).
//
// The render goes a block at a time (drumStep: the audio thread, a little each block); the slot gets the loop once it
// is done.
#pragma once
#include "sk_math.h"

namespace sk {

enum { DR_PATS = 20, DR_RATE = 32000, DR_EVENTS = 640, DR_MAXLEN = 12 * DR_RATE };

// a groove of the table: its name (the screen's), tempo, bars, steps a bar
int         drumPats();
const char* drumName (int i);
float       drumBpm (int i);
int         drumBars (int i);
int         drumLen (int i);                 // the loop, in samples at DR_RATE

struct DrumKit;                              // (sk_drums.cpp: the instruments and the room)

// a render: the events of the groove (two passes: the one before rings into the loop), the kit, where it is
struct DrumJob
{
    int     pat, len, pre, pos, ne, ei;      // the groove, the loop's samples, the pass before (samples), where it is
    struct Ev { double t; unsigned char inst, art; float vel; } ev[DR_EVENTS];
    DrumKit* kit;                            // (in the job's own memory: kitMem)
    alignas (16) unsigned char kitMem[96 * 1024];
    double  rms; float peak;
};

void drumBegin (DrumJob& j, int pat);
// renders up to budget samples of the loop into out (float, the loop's own samples, from its start); 1 when done
int  drumStep (DrumJob& j, float* out, int budget);
// the gain that brings a finished loop to -17 dBFS RMS, then the limiter its samples go through (the peaks past
// 0.7 rounded off, under -0.5 dBFS): a record's loudness
float drumGain (const DrumJob& j);
float drumLimit (float x);

} // namespace sk
