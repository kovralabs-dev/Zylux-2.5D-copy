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
