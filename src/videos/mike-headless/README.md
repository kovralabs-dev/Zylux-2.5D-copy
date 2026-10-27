# Miracle Mike — revision 2

1080 × 1920, 30 fps, 1504 frames (50.13 seconds). The supplied final voice is
kept without cuts, time stretching or pitch changes. Only 13.33 ms of padding
is required to end on a full frame. Verified word starts were restored from
the original faster-whisper alignment; word ends use conservative intervals.

The first delivery was rejected: music, foley, slow pacing and disconnected transitions,
especially the cut at 41–42 seconds. Revision 2 replaces that edit and all music/foley.

The new edit uses short reaction/detail coverage, an earlier synchronized axe impact,
a physically held eyedropper, supported tables and continuous movement from the Life
photo to an 18-month calendar and finally the live stage bird. There is no scene cut
at 41.92 or 43.56 seconds. Oversized feather/ticket wipes and curtain sweeps are removed.
Coverage is applied to the world camera, preserving the full viewport and parallax.

Music: original E-minor/Dorian caper, 146 BPM, warm Karplus–Strong pizzicato and
rounded marimba from the early-Short synthesis palette. No organ, cartoon reed or
FM bell cues. Short recorded foley comes from Kenney (CC0) and selected Sonniss
GDC recordings, synchronized to visible actions. No ambient bed or sub-bass impacts.

## Rebuild

Copy the supplied voice from `originale/voce-originale.wav` in the delivered
CapCut package to `public/videos/mike-headless/voice.wav` before rebuilding.
The WAV is included there unchanged (SHA-256
`1c00b864bc6f9d752d8993aecd6ce9c36c6856e41c03be71c6723f394d24a311`).

```bash
npm ci
python3 -m venv --system-site-packages .venv
.venv/bin/pip install numpy scipy soundfile pedalboard
python3 tools/fetch_libs.py kenney
python3 tools/fetch_mike_recordings.py
node tools/export_cues.mjs mike-headless
.venv/bin/python tools/music/mike_headless_v2.py
.venv/bin/python tools/sfx_mike_v2.py
node tools/export_audio_plan.mjs mike-headless
.venv/bin/python tools/stems.py mike-headless
node --import ./tools/loopback-runtime.mjs tools/render_mike_v2.mjs
.venv/bin/python tools/master_audio.py out/mike-headless/capcut/mix_completo_riferimento.wav out/mike-headless/revision-2/master.m4a
.venv/bin/python tools/package_mike_v2.py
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
The brain diagram is simplified. No generated images or archival clips. Source and derived sound recordings remain
in ignored folders; only synchronized project stems are supplied.

Recorded-source licenses: https://kenney.nl/support and https://sonniss.com/gdc-bundle-license/.

## Revision checks

TypeScript passes. The first and final source frames match. The original voice
bytes are unchanged. Revision 2's AAC audio measures -14.0 LUFS integrated and
-1.9 dBTP. The final H.264/AAC video decodes fully: 1504 frames at 1080×1920 / 30 fps,
50.133333 seconds. All CapCut stems are aligned and the original voice checksum
matches. The revised MP4 is 80.45 MB and its CapCut package is 133.49 MB.
