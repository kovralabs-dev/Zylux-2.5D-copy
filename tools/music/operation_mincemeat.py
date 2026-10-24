"""Video lungo "Operation Mincemeat" (1943, 16:9, 8:25): colonna sonora originale composta sulla timeline (cue della voce).
Spy-thriller / noir documentario anni '40, giocoso e di suspense, mai caricaturale (circa 20 dB sotto la voce: il livello
finale e il ducking si regolano in Soundtrack.tsx). Re minore, 96 BPM. Strumenti: pizzicato d'archi e contrabbasso "walking"
(Karplus-Strong accordato), violoncelli/bassi con l'arco (armoniche solo fino a ~2 kHz, fruscio d'arco, tremolo), corni e
ottoni scuri con sordina per gonfiate e stinger, clarinetto (registro grave) e fagotto per i momenti comici, spazzole e
rullante, tom, timpani, chitarra scura pizzicata col dito (registro grave, niente riverbero a molla, niente surf).
Niente campane, celesta, glockenspiel, triangolo, vibrafono, né toni puri acuti e lunghi. Niente ambienti.

Il tema (originale, 4 battute in crome): Re . Re Fa SIB— La | Sol Fa Mi Fa Mi— | Re . Re Fa DO— Sib La | Sol Mi Do# Mi Re—
(armonia: Rem | Solm La | Rem Sib | La7 Rem). La versione maggiore (Fa) è per le "pocket litter" e il libro.

Forma (sezioni = inquadrature S, accenti = parole C di cues.json):
 1 cold open: bordone grave, battito, colpo su "dead", levare verso il titolo
 2 titolo: il tema, colpo forte su "Mincemeat"
 3 groove di spionaggio (walking bass + pizzicato + spazzole), accenti su "Sicily"; ostinato che accelera, SILENZIO, colpo
   su "massacre"; tensione sul bluff
 4 Trout Memo / Fleming: variazione leggera (fagotto, clarinetto, pizzicato), figure comiche, svolazzo su "James Bond"
 5 Montagu e Cholmondeley: tema agli archi; il piano: ostinato che accelera fino al taglio secco su "But" (scratch del
   montaggio), quasi silenzio, motivo interrogativo grave su "They needed a body"
 6 parte 2: indagine leggera; Glyndwr Michael sobrio e rispettoso; "a stranger" che si apre alla speranza; pocket litter
   (variazioni pizzicate con accenti su ogni oggetto); mutande ("ta-da"); l'esca furtiva; "boring" che si sgonfia; crescita lenta
 7 parte 3: canister freddo; furgone nella notte (ostinato incalzante); il tema largo sul mare; alba sospesa; il salmo
   (corale grave), SILENZIO prima di "slid", gonfiata morbida; il pescatore; autopsia in punta di piedi e gag sul pranzo;
   verdetto; marcia funebre
 8 parte 4: stinger sul "twist"; attesa col ticchettio; groove; camera oscura (accenti, flash); trappola in crescendo,
   SILENZIO, colpo su "gone"; ottoni cupi; marcia; rullante militare che accelera; fanfara fino a "sinker" e "gulp" su
   "bait"; suspense col battito, SILENZIO prima di "July 9th"
 9 parte 5: climax (tema a piena orchestra) che risolve su "fallen"; variazione ironica (Hitler, Rommel); Kursk pesante e
   STOP su "calling"; cimitero (tema tenero, violoncello solo); il libro (tema maggiore, nostalgico); emozione che sale;
   accordo sull'iscrizione; gonfiata su "helped"; ripresa furba; CRESCENDO FINALE del tema e colpo su "better than anyone in
   history"; groove per "subscribe"; il tema in dissolvenza sulla schermata finale (a zero entro TOTAL - 0.3 s).

Silenzi netti: GATE azzera il livello principale; i suoni (e le code del riverbero) del livello principale vengono troncati
all'inizio di ogni silenzio, così dopo il silenzio non riaffiorano. Il livello "post" (place(..., post=True)) suona sempre.

Uso:  node tools/export_cues.mjs operation-mincemeat && .venv/bin/python tools/music/operation_mincemeat.py
"""
import bisect
import json
import pathlib
import subprocess
import sys

import numpy as np
from scipy.signal import lfilter, oaconvolve

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from dsp import SR, adsr, bp, hp, lp, mtof, saw, save, sine, sweep_lp, t_axis  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[2]
CUES = json.loads((ROOT / "src" / "videos" / "operation-mincemeat" / "data" / "cues.json").read_text())
C, S, TOTAL = CUES["C"], CUES["S"], CUES["total"]
OUT = ROOT / "public" / "videos" / "operation-mincemeat" / "music.wav"
rng = np.random.default_rng(1943)

N = int(np.ceil(TOTAL * SR))  # durata esatta del video (o un campione in più)
PAD = 4 * SR
dry = np.zeros((N + PAD, 2))
wet = np.zeros((N + PAD, 2))
dry2 = np.zeros((N + PAD, 2))  # livello "post": suona anche dentro i silenzi netti
wet2 = np.zeros((N + PAD, 2))
GATE = np.ones(N + PAD)
CUTS = []  # campioni in cui inizia un silenzio netto (ordinati)
BEAT = 60 / 96  # 96 BPM
LEVEL = 1.0  # livello della sezione in corso (si imposta nella COMPOSIZIONE)


def db(x):
    return 10 ** (x / 20)


def place(x, at, gain=1.0, send=0.3, p=0.0, post=False):
    gain *= LEVEL
    if x.ndim == 1:
        x = np.stack([x * np.sqrt((1 - p) / 2) * 1.414, x * np.sqrt((1 + p) / 2) * 1.414], axis=1)
    i = int(round(at * SR))
    if i < 0:
        x = x[-i:]
        i = 0
    d, w = (dry2, wet2) if post else (dry, wet)
    n = min(len(x), len(d) - i)
    if not post:  # niente attraversa un silenzio netto: il suono si ferma dove il silenzio comincia
        k = bisect.bisect_right(CUTS, i)
        if k < len(CUTS):
            n = min(n, CUTS[k] - i)
    if n <= 0:
        return
    d[i:i + n] += x[:n] * gain * (1 - send * 0.5)
    w[i:i + n] += x[:n] * gain * send


def silence(a, b, rin=0.012, rout=0.015):
    """Silenzio netto sul livello principale da a a b (rampa di uscita prima di a, di rientro che finisce a b)."""
    i0, i1 = int(round(a * SR)), int(round(b * SR))
    r0, r1 = int(rout * SR), max(1, int(rin * SR))
    GATE[i0:i1 - r1] = 0
    GATE[i0 - r0:i0] = np.minimum(GATE[i0 - r0:i0], np.linspace(1, 0, r0))
    GATE[i1 - r1:i1] = np.minimum(GATE[i1 - r1:i1], np.linspace(0, 1, r1))
    bisect.insort(CUTS, i0)


# ------------------------------------------------------------------ STRUMENTI (macchina comune alle colonne sonore)
_cache = {}


def _harm(f, t, hmax_hz, tilt=0.85, odd=1.0, even=0.35, vib=None):
    """Somma additiva di armoniche (niente aliasing); odd/even pesano armoniche dispari e pari."""
    fv = f * (vib if vib is not None else 1.0)
    ph = 2 * np.pi * np.cumsum(np.broadcast_to(fv, t.shape)) / SR + rng.random() * 6
    x = np.zeros(len(t))
    for h in range(1, int(hmax_hz / f) + 1):
        hz = h * f
        x += np.sin(h * ph) * (odd if h % 2 else even) / h ** tilt / (1 + (hz / 2600) ** 2)
    return x


def _ks(f, dur, bright, pos, t60, soft=False):
    """Corda pizzicata Karplus-Strong accordata esattamente (calcolata a f*(N+ritardo del filtro) Hz e ricampionata).
    soft: filtro d'anello più scuro anche sulle note medie (le armoniche acute si spengono presto: niente "ting")."""
    taps = np.array([1, 4, 6, 4, 1]) / 16 if (f < 160 or soft) else np.array([1, 2, 1]) / 4
    lag = (len(taps) - 1) / 2
    nd = max(40, int(round(SR / f - lag)))
    srp = f * (nd + lag)
    ln = int(dur * srp) + 4
    # eccitazione deterministica: la forma della corda pizzicata (triangolo con il vertice nel punto di pizzico, armoniche
    # che calano come 1/h^2) + un filo di rumore; il rumore puro dà ampiezze casuali alle armoniche (a volte la 7a o la 13a
    # più forte della fondamentale: un "ting" che risuona)
    ii = np.arange(nd)
    d = max(1, int(pos * nd))
    tri = np.where(ii < d, ii / d, (nd - ii) / (nd - d))
    exc = tri - tri.mean()
    exc = exc / (np.abs(exc).max() + 1e-9) + rng.uniform(-1, 1, nd) * 0.06
    exc = lp(np.tile(exc, 3), 500 + 6500 * bright)[nd:2 * nd]  # filtro circolare su un periodo
    x = np.zeros(ln)
    x[:nd] = exc
    g = 10 ** (-3 / (t60 * f))
    a = np.zeros(nd + len(taps))
    a[0] = 1.0
    a[nd:nd + len(taps)] = -g * taps
    y = lfilter([1.0], a, x)
    return np.interp(np.arange(int(dur * SR)) * srp / SR, np.arange(ln), y)


def _fade_end(x, sec=0.03):
    k = min(len(x), int(sec * SR))
    if k > 1:
        x[-k:] *= np.linspace(1, 0, k)
    return x


def pizz(m, dur=0.5, bright=0.35, var=0):
    """Pizzicato d'archi: corda Karplus-Strong smorzata, cassa armonica, il dito; decadimento breve."""
    k = ("pz", m, round(dur, 3), bright, var % 3)
    if k not in _cache:
        f = mtof(m)
        t = t_axis(dur)
        # polpastrello: eccitazione morbida (taglio ~0.6-1.6 kHz), filtro d'anello scuro
        x = _ks(f, dur, 0.04 + 0.35 * bright, 0.22, max(0.25, 0.95 - 0.012 * (m - 40)), soft=True)
        x = x + bp(x, 160, 420) * 0.6 + bp(x, 600, 1100) * 0.12
        x += lp(rng.standard_normal(len(t)), 900) * np.exp(-t * 180) * 0.05
        x = _fade_end(lp(x, 1900))
        _cache[k] = x / (np.abs(x).max() + 1e-9) * 0.5
    return _cache[k]


def ubass(m, dur, vel=1.0, var=0):
    """Contrabbasso pizzicato (walking): corda scura, corpo grave, colpo del dito, smorzato alla fine della nota."""
    k = ("ub", m, round(dur, 3), var % 3)
    if k not in _cache:
        f = mtof(m)
        t = t_axis(dur)
        x = _ks(f, dur, 0.05, 0.2, 1.6)
        x = x / (np.abs(x).max() + 1e-9)
        x += sine(f, t, rng.random()) * np.exp(-t * 2.5) * 0.45 * np.minimum(t / 0.004, 1)
        x += lp(rng.standard_normal(len(t)), 250) * np.exp(-t * 60) * 0.5
        x = lp(x, 900) + bp(x, 70, 130) * 0.3
        x *= adsr(len(t), 0.003, 0.1, 1.0, min(0.07, dur * 0.25))
        _cache[k] = x / (np.abs(x).max() + 1e-9) * 0.6
    return _cache[k] * vel


def guit(m, dur=1.0, bright=0.4, var=0):
    """Chitarra scura pizzicata col dito (registro grave): cassa, poco attacco, niente molla, niente tremolo surf."""
    k = ("gt", m, round(dur, 3), bright, var % 2)
    if k not in _cache:
        f = mtof(m)
        t = t_axis(dur)
        x = _ks(f, dur, 0.05 + 0.4 * bright, 0.17, max(0.8, 2.6 - 0.03 * (m - 40)), soft=True)
        x = x + bp(x, 85, 140) * 0.6 + bp(x, 190, 280) * 0.35
        x += hp(rng.standard_normal(len(t)), 1500) * np.exp(-t * 600) * 0.03
        x = _fade_end(lp(x, 2200))
        _cache[k] = x / (np.abs(x).max() + 1e-9) * 0.5
    return _cache[k]


def bowed(m, dur, att=0.2, rel=0.35, vel=1.0, vib=0.0035, trem=0.0, det=1.0, hmax=2000):
    """Violoncello / contrabbasso con l'arco: sega additiva (armoniche fino a ~2 kHz), cassa, vibrato che entra piano,
    fruscio d'arco; trem = colpi d'arco al secondo (tremolo)."""
    short = dur < 0.6
    k = ("bw", m, round(dur, 3), att, rel, vib, trem, det, rng.integers(3)) if short else None
    if k is not None and k in _cache:
        return _cache[k] * vel
    t = t_axis(dur)
    v = det * (1 + vib * np.sin(2 * np.pi * rng.uniform(4.8, 5.6) * t + rng.random() * 6) * np.clip((t - 0.2) / 0.4, 0, 1))
    x = _harm(mtof(m), t, hmax, 1.0, 1.0, 0.8, v)
    x = x + bp(x, 200, 450) * 0.5 + bp(x, 700, 1100) * 0.2
    bow = bp(rng.standard_normal(len(t)), 500, 1800) * (1 + 0.4 * np.sin(2 * np.pi * 2.3 * t + rng.random() * 6))
    x = lp(x, hmax * 0.95, 4) + bow * 0.045
    if trem:
        ph = trem * t + rng.random()
        x = x * (0.3 + 0.7 * (0.5 - 0.5 * np.cos(2 * np.pi * ph)) ** 0.6)
    x = x * adsr(len(t), att, 0.2, 0.9, min(rel, dur * 0.5)) * 0.16
    if k is not None:
        _cache[k] = x
    return x * vel


def strings(notes, at, dur, gain=1.0, att=0.3, rel=0.5, trem=0.0, send=0.45, post=False, vib=0.0035):
    """Sezione di archi gravi: due esecutori leggermente scordati per nota, sparsi nello stereo."""
    n = len(notes)
    for i, m in enumerate(notes):
        pp = 0.0 if n == 1 else -0.55 + 1.1 * i / (n - 1)
        for dt in (0.9975, 1.0025):
            place(bowed(m, dur, att, rel, 1.0, vib, trem, dt), at + rng.uniform(0, 0.02), gain * 0.7, send,
                  float(np.clip(pp + (dt - 1) * 120, -0.9, 0.9)), post)


def clar(m, dur, vel=1.0, att=0.03, gl=0.0, vib=0.0):
    """Clarinetto (registro di chalumeau, scuro): armoniche dispari, soffio; gl = attacco che scivola da gl semitoni."""
    t = t_axis(dur)
    bend = 2 ** (gl * np.exp(-t * 14) / 12)
    v = bend * (1 + vib * np.sin(2 * np.pi * 5.2 * t) * np.clip((t - 0.15) / 0.2, 0, 1))
    x = _harm(mtof(m), t, 3000, 1.05, 1.0, 0.12, v)
    x = x / (np.abs(x).max() + 1e-9)
    x = lp(x, 2500) + bp(rng.standard_normal(len(t)), 800, 3000) * 0.025
    return x * adsr(len(t), att, 0.08, 0.85, min(0.06, dur * 0.3)) * 0.35 * vel


