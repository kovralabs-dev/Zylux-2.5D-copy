import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Character} from '../../lib/Character';
import {Beaver, CritterExpr, ManBat, MoonFace, MoonUnicorn, SunFace} from '../../lib/MoonFolk';

/* Foglio di controllo delle creature della Luna e del cast del 1835. */
export const MoonSheet: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const cell = (x: number, y: number, s: number, node: React.ReactNode, label: string) => (
    <g transform={`translate(${x} ${y})`}>
      <line x1={-130} x2={130} y1={0} y2={0} stroke="#7a5a3a" strokeWidth={3} />
      <g transform={`scale(${s})`}>{node}</g>
      <text x={0} y={34} textAnchor="middle" fontSize={22} fill="#fff" fontFamily="sans-serif">{label}</text>
    </g>
  );
  const xs = [140, 400, 660, 920];
  const flap = [0, 0.15, 0.3, 0.42, 0.55, 0.7, 0.85];
  const ex: CritterExpr[] = ['neutral', 'happy', 'surprised', 'sly', 'scared', 'angry', 'love', 'crazy'];
  return (
    <AbsoluteFill style={{background: '#2b3150'}}>
      <svg width={1080} height={1920}>
        {flap.map((p, i) => cell(xs[i % 4], 330 + Math.floor(i / 4) * 330, 0.28, <ManBat t={t} flap={p} expr={ex[i]} seed={i + 1} />, `flap ${p}`))}
        {cell(xs[3], 660, 0.28, <ManBat t={t} open={0} expr="sly" fur="gold" />, 'fold')}
        {[0, 0.1, 0.3, 0.5, 0.7, 0.8, 0.9, 0.98].map((p, i) => cell(xs[i % 4], 950 + Math.floor(i / 4) * 230, 0.42, <MoonUnicorn t={t} phase={p} />, `pronk ${p}`))}
        {[0, 0.125, 0.25, 0.375].map((p, i) => cell(xs[i], 1640, 0.4, <Beaver t={t} phase={p} />, `walk ${p}`))}
        <g transform="translate(200 1800)"><SunFace t={t} r={80} talk={0.6} /></g>
        <g transform="translate(450 1800)"><MoonFace t={t} r={90} expr="crazy" /></g>
        <g transform="translate(700 1800)"><MoonFace t={t} r={90} expr="angry" /></g>
        {cell(920, 1880, 0.22, <Character who="max" expr="happy" />, 'max')}
      </svg>
    </AbsoluteFill>
  );
};
