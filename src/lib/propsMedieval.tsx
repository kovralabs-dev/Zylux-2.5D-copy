import React from 'react';
import {staticFile} from 'remotion';
import {OUT} from './Character';
import {FONT_HAND, FONT_PRINT} from './fonts';
import {rand} from './kit';

/* =====================================================================
 * SCENOGRAFIE MEDIEVALI (coordinate del mondo 1080×1920 o locali w×h).
 * Luce: lanterna a olio appesa (il "marchio" della lampadina in versione medievale), candele.
 * Le scritte stanno dentro il mondo: pergamene, insegne, mappe.
 * ===================================================================== */

const Paint: React.FC<{x?: number; y?: number; w: number; h: number; o?: number}> = ({x = 0, y = 0, w, h, o = 0.45}) => (
  <image href={staticFile('assets/paint.png')} x={x} y={y} width={w} height={h} preserveAspectRatio="none" style={{mixBlendMode: 'overlay'}} opacity={o} />
);

/** Muro di pietra con zoccolo di legno e pavimento di assi (aula del tribunale, cella, chiesa). */
export const StoneHall: React.FC<{floorY?: number; tone?: 'warm' | 'cold'}> = ({floorY = 1400, tone = 'warm'}) => {
  const r = rand(12);
  const stone = tone === 'warm' ? ['#5b4a3e', '#4a3b31', '#3a2e26'] : ['#4a4f5a', '#3b4049', '#2c3038'];
  return (
    <g>
      <rect x={-900} y={-900} width={2900} height={floorY + 900} fill={stone[1]} />
      {Array.from({length: 26}, (_, row) =>
        Array.from({length: 14}, (_, c) => {
          const w = 200;
          const x = -900 + c * w + (row % 2) * (w / 2);
          const y = -900 + row * 90;
          if (y > floorY - 260) return null;
          return <rect key={`${row}-${c}`} x={x + 4} y={y + 4} width={w - 8} height={82} rx={10} fill={r() < 0.5 ? stone[0] : stone[2]} opacity={0.75} />;
        }),
      )}
      <rect x={-900} y={floorY - 260} width={2900} height={260} fill="#4a2e1c" />
      {Array.from({length: 30}, (_, i) => <line key={i} x1={-900 + i * 100} x2={-900 + i * 100} y1={floorY - 260} y2={floorY} stroke="#2e1b10" strokeWidth={6} />)}
      <rect x={-900} y={floorY - 272} width={2900} height={18} fill="#6b4329" />
      <rect x={-900} y={floorY} width={2900} height={1400} fill="#3b2617" />
      {Array.from({length: 14}, (_, i) => <line key={i} x1={-900} x2={2000} y1={floorY + 40 + i * i * 9} y2={floorY + 40 + i * i * 9} stroke="#24170d" strokeWidth={5} />)}
      <Paint x={-200} y={-300} w={1500} h={2600} />
    </g>
  );
};

/** Lanterna a olio appesa con cono di luce e pozza sul pavimento. */
export const Lantern: React.FC<{x: number; y: number; t: number; floorY?: number; width?: number; on?: number}> = ({x, y, t, floorY = 1560, width = 470, on = 1}) => {
  const fl = on * (0.92 + Math.sin(t * 13) * 0.04 + Math.sin(t * 5.7) * 0.04);
  const sw = Math.sin(t * 1.1) * 1.5;
  return (
    <g>
      <defs>
        <radialGradient id="lanGlow">
          <stop offset="0%" stopColor="#ffe2a0" stopOpacity={0.95} />
          <stop offset="22%" stopColor="#ffb24a" stopOpacity={0.4} />
          <stop offset="100%" stopColor="#ff9a2a" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="lanCone" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#ffd890" stopOpacity={0.45} />
          <stop offset="60%" stopColor="#ffd890" stopOpacity={0.13} />
          <stop offset="100%" stopColor="#ffd890" stopOpacity={0.03} />
        </linearGradient>
        <radialGradient id="lanPool">
          <stop offset="0%" stopColor="#ffd890" stopOpacity={0.45} />
          <stop offset="100%" stopColor="#ffd890" stopOpacity={0} />
        </radialGradient>
        <filter id="lanBlur" x="-30%" y="-10%" width="160%" height="120%">
          <feGaussianBlur stdDeviation={16} />
        </filter>
      </defs>
      <g opacity={fl} style={{mixBlendMode: 'screen'}}>
        <ellipse cx={x} cy={floorY} rx={width * 1.05} ry={width * 0.24} fill="url(#lanPool)" />
        <path d={`M ${x - 30} ${y + 60} L ${x + 30} ${y + 60} L ${x + width} ${floorY} L ${x - width} ${floorY} Z`} fill="url(#lanCone)" filter="url(#lanBlur)" />
      </g>
      <g transform={`rotate(${sw} ${x} -400)`}>
        <line x1={x} y1={-600} x2={x} y2={y - 50} stroke="#120b07" strokeWidth={8} />
        <circle cx={x} cy={y + 10} r={260} fill="url(#lanGlow)" opacity={0.8 * fl} />
        <path d={`M ${x - 40} ${y - 40} L ${x + 40} ${y - 40} L ${x + 30} ${y - 60} L ${x - 30} ${y - 60} Z`} fill="#2a1d14" stroke="#120b07" strokeWidth={5} />
        <rect x={x - 38} y={y - 40} width={76} height={90} rx={8} fill="#ffcf73" stroke="#2a1d14" strokeWidth={9} />
        <path d={`M ${x} ${y + 30} q -10 -20 0 -40 q 10 20 0 40 Z`} fill="#fff6dc" />
        <path d={`M ${x - 40} ${y + 50} L ${x + 40} ${y + 50} L ${x + 26} ${y + 70} L ${x - 26} ${y + 70} Z`} fill="#2a1d14" />
      </g>
    </g>
  );
};

