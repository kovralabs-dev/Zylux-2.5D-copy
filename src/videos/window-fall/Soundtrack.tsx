import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {clamp} from '../../lib/kit';
import {C, PUNCHES, S} from './cues';
import {DURATION_IN_FRAMES, FPS, WORDS} from './timeline';

/* =====================================================================
 * AUDIO del Short "Window Fall"
 *  - voce (Gemini TTS, Algenib) usata così com'è
 *  - musica originale (tools/music/window_fall.py, -20 LUFS) circa 20 dB sotto la voce, con ducking
 *    (attacco 150 ms, rilascio 800 ms)
 *  - SFX (tools/gen_sfx_v2.py, sezioni MEDIOEVO e PRAGA 1618) normalizzati in loudness, agganciati ai cue
 *  - ambienti: vento sul muro del castello, sala della cancelleria, battaglia lontana, chiesa, città
 * ===================================================================== */

export const VOICE = 'videos/window-fall/voice.wav';
export const MUSIC = 'videos/window-fall/music.wav';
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
  punch: 0.36, whoosh: 0.4, whip: 0.42, crane: 0.34, shutter: 0.5, scuffle: 0.42, fall: 0.45, land: 0.55, squelch: 0.5, crowd: 0.4, choir: 0.4, domino: 0.45,
  cannon: 0.5, book: 0.5, creak: 0.4, rise: 0.42, stars: 0.4, pop: 0.38, step: 0.3, quill: 0.38, scroll: 0.42, cloth: 0.4, pin: 0.38, hit: 0.3, sub: 0.36, reverse: 0.3,
};

const NOBLE_STEPS = [0, 1, 2].map((k) => S.nobles + 0.05 + k / (2 * 1.6));
const SEC_STEPS = Array.from({length: 4}, (_, k) => S.ending + (k + 1) / (2 * 1.2)).filter((x) => x < S.emperor);
const DOMINO_TIMES = Array.from({length: 13}, (_, i) => C.kick + i * 0.1 + 0.2);
const BATTLE_TIMES = [0, 0.25, 0.5, 0.75, 1.0, 1.25, 1.5].map((d) => S.map + 0.12 + d);

