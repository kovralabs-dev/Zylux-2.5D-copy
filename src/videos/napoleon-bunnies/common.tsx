import React from 'react';
import {OUT} from '../../lib/Character';
import {clamp, mix, rand} from '../../lib/kit';
import {HOP, HopPuffs, Rabbit2, RabbitExpr, RabbitFur, FURS, hopLands, hopX} from '../../lib/Rabbit';
import {MeadowSky, Meadow, Push} from '../../lib/setsHunt1807';
import {Layer2D} from '../../lib/World2D';

/* Pezzi comuni alle inquadrature di "Napoleon and the Bunnies": il prato a livelli, i branchi di conigli che saltano con i
 * piedi piantati (stesse fasi per disegno, spostamento, ciuffi d'erba schiacciati e sbuffi all'atterraggio), le code della
 * giacca che sventolano. Le curve con peso (spring, wob, land, hop, flick) e Who2/Shot2D sono quelle dell'Emu War. */

export {Shot2D, Who2, flick, hop, land, spring, wob} from '../emu-war/common';

export const FLOOR = 1330;

/** Un coniglio di un branco: parte da x0 (al tempo t0 con fase ph0), salta a f salti/s con falcata k nella direzione dir. */
export type Bun = {x0: number; y: number; s: number; f: number; ph0: number; t0: number; dir: 1 | -1; k?: number; fur: RabbitFur; seed: number; expr?: RabbitExpr; view?: 'side' | 'front' | 'back'; stop?: number};

/** Fase del salto al tempo t. Con stop: il coniglio finisce il salto in corso e si ferma raccolto (fase intera). */
export const bunPhase = (b: Bun, t: number) => {
  const ph = b.ph0 + (t - b.t0) * b.f;
  if (b.stop === undefined) return ph;
  return Math.min(ph, Math.ceil(b.ph0 + (b.stop - b.t0) * b.f));
};
/** Vero quando il coniglio si è fermato (dopo stop ha finito il salto). */
export const bunStill = (b: Bun, t: number) => b.stop !== undefined && b.ph0 + (t - b.t0) * b.f >= Math.ceil(b.ph0 + (b.stop - b.t0) * b.f);
/** Posizione x al tempo t: si sposta SOLO in volo (piedi fermi a terra). */
export const bunX = (b: Bun, t: number) => b.x0 + b.dir * (hopX(bunPhase(b, t), b.s, b.k ?? 1) - hopX(b.ph0, b.s, b.k ?? 1));

/** Branco di conigli disegnato (dal più lontano al più vicino), con sbuffi d'erba agli atterraggi. */
export const Herd: React.FC<{t: number; buns: Bun[]; puffs?: boolean; exprAt?: (b: Bun, t: number) => RabbitExpr; color?: string}> = ({t, buns, puffs = true, exprAt, color = '#b8c878'}) => (
  <g>
    {[...buns].sort((a, b) => a.y - b.y).map((b, i) => {
      const ph = bunPhase(b, t);
      const lands = puffs ? hopLands(ph - 0.5 * b.f, ph).map((lp) => ({x: b.x0 + b.dir * (hopX(lp, b.s, b.k ?? 1) - hopX(b.ph0, b.s, b.k ?? 1)) + b.dir * 60 * b.s, age: (ph - lp) / b.f})) : [];
      return (
        <g key={i}>
          {puffs && <HopPuffs puffs={lands} y={b.y} s={b.s * 1.6} color={color} />}
          <Rabbit2 x={bunX(b, t)} y={b.y} s={b.s} dir={b.dir} t={t} phase={bunStill(b, t) ? undefined : ph} crouch={bunStill(b, t) ? 0.6 : 0} stride={b.k ?? 1} fur={b.fur} seed={b.seed} expr={exprAt ? exprAt(b, t) : b.expr ?? 'angry'} view={b.view} />
        </g>
      );
    })}
  </g>
);

/** Genera un branco: n conigli sparsi in un'area (x da xa a xb, y da ya a yb), scala in base alla profondità. */
export const makeHerd = (o: {n: number; xa: number; xb: number; ya: number; yb: number; sa: number; sb: number; f: number; t0: number; dir: 1 | -1; k?: number; seed?: number; view?: 'side' | 'front' | 'back'; expr?: RabbitExpr}): Bun[] => {
  const r = rand((o.seed ?? 1) * 101 + 7);
  return Array.from({length: o.n}, (_, i) => {
    const v = r();
    const y = mix(o.ya, o.yb, v);
    return {
      x0: mix(o.xa, o.xb, r()), y, s: mix(o.sa, o.sb, v), f: o.f * (0.92 + r() * 0.16), ph0: r(), t0: o.t0, dir: o.dir, k: o.k, fur: FURS[Math.floor(r() * FURS.length)], seed: i + (o.seed ?? 1) * 50, view: o.view, expr: o.expr,
    };
  });
};

