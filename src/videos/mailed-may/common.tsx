import React from 'react';
import {Character, CharProps, Expr, Who} from '../../lib/Character';
import {blinkAt} from '../../lib/kit';
import {Ease, Pose, addPose, ease, idle} from '../../lib/pose';
import {Shadow} from '../../lib/props';

/* Pezzi comuni alle inquadrature di "Mailed May": l'attore col rig v2 (pose a chiave + respiro + movimento secondario),
 * la cinematica inversa del braccio (la mano raggiunge un punto del mondo: timbri, francobolli, la porta), le curve
 * con peso e la ripresa 2.5D dell'Emu War. */

export {Shot2D, flick, hop, land, spring, wob} from '../emu-war/common';

export const FLOOR = 1500;
const UPPER = 112;
const FORE = 108;
const D = Math.PI / 180;

export type ActorProps = Omit<CharProps, 'who' | 'expr'> & {
  who: Who; expr: Expr; x: number; y: number; s?: number; t: number; pose?: Pose; seed?: number; breathe?: number; shadow?: boolean; sq?: number; dy?: number; rot?: number;
  /** controluce: alone colorato attorno alla sagoma (stacca il personaggio dallo sfondo nelle scene buie). rimId unico. */
  rim?: string; rimId?: string; rimO?: number;
};

/** Personaggio nel mondo: piedi in (x, y), scala s. pose = posa a chiave (poseAt), breathe = quanto respira da fermo
 *  (si somma alla posa: mai statue), sq = schiacciamento (+ basso e largo), dy = salto. */
export const Actor: React.FC<ActorProps> = ({who, expr, x, y, s = 1, t, pose = {}, seed = 3, breathe = 1, shadow = true, sq = 0, dy = 0, rot = 0, blink, walk, rim, rimId, rimO = 0.85, ...rest}) => {
  const p = walk === undefined && breathe > 0 ? addPose(pose, idle(t, seed, breathe)) : pose;
  const k = rest.kid ? 0.72 : 1;
  const body = <Character who={who} expr={expr} blink={blink ?? blinkAt(t, seed)} walk={walk} {...p} {...rest} />;
  return (
    <g>
      {shadow && (!rest.part || rest.part === 'all' || rest.part === 'body' || rest.part === 'torso') && <Shadow x={x + (p.hip ?? 0) * s * k * 0.3} y={y + 6} w={150 * s * k * (1 + Math.min(0, dy) / -900)} o={0.4} />}
      <g transform={`translate(${x} ${y + dy}) scale(${s * (1 + sq * 0.14)} ${s * (1 - sq * 0.14)}) rotate(${rot} 0 -320)`}>
        {rim && rimId ? (
          <g>
            <defs>
              <filter id={rimId} x="-25%" y="-25%" width="150%" height="150%">
                <feMorphology in="SourceAlpha" operator="dilate" radius={5} result="d" />
                <feGaussianBlur in="d" stdDeviation={9} result="b" />
                <feFlood floodColor={rim} floodOpacity={rimO} />
                <feComposite in2="b" operator="in" result="g" />
                <feMerge>
                  <feMergeNode in="g" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <g filter={`url(#${rimId})`}>{body}</g>
          </g>
        ) : (
          body
        )}
      </g>
    </g>
  );
};

/** Spalla di un attore nel mondo (side −1 = sinistra dello schermo, +1 = destra). Tiene conto di peso (hip), piegamento
 *  (squat) e inclinazione del busto (lean, attorno al bacino) come fa Character. */
export const shoulder = (a: {x: number; y: number; s?: number; kid?: boolean; hip?: number; squat?: number; lean?: number}, side: number) => {
  const k = (a.s ?? 1) * (a.kid ? 0.72 : 1);
  const L = ((a.lean ?? 0) * Math.PI) / 180;
  const vx = side * 98;
  const vy = -418 + 186;
  const rx = vx * Math.cos(L) - vy * Math.sin(L);
  const ry = vx * Math.sin(L) + vy * Math.cos(L) - 186;
  return {x: a.x + k * (rx + (a.hip ?? 0)), y: a.y + k * (ry + (a.squat ?? 0) * 70)};
};

/** Cinematica inversa del braccio: arm/elbow (gradi, come armL/elbowL) perché la mano arrivi in (tx, ty) nel mondo.
 *  bend 1 = gomito verso l'esterno/il basso (naturale), −1 = gomito verso l'alto. Se il punto è troppo lontano il braccio
 *  si distende verso di lui. */
export const reach = (a: {x: number; y: number; s?: number; kid?: boolean; hip?: number; squat?: number; lean?: number}, side: number, tx: number, ty: number, bend = 1) => {
  const k = (a.s ?? 1) * (a.kid ? 0.72 : 1);
  const sh = shoulder(a, side);
  // nel sistema del busto (ruotato di lean): le braccia di Character sono misurate rispetto al busto
  const L = (-(a.lean ?? 0) * Math.PI) / 180;
  const wx = (tx - sh.x) / k;
  const wy = (ty - sh.y) / k;
  const dx = wx * Math.cos(L) - wy * Math.sin(L);
  const dy = wx * Math.sin(L) + wy * Math.cos(L);
  const d = Math.min(UPPER + FORE - 1, Math.max(Math.abs(UPPER - FORE) + 20, Math.hypot(dx, dy)));
  const line = Math.atan2(side * dx, dy) / D;
  const al = Math.acos(Math.min(1, Math.max(-1, (UPPER * UPPER + d * d - FORE * FORE) / (2 * UPPER * d)))) / D;
  const be = Math.acos(Math.min(1, Math.max(-1, (UPPER * UPPER + FORE * FORE - d * d) / (2 * UPPER * FORE)))) / D;
  return {arm: line + bend * al - 16, elbow: -bend * (180 - be)};
};

/** Posizione della mano nel mondo per arm/elbow dati (per appoggiare oggetti che non sono "in mano"). */
export const handAt = (a: {x: number; y: number; s?: number; kid?: boolean; hip?: number; squat?: number}, side: number, arm: number, elbow: number) => {
  const k = (a.s ?? 1) * (a.kid ? 0.72 : 1);
  const sh = shoulder(a, side);
  const a1 = (16 + arm) * D;
  const a2 = (16 + arm + elbow) * D;
  return {x: sh.x + k * side * (Math.sin(a1) * UPPER + Math.sin(a2) * FORE), y: sh.y + k * (Math.cos(a1) * UPPER + Math.cos(a2) * FORE)};
};

/** Punto (x, y) a chiavi nel tempo con le curve di pose.ts: per guidare la mano con reach() lungo traiettorie pulite. */
export const pathAt = (t: number, keys: [number, {x: number; y: number}, Ease?][]) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [tb, b, e] = keys[i];
    const [ta, a] = keys[i - 1];
    if (t <= tb) {
      const u = ease(e ?? 'io', (t - ta) / Math.max(1e-6, tb - ta));
      return {x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u};
    }
  }
  return keys[keys.length - 1][1];
};

/** Lo stesso attore disegnato a strati: corpo dietro l'oggetto, braccia (e oggetti in mano) davanti. */
export const Layered: React.FC<ActorProps & {between: React.ReactNode}> = ({between, ...p}) => (
  <g>
    <Actor {...p} part="body" />
    {between}
    <Actor {...p} part="arms" shadow={false} />
  </g>
);

/** Bocca che "parla" (personaggi che dicono qualcosa in scena, non la voce narrante). */
export const chatter = (t: number, a: number, b: number, rate = 9) => (t > a && t < b ? Math.abs(Math.sin(t * rate)) * 0.8 + 0.1 : 0);

export type {Pose};
