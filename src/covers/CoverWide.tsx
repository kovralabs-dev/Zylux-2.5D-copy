import React from 'react';
import {AbsoluteFill, getInputProps, staticFile} from 'remotion';
import {Character, Expr, Who} from '../lib/Character';
import {FONT_TITLE} from '../lib/fonts';
import {Pig} from '../lib/Animals';
import {Emu} from '../lib/Emu';
import {Rabbit} from '../lib/Rabbit';
import {EarJar, WoodBucket} from '../lib/propsDumb';
import {Briefcase, Photo, Stamp, WarMap} from '../lib/propsWW2';

/* =====================================================================
 * COPERTINE 16:9 (1920×1080) dei video lunghi: stesso stile delle copertine degli Short
 * (titolo enorme su due righe, riga 1 bianca e riga 2 ciano #00eaff, Luckiest Guy con contorno scuro e ombra,
 * personaggio grande con espressione forte, scena ricca e luminosa).
 * ===================================================================== */

const TITLE_COLOR = '#00eaff';
const INK = '#1c0e06';

export const CoverTitleWide: React.FC<{l1: string; l2: string; y?: number; rot?: number; x?: number; maxW?: number}> = ({l1, l2, y = 200, rot = -2, x = 960, maxW = 1800}) => {
  const fit = (txt: string, base: number) => Math.min(base, maxW / (txt.length * 0.6));
  const s1 = fit(l1, 170);
  const s2 = fit(l2, 200);
  const line = (txt: string, size: number, yy: number, fill: string) => (
    <g>
      <text x={x} y={yy + 12} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={size} fill="#000" opacity={0.45} stroke="#000" strokeWidth={size * 0.2} strokeLinejoin="round" transform="translate(8 0)">
        {txt}
      </text>
      <text x={x} y={yy} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={size} fill={fill} stroke={INK} strokeWidth={size * 0.17} strokeLinejoin="round" paintOrder="stroke">
        {txt}
      </text>
      <text x={x} y={yy} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={size} fill="url(#titleShineW)" opacity={0.35}>
        {txt}
      </text>
    </g>
  );
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="titleShineW" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="45%" stopColor="#ffffff" stopOpacity={0} />
        </linearGradient>
      </defs>
      <g transform={`rotate(${rot} ${x} ${y + 100})`}>
        {line(l1, s1, y, '#ffffff')}
        {line(l2, s2, y + s2 * 0.88 + 14, (getInputProps().titleColor as string) ?? TITLE_COLOR)}
      </g>
    </svg>
  );
};

