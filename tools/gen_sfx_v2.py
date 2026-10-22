"""Effetti sonori v2: più realistici e curati (passi, ghiaia, tapis roulant, pietra calciata, sedia, pagina,
idee che "scoppiano", dolly zoom, whoosh con effetto doppler e movimento stereo, leva, ronzio elettrico…).

Metodo: sintesi fisica semplificata (impulsi + risonanze modali + rumore granulare), variazioni casuali
per non avere suoni "fotocopia", stanza con prime riflessioni + coda, dissolvenze anti-click.
Regola del canale: niente toni puri acuti e lunghi (vietato il "campanella / TIIINNN").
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
