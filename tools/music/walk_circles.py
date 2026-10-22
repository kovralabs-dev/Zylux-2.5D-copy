"""Short "Walk in Circles": colonna sonora originale composta sulla timeline (cue della voce).
Sottofondo leggero e misterioso (guida: circa 20 dB sotto la voce, il livello finale si regola in Soundtrack.tsx).
Fa maggiore / Re minore, 104 BPM. Tema "camminata": basso pizzicato che cammina (walking bass) e marimba;
tic-tac teso all'inizio, vertigine sul dolly zoom (silenzio), valzer vittoriano per Darwin con ostinato che
accelera nei giri, pad luminoso dentro il cervello, crescendo finale e coda che si riaggancia all'inizio (loop).

Uso:  node tools/export_cues.mjs walk-circles && .venv/bin/python tools/music/walk_circles.py
"""
import json
import pathlib
import subprocess
import sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from dsp import SR, adsr, bp, hp, lp, mtof, reverb, saw, save, sine, sweep_lp, t_axis  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[2]
CUES = json.loads((ROOT / "src" / "videos" / "walk-circles" / "data" / "cues.json").read_text())
C, S, TOTAL = CUES["C"], CUES["S"], CUES["total"]
OUT = ROOT / "public" / "videos" / "walk-circles" / "music.wav"
rng = np.random.default_rng(1859)

N = int(TOTAL * SR)
dry = np.zeros((N + 3 * SR, 2))
wet = np.zeros((N + 3 * SR, 2))
BEAT = 60 / 104  # 104 BPM


def place(x, at, gain=1.0, send=0.3, p=0.0):
    if x.ndim == 1:
        x = np.stack([x * np.sqrt((1 - p) / 2) * 1.414, x * np.sqrt((1 + p) / 2) * 1.414], axis=1)
    i = int(at * SR)
    if i < 0:
        x = x[-i:]
        i = 0
    n = min(len(x), len(dry) - i)
    if n <= 0:
        return
    dry[i:i + n] += x[:n] * gain * (1 - send * 0.5)
    wet[i:i + n] += x[:n] * gain * send


# ------------------------------------------------------------------ STRUMENTI
_cache = {}


def pizz(m, dur=0.7):
    """Pizzicato (Karplus-Strong smorzato)."""
    k = (m, dur)
    if k not in _cache:
        f = mtof(m)
        n = int(SR / f)
        buf = rng.uniform(-1, 1, n)
        o = np.zeros(int(dur * SR))
        for i in range(len(o)):
            o[i] = buf[i % n]
            buf[i % n] = 0.5 * (buf[i % n] + buf[(i + 1) % n]) * 0.985
        t = t_axis(dur)
        _cache[k] = lp(o, 2400) * np.exp(-t * 5) * 0.6
    return _cache[k]


def marimba(m, dur=0.9, vel=1.0):
    t = t_axis(dur)
    f = mtof(m)
    x = sine(f, t) * np.exp(-t * 6) + 0.3 * sine(f * 4, t) * np.exp(-t * 28) + 0.08 * sine(f * 9.9, t) * np.exp(-t * 60)
    x += lp(rng.standard_normal(len(t)), 2000) * np.exp(-t * 200) * 0.05
    return x * np.minimum(t / 0.002, 1) * vel * 0.5


def pad(notes, dur, att=0.8, rel=1.2, bright=1100, bend=0.0):
    t = t_axis(dur)
    o = np.zeros((len(t), 2))
    wob = 1 + 0.003 * np.sin(2 * np.pi * 0.7 * t) - bend * (t / dur)
    for m in notes:
        f = mtof(m)
        for c, dets in enumerate(((-0.12, 0.08), (-0.06, 0.13))):
            for d in dets:
                o[:, c] += saw(f * (1 + d / 100 * 12) * wob, t, rng.random())
    return lp(o, bright) * adsr(len(t), att, 0.4, 0.85, rel)[:, None] / max(len(notes), 1) * 0.45


def bass(m, dur, vel=1.0):
    t = t_axis(dur)
    f = mtof(m)
    x = sine(f, t) + 0.3 * lp(saw(f, t), 350)
    return x * adsr(len(t), 0.004, dur * 0.5, 0.35, 0.05) * vel * 0.6


def tick(at, gain=0.25, low=False):
    t = t_axis(0.07)
    x = (bp(rng.standard_normal(len(t)), 900, 2600) if low else hp(rng.standard_normal(len(t)), 3800)) * np.exp(-t * 130)
    x += sine(1400 if not low else 700, t) * np.exp(-t * 300) * 0.2
    place(x, at, gain, send=0.12, p=0.25)


