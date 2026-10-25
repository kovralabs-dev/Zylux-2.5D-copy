"""Effetti sonori v2: più realistici e curati (passi, ghiaia, tapis roulant, pietra calciata, sedia, pagina,
idee che "scoppiano", dolly zoom, whoosh con effetto doppler e movimento stereo, leva, ronzio elettrico…).

Metodo: sintesi fisica semplificata (impulsi + risonanze modali + rumore granulare), variazioni casuali
per non avere suoni "fotocopia", stanza con prime riflessioni + coda, dissolvenze anti-click.
Regola del canale: campanelle e suoni acuti ammessi solo se suonano belli (timbro ricco, niente sinusoide nuda);
VIETATO solo il suono "tipo esplosione" (boati, sub-drop, code gravi).
Ogni file è normalizzato in loudness (RMS massimo su 100 ms); i livelli si regolano nel Soundtrack.tsx del video.

Uso:  .venv/bin/python tools/gen_sfx_v2.py
"""
import pathlib

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

from dsp import SR, bp, hp, lp, save, sine, sweep_lp, t_axis

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "assets" / "sfx"
OUT.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(1859)


# ------------------------------------------------------------------ strumenti di base
def n(sec):
    return rng.standard_normal(int(sec * SR))


def env_exp(sec, decay, attack=0.001):
    t = t_axis(sec)
    return np.minimum(t / attack, 1) * np.exp(-t * decay)


def reson(x, f, q):
    """Filtro risonante (passa-banda stretto) per le risonanze di legno, pietra, metallo."""
    bw = f / q
    sos = butter(2, [max(20, f - bw / 2), min(SR / 2 - 100, f + bw / 2)], "band", fs=SR, output="sos")
    return sosfilt(sos, x)


def modal(freqs, decays, amps, sec, jitter=0.03):
    """Suono modale (oggetto colpito): somma di sinusoidi smorzate con frequenze leggermente casuali."""
    t = t_axis(sec)
    out = np.zeros_like(t)
    for f, d, a in zip(freqs, decays, amps):
        out += np.sin(2 * np.pi * f * (1 + rng.uniform(-jitter, jitter)) * t + rng.uniform(0, 6)) * np.exp(-t * d) * a
    return out


def room(x, size=0.35, mix=0.22, seed=0, damp=5000, early=True):
    """Stanza: prime riflessioni discrete (stereo) + coda diffusa smorzata."""
    r = np.random.default_rng(seed)
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    nt = int(size * 3 * SR)
    tail = np.zeros((nt, 2))
    decay = np.exp(-np.linspace(0, 7, nt))
    for c in range(2):
        tail[:, c] = lp(r.standard_normal(nt) * decay, damp)
    if early:
        for k in range(10):
            d = int(r.uniform(0.004, size * 0.18) * SR)
            if d < nt:
                tail[d, r.integers(0, 2)] += r.uniform(0.3, 0.9) * (1 - d / nt) * 12
    wet = np.zeros((len(x) + nt, 2))
    for c in range(2):
        conv = fftconvolve(x[:, c], tail[:, c])[: len(x) + nt]
        wet[: len(conv), c] = conv
    dry = np.vstack([x, np.zeros((nt, 2))])
    wet *= (np.sqrt(np.mean(dry ** 2)) + 1e-9) / (np.sqrt(np.mean(wet ** 2)) + 1e-9)
    return dry * (1 - mix) + wet * mix


def stereo(x, pan=0.0, width_ms=0.0):
    d = int(width_ms / 1000 * SR)
    r = np.concatenate([np.zeros(d), x])[: len(x)] if d else x
    return np.stack([x * np.sqrt((1 - pan) / 2) * 1.414, r * np.sqrt((1 + pan) / 2) * 1.414], axis=1)


def fades(x, fi=0.002, fo=0.02):
    a, b = int(fi * SR), int(fo * SR)
    e = np.ones(len(x))
    if a:
        e[:a] = np.linspace(0, 1, a)
    if b:
        e[-b:] = np.minimum(e[-b:], np.linspace(1, 0, b))
    return x * (e[:, None] if x.ndim == 2 else e)


def win_rms_max(x, win=0.1):
    m = x if x.ndim == 1 else x.mean(axis=1)
    k = int(win * SR)
    if len(m) < k:
        return float(np.sqrt(np.mean(m ** 2)) + 1e-12)
    c = np.convolve(m ** 2, np.ones(k) / k, mode="valid")
    return float(np.sqrt(c.max()) + 1e-12)


def out(name, x, loud_db):
    x = stereo(x) if x.ndim == 1 else x
    if "loop" not in name:
        x = fades(x)
    x = x * (10 ** (loud_db / 20) / win_rms_max(x))
    x = np.tanh(x * 1.1) / np.tanh(1.1)
    save(OUT / name, x)


def loopify(x, sec):
    """Loop senza giunture: la coda del riverbero oltre la fine rientra all'inizio."""
    k = int(sec * SR)
    y = x[:k].copy()
    extra = x[k:]
    y[: len(extra)] += extra[: k]
    return y


def place(buf, x, at, g=1.0):
    i = int(at * SR)
    k = min(len(x), len(buf) - i)
    if k > 0:
        buf[i:i + k] += x[:k] * g


print("SFX v2")
# ------------------------------------------------------------------ PASSI SU LEGNO (tacco + punta, cassa del pavimento)
def step_wood(seed_shift=0.0, soft=1.0):
    sec = 0.45
    x = np.zeros(int(sec * SR))
    for at, g in ((0.0, 1.0), (rng.uniform(0.05, 0.08), 0.55)):  # tacco, poi punta
        imp = n(0.03) * env_exp(0.03, 260)
        body = reson(imp, rng.uniform(95, 130) * (1 + seed_shift), 3) * 5 + reson(imp, rng.uniform(220, 300), 4) * 2.5
        click = bp(imp, 1500, 5000) * 0.5 * soft
        place(x, body + click, at, g)
    creak = reson(n(sec), rng.uniform(600, 900), 25) * env_exp(sec, 18) * 0.05
    return lp(x + creak, 6000)


for k in range(6):
    out(f"step_wood_{k + 1}.wav", room(step_wood(rng.uniform(-0.1, 0.1)), 0.3, 0.2, k), -22)
walk = np.zeros(int(4.0 * SR))
for i in range(8):
    place(walk, step_wood(rng.uniform(-0.1, 0.1)) * rng.uniform(0.75, 1.0), i * 0.5 + rng.uniform(-0.015, 0.015))
out("walk_wood_loop.wav", loopify(room(walk, 0.3, 0.2, 9), 4.0), -22)


# ------------------------------------------------------------------ PASSI SU GHIAIA (granulare)
def step_gravel():
    sec = 0.5
    x = np.zeros(int(sec * SR))
    dens = rng.uniform(350, 600)
    tt = 0.0
    while tt < 0.22:
        g = int(rng.uniform(0.0004, 0.003) * SR)
        grain = bp(rng.standard_normal(g + 64), rng.uniform(1200, 3000), rng.uniform(4000, 9000))[:g] * np.hanning(g)
        place(x, grain, tt, rng.uniform(0.2, 1.0) * np.exp(-tt * 9))
        tt += rng.exponential(1 / dens)
    thud = lp(n(sec), 300) * env_exp(sec, 30) * 0.8
    return x * 3 + thud


for k in range(6):
    out(f"step_gravel_{k + 1}.wav", room(step_gravel(), 0.6, 0.12, 20 + k, damp=7000), -21)
walk = np.zeros(int(4.0 * SR))
for i in range(8):
    place(walk, step_gravel() * rng.uniform(0.7, 1.0), i * 0.52 + rng.uniform(-0.02, 0.02))
out("walk_gravel_loop.wav", loopify(room(walk, 0.6, 0.12, 30, damp=7000), 4.0), -21)

# ------------------------------------------------------------------ TAPIS ROULANT (motore + nastro + passi gommosi), loop 4 s
t = t_axis(4.0)
motor = sum(np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * a for f, a in [(58, 1.0), (116, 0.55), (174, 0.25), (232, 0.12)])
motor = lp(motor * (1 + 0.04 * np.sin(2 * np.pi * 0.7 * t)), 600) * 0.35
belt = bp(n(4.0), 300, 1600) * (0.6 + 0.4 * np.sin(2 * np.pi * 2.0 * t) ** 2) * 0.25
steps = np.zeros(len(t))
for i in range(8):
    imp = n(0.2) * env_exp(0.2, 45)
    place(steps, lp(imp, 700) * 1.2 + reson(imp, 160, 4) * 3, i * 0.5)
out("treadmill_loop.wav", loopify(room(motor + belt + steps, 0.3, 0.15, 40), 4.0), -22)

# ------------------------------------------------------------------ PIETRA CALCIATA (sfregamento della scarpa + clack + rimbalzi)
x = np.zeros(int(1.6 * SR))
scuff = bp(n(0.12), 800, 5000) * np.sin(np.pi * t_axis(0.12) / 0.12)
place(x, scuff * 0.6, 0.0)
modes = [1650, 2450, 3900, 5200]
for k, (at, g) in enumerate([(0.1, 1.0), (0.42, 0.55), (0.62, 0.35), (0.76, 0.2), (0.86, 0.12)]):
    clack = modal([m * rng.uniform(0.92, 1.08) for m in modes], [140, 180, 230, 300], [1, 0.6, 0.4, 0.25], 0.25) + bp(n(0.25), 2000, 9000) * env_exp(0.25, 160) * 0.5
    place(x, clack, at, g)
out("stone_kick.wav", room(x, 0.3, 0.1, 50, damp=5000), -16)

# ------------------------------------------------------------------ SEDIA CHE STRISCIA (attrito "stick-slip")
sec = 0.55
t = t_axis(sec)
rate = 38 + 30 * np.sin(np.pi * t / sec)
ph = np.cumsum(rate) / SR
pulses = (np.diff(np.floor(ph), prepend=0) > 0).astype(float)
pulses *= rng.uniform(0.5, 1.0, len(t))
chair = reson(pulses, 520, 6) * 8 + reson(pulses, 1250, 8) * 4 + bp(n(sec), 900, 3500) * 0.15
chair *= np.sin(np.pi * t / sec) ** 0.6
out("chair_scrape.wav", room(chair, 0.35, 0.2, 60), -18)

# ------------------------------------------------------------------ PAGINA CHE SI GIRA
sec = 0.8
t = t_axis(sec)
flutter = bp(n(sec), 500, 7000) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 9 * t + np.sin(2 * np.pi * 3 * t)))) * np.sin(np.pi * t / sec) ** 1.5
crinkle = np.zeros(len(t))
for _ in range(40):
    place(crinkle, hp(n(0.004), 3000) * np.hanning(int(0.004 * SR)), rng.uniform(0, sec * 0.8), rng.uniform(0.2, 0.8))
whoosh = sweep_lp(n(sec), 600, 4000, 1.0) * np.sin(np.pi * t / sec) ** 2 * 0.5
page = np.stack([flutter * np.linspace(1.2, 0.4, len(t)) + crinkle, flutter * np.linspace(0.4, 1.2, len(t)) + crinkle], axis=1) + stereo(whoosh)
out("page_flip.wav", room(page, 0.3, 0.15, 70), -19)

# ------------------------------------------------------------------ IDEA CHE "SCOPPIA" (pop rotondo, 6 altezze) + raffica
def pop(f0):
    sec = 0.18
    tt = t_axis(sec)
    f = f0 * (1 + 2.2 * np.exp(-tt * 70))
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 38)
    click = hp(n(sec), 2500) * np.exp(-tt * 400) * 0.4
    return body + click


for k, f0 in enumerate([330, 392, 440, 494, 523, 587]):
    out(f"idea_pop_{k + 1}.wav", room(pop(f0), 0.25, 0.18, 80 + k), -20)
burst = np.zeros(int(2.0 * SR), dtype=float)
for i in range(26):
    at = 0.9 * (i / 26) ** 1.4 + rng.uniform(0, 0.03)
    place(burst, pop(rng.choice([330, 392, 440, 494, 523, 587])) * rng.uniform(0.4, 1.0), at)
out("idea_burst.wav", room(stereo(burst, 0, 9), 0.5, 0.3, 90), -17)

# ------------------------------------------------------------------ DOLLY ZOOM ("vertigine"): risucchio di rumore che sale + drone grave che si piega
sec = 1.8
t = t_axis(sec)
p = t / sec
rise = sweep_lp(hp(n(sec), 200), 300, 9000, 2.2) * p ** 2.2
drone = sum(np.sin(2 * np.pi * np.cumsum(f * (1 + 0.12 * p ** 2)) / SR) * a for f, a in [(55, 1.0), (82.4, 0.6), (110, 0.4)])
drone = lp(np.tanh(drone * 1.5), 500) * (0.3 + 0.7 * p) * 0.6
cut = np.ones(len(t))
cut[-int(0.02 * SR):] = np.linspace(1, 0, int(0.02 * SR))
out("dolly_zoom.wav", stereo((rise + drone) * cut, 0, 11), -15)


# ------------------------------------------------------------------ WHOOSH v2: banda che si muove + doppler + passaggio stereo
def whoosh2(sec, f_lo, f_hi, seed, tonal=0.15):
    r = np.random.default_rng(seed)
    tt = t_axis(sec)
    p = tt / sec
    shape = np.exp(-((p - 0.55) ** 2) / 0.045)
    base = r.standard_normal(len(tt))
    center = f_lo * (f_hi / f_lo) ** np.sin(np.pi * np.clip(p * 1.1, 0, 1))
    xx = np.zeros(len(tt))
    blk = 256
    for i in range(0, len(tt), blk):
        fc = center[i]
        sos = butter(2, [max(60, fc * 0.6), min(SR / 2 - 200, fc * 1.6)], "band", fs=SR, output="sos")
        xx[i:i + blk] = sosfilt(sos, base[max(0, i - 2048):i + blk])[-len(base[i:i + blk]):]
    air = np.sin(2 * np.pi * np.cumsum(180 * (1.4 - 0.8 * p)) / SR) * tonal
    sig = (xx + lp(air, 900)) * shape
    pan_curve = np.clip((p - 0.5) * 2.2, -1, 1)
    left = sig * np.sqrt((1 - pan_curve) / 2) * 1.414
    right = sig * np.sqrt((1 + pan_curve) / 2) * 1.414
    return room(np.stack([left, right], axis=1), 0.4, 0.15, seed)


out("whoosh2_short.wav", whoosh2(0.45, 700, 6000, 101), -17)
out("whoosh2_mid.wav", whoosh2(0.8, 400, 5000, 102), -17)
out("whoosh2_long.wav", whoosh2(1.4, 250, 4000, 103, 0.25), -17)
out("whip2.wav", whoosh2(0.28, 1200, 9000, 104, 0.0), -16)
# gru/crane: soffio lungo che sale; orbita: passaggio circolare sinistra → destra → sinistra
sec = 1.8
t = t_axis(sec)
crane = sweep_lp(hp(n(sec), 150), 250, 5000, 1.4) * np.sin(np.pi * t / sec) ** 1.6
crane += lp(np.sin(2 * np.pi * np.cumsum(70 + 60 * t / sec) / SR), 300) * np.sin(np.pi * t / sec) * 0.3
out("crane_up.wav", room(stereo(crane, 0, 14), 0.6, 0.25, 110), -18)
sec = 2.2
t = t_axis(sec)
o = bp(n(sec), 400, 3000) * (0.4 + 0.6 * np.sin(np.pi * t / sec))
pan_c = np.sin(2 * np.pi * t / sec)
out("orbit.wav", room(np.stack([o * np.sqrt((1 - pan_c) / 2), o * np.sqrt((1 + pan_c) / 2)], axis=1) * 1.414, 0.5, 0.2, 111), -20)

# ------------------------------------------------------------------ PUNCH v2: colpo stretto e pulito sulle parole chiave
sec = 0.6
t = t_axis(sec)
kick = np.sin(2 * np.pi * np.cumsum(52 + 90 * np.exp(-t * 45)) / SR) * np.exp(-t * 9)
snap = bp(n(sec), 1200, 6000) * np.exp(-t * 160) * 0.35
out("punch2.wav", room(np.tanh((kick + snap) * 1.6), 0.25, 0.12, 120), -17)

# ------------------------------------------------------------------ LEVA che scatta + luci che si accendono (ronzio a banda larga, niente fischio)
x = np.zeros(int(1.8 * SR))
ratchet = np.zeros(int(0.25 * SR))
for i in range(5):
    place(ratchet, modal([900, 1700, 2600], [120, 160, 200], [1, 0.5, 0.3], 0.05), i * 0.04, 0.5)
place(x, ratchet, 0.0)
place(x, modal([140, 330, 610], [18, 26, 35], [1.0, 0.6, 0.3], 0.6) + lp(n(0.6), 1500) * env_exp(0.6, 40), 0.22, 1.2)
t = t_axis(1.4)
buzz = lp(np.sign(np.sin(2 * np.pi * 100 * t)) * 0.4 + n(1.4) * 0.15, 1800) * np.minimum(t / 0.3, 1) * np.exp(-np.maximum(t - 0.6, 0) * 3)
place(x, buzz * 0.5, 0.3)
out("lever_on.wav", room(x, 0.45, 0.2, 130), -15)

# ------------------------------------------------------------------ TIMER DA CUCINA: carica (cricchetto) + ticchettio (loop 2 s)
x = np.zeros(int(0.7 * SR))
for i in range(14):
    place(x, modal([2400, 3700], [300, 380], [1, 0.5], 0.03) + hp(n(0.03), 3000) * env_exp(0.03, 400) * 0.3, i * 0.045, rng.uniform(0.5, 1))
out("timer_wind.wav", room(x, 0.25, 0.15, 140), -21)
x = np.zeros(int(2.0 * SR))
for i in range(8):
    place(x, modal([1900, 3100], [350, 420], [1, 0.4], 0.03) * (1 if i % 2 else 0.7), i * 0.25)
out("timer_tick_loop.wav", x, -26)

# ------------------------------------------------------------------ TELEFONO NEL CASSETTO: cassetto che si apre, toc, si chiude
x = np.zeros(int(1.2 * SR))
sl = sweep_lp(bp(n(0.35), 300, 3000), 2500, 800, 1.0) * np.sin(np.pi * t_axis(0.35) / 0.35)
place(x, sl * 0.6, 0.0)
place(x, modal([210, 520, 1150], [40, 60, 90], [1, 0.5, 0.3], 0.3) + lp(n(0.3), 2000) * env_exp(0.3, 80), 0.38, 0.9)
place(x, sl[::-1] * 0.5, 0.55)
place(x, modal([160, 400], [30, 50], [1, 0.5], 0.4) + lp(n(0.4), 1200) * env_exp(0.4, 60), 0.9, 1.0)
out("phone_drawer.wav", room(x, 0.4, 0.2, 150), -17)

# ------------------------------------------------------------------ GESSO SULLA LAVAGNA (tratti graffiati, niente stridio acuto lungo)
x = np.zeros(int(1.2 * SR))
pos = 0.0
while pos < 1.05:
    d = rng.uniform(0.06, 0.16)
    k = int(d * SR)
    stroke = bp(rng.standard_normal(k), 1000, 4500) * np.sin(np.linspace(0, np.pi, k)) ** 0.6
    stroke *= 1 + 0.6 * (rng.random(k) < 0.02)
    place(x, stroke, pos, rng.uniform(0.6, 1.0))
    pos += d + rng.uniform(0.02, 0.07)
out("chalk.wav", room(x, 0.35, 0.18, 160), -21)

# ------------------------------------------------------------------ TUFFO NELLA TESTA: risucchio morbido + "squish" + rombo grave
sec = 1.2
t = t_axis(sec)
suck = sweep_lp(n(sec), 5000, 300, 0.7) * np.sin(np.pi * t / sec) ** 1.2
squish = lp(n(sec), 800) * np.exp(-np.maximum(t - 0.75, 0) * 12) * (t > 0.75) * 1.5
rumble = np.sin(2 * np.pi * np.cumsum(40 + 25 * t / sec) / SR) * np.sin(np.pi * t / sec) * 0.6
out("head_dive.wav", room(stereo(suck + squish + rumble, 0, 10), 0.5, 0.25, 170), -16)

# ------------------------------------------------------------------ VETRO CHE SI CREPA (pietra contro la "lente"): schiocchi secchi, niente squillo
x = np.zeros(int(1.4 * SR))
place(x, np.sin(2 * np.pi * np.cumsum(60 + 120 * np.exp(-t_axis(0.5) * 40)) / SR) * np.exp(-t_axis(0.5) * 10), 0.0, 1.2)
for i in range(70):
    at = abs(rng.normal(0, 0.06)) + (0.0 if i < 30 else rng.uniform(0.05, 0.45))
    k = int(rng.uniform(0.0008, 0.004) * SR)
    place(x, hp(rng.standard_normal(k + 64), rng.uniform(2500, 6000))[:k] * np.hanning(k), at, rng.uniform(0.3, 1.0) * np.exp(-at * 3))
out("glass_crack.wav", room(x, 0.35, 0.18, 175, damp=6000), -14)

# ------------------------------------------------------------------ NEON CHE SI ACCENDE: scatti + ronzio a banda larga che sfarfalla
x = np.zeros(int(1.2 * SR))
for at, d in [(0.0, 0.05), (0.09, 0.04), (0.17, 0.08), (0.3, 0.9)]:
    tt = t_axis(d)
    buzz = lp(np.sign(np.sin(2 * np.pi * 100 * tt)) * 0.5 + rng.standard_normal(len(tt)) * 0.2, 2500)
    place(x, buzz * np.minimum(tt / 0.004, 1) * (np.exp(-tt * 2) if d > 0.5 else 1), at, 0.8)
    place(x, hp(n(0.01), 3000) * np.hanning(int(0.01 * SR)), at, 0.6)
out("neon_on.wav", room(x, 0.3, 0.15, 180), -19)

# ------------------------------------------------------------------ AMBIENTI (loop 20 s): giardino di sera (vento tra le foglie), stanza, laboratorio
t = t_axis(20.0)
leaves = bp(n(20.0), 500, 5000) * (0.35 + 0.65 * (0.5 + 0.5 * np.sin(2 * np.pi * t / 7 + np.sin(2 * np.pi * t / 3)))) * 0.4
wind = lp(n(20.0), 350) * (0.6 + 0.4 * np.sin(2 * np.pi * t / 11)) * 0.8
amb = stereo(leaves + wind, 0, 17)
k = int(1.0 * SR)
amb[:k] *= np.linspace(0, 1, k)[:, None]
amb[-k:] *= np.linspace(1, 0, k)[:, None]
out("garden_loop.wav", amb, -30)
hum = sum(np.sin(2 * np.pi * f * t) * a for f, a in [(50, 1.0), (100, 0.35), (150, 0.15)]) * 0.08
air = lp(hp(n(20.0), 60), 1000) * 0.4
rm = stereo(hum + air, 0, 15)
rm[:k] *= np.linspace(0, 1, k)[:, None]
rm[-k:] *= np.linspace(1, 0, k)[:, None]
out("room_loop.wav", rm, -32)
print("ok")


