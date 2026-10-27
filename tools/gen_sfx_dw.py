"""Effetti sonori nuovi del video lungo "6 Wars So Dumb" (sintesi fisica come gen_sfx_hunt.py) → public/assets/sfx/dw_*.wav.
Regole: niente boati / sub-drop / code gravi (passa-alto sopra i 150–300 Hz); i cannoni delle navi sono uno schiocco secco e
uno sbuffo di fumo, mai un'esplosione; la spada è un fruscio con un tintinnio morbido.

Uso:  .venv/bin/python tools/gen_sfx_dw.py
"""

import pathlib

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

from dsp import SR, bp, hp, lp, save, sine, sweep_lp, t_axis

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "assets" / "sfx"
rng = np.random.default_rng(1859)


def n(sec):
    return rng.standard_normal(int(sec * SR))


def env_exp(sec, decay, attack=0.001):
    t = t_axis(sec)
    return np.minimum(t / attack, 1) * np.exp(-t * decay)


def modal(freqs, decays, amps, sec, jitter=0.03):
    t = t_axis(sec)
    o = np.zeros_like(t)
    for f, d, a in zip(freqs, decays, amps):
        o += np.sin(2 * np.pi * f * (1 + rng.uniform(-jitter, jitter)) * t + rng.uniform(0, 6)) * np.exp(-t * d) * a
    return o


def place(buf, x, at, g=1.0):
    i = max(0, int(at * SR))
    k = min(len(x), len(buf) - i)
    if k > 0:
        buf[i:i + k] += x[:k] * g


def outdoor(x, slap=0.11, mix=0.18, seed=0):
    """Esterno: un paio di echi radi (case, alberi) + coda corta e chiara (niente sala)."""
    r = np.random.default_rng(seed)
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    nt = int(0.6 * SR)
    ir = np.zeros((nt, 2))
    for c in range(2):
        ir[:, c] = lp(r.standard_normal(nt) * np.exp(-np.linspace(0, 9, nt)), 6000) * 0.25
        for k in range(3):
            d = int((slap * (k + 1) + r.uniform(-0.01, 0.01)) * SR)
            if d < nt:
                ir[d, c] += 0.5 / (k + 1)
    wet = np.zeros((len(x) + nt, 2))
    for c in range(2):
        cv = fftconvolve(x[:, c], ir[:, c])[: len(x) + nt]
        wet[: len(cv), c] = cv
    dry = np.vstack([x, np.zeros((nt, 2))])
    wet *= (np.sqrt(np.mean(dry ** 2)) + 1e-9) / (np.sqrt(np.mean(wet ** 2)) + 1e-9)
    return dry * (1 - mix) + wet * mix


def stereo(x, pan=0.0, width_ms=0.0):
    d = int(width_ms / 1000 * SR)
    r = np.concatenate([np.zeros(d), x])[: len(x)] if d else x
    return np.stack([x * np.sqrt((1 - pan) / 2) * 1.414, r * np.sqrt((1 + pan) / 2) * 1.414], axis=1)


def trim(x, sec, fo=0.05):
    x = x[: int(sec * SR)].copy()
    k = int(fo * SR)
    x[-k:] *= np.linspace(1, 0, k)[:, None] if x.ndim == 2 else np.linspace(1, 0, k)
    return x


def out(name, x, loud_db, hpf=110):
    x = stereo(x) if x.ndim == 1 else x
    x = np.stack([hp(x[:, 0], hpf), hp(x[:, 1], hpf)], axis=1)  # niente boati: via le basse
    a = int(0.002 * SR)
    x[:a] *= np.linspace(0, 1, a)[:, None]
    b = int(0.02 * SR)
    x[-b:] *= np.linspace(1, 0, b)[:, None]
    m = x.mean(axis=1)
    k = int(0.1 * SR)
    peak_rms = np.sqrt(np.convolve(m ** 2, np.ones(k) / k, mode="valid").max()) if len(m) > k else np.sqrt(np.mean(m ** 2))
    x = x * (10 ** (loud_db / 20) / (peak_rms + 1e-12))
    x = np.tanh(x * 1.1) / np.tanh(1.1)
    save(OUT / name, x)




# ------------------------------------------------------------------ MOSCHETTO (lo sparo di Cutlar): schiocco secco + eco, niente basse
d = 0.9
t = t_axis(d)
x = bp(n(d), 900, 7000) * np.exp(-t * 90) * 1.4 + bp(n(d), 300, 1500) * np.exp(-t * 35) * 0.5
x += modal([2100, 3300, 4700], [60, 80, 120], [0.15, 0.1, 0.06], d)
out("dw_crack.wav", outdoor(stereo(x), 0.18, 0.28, 3), -17, hpf=320)

# ------------------------------------------------------------------ CANNONE DELLE NAVI (lontano): schiocco + sbuffo di fumo, mai un boato
for i in range(3):
    d = 1.1
    t = t_axis(d)
    crack = bp(n(d), 500, 4500) * np.exp(-t * rng.uniform(45, 60)) * 1.2
    puff = bp(n(d), 350, 1800) * np.minimum(t / 0.03, 1) * np.exp(-t * 6) * 0.55
    x = crack + puff
    out(f"dw_cannon_{i + 1}.wav", outdoor(stereo(x, rng.uniform(-0.4, 0.4)), 0.22, 0.3, 10 + i), -21, hpf=300)

# ------------------------------------------------------------------ SPADA: lama che fende l'aria + tintinnio d'acciaio morbido
d = 0.8
t = t_axis(d)
sw = bp(n(d), 1500, 6000) * np.sin(np.pi * np.clip(t / 0.35, 0, 1)) ** 2 * 0.7
ring = modal([2650, 3720, 5130, 6600], [7, 9, 12, 16], [0.12, 0.08, 0.05, 0.03], d) * np.clip((t - 0.25) / 0.01, 0, 1)
out("dw_sword.wav", outdoor(stereo(lp(sw + ring, 8000), 0.0, 3), 0.08, 0.1, 21), -21, hpf=400)

# ------------------------------------------------------------------ SECCHIO DI LEGNO: tonfo di doghe + cerchi di ferro
d = 0.6
t = t_axis(d)
x = bp(n(d), 180, 900) * np.exp(-t * 25) + modal([310, 520, 870, 1450], [20, 26, 34, 50], [0.5, 0.3, 0.18, 0.08], d)
x += modal([2300, 3100], [30, 40], [0.05, 0.03], d)
out("dw_bucket.wav", outdoor(stereo(x), 0.1, 0.12, 31), -21, hpf=150)

# ------------------------------------------------------------------ SBUFFO DI POLVERE (emù che passa, carro che si ferma)
d = 0.9
t = t_axis(d)
x = bp(n(d), 300, 2500) * np.minimum(t / 0.05, 1) * np.exp(-t * 4) * 0.8
out("dw_dust.wav", outdoor(stereo(x, 0.0, 6), 0.1, 0.15, 41), -23, hpf=250)