export const Candle: React.FC<{x: number; y: number; t: number; s?: number}> = ({x, y, t, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cy={-70} r={60} fill="url(#lanGlow)" opacity={0.8} />
    <rect x={-14} y={-50} width={28} height={50} rx={4} fill="#f3ead7" stroke={OUT} strokeWidth={4} />
    <path d={`M 0 -50 q ${-8 + Math.sin(t * 12) * 3} -14 0 -30 q 8 16 0 30 Z`} fill="#ffd36a" stroke="#e08a2a" strokeWidth={2} />
  </g>
);

/** Banco del giudice visto di fronte, con stemma. */
export const JudgeBench: React.FC<{w: number; h: number}> = ({w, h}) => (
  <g>
    <rect x={0} y={0} width={w} height={40} rx={8} fill="#7a4d30" stroke={OUT} strokeWidth={9} />
    <rect x={14} y={36} width={w - 28} height={h - 36} fill="#5e3a22" stroke={OUT} strokeWidth={9} />
    {[0.2, 0.5, 0.8].map((k) => <rect key={k} x={w * k - 60} y={70} width={120} height={h - 110} rx={10} fill="#6b4329" stroke="#3a2216" strokeWidth={5} />)}
    <path d={`M ${w / 2 - 50} 90 L ${w / 2 + 50} 90 L ${w / 2 + 50} 150 Q ${w / 2} 200 ${w / 2 - 50} 150 Z`} fill="#2f5d8c" stroke={OUT} strokeWidth={6} />
    {[[-22, 112], [22, 112], [0, 148]].map(([dx, dy], i) => <path key={i} d={`M ${w / 2 + dx} ${dy - 14} l -8 12 l 8 10 l 8 -10 Z`} fill="#d4a72c" />)}
    <Paint w={w} h={h} o={0.35} />
  </g>
);

/** Banco dell'imputato (box di legno). */
export const Dock: React.FC<{w: number; h: number}> = ({w, h}) => (
  <g>
    <rect x={0} y={0} width={w} height={h} rx={10} fill="#6b4329" stroke={OUT} strokeWidth={9} />
    <rect x={0} y={0} width={w} height={30} rx={8} fill="#8a5a36" stroke={OUT} strokeWidth={8} />
    {Array.from({length: Math.floor(w / 60)}, (_, i) => <line key={i} x1={30 + i * 60} x2={30 + i * 60} y1={30} y2={h - 10} stroke="#4a2e1c" strokeWidth={6} />)}
    <Paint w={w} h={h} o={0.3} />
  </g>
);

/** Sbarre della cella che scorrono (p 0 = aperte fuori campo, 1 = chiuse). */
export const CellBars: React.FC<{x: number; y: number; w: number; h: number; p: number}> = ({x, y, w, h, p}) => (
  <g transform={`translate(${x + (1 - p) * w} ${y})`}>
    <rect x={0} y={0} width={w} height={26} fill="#3a3a40" stroke={OUT} strokeWidth={6} />
    <rect x={0} y={h - 26} width={w} height={26} fill="#3a3a40" stroke={OUT} strokeWidth={6} />
    {Array.from({length: Math.floor(w / 90) + 1}, (_, i) => (
      <rect key={i} x={i * 90} y={0} width={22} height={h} rx={8} fill="#55555e" stroke={OUT} strokeWidth={6} />
    ))}
  </g>
);

/** Pergamena con testo a mano (si srotola: p 0..1). */
export const Scroll: React.FC<{w: number; lines: string[]; p: number; title?: string; seal?: boolean}> = ({w, lines, p, title, seal}) => {
  const h = 120 + lines.length * 64 + (title ? 70 : 0);
  const open = Math.max(0.02, p);
  return (
    <g>
      <clipPath id="scrollClip">
        <rect x={0} y={0} width={w} height={h * open} />
      </clipPath>
      <g clipPath="url(#scrollClip)">
        <rect x={20} y={20} width={w - 40} height={h - 40} fill="#efe0bd" stroke="#8a6a3a" strokeWidth={5} />
        <Paint x={20} y={20} w={w - 40} h={h - 40} o={0.6} />
        {title && <text x={w / 2} y={100} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={Math.min(48, (w - 80) / (title.length * 0.56))} fill="#5a2a1a" letterSpacing={3}>{title}</text>}
        {lines.map((l, i) => (
          <text key={i} x={w / 2} y={(title ? 170 : 100) + i * 64} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize={50} fill="#3a2418">{l}</text>
        ))}
        {seal && <circle cx={w - 110} cy={h - 90} r={40} fill="#b3261e" stroke="#6a1212" strokeWidth={6} />}
      </g>
      <rect x={0} y={h * open - 30} width={w} height={44} rx={22} fill="#d9c49a" stroke="#8a6a3a" strokeWidth={6} />
      <rect x={0} y={0} width={w} height={36} rx={18} fill="#d9c49a" stroke="#8a6a3a" strokeWidth={6} />
    </g>
  );
};

/** Martelletto del giudice (a = angolo: 0 alzato, 1 sbattuto). */
export const Gavel: React.FC<{x: number; y: number; a: number; s?: number}> = ({x, y, a, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={18} rx={70} ry={16} fill="#5a3722" stroke={OUT} strokeWidth={6} />
    <g transform={`rotate(${-50 + a * 50} 120 0)`}>
      <rect x={0} y={-30} width={150} height={20} rx={8} fill="#7a4d30" stroke={OUT} strokeWidth={6} />
      <rect x={-40} y={-62} width={70} height={84} rx={14} fill="#8a5a36" stroke={OUT} strokeWidth={7} />
    </g>
  </g>
);

/** Falaise: case a graticcio e il castello sulla rupe, con insegna. */
export const Town: React.FC<{t: number; sign?: boolean; flag?: number; signSwing?: number}> = ({t, sign = true, flag = 0, signSwing = 0}) => {
  const r = rand(31);
  const houses = Array.from({length: 7}, (_, i) => ({x: -200 + i * 220, w: 190 + r() * 40, h: 300 + r() * 180, c: ['#e8dcc2', '#d9c7a4', '#efe3cc'][i % 3]}));
  return (
    <g>
      <defs>
        <linearGradient id="townSky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#1b2a4a" />
          <stop offset="70%" stopColor="#7a5a6a" />
          <stop offset="100%" stopColor="#e8a46a" />
        </linearGradient>
      </defs>
      <rect x={-600} y={-600} width={2300} height={2100} fill="url(#townSky)" />
      {/* castello sulla rupe */}
      <path d="M -300 1000 L 100 760 L 380 700 L 700 760 L 1300 1000 Z" fill="#3a3a36" />
      <g fill="#5a5650" stroke={OUT} strokeWidth={8}>
        <rect x={260} y={420} width={260} height={300} />
        <rect x={210} y={360} width={80} height={360} />
        <rect x={490} y={380} width={80} height={340} />
        {[260, 300, 340, 380, 420, 460].map((xx) => <rect key={xx} x={xx} y={396} width={24} height={30} />)}
      </g>
      {houses.map((hh, i) => (
        <g key={i}>
          <rect x={hh.x} y={1250 - hh.h} width={hh.w} height={hh.h} fill={hh.c} stroke={OUT} strokeWidth={8} />
          <path d={`M ${hh.x - 20} ${1250 - hh.h} L ${hh.x + hh.w / 2} ${1250 - hh.h - 120} L ${hh.x + hh.w + 20} ${1250 - hh.h} Z`} fill="#6a3a2a" stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
          <path d={`M ${hh.x} ${1250 - hh.h * 0.55} L ${hh.x + hh.w} ${1250 - hh.h * 0.55} M ${hh.x + 20} ${1250 - hh.h} L ${hh.x + hh.w - 20} ${1250 - hh.h * 0.55}`} stroke="#5a3a24" strokeWidth={10} />
          <rect x={hh.x + hh.w * 0.35} y={1250 - hh.h * 0.4} width={hh.w * 0.3} height={hh.h * 0.18} fill={Math.sin(t + i) > -0.6 ? '#ffcf73' : '#3a3046'} stroke={OUT} strokeWidth={6} />
        </g>
      ))}
      <rect x={-600} y={1250} width={2300} height={900} fill="#5a4a3a" />
      {Array.from({length: 60}, (_, i) => <ellipse key={i} cx={-500 + (i % 15) * 150 + (Math.floor(i / 15) % 2) * 75} cy={1290 + Math.floor(i / 15) * 70} rx={60} ry={22} fill="#6a5846" stroke="#3a2e22" strokeWidth={4} />)}
      {/* stendardo di Francia sulla torre (si srotola: flag 0..1) */}
      {flag > 0 && (
        <g transform="translate(250 380) scale(1.6)">
          <line x1={0} y1={0} x2={0} y2={-170} stroke="#2a1d14" strokeWidth={8} />
          <g transform={`scale(1 ${flag})`}>
            <path d={`M 0 -170 L ${130 + Math.sin(t * 6) * 6} ${-165 + Math.sin(t * 5) * 4} L ${126 + Math.sin(t * 6 + 1) * 8} -80 L 0 -86 Z`} fill="#1f3f8f" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
            {[[30, -145], [80, -142], [55, -110]].map(([x, y], i) => (
              <path key={i} d={`M ${x} ${y - 12} q -9 6 -9 14 q 6 0 9 -4 q 3 4 9 4 q 0 -8 -9 -14 Z M ${x - 2} ${y + 2} l 4 0 l 0 8 l -4 0 Z`} fill="#e8c14a" />
            ))}
          </g>
        </g>
      )}
      {/* insegna nel mondo */}
      {sign && <g transform={`translate(760 980) rotate(${-4 + signSwing})`}>
        <rect x={-10} y={0} width={20} height={270} fill="#3a2418" />
        <rect x={-170} y={-10} width={340} height={130} rx={10} fill="#8a5a36" stroke={OUT} strokeWidth={8} />
        <text x={0} y={52} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={52} fill="#fff1d0" letterSpacing={4}>FALAISE</text>
        <text x={0} y={102} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={40} fill="#ffcf73">1386</text>
      </g>}
      <Paint x={-200} y={-200} w={1500} h={2300} o={0.35} />
    </g>
  );
};

/* ---------------------------------------------------------------- MAPPA D'EUROPA (contorni semplificati, lon/lat → px) */
const LANDS: number[][][] = [
  // continente (Francia, Europa centrale e orientale, Italia, Balcani, Penisola iberica)
  [[-1.8, 43.4], [-1.2, 46], [-4.7, 48.4], [-1.5, 48.7], [1.5, 50.5], [4, 51.5], [8.5, 53.6], [8.2, 55.5], [8.7, 57], [10.5, 57.7], [10.5, 54.5], [14, 54], [19, 54.5], [21, 55.6], [21, 57.5], [24, 59.4], [28, 59.5], [30, 60], [40, 62], [40, 45], [36.5, 45.3], [33.5, 44.5], [30, 45.5], [28.6, 44], [28, 41.5], [26, 40.6], [24, 40.8], [23, 40.3], [22.5, 37], [21.7, 36.8], [21, 38.5], [19.4, 41.5], [19.5, 42.3], [15.5, 44], [13.6, 45.6], [12.3, 45.4], [12.5, 44], [14, 42.3], [16.2, 41.3], [18.5, 40.1], [17, 39], [16.6, 38], [15.6, 38], [15.6, 40], [14.3, 40.8], [11, 42.4], [10.2, 43.9], [8.7, 44.4], [7.5, 43.8], [4.5, 43.4], [3.2, 42], [0.5, 40.5], [0, 38.7], [-2, 36.7], [-6, 36.5], [-9, 37], [-9, 39], [-8.8, 42], [-9, 43.5]],
  // Scandinavia
  [[5, 58], [5.3, 62], [10, 64], [14, 67.5], [19, 70], [25, 71], [28, 70.8], [24, 68.5], [24, 65.8], [21, 64.5], [19, 63], [17.5, 61], [18.5, 59.8], [16.5, 57.5], [16, 56.2], [13, 55.4], [12.5, 56.5], [11.2, 58.9], [10.5, 59.3], [8, 58.1]],
  // Finlandia
  [[21.5, 60.5], [22.5, 60], [27, 60.4], [30, 61.5], [29.5, 64], [29.5, 67], [28, 69], [25.5, 68.6], [24.6, 65.8], [25.4, 65], [21.6, 63.3], [21.4, 61.5]],
  // Gran Bretagna
  [[-5.7, 50.1], [-3, 50.6], [1.4, 51.2], [1.7, 52.7], [0.3, 53.4], [-0.1, 54.5], [-1.6, 55.6], [-2, 57], [-1.8, 57.6], [-3.3, 58.6], [-5, 58.6], [-6.2, 57.3], [-5.6, 56], [-4.8, 54.8], [-3.2, 54.2], [-3, 53.4], [-4.6, 52.8], [-4.2, 51.7], [-5.2, 51.7]],
  // Irlanda
  [[-6, 52.2], [-6.2, 53.9], [-5.6, 54.6], [-7.3, 55.3], [-8.3, 55.1], [-10, 54.2], [-9.9, 53.2], [-10.4, 51.9], [-8.5, 51.6]],
  // isole
  [[12.4, 38.1], [15.6, 38.3], [15.1, 36.7]],
  [[9.4, 43], [9.5, 41.4], [8.6, 41.9]],
  [[8.4, 40.9], [9.8, 40.9], [9.6, 39.1], [8.4, 39]],
  [[23.5, 35.3], [26.3, 35.3], [24.5, 35.0]],
];
/** Coordinate della mappa (1000×1000 circa) da longitudine/latitudine. */
export const mapXY = (lon: number, lat: number): [number, number] => [(lon + 11) * 20, (71 - lat) * 27];

export const EuropeMap: React.FC<{w: number; h: number; label?: string}> = ({w, h, label = 'EUROPA'}) => (
  <g>
    <rect x={0} y={0} width={w} height={h} rx={24} fill="#ead9b0" stroke="#8a6a3a" strokeWidth={12} />
    <rect x={18} y={18} width={w - 36} height={h - 36} rx={14} fill="none" stroke="#b39461" strokeWidth={4} strokeDasharray="18 10" />
    <g transform={`translate(${w * 0.04} ${h * 0.08}) scale(${(w * 0.92) / 1000} ${(h * 0.88) / 1000})`}>
      {/* onde del mare */}
      {Array.from({length: 22}, (_, i) => {
        const r = rand(i + 300);
        const x = r() * 980;
        const y = r() * 960;
        return <path key={i} d={`M ${x} ${y} q 12 -10 24 0 q 12 10 24 0`} stroke="#8fb0b8" strokeWidth={4} fill="none" opacity={0.55} />;
      })}
      {LANDS.map((pts, i) => (
        <path key={i} d={'M ' + pts.map(([lo, la]) => mapXY(lo, la).join(' ')).join(' L ') + ' Z'} fill="#cdb27a" stroke="#6e4f24" strokeWidth={6} strokeLinejoin="round" />
      ))}
    </g>
    <Paint w={w} h={h} o={0.55} />
    <text x={w / 2} y={h * 0.06} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={h * 0.045} fill="#5a3a1a" letterSpacing={8}>{label}</text>
    {/* rosa dei venti */}
    <g transform={`translate(${w * 0.87} ${h * 0.86})`} opacity={0.8}>
      <circle r={44} fill="none" stroke="#6e4f24" strokeWidth={4} />
      <path d="M 0 -60 L 10 0 L 0 60 L -10 0 Z M -60 0 L 0 -10 L 60 0 L 0 10 Z" fill="#8a5a36" />
      <text y={-66} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={26} fill="#5a3a1a">N</text>
    </g>
  </g>
);

/** Medaglione di cera rosso con dentro un animale (segnaposto sulla mappa). */
export const Medallion: React.FC<{children: React.ReactNode; s?: number}> = ({children, s = 1}) => (
  <g transform={`scale(${s})`}>
    <ellipse cx={4} cy={10} rx={58} ry={50} fill="#000" opacity={0.25} />
    <circle r={56} fill="#b3261e" stroke="#6a1212" strokeWidth={7} />
    <circle r={44} fill="#f3e3c0" stroke="#6a1212" strokeWidth={4} />
    <g transform="translate(0 22)">{children}</g>
  </g>
);

/** Interno di chiesa: archi di pietra e vetrata colorata. */
export const ChurchWall: React.FC<{t: number}> = ({t}) => (
  <g>
    <StoneHall floorY={1450} tone="cold" />
    <path d="M 340 1180 L 340 520 Q 540 300 740 520 L 740 1180 Z" fill="#1d2a3a" stroke="#2c3038" strokeWidth={24} />
    {Array.from({length: 18}, (_, i) => {
      const r = rand(i + 40);
      const c = ['#c0392b', '#2f6db3', '#e0b030', '#2e8b57', '#8e44ad'][i % 5];
      return <rect key={i} x={360 + (i % 3) * 120} y={540 + Math.floor(i / 3) * 105} width={110} height={95} fill={c} opacity={0.75 + 0.2 * Math.sin(t + r() * 6)} stroke="#1a1a1a" strokeWidth={6} />;
    })}
    <path d="M 540 560 L 540 1160 M 360 860 L 720 860" stroke="#1a1a1a" strokeWidth={14} />
    <path d="M 340 1180 L 340 520 Q 540 300 740 520 L 740 1180" fill="none" stroke={OUT} strokeWidth={10} />
  </g>
);

/** Portone della chiesa (open 0..1). */
export const ChurchDoors: React.FC<{x: number; y: number; w: number; h: number; open: number}> = ({x, y, w, h, open}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-20} y={-20} width={w + 40} height={h + 20} rx={20} fill="#2c3038" />
    <rect x={0} y={0} width={w} height={h} fill="#e8d8a8" opacity={open} />
    <g transform={`scale(${1 - open * 0.85} 1)`}>
      <rect x={0} y={0} width={w / 2} height={h} fill="#5e3a22" stroke={OUT} strokeWidth={8} />
      {[0.25, 0.6].map((k) => <rect key={k} x={10} y={h * k - 10} width={w / 2 - 20} height={20} fill="#2a2a2a" />)}
    </g>
    <g transform={`translate(${w} 0) scale(${1 - open * 0.85} 1) translate(${-w / 2} 0)`}>
      <rect x={0} y={0} width={w / 2} height={h} fill="#5e3a22" stroke={OUT} strokeWidth={8} />
      {[0.25, 0.6].map((k) => <rect key={k} x={10} y={h * k - 10} width={w / 2 - 20} height={20} fill="#2a2a2a" />)}
    </g>
  </g>
);

export const Broom: React.FC<{x: number; y: number; rot: number}> = ({x, y, rot}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-8} y={-420} width={16} height={380} rx={6} fill="#8a5a36" stroke={OUT} strokeWidth={5} />
    <path d="M -50 -50 L 50 -50 L 70 40 L -70 40 Z" fill="#d9b25c" stroke={OUT} strokeWidth={6} />
    {[-50, -25, 0, 25, 50].map((dx) => <line key={dx} x1={dx * 0.8} y1={-40} x2={dx} y2={36} stroke="#a8862e" strokeWidth={4} />)}
  </g>
);

