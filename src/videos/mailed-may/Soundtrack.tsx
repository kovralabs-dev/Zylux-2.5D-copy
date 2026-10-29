import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {EV, S} from './cues';
import {DURATION_IN_FRAMES, FPS, WORDS} from './timeline';
import {EDIT} from './transitions';

/* =====================================================================
 * AUDIO del Short "Mailed May"
 *  - voce (Gemini TTS, Algenib) dell'utente, usata così com'è
 *  - musica originale sintetizzata: shuffle da treno in La maggiore, 128 BPM (tools/music/mailed_may.py, -20 LUFS),
 *    ~10 dB sotto la voce, con ducking (attacco 150 ms, rilascio 800 ms) e silenzi netti prima dei colpi
 *  - effetti REGISTRATI nuovi (bundle Sonniss GDC → rec/): treno a vapore e fischio, pulcini, monete, bussata, bacio,
 *    molla comica, "pop" giocattolo, macchina da scrivere, pagine, penna d'oca, cassa di cartone; più quelli dei Short
 *    precedenti (timbro di gomma, carta, whoosh)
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
const card = (i: number) => R(`k_card_place_${(i % 4) + 1}`);
const pop = (i: number) => R(`toy_pop_${(i % 4) + 1}`);

/** Effetto della transizione d'ingresso di ogni inquadratura (transitions.ts). */
const trans = (at: number, type: string, d: number): Hit[] => {
  const s = at - d / 2;
  switch (type) {
    case 'whip':
      return [{at: s - 0.04, src: R(at % 2 < 1 ? 'wh_fast' : 'wh_swish'), vol: L.whip}];
    case 'whipUp':
      return [{at: s - 0.04, src: R('wh_stick'), vol: L.whip}];
    case 'postcard':
      return [{at: s - 0.05, src: R('wh_air'), vol: L.whoosh * 0.5}, {at: at - 0.08, src: R('pap_flip'), vol: L.paper}];
    case 'envelope':
      return [{at: s - 0.05, src: R('pap_slide'), vol: L.paper * 0.8}, {at: at - 0.04, src: X('folder_slap'), vol: L.small * 0.6}];
    case 'stamp':
      return [{at: s - 0.06, src: R('wh_fast'), vol: L.whip * 0.45}, {at: at - 0.04, src: X('nb_stamp'), vol: L.hit * 0.9}];
    case 'train':
      return [{at: s - 0.1, src: R('wh_cine'), vol: L.whoosh * 0.5}];
    case 'tag':
      return [{at: s - 0.04, src: R('wh_swish'), vol: L.whoosh * 0.5}, {at: at - 0.05, src: R('pap_light'), vol: L.paper * 0.6}];
    case 'dissolve':
      return [{at: s - 0.05, src: R('wh_air'), vol: L.whoosh * 0.45}];
    default:
      return [];
  }
};

