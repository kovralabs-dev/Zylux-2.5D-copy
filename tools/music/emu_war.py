"""Short "The Emu War" (Australia, 1932): colonna sonora originale composta sulla timeline (cue della voce).
Stile dei primi Short (sintetizzata, leggera, comica) ma NUOVA: una marcetta militare buffa in Sol maggiore, 112 BPM.
Strumenti nuovi e più curati: banjo pizzicato (Karplus-Strong con cassa armonica e corde doppie), tuba "oom-pah",
bugle con vibrato e respiro, trombone che scivola ("wah-wah"), rullante leggero (niente gran cassa), legnetti per il
galoppo, marimba, pad caldo con chorus, campanelle morbide (FM, attacco dolce) e fischietto a coulisse.
Niente boati / sub-drop / colpi gravi con la coda (l'unico suono vietato dall'utente).

Forma (sezioni = inquadrature S, accenti = parole C di cues.json):
 1 rullo di rullante e fanfara del bugle; accordo di ottoni su "war"; SILENZIO; "blip" di marimba sull'emù curioso
 2 "and lost": galoppo di banjo e legnetti + trombone che scende "wah-wah-wah-waaah"
 3 la mandria: pad che cresce e ostinato di marimba; la fattoria: il tema della marcia (banjo + tuba + rullante)
 4 l'esercito: il bugle raddoppia il tema; colpi di ottoni su "two soldiers", "two machine guns", rullo su "bullets"
 5 binocolo: quasi niente, ticchettio; "embarrassing": stop e "wah" con la sordina
 6 la mandria si divide: galoppo; "out of range": fischietto che scende
 7 imboscata: pizzicato in punta di piedi che sale, tensione; SILENZIO prima di "jammed"
 8 il camion e l'inseguimento: marcia più veloce, ottoni che salgono al sorpasso
 9 "cartoon": ragtime da cartone d'epoca (filtrato come un grammofono) con campanelle
10 osservatori e capo branco: pad misterioso, bugle lento ed eroico, campanella su "leader"
11 ornitologo: arpeggio di marimba in Sol minore; "small, fast, units": tre colpi; "never stand and fight": rullo + colpo
12 Meredith: tromba con la sordina, triste; carri armati: tuba e ottoni minori a passo pesante (senza boato)
13 vittoria: il tema completo, trionfale, con le campanelle; fuga: il tema accelera; "with it": chiusura "ta-da"
14 "And that's why…": rullo di rullante che riparte come all'inizio (loop)

Uso:  node tools/export_cues.mjs emu-war && .venv/bin/python tools/music/emu_war.py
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
CUES = json.loads((ROOT / "src" / "videos" / "emu-war" / "data" / "cues.json").read_text())
C, S, TOTAL = CUES["C"], CUES["S"], CUES["total"]
OUT = ROOT / "public" / "videos" / "emu-war" / "music.wav"
rng = np.random.default_rng(1932)

N = int(np.ceil(TOTAL * SR))
dry = np.zeros((N + 4 * SR, 2))
wet = np.zeros((N + 4 * SR, 2))
GATE = np.ones(N + 4 * SR)
CUTS = []
BPM = 112
B = 60 / BPM  # semiminima
E = B / 2  # croma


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
        buf[j] = (buf[j] * (1 - 0.5) + buf[(j + 1) % n] * 0.5) * damp
    return o


def banjo(m, dur=0.55, vel=1.0):
    """Banjo: due corde leggermente scordate (stereo), pelle risonante (formanti), attacco del plettro."""
    k = ("bj", m, dur)
    if k not in _cache:
        f = mtof(m)
        a = _ks(f * 1.0015, dur, 0.994, 0.7, seed=m)
        b = _ks(f * 0.9985, dur, 0.994, 0.6, seed=m + 50)
        t = t_axis(dur)
        body = lambda x: x + 0.6 * bp(x, 900, 1400) + 0.35 * bp(x, 2400, 3200)  # noqa: E731
        pick = hp(rng.standard_normal(len(t)), 2500) * np.exp(-t * 400) * 0.25
        env = np.exp(-t * 3.2) * np.minimum(1, (dur - t) / 0.03)
        _cache[k] = np.stack([(body(a) + pick) * env, (body(b) + pick) * env], axis=1) * 0.45
    return _cache[k] * vel


def pizz(m, dur=0.6):
    k = ("pz", m, dur)
    if k not in _cache:
        t = t_axis(dur)
        _cache[k] = lp(_ks(mtof(m), dur, 0.985, 0.3, seed=m), 2600) * np.exp(-t * 5) * 0.6
    return _cache[k]


def marimba(m, dur=0.9, vel=1.0):
    """Marimba con risuonatore: fondamentale, 4° e 10° parziale, colpo di battente."""
    t = t_axis(dur)
    f = mtof(m)
    x = sine(f, t) * np.exp(-t * 5) + 0.35 * sine(f * 3.93, t) * np.exp(-t * 24) + 0.06 * sine(f * 9.8, t) * np.exp(-t * 70)
    x += bp(rng.standard_normal(len(t)), f * 0.8, f * 3) * np.exp(-t * 180) * 0.15
    return x * np.minimum(t / 0.002, 1) * vel * 0.5


def glock(m, dur=1.6, vel=1.0):
    """Campanella morbida (ammessa se è bella): parziali inarmoniche, attacco dolce di 4 ms, coda naturale, filtrata."""
    t = t_axis(dur)
    f = mtof(m)
    x = sine(f, t) * np.exp(-t * 2.2) + 0.32 * sine(f * 2.76, t) * np.exp(-t * 5) + 0.12 * sine(f * 5.4, t) * np.exp(-t * 9) + 0.05 * sine(f * 8.93, t) * np.exp(-t * 14)
    x = lp(x * np.minimum(t / 0.004, 1), 5200)
    return x * vel * 0.32


def pad(notes, dur, att=0.6, rel=1.0, bright=1300):
    t = t_axis(dur)
    o = np.zeros((len(t), 2))
    wob = 1 + 0.003 * np.sin(2 * np.pi * 0.6 * t)
    for m in notes:
        f = mtof(m)
        for c, dets in enumerate(((-0.1, 0.07), (-0.05, 0.12))):
            for d in dets:
                o[:, c] += saw(f * (1 + d / 100 * 12) * wob, t, rng.random())
    o = lp(o, bright) * adsr(len(t), att, 0.4, 0.85, rel)[:, None] / max(len(notes), 1) * 0.4
    return o


def tuba(m, dur, vel=1.0):
    """Tuba "oom": sega filtrata con l'inviluppo del filtro (labbro) + sinusoide piena; niente sub-boato."""
    t = t_axis(dur)
    f = mtof(m)
    x = saw(f, t) * 0.6 + sine(f, t) * 0.6 + sine(f * 2, t) * 0.15
    x = sweep_lp(x, 1100, 380, 0.6) if dur > 0.05 else x
    x = hp(x, 55)
    env = adsr(len(t), 0.018, dur * 0.4, 0.55, 0.06)
    return x * env * vel * 0.5


