"""Effetti sonori procedurali degli Short (si aggiungono a whoosh/hit/flash ecc. già in public/assets/sfx).
Nessun suono "a campanella": niente toni puri lunghi e acuti; ogni effetto è normalizzato in loudness
(RMS massimo su finestre da 100 ms) e i livelli relativi si regolano solo nel Soundtrack.tsx di ogni video.

Uso:  .venv/bin/python tools/gen_sfx.py
"""
import pathlib
import sys

import numpy as np

from dsp import SR, bp, env_ar, hp, lp, pan, reverb, save, sine, sweep_lp, t_axis  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "assets" / "sfx"
OUT.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(2026)


def win_rms_max(x, win=0.1):
    m = x if x.ndim == 1 else x.mean(axis=1)
    n = int(win * SR)
    if len(m) < n:
        return float(np.sqrt(np.mean(m ** 2)) + 1e-12)
    c = np.convolve(m ** 2, np.ones(n) / n, mode="valid")
    return float(np.sqrt(c.max()) + 1e-12)


def out(name, x, loud_db):
    x = pan(x) if x.ndim == 1 else x
    x = x * (10 ** (loud_db / 20) / win_rms_max(x))
    x = np.tanh(x * 1.2) / np.tanh(1.2)
    save(OUT / name, x)


def noise(sec):
    return rng.standard_normal(int(sec * SR))


def at(buf, x, sec, g=1.0):
    i = int(sec * SR)
    n = min(len(x), len(buf) - i)
    if n > 0:
        buf[i:i + n] += x[:n] * g


print("SFX")
# interruttore della lampadina: due scatti meccanici + piccolo tonfo
t = t_axis(0.35)
sw = np.zeros_like(t)
for k, (pos, g) in enumerate([(0.0, 1.0), (0.018, 0.6)]):
    tt = np.maximum(t - pos, 0)
    sw += (bp(noise(0.35), 1800, 7000) * np.exp(-tt * 260) + sine(180, tt) * np.exp(-tt * 60) * 0.5) * (t >= pos) * g
out("click.wav", reverb(sw, 0.3, 0.12, 1), -16)

# filamento che sfrigola (lampadina che si spegne): crepitio breve, niente ronzio acuto
t = t_axis(0.45)
fz = np.zeros_like(t)
for _ in range(60):
    p = rng.uniform(0, 0.38)
    c = hp(rng.standard_normal(200), 1500) * np.exp(-np.linspace(0, 6, 200)) * rng.uniform(0.2, 1)
    at(fz, c, p)
fz += lp(sine(100, t) + 0.5 * sine(200, t), 400) * 0.25 * np.exp(-t * 6)
out("fizz.wav", fz, -20)

# post-it schiaffato sul muro
t = t_axis(0.3)
slap = lp(noise(0.3), 2500) * np.exp(-t * 55) + sine(130, t) * np.exp(-t * 40) * 0.6
out("pop.wav", reverb(slap, 0.3, 0.1, 2), -17)

# pennarello che scrive (tratti con micro-attrito)
t = t_axis(0.9)
strokes = np.zeros_like(t)
pos = 0.0
while pos < 0.8:
    d = rng.uniform(0.07, 0.16)
    n = int(d * SR)
    env = np.sin(np.linspace(0, np.pi, n)) ** 0.7
    s = bp(rng.standard_normal(n), 1200, 4200) * env * (1 + 0.4 * np.sin(np.linspace(0, 60, n)))
    at(strokes, s, pos, rng.uniform(0.6, 1))
    pos += d + rng.uniform(0.01, 0.05)
out("scribble.wav", strokes, -22)

# singola tacca a matita
t = t_axis(0.09)
out("tally.wav", bp(noise(0.09), 1500, 5000) * np.sin(np.pi * t / 0.09) ** 0.5 * np.exp(-t * 10), -24)

# scintillio di sogno (granelli brevi a frequenze medie + soffio che sale): nessun tono lungo
t = t_axis(1.4)
sh = np.zeros_like(t)
for _ in range(70):
    p = rng.uniform(0, 1.1)
    f = rng.uniform(700, 2200)
    dur = rng.uniform(0.04, 0.09)
    tt = t_axis(dur)
    at(sh, sine(f, tt) * np.exp(-tt * 45) * rng.uniform(0.2, 0.7), p)
sh += sweep_lp(hp(noise(1.4), 400), 600, 5000, 1.2) * np.sin(np.pi * t / 1.4) * 0.5
out("shimmer.wav", reverb(sh, 1.6, 0.45, 3), -21)

