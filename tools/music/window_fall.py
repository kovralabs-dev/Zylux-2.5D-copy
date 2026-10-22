"""Short "Window Fall" (la defenestrazione di Praga, 1618): colonna sonora originale composta sulla timeline (cue della voce).
Boemia di inizio Seicento, comica e di suspense, leggera e giocosa (guida: circa 20 dB sotto la voce, il livello finale si
regola in Soundtrack.tsx). Sol dorico, 100 BPM. Strumenti: liuto (Karplus-Strong accordato, due corde per coro), consort di
viole (sega additiva con vibrato e fruscio d'arco, armoniche solo fino a ~2 kHz), bordone, cromorno, coro "aah/ooh", tamburo a
cornice / tabor, tamburello di solo rumore, "tuba" comica (ancia grave tipo serpentone) per il letame, sackbut (ottone
rinascimentale scuro, registro medio, mai brillante) per la fanfara dell'imperatore, clavicembalo addolcito nel registro medio
per il dizionario, flauto dolce. Niente campane né toni puri acuti.

Forma: gancio misterioso (bordone + ostinato del liuto Sol-Re-Sol-La-Sib) → caduta: ostinato che accelera, stinger su "thrown",
viole in seconda minore e rumore che sale → SILENZIO NETTO prima dell'atterraggio → rimbalzo comico in Sol maggiore e "ta-da"
su "survived" → frase solenne sul castello → ostinato pestato dei nobili, pizzicato furtivo del segretario → linea che scende
lungo i 70 piedi e atterra su "up" → fermo immagine quasi muto e figura stramba su "ridiculous" → coro degli angeli (Sol, Mi
bemolle, Do, Re) → oom-pah della tuba e "splat" sul letame → tag comico sospeso e respiro prima di "But" → tamburi di guerra,
ostinato che accelera e domino pizzicati, accordo grave su "war" → mappa cupa → clavicembalo "accademico" con accenti
impertinenti su "defenestration" e "window" → ritorno giocoso del gancio → passeggiata allegra di Fabricius → fanfara dei
sackbut fino a "von Hohenfall" e risposta che si sgonfia su "fall" (wah-wah-wah-waaah) → gradini che salgono, corsa verso
l'alto, colpo su "it" e taglio → "So…": bordone e ostinato d'apertura che riprendono sulla stessa griglia (il video è in loop:
il bordone attraversa il punto di loop e le ultime crome cadono in modo che la successiva sia il Sol di 0.0 s).

Silenzi netti: GATE azzera il livello principale (code del riverbero comprese); i suoni che devono stare dentro un silenzio
vanno sul livello "post" (place(..., post=True)).

Uso:  node tools/export_cues.mjs window-fall && .venv/bin/python tools/music/window_fall.py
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
CUES = json.loads((ROOT / "src" / "videos" / "window-fall" / "data" / "cues.json").read_text())
C, S, TOTAL = CUES["C"], CUES["S"], CUES["total"]
OUT = ROOT / "public" / "videos" / "window-fall" / "music.wav"
rng = np.random.default_rng(1618)

N = int(TOTAL * SR)
dry = np.zeros((N + 3 * SR, 2))
wet = np.zeros((N + 3 * SR, 2))
dry2 = np.zeros((N + 3 * SR, 2))  # livello "post": suona anche dentro i silenzi netti
wet2 = np.zeros((N + 3 * SR, 2))
GATE = np.ones(N + 3 * SR)
BEAT = 60 / 100  # 100 BPM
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




# ------------------------------------------------------------------ STRUMENTI NUOVI (Window Fall)
def viol(m, dur, att=0.15, rel=0.3, vel=1.0, vib=0.004):
    """Viola da gamba: sega additiva (armoniche solo fino a ~2 kHz), cassa armonica, vibrato che entra piano, fruscio d'arco."""
    t = t_axis(dur)
    v = 1 + vib * np.sin(2 * np.pi * rng.uniform(5.0, 5.8) * t + rng.random() * 6) * np.clip((t - 0.15) / 0.3, 0, 1)
    x = _harm(mtof(m), t, 2000, 1.0, 1.0, 0.8, v)
    x = x + bp(x, 250, 500) * 0.6 + bp(x, 800, 1200) * 0.3
    bow = bp(rng.standard_normal(len(t)), 600, 1900) * (1 + 0.4 * np.sin(2 * np.pi * 2.7 * t + rng.random() * 6))
    x = lp(x, 1900, 4) + bow * 0.05
    return x * adsr(len(t), att, 0.25, 0.85, rel) * 0.16 * vel


def viols(notes, dur, at, gain=1.0, att=0.2, rel=0.35, send=0.4, post=False):
    """Consort di viole: una viola per nota, sparse nello stereo dal grave (sinistra) all'acuto (destra)."""
    for i, m in enumerate(notes):
        place(viol(m, dur, att, rel), at + rng.uniform(0, 0.02), gain, send, -0.5 + i / max(len(notes) - 1, 1), post)


