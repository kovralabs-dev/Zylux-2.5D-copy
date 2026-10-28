"""Short "The Great Moon Hoax" (New York, 1835): colonna sonora originale composta sulla timeline (cue della voce).
Stile dei primi Short (sintetizzata, leggera, ironica) ma NUOVA: un VALZER misterioso da imbonitore (3/4, 150 BPM) in
Re minore per New York e il giornale, che si apre in Fa maggiore sulla Luna "inventata" (meraviglia).
Strumenti nuovi per il canale: CARILLON (lamelle d'acciaio: parziali 1, 2, 5.4, 8.9, attacco con il "tic" del pettine,
leggero chorus), CORO "oo" (seghe scordate filtrate da formanti, attacco lento, vibrato, respiro), PIANOFORTE DA SALOON
(due corde scordate Karplus-Strong + martelletto), CORNETTA dell'imbonitore (ottone brillante con vibrato), GLOCKENSPIEL
(barre: 1, 2.76, 5.4, coda lunga e morbida), ORGANO DA CAMERA per Poe (canne a registri 8'+4'+2 2/3', vibrato lento),
FLAUTO che fischietta (soffio + armoniche, mai sinusoide nuda), TROMBA CON LA SORDINA "wah" per la bugia, legnetti.
Campanelle e suoni acuti ammessi solo se belli (attacco morbido, coda naturale). Niente boati / sub-drop / gran cassa.

Forma (sezioni = inquadrature S, accenti = parole C di cues.json):
 1 apertura: il valzer della Luna in Re minore (carillon, pizzicato "oom", pianoforte "pa-pa", spazzola), su griglia fissa
   (riparte uguale nel loop); "bat-people": glissando d'arpa e glockenspiel; "Moon": coro che si gonfia
 2 New York ci crede: il valzer più pieno; "believes": accordo sorpreso (tremolo + glockenspiel)
 3 la pressa: ostinato meccanico dei legnetti; "1835": colpo col timpano; "The Sun claims": la cornetta dell'imbonitore
 4 Herschel: il suo tema nobile (cornetta + pianoforte), poi la gru sul telescopio: arpeggi che salgono, "giant": accordo pieno
 5 il telescopio ruota: tic della manovella che accelerano; "Moon": accordo magico (coro, arpa, glockenspiel)
 6 le prime pagine: il valzer veloce col pianoforte, un accento su ogni pagina che cade
 7–9 la Luna (unicorni, castori, uomini-pipistrello): il valzer in Fa maggiore (carillon + coro), salti dell'unicorno sul
   glockenspiel, passi del castoro sui legnetti, "with wings": il coro si apre
10 il tempio (3D): il valzer della Luna in pieno (coro, archi, glockenspiel, arpa)
11 la rissa: il valzer accelerato col pianoforte e la spazzola, colpi su "fight" e sullo strappo ("copy")
12–13 Poe: organo da camera in Re minore, tremolo basso; "furious": accordo; "stole": colpo forte, poi SILENZIO
14 "crazy bit": carillon scordato e tremolo che sale   15 "REAL": timbro col timpano
16 la rotta fino al Capo (arpa a onde), poi la ninna nanna innocente del carillon; "no clue": due note buffe del pizzicato
17 il direttore: la cornetta furba che scende   18 la lente: crescendo di archi e coro, SILENZIO prima di "burned"
19 l'incendio: tremolo minore, timpano leggero, colpo su "burned", discesa cromatica sul crollo ("down")
20 il Sole fischietta (flauto) e smette prima di "lied": la tromba con la sordina "wah-wah" da sola   21 "lunacy": valzer storto, una discesa del carillon
22 "And remember": carillon da solo, poi il valzer d'apertura riparte sulla stessa griglia (loop)

Uso:  node tools/export_cues.mjs moon-hoax && .venv/bin/python tools/music/moon_hoax.py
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
CUES = json.loads((ROOT / "src" / "videos" / "moon-hoax" / "data" / "cues.json").read_text())
C, S, TOTAL = CUES["C"], CUES["S"], CUES["total"]
IGNITE = C["sunlight"] + 0.3
OUT = ROOT / "public" / "videos" / "moon-hoax" / "music.wav"
rng = np.random.default_rng(1835)

N = int(np.ceil(TOTAL * SR))
dry = np.zeros((N + 4 * SR, 2))
wet = np.zeros((N + 4 * SR, 2))
GATE = np.ones(N + 4 * SR)
CUTS = []
BPM = 150
B = 60 / BPM  # semiminima (un battito del valzer)
BAR = 3 * B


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
    """Contrabbasso/violoncello pizzicato (l'"oom" del valzer)."""
    k = ("pz", m, dur, bright)
    if k not in _cache:
        t = t_axis(dur)
        x = lp(_ks(mtof(m), dur, 0.985, bright, seed=m), 2800) * np.exp(-t * 5.5)
        x = x + 0.4 * bp(x, 250, 900)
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


def piano(m, dur=0.5, vel=1.0):
    """Pianoforte da saloon: due corde leggermente scordate (Karplus-Strong) + colpo del martelletto + cassa armonica."""
    k = ("pn", m, dur, round(vel, 2))
    if k not in _cache:
        t = t_axis(dur)
        f = mtof(m)
        a = _ks(f, dur, 0.997, 0.45 + 0.3 * vel, seed=m * 3)
        b = _ks(f * 1.0024, dur, 0.997, 0.45 + 0.3 * vel, seed=m * 3 + 1)
        x = (a + b) * 0.5
        x += bp(rng.standard_normal(len(t)), 300, 2400) * np.exp(-t * 120) * 0.25
        x = lp(x, 3200 + 1600 * vel) + 0.25 * bp(x, 180, 600)
        _cache[k] = hp(x * np.exp(-t * 2.2) * np.minimum(t / 0.002, 1), 70) * vel * 0.42
    return _cache[k]


def musicbox(m, dur=1.6, vel=1.0):
    """Carillon: lamella d'acciaio (parziali 1, 2, 5.4, 8.9 con decadimenti diversi), "tic" del cilindro all'attacco,
    leggero battimento tra due lamelle quasi uguali. Attacco morbido di 2 ms, passa-basso a 6 kHz: brillante ma mai stridulo."""
    k = ("mb", m, dur, round(vel, 2))
    if k not in _cache:
        t = t_axis(dur)
        f = mtof(m)
        parts = [(1, 1.0, 1.4), (1.003, 0.35, 1.6), (2.0, 0.18, 3.0), (5.4, 0.1, 9.0), (8.9, 0.04, 16.0)]
        x = np.zeros_like(t)
        for r, a, d in parts:
            x += a * np.sin(2 * np.pi * f * r * t + rng.random() * 6) * np.exp(-t * d)
        x += bp(rng.standard_normal(len(t)), 3000, 8000) * np.exp(-t * 600) * 0.12
        _cache[k] = lp(x * np.minimum(t / 0.002, 1), 6000) * vel * 0.2
    return _cache[k]


def glock(m, dur=2.0, vel=1.0):
    """Glockenspiel: barra d'acciaio (1, 2.76, 5.4), battente morbido, coda lunga e naturale."""
    k = ("gl", m, dur, round(vel, 2))
    if k not in _cache:
        t = t_axis(dur)
        f = mtof(m)
        x = np.sin(2 * np.pi * f * t) * np.exp(-t * 1.6) + 0.22 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 5) + 0.06 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 12)
        _cache[k] = lp(x * np.minimum(t / 0.004, 1), 6500) * vel * 0.18
    return _cache[k]


