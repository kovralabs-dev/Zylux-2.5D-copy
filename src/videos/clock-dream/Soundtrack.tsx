import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {C, PUNCHES, S} from './cues';
import {clamp} from '../../lib/kit';
import {DURATION_IN_FRAMES, FPS, WORDS} from './timeline';

/* =====================================================================
 * AUDIO del Short "Clock Dream"
 *  - voce (Gemini TTS, Algenib) ≈ -20.5 LUFS
 *  - musica originale (tools/music/clock_dream.py, -20 LUFS) circa 20 dB sotto la voce, con ducking
 *    (attacco 150 ms, rilascio 800 ms)
 *  - SFX normalizzati in loudness, livelli per categoria qui sotto, tutti agganciati ai cue
 * ===================================================================== */

export const VOICE = 'videos/clock-dream/voice.wav';
export const MUSIC = 'videos/clock-dream/music.wav';
const D = (n: string) => `assets/sfx/${n}.wav`;
const G = (n: string) => `assets/sfx/${n}.wav`;

export const MUSIC_LEVEL = 0.18; // ≈ -15 dB: senza voce la musica sta a ~-35 LUFS
export const DUCK_TO = 0.55; // con la voce scende di altri ~5 dB → ~-40 LUFS (20 dB sotto la voce)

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

/** Tracce in loop (ambiente) tra a e b. */
export const BEDS = [
  {src: G('room_tone'), a: 0, b: DURATION_IN_FRAMES / FPS, level: 0.22, fade: 0.02},
  {src: D('pen'), a: S.paper, b: S.lab21, level: 0.45, fade: 0.3},
];

// livelli per categoria (i file sono normalizzati in loudness)
const L = {
  whoosh: 0.32, swish: 0.4, whooshDeep: 0.36, hitSoft: 0.36, hit: 0.3, flash: 0.3, sub: 0.4, reverse: 0.32,
  click: 0.5, fizz: 0.55, pop: 0.45, scribble: 0.5, tally: 0.55, shimmer: 0.5, warble: 0.42, chain: 0.34, scan: 0.5,
  dart: 0.5, beep: 0.5, slide: 0.5, kachunk: 0.4, flutter: 0.5, radio: 0.5, correct: 0.42, tick: 0.45,
};

