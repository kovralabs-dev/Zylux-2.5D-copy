import React from 'react';
import {OUT} from '../../lib/Character';
import {FONT_HAND, FONT_MARKER, FONT_PRINT, FONT_TYPE} from '../../lib/fonts';
import {clamp, ramp, rand} from '../../lib/kit';

/* Piccoli disegni condivisi dalle inquadrature (nuvolette, schizzi a matita, icone, parrucca…). */

/** Nuvoletta del pensiero (centro x, y; raggio r) che si gonfia con p. */
export const ThoughtBubble: React.FC<{x: number; y: number; r?: number; p: number; from?: {x: number; y: number}; children?: React.ReactNode; tone?: string}> = ({x, y, r = 220, p, from, children, tone = '#fffaf0'}) => {
  if (p <= 0) return null;
  const k = ramp(p, 0, 1, 'back.out(1.8)');
  const puffs = 11;
  return (
    <g>
      {from &&
        [0.25, 0.5, 0.72].map((q, i) => (
          <circle key={i} cx={from.x + (x - from.x) * q} cy={from.y + (y + r * 0.7 - from.y) * q} r={(10 + i * 9) * k} fill={tone} stroke={OUT} strokeWidth={5} />
        ))}
      <g transform={`translate(${x} ${y}) scale(${k})`}>
        {Array.from({length: puffs}, (_, i) => {
          const a = (i / puffs) * Math.PI * 2;
          return <circle key={i} cx={Math.cos(a) * r * 0.86} cy={Math.sin(a) * r * 0.62} r={r * 0.32} fill={tone} stroke={OUT} strokeWidth={6} />;
        })}
        <ellipse rx={r * 0.95} ry={r * 0.7} fill={tone} />
        <g>{children}</g>
      </g>
    </g>
  );
};

