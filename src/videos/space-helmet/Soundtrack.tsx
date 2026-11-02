import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {C, EV, S} from './cues';
import {DURATION_IN_FRAMES, FPS, WORDS} from './timeline';
import {EDIT} from './transitions';

/* =====================================================================
 * AUDIO del Short "Space Helmet"
 *  - voce dell'utente, usata così com'è
 *  - musica originale sintetizzata: suspense spaziale in Re minore che si apre in Re maggiore (tools/music/space_helmet.py),
 *    ~10 dB sotto la voce, con ducking (attacco 150 ms, rilascio 800 ms) e silenzi netti (capriola, tramonto, radio)
 *  - un effetto per gesto, agganciato agli eventi di cues.ts: acqua nel casco (sciabordio, gocce, gorgoglio), respiro
 *    nel casco (nuovo, tools/gen_sfx_space.py), guanti e tessuto della tuta, la radio, il corrimano, il cavo, il portello,
 *    la maniglia, la pressione che sale, il casco che si sgancia, l'asciugamano
 *  - NIENTE suoni tipo esplosione/boato (scartati hatch_clang, heavy_door, metal_thud, kachunk: troppa energia sotto
 *    i 90 Hz); niente ambienti (BEDS vuoto)
 * ===================================================================== */

export const VOICE = 'videos/space-helmet/voice.wav';
export const MUSIC = 'videos/space-helmet/music.wav';
const R = (n: string) => `assets/sfx/rec/${n}.wav`;
const X = (n: string) => `assets/sfx/${n}.wav`;

export const MUSIC_LEVEL = 0.72;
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

/** dur (s): effetto accorciato con dissolvenza finale. */
type Hit = {at: number; src: string; vol: number; dur?: number};
const END = DURATION_IN_FRAMES / FPS;

// livelli per categoria (i file sono normalizzati in loudness)
const L = {whoosh: 0.34, whip: 0.36, hit: 0.34, water: 0.3, cloth: 0.28, small: 0.26, radio: 0.22, breath: 0.3, metal: 0.3};

/** Effetto della transizione d'ingresso di ogni inquadratura (transitions.ts). */
const trans = (at: number, type: string, d: number): Hit[] => {
  const s = at - d / 2;
  switch (type) {
    case 'whip':
      return [{at: s - 0.04, src: R(at % 2 < 1 ? 'wh_swish' : 'wh_air'), vol: L.whip}];
    case 'whipUp':
      return [{at: s - 0.04, src: R('wh_stick'), vol: L.whip}];
    case 'dissolve':
      return [{at: s - 0.05, src: R('wh_air'), vol: L.whoosh * 0.4}];
    case 'radio':
      return [{at: s - 0.02, src: X('radio_burst'), vol: L.radio, dur: d + 0.2}];
    case 'roll':
      return [{at: s - 0.06, src: R('wh_swirl'), vol: L.whip * 0.9}];
    case 'glow':
      return [{at: s - 0.1, src: R('wh_glow'), vol: L.whoosh * 0.55, dur: 1.2}];
    case 'iris':
      return [{at: s, src: X('mh_iris'), vol: L.small * 0.8}];
    case 'drop':
      return [{at: s - 0.05, src: R('splash_drop'), vol: L.water * 0.6, dur: 0.8}];
    default:
      return [];
  }
};

