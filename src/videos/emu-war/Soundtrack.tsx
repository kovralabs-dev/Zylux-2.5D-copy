import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {C, PUNCHES, S} from './cues';
import {DURATION_IN_FRAMES, FPS, WORDS} from './timeline';
import {TRANSITIONS} from './transitions';

/* =====================================================================
 * AUDIO del Short "The Emu War"
 *  - voce (Gemini TTS, Algenib) usata così com'è
 *  - musica originale sintetizzata, marcetta comica in Sol maggiore (tools/music/emu_war.py, -20 LUFS),
 *    ~10 dB sotto la voce, con ducking (attacco 150 ms, rilascio 800 ms) e silenzi netti prima dei colpi
 *  - effetti nuovi dell'outback (tools/gen_sfx_outback.py → public/assets/sfx/ew_*) + registrati (rec/) + i primi (gen_sfx)
 *  - NIENTE suoni tipo esplosione/boato: la mitragliatrice è secca e passata in alto, i colpi sono impatti corti
 *  - niente ambienti (BEDS vuoto): solo effetti puntuali agganciati alle parole
 * ===================================================================== */

export const VOICE = 'videos/emu-war/voice.wav';
export const MUSIC = 'videos/emu-war/music.wav';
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
  whoosh: 0.34, whip: 0.36, punch: 0.36, hit: 0.5, step: 0.22, gun: 0.13, wood: 0.3, metal: 0.28, cloth: 0.35, grunt: 0.36, small: 0.3, trans: 0.3, truck: 0.2,
};
const step = (i: number) => X(`ew_step_dirt_${(i % 6) + 1}`);

/** Effetto della transizione d'ingresso di ogni inquadratura (transitions.ts). */
const trans = (at: number, type: string, d: number): Hit[] => {
  const s = at - d / 2;
  switch (type) {
    case 'whip':
      return [{at: s - 0.04, src: R(at % 2 < 1 ? 'wh_fast' : 'wh_swish'), vol: L.whip}];
    case 'emu':
      return [{at: s - 0.1, src: X('ew_gallop'), vol: L.trans * 0.8}, {at: s + 0.05, src: R('wh_fast'), vol: L.whip * 0.8}, {at: s + 0.2, src: X('ew_feathers'), vol: L.trans * 0.8}];
    case 'dust':
      return [{at: s - 0.15, src: X('ew_dust'), vol: L.trans}];
    case 'wheat':
      return [{at: s - 0.1, src: X('ew_wheat'), vol: L.trans}];
    case 'bino':
      return [{at: s - 0.05, src: X('ew_lens'), vol: L.small}, {at: s, src: R('wh_air'), vol: L.whoosh * 0.5}];
    case 'iris':
      return [{at: s - 0.02, src: R('tr_shutter2'), vol: L.whoosh * 0.7}, {at: s + d / 2, src: R('tr_shutter1'), vol: L.whoosh * 0.6}];
    case 'flash':
      return [{at: s - 0.04, src: X('record_scratch'), vol: L.small}];
    case 'dissolve':
      return [{at: s - 0.05, src: R('wh_air'), vol: L.whoosh * 0.5}];
    default:
      return [];
  }
};

// passi dell'artigliere che arriva al suo posto nel LOOP (la scena d'apertura gira con t - TOTAL)
const LOOP_STEPS = (() => {
  const f = 0.9;
  const stopAt = -0.25;
  const out: number[] = [];
  for (let k = 0; k < 20; k++) {
    const at = stopAt - k / (2 * f);
    if (at < S.loop - END) break;
    out.push(END + at);
  }
  return out;
})();
// la processione verso la diga: passi tranquilli
const PROCESSION = Array.from({length: 10}, (_, i) => S.thousand + 0.1 + i * 0.21);
// i colpi della mitragliatrice che rimbalzano sull'emù-carro armato
const TANK_HITS = Array.from({length: 10}, (_, i) => S.tanks + 0.33 + i * 0.17);
const CRATES = [0, 1, 2, 3, 4].map((i) => C.ten + i * ((C.bullets - C.ten) / 4));

