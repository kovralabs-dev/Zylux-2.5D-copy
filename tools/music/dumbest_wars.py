"""Video lungo "6 Wars So Dumb They Sound Fake" (9:20): colonna sonora originale composta sulla timeline (cue della voce).
Stile dei Short (sintetizzata, comica, leggera) ma NUOVA e con un colore diverso per ogni guerra, legate da un motivo
ricorrente del "conto alla rovescia" (rullo + fanfara sul numero e sul titolo di ogni guerra):
 apertura    tensione in Re minore (pizzicato che accelera, archi in tremolo), SILENZIO prima del "No", il maiale col fagotto;
             il museo: valzer di celesta e arpa in Fa; il titolo: fanfara; Napoleone fiero e la fuga (galop nuovo in Re minore)
 6 Jenkins   sea shanty in 6/8 (Re minore): violino popolare, clavicembalo, pizzicato; la spada: tremolo che sale e
             SILENZIO, colpo sull'orecchio; il Parlamento: minuetto di clavicembalo; la guerra: marcia scura (rispettosa)
 5 secchio   medioevo italiano (La dorico): liuto, flauto dolce, tamburo a cornice; la battaglia: corni e tamburi;
             il poema e l'opera: ballata di liuto e un'aria comica; la torre: campana morbida
 4 Zanzibar  il ticchettio dell'orologio (Mi minore, 128 BPM) con pizzicato e tremolo; SILENZIO prima del fuoco;
             il cronometro; "shorter than a movie": pianoforte da cinema muto
 3 maiale    folk americano (Sol maggiore): banjo e violino; la tromba militare; l'escalation che sale di un semitono a ogni
             frase; lo stallo da western (quasi silenzio) e il fagotto su "over a pig"; feste; Gettysburg: accordi solenni
 2 emù       marcetta comica con la tuba e il rullante (Sol maggiore, 112 BPM); il "cartone": ragtime al pianoforte;
             la mitragliatrice inceppata: SILENZIO e fagotto che si sgonfia; la "divisione di emù": marcia eroica
 1 conigli   tema napoleonico nuovo in Fa, corni da caccia (chiamata nuova), galop in Re minore, pastorale, campanelle
 chiusura    il valzer del museo con il colore di ogni guerra a ogni quadro, crescendo su "really happened", coda per l'end screen
Niente boati / sub-drop / gran cassa (l'unico suono vietato): i colpi sono accordi corti con rullante e timpano leggero.

Uso:  node tools/export_cues.mjs dumbest-wars && .venv/bin/python tools/music/dumbest_wars.py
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
CUES = json.loads((ROOT / "src" / "videos" / "dumbest-wars" / "data" / "cues.json").read_text())
C, S, TOTAL = CUES["C"], CUES["S"], CUES["total"]
OUT = ROOT / "public" / "videos" / "dumbest-wars" / "music.wav"
rng = np.random.default_rng(1739)

N = int(np.ceil(TOTAL * SR))
dry = np.zeros((N + 4 * SR, 2))
wet = np.zeros((N + 4 * SR, 2))
GATE = np.ones(N + 4 * SR)
CUTS = []
B = 60 / 152
E = B / 2
X = B / 4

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


# ------------------------------------------------------------------ STRUMENTI NUOVI (per i colori delle singole guerre)
def harpsi(m, dur=0.9, vel=1.0):
    """Clavicembalo: due cori (8' + 4' leggermente scordato), plettro brillante, decadimento rapido, rumore del salterello."""
    k = ("hc", m, dur, round(vel, 2))
    if k not in _cache:
        t = t_axis(dur)
        a = _ks(mtof(m), dur, 0.994, 0.85, seed=m + 31)
        b = _ks(mtof(m + 12) * 1.002, dur, 0.99, 0.9, seed=m + 47)
        x = a + 0.35 * b
        x = lp(x + 0.25 * bp(x, 1200, 4500), 7000) * np.exp(-t * 2.4)
        x += bp(rng.standard_normal(len(t)), 2500, 8000) * np.exp(-t * 300) * 0.12
        _cache[k] = hp(x, 90) * np.minimum(t / 0.0015, 1) * 0.42 * vel
    return _cache[k]


def lute(m, dur=1.2, vel=1.0):
    """Liuto: corda doppia (unisono scordato), plettro morbido, cassa a pera (risonanze 280/900 Hz), coda calda."""
    k = ("lu", m, dur, round(vel, 2))
    if k not in _cache:
        t = t_axis(dur)
        x = _ks(mtof(m), dur, 0.997, 0.35, seed=m + 5) + 0.7 * _ks(mtof(m) * 1.003, dur, 0.997, 0.35, seed=m + 9)
        x = lp(x + 0.5 * bp(x, 220, 420) + 0.3 * bp(x, 750, 1100), 3800) * np.exp(-t * 2.2)
        _cache[k] = hp(x, 80) * np.minimum(t / 0.003, 1) * 0.35 * vel
    return _cache[k]


def banjo(m, dur=0.45, vel=1.0):
    """Banjo: corda d'acciaio brillante sulla pelle tesa (risonanza nasale 1–3 kHz), decadimento secco."""
    k = ("bj", m, dur, round(vel, 2))
    if k not in _cache:
        t = t_axis(dur)
        x = _ks(mtof(m), dur, 0.992, 0.95, seed=m + 71)
        x = lp(x + 0.6 * bp(x, 900, 2800), 7500) * np.exp(-t * 6)
        _cache[k] = hp(x, 140) * np.minimum(t / 0.001, 1) * 0.36 * vel
    return _cache[k]


def fiddle(m, dur, vel=1.0, slide=0.0):
    """Violino popolare: sega con vibrato che arriva tardi, formanti di cassa (450 Hz, 2.5 kHz), arco che "morde" all'inizio."""
    t = t_axis(dur)
    f = mtof(m) * 2 ** (slide * np.exp(-t / 0.05) / 12)
    vib = 1 + 0.007 * np.sin(2 * np.pi * 5.8 * t) * np.clip((t - 0.15) / 0.2, 0, 1)
    ph = np.cumsum(f * vib) / SR
    x = 2 * (ph % 1) - 1
    x = bp(x, 300, 700) * 0.9 + bp(x, 1800, 3400) * 0.5 + lp(x, 5000) * 0.25
    x += bp(rng.standard_normal(len(t)), 2000, 7000) * np.exp(-t * 30) * 0.15
    return hp(x, 180) * adsr(len(t), 0.03, 0.1, 0.85, 0.07) * vel * 0.2


def tuba(m, dur, vel=1.0, stacc=True):
    """Tuba comica (oom-pah): ottone tondo e caldo, attacco con un piccolo "pff", sempre sopra i 55 Hz."""
    t = t_axis(dur)
    f = mtof(m) * 2 ** (-0.25 * np.exp(-t / 0.02) / 12)
    ph = np.cumsum(f) / SR
    x = np.zeros_like(t)
    for k in range(1, 8):
        x += np.sin(2 * np.pi * k * ph) / k ** 1.8
    x = lp(x, 900 + 500 * vel)
    env = adsr(len(t), 0.02, 0.08, 0.75, 0.06)
    if stacc:
        env *= np.exp(-t * 3)
    return hp(x, 55) * env * vel * 0.55