def brass(m, dur, vel=1.0, mute=False, vib=True, att=0.03, bend=0.0):
    """Bugle / tromba: onde a dente di sega e quadra, filtro che si apre, vibrato ritardato, respiro."""
    t = t_axis(dur)
    f = mtof(m)
    v = 1 + (0.006 * np.sin(2 * np.pi * 5.2 * t) * np.clip((t - 0.18) / 0.25, 0, 1) if vib else 0)
    if bend:
        v = v * 2 ** (bend * (t / dur) / 12)
    ph = np.cumsum(f * v) / SR
    x = (2 * (ph % 1) - 1) * 0.7 + np.sign(np.sin(2 * np.pi * ph)) * 0.25
    x = sweep_lp(x, 900, 3200 if not mute else 1400, 0.4)
    x = x + hp(rng.standard_normal(len(t)), 3000) * 0.02
    if mute:
        x = bp(x, 500, 2200) * 1.6
    return x * adsr(len(t), att, 0.12, 0.8, 0.07) * vel * 0.32


def slide(m0, m1, dur, vel=1.0):
    """Trombone che scivola (per il "wah-wah"): ottone con glissando e un "wah" del filtro."""
    t = t_axis(dur)
    f = mtof(m0) * 2 ** ((m1 - m0) * (t / dur) / 12)
    ph = np.cumsum(f * (1 + 0.012 * np.sin(2 * np.pi * 6 * t) * (t / dur))) / SR
    x = (2 * (ph % 1) - 1) * 0.8
    wah = 600 + 1300 * (0.5 + 0.5 * np.sin(np.pi * np.clip(t / 0.35, 0, 1)))
    out = np.zeros_like(x)
    blk = 256
    for i in range(0, len(x), blk):
        out[i:i + blk] = bp(x[max(0, i - 2048):i + blk], wah[min(i, len(wah) - 1)] * 0.5, wah[min(i, len(wah) - 1)] * 1.6)[-len(x[i:i + blk]):]
    return out * adsr(len(t), 0.04, 0.1, 0.85, 0.12) * vel * 0.5