/** Tratto "disegnato a matita" che si traccia con p (pathLength normalizzato). */
export const Draw: React.FC<{d: string; p: number; color?: string; w?: number; fill?: string}> = ({d, p, color = '#3a3430', w = 6, fill}) => {
  if (p <= 0) return null;
  return (
    <g>
      {fill && p >= 1 && <path d={d} fill={fill} stroke="none" opacity={0.5} />}
      <path d={d} pathLength={1} strokeDasharray={`${clamp(p, 0, 1)} 1`} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

/** Punto interrogativo gigante scritto col gesso/pennarello. */
export const BigQ: React.FC<{x: number; y: number; p: number; s?: number; color?: string; rot?: number}> = ({x, y, p, s = 1, color = '#fffaf0', rot = 8}) =>
  p <= 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * ramp(p, 0, 1, 'back.out(3)')})`}>
      <text x={0} y={0} textAnchor="middle" fontFamily={FONT_MARKER} fontSize={260} fill={color} stroke={OUT} strokeWidth={10} paintOrder="stroke">?</text>
    </g>
  );

/** Parrucca da avvocato (barrister) in coordinate della testa (centro 0,0, raggio 165). */
export const BarristerWig: React.FC<{o?: number}> = ({o = 1}) => (
  <g opacity={o}>
    <path d="M -175 30 C -195 -150 -90 -215 0 -212 C 90 -215 195 -150 175 30 C 150 -80 110 -120 0 -124 C -110 -120 -150 -80 -175 30 Z" fill="#f2efe6" stroke={OUT} strokeWidth={9} strokeLinejoin="round" />
    {[-150, -100, -50, 0, 50, 100, 150].map((x, i) => (
      <circle key={i} cx={x} cy={-150 - Math.cos((x / 150) * 1.2) * 46} r={28} fill="#f2efe6" stroke={OUT} strokeWidth={6} />
    ))}
    {[-1, 1].map((sd) => (
      <g key={sd}>
        {[0, 1, 2].map((k) => <ellipse key={k} cx={sd * 182} cy={-10 + k * 56} rx={30} ry={26} fill="#f2efe6" stroke={OUT} strokeWidth={6} />)}
      </g>
    ))}
  </g>
);

/** Berretto da ufficiale di marina (si sovrappone ai capelli). */
export const NavyCap: React.FC<{o?: number}> = ({o = 1}) => (
  <g opacity={o}>
    <path d="M -178 -150 C -196 -232 -104 -268 0 -268 C 104 -268 196 -232 178 -150 Z" fill="#15151b" stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
    <path d="M -170 -160 Q 0 -138 170 -160 L 166 -118 Q 0 -98 -166 -118 Z" fill="#15151b" stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
    <path d="M -142 -118 Q 0 -94 142 -118 Q 124 -76 0 -70 Q -124 -76 -142 -118 Z" fill="#141414" stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
    <ellipse cx={0} cy={-168} rx={30} ry={24} fill="#e2b84a" stroke={OUT} strokeWidth={5} />
  </g>
);

/** Icona aereo (vista dall'alto). */
export const PlaneIcon: React.FC<{s?: number; color?: string}> = ({s = 1, color = '#c9cbc0'}) => (
  <g transform={`scale(${s})`}>
    <path d="M 0 -80 Q 10 -80 12 -60 L 14 -20 L 90 10 L 90 26 L 14 10 L 10 56 L 34 72 L 34 82 L 0 74 L -34 82 L -34 72 L -10 56 L -14 10 L -90 26 L -90 10 L -14 -20 L -12 -60 Q -10 -80 0 -80 Z" fill={color} stroke={OUT} strokeWidth={5} strokeLinejoin="round" />
  </g>
);

/** Sagoma di spia (cappello e impermeabile) come pedina/icona. */
export const SpyIcon: React.FC<{s?: number; color?: string; eyes?: boolean}> = ({s = 1, color = '#2a2420', eyes = true}) => (
  <g transform={`scale(${s})`}>
    <path d="M -40 0 L -30 -90 Q -30 -110 0 -112 Q 30 -110 30 -90 L 40 0 Z" fill={color} stroke={OUT} strokeWidth={5} strokeLinejoin="round" />
    <circle cx={0} cy={-128} r={24} fill={color} stroke={OUT} strokeWidth={5} />
    <ellipse cx={0} cy={-142} rx={46} ry={10} fill={color} stroke={OUT} strokeWidth={5} />
    <path d="M -24 -142 C -24 -176 24 -176 24 -142 Z" fill={color} stroke={OUT} strokeWidth={5} />
    {eyes && (
      <g>
        <circle cx={-9} cy={-128} r={4} fill="#ffe48a" />
        <circle cx={9} cy={-128} r={4} fill="#ffe48a" />
      </g>
    )}
  </g>
);

/** Carta da gioco (fronte: children; retro: scritta). flip 0..1 */
export const PlayingCard: React.FC<{x: number; y: number; w?: number; h?: number; flip: number; front: React.ReactNode; backText: string; rot?: number}> = ({x, y, w = 360, h = 520, flip, front, backText, rot = 0}) => {
  const sx = Math.cos(clamp(flip, 0, 1) * Math.PI);
  const back = sx < 0;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${Math.max(0.02, Math.abs(sx))} 1)`}>
      <rect x={-w / 2 + 10} y={-h / 2 + 14} width={w} height={h} rx={26} fill="#000" opacity={0.3} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={26} fill={back ? '#8e1b1b' : '#fffaf0'} stroke={OUT} strokeWidth={7} />
      {back ? (
        <g>
          <rect x={-w / 2 + 22} y={-h / 2 + 22} width={w - 44} height={h - 44} rx={16} fill="none" stroke="#e2b84a" strokeWidth={5} />
          {Array.from({length: 6}, (_, i) => <path key={i} d={`M ${-w / 2 + 40} ${-h / 2 + 60 + i * 76} L ${w / 2 - 40} ${-h / 2 + 60 + i * 76}`} stroke="#a3201a" strokeWidth={14} />)}
          <rect x={-w * 0.42} y={-56} width={w * 0.84} height={112} fill="#fffaf0" stroke={OUT} strokeWidth={5} />
          <text x={0} y={30} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={Math.min(96, (w * 0.8) / (backText.length * 0.55))} fill="#8e1b1b" letterSpacing={6}>{backText}</text>
        </g>
      ) : (
        front
      )}
    </g>
  );
};

/** Pila di polvere / sbuffo (cerchi che si allargano e svaniscono). */
export const DustPuff: React.FC<{x: number; y: number; p: number; s?: number; color?: string; seed?: number}> = ({x, y, p, s = 1, color = '#d9c8a4', seed = 3}) => {
  if (p <= 0 || p >= 1) return null;
  const r = rand(seed);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {Array.from({length: 12}, (_, i) => {
        const a = r() * Math.PI * 2;
        const d = 40 + r() * 160;
        return <circle key={i} cx={Math.cos(a) * d * ramp(p, 0, 1, 'power2.out')} cy={Math.sin(a) * d * 0.6 * ramp(p, 0, 1, 'power2.out') - p * 40} r={(30 + r() * 50) * (0.5 + p)} fill={color} opacity={(1 - p) * 0.75} />;
      })}
    </g>
  );
};

