"""Short "Space Helmet" (l'astronauta col casco che si riempie d'acqua): colonna sonora originale sulla timeline.
Stile sintetizzato dei primi Short ma NUOVA: suspense spaziale in Re minore (92 BPM, griglia fissa dal primo fotogramma,
riparte uguale nel loop) che si apre in RE MAGGIORE quando la pressione si equalizza.
Strumenti nuovi per il canale:
  BIP DI TELEMETRIA (seno con piccola FM e caduta di tono: il "battito" della tuta, al posto della batteria),
  PAD ANALOGICO (tre seghe additive leggermente stonate, filtro che si apre, attacco lento),
  ARMONICA DI VETRO (parziali quasi armonici con battimento lento: l'acqua),
  GOCCE ACCORDATE ("plip" con il glissando verso l'alto della goccia che cade nell'acqua: il motivo dell'acqua Re-La-Fa),
  CELESTA (barra: parziali 1 · 2,76 · 5,40), CARILLON (tema finale), FLAUTO SINTETICO (tema della speranza, vibrato in
  ritardo e soffio), BASSO morbido (seno + sega filtrata, mai sotto i 45 Hz), PIZZICATO Karplus-Strong (ostinato),
  RISER di rumore filtrato con il tono che sale (la pressione).
Mix: riverbero lungo "spaziale" sulle mandate (spezzato sui silenzi netti), EQ che lascia spazio alla voce, compressore.
Niente boati / sub-drop / gran cassa / battito grave.

Forma (sezioni = inquadrature S, accenti = parole C di cues.json):
 1 casco: bip in crome + basso a pedale sul Re + pad di Re minore; "water": motivo delle gocce; "off": colpo secco
 2 "outside": il pad si apre (gru), luccichio di vetro          3 Houston: ostinato di pizzicato, bip doppi della radio
 4 antenna: Si♭ → Sol minore; riser sulla capriola, SILENZIO netto prima di "and the water"
 5 l'acqua sul viso: tutto ovattato (pad chiuso), armonica di vetro, gocce lente; "sticks": celesta dissonante
 6 tramonto: il pad si scalda e cresce… SILENZIO NETTO su "sets" (il buio)
 7 buio: solo un bordone alto e gocce lontane; "can't see": grappolo di celesta; la radio: bip; "reply": SILENZIO
 8 "tugs": una nota sola profonda + celesta (speranza); "tether": arpeggio che sale
 9 "follows": tema del flauto in Re dorico sopra il ritorno dei bip; un rintocco che sale a ogni corrimano
10 airlock: Fa maggiore → Si♭ caldo; "hatch": accento   11 pressione: riser + ostinato che accelera; SILENZIO prima
   di "Only"   12 "equalizes": RE MAGGIORE pieno (pad, vetro, celesta)   13 asciugamano: carillon in Re maggiore;
   gli ultimi mezzi secondi tornano al Re minore dell'apertura sulla stessa griglia (loop)

Uso:  node tools/export_cues.mjs space-helmet && .venv/bin/python tools/music/space_helmet.py
"""
import bisect
import json
import pathlib
import subprocess
import sys

import numpy as np
from pedalboard import Compressor, HighShelfFilter, HighpassFilter, LowShelfFilter, Pedalboard, PeakFilter

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from dsp import SR, adsr, bp, hp, lp, mtof, reverb, save  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[2]
CUES = json.loads((ROOT / "src" / "videos" / "space-helmet" / "data" / "cues.json").read_text())
C, S, TOTAL = CUES["C"], CUES["S"], CUES["total"]
OUT = ROOT / "public" / "videos" / "space-helmet" / "music.wav"
rng = np.random.default_rng(2013)

N = int(np.ceil(TOTAL * SR))
dry = np.zeros((N + 6 * SR, 2))
wet = np.zeros((N + 6 * SR, 2))
GATE = np.ones(N + 6 * SR)
CUTS = []
BPM = 92
B = 60 / BPM
E8 = B / 2


def place(x, at, gain=1.0, send=0.3, p=0.0):
    if x.ndim == 1:
        x = np.stack([x * np.sqrt((1 - p) / 2) * 1.414, x * np.sqrt((1 + p) / 2) * 1.414], axis=1)
    i = int(round(at * SR))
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