def tuba(m, dur, vel=1.0, scoop=0.0, droop=0.0, wobble=0.0):
    """Ancia grave comica (serpentone / bombarda bassa): attacco "blat", formante ~450 Hz, armoniche solo fino a 1.5 kHz.
    scoop = entra da sotto, droop = la nota si affloscia alla fine, wobble = vibrato largo da "wah-wah"."""
    t = t_axis(dur)
    bend = (1 - scoop * np.exp(-t * 35)) * (1 - droop * np.clip((t - dur * 0.45) / (dur * 0.55), 0, 1) ** 2)
    bend = bend * (1 + wobble * np.sin(2 * np.pi * 5.5 * t) * np.clip((t - 0.08) / 0.15, 0, 1))
    x = _harm(mtof(m), t, 1500, 0.75, 1.0, 0.55, bend)
    x = x + bp(x, 330, 620) * 0.9
    x = x / (np.abs(x).max() + 1e-9)
    x = x + bp(rng.standard_normal(len(t)), 150, 1100) * np.exp(-t * 45) * 0.35  # "blat" dell'attacco
    return lp(x, 1500, 4) * adsr(len(t), 0.018, 0.08, 0.75, min(0.08, dur * 0.3)) * 0.45 * vel


def sackbut(m, dur, vel=1.0, att=0.035, wobble=0.0, droop=0.0):
    """Sackbut (trombone rinascimentale): ottone scuro e morbido nel registro medio. Il timbro si apre sull'attacco e poi si
    ammorbidisce (filtro dinamico), il labbro entra un po' da sotto, armoniche solo fino a ~2.2 kHz."""
    t = t_axis(dur)
    pitch = (1 - 0.012 * np.exp(-t * 30)) * (1 + 0.003 * np.sin(2 * np.pi * 5.0 * t) * np.clip((t - 0.25) / 0.3, 0, 1))
    pitch = pitch * (1 + wobble * np.sin(2 * np.pi * 5.2 * t) * np.clip((t - 0.1) / 0.2, 0, 1))
    pitch = pitch * (1 - droop * np.clip((t - dur * 0.5) / (dur * 0.5), 0, 1) ** 2)
    x = _harm(mtof(m), t, 2200, 0.8, 1.0, 0.85, pitch)
    blare = 0.3 + 0.7 * np.exp(-t * 6) * np.minimum(t / att, 1)  # più aperto sull'attacco
    x = lp(x, 650) * (1 - blare) + lp(x, 2000, 4) * blare
    x = x / (np.abs(x).max() + 1e-9) + bp(rng.standard_normal(len(t)), 300, 1500) * np.exp(-t * 60) * 0.08  # labbro
    return x * adsr(len(t), att, 0.12, 0.7, min(0.1, dur * 0.3)) * 0.4 * vel


def harpsi(m, dur=0.5, vel=1.0):
    """Clavicembalo addolcito (registro medio): plettro vicino al capotasto (timbro nasale), due corde, decadimento breve."""
    k = ("harpsi", m, round(dur, 3))
    if k not in _cache:
        f = mtof(m)
        t60 = max(0.5, 1.6 - 0.02 * (m - 48))
        o = _ks(f, dur, 0.8, 0.07, t60) * 0.6 + _ks(f * 1.0009, dur, 0.8, 0.09, t60 * 0.9) * 0.5
        o = lp(o, 2200, 4) + bp(o, 350, 800) * 0.25
        t = t_axis(dur)
        o += hp(rng.standard_normal(len(t)), 2500) * np.exp(-t * 1500) * 0.05  # il plettro
        f_out = int(min(0.03, dur * 0.3) * SR)
        o[-f_out:] *= np.linspace(1, 0, f_out)
        _cache[k] = o / (np.abs(o).max() + 1e-9) * 0.4
    return _cache[k] * vel


def crum(m, dur, vel=1.0, att=0.025):
    """Il cromorno di reed(), un po' più scuro per questa colonna sonora (armoniche sopra ~2.3 kHz attenuate)."""
    return lp(reed(m, dur, vel, att), 2300)


# ================================================================== COMPOSIZIONE
E8 = BEAT / 2
S16 = BEAT / 4
# accordi del liuto in arpeggio (radice, quinta, ottava, quinta, decima, quinta, ottava, quinta)
ARP = {
    "Gm": [43, 50, 55, 50, 58, 50, 55, 50], "G": [43, 50, 55, 50, 59, 50, 55, 50],
    "F": [41, 48, 53, 48, 57, 48, 53, 48], "Eb": [39, 46, 51, 46, 55, 46, 51, 46],
    "C": [48, 55, 60, 55, 64, 55, 60, 55], "D": [38, 45, 50, 45, 54, 45, 50, 45],
    "Bb": [46, 53, 58, 53, 62, 53, 58, 53],
}
OST = [43, 50, 55, 57, 58, 57, 55, 50]  # il gancio: Sol Re Sol La Sib La Sol Re (Sol dorico)
OSTP = {"Gm": OST, "G": [43, 50, 55, 57, 59, 57, 55, 50],  # lo stesso disegno sugli altri accordi
        "Eb": [39, 46, 51, 53, 55, 53, 51, 46], "F": [41, 48, 53, 55, 57, 55, 53, 48],
        "D": [38, 45, 50, 52, 54, 52, 50, 45], "C": [48, 55, 60, 62, 64, 62, 60, 55]}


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


