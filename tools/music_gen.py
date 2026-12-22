"""Builds the 6 built-in instrumental tracks for the header music player.

Every note is composed and synthesised here (no samples, no vocals), so the site owns the music outright.
Run:  python tools/music_gen.py   ->  public/assets/music/*.mp3
Needs numpy, scipy, lameenc.
"""
import os
import numpy as np
import lameenc
from scipy.signal import butter, sosfilt, fftconvolve

SR = 44100
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "assets", "music")
rng = np.random.default_rng(7)


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def lp(x, fc, o=2):
    return sosfilt(butter(o, min(fc, SR * 0.45), "low", fs=SR, output="sos"), x)


def hp(x, fc, o=2):
    return sosfilt(butter(o, fc, "high", fs=SR, output="sos"), x)


def bp(x, lo, hi, o=2):
    return sosfilt(butter(o, [lo, min(hi, SR * 0.45)], "band", fs=SR, output="sos"), x)


def sweep_lp(x, f0, f1, chunk=1024):
    """Low-pass whose cut-off glides from f0 to f1 (log) over the signal."""
    out = np.zeros_like(x)
    n = len(x)
    zi = None
    for s in range(0, n, chunk):
        fc = f0 * (f1 / f0) ** (s / max(1, n))
        sos = butter(2, min(fc, SR * 0.45), "low", fs=SR, output="sos")
        if zi is None:
            zi = np.zeros((sos.shape[0], 2))
        out[s:s + chunk], zi = sosfilt(sos, x[s:s + chunk], zi=zi)
    return out


def env_adsr(n, a=0.005, d=0.1, s=0.7, r=0.1, hold=None):
    """Attack/decay/sustain then release over the last r seconds."""
    t = np.arange(n) / SR
    e = np.where(t < a, t / max(a, 1e-6), s + (1 - s) * np.exp(-(t - a) / max(d, 1e-6)))
    rel = int(r * SR)
    if rel and n > rel:
        e[-rel:] *= np.linspace(1, 0, rel) ** 2
    return e


def polyblep_saw(freq, n, phase0=None):
    """Band-limited saw; freq may be a scalar or an array (for vibrato/glide)."""
    f = np.broadcast_to(np.asarray(freq, float), (n,))
    dt = f / SR
    ph = (np.cumsum(dt) + (rng.random() if phase0 is None else phase0)) % 1.0
    y = 2 * ph - 1
    m = ph < dt
    t = ph[m] / dt[m]
    y[m] -= t + t - t * t - 1
    m = ph > 1 - dt
    t = (ph[m] - 1) / dt[m]
    y[m] -= t * t + t + t + 1
    return y