def silence(a, b, rin=0.015, rout=0.03):
    """Silenzio netto da a a b: niente (né le code del riverbero) lo attraversa."""
    i0, i1 = int(round(a * SR)), int(round(b * SR))
    r0, r1 = int(rout * SR), max(1, int(rin * SR))
    GATE[i0:i1 - r1] = 0
    GATE[i0 - r0:i0] = np.minimum(GATE[i0 - r0:i0], np.linspace(1, 0, r0))
    GATE[i1 - r1:i1] = np.minimum(GATE[i1 - r1:i1], np.linspace(0, 1, r1))
    bisect.insort(CUTS, i0)


def tt(dur):
    return np.arange(int(dur * SR)) / SR


# ------------------------------------------------------------------ STRUMENTI
def blip(m, dur=0.09, vel=1.0):
    """Bip di telemetria: seno con un pizzico di FM e una piccola caduta di tono (niente sinusoide nuda e stridula)."""
    t = tt(dur)
    f = mtof(m) * (1 + 0.04 * np.exp(-t * 60))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph + 0.6 * np.exp(-t * 40) * np.sin(ph * 2.01)) * np.exp(-t * 38) * np.clip(t / 0.002, 0, 1)
    return lp(x, 6000) * vel


def pad(ms, dur, vel=1.0, att=0.8, rel=1.2, cut=1800.0, cut1=None, det=7):
    """Pad analogico: per ogni nota tre seghe additive (±det cent), filtro che si apre da cut a cut1."""
    t = tt(dur)
    out = np.zeros(len(t))
    r = np.random.default_rng(int(sum(ms) * 7 + dur * 100))
    for m in ms:
        for d in (-det, 0, det):
            f = mtof(m) * 2 ** (d / 1200)
            K = int(min(30, 6000 / f))
            ph0 = r.uniform(0, 2 * np.pi)
            for k in range(1, K + 1):
                out += np.sin(2 * np.pi * f * k * t + ph0 * k) / k * (1 / (1 + (k * f / 2500) ** 2))
    out /= len(ms) * 3 * 1.5
    if cut1 is not None:
        blocks = 16
        seg = np.array_split(out, blocks)
        out = np.concatenate([lp(s_, cut * (cut1 / cut) ** (i / (blocks - 1))) for i, s_ in enumerate(seg)])
    else:
        out = lp(out, cut)
    return hp(out, 110) * adsr(len(t), att, 0.5, 0.85, rel) * vel


def glass(m, dur=3.0, vel=1.0):
    """Armonica di vetro: parziali quasi armonici con battimento lento e attacco morbido (l'acqua)."""
    t = tt(dur)
    f = mtof(m)
    x = np.zeros(len(t))
    for k, (pk, a) in enumerate([(1.0, 1.0), (2.002, 0.35), (3.01, 0.12), (4.03, 0.05)]):
        x += a * np.sin(2 * np.pi * f * pk * t + k) * (1 + 0.25 * np.sin(2 * np.pi * (2.3 + k * 0.7) * t))
    return x * adsr(len(t), 0.12, 0.6, 0.6, dur * 0.6) * vel * 0.5


def celesta(m, dur=2.2, vel=1.0):
    """Celesta: barra con parziali 1 · 2,76 · 5,40, attacco morbido, coda naturale."""
    t = tt(dur)
    f = mtof(m)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 2.2) + 0.35 * np.sin(2 * np.pi * f * 2.756 * t) * np.exp(-t * 6) + 0.12 * np.sin(2 * np.pi * f * 5.404 * t) * np.exp(-t * 12)
    x *= np.clip(t / 0.003, 0, 1)
    return lp(x, 7000) * vel * 0.6


def box(m, dur=2.0, vel=1.0):
    """Carillon: dente di metallo (parziali 1 · 5,93 · 13,9) con il "tic" della punta."""
    t = tt(dur)
    f = mtof(m)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 3) + 0.25 * np.sin(2 * np.pi * f * 5.93 * t) * np.exp(-t * 10) + 0.06 * np.sin(2 * np.pi * f * 13.9 * t) * np.exp(-t * 30)
    x[: int(0.004 * SR)] += hp(rng.standard_normal(int(0.004 * SR)), 3000) * 0.15
    return lp(x * np.clip(t / 0.002, 0, 1), 8000) * vel * 0.55


def drop(m, vel=1.0):
    """Goccia accordata: seno con il glissando verso l'alto (la goccia che tocca l'acqua) e una coda di risonanza."""
    t = tt(0.5)
    f = mtof(m) * (0.8 + 0.2 * (1 - np.exp(-t * 55)))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * np.exp(-t * 14) * np.clip(t / 0.002, 0, 1)
    x += 0.3 * np.sin(ph * 2.01) * np.exp(-t * 30)
    return lp(x, 6000) * vel * 0.7