def brass(notes, at, d, g=0.4, send=0.4, **kw):
    """Accordo di sackbut, voci sparse nello stereo."""
    for j, m in enumerate(notes):
        place(sackbut(m, d, **kw), at, g, send, -0.35 + 0.7 * j / max(len(notes) - 1, 1))


# 0) BORDONE CHE ATTRAVERSA IL PUNTO DI LOOP: un unico segnale da S["loop"] alla fine e poi da 0 a 4.3 s
#    (Sol grave + viole Sol/Re; dentro il silenzio di 4.15 s viene comunque azzerato)
seam = TOTAL - S["loop"]
ld_len = seam + 4.3
ld_t = t_axis(ld_len)
ld = sine(mtof(31), ld_t) + 0.4 * sine(mtof(43) * 1.002, ld_t) + 0.25 * lp(saw(mtof(31) * 0.998, ld_t), 300)
ld = (ld + lp(hp(rng.standard_normal(len(ld_t)), 40), 200) * 0.25) * 0.15
ld += viol(43, ld_len, att=0.01, rel=0.01, vel=0.8) + viol(50, ld_len, att=0.01, rel=0.01, vel=0.45)
k_seam = int(seam * SR)
fade_in = np.clip(np.arange(k_seam) / (0.35 * SR), 0, 1)
place(ld[:k_seam] * fade_in, S["loop"], 1.0, 0.3, post=True)
place(ld[k_seam:], 0.0, 1.0, 0.3)

# 1) GANCIO (0 – 1.64): ostinato misterioso del liuto sul bordone, accento su "1618", sospiro delle viole Re → Mi bemolle
arp_run(0.0, S["fall"], [(0.0, "Gm")], gain=0.55, pat="ost", vel=lambda fr: 0.85 + 0.3 * fr)
place(lute(43, 1.7, 0.4), 0.0, 0.4, 0.3)
fdrum(C["year"], 0.5, "doum", 70, send=0.3)
place(viol(62, 0.65, att=0.25, rel=0.2), C["year"], 0.5, 0.45, 0.25)
place(viol(63, S["fall"] - C["year"] - 0.55, att=0.1, rel=0.1), C["year"] + 0.6, 0.55, 0.45, 0.25)

# 2) LA CADUTA (1.64 – 4.15): l'ostinato accelera, stinger su "thrown", viole in seconda minore che crescono, tamburo che
#    accelera, rumore che sale → SILENZIO NETTO; l'atterraggio (SFX) cade su "and" (4.42)
f0 = S["fall"]
arp_run(f0, 4.12, [(f0, "Gm"), (C["thrown"], "Eb"), (C["window"], "D")], gain=0.55, pat="ost", accel=0.5, vel=lambda fr: 0.9 + 0.6 * fr)
strum([43, 51, 55, 58, 63], C["thrown"], 0.85, 1.0, 0.01, 0.7)  # Mi bemolle su Sol
for m, g in ((43, 0.4), (51, 0.38), (55, 0.36), (58, 0.32)):
    place(crum(m, 0.4, 1.0, att=0.01), C["thrown"], g, 0.4, (m - 50) / 20)
fdrum(C["thrown"], 1.2, "doum", 60, send=0.4)
drum(C["thrown"], 0.5, pitch=44)
place(viol(55, 4.2 - C["thrown"], att=1.3, rel=0.05), C["thrown"], 0.75, 0.4, -0.35)
place(viol(56, 4.2 - C["thrown"] - 0.3, att=1.1, rel=0.05), C["thrown"] + 0.3, 0.6, 0.4, 0.35)
place(viol(38, 4.2 - C["window"], att=0.3, rel=0.05), C["window"], 0.9, 0.35)
tb, gap = f0, 0.6
while tb < 4.08:
    fdrum(tb, 0.3 + 0.55 * (tb - f0) / (4.15 - f0), "doum", 72, send=0.25)
    tb += gap
    gap = max(0.14, gap * 0.82)
fdrum(C["window"], 0.8, "tek", 80)
place(nriser(4.15 - 2.8), 2.8, 0.5, 0.3)
silence(4.15, C["and1"])

# 3) "AND ALL THREE SURVIVED" (4.42 – 7.29): rimbalzo comico in Sol maggiore (pizzicato + tuba), "ta-da" su "survived"
LEVEL = 1.3
b0 = C["and1"]
for i, (lo, hi) in enumerate([(43, 55), (50, 62), (47, 59), (50, 62)]):
    at = b0 + i * E8
    place(pizz(hi, 0.4), at, 0.8, 0.15, 0.25 if i % 2 else -0.25)
    if i % 2 == 0:
        place(tuba(lo, 0.2, scoop=0.06), at, 0.6, 0.15, -0.1)
    fdrum(at, 0.25, "tek", 82, p=0.3)
td = C["survived"]
place(crum(62, 0.11, 1.0, att=0.008), td - 0.13, 0.42, 0.35, 0.15)  # "ta-"
place(crum(57, 0.11, 1.0, att=0.008), td - 0.13, 0.32, 0.35, -0.15)
strum([43, 50, 55, 59, 62, 67], td, 0.75, 1.1, 0.012, 0.7)  # "-DA!"
for m, g in ((67, 0.42), (62, 0.36), (59, 0.32)):
    place(crum(m, 0.6, 1.0, att=0.012), td, g, 0.4, (m - 62) / 12)
