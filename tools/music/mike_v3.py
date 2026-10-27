"""Original 124 BPM score for Miracle Mike v3; see arrangement below. No ambient beds or explosive impacts."""
import bisect
import json
import pathlib
import subprocess
import sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from dsp import SR, adsr, bp, hp, lp, mtof, reverb, saw, save, sine, sweep_lp, t_axis  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[2]
CUES = json.loads((ROOT / "src" / "videos" / "mike-headless" / "data" / "cues.json").read_text())
C, S, TOTAL = CUES["C"], CUES["S"], CUES["total"]
OUT = ROOT / "public" / "videos" / "mike-v3" / "music.wav"
rng = np.random.default_rng(1943)

N = int(np.ceil(TOTAL * SR))
dry = np.zeros((N + 3 * SR, 2))
wet = np.zeros((N + 3 * SR, 2))
GATE = np.ones(N + 3 * SR)
CUTS = []
BEAT = 60 / 124  # separate, quicker original score


def place(x, at, gain=1.0, send=0.3, p=0.0):
    if x.ndim == 1:
        x = np.stack([x * np.sqrt((1 - p) / 2) * 1.414, x * np.sqrt((1 + p) / 2) * 1.414], axis=1)
    i = int(at * SR)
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


def silence(a, b, rin=0.012, rout=0.015):
    """Silenzio netto da a a b: niente (né code del riverbero) lo attraversa."""
    i0, i1 = int(round(a * SR)), int(round(b * SR))
    r0, r1 = int(rout * SR), max(1, int(rin * SR))
    GATE[i0:i1 - r1] = 0
    GATE[i0 - r0:i0] = np.minimum(GATE[i0 - r0:i0], np.linspace(1, 0, r0))
    GATE[i1 - r1:i1] = np.minimum(GATE[i1 - r1:i1], np.linspace(0, 1, r1))
    bisect.insort(CUTS, i0)


# ------------------------------------------------------------------ STRUMENTI (gli stessi di Clock Dream)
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


def tick(at, gain=0.25, low=False):
    t = t_axis(0.07)
    x = (bp(rng.standard_normal(len(t)), 900, 2600) if low else hp(rng.standard_normal(len(t)), 3800)) * np.exp(-t * 130)
    x += sine(1400 if not low else 700, t) * np.exp(-t * 300) * 0.2
    place(x, at, gain, send=0.12, p=0.25)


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


def riser(dur):
    t = t_axis(dur)
    p = t / dur
    x = sum(sine(110 * 2 ** (k + p * 1.2), t) * np.sin(np.pi * ((k + p * 1.2) / 4)) ** 2 for k in range(4))
    x = lp(x, 2200) * 0.22 + sweep_lp(hp(rng.standard_normal(len(t)), 300), 500, 6000, 1.5) * 0.25
    return x * p ** 2


def arp(notes, a, b, step, inst, gain=1.0, send=0.3, accel=0.0, pan_sw=0.3):
    """Arpeggio ciclico tra a e b (accel > 0: le note si avvicinano verso la fine)."""
    t = a
    k = 0
    while t < b - 0.02:
        place(inst(notes[k % len(notes)]), t, gain, send=send, p=pan_sw * (1 if k % 2 else -1))
        frac = (t - a) / max(b - a, 1e-6)
        t += step * (1 - accel * frac)
        k += 1


def hit(notes, at, gain=1.0, top=None, low=None, dur=1.4):
    """Colpo SENZA boato: pad con attacco secco + marimba in alto + pizzicato e basso morbido."""
    place(pad(notes, dur, att=0.02, rel=1.0, bright=1500), at, 0.9 * gain, send=0.5)
    if top is not None:
        place(marimba(top, 1.0, 1.0), at, 0.55 * gain, send=0.45)
    place(pizz(notes[0]), at, 0.8 * gain, send=0.25)
    if low is not None:
        place(bass(low, 0.6, 0.9), at, 0.6 * gain, send=0.1)


