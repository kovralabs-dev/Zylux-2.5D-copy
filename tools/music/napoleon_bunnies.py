"""Short "Napoleon and the Bunnies" (1807): colonna sonora originale composta sulla timeline (cue della voce).
Stile dei primi Short (sintetizzata, leggera, comica) ma NUOVA: un galop napoleonico in Do minore / Mi bemolle maggiore,
152 BPM (2/4) per gli inseguimenti, la chiamata dei corni da caccia, una marcia militare col piffero e un ricordo pastorale.
Strumenti nuovi per il canale: coppia di corni da caccia (additiva, attacco morbido, leggero "scoop"), piffero militare
(registro medio, mai stridulo), xilofono per i salti dei conigli, fagotto comico, arpa, timpani leggeri (sopra i 60 Hz),
archi in tremolo, campanella a mano per la "cena" (ammessa perché è bella: parziali ricche, attacco dolce, coda naturale).
Niente boati / sub-drop / gran cassa (l'unico suono vietato dall'utente).

Forma (sezioni = inquadrature S, accenti = parole C di cues.json):
 1 la fuga: galop in Do minore (xilofono in semicrome, pizzicato oom-pah, rullante), colpo su "bunnies"
 2 "It's 1807": rullo e fanfara del piffero    3 "crushed Russia": corni pomposi, colpo col timpano sul timbro
 4 Berthier: minuetto comico (pizzicato + fagotto), "party": fanfara dei corni con piffero e campanelle
 5 "The big idea?": pizzicato sospeso; "A rabbit hunt": la chiamata dei corni da caccia (6/8)
 6 le gabbie (3D): il tema della caccia in 6/8, xilofono che cresce fino a "field"
 7 il fucile: rullo che cresce, SILENZIO, "the cages open": glissando di xilofono e pizzicati
 8 i conigli fissano Napoleone: archi in tremolo, nota buffa del fagotto su "don't", SILENZIO prima di "They run"
 9 la carica: galop che riparte e sale, colpo su "him"   10 "twist": musica ferma (fermo immagine), una nota sospesa
11 il ricordo: pastorale in La bemolle (arpa, piffero dolce, fagotto), "hungry": il fagotto che brontola
12 la "cena": arpeggi di campanelle e arpa, campanella a mano su "dinner"
13 fruste e bastoni: galop col fagotto, "Nothing works": fagotto che si sgonfia
14 le memorie: pizzicato e piffero "storici"   15 la manovra: marcia che sale (rullante, piffero, corni), colpi su "split" e "both sides"
16 "like a real army": la marcia in pieno, colpo su "army"
17 il quadro: il tema di Napoleone eroico ai corni, "retreats": stop e discesa buffa del piffero e del fagotto
18 la carrozza: il galop più veloce, colpo sulla portiera, salti di xilofono per i conigli, accelerando
19 "Forget Waterloo": accordo minore dei corni, poi "ta-da" quando il cartello gira
20 i capelli dritti: archi in tremolo che salgono, "defeat": corno con sordina che scende; "floppy ears": xilofono e campanelle
21 "Because right now…": il galop d'apertura riparte sulla stessa griglia (loop: la musica attraversa il punto di loop)

Uso:  node tools/export_cues.mjs napoleon-bunnies && .venv/bin/python tools/music/napoleon_bunnies.py
"""
import bisect
import json
import pathlib
import subprocess
import sys

import numpy as np
from pedalboard import Chorus, Compressor, HighShelfFilter, HighpassFilter, LowShelfFilter, Pedalboard, PeakFilter

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from dsp import SR, adsr, bp, hp, lp, mtof, reverb, saw, save, sine, sweep_lp, t_axis  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[2]
CUES = json.loads((ROOT / "src" / "videos" / "napoleon-bunnies" / "data" / "cues.json").read_text())
C, S, TOTAL = CUES["C"], CUES["S"], CUES["total"]
OUT = ROOT / "public" / "videos" / "napoleon-bunnies" / "music.wav"
rng = np.random.default_rng(1807)

N = int(np.ceil(TOTAL * SR))
dry = np.zeros((N + 4 * SR, 2))
wet = np.zeros((N + 4 * SR, 2))
GATE = np.ones(N + 4 * SR)
CUTS = []
BPM = 152
B = 60 / BPM  # semiminima
E = B / 2  # croma
X = B / 4  # semicroma


def place(x, at, gain=1.0, send=0.25, p=0.0):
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


