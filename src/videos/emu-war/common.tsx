import React from 'react';
import {Character, Expr, Who} from '../../lib/Character';
import {Emu, EmuProps} from '../../lib/Emu';
import {BlurFilter, camBlur, withHandheld} from '../../lib/fx';
import {Cam, blinkAt, bob, clamp, mix, ramp} from '../../lib/kit';
import {Shadow} from '../../lib/props';
import {OutbackSky, Push, RedEarth, Tone, WheatField} from '../../lib/setsOutback';
import {Layer2D, World2D} from '../../lib/World2D';

/* Pezzi comuni alle inquadrature di "The Emu War": personaggi con squash & stretch, emù piazzati nel mondo,
 * curve di animazione con peso (caduta con schiacciamento, rimbalzi smorzati, anticipazione) e il campo di grano. */

export const FLOOR = 1330;

/* ---------------------------------------------------------------- CURVE DI ANIMAZIONE */
/** Scatto con leggero oltrepasso (back.out). */
export const spring = (t: number, at: number, d = 0.35, k = 2.2) => ramp(t, at, at + d, `back.out(${k})`);
/** Oscillazione smorzata che parte in at (assestamento dopo un colpo). */
export const wob = (t: number, at: number, amp = 1, freq = 7, decay = 6) => (t < at ? 0 : Math.sin((t - at) * freq * Math.PI * 2) * Math.exp(-(t - at) * decay) * amp);
/** Oggetto che cade da h px e atterra in at: posizione e schiacciamento (sx, sy) con assestamento elastico. */
export const land = (t: number, at: number, h = 700, fall = 0.26) => {
  if (t < at - fall) return {dy: -h - 200, sx: 1, sy: 1, on: false};
  if (t < at) {
    const u = (t - (at - fall)) / fall;
    return {dy: -h * (1 - u * u), sx: 0.92, sy: 1.1, on: true};
  }
  const w = wob(t, at, 1, 3.2, 7);
  return {dy: 0, sx: 1 + 0.2 * w, sy: 1 - 0.2 * w, on: true};
};
/** Salto con anticipazione (si abbassa prima), volo e atterraggio schiacciato. Restituisce dy e schiacciamento. */
export const hop = (t: number, at: number, d = 0.45, h = 120) => {
  const pre = 0.1;
  if (t < at - pre) return {dy: 0, sq: 0};
  if (t < at) return {dy: 0, sq: ramp(t, at - pre, at, 'power2.out') * 0.6};
  if (t < at + d) {
    const u = (t - at) / d;
    return {dy: -4 * h * u * (1 - u), sq: -0.35 * Math.sin(Math.PI * u)};
  }
  return {dy: 0, sq: wob(t, at + d, 0.5, 3, 8)};
};
/** Valore che "scatta" tra posizioni con un po' di oltrepasso (sguardi, teste che si girano). */
export const flick = (t: number, steps: [number, number][], d = 0.16) => {
  let v = steps[0][1];
  for (let i = 1; i < steps.length; i++) {
    const [ti, vi] = steps[i];
    if (t >= ti) v = mix(steps[i - 1][1], vi, ramp(t, ti, ti + d, 'back.out(2.4)'));
  }
  return v;
};
/** Girata di testa dell'emù: restituisce quale disegno usare (profilo/fronte) e lo schiacciamento a metà girata. */
export const headTurn = (t: number, at: number, toFront = true, d = 0.12) => {
  const u = clamp((t - at) / d);
  const mid = Math.sin(Math.PI * u);
  const front = toFront ? u >= 0.5 : u < 0.5;
  return {head: (front ? 'front' : 'side') as 'front' | 'side', turn: mid};
};

/* ---------------------------------------------------------------- PERSONAGGI */
export type WhoProps = {
  who: Who; x: number; y: number; s?: number; expr: Expr; walk?: number; side?: number; look?: number; lookY?: number; tilt?: number; armL?: number; armR?: number;
  blink?: boolean; shadow?: boolean; mouthOpen?: number; back?: boolean; t: number; rot?: number; seed?: number; sq?: number; dy?: number;
};

