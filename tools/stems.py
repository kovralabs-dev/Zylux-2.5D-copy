"""Tracce separate di uno Short per il montaggio in CapCut (o altro editor).
Ricostruisce lo stesso mix di src/videos/<id>/Soundtrack.tsx (piano esportato da tools/export_audio_plan.mjs)
ma su file distinti, tutti lunghi quanto il video e allineati a 0:00: basta metterli tutti all'inizio della timeline.
Stesso equilibrio del video finito; il guadagno è il più alto possibile senza clipping (picchi a -1 dBFS).

Uso:  node tools/export_audio_plan.mjs <id> && .venv/bin/python tools/stems.py <id>
Output: out/<id>/capcut/ (+ video senza audio se out/<id>/<id>-short.mp4 o -youtube.mp4 esiste) e out/<id>/<id>-capcut.zip
(video lunghi oltre 3 minuti: tracce MP3 320k nello zip, video senza audio a parte se lo zip supererebbe 390 MB)
"""
import json
import pathlib
import subprocess
import sys

import numpy as np

ROOT = pathlib.Path(__file__).resolve().parents[1]
VID = sys.argv[1]
PUB = ROOT / "public"
OUT = ROOT / "out" / VID / "capcut"
OUT.mkdir(parents=True, exist_ok=True)
plan = json.loads((ROOT / "out" / VID / "audio-plan.json").read_text())
SR = 48000
FPS = plan["fps"]
N = int(round(plan["total"] * SR))


def load(rel):
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", str(PUB / rel), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(pcm, np.float32).reshape(-1, 2).astype(np.float64)


def put(buf, x, at, g=1.0):
    i = int(round(at * FPS)) * SR // FPS  # le Sequence di Remotion partono a fotogramma intero
    n = min(len(x), N - i)
    if n > 0:
        buf[i:i + n] += x[:n] * g