# ================================================================== MEDIOEVO (The Pig on Trial)
# Tribunale di pietra, piazza del paese, chiesa; maiale, ratti, gatto, insetti.
# Seme proprio: gli effetti sopra restano identici. Voci (folla, maiale, gatto) = impulsi glottali con jitter/shimmer
# filtrati da formanti; impatti = rumore + risonanze modali smorzate; loop = eventi sparsi nel periodo con le code che
# rientrano dall'inizio (loopify) + letti di rumore periodici (elaborazione circolare, nessuna giuntura).
# Niente toni puri: il metallo (sbarre) è un "clank" grave e smorzato, gli squittii durano al massimo 120 ms.
from scipy.signal import iirnotch, lfilter  # noqa: E402

from dsp import reverb, saw  # noqa: E402

rng = np.random.default_rng(1386)
print("SFX medioevo (The Pig on Trial)")


def trim(x, sec, fo=0.06):
    """Taglia alla durata voluta con una breve dissolvenza finale (code di riverbero)."""
    k = int(sec * SR)
    if len(x) < k:
        x = np.concatenate([x, np.zeros((k - len(x),) + x.shape[1:])], axis=0)
    y = x[:k].copy()
    f = int(fo * SR)
    e = np.linspace(1, 0, f) ** 2
    y[-f:] *= e[:, None] if y.ndim == 2 else e
    return y


def tile_proc(x, fn):
    """Elaborazione circolare per i loop: fn su tre copie, si tiene quella centrale (inizio e fine combaciano)."""
    k = len(x)
    return fn(np.concatenate([x, x, x], axis=0))[k:2 * k]


def ctrl(sec, fc, rate=400, length=None):
    """Modulazione casuale morbida e periodica sulla durata sec (media 0, deviazione 1)."""
    length = int(sec * SR) if length is None else length
    m = max(8, int(sec * rate))
    spec = np.fft.rfft(rng.standard_normal(m))
    spec *= 1 / (1 + (np.fft.rfftfreq(m, 1 / rate) / fc) ** 2)
    spec[0] = 0
    w = np.fft.irfft(spec, m)
    w /= w.std() + 1e-12
    return np.interp(np.arange(length) * m / length, np.arange(m + 1), np.append(w, w[0]))


def loop(x, sec):
    """loopify anche quando le code superano due periodi (prima si ripiega l'eccesso)."""
    k = int(sec * SR)
    if len(x) > 2 * k:
        y = x[:2 * k].copy()
        for m in range(2 * k, len(x), k):
            seg = x[m:m + k]
            y[k:k + len(seg)] += seg
        x = y
    return loopify(x, sec)


def pnoise(sec, fn):
    """Rumore colorato periodico (per i letti dei loop)."""
    return tile_proc(rng.standard_normal(int(sec * SR)), fn)


def res2(x, f, bw):
    """Risonanza a 2 poli (formante): fianchi morbidi come in una voce vera."""
    sos = butter(1, [max(25, f - bw / 2), min(SR / 2 - 200, f + bw / 2)], "band", fs=SR, output="sos")
    return sosfilt(sos, x)


def formants(x, fs, bws, gains):
    return sum(res2(x, f, b) * g for f, b, g in zip(fs, bws, gains))


def formants_tv(x, tracks, block=256):
    """Formanti che si muovono nel tempo (vocali che cambiano). tracks = [(frequenza(t) o costante, banda, guadagno)]."""
    y = np.zeros(len(x))
    for ft, bw, g in tracks:
        ft = np.broadcast_to(np.asarray(ft, float), (len(x),))
        zi = np.zeros((1, 2))
        for i in range(0, len(x), block):
            fc = ft[i]
            sos = butter(1, [max(25, fc - bw / 2), min(SR / 2 - 200, fc + bw / 2)], "band", fs=SR, output="sos")
            seg, zi = sosfilt(sos, x[i:i + block], zi=zi)
            y[i:i + block] += seg * g
    return y


def curve(tt, pts):
    """Curva a punti (tempo, valore) interpolata."""
    a, b = zip(*pts)
    return np.interp(tt, a, b)


def glottal(f0, jit=0.01, shim=0.08, oq=0.6, sub=0.0, breath=0.05):
    """Sorgente vocale: impulsi glottali (Rosenberg, derivata) con jitter, shimmer, subarmonica (voce ruvida) e soffio."""
    sec = len(f0) / SR
    f = f0 * (1 + jit * ctrl(sec, 70, 1200, len(f0)))
    ph = np.cumsum(f) / SR + rng.random()
    p = ph % 1
    cyc = np.floor(ph).astype(int)
    cyc -= cyc.min()
    tp, tn = oq * 0.66, oq * 0.34
    g = np.where(p < tp, 0.5 * (1 - np.cos(np.pi * p / tp)), np.where(p < tp + tn, np.cos(np.pi * (p - tp) / (2 * tn)), 0.0))
    amp = (1 + shim * rng.standard_normal(cyc.max() + 2))[cyc] * (1 + sub * np.where(cyc % 2, 1.0, -1.0))
    src = np.diff(g, prepend=g[0]) * SR / np.maximum(f, 1) * amp
    asp = hp(rng.standard_normal(len(f)), 900) * (0.3 + g) * breath * 4
    return src + asp


def pl(buf, x, at, g=1.0, pan=0.0, width=0.0):
    """Mette un suono mono (o stereo) in un buffer stereo, con pan."""
    place(buf, stereo(x, pan, width) if x.ndim == 1 else x, at, g)


# ------------------------------------------------------------------ MARTELLETTO DEL GIUDICE: legno duro sul blocco, sala di pietra
def gavel(force=1.0, sec=0.4):
    tt = t_axis(sec)
    x = np.zeros(len(tt))
    place(x, hp(n(0.005), 1800) * env_exp(0.005, 1100), 0.0, 1.1)                          # schiocco del legno duro
    place(x, modal([rng.uniform(1750, 1950), rng.uniform(2550, 2850), rng.uniform(3400, 3800)], [300, 380, 480], [0.45, 0.3, 0.18], 0.04), 0.0)
    place(x, modal([rng.uniform(540, 600), rng.uniform(930, 1030), rng.uniform(1380, 1520)], [55, 80, 115], [1.0, 0.55, 0.3], sec), 0.0)
    body = sine(108 * (1 + 0.45 * np.exp(-tt * 70)), tt) * np.exp(-tt * 20)                 # cassa del banco
    air = lp(n(sec), 450) * env_exp(sec, 45)
    return lp(x * (0.6 + 0.4 * force) + (body * 1.3 + air * 0.7) * force, 10000)


out("gavel_slam.wav", trim(room(gavel(1.0), 0.45, 0.38, 1386, damp=4200), 1.2, 0.3), -15)
out("gavel_tap.wav", trim(room(gavel(0.4, 0.3), 0.3, 0.2, 1387, damp=4800), 0.5, 0.15), -18)

# ------------------------------------------------------------------ SIGILLO DI CERALACCA premuto sulla pergamena: tonfo sordo + "squish"
sec = 0.6
tt = t_axis(sec)
x = np.zeros(len(tt))
place(x, lp(n(sec), 420) * env_exp(sec, 38), 0.0, 1.0)
place(x, sine(82 * (1 + 0.4 * np.exp(-tt * 50)), tt) * np.exp(-tt * 26), 0.0, 0.9)
place(x, modal([190, 345, 530], [45, 60, 85], [0.55, 0.32, 0.18], sec), 0.0, 0.8)
place(x, bp(n(0.012), 700, 2800) * env_exp(0.012, 450), 0.0, 0.5)                          # bordo del sigillo che tocca
ts = t_axis(0.2)
squish = sweep_lp(n(0.2), 1700, 300, 0.6) * np.minimum(ts / 0.02, 1) * np.exp(-ts * 14) * (1 + 0.5 * ctrl(0.2, 40))
place(x, squish, 0.025, 0.55)
for _ in range(6):                                                                             # bollicine di cera
    k = int(rng.uniform(0.003, 0.007) * SR)
    place(x, bp(rng.standard_normal(k + 64), 300, 1500)[:k] * np.hanning(k), rng.uniform(0.04, 0.17), rng.uniform(0.15, 0.4))
for _ in range(8):                                                                             # pergamena che si stropiccia sotto
    k = int(rng.uniform(0.0006, 0.002) * SR)
    place(x, hp(rng.standard_normal(k + 64), 3000)[:k] * np.hanning(k), rng.uniform(0.01, 0.12), rng.uniform(0.05, 0.15))
out("seal_stamp.wav", trim(room(x, 0.25, 0.15, 1388), 0.6, 0.12), -18)

# ------------------------------------------------------------------ SBARRE DELLA CELLA: porta di ferro che scorre sulla guida + "clank" grave e smorzato a 0.55 s
x = np.zeros(int(1.0 * SR))
d = 0.55
tt = t_axis(d)
rate = 60 + 22 * np.sin(np.pi * tt / d) + 12 * ctrl(d, 25)
ph = np.cumsum(rate) / SR
pulses = (np.diff(np.floor(ph), prepend=0) > 0) * rng.uniform(0.3, 1.0, len(tt))              # attrito a scatti (stick-slip)
scrape = reson(pulses, 230, 4) * 6 + reson(pulses, 470, 6) * 5 + reson(pulses, 820, 7) * 3 + reson(pulses, 1250, 8) * 1.5
grit = bp(n(d), 700, 3800) * (0.5 + 0.5 * np.abs(ctrl(d, 35))) * 0.22
rumble = lp(n(d), 180) * (1 + 0.4 * ctrl(d, 12)) * 0.6                                         # ruote sulla guida
env = np.minimum(tt / 0.04, 1) * (0.75 + 0.25 * tt / d)
env[-int(0.006 * SR):] *= np.linspace(1, 0.2, int(0.006 * SR))
place(x, (scrape + grit + rumble) * env, 0.0, 2.0)


def clank(g=1.0, sc=1.0):
    imp_len = 0.5
    ti = t_axis(imp_len)
    c = modal([f * sc for f in (138, 232, 327, 468, 690, 935, 1270)], [20, 26, 33, 42, 58, 80, 120], [1.0, 0.8, 0.6, 0.45, 0.3, 0.2, 0.12], imp_len, 0.04)
    c += bp(n(imp_len), 500, 4000) * env_exp(imp_len, 130) * 0.6                               # urto
    c += lp(n(imp_len), 260) * env_exp(imp_len, 28) * 0.9                                      # massa della porta
    c += sine(62 * (1 + 0.5 * np.exp(-ti * 60)), ti) * np.exp(-ti * 14) * 0.8
    return lp(c, 5000) * g


place(x, clank(1.0), 0.55)
for at, g, sc in ((0.585, 0.32, 1.12), (0.617, 0.18, 0.93), (0.662, 0.09, 1.2)):              # sbarre che sbatacchiano nel telaio
    place(x, clank(g, sc), at)
out("bars_shut.wav", trim(room(x, 0.5, 0.3, 1389, damp=3500), 1.0, 0.18), -16)

# ------------------------------------------------------------------ PERGAMENA CHE SI SROTOLA: fruscio + svolazzo + leggero schiaffo finale
sec = 0.8
tt = t_axis(sec)
env = np.clip(tt / 0.07, 0, 1) * np.clip((0.68 - tt) / 0.06, 0, 1)
fl_ph = np.cumsum(6 + 12 * (tt / sec) ** 1.5) / SR
flutter = bp(n(sec), 400, 6000) * (0.3 + 0.7 * np.abs(np.sin(2 * np.pi * fl_ph + 0.6 * ctrl(sec, 6)))) * env
crinkle = np.zeros(len(tt))
tg = 0.0
while tg < 0.68:
    k = int(rng.uniform(0.0005, 0.003) * SR)
    place(crinkle, hp(rng.standard_normal(k + 64), 2500)[:k] * np.hanning(k), tg, rng.uniform(0.2, 1.0) * env[int(tg * SR)])
    tg += rng.exponential(1 / 160)
whoosh = sweep_lp(n(sec), 500, 3200, 0.8) * env * 0.35
x = np.stack([flutter * curve(tt, [(0, 1.2), (0.7, 0.5)]) + crinkle * 0.8, flutter * curve(tt, [(0, 0.5), (0.7, 1.2)]) + crinkle * 0.8], axis=1) + stereo(whoosh, 0, 8)
ts = t_axis(0.12)
slap = lp(n(0.12), 2600) * np.exp(-ts * 85) + modal([175, 410], [60, 95], [0.5, 0.25], 0.12)
pl(x, slap, 0.665, 0.9, 0.3)
out("scroll_unroll.wav", trim(room(x, 0.3, 0.15, 1390), 0.8, 0.06), -19)

# ------------------------------------------------------------------ VOCI DI FOLLA (sillabe con formanti: nessuna parola riconoscibile)
VOWELS = [(730, 1090, 2440), (530, 1840, 2480), (300, 2200, 2900), (570, 840, 2410), (440, 1020, 2240),
          (660, 1720, 2410), (520, 1190, 2390), (490, 1350, 2500), (360, 900, 2300)]


def syllable(f0a, f0b, d, v1, v2, sc, loud=1.0):
    ts = t_axis(d)
    src = glottal(np.linspace(f0a, f0b, len(ts)), 0.02, 0.1, rng.uniform(0.5, 0.7), 0.0, rng.uniform(0.04, 0.12))
    bw = (90, 130, 200)
    a = formants(src, [f * sc for f in v1], bw, (1.0, 0.75, 0.4))
    b = formants(src, [f * sc for f in v2], bw, (1.0, 0.75, 0.4))
    w = np.clip(np.linspace(-0.3, 1.3, len(ts)), 0, 1)
    env = np.minimum(ts / 0.022, 1) * np.clip((d - ts) / 0.045, 0, 1)
    return (a * (1 - w) + b * w) * env * loud


def consonant(sc):
    if rng.random() < 0.5:                                                                     # fricativa (s, sh, f)
        d = rng.uniform(0.04, 0.09)
        lo = rng.choice([1800, 2600, 3800]) * sc
        return bp(n(d), lo, min(lo * 2.2, 9000)) * np.sin(np.pi * t_axis(d) / d) * rng.uniform(0.08, 0.2)
    d = 0.015                                                                                  # occlusiva (t, k, p)
    return bp(n(d), 900, 4500) * env_exp(d, 300) * rng.uniform(0.1, 0.3)


def talker(span, fem):
    """Una persona che chiacchiera: frasi di 3–12 sillabe con intonazione che scende, pause, consonanti."""
    buf = np.zeros(int((span + 1.5) * SR))
    base = rng.uniform(180, 245) if fem else rng.uniform(88, 135)
    sc = rng.uniform(1.1, 1.2) if fem else rng.uniform(0.94, 1.04)
    t = rng.uniform(0, 1.2)
    while t < span:
        nsyl = int(rng.integers(3, 13))
        top = base * rng.uniform(1.05, 1.3)
        for s in range(nsyl):
            d = rng.uniform(0.1, 0.26)
            pos = s / max(nsyl - 1, 1)
            f0 = top * (1 - 0.25 * pos) * rng.uniform(0.93, 1.08)
            if rng.random() < 0.55:
                c = consonant(sc)
                place(buf, c, t)
                t += len(c) / SR * 0.7
            v1, v2 = VOWELS[rng.integers(len(VOWELS))], VOWELS[rng.integers(len(VOWELS))]
            place(buf, syllable(f0, f0 * rng.uniform(0.9, 1.05), d, v1, v2, sc, rng.uniform(0.5, 1.0) * (1.2 if s == 0 else 1)), t)
            t += d + rng.uniform(0.0, 0.05)
        t += rng.uniform(0.3, 2.2)
    return buf


def crowd(sec, voices, near=1.0, far=4.0, seed=0):
    """Folla: tante persone a distanze e posizioni diverse; ritorna un buffer stereo lungo 2*sec da passare a loopify."""
    buf = np.zeros((int(2 * sec * SR), 2))
    for v in range(voices):
        dist = rng.uniform(near, far)
        tr = talker(sec - 1.6, rng.random() < 0.45)
        tr = lp(tr, 5200 / dist ** 0.55) / dist
        pl(buf, tr, rng.uniform(0, sec), 1.0, rng.uniform(-0.9, 0.9), rng.uniform(0, 4))
    return buf


# ------------------------------------------------------------------ FOLLA IN PIAZZA (loop 20 s): brusio di voci lontane + calpestio
L = 20.0
x = crowd(L, 40, 1.0, 4.0)
shuffle = np.zeros((len(x), 2))                                                                 # piedi che si muovono, vestiti
tg = 0.0
while tg < L:
    k = int(rng.uniform(0.01, 0.05) * SR)
    pl(shuffle, bp(rng.standard_normal(k + 64), 400, 2500)[:k] * np.hanning(k), tg, rng.uniform(0.02, 0.08), rng.uniform(-0.9, 0.9))
    tg += rng.exponential(1 / 25)
x = loop(room(x + shuffle, 0.5, 0.22, 1391, damp=3500), L)
bed = np.stack([pnoise(L, lambda z: bp(z, 150, 1200)) for _ in range(2)], axis=1)                # brusio indistinto di fondo
x = x + bed * (np.sqrt(np.mean(x ** 2)) * 0.25)
out("crowd_murmur_loop.wav", x, -24)

# ------------------------------------------------------------------ FOLLA: "ooooh" (coro di tante voci, vocale u → o → u, sale e scende)
sec = 1.6
tt = t_axis(sec)
x = np.zeros((len(tt) + int(0.1 * SR), 2))
for grp in range(7):
    fem = grp >= 5
    sc = rng.uniform(1.1, 1.18) if fem else rng.uniform(0.95, 1.05)
    gs = np.zeros(len(tt))
    for v in range(6):
        base = rng.uniform(185, 240) if fem else rng.uniform(95, 150)
        on = rng.uniform(0.0, 0.13)
        pk = rng.uniform(0.4, 0.55)
        f0 = base * (0.9 + 0.22 * np.exp(-((tt - pk) / 0.3) ** 2) - 0.07 * tt / sec) * (1 + 0.012 * np.sin(2 * np.pi * rng.uniform(4.5, 6) * tt))
        e = np.clip((tt - on) / rng.uniform(0.25, 0.4), 0, 1) ** 1.5 * np.exp(-np.maximum(tt - pk - 0.08, 0) * rng.uniform(1.8, 2.6))
        gs += glottal(f0, 0.015, 0.08, rng.uniform(0.55, 0.7), 0.0, rng.uniform(0.06, 0.15)) * e * rng.uniform(0.6, 1.0)
    F1 = curve(tt, [(0, 330), (0.45, 480), (1.0, 440), (1.6, 360)]) * sc
    F2 = curve(tt, [(0, 790), (0.45, 900), (1.6, 820)]) * sc
    y = formants_tv(gs, [(F1, 110, 1.0), (F2, 150, 0.6), (2450 * sc, 250, 0.18)])
    pl(x, lp(y, 4000), rng.uniform(0, 0.02), 1.0, rng.uniform(-0.8, 0.8), rng.uniform(0, 6))
out("crowd_ooh.wav", trim(room(x, 0.5, 0.25, 1392, damp=3500), 1.6, 0.25), -18)


# ------------------------------------------------------------------ MAIALE: grugniti "oink" (impulsi glottali ronzanti, formanti nasali, altezza che scende)
def oink(sec, f0_pts, f2_pts, sub, fry):
    ts = t_axis(sec)
    f0 = curve(ts, f0_pts)
    src = glottal(f0, 0.05, 0.25, 0.38, sub, 0.12)
    skip = np.repeat(rng.random(int(sec * 200) + 2) > fry, int(SR / 200) + 1)[: len(ts)]     # impulsi saltati (raschio)
    src = src * (0.55 + 0.45 * skip)
    v = formants_tv(src, [(curve(ts, [(0, 380), (sec * 0.4, 460), (sec, 300)]), 150, 1.0), (curve(ts, f2_pts), 260, 0.75), (2300, 420, 0.25)])
    v += res2(src, 255, 90) * 0.7                                                              # risonanza nasale
    b, a = iirnotch(780, 2.2, SR)                                                              # anti-formante nasale
    v = lfilter(b, a, v)
    snort = bp(n(sec), 350, 2600) * np.exp(-ts * 28) * (0.4 + np.abs(src) / (np.abs(src).max() + 1e-9)) * 0.35
    env = np.minimum(ts / 0.008, 1) * (0.85 + 0.15 * np.sin(np.pi * np.clip(ts / (sec * 0.6), 0, 1))) * np.clip((sec - 0.012 - ts) / 0.07, 0, 1) ** 1.5
    return lp((v + snort * np.std(v) * 3) * env, 5000)


out("pig_oink_1.wav", trim(room(oink(0.32, [(0, 158), (0.05, 172), (0.2, 140), (0.32, 108)], [(0, 900), (0.1, 1350), (0.22, 1150), (0.32, 950)], 0.25, 0.12), 0.22, 0.12, 1393), 0.38, 0.05), -18)
out("pig_oink_2.wav", trim(room(oink(0.36, [(0, 140), (0.06, 150), (0.24, 122), (0.36, 92)], [(0, 820), (0.12, 1200), (0.28, 1050), (0.36, 880)], 0.4, 0.2), 0.22, 0.12, 1394), 0.4, 0.05), -18)

# ------------------------------------------------------------------ MAIALE: strillo di sorpresa (ruvido, rumoroso, registro medio)
sec = 0.45
tt = t_axis(sec)
f0 = curve(tt, [(0, 500), (0.06, 840), (0.24, 880), (0.36, 740), (0.45, 580)]) * (1 + 0.055 * np.sin(2 * np.pi * 11 * tt) + 0.03 * ctrl(sec, 25))
src = glottal(f0, 0.06, 0.3, 0.5, 0.35, 0.7)
v = formants_tv(src, [(curve(tt, [(0, 950), (0.1, 1250), (0.45, 1050)]), 450, 1.0), (2050, 600, 0.55), (3000, 800, 0.2)])
v += bp(n(sec), 800, 3200) * np.std(v) * 0.8                                                  # soffio rauco
env = np.minimum(tt / 0.015, 1) * np.clip((sec - tt) / 0.12, 0, 1) ** 1.2 * (1 + 0.15 * ctrl(sec, 30))
out("pig_squeal.wav", trim(room(lp(v * env, 4500), 0.22, 0.12, 1395), 0.5, 0.05), -18)


# ------------------------------------------------------------------ RATTI: squittii minuscoli (chirp FM rumorosi, massimo 120 ms)
def squeak(sec, pts, rough, file_sec):
    ts = t_axis(sec)
    fc = curve(ts, pts) * (1 + 0.04 * ctrl(sec, 300, 3000))
    ph = 2 * np.pi * np.cumsum(fc) / SR
    tone = np.tanh(np.sin(ph) * 1.4)
    nb = lp(n(sec), 650) * np.sin(ph) * 3                                                      # banda di rumore attorno al chirp
    am = 1 + rough * np.sin(2 * np.pi * rng.uniform(150, 210) * ts) * (1 + 0.5 * ctrl(sec, 200, 3000))
    env = np.minimum(ts / 0.004, 1) * np.sin(np.pi * np.clip(ts / sec, 0, 1)) ** 0.5
    y = (tone * 0.45 + nb * 0.55) * am * env
    return trim(room(y, 0.03, 0.12, int(rng.integers(1_000_000)), damp=8000), file_sec, 0.012)


