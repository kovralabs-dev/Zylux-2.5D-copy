"""Effetti sonori del Short "The Great Moon Hoax" (New York, 1835): sintesi fisica come gen_sfx_hunt.py (impulsi +
risonanze modali + grani, esterno con echi radi, varianti casuali), file normalizzati in loudness → public/assets/sfx/mh_*.wav.

Regole: niente boati / sub-drop / code gravi (tutto passa-alto sopra i 110–200 Hz). Il fuoco crepita e soffia ma non
rimbomba; il crollo dell'osservatorio è legno che si spezza e cade (schiocchi e detriti), non un'esplosione.
I suoni tonali (luccichio della lente, tazzina) sono ammessi ma belli: attacco morbido, parziali ricche, filtrati.

Uso:  .venv/bin/python tools/gen_sfx_moon.py
"""
import pathlib

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

from dsp import SR, bp, hp, lp, save, sine, sweep_lp, t_axis

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "assets" / "sfx"
rng = np.random.default_rng(1835)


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


def padd(*xs):
    """Somma di segnali di lunghezze diverse (i più corti allungati con silenzio)."""
    L = max(len(x) for x in xs)
    o = np.zeros(L)
    for x in xs:
        o[: len(x)] += x
    return o


def indoor(x, mix=0.16, seed=0, sec=0.5):
    """Stanza di legno (redazione, studio di Poe): prime riflessioni fitte + coda breve e smorzata."""
    r = np.random.default_rng(seed)
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    nt = int(sec * SR)
    ir = np.zeros((nt, 2))
    for c in range(2):
        ir[:, c] = lp(r.standard_normal(nt) * np.exp(-np.linspace(0, 12, nt)), 4500) * 0.3
        for k in range(6):
            d = int(r.uniform(0.006, 0.04) * SR)
            ir[d, c] += r.uniform(0.2, 0.5)
    wet = np.zeros((len(x) + nt, 2))
    for c in range(2):
        cv = fftconvolve(x[:, c], ir[:, c])[: len(x) + nt]
        wet[: len(cv), c] = cv
    dry = np.vstack([x, np.zeros((nt, 2))])
    wet *= (np.sqrt(np.mean(dry ** 2)) + 1e-9) / (np.sqrt(np.mean(wet ** 2)) + 1e-9)
    return dry * (1 - mix) + wet * mix


# ------------------------------------------------------------------ ALI DI PELLE (uomo-pipistrello): colpo d'aria + membrana che schiocca
def flap(sc=1.0, bright=1.0):
    d = 0.24
    t = t_axis(d)
    air = bp(n(d), 300, 1600 * bright) * np.sin(np.clip(t / 0.16, 0, 1) * np.pi) ** 1.5 * 0.9
    snap = bp(n(d), 900, 4000) * np.exp(-np.maximum(t - 0.09, 0) * 90) * (t > 0.09) * 0.5
    leather = modal([rng.uniform(380, 460), rng.uniform(900, 1100)], [60, 90], [0.15, 0.08], d)
    return (air + snap + leather * (t > 0.09)) * sc


for i in range(4):
    out(f"mh_wing_{i + 1}.wav", outdoor(stereo(flap(rng.uniform(0.8, 1.0)), rng.uniform(-0.3, 0.3)), 0.09, 0.08, i), -25, hpf=200)

# l'uomo-pipistrello che passa davanti alla camera (transizione "bat"): raffica di battiti che arriva e se ne va
sec = 0.9
x = np.zeros((int(sec * SR), 2))
for k in range(6):
    at = 0.05 + k * 0.13
    g = np.sin((k + 0.5) / 6 * np.pi)
    place(x, stereo(flap(1.0, 1.4), -0.8 + k * 0.32), at, g)
t = t_axis(sec)
x += stereo(bp(n(sec), 250, 2500) * np.sin(np.clip(t / sec, 0, 1) * np.pi) ** 2 * 0.5, 0.0, 3)
out("mh_bat_pass.wav", outdoor(x, 0.09, 0.1, 11), -18, hpf=180)

