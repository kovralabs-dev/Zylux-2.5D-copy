import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {C, PUNCHES, S} from './cues';
import {DURATION_IN_FRAMES, FPS, WORDS} from './timeline';
import {TRANSITIONS} from './transitions';

/* =====================================================================
 * AUDIO del video lungo "Operation Mincemeat"
 *  - voce (Gemini TTS, Algenib) usata così com'è
 *  - musica originale (tools/music/operation_mincemeat.py, -20 LUFS) sotto la voce, con ducking (attacco 150 ms, rilascio 800 ms)
 *  - SFX (tools/gen_sfx_v2.py, sezione WWII + effetti precedenti) normalizzati in loudness, agganciati ai cue
 *  - NIENTE ambienti (BEDS vuoto): i suoni di scena sono solo effetti puntuali
 * ===================================================================== */

export const VOICE = 'videos/operation-mincemeat/voice.wav';
export const MUSIC = 'videos/operation-mincemeat/music.wav';
const X = (n: string) => `assets/sfx/${n}.wav`;

export const MUSIC_LEVEL = 0.18;
export const DUCK_TO = 0.55;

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

// livelli per categoria (i file sono normalizzati in loudness)
const L = {
  punch: 0.32, whoosh: 0.34, whip: 0.38, stamp: 0.48, sting: 0.42, paper: 0.42, type: 0.34, folder: 0.42, boom: 0.42, metal: 0.42, water: 0.42, pop: 0.34, step: 0.26,
  tick: 0.3, token: 0.4, pen: 0.36, flash: 0.45, chain: 0.42, tank: 0.4, radio: 0.34, heart: 0.5, door: 0.42, small: 0.3,
};
const h = (at: number, name: string, vol: number): Hit => ({at, src: X(name), vol});
/** Un effetto con l'impatto a 0,40 s dall'inizio del file (boom_sting): l'impatto cade esattamente su `at`. */
const sting = (at: number, vol = L.sting) => h(at - 0.4, 'boom_sting', vol);
const steps = (a: number, b: number, every: number, kind: 'wood' | 'gravel', vol = L.step) =>
  Array.from({length: Math.max(0, Math.floor((b - a) / every))}, (_, i) => h(a + i * every, `step_${kind}_${(i % 6) + 1}`, vol));
const tokens = (ts: number[], vol = L.token) => ts.map((at, i) => h(at, `token_${(i % 3) + 1}`, vol));
const typing = (at: number, short = false, vol = L.type) => h(at, short ? 'type_burst_short' : 'type_burst', vol);

/* ---------------------------------------------------------------- transizioni: ogni stacco ha il suo suono */
const transitionHits: Hit[] = TRANSITIONS.flatMap((tr): Hit[] => {
  const a = tr.at - tr.d;
  switch (tr.type) {
    case 'whip':
    case 'whipL':
    case 'whipUp':
      return [h(a - 0.05, 'whip2', L.whip)];
    case 'dissolve':
      return tr.d >= 0.3 ? [h(a, 'whoosh2_short', L.whoosh * 0.5)] : [];
    case 'flash':
      return [h(a, 'whoosh2_short', L.whoosh * 0.7), h(tr.at - tr.d / 2, 'flash', L.flash * 0.6)];
    case 'dip':
      return [h(a, 'whoosh_deep', L.whoosh * 0.55)];
    case 'stamp':
      return [h(a + tr.d * 0.45 - 0.02, 'stamp_slam', L.stamp), h(a, 'whoosh2_short', L.whoosh * 0.6)];
    case 'folder':
      return [h(a, 'folder_slap', L.folder), h(tr.at - tr.d * 0.45, 'folder_open', L.folder)];
    case 'shutter':
      return [h(tr.at - tr.d / 2 - 0.05, 'shutter_click', L.flash), h(a, 'whoosh2_short', L.whoosh * 0.5)];
    case 'periscope':
      return [h(a, 'scan', L.whoosh * 0.7), h(a, 'whoosh2_mid', L.whoosh * 0.6)];
    case 'wave':
      return [h(a - 0.2, 'wave_wash', L.water)];
    case 'paper':
      return [h(a, 'paper_pull', L.paper)];
    default:
      return [];
  }
});