const HITS_RAW: Hit[] = [
  ...TRANSITIONS.flatMap((tr) => trans(tr.at, tr.type, tr.d)),
  ...PUNCHES.map((at, i) => ({at: at - 0.02, src: R(`k_soft_${(i % 5) + 1}`), vol: L.punch})),
  // 1 · aggancio: cassa "1932", leva d'armamento, il grano che fruscia
  {at: C.in1932 - 0.02, src: R('k_wood_2'), vol: L.wood * 0.6},
  {at: C.australia + 0.05, src: R('k_cloth_1'), vol: L.cloth * 0.6},
  {at: C.war - 0.16, src: X('ew_gun_cock'), vol: L.metal},
  {at: C.against, src: X('ew_wheat'), vol: L.trans * 0.45},
  // 2 · l'emù spunta davanti alla canna
  {at: C.birds, src: X('ew_wheat'), vol: L.trans * 0.6},
  {at: C.birds + 0.3, src: X('ew_grunt_2'), vol: L.grunt},
  // 3 · la mandria passa, il cappello vola
  {at: S.lost - 0.05, src: X('ew_gallop'), vol: L.trans},
  {at: C.lost - 0.02, src: R('k_punch_2'), vol: L.hit},
  {at: C.lost + 0.02, src: X('ew_hat'), vol: L.small},
  {at: C.lost + 0.34, src: X('hat_pop'), vol: L.small},
  {at: C.lost + 0.45, src: X('ew_grunt_1'), vol: L.grunt * 0.8},
  // 4 · la mandria in 3D e il contatore
  {at: S.herd + 0.15, src: X('ew_wheat'), vol: L.trans * 0.4},
  {at: C.twenty - 0.05, src: X('ew_counter'), vol: L.small},
  {at: C.emus + 0.1, src: X('ew_grunt_3'), vol: L.grunt * 0.6},
  // 5 · la fattoria: filo spezzato, beccate sulla cassetta delle lettere
  {at: S.farm + 0.2, src: R('k_cloth_3'), vol: L.cloth * 0.6},
  {at: C.farms + 0.05, src: X('ew_wire_snap'), vol: L.metal},
  ...[0.06, 0.3, 0.54].map((d, i) => ({at: C.western + d, src: X(i === 0 ? 'ew_mailbox' : `ew_peck_${i + 1}`), vol: L.small})),
  // 6 · arriva il camion, frena; Meredith salta giù
  {at: S.army - 0.25, src: X('ew_truck_rattle'), vol: L.truck},
  {at: C.army + 0.05, src: X('ew_skid'), vol: L.truck},
  {at: C.major + 0.24, src: step(1), vol: L.step * 1.3},
  {at: C.major + 0.26, src: R('k_cloth_4'), vol: L.cloth * 0.6},
  // 7 · soldati, mitragliatrici, casse
  {at: C.soldiers + 0.07, src: step(2), vol: L.step * 1.3},
  {at: C.soldiers + 0.27, src: step(3), vol: L.step * 1.3},
  {at: C.soldiers + 0.45, src: R('k_cloth_5'), vol: L.cloth * 0.7},
  {at: C.two2 + 0.12, src: X('ew_tripod'), vol: L.metal},
  {at: C.guns, src: X('ew_tripod'), vol: L.metal},
  ...CRATES.map((at, i) => ({at, src: X(`ew_crate_${(i % 4) + 1}`), vol: L.wood})),
  {at: C.bullets + 0.04, src: X('ew_casings'), vol: L.small},
  // 8–9 · il binocolo e l'emù davanti alle lenti
  {at: S.bino + 0.05, src: R('k_cloth_2'), vol: L.cloth * 0.6},
  {at: S.bino + 0.3, src: X('ew_lens'), vol: L.small * 0.8},
  {at: C.embarrassing + 0.02, src: X('ew_grunt_2'), vol: L.grunt},
  // 10 · la mandria si divide
  {at: C.split, src: X('ew_gallop'), vol: L.trans * 0.9},
  {at: C.split + 0.05, src: X('ew_grunt_1'), vol: L.grunt * 0.6},
  // 11 · fuori tiro
  {at: C.sprinted + 0.12, src: X('ew_lewis_burst'), vol: L.gun},
  {at: C.sprinted + 0.4, src: X('ew_casings'), vol: L.small * 0.8},
  // 12–13 · imboscata alla diga, la processione
  {at: C.ambush - 0.05, src: X('ew_wheat'), vol: L.trans * 0.5},
  {at: C.ambush + 0.5, src: R('k_cloth_6'), vol: L.cloth * 0.5},
  ...PROCESSION.map((at, i) => ({at, src: step(i), vol: L.step * 0.6})),
  // 14 · la mitragliatrice si inceppa
  {at: C.gun - 0.04, src: X('ew_gun_click'), vol: L.metal},
  {at: C.jammed, src: X('ew_spring'), vol: L.small * 1.2},
  {at: C.jammed - 0.01, src: R('k_punch_3'), vol: L.hit * 0.8},
  {at: C.jammed + 0.15, src: X('ew_grunt_3'), vol: L.grunt},
  {at: C.jammed + 0.42, src: X('ew_gallop'), vol: L.trans * 0.7},
  // 15 · la mitragliatrice sul camion, partenza
  {at: C.mounted + 0.1, src: X('ew_tripod'), vol: L.metal},
  {at: C.mounted + 0.78, src: R('k_metalclick_1'), vol: L.metal * 0.8},
  {at: C.truck - 0.25, src: X('ew_truck_start'), vol: L.truck},
  {at: C.truck + 0.05, src: X('ew_skid'), vol: L.truck * 0.8},
  // 16 · l'inseguimento
  {at: S.outran - 0.05, src: X('ew_truck_rattle'), vol: L.truck},
  {at: S.outran + 0.1, src: X('ew_gallop'), vol: L.trans * 0.8},
  {at: C.outran + 0.25, src: X('ew_grunt_1'), vol: L.grunt},
  {at: C.outran + 0.85, src: R('wh_fast'), vol: L.whip * 0.6},
  {at: Math.PI * 10 + 0.02, src: X('ew_lewis_short'), vol: L.gun * 0.8},
  // 17 · "cartoon": l'occhiolino
  {at: C.cartoon - 0.02, src: R('k_cloth_1'), vol: L.cloth * 0.4},
  // 18 · gli osservatori scrivono
  {at: C.reported - 0.1, src: X('pencil_draw'), vol: L.small},
  // 19 · il capo branco
  {at: C.pack, src: X('ew_feathers'), vol: L.trans * 0.6},
  {at: C.leader + 0.05, src: X('ew_grunt_3'), vol: L.grunt * 0.7},
  // 20 · la lavagna
  {at: C.guerrilla - 0.05, src: X('chalk'), vol: L.small},
  // 21 · tre gruppetti, uno per parola
  ...[C.small - 0.15, C.fast - 0.2, C.units - 0.15].flatMap((at, i) => [
    {at: at + 0.1, src: R(i % 2 ? 'wh_swish' : 'wh_fast'), vol: L.whip * 0.7},
    {at, src: X('ew_gallop'), vol: L.trans * 0.5},
  ]),
  // 22 · il sergente fa la giravolta
  {at: C.stand - 0.1, src: R('k_cloth_3'), vol: L.cloth * 0.7},
  {at: C.fight - 0.02, src: R('wh_swirl'), vol: L.whoosh},
  {at: C.fight + 0.7, src: X('stars_dizzy'), vol: L.small},
  // 23 · il rapporto a macchina
  {at: S.meredith + 0.12, src: R('typewriter_3'), vol: L.small},
  {at: S.meredith + 0.5, src: R('typewriter_5'), vol: L.small},
  {at: S.meredith + 0.95, src: R('typewriter_7'), vol: L.small},
  // 24 · i colpi rimbalzano sull'emù-carro armato
  {at: S.tanks + 0.2, src: X('ew_lewis_burst'), vol: L.gun * 0.6},
  ...TANK_HITS.map((at, i) => ({at, src: X(`ew_ping_${(i % 4) + 1}`), vol: L.small * 0.8})),
  {at: C.tanks - 0.02, src: R('k_punch_4'), vol: L.hit},
  // 25 · la vittoria
  {at: S.win + 0.2, src: X('ew_flag'), vol: L.small * 0.6},
  {at: C.win, src: X('ew_grunt_1'), vol: L.grunt},
  // 26 · scappa con la mitragliatrice
  {at: C.ran - 0.05, src: X('ew_tripod'), vol: L.metal * 0.8},
  {at: C.ran, src: X('ew_gallop'), vol: L.trans * 0.7},
  {at: C.ran + 0.1, src: X('ew_grunt_2'), vol: L.grunt * 0.8},
  // 27 · loop: l'artigliere torna al suo posto (stessi passi dell'apertura, spostati a fine video)
  ...LOOP_STEPS.map((at, i) => ({at, src: step(i + 2), vol: L.step})),
];

/** Guadagno comune degli effetti (come in "The Eyelash Trap"). */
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
