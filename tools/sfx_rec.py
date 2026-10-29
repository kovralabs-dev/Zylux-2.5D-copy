"""Effetti REGISTRATI (Sonniss + Kenney, vedi tools/fetch_libs.py) → public/assets/sfx/rec/<nome>.wav

  .venv/bin/python tools/sfx_rec.py
Per ogni file: 48 kHz stereo, taglio dei silenzi, filtro sotto i 30 Hz, dissolvenza finale, loudness normalizzata
come gli effetti sintetici (picco di RMS su 100 ms = livello in dB). I file che contengono una SERIE di suoni
(es. "Briefcase, Latch, Open, Release, Close… Series") vengono divisi in eventi: nome_1, nome_2, …
I file ottenuti NON vanno su git (licenza Sonniss: niente ridistribuzione dei file grezzi): public/assets/sfx/rec/ è in .gitignore.
"""
import glob
import os
from math import gcd

import numpy as np
import soundfile as sf
from scipy.signal import butter, resample_poly, sosfilt

ROOT = os.path.join(os.path.dirname(__file__), '..')
LIB = os.path.join(ROOT, 'libs')
OUT = os.path.join(ROOT, 'public', 'assets', 'sfx', 'rec')
SR = 48000


def load(path):
    x, sr = sf.read(path, always_2d=True, dtype='float64')
    if x.shape[1] > 2:
        x = x[:, :2]
    if x.shape[1] == 1:
        x = np.repeat(x, 2, axis=1)
    if sr != SR:
        g = gcd(SR, sr)
        x = resample_poly(x, SR // g, sr // g, axis=0)
    return x


def env_db(x, win=0.01):
    m = np.abs(x).max(axis=1)
    k = int(win * SR)
    n = len(m) // k
    e = m[: n * k].reshape(n, k).max(axis=1)
    return 20 * np.log10(e + 1e-9), k


def trim(x, floor=-48, pre=0.004):
    e, k = env_db(x)
    on = np.where(e > e.max() + floor)[0]
    if not len(on):
        return x
    a = max(0, on[0] * k - int(pre * SR))
    b = min(len(x), (on[-1] + 1) * k)
    return x[a:b]


def fades(x, fi=0.002, fo=0.03):
    a, b = int(fi * SR), int(fo * SR)
    e = np.ones(len(x))
    if a:
        e[:a] = np.linspace(0, 1, a)
    if b and b < len(x):
        e[-b:] = np.minimum(e[-b:], np.linspace(1, 0, b))
    return x * e[:, None]


def win_rms_max(x, win=0.1):
    m = x.mean(axis=1)
    k = int(win * SR)
    if len(m) < k:
        return float(np.sqrt(np.mean(m ** 2)) + 1e-12)
    c = np.convolve(m ** 2, np.ones(k) / k, mode='valid')
    return float(np.sqrt(c.max()) + 1e-12)


HP = butter(2, 30, 'highpass', fs=SR, output='sos')


# metalli che "suonano" troppo in alto (catene: risonanze a ~12 kHz): passa-basso, niente suono di campanella
LP = {'chain_mv1': 6500, 'chain_mv2': 6500, 'chain_drop': 6500, 'chain_wood': 7000, 'clock_trailer': 6000, 'slosh': 9000}


# REGOLA DELL'UTENTE: niente suoni "tipo esplosione" (il WHOOMP grave del lampo del Demon Core): boati, sub-drop,
# impatti da trailer con la coda grave. boom_score misura quanta energia sta sotto i 90 Hz e quanto dura la coda grave:
# sopra la soglia il file viene SCARTATO, qualunque sia il nome.
LOW = butter(4, 90, 'lowpass', fs=SR, output='sos')
HP_WH = butter(2, 110, 'highpass', fs=SR, output='sos')


def boom_score(x):
    m = x.mean(axis=1)
    low = sosfilt(LOW, m)
    ratio = float(np.sum(low ** 2) / (np.sum(m ** 2) + 1e-12))
    e = np.abs(low)
    if e.max() < 1e-4:
        return ratio, 0.0
    tail = float(np.where(e > e.max() * 0.1)[0][-1] / SR)
    return ratio, tail


def is_boom(x):
    ratio, tail = boom_score(x)
    return ratio > 0.4 and tail > 0.5


def save(name, x, loud_db, max_sec=None, fo=0.03):
    x = sosfilt(HP, x, axis=0)
    if name.startswith(('wh_', 'rise', 'pap_')):  # whoosh, riser e carta senza rombo grave
        x = sosfilt(HP_WH, x, axis=0)
    base = name.rsplit('_', 1)[0] if name.rsplit('_', 1)[-1].isdigit() and name not in LP else name
    if base in LP:
        x = sosfilt(butter(4, LP[base], 'lowpass', fs=SR, output='sos'), x, axis=0)
    if base in EXTRA_HP:
        x = sosfilt(butter(2, EXTRA_HP[base], 'highpass', fs=SR, output='sos'), x, axis=0)
    x = trim(x)
    if max_sec and len(x) > max_sec * SR:
        x = x[: int(max_sec * SR)]
        fo = max(fo, 0.12)
    x = fades(x, fo=fo)
    if is_boom(x):
        print(f'  SCARTATO (boato/esplosione): {name}')
        return 0.0
    x = x * (10 ** (loud_db / 20) / win_rms_max(x))
    pk = np.abs(x).max()
    if pk > 0.98:
        x = x * 0.98 / pk
    sf.write(os.path.join(OUT, name + '.wav'), x.astype(np.float32), SR, subtype='FLOAT')
    return len(x) / SR


def split(x, floor=-30, gap=0.12, tail_db=-45, min_len=0.06):
    """Divide una serie in eventi: zone sopra (picco + floor), unite se distanti meno di gap s."""
    e, k = env_db(x)
    thr = e.max() + floor
    act = e > thr
    ev, i = [], 0
    while i < len(act):
        if act[i]:
            j = i
            while j < len(act) and (act[j] or (j + int(gap * SR / k) < len(act) and act[j:j + int(gap * SR / k)].any())):
                j += 1
            ev.append([i, j])
            i = j
        else:
            i += 1
    out = []
    for n, (a, b) in enumerate(ev):
        nxt = ev[n + 1][0] if n + 1 < len(ev) else len(e)
        t = b
        while t < nxt and e[t] > e.max() + tail_db:
            t += 1
        if (t - a) * k >= min_len * SR:
            out.append(x[max(0, a * k - int(0.005 * SR)): min(len(x), t * k)])
    return out


# nome → (file, loudness dB, durata max s, serie?)
S = lambda a: os.path.join(LIB, 'sonniss', a + '.wav')
K = lambda pat: sorted(glob.glob(os.path.join(LIB, 'kenney', '**', pat), recursive=True))

ONE = {
    # whoosh e passaggi
    'wh_slide1': (-19, 2.2), 'wh_slide2': (-19, 2.6), 'wh_slide3': (-19, 3.0), 'wh_fast': (-18, 1.6), 'wh_swish': (-18, 1.6),
    'wh_swirl': (-18, 1.2), 'wh_pang': (-18, 1.6), 'wh_glow': (-19, 2.4), 'wh_craft': (-19, 2.6), 'wh_air': (-19, 1.3),
    'wh_cine': (-18, 1.7), 'wh_trailer': (-18, 3.5), 'wh_woosh17': (-18, 1.5),
    'wh_woosh20': (-18, 1.4), 'wh_stick': (-19, 1.6),
    # NIENTE boati/esplosioni (richiesta dell'utente): esclusi boom1-4, boom_hit, hit_dramatic, hit_smash, hit_bz, hit_punch,
    # hit_metal, hit_low, braam, stinger_low, stinger_string, wh_hit1, wh_hit2, sub_creak, rise1. Solo riser.
    'rise2': (-19, 12), 'rise3': (-18, 2), 'rise_str': (-19, 10),
    # carta
    'pap_grab': (-21, 1.6), 'pap_rustle': (-21, 2), 'pap_light': (-21, 1.1), 'pap_flip': (-21, 1.1), 'pap_slide': (-20, 1.3),
    'pap_turn': (-21, 1.1), 'pap_move': (-21, 1.0),
    # metallo, valigetta, catena
    'clasp': (-20, 1.2), 'chain_mv1': (-20, 2), 'chain_mv2': (-20, 1.7), 'chain_drop': (-19, 2.1),
    # fotocamera
    'cam_shutter': (-19, 0.8), 'cam_minolta': (-19, 0.7), 'cam_flash': (-20, 0.6), 'tr_shutter1': (-18, 1.3), 'tr_shutter2': (-18, 1.6),
    # acqua
    'splash_big': (-17, 5), 'splash_small': (-19, 1.9), 'splash_drop': (-19, 1.4), 'waves': (-21, 6.4), 'uw_bubbles': (-21, 4),
    'uw_splash': (-18, 3.8), 'drip': (-21, 0.3), 'slosh': (-20, 2.8), 'pour': (-21, 4),
    # stanza, ufficio
    'door_open': (-20, 0.8), 'door_close': (-19, 0.7), 'drawer': (-19, 1.1), 'switch': (-20, 0.3), 'desk_scrape': (-20, 2),
    'clock_tick': (-21, 1.0), 'clock_loop': (-22, 3.7), 'clock_trailer': (-18, 8),
    # NON usare: k_creak (cigolio a 2,3 kHz), wh_pang (fischio a 2,9 kHz)
    'uw_motion': (-21, 6),
    # Short "Mailed May" (1914): treno a vapore, pulcini, ufficio postale, comici
    'steam_ride': (-20, 8), 'steam_whistle': (-19, 2.6), 'chicks': (-21, 2.6), 'chicks_b': (-21, 1.4), 'xylo_tiptoe': (-21, 3.3),
    'xylo_gliss': (-20, 1.4), 'coins_count': (-21, 3.0), 'coins_drop': (-20, 1.0), 'coins_jingle': (-22, 1.6), 'knock': (-19, 1.4),
    'kiss': (-23, 0.5), 'box_impact': (-19, 0.7), 'box_slide': (-21, 2.0), 'book_page': (-21, 1.0), 'quill_write': (-23, 2.4),
    'pen_write': (-23, 1.3),
}
# file sorgente diverso dal nome, inizio (s) dentro il file e passa-alto extra (Hz) per alcuni effetti
SRC = {'chicks_b': 'chicks'}
START = {'steam_whistle': 2.0, 'chicks': 7.0, 'chicks_b': 1.7}
EXTRA_HP = {'knock': 140, 'box_impact': 120}
SERIES = {  # file con più suoni: (loudness, durata max per evento, soglia)
    'briefcase': (-20, 1.6, -30), 'pap_seq': (-21, 1.4, -28), 'pap_shuffle': (-21, 1.6, -26), 'chain_wood': (-20, 1.6, -26),
    'cam_old': (-19, 1.0, -26), 'cam_advance': (-20, 1.2, -26), 'typewriter': (-21, 1.5, -24), 'hatch': (-18, 2.4, -26),
    'splash_dive': (-17, 4, -26),
    'goofy_spring': (-20, 2.4, -30), 'toy_pop': (-20, 0.6, -26), 'slide_whistle': (-20, 2.4, -30), 'hole_punch': (-20, 0.8, -26),
}
KENNEY = {  # nome: (schema file, loudness)
    'k_cardslide': ('card-slide-*.ogg', -21), 'k_bookflip': ('bookFlip*.ogg', -21), 'k_cloth': ('cloth*.ogg', -22),
    'k_latch': ('metalLatch*.ogg', -20), 'k_metalclick': ('metalClick*.ogg', -20), 'k_step_wood': ('footstep_wood_*.ogg', -23),
    'k_door_open': ('doorOpen_*.ogg', -20), 'k_door_close': ('doorClose_*.ogg', -20), 'k_drop_leather': ('dropLeather*.ogg', -20),
    'k_leather': ('handleSmallLeather*.ogg', -21), 'k_creak': ('creak*.ogg', -21), 'k_card_place': ('card-place-*.ogg', -21),
    'k_punch': ('impactPunch_medium_*.ogg', -18), 'k_soft': ('impactSoft_medium_*.ogg', -19), 'k_wood': ('impactWood_light_*.ogg', -19),
    'k_plate': ('impactPlate_light_*.ogg', -20),
}

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for f in glob.glob(os.path.join(OUT, '*.wav')):
        os.remove(f)
    for name, (db, mx) in ONE.items():
        x = load(S(SRC.get(name, name)))
        if name in START:
            x = x[int(START[name] * SR):]
        d = save(name, x, db, mx)
        if d:
            print(f'{name:16s} {d:5.2f} s')
    d = save('rise2s', load(S('rise2'))[: int(3.6 * SR)], -19, 3.6, fo=0.25)
    print(f'rise2s           {d:5.2f} s')
    for name, (db, mx, fl) in SERIES.items():
        ev = split(load(S(name)), floor=fl)
        for i, e in enumerate(ev[:12]):
            save(f'{name}_{i + 1}', e, db, mx)
        print(f'{name:16s} {len(ev)} eventi: ' + ' '.join(f'{len(e) / SR:.2f}' for e in ev[:12]))
    for name, (pat, db) in KENNEY.items():
        fs = K(pat)
        for i, f in enumerate(fs):
            save(f'{name}_{i + 1}', load(f), db)
        print(f'{name:16s} {len(fs)} varianti')
