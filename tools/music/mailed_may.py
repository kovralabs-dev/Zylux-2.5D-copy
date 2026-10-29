"""Short "Mailed May" (Idaho, 1914): colonna sonora originale composta sulla timeline (cue della voce).
Stile dei primi Short (sintetizzata, leggera, ironica) ma NUOVA: uno SHUFFLE DA TRENO in La maggiore (128 BPM, croma
swing 64/36), allegro e "da libro illustrato", con il tema di May sul pianoforte giocattolo.
Strumenti nuovi per il canale (qualità più alta: modelli fisici + stanza):
  ARMONICA a bocca (ance libere: impulso stretto ricco di armoniche, formanti delle mani a coppa, soffio, bending, il
    "chug-chug" del treno e il fischio a due note), PIANOFORTE GIOCATTOLO (asticelle di metallo: parziali 1 e 6.27 della
    barra incastrata, battimento tra due asticelle, "clunk" della meccanica), CONTRABBASSO pizzicato (Karplus-Strong con
    il polpastrello e la cassa), CHITARRA ACUSTICA (5 corde Karplus-Strong strappate una dopo l'altra, posizione del
    plettro, cassa; "boom-chick" e accordi stoppati), CLARINETTO (armoniche dispari, soffio, vibrato in ritardo),
    SPAZZOLE sul rullante (colpi + strisciate circolari: il ritmo "chugga" del treno), glockenspiel morbido e xilofono.
Mix: prime riflessioni di una stanza di legno su tutto + riverbero corto sulle mandate, bus con saturazione morbida, EQ
che lascia spazio alla voce e compressore. Niente boati / sub-drop / gran cassa; niente sotto i 45 Hz.

Forma (sezioni = inquadrature S, accenti = parole C di cues.json):
 1 apertura: lo shuffle parte al primo fotogramma su una griglia FISSA (riparte uguale nel loop), tema di May sul
   pianoforte giocattolo; "ticket": campanella
 2 1914, Idaho: accordo dell'armonica che si gonfia, risposta "western" su "Idaho"
 3 il viaggio di 73 miglia: basso che cammina; "seventy-three": scaletta dello xilofono, "away": campanella lontana
 4 le regole: il gruppo si fa piccolo, clarinetto staccato "che legge", spazzole leggere
 5 "fifty pounds": due colpi secchi (stop-time)
 6 la bilancia: note che salgono a semitoni, "half": "ding!" felice (appena sotto il limite), poi silenzio
 7 "nothing about sending people": basso furbo che scende, armonica con il bending su "people"
 8 i francobolli: lo shuffle pieno, un colpo di chitarra a ogni francobollo, "coat": glissando del giocattolo
 9 "it gets better": glissando dello xilofono e accento   10 il modulo: clarinetto in punta di piedi, SILENZIO prima di
   "as a baby chick", poi due "pio pio" del giocattolo; i pulcini: saltelli del pianoforte giocattolo
11 il treno: l'armonica fa il "chug-chug", le spazzole raddoppiano, fischio a due note dell'armonica su "train"
12 il cugino: tema di May sull'armonica sopra il treno   13 la porta della nonna: tutto rallenta e si scalda
   (clarinetto + arpeggi di chitarra), "door": accordo caldo con la campanella
14 gli altri bambini spediti: lo shuffle riparte più pieno   15 il divieto: La minore, spazzole in rullo, SILENZIO
   prima di "no", tre colpi su "no / mailing / humans" (La minore → Fa → Mi7)
16 "special delivery": il finale pieno, "ta-dah!" su "delivery"   17 "And that's the day…": lo shuffle d'apertura riparte
   sulla stessa griglia (loop)

Uso:  node tools/export_cues.mjs mailed-may && .venv/bin/python tools/music/mailed_may.py
"""
import bisect
import json
import pathlib
import subprocess
import sys

import numpy as np
from pedalboard import Compressor, HighShelfFilter, HighpassFilter, LowShelfFilter, Pedalboard, PeakFilter
from scipy.signal import fftconvolve

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from dsp import SR, adsr, bp, hp, lp, mtof, reverb, save, t_axis  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[2]
CUES = json.loads((ROOT / "src" / "videos" / "mailed-may" / "data" / "cues.json").read_text())
C, S, TOTAL = CUES["C"], CUES["S"], CUES["total"]
OUT = ROOT / "public" / "videos" / "mailed-may" / "music.wav"
rng = np.random.default_rng(1914)

N = int(np.ceil(TOTAL * SR))
dry = np.zeros((N + 4 * SR, 2))
wet = np.zeros((N + 4 * SR, 2))
GATE = np.ones(N + 4 * SR)
CUTS = []
BPM = 128
B = 60 / BPM  # semiminima
BAR = 4 * B
SW = 0.64  # swing: la croma in levare cade al 64% del battito (shuffle)