/** Palco di legno in piazza. */
export const Platform: React.FC<{w: number; h: number}> = ({w, h}) => (
  <g>
    <rect x={0} y={0} width={w} height={40} fill="#8a5a36" stroke={OUT} strokeWidth={8} />
    <rect x={20} y={40} width={w - 40} height={h - 40} fill="#5e3a22" stroke={OUT} strokeWidth={8} />
    {Array.from({length: Math.floor(w / 80)}, (_, i) => <line key={i} x1={40 + i * 80} x2={40 + i * 80} y1={40} y2={h} stroke="#3a2418" strokeWidth={5} />)}
  </g>
);

/** Libro antico con titolo in copertina (tenuto davanti al petto). */
export const OldBook: React.FC<{w: number; h: number; title: string[]; open?: number}> = ({w, h, title}) => (
  <g>
    <rect x={8} y={10} width={w} height={h} rx={14} fill="#000" opacity={0.3} />
    <rect x={0} y={0} width={w} height={h} rx={14} fill="#6e2f22" stroke={OUT} strokeWidth={9} />
    <rect x={w * 0.08} y={h * 0.08} width={w * 0.84} height={h * 0.84} rx={8} fill="none" stroke="#d4a72c" strokeWidth={5} />
    {title.map((l, i) => (
      <text key={i} x={w / 2} y={h * 0.42 + i * h * 0.2} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={h * 0.15} fill="#f3d27a" letterSpacing={3}>{l}</text>
    ))}
    <rect x={w - 18} y={10} width={12} height={h - 20} fill="#efe0bd" stroke={OUT} strokeWidth={4} />
    <Paint w={w} h={h} o={0.35} />
  </g>
);