def drum(at, gain=1.0, pitch=52):
    t = t_axis(1.6)
    x = sine(pitch * (1 + 1.3 * np.exp(-t * 32)), t) * np.exp(-t * 5)
    x += lp(rng.standard_normal(len(t)), 900) * np.exp(-t * 32) * 0.5
    place(np.tanh(x * 1.4) * 0.8, at, gain, send=0.45)


def heart(at, gain=0.6):
    t = t_axis(0.6)
    th = lambda d, a: sine(46, np.maximum(t - d, 0)) * np.exp(-np.maximum(t - d, 0) * 14) * (t >= d) * a
    place(lp(th(0, 1) + th(0.24, 0.7), 160), at, gain, send=0.1)


def drone(m, dur, gain=1.0):
    t = t_axis(dur)
    f = mtof(m)
    x = sine(f, t) + 0.45 * sine(f * 2.004, t) + 0.25 * lp(saw(f * 0.998, t), 280)
    x += lp(hp(rng.standard_normal(len(t)), 40), 200) * 0.3
    return x * adsr(len(t), 0.6, 1, 0.9, 0.8) * 0.22 * gain


def swell(notes, dur, gain=1.0):
    """Pad al contrario che "risucchia" verso un colpo."""
    x = pad(notes, dur, att=0.05, rel=dur * 0.9, bright=1600)
    return x[::-1] * gain


def riser(dur):
    t = t_axis(dur)
    p = t / dur
    x = sum(sine(110 * 2 ** (k + p * 1.2), t) * np.sin(np.pi * ((k + p * 1.2) / 4)) ** 2 for k in range(4))
    x = lp(x, 2200) * 0.22 + sweep_lp(hp(rng.standard_normal(len(t)), 300), 500, 6000, 1.5) * 0.25
    return x * p ** 2


def arp(notes, a, b, step, inst, gain=1.0, send=0.3, accel=0.0, pan_sw=0.3):
    """Arpeggio ciclico tra a e b (accel > 0: le note si avvicinano verso la fine)."""
    t = a
    k = 0
    while t < b - 0.02:
        place(inst(notes[k % len(notes)]), t, gain, send=send, p=pan_sw * (1 if k % 2 else -1))
        frac = (t - a) / max(b - a, 1e-6)
        t += step * (1 - accel * frac)
        k += 1


# accordi (MIDI) in Re minore
Dm = [50, 57, 62, 65, 69]
Bb = [46, 58, 62, 65, 69]
Gm = [43, 55, 58, 62, 67]
A = [45, 57, 61, 64, 69]
F = [41, 57, 60, 65, 69]
Cc = [48, 55, 60, 64, 67]
Dmaj = [50, 57, 62, 66, 69]

# ================================================================== COMPOSIZIONE
Fm = [41, 57, 60, 65, 69]
Gm7 = [43, 58, 62, 65, 69]
Am = [45, 57, 60, 64, 69]
Csus = [48, 55, 60, 65, 67]
Bbmaj = [46, 58, 62, 65, 69]


