"""Effetti sonori della caccia del 1807 (Short "Napoleon and the Bunnies"): sintesi fisica come gen_sfx_outback.py (impulsi +
risonanze modali + grani, esterno con echi radi, varianti casuali), file normalizzati in loudness → public/assets/sfx/nb_*.wav.

Regole: niente boati / sub-drop / code gravi (tutto passa-alto sopra i 90–150 Hz); i suoni tonali (squittii, "boing",
monete, magia) sono ammessi ma devono essere belli: attacco morbido, parziali ricche, filtrati.

Uso:  .venv/bin/python tools/gen_sfx_hunt.py
"""
import pathlib

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

from dsp import SR, bp, hp, lp, save, sine, sweep_lp, t_axis

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "assets" / "sfx"
rng = np.random.default_rng(1807)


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



# ------------------------------------------------------------------ SALTO DEL CONIGLIO sull'erba: tonfo morbido + fruscio d'erba
def hop_land(sc=1.0):
    d = 0.2
    t = t_axis(d)
    thud = bp(n(d), 120, 450) * np.exp(-t * 50) * 0.8 + modal([rng.uniform(150, 190), rng.uniform(280, 330)], [70, 90], [0.3, 0.15], d)
    grass = bp(n(d), 2000, 7000) * np.exp(-t * 25) * (0.5 + 0.5 * (rng.random(len(t)) > 0.55)) * 0.35
    return thud * sc + grass


for i in range(6):
    out(f"nb_hop_{i + 1}.wav", outdoor(stereo(hop_land(rng.uniform(0.7, 1.0)), rng.uniform(-0.3, 0.3)), 0.09, 0.1, i), -25, hpf=110)

# la mandria di conigli che passa (2 s): tanti salti che arrivano e passano + fruscio dell'erba
sec = 2.0
x = np.zeros((int(sec * SR), 2))
for k in range(95):
    at = rng.uniform(0, sec - 0.25)
    g = np.sin(np.pi * at / sec) ** 0.6 * rng.uniform(0.35, 1.0)
    pan = float(np.clip(-0.9 + 1.8 * at / sec + rng.uniform(-0.3, 0.3), -1, 1))
    place(x, stereo(hop_land(rng.uniform(0.5, 0.9)), pan), at, g)
x += stereo(bp(n(sec), 1500, 6000) * np.sin(np.pi * t_axis(sec) / sec) * 0.12)
out("nb_herd.wav", outdoor(x, 0.1, 0.15, 7), -17, hpf=120)


# ------------------------------------------------------------------ VERSI DEL CONIGLIO (comici, morbidi, mai stridenti)
def squeak(f0, d, seed, rise=0.25):
    r = np.random.default_rng(seed)
    t = t_axis(d)
    f = f0 * (1 + rise * np.sin(np.pi * t / d)) * (1 + 0.01 * r.standard_normal(len(t)).cumsum() / np.sqrt(len(t)))
    ph = np.cumsum(f) / SR
    pulse = (np.sin(2 * np.pi * ph) > 0.3).astype(float) - 0.3
    x = bp(pulse, f0 * 0.9, f0 * 3) * 0.8 + np.sin(2 * np.pi * ph) * 0.3
    return lp(x, 4000) * np.minimum(t / 0.008, 1) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.5


for i, (f0, d) in enumerate([(820, 0.12), (980, 0.09), (700, 0.16)]):
    out(f"nb_squeak_{i + 1}.wav", outdoor(stereo(squeak(f0, d, i)), 0.09, 0.08, 20 + i), -24, hpf=350)
for i, (f0, d) in enumerate([(260, 0.12), (300, 0.08)]):
    out(f"nb_grunt_{i + 1}.wav", outdoor(stereo(bp(squeak(f0, d, 30 + i, 0.1), 300, 1800)), 0.09, 0.08, 25 + i), -24, hpf=250)

# rosicchiare: morsetti rapidi (12 al secondo) con lo scricchiolio del legno/carota
sec = 0.9
x = np.zeros(int(sec * SR))
for k in range(10):
    at = k / 12 + rng.uniform(-0.005, 0.005)
    place(x, bp(n(0.05), 1500, 7000) * env_exp(0.05, 90) * rng.uniform(0.5, 1.0) + modal([rng.uniform(2200, 2800)], [180], [0.25], 0.05), at)
