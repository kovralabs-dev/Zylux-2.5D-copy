"""Effetti sonori dell'outback 1932 (Short "The Emu War"): sintesi fisica come gen_sfx_v2.py (impulsi + risonanze modali
+ grani, stanza/esterno con prime riflessioni, varianti casuali), file normalizzati in loudness → public/assets/sfx/ew_*.wav.

Regole: niente boati / sub-drop / code gravi (tutto passa-alto sopra i 90–150 Hz); i suoni tonali (molla, rimbalzi dei
proiettili, filo che si spezza) sono ammessi ma devono essere belli: attacco morbido, parziali ricche, filtrati.

Uso:  .venv/bin/python tools/gen_sfx_outback.py
"""
import pathlib

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

from dsp import SR, bp, hp, lp, save, sine, sweep_lp, t_axis

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "assets" / "sfx"
rng = np.random.default_rng(1932)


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
    i = int(at * SR)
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


# ------------------------------------------------------------------ PASSI DELL'EMÙ sulla terra secca: tonfo morbido + scricchiolio
def dirt_step(sc=1.0):
    d = 0.18
    t = t_axis(d)
    thud = bp(n(d), 140, 520) * np.exp(-t * 45) * 1.0 + modal([rng.uniform(170, 210), rng.uniform(300, 360)], [60, 80], [0.5, 0.25], d)
    crunch = bp(n(d), 1200, 6000) * np.exp(-t * 70) * (0.5 + 0.5 * (rng.random(len(t)) > 0.6)) * 0.45
    claw = bp(n(0.03), 2500, 7000) * env_exp(0.03, 200) * 0.3
    x = thud * sc + crunch
    place(x, claw, 0.0)
    return x


for i in range(6):
    out(f"ew_step_dirt_{i + 1}.wav", outdoor(stereo(dirt_step(rng.uniform(0.8, 1.1)), rng.uniform(-0.3, 0.3)), 0.09, 0.12, i), -21)

# galoppo della mandria (one-shot 1.4 s): tanti appoggi che arrivano e passano
sec = 1.6
x = np.zeros((int(sec * SR), 2))
for k in range(70):
    at = rng.uniform(0, sec - 0.2)
    g = np.sin(np.pi * at / sec) ** 0.7 * rng.uniform(0.4, 1.0)
    pan = -0.9 + 1.8 * at / sec + rng.uniform(-0.3, 0.3)
    place(x, stereo(dirt_step(rng.uniform(0.6, 1.0)), float(np.clip(pan, -1, 1))), at, g)
x += stereo(bp(n(sec), 300, 3000) * np.sin(np.pi * t_axis(sec) / sec) * 0.08)
out("ew_gallop.wav", outdoor(x, 0.1, 0.15, 7), -17)

# ------------------------------------------------------------------ GRUGNITO DELL'EMÙ (comico, raspato, medio: niente basse)
def grunt(f0, d, seed):
    r = np.random.default_rng(seed)
    t = t_axis(d)
    f = f0 * (1 + 0.15 * np.sin(np.pi * t / d)) * (1 + 0.02 * r.standard_normal(len(t)).cumsum() / np.sqrt(len(t)))
    ph = np.cumsum(f) / SR
    pulse = (np.sin(2 * np.pi * ph) > 0.6).astype(float) - 0.2
    rasp = pulse * (0.7 + 0.3 * r.standard_normal(len(t)))
    x = bp(rasp, 380, 900) * 1.0 + bp(rasp, 1200, 2200) * 0.5
    return x * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.6


for i, (f0, d) in enumerate([(130, 0.22), (150, 0.16), (120, 0.3)]):
    out(f"ew_grunt_{i + 1}.wav", outdoor(stereo(grunt(f0, d, i)), 0.1, 0.12, 20 + i), -21, hpf=200)

# ------------------------------------------------------------------ BECCATA: "toc" del becco sulla terra / sul legno
for i in range(3):
    d = 0.12
    x = modal([rng.uniform(1100, 1400), rng.uniform(2300, 2800), rng.uniform(3900, 4400)], [90, 140, 200], [0.6, 0.35, 0.15], d)
    x += bp(n(d), 1500, 6000) * env_exp(d, 260) * 0.3
    out(f"ew_peck_{i + 1}.wav", outdoor(stereo(x, 0.1), 0.09, 0.1, 30 + i), -22, hpf=300)