out("rat_squeak_1.wav", squeak(0.075, [(0, 2700), (0.03, 3900), (0.075, 3100)], 0.5, 0.1), -20)
s2 = np.zeros(int(0.12 * SR))
place(s2, squeak(0.045, [(0, 3000), (0.02, 4100), (0.045, 3500)], 0.55, 0.05)[:, 0], 0.0)
place(s2, squeak(0.05, [(0, 3600), (0.015, 3300), (0.05, 2600)], 0.6, 0.065)[:, 0], 0.052, 0.8)
out("rat_squeak_2.wav", s2, -20)
out("rat_squeak_3.wav", squeak(0.055, [(0, 4000), (0.055, 2900)], 0.65, 0.075), -20)

# ------------------------------------------------------------------ RATTI CHE CORRONO sul pavimento di legno (zampette, unghie)
sec = 1.2
x = np.zeros((int((sec + 0.1) * SR), 2))
for r in range(3):
    start = rng.uniform(0.0, 0.2)
    dur = rng.uniform(0.75, 0.95)
    p0, p1 = rng.uniform(-0.9, -0.2), rng.uniform(0.2, 0.9)
    if r == 1:
        p0, p1 = p1, p0
    stride = rng.uniform(0.072, 0.09)
    t = start
    while t < start + dur:
        q = (t - start) / dur
        amp = np.sin(np.pi * q) ** 0.7 * rng.uniform(0.6, 1.0)
        for off in (0.0, 0.011, 0.029, 0.041):
            at = t + off + rng.uniform(-0.003, 0.003)
            k = int(rng.uniform(0.0003, 0.0009) * SR) + 4
            tk = np.zeros(int(0.035 * SR))
            place(tk, hp(rng.standard_normal(k + 64), rng.uniform(2500, 5000))[:k] * np.hanning(k), 0.0, 1.0)
            place(tk, modal([rng.uniform(1700, 2600), rng.uniform(3000, 4300)], [550, 750], [0.35, 0.2], 0.012), 0.0)
            place(tk, modal([rng.uniform(380, 650)], [170], [0.3], 0.035), 0.0)
            pl(x, tk, at, amp * rng.uniform(0.4, 1.0), p0 + (p1 - p0) * q)
        t += stride * rng.uniform(0.9, 1.1)
tt = np.arange(len(x)) / SR
fur = bp(rng.standard_normal(len(x)), 2000, 6000) * np.sin(np.pi * np.clip(tt / sec, 0, 1)) * 0.02
x = x + stereo(fur, 0, 6)
out("rats_scurry.wav", trim(room(x, 0.25, 0.15, 1396, damp=6000), 1.2, 0.08), -24)

# ------------------------------------------------------------------ GATTO: soffio con breve ringhio iniziale (rumore sagomato)
sec = 0.8
tt = t_axis(sec)
gf0 = curve(tt, [(0, 72), (0.12, 92), (0.8, 80)])
growl = formants(glottal(gf0, 0.08, 0.3, 0.45, 0.4, 0.3), [420, 1100, 2100], [180, 300, 450], [1.0, 0.5, 0.15])
growl *= np.minimum(tt / 0.01, 1) * np.clip((0.15 - tt) / 0.05, 0, 1)
nz = n(sec)
hiss = bp(nz, 2000, 4600) + bp(nz, 5000, 8500) * 0.65 + hp(nz, 1200) * 0.25
henv = np.clip((tt - 0.05) / 0.025, 0, 1) * (0.55 + 0.45 * np.exp(-np.maximum(tt - 0.075, 0) * 18)) * np.exp(-np.maximum(tt - 0.1, 0) * 1.4)
henv *= 1 + 0.2 * ctrl(sec, 14)
x = growl / (np.abs(growl).max() + 1e-9) * 0.6 + hiss / (np.std(hiss) + 1e-9) * 0.16 * henv
for _ in range(4):                                                                             # sputi
    k = int(rng.uniform(0.001, 0.003) * SR)
    place(x, hp(rng.standard_normal(k + 64), 2000)[:k] * np.hanning(k), rng.uniform(0.06, 0.1), rng.uniform(0.2, 0.5))
x[-int(0.12 * SR):] *= np.linspace(1, 0, int(0.12 * SR))
out("cat_hiss.wav", trim(room(x, 0.22, 0.1, 1397), 0.85, 0.06), -18)

# ------------------------------------------------------------------ GATTO: miagolio basso e minaccioso "mrrraow" (formanti che si aprono, voce ruvida)
sec = 0.7
tt = t_axis(sec)
f0 = curve(tt, [(0, 185), (0.15, 225), (0.3, 350), (0.42, 380), (0.55, 325), (0.7, 265)]) * (1 + 0.025 * np.sin(2 * np.pi * 6.3 * tt))
src = glottal(f0, 0.03, 0.14, 0.55, curve(tt, [(0, 0.15), (0.3, 0.05), (0.7, 0.25)]), 0.22)
v = formants_tv(src, [(curve(tt, [(0, 320), (0.15, 380), (0.3, 820), (0.45, 780), (0.6, 560), (0.7, 480)]), 130, 1.0),
                      (curve(tt, [(0, 1100), (0.15, 1200), (0.3, 1700), (0.45, 1500), (0.6, 1000), (0.7, 900)]), 180, 0.7),
                      (2900, 300, 0.18)])
trill = np.where(tt < 0.17, 0.5 + 0.5 * np.sin(2 * np.pi * 26 * tt), 1.0)                     # la "r" arrotolata
mouth = curve(tt, [(0, 0.35), (0.16, 0.45), (0.3, 1.0), (0.5, 0.9), (0.7, 0.4)])
env = np.minimum(tt / 0.02, 1) * trill * mouth * np.clip((sec - tt) / 0.1, 0, 1)
out("cat_meow.wav", trim(room(lp(v * env, 5500), 0.25, 0.12, 1398), 0.75, 0.06), -18)

# ------------------------------------------------------------------ SCIAME DI INSETTI (loop 6 s): tante ali ronzanti che passano, banda 150–1200 Hz
L = 6.0
x = np.zeros((int(2 * L * SR), 2))
for i in range(30):
    d = rng.uniform(1.5, 4.0)
    ts = t_axis(d)
    q = ts / d
    f = rng.choice([rng.uniform(170, 240), rng.uniform(220, 270), rng.uniform(330, 440)])
    f = f * (1 + 0.035 * ctrl(d, 2.5) + 0.04 * (0.5 - q)) * (1 + 0.006 * ctrl(d, 40))     # deriva + doppler del passaggio
    pulse = rng.uniform(0.15, 0.35)
    ph = np.cumsum(f) / SR + rng.random()
    src = np.where(ph % 1 < pulse, 1.0, -pulse / (1 - pulse)) * 0.5 + saw(f, ts, rng.random()) * 0.5
    am = 1 + 0.25 * ctrl(d, 30) + 0.1 * np.sin(2 * np.pi * rng.uniform(5, 9) * ts)
    y = bp(src * am, 150, 1200, 4) * np.sin(np.pi * q) ** 1.2 * rng.uniform(0.3, 1.0)
    p0 = rng.uniform(-1, 1)
    pan_c = np.clip(p0 + rng.uniform(-0.8, 0.8) * q, -1, 1)
    st = np.stack([y * np.sqrt((1 - pan_c) / 2), y * np.sqrt((1 + pan_c) / 2)], axis=1) * 1.414
    place(x, st, rng.uniform(0, L))
for i in range(6):                                                                             # sciame lontano, denso
    d = rng.uniform(4.0, 5.5)
    ts = t_axis(d)
    y = sum(saw(rng.uniform(180, 300) * (1 + 0.02 * ctrl(d, 3)), ts, rng.random()) for _ in range(5))
    y = bp(y, 160, 1000, 4) * np.sin(np.pi * ts / d) * 0.12
    pl(x, y, rng.uniform(0, L), 1.0, rng.uniform(-0.7, 0.7), rng.uniform(2, 9))
x = loop(room(x, 0.3, 0.12, 1399, damp=4000), L)
out("bug_buzz_loop.wav", x, -24)


# ------------------------------------------------------------------ SCOPA DI SAGGINA sul pavimento di pietra
def broom(sec, pan0, pan1, center, seed):
    ts = t_axis(sec)
    e = np.clip(ts / 0.1, 0, 1) ** 1.3 * np.exp(-np.maximum(ts - 0.17, 0) * 9)
    e *= 1 + 0.25 * ctrl(sec, 25)
    swish = sweep_lp(bp(n(sec), center * 0.4, center * 2.2), center * 0.6, center * 2.5, 0.8) * e
    grit = np.zeros(len(ts))
    tg = 0.0
    while tg < sec - 0.01:                                                                    # setole che scattano
        k = int(rng.uniform(0.0001, 0.0004) * SR) + 3
        place(grit, hp(rng.standard_normal(k + 32), 2500)[:k] * np.hanning(k), tg, rng.uniform(0.2, 1.0) * e[int(tg * SR)])
        tg += rng.exponential(1 / 2600)
    sand = bp(n(sec), 350, 1600) * e * (0.5 + 0.5 * np.abs(ctrl(sec, 60))) * 0.3                # polvere e granelli
    y = swish * 0.8 + grit * 1.6 + sand
    pan_c = curve(ts, [(0, pan0), (sec, pan1)])
    st = np.stack([y * np.sqrt((1 - pan_c) / 2), y * np.sqrt((1 + pan_c) / 2)], axis=1) * 1.414
    return trim(room(st, 0.35, 0.15, seed, damp=6000), sec, 0.05)


out("broom_sweep_1.wav", broom(0.5, -0.5, 0.4, 2400, 1400), -20)
out("broom_sweep_2.wav", broom(0.5, 0.45, -0.35, 2000, 1401), -20)

# ------------------------------------------------------------------ PORTONI DELLA CHIESA che si chiudono: cigolio + soffio d'aria → boato a 0.25 s, coda di pietra
x = np.zeros(int(1.9 * SR))
d = 0.25
tt = t_axis(d)
rate = 22 + 40 * (tt / d) ** 1.5 + 6 * ctrl(d, 30)
pulses = (np.diff(np.floor(np.cumsum(rate) / SR), prepend=0) > 0) * rng.uniform(0.4, 1.0, len(tt))
creak = reson(pulses, 260, 5) * 5 + reson(pulses, 540, 7) * 4 + reson(pulses, 980, 9) * 1.5
creak *= np.clip(tt / 0.05, 0, 1)
rush = sweep_lp(n(d), 180, 1100, 1.6) * (tt / d) ** 2                                          # aria spinta dalle ante
place(x, creak * 1.0 + rush * 1.6, 0.0)
ti = t_axis(1.2)
boom = sine(46 * (1 + 0.55 * np.exp(-ti * 30)), ti) * np.exp(-ti * 4.5) * 1.6
boom += modal([74, 112, 163, 236, 325], [9, 12, 16, 21, 28], [0.9, 0.8, 0.6, 0.45, 0.3], 1.2, 0.03)
boom += lp(n(1.2), 320) * env_exp(1.2, 14) * 1.0
place(x, boom, 0.25)
place(x, hp(n(0.01), 1200) * env_exp(0.01, 700), 0.25, 0.75)                                 # crepa del legno
place(x, modal([660, 1080, 1650], [70, 95, 140], [0.5, 0.35, 0.2], 0.2), 0.25, 0.8)
place(x, modal([95, 210, 430], [22, 35, 55], [0.6, 0.4, 0.25], 0.4) + lp(n(0.4), 600) * env_exp(0.4, 40) * 0.5, 0.36, 0.3)  # anta che rimbalza
x = lp(x, 7000)
big = reverb(x, 2.4, 0.55, 1402, damp=2600)
out("door_slam.wav", trim(room(big, 0.6, 0.25, 1403, damp=3000), 2.2, 0.45), -14)


# ------------------------------------------------------------------ STOFFA: giacca lanciata che sventola e atterra (atterraggio a 0.05 s)
def fwump(sec, imp, cut, seed):
    ts = t_axis(sec)
    a = np.clip(ts / imp, 0, 1) ** 2 * np.exp(-np.maximum(ts - imp, 0) * 22)
    flap = bp(n(sec), 250, cut) * (0.45 + 0.55 * np.abs(np.sin(2 * np.pi * np.cumsum(28 + 10 * ctrl(sec, 10)) / SR))) * a * 0.6
    ta = t_axis(sec - imp)
    land = lp(n(sec - imp), 850) * np.minimum(ta / 0.004, 1) * np.exp(-ta * 30) * 1.2
    land += sine(96 * (1 + 0.3 * np.exp(-ta * 60)), ta) * np.exp(-ta * 36) * 0.55
    land += bp(n(sec - imp), 1200, 5000) * np.exp(-ta * 13) * (0.4 + 0.6 * np.abs(ctrl(sec - imp, 40))) * 0.12  # si assesta
    x = flap.copy()
    place(x, land, imp)
    return trim(room(stereo(x, 0, 5), 0.25, 0.12, seed), sec, 0.06)


out("cloth_fwump_1.wav", fwump(0.4, 0.05, 3500, 1404), -21)
out("cloth_fwump_2.wav", fwump(0.4, 0.05, 2800, 1405), -21)

# ------------------------------------------------------------------ CAPPELLO CHE ATTERRA SULLA TESTA: "tok/pop" comico di legno morbido
sec = 0.3
tt = t_axis(sec)
x = sine(250 * (1 + 0.9 * np.exp(-tt * 55)), tt) * np.exp(-tt * 30)
x += modal([rng.uniform(780, 820), 1460, 2060], [75, 115, 170], [0.45, 0.22, 0.1], sec)
x += lp(n(sec), 700) * env_exp(sec, 60) * 0.5
x += hp(n(sec), 2000) * env_exp(sec, 1200) * 0.25
out("hat_pop.wav", trim(room(x, 0.22, 0.12, 1406), 0.3, 0.05), -18)


# ------------------------------------------------------------------ PUNTINE sulla mappa (pergamena su tavolo di legno)
def pin(scl, seed):
    sec = 0.25
    x = np.zeros(int(sec * SR))
    place(x, hp(n(0.003), 2500) * env_exp(0.003, 1500), 0.0, 0.8)
    place(x, bp(n(0.02), 2000, 7000) * env_exp(0.02, 180), 0.002, 0.35)                       # la carta si buca
    place(x, modal([330 * scl, 760 * scl, 1350 * scl], [55, 85, 130], [0.7, 0.4, 0.2], 0.22) * 0.8 + lp(n(0.22), 600) * env_exp(0.22, 70) * 0.4, 0.0)
    for _ in range(int(rng.integers(6, 11))):
        k = int(rng.uniform(0.0003, 0.0015) * SR) + 3
        place(x, hp(rng.standard_normal(k + 64), 3000)[:k] * np.hanning(k), rng.uniform(0.005, 0.07), rng.uniform(0.1, 0.4))
    return trim(room(x, 0.25, 0.15, seed), sec, 0.04)


for k, scl in enumerate((0.92, 1.0, 1.1)):
    out(f"pin_{k + 1}.wav", pin(scl, 1407 + k), -20)

# ------------------------------------------------------------------ PENNA D'OCA sulla pergamena (qualche tratto, attrito irregolare)
sec = 0.9
x = np.zeros(int(sec * SR))
for at, d, up in ((0.0, 0.18, 0), (0.24, 0.12, 1), (0.42, 0.22, 0), (0.7, 0.15, 1)):
    ts = t_axis(d)
    e = np.sin(np.pi * ts / d) ** 0.7 * (1 + 0.3 * ctrl(d, 20))
    fr = bp(n(d), 1800 + 600 * up, 6000) * e * 0.3                                            # attrito continuo
    tk = np.zeros(len(ts))
    tg = 0.0
    while tg < d - 0.002:                                                                     # micro-scatti irregolari della punta
        k = int(rng.uniform(0.0002, 0.0007) * SR) + 3
        place(tk, bp(rng.standard_normal(k + 64), 2000, 7000)[:k] * np.hanning(k), tg, rng.uniform(0.3, 1.0) * e[int(tg * SR)])
        tg += rng.exponential(1 / rng.uniform(600, 1100))
    place(x, fr + tk * 1.4 + lp(n(d), 700) * e * 0.06, at)
out("quill_scratch.wav", trim(room(x, 0.25, 0.12, 1410, damp=7000), 0.9, 0.05), -22)

# ------------------------------------------------------------------ RULLO DI TAMBURO (tamburello medievale a cornice / tabor con cordiera), si ferma secco a 1.6 s
sec = 1.6
x = np.zeros((int((sec + 0.3) * SR), 2))
MEMB = (1.0, 1.594, 2.136, 2.296, 2.653, 2.918, 3.156)
t = 0.0
k = 0
while t < sec - 0.012:
    p = t / sec
    v = (0.12 + 0.88 * p ** 1.6) * (1.0 if k % 2 == 0 else 0.86) * rng.uniform(0.9, 1.1)
    dur = 0.25
    ts = t_axis(dur)
    f1 = rng.uniform(172, 182) * (1 + 0.03 * v)
    s = modal([f1 * m for m in MEMB], [18, 24, 30, 32, 36, 40, 45], [1.0, 0.7, 0.5, 0.45, 0.35, 0.3, 0.25], dur, 0.02)
    s += bp(n(dur), 1000, 5000) * env_exp(dur, 32) * 0.55                                     # cordiera (budello) che vibra
    s += hp(n(dur), 2500) * env_exp(dur, 900) * 0.4                                            # bacchetta
    pl(x, s, max(0.0, t + rng.uniform(-0.004, 0.004)), v, -0.15 if k % 2 == 0 else 0.15)
    t += 1 / (13 + 5 * p)
    k += 1
x = room(x, 0.35, 0.18, 1411, damp=5000)
out("drum_roll.wav", trim(x, 1.6, 0.012), -17)

# ------------------------------------------------------------------ SFRIGOLIO "alla griglia" (gioco di parole su grilled): crepitio + soffio + sbuffo di vapore
sec = 1.1
tt = t_axis(sec)
x = np.zeros(len(tt))
tg = 0.0
while tg < sec - 0.01:
    k = int(rng.uniform(0.0002, 0.002) * SR) + 3
    g = min(rng.lognormal(-1.0, 0.6), 1.0) * (0.35 + 0.65 * np.exp(-tg * 3))
    place(x, hp(rng.standard_normal(k + 64), rng.uniform(1500, 4000))[:k] * np.hanning(k), tg, g)
    if rng.random() < 0.03:                                                                   # scoppiettio più grosso
        place(x, bp(n(0.008), 600, 3000) * env_exp(0.008, 400), tg, g * 1.2)
    tg += rng.exponential(1 / (300 + 2200 * np.exp(-tg * 3)))
hiss = (hp(n(sec), 3500) * 0.6 + bp(n(sec), 2000, 8000) * 0.4) * np.minimum(tt / 0.006, 1) * (0.25 + 0.75 * np.exp(-tt * 2.2)) * (1 + 0.3 * ctrl(sec, 20))
steam = sweep_lp(bp(n(sec), 400, 3000), 3000, 700, 0.7) * np.clip((tt - 0.03) / 0.15, 0, 1) * np.exp(-np.maximum(tt - 0.25, 0) * 4) * 0.5
x = x * 0.9 + hiss * 0.22 + steam * 0.3
out("sizzle.wav", trim(room(stereo(x, 0, 7), 0.2, 0.1, 1412), 1.1, 0.12), -21)

# ------------------------------------------------------------------ AMBIENTE: TRIBUNALE DI PIETRA (loop 20 s): tono della sala + torce che crepitano
L = 20.0
N = int(L * SR)
tt = t_axis(L)
bed = np.stack([pnoise(L, lambda z: lp(hp(z, 28), 220)) for _ in range(2)], axis=1) * 0.5
bed += np.stack([pnoise(L, lambda z: bp(z, 300, 1500)) for _ in range(2)], axis=1) * 0.04
fire = np.zeros((N, 2))
ev = np.zeros((2 * N, 2))
for side in (-0.65, 0.6):
    roar = pnoise(L, lambda z: bp(z, 70, 520)) * np.clip(1 + 0.45 * ctrl(L, 4), 0.15, None)       # fiamma che respira
    fire += stereo(roar * 0.3, side)
    tg = rng.uniform(0, 0.3)
    while tg < L:
        k = int(rng.uniform(0.001, 0.005) * SR)
        g = rng.lognormal(-1.2, 0.8)
        cr = bp(rng.standard_normal(k + 64), rng.uniform(1000, 2000), rng.uniform(4000, 7000))[:k] * np.exp(-np.linspace(0, 5, k))
        pl(ev, cr, tg, g, side + rng.uniform(-0.15, 0.15))
        if rng.random() < 0.06:                                                               # schiocco del legno nella torcia
            pl(ev, bp(n(0.03), 400, 2500) * env_exp(0.03, 250) + modal([rng.uniform(300, 500)], [120], [0.3], 0.03), tg, g * 2.0, side)
        tg += rng.exponential(0.11) if rng.random() < 0.8 else rng.exponential(0.6)
x = loop(ev, L) * 0.5 + fire
x = tile_proc(x, lambda z: room(z, 0.7, 0.32, 1413, damp=3500)) + bed
out("court_loop.wav", x, -28)

# ------------------------------------------------------------------ AMBIENTE: PAESE MEDIEVALE AL TRAMONTO (loop 20 s): vento, chiacchiere lontane, zoccoli, carretto
wind = np.stack([pnoise(L, lambda z: lp(hp(z, 40), 480)) for _ in range(2)], axis=1)
gust = np.clip(1 + 0.5 * ctrl(L, 0.18), 0.2, None)[:, None]
whist = np.stack([pnoise(L, lambda z: bp(z, 500, 1600)) for _ in range(2)], axis=1) * (0.3 * np.clip(ctrl(L, 0.25), 0, None))[:, None]
amb = (wind + whist * 0.5) * gust
far = crowd(L, 10, 3.5, 6.0)                                                                    # voci lontane, indistinte
far = lp(far, 1100)
ev = far * 0.6
hoof_t = 2.0                                                                                   # cavallo al passo, lontano (da sinistra a destra)
i = 0
while hoof_t < 7.0:
    q = (hoof_t - 2.0) / 5.0
    ts = t_axis(0.15)
    clop = modal([rng.uniform(380, 450), rng.uniform(900, 1050), rng.uniform(1500, 1700)], [60, 90, 140], [1.0, 0.5, 0.25], 0.15)
    clop += hp(n(0.15), 1500) * env_exp(0.15, 600) * 0.4 + lp(n(0.15), 300) * env_exp(0.15, 50) * 0.6
    pl(ev, lp(clop, 1800), hoof_t, 0.12 * np.sin(np.pi * q) ** 0.8 * (1.0 if i % 2 == 0 else 0.7), -0.7 + 1.3 * q)
    hoof_t += (0.2 if i % 2 == 0 else 0.32) * rng.uniform(0.95, 1.05)
    i += 1