def place(x, at, gain=1.0, send=0.2, p=0.0):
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


def noise(n):
    return rng.standard_normal(n)


# ------------------------------------------------------------------ STRUMENTI
_cache = {}


def ks(f, dur, damp=0.996, bright=0.5, seed=0, pick=0.18, s=0.5):
    """Corda Karplus-Strong vettorializzata (un periodo alla volta), accordata con il ritardo del filtro (s campioni).
    pick = posizione del plettro (il pettine toglie le armoniche multiple di 1/pick: suono meno "di sintetizzatore")."""
    n = max(2, int(round(SR / f - s)))
    r = np.random.default_rng(seed)
    exc = lp(r.uniform(-1, 1, n * 4), 700 + bright * 7000)[-n:]
    exc = exc - 0.85 * np.roll(exc, max(1, int(n * pick)))
    exc -= exc.mean()
    total = int(dur * SR)
    reps = total // n + 2
    out = np.empty(reps * n)
    prev = exc
    for b in range(reps):
        out[b * n:(b + 1) * n] = prev
        prev = damp * ((1 - s) * prev + s * np.roll(prev, -1))
    return out[:total]


def bass(m, dur=0.45, vel=1.0):
    """Contrabbasso pizzicato: corda grassa (KS scura) + polpastrello (fondamentale corta) + schiocco + cassa."""
    k = ("bs", m, round(dur, 3))
    if k not in _cache:
        t = t_axis(dur)
        f = mtof(m)
        x = lp(ks(f, dur, 0.993, 0.2, seed=m, pick=0.3), 1500)
        x = x / (np.max(np.abs(x)) + 1e-9)
        x += np.sin(2 * np.pi * f * t) * np.exp(-t * 7) * 0.55
        x += bp(noise(len(t)), 700, 2600) * np.exp(-t * 260) * 0.12
        x += bp(x, 90, 240) * 0.45
        env = np.clip((dur - t) / 0.05, 0, 1) * np.exp(-t * 1.6)
        _cache[k] = hp(x * env, 40) * 0.42
    return _cache[k] * vel


GT = {}  # voicing della chitarra per accordo (vedi CH)


def strum(ch, dur=0.6, vel=1.0, up=False, mute=False, spread=0.010):
    """Chitarra acustica: 5 corde KS strappate una dopo l'altra (giù = dal basso), cassa e presenza; mute = accordo
    stoppato dal palmo (lo "chick")."""
    k = ("gt", ch, round(dur, 3), round(vel, 2), up, mute)
    if k not in _cache:
        notes = CH[ch]["gt"]
        notes = notes[::-1][:4] if up else notes
        L = int((dur + spread * 6) * SR)
        o = np.zeros((L, 2))
        for i, m in enumerate(notes):
            d = dur if not mute else min(dur, 0.16)
            x = ks(mtof(m), d, 0.9965 if not mute else 0.95, 0.35 + 0.35 * vel, seed=m * 7 + i + (31 if up else 0), pick=0.13, s=0.45)
            tt = t_axis(d)
            x *= np.exp(-tt * (26 if mute else 1.4)) * np.clip((d - tt) / 0.03, 0, 1)
            j = int((i * spread + rng.uniform(0, 0.002)) * SR)
            pp = -0.35 + 0.7 * i / max(1, len(notes) - 1)
            o[j:j + len(x), 0] += x * np.sqrt((1 - pp) / 2)
            o[j:j + len(x), 1] += x * np.sqrt((1 + pp) / 2)
        tt = t_axis(L / SR)
        scratch = bp(noise(L), 1800, 7000) * np.exp(-tt * (90 if mute else 60)) * (0.35 if mute else 0.12)
        o += scratch[:, None]
        o = o + bp(o, 95, 240) * 0.5 + bp(o, 1800, 4200) * 0.12
        _cache[k] = hp(lp(o, 6500), 80) * 0.5
    return _cache[k] * vel