const crash2 = C.drowned0 + 0.94;

export const HITS: Hit[] = [
  ...PUNCHES.map((at) => h(at - 0.02, 'punch2', L.punch)),
  ...transitionHits,
  // ================================================================ PARTE 1
  // 1 · fascicolo, macchina da scrivere, DECEASED
  h(0.3, 'folder_open', L.folder),
  typing(1.05), typing(2.4), typing(3.7, true), h(4.6, 'type_return', L.type),
  h(C.dead0 + 0.02, 'stamp_slam', L.stamp), sting(C.dead0 + 0.03, L.sting * 0.8),
  h(C.months0 - 0.3, 'pencil_draw', L.pen),
  // 2 · il manichino nel riflettore
  h(C.strangest - 0.06, 'kachunk', L.metal * 0.8),
  h(C.soldier0 + 0.68, 'stamp_slam', L.stamp * 0.8),
  // 3 · nome cancellato, gli anni che scorrono
  h(C.realName0 + 0.15, 'scribble', L.pen),
  h(C.secret0 + 0.04, 'stamp_slam', L.stamp),
  h(C.fifty0 - 0.1, 'calendar_flip', L.paper),
  // 4 · titolo
  sting(C.mincemeat + 0.05, L.sting),
  h(C.mincemeat + 0.38, 'stamp_slam', L.stamp * 0.8),
  // 5 · Hitler e la valigetta bagnata
  h(C.fool0 - 0.05, 'swish', L.whoosh * 0.6),
  h(C.deadBody0 - 0.2, 'splash_small', L.water * 0.7),
  h(C.deadBody0 + 0.1, 'pop', L.pop * 0.6),
  // 6 · mappa 3D: Nord Africa → Sicilia
  ...tokens([0, 0.25, 0.5, 0.75, 1.0].map((d) => C.allies0 + d * 0.8 + 0.25)),
  ...[0, 1, 2].map((i) => h(C.africa0 + 0.55 + i * 0.25, 'clunk', L.metal * 0.6)),
  h(C.sicily0 + 0.1, 'pin_1', L.token),
  ...tokens([0, 1, 2, 3, 4].map((i) => C.stepping - 0.15 + i * 0.12), L.token * 0.7),
  // 7 · gli ufficiali tedeschi leggono la mappa
  h(C.map0 - 0.15, 'pencil_draw', L.pen),
  // 8 · Churchill
  h(C.anyone - 0.1, 'swish', L.whoosh * 0.6),
  // 9 · Hitler riempie la Sicilia
  h(C.ifHitler + 0.53, 'fist_slam', L.metal),
  ...tokens([0, 2, 4, 6, 8].map((i) => C.troops0 - 0.3 + i * 0.09 + 0.2)),
  // 10 · massacro
  h(C.massacre - 0.1, 'boom_far', L.boom),
  h(C.massacre + 0.05, 'boom_near', L.boom),
  h(C.massacre + 0.45, 'boom_far', L.boom * 0.8),
  // 11 · la carta del bluff
  h(C.look0, 'page_flip', L.paper),
  // 12–13 · archivio, Godfrey, promemoria in circolo
  h(C.memo0 - 0.2, 'paper_pull', L.paper),
  ...[0, 1, 2].map((i) => h(C.circulated + i * 0.18, 'page_flip', L.paper * 0.7)),
  h(C.wildIdeas - 0.1, 'idea_burst', L.pop),
  // 14 · la trota salta fuori
  h(C.trout - 0.05, 'splash_small', L.water),
  h(C.trout + 0.9, 'splash_small', L.water * 0.7),
  // 15 · idea numero 28
  h(C.n28 - 0.1, 'pencil_draw', L.pen),
  typing(C.suggestion - 0.1, true), typing(C.notNice), h(C.notNice + 0.8, 'type_return', L.type),
  // 16 · le quattro vignette a matita
  h(C.takeCorpse, 'pencil_draw', L.pen), h(C.dress, 'pencil_draw', L.pen), h(C.putPapers, 'pencil_draw', L.pen), h(C.drop, 'pencil_draw', L.pen),
  h(C.failed - 0.2, 'whoosh2_short', L.whoosh), h(C.failed + 0.35, 'hit_soft', L.punch),
  // 17 · il romanzo
  h(C.novel - 0.05, 'book_thump', L.metal),
  // 18 · Ian Fleming
  h(C.admirals - 0.35, 'heavy_door', L.door * 0.8),
  ...steps(C.admirals - 0.2, C.admirals + 1.0, 0.32, 'wood'),
  h(C.future - 0.1, 'whoosh_deep', L.whoosh * 0.6),
  // 19 · la polvere soffiata via
  h(C.dusted - 0.35, 'whoosh2_short', L.whoosh * 0.8),
  // 20 · Montagu: parrucca → berretto
  h(C.turned + 0.02, 'pop', L.pop), h(C.turned + 0.12, 'hat_pop', L.pop),
  // 21 · Cholmondeley: immaginazione
  h(C.wild - 0.1, 'idea_burst', L.pop),
  // 22 · il piano (3D)
  h(C.officerDies - 0.6, 'whoosh2_long', L.whoosh),
  h(C.crash0 + 0.2, 'splash_big', L.water),
  h(C.washes - 0.1, 'wave_wash', L.water * 0.8),
  h(C.neutral - 0.25, 'token_2', L.token),
  ...[0, 2, 4, 6, 8, 10, 12].map((i, k) => h(C.crawling + i * 0.07 + 0.15, `pin_${(k % 3) + 1}`, L.token * 0.8)),
  // 23 · valigetta incatenata
  h(C.chained0, 'chain_rattle', L.chain), h(C.chained0 + 0.45, 'lock_click', L.chain),
  h(C.briefcase0 + 0.1, 'briefcase_latch', L.metal),
  h(C.invadeElse - 0.3, 'paper_pull', L.paper),
  // 24–25 · film di spionaggio, puntina che graffia, cella vuota
  h(S.spyMovie, 'projector', L.small),
  h(C.but1 - 0.05, 'record_scratch', L.stamp),
  h(C.neededBody + 0.1, 'drawer_steel', L.metal),
  // ================================================================ PARTE 2
  h(C.drowned0 + 0.2, 'pen', L.pen), h(crash2 + 0.2, 'pen', L.pen), h(C.noBullet + 0.25, 'pen', L.pen),
  h(S.spDoctor + 0.2, 'swish', L.whoosh * 0.6), h(C.suspicious, 'hit_soft', L.punch),
  ...[0, 1, 2, 3].map((i) => h(C.advised + i * 0.4, 'pen', L.pen * 0.6)),
  h(S.coroner + 0.2, 'calendar_flip', L.paper), h(C.rightMan - 0.05, 'pop', L.pop),
  ...steps(S.glyndwr + 0.1, C.homeless0 + 0.3, 0.55, 'gravel', L.step * 0.8),
  h(C.january - 0.3, 'page_flip', L.paper * 0.7),
  h(C.ratPoison - 0.1, 'token_3', L.token * 0.7),
  h(C.ratPoison + 0.72, 'click', L.small),
  h(C.handOver - 0.1, 'paper_pull', L.paper), h(C.secret2 + 0.02, 'stamp_slam', L.stamp),
  h(C.realPerson, 'whoosh2_short', L.whoosh * 0.6),
  typing(C.williamMartin0 - 0.05, true), typing(C.actingMajor - 0.05, true), typing(C.royalMarines - 0.05, true), h(C.royalMarines + 0.6, 'type_return', L.type),
  h(C.pocketLitter - 0.05, 'idea_burst', L.pop), ...[1, 2, 3, 4, 5, 6].map((k) => h(C.pocketLitter + 0.1 + k * 0.08, `idea_pop_${k}`, L.pop * 0.6)),
  h(C.pocketLitter + 0.15, 'paper_pull', L.paper * 0.7),
  h(C.so2 + 0.15, 'paper_pull', L.paper), h(C.loveLetters - 0.1, 'paper_pull', L.paper), h(C.loveLetters + 0.2, 'paper_pull', L.paper * 0.8),
  h(C.actually, 'page_flip', L.paper),
  h(C.receipt - 0.1, 'paper_pull', L.paper), h(C.ring - 0.05, 'pop', L.pop), h(C.bondStreet - 0.05, 'pen', L.pen),
  h(C.sternLetter - 0.1, 'paper_pull', L.paper), h(C.eighty - 0.05, 'pen', L.pen),
  h(C.father - 0.1, 'paper_pull', L.paper), h(C.tickets - 0.1, 'paper_pull', L.paper * 0.8), h(C.bill - 0.1, 'paper_pull', L.paper * 0.8),
  h(C.rationed - 0.15, 'page_flip', L.paper), h(C.underwear - 0.05, 'cloth_fwump_1', L.paper), h(C.oxford - 0.1, 'pop', L.pop),
  h(S.bait + 0.1, 'whoosh2_long', L.whoosh * 0.6), h(C.bait - 0.1, 'fizz', L.small),
  h(S.general + 0.2, 'quill_scratch', L.pen),
  h(S.alexander + 0.1, 'whoosh2_long', L.whoosh * 0.8),
  h(C.greece0 - 0.05, 'pencil_draw', L.pen), h(C.sicily2, 'pen', L.pen), h(C.cover + 0.02, 'stamp_slam', L.stamp),
  h(C.silly - 0.05, 'quill_scratch', L.pen),
  h(S.sardines + 0.05, 'kachunk', L.metal * 0.7), h(C.wink + 0.1, 'pop', L.pop), h(C.sardinia0 - 0.05, 'hit_soft', L.punch),
  ...Array.from({length: 8}, (_, i) => h(C.fake - 0.15 + i * 0.09 - 0.07, 'stamp_slam', L.stamp * 0.6)),
  h(C.boring - 0.06, 'stamp_slam', L.stamp), h(C.boring, 'subdrop', L.boom * 0.6),
  h(C.getting - 0.1, 'pencil_draw', L.pen), ...[0, 2, 4, 6].map((i, k) => h(C.enemyHands + i * 0.06, `pin_${(k % 3) + 1}`, L.token * 0.7)),
  // ================================================================ PARTE 3
  h(C.canister0 + 0.05, 'metal_thud', L.metal), h(C.dryIce - 0.1, 'ice_hiss', L.water), h(C.pushedAir - 0.1, 'whoosh2_short', L.whoosh * 0.6),
  h(C.labelSaid + 0.45, 'fizz', L.small), h(C.optical - 0.25, 'fizz', L.small),
  h(S.van + 0.05, 'van_pass', L.metal),
  h(C.miles - 0.2, 'pencil_draw', L.pen),
  h(C.loaded - 0.3, 'winch', L.metal), h(C.submarine0 + 0.5, 'metal_thud', L.metal * 0.8),
  h(C.weather - 0.3, 'idea_burst', L.pop),
  h(S.sea3d + 0.4, 'wave_wash', L.water * 0.7),
  h(C.eleven + 0.3, 'sub_surface', L.water),
  h(C.at415 - 0.1, 'tick', L.tick),
  ...steps(C.crewBelow + 0.1, C.crewBelow + 1.2, 0.3, 'wood', L.step * 0.8), h(C.crewBelow + 1.3, 'hatch_clang', L.metal),
  h(C.opened - 0.05, 'ice_hiss', L.water * 0.7),
  h(C.slid - 0.1, 'splash_big', L.water),
  h(S.floatBrief + 0.1, 'wave_wash', L.water * 0.6),
  h(C.slipped + 0.2, 'sub_dive', L.water), h(C.tide - 0.2, 'wave_wash', L.water * 0.7),
  ...[0, 1, 2].map((i) => h(S.fisherman + 0.4 + i * 1.1, 'splash_small', L.water * 0.4)), h(C.spotted - 0.05, 'swish', L.whoosh * 0.6),
  h(C.deadOfficer, 'hit', L.punch),
  ...steps(C.diplomat - 0.2, C.diplomat + 1.0, 0.32, 'wood'),
  h(C.exam, 'tick_fast', L.tick), h(C.lunch - 0.15, 'pop', L.pop), ...steps(C.lunch + 0.6, C.lessTime + 0.2, 0.3, 'wood'),
  h(C.threeMonths - 0.6, 'calendar_flip', L.paper),
  h(C.drownedSea + 0.02, 'stamp_slam', L.stamp),
  h(C.honors - 0.6, 'drum_roll', L.small),
  // ================================================================ PARTE 4
  sting(C.twist + 0.02, L.sting * 0.8), h(C.didNot + 0.1, 'whoosh2_short', L.whoosh),
  h(C.navy - 0.2, 'kachunk', L.metal), h(C.navy + 0.05, 'stamp_slam', L.stamp * 0.8),
  h(C.forDays, 'tick_fast', L.tick), h(C.londonWait, 'calendar_flip', L.paper * 0.8),
  h(C.push + 0.1, 'token_place', L.token),
  h(S.radio + 0.2, 'radio_burst', L.radio), h(C.intercept - 0.2, 'radio_burst', L.radio), h(C.intercept + 0.1, 'pen', L.pen * 0.7),
  h(S.telegram + 0.2, 'teletype', L.type), h(C.recovered - 0.1, 'teletype', L.type), h(C.recovered + 0.98, 'stamp_slam', L.stamp),
  h(S.panic + 0.1, 'phone_pickup', L.small), ...[0, 1, 2].map((i) => h(S.panic + 0.4 + i * 0.6, 'page_flip', L.paper * 0.6)),
  h(C.pushedHard, 'hit_soft', L.punch * 0.8), h(C.chance, 'whoosh2_short', L.whoosh * 0.7),
  h(C.pulledOut, 'paper_pull', L.paper), h(C.dried - 0.1, 'cloth_fwump_2', L.paper * 0.8),
  h(C.photographed + 0.1, 'shutter_click', L.flash), h(C.photographed + 0.15, 'flashbulb', L.flash),
  h(C.soaked, 'splash_small', L.water * 0.7), h(C.slippedBack - 0.1, 'paper_pull', L.paper),
  h(C.photosReached - 0.05, 'folder_slap', L.folder),
  h(C.trap + 0.02, 'stamp_slam', L.stamp), h(C.eyelash0 - 0.5, 'whoosh2_short', L.whoosh * 0.5), h(C.eyelash0 + 0.1, 'pop', L.pop * 0.5),
  h(C.may11, 'heartbeat', L.heart), sting(C.goneW, L.sting),
  h(C.someone, 'heartbeat', L.heart * 0.8),
  h(C.seriously, 'clunk', L.metal * 0.6),
  h(C.generalsLetter - 0.1, 'page_flip', L.paper), h(C.lovesick - 0.1, 'page_flip', L.paper), h(C.bankDebt - 0.1, 'page_flip', L.paper),
  h(C.toBeFake + 0.53, 'stamp_slam', L.stamp),
  h(S.chain + 0.1, 'whoosh2_long', L.whoosh), h(C.hitlerTop - 0.4, 'rise_whoosh', L.whoosh * 0.7),
  h(C.concluded + 0.2, 'fist_slam', L.metal), h(C.sardinia2 - 0.05, 'pin_1', L.token), h(C.greece2 - 0.05, 'pin_2', L.token),
  h(C.panzer - 0.3, 'tank_rumble', L.tank), h(C.france, 'tank_rumble', L.tank * 0.8),
  ...[0, 1, 2, 3].map((i, k) => h(C.doubled - 0.2 + i * 0.12, `token_${(k % 3) + 1}`, L.token)),
  h(C.churchill2 - 0.6, 'paper_pull', L.paper), h(C.churchill2 + 0.2, 'match_strike', L.small),
  h(C.swallowed - 0.05, 'teletype', L.type), typing(C.rod - 0.05, true), typing(C.sinker - 0.15, true),
  h(C.bait2 - 0.1, 'fish_gulp', L.pop),
  h(C.question, 'heartbeat', L.heart), h(C.last, 'tick_fast', L.tick), h(C.began - 0.2, 'pin_3', L.token),
  // ================================================================ PARTE 5
  h(C.launched - 0.1, 'boom_far', L.boom), h(C.launched + 0.3, 'boom_near', L.boom), h(C.launched + 0.9, 'boom_far', L.boom * 0.8), h(C.launched + 1.5, 'boom_far', L.boom * 0.7),
  ...[0, 1, 2].map((i) => h(S.battle + 0.4 + i * 1.3, 'boom_far', L.boom * 0.6)),
  ...steps(S.battle + 0.1, S.wrong - 0.2, 0.42, 'gravel', L.step * 0.8),
  h(C.wrongPlaces - 0.05, 'pop', L.pop),
  ...tokens([0, 1, 2, 3, 4].map((i) => S.fallen + 0.3 + i * 0.25)), h(C.fallenW - 0.05, 'hit', L.punch),
  ...steps(S.worry + 0.1, S.rommel - 0.3, 0.45, 'wood'),
  h(S.rommel + 0.2, 'wave_wash', L.water * 0.6), h(C.neverComing + 0.2, 'wave_wash', L.water * 0.5),
  h(S.kursk + 0.2, 'tank_rumble', L.tank), h(C.calling, 'stamp_slam', L.stamp * 0.8),
  typing(S.book + 0.3), typing(S.book + 1.5, true), h(C.manWho - 0.1, 'book_thump', L.metal),
  h(C.bestseller - 0.2, 'book_thump', L.metal * 0.7), h(C.movie - 0.1, 'kachunk', L.metal * 0.7), h(C.movie, 'projector', L.small),
  h(C.neverRevealed + 0.4, 'scribble', L.pen), h(C.neverRevealed + 1.23, 'stamp_slam', L.stamp * 0.8),
  h(C.hidden, 'calendar_flip', L.paper), h(C.hidden + 1.2, 'calendar_flip', L.paper * 0.8),
  h(C.uncovered - 0.35, 'folder_open', L.folder),
  h(C.newLine, 'chisel', L.metal), h(C.newLine + 1.5, 'chisel', L.metal * 0.8), h(C.inscription, 'chisel', L.metal * 0.5),
  h(C.helped - 0.2, 'whoosh_deep', L.whoosh * 0.6),
  typing(C.invent - 0.3), typing(C.invent + 1.0, true), typing(C.jamesBond2 - 0.1, true),
  typing(C.convincing, true), h(C.singleShot + 0.2, 'hit_soft', L.punch),
  h(C.play, 'cloth_fwump_1', L.paper * 0.6), h(C.history0 + 0.6, 'cloth_fwump_2', L.paper),
  h(C.subscribe + 0.02, 'stamp_slam', L.stamp),
  ...[0, 2, 4, 6, 8, 10, 12].map((i, k) => h(C.historyFull + 0.1 + i * 0.12, `pin_${(k % 3) + 1}`, L.token * 0.6)),
];

/** Nessun ambiente (scelta del cliente): i suoni di scena sono solo effetti puntuali. */
export const BEDS: {src: string; a: number; b: number; level: number; fade: number}[] = [];

const END = DURATION_IN_FRAMES / FPS;

export const Soundtrack: React.FC = () => (
  <>
    <Audio src={staticFile(VOICE)} />
    <Audio src={staticFile(MUSIC)} volume={(f) => MUSIC_LEVEL * (1 - (1 - DUCK_TO) * (DUCK[Math.min(DUCK.length - 1, f)] ?? 0))} />
    {HITS.filter((x) => x.at < END - 0.05).map((x, i) => (
      <Sequence key={i} from={Math.max(0, Math.round(x.at * FPS))} layout="none">
        <Audio src={staticFile(x.src)} volume={x.vol} />
      </Sequence>
    ))}
  </>
);