/** Effetti di scena, uno per ogni gesto (agganciati agli eventi di cues.ts, come le animazioni). */
const SCENE: Hit[] = [
  // 1 · l'acqua nel casco, il respiro corto
  {at: 0, src: X('sh_gurgle'), vol: L.water * 0.7},
  {at: 0.15, src: X('sh_breath_in'), vol: L.breath * 0.7},
  {at: EV.grow[1] - 0.1, src: R('slosh'), vol: L.water * 0.55, dur: 1.2},
  {at: C.water1 + 0.05, src: R('drip'), vol: L.water * 0.8},
  // 2 · i guanti all'anello del collo: due strattoni, il colpo sulla visiera
  {at: S.cant + 0.02, src: R('k_cloth_5'), vol: L.cloth * 0.8},
  {at: EV.tug1 - 0.03, src: R('k_leather_2'), vol: L.cloth * 0.9},
  {at: EV.tug2 - 0.03, src: R('k_leather_1'), vol: L.cloth * 0.9},
  {at: EV.tap - 0.05, src: R('k_metalclick_1'), vol: L.metal * 0.7},
  {at: EV.tap + 0.1, src: X('sh_breath_out'), vol: L.breath * 0.7},
  // 3 · la gru all'indietro sulla stazione
  {at: EV.craneA, src: R('wh_cine'), vol: L.whoosh * 0.6},
  {at: EV.craneB - 0.4, src: X('shimmer'), vol: L.small * 0.4, dur: 1.4},
  // 4 · Houston: il bip della radio
  {at: EV.beep - 0.05, src: X('beep'), vol: L.radio * 0.6},
  // 5 · il guanto si chiude sul corrimano, tira
  {at: EV.grip - 0.04, src: R('k_leather_2'), vol: L.cloth},
  {at: EV.grip, src: R('k_metalclick_1'), vol: L.metal * 0.5},
  {at: EV.pullRail - 0.05, src: R('k_cloth_6'), vol: L.cloth * 0.7},
  // 6 · lungo il modulo, l'antenna gli sbarra la strada
  {at: S.antenna + 0.2, src: R('k_cloth_4'), vol: L.cloth * 0.6},
  {at: EV.halt - 0.03, src: R('k_leather_1'), vol: L.cloth * 0.8},
  {at: EV.halt + 0.05, src: X('sh_breath_in'), vol: L.breath * 0.7},
  // 7 · la capriola
  {at: EV.flipA - 0.05, src: R('wh_swish'), vol: L.whoosh * 0.6},
  {at: EV.flipA + 0.1, src: R('k_cloth_5'), vol: L.cloth * 0.6},
  // 8 · l'acqua scorre su occhi e naso, trattiene il fiato
  {at: EV.rollA - 0.05, src: R('slosh'), vol: L.water * 0.85, dur: 1.4},
  {at: EV.rollB - 0.1, src: X('sh_gurgle'), vol: L.water * 0.8},
  {at: EV.rollB + 0.25, src: R('uw_bubbles'), vol: L.water * 0.45, dur: 1.2},
  // 9 · scuote la testa: tre sciabordii
  ...EV.shakes.map((at, i): Hit => ({at: at - 0.03, src: i % 2 ? X('sh_gurgle') : R('slosh'), vol: L.water * 0.55, dur: 0.45})),
  // 10 · l'acqua resta: una goccia, le bolle
  {at: EV.cling - 0.05, src: R('drip'), vol: L.water * 0.7},
  {at: EV.cling + 0.3, src: R('uw_bubbles'), vol: L.water * 0.35, dur: 0.9},
  // 11 · il tramonto: il bagliore che cresce e si spegne
  {at: EV.sunTouch - 0.6, src: R('rise2s'), vol: L.small * 0.5, dur: 1.5},
  {at: EV.sunTouch, src: X('mh_glint'), vol: L.small * 0.45, dur: 1.0},
  // 12 · nel buio: il braccio cerca, la vista si annebbia
  {at: EV.reachA, src: R('k_cloth_6'), vol: L.cloth * 0.7},
  {at: EV.reachA + 0.3, src: X('sh_breath_in'), vol: L.breath * 0.75},
  {at: EV.blur - 0.1, src: R('uw_motion'), vol: L.water * 0.4, dur: 1.0},
  // 13 · l'equipaggio chiama
  {at: EV.radio1, src: X('radio'), vol: L.radio * 0.7, dur: 0.6},
  {at: EV.radio2, src: X('beep'), vol: L.radio * 0.4},
  // 14 · la risposta che si spezza nel fruscio
  {at: EV.speak, src: X('sh_breath_out'), vol: L.breath * 0.55},
  {at: EV.breakup - 0.05, src: X('glitch'), vol: L.radio * 0.6},
  {at: EV.breakup + 0.2, src: X('radio_burst'), vol: L.radio * 0.4, dur: 0.6},
  // 15 · lo strattone del cavo sul fianco
  {at: EV.tugT - 0.06, src: X('winch'), vol: L.metal * 0.45, dur: 0.35},
  {at: EV.tugT - 0.02, src: R('k_leather_2'), vol: L.cloth * 1.0},
  {at: EV.tugT + 0.04, src: R('k_cloth_5'), vol: L.cloth * 0.8},
  {at: EV.turnLeft + 0.1, src: X('sh_breath_in'), vol: L.breath * 0.6},
  // 16 · il luccichio corre lungo il cavo fino al portello
  {at: EV.glint - 0.05, src: X('mh_glint'), vol: L.small * 0.6, dur: 1.2},
  {at: S.tether + 0.1, src: R('wh_air'), vol: L.whoosh * 0.35},
  // 17 · si tira lungo il cavo: un guanto dopo l'altro
  ...[0.15, 0.6, 1.05].map((d, i): Hit => ({at: S.follow + d, src: R(i % 2 ? 'k_leather_1' : 'k_leather_2'), vol: L.cloth * 0.7})),
  // 18 · ogni corrimano al tocco: presa, luccichio
  ...EV.railT.map((at, i): Hit => ({at: at - 0.03, src: R(i % 2 ? 'k_leather_1' : 'k_leather_2'), vol: L.cloth * 0.9})),
  ...EV.railT.map((at): Hit => ({at: at + 0.01, src: R('k_metalclick_1'), vol: L.metal * 0.4})),
  // 19 · dentro l'airlock
  {at: EV.enter - 0.1, src: R('k_cloth_4'), vol: L.cloth * 0.6},
  {at: EV.enter + 0.4, src: X('sh_breath_out'), vol: L.breath * 0.6},
  // 20 · il portello si chiude, la maniglia gira
  {at: EV.shut - 0.15, src: R('wh_slide2'), vol: L.whoosh * 0.3, dur: 0.5},
  {at: EV.clunk - 0.04, src: R('hatch_3'), vol: L.metal * 1.0},
  {at: EV.crank - 0.02, src: X('mh_ratchet_1'), vol: L.metal * 0.7},
  {at: EV.crank + 0.35, src: R('k_latch_1'), vol: L.metal * 0.8},
  // 21 · la pressione sale: il sibilo, il ticchettio della lancetta
  {at: EV.needleA - 0.05, src: X('sh_repress'), vol: L.small * 0.8, dur: C.only - EV.needleA - 0.05},
  ...[0, 0.5, 1.0, 1.4, 1.7].map((d): Hit => ({at: EV.needleA + d, src: X('tick'), vol: L.small * 0.5})),
  // 22 · equalizzata: il verde, lo sgancio, il casco si alza, il respiro libero
  {at: EV.green - 0.02, src: X('beep'), vol: L.radio * 0.55},
  {at: EV.green + 0.05, src: X('shimmer'), vol: L.small * 0.4, dur: 1.2},
  {at: EV.unlatch - 0.05, src: R('clasp'), vol: L.metal * 0.8, dur: 0.6},
  {at: EV.liftOff, src: R('uw_bubbles'), vol: L.water * 0.4, dur: 0.8},
  {at: EV.liftOff + 0.3, src: X('sh_gasp'), vol: L.breath * 0.9},
  // 23 · l'asciugamano
  {at: EV.towel - 0.05, src: R('k_cloth_6'), vol: L.cloth * 0.8},
  {at: EV.towel + 0.3, src: R('k_cloth_4'), vol: L.cloth * 0.6},
  {at: EV.smile, src: X('mh_glint'), vol: L.small * 0.35, dur: 0.6},
];

const HITS_RAW: Hit[] = [...EDIT.filter((e) => e.type !== 'cut').map((e) => trans(S[e.key], e.type, e.d)).flat(), ...SCENE];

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