const Big: React.FC<{who: Who; x: number; y: number; s: number; expr: Expr; look?: number; lookY?: number; tilt?: number; armL?: number; armR?: number; rot?: number; pale?: number}> = ({
  who, x, y, s, expr, look, lookY, tilt, armL, armR, rot = 0, pale,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot} 0 -320)`}>
    <Character who={who} expr={expr} look={look} lookY={lookY} tilt={tilt} armL={armL} armR={armR} pale={pale} />
  </g>
);

/** "THE DEAD MAN WHO FOOLED HITLER" — Hitler sconvolto, la valigetta "TOP SECRET" e la foto di Major Martin. */
export const CoverMincemeat: React.FC = () => (
  <AbsoluteFill style={{background: '#2a1a10'}}>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
      <defs>
        <radialGradient id="cmglow" cx="0.5" cy="0.35" r="0.75">
          <stop offset="0%" stopColor="#ffd98a" stopOpacity={0.9} />
          <stop offset="55%" stopColor="#c47a3a" stopOpacity={0.35} />
          <stop offset="100%" stopColor="#2a1a10" stopOpacity={0} />
        </radialGradient>
        <filter id="cmblur">
          <feGaussianBlur stdDeviation={5} />
        </filter>
      </defs>
      <rect width={1920} height={1080} fill="#6a7a5e" />
      <rect y={760} width={1920} height={320} fill="#7a4a2a" />
      <g filter="url(#cmblur)" opacity={0.85}>
        <g transform="translate(560 120) scale(0.8)">
          <WarMap id="cmmap" glow={{sicily: 1, sardinia: 1}} />
        </g>
      </g>
      <rect width={1920} height={1080} fill="url(#cmglow)" />
      {/* raggiera luminosa dietro Hitler */}
      <g transform="translate(520 640)" opacity={0.55}>
        {Array.from({length: 18}, (_, i) => {
          const a0 = (i / 18) * Math.PI * 2;
          const a1 = a0 + Math.PI / 18;
          return <path key={i} d={`M 0 0 L ${Math.cos(a0) * 1400} ${Math.sin(a0) * 1400} L ${Math.cos(a1) * 1400} ${Math.sin(a1) * 1400} Z`} fill="#ffcf6a" />;
        })}
      </g>
      <circle cx={520} cy={640} r={420} fill="#ffe7a8" opacity={0.35} />
      {/* la valigetta aperta con le lettere segrete e la foto di Major Martin */}
      <g transform="translate(1450 930) scale(1.05) rotate(4)">
        <Briefcase x={0} y={0} s={1} open={1} chain={1} wet />
      </g>
      <g transform="translate(1560 560) rotate(8)">
        <Photo w={260} h={320} id="cmph">
          <rect width={260} height={320} fill="#8d877c" />
          <g transform="translate(130 470) scale(0.48)">
            <Character who="martin" expr="neutral" />
          </g>
        </Photo>
        <Stamp text="DECEASED" x={0} y={40} p={1} size={64} rot={-14} />
      </g>
      {/* Hitler sconvolto */}
      <Big who="hitler" x={520} y={1640} s={1.65} expr="surprised" look={0.9} lookY={0.2} armL={150} armR={60} tilt={-6} />
    </svg>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(10,4,0,0.55) 0%, rgba(10,4,0,0) 38%)'}} />
    <AbsoluteFill style={{backgroundImage: `url(${staticFile('assets/fx/grain.png')})`, mixBlendMode: 'overlay', opacity: 0.16}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 75% at 50% 52%, transparent 60%, rgba(10,4,0,0.55) 100%)'}} />
    <CoverTitleWide l1="THE DEAD MAN" l2="WHO FOOLED HITLER" y={170} rot={-2} />
  </AbsoluteFill>
);

/** "6 WARS SO DUMB THEY SOUND FAKE" — Napoleone in fuga dai conigli, l'emù col cappello rubato, il maiale nero, l'orecchio
 *  in barattolo e il secchio: i protagonisti delle sei guerre su una raggiera luminosa. */
export const CoverDumbWars: React.FC = () => (
  <AbsoluteFill style={{background: '#1d4f7a'}}>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
      <defs>
        <radialGradient id="dwglow" cx="0.5" cy="0.62" r="0.7">
          <stop offset="0%" stopColor="#fff2b8" stopOpacity={1} />
          <stop offset="45%" stopColor="#ffc861" stopOpacity={0.75} />
          <stop offset="100%" stopColor="#1d4f7a" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={1920} height={1080} fill="#2f7fb8" />
      <g transform="translate(960 700)" opacity={0.5}>
        {Array.from({length: 20}, (_, i) => {
          const a0 = (i / 20) * Math.PI * 2;
          const a1 = a0 + Math.PI / 20;
          return <path key={i} d={`M 0 0 L ${Math.cos(a0) * 1600} ${Math.sin(a0) * 1600} L ${Math.cos(a1) * 1600} ${Math.sin(a1) * 1600} Z`} fill="#ffe08a" />;
        })}
      </g>
      <rect width={1920} height={1080} fill="url(#dwglow)" />
      <path d="M 0 930 Q 960 880 1920 930 L 1920 1080 L 0 1080 Z" fill="#7aa452" />
      {/* il secchio e l'orecchio in barattolo */}
      <g transform="translate(560 1000) rotate(-8)"><WoodBucket x={0} y={0} s={0.9} /></g>
      <g transform="translate(1390 1010)"><EarJar x={0} y={0} s={0.8} t={0} label="" glow={0.6} /></g>
      {/* l'emù con il cappello rubato */}
      <g transform="translate(300 1060) scale(0.92)"><Emu t={0.3} expr="smug" hat={1} head="front" turn={1} seed={4} /></g>
      {/* il maiale nero di San Juan */}
      <g transform="translate(1600 1060) scale(-1.05 1.05)"><Pig fur="black" expr="happy" t={0} /></g>
      {/* Napoleone terrorizzato, inseguito dai conigli */}
      <Big who="napoleon" x={960} y={1500} s={1.22} expr="surprised" look={-0.9} lookY={0.3} armL={150} armR={130} tilt={6} />
      {[{x: 640, y: 1080, s: 0.55, f: 'white'}, {x: 780, y: 1060, s: 0.48, f: 'brown'}, {x: 1180, y: 1075, s: 0.55, f: 'grey'}, {x: 1300, y: 1050, s: 0.45, f: 'cream'}].map((b, i) => (
        <g key={i} transform={`translate(${b.x} ${b.y}) scale(${(i < 2 ? 1 : -1) * b.s} ${b.s})`}>
          <Rabbit t={0.4 + i * 0.2} phase={0.25 + i * 0.1} fur={b.f as 'white'} expr="angry" seed={i + 3} />
        </g>
      ))}
    </svg>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(5,10,30,0.55) 0%, rgba(5,10,30,0) 40%)'}} />
    <AbsoluteFill style={{backgroundImage: `url(${staticFile('assets/fx/grain.png')})`, mixBlendMode: 'overlay', opacity: 0.12}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 75% at 50% 52%, transparent 62%, rgba(5,10,30,0.5) 100%)'}} />
    <CoverTitleWide l1="6 WARS SO DUMB" l2="THEY SOUND FAKE" y={170} rot={-2} />
  </AbsoluteFill>
);
