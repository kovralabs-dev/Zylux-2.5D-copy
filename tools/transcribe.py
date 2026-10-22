"""Trascrive la voce di uno Short con timestamp per parola (faster-whisper).
Le parole riconosciute vengono riallineate al testo di src/videos/<id>/script.txt (ortografia e punteggiatura dello script).
Input:  public/videos/<id>/voice.wav
Output: src/videos/<id>/data/words.json -> [{t, s, e}]
Uso:   .venv/bin/python tools/transcribe.py <id>
"""
import difflib
import json
import pathlib
import re
import subprocess
import sys

import numpy as np
from faster_whisper import WhisperModel

ROOT = pathlib.Path(__file__).resolve().parents[1]
VID = sys.argv[1]
VOICE = ROOT / "public" / "videos" / VID / "voice.wav"
SCRIPT = ROOT / "src" / "videos" / VID / "script.txt"
OUT = ROOT / "src" / "videos" / VID / "data" / "words.json"

norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower().replace("’", "'"))

pcm = subprocess.run(
    ["ffmpeg", "-v", "error", "-i", str(VOICE), "-f", "s16le", "-ac", "1", "-ar", "16000", "-"],
    capture_output=True, check=True,
).stdout
audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768.0
model = WhisperModel("small.en", device="cpu", compute_type="int8")
script_text = SCRIPT.read_text()
# niente prompt con lo script: con il prompt whisper a volte salta intere frasi (successo in window-fall);
# l'allineamento qui sotto corregge comunque la grafia dei nomi
segments, _ = model.transcribe(audio, word_timestamps=True, beam_size=5, condition_on_previous_text=False)
heard = [(w.word.strip(), w.start, w.end) for seg in segments for w in seg.words]

# allineamento script <-> audio: ogni parola dello script prende i tempi della parola sentita corrispondente
script_words = script_text.split()
a = [norm(w) for w in script_words]
b = [norm(h[0]) for h in heard]
times = [None] * len(script_words)
for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
    if tag == "equal" or (tag == "replace" and i2 - i1 == j2 - j1):
        for k in range(i2 - i1):
            times[i1 + k] = (heard[j1 + k][1], heard[j1 + k][2])
    elif tag == "replace":  # numero diverso di parole: distribuisce l'intervallo
        s, e = heard[j1][1], heard[j2 - 1][2]
        n = i2 - i1
        for k in range(n):
            times[i1 + k] = (s + (e - s) * k / n, s + (e - s) * (k + 1) / n)
# parole mancanti: interpolate tra le vicine
for i, tm in enumerate(times):
    if tm is None:
        prev = next((times[j][1] for j in range(i - 1, -1, -1) if times[j]), 0.0)
        nxt = next((times[j][0] for j in range(i + 1, len(times)) if times[j]), prev + 0.3)
        times[i] = (prev, max(prev + 0.05, min(nxt, prev + 0.3)))
        print("interpolata:", script_words[i])

words = [{"t": w, "s": round(s, 3), "e": round(e, 3)} for w, (s, e) in zip(script_words, times)]
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps(words, ensure_ascii=False, indent=1))
# durata della voce (il video dura quanto la voce)
(OUT.parent / "meta.json").write_text(json.dumps({"duration": round(len(audio) / 16000, 3), "estimated": False}))
print("sentite:", " ".join(h[0] for h in heard))
print(f"scritto {OUT} ({len(words)} parole)")
