import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {clamp} from '../../lib/kit';
import {C, PUNCHES, S} from './cues';
import {DURATION_IN_FRAMES, FPS, WORDS} from './timeline';

/* =====================================================================
 * AUDIO del Short "Walk in Circles"
 *  - voce (Gemini TTS, Algenib) ≈ -20.4 LUFS
 *  - musica originale (tools/music/walk_circles.py, -20 LUFS) circa 20 dB sotto la voce, con ducking
 *    (attacco 150 ms, rilascio 800 ms)
 *  - SFX v2 (tools/gen_sfx_v2.py) normalizzati in loudness, livelli per categoria qui sotto, agganciati ai cue
 *  - ambienti per mondo (stanza, tapis roulant, giardino, passi in loop)
 * ===================================================================== */

export const VOICE = 'videos/walk-circles/voice.wav';
export const MUSIC = 'videos/walk-circles/music.wav';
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
  punch: 0.42, whoosh: 0.42, whip: 0.45, crane: 0.34, orbit: 0.4, dolly: 0.3, page: 0.5, chair: 0.45, timer: 0.45, drawer: 0.5,
  pop: 0.42, burst: 0.45, stone: 0.55, crack: 0.45, dive: 0.32, neon: 0.42, lever: 0.45, click: 0.4, correct: 0.4, hit: 0.3, sub: 0.38, reverse: 0.3,
};

const SIT_POPS = [C.people + 0.1, C.people + 0.55];
const WALK_POPS = Array.from({length: 16}, (_, i) => C.sixty - 0.05 + i * 0.19);
const TREAD_POPS = [C.blank + 0.05, C.blank + 0.3, C.blank + 0.5, C.wallEnd + 0.1, C.wallEnd + 0.35, C.wallEnd + 0.6];

export const HITS: Hit[] = [
  ...PUNCHES.map((at) => ({at: at - 0.02, src: X('punch2'), vol: L.punch})),
  // 1–2 · scrivania → gru dall'alto
  {at: S.crane - 0.32, src: X('whip2'), vol: L.whip},
  {at: S.crane - 0.1, src: X('crane_up'), vol: L.crane},
  // 3–6 · in piedi, timer, telefono, gomitolo
  {at: C.standUp - 0.02, src: X('chair_scrape'), vol: L.chair},
  {at: S.timer - 0.24, src: X('whip2'), vol: L.whip},
  {at: C.walkFive - 0.05, src: X('timer_wind'), vol: L.timer},
  {at: C.noPhone - 0.1, src: X('phone_drawer'), vol: L.drawer},
  {at: C.dontTry + 0.12, src: X('whoosh2_short'), vol: L.whoosh},
  // 7 · dolly zoom
  {at: S.weird + 0.05, src: X('dolly_zoom'), vol: L.dolly},
  // 8 · studio di Stanford
  {at: S.study - 0.34, src: X('whoosh2_mid'), vol: L.whoosh},
  {at: C.sixty - 0.12, src: X('whip2'), vol: L.whip * 0.8},
  ...SIT_POPS.map((at, i) => ({at, src: X(`idea_pop_${(i % 6) + 1}`), vol: L.pop})),
  ...WALK_POPS.map((at, i) => ({at, src: X(`idea_pop_${((i * 5) % 6) + 1}`), vol: L.pop * 0.8})),
  {at: C.whileWalking + 0.15, src: X('punch2'), vol: L.punch},
  // 9 · tapis roulant + orbita
  {at: S.treadmill - 0.3, src: X('whip2'), vol: L.whip},
  {at: S.treadmill + 0.1, src: X('orbit'), vol: L.orbit},
  ...TREAD_POPS.map((at, i) => ({at, src: X(`idea_pop_${(i % 6) + 1}`), vol: L.pop})),
  // 10–13 · pagina, giardino di Darwin, pietre
  {at: S.darwin - 0.62, src: X('page_flip'), vol: L.page},
  {at: C.kicking + 0.06, src: X('stone_kick'), vol: L.stone},
  {at: S.stoneCam - 0.26, src: X('whoosh2_short'), vol: L.whoosh},
  {at: C.count + 0.06, src: X('stone_kick'), vol: L.stone},
  {at: C.count + 0.4, src: X('whoosh2_short'), vol: L.whoosh},
  // 14 · la pietra crepa lo schermo → dentro il cervello
  {at: S.brain - 0.45, src: X('glass_crack'), vol: L.crack},
  {at: S.brain - 0.25, src: X('head_dive'), vol: L.dive},
  {at: C.divergent - 0.02, src: X('neon_on'), vol: L.neon},
  // 15–16 · torcia, bersaglio, esplosione di idee
  {at: S.beam + 0.05, src: X('click'), vol: L.click},
  {at: C.one, src: X('correct'), vol: L.correct},
  {at: C.throwing - 0.45, src: X('reverse'), vol: L.reverse},
  {at: C.throwing, src: X('idea_burst'), vol: L.burst},
  {at: C.dozens, src: X('hit'), vol: L.hit},
  {at: C.dozens, src: X('subdrop'), vol: L.sub},
  // 17–18 · ruota e leva, seduto
  {at: S.wheel - 0.2, src: X('whoosh2_short'), vol: L.whoosh},
  {at: C.switchOn - 0.12, src: X('lever_on'), vol: L.lever},
  {at: S.sitDown - 0.2, src: X('whoosh2_short'), vol: L.whoosh * 0.7},
  // 19 · finale e loop
  {at: S.forward - 0.45, src: X('whoosh2_long'), vol: L.whoosh},
  {at: C.fastest2 - 0.1, src: X('whoosh2_mid'), vol: L.whoosh},
  {at: C.forward - 0.05, src: X('whip2'), vol: L.whip},
  {at: S.loop - 0.22, src: X('whoosh2_short'), vol: L.whoosh * 0.8},
];

