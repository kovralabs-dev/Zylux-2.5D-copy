"""Short "The Eyelash Trap" (Operation Mincemeat, 1943): colonna sonora originale composta sulla timeline (cue della voce),
suonata con STRUMENTI VERI campionati (orchestra VSCO 2 Community Edition, CC0, libs/vsco → tools/sampler.py).

Spy-thriller anni '40 giocoso e di suspense. Re minore, 100 BPM. Organico: contrabbassi e violoncelli pizzicato (walking
"spy"), violoncelli e violini spiccato (ostinati che accelerano), archi tenuti e tremolo grave per la suspense, tromba con
sordina (tema), fagotto e clarinetto staccato (momenti comici), corni, tromboni e tuba per i colpi, timpani, gran cassa,
rullante con le bacchette leggere (taps), arpa nel flashback. Niente campane, glockenspiel, triangolo, celesta, vibrafono,
né toni puri acuti e lunghi. Niente ambienti.

Tema (originale, crome): Re . Fa Mi Re . La, . | Sib . La Sol La— | Re . Fa Sol La . Do Sib | La Sol Fa Mi Re—

Forma (sezioni = inquadrature S, accenti = parole C di cues.json):
 1 aggancio: pizzicato furtivo; SILENZIO netto e colpo su "caught"; sospensione e colpo su "eyelash"
 2 1943 → la valigetta: groove di spionaggio (walking pizz + spiccato + taps), accenti su timbro, "fool", "dead", catena, "fake"
 3 Huelva: archi e corno caldi che si aprono, rullo di timpani verso le spie; spie: pizzicati a scaletta, uno per spia
 4 Marina spagnola: arpa e corno, colpo sulla cassaforte; Londra: ostinato di violoncelli che accelera, accordi sospesi
 5 flashback (Montagu): arpa, clarinetto, archi in Fa maggiore; cadenza sulla piega
 6 SILENZIO e colpo grave su "stranger"; il colpo di mano a Madrid: ostinato incalzante con accenti (busta, foto, acqua)
 7 "perfect": cadenza compiaciuta; ritorno a Londra: tremolo e rullo in crescendo, SILENZIO, COLPO PIENO su "gone"
 8 telltale: pizzicato misterioso; Berlino: ottoni gravi che marciano; "without batting an eyelash": stop, nota tenuta,
   pizzico finale; loop: il pizzicato furtivo riparte e si collega all'inizio

Niente gran cassa né boati: i colpi sono accordi d'ottoni e archi con il timpano (l'utente odia i suoni "tipo esplosione").
Silenzi netti: GATE azzera il livello principale; i suoni e le code del riverbero vengono troncati all'inizio di ogni silenzio.
Uso:  node tools/export_cues.mjs eyelash && .venv/bin/python tools/music/eyelash.py
"""
import bisect
import json
import pathlib
import subprocess
import sys

import numpy as np
from pedalboard import Compressor, HighpassFilter, LowShelfFilter, Pedalboard, Reverb

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from sampler import SR, Inst  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[2]
CUES = json.loads((ROOT / "src" / "videos" / "eyelash" / "data" / "cues.json").read_text())
C, S, TOTAL = CUES["C"], CUES["S"], CUES["total"]
OUT = ROOT / "public" / "videos" / "eyelash" / "music.wav"
rng = np.random.default_rng(1943)

N = int(np.ceil(TOTAL * SR))
PAD = 6 * SR
dry = np.zeros((N + PAD, 2))
wet = np.zeros((N + PAD, 2))
GATE = np.ones(N + PAD)
CUTS = []
BEAT = 60 / 100
E8 = BEAT / 2