def bsn(m, dur, vel=1.0, att=0.02, scoop=0.0, droop=0.0, wobble=0.0):
    """Fagotto: ancia doppia (tutte le armoniche), formanti ~480 Hz e ~1.15 kHz, "blat" d'attacco.
    scoop = entra da sotto, droop = la nota si affloscia alla fine, wobble = vibrato largo comico."""
    t = t_axis(dur)
    bend = (1 - scoop * np.exp(-t * 30)) * (1 - droop * np.clip((t - dur * 0.4) / (dur * 0.6), 0, 1) ** 2)
    bend = bend * (1 + wobble * np.sin(2 * np.pi * 5.5 * t) * np.clip((t - 0.08) / 0.15, 0, 1))
    x = _harm(mtof(m), t, 2400, 0.75, 1.0, 0.7, bend)
    x = x + bp(x, 400, 560) * 1.2 + bp(x, 900, 1500) * 0.2
    x = x / (np.abs(x).max() + 1e-9)
    x += bp(rng.standard_normal(len(t)), 200, 1500) * np.exp(-t * 40) * 0.2
    return lp(x, 2200, 4) * adsr(len(t), att, 0.08, 0.8, min(0.07, dur * 0.3)) * 0.42 * vel


def horn(m, dur, vel=1.0, att=0.04, rel=0.12, cresc=0.0, mute=False, droop=0.0, wobble=0.0):
    """Corno / trombone scuro: il timbro si apre con la dinamica (filtro che segue l'inviluppo), labbro che entra da sotto,
    armoniche solo fino a ~1.8 kHz. cresc > 0: crescendo che arriva al massimo alla fine. mute: sordina (più nasale, meno
    gravi), sempre nel registro medio-grave."""
    t = t_axis(dur)
    pitch = (1 - 0.01 * np.exp(-t * 28)) * (1 + 0.0025 * np.sin(2 * np.pi * 5.0 * t + rng.random() * 6) * np.clip((t - 0.25) / 0.3, 0, 1))
    pitch = pitch * (1 + wobble * np.sin(2 * np.pi * 5.2 * t) * np.clip((t - 0.1) / 0.2, 0, 1))
    pitch = pitch * (1 - droop * np.clip((t - dur * 0.45) / (dur * 0.55), 0, 1) ** 2)
    x = _harm(mtof(m), t, 1800, 0.8, 1.0, 0.85, pitch)
    x = x / (np.abs(x).max() + 1e-9)
    if cresc > 0:
        e = np.clip(t / max(dur - rel, 1e-3), 0, 1) ** cresc * np.clip((dur - t) / rel, 0, 1)
    else:
        e = adsr(len(t), att, 0.15, 0.75, min(rel, dur * 0.3))
    br = np.clip(e * (0.35 + 0.65 * vel), 0, 1)
    x = lp(x, 520) * (1 - br) + lp(x, 1700, 4) * br
    if mute:
        x = hp(x, 200) * 0.75 + bp(x, 600, 1100) * 0.45
    x = x + bp(rng.standard_normal(len(t)), 300, 1500) * np.exp(-t * 60) * 0.06 * vel
    return x * e * 0.4 * vel


def brass(notes, at, dur, gain=0.4, send=0.4, post=False, **kw):
    """Accordo di ottoni, voci sparse nello stereo."""
    n = len(notes)
    for j, m in enumerate(notes):
        place(horn(m, dur, **kw), at + rng.uniform(0, 0.012), gain, send, 0.0 if n == 1 else -0.4 + 0.8 * j / (n - 1), post)


TIMP_R = (1.0, 1.505, 1.995, 2.44, 2.91, 3.39)
TIMP_A = (1.0, 0.6, 0.38, 0.22, 0.14, 0.08)


def _timp(m, dur, soft, var):
    k = ("tp", m, dur, soft, var)
    if k not in _cache:
        f = mtof(m)
        t = t_axis(dur)
        gl = 1 + 0.012 * np.exp(-t * 12)
        x = sum(sine(f * r * gl, t, rng.random()) * np.exp(-t * (1.2 + 2.2 * i)) * a for i, (r, a) in enumerate(zip(TIMP_R, TIMP_A)))
        nz = rng.standard_normal(len(t))
        x += lp(nz, 700 if soft else 1800) * np.exp(-t * (70 if soft else 50)) * (0.35 if soft else 0.7)
        x += lp(nz, 120) * np.exp(-t * 6) * 0.25
        x = _fade_end(lp(x, 2500) * np.minimum(t / 0.002, 1), 0.2)
        _cache[k] = x / (np.abs(x).max() + 1e-9) * 0.8
    return _cache[k]


def timp(at, m=38, gain=1.0, soft=False, send=0.4, p=0.0, post=False):
    """Timpano accordato (modi della membrana, glissando d'attacco, mazzuola)."""
    place(_timp(m, 3.0, soft, int(rng.integers(4))), at, gain, send, p, post)


def troll(a, b, m=38, g0=0.1, g1=1.0, send=0.4, curve=1.6, post=False):
    """Rullo di timpano che cresce da g0 a g1."""
    t, i = a, 0
    while t < b - 0.01:
        fr = (t - a) / max(b - a, 1e-6)
        place(_timp(m, 1.6, True, i % 4), t, (g0 + (g1 - g0) * fr ** curve) * 0.3, send, 0.15 if i % 2 else -0.15, post)
        t += 0.052 + rng.uniform(-0.006, 0.006)
        i += 1


def _drum(kind, var):
    k = ("dr", kind, var)
    if k not in _cache:
        t = t_axis(0.7)
        nz = rng.standard_normal(len(t))
        if kind == "snare":  # rullante con la cordiera
            body = sine(190 * (1 + 0.15 * np.exp(-t * 60)), t) * np.exp(-t * 30) + 0.5 * sine(335, t) * np.exp(-t * 40)
            x = body * 0.5 + bp(nz, 1800, 7000) * np.exp(-t * 17) * 0.9 + hp(nz, 3000) * np.exp(-t * 400) * 0.4
        elif kind == "muffled":  # rullante coperto (marcia funebre)
            body = sine(170 * (1 + 0.1 * np.exp(-t * 60)), t) * np.exp(-t * 26)
            x = body * 0.6 + bp(nz, 900, 4000) * np.exp(-t * 22) * 0.5
        elif kind == "ghost":
            x = bp(nz, 1800, 7000) * np.exp(-t * 30) * 0.5 + sine(190, t) * np.exp(-t * 40) * 0.15
        elif kind == "brush":  # colpo di spazzola
            x = bp(nz, 1500, 7000) * np.exp(-t * 40) * 0.7 + sine(190, t) * np.exp(-t * 45) * 0.15
        elif kind == "swish":  # spazzola strisciata
            e = np.minimum(t / 0.08, 1) * np.exp(-np.maximum(t - 0.08, 0) * 7)
            x = bp(nz, 2000, 8000) * e * 0.35
        elif kind == "rim":  # colpo sul cerchio
            x = hp(nz, 1500) * np.exp(-t * 300) * 0.5 + (sine(480, t) * np.exp(-t * 90) + 0.4 * sine(1150, t) * np.exp(-t * 140)) * 0.35
        elif kind == "tick":  # ticchettio (legno), secco
            x = bp(nz, 1500, 6000) * np.exp(-t * 350) + sine(1300, t) * np.exp(-t * 260) * 0.25
        elif kind == "flash":  # "pff" del lampo: solo rumore
            x = hp(nz, 1800) * np.exp(-t * 28) * 0.35 + bp(nz, 400, 2000) * np.exp(-t * 60) * 0.2
        x = x * np.minimum(t / 0.001, 1)
        _cache[k] = _fade_end(x, 0.05)
    return _cache[k]


def snare(at, gain=0.5, kind="snare", p=0.15, send=0.25, post=False):
    place(_drum(kind, int(rng.integers(6))), at, gain, send, p, post)


def tom(at, gain=1.0, pitch=90, send=0.3, p=0.0, post=False):
    k = ("tom", pitch, int(rng.integers(3)))
    if k not in _cache:
        t = t_axis(1.0)
        f = pitch * (1 + 0.25 * np.exp(-t * 30))
        x = sine(f, t) * np.exp(-t * 7) + 0.4 * sine(f * 1.59, t) * np.exp(-t * 11)
        x += lp(rng.standard_normal(len(t)), 1200) * np.exp(-t * 45) * 0.5
        _cache[k] = _fade_end(x * np.minimum(t / 0.001, 1) * 0.6, 0.1)
    place(_cache[k], at, gain, send, p, post)


def heart(at, gain=0.6, post=False):
    t = t_axis(0.6)
    th = lambda d, a: sine(46, np.maximum(t - d, 0)) * np.exp(-np.maximum(t - d, 0) * 14) * (t >= d) * a  # noqa: E731
    place(lp(th(0, 1) + th(0.24, 0.7), 160), at, gain, send=0.1, post=post)


def pad(notes, dur, att=0.8, rel=1.2, bright=1100):
    t = t_axis(dur)
    o = np.zeros((len(t), 2))
    wob = 1 + 0.003 * np.sin(2 * np.pi * 0.7 * t)
    for m in notes:
        f = mtof(m)
        for c, dets in enumerate(((-0.12, 0.08), (-0.06, 0.13))):
            for d in dets:
                o[:, c] += saw(f * (1 + d / 100 * 12) * wob, t, rng.random())
    return lp(o, bright) * adsr(len(t), att, 0.4, 0.85, rel)[:, None] / max(len(notes), 1) * 0.45


def swell(notes, dur, gain=1.0):
    """Accordo al contrario che "risucchia" verso un colpo."""
    return pad(notes, dur, att=0.05, rel=dur * 0.9, bright=1500)[::-1] * gain


def nriser(dur):
    """Salita di solo rumore (niente sinusoidi che salgono) con un rombo sotto."""
    t = t_axis(dur)
    pr = t / dur
    x = sweep_lp(hp(rng.standard_normal(len(t)), 150), 250, 4500, 1.6) * pr ** 2.2 * 0.5
    return x + lp(rng.standard_normal(len(t)), 120) * pr ** 1.5 * 0.5


# ================================================================== COMPOSIZIONE
E8 = BEAT / 2
S16 = BEAT / 4
BAR = 4 * BEAT

# accordi: (basso, voci superiori nel registro medio-grave, mai sopra ~Mi4)
CH = {
    "Dm": (38, [50, 53, 57]), "D": (38, [50, 54, 57]), "Dm9": (38, [50, 53, 57, 60, 64]),
    "Gm": (43, [50, 55, 58]), "Gm7": (43, [50, 53, 58]), "G": (43, [50, 55, 59]),
    "Bb": (46, [50, 53, 58]), "Bb/D": (38, [50, 53, 58]), "Bbmaj7": (46, [50, 53, 57]),
    "A": (45, [49, 52, 57]), "A7": (45, [49, 52, 55]), "Asus": (45, [50, 52, 57]),
    "C": (48, [52, 55, 60]), "C7": (48, [52, 55, 58]), "C/E": (40, [48, 52, 55]),
    "F": (41, [48, 53, 57]), "F/A": (45, [48, 53, 57]), "F/C": (36, [48, 53, 57]),
    "Eb": (39, [51, 55, 58]), "Ddim": (38, [50, 53, 56]), "Edim": (40, [49, 52, 55, 58]),
    "Dm/C": (36, [50, 53, 57]), "Gm/D": (38, [50, 55, 58]), "Dm/A": (45, [50, 53, 57]),
}
MINOR = {"Dm", "Gm", "Gm7", "Dm9", "Dm/C", "Gm/D", "Dm/A", "Ddim", "Edim"}

# il tema: (posizione in crome, nota, durata in crome, accento)
THEME = [
    (0, 50, 1, 0), (2, 50, 1, 0), (3, 53, 1, 0), (4, 58, 2, 1), (6, 57, 1, 0),
    (8, 55, 1, 0), (9, 53, 1, 0), (10, 52, 1, 0), (11, 53, 1, 0), (12, 52, 3, 0),
    (16, 50, 1, 0), (18, 50, 1, 0), (19, 53, 1, 0), (20, 60, 2, 1), (22, 58, 1, 0), (23, 57, 1, 0),
    (24, 55, 1, 0), (25, 52, 1, 0), (26, 49, 1, 0), (27, 52, 1, 0), (28, 50, 3, 1)]
THEME_H = [(0, "Dm"), (8, "Gm"), (12, "A"), (16, "Dm"), (20, "Bb"), (24, "A7"), (28, "Dm")]
# lo stesso tema in Fa maggiore (pocket litter, il libro)
THEME_F = [
    (0, 53, 1, 0), (2, 53, 1, 0), (3, 57, 1, 0), (4, 62, 2, 1), (6, 60, 1, 0),
    (8, 58, 1, 0), (9, 57, 1, 0), (10, 55, 1, 0), (11, 57, 1, 0), (12, 55, 3, 0),
    (16, 53, 1, 0), (18, 53, 1, 0), (19, 57, 1, 0), (20, 64, 2, 1), (22, 62, 1, 0), (23, 60, 1, 0),
    (24, 58, 1, 0), (25, 55, 1, 0), (26, 52, 1, 0), (27, 55, 1, 0), (28, 53, 3, 1)]
THEME_FH = [(0, "F"), (8, "Bb"), (12, "C"), (16, "F"), (20, "C"), (24, "C7"), (28, "F")]


def chord_at(plan, t):
    name = plan[0][1]
    for at, nm in plan:
        if t >= at - 1e-6:
            name = nm
    return name


def grid(a, b, step, accel=0.0):
    """Tempi di una griglia regolare da a a b; accel > 0 la stringe man mano (ostinato che accelera)."""
    out, t = [], a
    while t < b - 0.01:
        out.append(t)
        t += step * (1 - accel * (t - a) / max(b - a, 1e-6))
    return out


def theme(at, inst, unit=E8, bars=(0, 1, 2, 3), tr=0, gain=1.0, art=0.85, send=0.35, p=0.0, acc=1.35, mel=THEME, post=False):
    """Suona le battute scelte del tema in sequenza; inst(nota, durata) -> segnale mono."""
    for pos, m, ln, ac in mel:
        b = pos // 8
        if b not in bars:
            continue
        op = bars.index(b) * 8 + pos % 8
        place(inst(m + tr, ln * unit * art), at + op * unit, gain * (acc if ac else 1.0), send, p, post)