place(tuba(43, 0.5), td, 0.6, 0.2)
fdrum(td, 0.9, "tabor", 80, send=0.35)
fdrum(td, 0.6, "doum", 74)
tamb(td, 0.45)
place(pizz(50, 0.4), C["survivedEnd"], 0.6, 0.2, 0.2)  # "bum-bum" che chiude
place(pizz(43, 0.5), C["survivedEnd"] + E8, 0.6, 0.2, -0.2)
place(tuba(43, 0.18, scoop=0.05), C["survivedEnd"] + E8, 0.45, 0.2)

# 4) IL CASTELLO DI PRAGA (7.29 – 9.34): frase ampia e solenne (consort di viole, liuto, timpano a cornice), chiude sul Re
LEVEL = 0.7
c0 = S["castle"]
VOI = {"Bb": [46, 53, 58, 62], "F": [41, 53, 57, 60], "Gm": [43, 55, 58, 62], "D": [38, 50, 57, 66]}
plan = [(c0, "Bb"), (C["prague"], "F"), (C["castle2"], "Gm"), (C["castle2"] + BEAT, "D")]
ends = [p_[0] for p_ in plan[1:]] + [S["nobles"]]
for (a, nm), b in zip(plan, ends):
    viols(VOI[nm], b - a + 0.25, a, 0.9, att=0.12, rel=0.3)
    strum(VOI[nm], a, 0.45, 1.0, 0.03, 0.5)
    fdrum(a, 0.7, "doum", 66, send=0.4)
place(choir([55, 62], S["nobles"] - c0, att=0.6, rel=0.4, vowel=VOW_OH), c0, 0.4, 0.55)
place(bass(34, 0.6, 0.8), c0, 0.6, 0.2)

# 5) I NOBILI ARRABBIATI (9.34 – 12.38): ostinato pestato (liuto + cromorno), tamburi che battono i piedi, colpi su
#    "angry", "nobles", "grabbed", "officials"
LEVEL = 1.1
n0 = S["nobles"]
ANG = [43, 43, 50, 43, 49, 43, 48, 46]  # Sol Sol Re Sol Do# Sol Do Sib
for i, at in enumerate(np.arange(n0, S["secretary"] - 0.05, E8)):
    m = ANG[i % 8]
    place(lute(m, 0.3, 0.6), at, 0.5 if i % 2 == 0 else 0.4, 0.2, -0.2 if i % 2 else 0.2)
    place(crum(m + 12, 0.22, 1.0, att=0.01), at, 0.16, 0.25, 0.1)
    if i % 2 == 0:
        fdrum(at, 0.8 if i % 4 == 0 else 0.55, "doum", 64, send=0.3)
    else:
        fdrum(at, 0.3, "tabor", 82, send=0.2, p=0.25)
place(viol(43, S["secretary"] - n0, att=0.4, rel=0.2), n0, 0.7, 0.35)
for at, g in ((C["angry"], 0.6), (C["nobles"], 0.5), (C["grabbed"], 1.0), (C["officials"], 0.6)):
    strum([43, 50, 55, 58], at, 0.6 * g, 0.6, 0.008, 0.75)
    for m in (55, 58, 62):
        place(crum(m, 0.25, 1.0, att=0.008), at, 0.3 * g, 0.35, (m - 58) / 10)
    fdrum(at, 0.9 * g, "doum", 60, send=0.35)
drum(C["grabbed"], 0.5, pitch=44)

# 5b) IL SEGRETARIO SOTTO LA SCRIVANIA (12.38 – 13.62): pizzicato furtivo in punta di piedi
LEVEL = 1.7
s0 = S["secretary"]
for i, (dt, m) in enumerate([(0.0, 55), (0.2, 58), (C["secretary"] - s0, 62), (0.65, 61), (0.8, 60), (0.95, 59), (1.1, 58)]):
    place(pizz(m, 0.3), s0 + dt, 0.75, 0.15, -0.3 + 0.1 * i)
    fdrum(s0 + dt, 0.18, "tek", 84, p=0.3)
place(crum(62, 0.1, 1.0, att=0.006), C["secretary"], 0.3, 0.3, 0.25)
place(tuba(43, 0.25, scoop=0.05), s0, 0.4, 0.15)
place(tuba(43, 0.2), C["secretary"], 0.35, 0.15)

# 6) "THREW THEM OUT ... SEVENTY FEET UP" (13.62 – 17.06): linea che scende lungo il muro, atterra su "up"
LEVEL = 1.1
d0 = C["threw"]
strum([43, 50, 55, 58, 62], S["threw"], 0.5, 0.8, 0.01, 0.7)
step = (C["up"] - d0) / 8
for i, m in enumerate([67, 65, 64, 62, 60, 58, 57, 55]):
    at = d0 + i * step
    place(lute(m, 0.7, 0.6), at, 0.5, 0.25, 0.35 - 0.1 * i)
    place(lute(m - 12, 0.7, 0.5), at, 0.35, 0.25, 0.35 - 0.1 * i)
    place(crum(m - 12, step * 0.9, 1.0, att=0.012), at, 0.22, 0.3, -0.15)
    fdrum(at, 0.2 + 0.04 * i, "tek" if i % 2 else "doum", 78, send=0.25)