# ---------------------------------------------------------------- instruments
def piano(m, dur, vel=0.8):
    f = hz(m)
    n = int((dur + 1.2) * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    B = 0.00035
    for k in range(1, 11):
        fk = f * k * np.sqrt(1 + B * k * k)
        if fk > 16000:
            break
        T = 2.6 * (261.0 / f) ** 0.45 / (1 + 0.55 * (k - 1))
        a = (1.0 / k ** 1.15) * (0.6 + 0.4 * vel) ** (k * 0.4)
        det = 1 + 0.0009 * (k <= 3)
        y += a * np.exp(-t / T) * (np.sin(2 * np.pi * fk * t) + 0.6 * np.sin(2 * np.pi * fk * det * t + 1.3)) / 1.6
    ham = hp(rng.standard_normal(int(0.006 * SR)), 1500) * np.linspace(1, 0, int(0.006 * SR)) * 0.15
    y[:len(ham)] += ham
    y *= np.minimum(1, t / 0.003)
    off = int(dur * SR)
    rel = np.ones(n)
    rel[off:] = np.exp(-(t[off:] - dur) / 0.18)
    y *= rel * vel
    return lp(y, 2500 + 6000 * vel)


def ks(m, dur, t60=1.5, bright=0.6, mute=False):
    """Karplus-Strong plucked string."""
    f = hz(m)
    N = max(2, int(round(SR / f)))
    n = int(dur * SR)
    per = n // N + 2
    if mute:
        t60 = 0.12
    dec = 10 ** (-3 / (f * t60))
    b = rng.uniform(-1, 1, N)
    b = bright * b + (1 - bright) * np.concatenate([[0], b[:-1]])
    out = np.empty(per * N)
    out[:N] = b
    for k in range(1, per):
        p = out[(k - 1) * N:k * N]
        prev = out[(k - 1) * N - 1] if k > 1 else 0.0
        out[k * N:(k + 1) * N] = dec * 0.5 * (p + np.concatenate([[prev], p[:-1]]))
    y = out[:n]
    fade = min(n, int(0.03 * SR))
    y[-fade:] *= np.linspace(1, 0, fade)
    return y


def amp_cab(x, drive=6.0):
    x = hp(x, 90)
    y = np.tanh(drive * x) / np.tanh(drive)
    y = lp(y, 4800, 4)
    y += 0.25 * bp(y, 1500, 3200)
    return y


def power_chord(root, dur, mute=False):
    y = sum(ks(m, dur, 2.0, 0.7, mute) for m in (root, root + 7, root + 12))
    return amp_cab(y * 0.9, 7.0)


def lead_gtr(m, dur):
    y = ks(m, dur, 6.0, 0.8)
    # light vibrato through a modulated delay line
    n = len(y)
    t = np.arange(n) / SR
    d = (0.0025 + 0.0012 * np.sin(2 * np.pi * 5.5 * t) * np.minimum(1, t / 0.35)) * SR
    idx = np.clip(np.arange(n) - d, 0, n - 1)
    y = np.interp(idx, np.arange(n), y)
    return amp_cab(y * 1.2, 12.0)


def rhodes(m, dur, vel=0.7):
    f = hz(m)
    n = int((dur + 0.8) * SR)
    t = np.arange(n) / SR
    I = 2.2 * np.exp(-t / 0.25) * vel + 0.25
    y = np.sin(2 * np.pi * f * t + I * np.sin(2 * np.pi * f * t))
    y += 0.12 * np.sin(2 * np.pi * f * 7.0 * t) * np.exp(-t / 0.05)
    e = np.exp(-t / 2.2)
    off = int(dur * SR)
    e[off:] *= np.exp(-(t[off:] - dur) / 0.25)
    return y * e * np.minimum(1, t / 0.002) * vel


def pad(ms, dur, cut=1800, att=0.6, rel=1.2):
    n = int((dur + rel) * SR)
    y = np.zeros(n)
    for m in ms:
        for d in (-0.12, -0.05, 0.0, 0.05, 0.12):
            y += polyblep_saw(hz(m) * 2 ** (d / 12), n)
    y = lp(y / (5 * len(ms)), cut, 2)
    t = np.arange(n) / SR
    e = np.minimum(1, t / att)
    off = int(dur * SR)
    e[off:] *= np.exp(-(t[off:] - dur) / (rel / 3))
    return y * e


def supersaw(m, dur, vib=True, cut=7000):
    n = int((dur + 0.25) * SR)
    t = np.arange(n) / SR
    f = hz(m) * (1 + (0.004 * np.sin(2 * np.pi * 5.2 * t) * np.clip((t - 0.25) / 0.3, 0, 1) if vib else 0))
    L = np.zeros(n)
    R = np.zeros(n)
    for i, d in enumerate((-0.22, -0.14, -0.06, 0.0, 0.06, 0.14, 0.22)):
        s = polyblep_saw(f * 2 ** (d / 12), n)
        w = (i - 3) / 3
        L += s * (0.6 - 0.4 * w)
        R += s * (0.6 + 0.4 * w)
    e = env_adsr(n, 0.01, 0.3, 0.8, 0.25)
    return np.stack([hp(lp(L, cut), 180), hp(lp(R, cut), 180)]) * e / 5


def pluck(m, dur, cut0=6000, cut1=500):
    n = int((dur + 0.1) * SR)
    s = polyblep_saw(hz(m), n) + 0.5 * polyblep_saw(hz(m) * 1.005, n)
    t = np.arange(n) / SR
    e = np.exp(-t / 0.09)
    y = lp(s, cut1) + e * (lp(s, cut0) - lp(s, cut1))
    return y * np.exp(-t / 0.22) * 0.6


def bass_synth(m, dur, cut=700, sub=0.6):
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = lp(polyblep_saw(hz(m), n), cut) + sub * np.sin(2 * np.pi * hz(m) * t)
    return y * env_adsr(n, 0.004, 0.15, 0.75, 0.03)


def kick(vel=1.0, tight=False):
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    f = 48 + 110 * np.exp(-t / (0.03 if tight else 0.045))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (0.16 if tight else 0.22))
    y[:int(0.003 * SR)] += hp(rng.standard_normal(int(0.003 * SR)), 2000) * 0.3
    return np.tanh(1.6 * y) * vel


