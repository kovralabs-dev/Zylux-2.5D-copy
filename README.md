# Shorts 2.5D

Short verticali (1080×1920) animati in stile 2.5D, ispirati a @RicksClips3000, generati interamente via codice con [Remotion](https://www.remotion.dev/): personaggi 2D vettoriali, set illuminati da una lampadina, camera con parallasse, transizioni, sottotitoli, effetti sonori e musica procedurali.

- Guida di stile: [`docs/GUIDA_STILE.md`](docs/GUIDA_STILE.md) (+ PDF con le schede dei personaggi)
- Regole di lavoro e pipeline: [`CLAUDE.md`](CLAUDE.md)
- Primo video: `src/videos/clock-dream` ("Clock Dream", 51 s)

```sh
npm install
python3 -m venv .venv && .venv/bin/pip install faster-whisper numpy scipy
npm run studio                                   # anteprima
node tools/stills.mjs clock-dream 0 600 1200     # fotogrammi di controllo
sh tools/render.sh clock-dream                   # MP4 finale in out/clock-dream/
```
