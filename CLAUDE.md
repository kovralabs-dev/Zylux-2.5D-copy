# CLAUDE.md: Short animati 2.5D (stile RicksClips3000) generati da codice

Questa repository è il **template collaudato** per creare Short verticali YouTube nello stile di "Your Brain's Secret Idea Zone" (@RicksClips3000). Lo stile è descritto in `docs/GUIDA_STILE.md`, con le immagini dei personaggi in `docs/guida-stile-shorts-2-5d.pdf`. I video sono fatti **interamente via codice** con Remotion: niente generatori di immagini IA.

Il primo Short è **"Clock Dream"** (`src/videos/clock-dream`): 51 s, il trucco dell'orologio per i sogni lucidi e la storia di Alan Worsley (1975). È stato consegnato all'utente e approvato.

**Formato separato dagli altri:** i documentari 16:9 stile noir (es. "The Demon Core") stanno nella repo `video-studio` e hanno regole diverse (foto d'archivio in B/N, musica -8 dB, colori noir). **Non mescolare le regole dei due formati.**

## Chi è l'utente e come vuole lavorare
- Con l'utente si parla SEMPRE in **italiano** (risposte brevi e dirette).
- I video sono SEMPRE in **inglese americano (US English)**: script, voce, sottotitoli e scritte in scena.
- Lo script deve essere **originale**, con un hook che faccia views e lo schema della guida: hook paradossale → istruzioni concrete → "here's the weird part" → obiezione → personaggio storico → termine tecnico → gioco di parole finale → frase che si aggancia all'inizio. Durata circa 40 s (va bene anche qualche secondo in più o in meno), circa 140–150 parole. **Tutti i fatti vanno verificati**: dove un fatto non è garantito, scrivi "might", senza promettere.
- **Loop:** l'ultima riga è solo un frammento che si collega alla prima (es. "So…"). Non ripetere la frase d'apertura per intero: è un errore già fatto e corretto.
- Lo script va dato in **un solo riquadro di codice**, solo testo parlato, un paragrafo per riga, niente righe vuote, per Google AI Studio (Gemini TTS, voce **Algenib**).
- L'utente genera la voce da solo. Di solito la rifà lui finché il ritmo va bene ("So…" finale allungato, nessuna pausa morta). **Quando la manda dicendo "usa questo", non ritoccarla.**
- Ritocchi alla voce, solo se li chiede: accorciare le pause morte è ok; accelerare oltre il +2% o allungare le vocali con algoritmi semplici suona troppo veloce o robotico.
- Vuole ricevere il **file MP4 finito** e anche il **pacchetto CapCut** (video senza audio e tracce audio separate e allineate), così ritocca da solo l'audio. Limite di invio: < 400 MB.
- Quando chiede **"quanto manca?"** rispondi SUBITO con percentuale e orario previsto in **ora italiana**, calcolati dalla velocità reale misurata.
- Se sbagli qualcosa, dillo chiaramente e spiega come rimedi.

## Struttura
```
src/lib/                  componenti riutilizzabili dello stile
  Character.tsx           personaggi 2D (Max, Worsley/"Barone"), 10 espressioni, sguardo, raggi X, elettrodi
  props.tsx               set e oggetti: stanza+lampadina+cono di luce, orologio, post-it, letto, poligrafo,
                          calendario, cartellina, nuvola del sogno, catene, lavagna, marcatempo, bokeh, shockwave…
  kit.ts                  camera (camAt/camTransform con parallasse), snapAt, blinkAt, bob, FPS = 30
  fonts.ts                Montserrat ExtraBold (sottotitoli), Permanent Marker, Caveat, Oswald (locali)
  CharSheet.tsx           foglio di controllo dei personaggi (composition "char-sheet")
src/videos/<id>/          un video per cartella (id = id della composition in src/Root.tsx)
  script.txt              testo della voce
  data/words.json         tempi di ogni parola (tools/transcribe.py)
  timeline.ts, cues.ts    cue("frase") → secondo esatto; S = inizio di ogni inquadratura; PUNCHES
  Scenes.tsx              inquadrature (camera, espressioni, eventi agganciati ai cue)
  <Video>.tsx             montaggio: transizioni, punch, grana, vignettatura, sottotitoli, audio
  Captions.tsx, Soundtrack.tsx
public/videos/<id>/       voice.wav (dell'utente), music.wav (generata, non committata)
public/assets/            font, grain.png, paint.png (texture pittorica), sfx/ (effetti normalizzati)
tools/                    pipeline (vedi sotto); tools/music/<id>.py = colonna sonora del singolo video
```

## Pipeline per un NUOVO Short
Ambiente: `npm install` e `python3 -m venv .venv && .venv/bin/pip install faster-whisper numpy scipy`.
1. Script: dallo all'utente (vedi sopra) e aspetta il WAV.
2. Crea `src/videos/<id>/` copiando `clock-dream` come modello. Metti `script.txt` e `public/videos/<id>/voice.wav`.
3. `.venv/bin/python tools/transcribe.py <id>`: parole con i tempi, riallineate allo script.
4. Lista scene (una riga per frase: personaggio + espressione, luogo, metafora visiva, camera, transizione) → riscrivi `cues.ts`, `Scenes.tsx` e il montaggio `SEGS`. Registra la composition in `src/Root.tsx`.
5. `node tools/export_cues.mjs <id>` e poi la musica: copia `tools/music/clock_dream.py` → `tools/music/<id>.py` e riscrivi solo la sezione COMPOSIZIONE (strumenti, mix e normalizzazione restano).
6. Effetti nuovi, se servono: aggiungili a `tools/gen_sfx.py` e ricrea con `.venv/bin/python tools/gen_sfx.py`.
7. **Fotogrammi di controllo PRIMA del render:** `node tools/stills.mjs <id> 0 150 …`. Guardali (tile con ffmpeg) e correggi.
8. Render + master: `(setsid nohup sh tools/render.sh <id> > out/<id>/render.log 2>&1 &)`. Produce `out/<id>/<id>-short.mp4`.
9. Pacchetto CapCut: `node tools/export_audio_plan.mjs <id> && .venv/bin/python tools/stems.py <id>` → `out/<id>/<id>-capcut.zip`.
10. Invia MP4 e zip, poi committa.

## Regole di stile (dalla guida, applicate in codice)
- **Personaggi:** piatti 2D, contorno marrone scuro spesso, colori pieni. Niente mani, nasi o orecchie. Espressività tutta in sopracciglia e bocca, occhi a "O" solo per lo shock. Un protagonista fisso (Max o Gaia) e al massimo un ospite. I personaggi storici sono il "Barone" con capelli e vestito diversi: non imitare l'aspetto reale di persone vere.
- **Luce:** una sola lampadina calda dall'alto, con cono visibile e pozza di luce: è il "marchio" e compare in quasi ogni scena. Sfondi più ricchi del personaggio, con profondità di campo, grana leggera e vignettatura.
- **Palette:** base scura e calda (verde bottiglia, legno, ambra). Il freddo (viola, blu, turchese) solo per il sogno e i raggi X.
- **Metafore visive** per ogni concetto astratto. **Scritte dentro il mondo** (post-it, calendario, cartellina, lavagna, etichette), mai riquadri sovrapposti.
- **Formato:** 1080×1920, 30 fps. Il viso nel terzo centrale-alto, perché in basso c'è l'interfaccia di YouTube.
- **Montaggio:** un'immagine nuova ogni ~2 s, mai più di 3–4 s senza movimento o cambio di espressione. Parole chiave su push-in o cambio di espressione (punch: zoom 3,5% + scossa + colpo sordo).
- **Transizioni:** base fatta di dissolvenze rapide (0,2–0,3 s) e push-in, più 2–3 transizioni speciali **nuove per ogni video**, nate da un oggetto dello script (in Clock Dream: lampadina che si spegne, match cut viso su viso, flash ai raggi X, linea scanner, zoom nella pupilla che diventa il pennino, whip pan).
- **Loop:** l'ultimo fotogramma è identico al primo. Nella scena finale il tempo dell'ambiente arriva a 0 a fine video (vedi `SceneLoop`).
- **Sottotitoli:** 1–3 parole per volta, sincronizzate parola per parola, Montserrat ExtraBold bianco con contorno nero spesso e ombra leggera, al ~60% dell'altezza, niente parole orfane.
- **Audio:** voce ≈ -20 LUFS. Musica originale composta sui cue, ~20 dB sotto la voce, con ducking (attacco 150 ms, rilascio 800 ms) e silenzi netti prima dei climax. Whoosh su ogni transizione, effetti normalizzati in loudness. **Vietato il suono "campanella / TIIINNN"**: niente toni puri acuti e lunghi. Master a -14 LUFS, -1 dBTP.

## Render: note pratiche
- È tutto SVG (niente WebGL): un solo passaggio, ~0,9 fps su 4 CPU, quindi circa 30 min per 50 s, più 3 min di master. Effetti più costosi: feDisplacementMap (sogno) e sfocature DOF.
- La grana fa esplodere il bitrate a CRF fisso (un primo master era 397 MB): `render.sh` mette un tetto a 16 Mbps (~100 MB).
- Lancia il render staccato e monitora solo le righe nuove del log. Non uccidere processi con `pkill -f` su pattern che compaiono anche nella tua shell.
- Le modifiche solo audio non richiedono un nuovo render: rifai il mix e rimontalo sul video già fatto (~10–15 min).
