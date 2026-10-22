"""Short "The Pig on Trial": colonna sonora originale composta sulla timeline (cue della voce).
Sottofondo folk medievale, misterioso e giocoso (guida: circa 20 dB sotto la voce, il livello finale si regola
in Soundtrack.tsx). Re dorico, 96 BPM. Strumenti: liuto (Karplus-Strong accordato, due corde per coro),
bordone di ghironda, cromorno (ancia nasale), flauto dolce nel registro medio (note brevi, con soffio),
coro "aah" in chiesa, tamburo a cornice / tabor, tamburello di solo rumore. Niente campane né toni puri acuti.

Forma: ostinato misterioso con battito → silenzio netto → martelletto su "lost" → tema della storia → stinger
su "sentence" → pizzicato furtivo ("weird part") → marcia funebre ironica → oom-pah dei vestiti → fanfara
sulla folla → tag comico → viaggio per l'Europa con ostinato che accelera → tema furtivo dell'avvocato →
tensione e stinger sui gatti → coro di chiesa e scomunica → silenzio prima del portone → crescendo finale
tagliato su "judge" → coda che si riaggancia all'inizio (il video è in loop: bordone e ostinato continuano
attraverso il punto di loop).

Silenzi netti: GATE azzera il livello principale (code del riverbero comprese); i suoni che devono stare
dentro un silenzio vanno sul livello "post" (place(..., post=True)).

Uso:  node tools/export_cues.mjs pig-trial && .venv/bin/python tools/music/pig_trial.py
"""
import json
import pathlib
import subprocess
import sys

import numpy as np
from scipy.signal import lfilter

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from dsp import SR, adsr, bp, hp, lp, mtof, reverb, saw, save, sine, sweep_lp, t_axis  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[2]
CUES = json.loads((ROOT / "src" / "videos" / "pig-trial" / "data" / "cues.json").read_text())
C, S, TOTAL = CUES["C"], CUES["S"], CUES["total"]
OUT = ROOT / "public" / "videos" / "pig-trial" / "music.wav"
rng = np.random.default_rng(1386)

N = int(TOTAL * SR)
dry = np.zeros((N + 3 * SR, 2))
wet = np.zeros((N + 3 * SR, 2))
dry2 = np.zeros((N + 3 * SR, 2))  # livello "post": suona anche dentro i silenzi netti
wet2 = np.zeros((N + 3 * SR, 2))
GATE = np.ones(N + 3 * SR)
BEAT = 60 / 96  # 96 BPM
LEVEL = 1.0  # livello della sezione in corso (si imposta nella COMPOSIZIONE)


def place(x, at, gain=1.0, send=0.3, p=0.0, post=False):
    gain *= LEVEL
    if x.ndim == 1:
        x = np.stack([x * np.sqrt((1 - p) / 2) * 1.414, x * np.sqrt((1 + p) / 2) * 1.414], axis=1)
    i = int(at * SR)
    if i < 0:
        x = x[-i:]
        i = 0
    d, w = (dry2, wet2) if post else (dry, wet)
    n = min(len(x), len(d) - i)
    if n <= 0:
        return
    d[i:i + n] += x[:n] * gain * (1 - send * 0.5)
    w[i:i + n] += x[:n] * gain * send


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


def drum(at, gain=1.0, pitch=52, post=False):
    t = t_axis(1.6)
    x = sine(pitch * (1 + 1.3 * np.exp(-t * 32)), t) * np.exp(-t * 5)
    x += lp(rng.standard_normal(len(t)), 900) * np.exp(-t * 32) * 0.5
    place(np.tanh(x * 1.4) * 0.8, at, gain, send=0.45, post=post)


def heart(at, gain=0.6):
    t = t_axis(0.6)
    th = lambda d, a: sine(46, np.maximum(t - d, 0)) * np.exp(-np.maximum(t - d, 0) * 14) * (t >= d) * a  # noqa: E731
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


# ------------------------------------------------------------------ STRUMENTI MEDIEVALI (nuovi)
MEMB = (1.0, 1.594, 2.136, 2.296, 2.653, 2.918)  # modi di una membrana circolare


def _ks(f, dur, bright, pos, t60):
    """Corda pizzicata Karplus-Strong accordata esattamente (calcolata a f*(N+ritardo del filtro) Hz e ricampionata).
    Filtro d'anello più dolce sulle note gravi: le armoniche acute si spengono presto, come su una corda di budello."""
    taps = np.array([1, 4, 6, 4, 1]) / 16 if f < 160 else (np.array([1, 2, 1]) / 4 if f < 330 else np.array([0.5, 0.5]))
    lag = (len(taps) - 1) / 2
    nd = max(40, int(round(SR / f - lag)))
    srp = f * (nd + lag)
    ln = int(dur * srp) + 4
    exc = lp(rng.uniform(-1, 1, nd), 500 + 6500 * bright)
    d = max(1, int(pos * nd))
    exc = exc - np.concatenate([np.zeros(d), exc[:-d]])  # pizzico vicino al ponticello: timbro nasale
    x = np.zeros(ln)
    x[:nd] = exc
    g = 10 ** (-3 / (t60 * f))
    a = np.zeros(nd + len(taps))
    a[0] = 1.0
    a[nd:nd + len(taps)] = -g * taps
    y = lfilter([1.0], a, x)
    return np.interp(np.arange(int(dur * SR)) * srp / SR, np.arange(ln), y)


