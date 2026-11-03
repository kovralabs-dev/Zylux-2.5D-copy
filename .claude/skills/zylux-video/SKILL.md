---
name: zylux-video
description: Produce i video del canale YouTube Zylux (@zyluxREAL) esattamente come li fa Claude in questa repo — Short verticali 1080×1920 e video lunghi 16:9 animati in stile "2.5D" (personaggi piatti in scenografie dipinte con parallasse), interamente via codice con Remotion + musica ed effetti sonori generati in Python. Copre script, voce, cue, storyboard, scenografie, personaggi e animazione, camera, transizioni, sottotitoli, musica, SFX, controlli, render, master audio, pacchetto CapCut, copertina e consegna. Usala ogni volta che l'utente chiede un nuovo video/Short, uno script, una copertina, una musica o degli effetti per Zylux.
---

# Come si fanno i video di Zylux (2.5D animato, tutto via codice)

Questa skill descrive **il metodo esatto** usato per tutti i video del canale (Clock Dream → Space Helmet). Se segui
questi passi nell'ordine, con questi numeri, ottieni lo stesso risultato. Le parti marcate **REGOLA** sono richieste
esplicite dell'utente: non sono opinioni, vanno rispettate sempre.

Repository: `Grik99/shorts-25d` (copia: `Grik99/Zylux-2.5D-copy`). Documenti collegati, da leggere se presenti:
`CLAUDE.md` (storia di ogni video e regole), `docs/COME_FARE_I_VIDEO.md` (manuale breve), `docs/GUIDA_STILE.md`
(stile di riferimento), `docs/STRATEGIA_CANALE.md` (dati del canale), `docs/IDEE_STORIE.md` (idee e stato).

---

## 0. In una pagina

1. **Cosa si consegna, sempre:** MP4 finito (−14 LUFS, ≤ −1 dBTP, < 400 MB) + **pacchetto CapCut** (zip con video
   senza audio e tracce audio separate allineate a 0:00) + **copertina** 1080×1920 in due varianti (A consigliata, B).
2. **Niente IA generativa di immagini/video.** Tutto è SVG disegnato in codice (React/Remotion) + audio sintetizzato in
   numpy o effetti registrati da librerie con licenza.
3. **Lingua:** con l'utente si parla **italiano**, breve e diretto. I video sono **in inglese americano** (voce,
   sottotitoli, scritte in scena, titoli, copertine).
4. **Stile:** personaggi 2D piatti (testa tonda enorme, occhi a puntino, sopracciglia spesse, corpo a fagiolo, arti a
   stecchino, contorno marrone scuro `#3a2216` spesso) dentro scenografie ricche e illuminate come un set, una sola luce
   calda "marchio" per scena, profondità di campo, grana e vignettatura. Una **gag visiva/immagine forte per frase**.
5. **Qualità dell'animazione > quantità di camera.** Pose chiave con anticipazione e assestamento, movimenti secondari,
   peso, bocca e ciglia vive. La camera si muove solo quando serve al racconto.
6. **Fisica:** nessuno attraversa gli oggetti, mai. Ordine di disegno corpo → oggetto → braccia → testa.
7. **Schermo:** visi e azione principale **sopra i ~1100 px**; sottotitoli a ~1180 px; niente di importante sotto 1750.
8. **Audio:** musica originale sintetizzata, nuova per ogni video, ~10 dB sotto la voce, silenzi netti prima dei climax;
   un effetto sonoro per ogni gesto e per ogni transizione. **VIETATO** il suono "tipo esplosione" (boato grave con coda
   lunga). **NIENTE ambienti in loop.**
9. **Controlli prima del render:** fotogrammi ogni 0,5 s di tutto il video, cercando compenetrazioni, visi coperti,
   pavimenti vuoti, testi illeggibili. Si corregge e si ricontrolla finché un giro intero è pulito. Dopo il render si
   ricontrolla sul file finale.
10. **Loop:** l'ultimo fotogramma coincide col primo (l'ultima inquadratura è l'apertura con `t − durata`).

---

## 1. L'utente e il modo di lavorare (REGOLE)

- Risposte in italiano, brevi. Se sbagli, dillo chiaramente e spiega come rimedi.
- **Non iniziare lavori senza una sua richiesta** ("non fare niente per adesso" = si aspetta).
- La voce la genera lui con **Google AI Studio (Gemini TTS), voce "Algenib"**. Quando manda un WAV dicendo
  "usa questo" o "fai il video", **non ritoccarlo**. Può anche mandare una storia sua diversa da quella proposta:
  trascrivi sempre il WAV prima di tutto e lavora su quello che dice davvero.
- Quando chiede **"quanto manca?"**: rispondi subito con percentuale e orario previsto in **ora italiana**, calcolati
  dalla velocità reale misurata nel log del render.
- Vuole ricevere i file (MP4, zip, copertine) direttamente, non solo il codice.
- Disco del container stretto: puoi svuotare cache rigenerabili (pip, uv, modelli Whisper non usati, intermedi già
  consegnati dentro uno zip), **non** cancellare consegne di altri video senza chiedere e non toccare
  `/tmp/remotion-webpack-bundle-*` se il sistema lo nega.

---

## 2. Ambiente

```sh
npm install                                   # Remotion 4.0.536, React 19, TypeScript, esbuild
python3 -m venv .venv
.venv/bin/pip install faster-whisper numpy scipy pedalboard soundfile
python3 tools/fetch_libs.py                   # librerie audio in libs/ (fuori da git)
.venv/bin/python tools/sfx_rec.py             # effetti registrati → public/assets/sfx/rec/ (fuori da git)
```

- Chromium + Playwright sono già nel container di Claude Code: non reinstallarli.
- Font locali in `public/assets/fonts` (Montserrat ExtraBold per i sottotitoli, Luckiest Guy per le copertine, Oswald,
  Permanent Marker, Caveat). **Mai** caricare Google Fonts da URL (Chromium headless non si fida del proxy).
- Licenze: Sonniss GDC = uso commerciale senza attribuzione, **vietato ridistribuire i file grezzi** → `libs/` e
  `public/assets/sfx/rec/` sono in `.gitignore` e non vanno mai committati. Kenney e VSCO 2 CE = CC0.

---

## 3. Mappa della repository

