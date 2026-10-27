# Miracle Mike — v3 (nuovo montaggio)

Versione ricostruita dopo il rifiuto esplicito delle versioni precedenti: la voce fornita resta quella originale di 50,12 secondi. Questa cartella è indipendente dal montaggio v1/v2. L'animazione usa azioni, pose di profilo e frontali, movimenti secondari e alcuni effetti disegnati (goccia, soffio di polvere, scan luminoso, flash, iride da lente e pagina in prospettiva). La pagina della rivista resta in scena senza taglio da 39,32 a 43,56, inclusi 0:41–0:42. I cue derivano dall'allineamento verificato in `src/videos/mike-headless/data/words.json`.

La colonna è nuova, sintetizzata, con ritmica a 124 BPM e pause. Foley selezionato da Kenney (CC0) e Sonniss (licenza bundle GDC per sincronizzazione nel progetto); non caricare o ridistribuire i file sorgente Sonniss. Niente ambienti in loop o boati. Le tracce nella cartella CapCut sono già allineate.

Per ricostruire, dopo `npm ci`, `npx remotion browser ensure`, una venv con numpy, scipy, soundfile e pedalboard:

1. Collocare la voce originale di Grik in `public/videos/mike-v3/voice.wav` (si trova anche in `originale/voce-originale.wav` nel suo pacchetto CapCut). SHA-256: `1c00b864bc6f9d752d8993aecd6ce9c36c6856e41c03be71c6723f394d24a311`.
2. `python3 tools/fetch_libs.py kenney && python3 tools/fetch_mike_v3_recordings.py`.
3. `.venv/bin/python tools/music/mike_v3.py` e `.venv/bin/python tools/build_mike_v3_audio.py`.
4. `.venv/bin/python tools/master_audio.py out/mike-v3/mix_unmastered.wav out/mike-v3/master.m4a`.
5. `node --import ./tools/loopback-runtime.mjs tools/render_mike_v3.mjs`.
6. `python3 tools/package_mike_v3.py`.

Il render completo viene verificato prima della consegna: durata 1504 fotogrammi, 30 fps, 1080×1920; l'AAC viene misurato dopo la codifica.
