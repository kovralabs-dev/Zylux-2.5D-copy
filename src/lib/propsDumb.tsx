import React from 'react';
import {OUT} from './Character';
import {FONT_PRINT, FONT_TITLE, FONT_TYPE} from './fonts';
import {clamp, mix, ramp} from './kit';

/* =====================================================================
 * OGGETTI del video lungo "6 Wars So Dumb": l'orecchio (e il barattolo), la benda, la secchia di legno,
 * l'orologio grande, il cronometro, la bilancia, il giornale, la targhetta da museo, la coccarda "#1".
 * ===================================================================== */

const SKIN = '#f2c9a4';

/** Orecchio da cartone (l'unico orecchio del cast: tutti i personaggi sono senza orecchie). Origine al centro. */
export const Ear: React.FC<{x?: number; y?: number; s?: number; rot?: number; flip?: boolean; pale?: boolean}> = ({x = 0, y = 0, s = 1, rot = 0, flip = false, pale = false}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`}>
    <path d="M -10 -70 C 50 -86 76 -30 60 16 C 48 52 20 70 -4 66 C -24 62 -20 40 -6 34 C 14 24 22 0 12 -24 C 4 -44 -20 -44 -28 -34 C -40 -54 -30 -66 -10 -70 Z" fill={pale ? '#e8d2c0' : SKIN} stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
    <path d="M 2 -46 C 30 -50 44 -14 32 14 C 26 30 12 38 4 36" stroke="#d9987a" strokeWidth={8} fill="none" strokeLinecap="round" />
  </g>
);

/** Barattolo di vetro col liquido ambrato e l'orecchio che galleggia (bob in px). */
export const EarJar: React.FC<{x?: number; y?: number; s?: number; t?: number; label?: string; dust?: number; glow?: number}> = ({x = 0, y = 0, s = 1, t = 0, label = 'R. JENKINS — 1731', dust = 0, glow = 0}) => {
  const bob = Math.sin(t * 1.6) * 8;
  const spin = Math.sin(t * 0.9) * 12;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {glow > 0 && <circle cx={0} cy={-150} r={260} fill="#fff1c0" opacity={0.35 * glow} />}
      {/* vetro dietro */}
      <path d="M -110 -300 L 110 -300 Q 130 -280 130 -250 L 130 -20 Q 130 0 110 0 L -110 0 Q -130 0 -130 -20 L -130 -250 Q -130 -280 -110 -300 Z" fill="#cfe6e4" opacity={0.35} />
      {/* liquido */}
      <path d="M -126 -210 Q 0 -196 126 -210 L 126 -22 Q 126 -4 108 -4 L -108 -4 Q -126 -4 -126 -22 Z" fill="#d9a54a" opacity={0.55} />
      <Ear x={0} y={-120 + bob} s={1.25} rot={spin} />
      {/* bollicine */}
      {Array.from({length: 6}, (_, i) => {
        const ph = (t * 0.4 + i / 6) % 1;
        return <circle key={i} cx={-70 + i * 28 + Math.sin(ph * 8 + i) * 6} cy={-20 - ph * 180} r={4 + (i % 3)} fill="#fff6d8" opacity={0.7 * (1 - ph)} />;
      })}
      {/* vetro davanti: riflessi e contorno */}
      <path d="M -110 -300 L 110 -300 Q 130 -280 130 -250 L 130 -20 Q 130 0 110 0 L -110 0 Q -130 0 -130 -20 L -130 -250 Q -130 -280 -110 -300 Z" fill="none" stroke={OUT} strokeWidth={9} />
      <path d="M -96 -270 Q -110 -160 -96 -40" stroke="#ffffff" strokeWidth={14} opacity={0.55} fill="none" strokeLinecap="round" />
      <path d="M 92 -250 Q 100 -200 94 -150" stroke="#ffffff" strokeWidth={8} opacity={0.4} fill="none" strokeLinecap="round" />
      {/* tappo di sughero e spago */}
      <path d="M -96 -300 L 96 -300 L 88 -350 L -88 -350 Z" fill="#b8844e" stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
      <path d="M -112 -298 Q 0 -280 112 -298" stroke="#d9c79c" strokeWidth={10} fill="none" />
      {/* etichetta */}
      {label && (
        <g transform="translate(0 -70) rotate(-3)">
          <rect x={-104} y={-26} width={208} height={52} rx={6} fill="#f3ead2" stroke={OUT} strokeWidth={5} />
          <text x={0} y={9} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={20} fill="#3a2416">{label}</text>
        </g>
      )}
      {/* polvere e ragnatela */}
      {dust > 0 && (
        <g opacity={dust}>
          <path d="M -110 -300 L 110 -300 L 96 -350 L -96 -350 Z" fill="#9a9284" opacity={0.6} />
          <path d="M 90 -350 L 170 -420 M 90 -350 L 180 -360 M 90 -350 L 150 -300 M 120 -376 Q 130 -350 120 -324 M 140 -394 Q 160 -356 140 -312" stroke="#e8e4dc" strokeWidth={3} fill="none" />
          <rect x={-130} y={-300} width={260} height={300} fill="#b8b0a0" opacity={0.25} />
        </g>
      )}
    </g>
  );
};

/** Benda arrotolata intorno alla testa (coordinate della testa di Character: centro 0,0, raggio 165), lato destro (side 1) o sinistro. */
export const HeadBandage: React.FC<{side?: 1 | -1}> = ({side = 1}) => (
  <g transform={`scale(${side} 1)`}>
    {/* fascia che passa sotto il mento e risale sopra la testa (sotto il cappello) */}
    <path d="M 120 -150 Q 190 -40 150 70 Q 110 160 0 168 Q -90 166 -120 120" fill="none" stroke={OUT} strokeWidth={46} strokeLinecap="round" />
    <path d="M 120 -150 Q 190 -40 150 70 Q 110 160 0 168 Q -90 166 -120 120" fill="none" stroke="#f6f2e8" strokeWidth={32} strokeLinecap="round" />
    <path d="M 140 -110 Q 176 -30 146 50" fill="none" stroke="#d9d2c4" strokeWidth={5} />
    {/* tampone sull'orecchio */}
    <ellipse cx={164} cy={-6} rx={48} ry={60} fill="#f6f2e8" stroke={OUT} strokeWidth={8} />
    <path d="M 150 -40 Q 176 -6 156 30" stroke="#d9d2c4" strokeWidth={5} fill="none" />
    <path d="M -116 120 L -160 170 L -126 172 Z M -110 126 L -134 196 L -104 182 Z" fill="#f6f2e8" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
  </g>
);

/** La secchia di legno (doghe, cerchi di ferro, manico di corda). swing = gradi di oscillazione. */
export const WoodBucket: React.FC<{x?: number; y?: number; s?: number; rot?: number; water?: boolean; gold?: number; rope?: number}> = ({x = 0, y = 0, s = 1, rot = 0, water = false, gold = 0, rope = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {rope > 0 && <path d={`M 0 -150 L 0 ${-150 - rope}`} stroke="#b8a47a" strokeWidth={9} />}
    <path d="M -100 -40 Q 0 -150 100 -40" stroke="#6a5a4a" strokeWidth={10} fill="none" />
    <path d="M -96 -40 Q 0 -146 96 -40" stroke="#a8946a" strokeWidth={4} fill="none" />
    <path d="M -96 -40 L 96 -40 L 76 120 Q 0 132 -76 120 Z" fill={gold > 0 ? `rgb(${Math.round(mix(168, 226, gold))},${Math.round(mix(119, 184, gold))},${Math.round(mix(74, 74, gold))})` : '#a8774a'} stroke={OUT} strokeWidth={10} strokeLinejoin="round" />
    {[-56, -18, 18, 56].map((xx) => <path key={xx} d={`M ${xx} -40 L ${xx * 0.8} 124`} stroke="#7a5432" strokeWidth={5} />)}
    <path d="M -100 -12 Q 0 -4 100 -12 M -84 90 Q 0 102 84 90" stroke="#4a4448" strokeWidth={14} fill="none" />
    <ellipse cx={0} cy={-40} rx={96} ry={20} fill={water ? '#6aa6c4' : '#5a3a22'} stroke={OUT} strokeWidth={8} />
    <path d="M -70 0 Q -64 50 -62 100" stroke="#ffffff" strokeWidth={10} opacity={0.18} fill="none" strokeLinecap="round" />
    {gold > 0 && <path d="M -80 -20 L 80 -20" stroke="#fff6c0" strokeWidth={6} opacity={gold * 0.6} />}
  </g>
);

/** Orologio grande da torre/ufficio: h (0..12) e m (0..60). roman = numeri romani. */
export const BigClock: React.FC<{x?: number; y?: number; r?: number; h: number; m: number; face?: string; rim?: string; ticks?: boolean}> = ({x = 0, y = 0, r = 200, h, m, face = '#fbf6ea', rim = '#c9a24a', ticks = true}) => {
  const ma = (m / 60) * 360;
  const ha = ((h % 12) / 12) * 360 + (m / 60) * 30;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r + 26} fill={rim} stroke={OUT} strokeWidth={10} />
      <circle r={r} fill={face} stroke={OUT} strokeWidth={6} />
      {ticks &&
        Array.from({length: 60}, (_, i) => {
          const a = (i / 60) * Math.PI * 2;
          const big = i % 5 === 0;
          return <line key={i} x1={Math.sin(a) * r * (big ? 0.82 : 0.9)} y1={-Math.cos(a) * r * (big ? 0.82 : 0.9)} x2={Math.sin(a) * r * 0.96} y2={-Math.cos(a) * r * 0.96} stroke="#2a2420" strokeWidth={big ? 8 : 3} />;
        })}
      {[12, 3, 6, 9].map((n) => {
        const a = (n / 12) * Math.PI * 2;
        return <text key={n} x={Math.sin(a) * r * 0.66} y={-Math.cos(a) * r * 0.66 + r * 0.09} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={r * 0.24} fill="#2a2420">{n}</text>;
      })}
      <g transform={`rotate(${ha})`}>
        <path d={`M -10 ${r * 0.1} L -6 ${-r * 0.5} L 0 ${-r * 0.58} L 6 ${-r * 0.5} L 10 ${r * 0.1} Z`} fill="#1c1a1e" />
      </g>
      <g transform={`rotate(${ma})`}>
        <path d={`M -6 ${r * 0.14} L -4 ${-r * 0.8} L 0 ${-r * 0.88} L 4 ${-r * 0.8} L 6 ${r * 0.14} Z`} fill="#1c1a1e" />
      </g>
      <circle r={r * 0.06} fill="#c9a24a" stroke={OUT} strokeWidth={4} />
    </g>
  );
};

/** Cronometro da tasca (argento): sec = secondi della lancetta (0..60), min = minuti sul quadrante piccolo. */
export const Stopwatch: React.FC<{x?: number; y?: number; s?: number; sec: number; min?: number; press?: number}> = ({x = 0, y = 0, s = 1, sec, min = 0, press = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-30} y={-290 + press * 16} width={60} height={50} rx={10} fill="#c9ccd0" stroke={OUT} strokeWidth={7} />
    <circle cx={0} cy={-300 + press * 16} r={28} fill="none" stroke="#c9ccd0" strokeWidth={14} />
    <circle cx={0} cy={0} r={250} fill="#d6d9dd" stroke={OUT} strokeWidth={10} />
    <circle cx={0} cy={0} r={220} fill="#fbfaf6" stroke={OUT} strokeWidth={6} />
    {Array.from({length: 60}, (_, i) => {
      const a = (i / 60) * Math.PI * 2;
      const big = i % 5 === 0;
      return <line key={i} x1={Math.sin(a) * (big ? 180 : 196)} y1={-Math.cos(a) * (big ? 180 : 196)} x2={Math.sin(a) * 212} y2={-Math.cos(a) * 212} stroke="#2a2420" strokeWidth={big ? 7 : 3} />;
    })}
    <circle cx={0} cy={80} r={56} fill="#f0ece2" stroke="#2a2420" strokeWidth={4} />
    <text x={0} y={60} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={20} fill="#2a2420">MIN</text>
    <g transform={`translate(0 80) rotate(${(min / 60) * 360})`}>
      <path d="M -4 6 L 0 -46 L 4 6 Z" fill="#b3261e" />
    </g>
    <g transform={`rotate(${(sec / 60) * 360})`}>
      <path d="M -5 40 L -3 -200 L 0 -210 L 3 -200 L 5 40 Z" fill="#b3261e" />
    </g>
    <circle r={14} fill="#b3261e" stroke={OUT} strokeWidth={4} />
    <path d="M -150 -150 Q -80 -200 0 -206" stroke="#ffffff" strokeWidth={14} opacity={0.5} fill="none" strokeLinecap="round" />
  </g>
);

/** Bilancia a due piatti: tilt in gradi (+ = piatto sinistro giù). left/right = contenuto dei piatti (coordinate del piatto). */
export const Balance: React.FC<{x?: number; y?: number; s?: number; tilt: number; left?: React.ReactNode; right?: React.ReactNode}> = ({x = 0, y = 0, s = 1, tilt, left, right}) => {
  const a = (tilt * Math.PI) / 180;
  const L = 420;
  const lx = -Math.cos(a) * L;
  const ly = Math.sin(a) * L;
  const pan = (px: number, py: number, content: React.ReactNode) => (
    <g transform={`translate(${px} ${py})`}>
      <path d="M 0 0 L -150 260 M 0 0 L 150 260" stroke="#8a6a2a" strokeWidth={5} />
      <g transform="translate(0 260)">{content}</g>
      <path d="M -180 260 Q 0 330 180 260 Z" fill="#d4a84a" stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -180 700 L 180 700 L 120 650 L -120 650 Z" fill="#8a5a32" stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
      <rect x={-22} y={-20} width={44} height={680} fill="#c9a24a" stroke={OUT} strokeWidth={8} />
      <path d={`M ${lx} ${ly} L ${-lx} ${-ly}`} stroke={OUT} strokeWidth={30} strokeLinecap="round" />
      <path d={`M ${lx} ${ly} L ${-lx} ${-ly}`} stroke="#d4a84a" strokeWidth={20} strokeLinecap="round" />
      <circle r={30} fill="#d4a84a" stroke={OUT} strokeWidth={8} />
      <path d="M 0 -30 L -18 -90 L 18 -90 Z" fill="#d4a84a" stroke={OUT} strokeWidth={6} />
      {pan(lx, ly, left)}
      {pan(-lx, -ly, right)}
    </g>
  );
};

/** Giornale d'epoca con titolone (headline) e una vignetta disegnata (children, coordinate del riquadro 300×200). */
export const Gazette: React.FC<{w?: number; h?: number; name?: string; headline: string; date?: string; children?: React.ReactNode}> = ({w = 520, h = 680, name = 'THE DAILY QUILL', headline, date = 'LONDON · 1738', children}) => (
  <g>
    <rect x={-w / 2 + 10} y={-h / 2 + 14} width={w} height={h} fill="#000" opacity={0.25} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#efe6cf" stroke={OUT} strokeWidth={6} />
    <text x={0} y={-h / 2 + 70} textAnchor="middle" fontFamily="Special Elite, serif" fontSize={w * 0.085} fill="#1e1a16" letterSpacing={2}>{name}</text>
    <path d={`M ${-w / 2 + 24} ${-h / 2 + 92} L ${w / 2 - 24} ${-h / 2 + 92} M ${-w / 2 + 24} ${-h / 2 + 100} L ${w / 2 - 24} ${-h / 2 + 100}`} stroke="#1e1a16" strokeWidth={3} />
    <text x={0} y={-h / 2 + 124} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={18} fill="#3a3026">{date}</text>
    <text x={0} y={-h / 2 + 220} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={Math.min(w * 0.2, (w * 0.95) / (headline.length * 0.62))} fill="#b3261e">{headline}</text>
    <g transform={`translate(${-w / 2 + 40} ${-h / 2 + 250})`}>
      <rect width={w - 80} height={h * 0.38} fill="#d9cfb4" stroke="#1e1a16" strokeWidth={3} />
      <g transform={`scale(${(w - 80) / 300} ${(h * 0.38) / 200})`}>{children}</g>
    </g>
    {Array.from({length: 6}, (_, i) => <path key={i} d={`M ${-w / 2 + 40} ${h / 2 - 150 + i * 22} L ${w / 2 - 40 - (i % 3) * 40} ${h / 2 - 150 + i * 22}`} stroke="#8a7e6a" strokeWidth={6} />)}
  </g>
);

/** Targhetta d'ottone da museo. */
export const Plaque: React.FC<{x?: number; y?: number; w?: number; text: string; sub?: string; s?: number}> = ({x = 0, y = 0, w = 420, text, sub, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-w / 2} y={-46} width={w} height={sub ? 110 : 92} rx={10} fill="#c9a24a" stroke={OUT} strokeWidth={6} />
    <rect x={-w / 2 + 10} y={-36} width={w - 20} height={sub ? 90 : 72} rx={6} fill="none" stroke="#8a6a1e" strokeWidth={3} />
    <text x={0} y={sub ? -2 : 10} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={Math.min(40, (w * 0.9) / (text.length * 0.55))} fill="#3a2416" letterSpacing={2}>{text}</text>
    {sub && <text x={0} y={40} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={Math.min(24, (w * 0.9) / (sub.length * 0.6))} fill="#4a3416">{sub}</text>}
    {[-w / 2 + 18, w / 2 - 18].map((cx) => <circle key={cx} cx={cx} cy={-28} r={5} fill="#8a6a1e" />)}
  </g>
);

/** Coccarda con il numero (es. "#1"). */
export const Rosette: React.FC<{x?: number; y?: number; s?: number; text: string; color?: string; spin?: number}> = ({x = 0, y = 0, s = 1, text, color = '#c0392b', spin = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -50 60 L -90 230 L -40 200 L -10 250 L 10 80 Z M 50 60 L 90 230 L 40 200 L 10 250 L -10 80 Z" fill={color} stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
    <g transform={`rotate(${spin})`}>
      {Array.from({length: 16}, (_, i) => {
        const a = (i / 16) * Math.PI * 2;
        return <circle key={i} cx={Math.cos(a) * 92} cy={Math.sin(a) * 92} r={34} fill={color} stroke={OUT} strokeWidth={6} />;
      })}
    </g>
    <circle r={96} fill={color} />
    <circle r={78} fill="#e2b84a" stroke={OUT} strokeWidth={7} />
    <text x={0} y={30} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={86} fill="#7a1d15">{text}</text>
  </g>
);

/** Numero grande del cartello di ogni storia, con la "botta" di arrivo (k: 0..1). */
export const BigNumber: React.FC<{n: string; k: number; color?: string; size?: number}> = ({n, k, color = '#f2c14e', size = 520}) => {
  const sc = k <= 0 ? 0 : 1 + (1 - ramp(k, 0, 1, 'elastic.out(1, 0.45)')) * 2.2;
  return (
    <g transform={`scale(${sc})`} opacity={clamp(k * 4)}>
      <text x={14} y={size * 0.36 + 18} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={size} fill="#000" opacity={0.35}>{n}</text>
      <text x={0} y={size * 0.36} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={size} fill={color} stroke={OUT} strokeWidth={22} paintOrder="stroke" strokeLinejoin="round">{n}</text>
    </g>
  );
};
