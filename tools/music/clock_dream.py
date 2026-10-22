"""Short "Clock Dream": colonna sonora originale composta sulla timeline (cue della voce).
Sottofondo leggero e misterioso (guida: circa 20 dB sotto la voce, il livello finale si regola in Soundtrack.tsx).
Re minore, 100 BPM. Pizzicato "furtivo" nella realtà, pad e marimba nel sogno, drone ai raggi X,
ticchettio d'orologio che accelera, silenzi netti prima dei climax, crescendo finale e coda che si
riaggancia all'inizio (loop).

Uso:  node tools/export_cues.mjs clock-dream && .venv/bin/python tools/music/clock_dream.py
"""
import json
import pathlib
import subprocess
import sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from dsp import SR, adsr, bp, hp, lp, mtof, reverb, saw, save, sine, sweep_lp, t_axis  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[2]
CUES = json.loads((ROOT / "src" / "videos" / "clock-dream" / "data" / "cues.json").read_text())
C, S, TOTAL = CUES["C"], CUES["S"], CUES["total"]
OUT = ROOT / "public" / "videos" / "clock-dream" / "music.wav"
rng = np.random.default_rng(1975)

N = int(TOTAL * SR)
dry = np.zeros((N + 3 * SR, 2))
wet = np.zeros((N + 3 * SR, 2))
BEAT = 0.6  # 100 BPM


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
# 1) REALTÀ: pizzicato furtivo in ottavi + orologio sui quarti (0 → "weird part")
SNEAK = [[50, 57, 53, 57, 62, 57, 53, 57], [46, 53, 50, 53, 58, 53, 50, 53], [43, 50, 46, 50, 55, 50, 46, 50], [45, 52, 49, 52, 57, 52, 49, 52]]
end1 = C["partEnd"]
t = 0.0
k = 0
while t < end1 - 0.05:
    bar = SNEAK[(k // 8) % 4]
    place(pizz(bar[k % 8]), t, 0.9 if k % 8 == 0 else 0.65, send=0.25, p=0.35 * (1 if k % 2 else -1))
    if k % 2 == 0:
        tick(t, 0.22 if k % 4 else 0.3, low=(k % 4 == 2))
    if k % 8 == 0:
        place(bass(bar[0] - 12, 1.1), t, 0.7, send=0.1)
    t += BEAT / 2
    k += 1
# accento sul "Ten" e sul "weird"
place(marimba(74), C["ten"], 0.5, send=0.4)
place(marimba(81), C["weird"], 0.5, send=0.5)
# silenzio netto prima del sogno (lampadina spenta): niente fino a "Tonight"

# 2) SOGNO: pad + marimba sognante
d0 = C["tonight"]
place(swell(Dm, 0.5), d0 - 0.5, 0.6, send=0.5)
drum(d0, 0.35, pitch=44)
place(pad(Dm + [76], C["doIt"] - d0 + 1.0), d0, 1.0, send=0.55)
place(pad(Bb + [74], C["numbers"] - C["doIt"] + 1.0), C["doIt"], 1.0, send=0.55)
arp([62, 69, 72, 76, 74, 69], d0 + 0.15, C["numbers"], BEAT * 0.5, lambda m: marimba(m, 1.2, 0.8), 0.55, send=0.6)
# i numeri cambiano: pad che si piega verso il basso + note sbagliate
place(pad(Gm + [70], C["hits"] - C["numbers"] - 0.2, bend=0.06), C["numbers"], 1.0, send=0.6)
arp([75, 71, 78, 66, 73, 80, 68], C["numbers"] + 0.1, C["hits"] - 0.45, BEAT * 0.25, lambda m: marimba(m, 0.6, 0.6), 0.5, send=0.6, accel=0.4)
# silenzio di mezzo secondo e poi l'impatto "it hits you"
drum(C["hits"], 1.0, pitch=48)
place(pad(Dmaj + [74, 78], C["sounds"] - C["hits"] + 0.6, att=0.05, bright=1500), C["hits"], 1.1, send=0.55)
arp([62, 66, 69, 74, 78, 81], C["dreaming2"], C["sounds"] - 0.15, BEAT * 0.25, lambda m: marimba(m, 0.8, 0.9), 0.6, send=0.55)
place(bass(38, 2.0), C["hits"], 0.8)
place(bass(43, 1.5), C["know"], 0.6)

# 3) OBIEZIONE: due pizzicati comici
place(pizz(50), C["sounds"] + 0.05, 0.9, send=0.2)
place(pizz(49), C["scifi"] + 0.05, 0.9, send=0.2)

# 4) LABORATORIO 1975: pulsazione grave + pizzicato misterioso
l0 = C["but1975"]
place(swell(Dm, 0.35), l0 - 0.35, 0.5, send=0.5)
drum(C["y1975"], 0.6, pitch=50)
LAB = [[38, 50, 53, 57], [43, 50, 55, 58], [38, 50, 53, 57], [45, 52, 57, 61]]
t = C["y1975"]
k = 0
while t < S["xray"] - 0.1:
    bar = LAB[(k // 8) % 4]
    place(bass(bar[0], 0.28, 0.8), t, 0.55, send=0.1)
    if k % 2 == 1:
        place(pizz(bar[1 + (k // 2) % 3] + 12), t, 0.45, send=0.3, p=0.3)
    t += BEAT / 2
    k += 1
place(pad([50, 57, 62, 65], S["xray"] - C["y1975"], att=1.5, bright=700), C["y1975"], 0.6, send=0.5)
# il messaggio vola: scala che sale insieme alla busta
for i, m in enumerate([62, 65, 69, 72, 74, 77, 81]):
    place(marimba(m, 0.7, 0.8), C["message"] + i * (C["hisDreamEnd"] - C["message"]) / 7, 0.55, send=0.5)

# 5) RAGGI X: drone scuro, battito, colpo sulla paralisi
x0 = S["xray"]
place(drone(38, S["rem"] - x0 + 0.6), x0, 1.2, send=0.4)
place(drone(51, S["rem"] - x0 + 0.6, 0.5), x0, 0.6, send=0.5)
for hb in np.arange(x0 + 0.3, S["rem"] - 0.3, 0.9):
    heart(hb, 0.7)
drum(C["paralyzed"], 0.9, pitch=46)
place(pad([38, 50, 51, 57], 1.6, att=0.02, rel=1.2, bright=900), C["paralyzed"], 0.9, send=0.5)
place(marimba(81, 0.9), C["atonia"], 0.35, send=0.6)
place(pad([62, 69, 74], S["rem"] - C["butEyes"] + 0.4, att=0.6, bright=1800), C["butEyes"], 0.6, send=0.6)

# 6) SINISTRA-DESTRA: colpi di pizzicato sugli scatti, orologio che accelera
for at, m in zip([C["l1"], C["r1"], C["l2"], C["r2"]], [50, 57, 50, 57]):
    place(pizz(m), at, 1.0, send=0.25, p=-0.6 if m == 50 else 0.6)
    place(bass(m - 24, 0.3), at, 0.6)
t = S["rem"]
while t < S["paper"] - 0.05:
    tick(t, 0.24)
    frac = (t - S["rem"]) / (S["paper"] - S["rem"])
    t += BEAT * (1 - 0.6 * frac)

# 7) CARTA DEL POLIGRAFO: ticchettio in sedicesimi + basso, colpo su "caught it"
t = S["paper"]
k = 0
while t < S["lab21"] - 0.05:
    tick(t, 0.2 if k % 4 else 0.28, low=k % 4 == 2)
    if k % 4 == 0:
        place(bass(38 if k % 8 == 0 else 45, 0.25), t, 0.6)
    t += BEAT / 4
    k += 1
drum(C["caught"], 0.7, pitch=52)
place(pad(Dm, 1.2, att=0.02, bright=1300), C["caught"], 0.7, send=0.5)

# 8) LABORATORIO 2021: marimba più luminosa
m0 = S["lab21"]
for chord, a, b in [(F, m0, C["asked"]), (Cc, C["asked"], C["math"]), (Bb, C["math"], C["answered"]), (Dm, C["answered"], C["theirEyes"] + 0.2)]:
    place(pad(chord, b - a + 0.6, att=0.3, bright=1200), a, 0.7, send=0.5)
    place(bass(chord[0], 0.5), a, 0.6)
arp([65, 69, 72, 77, 72, 69], m0 + 0.05, C["theirEyes"] + 0.1, BEAT / 2, lambda m: marimba(m, 0.8, 0.8), 0.5, send=0.45)
place(pad(F + [72], S["timeclock"] - C["theirEyes"] + 0.6, att=0.05, bright=1600), C["theirEyes"] + 0.16, 0.8, send=0.55)

# 9) MARCATEMPO: tic-tac regolare + basso staccato, timbro
t = S["timeclock"]
k = 0
while t < C["clocksOut"] - 0.02:
    tick(t, 0.32, low=k % 2 == 1)
    if k % 2 == 0:
        place(bass(38 if k % 4 == 0 else 45, 0.22), t, 0.6)
    t += BEAT / 2
    k += 1
drum(C["clocksOut"], 0.8, pitch=50)

# 10) CRESCENDO FINALE nel sogno
f0 = S["dreamEyes"]
place(riser(S["loop"] - f0 + 0.1), f0, 0.8, send=0.3)
place(pad(Bb + [74], C["onClock"] - f0 + 0.5, att=0.4, bright=1400), f0, 0.9, send=0.55)
place(pad(A + [76], S["loop"] - C["onClock"] + 0.3, att=0.2, bright=1900), C["onClock"], 1.1, send=0.55)
arp([62, 65, 69, 74, 77, 81], f0 + 0.05, S["loop"], BEAT / 4, lambda m: marimba(m, 0.6, 0.8), 0.5, send=0.5, accel=0.3)

# 11) "SO…": ripresa del pizzicato iniziale (A–C#–E che risolve sul Re della prima battuta, al loop)
for i, m in enumerate([45, 49, 52]):
    place(pizz(m), S["loop"] + 0.15 + i * BEAT / 2, 0.75, send=0.25)
tick(S["loop"] + 0.15, 0.25)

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