ct = 11.0                                                                                      # carretto di legno (da destra a sinistra)
while ct < 16.0:
    q = (ct - 11.0) / 5.0
    d = rng.uniform(0.18, 0.3)
    tc = t_axis(d)
    rate = 30 + 25 * np.sin(np.pi * tc / d)
    pulses = (np.diff(np.floor(np.cumsum(rate) / SR), prepend=0) > 0) * rng.uniform(0.4, 1.0, len(tc))
    cr = (reson(pulses, 330, 6) * 4 + reson(pulses, 690, 8) * 2.5) * np.sin(np.pi * tc / d)
    pl(ev, lp(cr, 1500), ct, 0.05 * np.sin(np.pi * q), 0.6 - 1.2 * q)
    ct += rng.uniform(0.6, 0.8)
ts = t_axis(5.0)
rumble = lp(rng.standard_normal(len(ts)), 260) * np.sin(np.pi * ts / 5.0) ** 1.5 * 0.05
bumps = np.zeros(len(ts))
for _ in range(60):
    place(bumps, lp(n(0.03), 500) * env_exp(0.03, 120), rng.uniform(0, 4.95), rng.uniform(0.05, 0.2) * 0.25)
pl(ev, (rumble + bumps) * np.sin(np.pi * ts / 5.0), 11.0, 1.0, 0.0, 10)
x = loop(room(ev, 0.9, 0.35, 1414, damp=2500), L) + amb * 0.35
out("town_loop.wav", x, -28)

# ------------------------------------------------------------------ AMBIENTE: CHIESA DI PIETRA (loop 20 s): rombo grave, aria che si muove, spazio enorme
rum = np.stack([pnoise(L, lambda z: lp(hp(z, 22), 95)) for _ in range(2)], axis=1) * np.clip(1 + 0.25 * ctrl(L, 0.2), 0.3, None)[:, None]
air = np.stack([pnoise(L, lambda z: bp(z, 180, 900)) for _ in range(2)], axis=1) * np.clip(0.6 + 0.4 * ctrl(L, 0.15), 0.1, None)[:, None]
ev = np.zeros((N, 2))
for at, pan_ in ((5.5, -0.6), (6.2, -0.55), (13.8, 0.5)):                                    # passi e un cigolio lontanissimi
    ev_s = lp(n(0.2), 700) * env_exp(0.2, 45) + modal([rng.uniform(140, 200), rng.uniform(320, 420)], [30, 45], [0.4, 0.2], 0.2)
    pl(ev, ev_s, at, 0.25, pan_)
x = rum * 0.6 + air * 0.12 + ev * 0.5
x = tile_proc(x, lambda z: reverb(z, 4.5, 0.75, 1415, damp=2200))
out("church_loop.wav", x, -30)
print("ok medioevo")


# ================================================================== PRAGA 1618 (Window Fall)
# Defenestrazione di Praga: imposte spalancate, colluttazione nella cancelleria, caduta di ~21 m nel letame, coro
# degli angeli, nobili arrabbiati, domino della guerra, cannone lontano, dizionario gigante, scala che cigola.
# Seme proprio: gli effetti sopra restano identici. Stesso metodo del Medioevo: impatti = rumore + risonanze modali
# smorzate (legno: modi inarmonici di una trave libera), voci = impulsi glottali con formanti, aria = rumore filtrato
# con banda mobile (mai un fischio), loop = eventi nel periodo con le code ripiegate (loop/tile_proc) + letti periodici.
# Niente toni puri: i "giri di stelle" sono pizzicati sordi nel registro medio (fondamentali < 800 Hz), il ferro dei
# cardini è un "clic" smorzato in pochi millisecondi.
from dsp import mtof  # noqa: E402

rng = np.random.default_rng(1618)
print("SFX Praga 1618 (Window Fall)")
BAR = (1.0, 2.756, 5.404, 8.933)  # modi di una trave/asse libera alle estremità


def bp_tv(x, fc, k=1.6, block=256):
    """Passa-banda che si sposta nel tempo (centro fc(t), banda da fc/k a fc*k), con stato tra i blocchi."""
    fc = np.broadcast_to(np.asarray(fc, float), (len(x),))
    y = np.zeros(len(x))
    zi = np.zeros((2, 2))
    for i in range(0, len(x), block):
        f = fc[i]
        sos = butter(2, [max(30, f / k), min(SR / 2 - 200, f * k)], "band", fs=SR, output="sos")
        y[i:i + block], zi = sosfilt(sos, x[i:i + block], zi=zi)
    return y


def stereo_c(x, pan=0.0, width_ms=0.0):
    """stereo() per i loop: il ritardo Haas è circolare (la fine rientra all'inizio, nessuna giuntura)."""
    r = np.roll(x, int(width_ms / 1000 * SR))
    return np.stack([x * np.sqrt((1 - pan) / 2) * 1.414, r * np.sqrt((1 + pan) / 2) * 1.414], axis=1)


def creak(sec, freqs=(180, 330, 560), rate=(32, 55), g=1.0):
    """Cigolio del legno (attrito a scatti) nel registro grave, breve."""
    ts = t_axis(sec)
    r = rate[0] + (rate[1] - rate[0]) * np.sin(np.pi * ts / sec) + 6 * ctrl(sec, 25)
    pulses = (np.diff(np.floor(np.cumsum(r) / SR), prepend=0) > 0) * rng.uniform(0.4, 1.0, len(ts))
    x = sum(reson(pulses, f * rng.uniform(0.95, 1.05), q) * a for f, q, a in zip(freqs, (4, 5, 7), (6, 4, 2)))
    x = x + bp(n(sec), 300, 1400) * 0.06 * (0.5 + 0.5 * np.abs(ctrl(sec, 30)))
    return lp(x, 2200) * np.clip(ts / 0.02, 0, 1) * np.clip((sec - ts) / 0.06, 0, 1) * g


def grains(sec, rate, lo, hi, gmax, decay=0.0, dmin=0.0004, dmax=0.002, start=0.0):
    """Granelli di rumore brevissimi (paglia, carta, stoffa che si tende, crepitio)."""
    x = np.zeros(int(sec * SR))
    tg = start
    while tg < sec - dmax:
        k = int(rng.uniform(dmin, dmax) * SR) + 3
        place(x, bp(rng.standard_normal(k + 64), lo, hi)[:k] * np.hanning(k), tg, rng.uniform(0.15, 1.0) * gmax * np.exp(-tg * decay))
        tg += rng.exponential(1 / rate)
    return x


# ------------------------------------------------------------------ IMPOSTE spalancate che sbattono contro il muro di pietra (impatto a 0.0, seconda anta a 0.072)
def shutter(f1, sec=0.6):
    tt = t_axis(sec)
    x = np.zeros(len(tt))
    place(x, hp(n(0.004), 1500) * env_exp(0.004, 1300), 0.0, 1.0)                              # spigolo dell'anta sulla pietra
    place(x, bp(n(0.06), 300, 3500) * env_exp(0.06, 110), 0.0, 0.7)                              # schiaffo dell'asse (aria compressa)
    x += modal([f1 * r for r in BAR], [24, 40, 66, 110], [1.0, 0.55, 0.32, 0.16], sec, 0.04)      # tavole dell'anta
    x += modal([rng.uniform(95, 115), rng.uniform(230, 270)], [32, 48], [0.55, 0.3], sec)        # massa dell'anta contro il muro
    x += lp(n(sec), 380) * env_exp(sec, 38) * 0.8
    return lp(x, 7500)


def hinge():
    """Cardine di ferro che sbatacchia: clic grave e smorzato (nessuno squillo)."""
    c = modal([rng.uniform(560, 640), rng.uniform(1250, 1400), rng.uniform(2100, 2400)], [170, 230, 320], [0.6, 0.35, 0.15], 0.06)
    return c + hp(n(0.06), 2000) * env_exp(0.06, 400) * 0.2


x = np.zeros((int(1.0 * SR), 2))
pl(x, shutter(rng.uniform(178, 192)), 0.0, 1.0, -0.45)
pl(x, shutter(rng.uniform(150, 162)), 0.072, 0.85, 0.45)
for at, g, p_, f1 in ((0.205, 0.28, -0.4, 185), (0.262, 0.2, 0.42, 157), (0.318, 0.1, -0.38, 188), (0.36, 0.07, 0.4, 160)):
    pl(x, shutter(f1 * rng.uniform(0.98, 1.02), 0.4), at, g, p_)                                  # rimbalzi delle ante
for at, p_ in ((0.004, -0.5), (0.077, 0.5), (0.209, -0.45), (0.266, 0.45)):
    pl(x, hinge(), at, 0.22, p_)
out("shutter_bang.wav", trim(room(x, 0.45, 0.22, 1618, damp=4000), 0.8, 0.15), -15)


# ------------------------------------------------------------------ COLLUTTAZIONE: stoffa afferrata (a 0.0), stivali che strisciano sul legno, spinte; nessun grugnito
def cloth_grab(sec=0.3, cut=3500):
    ts = t_axis(sec)
    e = np.minimum(ts / 0.003, 1) * np.exp(-ts * 16) * (1 + 0.3 * ctrl(sec, 30)) * np.clip((sec - ts) / 0.06, 0, 1)
    fl = 0.4 + 0.6 * np.abs(np.sin(2 * np.pi * np.cumsum(32 + 10 * ctrl(sec, 8)) / SR + rng.random() * 6))
    x = bp(n(sec), 350, cut) * fl * e
    x += lp(n(sec), 500) * np.minimum(ts / 0.002, 1) * np.exp(-ts * 70) * 0.9                   # la mano che stringe
    x += grains(sec, 220, 2000, 6000, 0.2, 12) * np.clip((sec - ts) / 0.06, 0, 1)               # trama della stoffa che si tende
    return lp(x, 6000)


def boot_scuff(sec):
    ts = t_axis(sec)
    rate = 55 + 30 * np.sin(np.pi * ts / sec) + 10 * ctrl(sec, 30)
    pulses = (np.diff(np.floor(np.cumsum(rate) / SR), prepend=0) > 0) * rng.uniform(0.3, 1.0, len(ts))
    x = reson(pulses, rng.uniform(380, 460), 4) * 4 + reson(pulses, rng.uniform(900, 1100), 6) * 2
    x += bp(n(sec), 700, 3500) * 0.25 * (0.5 + 0.5 * np.abs(ctrl(sec, 40)))
    return x * np.sin(np.pi * ts / sec) ** 0.7


x = np.zeros((int(1.2 * SR), 2))
pl(x, cloth_grab(0.3, 3500), 0.0, 1.0, -0.2)
pl(x, cloth_grab(0.25, 3000), 0.3, 0.7, 0.35)
pl(x, cloth_grab(0.3, 3300), 0.56, 0.6, -0.3)
for at, g, p_ in ((0.05, 0.9, 0.1), (0.17, 0.7, -0.3), (0.39, 0.85, 0.3), (0.62, 0.6, -0.1), (0.77, 0.75, 0.25)):
    pl(x, step_wood(rng.uniform(-0.1, 0.1), 0.6), at + rng.uniform(-0.01, 0.01), g, p_)
for at, d, g, p_ in ((0.1, 0.12, 0.5, -0.2), (0.44, 0.15, 0.45, 0.25), (0.68, 0.1, 0.35, 0.0)):
    pl(x, boot_scuff(d), at, g, p_)
pl(x, creak(0.2, (170, 300, 520), (28, 45)), 0.24, 0.35, 0.15)                                  # asse del pavimento sotto il peso
desk = modal([rng.uniform(150, 170), rng.uniform(340, 380), rng.uniform(610, 680)], [30, 45, 65], [1, 0.5, 0.25], 0.4)
pl(x, desk + lp(n(0.4), 600) * env_exp(0.4, 45) * 0.6, 0.5, 0.25, 0.3)                          # spalla contro la scrivania
out("scuffle.wav", trim(room(x, 0.4, 0.2, 1619, damp=4500), 0.9, 0.12), -18)

# ------------------------------------------------------------------ CADUTA NEL VUOTO: aria che sale d'intensità e scende un po' di banda, si tronca a 1.9 s
sec = 1.9
tt = t_axis(sec)
p = tt / sec
inten = 0.12 + 0.88 * p ** 1.5
fc = 1500 * 0.66 ** p * (1 + 0.08 * ctrl(sec, 3))
x = np.zeros((len(tt), 2))
for c in range(2):
    x[:, c] = bp_tv(n(sec), fc * rng.uniform(0.96, 1.04), 1.9) * (1 + 0.22 * ctrl(sec, 7))       # corrente d'aria (banda larga)
x /= np.std(x) + 1e-9
buffet = lp(n(sec), 260) * (1 + 0.6 * ctrl(sec, 14))                                             # turbolenza sul corpo
flap = bp(n(sec), 250, 1800) * (0.3 + 0.7 * np.abs(np.sin(2 * np.pi * np.cumsum(13 + 9 * p + 3 * ctrl(sec, 6)) / SR))) ** 2  # vestiti che sbattono
hiss = hp(n(sec), 3000)
y = x * 1.0 + stereo(buffet / np.std(buffet) * 0.7 + flap / np.std(flap) * 0.35, 0, 6) + stereo(hiss / np.std(hiss) * 0.12 * p, 0.0, 3)
y *= inten[:, None]
out("fall_wind.wav", y, -17)


# ------------------------------------------------------------------ ATTERRAGGIO NEL MUCCHIO (fieno/letame): tre tonfi morbidi a 0.0 / 0.18 / 0.34 con "squish", niente schizzi
def pile_land(f0, cut):
    sec = 0.5
    ts = t_axis(sec)
    x = sine(f0 * (1 + 0.4 * np.exp(-ts * 35)), ts) * np.minimum(ts / 0.004, 1) * np.exp(-ts * 15)  # il corpo che affonda
    x += lp(n(sec), 240) * np.minimum(ts / 0.007, 1) * np.exp(-ts * 20) * 1.3                         # tonfo sordo
    x += bp(n(sec), 400, 1400) * np.minimum(ts / 0.005, 1) * np.exp(-ts * 30) * 0.35
    x += grains(sec, 500, 1000, cut, 0.12, 18, dmax=0.002) * np.clip((0.2 - ts) / 0.05, 0, 1)         # paglia che si schiaccia
    sq = 0.3
    tq = t_axis(sq)
    squish = formants_tv(n(sq), [(curve(tq, [(0, 950), (0.08, 520), (0.3, 300)]), 220, 1.0), (curve(tq, [(0, 1700), (0.3, 1050)]), 300, 0.5)])
    squish *= np.minimum(tq / 0.012, 1) * np.exp(-tq * 11) * (1 + 0.5 * ctrl(sq, 40)) * np.clip((sq - tq) / 0.08, 0, 1)
    place(x, squish / (np.std(squish) + 1e-9) * 0.25, 0.012)
    return lp(x, 4000)


x = np.zeros((int(1.0 * SR), 2))
for at, g, f0, p_, cut in ((0.0, 1.0, 68, -0.25, 3500), (0.18, 0.85, 60, 0.3, 3000), (0.34, 0.8, 74, -0.05, 3200)):
    pl(x, pile_land(f0, cut), at, g, p_)
out("land_soft.wav", trim(room(x, 0.3, 0.12, 1620, damp=3500), 0.8, 0.15), -16)

# ------------------------------------------------------------------ SPLAT nel letame: schiaffo umido + risucchio + gorgoglio + bollicine (inizio a 0.0)
sec = 0.6
tt = t_axis(sec)
x = lp(n(sec), 900) * np.minimum(tt / 0.0015, 1) * np.exp(-tt * 30) * 1.2                          # schiaffo
x += sine(55 * (1 + 0.5 * np.exp(-tt * 30)), tt) * np.exp(-tt * 13) * 0.9                         # massa
x += bp(n(sec), 300, 2500) * np.minimum(tt / 0.002, 1) * np.exp(-tt * 18) * (0.4 + 0.6 * np.abs(ctrl(sec, 120))) * 0.6  # poltiglia
sq = 0.42
tq = t_axis(sq)
shl = formants_tv(n(sq), [(curve(tq, [(0, 380), (0.12, 820), (0.3, 520), (0.42, 300)]), 180, 1.0), (curve(tq, [(0, 1000), (0.15, 1500), (0.42, 850)]), 260, 0.55)])
shl *= curve(tq, [(0, 0), (0.03, 1), (0.2, 0.6), (0.42, 0)]) * (1 + 0.5 * ctrl(sq, 50))
place(x, shl / (np.std(shl) + 1e-9) * 0.3, 0.04)                                                    # risucchio
gl = 0.3
tg_ = t_axis(gl)
gurg = formants(glottal(curve(tg_, [(0, 62), (0.3, 40)]), 0.15, 0.4, 0.3, 0.5, 0.25), [300, 850], [140, 240], [1.0, 0.4])
gurg *= curve(tg_, [(0, 0), (0.02, 1), (0.3, 0)])
place(x, gurg / (np.abs(gurg).max() + 1e-9), 0.06, 0.3)                                             # gorgoglio grave
for _ in range(28):                                                                                 # bollicine (10–20 ms)
    at = abs(rng.normal(0.0, 0.12)) + 0.02
    d = rng.uniform(0.006, 0.02)
    tb = t_axis(d)
    b = np.sin(2 * np.pi * np.cumsum(rng.uniform(220, 900) * (1 + 1.5 * tb / d)) / SR) * np.hanning(len(tb))
    place(x, b, at, rng.uniform(0.05, 0.25) * np.exp(-at * 4))
out("squelch.wav", trim(room(lp(x, 3800), 0.25, 0.1, 1621, damp=3500), 0.6, 0.12), -16)

# ------------------------------------------------------------------ NOBILI ARRABBIATI: grida (voce "pressata", ruvida), nessuna parola; cresce da 0, apice a ~0.4 s
SHOUT = [(760, 1250, 2550), (680, 1700, 2500), (620, 1050, 2450), (720, 1450, 2600), (560, 1800, 2500), (640, 1150, 2400)]


def shout(d, f0a, f0pk, sc, rough):
    ts = t_axis(d)
    f0 = curve(ts, [(0, f0a), (d * 0.35, f0pk), (d, f0pk * rng.uniform(0.75, 0.88))])
    src = glottal(f0, 0.035, 0.18, rng.uniform(0.35, 0.45), rough, rng.uniform(0.12, 0.25))
    v1, v2 = SHOUT[rng.integers(len(SHOUT))], SHOUT[rng.integers(len(SHOUT))]
    bw = (140, 180, 280)
    a = formants(src, [f * sc for f in v1], bw, (1.0, 0.9, 0.5))
    b = formants(src, [f * sc for f in v2], bw, (1.0, 0.9, 0.5))
    w = np.clip(np.linspace(-0.4, 1.4, len(ts)), 0, 1)
    env = np.minimum(ts / 0.012, 1) * np.clip((d - ts) / 0.05, 0, 1)
    y = (a * (1 - w) + b * w) * env
    return y + bp(n(d), 900, 3500) * env * np.std(y) * 0.5                                         # raucedine


x = np.zeros((int(2.2 * SR), 2))
for v in range(8):
    base = rng.uniform(150, 230)
    sc = rng.uniform(0.94, 1.05)
    rough = rng.uniform(0.1, 0.3)
    buf = np.zeros(int(2.0 * SR))
    t = rng.uniform(0.0, 0.18)
    while t < 1.3:
        if rng.random() < 0.6:
            c = consonant(sc)
            place(buf, c * 1.5, t)
            t += len(c) / SR * 0.7
        d = rng.uniform(0.12, 0.32)
        acc = 0.55 + 0.45 * np.exp(-((t + d / 2 - 0.4) / 0.25) ** 2)                               # tutti gridano insieme verso 0.4 s
        place(buf, shout(d, base * rng.uniform(0.85, 1.0), base * rng.uniform(1.15, 1.45) * (0.9 + 0.15 * acc), sc, rough) * acc, t)
        t += d + rng.uniform(0.02, 0.18)
    dist = rng.uniform(1.0, 2.5)
    pl(x, lp(buf, 6000 / dist ** 0.5) / dist, 0.0, 1.0, rng.uniform(-0.8, 0.8), rng.uniform(0, 4))
tt = np.arange(len(x)) / SR
x *= (np.clip(tt / 0.38, 0, 1) ** 1.2 * np.exp(-np.maximum(tt - 0.45, 0) * 1.8))[:, None]
out("angry_crowd.wav", trim(room(x, 0.5, 0.25, 1622, damp=4000), 1.6, 0.25), -18)

# ------------------------------------------------------------------ CORO DEGLI ANGELI: "aah" (Sol maggiore, registro medio, 4 voci per nota), sale 0–0.4, tiene, sfuma entro 1.8
sec = 1.8
tt = t_axis(sec)
F1 = curve(tt, [(0, 520), (0.35, 720), (1.8, 700)])                                                # "oh" che si apre in "aah"
F2 = curve(tt, [(0, 900), (0.35, 1150), (1.8, 1120)])
x = np.zeros((len(tt), 2))
for m, g, sc in ((43, 0.8, 1.0), (55, 1.0, 1.0), (59, 0.8, 1.0), (62, 0.9, 1.15), (67, 0.85, 1.15), (71, 0.6, 1.15)):
    for c in range(2):
        src = np.zeros(len(tt))
        for _ in range(4):
            vib = 1 + rng.uniform(-0.005, 0.005) + 0.005 * np.sin(2 * np.pi * rng.uniform(4.6, 5.8) * tt + rng.random() * 6) * np.clip((tt - 0.2) / 0.4, 0, 1)
            src += glottal(mtof(m) * vib, 0.006, 0.05, rng.uniform(0.55, 0.7), 0.0, 0.1) * np.clip((tt - rng.uniform(0, 0.08)) / 0.05, 0, 1)
        y = formants_tv(src, [(F1 * sc, 120, 1.0), (F2 * sc, 160, 0.5), (2600 * sc, 300, 0.1)])
        x[:, c] += lp(y, 2400) / (np.std(y) + 1e-9) * g
x += stereo(hp(n(sec), 1500) * 0.08, 0, 7)                                                         # fiato del coro
x *= (np.clip(tt / 0.4, 0, 1) ** 1.5 * np.clip((1.75 - tt) / 0.85, 0, 1) ** 1.4)[:, None]
out("choir_aah.wav", trim(reverb(x, 2.2, 0.35, 1623, damp=3500), 1.8, 0.2), -19)


