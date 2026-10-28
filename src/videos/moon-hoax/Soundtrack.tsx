import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {PRONK} from '../../lib/MoonFolk';
import {C, IGNITE, PUNCHES, S, SHAKES} from './cues';
import {DURATION_IN_FRAMES, FPS, TOTAL, WORDS} from './timeline';
import {EDIT} from './transitions';

/* =====================================================================
 * AUDIO del Short "The Great Moon Hoax"
 *  - voce (Gemini TTS, Algenib) usata così com'è
 *  - musica originale sintetizzata: valzer misterioso da imbonitore in Re minore / Fa maggiore (tools/music/moon_hoax.py,
 *    -20 LUFS), ~10 dB sotto la voce, con ducking (attacco 150 ms, rilascio 800 ms) e silenzi netti prima dei colpi
 *  - effetti nuovi (tools/gen_sfx_moon.py → public/assets/sfx/mh_*) + registrati (rec/) + quelli dei Short precedenti
 *  - NIENTE suoni tipo esplosione/boato: il fuoco crepita, il crollo è legno che si spezza, la pressa è un colpo secco
 *  - niente ambienti (BEDS vuoto): solo effetti puntuali agganciati alle parole e alle animazioni
 * ===================================================================== */

export const VOICE = 'videos/moon-hoax/voice.wav';
export const MUSIC = 'videos/moon-hoax/music.wav';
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
  whoosh: 0.34, whip: 0.36, punch: 0.38, hit: 0.38, wing: 0.2, step: 0.24, paper: 0.24, wood: 0.26, metal: 0.24, cloth: 0.27, small: 0.24, trans: 0.22, fire: 0.16, voice: 0.26,
};
const wing = (i: number) => X(`mh_wing_${(((i % 4) + 4) % 4) + 1}`);
const page = (i: number) => X(`mh_page_${(i % 3) + 1}`);

/** Effetto della transizione d'ingresso di ogni inquadratura (transitions.ts). */
const trans = (at: number, type: string, d: number): Hit[] => {
  const s = at - d / 2;
  switch (type) {
    case 'whip':
      return [{at: s - 0.04, src: R(at % 2 < 1 ? 'wh_fast' : 'wh_swish'), vol: L.whip}];
    case 'whipUp':
      return [{at: s - 0.04, src: R('wh_stick'), vol: L.whip}];
    case 'press':
      return [{at: at - 0.26, src: X('mh_press_slam'), vol: L.trans}];
    case 'spin':
      return [{at: at + 0.35 - 0.68, src: X('mh_spin'), vol: L.trans}];
    case 'iris':
      return [{at: s, src: X('mh_iris'), vol: L.trans}, {at: at + 0.05, src: X('mh_glint'), vol: L.small * 0.6}];
    case 'bat':
      return [{at: s - 0.12, src: X('mh_bat_pass'), vol: L.trans}];
    case 'burn':
      return [{at: s - 0.05, src: X('mh_burn'), vol: L.trans}];
    case 'paper':
      return [{at: s - 0.1, src: R('wh_air'), vol: L.whoosh * 0.7}, {at: s, src: R('pap_rustle'), vol: L.paper * 0.6}];
    case 'flash':
      return [{at: s - 0.02, src: X('mh_glint'), vol: L.small}];
    case 'dissolve':
      return [{at: s - 0.05, src: R('wh_air'), vol: L.whoosh * 0.5}];
    default:
      return [];
  }
};

/** Battiti d'ali dell'illustrazione d'apertura (fase t·2,4): uno per ciclo, sul colpo verso il basso. */
const openFlaps = (a: number, b: number, offset = 0): Hit[] => {
  const out: Hit[] = [];
  for (let k = Math.ceil((a - offset) * 2.4 - 0.25); (k + 0.25) / 2.4 + offset < b; k++) {
    const at = (k + 0.25) / 2.4 + offset;
    out.push({at, src: wing(k), vol: L.wing * 0.8});
  }
  return out;
};

