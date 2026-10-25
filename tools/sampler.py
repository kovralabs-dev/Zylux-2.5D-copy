"""Campionatore SFZ per le colonne sonore: suona gli strumenti VERI dell'orchestra VSCO 2 CE (CC0, libs/vsco).

  from sampler import Inst
  vln = Inst('ViolinEnsSpic')                    # file SFZ senza estensione (articolazione nel nome)
  x = vln.note(62, vel=90, dur=0.25)             # array (n, 2) a 48 kHz, con coda di rilascio naturale

Supporta il sottoinsieme SFZ usato da VSCO: <control> default_path, <global>/<group>/<region> con sample, lokey/hikey,
pitch_keycenter, lovel/hivel, volume, tune, seq_length/seq_position (round robin), lorand/hirand (variante casuale),
ampeg_attack/ampeg_release. Trasposizione per ricampionamento polifase (alta qualità), dentro ±(distanza tra i campioni).
"""
import os
import re
from fractions import Fraction

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

SR = 48000
VSCO = os.path.join(os.path.dirname(__file__), '..', 'libs', 'vsco')
_samples = {}


def _parse(path):
    text = open(path, encoding='utf-8', errors='ignore').read()
    text = re.sub(r'//[^\n]*', '', text)
    ctl, glob, grp = {}, {}, {}
    regions, cur, where = [], None, None
    for line in text.splitlines():
        line = line.strip()
        if not line:
            continue
        for tok in re.split(r'(<\w+>)', line):
            tok = tok.strip()
            if not tok:
                continue
            if tok.startswith('<'):
                where = tok[1:-1]
                if where == 'group':
                    grp = {}
                elif where == 'region':
                    cur = {}
                    regions.append((cur, grp))
                continue
            for k, v in re.findall(r'(\w+)=(.*?)(?=\s+\w+=|$)', tok):
                d = {'control': ctl, 'global': glob, 'group': grp, 'region': cur}.get(where, glob)
                d[k] = v.strip()
    out = []
    for r, g in regions:
        o = {**glob, **g, **r}
        o['sample'] = os.path.join(ctl.get('default_path', ''), o['sample']).replace('\\', '/')
        out.append(o)
    return out


def _load(rel):
    if rel not in _samples:
        x, sr = sf.read(os.path.join(VSCO, rel), always_2d=True, dtype='float32')
        if x.shape[1] == 1:
            x = np.repeat(x, 2, axis=1)
        _samples[rel] = (x[:, :2], sr)
    return _samples[rel]


class Inst:
    def __init__(self, sfz, gain_db=0.0, attack=None, release=None, seed=0):
        self.name = sfz
        self.regions = _parse(os.path.join(VSCO, sfz + '.sfz'))
        for r in self.regions:
            for k in ('lokey', 'hikey', 'pitch_keycenter', 'lovel', 'hivel', 'seq_length', 'seq_position'):
                if k in r:
                    r[k] = int(float(r[k]))
            for k in ('volume', 'tune', 'lorand', 'hirand', 'ampeg_attack', 'ampeg_release'):
                if k in r:
                    r[k] = float(r[k])
        self.gain = 10 ** (gain_db / 20)
        self.attack, self.release = attack, release
        self.rr = {}
        self.rng = np.random.default_rng(seed)
        self.keys = sorted({k for r in self.regions for k in range(r['lokey'], r['hikey'] + 1)})

    def _pick(self, m, vel):
        c = [r for r in self.regions if r['lokey'] <= m <= r['hikey'] and r.get('lovel', 0) <= vel <= r.get('hivel', 127)]
        if not c:  # fuori estensione: la regione più vicina (trasposta)
            near = min(self.regions, key=lambda r: min(abs(m - r['lokey']), abs(m - r['hikey'])) * 200
                       + (0 if r.get('lovel', 0) <= vel <= r.get('hivel', 127) else 1))
            c = [r for r in self.regions if r['sample'] == near['sample']] or [near]
            c = [r for r in self.regions if r.get('pitch_keycenter') == near.get('pitch_keycenter')
                 and r.get('lovel', 0) <= vel <= r.get('hivel', 127)] or [near]
        seq = [r for r in c if 'seq_length' in r]
        if seq:
            L = seq[0]['seq_length']
            k = self.rr.get((m, vel // 32), 0)
            self.rr[(m, vel // 32)] = k + 1
            pos = k % L + 1
            c = [r for r in seq if r.get('seq_position', 1) == pos] or seq
        if any('lorand' in r for r in c):
            u = self.rng.random()
            cc = [r for r in c if r.get('lorand', 0) <= u < r.get('hirand', 1)]
            c = cc or c
        return c[int(self.rng.integers(len(c)))]

    def note(self, m, vel=90, dur=None, max_sec=6.0, attack=None, release=None):
        """Nota MIDI m. dur=None: il campione suona fino in fondo (pizzicato, colpi), al massimo max_sec."""
        vel = int(np.clip(vel, 1, 127))
        r = self._pick(m, vel)
        x, sr = _load(r['sample'])
        ratio = 2 ** ((m - r.get('pitch_keycenter', m) + r.get('tune', 0) / 100) / 12)
        rel = release if release is not None else (self.release if self.release is not None else min(r.get('ampeg_release', 0.3), 1.2))
        att = attack if attack is not None else (self.attack if self.attack is not None else r.get('ampeg_attack', 0.002))
        want = (max_sec if dur is None else dur + rel) + 0.05
        need = int(want * sr * ratio) + 64
        x = x[:need]
        f = Fraction(SR / sr / ratio).limit_denominator(240)
        y = resample_poly(x, f.numerator, f.denominator, axis=0) if f != 1 else x.copy()
        n_out = len(y)
        env = np.ones(n_out)
        a = max(1, int(att * SR))
        env[:a] = np.linspace(0, 1, a) if a < n_out else 1
        end = n_out if dur is None else min(n_out, int(dur * SR))
        rl = max(1, int(rel * SR))
        tail = np.exp(-np.linspace(0, 5, rl)) if dur is not None else np.linspace(1, 0, min(rl, n_out))
        if dur is None:  # coda naturale; solo una dissolvenza alla fine del pezzo letto
            k = min(len(tail), n_out)
            env[n_out - k:] *= tail[-k:] if k else 1
            y = y * env[:, None]
        else:
            y = y[:end + rl] * 1.0
            env = env[:len(y)]
            k = len(y) - end
            if k > 0:
                env[end:] *= tail[:k]
            y = y * env[:, None]
        g = self.gain * 10 ** (r.get('volume', 0) / 20) * (vel / 127) ** 1.3
        return (y * g).astype(np.float64)