def place(x, at, gain=1.0, pan=0.0, send=0.25):
    """Mette un suono (n, 2) sul bus: pan -1..1, send = quota verso il riverbero. Niente attraversa un silenzio netto."""
    i = int(round(at * SR))
    if i < 0:
        x = x[-i:]
        i = 0
    l, r = np.sqrt((1 - pan) / 2) * 1.414, np.sqrt((1 + pan) / 2) * 1.414
    x = x * np.array([l, r])
    n = min(len(x), len(dry) - i)
    k = bisect.bisect_right(CUTS, i)
    if k < len(CUTS):
        n = min(n, CUTS[k] - i)
    if n <= 0:
        return
    dry[i:i + n] += x[:n] * gain * (1 - send * 0.4)
    wet[i:i + n] += x[:n] * gain * send


def silence(a, b, rout=0.02, rin=0.01):
    i0, i1 = int(round(a * SR)), int(round(b * SR))
    r0, r1 = int(rout * SR), max(1, int(rin * SR))
    GATE[i0:i1 - r1] = 0
    GATE[i0 - r0:i0] = np.minimum(GATE[i0 - r0:i0], np.linspace(1, 0, r0))
    GATE[i1 - r1:i1] = np.minimum(GATE[i1 - r1:i1], np.linspace(0, 1, r1))
    bisect.insort(CUTS, i0)


# ------------------------------------------------------------------ STRUMENTI (orchestra campionata)
cb_pizz = Inst("ContrabassPizz", 6)
vc_pizz = Inst("CelloEnsPizz", 0)
vn_pizz = Inst("ViolinEnsPizz", -4)
vc_spic = Inst("CelloEnsSpic", -2)
vn_spic = Inst("ViolinEnsSpic", -6)
vc_sus = Inst("CelloEnsSusVib", -4, attack=0.08)
va_sus = Inst("ViolaEnsSusVib", -6, attack=0.1)
vn_sus = Inst("ViolinEnsSusVib", -9, attack=0.12)
cb_sus = Inst("ContrabassSusVB", 0, attack=0.06)
vc_trem = Inst("CelloEnsTrem", -2, attack=0.05)
vn_trem = Inst("ViolinEnsTrem", -10, attack=0.08)
tpt_mute = Inst("TrumpetStraightMuteSus", -6, attack=0.02)
hn_sus = Inst("FHornSus", -4, attack=0.06)
hn_stac = Inst("FHornStac", -2)
tbn_stac = Inst("TromboneStac", -2)
tbn_sus = Inst("TromboneSus", -4, attack=0.05)
tuba = Inst("TubaStac", 0)
bsn = Inst("BassoonStac", 2)
cl = Inst("ClarinetStac", 0)
cl_sus = Inst("ClarinetSus", -2, attack=0.05)
harp = Inst("Harp", -2)
timp = Inst("Timpani", 4)
troll = Inst("TimpaniRolls", 0, attack=0.15)
perc = Inst("GM-StylePerc", 10)

# note MIDI utili (Re minore)
D2, E2, F2, G2, Ab2, A2, Bb2, C3 = 38, 40, 41, 43, 44, 45, 46, 48
D3, E3, F3, G3, A3, Bb3, C4, Cs4 = 50, 52, 53, 55, 57, 58, 60, 61
D4, E4, F4, G4, A4, Bb4, C5, D5 = 62, 64, 65, 67, 69, 70, 72, 74


def hum(at, amt=0.012):
    return at + rng.uniform(-amt, amt)


def vel(v, j=8):
    return int(np.clip(v + rng.integers(-j, j + 1), 1, 127))


def snare_tap(at, v=50):
    place(perc.note(37, vel(v)), hum(at, 0.006), 0.6, 0.15, 0.2)


def tim(at, m=D2, v=110, g=1.0):
    place(timp.note(m, vel(v, 4)), at, g, -0.1, 0.3)


def roll(a, b, m=D2, g=0.8):
    x = troll.note(m, 100, dur=max(0.2, b - a), release=0.25)
    env = np.linspace(0.25, 1.0, len(x)) ** 1.6
    place(x * env[:, None], a, g, -0.1, 0.35)