def walking_bass(a, b, roots, vel=0.8, step=BEAT):
    """Basso che "cammina": 4 note per accordo (radice, terza, quinta, nota di passaggio)."""
    t = a
    k = 0
    while t < b - 0.02:
        r = roots[(k // 4) % len(roots)]
        m = [r, r + 4 if r % 12 in (5, 0, 10) else r + 3, r + 7, r + 9][k % 4]
        place(pizz(m - 12, 0.5), t, vel * (1.0 if k % 4 == 0 else 0.75), send=0.12, p=-0.1)
        t += step
        k += 1


def shaker(a, b, step=BEAT / 2, g=0.12):
    t = a
    k = 0
    while t < b - 0.02:
        x = hp(rng.standard_normal(int(0.05 * SR)), 5000) * np.exp(-t_axis(0.05) * (60 if k % 2 else 90))
        place(x, t, g * (1.2 if k % 2 else 0.8), send=0.1, p=0.4)
        t += step
        k += 1


# 1) BLOCCATA ALLA SCRIVANIA: tic-tac teso su una nota sola + pad scuro
t = 0.0
k = 0
while t < S["crane"] - 0.05:
    tick(t, 0.26, low=k % 2 == 1)
    if k % 2 == 0:
        place(pizz(50 if k % 4 == 0 else 51), t, 0.55, send=0.2)
    t += BEAT
    k += 1
place(pad([38, 50, 53, 57], S["crane"] + 0.5, att=1.0, bright=700), 0.0, 0.7, send=0.5)
place(marimba(74, 0.8), C["hard"], 0.4, send=0.5)

# 2) "WALKING IN CIRCLES": parte il groove della camminata (Fa maggiore)
g0 = S["crane"]
place(swell(Fm, 0.4), g0 - 0.4, 0.5, send=0.5)
walking_bass(g0, C["now"] - 0.15, [41, 46, 48, 41], 0.85)
shaker(g0, C["now"] - 0.15)
arp([65, 69, 72, 77, 72, 69, 67, 72], g0, C["now"] - 0.2, BEAT / 2, lambda m: marimba(m, 0.7, 0.8), 0.45, send=0.4)
place(pad(Fm, C["standUp"] - g0 + 0.5, att=0.3, bright=1300), g0, 0.6, send=0.5)
drum(C["standUp"], 0.6, pitch=55)
for at, m in [(C["five"], 81), (C["noPhone"], 79), (C["solve"] + 0.1, 84)]:
    place(marimba(m, 0.9), at, 0.5, send=0.55)

# 3) "NOW HERE'S THE WEIRD PART": tutto si ferma, solo una vertigine grave (il dolly zoom ha il suo SFX)
place(drone(41, S["study"] - C["now"] + 0.3, 0.8), C["now"], 0.8, send=0.5)

# 4) STUDIO DI STANFORD: il groove riparte e si accende sul "sixty percent"
s0 = S["study"]
walking_bass(s0, S["treadmill"] - 0.1, [41, 45, 46, 48], 0.85)
shaker(s0, S["treadmill"] - 0.1, g=0.14)
arp([72, 77, 81, 77, 74, 79, 84, 79], C["sixty"], S["treadmill"] - 0.15, BEAT / 4, lambda m: marimba(m, 0.5, 0.75), 0.4, send=0.4)
for i, chord in enumerate([Fm, Am, Bbmaj, Csus]):
    place(pad(chord, (S["treadmill"] - s0) / 4 + 0.6, att=0.2, bright=1500), s0 + i * (S["treadmill"] - s0) / 4, 0.6, send=0.5)
drum(C["whileWalking"] + 0.15, 0.8, pitch=50)

# 5) TAPIS ROULANT DAVANTI AL MURO: ostinato meccanico, poi sorpresa
t = S["treadmill"]
k = 0
while t < S["objection"] - 0.05:
    place(pizz([53, 53, 55, 53][k % 4] + 12, 0.35), t, 0.5, send=0.2, p=0.3)
    if k % 2 == 0:
        place(bass(41, 0.25), t, 0.6)
    t += BEAT / 2
    k += 1
place(pad([53, 60, 65, 69, 72], 1.6, att=0.02, bright=1800), C["blank"], 0.8, send=0.55)

# 6) OBIEZIONE: due pizzicati comici
place(pizz(50), C["sounds"] + 0.05, 0.9, send=0.2)
place(pizz(49), C["easy"] + 0.05, 0.9, send=0.2)

# 7) DARWIN: valzer vittoriano (3/4) in Re minore, ostinato che accelera nei giri
d0 = S["darwin"]
place(swell(Gm7, 0.5), d0 - 0.55, 0.5, send=0.6)
bar = BEAT * 3
WALTZ = [[38, 57, 62, 65], [43, 58, 62, 67], [45, 57, 61, 64], [38, 57, 62, 65]]
t = d0
k = 0
while t < S["stoneCam"] - 0.05:
    ch = WALTZ[k % 4]
    place(bass(ch[0], 0.45), t, 0.7)
    place(pizz(ch[1] + 12, 0.4), t + BEAT, 0.45, send=0.3, p=-0.2)
    place(pizz(ch[2] + 12, 0.4), t + 2 * BEAT, 0.45, send=0.3, p=0.2)
    place(marimba(ch[3] + 12, 0.8, 0.7), t, 0.35, send=0.5)
    t += bar
    k += 1
place(marimba(86, 0.8), C["kicking"] + 0.06, 0.45, send=0.5)
# giri in time-lapse: ostinato che accelera fino all'ultima pietra
t = S["stoneCam"]
k = 0
while t < C["count"] - 0.02:
    frac = (t - S["stoneCam"]) / max(0.1, C["count"] - S["stoneCam"])
    place(pizz([62, 65, 69, 74][k % 4], 0.3), t, 0.5, send=0.25)
    t += (BEAT / 2) * (1 - 0.6 * frac)
    k += 1
drum(C["count"] + 0.1, 0.7, pitch=52)
# la pietra colpisce lo schermo: colpo, poi silenzio fino al cervello
drum(S["brain"] - 0.45, 1.0, pitch=46)

# 8) DENTRO IL CERVELLO: pad luminoso (Re lidio) e marimba
b0 = S["brain"]
place(pad([50, 57, 62, 64, 68], S["burst"] - b0 + 0.4, att=0.8, bright=1500), b0 + 0.2, 0.8, send=0.6)
arp([62, 68, 69, 74, 76, 81], C["divergent"], C["hunting"], BEAT / 2, lambda m: marimba(m, 0.8, 0.7), 0.45, send=0.6)
t = C["hunting"]
while t < C["one"] - 0.05:  # la ricerca: una nota che insiste
    place(pizz(69, 0.3), t, 0.45, send=0.4)
    t += BEAT / 2
place(marimba(81, 1.0), C["one"], 0.6, send=0.6)
# "…and starts throwing out dozens": cascata di note + accordo pieno
place(riser(C["throwing"] - S["burst"] + 0.3), S["burst"] - 0.3, 0.6, send=0.3)
arp([74, 78, 81, 86, 81, 78, 83, 88, 76, 80, 85, 90], C["throwing"], S["wheel"] - 0.1, BEAT / 6, lambda m: marimba(m, 0.5, 0.8), 0.45, send=0.5)
drum(C["dozens"], 1.0, pitch=48)
place(pad([38, 50, 57, 62, 66, 69, 74], S["wheel"] - C["dozens"] + 0.8, att=0.02, bright=2000), C["dozens"], 1.0, send=0.55)

# 9) LA LEVA "LEGS": il groove riparte pieno; seduto: resta solo un pad che sfuma lentamente
w0 = S["wheel"]
walking_bass(w0, S["sitDown"], [38, 43, 45, 38], 0.9)
shaker(w0, S["sitDown"], g=0.16)
drum(C["switchOn"], 0.8, pitch=55)
place(pad(Fm, S["sitDown"] - C["switchOn"] + 0.3, att=0.05, bright=1800), C["switchOn"], 0.8, send=0.5)
place(pad([41, 57, 60, 65, 69, 72], S["forward"] - S["sitDown"] + 0.8, att=0.05, rel=2.4, bright=1400), S["sitDown"], 0.9, send=0.6)
for i, m in enumerate([77, 76, 74, 72]):
    place(marimba(m, 1.0, 0.6), S["sitDown"] + 0.5 + i * BEAT * 1.5, 0.35, send=0.6)

# 10) FINALE: groove + riser, accordo pieno su "forward"
f0 = S["forward"]
walking_bass(f0, C["forward"], [41, 46, 48, 41], 0.95)
shaker(f0, C["forward"], g=0.16)
arp([65, 69, 72, 77, 81, 77, 72, 69], f0, C["forward"], BEAT / 4, lambda m: marimba(m, 0.5, 0.8), 0.45, send=0.45, accel=0.25)
place(riser(C["forward"] - f0 + 0.1), f0, 0.7, send=0.3)
drum(C["forward"], 1.0, pitch=50)
place(pad([41, 53, 60, 65, 69, 72, 77], S["loop"] - C["forward"] + 0.3, att=0.02, bright=2000), C["forward"], 1.0, send=0.55)

# 11) "SO…": torna il tic-tac dell'inizio (si riaggancia al loop)
for i in range(2):
    tick(S["loop"] + 0.1 + i * BEAT, 0.26, low=i % 2 == 1)
place(pizz(51), S["loop"] + 0.1 + BEAT, 0.5, send=0.2)

# ------------------------------------------------------------------ MIX
mix = dry + reverb(wet, 2.4, 1.0, 11, damp=3800)[: len(dry)] * 0.8
mix = mix[:N]
mix[-int(0.02 * SR):] *= np.linspace(1, 0, int(0.02 * SR))[:, None]
mix = hp(mix, 35)
tmp = OUT.with_suffix(".raw.wav")
save(tmp, mix, peak=0.9)
# normalizzazione lineare in loudness (EBU R128) a -20 LUFS, senza comprimere i silenzi;
# il livello sotto la voce si regola in Soundtrack.tsx
meas = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(tmp), "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
lufs = float([ln for ln in meas.splitlines() if ln.strip().startswith("I:")][-1].split()[1])
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(tmp), "-af", f"volume={-20 - lufs:.2f}dB,alimiter=limit=0.89:level=false", str(OUT)], check=True)
print(f"loudness {lufs:.1f} LUFS -> -20 LUFS")
tmp.unlink()
print("scritto", OUT)
