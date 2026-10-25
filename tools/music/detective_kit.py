"""Strumenti e mix per le colonne sonore "mistero / detective" (stile delle musiche dei video di storia virali su YouTube:
pianoforte verticale in minore, contrabbasso pizzicato che cammina, batteria jazz con le spazzole/bacchette leggere,
schiocchi di dita, clarinetto e fagotto staccato, archi pizzicato).

Campioni VERI: orchestra VSCO 2 CE (CC0, libs/vsco, via tools/sampler.py) e batteria Virtuosity Drums (CC0, libs/vdrums:
charleston, ride, rullante cross-stick, shaker, bonghi). Gli schiocchi di dita sono sintetizzati (rumore filtrato, niente toni).
Niente campane, triangolo, vibrafono, glockenspiel, campanaccio; niente gran cassa né boati.
"""
import glob
import os
import pathlib
import subprocess
import sys
import wave

import numpy as np
import soundfile as sf
from pedalboard import Compressor, HighpassFilter, LowShelfFilter, PeakFilter, Pedalboard, Reverb
from scipy.signal import butter, resample_poly, sosfilt

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from sampler import SR, Inst  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[2]
VD = ROOT / "libs" / "vdrums" / "Samples"


class Bus:
    """Bus stereo con mandata al riverbero e silenzi netti (GATE)."""

    def __init__(self, seconds, seed=1):
        n = int(np.ceil(seconds * SR)) + 6 * SR
        self.N = int(np.ceil(seconds * SR))
        self.dry = np.zeros((n, 2))
        self.wet = np.zeros((n, 2))
        self.gate = np.ones(n)
        self.cuts = []
        self.rng = np.random.default_rng(seed)

    def place(self, x, at, gain=1.0, pan=0.0, send=0.2):
        import bisect
        i = int(round(at * SR))
        if i < 0:
            x = x[-i:]
            i = 0
        l, r = np.sqrt((1 - pan) / 2) * 1.414, np.sqrt((1 + pan) / 2) * 1.414
        x = x * np.array([l, r])
        n = min(len(x), len(self.dry) - i)
        k = bisect.bisect_right(self.cuts, i)
        if k < len(self.cuts):
            n = min(n, self.cuts[k] - i)
        if n <= 0:
            return
        self.dry[i:i + n] += x[:n] * gain * (1 - send * 0.4)
        self.wet[i:i + n] += x[:n] * gain * send

    def silence(self, a, b, rout=0.02, rin=0.01):
        import bisect
        i0, i1 = int(round(a * SR)), int(round(b * SR))
        r0, r1 = int(rout * SR), max(1, int(rin * SR))
        self.gate[i0:i1 - r1] = 0
        self.gate[i0 - r0:i0] = np.minimum(self.gate[i0 - r0:i0], np.linspace(1, 0, r0))
        self.gate[i1 - r1:i1] = np.minimum(self.gate[i1 - r1:i1], np.linspace(0, 1, r1))
        bisect.insort(self.cuts, i0)

    def mixdown(self, room=0.42, wet_level=0.42):
        """Riverbero da club piccolo (pre-delay 18 ms), EQ e compressione di bus 'glue'."""
        d = int(0.018 * SR)
        w = np.zeros_like(self.wet)
        w[d:] = self.wet[:-d]
        rev = Pedalboard([Reverb(room_size=room, damping=0.55, wet_level=1.0, dry_level=0.0, width=0.85)])
        bounds = [0] + self.cuts + [len(self.dry)]
        out = np.zeros_like(w)
        for s, e in zip(bounds[:-1], bounds[1:]):
            if e - s < 10 or not np.any(w[s:e]):
                continue
            y = rev(w[s:e].T.astype(np.float32), SR).T
            out[s:s + len(y)] += y[: e - s]
        mix = self.dry + out * wet_level
        bus = Pedalboard([
            HighpassFilter(38),
            LowShelfFilter(cutoff_frequency_hz=160, gain_db=1.0),
            PeakFilter(cutoff_frequency_hz=420, gain_db=-1.5, q=0.8),  # meno "fango" sotto la voce
            Compressor(threshold_db=-18, ratio=2.5, attack_ms=10, release_ms=140),
        ])
        mix = bus(mix.T.astype(np.float32), SR).T.astype(np.float64)
        return mix[: self.N] * self.gate[: self.N, None]