```
src/Root.tsx                      registra ogni composition (id = cartella del video), copertine e fogli di prova
src/lib/                          libreria riusabile dello stile
  Character.tsx                   personaggi (rig v2: gomiti, ginocchia, peso, part, onHead, handL/R, kid, side…)
  CastWW2.tsx                     "costumi" di tutti i personaggi storici (scheda SPECS: giacca, capelli, cappello, baffi…)
  pose.ts                         pose a chiave (poseAt), curve, ritardi secondari (LAG), respiro (idle), pose pronte
  kit.ts                          FPS=30, camAt, camTransform, ramp, mix, clamp, rand, blinkAt, snapAt, bob
  World2D.tsx                     mondo 2.5D a livelli con parallasse + profondità di campo
  fx.tsx                          camera a mano, mosso, polvere, glow, fasci di luce, light leak, glint, gocce, anelli
  Emu.tsx Rabbit.tsx MoonFolk.tsx Animals.tsx   creature animate riusabili
  setsXxx.tsx / winter1914/ / space/            scenografie per epoca/luogo (una libreria per "mondo")
  Stage3D.tsx props3d.tsx         palco 3D a teatrino di carta (solo momenti speciali, oggi poco usato)
src/videos/<id>/                  un video per cartella
  script.txt                      testo della voce
  data/words.json, meta.json      tempi di ogni parola + durata (da transcribe.py)
  data/cues.json                  cue esportati per la musica (export_cues.mjs)
  timeline.ts                     WORDS, TOTAL, DURATION_IN_FRAMES, cue(), cueEnd()
  cues.ts                         storyboard + C (cue) + S (inizio inquadrature) + EV (eventi) + PUNCHES/SHAKES
  transitions.ts                  SOLO DATI: transizione d'ingresso di ogni inquadratura
  ShotsA.tsx … ShotsE.tsx         le inquadrature (una funzione-scena per chiave di S)
  common.tsx                      pezzi comuni (Shot2D, Actor, reach, pathAt, helper del video)
  <Video>.tsx                     montaggio: RENDER, SEGS, Edit (transizioni), punch, grana, sottotitoli, audio
  Captions.tsx, Soundtrack.tsx
src/covers/Covers.tsx             copertine (CoverTitle bianco+ciano, nastro rosso, una scena per video)
public/videos/<id>/voice.wav      voce dell'utente (committata) · music.wav (generata, NON committata)
public/assets/sfx/                effetti sintetici (committati) · sfx/rec/ registrati (NON committati)
tools/                            pipeline (vedi sotto) · tools/music/<id>.py = colonna sonora del video
out/<id>/                         stills, sheets, render, mp4, capcut/, zip (fuori da git)
```

Strumenti in `tools/`:

| Strumento | A cosa serve |
|---|---|
| `estimate_words.py <id>` | tempi stimati + voce muta per lavorare prima che arrivi il WAV |
| `transcribe.py <id>` | faster-whisper `small.en` → parole con tempi riallineate a `script.txt` |
| `export_cues.mjs <id>` | `cues.ts` → `data/cues.json` per gli script Python |
| `check_cues.mjs`, `shot_list.mjs`, `shot_frames.mjs` | controllo cue, elenco inquadrature, fotogrammi rappresentativi |
| `stills.mjs <id> <frame…>` | fotogrammi di controllo (bundle in `out/.stills-bundle`) |
| `sheets.py <id> <prefisso>` | fogli 3×3 con il secondo stampato |
| `music/<id>.py` | colonna sonora → `public/videos/<id>/music.wav` |
| `gen_sfx_*.py` | effetti sintetici nuovi (prefisso per video: `ew_`, `nb_`, `mh_`, `sh_`…) |
| `fetch_libs.py`, `sfx_rec.py` | effetti registrati Sonniss/Kenney |
| `export_audio_plan.mjs <id>` | piano audio (voce, musica, SFX, ducking) in JSON |
| `stems.py <id>` | tracce CapCut + mix di riferimento + zip |
| `remux.sh <id>` | master audio (`master_audio.py`) + video → `out/<id>/<id>-short.mp4` |
| `render.sh`, `render-chunks.sh` | render completo (Short) / a blocchi (video lunghi) |
| `covers.mjs <id> [<id>-b]` | copertine → `out/covers/<id>-cover.jpg` |

---

## 4. Il flusso completo (checklist)

1. Idee (`docs/IDEE_STORIE.md`) → script + titolo → l'utente registra la voce.
2. `public/videos/<id>/voice.wav`, `src/videos/<id>/script.txt` (il testo **realmente** detto).
3. `.venv/bin/python tools/transcribe.py <id>` → controlla la riga "sentite" e l'ultima parola.
4. `timeline.ts` (copiato), **storyboard** in testa a `cues.ts`, poi C, S, EV, PUNCHES.
5. Scenografie/oggetti/personaggi nuovi in una libreria riusabile + **foglio di prova** (composition `xxx-sheet`).
6. Inquadrature (`ShotsX.tsx`), `transitions.ts`, montaggio `<Video>.tsx`, `Captions.tsx`; registra in `Root.tsx`.
7. `npx tsc --noEmit -p .`
8. Fotogrammi ogni 0,5 s → fogli → lista difetti → correzioni → ripeti finché pulito.
9. `node tools/export_cues.mjs <id>` → musica `tools/music/<id>.py` → controllo spettro e livelli.
10. Effetti nuovi (`tools/gen_sfx_<mondo>.py`) → `Soundtrack.tsx` (un effetto per gesto e per transizione).
11. `export_audio_plan.mjs` + `stems.py` → controllo livelli (musica ~10 dB sotto la voce).
12. Render muto staccato → `remux.sh` → `stems.py` di nuovo (zip con il video).
13. Copertine A e B (`covers.mjs`, **mai** mentre un render usa `out/.stills-bundle`).
14. Controllo finale: un fotogramma ogni 0,5 s **dal file MP4 finale**.
15. Invio MP4 + zip + copertine; aggiorna `CLAUDE.md` e `docs/IDEE_STORIE.md`; commit e push su `main`.

---

## 5. Script (REGOLE dai dati del canale)

- **Prima frase = la cosa assurda già in corso**, al presente o come risultato secco. **Mai** iniziare con l'anno o
  con un riassunto. L'anno, se c'è, va alla 2ª–3ª frase. L'utente ha anche chiesto storie "diverse dal solito, senza
  dire le date, racconti assurdi": se una storia funziona senza date, non metterle.
  Esempi buoni: "His helmet is filling with water.", "Australia lost a war… to birds.", "Napoleon is running for his
  life… from a thousand bunnies.", "If you look at a clock twice today, you might wake up… inside your own dream."
- **Si resta nella storia**: una cosa nuova ogni 5–7 s. **Niente blocco didattico a metà** (obiezione + personaggio
  storico + termine tecnico: è lì che la retention crolla). Termini e nomi solo se fanno avanzare la storia.
- Il momento "strano" c'è ma **va variato** ("But here's the twist.", "And it gets stranger.", "Wait, it gets better."),
  e deve essere un fatto concreto. Mai sempre "Now here's the weird part".
- **Nomi famosi presto** se la storia ne ha uno (Napoleon, Hitler, Titanic…).
- Finale: gioco di parole + **loop** (l'ultima riga è un frammento che si legge di fila con la prima; **non** ripetere
  la prima frase intera; **non** usare sempre "So…": "And that's why…", "Because…", "And remember…", "That's how…").
  Se lo script è dell'utente e non ha gioco di parole, si rispetta.