def loop_bed(rel, a, b, level, fade):
    x = load(rel)
    buf = np.zeros((N, 2))
    i0 = int(round(a * FPS)) * SR // FPS
    i1 = min(N, int(round(b * FPS)) * SR // FPS)
    reps = np.tile(x, ((i1 - i0) // len(x) + 1, 1))[: i1 - i0]
    sec = (np.arange(i0, i1) / SR)
    env = level * np.minimum(np.clip((sec - a) / fade, 0, 1), np.clip((b - sec) / fade, 0, 1))
    buf[i0:i1] = reps * env[:, None]
    return buf


TRANS = {"whoosh", "whoosh_deep", "swish", "reverse", "scan", "whoosh2_short", "whoosh2_mid", "whoosh2_long", "whip2", "crane_up", "orbit", "page_flip", "head_dive", "dolly_zoom",
         "scroll_unroll"}
IMPACT = {"hit_soft", "hit", "subdrop", "flash", "chain", "kachunk", "clunk", "glitch", "punch2", "glass_crack", "stone_kick",
          "gavel_slam", "gavel_tap", "seal_stamp", "bars_shut", "door_slam",
          "stamp_slam", "boom_sting", "boom_far", "boom_near", "fist_slam", "metal_thud", "hatch_clang", "heavy_door", "record_scratch", "heartbeat"}
stems = {k: np.zeros((N, 2)) for k in ("voce", "musica", "sfx_transizioni", "sfx_impatti", "sfx_oggetti", "ambiente")}

put(stems["voce"], load(plan["voice"]), 0)
music = load(plan["music"])[:N]
duck = np.array(plan["duck"])
fr = np.minimum((np.arange(len(music)) * FPS) // SR, len(duck) - 1).astype(int)
put(stems["musica"], music * (plan["musicLevel"] * (1 - (1 - plan["duckTo"]) * duck[fr]))[:, None], 0)
cache = {}
for h in plan["hits"]:
    if h["at"] >= plan["total"] - 0.05:
        continue
    name = pathlib.Path(h["src"]).stem
    cache.setdefault(h["src"], load(h["src"]))
    # effetti registrati (public/assets/sfx/rec): whoosh/riser = transizioni, colpi/boati/braam = impatti
    rec_tr = name.startswith(("wh_", "tr_", "rise", "ew_dust", "ew_wheat", "ew_feathers", "nb_flag", "nb_hat", "nb_burrow", "nb_ink", "nb_cage_slam", "nb_magic"))
    rec_imp = name.startswith(("boom", "hit_", "braam", "stinger", "k_punch", "k_soft"))
    cat = "sfx_transizioni" if name in TRANS or rec_tr else "sfx_impatti" if name in IMPACT or rec_imp else "sfx_oggetti"
    x = cache[h["src"]]
    if h.get("dur"):  # effetto accorciato (Sequence con durationInFrames nel Soundtrack) con dissolvenza finale
        n = int(round(h["dur"] * FPS)) * SR // FPS
        x = x[:n].copy()
        fd = int(min(0.3, h["dur"] / 3) * SR)
        x[len(x) - fd:] *= np.linspace(1, 0, fd)[:, None][-len(x[len(x) - fd:]):]
    put(stems[cat], x, max(0.0, h["at"]), h["vol"])
for b in plan["beds"]:
    stems["ambiente"] += loop_bed(b["src"], b["a"], b["b"], b["level"], b["fade"])

mix = sum(stems.values())
tmp = OUT / "_mix.wav"


def write(path, x):
    pcm = (np.clip(x, -1, 1) * 32767).astype("<i2").tobytes()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-", str(path)], input=pcm, check=True)


def lufs(path):
    err = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(path), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    lines = [ln.split() for ln in err.splitlines() if ln.strip().startswith(("I:", "Peak:"))]
    return float(lines[-2][1]), float(lines[-1][1])


write(tmp, mix)
i_mix, _ = lufs(tmp)
# stesso guadagno del master (-14 LUFS), ma senza clipping: nessun file supera -1 dBFS di picco
peak = max(np.abs(x).max() for x in [mix, *stems.values()])
gain = min(10 ** ((-14 - i_mix) / 20), 10 ** (-1 / 20) / peak)
tmp.unlink()
# via le tracce di un giro precedente; quelle vuote (es. niente ambienti: all'utente non piacciono) non vengono scritte
for old in OUT.glob("*.wav"):
    old.unlink()
write(OUT / "mix_completo_riferimento.wav", mix * gain)
for k, (name, x) in enumerate((kv for kv in stems.items() if np.abs(kv[1]).max() > 1e-6), start=1):
    write(OUT / f"{k}_{name}.wav", x * gain)
print(f"mix {i_mix:.1f} LUFS -> guadagno {20 * np.log10(gain):+.1f} dB")
for f in sorted(OUT.glob("*.wav")):
    i, pk = lufs(f)
    print(f"  {f.name:32s} {i:6.1f} LUFS  picco {pk:5.1f} dBFS")

# video lunghi: tracce in MP3 320k (le WAV di 8 minuti superano il limite d'invio di 400 MB) e video senza audio a parte se non ci sta
LONG = plan["total"] > 180
video = next((v for v in (ROOT / "out" / VID / f"{VID}-youtube.mp4", ROOT / "out" / VID / f"{VID}-short.mp4") if v.exists()), None)
zipf = ROOT / "out" / VID / f"{VID}-capcut.zip"
zipf.unlink(missing_ok=True)
if not LONG:
    if video:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-an", "-c:v", "copy", str(OUT / "0_video_senza_audio.mp4")], check=True)
    subprocess.run(["zip", "-q", "-0", "-j", str(zipf), *sorted(str(f) for f in OUT.iterdir())], check=True)
else:
    Z = ROOT / "out" / VID / "capcut_mp3"
    Z.mkdir(exist_ok=True)
    for old in Z.iterdir():
        old.unlink()
    for f in sorted(OUT.glob("*.wav")):
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(f), "-c:a", "libmp3lame", "-b:a", "320k", str(Z / (f.stem + ".mp3"))], check=True)
    files = sorted(str(f) for f in Z.iterdir())
    if video:
        vo = ROOT / "out" / VID / f"{VID}-video-senza-audio.mp4"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-an", "-c:v", "copy", str(vo)], check=True)
        if sum(pathlib.Path(f).stat().st_size for f in files) + vo.stat().st_size < 390e6:
            files.append(str(vo))
        else:
            print("video senza audio troppo grande per lo zip: si invia a parte ->", vo)
    subprocess.run(["zip", "-q", "-0", "-j", str(zipf), *files], check=True)
print("pacchetto CapCut:", zipf, f"{zipf.stat().st_size / 1e6:.0f} MB")
