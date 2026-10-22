import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {clamp} from '../../lib/kit';
import {C, PUNCHES, S} from './cues';
import {DURATION_IN_FRAMES, FPS, WORDS} from './timeline';

/* =====================================================================
 * AUDIO del Short "The Pig on Trial"
 *  - voce (Gemini TTS, Algenib) usata così com'è
 *  - musica originale (tools/music/pig_trial.py, -20 LUFS) circa 20 dB sotto la voce, con ducking
 *    (attacco 150 ms, rilascio 800 ms)
 *  - SFX v2 + medievali (tools/gen_sfx_v2.py) normalizzati in loudness, livelli per categoria qui sotto, agganciati ai cue
 *  - ambienti per luogo (aula con torce, città, folla, chiesa, sciame di insetti)
 * ===================================================================== */

export const VOICE = 'videos/pig-trial/voice.wav';
export const MUSIC = 'videos/pig-trial/music.wav';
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
  punch: 0.38, whoosh: 0.4, whip: 0.42, crane: 0.34, gavel: 0.6, tap: 0.5, seal: 0.55, bars: 0.5, scroll: 0.45, pig: 0.42, squeal: 0.38, rat: 0.3, scurry: 0.4,
  cat: 0.42, broom: 0.4, door: 0.6, cloth: 0.45, hat: 0.42, pin: 0.4, quill: 0.38, drum: 0.42, sizzle: 0.45, crowd: 0.4, chain: 0.45, hit: 0.3, sub: 0.36, step: 0.32,
};

const PIN_TIMES = [C.animals, C.stood, C.trial2, C.all, C.all + 0.25, C.europe, C.europe + 0.25, C.centuries - 0.15, C.centuries + 0.05, C.centuries + 0.25, C.centuries + 0.45];
const LAWYER_STEPS = Array.from({length: 4}, (_, k) => S.walkIn + (k + 1) / (2 * 0.95)).filter((x) => x < S.name);