# il pelo che si scrolla (come un cane): brrr di colpetti a 26 Hz
sec = 0.55
t = t_axis(sec)
am = (0.5 + 0.5 * np.sin(2 * np.pi * 26 * t)) ** 3
x = bp(n(sec), 1200, 6000) * am * np.sin(np.clip(t / sec, 0, 1) * np.pi) * 0.7 + bp(n(sec), 400, 1200) * am * 0.3
out("mh_fur_shake.wav", outdoor(stereo(x, 0.0, 4), 0.08, 0.06, 12), -24, hpf=300)

# le ali che si aprono di scatto (membrana tesa: "fwap")
d = 0.4
t = t_axis(d)
x = bp(n(d), 300, 2400) * np.sin(np.clip(t / 0.18, 0, 1) * np.pi) ** 1.2 + bp(n(d), 1500, 6000) * np.exp(-np.maximum(t - 0.16, 0) * 60) * (t > 0.16) * 0.8
out("mh_wings_open.wav", outdoor(stereo(x, 0.0, 6), 0.09, 0.1, 13), -21, hpf=200)

# ------------------------------------------------------------------ LA PRESSA DA STAMPA
def iron(f0, d=0.35, sc=1.0):
    t = t_axis(d)
    x = modal([f0, f0 * 2.31, f0 * 3.7, f0 * 5.2], [18, 26, 40, 60], [0.5, 0.3, 0.15, 0.08], d)
    x += bp(n(d), 1500, 7000) * np.exp(-t * 90) * 0.5
    return x * np.minimum(t / 0.0008, 1) * sc


def woodk(f0, d=0.25, sc=1.0):
    t = t_axis(d)
    x = modal([f0, f0 * 2.7, f0 * 4.1], [40, 60, 90], [0.6, 0.25, 0.1], d) + bp(n(d), 400, 3000) * np.exp(-t * 70) * 0.6
    return x * sc


# leva tirata e piano che preme: "ka-CHUNK" (legno + ghisa) + cigolio breve della vite (rumore filtrato, non un fischio)
sec = 0.6
x = np.zeros(int(sec * SR))
place(x, woodk(260, 0.3, 0.6), 0.0)
place(x, padd(iron(340, 0.45, 1.0), woodk(180, 0.3, 0.8)), 0.12)
t = t_axis(0.18)
place(x, bp(n(0.18), 1800, 3200) * (0.5 + 0.5 * np.sin(2 * np.pi * 45 * t)) * np.exp(-t * 12) * 0.25, 0.02)
out("mh_press.wav", indoor(stereo(x, 0.1), 0.15, 21), -18, hpf=150)
# il piano della pressa che cala sullo schermo (transizione): sfregamento metallico + colpo secco
sec = 0.55
x = np.zeros(int(sec * SR))
t = t_axis(0.22)
place(x, bp(n(0.22), 800, 5000) * (t / 0.22) ** 2 * 0.5, 0.0)
place(x, padd(iron(420, 0.4, 1.0), woodk(200, 0.2, 0.6)), 0.22)
out("mh_press_slam.wav", indoor(stereo(x, 0.0, 3), 0.12, 22), -17, hpf=160)
# il foglio staccato dalla forma (carta umida d'inchiostro)
d = 0.45
t = t_axis(d)
x = bp(n(d), 900, 6000) * (0.4 + 0.6 * (rng.random(len(t)) > 0.7)) * np.sin(np.clip(t / d, 0, 1) * np.pi) * 0.6
out("mh_peel.wav", indoor(stereo(x, 0.0, 3), 0.1, 23), -23, hpf=500)

# ------------------------------------------------------------------ CARTA
# la prima pagina che gira verso la camera (transizione "spin"): whoosh che sale + carta che sbatte
sec = 0.8
t = t_axis(sec)
whoosh = sweep_lp(bp(n(sec), 300, 6000), 800, 5000, 1.5) * np.sin(np.clip(t / sec, 0, 1) * np.pi) ** 1.5
flut = bp(n(sec), 1500, 6000) * (0.5 + 0.5 * np.sin(2 * np.pi * (14 - 8 * t / sec) * t)) ** 4 * 0.6
x = whoosh + flut
x[int(0.68 * SR):] += bp(n(sec - 0.68), 600, 5000)[: len(x) - int(0.68 * SR)] * np.exp(-t_axis(sec - 0.68) * 40)[: len(x) - int(0.68 * SR)] * 1.2
out("mh_spin.wav", outdoor(stereo(x, 0.0, 6), 0.08, 0.08, 31), -18, hpf=250)


