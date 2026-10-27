import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {C, PUNCHES, S, SHAKES} from './cues';
import {DURATION_IN_FRAMES, FPS, WORDS} from './timeline';
import {EDIT} from './transitions';

/* =====================================================================
 * AUDIO del video lungo "6 Wars So Dumb They Sound Fake"
 *  - voce (Gemini TTS, Algenib) usata così com'è
 *  - musica originale sintetizzata (tools/music/dumbest_wars.py, -20 LUFS): un colore per ogni guerra, ~10 dB sotto la
 *    voce, con ducking (attacco 150 ms, rilascio 800 ms) e silenzi netti prima dei colpi
 *  - effetti: nuovi (tools/gen_sfx_dw.py → dw_*), quelli dei video precedenti (ew_* emù, nb_* conigli) e i registrati (rec/)
 *  - NIENTE suoni tipo esplosione/boato: i cannoni sono schiocchi con lo sbuffo di fumo, gli impatti sono corti
 *  - niente ambienti (BEDS vuoto): solo effetti puntuali agganciati alle parole e alle animazioni
 * ===================================================================== */

export const VOICE = 'videos/dumbest-wars/voice.wav';
export const MUSIC = 'videos/dumbest-wars/music.wav';
const R = (n: string) => `assets/sfx/rec/${n}.wav`;
const X = (n: string) => `assets/sfx/${n}.wav`;

export const MUSIC_LEVEL = 0.66;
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
  whoosh: 0.42, whip: 0.44, punch: 0.36, hit: 0.44, step: 0.22, herd: 0.26, voice: 0.3, wood: 0.32, metal: 0.28, cloth: 0.35, small: 0.3, trans: 0.4, paper: 0.32, gun: 0.3, crowd: 0.22,
};
const pick = (base: string, n: number, i: number, rec = false) => (rec ? R(`${base}_${(i % n) + 1}`) : X(`${base}_${(i % n) + 1}`));
const steps = (a: number, n: number, rate: number, base = 'step_gravel', vol = L.step): Hit[] => Array.from({length: n}, (_, i) => ({at: a + i / rate, src: pick(base, 6, i), vol: vol * (0.8 + 0.2 * (i % 2))}));
const series = (a: number, n: number, dt: number, src: (i: number) => string, vol: number): Hit[] => Array.from({length: n}, (_, i) => ({at: a + i * dt, src: src(i), vol}));