def piano(m, dur=0.8, vel=1.0, honky=True):
    """Pianoforte da cinema muto: martelletto, tre corde (scordate se honky), parziali leggermente stirate."""
    k = ("pn", m, dur, round(vel, 2), honky)
    if k not in _cache:
        t = t_axis(dur)
        f = mtof(m)
        x = np.zeros_like(t)
        for det in ([-0.004, 0, 0.005] if honky else [0, 0.0008]):
            for p in range(1, 7):
                fr = f * p * (1 + 0.0004 * p * p) * (1 + det)
                x += np.sin(2 * np.pi * fr * t) * np.exp(-t * (1.6 + p * 1.1)) / p ** 1.3
        x += bp(rng.standard_normal(len(t)), 800, 4000) * np.exp(-t * 200) * 0.2
        _cache[k] = lp(x * np.minimum(t / 0.002, 1), 5500) * vel * 0.18
    return _cache[k]


def framedrum(at, vel=1.0, gain=0.4, slap=False):
    """Tamburo a cornice medievale: pelle (risonanza 180–600 Hz) + schiocco delle dita; niente basse profonde."""
    t = t_axis(0.25)
    x = bp(rng.standard_normal(len(t)), 160, 650) * np.exp(-t * 22) * 0.8 + sine(190, t) * np.exp(-t * 18) * 0.4
    if slap:
        x += bp(rng.standard_normal(len(t)), 1500, 6000) * np.exp(-t * 60) * 0.5
    place(hp(x, 120) * vel, at, gain, send=0.2, p=-0.2)


def chord_pad(notes, at, dur, gain=0.5, send=0.4):
    place(tremolo(notes, dur, 0.7), at, gain, send=send)


def seq(a, b, step, fn):
    """Chiama fn(t, k, frac) a ogni passo da a a b."""
    t, k = a, 0
    while t < b - 1e-3:
        fn(t, k, (t - a) / max(b - a, 1e-6))
        t += step
        k += 1


def countdown(start, num_at, title_at, end, root=62):
    """Il motivo ricorrente dei cartelli: rullo che sale fino al numero, accordo sul numero, fanfara dei corni sul titolo."""
    roll(start + 0.05, num_at - 0.02, 0.15, 0.85, 0.4)
    stab([root - 12, root, root + 4, root + 7], num_at, 0.9, tim=root - 24)
    fan = [(0, 0, 1), (4, 1, 1), (7, 2, 1), (12, 3, 3)]
    for d, s0, du in fan:
        place(horn(root + d, du * 0.13 + 0.05, 1.0, att=0.015), title_at + s0 * 0.13, 0.5, send=0.35, p=-0.2)
        place(fife(root + d + 12, du * 0.13 + 0.04, 0.9), title_at + s0 * 0.13, 0.4, send=0.3, p=0.2)
    place(tremolo([root, root + 4, root + 7], max(0.4, end - title_at - 0.6), 0.6), title_at + 0.5, 0.35, send=0.4)


# ------------------------------------------------------------------ STILI (uno per guerra)
def tension(a, b, root=50, rate0=3.0, rate1=8.0, gain=1.0):
    """Ostinato di pizzicato che accelera + tremolo grave che cresce (apertura, battaglie)."""
    t = a
    k = 0
    while t < b - 0.02:
        u = (t - a) / max(b - a, 1e-6)
        place(pizz(root + (0, 12, 7, 12)[k % 4], 0.3, 0.4), t, (0.5 + 0.4 * u) * gain, send=0.15, p=0.2 * (-1) ** k)
        t += 1 / (rate0 + (rate1 - rate0) * u)
        k += 1
    place(tremolo([root, root + 7, root + 12], b - a, 0.5), a, 0.35 * gain, send=0.3)


