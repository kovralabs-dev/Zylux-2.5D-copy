# Miracle Mike

1080 × 1920, 30 fps, 1504 frames (50.13 seconds). The supplied final voice is
kept without cuts, time stretching or pitch changes. Only 13.33 ms of padding
is required to end on a full frame. Verified word starts were restored from
the original faster-whisper alignment; word ends use conservative intervals.

25 shots, five settings, three object transitions (feather/ticket/curtain),
one paper-stage 3D crane. Shared round-headed human cast and new reusable
silver-laced Wyandotte. Linear foot stance matches chickenX world travel.
All motion is deterministic. The last frame is identical to the first,
including captions and grain. The final phrase loops into the hook.

Original B-flat major music at 118 BPM, with plucks, FM wooden bars, reed and
soft organ, about 10 dB below the voice. Word ducking and post-reverb gates.
Original synthesized foley, no external recordings or ambient beds.

## Rebuild

Copy the supplied voice from `originale/voce-originale.wav` in the delivered
CapCut package to `public/videos/mike-headless/voice.wav` before rebuilding.
The WAV is included there unchanged (SHA-256
`1c00b864bc6f9d752d8993aecd6ce9c36c6856e41c03be71c6723f394d24a311`).

```bash
npm ci
python3 -m venv --system-site-packages .venv
.venv/bin/pip install numpy scipy soundfile pedalboard
node tools/export_cues.mjs mike-headless
.venv/bin/python tools/music/mike_headless.py
.venv/bin/python tools/gen_sfx_mike.py
node tools/export_audio_plan.mjs mike-headless
.venv/bin/python tools/stems.py mike-headless
npx remotion render src/index.ts mike-headless out/mike-headless/mike-headless-video.mkv --codec=h264 --crf=18 --concurrency=4 --muted --props='{"stills":true}'
sh tools/remux.sh mike-headless
.venv/bin/python tools/stems.py mike-headless
node tools/covers.mjs mike-headless
```

For containers denying interface enumeration, prepend
`node --import ./tools/loopback-runtime.mjs` to Node scripts. For Remotion,
use the same prefix then `node_modules/@remotion/cli/remotion-cli.js`.
This fallback uses loopback only, without changing network routing.

## Sources and dramatization

- https://www.miketheheadlesschicken.org/about
- https://www.guinnessworldrecords.com/world-records/74471-longest-surviving-headless-chicken
- https://www.guinnessworldrecords.com/news/2024/2/the-unbelievable-tale-of-the-chicken-that-lived-headless-for-over-a-year-764825
- https://www.scientificamerican.com/blog/running-ponies/meet-miracle-mike-the-chicken-who-lived-for-18-months-without-his-head/

The 1945 Colorado accident, feeding, pecking attempt, Utah examination,
preserved brain tissue, tour, 25-cent admission, Long Beach sailors,
continued growth, Life appearance and 18-month survival follow these accounts.
Reactions, costumes, bow tie and sets are stylized dramatizations. The Life
page is an illustrated reconstruction, not a historical magazine cover.
The brain diagram is simplified. No generated images or archival clips.

## Final checks

TypeScript passes. All 25 shots were inspected before rendering. Frame zero
and frame 1503 match exactly before video compression. The final H.264/AAC
MP4 decodes fully: 1504 frames, 1080×1920, 30 fps, 50.133333 seconds.
AAC loudness measures -14.2 LUFS integrated, -2.0 dBTP. Every CapCut stem
starts at zero and lasts 50.133333 seconds. Original voice bytes match.