def choir(notes, dur, vel=1.0, vowel="oo"):
    """Coro "oo/ah": tre voci scordate per nota (seghe) filtrate dalle formanti, attacco lento, vibrato, respiro."""
    t = t_axis(dur)
    o = np.zeros((len(t), 2))
    f1, f2 = (330, 760) if vowel == "oo" else (700, 1150)
    for m in notes:
        f = mtof(m)
        for c in range(2):
            for d in (-0.006, 0.0, 0.006):
                vib = 1 + 0.004 * np.sin(2 * np.pi * (4.6 + c * 0.3) * t + rng.random() * 6) + d * (1 if c else -1) * 0.5
                ph = np.cumsum(f * vib) / SR
                o[:, c] += ((ph % 1) * 2 - 1)
    for c in range(2):
        v = o[:, c]
        o[:, c] = bp(v, f1 * 0.7, f1 * 1.4) * 1.2 + bp(v, f2 * 0.8, f2 * 1.3) * 0.6 + bp(rng.standard_normal(len(t)), 900, 3200) * 0.02
    env = adsr(len(t), min(0.45, dur * 0.4), 0.2, 0.9, min(0.5, dur * 0.3))
    return hp(o * env[:, None], 120) * vel * 0.09 / max(1, len(notes) ** 0.5)


def cornet(m, dur, vel=1.0):
    """Cornetta dell'imbonitore: ottone più brillante del corno, attacco deciso con un piccolo "scoop", vibrato da fiera."""
    t = t_axis(dur)
    f = mtof(m)
    scoop = 2 ** (-0.5 * np.exp(-t / 0.025) / 12)
    vib = 1 + 0.006 * np.sin(2 * np.pi * 5.8 * t) * np.clip((t - 0.15) / 0.2, 0, 1)
    ph = np.cumsum(f * scoop * vib) / SR
    x = np.zeros_like(t)
    for kk in range(1, 12):
        x += np.sin(2 * np.pi * kk * ph) / kk ** (1.7 - 0.4 * vel)
    x = sweep_lp(x, 900, 3200 + 1200 * vel, 0.4) if dur > 0.06 else x
    x += bp(rng.standard_normal(len(t)), 1500, 4500) * 0.012
    return hp(x, 120) * adsr(len(t), 0.02, 0.1, 0.8, 0.07) * vel * 0.2