def harmonica(notes, dur, vel=1.0, bend_in=0.0, bend_out=0.0, cup=0.5, trem=0.0, seed=0):
    """Armonica a bocca: ancia libera = impulso stretto (duty 0.3) a banda limitata, formanti (canale e mani a coppa:
    cup 0 aperte / 1 chiuse), soffio, "scoop" iniziale (bend_in semitoni) e caduta finale (bend_out), tremolo delle mani."""
    t = t_axis(dur)
    r = np.random.default_rng(seed + int(dur * 1000))
    o = np.zeros_like(t)
    bend = 2 ** ((bend_in * np.exp(-t / 0.07) + bend_out * np.clip((t - dur * 0.55) / (dur * 0.45), 0, 1) ** 1.5) / 12)
    for m in notes:
        f = mtof(m)
        vib = 1 + 0.0035 * np.sin(2 * np.pi * 5.3 * t + r.random() * 6) * np.clip((t - 0.18) / 0.25, 0, 1)
        ph = np.cumsum(f * bend * vib * (1 + r.uniform(-0.0015, 0.0015))) / SR
        for kk in range(1, 24):
            if kk * f > 7500:
                break
            o += np.sin(np.pi * kk * 0.3) / kk * np.sin(2 * np.pi * kk * ph + kk * 0.7)
    o /= max(1, len(notes)) ** 0.7
    o = 0.55 * o + 0.9 * bp(o, 700, 1500) + 0.35 * bp(o, 2200, 3600)  # canale e cavità della bocca
    o = lp(o, 4800 - 2600 * cup)
    o += bp(r.standard_normal(len(t)), 1200, 5000) * 0.05 * np.exp(-t * 6)
    amp = 1 - trem * 0.5 * (1 + np.sin(2 * np.pi * 6 * t))
    return hp(o * amp * adsr(len(t), 0.022, 0.08, 0.86, min(0.07, dur * 0.3)), 180) * vel * 0.13


def toy(m, dur=1.0, vel=1.0):
    """Pianoforte giocattolo: asticella di metallo incastrata (parziali 1 e 6.27, poi 17.5 smorzato), una seconda
    asticella appena scordata (battimento), "clunk" del martelletto. Attacco 1,5 ms, passa-basso 7 kHz: mai stridulo."""
    k = ("toy", m, round(dur, 3), round(vel, 2))
    if k not in _cache:
        t = t_axis(dur)
        f = mtof(m)
        x = np.sin(2 * np.pi * f * t) * np.exp(-t * 3.0) + 0.12 * np.sin(2 * np.pi * f * 1.0032 * t + 1.0) * np.exp(-t * 3.6)
        if f * 6.27 < 9000:
            x += 0.2 * np.sin(2 * np.pi * f * 6.27 * t + 0.4) * np.exp(-t * 15)
        if f * 17.5 < 12000:
            x += 0.04 * np.sin(2 * np.pi * f * 17.5 * t) * np.exp(-t * 45)
        x = x * np.minimum(t / 0.0015, 1) * np.clip((dur - t) / 0.05, 0, 1)
        x += bp(noise(len(t)), 250, 900) * np.exp(-t * 90) * 0.1 + bp(noise(len(t)), 3000, 7000) * np.exp(-t * 600) * 0.05
        _cache[k] = lp(x, 7000) * 0.2
    return _cache[k] * vel


def clarinet(m, dur, vel=1.0, stacc=False):
    """Clarinetto: armoniche dispari (le pari solo deboli e in alto), soffio, vibrato in ritardo, attacco di lingua."""
    t = t_axis(dur)
    f = mtof(m)
    vib = 1 + 0.0038 * np.sin(2 * np.pi * 5.1 * t) * np.clip((t - 0.25) / 0.25, 0, 1)
    ph = np.cumsum(f * vib) / SR
    x = np.zeros_like(t)
    for kk in range(1, 18):
        if kk * f > 7000:
            break
        a = 1 / kk if kk % 2 else (0.25 if kk * f > 1400 else 0.06) / kk
        x += a * np.sin(2 * np.pi * kk * ph)
    x = lp(x, 1400 + 2200 * vel)
    x += bp(noise(len(t)), 1500, 5000) * 0.02
    env = adsr(len(t), 0.012 if stacc else 0.045, 0.06, 0.82, 0.04 if stacc else 0.1)
    return hp(x * env, 130) * vel * 0.24


def glock(m, dur=1.8, vel=1.0):
    """Glockenspiel morbido (ammesso se bello): barra 1 / 2.76 / 5.4, battente di gomma, coda naturale, filtrato."""
    k = ("gl", m, round(dur, 3))
    if k not in _cache:
        t = t_axis(dur)
        f = mtof(m)
        x = np.sin(2 * np.pi * f * t) * np.exp(-t * 2.0) + 0.25 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6) + 0.07 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 14)
        _cache[k] = lp(x * np.minimum(t / 0.004, 1), 5600) * 0.16
    return _cache[k] * vel


def xylo(m, dur=0.5, vel=1.0):
    """Xilofono: barra di palissandro (1, 3.93 accordata, 9.2), colpo di battente duro, coda corta."""
    k = ("xy", m, round(dur, 3))
    if k not in _cache:
        t = t_axis(dur)
        f = mtof(m)
        x = np.sin(2 * np.pi * f * t) * np.exp(-t * 9) + 0.3 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 30) + 0.06 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t * 70)
        x += bp(noise(len(t)), 1200, 5000) * np.exp(-t * 400) * 0.1
        _cache[k] = lp(x * np.minimum(t / 0.001, 1), 7500) * 0.2
    return _cache[k] * vel