- 35–55 s, 100–150 parole, zero riempitivi. **Fatti verificati**: dove non è certo, "might", "reportedly",
  "the story goes".
- Formato per l'utente: **un solo riquadro di codice**, solo testo parlato, un paragrafo per riga, **nessuna riga vuota**.
- **Titolo YouTube sempre insieme allo script**: una storia, non un'etichetta ("Australia Lost a War… to Birds 🦤"),
  emoji, poi SEMPRE `#animatedhistory` + un secondo hashtag a tema (`#history`, `#space`, `#napoleon`…).

---

## 6. Voce → parole → tempi

```sh
mkdir -p public/videos/<id> src/videos/<id>/data
cp <wav> public/videos/<id>/voice.wav
.venv/bin/python tools/transcribe.py <id>     # → data/words.json [{t, s, e}] + data/meta.json {duration}
```

- `transcribe.py` trascrive **senza prompt** (con il prompt Whisper salta frasi) e riallinea parola per parola al testo
  di `script.txt` (difflib): ortografia e punteggiatura vengono dallo script, i tempi dall'audio. Se l'utente ha
  registrato un testo diverso, prima trascrivi "a crudo" per sapere cosa dice, poi scrivi `script.txt` di conseguenza.
- `timeline.ts` (uguale in ogni video): `cue('frase', dopo?)` = secondo d'inizio della prima parola della frase,
  `cueEnd('frase')` = fine dell'ultima. La ricerca è normalizzata (minuscole, senza punteggiatura). Se una parola
  compare più volte usa il secondo argomento (`cue('helmet', 40)`).
- **Ogni animazione, taglio ed effetto è agganciato a una parola**, mai a secondi scritti a mano: se la voce cambia,
  tutto si riallinea da solo.

---

## 7. Storyboard e `cues.ts`

In testa a `cues.ts` si scrive lo storyboard, **una inquadratura per frase o mezza frase** (media ~1,9 s, mai più di
3–4 s senza un cambio), ognuna con **una gag o immagine forte**: chi fa cosa, con quale oggetto, dove sta la camera.
Domande per ogni riga: qual è l'immagine più forte? che gesto (anticipazione → azione → assestamento)? che oggetto
tocca? dove cade sullo schermo (sopra 1100 px)? che transizione nasce da un oggetto della storia?

Il **primo fotogramma** è l'immagine più forte del video **già in movimento** (il 40% scorre via nel primo secondo).

```ts
import {TOTAL, cue, cueEnd} from './timeline';

/* STORYBOARD (24 inquadrature):
 *  open   primissimo piano del casco: l'acqua si arrampica attorno alla testa, gocce che galleggiano
 *  cant   i guanti tirano l'anello del collo: due strattoni, il casco non si apre, colpo sulla visiera
 *  ...
 *  loop   l'apertura (t − durata) */
export const C = {water1: cue('water'), he1: cue("he can't"), take: cue('take'), off1: cue('off') /* … */};

const at = (x: number, d = 0.05) => Math.round((x - d) * 30) / 30;   // inizio arrotondato al fotogramma
export const S = {open: 0, cant: at(C.he1), /* … */ loop: Math.round((TOTAL - 0.5) * 30) / 30};

/** Eventi delle animazioni: li usano le scene E gli effetti sonori (una sola fonte). */
export const EV = {tug1: C.take - 0.05, tug2: C.off1 - 0.02, tap: C.off1 + 0.3 /* … */};

export const PUNCHES = [C.water1, C.off1 /* 15–25 parole chiave */];
export const SHAKES: number[] = [/* 0–2 colpi forti */];
export {TOTAL};
```

- Il taglio cade ~0,05 s **prima** della parola che apre l'inquadratura (`at(C.x)`).
- Tempi condivisi da scene ed effetti (sequenze di timbri, battute di macchina da scrivere…) stanno in `cues.ts`
  (`STAMP_T`, `TYPE_T`…), **mai** dentro i file di scena: `Soundtrack.tsx` non deve importare le scene.
- `transitions.ts` = solo dati: `EDIT = [{key, type, d}]` nell'ordine di S.

---

## 8. Visual: lo stile e come si costruisce

### 8.1 Regole dello stile
| Elemento | Regola |
|---|---|
| Personaggi | piatti 2D, contorno `#3a2216` spesso (8–12 px a scala 1), colori pieni, ombreggiatura leggerissima. **Niente mani, nasi, orecchie.** Espressività in sopracciglia e bocca; occhi a "O" solo per lo shock |
| Luce "marchio" | **una sola** sorgente calda per scena (lampadina, lanterna, lampione, luce del portello) con cono visibile e pozza di luce |
| Sfondi | più ricchi e dettagliati del personaggio, profondità di campo (fondo sfocato), angoli scuri |
| Palette | base scura e calda (verde bottiglia, legno, ambra); freddi (blu, viola, turchese) per notte, sogno, spazio, raggi X |
| Metafore | ogni concetto astratto diventa un oggetto o un luogo |
| Scritte | **dentro il mondo** (insegne, moduli, schermi, cartellini, giornali), mai riquadri sovrapposti; sopra i sottotitoli |
| Grana | grana pellicola (`assets/fx/grain.png` in overlay, ~0,14–0,16) + vignettatura su tutto |
| Interni | il fondo dell'inquadratura si riempie con oggetti in primo piano sfocati (tavolo, pacchi, tastiera, tazza), mai pavimento vuoto |

### 8.2 Zone dello schermo (1080×1920)
- 0–560: titolo/cielo (in copertina: titolo e nastro). Nel video: aria, sfondi, insegne.
- **600–1100: visi e azione principale** (il gesto chiave a 800–1000 px).
- 1150–1190: **sottotitoli**. Niente visi né scritte importanti qui.
- 1750–1920: interfaccia di YouTube. Niente di importante.
Per mettere un punto del mondo `(wx, wy)` sullo schermo: con camera `{x, y, z}` e ancora `(540, 860)`,
`yschermo = 860 + (wy − y)·z`. Si calcola la `y` della camera perché il gesto cada dove serve.

### 8.3 Come si disegna una scenografia (pattern)
- Una libreria **per mondo/epoca**: `src/lib/<mondo>/` (es. `winter1914/outdoor.tsx|indoor.tsx|paper.tsx`,
  `space/sky.tsx|station.tsx|rooms.tsx|Astronaut.tsx`). Componenti React che restituiscono `<g>` SVG con props
  `x, y, s, t, id` e parametri d'animazione (`open`, `glow`, `dark`, `night`, `psi`…). Riusabili in video futuri.
- Gradienti (`linearGradient`/`radialGradient`) per volume e luce; **pochi filtri SVG** (blur e displacement sono
  lentissimi): profondità di campo e mosso sono dati da `World2D`/`Shot2D`.