/** Targhetta di legno con nome inciso che si "scrive" (p 0..1). */
export const NamePlate: React.FC<{w: number; lines: string[]; p: number}> = ({w, lines, p}) => {
  const h = 70 + lines.length * 74;
  return (
    <g>
      <rect x={6} y={8} width={w} height={h} rx={12} fill="#000" opacity={0.3} />
      <rect x={0} y={0} width={w} height={h} rx={12} fill="#7a4d30" stroke={OUT} strokeWidth={9} />
      <rect x={14} y={14} width={w - 28} height={h - 28} rx={8} fill="none" stroke="#d4a72c" strokeWidth={5} />
      <clipPath id="plateClip">
        <rect x={0} y={0} width={w * p} height={h} />
      </clipPath>
      <g clipPath="url(#plateClip)">
        {lines.map((l, i) => (
          <text key={i} x={w / 2} y={88 + i * 74} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={i === 0 ? 50 : 62} fill="#f3d27a" letterSpacing={2}>{l}</text>
        ))}
      </g>
    </g>
  );
};

/** Cartello stradale di legno con freccia. */
export const SignPost: React.FC<{text: string; dir?: number; swing?: number}> = ({text, dir = 1, swing = 0}) => (
  <g>
    <rect x={-12} y={-420} width={24} height={420} fill="#5e3a22" stroke={OUT} strokeWidth={6} />
    <g transform={`translate(0 -360) rotate(${swing})`}>
      <path d={`M ${-dir * 30} -50 L ${dir * 230} -50 L ${dir * 290} 0 L ${dir * 230} 50 L ${-dir * 30} 50 Z`} fill="#8a5a36" stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
      <text x={dir * 125} y={16} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={46} fill="#fff1d0" letterSpacing={2}>{text}</text>
    </g>
  </g>
);