def paper_slap(sc=1.0):
    d = 0.3
    t = t_axis(d)
    x = bp(n(d), 500, 5000) * np.exp(-t * 45) + bp(n(d), 200, 700) * np.exp(-t * 60) * 0.5
    x += bp(n(d), 2000, 7000) * np.exp(-np.maximum(t - 0.03, 0) * 30) * (t > 0.03) * 0.25
    return x * sc


for i in range(3):
    out(f"mh_page_{i + 1}.wav", indoor(stereo(paper_slap(rng.uniform(0.8, 1.0)), rng.uniform(-0.3, 0.3)), 0.12, 32 + i), -21, hpf=200)

# lo strappo della copia contesa
sec = 0.42
t = t_axis(sec)
grains = (rng.random(len(t)) > 0.86).astype(float)
x = bp(n(sec) * grains, 1200, 7000) * np.exp(-t * 4) * 1.2 + bp(n(sec), 600, 2500) * np.exp(-t * 9) * 0.3
x *= np.minimum(t / 0.02, 1)
out("mh_tear.wav", outdoor(stereo(x, 0.0, 3), 0.08, 0.08, 35), -19, hpf=300)
# il giornale accartocciato da Poe
sec = 0.5
t = t_axis(sec)
x = bp(n(sec) * (rng.random(len(t)) > 0.8), 1000, 7000) * np.exp(-t * 5) + bp(n(sec), 400, 1500) * np.exp(-t * 10) * 0.2
out("mh_crumple.wav", indoor(stereo(x, 0.1, 3), 0.12, 36), -21, hpf=300)

# ------------------------------------------------------------------ TELESCOPIO
# scatto della manovella (dente d'ingranaggio di ottone)
def ratchet():
    d = 0.08
    t = t_axis(d)
    return modal([rng.uniform(2100, 2400), rng.uniform(3900, 4400)], [120, 160], [0.4, 0.2], d) + bp(n(d), 2000, 8000) * np.exp(-t * 250) * 0.6


for i in range(3):
    out(f"mh_ratchet_{i + 1}.wav", outdoor(stereo(ratchet(), rng.uniform(-0.2, 0.2)), 0.08, 0.06, 40 + i), -26, hpf=800)
# il tubo enorme che ruota: legno che scricchiola a grani (niente fischi tonali) + corde che si tendono
sec = 1.3
t = t_axis(sec)
grain = (rng.random(len(t)) > 0.985).astype(float)
x = bp(lp(grain, 2000) * 30, 300, 1500) * 0.6 + bp(n(sec), 200, 900) * 0.15 * np.sin(np.clip(t / sec, 0, 1) * np.pi)
rope = bp(n(sec), 600, 2500) * (0.5 + 0.5 * np.sin(2 * np.pi * 3 * t)) * 0.15
out("mh_swing.wav", outdoor(stereo(x + rope, 0.0, 4), 0.1, 0.1, 43), -21, hpf=220)
# luccichio della lente (bello: parziali di campanella, attacco morbido, coda naturale)
sec = 1.6
t = t_axis(sec)
x = np.zeros_like(t)
for k, f in enumerate([2093, 2637, 3136, 4186]):
    tk = np.maximum(t - k * 0.06, 0)
    x += (np.sin(2 * np.pi * f * tk) * np.exp(-tk * 3.5) + 0.3 * np.sin(2 * np.pi * f * 2.76 * tk) * np.exp(-tk * 9)) * (t > k * 0.06) * np.minimum(tk / 0.005, 1)