// unicorni: atterraggi del più grande (fase 0,55 + (t − t0)·1,6) e del più piccolo
const UNI_T0 = S.unicorns - 0.5;
const uniLands = (ph0: number, f: number, from: number, to: number) => {
  const out: number[] = [];
  for (let k = 0; k < 8; k++) {
    const at = UNI_T0 + (k + PRONK.B - ph0) / f;
    if (at > from && at < to) out.push(at);
  }
  return out;
};
// castoro: un piede a terra ogni mezzo ciclo (fase (t − t0)·1,55)
const BEAV_T0 = S.beavers - 0.3;
const PATS = Array.from({length: 10}, (_, k) => BEAV_T0 + (k * 0.5) / 1.55).filter((t) => t > S.beavers - 0.05 && t < S.manbats - 0.1);
// la manovella del telescopio: scatti che accelerano (come i legnetti della musica)
const RATCHETS = (() => {
  const out: number[] = [];
  let t = S.point + 0.05;
  let gap = 0.22;
  while (t < C.moon2 - 0.12) {
    out.push(t);
    t += gap;
    gap = Math.max(0.08, gap * 0.9);
  }
  return out;
})();
const PAGE_T = [C.day - 0.05, C.new - 0.05, C.report - 0.02];
const TOUCH = C.manbats + 0.35;
const SLAM = C.stole + 0.04;
const TEAR = C.copy + 0.05;
const SWITCH = C.and3 - 0.05;