def theme_plan(at, unit=E8, bars=(0, 1, 2, 3), harm=THEME_H):
    return [(at + (bars.index(pos // 8) * 8 + pos % 8) * unit, nm) for pos, nm in harm if pos // 8 in bars]


def _near(m, ref, lo=33, hi=50):
    """La stessa classe di altezza di m, nell'ottava più vicina a ref (nei limiti del contrabbasso)."""
    c = [m + 12 * k for k in range(-4, 5) if lo <= m + 12 * k <= hi]
    return min(c, key=lambda v: abs(v - ref)) if c else m


def walk(times, plan, gain=0.6, send=0.12, start=38):
    """Contrabbasso walking sulle semiminime: fondamentale al cambio d'accordo, note dell'accordo, avvicinamento cromatico
    alla fondamentale seguente."""
    prev = start
    for k, t in enumerate(times):
        nxt_t = times[k + 1] if k + 1 < len(times) else t + BEAT
        cur, nxt = chord_at(plan, t), chord_at(plan, nxt_t + 0.01)
        root = CH[cur][0]
        changed = k == 0 or chord_at(plan, times[k - 1]) != cur
        offs = sorted({(u - root) % 12 for u in CH[cur][1]} - {0})
        if changed or k % 4 == 0:
            m = _near(root, prev)
        elif nxt != cur or k % 4 == 3:
            tgt = _near(CH[nxt][0], prev)
            m = tgt + (1 if prev > tgt else -1) * (1 if rng.random() < 0.75 else 2)
        else:
            choice = offs[0] if k % 4 == 1 else (7 if 7 in offs else offs[-1])
            m = _near(root + choice, prev)
        place(ubass(m, min(nxt_t - t, 0.8) * 0.95, var=k), t, gain * (1.0 if k % 2 == 0 else 0.85), send, -0.05)
        prev = m


def brushes(times, gain=0.4, swing=0.6, ghosts=0.45, sticks=False):
    """Spazzole (o bacchette) sulle semiminime: strisciata su 1 e 3, colpo su 2 e 4, note fantasma in levare swing."""
    for k, t in enumerate(times):
        b = k % 4
        stp = times[k + 1] - t if k + 1 < len(times) else BEAT
        if sticks:
            snare(t, gain * (0.85 if b in (1, 3) else 0.3), "snare" if b in (1, 3) else "ghost")
        else:
            if b in (0, 2):
                snare(t, gain * 0.6, "swish", p=-0.2)
            snare(t, gain * (0.75 if b in (1, 3) else 0.35), "brush")
        if rng.random() < ghosts:
            snare(t + stp * swing, gain * 0.22, "ghost" if sticks else "brush")


COMP = [[3, 6], [2, 5, 7], [3, 6], [1, 4]]


def comp(a, b, plan, gain=0.35, unit=E8, patts=COMP, top=60, send=0.2):
    """Accordi pizzicati in levare (sincopi), battuta per battuta."""
    for j, bt in enumerate(grid(a, b, 8 * unit)):
        for pos in patts[j % len(patts)]:
            t = bt + pos * unit
            if t >= b - 0.03:
                continue
            for i, m in enumerate([u for u in CH[chord_at(plan, t)][1] if u <= top]):
                place(pizz(m, 0.35, var=i), t + 0.006 * i, gain * (0.85 if pos % 2 else 1.0), send, 0.35 - 0.12 * i)


SC_MIN = {2, 4, 5, 7, 9, 10, 0, 1}  # Re minore (con il Do#)
SC_MAJ = {"D": {2, 4, 6, 7, 9, 11, 1}, "G": {7, 9, 11, 0, 2, 4, 6}}  # gli altri accordi maggiori: Fa maggiore
SC_F = {5, 7, 9, 10, 0, 2, 4}


def ost_pat(name):
    """Pedale sul basso (registro La2–Mi3) + nota che si muove: quinta, vicina diatonica, quinta, terza."""
    r, up = CH[name]
    b = r
    while b < 45:
        b += 12
    while b > 52:
        b -= 12
    pcs = sorted({(u - b) % 12 for u in up} - {0})
    x5 = b + (7 if 7 in pcs else pcs[-1])
    sc = SC_MIN if (name in MINOR or name.startswith("A")) else SC_MAJ.get(name, SC_F)
    nb = x5 + 1 if (x5 + 1) % 12 in sc else x5 + 2
    return [b, x5, b, nb, b, x5, b, b + pcs[0]]


def ostinato(times, plan, gain=0.4, vel=None, send=0.2, bright=0.35, low=0):
    """Ostinato pizzicato in crome (pedale + nota che si muove), segue l'accordo del piano."""
    for k, t in enumerate(times):
        fr = k / max(len(times) - 1, 1)
        m = ost_pat(chord_at(plan, t))[k % 8] + low
        place(pizz(m, 0.4, bright, var=k), t, gain * (vel(fr) if vel else 1.0) * (1.0 if k % 2 == 0 else 0.8), send,
              0.25 if k % 2 else -0.25)


def griff(at, name, gain=0.45, unit=E8):
    """Riff della chitarra scura: fondamentale, terza, seconda, quinta sotto (per esempio Re Fa Mi La)."""
    r = CH[name][0]
    while r < 45:
        r += 12
    while r > 52:
        r -= 12
    thr = 3 if name in MINOR else 4
    for pos, m, ln in ((0, r, 2), (3, r + thr, 1), (4, r + 2, 1), (6, r - 5, 2)):
        place(guit(m, max(0.5, ln * unit * 1.6), 0.4, var=pos), at + pos * unit, gain * (1.0 if pos == 0 else 0.8), 0.3, -0.3)


def chord_pizz(at, name, gain=0.5, top=62, spread=0.008, post=False):
    up = [u for u in CH[name][1] if u <= top]
    for i, m in enumerate([CH[name][0] + 12 if CH[name][0] < 45 else CH[name][0]] + up):
        place(pizz(m, 0.5, 0.45, var=i), at + i * spread, gain, 0.25, -0.3 + 0.6 * i / max(len(up), 1), post)


def stab(at, name, gain=1.0, dur=0.35, mute=True, snr=True):
    """Stinger breve: ottoni con sordina + pizzicato + colpo di rullante."""
    r, up = CH[name]
    brass(sorted({r + 12 if r < 45 else r, *up}), at, dur, 0.3 * gain, att=0.008, vel=0.9, mute=mute)
    chord_pizz(at, name, 0.45 * gain)
    place(ubass(r if r < 45 else r - 12, 0.5), at, 0.5 * gain, 0.2)
    if snr:
        snare(at + 0.006, 0.28 * gain, "snare")


def hit(at, name, gain=1.0, dur=1.6, tpm=None, big=True, post=False):
    """Colpo d'orchestra: ottoni, archi sforzati, contrabbasso, timpano (e tom se big)."""
    r, up = CH[name]
    lo = r if r < 45 else r - 12
    brass(sorted({lo + 12, *up}), at, dur, 0.38 * gain, att=0.01, vel=1.0, rel=dur * 0.6, post=post)
    strings(sorted({lo, lo + 12, *up[:2]}), at, dur + 0.4, 0.8 * gain, att=0.008, rel=dur * 0.8, post=post)
    place(ubass(lo, 1.2), at, 0.7 * gain, 0.2, post=post)
    tp = tpm if tpm is not None else (lo if lo >= 36 else lo + 12)
    timp(at, tp, 0.7 * gain, post=post)
    if big:
        tom(at + 0.012, 0.42 * gain, 70, post=post)
        snare(at + 0.006, 0.24 * gain, "snare", post=post)


def flourish(at, gain=1.0):
    """Svolazzo furbo (originale): corsa del clarinetto che sale, poi "doo-wah" degli ottoni con sordina su Rem9 e un
    colpo sul cerchio. Niente accordo minore con settima maggiore, niente riff di chitarra."""
    for i, m in enumerate([50, 52, 53, 55, 57, 58, 60, 62]):
        place(clar(m, 0.09, 0.8 + 0.03 * i, att=0.006), at - 0.56 + i * 0.07, 0.5 * gain, 0.35, 0.2)
    for j, m in enumerate([50, 53, 57, 60, 64]):
        place(horn(m, 0.16, 0.6, att=0.01, mute=True), at, 0.22 * gain, 0.45, -0.4 + 0.2 * j)
        place(horn(m, 0.6, 0.85, att=0.05, mute=True, droop=0.01), at + 0.2, 0.26 * gain, 0.45, -0.4 + 0.2 * j)
    place(ubass(38, 0.5), at + 0.2, 0.6 * gain, 0.2)
    snare(at + 0.2, 0.4 * gain, "rim")
    snare(at, 0.25 * gain, "brush")


PZ = lambda m, d: pizz(m, max(0.4, d))  # noqa: E731
CL = lambda m, d: clar(m, d)  # noqa: E731
BS = lambda m, d: bsn(m, d)  # noqa: E731
MH = lambda m, d: horn(m, d, 0.7, att=0.02, mute=True)  # noqa: E731
HN = lambda m, d: horn(m, d, 0.8, att=0.05)  # noqa: E731
VC = lambda m, d: bowed(m, d, att=0.05, rel=0.1, vib=0.004) + bowed(m, d, att=0.06, rel=0.1, vib=0.004, det=1.003)  # noqa: E731

# ------------------------------------------------------------------ silenzi netti (prima di dichiarare le note)
silence(C["massacre"] - 0.4, C["massacre"])
silence(C["but1"], C["neededBody"], rin=0.02, rout=0.004)  # taglio secco: lo "scratch" lo mette il montaggio
silence(C["slid"] - 0.5, C["slid"], rin=0.04, rout=0.04)
silence(C["goneW"] - 0.5, C["goneW"])
silence(C["july9"] - 0.6, C["july9"])
silence(C["calling"], C["calling"] + 0.55, rin=0.05, rout=0.006)  # Kursk: stop
silence(C["history0"] - 0.3, C["history0"], rin=0.004)  # respiro prima dell'ultimo colpo

# ================================================================== PARTE 1
# 1) COLD OPEN (0 – S.title): bordone grave con fruscio d'arco, battito sul timpano, colpo su "dead", armonia che scivola
#    verso la dominante e levare rapido nel tema
LEVEL = db(-3)
T0 = C["mincemeat"] - 4 * E8  # inizio del tema: il Sib accentato cade su "Mincemeat"
timp(0.0, 38, 0.75)
place(ubass(38, 2.0), 0.0, 0.55, 0.25)
strings([38, 45], 0.0, 2.4, 0.75, att=0.006, rel=1.8)
strings([38, 45], 0.2, S["dummy"] - 0.2 + 0.4, 0.55, att=1.6, rel=0.6)
strings([50], 1.2, S["dummy"] - 1.2 + 0.4, 0.35, att=2.0, rel=0.6, trem=9)
for i, at in enumerate(np.arange(1.6, S["dummy"] - 0.2, 0.92)):
    heart(at, 0.45 + 0.03 * i)
LEVEL = 1.2 * db(-2)
d0 = C["dead0"]  # piccolo colpo su "dead"
timp(d0, 38, 0.5, soft=True)
place(pizz(38 + 12, 0.8, 0.3), d0, 0.6, 0.3)
brass([50, 53, 57], d0, 1.4, 0.16, att=0.02, vel=0.5, rel=1.0)
LEVEL = db(-3)
s1 = S["dummy"]  # "the strangest part": Sib sopra il pedale, una figura storta del pizzicato
strings([38, 46], s1, S["redact"] - s1 + 0.4, 0.55, att=0.5, rel=0.5)
strings([50, 53], s1, S["redact"] - s1 + 0.4, 0.3, att=0.8, rel=0.5, trem=9)
for at, m in ((C["strangest"], 57), (C["strangest"] + 0.16, 56), (C["strangest"] + 0.32, 57), (C["strangest"] + 0.62, 50)):
    place(pizz(m, 0.5), at, 0.5, 0.3, 0.3)
for i, at in enumerate(np.arange(s1 + 0.3, S["redact"] - 0.2, 0.86)):
    heart(at, 0.5)
r1 = S["redact"]  # nome segreto: Solm/Re → La, tremolo che cresce
strings([38, 43], r1, C["fifty0"] - r1 + 0.3, 0.6, att=0.3, rel=0.4)
strings([50, 55, 58], r1, C["fifty0"] - r1 + 0.3, 0.32, att=0.5, rel=0.4, trem=10)
place(clar(58, 0.9, 0.6, att=0.15), C["secret0"], 0.35, 0.45, 0.2)
place(clar(57, 0.7, 0.55, att=0.1), C["secret0"] + 0.9, 0.3, 0.45, 0.2)
strings([33, 45], C["fifty0"], T0 - C["fifty0"], 0.65, att=0.2, rel=0.05)
strings([49, 52, 57], C["fifty0"], T0 - C["fifty0"], 0.36, att=0.4, rel=0.05, trem=12)
for i, at in enumerate(np.arange(r1 + 0.2, T0 - 0.5, 0.78)):
    heart(at, 0.5 + 0.05 * i)
troll(T0 - 1.3, T0 - 0.02, 33, 0.05, 0.8)
place(nriser(1.3), T0 - 1.3, 0.4, 0.3)
for i, m in enumerate([45, 49, 52, 55, 57]):  # levare: pizzicato che sale nel tema
    place(pizz(m, 0.4), T0 - 5 * 0.1 + i * 0.1, 0.45 + 0.08 * i, 0.25, -0.3 + 0.15 * i)
for i in range(4):
    snare(T0 - 0.32 + i * 0.07, 0.12 + 0.07 * i, "snare")

# 2) TITOLO (S.title – S.foolHitler): il tema (clarinetto + ottoni con sordina + pizzicato + archi), colpo forte su "Mincemeat"
LEVEL = db(-3.5)
theme(T0, CL, bars=(0, 1), gain=0.55, p=0.15)
theme(T0, MH, bars=(0, 1), gain=0.42, p=-0.15)
theme(T0, PZ, bars=(0, 1), gain=0.5, art=1.0)
theme(T0, VC, bars=(0, 1), tr=-12, gain=0.5, send=0.4)
plan2 = theme_plan(T0, bars=(0, 1))
q2 = grid(T0, T0 + 2 * BAR, BEAT)
walk(q2, plan2, 0.6)
brushes(q2[4:], 0.4)
LEVEL = 1.15 * db(-4)
mc = C["mincemeat"]
hit(mc, "Bb/D", 1.0, 1.4, tpm=38)
place(swell([46, 50, 53, 58], 0.45), mc - 0.45, 0.3, 0.5)

# 3) GROOVE DI SPIONAGGIO (S.foolHitler – S.hitlerTroops): walking bass, spazzole, pizzicato in levare, chitarra scura;
#    accenti su "Sicily" e "it was Sicily"
LEVEL = 1.0
g0 = T0 + 2 * BAR
g1 = S["hitlerTroops"]
LOOP = ["Dm", "Dm", "Gm", "A", "Dm", "Bb", "Gm", "A"]
gplan = [(g0 + j * BAR, LOOP[j % 8]) for j in range(12)]
q3 = grid(g0, g1, BEAT)
walk(q3, gplan, 0.6, start=50)
brushes(q3, 0.38)
comp(g0 + BAR, g1, gplan, 0.28)
for j in (1, 3, 5, 7):
    bt = g0 + j * BAR + 4 * E8
    if bt + 4 * E8 < g1:
        griff(bt, chord_at(gplan, bt), 0.4)
theme(g0 + 4 * BAR, CL, bars=(0,), gain=0.35, p=0.2)  # eco del tema, sottovoce
for at, g in ((C["sicily0"], 0.75), (C["itWasSicily"], 1.0)):
    stab(at, chord_at(gplan, at), g)
    timp(at, 38 if chord_at(gplan, at) != "A" else 33, 0.5 * g)

# 3b) TRUPPE → "MASSACRE": ostinato che accelera, tremolo che sale per semitoni, rullo, SILENZIO NETTO, colpo cupo
LEVEL = 1.0
h0, hz = S["hitlerTroops"], C["massacre"] - 0.4
mplan = [(h0, "Dm"), (C["troops0"], "Eb"), (C["invasion0"], "Edim")]
q3b = grid(h0, hz, E8, accel=0.45)
ostinato(q3b, mplan, 0.42, vel=lambda fr: 0.8 + 0.6 * fr)
walk(q3b[::2], mplan, 0.55, start=38)
for at, m in ((h0, 50), (C["troops0"], 51), (C["invasion0"], 52), (C["invasion0"] + 0.6, 53)):
    strings([m], at, hz - at, 0.45, att=0.15, rel=0.02, trem=12)
strings([38], h0, hz - h0, 0.55, att=0.6, rel=0.02)
brass([38, 45], C["troops0"], hz - C["troops0"], 0.25, cresc=2.0, rel=0.03)
troll(C["invasion0"] - 0.3, hz, 38, 0.05, 1.0)
place(nriser(hz - C["troops0"]), C["troops0"], 0.4, 0.3)
LEVEL = 1.1 * db(-2)
ms = C["massacre"]  # Re minore con il Mib: cupo
brass([38, 45, 50, 51, 53], ms, 2.2, 0.36, att=0.008, vel=1.0, rel=1.5)
strings([26 + 12, 45, 50, 51], ms, 2.6, 0.75, att=0.006, rel=2.0)
place(ubass(38, 1.5), ms, 0.75, 0.2)
timp(ms, 38, 1.0)
tom(ms, 0.6, 62)
tom(ms + 0.18, 0.35, 70)

# 3c) IL BLUFF (S.bluff – S.archive): tensione sommessa (pedale, pizzicato furtivo, battito), occhiolino su "bluff"
LEVEL = db(-1.5)
b0 = S["bluff"]
strings([38], b0 + 0.2, S["archive"] - b0, 0.5, att=1.0, rel=0.4)
strings([45, 50], b0 + 0.8, C["bluff"] - b0 - 0.8, 0.28, att=1.2, rel=0.3, trem=8)
sneak = [57, None, 56, 57, None, None, 50, None]
for k, at in enumerate(grid(b0 + 0.6, C["bluff"] - 0.2, E8)):
    m = sneak[k % 8]
    if m is not None:
        place(pizz(m, 0.4), at, 0.4 + 0.02 * (k // 8), 0.25, 0.3)
for at in grid(b0 + 0.4, C["bluff"] - 0.3, 0.84):
    heart(at, 0.4)
bl = C["bluff"]  # occhiolino: fagotto che entra da sotto, pizzicato, colpo sul cerchio
LEVEL = 1.2
place(bsn(50, 0.32, 0.9, scoop=0.08), bl, 0.5, 0.3, -0.1)
place(bsn(57, 0.18, 0.8), bl + 0.33, 0.4, 0.3, 0.1)
place(pizz(62, 0.5), bl + 0.33, 0.45, 0.3, 0.3)
place(ubass(38, 0.4), bl, 0.5, 0.2)
snare(bl + 0.33, 0.35, "rim")

# 4) IL TROUT MEMO (S.archive – S.dusted): variazione leggera e giocosa (pizzicato, fagotto, clarinetto)
LEVEL = 1.05 * db(3)
a0 = S["archive"] + 0.15
a1 = S["trout"]
aplan = [(a0, "Dm"), (a0 + BAR, "Gm"), (a0 + 1.5 * BAR, "A"), (a0 + 2 * BAR, "Dm"), (a0 + 3 * BAR, "Bb")]
qa = grid(a0, a1, BEAT)
for k, t in enumerate(qa):  # "oom-pah" pizzicato leggero
    nm = chord_at(aplan, t)
    r = CH[nm][0]
    place(pizz(r if r >= 45 else r + 12, 0.4) if k % 2 == 0 else pizz((r if r >= 45 else r + 12) - 5, 0.4), t, 0.45, 0.15, -0.2)
    for i, m in enumerate(CH[nm][1][:2]):
        place(pizz(m, 0.3, var=i), t + E8, 0.26, 0.15, 0.3)
brushes(qa, 0.22, ghosts=0.2)
theme(C["back1939"], lambda m, d: bsn(m - 12, d, 0.8), bars=(0, 1), gain=0.55, art=0.6, p=-0.1)
wi = C["wildIdeas"]  # le idee strambe: una corsetta storta del clarinetto
for i, m in enumerate([50, 52, 53, 56, 57, 56, 53, 52]):
    place(clar(m, 0.08, 0.8, att=0.005), wi + i * 0.075, 0.38, 0.35, 0.25)
place(pizz(50, 0.4), C["trick"], 0.5, 0.2)
snare(C["trick"], 0.25, "rim")
tr0 = C["trout"]  # "Trout": il pesce che guizza (clarinetto che scivola in su, pizzicato, chitarra)
LEVEL = 1.2 * db(1.5)
place(clar(57, 0.5, 0.9, att=0.02, gl=-5), tr0, 0.45, 0.4, 0.2)
place(guit(38 + 12, 1.0), tr0, 0.5, 0.3, -0.3)
chord_pizz(tr0, "Dm", 0.4)
snare(tr0, 0.25, "brush")
LEVEL = 1.1 * db(3)
i0 = S["idea28"]  # idea numero 28: in punta di piedi
tiptoe = [(0, 50), (2, 53), (4, 57), (6, 53), (8, 52), (10, 55), (12, 57), (14, 49)]
for k in range(2):
    for pos, m in tiptoe:
        at = i0 + 0.1 + (k * 16 + pos) * E8 * 0.5
        if at < C["notNice"] - 0.1:
            place(pizz(m, 0.3), at, 0.4, 0.15, 0.25 if pos % 4 else -0.25)
place(bsn(45, 0.25, 0.8), C["n28"], 0.4, 0.3)
place(bsn(50, 0.25, 0.8), C["n28"] + 0.3, 0.35, 0.3)
place(clar(53, 0.4, 0.6, att=0.04), C["suggestion"], 0.32, 0.35, 0.2)
nn = C["notNice"]  # "not a very nice one": wah-wah-waah del fagotto
for j, (dt, m, d) in enumerate(((0.0, 45, 0.22), (0.26, 44, 0.22), (0.52, 43, 0.6))):
    place(bsn(m, d, 0.9, droop=0.025 if j == 2 else 0.0, wobble=0.012 if j == 2 else 0.0), nn + dt, 0.55, 0.3)
place(pizz(43 + 12, 0.5), nn + 0.52, 0.35, 0.2)

# 4b) IL PIANO DEL MEMO (S.panels – S.novel): groove furtivo e più scuro, accenti su ogni vignetta, caduta su "failed"
LEVEL = 1.0
p0 = S["panels"]
p1 = S["novel"]
pplan = [(p0, "Dm"), (C["dress"], "Bb"), (C["putPapers"], "Gm"), (C["drop"], "A"), (C["coast0"], "Dm"), (C["parachute"], "A")]
qp = grid(p0, p1 - 0.05, BEAT)
walk(qp, pplan, 0.6)
brushes(qp, 0.32)
for at in (p0 + 0.05, p0 + BAR + 0.05):
    griff(at, chord_at(pplan, at), 0.42)
for at in (C["takeCorpse"], C["dress"], C["putPapers"], C["pockets"]):
    place(pizz(57, 0.4), at, 0.35, 0.25, 0.35)
    place(pizz(50, 0.4), at + 0.02, 0.3, 0.25, 0.25)
timp(C["takeCorpse"], 38, 0.35, soft=True)
tom(C["drop"], 0.5, 80)
for i, m in enumerate([57, 55, 53, 52, 50, 45]):  # il paracadute che non si apre: pizzicato che cade
    place(pizz(m, 0.4), C["parachute"] + i * (C["failed"] - C["parachute"]) / 6, 0.45, 0.25, 0.3 - 0.1 * i)
LEVEL = 1.1
tom(C["failed"], 0.7, 62)
timp(C["failed"], 38, 0.55)
place(ubass(38, 0.8), C["failed"], 0.6, 0.2)
place(bsn(38, 0.5, 0.8, droop=0.03), C["failed"], 0.3, 0.3)

# 4c) IL ROMANZO E FLEMING (S.novel – S.dusted): clarinetto leggero, poi colore furtivo (chitarra, spazzole, basso),
#     svolazzo su "James Bond"
LEVEL = 1.05
n0 = S["novel"]
place(clar(53, 0.3, 0.7), C["borrowed"], 0.35, 0.35, 0.2)
place(clar(57, 0.3, 0.7), C["borrowed"] + 0.32, 0.33, 0.35, 0.2)
place(clar(55, 0.55, 0.7), C["novel"], 0.35, 0.35, 0.2)
chord_pizz(C["novel"], "Gm", 0.3)
for k, at in enumerate(grid(S["novel"] + 0.05, S["fleming"] - 0.05, BEAT)):  # basso pizzicato leggero sotto il romanzo
    place(ubass([43, 50, 45, 38][k % 4], 0.5, var=k), at, 0.4, 0.15)
LEVEL = 1.05
f0 = S["fleming"]
fplan = [(f0, "Dm"), (f0 + BAR, "Gm"), (f0 + 2 * BAR, "Dm9"), (C["future"], "A")]
qf = grid(f0, C["jamesBond0"] - 0.6, BEAT)
walk(qf, fplan, 0.55)
brushes(qf, 0.3)
for at in grid(f0 + 0.05, C["jamesBond0"] - 1.0, BAR):
    griff(at, chord_at(fplan, at), 0.45)
strings([45], C["ianFleming"], C["jamesBond0"] - 0.6 - C["ianFleming"], 0.35, att=0.6, rel=0.3, trem=8)
place(horn(50, 1.2, 0.5, cresc=1.5, mute=True), C["future"] - 0.2, 0.3, 0.4)
LEVEL = 1.15
flourish(C["jamesBond0"], 1.0)

# 5) MONTAGU E CHOLMONDELEY (S.dusted – S.plan): il tema agli archi sopra il groove; svolazzo su "wild imagination"
LEVEL = db(-1.5)
td = S["dusted"] + 0.15
theme(td, VC, gain=0.62, send=0.4)
theme(td, PZ, gain=0.3, art=1.0)
dplan = theme_plan(td)
qd = grid(td, S["plan"] - 0.05, BEAT)
walk(qd, dplan + [(td + 4 * BAR, "Dm")], 0.6)
brushes(qd, 0.35)
comp(td, td + 4 * BAR, dplan, 0.2, patts=[[3, 6], [7], [3, 6], [5]])
place(horn(50, 0.9, 0.6, att=0.05), C["ewen"], 0.2, 0.45)
place(horn(53, 0.9, 0.6, att=0.05), C["charles"], 0.2, 0.45)
wd = C["wild"]
for i, m in enumerate([50, 53, 57, 60, 58, 57, 53, 50]):
    place(clar(m, 0.08, 0.85, att=0.005), wd + i * 0.07, 0.36, 0.35, 0.2)
snare(wd + 0.5, 0.25, "rim")

# 5b) IL PIANO (S.plan – C.but1): ostinato che accelera e cresce; spazzole → bacchette sulla valigetta; testa del tema a
#     piena voce su "spy movie", interrotta dal taglio secco su "But" (lo scratch del disco lo mette il montaggio)
LEVEL = 1.0
pl0, pl1 = S["plan"], C["but1"]
plplan = [(pl0, "Dm"), (C["officerDies"], "Bb"), (C["crash0"], "Gm"), (C["washes"], "A"), (C["spain0"], "Dm"),
          (C["crawling"], "Eb"), (C["spies0"], "A"), (S["briefcase"], "Dm"), (C["topSecret0"], "Bb"),
          (C["invadeElse"], "Gm"), (C["invadeElse"] + 0.9, "A"), (S["spyMovie"], "Dm")]
qpl = grid(pl0, pl1, E8, accel=0.32)
ostinato(qpl, plplan, 0.36, vel=lambda fr: 0.7 + 0.7 * fr)
qpl4 = qpl[::2]
walk(qpl4, plplan, 0.6)
k_b = next(k for k, t in enumerate(qpl4) if t >= S["briefcase"])
brushes(qpl4[:k_b], 0.33)
brushes(qpl4[k_b:], 0.36, sticks=True, ghosts=0.6)
for k, t in enumerate(qpl4[k_b:]):
    if k % 2 == 0:
        tom(t, 0.25 + 0.01 * k, 85)
strings([38], S["briefcase"], pl1 - S["briefcase"], 0.4, att=2.0, rel=0.02)
strings([50, 57], C["topSecret0"], pl1 - C["topSecret0"], 0.3, att=1.0, rel=0.02, trem=12)
for at in (C["neutral"], C["topSecret0"], C["invadeElse"]):
    stab(at, chord_at(plplan, at), 0.8)
place(clar(50, 0.4, 0.6, gl=-2), C["crawling"], 0.3, 0.35, 0.25)
place(clar(51, 0.4, 0.6), C["crawling"] + 0.4, 0.28, 0.35, 0.25)
LEVEL = 1.1
sm = C["spyMovie"]
u = 0.21
theme(sm, MH, bars=(0,), unit=u, gain=0.5)
theme(sm, CL, bars=(0,), unit=u, gain=0.5, p=0.2)
theme(sm, PZ, bars=(0,), unit=u, gain=0.45)
brass([50, 53, 57], sm, 0.25, 0.28, att=0.01, mute=True)
timp(sm, 38, 0.5)

# 5c) QUASI SILENZIO (C.but1 – C.neededBody): un solo pizzicato grave su "big problem" (livello post)
LEVEL = 1.0
place(pizz(38 + 12, 0.9, 0.25), C["bigProblem"], 0.1, 0.35, post=True)
place(ubass(38, 0.9), C["bigProblem"], 0.08, 0.3, post=True)

# 5d) "THEY NEEDED A BODY": motivo interrogativo grave (fagotto), pedale degli archi, domanda sospesa verso la checklist
LEVEL = 1.15
nb = C["neededBody"]
strings([38], nb, S["checklist"] - nb + 0.3, 0.45, att=0.4, rel=0.4)
for at, m, d in ((nb, 50, 0.45), (nb + 0.5, 53, 0.28), (nb + 0.8, 52, 0.4)):
    place(bsn(m - 12, d, 0.85), at, 0.55, 0.35)
nj = C["notJust"]
for at, m, d in ((nj, 50, 0.3), (nj + 0.32, 53, 0.3), (nj + 0.64, 58, 1.0)):
    place(bsn(m - 12, d, 0.85, droop=-0.006 if d > 0.5 else 0.0), at, 0.55, 0.35)
place(pizz(44 + 12, 0.6), nj + 0.64, 0.35, 0.3, 0.3)
place(pizz(45, 0.8), S["checklist"] - 0.3, 0.4, 0.3)

# ================================================================== PARTE 2
# 6) LA CHECKLIST, IL PATOLOGO, IL CORONER (S.checklist – S.glyndwr): indagine leggera (pizzicato, spazzole, walking)
LEVEL = db(1.5)
c0 = S["checklist"]
c1 = S["glyndwr"]
cplan = [(c0 + j * BAR, ["Dm", "C", "Bb", "A", "Dm", "Gm", "A", "Dm"][j % 8]) for j in range(8)]
qc = grid(c0, c1 - 0.3, BEAT)
walk(qc, cplan, 0.5)
brushes(qc, 0.24, ghosts=0.3)
ostinato(grid(c0, c1 - 0.3, E8), cplan, 0.22)
for at in (C["noBullet"], C["rightMan"]):
    chord_pizz(at, chord_at(cplan, at), 0.45)
    timp(at, 38, 0.35, soft=True)
sp = C["suspicious"]  # "suspicious": il clarinetto alza un sopracciglio
place(clar(52, 0.25, 0.7), sp, 0.32, 0.4, 0.2)
place(clar(56, 0.5, 0.7, gl=-1), sp + 0.27, 0.32, 0.4, 0.2)
theme(C["spilsbury"], HN, bars=(2,), gain=0.26, art=0.95, send=0.45)  # il luminare: frase dignitosa dei corni
place(clar(53, 0.3, 0.6), C["foolDoctor"], 0.28, 0.35, 0.2)
place(clar(52, 0.45, 0.6), C["foolDoctor"] + 0.32, 0.28, 0.35, 0.2)

# 6b) GLYNDWR MICHAEL (S.glyndwr – S.stranger): sobrio e rispettoso: corale grave e lento, violoncello solo, niente
#     percussioni (solo un timpano pianissimo su "secret")
LEVEL = db(-4.5)
gm = [(S["glyndwr"], "Dm", 45), (C["glyndwr"], "Bb", 46), (C["homeless0"], "Gm", 43), (C["died0"], "A", 45),
      (C["january"], "Dm", 45), (C["swallowing"], "Bb", 46), (S["condition"], "Gm", 43), (C["condition"], "Eb", 39),
      (C["nameSecret"], "A", 45), (C["secret2"], "Dm", 38)]
for j, (at, nm, lo) in enumerate(gm):
    end = gm[j + 1][0] if j + 1 < len(gm) else S["stranger"]
    strings([lo] + [u for u in CH[nm][1]], at, end - at + 0.5, 0.42, att=0.6 if j else 1.0, rel=0.5, send=0.55)
solo = [(S["glyndwr"] + 0.3, 57, 1.6), (C["glyndwr"], 58, 2.0), (C["homeless0"], 55, 1.1), (C["died0"], 57, 0.85),
        (C["january"], 53, 1.9), (C["swallowing"], 53, 1.6), (S["condition"] + 0.2, 55, 1.8), (C["condition"], 55, 1.1),
        (C["condition"] + 1.1, 51, 1.0), (C["nameSecret"], 52, 1.6), (C["secret2"], 50, 1.2)]
for at, m, d in solo:
    place(bowed(m, d + 0.25, att=0.25, rel=0.4, vib=0.0045), at, 0.6, 0.5, 0.1)
timp(C["secret2"], 38, 0.3, soft=True)

# 6c) "A STRANGER INTO A REAL PERSON" (S.stranger – S.litter): si apre la speranza (Fa maggiore), pizzicato che riparte,
#     archi che crescono, piccolo squillo militare su "Royal Marines"
LEVEL = db(-1.5)
st = [(S["stranger"], "F"), (C["stranger"], "C/E"), (C["realPerson"], "Dm"), (C["calledHim"], "Bb"),
      (C["williamMartin0"], "F/C"), (C["actingMajor"], "C"), (S["litter"], "F")]
for j, (at, nm) in enumerate(st[:-1]):
    end = st[j + 1][0]
    r, up = CH[nm]
    strings([r if r < 45 else r - 12] + up, at, end - at + 0.4, 0.38 + 0.03 * j, att=0.5, rel=0.4, send=0.5)
ostinato(grid(C["stranger"], S["litter"] - 0.1, E8), st, 0.26, vel=lambda fr: 0.6 + 0.5 * fr)
place(clar(53, 0.6, 0.6, att=0.08), C["realPerson"], 0.3, 0.4, 0.2)
place(clar(57, 0.9, 0.65, att=0.08), C["calledHim"], 0.3, 0.4, 0.2)
place(clar(60, 1.0, 0.7, att=0.08), C["williamMartin0"], 0.3, 0.4, 0.2)
rm = C["royalMarines"]
for i in range(3):
    snare(rm - 0.21 + i * 0.07, 0.15 + 0.05 * i, "snare")
snare(rm, 0.35, "snare")
brass([48, 52, 55], rm, 0.18, 0.22, att=0.008, mute=True)
brass([48, 52, 55], rm + 0.22, 0.6, 0.24, att=0.01, mute=True)

# 6d) POCKET LITTER (S.litter – S.underwear): variazioni pizzicate leggere (tema in Fa maggiore), un colore diverso per
#     ogni oggetto, piccoli accenti su ogni parola-oggetto
LEVEL = 1.05 * db(3)
l0 = S["litter"]
l1 = S["underwear"]
lt1 = l0 + 0.15 + BAR  # il tema in Fa (battute 1-2), poi le battute 3-4 sulla foto
lplan = ([(l0, "F")] + theme_plan(lt1, bars=(0, 1), harm=THEME_FH) + [(lt1 + 2 * BAR, "F"), (lt1 + 2.5 * BAR, "Bb")]
         + theme_plan(lt1 + 3 * BAR, bars=(2, 3), harm=THEME_FH) + [(lt1 + 5 * BAR, "Bb"), (lt1 + 5.5 * BAR, "C")]
         + [(S["bank"], "Dm"), (C["bank"], "Gm"), (C["overdraft"], "A"), (C["eighty"], "Dm"), (S["father"], "F"),
            (C["tickets"], "C"), (C["bill"], "F"), (C["club"], "C")])
lplan.sort()
ql = grid(l0 + 0.15, l1 - 0.1, BEAT)
for k, t in enumerate(ql):  # "oom-pah" pizzicato leggero
    nm = chord_at(lplan, t)
    r = CH[nm][0]
    rb = r if r >= 41 else r + 12
    place(pizz(rb + (0 if k % 2 == 0 else 7) - (12 if rb + 7 > 55 and k % 2 else 0), 0.4), t, 0.42, 0.15, -0.2)
    for i, m in enumerate(CH[nm][1][1:]):
        place(pizz(m, 0.28, var=i), t + E8, 0.2, 0.15, 0.3)
brushes(ql, 0.2, ghosts=0.25)
theme(lt1, PZ, bars=(0, 1), mel=THEME_F, gain=0.4, art=1.0)
theme(lt1 + 3 * BAR, PZ, bars=(2, 3), mel=THEME_F, gain=0.36, art=1.0)
theme(lt1 + 3 * BAR, CL, bars=(2, 3), mel=THEME_F, gain=0.22, art=0.7, p=0.2)
for at, kind in ((C["pam"], "pam"), (C["photoHer"], "photo"), (C["receipt"], "receipt"), (C["sternLetter"], "stern"),
                 (C["father"], "father"), (C["tickets"], "tickets"), (C["bill"], "bill")):
    if kind == "pam":  # un sospiro dolce del clarinetto
        place(clar(57, 0.5, 0.6, att=0.05), at, 0.32, 0.4, 0.2)
        place(clar(55, 0.6, 0.55, att=0.05), at + 0.5, 0.3, 0.4, 0.2)
    elif kind == "photo":  # click della foto: pizzicato secco + ticchettio
        chord_pizz(at, "F", 0.4)
        snare(at, 0.25, "tick")
    elif kind == "receipt":  # corsetta del pizzicato che sale (niente campanelli)
        for i, m in enumerate([53, 57, 60, 65]):
            place(pizz(m, 0.35), at + i * 0.06, 0.32 + 0.04 * i, 0.25, -0.2 + 0.15 * i)
    elif kind == "stern":  # la banca severa: fagotto grave "harrumph"
        place(bsn(38, 0.35, 0.9), at, 0.5, 0.3)
        place(bsn(33, 0.5, 0.9, droop=0.01), at + 0.38, 0.5, 0.3)
        timp(at, 38, 0.3, soft=True)
    elif kind == "father":  # il padre: corno caldo
        place(horn(53, 1.2, 0.6, att=0.12), at, 0.3, 0.45)
        place(horn(48, 1.2, 0.6, att=0.12), at, 0.24, 0.45, -0.2)
    elif kind == "tickets":  # biglietti strappati: due pizzicati e un colpo di spazzola
        place(pizz(60, 0.3), at, 0.35, 0.2, 0.3)
        place(pizz(55, 0.3), at + 0.12, 0.35, 0.2, 0.3)
        snare(at + 0.12, 0.25, "brush")
    else:  # il conto: fagotto che scende
        for i, m in enumerate([48, 45, 41]):
            place(bsn(m, 0.2, 0.8), at + i * 0.18, 0.45, 0.3)
place(clar(50, 0.4, 0.6, gl=-3), C["mi5a"], 0.28, 0.35, 0.25)
place(pizz(57, 0.4), C["eighty"], 0.45, 0.2)
timp(C["eighty"], 38, 0.3, soft=True)

# 6e) "WAIT, IT GETS BETTER" (S.underwear – S.bait): fagotto comico, "ta-da" sulle mutande, chiusa da professore
LEVEL = 1.15 * db(1.5)
w0 = S["underwear"]
wplan = [(w0, "Dm"), (w0 + BAR * 0.5, "A"), (w0 + BAR, "Dm"), (C["underwear"], "F")]
for k, t in enumerate(grid(w0 + 0.15, C["underwear"] - 0.3, BEAT)):
    nm = chord_at(wplan, t)
    place(bsn(CH[nm][0] - (12 if CH[nm][0] > 40 else 0), 0.22, 0.8, scoop=0.03), t, 0.5, 0.2, -0.1)
    for i, m in enumerate(CH[nm][1][:2]):
        place(pizz(m, 0.3, var=i), t + E8, 0.3, 0.15, 0.3)
    if k % 2:
        snare(t, 0.2, "brush")
snare(C["rationed"], 0.25, "rim")
ud = C["underwear"]
place(clar(57, 0.11, 0.9, att=0.006), ud - 0.14, 0.35, 0.35, 0.2)  # "ta-"
place(pizz(57, 0.3), ud - 0.14, 0.4, 0.2, 0.2)
brass([41 + 12, 57, 60], ud, 0.7, 0.25, att=0.01, vel=0.8)  # "-DA!" in Fa maggiore
place(clar(65 - 12, 0.6, 0.9, att=0.01), ud, 0.32, 0.4, 0.2)
chord_pizz(ud, "F", 0.4)
place(bsn(41, 0.5, 0.9), ud, 0.45, 0.3)
timp(ud, 41, 0.25)
snare(ud + 0.008, 0.25, "snare")
for at, m, d in ((C["oxford"], 48, 0.2), (C["oxford"] + 0.22, 46, 0.2), (C["oxford"] + 0.44, 45, 0.2), (C["oxford"] + 0.66, 41, 0.45)):
    place(bsn(m, d, 0.8, droop=0.01 if d > 0.3 else 0), at, 0.45, 0.3)

# 6f) L'ESCA (S.bait – S.fake): furtivo (walking, spazzole, chitarra, clarinetto grave), accenti su Grecia/Sicilia/Sardegna,
#     tema comico dei pesci su "sardines"
LEVEL = db(0.5)
e0 = S["bait"]
e1 = S["fake"]
eplan = [(e0 + j * BAR, ["Dm", "Gm", "Dm", "A", "Bb", "Gm", "A", "Dm", "Dm", "Eb"][j % 10]) for j in range(10)]
qe = grid(e0, e1 - 0.1, BEAT)
walk(qe, eplan, 0.55)
brushes(qe, 0.28)
comp(e0, e1 - 0.1, eplan, 0.2, patts=[[3], [6], [3, 6], [5]])
for at in grid(e0 + 2 * BAR, e1 - 1.0, 2 * BAR):
    griff(at, chord_at(eplan, at), 0.42)
place(horn(45, 1.1, 0.55, cresc=1.2, mute=True), C["bait"] - 0.4, 0.28, 0.4)
for at, m in ((C["topGenerals"], 53), (C["topGenerals"] + 0.35, 57), (C["alexander"], 55)):
    place(horn(m - 12, 0.45, 0.6, att=0.03), at, 0.26, 0.45)
place(clar(52, 0.35, 0.6), C["hinted"], 0.28, 0.4, 0.2)
place(clar(53, 0.6, 0.6), C["hinted"] + 0.36, 0.28, 0.4, 0.2)
stab(C["greece0"], "Gm", 0.75)
chord_pizz(C["sicily2"], "A", 0.35)
place(horn(46, 0.3, 0.6), C["mountbatten"], 0.25, 0.45)  # Lord Mountbatten: due note pompose
place(horn(53, 0.5, 0.65), C["mountbatten"] + 0.32, 0.25, 0.45)
sd = C["sardines"]  # le sardine: guizzi del clarinetto
for i, (dt, m) in enumerate(((0.0, 53), (0.18, 57), (0.36, 55))):
    place(clar(m, 0.14, 0.8, att=0.006, gl=-2), sd + dt, 0.32, 0.35, 0.25)
place(pizz(62, 0.4), C["wink"], 0.35, 0.3, 0.3)
snare(C["wink"], 0.25, "rim")
stab(C["sardinia0"], "Bb", 0.8)

# 6g) "EVERY DETAIL WAS FAKE… BORING" (S.fake – S.hardest): punta di piedi, accento furbo su "fake", si sgonfia su "boring"
LEVEL = 1.1 * db(2.5)
fk0 = S["fake"]
for k, at in enumerate(grid(fk0 + 0.1, C["boring"] - 0.1, E8)):
    m = [50, None, 53, None, 52, 55, None, 49][k % 8]
    if m is not None:
        place(pizz(m, 0.3), at, 0.38, 0.15, 0.25 if k % 2 else -0.25)
    if k % 4 == 2:
        snare(at, 0.15, "brush")
place(bsn(50, 0.2, 0.8), C["fake"], 0.45, 0.3)
chord_pizz(C["fake"], "Dm", 0.4)
snare(C["fake"], 0.25, "rim")
bo = C["boring"]
place(bsn(45, 1.1, 0.9, droop=0.06), bo, 0.55, 0.35)
place(pizz(38 + 12, 0.5), bo, 0.35, 0.2)

# 6h) "THE HARDEST PART" (S.hardest – S.canister): crescita lenta (archi gravi, corni che si gonfiano, rullo di timpano)
LEVEL = 1.0
hd0, hd1 = S["hardest"], S["canister"]
strings([38], hd0, hd1 - hd0, 0.55, att=2.5, rel=0.05)
strings([45, 50], C["getting"], hd1 - C["getting"], 0.42, att=2.0, rel=0.05, trem=10)
strings([51, 55], C["enemyHands"], hd1 - C["enemyHands"], 0.32, att=1.0, rel=0.05, trem=12)
brass([38, 45, 50], C["deadMonths"], hd1 - C["deadMonths"], 0.28, cresc=1.8, rel=0.05)
troll(C["deadMonths"], hd1 - 0.02, 38, 0.05, 0.9)
for at in grid(hd0 + 0.3, hd1 - 0.3, 0.86):
    heart(at, 0.5)
place(nriser(hd1 - C["enemyHands"]), C["enemyHands"], 0.4, 0.3)

# ================================================================== PARTE 3
# 7) IL CILINDRO (S.canister – S.van): freddo e misterioso (tremolo grave sul ponticello, pizzicati radi, ghiaccio secco),
#     poi una figura furba su "Handle with care / Optical instruments"
LEVEL = 1.05 * db(-1.5)
k0 = S["canister"]
hit(k0 + 0.05, "Dm", 0.55, 1.6, big=False)
strings([38, 45], k0 + 0.3, S["label"] - k0, 0.45, att=1.0, rel=0.4)
strings([52, 57], k0 + 0.6, S["label"] - k0 - 0.3, 0.26, att=1.5, rel=0.4, trem=13, vib=0.0)
for at in grid(k0 + 1.0, S["label"] - 0.3, 0.94):
    place(pizz(57, 0.4, 0.3), at, 0.25, 0.4, 0.3)
place(swell([50, 52, 57], 2.4), C["dryIce"] - 0.4, 0.45, 0.55)  # il freddo che fuma: archi al contrario (niente rumore)
place(swell([45, 52, 57], 1.8), C["pushedAir"] - 0.3, 0.35, 0.55)
LEVEL = 1.05 * db(2.5)
la0 = S["label"]
strings([38], la0, S["van"] - la0, 0.4, att=0.4, rel=0.3)
for k, at in enumerate(grid(la0 + 0.1, C["handle"] - 0.1, E8)):
    m = [50, None, 52, None, 53, None, 52, None][k % 8]
    if m is not None:
        place(pizz(m, 0.3), at, 0.32, 0.15, 0.25)
for i, (dt, m) in enumerate(((0.0, 57), (0.18, 55), (0.36, 53), (0.6, 52))):  # "han-dle with care"
    place(clar(m, 0.13, 0.75, att=0.006), C["handle"] + dt, 0.32, 0.35, 0.2)
    place(pizz(m, 0.3), C["handle"] + dt, 0.3, 0.2, -0.2)
chord_pizz(C["optical"], "A", 0.38)
snare(C["optical"], 0.2, "tick")

# 7b) IL FURGONE NELLA NOTTE (S.van – S.dock): ostinato incalzante (violoncelli spiccato in tresillo 3+3+2, tom, timpano)
LEVEL = db(2)
v0, v1 = S["van"], S["dock"]
vplan = [(v0, "Dm"), (C["miles"], "Bb"), (C["scotland"], "Gm"), (C["van"], "A")]
TRES = (0, 3, 6)
for k, at in enumerate(grid(v0, v1 - 0.05, S16)):
    nm = chord_at(vplan, at)
    r = CH[nm][0]
    r = r if r <= 45 else r - 12
    acc = (k % 8) in TRES
    place(bowed(r + (12 if k % 8 == 6 else 0), 0.13, att=0.008, rel=0.05, vib=0.0), at, 0.5 if acc else 0.3, 0.2, -0.2)
    if acc:
        tom(at, 0.18 if k % 16 else 0.3, 85 if k % 8 else 72, p=0.2)
for at in grid(v0, v1 - 0.05, BAR):
    timp(at, 38, 0.4)
strings([50], v0, v1 - v0, 0.3, att=1.5, rel=0.3, trem=12)
brass([38, 45], C["night0"], v1 - C["night0"], 0.18, att=1.5, rel=0.4)
for at in (C["miles"], C["scotland"]):
    stab(at, chord_at(vplan, at), 0.7, snr=False)
chord_pizz(C["van"], "A", 0.35)

# 7c) IL MOLO E IL SOMMERGIBILE (S.dock – S.sea3d): groove più leggero, colpo nobile su "HMS Seraph", figura furba sul meteo
LEVEL = 1.0
dk0, dk1 = S["dock"], S["sea3d"]
kplan = [(dk0, "Dm"), (dk0 + BAR, "Bb"), (C["seraph"], "F"), (C["crewTold"], "Dm"), (C["crewTold"] + BAR, "A")]
qk = grid(dk0, dk1 - 0.1, BEAT)
walk(qk, kplan, 0.5)
brushes(qk, 0.25)
ostinato(grid(dk0, dk1 - 0.1, E8), kplan, 0.22)
LEVEL = 1.1
se = C["seraph"]
brass([41, 48, 53, 57], se, 1.0, 0.32, att=0.015, vel=0.9)
timp(se, 41, 0.6)
chord_pizz(se, "F", 0.4)
LEVEL = 1.0
we = C["weather"]
for i in range(6):  # il "dispositivo meteo": il clarinetto che oscilla
    place(clar(52 + (i % 2), 0.08, 0.7, att=0.005), we + i * 0.075, 0.3, 0.35, 0.25)
place(clar(57, 0.4, 0.7, gl=-2), we + 0.45, 0.3, 0.35, 0.25)

# 7d) IL MARE (S.sea3d – S.surface): il tema largo e ampio (corni + archi), ostinato pizzicato sotto come onde
LEVEL = db(-1)
sa = S["sea3d"] + 0.1
us = (S["surface"] - sa) / 16
splan = [(sa, "Bb"), (sa + 8 * us, "Gm"), (sa + 12 * us, "A")]
theme(sa, VC, bars=(0, 1), unit=us, gain=0.6, art=1.0, send=0.5)
theme(sa, HN, bars=(0, 1), unit=us, gain=0.32, art=1.0, send=0.5)
for j, (at, nm) in enumerate(splan):
    end = splan[j + 1][0] if j + 1 < len(splan) else S["surface"]
    r, up = CH[nm]
    strings([r if r < 45 else r - 12, (r if r < 45 else r - 12) + 7], at, end - at + 0.3, 0.45, att=0.3, rel=0.4, send=0.5)
ostinato(grid(sa, S["surface"] - 0.1, us), splan, 0.26)
troll(sa, sa + 1.6, 34, 0.1, 0.5)
timp(splan[1][0], 43, 0.4)
timp(splan[2][0], 45, 0.45)

# 7e) EMERSIONE ALL'ALBA (S.surface – S.psalm): sospeso (tremolo grave, battito), accento su "Huelva", ticchettio dalle 4:15
LEVEL = 1.0
su0, su1 = S["surface"], S["psalm"]
strings([38, 45], su0, su1 - su0 + 0.2, 0.42, att=1.2, rel=0.5)
strings([52], su0 + 0.5, su1 - su0 - 0.3, 0.24, att=1.5, rel=0.5, trem=9, vib=0.0)
for at in grid(su0 + 0.4, C["at415"] - 0.2, 0.9):
    heart(at, 0.42)
timp(C["huelva0"], 38, 0.45, soft=True)
place(horn(50, 1.4, 0.5, att=0.1), C["huelva0"], 0.2, 0.45)
for k, at in enumerate(grid(C["at415"], su1 - 0.2, E8)):
    snare(at, 0.12 if k % 2 else 0.17, "tick", p=0.3 if k % 2 else -0.3)
    if k % 4 == 0:
        place(pizz(45, 0.4, 0.25), at, 0.3, 0.3)
place(horn(45, 2.2, 0.5, cresc=1.3), C["onlyOfficers"] - 0.4, 0.22, 0.45)

# 7f) IL SALMO (S.psalm – C.slid): corale grave quasi sussurrato; SILENZIO NETTO di 0.5 s prima di "slid"; poi una gonfiata
#     morbida; la marea (S.slipped – S.fisherman): pedale e onde lente del pizzicato
LEVEL = 0.95
ps = [(S["psalm"], [38, 45, 50, 53]), (S["psalm"] + 1.1, [38, 46, 50, 53]), (C["psalm"], [38, 43, 50, 55, 58]),
      (C["psalm"] + 0.95, [33, 45, 49, 52, 57])]  # Rem, Sib/Re, Solm/Re, La: il silenzio arriva sulla dominante
for j, (at, notes) in enumerate(ps):
    end = ps[j + 1][0] if j + 1 < len(ps) else C["slid"] - 0.5
    strings(notes, at, end - at + 0.35, 0.34, att=0.45, rel=0.35, send=0.6, vib=0.003)
LEVEL = 1.0
sl = C["slid"]
strings([38, 45, 50, 53, 57], sl, C["briefcaseStill"] - sl + 0.5, 0.42, att=1.4, rel=0.6, send=0.6)
place(horn(45, 2.0, 0.45, att=1.0), sl + 0.2, 0.2, 0.5)
strings([41, 48, 53, 57], C["briefcaseStill"], S["slipped"] - C["briefcaseStill"] + 0.5, 0.38, att=0.6, rel=0.5, send=0.6)
sw0, sw1 = S["slipped"], S["fisherman"]
strings([38], sw0, sw1 - sw0 + 0.2, 0.42, att=0.6, rel=0.6)
strings([45, 50, 53], C["nowTide"], sw1 - C["nowTide"] + 0.2, 0.3, att=1.0, rel=0.6, send=0.6)
for k, at in enumerate(grid(sw0 + 0.2, sw1 - 0.3, 3 * E8 * 1.2)):
    place(pizz([50, 45, 53, 45][k % 4], 0.6, 0.25), at, 0.28, 0.4, -0.3 + 0.2 * (k % 4))

# 7g) IL PESCATORE (S.fisherman – S.deadOfficer): colore del mattino (chitarra pizzicata in Fa), curiosità del clarinetto;
#     colpo su "A dead British officer"
LEVEL = db(1.5)
fi0, fi1 = S["fisherman"], C["deadOfficer"]
fiplan = [(fi0, "F"), (fi0 + BAR * 0.5, "C/E"), (fi0 + BAR, "Dm"), (fi0 + BAR * 1.5, "C")]
for k, at in enumerate(grid(fi0 + 0.1, fi1 - 0.15, E8)):
    nm = chord_at(fiplan, at)
    r, up = CH[nm]
    seq = [r if r >= 40 else r + 12] + up
    place(guit(seq[[0, 2, 1, 3, 2, 1, 3, 2][k % 8] % len(seq)], 1.0, 0.45, var=k), at, 0.35, 0.35, 0.25 if k % 2 else -0.25)
place(clar(52, 0.3, 0.6), C["spotted"], 0.3, 0.4, 0.2)
place(clar(56, 0.6, 0.6, gl=-1), C["spotted"] + 0.32, 0.3, 0.4, 0.2)
place(pizz(57, 0.5), C["floating"], 0.3, 0.35)
strings([41], fi0, fi1 - fi0, 0.3, att=1.0, rel=0.2)
LEVEL = 1.05 * db(-1)
hit(C["deadOfficer"], "Dm", 0.75, 1.5, big=False)

# 7h) L'AUTOPSIA E IL PRANZO (S.autopsy – S.verdict): punta di piedi comica (pizzicato, fagotto, spazzole), il corno
#     "diplomatico", la gag del pranzo
LEVEL = 1.05 * db(4.5)
au0, au1 = S["autopsy"], S["verdict"]
TIP = [50, None, 53, 52, None, 50, 45, None, 46, None, 50, 49, None, 46, 45, None]
for k, at in enumerate(grid(au0 + 0.15, au1 - 0.2, E8)):
    if C["exam"] + 1.0 < at < C["lunch"] or C["lunch"] - 0.05 < at < C["lunch"] + 0.7:  # l'esame "tagliato corto"
        continue
    m = TIP[k % 16]
    if m is not None:
        place(pizz(m, 0.3), at, 0.4, 0.15, 0.25 if k % 2 else -0.25)
    if k % 4 == 0:
        place(bsn(38 if k % 8 == 0 else 45, 0.18, 0.7), at, 0.4, 0.2, -0.1)
    if k % 4 == 2:
        snare(at, 0.16, "brush")
chord_pizz(C["autopsy"], "Dm", 0.35)
place(horn(50, 0.3, 0.6, att=0.02), C["diplomat"], 0.24, 0.45)
place(horn(55, 0.6, 0.6, att=0.02), C["diplomat"] + 0.32, 0.24, 0.45)
place(bsn(45, 0.45, 0.8, droop=0.02), C["exam"] + 0.6, 0.4, 0.3)  # "cut short"
lu = C["lunch"]
place(bsn(41, 0.22, 0.9, scoop=0.1), lu - 0.25, 0.5, 0.3)  # la gag del pranzo: "bwaa-DUM"
place(bsn(38, 0.5, 0.9, scoop=0.05), lu, 0.55, 0.3)
chord_pizz(lu, "F", 0.4)
snare(lu, 0.3, "rim")
place(pizz(38 + 12, 0.6), C["threeMonths"], 0.4, 0.3)

# 7i) IL VERDETTO (S.verdict – S.funeral): colpo grave su "drowned at sea"
LEVEL = 1.0
hit(C["drownedSea"], "Dm", 0.7, 1.4, big=False)

# 7j) IL FUNERALE (S.funeral – S.twist): marcia lenta e solenne (rullante coperto, corni gravi, timpano)
LEVEL = db(2)
fu0, fu1 = S["funeral"], S["twist"] - 0.05
fuplan = [(fu0, "Dm"), (C["buried"], "Gm"), (C["honors"], "Dm/A"), (C["honors"] + 0.95, "A"), (C["neverExisted"], "Bb"),
          (C["neverExisted"] + 0.95, "Gm"), (C["funeral"], "A"), (C["funeral"] + 0.6, "Dm")]
for j, (at, nm) in enumerate(fuplan):
    end = fuplan[j + 1][0] if j + 1 < len(fuplan) else fu1
    r, up = CH[nm]
    lo = r if r < 45 else r - 12
    brass([lo + 12] + up[:2], at, end - at + 0.15, 0.2, att=0.12, vel=0.6, rel=0.25)
    strings([lo], at, end - at + 0.3, 0.38, att=0.2, rel=0.3)
for k, at in enumerate(grid(fu0, fu1 - 0.2, 2 * E8)):  # marcia: colpo, colpo, ta-dam
    b = k % 4
    snare(at, 0.28 if b == 0 else 0.18, "muffled", p=0.1)
    if b == 3:
        snare(at + 0.75 * BEAT, 0.13, "muffled", p=0.1)
    if b == 0:
        timp(at, 38, 0.3, soft=True)

# ================================================================== PARTE 4
# 8) "BUT HERE'S THE TWIST" (S.twist – S.wait): stinger diminuito, poi pulsazione sospesa; accenti su "did not" e "Navy"
LEVEL = 1.1
tw = C["twist"]
brass([38, 50, 53, 56, 59], tw, 1.0, 0.32, att=0.008, vel=1.0, rel=0.7)
chord_pizz(tw, "Ddim", 0.5)
timp(tw, 38, 0.55)
tom(tw + 0.012, 0.35, 66)
snare(tw + 0.006, 0.25, "snare")
LEVEL = db(2)
strings([38], tw + 0.4, S["wait"] - tw, 0.4, att=0.8, rel=0.3)
for k, at in enumerate(grid(tw + 0.6, S["wait"] - 0.1, BEAT)):
    place(pizz(38 + 12, 0.5, 0.25), at, 0.3, 0.3)
for at in (C["didNot"], C["didNot"] + 0.22):
    chord_pizz(at, "Dm", 0.35)
    snare(at, 0.18, "rim")
place(horn(45, 0.8, 0.6, att=0.05), C["spanishNavy"], 0.24, 0.45)
stab(C["navy"], "Bb", 0.7)

# 8b) L'ATTESA (S.wait – S.push): ostinato che ticchetta (legno in crome, pizzicato sulle semiminime, pedale)
LEVEL = db(2.5)
wa0, wa1 = S["wait"], S["push"]
for k, at in enumerate(grid(wa0, wa1 - 0.1, E8)):
    snare(at, 0.16 if k % 2 == 0 else 0.11, "tick", p=0.3 if k % 2 else -0.3)
    if k % 2 == 0:
        place(pizz([57, 50][(k // 2) % 2], 0.4, 0.3), at, 0.3, 0.25, 0.2)
strings([38, 45], wa0, wa1 - wa0 + 0.2, 0.36, att=0.6, rel=0.3)
place(horn(53, 1.6, 0.5, att=0.5), C["hope"], 0.2, 0.5)

# 8c) LA SPINTA (S.push – S.darkroom): groove di spionaggio; accenti su "push", "recovered", "panicking", "chance"
LEVEL = 1.0
pu0, pu1 = S["push"], S["darkroom"]
puplan = [(pu0 + j * BAR, LOOP[j % 8]) for j in range(9)]
qpu = grid(pu0, pu1 - 0.1, BEAT)
walk(qpu, puplan, 0.6)
brushes(qpu, 0.36)
comp(pu0, pu1 - 0.1, puplan, 0.24)
for at in grid(pu0 + BAR, pu1 - BAR, 2 * BAR):
    griff(at + 4 * E8, chord_at(puplan, at + 4 * E8), 0.4)
theme(S["pressure"] + 0.05, CL, bars=(0, 1), gain=0.3, p=0.2)
theme(S["pressure"] + 0.05, MH, bars=(0, 1), gain=0.22, p=-0.2)
place(bsn(45, 0.15, 0.8), C["push"] - 0.15, 0.4, 0.3)
place(bsn(50, 0.3, 0.9, scoop=0.05), C["push"], 0.45, 0.3)
stab(C["recovered"], chord_at(puplan, C["recovered"]), 0.8)
pk_ = C["panicking"]  # il panico: un vortice del clarinetto e del pizzicato
for i, m in enumerate([50, 52, 53, 55, 53, 52, 50, 49, 50, 52, 53, 55]):
    place(clar(m, 0.06, 0.8, att=0.004), pk_ + i * 0.06, 0.3, 0.35, 0.25)
    place(pizz(m, 0.25), pk_ + i * 0.06, 0.2, 0.2, -0.25)
stab(C["chance"], chord_at(puplan, C["chance"]), 0.7)

# 8d) LA CAMERA OSCURA (S.darkroom – S.berlin): pizzicato teso e irregolare, accenti su "pulled out", "photographed"
#     (il lampo), "slipped back"
LEVEL = 1.05 * db(2)
dr0, dr1 = S["darkroom"], S["berlin"]
strings([38], dr0, dr1 - dr0 + 0.3, 0.4, att=0.5, rel=0.4)
strings([51], dr0 + 0.5, dr1 - dr0, 0.22, att=1.0, rel=0.4, trem=11, vib=0.0)
DRK = [50, None, None, 51, None, 45, None, None, 50, None, 51, None, None, 56, None, 45]
for k, at in enumerate(grid(dr0 + 0.1, dr1 - 0.1, E8)):
    m = DRK[k % 16]
    if m is not None:
        place(pizz(m, 0.35), at, 0.38, 0.2, 0.3 if k % 2 else -0.3)
chord_pizz(C["pulledOut"], "Dm", 0.45)
timp(C["pulledOut"], 38, 0.35, soft=True)
ph_ = C["photographed"]
place(_drum("flash", 0), ph_, 0.5, 0.35, 0.2)
brass([50, 53, 56], ph_, 0.25, 0.3, att=0.005, vel=1.0, mute=True)
chord_pizz(ph_, "Ddim", 0.45)
snare(ph_ + 0.008, 0.22, "snare")
chord_pizz(C["soaked"], "Gm", 0.3)
for i, m in enumerate([53, 51, 50]):
    place(pizz(m, 0.35), C["slippedBack"] + i * 0.12, 0.42, 0.2, 0.3)
snare(C["slippedBack"] + 0.24, 0.25, "rim")

# 8e) BERLINO (S.berlin – S.trap): cupo, accordo grave su "May 8th"
LEVEL = 1.0
be0 = S["berlin"]
brass([38, 45, 50, 53], C["may8"], S["trap"] - C["may8"] + 0.1, 0.22, att=0.15, vel=0.7, rel=0.4)
strings([38, 45], be0, S["trap"] - be0 + 0.2, 0.42, att=0.3, rel=0.3)
timp(C["may8"], 38, 0.5)

# 8f) LA TRAPPOLA (S.trap – C.goneW): crescendo di suspense (ostinato che accelera, tremolo che sale per semitoni, rullo),
#     SILENZIO NETTO, colpo grande su "gone"
LEVEL = 1.0
tp0, tpz = S["trap"], C["goneW"] - 0.5
tplan = [(tp0, "Dm"), (C["insideOne"], "Bb"), (C["eyelash0"], "Gm"), (C["whenCame"], "Eb"), (C["may11"], "A")]
qt = grid(tp0, tpz, E8, accel=0.45)
ostinato(qt, tplan, 0.36, vel=lambda fr: 0.6 + 0.8 * fr)
walk(qt[::2], tplan, 0.5)
semis = [50, 51, 52, 53, 54, 55, 56]  # tremolo che sale per semitoni (con l'ottava sotto)
seg = (tpz - tp0) / len(semis)
for i, m in enumerate(semis):
    strings([m - 12, m], tp0 + i * seg, seg + 0.12 if i < len(semis) - 1 else seg, 0.2 + 0.025 * i, att=0.1, rel=0.12,
            trem=11 + i)
strings([38], tp0, tpz - tp0, 0.5, att=1.0, rel=0.02)
stab(C["trap"], "Dm", 0.6, snr=False)
place(pizz(62, 0.6, 0.3), C["eyelash0"], 0.35, 0.4, 0.3)  # il ciglio: una nota sola
snare(C["eyelash0"], 0.15, "rim")
brass([38, 45, 50], C["whenCame"], tpz - C["whenCame"], 0.3, cresc=2.0, rel=0.02)
troll(C["whenCame"] - 0.5, tpz, 38, 0.05, 1.0)
for at in grid(tp0 + 0.2, tpz - 0.2, 0.78):
    heart(at, 0.5)
place(nriser(tpz - C["whenCame"]), C["whenCame"], 0.45, 0.3)
LEVEL = 1.15 * db(-1.5)
go = C["goneW"]
hit(go, "Dm", 1.0, 2.0)
strings([51], go, 2.0, 0.5, att=0.006, rel=1.6)  # il Mib che graffia
LEVEL = 1.0
strings([38], go + 1.2, S["serious"] - go - 1.0, 0.4, att=0.8, rel=0.4)

# 8g) IN GERMANIA (S.serious – S.chain): ottoni gravi e minacciosi; la "pocket litter" torna in minore sugli oggetti
LEVEL = db(4)
sr0, sr1 = S["serious"], S["chain"]
srplan = [(sr0, "Dm"), (C["seriously"], "Bb"), (S["ordinary"], "Gm"), (C["lovesick"], "Dm"), (C["bankDebt"], "Eb"),
          (C["ordinary"], "A")]
for j, (at, nm) in enumerate(srplan):
    end = srplan[j + 1][0] if j + 1 < len(srplan) else sr1
    r, up = CH[nm]
    lo = r if r < 45 else r - 12
    brass([lo, lo + 7, lo + 12], at, end - at + 0.2, 0.2, att=0.4, vel=0.6, rel=0.3)
    strings([lo], at, end - at + 0.3, 0.4, att=0.4, rel=0.3)
theme(S["ordinary"] + 0.1, PZ, bars=(0, 1), gain=0.3, art=1.0)
for at, nm in ((C["generalsLetter"], "Gm"), (C["lovesick"], "Dm"), (C["bankDebt"], "Eb")):
    chord_pizz(at, nm, 0.38)
    timp(at, 38, 0.25, soft=True)
place(bsn(45, 0.35, 0.7), C["toBeFake"], 0.38, 0.3)
place(bsn(38, 0.6, 0.7, droop=0.01), C["toBeFake"] + 0.36, 0.38, 0.3)

# 8h) SU PER LA CATENA (S.chain – S.hitlerMap): gradini che salgono e accelerano fino a "Hitler"
LEVEL = 1.05 * db(-1)
steps = [C["storyMade"], C["chain"], C["allTheWay"], C["allTheWay"] + 0.3, C["allTheWay"] + 0.55, C["allTheWay"] + 0.75]
for i, (at, m) in enumerate(zip(steps, [38, 40, 41, 43, 44, 45])):
    place(horn(m + 12, 0.35, 0.7, att=0.015), at, 0.3, 0.4)
    place(ubass(m, 0.4), at, 0.5, 0.2)
    place(pizz(m + 12, 0.4), at, 0.4, 0.25)
    tom(at, 0.2 + 0.05 * i, 80)
LEVEL = 1.1
ht = C["hitlerTop"]
brass([38, 44, 50, 53], ht, 1.2, 0.34, att=0.01, vel=1.0, rel=0.8)
strings([38, 44, 50], ht, 1.4, 0.6, att=0.006, rel=1.0)
timp(ht, 38, 0.8)
tom(ht, 0.45, 64)

# 8i) LA MAPPA DI HITLER (S.hitlerMap – S.panzer): marcia cupa (rullante, corni gravi, timpano), accenti su Sardegna e Grecia
LEVEL = 1.0
hm0, hm1 = S["hitlerMap"], S["panzer"]
hmplan = [(hm0, "Dm"), (C["concluded"], "Gm"), (C["strike"], "Bb"), (C["sardinia2"], "A"), (C["greece2"], "Dm")]
qh = grid(hm0 + 0.6, hm1 - 0.05, BEAT)
for k, at in enumerate(qh):
    b = k % 4
    snare(at, 0.3 if b == 0 else 0.2, "snare", p=0.1)
    if b in (1, 3):
        snare(at + 0.75 * BEAT, 0.12, "snare", p=0.1)
    rr = CH[chord_at(hmplan, at)][0]
    place(ubass(rr if rr < 45 else rr - 12, 0.5), at, 0.5, 0.2)
    if b == 0:
        timp(at, 38, 0.35)
for j, (at, nm) in enumerate(hmplan):
    end = hmplan[j + 1][0] if j + 1 < len(hmplan) else hm1
    r, up = CH[nm]
    lo = r if r < 45 else r - 12
    brass([lo + 12] + up[:2], at, end - at + 0.1, 0.2, att=0.08, vel=0.7, rel=0.2)
for at in (C["sardinia2"], C["greece2"]):
    stab(at, chord_at(hmplan, at), 0.7, snr=False)

# 8j) PANZER (S.panzer – S.churchill2): ostinato militare del rullante che accelera, ottoni gravi, picco su "doubled"
LEVEL = 1.0
pz0, pz1 = C["moved"], C["doubled"]
pzplan = [(pz0, "Dm"), (C["panzer"], "Dm"), (C["france"], "Bb"), (C["toGreece"], "Gm"), (C["endJune"], "A"),
          (C["troopsSard"], "Bb"), (C["troopsSard"] + 0.55, "A")]
qz = grid(pz0, pz1 - 0.02, S16, accel=0.3)
RUD = [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1]
for k, at in enumerate(qz):
    fr = k / max(len(qz) - 1, 1)
    if RUD[k % 16]:
        snare(at, (0.09 + 0.08 * fr) * (1.6 if k % 4 == 0 else 1.0), "snare", p=0.1)
    if k % 4 == 0:
        nm = chord_at(pzplan, at)
        r = CH[nm][0]
        lo = r if r < 45 else r - 12
        place(bowed(lo + (0 if k % 8 == 0 else 12), 0.2, att=0.006, rel=0.06, vib=0.0), at, 0.5, 0.2)
        place(ubass(lo, 0.3), at, 0.45, 0.2)
    if k % 8 == 0:
        tom(at, 0.3 + 0.2 * fr, 75)
for j, (at, nm) in enumerate(pzplan):
    end = pzplan[j + 1][0] if j + 1 < len(pzplan) else pz1
    r, up = CH[nm]
    lo = r if r < 45 else r - 12
    brass([lo, lo + 12], at, end - at + 0.05, 0.18 + 0.02 * j, att=0.1, vel=0.7, rel=0.08)
stab(C["panzer"], "Dm", 0.9)
timp(C["panzer"], 38, 0.7)
stab(C["toGreece"], "Gm", 0.75)
troll(C["troopsSard"], pz1, 38, 0.05, 0.9)
LEVEL = 1.1
hit(pz1, "Dm", 0.95, 1.4)

# 8k) LA FANFARA (S.churchill2 – S.question): richiamo dei corni, fanfara breve e trionfale fino a "sinker", "gulp" su "bait"
LEVEL = 1.0
ch0 = S["churchill2"]
place(horn(45, 1.5, 0.5, att=0.4), C["inLondon"], 0.22, 0.5)
place(horn(50, 1.4, 0.55, att=0.3), C["churchill2"], 0.22, 0.5)
strings([38, 45], ch0, C["swallowed"] - ch0 + 0.2, 0.36, att=0.6, rel=0.2)
troll(C["churchill2"] + 0.4, C["swallowed"], 41, 0.05, 0.5)
LEVEL = 1.05 * db(-1.5)
fan = [(C["swallowed"], "F", 0.75), (C["rod"], "Bb", 0.55), (C["line"], "C", 0.5), (C["sinker"], "D", 1.4)]
for j, (at, nm, d) in enumerate(fan):
    r, up = CH[nm]
    lo = r if r < 45 else r - 12
    g = 0.85 + 0.1 * j
    brass(sorted({lo + 12, *up}), at, d, 0.3 * g, att=0.01, vel=0.9 + 0.03 * j)
    strings(sorted({lo, lo + 12, *up[:2]}), at, d + 0.3, 0.55 * g, att=0.01, rel=0.4)
    place(ubass(lo, 0.6), at, 0.6, 0.2)
    timp(at, lo if lo >= 36 else lo + 12, 0.45 * g)
    snare(at + 0.006, 0.24 * g, "snare")
for i in range(5):  # rullante tra "line and" e "sinker"
    snare(C["line"] + 0.15 + i * (C["sinker"] - C["line"] - 0.15) / 5, 0.15 + 0.04 * i, "snare")
tom(C["sinker"] + 0.012, 0.42, 68)
LEVEL = 1.15
ba = C["bait2"]  # "gulp": il fagotto che scende e risale, un pizzicato che fa "plop"
place(bsn(45, 0.16, 0.9), ba - 0.2, 0.45, 0.3)
place(bsn(38, 0.35, 0.9, scoop=0.15), ba, 0.55, 0.3)
place(pizz(38 + 12, 0.4, 0.2), ba + 0.02, 0.5, 0.2)
snare(ba, 0.25, "rim")

# 8l) LA DOMANDA (S.question – C.july9): suspense con il battito che accelera, tremolo grave sulla dominante, SILENZIO NETTO
LEVEL = 1.0
qu0, quz = S["question"], C["july9"] - 0.6
strings([33, 45], qu0, quz - qu0, 0.5, att=1.0, rel=0.02)
strings([49, 52], C["last"], quz - C["last"], 0.3, att=1.0, rel=0.02, trem=12)
hb, gap = qu0 + 0.2, 0.9
while hb < quz - 0.25:
    heart(hb, 0.55 + 0.15 * (hb - qu0) / (quz - qu0))
    timp(hb, 33, 0.15 + 0.2 * (hb - qu0) / (quz - qu0), soft=True)
    hb += gap
    gap = max(0.42, gap * 0.92)
ostinato(grid(C["realInvasion"], quz, E8, accel=0.4), [(qu0, "A")], 0.3, vel=lambda fr: 0.6 + 0.6 * fr)
brass([33 + 12, 49, 52], C["began"] - 0.8, quz - C["began"] + 0.8, 0.28, cresc=2.2, rel=0.02)
place(nriser(quz - C["realInvasion"]), C["realInvasion"], 0.45, 0.3)

# ================================================================== PARTE 5
# 9) L'INVASIONE (C.july9 – S.worry): climax a piena orchestra (il tema a ottoni, archi e clarinetto, ostinato, timpani,
#    rullante); respiro sotto la battaglia; risoluzione in Re maggiore su "fallen"
LEVEL = 1.1 * db(-2.5)
j9 = C["july9"]
hit(j9, "Dm", 1.0, 1.8)
ti = j9 + 0.05
theme(ti, HN, gain=0.42, art=0.95, send=0.45)
theme(ti, VC, gain=0.55, art=0.95, send=0.45)
theme(ti, CL, bars=(0, 1), gain=0.3, p=0.2)
iplan = theme_plan(ti)
qi = grid(ti, ti + 4 * BAR, E8)
ostinato(qi, iplan, 0.32)
walk(qi[::2], iplan, 0.6)
brushes(qi[::2], 0.32, sticks=True, ghosts=0.5)
for at in grid(ti, ti + 4 * BAR, BAR):
    timp(at, 38, 0.6)
    tom(at + 2 * BEAT, 0.3, 80)
LEVEL = 1.0
f2 = ti + 4 * BAR  # sotto "but many German troops… wrong places" e verso "fallen": ostinato che accelera
fplan2 = [(f2, "Dm"), (C["wrongPlaces"], "Bb"), (C["aug17"], "Gm"), (C["fallen"], "A")]
qf2 = grid(f2, C["fallenW"] - 0.02, E8, accel=0.35)
ostinato(qf2, fplan2, 0.34, vel=lambda fr: 0.6 + 0.7 * fr)
walk(qf2[::2], fplan2, 0.6)
brushes(qf2[::2], 0.3, sticks=True, ghosts=0.4)
strings([38], f2, C["fallenW"] - f2, 0.45, att=1.0, rel=0.02)
brass([45, 49, 52], C["aug17"], C["fallenW"] - C["aug17"], 0.3, cresc=1.8, rel=0.02)
troll(C["aug17"], C["fallenW"], 33, 0.05, 0.9)
LEVEL = 1.1 * db(-2)
fw = C["fallenW"]
hit(fw, "D", 1.0, 1.8)
place(clar(54, 1.2, 0.7, att=0.03), fw, 0.3, 0.45, 0.2)

# 9b) HITLER IN ANSIA, ROMMEL IN ATTESA (S.worry – S.kursk): variazione ironica (il tema al fagotto, staccato), trillo
#     "preoccupato" del clarinetto, fanfaretta pomposa su "Rommel" che si sgonfia su "never coming"
LEVEL = 1.05 * db(2.5)
wo0, wo1 = S["worry"] + 0.1, S["kursk"]
woplan = theme_plan(wo0 + BAR) + [(wo0, "Dm"), (wo0 + 5 * BAR, "Dm")]
woplan.sort()
qw = grid(wo0, C["neverComing"] - 0.1, BEAT)
for k, t in enumerate(qw):
    nm = chord_at(woplan, t)
    r = CH[nm][0]
    rb = r if r >= 41 else r + 12
    place(pizz(rb if k % 2 == 0 else rb - 5, 0.4), t, 0.42, 0.15, -0.2)
    for i, m in enumerate(CH[nm][1][:2]):
        place(pizz(m, 0.28, var=i), t + E8, 0.22, 0.15, 0.3)
brushes(qw, 0.24, ghosts=0.3)
theme(wo0 + BAR, lambda m, d: bsn(m - 12, d, 0.85), bars=(0, 1), gain=0.5, art=0.55)
kp = C["kept"]
for i in range(8):
    place(clar(52 + (i % 2), 0.07, 0.75, att=0.004), kp + i * 0.07, 0.3, 0.35, 0.25)
ro = C["rommel"]  # "Rommel": fanfaretta pomposa
for at, d in ((ro - 0.3, 0.12), (ro - 0.15, 0.12), (ro, 0.7)):
    brass([45, 50, 54], at, d, 0.26, att=0.008, vel=0.85)
timp(ro, 38, 0.5)
snare(ro, 0.3, "snare")
nc = C["neverComing"]  # si sgonfia: wah-wah-waaah
for j, (dt, m, d) in enumerate(((0.0, 50, 0.25), (0.28, 49, 0.25), (0.56, 48, 0.25), (0.84, 47, 0.9))):
    last = j == 3
    place(horn(m, d, 0.6, att=0.02, mute=True, wobble=0.012 if last else 0, droop=0.03 if last else 0), nc + dt, 0.3, 0.4)
    place(bsn(m - 12, d, 0.7, wobble=0.012 if last else 0, droop=0.03 if last else 0), nc + dt, 0.35, 0.3)

# 9c) KURSK (S.kursk – C.calling): pesante e grave, poi STOP secco su "calling off"; un pedale pianissimo riporta al cimitero
LEVEL = 1.05
ku0, ku1 = S["kursk"], C["calling"]
for k, at in enumerate(grid(ku0, ku1, BEAT)):
    m = [38, 38, 41, 40][k % 4]
    place(bowed(m, 0.5, att=0.01, rel=0.1, vib=0.0), at, 0.6, 0.25)
    place(ubass(m, 0.55), at, 0.6, 0.2)
    timp(at, 38, 0.45 if k % 2 == 0 else 0.3)
    tom(at, 0.25, 70)
brass([38, 45, 50], ku0, ku1 - ku0 + 0.1, 0.3, att=0.3, vel=0.9, rel=0.05)
strings([26 + 12, 45], ku0, ku1 - ku0 + 0.1, 0.5, att=0.2, rel=0.05)
LEVEL = 1.0
k2 = C["calling"] + 0.55
strings([38], k2, S["cemetery"] - k2 + 0.6, 0.38, att=1.6, rel=0.6)
timp(C["kursk"], 38, 0.3, soft=True)

# 9d) IL CIMITERO (S.cemetery – S.book): il tema tenero e lento, violoncello solo su archi pianissimo
LEVEL = db(-2)
ce0 = S["cemetery"] + 0.15
uc = (S["book"] - 0.3 - ce0) / 16
cplan2 = theme_plan(ce0, unit=uc, bars=(0, 1))
for j, (at, nm) in enumerate(cplan2):
    end = cplan2[j + 1][0] if j + 1 < len(cplan2) else S["book"]
    r, up = CH[nm]
    strings([r if r < 45 else r - 12] + up[:2], at, end - at + 0.4, 0.3, att=0.6, rel=0.5, send=0.6)
theme(ce0, lambda m, d: bowed(m, d, att=0.15, rel=0.3, vib=0.0045), bars=(0, 1), unit=uc, gain=0.65, art=1.0, send=0.5)

# 9e) IL LIBRO (S.book – S.hidden): il tema in Fa maggiore, caldo e nostalgico (clarinetto, pizzicato, archi, spazzole);
#     torna il minore su "never revealed"
LEVEL = db(-2.5)
bk0 = S["book"] + 0.1
bkplan = theme_plan(bk0, bars=(0, 1, 2), harm=THEME_FH) + [(bk0 + 3 * BAR, "A7"), (bk0 + 3.5 * BAR, "Dm")]
theme(bk0, CL, bars=(0, 1, 2), mel=THEME_F, gain=0.4, p=0.15)  # bestseller, film: caldo, in maggiore
theme(bk0 + 3 * BAR, CL, bars=(3,), gain=0.36, p=0.15)  # "never revealed": la chiusa torna in minore
qb = grid(bk0, S["hidden"] - 0.05, BEAT)
walk(qb, bkplan, 0.45)
brushes(qb, 0.2, ghosts=0.25)
for j, (at, nm) in enumerate(bkplan):
    end = bkplan[j + 1][0] if j + 1 < len(bkplan) else S["hidden"]
    r, up = CH[nm]
    strings(up, at, end - at + 0.3, 0.26, att=0.4, rel=0.4, send=0.55)
chord_pizz(C["manWho"], chord_at(bkplan, C["manWho"]), 0.35)
timp(C["manWho"], 41, 0.3, soft=True)

# 9f) IL NOME NASCOSTO (S.hidden – S.historian): quasi fermo
LEVEL = 1.0
hi0 = S["hidden"]
strings([38, 45, 50, 53], hi0, S["historian"] - hi0 + 0.4, 0.3, att=0.8, rel=0.5, send=0.6)
place(pizz(50, 0.8, 0.25), C["fiftyYears2"], 0.3, 0.45)

# 9g) LO STORICO E LA LAPIDE (S.historian – S.inscription): emozione che sale (progressione degli archi, pizzicato,
#     rullo morbido)
LEVEL = 1.0
hs = [(S["historian"], "Bb"), (C["amateur"], "C"), (C["uncovered"], "Dm"), (C["uncovered"] + 0.9, "F/A"),
      (C["yearLater"], "Bb"), (C["newLine"], "C"), (C["gravestone"], "Asus"), (C["gravestone"] + 0.9, "A")]
for j, (at, nm) in enumerate(hs):
    end = hs[j + 1][0] if j + 1 < len(hs) else S["inscription"]
    r, up = CH[nm]
    strings([r if r < 45 else r - 12] + up, at, end - at + 0.3, 0.3 + 0.025 * j, att=0.3, rel=0.35, send=0.55)
ostinato(grid(S["historian"] + 0.1, S["inscription"] - 0.1, E8), hs, 0.22, vel=lambda fr: 0.6 + 0.6 * fr)
troll(C["gravestone"], S["inscription"] - 0.05, 38, 0.03, 0.4)
place(clar(57, 0.9, 0.6, att=0.1), C["uncovered"], 0.3, 0.45, 0.2)

# 9h) L'ISCRIZIONE (S.inscription – S.homeless): accordo struggente (Si bemolle, archi e corni pianissimo), poi Solm7 → La
LEVEL = db(-2)
ins = C["inscription"]
strings([34 + 12, 50, 53, 57, 58], ins, 1.9, 0.48, att=0.15, rel=0.6, send=0.6)
brass([46, 53, 58], ins, 1.8, 0.16, att=0.2, vel=0.5, rel=0.6)
timp(ins, 46, 0.25, soft=True)
strings([43, 50, 53, 58], ins + 1.6, S["homeless"] - ins - 1.6 + 0.4, 0.4, att=0.4, rel=0.4, send=0.6)
strings([45, 49, 52, 57], S["homeless"] - 0.9, 1.1, 0.38, att=0.3, rel=0.3, send=0.6)

# 9i) "HELPED CHANGE THE COURSE OF THE WAR" (S.homeless – S.flemingEnd): gonfiata che culmina su "helped" (Fa maggiore)
LEVEL = db(-1)
hm_ = S["homeless"]
strings([38, 45, 50, 53], hm_, C["unnoticed"] - hm_ + 0.3, 0.36, att=0.4, rel=0.3, send=0.6)
strings([46, 50, 53, 58], C["unnoticed"], C["helped"] - C["unnoticed"], 0.4, att=0.8, rel=0.05, send=0.6)
brass([46, 53, 58], C["unnoticed"] + 0.3, C["helped"] - C["unnoticed"] - 0.3, 0.24, cresc=1.6, rel=0.03)
troll(C["unnoticed"] + 0.3, C["helped"], 41, 0.03, 0.6)
LEVEL = 1.05 * db(-1.5)
he = C["helped"]
strings([41, 48, 53, 57, 60], he, S["flemingEnd"] - he + 0.2, 0.55, att=0.05, rel=1.0, send=0.6)
brass([41, 48, 53, 57], he, 1.8, 0.28, att=0.04, vel=0.85, rel=1.0)
timp(he, 41, 0.55)
place(ubass(41, 1.2), he, 0.6, 0.2)
place(clar(60, 1.6, 0.7, att=0.05), he, 0.3, 0.5, 0.2)

# 9j) FLEMING (S.flemingEnd – S.shot): ripresa furba del groove (walking, spazzole, chitarra), svolazzo su "James Bond"
LEVEL = 1.0
fl0 = S["flemingEnd"] + 0.1
flplan = [(fl0 + j * BAR, ["Dm", "Gm", "Dm9", "A"][j % 4]) for j in range(4)]
qfl = grid(fl0, C["jamesBond2"] - 0.6, BEAT)
walk(qfl, flplan, 0.55)
brushes(qfl, 0.3)
for at in grid(fl0, C["jamesBond2"] - 1.2, BAR):
    griff(at, chord_at(flplan, at), 0.45)
theme(fl0 + BAR, CL, bars=(0,), gain=0.32, p=0.2)
LEVEL = 1.15
flourish(C["jamesBond2"], 1.0)

# 9k) IL CRESCENDO FINALE (S.shot – C.history0): il tema largo a piena orchestra (battute 1, 3, 4), ostinato che
#     accelera sotto, rullo che cresce; respiro di 0.3 s e ultimo colpo su "better than anyone in history"
LEVEL = 1.0
fs0 = C["turnsOut"]
uf = (C["history0"] - fs0) / 20  # la nota finale (Re) cade sul colpo
fbars = (0, 2, 3)
fplan3 = theme_plan(fs0, unit=uf, bars=fbars)
FIN = [n for n in THEME if n[0] not in (27, 28)]  # Sol Mi Do# — respiro — (il Re è il colpo finale)
theme(fs0, HN, bars=fbars, unit=uf, gain=0.4, art=0.85, send=0.45, mel=FIN)
theme(fs0, VC, bars=fbars, unit=uf, gain=0.55, art=0.85, send=0.45, mel=FIN)
theme(fs0, CL, bars=fbars, unit=uf, gain=0.3, p=0.2, mel=FIN)
qfs = grid(fs0, C["history0"] - 0.3, uf, accel=0.4)
ostinato(qfs, fplan3, 0.32, vel=lambda fr: 0.6 + 0.8 * fr)
walk(qfs[::2], fplan3, 0.6)
brushes(qfs[::2], 0.3, sticks=True, ghosts=0.5)
strings([38], fs0, C["history0"] - fs0, 0.45, att=2.0, rel=0.02)
troll(C["didntEven"], C["history0"] - 0.3, 38, 0.05, 1.0)
place(nriser(C["history0"] - 0.3 - C["alive"]), C["alive"], 0.45, 0.3)
LEVEL = 1.15 * db(-2)
hy = C["history0"]
hit(hy, "Dm", 1.0, 2.2)
strings([50, 53, 57, 62], hy, 2.2, 0.5, att=0.006, rel=1.8)
place(clar(62, 1.5, 0.8, att=0.01), hy, 0.3, 0.45, 0.2)
snare(hy, 0.45, "snare")

# 9l) "SUBSCRIBE" (S.subscribe – S.endscreen): ripresa allegra del groove
LEVEL = 1.0
sb0 = S["subscribe"] + 0.05
sbplan = [(sb0 + j * BAR, ["Dm", "Gm", "A", "Dm"][j % 4]) for j in range(4)]
qs = grid(sb0, S["endscreen"] - 0.05, BEAT)
walk(qs, sbplan, 0.6)
brushes(qs, 0.38, sticks=True, ghosts=0.6)
comp(sb0, S["endscreen"] - 0.05, sbplan, 0.28)
griff(sb0 + BAR + 4 * E8, chord_at(sbplan, sb0 + BAR + 4 * E8), 0.42)
stab(C["subscribe"], chord_at(sbplan, C["subscribe"]), 0.7)
chord_pizz(C["worked"], chord_at(sbplan, C["worked"]), 0.4)

# 9m) SCHERMATA FINALE (S.endscreen – fine): il tema completo che si dissolve (a zero entro TOTAL - 0.3 s)
LEVEL = 1.0
en0 = S["endscreen"]
theme(en0, CL, gain=0.5, p=0.15)
theme(en0, MH, gain=0.35, p=-0.15)
theme(en0, PZ, gain=0.4, art=1.0)
enplan = theme_plan(en0)
qn = grid(en0, TOTAL, BEAT)
walk(qn, enplan + [(en0 + 4 * BAR, "Dm")], 0.6)
brushes(qn, 0.36, sticks=True, ghosts=0.5)
comp(en0, en0 + 4 * BAR, enplan, 0.22, patts=[[3, 6], [7], [3, 6], [5]])
place(pizz(50, 0.8), en0 + 4 * BAR, 0.4, 0.3)
place(ubass(38, 1.2), en0 + 4 * BAR, 0.5, 0.2)

# ------------------------------------------------------------------ MIX
IR_SEC, IR_DAMP = 2.4, 3800
_r = np.random.default_rng(11)
_n = int(IR_SEC * SR)
_decay = np.exp(-np.linspace(0, 6.5, _n))
IR = [lp(_r.standard_normal(_n) * _decay, IR_DAMP) for _ in range(2)]


def render(d, w, cuts):
    """Riverbero a convoluzione (come dsp.reverb, stessa IR), calcolato a segmenti: la coda di un segmento si ferma
    all'inizio del silenzio netto seguente."""
    bounds = [0] + list(cuts) + [len(d)]
    out = np.zeros_like(w)
    for s, e in zip(bounds[:-1], bounds[1:]):
        if e <= s or not np.any(w[s:e]):
            continue
        for c in range(2):
            y = oaconvolve(w[s:e, c], IR[c])
            ln = min(len(y), (e - s) if e < len(d) else len(d) - s)
            out[s:s + ln, c] += y[:ln]
    k = (np.sqrt(np.mean(w ** 2)) + 1e-12) / (np.sqrt(np.mean(out ** 2)) + 1e-12)
    return d + out * k * 0.8


# passa-alto prima del GATE: dentro i silenzi netti resta zero digitale (niente coda del filtro)
mix = hp(render(dry, wet, CUTS)[:N], 30) * GATE[:N, None] + hp(render(dry2, wet2, [])[:N], 30)
# dissolvenza finale: a zero entro TOTAL - 0.3 s (poi silenzio digitale fino alla fine del file)
fa, fb = int((S["endscreen"] + 3 * BAR) * SR), int((TOTAL - 0.3) * SR)
env = np.ones(N)
env[fa:fb] = 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, fb - fa))
env[fb:] = 0
mix *= env[:, None]
_pk = np.abs(mix).max(axis=1)
_top = []
for _i in np.argsort(_pk)[::-1]:  # i 5 punti più forti (a più di 1 s l'uno dall'altro): guidano il limitatore
    if all(abs(_i - _j) > SR for _j in _top):
        _top.append(_i)
    if len(_top) == 5:
        break
print("picchi:", ", ".join(f"{_i / SR:.2f}s {20 * np.log10(_pk[_i] / _pk.max()):+.1f} dB" for _i in _top))
tmp = OUT.with_suffix(".raw.wav")
save(tmp, mix, peak=0.9)
# normalizzazione lineare in loudness (EBU R128) a -20 LUFS, senza comprimere i silenzi (come le altre colonne sonore);
# il livello sotto la voce si regola in Soundtrack.tsx. latency=true: il limitatore non ritarda il segnale di 5 ms
meas = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(tmp), "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
lufs = float([ln for ln in meas.splitlines() if ln.strip().startswith("I:")][-1].split()[1])
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(tmp), "-af", f"volume={-20 - lufs:.2f}dB,alimiter=limit=0.89:level=false:latency=true", str(OUT)], check=True)
print(f"loudness {lufs:.1f} LUFS -> -20 LUFS (guadagno {-20 - lufs:+.1f} dB)")
tmp.unlink()
print("scritto", OUT)
