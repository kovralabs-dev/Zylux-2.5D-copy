import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {C, DIVE, PUNCHES, S, SLAM} from './cues';
import {DURATION_IN_FRAMES, FPS, WORDS} from './timeline';
import {EDIT} from './transitions';

/* =====================================================================
 * AUDIO del Short "Napoleon and the Bunnies"
 *  - voce (Gemini TTS, Algenib) usata così com'è
 *  - musica originale sintetizzata, galop napoleonico in Do minore / Mi bemolle (tools/music/napoleon_bunnies.py, -20 LUFS),
 *    ~10 dB sotto la voce, con ducking (attacco 150 ms, rilascio 800 ms) e silenzi netti prima dei colpi
 *  - effetti nuovi della caccia (tools/gen_sfx_hunt.py → public/assets/sfx/nb_*) + registrati (rec/) + i primi (gen_sfx)
 *  - NIENTE suoni tipo esplosione/boato: timbro, portiere e gabbie sono colpi di legno corti e passati in alto
 *  - niente ambienti (BEDS vuoto): solo effetti puntuali agganciati alle parole e alle animazioni
 * ===================================================================== */

export const VOICE = 'videos/napoleon-bunnies/voice.wav';
export const MUSIC = 'videos/napoleon-bunnies/music.wav';
const R = (n: string) => `assets/sfx/rec/${n}.wav`;
const X = (n: string) => `assets/sfx/${n}.wav`;

export const MUSIC_LEVEL = 0.6;
export const DUCK_TO = 0.65;

export const DUCK = (() => {
  const target = new Float32Array(DURATION_IN_FRAMES);
  for (const w of WORDS) {
    const a = Math.max(0, Math.floor((w.s - 0.1) * FPS));
    const b = Math.min(DURATION_IN_FRAMES - 1, Math.ceil((w.e + 0.25) * FPS));
    for (let f = a; f <= b; f++) target[f] = 1;
  }
  const env = new Float32Array(DURATION_IN_FRAMES);
  const att = 1 - Math.exp(-1 / (0.15 * FPS));
  const rel = 1 - Math.exp(-1 / (0.8 * FPS));
  let v = 0;
  for (let f = 0; f < DURATION_IN_FRAMES; f++) {
    v += (target[f] - v) * (target[f] > v ? att : rel);
    env[f] = v;
  }
  return env;
})();

type Hit = {at: number; src: string; vol: number};
const END = DURATION_IN_FRAMES / FPS;

// livelli per categoria (i file sono normalizzati in loudness)
const L = {
  whoosh: 0.34, whip: 0.36, punch: 0.36, hit: 0.48, hop: 0.3, herd: 0.26, voice: 0.3, wood: 0.32, metal: 0.28, cloth: 0.35, small: 0.3, trans: 0.32, paper: 0.32,
};
const hopS = (i: number) => X(`nb_hop_${(i % 6) + 1}`);
const squeak = (i: number) => X(`nb_squeak_${(i % 3) + 1}`);

/** Effetto della transizione d'ingresso di ogni inquadratura (transitions.ts). */
const trans = (at: number, type: string, d: number): Hit[] => {
  const s = at - d / 2;
  switch (type) {
    case 'whip':
      return [{at: s - 0.04, src: R(at % 2 < 1 ? 'wh_fast' : 'wh_swish'), vol: L.whip}];
    case 'whipUp':
      return [{at: s - 0.04, src: R('wh_stick'), vol: L.whip}];
    case 'flag':
      return [{at: s - 0.05, src: X('nb_flag'), vol: L.trans}];
    case 'hat':
      return [{at: at - 0.33, src: X('nb_hat'), vol: L.trans}, {at: at + 0.02, src: X('nb_magic'), vol: L.trans * 0.8}, {at: at + 0.1, src: squeak(1), vol: L.voice * 0.7}];
    case 'cage':
      return [{at: at - 0.1, src: X('nb_cage_slam'), vol: L.trans}, {at: at + 0.05, src: R('wh_air'), vol: L.whoosh * 0.6}];
    case 'burrow':
      return [{at: s - 0.05, src: X('nb_burrow'), vol: L.trans}];
    case 'ink':
      return [{at: s - 0.05, src: X('nb_ink'), vol: L.trans}];
    case 'flash':
      return [{at: s - 0.04, src: X('record_scratch'), vol: L.small}];
    case 'dissolve':
      return [{at: s - 0.05, src: R('wh_air'), vol: L.whoosh * 0.5}];
    default:
      return [];
  }
};