def muted_wah(m, dur, vel=1.0, bend=0.0):
    """Tromba con la sordina a coppa ("wah-wah"): il filtro si apre e si chiude, glissando verso il basso alla fine."""
    t = t_axis(dur)
    f = mtof(m) * 2 ** (bend * np.clip((t - dur * 0.5) / (dur * 0.5), 0, 1) / 12)
    ph = np.cumsum(f) / SR
    x = np.zeros_like(t)
    for kk in range(1, 14):
        x += np.sin(2 * np.pi * kk * ph) / kk ** 1.3
    wah = 500 + 1300 * np.sin(np.clip(t / dur, 0, 1) * np.pi)
    out = np.zeros_like(x)
    blk = 256
    for i in range(0, len(x), blk):
        c = wah[i]
        out[i:i + blk] = bp(x[max(0, i - 2048):i + blk], c * 0.6, c * 1.6)[-len(x[i:i + blk]):]
    return hp(out, 150) * adsr(len(t), 0.03, 0.1, 0.85, 0.08) * vel * 0.35


def organ(notes, dur, vel=1.0):
    """Organo da camera (Poe): canne a registri 8' + 4' + 2 2/3', soffio d'aria, vibrato lento, attacco "di canna"."""
    t = t_axis(dur)
    o = np.zeros_like(t)
    for m in notes:
        f = mtof(m)
        vib = 1 + 0.0025 * np.sin(2 * np.pi * 5.2 * t)
        ph = np.cumsum(f * vib) / SR
        o += np.sin(2 * np.pi * ph) + 0.5 * np.sin(4 * np.pi * ph) + 0.25 * np.sin(6 * np.pi * ph) + 0.12 * np.sin(8 * np.pi * ph)
    o += bp(rng.standard_normal(len(t)), 600, 3000) * 0.03
    return hp(lp(o, 3200), 80) * adsr(len(t), 0.06, 0.1, 0.9, 0.2) * vel * 0.1 / max(1, len(notes) ** 0.5)


def flute(m, dur, vel=1.0, glide=0.0):
    """Flauto che fischietta (il Sole innocente): fondamentale + armoniche deboli + soffio, vibrato, glissando."""
    t = t_axis(dur)
    f = mtof(m) * 2 ** (glide * (t / dur) / 12) * (1 + 0.007 * np.sin(2 * np.pi * 5.5 * t) * np.clip((t - 0.1) / 0.15, 0, 1))
    ph = np.cumsum(f) / SR
    x = np.sin(2 * np.pi * ph) + 0.18 * np.sin(4 * np.pi * ph) + 0.05 * np.sin(6 * np.pi * ph)
    x += bp(rng.standard_normal(len(t)), 1500, 6000) * 0.07
    return lp(x, 5000) * adsr(len(t), 0.03, 0.06, 0.88, 0.06) * vel * 0.14


def tremolo(notes, dur, vel=1.0):
    """Archi in tremolo (tensione): seghe scordate con l'arco che trema."""
    t = t_axis(dur)
    o = np.zeros((len(t), 2))
    for m in notes:
        f = mtof(m)
        for c in range(2):
            o[:, c] += saw(f * (1 + (c - 0.5) * 0.004), t, rng.random())
    trem = 0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 6.5 * t))
    o = lp(o, 2600) * trem[:, None] * adsr(len(t), 0.08, 0.1, 0.9, 0.15)[:, None] / max(1, len(notes))
    return hp(o, 80) * vel * 0.3


def strings(notes, dur, vel=1.0):
    """Archi tenuti (legato morbido) per il valzer della Luna."""
    t = t_axis(dur)
    o = np.zeros((len(t), 2))
    for m in notes:
        f = mtof(m)
        for c in range(2):
            vib = 1 + 0.003 * np.sin(2 * np.pi * (5 + c * 0.4) * t + rng.random() * 6)
            ph = np.cumsum(f * vib * (1 + (c - 0.5) * 0.003)) / SR
            o[:, c] += (ph % 1) * 2 - 1
    o = lp(o, 2400) * adsr(len(t), min(0.25, dur * 0.3), 0.1, 0.9, min(0.3, dur * 0.3))[:, None] / max(1, len(notes))
    return hp(o, 90) * vel * 0.24


def timp(m, dur=0.6, vel=1.0):
    """Timpano leggero (sopra i 60 Hz), mai boato."""
    t = t_axis(dur)
    f = mtof(m) * (1 - 0.02 * np.exp(-t * 20))
    ph = np.cumsum(f) / SR
    x = np.sin(2 * np.pi * ph) * np.exp(-t * 4.5) + 0.5 * np.sin(2 * np.pi * 1.5 * ph) * np.exp(-t * 7) + 0.3 * np.sin(2 * np.pi * 2 * ph) * np.exp(-t * 9)
    x += bp(rng.standard_normal(len(t)), 200, 2000) * np.exp(-t * 80) * 0.3
    return hp(x, 62) * vel * 0.5