/** Stendardo di stoffa appeso alla parete con scritta. */
export const ClothBanner: React.FC<{w: number; h: number; text: string; t: number; color?: string}> = ({w, h, text, t, color = '#7a1f1f'}) => {
  const sw = Math.sin(t * 1.3) * 4;
  return (
    <g>
      <rect x={-20} y={-14} width={w + 40} height={18} rx={9} fill="#5e3a22" stroke={OUT} strokeWidth={5} />
      <path d={`M 0 0 L ${w} 0 L ${w + sw * 0.3} ${h} L ${w / 2 + sw} ${h - 70} L ${sw * 0.3} ${h} Z`} fill={color} stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
      <text x={w / 2} y={h * 0.42} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={Math.min(64, (w * 1.5) / Math.max(4, text.length))} fill="#f3d27a" letterSpacing={3}>{text}</text>
      <Paint w={w} h={h} o={0.3} />
    </g>
  );
};

/** Paglia sparsa sul pavimento della cella. */
export const Straw: React.FC<{x: number; y: number; w: number; seed?: number}> = ({x, y, w, seed = 3}) => {
  const r = rand(seed);
  return (
    <g>
      <ellipse cx={x + w / 2} cy={y} rx={w / 2} ry={36} fill="#b38a3a" opacity={0.75} />
      {Array.from({length: 70}, (_, i) => {
        const px = x + r() * w;
        const py = y - 30 + r() * 60;
        const a = (r() - 0.5) * 140;
        return <line key={i} x1={px} y1={py} x2={px + Math.cos((a * Math.PI) / 180) * 50} y2={py + Math.sin((a * Math.PI) / 180) * 12} stroke={r() < 0.5 ? '#e6c46a' : '#c9a24a'} strokeWidth={5} strokeLinecap="round" />;
      })}
    </g>
  );
};