def lute(m, dur=1.0, bright=0.55):
    """Liuto: due corde per coro leggermente scordate, cassa armonica, unghia/plettro."""
    k = ("lute", m, round(dur, 3), round(bright, 2))
    if k not in _cache:
        f = mtof(m)
        t60 = max(0.9, 2.8 - 0.035 * (m - 38))
        o = _ks(f, dur, bright, 0.13, t60) * 0.6 + _ks(f * 1.0017, dur, bright, 0.11, t60 * 0.9) * 0.45
        o = o + bp(o, 95, 165) * 0.7 + bp(o, 260, 420) * 0.35
        t = t_axis(dur)
        o += hp(rng.standard_normal(len(t)), 2500) * np.exp(-t * 900) * 0.12 * bright
        f_out = int(min(0.03, dur * 0.3) * SR)
        o[-f_out:] *= np.linspace(1, 0, f_out)
        _cache[k] = o / (np.abs(o).max() + 1e-9) * 0.5
    return _cache[k]


def _harm(f, t, hmax_hz, tilt=0.85, odd=1.0, even=0.35, vib=None):
    """Somma additiva di armoniche (niente aliasing), con armoniche dispari più forti (canna cilindrica)."""
    fv = f * (vib if vib is not None else 1.0)
    ph = 2 * np.pi * np.cumsum(np.broadcast_to(fv, t.shape)) / SR + rng.random() * 6
    x = np.zeros(len(t))
    for h in range(1, int(hmax_hz / f) + 1):
        hz = h * f
        x += np.sin(h * ph) * (odd if h % 2 else even) / h ** tilt / (1 + (hz / 2600) ** 2)
    return x


def reed(m, dur, vel=1.0, att=0.025):
    """Cromorno / ciaramella: ancia doppia nasale e un po' comica, vibrato leggero e soffio."""
    k = ("reed", m, round(dur, 3), att)
    if k not in _cache:
        t = t_axis(dur)
        f = mtof(m)
        vib = 1 + 0.0035 * np.sin(2 * np.pi * 5.3 * t + rng.random() * 6) * np.clip(t / 0.25, 0, 1)
        x = _harm(f, t, 4000, 0.85, 1.0, 0.3, vib)
        x = x + bp(x, 1000, 1700) * 0.9  # formante nasale
        x += bp(rng.standard_normal(len(t)), max(f, 200), 4000) * 0.05
        x *= adsr(len(t), att, 0.08, 0.8, min(0.06, dur * 0.3))
        _cache[k] = x / (np.abs(x).max() + 1e-9) * 0.4
    return _cache[k] * vel


def recorder(m, dur, vel=1.0):
    """Flauto dolce nel registro medio: note brevi con "chiff" d'attacco e soffio (mai un tono puro lungo)."""
    t = t_axis(dur)
    f = mtof(m)
    vib = 1 + 0.004 * np.sin(2 * np.pi * 5.2 * t) * np.clip((t - 0.12) / 0.15, 0, 1)
    x = sine(f * vib, t) + 0.14 * sine(2 * f * vib, t) + 0.08 * sine(3 * f * vib, t)
    nz = rng.standard_normal(len(t))
    x += bp(nz, f * 0.7, f * 3.2) * 0.35 + hp(nz, 2500) * 0.05  # soffio
    x += bp(nz, f * 1.5, min(f * 7, 9000)) * np.exp(-t * 55) * 0.8  # chiff
    return x * adsr(len(t), 0.025, 0.06, 0.85, min(0.07, dur * 0.35)) * vel * 0.3


VOW_AH = ((700, 130, 1.0), (1150, 160, 0.55), (2600, 260, 0.18))
VOW_OH = ((480, 110, 1.0), (850, 140, 0.55), (2500, 260, 0.14))


def choir(notes, dur, att=0.6, rel=0.9, vowel=VOW_AH):
    """Coro "aah/ooh" (seghe vocalizzate con vibrato, tre voci per nota, formanti), registro medio, stereo."""
    t = t_axis(dur)
    o = np.zeros((len(t), 2))
    for c in range(2):
        src = np.zeros(len(t))
        for m in notes:
            for _ in range(3):
                vib = 1 + rng.uniform(-0.004, 0.004) + 0.004 * np.sin(2 * np.pi * rng.uniform(4.6, 5.6) * t + rng.random() * 6)
                src += saw(mtof(m) * vib, t, rng.random())
        src = src / np.sqrt(len(notes) * 3) + hp(rng.standard_normal(len(t)), 1500) * 0.1
        o[:, c] = lp(sum(bp(src, fc - bw / 2, fc + bw / 2) * g for fc, bw, g in vowel), 3200)
    return o * adsr(len(t), att, 0.3, 0.9, rel)[:, None] * 0.9


def gurdy(m, dur, att=0.3, rel=0.5, fifth=True):
    """Ghironda: bordone (tonica + quinta) strofinato dalla ruota, con il fruscio della colofonia."""
    t = t_axis(dur)
    wheel = 1 + 0.1 * np.sin(2 * np.pi * 2.6 * t + rng.random() * 6)
    x = _harm(mtof(m), t, 2000, 1.0, 1.0, 0.8, 1 + 0.002 * np.sin(2 * np.pi * 0.4 * t))
    if fifth:
        x += _harm(mtof(m + 7), t, 2000, 1.0, 1.0, 0.8) * 0.55
    x = lp(x, 1600) + bp(x, 650, 1100) * 0.5
    x = x * wheel + bp(rng.standard_normal(len(t)), 900, 3500) * 0.06 * wheel
    return x * adsr(len(t), att, 0.3, 0.9, rel) * 0.12