/** Effetto della transizione d'ingresso di ogni inquadratura (transitions.ts). */
const trans = (at: number, type: string, d: number, i: number): Hit[] => {
  const s = at - d / 2;
  switch (type) {
    case 'whip':
    case 'whipL':
      return [{at: s - 0.04, src: R(i % 2 ? 'wh_fast' : 'wh_swish'), vol: L.whip}];
    case 'whipUp':
      return [{at: s - 0.04, src: R('wh_stick'), vol: L.whip}];
    case 'flash':
      return [{at: s - 0.02, src: X('flashbulb'), vol: L.small}, {at: s - 0.06, src: R('wh_fast'), vol: L.whoosh * 0.5}];
    case 'dip':
      return [{at: s - 0.05, src: R('wh_air'), vol: L.whoosh * 0.5}];
    case 'dissolve':
      return [{at: s - 0.05, src: R('wh_air'), vol: L.whoosh * 0.4}];
    case 'paper':
      return [{at: s - 0.05, src: R('pap_slide'), vol: L.paper}];
    case 'rank':
      return [{at: s - 0.1, src: R(`chain_wood_${(i % 11) + 1}`), vol: L.wood * 0.8}, {at: at + 0.05, src: R(`k_wood_${(i % 5) + 1}`), vol: L.wood}];
    case 'sail':
      return [{at: s, src: X('cloth_fwump_1'), vol: L.cloth}, {at: s - 0.05, src: R('wh_air'), vol: L.whoosh * 0.5}];
    case 'water':
      return [{at: s, src: R('slosh'), vol: L.trans}, {at: at + 0.05, src: X('splash_small'), vol: L.small}];
    case 'gate':
      return [{at: s, src: R('k_door_close_2'), vol: L.wood}, {at: s - 0.05, src: R('wh_slide1'), vol: L.whoosh * 0.5}];
    case 'curtain':
      return [{at: s - 0.05, src: X('cloth_fwump_2'), vol: L.cloth}, {at: s, src: R('wh_slide2'), vol: L.whoosh * 0.5}];
    case 'clock':
      return [{at: s - 0.1, src: X('tick_fast'), vol: L.small}];
    case 'smoke':
      return [{at: s - 0.05, src: R('wh_air'), vol: L.whoosh * 0.6}, {at: s, src: X('fizz'), vol: L.small * 0.6}];
    case 'wave':
      return [{at: s - 0.15, src: X('wave_wash'), vol: L.trans}];
    case 'fence':
      return [{at: s - 0.05, src: R('wh_slide3'), vol: L.whoosh * 0.6}, {at: at - 0.05, src: R('k_wood_3'), vol: L.wood * 0.8}];
    case 'mud':
      return [{at: s - 0.05, src: X('squelch'), vol: L.small}];
    case 'emu':
      return [{at: s - 0.1, src: X('ew_gallop'), vol: L.herd}, {at: at - 0.05, src: X('ew_feathers'), vol: L.small}];
    case 'dust':
      return [{at: s - 0.05, src: X('ew_dust'), vol: L.trans}];
    case 'bino':
      return [{at: s - 0.05, src: X('ew_lens'), vol: L.small}];
    case 'iris':
      return [{at: s - 0.05, src: X('projector'), vol: L.small * 0.8}];
    case 'hat':
      return [{at: at - 0.33, src: X('nb_hat'), vol: L.trans}, {at: at + 0.02, src: X('nb_magic'), vol: L.trans * 0.8}];
    case 'cage':
      return [{at: at - 0.1, src: X('nb_cage_slam'), vol: L.trans}];
    case 'burrow':
      return [{at: s - 0.05, src: X('nb_burrow'), vol: L.trans}];
    case 'ink':
      return [{at: s - 0.05, src: X('nb_ink'), vol: L.trans}];
    default:
      return [];
  }
};

// cannonate delle navi britanniche su Zanzibar (stessi tempi del componente Bombard)
const BOMBARD = [0, 1, 2].flatMap((k) => [C.openFire + 0.1 + k * 0.17, C.openFire + 0.7 + k * 0.23, C.openFire + 1.4 + k * 0.2, C.openFire + 2.1 + k * 0.19]);
// i proiettili che rimbalzano sull'emù "carro armato" (componente Tanks)
const PINGS = Array.from({length: 9}, (_, i) => C.tanks0 + 0.2 + i * 0.32);
// la frusta (componente Whips): uno schiocco ogni 1/2,2 s
const CRACKS = Array.from({length: 7}, (_, i) => C.whips + i / 2.2).filter((t) => t < S.memoir - 0.1);
// la carrozza (componente CarriageScene)
const DIVE = C.dove + 0.1;
const SLAM = C.carriage + 0.05;
const LEAPS = [C.jumpingIn, C.jumpingIn + 0.22, C.jumpingIn + 0.45, C.jumpingIn + 0.7];