const HITS_RAW: Hit[] = [
  ...EDIT.filter((e) => e.type !== 'cut').map((e) => trans(S[e.key], e.type, e.d)).flat(),
  // 1 · ufficio postale: il braccio dell'impiegato scende, TIMBRO sul cartellino di May (vale anche per il loop)
  {at: EV.slam - 0.16, src: R('wh_fast'), vol: L.whip * 0.4},
  {at: EV.slam, src: X('nb_stamp'), vol: L.hit},
  {at: EV.slam + 0.12, src: R('pap_light'), vol: L.paper * 0.5},
  // 2 · papà: le monete del biglietto e il borsellino che si chiude
  {at: EV.jingle, src: R('coins_jingle'), vol: L.small},
  {at: EV.purse, src: X('lock_click'), vol: L.small * 0.8},
  // 3 · la cartolina: timbro postale "1914"
  {at: EV.postmark, src: X('nb_stamp'), vol: L.hit * 0.85},
  // 4 · il viaggio: bacio della nonna, il cartello "73 MI" che spunta e oscilla
  {at: EV.kiss, src: R('kiss'), vol: L.small * 1.2},
  {at: EV.sign, src: R('k_wood_2'), vol: L.wood * 0.8},
  {at: EV.sign + 0.05, src: X('ew_spring'), vol: L.small * 0.6},
  // 5 · il regolamento: pagine; il dito batte sul limite
  ...EV.pages.map((at) => ({at, src: R('book_page'), vol: L.paper})),
  ...EV.taps.map((at, i) => ({at, src: card(i), vol: L.small * 0.8})),
  // 6 · la bilancia: passo, molla dell'ago, l'ago si ferma
  {at: EV.step, src: R('k_step_wood_2'), vol: L.small},
  {at: EV.needle, src: R('goofy_spring_1'), vol: L.small * 0.75},
  {at: EV.settle, src: X('tick'), vol: L.small * 0.7},
  // 7 · "nothing about sending people": si guardano, sorriso furbo
  {at: EV.look, src: R('k_cloth_2'), vol: L.cloth * 0.7},
  {at: EV.grin, src: pop(0), vol: L.small * 0.7},
  // 8 · i francobolli: leccata + francobollo sul cappotto (5 volte), le monete dei 53 centesimi
  ...EV.licks.map((at) => ({at, src: R('kiss'), vol: L.small * 0.55})),
  ...EV.slaps.map((at, i) => ({at, src: card(i + 1), vol: L.paper * 1.1})),
  {at: EV.coins, src: R('coins_drop'), vol: L.small * 0.9},
  // 9 · "it gets better": sopracciglio dell'impiegato
  {at: EV.brow, src: pop(1), vol: L.small * 0.7},
  // 10 · il modulo: la penna d'oca scrive e si ferma
  {at: EV.quill, src: R('quill_write'), vol: L.small},
  // 11 · "a baby chick": i pulcini
  {at: EV.chick - 0.22, src: R('chicks'), vol: L.small * 1.1},
  {at: EV.chick + 1.0, src: R('chicks_b'), vol: L.small * 0.7},
  // 12 · il treno: fischio, poi la corsa (solo nelle inquadrature del treno, con dissolvenza)
  {at: EV.whistle, src: R('steam_whistle'), vol: L.train * 1.1},
  {at: S.train - 0.05, src: R('steam_ride'), vol: L.train, dur: S.cousin - S.train + 0.5},
  {at: EV.sack, src: R('box_slide'), vol: L.small * 0.7},
  // 13 · il cugino smista le lettere e fa l'occhiolino
  ...EV.sorts.map((at, i) => ({at, src: R(`k_cardslide_${(i % 8) + 1}`), vol: L.paper * 0.7})),
  {at: EV.wink, src: pop(2), vol: L.small * 0.6},
  // 14 · la porta della nonna: passi, May bussa, la porta si apre, abbraccio e bacio
  ...[0, 1, 2].map((i) => ({at: S.door + 0.12 + i * 0.32, src: R(`k_step_wood_${(i % 5) + 1}`), vol: L.small * 0.6})),
  {at: EV.knock, src: R('knock'), vol: L.wood * 0.9},
  {at: EV.door, src: R('door_open'), vol: L.wood * 0.8},
  {at: EV.hug, src: R('k_cloth_3'), vol: L.cloth},
  {at: EV.hug + 0.45, src: R('kiss'), vol: L.small},
  // 15 · gli altri bambini spediti: la cassa, le teste che spuntano
  {at: EV.crate, src: R('box_impact'), vol: L.wood * 0.8},
  ...EV.pops.map((at, i) => ({at, src: pop(i + 1), vol: L.small * 0.8})),
  // 16 · il divieto: la macchina da scrivere, tre timbri
  ...[0, 1, 2].map((i) => ({at: EV.typing + i * 0.16, src: R(`typewriter_${i + 2}`), vol: L.small * 0.8})),
  ...EV.bans.map((at, i) => ({at, src: X('nb_stamp'), vol: L.hit * (i === 2 ? 1.1 : 0.9)})),
  // 17 · SPECIAL DELIVERY: timbro gigante, coriandoli
  {at: EV.special - 0.14, src: R('wh_fast'), vol: L.whip * 0.5},
  {at: EV.special, src: X('nb_stamp'), vol: L.hit * 1.15},
  {at: EV.special + 0.12, src: X('nb_popper'), vol: L.small * 0.6},
  // 18 · loop: l'impiegato ricarica il timbro (il colpo arriva al primo fotogramma del giro dopo)
  {at: END - 0.4, src: R('wh_swish'), vol: L.whoosh * 0.35},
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
