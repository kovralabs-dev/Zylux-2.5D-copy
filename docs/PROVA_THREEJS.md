# Prova three.js (27/10/2026): come è stata fatta

**Stato: solo una prova, ARCHIVIATA.** L'utente ha detto: "restiamo sul classico 2.5D come abbiamo sempre fatto".
Questo file serve solo se un giorno chiederà di nuovo video "con più 3D" in three.js. Finché non lo chiede, i video si fanno in 2.5D (World2D/Stage3D).

Clip di prova: i primi 6,6 s di "Napoleon and the Bunnies" ("Napoleon is running for his life… from a thousand bunnies. It's 1807."), con la stessa voce, la stessa musica e gli stessi cue dello Short. Ne esistono due versioni:

| | **A – personaggi 3D** (`src/videos/three-demo`, composition `three-demo`) | **B – personaggi 2D nel mondo 3D** (`src/videos/three-cutout`, composition `three-cutout`) |
|---|---|---|
| Personaggi | rifatti come modelli 3D "cartone" (sfere/capsule, ombreggiatura a 3 toni, contorno marrone) | i NOSTRI disegni SVG identici (Character, Rabbit.tsx) su sagome di carta nel 3D |
| Camera | primo piano frontale → gru → discesa sul cartello | carrellata laterale → gru sul branco → discesa sul cartello |
| Più vicina allo stile del canale | no (sembra un altro cartone) | **sì** (è quella da riprendere se l'utente torna sul 3D) |

Divisione dei compiti (richiesta dell'utente): **three.js** = mondo 3D, luce, ombre, camera e animazioni 3D; **Remotion** = sottotitoli, effetti pellicola, punch e audio, come sempre.

## Pacchetti
`three@0.180.0`, `@react-three/fiber@9.3.0` (React 19), `@remotion/three@4.0.536` (stessa versione di remotion), `@types/three`, `@types/react-dom@19` (serve per `renderToStaticMarkup`). Sono già in `package.json`.

## Render senza GPU
- Sempre con `--gl=swangle` (WebGL software). Fotogrammi di controllo: `GL=swangle node tools/stills.mjs <id> <frame…>` (stills.mjs legge la variabile GL).
- Render muto: `npx remotion render src/index.ts <id> out/<id>/<id>-video.mkv --codec=h264-mkv --crf=16 --gl=swangle --concurrency=3 --muted --props='{"stills":true}'` (staccato con setsid/nohup, come gli altri).
- Velocità misurata: ~0,65 fotogrammi/s con concurrency 3 (198 fotogrammi in 5–6 min). Uno Short di 55 s ≈ 40 min. Il 2.5D SVG è circa 3 volte più veloce.
- Il canvas è a 1080×1920 senza antialias (`gl={{antialias: false}}`) e con `flat` (niente tone mapping: i colori restano quelli della palette).
- Audio della prova: tracce del pacchetto CapCut dello Short (voce, musica, impatti, oggetti) tagliate a 6,6 s + 2 whoosh di camera, poi `tools/master_audio.py` → `ffmpeg` mux (vedi la sezione "Audio" più sotto).

## Sincronizzazione con Remotion (importante)
- `ThreeCanvas` di `@remotion/three` usa `frameloop="never"` e fa `advance()` in un `useEffect` a ogni cambio di fotogramma. Quindi **tutto ciò che muove la scena va in `useLayoutEffect`** (gira prima degli effect): matrici delle istanze, camera, uniform del vento, bandiere.
- Tutto deterministico: posizioni calcolate da `t = frame / 30`, numeri casuali con `rng(seed)` (in `three-demo/toon.ts`), mai `Math.random` né orologi.
- Texture caricate in modo asincrono (font, disegni SVG): `delayRender` → disegno → `texture.needsUpdate = true` → `advance(performance.now())` (da `useThree`) → `continueRender`. Senza il secondo `advance` il fotogramma esce con la texture vecchia (è successo col cartello "1807").

## Versione B: i disegni 2D dentro il 3D (`src/videos/three-cutout`)
- `cutout.ts`:
  - `svgMarkup(elemento, w, h, viewBox)`: `renderToStaticMarkup` di React → stringa SVG autonoma. Funziona perché i componenti dei personaggi sono funzioni pure, senza hook (Character, Who2, Rabbit2, CoatTails).
  - `paintSvg(svg, canvas)`: Blob → `Image` → `drawImage` sul canvas → `CanvasTexture`.
  - `cardMaterial(tex, cella?)`: MeshBasic senza luce (colori identici al 2D), trasparente, `depthWrite: false`, con nebbia; con l'atlante ogni istanza sceglie la cella con l'attributo `aCell` (shader: `vMapUv = aCell + uv * cella`).
  - `blobTexture()`: ombra morbida a terra (ellisse sfumata).
  - Scala: `MPP = 0.002` (1 px dei disegni a scala 1 = 2 mm; Napoleone col bicorno ≈ 1,9 m).
- `CutNapoleon.tsx`: Napoleone (`Who2 who="napoleon" side={1} walk={stepPhase(t, 2.3)}` + `CoatTails`, come OpenScene dello Short) ridisegnato **a ogni fotogramma** su un canvas 680×1120 (viewBox -340 -1080 680 1120, piedi a y=0). Avanza di `stepX(t, f, s) * MPP` metri: piedi fermi a terra.
- `CutHerd.tsx`: ~1000 conigli.
  - **Atlante** disegnato una volta all'avvio: 10 fasi del salto × 7 manti × 2 espressioni (angry, hungry), celle 320 px, coniglio a scala 0,6 con i piedi a y=268 della cella.
  - Due `InstancedMesh` (conigli dietro Napoleone, `renderOrder` 1; davanti, `renderOrder` 3; Napoleone 2): a ogni fotogramma le istanze sono **ordinate dalla più lontana alla più vicina** (la trasparenza non scrive la profondità, quindi l'ordine conta).
  - Salto come lo Short: falcata uguale per tutti (0,368 m = 230 px × 0,8 × MPP), il corpo avanza solo nella prima metà del ciclo (`adv` = hopX), frequenza = velocità di Napoleone / falcata (±3%).
  - Le sagome guardano la camera (rotazione Y) e **si inclinano indietro del 75% dell'angolo della camera** quando sale (teatrino di carta, come Stage3D). Ombra a terra che si rimpicciolisce durante il volo.
  - Il branco è un'onda larga in profondità (z fino a -22 m) e corta in x: con il formato verticale la gru vede il branco riempire il quadro dal basso in alto.
- **Limite delle sagome:** vanno bene viste di lato o dall'alto; non girare la camera attorno a un personaggio (il disegno è piatto). Se servisse la vista di fronte: un secondo atlante con `view="front"` e cambio per angolo camera/direzione.
- Alfa NON premoltiplicata: il bordino scuro della filtratura cade sul contorno marrone dei disegni e non si vede.

## Versione A: personaggi 3D "cartone" (`src/videos/three-demo`)
- `toon.ts`: `MeshToonMaterial` con mappa a 3 toni (96/178/255, filtro Nearest) = le tre tinte a/b/c dei disegni; **contorno** = "scafo rovesciato" (`outline(px)`: la stessa mesh, facce interne, gonfiata **in spazio schermo** nel vertex shader → spessore costante in pixel, appena più sottile oltre `ref` metri); `smoothNormals()` per il contorno di forme con spigoli (cappello estruso, cartello).
- `Napoleon3D.tsx`: proporzioni del 2D (testa enorme, bicorno estruso con coccarda, niente mani/naso/orecchie), corsa con anca/ginocchio/caviglia, braccia opposte, code della giacca e cappello in ritardo, occhiata all'indietro (testa 58° + pupille).
- `Herd.tsx`: conigli fatti di sfere, **una InstancedMesh per parte del corpo** (+ il suo contorno che condivide `instanceMatrix`): 18 parti → poche chiamate per centinaia di conigli. Scheletro di `Object3D` messo in posa e copiato nelle istanze; salto a pose chiave (stesse fasi di Rabbit.tsx).
- `World.tsx` (usato anche da B): cielo a gradiente (shader), prato con texture dipinta a macchie (canvas), 26.000 ciuffi d'erba instanziati che ondeggiano (shader), fiori, bosco ad anello con contorni, nuvole, padiglioni a strisce, tricolore che sventola (vertici animati), cartello "1807" in Permanent Marker (canvas). Nebbia color orizzonte = profondità.
- `ThreeDemo.tsx` esporta anche `SunLight` (sole basso con ombre che segue l'azione), `punchStyle` e `FilmFX` (texture pittorica, grana, light leak, vignettatura).
- `shot.ts`: tempi presi dai cue dello Short e camera a chiavi (`camAt`), con easing.

## Audio della prova
```
voce/musica/impatti/oggetti = out/napoleon-bunnies/capcut/*.wav (0–6,6 s; voce tagliata a 5,45 s, musica in dissolvenza)
+ rec/wh_air a 2,3 s (gru) e rec/wh_slide1 a 3,72 s (discesa), 6,5 dB sotto la voce
→ out/three-demo/mix.wav → python3 tools/master_audio.py mix.wav audio.m4a (-14 LUFS, ≤ -1 dBTP) → ffmpeg mux
```

## Se l'utente chiederà di farli così
1. Partire dalla **versione B** (stile del canale). Nuovi personaggi = nuovi componenti SVG come sempre; three.js li usa come sagome.
2. Mondo: riusare `three-demo/World.tsx`; se serve più "dipinto", fondali e alberi possono diventare sagome SVG anche loro.
3. Mettere in conto il render più lento (~3 volte) e controllare sempre i fotogrammi con `GL=swangle`.