def brush(at, vel=1.0, gain=0.3, long=False):
    """Spazzola sul rullante (il "pa-pa" del valzer): fruscio corto o strisciata."""
    d = 0.22 if long else 0.09
    t = t_axis(d)
    env = np.sin(np.clip(t / d, 0, 1) * np.pi) ** (0.6 if long else 0.3) * np.exp(-t * (6 if long else 30))
    place(bp(rng.standard_normal(len(t)), 2500, 9000) * env * vel * 0.4, at, gain, send=0.12, p=0.2)


def wood(at, m=84, gain=0.4, p=0.0):
    """Legnetto (blocco di legno): risonanza corta + colpo."""
    t = t_axis(0.12)
    f = mtof(m)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 60) + 0.4 * np.sin(2 * np.pi * f * 2.3 * t) * np.exp(-t * 90)
    x += bp(rng.standard_normal(len(t)), 1500, 6000) * np.exp(-t * 300) * 0.3
    place(x * 0.4, at, gain, send=0.12, p=p)


def snare(at, vel=1.0, gain=0.4):
    t = t_axis(0.16)
    body = sine(200, t) * np.exp(-t * 55) * 0.4
    wires = bp(rng.standard_normal(len(t)), 1800, 8000) * np.exp(-t * 32)
    place((body + wires) * vel * 0.5, at, gain, send=0.15, p=0.1)


def roll(a, b, vel0=0.2, vel1=1.0, gain=0.35, rate=24):
    n = int((b - a) * rate)
    for i in range(n):
        u = i / max(n - 1, 1)
        snare(a + i / rate + rng.uniform(-0.003, 0.003), vel0 + (vel1 - vel0) * u, gain)


def stab(chord, at, gain=1.0, dur=0.38, top=None, tim=None):
    """Accento orchestrale corto: cornetta + archi + pianoforte (+ timpano leggero, + glockenspiel). Nessun boato."""
    for i, m in enumerate(chord):
        place(cornet(m, dur, 0.9), at, 0.28 * gain, send=0.3, p=(i - len(chord) / 2) * 0.15)
        place(piano(m - 12, 0.6, 1.0), at, 0.35 * gain, send=0.2)
    place(tremolo(chord, dur * 0.8, 0.8), at, 0.45 * gain, send=0.2)
    snare(at, 0.8, 0.25 * gain)
    if tim is not None:
        place(timp(tim, 0.7), at, 0.6 * gain, send=0.2)
    if top is not None:
        place(glock(top, 2.2), at, 0.6 * gain, send=0.5)


def gliss(a, m0, m1, n, dur, inst="harp", gain=0.4):
    for i in range(n):
        m = int(round(m0 + (m1 - m0) * i / max(1, n - 1)))
        x = harp(m, 1.2) if inst == "harp" else glock(m, 1.2)
        place(x, a + dur * i / n, gain, send=0.45, p=-0.5 + i / max(1, n - 1))


# ------------------------------------------------------------------ ARMONIA E TEMI
# valzer della Luna in Re minore (New York, il giornale): 8 battute, (basso, accordo)
DM = [(38, [62, 65, 69]), (38, [62, 65, 69]), (43, [62, 67, 70]), (45, [61, 64, 67]), (38, [62, 65, 69]), (46, [62, 65, 70]), (43, [62, 64, 67]), (45, [61, 64, 67])]
# melodia del carillon (battuta → [(battito, nota, durata in battiti)])
MEL_DM = [
    [(0, 74, 1), (1, 77, 1), (2, 81, 1)], [(0, 81, 2), (2, 79, 1)], [(0, 77, 1), (1, 79, 1), (2, 82, 1)], [(0, 81, 3)],
    [(0, 74, 1), (1, 77, 1), (2, 81, 1)], [(0, 86, 2), (2, 82, 1)], [(0, 79, 1), (1, 76, 1), (2, 73, 1)], [(0, 76, 2), (2, 73, 1)],
]
# il valzer della Luna "inventata" in Fa maggiore (meraviglia)
FM = [(41, [65, 69, 72]), (38, [65, 69, 74]), (46, [65, 70, 74]), (48, [64, 67, 70]), (41, [65, 69, 72]), (45, [64, 69, 72]), (46, [62, 65, 70]), (48, [64, 67, 70, 72])]
MEL_FM = [
    [(0, 81, 1), (1, 84, 1), (2, 89, 1)], [(0, 88, 2), (2, 86, 1)], [(0, 86, 1), (1, 82, 1), (2, 86, 1)], [(0, 84, 3)],
    [(0, 81, 1), (1, 84, 1), (2, 89, 1)], [(0, 88, 2), (2, 91, 1)], [(0, 89, 1), (1, 86, 1), (2, 82, 1)], [(0, 84, 2), (2, 79, 1)],
]


