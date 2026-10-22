import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Character, Expr} from './Character';

/* Foglio di controllo dei personaggi (solo per verifica visiva). */
const EXPRS: Expr[] = ['neutral', 'sleepy', 'surprised', 'sly', 'happy', 'annoyed', 'excited', 'worried', 'asleep', 'rem'];

export const CharSheet: React.FC = () => (
  <AbsoluteFill style={{background: '#efe7da'}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <g transform="translate(270 900) scale(0.85)"><Character who="max" expr="neutral" armR={10} /></g>
      <g transform="translate(800 900) scale(0.85)"><Character who="worsley" expr="sly" look={1} /></g>
      <g transform="translate(270 1150) scale(0.5)"><Character who="max" expr="excited" xray eyeGlow={1} armL={130} armR={130} /></g>
      {EXPRS.map((e, i) => (
        <g key={e} transform={`translate(${110 + (i % 5) * 215} ${1380 + Math.floor(i / 5) * 300}) scale(0.5)`}>
          <Character who={i % 2 ? 'worsley' : 'max'} expr={e} bodyless look={e === 'rem' ? 1 : 0} />
          <text y={140} textAnchor="middle" fontSize={44} fontFamily="sans-serif" fill="#333">{e}</text>
        </g>
      ))}
    </svg>
  </AbsoluteFill>
);