def silence(a, b, rin=0.012, rout=0.02):
    """Silenzio netto da a a b: niente (né code del riverbero) lo attraversa."""
    i0, i1 = int(round(a * SR)), int(round(b * SR))
    r0, r1 = int(rout * SR), max(1, int(rin * SR))
    GATE[i0:i1 - r1] = 0
    GATE[i0 - r0:i0] = np.minimum(GATE[i0 - r0:i0], np.linspace(1, 0, r0))
    GATE[i1 - r1:i1] = np.minimum(GATE[i1 - r1:i1], np.linspace(0, 1, r1))
    bisect.insort(CUTS, i0)


# ------------------------------------------------------------------ STRUMENTI
_cache = {}


def _ks(f, dur, damp=0.996, bright=0.5, seed=0):
    """Corda pizzicata Karplus-Strong (rumore iniziale filtrato = plettro più o meno brillante)."""
    r = np.random.default_rng(seed)
    n = max(2, int(round(SR / f)))
    buf = lp(r.uniform(-1, 1, n * 3), 1500 + bright * 6000)[-n:]
    o = np.zeros(int(dur * SR))
    for i in range(len(o)):
        j = i % n
        o[i] = buf[j]
        buf[j] = (buf[j] * 0.5 + buf[(j + 1) % n] * 0.5) * damp
    return o


def pizz(m, dur=0.5, bright=0.3):
    k = ("pz", m, dur, bright)
    if k not in _cache:
        t = t_axis(dur)
        x = lp(_ks(mtof(m), dur, 0.985, bright, seed=m), 2800) * np.exp(-t * 5.5)
        x = x + 0.4 * bp(x, 250, 900)  # cassa armonica del violoncello/contrabbasso
        _cache[k] = hp(x, 60) * 0.6
    return _cache[k]


def harp(m, dur=1.6):
    k = ("hp", m, dur)
    if k not in _cache:
        t = t_axis(dur)
        x = _ks(mtof(m), dur, 0.998, 0.55, seed=m + 7)
        x = lp(x + 0.3 * bp(x, 400, 1600), 4200) * np.exp(-t * 1.8)
        _cache[k] = x * np.minimum(t / 0.003, 1) * 0.5
    return _cache[k]


def horn(m, dur, vel=1.0, att=0.045, mute=False):
    """Corno da caccia: armoniche dolci (tono rotondo), attacco che si gonfia con un piccolo "scoop" d'intonazione,
    il timbro si apre con la dinamica, vibrato appena accennato e tardivo. Mai stridulo (passa-basso morbido)."""
    t = t_axis(dur)
    f = mtof(m)
    scoop = 2 ** (-0.35 * np.exp(-t / 0.03) / 12)
    vib = 1 + 0.004 * np.sin(2 * np.pi * 4.8 * t) * np.clip((t - 0.3) / 0.3, 0, 1)
    ph = np.cumsum(f * scoop * vib) / SR
    x = np.zeros_like(t)
    for k in range(1, 10):
        x += np.sin(2 * np.pi * k * ph) / k ** (2.1 - 0.6 * vel)
    x = sweep_lp(x, 700, 2400 + 900 * vel, 0.5) if dur > 0.06 else x
    if mute:
        x = bp(x, 450, 1800) * 1.5
    x += bp(rng.standard_normal(len(t)), 1500, 4000) * 0.01
    return hp(x, 70) * adsr(len(t), att, 0.15, 0.82, 0.09) * vel * 0.3


def fife(m, dur, vel=1.0):
    """Piffero militare (registro medio): fondamentale + poche armoniche, soffio, vibrato tardivo, attacco morbido."""
    t = t_axis(dur)
    f = mtof(m)
    vib = 1 + 0.006 * np.sin(2 * np.pi * 5.6 * t) * np.clip((t - 0.12) / 0.2, 0, 1)
    ph = np.cumsum(f * vib) / SR
    x = np.sin(2 * np.pi * ph) + 0.22 * np.sin(4 * np.pi * ph) + 0.06 * np.sin(6 * np.pi * ph)
    x += bp(rng.standard_normal(len(t)), 1800, 6000) * 0.05
    return lp(x, 4800) * adsr(len(t), 0.025, 0.08, 0.88, 0.06) * vel * 0.16


def xylo(m, dur=0.5, vel=1.0):
    """Xilofono: barra di palissandro (parziali 1, 3, 6.2), colpo di battente duro, coda breve e secca."""
    k = ("xy", m, round(vel, 2))
    if k not in _cache:
        t = t_axis(dur)
        f = mtof(m)
        x = sine(f, t) * np.exp(-t * 9) + 0.3 * sine(f * 3.0, t) * np.exp(-t * 26) + 0.08 * sine(f * 6.2, t) * np.exp(-t * 60)
        x += bp(rng.standard_normal(len(t)), f, min(f * 5, 9000)) * np.exp(-t * 400) * 0.25
        _cache[k] = lp(x * np.minimum(t / 0.0015, 1), 7500) * vel * 0.38
    return _cache[k]


