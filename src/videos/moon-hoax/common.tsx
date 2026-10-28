import React from 'react';
import {OUT} from '../../lib/Character';
import {clamp} from '../../lib/kit';
import {Cobbles, DuskSky, GasLamp, RowHouses} from '../../lib/setsNY1835';
import {Layer2D} from '../../lib/World2D';

/* Pezzi comuni alle inquadrature di "The Great Moon Hoax": la strada di New York a livelli, la posizione della mano dei
 * personaggi (per far tenere loro il giornale), la vista nell'oculare del telescopio. Curve con peso e Who2/Shot2D:
 * quelle dell'Emu War. */

export {Shot2D, Who2, flick, hop, land, spring, wob} from '../emu-war/common';

export const FLOOR = 1500;

/** Posizione della mano di un personaggio (piedi in x,y, scala s) con il braccio alzato di `extra` gradi (come armL/armR). */
export const handAt = (x: number, y: number, s: number, side: 1 | -1, extra: number) => {
  const a = ((16 + extra) * Math.PI) / 180;
  return {x: x + s * side * (98 + Math.sin(a) * 215), y: y + s * (-418 + Math.cos(a) * 215)};
};

/** Strada di New York al crepuscolo: cielo con la Luna (lontano), case di mattoni, selciato, lampioni a gas. */
export const streetLayers = (o: {
  t: number; moon?: [number, number, number]; horizon?: number; y?: number; lamps?: number[]; seed?: number; mid?: React.ReactNode; front?: React.ReactNode; frontDepth?: number; back?: React.ReactNode;
  x0?: number; w?: number; houseS?: number;
}): Layer2D[] => {
  const {t, moon, horizon = 1150, y = FLOOR, lamps = [180, 960], seed = 1, x0 = -700, w = 2500, houseS = 1} = o;
  return [
    {depth: 0.3, node: <DuskSky t={t} horizon={horizon} moon={moon} x0={x0 - 600} w={w + 1200} />},
    {depth: 0.6, node: <RowHouses x0={x0 - 300} w={w + 600} y={horizon + 120} t={t} seed={seed + 7} s={0.62} dark={0.35} signs={false} />},
    {
      depth: 1,
      node: (
        <g>
          <RowHouses x0={x0} w={w} y={y - 30} t={t} seed={seed} s={houseS} />
          <Cobbles y0={y} y1={y + 900} x0={x0} w={w} seed={seed + 2} wet={1} />
          {o.back}
          {lamps.map((lx, i) => <GasLamp key={i} x={lx} y={y + 10} t={t} />)}
          {o.mid}
        </g>
      ),
    },
    ...(o.front ? [{depth: o.frontDepth ?? 1.15, node: o.front}] : []),
  ];
};

/** Vista nell'oculare del telescopio: bordo nero sfumato, anello d'ottone, croce di mira leggera. open 0..1. */
export const TeleView: React.FC<{open?: number; cx?: number; cy?: number; r?: number}> = ({open = 1, cx = 540, cy = 900, r = 760}) => {
  const rr = r * clamp(open);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <defs>
        <radialGradient id="teleVig" cx={cx} cy={cy} r={rr} gradientUnits="userSpaceOnUse">
          <stop offset="0.82" stopColor="#000" stopOpacity={0} />
          <stop offset="0.97" stopColor="#000" stopOpacity={0.8} />
          <stop offset="1" stopColor="#000" stopOpacity={1} />
        </radialGradient>
        <mask id="teleHole">
          <rect width={1080} height={1920} fill="#fff" />
          <circle cx={cx} cy={cy} r={rr} fill="#000" />
        </mask>
      </defs>
      <circle cx={cx} cy={cy} r={rr} fill="url(#teleVig)" />
      <rect width={1080} height={1920} fill="#0c0a10" mask="url(#teleHole)" />
      <circle cx={cx} cy={cy} r={rr + 6} fill="none" stroke="#a87a2a" strokeWidth={22} opacity={0.9} />
      <circle cx={cx} cy={cy} r={rr + 18} fill="none" stroke={OUT} strokeWidth={6} />
      <g stroke="#fff" strokeOpacity={0.14} strokeWidth={3}>
        <line x1={cx - rr} x2={cx + rr} y1={cy} y2={cy} />
        <line x1={cx} x2={cx} y1={cy - rr} y2={cy + rr} />
      </g>
    </svg>
  );
};