/** Righe dattiloscritte "sfocate" (testo illeggibile di contorno, per non inventare contenuti). */
export const BlurLines: React.FC<{x: number; y: number; w: number; n: number; gap?: number; seed?: number; color?: string}> = ({x, y, w, n, gap = 44, seed = 1, color = '#8a7a62'}) => {
  const r = rand(seed);
  return (
    <g>
      {Array.from({length: n}, (_, i) => {
        let xx = x;
        const segs: React.ReactNode[] = [];
        const lw = w * (0.6 + r() * 0.4);
        while (xx < x + lw) {
          const sw = 20 + r() * 70;
          segs.push(<rect key={xx} x={xx} y={y + i * gap} width={Math.min(sw, x + lw - xx)} height={12} rx={4} fill={color} opacity={0.75} />);
          xx += sw + 14;
        }
        return <g key={i}>{segs}</g>;
      })}
    </g>
  );
};

/** Barella con lenzuolo (sagoma coperta: discreta). */
export const SheetBody: React.FC<{x: number; y: number; s?: number; pale?: boolean}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-330} y={-6} width={660} height={22} rx={8} fill="#8a979c" stroke={OUT} strokeWidth={6} />
    <path d="M -320 -6 C -320 -70 -260 -90 -210 -86 C -170 -120 -110 -110 -90 -80 L 220 -70 Q 300 -66 320 -6 Z" fill="#f4f1ea" stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
    <path d="M -90 -80 Q 40 -60 200 -66" stroke="#d9d4c8" strokeWidth={6} fill="none" />
  </g>
);

/** Testo scritto a mano su carta (gesso o penna), con comparsa progressiva. */
export const HandText: React.FC<{x: number; y: number; text: string; p: number; size?: number; color?: string; anchor?: 'start' | 'middle'; rot?: number; font?: string}> = ({x, y, text, p, size = 60, color = '#1f3a7a', anchor = 'middle', rot = 0, font = FONT_HAND}) =>
  p <= 0 ? null : (
    <text x={x} y={y} textAnchor={anchor} fontFamily={font} fontSize={size} fill={color} transform={`rotate(${rot} ${x} ${y})`}>
      {text.slice(0, Math.ceil(text.length * clamp(p, 0, 1)))}
    </text>
  );

/** Riga dattiloscritta con comparsa a scatti (macchina da scrivere). */
export const TypeLine: React.FC<{x: number; y: number; text: string; p: number; size?: number; color?: string; anchor?: 'start' | 'middle'}> = ({x, y, text, p, size = 40, color = '#2a2420', anchor = 'start'}) =>
  p <= 0 ? null : (
    <text x={x} y={y} textAnchor={anchor} fontFamily={FONT_TYPE} fontSize={size} fill={color}>
      {text.slice(0, Math.floor(text.length * clamp(p, 0, 1)))}
    </text>
  );

/** Cerchio rosso tracciato a mano attorno a qualcosa. */
export const RedCircle: React.FC<{x: number; y: number; rx: number; ry: number; p: number; w?: number; color?: string}> = ({x, y, rx, ry, p, w = 10, color = '#c0303a'}) => (
  <Draw d={`M ${x + rx} ${y} C ${x + rx} ${y - ry * 1.1} ${x - rx * 1.05} ${y - ry * 1.05} ${x - rx} ${y} C ${x - rx} ${y + ry * 1.1} ${x + rx * 1.1} ${y + ry} ${x + rx * 0.95} ${y - ry * 0.25}`} p={p} color={color} w={w} />
);

/** Lampi rossi (esplosioni lontane) sull'orizzonte. */
export const HorizonFlashes: React.FC<{x: number; y: number; w: number; t: number; at: number; n?: number}> = ({x, y, w, t, at, n = 5}) => {
  if (t < at) return null;
  const r = rand(12);
  return (
    <g>
      {Array.from({length: n}, (_, i) => {
        const t0 = at + i * 0.18 + r() * 0.1;
        const xx = x + r() * w;
        const k = t < t0 ? 0 : Math.exp(-(t - t0) * 4);
        return <ellipse key={i} cx={xx} cy={y} rx={160 * k + 20} ry={70 * k + 10} fill="#ff6a2a" opacity={k * 0.8} />;
      })}
    </g>
  );
};
