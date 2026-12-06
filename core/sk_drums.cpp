// IMPAKT — the factory breaks (see sk_drums.h): the kit, the room, the grooves, the render
#include "sk_drums.h"

namespace sk {

namespace {

const float SR = (float) DR_RATE;
inline float t60 (float sec) { return expf_ (-6.9077553f / (maxf (sec, 0.0005f) * SR)); }   // a decay to -60 dB in sec
inline u32 hashu (u32 x) { x ^= x >> 16; x *= 0x7FEB352Du; x ^= x >> 15; x *= 0x846CA68Bu; x ^= x >> 16; return x; }

// a contact: a stick's (short) or a hand's or a felt beater's (longer), a half-sine of force; up to four at once. Its
// length shapes what the drum gets: the shorter, the brighter (its spectrum falls past 1.5 / length)
struct Pulse
{
    float pos[4], len[4], amp[4];
    void reset() { for (int i = 0; i < 4; ++i) { len[i] = 0.0f; pos[i] = 0.0f; amp[i] = 0.0f; } }
    // a contact of l samples whose force adds up to `area`, starting `delay` samples from now
    void add (float l, float area, float delay = 0.0f)
    {
        int k = 0;
        for (int i = 0; i < 4; ++i) { if (len[i] <= 0.0f) { k = i; break; } if (pos[i] > pos[k]) k = i; }
        l = maxf (l, 1.0f);
        len[k] = l; pos[k] = -delay; amp[k] = area * PI / (2.0f * l);
    }
    inline float tick()
    {
        if (len[0] <= 0.0f && len[1] <= 0.0f && len[2] <= 0.0f && len[3] <= 0.0f) return 0.0f;
        float x = 0.0f;
        for (int i = 0; i < 4; ++i)
        {
            if (len[i] <= 0.0f) continue;
            if (pos[i] >= 0.0f) x += amp[i] * sin2pi (0.5f * pos[i] / len[i]);
            pos[i] += 1.0f;
            if (pos[i] >= len[i]) len[i] = 0.0f;
        }
        return x;
    }
    bool busy() const { return len[0] > 0.0f || len[1] > 0.0f || len[2] > 0.0f || len[3] > 0.0f; }
};

// the modes of one drum or cymbal: each a damped rotation (z <- z r e^(i w) + the force), heard as its imaginary part
// (a struck mode starts from rest: no click). Struck again, it rings on with what it had. Quiet for long, it sleeps.
template <int N0> struct Modes
{
    enum { N = (N0 + 3) & ~3 };
    int   n, quiet, cnt;
    float zr[N], zi[N], f[N], r[N], cr[N], ci[N], ex[N];
    void init() { n = 0; quiet = 1; cnt = 0; for (int k = 0; k < N; ++k) { zr[k] = zi[k] = 0.0f; f[k] = 0.0f; r[k] = 0.0f; cr[k] = ci[k] = 0.0f; ex[k] = 0.0f; } }
    void add (float hz, float sec, float a)
    {
        if (n >= N) return;
        if (hz >= 0.46f * SR) return;                       // (above the band: not there)
        f[n] = hz / SR; r[n] = t60 (sec); ex[n] = a; ++n;
    }
    void rot (float mul)
    {
        for (int k = 0; k < n; ++k)
        {
            const float ff = minf (f[k] * mul, 0.48f);
            cr[k] = r[k] * cos2pi (ff); ci[k] = r[k] * sin2pi (ff);
        }
    }
    void decay (int k, float sec) { r[k] = t60 (sec); }
    // an impulse (a stick on metal): each mode gets its share, times a
    void strike (float a) { for (int k = 0; k < n; ++k) zr[k] += ex[k] * a; quiet = 0; cnt = 0; }
    void strikeK (int k, float a) { zr[k] += ex[k] * a; quiet = 0; cnt = 0; }
    inline float tick (float x)
    {
        if (quiet) { if (x == 0.0f) return 0.0f; quiet = 0; cnt = 0; }
        // (in three loops, so that each one runs in parallel: the rotation, the force, the sum)
        const int m = (n + 3) & ~3;
        for (int k = 0; k < m; ++k)
        {
            const float a = zr[k] * cr[k] - zi[k] * ci[k], b = zr[k] * ci[k] + zi[k] * cr[k];
            zr[k] = a; zi[k] = b;
        }
        if (x != 0.0f) for (int k = 0; k < m; ++k) zr[k] += ex[k] * x;
        float y0 = 0.0f, y1 = 0.0f, y2 = 0.0f, y3 = 0.0f;
        for (int k = 0; k < m; k += 4) { y0 += zi[k]; y1 += zi[k + 1]; y2 += zi[k + 2]; y3 += zi[k + 3]; }
        if (++cnt >= 512)
        {
            cnt = 0;
            if (x == 0.0f && level() < 1e-9f) { for (int k = 0; k < N; ++k) zr[k] = zi[k] = 0.0f; quiet = 1; }
        }
        return (y0 + y1) + (y2 + y3);
    }
    float level() const { float e = 0.0f; for (int k = 0; k < n; ++k) e += zr[k] * zr[k] + zi[k] * zi[k]; return e; }
    float amp (int k) const { return sqrtf_ (zr[k] * zr[k] + zi[k] * zi[k]); }
};

// a band of noise: Simper's state-variable filter (its band-pass brought to unity at the centre)
struct Band
{
    Svf s;
    void set (float fc, float q) { s.reset(); s.set (fc, q, SR); }
    void tune (float fc, float q) { s.set (fc, q, SR); }               // (its state kept: it is ringing)
    inline float bp (float x) { float l, b, h; s.tick (x, l, b, h); return b * s.k; }
    inline float hp (float x) { float l, b, h; s.tick (x, l, b, h); return h; }
    inline float lp (float x) { float l, b, h; s.tick (x, l, b, h); return l; }
};

// ----------------------------------------------------------------------------------------------------------- the kit

struct KitSpec
{
    float kickF, kickDec, kickBend, kickClick;
    float snF, snDec, wires, snTone;            // the snare: its pitch, ring, wires, how bright its crack
    float hatB, hatDec;                         // the hats: how high, how long (closed)
    float rideF, rideDec;
    float tomF, bongF, congF;
    float lK, lS, lH, lY, lC, lT, lP, lA;       // levels: kick, snare, hats, ride, crash, toms, hand drums, tambourine
};

// 0 bright (a sixties session: a tight high snare, a ride), 1 deep (seventies funk: a dead kick, a fat snare), 2 dry (a
// small booth, everything close), 3 big (a rock kit: a big kick, a low snare), 4 light (soul: a crisp snare, small kick)
const KitSpec KITS[5] = {
    { 60.0f, 0.40f, 0.20f, 0.30f,  250.0f, 0.30f, 0.95f, 0.85f,  0.62f, 1.00f,  520.0f, 2.8f,  150.0f, 430.0f, 250.0f,
      1.05f, 1.15f, 0.40f, 0.30f, 0.40f, 0.80f, 0.70f, 0.40f },
    { 54.0f, 0.32f, 0.15f, 0.18f,  220.0f, 0.24f, 0.80f, 0.60f,  0.48f, 0.90f,  470.0f, 2.4f,  130.0f, 400.0f, 230.0f,
      1.10f, 1.20f, 0.37f, 0.36f, 0.38f, 0.80f, 0.70f, 0.40f },
    { 62.0f, 0.26f, 0.14f, 0.22f,  232.0f, 0.18f, 0.85f, 0.75f,  0.56f, 0.80f,  500.0f, 2.0f,  145.0f, 420.0f, 240.0f,
      1.05f, 1.20f, 0.38f, 0.34f, 0.36f, 0.80f, 0.70f, 0.38f },
    { 50.0f, 0.58f, 0.24f, 0.34f,  200.0f, 0.36f, 0.70f, 0.70f,  0.50f, 1.10f,  480.0f, 3.2f,  120.0f, 400.0f, 230.0f,
      1.15f, 1.25f, 0.37f, 0.38f, 0.44f, 0.85f, 0.70f, 0.40f },
    { 64.0f, 0.30f, 0.16f, 0.24f,  265.0f, 0.22f, 1.05f, 0.90f,  0.70f, 0.85f,  560.0f, 2.6f,  155.0f, 440.0f, 260.0f,
      1.02f, 1.15f, 0.40f, 0.36f, 0.38f, 0.80f, 0.70f, 0.42f },
};

// THE BASS DRUM: a felt beater on a damped head (its modes, air-loaded: closer than a free membrane's), the pitch
// falling as the head rings down (its tension rises with its swing), the felt's click, the push of air
struct Kick
{
    Modes<8> m; Modes<3> kn; Pulse p; Band cf; Rng rng;
    float bend, clk, clkD, click, lv; int cnt;
    void init (const KitSpec& K, float mul, u32 seed)
    {
        static const float R[7] = { 1.0f, 1.47f, 1.98f, 2.36f, 2.82f, 3.30f, 3.88f };
        static const float A[7] = { 1.0f, 0.70f, 0.50f, 0.55f, 0.35f, 0.35f, 0.25f };
        static const float D[7] = { 1.0f, 0.40f, 0.28f, 0.30f, 0.20f, 0.18f, 0.15f };
        rng.seed (seed);
        m.init(); p.reset();
        for (int k = 0; k < 7; ++k) m.add (K.kickF * mul * R[k] * (1.0f + 0.012f * rng.bi()), K.kickDec * D[k], A[k]);
        m.rot (1.0f);
        kn.init(); kn.add (K.kickF * 7.1f, 0.05f, 0.5f); kn.add (K.kickF * 11.3f, 0.04f, 0.35f); kn.add (K.kickF * 15.9f, 0.03f, 0.25f); kn.rot (1.0f);
        bend = K.kickBend; click = K.kickClick; clk = 0.0f; clkD = t60 (0.016f); lv = 0.0f; cnt = 0;
        cf.set (2600.0f, 0.8f);
    }
    void hit (float vel)
    {
        p.add ((1.3f - 0.75f * vel) * 0.001f * SR, vel);
        kn.strike (0.5f * vel * vel);
        clk += 3.0f * click * powf_ (vel, 1.5f);
    }
    inline float tick()
    {
        const float x = p.tick();
        if (m.quiet && x == 0.0f && clk < 1e-6f && kn.quiet) return 0.0f;
        if ((++cnt & 7) == 0) m.rot (1.0f + bend * minf (m.amp (0), 1.5f));
        const float y = m.tick (x);
        const float c = clk > 1e-6f ? cf.bp (rng.bi() * clk) : 0.0f; clk *= clkD;
        return y + kn.tick (0.0f) + c + 0.02f * x;
    }
};

// THE SNARE: the batter head's modes (struck a third of the way out: all of them), the resonant head under it (a
// little higher), the wires, which buzz as the heads move (once a swing: the rattle), louder for their share on a soft
// stroke; the stick's crack. A rimshot adds the rim's ring and a harder crack; a cross-stick is the stick's wood on
// the rim, the wires barely
struct Snare
{
    Modes<18> h; Modes<3> rim; Modes<4> xs; Pulse p; Band w1, w2, w3, cb, lc; Rng rng;
    float wenv, wrel, wamt, wtg, clk, tone, lv; int cnt;
    void init (const KitSpec& K, float mul, u32 seed)
    {
        static const float R[14] = { 1.0f, 1.594f, 2.136f, 2.296f, 2.653f, 2.918f, 3.156f, 3.501f, 3.600f, 3.652f, 4.060f, 4.154f, 4.601f, 4.832f };
        static const float A[14] = { 0.8f, 0.75f, 0.62f, 0.55f, 0.50f, 0.44f, 0.40f, 0.36f, 0.33f, 0.30f, 0.27f, 0.25f, 0.22f, 0.20f };
        rng.seed (seed);
        h.init(); rim.init(); xs.init(); p.reset();
        const float f1 = K.snF * mul;
        for (int k = 0; k < 11; ++k)
            h.add (f1 * R[k] * (1.0f + 0.006f * rng.bi()), K.snDec * maxf (0.35f, 1.0f - 0.05f * (float) k), A[k] * (1.0f + 0.2f * rng.bi()));
        h.add (f1 * 1.13f, K.snDec * 0.8f, 0.35f);                  // the resonant head
        static const float RH[6] = { 5.13f, 6.21f, 7.42f, 8.93f, 10.62f, 12.41f };    // (and the batter's higher modes: its crack)
        for (int k = 0; k < 6; ++k) h.add (f1 * RH[k] * (1.0f + 0.01f * rng.bi()), 0.08f - 0.008f * (float) k, 0.26f - 0.025f * (float) k);
        h.rot (1.0f);
        rim.add (880.0f * (1.0f + 0.02f * rng.bi()), 0.10f, 0.6f); rim.add (1460.0f, 0.07f, 0.4f); rim.add (2390.0f, 0.05f, 0.3f); rim.rot (1.0f);
        xs.add (540.0f, 0.045f, 0.9f); xs.add (1130.0f, 0.035f, 0.6f); xs.add (1790.0f, 0.03f, 0.45f); xs.add (2640.0f, 0.02f, 0.3f); xs.rot (1.0f);
        wenv = wtg = 0.0f; wrel = t60 (K.snDec * 0.75f); wamt = K.wires; clk = 0.0f; tone = K.snTone; lv = 0.0f; cnt = 0;
        w1.set (900.0f, 0.6f); w2.set (3400.0f, 0.8f); w3.set (11000.0f, 0.7f); cb.set (4500.0f, 0.5f); lc.set (0.75f * f1, 0.7071f);
    }
    void sym (float a) { wtg = maxf (wtg, 0.18f * wamt * a); }
    void hit (float vel, int art)
    {
        if (art == 2) { xs.strike (vel); p.add (0.0006f * SR, 0.03f * vel); clk += 0.1f * vel; return; }
        const float l = (art == 1 ? 0.4f : (1.1f - 0.5f * vel * tone)) * 0.001f * SR;
        p.add (l, vel * (art == 1 ? 1.2f : 1.0f));
        clk += (art == 1 ? 0.7f : 0.25f * tone) * vel * vel;
        if (art == 1) rim.strike (vel);
    }
    inline float tick()
    {
        const float x = p.tick();
        if (h.quiet && x == 0.0f && wenv < 1e-5f && clk < 1e-6f && rim.quiet && xs.quiet) return 0.0f;
        const float y = lc.hp (h.tick (x));          // (the head's push under its pitch: what a mic barely takes)
        if ((++cnt & 3) == 0) lv = sqrtf_ (h.zr[0] * h.zr[0] + h.zi[0] * h.zi[0] + h.zr[1] * h.zr[1] + h.zi[1] * h.zi[1] + h.zr[11] * h.zr[11] + h.zi[11] * h.zi[11]);
        // the wires: on the heads' swing (a soft stroke gives them a larger share), slapping once a cycle
        if ((cnt & 3) == 0) wtg = wamt * powf_ (minf (lv, 2.0f) + 1e-9f, 0.7f);
        wenv = maxf (wtg, wenv * wrel);
        const float a0 = h.amp (0) + 1e-6f, buzz = 0.45f + 0.55f * absf (h.zi[0]) / a0;
        float w = rng.bi() * wenv * buzz;
        w = w3.lp (w1.hp (w) + 0.7f * w2.bp (w));
        const float c = clk > 1e-6f ? cb.hp (rng.bi() * clk) : 0.0f; clk *= 0.78f;
        return y * 0.36f + w * 0.6f + c * 0.35f + rim.tick (0.0f) * 0.35f + xs.tick (0.0f) * 0.8f;
    }
};

// THE HI-HATS: two cymbals' partials, damped by how closed they are (an open hat rings, a closed one chokes it), the
// shimmer of the noise they make together (high, rattling when open), the stick's tick; the pedal's chick (the two
// cymbals shut: lower)
struct Hat
{
    enum { N = 16 };
    Modes<N> m; Band hp, pk, pb, tb; Rng rng;
    float Tc[N], To[N], open, ne, nd, tk, pe, rat, gm, hpF;
    void init (const KitSpec& K, u32 seed)
    {
        rng.seed (seed);
        m.init();
        const float lo = 2600.0f * (0.75f + 0.5f * K.hatB), hi = 14200.0f;
        for (int k = 0; k < N; ++k)
        {
            const float u = ((float) k + 0.5f * rng.uni()) / (float) N;
            const float hz = k < 4 ? (480.0f + 900.0f * rng.uni()) * (0.8f + 0.4f * K.hatB) : lo * powf_ (hi / lo, u);
            const float a = (k < 4 ? 0.07f : 0.45f + 0.55f * rng.uni()) * (0.6f + 0.4f * K.hatB);
            m.add (hz, 0.1f, a);
            Tc[m.n - 1] = K.hatDec * (k < 4 ? 0.13f : 0.10f - 0.04f * u);
            To[m.n - 1] = 0.6f + 0.9f * (1.0f - u) * rng.uni();
        }
        open = -1.0f; setOpen (0.0f);
        ne = tk = pe = 0.0f; rat = 0.0f; gm = 0.12f;
        hpF = 5600.0f * (0.85f + 0.3f * K.hatB); hp.set (hpF, 0.6f); pk.set (9200.0f, 1.2f); pb.set (1700.0f, 0.9f); tb.set (5000.0f, 0.7f);
    }
    void setOpen (float o)
    {
        if (absf (o - open) < 1e-4f) return;
        open = o;
        for (int k = 0; k < m.n; ++k) m.decay (k, Tc[k] + (To[k] - Tc[k]) * o * o);
        m.rot (1.0f);
        nd = t60 (0.06f + 0.85f * o * o);
    }
    void hit (float vel, int art)
    {
        // 0 closed, 1 open, 2 the pedal, 3 half open
        if (art == 2) { setOpen (0.0f); pe += vel; m.strike (0.25f * vel); ne += 0.2f * vel; return; }
        setOpen (art == 1 ? 1.0f : (art == 3 ? 0.35f : 0.0f));
        const float tl = 0.45f + 0.55f * vel;
        for (int k = 0; k < m.n; ++k) m.strikeK (k, vel * powf_ (tl, (float) k / (float) m.n * 2.0f));
        ne += vel * (art ? 1.15f : 1.0f);
        tk += vel * vel;
        hp.tune (hpF * (0.72f + 0.28f * vel), 0.6f);
    }
    inline float tick()
    {
        if (m.quiet && ne < 1e-5f && tk < 1e-5f && pe < 1e-5f) return 0.0f;
        const float y = m.tick (0.0f) * gm;
        rat += (rng.bi() - rat) * 0.004f;
        const float a = 1.0f + 2.2f * open * rat;
        const float n = rng.bi();
        float s = n * ne * a;
        s = hp.hp (s) + 0.5f * pk.bp (s);
        const float t = tk > 1e-5f ? tb.bp (n * tk) : 0.0f, pd = pe > 1e-5f ? pb.bp (rng.bi() * pe) : 0.0f;
        ne *= nd; tk *= 0.93f; pe *= 0.9975f;
        return y + 0.55f * s + 0.25f * t + 0.5f * pd;
    }
};

// THE RIDE: its partials (the bell's few, strong and long, and the bow's many), struck on the bow or on the bell; the
// wash that builds as it is played (the noise of its high partials, following them), the stick's ping
struct Ride
{
    enum { N = 20 };
    Modes<N> m; Band wb, tb; Rng rng;
    float wash, tk, gm;
    int   nb;
    void init (const KitSpec& K, u32 seed)
    {
        rng.seed (seed);
        m.init();
        static const float BR[6] = { 1.0f, 1.72f, 2.44f, 3.09f, 4.37f, 5.71f };
        for (int k = 0; k < 6; ++k) m.add (K.rideF * BR[k] * (1.0f + 0.01f * rng.bi()), K.rideDec * (1.6f - 0.12f * (float) k), 0.45f - 0.04f * (float) k);
        nb = m.n;
        for (int k = 0; k < N - 6; ++k)
        {
            const float u = ((float) k + rng.uni()) / (float) (N - 6);
            m.add (900.0f * powf_ (13500.0f / 900.0f, u), K.rideDec * (0.5f - 0.3f * u), 0.25f + 0.35f * rng.uni());
        }
        m.rot (1.0f);
        wash = tk = 0.0f; gm = 0.15f;
        wb.set (7200.0f, 0.55f); tb.set (4800.0f, 1.6f);
    }
    void hit (float vel, int art)
    {
        // 0 the bow, 1 the bell
        for (int k = 0; k < m.n; ++k) m.strikeK (k, vel * (k < nb ? (art ? 1.8f : 0.35f) : (art ? 0.35f : 1.0f)));
        tk += vel * (art ? 0.4f : 1.0f);
    }
    inline float tick()
    {
        if (m.quiet && tk < 1e-5f && wash < 1e-5f) return 0.0f;
        const float y = m.tick (0.0f) * gm;
        // (the wash follows the bow's partials)
        float e = 0.0f;
        for (int k = nb; k < m.n; k += 3) e += m.zr[k] * m.zr[k] + m.zi[k] * m.zi[k];
        wash += (sqrtf_ (e) - wash) * 0.002f;
        const float n = rng.bi();
        const float w = wb.bp (n * wash), t = tb.bp (n * tk);
        tk *= 0.88f;
        return y + 0.9f * w + 0.35f * t;
    }
};

// THE CRASH: many partials, the high ones dying first (it darkens as it rings), and a bloom of noise
struct Crash
{
    enum { N = 24 };
    Modes<N> m; Band nb; Rng rng;
    float ne, att, nd, gm;
    void init (u32 seed)
    {
        rng.seed (seed);
        m.init();
        for (int k = 0; k < N; ++k)
        {
            const float u = ((float) k + rng.uni()) / (float) N;
            m.add (260.0f * powf_ (13800.0f / 260.0f, u), 3.6f - 2.5f * u, 0.3f + 0.4f * rng.uni() + 0.4f * u);
        }
        m.rot (1.0f);
        ne = att = 0.0f; nd = t60 (2.0f); gm = 0.28f;
        nb.set (5600.0f, 0.4f);
    }
    void hit (float vel) { m.strike (vel); att += vel; }
    inline float tick()
    {
        if (m.quiet && ne < 1e-5f && att < 1e-5f) return 0.0f;
        const float y = m.tick (0.0f) * gm;
        // (the bloom: the noise rises over 6 ms, then dies)
        const float d = att * 0.006f; att -= d; ne = ne * nd + d * 5.0f;
        return y + 0.5f * nb.bp (rng.bi() * ne);
    }
};

// A DRUM struck by stick or hand: the toms (their pitch bending down as they ring), the bongos and congas (thicker
// heads: closer to harmonic; a slap: a short, hard hand and the skin's crack)
struct Drum
{
    Modes<6> m; Pulse p; Band sb, lc; Rng rng;
    float bend, slap, sdec, hand; int cnt;
    void init (float f0, float sec, int hd, u32 seed)
    {
        static const float RT[6] = { 1.0f, 1.594f, 2.136f, 2.296f, 2.653f, 2.918f };
        static const float AT[6] = { 1.0f, 0.45f, 0.35f, 0.30f, 0.20f, 0.18f };
        static const float RH[6] = { 1.0f, 1.52f, 1.98f, 2.46f, 2.95f, 3.48f };
        static const float AH[6] = { 1.0f, 0.50f, 0.35f, 0.20f, 0.15f, 0.10f };
        rng.seed (seed);
        m.init(); p.reset();
        for (int k = 0; k < 6; ++k) m.add (f0 * (hd ? RH[k] : RT[k]) * (1.0f + 0.008f * rng.bi()), sec * (1.0f - 0.1f * (float) k), hd ? AH[k] : AT[k]);
        m.rot (1.0f);
        bend = hd ? 0.03f : 0.09f; hand = hd ? 1.0f : 0.0f; slap = 0.0f; sdec = 0.985f; cnt = 0;
        sb.set (hd ? 3200.0f : 2500.0f, 0.8f); lc.set ((hd ? 0.6f : 0.45f) * f0, 0.7071f);
    }
    void hit (float vel, int art)
    {
        const float l = (hand ? (art ? 0.3f : 2.2f - 0.8f * vel) : (1.1f - 0.5f * vel)) * 0.001f * SR;
        p.add (l, vel * (art ? 0.7f : 1.0f));
        slap += (art ? 1.2f : 0.15f) * vel; sdec = art ? 0.9945f : 0.985f;
    }
    inline float tick()
    {
        const float x = p.tick();
        if (m.quiet && x == 0.0f && slap < 1e-5f) return 0.0f;
        if ((++cnt & 7) == 0) m.rot (1.0f + bend * minf (m.amp (0), 1.5f));
        const float y = lc.hp (m.tick (x));
        const float s = slap > 1e-5f ? sb.bp (rng.bi() * slap) : 0.0f; slap *= sdec;
        return y + 0.5f * s;
    }
};

// THE TAMBOURINE: its jingles (high partials, short), hit as four or five small collisions over a few ms, and noise
struct Tamb
{
    Modes<10> m; Band nb; Rng rng;
    float q[6], qa[6]; int nq; float ne;
    void init (u32 seed)
    {
        rng.seed (seed);
        m.init();
        for (int k = 0; k < 10; ++k) m.add (3800.0f + 8400.0f * rng.uni(), 0.12f + 0.12f * rng.uni(), 0.5f + 0.5f * rng.uni());
        m.rot (1.0f);
        nq = 0; ne = 0.0f;
        nb.set (8200.0f, 0.7f);
    }
    void hit (float vel)
    {
        nq = 0;
        for (int i = 0; i < 5; ++i) { q[nq] = (float) i * (0.0014f + 0.001f * rng.uni()) * SR; qa[nq] = vel * (1.0f - 0.15f * (float) i); ++nq; }
    }
    inline float tick()
    {
        for (int i = 0; i < nq; ++i)
        {
            if (q[i] < 0.0f) continue;
            q[i] -= 1.0f;
            if (q[i] < 0.0f) { m.strike (qa[i]); ne += 0.7f * qa[i]; }
        }
        if (m.quiet && ne < 1e-5f) return 0.0f;
        const float y = m.tick (0.0f);
        const float n = nb.bp (rng.bi() * ne); ne *= 0.9985f;
        return 0.3f * y + 0.6f * n;
    }
};

// ----------------------------------------------------------------------------------------------------------- the take

struct RoomSpec { float size, rt, send, er, comp, tape, lp, hp; };

// 0 small (a studio's live room), 1 medium, 2 a plate-ish echo, 3 a stairwell, 4 a dry booth, 5 a big rock room
const RoomSpec ROOMS[6] = {
    { 0.45f, 0.50f, 0.30f, 0.55f, 0.45f, 0.45f, 10500.0f, 45.0f },
    { 0.60f, 0.75f, 0.36f, 0.50f, 0.50f, 0.45f, 10000.0f, 45.0f },
    { 0.70f, 1.20f, 0.44f, 0.40f, 0.45f, 0.40f, 9500.0f, 48.0f },
    { 1.00f, 2.30f, 0.62f, 0.60f, 0.85f, 0.60f,  9200.0f, 40.0f },
    { 0.30f, 0.32f, 0.18f, 0.50f, 0.40f, 0.50f, 10500.0f, 48.0f },
    { 0.85f, 1.30f, 0.52f, 0.55f, 0.65f, 0.50f, 10000.0f, 40.0f },
};

// the room: early reflections (a few taps off its walls) and a diffuse tail (four lines in a Hadamard loop, each
// damped: the walls take the highs), sized by the spec
struct Room
{
    enum { ER = 1024, DL = 4096 };
    float er[ER]; int ew;
    float d[4][DL]; int dl[4], dw; float lp[4], g[4], damp;
    float inz, erG, lateG;
    int   tap[6]; float tg[6];
    void init (const RoomSpec& R)
    {
        for (int i = 0; i < ER; ++i) er[i] = 0.0f;
        for (int k = 0; k < 4; ++k) { for (int i = 0; i < DL; ++i) d[k][i] = 0.0f; lp[k] = 0.0f; }
        ew = dw = 0; inz = 0.0f;
        static const int BASE[4] = { 1201, 1499, 1753, 2083 };
        static const float TAP[6] = { 0.0031f, 0.0057f, 0.0089f, 0.0123f, 0.0171f, 0.0226f };
        static const float TG[6] = { 0.55f, 0.45f, 0.38f, 0.30f, 0.24f, 0.18f };
        const float sz = 0.35f + 0.65f * R.size;
        for (int k = 0; k < 4; ++k)
        {
            dl[k] = mini ((int) ((float) BASE[k] * sz), DL - 1);
            g[k] = powf_ (10.0f, -3.0f * (float) dl[k] / (R.rt * SR));
        }
        for (int i = 0; i < 6; ++i) { tap[i] = mini ((int) (TAP[i] * sz * SR), ER - 1); tg[i] = TG[i] * (i & 1 ? -1.0f : 1.0f); }
        damp = 1.0f - expf_ (-TWO_PI * (2500.0f + 3500.0f * (1.0f - R.size)) / SR);
        erG = R.er; lateG = 0.7f;
    }
    inline float tick (float x)
    {
        inz += (x - inz) * 0.55f;
        er[ew] = inz;
        float e = 0.0f;
        for (int i = 0; i < 6; ++i) e += tg[i] * er[(ew - tap[i] + ER) & (ER - 1)];
        ew = (ew + 1) & (ER - 1);
        float o[4];
        for (int k = 0; k < 4; ++k) o[k] = d[k][(dw - dl[k] + DL) & (DL - 1)];
        const float h0 = o[0] + o[1], h1 = o[0] - o[1], h2 = o[2] + o[3], h3 = o[2] - o[3];
        const float m[4] = { 0.5f * (h0 + h2), 0.5f * (h1 + h3), 0.5f * (h0 - h2), 0.5f * (h1 - h3) };
        for (int k = 0; k < 4; ++k)
        {
            lp[k] += (m[k] * g[k] - lp[k]) * damp;
            d[k][dw] = lp[k] + (k & 1 ? -0.5f : 0.5f) * e;
        }
        dw = (dw + 1) & (DL - 1);
        return erG * e + lateG * (o[0] - o[1] + o[2] - o[3]) * 0.5f;
    }
};

// the bus: a compressor (fast enough to catch the snare, slow to let it go: the cymbals pump back between hits), then
// the tape (a low bump, its saturation, a little asymmetric, the top it loses) and the record's band
// (a tanh, near enough: smooth, odd, flat past 3)
inline float sat (float x) { return softclip (x); }

struct Bus
{
    float env, thr, ratio, mk, atk, rel, gr;
    float drive, bias, t0, bz, lp1, lp2, la; int cnt;
    Band hp, pres;
    void init (const RoomSpec& R)
    {
        env = 0.0f; gr = 1.0f; cnt = 0; thr = 0.3f; ratio = 1.5f + 3.0f * R.comp; mk = 1.0f + 0.8f * R.comp;
        atk = 1.0f - expf_ (-1.0f / (0.002f * SR)); rel = 1.0f - expf_ (-1.0f / (0.07f * SR));
        drive = 1.0f + 2.5f * R.tape; bias = 0.08f * R.tape; t0 = sat (drive * bias); bz = 0.0f;
        lp1 = lp2 = 0.0f; la = 1.0f - expf_ (-TWO_PI * R.lp / SR);
        hp.set (R.hp, 0.7071f); pres.set (2400.0f, 0.7f);
    }
    inline float tick (float x)
    {
        const float a = absf (x);
        env += (a - env) * (a > env ? atk : rel);
        if ((++cnt & 3) == 0) gr = env > thr ? powf_ (thr / env, 1.0f - 1.0f / ratio) : 1.0f;
        x *= gr * mk;
        bz += (x - bz) * 0.018f;                                    // (about 90 Hz: the head's bump)
        x += 0.22f * bz;
        x = (sat (drive * (x + bias)) - t0) / drive;
        lp1 += (x - lp1) * la; lp2 += (lp1 - lp2) * la;
        const float y = hp.hp (lp2);                                    // (the low cut)
        return y + 0.5f * pres.bp (y);                                // (the mids forward, as the records had them)
    }
};

// ----------------------------------------------------------------------------------------------------------- the grooves

enum { I_KICK, I_SNARE, I_HAT, I_RIDE, I_CRASH, I_TOMH, I_TOMM, I_TOMF, I_BONGH, I_BONGL, I_CONGH, I_CONGL, I_TAMB, I_N };

struct Pat
{
    const char* name; float bpm; int bars, grid; float swing, late;   // late: the snare behind the beat (ms)
    int kit, room; float kMul, sMul;
    const char* lines;
};

// Each line: an instrument, maybe its own offset in ms (+6, -3), then its steps (spaces between bars):
//   K kick · S snare · R rimshot · X cross-stick · H closed hat · O open hat · P pedal hat · Z half-open hat · Y ride ·
//   B ride bell · C crash · T M F the toms · G L bongos · Q U congas · A tambourine
//   '.' nothing, 1 .. 9 a stroke (1 a ghost, 9 an accent), F a flam, f a soft flam, D a drag, s a slap (hand drums)
const Pat PATS[DR_PATS] = {
    // F1
    { "CHAPEL", 136.0f, 4, 16, 0.03f, 3.0f, 0, 1, 1.0f, 1.0f,
      "Y 7.4.7.4.7.4.7.4. 7.4.7.4.7.4.7.4. 7.4.7.4.7.4.7.4. 7.4.7.4.7.....7.\n"
      "C ................ ................ ................ ..........9.....\n"
      "K 9.7.......86.... 9.7.......86.... 9.7.......86.... ..77......8.....\n"
      "S ....9..5.6..9..5 ....9..5.6..9..5 ....9..5.6....8. .6..9..5.6....8.\n" },
    { "PONDER", 112.0f, 2, 16, 0.07f, 4.0f, 1, 0, 1.0f, 1.04f,
      "H 7.4.7.4.7.4.7... 7.4.7.4.7.4.7.4.\n"
      "O ..............7. ................\n"
      "K 9..6......8..6.. 9..6..6...8.....\n"
      "S ....9..3.4..9..3 ....9..3.4..9.3.\n" },
    { "GHOSTS", 100.0f, 2, 16, 0.14f, 5.0f, 1, 0, 1.0f, 1.0f,
      "H 73537353735373.. 7353735373537353\n"
      "O ..............6. ................\n"
      "K 9.7...6...7..6.. 9.7...6...7.....\n"
      "S ....9..2.2..9..2 ....9..2.2.29..2\n" },
    { "BONGO", 116.0f, 2, 16, 0.06f, 3.0f, 0, 2, 1.0f, 0.97f,
      "H 6.4.6.4.6.4.6.4. 6.4.6.4.6.4.6.4.\n"
      "K 9.....7...8..... 9.....7...8..6..\n"
      "S ....9.......9... ....9.......9...\n"
      "G ..5.6..5..5.6..5 ..5.6..5..5.6.55\n"
      "L 7.....7..7....7. 7.....7..7..7...\n" },
    { "VETO", 96.0f, 2, 16, 0.04f, 6.0f, 2, 4, 1.0f, 0.88f,
      "H 7.5.7...7.5.7.5. 7.5.7...7.5.7.5.\n"
      "O ......7......... ......7.........\n"
      "K 9......7..8..... 9......7..8...6.\n"
      "S ....9.......9... ....9.......9..3\n" },
    { "PROXY", 100.0f, 2, 16, 0.05f, 4.0f, 1, 1, 1.0f, 0.95f,
      "H 7.5.7.5.7.5.7.5. 7.5.7.5.7.5.7.5.\n"
      "K 9..7....8.7..... 9..7....8......6\n"
      "S ....9.......9... ....9..3....9...\n" },
    { "STAIRS", 72.0f, 2, 16, 0.05f, 7.0f, 3, 3, 1.0f, 1.0f,
      "H 6.4.6.4.6.4.6.4. 6.4.6.4.6.4.6.4.\n"
      "K 98.....7..7..... 98.....7..7...6.\n"
      "S ....9.......9... ....9.......9...\n" },
    { "BONES", 96.0f, 2, 16, 0.08f, 5.0f, 1, 0, 0.96f, 0.9f,
      "H 6.4.6.4.6.4.6.4. 6.4.6.4.6.4.6.4.\n"
      "K 9..7..7...7..... 9..7..7...7..7..\n"
      "S ....9.......9... ....9...3...9...\n" },
    { "SMOKE", 98.0f, 2, 16, 0.16f, 4.0f, 4, 1, 1.0f, 1.0f,
      "H 6262626262626262 6262626262626262\n"
      "K 9.........8..7.. 9.....6...8.....\n"
      "S ....9..2....9... ....9..2.2..9..2\n" },
    { "HEAT", 112.0f, 2, 16, 0.10f, 3.0f, 0, 0, 1.0f, 1.0f,
      "H 7373737373737373 7373737373737373\n"
      "K 9..7..7..7..8... 9..7...7.7...7..\n"
      "S ....9..3.3..9.3. ....9..3.3..9..3\n" },
    // F2
    { "CHILL", 110.0f, 2, 16, 0.06f, 4.0f, 4, 0, 1.0f, 1.0f,
      "H 7.4.7.4.7.4.7.4. 7.4.7.4.7.4.7.4.\n"
      "K 9.....7.7.....7. 9.....7.7.......\n"
      "S ....9..5....9... ....9..5....9.5.\n" },
    { "SHUFFL", 92.0f, 2, 12, 0.0f, 3.0f, 2, 0, 1.0f, 1.0f,
      "H 7.57.57.57.5 7.57.57.57.5\n"
      "S .2..2.9...2. .2..2.9...22\n"
      "K 9....5...5.. 9.......5...\n" },
    { "STOMP", 103.0f, 2, 16, 0.02f, 3.0f, 3, 5, 1.0f, 1.0f,
      "C 6............... ................\n"
      "H 7.5.7.5.7.5.7.5. 7.5.7.5.7.5.7.5.\n"
      "K 9.......9.7..... 9.......9.7..7..\n"
      "S ....9.......9... ....9.......9...\n" },
    { "PARADE", 90.0f, 2, 16, 0.12f, 3.0f, 4, 0, 1.0f, 1.0f,
      "H 7.5.7.5.7.5.7.5. 7.5.7.5.7.5.7.5.\n"
      "K 9..7...7..7..... 9..7.....7..7...\n"
      "S ..3.9.3..3..9.3. .3..9..3.3..9.33\n" },
    { "CONGA", 112.0f, 2, 16, 0.05f, 3.0f, 0, 1, 1.0f, 1.0f,
      "H 7.5.7.5.7.5.7.5. 7.5.7.5.7.5.7.5.\n"
      "K 9.....7...7..... 9.....7...7...6.\n"
      "S ....9.......9... ....9.......9...\n"
      "Q ..6..6.5..6..6.5 ..6..6.5..6..s.5\n"
      "U 7......7.7....7. 7......7.7....7.\n" },
    { "FOURS", 122.0f, 2, 16, 0.04f, 2.0f, 4, 1, 1.0f, 1.0f,
      "H 6.4.6.4.6.4.6.4. 6.4.6.4.6.4.6.4.\n"
      "K 9..7....9..7.... 9..7....9..7..7.\n"
      "S 6...9...6...9... 6...9...6...9...\n"
      "A ....8.......8... ....8.......8..5\n" },
    { "ROLLS", 118.0f, 2, 16, 0.0f, 2.0f, 0, 1, 1.0f, 1.0f,
      "H 6...6...6...6... 6...6...6.......\n"
      "O ..7...7...7...7. ..7...7.........\n"
      "K 9...9...9...9... 9...9...9...9...\n"
      "S ....9.......9... ....9...........\n"
      "T ................ ........77......\n"
      "M ................ ..........77....\n"
      "F ................ ............7799\n" },
    { "LAZY", 78.0f, 2, 16, 0.18f, 10.0f, 2, 0, 1.0f, 0.96f,
      "H 5353535353535353 5353535353535353\n"
      "K 9......7..7..... 9.....6..7......\n"
      "S ....9.......9... ....9..2....9..2\n" },
    { "PROUD", 104.0f, 2, 16, 0.08f, 4.0f, 1, 0, 1.0f, 1.02f,
      "H 7373737373737373 73737373737373..\n"
      "O ................ ..............7.\n"
      "K 9..7.6....7..6.. 9..7.6....7.....\n"
      "S ....9..3.3..9..3 ....9..3.3..9..3\n" },
    { "GEARS", 106.0f, 2, 16, 0.03f, 3.0f, 3, 1, 1.0f, 1.0f,
      "B 6...6...6...6... 6...6...6...6...\n"
      "H ..5...5...5...5. ..5...5...5...5.\n"
      "K 9.7...7...9..... 9.7...7...9...7.\n"
      "S ....9.......9.3. ....9.......9...\n"
      "M ................ ..............77\n" },
};

// what a line's letter plays: the instrument, the stroke
bool lineInst (char c, int& inst, int& art)
{
    art = 0;
    switch (c)
    {
        case 'K': inst = I_KICK; return true;
        case 'S': inst = I_SNARE; return true;
        case 'R': inst = I_SNARE; art = 1; return true;
        case 'X': inst = I_SNARE; art = 2; return true;
        case 'H': inst = I_HAT; return true;
        case 'O': inst = I_HAT; art = 1; return true;
        case 'P': inst = I_HAT; art = 2; return true;
        case 'Z': inst = I_HAT; art = 3; return true;
        case 'Y': inst = I_RIDE; return true;
        case 'B': inst = I_RIDE; art = 1; return true;
        case 'C': inst = I_CRASH; return true;
        case 'T': inst = I_TOMH; return true;
        case 'M': inst = I_TOMM; return true;
        case 'F': inst = I_TOMF; return true;
        case 'G': inst = I_BONGH; return true;
        case 'L': inst = I_BONGL; return true;
        case 'Q': inst = I_CONGH; return true;
        case 'U': inst = I_CONGL; return true;
        case 'A': inst = I_TAMB; return true;
        default: return false;
    }
}

} // namespace

// ----------------------------------------------------------------------------------------------------------- the kit, whole

struct DrumKit
{
    Kick k; Snare s; Hat h; Ride y; Crash c; Drum th, tm, tf, bh, bl, ch, cl; Tamb a;
    Room room; Bus bus;
    float lv[I_N], snd[I_N], pre[I_N];          // each channel: its level, its send, its preamp's gain
    int   use[I_N], nu;                          // the instruments the groove plays
    int   sym;                                   // (the snare is there: its wires answer the kick)
};
static_assert (sizeof (DrumKit) <= sizeof (((DrumJob*) nullptr)->kitMem), "the kit does not fit its job");

int         drumPats()          { return DR_PATS; }
const char* drumName (int i)    { return PATS[i < 0 ? 0 : (i >= DR_PATS ? DR_PATS - 1 : i)].name; }
float       drumBpm (int i)     { return PATS[i < 0 ? 0 : (i >= DR_PATS ? DR_PATS - 1 : i)].bpm; }
int         drumBars (int i)    { return PATS[i < 0 ? 0 : (i >= DR_PATS ? DR_PATS - 1 : i)].bars; }
int         drumLen (int i)     { const Pat& p = PATS[i < 0 ? 0 : (i >= DR_PATS ? DR_PATS - 1 : i)]; return (int) ((double) p.bars * 240.0 / (double) p.bpm * (double) DR_RATE + 0.5); }

void drumBegin (DrumJob& j, int pat)
{
    pat = pat < 0 ? 0 : (pat >= DR_PATS ? DR_PATS - 1 : pat);
    const Pat& P = PATS[pat];
    j.pat = pat; j.len = drumLen (pat); j.ne = 0; j.ei = 0; j.rms = 0.0; j.peak = 0.0f;
    const double bar = 240.0 / (double) P.bpm * (double) DR_RATE, step = bar / (double) P.grid;
    j.pre = (int) bar;
    j.pos = -j.pre;
    // the kit
    DrumKit& K = *reinterpret_cast<DrumKit*> (j.kitMem);
    j.kit = &K;
    const KitSpec& S = KITS[P.kit];
    const u32 sd = 0x51ED270Bu * (u32) (pat + 1);
    K.k.init (S, P.kMul, sd ^ 1u); K.s.init (S, P.sMul, sd ^ 2u); K.h.init (S, sd ^ 3u); K.y.init (S, sd ^ 4u); K.c.init (sd ^ 5u);
    K.th.init (S.tomF, 0.8f, 0, sd ^ 6u); K.tm.init (S.tomF * 0.76f, 1.0f, 0, sd ^ 7u); K.tf.init (S.tomF * 0.56f, 1.3f, 0, sd ^ 8u);
    K.bh.init (S.bongF, 0.16f, 1, sd ^ 9u); K.bl.init (S.bongF * 0.7f, 0.2f, 1, sd ^ 10u);
    K.ch.init (S.congF, 0.32f, 1, sd ^ 11u); K.cl.init (S.congF * 0.76f, 0.4f, 1, sd ^ 12u);
    K.a.init (sd ^ 13u);
    const RoomSpec& R = ROOMS[P.room];
    K.room.init (R); K.bus.init (R);
    const float L[I_N] = { S.lK, S.lS, S.lH, S.lY, S.lC, S.lT, S.lT, S.lT, S.lP, S.lP, S.lP, S.lP, S.lA };
    const float N[I_N] = { 0.25f, 0.65f, 0.45f, 0.6f, 0.75f, 0.6f, 0.6f, 0.6f, 0.55f, 0.55f, 0.55f, 0.55f, 0.5f };
    // (the preamps: a full stroke peaks near 1.4 into them, a little rounded; the kick and snare's raw peaks are
    // near 2.5, the hats' and the hand drums' near 1.3)
    const float G[I_N] = { 0.55f, 0.6f, 1.0f, 1.0f, 1.0f, 0.8f, 0.8f, 0.8f, 1.0f, 1.0f, 1.0f, 1.0f, 1.0f };
    for (int i = 0; i < I_N; ++i) { K.pre[i] = G[i]; K.lv[i] = L[i]; K.snd[i] = N[i] * R.send; }

    // the events: each line's strokes, the swing, the drummer's feel (the snare behind, a ghost note anywhere near its
    // place), a jitter, the strength varied; the same in both passes (the one before rings into the loop)
    const char* c = P.lines;
    int line = 0;
    while (*c)
    {
        int inst, art;
        if (! lineInst (*c, inst, art)) { while (*c && *c != '\n') ++c; if (*c) ++c; continue; }
        ++c;
        float off = 0.0f;
        if (*c == '+' || *c == '-')
        {
            const float sg = *c == '-' ? -1.0f : 1.0f; ++c; float v = 0.0f;
            while (*c >= '0' && *c <= '9') { v = v * 10.0f + (float) (*c - '0'); ++c; }
            off = sg * v;
        }
        int st = 0;
        for (; *c && *c != '\n'; ++c)
        {
            const char ch = *c;
            if (ch == ' ' || ch == '|') continue;
            const int s = st++;
            if (ch == '.' || ch == '-') continue;
            float vel = 0.0f; int a = art, grace = 0; float gv = 0.0f;
            if (ch >= '1' && ch <= '9') vel = 0.1f + 0.9f * (float) (ch - '1') / 8.0f;
            else if (ch == 'F') { vel = 0.9f; grace = 1; gv = 0.35f; }
            else if (ch == 'f') { vel = 0.65f; grace = 1; gv = 0.25f; }
            else if (ch == 'D') { vel = 0.85f; grace = 2; gv = 0.32f; }
            else if (ch == 's') { vel = 0.8f; a = 1; }
            else continue;
            Rng r; r.seed (hashu ((u32) (pat * 7919 + line * 131 + s * 17 + 1)) | 1u);
            const int inBar = s % P.grid;
            double t = (double) s * step;
            if (P.grid == 16 && (inBar & 1)) t += (double) P.swing * step;
            float ms = off + (inst == I_SNARE ? P.late : 0.0f) + (inst == I_HAT || inst == I_RIDE ? -1.0f : 0.0f);
            if (inst == I_SNARE && vel < 0.4f) ms += -2.0f + 7.0f * r.uni();                  // (a ghost: anywhere near)
            ms += 2.2f * (r.uni() + r.uni() - 1.0f) * 1.7f;
            if (s == 0 && ms < 0.0f) ms = 0.0f;                                             // (the downbeat: not before the loop)
            t += (double) (ms * 0.001f * SR);
            vel = clampf (vel * (1.0f + 0.07f * r.bi()), 0.05f, 1.0f);
            for (int pass = -1; pass <= 0; ++pass)
            {
                const double tt = t + (double) pass * (double) j.len;
                for (int gk = grace; gk >= 0 && j.ne < DR_EVENTS; --gk)
                {
                    const double tg = tt - (double) gk * 0.021 * DR_RATE;
                    if (tg < (double) -j.pre) continue;
                    DrumJob::Ev& e = j.ev[j.ne++];
                    e.t = tg; e.inst = (unsigned char) inst; e.art = (unsigned char) a; e.vel = gk ? gv * (gk == 2 ? 0.9f : 1.0f) : vel;
                }
            }
        }
        if (*c) ++c;
        ++line;
    }
    // the instruments played
    K.nu = 0;
    for (int i = 0; i < I_N; ++i)
    {
        bool u = false;
        for (int e = 0; e < j.ne && ! u; ++e) u = j.ev[e].inst == i;
        if (u) K.use[K.nu++] = i;
    }
    K.sym = 0;
    for (int u = 0; u < K.nu; ++u) if (K.use[u] == I_SNARE) K.sym = 1;
    // in time
    for (int i = 1; i < j.ne; ++i)
    {
        const DrumJob::Ev e = j.ev[i];
        int k = i - 1;
        while (k >= 0 && j.ev[k].t > e.t) { j.ev[k + 1] = j.ev[k]; --k; }
        j.ev[k + 1] = e;
    }
}

int drumStep (DrumJob& j, float* out, int budget)
{
    DrumKit& K = *j.kit;
    const int end = mini (j.len, j.pos + budget);
    for (; j.pos < end; ++j.pos)
    {
        while (j.ei < j.ne && j.ev[j.ei].t <= (double) j.pos)
        {
            const DrumJob::Ev& e = j.ev[j.ei++];
            switch (e.inst)
            {
                case I_KICK:  K.k.hit (e.vel); break;
                case I_SNARE: K.s.hit (e.vel, e.art); break;
                case I_HAT:   K.h.hit (e.vel, e.art); break;
                case I_RIDE:  K.y.hit (e.vel, e.art); break;
                case I_CRASH: K.c.hit (e.vel); break;
                case I_TOMH:  K.th.hit (e.vel, e.art); break;
                case I_TOMM:  K.tm.hit (e.vel, e.art); break;
                case I_TOMF:  K.tf.hit (e.vel, e.art); break;
                case I_BONGH: K.bh.hit (e.vel, e.art); break;
                case I_BONGL: K.bl.hit (e.vel, e.art); break;
                case I_CONGH: K.ch.hit (e.vel, e.art); break;
                case I_CONGL: K.cl.hit (e.vel, e.art); break;
                case I_TAMB:  K.a.hit (e.vel); break;
                default: break;
            }
        }
        float dry = 0.0f, wet = 0.0f;
        for (int u = 0; u < K.nu; ++u)
        {
            const int i = K.use[u];
            float v = 0.0f;
            switch (i)
            {
                case I_KICK:  v = K.k.tick(); if (K.sym) K.s.sym (K.k.m.amp (0)); break;
                case I_SNARE: v = K.s.tick(); break;
                case I_HAT:   v = K.h.tick(); break;
                case I_RIDE:  v = K.y.tick(); break;
                case I_CRASH: v = K.c.tick(); break;
                case I_TOMH:  v = K.th.tick(); break;
                case I_TOMM:  v = K.tm.tick(); break;
                case I_TOMF:  v = K.tf.tick(); break;
                case I_BONGH: v = K.bh.tick(); break;
                case I_BONGL: v = K.bl.tick(); break;
                case I_CONGH: v = K.ch.tick(); break;
                case I_CONGL: v = K.cl.tick(); break;
                default:      v = K.a.tick(); break;
            }
            v = sat (v * K.pre[i]) * K.lv[i]; dry += v; wet += v * K.snd[i];
        }
        const float y = K.bus.tick (dry + K.room.tick (wet));
        if (j.pos >= 0)
        {
            out[j.pos] = y;
            j.rms += (double) y * (double) y;
            j.peak = maxf (j.peak, absf (y));
        }
    }
    return j.pos >= j.len ? 1 : 0;
}

float drumGain (const DrumJob& j)
{
    const float rms = (float) __builtin_sqrt (j.rms / (double) maxi (j.len, 1));
    // (-17 dBFS RMS, unless the peaks would go past what the limiter rounds off: +6 dB over its knee at most)
    return minf (0.14125375f / (rms + 1e-9f), 1.4f / (j.peak + 1e-9f));
}

float drumLimit (float x)
{
    const float a = absf (x);
    if (a <= 0.7f) return x;
    const float y = 0.7f + 0.24f * tanhf_ ((a - 0.7f) / 0.24f);
    return x < 0.0f ? -y : y;
}

} // namespace sk