def flute(m, dur, vel=1.0):
    """Flauto sintetico: seno + 2ª e 3ª armonica, soffio filtrato, vibrato che arriva dopo 0,3 s."""
    t = tt(dur)
    vib = 1 + 0.006 * np.sin(2 * np.pi * 5.2 * t) * np.clip((t - 0.3) / 0.4, 0, 1)
    ph = 2 * np.pi * np.cumsum(mtof(m) * vib) / SR
    x = np.sin(ph) + 0.25 * np.sin(2 * ph) + 0.08 * np.sin(3 * ph)
    x += bp(rng.standard_normal(len(t)), mtof(m) * 1.5, mtof(m) * 4) * 0.12
    return x * adsr(len(t), 0.07, 0.2, 0.85, min(0.25, dur * 0.4)) * vel * 0.5


def bass(m, dur=0.6, vel=1.0):
    """Basso morbido: seno + sega filtrata con un piccolo "pluck"; mai sotto i 45 Hz (Re2 = 73 Hz)."""
    t = tt(dur)
    f = mtof(m)
    ph = 2 * np.pi * f * t
    saw_ = sum(np.sin(k * ph) / k for k in range(1, 9))
    x = np.sin(ph) * 0.8 + lp(saw_, 300 + 900 * np.exp(-2)) * 0.35
    return hp(x * adsr(len(t), 0.008, 0.25, 0.6, 0.15), 45) * vel


def ks(m, dur=0.5, damp=0.994, bright=0.5, seed=0):
    """Pizzicato Karplus-Strong vettorializzato."""
    f = mtof(m)
    n = max(2, int(round(SR / f - 0.5)))
    r = np.random.default_rng(seed)
    exc = lp(r.uniform(-1, 1, n * 4), 700 + bright * 6000)[-n:]
    exc -= exc.mean()
    total = int(dur * SR)
    reps = total // n + 2
    out = np.empty(reps * n)
    prev = exc
    for b in range(reps):
        out[b * n:(b + 1) * n] = prev
        prev = damp * (0.5 * prev + 0.5 * np.roll(prev, -1))
    return out[:total] * 0.6


def riser(a, b, m0=50, m1=74, gain=0.3):
    """Riser: rumore filtrato che sale + un tono che glissa da m0 a m1 (la pressione), crescendo."""
    dur = b - a
    t = tt(dur)
    k = t / dur
    nz = rng.standard_normal(len(t))
    blocks = 24
    seg = np.array_split(nz, blocks)
    nz = np.concatenate([bp(s_, 300 + 3000 * (i / blocks) ** 2, 900 + 6000 * (i / blocks) ** 2) for i, s_ in enumerate(seg)])
    f = mtof(m0 + (m1 - m0) * k ** 1.5)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.4
    x = (nz * 0.5 + tone) * k ** 2
    place(x, a, gain, send=0.4)


# ------------------------------------------------------------------ PEZZI RIUSATI
def pulse(a, b, m=86, every=E8, vel=0.5, accent=4, gain=1.0, p=0.25):
    """Bip di telemetria sulla griglia fissa (dal secondo 0) tra a e b."""
    k0 = int(np.ceil(a / every))
    k = k0
    while k * every < b:
        at = k * every
        v = vel * (1.0 if k % accent == 0 else 0.6)
        place(blip(m if k % accent else m + 5, vel=v), at, gain * 0.5, send=0.25, p=p * (1 if k % 2 else -1))
        k += 1


def bass_pedal(a, b, m=38, vel=0.8, gain=1.0):
    k = int(np.ceil(a / B))
    while k * B < b:
        place(bass(m, min(B * 0.9, b - k * B), vel), k * B, gain * 0.28, send=0.05)
        k += 1


def ostinato(a, b, notes, every=E8 / 2, gain=0.35, accel=0.0):
    """Pizzicato in semicrome sulla griglia; accel > 0 lo fa accelerare verso b."""
    t = a
    i = 0
    while t < b:
        place(ks(notes[i % len(notes)], 0.35, seed=i), t, gain, send=0.25, p=0.3 * (1 if i % 2 else -1))
        k = (t - a) / max(1e-6, b - a)
        t += every * (1 - accel * k)
        i += 1