export const HITS: Hit[] = [
  ...PUNCHES.map((at) => ({at: at - 0.02, src: X('punch2'), vol: L.punch})),
  // 1 · aula, pergamena "ANNO DOMINI 1386"
  {at: C.year - 0.15, src: X('scroll_unroll'), vol: L.scroll * 0.8},
  // 2 · trotto e arresto
  {at: S.arrest - 0.24, src: X('whip2'), vol: L.whip},
  {at: S.arrest + 0.25, src: X('pig_oink_1'), vol: L.pig},
  {at: C.arrested - 0.06, src: X('chain'), vol: L.chain},
  {at: C.arrested + 0.06, src: X('pig_squeal'), vol: L.squeal},
  // 3–4 · volo 3D nell'aula, martelletto
  {at: S.trial - 0.24, src: X('whip2'), vol: L.whip},
  {at: S.trial - 0.02, src: X('whoosh2_mid'), vol: L.whoosh},
  {at: C.lost, src: X('gavel_slam'), vol: L.gavel},
  {at: C.lost, src: X('subdrop'), vol: L.sub},
  // 5 · sigillo → Falaise
  {at: S.falaise - 0.32, src: X('seal_stamp'), vol: L.seal},
  {at: S.falaise - 0.1, src: X('whoosh2_long'), vol: L.whoosh * 0.8},
  {at: C.france - 0.05, src: X('cloth_fwump_2'), vol: L.cloth * 0.7},
  // 6 · ombre: il maiale attacca
  {at: C.attacked - 0.14, src: X('whoosh2_short'), vol: L.whoosh},
  {at: C.attacked - 0.08, src: X('pig_oink_2'), vol: L.pig},
  {at: C.attacked, src: X('hit'), vol: L.hit},
  // 7–8 · cella, giudice
  {at: C.cell - 0.5, src: X('bars_shut'), vol: L.bars},
  {at: C.cell + 0.12, src: X('pig_oink_1'), vol: L.pig * 0.8},
  {at: S.judge - 0.2, src: X('whip2'), vol: L.whip},
  {at: C.judge, src: X('gavel_tap'), vol: L.tap},
  // 9 · pergamena della sentenza
  {at: S.sentence - 0.4, src: X('scroll_unroll'), vol: L.scroll},
  {at: C.publicW - 0.05, src: X('scroll_unroll'), vol: L.scroll * 0.8},
  {at: C.sentence + 0.05, src: X('crowd_ooh'), vol: L.crowd},
  // 10 · "the weird part": la lanterna si spegne, occhio di bue
  {at: C.weird - 0.45, src: X('reverse'), vol: 0.3},
  {at: C.weird, src: X('subdrop'), vol: L.sub},
  // 11–12 · piazza, rullo di tamburo, vestiti
  {at: S.square - 0.2, src: X('whoosh2_long'), vol: L.whoosh * 0.8},
  {at: C.dressed + 0.12 - 1.6, src: X('drum_roll'), vol: L.drum},
  {at: C.dressed + 0.07, src: X('cloth_fwump_1'), vol: L.cloth},
  {at: C.human, src: X('cloth_fwump_2'), vol: L.cloth},
  {at: C.clothes + 0.08, src: X('hat_pop'), vol: L.hat},
  {at: C.clothes + 0.42, src: X('pig_oink_2'), vol: L.pig * 0.8},
  // 13 · gru sulla folla
  {at: S.crowd - 0.02, src: X('crane_up'), vol: L.crane},
  {at: C.crowd, src: X('crowd_ooh'), vol: L.crowd * 1.1},
  // 14–15 · Max ride, mappa d'Europa
  {at: S.joke - 0.26, src: X('whip2'), vol: L.whip},
  {at: S.europe - 0.38, src: X('scroll_unroll'), vol: L.scroll},
  ...PIN_TIMES.map((at, i) => ({at: at - 0.02, src: X(`pin_${(i % 3) + 1}`), vol: L.pin})),
  // 16–20 · avvocati, Chassenée, ratti
  {at: S.lawyers - 0.24, src: X('whip2'), vol: L.whip},
  ...LAWYER_STEPS.map((at, i) => ({at, src: X(`step_wood_${(i % 6) + 1}`), vol: L.step})),
  {at: C.bartholomew - 0.1, src: X('quill_scratch'), vol: L.quill},
  {at: S.rats - 0.22, src: X('whip2'), vol: L.whip},
  {at: S.rats + 0.05, src: X('rats_scurry'), vol: L.scurry},
  {at: C.rats - 0.12, src: X('rat_squeak_1'), vol: L.rat},
  {at: C.rats + 0.18, src: X('rat_squeak_2'), vol: L.rat},
  {at: C.ratsEnd + 0.15, src: X('rat_squeak_3'), vol: L.rat},
  {at: C.argument - 0.08, src: X('whoosh2_short'), vol: L.whoosh * 0.7},
  // 21 · i clienti nei buchi del muro
  ...[0, 1, 2].map((i) => ({at: S.clients + 0.12 + i * 0.15, src: X(`rat_squeak_${i + 1}`), vol: L.rat * 0.8})),
  {at: C.court + 0.05, src: X('rat_squeak_2'), vol: L.rat * 0.7},
  // 22 · strada dei gatti (3D)
  {at: S.cats, src: X('whoosh2_long'), vol: L.whoosh * 0.8},
  {at: C.cats - 0.02, src: X('cat_hiss'), vol: L.cat},
  {at: C.cats, src: X('hit'), vol: L.hit},
  {at: C.cats + 0.55, src: X('cat_meow'), vol: L.cat * 0.8},
  // 23–25 · insetti, scomunica, scopa e portone
  {at: S.insects - 0.28, src: X('whoosh2_mid'), vol: L.whoosh},
  {at: C.hit, src: X('hit'), vol: L.hit},
  {at: C.excommunication - 0.1, src: X('scroll_unroll'), vol: L.scroll},
  {at: C.excommunication, src: X('subdrop'), vol: L.sub},
  {at: C.kicking - 0.1, src: X('broom_sweep_1'), vol: L.broom},
  {at: C.kicking + 0.4, src: X('broom_sweep_2'), vol: L.broom},
  {at: C.church2 - 0.25, src: X('door_slam'), vol: L.door},
  // 26 · il portone si apre sull'aula, orbita
  {at: S.turns - 0.4, src: X('whoosh2_mid'), vol: L.whoosh},
  {at: S.turns - 0.05, src: X('orbit'), vol: 0.32},
  // 27 · "grilled… by a judge"
  {at: C.grilled, src: X('sizzle'), vol: L.sizzle},
  {at: C.grilled + 0.1, src: X('pig_squeal'), vol: L.squeal * 0.8},
  {at: C.by - 0.2, src: X('whoosh2_short'), vol: L.whoosh},
  {at: C.judge2, src: X('gavel_slam'), vol: L.gavel * 0.85},
  // 28 · loop
  {at: S.loop - 0.25, src: X('whoosh2_short'), vol: L.whoosh * 0.7},
];

