"""Texture "pittoriche" per gli sfondi (macchie morbide di pennello), generate una volta sola.
Output: public/assets/paint.png (scala di grigi, si usa in overlay sopra muri e pavimenti).
Uso:  .venv/bin/python tools/gen_textures.py
"""
import pathlib
import zlib
import struct

import numpy as np
from scipy.ndimage import gaussian_filter

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "assets"
OUT.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(7)

W, H = 1400, 2400
img = np.zeros((H, W))
for sigma, amp in [(90, 1.0), (35, 0.6), (12, 0.35), (3, 0.18)]:
    n = gaussian_filter(rng.standard_normal((H, W)), sigma)
    img += amp * n / (n.std() + 1e-9)
# pennellate orientate: rumore stirato in diagonale
streak = gaussian_filter(rng.standard_normal((H, W)), (2, 18))
img += 0.25 * streak / streak.std()
img = (img - img.mean()) / img.std()
g = np.clip(128 + img * 34, 0, 255).astype(np.uint8)


def png(path, gray):
    h, w = gray.shape
    raw = b"".join(b"\x00" + gray[y].tobytes() for y in range(h))
    chunk = lambda tag, data: struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
    path.write_bytes(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 0, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b""))


png(OUT / "paint.png", g)
print("scritto", OUT / "paint.png")
