import React from 'react';
import {OUT} from '../../lib/Character';
import {FONT_PRINT, FONT_TITLE} from '../../lib/fonts';
import {camAt, clamp, rand, ramp} from '../../lib/kit';
import {BigNumber} from '../../lib/propsDumb';
import {Shot16, spring} from './kit';

/* Cartello del numero di ogni storia ("Number six. The War of Jenkins' Ear."): un'insegna di legno appesa a due corde
 * che cala dall'alto (transizione "rank") e dondola; il numero sbatte sopra, il titolo compare parola per parola,
 * l'icona della guerra rimbalza accanto. Sfondo: raggi di luce che girano piano. */
export const RankCard: React.FC<{t: number; start: number; numAt: number; titleAt: number; n: string; title: string; years: string; icon: React.ReactNode; tone?: string; extra?: React.ReactNode}> = ({
  t, start, numAt, titleAt, n, title, years, icon, tone = '#1f2a44', extra,
}) => {
  const swing = Math.sin((t - start) * 5.5) * 6 * Math.exp(-(t - start) * 1.6);
  const num = ramp(t, numAt - 0.05, numAt + 0.7);
  const words = title.split(' ');
  const ico = spring(t, titleAt + 0.25, 0.5);
  const camFn = (tt: number) => camAt(tt, [[start, {x: 960, y: 560, z: 1.0}], [start + 3, {x: 960, y: 540, z: 1.07}, 'sine.inOut']]);
  const r = rand(n.charCodeAt(0));
  return (
    <Shot16
      id={`rank${n}`}
      t={t}
      camFn={camFn}
      bg={tone}
      hand={0.3}
      layers={[
        {
          depth: 0.7,
          node: (
            <g>
              <rect x={-800} y={-600} width={3600} height={2400} fill={tone} />
              <g transform={`translate(960 560) rotate(${t * 6})`}>
                {Array.from({length: 14}, (_, i) => <path key={i} d={`M 0 0 L ${Math.cos((i / 14) * Math.PI * 2) * 2200} ${Math.sin((i / 14) * Math.PI * 2) * 2200} L ${Math.cos((i / 14 + 0.035) * Math.PI * 2) * 2200} ${Math.sin((i / 14 + 0.035) * Math.PI * 2) * 2200} Z`} fill="#ffffff" opacity={0.05} />)}
              </g>
              {Array.from({length: 24}, (_, i) => <circle key={i} cx={r() * 1920} cy={(r() * 1080 + t * 20) % 1080} r={2 + r() * 3} fill="#fff1c4" opacity={0.3} />)}
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g transform={`translate(960 40) rotate(${swing})`}>
              {/* corde */}
              <path d="M -520 -100 L -480 250 M 520 -100 L 480 250" stroke="#b8a47a" strokeWidth={10} />
              {/* insegna di legno */}
              <rect x={-640} y={240} width={1280} height={600} rx={30} fill="#000" opacity={0.35} transform="translate(16 22)" />
              <rect x={-640} y={240} width={1280} height={600} rx={30} fill="#a8774a" stroke={OUT} strokeWidth={14} />
              {Array.from({length: 7}, (_, i) => <path key={i} d={`M -620 ${300 + i * 80} Q 0 ${290 + i * 80 + (i % 2) * 14} 620 ${300 + i * 80}`} stroke="#8a5e36" strokeWidth={5} fill="none" opacity={0.7} />)}
              {[[-600, 280], [600, 280], [-600, 800], [600, 800]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={14} fill="#4a4448" stroke={OUT} strokeWidth={4} />)}
              <rect x={-600} y={280} width={1200} height={520} rx={20} fill="none" stroke="#7a5030" strokeWidth={8} />
              <text x={-330} y={380} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={54} fill="#fbf0d4" letterSpacing={10} opacity={clamp(num * 3)}>NUMBER</text>
              <g transform="translate(-330 560)">
                <BigNumber n={n} k={num} size={300} />
              </g>
              {/* titolo parola per parola */}
              <g transform="translate(180 470)">
                {(() => {
                  const lines: string[][] = [[]];
                  words.forEach((w) => {
                    const cur = lines[lines.length - 1];
                    if ([...cur, w].join(' ').length > 13 && cur.length) lines.push([w]);
                    else cur.push(w);
                  });
                  let wi = 0;
                  return lines.map((ln, li) => (
                    <text key={li} x={0} y={li * 104} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={lines.length > 2 ? 84 : 96} fill="#fbf6ea" stroke={OUT} strokeWidth={12} paintOrder="stroke">
                      {ln.map((w) => {
                        const k = spring(t, titleAt + wi++ * 0.12, 0.3);
                        return <tspan key={w + wi} opacity={clamp(k * 2)} dy={0}>{`${w} `}</tspan>;
                      })}
                    </text>
                  ));
                })()}
              </g>
              <text x={180} y={770} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={44} fill="#4a2a14" letterSpacing={8} opacity={ramp(t, titleAt + 0.5, titleAt + 0.9)}>{years}</text>
              <g transform={`translate(560 760) scale(${ico}) rotate(${Math.sin(t * 3) * 6})`}>{icon}</g>
              {extra}
            </g>
          ),
        },
      ]}
    />
  );
};