def fdrum(at, gain=1.0, kind="doum", pitch=78, send=0.25, p=0.0, post=False):
    """Tamburo a cornice: "doum" (centro, grave), "tek" (bordo, secco), "tabor" (con cordiera che frigge)."""
    t = t_axis(0.9)
    nz = rng.standard_normal(len(t))
    if kind == "doum":
        f = pitch * (1 + 0.12 * np.exp(-t * 35))
        x = sum(sine(f * r, t) * np.exp(-t * (6 + 5 * i)) * a for i, (r, a) in enumerate(zip(MEMB, (1, 0.5, 0.35, 0.3, 0.2, 0.15))))
        x += lp(nz, 400) * np.exp(-t * 40) * 0.6 + bp(nz, 600, 2500) * np.exp(-t * 90) * 0.15
    elif kind == "tek":
        x = sum(sine(pitch * 4.6 * r, t) * np.exp(-t * (45 + 12 * i)) * a for i, (r, a) in enumerate(zip(MEMB, (1, 0.6, 0.4, 0.3))))
        x += bp(nz, 1200, 6000) * np.exp(-t * 110) * 0.6
    else:
        x = sum(sine(pitch * 2.2 * r, t) * np.exp(-t * (16 + 6 * i)) * a for i, (r, a) in enumerate(zip(MEMB, (1, 0.6, 0.45, 0.35, 0.25))))
        x += bp(nz, 1000, 5000) * np.exp(-t * 28) * 0.55 + hp(nz, 3000) * np.exp(-t * 700) * 0.3
    place(x * 0.5, at, gain, send, p, post)


def tamb(at, gain=0.3, p=0.35):
    """Tamburello fatto solo di rumore (sonagli = granelli brevissimi, nessuna sinusoide che suona)."""
    t = t_axis(0.25)
    x = np.zeros(len(t))
    for _ in range(12):
        i = int(rng.uniform(0, 0.025) * SR)
        k = int(rng.uniform(0.0008, 0.0025) * SR)
        x[i:i + k] += hp(rng.standard_normal(k + 32), 4500)[:k] * np.hanning(k) * rng.uniform(0.3, 1)
    x += hp(rng.standard_normal(len(t)), 6000) * np.exp(-t * 30) * 0.25
    x += bp(rng.standard_normal(len(t)), 200, 900) * np.exp(-t * 80) * 0.3
    place(x, at, gain, 0.15, p)


def nriser(dur):
    """Salita di solo rumore (niente sinusoidi che salgono) con un rombo sotto."""
    t = t_axis(dur)
    pr = t / dur
    x = sweep_lp(hp(rng.standard_normal(len(t)), 150), 250, 5000, 1.6) * pr ** 2.2 * 0.5
    return x + lp(rng.standard_normal(len(t)), 120) * pr ** 1.5 * 0.5


def strum(notes, at, gain=1.0, dur=1.2, spread=0.018, bright=0.6, send=0.3, post=False):
    for i, m in enumerate(notes):
        place(lute(m, dur, bright), at + i * spread, gain * (1 - 0.04 * i), send, -0.3 + 0.6 * i / max(len(notes) - 1, 1), post)


def silence(a, b, rin=0.012, rout=0.015):
    """Silenzio netto sul livello principale da a a b (rampa di uscita prima di a, di rientro che finisce a b)."""
    i0, i1 = int(a * SR), int(b * SR)
    r0, r1 = int(rout * SR), int(rin * SR)
    GATE[i0:i1 - r1] = 0
    GATE[i0 - r0:i0] = np.minimum(GATE[i0 - r0:i0], np.linspace(1, 0, r0))
    GATE[i1 - r1:i1] = np.minimum(GATE[i1 - r1:i1], np.linspace(0, 1, r1))


# ================================================================== COMPOSIZIONE
E8 = BEAT / 2
# accordi del liuto in arpeggio (radice, quinta, ottava, quinta, decima, quinta, ottava, quinta)
ARP = {
    "Dm": [50, 57, 62, 57, 65, 57, 62, 57], "C": [48, 55, 60, 55, 64, 55, 60, 55],
    "Bb": [46, 53, 58, 53, 62, 53, 58, 53], "A": [45, 52, 57, 52, 61, 52, 57, 52],
    "G": [43, 50, 55, 50, 59, 50, 55, 50], "D": [50, 57, 62, 57, 66, 57, 62, 57],
}
OST = [50, 57, 62, 64, 65, 64, 62, 57]  # ostinato d'apertura: Re La Re Mi Fa Mi Re La
OSTP = {"Dm": OST, "Bb": [46, 53, 58, 60, 62, 60, 58, 53],  # lo stesso disegno sugli altri accordi (diatonico)
        "C": [48, 55, 60, 62, 64, 62, 60, 55], "A": [45, 52, 57, 59, 61, 59, 57, 52]}


def chord_at(plan, t):
    name = plan[0][1]
    for at, nm in plan:
        if t >= at - 1e-6:
            name = nm
    return name


def arp_run(a, b, plan, step=E8, gain=0.5, low=0, dur=0.9, bright=0.5, accel=0.0, vel=None, send=0.25, post=False, pat=None):
    """Liuto in arpeggio sulla griglia di crome; gli accordi cambiano ai tempi del piano (anche fuori griglia)."""
    t, k = a, 0
    while t < b - 0.02:
        fr = (t - a) / max(b - a, 1e-6)
        nm = chord_at(plan, t)
        m = OSTP[nm][k % 8] if pat == "ost" else ARP[nm][k % 8]
        g = gain * (vel(fr) if vel else 1.0) * (1.0 if k % 2 == 0 else 0.82)
        place(lute(m + low, dur, bright), t, g, send, 0.25 if k % 2 else -0.25, post)
        t += step * (1 - accel * fr)
        k += 1


