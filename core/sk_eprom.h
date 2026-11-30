// IMPAKT — EPROM (v91): an analogue VCO clocking an 8-bit ROM of waves. Own implementation, a tribute to the CPU-less
// wavetable oscillators of the modular world: no processor between the oscillator and the waves, a fast analogue
// core whose every cycle moves an address counter one step through a ROM, the byte there straight into a converter.
//
//  THE ROM   512 waves of 256 bytes (8-bit, unsigned), 128 KB: the size of a 1-megabit EPROM. Three digits, A B C
//            (0 .. 7 each), address it as a cube: A the family, B and C the wave in it. Made here (sk_eprom.cpp):
//            BASIC (shapes, B; what is done to them, C), PULSE (64 widths: C, then B, steps a faux PWM), HARM (a
//            recipe, B; how many partials, C), VOX (a vowel, B; the singer's size, C), RAND (a seed, B; how smooth, C),
//            LOGIC (an 8-bit operation on the address, B; its constant, C), FM (a ratio, B; the index, C), PERC (a hit
//            in one cycle, B; its shape, C: played slowly, a rhythm).
//  THE VCO   runs at the note times the steps of a cycle (256 by default: 16.7 kHz for C2), so the converter's steps
//            stay locked to the note: what a 8-bit stair adds lands on the note's own harmonics. Modelled: a slow
//            wander and a jitter of its period, its tracking falling flat at the top of its range (DRFT), exponential
//            or linear FM from a sine at a ratio of the note (LIN stalls at zero, as a core that cannot run backwards),
//            hard sync (the counter sent back to 0 by the note while the VCO runs at SYNC times it), sweeps.
//  OUTPUT    the stair itself, rendered exactly (each step's area over each quarter sample, at four times the rate,
//            then two halfbands down), STEP (the counter's length: 256 .. 8 steps a cycle), BITS (8 .. 1: the low data lines held low),
//            DAC (the converter's ladder mismatched), a bit tap (one data line alone, a pulse wave: TAP, TMIX), SUB
//            (a square an octave down, from the counter's overflow), TONE (the converter's RC filter), the VCA (DEC).
//
//  MAIN      A B C (the digits), SYNC (OFF, x1 .. x8), FM, SIDE (MAIN / VCO / ROM)
//  VCO       FMR (the modulator's ratio), FMT (EXP / LIN), SWEP (an envelope on SYNC: + up to 12), STIM, PENV (a pitch
//            envelope, +-48 semitones), PTIM, DRFT
//  ROM       STEP, BITS, TAP (OFF, D7 .. D0), TMIX, SUB, DAC, TONE
#pragma once
#include "sk_math.h"
#include "sk_os.h"

namespace sk {

enum { EP_WAVES = 512, EP_LEN = 256, EP_STEPS = 6, EP_BITS = 8, EP_TAPS = 9, EP_FMRS = 12, EP_INFO = 272 };

// the ROM (made once): 512 waves of 256 bytes
struct EpromRom { unsigned char w[EP_WAVES][EP_LEN]; };

// a voice: the note's phase (the sync's master), the counter's (cycles of the wave), the modulator's; the sub's flip-
// flop; the sync sweep and pitch envelopes; the wander (now, where it goes, the jitter, its clock); the converter's RC, the
// DC block; the table this chunk reads (the wave through STEP, BITS, DAC, TAP: its N values and their running sums) and
// what it was made from; for the screen: the clock, SYNC, the note, the wave
struct EpromState
{
    double pm, ps, pf;
    float  sub;
    float  swe, pe;
    float  wd, wdT, jt; int wdN;
    float  lp, dcx, dcy;
    HalfbandDown<16> os4;             // (4x down to 2x; the voice's own halfband takes 2x down to the rate)
    float  t[EP_LEN], c[EP_LEN + 1];
    int    key, kd, kt, n;
    float  clk, sync, f0;
    int    cc;
};

void epromFactory();
const EpromRom& epromRom();
// the family names (A), and the names of B and C in a family (for the screen)
const char* epromFamily (int a);

} // namespace sk
