"""Effetti nuovi per il Short "Space Helmet" → public/assets/sfx/sh_*.wav
  sh_breath_in / sh_breath_out : respiro dentro il casco (soffio filtrato con le formanti della bocca + la piccola stanza
                                 del casco: prime riflessioni a 1–3 ms), niente bassi
  sh_gasp                      : il respiro profondo quando il casco si alza (più aperto, senza riflessioni)
  sh_repress                   : la pressione che sale nell'airlock (sibilo che cresce e sale di tono, 2,2 s)
  sh_gurgle                    : l'acqua che si muove nel casco (bolle piccole accordate + sciabordio)
Uso: .venv/bin/python tools/gen_sfx_space.py
"""
import pathlib
import sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from dsp import SR, bp, hp, lp, save  # noqa: E402

OUT = pathlib.Path(__file__).resolve().parents[1] / "public" / "assets" / "sfx"
rng = np.random.default_rng(7)


def t_(d):
    return np.arange(int(d * SR)) / SR


def helmet_room(x):
    """La piccola stanza del casco: prime riflessioni ravvicinate (1,3 · 2,1 · 3,4 ms) e un filo di risonanza."""
    y = x.copy()
    for ms, g in [(1.3, 0.5), (2.1, 0.35), (3.4, 0.25), (5.0, 0.12)]:
        d = int(ms * SR / 1000)
        y[d:] += x[:-d] * g
    return y


def breath(dur, rise, open_=False):
    t = t_(dur)
    k = t / dur
    env = np.sin(np.pi * np.clip(k, 0, 1)) ** (0.8 if rise else 1.4)
    if not rise:
        env = env * np.exp(-k * 1.2)
    nz = rng.standard_normal(len(t))
    # formanti della bocca: due bande che si spostano un poco durante il respiro
    f1 = 700 + 300 * k if rise else 900 - 250 * k
    blocks = 12
    seg = np.array_split(nz, blocks)
    fk = np.array_split(np.full(len(t), 1.0), blocks)
    out = []
    for i, s_ in enumerate(seg):
        c = np.mean(np.array_split(np.atleast_1d(f1), blocks)[i]) if np.ndim(f1) else f1
        out.append(bp(s_, c * 0.6, c * 1.6) * 0.8 + bp(s_, 2200, 4200) * 0.35)
    x = np.concatenate(out) * env
    x = hp(x, 180)
    return x if open_ else helmet_room(x)


def repress(dur=2.2):
    t = t_(dur)
    k = t / dur
    nz = rng.standard_normal(len(t))
    blocks = 20
    seg = np.array_split(nz, blocks)
    x = np.concatenate([bp(s_, 1200 + 3000 * (i / blocks), 3000 + 6000 * (i / blocks)) for i, s_ in enumerate(seg)])
    x *= (0.15 + 0.85 * k ** 1.6) * np.clip((dur - t) / 0.08, 0, 1)
    return hp(x, 300)


def gurgle(dur=1.2):
    t = t_(dur)
    x = np.zeros(len(t))
    for _ in range(14):
        at = rng.uniform(0, dur - 0.15)
        f0 = rng.uniform(500, 1400)
        n = int(0.09 * SR)
        tt = np.arange(n) / SR
        f = f0 * (1 + 0.6 * tt / 0.09)
        b = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 45)
        i = int(at * SR)
        x[i:i + n] += b * rng.uniform(0.3, 1)
    x += lp(rng.standard_normal(len(t)), 900) * 0.15 * np.sin(np.pi * t / dur)
    return hp(helmet_room(x), 200)


save(OUT / "sh_breath_in.wav", breath(0.75, True), target_db=-22)
save(OUT / "sh_breath_out.wav", breath(0.9, False), target_db=-22)
save(OUT / "sh_gasp.wav", breath(0.6, True, open_=True), target_db=-21)
save(OUT / "sh_repress.wav", repress(), target_db=-22)
save(OUT / "sh_gurgle.wav", gurgle(), target_db=-22)