# ------------------------------------------------------------------ MITRAGLIATRICE LEWIS: raffica (~9 colpi/s), schiocchi secchi + meccanica, eco dell'aperto
def shot(sc=1.0):
    d = 0.22
    t = t_axis(d)
    crack = hp(n(d), 900) * np.exp(-t * 160) * 1.3
    body = bp(n(d), 300, 1600) * np.exp(-t * 38) * 0.8
    mech = modal([rng.uniform(1800, 2200), rng.uniform(3000, 3400)], [120, 180], [0.25, 0.15], d)
    return (crack + body + mech) * sc


def burst(nshots, rate, seed):
    sec = nshots / rate + 0.6
    x = np.zeros(int(sec * SR))
    for k in range(nshots):
        place(x, shot(rng.uniform(0.85, 1.0)), k / rate + rng.uniform(-0.004, 0.004))
    return outdoor(stereo(x, 0.0, 6), 0.13, 0.28, seed)


out("ew_lewis_burst.wav", burst(14, 9.2, 40), -13, hpf=150)
out("ew_lewis_short.wav", burst(6, 9.2, 41), -13, hpf=150)
# armamento: leva tirata indietro e rilasciata (clack-clack metallico)
x = np.zeros(int(0.5 * SR))
for at, f in ((0.0, 1900), (0.16, 2400)):
    place(x, modal([f, f * 1.7, f * 2.6], [60, 90, 140], [0.7, 0.4, 0.2], 0.2) + hp(n(0.2), 2000) * env_exp(0.2, 220) * 0.5, at)
out("ew_gun_cock.wav", outdoor(stereo(x), 0.1, 0.1, 42), -17, hpf=300)
# click a vuoto (grilletto) per l'inceppamento
x = modal([3100, 4700], [300, 400], [0.6, 0.3], 0.08) + hp(n(0.08), 3000) * env_exp(0.08, 500) * 0.4
out("ew_gun_click.wav", outdoor(stereo(x), 0.09, 0.08, 43), -20, hpf=400)

# ------------------------------------------------------------------ MOLLA CHE SALTA FUORI ("boing" bello: due parziali con oscillazione smorzata, filtrato)
d = 0.8
t = t_axis(d)
f = 330 * (1 + 0.35 * np.exp(-t * 6) * np.sin(2 * np.pi * 11 * t)) * (1 - 0.25 * t / d)
ph = np.cumsum(f) / SR
x = np.sin(2 * np.pi * ph) + 0.35 * np.sin(2 * np.pi * 2.01 * ph) + 0.12 * np.sin(2 * np.pi * 3.02 * ph)
x = lp(x * np.minimum(t / 0.006, 1) * np.exp(-t * 4.5), 3000)
x += hp(n(d), 2500) * env_exp(d, 300) * 0.2
out("ew_spring.wav", outdoor(stereo(x), 0.1, 0.12, 50), -18, hpf=150)

# ------------------------------------------------------------------ BOSSOLI d'ottone che cadono e tintinnano sulla terra
sec = 0.9
x = np.zeros(int(sec * SR))
for k in range(9):
    at = rng.uniform(0, 0.55)
    f0 = rng.uniform(3600, 5200)
    place(x, modal([f0, f0 * 1.52, f0 * 2.1], [45, 70, 110], [0.35, 0.2, 0.1], 0.3) * rng.uniform(0.4, 1.0), at)
    place(x, bp(n(0.03), 800, 3000) * env_exp(0.03, 200) * 0.2, at)
out("ew_casings.wav", outdoor(stereo(x, 0.2, 4), 0.08, 0.12, 60), -22, hpf=400)