def waltz(a, b, gain=1.0, key=0, color="celesta"):
    """Il valzer del museo (Fa maggiore, 3/4 a 138): arpa al basso, accordi pizzicati, melodia di celesta o del colore richiesto."""
    q = 60 / 138
    mel = [72, 0, 76, 79, 0, 77, 76, 0, 74, 72, 0, 0, 69, 0, 72, 77, 0, 76, 74, 0, 72, 70, 0, 0]
    chords = [[53, 57, 60], [53, 57, 60], [48, 55, 58, 64], [53, 57, 60], [50, 57, 62], [46, 53, 58], [48, 55, 58, 64], [53, 57, 60]]

    def step(t, k, u):
        bar = (k // 3) % len(chords)
        ch = chords[bar]
        if k % 3 == 0:
            place(harp(ch[0] - 12 + key, 1.2), t, 0.55 * gain, send=0.35)
        else:
            for m in ch[1:]:
                place(pizz(m + 12 + key, 0.25, 0.5), t, 0.18 * gain, send=0.2, p=0.3)
        m = mel[k % len(mel)]
        if m:
            inst = {"celesta": celesta, "fiddle": lambda mm, d: fiddle(mm, d, 0.8), "lute": lute, "banjo": banjo, "xylo": xylo, "tuba": lambda mm, d: tuba(mm - 24, d, 0.8, False)}[color]
            place(inst(m + key, q * 1.6), t, 0.5 * gain, send=0.4, p=-0.15)

    seq(a, b, q, step)


def shanty(a, b, gain=1.0, lead=True):
    """Sea shanty in 6/8 (Re minore, semiminima puntata a 104): violino, clavicembalo, pizzicato in "lunga-corta"."""
    e = 60 / 104 / 3
    tune = [62, 0, 65, 69, 0, 67, 65, 64, 62, 64, 0, 60, 62, 0, 65, 69, 0, 72, 70, 69, 67, 69, 0, 0]
    chords = [[50, 57, 62, 65], [48, 55, 60, 64], [50, 57, 62, 65], [45, 52, 57, 61]]

    def step(t, k, u):
        bar = (k // 6) % 4
        ch = chords[bar]
        if k % 3 == 0:
            place(pizz(ch[0] - 12 if ch[0] > 47 else ch[0], 0.4), t, 0.8 * gain, send=0.1)
        if k % 6 == 3:
            for m in ch[1:]:
                place(harpsi(m + 12, 0.5), t, 0.3 * gain, send=0.2, p=0.3)
        if k % 6 == 0:
            for m in ch[1:]:
                place(harpsi(m, 0.5), t, 0.25 * gain, send=0.2, p=-0.3)
        m = tune[k % len(tune)]
        if lead and m:
            place(fiddle(m + 12, e * 1.7, 0.85), t, 0.55 * gain, send=0.3, p=-0.1)
        if k % 6 == 3:
            snare(t, 0.35, 0.2 * gain)

    seq(a, b, e, step)


def minuet_h(a, b, gain=1.0):
    """Minuetto di clavicembalo (il Parlamento del 1738): Re maggiore, 3/4 a 120, ornamenti, basso albertino."""
    q = 60 / 120
    mel = [74, 78, 81, 79, 78, 76, 74, 73, 74, 76, 74, 71, 69, 71, 73, 74, 76, 78, 76, 74, 73, 71, 69, 0]
    bass = [50, 57, 54, 57, 45, 52, 49, 52]

    def step(t, k, u):
        place(harpsi(bass[k % len(bass)], 0.4), t, 0.35 * gain, send=0.2, p=-0.3)
        m = mel[k % len(mel)]
        if m:
            place(harpsi(m, 0.6), t, 0.45 * gain, send=0.25, p=0.25)
            if k % 6 == 5:
                place(harpsi(m + 2, 0.12), t - 0.06, 0.3 * gain, send=0.2, p=0.25)

    seq(a, b, q / 2, step)


def medieval(a, b, gain=1.0, drum=True, flute=True):
    """Italia, 1325: La dorico, liuto in arpeggio, flauto dolce (piffero dolce), tamburo a cornice; 6/8 a 96."""
    e = 60 / 96 / 3
    arp = [57, 64, 69, 64, 67, 64, 55, 62, 67, 62, 66, 62]
    tune = [(69, 0, 3), (71, 3, 1), (72, 4, 2), (71, 6, 2), (69, 8, 1), (67, 9, 3), (66, 12, 2), (67, 14, 1), (69, 15, 3), (64, 18, 6)]

    def step(t, k, u):
        place(lute(arp[k % len(arp)], 0.9), t, 0.4 * gain, send=0.3, p=0.2 * (-1) ** k)
        if drum and k % 6 in (0, 3, 5):
            framedrum(t, 0.9 if k % 6 == 0 else 0.5, 0.35 * gain, slap=k % 6 == 5)

    seq(a, b, e, step)
    if flute:
        L = 24 * e
        t0 = a
        while t0 < b - 1:
            for m, s0, d in tune:
                if t0 + s0 * e < b - 0.1:
                    place(fife(m + 12, min(d * e * 0.95, b - (t0 + s0 * e)), 0.7), t0 + s0 * e, 0.45 * gain, send=0.4, p=-0.2)
            t0 += L


def ticking(a, b, gain=1.0, bpm=128, root=52):
    """Zanzibar: il ticchettio dell'orologio sul battito, pizzicato a pedale e tremolo che cresce (Mi minore)."""
    q = 60 / bpm

    def step(t, k, u):
        tick(t, (0.25 + 0.15 * (k % 2 == 0)) * gain)
        if k % 2 == 0:
            place(pizz(root - 12 + (0, 0, 3, 2)[(k // 2) % 4], 0.35), t, 0.7 * gain, send=0.1)
        if k % 8 == 4:
            place(pizz(root + 7, 0.3, 0.6), t, 0.35 * gain, send=0.2, p=0.3)

    seq(a, b, q, step)
    place(tremolo([root, root + 3, root + 7], b - a, 0.5), a, 0.3 * gain, send=0.35)


def folk(a, b, gain=1.0, key=0, fid=True, bpm=104):
    """Folk americano (Sol maggiore, 2/4): banjo in "roll" a crome, basso boom-chick, violino col motivo."""
    e = 60 / bpm / 2
    roll_pat = [67, 71, 74, 79, 71, 74, 67, 74]
    tune = [79, 79, 81, 83, 81, 79, 76, 74, 76, 79, 79, 76, 74, 0, 74, 0, 79, 79, 81, 83, 86, 83, 81, 79, 81, 79, 76, 74, 79, 0, 0, 0]
    chords = [[43, 59, 62], [43, 59, 62], [48, 60, 64], [43, 59, 62], [43, 59, 62], [38, 57, 62], [43, 59, 62], [43, 59, 62]]

    def step(t, k, u):
        bar = (k // 4) % len(chords)
        ch = chords[bar]
        sh = 5 if ch[0] == 48 else -5 if ch[0] == 38 else 0
        place(banjo(roll_pat[k % 8] + sh + key, 0.35, 0.8 if k % 2 else 1.0), t, 0.35 * gain, send=0.15, p=0.35)
        if k % 2 == 0:
            place(pizz(ch[0] + key + (0 if k % 4 == 0 else 7), 0.35), t, 0.75 * gain, send=0.1)
        else:
            for m in ch[1:]:
                place(pizz(m + key, 0.2, 0.5), t, 0.15 * gain, send=0.1, p=-0.3)
        m = tune[k % len(tune)]
        if fid and m:
            place(fiddle(m + key, e * 1.8, 0.8, slide=-0.6 if k % 8 == 0 else 0), t, 0.45 * gain, send=0.3, p=-0.2)

    seq(a, b, e, step)


def bugle(at, gain=1.0, root=67):
    """La chiamata della tromba militare (note naturali): corno brillante, attacchi netti."""
    call = [(0, 0, 1), (0, 1, 0.5), (5, 1.5, 0.5), (9, 2, 1), (12, 3, 1), (9, 4, 0.5), (12, 4.5, 2)]
    u = 0.14
    for d, s0, du in call:
        place(horn(root + d, du * u * 1.05, 1.0, att=0.01), at + s0 * u, 0.6 * gain, send=0.4)


def oompah(a, b, gain=1.0, key=0, bpm=112, mel=True, xy=True):
    """Marcetta degli emù (Sol maggiore, 2/4 a 112): tuba oom-pah, rullante, xilofono col motivo, corno in risposta."""
    e = 60 / bpm / 2
    tune = [74, 0, 79, 0, 83, 81, 79, 0, 78, 0, 81, 0, 79, 76, 74, 0, 74, 0, 79, 0, 83, 86, 84, 83, 81, 79, 78, 81, 79, 0, 0, 0]
    bass = [43, 50, 43, 50, 38, 45, 43, 50]

    def step(t, k, u):
        if k % 2 == 0:
            place(tuba(bass[(k // 2) % len(bass)] + key, e * 0.9, 0.9), t, 0.8 * gain, send=0.1)
            snare(t, 0.35, 0.22 * gain)
        else:
            for m in ([59, 62, 67] if (k // 8) % 2 == 0 else [57, 62, 66]):
                place(pizz(m + key, 0.2, 0.5), t, 0.18 * gain, send=0.1, p=0.3)
            snare(t, 0.2, 0.15 * gain)
        m = tune[k % len(tune)]
        if mel and m:
            if xy:
                place(xylo(m + key, 0.35, 0.8), t, 0.45 * gain, send=0.2, p=-0.2)
            else:
                place(horn(m + key - 12, e * 1.8, 0.9), t, 0.4 * gain, send=0.3, p=-0.2)

    seq(a, b, e, step)


def ragtime(a, b, gain=1.0):
    """Il "cartone" anni '30 e il cinema muto: pianoforte stride (basso sui tempi forti, accordi sui deboli) e melodia sincopata."""
    e = 60 / 138 / 2
    mel = [79, 0, 81, 79, 0, 76, 79, 0, 84, 83, 0, 81, 79, 0, 76, 0]
    bass = [43, 55, 38, 55, 48, 52, 43, 50]
    ch = [[59, 62, 67], [57, 62, 66], [60, 64, 67], [59, 62, 67]]

    def step(t, k, u):
        if k % 2 == 0:
            place(piano(bass[(k // 2) % 8], 0.5, 0.9), t, 0.6 * gain, send=0.15)
        else:
            for m in ch[(k // 4) % 4]:
                place(piano(m, 0.35, 0.7), t, 0.3 * gain, send=0.15, p=0.2)
        m = mel[k % len(mel)]
        if m:
            place(piano(m + 12, 0.4, 0.9), t + 0.01, 0.4 * gain, send=0.2, p=-0.2)

    seq(a, b, e, step)


def galop2(a, b, gain=1.0, rate=1.0, key=0):
    """Il galop nuovo dei conigli (Re minore, 160): xilofono in semicrome con un disegno diverso, oom-pah di pizzicato."""
    x = 60 / 160 / 4 / rate
    pat = [[74, 77, 81, 77, 74, 77, 81, 86], [73, 76, 81, 76, 73, 76, 79, 85], [74, 77, 81, 77, 82, 81, 77, 74], [73, 69, 73, 76, 81, 79, 76, 73]]
    chs = [[50, 57, 62, 65], [45, 57, 61, 64], [50, 57, 62, 65], [45, 57, 61, 64]]

    def step(t, k, u):
        bar = (k // 8) % 4
        i = k % 8
        place(xylo(pat[bar][i] + key, 0.3, 0.9 if i % 2 == 0 else 0.6), t, 0.5 * gain, send=0.18, p=0.25)
        ch = chs[bar]
        if i % 4 == 0:
            place(pizz(ch[0] - 12 + key, 0.4), t, 0.9 * gain, send=0.1)
        if i % 4 == 2:
            for m in ch[1:]:
                place(pizz(m + key, 0.25, 0.4), t, 0.22 * gain, send=0.1, p=-0.3)
            snare(t, 0.5, 0.28 * gain)

    seq(a, b, x, step)


NAP2 = [(65, 0, 1), (69, 1, 1), (72, 2, 2), (77, 4, 1.5), (76, 5.5, 0.5), (74, 6, 1), (72, 7, 1), (70, 8, 2), (69, 10, 1), (67, 11, 1), (65, 12, 4)]


def nap2(a, gain=1.0, e=0.26):
    """Il tema di Napoleone per questo video (Fa maggiore, pomposo, diverso da quello dello Short)."""
    for m, s0, d in NAP2:
        place(horn(m, d * e * 0.98, 0.95), a + s0 * e, 0.5 * gain, send=0.35, p=-0.15)
        place(horn(m - 4 if m % 12 in (9, 4) else m - 3, d * e * 0.98, 0.8), a + s0 * e, 0.26 * gain, send=0.35, p=0.2)
    for ch, s0 in [([41, 57, 60, 65], 0), ([46, 58, 62, 65], 4), ([41, 57, 60, 65], 8), ([48, 55, 60, 64], 10), ([41, 57, 60, 65], 12)]:
        place(tremolo(ch[1:], 4 * e, 0.7), a + s0 * e, 0.38 * gain, send=0.25)
        place(pizz(ch[0], 0.6), a + s0 * e, 0.8 * gain, send=0.1)


def hunt2(at, gain=1.0):
    """La chiamata della caccia (nuova): note naturali in Fa, ritmo puntato."""
    e = 0.15
    call = [(60, 0, 1.5), (65, 1.5, 0.5), (69, 2, 1), (72, 3, 1), (69, 4, 1.5), (72, 5.5, 0.5), (77, 6, 3)]
    for m, s0, d in call:
        place(horn(m, d * e * 1.05, 1.0), at + s0 * e, 0.55 * gain, send=0.4, p=-0.2)
        place(horn(m - 5, d * e * 1.05, 0.85), at + s0 * e, 0.28 * gain, send=0.4, p=0.25)


def solemn(a, b, chords, gain=1.0):
    """Accordi solenni e rispettosi (archi + corni piano), per i caduti e Gettysburg."""
    d = (b - a) / len(chords)
    for i, ch in enumerate(chords):
        place(tremolo(ch, d * 1.1, 0.45), a + i * d, 0.4 * gain, send=0.5)
        for j, m in enumerate(ch[1:3]):
            place(horn(m, d * 1.05, 0.6, att=0.25), a + i * d, 0.22 * gain, send=0.5, p=-0.2 + 0.4 * j)


# ================================================================== COMPOSIZIONE
Dm = [50, 57, 62, 65]
A7 = [45, 57, 61, 67]
F = [41, 57, 60, 65]
Bb = [46, 58, 62, 65]
G = [43, 59, 62, 67]
Cmaj = [48, 60, 64, 67]
D7 = [50, 57, 60, 66]
Em = [40, 55, 59, 64]
Am = [45, 57, 60, 64]

# ---------------- APERTURA
tension(0.0, C["seventy"] - 0.05, 50, 3.0, 9.0, 0.9)
stab(Dm, C["seventy"], 0.9, tim=50)
tension(C["seventy"] + 0.4, C["no0"] - 0.35, 50, 4.0, 10.0, 0.8)
roll(C["saysNo"], C["no0"] - 0.3, 0.2, 0.9, 0.35)
silence(C["no0"] - 0.3, C["no0"] - 0.02)
stab([50, 53, 57], C["no0"], 0.8, tim=50)
place(bassoon(46, 0.5, 0.9, bend=-0.6), C["because0"] + 0.2, 0.6, send=0.2)
place(xylo(81, 0.4), C["pig0"], 0.5, send=0.3)
place(xylo(86, 0.4), C["pig0"] + 0.12, 0.45, send=0.3)
place(bassoon(41, 0.35, 0.9, stacc=True), C["pig0"] + 0.25, 0.6, send=0.2)
# il museo: valzer, colpi leggeri su ogni guerra
waltz(S["gallery"] + 0.1, S["title"] - 0.2, 0.85)
for k in ("bucketW", "minutes0", "army0", "birds0"):
    place(bell(84, 1.8, 0.7), C[k], 0.35, send=0.5)
# il titolo
roll(S["title"] - 0.6, C["theseAre"] - 0.02, 0.2, 0.9, 0.4)
stab([50, 62, 66, 69], C["theseAre"], 1.0, tim=50, top=86)
stab([55, 62, 67, 71], C["dumbest0"], 0.9)
for i, m in enumerate([74, 79, 83, 86]):
    place(horn(m - 12, 0.18 if i < 3 else 0.7, 1.0, att=0.012), C["dumbest0"] + 0.25 + i * 0.13, 0.5, send=0.35)
    place(fife(m, 0.16 if i < 3 else 0.6), C["dumbest0"] + 0.25 + i * 0.13, 0.45, send=0.3)
# Napoleone fiero, poi scappa
nap2(S["napProud"] + 0.1, 0.9, e=0.25)
stab([41, 57, 60, 65], C["europe0"], 0.8)
silence(C["ran0"] - 0.12, C["ran0"] - 0.01)
galop2(C["ran0"], S["earTease"] - 0.05, 1.0)
silence(S["earTease"] + 0.05, C["butFirst"] + 0.05)
place(pizz(62, 0.5, 0.5), C["butFirst"] + 0.3, 0.6, send=0.3)
place(celesta(81, 1.2), C["ear0"], 0.45, send=0.5)

# ---------------- 6 · JENKINS
countdown(S["rank6"], C["number6"], C["jenkinsTitle"], S["cubaMap"], 62)
shanty(S["cubaMap"], S["guarda"] - 0.05, 0.9)
tension(S["guarda"], S["sword"] - 0.1, 50, 3.0, 6.0, 0.7)
stab(Dm, C["stops"], 0.6)
tension(S["sword"], C["cutsOff"] - 0.25, 50, 5.0, 12.0, 0.85)
silence(C["cutsOff"] - 0.25, C["cutsOff"] - 0.01)
stab([50, 56, 62, 65], C["cutsOff"], 1.0, tim=50)
stab([50, 56, 62, 68], C["earCut"], 0.8)
deflate(C["handed"] - 0.1, 62, 3, 0.7)
tension(S["kingThreat"], S["sailHome"] - 0.05, 45, 2.5, 4.0, 0.6)
shanty(S["sailHome"], S["shelf"], 0.75, lead=True)
seq(S["shelf"], S["trade"], 60 / 70, lambda t, k, u: (tick(t, 0.3), place(harpsi(62 + (k % 2) * 7, 0.6), t, 0.3, send=0.3)))
roll(C["y1738"] - 0.4, C["y1738"], 0.2, 0.7, 0.3)
oompah(C["y1738"], S["needReason"], 0.55, key=7, xy=False)
stab(Dm, C["furious"], 0.7)
seq(S["needReason"], S["commons"], 60 / 96 / 2, lambda t, k, u: place(pizz((57, 60, 62, 65)[k % 4], 0.25, 0.5), t, 0.45, send=0.2, p=0.3 * (-1) ** k))
minuet_h(S["commons"], S["uproar"] - 0.3, 0.9)
silence(S["uproar"] - 0.25, C["exploded"] - 0.01)
stab([50, 57, 62, 66, 69], C["exploded"], 1.0, tim=50, top=86)
galop2(S["uproar"] + 0.4, S["declare"] - 0.1, 0.7, key=0)
roll(S["declare"], C["declared"] - 0.02, 0.2, 0.9, 0.4)
stab([50, 62, 66, 69], C["declared"], 1.0, tim=50)
for i, m in enumerate([69, 74, 78, 81]):
    place(horn(m - 12, 0.2 if i < 3 else 0.8, 1.0, att=0.012), C["declared"] + 0.3 + i * 0.14, 0.45, send=0.35)
place(horn(57, 0.6, 0.8, mute=True), C["bodyPart"], 0.5, send=0.4)
place(horn(55, 0.9, 0.8, mute=True), C["bodyPart"] + 0.55, 0.45, send=0.4)
# la guerra vera: marcia scura e rispettosa
tension(S["seaBattle"], S["meltMap"], 45, 3.0, 5.0, 0.8)
for k in ("dragged", "shipsSank", "thousandsDied"):
    place(timp(45, 0.8), C[k], 0.6, send=0.3)
solemn(S["meltMap"], S["nobodyWon"] - 0.1, [[45, 57, 60, 64], [41, 57, 60, 65], [43, 55, 59, 62], [45, 57, 61, 64]], 0.9)
silence(S["nobodyWon"] - 0.08, S["nobodyWon"] + 0.05)
deflate(C["nobodyWon"] + 0.05, 60, 4, 0.8)
for i, m in enumerate([81, 84, 88]):
    place(celesta(m, 1.0), C["nobodyKnows"] + i * 0.18, 0.4, send=0.5)
seq(S["sillier"], C["orDidIt"] - 0.15, 60 / 112 / 2, lambda t, k, u: place(pizz((62, 65, 69, 72, 69, 65)[k % 6], 0.25, 0.5), t, 0.4 + 0.2 * u, send=0.2, p=0.3 * (-1) ** k))
silence(C["orDidIt"] - 0.12, S["rank5"] + 0.02)
place(bassoon(50, 0.4, 0.9, bend=2), C["orDidIt"] + 0.35, 0.6, send=0.3)

# ---------------- 5 · IL SECCHIO
countdown(S["rank5"], C["number5"], C["bucketTitle"], S["italyMap"], 57)
medieval(S["italyMap"], S["sneak"] - 0.05, 0.9)
stab(Am, C["hate"], 0.7)
# la notte: pizzicato in punta di piedi
seq(S["sneak"], S["wantsBack"], 60 / 120, lambda t, k, u: (place(pizz((45, 52, 48, 52)[k % 4], 0.25, 0.3), t, 0.5, send=0.2), place(celesta(81 - (k % 3) * 3, 0.5), t, 0.18, send=0.6) if k % 4 == 3 else None))
place(xylo(88, 0.4), C["steal"], 0.5, send=0.3)
place(lute(57, 1.0), S["wantsBack"] + 0.1, 0.5, send=0.4)
place(lute(64, 1.0), S["wantsBack"] + 0.6, 0.5, send=0.4)
silence(C["modenaNo"] - 0.15, C["modenaNo"] - 0.01)
stab([45, 52, 57, 60], C["modenaNo"], 0.9, tim=45)
# i due eserciti
seq(S["bolArmy"], S["modArmy"], 60 / 100 / 2, lambda t, k, u: framedrum(t, 1.0 if k % 2 == 0 else 0.6, 0.5 + 0.2 * u, slap=k % 4 == 3))
for i, m in enumerate([57, 64, 69]):
    place(horn(m, 0.6, 0.9), C["thirtyThousand"] + i * 0.25, 0.4, send=0.4)
seq(S["modArmy"], S["wins"] - 0.1, 60 / 100 / 2, lambda t, k, u: framedrum(t, 0.6 if k % 2 == 0 else 0.35, 0.3, slap=False))
place(fife(81, 0.4, 0.6), C["sevenThousand"] + 0.2, 0.35, send=0.4)
silence(C["twist5"] - 0.1, C["twist5"] + 0.3)
roll(C["twist5"] + 0.4, C["modenaWins"] - 0.02, 0.2, 0.8, 0.35)
stab([45, 57, 61, 64], C["modenaWins"], 1.0, tim=45, top=85)
solemn(S["field"], S["chase"] - 0.1, [[45, 57, 60, 64], [41, 57, 60, 65]], 0.8)
galop2(S["chase"], S["grabBucket"] + 0.2, 0.85, rate=1.05, key=-5)
stab([45, 57, 61, 64], C["grabBucket"], 0.9)
seq(S["historians"], S["popes"], 60 / 108 / 2, lambda t, k, u: place(harpsi((57, 60, 64, 69, 64, 60)[k % 6], 0.4), t, 0.35, send=0.25, p=0.3 * (-1) ** k))
for i, ch in enumerate([[45, 57, 64, 69], [41, 57, 65, 69], [43, 55, 62, 67]]):
    place(tremolo(ch, 1.0, 0.7), S["popes"] + i * 0.95, 0.4, send=0.5)
    place(horn(ch[2], 0.95, 0.8, att=0.1), S["popes"] + i * 0.95, 0.3, send=0.5)
stab([45, 57, 61, 64], C["trophyW"], 0.8, top=88)
medieval(S["poem"], S["opera"] - 0.05, 0.7, drum=False)
# l'opera comica
for i, (m, d) in enumerate([(69, 0.3), (73, 0.3), (76, 0.3), (81, 0.9)]):
    place(horn(m, d, 1.0, att=0.02), S["opera"] + 0.05 + i * 0.28, 0.5, send=0.5)
    place(harpsi(m - 12, 0.5), S["opera"] + 0.05 + i * 0.28, 0.4, send=0.3)
place(bell(81, 2.5, 0.8), C["andBucket"], 0.4, send=0.6)
medieval(S["tower"] + 0.3, S["waiting"], 0.6, drum=False, flute=False)
seq(S["waiting"], S["rank4"] - 0.3, 60 / 60, lambda t, k, u: tick(t, 0.3 * (1 - 0.5 * u)))
place(lute(57, 1.6), C["notBack"] + 0.2, 0.5, send=0.5)

# ---------------- 4 · ZANZIBAR
countdown(S["rank4"], C["number4"], C["zanTitle"], S["zanMap"], 64)
seq(C["shortest"], S["zanMap"], 60 / 128, lambda t, k, u: tick(t, 0.3))
ticking(S["zanMap"], S["flagHalf"], 0.8)
place(horn(52, 1.6, 0.6, att=0.2), C["dies"], 0.4, send=0.5)
place(horn(59, 1.6, 0.6, att=0.2), C["dies"], 0.3, send=0.5)
oompah(S["throne"], S["khalid"] - 0.05, 0.5, key=2, xy=False)
seq(S["khalid"], S["ultimatum"], 60 / 128 / 2, lambda t, k, u: place(bassoon((40, 43, 47, 43)[k % 4], 0.18, 0.8, stacc=True), t, 0.5, send=0.15) if k % 2 == 0 else None)
stab(Em, C["declares"], 0.8)
ticking(S["ultimatum"], S["bombard"] - 0.4, 0.9, bpm=136)
roll(C["fewThousand"], S["bombard"] - 0.4, 0.2, 0.8, 0.3)
silence(C["openFire"] - 0.3, C["openFire"] - 0.01)
for i in range(5):
    stab([40, 52, 55, 59], C["openFire"] + i * 0.42, 0.7 + 0.06 * i, tim=40 if i % 2 == 0 else None)
roll(C["openFire"] + 0.2, C["over"] - 0.25, 0.4, 1.0, 0.35)
silence(C["over"] - 0.22, C["over"] - 0.01)
stab([52, 59, 64, 67], C["over"], 0.9, tim=40, top=88)
deflate(S["sunk"] + 0.2, 59, 4, 0.7)
solemn(S["scale"], S["stopwatch"] - 0.1, [[40, 55, 59, 64], [36, 55, 60, 64]], 0.7)
seq(S["stopwatch"], S["cinema"], 0.125, lambda t, k, u: tick(t, 0.22 + 0.1 * (k % 4 == 0)))
ragtime(S["cinema"], S["escape"], 0.8)
seq(S["escape"], S["rank3"] - 0.2, 60 / 150 / 2, lambda t, k, u: place(pizz((64, 67, 71, 76, 71, 67)[k % 6] - 12, 0.2, 0.5), t, 0.5, send=0.15, p=0.3 * (-1) ** k))

# ---------------- 3 · IL MAIALE
countdown(S["rank3"], C["number3"], C["pigTitle"], S["pnwMap"], 67)
folk(S["pnwMap"], S["twoFlags"], 0.85)
silence(C["problem"] - 0.1, C["problem"] + 0.05)
tension(C["problem"] + 0.05, S["fence"], 43, 2.5, 5.0, 0.6)
folk(S["fence"], S["cutlarDoor"], 0.6, fid=False, bpm=92)
folk(S["cutlarDoor"], S["potatoes"], 0.7, bpm=104)
seq(S["potatoes"], C["again"] - 0.05, 0.16, lambda t, k, u: place(xylo((79, 83, 81, 86)[k % 4], 0.3, 0.7), t, 0.35, send=0.2))
stab(G, C["again"], 0.7)
silence(C["shoots"] + 0.1, C["shoots"] + 0.45)
place(fiddle(67, 1.6, 0.7), S["griffin"] + 0.1, 0.4, send=0.5)
place(fiddle(66, 1.4, 0.7), S["griffin"] + 1.6, 0.4, send=0.5)
seq(S["haggle"], S["arrest"], 60 / 120 / 2, lambda t, k, u: place(pizz((55, 59, 62, 59)[k % 4], 0.22, 0.5), t, 0.45, send=0.15))
stab([43, 55, 59, 62], C["hundred"], 0.8)
tension(S["arrest"], S["callArmy"] - 0.05, 43, 4.0, 8.0, 0.6)
bugle(S["callArmy"] + 0.05, 0.9, 67)
# l'escalation: una marcia che sale di un semitono a ogni battuta del racconto
oompah(S["landing"], S["escalate"], 0.6, key=0, xy=False)
for i, (a, b) in enumerate([(S["escalate"], C["moreMen"]), (C["moreMen"], C["moreShips"]), (C["moreShips"], S["camp"])]):
    oompah(a, b, 0.6 + 0.08 * i, key=1 + i, xy=False)
    stab([43 + 1 + i, 55 + 1 + i, 59 + 1 + i, 62 + 1 + i], a, 0.6)
oompah(S["camp"], S["bay"], 0.8, key=4, xy=False)
stab([47, 59, 63, 66], C["fourSixtyOne"], 0.8, tim=47)
nap2(S["bay"] + 0.2, 0.7, e=0.24)  # i corni britannici, pomposi
stab([41, 57, 60, 65], C["seventyCannons"], 0.8)
stab([41, 57, 60, 65, 69], C["twoThousandMen"], 0.9, tim=41)
# lo stallo da western: quasi silenzio, una nota tenuta che trema
place(tremolo([43, 50], C["oneGunshot"] + 1.5 - S["standoff"], 0.4), S["standoff"], 0.35, send=0.5)
place(fiddle(74, 1.8, 0.5), C["twoNations"] + 0.5, 0.25, send=0.6)
silence(S["overPig"] - 0.4, S["overPig"] + 0.02)
place(bassoon(43, 0.5, 0.9, bend=-1), C["overPig"] + 0.1, 0.7, send=0.3)
place(xylo(91, 0.4), C["overPig"] + 0.35, 0.4, send=0.3)
seq(S["governor"], C["governor"] - 0.1, 60 / 100 / 2, lambda t, k, u: place(pizz((43, 47, 50, 47)[k % 4], 0.22, 0.4), t, 0.4, send=0.15))
oompah(C["governor"], S["baynes"] - 0.05, 0.6, key=5, xy=False)
stab([48, 60, 64, 67], C["landAttack"], 0.8)
silence(C["refuses"] - 0.15, C["refuses"] - 0.01)
stab([43, 55, 58, 62], C["refuses"], 0.9, tim=43)
minuet_h(S["squabble"], S["stay"], 0.6)
stab(G, C["squabble"], 0.6, top=86)
tension(S["stay"], C["stay"] - 0.2, 43, 3.0, 6.0, 0.6)
silence(C["stay"] - 0.15, C["stay"] + 0.9)
seq(S["seasons"], S["holidays"], 0.1, lambda t, k, u: place(celesta((79, 83, 86, 91)[k % 4], 0.5), t, 0.3, send=0.5))
folk(S["holidays"], S["envoys"], 0.9, bpm=116)
for k in ("visiting", "holidays"):
    place(bell(91, 1.6, 0.7), C[k], 0.3, send=0.5)
minuet_h(S["envoys"], S["kaiser"], 0.7)
roll(S["kaiser"], C["givesUS"] - 0.02, 0.2, 0.8, 0.35)
stab([43, 55, 59, 62, 67], C["givesUS"], 0.9, tim=43, top=91)
# la lapide: un "silenzio" di tromba lento, buffo ma rispettoso
for i, (m, d) in enumerate([(67, 0.5), (67, 0.25), (72, 1.2), (67, 0.5), (72, 0.25), (76, 1.4)]):
    place(horn(m, d, 0.7, att=0.06), S["grave"] + 0.2 + sum(dd for _, dd in [(67, 0.5), (67, 0.25), (72, 1.2), (67, 0.5), (72, 0.25), (76, 1.4)][:i]) * 0.55, 0.4, send=0.5)
solemn(S["pickettLater"], S["gettysburg"], [[43, 55, 58, 62], [41, 53, 57, 60]], 0.7)
solemn(S["gettysburg"], S["rank2"] - 0.2, [[38, 53, 57, 62], [34, 53, 58, 62], [36, 52, 55, 60], [38, 54, 57, 62]], 0.85)

# ---------------- 2 · GLI EMÙ
countdown(S["rank2"], C["number2"], C["emuTitle"], S["ausMap"], 67)
oompah(S["ausMap"], S["crash"], 0.75)
silence(C["crashed"] - 0.12, C["crashed"] - 0.01)
deflate(C["crashed"], 55, 4, 0.8)
tension(S["emusCome"], C["emusCame"] + 0.4, 43, 2.0, 4.0, 0.6)
place(bassoon(43, 0.6, 0.9, bend=1), C["emusCame"] + 0.3, 0.6, send=0.3)
galop2(S["herd"], S["ruler"], 0.85, key=-7)
stab([43, 55, 59, 62], C["twentyK"], 0.7)
for i, m in enumerate([31, 38, 43]):
    place(tuba(m + 12, 0.4, 1.0, False), C["giant"] + i * 0.25, 0.7, send=0.2)
galop2(S["speed"], S["fences"], 0.8, rate=1.2, key=-7)
seq(S["fences"], S["office"], 60 / 96 / 2, lambda t, k, u: place(bassoon((43, 47, 50, 47, 45, 48, 52, 48)[k % 8], 0.2, 0.8, stacc=True), t, 0.5, send=0.15) if k % 2 == 0 else snare(t, 0.2, 0.12))
stab([43, 55, 58, 62], C["flattened"], 0.5)
place(fiddle(62, 1.4, 0.5), S["office"] + 0.2, 0.3, send=0.5)
roll(C["govSent"], C["theArmy"] - 0.25, 0.2, 0.9, 0.4)
silence(C["theArmy"] - 0.22, C["theArmy"] - 0.01)
stab([43, 55, 59, 62, 67], C["theArmy"], 1.0, tim=43, top=91)
for i, m in enumerate([67, 71, 74, 79]):
    place(horn(m - 12, 0.18 if i < 3 else 0.6, 1.0, att=0.012), C["theArmy"] + 0.35 + i * 0.13, 0.45, send=0.35)
oompah(C["meredith0"], S["cartoon"], 0.65, xy=True)
for k in ("twoSoldiers", "twoLewis", "tenThousand"):
    stab([43, 55, 59, 62], C[k], 0.45)
ragtime(S["cartoon"], S["disaster"] - 0.05, 0.9)
silence(C["disaster"] - 0.1, C["disaster"] - 0.01)
deflate(C["disaster"] + 0.05, 55, 4, 0.9)
seq(S["range"], S["scatter"], 60 / 100 / 2, lambda t, k, u: place(pizz((43, 50, 55, 50)[k % 4], 0.22, 0.4), t, 0.4, send=0.2))
galop2(C["openedFire"], S["ambush"] - 0.05, 0.85, rate=1.1, key=-7)
seq(S["ambush"], S["approach"], 60 / 120 / 2, lambda t, k, u: place(pizz((55, 58, 62, 58)[k % 4] + (k // 8) % 2, 0.18, 0.5), t, 0.4, send=0.2, p=0.3 * (-1) ** k))
tension(S["approach"], C["waited"] - 0.1, 43, 2.0, 6.0, 0.8)
silence(C["waited"] - 0.05, C["aimed"] - 0.1)
seq(C["waited"] + 0.1, C["aimed"], 0.5, lambda t, k, u: tick(t, 0.35))
place(tremolo([55, 58, 62], C["fired"] - C["aimed"], 0.7), C["aimed"], 0.4, send=0.3)
stab([43, 55, 58, 62], C["fired"], 0.8)
silence(C["jammed"] - 0.15, C["jammed"] - 0.01)
deflate(C["jammed"] + 0.05, 55, 4, 1.0)
galop2(C["truckW"], S["tangled"], 0.8, rate=0.95, key=-7)
tension(S["tangled"], C["crashed2"] - 0.15, 43, 5.0, 12.0, 0.8)
silence(C["crashed2"] - 0.12, C["crashed2"] - 0.01)
stab([43, 55, 58, 62, 67], C["crashed2"], 1.0, tim=43)
for i, m in enumerate([79, 83, 86, 91]):
    place(celesta(m, 1.0), S["observers"] + 0.2 + i * 0.2, 0.35, send=0.6)
for i, (m, d) in enumerate([(55, 1.0), (59, 0.5), (62, 1.5), (60, 1.0)]):
    place(horn(m, d, 0.8, att=0.1), S["leader"] + 0.3 + i * 1.1, 0.4, send=0.5)
place(tremolo([43, 50, 55], S["report"] - S["leader"], 0.4), S["leader"], 0.3, send=0.5)
seq(S["report"], S["impressed"], 60 / 120 / 2, lambda t, k, u: place(harpsi((55, 59, 62, 67)[k % 4], 0.3), t, 0.3, send=0.2) if k % 2 == 0 else tick(t, 0.15))
for k in ("rounds", "claimed"):
    stab([43, 55, 59, 62], C[k], 0.5)
for i, (m, d) in enumerate([(67, 0.6), (71, 0.6), (74, 1.2)]):
    place(horn(m, d, 0.85, att=0.05), C["impressed"] + 0.1 + i * 0.5, 0.4, send=0.5)
oompah(S["emuDivision"], S["tanks"], 0.9, key=0, xy=False)
stab([43, 55, 59, 62, 67], C["anyArmy"], 0.9, tim=43)
oompah(S["tanks"], S["wentHome"] - 0.05, 0.9, key=-2, bpm=96, xy=False)
stab([41, 53, 57, 60], C["tanks"], 1.0, tim=41)
deflate(C["wentHome"] + 0.05, 55, 4, 0.8)
seq(C["emusStayed"], C["australiaLost"] - 0.2, 60 / 100 / 2, lambda t, k, u: place(pizz((55, 59, 62, 59)[k % 4], 0.22, 0.5), t, 0.35, send=0.2))
silence(C["toBirds2"] - 0.15, C["toBirds2"] - 0.01)
stab([43, 55, 59, 62, 67], C["toBirds2"], 1.0, tim=43, top=91)

# ---------------- 1 · I CONIGLI
countdown(S["rank1"], C["number1"], C["battleNapoleon"], S["treaty"], 65)
silence(C["toBunnies"] - 0.12, C["toBunnies"] - 0.01)
stab([41, 57, 60, 65], C["toBunnies"], 0.9, top=89)
nap2(S["treaty"] + 0.2, 0.85)
stab([41, 53, 57, 60], C["crushedRussian"], 0.8, tim=41)
stab([41, 57, 60, 65, 69], C["mostPowerful"], 1.0, tim=41, top=89)
minuet_h(S["berthier"], C["party"] - 0.05, 0.75)
stab([41, 57, 60, 65], C["party"], 0.8, top=93)
for i, m in enumerate([77, 81, 84, 89]):
    place(bell(m, 1.4, 0.6), C["party"] + 0.1 + i * 0.1, 0.25, send=0.5)
seq(S["poster"], C["rabbitHunt"], 60 / 110 / 2, lambda t, k, u: place(pizz((53, 57, 60, 57)[k % 4], 0.22, 0.5), t, 0.4, send=0.2))
hunt2(C["rabbitHunt"], 0.9)
galop2(S["cages"], S["arrives"], 0.6, rate=0.8, key=-2)
nap2(S["arrives"] + 0.2, 0.75, e=0.24)
roll(S["doors"], C["cagesOpen"] - 0.05, 0.3, 0.9, 0.4)
silence(C["cagesOpen"] - 0.04, C["cagesOpen"] + 0.2)
for i in range(7):
    place(xylo(84 - i * 2, 0.3), C["cagesOpen"] + 0.2 + i * 0.06, 0.4, send=0.3)
place(tremolo([53, 56, 60], C["straightAtHim"] - S["charge"], 0.6), S["charge"], 0.4, send=0.4)
place(bassoon(41, 0.5, 0.9, bend=-1), C["dontRun"] + 0.1, 0.6, send=0.3)
silence(C["straightAtHim"] - 0.15, C["straightAtHim"] - 0.01)
galop2(C["straightAtHim"], S["twist"] - 0.05, 1.0, rate=1.1)
stab(Dm, C["straightAtHim"], 0.9)
place(tremolo([62, 65, 69], S["farm"] - S["twist"], 0.4), S["twist"], 0.3, send=0.6)
seq(S["farm"], S["dinner"], 60 / 92 / 3, lambda t, k, u: place(harp((53, 57, 60, 65, 60, 57)[k % 6], 1.0), t, 0.35, send=0.4, p=0.25 * (-1) ** k))
for i, (m, d) in enumerate([(72, 0.9), (77, 0.6), (76, 0.3), (74, 0.9), (72, 1.2)]):
    place(fife(m, d, 0.7), S["farm"] + 0.3 + i * 0.95, 0.4, send=0.45)
seq(S["dinner"], C["dinner"] - 0.1, 0.25, lambda t, k, u: place(harp((65, 69, 72, 77)[k % 4], 1.0), t, 0.3, send=0.5))
place(bell(89, 2.4, 0.9), C["dinner"], 0.45, send=0.5)
galop2(S["swarm"], S["memoir"] - 0.05, 0.9, rate=1.05)
silence(C["nothingWorks"] - 0.1, C["nothingWorks"] - 0.01)
deflate(C["nothingWorks"] + 0.05, 57, 4, 0.8)
minuet_h(S["memoir"], S["flank"], 0.6)
oompah(S["flank"], S["legs"], 0.7, key=-2, xy=False)
stab([41, 53, 57, 60], C["bothSides"], 0.7)
stab([41, 53, 57, 60, 65], C["realArmy"], 0.9, tim=41)
tension(S["legs"], C["retreat"] - 0.1, 50, 4.0, 9.0, 0.7)
deflate(C["retreat"], 57, 3, 0.7)
galop2(S["carriage"], S["thiebault"] - 0.05, 1.0, rate=1.25)
stab(Dm, C["carriage"] + 0.05, 0.9)
seq(S["thiebault"], S["storybook"], 60 / 100 / 2, lambda t, k, u: place(bassoon((50, 53, 57, 53)[k % 4], 0.2, 0.8, stacc=True), t, 0.5, send=0.2) if k % 2 == 0 else None)
place(xylo(86, 0.4), C["funnier"] + 0.2, 0.4, send=0.3)
seq(S["storybook"], S["recap"], 60 / 80 / 3, lambda t, k, u: place(harp((53, 57, 60, 65, 69, 65)[k % 6], 1.4), t, 0.35, send=0.5))
place(celesta(89, 1.6), C["twoHundredYears"], 0.4, send=0.5)

# ---------------- CHIUSURA: il valzer del museo col colore di ogni guerra
marks = ["rEar", "rBucket", "r38", "rPig", "rBirds", "rBunnies"]
colors = ["fiddle", "lute", "celesta", "banjo", "tuba", "xylo"]
waltz(S["recap"] + 0.05, C["rEar"] - 0.05, 0.8)
for i, (k, col) in enumerate(zip(marks, colors)):
    end = C[marks[i + 1]] if i + 1 < len(marks) else S["really"]
    waltz(C[k] - 0.05, end - 0.05, 0.85 + 0.03 * i, key=0, color=col)
    place(bell(84 + i, 1.4, 0.6), C[k], 0.3, send=0.5)
tension(S["really"], C["reallyHappened"] - 0.25, 53, 3.0, 9.0, 0.9)
roll(C["maybe"] + 0.6, C["reallyHappened"] - 0.25, 0.2, 1.0, 0.45)
silence(C["reallyHappened"] - 0.22, C["reallyHappened"] - 0.01)
stab([41, 53, 57, 60, 65, 69], C["reallyHappened"], 1.1, tim=41, top=89)
place(tremolo([53, 57, 60, 65], 2.5, 0.8), C["reallyHappened"] + 0.1, 0.45, send=0.5)
waltz(S["endscreen"] + 0.6, TOTAL - 0.6, 0.7)

# ------------------------------------------------------------------ MIX: riverbero spezzato sui silenzi netti, bus con
# passa-alto, chorus leggero, EQ (spazio per la voce) e compressione; niente energia sotto i 60 Hz; dissolvenza finale
bounds = [0] + CUTS + [len(dry)]
rev = np.zeros_like(wet)
for s, e in zip(bounds[:-1], bounds[1:]):
    if e - s > 10 and np.any(wet[s:e]):
        y = reverb(wet[s:e], 2.2, 1.0, 11, damp=4600)
        rev[s:s + min(len(y), e - s)] += y[: e - s]
mix = dry + rev * 0.7
del dry, wet, rev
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
fade = int(4 * SR)
mix[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 1.5
tmp = OUT.with_suffix(".raw.wav")
OUT.parent.mkdir(parents=True, exist_ok=True)
save(tmp, mix, peak=0.9)
meas = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(tmp), "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
lufs = float([ln for ln in meas.splitlines() if ln.strip().startswith("I:")][-1].split()[1])
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(tmp), "-af", f"volume={-20 - lufs:.2f}dB,alimiter=limit=0.89:level=false", str(OUT)], check=True)
print(f"loudness {lufs:.1f} LUFS -> -20 LUFS")
tmp.unlink()
print("scritto", OUT)