out("mh_glint.wav", outdoor(stereo(lp(x, 7000), 0.2, 5), 0.1, 0.2, 44), -24, hpf=800)
# l'oculare d'ottone che si chiude e si riapre (transizione "iris"): sfregamento metallico + clic
sec = 0.55
t = t_axis(sec)
x = bp(n(sec), 2500, 8000) * np.sin(np.clip(t / 0.25, 0, 1) * np.pi) * 0.3 * (t < 0.25)
x[int(0.25 * SR):int(0.25 * SR) + int(0.08 * SR)] += ratchet()[: int(0.08 * SR)] * 1.5
x += bp(n(sec), 2500, 8000) * np.sin(np.clip((t - 0.3) / 0.25, 0, 1) * np.pi) * 0.25 * (t > 0.3)
out("mh_iris.wav", outdoor(stereo(x, 0.0, 3), 0.08, 0.1, 45), -22, hpf=600)

# ------------------------------------------------------------------ FUOCO (senza boati)
# il punto rovente che prende: "fwip" d'aria + sfrigolio
sec = 0.9
t = t_axis(sec)
x = bp(n(sec), 800, 5000) * (t / 0.25).clip(0, 1) ** 2 * np.exp(-np.maximum(t - 0.25, 0) * 5) * 0.8
x += bp(n(sec) * (rng.random(len(t)) > 0.93), 2500, 8000) * np.exp(-t * 2) * 0.6
out("mh_ignite.wav", outdoor(stereo(x, 0.0, 3), 0.08, 0.1, 50), -21, hpf=400)


def crackle(sec, dens=0.004, seed=0):
    r = np.random.default_rng(seed)
    x = np.zeros(int(sec * SR))
    for _ in range(int(sec * SR * dens)):
        i = r.integers(0, len(x) - 2000)
        d = r.uniform(0.002, 0.02)
        k = int(d * SR)
        x[i:i + k] += bp(r.standard_normal(k), r.uniform(800, 2500), r.uniform(4000, 9000)) * np.exp(-np.linspace(0, 8, k)) * r.uniform(0.3, 1.0)
    return x


# l'incendio (2,5 s): soffio del fuoco (rumore sopra i 250 Hz che respira) + crepitii + travi che schioccano
sec = 2.6
t = t_axis(sec)
roar = bp(n(sec), 250, 2500) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * t) * np.sin(2 * np.pi * 1.9 * t)) * np.minimum(t / 0.3, 1) * 0.5
x = roar + crackle(sec, 0.006, 51) * 1.1
for at in (0.6, 1.3, 1.9):
    i = int(at * SR)
    x[i:i + int(0.25 * SR)] += woodk(rng.uniform(300, 420), 0.25, 0.8)[: int(0.25 * SR)]
out("mh_fire.wav", outdoor(stereo(x, 0.0, 6), 0.1, 0.12, 52), -18, hpf=250)
# il crollo: legno che si spezza e cade (schiocchi + detriti che rimbalzano), coda corta
sec = 1.2
x = np.zeros(int(sec * SR))
for k in range(5):
    place(x, woodk(rng.uniform(220, 380), 0.3, 1.0 - k * 0.12), k * 0.07)
for k in range(18):
    place(x, woodk(rng.uniform(500, 1200), 0.12, rng.uniform(0.2, 0.5)), 0.25 + rng.uniform(0, 0.8))
t = t_axis(sec)
x += bp(n(sec), 400, 3000) * np.exp(-t * 3) * 0.35
out("mh_collapse.wav", outdoor(stereo(x, 0.0, 6), 0.1, 0.14, 53), -17, hpf=200)
# la carta che brucia (transizione "burn"): crepitio fitto + soffio che cresce
sec = 0.9
t = t_axis(sec)
x = crackle(sec, 0.012, 54) + bp(n(sec), 600, 4000) * (t / sec) ** 1.5 * 0.4
out("mh_burn.wav", outdoor(stereo(x, 0.0, 5), 0.08, 0.1, 55), -19, hpf=350)

# ------------------------------------------------------------------ IL CORVO DI POE: "kraa" nasale (impulsi a ~ 560 Hz con formanti), due gracchi
def caw(f0=560, d=0.32):
    t = t_axis(d)
    f = f0 * (1 + 0.15 * np.sin(np.clip(t / d, 0, 1) * np.pi)) * (1 - 0.12 * t / d)
    ph = np.cumsum(f) / SR
    pulse = ((ph % 1) < 0.18).astype(float) - 0.18
    pulse += rng.standard_normal(len(t)) * 0.25
    x = bp(pulse, 900, 1600) * 1.2 + bp(pulse, 1900, 3200) * 0.8 + bp(pulse, 3500, 5200) * 0.3
    env = np.minimum(t / 0.02, 1) * np.sin(np.clip(t / d, 0, 1) * np.pi) ** 0.5 * np.exp(-t * 2)
    return x * env