place(viol(43, C["up"] - S["threw"], att=0.6, rel=0.05), S["threw"], 0.8, 0.35, -0.2)
place(viol(50, C["up"] - S["threw"], att=0.8, rel=0.05), S["threw"], 0.5, 0.35, 0.3)
fdrum(C["seventy"], 0.6, "doum", 66)
fdrum(C["feet"], 0.4, "tek", 80)
LEVEL = 0.9
up = C["up"]  # atterraggio: Sol minore grave e pieno
strum([43, 50, 55, 58, 62], up, 0.9, 1.4, 0.01, 0.6)
place(bass(31, 1.0, 1.0), up, 0.8, 0.2)
for m, g in ((43, 0.4), (50, 0.35), (55, 0.32)):
    place(crum(m, 0.5, 1.0, att=0.012), up, g, 0.4)
viols([43, 50, 55, 58], S["ridiculous"] - up + 0.1, up, 0.6, att=0.02, rel=0.6)
fdrum(up, 1.2, "doum", 58, send=0.45)
drum(up, 0.5, pitch=42)

# 7) "AND THIS IS WHERE IT GETS RIDICULOUS" (17.06 – 19.22): fermo immagine quasi muto, poi una figura stramba
silence(S["ridiculous"], C["ridiculous"] - 0.01, rin=0.004)
LEVEL = 1.3
place(lute(43, 1.0, 0.3), C["andThis"], 0.35, 0.4, post=True)
place(viol(43, C["ridiculous"] - C["andThis"], att=0.3, rel=0.1), C["andThis"], 0.3, 0.4, post=True)
r0 = C["ridiculous"]
for dt, m, d in ((0.0, 58, 0.12), (0.14, 57, 0.12), (0.28, 58, 0.12), (0.42, 61, 0.1), (0.5, 62, 0.25)):
    place(crum(m, d, 1.0, att=0.006), r0 + dt, 0.4, 0.3, 0.2)
    place(pizz(m, 0.3), r0 + dt, 0.6, 0.2, -0.2)
place(tuba(38, 0.22, scoop=0.08), r0 + 0.8, 0.6, 0.2)  # "bop, bop" grave
place(tuba(43, 0.3, scoop=0.08), r0 + 1.0, 0.6, 0.2)
fdrum(r0, 0.5, "tek", 84)
fdrum(r0 + 0.5, 0.4, "tek", 80)
fdrum(r0 + 0.8, 0.45, "doum", 74)

# 8) GLI ANGELI (19.22 – 22.02): coro "aah" e viole in maggiore, luminoso ma solo nel registro medio (Sol, Mi bemolle, Do, Re)
LEVEL = 1.0
g0 = S["angels"]
GLOW = [(g0, "G", [55, 59, 62, 67], 43), (C["angels"], "Eb", [55, 58, 63, 67], 39),
        (C["caught"], "C", [55, 60, 64, 67], 48), (C["midair"], "D", [54, 57, 62, 66], 38)]
for j, (a, nm, ch, root) in enumerate(GLOW):
    b = GLOW[j + 1][0] if j + 1 < len(GLOW) else S["manure"]
    place(choir(ch, b - a + 0.35, att=0.4 if j == 0 else 0.12, rel=0.35), a, 0.75, 0.6)
    viols([root, root + 7, root + 12], b - a + 0.3, a, 0.55, att=0.3 if j == 0 else 0.1, rel=0.35, send=0.5)
arp_run(g0, S["manure"] - 0.1, [(a, nm) for a, nm, _, _ in GLOW], gain=0.32, low=12, bright=0.45, dur=1.0, send=0.45)
fdrum(C["angels"], 0.35, "doum", 70, send=0.5)

# 9) IL LETAME (22.02 – 25.48): oom-pah comico della tuba, salita e "splat" su "manure"
LEVEL = 1.3
m0 = S["manure"]
for b in range(5):
    at = m0 + b * BEAT
    if at > C["manure"] - 0.4:
        break
    place(tuba(43 if b % 2 == 0 else 38, 0.3, scoop=0.05), at, 0.75, 0.15, -0.1)
    for m in (59, 62, 67):
        place(lute(m, 0.22, 0.55), at + E8, 0.26, 0.2, 0.25)
    place(pizz(62, 0.25), at + E8, 0.35, 0.15, 0.3)
    fdrum(at + E8, 0.28, "tek", 82, p=0.3)
for at in (C["landed"], C["giant"], C["pile"]):
    fdrum(at, 0.35, "doum", 76, send=0.25)
for i, m in enumerate([43, 45, 47, 48]):  # la salita prima dello splat
    place(tuba(m, 0.1, scoop=0.03), C["manure"] - 0.36 + i * 0.09, 0.55, 0.15)
sp = C["manure"]
place(tuba(43, 0.75, droop=0.3), sp, 0.95, 0.25)  # "blaaap" che si affloscia
place(tuba(31, 0.6, droop=0.2), sp, 0.6, 0.25)
for m in (50, 51, 55):
    place(pizz(m, 0.4), sp, 0.45, 0.2, (m - 52) / 6)
fdrum(sp, 1.1, "doum", 58, send=0.35)
drum(sp, 0.5, pitch=40)

