import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {stepPhase} from '../../lib/Character';
import {C, PUNCHES, S} from './cues';
import {DURATION_IN_FRAMES, FPS, WORDS} from './timeline';
import {TRANSITIONS} from './transitions';

/* =====================================================================
 * AUDIO del Short "The Eyelash Trap"
 *  - voce (Gemini TTS, Algenib) usata così com'è
 *  - musica originale suonata con l'orchestra campionata VSCO 2 (tools/music/eyelash.py, -20 LUFS), ~20 dB sotto la voce,
 *    con ducking (attacco 150 ms, rilascio 800 ms) e silenzi netti prima dei colpi
 *  - effetti REGISTRATI (Sonniss GDC, Kenney CC0 → tools/sfx_rec.py → public/assets/sfx/rec), normalizzati in loudness
 *  - NIENTE suoni tipo esplosione/boato (richiesta dell'utente): i colpi sono impatti corti, oggetti e accordi d'orchestra
 *  - niente ambienti (BEDS vuoto): solo effetti puntuali agganciati alle parole
 * ===================================================================== */

export const VOICE = 'videos/eyelash/voice.wav';
export const MUSIC = 'videos/eyelash/music.wav';
const R = (n: string) => `assets/sfx/rec/${n}.wav`;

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
  whoosh: 0.42, whip: 0.45, punch: 0.42, hit: 0.62, rise: 0.36, paper: 0.55, metal: 0.5, chain: 0.5, cloth: 0.45, water: 0.5,
  camera: 0.55, step: 0.3, door: 0.45, clock: 0.32, wood: 0.5, pop: 0.42,
};

/** Effetto della transizione d'ingresso di ogni inquadratura (transitions.ts). */
const trans = (at: number, type: string, d: number): Hit[] => {
  const s = at - d / 2;
  switch (type) {
    case 'zoom':
      return [{at: s - 0.05, src: R('wh_cine'), vol: L.whoosh}];
    case 'blink':
      return [{at: at - 0.12, src: R('wh_air'), vol: L.whoosh * 0.7}, {at: at - 0.02, src: R('k_cloth_2'), vol: L.cloth * 0.7}];
    case 'whip':
      return [{at: s - 0.04, src: R(at % 2 < 1 ? 'wh_fast' : 'wh_swish'), vol: L.whip}];
    case 'whipUp':
      return [{at: s - 0.06, src: R('wh_slide1'), vol: L.whip}];
    case 'ripple':
      return [{at: s - 0.02, src: R('uw_splash'), vol: L.water * 0.8}, {at: s + 0.08, src: R('wh_woosh20'), vol: L.whoosh * 0.6}];
    case 'leak':
      return [{at: s - 0.1, src: R('wh_glow'), vol: L.whoosh * 0.8}];
    case 'keyhole':
      return [{at: s - 0.08, src: R('k_latch_1'), vol: L.metal}, {at: s, src: R('wh_craft'), vol: L.whoosh}];
    case 'photo':
      return [{at: s - 0.02, src: R('cam_minolta'), vol: L.camera * 0.8}, {at: s + 0.12, src: R('wh_woosh17'), vol: L.whoosh * 0.8}];
    case 'fold':
      return [{at: s, src: R('pap_flip'), vol: L.paper}, {at: s + 0.2, src: R('wh_air'), vol: L.whoosh * 0.6}];
    case 'flash':
      return [{at: s - 0.02, src: R('cam_flash'), vol: L.camera * 0.7}, {at: s, src: R('tr_shutter1'), vol: L.whoosh * 0.7}];
    default:
      return [];
  }
};

// passi felpati della spia (aggancio e loop): appoggi del ciclo del passo
const SPY_STEPS = (() => {
  const out: number[] = [];
  const f = 0.85;
  const stopAt = C.caught - 0.35;
  for (let k = 0; k < 20; k++) {
    const at = stopAt - k / (2 * f);
    if (at < 0) break;
    out.push(at);
  }
  return out;
})();

// nel loop la scena d'apertura gira con t - TOTAL: i passi che stanno prima di 0 cadono negli ultimi istanti
const SPY_STEPS_LOOP = (() => {
  const f = 0.85;
  const stopAt = C.caught - 0.35;
  const out: number[] = [];
  for (let k = 0; k < 40; k++) {
    const at = stopAt - k / (2 * f);
    if (at >= 0) continue;
    if (at < S.loop - END) break;
    out.push(END + at);
  }
  return out;
})();

