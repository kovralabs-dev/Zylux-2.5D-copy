"""Piccola libreria DSP condivisa per sound design e colonna sonora procedurali (numpy/scipy)."""
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve

SR = 44100
rng = np.random.default_rng(1945)


def t_axis(sec):
    return np.arange(int(sec * SR)) / SR


def lp(x, f, order=2):
    return sosfilt(butter(order, min(f, SR / 2 - 100), "low", fs=SR, output="sos"), x, axis=0)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, "high", fs=SR, output="sos"), x, axis=0)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, min(hi, SR / 2 - 100)], "band", fs=SR, output="sos"), x, axis=0)


def sweep_lp(x, f0, f1, curve=1.0, block=512):
    """Filtro passa-basso che si apre/chiude nel tempo (a blocchi, con stato)."""
    from scipy.signal import sosfilt_zi
    out = np.zeros_like(x)
    n = len(x)
    zi = None
    for i in range(0, n, block):
        p = (i / max(n - 1, 1)) ** curve
        f = f0 * (f1 / f0) ** p
        sos = butter(2, min(f, SR / 2 - 200), "low", fs=SR, output="sos")
        if zi is None:
            zi = sosfilt_zi(sos) * 0
            if x.ndim == 2:
                zi = np.repeat(zi[:, :, None], x.shape[1], axis=2)
        seg, zi = sosfilt(sos, x[i:i + block], axis=0, zi=zi)
        out[i:i + block] = seg
    return out


def env_ar(n, a, r, hold=0.0):
    t = np.arange(n) / SR
    e = np.minimum(t / max(a, 1e-4), 1.0)
    rel_start = a + hold
    e = np.where(t > rel_start, np.exp(-(t - rel_start) * 5 / max(r, 1e-4)), e)
    return e


def adsr(n, a, d, s, r):
    """Inviluppo ADSR su n campioni; il rilascio occupa gli ultimi r secondi."""
    t = np.arange(n) / SR
    dur = n / SR
    e = np.where(t < a, t / max(a, 1e-4), np.where(t < a + d, 1 - (1 - s) * (t - a) / max(d, 1e-4), s))
    rel = np.clip((dur - t) / max(r, 1e-4), 0, 1)
    return e * rel


def reverb(x, sec=3.0, mix=0.3, seed=0, damp=4500):
    """Riverbero a convoluzione con IR di rumore decadente (stereo decorrelato)."""
    r = np.random.default_rng(seed)
    n = int(sec * SR)
    decay = np.exp(-np.linspace(0, 6.5, n))
    irs = [lp(r.standard_normal(n) * decay, damp) for _ in range(2)]
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    wet = np.stack([np.pad(fftconvolve(x[:, c], irs[c]), (0, 1))[: len(x) + n] for c in range(2)], axis=1)
    dry = np.vstack([x, np.zeros((n, 2))])
    wet *= (np.sqrt(np.mean(dry ** 2)) + 1e-9) / (np.sqrt(np.mean(wet ** 2)) + 1e-9)
    return dry * (1 - mix) + wet * mix


def pan(x, p=0.0, width=0.0):
    """Mono -> stereo (pan -1..1, width = ritardo Haas in ms)."""
    if x.ndim == 2:
        return x
    d = int(width / 1000 * SR)
    r = np.concatenate([np.zeros(d), x])[: len(x)] if d else x
    return np.stack([x * np.sqrt((1 - p) / 2) * 1.414, r * np.sqrt((1 + p) / 2) * 1.414], axis=1)


def saw(f, t, phase=0.0):
    ph = np.cumsum(np.broadcast_to(f, t.shape)) / SR + phase
    return 2 * (ph % 1) - 1


def sine(f, t, phase=0.0):
    ph = np.cumsum(np.broadcast_to(f, t.shape)) / SR + phase
    return np.sin(2 * np.pi * ph)


def rms(x):
    return float(np.sqrt(np.mean(np.square(x))) + 1e-12)


def normalize_rms(x, target_db):
    """Normalizza all'RMS desiderato (dBFS) con limitatore morbido sui picchi."""
    x = x * (10 ** (target_db / 20) / rms(x))
    return np.tanh(x * 1.1) / np.tanh(1.1)


def save(path, x, target_db=None, peak=None):
    if x.ndim == 1:
        x = pan(x)
    if target_db is not None:
        x = normalize_rms(x, target_db)
    if peak is not None:
        x = x / (np.max(np.abs(x)) + 1e-9) * peak
    x = np.clip(x, -0.999, 0.999)
    wavfile.write(path, SR, (x * 32767).astype(np.int16))
    print(f"   {path.name:24s} {len(x) / SR:6.2f}s  rms {20 * np.log10(rms(x)):6.1f} dB  peak {20 * np.log10(np.max(np.abs(x)) + 1e-9):5.1f} dB")


def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12)