# ------------------------------------------------------------------ DOMINO DI LEGNO GIGANTI: "clack" secco (impatto a 0.0), tre altezze
def domino(sc, seed):
    sec = 0.25
    ts = t_axis(sec)
    x = np.zeros(len(ts))
    place(x, hp(n(0.003), 2200) * env_exp(0.003, 1500), 0.0, 1.0)                                  # spigolo
    x += modal([f * sc for f in (560, 1290, 2350, 3500)], [75, 130, 210, 320], [1.0, 0.5, 0.28, 0.12], sec, 0.03)  # blocco di legno duro
    x += sine(170 * sc * (1 + 0.3 * np.exp(-ts * 80)), ts) * np.exp(-ts * 40) * 0.5                # "toc" del corpo
    x += modal([rng.uniform(150, 175) * sc, rng.uniform(330, 380) * sc], [38, 55], [0.45, 0.25], sec)  # tavolo
    x += lp(n(sec), 600) * env_exp(sec, 55) * 0.6
    tb = 0.03 + rng.uniform(0, 0.01)                                                                 # piccolo rimbalzo
    place(x, modal([560 * sc, 1290 * sc], [90, 150], [0.5, 0.25], 0.1) + hp(n(0.1), 2000) * env_exp(0.1, 900) * 0.3, tb, 0.25)
    return trim(room(x, 0.25, 0.12, seed, damp=6000), sec, 0.04)


for k, sc in enumerate((1.0, 0.9, 1.11)):
    out(f"domino_{k + 1}.wav", domino(sc, 1624 + k), -18)


# ------------------------------------------------------------------ CANNONE LONTANO: boato grave + rombo che rotola + eco dalle colline (impatto a 0.0)
def cannon(sec=2.0, dist=1.0):
    ts = t_axis(sec)
    x = lp(n(sec), 1100 / dist) * np.minimum(ts / 0.002, 1) * np.exp(-ts * 45) * 0.8               # colpo smorzato dalla distanza
    x += sine(42 * (1 + 0.6 * np.exp(-ts * 22)), ts) * np.minimum(ts / 0.004, 1) * np.exp(-ts * 4.5) * 1.3
    x += lp(n(sec), 240) * np.minimum(ts / 0.008, 1) * np.exp(-ts * 3.5) * (1 + 0.4 * ctrl(sec, 6)) * 1.2  # rombo
    first = x.copy()
    for at, g, f in ((0.32, 0.4, 200), (0.74, 0.25, 160), (1.15, 0.15, 130)):                          # eco dalle colline
        place(x, lp(first, f / dist), at, g)
    return hp(lp(x, 1500 / dist), 25)


out("cannon_far.wav", trim(reverb(cannon(), 2.0, 0.25, 1627, damp=1200), 2.0, 0.35), -16)


# ------------------------------------------------------------------ DIZIONARIO GIGANTE sbattuto aperto sul leggio: tonfo a 0.0 + pagine che svolazzano
def page_flick(d):
    ts = t_axis(d)
    e = np.sin(np.pi * ts / d) ** 1.2
    x = bp(n(d), 600, 6500) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * rng.uniform(38, 52) * ts + rng.random() * 6))) * e
    x += grains(d, 300, 3000, 9000, 0.5) * e
    ta = t_axis(0.06)
    place(x, lp(n(0.06), 2500) * np.exp(-ta * 90) * 0.5, d * 0.85)                                  # la pagina si posa
    return x


x = np.zeros((int(1.1 * SR), 2))
tt = t_axis(0.6)
thump = sine(78 * (1 + 0.45 * np.exp(-tt * 45)), tt) * np.exp(-tt * 17) * 1.1
thump += modal([rng.uniform(125, 140), rng.uniform(290, 320), rng.uniform(520, 580), rng.uniform(850, 950)], [24, 36, 52, 75], [0.8, 0.5, 0.3, 0.15], 0.6)  # leggio
thump += lp(n(0.6), 500) * np.minimum(tt / 0.002, 1) * np.exp(-tt * 32)
thump += bp(n(0.6), 500, 4000) * env_exp(0.6, 150) * 0.5                                           # copertina di cuoio
thump += lp(n(0.6), 900) * np.minimum(tt / 0.002, 1) * np.exp(-tt * 25) * 0.5                       # sbuffo d'aria
pl(x, thump, 0.0)
for at, d, g, p_ in ((0.14, 0.09, 0.5, -0.3), (0.24, 0.08, 0.42, 0.25), (0.33, 0.08, 0.36, -0.15), (0.42, 0.09, 0.3, 0.3), (0.53, 0.1, 0.24, -0.2)):
    pl(x, page_flick(d), at, g, p_)
out("book_thump.wav", trim(room(x, 0.4, 0.2, 1628, damp=4500), 0.9, 0.12), -15)

# ------------------------------------------------------------------ SCALA DI LEGNO: piede sul piolo (0.0) + cigolio grave e breve
x = np.zeros(int(0.8 * SR))
place(x, modal([rng.uniform(160, 180), rng.uniform(390, 430)], [40, 70], [0.6, 0.3], 0.3) + lp(n(0.3), 700) * env_exp(0.3, 60) * 0.6, 0.0, 0.8)
place(x, creak(0.48, (150, 270, 460), (26, 48)), 0.01, 1.0)
out("ladder_creak.wav", trim(room(x, 0.3, 0.15, 1629), 0.6, 0.08), -20)

# ------------------------------------------------------------------ "CADE VERSO L'ALTO": whoosh che sale (riverbero al contrario + banda che sale), apice alla fine (1.0 s)
sec = 1.0
tt = t_axis(sec)
p = tt / sec
x = np.zeros((len(tt), 2))
for c in range(2):
    x[:, c] = bp_tv(n(sec), 260 * 14 ** (p ** 1.3), 1.7)
x = x / (np.std(x) + 1e-9) * (p ** 2.4)[:, None]
burst = bp(n(0.08), 400, 5000) * np.hanning(int(0.08 * SR))
rev = reverb(burst, 1.0, 1.0, 1630, damp=5000)[: len(tt)][::-1]                                     # coda capovolta: risucchio
x += rev / (np.std(rev) + 1e-9) * 0.35
lift = sweep_lp(lp(n(sec), 400), 90, 700, 1.3) * p ** 2
x += stereo(lift / (np.std(lift) + 1e-9) * 0.4, 0, 9)
out("rise_whoosh.wav", x, -17)


# ------------------------------------------------------------------ GIRAMENTO DI TESTA: pizzicati sordi + tocchi di legno che girano nello stereo (fondamentali 440–700 Hz)
def mpluck(f, sec, t60=0.18, bright=0.35):
    """Corda pizzicata smorzata col palmo (Karplus-Strong accordato e ricampionato)."""
    nd = max(20, int(round(SR / f - 0.5)))
    srp = f * (nd + 0.5)
    ln = int(sec * srp) + 4
    y = np.zeros(ln)
    y[:nd] = lp(rng.uniform(-1, 1, nd), 500 + 4000 * bright)
    g = 10 ** (-3 / (t60 * f))
    a = np.zeros(nd + 2)
    a[0], a[nd], a[nd + 1] = 1.0, -0.5 * g, -0.5 * g
    y = lfilter([1.0], a, y)
    return np.interp(np.arange(int(sec * SR)) * srp / SR, np.arange(ln), y)


x = np.zeros((int(1.0 * SR), 2))
for i, m in enumerate([72, 76, 74, 77, 74, 71, 72, 69]):
    at = i * 0.085
    f = mtof(m)
    y = mpluck(f, 0.25, 0.14, 0.15)
    y = y / (np.abs(y).max() + 1e-9) + modal([f * 0.5, f * 1.21], [60, 120], [0.35, 0.15], 0.25)   # tocco di legno sotto
    pl(x, y * np.exp(-at * 1.3), at, 1.0, 0.85 * np.sin(2 * np.pi * at / 0.55))
tt = np.arange(len(x)) / SR
rd = tt + 0.02 / (2 * np.pi * 6) * np.sin(2 * np.pi * 6 * tt)                                       # ondeggiamento dell'intonazione (±2 %)
x = np.stack([np.interp(rd, tt, x[:, c]) for c in range(2)], axis=1)
out("stars_dizzy.wav", trim(room(lp(x, 1900, 4), 0.25, 0.15, 1631), 0.8, 0.12), -20)

# ------------------------------------------------------------------ AMBIENTE: VENTO SUGLI SPALTI DEL CASTELLO al tramonto (loop 20 s): raffiche, aria, bandiera che sbatte
L = 20.0
N = int(L * SR)
gust = np.clip(1 + 0.6 * ctrl(L, 0.12), 0.12, None)
gust2 = np.clip(1 + 0.5 * ctrl(L, 0.35), 0.1, None)
low = np.stack([pnoise(L, lambda z: lp(hp(z, 30), 380)) for _ in range(2)], axis=1) * gust[:, None]
mA = np.stack([pnoise(L, lambda z: bp(z, 280, 700)) for _ in range(2)], axis=1)
mB = np.stack([pnoise(L, lambda z: bp(z, 600, 1500)) for _ in range(2)], axis=1)
mx = np.clip(0.5 + 0.5 * ctrl(L, 0.18), 0, 1)[:, None]                                              # la banda sale e scende con le raffiche
moan = (mA * (1 - mx) + mB * mx) * ((gust * gust2) ** 1.5)[:, None] * 0.35
air = np.stack([pnoise(L, lambda z: bp(z, 2000, 7000)) for _ in range(2)], axis=1) * (gust2 * gust * 0.06)[:, None]
flag_env = np.clip(ctrl(L, 0.15) + 0.3, 0, None) * gust * (0.25 + 0.75 * np.clip(ctrl(L, 9), 0, None) ** 1.5)
flag = stereo_c(pnoise(L, lambda z: bp(z, 300, 2600)) * flag_env * 0.12, 0.35, 4)                  # bandiera che fruscia
ev = np.zeros((2 * N, 2))
tg = 0.0
while tg < L:                                                                                       # schiocchi della bandiera nelle raffiche
    i = int(tg * SR)
    if flag_env[i] > 0.6:
        d = rng.uniform(0.02, 0.05)
        snap = bp(n(d), 400, 3000) * np.minimum(t_axis(d) / 0.002, 1) * np.exp(-t_axis(d) * 60) + lp(n(d), 300) * env_exp(d, 80) * 0.5
        pl(ev, snap, tg, 0.15 * min(flag_env[i], 1.6), 0.35 + rng.uniform(-0.1, 0.1))
        tg += rng.uniform(0.08, 0.16)
    else:
        tg += 0.05
x = low * 0.5 + moan + air + flag + loop(ev, L)
x = tile_proc(x, lambda z: room(z, 0.8, 0.15, 1632, damp=3000))
out("wind_high_loop.wav", x, -28)

# ------------------------------------------------------------------ AMBIENTE: CAMPO DI BATTAGLIA LONTANO (loop 10 s): rombo, cannoni lontani, tamburi militari, grida remote
L = 10.0
N = int(L * SR)
bed = np.stack([pnoise(L, lambda z: lp(hp(z, 25), 140)) for _ in range(2)], axis=1) * np.clip(1 + 0.3 * ctrl(L, 0.3), 0.3, None)[:, None]
ev = np.zeros((3 * N, 2))
for at, g, p_ in ((0.8, 1.0, -0.4), (3.9, 0.6, 0.5), (6.1, 0.85, 0.1), (8.7, 0.5, -0.6)):
    pl(ev, cannon(2.5, rng.uniform(1.6, 2.4)), at, g, p_, rng.uniform(2, 10))


def field_drum():
    d = 0.25
    s = modal([f * rng.uniform(0.98, 1.02) for f in (190, 303, 406, 437)], [20, 28, 34, 36], [1.0, 0.6, 0.45, 0.35], d, 0.02)
    return lp(s + bp(n(d), 1000, 4000) * env_exp(d, 30) * 0.5, 1400)                               # cordiera, smorzata dalla distanza


for start, bars in ((0.3, 3), (5.4, 3)):                                                            # cadenza di marcia (tamburi lontani)
    b = 60 / 108
    for k in range(bars * 4):
        at = start + k * b
        pl(ev, field_drum(), at, 0.1 if k % 4 == 0 else 0.06, 0.6)
        if k % 2 == 1:
            pl(ev, field_drum(), at + b / 2, 0.045, 0.6)
            pl(ev, field_drum(), at + b * 0.75, 0.04, 0.6)
for at in (2.4, 7.3):                                                                               # salve di moschetti lontane
    tg = at
    while tg < at + 0.6:
        pl(ev, lp(n(0.05), 1800) * env_exp(0.05, 70), tg, rng.uniform(0.04, 0.12), rng.uniform(-0.8, 0.8))
        tg += rng.exponential(0.035)
shouts = lp(crowd(L, 14, 4.0, 7.0), 800) * 0.6                                                      # grida remote, indistinte
x = loop(room(ev + np.vstack([shouts, np.zeros((N, 2))]), 0.9, 0.35, 1633, damp=2000), L)
x = x + bed * (np.sqrt(np.mean(x ** 2)) * 0.8 / (np.sqrt(np.mean(bed ** 2)) + 1e-9))
out("battle_far_loop.wav", x, -27)

# ------------------------------------------------------------------ AMBIENTE: CANCELLERIA DEL CASTELLO (loop 20 s): tono della sala di pietra, camino che crepita, legno che scricchiola
L = 20.0
N = int(L * SR)
bed = np.stack([pnoise(L, lambda z: lp(hp(z, 28), 200)) for _ in range(2)], axis=1) * 0.5
bed += np.stack([pnoise(L, lambda z: bp(z, 250, 1200)) for _ in range(2)], axis=1) * 0.035
roar = pnoise(L, lambda z: bp(z, 60, 450)) * np.clip(1 + 0.4 * ctrl(L, 3), 0.15, None)              # fiamma che respira
fire = stereo_c(roar * 0.35, 0.45, 3)
ev = np.zeros((2 * N, 2))
tg = rng.uniform(0, 0.2)
while tg < L:                                                                                       # crepitio del camino
    k = int(rng.uniform(0.001, 0.006) * SR)
    g = min(rng.lognormal(-1.2, 0.8), 1.2)
    cr = bp(rng.standard_normal(k + 64), rng.uniform(800, 1800), rng.uniform(3500, 7000))[:k] * np.exp(-np.linspace(0, 5, k))
    pl(ev, cr, tg, g, 0.45 + rng.uniform(-0.12, 0.12))
    if rng.random() < 0.05:                                                                         # schiocco del ciocco
        pl(ev, bp(n(0.04), 350, 2200) * env_exp(0.04, 200) + modal([rng.uniform(250, 420)], [110], [0.3], 0.04), tg, g * 2.2, 0.45)
    tg += rng.exponential(0.09) if rng.random() < 0.8 else rng.exponential(0.5)
log = modal([rng.uniform(110, 130), rng.uniform(260, 300)], [25, 40], [0.6, 0.3], 0.5) + lp(n(0.5), 500) * env_exp(0.5, 30)
pl(ev, log * 0.35 + grains(0.5, 400, 1500, 6000, 0.3, 6), 11.3, 1.0, 0.45)                          # un ciocco che si assesta
for at, d, p_ in ((4.2, 0.35, -0.5), (9.7, 0.28, 0.2), (16.3, 0.4, -0.2)):                          # legno della sala che scricchiola
    pl(ev, creak(d, (rng.uniform(140, 190), rng.uniform(280, 340), rng.uniform(470, 560)), (22, 40)), at, 0.12, p_)
wind = pnoise(L, lambda z: lp(hp(z, 40), 450)) * np.clip(1 + 0.5 * ctrl(L, 0.15), 0.1, None) * 0.15  # vento fuori dalle finestre
x = loop(ev, L) * 0.5 + fire + stereo_c(wind, -0.6, 8)
x = tile_proc(x, lambda z: room(z, 0.7, 0.3, 1634, damp=3500)) + bed
out("hall_loop.wav", x, -29)
print("ok Praga")


# ================================================================== WWII (Operation Mincemeat)
# Spionaggio 1943: macchina da scrivere, timbri, cartelline, flash a bulbo, valigetta con catena e manette, obitorio,
# telefono di bachelite, telescrivente, radio a onde corte, furgone di notte, porto (argano, bidone d'acciaio, ghiaccio
# secco), sottomarino (immersione, emersione, portello), mare (tonfi, onda), sala mappe (pedine, pugno sul tavolo),
# artiglieria, carro armato, lapide incisa, cuore, impatto da trailer, pesce comico, porta d'ufficio, fiammifero.
# Seme proprio: gli effetti sopra restano identici. Stesso metodo: impatti = transiente + risonanze modali smorzate
# (sopra 1 kHz decadimento >= 140/s: meno di 50 ms), attriti = impulsi a scatti, acqua = rumore + bolle brevi (< 0.1 s,
# sotto 1 kHz), passaggi (furgone, carro) = sorgente riletta col ritardo di propagazione (doppler vero) + 1/r + pan.
# Tutto one-shot: niente letti né loop. Vietati campanelli, beep, morse, sonar, squilli di telefono: nessun tono
# puro sopra 1 kHz che duri più di qualche decina di ms. out_ww() = out() + niente componente continua, dissolvenze
# regolabili e limitatore con anticipo prima della saturazione morbida (picco finale <= -1.2 dBFS, nessun clip).
from scipy.ndimage import minimum_filter1d, uniform_filter1d  # noqa: E402

rng = np.random.default_rng(1943)
print("SFX WWII (Operation Mincemeat)")


def limiter(x, ceil=0.78, look=0.0015, rel=0.08):
    """Limitatore con anticipo: il guadagno scende in modo morbido prima del picco e risale in rel secondi."""
    a = np.abs(x).max(axis=1)
    if a.max() <= ceil:
        return x
    req = np.minimum(1.0, ceil / (a + 1e-12))
    m = max(2, int(look * SR))
    g = uniform_filter1d(minimum_filter1d(req, 2 * m + 1), m + 1)                     # sempre <= req, rampa di ~look
    lr = -1.0 / (rel * SR)                                                             # risalita: u = 1 - g, u_i = max(1 - g_i, u_(i-1) * r)
    k = np.arange(len(g))
    u = np.exp(k * lr + np.maximum.accumulate(np.log(np.maximum(1 - g, 1e-12)) - k * lr))
    return x * np.minimum(g, 1 - u)[:, None]


def out_ww(name, x, loud_db, fi=0.002, fo=0.02):
    """Come out() (stessa normalizzazione e saturazione), più: niente DC, dissolvenze regolabili, picco <= -1.2 dBFS."""
    x = stereo(x) if x.ndim == 1 else x
    x = hp(x, 18)
    x = fades(x, fi, fo)
    x = x * (10 ** (loud_db / 20) / win_rms_max(x))
    x = limiter(x, 0.78)                                                               # tanh(1.1 * 0.78) / tanh(1.1) = 0.87
    x = np.tanh(x * 1.1) / np.tanh(1.1)
    if np.abs(x.mean(axis=0)).max() > 1e-4:                                            # media del clip a zero, senza gradini ai bordi
        w = np.hanning(len(x))
        x = x - (x.mean(axis=0) * len(x) / w.sum()) * w[:, None]
    save(OUT / name, x)


def lp_tv(x, fc, block=256):
    """Passa-basso che si apre e si chiude nel tempo (fc(t)), con stato tra i blocchi."""
    fc = np.broadcast_to(np.asarray(fc, float), (len(x),))
    y = np.zeros(len(x))
    zi = np.zeros((1, 2))
    for i in range(0, len(x), block):
        sos = butter(2, min(fc[i], SR / 2 - 200), "low", fs=SR, output="sos")
        y[i:i + block], zi = sosfilt(sos, x[i:i + block], zi=zi)
    return y


def bubble(f0, d):
    """Bolla d'acqua (Minnaert): sinusoide smorzata la cui frequenza sale mentre la bolla risale. Breve per forza."""
    tb = t_axis(d)
    f = f0 * (1 + 0.6 * tb / d)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(tb / 0.002, 1) * np.exp(-tb * 6 / d)


def steel_clunk(sec=0.3, sc=1.0):
    """Urto d'acciaio pesante e smorzato: modi gravi che muoiono in fretta + massa + urto (nessuno squillo)."""
    ts = t_axis(sec)
    c = modal([f * sc for f in (115, 198, 290, 415, 600, 860)], [20, 26, 32, 42, 58, 85], [1.0, 0.8, 0.6, 0.45, 0.3, 0.18], sec, 0.04)
    c += bp(n(sec), 500, 4500) * env_exp(sec, 160) * 0.7
    c += lp(n(sec), 300) * env_exp(sec, 30) * 0.9
    c += sine(58 * sc * (1 + 0.5 * np.exp(-ts * 60)), ts) * np.exp(-ts * 16) * 0.9
    return lp(c, 6000)


# ------------------------------------------------------------------ MACCHINA DA SCRIVERE: tasto, martelletto sul rullo, scappamento (niente campanello)
def type_key(force=1.0, space=False):
    sec = 0.14
    x = np.zeros(int(sec * SR))
    place(x, bp(n(0.004), 1200, 5000) * env_exp(0.004, 900), 0.0, 0.2)                    # dito sul tasto
    th = rng.uniform(0.008, 0.013)                                                         # il martelletto arriva sul rullo
    hit = np.zeros(int(0.09 * SR))
    if space:                                                                              # barra spaziatrice: tonfo largo e sordo
        hit += lp(n(0.09), 900) * env_exp(0.09, 90) * 0.8
        hit += modal([rng.uniform(230, 270), rng.uniform(520, 580)], [60, 90], [0.6, 0.3], 0.09)
    else:
        place(hit, hp(n(0.003), 2500) * env_exp(0.003, 2200), 0.0, 1.1)                    # carattere d'acciaio sul nastro
        hit += modal([rng.uniform(2200, 2700), rng.uniform(3500, 4100), rng.uniform(5000, 5800)], [420, 560, 720], [0.45, 0.3, 0.15], 0.09)
        hit += lp(n(0.09), 1400) * env_exp(0.09, 150) * 0.8                                # rullo di gomma
        hit += modal([rng.uniform(170, 210), rng.uniform(400, 460), rng.uniform(640, 720), rng.uniform(1050, 1200)], [60, 85, 110, 160], [0.7, 0.45, 0.3, 0.15], 0.09)  # telaio di ghisa
    place(x, hit, th, force)
    esc = modal([rng.uniform(1700, 2000), rng.uniform(2900, 3400)], [480, 620], [0.35, 0.2], 0.025) + hp(n(0.025), 3000) * env_exp(0.025, 800) * 0.25
    place(x, esc, th + rng.uniform(0.02, 0.03), 0.5 * force)                               # scappamento: il carrello avanza di un passo
    back = lp(n(0.03), 900) * env_exp(0.03, 160) * 0.3 + modal([rng.uniform(300, 380)], [130], [0.2], 0.03)
    place(x, back, th + rng.uniform(0.05, 0.07), 0.45 * force)                             # il martelletto torna nel cestello
    return lp(x, 9500)


def type_seq(gaps, space_at, sec, seed):
    x = np.zeros((int(sec * SR), 2))
    at = 0.01
    for i in range(len(gaps) + 1):
        pl(x, type_key(rng.uniform(0.7, 1.0), i == space_at), at, 1.0, rng.uniform(-0.12, 0.12))
        if i < len(gaps):
            at += gaps[i] * rng.uniform(0.9, 1.1)
    return trim(room(x, 0.3, 0.16, seed, damp=5000), sec, 0.08)


