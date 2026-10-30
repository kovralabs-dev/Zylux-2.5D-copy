import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {EV, S, STAMP_T, TYPE_T} from './cues';
import {DURATION_IN_FRAMES, FPS, WORDS} from './timeline';
import {EDIT} from './transitions';

/* =====================================================================
 * AUDIO del Short "Mailed May"
 *  - voce (Gemini TTS, Algenib) dell'utente, usata così com'è
 *  - musica originale sintetizzata (approvata dall'utente): shuffle da treno in La maggiore, 128 BPM (tools/music/mailed_may.py),
 *    ~10 dB sotto la voce, con ducking (attacco 150 ms, rilascio 800 ms) e silenzi netti prima dei colpi
 *  - versione 3: effetti risincronizzati sulle nuove animazioni (un effetto per gesto, agganciato a cues.ts). Registrati
 *    (Sonniss GDC → rec/): treno e fischio, pulcini, monete, bussata, porta, bacio, molla, fischietto a coulisse, xilofono,
 *    "pop", macchina da scrivere, pagine, penne; più quelli dei Short precedenti (timbro di gomma, carta, scintillio)
 *  - NIENTE suoni tipo esplosione/boato; niente ambienti (BEDS vuoto): il treno si sente solo nelle sue inquadrature
 * ===================================================================== */

export const VOICE = 'videos/mailed-may/voice.wav';
export const MUSIC = 'videos/mailed-may/music.wav';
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

/** dur (s): effetto accorciato con dissolvenza finale (il treno solo nelle sue inquadrature). */
type Hit = {at: number; src: string; vol: number; dur?: number};
const END = DURATION_IN_FRAMES / FPS;

// livelli per categoria (i file sono normalizzati in loudness)
const L = {
  whoosh: 0.34, whip: 0.36, hit: 0.36, paper: 0.26, wood: 0.28, cloth: 0.26, small: 0.26, trans: 0.24, train: 0.22, voice: 0.24,
};

/** Effetto della transizione d'ingresso di ogni inquadratura (transitions.ts). */
const trans = (at: number, type: string, d: number): Hit[] => {
  const s = at - d / 2;
  switch (type) {
    case 'whip':
      return [{at: s - 0.04, src: R(at % 2 < 1 ? 'wh_fast' : 'wh_swish'), vol: L.whip}];
    case 'whipUp':
      return [{at: s - 0.04, src: R('wh_stick'), vol: L.whip}];
    case 'snow':
      // folata di neve: soffio d'aria morbido e lungo
      return [{at: s - 0.05, src: R('wh_air'), vol: L.whoosh * 0.8}, {at: s + 0.1, src: R('wh_glow'), vol: L.whoosh * 0.35, dur: 0.9}];
    case 'lamp':
      // buio, poi il fiammifero accende la lampada
      return [{at: at - 0.12, src: X('match_strike'), vol: L.small * 0.9}];
    case 'stamp':
      return [{at: s - 0.06, src: R('wh_fast'), vol: L.whip * 0.45}, {at: at - 0.04, src: X('nb_stamp'), vol: L.hit * 0.9}];
    case 'train':
      return [{at: s - 0.1, src: R('wh_cine'), vol: L.whoosh * 0.55}];
    case 'spin':
      return [{at: s, src: X('mh_spin'), vol: L.paper * 0.9}];
    case 'zoom':
      return [{at: s - 0.05, src: R('wh_glow'), vol: L.whoosh * 0.5, dur: 1.0}];
    case 'dissolve':
      return [{at: s - 0.05, src: R('wh_air'), vol: L.whoosh * 0.45}];
    default:
      return [];
  }
};