def chord(inst, notes, at, dur, v=90, g=1.0, pan=0.0, send=0.3, spread=0.0):
    for k, m in enumerate(notes):
        place(inst.note(m, vel(v, 4), dur=dur), hum(at + k * spread, 0.004), g / max(1, len(notes)) ** 0.5, pan, send)


def stab(at, notes=(D3, F3, A3), g=1.0, big=False):
    """Colpo d'orchestra breve (ottoni staccato + spiccato + timpano)."""
    chord(tbn_stac, [n - 12 for n in notes[:2]], at, 0.3, 105, 0.8 * g, -0.2, 0.3)
    chord(hn_stac, list(notes), at, 0.3, 100, 0.8 * g, 0.2, 0.35)
    place(tuba.note(notes[0] - 24, 110), at, 0.7 * g, 0, 0.25)
    chord(vc_spic, [notes[0] - 12, notes[0]], at, None, 110, 0.6 * g, -0.3, 0.25)
    tim(at, D2 if notes[0] % 12 == 2 else A2 - 12 + 12, 115, 0.9 * g)
    if big:  # niente gran cassa: i colpi non devono suonare come un'esplosione (richiesta dell'utente)
        place(perc.note(49, 60), at, 0.18 * g, 0.3, 0.5)  # piatto sospeso pp, breve


# ------------------------------------------------------------------ MOTIVI
SPY_BASS = [D2, D2, F2, G2, Ab2, G2, F2, E2]  # basso "spy" cromatico, crome


def walk(a, b, g=0.9, unit=E8, notes=SPY_BASS, v=95, accel=0.0):
    t, k = a, 0
    while t < b - 0.02:
        place(cb_pizz.note(notes[k % len(notes)], vel(v)), hum(t), g, -0.25, 0.18)
        if k % 2 == 1:
            place(vc_pizz.note(notes[k % len(notes)] + 12, vel(v - 15)), hum(t), g * 0.45, 0.2, 0.2)
        t += unit * (1 - accel * (t - a) / max(0.01, b - a))
        k += 1


def taps(a, b, g=0.6, unit=E8, accent=4):
    t, k = a, 0
    while t < b - 0.02:
        snare_tap(t, 62 if k % accent == 0 else 40)
        t += unit
        k += 1


def spic_ost(a, b, inst=vc_spic, notes=(D3, D3, F3, D3, E3, D3, A2, D3), g=0.55, unit=E8, accel=0.0, v=90, pan=0.15):
    t, k = a, 0
    while t < b - 0.02:
        place(inst.note(notes[k % len(notes)], vel(v - (0 if k % 4 == 0 else 15))), hum(t, 0.006), g, pan, 0.22)
        t += unit * (1 - accel * (t - a) / max(0.01, b - a))
        k += 1


THEME = [(D4, 1), (None, 1), (F4, 1), (E4, 1), (D4, 1), (None, 1), (A3, 2), (Bb3, 1), (None, 1), (A3, 1), (G3, 1), (A3, 4)]


def theme(at, inst=tpt_mute, unit=E8, g=0.55, tr=0, pan=0.25, art=0.8, mel=THEME, v=88):
    t = at
    for m, d in mel:
        if m is not None:
            place(inst.note(m + tr, vel(v, 5), dur=d * unit * art), hum(t, 0.008), g, pan, 0.35)
        t += d * unit
    return t


def pad(notes, a, b, g=0.5, inst=None, v=70):
    for m in notes:
        ins = inst or (vc_sus if m < 55 else va_sus if m < 64 else vn_sus)
        place(ins.note(m, vel(v, 3), dur=max(0.2, b - a), release=0.6), a, g / len(notes) ** 0.5, 0.0, 0.45)