def snare(vel=1.0, tone=190, decay=0.13):
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    nz = bp(rng.standard_normal(n), 1200, 9000) * np.exp(-t / decay)
    tn = np.sin(2 * np.pi * tone * t) * np.exp(-t / 0.05)
    return (0.75 * nz + 0.5 * tn) * vel


def clap(vel=1.0):
    n = int(0.3 * SR)
    t = np.arange(n) / SR
    e = np.zeros(n)
    for o in (0, 0.009, 0.018):
        i = int(o * SR)
        e[i:] += np.exp(-(t[:n - i]) / (0.012 if o < 0.018 else 0.11))
    return bp(rng.standard_normal(n), 900, 5000) * e * 0.5 * vel


def hat(vel=0.5, open_=False):
    n = int((0.3 if open_ else 0.06) * SR)
    t = np.arange(n) / SR
    return hp(rng.standard_normal(n), 7000, 4) * np.exp(-t / (0.09 if open_ else 0.018)) * vel


def crash(vel=0.5):
    n = int(2.2 * SR)
    t = np.arange(n) / SR
    return hp(rng.standard_normal(n), 4500, 2) * np.exp(-t / 0.7) * vel


# ---------------------------------------------------------------- mixing
class Mix:
    def __init__(self, seconds):
        self.n = int(seconds * SR)
        self.bus = {}

    def add(self, bus, sig, t, g=1.0, pan=0.0):
        b = self.bus.setdefault(bus, np.zeros((2, self.n)))
        i = int(t * SR)
        if i >= self.n:
            return
        if sig.ndim == 1:
            a = np.pi / 4 * (pan + 1)
            sig = np.stack([sig * np.cos(a), sig * np.sin(a)]) * 1.414
        k = min(sig.shape[1], self.n - i)
        b[:, i:i + k] += sig[:, :k] * g

    def get(self, bus):
        return self.bus.get(bus, np.zeros((2, self.n)))


def reverb(x, rt=2.2, wet=0.3, pre=0.02, tone=5000):
    n = int(rt * SR)
    t = np.arange(n) / SR
    ir = np.stack([lp(rng.standard_normal(n), tone), lp(rng.standard_normal(n), tone)]) * np.exp(-6.9 * t / rt)
    ir = np.concatenate([np.zeros((2, int(pre * SR))), ir], axis=1)
    ir /= np.sqrt((ir ** 2).sum() / 2)
    w = np.stack([fftconvolve(x[c], ir[c])[:x.shape[1]] for c in range(2)])
    return x + wet * w * 0.35


def delay(x, sec, fb=0.35, wet=0.25):
    d = int(sec * SR)
    y = np.zeros_like(x)
    g = wet
    k = d
    while k < x.shape[1] and g > 0.01:
        y[:, k:] += x[:, :-k] * g
        k += d
        g *= fb
    y = y[::-1]  # ping-pong: swap channels
    return x + y


def sidechain(n, times, depth=0.65, rel=0.16):
    g = np.ones(n)
    L = int(0.5 * SR)
    t = np.arange(L) / SR
    shape = 1 - depth * np.exp(-t / rel) * np.minimum(1, t / 0.004 + 0.0)
    shape[:int(0.004 * SR)] = 1 - depth
    for tm in times:
        i = int(tm * SR)
        k = min(L, n - i)
        if k > 0:
            g[i:i + k] = np.minimum(g[i:i + k], shape[:k])
    return g


def master(x, fade_in=0.5, fade_out=4.0, drive=1.4):
    x = np.stack([hp(c, 28) for c in x])
    x /= np.max(np.abs(x)) + 1e-9
    x = np.tanh(drive * x) / np.tanh(drive)
    n = x.shape[1]
    fi, fo = int(fade_in * SR), int(fade_out * SR)
    x[:, :fi] *= np.linspace(0, 1, fi)
    x[:, -fo:] *= np.linspace(1, 0, fo) ** 1.5
    return x / (np.max(np.abs(x)) + 1e-9) * 0.89