def melody(start, items, inst, unit=E8, gain=1.0, send=0.35, p=0.15):
    """items = [(nota o None, durata in unità)]; le note durano poco meno del loro spazio (articolazione)."""
    t = start
    for m, ln in items:
        if m is not None:
            place(inst(m, ln * unit * 0.88), t, gain, send, p)
        t += ln * unit


# 0) BORDONE CHE ATTRAVERSA IL PUNTO DI LOOP: un unico segnale da 51.0 s alla fine e poi da 0 a 4.5 s
seam = TOTAL - 51.0
ld_t = t_axis(seam + 4.5)
ld = sine(mtof(38), ld_t) + 0.4 * sine(mtof(50) * 1.002, ld_t) + 0.25 * lp(saw(mtof(38) * 0.998, ld_t), 300)
ld = (ld + lp(hp(rng.standard_normal(len(ld_t)), 40), 200) * 0.25) * 0.16
ld += gurdy(38, seam + 4.5, att=0.01, rel=0.01) * 0.5
k_seam = int(seam * SR)
fade_in = np.clip(np.arange(k_seam) / (0.35 * SR), 0, 1)
place(ld[:k_seam] * fade_in, 51.0, 1.0, 0.3, post=True)
place(ld[k_seam:], 0.0, 1.0, 0.3)

# 1) APERTURA (0 – 4.5): ostinato misterioso del liuto, battito sul tamburo, tensione che sale
arp_run(0.0, 4.5, [(0.0, "Dm"), (3.75, "Bb")], gain=0.55, pat="ost", vel=lambda fr: 1.0 + 0.6 * fr)
place(lute(38, 2.4, 0.4), 0.0, 0.5, 0.3)
place(lute(38, 1.25, 0.4), 2.5, 0.6, 0.3)
place(lute(34, 1.0, 0.4), 3.75, 0.7, 0.3)
for i, at in enumerate(np.arange(1.875, 4.5, BEAT)):
    heart(at, 0.45 + 0.12 * i)
    fdrum(at, 0.25 + 0.08 * i, "doum", 72, send=0.2)
place(gurdy(45, 2.6, att=0.8), S["arrest"], 0.7, 0.35)
place(nriser(1.6), 2.9, 0.35, 0.3)
silence(4.5, C["lost"])  # il martelletto (SFX) cade su "lost"
# accordo grave e scuro dopo il martelletto
place(pad([38, 45, 50, 53], 0.95, att=0.05, rel=0.35, bright=650), 4.9, 1.0, 0.45)
place(bass(38, 0.9, 0.7), 4.9, 0.8, 0.2)
place(gurdy(38, 0.95, att=0.08, rel=0.35), 4.9, 0.6, 0.4)

# 2) LA STORIA (5.85 – 14.48): tema su liuto + flauto dolce; più cupo e grave sotto l'attacco; stinger su "sentence"
st = S["falaise"]
story = [(st, "Dm"), (st + 4 * E8, "C"), (st + 8 * E8, "Dm"), (S["attack"], "Bb"), (C["child"], "A"),
         (S["cell"], "Dm"), (C["cell"], "C"), (C["judge"], "G"), (C["andPublic"], "A")]
LEVEL = 1.35
arp_run(st, S["attack"], story, gain=0.42)
place(gurdy(38, S["attack"] - st + 0.3, att=0.6), st, 0.45, 0.35)
melody(st + E8, [(69, 2), (74, 1), (72, 1), (69, 2), (67, 1), (65, 1)], recorder, gain=0.55)
# l'attacco: tutto più grave, bordone di Si bemolle → La, colpi sordi su "attacked" e "child"
LEVEL = 1.0
arp_run(S["attack"], S["cell"], story, gain=0.55, low=-12, bright=0.35, dur=1.1)
place(gurdy(34, C["child"] - S["attack"] + 0.2, att=0.2, rel=0.2), S["attack"], 0.65, 0.35)
place(gurdy(33, S["cell"] - C["child"] + 0.25, att=0.1, rel=0.25), C["child"], 0.65, 0.35)
place(reed(46, C["child"] - S["attack"] - 0.05, 0.6, att=0.12), S["attack"], 0.35, 0.4, -0.2)
place(reed(45, S["cell"] - C["child"] - 0.05, 0.6, att=0.08), C["child"], 0.35, 0.4, -0.2)
fdrum(C["attacked"], 1.0, "doum", 66, send=0.35)
fdrum(C["child"], 0.85, "doum", 62, send=0.35)
drum(C["attacked"], 0.35, pitch=44)
# cella, giudice, sentenza: il tema ritorna, accenti sull'elenco
LEVEL = 1.2
arp_run(S["cell"], C["sentence"] - 0.05, story, gain=0.42)
melody(S["cell"], [(74, 1), (72, 1), (69, 2), (67, 1), (65, 1), (67, 1), (71, 2)], recorder, gain=0.5)
strum([48, 55, 60, 64], C["cell"], 0.55, 0.8)
fdrum(C["cell"], 0.5, "tek", 80)
strum([43, 50, 55, 59], C["judge"], 0.6, 0.8)
fdrum(C["judge"], 0.55, "tek", 80)
place(swell([45, 57, 61, 64, 69], C["sentence"] - C["andPublic"]), C["andPublic"], 0.6, 0.5)
# stinger: accordo pieno di Re minore (liuto + cromorno + bordone + tamburo grave)
LEVEL = 0.85
strum([38, 45, 50, 57, 62, 65], C["sentence"], 1.0, 1.2, 0.012, 0.75)
for m, g in ((50, 0.5), (57, 0.45), (62, 0.45), (65, 0.4)):
    place(reed(m, 0.95, 1.0, att=0.015), C["sentence"], g, 0.45, (m - 57) / 20)
