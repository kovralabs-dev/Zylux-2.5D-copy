"""Short "The Eyelash Trap" (Operation Mincemeat, 1943): colonna sonora originale composta sulla timeline (cue della voce).
STILE DEI PRIMI QUATTRO SHORT (quello che piace all'utente, come "Clock Dream"): sintetizzata, leggera e misteriosa.
Re minore, 100 BPM. Pizzicato "furtivo" in crome (Karplus-Strong), ticchettio d'orologio, basso morbido, marimba,
pad caldi, riser; silenzi netti prima dei colpi. Niente campane, niente toni puri acuti lunghi, NIENTE colpi gravi tipo
boato (il vecchio "drum" e il battito non si usano più): i colpi sono pad + marimba + pizzicato + basso.

Forma (sezioni = inquadrature S, accenti = parole C di cues.json):
 1 la spia entra: pizzicato furtivo + orologio, SILENZIO, colpo su "caught"; marimba sognante sulla ciglia
 2 1943 → la valigetta: il furtivo riprende col basso, accenti su timbro, "fool", "dead", catena, "fake"
 3 Huelva: pad luminoso e marimba che sale; spie: una nota di marimba per ogni spia
 4 Marina: pizzicato che cammina, accento sulla cassaforte; Londra: orologio che accelera, accordi sospesi
 5 flashback: pad in Fa maggiore e arpeggio di marimba, cadenza sulla piega
 6 SILENZIO e colpo scuro su "stranger"; il colpo di mano: ticchettio in semicrome + basso, accenti sulle parole
 7 "perfect": due pizzicati comici; ritorno a Londra: riser e orologio che accelera, SILENZIO, colpo su "gone"
 8 telltale: furtivo leggero; Berlino: basso staccato in marcia; lo sguardo: quasi silenzio, marimba sulla ciglia
 9 "So…": pizzicato La–Do#–Mi che risolve sul Re dell'inizio (loop)

Uso:  node tools/export_cues.mjs eyelash && .venv/bin/python tools/music/eyelash.py
"""
import bisect
import json
import pathlib
import subprocess
import sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from dsp import SR, adsr, bp, hp, lp, mtof, reverb, saw, save, sine, sweep_lp, t_axis  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[2]
CUES = json.loads((ROOT / "src" / "videos" / "eyelash" / "data" / "cues.json").read_text())
C, S, TOTAL = CUES["C"], CUES["S"], CUES["total"]
OUT = ROOT / "public" / "videos" / "eyelash" / "music.wav"
rng = np.random.default_rng(1943)

N = int(np.ceil(TOTAL * SR))
dry = np.zeros((N + 3 * SR, 2))
wet = np.zeros((N + 3 * SR, 2))
GATE = np.ones(N + 3 * SR)
CUTS = []
BEAT = 0.6  # 100 BPM


def place(x, at, gain=1.0, send=0.3, p=0.0):
    if x.ndim == 1:
        x = np.stack([x * np.sqrt((1 - p) / 2) * 1.414, x * np.sqrt((1 + p) / 2) * 1.414], axis=1)
    i = int(at * SR)
    if i < 0:
        x = x[-i:]
        i = 0
    n = min(len(x), len(dry) - i)
    k = bisect.bisect_right(CUTS, i)
    if k < len(CUTS):
        n = min(n, CUTS[k] - i)
    if n <= 0:
        return
    dry[i:i + n] += x[:n] * gain * (1 - send * 0.5)
    wet[i:i + n] += x[:n] * gain * send


def silence(a, b, rin=0.012, rout=0.015):
    """Silenzio netto da a a b: niente (né code del riverbero) lo attraversa."""
    i0, i1 = int(round(a * SR)), int(round(b * SR))
    r0, r1 = int(rout * SR), max(1, int(rin * SR))
    GATE[i0:i1 - r1] = 0
    GATE[i0 - r0:i0] = np.minimum(GATE[i0 - r0:i0], np.linspace(1, 0, r0))
    GATE[i1 - r1:i1] = np.minimum(GATE[i1 - r1:i1], np.linspace(0, 1, r1))
    bisect.insort(CUTS, i0)


# ------------------------------------------------------------------ STRUMENTI (gli stessi di Clock Dream)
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


def hit(notes, at, gain=1.0, top=None, low=None, dur=1.4):
    """Colpo SENZA boato: pad con attacco secco + marimba in alto + pizzicato e basso morbido."""
    place(pad(notes, dur, att=0.02, rel=1.0, bright=1500), at, 0.9 * gain, send=0.5)
    if top is not None:
        place(marimba(top, 1.0, 1.0), at, 0.55 * gain, send=0.45)
    place(pizz(notes[0]), at, 0.8 * gain, send=0.25)
    if low is not None:
        place(bass(low, 0.6, 0.9), at, 0.6 * gain, send=0.1)