/** Finestrella con sbarre e raggio di luna. */
export const BarredWindow: React.FC<{x: number; y: number; w?: number; h?: number; ray?: number}> = ({x, y, w = 200, h = 160, ray = 0.25}) => (
  <g>
    <path d={`M ${x} ${y} L ${x + w} ${y} L ${x + w + 380} ${y + 1100} L ${x - 160} ${y + 1100} Z`} fill="#bcd3ff" opacity={ray} style={{mixBlendMode: 'screen'}} />
    <rect x={x - 14} y={y - 14} width={w + 28} height={h + 28} rx={10} fill="#2c3038" />
    <rect x={x} y={y} width={w} height={h} fill="#1e2c4a" />
    <circle cx={x + w * 0.7} cy={y + h * 0.35} r={26} fill="#eef3ff" opacity={0.9} />
    {[0.2, 0.4, 0.6, 0.8].map((k) => <rect key={k} x={x + w * k - 7} y={y} width={14} height={h} fill="#3a3a40" stroke={OUT} strokeWidth={4} />)}
  </g>
);

/** Fila di teste della folla in controluce (primo piano). */
export const CrowdHeads: React.FC<{w: number; y: number; t: number; seed?: number; n?: number; color?: string}> = ({w, y, t, seed = 5, n = 9, color = '#120c09'}) => {
  const r = rand(seed);
  return (
    <g>
      {Array.from({length: n}, (_, i) => {
        const x = (i + 0.5) * (w / n) + (r() - 0.5) * 60;
        const s = 0.8 + r() * 0.5;
        const b = Math.sin(t * (1.5 + r()) + i) * 8;
        const hood = r() < 0.5;
        return (
          <g key={i} transform={`translate(${x} ${y + b}) scale(${s})`}>
            <path d="M -130 200 Q -120 40 0 30 Q 120 40 130 200 Z" fill={color} />
            {hood ? <path d="M -95 -10 Q -100 -120 0 -125 Q 100 -120 95 -10 Q 90 50 0 60 Q -90 50 -95 -10 Z" fill={color} /> : <circle cy={-30} r={90} fill={color} />}
          </g>
        );
      })}
    </g>
  );
};

/** Nuvoletta "puf" (vestiti che compaiono) o, con soft, polvere/vapore sfumati. p 0..1 */
export const Poof: React.FC<{x: number; y: number; p: number; s?: number; color?: string; soft?: boolean}> = ({x, y, p, s = 1, color = '#fff6e6', soft = false}) => {
  if (p <= 0 || p >= 1) return null;
  const r = rand(Math.round(x * 7 + y));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={(1 - p) * (soft ? 0.55 : 1)}>
      {soft && (
        <defs>
          <filter id="poofSoft" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={10} />
          </filter>
        </defs>
      )}
      <g filter={soft ? 'url(#poofSoft)' : undefined}>
        {Array.from({length: soft ? 12 : 8}, (_, i) => {
          const a = (i / (soft ? 12 : 8)) * Math.PI * 2 + (soft ? r() : 0);
          const d = (40 + p * 90) * (soft ? 0.6 + r() * 0.8 : 1);
          return <circle key={i} cx={Math.cos(a) * d} cy={Math.sin(a) * d * (soft ? 0.45 : 0.7) - (soft ? p * 30 : 0)} r={34 * (1 - p * 0.5) * (soft ? 1.3 : 1)} fill={color} stroke={soft ? 'none' : OUT} strokeWidth={5} />;
        })}
      </g>
    </g>
  );
};

/** Spighe di grano (campo degli insetti). */
export const Wheat: React.FC<{x: number; y: number; h: number; t: number; seed?: number}> = ({x, y, h, t, seed = 1}) => {
  const sw = Math.sin(t * 1.4 + seed) * 6;
  return (
    <g transform={`translate(${x} ${y}) rotate(${sw})`}>
      <path d={`M 0 0 Q 8 ${-h / 2} 0 ${-h}`} stroke="#b08a3a" strokeWidth={8} fill="none" />
      {Array.from({length: 7}, (_, i) => (
        <g key={i}>
          <ellipse cx={-10} cy={-h + i * 22} rx={10} ry={16} transform={`rotate(-25 -10 ${-h + i * 22})`} fill="#e3b94f" stroke={OUT} strokeWidth={4} />
          <ellipse cx={10} cy={-h + 10 + i * 22} rx={10} ry={16} transform={`rotate(25 10 ${-h + 10 + i * 22})`} fill="#e3b94f" stroke={OUT} strokeWidth={4} />
        </g>
      ))}
    </g>
  );
};

/** Muro di pietra con buchi da topo (ratti che sbucano). */
export const RatWall: React.FC<{holes: [number, number][]}> = ({holes}) => (
  <g>
    {holes.map(([x, y], i) => (
      <g key={i}>
        <path d={`M ${x - 90} ${y} Q ${x - 90} ${y - 130} ${x} ${y - 130} Q ${x + 90} ${y - 130} ${x + 90} ${y} Z`} fill="#0d0907" stroke="#2a1d14" strokeWidth={8} />
      </g>
    ))}
  </g>
);

/** Pulpito di legno (vescovo). */
export const Pulpit: React.FC<{w: number; h: number}> = ({w, h}) => (
  <g>
    <path d={`M 0 0 L ${w} 0 L ${w * 0.85} ${h} L ${w * 0.15} ${h} Z`} fill="#6b4329" stroke={OUT} strokeWidth={9} strokeLinejoin="round" />
    <rect x={-20} y={-30} width={w + 40} height={40} rx={10} fill="#8a5a36" stroke={OUT} strokeWidth={8} />
    <path d={`M ${w / 2} 60 L ${w / 2} 200 M ${w / 2 - 50} 110 L ${w / 2 + 50} 110`} stroke="#d4a72c" strokeWidth={18} strokeLinecap="round" />
    <Paint w={w} h={h} o={0.3} />
  </g>
);

/** Raggi di luce colorata dalla vetrata. */
export const GodRays: React.FC<{x: number; y: number; t: number; o?: number}> = ({x, y, t, o = 0.22}) => (
  <g style={{mixBlendMode: 'screen'}}>
    {['#ff7a5a', '#6aa8ff', '#ffd25a', '#7ad68a'].map((c, i) => (
      <path key={i} d={`M ${x - 140 + i * 90} ${y} L ${x - 60 + i * 90} ${y} L ${x + 260 + i * 160} ${y + 1300} L ${x + 60 + i * 160} ${y + 1300} Z`} fill={c} opacity={o * (0.8 + 0.2 * Math.sin(t * 0.8 + i))} />
    ))}
  </g>
);