out("nb_nibble.wav", outdoor(stereo(x, 0.1), 0.08, 0.06, 40), -24, hpf=600)

# pancia che brontola: gorgoglii a bolle (sopra i 120 Hz) + ringhio modulato
d = 1.0
t = t_axis(d)
x = bp(n(d), 140, 420) * (0.5 + 0.5 * np.sin(2 * np.pi * 7 * t) ** 2) * np.sin(np.pi * t / d) * 0.8
for k in range(7):
    at = rng.uniform(0.05, 0.8)
    dd = 0.08
    tt = t_axis(dd)
    f = rng.uniform(220, 420) * (1 + 0.6 * tt / dd)
    place(x, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / dd) * 0.5, at)
out("nb_tummy.wav", outdoor(stereo(x), 0.08, 0.05, 41), -21, hpf=120)

# leccata ("slurp" corto)
d = 0.22
t = t_axis(d)
x = bp(n(d), 900, 4000) * np.sin(np.pi * t / d) * (0.6 + 0.4 * np.sin(2 * np.pi * 30 * t))
out("nb_slurp.wav", outdoor(stereo(x), 0.08, 0.05, 42), -26, hpf=500)

# ------------------------------------------------------------------ LEGNO: gabbie, timbro, pedine, cartello
def wood(f0, d=0.35, sc=1.0):
    t = t_axis(d)
    x = modal([f0, f0 * 2.2, f0 * 3.9, f0 * 6.1], [30, 45, 70, 100], [0.8, 0.5, 0.3, 0.15], d)
    x += bp(n(d), 200, 2500) * np.exp(-t * 40) * 0.6
    return x * sc


for i in range(3):
    x = np.zeros(int(0.45 * SR))
    place(x, modal([2600, 3900], [200, 280], [0.3, 0.15], 0.06), 0.0)  # il gancio che si sgancia
    place(x, wood(rng.uniform(420, 480), 0.35), 0.08)  # la porta che sbatte giù
    out(f"nb_cage_{i + 1}.wav", outdoor(stereo(x, rng.uniform(-0.3, 0.3)), 0.1, 0.12, 50 + i), -21, hpf=130)
# porta della gabbia gigante (transizione): colpo di legno più pieno + assi che vibrano
x = wood(230, 0.6, 1.0)
place(x, wood(520, 0.4, 0.5), 0.0)
x += bp(n(0.6), 2000, 6000) * env_exp(0.6, 40) * 0.15
out("nb_cage_slam.wav", outdoor(stereo(x), 0.1, 0.15, 55), -18, hpf=100)
# timbro imperiale sul tavolo: tonfo + legno + carta
d = 0.45
t = t_axis(d)
x = bp(n(d), 120, 600) * np.exp(-t * 30) * 0.9 + wood(300, d, 0.7)[: len(t)] + hp(n(d), 2000) * np.exp(-t * 80) * 0.3
out("nb_stamp.wav", outdoor(stereo(x), 0.09, 0.1, 56), -18, hpf=100)
# pedine di legno che rotolano sulla mappa
sec = 0.7
x = np.zeros(int(sec * SR))
for k in range(9):
    place(x, modal([rng.uniform(2000, 3200), rng.uniform(4200, 5200)], [120, 180], [0.4, 0.2], 0.08), rng.uniform(0, 0.55), rng.uniform(0.4, 1.0))
out("nb_toys.wav", outdoor(stereo(x, 0.2, 3), 0.08, 0.08, 57), -23, hpf=500)
# cartello che gira sul perno: vortice d'aria + clac di legno
d = 0.7
t = t_axis(d)
x = bp(n(d), 400, 2500) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 7 * t))) * np.exp(-t * 3) * 0.6
place(x, wood(600, 0.25, 0.8), 0.45)
out("nb_sign.wav", outdoor(stereo(x), 0.1, 0.1, 58), -21, hpf=200)