const HITS_RAW: Hit[] = [
  ...EDIT.slice(1).flatMap((e, i) => trans(S[e.key], e.type, e.d, i)),
  ...PUNCHES.map((at, i) => ({at: at - 0.02, src: R(`k_soft_${(i % 5) + 1}`), vol: L.punch})),
  ...SHAKES.map((at) => ({at: at - 0.02, src: R('k_punch_2'), vol: L.hit})),

  // ---------------- APERTURA
  {at: 0.05, src: X('wave_wash'), vol: L.small},
  ...series(C.kill + 0.05, 5, 0.12, (i) => R(`hatch_${(i % 3) + 1}`), L.wood * 0.7),
  {at: S.cannons + 0.1, src: R('chain_mv1'), vol: L.metal * 0.7},
  {at: C.pig0 + 0.1, src: X('pig_oink_1'), vol: L.voice},
  ...steps(S.gallery + 0.3, 6, 2.2, 'step_wood', L.step * 0.7),
  {at: C.bucket0 + 0.1, src: X('dw_bucket'), vol: L.wood * 0.8},
  {at: C.thirtyEight0 + 0.1, src: R('clock_tick'), vol: L.small},
  {at: C.army0 + 0.15, src: X('ew_gallop'), vol: L.herd * 0.6},
  {at: C.birds0 + 0.05, src: X('ew_grunt_1'), vol: L.voice * 0.8},
  {at: C.theseAre, src: R('k_punch_1'), vol: L.hit * 0.8},
  {at: C.ran0, src: X('nb_herd'), vol: L.herd},
  {at: C.ear0 + 0.05, src: X('pop'), vol: L.small},

  // ---------------- 6 · JENKINS
  {at: S.jenkinsHelm + 0.4, src: R('k_wood_2'), vol: L.wood * 0.5},
  {at: C.stops, src: X('dw_cannon_1'), vol: L.gun},
  ...steps(S.boarding + 0.2, 6, 3, 'step_wood', L.step),
  {at: S.boarding + 0.4, src: X('scuffle'), vol: L.small * 0.8},
  {at: S.sword + 0.25, src: X('dw_sword'), vol: L.metal},
  {at: C.cutsOff - 0.12, src: X('dw_sword'), vol: L.metal * 1.1},
  {at: C.earCut + 0.05, src: X('pop'), vol: L.small},
  {at: C.handed + 0.1, src: X('hat_pop'), vol: L.small},
  {at: S.shelf + 0.3, src: R('k_plate_1'), vol: L.small},
  {at: C.nothingHappened, src: X('flutter'), vol: L.small * 0.6},
  {at: S.trade + 0.2, src: R('pap_shuffle_1'), vol: L.paper * 0.7},
  {at: C.showed + 0.15, src: X('crowd_ooh'), vol: L.crowd},
  {at: C.exploded + 0.05, src: X('angry_crowd'), vol: L.crowd},
  ...series(S.newspapers + 0.05, 4, 0.35, (i) => R(`pap_seq_${(i % 12) + 1}`), L.paper * 0.8),
  {at: C.declared, src: X('seal_stamp'), vol: L.hit * 0.8},
  {at: S.earFlag + 0.2, src: X('nb_flag'), vol: L.trans},
  {at: C.dragged, src: X('dw_cannon_2'), vol: L.gun},
  {at: C.shipsSank, src: X('dw_cannon_3'), vol: L.gun},
  {at: C.shipsSank + 0.5, src: X('splash_big'), vol: L.small * 0.8},
  {at: S.meltMap + 0.3, src: X('fizz'), vol: L.small * 0.6},
  {at: C.nobodyKnows, src: X('shimmer'), vol: L.small},
  {at: C.orDidIt + 0.3, src: X('pop'), vol: L.small * 0.7},

  // ---------------- 5 · IL SECCHIO
  {at: C.hate + 0.05, src: X('angry_crowd'), vol: L.crowd * 0.8},
  ...steps(S.sneak + 0.3, 8, 2.6, 'step_gravel', L.step * 0.5),
  {at: C.steal - 0.1, src: X('winch'), vol: L.small * 0.7},
  {at: C.steal + 0.15, src: X('dw_bucket'), vol: L.wood},
  ...steps(S.bolArmy + 0.1, 12, 3.3, 'step_gravel', L.step * 0.8),
  ...steps(S.modArmy + 0.1, 6, 3.3, 'step_gravel', L.step * 0.6),
  {at: C.modenaWins + 0.1, src: X('crowd_ooh'), vol: L.crowd},
  ...steps(S.chase + 0.05, 10, 5, 'step_gravel', L.step * 0.8),
  {at: C.grabBucket, src: X('dw_bucket'), vol: L.wood * 1.1},
  {at: S.historians + 0.2, src: R('k_bookflip_1'), vol: L.paper},
  {at: C.popes, src: X('choir_aah'), vol: L.small * 0.7},
  {at: C.trophyW, src: X('shimmer'), vol: L.small},
  {at: C.poem, src: X('quill_scratch'), vol: L.small},
  {at: S.tower + 0.4, src: X('dw_bucket'), vol: L.wood * 0.6},
  ...series(S.waiting + 0.1, 4, 1, () => R('clock_tick'), L.small * 0.8),

  // ---------------- 4 · ZANZIBAR
  {at: S.zanMap + 0.1, src: R('pap_rustle'), vol: L.paper * 0.7},
  {at: C.dies + 0.1, src: X('nb_flag'), vol: L.trans * 0.7},
  ...steps(S.throne + 0.3, 4, 1.4 * 2, 'step_wood', L.step * 0.6),
  {at: C.khalid0 - 0.1, src: X('swish'), vol: L.whip},
  {at: C.khalid0 + 0.4, src: X('land_soft'), vol: L.small},
  {at: C.ultimatum + 0.15, src: R('pap_grab'), vol: L.paper},
  {at: C.leaveNine + 0.1, src: X('scribble'), vol: L.small},
  {at: C.locks, src: R('k_door_close_1'), vol: L.wood},
  {at: C.locks + 0.25, src: X('lock_click'), vol: L.small},
  ...series(C.oldCannons - 0.05, 3, 0.15, (i) => R(`k_wood_${i + 1}`), L.wood * 0.6),
  ...BOMBARD.map((at, i) => ({at, src: X(`dw_cannon_${(i % 3) + 1}`), vol: L.gun * (0.7 + 0.1 * (i % 3))})),
  {at: C.nineForty + 0.1, src: R('clock_tick'), vol: L.small},
  {at: S.ruins + 0.2, src: R('k_wood_4'), vol: L.wood * 0.6},
  {at: S.sunk + 0.1, src: R('uw_bubbles'), vol: L.small},
  {at: C.oneSailor, src: R('k_metalclick_1'), vol: L.small},
  {at: S.stopwatch + 0.05, src: X('click'), vol: L.small},
  {at: S.cinema + 0.05, src: X('projector'), vol: L.small * 0.7},
  {at: C.backDoor - 0.3, src: R('door_open'), vol: L.wood},
  ...steps(C.backDoor - 0.2, 6, 5.2, 'step_wood', L.step),
  ...steps(S.consulate + 0.1, 8, 5.6, 'step_gravel', L.step * 0.8),
  {at: S.consulate + 1.6, src: R('door_close'), vol: L.wood},

  // ---------------- 3 · IL MAIALE
  {at: C.y1859, src: X('stamp_slam'), vol: L.hit * 0.7},
  {at: C.both + 0.25, src: X('land_soft'), vol: L.small},
  {at: C.theirs + 0.1, src: X('land_soft'), vol: L.small},
  {at: C.theirs + 0.1, src: X('nb_flag'), vol: L.trans * 0.7},
  {at: C.mistake + 0.3, src: X('pig_oink_2'), vol: L.voice},
  {at: C.june + 0.15, src: R('pap_flip'), vol: L.paper},
  {at: C.cutlar0 - 0.75, src: R('k_door_open_1'), vol: L.wood},
  {at: C.pigGarden + 0.1, src: X('pig_oink_1'), vol: L.voice * 0.8},
  ...series(S.potatoes + 0.1, 4, 0.45, () => X('nb_nibble'), L.small * 0.8),
  {at: C.again + 0.25, src: X('chalk'), vol: L.small},
  {at: C.shoots + 0.32, src: X('dw_crack'), vol: L.gun * 1.2},
  {at: C.shoots + 0.4, src: X('flutter'), vol: L.small},
  {at: C.hudson + 0.05, src: R('k_wood_2'), vol: L.wood},
  {at: C.hudson + 0.1, src: X('dw_dust'), vol: L.small * 0.8},
  {at: C.tenDollars + 0.2, src: R('pap_light'), vol: L.paper},
  {at: C.hundred + 0.05, src: X('hat_pop'), vol: L.small},
  {at: S.arrest + 0.1, src: R('pap_slide'), vol: L.paper},
  {at: C.arrest, src: X('stamp_slam'), vol: L.hit * 0.8},
  {at: S.landing + 0.1, src: R('slosh'), vol: L.small},
  {at: C.pickett0 + 0.6, src: R('k_wood_1'), vol: L.wood},
  {at: C.pickett0 + 1.45, src: X('land_soft'), vol: L.small},
  {at: C.pickett0 + 1.8, src: X('nb_flag'), vol: L.trans * 0.7},
  ...steps(C.sixtySix, 10, 6, 'step_gravel', L.step * 0.7),
  {at: C.sixtySix + 0.1, src: X('ew_counter'), vol: L.small},
  {at: C.warships1, src: X('cloth_fwump_1'), vol: L.cloth * 0.8},
  ...steps(C.moreMen + 0.05, 10, 6, 'step_gravel', L.step * 0.6),
  {at: C.moreShips, src: X('cloth_fwump_2'), vol: L.cloth * 0.8},
  {at: S.camp + 0.2, src: R('pap_flip'), vol: L.paper * 0.7},
  {at: C.fourSixtyOne, src: X('ew_counter'), vol: L.small},
  ...series(C.fourteen + 0.05, 7, 0.1, (i) => R(`hatch_${(i % 3) + 1}`), L.wood * 0.4),
  ...series(C.seventyCannons, 8, 0.12, (i) => R(`hatch_${(i % 3) + 1}`), L.wood * 0.5),
  ...steps(C.twoThousandMen, 8, 7, 'step_wood', L.step * 0.6),
  {at: C.twoNations + 0.3, src: X('ew_gun_cock'), vol: L.metal * 0.8},
  {at: C.oneGunshot + 0.5, src: R('drip'), vol: L.small},
  {at: S.overPig + 0.05, src: X('shimmer'), vol: L.small},
  {at: C.overPig + 0.25, src: X('pig_oink_2'), vol: L.voice * 0.7},
  ...series(S.governor + 0.2, 4, 0.5, (i) => R(`k_plate_${(i % 5) + 1}`), L.small * 0.5),
  {at: C.governor, src: R('k_wood_4'), vol: L.wood * 1.2},
  {at: C.governor + 0.05, src: R('k_plate_4'), vol: L.small * 0.8},
  {at: C.landAttack + 0.05, src: X('pencil_draw'), vol: L.small},
  {at: C.refuses + 0.15, src: R('pap_move'), vol: L.paper},
  {at: C.heReportedly + 0.1, src: X('pop'), vol: L.small * 0.6},
  {at: C.squabble + 0.6, src: X('pig_oink_1'), vol: L.voice * 0.7},
  ...series(C.stay - 0.05, 8, 0.02, () => X('land_soft'), L.small * 0.4),
  ...series(S.seasons + 0.1, 4, 0.38, () => X('page_flip'), L.paper * 0.6),
  {at: C.holidays + 0.2, src: X('nb_popper'), vol: L.small},
  {at: C.holidays + 0.6, src: R('k_plate_3'), vol: L.small * 0.7},
  ...series(S.envoys + 0.2, 4, 0.6, (i) => R(`typewriter_${(i % 9) + 1}`), L.small * 0.8),
  {at: C.someoneElse + 0.2, src: X('seal_stamp'), vol: L.hit * 0.6},
  {at: C.someoneElse + 0.5, src: X('seal_stamp'), vol: L.hit * 0.6},
  {at: C.givesUS + 0.4, src: X('nb_flag'), vol: L.trans * 0.6},
  {at: C.givesUS + 0.8, src: X('stamp_slam'), vol: L.hit * 0.7},
  ...series(C.fewYears, 4, 0.28, () => X('page_flip'), L.paper * 0.6),

  // ---------------- 2 · GLI EMÙ
  {at: C.y1932, src: X('stamp_slam'), vol: L.hit * 0.7},
  {at: C.waust + 0.7, src: X('pin_1'), vol: L.small},
  ...steps(S.veterans, 8, 2.8, 'step_gravel', L.step * 0.7),
  {at: C.veterans + 0.1, src: R('k_wood_2'), vol: L.wood},
  {at: C.wheatFarmers, src: X('ew_wheat'), vol: L.small},
  {at: C.crashed, src: R('wh_slide3'), vol: L.whoosh * 0.6},
  {at: C.emusCame + 0.2, src: X('ew_grunt_1'), vol: L.voice},
  {at: C.twentyK + 0.05, src: X('ew_counter'), vol: L.small},
  {at: C.twoMeters + 0.1, src: X('ew_grunt_2'), vol: L.voice * 0.8},
  {at: S.speed + 0.1, src: X('ew_gallop'), vol: L.herd},
  ...series(S.fences + 0.1, 6, 0.38, (i) => X(`ew_step_dirt_${(i % 6) + 1}`), L.step * 0.7),
  {at: C.flattened + 0.05, src: X('ew_wire_snap'), vol: L.metal},
  ...series(C.ateWheat + 0.3, 3, 0.3, (i) => X(`ew_peck_${(i % 3) + 1}`), L.small),
  {at: C.govSent, src: X('stamp_slam'), vol: L.hit * 0.6},
  {at: C.theArmy + 0.35, src: X('land_soft'), vol: L.small},
  {at: C.theArmy + 0.9, src: X('land_soft'), vol: L.small},
  {at: C.twoSoldiers + 0.4, src: X('land_soft'), vol: L.small},
  {at: C.twoSoldiers + 0.65, src: X('land_soft'), vol: L.small},
  {at: C.twoLewis, src: X('ew_tripod'), vol: L.metal},
  {at: C.twoLewis + 0.25, src: X('ew_tripod'), vol: L.metal},
  ...series(C.tenThousand, 10, 0.07, (i) => X(`ew_crate_${(i % 4) + 1}`), L.wood * 0.6),
  {at: C.tenThousand + 0.1, src: X('ew_counter'), vol: L.small},
  {at: C.disaster - 0.15, src: X('ew_gallop'), vol: L.herd},
  {at: C.disaster + 0.4, src: X('ew_hat'), vol: L.small},
  ...series(C.outOfRange - 0.25, 5, 0.18, () => X('ew_lewis_short'), L.gun * 0.5),
  {at: C.openedFire, src: X('ew_lewis_burst'), vol: L.gun},
  {at: C.split, src: X('ew_gallop'), vol: L.herd},
  {at: C.split + 0.2, src: X('ew_grunt_3'), vol: L.voice * 0.7},
  ...series(C.ambush + 0.2, 3, 0.3, () => X('pencil_draw'), L.small * 0.7),
  {at: C.dam, src: X('scribble'), vol: L.small},
  ...series(S.approach + 0.2, 6, 0.4, (i) => X(`ew_step_dirt_${(i % 6) + 1}`), L.step * 0.5),
  {at: C.thousandBirds + 0.05, src: X('ew_counter'), vol: L.small},
  {at: C.waited + 0.4, src: R('drip'), vol: L.small},
  {at: C.aimed, src: X('ew_gun_cock'), vol: L.metal},
  {at: C.fired, src: X('ew_lewis_short'), vol: L.gun},
  {at: C.jammed, src: X('ew_gun_click'), vol: L.metal},
  {at: C.jammed + 0.05, src: X('ew_spring'), vol: L.small},
  {at: C.truck + 0.3, src: X('ew_tripod'), vol: L.metal},
  {at: C.truck + 1.05, src: X('land_soft'), vol: L.small},
  {at: C.truckW - 0.1, src: X('ew_truck_start'), vol: L.small * 1.2},
  {at: S.bumpy, src: X('ew_truck_rattle'), vol: L.small},
  {at: S.bumpy + 0.8, src: X('ew_lewis_burst'), vol: L.gun * 0.8},
  {at: C.couldntAim, src: X('ew_lewis_burst'), vol: L.gun * 0.8},
  {at: C.couldntAim + 0.4, src: X('ew_casings'), vol: L.small},
  {at: S.tangled, src: X('ew_truck_rattle'), vol: L.small},
  {at: C.steering + 0.05, src: X('ew_grunt_2'), vol: L.voice},
  {at: C.crashed2 - 0.35, src: X('ew_skid'), vol: L.small},
  {at: C.crashed2, src: X('ew_wire_snap'), vol: L.metal},
  {at: C.crashed2 + 0.02, src: X('ew_crate_3'), vol: L.wood},
  {at: S.observers + 0.1, src: X('ew_lens'), vol: L.small},
  {at: C.keptWatch, src: X('ew_grunt_1'), vol: L.voice * 0.7},
  ...series(C.leader + 0.4, 4, 0.7, (i) => X(`ew_peck_${(i % 3) + 1}`), L.small * 0.6),
  {at: C.month, src: R('typewriter_1'), vol: L.small},
  {at: C.rounds, src: R('typewriter_4'), vol: L.small},
  {at: C.claimed, src: R('typewriter_7'), vol: L.small},
  {at: C.impressed + 0.2, src: X('shimmer'), vol: L.small},
  ...series(S.emuDivision + 0.1, 12, 0.36, (i) => X(`ew_step_dirt_${(i % 6) + 1}`), L.step * 0.7),
  ...PINGS.map((at, i) => ({at, src: X(`ew_ping_${(i % 4) + 1}`), vol: L.metal * 0.8})),
  {at: C.wentHome, src: X('ew_truck_rattle'), vol: L.small * 0.8},
  ...series(C.farmersKept + 0.3, 3, 0.4, (i) => X(`ew_peck_${(i % 3) + 1}`), L.small * 0.6),
  {at: S.lostWar + 0.3, src: X('ew_flag'), vol: L.small * 0.6},
  {at: C.toBirds2 + 0.15, src: X('ew_grunt_3'), vol: L.voice},

  // ---------------- 1 · I CONIGLI
  ...series(C.toBunnies, 5, 0.07, (i) => X(`nb_hop_${(i % 6) + 1}`), L.small * 0.6),
  {at: C.crushedRussian + 0.3, src: X('nb_toys'), vol: L.small},
  {at: C.signed - 0.3, src: R('pap_slide'), vol: L.paper},
  {at: C.signed + 0.3, src: X('quill_scratch'), vol: L.small},
  {at: C.mostPowerful + 0.3, src: X('crowd_ooh'), vol: L.crowd},
  ...steps(S.berthier, 4, 2.8, 'step_wood', L.step * 0.6),
  {at: C.party + 0.05, src: X('nb_popper'), vol: L.small * 1.2},
  {at: C.bigIdea + 0.1, src: X('idea_pop_1'), vol: L.small},
  {at: C.rabbitHunt - 0.05, src: X('scroll_unroll'), vol: L.paper},
  ...series(S.cages + 0.2, 4, 0.5, (i) => X(`step_gravel_${(i % 6) + 1}`), L.step * 0.5),
  ...series(C.thousandRabbits + 0.05, 8, 0.07, (i) => R(`k_wood_${(i % 5) + 1}`), L.wood * 0.4),
  {at: C.thousandRabbits + 0.1, src: X('ew_counter'), vol: L.small},
  {at: S.arrives, src: X('nb_wheels'), vol: L.small * 1.2},
  {at: C.arrives + 0.4, src: R('k_door_open_2'), vol: L.wood * 0.8},
  {at: C.arrives + 1.15, src: X('land_soft'), vol: L.small},
  {at: C.guns, src: X('nb_musket'), vol: L.metal},
  ...[6, 5, 4, 3, 2, 1, 0].map((i) => ({at: C.cagesOpen - 0.05 + (6 - i) * 0.06, src: X(`nb_cage_${(i % 3) + 1}`), vol: L.wood * (0.6 + i * 0.05)})),
  {at: C.dontRun + 0.1, src: X('nb_squeak_1'), vol: L.voice * 0.7},
  {at: C.straightAtHim - 0.1, src: X('nb_herd'), vol: L.herd * 1.2},
  {at: C.straightAtHim + 1.2, src: X('nb_herd'), vol: L.herd},
  {at: C.hadnt, src: X('pencil_draw'), vol: L.small},
  {at: C.wild + 0.5, src: R('wh_stick'), vol: L.whip * 0.6},
  {at: C.wild + 0.65, src: R('wh_stick'), vol: L.whip * 0.6},
  {at: C.bought + 0.1, src: X('nb_coins'), vol: L.metal},
  {at: C.fedHumans, src: X('nb_nibble'), vol: L.small},
  {at: C.fedHumans + 0.3, src: X('nb_squeak_2'), vol: L.voice * 0.6},
  {at: C.hunters - 0.2, src: X('nb_tummy'), vol: L.small * 1.2},
  {at: C.dinner + 0.2, src: X('nb_slurp'), vol: L.small},
  {at: S.swarm, src: X('nb_herd'), vol: L.herd},
  {at: S.swarm + 1.8, src: X('nb_herd'), vol: L.herd},
  {at: C.swarmW + 0.5, src: X('nb_squeak_3'), vol: L.voice * 0.7},
  ...CRACKS.map((at, i) => ({at: at + 0.05, src: X(`nb_whip_${(i % 2) + 1}`), vol: L.whip})),
  {at: C.sticks, src: X('nb_swish_1'), vol: L.small},
  {at: C.nothingWorks + 0.25, src: X('nb_nibble'), vol: L.small},
  {at: S.memoir + 0.05, src: R('k_bookflip_1'), vol: L.paper * 0.8},
  {at: S.memoir + 0.4, src: X('quill_scratch'), vol: L.small},
  {at: C.splitTwo, src: X('pencil_draw'), vol: L.small * 0.7},
  {at: S.flank + 0.2, src: X('nb_herd'), vol: L.herd * 0.6},
  ...series(C.piled + 0.05, 9, 0.16, (i) => X(`nb_hop_${(i % 6) + 1}`), L.small * 0.6),
  {at: C.retreat, src: X('nb_herd'), vol: L.herd},
  ...series(DIVE - 1.0, 5, 0.22, (i) => X(`nb_hop_${(i % 6) + 1}`), L.small * 0.6),
  {at: DIVE - 0.02, src: R('wh_fast'), vol: L.whip * 0.8},
  {at: DIVE + 0.25, src: R('k_cloth_1'), vol: L.cloth * 0.7},
  {at: SLAM - 0.02, src: X('nb_door'), vol: L.hit},
  ...LEAPS.flatMap((at, i) => [
    {at: at - 0.02, src: X('nb_bounce'), vol: L.small * 0.7},
    {at: at + 0.05, src: X(`nb_squeak_${(i % 3) + 1}`), vol: L.voice * 0.6},
  ]),
  {at: C.funnier, src: X('pencil_draw'), vol: L.small},
  ...series(S.storybook + 0.3, 6, 0.32, () => X('page_flip'), L.paper * 0.6),

  // ---------------- CHIUSURA
  ...[C.rEar, C.rBucket, C.r38, C.rPig, C.rBirds, C.rBunnies].map((at) => ({at: at + 0.05, src: X('shimmer'), vol: L.small * 0.6})),
  {at: C.rPig + 0.3, src: X('pig_oink_2'), vol: L.voice * 0.6},
  {at: C.rBirds + 0.35, src: X('ew_grunt_1'), vol: L.voice * 0.6},
  {at: C.reallyHappened, src: X('stamp_slam'), vol: L.hit},
  {at: S.endscreen + 0.6, src: X('seal_stamp'), vol: L.hit * 0.6},
];

/** Guadagno comune degli effetti (come negli Short "The Emu War" e "Napoleon and the Bunnies"). */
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
