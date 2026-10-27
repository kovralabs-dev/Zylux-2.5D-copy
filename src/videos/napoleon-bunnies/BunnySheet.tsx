import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Character} from '../../lib/Character';
import {Rabbit, RabbitExpr, RabbitFur} from '../../lib/Rabbit';

/* Foglio di controllo del coniglio: pose del salto, espressioni, manti, vista di fronte, orecchie pendenti. */
export const BunnySheet: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const cell = (x: number, y: number, s: number, node: React.ReactNode, label: string) => (
    <g transform={`translate(${x} ${y})`}>
      <line x1={-130} x2={130} y1={0} y2={0} stroke="#7a5a3a" strokeWidth={3} />
      <g transform={`scale(${s})`}>{node}</g>
      <text x={0} y={34} textAnchor="middle" fontSize={22} fill="#fff" fontFamily="sans-serif">{label}</text>
    </g>
  );
  const xs = [140, 400, 660, 920];
  const hop = [0, 0.06, 0.12, 0.22, 0.3, 0.42, 0.5, 0.58, 0.68, 0.78, 0.86, 0.95];
  const exprs: RabbitExpr[] = ['neutral', 'happy', 'hungry', 'angry', 'scared', 'sly', 'love', 'chew'];
  const furs: RabbitFur[] = ['white', 'cream', 'grey', 'brown', 'black', 'dutch', 'spotted', 'hare'];
  return (
    <AbsoluteFill style={{background: '#3b4a3a'}}>
      <svg width={1080} height={1920}>
        {hop.map((p, i) => cell(xs[i % 4], 260 + Math.floor(i / 4) * 250, 0.55, <Rabbit t={t} phase={p} fur={furs[i % 7]} seed={i + 1} expr="angry" />, `hop ${p}`))}
        {exprs.map((e, i) => cell(xs[i % 4], 1040 + Math.floor(i / 4) * 250, 0.55, <Rabbit t={t} expr={e} fur={furs[i]} seed={i + 3} />, e))}
        {cell(xs[0], 1560, 0.5, <Rabbit t={t} view="front" expr="hungry" fur="white" />, 'front hungry')}
        {cell(xs[1], 1560, 0.5, <Rabbit t={t} view="front" expr="angry" fur="dutch" hat="shako" />, 'front shako')}
        {cell(xs[2], 1560, 0.5, <Rabbit t={t} ears="lop" fur="cream" expr="happy" chew={1} />, 'lop chew')}
        {cell(xs[3], 1560, 0.5, <Rabbit t={t} rear={1} fur="grey" expr="neutral" />, 'rear')}
        {cell(xs[0], 1850, 0.5, <Rabbit t={t} view="front" ears="lop" expr="love" fur="brown" />, 'front lop')}
        {cell(xs[1], 1850, 0.5, <Rabbit t={t} hat="napoleon" fur="white" expr="sly" />, 'hat')}
        {cell(xs[2], 1850, 0.5, <Rabbit t={t} crouch={1} fur="black" expr="angry" />, 'crouch')}
        {cell(xs[3], 1850, 0.5, <Rabbit t={t} view="front" phase={0.25} fur="spotted" expr="angry" />, 'front hop')}
      </svg>
    </AbsoluteFill>
  );
};

/** Foglio di controllo del cast del 1807 (fronte, espressioni, profilo che corre, spalle). */
export const BunnyCast: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const cell = (x: number, y: number, s: number, node: React.ReactNode, label: string) => (
    <g transform={`translate(${x} ${y})`}>
      <line x1={-130} x2={130} y1={0} y2={0} stroke="#7a5a3a" strokeWidth={3} />
      <g transform={`scale(${s})`}>{node}</g>
      <text x={0} y={34} textAnchor="middle" fontSize={22} fill="#fff" fontFamily="sans-serif">{label}</text>
    </g>
  );
  const who = ['napoleon', 'berthier', 'grenadier', 'huntsman', 'peasant1807', 'officerFR'] as const;
  return (
    <AbsoluteFill style={{background: '#3b4a3a'}}>
      <svg width={1080} height={1920}>
        {who.map((w, i) => cell(110 + (i % 3) * 340, 620 + Math.floor(i / 3) * 560, 0.62, <Character who={w} expr="neutral" />, w))}
        {(['smug', 'surprised', 'worried', 'angry'] as const).map((e, i) => cell(140 + i * 260, 1500, 0.3, <Character who="napoleon" expr={e} />, e))}
        {[0, 1.2, 2.4].map((ph, i) => cell(160 + i * 300, 1880, 0.32, <Character who="napoleon" expr="worried" side={1} walk={ph} />, `run ${ph}`))}
        {cell(1000, 1880, 0.3, <Character who="napoleon" expr="neutral" back />, 'back')}
      </svg>
    </AbsoluteFill>
  );
};