def snare(at, vel=1.0, gain=0.5):
    """Rullante leggero: pelle (190 Hz, cortissima) + cordiera (rumore 1,8–8 kHz). Niente gran cassa."""
    t = t_axis(0.16)
    body = sine(190, t) * np.exp(-t * 55) * 0.4
    wires = bp(rng.standard_normal(len(t)), 1800, 8000) * np.exp(-t * 32)
    place((body + wires) * vel * 0.5, at, gain, send=0.15, p=0.1)


def roll(a, b, vel0=0.2, vel1=1.0, gain=0.4, rate=24):
    """Rullo di rullante (colpi rapidi in crescendo)."""
    n = int((b - a) * rate)
    for i in range(n):
        u = i / max(n - 1, 1)
        snare(a + i / rate + rng.uniform(-0.003, 0.003), vel0 + (vel1 - vel0) * u, gain)


def block(at, hi=True, gain=0.35):
    """Legnetto (wood block) per il galoppo."""
    t = t_axis(0.08)
    f = 1250 if hi else 820
    x = sine(f, t) * np.exp(-t * 90) + bp(rng.standard_normal(len(t)), f, f * 2.5) * np.exp(-t * 300) * 0.4
    place(x, at, gain, send=0.12, p=0.4 if hi else -0.4)


def whistle(m0, m1, dur, vel=1.0):
    """Fischietto a coulisse: sinusoide che scivola con vibrato e un filo di soffio (attacco e rilascio morbidi)."""
    t = t_axis(dur)
    f = mtof(m0) * 2 ** ((m1 - m0) * (np.sin(np.pi / 2 * t / dur)) / 12) * (1 + 0.01 * np.sin(2 * np.pi * 7 * t))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.15 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    x += bp(rng.standard_normal(len(t)), 1500, 5000) * 0.05
    return lp(x, 3500) * adsr(len(t), 0.04, 0.1, 0.9, 0.12) * vel * 0.18


def tick(at, gain=0.2):
    t = t_axis(0.05)
    x = hp(rng.standard_normal(len(t)), 4200) * np.exp(-t * 160)
    place(x, at, gain, send=0.1, p=0.3)


def stab(chord, at, gain=1.0, dur=0.32, top=None):
    """Colpo di ottoni (accordo corto) + rullante: l'accento comico, senza boato."""
    for i, m in enumerate(chord):
        place(brass(m, dur, 1.0, att=0.012, vib=False), at, 0.42 * gain, send=0.3, p=(i - len(chord) / 2) * 0.15)
    place(tuba(chord[0] if chord[0] >= 40 else chord[0] + 12, dur * 1.2), at, 0.5 * gain, send=0.1)
    snare(at, 0.9, 0.35 * gain)
    if top is not None:
        place(glock(top, 1.4), at, 0.5 * gain, send=0.5)


# ------------------------------------------------------------------ ARMONIA E TEMA (Sol maggiore)
G = [43, 55, 59, 62]
D7 = [38, 54, 57, 60]
Dd = [38, 54, 57, 62]
Cc = [36, 52, 55, 60]
Em = [40, 52, 55, 59]
Gm = [43, 55, 58, 62]
Cm = [36, 51, 55, 60]
Eb = [39, 55, 58, 63]
# tema della marcia (crome; 0 = pausa), 8 battute da 2/4
THEME = [
    [67, 71, 74, 71], [72, 69, 66, 69], [67, 71, 74, 79], [78, 0, 74, 0],
    [76, 72, 69, 72], [74, 71, 67, 71], [69, 66, 62, 66], [67, 0, 0, 0],
]
THEME_CH = [G, D7, G, Dd, Cc, G, D7, G]
FANFARE = [(67, 0, 0.5), (67, 0.5, 0.5), (71, 1, 0.5), (74, 1.5, 1.0), (74, 2.5, 0.5), (71, 3, 0.5), (79, 3.5, 1.5)]  # (nota, battito, durata)


