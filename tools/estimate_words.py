"""Tempi STIMATI delle parole di uno Short, per lavorare prima che arrivi la voce vera.
~3,6 parole al secondo, pause su virgole, punti e puntini; scrive anche una voce muta della stessa durata.
Quando arriva il WAV dell'utente: tools/transcribe.py <id> sostituisce tutto e i cue si riallineano da soli.

Uso:  .venv/bin/python tools/estimate_words.py <id>
"""
import json
import pathlib
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
VID = sys.argv[1]
text = (ROOT / "src" / "videos" / VID / "script.txt").read_text().split()
t = 0.25
words = []
for w in text:
    dur = 0.12 + 0.045 * len(w.strip('.,:;?!…"'))
    words.append({"t": w, "s": round(t, 3), "e": round(t + dur, 3)})
    t += dur
    if w.endswith("…"):
        t += 0.45
    elif w[-1] in ".?!":
        t += 0.3
    elif w[-1] in ",:;":
        t += 0.12
total = round(t + 0.35, 2)
out = ROOT / "src" / "videos" / VID / "data" / "words.json"
out.write_text(json.dumps(words, ensure_ascii=False, indent=1))
(out.parent / "meta.json").write_text(json.dumps({"duration": total, "estimated": True}))
voice = ROOT / "public" / "videos" / VID / "voice.wav"
if not voice.exists() or "--force" in sys.argv:
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", str(total), str(voice)], check=True)
print(f"{len(words)} parole, durata stimata {total} s (voce muta provvisoria: {voice})")