/** Personaggio nel mondo 2D: piedi in (x, y), scala s, sq = schiacciamento (+ basso e largo, − alto e stretto). */
export const Who2: React.FC<WhoProps> = ({who, x, y, s = 0.95, expr, walk, side, look, lookY, tilt = 0, armL, armR, blink, shadow = true, mouthOpen, back, t, rot = 0, seed = 7, sq = 0, dy = 0}) => (
  <g>
    {shadow && <Shadow x={x} y={y + 6} w={150 * s * (1 + Math.min(0, dy) / -900)} o={0.45} />}
    <g transform={`translate(${x} ${y + dy}) scale(${s * (1 + sq * 0.14)} ${s * (1 - sq * 0.14)}) rotate(${rot} 0 -320)`}>
      <Character
        who={who} expr={expr} walk={walk} side={side} look={look} lookY={lookY} tilt={tilt + (walk === undefined ? bob(t, 1.2, 0.35, seed) : 0)} armL={armL} armR={armR}
        blink={blink ?? blinkAt(t, seed)} mouthOpen={mouthOpen} back={back}
      />
    </g>
  </g>
);

/** Emù nel mondo: piedi in (x, y), scala s, dir 1 = verso destra, -1 = verso sinistra. */
export const Emu2: React.FC<EmuProps & {x: number; y: number; s?: number; dir?: 1 | -1; dy?: number; rot?: number}> = ({x, y, s = 0.9, dir = 1, dy = 0, rot = 0, ...p}) => (
  <g transform={`translate(${x} ${y + dy}) rotate(${rot}) scale(${s * dir} ${s})`}>
    <Emu {...p} />
  </g>
);

/* ---------------------------------------------------------------- RIPRESA 2.5D */
/** Mondo 2.5D con camera a mano leggera e mosso direzionale (solo nelle carrellate). */
export const Shot2D: React.FC<{id: string; t: number; camFn: (t: number) => Cam; layers: Layer2D[]; bg: string; hand?: number; blur?: boolean; filter?: string}> = ({
  id, t, camFn, layers, bg, hand = 0.6, blur = true, filter,
}) => {
  const cf = (tt: number) => withHandheld(camFn(tt), tt, hand, id.length);
  const cam = cf(t);
  const b = blur ? camBlur(cf, t) : {x: 0, y: 0};
  const on = b.x > 0.6 || b.y > 0.6;
  return (
    <div style={{position: 'absolute', inset: 0, filter}}>
      <World2D
        id={id}
        cam={cam}
        bg={bg}
        t={t}
        layers={on ? layers.map((l, i) => ({...l, node: <g filter={`url(#${id}mb${i})`}><BlurFilter id={`${id}mb${i}`} x={b.x * Math.pow(cam.z, l.depth - 1)} y={b.y * Math.pow(cam.z, l.depth - 1)} />{l.node}</g>})) : layers}
      />
    </div>
  );
};

/** Campo dell'outback: cielo (sfondo lontano) + terra rossa + grano. Restituisce i livelli per Shot2D. */
export const fieldLayers = (o: {
  t: number; horizon?: number; sun?: [number, number]; tone?: Tone; rays?: number; wheat?: boolean; y0?: number; y1?: number; rows?: number; push?: Push[]; trampled?: number;
  mid?: React.ReactNode; front?: React.ReactNode; back?: React.ReactNode; frontDepth?: number; seed?: number; fg?: number | false;
}): Layer2D[] => {
  const {t, horizon = 880, sun = [780, 640], tone = 'gold', rays = 0.6, wheat = true, y0 = horizon + 60, y1 = 1500, rows = 6, push = [], trampled = 0, seed = 1} = o;
  return [
    {depth: 0.25, node: <OutbackSky t={t} horizon={horizon + 20} sunX={sun[0]} sunY={sun[1]} tone={tone} rays={rays} />},
    {
      depth: 1,
      node: (
        <g>
          <RedEarth y={horizon} x0={-900} w={3000} />
          {o.back}
          {wheat && <WheatField t={t} y0={y0} y1={y1} rows={rows} push={push} trampled={trampled} seed={seed} x0={-500} w={2200} />}
          {o.mid}
        </g>
      ),
    },
    ...(o.front ? [{depth: o.frontDepth ?? 1.12, node: o.front}] : []),
    // grano in primo piano in basso: riempie il fondo dell'inquadratura e dà profondità
    ...(o.fg === false ? [] : [{depth: 1.18, node: <WheatField t={t} y0={o.fg ?? 1640} y1={2080} rows={2} seed={seed + 30} push={push} x0={-700} w={2600} />}]),
  ];
};