def sneak(a, b, bars, gain=1.0, ticks=True, bass_on=True, accel=0.0, tick_gain=1.0):
    """Il pizzicato furtivo in crome con l'orologio sui quarti e il basso sul battere."""
    t, k = a, 0
    while t < b - 0.05:
        bar = bars[(k // 8) % len(bars)]
        place(pizz(bar[k % 8]), t, (0.9 if k % 8 == 0 else 0.65) * gain, send=0.25, p=0.35 * (1 if k % 2 else -1))
        if ticks and k % 2 == 0:
            tick(t, (0.22 if k % 4 else 0.3) * tick_gain, low=(k % 4 == 2))
        if bass_on and k % 8 == 0:
            place(bass(bar[0] - 12, 1.1), t, 0.7 * gain, send=0.1)
        frac = (t - a) / max(b - a, 1e-6)
        t += BEAT / 2 * (1 - accel * frac)
        k += 1



# New 124 BPM original, short-form arrangement: light suspense -> astonishment ->
# investigation -> travelling-show bounce. The musical register stays out of the voice.
# The percussion here is instrumental, with no booms or cinematic sub-drops.
Am=[45,52,57,60,64]; F=[41,53,57,60,65]; Cmaj=[48,55,60,64,67]; G=[43,55,59,62,67]; Dm=[50,57,62,65,69]
BARS=[[57,64,60,64,62,64,60,64],[53,60,57,60,65,60,57,60],
      [60,67,64,67,62,67,64,67],[55,62,59,62,67,62,59,62]]

def rhythm(a,b,bars,gain=.68,step=BEAT/2):
    k=0; at=a
    while at<b-.03:
        bar=bars[(k//8)%len(bars)]; note=bar[k%8]
        # Deliberate rests avoid an incessant, mechanical arpeggio.
        if k%8 not in (3,7): place(pizz(note,.52),at,(.72 if k%4==0 else .52)*gain,send=.26,p=(-.25 if k%2==0 else .25))
        if k%8==0: place(bass(note-12,.52),at,.37*gain,send=.06)
        if k%4==2: tick(at,.13*gain,low=True)
        at+=step;k+=1

def color(chord,a,b,level=.46):
    if b>a: place(pad(chord,b-a+.35,att=.32,rel=.7,bright=850),a,level,send=.40)

def answer(notes,at):
    for i,n in enumerate(notes): place(marimba(n,.65,.72),at+i*.13,.3,send=.35,p=(i-1)*.18)

# Hook: a fast little pulse, then a half-beat of silence before the axe.
rhythm(0,.80,[BARS[0]],.82)
silence(.82,1.04)
place(pizz(57,.65),1.04,.7,send=.28)
place(bass(45,.5),1.04,.42,send=.12)
color(Am,1.08,2.6,.34)
answer([69,72,76],2.70)
rhythm(3.15,5.12,[BARS[0],BARS[1]],.68)
# Farm / morning: lighter melody, with harmonic changes rather than a loop.
rhythm(5.26,10.8,[BARS[2],BARS[1]],.66)
color(Cmaj,5.3,7.7,.28);color(F,7.8,10.7,.32)
answer([72,76],9.12)
# Eyedropper and peck: rests around the Foley; no squeaky cartoon slide.
rhythm(10.94,14.5,[BARS[0],BARS[1]],.62)
color(Am,11.0,14.4,.24)
place(marimba(69,.75,.65),13.18,.24,send=.32)
rhythm(14.68,17.70,[BARS[0]],.65)
answer([67,64],16.55)
# Neighbors and examination: brighter then shaded toward the close-up.
rhythm(17.86,20.75,[BARS[2],BARS[3]],.70)
color(Cmaj,17.9,20.6,.25)
rhythm(20.9,23.1,[BARS[0]],.55)
color(Dm,22.90,25.8,.38)
for i,n in enumerate([62,65,69,72]):place(marimba(n,.8,.7),23.08+i*.30,.28,send=.42,p=-.2+i*.13)
place(pizz(57,.6),24.44,.50,send=.25)
silence(26.23,26.42)
# The promoter: slightly brighter, syncopated major feeling with rhythmic space.
rhythm(26.42,32.42,[BARS[2],BARS[3],BARS[1]],.70)
color(Cmaj,27.2,29.5,.23)
answer([72,76],30.36)
# Harbour and growth: moving but gentle, never above the narrator.
rhythm(32.60,39.15,[BARS[1],BARS[2],BARS[3]],.64)
color(F,32.62,35.0,.25);color(Cmaj,35.1,38.9,.25)
answer([67,72,76],37.46)
# The magazine is ONE continuous scene across 41–42s: no music cut there.
color(Am,39.32,43.40,.28)
rhythm(39.40,43.42,[BARS[0],BARS[1]],.54)
place(marimba(72,.85,.60),40.26,.25,send=.4)
# Show business / wordplay, then the opening motif returns for the loop.
rhythm(43.56,48.86,[BARS[2],BARS[3]],.72)
color(Cmaj,43.60,46.0,.30);color(G,46.1,48.75,.28)
answer([64,67,72],47.95)
rhythm(49.02,TOTAL,[BARS[0]],.72)

# Reverb is reset at each deliberate silence; a single, restrained stereo room.
from pedalboard import Pedalboard, Reverb
bounds=[0]+CUTS+[len(dry)]
rev=np.zeros_like(wet)
for start,end in zip(bounds[:-1],bounds[1:]):
    if end-start>32 and np.any(wet[start:end]):
        board=Pedalboard([Reverb(room_size=.19,damping=.68,wet_level=.25,dry_level=0,width=.8)])
        block=wet[start:end].astype(np.float32).T
        rev[start:end]=board(block,SR).T
mix=(dry+rev)[:N]*GATE[:N,None]
mix[-int(.02*SR):]*=np.linspace(1,0,int(.02*SR))[:,None]
mix=hp(mix,45)
OUT.parent.mkdir(parents=True,exist_ok=True)
tmp=OUT.with_suffix('.raw.wav')
save(tmp,mix,peak=.85)
meas=subprocess.run(['ffmpeg','-hide_banner','-i',str(tmp),'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
lufs=float([ln for ln in meas.splitlines() if ln.strip().startswith('I:')][-1].split()[1])
subprocess.run(['ffmpeg','-v','error','-y','-i',str(tmp),'-af',f'volume={-28-lufs:.2f}dB,alimiter=limit=0.89:level=false',str(OUT)],check=True)
tmp.unlink()
print(f'New original score: {lufs:.1f} -> -28 LUFS',flush=True)