# 10) "SOUNDS LIKE A SILLY LEGEND?" (25.48 – 27.12): tag comico che resta in sospeso sul Re, poi un respiro di silenzio
LEVEL = 1.6
for at, m, g in ((C["sounds"], 62, 0.5), (C["sounds"] + 0.18, 59, 0.42), (C["silly"], 60, 0.42), (C["silly"] + 0.09, 61, 0.42), (C["legend"], 62, 0.6)):
    place(lute(m, 0.45, 0.65), at, g, 0.25, 0.2)
place(pizz(50, 0.6), C["legend"], 0.8, 0.2)
strum([50, 54, 57, 60], C["legend"] + 0.02, 0.45, 0.6, 0.015, 0.6)  # Re settima: una domanda
fdrum(C["legend"], 0.55, "tek", 82)
place(crum(54, 0.16, 1.0, att=0.008), C["legend"] + 0.28, 0.22, 0.3, 0.2)
silence(26.95, C["but"])

# 11) IL DOMINO DELLA GUERRA (27.12 – 29.98): tamburi di guerra, ostinato che accelera, domino pizzicati, accordo grave su "war"
LEVEL = 1.15
w0 = C["but"]
arp_run(w0, C["war"] - 0.03, [(w0, "Gm"), (C["kick"], "Eb"), (C["thirty"], "F"), (29.12, "D")], gain=0.45, pat="ost", accel=0.55, vel=lambda fr: 0.8 + 0.5 * fr)
for i, at in enumerate(np.arange(w0, C["war"] - 0.1, BEAT)):
    fdrum(at, 0.55 + 0.1 * i, "doum", 62, send=0.3)
    drum(at, 0.15 + 0.05 * i, pitch=46)
for i, at in enumerate(np.arange(C["kick"], C["war"] - 0.04, 0.075)):  # rullo del tabor che cresce
    fdrum(at, 0.1 + 0.035 * i, "tabor", 82, send=0.2, p=0.2 if i % 2 else -0.2)
for at, m in ((C["fall"], 55), (C["kick"], 58), (C["thirty"], 62)):  # le tessere: colpi pizzicati secchi
    place(pizz(m, 0.25), at, 0.9, 0.2, 0.3)
    place(lute(m + 12, 0.2, 0.75), at, 0.3, 0.2, 0.3)
    fdrum(at, 0.5, "tek", 86)
for i, at in enumerate(np.arange(C["thirty"] + 0.25, C["war"] - 0.06, 0.09)):  # la fila che cade sempre più in fretta
    place(pizz([50, 52, 53, 55, 57, 58, 60][i % 7], 0.2), at, 0.4 + 0.08 * i, 0.2, -0.3 + 0.1 * i)
    fdrum(at, 0.2 + 0.04 * i, "tek", 88)
place(viol(43, C["war"] - C["kick"], att=0.8, rel=0.02), C["kick"], 0.7, 0.35, -0.2)
place(viol(50, C["war"] - C["kick"], att=0.8, rel=0.02), C["kick"], 0.5, 0.35, 0.3)
place(nriser(C["war"] - 28.4), 28.4, 0.45, 0.3)
place(swell([43, 50, 55, 58, 62], 0.5), C["war"] - 0.5, 0.5, 0.5)
LEVEL = 0.85
wa = C["war"]  # accordo grande e grave
strum([43, 50, 55, 58, 62], wa, 1.0, 1.3, 0.012, 0.75)
for m, g in ((43, 0.45), (50, 0.42), (55, 0.4), (58, 0.35)):
    place(crum(m, S["map"] - wa + 0.2, 1.0, att=0.015), wa, g, 0.45, (m - 50) / 20)
viols([31, 43, 50, 55, 58], S["map"] - wa + 0.5, wa, 0.9, att=0.03, rel=0.5)
place(bass(31, 1.2, 1.0), wa, 0.9, 0.2)
fdrum(wa, 1.3, "doum", 56, send=0.45)
drum(wa, 0.65, pitch=40)

# 12) LA MAPPA CHE SI SCURISCE (29.98 – 32.38): cupo, grave, lento e breve
LEVEL = 0.85
p0 = S["map"]
SOMB = [(p0, [43, 50, 55, 58]), (C["deadliest"], [39, 51, 55, 58]), (C["europes"], [36, 51, 55, 60]), (C["history"], [38, 50, 54, 57])]
for j, (a, ch) in enumerate(SOMB):
    b = SOMB[j + 1][0] if j + 1 < len(SOMB) else S["word"]
    viols(ch, b - a + 0.3, a, 0.7, att=0.25, rel=0.4, send=0.5)
    place(lute(ch[0], 1.2, 0.35), a, 0.45, 0.35)
place(choir([43, 50, 55], C["history"] - p0 + 0.2, att=0.5, rel=0.4, vowel=VOW_OH), p0, 0.45, 0.6)
fdrum(C["deadliest"], 0.6, "doum", 60, send=0.45)
heart(C["deadliest"], 0.5)
heart(C["europes"], 0.4)

