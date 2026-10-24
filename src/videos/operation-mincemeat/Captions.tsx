import React from 'react';
import {FONT_CAPTION} from '../../lib/fonts';
import {ramp, useT} from '../../lib/kit';
import {NO_CAPTIONS} from './cues';
import {WORDS, Word} from './timeline';

/* Sottotitoli del video lungo (16:9): Montserrat ExtraBold bianco con contorno nero spesso, in basso al centro.
 * Blocchi brevi (max 5 parole / ~30 caratteri) spezzati sulla punteggiatura, niente parole orfane;
 * parola per parola: le parole già dette sono piene, quelle che arrivano sono più tenui. */

type Chunk = {words: Word[]; start: number; end: number};

const display = (w: string) => w.replace(/["“”…]/g, '').replace(/[.,:;]+$/, '');
const len = (ws: Word[]) => ws.map((w) => display(w.t)).join(' ').length;

const CHUNKS: Chunk[] = (() => {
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
    if (p.length <= 5 && len(p) <= 32) {
      groups.push(p);
      continue;
    }
    // divide la frase in blocchi equilibrati (nessun blocco di una sola parola se evitabile)
    const n = Math.max(Math.ceil(p.length / 5), Math.ceil(len(p) / 30));
    const per = Math.ceil(p.length / n);
    let i = 0;
    while (i < p.length) {
      let k = Math.min(per, p.length - i);
      while (k > 1 && len(p.slice(i, i + k)) > 32) k--;
      if (p.length - (i + k) === 1 && k > 2) k--; // niente orfani in fondo
      groups.push(p.slice(i, i + k));
      i += k;
    }
  }
  return groups.map((g, i) => {
    const next = groups[i + 1];
    const end = Math.min(g[g.length - 1].e + 0.5, next ? next[0].s - 0.02 : Infinity);
    return {words: g, start: g[0].s - 0.05, end};
  });
})();

export const Captions: React.FC = () => {
  const t = useT();
  if (NO_CAPTIONS.some(([a, b]) => t >= a && t < b)) return null;
  const chunk = CHUNKS.find((c) => t >= c.start && t < c.end);
  if (!chunk) return null;
  const pop = ramp(t, chunk.start, chunk.start + 0.12, 'back.out(2.2)');
  const text = chunk.words.map((w) => display(w.t)).join(' ');
  const size = Math.min(64, 1500 / (text.length * 0.6));
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
      <g transform={`translate(960 985) scale(${0.9 + 0.1 * pop})`} opacity={Math.min(1, pop * 1.5)}>
        <text x={0} y={0} textAnchor="middle" fontFamily={FONT_CAPTION} fontWeight={800} fontSize={size} fill="#000" opacity={0.45} transform="translate(4 6)" stroke="#000" strokeWidth={13} strokeLinejoin="round">
          {text}
        </text>
        <text x={0} y={0} textAnchor="middle" fontFamily={FONT_CAPTION} fontWeight={800} fontSize={size} stroke="#000" strokeWidth={12} strokeLinejoin="round" paintOrder="stroke">
          {chunk.words.map((w, i) => (
            <tspan key={i} fill="#ffffff" fillOpacity={t >= w.s - 0.03 ? 1 : 0.5}>
              {(i ? ' ' : '') + display(w.t)}
            </tspan>
          ))}
        </text>
      </g>
    </svg>
  );
};
