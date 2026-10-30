# Come si fanno i video (Short 2.5D e video lunghi 16:9) – manuale di produzione

Questo è il metodo collaudato su tutti i video del canale (Clock Dream → Mailed May v3). È tutto codice (Remotion, SVG,
Python): niente generatori di immagini o video IA. Le regole sull'utente, sugli script e sulle copertine sono anche in
`CLAUDE.md`; qui c'è il **come**, passo per passo, con gli errori già fatti e come evitarli.

## 0. Prima di tutto
- Si parla in italiano con l'utente; i video sono in inglese americano.
- Non si comincia nessun lavoro senza una sua richiesta.
- Si consegna sempre: **MP4 finito + pacchetto CapCut + copertina (variante A consigliata + B)**, tutto sotto i 400 MB.
- Se sbagli qualcosa, lo dici e spieghi come rimedi.

## 1. Script e voce
1. Parti da `docs/IDEE_STORIE.md`; verifica ogni fatto (dove non è certo: "might", "reportedly").
2. Regole dello script (dai dati del canale, dettagli in `CLAUDE.md`): prima frase = la cosa assurda già in corso, anno
   alla 2ª–3ª frase; una novità ogni 5–7 s; niente blocco didattico; nomi famosi presto; gioco di parole finale + loop
   (frammento che si aggancia alla prima riga, mai sempre "So…"); 100–150 parole.
3. Con lo script proponi il **titolo YouTube** (una storia, con `#animatedhistory` + un secondo hashtag).
4. Script in **un solo riquadro di codice**, un paragrafo per riga, niente righe vuote (Gemini TTS, voce Algenib).
5. Quando arriva il WAV "usa questo": non ritoccarlo. Mettilo in `public/videos/<id>/voice.wav`.
6. `.venv/bin/python tools/transcribe.py <id>` → controlla che tutte le frasi siano "sentite" e i tempi dell'ultima parola.

## 2. Storyboard (prima di scrivere codice)
In testa a `cues.ts` si scrive lo storyboard: **una inquadratura per frase**, ognuna con **una gag visiva** e un'azione
chiara (chi fa cosa, con quale oggetto). Domande da farsi per ogni riga:
- Qual è l'immagine più forte? Il primo fotogramma deve essere già in movimento.
- Che gesto fa il personaggio (anticipazione → azione → assestamento) e che oggetto tocca?
- Dove sta la camera perché visi e gesto stiano **sopra i ~1100 px** (i sottotitoli sono a ~1150–1190)?
- Quale transizione nuova nasce da un oggetto dello script (2–3 speciali per video, il resto dissolvenze/whip)?

## 3. Cue ed eventi (la fonte unica dei tempi)
- `cues.ts`: `C` = una parola → secondo esatto (`cue('parola')`), `S` = inizio di ogni inquadratura, `EV` = ogni gesto
  (timbro che colpisce, pagina che gira, porta che si apre…), `PUNCHES` = parole chiave.
- Tempi usati sia dalle scene sia dagli effetti sonori (es. `STAMP_T`, `TYPE_T`) vanno in `cues.ts`, **mai dentro le
  scene**: `Soundtrack.tsx` non deve importare file di scena (caricano font e componenti).