place(gurdy(38, 1.0, att=0.02, rel=0.4), C["sentence"], 0.9, 0.45)
place(bass(26, 1.0, 1.0), C["sentence"], 0.8, 0.2)
fdrum(C["sentence"], 1.3, "doum", 58, send=0.4)
drum(C["sentence"], 0.6, pitch=42)

# 3) "NOW HERE'S THE WEIRD PART" (14.48 – 15.94): crollo quasi a zero, poi un pizzicato furtivo e storto
LEVEL = 1.0
silence(S["weird"], S["weird"] + 0.24)
place(drone(38, S["square"] - S["weird"] - 0.1, 0.55), S["weird"] + 0.25, 0.8, 0.3)
for at, m in ((14.85, 45), (15.16, 50), (15.47, 53), (15.63, 52), (15.78, 51)):
    place(pizz(m, 0.5), at, 0.85, 0.2, -0.2)
    place(reed(m, 0.13, 0.6, att=0.008), at, 0.18, 0.2, 0.2)
fdrum(15.16, 0.3, "tek", 80)
fdrum(15.47, 0.25, "tek", 80)

# 4) IN PIAZZA, L'ESECUZIONE (15.94 – 18.26): marcia funebre ironica ("dum, dum, da-dum") su tabor + bordone
m0 = S["square"]
place(gurdy(38, S["dressed"] - m0 + 0.1, att=0.15, rel=0.1), m0, 0.75, 0.35)
march = [(m0, 0.6), (m0 + BEAT, 0.42), (m0 + BEAT * 1.75, 0.14), (m0 + BEAT * 2, 0.6)]
for at, d in march:
    place(reed(50, d, 1.0, att=0.02), at, 0.45, 0.35)
    place(reed(38, d, 1.0, att=0.02), at, 0.3, 0.35)
    strum([38, 45, 50, 53], at, 0.35, 0.7, 0.01, 0.35)
    fdrum(at, 0.75, "doum", 70, send=0.35)
fdrum(m0 + BEAT * 3, 0.5, "tabor", 80)
place(reed(53, 0.3, 1.0), m0 + BEAT * 3, 0.42, 0.35)  # "Fa-Mi": spunta il comico
place(reed(52, 0.18, 1.0), m0 + BEAT * 3 + 0.36, 0.38, 0.35)

# 5) VESTITO DA UMANO (18.26 – 20.92): oom-pah saltellante in Re maggiore, accenti su dressed / human / clothes
LEVEL = 1.7
o0 = S["dressed"]
oom = [(0, "D", 38), (1, "D", 33), (2, "A", 33), (3, "D", 38), (4, "G", 43)]
PAH = {"D": [57, 62, 66], "A": [55, 61, 64], "G": [55, 59, 62]}
for b, nm, root in oom:
    at = o0 + b * BEAT
    if at > S["crowd"] - 0.05:
        break
    place(pizz(root + 12, 0.4), at, 0.75, 0.15, -0.15)
    place(reed(root + 12, 0.17, 1.0, att=0.01), at, 0.3, 0.2, -0.1)
    if at + E8 < S["crowd"] - 0.05:
        for m in PAH[nm]:
            place(lute(m, 0.25, 0.6), at + E8, 0.32, 0.2, 0.25)
for at, m in ((C["dressed"] - 0.12, 62), (C["dressed"] - 0.06, 64), (C["dressed"], 66)):
    place(lute(m + 12, 0.35, 0.7), at, 0.35, 0.3, 0.3)
fdrum(C["human"], 0.55, "tek", 80)
place(reed(69, 0.16, 1.0, att=0.008), C["human"], 0.3, 0.3, 0.2)
fdrum(C["clothes"], 0.6, "tek", 80)
place(reed(74, 0.2, 1.0, att=0.008), C["clothes"], 0.28, 0.3, 0.2)

# 6) LA FOLLA (20.92 – 22.64): rigonfiamento festoso, fanfara di cromorni + tamburello, apice su crowd / watch
LEVEL = 1.0
f0 = S["crowd"]
place(pad([50, 57, 62, 66, 69], S["joke"] - f0 + 0.2, att=0.35, rel=0.45, bright=1500), f0, 0.8, 0.5)
place(gurdy(38, S["joke"] - f0 + 0.1, att=0.1, rel=0.4), f0, 0.7, 0.4)
for i, at in enumerate(np.arange(f0, S["joke"] - 0.25, E8)):
    tamb(at, 0.22 if i % 2 else 0.32)
tamb(C["crowd"], 0.45)
tamb(C["watch"], 0.5)
fan = [(C["andCrowd"], 0.12, 57, 54), (C["andCrowd"] + 0.13, 0.12, 57, 54), (C["crowd"], 0.38, 62, 57),
       (C["crowd"] + 0.42, 0.25, 66, 62), (C["watch"], 0.55, 69, 66)]
