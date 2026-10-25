# CLAUDE.md: Short animati 2.5D (stile RicksClips3000) generati da codice

Questa repository è il **template collaudato** per creare Short verticali YouTube nello stile di "Your Brain's Secret Idea Zone" (@RicksClips3000). Lo stile è descritto in `docs/GUIDA_STILE.md`, con le immagini dei personaggi in `docs/guida-stile-shorts-2-5d.pdf`. I video sono fatti **interamente via codice** con Remotion: niente generatori di immagini IA.

Short realizzati:
- **"Clock Dream"** (`src/videos/clock-dream`): 51 s, il trucco dell'orologio per i sogni lucidi e la storia di Alan Worsley (1975). Consegnato e approvato. Camera 2D con parallasse.
- **"Walk in Circles"** (`src/videos/walk-circles`): 48,6 s, camminare sblocca le idee (studio di Stanford 2014, Darwin e il suo Sandwalk). Cast nuovo (Gaia, Darwin, Neuro, Max) e **SFX v2**. L'utente ha chiesto: personaggi diversi, transizioni nuove e dinamiche, camera con cambi di prospettiva, effetti sonori nuovi e di qualità più alta, e soprattutto **un MIX: la base resta 2.5D (scenografie dipinte con parallasse, `World2D`), con solo qualche scena in 3D vero (`Stage3D`) come momento speciale**. Una prima versione tutta in 3D è stata scartata. In questo video il 3D è usato per 5 momenti: gru dall'alto sul cerchio, orbita sul tapis roulant, giri dall'alto con la pietra in camera, esplosione di idee verso lo spettatore e finale "forward".
- **"The Pig on Trial"** (`src/videos/pig-trial`): 52,6 s, il processo al maiale di Falaise (1386), i processi agli animali in Europa, l'avvocato Chassenée che difende i ratti, la scomunica degli insetti; gioco di parole finale "grilled… by a judge". Prima storia medievale: cast nuovo (il maiale, il giudice, l'avvocato, il vescovo, i popolani, ratti, gatti, insetti), luce "marchio" = lanterna a olio. Base 2.5D + 4 momenti 3D (volo nell'aula fino al giudice, gru sulla folla in piazza, carrellata bassa nella strada dei gatti, orbita sul banco degli imputati). Transizioni nuove: sigillo di ceralacca, pergamena che si srotola, portone della chiesa. Prima applicazione del nuovo ciclo del passo (vista di profilo `side`, trotto del maiale con zampe ferme a terra). Audio: SFX medievali nuovi in `gen_sfx_v2.py` e musica `tools/music/pig_trial.py` (Re dorico, liuto, bordone, tamburo a cornice).
- **"Window Fall"** (`src/videos/window-fall`): 53,3 s, la defenestrazione di Praga (1618): tre uomini gettati dalla finestra sopravvivono (angeli secondo i cattolici, letame secondo i protestanti), parte la Guerra dei Trent'anni, la parola "defenestration", il segretario Fabricius nominato "von Hohenfall"; gioco di parole finale "he fell up it". Cast nuovo: reggenti con gorgiera, segretario con occhiali, nobile col cappello piumato, angelo, imperatore (`propsPrague.tsx`). Base 2.5D + 3 momenti 3D (caduta lungo il muro, gru sul castello di Praga, catena di domino sulla mappa d'Europa). Transizioni nuove: la scena che cade dall'alto e rimbalza (drop), il volo dentro una finestra ad arco (window), l'inquadratura che si ribalta come un domino (tipover). Musica `tools/music/window_fall.py` (Sol dorico, 100 BPM, viola, tuba comica, sackbut).

