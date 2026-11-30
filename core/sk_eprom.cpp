// IMPAKT — EPROM (v91): an analogue VCO clocking an 8-bit ROM of waves (see sk_eprom.h). Own implementation.
#include "sk_engine.h"

namespace sk {

namespace {

EpromRom ROM;
bool romReady = false;

inline float fr1 (float p) { return p - floorf_ (p); }
u32 hU (u32 a) { a ^= a >> 16; a *= 0x7feb352du; a ^= a >> 15; a *= 0x846ca68bu; a ^= a >> 16; return a; }
float hF (u32 a) { return (float) (hU (a) >> 8) * (1.0f / 16777216.0f); }            // [0, 1)
float sawW (float t) { return 2.0f * fr1 (t) - 1.0f; }
float triW (float t) { const float u = fr1 (t + 0.25f); return u < 0.5f ? 4.0f * u - 1.0f : 3.0f - 4.0f * u; }
float sqrW (float t, float w) { return fr1 (t) < w ? 1.0f : -1.0f; }
float foldW (float x) { float u = fr1 ((x + 1.0f) * 0.25f); return u < 0.5f ? 4.0f * u - 1.0f : 3.0f - 4.0f * u; }   // a triangle fold: -1 .. 1
float sinW (double t) { return sin2pi ((float) (t - __builtin_floor (t))); }

// the families' names (the screen)
const char* FAM[8] = { "BASIC", "PULSE", "HARM", "VOX", "RAND", "LOGIC", "FM", "PERC" };

// ---- BASIC: a shape (B), what is done to it (C): RAW, +OCT (its octave over it), FOLD, CLIP, POW (squared out,
// sign kept: softer), MIRR (forward then back in a cycle), QNT (eight levels), PD (its phase bent)
float basicShape (int b, float t)
{
    switch (b)
    {
        case 0: return sin2pi (fr1 (t));
        case 1: return triW (t);
        case 2: return sawW (t);
        case 3: return sqrW (t, 0.5f);
        case 4: return sqrW (t, 0.25f);
        case 5: { const float s = sin2pi (fr1 (t)); return s > 0.0f ? 2.0f * s - 1.0f : -1.0f; }    // half a sine
        case 6: return 2.0f * absf (sin2pi (fr1 (t) * 0.5f)) - 1.0f;                           // a sine rectified
        default: { const float u = fr1 (t); return 2.0f * (1.0f - expf_ (-4.0f * u)) / (1.0f - expf_ (-4.0f)) - 1.0f; }   // a charging ramp
    }
}
void basic (int b, int c, float* w)
{
    for (int n = 0; n < EP_LEN; ++n)
    {
        float t = (float) n / (float) EP_LEN, x;
        switch (c)
        {
            case 0: x = basicShape (b, t); break;
            case 1: x = 0.7f * basicShape (b, t) + 0.45f * basicShape (b, 2.0f * t); break;
            case 2: x = foldW (2.6f * basicShape (b, t)); break;
            case 3: x = clampf (3.0f * basicShape (b, t), -1.0f, 1.0f); break;
            case 4: { const float s = basicShape (b, t); x = s * absf (s); break; }
            case 5: x = basicShape (b, t < 0.5f ? 2.0f * t : 2.0f - 2.0f * t); break;
            case 6: x = floorf_ (basicShape (b, t) * 3.999f + 4.0f) / 3.5f - 1.0f; break;
            default: x = basicShape (b, t * t * (3.0f - 2.0f * t) * 0.6f + t * 0.4f + 0.25f * t * (1.0f - t) * 2.0f); break;
        }
        w[n] = x;
    }
}
// ---- PULSE: 64 widths, 1/65 .. 64/65 (C the fine step, B the coarse one): stepping through them is a PWM
void pulse (int b, int c, float* w)
{
    const float pw = (float) (b * 8 + c + 1) / 65.0f;
    for (int n = 0; n < EP_LEN; ++n) w[n] = sqrW ((float) n / (float) EP_LEN, pw);
}
// ---- HARM: a recipe of partials (B), how many (C: 1 2 3 4 6 8 16 64)
void harm (int b, int c, float* w)
{
    static const int COUNT[8] = { 1, 2, 3, 4, 6, 8, 16, 64 };
    static const int PRIMES[16] = { 1, 2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47 };
    static const int ORGAN[9] = { 1, 2, 3, 4, 6, 8, 10, 12, 16 };
    static const float ORGW[9] = { 1.0f, 0.8f, 0.6f, 0.55f, 0.4f, 0.35f, 0.25f, 0.2f, 0.18f };
    const int cnt = COUNT[c];
    for (int n = 0; n < EP_LEN; ++n) w[n] = 0.0f;
    for (int k = 0; k < cnt; ++k)
    {
        int h; float a;
        switch (b)
        {
            case 0: h = k + 1; a = 1.0f / (float) h; break;                                    // SAW: all, 1/n
            case 1: h = 2 * k + 1; a = 1.0f / (float) h; break;                                // SQR: odd, 1/n
            case 2: h = k + 1; a = 1.0f; break;                                                // EQUAL: a pulse train
            case 3: if (k > 6) return; h = 1 << k; a = 1.0f / sqrtf_ (1.0f + (float) k); break; // OCT: octaves
            case 4: if (k > 8) return; h = ORGAN[k]; a = ORGW[k]; break;                       // ORGAN: drawbars
            case 5: h = 2 * k + 1; a = 1.0f; break;                                            // ODD: odd, equal
            case 6: h = k + 1; a = sqrtf_ ((float) h / (float) cnt); break;                     // HIGH: rising
            default: if (k > 15) return; h = PRIMES[k]; a = 1.0f / sqrtf_ ((float) h); break;   // PRIME
        }
        if (h > EP_LEN / 2 - 1) break;
        for (int n = 0; n < EP_LEN; ++n) w[n] += a * sin2pi (fr1 ((float) (h * n % EP_LEN) / (float) EP_LEN));
    }
}
// ---- VOX: a vowel (B: A E I O U AE ER M), sung by a voice of a size (C: its pitch of reference, 55 .. 440 Hz): the
// partials of that pitch under three formants
void vox (int b, int c, float* w)
{
    static const float F[8][3] = { { 730, 1090, 2440 }, { 530, 1840, 2480 }, { 270, 2290, 3010 }, { 570, 840, 2410 },
        { 300, 870, 2240 }, { 660, 1720, 2410 }, { 490, 1350, 1690 }, { 250, 1150, 2400 } };
    static const float G[3] = { 1.0f, 0.55f, 0.3f }, BW[3] = { 90.0f, 120.0f, 170.0f };
    const float f0 = 55.0f * powf_ (2.0f, (float) c * 3.0f / 7.0f);
    for (int n = 0; n < EP_LEN; ++n) w[n] = 0.0f;
    for (int h = 1; h < EP_LEN / 2; ++h)
    {
        const float f = f0 * (float) h;
        if (f > 5000.0f) break;
        float a = 0.0f;
        for (int k = 0; k < 3; ++k) { const float d = (f - F[b][k]) / BW[k]; a += G[k] / (1.0f + d * d); }
        a *= powf_ ((float) h, -0.6f) * (b == 7 ? (h < 3 ? 2.0f : 0.5f) : 1.0f);
        for (int n = 0; n < EP_LEN; ++n) w[n] += a * sin2pi (fr1 ((float) (h * n % EP_LEN) / (float) EP_LEN + 0.11f * (float) h));
    }
}
// ---- RAND: a seed (B), how smooth (C: every byte, held 2 .. 32, then smooth curves through 16 and 6 points)
void rnd (int b, int c, float* w)
{
    const u32 seed = 0x9e3779b9u * (u32) (b + 1) + 0x51u;
    if (c <= 5)
    {
        const int hold = 1 << c;
        for (int n = 0; n < EP_LEN; ++n) w[n] = 2.0f * hF (seed + (u32) (n / hold) * 0x2545f491u) - 1.0f;
        return;
    }
    const int pts = c == 6 ? 16 : 6;
    for (int n = 0; n < EP_LEN; ++n)
    {
        const float x = (float) n * (float) pts / (float) EP_LEN;
        const int i = (int) x; const float u = x - (float) i;
        auto P = [&] (int k) { return 2.0f * hF (seed + (u32) ((k % pts + pts) % pts) * 0x68e31da4u) - 1.0f; };
        const float p0 = P (i - 1), p1 = P (i), p2 = P (i + 1), p3 = P (i + 2);
        // (Catmull-Rom, round the cycle)
        w[n] = p1 + 0.5f * u * (p2 - p0 + u * (2.0f * p0 - 5.0f * p1 + 4.0f * p2 - p3 + u * (3.0f * (p1 - p2) + p3 - p0)));
    }
}
// ---- LOGIC: bytes made by an operation on the address (B: XOR MUL AND REV GRAY OR POP SQR) and a constant (C)
inline unsigned rev8 (unsigned x) { x = ((x & 0xF0u) >> 4) | ((x & 0x0Fu) << 4); x = ((x & 0xCCu) >> 2) | ((x & 0x33u) << 2); return ((x & 0xAAu) >> 1) | ((x & 0x55u) << 1); }
void logic (int b, int c, unsigned char* out)
{
    static const unsigned K[8] = { 3, 5, 7, 11, 13, 37, 85, 170 };
    for (unsigned n = 0; n < EP_LEN; ++n)
    {
        unsigned v;
        switch (b)
        {
            case 0: v = n ^ ((n * K[c]) >> 3); break;
            case 1: v = n * (unsigned) (c + 2); break;
            case 2: v = (n & (n >> (c % 4 + 1))) * (unsigned) (c / 4 + 2) + n / 2; break;
            case 3: v = rev8 (n) ^ (K[c] << 2); break;
            case 4: { const unsigned g = n ^ (n >> 1), r = (unsigned) c; v = (g << r) | (g >> (8 - r)); break; }
            case 5: v = n | (n >> (c + 1)) | (K[c] & n); break;
            case 6: v = (unsigned) __builtin_popcount (n & (K[c] | 0x81u)) * 36u; break;
            default: v = (n * n) >> (c % 8); break;
        }
        out[n] = (unsigned char) (v & 255u);
    }
}
// ---- FM: a carrier and a modulator at a ratio (B: 1:1 1:2 1:3 2:1 3:2 1:4 3:1 5:2), an index (C: 0.5 .. 8)
void fm (int b, int c, float* w)
{
    static const int RC[8] = { 1, 1, 1, 2, 3, 1, 3, 5 }, RM[8] = { 1, 2, 3, 1, 2, 4, 1, 2 };
    static const float IX[8] = { 0.5f, 1.0f, 1.5f, 2.0f, 3.0f, 4.0f, 6.0f, 8.0f };
    for (int n = 0; n < EP_LEN; ++n)
    {
        const double t = (double) n / (double) EP_LEN;
        w[n] = sinW (RC[b] * t + IX[c] * 0.159155 * sinW (RM[b] * t));
    }
}
// ---- PERC: a hit in one cycle (B: KICK SNARE TICKS STAIR DECAY BURST SINC METAL), its shape (C); played slowly, a
// rhythm; played fast, a tone of its own
void perc (int b, int c, float* w)
{
    const float cf = (float) c / 7.0f;
    double ph = 0.0;
    for (int n = 0; n < EP_LEN; ++n)
    {
        const float t = (float) n / (float) EP_LEN;
        float x;
        switch (b)
        {
            case 0:    // a kick: a sine falling from high, its fall and its length by C
            {
                const float f = 2.0f + (24.0f + 40.0f * cf) * expf_ (-t * (10.0f + 30.0f * cf));
                ph += (double) f / (double) EP_LEN;
                x = sinW (ph) * expf_ (-t * (3.0f + 6.0f * cf));
                break;
            }
            case 1:    // a snare: a tone and noise, more noise along C
            {
                ph += 9.0 / (double) EP_LEN;
                x = ((1.0f - 0.8f * cf) * sinW (ph) + (0.3f + 0.9f * cf) * (2.0f * hF (0xC0FFEEu + (u32) n) - 1.0f)) * expf_ (-t * 7.0f);
                break;
            }
            case 2:    // ticks: C + 2 spikes, each falling
            {
                const float k = (float) (c + 2), u = fr1 (t * k);
                x = expf_ (-u * 40.0f) * (1.0f - 0.6f * t) * 2.0f - 1.0f;
                break;
            }
            case 3: x = floorf_ (t * (float) (c + 2)) / (float) (c + 1) * 2.0f - 1.0f; break;   // a stair of C + 2 steps
            case 4: x = expf_ (-t * (2.0f + 6.0f * (float) c)) * 2.0f - 1.0f; break;            // a decay, sharper along C
            case 5:    // a burst: a sine 4 .. 32 times the note, in a window at the cycle's start
            {
                const float win = t < 0.3f ? sin2pi (t / 0.6f) : 0.0f;
                x = win * sin2pi (fr1 (t * (float) (4 * (c + 1))));
                break;
            }
            case 6: { const float a = (t - 0.5f) * (6.0f + 10.0f * (float) c) * 3.14159f; x = absf (a) < 1e-4f ? 1.0f : sin2pi (fr1 (a * 0.15915494f)) / a; break; }   // a sinc
            default:   // metal: odd partials far apart, C + 1 of them
            {
                static const int H[8] = { 1, 3, 7, 11, 17, 23, 29, 37 };
                x = 0.0f;
                for (int k = 0; k <= c; ++k) x += sin2pi (fr1 ((float) (H[k] * n % EP_LEN) / (float) EP_LEN + 0.37f * (float) k)) / sqrtf_ ((float) (k + 1));
                break;
            }
        }
        w[n] = x;
    }
}

void makeWave (int a, int b, int c, unsigned char* out)
{
    if (a == 5) { logic (b, c, out); return; }
    float w[EP_LEN];
    switch (a)
    {
        case 0: basic (b, c, w); break;
        case 1: pulse (b, c, w); break;
        case 2: harm (b, c, w); break;
        case 3: vox (b, c, w); break;
        case 4: rnd (b, c, w); break;
        case 6: fm (b, c, w); break;
        default: perc (b, c, w); break;
    }
    // its peak at full scale (what it was made around 0 stays round the converter's middle)
    float pk = 0.0f;
    for (int n = 0; n < EP_LEN; ++n) pk = maxf (pk, absf (w[n]));
    const float g = pk > 1e-9f ? 1.0f / pk : 0.0f;
    for (int n = 0; n < EP_LEN; ++n)
    {
        const float v = 127.5f + 127.5f * w[n] * g;
        out[n] = (unsigned char) (v < 0.0f ? 0 : v > 255.0f ? 255 : (int) (v + 0.5f));
    }
}

// the converter's ladder: each data line's weight off by up to this share at DAC 100 % (the MSB least, as trimmed)
const float DAC_ERR[8] = { 0.45f, -0.4f, 0.36f, -0.32f, 0.3f, -0.26f, 0.22f, -0.18f };
// the modulator's ratios (FMR), the steps of a cycle (STEP)
const float FMR[EP_FMRS] = { 0.25f, 0.5f, 1.0f, 1.5f, 2.0f, 2.5f, 3.0f, 4.0f, 5.0f, 6.0f, 7.0f, 8.0f };
const int   STEPN[EP_STEPS] = { 256, 128, 64, 32, 16, 8 };

// the common amplitude envelope (as sk_engine.cpp's)
inline float ampTickE (Voice& v, float attInc, float coef)
{
    if (v.astage == 0)      { v.aenv += attInc; if (v.aenv >= 1.0f) { v.aenv = 1.0f; v.astage = 1; } }
    else if (v.astage == 1) { if (v.aHoldLeft > 0.0f) v.aHoldLeft -= 1.0f; else v.astage = 2; }
    else                    v.aenv *= v.hrel > 0.0f ? v.hrel : coef;
    return v.ecrv < 0.9995f ? envCurve (v.aenv, v.astage, v.ecrv) : v.aenv;
}

// the wave a chunk reads: the ROM's bytes at A B C, every (256 / N)th (the counter's low lines unused), its low data
// lines held low (BITS) into the ladder (DAC), crossfaded to one data line alone (TAP, TMIX); and their running sums
// (a cycle's worth: c[N] its mean), so a stretch of the stair is read at once whatever its steps
void buildTable (EpromState& s, int w, int N, int bits, float dac, int tap, float tmix)
{
    const unsigned char* src = ROM.w[w];
    const unsigned mask = (0xFFu << (8 - bits)) & 0xFFu;
    float wt[8], fs = 0.0f;
    for (int i = 0; i < 8; ++i) { wt[i] = (float) (1 << i) * (1.0f + dac * DAC_ERR[i]); if (mask & (1u << i)) fs += wt[i]; }
    const float ifs = fs > 0.0f ? 2.0f / fs : 0.0f;
    const int stride = EP_LEN / N;
    const float tm = tap > 0 ? tmix : 0.0f, line = (float) (8 - tap);
    s.c[0] = 0.0f;
    for (int j = 0; j < N; ++j)
    {
        const unsigned by = src[j * stride], d = by & mask;
        float v = 0.0f;
        for (int i = 0; i < 8; ++i) if (d & (1u << i)) v += wt[i];
        float y = v * ifs - 1.0f;
        if (tm > 0.0f) y = (1.0f - tm) * y + tm * (((by >> (int) line) & 1u) ? 1.0f : -1.0f);
        s.t[j] = y;
        s.c[j + 1] = s.c[j] + y / (float) N;
    }
    s.n = N;
}

// the stair's area from the start of a cycle to p (p >= 0, in cycles)
inline double area (const EpromState& s, double p)
{
    const double k = __builtin_floor (p), f = p - k;
    const double x = f * (double) s.n;
    int j = (int) x; if (j >= s.n) j = s.n - 1;
    return k * (double) s.c[s.n] + (double) s.c[j] + (x - (double) j) * (double) s.t[j] / (double) s.n;
}
inline float valueAt (const EpromState& s, double p)
{
    int j = (int) ((p - __builtin_floor (p)) * (double) s.n); if (j >= s.n) j = s.n - 1; if (j < 0) j = 0;
    return s.t[j];
}

} // namespace

void epromFactory()
{
    if (romReady) return;
    for (int a = 0; a < 8; ++a) for (int b = 0; b < 8; ++b) for (int c = 0; c < 8; ++c) makeWave (a, b, c, ROM.w[a * 64 + b * 8 + c]);
    romReady = true;
}
const EpromRom& epromRom() { return ROM; }
const char* epromFamily (int a) { return FAM[a & 7]; }

// ---- the voice
void Engine::epromTrigger (Voice& v, const float* P)
{
    (void) P;
    EpromState& s = v.ep;
    s.pm = 0.0; s.ps = 0.0; s.pf = 0.0; s.sub = 1.0f;
    s.swe = 1.0f; s.pe = 1.0f;
    if (s.wdN <= 0) { s.wd = 0.0f; s.wdT = 0.0f; }
    s.key = -1;
    v.os2.reset (HB1); s.os4.reset (HB2);
    v.aenv = 1.0f; v.astage = 1;                 // (the attack: ATK, on the voice)
}

void Engine::epromRender (Voice& v, const float* P, float tuneSt, int n, float* out)
{
    EpromState& s = v.ep;
    // the address (A B C), the ROM side (STEP BITS DAC TAP TMIX): the table, made again when they change
    const int A = idxOf (P[P_A], 8), B = idxOf (P[P_B], 8), C = idxOf (P[P_C], 8);
    const int N = STEPN[idxOf (P[P_S8], EP_STEPS)], bits = 8 - idxOf (P[P_S9], EP_BITS), tap = idxOf (P[P_S10], EP_TAPS);
    const float tmix = P[P_S11], dac = P[P_S13];
    const int key = (((A * 64 + B * 8 + C) * 8 + (N >> 3)) * 9 + bits) * 9 + tap;
    const int dq = (int) (dac * 255.0f), tq = (int) (tmix * 255.0f);
    if (key != s.key || dq != s.kd || tq != s.kt) { buildTable (s, A * 64 + B * 8 + C, N, bits, dac, tap, tmix); s.key = key; s.kd = dq; s.kt = tq; }
    s.cc = A * 64 + B * 8 + C;
    // the VCO: SYNC (OFF below 2 %: free; x1 .. x8), its sweep (+ up to 12 over STIM), FM (EXP: +-3 octaves; LIN: +-3
    // times, stalling at zero) from a sine at FMR x the note, the pitch envelope, DRFT (wander, jitter, flat at the top)
    const bool syncOn = P[P_D] >= 0.02f || P[P_S3] > 0.002f;
    const float rBase = P[P_D] >= 0.02f ? 1.0f + 7.0f * (P[P_D] - 0.02f) / 0.98f : 1.0f;
    const float swA = 12.0f * P[P_S3] * P[P_S3], swC = decayCoef (0.005f * powf_ (400.0f, P[P_S4]), sr);
    const float fmD = 3.0f * P[P_E] * P[P_E], fmr = FMR[idxOf (P[P_S1], EP_FMRS)];
    const bool lin = idxOf (P[P_S2], 2) == 1;
    const float peSt = (P[P_S5] - 0.5f) * 2.0f * 48.0f, peC = decayCoef (0.002f * powf_ (500.0f, P[P_S6]), sr);
    const float dr = P[P_S7], jit = 0.003f * dr, droop = 0.6e-7f * dr, jk = 1.0f - expf_ (-6.2831853f * 400.0f * 0.5f / sr);
    const float subL = P[P_S12];
    // the wander: a new place every 0.3 .. 1.2 s, glided to slowly (+-8 cents at DRFT 100 %)
    if (--s.wdN <= 0) { s.wdT = v.rng.bi(); s.wdN = (int) ((0.3f + 0.9f * v.rng.uni()) * sr / (float) CHUNK); }
    s.wd += (s.wdT - s.wd) * (0.4f * (float) CHUNK / sr);          // (a glide of some 2.5 s)
    const float wander = semis (dr * 0.08f * s.wd);
    // the converter's RC (TONE: 400 Hz .. open), the DC block, the VCA
    const float tone = P[P_S14], fc = 400.0f * exp2f_ (tone * 5.6f);
    const float rc = tone >= 0.995f ? 1.0f : 1.0f - expf_ (-6.2831853f * fc / sr);
    const float dcR = 1.0f - 6.2831853f * 6.0f / sr;
    const float T = 0.01f * powf_ (400.0f, P[P_DEC]);
    const float dc = decayCoef (T, sr), att = 1.0f / (0.0002f * sr);
    const float g = 0.82f / (1.0f + 0.45f * subL);
    const double h = 0.25 / (double) sr;
    float lvl = 0.0f, clk = 0.0f, sy = 1.0f;
    for (int i = 0; i < n; ++i)
    {
        const float f0 = 65.41f * semis (tuneSt + peSt * s.pe) * wander;
        const float ratio = syncOn ? rBase + swA * s.swe : 1.0f;
        float y2[4];
        for (int k = 0; k < 4; ++k)
        {
            const float m = sin2pi ((float) s.pf);
            s.pf += (double) (f0 * fmr) * h; s.pf -= __builtin_floor (s.pf);
            float fv = f0 * ratio;
            if (fmD > 0.0f) fv = lin ? maxf (0.0f, fv * (1.0f + fmD * m)) : fv * exp2f_ (fmD * m);
            if (dr > 0.0f) { s.jt += jk * (v.rng.bi() - s.jt); fv *= 1.0f + jit * s.jt; fv /= 1.0f + droop * fv * (float) N; }
            const double dps = (double) fv * h, dpm = (double) f0 * h;
            // the counter through this quarter-sample, the sync's reset in it (the note's cycle ends at tau), the sub
            // flipping each time the counter overflows (or its top line falls at a reset)
            double acc = 0.0, sAcc = 0.0;
            double segT[2] = { 1.0, 0.0 };
            const bool rst = syncOn && s.pm + dpm >= 1.0;
            if (rst) { segT[0] = (1.0 - s.pm) / dpm; segT[1] = 1.0 - segT[0]; }
            for (int q = 0; q < 2; ++q)
            {
                const double tw = segT[q];
                if (tw <= 0.0) continue;
                const double p0 = s.ps, dp = dps * tw;
                acc += dp > 1e-12 ? (area (s, p0 + dp) - area (s, p0)) / dp * tw : (double) valueAt (s, p0) * tw;
                // the sub: the overflows in this stretch (a fraction of it each)
                double at = 0.0, pp = p0;
                while (dp > 1e-12 && __builtin_floor (pp) < __builtin_floor (p0 + dp) && at < 1.0)
                {
                    const double u = (__builtin_floor (pp) + 1.0 - p0) / dp;
                    sAcc += (double) s.sub * (u - at) * tw;
                    s.sub = -s.sub; at = u; pp = __builtin_floor (pp) + 1.0;
                }
                sAcc += (double) s.sub * (1.0 - at) * tw;
                s.ps = p0 + dp; s.ps -= __builtin_floor (s.ps);
                if (q == 0 && rst) { if (s.ps >= 0.5) s.sub = -s.sub; s.ps = 0.0; }
            }
            s.pm += dpm; if (s.pm >= 1.0) s.pm -= __builtin_floor (s.pm);
            y2[k] = (float) acc + subL * (float) sAcc;
            if (k == 0) { clk = fv * (float) N; sy = ratio; }
        }
        float y = v.os2.process (s.os4.process (y2[0], y2[1]), s.os4.process (y2[2], y2[3]));
        s.lp += rc * (y - s.lp); y = s.lp;
        const float hp = y - s.dcx + dcR * s.dcy; s.dcx = y; s.dcy = hp;
        const float e = ampTickE (v, att, dc);
        out[i] = hp * g * e;
        lvl = maxf (lvl, e);
        s.swe *= swC; s.pe *= peC;
    }
    s.clk = clk; s.sync = syncOn ? sy : 0.0f; s.f0 = 65.41f * semis (tuneSt + peSt * s.pe) * wander;
    v.level = lvl;
    v.ns += (u32) n;
}

// ---- the screen: the track's voice (or its settings, silent): playing, A B C, the steps, the bits, SYNC (0: off), the
// clock (Hz), where the counter is (0 .. 1), TAP, the note (Hz); then the bytes the converter reads (STEP's N of them,
// BITS applied)
void Engine::epromInfo (int ti, float* out)
{
    for (int k = 0; k < EP_INFO; ++k) out[k] = 0.0f;
    if (ti < 0 || ti >= NUM_TRACKS) return;
    const Track& t = tr[ti];
    const Voice& v = t.voice[t.cur];
    const bool on = v.active && v.machine == M_EPROM && v.level > 1e-3f;
    const float* P = t.p;
    const int A = idxOf (P[P_A], 8), B = idxOf (P[P_B], 8), C = idxOf (P[P_C], 8);
    const int w = on ? v.ep.cc : A * 64 + B * 8 + C;
    const int N = STEPN[idxOf (P[P_S8], EP_STEPS)], bits = 8 - idxOf (P[P_S9], EP_BITS);
    const unsigned mask = (0xFFu << (8 - bits)) & 0xFFu;
    out[0] = on ? 1.0f : 0.0f;
    out[1] = (float) (w / 64); out[2] = (float) ((w / 8) % 8); out[3] = (float) (w % 8);
    out[4] = (float) N; out[5] = (float) bits;
    out[6] = on ? v.ep.sync : (P[P_D] >= 0.02f ? 1.0f + 7.0f * (P[P_D] - 0.02f) / 0.98f : 0.0f);
    out[7] = on ? v.ep.clk : 0.0f;
    out[8] = on ? (float) v.ep.ps : 0.0f;
    out[9] = (float) idxOf (P[P_S10], EP_TAPS);
    out[10] = on ? v.ep.f0 : 0.0f;
    const int stride = EP_LEN / N;
    for (int j = 0; j < N; ++j) out[16 + j] = (float) (ROM.w[w][j * stride] & mask);
}

} // namespace sk