# ================================================================== COMPOSIZIONE
# 1 · aggancio: pizzicato furtivo, silenzio, colpo su "caught"
walk(0.0, C["caught"] - 0.18, g=0.8, unit=E8, notes=[D2, None and D2 or D2, F2, D2, Ab2, G2, F2, D2], v=80)
for k, t in enumerate(np.arange(0.0, C["caught"] - 0.2, BEAT)):
    place(bsn.note([D3, F3, E3, D3][k % 4], vel(70)), hum(t + E8), 0.5, 0.3, 0.25)
silence(C["caught"] - 0.16, C["caught"] - 0.01)
stab(C["caught"], (D3, F3, A3), 1.1, big=True)
pad([D3, A3, D4], C["caught"] + 0.05, S["lash"] + 0.4, 0.35)
vn_trem_x = vn_trem.note(A4, 55, dur=1.2, release=0.5)
place(vn_trem_x, S["lash"], 0.3, 0.3, 0.5)
place(vc_trem.note(D3, 60, dur=1.2, release=0.4), S["lash"], 0.45, -0.2, 0.4)
silence(C["eyelash"] - 0.12, C["eyelash"] - 0.005)
stab(C["eyelash"], (D3, F3, A3), 1.0, big=True)
place(cb_sus.note(D2, 80, dur=0.9, release=0.5), C["eyelash"], 0.6, 0, 0.3)

# 2 · 1943 → la valigetta: groove di spionaggio
g0 = S["year"]
walk(g0, S["beach"] - 0.05, g=0.85)
taps(g0 + BEAT * 2, S["beach"] - 0.05, 0.55)
spic_ost(S["hitler"], S["beach"] - 0.05, g=0.42)
tim(C["year"], D2, 105, 0.8)
chord(hn_stac, [D3, A3], C["year"], 0.25, 100, 0.6)
t_end = theme(S["hitler"] - 0.05, tpt_mute, g=0.6)
place(tpt_mute.note(D4, 90, dur=0.5), C["fool"], 0.35, 0.3, 0.4)  # gesto ironico sull'esca
chord(vc_sus, [D2 + 12, F3 - 12 + 12], C["dead"], 0.9, 85, 0.5, -0.2, 0.35)
place(cb_sus.note(D2, 85, dur=0.9), C["dead"], 0.5, 0, 0.3)
stab(C["chained"], (D3, F3, Bb3), 0.8)
place(bsn.note(A3, 95), C["briefcase"], 0.55, 0.3, 0.25)
place(bsn.note(D4, 100), C["briefcase"] + E8, 0.55, 0.3, 0.25)
stab(C["fake"], (C3 + 12 - 12, E3, G3), 0.7)
theme(C["fake"] + 0.35, cl, g=0.5, tr=0, mel=[(A3, 1), (G3, 1), (F3, 1), (E3, 1), (D3, 2)], pan=0.3)
roll(C["coat"] - 0.1, S["beach"] + 0.05, D2, 0.5)

# 3 · Huelva: archi caldi e corno; rullo verso le spie
pad([D3, F3, A3, D4], S["beach"], S["spies"] + 0.1, 0.6)
place(cb_sus.note(D2, 80, dur=S["spies"] - S["beach"]), S["beach"], 0.55, 0, 0.35)
theme(S["beach"] + 0.1, hn_sus, unit=E8 * 1.25, g=0.6, tr=0, pan=-0.2, art=0.95, mel=[(A3, 2), (D4, 2), (F4, 3), (E4, 1), (D4, 4)], v=82)
roll(C["washed"], S["spies"], A2, 0.45)
# spie: pizzicati a scaletta, uno per spia, sopra il walking
walk(S["spies"], S["navy"] - 0.05, g=0.75, v=88)
taps(S["spies"], S["navy"] - 0.05, 0.5)
step = (C["spies2"] - C["country"]) / 6
for i in range(7):
    t = C["country"] + step * i
    place(vn_pizz.note([D4, F4, A4, Bb4, A4, F4, D5][i], vel(100)), hum(t), 0.55, 0.35 - 0.1 * (i % 3), 0.3)
    place(bsn.note([D3, F3, A3, Bb3, A3, F3, D4][i] - 12 + 12, vel(80)), hum(t), 0.35, -0.2, 0.25)