def bassoon(m, dur, vel=1.0, bend=0.0, stacc=False):
    """Fagotto comico: impulso stretto (ancia doppia) con formanti scure, vibrato lieve; bend in semitoni (glissando)."""
    t = t_axis(dur)
    f = mtof(m) * 2 ** (bend * (t / dur) / 12) * (1 + 0.005 * np.sin(2 * np.pi * 5 * t))
    ph = np.cumsum(f) / SR
    x = ((ph % 1) < 0.28).astype(float) - 0.28
    x = bp(x, 180, 1300) * 1.4 + bp(x, 1500, 2600) * 0.3
    env = adsr(len(t), 0.02, 0.06, 0.7 if stacc else 0.9, 0.04 if stacc else 0.08)
    if stacc:
        env *= np.exp(-t * 6)
    return hp(lp(x, 2400), 60) * env * vel * 0.42


def tremolo(notes, dur, vel=1.0):
    """Archi in tremolo (tensione): seghe scordate con l'arco che trema a 13 Hz."""
    t = t_axis(dur)
    o = np.zeros((len(t), 2))
    for i, m in enumerate(notes):
        f = mtof(m)
        for c in range(2):
            o[:, c] += saw(f * (1 + (c - 0.5) * 0.004), t, rng.random())
    trem = 0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 6.5 * t))
    o = lp(o, 2600) * trem[:, None] * adsr(len(t), 0.08, 0.1, 0.9, 0.15)[:, None] / max(1, len(notes))
    return hp(o, 80) * vel * 0.32


def timp(m, dur=0.6, vel=1.0):
    """Timpano leggero: membrana (1, 1.5, 2) con un calo d'intonazione minimo, colpo di mazzuola; sopra i 60 Hz."""
    t = t_axis(dur)
    f = mtof(m) * (1 - 0.02 * np.exp(-t * 20))
    ph = np.cumsum(f) / SR
    x = np.sin(2 * np.pi * ph) * np.exp(-t * 4.5) + 0.5 * np.sin(2 * np.pi * 1.5 * ph) * np.exp(-t * 7) + 0.3 * np.sin(2 * np.pi * 2 * ph) * np.exp(-t * 9)
    x += bp(rng.standard_normal(len(t)), 200, 2000) * np.exp(-t * 80) * 0.3
    return hp(x, 62) * vel * 0.5


def bell(m, dur=2.6, vel=1.0):
    """Campanella a mano (bella, come richiesto): parziali ricche (1, 2.01, 2.99, 4.15, 5.43), attacco dolce di 6 ms,
    battimenti lenti, coda naturale, filtrata sopra i 5 kHz."""
    t = t_axis(dur)
    f = mtof(m)
    parts = [(1, 1.0, 1.6), (2.01, 0.5, 2.6), (2.99, 0.28, 3.8), (4.15, 0.16, 5.5), (5.43, 0.08, 7.5)]
    x = np.zeros_like(t)
    for r, a, d in parts:
        x += a * np.sin(2 * np.pi * f * r * t + rng.random() * 6) * np.exp(-t * d) * (1 + 0.05 * np.sin(2 * np.pi * 1.3 * t))
    return lp(x * np.minimum(t / 0.006, 1), 5200) * vel * 0.22


def celesta(m, dur=1.2, vel=1.0):
    t = t_axis(dur)
    f = mtof(m)
    x = sine(f, t) * np.exp(-t * 3) + 0.25 * sine(f * 4, t) * np.exp(-t * 9) + 0.05 * sine(f * 10, t) * np.exp(-t * 20)
    return lp(x * np.minimum(t / 0.004, 1), 5600) * vel * 0.26


def snare(at, vel=1.0, gain=0.5):
    """Rullante leggero: pelle (200 Hz, cortissima) + cordiera (rumore 1,8–8 kHz). Niente gran cassa."""
    t = t_axis(0.16)
    body = sine(200, t) * np.exp(-t * 55) * 0.4
    wires = bp(rng.standard_normal(len(t)), 1800, 8000) * np.exp(-t * 32)
    place((body + wires) * vel * 0.5, at, gain, send=0.15, p=0.1)


def roll(a, b, vel0=0.2, vel1=1.0, gain=0.4, rate=24):
    n = int((b - a) * rate)
    for i in range(n):
        u = i / max(n - 1, 1)
        snare(a + i / rate + rng.uniform(-0.003, 0.003), vel0 + (vel1 - vel0) * u, gain)