out_ww("type_burst.wav", type_seq([0.12, 0.15, 0.09, 0.2, 0.12, 0.085, 0.14, 0.11], 3, 1.4, 19430), -19)
out_ww("type_burst_short.wav", type_seq([0.12, 0.1, 0.14], -1, 0.6, 19431), -19)

# ------------------------------------------------------------------ RITORNO DEL CARRELLO: cricchetto dell'interlinea, cremagliera che "zippa", fermo pesante (niente campanello)
x = np.zeros((int(0.75 * SR), 2))
for at in (0.0, 0.035):                                                                    # leva: il rullo avanza di una riga
    c = modal([rng.uniform(1500, 1800), rng.uniform(2600, 3000)], [400, 520], [0.4, 0.2], 0.03) + hp(n(0.03), 2500) * env_exp(0.03, 700) * 0.3
    c += modal([rng.uniform(380, 450)], [140], [0.3], 0.03)
    pl(x, c, at, 0.6, -0.1)
d = 0.45
tc = 0.06
while tc < 0.06 + d:                                                                       # il carrello scorre da destra a sinistra, sempre più veloce
    q = (tc - 0.06) / d
    ck = modal([rng.uniform(1300, 2100), rng.uniform(2600, 3800)], [500, 650], [0.35, 0.18], 0.02) + hp(n(0.02), 2000) * env_exp(0.02, 900) * 0.35
    ck += modal([rng.uniform(350, 480)], [200], [0.25], 0.02)
    pl(x, ck, tc, rng.uniform(0.5, 1.0) * (0.5 + 0.5 * q), 0.5 - q)
    tc += 1 / (40 + 120 * q ** 1.3) * rng.uniform(0.85, 1.15)
tz = t_axis(d)
pc = curve(tz, [(0, 0.5), (d, -0.5)])
fr = bp(n(d), 500, 3500) * np.sin(np.pi * tz / d) ** 0.5 * (0.6 + 0.4 * tz / d) * 0.08 + lp(n(d), 300) * np.sin(np.pi * tz / d) * 0.12
place(x, np.stack([fr * np.sqrt((1 - pc) / 2), fr * np.sqrt((1 + pc) / 2)], axis=1) * 1.414, 0.06)
ti = t_axis(0.25)
clunk = modal([rng.uniform(150, 170), rng.uniform(280, 310), rng.uniform(450, 500), rng.uniform(700, 780), rng.uniform(1050, 1150)], [30, 40, 55, 75, 140], [1.0, 0.7, 0.5, 0.3, 0.15], 0.25)
clunk += lp(n(0.25), 700) * env_exp(0.25, 60) * 0.8 + bp(n(0.25), 800, 5000) * env_exp(0.25, 300) * 0.6
clunk += sine(85 * (1 + 0.4 * np.exp(-ti * 60)), ti) * np.exp(-ti * 25) * 0.6
pl(x, clunk, 0.51, 1.2, -0.5)                                                              # il carrello sbatte sul fermo del margine
for at, g in ((0.535, 0.2), (0.565, 0.1)):                                                 # la macchina sobbalza sul tavolo
    pl(x, modal([rng.uniform(600, 800), rng.uniform(1300, 1600)], [140, 220], [0.4, 0.2], 0.05) + hp(n(0.05), 2500) * env_exp(0.05, 1000) * 0.3, at, g, -0.3)
out_ww("type_return.wav", trim(room(x, 0.3, 0.16, 19432, damp=5000), 0.7, 0.1), -18)

# ------------------------------------------------------------------ TIMBRO DI GOMMA sbattuto sulla pratica (scrivania di legno): tonfo + schiaffo della carta + matita che saltella
sec = 0.5
tt = t_axis(sec)
x = sine(88 * (1 + 0.6 * np.exp(-tt * 70)), tt) * np.minimum(tt / 0.0015, 1) * np.exp(-tt * 22) * 1.2
x += lp(n(sec), 450) * np.minimum(tt / 0.001, 1) * np.exp(-tt * 40)
x += modal([rng.uniform(115, 130), rng.uniform(300, 340), rng.uniform(590, 660), rng.uniform(980, 1080)], [28, 40, 60, 90], [0.8, 0.5, 0.3, 0.15], sec)  # scrivania
place(x, bp(n(0.05), 700, 5000) * env_exp(0.05, 140), 0.0, 0.7)                           # la carta schiacciata
place(x, hp(n(0.004), 2000) * env_exp(0.004, 1200), 0.0, 0.5)                              # manico di legno del timbro
for at, g in ((0.035, 0.18), (0.07, 0.12), (0.11, 0.07)):
    place(x, modal([rng.uniform(1100, 1500), rng.uniform(2200, 2800)], [220, 320], [0.5, 0.25], 0.04) + hp(n(0.04), 2500) * env_exp(0.04, 600) * 0.3, at + rng.uniform(-0.005, 0.005), g)
place(x, grains(0.15, 400, 2500, 7000, 0.15, 15), 0.005)                                   # fogli della pratica
out_ww("stamp_slam.wav", trim(room(np.tanh(x * 1.5), 0.3, 0.15, 19433, damp=4500), 0.5, 0.1), -16)

# ------------------------------------------------------------------ CARTELLINA: si apre (copertina che si posa, fogli che frusciano) / sbattuta sul tavolo
x = np.zeros((int(0.55 * SR), 2))
d = 0.16
tz = t_axis(d)
lift = bp(n(d), 500, 4000) * np.sin(np.pi * tz / d) ** 0.8 * (0.5 + 0.5 * np.abs(ctrl(d, 40))) * 0.35  # cartone che si stacca
lift += sweep_lp(n(d), 400, 2500, 1.0) * np.sin(np.pi * tz / d) ** 1.5 * 0.4             # aria spostata
pl(x, lift, 0.0, 1.0, -0.2, 3)
ts = t_axis(0.15)
land = lp(n(0.15), 2200) * np.minimum(ts / 0.001, 1) * np.exp(-ts * 80) * 0.9
land += modal([rng.uniform(160, 190), rng.uniform(380, 430), rng.uniform(800, 900)], [60, 90, 140], [0.4, 0.25, 0.1], 0.15)
land += sine(110 * (1 + 0.3 * np.exp(-ts * 80)), ts) * np.exp(-ts * 45) * 0.35
pl(x, land, 0.17, 1.0, 0.3)                                                                # la copertina si posa sul tavolo
pl(x, page_flick(0.14), 0.12, 0.35, 0.1, 4)
pl(x, grains(0.3, 350, 2500, 8000, 0.25, 8), 0.16, 1.0, 0.0, 5)                           # fogli dentro
out_ww("folder_open.wav", trim(room(x, 0.3, 0.15, 19434, damp=5000), 0.5, 0.08), -19)

x = np.zeros((int(0.45 * SR), 2))
d = 0.06
tz = t_axis(d)
pl(x, sweep_lp(n(d), 300, 1800, 1.0) * (tz / d) ** 2 * 0.5, 0.0, 1.0, 0.0, 4)             # arriva per aria
ts = t_axis(0.35)
slap = lp(n(0.35), 2600) * np.minimum(ts / 0.0008, 1) * np.exp(-ts * 70) * 1.2            # piatta sul tavolo
slap += sine(95 * (1 + 0.5 * np.exp(-ts * 70)), ts) * np.exp(-ts * 30) * 0.8
slap += modal([rng.uniform(120, 140), rng.uniform(300, 340), rng.uniform(620, 690)], [32, 48, 70], [0.7, 0.4, 0.2], 0.35)
place(slap, hp(n(0.004), 2500) * env_exp(0.004, 1000), 0.0, 0.5)
pl(x, slap, 0.06, 1.0, 0.0)
pl(x, grains(0.25, 500, 2000, 8000, 0.3, 12), 0.065, 1.0, 0.15, 5)                         # fogli che si assestano
pl(x, page_flick(0.08), 0.08, 0.25, -0.2)
out_ww("folder_slap.wav", trim(room(x, 0.3, 0.15, 19435, damp=5000), 0.4, 0.08), -18)

# ------------------------------------------------------------------ FOGLIO sfilato dalla busta: attrito liscio carta su carta + svolazzo finale
sec = 0.6
tt = t_axis(sec)
e = np.clip(tt / 0.06, 0, 1) ** 1.5 * np.clip((0.5 - tt) / 0.08, 0, 1)
spd = 0.6 + 0.4 * np.sin(np.pi * np.clip(tt / 0.5, 0, 1))
fr = bp_tv(n(sec), 2200 + 1600 * spd, 2.2) * e * (1 + 0.25 * ctrl(sec, 25))
fr += bp(n(sec), 600, 2000) * e * 0.25
fr += grains(sec, 120, 2500, 8000, 0.25) * e
ts = t_axis(0.08)
place(fr, bp(n(0.08), 1000, 6000) * np.exp(-ts * 45) * np.minimum(ts / 0.003, 1), 0.49, 0.6)  # il foglio esce dalla busta
x = np.stack([fr * curve(tt, [(0, 0.8), (sec, 1.15)]), fr * curve(tt, [(0, 1.15), (sec, 0.8)])], axis=1)
out_ww("paper_pull.wav", trim(room(x, 0.25, 0.12, 19436, damp=6000), 0.6, 0.06), -21)

# ------------------------------------------------------------------ FLASH A BULBO anni '40: "pomp" morbido + vetro che crepita (nessun fischio di carica)
sec = 0.4
tt = t_axis(sec)
x = lp(n(sec), 1600) * np.minimum(tt / 0.002, 1) * np.exp(-tt * 38)                       # la carica di magnesio prende fuoco
x += sine(130 * (1 + 0.8 * np.exp(-tt * 60)), tt) * np.minimum(tt / 0.0015, 1) * np.exp(-tt * 40) * 0.6
x += bp(n(sec), 400, 2500) * np.minimum(tt / 0.003, 1) * np.exp(-tt * 25) * 0.3
place(x, hp(n(0.003), 2000) * env_exp(0.003, 1200), 0.0, 0.4)                              # contatto
for _ in range(22):                                                                        # vetro della lampadina che crepita scaldandosi
    at = min(0.01 + abs(rng.normal(0, 0.09)), sec - 0.01)
    k = int(rng.uniform(0.0004, 0.002) * SR) + 3
    place(x, hp(rng.standard_normal(k + 64), rng.uniform(3000, 6000))[:k] * np.hanning(k), at, rng.uniform(0.12, 0.5) * np.exp(-at * 6))
out_ww("flashbulb.wav", trim(room(stereo(x, 0, 4), 0.25, 0.12, 19437), 0.4, 0.08), -18)


# ------------------------------------------------------------------ OTTURATORE CENTRALE: "clic-clac" (apre e chiude), lamelle che girano
def leaf_click(sc=1.0):
    sec = 0.06
    x = np.zeros(int(sec * SR))
    place(x, hp(n(0.0015), 3000) * env_exp(0.0015, 2500), 0.0, 1.0)
    x += modal([rng.uniform(2100, 2400) * sc, rng.uniform(3300, 3800) * sc, rng.uniform(5000, 5600) * sc], [520, 680, 850], [0.4, 0.25, 0.12], sec)
    x += modal([rng.uniform(650, 760) * sc, rng.uniform(1100, 1250) * sc], [170, 240], [0.4, 0.2], sec)    # corpo della fotocamera
    x += lp(n(sec), 1200) * env_exp(sec, 180) * 0.3
    return x


x = np.zeros((int(0.26 * SR), 2))
pl(x, bp(n(0.012), 1500, 7000) * np.hanning(int(0.012 * SR)), 0.0, 0.15)                   # leva di scatto
pl(x, leaf_click(1.0), 0.01, 1.0, -0.05)
pl(x, grains(0.04, 900, 4000, 9000, 0.12), 0.015, 1.0)
pl(x, leaf_click(0.85), 0.01 + rng.uniform(0.045, 0.055), 0.8, 0.05)
out_ww("shutter_click.wav", trim(room(x, 0.2, 0.1, 19438, damp=6000), 0.25, 0.05), -20)

# ------------------------------------------------------------------ CATENA della valigetta: maglie d'acciaio che sbatacchiano (tre strattoni) + lucchetto/manetta che scatta
sec = 0.8
x = np.zeros((int(sec * SR), 2))
for at0, g0, dur in ((0.0, 1.0, 0.3), (0.22, 0.75, 0.25), (0.42, 0.5, 0.25)):
    tg = at0
    while tg < at0 + dur:
        q = (tg - at0) / dur
        link = modal([rng.uniform(1900, 3000), rng.uniform(3200, 4600), rng.uniform(5000, 6800)], [300, 420, 560], [0.5, 0.3, 0.15], 0.03, 0.0)
        link += hp(n(0.03), 3000) * env_exp(0.03, 900) * 0.4
        link += modal([rng.uniform(700, 1100)], [180], [0.2], 0.03)
        pl(x, link, tg, g0 * rng.uniform(0.3, 1.0) * (1 - q) ** 0.7, rng.uniform(-0.4, 0.4))
        tg += rng.exponential(1 / (90 * (1 - q) + 15))
    pl(x, lp(n(0.06), 800) * env_exp(0.06, 70) * 0.6 + modal([rng.uniform(220, 260), rng.uniform(520, 600)], [60, 90], [0.4, 0.2], 0.06), at0 + 0.005, 0.5 * g0, 0.1)  # contro il cuoio
out_ww("chain_rattle.wav", trim(room(x, 0.25, 0.12, 19439, damp=6000), 0.8, 0.1), -19)

x = np.zeros((int(0.22 * SR), 2))
for i, at in enumerate((0.0, 0.012, 0.024)):                                               # denti del cricchetto
    pl(x, modal([rng.uniform(2400, 3000), rng.uniform(4000, 4800)], [700, 900], [0.3, 0.15], 0.015) + hp(n(0.015), 3000) * env_exp(0.015, 1500) * 0.3, at, 0.35 + 0.1 * i)
c = np.zeros(int(0.18 * SR))
place(c, hp(n(0.002), 2500) * env_exp(0.002, 2000), 0.0, 1.0)
c += modal([rng.uniform(1300, 1500), rng.uniform(2200, 2500), rng.uniform(3500, 3900)], [260, 340, 440], [0.55, 0.35, 0.18], 0.18)
c += modal([rng.uniform(420, 480), rng.uniform(850, 950)], [90, 130], [0.4, 0.2], 0.18)    # corpo d'acciaio
c += lp(n(0.18), 900) * env_exp(0.18, 120) * 0.4
pl(x, c, 0.04, 1.0)                                                                        # scatto della chiusura
out_ww("lock_click.wav", trim(room(x, 0.2, 0.1, 19440, damp=4000), 0.2, 0.04), -19)


# ------------------------------------------------------------------ VALIGETTA DI CUOIO: due fermagli d'ottone che scattano (sinistra, poi destra)
def latch(sc):
    sec = 0.2
    ts = t_axis(sec)
    x = np.zeros(len(ts))
    place(x, hp(n(0.002), 2500) * env_exp(0.002, 2000), 0.0, 1.0)                          # molla che scatta
    x += modal([rng.uniform(1700, 1950) * sc, rng.uniform(2900, 3300) * sc, rng.uniform(4400, 5000) * sc], [300, 380, 480], [0.5, 0.3, 0.15], sec)  # piastrina d'ottone
    x += modal([rng.uniform(620, 720) * sc, rng.uniform(1150, 1300) * sc], [120, 170], [0.45, 0.25], sec)
    x += lp(n(sec), 700) * np.minimum(ts / 0.001, 1) * np.exp(-ts * 55) * 0.7              # cuoio della valigetta
    x += sine(150 * sc * (1 + 0.4 * np.exp(-ts * 90)), ts) * np.exp(-ts * 45) * 0.4
    return x


x = np.zeros((int(0.42 * SR), 2))
pl(x, latch(1.0), 0.0, 1.0, -0.35)
pl(x, latch(0.94), rng.uniform(0.12, 0.14), 0.9, 0.35)
pl(x, creak(0.12, (240, 430, 700), (30, 50)), 0.2, 0.25, 0.1)                              # il coperchio si alza un poco
out_ww("briefcase_latch.wav", trim(room(x, 0.25, 0.12, 19441, damp=4000), 0.4, 0.06), -18)

# ------------------------------------------------------------------ CASSETTO D'ACCIAIO dell'obitorio: sgancio, scorre sulle guide a sfere, si ferma con un tonfo (sala piastrellata)
sec = 1.2
x = np.zeros((int(sec * SR), 2))
unl = modal([rng.uniform(900, 1000), rng.uniform(1600, 1800), rng.uniform(2500, 2800)], [150, 220, 300], [0.5, 0.3, 0.15], 0.12) + hp(n(0.12), 2500) * env_exp(0.12, 900) * 0.4
unl += modal([rng.uniform(240, 270), rng.uniform(430, 470)], [50, 70], [0.4, 0.25], 0.12)
pl(x, unl, 0.0, 0.7, 0.1)                                                                  # maniglia che sgancia
d = 0.87
tz = t_axis(d)
spd = np.sin(np.pi * np.clip(tz / d, 0, 1)) ** 0.7 * curve(tz, [(0, 0.6), (0.5, 1.0), (d, 0.85)])
pulses = (np.diff(np.floor(np.cumsum(25 + 70 * spd) / SR), prepend=0) > 0) * rng.uniform(0.3, 1.0, len(tz))
rail = reson(pulses, rng.uniform(320, 360), 3) * 4 + reson(pulses, rng.uniform(700, 780), 3) * 3 + reson(pulses, rng.uniform(1300, 1500), 2) * 1.2
roll = rail * spd * 0.5 + grains(d, 600, 1500, 5000, 0.35) * spd                           # sfere nelle guide
roll += lp(n(d), 220) * (1 + 0.4 * ctrl(d, 15)) * spd * 0.9                                # massa del vassoio che rotola
roll += bp(n(d), 1500, 5000) * spd * 0.06
pl(x, roll, 0.08, 1.0, -0.15, 6)
pl(x, steel_clunk(0.25, 1.0), 0.95, 1.1, 0.1)                                              # fine corsa
for at, g in ((0.975, 0.18), (1.01, 0.1)):                                                 # il vassoio sbatacchia
    pl(x, modal([rng.uniform(500, 650), rng.uniform(1100, 1300)], [110, 170], [0.4, 0.2], 0.08) + hp(n(0.08), 2000) * env_exp(0.08, 800) * 0.3, at, g, 0.15)
out_ww("drawer_steel.wav", trim(room(x, 0.5, 0.28, 19442, damp=3500), 1.2, 0.12), -17)


# ------------------------------------------------------------------ TELEFONO DI BACHELITE: cornetta sollevata (clack di plastica + forcella che scatta), nessuno squillo
def bakelite(sc, sec=0.1):
    c = modal([rng.uniform(700, 820) * sc, rng.uniform(1450, 1650) * sc, rng.uniform(2500, 2900) * sc], [150, 220, 330], [0.6, 0.35, 0.18], sec)
    return c + hp(n(sec), 2000) * env_exp(sec, 900) * 0.5 + lp(n(sec), 900) * env_exp(sec, 120) * 0.4


x = np.zeros((int(0.42 * SR), 2))
pl(x, bakelite(1.0), 0.0, 1.0, -0.1)                                                       # la cornetta si stacca dalla forcella
sw = modal([rng.uniform(1200, 1400), rng.uniform(2100, 2400)], [380, 480], [0.4, 0.2], 0.04) + hp(n(0.04), 3000) * env_exp(0.04, 1100) * 0.3
pl(x, sw, 0.028, 0.6, 0.05)                                                                # interruttore della forcella che risale
pl(x, bakelite(1.15, 0.06), 0.055, 0.35, 0.15)
d = 0.2
tz = t_axis(d)
pl(x, sweep_lp(bp(n(d), 300, 3000), 2500, 700, 1.0) * np.sin(np.pi * tz / d) ** 1.2 * 0.25, 0.07, 1.0, 0.4, 4)  # la cornetta si allontana
pl(x, grains(0.2, 150, 1500, 5000, 0.12), 0.08, 1.0, 0.3)                                  # cavo telato che striscia
out_ww("phone_pickup.wav", trim(room(x, 0.25, 0.12, 19443, damp=5000), 0.4, 0.06), -19)

# ------------------------------------------------------------------ TELESCRIVENTE: ~10 caratteri/s, selettori + martelletti + albero a camme (nessun tono)
sec = 1.2
x = np.zeros((int((sec + 0.1) * SR), 2))
tc = 0.0
i = 0
while tc < sec - 0.12:
    for j in range(5):                                                                     # i 5 impulsi del codice: scatti piccoli e secchi
        if rng.random() < 0.6:
            s = modal([rng.uniform(1500, 2400), rng.uniform(3000, 4200)], [700, 900], [0.25, 0.12], 0.012) + hp(n(0.012), 2500) * env_exp(0.012, 1600) * 0.3
            pl(x, s, tc + j * 0.0135 + rng.uniform(-0.001, 0.001), rng.uniform(0.25, 0.5), 0.2)
    pl(x, type_key(rng.uniform(0.6, 0.9), i % 7 == 6), tc + 0.072 + rng.uniform(-0.004, 0.004), 0.9, rng.uniform(-0.25, 0.25))
    pl(x, lp(n(0.04), 400) * env_exp(0.04, 90) * 0.5 + modal([rng.uniform(140, 170)], [60], [0.4], 0.04), tc, 0.6)  # albero a camme
    tc += 0.1 * rng.uniform(0.96, 1.04)
    i += 1
tz = np.arange(len(x)) / SR
env = np.clip(tz / 0.03, 0, 1) * np.clip((sec - tz) / 0.1, 0, 1)
mot = lp(rng.standard_normal(len(tz)), 250) * (1 + 0.3 * np.sin(2 * np.pi * 10 * tz)) * 0.25  # motore (rumore, nessun ronzio)
rat = bp(rng.standard_normal(len(tz)), 900, 3500) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 10 * tz))) * 0.08
pl(x, (mot + rat) * env, 0.0, 1.0, 0.0, 6)
out_ww("teletype.wav", trim(room(x, 0.3, 0.15, 19444, damp=4500), 1.2, 0.08), -19)

# ------------------------------------------------------------------ RADIO A ONDE CORTE: raffica di scariche (banda AM che ondeggia) + coda dello squelch (nessun fischio)
sec = 0.8
tt = t_axis(sec)
close = 0.58
on = np.clip(tt / 0.004, 0, 1) * np.clip((close - tt) / 0.006, 0, 1)
st = bp_tv(n(sec), 1100 * (1 + 0.25 * ctrl(sec, 3)), 2.4) * (0.7 + 0.3 * np.abs(ctrl(sec, 12)))   # fruscio che ondeggia (fading)
st = st / np.std(st) + hp(lp(n(sec), 4500), 300) * 0.25 * (1 + 0.3 * ctrl(sec, 20))
cr = np.zeros(len(tt))
tg = 0.0
while tg < close:                                                                          # scariche atmosferiche
    k = int(rng.uniform(0.0003, 0.003) * SR) + 3
    place(cr, bp(rng.standard_normal(k + 64), 400, 5000)[:k] * np.hanning(k), tg, rng.lognormal(-0.5, 0.7))
    tg += rng.exponential(1 / 90)