/* =====================================================================
 * DISEGNI PER I PIANI 3D (coordinate locali 0..w, 0..h)
 * ===================================================================== */

/** Parete di pietra con zoccolo di legno (piano 3D). */
export const StoneWall: React.FC<{w: number; h: number; tone?: 'warm' | 'cold'; seed?: number}> = ({w, h, tone = 'warm', seed = 21}) => {
  const r = rand(seed);
  const stone = tone === 'warm' ? ['#5b4a3e', '#4a3b31', '#3a2e26'] : ['#4a4f5a', '#3b4049', '#2c3038'];
  const sh = 110;
  const sw = 240;
  const wain = h * 0.16;
  return (
    <g>
      <rect width={w} height={h} fill={stone[1]} />
      {Array.from({length: Math.ceil((h - wain) / sh)}, (_, row) =>
        Array.from({length: Math.ceil(w / sw) + 1}, (_, c) => (
          <rect key={`${row}-${c}`} x={c * sw - (row % 2) * (sw / 2) + 5} y={row * sh + 5} width={sw - 10} height={sh - 10} rx={12} fill={r() < 0.5 ? stone[0] : stone[2]} opacity={0.8} />
        )),
      )}
      <rect x={0} y={h - wain} width={w} height={wain} fill="#4a2e1c" />
      {Array.from({length: Math.ceil(w / 120)}, (_, i) => <line key={i} x1={i * 120} x2={i * 120} y1={h - wain} y2={h} stroke="#2e1b10" strokeWidth={7} />)}
      <rect x={0} y={h - wain - 14} width={w} height={20} fill="#6b4329" />
      <Paint w={w} h={h} o={0.35} />
    </g>
  );
};

/** Lanterna appesa (sprite, senza cono). */
export const LanternSprite: React.FC<{w: number; h: number; t: number}> = ({w, h, t}) => {
  const x = w / 2;
  const y = h - 150;
  const fl = 0.92 + Math.sin(t * 13) * 0.04 + Math.sin(t * 5.7) * 0.04;
  return (
    <g>
      <defs>
        <radialGradient id="lsGlow">
          <stop offset="0%" stopColor="#ffe2a0" stopOpacity={0.9} />
          <stop offset="30%" stopColor="#ffb24a" stopOpacity={0.35} />
          <stop offset="100%" stopColor="#ff9a2a" stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={Math.min(w / 2, 150)} fill="url(#lsGlow)" opacity={fl} />
      <line x1={x} y1={0} x2={x} y2={y - 60} stroke="#120b07" strokeWidth={8} />
      <path d={`M ${x - 40} ${y - 40} L ${x + 40} ${y - 40} L ${x + 30} ${y - 60} L ${x - 30} ${y - 60} Z`} fill="#2a1d14" stroke="#120b07" strokeWidth={5} />
      <rect x={x - 38} y={y - 40} width={76} height={90} rx={8} fill="#ffcf73" stroke="#2a1d14" strokeWidth={9} />
      <path d={`M ${x} ${y + 30} q -10 -20 0 -40 q 10 20 0 40 Z`} fill="#fff6dc" />
      <path d={`M ${x - 40} ${y + 50} L ${x + 40} ${y + 50} L ${x + 26} ${y + 70} L ${x - 26} ${y + 70} Z`} fill="#2a1d14" />
    </g>
  );
};

/** Torcia su palo con fiamma che guizza. */
export const Torch: React.FC<{w: number; h: number; t: number; seed?: number}> = ({w, h, t, seed = 0}) => {
  const x = w / 2;
  const f = Math.sin(t * 11 + seed) * 6;
  return (
    <g>
      <defs>
        <radialGradient id={`tGlow${seed}`}>
          <stop offset="0%" stopColor="#ffd27a" stopOpacity={0.85} />
          <stop offset="100%" stopColor="#ff8a2a" stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={x} cy={110} r={Math.min(w / 2, 110)} fill={`url(#tGlow${seed})`} />
      <rect x={x - 9} y={140} width={18} height={h - 140} fill="#4a2e1c" stroke={OUT} strokeWidth={5} />
      <path d={`M ${x - 26} 150 L ${x + 26} 150 L ${x + 18} 190 L ${x - 18} 190 Z`} fill="#3a2a20" stroke={OUT} strokeWidth={5} />
      <path d={`M ${x - 24} 150 Q ${x - 30 + f} 90 ${x + f * 0.5} 50 Q ${x + 30 + f} 100 ${x + 24} 150 Z`} fill="#ffb03a" stroke="#c0601a" strokeWidth={4} />
      <path d={`M ${x - 10} 150 Q ${x - 12 + f} 115 ${x + f * 0.3} 90 Q ${x + 14} 120 ${x + 10} 150 Z`} fill="#fff1b0" />
    </g>
  );
};

/** Selciato visto in pianta (piazza). */
export const Cobbles: React.FC<{w: number; h: number; pool?: {x: number; y: number; r: number}}> = ({w, h, pool}) => {
  const r = rand(77);
  return (
    <g>
      <defs>
        <radialGradient id="cbPool">
          <stop offset="0%" stopColor="#ffcf8a" stopOpacity={0.45} />
          <stop offset="100%" stopColor="#ffcf8a" stopOpacity={0} />
        </radialGradient>
        <radialGradient id="cbVig" cx="50%" cy="50%" r="55%">
          <stop offset="35%" stopColor="#000" stopOpacity={0} />
          <stop offset="100%" stopColor="#000" stopOpacity={0.8} />
        </radialGradient>
      </defs>
      <rect width={w} height={h} fill="#4e4234" />
      {Array.from({length: 260}, (_, i) => (
        <ellipse key={i} cx={r() * w} cy={r() * h} rx={50 + r() * 30} ry={34 + r() * 16} fill={r() < 0.5 ? '#5e4f3e' : '#6a5a46'} stroke="#2e261c" strokeWidth={6} />
      ))}
      <Paint w={w} h={h} o={0.4} />
      {pool && <circle cx={pool.x} cy={pool.y} r={pool.r} fill="url(#cbPool)" />}
      <rect width={w} height={h} fill="url(#cbVig)" />
    </g>
  );
};