# 13) IL DIZIONARIO (32.38 – 37.36): figura "accademica" e compita del clavicembalo (basso albertino, registro medio,
#     morbido), accenti impertinenti su "defenestration" e "window"
LEVEL = 2.3
k0 = S["word"]
ALB = {"G": [55, 62, 59, 62], "D7": [54, 60, 57, 60], "C": [55, 64, 60, 64], "D": [54, 62, 57, 62]}
ALBB = {"G": 43, "D7": 38, "C": 48, "D": 38}
dplan = [(k0, "G"), (C["defen"], "D7"), (S["literally"], "G"), (35.9, "C"), (36.38, "D"), (C["window2"], "G")]
i, tk = 0, k0
while tk < S["prague2"] - 0.05:
    nm = chord_at(dplan, tk)
    place(harpsi(ALB[nm][i % 4], 0.3), tk, 0.32 * (1.0 if i % 4 == 0 else 0.75), 0.25, 0.2)
    if i % 4 == 0:
        place(pizz(ALBB[nm] + 12, 0.4), tk, 0.5, 0.15, -0.25)
    tk += S16
    i += 1
for at in (C["defen"], C["window2"]):
    place(crum(67, 0.09, 1.0, att=0.005), at, 0.35, 0.3, 0.25)  # "pip-pip" impertinente
    place(crum(62, 0.09, 1.0, att=0.005), at + 0.12, 0.3, 0.3, 0.25)
    place(pizz(43, 0.5), at, 0.7, 0.2, -0.2)
    for m in (55, 59, 62):
        place(harpsi(m, 0.6), at, 0.3, 0.3, 0.1)
    fdrum(at, 0.5, "tek", 86)
place(pizz(50, 0.3), C["literally"], 0.45, 0.15, 0.2)

# 14) "AND PRAGUE DID IT MORE THAN ONCE" (37.36 – 39.68): il gancio torna, giocoso, in Sol maggiore
LEVEL = 1.5
h0 = S["prague2"]
for i, m in enumerate(OSTP["G"]):
    at = h0 + i * E8
    place(lute(m + 12, 0.35, 0.65), at, 0.45, 0.25, 0.3 if i % 2 else -0.3)
    place(pizz(m + 12, 0.3), at, 0.4, 0.15)
    if i % 2:
        tamb(at, 0.25)
    else:
        fdrum(at, 0.35, "doum", 74)
place(lute(43, 2.3, 0.4), h0, 0.4, 0.3)
strum([43, 50, 55, 59, 62], C["once"], 0.5, 0.7, 0.01, 0.65)
fdrum(C["once"], 0.5, "tek", 84)
place(crum(67, 0.2, 1.0, att=0.008), C["once"], 0.3, 0.35, 0.2)

# 15) FILIP FABRICIUS SE NE VA FELICE (39.68 – 42.9): passeggiata allegra (basso pizzicato, flauto dolce, tabor)
LEVEL = 1.6
w0 = S["fabricius"]
CHK = [[59, 62], [59, 62], [59, 62], [59, 62], [60, 64], [57, 62]]
for i, m in enumerate([43, 47, 50, 47, 48, 50]):  # Sol Si Re Si Do Re
    at = w0 + i * BEAT
    if at > S["emperor"] - 0.1:
        break
    place(pizz(m + 12, 0.35), at, 0.75, 0.12, -0.2)
    if at + E8 < S["emperor"] - 0.1:
        for m2 in CHK[i]:
            place(lute(m2, 0.18, 0.55), at + E8, 0.24, 0.15, 0.3)
    if i % 2 == 1:
        fdrum(at, 0.28, "tabor", 82, p=0.25)
melody(w0, [(67, 1), (69, 1), (71, 1), (67, 1), (72, 2), (71, 1), (69, 1), (67, 2)], recorder, gain=0.5)
fdrum(C["fabricius"], 0.4, "tek", 84)
fdrum(C["best"], 0.45, "tek", 84)

# 16) L'IMPERATORE (42.9 – 49.1): fanfara regale dei sackbut che cresce fino a "von Hohenfall", poi la risposta comica che si
#     sgonfia su "fall" (wah-wah-wah-waaah)
LEVEL = 1.0
e0 = S["emperor"]
for i, at in enumerate(np.arange(e0, C["emperor"] - 0.01, 0.04)):
    fdrum(at, 0.2 + 0.1 * i, "tabor", 82)
for at, d, ch in ((C["emperor"], 0.12, [55, 59, 62]), (C["emperor"] + 0.15, 0.12, [55, 59, 62]), (C["rewarded"], 0.75, [55, 62, 67])):
    brass(ch, at, d, 0.4)
    place(tuba(43, d), at, 0.35, 0.3)
fdrum(C["emperor"], 0.7, "doum", 66)
fdrum(C["rewarded"], 0.9, "doum", 62)
tamb(C["rewarded"], 0.3)
eplan = [(C["rewarded"], "G"), (C["brand"], "C"), (C["noble"], "D"), (C["title"], "G")]
arp_run(C["rewarded"] + 0.6, C["von"] - 0.05, eplan, gain=0.35, bright=0.55, dur=0.6)
for i, at in enumerate(np.arange(43.92, C["von"] - 0.1, BEAT)):
    fdrum(at, 0.45 + 0.06 * i, "doum", 66, send=0.35)