for at, d, hi, lo in fan:
    place(reed(hi, d, 1.0, att=0.012), at, 0.5, 0.4, 0.15)
    place(reed(lo, d, 1.0, att=0.012), at, 0.4, 0.4, -0.15)
for at in (C["crowd"], C["watch"]):
    place(reed(50, 0.4, 1.0), at, 0.3, 0.4)
    fdrum(at, 0.8, "doum", 72, send=0.35)
strum([50, 57, 62, 66, 69], C["watch"], 0.6, 0.9, 0.012, 0.7)

# 7) "SOUNDS LIKE A MEDIEVAL JOKE" (22.64 – 24.34): tag comico, poi un respiro di silenzio prima di "But"
LEVEL = 1.6
for at, m, g in ((C["sounds"], 62, 0.5), (C["sounds"] + 0.19, 57, 0.42), (C["medieval"], 59, 0.42), (C["medieval"] + 0.1, 61, 0.42), (C["joke"], 62, 0.6)):
    place(lute(m, 0.45, 0.65), at, g, 0.25, 0.2)
place(pizz(50, 0.6), C["joke"], 0.8, 0.2)
fdrum(C["joke"], 0.6, "tek", 82)
fdrum(C["joke"], 0.4, "doum", 76)
place(pizz(45, 0.5), C["jokeEnd"] + 0.05, 0.8, 0.2)
place(reed(45, 0.28, 1.0, att=0.01), C["jokeEnd"] + 0.05, 0.25, 0.2)
silence(24.2, C["but"])

# 8) L'EUROPA (24.34 – 28.18): tema di viaggio, ostinato che ACCELERA fino all'accordo grande su "centuries"
LEVEL = 1.2
e0 = C["but"]
trav = [(e0, "Dm"), (C["trial2"], "C"), (C["europe"], "Bb"), (C["europe"] + 0.36, "A")]
arp_run(e0, C["centuries"] - 0.03, trav, gain=0.45, accel=0.6, vel=lambda fr: 0.8 + 0.5 * fr)
for i, at in enumerate(np.arange(e0, C["europe"], BEAT)):
    fdrum(at, 0.35 + 0.05 * i, "doum", 74, send=0.25)
for i, at in enumerate(np.arange(C["europe"], C["centuries"] - 0.04, 0.07)):  # rullo che cresce
    fdrum(at, 0.12 + 0.05 * i, "tabor", 82, send=0.2, p=0.2 if i % 2 else -0.2)
for at, m, d in ((C["animals"], 57, 0.35), (C["stood"], 62, 0.35), (C["trial2"], 64, 0.35), (C["all"], 67, 0.35),
                 (C["all"] + 0.32, 65, 0.3), (C["europe"], 65, 0.33), (C["europe"] + 0.36, 64, 0.25)):
    place(reed(m, d, 1.0), at, 0.36, 0.4, 0.1)
place(gurdy(38, C["centuries"] - e0, att=0.4, rel=0.05), e0, 0.5, 0.35)
place(swell([46, 58, 62, 65, 69], 0.5), C["centuries"] - 0.5, 0.55, 0.5)
# accordo grande
LEVEL = 0.8
strum([38, 45, 50, 57, 62, 65, 69], C["centuries"], 1.0, 1.3, 0.012, 0.75)
for m, g in ((50, 0.45), (57, 0.42), (62, 0.42), (65, 0.38), (69, 0.32)):
    place(reed(m, S["lawyers"] - C["centuries"] - 0.08, 1.0, att=0.015), C["centuries"], g, 0.45, (m - 60) / 20)
place(pad([38, 50, 57, 62, 65], S["lawyers"] - C["centuries"], att=0.02, rel=0.6, bright=1700), C["centuries"], 0.9, 0.5)
place(bass(38, 1.0, 1.0), C["centuries"], 0.9, 0.2)
fdrum(C["centuries"], 1.3, "doum", 60, send=0.4)
drum(C["centuries"], 0.5, pitch=44)

# 9) GLI AVVOCATI (28.18 – 35.1): tema furtivo e staccato dell'avvocato, giocoso
LEVEL = 2.0
l0 = S["lawyers"]
BAR = 4 * BEAT
walk = [38, 45, 50, 45, 43, 47, 50, 47, 38, 45, 45, 44]  # basso pizzicato a semiminime (Re, poi Sol dorico, poi La)
for i, m in enumerate(walk):
    at = l0 + i * BEAT
    if at > S["argument"] - 0.05:
        break
    place(pizz(m + 12, 0.35), at, 0.8, 0.12, -0.2)
    nm = "Dm" if i < 4 else ("G" if i < 8 else "Dm")
    chk = {"Dm": [57, 62, 65], "G": [55, 59, 62]}[nm]
    if at + E8 < S["argument"] - 0.05:
        for m2 in chk:
            place(lute(m2, 0.14, 0.55), at + E8, 0.26, 0.15, 0.3)
    if i % 2 == 1:
        fdrum(at, 0.28, "tek", 80, p=0.3)
lawyer = [  # (barra, croma, nota, durata in crome)
    (0, 0, 62, 1), (0, 2, 64, 1), (0, 3, 65, 1), (0, 5, 66, 1), (0, 6, 67, 1),
    (1, 0, 69, 1), (1, 2, 67, 1), (1, 4, 65, 1), (1, 5, 64, 1), (1, 6, 62, 1),
    (2, 0, 62, 1), (2, 2, 65, 1), (2, 4, 69, 1), (2, 6, 68, 1), (2, 7, 69, 1)]