// passi di Napoleone che corre nell'apertura (2 appoggi per ciclo a 2,3 cicli/s) e del loop
const NAP_STEPS = Array.from({length: 20}, (_, i) => i / (2 * 2.3) + 0.05).filter((t) => t < S.year - 0.1);
// la mandria in marcia: un salto a ogni battito
const ARMY_HOPS = Array.from({length: 4}, (_, i) => S.army + 0.1 + i / 2.4);
const LEAPS = [C.with + 0.25, C.bunnies3 + 0.1, C.behind, C.behind + 0.22];
const DOORS = [5, 4, 3, 2, 1, 0].map((i) => C.open - 0.05 + (5 - i) * 0.07);
const BITES = [C.nothing + 0.1, C.nothing + 0.38, C.works + 0.1];
const KICK = C.waterloo + 0.35;

const HITS_RAW: Hit[] = [
  ...EDIT.slice(1).flatMap((e) => trans(S[e.key], e.type, e.d)),
  ...PUNCHES.map((at, i) => ({at: at - 0.02, src: R(`k_soft_${(i % 5) + 1}`), vol: L.punch})),
  // 1 · la fuga: la mandria che galoppa, i passi di Napoleone, squittii
  {at: 0.0, src: X('nb_herd'), vol: L.herd},
  {at: 1.9, src: X('nb_herd'), vol: L.herd * 1.1},
  ...NAP_STEPS.map((at, i) => ({at, src: hopS(i), vol: L.hop * 0.7})),
  {at: 1.1, src: squeak(0), vol: L.voice * 0.6},
  {at: C.bunnies + 0.1, src: X('nb_grunt_1'), vol: L.voice},
  {at: C.bunnies + 0.35, src: squeak(2), vol: L.voice * 0.8},
  // 2 · il coniglio curioso dietro il tamburo
  {at: S.year + 0.3, src: hopS(2), vol: L.hop * 0.8},
  // 3 · il timbro imperiale schiaccia la Russia
  {at: C.crushed + 0.12 - 0.22, src: R('wh_fast'), vol: L.whoosh * 0.7},
  {at: C.crushed + 0.12, src: X('nb_stamp'), vol: L.hit},
  {at: C.crushed + 0.16, src: X('nb_toys'), vol: L.small},
  {at: C.crushed + 0.67, src: R('wh_air'), vol: L.whoosh * 0.4},
  // 4 · Berthier entra, la targa cala, la festa
  ...[0, 1, 2].map((i) => ({at: S.berthier + 0.1 + i * 0.31, src: hopS(i + 3), vol: L.hop * 0.6})),
  {at: C.berthier - 0.05, src: R('k_cloth_2'), vol: L.cloth * 0.6},
  {at: C.berthier, src: R('k_wood_2'), vol: L.wood * 0.7},
  {at: C.throws + 0.05, src: X('cloth_fwump_1'), vol: L.cloth * 0.7},
  {at: C.party - 0.02, src: X('nb_popper'), vol: L.small * 1.2},
  // 5 · l'idea e il manifesto
  {at: C.big - 0.05, src: R('k_cloth_3'), vol: L.cloth * 0.5},
  {at: C.a1 - 0.05, src: X('scroll_unroll'), vol: L.paper},
  // 6 · le gabbie in 3D: il coniglio che sbircia, la gru che sale
  {at: S.cages + 0.35, src: squeak(1), vol: L.voice * 0.6},
  {at: C.thousand2 + 0.2, src: X('crane_up'), vol: L.whoosh * 0.7},
  // 7 · il fucile
  {at: C.raises + 0.15, src: R('k_cloth_4'), vol: L.cloth * 0.6},
  {at: C.gun - 0.05, src: X('nb_musket'), vol: L.metal},
  // 8 · le porte delle gabbie che cadono una dopo l'altra
  {at: C.open - 0.16, src: X('nb_swish_1'), vol: L.small * 0.6},
  ...DOORS.map((at, i) => ({at, src: X(`nb_cage_${(i % 3) + 1}`), vol: L.wood * (0.7 + i * 0.06)})),
  // 9 · i conigli smettono di mangiare e si girano verso Napoleone
  {at: S.stare + 0.05, src: X('nb_nibble'), vol: L.small * 0.6},
  {at: C.dont + 0.02, src: X('nb_grunt_2'), vol: L.voice * 0.8},
  ...[0, 1, 2, 3].map((i) => ({at: C.dont + 0.03 + i * 0.035, src: hopS(i), vol: L.hop * 0.45})),
  {at: C.away + 0.05, src: R('k_cloth_5'), vol: L.cloth * 0.5},
  // 10 · la carica
  {at: S.charge - 0.05, src: X('nb_herd'), vol: L.herd * 1.2},
  {at: S.charge + 0.6, src: X('nb_herd'), vol: L.herd},
  {at: C.him2 - 0.02, src: R('k_punch_2'), vol: L.hit},
  {at: C.him2 + 0.05, src: squeak(0), vol: L.voice * 0.8},
  // 11 · il fermo immagine: il cerchio a penna
  {at: C.twist - 0.08, src: X('pencil_draw'), vol: L.small},
  // 12 · la X sulla lepre selvatica
  {at: C.wild - 0.06, src: R('wh_stick'), vol: L.whip * 0.6},
  {at: C.wild + 0.14, src: R('wh_stick'), vol: L.whip * 0.6},
  // 13 · la fattoria: coniglio accarezzato, monete
  {at: C.tame - 0.05, src: squeak(2), vol: L.voice * 0.5},
  {at: C.bought - 0.02, src: X('nb_swish_2'), vol: L.small * 0.6},
  {at: C.bought + 0.48, src: X('nb_coins'), vol: L.metal},
  // 14 · la pancia brontola, la leccata
  {at: C.and3 + 0.02, src: X('nb_tummy'), vol: L.small * 1.2},
  {at: C.hungry + 0.25, src: X('nb_slurp'), vol: L.small},
  // 15 · la "cena"
  {at: C.bringing - 0.15, src: X('nb_magic'), vol: L.trans * 0.7},
  {at: C.dinner + 0.08, src: squeak(1), vol: L.voice * 0.7},
  // 16 · fruste e bastoni
  {at: S.whips + 0.02, src: X('nb_herd'), vol: L.herd * 0.8},
  {at: C.swing - 0.02, src: X('nb_whip_1'), vol: L.whip},
  {at: C.whips - 0.02, src: X('nb_whip_2'), vol: L.whip},
  {at: C.whips + 0.12, src: X('nb_bounce'), vol: L.small},
  {at: C.whips + 0.15, src: squeak(2), vol: L.voice * 0.7},
  {at: C.sticks - 0.15, src: X('nb_swish_1'), vol: L.small},
  // 17 · il bastone rosicchiato
  ...BITES.map((at) => ({at: at - 0.02, src: X('nb_nibble'), vol: L.small * 0.8})),
  {at: C.works + 0.4, src: X('nb_grunt_1'), vol: L.voice * 0.6},
  // 18 · le memorie
  {at: S.memoir + 0.05, src: R('k_bookflip_1'), vol: L.paper * 0.8},
  {at: S.memoir + 0.3, src: X('quill_scratch'), vol: L.small},
  // 19 · la manovra vista dall'alto
  {at: S.flank + 0.15, src: X('nb_herd'), vol: L.herd * 0.6},
  {at: C.split, src: R('wh_swish'), vol: L.whip * 0.5},
  {at: C.both - 0.02, src: R('k_punch_3'), vol: L.hit * 0.9},
  // 20 · l'esercito di conigli
  ...ARMY_HOPS.map((at, i) => ({at, src: hopS(i), vol: L.hop * 0.8})),
  {at: C.army, src: R('k_cloth_6'), vol: L.cloth * 0.5},
  // 21 · il quadro: salta fuori e scappa, la bandiera cade
  {at: C.retreats - 0.05, src: R('wh_fast'), vol: L.whip * 0.8},
  {at: C.retreats + 0.3, src: hopS(1), vol: L.hop},
  {at: C.retreats + 0.6, src: R('k_wood_3'), vol: L.wood * 0.6},
  ...[0, 1, 2].map((i) => ({at: C.retreats + 0.4 + i * 0.25, src: hopS(i + 2), vol: L.hop * 0.6})),
  // 22 · la carrozza: corsa, tuffo, portiera, conigli dal finestrino, partenza
  ...[0, 1, 2, 3, 4].map((i) => ({at: DIVE - 1.0 + i * 0.22, src: hopS(i), vol: L.hop * 0.6})),
  {at: DIVE - 0.02, src: R('wh_fast'), vol: L.whip * 0.8},
  {at: DIVE + 0.25, src: R('k_cloth_1'), vol: L.cloth * 0.7},
  {at: SLAM - 0.02, src: X('nb_door'), vol: L.hit},
  ...LEAPS.flatMap((at, i) => [
    {at: at - 0.02, src: X('nb_bounce'), vol: L.small * 0.7},
    {at: at + 0.05, src: squeak(i), vol: L.voice * 0.6},
    {at: at + 0.3, src: R(`k_soft_${(i % 5) + 1}`), vol: L.punch * 0.6},
  ]),
  {at: C.himEnd - 0.15, src: X('nb_wheels'), vol: L.small * 1.3},
  // 23 · Waterloo: il calcio al cartello
  ...[0, 1].map((i) => ({at: S.waterloo + 0.05 + i * 0.3, src: hopS(i + 4), vol: L.hop * 0.7})),
  {at: KICK - 0.02, src: R('k_punch_1'), vol: L.hit * 0.7},
  {at: KICK, src: X('nb_sign'), vol: L.wood},
  // 24 · i capelli dritti
  {at: C.hare - 0.06, src: X('nb_boing'), vol: L.small * 1.2},
  // 25 · le orecchie pendenti
  {at: C.had - 0.02, src: X('nb_bounce'), vol: L.small * 0.8},
  {at: C.had + 0.3, src: X('nb_nibble'), vol: L.small * 0.7},
  {at: C.floppy - 0.02, src: R('k_cloth_2'), vol: L.cloth * 0.5},
  {at: C.ears + 0.05, src: squeak(2), vol: L.voice * 0.5},
  // 26 · loop: torna la mandria dell'apertura
  {at: END - 1.15, src: X('nb_herd'), vol: L.herd},
];

/** Guadagno comune degli effetti (come in "The Emu War"). */
const SFX_GAIN = 1.4;
export const HITS: Hit[] = HITS_RAW.map((h) => ({...h, vol: h.vol * SFX_GAIN}));

/** Niente ambienti in loop (regola dell'utente). */
export const BEDS: {src: string; a: number; b: number; level: number; fade: number}[] = [];

export const Soundtrack: React.FC = () => (
  <>
    <Audio src={staticFile(VOICE)} />
    <Audio src={staticFile(MUSIC)} volume={(f) => MUSIC_LEVEL * (1 - (1 - DUCK_TO) * (DUCK[Math.min(DUCK.length - 1, f)] ?? 0))} />
    {HITS.filter((h) => h.at < END - 0.05 && h.at >= 0).map((h, i) => (
      <Sequence key={i} from={Math.max(0, Math.round(h.at * FPS))} layout="none">
        <Audio src={staticFile(h.src)} volume={h.vol} />
      </Sequence>
    ))}
  </>
);
