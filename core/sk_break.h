// IMPAKT — BREAK: a break slicer (machine 35). Own implementation.
//
//  SLOTS    six banks of ten (v95): two of factory breaks (F1, F2: played by sk_drums the first time a track wants
//           them), four of loops the user loads (A .. D; shared by every BREAK track of the project). The host hands
//           a loop over mono, at 32 kHz, levelled and cut to its bars (breakSet, from the staging buffer: the page
//           decodes the file, the plugin keeps the slots in its state); the engine then reads it, a little every
//           block (breakWork): 16 slices a bar on the grid, each one moved onto the attack nearest to it, what it
//           starts with (kick, snare, anything else), its waveform. The loops share one pool, in pieces of 4096
//           samples (the factory's set aside): a slot takes what its loop needs.
//  SLICES   a trig plays its slot from a slice: its own step's (STEP: trigs on every step play the loop as recorded) or
//           the one SLCE (or NOTE) names, for LEN 16ths or on to the next trig. SYNC keeps the loop on the project's
//           tempo without changing its pitch: each 16th of it starts on the grid (the project's swing too) and plays to
//           its end (a slower tempo leaves a breath after each, a faster one cuts them). VARI plays it like a sample:
//           speed and pitch follow the project's tempo against the loop's own. TUNE transposes.
//  CHOP     what each trig may do instead, by chance: the same 16th of another slot of its bank (SWAP: the bar goes on,
//           in another break), another slice (RAND, preferring one that starts like its own), backwards (REV), its start
//           repeated (STUT), an octave, a fifth or a fourth away (PJMP), silence (SKIP); SEED fixes the draws to the step
//           (the same chops on every pass). DUST: the record and the sampler (crackle, hiss, a darker top, a softer,
//           crunchier stage).
#pragma once

#include "sk_math.h"
#include "sk_drums.h"

namespace sk {

enum {
    BRK_BANK = 10, BRK_FBANKS = 2, BRK_BANKS = 6,
    BRK_SLOTS = BRK_BANK * BRK_BANKS,        // 60: F1 F2 (0 .. 19, the factory's), A B C D (20 .. 59, the user's)
    BRK_FACT = BRK_BANK * BRK_FBANKS, BRK_USER = BRK_SLOTS - BRK_FACT,
    BRK_MAXBARS = 8, BRK_MAXLEN = 16 * BRK_MAXBARS, BRK_NPEAK = 128, BRK_LENS = 8, BRK_SEEDS = 33,
    BRK_RATE = 32000,
    BRK_CAP = 20 * BRK_RATE,                 // samples a slot holds (20 s)
    BRK_CH = 4096, BRK_CHS = BRK_CAP / BRK_CH + 1,   // the pool's pieces, and how many a slot may take
    BRK_NCH = 2688,                          // the pool: 86 s of pieces for the factory's 20, 255 s for the user's
    BRK_HOP = 64, BRK_HOPS = BRK_CAP / BRK_HOP + 2,
    BRK_SEGS = 4,                            // pieces of a loop sounding at once (the one playing, the ones fading)
    BRK_HEAD = 16,
    BRK_INFO = BRK_HEAD + BRK_MAXLEN + BRK_NPEAK,
    BRK_SLOT_HEAD = 4,                       // for the hosts: the version, the pool used, the loads refused, the factory
    BRK_SLOT_INFO = 4                        // per slot, for the hosts: state, tempo, bars, seconds
};
static_assert (DR_PATS == BRK_FACT, "a factory slot for each groove");
static_assert (DR_RATE == BRK_RATE, "the factory's rate is the slots'");

struct BrkInfo
{
    float bpm;
    int   bars, len, L16;                    // bars, samples, 16ths
    int   onset[BRK_MAXLEN];                 // each slice's first sample (on its attack)
    unsigned char cls[BRK_MAXLEN];           // what it starts with: 1 kick, 2 snare, 0 anything else
    unsigned char str[BRK_MAXLEN];           // how hard (0..255)
    unsigned char peak[BRK_NPEAK];           // the waveform, for the screens
};

struct BreakBank
{
    int     ver;                             // moves on every change (the hosts show the slots again)
    int     state[BRK_SLOTS];                // 0 empty, 1 waiting to be read, 2 ready, 3 a factory break not played yet
    int     len[BRK_SLOTS], bars[BRK_SLOTS]; // as handed over
    BrkInfo b[BRK_SLOTS];
    // the pool: each slot's pieces (tab), the free ones (the user's slots draw on them), loads refused for want of room
    unsigned short tab[BRK_SLOTS][BRK_CHS];
    int     nch[BRK_SLOTS];
    unsigned short freeL[BRK_NCH];
    int     nfree, nuser, refused;
    // the slot being read: where, the band filters (low, mid, high: two biquads each), each band's energy per hop
    int     job, jpos, jhop, jacc;
    float   z[6][2], c[6][5];
    float   acc[3];
    float   env[3][BRK_HOPS];
    float   onv[BRK_HOPS], tmp[BRK_HOPS];
    // the factory break being played (-1: none), its take, which banks a host showed (rendered even when no track asks)
    int     fjob, fwant;
    DrumJob dj;
    float   fbuf[DR_MAXLEN];
    short   stage[BRK_CAP];                  // a loop from the host, before breakSet takes it
    short   pool[BRK_NCH * BRK_CH];

    inline short at (int s, int i) const     { return pool[((int) tab[s][i >> 12] << 12) | (i & (BRK_CH - 1))]; }
    void  reset();
    int   ready (int s) const      { return s >= 0 && s < BRK_SLOTS && state[s] == 2; }
    int   resolve (int s) const;                // the slot played for a knob on s: s, else the next one ready in its bank (-1: none)
    int   work (int budget);                    // reads the waiting slots, budget samples at most; 1 when one is done
    void  finish (int s);
    bool  take (int s, const short* x, int n);  // a user slot gets n samples (its old pieces back to the pool first)
    void  drop (int s);                         // a user slot gives its pieces back
    void  copyOut (int s, short* out) const;    // its samples, in one piece (the plugin's project)
    int   factory (int budget, const int* want);   // plays the factory break wanted most; 1 when one is done
};

// a piece of a loop that sounds: from a slice's attack to the next one (SYNC), or on (VARI), forward or backwards
struct BrkSeg
{
    int    on, brk, dir, loop;
    double pos, stop;                        // where it reads (samples, from the loop's start), where it ends
    float  rate;                             // (unused)
    float  g, gInc;                          // its gain, and where it goes (in at the start, out when cut)
};

struct BreakState
{
    BrkSeg s[BRK_SEGS];
    // the cursor: the trig's slot and slice, how far it has gone (16ths of the loop), how it runs
    int    on, brk, dir, stutN, pj, skip;
    double b0, tau;
    float  rlen, stutLen;
    int    ph, pi;                           // what it plays next: 0 STUT's repeats, 1 REV's window, 2 the pieces on, 3 VARI's run; how many
    double next, f0;                         // when it starts the next piece (16ths since the trig), where the pieces on begin
    int    base, k0;                         // the slice they begin from; the trig's step (the swing's parity)
    float  env, envT, gate, rel;             // DEC's fade (env glides to envT), the LEN gate (samples), the release
    int    flags;                            // the last trig: 1 RAND, 2 REV, 4 STUT, 8 PJMP, 16 SKIP, 32 SWAP
    int    slice;
    float  lp1, lp2, crk, hp;                // DUST: tone, crackle, its high-pass
    float  pos;                              // the cursor (16ths of the loop, wrapped), for the screen
};

} // namespace sk