for b, e, m, ln in lawyer:
    at = l0 + b * BAR + e * E8
    if at < S["argument"] - 0.1:
        place(reed(m, 0.13 * ln, 1.0, att=0.008), at, 0.36, 0.3, 0.15)
strum([43, 50, 55, 59, 67], C["chassenee"], 0.5, 0.7, 0.02, 0.7)
fdrum(C["chassenee"], 0.5, "tek", 82)
for i, m in enumerate([57, 59, 60, 62, 64, 65, 64, 62]):  # i ratti: corsetta del liuto
    place(lute(m, 0.2, 0.65), C["rats"] + i * 0.078, 0.3, 0.25, 0.4 - 0.1 * i)

# 10) "HIS ARGUMENT?" (35.1 – 36.12): quasi silenzio, una sola nota grave pizzicata
silence(S["argument"], S["clients"], rin=0.06)
LEVEL = 1.3
place(lute(38, 1.0, 0.35), C["argument"], 0.7, 0.35, post=True)

# 11) I CLIENTI NON POSSONO VENIRE (36.12 – 40.0): tensione che sale, silenzio netto, stinger sui gatti
LEVEL = 1.0
c0 = S["clients"]
trem = [(c0, 45), (C["couldnt"], 46), (C["court"], 47), (37.62, 48), (C["because"], 49), (C["road"], 50)]
for j, (a, m) in enumerate(trem):
    b = trem[j + 1][0] if j + 1 < len(trem) else C["cats"] - 0.3
    for i, at in enumerate(np.arange(a, b - 0.02, 0.095)):
        place(lute(m, 0.22, 0.45), at, (0.22 + 0.06 * j) * (1.0 if i % 2 else 0.8), 0.25, 0.3 if i % 2 else -0.3)
place(gurdy(38, C["cats"] - 0.3 - c0 + 0.2, att=1.5, rel=0.05), c0, 0.75, 0.35)
hb = c0 + 0.1
gap = 0.62
while hb < C["cats"] - 0.35:
    heart(hb, 0.7)
    hb += gap
    gap = max(0.32, gap * 0.9)
place(nriser(C["cats"] - 0.3 - 37.4), 37.4, 0.45, 0.3)
silence(C["cats"] - 0.3, C["cats"])
# stinger "gatti!": accordo diminuito da film muto (Re Fa La bemolle Si), comico-minaccioso
strum([38, 50, 53, 56, 59], C["cats"], 1.0, 0.9, 0.008, 0.8)
for m, g in ((50, 0.5), (53, 0.45), (56, 0.45), (59, 0.4)):
    place(reed(m, 0.45, 1.0, att=0.008), C["cats"], g, 0.4, (m - 54) / 12)
fdrum(C["cats"], 1.3, "doum", 60, send=0.4)
drum(C["cats"], 0.6, pitch=44)
place(bass(38, 0.6, 1.0), C["cats"], 0.8, 0.2)
place(drone(38, S["insects"] - C["cats"] + 0.4, 0.7), C["cats"] + 0.2, 0.8, 0.35)

# 12) INSETTI E CHIESA (40.0 – 46.96): pizzicato furtivo, coro "aah", accordo grande sulla scomunica,
#     pulsazione leggera mentre cacciano gli insetti, silenzio netto prima del portone
LEVEL = 1.7
i0 = S["insects"]
for i, at in enumerate(np.arange(i0, S["excomm"] - 0.05, E8)):
    place(pizz([50, 53, 52, 50, 49, 50, 53, 52][i % 8], 0.35), at, 0.7 if i % 2 == 0 else 0.55, 0.15, -0.15)
    if i % 4 == 2:
        fdrum(at, 0.25, "tek", 80, p=0.3)
place(gurdy(38, S["excomm"] - i0 + 0.3, att=0.3, rel=0.3), i0, 0.55, 0.35)
LEVEL = 1.3
place(choir([50, 57, 62, 65], C["excommunication"] - S["excomm"] + 0.15, att=0.45, rel=0.15), S["excomm"], 0.7, 0.55)
place(drone(38, C["excommunication"] - S["excomm"] + 0.3, 0.9), S["excomm"], 0.8, 0.4)
fdrum(C["hit"], 0.7, "doum", 68, send=0.4)
place(swell([46, 58, 62, 65], C["excommunication"] - C["hit"]), C["hit"], 0.5, 0.5)
# la scomunica: Si bemolle maggiore pieno, coro e bordone
LEVEL = 0.85
ex = C["excommunication"]
place(choir([46, 53, 58, 62, 65], S["kick"] - ex + 0.2, att=0.04, rel=0.5), ex, 1.15, 0.6)
place(choir([34 + 12, 41 + 12], S["kick"] - ex + 0.2, att=0.04, rel=0.5, vowel=VOW_OH), ex, 0.6, 0.6)
place(gurdy(34, S["kick"] - ex + 0.2, att=0.03, rel=0.5), ex, 0.8, 0.45)
place(bass(34, 1.2, 1.0), ex, 0.9, 0.25)
fdrum(ex, 1.3, "doum", 58, send=0.45)
drum(ex, 0.55, pitch=42)
# "officially kicking the bugs out": pulsazione leggera
LEVEL = 1.5
k0 = S["kick"]
arp_run(k0, 45.79, [(k0, "Dm"), (C["bugs"], "C"), (C["out"], "Dm")], gain=0.4, dur=0.3, bright=0.6)
for i, at in enumerate(np.arange(k0, 45.75, E8)):
    fdrum(at, 0.3 if i % 2 == 0 else 0.18, "tek" if i % 2 else "doum", 80, send=0.2)