stab(C["spies2"], (D3, F3, A3), 0.7)

# 4 · Marina spagnola: arpa, corno, colpo sulla cassaforte; Londra: ostinato che accelera
for k, m in enumerate([D3, A3, D4, F4, A4, F4, D4, A3] * 3):
    t = S["navy"] + k * E8 * 0.75
    if t > C["navy"] + 0.4:
        break
    place(harp.note(m, vel(78)), hum(t), 0.45, 0.35, 0.4)
theme(S["navy"] + 0.2, hn_sus, unit=E8, g=0.45, pan=-0.25, mel=[(F4, 2), (E4, 1), (D4, 1), (E4, 4)], v=80)
stab(C["navy"] + 0.45, (D3, F3, A3), 0.75)
spic_ost(S["london"], S["plant"] - 0.08, g=0.55, accel=0.35, notes=(D3, D3, E3, D3, F3, D3, E3, D3))
pad([D3, G3, A3], S["london"], C["no"], 0.4)
pad([Bb2, F3, A3], C["no"], C["anyone"], 0.42)
pad([A2, E3, G3, Cs4], C["anyone"], S["plant"] - 0.08, 0.45)
place(cb_sus.note(A2 - 12, 80, dur=S["plant"] - C["anyone"]), C["anyone"], 0.5, 0, 0.3)
tim(C["no"], D2, 90, 0.6)

# 5 · flashback: arpa, clarinetto, archi in Fa maggiore; cadenza sulla piega
fl = S["plant"]
for k in range(int((S["stranger"] - fl) / E8)):
    t = fl + k * E8
    m = [F3, A3, C4, F4, C4, A3][k % 6] if t < C["one"] else [Bb2 + 12, D4 - 12 + 12, F4, D4, Bb3, F3][k % 6]
    if t > C["letter"] - 0.05:
        m = [C4, E4, G3 + 12, E4, C4, G3][k % 6]
    place(harp.note(m, vel(72)), hum(t), 0.42, 0.3, 0.45)
pad([F3, A3, C4], fl, C["one"], 0.45)
pad([Bb2 + 12, D4, F4 - 12 + 12], C["one"], C["letter"], 0.45)
pad([C3 + 12 - 12, G3, E4 - 12 + 12], C["letter"], S["stranger"] - 0.1, 0.42)
theme(C["montagu"], cl_sus, unit=E8 * 1.4, g=0.5, tr=0, pan=-0.2, art=0.95, mel=[(C4, 2), (A3, 1), (C4, 1), (F4, 3), (E4, 1), (D4, 2), (C4, 4)], v=78)

# 6 · "stranger": silenzio e colpo grave; il colpo di mano a Madrid
silence(C["stranger"] - 0.2, C["stranger"] - 0.01)
chord(tbn_sus, [D2 + 12, Ab2 + 12], C["stranger"], 1.0, 100, 0.8, -0.2, 0.4)
place(tuba.note(D2 - 12 + 12, 115), C["stranger"], 0.8, 0, 0.3)
tim(C["stranger"], D2, 105, 0.8)
place(vc_trem.note(D3, 70, dur=S["slide"] - C["stranger"] + 0.3), C["stranger"] + 0.1, 0.5, -0.2, 0.4)
h0 = S["slide"]
walk(h0, S["perfect"] - 0.05, g=0.85, accel=0.12, v=100)
spic_ost(h0, S["perfect"] - 0.05, g=0.5, accel=0.12)
spic_ost(C["dried"], S["perfect"] - 0.05, inst=vn_spic, notes=(A4, A4, Bb4, A4, G4, A4, F4, A4), g=0.32, accel=0.15, pan=0.35)
taps(h0, S["perfect"] - 0.05, 0.55, unit=E8 / 2, accent=8)
theme(C["letters"] - 0.1, tpt_mute, g=0.5, mel=[(D4, 1), (F4, 1), (A4, 2), (G4, 1), (F4, 1), (E4, 2)], v=92)
for at in (C["slid"], C["sealed"], C["dried"]):
    chord(hn_stac, [D3, A3], at, 0.2, 95, 0.5, 0.2)
    tim(at, D2, 100, 0.55)