export const HITS: Hit[] = [
  // punch sulle parole chiave
  ...PUNCHES.map((at) => ({at: at - 0.02, src: G('hit_soft'), vol: L.hitSoft})),

  // A · intro: zoom indietro e risucchio nel sogno
  {at: 0.18, src: G('swish'), vol: L.swish},
  {at: C.wake - 0.1, src: G('whoosh'), vol: L.whoosh * 0.8},
  {at: C.inside, src: D('warble'), vol: L.warble * 0.8},
  // B · look away / look back
  {at: S.habit - 0.25, src: G('swish'), vol: L.swish},
  {at: C.away, src: D('dart'), vol: L.dart},
  {at: C.back, src: D('dart'), vol: L.dart},
  {at: C.every + 0.5, src: G('tick'), vol: L.tick},
  {at: C.every + 1.5, src: G('tick'), vol: L.tick},
  {at: C.every + 2.5, src: G('tick'), vol: L.tick},
  // C · post-it
  {at: S.postit - 0.22, src: G('swish'), vol: L.swish},
  {at: C.ask, src: D('pop'), vol: L.pop},
  {at: C.amI - 0.05, src: D('scribble'), vol: L.scribble},
  ...Array.from({length: 10}, (_, i) => ({at: C.ten + (i * (C.tenEnd - C.ten)) / 10, src: D('tally'), vol: L.tally * (0.7 + 0.3 * (i % 2))})),
  // D · la lampadina si spegne
  {at: C.partEnd - 0.06, src: D('fizz'), vol: L.fizz},
  {at: S.black - 0.02, src: D('click'), vol: L.click},
  // E · sogno: la lampadina si riaccende viola
  {at: C.tonight - 0.02, src: D('click'), vol: L.click},
  {at: C.tonight, src: D('shimmer'), vol: L.shimmer},
  {at: C.doIt, src: D('dart'), vol: L.dart * 0.8},
  {at: C.doIt + 0.45, src: D('dart'), vol: L.dart * 0.8},
  // F · i numeri cambiano
  {at: S.clock - 0.25, src: G('whoosh'), vol: L.whoosh},
  {at: C.numbers + 0.1, src: D('warble'), vol: L.warble},
  {at: C.shift, src: G('glitch'), vol: 0.22},
  // G · "it hits you"
  {at: C.hits - 0.4, src: G('reverse'), vol: L.reverse},
  {at: C.hits, src: G('hit'), vol: L.hit},
  {at: C.hits, src: G('subdrop'), vol: L.sub},
  {at: C.youre, src: D('shimmer'), vol: L.shimmer * 0.9},
  // H · obiezione, poi match cut
  {at: S.objection - 0.15, src: G('swish'), vol: L.swish},
  {at: S.lab - 0.35, src: G('whoosh_deep'), vol: L.whooshDeep},
  // I · laboratorio 1975
  {at: C.dreamer - 0.05, src: D('pop'), vol: L.pop * 0.7},
  {at: C.alan, src: D('pop'), vol: L.pop * 0.6},
  {at: C.message, src: D('flutter'), vol: L.flutter},
  {at: C.hisDreamEnd - 0.1, src: D('beep'), vol: L.beep},
  // J · raggi X
  {at: S.xray - 0.45, src: G('reverse'), vol: L.reverse},
  {at: S.xray, src: G('flash'), vol: L.flash},
  {at: C.paralyzed, src: D('chain'), vol: L.chain},
  {at: C.paralyzed + 0.09, src: D('chain'), vol: L.chain * 0.6},
  {at: C.atonia - 0.25, src: G('clunk'), vol: 0.3},
  {at: C.butEyes, src: D('shimmer'), vol: L.shimmer * 0.8},
  {at: C.move, src: D('dart'), vol: L.dart},
  {at: C.move + 0.25, src: D('dart'), vol: L.dart},
  // K · scanner e sinistra-destra
  {at: S.rem - 0.5, src: D('scan'), vol: L.scan},
  {at: C.l1, src: D('dart'), vol: L.dart * 1.2},
  {at: C.r1, src: D('dart'), vol: L.dart * 1.2},
  {at: C.l2, src: D('dart'), vol: L.dart * 1.2},
  {at: C.r2, src: D('dart'), vol: L.dart * 1.2},
  {at: S.paper - 0.4, src: G('whoosh_deep'), vol: L.whooshDeep},
  // L · carta del poligrafo
  {at: C.caught, src: D('scribble'), vol: L.scribble},
  // M · N · laboratorio 2021
  {at: S.lab21 - 0.25, src: G('swish'), vol: L.swish},
  {at: C.asked, src: D('radio'), vol: L.radio},
  {at: C.math, src: D('scribble'), vol: L.scribble},
  {at: C.answered, src: D('dart'), vol: L.dart * 0.8},
  {at: C.answered + 0.22, src: D('dart'), vol: L.dart * 0.8},
  {at: C.theirEyes + 0.1, src: D('correct'), vol: L.correct},
  // O · marcatempo
  {at: S.timeclock - 0.3, src: G('whoosh'), vol: L.whoosh},
  {at: C.night, src: D('slide'), vol: L.slide},
  {at: C.clocksOut, src: D('kachunk'), vol: L.kachunk},
  // P · Q · sogno finale e loop
  {at: S.dreamEyes - 0.25, src: D('shimmer'), vol: L.shimmer * 0.8},
  {at: S.loop - 0.22, src: G('swish'), vol: L.swish * 0.8},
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