place(choir([50, 57, 62], 45.79 - k0 + 0.1, att=0.3, rel=0.1, vowel=VOW_OH), k0, 0.45, 0.55)
place(pizz(57, 0.4), C["bugs"], 0.7, 0.2, 0.2)
fdrum(C["bugs"], 0.5, "tek", 82)
place(pizz(62, 0.4), C["out"], 0.75, 0.2, 0.25)
fdrum(C["out"], 0.5, "tek", 84)
silence(45.79, 46.45, rin=0.08)  # il portone (SFX) sbatte su "church" a 46.14
LEVEL = 1.0
place(gurdy(38, S["turns"] - 46.45 + 0.1, att=0.45, rel=0.05, fifth=False), 46.45, 0.6, 0.35)

# 13) FINALE (46.96 – 50.86): torna il tema d'apertura, ostinato che accelera, crescendo; taglio secco su "judge"
z0 = S["turns"]
fin = [(z0, "Dm"), (S["grilled"], "Bb"), (C["grilled"], "C"), (50.2, "A")]
arp_run(z0, C["judge2"] - 0.02, fin, gain=0.5, pat="ost", accel=0.5, vel=lambda fr: 0.8 + 0.6 * fr, bright=0.6)
place(gurdy(38, C["judge2"] - z0 + 0.1, att=0.3, rel=0.02), z0, 0.75, 0.35)
for i, at in enumerate(np.arange(z0, C["grilled"], BEAT)):
    fdrum(at, 0.4 + 0.06 * i, "doum", 72, send=0.25)
    heart(at, 0.5)
for i, at in enumerate(np.arange(C["grilled"], C["judge2"] - 0.03, 0.065)):  # rullo finale che cresce
    fdrum(at, 0.15 + 0.03 * i, "tabor", 82, send=0.2, p=0.2 if i % 2 else -0.2)
for at, hi, lo, d in ((C["turns"], 57, 50, 0.6), (C["backThen"], 62, 57, 0.8), (C["even"], 65, 58, 0.38),
                      (C["pig3"], 62, 58, 0.45), (C["grilled"], 64, 60, 0.5), (C["by"], 61, 57, 0.3)):
    place(reed(hi, d, 1.0), at, 0.42, 0.4, 0.15)
    place(reed(lo, d, 1.0), at, 0.3, 0.4, -0.15)
place(pad([46, 53, 58, 62], C["grilled"] - S["grilled"] + 0.1, att=0.4, rel=0.1, bright=1400), S["grilled"], 0.6, 0.5)
place(pad([48, 55, 60, 64], 50.2 - C["grilled"] + 0.05, att=0.15, rel=0.05, bright=1600), C["grilled"], 0.65, 0.5)
place(pad([45, 52, 57, 61, 64], C["judge2"] - 50.2, att=0.1, rel=0.02, bright=1900), 50.2, 0.75, 0.5)
place(nriser(C["judge2"] - 49.3), 49.3, 0.5, 0.3)
silence(C["judge2"], TOTAL + 3.0, rin=0.001, rout=0.006)  # taglio secco: da qui suona solo il livello "post"
# un solo colpo grave su "judge"
fdrum(C["judge2"], 1.4, "doum", 55, send=0.45, post=True)
drum(C["judge2"], 0.7, pitch=40, post=True)
place(bass(26, 1.2, 1.0), C["judge2"], 0.9, 0.2, post=True)
place(lute(38, 1.6, 0.4), C["judge2"], 0.7, 0.4, post=True)

# 14) "SO…" (51.0 – 52.6): coda con il bordone e l'ostinato d'apertura che riprende sulla stessa griglia
#     (le ultime 4 crome cadono in modo che la successiva sia il Re di 0.0 s: il loop è senza giuntura)
for j, m in enumerate(OST[4:]):
    at = TOTAL - (4 - j) * E8
    place(lute(m, 0.9, 0.5), at, 0.55 * (0.7 + 0.1 * j) * (1.0 if j % 2 == 0 else 0.82), 0.25, 0.25 if j % 2 else -0.25, post=True)

# ------------------------------------------------------------------ MIX
def render(d, w):
    return d + reverb(w, 2.4, 1.0, 11, damp=3800)[: len(d)] * 0.8


# silenzi netti (GATE) sul livello principale; il livello "post" suona sempre
mix = render(dry, wet) * GATE[:, None] + render(dry2, wet2)
# il video è in loop: quello che suona oltre la fine (code, bordone) rientra all'inizio, quindi niente dissolvenza finale
tail = mix[N:]
mix = mix[:N].copy()
mix[: len(tail)] += tail
mix = np.concatenate([mix, mix, mix])
mix = hp(mix, 35)[N:2 * N]  # filtro circolare: inizio e fine combaciano
tmp = OUT.with_suffix(".raw.wav")
save(tmp, mix, peak=0.9)
# normalizzazione lineare in loudness (EBU R128) a -20 LUFS, senza comprimere i silenzi;
# il livello sotto la voce si regola in Soundtrack.tsx
meas = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(tmp), "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
lufs = float([ln for ln in meas.splitlines() if ln.strip().startswith("I:")][-1].split()[1])
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(tmp), "-af", f"volume={-20 - lufs:.2f}dB,alimiter=limit=0.89:level=false:latency=true", str(OUT)], check=True)
print(f"loudness {lufs:.1f} LUFS -> -20 LUFS")
tmp.unlink()
print("scritto", OUT)