def write_mp3(name, x, title, artist="Gold Strategy Lab"):
    os.makedirs(OUT, exist_ok=True)
    pcm = (np.clip(x.T, -1, 1) * 32767).astype("<i2").tobytes()
    e = lameenc.Encoder()
    e.set_bit_rate(128)
    e.set_in_sample_rate(SR)
    e.set_channels(2)
    e.set_quality(2)
    data = e.encode(pcm) + e.flush()
    # minimal ID3v2.3 tag so players show title/artist
    def frame(fid, txt):
        b = b"\x01" + txt.encode("utf-16")
        return fid.encode() + len(b).to_bytes(4, "big") + b"\x00\x00" + b
    body = frame("TIT2", title) + frame("TPE1", artist) + frame("TALB", "Gold Strategy Lab - Built-in")
    sz = len(body)
    syn = bytes([(sz >> 21) & 127, (sz >> 14) & 127, (sz >> 7) & 127, sz & 127])
    with open(os.path.join(OUT, name), "wb") as fh:
        fh.write(b"ID3\x03\x00\x00" + syn + body + data)
    print(name, round(x.shape[1] / SR, 1), "s", round(len(data) / 1e6, 2), "MB")


# ---------------------------------------------------------------- 1. piano + electric guitar
def track_golden_hour():
    bpm = 96
    b = 60 / bpm
    bar = 4 * b
    chords = [("Am", 45, [57, 60, 64]), ("F", 41, [57, 60, 65]), ("C", 48, [55, 60, 64]), ("G", 43, [55, 59, 62])]
    A = [(0, 76, 1), (1, 74, .5), (1.5, 72, .5), (2, 69, 1.5), (3.5, 72, .5),
         (4, 72, 1), (5, 74, .5), (5.5, 76, .5), (6, 77, 1), (7, 76, 1),
         (8, 79, 1.5), (9.5, 76, .5), (10, 74, 1), (11, 72, 1),
         (12, 74, 1), (13, 71, 1), (14, 67, 1), (15, 69, 1)]
    B = [(0, 81, 2), (2, 79, .5), (2.5, 76, .5), (3, 74, 1),
         (4, 77, 1.5), (5.5, 76, .5), (6, 72, 1), (7, 74, 1),
         (8, 76, 1), (9, 79, 1), (10, 84, 1.5), (11.5, 83, .5),
         (12, 79, 2), (14, 74, 1), (15, 71, 1)]
    nb = 44
    mx = Mix(nb * bar + 4)
    sec = lambda i: ("intro" if i < 4 else "verse" if i < 12 else "lead" if i < 28 else "break" if i < 32 else "full" if i < 40 else "outro")
    arp = [0, 2, 1, 2, 0, 2, 1, 2]
    for i in range(nb):
        s = sec(i)
        name, root, v = chords[i % 4]
        t0 = i * bar
        # piano: bass note + 8th-note broken chord
        mx.add("pno", piano(root, bar * 0.95, 0.55), t0, 0.5, -0.15)
        for k, ix in enumerate(arp):
            mx.add("pno", piano(v[ix] + (12 if k in (3, 7) else 0), b * 0.9, 0.42 + 0.08 * (k % 4 == 0)), t0 + k * b / 2, 0.42, 0.15)
        if s in ("verse", "lead", "full"):
            # drums
            for q in range(4):
                if q in (0, 2):
                    mx.add("drm", kick(0.95), t0 + q * b, 0.9)
                if q in (1, 3):
                    mx.add("drm", snare(0.8), t0 + q * b, 0.55, 0.05)
                for h in range(2):
                    mx.add("drm", hat(0.35 + 0.1 * h), t0 + q * b + h * b / 2, 0.45, 0.3)
            if q == 3 and i % 4 == 3:
                mx.add("drm", kick(0.7), t0 + 3.5 * b, 0.7)
            # bass guitar (plucked, round)
            for k in range(8):
                mx.add("bas", lp(ks(root - 12 + (12 if k in (3, 7) else 0) + (0 if root >= 40 else 12), b / 2 * 0.95, 0.8, 0.5), 900), t0 + k * b / 2, 0.75)
            # rhythm guitar: chugs + accents, panned wide
            for k in range(8):
                acc = k in (0, 3, 6)
                g = power_chord(root - 12 + 12 if root < 45 else root - 12 + 12, b / 2 * (1.8 if acc else 0.9), mute=not acc)
                mx.add("gtr", g, t0 + k * b / 2, 0.24 if acc else 0.17, -0.6 if k % 2 == 0 else 0.6)
            if i in (4, 12, 32):
                mx.add("drm", crash(0.5), t0, 0.6, 0.2)
        if s in ("lead", "full"):
            ph = A if (i // 4) % 2 == (0 if s == "lead" else 1) else B
            if i % 4 == 0:
                for (bt, m, d) in ph:
                    mx.add("lead", lead_gtr(m - 12, d * b * 1.02 + 0.08), t0 + bt * b, 0.28, 0.0)
        if s == "break":
            mx.add("pad", pad(v, bar, 1400, 0.8), t0, 0.45)
            if i % 4 == 0:
                for (bt, m, d) in A:
                    mx.add("pno", piano(m, d * b, 0.62), t0 + bt * b, 0.5)
        if s == "outro" and i == nb - 4:
            mx.add("gtr", power_chord(45 - 12 + 12, bar * 3), t0, 0.32, 0)
    out = (reverb(mx.get("pno"), 2.4, 0.5) + reverb(mx.get("drm"), 1.2, 0.15) * 1.0 + mx.get("bas")
           + reverb(mx.get("gtr"), 1.4, 0.2) + reverb(delay(mx.get("lead"), b * 0.75, 0.3, 0.22), 2.0, 0.35) + reverb(mx.get("pad"), 3, 0.5))
    return master(out, 0.2, 5)


# ---------------------------------------------------------------- 2. trance
def track_trance():
    bpm = 138
    b = 60 / bpm
    bar = 4 * b
    chords = [(45, [57, 60, 64]), (41, [57, 60, 65]), (48, [55, 60, 64]), (43, [55, 59, 62])]
    mel = [(0, 76, 1.5), (1.5, 76, .5), (2, 74, 1), (3, 72, 1), (4, 72, 1.5), (5.5, 72, .5), (6, 74, 1), (7, 76, 1),
           (8, 79, 1.5), (9.5, 76, .5), (10, 74, 1), (11, 72, 1), (12, 74, 2), (14, 71, 1), (15, 74, 1)]
    nb = 64
    mx = Mix(nb * bar + 5)
    kicks = []
    for i in range(nb):
        t0 = i * bar
        root, v = chords[(i // 2) % 4] if i < 36 else chords[i % 4]
        brk = 24 <= i < 36
        build = 32 <= i < 36
        drop = 36 <= i < 52
        outro = i >= 52
        if not brk:
            for q in range(4):
                mx.add("kck", kick(1.0, True), t0 + q * b, 1.0)
                kicks.append(t0 + q * b)
                mx.add("drm", hat(0.5, True), t0 + q * b + b / 2, 0.38, 0.2)
                if i >= 8:
                    for h in (0.25, 0.75):
                        mx.add("drm", hat(0.25), t0 + q * b + h * b, 0.35, -0.3)
                if i >= 8 and q in (1, 3):
                    mx.add("drm", clap(1), t0 + q * b, 0.6)
        if i >= 4 and not brk:
            for k in range(16):
                if k % 4 == 0:
                    continue  # rolling bass leaves room for the kick
                mx.add("bas", bass_synth(root - 12 + 12 * (root < 40), b / 4 * 0.9, 600 + 500 * drop, 0.7), t0 + k * b / 4, 0.55)
        if i >= 8 and not (24 <= i < 32):
            up = [v[0], v[1], v[2], v[0] + 12, v[2], v[1], v[0] + 12, v[1] + 12] * 2
            cut = 1200 + (5000 if drop else 2500 if i >= 16 else 0)
            for k, m in enumerate(up):
                mx.add("arp", pluck(m + 12, b / 4, cut, 400), t0 + k * b / 4, 0.32, -0.4 if k % 2 else 0.4)
        if i >= 16:
            mx.add("pad", pad(v + [v[0] - 12], bar, 2200 if not drop else 3500, 0.3 if not brk else 0.9), t0, 0.45 if not brk else 0.6)
        if brk and i % 4 == 0 and i < 32:
            for (bt, m, d) in mel:
                mx.add("pno", piano(m, d * b, 0.6), t0 + bt * b, 0.55)
        if build:
            for k in range(16 if i < 34 else 32):
                step = b / 4 if i < 34 else b / 8
                mx.add("drm", snare(0.3 + 0.7 * ((i - 32) * 16 + k) / 64, 220, 0.08), t0 + k * step, 0.38)
            if i == 32:
                n = int(4 * bar * SR)
                nz = rng.standard_normal(n)
                riser = sweep_lp(hp(nz, 400), 600, 12000) * np.linspace(0.05, 1, n) ** 2
                mx.add("fx", riser, t0, 0.22)
        if drop and i % 4 == 0:
            for (bt, m, d) in mel:
                mx.add("lead", supersaw(m, d * b * 0.95), t0 + bt * b, 0.5)
                mx.add("lead", supersaw(m - 12, d * b * 0.95, cut=4000), t0 + bt * b, 0.25)
        if i in (8, 16, 36, 44):
            mx.add("drm", crash(0.6), t0, 0.5)
        if outro:
            pass
    n = mx.n
    sc = sidechain(n, kicks, 0.7, 0.14)
    duck = lambda x: x * sc
    out = (mx.get("kck") * 0.95 + reverb(mx.get("drm"), 1.0, 0.18) + duck(mx.get("bas"))
           + duck(reverb(delay(mx.get("arp"), b * 0.75, 0.35, 0.3), 1.8, 0.3)) + duck(reverb(mx.get("pad"), 3.5, 0.6))
           + duck(reverb(delay(mx.get("lead"), b * 0.75, 0.3, 0.2), 2.5, 0.5)) + reverb(mx.get("pno"), 3.5, 0.7)
           + reverb(mx.get("fx"), 2, 0.4))
    return master(out, 0.1, 6, 1.6)


# ---------------------------------------------------------------- 3. lo-fi
def track_lofi():
    bpm = 78
    b = 60 / bpm
    bar = 4 * b
    sw = 0.16 * b  # swing on the off-beats
    ch = [(43, [58, 62, 65, 69]), (48, [58, 62, 64, 67]), (41, [57, 60, 64, 67]), (50, [53, 57, 60, 64])]
    mel = [(0.5, 74, 1), (2, 72, .5), (2.75, 69, 1.25), (5, 72, .75), (6, 74, .5), (6.5, 76, 1.5),
           (8.5, 77, 1), (10, 76, .5), (10.75, 72, 1.25), (12.5, 69, .5), (13, 67, 1), (14.5, 69, 1.5)]
    nb = 36
    mx = Mix(nb * bar + 4)
    for i in range(nb):
        t0 = i * bar
        root, v = ch[i % 4]
        for j, m in enumerate(v):
            mx.add("key", rhodes(m, bar * 0.97, 0.5 + 0.05 * j), t0 + j * 0.018, 0.33, -0.3 + 0.2 * j)
        if 4 <= i < nb - 2:
            for (bt, g) in ((0, 1), (1.5, 0.75), (2.75, 0.6)):
                mx.add("drm", lp(kick(g), 2500), t0 + bt * b + (sw if bt % 1 else 0), 0.8)
            for q in (1, 3):
                mx.add("drm", lp(snare(0.7, 180, 0.11), 5000), t0 + q * b, 0.45, 0.05)
            for k in range(8):
                mx.add("drm", lp(hat(0.3 + 0.12 * (k % 2 == 0)), 9000), t0 + k * b / 2 + (sw if k % 2 else 0), 0.42, 0.25)
            mx.add("bas", lp(bass_synth(root - 12 + 12, bar * 0.45, 400, 1.0), 500), t0, 0.7)
            mx.add("bas", lp(bass_synth(root - 12 + 12 + 7, b * 0.9, 400, 1.0), 500), t0 + 2.5 * b + sw, 0.55)
        if (8 <= i < 16 or 20 <= i < 32) and i % 4 == 0:
            for (bt, m, d) in mel:
                mx.add("mel", rhodes(m, d * b, 0.75), t0 + bt * b, 0.4, 0.1)
    out = (reverb(mx.get("key"), 2.2, 0.4) + reverb(mx.get("drm"), 0.8, 0.15) + mx.get("bas")
           + reverb(delay(mx.get("mel"), b * 0.75, 0.3, 0.2), 2.4, 0.5))
    n = out.shape[1]
    t = np.arange(n) / SR
    out *= 1 + 0.025 * np.sin(2 * np.pi * 4.2 * t)  # tape tremolo
    out = np.stack([lp(c, 6500) for c in out])
    crackle = np.zeros(n)
    pops = rng.integers(0, n, int(n / SR * 9))
    crackle[pops] = rng.uniform(-1, 1, len(pops))
    crackle = hp(crackle, 1500) * 0.5 + lp(rng.standard_normal(n), 3000) * 0.004
    out += np.stack([crackle, crackle]) * 0.06
    return master(out, 1.0, 5, 1.3)


# ---------------------------------------------------------------- 4. synthwave
def track_synthwave():
    bpm = 104
    b = 60 / bpm
    bar = 4 * b
    ch = [(40, [55, 59, 64]), (36, [55, 60, 64]), (43, [55, 59, 62]), (38, [54, 57, 62])]
    mel = [(0, 71, 1.5), (1.5, 74, .5), (2, 76, 2), (4, 79, 1), (5, 76, 1), (6, 72, 2),
           (8, 74, 1.5), (9.5, 71, .5), (10, 67, 2), (12, 69, 1), (13, 71, 1), (14, 74, 1), (15, 78, 1)]
    nb = 44
    mx = Mix(nb * bar + 5)
    for i in range(nb):
        t0 = i * bar
        root, v = ch[i % 4]
        lead = 12 <= i < 28 or 32 <= i < 40
        drums = 4 <= i < 28 or 32 <= i < 40
        mx.add("pad", pad(v + [v[0] + 12], bar, 2500, 0.5), t0, 0.4)
        for k in range(16):
            m = [v[0], v[1], v[2], v[1]][k % 4] + 12
            mx.add("arp", pluck(m, b / 4, 4500 if i >= 4 else 1500, 600), t0 + k * b / 4, 0.25, 0.5 if k % 2 else -0.5)
        if drums:
            for q in range(4):
                mx.add("kck", kick(0.95), t0 + q * b, 0.85)
                if q in (1, 3):
                    mx.add("snr", snare(1.0, 200, 0.18), t0 + q * b, 0.6)
                mx.add("drm", hat(0.3), t0 + q * b + b / 2, 0.35, 0.3)
            for k in range(8):
                mx.add("bas", bass_synth(root + (12 if k % 2 else 0), b / 2 * 0.85, 900, 0.5), t0 + k * b / 2, 0.5)
            if i in (4, 12, 32):
                mx.add("drm", crash(0.6), t0, 0.5)
        if lead and i % 4 == 0:
            for (bt, m, d) in mel:
                n = int((d * b + 0.2) * SR)
                tt = np.arange(n) / SR
                f = hz(m) * (1 + 0.006 * np.sin(2 * np.pi * 5 * tt) * np.clip((tt - 0.2) / 0.3, 0, 1))
                s = lp(polyblep_saw(f, n) + polyblep_saw(f * 1.004, n), 3200) * env_adsr(n, 0.02, 0.3, 0.8, 0.2) * 0.5
                mx.add("lead", s, t0 + bt * b, 0.5)
                if i >= 32:
                    mx.add("lead", s, t0 + bt * b, 0.0)
                    mx.add("lead", lp(polyblep_saw(f * 2, n), 3000) * env_adsr(n, 0.02, 0.3, 0.8, 0.2) * 0.2, t0 + bt * b, 0.5)
    out = (mx.get("kck") + reverb(mx.get("snr"), 2.6, 0.7) + reverb(mx.get("drm"), 1, 0.15) + mx.get("bas")
           + reverb(mx.get("pad"), 3, 0.5) + reverb(delay(mx.get("arp"), b * 0.75, 0.3, 0.25), 1.6, 0.3)
           + reverb(delay(mx.get("lead"), b * 0.5, 0.35, 0.25), 2.6, 0.5))
    return master(out, 0.3, 5, 1.4)


# ---------------------------------------------------------------- 5. ambient piano
def track_ambient():
    bpm = 66
    b = 60 / bpm
    bar = 4 * b
    ch = [(38, [62, 66, 69, 73]), (35, [62, 66, 69, 71]), (43, [62, 66, 69, 71]), (45, [61, 64, 69, 71])]
    mel = [(0, 78, 2), (2, 76, 1), (3, 73, 1), (4, 74, 3), (7, 71, 1), (8, 74, 1.5), (9.5, 76, .5), (10, 78, 2),
           (12, 81, 2), (14, 76, 2)]
    nb = 28
    mx = Mix(nb * bar + 6)
    for i in range(nb):
        t0 = i * bar
        root, v = ch[i % 4]
        mx.add("pad", pad([root + 12, v[1], v[2]], bar, 900, 1.5, 2.0), t0, 0.5)
        mx.add("pno", piano(root, bar, 0.45), t0, 0.5, -0.2)
        seq = [v[0], v[2], v[3], v[1] + 12, v[2], v[3]]
        for k, m in enumerate(seq):
            mx.add("pno", piano(m, b * 1.5, 0.32 + 0.05 * (k == 0)), t0 + k * b * 2 / 3, 0.38, 0.25 - 0.1 * k)
        if (8 <= i < 16 or 20 <= i < 26) and i % 4 == 0:
            for (bt, m, d) in mel:
                mx.add("pno", piano(m, d * b, 0.55), t0 + bt * b, 0.5, 0.05)
    out = reverb(mx.get("pno"), 4.5, 0.9, 0.03, 4000) + reverb(mx.get("pad"), 5, 0.8)
    return master(out, 2.0, 7, 1.15)


# ---------------------------------------------------------------- 6. slow, warm build (chill / cinematic)
def track_slow_ascent():
    bpm = 74
    b = 60 / bpm
    bar = 4 * b
    ch = [(36, [55, 59, 64, 71]), (45, [55, 60, 64, 67]), (41, [57, 60, 64, 69]), (43, [55, 59, 62, 67])]  # Cmaj7 Am7 Fmaj7 G
    mel = [(0, 76, 1.5), (1.5, 79, .5), (2, 76, 1), (3, 74, 1), (4, 72, 2), (6, 74, 1), (7, 76, 1),
           (8, 77, 1.5), (9.5, 76, .5), (10, 72, 1), (11, 69, 1), (12, 71, 2), (14, 74, 1), (15, 79, 1)]
    nb = 40
    mx = Mix(nb * bar + 6)
    for i in range(nb):
        t0 = i * bar
        root, v = ch[i % 4]
        lvl = 0 if i < 8 else 1 if i < 16 else 2 if i < 24 else 3 if i < 36 else 0  # how far the build has gone
        # piano: soft broken chords throughout
        mx.add("pno", piano(root + 12, bar, 0.45), t0, 0.45, -0.2)
        for k, m in enumerate([v[0], v[2], v[1], v[3], v[2], v[1], v[0] + 12, v[2]]):
            mx.add("pno", piano(m, b * 0.9, 0.3 + 0.04 * (k % 4 == 0) + 0.05 * (lvl >= 2)), t0 + k * b / 2, 0.36, 0.2)
        mx.add("pad", pad(v, bar, 900 + 700 * lvl, 1.2, 1.5), t0, 0.32 + 0.06 * lvl)
        if lvl >= 1:
            mx.add("bas", lp(bass_synth(root, bar * 0.95, 350, 1.0), 400), t0, 0.55)
            for q in range(4):
                if q in (0, 2) or (q == 3 and i % 2):
                    mx.add("drm", lp(kick(0.75 if lvl == 1 else 0.9), 3000), t0 + q * b + (0.5 * b if q == 3 else 0), 0.75)
                if q in (1, 3):
                    mx.add("drm", lp(snare(0.45 if lvl == 1 else 0.7, 200, 0.09 if lvl == 1 else 0.14), 6000), t0 + q * b, 0.45, 0.05)
        if lvl >= 2:
            for k in range(8):
                m = [v[0], v[2], v[3], v[2]][k % 4] + 12
                mx.add("gtr", hp(lp(ks(m, b / 2 * 1.6, 1.2, 0.55), 5000), 150), t0 + k * b / 2, 0.22, -0.55 if k % 2 else 0.55)
            if i % 4 == 0:
                for (bt, m, d) in mel:
                    mx.add("lead", piano(m, d * b, 0.62), t0 + bt * b, 0.48, 0.05)
        if lvl >= 3:
            for k in range(8):
                mx.add("drm", hat(0.22 + 0.1 * (k % 2 == 0)), t0 + k * b / 2, 0.38, 0.3)
            if i % 4 == 0:
                for (bt, m, d) in mel:
                    mx.add("str", supersaw(m, d * b * 1.05, cut=3500)[0] * 0.8, t0 + bt * b, 0.32)
            if i in (24, 32):
                mx.add("drm", crash(0.45), t0, 0.45)
    out = (reverb(mx.get("pno"), 3.2, 0.6) + reverb(mx.get("pad"), 4, 0.6) + mx.get("bas") + reverb(mx.get("drm"), 1.4, 0.2)
           + reverb(delay(mx.get("gtr"), b * 0.75, 0.35, 0.25), 2.2, 0.4) + reverb(mx.get("lead"), 3, 0.55)
           + reverb(mx.get("str"), 3.5, 0.6))
    return master(out, 1.5, 7, 1.25)


TRACKS = [
    ("01-golden-hour.mp3", "Golden Hour (piano + electric guitar)", track_golden_hour),
    ("02-aurum-trance.mp3", "Aurum (trance)", track_trance),
    ("03-late-session.mp3", "Late Session (lo-fi)", track_lofi),
    ("04-night-drive.mp3", "Night Drive (synthwave)", track_synthwave),
    ("05-deep-focus.mp3", "Deep Focus (ambient piano)", track_ambient),
    ("06-slow-ascent.mp3", "Slow Ascent (chill build)", track_slow_ascent),
]

if __name__ == "__main__":
    import sys
    pick = sys.argv[1:]
    for fn, title, f in TRACKS:
        if pick and not any(p in fn for p in pick):
            continue
        x = f()
        assert np.isfinite(x).all()
        write_mp3(fn, x, title)