DM = [50, 57, 62, 65]  # Re minore
BB = [46, 53, 58, 62]  # Si♭
GM = [43, 50, 55, 58]  # Sol minore
A7 = [45, 52, 57, 61]  # La
FM = [41, 48, 57, 60]  # Fa
CM = [48, 55, 60, 64]  # Do
DMAJ = [50, 57, 62, 66, 69]  # Re maggiore
BBM7 = [46, 53, 57, 62]  # Si♭ maj7

# ================================================================== COMPOSIZIONE
# 1. casco: bip, basso a pedale, pad di Re minore; il motivo delle gocce su "water"
pulse(0, S["houston"] - 0.05, vel=0.55)
bass_pedal(0, S["antenna"], 38, 0.7)
place(pad(DM, S["outside"] + 0.6, 0.9, att=0.3, cut=900, cut1=1500), 0, 0.55)
for k, m in enumerate([86, 81, 77]):
    place(drop(m), C["water1"] + k * 0.16, 0.6, send=0.5, p=(-0.4, 0, 0.4)[k])
place(glass(74, 2.0, 0.8), C["filling"], 0.45)
# "can't take it off": due strattoni e un colpo secco
place(ks(38, 0.6, bright=0.8, seed=3), C["take"], 0.7)
place(ks(50, 0.6, bright=0.8, seed=4), C["off1"], 0.7)
place(celesta(75, 1.6, 0.8), C["off1"], 0.35)
# 2. "outside the space station": il pad si apre (gru), luccichio di vetro
place(pad(DM + [69], S["houston"] - S["outside"] + 0.8, 1.0, att=0.6, cut=900, cut1=4200), S["outside"], 0.6)
for k, m in enumerate([81, 86, 89, 93]):
    place(celesta(m, 1.8, 0.5), C["outside"] + 0.3 + k * 0.18, 0.3, send=0.6, p=0.5 - k * 0.3)
place(glass(81, 2.5, 0.6), C["station"], 0.4)
# 3. Houston: bip doppi della radio, ostinato di pizzicato, i corrimano
for k in range(2):
    place(blip(95, 0.07, 0.8), C["houston"] - 0.12 + k * 0.1, 0.4, send=0.2)
ostinato(S["houston"], S["antenna"], [62, 65, 69, 72, 69, 65], gain=0.28)
pulse(S["houston"] + 0.05, S["nose"] - 0.2, vel=0.45)
place(pad(DM, S["antenna"] - S["houston"], 0.8, att=0.2, cut=1400), S["houston"], 0.45)
place(celesta(81, 1.5, 0.8), C["grabs"], 0.3)
# 4. antenna: Si♭ → Sol minore, ostinato più fitto; riser sulla capriola; silenzio prima dell'acqua
place(pad(BB, C["blocks"] - S["antenna"] + 0.3, 0.9, att=0.15, cut=1600), S["antenna"], 0.5)
place(pad(GM, S["nose"] - C["blocks"], 0.9, att=0.1, cut=1800), C["blocks"], 0.5)
bass_pedal(S["antenna"], C["blocks"], 34, 0.7)
bass_pedal(C["blocks"], S["flip"], 43, 0.7)
ostinato(S["antenna"], S["flip"] + 0.6, [58, 62, 65, 70, 65, 62], gain=0.3)
place(celesta(82, 1.4, 0.9), C["antenna"], 0.35)
riser(S["flip"] - 0.1, C["and1"] - 0.08, 50, 74, 0.32)
silence(C["and1"] - 0.08, C["and1"] + 0.02)
# 5. l'acqua sul viso: tutto ovattato, armonica di vetro, gocce lente
place(pad([38, 50, 57, 62], S["sunset"] - C["and1"], 0.9, att=0.4, rel=0.5, cut=450), C["and1"], 0.7)
for k, (at, m) in enumerate([(C["water2"], 74), (C["over"], 77), (C["nose"], 74), (C["shakes"], 72), (C["head"], 74)]):
    place(glass(m, 2.4, 0.8), at, 0.4, send=0.5, p=0.3 * (-1) ** k)
for k, m in enumerate([86, 81, 77, 74]):
    place(drop(m, 0.8), C["nose"] + k * 0.22, 0.45, send=0.6, p=0.4 - k * 0.25)