# ------------------------------------------------------------------ RIMBALZO DEL PROIETTILE ("ptiiu" corto, glissando, morbido)
for i in range(4):
    d = 0.32
    t = t_axis(d)
    f0 = rng.uniform(2300, 3000)
    f = f0 * np.exp(-t * rng.uniform(1.8, 2.6))
    ph = np.cumsum(f) / SR
    x = (np.sin(2 * np.pi * ph) + 0.25 * np.sin(4 * np.pi * ph)) * np.minimum(t / 0.004, 1) * np.exp(-t * 9)
    x = lp(x, 5500) + hp(n(d), 2000) * env_exp(d, 250) * 0.4 + modal([2600, 4100], [200, 300], [0.4, 0.2], d)
    out(f"ew_ping_{i + 1}.wav", outdoor(stereo(x, rng.uniform(-0.4, 0.4)), 0.1, 0.15, 70 + i), -20, hpf=500)

# ------------------------------------------------------------------ CASSA DI LEGNO che atterra / TREPPIEDE che si pianta
def crate(sc=1.0):
    d = 0.4
    t = t_axis(d)
    x = modal([rng.uniform(170, 200), rng.uniform(310, 350), rng.uniform(520, 580), rng.uniform(900, 1000)], [30, 45, 60, 80], [0.8, 0.6, 0.4, 0.2], d)
    x += bp(n(d), 200, 2000) * np.exp(-t * 35) * 0.7
    x += bp(n(d), 2000, 6000) * np.exp(-t * 60) * 0.2  # assi che sbattono
    return x * sc


for i in range(4):
    out(f"ew_crate_{i + 1}.wav", outdoor(stereo(crate(rng.uniform(0.8, 1.0)), rng.uniform(-0.2, 0.2)), 0.1, 0.15, 80 + i), -17, hpf=120)
x = crate(0.6) + modal([620, 1350, 2100], [50, 80, 120], [0.6, 0.35, 0.2], 0.4)
out("ew_tripod.wav", outdoor(stereo(x), 0.1, 0.15, 85), -17, hpf=140)

# ------------------------------------------------------------------ CAMION anni '30: avviamento + sgasata / sobbalzi con le lamiere che sbatacchiano
def engine(sec, f_fire, rough=0.25):
    t = t_axis(sec)
    ff = f_fire(t)
    ph = np.cumsum(ff) / SR
    pulses = np.maximum(0, np.sin(2 * np.pi * ph)) ** 6
    pulses *= 1 + rough * rng.standard_normal(len(t)) * 0.3
    x = bp(pulses, 150, 1600) + bp(n(sec), 300, 2500) * 0.15
    return x


sec = 1.8
x = engine(sec, lambda t: np.interp(t, [0, 0.35, 0.5, 1.0, 1.8], [9, 11, 22, 38, 30]))
x *= np.interp(t_axis(sec), [0, 0.3, 0.45, 1.0, 1.8], [0.4, 0.5, 1.0, 1.0, 0.7])
starter = bp(n(0.35), 400, 2000) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 14 * t_axis(0.35)))) * 0.5
place(x, starter, 0.0)
out("ew_truck_start.wav", outdoor(stereo(x, 0.0, 5), 0.12, 0.15, 90), -16, hpf=140)
sec = 2.2
x = engine(sec, lambda t: 34 + 3 * np.sin(2 * np.pi * 0.7 * t))
for k in range(16):
    at = rng.uniform(0, sec - 0.2)
    place(x, modal([rng.uniform(600, 900), rng.uniform(1300, 1800), rng.uniform(2500, 3200)], [50, 80, 120], [0.5, 0.3, 0.15], 0.2), at, rng.uniform(0.3, 0.8))
out("ew_truck_rattle.wav", outdoor(stereo(x, 0.0, 5), 0.12, 0.15, 91), -16, hpf=140)
# frenata sulla terra: ghiaia che slitta
d = 0.6
t = t_axis(d)
x = bp(n(d), 700, 5000) * (0.6 + 0.4 * (rng.random(len(t)) > 0.5)) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.5 * np.exp(-t * 2)
out("ew_skid.wav", outdoor(stereo(x, 0.0, 4), 0.1, 0.12, 92), -18, hpf=250)

