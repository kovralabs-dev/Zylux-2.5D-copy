import React from 'react';
import {clamp, rand} from '../../lib/kit';
import {Earth, Stars, Sun} from '../../lib/space/sky';

/* Pezzi comuni alle inquadrature di "Space Helmet". */

export {Shot2D, spring, wob} from '../emu-war/common';
export {Actor, chatter, pathAt, reach} from '../mailed-may/common';

/** Fondo spaziale: stelle + Terra (bordo curvo). Restituisce i nodi da mettere nei livelli lontani. */
export const SpaceBack: React.FC<{id: string; t: number; cx?: number; cy?: number; r?: number; night?: number; dusk?: number; sunX?: number; stars?: number; flip?: boolean; drift?: number}> = ({
  id, t, cx = 540, cy = 3900, r = 2800, night = 0, dusk = 0, sunX = 0, stars = 1, flip = false, drift = 0.6,
}) => (
  <g transform={flip ? 'rotate(180 540 960)' : undefined}>
    <rect x={-1500} y={-2000} width={4080} height={6000} fill="#03050b" />
    <Stars seed={id.length + 3} n={220} area={[-1200, -1600, 3480, 5200]} t={t} o={stars} />
    <Earth id={`${id}E`} cx={cx} cy={cy} r={r} t={t} night={night} dusk={dusk} sunX={sunX} drift={drift} />
  </g>
);

export {Sun};

/** Onde radio: anelli che si allargano da (x, y). broken 0..1 = gli anelli si spezzano in frammenti tremolanti. */
export const RadioRings: React.FC<{x: number; y: number; t: number; a: number; b: number; color?: string; broken?: number; n?: number; s?: number}> = ({x, y, t, a, b, color = '#7dff9e', broken = 0, n = 3, s = 1}) => {
  if (t < a || t > b + 0.8) return null;
  return (
    <g>
      {Array.from({length: n}, (_, i) => {
        const k = ((t - a) * 1.4 + i / n) % 1;
        if (t > b && (t - b) * 1.4 > 1 - i / n) return null;
        const r = (60 + k * 300) * s;
        const o = (1 - k) * 0.9;
        const dash = broken > 0.05 ? `${30 * (1 - broken) + 6} ${20 + broken * 70}` : undefined;
        const jit = broken * Math.sin(t * 50 + i * 3) * 10;
        return <circle key={i} cx={x + jit} cy={y} r={r} fill="none" stroke={color} strokeWidth={10 * s} strokeDasharray={dash} opacity={o} strokeLinecap="round" />;
      })}
    </g>
  );
};

/** Gocce d'acqua grandi e sfocate davanti alla camera (la vista annebbiata). */
export const LensWater: React.FC<{t: number; k: number; seed?: number}> = ({t, k, seed = 7}) => {
  if (k <= 0.01) return null;
  const r = rand(seed);
  return (
    <g opacity={clamp(k)}>
      {Array.from({length: 9}, (_, i) => {
        const x = r() * 1080;
        const y = 200 + r() * 1300;
        const rr = 60 + r() * 150;
        return (
          <g key={i} transform={`translate(${x + Math.sin(t * 1.3 + i) * 12} ${y + Math.cos(t + i) * 10})`}>
            <circle r={rr} fill="rgba(160,215,255,0.16)" stroke="rgba(230,248,255,0.5)" strokeWidth={5} />
            <ellipse cx={-rr * 0.35} cy={-rr * 0.4} rx={rr * 0.25} ry={rr * 0.12} fill="#fff" opacity={0.5} transform={`rotate(-30 ${-rr * 0.35} ${-rr * 0.4})`} />
          </g>
        );
      })}
    </g>
  );
};

/** Mano sul corrimano mentre il corpo avanza di x: resta ferma per il 70% del ciclo, poi si stacca e si sposta avanti di
 *  un passo (stride) con un piccolo arco. Restituisce {x, lift} nel mondo (x della mano, sollevamento 0..1). */
export const railHand = (x: number, stride: number, off: number, ahead: number) => {
  const q = (x + off) / stride;
  const n = Math.floor(q);
  const u = q - n;
  const k = u > 0.7 ? (1 - Math.cos(((u - 0.7) / 0.3) * Math.PI)) / 2 : 0;
  return {x: (n + k) * stride - off + ahead, lift: Math.sin(k * Math.PI)};
};