place(celesta(74, 2.0), C["sticks"], 0.4)
place(celesta(75, 2.0), C["sticks"] + 0.02, 0.3)  # dissonanza: Re contro Mi♭ (l'acqua che resta)
place(drop(81, 0.6), C["sticks"] + 0.6, 0.35, send=0.6)
# 6. il tramonto: il pad si scalda e cresce… SILENZIO NETTO su "sets"
place(pad(FM + [69], C["sets"] + 0.3 - S["sunset"], 1.0, att=0.9, cut=800, cut1=5000), S["sunset"], 0.7)
place(glass(81, 2.0, 0.8), C["sun"], 0.45)
riser(S["sunset"] + 0.2, C["sets"] + 0.12, 57, 69, 0.18)
silence(C["sets"] + 0.14, C["reaches"] - 0.05)
# 7. il buio: bordone alto, gocce lontane, la radio; "reply": silenzio
place(pad([62, 69, 74], C["they"] - C["reaches"] + 0.4, 0.6, att=0.3, rel=0.4, cut=900), C["reaches"] - 0.05, 0.4)
bass_pedal(C["reaches"], C["they"], 38, 0.5, 0.8)
for k, (at, m) in enumerate([(C["reaches"] + 0.1, 81), (C["next"], 77), (C["rail1"] + 0.2, 74)]):
    place(drop(m, 0.6), at, 0.35, send=0.7, p=(-0.5, 0.5, 0)[k])
for m in [73, 74, 77, 80]:  # grappolo su "can't see it"
    place(celesta(m, 2.0, 0.7), C["see"], 0.22, send=0.6)
for k in range(5):  # la radio dell'equipaggio
    place(blip(93 if k % 2 else 88, 0.06, 0.6), S["crew"] + 0.1 + k * 0.27, 0.32, send=0.3, p=0.3)
pulse(S["crew"], C["they"] - 0.05, m=81, every=E8, vel=0.35)
place(pad(DM, C["they"] - S["crew"], 0.6, att=0.3, rel=0.2, cut=1200), S["crew"], 0.35)
silence(C["reply"] + 0.05, C["something"] - 0.06)
# 8. lo strattone: una nota profonda + celesta (speranza); "tether": arpeggio che sale
place(bass(38, 1.6, 0.9), C["tugs"], 0.35)
place(celesta(74, 2.5), C["tugs"] + 0.02, 0.4)
place(pad(BB, C["tether"] - C["tugs"] + 0.4, 0.8, att=0.6, cut=1200), C["tugs"], 0.45)
place(pad(FM, S["follow"] - C["tether"] + 0.6, 0.9, att=0.5, cut=1600, cut1=3000), C["tether"] - 0.1, 0.5)
for k, m in enumerate([65, 69, 72, 77, 81, 84]):
    place(celesta(m, 1.6, 0.7), C["safety"] + k * 0.11, 0.3, send=0.5, p=-0.5 + k * 0.2)
# 9. "follows that gentle pull": tema del flauto in Re dorico, i bip tornano piano, un rintocco per corrimano
pulse(S["follow"], S["airlock"], vel=0.35)
bass_pedal(S["follow"], S["airlock"], 38, 0.6, 0.9)
place(pad(DM, S["rails"] - S["follow"] + 0.3, 0.8, att=0.4, cut=1800), S["follow"], 0.45)
place(pad(CM, S["airlock"] - S["rails"] + 0.3, 0.8, att=0.3, cut=2000), S["rails"], 0.45)
THEME = [(0, 69, 1), (1, 72, 0.5), (1.5, 74, 1.5), (3, 76, 1), (4, 74, 0.5), (4.5, 72, 0.5), (5, 69, 1.5), (6.5, 71, 0.5), (7, 72, 1.5)]
t0 = round(C["follows"] / E8) * E8
for at, m, d in THEME:
    place(flute(m, d * E8 * 2 * 0.95, 0.8), t0 + at * E8 * 2 * 0.5, 0.42, send=0.45)
for k, at in enumerate([C["one"] - 0.05, C["rail2"], C["time"] + 0.05, C["gloves"] + 0.1]):
    place(celesta([69, 72, 74, 77][k], 1.4, 0.8), at, 0.32, send=0.5, p=0.4 - k * 0.25)