- Ogni `id` di gradiente/clip deve essere unico: prefisso passato da fuori o `useId()`.
- Notte/buio: sovrapposizione scura (`dark`/`dim` 0..1) o filtro `feComponentTransfer`, e una luce che resta (le luci
  del casco, la lanterna).
- Movimento sempre vivo: nuvole che scorrono, stelle che brillano, vapore, polvere nella luce, schermi che si
  aggiornano, lampade che oscillano.
- Prima di usarle in scena: **foglio di prova** (composition `<mondo>-sheet`, un fotogramma per pagina) e un'occhiata
  ai fotogrammi.

### 8.4 Ripresa 2.5D (`Shot2D` / `World2D`)
```tsx
<Shot2D id="handrail" t={t} bg="#03050b" hand={0.9}
  camFn={(u) => camAt(u, [[S.handrail, {x: 600, y: 780, z: 1.0}], [S.antenna, {x: 640, y: 820, z: 1.08}]])}
  layers={[
    {depth: 0.3, node: <SpaceBack id="hr" t={t} />},          // lontano: si muove poco
    {depth: 0.9, node: <ModuleWall id="hrw" … />},             // sfondo vicino
    {depth: 1,   node: <Astronaut … part="body" />},          // piano dei personaggi
    {depth: 1,   node: <Handrail … />},                        // oggetto tra corpo e braccia
    {depth: 1,   node: <Astronaut … part="arms" />},
    {depth: 1.2, node: <DeskStuff … />},                       // primo piano (si muove di più)
  ]} />
```
- `depth`: <1 sfondo (parallasse lenta), 1 personaggi, >1 primo piano. `dof: true` sfoca il livello quando lo zoom sale.
- `camAt(t, [[tempo, {x, y, z, r?}, curva?], …])`: interpolazione con curve GSAP (`power2.inOut` di default), zoom
  in scala logaritmica. `camTransform` applica la parallasse per livello.
- `hand` = ampiezza della camera a mano (0,5–1,1); `Shot2D` aggiunge il **mosso direzionale** solo quando la camera
  si muove veloce.
- Movimenti tipici: push-in lento (z +5–10% sull'inquadratura), gru all'indietro (rivelazione), panoramica che segue
  un oggetto, rollio leggero (`r`) nei momenti di squilibrio. Uno solo per inquadratura, motivato dal racconto.
- **Gru tra due scale** (dal dettaglio al campo lunghissimo): due versioni dello stesso mondo, quella dettagliata
  sfuma (opacità legata a `z`) nella versione intera scalata in modo che i punti coincidano.

---

## 9. Personaggi e animazione

### 9.1 `Character` (rig v2)
Origine = piedi; testa al centro `(0, −600)` raggio 165 (bambino: corpo ×0,72, testa ×0,92, centro −464·s, raggio
152·s). Props principali:
- `who`, `expr` (neutral, sleepy, surprised, sly, happy, annoyed, excited, worried, asleep, angry, sad, smug, hold,
  dreamy, eek), `look`/`lookY` (pupille −1..1), `blink`, `mouthOpen` 0..1 (bocca che parla), `tilt` (testa).
- Braccia a due segmenti: `armL/armR` (gradi dal riposo, + verso l'esterno/alto), `elbowL/elbowR`. Lato schermo:
  `L` = sinistra dello schermo, `R` = destra.
- Gambe: `kneeL/R`, `footL/R` (sollevamento), peso `hip`, `squat`, inclinazione busto `lean`.
- `kid`, `onHead` (cappelli, cuffie: coordinate della testa), `onBody` (disegni sul busto), `handL/handR` + `gripL/R`
  (oggetti in mano), `hairSway`, `blush`, `back` (di spalle), `side` + `walk` (profilo con ciclo del passo vero).
- **`part`**: `'body'` (tutto tranne le braccia), `'arms'` (solo braccia e oggetti in mano), `'torso'`, `'head'`.
- Nuovi personaggi storici: **una scheda in `CastWW2.tsx`** (`coat`, `hair`, `hairColor`, `hat`, `face` baffi/occhiali,
  `collar`, `tie`, `buttons`, `medal`…). Sono il "Barone" con capelli e vestito diversi: **non imitare** l'aspetto
  reale di persone vere. Hitler eventuale: caricatura senza simboli nazisti, nessun saluto.

### 9.2 Pose a chiave (`src/lib/pose.ts`)
```ts
const p = poseAt(t, [
  [EV.slam - 0.4, REST],
  [EV.slam - 0.06, {armR: 70, elbowR: -20, lean: -6}, 'in'],     // ANTICIPAZIONE: carica all'indietro
  [EV.slam,        {armR: 20, elbowR: 4,  lean: 8, squat: 0.2}, 'snap'],  // COLPO
  [EV.slam + 0.45, {armR: 24, elbowR: 10, lean: 2},  'spring'],   // ASSESTAMENTO elastico
]);
<Actor who="clerk1914" expr="sly" x={…} y={…} s={0.9} t={t} pose={p} />
```
- Curve: `io` morbida, `in` (parte piano: anticipazione), `out`, `back` (supera e torna), `spring` (arriva veloce e
  oscilla: peso), `snap` (colpo secco), `hold` (gradino), `lin`.
- Chiavi **sparse per proprietà** (ogni proprietà interpola solo tra le chiavi che la definiscono).
- **Movimento secondario** automatico (`LAG`): gomiti +0,06 s, testa +0,08 s, trecce +0,14 s.
- **Mai statue**: `Actor` somma il respiro `idle(t, seed)` (spalle, peso, testa) con `seed` diverso per personaggio.
- Pose pronte: `REST`, `HANDS_HIPS`, `ARMS_UP` (a V, non dietro la testa), `SHRUG`, `WAVE_R`, `POINT_R`, `HUG`, `CHIN_R`.
- Curve d'oggetto (`videos/emu-war/common.tsx`): `spring(t, at)`, `wob(t, at, amp, freq, decay)` (oscillazione
  smorzata), `land(t, at, h)` (caduta con schiacciamento), `hop(t, at)` (salto con anticipazione), `flick` (sguardi
  che scattano).
- Vivi sempre: **battiti di ciglia** (`blinkAt(t, seed)`), **bocca** quando un personaggio in scena parla
  (`chatter(t, a, b)`), cambi di espressione **sulla parola chiave**, sudore/blush nei momenti giusti.

### 9.3 Mani che toccano le cose
- `reach(attore, lato, x, y, bend)` = cinematica inversa: angoli di braccio e gomito perché la mano arrivi su un
  punto del mondo (timbro, maniglia, pagina, corrimano). `pathAt(t, [[tempo, {x, y}, curva], …])` = traiettoria della
  mano a chiavi. La mano **segue davvero** l'oggetto (l'angolo della pagina che gira, la maniglia che ruota).