- `transitions.ts` = solo dati (transizione d'ingresso di ogni inquadratura): la usano montaggio, suoni e CapCut.
- `node tools/export_cues.mjs <id>` per la musica.

## 4. Scenografie e personaggi
- Base 2.5D: `Shot2D`/`World2D` con livelli a profondità diverse (sfondo 0.6–0.9, personaggi 1, primo piano 1.1–1.3).
- Una sola luce calda "marchio" per scena (lampada, lanterna, lampione) con cono e polvere.
- Scenografie nuove in una libreria riusabile per epoca (es. `src/lib/winter1914/`: esterni, interni, carta).
- Personaggi: `Character` (rig v2) con `Actor` di `mailed-may/common.tsx` (posa a chiavi + respiro). Cast in
  `CastWW2.tsx`. Pose con `poseAt` (`pose.ts`), mani su un punto del mondo con `reach()`, traiettorie con `pathAt()`.
- **Negli interni riempi il fondo** dell'inquadratura con oggetti in primo piano sfocati (pacchi, sacchi, tavolo).

## 5. Regole fisiche (l'utente le controlla: "le persone attraversano gli oggetti, SBAGLIATISSIMO")
1. Ordine di disegno: **corpo → oggetto (bancone, tavolo, libro, altro personaggio) → braccia → testa**
   (`part="torso"/"body"`, `part="arms"`, `part="head"`).
2. Chi sta dentro una casa si ritaglia nel vano di porta/finestra (clipPath); chi sta in una cassa o in un sacco: la cassa
   si disegna dopo e copre il corpo.
3. Le mani che toccano un oggetto lo seguono davvero (`reach` sul punto esatto). Gli oggetti in mano ruotano col busto:
   compensa con `rotate(angolo - lean)`.
4. Controlla le traiettorie degli oggetti contro i visi (distanza dai centri delle teste: raggio testa adulto 165·s,
   bambino 152·s, trecce +40).
5. Mai due teste a contatto: almeno 20 px tra i cerchi (con trecce e cappelli), niente busti inclinati l'uno verso
   l'altro.
6. Bambini (braccia corte): braccia alzate sopra le spalle finiscono dietro testa e trecce. Per salutare/esultare:
   braccia aperte (`armL/armR ~80`, gomito ~40) disegnate **dopo** la testa.
7. Testi nel mondo (insegne, moduli, giornali), mai riquadri sovrapposti; scritte importanti sopra i sottotitoli.

## 6. Controlli PRIMA del render (obbligatori)
1. `npx tsc --noEmit -p .`
2. `node tools/stills.mjs <id> <frame…>` + `python3 tools/sheets.py <id> <prefisso>`: prima le inquadrature appena
   scritte (fitte sui gesti, es. ogni 3 fotogrammi sul colpo), poi **tutto il video ogni 0,5 s**.
3. Cosa cercare: compenetrazioni, visi o azione sotto i sottotitoli, personaggi tagliati ai bordi, braccia nascoste,
   oggetti che fluttuano davanti ai visi, pavimento vuoto, testo illeggibile (una lente che ingrandisce a metà parola
   non si legge: meglio cerchio a matita + avvicinamento).
4. Correggi e ricontrolla finché un giro intero non trova più niente.

## 7. Audio
- Voce dell'utente così com'è. Musica sintetizzata nuova per ogni video (`tools/music/<id>.py`, ~10 dB sotto la voce:
  `MUSIC_LEVEL 0.6`, `DUCK_TO 0.65`). Mai suoni "tipo esplosione" (controlla < 90 Hz con coda lunga). Niente ambienti
  (`BEDS` vuoto).
- `Soundtrack.tsx`: un effetto per ogni transizione (da `transitions.ts`) e **uno per ogni gesto** (da `EV`): timbro,
  carta, molla, pop, scintillio, passi… Effetti registrati in `public/assets/sfx/rec/` (vedi `CLAUDE.md`).
- Livelli attesi da `stems.py`: voce ~ −16/−19, musica ~10 dB sotto, transizioni ~ −25, oggetti ~ −26/−27 LUFS.

## 8. Render e consegna
1. Disco stretto: controlla `df -h`. Si possono svuotare le cache di installazione (`~/.cache/pip`, `~/.cache/uv`); i
   file consegnati degli altri video non si cancellano senza chiedere.
2. Render muto (Short): `npx remotion render out/.stills-bundle <id> out/<id>/<id>-video.mkv --codec=h264-mkv
   --video-bitrate=30M --concurrency=4 --muted --props='{"stills":true}'` lanciato staccato (`setsid nohup … &`),
   ~10–15 min per 50 s. Non lanciare `covers.mjs` mentre il render usa `out/.stills-bundle`.
3. Audio: `node tools/export_audio_plan.mjs <id> && .venv/bin/python tools/stems.py <id> && sh tools/remux.sh <id>`
   → `out/<id>/<id>-short.mp4` (−14 LUFS, ≤ −1 dBTP). Poi di nuovo `stems.py` → zip CapCut con il video senza audio.
4. **Controllo sul file finale**: estrai un fotogramma ogni 0,5 s dall'MP4 (ffmpeg `fps=2` + `tile`) e guardalo tutto.
5. Copertina: ricetta in `CLAUDE.md` (titolo bianco + ciano, nastro rosso, soggetto enorme che guarda lo spettatore,
   alone dietro, secondo personaggio sconvolto in basso, prova col timbro rosso, niente sotto 1750 px). Controlla che
   nessuno copra il viso del protagonista. `node tools/covers.mjs <id> <id>-b`.
6. Invia MP4 + zip + copertine, aggiorna `CLAUDE.md` (cosa è stato fatto e le lezioni nuove), committa e pusha su `main`.
7. "Quanto manca?": risposta subito con percentuale e orario in ora italiana, dalla velocità misurata.

## 9. Lezioni dai feedback dell'utente (non ripeterle)
- Walk in Circles: camminata che scivola → ciclo del passo vero (`side`, `stepX`).
- Mailed May v1: persone che attraversano oggetti → regole fisiche del §5.
- Mailed May v2: "fa tutto schifo, rifai da capo" → storyboard con una gag per inquadratura, composizioni pulite,
  controlli fitti su tutto il video, effetti sonori uno per gesto.
- Eyelash/Emu: conta la qualità dell'animazione (anticipazione, assestamento, movimenti secondari), non muovere di più
  la camera.