y = (st * 0.5 + cr * 0.5) * on
place(y, hp(n(0.004), 1500) * env_exp(0.004, 900), 0.0, 0.5)                              # lo squelch si apre
tq = t_axis(0.13)
tail = hp(n(0.13), 700) * np.clip(tq / 0.002, 0, 1) * np.clip((0.13 - tq) / 0.012, 0, 1) * (1 - 0.4 * tq / 0.13)
place(y, tail * 0.7, close - 0.003)                                                        # "pssht": la portante cade, lo squelch si richiude
place(y, lp(n(0.01), 2000) * env_exp(0.01, 500), close + 0.127, 0.25)
y = hp(lp(y, 5000), 250)                                                                   # banda di un ricevitore a valvole
out_ww("radio_burst.wav", trim(room(stereo(y, 0, 3), 0.15, 0.08, 19445), 0.8, 0.06), -20)


# ------------------------------------------------------------------ PASSAGGI: furgone anni '40 di notte, carro armato (sinistra → destra)
def engine(sec, f_fire, cyl=4, rough=0.25, cut=800):
    """Motore a scoppio: un "soffio" filtrato per ogni accensione (uno diverso per cilindro), irregolare, marmitta."""
    ts = t_axis(sec)
    f = f_fire * (1 + 0.012 * ctrl(sec, 1.5))
    k = np.floor(np.cumsum(f) / SR).astype(int)
    hit = np.diff(k, prepend=k[0]) > 0
    g = 1 + rough * rng.standard_normal(k.max() + 2)
    y = np.zeros(len(ts))
    for c_ in range(cyl):
        pulses = (hit & (k % cyl == c_)) * g[k]
        ker = lp(rng.standard_normal(int(0.02 * SR)), rng.uniform(500, 900)) * env_exp(0.02, rng.uniform(180, 260))
        y += fftconvolve(pulses, ker)[: len(ts)]
    y = reson(y, rng.uniform(95, 115), 1.5) * 2 + reson(y, rng.uniform(220, 260), 2.5) * 1.2 + y * 0.4
    return lp(y, cut)


def pass_by(src, t0, v, d, pad=0.2, c=343.0):
    """Sorgente che passa da sinistra a destra: ritardo di propagazione (doppler vero), 1/r, l'aria smorza gli acuti, pan.
    src comincia pad secondi prima del file."""
    N = len(src) - int(pad * SR)
    tt = np.arange(N) / SR
    xp = v * (tt - t0)
    r = np.sqrt(xp ** 2 + d ** 2)
    y = np.interp((tt + pad - (r - d) / c) * SR, np.arange(len(src)), src)
    near = d / r
    y = lp_tv(y, 700 + 5000 * near ** 2) * near
    pan_c = 0.85 * xp / r
    return np.stack([y * np.sqrt((1 - pan_c) / 2), y * np.sqrt((1 + pan_c) / 2)], axis=1) * 1.414


S = 3.2
eng = engine(S, 62, 4, 0.3, 750)
tires = bp(n(S), 250, 2200) * (1 + 0.3 * ctrl(S, 8))                                       # gomme sull'asfalto bagnato
body = grains(S, 60, 600, 3000, 0.6)                                                       # carrozzeria e carico che sbatacchiano
rum = lp(n(S), 120)
src = eng / np.std(eng) + tires / np.std(tires) * 0.35 + body / (np.std(body) + 1e-9) * 0.12 + rum / np.std(rum) * 0.3
y = room(pass_by(src, 1.5, 14.0, 5.0), 0.6, 0.12, 19446, damp=3000)                       # muri della strada
out_ww("van_pass.wav", trim(y, 3.0, 0.5), -18, fi=0.35, fo=0.5)

S = 2.7
eng = engine(S, 48, 6, 0.4, 500)                                                           # diesel: più grave e ruvido
ph = np.cumsum(np.full(int(S * SR), 48.0)) / SR
knock = bp(n(S), 900, 3000) * np.abs(np.sin(np.pi * ph)) ** 4                              # battito del diesel (rumore modulato)
trk = np.zeros(int(S * SR))
tc = 0.0
while tc < S - 0.3:                                                                        # maglie dei cingoli sulla ruota motrice
    cl = modal([rng.uniform(240, 330), rng.uniform(560, 760), rng.uniform(1050, 1400), rng.uniform(1800, 2400)], [40, 65, 140, 220], [1.0, 0.7, 0.4, 0.2], 0.25, 0.0)
    cl += bp(n(0.25), 600, 4000) * env_exp(0.25, 250) * 0.6 + lp(n(0.25), 300) * env_exp(0.25, 50) * 0.5
    place(trk, cl, tc, rng.uniform(0.4, 1.0) * (1.4 if rng.random() < 0.15 else 1.0))
    tc += rng.uniform(0.045, 0.085)
ground = lp(n(S), 90) * (1 + 0.3 * ctrl(S, 4))
src = eng / np.std(eng) + knock / np.std(knock) * 0.12 + trk / np.std(trk) * 0.6 + ground / np.std(ground) * 0.6
y = room(pass_by(src, 1.25, 7.0, 6.0), 0.6, 0.12, 19447, damp=2500)
out_ww("tank_rumble.wav", trim(y, 2.5, 0.45), -17, fi=0.3, fo=0.45)

# ------------------------------------------------------------------ ARGANO DEL PORTO: innesto, cricchetto, cavo che cigola, tamburo che gira, fermo
sec = 1.6
x = np.zeros((int(sec * SR), 2))
pl(x, steel_clunk(0.25, 1.6) * 0.5, 0.0, 0.8, -0.2)                                        # innesto
tc = 0.08
while tc < 1.38:
    q = (tc - 0.08) / 1.3
    ck = modal([rng.uniform(850, 1050), rng.uniform(1500, 1800), rng.uniform(2400, 2900)], [140, 200, 280], [0.6, 0.35, 0.18], 0.06)
    ck += hp(n(0.06), 2000) * env_exp(0.06, 700) * 0.4
    ck += modal([rng.uniform(200, 240), rng.uniform(370, 420)], [45, 65], [0.5, 0.3], 0.06)  # ruota dentata pesante
    pl(x, ck, tc, rng.uniform(0.7, 1.0), -0.15)
    tc += 1 / (11 + 3 * np.sin(np.pi * q)) * rng.uniform(0.93, 1.07)
pl(x, creak(1.25, (210, 390, 640), (18, 34), 0.8), 0.15, 0.5, 0.25, 5)                     # cavo d'acciaio che si tende
pl(x, creak(0.5, (260, 470, 780), (25, 45), 0.8), 0.6, 0.35, 0.3)
tz = t_axis(1.35)
drum = lp(n(1.35), 180) * np.clip(tz / 0.15, 0, 1) * np.clip((1.35 - tz) / 0.15, 0, 1) * (1 + 0.3 * ctrl(1.35, 6)) * 0.6
pl(x, drum, 0.05, 1.0, 0.0, 8)                                                             # tamburo che gira
pl(x, grains(1.25, 120, 600, 2500, 0.25) * np.clip(t_axis(1.25) / 0.1, 0, 1), 0.15, 1.0, 0.2)  # fune di canapa sul tamburo
pl(x, steel_clunk(0.18, 1.3) * 0.4, 1.4, 1.0, -0.1)                                        # fermo
out_ww("winch.wav", trim(room(x, 0.6, 0.15, 19448, damp=3000), 1.6, 0.12), -18)


# ------------------------------------------------------------------ BIDONE D'ACCIAIO posato sul ponte: tonfo metallico profondo, risonanza cortissima, si riassesta
def canister(sec, sc=1.0):
    ts = t_axis(sec)
    c = modal([f * sc for f in (96, 158, 236, 330, 468, 655, 905)], [22, 27, 33, 42, 55, 70, 95], [1.0, 0.8, 0.65, 0.5, 0.35, 0.22, 0.12], sec, 0.04)
    c += sine(48 * (1 + 0.6 * np.exp(-ts * 50)), ts) * np.minimum(ts / 0.002, 1) * np.exp(-ts * 12) * 1.3  # massa sul ponte
    c += lp(n(sec), 260) * np.minimum(ts / 0.002, 1) * np.exp(-ts * 22) * 1.2              # lamiera del ponte
    c += bp(n(sec), 400, 3500) * env_exp(sec, 140) * 0.6
    place(c, hp(n(0.003), 2000) * env_exp(0.003, 1200), 0.0, 0.5)
    return lp(c, 5000)


x = np.zeros((int(0.85 * SR), 2))
pl(x, canister(0.8), 0.0, 1.0, 0.0, 3)
pl(x, canister(0.4, 1.06), 0.11, 0.28, 0.1)
pl(x, canister(0.3, 0.97), 0.19, 0.1, -0.05)
out_ww("metal_thud.wav", trim(room(x, 0.5, 0.12, 19449, damp=2500), 0.8, 0.15), -15)

# ------------------------------------------------------------------ GHIACCIO SECCO: il coperchio si stacca, il gas esce soffiando, la nebbia scivola
sec = 1.6
tt = t_axis(sec)
x = np.zeros((len(tt), 2))
pl(x, lp(n(0.05), 900) * env_exp(0.05, 90) + bp(n(0.05), 1000, 5000) * env_exp(0.05, 400) * 0.4, 0.0, 0.8)  # guarnizione che cede
pres = np.clip((tt - 0.01) / 0.03, 0, 1) * (0.35 + 0.65 * np.exp(-tt * 2.2)) * np.clip((sec - tt) / 0.35, 0, 1)
for c in range(2):
    hiss = (hp(n(sec), 2500) * 0.7 + bp(n(sec), 1200, 6000) * 0.5) * (1 + 0.35 * ctrl(sec, 25))
    fog = bp_tv(n(sec), 900 * 0.55 ** (tt / sec) * (1 + 0.1 * ctrl(sec, 2)), 2.0) * (1 + 0.3 * ctrl(sec, 6)) * 0.6
    x[:, c] = (hiss + fog) * pres
x += stereo(grains(sec, 250, 700, 3000, 0.25, 1.5, 0.001, 0.004) * pres, 0, 4)              # il ghiaccio che sublima borbotta
x += stereo(lp(n(sec), 300) * pres * 0.3, 0, 7)
out_ww("ice_hiss.wav", trim(room(x, 0.35, 0.15, 19450, damp=5000), 1.6, 0.25), -19)

# ------------------------------------------------------------------ SOTTOMARINO IN IMMERSIONE: valvole, aria che esce dagli sfiati, bolle grosse, l'acqua si richiude sopra
sec = 3.0
tt = t_axis(sec)
x = np.zeros((len(tt), 2))
pl(x, steel_clunk(0.3, 1.4), 0.0, 0.5, -0.2)                                                # valvole degli sfiati
pl(x, steel_clunk(0.3, 1.25), 0.06, 0.4, 0.25)
roar_env = np.clip((tt - 0.03) / 0.08, 0, 1) * curve(tt, [(0, 1.0), (0.4, 1.0), (1.6, 0.45), (2.4, 0.15), (3.0, 0.0)])
for c in range(2):
    r_ = bp_tv(n(sec), 1600 * curve(tt, [(0, 1.0), (1.0, 0.8), (3.0, 0.45)]) * (1 + 0.15 * ctrl(sec, 8)), 2.6)
    x[:, c] += r_ / np.std(r_) * (1 + 0.3 * ctrl(sec, 18)) * roar_env * 0.6
w = lp(n(sec), 220)
x += stereo(w / np.std(w) * roar_env * 0.5, 0, 9)                                          # acqua che entra nelle casse
tg = 0.25
while tg < 2.5:                                                                            # bolle grosse che salgono lungo lo scafo
    f0 = rng.uniform(90, 380) if rng.random() < 0.75 else rng.uniform(380, 650)
    pl(x, bubble(f0, rng.uniform(0.04, 0.09) * (300 / f0) ** 0.3), tg, rng.uniform(0.1, 0.35) * curve([tg], [(0, 1.0), (1.2, 1.0), (2.5, 0.3)])[0], rng.uniform(-0.6, 0.6))
    tg += rng.exponential(1 / 22)
tw = t_axis(0.9)
wh = sweep_lp(n(0.9), 1800, 250, 0.8) * np.clip(tw / 0.08, 0, 1) * np.exp(-tw * 3.5)
wh += lp(n(0.9), 150) * np.clip(tw / 0.05, 0, 1) * np.exp(-tw * 3) * 1.2
pl(x, wh, 1.9, 0.9, 0.0, 6)                                                                # il mare si richiude sopra la torretta
out_ww("sub_dive.wav", trim(room(x, 0.5, 0.15, 19451, damp=3500), 3.0, 0.5), -16)


# ------------------------------------------------------------------ SOTTOMARINO IN EMERSIONE: lo scafo rompe la superficie, l'acqua scroscia giù dai fianchi, spruzzi
def splash_grains(sec, rate, gmax, decay=0.0, start=0.0):
    """Schizzi: brevi raffiche di rumore a banda casuale (acqua che si rompe), più qualche gocciolina."""
    x = np.zeros(int(sec * SR))
    tg = start
    while tg < sec - 0.04:
        k = int(rng.uniform(0.004, 0.03) * SR)
        lo = rng.uniform(300, 1200)
        place(x, bp(rng.standard_normal(k + 64), lo, lo * rng.uniform(3, 6))[:k] * np.hanning(k), tg, rng.uniform(0.2, 1.0) * gmax * np.exp(-tg * decay))
        if rng.random() < 0.12:
            place(x, bubble(rng.uniform(500, 1100), rng.uniform(0.01, 0.025)), tg, rng.uniform(0.05, 0.2) * gmax * np.exp(-tg * decay))
        tg += rng.exponential(1 / rate)
    return x


sec = 2.5
tt = t_axis(sec)
x = np.zeros((len(tt), 2))
env = curve(tt, [(0, 0.0), (0.45, 1.0), (0.7, 0.8), (1.5, 0.45), (2.5, 0.0)]) ** 1.2
fc = curve(tt, [(0, 300), (0.45, 1800), (1.2, 1200), (2.5, 800)])
for c in range(2):
    r_ = bp_tv(n(sec), fc * (1 + 0.1 * ctrl(sec, 4)), 2.5)
    x[:, c] = r_ / np.std(r_) * env * (1 + 0.3 * ctrl(sec, 12)) * 0.5
    sp = splash_grains(sec, 220, 1.0, 0.0, 0.3)
    x[:, c] += sp / (np.std(sp) + 1e-9) * curve(tt, [(0, 0), (0.35, 0), (0.5, 1.0), (1.4, 0.5), (2.5, 0)]) * 0.35
spray = hp(n(sec), 3500) * curve(tt, [(0, 0), (0.4, 0.2), (0.6, 1.0), (1.0, 0.5), (2.2, 0)]) * (1 + 0.4 * ctrl(sec, 30))
x += stereo(spray / np.std(spray) * 0.18, 0, 5)
lo_ = lp(n(sec), 250) * curve(tt, [(0, 0), (0.45, 1.0), (1.0, 0.5), (2.5, 0)])
x += stereo(lo_ / np.std(lo_) * 0.45, 0, 8)                                                # massa d'acqua che si solleva e ricade
out_ww("sub_surface.wav", trim(room(x, 0.5, 0.12, 19452, damp=4000), 2.5, 0.4), -17)

# ------------------------------------------------------------------ TONFO IN MARE: oggetto pesante che scivola e cade (grande) / piccolo tonfo
sec = 1.6
x = np.zeros((int(sec * SR), 2))
d = 0.38
tz = t_axis(d)
pulses = (np.diff(np.floor(np.cumsum(30 + 40 * tz / d + 8 * ctrl(d, 20)) / SR), prepend=0) > 0) * rng.uniform(0.3, 1.0, len(tz))
sl = reson(pulses, 260, 3) * 4 + reson(pulses, 560, 4) * 2.5 + bp(n(d), 500, 3000) * 0.12  # scivola sul legno bagnato
pl(x, sl * np.clip(tz / 0.05, 0, 1) * (0.6 + 0.4 * tz / d), 0.0, 0.6, -0.3)
ti = t_axis(1.2)
imp = lp(n(1.2), 600) * np.minimum(ti / 0.002, 1) * np.exp(-ti * 14) * 1.4                  # tonfo
imp += sine(52 * (1 + 0.7 * np.exp(-ti * 30)), ti) * np.minimum(ti / 0.003, 1) * np.exp(-ti * 9) * 1.2
imp += bp(n(1.2), 500, 6000) * np.minimum(ti / 0.004, 1) * np.exp(-ti * 6) * (0.6 + 0.4 * np.abs(ctrl(1.2, 30))) * 0.8  # corona di spruzzi
pl(x, imp, 0.4, 1.0, 0.05, 5)
for _ in range(14):                                                                        # la cavità d'aria collassa: bolle grosse
    pl(x, bubble(rng.uniform(80, 260), rng.uniform(0.05, 0.12)), 0.45 + abs(rng.normal(0, 0.15)), rng.uniform(0.2, 0.6), rng.uniform(-0.3, 0.3))
for c in range(2):                                                                         # l'acqua ricade, poi gocce
    sp = splash_grains(1.1, 160, 1.0, 3.0)
    place(x[:, c], sp / (np.std(sp) + 1e-9) * 0.12, 0.5)
for _ in range(12):
    at = rng.uniform(0.8, 1.45)
    pl(x, bubble(rng.uniform(600, 1300), rng.uniform(0.012, 0.03)), at, rng.uniform(0.05, 0.15), rng.uniform(-0.7, 0.7))
out_ww("splash_big.wav", trim(room(x, 0.4, 0.12, 19453, damp=4000), 1.6, 0.2), -15)

sec = 0.6
x = np.zeros((int(sec * SR), 2))
ti = t_axis(0.5)
imp = lp(n(0.5), 900) * np.minimum(ti / 0.001, 1) * np.exp(-ti * 30) * 1.0
imp += sine(120 * (1 + 0.6 * np.exp(-ti * 50)), ti) * np.minimum(ti / 0.002, 1) * np.exp(-ti * 25) * 0.6
imp += bp(n(0.5), 800, 6000) * np.minimum(ti / 0.003, 1) * np.exp(-ti * 14) * 0.6
pl(x, imp, 0.0, 1.0, 0.0, 3)
for _ in range(5):
    pl(x, bubble(rng.uniform(250, 600), rng.uniform(0.03, 0.06)), 0.02 + abs(rng.normal(0, 0.06)), rng.uniform(0.15, 0.4), rng.uniform(-0.3, 0.3))
sp = splash_grains(0.45, 120, 1.0, 6.0)
pl(x, sp / (np.std(sp) + 1e-9) * 0.12, 0.05, 1.0, 0.1, 4)
for _ in range(4):
    pl(x, bubble(rng.uniform(700, 1300), rng.uniform(0.012, 0.025)), rng.uniform(0.25, 0.5), rng.uniform(0.05, 0.12), rng.uniform(-0.6, 0.6))
out_ww("splash_small.wav", trim(room(x, 0.3, 0.1, 19454, damp=4500), 0.6, 0.1), -17)

# ------------------------------------------------------------------ ONDA sulla spiaggia: si frange, risale sulla sabbia frizzando, si ritira sui sassolini (one-shot)
sec = 2.5
tt = t_axis(sec)
x = np.zeros((len(tt), 2))
env = curve(tt, [(0, 0), (0.5, 0.35), (0.75, 1.0), (1.0, 0.75), (1.4, 0.45), (2.0, 0.2), (2.5, 0)])
fc = curve(tt, [(0, 500), (0.75, 1800), (1.3, 2600), (2.5, 3200)])
for c in range(2):
    w = bp_tv(n(sec), fc * (1 + 0.1 * ctrl(sec, 3)), 2.8) * (1 + 0.25 * ctrl(sec, 10))
    foam = grains(sec, 900, 2500, 9000, 0.35)                                              # schiuma che frizza
    x[:, c] = w / np.std(w) * env + foam / (np.std(foam) + 1e-9) * curve(tt, [(0, 0), (0.75, 0.15), (1.2, 0.35), (1.8, 0.2), (2.5, 0)])
lo_ = lp(n(sec), 250) * curve(tt, [(0, 0), (0.6, 0.5), (0.8, 1.0), (1.3, 0.3), (2.5, 0)])
x += stereo(lo_ / np.std(lo_) * 0.6, 0, 9)                                                 # l'onda che si frange
tg = 1.35
while tg < 2.35:                                                                           # la risacca trascina i sassolini
    q = (tg - 1.35) / 1.0
    pb = modal([rng.uniform(1500, 2600), rng.uniform(3000, 4500)], [450, 600], [0.4, 0.2], 0.02) + hp(n(0.02), 2500) * env_exp(0.02, 1500) * 0.3
    pl(x, pb, tg, rng.uniform(0.02, 0.07) * np.sin(np.pi * q), rng.uniform(-0.8, 0.8))
    tg += rng.exponential(1 / 45)
out_ww("wave_wash.wav", trim(room(x, 0.5, 0.08, 19455, damp=5000), 2.5, 0.3), -19, fi=0.05)

# ------------------------------------------------------------------ PORTELLO DEL SOTTOMARINO che si chiude: tonfo d'acciaio pesante e smorzato + chiavistelli
x = np.zeros((int(0.55 * SR), 2))
d = 0.06
tz = t_axis(d)
pl(x, sweep_lp(n(d), 200, 900, 1.0) * (tz / d) ** 2 * 0.3, 0.0, 1.0)                        # aria spinta dal portello
ti = t_axis(0.45)
h = modal([rng.uniform(82, 92), rng.uniform(150, 165), rng.uniform(228, 248), rng.uniform(340, 370), rng.uniform(500, 545), rng.uniform(720, 780), rng.uniform(1000, 1080)],
          [18, 24, 30, 40, 52, 68, 95], [1.0, 0.85, 0.7, 0.55, 0.4, 0.25, 0.12], 0.45, 0.02)
h += sine(46 * (1 + 0.6 * np.exp(-ti * 55)), ti) * np.minimum(ti / 0.0015, 1) * np.exp(-ti * 14) * 1.3
h += lp(n(0.45), 350) * np.minimum(ti / 0.001, 1) * np.exp(-ti * 28)
h += bp(n(0.45), 600, 4000) * env_exp(0.45, 150) * 0.8
place(h, hp(n(0.003), 1800) * env_exp(0.003, 1300), 0.0, 0.7)
pl(x, lp(h, 5500), 0.06, 1.0, 0.0, 3)
for at, sc in ((0.2, 1.0), (0.29, 1.1)):                                                   # il volantino blocca i chiavistelli
    k_ = modal([rng.uniform(600, 680) * sc, rng.uniform(1100, 1250) * sc, rng.uniform(1800, 2000) * sc], [90, 140, 220], [0.5, 0.3, 0.15], 0.12) + hp(n(0.12), 2000) * env_exp(0.12, 800) * 0.3
    pl(x, k_, at, 0.35, 0.15)