Video lunghi (16:9, stesso stile 2.5D degli Short, per il canale @zyluxREAL):
- **"Operation Mincemeat"** (`src/videos/operation-mincemeat`): 8:25, il cadavere di Glyndwr Michael trasformato in "Major William Martin" per ingannare Hitler (1943). Voce in 5 parti unite (pause 0,6 s) + 12 s di schermata finale. Cast WWII nuovo in `src/lib/CastWW2.tsx` (Hitler caricaturale SENZA simboli nazisti: fascia rossa con disco bianco vuoto, nessun saluto; Churchill, Montagu, Cholmondeley, Fleming, Godfrey, Spilsbury, il coroner, Major Martin pallido, Glyndwr, Pam, Jewell, marinai, pescatore e medico spagnoli, il viceconsole, la spia tedesca, ufficiali tedeschi, Rommel, generale britannico, soldati). Oggetti e scenografie in `src/lib/propsWW2.tsx` (mappa di guerra lon/lat, timbri, cartelline, valigetta con catena, contenitore col ghiaccio secco, sottomarino, furgone, lapide, sipario…). 114 inquadrature, 9 momenti 3D (tavolo operativo con la mappa, mare col sottomarino, sbarco in Sicilia). Transizioni nuove: timbro (stamp), cartellina (folder), otturatore (shutter), periscopio, onda, foglio che scorre (paper). Musica `tools/music/operation_mincemeat.py`, SFX nella sezione WWII di `tools/gen_sfx_v2.py`. Copertina 16:9 in `src/covers/CoverWide.tsx`.