x = np.zeros(int(0.9 * SR))
place(x, caw(580, 0.32), 0.0)
place(x, caw(540, 0.36), 0.42, 0.85)
out("mh_caw.wav", indoor(stereo(x, 0.4), 0.18, 60, 0.6), -20, hpf=500)
# il corvo che saltella (artigli sul marmo + frullo)
d = 0.3
t = t_axis(d)
x = padd(bp(n(d), 1500, 6000) * np.exp(-t * 60) * 0.5, flap(0.6, 1.2) * 0.6)
out("mh_raven_hop.wav", indoor(stereo(x, 0.4), 0.12, 61), -24, hpf=400)
# il manoscritto sbattuto sul tavolo (carta pesante + legno)
d = 0.4
t = t_axis(d)
x = padd(paper_slap(1.0), woodk(240, 0.4, 0.8))
out("mh_slam_desk.wav", indoor(stereo(x), 0.15, 62), -17, hpf=170)

# ------------------------------------------------------------------ LA LUNA
# zoccoletto dell'unicorno che atterra sul prato (legno morbido + erba) e il piccolo "boing" della gravità lunare
def hoof():
    d = 0.22
    t = t_axis(d)
    return woodk(rng.uniform(700, 900), d, 0.6) + bp(n(d), 2000, 7000) * np.exp(-t * 25) * 0.25


for i in range(4):
    out(f"mh_hoof_{i + 1}.wav", outdoor(stereo(hoof(), rng.uniform(-0.3, 0.3)), 0.09, 0.08, 70 + i), -25, hpf=300)
# passo palmato del castoro (piede bagnato che schiaffeggia l'erba)
def pat():
    d = 0.16
    t = t_axis(d)
    return bp(n(d), 250, 1600) * np.exp(-t * 55) * 0.8 + bp(n(d), 1500, 5000) * np.exp(-t * 80) * 0.3


for i in range(4):
    out(f"mh_pat_{i + 1}.wav", outdoor(stereo(pat(), rng.uniform(-0.3, 0.3)), 0.09, 0.08, 75 + i), -26, hpf=200)
# la coda piatta che striscia
d = 0.5
t = t_axis(d)
x = bp(n(d), 900, 4500) * np.sin(np.clip(t / d, 0, 1) * np.pi) * 0.4
out("mh_tail.wav", outdoor(stereo(x, 0.0, 3), 0.08, 0.06, 79), -27, hpf=500)

# ------------------------------------------------------------------ VARIE
# la tazzina posata sul piattino (porcellana: bella, corta)
d = 0.6
t = t_axis(d)
x = modal([3100, 4700, 6900], [14, 22, 34], [0.4, 0.25, 0.1], d) * np.minimum(t / 0.001, 1) + bp(n(d), 3000, 8000) * np.exp(-t * 200) * 0.3
out("mh_clink.wav", outdoor(stereo(lp(x, 8000), 0.2), 0.08, 0.12, 80), -26, hpf=1200)
# la lente d'ingrandimento che scivola sulla carta
d = 0.7
t = t_axis(d)
x = bp(n(d), 1500, 6500) * np.sin(np.clip(t / d, 0, 1) * np.pi) ** 1.5 * 0.35
out("mh_slide.wav", indoor(stereo(x, 0.0, 3), 0.1, 81), -25, hpf=800)
# la penna d'oca che scrive "The End." (graffi corti) + il puntino finale
sec = 0.9
x = np.zeros(int(sec * SR))
for k in range(9):
    dd = rng.uniform(0.04, 0.09)
    place(x, bp(n(dd), 2500, 8000) * np.sin(np.linspace(0, np.pi, int(dd * SR))) * 0.5, k * 0.09)
place(x, woodk(1800, 0.06, 0.5), 0.86)
out("mh_quill.wav", indoor(stereo(x, 0.1), 0.1, 82), -25, hpf=1500)