- Gli oggetti in mano ruotano col busto: compensa con `rotate(angolo − lean)`.
- Lo sbraccio è limitato (braccio 112 + avambraccio 108 a scala 1): se il bersaglio è lontano avvicina il personaggio,
  non stirare il braccio.

### 9.4 Regole fisiche (REGOLA: "le persone attraversano gli oggetti, SBAGLIATISSIMO")
1. Ordine: **corpo (`part="body"`) → oggetto (bancone, tavolo, libro, corrimano, altro personaggio) → braccia
   (`part="arms"`)**; la testa sopra se serve.
2. Chi sta dentro una casa/finestra si ritaglia nel vano (`clipPath`); chi sta in una cassa o un sacco: il contenitore
   si disegna dopo e copre il corpo.
3. Le mani a riposo stanno SUL piano, mai sotto o dentro.
4. Traiettorie di oggetti e mani controllate contro i visi (distanza dai centri delle teste: adulto 165·s, bambino
   152·s, +40 per trecce/cappelli). Mai un oggetto che fluttua davanti a un viso.
5. Mai due teste a contatto: almeno 20 px tra i cerchi; niente busti inclinati l'uno verso l'altro.
6. Bambini (braccia corte): braccia alzate finiscono dietro testa e trecce → per salutare/esultare braccia aperte
   (`arm ~80`, `elbow ~40`) disegnate **dopo** la testa.
7. Personaggio visto di fronte che si tira lungo un corrimano: il corrimano sta **dietro** il corpo, le mani **non** si
   incrociano davanti al petto e **non** passano davanti al viso (la mano lascia la presa prima).
8. Camminate: ciclo del passo vero (`side` + `walk = stepPhase(s, f)`, traslazione `stepX(s, f, scala)`): piede fermo
   a terra mentre il corpo avanza, braccia in opposizione, testa su e giù due volte per ciclo. Animali con i loro
   helper (`emuX`, `hopX`, `trotX`, `bunX`): mai piedi che scivolano.

### 9.5 Creature e personaggi speciali già pronti
`Emu.tsx` (corsa con IK, head-bob), `Rabbit.tsx` (salto a pose chiave), `MoonFolk.tsx` (uomo-pipistrello, unicorno,
castoro), `Animals.tsx` (maiale col trotto, ratto, gatto, insetto), `space/Astronaut.tsx` (tuta, casco con dentro la
testa vera di `Character`, acqua nel casco `water={a, over, t}`, `astroReach`, `toLocal/toWorld`, `helmetLift`,
`dim`, `WaterBall`). Per creature nuove: stessa filosofia (pose chiave, follow-through, contorno spesso).

---

## 10. Montaggio, transizioni e punch

### 10.1 Il file di montaggio
```tsx
const RENDER: Record<keyof typeof S, (t: number) => React.ReactNode> = {
  open: (t) => <OpenScene t={t} />, /* … */
  loop: (t) => <OpenScene t={t - TOTAL} />,          // LOOP: l'apertura con il tempo spostato
};
export const SEGS = EDIT.map((e) => ({start: S[e.key], render: RENDER[e.key], in: {type: e.type, d: e.d}}));
// Edit: trova l'inquadratura corrente; se si è entro d/2 da un taglio con transizione, disegna A (uscente) e B
// (entrante) con l'effetto; q = ramp(t, s − d/2, s + d/2, 'power2.inOut').
export const MyVideo = () => {
  const t = useT();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{...usePunch(t), transformOrigin: '50% 42%'}}><Edit t={t} /></AbsoluteFill>
      <FilmFX />            {/* grana + vignettatura (+ micro-flicker caldo nelle storie d'epoca) */}
      <Captions />
      {!getInputProps().stills && <Soundtrack />}   {/* i fotogrammi di controllo saltano l'audio */}
    </AbsoluteFill>
  );
};
```
Ogni scena riceve il tempo **assoluto** `t` e lo usa con i cue: durante le transizioni A e B sono vivi entrambi.

### 10.2 Punch (REGOLA)
Sulle parole di `PUNCHES`: zoom +3,5% e scossa ±7 px con attacco 0,04 s e decadimento `exp(−7·Δt)`; su `SHAKES`:
+5% e ±22–24 px. Le parole chiave cadono sempre su un punch **o** su un cambio di espressione.

### 10.3 Transizioni
- **Base** (la maggioranza): `cut`, `dissolve` (0,25–0,3 s, mai di più), `whip` orizzontale 0,22 s e `whipUp`
  verticale 0,24 s (traslazione di uno schermo + blur fino a 30 px).
- **Speciali: 2–5 nuove per ogni video, nate da un oggetto della storia**, 0,3–0,8 s, che portano avanti il racconto.
  Mai riciclare quelle di un video precedente come "firma". Catalogo già fatto (da non ripetere uguale):
  Clock Dream (lampadina che si spegne, match cut viso su viso, flash ai raggi X, linea scanner, zoom nella pupilla),
  Pig Trial (sigillo di ceralacca, pergamena, portone), Window Fall (drop, finestra ad arco, tipover a domino),
  Mincemeat (timbro, cartellina, otturatore, periscopio, onda, foglio), Eyelash (palpebra, serratura, increspatura,
  foto che vola, foglio piegato, luce del ricordo), Emu War (emù davanti alla camera, polvere, spighe, binocolo, iris
  d'epoca), Napoleon (tricolore, bicorno, gabbia, tana, inchiostro), Moon Hoax (pressa, prima pagina che gira,
  oculare, pipistrello, carta che brucia, dentro l'illustrazione), Mailed May (folata di neve, lampada che si accende,
  annullo postale, treno davanti alla camera, giornale che gira, zoom nel francobollo), Space Helmet (disturbo radio,
  capriola di 180°, luce del portello, diaframma rotondo, dentro la goccia).
- Come si implementano (in `Edit`): `clipPath: circle(r at x y)` per iris/portelli/serrature; overlay SVG disegnato
  sopra (neve, timbro, treno, gocce, rumore radio); `transform` (rotate per la capriola, scale per gli zoom) con
  `filter: blur()` a metà; dissolvenza con lampo di luce in `mixBlendMode: 'screen'`. A metà (`ql ≥ 0,5`) si passa da
  A a B, nascosti dall'overlay.
- **Ogni transizione ha il suo effetto sonoro** (vedi 12.3).
- Non fare dissolvenze tra due inquadrature dello stesso personaggio in posizioni diverse (sembra doppio): taglio.

### 10.4 Il loop
L'ultima voce di `EDIT` è `loop` (inizia ~0,5 s prima della fine) con una transizione che riporta all'apertura
(`OpenScene` con `t − TOTAL`). Così l'ultimo fotogramma è identico al primo e YouTube riparte senza stacco. Anche la
musica riparte sulla stessa griglia (vedi 11.3).

---

## 11. Sottotitoli