# ------------------------------------------------------------------ FRUSTA, BASTONE, FUCILE
for i in range(2):
    d = 0.4
    t = t_axis(d)
    sw = sweep_lp(n(d), 300, 3000, 1.3) * np.clip(t / 0.18, 0, 1) ** 2 * (t < 0.2) * 0.5
    crack = np.zeros(len(t))
    i0 = int(0.2 * SR)
    k = t_axis(0.04)
    crack[i0:i0 + len(k)] = hp(n(0.04), 900) * np.exp(-k * 380) * 1.6
    out(f"nb_whip_{i + 1}.wav", outdoor(stereo(sw + crack, 0.0, 3), 0.12, 0.15, 60 + i), -16, hpf=300)
for i in range(2):
    d = 0.28
    t = t_axis(d)
    x = sweep_lp(n(d), 500, 2600, 1.0) * np.sin(np.pi * t / d) ** 1.3
    out(f"nb_swish_{i + 1}.wav", outdoor(stereo(x, 0.0, 4), 0.08, 0.08, 62 + i), -22, hpf=300)
x = np.zeros(int(0.45 * SR))
for at, f in ((0.0, 2400), (0.14, 3100)):
    place(x, modal([f, f * 1.5, f * 2.2], [90, 130, 180], [0.6, 0.35, 0.2], 0.18) + hp(n(0.18), 2500) * env_exp(0.18, 300) * 0.4, at)
out("nb_musket.wav", outdoor(stereo(x), 0.1, 0.1, 64), -20, hpf=400)

# ------------------------------------------------------------------ MONETE (sacchetto): tintinnii brillanti ma morbidi
sec = 0.7
x = np.zeros(int(sec * SR))
for k in range(9):
    f0 = rng.uniform(2300, 3300)
    place(x, modal([f0, f0 * 2.35, f0 * 3.6], [18, 30, 45], [0.4, 0.2, 0.08], 0.5) * rng.uniform(0.4, 1.0), rng.uniform(0, 0.25))
place(x, bp(n(0.15), 200, 1500) * env_exp(0.15, 40) * 0.6, 0.0)  # il sacchetto di cuoio
out("nb_coins.wav", outdoor(stereo(lp(x, 7000), 0.1, 3), 0.08, 0.1, 70), -22, hpf=250)

# ------------------------------------------------------------------ FESTA: cannoncino dei coriandoli + carta che svolazza
d = 1.0
t = t_axis(d)
x = bp(n(d), 500, 4000) * np.exp(-t * 120) * 1.2
flutter = bp(n(d), 1500, 7000) * (rng.random(len(t)) > 0.9) * np.clip(t / 0.1, 0, 1) * np.exp(-t * 2.5) * 0.6
out("nb_popper.wav", outdoor(stereo(x + flutter, 0.0, 5), 0.1, 0.12, 80), -19, hpf=250)

# ------------------------------------------------------------------ TRANSIZIONI: bandiera, cappello, tana, inchiostro
d = 0.8
t = t_axis(d)
x = bp(n(d), 250, 3200) * (0.35 + 0.65 * np.abs(np.sin(2 * np.pi * 8 * t + 2 * np.sin(2 * np.pi * 1.1 * t)))) * np.sin(np.pi * t / d) ** 0.8
xs = np.stack([x * np.linspace(1, 0.3, len(t)), x * np.linspace(0.3, 1, len(t))], axis=1)
out("nb_flag.wav", outdoor(xs, 0.08, 0.1, 90), -19, hpf=200)
# cappello che cala ("fwump" di feltro) e magia (soffio luminoso + scintille morbide) quando ne esce il coniglio
d = 0.5
t = t_axis(d)
x = sweep_lp(n(d), 3000, 500, 1.2) * np.clip(t / 0.3, 0, 1) ** 2 * (t < 0.32) * 0.6
k = t_axis(0.15)
x[int(0.3 * SR):int(0.3 * SR) + len(k)] += bp(n(0.15), 150, 900) * np.exp(-k * 35)
out("nb_hat.wav", outdoor(stereo(x, 0.0, 4), 0.08, 0.1, 91), -19, hpf=130)
d = 1.0
t = t_axis(d)
x = sweep_lp(n(d), 600, 5000, 0.8) * np.sin(np.pi * t / d) * 0.25
for k in range(12):
    f0 = rng.uniform(2000, 4200)
    place(x, modal([f0, f0 * 2.01], [14, 22], [0.12, 0.05], 0.35) * np.minimum(t_axis(0.35) / 0.005, 1), 0.1 + k * 0.05)
