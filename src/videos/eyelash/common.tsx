import React from 'react';
import {Character, Expr, Who} from '../../lib/Character';
import {BlurFilter, camBlur, withHandheld} from '../../lib/fx';
import {Cam, blinkAt, bob} from '../../lib/kit';
import {Shadow} from '../../lib/props';
import {Layer2D, World2D} from '../../lib/World2D';

/* Pezzi comuni alle inquadrature di "The Eyelash Trap". */

export type WhoProps = {
  who: Who; x: number; y: number; s?: number; expr: Expr; walk?: number; side?: number; look?: number; lookY?: number; tilt?: number; armL?: number; armR?: number;
  blink?: boolean; shadow?: boolean; mouthOpen?: number; back?: boolean; t: number; rot?: number; pale?: number; bodyless?: boolean; still?: boolean; seed?: number;
};

/** Personaggio piazzato nel mondo 2D: piedi in (x, y), scala s. still = niente respiro (il corpo di Major Martin). */
export const Who2: React.FC<WhoProps> = ({who, x, y, s = 0.95, expr, walk, side, look, lookY, tilt = 0, armL, armR, blink, shadow = true, mouthOpen, back, t, rot = 0, pale, bodyless, still, seed = 7}) => (
  <g>
    {shadow && !bodyless && <Shadow x={x} y={y + 6} w={150 * s} o={0.5} />}
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot} 0 -320)`}>
      <Character
        who={who} expr={expr} walk={walk} side={side} look={look} lookY={lookY} tilt={tilt + (walk === undefined && !still ? bob(t, 1.2, 0.35, seed) : 0)} armL={armL} armR={armR}
        blink={blink ?? (still ? false : blinkAt(t, seed))} mouthOpen={mouthOpen} back={back} pale={pale} bodyless={bodyless}
      />
    </g>
  </g>
);

/** Punto in cui finisce il braccio di un personaggio (per attaccarci un oggetto: pinzette, bacchetta…), in coordinate del mondo. */
export const handAt = (x: number, y: number, s: number, side: -1 | 1, extra: number) => {
  const a = ((16 + extra) * Math.PI) / 180;
  return {x: x + s * side * (98 + Math.sin(a) * 215), y: y + s * (-418 + Math.cos(a) * 215)};
};

/** Mondo 2.5D con camera a mano e mosso direzionale calcolato dalla velocità della camera. */
export const Shot2D: React.FC<{
  id: string; t: number; camFn: (t: number) => Cam; layers: Layer2D[]; bg: string; hand?: number; blur?: boolean; filter?: string;
}> = ({id, t, camFn, layers, bg, hand = 1, blur = true, filter}) => {
  const cf = (tt: number) => withHandheld(camFn(tt), tt, hand, id.length);
  const cam = cf(t);
  const b = blur ? camBlur(cf, t) : {x: 0, y: 0};
  const on = b.x > 0.6 || b.y > 0.6;
  return (
    <div style={{position: 'absolute', inset: 0, filter}}>
      <World2D id={id} cam={cam} bg={bg} t={t} layers={on ? layers.map((l, i) => ({...l, node: <g filter={`url(#${id}mb${i})`}><BlurFilter id={`${id}mb${i}`} x={b.x * Math.pow(cam.z, l.depth - 1)} y={b.y * Math.pow(cam.z, l.depth - 1)} />{l.node}</g>})) : layers} />
    </div>
  );
};
