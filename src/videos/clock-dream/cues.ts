import {cue, cueEnd} from './timeline';

/* =====================================================================
 * CUE del Short "Clock Dream": ogni animazione, taglio e SFX è agganciato a una parola del parlato.
 * ===================================================================== */

const r1 = cue('right');
const l2 = cue('left', r1);

export const C = {
  twice: cue('twice'),
  wake: cue('wake up'),
  inside: cue('inside'),
  dream1: cue('own dream') + 0.3,
  every: cue('every time'),
  away: cue('look away'),
  back: cue('look back'),
  ask: cue('and ask'),
  amI: cue('am i dreaming'),
  amIEnd: cueEnd('am i dreaming'),
  ten: cue('ten times'),
  tenEnd: cueEnd('ten times a day'),
  now: cue('now'),
  weird: cue('weird'),
  partEnd: cueEnd('weird part'),
  tonight: cue('tonight'),
  habit: cue('habit'),
  doIt: cue('do it in a dream'),
  numbers: cue('and the numbers'),
  shift: cue('shift'),
  thats: cue("that's when"),
  hits: cue('hits'),
  youre: cue("you're dreaming"),
  dreaming2: cue('dreaming', cue("you're dreaming")),
  know: cue('know it'),
  sounds: cue('sounds like'),
  scifi: cue('sci-fi'),
  but1975: cue('but in 1975'),
  y1975: cue('1975'),
  dreamer: cue('a dreamer'),
  alan: cue('alan worsley'),
  worsley: cue('worsley'),
  sent: cue('sent a message'),
  message: cue('message'),
  outOf: cue('out of his dream'),
  hisDreamEnd: cueEnd('out of his dream'),
  see: cue('see in rem'),
  body: cue('body is paralyzed'),
  paralyzed: cue('paralyzed'),
  called: cue("it's called"),
  atonia: cue('atonia'),
  butEyes: cue('but your eyes still'),
  move: cue('move'),
  so: cue('so he moved'),
  l1: cue('left'),
  r1,
  l2,
  r2: cue('right', l2),
  andLab: cue('and the lab'),
  caught: cue('caught it'),
  caughtEnd: cueEnd('caught it'),
  in2021: cue('in 2021'),
  y2021: cue('2021'),
  scientists: cue('scientists'),
  asked: cue('asked dreamers'),
  math: cue('math questions'),
  mathEnd: cueEnd('math questions'),
  answered: cue('answered'),
  theirEyes: cue('their eyes'),
  eyesEnd: cueEnd('with their eyes'),
  turns: cue('turns out'),
  night: cue('at night'),
  bodyClocks: cue('body clocks'),
  clocksOut: cue('clocks out'),
  butStay: cue('but your eyes stay'),
  stay: cue('stay'),
  onClock: cue('on the clock'),
  clockWord: cueEnd('on the clock') - 0.2,
  so2: cue('so', 50),
};

/** Inizio di ogni inquadratura (secondi). */
export const S = {
  intro: 0,
  habit: C.every - 0.14,
  postit: C.ask - 0.08,
  weird: C.now - 0.04,
  black: C.partEnd + 0.16,
  dream: C.tonight - 0.03,
  clock: C.numbers - 0.12,
  aware: C.thats - 0.14,
  objection: C.sounds - 0.12,
  lab: C.but1975 + 0.02,
  xray: C.see - 0.04,
  rem: C.so + 0.42,
  paper: C.andLab - 0.22,
  lab21: C.in2021 - 0.1,
  answer: C.answered - 0.36,
  timeclock: C.turns - 0.12,
  dreamEyes: C.butStay - 0.1,
  loop: C.so2 - 0.15,
};

/** Punch (zoom 3.5% + scossa + colpo sordo) sulle parole chiave. */
export const PUNCHES = [
  C.twice, C.dream1, C.ten, C.weird, C.habit, C.shift, C.dreaming2, C.scifi, C.y1975, C.worsley,
  C.atonia, C.move, C.caught, C.y2021, C.math, C.theirEyes + 0.16, C.clocksOut, C.clockWord,
];

/** Scossoni forti (impatti). */
export const SHAKES = [C.hits, C.paralyzed, C.clocksOut];