def waltz(a, b, origin=0.0, gain=1.0, key="dm", rate=1.0, mel=True, pno=True, brushes=True, choir_on=False, strings_on=False, mb_gain=1.0, detune=0.0):
    """Valzer su una griglia FISSA che parte da origin (vale anche prima: indici negativi = ripetizione).
    Così il loop finale (origin = durata) suona esattamente come i secondi prima dell'inizio."""
    prog, melody = (DM, MEL_DM) if key == "dm" else (FM, MEL_FM)
    beat = B / rate
    k0 = int(np.ceil((a - origin) / beat - 1e-6))
    k1 = int(np.floor((b - origin) / beat - 1e-6))
    for k in range(k0, k1 + 1):
        t = origin + k * beat
        bar = (k // 3) % 8
        i = k % 3
        bass, ch = prog[bar]
        if i == 0:
            place(pizz(bass, 0.7), t, 0.95 * gain, send=0.12)
            if choir_on:
                place(choir(ch, 3 * beat * 1.02, 0.9), t, 0.7 * gain, send=0.5)
            if strings_on:
                place(strings(ch, 3 * beat * 1.02, 0.8), t, 0.55 * gain, send=0.4)
        elif pno:
            for j, m in enumerate(ch):
                place(piano(m, 0.32, 0.7), t + j * 0.004, 0.42 * gain, send=0.15, p=-0.2 + 0.2 * j)
        if brushes and i > 0:
            brush(t, 0.7 if i == 1 else 0.5, 0.35 * gain, long=(i == 1 and bar % 2 == 1))
        if mel:
            for bt, m, d in melody[bar]:
                if bt == i:
                    dm = (rng.uniform(-0.25, 0.25) if detune else 0.0)
                    x = musicbox(m, 1.6, 0.9)
                    if dm:
                        x = musicbox(int(m), 1.6, 0.9)
                    place(x, t, 0.75 * gain * mb_gain, send=0.4, p=0.25)
                    if key == "fm":
                        place(glock(m, 1.6, 0.5), t, 0.3 * gain * mb_gain, send=0.5, p=-0.25)


# ================================================================== COMPOSIZIONE
# 1) apertura: il valzer della Luna (griglia fissa da 0); "bat-people": glissando; "Moon": coro
waltz(0.0, S["crowd"] - 0.02, origin=0.0, gain=0.9)
gliss(C["bat"] - 0.12, 62, 86, 10, 0.3, "harp", 0.35)
place(glock(86, 2.0), C["bat"] + 0.15, 0.5, send=0.5)
place(choir([62, 65, 69, 74], 1.6, 1.0), C["moon1"] - 0.2, 0.9, send=0.5)
# 22) loop: il valzer d'apertura riparte sulla stessa griglia (origin = durata)
waltz(S["loop"] - 0.05, TOTAL + 0.1, origin=TOTAL, gain=0.9)

# 2) New York ci crede: valzer più pieno; "believes": accordo sorpreso
waltz(S["crowd"], S["year"] - 0.05, origin=0.0, gain=1.0)
place(tremolo([61, 64, 70], 0.9, 0.9), C["believes"], 0.45, send=0.3)
place(glock(82, 1.8), C["believes"], 0.5, send=0.5)
place(glock(85, 1.8), C["believes"] + 0.06, 0.4, send=0.5)

# 3) la pressa: ostinato meccanico; "1835": timpano; "The Sun claims": la cornetta dell'imbonitore
for i in range(int((C["y1835"] - S["year"]) / (B / 2))):
    wood(S["year"] + 0.05 + i * B / 2, 84 if i % 2 == 0 else 79, 0.4)
silence(C["y1835"] - 0.14, C["y1835"] - 0.02)
stab([62, 65, 69], C["y1835"], 1.0, tim=50)
for i in range(6):
    wood(C["y1835"] + 0.5 + i * B / 2, 84 if i % 2 == 0 else 79, 0.3)
for i, (m, d) in enumerate([(69, 0.5), (74, 0.25), (77, 0.25), (81, 0.8)]):
    place(cornet(m, d * 1.1, 1.0), C["the1"] - 0.25 + sum(x[1] for x in [(69, 0.5), (74, 0.25), (77, 0.25), (81, 0.8)][:i]), 0.55, send=0.35)
place(tremolo([62, 65, 69], 1.2, 0.6), C["sun1"], 0.35, send=0.3)

# 4) Herschel: tema nobile (cornetta + pianoforte); la gru: arpeggi che salgono; "giant": accordo pieno
HERSCHEL = [(65, 0, 1), (69, 1, 1), (72, 2, 1), (77, 3, 2), (76, 5, 1), (74, 6, 2)]
for m, s0, d in HERSCHEL:
    place(cornet(m, d * B * 0.95, 0.85), S["herschel"] + 0.1 + s0 * B, 0.42, send=0.35)
for k in range(3):
    place(pizz([41, 46, 48][k], 0.8), S["herschel"] + 0.1 + k * 3 * B, 0.8, send=0.1)
    for j, m in enumerate([[65, 69, 72], [65, 70, 74], [64, 67, 72]][k]):
        place(piano(m, 0.4, 0.7), S["herschel"] + 0.1 + k * 3 * B + B, 0.35, send=0.15)
        place(piano(m, 0.4, 0.6), S["herschel"] + 0.1 + k * 3 * B + 2 * B, 0.3, send=0.15)
for i in range(14):
    place(harp(53 + [0, 4, 7, 12][i % 4] + 12 * (i // 4), 1.4), C["has"] + i * 0.09, 0.35, send=0.45, p=-0.5 + i / 14)
place(strings([53, 60, 65, 69], C["giant"] - C["has"] + 0.2, 0.7), C["has"], 0.5, send=0.4)
stab([65, 69, 72], C["giant"], 1.0, top=89, tim=53)
place(choir([65, 69, 72, 77], 1.4, 1.0), C["giant"], 0.8, send=0.5)

# 5) il telescopio ruota: tic della manovella che accelerano; "Moon": accordo magico
tt = S["point"] + 0.05
gap = 0.22
while tt < C["moon2"] - 0.12:
    wood(tt, 90, 0.25, p=0.3)
    tt += gap
    gap = max(0.08, gap * 0.9)
place(tremolo([62, 65, 69], C["moon2"] - S["point"], 0.6), S["point"], 0.35, send=0.3)
silence(C["moon2"] - 0.1, C["moon2"] - 0.02)
place(choir([65, 69, 72, 76], 1.9, 1.0), C["moon2"], 1.0, send=0.55)
gliss(C["moon2"], 65, 89, 12, 0.5, "harp", 0.35)
for i, m in enumerate([84, 88, 91, 96]):
    place(glock(m, 2.2), C["moon2"] + 0.1 + i * 0.12, 0.45, send=0.55)

# 6) le prime pagine: valzer veloce col pianoforte, accento su ogni pagina che cade
waltz(S["report"], S["unicorns"] - 0.05, origin=S["report"], gain=0.9, rate=1.25, mel=True)
for at in (C["day"] - 0.05, C["new"] - 0.05, C["report"] - 0.02):
    place(piano(50, 0.5, 1.0), at, 0.6, send=0.15)
    place(piano(57, 0.5, 1.0), at, 0.4, send=0.15)
    snare(at, 0.6, 0.25)

# 7–9) la Luna: valzer in Fa maggiore (carillon + coro)
waltz(S["unicorns"] - 0.25, S["temple"] - 0.02, origin=S["unicorns"] - 0.25, gain=0.95, key="fm", choir_on=True, pno=False)
# salti degli unicorni sul glockenspiel (stesse fasi della scena: atterraggi del più grande)
for i in range(4):
    at = S["unicorns"] - 0.5 + ((0.78 - 0.55) + i) / 1.7
    if S["unicorns"] - 0.1 < at < S["beavers"]:
        place(glock(84 + i * 2, 1.0, 0.7), at, 0.35, send=0.45)
# passi del castoro sui legnetti (mezzo ciclo ogni passo)
for i in range(8):
    at = S["beavers"] - 0.3 + i * 0.5 / 1.55
    if S["beavers"] < at < S["manbats"] - 0.1:
        wood(at, 76 + (i % 2) * 3, 0.32, p=-0.2 + (i % 2) * 0.4)
place(cornet(53, 0.35, 0.7), C["two"], 0.35, send=0.2)
place(cornet(53, 0.35, 0.7), C["legs"], 0.35, send=0.2)
# "with wings": il coro si apre
place(choir([65, 72, 77, 81], 1.4, 1.0, vowel="ah"), C["with"] - 0.05, 0.9, send=0.55)
gliss(C["with"], 72, 96, 10, 0.4, "glock", 0.3)

# 10) il tempio (3D): il valzer della Luna in pieno
waltz(S["temple"], S["fight"] - 0.05, origin=S["unicorns"] - 0.25, gain=1.05, key="fm", choir_on=True, strings_on=True)
place(glock(89, 2.4), C["temples"], 0.5, send=0.55)

# 11) la rissa: valzer accelerato (Re minore), colpi su "fight" e sullo strappo
waltz(S["fight"], C["copy"] + 0.02, origin=S["fight"], gain=1.0, rate=1.35, mel=True)
roll(C["fight"] - 0.25, C["fight"] - 0.02, 0.2, 0.8, 0.3)
stab([62, 65, 69], C["fight"], 0.8)
silence(C["copy"] + 0.0, C["copy"] + 0.04)
stab([61, 64, 70], C["copy"] + 0.05, 1.1, tim=49)
for i, m in enumerate([77, 74, 70, 65]):
    place(piano(m, 0.3, 0.9), C["copy"] + 0.35 + i * 0.08, 0.4, send=0.2)

# 12) Poe: organo da camera, tremolo basso; "furious": accordo
place(organ([50, 57, 62, 65], C["furious"] - S["poe"] + 0.05, 0.8), S["poe"], 0.7, send=0.45)
place(tremolo([38, 45, 50], C["furious"] - S["poe"], 0.6), S["poe"], 0.35, send=0.3)
place(organ([49, 56, 61, 64, 67], 1.2, 1.0), C["furious"], 0.85, send=0.45)
stab([61, 64, 67], C["furious"], 0.8, tim=49)
# 13) "he says they stole his idea": pizzicato arrabbiato, "stole": colpo forte, poi silenzio
for i in range(int((C["stole"] - C["he1"]) / (B / 2))):
    place(pizz(50 + [0, 3, 7, 3][i % 4], 0.3, 0.6), C["he1"] + i * B / 2, 0.6, send=0.15)
silence(C["stole"] - 0.12, C["stole"] + 0.02)
stab([62, 65, 68, 71], C["stole"] + 0.04, 1.3, tim=50)
place(organ([50, 56, 62, 65], 1.0, 1.0), C["stole"] + 0.04, 0.7, send=0.5)
silence(C["idea"] + 0.5, S["crazy"] - 0.02)
place(pizz(45, 0.5), C["idea"] + 0.1, 0.6, send=0.2)
place(pizz(38, 0.6), C["idea"] + 0.35, 0.6, send=0.2)

# 14) "crazy bit": carillon scordato + tremolo che sale
for i, m in enumerate([74, 77, 81, 80, 84]):
    place(musicbox(m, 1.2, 0.9), S["crazy"] + 0.05 + i * 0.22, 0.6, send=0.45)
    place(musicbox(m + 1, 1.2, 0.5), S["crazy"] + 0.07 + i * 0.22, 0.35, send=0.45)
for i in range(5):
    place(tremolo([62 + i, 65 + i, 69 + i], 0.32, 0.7), S["crazy"] + 0.1 + i * 0.3, 0.3, send=0.3)
place(glock(89, 2.0), C["crazy"], 0.5, send=0.5)

# 15) "REAL": timbro col timpano
silence(C["real"] - 0.12, C["real"] - 0.02)
stab([62, 66, 69], C["real"], 1.0, tim=50, top=86)

# 16) la rotta fino al Capo (arpa a onde), poi la ninna nanna innocente; "no clue": due note buffe
for i in range(12):
    place(harp([57, 62, 65, 69, 74, 69][i % 6], 1.2), S["cape"] + 0.05 + i * 0.11, 0.3, send=0.45, p=np.sin(i))
place(strings([57, 62, 65], C["africa"] - S["cape"] + 0.2, 0.6), S["cape"], 0.4, send=0.4)
place(glock(81, 2.0), C["africa"], 0.5, send=0.5)
for i, (m, d) in enumerate([(77, 1), (81, 1), (84, 1), (82, 2), (79, 1), (77, 2)]):
    place(musicbox(m, 1.4, 0.8), C["and3"] + i * 0.26, 0.55, send=0.45)
place(pizz(41, 0.8), C["and3"], 0.6, send=0.15)
place(pizz(48, 0.6), C["and3"] + 0.8, 0.5, send=0.15)
place(pizz(57, 0.35, 0.6), C["no"], 0.7, send=0.2)
place(pizz(56, 0.5, 0.6), C["clue"], 0.7, send=0.2)
place(glock(91, 1.6, 0.8), C["clue"] + 0.05, 0.4, send=0.5)

# 17) il direttore: la cornetta furba che scende ("Then The Sun ended it")
for i, m in enumerate([81, 80, 79, 78, 74]):
    place(cornet(m, 0.18 if i < 4 else 0.5, 0.8), S["ended"] + 0.15 + i * 0.16, 0.45, send=0.35)
stab([62, 65, 69], C["ended"], 0.7)
place(piano(74, 0.6, 0.9), C["it2"] + 0.05, 0.4, send=0.2)

# 18) la lente: crescendo di archi e coro, SILENZIO prima di "burned"
for i in range(6):
    place(tremolo([62 + i, 65 + i, 69 + i], 0.36, 0.5 + i * 0.1), S["lens"] + i * 0.3, 0.35 + i * 0.04, send=0.3)
place(choir([62, 69, 74], IGNITE - S["lens"], 0.9, vowel="ah"), S["lens"], 0.6, send=0.5)
roll(C["sunlight"], C["and4"] - 0.06, 0.15, 0.9, 0.3)
silence(C["and4"] - 0.05, C["burned"] - 0.03)

# 19) l'incendio: tremolo minore, timpano leggero, colpo su "burned", discesa cromatica su "down"
stab([62, 65, 68, 71], C["burned"], 1.2, tim=50)
place(tremolo([50, 53, 56, 59], C["down"] - C["burned"], 0.8), C["burned"], 0.45, send=0.3)
for i in range(6):
    place(timp(50, 0.4, 0.4 + i * 0.08), C["burned"] + 0.3 + i * 0.12, 0.35, send=0.2)
for i, m in enumerate([74, 73, 72, 71, 70, 69]):
    place(cornet(m - 12, 0.14, 0.8), C["down"] - 0.3 + i * 0.07, 0.35, send=0.3)
stab([57, 61, 64], C["down"] + 0.2, 1.0, tim=45)

# 20) il Sole fischietta (finisce PRIMA di "lied"), "lied": tromba con la sordina "wah-wah" da sola
#     (prima il fischio continuava sotto la tromba e il terzo accordo in Fa stonava con la discesa cromatica)
silence(C["a"] - 0.12, C["a"] - 0.02)  # taglia la coda dell'accordo dell'incendio (La maggiore) prima del Fa
for k in range(2):
    place(pizz([41, 48][k], 0.5), C["a"] + k * 3 * B, 0.6, send=0.1)
    for j in (1, 2):
        place(piano([65, 69, 72][j], 0.3, 0.6), C["a"] + k * 3 * B + j * B, 0.3, send=0.15)
for m, s0, d in [(72, 0.0, 0.18), (76, 0.18, 0.18), (79, 0.36, 0.26)]:
    place(flute(m, d, 0.9), C["sun3"] + 0.05 + s0, 0.6, send=0.4)
silence(C["lied"] - 0.1, C["lied"] - 0.02)
for i, (m, d, bnd) in enumerate([(62, 0.26, 0), (61, 0.26, 0), (60, 0.26, 0), (59, 0.42, -2)]):
    place(muted_wah(m, d, 0.9, bend=bnd), C["lied"] + i * 0.28, 0.6, send=0.3)
silence(C["lied"] + 3 * 0.28 + 0.44, C["total"] - 0.02)  # la tromba finisce pulita prima di "Total"

# 21) "lunacy": valzer storto (solo pianoforte e spazzola), UNA discesa del carillon in Re minore, un glissando del
#     flauto e l'accordo su "lunacy" nella stessa tonalità (prima: lamelle a un semitono, due flauti e melodia insieme)
waltz(C["total"], S["remember"] - 0.05, origin=C["total"], gain=0.85, rate=1.15, key="dm", mel=False)
for i, m in enumerate([86, 81, 77, 74, 69, 65]):
    place(musicbox(m, 1.0, 0.75), C["total"] + 0.05 + i * 0.12, 0.4, send=0.4, p=-0.4 + i * 0.16)
place(flute(69, 0.55, 0.8, glide=12), C["total"], 0.45, send=0.4)
stab([62, 65, 69], C["lunacy"], 0.85, top=86)

# 22) "And remember": carillon da solo (il tema), poi il loop riparte sulla griglia d'apertura
for i, m in enumerate([74, 77, 81, 81]):
    place(musicbox(m, 1.4, 0.8), S["remember"] + 0.15 + i * B, 0.6, send=0.45)
place(choir([62, 65, 69], C["never"] - S["remember"], 0.7), S["remember"], 0.5, send=0.5)

# ------------------------------------------------------------------ MIX: riverbero spezzato sui silenzi netti, bus con
# passa-alto, chorus leggero, EQ (spazio per la voce) e compressione; niente energia sotto i 60 Hz
bounds = [0] + CUTS + [len(dry)]
rev = np.zeros_like(wet)
for s, e in zip(bounds[:-1], bounds[1:]):
    if e - s > 10 and np.any(wet[s:e]):
        y = reverb(wet[s:e], 2.4, 1.0, 11, damp=5200)
        rev[s:s + min(len(y), e - s)] += y[: e - s]
mix = dry + rev * 0.75
board = Pedalboard([
    HighpassFilter(60),
    HighpassFilter(60),
    Chorus(rate_hz=0.4, depth=0.12, centre_delay_ms=8, feedback=0.0, mix=0.18),
    LowShelfFilter(cutoff_frequency_hz=180, gain_db=-1.5),
    PeakFilter(cutoff_frequency_hz=420, gain_db=-2.0, q=0.9),
    PeakFilter(cutoff_frequency_hz=3000, gain_db=-1.5, q=1.0),  # spazio per la voce
    HighShelfFilter(cutoff_frequency_hz=7500, gain_db=0.6),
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
