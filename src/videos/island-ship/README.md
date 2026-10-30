# They Turned a Warship Into an Island

Original 1080×1920 animated Short for Zylux, built around Grik's supplied narration. The source WAV is preserved byte-for-byte: SHA-256 `b3df0986a7af22431e1672c9d0b6cf746a21e61d822c9125d02e15243da811b3`. No narration cuts, speed changes, rewritten words or generated replacement voice.

## Delivered result

- `Island_Ship_Short.mp4`: 52.270 s container, H.264/BT.709/yuv420p, 30 fps, 1080×1920, AAC stereo 48 kHz/320 kbps. The final mux contains 1,568 video frames; the SVG working composition is 1,569 frames to cover the entire WAV before mux trimming.
- `Island_Ship_Cover.jpg`: original 1080×1920 cover, white/cyan Luckiest Guy headline.
- `Island_Ship_CapCut.zip`: silent rendered video with burned-in captions, unchanged voice, aligned music and foley stems, final master WAV, cover, script, upload text and credits. This is an import package, not a native CapCut project with editable character rigs.

## Visual construction

Fifteen shots: camouflaged ship; navigator's map; escape; inadequate gun; carrying branches and pulley; covering the bridge; monkey reveal; moving island; night sailing; daytime concealment; quiet crew; foliage maintenance; gardening callback; Australian arrival; return to opening.

`art.mjs` contains original vector sets, three sailor variants, two-link limb IK, foot planting, expressions, blinks, foliage and a monkey. `vessel.mjs` projects an original hull/deckhouse/bridge/gun/mast mesh with changing yaw and separate leaf movement. `render-svg.mjs` is the deterministic common scene renderer used by both native SVG rasterization and Remotion. Camera motion is not used as a substitute for the branch carry, rope lift, monkey swing, vessel movement or handoff.

The two short foliage wipes are motivated by leaves in the scene. The 40.9 s change preserves the sailors' exact gesture phase while the monkey climbs behind the bush. Daytime concealment has no moving wake. Caption groups contain up to three words and use the supplied voice alignment. Opening and final scene share time phase zero at the loop boundary.

## Reproduce

Use the repository dependency lockfile and an environment with FFmpeg, Node, Python, NumPy, SciPy, Pillow, fontTools and Brotli. The isolated `tools/island-runtime` dependency pins `sharp` 0.34.5 for native SVG rasterization; existing root dependencies are preserved. The existing font files are reused. Font conversion for native rendering is performed automatically when needed.

```sh
npm ci
npm ci --prefix tools/island-runtime
python3 -m venv .venv
.venv/bin/pip install numpy scipy pillow fonttools brotli
# Activate this environment, then run the commands below.
python3 tools/island_assets.py
mkdir -p public/videos/island-ship
# Copy 01_voce_originale.wav from the delivery package to:
# public/videos/island-ship/voice.wav
node tools/render_island_ship.mjs 0 1569 4
node tools/island_stills.mjs cover
python3 tools/island_score.py
python3 tools/island_foley.py
python3 tools/island_mix.py
python3 tools/island_master.py
```

The native renderer writes `out/frames/00000.png` … `01568.png` and resumes existing frames. Remove only affected generated frames when changing a shot. Encode at 30 fps with libx264 CRF 18, maxrate 12M/bufsize 24M, BT.709 and yuv420p; mux the checked `out/audio/master-aac.m4a` without re-encoding. See `tools/island_export.py` for the exact commands and package build.

For Remotion, `island-ship` and `cover-island-ship` are registered in the main Root and the isolated `src/island-entry.tsx`. Copy `04_mix_finale.wav` from the package to `public/videos/island-ship/master.wav` for Studio playback. Pass `--props='{"stills":true}'` for silent previews without that audio file. Remotion's local server could not start in this managed session because NIC enumeration returned `EPERM`; the delivered movie was actually rasterized with Sharp and encoded with FFmpeg. Remotion source types were checked; a complete browser render was not claimed.

## Audio

Original score, 31 bars at 142.337861 BPM, with a marimba motif, soft plucked bass and sparse plucked string responses. Curiosity → threat → practical plan → monkey gag → quieter night/stealth → gardening → arrival and callback. Samples are real recordings from VSCO 2 Community Edition, CC0, pinned to `6dd651d55dde97fd4028699be9d4481f26917891`; this is a new composition, not a track identified in a reference video.

Twenty-six short foley events use recorded CC0 wood steps, foliage, paper, rope and water from Freesound. See `data/foley-sources.json` for exact source/preview URLs and `tools/island_foley.py` for cuts, levels, positions and event descriptions. No continuous environment bed, raw sine squeaks, trailer impacts or automatic whoosh on each cut.

Mix-only voice dynamics, gentle music sidechain and two-pass master normalization leave the source WAV untouched. The original stems are supplied separately for editing; summing them at unity does not reproduce the processed master. For the exact delivered mix, import `04_mix_finale.wav` with the silent video and mute the three original stems.

## Verification and limits

- Source voice hash matches the attachment.
- All 1,569 working frames rasterized; selected contact, transition and ending strips inspected visually.
- Final MP4 fully decoded with no warnings; video format, dimensions, actual duration, frame count and silent-package video were probed.
- Final AAC: **−14.08 LUFS integrated, −1.50 dBTP, 3.50 LU LRA**. The final MP4 copies this checked AAC stream.
- The first/last working-frame mean RGB difference is 0.053/255; final mux trimming changes the endpoint by one frame and remains within the same continuous phase.
- New Remotion entry/components pass TypeScript strict checking with the `.d.mts` declaration; no full existing-repository test run was claimed.
- Direct listening on headphones/phone was unavailable. Audio measurements and source metadata do not establish musical taste, and this is not marked approved by Grik.

## Historical sources

- Australian War Memorial: https://www.awm.gov.au/visit/exhibitions/alliesinadversity/australia/crijnssen
- Dutch Navy Museum, escape: https://www.marinemuseum.nl/nl/stories/ontsnapping/
- Dutch Navy Museum, ship and crew: https://www.marinemuseum.nl/nl/abraham-crijnssen/

The museum documents a monkey among those aboard; it was not invented as camouflage equipment. Departure 6 March and Geraldton arrival 15 March support nine days. Fremantle was a later port, on 20 March. No specific Japanese attack, flyover encounter or recorded crew dialogue is asserted by the animation.
