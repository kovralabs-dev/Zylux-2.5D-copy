import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Character} from '../../lib/Character';
import {Emu, EmuExpr} from '../../lib/Emu';

/* Foglio di controllo dell'emù (cicli di corsa e camminata, espressioni, testa di fronte) e del cast del 1932. */
export const EmuSheet: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const cell = (x: number, y: number, s: number, node: React.ReactNode, label: string) => (
    <g transform={`translate(${x} ${y})`}>
      <line x1={-130} x2={130} y1={0} y2={0} stroke="#7a5a3a" strokeWidth={3} />
      <g transform={`scale(${s})`}>{node}</g>
      <text x={0} y={34} textAnchor="middle" fontSize={22} fill="#fff" fontFamily="sans-serif">{label}</text>
    </g>
  );
  const xs = [140, 400, 660, 920];
  const exprs: EmuExpr[] = ['neutral', 'smug', 'surprised', 'angry'];
  const humans = ['meredith', 'sergeant', 'gunner', 'farmer', 'birdman'] as const;
  return (
    <AbsoluteFill style={{background: '#3b4a3a'}}>
      <svg width={1080} height={1920}>
        {[0, 0.125, 0.25, 0.375].map((p, i) => cell(xs[i], 300, 0.4, <Emu t={t} gait="run" phase={p + t * 2} seed={i + 1} />, `run ${p}`))}
        {[0.5, 0.625, 0.75, 0.875].map((p, i) => cell(xs[i], 600, 0.4, <Emu t={t} gait="run" phase={p + t * 2} seed={i + 5} />, `run ${p}`))}
        {[0, 0.25, 0.5, 0.75].map((p, i) => cell(xs[i], 900, 0.4, <Emu t={t} gait="walk" phase={p + t} seed={i + 9} />, `walk ${p}`))}
        {exprs.map((e, i) => cell(xs[i], 1200, 0.4, <Emu t={t} expr={e} seed={i + 2} />, e))}
        {cell(xs[0], 1500, 0.4, <Emu t={t} head="front" expr="happy" />, 'front happy')}
        {cell(xs[1], 1500, 0.4, <Emu t={t} head="front" expr="sly" leader hat={1} />, 'leader hat')}
        {cell(xs[2], 1500, 0.4, <Emu t={t} peck={1} />, 'peck')}
        {cell(xs[3], 1500, 0.4, <Emu t={t} tall={1} leader expr="proud" />, 'tall leader')}
        {humans.map((w, i) => cell(110 + i * 215, 1880, 0.26, <Character who={w} expr="neutral" />, w))}
      </svg>
    </AbsoluteFill>
  );
};