def brush(at, vel=0.6, gain=0.3, slap=False, p=0.15):
    """Spazzola sul rullante: colpo (fruscio dei fili) o "slap" con la pelle per gli accenti."""
    d = 0.16
    t = t_axis(d)
    env = (1 - np.exp(-t / 0.0015)) * np.exp(-t * (24 if slap else 34))
    x = bp(noise(len(t)), 2200, 9500) * env
    if slap:
        x += np.sin(2 * np.pi * 190 * t) * np.exp(-t * 45) * 0.22 + bp(noise(len(t)), 400, 1600) * np.exp(-t * 70) * 0.25
    place(x * vel * 0.4, at, gain, send=0.1, p=p)


def sweep(at, dur, gain=0.2):
    """Strisciata circolare della spazzola (il "sssh" continuo dello shuffle)."""
    t = t_axis(dur)
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.5
    x = bp(noise(len(t)), 1300, 6500) * env * 0.1
    place(x, at, gain, send=0.08, p=-0.2)


def roll(a, b, vel0=0.2, vel1=0.9, gain=0.3, rate=16):
    n = int((b - a) * rate)
    for i in range(n):
        u = i / max(n - 1, 1)
        brush(a + i / rate + rng.uniform(-0.004, 0.004), vel0 + (vel1 - vel0) * u, gain, p=0.3 * np.sin(i))


# ------------------------------------------------------------------ ARMONIA E TEMI (La maggiore)
CH = {
    "A": {"root": 45, "five": 40, "walk": [45, 49, 52, 54], "gt": [57, 64, 69, 73, 76], "hm": [69, 73, 76]},
    "D": {"root": 50, "five": 45, "walk": [50, 54, 57, 59], "gt": [57, 62, 66, 69, 74], "hm": [66, 69, 74]},
    "E7": {"root": 40, "five": 47, "walk": [40, 44, 47, 50], "gt": [56, 62, 64, 68, 71], "hm": [68, 71, 74]},
    "B7": {"root": 47, "five": 42, "walk": [47, 51, 54, 57], "gt": [57, 59, 63, 66, 71], "hm": [66, 69, 75]},
    "F#m": {"root": 42, "five": 49, "walk": [42, 45, 49, 51], "gt": [57, 61, 66, 69, 73], "hm": [66, 69, 73]},
    "A6": {"root": 45, "five": 52, "walk": [45, 49, 52, 54], "gt": [57, 64, 66, 69, 73], "hm": [69, 73, 78]},
    "Am": {"root": 45, "five": 40, "walk": [45, 48, 52, 53], "gt": [57, 64, 69, 72, 76], "hm": [69, 72, 76]},
    "F": {"root": 41, "five": 48, "walk": [41, 45, 48, 50], "gt": [57, 60, 65, 69, 72], "hm": [65, 69, 72]},
}
PROG = ["A", "A", "D", "A", "B7", "E7", "A", "E7"]
# tema di May: battuta → [(croma 0..7, nota, durata in crome)]
MEL = [
    [(0, 76, 1), (1, 78, 1), (2, 81, 2), (4, 78, 1), (5, 76, 1), (6, 73, 2)],
    [(0, 71, 1), (1, 73, 1), (2, 76, 4)],
    [(0, 78, 1), (1, 81, 1), (2, 83, 2), (4, 81, 1), (5, 78, 1), (6, 74, 2)],
    [(0, 76, 4), (6, 73, 1), (7, 76, 1)],
    [(0, 78, 1), (1, 75, 1), (2, 78, 1), (3, 81, 1), (4, 83, 2), (6, 81, 2)],
    [(0, 80, 1), (1, 78, 1), (2, 76, 1), (3, 74, 1), (4, 71, 2), (6, 74, 2)],
    [(0, 73, 1), (1, 76, 1), (2, 81, 2), (4, 80, 1), (5, 81, 1), (6, 85, 2)],
    [(0, 83, 2), (2, 80, 2), (4, 76, 3)],
]


def et(k, origin, beat):
    """Tempo della croma k (swing) sulla griglia che parte da origin."""
    q, sub = divmod(k, 2)
    return origin + q * beat + (SW * beat if sub else 0.0)