export const HITS: Hit[] = [
  ...PUNCHES.map((at) => ({at: at - 0.02, src: X('punch2'), vol: L.punch})),
  // 2 · la caduta (3D)
  {at: S.fall - 0.08, src: X('whoosh2_short'), vol: L.whoosh * 0.7},
  {at: C.thrown - 0.25, src: X('scuffle'), vol: L.scuffle},
  {at: C.thrown - 0.06, src: X('shutter_bang'), vol: L.shutter},
  {at: C.thrown, src: X('fall_wind'), vol: L.fall},
  // 3 · atterraggio e capogiro
  {at: S.survived - 0.32, src: X('whoosh2_mid'), vol: L.whoosh},
  {at: C.and1, src: X('land_soft'), vol: L.land},
  ...[C.all, C.three2, C.survived].map((at) => ({at: at - 0.06, src: X('pop'), vol: L.pop})),
  {at: C.all + 0.1, src: X('stars_dizzy'), vol: L.stars},
  {at: C.three2 + 0.1, src: X('stars_dizzy'), vol: L.stars * 0.8},
  // 4 · gru sul castello di Praga
  {at: S.castle - 0.28, src: X('whip2'), vol: L.whip},
  {at: S.castle, src: X('crane_up'), vol: L.crane},
  // 5–6 · i nobili irrompono, il segretario
  {at: S.nobles - 0.45, src: X('whoosh2_mid'), vol: L.whoosh},
  {at: C.angry - 0.05, src: X('angry_crowd'), vol: L.crowd},
  ...NOBLE_STEPS.map((at, i) => ({at, src: X(`step_wood_${(i % 6) + 1}`), vol: L.step})),
  {at: C.grabbed - 0.05, src: X('scuffle'), vol: L.scuffle},
  {at: C.secretary - 0.14, src: X('pop'), vol: L.pop},
  // 7 · fuori dalla finestra, righello dei 70 piedi
  {at: S.threw - 0.22, src: X('whip2'), vol: L.whip},
  {at: C.threw - 0.12, src: X('scuffle'), vol: L.scuffle * 0.8},
  ...[0, 1, 2].map((i) => ({at: C.threw + i * 0.12, src: X('whoosh2_short'), vol: L.whoosh * 0.7})),
  {at: C.threw + 0.45, src: X('whoosh2_long'), vol: L.whoosh},
  {at: C.seventy - 0.3, src: X('crane_up'), vol: L.crane},
  // 8 · riavvolgimento e fermo immagine
  {at: S.ridiculous - 0.05, src: X('reverse'), vol: L.reverse},
  {at: S.ridiculous + 0.38, src: X('hit'), vol: L.hit},
  // 9 · angeli
  {at: S.angels - 0.24, src: X('whoosh2_mid'), vol: L.whoosh * 0.7},
  {at: C.angels - 0.3, src: X('choir_aah'), vol: L.choir},
  ...[0, 1, 2].map((i) => ({at: C.angels + i * 0.08, src: X('whoosh2_short'), vol: L.whoosh * 0.5})),
  // 10 · letame
  {at: S.manure - 0.24, src: X('whip2'), vol: L.whip},
  {at: C.landed - 0.05, src: X('land_soft'), vol: L.land * 0.8},
  {at: C.landed + 0.1, src: X('squelch'), vol: L.squelch},
  {at: C.manure, src: X('squelch'), vol: L.squelch},
  // 12 · domino della guerra (3D)
  {at: S.domino - 0.45, src: X('whoosh2_mid'), vol: L.whoosh},
  {at: S.domino - 0.02, src: X('hit'), vol: L.hit},
  ...DOMINO_TIMES.map((at, i) => ({at, src: X(`domino_${(i % 3) + 1}`), vol: L.domino})),
  {at: C.war, src: X('cannon_far'), vol: L.cannon},
  {at: C.war, src: X('subdrop'), vol: L.sub},
  // 13 · mappa
  ...BATTLE_TIMES.map((at, i) => ({at, src: X(`pin_${(i % 3) + 1}`), vol: L.pin})),
  // 14–16 · dizionario
  {at: S.word - 0.24, src: X('whip2'), vol: L.whip},
  {at: C.word - 0.15, src: X('book_thump'), vol: L.book},
  {at: C.defen - 0.05, src: X('quill_scratch'), vol: L.quill},
  {at: C.literally - 0.05, src: X('quill_scratch'), vol: L.quill * 0.8},
  {at: C.window2 - 0.3, src: X('whoosh2_short'), vol: L.whoosh * 0.6},
  // 17 · 1419 e 1618
  {at: C.more - 0.05, src: X('whoosh2_short'), vol: L.whoosh * 0.7},
  {at: C.more + 0.6, src: X('hit_soft'), vol: L.hit},
  {at: C.once - 0.05, src: X('whoosh2_short'), vol: L.whoosh * 0.7},
  {at: C.once + 0.6, src: X('hit_soft'), vol: L.hit},
  // 18–21 · Fabricius, l'imperatore, lo stemma
  {at: S.fabricius - 0.24, src: X('whip2'), vol: L.whip},
  ...SEC_STEPS.map((at, i) => ({at, src: X(`step_gravel_${(i % 6) + 1}`), vol: L.step})),
  {at: C.brand - 0.1, src: X('pop'), vol: L.pop},
  {at: C.title - 0.1, src: X('scroll_unroll'), vol: L.scroll},
  {at: C.von - 0.05, src: X('cloth_fwump_1'), vol: L.cloth},
  {at: C.of2 - 0.05, src: X('cloth_fwump_2'), vol: L.cloth},
  // 22–23 · la scala sociale
  {at: S.ladder - 0.22, src: X('whoosh2_short'), vol: L.whoosh * 0.6},
  {at: C.climb, src: X('ladder_creak'), vol: L.creak},
  {at: C.ladder, src: X('ladder_creak'), vol: L.creak * 0.8},
  {at: C.it - 1.0, src: X('rise_whoosh'), vol: L.rise},
  {at: C.it, src: X('pop'), vol: L.pop},
  // 24 · loop
  {at: S.loop - 0.25, src: X('whoosh2_short'), vol: L.whoosh * 0.6},
];

const END = DURATION_IN_FRAMES / FPS;
/** Ambienti in loop tra a e b. */
export const BEDS = [
  {src: X('wind_high_loop'), a: 0, b: S.nobles - 0.3, level: 0.5, fade: 0.3},
  {src: X('hall_loop'), a: S.nobles - 0.45, b: S.threw, level: 0.55, fade: 0.2},
  {src: X('wind_high_loop'), a: S.threw - 0.1, b: S.angels, level: 0.5, fade: 0.2},
  {src: X('church_loop'), a: S.angels - 0.2, b: S.manure, level: 0.55, fade: 0.2},
  {src: X('bug_buzz_loop'), a: C.manure - 0.1, b: S.legend, level: 0.3, fade: 0.2},
  {src: X('hall_loop'), a: S.legend - 0.1, b: S.domino, level: 0.45, fade: 0.2},
  {src: X('battle_far_loop'), a: S.domino - 0.2, b: S.word, level: 0.55, fade: 0.3},
  {src: X('hall_loop'), a: S.word - 0.2, b: S.prague2, level: 0.5, fade: 0.2},
  {src: X('wind_high_loop'), a: S.prague2 - 0.2, b: S.fabricius, level: 0.45, fade: 0.2},
  {src: X('hall_loop'), a: S.fabricius - 0.2, b: S.ending, level: 0.45, fade: 0.2},
  {src: X('town_loop'), a: S.ending - 0.1, b: S.emperor, level: 0.5, fade: 0.2},
  {src: X('church_loop'), a: S.emperor - 0.2, b: S.ladder, level: 0.5, fade: 0.2},
  {src: X('wind_high_loop'), a: S.ladder - 0.2, b: END, level: 0.5, fade: 0.3},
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
