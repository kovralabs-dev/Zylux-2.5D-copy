import React from 'react';
import {BlurFilter, camBlur, withHandheld} from '../../lib/fx';
import {Cam, WIDE, ramp} from '../../lib/kit';
import {Layer2D, World2D} from '../../lib/World2D';

/* Utilità del video lungo "6 Wars So Dumb" (16:9). Riusa quelle di Operation Mincemeat e aggiunge la ripresa "a mano". */
export {P, W16, popIn, popOut, talk, win, wob} from '../operation-mincemeat/kit16';

/**
 * Mondo 2.5D 16:9 con camera a mano leggera e mosso direzionale nelle carrellate veloci (come Shot2D degli Short).
 * camFn: camera in funzione del tempo (serve anche al mosso). La camera {x: 960, y: 540, z: 1} mostra l'intero fotogramma.
 */
export const Shot16: React.FC<{id: string; t: number; camFn: (t: number) => Cam; layers: Layer2D[]; bg: string; hand?: number; blur?: boolean; filter?: string}> = ({
  id, t, camFn, layers, bg, hand = 0.5, blur = true, filter,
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
        w={WIDE.w}
        h={WIDE.h}
        anchor={WIDE.anchor}
        layers={on ? layers.map((l, i) => ({...l, node: <g filter={`url(#${id}mb${i})`}><BlurFilter id={`${id}mb${i}`} x={b.x * Math.pow(cam.z, l.depth - 1)} y={b.y * Math.pow(cam.z, l.depth - 1)} />{l.node}</g>})) : layers}
      />
    </div>
  );
};

/** Bocca che parla seguendo la voce del narratore quando un personaggio "dice" una battuta (0..1 tra a e b). */
export const lip = (t: number, a: number, b: number) => (t >= a && t <= b ? 0.18 + 0.6 * Math.abs(Math.sin(t * 13) * Math.sin(t * 5.1 + 0.7)) : undefined);

/** Molla: 0 → 1 con un piccolo rimbalzo (anticipazione e assestamento degli oggetti che arrivano). */
export const spring = (t: number, at: number, d = 0.45) => {
  if (t <= at) return 0;
  const u = (t - at) / d;
  if (u >= 1) return 1 + Math.sin(u * 9) * Math.exp(-u * 4) * 0.04;
  return 1 - Math.cos(u * Math.PI * 1.15) * Math.exp(-u * 3.2);
};

/** Anticipazione + azione: piccolo arretramento prima del movimento (k: 0 → 1 con -antic in partenza). */
export const antic = (t: number, at: number, d = 0.35, amt = 0.15) => {
  const pre = ramp(t, at - 0.18, at, 'sine.out');
  const go = ramp(t, at, at + d, 'back.out(1.6)');
  return go - amt * pre * (1 - go);
};

/** Posizione della "mano" (fine del braccio) di un personaggio P in (x, y) con scala s: side 1 = braccio destro (a destra
 *  nello schermo), extra = gradi del braccio come in armL/armR. Serve per mettere oggetti in mano (non ci sono mani). */
export const handPos = (x: number, y: number, s: number, side: 1 | -1, extra: number): [number, number] => {
  const a = ((16 + extra) * Math.PI) / 180;
  return [x + s * (side * 98 + side * Math.sin(a) * 215), y + s * (-418 + Math.cos(a) * 215)];
};

/** Punto sul lato della testa (dove andrebbe l'orecchio): side 1 = destra. */
export const headSide = (x: number, y: number, s: number, side: 1 | -1 = 1): [number, number] => [x + side * 160 * s, y - 595 * s];
