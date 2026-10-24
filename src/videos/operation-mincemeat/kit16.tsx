import React from 'react';
import {Character, CharProps, Expr, Who} from '../../lib/Character';
import {Cam, WIDE, blinkAt, bob, clamp, ramp} from '../../lib/kit';
import {Shadow} from '../../lib/props';
import {Layer2D, World2D} from '../../lib/World2D';

/* Utilità per le inquadrature 16:9 del video lungo. */

/** Mondo 2.5D in formato 16:9 (la camera {x: 960, y: 540, z: 1} mostra l'intero fotogramma 1920×1080). */
export const W16: React.FC<{cam: Cam; layers: Layer2D[]; bg: string; id: string; wobble?: number; t?: number}> = (p) => (
  <World2D {...p} w={WIDE.w} h={WIDE.h} anchor={WIDE.anchor} />
);

/** Bocca che parla (0..1) tra a e b. */
export const talk = (t: number, a: number, b: number, speed = 1) => (t >= a && t <= b ? 0.15 + 0.55 * Math.abs(Math.sin(t * 11 * speed) * Math.sin(t * 4.3 * speed + 1)) : undefined);

/** Personaggio piazzato nel mondo: piedi in (x, y), scala s. */
export const P: React.FC<
  Omit<CharProps, 'who' | 'expr'> & {who: Who; expr: Expr; x: number; y: number; s?: number; t: number; shadow?: boolean; rot?: number; breathe?: boolean; flip?: boolean; seed?: number}
> = ({who, expr, x, y, s = 0.8, t, shadow = true, rot = 0, breathe = true, flip = false, seed = 1, tilt = 0, blink, ...rest}) => (
  <g>
    {shadow && <Shadow x={x} y={y + 6} w={150 * s} o={0.5} />}
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${rot} 0 -320)`}>
      <Character who={who} expr={expr} tilt={tilt + (breathe && rest.walk === undefined ? bob(t, 1.2, 0.35, seed) : 0)} blink={blink ?? blinkAt(t, seed + 3)} {...rest} />
    </g>
  </g>
);

/** Comparsa "a molla" (0 → 1 con rimbalzo) a partire da `at`. */
export const popIn = (t: number, at: number, d = 0.35, e = 'back.out(2)') => ramp(t, at, at + d, e);
/** Uscita (1 → 0). */
export const popOut = (t: number, at: number, d = 0.25) => 1 - ramp(t, at, at + d, 'power2.in');
/** Opacità di una finestra temporale [a, b] con dissolvenze brevi. */
export const win = (t: number, a: number, b: number, f = 0.2) => clamp(Math.min((t - a) / f, (b - t) / f), 0, 1);
/** Rotazione/oscillazione di un oggetto appoggiato (piccola vita). */
export const wob = (t: number, amp = 1, sp = 1, ph = 0) => Math.sin(t * sp * 2.1 + ph) * amp;

export {Shadow};