def sneak(a, b, bars, gain=1.0, ticks=True, bass_on=True, accel=0.0, tick_gain=1.0):
    """Il pizzicato furtivo in crome con l'orologio sui quarti e il basso sul battere."""
    t, k = a, 0
    while t < b - 0.05:
        bar = bars[(k // 8) % len(bars)]
        place(pizz(bar[k % 8]), t, (0.9 if k % 8 == 0 else 0.65) * gain, send=0.25, p=0.35 * (1 if k % 2 else -1))
        if ticks and k % 2 == 0:
            tick(t, (0.22 if k % 4 else 0.3) * tick_gain, low=(k % 4 == 2))
        if bass_on and k % 8 == 0:
            place(bass(bar[0] - 12, 1.1), t, 0.7 * gain, send=0.1)
        frac = (t - a) / max(b - a, 1e-6)
        t += BEAT / 2 * (1 - accel * frac)
        k += 1


# accordi (MIDI) in Re minore
Dm = [50, 57, 62, 65, 69]
Bb = [46, 58, 62, 65, 69]
Gm = [43, 55, 58, 62, 67]
A = [45, 57, 61, 64, 69]
F = [41, 57, 60, 65, 69]
Cc = [48, 55, 60, 64, 67]
SNEAK = [[50, 57, 53, 57, 62, 57, 53, 57], [46, 53, 50, 53, 58, 53, 50, 53], [43, 50, 46, 50, 55, 50, 46, 50], [45, 52, 49, 52, 57, 52, 49, 52]]

# ================================================================== COMPOSIZIONE
# 1) la spia entra di soppiatto; silenzio e colpo su "caught"
sneak(0.0, C["caught"] - 0.12, SNEAK)
silence(C["caught"] - 0.12, C["caught"] - 0.005)
hit(Dm, C["caught"], 1.1, top=74, low=38)
# la ciglia: marimba sognante sul pad
place(pad(Dm + [76], S["year"] - C["caught"] + 0.4, att=0.4, bright=1300), C["caught"] + 0.1, 0.8, send=0.55)
arp([62, 69, 72, 76, 74, 69], C["agents"], C["eyelash"] - 0.05, BEAT * 0.5, lambda m: marimba(m, 1.1, 0.75), 0.5, send=0.6)
place(swell(Dm, 0.45), C["eyelash"] - 0.45, 0.5, send=0.5)
place(marimba(81, 1.2), C["eyelash"], 0.55, send=0.6)
place(marimba(74, 1.2), C["eyelash"], 0.45, send=0.6)
place(bass(38, 1.4), C["eyelash"], 0.6)

# 2) 1943 → la valigetta: il furtivo riprende
y0 = S["year"]
sneak(y0, S["beach"] - 0.1, SNEAK)
place(marimba(74), C["year"], 0.55, send=0.4)
place(pizz(38), C["fool"], 0.9, send=0.2)
place(pizz(37), C["fool"] + BEAT / 2, 0.8, send=0.2)
place(pad([38, 50, 53, 57], 1.2, att=0.05, bright=700), C["dead"], 0.6, send=0.5)
place(marimba(69), C["chained"], 0.5, send=0.4)
place(bass(45, 0.4), C["chained"], 0.6)
place(pizz(57), C["fake"], 0.9, send=0.2)
place(pizz(56), C["fake"] + 0.22, 0.85, send=0.2)
place(marimba(62, 0.9), C["coat"], 0.5, send=0.45)

# 3) Huelva: pad luminoso e marimba che sale; le spie: una nota per spia
b0 = S["beach"]
place(swell(Bb, 0.4), b0 - 0.4, 0.5, send=0.5)
place(pad(Bb + [74], C["spain"] - b0 + 0.5, att=0.3, bright=1500), b0, 0.9, send=0.55)
place(pad(F + [72], S["spies"] - C["spain"] + 0.4, att=0.2, bright=1500), C["spain"], 0.9, send=0.55)
arp([58, 62, 65, 70, 74, 77], b0 + 0.05, S["spies"] - 0.05, BEAT / 4, lambda m: marimba(m, 0.7, 0.75), 0.45, send=0.5)
place(bass(46, 1.0), b0, 0.6)
place(bass(41, 1.0), C["spain"], 0.6)
step = (C["spies2"] - C["country"]) / 6
for i in range(7):
    at = C["country"] + step * i
    place(marimba([62, 65, 69, 70, 69, 65, 74][i], 0.6, 0.9), at, 0.55, send=0.4, p=0.3 * (1 if i % 2 else -1))
    place(pizz([50, 53, 57, 58, 57, 53, 62][i]), at, 0.6, send=0.25)
sneak(S["spies"], S["navy"] - 0.08, [SNEAK[0], SNEAK[3]], gain=0.85, ticks=True)
hit(Dm, C["spies2"], 0.7, top=74)

# 4) Marina spagnola: pizzicato che cammina; Londra: orologio che accelera
WALK = [[50, 57, 53, 57, 55, 58, 57, 61], [46, 53, 50, 53, 45, 52, 49, 52]]
sneak(S["navy"], S["london"] - 0.08, WALK, gain=0.9)
place(marimba(69, 0.8), C["spanish"], 0.45, send=0.4)
hit([45, 57, 61, 64], C["navy"] + 0.45, 0.75, top=73, low=45)
l0 = S["london"]
t = l0
while t < S["plant"] - 0.08:
    tick(t, 0.26)
    frac = (t - l0) / (S["plant"] - l0)
    t += BEAT * (1 - 0.55 * frac)
place(pad(Gm, C["no"] - l0 + 0.4, att=0.5, bright=900), l0, 0.75, send=0.5)
place(pad(A + [67], S["plant"] - C["no"], att=0.4, bright=1000), C["no"], 0.8, send=0.5)
for at, m in ((l0, 43), (C["no"], 45), (C["anyone"], 45)):
    place(bass(m, 0.8), at, 0.6)
place(marimba(70, 0.8), C["idea"], 0.45, send=0.5)
place(marimba(69, 0.8), C["read"], 0.45, send=0.5)

# 5) flashback (Montagu): pad in Fa maggiore e marimba; cadenza sulla piega
f0 = S["plant"]
place(swell(F, 0.4), f0 - 0.4, 0.5, send=0.5)
for chord, a, b in [(F, f0, C["montagu"]), (Bb, C["montagu"], C["one"]), (F, C["one"], C["inside"]), (Cc, C["inside"], C["letter"]), (F, C["letter"], S["stranger"] - 0.15)]:
    place(pad(chord, b - a + 0.6, att=0.3, bright=1200), a, 0.7, send=0.5)
    place(bass(chord[0], 0.5), a, 0.6)
arp([65, 69, 72, 77, 72, 69], f0 + 0.05, S["stranger"] - 0.2, BEAT / 2, lambda m: marimba(m, 0.8, 0.8), 0.5, send=0.45)
place(marimba(84 - 7, 1.0), C["one"], 0.5, send=0.55)
place(marimba(72, 1.0), C["fold"], 0.45, send=0.5)

# 6) "stranger": silenzio e colpo scuro; il colpo di mano a Madrid
silence(C["stranger"] - 0.18, C["stranger"] - 0.005)
place(drone(38, S["slide"] - C["stranger"] + 0.6), C["stranger"], 1.2, send=0.4)
place(pad([38, 50, 51, 57], 1.4, att=0.02, rel=1.0, bright=900), C["stranger"], 0.9, send=0.5)
place(pizz(50), C["stranger"], 0.9, send=0.2)
place(pizz(51), C["stranger"] + 0.3, 0.8, send=0.2)
h0 = S["slide"]
t, k = h0, 0
while t < S["perfect"] - 0.05:
    tick(t, 0.2 if k % 4 else 0.28, low=k % 4 == 2)
    if k % 4 == 0:
        place(bass(38 if k % 8 == 0 else 45, 0.25), t, 0.6)
    if k % 4 == 2:
        place(pizz([62, 65, 64, 61][(k // 4) % 4]), t, 0.5, send=0.25, p=0.3)
    t += BEAT / 4
    k += 1
place(pad([50, 57, 62, 65], S["perfect"] - h0, att=1.0, bright=800), h0, 0.55, send=0.5)
for at, m in ((C["slid"], 74), (C["sealed"], 77), (C["dried"], 74)):
    place(marimba(m, 0.8), at, 0.5, send=0.45)
hit(Dm, C["photographed"], 0.9, top=81, low=38)
hit(Bb, C["soaked"], 0.7, top=74, low=46)
for i, m in enumerate([62, 65, 69, 72, 74, 77]):  # la lettera torna a posto: scaletta che sale
    place(marimba(m, 0.6, 0.85), C["slipped"] + i * 0.07, 0.5, send=0.45)
hit(Dm, C["back"], 0.75, top=74, low=38)

# 7) "perfect": due pizzicati comici; ritorno a Londra: suspense, silenzio, colpo su "gone"
place(pizz(57), C["sounds"], 0.85, send=0.2)
place(pizz(62), C["perfect"], 0.9, send=0.2)
r0 = S["returned"]
gone = C["gone"]
t = r0
while t < gone - 0.4:
    tick(t, 0.26)
    frac = (t - r0) / (gone - r0)
    t += BEAT / 2 * (1 - 0.6 * frac)
place(riser(gone - 0.4 - C["came"]), C["came"], 0.8, send=0.3)
place(pad(Gm, C["came"] - r0 + 0.3, att=0.4, bright=900), r0, 0.7, send=0.5)
place(pad(A + [70], gone - 0.4 - C["came"], att=0.3, bright=1300), C["came"], 0.85, send=0.5)
place(bass(43, 0.8), r0, 0.6)
place(bass(45, 0.8), C["came"], 0.6)
silence(gone - 0.4, gone - 0.005)
hit(Dm + [74], gone, 1.2, top=81, low=38, dur=1.8)
place(marimba(74, 1.2), gone + 0.02, 0.5, send=0.6)

# 8) telltale: furtivo leggero; Berlino: basso staccato in marcia; lo sguardo
sneak(S["telltale"], S["berlin"] - 0.08, SNEAK, gain=0.75, ticks=False)
place(marimba(74, 0.8), C["telltale"], 0.5, send=0.45)
place(marimba(77, 0.8), C["tiny"], 0.45, send=0.45)
place(pizz(57), C["snooping"], 0.85, send=0.2)
place(pizz(62), C["snooping"] + 0.2, 0.85, send=0.2)
t, k = S["berlin"], 0
while t < S["stare"] - 0.08:
    place(bass([38, 45][k % 2], 0.22), t, 0.65, send=0.1)
    tick(t + BEAT / 2, 0.24, low=True)
    if k % 2 == 1:
        place(pizz([62, 61][(k // 2) % 2]), t, 0.5, send=0.25, p=0.3)
    t += BEAT / 2
    k += 1
place(pad(Gm, C["every"] - S["berlin"], att=0.3, bright=900), S["berlin"], 0.6, send=0.5)
place(pad(A, S["stare"] - C["every"], att=0.2, bright=1100), C["every"], 0.7, send=0.5)
for i in range(3):
    place(marimba(69 + i * 3, 0.5), C["every"] + i * 0.12, 0.45, send=0.4)
silence(S["stare"] - 0.06, S["stare"] + 0.02)
place(drone(38, S["loop"] - S["stare"] + 0.2, 0.7), S["stare"] + 0.05, 0.8, send=0.4)
place(marimba(74, 1.0), C["eyelash4"], 0.5, send=0.55)
place(pizz(50), C["eyelash4End"] + 0.05, 0.9, send=0.2)

# 9) "So…": pizzicato La–Do#–Mi che risolve sul Re della prima battuta (loop)
for i, m in enumerate([45, 49, 52]):
    place(pizz(m), S["loop"] + 0.1 + i * BEAT / 2 * (TOTAL - S["loop"] - 0.1) / (1.5 * BEAT), 0.75, send=0.25)
tick(S["loop"] + 0.1, 0.25)

# ------------------------------------------------------------------ MIX (come Clock Dream, con i silenzi netti)
bounds = [0] + CUTS + [len(dry)]
rev = np.zeros_like(wet)
for s, e in zip(bounds[:-1], bounds[1:]):
    if e - s > 10 and np.any(wet[s:e]):
        y = reverb(wet[s:e], 2.4, 1.0, 11, damp=3800)
        rev[s:s + min(len(y), e - s)] += y[: e - s]
mix = (dry + rev * 0.8)[:N] * GATE[:N, None]
mix[-int(0.02 * SR):] *= np.linspace(1, 0, int(0.02 * SR))[:, None]
mix = hp(mix, 35)
tmp = OUT.with_suffix(".raw.wav")
save(tmp, mix, peak=0.9)
meas = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(tmp), "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
lufs = float([ln for ln in meas.splitlines() if ln.strip().startswith("I:")][-1].split()[1])
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(tmp), "-af", f"volume={-20 - lufs:.2f}dB,alimiter=limit=0.89:level=false", str(OUT)], check=True)
print(f"loudness {lufs:.1f} LUFS -> -20 LUFS")
tmp.unlink()
print("scritto", OUT)
