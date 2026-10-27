import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Character, Expr, Who} from '../../lib/Character';

/* Foglio di controllo del cast nuovo del video lungo (composition "dw-cast"): fotogramma 0 di fronte, 1 profilo/spalle, 2 espressioni. */
export const DW_CAST: Who[] = [
  'jenkins', 'fandino', 'sailorES', 'mp1', 'mp2', 'mp3', 'george2', 'modenese', 'bolognese', 'podesta', 'poet', 'khalid',
  'hamud', 'askari', 'rawson', 'cutlar', 'griffin', 'pickett', 'usSoldier', 'douglas', 'baynes', 'marine', 'kaiser', 'bishop', 'emperor', 'historian',
];
const EXPRS: Expr[] = ['neutral', 'angry', 'sly', 'surprised', 'worried', 'happy', 'smug', 'sad', 'annoyed'];

export const CastSheet: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#efe7da'}}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        {DW_CAST.map((w, i) => (
          <g key={w} transform={`translate(${80 + (i % 13) * 147} ${i < 13 ? 480 : 1010}) scale(0.26)`}>
            <Character who={w} expr={f === 2 ? EXPRS[i % EXPRS.length] : 'neutral'} back={f === 1 && i % 2 === 0} side={f === 1 && i % 2 === 1 ? 1 : undefined} walk={f === 1 && i % 2 === 1 ? 1 : undefined} />
            <text y={64} textAnchor="middle" fontSize={60} fontFamily="sans-serif" fill="#333">{w}</text>
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};