stab(C["photographed"], (D3, F3, A3), 0.95, big=True)
place(vn_trem.note(D5 - 12, 70, dur=0.8), C["photographed"] + 0.1, 0.25, 0.3, 0.5)
stab(C["soaked"], (Bb2 + 12, D3, F3), 0.7)
for k, m in enumerate([D3, E3, F3, G3, A3, Bb3, C4, D4]):  # scaletta che "rimette a posto"
    place(vn_pizz.note(m + 12, vel(95)), hum(C["slipped"] + k * 0.055), 0.45, 0.3, 0.3)
stab(C["back"], (D3, F3, A3), 0.8)

# 7 · "perfect": cadenza compiaciuta; ritorno a Londra: crescendo, silenzio, COLPO PIENO
place(bsn.note(A3, 95), C["perfect"] - 0.1, 0.5, 0.3, 0.3)
place(bsn.note(D3, 100), C["perfect"] + 0.12, 0.55, 0.3, 0.3)
chord(vc_pizz, [D3, A3], C["perfect"] + 0.12, None, 100, 0.5)
gone = C["gone"]
place(vc_trem.note(D3, 60, dur=gone - S["returned"]), S["returned"], 0.5, -0.2, 0.4)
x = vn_trem.note(Bb3 + 12, 60, dur=gone - C["came"])
place(x * np.linspace(0.3, 1, len(x))[:, None] ** 1.4, C["came"], 0.35, 0.3, 0.45)
roll(C["british2"] - 0.3, gone - 0.38, D2, 0.75)
spic_ost(S["returned"], C["british2"], g=0.4, accel=0.4, notes=(D3, E3, D3, F3))
silence(gone - 0.38, gone - 0.005)
stab(gone, (D3, F3, A3), 1.3, big=True)
chord(hn_sus, [D3, F3, A3, D4], gone + 0.02, 1.2, 105, 0.9, 0.2, 0.45)
chord(tbn_sus, [D2 + 12, A2 + 12], gone + 0.02, 1.2, 100, 0.7, -0.2, 0.4)
pad([D3, F3, A3, D4], gone + 0.05, S["telltale"] + 0.4, 0.55)
place(cb_sus.note(D2, 100, dur=1.3), gone, 0.8, 0, 0.3)