const HITS_RAW: Hit[] = [
  ...EDIT.slice(1).flatMap((e) => trans(S[e.key], e.type, e.d)),
  ...PUNCHES.map((at, i) => ({at: at - 0.02, src: R(`k_soft_${(i % 5) + 1}`), vol: L.punch})),
  // 1 · l'illustrazione viva: battiti d'ali, poi la camera arretra sul giornale e sulla strada
  ...openFlaps(0, C.bat + 0.2),
  {at: C.bat - 0.25, src: R('wh_slide1'), vol: L.whoosh * 0.8},
  {at: C.living - 0.05, src: R('pap_rustle'), vol: L.paper * 0.6},
  ...[0, 1, 2, 3].map((i) => ({at: C.moon1 - 0.3 + i * 0.35, src: X(`step_gravel_${i + 1}`), vol: L.step * 0.35})),
  // 22 · loop: le stesse ali che continuano oltre il punto di loop
  ...openFlaps(S.loop + 0.2, END, TOTAL),
  // 2 · New York ci crede: i giornali si abbassano, "ooh", si rialzano
  ...[0, 1, 2, 3, 4].map((i) => ({at: C.believes + i * 0.06, src: R(i % 2 ? 'pap_move' : 'pap_grab'), vol: L.paper * 0.5})),
  {at: C.believes + 0.05, src: X('crowd_ooh'), vol: L.voice * 0.5},
  ...[0, 1, 2].map((i) => ({at: C.word + 0.05 + i * 0.05, src: R('pap_light'), vol: L.paper * 0.5})),
  // 3 · la pressa: "ka-CHUNK" su "1835", il foglio che si stacca e vola
  {at: C.y1835 - 0.12, src: X('mh_press'), vol: L.hit},
  {at: C.y1835 + 0.85, src: R('k_wood_2'), vol: L.wood * 0.6},
  {at: C.the1 - 0.32, src: X('mh_peel'), vol: L.paper},
  {at: C.the1 - 0.1, src: R('wh_air'), vol: L.whoosh * 0.7},
  // 4 · Herschel si inchina e presenta il telescopio, la gru sale
  {at: C.john, src: R('k_cloth_2'), vol: L.cloth * 0.5},
  {at: C.has - 0.05, src: R('k_cloth_4'), vol: L.cloth * 0.6},
  {at: C.has + 0.05, src: R('wh_glow'), vol: L.whoosh * 0.7},
  // 5 · il tubo ruota: scricchiolio, scatti della manovella, luccichio sulla Luna
  {at: C.pointed - 0.25, src: X('mh_swing'), vol: L.wood},
  ...RATCHETS.map((at, i) => ({at, src: X(`mh_ratchet_${(i % 3) + 1}`), vol: L.metal * 0.7})),
  {at: C.moon2, src: X('mh_glint'), vol: L.small},
  {at: S.report - 0.3, src: R('wh_slide2'), vol: L.whoosh * 0.6},
  // 6 · le prime pagine che cadono, il calendario che sfoglia
  ...PAGE_T.flatMap((at, i) => [
    {at: at - 0.02, src: page(i), vol: L.paper},
    {at: at - 0.05, src: X('calendar_flip'), vol: L.small * 0.5},
  ]),
  // 7 · gli unicorni: zoccoletti sul prato a ogni atterraggio
  ...uniLands(0.55, 1.6, S.unicorns - 0.1, S.beavers).map((at, i) => ({at, src: X(`mh_hoof_${(i % 4) + 1}`), vol: L.step})),
  ...uniLands(0.1, 1.8, S.unicorns - 0.1, S.beavers).map((at, i) => ({at, src: X(`mh_hoof_${((i + 2) % 4) + 1}`), vol: L.step * 0.55})),
  // 8 · il castoro: passi palmati e la coda che striscia
  ...PATS.map((at, i) => ({at, src: X(`mh_pat_${(i % 4) + 1}`), vol: L.step})),
  {at: S.beavers + 0.3, src: X('mh_tail'), vol: L.small * 0.6},
  {at: C.two + 0.4, src: X('mh_tail'), vol: L.small * 0.5},
  // 9 · l'uomo-pipistrello: planata (battiti), atterraggio, si scrolla, apre le ali
  ...Array.from({length: 6}, (_, k) => ({at: (Math.ceil(S.manbats * 2.8) + k + 0.25) / 2.8, src: wing(k), vol: L.wing})).filter((h) => h.at < TOUCH - 0.1),
  {at: TOUCH - 0.02, src: X('mh_hoof_2'), vol: L.step * 0.9},
  {at: TOUCH - 0.01, src: X('mh_pat_1'), vol: L.step * 0.7},
  {at: TOUCH + 0.05, src: R('k_cloth_3'), vol: L.cloth * 0.6},
  {at: C.furry - 0.05, src: X('mh_fur_shake'), vol: L.small * 1.2},
  {at: C.with - 0.08, src: X('mh_wings_open'), vol: L.wing * 1.3},
  ...[0, 1, 2].map((i) => ({at: S.manbats + 0.4 + i * 0.7, src: wing(i + 2), vol: L.wing * 0.3})),
  // 10 · il tempio (3D): uno passa vicinissimo, gli altri girano
  {at: S.temple + 0.05, src: X('mh_bat_pass'), vol: L.trans * 0.7},
  {at: S.temple + 0.2, src: X('orbit'), vol: L.whoosh * 0.5},
  ...[0, 1, 2, 3].map((i) => ({at: S.temple + 0.8 + i * 0.35, src: wing(i), vol: L.wing * 0.35})),
  {at: C.temples, src: X('shimmer'), vol: L.small * 0.5},
  // 11 · la rissa: tira e molla, lo strappo, il cilindro che vola, i due che cadono
  {at: S.fight + 0.1, src: X('scuffle'), vol: L.cloth * 0.6},
  {at: S.fight + 0.5, src: X('flutter'), vol: L.paper * 0.6},
  {at: C.fight - 0.02, src: R('pap_grab'), vol: L.paper},
  {at: C.every1, src: R('pap_grab'), vol: L.paper * 0.8},
  {at: TEAR - 0.02, src: X('mh_tear'), vol: L.paper * 1.2},
  {at: TEAR + 0.02, src: X('hat_pop'), vol: L.small},
  {at: TEAR + 0.32, src: X('cloth_fwump_1'), vol: L.cloth * 0.8},
  {at: TEAR + 0.36, src: X('cloth_fwump_2'), vol: L.cloth * 0.7},
  // 12 · Poe: gira la pagina, si alza di scatto, accartoccia il giornale, il corvo gracchia
  {at: S.poe + 0.15, src: R('pap_turn'), vol: L.paper * 0.7},
  {at: C.furious - 0.08, src: X('chair_scrape'), vol: L.wood * 0.6},
  {at: C.furious, src: X('mh_crumple'), vol: L.paper * 1.1},
  {at: C.furious + 0.12, src: X('mh_caw'), vol: L.voice * 0.8},
  // 13 · il manoscritto alzato e sbattuto sul tavolo, il corvo che saltella
  {at: S.poeIdea + 0.05, src: R('pap_grab'), vol: L.paper * 0.8},
  {at: SLAM - 0.02, src: X('mh_slam_desk'), vol: L.hit},
  {at: SLAM + 0.03, src: X('mh_raven_hop'), vol: L.small},
  {at: SLAM + 0.12, src: X('mh_caw'), vol: L.voice * 0.6},
  {at: C.idea + 0.5, src: R('k_cloth_5'), vol: L.cloth * 0.6},
  // 14 · la lente d'ingrandimento e il cerchio rosso
  {at: S.crazy + 0.05, src: X('mh_slide'), vol: L.small},
  {at: C.bit, src: X('pencil_draw'), vol: L.small},
  // 15 · il timbro "REAL"
  {at: C.real - 0.1, src: R('wh_fast'), vol: L.whip * 0.5},
  {at: C.real - 0.02, src: X('nb_stamp'), vol: L.hit},
  // 16 · la carta nautica, la puntina sul Capo, poi il tè di Herschel
  {at: S.cape + 0.05, src: R('pap_slide'), vol: L.paper * 0.6},
  {at: S.cape + 0.15, src: X('pencil_draw'), vol: L.small * 0.6},
  {at: C.africa + 0.12, src: X('pin_1'), vol: L.small},
  {at: SWITCH - 0.2, src: R('wh_air'), vol: L.whoosh * 0.6},
  {at: SWITCH + 0.35, src: X('nb_slurp'), vol: L.small * 0.8},
  {at: C.no - 0.05, src: R('k_cloth_1'), vol: L.cloth * 0.6},
  {at: C.clue - 0.05, src: X('idea_pop_1'), vol: L.small * 0.8},
  {at: C.clue + 0.4, src: X('mh_clink'), vol: L.small},
  // 17 · il direttore scrive "The End." e mette il punto
  {at: S.ended + 0.12, src: X('mh_quill'), vol: L.small * 1.1},
  // 18 · la lente prende il sole, il punto rovente
  {at: S.lens + 0.15, src: X('mh_glint'), vol: L.small * 0.8},
  {at: C.caught - 0.1, src: R('rise_str'), vol: L.whoosh * 0.6},
  {at: IGNITE - 0.3, src: X('mh_ignite'), vol: L.fire},
  // 19 · l'incendio e il crollo (legno, niente boati)
  {at: S.fire, src: X('mh_fire'), vol: L.fire},
  {at: C.burned - 0.05, src: X('mh_ignite'), vol: L.fire * 0.9},
  {at: C.observatory, src: R('wh_slide3'), vol: L.whoosh * 0.6},
  {at: C.down - 0.08, src: X('mh_collapse'), vol: L.hit * 0.75},
  {at: C.down + 0.6, src: X('mh_fire'), vol: L.fire * 0.5},
  // 20 · il Sole nasce dal giornale, la Luna arriva, il Sole suda
  {at: C.sun3 - 0.12, src: X('idea_pop_2'), vol: L.small},
  {at: C.lied - 0.3, src: R('wh_fast'), vol: L.whip * 0.8},
  {at: C.lied + 0.2, src: R('drip'), vol: L.small * 0.6},
  {at: C.lied + 0.75, src: R('drip'), vol: L.small * 0.5},
  // 21 · la Luna impazzita
  {at: S.lunacy + 0.2, src: R('wh_swirl'), vol: L.whoosh * 0.6},
  {at: C.lunacy, src: X('mh_glint'), vol: L.small * 0.8},
  ...[0, 1, 2].map((i) => ({at: S.lunacy + 0.4 + i * 0.32, src: wing(i), vol: L.wing * 0.35})),
  // 22 · lo strillone: l'occhiolino, il giornale che sale verso la camera
  {at: C.remember + 0.1, src: X('tick'), vol: L.small * 0.5},
  {at: C.never - 0.45, src: R('pap_move'), vol: L.paper * 0.7},
];

/** Guadagno comune degli effetti (come negli Short precedenti). */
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
