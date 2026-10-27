import React from 'react';
import {FONT_CAPTION} from '../../lib/fonts';
import {ramp, useT} from '../../lib/kit';
import {WORDS, Word} from './timeline';

/* "Napoleon and the Bunnies" – Sottotitoli della guida: 1–3 parole per volta, parola per parola, Montserrat ExtraBold bianco
 * con contorno nero spesso e leggera ombra, centrati a circa il 60% dell'altezza. Niente parole orfane. */

type Chunk = {words: Word[]; start: number; end: number};

const display = (w: string) => w.replace(/["“”…]/g, '').replace(/[.,:;]+$/, '');

const CHUNKS: Chunk[] = (() => {
  // frasi brevi: si spezza su punteggiatura
  const phrases: Word[][] = [];
  let cur: Word[] = [];
  WORDS.forEach((w) => {
    cur.push(w);
    if (/[.,:;?!…"]$/.test(w.t)) {
      phrases.push(cur);
      cur = [];
    }
  });
  if (cur.length) phrases.push(cur);
  const groups: Word[][] = [];
  for (const p of phrases) {
    if (p.length <= 3) {
      groups.push(p);
      continue;
    }
    // blocchi da 3; se ne resterebbe 1 da solo, gli ultimi diventano 2 + 2; i nomi lunghi stanno da soli
    let i = 0;
    while (i < p.length) {
      const left = p.length - i;
      let n = left === 4 ? 2 : Math.min(3, left);
      while (n > 1 && p.slice(i, i + n).map((w) => display(w.t)).join(' ').length > 20) n--;
      groups.push(p.slice(i, i + n));
      i += n;
    }
  }
  return groups.map((g, i) => {
    const next = groups[i + 1];
    const end = Math.min(g[g.length - 1].e + 0.45, next ? next[0].s - 0.02 : Infinity);
    return {words: g, start: g[0].s - 0.04, end};
  });
})();

export const Captions: React.FC = () => {
  const t = useT();
  const chunk = CHUNKS.find((c) => t >= c.start && t < c.end);
  if (!chunk) return null;
  const pop = ramp(t, chunk.start, chunk.start + 0.13, 'back.out(2.5)');
  const text = chunk.words.map((w) => display(w.t)).join(' ');
  const size = Math.min(text.length > 16 ? 76 : 88, 980 / (text.length * 0.62));
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
      <g transform={`translate(540 1180) scale(${0.82 + 0.18 * pop})`} opacity={Math.min(1, pop * 1.5)}>
        <text
          x={0}
          y={0}
          textAnchor="middle"
          fontFamily={FONT_CAPTION}
          fontWeight={800}
          fontSize={size}
          fill="#000"
          opacity={0.45}
          transform="translate(5 8)"
          stroke="#000"
          strokeWidth={16}
          strokeLinejoin="round"
        >
          {text}
        </text>
        <text x={0} y={0} textAnchor="middle" fontFamily={FONT_CAPTION} fontWeight={800} fontSize={size} fill="#ffffff" stroke="#000" strokeWidth={15} strokeLinejoin="round" paintOrder="stroke">
          {chunk.words.map((w, i) => (
            <tspan key={i} fill={t >= w.s - 0.02 ? '#ffffff' : '#e8e8e8'}>
              {(i ? ' ' : '') + display(w.t)}
            </tspan>
          ))}
        </text>
      </g>
    </svg>
  );
};
