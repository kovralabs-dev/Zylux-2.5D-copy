import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Character, Expr, Who} from './Character';

/* Foglio di controllo dei personaggi (composition "char-sheet"): pose intere, camminata ed espressioni. */
const EXPRS: Expr[] = ['neutral', 'sleepy', 'surprised', 'sly', 'happy', 'annoyed', 'excited', 'worried'];
const CAST: Who[] = ['gaia', 'darwin', 'nora', 'neuro', 'max', 'worsley'];

export const CharSheet: React.FC = () => (
  <AbsoluteFill style={{background: '#efe7da'}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      {CAST.map((w, i) => (
        <g key={w} transform={`translate(${100 + i * 176} 720) scale(0.36)`}>
          <Character who={w} expr={i % 2 ? 'happy' : 'neutral'} walk={i === 0 ? 0.9 : undefined} />
        </g>
      ))}
      {[0, 1, 2, 3].map((k) => (
        <g key={k} transform={`translate(${130 + k * 260} 1180) scale(0.42)`}>
          <Character who="gaia" expr="neutral" walk={(k * Math.PI) / 2} look={0.6} />
        </g>
      ))}
      {EXPRS.map((e, i) => (
        <g key={e} transform={`translate(${120 + (i % 4) * 280} ${1400 + Math.floor(i / 4) * 300}) scale(0.5)`}>
          <Character who={(['gaia', 'darwin', 'neuro', 'nora'] as Who[])[i % 4]} expr={e} bodyless />
          <text y={160} textAnchor="middle" fontSize={44} fontFamily="sans-serif" fill="#333">{e}</text>
        </g>
      ))}
    </svg>
  </AbsoluteFill>
);