def shuffle(a, b, origin=0.0, gain=1.0, mel="toy", walk=False, chug=False, guitar=True, brushes=True, bass_on=True,
            mel_gain=1.0, rate=1.0, prog=None, sparse=False):
    """Lo shuffle su una griglia FISSA da origin (vale anche prima: indici negativi = ripetizione).
    mel: "toy" (pianoforte giocattolo), "harm" (armonica), "clar", "toy+harm", None."""
    prog = prog or PROG
    beat = B / rate
    k0 = int(np.floor((a - origin) / beat * 2)) - 1
    k1 = int(np.ceil((b - origin) / beat * 2)) + 1
    for k in range(k0, k1 + 1):
        t = et(k, origin, beat)
        if not (a - 1e-6 <= t < b):
            continue
        q, sub = divmod(k, 2)
        bi = q % 4
        bar = (q // 4) % 8
        ch = prog[bar]
        c = CH[ch]
        e = k % 8
        if bass_on and sub == 0:
            m = c["walk"][bi] if walk else {0: c["root"], 2: c["five"]}.get(bi)  # walking o "two-beat" (1 e 3)
            if m is not None:
                place(bass(m, beat * 0.92, 0.95 if bi in (0, 2) else 0.8), t, 0.9 * gain, send=0.06)
        if guitar:
            if sub == 0 and bi in (1, 3):
                place(strum(ch, 0.16, 0.85, mute=True), t, 0.55 * gain, send=0.12)
            elif sub == 0 and bi == 0 and not sparse:
                place(strum(ch, beat * 1.8, 0.6), t, 0.28 * gain, send=0.15)
            elif sub == 1 and bi == 3 and not sparse:
                place(strum(ch, 0.12, 0.55, up=True, mute=True), t, 0.3 * gain, send=0.1)
        if brushes:
            if sub == 0:
                brush(t, 0.85 if bi in (1, 3) else 0.45, 0.32 * gain, slap=(bi in (1, 3) and not sparse))
                sweep(t, beat * 0.95, 0.25 * gain)
            else:
                brush(t, 0.32 if not chug else 0.55, 0.32 * gain)
            if chug:  # le spazzole raddoppiano (il treno corre)
                brush(t + (beat * (SW if sub == 0 else 1 - SW)) / 2, 0.28, 0.3 * gain, p=-0.2)
        if chug:
            hm = c["hm"]
            dr = [hm[0], hm[1] + (1 if hm[1] % 12 in (1, 4, 8) else 2), hm[2]]  # accordo "aspirato" vicino
            notes = hm if sub == 0 else dr
            place(harmonica(notes, 0.13 if sub else 0.17, 0.9 if (sub == 0 and bi in (1, 3)) else 0.6, cup=0.7, seed=k % 4), t, 0.5 * gain, send=0.15, p=0.25)
        if mel:
            for ee, m, d in MEL[bar]:
                if ee != e:
                    continue
                dur = d * beat / 2 * 1.05
                if "toy" in mel:
                    place(toy(m, max(0.5, dur * 1.6)), t, 0.8 * gain * mel_gain, send=0.3, p=0.2)
                if "harm" in mel:
                    place(harmonica([m - 12], dur, 0.9, bend_in=-0.7 if d >= 2 else -0.25, seed=m), t, 0.75 * gain * mel_gain, send=0.28, p=-0.15)
                if mel == "clar":
                    place(clarinet(m - 12, dur, 0.8), t, 0.75 * gain * mel_gain, send=0.3, p=-0.1)


def stab(ch, at, gain=1.0, top=None, harm=True, dur=0.6):
    """Accento: chitarra strappata forte + contrabbasso + armonica (con lo scoop) + clarinetto + slap della spazzola."""
    c = CH[ch]
    place(strum(ch, dur + 0.2, 1.0), at - 0.012, 0.65 * gain, send=0.2)
    place(bass(c["root"], dur), at, 0.95 * gain, send=0.06)
    if harm:
        place(harmonica(c["hm"], dur * 0.7, 0.95, bend_in=-0.8, cup=0.3, seed=7), at, 0.5 * gain, send=0.25)
    place(clarinet(c["hm"][0] - 12, dur * 0.6, 0.9, stacc=True), at, 0.35 * gain, send=0.2)
    brush(at, 1.0, 0.4 * gain, slap=True)
    if top is not None:
        place(glock(top, 1.8), at, 0.55 * gain, send=0.45)


def gliss(a, m0, m1, n, dur, inst="xylo", gain=0.4):
    for i in range(n):
        m = int(round(m0 + (m1 - m0) * i / max(1, n - 1)))
        x = xylo(m, 0.4) if inst == "xylo" else (toy(m, 0.6) if inst == "toy" else glock(m, 1.0))
        place(x, a + dur * i / n, gain, send=0.35, p=-0.5 + i / max(1, n - 1))


def scale_run(a, notes, step, inst="xylo", gain=0.4):
    for i, m in enumerate(notes):
        x = xylo(m, 0.45) if inst == "xylo" else toy(m, 0.7)
        place(x, a + i * step, gain, send=0.3, p=-0.3 + 0.6 * i / max(1, len(notes) - 1))


# ================================================================== COMPOSIZIONE
# 1) apertura: lo shuffle parte al primo fotogramma (griglia fissa da 0), tema di May sul pianoforte giocattolo
shuffle(0.0, S["year"] - 0.02, origin=0.0, mel="toy")
place(glock(88, 1.6), C["ticket"] + 0.02, 0.45, send=0.45)
# 17) loop: lo shuffle d'apertura riparte sulla stessa griglia (origin = durata) → la fine si lega al primo fotogramma
shuffle(S["loop"] - 0.05, TOTAL + 0.2, origin=TOTAL, mel="toy")

# 2) 1914, Idaho: lo shuffle continua (stessa griglia); armonica che si gonfia su "1914", risposta su "Idaho"
roll(S["year"] - 0.3, S["year"] - 0.02, 0.15, 0.6, 0.25)
shuffle(S["year"], S["trip"] - 0.02, origin=0.0, mel=None)
place(harmonica([64, 69, 73], 1.1, 0.95, bend_in=-1.0, cup=0.4, trem=0.3), C["y1914"] - 0.03, 0.6, send=0.3)
for i, (m, d, bi) in enumerate([(76, 0.22, -1.0), (73, 0.2, 0), (69, 0.5, 0)]):
    place(harmonica([m], d, 0.9, bend_in=bi, seed=i), C["idaho"] + [0, 0.22, 0.42][i], 0.6, send=0.3, p=-0.2)

# 3) il viaggio di 73 miglia: basso che cammina, tema; "seventy-three": scaletta; "away": campanella lontana
shuffle(S["trip"], S["rules"] - 0.02, origin=S["trip"], mel="toy", walk=True)
scale_run(C["seventy"] - 0.02, [69, 71, 73, 76, 78, 81], 0.07, "xylo", 0.35)
place(glock(93, 2.0), C["away"] + 0.05, 0.3, send=0.6, p=0.5)

# 4) le regole: gruppo piccolo, clarinetto staccato "che legge" (salti di sesta e una nota cromatica), spazzole leggere
shuffle(S["rules"], S["limit"] - 0.1, origin=S["rules"], mel=None, guitar=False, sparse=True, gain=0.85)
READ = [(0, 64, 1), (1, 69, 1), (2, 68, 1), (3, 69, 1), (4, 73, 2), (6, 71, 1), (7, 69, 1),
        (8, 66, 1), (9, 69, 1), (10, 68, 1), (11, 69, 1), (12, 76, 2), (14, 75, 1), (15, 76, 1)]
for e, m, d in READ:
    at = et(e, S["rules"], B)
    if at < S["limit"] - 0.15:
        place(clarinet(m, d * B / 2 * 0.8, 0.7, stacc=True), at, 0.55, send=0.25, p=-0.2)

# 5) "fifty pounds": stop-time, due colpi secchi
silence(C["fifty"] - 0.1, C["fifty"] - 0.02)
stab("E7", C["fifty"], 0.9)
stab("A", C["pounds"], 1.0, top=81)

# 6) la bilancia: note che salgono a semitoni (l'ago), "half": "ding!" felice appena sotto il limite
creep = np.arange(64, 76)
for i, m in enumerate(creep):
    at = S["weigh"] + 0.1 + i * (C["half"] - S["weigh"] - 0.25) / len(creep)
    place(xylo(int(m), 0.3), at, 0.25 + 0.015 * i, send=0.3, p=0.3)
    if i % 2 == 0:
        place(bass(40 + i // 2, 0.25), at, 0.6, send=0.05)
place(harmonica([64, 68, 71], C["half"] - S["weigh"] - 0.1, 0.6, cup=0.8, trem=0.6), S["weigh"] + 0.1, 0.35, send=0.3)
silence(C["half"] - 0.08, C["half"] - 0.01)
place(toy(81, 1.2), C["half"], 0.7, send=0.45)
place(toy(85, 1.2), C["half"] + 0.05, 0.55, send=0.45)
place(glock(88, 1.8), C["half"] + 0.08, 0.45, send=0.5)
place(strum("A6", 1.0, 0.8), C["half"], 0.45, send=0.3)

# 7) "nothing about sending people": basso furbo che scende a semitoni, armonica col bending su "people"
silence(C["and1"] - 0.15, C["and1"] - 0.02)
for i, m in enumerate([45, 44, 43, 42, 41, 40]):
    at = C["and1"] + i * B
    if at < C["people"] - 0.05:
        place(bass(m, B * 0.6, 0.9), at, 0.85, send=0.06)
        brush(at + B * SW, 0.35, 0.25)
place(clarinet(57, 0.25, 0.7, stacc=True), C["nothing"] - 0.02, 0.45, send=0.25)
place(clarinet(60, 0.35, 0.7, stacc=True), C["nothing"] + 0.25, 0.45, send=0.25)
place(harmonica([64], 0.55, 0.95, bend_in=-1.6, bend_out=-1.0, cup=0.2), C["people"] - 0.02, 0.6, send=0.3)
place(bass(40, 0.5), C["people"], 0.8)
roll(S["stamps"] - 0.45, S["stamps"] - 0.03, 0.15, 0.8, 0.3)

# 8) i francobolli: lo shuffle pieno (armonica + giocattolo), un colpo di chitarra a ogni francobollo
shuffle(S["stamps"], S["better"] - 0.05, origin=S["stamps"], mel="toy+harm", walk=True, mel_gain=0.85)
for at in (C["stuck"], C["fiftyThree"], C["cents"], C["stamps"]):
    place(strum("A", 0.35, 0.9, mute=True), at, 0.35, send=0.15)
gliss(C["coat"] - 0.05, 69, 93, 9, 0.35, "toy", 0.45)

# 9) "it gets better": glissando dello xilofono e accento
gliss(S["better"] + 0.05, 64, 88, 12, C["better"] - S["better"] - 0.1, "xylo", 0.35)
silence(C["better"] - 0.08, C["better"] - 0.01)
stab("B7", C["better"], 0.85, top=87)

# 10) il modulo: clarinetto in punta di piedi + pizzicato del contrabbasso, crescendo; SILENZIO prima di "as a baby chick"
TIP = [(0, 69, 1), (1, 73, 1), (2, 76, 1), (3, 73, 1), (4, 69, 1), (5, 68, 1), (6, 69, 1), (7, 71, 1)]
k = 0
at = S["paperwork"] + 0.05
while at < C["as"] - 0.35:
    e, m, d = TIP[k % 8]
    place(clarinet(m + (1 if k >= 16 and k % 4 == 3 else 0), B * 0.32, 0.6 + 0.02 * k, stacc=True), at, 0.5, send=0.25, p=-0.2)
    if k % 2 == 0:
        place(bass([45, 52, 50, 52][(k // 2) % 4], B * 0.5, 0.8), at, 0.7, send=0.05)
        brush(at, 0.3, 0.22)
    k += 1
    at = et(k, S["paperwork"] + 0.05, B)
silence(C["as"] - 0.3, C["as"] - 0.02)
# "baby chick": due "pio pio" del pianoforte giocattolo, poi i pulcini che saltellano
place(toy(88, 0.5), C["chick"], 0.6, send=0.35)
place(toy(93, 0.6), C["chick"] + 0.14, 0.6, send=0.35)
place(glock(100, 1.2), C["chick"] + 0.16, 0.25, send=0.5)
for i in range(int((S["train"] - C["chickEnd"]) / (B / 2)) - 1):
    at = C["chickEnd"] + 0.05 + i * B / 2
    place(toy([81, 85, 88, 85][i % 4] + (12 if i % 8 == 7 else 0), 0.35, 0.8), at, 0.4, send=0.3, p=0.4 * np.sin(i))
    if i % 2 == 0:
        place(bass([45, 52][(i // 2) % 2], B * 0.6, 0.7), at, 0.6)

# 11–12) il treno: armonica "chug-chug", spazzole raddoppiate; fischio a due note su "train"; poi il tema sull'armonica
roll(S["train"] - 0.35, S["train"] - 0.02, 0.2, 0.9, 0.3)
shuffle(S["train"], S["door"] - 0.05, origin=S["train"], mel=None, walk=True, chug=True)
place(harmonica([73, 76], 0.75, 1.0, bend_in=-1.2, bend_out=-1.5, cup=0.1), C["train2"] - 0.05, 0.6, send=0.35)
shuffle(S["cousin"], S["door"] - 0.05, origin=S["train"], mel="harm", chug=False, guitar=False, brushes=False, bass_on=False, mel_gain=0.8)

# 13) la porta della nonna: tutto si scalda (clarinetto + arpeggi di chitarra), "door": accordo caldo con la campanella
for i, (ch, m) in enumerate([("D", 74), ("A", 73), ("E7", 71), ("A6", 69)]):
    at = S["door"] + 0.05 + i * (C["door"] - S["door"] - 0.1) / 4
    place(strum(ch, 1.2, 0.6, spread=0.045), at, 0.45, send=0.35)
    place(bass(CH[ch]["root"], 0.9, 0.7), at, 0.6, send=0.1)
    place(clarinet(m - 12, (C["door"] - S["door"]) / 4 * 1.05, 0.75), at, 0.55, send=0.4)
place(strum("A6", 2.0, 0.8, spread=0.03), C["door"] + 0.02, 0.5, send=0.4)
place(glock(88, 2.2), C["door"] + 0.05, 0.45, send=0.55)
place(toy(85, 1.4), C["door"] + 0.12, 0.4, send=0.5)
place(clarinet(57, 0.7, 0.7), C["door"] + 0.02, 0.4, send=0.45)

# 14) gli altri bambini spediti: lo shuffle riparte più pieno (armonica + giocattolo)
roll(S["others"] - 0.3, S["others"] - 0.02, 0.2, 0.8, 0.28)
shuffle(S["others"], S["ban"] - 0.1, origin=S["others"], mel="toy+harm", walk=True, mel_gain=0.85)
place(xylo(88, 0.4), C["only"], 0.3, send=0.3)
place(xylo(93, 0.4), C["kid"], 0.3, send=0.3)

# 15) il divieto: La minore, spazzole in rullo che crescono, clarinetto basso severo; tre colpi su "no / mailing / humans"
place(clarinet(57, 0.5, 0.8), S["ban"] + 0.02, 0.5, send=0.3)
for i, m in enumerate([45, 45, 48, 48, 52, 52, 51, 52]):
    at = S["ban"] + 0.05 + i * B
    if at < C["no"] - 0.3:
        place(bass(m, B * 0.8, 0.85), at, 0.8)
        brush(at + B * SW, 0.4, 0.25)
place(clarinet(52, C["spell"] - S["ban"] - 0.2, 0.6), S["ban"] + 0.55, 0.4, send=0.3)
roll(C["spell"] - 0.1, C["no"] - 0.2, 0.15, 0.8, 0.3)
silence(C["no"] - 0.18, C["no"] - 0.02)
stab("Am", C["no"], 1.0)
stab("F", C["mailing"], 0.9)
stab("E7", C["humans"], 1.1)
silence(C["humans"] + 0.5, S["special"] - 0.02)

# 16) "special delivery": il finale pieno, "ta-dah!" su "delivery"
shuffle(S["special"], C["special"] - 0.1, origin=S["special"], mel="toy+harm", walk=True, mel_gain=0.9)
silence(C["special"] - 0.12, C["special"] - 0.02)
place(strum("E7", 0.2, 0.9, mute=True), C["special"], 0.6)
place(bass(40, 0.2), C["special"], 0.8)
stab("A6", C["delivery"], 1.2, top=93, dur=1.0)
gliss(C["delivery"] + 0.1, 69, 93, 8, 0.35, "toy", 0.4)
silence(S["loop"] - 0.07, S["loop"] - 0.04)

# ------------------------------------------------------------------ MIX: stanza di legno su tutto (prime riflessioni),
# riverbero corto sulle mandate (spezzato sui silenzi netti), saturazione morbida, EQ (spazio per la voce), compressore


def room_ir():
    """Prime riflessioni di una stanza di legno (stereo decorrelato) + coda diffusa di 0,45 s."""
    r = np.random.default_rng(73)
    n = int(0.45 * SR)
    ir = np.zeros((n, 2))
    ir[0] = 1.0
    for ms, g in [(6.5, 0.45), (9.8, 0.38), (13.1, 0.33), (17.6, 0.28), (23.0, 0.22), (29.4, 0.18), (37.0, 0.14), (46.5, 0.1)]:
        for c in range(2):
            j = int((ms + r.uniform(-1.2, 1.2)) * SR / 1000)
            ir[j, c] += g * (1 if r.random() > 0.3 else -1)
    tail = np.exp(-np.linspace(0, 7, n))
    for c in range(2):
        ir[:, c] += lp(r.standard_normal(n) * tail, 5000) * 0.035 * np.clip(np.arange(n) / (0.02 * SR), 0, 1)
    return ir


ir = room_ir()
roomed = np.stack([fftconvolve(dry[:, c], ir[:, c])[: len(dry)] for c in range(2)], axis=1)
dry = dry * 0.7 + roomed * 0.45
bounds = [0] + CUTS + [len(dry)]
rev = np.zeros_like(wet)
for s, e in zip(bounds[:-1], bounds[1:]):
    if e - s > 10 and np.any(wet[s:e]):
        y = reverb(wet[s:e], 1.6, 1.0, 19, damp=5500)
        rev[s:s + min(len(y), e - s)] += y[: e - s]
mix = dry + rev * 0.7
pk = np.max(np.abs(mix)) + 1e-9
mix = np.tanh(mix / pk * 1.4) / np.tanh(1.4) * 0.35 + mix / pk * 0.65  # saturazione morbida (calore, picchi più tondi)
board = Pedalboard([
    HighpassFilter(45),
    HighpassFilter(45),
    LowShelfFilter(cutoff_frequency_hz=160, gain_db=-1.0),
    PeakFilter(cutoff_frequency_hz=380, gain_db=-1.8, q=0.9),
    PeakFilter(cutoff_frequency_hz=2800, gain_db=-2.0, q=1.0),  # spazio per la voce
    HighShelfFilter(cutoff_frequency_hz=8000, gain_db=0.8),
    Compressor(threshold_db=-18, ratio=2.0, attack_ms=15, release_ms=150),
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