/** Ciuffi d'erba schiacciati dal branco (da passare a Meadow). */
export const herdPush = (buns: Bun[], t: number): Push[] => buns.map((b) => ({x: bunX(b, t), y: b.y, r: 90 * b.s * 2, k: 0.8}));

/** Prato all'aperto: cielo (lontano) + prato + eventuale primo piano d'erba. */
export const meadowLayers = (o: {
  t: number; horizon?: number; sun?: [number, number]; rays?: number; y1?: number; rows?: number; push?: Push[]; back?: React.ReactNode; mid?: React.ReactNode;
  front?: React.ReactNode; frontDepth?: number; fg?: number | false; seed?: number; x0?: number; w?: number;
}): Layer2D[] => {
  const {t, horizon = 860, sun = [820, 520], rays = 0.6, y1 = 1560, rows = 6, push = [], seed = 1, x0 = -900, w = 4200} = o;
  return [
    {depth: 0.25, node: <MeadowSky t={t} horizon={horizon} sunX={sun[0]} sunY={sun[1]} rays={rays} x0={x0} w={w} />},
    {
      depth: 1,
      node: (
        <g>
          {o.back}
          <Meadow t={t} y0={horizon + 40} y1={y1} rows={rows} push={push} seed={seed} x0={x0} w={w} />
          {o.mid}
        </g>
      ),
    },
    ...(o.front ? [{depth: o.frontDepth ?? 1.1, node: o.front}] : []),
    ...(o.fg === false ? [] : [{depth: 1.2, node: <Meadow t={t} y0={o.fg ?? 1680} y1={2150} rows={3} seed={seed + 30} push={push} x0={x0 - 200} w={w + 600} flowers={0.22} hScale={2.4} gap={22} />}]),
  ];
};

/** Code della giacca di Napoleone che sventolano dietro mentre corre (vista di profilo, verso destra). Piedi in (x, y), scala s. */
export const CoatTails: React.FC<{x: number; y: number; s: number; t: number; speed?: number; dir?: 1 | -1}> = ({x, y, s, t, speed = 1, dir = 1}) => {
  const flap = Math.sin(t * 16) * 18 * speed;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`}>
      {[0, 1].map((k) => (
        <path
          key={k}
          d={`M -50 -250 C -110 ${-230 + flap * 0.4} ${-160 - k * 20} ${-180 + flap} ${-190 - k * 16} ${-130 + flap * (k ? 1.2 : 1)} L ${-150 - k * 10} ${-122 + flap} C ${-120} ${-160 + flap * 0.4} -80 -200 -40 -210 Z`}
          fill={k ? '#1d3160' : '#2a4682'}
          stroke={OUT}
          strokeWidth={8}
          strokeLinejoin="round"
        />
      ))}
    </g>
  );
};

/** Coniglio "dall'alto" (per la mappa della battaglia): ovale con le orecchie e la coda, rimbalzo del salto. */
export const TopBunny: React.FC<{x: number; y: number; a: number; s?: number; ph: number; col?: string}> = ({x, y, a, s = 1, ph, col = '#f3eee4'}) => {
  const u = ph - Math.floor(ph);
  const air = u < HOP.A ? Math.sin((u / HOP.A) * Math.PI) : 0;
  const sc = s * (1 + air * 0.18);
  return (
    <g transform={`translate(${x} ${y}) rotate(${a}) scale(${sc})`}>
      <ellipse cx={0} cy={6 + air * 14} rx={30} ry={18} fill="#000" opacity={0.2} />
      <ellipse cx={0} cy={0} rx={34} ry={22} fill={col} stroke={OUT} strokeWidth={6} />
      <circle cx={30} cy={0} r={16} fill={col} stroke={OUT} strokeWidth={6} />
      <ellipse cx={22} cy={-12} rx={20} ry={7} fill={col} stroke={OUT} strokeWidth={5} transform={`rotate(${-20 - air * 20} 22 -12)`} />
      <ellipse cx={22} cy={12} rx={20} ry={7} fill={col} stroke={OUT} strokeWidth={5} transform={`rotate(${20 + air * 20} 22 12)`} />
      <circle cx={-34} cy={0} r={9} fill="#fffdf8" stroke={OUT} strokeWidth={4} />
    </g>
  );
};

export const clampT = clamp;