const HITS_RAW: Hit[] = [
  ...TRANSITIONS.flatMap((tr) => trans(tr.at, tr.type, tr.d)),
  ...PUNCHES.map((at, i) => ({at: at - 0.02, src: R(`k_soft_${(i % 5) + 1}`), vol: L.punch})),
  // 1 · aggancio: passi, la porta, il faro che cattura la spia
  ...SPY_STEPS.map((at, i) => ({at, src: R(`k_step_wood_${(i % 5) + 1}`), vol: L.step})),
  {at: C.spies - 0.12, src: R('door_open'), vol: L.door * 0.8},
  {at: C.caught - 0.07, src: R('switch'), vol: L.metal},
  {at: C.caught, src: R('k_punch_1'), vol: L.hit},
  {at: C.caught + 0.02, src: R('k_cloth_3'), vol: L.cloth},
  // 2 · la ciglia
  {at: S.lash + 0.1, src: R('wh_air'), vol: L.whoosh * 0.5},
  {at: C.single - 0.05, src: R('pap_move'), vol: L.paper * 0.5},
  {at: C.eyelash - 0.03, src: R('k_punch_3'), vol: L.hit},
  {at: C.eyelash - 0.08, src: R('wh_air'), vol: L.whoosh * 0.6},
  // 3 · il timbro "1943"
  {at: C.year - 0.28, src: R('wh_stick'), vol: L.whoosh * 0.7},
  {at: C.year, src: R('k_wood_2'), vol: L.wood},
  {at: C.year + 0.01, src: R('k_soft_2'), vol: L.hit * 0.8},
  // 4 · l'esca davanti a Hitler
  {at: S.hitler, src: R('wh_swirl'), vol: L.whoosh * 0.7},
  {at: C.fool + 0.05, src: R('k_leather_1'), vol: L.cloth},
  {at: C.hitler, src: R('clasp'), vol: L.metal * 0.6},
  // 5 · l'uniforme
  {at: C.dressed - 0.12, src: R('wh_swish'), vol: L.whoosh * 0.7},
  {at: C.dead + 0.08, src: R('k_cloth_4'), vol: L.cloth},
  {at: C.dead + 0.12, src: R('pap_grab'), vol: L.paper * 0.4},
  {at: C.officer - 0.04, src: R('k_card_place_1'), vol: L.paper},
  // 6 · la catena e la valigetta
  {at: S.chain + 0.05, src: R('chain_mv1'), vol: L.chain},
  {at: C.chained - 0.02, src: R('k_latch_1'), vol: L.metal},
  {at: C.chained, src: R('chain_drop'), vol: L.chain * 0.8},
  {at: C.briefcase - 0.04, src: R('briefcase_2'), vol: L.metal},
  {at: C.briefcase + 0.1, src: R('pap_rustle'), vol: L.paper * 0.7},
  {at: C.fake - 0.02, src: R('k_wood_3'), vol: L.wood},
  {at: C.coat - 0.08, src: R('briefcase_5'), vol: L.metal},
  // 7 · Huelva (3D)
  {at: S.beach, src: R('waves'), vol: L.water * 0.8},
  {at: S.beach + 0.15, src: R('wh_slide2'), vol: L.whoosh * 0.7},
  {at: C.washed, src: R('splash_small'), vol: L.water * 0.6},
  // 8 · spie dappertutto
  {at: C.country - 0.05, src: R('k_door_open_1'), vol: L.door * 0.7},
  ...[1, 2, 3, 4, 5, 6].map((i) => ({at: C.country + ((C.spies2 - C.country) / 6) * i - 0.04, src: R(i % 2 ? 'wh_woosh17' : 'wh_woosh20'), vol: L.pop})),
  {at: C.country + ((C.spies2 - C.country) / 6) * 1, src: R('k_wood_1'), vol: L.wood * 0.7},
  {at: C.country + ((C.spies2 - C.country) / 6) * 2, src: R('pap_light'), vol: L.paper * 0.8},
  {at: C.country + ((C.spies2 - C.country) / 6) * 3, src: R('pap_rustle'), vol: L.paper * 0.6},
  {at: C.spies2 - 0.03, src: R('k_punch_2'), vol: L.punch * 1.2},
  // 9 · la Marina spagnola e la cassaforte
  {at: C.ended, src: R('k_leather_2'), vol: L.cloth},
  {at: C.navy - 0.2, src: R('wh_swish'), vol: L.whoosh * 0.6},
  {at: C.navy + 0.45, src: R('hatch_1'), vol: L.metal},
  {at: C.navy + 0.6, src: R('k_cloth_1'), vol: L.cloth * 0.7},
  // 10 · Londra non sa niente: l'orologio che corre
  {at: S.london + 0.15, src: R('clock_loop'), vol: L.clock},
  {at: C.idea - 0.05, src: R('k_card_place_2'), vol: L.pop},
  {at: C.read, src: R('clock_tick'), vol: L.clock * 1.4},
  // 11 · flashback: la ciglia nascosta
  {at: C.ewen - 0.06, src: R('k_metalclick_1'), vol: L.metal},
  {at: C.ewen, src: R('k_wood_4'), vol: L.wood * 0.6},
  {at: C.team - 0.1, src: R('k_cloth_3'), vol: L.cloth},
  {at: C.one - 0.08, src: R('clasp'), vol: L.metal * 0.45},
  // 12 · la piega (3D)
  {at: C.fold - 0.15, src: R('pap_flip'), vol: L.paper},
  {at: C.letter - 0.05, src: R('pap_turn'), vol: L.paper},
  // 13 · l'occhio nella serratura
  {at: S.stranger + 0.1, src: R('wh_trailer'), vol: L.whoosh * 0.7},
  {at: C.stranger - 0.04, src: R('k_metalclick_1'), vol: L.metal},
  {at: C.stranger, src: R('k_punch_4'), vol: L.hit * 0.8},
  // 14 · la lettera sfilata dalla busta sigillata
  {at: C.letters - 0.1, src: R('k_metalclick_1'), vol: L.metal * 0.7},
  {at: C.slid - 0.05, src: R('pap_seq_2'), vol: L.paper},
  {at: C.out, src: R('pap_slide'), vol: L.paper},
  {at: C.sealed, src: R('clasp'), vol: L.metal * 0.4},
  // 15 · ad asciugare
  ...[0, 0.18, 0.34].map((d, i) => ({at: S.dry + 0.1 + d, src: R('drip'), vol: L.water * (0.8 - i * 0.15)})),
  {at: C.dried, src: R('pap_move'), vol: L.paper * 0.6},
  // 16 · la foto per i tedeschi
  {at: C.photographed - 0.04, src: R('cam_old_3'), vol: L.camera},
  {at: C.photographed, src: R('cam_shutter'), vol: L.camera},
  {at: C.photographed + 0.2, src: R('pap_slide'), vol: L.paper * 0.6},
  {at: C.germans, src: R('pap_grab'), vol: L.paper},
  // 17 · di nuovo in acqua
  {at: C.soaked - 0.05, src: R('splash_drop'), vol: L.water},
  {at: C.soaked + 0.1, src: R('slosh'), vol: L.water * 0.7},
  {at: C.again - 0.05, src: R('splash_small'), vol: L.water * 0.7},
  // 18 · rimessa a posto
  {at: C.slipped, src: R('pap_slide'), vol: L.paper},
  {at: C.slipped + 0.12, src: R('k_drop_leather_1'), vol: L.cloth},
  {at: C.back + 0.05, src: R('briefcase_5'), vol: L.metal},
  {at: C.back + 0.12, src: R('k_latch_1'), vol: L.metal * 0.8},
  {at: C.backEnd + 0.12, src: R('briefcase_1'), vol: L.metal * 0.8},
  // 19 · "perfetto"
  {at: C.perfect - 0.1, src: R('k_cloth_5'), vol: L.cloth * 0.7},
  {at: C.perfect, src: R('wh_air'), vol: L.whoosh * 0.4},
  // 20 · torna a Londra: suspense
  {at: C.briefcase3 - 0.22, src: R('desk_scrape'), vol: L.wood * 0.7},
  {at: C.came - 0.02, src: R('k_wood_5'), vol: L.wood * 0.6},
  {at: C.back2, src: R('briefcase_2'), vol: L.metal},
  {at: C.back2 + 0.12, src: R('briefcase_3'), vol: L.metal * 0.8},
  {at: C.british2 - 0.05, src: R('pap_rustle'), vol: L.paper * 0.8},
  {at: C.gone - 0.38 - 3.5, src: R('rise2s'), vol: L.rise * 0.7},
  // 21 · sparita!
  {at: C.gone - 0.02, src: R('k_punch_2'), vol: L.hit},
  {at: C.gone + 0.02, src: R('pap_flip'), vol: L.paper * 0.7},
  {at: C.gone + 0.45, src: R('wh_slide3'), vol: L.whoosh * 0.6},
  // 22 · lavagna
  {at: C.call - 0.05, src: R('pap_move'), vol: L.paper * 0.5},
  {at: C.telltale - 0.15, src: R('wh_stick'), vol: L.whoosh * 0.6},
  // 23 · il capello nella porta
  {at: C.tiny - 0.04, src: R('wh_air'), vol: L.whoosh * 0.35},
  {at: C.shows - 0.1, src: R('k_door_open_2'), vol: L.door},
  {at: C.someones, src: R('k_cloth_6'), vol: L.cloth * 0.7},
  // 24 · Berlino legge tutto
  {at: S.berlin + 0.1, src: R('pap_shuffle_2'), vol: L.paper * 0.8},
  ...[0, 1, 2].map((i) => ({at: C.every + i * 0.12, src: R(`k_card_place_${i + 2}`), vol: L.pop})),
  // 25 · "without batting an eyelash"
  {at: C.batting - 0.15, src: R('wh_air'), vol: L.whoosh * 0.5},
  {at: C.eyelash4End + 0.05, src: R('k_soft_4'), vol: L.hit * 0.7},
  // 26 · loop: la spia rientra (stessi passi dell'aggancio, spostati a fine video)
  ...SPY_STEPS_LOOP.map((at, i) => ({at, src: R(`k_step_wood_${(i % 5) + 1}`), vol: L.step})),
];

/** Guadagno comune degli effetti: riporta le tracce agli stessi livelli del video lungo (~ -24 LUFS con la voce a ~ -18). */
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

export {stepPhase};