- Montserrat ExtraBold 800, bianco, contorno nero spesso (stroke ~15 px, `paintOrder: stroke`) + ombra nera al 45%
  spostata (5, 8); centrati a **y = 1180**.
- Blocchi di **1–3 parole**, spezzati sulla punteggiatura; mai una parola orfana (4 parole → 2 + 2); un blocco non
  supera ~20 caratteri. Dimensione 88 px (76 se il testo è lungo), ridotta per stare in 980 px.
- Comparsa con "pop" (`back.out(2.5)` in 0,13 s, scala 0,82 → 1). Un blocco resta fino a 0,45 s dopo l'ultima parola
  o fino al blocco successivo. Punteggiatura finale e virgolette tolte.

---

## 12. Audio

### 12.1 Livelli finali (REGOLA)
| Traccia | Livello (in `stems.py`, con il mix a −14 LUFS) |
|---|---|
| Voce | ~ −14/−19 LUFS (la voce dell'utente così com'è) |
| Musica | **~10 dB sotto la voce** (a −20/−21 dB sotto l'utente la sente "troppo bassa") |
| Effetti di transizione | ~ −25/−27 LUFS |
| Effetti di oggetti/gesti | ~ −25/−26 LUFS |
| Impatti | ~ −28/−30 LUFS |
In `Soundtrack.tsx`: `MUSIC_LEVEL` 0,6–0,72 (regolalo finché la musica sta ~10 dB sotto), `DUCK_TO 0.65`, ducking
sulle parole con attacco 150 ms e rilascio 800 ms. Master finale **−14 LUFS integrati, picco reale ≤ −1 dBTP misurato
dopo la codifica AAC 320k** (`tools/master_audio.py`).

### 12.2 Musica (REGOLE)
- **Stile sintetizzato** dei primi Short (pizzicato Karplus-Strong, marimba/celesta, pad, basso morbido, ticchettii,
  riser, silenzi netti). **Bocciate**: l'orchestra campionata VSCO come colonna sonora e i campioni "detective jazz".
- **Ogni video ha una musica NUOVA**: tonalità, tempo, groove, tema e strumenti diversi dai precedenti (già usati:
  Clock Dream/Eyelash pizzicato furtivo; Pig Trial Re dorico liuto e bordone; Window Fall Sol dorico viola e tuba;
  Emu War marcetta Sol maggiore 112 BPM banjo e tuba; Napoleon galop Do minore 152 BPM corni e piffero; Moon Hoax
  valzer Re minore 150 BPM carillon e coro; Mailed May shuffle La maggiore 128 BPM armonica e pianoforte giocattolo;
  Space Helmet suspense Re minore 92 BPM bip di telemetria, armonica di vetro, gocce accordate).
- **Composta sulla timeline**: sezioni = inquadrature (`S`), accenti = parole (`C`) da `data/cues.json`.
  **Silenzi netti** (anche la coda del riverbero tagliata) subito prima dei climax e delle battute chiave;
  ostinati che accelerano nelle salite; il finale si apre (cambio di modo/tonalità) quando la storia si risolve.
- **Griglia fissa dal secondo 0**, così negli ultimi 0,5 s il groove d'apertura riparte identico e il loop è perfetto.
- Campanelle e suoni acuti **ammessi** se belli (timbro ricco, attacco morbido, coda naturale; mai sinusoide nuda).
- **VIETATO**: gran cassa sui colpi, sub-drop, boati, il vecchio `drum()`, il "battito" grave. Niente sotto i 45 Hz.

Struttura di `tools/music/<id>.py` (dsp in `tools/dsp.py`: `SR=44100`, `lp`, `hp`, `bp`, `adsr`, `mtof`, `reverb`,
`save`):
```python
CUES = json.loads((ROOT/'src/videos/<id>/data/cues.json').read_text()); C, S, TOTAL = CUES['C'], CUES['S'], CUES['total']
dry, wet = zeros((N+6*SR, 2)), zeros(...)      # bus asciutto e mandata al riverbero
GATE, CUTS = ones(...), []                     # silenzi netti
def place(x, at, gain, send, p): ...           # piazza un suono (mono→stereo con pan), si ferma ai CUTS
def silence(a, b): ...                          # GATE a zero tra a e b + taglio delle code
# STRUMENTI (modelli fisici/additivi, mai campioni): ks() Karplus-Strong vettorializzato e accordato,
#   pad() seghe additive stonate ±7 cent con filtro che si apre, celesta/box (barra: parziali 1·2,76·5,40),
#   glass (parziali quasi armonici con battimento), bass (seno + sega filtrata), flute (seno+armoniche+soffio,
#   vibrato in ritardo), blip (seno con FM leggera), riser (rumore filtrato che sale + tono che glissa)…
# PEZZI: pulse() sulla griglia, bass_pedal(), ostinato(accel=…), stab(), gliss()
# ================= COMPOSIZIONE (l'unica parte da riscrivere ogni volta), sezione per sezione sui cue
# MIX: riverbero sulle mandate spezzato sui CUTS → Pedalboard: HPF 45 Hz ×2, low shelf −1/−3 dB a 150 Hz,
#   −1,5/−1,8 dB a 400 Hz, −2 dB a 2,8 kHz (spazio per la voce), high shelf +0,6 dB, compressore 2:1;
#   eventuale saturazione morbida tanh; GATE; normalizzazione a −20 LUFS con alimiter → public/videos/<id>/music.wav
```
Controlli dopo la generazione (non si può "ascoltare"): loudness ogni 0,25 s (i silenzi devono stare dove previsto),
bande di energia (sotto 90 Hz **< ~20%** del totale; se di più, abbassa basso e pad gravi, HPF 110 Hz sui pad),
picco < −0,5 dBFS, spettrogramma (`ffmpeg showspectrumpic`). Se l'utente chiede di sentire prima, mandagli il mix di
riferimento e la sola musica e aspetta.

### 12.3 Effetti sonori (SFX)
- **Un effetto per ogni gesto** (timbro, pagina, maniglia, guanto che afferra, porta, francobollo, goccia, respiro…)
  e **uno per ogni transizione**, agganciati a `EV`/`S` (leggermente in anticipo: −0,02/−0,05 s; i whoosh di
  transizione partono a `s − d/2 − 0,04`).
- Fonti:
  1. **Sintetici** in `tools/gen_sfx_<mondo>.py` → `public/assets/sfx/<prefisso>_*.wav` (committati): impulsi +
     risonanze modali + grani, stanza con prime riflessioni, varianti casuali, normalizzati (`save(target_db=−20/−22)`).
     Esempi: respiro nel casco (rumore filtrato con formanti + prime riflessioni a 1–5 ms), gorgoglio (bolle
     accordate), sibilo che sale, ali di pelle, zoccoli, pressa, crollo SENZA boato.
  2. **Registrati** Sonniss GDC + Kenney (`tools/libs/sonniss.txt` → `fetch_libs.py` → `sfx_rec.py` →
     `public/assets/sfx/rec/`, 48 kHz, tagliati, normalizzati, serie divise in `nome_1…`; NON committati). `sfx_rec.py`
     scarta da solo gli effetti "tipo esplosione".
- **Controllo anti-esplosione (REGOLA)** prima di usare un effetto: energia sotto i 90 Hz e coda. Scarta tutto ciò
  che ha >~40% sotto i 90 Hz con coda grave > 0,5 s. File noti da **non usare**: `flash.wav` (il boato del Demon Core),
  `hit_soft`, `fist_slam`, `pen`, `hatch_clang`, `heavy_door`, `metal_thud`, `kachunk`; e i fischi tonali `k_creak`,
  `wh_pang`.
- **NIENTE AMBIENTI** (`BEDS = []`): niente loop di vento, folla, sala, ronzii. I suoni di scena sono solo puntuali.
  Un suono lungo legato a un'inquadratura (treno) si accorcia con `dur` e dissolvenza.
- `Soundtrack.tsx`:
```tsx
const L = {whoosh: 0.34, whip: 0.36, hit: 0.34, cloth: 0.28, small: 0.26, radio: 0.22, metal: 0.3 /* per categoria */};
const trans = (at, type, d): Hit[] => { const s = at - d / 2; switch (type) {
  case 'whip': return [{at: s - 0.04, src: R('wh_swish'), vol: L.whip}];
  case 'dissolve': return [{at: s - 0.05, src: R('wh_air'), vol: L.whoosh * 0.4}];
  /* una voce per ogni transizione speciale */ } };
const SCENE: Hit[] = [{at: EV.grip - 0.04, src: R('k_leather_2'), vol: L.cloth}, /* … uno per gesto */];
export const HITS = [...EDIT.filter((e) => e.type !== 'cut').flatMap((e) => trans(S[e.key], e.type, e.d)), ...SCENE]
  .map((h) => ({...h, vol: h.vol * 1.4}));      // SFX_GAIN 1.4
export const BEDS = [];                          // niente ambienti
// render: <Audio voce/>, <Audio musica volume={MUSIC_LEVEL·(1−(1−DUCK_TO)·DUCK[f])}/>, una <Sequence> per effetto
// (durationInFrames se c'è dur, con dissolvenza finale ≤0,3 s). Esporta VOICE, MUSIC, HITS, BEDS, DUCK, MUSIC_LEVEL, DUCK_TO.
```

---

## 13. Controlli prima del render (obbligatori)

1. `npx tsc --noEmit -p .`
2. Prima le inquadrature nuove, fitte sui gesti (ogni 3 fotogrammi sul colpo), poi **tutto il video ogni 0,5 s**:
   ```sh
   node tools/stills.mjs <id> $(seq 0 15 <ultimo_frame>)
   python3 tools/sheets.py <id> a        # out/<id>/sheets/a_*.jpg, 9 fotogrammi per foglio con il secondo
   ```
   Guarda **ogni** foglio. Per i dettagli ritaglia a piena risoluzione (`ffmpeg -vf crop=…`).
3. Cosa cercare: compenetrazioni; visi o azione sotto i 1100 px o coperti dai sottotitoli; personaggi tagliati;
   braccia nascoste dietro la testa; mani incrociate o davanti al viso; oggetti che fluttuano davanti ai visi; teste a
   contatto; pavimento vuoto; testi illeggibili o mezzi coperti; espressioni sbagliate (alcune "eek"/"angry" sembrano
   sorrisi: usa `surprised`, `annoyed`, `worried`); elementi poco leggibili (es. l'acqua nel casco va disegnata
   chiara e brillante con bordo bianco); transizioni troppo nere o troppo lunghe; il loop.
4. Scrivi la lista dei difetti, correggi tutto, rigenera i fotogrammi delle inquadrature toccate e ricontrolla finché
   un giro intero non trova più niente.

---

## 14. Render, master, CapCut

```sh
df -h /                                   # servono ~600 MB liberi (mkv ~180 MB, mp4 ~70–100 MB, zip ~120–150 MB)
# render MUTO, staccato, sul bundle già aggiornato dall'ultimo stills.mjs (~8 fps, 2–4 min per 45 s)
(setsid nohup npx remotion render out/.stills-bundle <id> out/<id>/<id>-video.mkv --codec=h264-mkv \
  --video-bitrate=30M --concurrency=4 --muted --props='{"stills":true}' > out/<id>/render.log 2>&1 &)
tail -c 300 out/<id>/render.log           # avanzamento ("Rendered n/N", poi "Encoded")
node tools/export_audio_plan.mjs <id> && .venv/bin/python tools/stems.py <id>   # mix + tracce
sh tools/remux.sh <id>                     # → out/<id>/<id>-short.mp4 (−14 LUFS, ≤ −1 dBTP, H.264 CRF 20, tetto 16 Mbps)
.venv/bin/python tools/stems.py <id>       # di nuovo: ora lo zip contiene anche il video senza audio
```
- Il bundle `out/.stills-bundle` contiene il codice del momento in cui è stato creato: dopo una modifica rifai
  `stills.mjs` (che lo ricostruisce) prima del render. **Non** lanciare `covers.mjs` mentre il render lo usa.
- Per aspettare il render **non** usare `pgrep -f "<pattern>"` dentro una shell che contiene lo stesso pattern
  (trova sé stessa e non finisce mai): controlla il log o il PID. Non uccidere processi con `pkill -f`.
- Il `.mkv` muto è un intermedio: dopo il remux si può cancellare (lo zip contiene già il video).
- Video lunghi: `render-chunks.sh` (bundle una volta, blocchi già fatti saltati), `Q="--video-bitrate=9M"`, uscita
  `<id>-youtube.mp4` con tetto 5 Mbps per stare sotto i 400 MB.
- Solo audio cambiato? Niente nuovo render: rifai musica/Soundtrack → `stems.py` → `remux.sh`.

**Pacchetto CapCut** (`out/<id>/<id>-capcut.zip`): `0_video_senza_audio.mp4`, `1_voce.wav`, `2_musica.wav` (già con
ducking), `3_sfx_transizioni.wav`, `4_sfx_impatti.wav`, `5_sfx_oggetti.wav`, `mix_completo_riferimento.wav`. Tutte le
tracce durano quanto il video e partono a 0:00 (basta allinearle all'inizio), stesso equilibrio del video finito,
guadagno massimo senza clipping. I file `wh_*`, `tr_*`, `rise*` vanno tra le transizioni; `boom*`, `hit_*`, `k_punch*`,
`k_soft*` tra gli impatti; il resto tra gli oggetti. Video lunghi: tracce MP3 320k.

**Controllo finale sul file consegnato:**
```sh
ffmpeg -i out/<id>/<id>-short.mp4 -vf "fps=2,scale=216:384,tile=10x5" -frames:v 1 check_a.jpg
ffmpeg -ss 25 -i out/<id>/<id>-short.mp4 -vf "fps=2,scale=216:384,tile=10x5" -frames:v 1 check_b.jpg
```
e verifica la loudness stampata da `remux.sh` (I ≈ −14 LUFS, picco ≤ −1).

---

## 15. Copertina (miniatura 1080×1920) — ricetta approvata

- **Titolo enorme in alto su due righe** (Luckiest Guy, contorno scuro spesso + ombra): riga 1 **bianca**, riga 2
  **ciano acceso `#00eaff`** (`TITLE_COLOR`), 2–4 parole per riga, una **domanda o curiosità vera** ("BAT-MEN ON /
  THE MOON?!", "DROWNING / IN SPACE?!"). Componente `CoverTitle`.
- Sotto, a y ≈ 528, un **nastro rosso** (`#d32a1e`, testo bianco) che racconta la storia vera in una riga
  ("NEW YORK BELIEVED IT · 1835", "TRUE STORY · SPACEWALK").
- **Il soggetto più forte ENORME al centro**, che guarda lo spettatore con un'espressione esagerata; viso tra ~650 e
  ~1300 px; **niente copre il viso del protagonista**.
- **Controluce/alone dietro** (raggi a ventaglio in `screen` + gradiente radiale), colori saturi, contrasto alto
  (`filter: saturate(1.25) brightness(1.06) contrast(1.08)`), scintille a stella.
- **Secondo personaggio in basso** (di solito a sinistra) sconvolto: occhi a "O", bocca aperta.
- **Oggetto-prova con un timbro rosso** (di solito in basso a destra): "FAKE NEWS", "MAILED!", "ABORTED".
- Niente di importante sotto i ~1750 px. Grana + vignettatura + sfumatura scura in alto (`CoverFX`).
- **Sempre due varianti**: A consigliata + B (titolo e nastro diversi). Codice in `src/covers/Covers.tsx`
  (componente `XxxCover({l1, l2, ribbon})` + due export + due voci in `COVERS`), render
  `node tools/covers.mjs <id> <id>-b` → `out/covers/<id>-cover.jpg`, `<id>-b-cover.jpg`. Guardale prima di inviarle.

---

## 16. Consegna e chiusura

1. Invia all'utente: `out/<id>/<id>-short.mp4`, `out/<id>/<id>-capcut.zip`, `out/covers/<id>-cover.jpg`,
   `out/covers/<id>-b-cover.jpg` (tutto < 400 MB).
2. Messaggio in italiano, breve: cosa contiene il video (durata, inquadrature, transizioni nuove, musica, effetti),
   le due copertine (A consigliata), il **titolo YouTube** proposto, eventuali dubbi sui fatti, cosa hai cancellato
   per fare spazio.
3. Aggiorna `CLAUDE.md` (sezione del video: cosa è stato fatto, librerie nuove, lezioni) e `docs/IDEE_STORIE.md`
   (stato dell'idea). Commit in italiano con il trailer di attribuzione richiesto e push su `main`.

---

## 17. Video lunghi 16:9 (stesso stile)

- 1920×1080, `World2D` con `w/h/anchor` (`W16`, camera `{x: 960, y: 540, z: 1}`), sottotitoli fino a 5 parole a
  ~985 px (visi e scritte sopra i ~900 px), cartellini con nome e ruolo in alto.
- Voce in 5 parti (~2 min ciascuna) unite con pause di 0,6 s; script dato in 5 riquadri.
- Struttura: si parte dal momento più assurdo, mini colpo di scena ogni 60–90 s, un "debito" aperto all'inizio e
  pagato alla fine, capitoli brevi; schermata finale di ~12 s con due cornici per i video dell'end screen e un sigillo
  rosso (Iscriviti).
- Render a blocchi, master con tetto 5 Mbps, copertina 16:9 in `src/covers/CoverWide.tsx`.

---

## 18. Lezioni dai feedback (non ripeterle)

- **Walk in Circles**: camminata che scivola e braccia che oscillano di lato → ciclo del passo vero con profilo.
  Tutto in 3D è stato scartato: base 2.5D, 3D solo per pochi momenti speciali (oggi quasi mai).
- **Demon Core / Mincemeat / Dumb Wars**: il boato grave ("WHOOMP") è odiato → controllo anti-esplosione su ogni effetto.
- **Eyelash**: conta la qualità dell'animazione, non muovere di più la camera. Musica orchestrale e jazz bocciate.
- **Prova three.js**: "restiamo sul classico 2.5D" → three.js solo se lo chiede.
- **Ambienti in loop**: non gli piacciono → `BEDS` vuoto.
- **Clock Dream (dati)**: il 40% scorre via nel primo secondo e la retention crolla al blocco didattico → apertura
  nell'azione, niente lezione a metà.
- **Mailed May v1**: "le persone attraversano gli oggetti, SBAGLIATISSIMO" → regole fisiche (9.4).
- **Mailed May v2**: "fa tutto schifo, rifai da capo" → storyboard con una gag per inquadratura, composizioni pulite,
  controlli fitti, un effetto per gesto. Visi sopra i 1100 px, niente teste a contatto, fondo pieno negli interni.
- **Space Helmet**: mani che si incrociano o passano davanti al casco; acqua poco visibile sul vetro scuro; controllore
  e equipaggio coperti dai sottotitoli; astronauta che spariva entrando nel portello (il contenuto dentro un
  `<g transform>` va riportato alle coordinate locali); espressioni che sembravano sorrisi → tutti corretti con un
  secondo giro di controlli. Musica con troppi bassi (42% sotto 90 Hz) → abbassati.
- Musica a −20/−21 dB sotto la voce = "troppo bassa": ~10 dB.

---

## 19. Prima di dire "fatto"

- [ ] Il video dice esattamente ciò che c'è nel WAV; i cue sono tutti agganciati a parole.
- [ ] Primo fotogramma forte e già in movimento; loop: ultimo fotogramma = primo.
- [ ] Ogni inquadratura ha la sua immagine forte; nessuna ferma più di 3–4 s; 2+ transizioni nuove.
- [ ] Giro completo di fotogrammi ogni 0,5 s pulito (fisica, visi sopra i 1100 px, sottotitoli liberi, niente vuoti).
- [ ] Musica nuova, ~10 dB sotto la voce, silenzi netti al posto giusto, bassi sotto controllo.
- [ ] Un effetto per gesto e per transizione, nessun boato, niente ambienti.
- [ ] MP4 a −14 LUFS / ≤ −1 dBTP, controllato sul file finale; zip CapCut con video e 5 tracce + mix.
- [ ] Copertine A e B secondo la ricetta; titolo YouTube con `#animatedhistory` + secondo hashtag.
- [ ] `CLAUDE.md` e `docs/IDEE_STORIE.md` aggiornati; commit e push.