- **"The Eyelash Trap"** (`src/videos/eyelash`): 54,5 s, consegnato (MP4, CapCut, copertina "SPIES CAUGHT BY / ONE EYELASH"). Short tratto da Operation Mincemeat: la ciglia nascosta nella lettera che rivela che i tedeschi l'hanno letta. **Primo video con il NUOVO AUDIO e i nuovi effetti visivi** (richiesta dell'utente: "migliora molto visual, movimenti, transizioni, effetti e soprattutto suoni e musica, anche con librerie migliori"). Del video lungo riusa SOLO i personaggi; set e oggetti nuovi in `src/lib/setsSpy.tsx` e `src/lib/propsSpy.tsx`, effetti in `src/lib/fx.tsx` (camera a mano, mosso, polvere nella luce, bagliori, light leak, gocce, anelli d'acqua). Transizioni nuove: palpebra (blink), buco della serratura (keyhole), increspatura (ripple), foto che vola via (photo), foglio piegato (fold), luce del ricordo (leak), zoom. 3D: gru sulla spiaggia di Huelva, lettera che si piega sopra la ciglia. La musica rifatta in stile sintetizzato è stata inviata a parte (MP3); l'MP4 NON è stato rimontato con la musica nuova e l'utente ha detto che va bene così: il video è chiuso.

## Cosa vuole l'utente nei PROSSIMI video (detto dopo "The Eyelash Trap")
- **Qualità dell'animazione, non più movimento di camera.** Non serve muovere di più la camera: le animazioni devono essere fatte meglio. Quindi pose chiave curate, anticipazione e assestamento, movimenti secondari (capelli, vestiti, oggetti che seguono il gesto), easing morbidi, bocca a tempo con la voce, battiti di ciglia, cambi di espressione fluidi e oggetti che hanno peso. La camera si muove solo quando serve al racconto.
- **Musica:** stile dei primi Short (sintetizzata), ma **mai uguale**. Ogni video ha la sua musica (tonalità, tempo, tema, strumenti e groove nuovi, non una copia di `clock_dream.py` o `eyelash.py`) e di **qualità più alta**: timbri più ricchi e meno "finti", arrangiamento e mix più curati.
- **Campanelle e suoni acuti SONO ammessi:** non vanno eliminati. Se servono, devono avere un suono **bello** (timbro ricco, attacco morbido, coda naturale, niente sinusoide nuda e stridula). L'unico suono davvero VIETATO è l'**esplosione stile Demon Core** (vedi "Audio" più sotto).
- Non iniziare lavori senza una sua richiesta: quando ha detto "non fare niente per adesso", si aspetta.

## Audio "pro" (dal Short "The Eyelash Trap" in poi)
- **MUSICA: l'utente preferisce lo stile SINTETIZZATO dei primi quattro Short** (pizzicato furtivo Karplus-Strong, marimba, pad, basso morbido, ticchettio, riser, silenzi netti: modello `tools/music/clock_dream.py`, versione aggiornata in `tools/music/eyelash.py`). Ha BOCCIATO sia la colonna sonora con l'orchestra campionata VSCO sia un campione "detective jazz" (pianoforte, contrabbasso, clarinetto, batteria: `tools/music/detective_kit.py`, `detective_sample.py`). Non usare il vecchio `drum()` né il battito (boato grave). Volume: la musica deve stare ~10 dB sotto la voce (stems: voce ~ -19, musica ~ -29 LUFS) → in Soundtrack `MUSIC_LEVEL 0.6`, `DUCK_TO 0.65`; a -20/-21 dB sotto l'utente la sente "troppo bassa".
- Orchestra campionata (disponibile ma bocciata per la musica): VSCO 2 Community Edition (CC0) in `libs/vsco`, suonata da `tools/sampler.py` (legge gli SFZ: velocity, round robin, rilascio, trasposizione polifase). Esempio: la prima versione di `tools/music/eyelash.py` nella storia git (commit b9bab16: silenzi netti/GATE, riverbero e compressore di bus con `pedalboard`). Strumenti ammessi: archi (pizz, spiccato, tenuti, tremolo), ottoni, legni, arpa, timpani, rullante (niente gran cassa sui colpi: "tipo esplosione"). Campane, glockenspiel, celesta, vibrafono e triangolo sono ammessi se servono e suonano belli: la vecchia regola "niente campanella" è stata ritirata dall'utente.
- **Effetti REGISTRATI**: bundle Sonniss GDC (licenza: uso commerciale senza attribuzione, ma NIENTE ridistribuzione dei file grezzi) + Kenney (CC0). Elenco scelto in `tools/libs/sonniss.txt`; `python3 tools/fetch_libs.py` scarica tutto in `libs/` (in .gitignore), `.venv/bin/python tools/sfx_rec.py` li converte in `public/assets/sfx/rec/` (48 kHz, tagliati, normalizzati, serie divise in `nome_1…`; anche questa cartella è in .gitignore). Non usare `k_creak` né `wh_pang` (fischi tonali); le catene hanno il passa-basso. `sfx_rec.py` SCARTA da solo ogni effetto "tipo esplosione" (più del 40% dell'energia sotto i 90 Hz e coda grave oltre 0,5 s) e toglie il rombo grave da whoosh, riser e carta.
- In una sessione nuova: `.venv/bin/pip install pedalboard soundfile`, poi `python3 tools/fetch_libs.py` e `.venv/bin/python tools/sfx_rec.py` prima di montare l'audio.
- `tools/stems.py` mette i file `wh_*`, `tr_*`, `rise*` tra le transizioni e `boom*`, `hit_*`, `braam`, `stinger*`, `k_punch*`, `k_soft*` tra gli impatti.

**Formato separato dagli altri:** i documentari 16:9 stile noir (es. "The Demon Core") stanno nella repo `video-studio` e hanno regole diverse (foto d'archivio in B/N, musica -8 dB, colori noir). **Non mescolare le regole dei due formati.**

## Chi è l'utente e come vuole lavorare
- Con l'utente si parla SEMPRE in **italiano** (risposte brevi e dirette).
- I video sono SEMPRE in **inglese americano (US English)**: script, voce, sottotitoli e scritte in scena.
- Lo script deve essere **originale**, con un hook che faccia views e lo schema della guida: hook paradossale → istruzioni concrete → "here's the weird part" → obiezione → personaggio storico → termine tecnico → gioco di parole finale → frase che si aggancia all'inizio. Durata circa 40 s (va bene anche qualche secondo in più o in meno), circa 140–150 parole. **Tutti i fatti vanno verificati**: dove un fatto non è garantito, scrivi "might", senza promettere.
- **Loop:** l'ultima riga è solo un frammento che si collega alla prima. Non ripetere la frase d'apertura per intero: è un errore già fatto e corretto. **Non usare sempre "So…"** (già usato in tutti i primi Short): varia la parola o frase di aggancio da un video all'altro, scegliendola in modo che si legga di fila con la prima riga (es. "And that's why…" → "In 1932, Australia went to war against birds…" in Emu War, scelto dall'utente; altre idee: "Never forget…", "Because…", "And remember…", "That's how…").
- **"Here's the weird part" va variato:** l'utente non vuole sempre la stessa frase ("Now here's the weird part" è già stata usata). Usa formule simili e diverse da un video all'altro, es. "And this is where it gets ridiculous.", "But here's the twist.", "And it gets stranger.", "Now here's the crazy bit.", "Wait, it gets better."
- **Idee per le prossime storie:** `docs/IDEE_STORIE.md` (proposte, stato di ciascuna). Quando l'utente chiede nuove idee, parti da lì e aggiornalo.
- **Canale e strategia:** YouTube @zyluxREAL ("Zylux"). Piano Short + video lunghi, orari di uscita e organizzazione della settimana in `docs/STRATEGIA_CANALE.md`. Le copertine degli Short l'utente le carica da solo da PC (al primo Short ha scelto di non metterla).
- Lo script va dato in **un solo riquadro di codice**, solo testo parlato, un paragrafo per riga, niente righe vuote, per Google AI Studio (Gemini TTS, voce **Algenib**).
- L'utente genera la voce da solo. Di solito la rifà lui finché il ritmo va bene ("So…" finale allungato, nessuna pausa morta). **Quando la manda dicendo "usa questo", non ritoccarla.**
- Ritocchi alla voce, solo se li chiede: accorciare le pause morte è ok; accelerare oltre il +2% o allungare le vocali con algoritmi semplici suona troppo veloce o robotico.
- Vuole ricevere il **file MP4 finito** e anche il **pacchetto CapCut** (video senza audio e tracce audio separate e allineate), così ritocca da solo l'audio. **Vale anche per i video lunghi.** Limite di invio: < 400 MB.
- **NIENTE AMBIENTI** (la vecchia traccia "6_ambiente": loop di vento, sala, folla, giardino, ronzii…): all'utente non piacciono. Nel `Soundtrack.tsx` dei nuovi video `BEDS` resta vuoto; i suoni di scena vanno solo come effetti puntuali (`HITS`). Tutto il resto dell'audio (voce, musica, effetti) gli piace così.
- **Per ogni video va fatta anche la COPERTINA** (miniatura 1080×1920), nello stile dei canali di storia animata come Squire Explains (riferimento dell'utente): titolo enorme in alto su due righe, riga 1 bianca e riga 2 **ciano acceso #00eaff** (`TITLE_COLOR`, scelto dall'utente al posto del rosso di Squire dopo aver confrontato oro, arancio, lime e ciano), font Luckiest Guy con contorno scuro spesso e ombra; personaggio grande con espressione forte e scena ricca e luminosa. Il testo deve far cliccare: 2–4 parole per riga, curiosità o numero forte (es. "THEY FELL 70 FT / AND LIVED"), sempre vero. Codice in `src/covers/Covers.tsx` (aggiungi un componente e una voce in `COVERS`), render con `node tools/covers.mjs <id>` → `out/covers/<id>-cover.jpg`. Inviala insieme all'MP4.
- Quando chiede **"quanto manca?"** rispondi SUBITO con percentuale e orario previsto in **ora italiana**, calcolati dalla velocità reale misurata.
- Se sbagli qualcosa, dillo chiaramente e spiega come rimedi.

## Struttura
```
src/lib/                  componenti riutilizzabili dello stile
  Character.tsx           personaggi 2D: Max, Gaia, Dott.ssa Nora, Neuro, Darwin (il "Barone" con la barba), Worsley,
                          e i medievali: giudice, avvocato, vescovo, popolano;
                          10 espressioni, sguardo, camminata (walk = fase), bocca che parla, vista di spalle (back), raggi X;
                          `side` = vista di 3/4-profilo con ciclo del passo vero (contatto, appoggio, passaggio, spinta: piede
                          fermo a terra, ginocchio in avanti, braccia opposte, testa su e giù 2 volte per ciclo). Per spostare
                          il personaggio senza farlo scivolare usa stepX(secondi, f, scala) con walk = stepPhase(secondi, f)
  Animals.tsx             animali di profilo: maiale (6 espressioni, vestiti a strati 0–3, trotto con zampe ferme: trotX),
                          ratto, gatto seduto, insetto
  propsMedieval.tsx       set medievali: aula (muro di pietra, banco del giudice, banco degli imputati, martelletto, candele,
                          lanterna con cono), cella con sbarre, città di Falaise con insegna e stendardo, pergamene, mappa
                          d'Europa (contorni lon/lat), chiesa con vetrata e portone, pulpito, scopa, libro, targhetta, stendardi,
                          folla in controluce, "puf"; per i piani 3D: muro, lanterna, torcia, selciato, case a graticcio, strada
  World2D.tsx             mondo 2.5D: livelli a profondità diverse (parallasse), camera 2D, DOF, vertigine (zoomMul): il look BASE
  Stage3D.tsx             palco 3D a teatrino di carta (solo per i momenti speciali): Plane nello spazio (pavimenti rx=90, pareti, cartonati billboard),
                          camera vera in 3D (lookAt, orbit, cam3At: gru, orbite, dolly zoom, carrellate)
  props3d.tsx             disegni per i piani 3D: parquet, pareti, lampadina con cono, scrivania, timer, gomitolo, impronte,
                          tabellone, tapis roulant, giardino (cielo, prato con sentiero, alberi, casa, lampione), cervello…
  props.tsx               (2D) set e oggetti: stanza+lampadina+cono di luce, orologio, post-it, letto, poligrafo,
                          calendario, cartellina, nuvola del sogno, catene, lavagna, marcatempo, bokeh, shockwave…
  kit.ts                  camera (camAt/camTransform con parallasse), snapAt, blinkAt, bob, FPS = 30
  fonts.ts                Montserrat ExtraBold (sottotitoli), Permanent Marker, Caveat, Oswald (locali)
  fonts.ts → FONT_TITLE   Luckiest Guy (titoli delle copertine)
src/covers/Covers.tsx     copertine (miniature) di tutti gli Short: CoverTitle (bianco + ciano) e una scena per video
  CharSheet.tsx           fogli di controllo dei personaggi (composition "char-sheet") e del cast medievale/animali/camminata ("med-sheet")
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

## Video lunghi 16:9 (stesso stile): come sono fatti
- Formato 1920×1080 a 30 fps. `World2D` accetta `w/h/anchor` (usa `W16` in `kit16.tsx`: la camera {x: 960, y: 540, z: 1} mostra tutto), `Stage3D` accetta `size` (passa `{w: 1920, h: 1080}`).
- Cartella del video: `cues.ts` (C = cue, S = inizio di ogni inquadratura), `transitions.ts` (**fonte unica del montaggio, solo dati**: per ogni chiave di S la transizione d'ingresso; la usano il montaggio, la regia degli effetti e il pacchetto CapCut), `segsN.tsx` (chiave → disegno), `PartN.tsx` (scene 2.5D), `Scenes3D.tsx`, `sets.tsx` (scenografie riusabili con slot per personaggi e oggetti), `items.tsx`/`bits.tsx` (oggetti e disegni piccoli), `Captions.tsx` (blocchi fino a 5 parole in basso, parola per parola), `Soundtrack.tsx` (BEDS vuoto, effetti di transizione generati da `transitions.ts`).
- Sottotitoli a ~985 px: tieni volti, tavoli e scritte sopra i ~900 px. I cartellini con nome e ruolo dei personaggi (`NameTagWorld`) stanno in alto.
- Cieli e orizzonti nelle scene 3D: piani `billboard` messi "davanti alla camera" (`ahead(cam, d)`), altrimenti si vedono i bordi quando la camera ruota.
- Fotogrammi di controllo: `node tools/stills.mjs <id> <frame…>` e poi `python3 tools/sheets.py <id> <prefisso>` (fogli 3×3 con il secondo stampato). Controlla una parte alla volta.
- Render muto a blocchi: `(setsid nohup sh tools/render-chunks.sh <id> > out/<id>/render.log 2>&1 &)` → `out/<id>/<id>-video.mkv` (bundle una volta, blocchi già fatti saltati). Poi audio: `node tools/export_audio_plan.mjs <id> && .venv/bin/python tools/stems.py <id> && sh tools/remux.sh <id>` → `out/<id>/<id>-youtube.mp4` (tetto 5 Mbps per stare sotto i 400 MB), e di nuovo `stems.py` per lo zip CapCut (tracce MP3 320k; il video senza audio va a parte se lo zip supererebbe 390 MB).
- Schermata finale: ultimi ~12 s con due cartelline-cornice (dove mettere i due video dell'end screen di YouTube) e un sigillo rosso al centro in basso (pulsante Iscriviti).

## Pipeline per un NUOVO Short
Ambiente: `npm install` e `python3 -m venv .venv && .venv/bin/pip install faster-whisper numpy scipy`.
1. Script: dallo all'utente (vedi sopra) e aspetta il WAV. Nel frattempo puoi già lavorare: `.venv/bin/python tools/estimate_words.py <id>` crea tempi stimati e una voce muta; quando arriva il WAV, `transcribe.py` riallinea tutto da solo (i cue sono parole, non secondi).
2. Crea `src/videos/<id>/` copiando `clock-dream` come modello. Metti `script.txt` e `public/videos/<id>/voice.wav`.
3. `.venv/bin/python tools/transcribe.py <id>`: parole con i tempi, riallineate allo script.
4. Lista scene (una riga per frase: personaggio + espressione, luogo, metafora visiva, camera, transizione) → riscrivi `cues.ts`, `Scenes.tsx` e il montaggio `SEGS`. Registra la composition in `src/Root.tsx`.
5. `node tools/export_cues.mjs <id>` e poi la musica: copia `tools/music/clock_dream.py` → `tools/music/<id>.py` e riscrivi solo la sezione COMPOSIZIONE (strumenti, mix e normalizzazione restano).
6. Effetti nuovi, se servono: aggiungili a `tools/gen_sfx_v2.py` (sintesi fisica: impulsi + risonanze modali + grani, stanza con prime riflessioni, varianti casuali, loop senza giunture) e ricrea con `.venv/bin/python tools/gen_sfx_v2.py`. `tools/gen_sfx.py` contiene i primi effetti, più semplici.
7. **Fotogrammi di controllo PRIMA del render:** `node tools/stills.mjs <id> 0 150 …`. Guardali (tile con ffmpeg) e correggi. Lo script passa `inputProps.stills = true`: nel montaggio salta il `<Soundtrack />` (`{!getInputProps().stills && <Soundtrack />}`), così i fotogrammi funzionano anche prima che esistano gli SFX. Controlla sempre che i sottotitoli (a ~1180 px) non coprano volti o scritte nel mondo.
8. Render + master: `(setsid nohup sh tools/render.sh <id> > out/<id>/render.log 2>&1 &)`. Produce `out/<id>/<id>-short.mp4`.
9. Pacchetto CapCut: `node tools/export_audio_plan.mjs <id> && .venv/bin/python tools/stems.py <id>` → `out/<id>/<id>-capcut.zip`.
10. Copertina: componente in `src/covers/Covers.tsx` + `node tools/covers.mjs <id>`.
11. Invia MP4, zip e copertina, poi committa.

## Regole di stile (dalla guida, applicate in codice)
- **Personaggi:** piatti 2D, contorno marrone scuro spesso, colori pieni. Niente mani, nasi o orecchie. Espressività tutta in sopracciglia e bocca, occhi a "O" solo per lo shock. Un protagonista fisso (Max o Gaia) e al massimo un ospite. I personaggi storici sono il "Barone" con capelli e vestito diversi: non imitare l'aspetto reale di persone vere.
- **Luce:** una sola lampadina calda dall'alto, con cono visibile e pozza di luce: è il "marchio" e compare in quasi ogni scena. Sfondi più ricchi del personaggio, con profondità di campo, grana leggera e vignettatura.
- **Palette:** base scura e calda (verde bottiglia, legno, ambra). Il freddo (viola, blu, turchese) solo per il sogno e i raggi X.
- **Metafore visive** per ogni concetto astratto. **Scritte dentro il mondo** (post-it, calendario, cartellina, lavagna, etichette), mai riquadri sovrapposti.
- **Formato:** 1080×1920, 30 fps. Il viso nel terzo centrale-alto, perché in basso c'è l'interfaccia di YouTube.
- **Montaggio:** un'immagine nuova ogni ~2 s, mai più di 3–4 s senza movimento o cambio di espressione. Conta la QUALITÀ dell'animazione, non la quantità di movimento di camera. Parole chiave su push-in o cambio di espressione (punch: zoom 3,5% + scossa + colpo sordo).
- **Transizioni:** base fatta di dissolvenze rapide (0,2–0,3 s) e push-in, più 2–3 transizioni speciali **nuove per ogni video**, nate da un oggetto dello script (in Clock Dream: lampadina che si spegne, match cut viso su viso, flash ai raggi X, linea scanner, zoom nella pupilla che diventa il pennino, whip pan).
- **Loop:** l'ultimo fotogramma è identico al primo. Nella scena finale il tempo dell'ambiente arriva a 0 a fine video (vedi `SceneLoop`).
- **Sottotitoli:** 1–3 parole per volta, sincronizzate parola per parola, Montserrat ExtraBold bianco con contorno nero spesso e ombra leggera, al ~60% dell'altezza, niente parole orfane.
- **Audio:** voce ≈ -20 LUFS. Musica originale composta sui cue, nuova per ogni video, ~10 dB sotto la voce (vedi "Audio pro"), con ducking (attacco 150 ms, rilascio 800 ms) e silenzi netti prima dei climax. Whoosh su ogni transizione, effetti normalizzati in loudness. Campanelle e suoni acuti sono ammessi, purché suonino belli (niente sinusoide nuda stridula). **L'unico suono vietato è quello "tipo esplosione"** (l'utente lo odia: è il WHOOMP grave del lampo nel Demon Core): niente boati, sub-drop, impatti da trailer con la coda grave, gran cassa sui colpi. I colpi si fanno con impatti corti, oggetti e accordi d'orchestra col timpano. Master a -14 LUFS, -1 dBTP.

## Feedback dell'utente su "Walk in Circles" (da migliorare nel prossimo video)
Stato: la camminata è stata rifatta in "The Pig on Trial" (vista di profilo `side` + `stepX`, trotto del maiale con `trotX`). Il tapis roulant 3D vero è ancora da fare se servirà di nuovo.
Video giudicato buono nel complesso e tenuto così, ma:
- **Camminata fatta male:** non è un vero ciclo del passo. I piedi non si piantano (il personaggio scivola), le gambe si alzano a curva e le braccia oscillano verso l'esterno invece che avanti e indietro. → Serve un ciclo con le pose chiave (contatto, appoggio, passaggio, spinta): ginocchia che si piegano, piede fermo a terra mentre il corpo avanza (velocità di traslazione = lunghezza del passo × cadenza), braccia in opposizione alle gambe, testa che sale e scende due volte per ciclo. Aggiungere una **vista di profilo** ai personaggi per le camminate.
- **Tapis roulant fatto male, e anche il movimento di Gaia sopra:** era un disegno piatto sempre rivolto alla camera, con Gaia che ci "fluttuava" sopra. → Costruirlo come oggetto 3D vero (pedana, nastro, montanti, console su più piani che ruotano con la camera), con il nastro che scorre alla velocità del passo e i piedi sincronizzati e poggiati sul nastro.

## Palco 3D: lezioni imparate
- **Ordine di disegno:** il riordino 3D automatico del browser sbaglia con piani vicini (la scrivania finiva dietro Gaia). `Stage3D` proietta ogni piano da solo e lo ordina con `layer` (0 pavimento/cielo, 1 pareti/decalcomanie/ombre, 2 oggetti) e poi per distanza dalla camera. Pavimenti e pareti vanno messi esplicitamente su layer 0/1.
- I piani enormi (pavimenti, cieli) usano `px` < 1 per alleggerire il render.
- I cartonati dei personaggi sono billboard (guardano sempre la camera). Visti dall'alto usa `face`; nelle orbite oltre 90° passa alla vista di spalle (`back`).
- Prima di ogni inquadratura controlla che nessun oggetto copra la faccia: lampioni, timer, gomitoli in primo piano. I fotogrammi di controllo servono proprio a questo.
- Non fare dissolvenze tra due inquadrature dello stesso personaggio in posizioni diverse: sembra doppio. Usa un taglio.
- Velocità misurata: ~3–4 fps (più veloce del 2D con filtri SVG).

## Render: note pratiche
- **Flusso consigliato (veloce):** render muto del video mentre l'audio è ancora in lavorazione (`npx remotion render src/index.ts <id> out/<id>/<id>-video.mkv --codec=h264-mkv --crf=16 --concurrency=4 --muted --props='{"stills":true}'`, ~5 min per 50 s), poi `node tools/export_audio_plan.mjs <id> && .venv/bin/python tools/stems.py <id> && sh tools/remux.sh <id>` e di nuovo `stems.py` per avere lo zip CapCut con il video. Velocità misurata su pig-trial e window-fall: ~5 fps.
- Whisper con il prompt dello script può saltare intere frasi: `transcribe.py` ora trascrive senza prompt (`condition_on_previous_text=False`) e riallinea allo script. Controlla sempre la riga "sentite" e i tempi delle parole (soprattutto l'ultima "So…").
- È tutto SVG (niente WebGL): un solo passaggio, ~0,9 fps su 4 CPU, quindi circa 30 min per 50 s, più 3 min di master. Effetti più costosi: feDisplacementMap (sogno) e sfocature DOF.
- La grana fa esplodere il bitrate a CRF fisso (un primo master era 397 MB): `render.sh` mette un tetto a 16 Mbps (~100 MB).
- Lancia il render staccato e monitora solo le righe nuove del log. Non uccidere processi con `pkill -f` su pattern che compaiono anche nella tua shell.
- Le modifiche solo audio non richiedono un nuovo render: rifai il mix e rimontalo sul video già fatto (~10–15 min).
- **Master audio:** `tools/remux.sh` usa `tools/master_audio.py` (guadagno → limitatore con sovracampionamento 4x → AAC 320k), che ripete finché il file FINALE è a -14 LUFS ±0,2 con picco reale ≤ -1 dBTP misurato dopo la codifica. Il vecchio loudnorm in un solo passaggio dava picchi fino a +0,1 dBTP dopo l'AAC.
- Livelli degli effetti di riferimento (stems.py, con la voce a ~ -18/-19 LUFS): transizioni ~ -25, oggetti ~ -25/-26, impatti ~ -28 LUFS; musica ~10 dB sotto la voce.