def march(a, b, bars=(0, 8), gain=1.0, lead="banjo", bugle=False, snare_on=True, tempo=1.0, oct_=0):
    """La marcia: tema in crome (banjo o bugle), tuba oom-pah sui battiti, rullante in levare."""
    e = E / tempo
    t = a
    k = 0
    total = (bars[1] - bars[0]) * 4
    while t < b - 0.03 and k < 400:
        bar = bars[0] + (k // 4) % (bars[1] - bars[0])
        note = THEME[bar % 8][k % 4]
        ch = THEME_CH[bar % 8]
        if note:
            if lead == "banjo":
                place(banjo(note + oct_, 0.5), t, 0.55 * gain, send=0.22, p=0.25)
            else:
                place(marimba(note + oct_, 0.6, 0.9), t, 0.5 * gain, send=0.3, p=0.25)
            if bugle:
                place(brass(note + oct_, e * 0.95, 0.9), t, 0.3 * gain, send=0.3, p=-0.2)
        if k % 2 == 0:  # battiti: oom (radice) e pah (accordo)
            if k % 4 == 0:
                place(tuba(ch[0], e * 1.6), t, 0.55 * gain, send=0.08)
            else:
                place(tuba(ch[0] + 7 if ch[0] + 7 < 52 else ch[0] - 5, e * 1.4), t, 0.45 * gain, send=0.08)
        else:
            for m in ch[1:]:
                place(banjo(m, 0.25, 0.5), t, 0.22 * gain, send=0.15, p=-0.3)
            if snare_on:
                snare(t, 0.45, 0.28 * gain)
        k += 1
        t += e
        if k >= total and bars[1] - bars[0] <= 0:
            break


def gallop(a, b, gain=1.0, root=55, rate=1.0):
    """Galoppo degli emù: legnetti "ta-ka-ta" + banjo staccato che corre su e giù."""
    step = E * 0.5 / rate
    t = a
    k = 0
    seq = [0, 4, 7, 12, 7, 4, 0, -5]
    while t < b - 0.02:
        if k % 3 != 1:
            block(t, hi=(k % 3 == 0), gain=0.3 * gain)
        if k % 2 == 0:
            place(banjo(root + seq[(k // 2) % len(seq)], 0.3, 0.8), t, 0.38 * gain, send=0.15, p=0.3 * (1 if k % 4 else -1))
        if k % 8 == 0:
            place(tuba(root - 12, 0.18), t, 0.4 * gain, send=0.05)
        t += step
        k += 1


def tiptoe(a, b, gain=1.0, start=43, accel=0.0):
    """Pizzicato "in punta di piedi" che sale per semitoni (tensione dell'imboscata)."""
    t = a
    k = 0
    while t < b - 0.03:
        m = start + k // 2
        place(pizz(m, 0.4), t, 0.7 * gain, send=0.2, p=0.3 * (1 if k % 2 else -1))
        if k % 2 == 0:
            tick(t, 0.18)
        frac = (t - a) / max(b - a, 1e-6)
        t += E * (1 - accel * frac)
        k += 1


def ragtime(a, b, gain=1.0):
    """Ragtime da cartone degli anni '30: basso "stride" + accordi + melodia saltellante con campanelle."""
    e = E * 0.9
    mel = [74, 76, 74, 71, 72, 74, 79, 0, 78, 79, 81, 78, 79, 0, 74, 0]
    t = a
    k = 0
    while t < b - 0.03:
        if k % 2 == 0:
            ch = G if (k // 8) % 2 == 0 else D7
            if k % 4 == 0:
                place(pizz(ch[0], 0.4), t, 0.8 * gain, send=0.1)
            else:
                for m in ch[1:]:
                    place(pizz(m + 12, 0.25), t, 0.35 * gain, send=0.1)
        m = mel[k % len(mel)]
        if m:
            place(banjo(m, 0.3), t, 0.4 * gain, send=0.2, p=0.2)
            if k % 4 == 0:
                place(glock(m + 12, 0.8), t, 0.25 * gain, send=0.4, p=-0.2)
        t += e
        k += 1


# ================================================================== COMPOSIZIONE
# 1) aggancio "Australia lost a war… to birds.": fanfara eroica che si "sgonfia" nel trombone wah-wah; silenzio;
#    "blip" di marimba quando l'emù si gira verso di noi
for m, bt, d in FANFARE[:4]:
    place(brass(m, d * B * 0.9, 0.95), bt * B * 0.6, 0.55, send=0.35)
place(tuba(43, B * 1.5), 0.0, 0.5)
snare(0.0, 0.9, 0.35)
for i, (m0, m1) in enumerate([(62, 61), (61, 60)]):
    place(slide(m0, m1, 0.3), C["lost"] + i * 0.34, 0.55, send=0.3)
place(slide(60, 54, 0.62), C["war"] - 0.05, 0.6, send=0.35)
silence(C["birds"] - 0.12, C["birds"] - 0.01)
place(marimba(79, 0.5), C["birds"] + 0.05, 0.6, send=0.4)
place(marimba(84, 0.6), C["birds"] + 0.22, 0.55, send=0.45)
place(pizz(67, 0.5), C["birds"] + 0.62, 0.6, send=0.3)

# 2) "It was 1932": rullo e galoppo della mandria; colpo quando vola il cappello
roll(C["it"] - 0.3, C["in1932"] - 0.02, 0.2, 0.9, 0.3)
stab(G + [67], C["in1932"], 0.9, top=79)
gallop(S["lost"] + 0.15, S["herd"], 0.9, root=55, rate=1.1)
stab(Em, C["in1932"] + 0.2, 0.7)

# 3) la mandria (3D): pad che cresce e ostinato di marimba; la fattoria: tema della marcia
place(pad(G + [74], S["farm"] - S["herd"] + 0.4, att=1.2, bright=1600), S["herd"], 0.75, send=0.5)
arp_t = S["herd"] + 0.1
k = 0
while arp_t < S["farm"] - 0.05:
    m = [67, 71, 74, 79, 74, 71][k % 6] + (12 if arp_t > C["emus"] else 0)
    place(marimba(m, 0.7, 0.6 + 0.4 * (arp_t - S["herd"]) / (S["farm"] - S["herd"])), arp_t, 0.45, send=0.45, p=0.3 * (1 if k % 2 else -1))
    arp_t += E
    k += 1
roll(C["emus"] - 0.5, S["farm"] - 0.02, 0.1, 0.6, 0.22)
place(glock(83, 1.4), C["emus"], 0.45, send=0.5)
march(S["farm"], S["army"], (0, 4), 0.85)
stab(Cc, C["farms"], 0.5)

# 4) l'esercito: il bugle raddoppia il tema; colpi sulle parole
march(S["army"], C["two1"] - 0.05, (4, 8), 1.0, bugle=True)
stab(Dd, C["meredith"], 0.8, top=78)
stab(G, C["two1"], 0.8)
stab(G, C["soldiers"], 0.8)
march(C["soldiers"] + 0.3, C["two2"] - 0.05, (0, 2), 0.7)
stab(Cc, C["two2"], 0.8)
stab(Cc, C["guns"], 0.8)
march(C["guns"] + 0.3, C["ten"] - 0.05, (2, 4), 0.7)
roll(C["ten"], C["bullets"] - 0.02, 0.3, 1.0, 0.35)
stab(G + [71], C["bullets"], 1.1, top=83)

# 5) binocolo: quasi niente; "embarrassing": stop e "wah" con la sordina
place(pad(Em, S["pov"] - S["bino"] + 0.6, att=0.2, bright=1000), S["bino"], 0.4, send=0.5)
for i in range(4):
    tick(S["bino"] + 0.12 + i * E, 0.18)
silence(C["embarrassing"] - 0.1, C["embarrassing"] - 0.005)
place(brass(64, 0.28, 1.0, mute=True, bend=-1), C["embarrassing"], 0.6, send=0.3)
place(brass(63, 0.5, 1.0, mute=True, bend=-2), C["embarrassing"] + 0.3, 0.6, send=0.35)
place(tuba(40, 0.4), C["embarrassing"], 0.4)

# 6) la mandria si divide: galoppo; "out of range": fischietto che scende
gallop(S["split"], S["ambush"], 0.85, root=57, rate=1.0)
stab(Em, C["split"], 0.7)
place(whistle(84, 72, 0.7), C["range"], 0.7, send=0.4)

# 7) imboscata: pizzicato in punta di piedi che sale, tensione; SILENZIO prima di "jammed"
tiptoe(S["ambush"], C["gun"] - 0.25, 0.9, start=43, accel=0.25)
place(pad([43, 50, 55, 58], C["gun"] - S["thousand"], att=1.2, bright=900), S["thousand"], 0.45, send=0.5)
place(marimba(74, 0.5), C["walked"], 0.4, send=0.4)
place(marimba(75, 0.5), C["rightIn"], 0.45, send=0.4)
silence(C["gun"] - 0.25, C["jammed"] + 0.18)
place(slide(55, 47, 0.6, 0.8), C["jammed"] + 0.2, 0.4, send=0.3)

# 8) il camion e l'inseguimento: marcia più veloce, ottoni che salgono al sorpasso
march(S["truck"], C["truck"] - 0.02, (0, 4), 0.75, tempo=1.0)
roll(C["truck"] - 0.3, C["truck"] + 0.05, 0.3, 0.9, 0.3)
march(C["truck"] + 0.05, S["cartoon"] - 0.02, (0, 8), 1.0, bugle=True, tempo=1.3)
gallop(S["outran"], S["cartoon"], 0.6, root=62, rate=1.3)
for i, m in enumerate([67, 69, 71, 72, 74, 76, 78, 79]):
    place(brass(m, 0.12, 0.9), C["outran"] + i * 0.07, 0.4, send=0.3)

# 9) "Sounds like a cartoon?": ragtime da grammofono (filtrato dopo, vedi più sotto)
RAG = (S["cartoon"], S["observers"])
ragtime(*RAG, 0.9)
place(glock(86, 1.0), C["cartoon"], 0.5, send=0.5)

# 10) osservatori e capo branco: pad misterioso, bugle lento ed eroico
place(pad(Em + [71], S["leader"] - S["observers"] + 0.5, att=0.5, bright=1000), S["observers"], 0.6, send=0.55)
for i in range(6):
    place(pizz([64, 71, 67, 71, 64, 59][i], 0.5), S["observers"] + 0.15 + i * E, 0.5, send=0.3)
place(pad(Cc + [67, 76], S["ornith"] - S["leader"] + 0.4, att=0.8, bright=1700), S["leader"], 0.75, send=0.55)
for m, bt, d in [(60, 0, 1), (67, 1, 1), (72, 2, 1.5), (71, 3.5, 0.5), (72, 4, 2)]:
    place(brass(m, d * B * 0.95, 0.85), S["leader"] + 0.1 + bt * B, 0.45, send=0.45)
place(glock(84, 2.0), C["leader"], 0.55, send=0.55)
place(glock(79, 2.0), C["leader"] + 0.08, 0.4, send=0.55)

# 11) ornitologo: marimba in Sol minore; "small, fast, units": tre colpi; "never stand and fight"
k = 0
tt = S["ornith"] + 0.05
while tt < S["units"] - 0.05:
    place(marimba([67, 70, 74, 70, 79, 74, 70, 74][k % 8], 0.6, 0.8), tt, 0.45, send=0.4, p=0.3 * (1 if k % 2 else -1))
    if k % 4 == 0:
        place(tuba(Gm[0] if k % 8 == 0 else Cm[0], E * 1.6), tt, 0.45)
    tt += E
    k += 1
stab(Gm, C["guerrilla"], 0.7)
stab(Cm, C["tactics"], 0.6)
for w, ch in (("small", Gm), ("fast", Eb), ("units", Dd)):
    stab(ch, C[w], 0.75)
gallop(S["units"] + 0.1, S["never"], 0.6, root=55, rate=1.2)
roll(C["never"], C["fight"] - 0.02, 0.3, 1.0, 0.35)
stab(G, C["fight"], 1.0)
place(slide(67, 55, 0.7, 0.8), C["fight"] + 0.25, 0.5, send=0.35)

# 12) Meredith: tromba con la sordina, triste; carri armati: passo pesante in minore (senza boato)
place(pad(Em, S["tanks"] - S["meredith"] + 0.3, att=0.3, bright=900), S["meredith"], 0.55, send=0.55)
for m, bt, d in [(71, 0, 1), (69, 1, 0.5), (67, 1.5, 0.5), (66, 2, 1.5)]:
    place(brass(m, d * B * 0.95, 0.8, mute=True), S["meredith"] + 0.08 + bt * B, 0.5, send=0.45)
for i in range(int((S["win"] - S["tanks"]) / B)):
    at = S["tanks"] + 0.05 + i * B
    ch = [Cm, Gm][(i // 2) % 2]
    place(tuba(ch[0], B * 0.7), at, 0.6, send=0.1)
    if i % 2 == 1:
        snare(at, 0.5, 0.25)
    place(brass(ch[1] + 12, B * 0.5, 0.7), at, 0.22, send=0.3, p=-0.2)
stab(Cm + [67], C["tanks"], 1.1)

# 13) vittoria: tema completo trionfale con le campanelle; fuga che accelera; "ta-da" su "with it"
roll(S["win"] - 0.35, S["win"] - 0.01, 0.3, 1.0, 0.3)
march(S["win"], S["ran"] - 0.02, (0, 8), 1.05, bugle=True, tempo=1.0)
place(pad(G + [74, 79], S["ran"] - S["win"], att=0.4, bright=1800), S["win"], 0.55, send=0.5)
for i, m in enumerate([79, 83, 86]):
    place(glock(m, 1.6), C["win"] + i * 0.09, 0.45, send=0.55)
stab(G + [74], C["win"], 1.0, top=91)
march(S["ran"], C["withIt"] - 0.05, (4, 8), 1.0, tempo=1.45)
gallop(S["ran"], C["withIt"] - 0.05, 0.6, root=62, rate=1.45)
stab(Cc + [64], C["withIt"] - 0.02, 1.0)
stab(G + [67], C["withItEnd"] + 0.12, 1.15, top=91)

# 14) "And that's why…": rullo che riparte come all'inizio (loop)
roll(S["loop"] + 0.1, TOTAL, 0.15, 0.6, 0.3)

# ------------------------------------------------------------------ MIX: riverbero con i silenzi netti, grammofono sul ragtime,
# chorus, EQ e compressione di bus (più "rifinito" dei primi Short)
bounds = [0] + CUTS + [len(dry)]
rev = np.zeros_like(wet)
for s, e in zip(bounds[:-1], bounds[1:]):
    if e - s > 10 and np.any(wet[s:e]):
        y = reverb(wet[s:e], 2.0, 1.0, 7, damp=4200)
        rev[s:s + min(len(y), e - s)] += y[: e - s]
mix = dry + rev * 0.7
# grammofono: banda stretta e un filo di fruscio sul ragtime del "cartone"
i0, i1 = int(RAG[0] * SR), int(RAG[1] * SR)
seg = bp(mix[i0:i1], 380, 3400) * 1.6 + hp(rng.standard_normal((i1 - i0, 1)), 3000) * 0.012
fade = int(0.03 * SR)
w = np.ones(i1 - i0)
w[:fade] = np.linspace(0, 1, fade)
w[-fade:] = np.linspace(1, 0, fade)
mix[i0:i1] = mix[i0:i1] * (1 - w[:, None]) + seg * w[:, None]
board = Pedalboard([
    HighpassFilter(55),
    HighpassFilter(55),
    Chorus(rate_hz=0.6, depth=0.12, centre_delay_ms=8, feedback=0.0, mix=0.18),
    LowShelfFilter(cutoff_frequency_hz=180, gain_db=-1.0),
    PeakFilter(cutoff_frequency_hz=400, gain_db=-2.0, q=0.9),  # meno "fango" sotto la voce
    HighShelfFilter(cutoff_frequency_hz=7000, gain_db=1.0),
    Compressor(threshold_db=-20, ratio=2.2, attack_ms=12, release_ms=160),
])
mix = board(mix.T.astype(np.float32), SR).T.astype(np.float64)
mix = mix[:N] * GATE[:N, None]
mix[-int(0.02 * SR):] *= np.linspace(1, 0, int(0.02 * SR))[:, None]
tmp = OUT.with_suffix(".raw.wav")
save(tmp, mix, peak=0.9)
meas = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(tmp), "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
lufs = float([ln for ln in meas.splitlines() if ln.strip().startswith("I:")][-1].split()[1])
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(tmp), "-af", f"volume={-20 - lufs:.2f}dB,alimiter=limit=0.89:level=false", str(OUT)], check=True)
print(f"loudness {lufs:.1f} LUFS -> -20 LUFS")
tmp.unlink()
print("scritto", OUT)