for at, d, ch, root in ((C["brand"], 0.45, [55, 60, 64], 48), (C["noble"], 0.3, [57, 62, 66], 50), (C["title"], 0.6, [59, 62, 67], 47)):
    brass(ch, at, d, 0.38)
    place(tuba(root - 12 if root > 47 else root, d), at, 0.3, 0.3)
    strum([root] + ch, at, 0.4, 0.8, 0.012, 0.6)
for i, at in enumerate(np.arange(45.62, C["von"] - 0.02, 0.07)):  # rullo che cresce verso "von"
    fdrum(at, 0.1 + 0.03 * i, "tabor", 82, send=0.2, p=0.2 if i % 2 else -0.2)
place(viol(43, C["hohenfall"] - C["title"], att=0.6, rel=0.02), C["title"], 0.6, 0.35)
place(nriser(C["hohenfall"] - 45.4), 45.4, 0.4, 0.3)
place(swell([43, 55, 59, 62], 0.45), C["hohenfall"] - 0.45, 0.45, 0.5)
brass([62], C["von"], 0.07, 0.35)  # "von": la levata
LEVEL = 0.85
hz = C["hohenfall"]  # "VON HOHENFALL": tutti in Sol maggiore
brass([43, 55, 59, 62, 67], hz, 1.1, 0.42)
place(choir([55, 59, 62, 67], 1.2, att=0.05, rel=0.6), hz, 0.9, 0.55)
strum([43, 50, 55, 59, 62, 67], hz, 1.0, 1.3, 0.012, 0.7)
viols([31, 43, 50, 55, 59], 1.15, hz, 0.8, att=0.03, rel=0.5)
place(bass(31, 1.1, 1.0), hz, 0.9, 0.2)
fdrum(hz, 1.3, "doum", 58, send=0.45)
drum(hz, 0.6, pitch=42)
tamb(hz, 0.55)
LEVEL = 1.2
for at, m, d in ((C["of2"], 62, 0.26), (C["of2"] + 0.27, 61, 0.26), (C["high"], 60, 0.18), (C["fall2"], 59, 0.85)):
    last = d > 0.5
    place(sackbut(m, d, wobble=0.012 if last else 0.0, droop=0.03 if last else 0.0), at, 0.55, 0.4, 0.1)
    place(tuba(m - 12, d, wobble=0.012 if last else 0.0, droop=0.03 if last else 0.0), at, 0.45, 0.3, -0.1)
fdrum(C["fall2"], 0.4, "tek", 80)

# 17) LA SCALA SOCIALE (49.1 – 51.81): gradini pesanti che salgono, corsa veloce verso l'alto ("fell up"), colpo su "it", taglio
LEVEL = 1.3
for at, m in ((C["most"], 43), (C["climb"], 45), (C["climb"] + 0.32, 47), (C["ladder"], 48), (C["ladder"] + 0.3, 50)):
    place(tuba(m, 0.22, scoop=0.04), at, 0.6, 0.15, -0.1)
    place(pizz(m + 12, 0.35), at, 0.6, 0.15, 0.2)
    fdrum(at, 0.4, "doum", 76)
    fdrum(at + 0.02, 0.25, "tek", 84)
run0, run1 = C["he"], C["it"]
for i, m in enumerate([55, 57, 59, 60, 62, 64, 66, 67]):
    at = run0 + i * (run1 - run0) / 8
    place(lute(m, 0.3, 0.7), at, 0.4 + 0.03 * i, 0.25, -0.4 + 0.1 * i)
    place(pizz(m, 0.25), at, 0.35, 0.2, 0.3)
place(nriser(run1 - run0), run0, 0.45, 0.3)
LEVEL = 0.9
it = C["it"]  # colpo finale
strum([43, 50, 55, 59, 62, 67], it, 1.0, 1.0, 0.008, 0.75)
brass([55, 59, 62, 67], it, 0.4, 0.42)
place(tuba(43, 0.4), it, 0.5, 0.3)
place(bass(31, 0.5, 1.0), it, 0.8, 0.2)
fdrum(it, 1.2, "doum", 58, send=0.4)
drum(it, 0.55, pitch=42)
tamb(it, 0.45)
silence(S["loop"], TOTAL + 3.0, rin=0.001, rout=0.012)  # taglio: da qui suona solo il livello "post"

# 18) "SO…" (51.81 – 53.28): coda con il bordone (sezione 0) e l'ostinato d'apertura che riprende sulla stessa griglia
#     (le ultime 4 crome cadono in modo che la successiva sia il Sol di 0.0 s: il loop è senza giuntura)
LEVEL = 1.0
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
# il livello sotto la voce si regola in Soundtrack.tsx. latency=true: il limitatore non ritarda il segnale di 5 ms
# (senza, la musica arriva 5 ms dopo i cue e all'inizio restano 5 ms di silenzio digitale: un buco nel punto di loop)
meas = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(tmp), "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
lufs = float([ln for ln in meas.splitlines() if ln.strip().startswith("I:")][-1].split()[1])
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(tmp), "-af", f"volume={-20 - lufs:.2f}dB,alimiter=limit=0.89:level=false:latency=true", str(OUT)], check=True)
print(f"loudness {lufs:.1f} LUFS -> -20 LUFS")
tmp.unlink()
print("scritto", OUT)