/** Ambienti e passi in loop tra a e b. */
export const BEDS = [
  {src: X('room_loop'), a: 0, b: S.study, level: 0.5, fade: 0.05},
  {src: X('walk_wood_loop'), a: S.crane, b: S.standUp, level: 0.5, fade: 0.1},
  {src: X('timer_tick_loop'), a: C.five + 0.15, b: S.weird, level: 0.4, fade: 0.2},
  {src: X('room_loop'), a: S.study, b: S.treadmill, level: 0.4, fade: 0.2},
  {src: X('treadmill_loop'), a: S.treadmill, b: S.objection, level: 0.55, fade: 0.2},
  {src: X('room_loop'), a: S.objection, b: S.darwin, level: 0.5, fade: 0.1},
  {src: X('garden_loop'), a: S.darwin - 0.3, b: S.brain - 0.4, level: 0.6, fade: 0.4},
  {src: X('walk_gravel_loop'), a: S.darwin, b: C.kicking, level: 0.55, fade: 0.2},
  {src: X('walk_gravel_loop'), a: S.stoneCam + 0.1, b: C.count, level: 0.45, fade: 0.1},
  {src: X('walk_wood_loop'), a: S.forward, b: S.loop, level: 0.45, fade: 0.2},
  {src: X('room_loop'), a: S.forward, b: DURATION_IN_FRAMES / FPS, level: 0.5, fade: 0.1},
];

const Bed: React.FC<{src: string; a: number; b: number; level: number; fade?: number}> = ({src, a, b, level, fade = 0.3}) => {
  const from = Math.max(0, Math.round(a * FPS));
  return (
    <Sequence from={from} durationInFrames={Math.max(1, Math.round(b * FPS) - from)} layout="none">
      <Audio src={staticFile(src)} loop volume={(f) => {
        const sec = (f + from) / FPS;
        return level * Math.min(clamp((sec - a) / fade), clamp((b - sec) / fade));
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
    {HITS.filter((h) => h.at < DURATION_IN_FRAMES / FPS - 0.05).map((h, i) => (
      <Sequence key={i} from={Math.max(0, Math.round(h.at * FPS))} layout="none">
        <Audio src={staticFile(h.src)} volume={h.vol} />
      </Sequence>
    ))}
  </>
);