out_ww("hatch_clang.wav", trim(room(x, 0.3, 0.3, 19456, damp=3000), 0.5, 0.1), -15)


# ------------------------------------------------------------------ OROLOGIO che ticchetta veloce: 12 tic-tac in 2 s (scappamento + cassa di legno, niente tono)
def tick_one(tock):
    sec = 0.08
    sc = 0.88 if tock else 1.0
    x = np.zeros(int(sec * SR))
    place(x, hp(n(0.0015), 2500) * env_exp(0.0015, 2500), 0.0, 1.0)
    x += modal([rng.uniform(1700, 1950) * sc, rng.uniform(2800, 3200) * sc], [650, 850], [0.35, 0.18], sec)   # dente dello scappamento
    x += modal([rng.uniform(380, 430) * sc, rng.uniform(720, 800) * sc, rng.uniform(1150, 1300) * sc], [110, 160, 230], [0.5, 0.3, 0.15], sec)  # cassa
    x += lp(n(sec), 1500) * env_exp(sec, 250) * 0.3
    place(x, hp(n(0.001), 3000) * env_exp(0.001, 3000), 0.006, 0.3)                       # rinculo
    return x


x = np.zeros((int(2.0 * SR), 2))
for i in range(12):
    pl(x, tick_one(i % 2 == 1), 0.01 + i * 2.0 / 12 + rng.uniform(-0.003, 0.003), (1.0 if i % 2 == 0 else 0.85) * rng.uniform(0.9, 1.0), -0.08 if i % 2 == 0 else 0.08)
out_ww("tick_fast.wav", trim(room(x, 0.25, 0.12, 19457, damp=5000), 2.0, 0.05), -21)

# ------------------------------------------------------------------ CALENDARIO: pagine che volano via sempre più veloci (9 fogli)
x = np.zeros((int(1.05 * SR), 2))
tc = 0.0
iv = 0.16
for i in range(9):
    dd = max(0.05, iv * 0.9)
    pl(x, page_flick(dd), tc, rng.uniform(0.7, 1.0), 0.35 * (-1) ** i, 3)
    pl(x, bp(n(0.01), 1500, 7000) * env_exp(0.01, 500), tc + dd * 0.1, 0.2, 0.35 * (-1) ** i)  # il foglio si stacca dal blocco
    tc += iv
    iv *= 0.87
out_ww("calendar_flip.wav", trim(room(x, 0.3, 0.12, 19458, damp=5500), 1.0, 0.08), -19)

# ------------------------------------------------------------------ MATITA che schizza veloce sulla carta: tratteggi corti + linee lunghe
sec = 1.2
x = np.zeros((int(sec * SR), 2))
pos = 0.0
k = 0
while pos < 1.08:
    dd = rng.uniform(0.035, 0.07) if rng.random() < 0.6 else rng.uniform(0.12, 0.22)
    ts = t_axis(dd)
    e = np.sin(np.pi * ts / dd) ** 0.6 * (1 + 0.3 * ctrl(dd, 30))                          # pressione
    st = bp(n(dd), 900, 5500) * e * 0.35 + grains(dd, rng.uniform(900, 1600), 1500, 7000, 0.9) * e + lp(n(dd), 500) * e * 0.1
    pl(x, st, pos, rng.uniform(0.6, 1.0), 0.15 * (-1) ** k)
    pos += dd + rng.uniform(0.01, 0.05)
    k += 1
out_ww("pencil_draw.wav", trim(room(x, 0.2, 0.1, 19459, damp=7000), 1.2, 0.05), -22)

# ------------------------------------------------------------------ PROIETTORE: interruttore, il motore prende velocità fino a 24 fotogrammi/s, griffa che sferraglia (sfuma)
sec = 1.5
x = np.zeros((int(sec * SR), 2))
pl(x, modal([rng.uniform(900, 1100), rng.uniform(1700, 1900)], [200, 300], [0.4, 0.2], 0.05) + hp(n(0.05), 2500) * env_exp(0.05, 900) * 0.3, 0.0, 0.6, -0.2)
tc = 0.02
while tc < sec - 0.05:
    p_ = min(tc / 0.6, 1)
    fps = 5 + 19 * p_ ** 1.3
    g = 0.5 + 0.5 * p_
    cl = np.zeros(int(0.03 * SR))
    place(cl, bp(n(0.004), 1500, 7000) * env_exp(0.004, 1500), 0.0, 0.8)
    cl += modal([rng.uniform(1100, 1700), rng.uniform(2300, 3300)], [450, 600], [0.3, 0.15], 0.03)  # griffa che trascina la pellicola
    cl += modal([rng.uniform(260, 340), rng.uniform(520, 640)], [110, 160], [0.35, 0.2], 0.03)   # corpo di ghisa
    pl(x, cl, tc, g * rng.uniform(0.75, 1.0), 0.15)
    pl(x, bp(n(0.006), 800, 4000) * env_exp(0.006, 900) * 0.4, tc + 0.5 / fps, g * 0.5, 0.1)   # otturatore a pale
    tc += 1 / fps * rng.uniform(0.97, 1.03)
tz = t_axis(sec)
spin = np.clip(tz / 0.6, 0, 1)
mot = lp(n(sec), 200) * spin * 0.4 + bp(n(sec), 300, 1500) * spin ** 1.5 * 0.08 * (1 + 0.5 * np.sin(2 * np.pi * np.cumsum(5 + 19 * spin ** 1.3) / SR))
pl(x, mot + grains(sec, 200, 1500, 6000, 0.25) * spin, 0.0, 1.0, 0.0, 6)                   # motore e pellicola nei rulli (niente fischio)
out_ww("projector.wav", trim(room(x, 0.35, 0.15, 19460, damp=4500), 1.5, 0.4), -20)

# ------------------------------------------------------------------ DISCO GRAFFIATO (comico): la puntina trascinata avanti, indietro, avanti
sec = 0.5
tt = t_axis(sec)
Ls = 1.5
ts = t_axis(Ls)
music = sum(saw(f, ts, rng.random()) for f in (130.8, 196.0, 261.6)) * 0.25                # "musica" sul disco (accordo grave)
music = lp(music, 1200)
srcr = music + lp(n(Ls), 2500) * 0.3 + bp(n(Ls), 150, 900) * 0.6 + grains(Ls, 40, 1500, 6000, 0.8)
spd = curve(tt, [(0, 0.0), (0.03, 3.5), (0.11, 2.0), (0.15, -2.8), (0.25, -0.5), (0.28, 2.6), (0.38, 0.6), (0.43, 0.0), (0.5, 0.0)])
y = np.interp(0.4 * SR + np.cumsum(spd), np.arange(len(srcr)), srcr)
fric = bp_tv(n(sec), 700 + 900 * np.abs(spd), 2.0) * np.abs(spd) * 0.25                    # puntina che sfrega nel solco
y = (y + fric) * np.clip(np.abs(spd), 0, 1) ** 0.7
place(y, lp(n(0.03), 600) * env_exp(0.03, 120), 0.44, 0.2)                                 # puntina sollevata
out_ww("record_scratch.wav", trim(room(stereo(hp(y, 80), 0, 3), 0.2, 0.08, 19461), 0.5, 0.05), -17)

# ------------------------------------------------------------------ ARTIGLIERIA LONTANA: boato + rombo lungo che rotola tra le colline
x = cannon(2.5, 1.4)
ti = t_axis(2.5)
roll = lp(n(2.5), 110) * np.minimum(ti / 0.03, 1) * np.exp(-ti * 1.3) * (1 + 0.5 * ctrl(2.5, 3))
x = x + roll / np.std(roll) * np.std(x) * 0.8 + sine(32 * (1 + 0.3 * np.exp(-ti * 20)), ti) * np.minimum(ti / 0.004, 1) * np.exp(-ti * 6) * 0.6
out_ww("boom_far.wav", trim(reverb(hp(x, 25), 2.5, 0.35, 19462, damp=900), 2.5, 0.6), -16)

# ------------------------------------------------------------------ ESPLOSIONE VICINA: colpo grave e secco + pioggia di terra e sassi
sec = 2.0
tt = t_axis(sec)
x = np.zeros((len(tt), 2))
ti = t_axis(1.6)
b = sine(44 * (1 + 1.8 * np.exp(-ti * 28)), ti) * np.minimum(ti / 0.001, 1) * np.exp(-ti * 5) * 1.5
b += lp(n(1.6), 900) * np.minimum(ti / 0.0008, 1) * np.exp(-ti * 16) * 1.4
b += bp(n(1.6), 1000, 7000) * np.minimum(ti / 0.0005, 1) * np.exp(-ti * 35) * 0.8
b += lp(n(1.6), 150) * np.minimum(ti / 0.01, 1) * np.exp(-ti * 2.5) * (1 + 0.4 * ctrl(1.6, 5))
pl(x, np.tanh(b * 1.8) / 1.8, 0.0, 1.0, 0.0, 4)
tg = 0.12
while tg < 1.7:                                                                            # detriti
    q = (tg - 0.12) / 1.6
    if rng.random() < 0.3:
        s = modal([rng.uniform(900, 1800), rng.uniform(2000, 3500)], [250, 380], [0.5, 0.25], 0.04) + hp(n(0.04), 2000) * env_exp(0.04, 700) * 0.5 + lp(n(0.04), 600) * env_exp(0.04, 150) * 0.4
    else:
        k = int(rng.uniform(0.004, 0.02) * SR)
        s = lp(bp(rng.standard_normal(k + 64), 300, 3000), 2500)[:k] * np.hanning(k)
    pl(x, s, tg, rng.uniform(0.1, 0.5) * (1 - q) ** 1.2 * min(1, (tg - 0.1) / 0.2), rng.uniform(-0.8, 0.8))
    tg += rng.exponential(1 / (60 * (1 - q) + 8))
x += stereo(bp(n(sec), 600, 5000) * curve(tt, [(0, 0), (0.15, 0), (0.3, 0.5), (1.2, 0.25), (2.0, 0)]) * 0.15, 0, 8)  # terra che ricade
out_ww("boom_near.wav", trim(room(x, 0.7, 0.15, 19463, damp=2500), 2.0, 0.35), -14)


# ------------------------------------------------------------------ PEDINE DA WARGAME sulla mappa (legno duro, alcune con base di metallo): un solo "clack"
def token(sc, metal, seed):
    sec = 0.25
    ts = t_axis(sec)
    x = np.zeros(len(ts))
    place(x, hp(n(0.002), 2200) * env_exp(0.002, 1800), 0.0, 0.9)
    x += modal([f * sc for f in (430, 1010, 1850, 2800)], [70, 140, 220, 320], [0.9, 0.45, 0.22, 0.1], sec, 0.04)  # blocchetto di legno duro
    if metal:
        x += modal([rng.uniform(1500, 1700) * sc, rng.uniform(2600, 2900) * sc, rng.uniform(3900, 4300) * sc], [260, 340, 440], [0.35, 0.2, 0.1], sec)  # base di piombo
    x += modal([rng.uniform(130, 150), rng.uniform(300, 340), rng.uniform(560, 620)], [32, 45, 65], [0.6, 0.35, 0.18], sec)  # tavolo
    x += lp(n(sec), 700) * env_exp(sec, 60) * 0.5
    x += sine(150 * sc * (1 + 0.3 * np.exp(-ts * 80)), ts) * np.exp(-ts * 45) * 0.4
    place(x, grains(0.06, 600, 3000, 8000, 0.12, 30), 0.001)                               # la carta della mappa
    return trim(room(x, 0.25, 0.12, seed, damp=6000), sec, 0.04)


out_ww("token_place.wav", token(1.0, True, 19464), -19)
for k, (sc, metal) in enumerate(((0.94, True), (1.07, False), (0.98, False))):
    out_ww(f"token_{k + 1}.wav", token(sc, metal, 19465 + k), -19)

# ------------------------------------------------------------------ PUGNO SUL TAVOLO DELLE MAPPE: tonfo grande + pedine che sobbalzano e ricadono
sec = 0.6
x = np.zeros((int(sec * SR), 2))
ti = t_axis(0.5)
f_ = sine(68 * (1 + 0.5 * np.exp(-ti * 50)), ti) * np.minimum(ti / 0.003, 1) * np.exp(-ti * 16) * 1.3   # pugno: massa morbida
f_ += lp(n(0.5), 350) * np.minimum(ti / 0.003, 1) * np.exp(-ti * 30) * 1.2
f_ += bp(n(0.5), 300, 2500) * np.minimum(ti / 0.002, 1) * np.exp(-ti * 80) * 0.5           # pelle sul legno
f_ += modal([rng.uniform(92, 104), rng.uniform(205, 230), rng.uniform(370, 410), rng.uniform(590, 650), rng.uniform(900, 980)], [16, 24, 34, 48, 70], [0.9, 0.7, 0.5, 0.3, 0.15], 0.5)  # tavolo grande
pl(x, np.tanh(f_ * 1.4), 0.0, 1.0, 0.0, 3)
for i in range(10):
    at = rng.uniform(0.004, 0.03) if i < 4 else rng.uniform(0.08, 0.3)                     # sobbalzano insieme, poi ricadono a caso
    sc_ = rng.uniform(0.8, 1.3)
    tk = modal([rng.uniform(600, 900) * sc_, rng.uniform(1400, 2000) * sc_, rng.uniform(2600, 3400) * sc_], [120, 200, 300], [0.5, 0.3, 0.12], 0.06) + hp(n(0.06), 2500) * env_exp(0.06, 1100) * 0.4
    pl(x, tk, at, rng.uniform(0.12, 0.35) * np.exp(-(at - 0.03) * 3), rng.uniform(-0.7, 0.7))
out_ww("fist_slam.wav", trim(room(x, 0.35, 0.18, 19468, damp=4500), 0.6, 0.1), -15)

# ------------------------------------------------------------------ SCALPELLO SULLA PIETRA: 8 colpi di mazzuolo, schegge e polvere
sec = 1.5
x = np.zeros((int(sec * SR), 2))
tc = 0.02
for i in range(8):
    f_ = rng.uniform(0.7, 1.0)
    t_ = np.zeros(int(0.25 * SR))
    place(t_, hp(n(0.002), 2500) * env_exp(0.002, 2200), 0.0, 1.0)
    t_ += modal([rng.uniform(1800, 2200), rng.uniform(3000, 3500), rng.uniform(4600, 5300)], [280, 380, 500], [0.45, 0.3, 0.15], 0.25)  # mazzuolo sullo scalpello (la mano smorza)
    t_ += modal([rng.uniform(170, 200), rng.uniform(400, 460), rng.uniform(800, 900)], [55, 80, 120], [0.5, 0.3, 0.15], 0.25)  # blocco di pietra
    t_ += bp(n(0.25), 1200, 6000) * env_exp(0.25, 110) * 0.6                               # la punta morde la pietra
    t_ += lp(n(0.25), 500) * env_exp(0.25, 60) * 0.4
    pl(x, t_, tc, f_, -0.1)
    pl(x, grains(0.25, 400, 2500, 8000, 0.3, 10), tc + 0.005, f_, 0.15, 4)                 # schegge e polvere
    tc += rng.uniform(0.15, 0.2)
out_ww("chisel.wav", trim(room(x, 0.35, 0.15, 19469, damp=5000), 1.5, 0.12), -19)


# ------------------------------------------------------------------ BATTITO DEL CUORE: lub-dub × 2, molto grave e ovattato
def thump(f0, d):
    ti = t_axis(d)
    y = sine(f0 * (1 + 0.35 * np.exp(-ti * 40)), ti) * np.minimum(ti / 0.008, 1) * np.exp(-ti * 5 / d)
    return y + lp(n(d), 120) * np.minimum(ti / 0.006, 1) * np.exp(-ti * 5 / d) * 0.5


x = np.zeros(int(1.6 * SR))
for b0 in (0.05, 0.82):
    place(x, thump(48, 0.16), b0)
    place(x, thump(62, 0.13), b0 + 0.24, 0.75)
x = lp(np.tanh(x * 2.0), 220)                                                              # armoniche basse: si sente anche dal telefono
out_ww("heartbeat.wav", trim(stereo(x), 1.6, 0.2), -16)

# ------------------------------------------------------------------ IMPATTO DA TRAILER: risucchio al contrario (0 → 0.40 s) + colpo sub esattamente a 0.40 s, coda grave
sec = 2.5
HIT = 0.40
kh = int(HIT * SR)
x = np.zeros((int(sec * SR), 2))
burst = bp(n(0.1), 300, 6000) * np.hanning(int(0.1 * SR))
rv = reverb(burst, 0.6, 1.0, 19470, damp=4000)[:kh][::-1]                                  # coda di riverbero capovolta
p = np.arange(kh) / kh
air = np.stack([bp_tv(n(HIT), 300 * 12 ** (p ** 1.5), 1.8) for _ in range(2)], axis=1) * (p ** 3)[:, None]
sw = rv / (np.abs(rv).max() + 1e-9) + air / (np.abs(air).max() + 1e-9) * 0.5
sw[-int(0.003 * SR):] *= np.linspace(1, 0, int(0.003 * SR))[:, None]
x[:kh] += sw * 0.45
ti = t_axis(sec - HIT)
sub = sine(36 + 80 * np.exp(-ti * 22), ti) * np.minimum(ti / 0.0015, 1) * np.exp(-ti * 2.6)  # sub che scende 116 → 36 Hz
sub = lp(np.tanh(sub * 2.2) / np.tanh(2.2), 160, 4)                                        # pugno, ma nessuna armonica sopra ~200 Hz
low = lp(n(sec - HIT), 400) * np.minimum(ti / 0.001, 1) * np.exp(-ti * 9) * 0.9
low += bp(n(sec - HIT), 100, 900) * np.minimum(ti / 0.001, 1) * np.exp(-ti * 5) * 0.35
crack = bp(n(sec - HIT), 900, 6000) * np.minimum(ti / 0.0005, 1) * np.exp(-ti * 60) * 0.5
place(x, reverb(sub * 1.4 + low + crack, 2.0, 0.35, 19471, damp=700), HIT)
out_ww("boom_sting.wav", trim(x, 2.5, 0.4), -14)

# ------------------------------------------------------------------ PESCE COMICO: "bloop" (bolla che sale) + "gulp" (gola che si chiude)
x = np.zeros(int(0.5 * SR))
place(x, bubble(260, 0.07), 0.02)
place(x, bubble(380, 0.05), 0.1, 0.5)
dd = 0.13
tq = t_axis(dd)
gl = formants_tv(n(dd), [(curve(tq, [(0, 700), (dd, 300)]), 160, 1.0), (curve(tq, [(0, 1300), (dd, 800)]), 220, 0.5)])
gl *= np.minimum(tq / 0.006, 1) * np.exp(-tq * 22)
place(x, gl / np.std(gl) * 0.35, 0.2)
ts = t_axis(0.06)
place(x, sine(150 * (1 + 0.6 * np.exp(-ts * 90)), ts) * np.exp(-ts * 50) * 0.6 + lp(n(0.06), 700) * env_exp(0.06, 90) * 0.3, 0.2)
out_ww("fish_gulp.wav", trim(room(stereo(x), 0.15, 0.08, 19472), 0.5, 0.06), -19)

# ------------------------------------------------------------------ PORTA D'UFFICIO pesante che si chiude con decisione
x = np.zeros((int(0.75 * SR), 2))
d = 0.07
tz = t_axis(d)
pl(x, sweep_lp(n(d), 200, 1200, 1.0) * (tz / d) ** 2 * 0.35, 0.0, 1.0, 0.0, 5)             # aria spinta dalla porta
pl(x, bp(n(0.04), 1500, 5000) * np.sin(np.pi * t_axis(0.04) / 0.04) * 0.15, 0.035, 1.0, 0.2)  # lingua della serratura sulla bocchetta
ti = t_axis(0.6)
door = sine(66 * (1 + 0.5 * np.exp(-ti * 60)), ti) * np.minimum(ti / 0.0015, 1) * np.exp(-ti * 16) * 1.2
door += modal([rng.uniform(105, 118), rng.uniform(230, 255), rng.uniform(400, 440), rng.uniform(630, 690), rng.uniform(950, 1040)], [22, 30, 40, 55, 80], [0.9, 0.7, 0.5, 0.3, 0.15], 0.6)
door += lp(n(0.6), 450) * np.minimum(ti / 0.001, 1) * np.exp(-ti * 30)
door += bp(n(0.6), 600, 4000) * env_exp(0.6, 160) * 0.5
place(door, hp(n(0.003), 2000) * env_exp(0.003, 1400), 0.0, 0.5)
pl(x, door, 0.07, 1.0, 0.0, 2)
pl(x, modal([rng.uniform(1500, 1700), rng.uniform(2500, 2800), rng.uniform(3800, 4200)], [280, 380, 480], [0.45, 0.25, 0.12], 0.05) + hp(n(0.05), 3000) * env_exp(0.05, 1300) * 0.3, 0.085, 0.5, 0.25)  # scatto della serratura
pl(x, modal([rng.uniform(300, 340), rng.uniform(700, 780)], [60, 90], [0.3, 0.15], 0.15) + lp(n(0.15), 800) * env_exp(0.15, 80) * 0.2, 0.13, 0.25, 0.1)  # telaio che vibra
out_ww("heavy_door.wav", trim(room(x, 0.45, 0.25, 19473, damp=4000), 0.7, 0.12), -15)

# ------------------------------------------------------------------ FIAMMIFERO: sfregamento sulla striscia, "fsst" dello zolfo, fiamma che prende e brucia
sec = 0.8
tt = t_axis(sec)
x = np.zeros(len(tt))
d = 0.08
tz = t_axis(d)
place(x, bp(n(d), 1500, 7500) * np.sin(np.pi * tz / d) ** 0.5 * (0.6 + 0.4 * np.abs(ctrl(d, 80))) * 0.5 + grains(d, 2500, 2000, 9000, 0.8) * np.sin(np.pi * tz / d), 0.0)
fl = np.clip((tt - 0.05) / 0.012, 0, 1) * np.exp(-np.maximum(tt - 0.07, 0) * 9)
x += (hp(n(sec), 2000) * 0.6 + bp(n(sec), 700, 4000) * 0.5) * fl * (1 + 0.4 * ctrl(sec, 40))   # lo zolfo si accende
x += lp(n(sec), 500) * np.clip((tt - 0.06) / 0.03, 0, 1) * np.exp(-np.maximum(tt - 0.12, 0) * 4) * 0.6 * (1 + 0.3 * ctrl(sec, 10))  # la fiamma prende
x += grains(sec, 160, 1500, 6000, 0.5, 3, 0.0005, 0.003, start=0.06)                        # crepitio
out_ww("match_strike.wav", trim(room(stereo(x, 0, 3), 0.2, 0.1, 19474, damp=6000), 0.8, 0.2), -19)
print("ok WWII")