# ------------------------------------------------------------------ POLVERE / GRANO / PIUME (per le transizioni)
d = 0.9
t = t_axis(d)
x = sweep_lp(n(d), 400, 3500, 1.0) * np.sin(np.pi * t / d) ** 1.4
x += bp(n(d), 2000, 7000) * (rng.random(len(t)) > 0.97) * np.sin(np.pi * t / d) * 0.8  # granelli
xs = np.stack([x * np.linspace(1, 0.3, len(t)), x * np.linspace(0.3, 1, len(t))], axis=1)
out("ew_dust.wav", outdoor(xs, 0.1, 0.1, 100), -18, hpf=200)
d = 0.7
t = t_axis(d)
x = np.zeros(len(t))
for k in range(220):
    at = rng.uniform(0, d - 0.02)
    g = np.sin(np.pi * at / d)
    place(x, bp(n(0.015), 2500, 9000) * env_exp(0.015, 300) * g, at, rng.uniform(0.3, 1.0))
x += bp(n(d), 1200, 6000) * np.sin(np.pi * t / d) * 0.25
xs = np.stack([x * np.linspace(0.3, 1, len(t)), x * np.linspace(1, 0.3, len(t))], axis=1)
out("ew_wheat.wav", outdoor(xs, 0.1, 0.1, 101), -19, hpf=400)
d = 0.5
t = t_axis(d)
x = bp(n(d), 300, 2500) * (0.5 + 0.5 * np.sin(2 * np.pi * 28 * t) ** 2) * np.sin(np.pi * t / d)
out("ew_feathers.wav", outdoor(stereo(x, 0.0, 6), 0.09, 0.1, 102), -20, hpf=250)

# ------------------------------------------------------------------ PICCOLI OGGETTI
# filo della recinzione che si spezza: schiocco + filo che vibra (parziali inarmoniche, smorzato)
d = 1.0
t = t_axis(d)
x = hp(n(d), 1500) * env_exp(d, 300) * 0.8 + modal([620, 1290, 2040, 2950], [7, 10, 14, 20], [0.35, 0.25, 0.15, 0.08], d) * (1 + 0.3 * np.sin(2 * np.pi * 6 * t))
out("ew_wire_snap.wav", outdoor(stereo(lp(x, 6000)), 0.1, 0.12, 110), -19, hpf=300)
# cassetta delle lettere di lamiera colpita
x = modal([880, 2120, 3350], [25, 40, 60], [0.6, 0.35, 0.15], 0.5) + bp(n(0.5), 800, 4000) * env_exp(0.5, 90) * 0.3
out("ew_mailbox.wav", outdoor(stereo(x), 0.1, 0.12, 111), -19, hpf=300)
# binocolo: anello della messa a fuoco + clic
x = np.zeros(int(0.35 * SR))
for k in range(5):
    place(x, hp(n(0.01), 3000) * env_exp(0.01, 600) * 0.6, 0.02 + k * 0.045)
place(x, modal([2600, 4100], [200, 300], [0.5, 0.25], 0.08), 0.26)
out("ew_lens.wav", outdoor(stereo(x), 0.08, 0.08, 112), -22, hpf=600)
# contatore che rotola (cartello 0 → 20.000): tic sempre più rapidi
x = np.zeros(int(1.1 * SR))
tt_ = 0.0
k = 0
while tt_ < 0.95:
    place(x, modal([2200, 3400], [250, 350], [0.4, 0.2], 0.05) + hp(n(0.05), 3000) * env_exp(0.05, 500) * 0.3, tt_, 0.8)
    tt_ += max(0.025, 0.12 * np.exp(-k * 0.12))
    k += 1
out("ew_counter.wav", outdoor(stereo(x, 0.1), 0.08, 0.08, 113), -21, hpf=500)
# cappello che vola via: "fwip" di stoffa
d = 0.35
t = t_axis(d)
x = sweep_lp(n(d), 800, 4500, 1.2) * np.sin(np.pi * t / d) ** 1.5 * (1 + 0.5 * np.sin(2 * np.pi * 22 * t))
out("ew_hat.wav", outdoor(stereo(x, 0.0, 4), 0.08, 0.08, 114), -20, hpf=300)
# bandierina bianca che sventola
d = 0.9
t = t_axis(d)
x = bp(n(d), 500, 3000) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 9 * t + 3 * np.sin(2 * np.pi * 1.3 * t))))
out("ew_flag.wav", outdoor(stereo(x, 0.2, 4), 0.08, 0.08, 115), -22, hpf=300)
print("ok outback")