/** Effetti di scena, uno per ogni gesto (tutti agganciati agli eventi di cues.ts, come le animazioni). */
const SCENE: Hit[] = [
  // 1 · apertura: il timbro colpisce il cartellino, la bilancia "molleggia", May saltella, il timbro torna sul bancone
  {at: EV.slam - 0.01, src: X('nb_stamp'), vol: L.hit * 1.05},
  {at: EV.slam + 0.03, src: R('goofy_spring_2'), vol: L.small * 0.45, dur: 0.6},
  {at: EV.slam + 0.58, src: R('k_wood_1'), vol: L.wood * 0.7},
  {at: EV.wave - 0.04, src: R('toy_pop_1'), vol: L.small * 0.7},
  {at: EV.wave + 0.29, src: R('k_wood_2'), vol: L.wood * 0.6},
  // 2 · biglietteria: il cartellino del prezzo gira, papà salta (fischietto a coulisse), stringe il borsellino, l'idea
  {at: EV.priceFlip - 0.03, src: R('pap_flip'), vol: L.paper * 0.7, dur: 0.5},
  {at: EV.gasp - 0.02, src: R('slide_whistle_1'), vol: L.small * 0.55, dur: 0.7},
  {at: EV.clutch, src: R('coins_jingle'), vol: L.small * 0.6, dur: 0.6},
  {at: EV.idea - 0.02, src: X('idea_pop_2'), vol: L.small * 0.8},
  // 4 · la foto dei nonni, i cuori
  {at: EV.photoUp - 0.05, src: R('pap_light'), vol: L.paper * 0.45, dur: 0.5},
  {at: EV.hug + 0.05, src: X('idea_pop_1'), vol: L.small * 0.45},
  // 5 · la mappa: la linea rossa si disegna, il timbro "73 MILES"
  {at: EV.routeA, src: X('pencil_draw'), vol: L.paper * 0.6, dur: 1.0},
  {at: EV.miles73 - 0.02, src: X('nb_stamp'), vol: L.hit * 0.75},
  // 6 · le pagine del regolamento
  ...EV.pageTurns.map((at, i): Hit => ({at: at - 0.05, src: R(`k_bookflip_${(i % 3) + 1}`), vol: L.paper * 0.7})),
  // 7 · la matita rossa cerchia FIFTY POUNDS
  {at: EV.underline - 0.25, src: X('scribble'), vol: L.paper * 0.75, dur: 0.75},
  // 8 · la pesata: saltello sulla pedana, la lancetta schizza (glissando), si ferma, esultano
  {at: EV.stepOn - 0.01, src: R('k_wood_2'), vol: L.wood * 0.8},
  {at: EV.stepOn + 0.01, src: R('xylo_gliss'), vol: L.small * 0.55},
  {at: EV.stepOn + 0.05, src: R('goofy_spring_1'), vol: L.small * 0.35, dur: 0.9},
  {at: EV.balance - 0.02, src: X('correct'), vol: L.small * 0.6},
  {at: EV.balance + 0.06, src: R('toy_pop_3'), vol: L.small * 0.6},
  // 9 · la lente scende sull'elenco, il "?"
  ...EV.listItems.map((at): Hit => ({at: at - 0.02, src: X('tick'), vol: L.small * 0.7})),
  {at: EV.blank + 0.1, src: R('toy_pop_2'), vol: L.small * 0.6},
  // 10 · si guardano, poi lo scintillio verso di noi
  {at: EV.turnEach - 0.02, src: R('wh_slide1'), vol: L.whoosh * 0.25, dur: 0.4},
  {at: EV.turnCam + 0.15, src: X('mh_glint'), vol: L.small * 0.55, dur: 0.8},
  // 11 · i francobolli schioccano sul cappotto
  ...STAMP_T.map((at, i): Hit => ({at: at - 0.01, src: R(`k_card_place_${(i % 4) + 1}`), vol: L.small * 0.85})),
  ...EV.slaps.map((at, i): Hit => ({at: at - 0.2, src: R(i % 2 ? 'wh_swish' : 'wh_fast'), vol: L.whoosh * 0.2, dur: 0.25})),
  // 12 · mani sui fianchi, scintillio
  {at: EV.proud + 0.05, src: R('toy_pop_4'), vol: L.small * 0.6},
  {at: EV.proud + 0.15, src: X('mh_glint'), vol: L.small * 0.5, dur: 0.8},
  // 13 · il sopracciglio e gli occhiali che luccicano
  {at: EV.brow + 0.1, src: X('mh_glint'), vol: L.small * 0.5, dur: 0.7},
  // 14–15 · il pennino nel calamaio, la scrittura, la pausa, "baby chick"
  {at: EV.penStart - 0.15, src: X('nb_ink'), vol: L.small * 0.6, dur: 0.6},
  {at: EV.penStart + 0.3, src: R('pen_write'), vol: L.paper * 0.7, dur: 1.2},
  {at: EV.formFill, src: R('quill_write'), vol: L.paper * 0.7, dur: EV.penStop - 0.3 - EV.formFill},
  {at: EV.writeChick, src: R('quill_write'), vol: L.paper * 0.7, dur: 0.5},
  // 16 · i pulcini, il "pio" in testa
  {at: S.chicks + 0.02, src: R('chicks'), vol: L.small * 0.55, dur: EV.peep - S.chicks - 0.05},
  {at: EV.peep - 0.04, src: R('chicks_b'), vol: L.small * 0.85, dur: 0.7},
  // 17–18 · il treno: fischio, corsa sul ponte, il vagone che rolla
  {at: EV.whistle, src: R('steam_whistle'), vol: L.train * 0.9, dur: 1.4},
  {at: S.train - 0.15, src: R('steam_ride'), vol: L.train, dur: S.mailcar - S.train + 0.1},
  {at: S.mailcar, src: R('steam_ride'), vol: L.train * 0.45, dur: S.cousin - S.mailcar},
  // 19 · le lettere nelle caselle, il cugino sparisce, l'occhio, l'occhiolino
  ...EV.sorts.map((at, i): Hit => ({at: at - 0.02, src: R(`k_cardslide_${(i % 5) + 1}`), vol: L.small * 0.7})),
  ...EV.sorts.map((at, i): Hit => ({at: at + 0.3, src: R(`k_card_place_${((i + 2) % 4) + 1}`), vol: L.small * 0.45})),
  {at: EV.duck - 0.1, src: R('wh_slide1'), vol: L.whoosh * 0.3, dur: 0.5},
  {at: EV.eyeIn, src: R('toy_pop_1'), vol: L.small * 0.45},
  {at: EV.wink + 0.02, src: X('mh_glint'), vol: L.small * 0.55, dur: 0.7},
  // 20 · bussa tre volte, la porta si apre, May esulta
  {at: EV.knock - 0.02, src: R('knock'), vol: L.wood * 0.8, dur: 0.85},
  {at: EV.doorOpen - 0.05, src: R('door_open'), vol: L.wood * 0.7},
  {at: EV.hug2, src: R('toy_pop_2'), vol: L.small * 0.6},
  // 21 · i giornali arrivano girando e si posano
  ...EV.papers.map((at): Hit => ({at: at + 0.33, src: R('pap_flip'), vol: L.paper * 0.75, dur: 0.5})),
  ...EV.papers.slice(1).map((at): Hit => ({at: at - 0.02, src: X('mh_spin'), vol: L.paper * 0.6, dur: 0.5})),
  // 22 · il giornale si abbassa, il monocolo salta, gli sbuffi di rabbia
  {at: EV.lower - 0.08, src: R('pap_rustle'), vol: L.paper * 0.7, dur: 0.5},
  {at: EV.monocle - 0.01, src: X('hat_pop'), vol: L.small * 0.8},
  {at: EV.monocle + 0.05, src: R('slide_whistle_2'), vol: L.small * 0.4, dur: 0.6},
  {at: EV.monocle + 0.4, src: X('sizzle'), vol: L.small * 0.35, dur: 0.9},
  // 23 · la macchina da scrivere: una battuta per lettera, il campanello di fine riga, il timbro OFFICIAL
  ...TYPE_T.map((at, i): Hit => ({at: at - 0.01, src: R(`typewriter_${(i % 9) + 1}`), vol: L.small * 0.75})),
  {at: EV.ding - 0.05, src: X('type_return'), vol: L.small * 0.8},
  {at: EV.official - 0.02, src: X('nb_stamp'), vol: L.hit * 0.95},
  // 24 · il bacio della nonna, la scena diventa un francobollo, l'annullo postale
  {at: EV.kiss - 0.02, src: R('kiss'), vol: L.small * 0.9},
  {at: EV.kiss + 0.05, src: X('idea_pop_1'), vol: L.small * 0.4},
  {at: EV.pullOut - 0.05, src: R('wh_air'), vol: L.whoosh * 0.5},
  {at: EV.stampFrame - 0.05, src: R('pap_light'), vol: L.paper * 0.6, dur: 0.6},
  {at: EV.cancel - 0.02, src: X('nb_stamp'), vol: L.hit * 1.0},
  {at: EV.cancel + 0.1, src: X('mh_glint'), vol: L.small * 0.4, dur: 0.8},
];

const HITS_RAW: Hit[] = [
  ...EDIT.filter((e) => e.type !== 'cut').map((e) => trans(S[e.key], e.type, e.d)).flat(),
  ...SCENE,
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
    {HITS.filter((h) => h.at < END - 0.05 && h.at >= 0).map((h, i) => {
      const dur = h.dur ? Math.round(h.dur * FPS) : undefined;
      const fade = h.dur ? Math.max(1, Math.round(Math.min(0.3, h.dur / 3) * FPS)) : 1;
      return (
        <Sequence key={i} from={Math.max(0, Math.round(h.at * FPS))} durationInFrames={dur} layout="none">
          <Audio src={staticFile(h.src)} volume={(f) => (dur ? h.vol * Math.min(1, Math.max(0, (dur - f) / fade)) : h.vol)} />
        </Sequence>
      );
    })}
  </>
);