def write_lufs(mix, out, lufs_target=-20.0):
    """Scrive il WAV normalizzato in loudness (EBU R128) con limitatore di sicurezza."""
    out = pathlib.Path(out)
    out.parent.mkdir(parents=True, exist_ok=True)
    tmp = out.with_suffix(".raw.wav")
    pk = np.abs(mix).max() + 1e-9
    pcm = (np.clip(mix / pk * 0.9, -1, 1) * 32767).astype("<i2")
    with wave.open(str(tmp), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    meas = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(tmp), "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    lufs = float([ln for ln in meas.splitlines() if ln.strip().startswith("I:")][-1].split()[1])
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(tmp), "-af", f"volume={lufs_target - lufs:.2f}dB,alimiter=limit=0.89:level=false:latency=true", str(out)], check=True)
    tmp.unlink()
    return lufs


# ------------------------------------------------------------------ BATTERIA (Virtuosity Drums, microfoni "mid")
_cache = {}


def _load(path):
    if path not in _cache:
        x, sr = sf.read(path, always_2d=True, dtype="float64")
        if x.shape[1] == 1:
            x = np.repeat(x, 2, axis=1)
        if sr != SR:
            from math import gcd
            g = gcd(SR, sr)
            x = resample_poly(x, SR // g, sr // g, axis=0)
        _cache[path] = x[:, :2]
    return _cache[path]


class Kit:
    def __init__(self, seed=3):
        self.rng = np.random.default_rng(seed)
        self.files = {}
        pats = {
            "hh_closed": "mid/hh/mid_hh_closed_vl{v}_rr*.flac", "hh_pedal": "mid/hh/mid_hh_pedal_vl{v}_rr*.flac",
            "hh_half": "mid/hh/mid_hh_half_vl{v}_rr*.flac", "ride": "mid/ride/mid_ride_ride_vl{v}_rr*.flac",
            "xstick": "mid/snare/mid_snare_crossstick_vl{v}.flac", "snare": "mid/snare/mid_snare_center_vl{v}.flac",
            "snare_muted": "mid/snare/mid_snare_muted_vl{v}.flac", "ltom": "mid/ltom/mid_ltom_center_vl{v}_rr*.flac",
        }
        for k, p in pats.items():
            layers = {}
            for f in glob.glob(str(VD / p.replace("{v}", "*"))):
                v = int(os.path.basename(f).split("_vl")[1].split("_")[0].split(".")[0])
                layers.setdefault(v, []).append(f)
            self.files[k] = layers
        self.shaker = sorted(glob.glob(str(VD / "perc/mid/shaker/*.wav")))
        self.cabasa = sorted(glob.glob(str(VD / "perc/mid/cabasa/*.wav")))
        self.bongo_h = sorted(glob.glob(str(VD / "perc/mid/bongoh/*.wav")))
        self.bongo_l = sorted(glob.glob(str(VD / "perc/mid/bongol/*.wav")))

    def hit(self, kind, vel=0.6, max_sec=1.6):
        """vel 0..1 → strato di dinamica; round robin casuale."""
        layers = self.files[kind]
        ks = sorted(layers)
        v = ks[int(np.clip(round(vel * (len(ks) - 1)), 0, len(ks) - 1))]
        f = layers[v][int(self.rng.integers(len(layers[v])))]
        x = _load(f)[: int(max_sec * SR)].copy()
        k = min(len(x), int(0.05 * SR))
        x[-k:] *= np.linspace(1, 0, k)[:, None]
        return x

    def perc(self, which, vel=0.6, max_sec=1.0):
        fs = {"shaker": self.shaker, "cabasa": self.cabasa, "bongo_h": self.bongo_h, "bongo_l": self.bongo_l}[which]
        f = fs[int(self.rng.integers(len(fs)))]
        x = _load(f)[: int(max_sec * SR)].copy() * vel
        k = min(len(x), int(0.04 * SR))
        x[-k:] *= np.linspace(1, 0, k)[:, None]
        return x


def snap(rng, vel=0.8):
    """Schiocco di dita sintetico: rumore a banda 1,5–5 kHz con attacco secchissimo + corpo breve (nessun tono)."""
    n = int(0.16 * SR)
    t = np.arange(n) / SR
    nz = rng.standard_normal(n)
    bp = butter(2, [1500, 5200], "bandpass", fs=SR, output="sos")
    crack = sosfilt(bp, nz) * np.exp(-t * 95)
    body = sosfilt(butter(2, [700, 1600], "bandpass", fs=SR, output="sos"), nz) * np.exp(-t * 60) * 0.5
    x = (crack * 1.4 + body) * vel
    x[: int(0.0008 * SR)] *= np.linspace(0, 1, int(0.0008 * SR))
    return np.stack([x * 0.9, x], axis=1) * 0.5
