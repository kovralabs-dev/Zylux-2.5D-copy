"""Shared warm synthesis palette from the accepted early-Short sound design.
No score, samples or side effects are imported from another video.
"""
import numpy as np
from dsp import SR,adsr,bp,hp,lp,mtof,saw,sine,t_axis
rng=np.random.default_rng(19450910)
_cache={}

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

def marimba(m, dur=0.9, vel=1.0):
    t = t_axis(dur)
    f = mtof(m)
    x = sine(f, t) * np.exp(-t * 6) + 0.3 * sine(f * 4, t) * np.exp(-t * 28) + 0.08 * sine(f * 9.9, t) * np.exp(-t * 60)
    x += lp(rng.standard_normal(len(t)), 2000) * np.exp(-t * 200) * 0.05
    return x * np.minimum(t / 0.002, 1) * vel * 0.5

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
