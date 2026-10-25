"""Campione di 10 s dello stile "mistero / detective" (da far approvare all'utente prima della colonna sonora intera).
Re minore, 104 BPM swing. Pianoforte verticale, contrabbasso pizzicato che cammina, clarinetto, batteria jazz (ride,
charleston, cross-stick), schiocchi di dita, shaker.
Uso: .venv/bin/python tools/music/detective_sample.py → out/eyelash/campione-musica.wav
"""
import pathlib
import sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from detective_kit import ROOT, SR, Bus, Inst, Kit, snap, write_lufs  # noqa: E402

LEN = 11.9
bus = Bus(LEN, seed=7)
rng = bus.rng
kit = Kit()
BPM = 104
B = 60 / BPM          # battito
SW = 0.64             # swing: la croma "in levare" cade al 64% del battito
BAR = 4 * B

piano = Inst("UprightPiano", 2)
bass = Inst("ContrabassPizz", 8)
clar = Inst("ClarinetStac", 2)
clar_l = Inst("ClarinetSus", 0, attack=0.03)
bsn = Inst("BassoonStac", 0)


def t8(bar, eighth):
    """Tempo della croma n (0..7) della battuta, con lo swing."""
    beat, off = divmod(eighth, 2)
    return bar * BAR + beat * B + (SW * B if off else 0)


def hum(t, a=0.008):
    return t + rng.uniform(-a, a)


def v(x, j=6):
    return int(np.clip(x + rng.integers(-j, j + 1), 1, 127))


# Re minore: note MIDI
D2, E2, F2, G2, A2, Bb2, C3, Cs3 = 38, 40, 41, 43, 45, 46, 48, 49
A1 = 33
D3, E3, F3, G3, A3, Bb3, C4, Cs4 = 50, 52, 53, 55, 57, 58, 60, 61
D4, E4, F4, G4, Gs4, A4, Bb4 = 62, 64, 65, 67, 68, 69, 70

# tema (crome): [(nota, durata in crome)]
THEME = [
    [(A3, 1), (D4, 1), (F4, 1), (E4, 1), (D4, 2), (Cs4, 1), (D4, 1)],
    [(Bb3, 1), (D4, 1), (G4, 1), (F4, 1), (E4, 2), (Cs4, 1), (A3, 1)],
    [(A3, 1), (D4, 1), (F4, 1), (A4, 1), (Gs4, 1), (A4, 1), (F4, 1), (D4, 1)],
    [(E4, 1), (F4, 1), (E4, 1), (Cs4, 1), (D4, 4)],
]
WALK = [[D2, F2, A2, Bb2], [G2, Bb2, A2, Cs3], [D3, C3, A2, F2], [E2, G2, A2, Cs3]]
COMP = [[F3, A3, C4 + 1], [Bb3, D4, E4], [F3, A3, C4], [G3, Cs4, F4]]  # Dm(maj7) · Gm6 · Dm7 · A7(b13)


def melody(bar, phrase, inst, gain, pan, octave=0, art=0.55):
    k = 0
    for m, d in phrase:
        t = t8(bar, k)
        end = t8(bar, k + d) if k + d < 8 else bar * BAR + BAR
        dur = (end - t) * art
        bus.place(inst.note(m + octave, v(84), dur=max(0.08, dur)), hum(t), gain, pan, 0.28)
        k += d


# ---------------------------------------------------------------- battuta 0: il motivo da solo al pianoforte (ottave) + schiocchi
melody(0, THEME[0], piano, 0.55, 0.1, octave=12, art=0.5)
melody(0, THEME[0], piano, 0.4, -0.1, octave=0, art=0.5)
for beat in (1, 3):
    bus.place(snap(rng, 0.9), hum(0 * BAR + beat * B, 0.004), 0.9, 0.35, 0.18)
for k, m in enumerate([D2, A1, D2, A1]):  # il contrabbasso entra in punta di piedi
    bus.place(bass.note(m, v(70)), hum(k * B), 0.75, -0.15, 0.12)

# ---------------------------------------------------------------- battute 1–3 (+ ripresa): groove completo
for bar in range(1, 5):
    i = (bar - 1) % 4
    # contrabbasso che cammina (semiminime) con una croma di "spinta" prima del battere successivo
    for beat, m in enumerate(WALK[i]):
        bus.place(bass.note(m, v(96 if beat == 0 else 84)), hum(bar * BAR + beat * B), 0.95, -0.15, 0.12)
    bus.place(bass.note(WALK[(i + 1) % 4][0] - 1 if i % 2 else WALK[i][3] + 2, v(62)), hum(t8(bar, 7)), 0.5, -0.15, 0.12)
    # pianoforte: accordi corti sull'1 e sul levare del 2 (ritmo "Charleston")
    for t, vel in ((bar * BAR, 70), (t8(bar, 3), 82)):
        for m in COMP[i]:
            bus.place(piano.note(m, v(vel, 4), dur=0.16), hum(t, 0.005), 0.33, 0.25, 0.25)
    # clarinetto: il tema
    melody(bar, THEME[i], clar, 0.6, 0.3, art=0.6)
    if i == 3:
        bus.place(clar_l.note(D4, v(76), dur=0.9), t8(bar, 4), 0.45, 0.3, 0.3)
    # fagotto che risponde in punta di piedi sui levare (solo in alcune battute)
    if i in (1, 3):
        for k, m in zip((5, 7), (A2 + 12, Cs3 + 12 if i == 1 else D3 + 12)):
            bus.place(bsn.note(m - 12, v(74)), hum(t8(bar, k)), 0.4, -0.35, 0.2)
    # batteria jazz: ride swing, charleston col piede su 2 e 4, cross-stick sul 4, shaker in crome
    for beat in range(4):
        bus.place(kit.hit("ride", 0.5 if beat % 2 == 0 else 0.62), hum(bar * BAR + beat * B, 0.005), 0.38, 0.3, 0.15)
        if beat % 2 == 1:
            bus.place(kit.hit("ride", 0.35), hum(t8(bar, beat * 2 + 1), 0.005), 0.3, 0.3, 0.15)
            bus.place(kit.hit("hh_pedal", 0.6), hum(bar * BAR + beat * B, 0.004), 0.45, -0.25, 0.1)
            bus.place(snap(rng, 0.8), hum(bar * BAR + beat * B, 0.004), 0.7, 0.35, 0.18)
        if beat == 3:
            bus.place(kit.hit("xstick", 0.55), hum(bar * BAR + beat * B, 0.004), 0.55, -0.05, 0.15)
    for k in range(8):
        bus.place(kit.perc("shaker", 0.35 if k % 2 else 0.22, max_sec=0.35), hum(t8(bar, k), 0.006), 0.4, -0.4, 0.1)

mix = bus.mixdown()
fo = int(0.45 * SR)
mix[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 1.5
out = ROOT / "out" / "eyelash" / "campione-musica.wav"
l0 = write_lufs(mix, out, -16.0)
print(f"campione: {LEN:.1f} s, loudness {l0:.1f} → -16 LUFS → {out}")