def tick(at, gain=0.2):
    t = t_axis(0.05)
    place(hp(rng.standard_normal(len(t)), 4200) * np.exp(-t * 160), at, gain, send=0.1, p=0.3)


def stab(chord, at, gain=1.0, dur=0.34, top=None, tim=None):
    """Accento orchestrale corto: due corni + archi + rullante (+ timpano leggero), senza boato."""
    for i, m in enumerate(chord):
        place(horn(m, dur, 1.0, att=0.012), at, 0.4 * gain, send=0.3, p=(i - len(chord) / 2) * 0.15)
    place(tremolo(chord, dur * 0.8, 0.8), at, 0.5 * gain, send=0.2)
    snare(at, 0.9, 0.35 * gain)
    if tim is not None:
        place(timp(tim, 0.7), at, 0.6 * gain, send=0.2)
    if top is not None:
        place(bell(top, 2.0), at, 0.5 * gain, send=0.5)


def deflate(at, m0=58, n=4, gain=1.0):
    """Discesa buffa del fagotto ("wah-wah-wah-waaah") per le sconfitte."""
    for i in range(n):
        last = i == n - 1
        place(bassoon(m0 - i, 0.42 if last else 0.22, 0.9, bend=-1.5 if last else -0.4), at + i * 0.24, 0.8 * gain, send=0.25)


# ------------------------------------------------------------------ ARMONIA E TEMI
Cm = [48, 55, 60, 63]
G7 = [43, 55, 59, 65]
Ab = [44, 56, 60, 63]
Fm = [41, 56, 60, 65]
Eb = [39, 55, 58, 63]
Bb7 = [46, 53, 56, 62]
Abm = [44, 56, 59, 63]

# galop della fuga (Do minore): xilofono in semicrome, 4 battute che si ripetono
GALOP = [
    [72, 75, 79, 75, 72, 75, 79, 84], [71, 74, 79, 74, 71, 74, 79, 83],
    [72, 75, 79, 75, 80, 79, 75, 72], [71, 67, 71, 74, 79, 77, 74, 71],
]
GALOP_CH = [Cm, G7, Cm, G7]