# 10. airlock: luce calda (Fa → Si♭), "hatch": accento
place(pad(FM + [72], C["airlock"] - S["airlock"] + 0.5, 1.0, att=0.5, cut=1500, cut1=4500), S["airlock"], 0.6)
place(glass(81, 2.6, 0.7), C["inside"], 0.4)
place(pad(BBM7, S["pressure"] - C["airlock"], 0.9, att=0.3, cut=2500), C["airlock"], 0.5)
place(ks(46, 0.8, bright=0.7, seed=9), C["hatch"], 0.6)
place(ks(58, 0.8, bright=0.7, seed=10), C["hatch"] + 0.01, 0.4)
place(celesta(77, 1.6), C["hatch"], 0.3)
# 11. pressione: riser col tono che sale + ostinato che accelera; silenzio prima di "Only"
riser(S["pressure"] + 0.1, C["only"] - 0.12, 45, 69, 0.36)
ostinato(S["pressure"], C["only"] - 0.12, [57, 62, 65, 69, 62, 65], every=E8, gain=0.3, accel=0.55)
place(pad(A7, C["only"] - S["pressure"], 0.8, att=0.6, cut=900, cut1=3500), S["pressure"], 0.5)
silence(C["only"] - 0.12, C["only"] - 0.01)
# 12. "equalizes": RE MAGGIORE pieno
place(pad(DMAJ, 2.2, 0.8, att=0.15, cut=1500), C["only"], 0.4)
place(pad(DMAJ + [74], C["and3"] - C["equalizes"] + 0.8, 1.1, att=0.25, cut=2500, cut1=5500), C["equalizes"], 0.75)
place(bass(38, 2.0, 1.0), C["equalizes"], 0.35)
for k, m in enumerate([74, 78, 81, 86, 90]):
    place(celesta(m, 2.4, 0.8), C["equalizes"] + 0.04 + k * 0.09, 0.32, send=0.6, p=-0.5 + k * 0.25)
place(glass(86, 3.0, 0.7), C["equalizes"] + 0.2, 0.4)
for k, m in enumerate([90, 93, 98]):  # il casco si alza: luccichio che sale
    place(celesta(m, 1.2, 0.6), C["lift"] + k * 0.08, 0.25, send=0.6)
# 13. l'asciugamano: carillon in Re maggiore, poi ritorno al Re minore dell'apertura (loop)
place(pad([50, 57, 62, 66], S["loop"] + 0.2 - C["and3"], 0.8, att=0.4, rel=0.4, cut=1800), C["and3"], 0.45)
BOX = [(0, 74), (1, 78), (2, 81), (3, 78), (4, 86), (6, 81)]
t1 = round(C["wipe"] / E8) * E8 - E8
for at, m in BOX:
    if t1 + at * E8 < S["loop"] - 0.05:
        place(box(m, 1.8, 0.9), t1 + at * E8, 0.45, send=0.5)
pulse(S["loop"] - 0.02, TOTAL + 0.5, vel=0.55)  # i bip ripartono sulla griglia dell'apertura
place(pad(DM, 1.2, 0.9, att=0.3, cut=900), S["loop"] - 0.1, 0.4)
place(bass(38, 0.6, 0.7), round(S["loop"] / B + 0.5) * B, 0.35)

# ------------------------------------------------------------------ MIX
bounds = [0] + CUTS + [len(dry)]
rev = np.zeros_like(wet)
for s_, e in zip(bounds[:-1], bounds[1:]):
    if e - s_ > 10 and np.any(wet[s_:e]):
        y = reverb(wet[s_:e], 3.2, 1.0, 29, damp=6000)
        rev[s_:s_ + min(len(y), e - s_)] += y[: e - s_]
mix = dry + rev * 0.8
board = Pedalboard([
    HighpassFilter(45),
    HighpassFilter(45),
    LowShelfFilter(cutoff_frequency_hz=150, gain_db=-3.0),
    PeakFilter(cutoff_frequency_hz=420, gain_db=-1.5, q=0.9),
    PeakFilter(cutoff_frequency_hz=2800, gain_db=-2.0, q=1.0),  # spazio per la voce
    HighShelfFilter(cutoff_frequency_hz=9000, gain_db=0.6),
    Compressor(threshold_db=-20, ratio=2.0, attack_ms=20, release_ms=200),
])
mix = board(mix.T.astype(np.float32), SR).T.astype(np.float64)
mix = mix[:N] * GATE[:N, None]
tmp = OUT.with_suffix(".raw.wav")
save(tmp, mix, peak=0.9)
meas = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(tmp), "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
lufs = float([ln for ln in meas.splitlines() if ln.strip().startswith("I:")][-1].split()[1])
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(tmp), "-af", f"volume={-20 - lufs:.2f}dB,alimiter=limit=0.89:level=false", str(OUT)], check=True)
print(f"loudness {lufs:.1f} LUFS -> -20 LUFS")
tmp.unlink()
print("scritto", OUT)