# ondeggiamento del sogno (rumore filtrato con vibrato lento + accordo grave che si piega)
t = t_axis(1.6)
wob = sum(sine(f * (1 + 0.03 * np.sin(2 * np.pi * 5 * t)) * (1 - 0.12 * t / 1.6), t) * a for f, a in [(146.8, 1), (220, 0.6), (174.6, 0.5)])
wob = lp(wob, 900) * env_ar(len(t), 0.15, 1.2, 0.3) + bp(noise(1.6), 300, 1200) * 0.2 * np.sin(np.pi * t / 1.6)
out("warble.wav", reverb(wob, 1.5, 0.4, 4), -18)

# catene che sbattono + lucchetto
t = t_axis(1.2)
ch = np.zeros_like(t)
for k in range(9):
    p = 0.0 + k * rng.uniform(0.02, 0.05)
    tt = t_axis(0.25)
    link = sum(sine(f * rng.uniform(0.97, 1.03), tt) * a * np.exp(-tt * d) for f, a, d in [(1250, 0.6, 38), (2310, 0.4, 50), (3480, 0.25, 65)])
    link += bp(rng.standard_normal(len(tt)), 2000, 8000) * np.exp(-tt * 80) * 0.6
    at(ch, link, p, rng.uniform(0.4, 1))
thud = sine(70 * np.exp(-t * 8) + 40, t) * np.exp(-t * 9) * 1.4
out("chain.wav", reverb(lp(ch, 7000) + thud, 0.8, 0.2, 5, damp=4000), -12)

# linea scanner (sweep elettrico)
t = t_axis(0.7)
sc = sweep_lp(hp(noise(0.7), 300), 600, 7000, 0.8) * np.sin(np.pi * t / 0.7) ** 1.5
sc += lp(np.sign(np.sin(2 * np.pi * 120 * t)) * 0.15, 800) * np.sin(np.pi * t / 0.7)
out("scan.wav", sc, -19)

# scatto dello sguardo (zip brevissimo)
t = t_axis(0.16)
zp = sweep_lp(hp(noise(0.16), 800), 1500, 7000, 0.6) * np.sin(np.pi * t / 0.16) ** 2
out("dart.wav", pan(zp * np.linspace(1.3, 0.3, len(t)), 0, 2), -21)

# bip della macchina: due impulsi brevi a frequenza media (non squillanti)
t = t_axis(0.35)
bip = np.zeros_like(t)
for p in (0.0, 0.14):
    tt = t_axis(0.07)
    at(bip, lp(np.sign(sine(620, tt)), 1600) * np.sin(np.pi * tt / 0.07) ** 0.5 * 0.5, p)
out("beep.wav", bip, -24)

# pennini del poligrafo che grattano sulla carta (loop 3 s) + motorino
t = t_axis(3.0)
pen = bp(noise(3.0), 2500, 7000) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 7 * t))) * 0.5
motor = lp(sine(55, t) + 0.6 * sine(110, t) + 0.3 * sine(165, t), 500) * 0.4
out("pen.wav", pen + motor, -24)

# cartellino che scivola nella fessura
t = t_axis(0.35)
out("slide.wav", sweep_lp(bp(noise(0.35), 600, 6000), 5000, 900, 1.0) * np.sin(np.pi * t / 0.35), -20)

# marcatempo: ka-CHUNK meccanico
t = t_axis(0.7)
k1 = bp(noise(0.7), 1500, 6000) * np.exp(-t * 120) * 0.6
tt = np.maximum(t - 0.07, 0)
k2 = (sine(95 * np.exp(-tt * 20) + 55, tt) * np.exp(-tt * 12) + lp(rng.standard_normal(len(t)), 1800) * np.exp(-tt * 30) * 0.8) * (t >= 0.07)
out("kachunk.wav", reverb(k1 + k2 * 1.3, 0.5, 0.12, 6), -13)

# busta che svolazza
t = t_axis(1.1)
fl = np.zeros_like(t)
for k in range(9):
    tt = t_axis(0.06)
    at(fl, bp(rng.standard_normal(len(tt)), 500, 3000) * np.sin(np.pi * tt / 0.06), k * 0.11 + rng.uniform(0, 0.03), rng.uniform(0.4, 1))
out("flutter.wav", fl * np.linspace(1, 0.5, len(t)), -22)

# altoparlante che parla (cinguettio filtrato, tipo radio)
t = t_axis(0.8)
chirp = bp(noise(0.8), 600, 2400) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 6 * t))) * np.sin(np.pi * t / 0.8)
out("radio.wav", chirp, -24)

# risposta giusta: due note brevi di marimba (registro medio, decadimento rapido)
t = t_axis(0.6)
mar = np.zeros_like(t)
for p, f in [(0.0, 523.25), (0.11, 783.99)]:
    tt = t_axis(0.45)
    at(mar, (sine(f, tt) + 0.25 * sine(f * 4, tt) * np.exp(-tt * 30)) * np.exp(-tt * 14), p)
out("correct.wav", reverb(mar, 0.8, 0.25, 7), -20)
print("ok")