/** Facciata di casa a graticcio (piano 3D). */
export const HouseFront: React.FC<{w: number; h: number; seed?: number}> = ({w, h, seed = 1}) => {
  const r = rand(seed);
  const c = ['#e8dcc2', '#d9c7a4', '#efe3cc'][seed % 3];
  const roofH = h * 0.28;
  const lit = r() < 0.7;
  return (
    <g>
      <rect x={w * 0.06} y={roofH} width={w * 0.88} height={h - roofH} fill={c} stroke={OUT} strokeWidth={10} />
      <path d={`M 0 ${roofH + 10} L ${w / 2} 4 L ${w} ${roofH + 10} Z`} fill={['#6a3a2a', '#5a3424', '#7a4430'][seed % 3]} stroke={OUT} strokeWidth={10} strokeLinejoin="round" />
      <path d={`M ${w * 0.06} ${roofH + (h - roofH) * 0.45} L ${w * 0.94} ${roofH + (h - roofH) * 0.45} M ${w * 0.1} ${roofH} L ${w * 0.4} ${roofH + (h - roofH) * 0.45} M ${w * 0.9} ${roofH} L ${w * 0.6} ${roofH + (h - roofH) * 0.45}`} stroke="#5a3a24" strokeWidth={14} />
      <rect x={w * 0.36} y={roofH + (h - roofH) * 0.12} width={w * 0.28} height={(h - roofH) * 0.22} fill={lit ? '#ffcf73' : '#3a3046'} stroke={OUT} strokeWidth={7} />
      <rect x={w * 0.4} y={roofH + (h - roofH) * 0.6} width={w * 0.2} height={(h - roofH) * 0.4} rx={8} fill="#5e3a22" stroke={OUT} strokeWidth={7} />
      <Paint w={w} h={h} o={0.35} />
    </g>
  );
};

/** Strada sterrata tra l'erba (vista in pianta, la strada corre lungo l'altezza del piano). */
export const RoadGround: React.FC<{w: number; h: number; road: number}> = ({w, h, road}) => {
  const r = rand(55);
  const x0 = (w - road) / 2;
  return (
    <g>
      <rect width={w} height={h} fill="#2f4a2a" />
      {Array.from({length: 160}, (_, i) => (
        <path key={i} d={`M ${r() * w} ${r() * h} l 8 -26 l 8 26`} stroke="#3f6a36" strokeWidth={6} fill="none" />
      ))}
      <rect x={x0} y={0} width={road} height={h} fill="#8a6a42" />
      <rect x={x0 + road * 0.22} y={0} width={road * 0.1} height={h} fill="#6e5232" opacity={0.7} />
      <rect x={x0 + road * 0.68} y={0} width={road * 0.1} height={h} fill="#6e5232" opacity={0.7} />
      {Array.from({length: 90}, (_, i) => (
        <ellipse key={i} cx={x0 + r() * road} cy={r() * h} rx={10 + r() * 14} ry={6 + r() * 6} fill="#9c7c50" stroke="#5a4428" strokeWidth={3} />
      ))}
      <Paint w={w} h={h} o={0.4} />
    </g>
  );
};

/** Libreria con dorsi colorati (sfondo della scena di Max). */
export const Bookshelf: React.FC<{w: number; h: number; seed?: number}> = ({w, h, seed = 4}) => {
  const r = rand(seed);
  const rows = 4;
  const rh = h / rows;
  return (
    <g>
      <rect width={w} height={h} fill="#3a2418" stroke={OUT} strokeWidth={10} />
      {Array.from({length: rows}, (_, k) => {
        let x = 20;
        const books: React.ReactNode[] = [];
        while (x < w - 40) {
          const bw = 28 + r() * 30;
          const bh = rh * (0.6 + r() * 0.3);
          books.push(<rect key={x} x={x} y={k * rh + rh - 14 - bh} width={bw} height={bh} fill={['#7a2a22', '#2f4a6a', '#6a5a2a', '#3f5a36', '#5a3a5a'][Math.floor(r() * 5)]} stroke={OUT} strokeWidth={4} />);
          x += bw + 3;
        }
        return (
          <g key={k}>
            {books}
            <rect x={0} y={k * rh + rh - 16} width={w} height={18} fill="#5e3a22" stroke={OUT} strokeWidth={5} />
          </g>
        );
      })}
      <Paint w={w} h={h} o={0.3} />
    </g>
  );
};

/** Sigillo di ceralacca (transizione "timbro"). */
export const WaxSeal: React.FC<{r: number}> = ({r}) => (
  <g>
    <path
      d={`M ${-r} 0 C ${-r} ${-r * 0.62} ${-r * 0.7} ${-r * 1.06} 0 ${-r * 1.02} C ${r * 0.62} ${-r * 1.1} ${r * 1.1} ${-r * 0.55} ${r * 1.02} 0 C ${r * 1.12} ${r * 0.6} ${r * 0.6} ${r * 1.08} 0 ${r * 1.04} C ${-r * 0.6} ${r * 1.12} ${-r * 1.08} ${r * 0.6} ${-r} 0 Z`}
      fill="#a3221b"
      stroke="#5e0f0b"
      strokeWidth={r * 0.05}
    />
    <circle r={r * 0.72} fill="#b52a22" stroke="#7a1712" strokeWidth={r * 0.05} />
    <circle r={r * 0.6} fill="none" stroke="#e05a4a" strokeWidth={r * 0.025} opacity={0.6} />
    {/* giglio di Francia in rilievo */}
    <g transform={`scale(${r / 160})`} fill="#7a1712">
      <path d="M 0 -80 C -26 -40 -26 0 0 30 C 26 0 26 -40 0 -80 Z" />
      <path d="M -10 10 C -60 -10 -90 -60 -60 -70 C -40 -74 -30 -40 -10 -10 Z M 10 10 C 60 -10 90 -60 60 -70 C 40 -74 30 -40 10 -10 Z" />
      <rect x={-46} y={24} width={92} height={18} rx={6} />
      <path d="M -12 42 L 12 42 L 0 80 Z" />
    </g>
    <ellipse cx={-r * 0.35} cy={-r * 0.45} rx={r * 0.25} ry={r * 0.1} fill="#fff" opacity={0.25} transform={`rotate(-30 ${-r * 0.35} ${-r * 0.45})`} />
  </g>
);