def galop(a, b, origin=0.0, gain=1.0, rate=1.0, horns=True, xy=True):
    """Il galop della fuga, su una griglia FISSA che parte da origin (vale anche prima: indici negativi = ripetizione).
    Così il loop finale (origin = durata) suona esattamente come i secondi prima dell'inizio."""
    step = X / rate
    k0 = int(np.ceil((a - origin) / step - 1e-6))
    k1 = int(np.floor((b - origin) / step - 1e-6))
    for k in range(k0, k1 + 1):
        t = origin + k * step
        bar = (k // 8) % 4
        i = k % 8
        if xy:
            place(xylo(GALOP[bar][i] + (0 if i % 2 == 0 else 0), 0.35, 0.9 if i % 2 == 0 else 0.65), t, 0.6 * gain, send=0.18, p=0.25)
        ch = GALOP_CH[bar]
        if i % 4 == 0:  # oom
            place(pizz(ch[0] - 12 if ch[0] >= 48 else ch[0], 0.4), t, 0.9 * gain, send=0.1)
        if i % 4 == 2:  # pah + rullante
            for m in ch[1:]:
                place(pizz(m, 0.25, 0.4), t, 0.25 * gain, send=0.1, p=-0.3)
            snare(t, 0.5, 0.3 * gain)
        if horns and i == 0 and bar % 2 == 0:
            for j, m in enumerate(ch[1:3]):
                place(horn(m + 12, B * 1.6, 0.85), t, 0.32 * gain, send=0.3, p=-0.3 + j * 0.3)


# tema di Napoleone (Mi bemolle maggiore, pomposo): (nota, inizio in crome, durata in crome)
NAP = [(63, 0, 1.5), (67, 1.5, 0.5), (70, 2, 2), (75, 4, 1.5), (74, 5.5, 0.5), (72, 6, 2), (70, 8, 1), (67, 9, 1), (68, 10, 1), (65, 11, 1), (63, 12, 4)]
NAP_CH = [(Eb, 0), (Ab, 4), (Eb, 8), (Bb7, 10), (Eb, 12)]


def nap_theme(a, gain=1.0, e=E * 1.25, oct_=0, lead="horn"):
    for m, s0, d in NAP:
        if lead == "horn":
            place(horn(m + oct_, d * e * 0.98, 0.95), a + s0 * e, 0.5 * gain, send=0.35, p=-0.15)
            place(horn(m + oct_ - 4 if (m - 63) % 12 in (4, 7) else m + oct_ - 3, d * e * 0.98, 0.8), a + s0 * e, 0.28 * gain, send=0.35, p=0.2)
        else:
            place(fife(m + oct_ + 12, d * e * 0.95), a + s0 * e, 0.6 * gain, send=0.3)
    for ch, s0 in NAP_CH:
        place(tremolo(ch[1:], 4 * e, 0.7), a + s0 * e, 0.4 * gain, send=0.25)
        place(pizz(ch[0], 0.6), a + s0 * e, 0.8 * gain, send=0.1)


# la chiamata dei corni da caccia (note naturali del corno in Mi bemolle, 6/8): (nota, inizio, durata) in crome di 6/8
HUNT_E = 60 / 116 / 3  # croma del 6/8 a 116 (semiminima puntata)
CALL = [(58, 0, 1), (63, 1, 1), (67, 2, 1), (70, 3, 2), (67, 5, 1), (63, 6, 1), (67, 7, 1), (70, 8, 1), (75, 9, 3)]


def hunt_call(a, gain=1.0, oct_=0):
    for m, s0, d in CALL:
        place(horn(m + oct_, d * HUNT_E * 1.05, 1.0), a + s0 * HUNT_E, 0.55 * gain, send=0.4, p=-0.2)
        place(horn(m + oct_ - (4 if m % 12 == 7 else 3 if m % 12 == 10 else 5), d * HUNT_E * 1.05, 0.85), a + s0 * HUNT_E, 0.3 * gain, send=0.4, p=0.25)


def hunt6(a, b, gain=1.0, grow=0.0):
    """Il tema della caccia in 6/8: pizzicato "galoppante" (lunga-corta), xilofono che sale, corni ogni due battute."""
    t = a
    k = 0
    seq = [63, 67, 70, 67, 72, 70, 67, 63, 65, 68, 72, 68, 70, 67, 63, 58]
    while t < b - 0.02:
        frac = (t - a) / max(b - a, 1e-6)
        if k % 3 != 1:
            place(pizz(39 if (k // 6) % 2 == 0 else 46, 0.3), t, 0.75 * gain, send=0.1)
        place(xylo(seq[k % len(seq)] + 12, 0.3, 0.6 + 0.4 * frac * grow), t, (0.35 + 0.3 * frac * grow) * gain, send=0.2, p=0.3)
        if k % 12 == 0:
            for j, m in enumerate([67, 70]):
                place(horn(m, HUNT_E * 5.5, 0.8 + 0.2 * frac), t, 0.3 * gain, send=0.35, p=-0.3 + j * 0.6)
        if k % 3 == 2:
            snare(t, 0.35 + 0.4 * frac * grow, 0.25 * gain)
        t += HUNT_E
        k += 1


def minuet(a, b, gain=1.0):
    """Minuetto comico del cortigiano: pizzicato in levare e fagotto che passeggia (3/4)."""
    q = 60 / 132
    t = a
    k = 0
    walk = [51, 55, 58, 55, 53, 56, 60, 56, 51, 58, 55, 51]
    mel = [75, 0, 74, 72, 0, 70, 72, 0, 74, 75, 0, 0]
    while t < b - 0.03:
        place(bassoon(walk[k % len(walk)] - 12, q * 0.6, 0.85, stacc=True), t, 0.7 * gain, send=0.2)
        if k % 3 != 0:
            for m in (Eb if (k // 6) % 2 == 0 else Bb7)[1:]:
                place(pizz(m + 12, 0.25, 0.5), t, 0.2 * gain, send=0.15, p=0.3)
        if mel[k % len(mel)]:
            place(pizz(mel[k % len(mel)], 0.4, 0.6), t, 0.5 * gain, send=0.25, p=-0.2)
        t += q
        k += 1


def march(a, b, gain=1.0, key=0, rise=0.0):
    """Marcia militare (2/4): piffero col tema di Napoleone, rullante in ritmo puntato, fagotto e pizzicato al basso."""
    e = E * 1.1
    t = a
    k = 0
    tune = [63, 63, 67, 70, 75, 74, 72, 70, 72, 70, 68, 67, 65, 67, 63, 0]
    bass = [39, 46, 39, 46, 44, 51, 46, 46]
    while t < b - 0.03:
        frac = (t - a) / max(b - a, 1e-6)
        m = tune[k % len(tune)]
        up = int(round(rise * frac)) + key
        if m:
            place(fife(m + 12 + up, e * 0.9, 0.9), t, (0.5 + 0.3 * frac) * gain, send=0.3, p=0.2)
        if k % 2 == 0:
            place(bassoon(bass[(k // 2) % len(bass)] + up, e * 0.8, 0.8, stacc=True), t, 0.6 * gain, send=0.15)
            place(pizz(bass[(k // 2) % len(bass)] + up, 0.35), t, 0.6 * gain, send=0.1)
        snare(t, 0.55 if k % 2 == 0 else 0.3, (0.3 + 0.2 * frac) * gain)
        if k % 2 == 0:
            snare(t + e * 0.75, 0.25, 0.25 * gain)
        if k % 8 == 0:
            for j, mm in enumerate([67, 70]):
                place(horn(mm + up, e * 3.5, 0.85), t, 0.28 * gain, send=0.3, p=-0.3 + 0.6 * j)
        t += e
        k += 1


def pastoral(a, b, gain=1.0):
    """Il ricordo in fattoria: La bemolle maggiore in 6/8 lento, arpa che arpeggia, piffero dolce in basso, fagotto."""
    e = 60 / 92 / 3
    t = a
    k = 0
    arp = [56, 60, 63, 68, 63, 60]
    mel = [(72, 0, 3), (75, 3, 2), (73, 5, 1), (72, 6, 3), (70, 9, 3), (68, 12, 6)]
    for m, s0, d in mel:
        if a + s0 * e < b:
            place(fife(m, d * e * 0.95, 0.75), a + s0 * e, 0.45 * gain, send=0.45)
    while t < b - 0.03:
        ch = 0 if (k // 6) % 2 == 0 else 5  # La♭ / Re♭
        place(harp(arp[k % 6] + ch, 1.2), t, 0.35 * gain, send=0.4, p=0.25 * (1 if k % 2 else -1))
        if k % 6 == 0:
            place(bassoon(44 + ch, e * 5, 0.6), t, 0.4 * gain, send=0.3)
        t += e
        k += 1


# ================================================================== COMPOSIZIONE
# 1) la fuga (0 → year): galop su griglia fissa; colpo su "bunnies"
galop(0.0, S["year"] - 0.02, origin=0.0)
stab([60, 63, 67], C["bunnies"], 0.9, tim=48)
# 21) loop: il galop riparte sulla stessa griglia (origin = durata) → prosegue senza giunture nel fotogramma 0
galop(S["loop"] - 0.05, TOTAL + 0.1, origin=TOTAL)

# 2) "It's 1807": rullo e fanfara del piffero
roll(S["year"], C["y1807"] - 0.02, 0.2, 0.8, 0.45)
for i, m in enumerate([70, 75, 79, 82]):
    place(fife(m, 0.16 if i < 3 else 0.5), C["y1807"] + i * 0.11, 0.6, send=0.3)
stab([63, 67, 70], C["y1807"], 0.8, tim=51)

# 3) "crushed Russia": tema pomposo ai corni, colpo col timpano sul timbro
nap_theme(S["russia"], 0.9, e=E * 1.1)
stab([60, 63, 67], C["crushed"] + 0.12, 1.1, tim=48)

# 4) Berthier: minuetto; "party": fanfara con campanelle
minuet(S["berthier"], C["party"] - 0.02, 0.9)
stab([63, 67, 70], C["party"], 1.0, top=87, tim=51)
for i, m in enumerate([75, 79, 82, 87]):
    place(fife(m - 12, 0.14), C["party"] + 0.12 + i * 0.09, 0.5, send=0.3)
    place(celesta(m + 12, 0.8), C["party"] + 0.12 + i * 0.09, 0.4, send=0.5)
roll(C["party"] + 0.5, S["idea"] - 0.05, 0.3, 0.1, 0.25)

# 5) "The big idea?": pizzicato sospeso; "A rabbit hunt": la chiamata dei corni
for i, m in enumerate([67, 71, 74, 77]):
    place(pizz(m, 0.5, 0.5), S["idea"] + 0.05 + i * 0.22, 0.5, send=0.35)
silence(C["a1"] - 0.18, C["a1"] - 0.02)
hunt_call(C["a1"], 1.0)
place(tremolo([63, 67, 70], C["hunt"] - C["a1"] + 0.9, 0.8), C["a1"], 0.4, send=0.3)

# 6) le gabbie (3D): tema della caccia in 6/8 che cresce fino a "field"
hunt6(S["cages"], S["gun"], 1.0, grow=1.0)
stab([63, 67, 70], C["field"], 0.8, top=82)

# 7) il fucile: rullo che cresce, silenzio, "the cages open"
roll(S["gun"] + 0.1, C["open"] - 0.25, 0.1, 1.0, 0.45)
place(tremolo([60, 63, 66], C["open"] - S["gun"] - 0.2, 0.7), S["gun"], 0.45, send=0.3)
silence(C["open"] - 0.22, C["open"] - 0.02)
for i in range(10):
    place(xylo(67 + i * 2, 0.3, 0.8), C["open"] + i * 0.035, 0.45, send=0.25, p=-0.5 + i * 0.1)
for i, m in enumerate([55, 58, 62, 65, 67]):
    place(pizz(m, 0.4, 0.5), C["open"] + 0.45 + i * 0.12, 0.6, send=0.25)

# 8) i conigli fissano Napoleone: tremolo, fagotto buffo su "don't", silenzio prima della carica
place(tremolo([55, 58, 61], S["charge"] - S["stare"] - 0.25, 0.6), S["stare"], 0.45, send=0.3)
place(bassoon(43, 0.5, 1.0, bend=-1.0), C["dont"], 0.9, send=0.25)
place(pizz(67, 0.4), C["away"], 0.6, send=0.3)
place(pizz(66, 0.4), C["away"] + 0.3, 0.6, send=0.3)
silence(S["charge"] - 0.2, S["charge"] - 0.01)

# 9) la carica: galop che riparte più veloce, colpo su "him"
galop(S["charge"], C["him2"] - 0.02, origin=S["charge"], rate=1.08)
stab([60, 63, 66], C["him2"], 1.2, tim=48)
place(tremolo([60, 63, 66, 72], S["twist"] - C["him2"], 0.8), C["him2"], 0.5, send=0.3)

# 10) "twist": fermo immagine → musica ferma, una nota sospesa di celesta
silence(S["twist"] - 0.02, C["twist"] - 0.02)
place(celesta(83, 1.6, 0.9), C["twist"], 0.6, send=0.6)
place(pizz(55, 0.6), C["twist"], 0.6, send=0.3)

# 11) il ricordo: pastorale (dalla tavola "wild" alla fattoria e alla fame)
for i, m in enumerate([67, 66]):
    place(bassoon(m - 12, 0.3, 0.8, stacc=True), C["wild"] + i * 0.18, 0.7, send=0.25)
pastoral(S["farm"], S["dinner"], 1.0)
place(bassoon(50, 0.9, 1.0, bend=-3.0), C["hungry"] + 0.05, 0.9, send=0.25)  # il brontolio della pancia

# 12) la "cena": arpeggi di celesta e arpa, campanella a mano su "dinner"
for i in range(12):
    m = [68, 72, 75, 80, 84, 80][i % 6]
    place(celesta(m, 1.0, 0.8), C["they3"] + i * 0.16, 0.4, send=0.5, p=0.3 * (1 if i % 2 else -1))
for i in range(8):
    place(harp(56 + [0, 4, 7, 12, 16, 19, 24, 28][i], 1.4), C["bringing"] - 0.3 + i * 0.04, 0.35, send=0.5)
place(bell(80, 3.0, 1.0), C["dinner"], 0.7, send=0.5)
place(bell(87, 3.0, 0.6), C["dinner"] + 0.02, 0.4, send=0.5)
place(tremolo([56, 60, 63, 68], S["whips"] - C["dinner"], 0.5), C["dinner"], 0.35, send=0.4)

# 13) fruste e bastoni: galop col fagotto, "Nothing works": il fagotto si sgonfia
galop(S["whips"], C["nothing"] - 0.05, origin=S["whips"], rate=1.0, horns=False)
for at in (C["swing"], C["whips"], C["sticks"]):
    stab([60, 63, 67], at, 0.6)
silence(C["nothing"] - 0.12, C["nothing"] - 0.01)
deflate(C["nothing"] + 0.05, 58, 4, 1.0)

# 14) le memorie: pizzicato e piffero "storici"
for i, m in enumerate([63, 67, 70, 72, 70, 67, 65, 63]):
    place(pizz(m, 0.4, 0.4), S["memoir"] + i * E * 1.2, 0.45, send=0.3)
place(fife(75, 0.7, 0.7), C["memoir"], 0.4, send=0.4)
place(tremolo([51, 55, 58], S["flank"] - S["memoir"], 0.5), S["memoir"], 0.3, send=0.35)

# 15) la manovra: marcia che sale (Do minore → Mi♭), colpi su "split" e "both sides"
march(S["flank"], S["army"], 0.9, key=-3, rise=4)
stab([60, 63, 67], C["split"], 0.8)
stab([62, 65, 68], C["both"], 1.1, tim=50)

# 16) "like a real army": la marcia in pieno
march(S["army"], S["painting"] - 0.05, 1.1, key=0, rise=0)
stab([63, 67, 70], C["army"], 1.0, top=82, tim=51)

# 17) il quadro: tema di Napoleone eroico ai corni; "retreats": stop e discesa buffa
nap_theme(S["painting"] + 0.05, 1.0, e=E * 1.2)
silence(C["retreats"] - 0.15, C["retreats"] - 0.01)
deflate(C["retreats"] + 0.02, 63, 4, 1.0)
for i, m in enumerate([84, 82, 79, 77, 75, 72]):
    place(fife(m - 12, 0.1), C["retreats"] + 0.1 + i * 0.07, 0.4, send=0.3)

# 18) la carrozza: galop più veloce, portiera, salti dei conigli, partenza
galop(S["carriage"], C["himEnd"] + 0.3, origin=S["carriage"], rate=1.15)
stab([60, 63, 67], C["dove"] + 0.12 + 0.2, 0.9, tim=48)  # SLAM
for i, at in enumerate([C["with"] + 0.25, C["bunnies3"] + 0.1, C["behind"], C["behind"] + 0.22]):
    place(xylo(72 + i * 4, 0.4, 1.0), at, 0.6, send=0.3)
    place(xylo(79 + i * 4, 0.4, 0.8), at + 0.07, 0.5, send=0.3)
roll(C["himEnd"] - 0.2, S["waterloo"] - 0.1, 0.3, 1.0, 0.35)
silence(S["waterloo"] - 0.08, S["waterloo"] + 0.02)

# 19) "Forget Waterloo": accordo minore dei corni, poi "ta-da" quando il cartello gira
for i, m in enumerate([60, 63, 67]):
    place(horn(m, 0.9, 0.9), C["waterloo"], 0.4, send=0.4, p=(i - 1) * 0.3)
place(timp(48, 0.8), C["waterloo"], 0.5, send=0.2)
stab([63, 67, 70], C["waterloo"] + 0.38, 0.8, top=87)

# 20) i capelli dritti: tremolo che sale; "defeat": corno con sordina che scende; "floppy ears": xilofono e campanelle
for i in range(6):
    place(tremolo([60 + i, 63 + i, 67 + i], 0.22, 0.7), C["hare"] - 0.1 + i * 0.12, 0.35, send=0.3)
place(fife(84, 0.25), C["hare"] + 0.6, 0.4, send=0.3)
for i, m in enumerate([67, 66, 65, 62]):
    place(horn(m, 0.5 if i == 3 else 0.24, 0.8, mute=True), C["defeat"] + i * 0.22, 0.5, send=0.3)
for i, m in enumerate([79, 84, 79, 84]):
    place(xylo(m, 0.3, 0.9), C["floppy"] + i * 0.11, 0.45, send=0.3)
place(bell(87, 2.4, 0.8), C["ears"], 0.5, send=0.5)
for i, m in enumerate([75, 79, 82]):
    place(celesta(m, 0.9), C["ears"] + 0.2 + i * 0.12, 0.35, send=0.5)
place(pizz(51, 0.6), C["had"], 0.7, send=0.2)
place(pizz(58, 0.6), C["floppy"], 0.6, send=0.2)
roll(C["ears"] + 0.4, S["loop"] - 0.03, 0.15, 0.7, 0.3)

# ------------------------------------------------------------------ MIX: riverbero spezzato sui silenzi netti, bus con
# passa-alto, chorus leggero, EQ (spazio per la voce) e compressione; niente energia sotto i 60 Hz
bounds = [0] + CUTS + [len(dry)]
rev = np.zeros_like(wet)
for s, e in zip(bounds[:-1], bounds[1:]):
    if e - s > 10 and np.any(wet[s:e]):
        y = reverb(wet[s:e], 2.2, 1.0, 11, damp=4600)
        rev[s:s + min(len(y), e - s)] += y[: e - s]
mix = dry + rev * 0.7
board = Pedalboard([
    HighpassFilter(60),
    HighpassFilter(60),
    Chorus(rate_hz=0.5, depth=0.1, centre_delay_ms=8, feedback=0.0, mix=0.15),
    LowShelfFilter(cutoff_frequency_hz=180, gain_db=-1.5),
    PeakFilter(cutoff_frequency_hz=420, gain_db=-2.0, q=0.9),
    PeakFilter(cutoff_frequency_hz=3000, gain_db=-1.5, q=1.0),  # spazio per la voce
    HighShelfFilter(cutoff_frequency_hz=7500, gain_db=0.8),
    Compressor(threshold_db=-20, ratio=2.2, attack_ms=12, release_ms=160),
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