out("nb_magic.wav", outdoor(stereo(lp(x, 6500), 0.2, 4), 0.1, 0.15, 92), -23, hpf=300)
# tana: terra che scava e frana (grani) + soffio cupo
d = 0.8
t = t_axis(d)
x = bp(n(d), 250, 2200) * np.sin(np.pi * t / d) * 0.5
for k in range(160):
    place(x, bp(n(0.02), 800, 5000) * env_exp(0.02, 250) * np.sin(np.pi * k / 160), rng.uniform(0, d - 0.03), rng.uniform(0.3, 1.0))
out("nb_burrow.wav", outdoor(stereo(x, 0.0, 4), 0.08, 0.1, 93), -20, hpf=180)
# inchiostro: goccia ("blop" morbido) + liquido che si allarga
d = 0.8
t = t_axis(d)
f = 700 * np.exp(-t * 6) + 250
x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 14) * 0.6 + bp(n(d), 600, 3500) * np.sin(np.pi * t / d) * np.exp(-t * 1.5) * 0.3
out("nb_ink.wav", outdoor(stereo(lp(x, 5000)), 0.08, 0.1, 94), -22, hpf=180)

# ------------------------------------------------------------------ CARROZZA: portiera che sbatte, ruote sulla ghiaia
x = np.zeros(int(0.5 * SR))
place(x, wood(260, 0.45, 1.0), 0.0)
place(x, modal([1900, 2900, 4300], [80, 120, 170], [0.5, 0.3, 0.15], 0.15), 0.04)  # la maniglia d'ottone
out("nb_door.wav", outdoor(stereo(x), 0.1, 0.12, 100), -17, hpf=110)
sec = 2.4
t = t_axis(sec)
rate = np.interp(t, [0, 1.0, 2.4], [3, 9, 14])
ph = np.cumsum(rate) / SR
bumps = np.maximum(0, np.sin(2 * np.pi * ph)) ** 8
x = bp(n(sec), 400, 3500) * (0.25 + 0.75 * bumps) * np.interp(t, [0, 0.4, 2.0, 2.4], [0.3, 1, 1, 0])
for k in range(14):
    f0 = rng.uniform(3000, 4500)
    place(x, modal([f0, f0 * 1.6], [40, 60], [0.12, 0.05], 0.2), rng.uniform(0.2, 2.1))  # finimenti che tintinnano
out("nb_wheels.wav", outdoor(stereo(x, 0.0, 5), 0.12, 0.15, 101), -18, hpf=150)

# ------------------------------------------------------------------ COMICI: "boing" dei capelli dritti, rimbalzo del coniglio
d = 0.9
t = t_axis(d)
f = 260 * (1 + 0.4 * np.exp(-t * 5) * np.sin(2 * np.pi * 14 * t)) * (1 + 0.6 * np.clip(t / 0.15, 0, 1))
ph = np.cumsum(f) / SR
x = np.sin(2 * np.pi * ph) + 0.35 * np.sin(2 * np.pi * 2.01 * ph) + 0.12 * np.sin(2 * np.pi * 3.02 * ph)
x = lp(x * np.minimum(t / 0.008, 1) * np.exp(-t * 4), 3200)
out("nb_boing.wav", outdoor(stereo(x), 0.1, 0.12, 110), -19, hpf=150)
d = 0.3
t = t_axis(d)
f = 420 * np.exp(t * 3)
x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(t / 0.006, 1) * np.exp(-t * 10) * 0.6 + bp(n(d), 150, 700) * np.exp(-t * 40) * 0.5
out("nb_bounce.wav", outdoor(stereo(lp(x, 4000)), 0.09, 0.1, 111), -21, hpf=150)
print("ok hunt")