const END = DURATION_IN_FRAMES / FPS;
/** Ambienti in loop tra a e b. */
export const BEDS = [
  {src: X('court_loop'), a: 0, b: S.arrest, level: 0.5, fade: 0.05},
  {src: X('town_loop'), a: S.arrest, b: S.trial, level: 0.5, fade: 0.1},
  {src: X('court_loop'), a: S.trial, b: S.falaise, level: 0.5, fade: 0.1},
  {src: X('town_loop'), a: S.falaise - 0.3, b: S.attack, level: 0.55, fade: 0.3},
  {src: X('court_loop'), a: S.attack, b: S.sentence, level: 0.5, fade: 0.15},
  {src: X('town_loop'), a: S.sentence - 0.2, b: S.weird, level: 0.5, fade: 0.2},
  {src: X('crowd_murmur_loop'), a: S.sentence, b: S.weird, level: 0.3, fade: 0.2},
  {src: X('court_loop'), a: S.weird, b: S.square, level: 0.45, fade: 0.1},
  {src: X('town_loop'), a: S.square - 0.2, b: S.joke, level: 0.45, fade: 0.2},
  {src: X('crowd_murmur_loop'), a: S.square, b: S.crowd, level: 0.28, fade: 0.3},
  {src: X('crowd_murmur_loop'), a: S.crowd, b: S.joke, level: 0.55, fade: 0.2},
  {src: X('court_loop'), a: S.joke, b: S.clients, level: 0.45, fade: 0.15},
  {src: X('town_loop'), a: S.clients, b: S.excomm, level: 0.5, fade: 0.2},
  {src: X('bug_buzz_loop'), a: S.insects, b: C.church2, level: 0.32, fade: 0.25},
  {src: X('church_loop'), a: S.excomm - 0.2, b: S.turns - 0.3, level: 0.6, fade: 0.3},
  {src: X('court_loop'), a: S.turns - 0.4, b: END, level: 0.5, fade: 0.3},
];

const Bed: React.FC<{src: string; a: number; b: number; level: number; fade?: number}> = ({src, a, b, level, fade = 0.3}) => {
  const from = Math.max(0, Math.round(a * FPS));
  return (
    <Sequence from={from} durationInFrames={Math.max(1, Math.round(b * FPS) - from)} layout="none">
      <Audio src={staticFile(src)} loop volume={(f) => {
        const sec = (f + from) / FPS;
        return level * Math.min(a <= 0 ? 1 : clamp((sec - a) / fade), b >= END ? 1 : clamp((b - sec) / fade));
      }} />
    </Sequence>
  );
};

export const Soundtrack: React.FC = () => (
  <>
    <Audio src={staticFile(VOICE)} />
    <Audio src={staticFile(MUSIC)} volume={(f) => MUSIC_LEVEL * (1 - (1 - DUCK_TO) * (DUCK[Math.min(DUCK.length - 1, f)] ?? 0))} />
    {BEDS.map((b, i) => (
      <Bed key={`bed${i}`} {...b} />
    ))}
    {HITS.filter((h) => h.at < END - 0.05).map((h, i) => (
      <Sequence key={i} from={Math.max(0, Math.round(h.at * FPS))} layout="none">
        <Audio src={staticFile(h.src)} volume={h.vol} />
      </Sequence>
    ))}
  </>
);