# 8 · telltale, Berlino, lo sguardo, il loop
for k, t in enumerate(np.arange(S["telltale"], S["berlin"] - 0.1, E8)):
    place(vn_pizz.note([A3, D4, F4, E4][k % 4] + 12 * (k % 8 >= 4), vel(70)), hum(t), 0.35, 0.3, 0.35)
    if k % 2 == 0:
        place(cb_pizz.note([D2, A2 - 12 + 12, F2, E2][(k // 2) % 4], vel(85)), hum(t), 0.7, -0.2, 0.2)
theme(C["telltale"], cl, g=0.45, mel=[(D4, 1), (F4, 1), (E4, 1), (Cs4, 1), (D4, 2)], pan=0.2)
place(cl.note(A3, 80), C["snooping"], 0.45, 0.3, 0.3)
place(cl.note(D4, 85), C["snooping"] + 0.18, 0.45, 0.3, 0.3)
# Berlino: ottoni gravi che marciano (oom-pah ironico)
for k, t in enumerate(np.arange(S["berlin"], S["stare"] - 0.1, BEAT)):
    place(tuba.note([D2, A2 - 12][k % 2] + 12 * 0, vel(95)), hum(t), 0.75, 0, 0.25)
    chord(tbn_stac, [F3 - 12 + 12, A3 - 12], t + E8, 0.18, 85, 0.45, -0.15)
    snare_tap(t, 55)
    snare_tap(t + E8, 40)
theme(C["read2"] - 0.05, tpt_mute, g=0.45, mel=[(A3, 1), (D4, 1), (F4, 2), (E4, 1), (D4, 1), (Cs4, 2)], v=90)
for i in range(3):
    chord(hn_stac, [D3, A3], C["every"] + i * 0.12, 0.15, 95 + i * 5, 0.45)
# "without batting an eyelash": stop, nota tenuta, pizzico finale
silence(S["stare"] - 0.06, S["stare"] + 0.02)
place(cb_sus.note(D2, 70, dur=S["loop"] - S["stare"] - 0.15, release=0.2), S["stare"] + 0.05, 0.55, 0, 0.3)
place(vc_trem.note(A2, 55, dur=S["loop"] - S["stare"] - 0.2, release=0.2), S["stare"] + 0.05, 0.35, -0.2, 0.4)
place(vn_pizz.note(D4, 110), C["eyelash4End"] + 0.05, 0.6, 0.2, 0.3)
place(vc_pizz.note(D3, 110), C["eyelash4End"] + 0.05, 0.6, -0.2, 0.3)
tim(C["eyelash4End"] + 0.05, D2, 95, 0.6)
# loop: il pizzicato furtivo riparte e si collega alla prima battuta
walk(S["loop"] + 0.1, TOTAL + 0.5, g=0.75, notes=[D2, D2, F2, D2, Ab2, G2, F2, D2], v=80)

# ------------------------------------------------------------------ MIX: riverbero (pre-delay 25 ms), bus, livellatore
wet_shift = np.zeros_like(wet)
d = int(0.025 * SR)
wet_shift[d:] = wet[:-d]
rev = Pedalboard([Reverb(room_size=0.72, damping=0.45, wet_level=1.0, dry_level=0.0, width=0.9)])
bounds = [0] + CUTS + [len(dry)]
wet_out = np.zeros_like(wet)
for s, e in zip(bounds[:-1], bounds[1:]):
    if e - s < 10 or not np.any(wet_shift[s:e]):
        continue
    y = rev(wet_shift[s:e].T.astype(np.float32), SR).T
    wet_out[s:s + len(y)] += y[: e - s]
mix = dry + wet_out * 0.55
bus = Pedalboard([HighpassFilter(32), LowShelfFilter(cutoff_frequency_hz=180, gain_db=1.5), Compressor(threshold_db=-20, ratio=2.2, attack_ms=12, release_ms=160)])
mix = bus(mix.T.astype(np.float32), SR).T.astype(np.float64)
mix = mix[:N] * GATE[:N, None]
# il loop: ultimi 0,25 s in dissolvenza veloce verso l'attacco iniziale (il primo pizzicato riparte a 0)
fo = int(0.25 * SR)
mix[-fo:] *= np.linspace(1, 0.35, fo)[:, None]

tmp = OUT.with_suffix(".raw.wav")
OUT.parent.mkdir(parents=True, exist_ok=True)
pk = np.abs(mix).max()
pcm = (np.clip(mix / pk * 0.9, -1, 1) * 32767).astype("<i2")
import wave  # noqa: E402

with wave.open(str(tmp), "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
meas = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(tmp), "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
lufs = float([ln for ln in meas.splitlines() if ln.strip().startswith("I:")][-1].split()[1])
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(tmp), "-af", f"volume={-20 - lufs:.2f}dB,alimiter=limit=0.89:level=false:latency=true", str(OUT)], check=True)
tmp.unlink()
print(f"loudness {lufs:.1f} LUFS -> -20 LUFS; scritto {OUT} ({TOTAL:.2f} s)")
