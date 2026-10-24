import React from 'react';
import {staticFile} from 'remotion';
import {OUT} from './Character';
import {FONT_HAND, FONT_PRINT, FONT_STAMP, FONT_STENCIL, FONT_TYPE} from './fonts';
import {clamp, ramp, rand} from './kit';

/* =====================================================================
 * OGGETTI E SCENOGRAFIE DELLA SECONDA GUERRA MONDIALE (video lungo 16:9 "Operation Mincemeat")
 * Stile della guida: contorno marrone scuro spesso, colori pieni, texture pittorica, luce calda di una lampada
 * (il "marchio") con cono visibile e pozza di luce. Scritte sempre dentro il mondo (carte, timbri, targhe).
 * ===================================================================== */

export const LAMP = '#ffcf73';
export const Paint: React.FC<{x?: number; y?: number; w: number; h: number; o?: number}> = ({x = 0, y = 0, w, h, o = 0.4}) => (
  <image href={staticFile('assets/paint.png')} x={x} y={y} width={w} height={h} preserveAspectRatio="none" style={{mixBlendMode: 'overlay'}} opacity={o} />
);

/* ---------------------------------------------------------------- LUCE */
/** Lampada a sospensione smaltata (verde) con cono di luce e pozza sul pavimento. */
export const HangLamp: React.FC<{x: number; y: number; cord?: number; floorY: number; spread?: number; t: number; on?: number; shade?: string; color?: string; swing?: number; id: string; pool?: boolean}> = ({
  x, y, cord = 400, floorY, spread = 520, t, on = 1, shade = '#2f5a3a', color = LAMP, swing = 1, id, pool = true,
}) => {
  const a = Math.sin(t * 1.1) * 1.4 * swing;
  const flick = 0.92 + 0.08 * Math.sin(t * 23) * Math.sin(t * 7.3);
  const o = on * flick;
  const h = floorY - y;
  const dx = Math.tan((a * Math.PI) / 180) * h;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}cone`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.55 * o} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
        <radialGradient id={`${id}pool`}>
          <stop offset="0%" stopColor={color} stopOpacity={0.5 * o} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <path d={`M ${x - 46} ${y + 24} L ${x + 46} ${y + 24} L ${x + dx + spread / 2} ${floorY} L ${x + dx - spread / 2} ${floorY} Z`} fill={`url(#${id}cone)`} style={{mixBlendMode: 'screen'}} />
      {pool && <ellipse cx={x + dx} cy={floorY} rx={spread * 0.62} ry={spread * 0.12} fill={`url(#${id}pool)`} style={{mixBlendMode: 'screen'}} />}
      <g transform={`rotate(${a} ${x} ${y - cord})`}>
        <line x1={x} y1={y - cord} x2={x} y2={y - 20} stroke="#1a1210" strokeWidth={6} />
        <path d={`M ${x - 70} ${y + 26} Q ${x - 60} ${y - 26} ${x} ${y - 30} Q ${x + 60} ${y - 26} ${x + 70} ${y + 26} Z`} fill={shade} stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
        <path d={`M ${x - 44} ${y - 10} Q ${x - 30} ${y - 22} ${x - 10} ${y - 24}`} stroke="#ffffff" strokeOpacity={0.3} strokeWidth={6} fill="none" strokeLinecap="round" />
        <ellipse cx={x} cy={y + 26} rx={70} ry={12} fill={color} opacity={0.9 * o} />
        <circle cx={x} cy={y + 30} r={20} fill="#fff6d8" opacity={o} />
        <circle cx={x} cy={y + 30} r={70} fill={color} opacity={0.25 * o} />
      </g>
    </g>
  );
};

/** Lampada da scrivania "banker" con paralume verde e alone. */
export const DeskLamp: React.FC<{x: number; y: number; s?: number; on?: number}> = ({x, y, s = 1, on = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={0} cy={-150} r={260} fill={LAMP} opacity={0.18 * on} />
    <ellipse cx={0} cy={-6} rx={70} ry={16} fill="#c9a24a" stroke={OUT} strokeWidth={6} />
    <rect x={-8} y={-130} width={16} height={124} fill="#c9a24a" stroke={OUT} strokeWidth={5} />
    <path d="M -120 -110 Q -110 -170 0 -176 Q 110 -170 120 -110 Z" fill="#2f6a3e" stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
    <path d="M -96 -150 Q -40 -168 20 -166" stroke="#ffffff" strokeOpacity={0.35} strokeWidth={7} fill="none" strokeLinecap="round" />
    <path d="M -118 -110 L 118 -110" stroke={LAMP} strokeWidth={8} opacity={on} />
  </g>
);

/* ---------------------------------------------------------------- PARETI E STANZE */
/** Parete d'ufficio inglese: boiserie di legno in basso, intonaco verde salvia in alto, cornicione. */
export const OfficeWall: React.FC<{x: number; y: number; w: number; h: number; panelH?: number; tone?: 'green' | 'cream' | 'grey'; seed?: number}> = ({x, y, w, h, panelH = 380, tone = 'green', seed = 1}) => {
  const upper = tone === 'green' ? ['#55624f', '#47533f'] : tone === 'cream' ? ['#b9ab88', '#a39572'] : ['#6c6f68', '#5a5d57'];
  const r = rand(seed);
  const n = Math.ceil(w / 260);
  return (
    <g>
      <defs>
        <linearGradient id={`ow${seed}${tone}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={upper[1]} />
          <stop offset="100%" stopColor={upper[0]} />
        </linearGradient>
      </defs>
      <rect x={x} y={y} width={w} height={h} fill={`url(#ow${seed}${tone})`} />
      {Array.from({length: 40}, (_, i) => (
        <rect key={i} x={x + r() * w} y={y + r() * (h - panelH)} width={60 + r() * 140} height={6 + r() * 10} fill="#000" opacity={0.05} />
      ))}
      <rect x={x} y={y} width={w} height={34} fill="#3a2a1c" />
      <rect x={x} y={y + 34} width={w} height={10} fill="#6e5236" />
      <rect x={x} y={y + h - panelH} width={w} height={panelH} fill="#4e321f" />
      <rect x={x} y={y + h - panelH} width={w} height={18} fill="#6e4a2e" stroke={OUT} strokeWidth={4} />
      {Array.from({length: n}, (_, i) => (
        <g key={i}>
          <rect x={x + i * 260 + 26} y={y + h - panelH + 46} width={208} height={panelH - 90} rx={6} fill="#5a3a24" stroke="#3a2416" strokeWidth={6} />
          <rect x={x + i * 260 + 40} y={y + h - panelH + 60} width={180} height={panelH - 118} rx={4} fill="none" stroke="#7a5236" strokeWidth={3} opacity={0.6} />
        </g>
      ))}
      <rect x={x} y={y + h - 26} width={w} height={26} fill="#2a1a10" />
    </g>
  );
};

/** Pavimento di assi (vista frontale, in prospettiva leggera). */
export const PlankFloor: React.FC<{x: number; y: number; w: number; h: number; tone?: [string, string]}> = ({x, y, w, h, tone = ['#5a3a24', '#3e281a']}) => (
  <g>
    <defs>
      <linearGradient id={`pf${tone[0].slice(1)}`} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0%" stopColor={tone[1]} />
        <stop offset="100%" stopColor={tone[0]} />
      </linearGradient>
    </defs>
    <rect x={x} y={y} width={w} height={h} fill={`url(#pf${tone[0].slice(1)})`} />
    {Array.from({length: Math.ceil(h / 40)}, (_, i) => (
      <line key={i} x1={x} x2={x + w} y1={y + i * 40 + i * i * 2} y2={y + i * 40 + i * i * 2} stroke="#2a1a10" strokeWidth={3} opacity={0.5} />
    ))}
  </g>
);

/** Finestra oscurata (blackout) con le strisce di carta a X contro le schegge, notte fuori con fari antiaerei. */
export const BlackoutWindow: React.FC<{x: number; y: number; w: number; h: number; t: number; lights?: boolean}> = ({x, y, w, h, t, lights = true}) => (
  <g>
    <rect x={x - 24} y={y - 24} width={w + 48} height={h + 48} fill="#3a2416" stroke={OUT} strokeWidth={6} />
    <defs>
      <clipPath id={`bw${x}${y}`}>
        <rect x={x} y={y} width={w} height={h} />
      </clipPath>
    </defs>
    <g clipPath={`url(#bw${x}${y})`}>
      <rect x={x} y={y} width={w} height={h} fill="#141c34" />
      {lights &&
        [0, 1].map((k) => {
          const a = Math.sin(t * 0.35 + k * 2.1) * 24 + (k ? 12 : -14);
          return <path key={k} d={`M ${x + w * (0.3 + k * 0.4)} ${y + h} l ${-30 + Math.tan((a * Math.PI) / 180) * h * 1.5} ${-h * 1.5} l 70 0 Z`} fill="#dfe8ff" opacity={0.12} />;
        })}
      <path d={`M ${x} ${y + h * 0.82} l ${w * 0.15} -40 l ${w * 0.1} 20 l ${w * 0.2} -60 l ${w * 0.15} 30 l ${w * 0.2} -50 l ${w * 0.2} 40 L ${x + w} ${y + h} L ${x} ${y + h} Z`} fill="#0a0e1c" />
    </g>
    <path d={`M ${x} ${y} L ${x + w} ${y + h} M ${x + w} ${y} L ${x} ${y + h} M ${x + w / 2} ${y} L ${x + w / 2} ${y + h} M ${x} ${y + h / 2} L ${x + w} ${y + h / 2}`} stroke="#e9dfc6" strokeWidth={14} opacity={0.85} />
    <rect x={x} y={y} width={w} height={h} fill="none" stroke="#3a2416" strokeWidth={12} />
    <rect x={x + w / 2 - 6} y={y} width={12} height={h} fill="#3a2416" />
  </g>
);

/** Orologio da parete (lancette a tempo reale o velocizzato). */
export const Clock: React.FC<{x: number; y: number; r?: number; h: number; m: number; face?: string}> = ({x, y, r = 70, h, m, face = '#f4ecd8'}) => {
  const ma = m * 6;
  const ha = (h % 12) * 30 + m * 0.5;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r + 10} fill="#3a2416" stroke={OUT} strokeWidth={6} />
      <circle r={r} fill={face} stroke={OUT} strokeWidth={4} />
      {Array.from({length: 12}, (_, i) => (
        <line key={i} x1={0} y1={-r * 0.82} x2={0} y2={-r * 0.95} stroke={OUT} strokeWidth={i % 3 ? 3 : 7} transform={`rotate(${i * 30})`} />
      ))}
      <line x1={0} y1={8} x2={0} y2={-r * 0.5} stroke={OUT} strokeWidth={9} strokeLinecap="round" transform={`rotate(${ha})`} />
      <line x1={0} y1={10} x2={0} y2={-r * 0.78} stroke={OUT} strokeWidth={6} strokeLinecap="round" transform={`rotate(${ma})`} />
      <circle r={7} fill={OUT} />
    </g>
  );
};

/** Schedario metallico verde oliva. */
export const FileCabinet: React.FC<{x: number; y: number; w?: number; h?: number; open?: number}> = ({x, y, w = 200, h = 420, open = 0}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={0} y={-h} width={w} height={h} rx={8} fill="#5d6650" stroke={OUT} strokeWidth={7} />
    {[0, 1, 2, 3].map((i) => (
      <g key={i} transform={`translate(0 ${i === 1 ? open * 40 : 0})`}>
        <rect x={12} y={-h + 14 + i * (h / 4)} width={w - 24} height={h / 4 - 22} rx={5} fill="#6d7660" stroke={OUT} strokeWidth={5} />
        <rect x={w / 2 - 30} y={-h + 34 + i * (h / 4)} width={60} height={16} rx={6} fill="#c9b27a" stroke={OUT} strokeWidth={4} />
        <rect x={w / 2 - 22} y={-h + 58 + i * (h / 4)} width={44} height={22} fill="#f4ecd8" stroke={OUT} strokeWidth={3} />
      </g>
    ))}
  </g>
);

/** Telefono di bachelite nero. */
export const Telephone: React.FC<{x: number; y: number; s?: number; lift?: number}> = ({x, y, s = 1, lift = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -70 0 L -52 -60 L 52 -60 L 70 0 Z" fill="#1a1614" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
    <circle cx={0} cy={-30} r={22} fill="#e9dfc6" stroke={OUT} strokeWidth={4} />
    <g transform={`translate(0 ${-70 - lift * 120}) rotate(${lift * -25})`}>
      <path d="M -80 0 Q -80 -26 -50 -22 L 50 -22 Q 80 -26 80 0 L 66 6 Q 50 -6 30 -6 L -30 -6 Q -50 -6 -66 6 Z" fill="#1a1614" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
    </g>
  </g>
);

/** Scrivania vista di fronte (il piano è una striscia, il fronte ha i cassetti). */
export const DeskFront2: React.FC<{x: number; y: number; w: number; h?: number; top?: number; tone?: string}> = ({x, y, w, h = 300, top = 40, tone = '#5a3a24'}) => (
  <g>
    <rect x={x} y={y} width={w} height={top} fill="#7a5236" stroke={OUT} strokeWidth={7} />
    <rect x={x + 20} y={y + top} width={w - 40} height={h} fill={tone} stroke={OUT} strokeWidth={7} />
    {[0, 1].map((k) => (
      <g key={k}>
        <rect x={x + 50 + k * (w - 380)} y={y + top + 30} width={280} height={h - 60} rx={6} fill="#4a2e1c" stroke={OUT} strokeWidth={5} />
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={x + 190 + k * (w - 380)} cy={y + top + 30 + (h - 60) * (0.18 + i * 0.32)} r={9} fill="#c9a24a" stroke={OUT} strokeWidth={3} />
        ))}
      </g>
    ))}
  </g>
);

/* ---------------------------------------------------------------- MAPPA DI GUERRA (lon/lat → mappa 1000×766) */
export const MAP_W = 1000;
export const MAP_H = 766;
/** Proiezione semplice: lon −14…46, lat 62…28. */
export const mxy = (lon: number, lat: number): [number, number] => [(lon + 14) * 0.74 * 22.52, (62 - lat) * 22.52];

type Poly = [number, number][];
const EURASIA: Poly = [
  [-9.3, 43.0], [-8.0, 43.7], [-5.8, 43.6], [-3.8, 43.45], [-1.8, 43.4], [-1.3, 44.5], [-1.2, 46.0], [-2.2, 47.1], [-4.4, 47.8], [-4.7, 48.4], [-3.0, 48.8], [-1.6, 48.65], [-1.9, 49.7], [-1.2, 49.4],
  [0.2, 49.5], [1.6, 50.2], [1.9, 51.0], [3.2, 51.35], [4.2, 52.0], [4.8, 53.0], [6.5, 53.5], [8.5, 53.7], [8.6, 55.0], [8.1, 56.5], [10.0, 57.6], [10.5, 56.4], [10.0, 55.0], [11.0, 54.3], [13.0, 54.4],
  [14.3, 53.9], [16.5, 54.5], [18.6, 54.7], [19.9, 54.4], [21.1, 55.7], [21.0, 56.8], [22.0, 57.7], [24.0, 57.0], [23.5, 58.5], [24.0, 59.4], [28.0, 59.5], [30.2, 59.9], [33.0, 61.0], [34.0, 63.0],
  [52.0, 63.0], [52.0, 36.5], [36.2, 36.6], [34.6, 36.8], [32.6, 36.1], [30.6, 36.8], [29.0, 36.6], [27.4, 37.0], [26.3, 38.3], [26.6, 39.4], [26.2, 40.0], [26.7, 40.4], [28.0, 40.5], [29.4, 40.8],
  [28.9, 41.0], [27.0, 40.9], [26.0, 40.7], [24.0, 40.9], [23.0, 40.6], [23.8, 39.9], [22.6, 40.0], [22.8, 39.2], [23.2, 38.8], [24.0, 38.2], [23.0, 37.9], [23.2, 37.3], [22.8, 36.5], [22.4, 36.4],
  [21.7, 36.8], [21.6, 37.6], [21.1, 37.9], [21.3, 38.4], [20.8, 38.8], [20.2, 39.5], [19.4, 40.4], [19.5, 41.3], [19.4, 42.0], [18.5, 42.5], [17.0, 43.4], [15.9, 43.6], [15.2, 44.2], [14.5, 45.0],
  [13.6, 45.6], [12.3, 45.4], [12.4, 44.2], [13.6, 43.5], [14.3, 42.3], [16.2, 41.9], [16.0, 41.5], [17.2, 40.9], [18.5, 40.1], [18.4, 39.8], [17.2, 40.4], [16.6, 39.6], [17.1, 39.0], [16.6, 38.4],
  [15.65, 37.95], [15.7, 38.6], [16.2, 38.9], [15.6, 40.0], [14.9, 40.25], [14.3, 40.8], [13.0, 41.25], [11.6, 42.2], [10.5, 42.9], [10.1, 43.9], [8.9, 44.4], [7.5, 43.8], [6.2, 43.1], [4.8, 43.4],
  [3.2, 43.0], [3.2, 42.0], [2.2, 41.4], [0.8, 40.7], [-0.3, 39.5], [0.2, 38.7], [-0.5, 38.3], [-0.8, 37.6], [-2.1, 36.7], [-4.4, 36.7], [-5.6, 36.0], [-6.3, 36.5], [-6.95, 37.2], [-7.4, 37.2],
  [-8.9, 37.0], [-8.8, 38.7], [-9.5, 38.8], [-8.9, 40.2], [-8.7, 41.9],
];
const AFRICA: Poly = [
  [-16, 26], [-13, 28], [-9.8, 29.5], [-9.6, 30.4], [-9.8, 31.5], [-8.5, 33.3], [-6.8, 34.0], [-6.0, 35.5], [-5.9, 35.8], [-5.3, 35.9], [-4.4, 35.2], [-2.9, 35.3], [-1.3, 35.3], [0.1, 35.9],
  [1.2, 36.5], [3.0, 36.8], [5.1, 36.8], [7.0, 37.0], [8.6, 36.9], [9.8, 37.3], [10.3, 36.8], [11.0, 37.1], [10.5, 36.4], [10.6, 35.8], [11.1, 35.2], [10.1, 34.3], [11.1, 33.3], [12.5, 32.8],
  [13.2, 32.9], [15.1, 32.4], [15.4, 31.6], [18.0, 30.8], [19.6, 30.5], [20.1, 31.2], [20.0, 32.1], [21.5, 32.9], [22.6, 32.8], [24.0, 32.0], [25.2, 31.6], [27.2, 31.4], [29.9, 31.2], [31.0, 31.6],
  [32.3, 31.3], [34.2, 31.3], [34.9, 32.8], [35.5, 33.9], [35.9, 35.5], [36.2, 36.6], [52, 36.5], [52, 26],
];
const BLACK_SEA: Poly = [
  [28.0, 41.6], [29.0, 41.2], [31.0, 41.1], [33.3, 42.0], [35.2, 42.0], [36.9, 41.3], [39.7, 41.0], [41.5, 41.5], [41.6, 42.6], [39.9, 43.4], [38.3, 44.5], [36.6, 45.2], [35.4, 45.0], [33.5, 44.4],
  [32.5, 45.3], [33.6, 45.9], [31.8, 46.6], [30.7, 46.5], [29.7, 45.4], [28.6, 44.0], [27.9, 43.0],
];
const AZOV: Poly = [[35.0, 45.6], [36.6, 45.4], [38.5, 46.8], [37.5, 47.1], [35.5, 46.6]];
const CASPIAN: Poly = [[47, 47], [52, 47], [52, 37], [49, 37.5], [49, 40], [47.5, 42], [47, 44.5]];
const ISLANDS: Record<string, Poly> = {
  britain: [[-5.7, 50.1], [-3, 50.6], [1.4, 51.2], [1.7, 52.7], [0.3, 53.4], [-0.1, 54.5], [-1.6, 55.6], [-2, 57], [-1.8, 57.6], [-3.3, 58.6], [-5, 58.6], [-6.2, 57.3], [-5.6, 56], [-4.8, 54.8], [-3.2, 54.2], [-3, 53.4], [-4.6, 52.8], [-4.2, 51.7], [-5.2, 51.7]],
  ireland: [[-6, 52.2], [-6.2, 53.9], [-5.6, 54.6], [-7.3, 55.3], [-8.3, 55.1], [-10, 54.2], [-9.9, 53.2], [-10.4, 51.9], [-8.5, 51.6]],
  scandinavia: [[5, 58], [5.3, 62], [10, 64], [14, 67.5], [19, 70], [25, 71], [28, 70.8], [24, 68.5], [24, 65.8], [21, 64.5], [19, 63], [17.5, 61], [18.5, 59.8], [16.5, 57.5], [16, 56.2], [13, 55.4], [12.5, 56.5], [11.2, 58.9], [10.5, 59.3], [8, 58.1]],
  finland: [[21.5, 60.5], [22.5, 60], [27, 60.4], [30, 61.5], [29.5, 64], [21.6, 63.3], [21.4, 61.5]],
  sicily: [[12.4, 37.8], [13.3, 38.2], [14.5, 38.05], [15.6, 38.3], [15.1, 37.4], [15.3, 37.0], [15.1, 36.65], [14.4, 36.8], [13.5, 37.2], [12.6, 37.6]],
  sardinia: [[8.4, 40.9], [9.2, 41.25], [9.8, 40.9], [9.7, 40.1], [9.6, 39.15], [9.0, 39.1], [8.4, 38.9], [8.4, 39.8]],
  corsica: [[9.4, 43.0], [9.5, 42.0], [9.2, 41.4], [8.6, 41.9], [8.6, 42.6]],
  crete: [[23.5, 35.3], [24.2, 35.6], [25.7, 35.3], [26.3, 35.25], [25.0, 34.95], [23.6, 35.2]],
  cyprus: [[32.3, 34.7], [34.6, 35.6], [33.9, 35.1], [33.0, 34.6]],
  mallorca: [[2.4, 39.6], [3.3, 39.9], [3.4, 39.4], [2.7, 39.4]],
  rhodes: [[27.7, 36.1], [28.2, 36.45], [28.1, 35.9]],
  euboea: [[22.9, 38.9], [24.6, 38.1], [24.2, 38.0], [23.1, 38.6]],
};
const pathOf = (pts: Poly) => 'M ' + pts.map(([lo, la]) => mxy(lo, la).map((v) => v.toFixed(1)).join(' ')).join(' L ') + ' Z';
export const islandPath = (name: string) => pathOf(ISLANDS[name]);

export type MapMark = {lon: number; lat: number; label: string; dx?: number; dy?: number; color?: string; p?: number};
/** Mappa del tavolo operativo: mare blu petrolio con griglia, terre color pergamena, etichette. Disegnata in 1000×766. */
export const WarMap: React.FC<{
  glow?: Record<string, number>; // isole evidenziate (sicily, sardinia…) 0..1
  marks?: MapMark[];
  labels?: boolean;
  sepia?: boolean;
  id: string;
  dim?: number;
}> = ({glow = {}, marks = [], labels = true, sepia = false, id, dim = 0}) => {
  const land = sepia ? '#d8c08e' : '#dccb9f';
  const sea = sepia ? '#7a6a4e' : '#2f4f5e';
  const grid = sepia ? '#94825f' : '#486a78';
  const r = rand(77);
  return (
    <g>
      <defs>
        <clipPath id={`${id}clip`}>
          <rect x={0} y={0} width={MAP_W} height={MAP_H} />
        </clipPath>
        <filter id={`${id}glow`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={6} />
        </filter>
      </defs>
      <g clipPath={`url(#${id}clip)`}>
        <rect x={0} y={0} width={MAP_W} height={MAP_H} fill={sea} />
        {Array.from({length: 13}, (_, i) => <line key={`v${i}`} x1={mxy(-10 + i * 5, 0)[0]} x2={mxy(-10 + i * 5, 0)[0]} y1={0} y2={MAP_H} stroke={grid} strokeWidth={1.6} />)}
        {Array.from({length: 8}, (_, i) => <line key={`h${i}`} y1={mxy(0, 30 + i * 5)[1]} y2={mxy(0, 30 + i * 5)[1]} x1={0} x2={MAP_W} stroke={grid} strokeWidth={1.6} />)}
        {Array.from({length: 26}, (_, i) => {
          const x = r() * MAP_W;
          const y = r() * MAP_H;
          return <path key={`w${i}`} d={`M ${x} ${y} q 5 -4 10 0 q 5 4 10 0`} stroke={grid} strokeWidth={2} fill="none" opacity={0.8} />;
        })}
        {[EURASIA, AFRICA, ...Object.values(ISLANDS)].map((p, i) => (
          <path key={i} d={pathOf(p)} fill={land} stroke="#6e5530" strokeWidth={2.4} strokeLinejoin="round" />
        ))}
        {[BLACK_SEA, AZOV, CASPIAN].map((p, i) => (
          <path key={`s${i}`} d={pathOf(p)} fill={sea} stroke="#6e5530" strokeWidth={2.4} strokeLinejoin="round" />
        ))}
        {/* rilievo leggero: ombre interne lungo le coste */}
        {[EURASIA, AFRICA].map((p, i) => (
          <path key={`h${i}`} d={pathOf(p)} fill="none" stroke="#b49a68" strokeWidth={7} strokeLinejoin="round" opacity={0.35} transform="translate(2 2)" />
        ))}
        {Object.entries(glow).map(([k, v]) =>
          v > 0.01 ? (
            <g key={k}>
              <path d={islandPath(k)} fill="#ffcf4a" opacity={0.7 * v} filter={`url(#${id}glow)`} transform={`translate(0 0)`} />
              <path d={islandPath(k)} fill={`rgba(255,${200 - v * 80},${80 - v * 60},${v})`} stroke="#6e3a10" strokeWidth={3} />
            </g>
          ) : null,
        )}
        {labels && (
          <g fontFamily={FONT_PRINT} fontWeight={700} fill="#5a4220" textAnchor="middle" letterSpacing={3}>
            <text x={mxy(-2.2, 53)[0]} y={mxy(-2.2, 53)[1]} fontSize={13}>BRITAIN</text>
            <text x={mxy(2.6, 46.8)[0]} y={mxy(2.6, 46.8)[1]} fontSize={18}>FRANCE</text>
            <text x={mxy(-4, 40)[0]} y={mxy(-4, 40)[1]} fontSize={18}>SPAIN</text>
            <text x={mxy(11, 51)[0]} y={mxy(11, 51)[1]} fontSize={18}>GERMANY</text>
            <text x={mxy(13.6, 42.6)[0]} y={mxy(13.6, 42.6)[1]} fontSize={15} transform={`rotate(-48 ${mxy(13.6, 42.6)[0]} ${mxy(13.6, 42.6)[1]})`}>ITALY</text>
            <text x={mxy(21.9, 39.6)[0]} y={mxy(21.9, 39.6)[1]} fontSize={13}>GREECE</text>
            <text x={mxy(33, 39)[0]} y={mxy(33, 39)[1]} fontSize={17}>TURKEY</text>
            <text x={mxy(38, 55)[0]} y={mxy(38, 55)[1]} fontSize={22}>RUSSIA</text>
            <text x={mxy(6, 31.5)[0]} y={mxy(6, 31.5)[1]} fontSize={20}>NORTH AFRICA</text>
            <text x={mxy(18.5, 34.6)[0]} y={mxy(18.5, 34.6)[1]} fontSize={14} fill="#a9c2c9" fontStyle="italic">MEDITERRANEAN SEA</text>
            <text x={mxy(14.1, 36.3)[0]} y={mxy(14.1, 36.3)[1]} fontSize={10} fill="#e9dfc6">SICILY</text>
            <text x={mxy(7.3, 40.2)[0]} y={mxy(7.3, 40.2)[1]} fontSize={10} fill="#e9dfc6">SARDINIA</text>
          </g>
        )}
        {marks.map((m, i) => {
          const [x, y] = mxy(m.lon, m.lat);
          const p = m.p ?? 1;
          if (p <= 0) return null;
          return (
            <g key={i} transform={`translate(${x} ${y}) scale(${ramp(p, 0, 1, 'back.out(2.5)')})`}>
              <circle r={6} fill={m.color ?? '#b02a2a'} stroke="#2a1a10" strokeWidth={2} />
              <circle r={2.4} fill="#fff" />
              <text x={m.dx ?? 9} y={(m.dy ?? 0) + 4} fontFamily={FONT_PRINT} fontWeight={700} fontSize={11} fill="#2a1a10" letterSpacing={1} stroke="#e9dfc6" strokeWidth={3} paintOrder="stroke">{m.label}</text>
            </g>
          );
        })}
        {dim > 0 && <rect x={0} y={0} width={MAP_W} height={MAP_H} fill="#000" opacity={dim} />}
      </g>
      <rect x={0} y={0} width={MAP_W} height={MAP_H} fill="none" stroke="#3a2416" strokeWidth={10} />
      <Paint w={MAP_W} h={MAP_H} o={0.35} />
    </g>
  );
};

/** Freccia di avanzata disegnata progressivamente lungo una spezzata (coordinate della mappa). */
export const MapArrow: React.FC<{pts: [number, number][]; p: number; color?: string; w?: number; dash?: boolean}> = ({pts, p, color = '#c0392b', w = 8, dash = false}) => {
  if (p <= 0) return null;
  const segs = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
  const tot = segs.reduce((a, b) => a + b, 0);
  let left = tot * clamp(p, 0, 1);
  const out: [number, number][] = [pts[0]];
  let ang = 0;
  for (let i = 0; i < segs.length && left > 0; i++) {
    const k = Math.min(1, left / segs[i]);
    const a = pts[i];
    const b = pts[i + 1];
    out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]);
    ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    left -= segs[i];
  }
  const e = out[out.length - 1];
  const d = 'M ' + out.map((q) => q.join(' ')).join(' L ');
  return (
    <g>
      <path d={d} stroke="#2a1a10" strokeWidth={w + 5} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash ? `${w * 2} ${w * 1.6}` : undefined} />
      <path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash ? `${w * 2} ${w * 1.6}` : undefined} />
      <g transform={`translate(${e[0]} ${e[1]}) rotate(${(ang * 180) / Math.PI})`}>
        <path d={`M ${w * 2.4} 0 L ${-w * 0.8} ${-w * 1.8} L ${-w * 0.8} ${w * 1.8} Z`} fill={color} stroke="#2a1a10" strokeWidth={3} strokeLinejoin="round" />
      </g>
    </g>
  );
};

/* ---------------------------------------------------------------- PEDINE DEL TAVOLO OPERATIVO */
/** Carro armato (pedina di legno dipinta), visto di 3/4. color: grigio (tedesco) o kaki (alleato). */
export const TankToken: React.FC<{color?: string; s?: number; dir?: number; t?: number}> = ({color = '#6a6d59', s = 1, dir = 1, t = 0}) => (
  <g transform={`scale(${s * dir} ${s})`}>
    <ellipse cx={0} cy={6} rx={96} ry={18} fill="#000" opacity={0.3} />
    <rect x={-86} y={-40} width={172} height={44} rx={22} fill="#2a2420" stroke={OUT} strokeWidth={6} />
    {[-60, -30, 0, 30, 60].map((x) => (
      <circle key={x} cx={x + ((t * 60) % 30) * 0} cy={-18} r={13} fill="#4a423a" stroke={OUT} strokeWidth={4} />
    ))}
    <path d="M -80 -40 L -66 -78 L 70 -78 L 84 -40 Z" fill={color} stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -36 -78 L -26 -110 L 34 -110 L 42 -78 Z" fill={color} stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
    <rect x={38} y={-102} width={90} height={12} rx={4} fill={color} stroke={OUT} strokeWidth={5} />
    <path d="M -60 -66 L 60 -66" stroke="#ffffff" strokeOpacity={0.2} strokeWidth={6} />
  </g>
);

/** Soldatino-pedina (sagoma con elmetto) su base tonda. */
export const SoldierToken: React.FC<{color?: string; s?: number; helmet?: 'de' | 'uk'}> = ({color = '#6a6d59', s = 1, helmet = 'de'}) => (
  <g transform={`scale(${s})`}>
    <ellipse cx={0} cy={0} rx={40} ry={12} fill="#3a2a1c" stroke={OUT} strokeWidth={4} />
    <path d="M -20 -4 L -24 -70 Q -24 -86 -8 -88 L 8 -88 Q 24 -86 24 -70 L 20 -4 Z" fill={color} stroke={OUT} strokeWidth={5} strokeLinejoin="round" />
    <circle cx={0} cy={-104} r={18} fill="#e9c7a4" stroke={OUT} strokeWidth={5} />
    {helmet === 'de' ? (
      <path d="M -24 -100 C -26 -130 26 -130 24 -100 L 28 -92 L -28 -92 Z" fill={color} stroke={OUT} strokeWidth={5} strokeLinejoin="round" />
    ) : (
      <g>
        <ellipse cx={0} cy={-112} rx={34} ry={8} fill={color} stroke={OUT} strokeWidth={4} />
        <path d="M -18 -112 C -18 -132 18 -132 18 -112 Z" fill={color} stroke={OUT} strokeWidth={4} />
      </g>
    )}
  </g>
);

/** Bandierina-spillo sulla mappa. */
export const FlagPin: React.FC<{color?: string; s?: number; label?: string; wave?: number}> = ({color = '#b02a2a', s = 1, label, wave = 0}) => (
  <g transform={`scale(${s})`}>
    <ellipse cx={0} cy={0} rx={14} ry={5} fill="#000" opacity={0.3} />
    <line x1={0} y1={0} x2={0} y2={-120} stroke="#2a1a10" strokeWidth={6} />
    <path d={`M 0 -120 Q 40 ${-128 + wave * 6} 80 -116 L 80 -76 Q 40 ${-84 + wave * 6} 0 -78 Z`} fill={color} stroke={OUT} strokeWidth={5} strokeLinejoin="round" />
    {label && <text x={40} y={-90} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={22} fill="#fff">{label}</text>}
    <circle cx={0} cy={-124} r={9} fill="#c9a24a" stroke={OUT} strokeWidth={4} />
  </g>
);

/** Nave da guerra (pedina) vista di lato. */
export const ShipToken: React.FC<{color?: string; s?: number}> = ({color = '#7a8590', s = 1}) => (
  <g transform={`scale(${s})`}>
    <path d="M -150 -20 L 150 -20 L 120 20 L -130 20 Z" fill={color} stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
    <rect x={-60} y={-60} width={90} height={40} fill={color} stroke={OUT} strokeWidth={6} />
    <rect x={-30} y={-96} width={30} height={36} fill={color} stroke={OUT} strokeWidth={5} />
    <line x1={60} y1={-50} x2={130} y2={-58} stroke={OUT} strokeWidth={8} strokeLinecap="round" />
    <line x1={-110} y1={-40} x2={-170} y2={-46} stroke={OUT} strokeWidth={8} strokeLinecap="round" />
  </g>
);

/* ---------------------------------------------------------------- CARTE, DOCUMENTI, TIMBRI */
/** Foglio di carta (lettera, memo) con righe di testo dattiloscritto; `typed` 0..1 rivela le righe. */
export const Paper: React.FC<{
  w: number; h: number; lines?: string[]; title?: string; typed?: number; tone?: string; font?: string; size?: number; rot?: number; x?: number; y?: number; hand?: boolean; header?: React.ReactNode; lineH?: number; color?: string;
}> = ({w, h, lines = [], title, typed = 1, tone = '#f3ead2', font = FONT_TYPE, size = 30, rot = 0, x = 0, y = 0, hand = false, header, lineH, color = '#2a2420'}) => {
  const total = lines.reduce((a, l) => a + l.length, 0);
  let left = Math.round(total * clamp(typed, 0, 1));
  const lh = lineH ?? size * 1.45;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <rect x={-w / 2 + 10} y={-h / 2 + 14} width={w} height={h} fill="#000" opacity={0.28} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={tone} stroke={OUT} strokeWidth={5} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="url(#none)" />
      {header}
      {title && (
        <text x={0} y={-h / 2 + size * 2.2} textAnchor="middle" fontFamily={font} fontSize={size * 1.25} fill={color} letterSpacing={2}>
          {title}
        </text>
      )}
      {lines.map((l, i) => {
        const n = Math.max(0, Math.min(l.length, left));
        left -= l.length;
        if (n <= 0) return null;
        return (
          <text key={i} x={-w / 2 + size * 1.3} y={-h / 2 + (title ? size * 4 : size * 2.2) + i * lh} fontFamily={hand ? FONT_HAND : font} fontSize={hand ? size * 1.25 : size} fill={hand ? '#1f3a7a' : color}>
            {l.slice(0, n)}
          </text>
        );
      })}
    </g>
  );
};

/** Timbro di gomma che sbatte sulla carta: p = progresso (0 sopra, 1 impresso). */
export const Stamp: React.FC<{text: string; x: number; y: number; p: number; rot?: number; size?: number; color?: string; sub?: string; box?: boolean}> = ({text, x, y, p, rot = -12, size = 70, color = '#b3261e', sub, box = true}) => {
  if (p <= 0) return null;
  const k = ramp(p, 0, 1, 'power3.in');
  const sc = 1 + (1 - k) * 1.4;
  const w = text.length * size * 0.72 + size * 0.8;
  const h = size * (sub ? 1.9 : 1.35);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`} opacity={0.35 + 0.65 * k}>
      {box && <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={size * 0.12} fill="none" stroke={color} strokeWidth={size * 0.1} />}
      <text x={0} y={sub ? -size * 0.05 : size * 0.36} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={size} fill={color} letterSpacing={size * 0.06}>
        {text}
      </text>
      {sub && (
        <text x={0} y={size * 0.62} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={size * 0.42} fill={color} letterSpacing={size * 0.05}>
          {sub}
        </text>
      )}
      {/* inchiostro irregolare */}
      {Array.from({length: 14}, (_, i) => {
        const r = rand(i * 13 + text.length)();
        const r2 = rand(i * 31 + 7)();
        return <rect key={i} x={-w / 2 + r * w} y={-h / 2 + r2 * h} width={size * 0.3} height={size * 0.08} fill="#f3ead2" opacity={0.55} />;
      })}
    </g>
  );
};

/** Cartellina manila con linguetta e scritta. open: 0 chiusa, 1 aperta (copertina ribaltata). */
export const Folder: React.FC<{w: number; h: number; label?: string; open?: number; tab?: string; x?: number; y?: number; rot?: number; children?: React.ReactNode}> = ({w, h, label, open = 0, tab, x = 0, y = 0, rot = 0, children}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-w / 2 + 12} y={-h / 2 + 16} width={w} height={h} fill="#000" opacity={0.3} />
    <path d={`M ${-w / 2} ${-h / 2} L ${-w / 2 + w * 0.3} ${-h / 2} L ${-w / 2 + w * 0.34} ${-h / 2 - 40} L ${-w / 2 + w * 0.62} ${-h / 2 - 40} L ${-w / 2 + w * 0.66} ${-h / 2} L ${w / 2} ${-h / 2} L ${w / 2} ${h / 2} L ${-w / 2} ${h / 2} Z`} fill="#c9a86a" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
    {tab && <text x={-w / 2 + w * 0.48} y={-h / 2 - 10} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={26} fill="#3a2a1a">{tab}</text>}
    <g>{children}</g>
    {open < 1 && (
      <g transform={`translate(${-w / 2} 0) scale(${1 - 2 * clamp(open, 0, 1)} 1) translate(${w / 2} 0)`}>
        <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={open > 0.5 ? '#b8975a' : '#d8b878'} stroke={OUT} strokeWidth={6} />
        {open < 0.5 && label && (
          <g>
            <rect x={-w * 0.36} y={-h * 0.18} width={w * 0.72} height={h * 0.22} fill="#f3ead2" stroke={OUT} strokeWidth={4} />
            <text x={0} y={-h * 0.18 + h * 0.15} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={Math.min(h * 0.12, (w * 0.66) / (label.length * 0.62))} fill="#2a2420">
              {label}
            </text>
          </g>
        )}
      </g>
    )}
  </g>
);

/** Foto in bianco e nero con bordo bianco (contenuto = children disegnati in 0..w × 0..h). */
export const Photo: React.FC<{w: number; h: number; x?: number; y?: number; rot?: number; children?: React.ReactNode; caption?: string; id: string; back?: React.ReactNode; flip?: number}> = ({w, h, x = 0, y = 0, rot = 0, children, caption, id, back, flip = 0}) => {
  const sx = Math.cos(clamp(flip, 0, 1) * Math.PI);
  const showBack = sx < 0;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${Math.max(0.02, Math.abs(sx))} 1)`}>
      <rect x={-w / 2 - 20 + 8} y={-h / 2 - 20 + 12} width={w + 40} height={h + (caption ? 90 : 40)} fill="#000" opacity={0.3} />
      <rect x={-w / 2 - 20} y={-h / 2 - 20} width={w + 40} height={h + (caption ? 90 : 40)} fill="#f4f0e6" stroke={OUT} strokeWidth={5} />
      {showBack ? (
        <g>{back}</g>
      ) : (
        <g>
          <defs>
            <clipPath id={`${id}ph`}>
              <rect x={-w / 2} y={-h / 2} width={w} height={h} />
            </clipPath>
            <filter id={`${id}bw`}>
              <feColorMatrix type="saturate" values="0.05" />
            </filter>
          </defs>
          <g clipPath={`url(#${id}ph)`} filter={`url(#${id}bw)`}>
            <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#9a9488" />
            <g transform={`translate(${-w / 2} ${-h / 2})`}>{children}</g>
          </g>
          {caption && (
            <text x={0} y={h / 2 + 52} textAnchor="middle" fontFamily={FONT_HAND} fontSize={44} fill="#1f3a7a">
              {caption}
            </text>
          )}
        </g>
      )}
    </g>
  );
};

/** Cartellino d'archivio con nome e ruolo (presentazione dei personaggi dentro il mondo). */
export const NameTag: React.FC<{x: number; y: number; name: string; role: string; p: number; rot?: number; w?: number}> = ({x, y, name, role, p, rot = -3, w = 520}) => {
  if (p <= 0) return null;
  const k = ramp(p, 0, 1, 'back.out(2)');
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot + (1 - k) * 10}) scale(${0.6 + 0.4 * k})`} opacity={clamp(p * 3, 0, 1)}>
      <rect x={-w / 2 + 8} y={-50 + 10} width={w} height={130} fill="#000" opacity={0.3} />
      <rect x={-w / 2} y={-50} width={w} height={130} fill="#f3ead2" stroke={OUT} strokeWidth={5} />
      <rect x={-w / 2} y={-50} width={w} height={22} fill="#b3261e" />
      <text x={0} y={22} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={Math.min(46, (w * 0.9) / (name.length * 0.55))} fill="#2a2420" letterSpacing={2}>
        {name}
      </text>
      <text x={0} y={62} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={Math.min(26, (w * 0.92) / (role.length * 0.58))} fill="#4a3a2a">
        {role}
      </text>
      <circle cx={-w / 2 + 22} cy={-39} r={7} fill="#e9dfc6" />
    </g>
  );
};

/** Busta da lettera chiusa (con francobollo e indirizzo scritto a mano). */
export const Letter: React.FC<{w?: number; h?: number; to?: string; x?: number; y?: number; rot?: number; seal?: boolean; stamp?: boolean; tone?: string; heart?: boolean}> = ({w = 360, h = 230, to, x = 0, y = 0, rot = 0, seal = false, stamp = true, tone = '#efe4c8', heart = false}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-w / 2 + 8} y={-h / 2 + 12} width={w} height={h} fill="#000" opacity={0.28} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} fill={tone} stroke={OUT} strokeWidth={5} />
    <path d={`M ${-w / 2} ${-h / 2} L 0 ${h * 0.08} L ${w / 2} ${-h / 2}`} fill="none" stroke="#b9a882" strokeWidth={4} />
    {stamp && (
      <g transform={`translate(${w / 2 - 50} ${-h / 2 + 46})`}>
        <rect x={-30} y={-36} width={60} height={72} fill="#b3261e" stroke="#f3ead2" strokeWidth={5} strokeDasharray="6 4" />
        <circle cx={0} cy={-4} r={16} fill="#f3d9a8" />
      </g>
    )}
    {to && (
      <text x={-w / 2 + 40} y={h * 0.25} fontFamily={FONT_HAND} fontSize={Math.min(44, (w * 0.8) / (to.length * 0.42))} fill="#1f3a7a">
        {to}
      </text>
    )}
    {seal && <circle cx={0} cy={h * 0.08} r={24} fill="#a3201a" stroke="#6a1212" strokeWidth={4} />}
    {heart && <path d={`M 0 ${h * 0.02} C -30 ${-h * 0.2} -60 ${h * 0.05} 0 ${h * 0.24} C 60 ${h * 0.05} 30 ${-h * 0.2} 0 ${h * 0.02} Z`} fill="#c0303a" stroke="#6a1212" strokeWidth={3} transform={`translate(${-w * 0.25} ${-h * 0.05}) scale(0.6)`} />}
  </g>
);

/** Valigetta di pelle con catena e manetta (aperta: coperchio sollevato, lettere dentro). */
export const Briefcase: React.FC<{x?: number; y?: number; s?: number; open?: number; chain?: number; rot?: number; wet?: boolean}> = ({x = 0, y = 0, s = 1, open = 0, chain = 0, rot = 0, wet = false}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <ellipse cx={10} cy={150} rx={240} ry={26} fill="#000" opacity={0.3} />
    {/* coperchio aperto */}
    {open > 0 && (
      <g transform={`translate(0 -60) scale(1 ${-clamp(open, 0, 1)}) translate(0 60)`}>
        <rect x={-220} y={-60} width={440} height={60} rx={14} fill="#4e2c18" stroke={OUT} strokeWidth={7} />
      </g>
    )}
    {open > 0.3 && (
      <g opacity={clamp((open - 0.3) * 2, 0, 1)}>
        {[-120, -20, 80].map((xx, i) => (
          <g key={i} transform={`translate(${xx} ${-80 - i * 6}) rotate(${-6 + i * 5})`}>
            <rect x={-70} y={-60} width={150} height={110} fill="#f3ead2" stroke={OUT} strokeWidth={4} />
            <text x={5} y={-20} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={20} fill="#b3261e">TOP SECRET</text>
            {[0, 1, 2].map((k) => <line key={k} x1={-50} x2={60} y1={6 + k * 14} y2={6 + k * 14} stroke="#8a7a62" strokeWidth={4} />)}
          </g>
        ))}
      </g>
    )}
    <rect x={-220} y={-60} width={440} height={200} rx={20} fill={wet ? '#3e2414' : '#6a3a1e'} stroke={OUT} strokeWidth={8} />
    <rect x={-200} y={-40} width={400} height={160} rx={14} fill="none" stroke="#8a5a32" strokeWidth={4} strokeDasharray="10 8" />
    <path d="M -70 -60 Q -70 -120 0 -120 Q 70 -120 70 -60" fill="none" stroke={OUT} strokeWidth={22} />
    <path d="M -70 -60 Q -70 -120 0 -120 Q 70 -120 70 -60" fill="none" stroke="#4e2c18" strokeWidth={13} />
    {[-110, 110].map((xx) => <rect key={xx} x={xx - 22} y={-66} width={44} height={36} rx={6} fill="#d4b45a" stroke={OUT} strokeWidth={5} />)}
    {wet && <path d="M -180 100 Q -100 120 0 104 Q 100 90 180 110" stroke="#9fb6c4" strokeWidth={6} fill="none" opacity={0.5} />}
    {chain > 0 && (
      <g>
        {Array.from({length: Math.round(9 * chain)}, (_, i) => (
          <ellipse key={i} cx={-30 - i * 30} cy={-120 - i * 18 - Math.sin(i * 0.7) * 10} rx={18} ry={10} fill="none" stroke="#c9d6e3" strokeWidth={8} transform={`rotate(${30 + (i % 2) * 60} ${-30 - i * 30} ${-120 - i * 18})`} />
        ))}
        {chain > 0.95 && (
          <g transform="translate(-320 -280)">
            <circle r={44} fill="none" stroke="#c9d6e3" strokeWidth={12} />
            <circle r={44} fill="none" stroke={OUT} strokeWidth={3} />
          </g>
        )}
      </g>
    )}
  </g>
);

/** Macchina da scrivere vista di 3/4 con il foglio infilato (children = testo sul foglio, in 0..380 × 0..300). */
export const Typewriter: React.FC<{x: number; y: number; s?: number; carriage?: number; children?: React.ReactNode; t?: number; typing?: boolean}> = ({x, y, s = 1, carriage = 0, children, t = 0, typing = false}) => {
  const hop = typing ? Math.abs(Math.sin(t * 22)) * 4 : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g transform={`translate(${-carriage * 120} 0)`}>
        <rect x={-210} y={-420} width={420} height={330} fill="#f3ead2" stroke={OUT} strokeWidth={5} />
        <g transform="translate(-190 -400)">{children}</g>
        <rect x={-300} y={-110} width={600} height={50} rx={24} fill="#1d1a18" stroke={OUT} strokeWidth={6} />
        <circle cx={-310} cy={-85} r={30} fill="#2a2420" stroke={OUT} strokeWidth={5} />
        <circle cx={310} cy={-85} r={30} fill="#2a2420" stroke={OUT} strokeWidth={5} />
        <path d="M -330 -100 L -380 -150" stroke="#c9cbc0" strokeWidth={10} strokeLinecap="round" />
      </g>
      <path d="M -280 -60 L 280 -60 L 330 120 L -330 120 Z" fill="#2a2a2e" stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
      <path d="M -260 -50 L 260 -50" stroke="#ffffff" strokeOpacity={0.15} strokeWidth={8} />
      {[0, 1, 2, 3].map((row) =>
        Array.from({length: 11 - row}, (_, i) => {
          const kx = -230 + row * 22 + i * 46;
          const ky = -10 + row * 32;
          const press = typing && (Math.floor(t * 11) + i * 3 + row) % 9 === 0 ? 4 : 0;
          return (
            <g key={`${row}-${i}`}>
              <circle cx={kx} cy={ky + press + hop * 0} r={17} fill="#e9dfc6" stroke={OUT} strokeWidth={4} />
            </g>
          );
        }),
      )}
      <rect x={-130} y={100} width={260} height={20} rx={10} fill="#e9dfc6" stroke={OUT} strokeWidth={4} />
    </g>
  );
};

/* ---------------------------------------------------------------- OGGETTI VARI */
/** Bidone d'acciaio (il "contenitore" del corpo) con etichetta stencil; fog = nebbia di ghiaccio secco 0..1. */
export const Canister: React.FC<{x: number; y: number; s?: number; label?: number; open?: number; t: number; fog?: number; cut?: number}> = ({x, y, s = 1, label = 1, open = 0, t, fog = 0, cut = 0}) => {
  const W = 230;
  const H = 760;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={0} rx={W * 0.75} ry={34} fill="#000" opacity={0.35} />
      <defs>
        <linearGradient id="canSteel" x1="0" x2="1">
          <stop offset="0%" stopColor="#5d6a70" />
          <stop offset="35%" stopColor="#b9c4c8" />
          <stop offset="55%" stopColor="#8a979c" />
          <stop offset="100%" stopColor="#4a555a" />
        </linearGradient>
      </defs>
      <rect x={-W / 2} y={-H} width={W} height={H} fill="url(#canSteel)" stroke={OUT} strokeWidth={7} />
      <ellipse cx={0} cy={0} rx={W / 2} ry={22} fill="#6e7a80" stroke={OUT} strokeWidth={6} />
      {[0.15, 0.5, 0.85].map((k) => <rect key={k} x={-W / 2 - 6} y={-H * k - 10} width={W + 12} height={20} rx={4} fill="#7d8a90" stroke={OUT} strokeWidth={5} />)}
      {cut > 0 && (
        <g opacity={cut}>
          <rect x={-W / 2 + 18} y={-H + 40} width={W - 36} height={H - 80} fill="#20313a" stroke="#9fd0e6" strokeWidth={4} strokeDasharray="12 8" />
          {Array.from({length: 18}, (_, i) => {
            const r = rand(i + 5);
            const cx = -W / 2 + 26 + r() * (W - 70);
            const cy = -H + 60 + r() * (H - 140);
            return <rect key={i} x={cx} y={cy} width={22} height={22} rx={4} fill="#e9f6ff" opacity={0.85} transform={`rotate(${r() * 40} ${cx + 11} ${cy + 11})`} />;
          })}
          <path d={`M 0 ${-H + 120} C -40 ${-H + 200} 40 ${-H + 300} 0 ${-H + 380} C -40 ${-H + 460} 40 ${-H + 560} 0 ${-120}`} stroke="#9fd0e6" strokeWidth={5} fill="none" strokeDasharray="10 8" opacity={0.6} />
        </g>
      )}
      {label > 0 && (
        <g opacity={clamp(label, 0, 1)}>
          <rect x={-W / 2 + 12} y={-H * 0.68} width={W - 24} height={H * 0.26} fill="#d9c79c" stroke={OUT} strokeWidth={4} />
          <text x={0} y={-H * 0.6} textAnchor="middle" fontFamily={FONT_STENCIL} fontWeight={700} fontSize={30} fill="#2a2420">HANDLE</text>
          <text x={0} y={-H * 0.555} textAnchor="middle" fontFamily={FONT_STENCIL} fontWeight={700} fontSize={30} fill="#2a2420">WITH CARE</text>
          <text x={0} y={-H * 0.495} textAnchor="middle" fontFamily={FONT_STENCIL} fontWeight={700} fontSize={22} fill="#b3261e">OPTICAL</text>
          <text x={0} y={-H * 0.455} textAnchor="middle" fontFamily={FONT_STENCIL} fontWeight={700} fontSize={22} fill="#b3261e">INSTRUMENTS</text>
        </g>
      )}
      {/* coperchio */}
      <g transform={`translate(${open * 160} ${-H - open * 120}) rotate(${open * 50})`}>
        <ellipse cx={0} cy={0} rx={W / 2 + 10} ry={24} fill="#8a979c" stroke={OUT} strokeWidth={6} />
        <rect x={-20} y={-26} width={40} height={20} rx={6} fill="#5d6a70" stroke={OUT} strokeWidth={4} />
      </g>
      {fog > 0 &&
        Array.from({length: 9}, (_, i) => {
          const r = rand(i * 7 + 3);
          const ph = (t * (0.25 + r() * 0.2) + r()) % 1;
          const fx = (r() - 0.5) * W * 0.8 + Math.sin(t * 0.8 + i) * 30 + ph * (r() - 0.5) * 300;
          const fy = -H - ph * 260 + (i > 5 ? H * 0.95 : 0) * (1 - ph) * 0;
          return <circle key={i} cx={fx} cy={fy} r={60 + ph * 120} fill="#f2f8ff" opacity={fog * 0.45 * (1 - ph)} />;
        })}
    </g>
  );
};

/** Sottomarino visto di lato (classe S): scafo, torretta, cannone. Emerso = livello del mare a y=0. */
export const Submarine: React.FC<{x: number; y: number; s?: number; t?: number; name?: string}> = ({x, y, s = 1, name}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -900 10 Q -880 -60 -700 -70 L 640 -70 Q 860 -60 930 -10 Q 880 40 640 60 L -700 60 Q -880 50 -900 10 Z" fill="#3a434a" stroke={OUT} strokeWidth={9} strokeLinejoin="round" />
    <path d="M -700 -70 L 640 -70 Q 760 -66 840 -44 L -760 -44 Q -760 -64 -700 -70 Z" fill="#4c565e" />
    <path d="M -120 -70 L -100 -250 L 160 -250 L 200 -70 Z" fill="#3a434a" stroke={OUT} strokeWidth={9} strokeLinejoin="round" />
    <rect x={-80} y={-280} width={220} height={36} rx={8} fill="#2e353b" stroke={OUT} strokeWidth={7} />
    <line x1={40} y1={-280} x2={40} y2={-420} stroke={OUT} strokeWidth={14} />
    <line x1={90} y1={-280} x2={90} y2={-380} stroke={OUT} strokeWidth={10} />
    <g transform="translate(-330 -70)">
      <rect x={-30} y={-50} width={60} height={50} fill="#3a434a" stroke={OUT} strokeWidth={6} />
      <line x1={0} y1={-40} x2={150} y2={-60} stroke={OUT} strokeWidth={16} strokeLinecap="round" />
    </g>
    {Array.from({length: 18}, (_, i) => <line key={i} x1={-640 + i * 72} x2={-640 + i * 72} y1={-66} y2={-46} stroke="#2a3136" strokeWidth={4} />)}
    {name && (
      <text x={30} y={-150} textAnchor="middle" fontFamily={FONT_STENCIL} fontWeight={700} fontSize={56} fill="#d9dee2" letterSpacing={6}>
        {name}
      </text>
    )}
  </g>
);

/** Furgone degli anni '40 visto di lato, con i fari. wheel = rotazione delle ruote. */
export const Van: React.FC<{x: number; y: number; s?: number; wheel?: number; lights?: number; dir?: number; driver?: React.ReactNode}> = ({x, y, s = 1, wheel = 0, lights = 1, dir = 1, driver}) => (
  <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`}>
    {lights > 0 && <path d="M 300 -110 L 1100 -230 L 1100 60 Z" fill="#fff2b8" opacity={0.22 * lights} />}
    <ellipse cx={0} cy={10} rx={360} ry={22} fill="#000" opacity={0.4} />
    <path d="M -330 -40 L -330 -330 Q -330 -350 -300 -350 L 120 -350 Q 160 -350 180 -320 L 260 -200 L 320 -180 Q 340 -170 340 -140 L 340 -40 Z" fill="#2f4a3a" stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
    <path d="M 130 -320 L 240 -200 L 130 -200 Z" fill="#8fb0c4" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
    <g transform="translate(160 -210)">{driver}</g>
    <line x1={110} y1={-340} x2={110} y2={-40} stroke={OUT} strokeWidth={5} />
    <rect x={300} y={-150} width={34} height={28} rx={6} fill="#fff2b8" stroke={OUT} strokeWidth={4} />
    <rect x={-330} y={-60} width={670} height={20} fill="#1d2a22" />
    {[-210, 210].map((wx) => (
      <g key={wx} transform={`translate(${wx} -30) rotate(${wheel})`}>
        <circle r={62} fill="#1a1614" stroke={OUT} strokeWidth={6} />
        <circle r={30} fill="#8a8a80" stroke={OUT} strokeWidth={5} />
        <line x1={-28} x2={28} y1={0} y2={0} stroke={OUT} strokeWidth={5} />
        <line y1={-28} y2={28} x1={0} x2={0} stroke={OUT} strokeWidth={5} />
      </g>
    ))}
  </g>
);

/** Lapide (cimitero di Huelva). lines: righe incise; reveal dell'ultima riga incisa (0..1). */
export const Gravestone: React.FC<{x: number; y: number; s?: number; lines: string[]; newLine?: string; carve?: number; t?: number}> = ({x, y, s = 1, lines, newLine, carve = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={300} ry={30} fill="#000" opacity={0.3} />
    <path d="M -230 0 L -230 -520 Q -230 -640 0 -650 Q 230 -640 230 -520 L 230 0 Z" fill="#e8e2d4" stroke={OUT} strokeWidth={8} />
    <path d="M -200 -40 L -200 -510 Q -200 -610 0 -618 Q 200 -610 200 -510 L 200 -40 Z" fill="none" stroke="#b8b0a0" strokeWidth={4} />
    <path d="M 0 -590 L 0 -520 M -26 -566 L 26 -566" stroke="#8a8274" strokeWidth={10} strokeLinecap="round" />
    {lines.map((l, i) => (
      <text key={i} x={0} y={-460 + i * 54} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={l.length > 18 ? 30 : 38} fill="#5a5246" letterSpacing={2}>
        {l}
      </text>
    ))}
    {newLine && carve > 0 && (
      <text x={0} y={-460 + lines.length * 54 + 10} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={28} fill="#3a342c" letterSpacing={1}>
        {newLine.slice(0, Math.round(newLine.length * clamp(carve, 0, 1)))}
      </text>
    )}
  </g>
);

/** Calendario a strappo (giorno/mese grande). */
export const TearCalendar: React.FC<{x: number; y: number; s?: number; top: string; big: string; sub?: string; rot?: number}> = ({x, y, s = 1, top, big, sub, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-120 + 8} y={-150 + 10} width={240} height={290} fill="#000" opacity={0.3} />
    <rect x={-120} y={-150} width={240} height={290} rx={8} fill="#f4efe2" stroke={OUT} strokeWidth={6} />
    <rect x={-120} y={-150} width={240} height={70} rx={8} fill="#b3261e" stroke={OUT} strokeWidth={6} />
    <text x={0} y={-102} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={36} fill="#fff" letterSpacing={3}>{top}</text>
    <text x={0} y={52} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={big.length > 3 ? 90 : 130} fill="#2a2420">{big}</text>
    {sub && <text x={0} y={112} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={30} fill="#6a5a4a" letterSpacing={3}>{sub}</text>}
  </g>
);

/** Lente d'ingrandimento. */
export const Magnifier: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = -30}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-16} y={90} width={32} height={170} rx={12} fill="#4e2c18" stroke={OUT} strokeWidth={6} />
    <circle r={100} fill="#cfe6f0" fillOpacity={0.25} stroke="#c9a24a" strokeWidth={18} />
    <circle r={100} fill="none" stroke={OUT} strokeWidth={4} />
    <path d="M -60 -40 Q -40 -70 -6 -76" stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.7} />
  </g>
);

/** Macchina fotografica a soffietto su treppiede, con lampeggiatore. flash 0..1. */
export const TripodCamera: React.FC<{x: number; y: number; s?: number; flash?: number}> = ({x, y, s = 1, flash = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M 0 -300 L -120 0 M 0 -300 L 120 0 M 0 -300 L 10 0" stroke="#3a2416" strokeWidth={14} strokeLinecap="round" />
    <rect x={-90} y={-420} width={120} height={120} rx={8} fill="#1d1a18" stroke={OUT} strokeWidth={6} />
    <path d="M 30 -400 L 130 -390 L 130 -330 L 30 -320 Z" fill="#2a2420" stroke={OUT} strokeWidth={5} />
    {[0, 1, 2, 3].map((i) => <line key={i} x1={50 + i * 20} y1={-396 + i} x2={50 + i * 20} y2={-324 - i} stroke="#4a423a" strokeWidth={4} />)}
    <circle cx={140} cy={-360} r={30} fill="#3a3430" stroke={OUT} strokeWidth={6} />
    <circle cx={140} cy={-360} r={14} fill="#8fb8c9" />
    <g transform="translate(-60 -470)">
      <path d="M -50 -50 L 50 -50 L 20 0 L -20 0 Z" fill="#c9cbc0" stroke={OUT} strokeWidth={5} />
      <circle cx={0} cy={-40} r={18} fill={flash > 0.05 ? '#ffffff' : '#e9e4da'} />
      {flash > 0.05 && <circle cx={0} cy={-40} r={60 + flash * 400} fill="#fffbe8" opacity={flash * 0.8} />}
    </g>
  </g>
);

/** Ciglio (enorme, in primo piano macro). */
export const Eyelash: React.FC<{x: number; y: number; s?: number; rot?: number; glow?: number}> = ({x, y, s = 1, rot = 0, glow = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {glow > 0 && <path d="M -160 30 Q -20 -60 170 -20" stroke="#ffe48a" strokeWidth={30} fill="none" strokeLinecap="round" opacity={glow * 0.5} />}
    <path d="M -160 30 Q -20 -60 170 -20" stroke="#1a1210" strokeWidth={9} fill="none" strokeLinecap="round" />
    <circle cx={-160} cy={30} r={8} fill="#3a2a22" />
  </g>
);

/** Amo da pesca con esca (una busta). */
export const Hook: React.FC<{x: number; y: number; s?: number; len?: number; swing?: number; bait?: React.ReactNode}> = ({x, y, s = 1, len = 600, swing = 0, bait}) => (
  <g transform={`translate(${x} ${y}) rotate(${swing}) scale(${s})`}>
    <line x1={0} y1={-len} x2={0} y2={-30} stroke="#d9dee2" strokeWidth={4} />
    <path d="M 0 -30 L 0 60 Q 0 110 -40 110 Q -80 110 -80 70 L -68 60" stroke="#9aa4aa" strokeWidth={12} fill="none" strokeLinecap="round" />
    <path d="M -80 70 L -60 54" stroke="#9aa4aa" strokeWidth={10} strokeLinecap="round" />
    <g transform="translate(-40 110)">{bait}</g>
  </g>
);

/** Pesce da cartone (bocca aperta, occhio grande). mouth 0..1; stache = baffetto. */
export const Fish: React.FC<{x: number; y: number; s?: number; mouth?: number; color?: string; dir?: number; stache?: boolean; eye?: number}> = ({x, y, s = 1, mouth = 0, color = '#7aa0a8', dir = 1, stache = false, eye = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`}>
    <path d="M -260 0 L -360 -90 L -340 0 L -360 90 Z" fill={color} stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
    <path d={`M -280 0 C -260 -150 120 -170 230 ${-30 - mouth * 30} L 140 0 L 230 ${30 + mouth * 30} C 120 170 -260 150 -280 0 Z`} fill={color} stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
    <path d="M -120 -110 Q -40 -170 40 -120" fill="#5a8088" stroke={OUT} strokeWidth={6} />
    <circle cx={110} cy={-50} r={34} fill="#fff" stroke={OUT} strokeWidth={6} />
    <circle cx={116 + eye * 8} cy={-46} r={14} fill="#1a1210" />
    {stache && <rect x={150} y={-22} width={34} height={20} rx={4} fill="#141010" />}
    {[-150, -90, -30].map((xx) => <path key={xx} d={`M ${xx} -60 Q ${xx + 30} 0 ${xx} 60`} stroke="#5a8088" strokeWidth={6} fill="none" />)}
  </g>
);

/** Scatoletta di sardine aperta, con le sardine che fanno l'occhiolino. */
export const SardineTin: React.FC<{x: number; y: number; s?: number; open?: number; wink?: number}> = ({x, y, s = 1, open = 1, wink = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-250} y={-130} width={500} height={260} rx={70} fill="#c9cbc0" stroke={OUT} strokeWidth={8} />
    <rect x={-226} y={-106} width={452} height={212} rx={54} fill="#8a7a4a" stroke={OUT} strokeWidth={5} />
    {[-70, 0, 70].map((yy, i) => (
      <g key={yy} transform={`translate(${i % 2 ? 20 : -20} ${yy})`}>
        <path d="M -170 0 C -120 -40 120 -40 170 0 C 120 40 -120 40 -170 0 Z" fill="#a9b8c0" stroke={OUT} strokeWidth={5} />
        <path d="M 170 0 L 210 -26 L 210 26 Z" fill="#a9b8c0" stroke={OUT} strokeWidth={5} strokeLinejoin="round" />
        {i === 1 && wink > 0.5 ? <path d="M -130 -6 Q -118 2 -106 -6" stroke={OUT} strokeWidth={5} fill="none" /> : <circle cx={-118} cy={-6} r={7} fill="#1a1210" />}
      </g>
    ))}
    <g transform={`translate(-250 -130) rotate(${-open * 150} 0 0)`}>
      <rect x={0} y={0} width={500} height={60} rx={30} fill="#d9dbd0" stroke={OUT} strokeWidth={6} opacity={open < 1 ? 1 : 0} />
    </g>
    <path d="M 210 -130 Q 300 -200 330 -130" stroke="#c9cbc0" strokeWidth={14} fill="none" />
    <text x={0} y={180} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={42} fill="#e9dfc6" letterSpacing={6} stroke={OUT} strokeWidth={6} paintOrder="stroke">SARDINES</text>
  </g>
);

/** Onde stilizzate (banda di mare), per primo piano e orizzonte. */
export const Waves: React.FC<{x: number; y: number; w: number; t: number; color?: string; amp?: number; speed?: number; h?: number; crest?: string}> = ({x, y, w, t, color = '#2a4a63', amp = 14, speed = 1, h = 400, crest = '#8fb3c9'}) => {
  const n = Math.ceil(w / 120) + 2;
  const off = (t * 60 * speed) % 120;
  let d = `M ${x - 120} ${y + h} L ${x - 120} ${y}`;
  for (let i = 0; i < n; i++) {
    const xx = x - 120 + i * 120 - off;
    d += ` Q ${xx + 30} ${y - amp} ${xx + 60} ${y} Q ${xx + 90} ${y + amp} ${xx + 120} ${y}`;
  }
  d += ` L ${x + w + 120} ${y + h} Z`;
  return (
    <g>
      <path d={d} fill={color} stroke={OUT} strokeWidth={5} strokeLinejoin="round" />
      {Array.from({length: Math.ceil(w / 240)}, (_, i) => (
        <path key={i} d={`M ${x + i * 240 - off * 2 + 40} ${y + 30} q 20 -10 40 0`} stroke={crest} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.7} />
      ))}
    </g>
  );
};

/** Cielo con gradiente e stelle (notte) o sole (giorno). */
export const Sky: React.FC<{x: number; y: number; w: number; h: number; top: string; bottom: string; stars?: number; moon?: {x: number; y: number}; sun?: {x: number; y: number; c?: string}; id: string}> = ({x, y, w, h, top, bottom, stars = 0, moon, sun, id}) => {
  const r = rand(5);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}sky`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={top} />
          <stop offset="100%" stopColor={bottom} />
        </linearGradient>
        <radialGradient id={`${id}sun`}>
          <stop offset="0%" stopColor={sun?.c ?? '#fff3c4'} stopOpacity={1} />
          <stop offset="30%" stopColor={sun?.c ?? '#ffd27a'} stopOpacity={0.6} />
          <stop offset="100%" stopColor="#ffb05a" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={x} y={y} width={w} height={h} fill={`url(#${id}sky)`} />
      {Array.from({length: Math.round(stars)}, (_, i) => (
        <circle key={i} cx={x + r() * w} cy={y + r() * h * 0.7} r={1.5 + r() * 2.5} fill="#ffffff" opacity={0.4 + r() * 0.6} />
      ))}
      {moon && (
        <g>
          <circle cx={moon.x} cy={moon.y} r={160} fill="#dfe8ff" opacity={0.08} />
          <circle cx={moon.x} cy={moon.y} r={56} fill="#eef2ff" stroke={OUT} strokeWidth={5} />
          <circle cx={moon.x - 16} cy={moon.y - 10} r={12} fill="#cfd7ea" />
          <circle cx={moon.x + 18} cy={moon.y + 16} r={8} fill="#cfd7ea" />
        </g>
      )}
      {sun && <circle cx={sun.x} cy={sun.y} r={360} fill={`url(#${id}sun)`} />}
    </g>
  );
};

/** Pioggia obliqua (strisce che cadono). */
export const Rain: React.FC<{x: number; y: number; w: number; h: number; t: number; n?: number; o?: number}> = ({x, y, w, h, t, n = 120, o = 0.35}) => {
  const r = rand(91);
  return (
    <g opacity={o}>
      {Array.from({length: n}, (_, i) => {
        const sx = r() * w;
        const sp = 900 + r() * 500;
        const yy = ((r() * h + t * sp) % h) + y;
        const xx = x + ((sx + (yy - y) * 0.18) % w);
        return <line key={i} x1={xx} y1={yy} x2={xx + 8} y2={yy + 46} stroke="#cfe0f0" strokeWidth={2.5} />;
      })}
    </g>
  );
};

/** Lampione a gas (Londra) con cono di luce. */
export const StreetLamp: React.FC<{x: number; y: number; h?: number; on?: number; t: number; id: string}> = ({x, y, h = 620, on = 1, t, id}) => {
  const fl = on * (0.9 + 0.1 * Math.sin(t * 17) * Math.sin(t * 5.1));
  return (
    <g>
      <defs>
        <linearGradient id={`${id}sl`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={LAMP} stopOpacity={0.5 * fl} />
          <stop offset="100%" stopColor={LAMP} stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={`M ${x - 40} ${y - h + 40} L ${x + 40} ${y - h + 40} L ${x + 260} ${y} L ${x - 260} ${y} Z`} fill={`url(#${id}sl)`} style={{mixBlendMode: 'screen'}} />
      <ellipse cx={x} cy={y} rx={300} ry={40} fill={LAMP} opacity={0.25 * fl} />
      <rect x={x - 12} y={y - h} width={24} height={h} fill="#1d2420" stroke={OUT} strokeWidth={5} />
      <rect x={x - 40} y={y - 40} width={80} height={40} fill="#1d2420" stroke={OUT} strokeWidth={5} />
      <path d={`M ${x - 46} ${y - h} L ${x + 46} ${y - h} L ${x + 32} ${y - h - 90} L ${x - 32} ${y - h - 90} Z`} fill={on > 0.05 ? '#ffe7a8' : '#3a3a30'} stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M ${x - 52} ${y - h - 90} L ${x + 52} ${y - h - 90} L ${x} ${y - h - 140} Z`} fill="#1d2420" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
      {on > 0.05 && <circle cx={x} cy={y - h - 45} r={120} fill={LAMP} opacity={0.3 * fl} />}
    </g>
  );
};

/** Facciata di mattoni (Londra), con finestre. */
export const BrickWall: React.FC<{x: number; y: number; w: number; h: number; tone?: string; windows?: {x: number; y: number; lit?: boolean}[]; seed?: number}> = ({x, y, w, h, tone = '#5a3428', windows = [], seed = 2}) => {
  const r = rand(seed);
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={tone} />
      {Array.from({length: Math.ceil(h / 34)}, (_, row) =>
        Array.from({length: Math.ceil(w / 90) + 1}, (_, i) => (
          <rect key={`${row}-${i}`} x={x + i * 90 - (row % 2) * 45} y={y + row * 34} width={86} height={30} fill={r() > 0.5 ? '#000' : '#fff'} opacity={0.04 + r() * 0.05} />
        )),
      )}
      {windows.map((wd, i) => (
        <g key={i}>
          <rect x={wd.x - 10} y={wd.y - 10} width={170} height={250} fill="#3a2a22" stroke={OUT} strokeWidth={5} />
          <rect x={wd.x} y={wd.y} width={150} height={230} fill={wd.lit ? '#e8b866' : '#1a1e2c'} stroke={OUT} strokeWidth={4} />
          <path d={`M ${wd.x + 75} ${wd.y} L ${wd.x + 75} ${wd.y + 230} M ${wd.x} ${wd.y + 115} L ${wd.x + 150} ${wd.y + 115}`} stroke="#3a2a22" strokeWidth={8} />
        </g>
      ))}
    </g>
  );
};

/** Muro di piastrelle (obitorio: verde chiaro; Spagna: azulejos bianchi e blu). */
export const TileWall: React.FC<{x: number; y: number; w: number; h: number; tone?: 'morgue' | 'azulejo'; size?: number}> = ({x, y, w, h, tone = 'morgue', size = 70}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill={tone === 'morgue' ? '#b9cdc4' : '#f1ede2'} />
    {Array.from({length: Math.ceil(h / size)}, (_, row) =>
      Array.from({length: Math.ceil(w / size)}, (_, i) => {
        const xx = x + i * size;
        const yy = y + row * size;
        return (
          <g key={`${row}-${i}`}>
            <rect x={xx} y={yy} width={size} height={size} fill="none" stroke={tone === 'morgue' ? '#94aba2' : '#c9c2b2'} strokeWidth={3} />
            {tone === 'azulejo' && (row + i) % 2 === 0 && <path d={`M ${xx + size / 2} ${yy + 10} L ${xx + size - 10} ${yy + size / 2} L ${xx + size / 2} ${yy + size - 10} L ${xx + 10} ${yy + size / 2} Z`} fill="#2f5da8" opacity={0.75} />}
          </g>
        );
      }),
    )}
  </g>
);

/** Parete di celle frigorifere dell'obitorio (sportelli d'acciaio). drawer = indice dello sportello aperto, open 0..1. */
export const MorgueDrawers: React.FC<{x: number; y: number; cols?: number; rows?: number; open?: number; drawer?: number; inside?: React.ReactNode; tags?: boolean}> = ({x, y, cols = 4, rows = 3, open = 0, drawer = 5, inside, tags = true}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-20} y={-20} width={cols * 260 + 40} height={rows * 210 + 40} fill="#7d8a88" stroke={OUT} strokeWidth={7} />
    {Array.from({length: rows}, (_, r) =>
      Array.from({length: cols}, (_, c) => {
        const k = r * cols + c;
        const isOpen = k === drawer && open > 0;
        return (
          <g key={k} transform={`translate(${c * 260} ${r * 210})`}>
            <rect x={0} y={0} width={240} height={190} rx={8} fill={isOpen ? '#1a1e1e' : '#aab6b4'} stroke={OUT} strokeWidth={6} />
            {!isOpen && (
              <g>
                <rect x={90} y={80} width={60} height={22} rx={10} fill="#5d6a68" stroke={OUT} strokeWidth={4} />
                {tags && <rect x={86} y={30} width={68} height={34} fill="#f3ead2" stroke={OUT} strokeWidth={3} />}
              </g>
            )}
            {isOpen && (
              <g transform={`translate(0 0) scale(${1 + open * 0.25})`}>
                <rect x={-10} y={150} width={260} height={50} fill="#aab6b4" stroke={OUT} strokeWidth={6} />
                {inside}
              </g>
            )}
          </g>
        );
      }),
    )}
  </g>
);

/** Cassa da morto con la bandiera britannica (Union Jack disegnata, nessuno stemma). */
export const Coffin: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={20} rx={420} ry={34} fill="#000" opacity={0.3} />
    <path d="M -400 0 L -380 -150 L 380 -150 L 400 0 Z" fill="#4e2c18" stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
    <g>
      <defs>
        <clipPath id="ujclip">
          <path d="M -360 -150 L 360 -150 L 370 -40 L -370 -40 Z" />
        </clipPath>
      </defs>
      <g clipPath="url(#ujclip)">
        <rect x={-380} y={-170} width={760} height={140} fill="#1f3a7a" />
        <path d="M -380 -170 L 380 -30 M 380 -170 L -380 -30" stroke="#fff" strokeWidth={30} />
        <path d="M -380 -170 L 380 -30 M 380 -170 L -380 -30" stroke="#c0303a" strokeWidth={10} />
        <rect x={-380} y={-118} width={760} height={36} fill="#fff" />
        <rect x={-50} y={-170} width={100} height={140} fill="#fff" />
        <rect x={-380} y={-110} width={760} height={20} fill="#c0303a" />
        <rect x={-30} y={-170} width={60} height={140} fill="#c0303a" />
      </g>
      <path d="M -360 -150 L 360 -150 L 370 -40 L -370 -40 Z" fill="none" stroke={OUT} strokeWidth={6} />
    </g>
  </g>
);

/** Cipresso (cimitero mediterraneo). */
export const Cypress: React.FC<{x: number; y: number; h?: number; tone?: string}> = ({x, y, h = 700, tone = '#2f4a30'}) => (
  <g>
    <path d={`M ${x} ${y - h} C ${x + 70} ${y - h * 0.7} ${x + 90} ${y - h * 0.3} ${x + 60} ${y} L ${x - 60} ${y} C ${x - 90} ${y - h * 0.3} ${x - 70} ${y - h * 0.7} ${x} ${y - h} Z`} fill={tone} stroke={OUT} strokeWidth={6} />
    <path d={`M ${x - 20} ${y - h * 0.8} Q ${x - 40} ${y - h * 0.5} ${x - 30} ${y - h * 0.2}`} stroke="#4a6a46" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.6} />
  </g>
);

/** Muro bianco mediterraneo con tegole (Huelva). */
export const WhiteWall: React.FC<{x: number; y: number; w: number; h: number; tone?: string}> = ({x, y, w, h, tone = '#efe8d8'}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill={tone} stroke={OUT} strokeWidth={6} />
    <rect x={x - 10} y={y - 30} width={w + 20} height={34} fill="#b5603a" stroke={OUT} strokeWidth={6} />
    {Array.from({length: Math.ceil(w / 40)}, (_, i) => <path key={i} d={`M ${x + i * 40} ${y - 30} q 20 -16 40 0`} fill="#c9714a" stroke={OUT} strokeWidth={3} />)}
  </g>
);

/** Città bianca sulla costa (Huelva) vista da lontano: case con luci. */
export const CoastTown: React.FC<{x: number; y: number; w: number; s?: number; night?: number; seed?: number}> = ({x, y, w, s = 1, night = 0, seed = 4}) => {
  const r = rand(seed);
  const houses = Array.from({length: Math.ceil(w / (70 * s))}, (_, i) => ({x: x + i * 70 * s + r() * 20, h: (60 + r() * 90) * s, w: (60 + r() * 30) * s}));
  return (
    <g>
      {houses.map((hh, i) => (
        <g key={i}>
          <rect x={hh.x} y={y - hh.h} width={hh.w} height={hh.h} fill={night > 0.5 ? '#2a2e40' : '#f1eadb'} stroke={OUT} strokeWidth={3} />
          <path d={`M ${hh.x - 4} ${y - hh.h} L ${hh.x + hh.w / 2} ${y - hh.h - 18 * s} L ${hh.x + hh.w + 4} ${y - hh.h} Z`} fill={night > 0.5 ? '#3a2a30' : '#c26a46'} stroke={OUT} strokeWidth={3} />
          {night > 0.2 && r() > 0.45 && <rect x={hh.x + hh.w * 0.35} y={y - hh.h * 0.6} width={10 * s} height={14 * s} fill="#ffd27a" opacity={night} />}
        </g>
      ))}
      {night < 0.5 && <rect x={x + w * 0.45} y={y - 220 * s} width={40 * s} height={220 * s} fill="#f1eadb" stroke={OUT} strokeWidth={3} />}
    </g>
  );
};

/** Barca a remi del pescatore (vista di lato). */
export const Rowboat: React.FC<{x: number; y: number; s?: number; rock?: number; children?: React.ReactNode}> = ({x, y, s = 1, rock = 0, children}) => (
  <g transform={`translate(${x} ${y}) rotate(${rock}) scale(${s})`}>
    <g>{children}</g>
    <path d="M -330 -90 L 330 -90 Q 300 40 200 50 L -220 50 Q -320 40 -330 -90 Z" fill="#2f6db3" stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
    <path d="M -330 -90 L 330 -90" stroke="#f1eadb" strokeWidth={14} />
    <path d="M -300 -40 Q 0 -30 300 -40" stroke="#b02a2a" strokeWidth={10} fill="none" />
    <line x1={120} y1={-90} x2={360} y2={40} stroke="#8a5a32" strokeWidth={12} strokeLinecap="round" />
  </g>
);

/** Galleggiante: giubbotto di salvataggio con la sagoma (vista da lontano, discreta). */
export const FloatingBody: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 1.4) * 6}) rotate(${Math.sin(t * 0.9) * 3}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={170} ry={26} fill="#1d3448" opacity={0.6} />
    <path d="M -150 0 Q -150 -30 -100 -34 L 100 -34 Q 150 -30 150 0 Q 150 20 100 22 L -100 22 Q -150 20 -150 0 Z" fill="#6c6a44" stroke={OUT} strokeWidth={6} />
    <path d="M -60 -34 Q -60 -60 -20 -62 L 40 -62 Q 70 -60 70 -34 Z" fill="#e0a43a" stroke={OUT} strokeWidth={6} />
    <rect x={110} y={-30} width={90} height={56} rx={8} fill="#4e2c18" stroke={OUT} strokeWidth={5} />
    <path d="M 70 -20 Q 90 -40 110 -20" stroke="#c9d6e3" strokeWidth={6} fill="none" />
  </g>
);

/** Mezzo da sbarco (landing craft) di lato. */
export const LandingCraft: React.FC<{x: number; y: number; s?: number; ramp?: number; troops?: number}> = ({x, y, s = 1, ramp: rp = 0, troops = 4}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -260 -100 L 200 -100 L 230 40 L -240 40 Z" fill="#5f6a52" stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
    {Array.from({length: troops}, (_, i) => (
      <g key={i} transform={`translate(${-180 + i * 90} -100)`}>
        <ellipse cx={0} cy={-18} rx={40} ry={12} fill="#6c6a44" stroke={OUT} strokeWidth={4} />
        <path d="M -24 -18 C -24 -50 24 -50 24 -18 Z" fill="#6c6a44" stroke={OUT} strokeWidth={4} />
      </g>
    ))}
    <g transform={`translate(200 -100) rotate(${rp * 70})`}>
      <rect x={0} y={0} width={34} height={150} fill="#4f5a44" stroke={OUT} strokeWidth={7} />
    </g>
  </g>
);

/** Esplosione stilizzata (fumo + fiammata), p 0..1. */
export const Blast: React.FC<{x: number; y: number; p: number; s?: number; seed?: number}> = ({x, y, p, s = 1, seed = 1}) => {
  if (p <= 0 || p >= 1) return null;
  const r = rand(seed);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {Array.from({length: 9}, (_, i) => {
        const a = r() * Math.PI - Math.PI;
        const d = 60 + r() * 140;
        const rr = 40 + r() * 70;
        return <circle key={i} cx={Math.cos(a) * d * p} cy={Math.sin(a) * d * p - p * 80} r={rr * (0.4 + p)} fill={i % 3 ? '#4a4440' : '#6a625a'} opacity={(1 - p) * 0.9} stroke={OUT} strokeWidth={4} />;
      })}
      {p < 0.45 && <circle r={160 * (0.4 + p)} fill="#ffcf4a" opacity={1 - p / 0.45} />}
      {p < 0.3 && <circle r={90 * (0.4 + p)} fill="#fff6d8" opacity={1 - p / 0.3} />}
    </g>
  );
};

/** Libro (copertina vista di fronte) con titolo. */
export const BookCover: React.FC<{x: number; y: number; s?: number; title: string[]; author?: string; color?: string; rot?: number}> = ({x, y, s = 1, title, author, color = '#1f3a5a', rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-190} y={-280} width={400} height={580} fill="#000" opacity={0.3} />
    <rect x={-200} y={-290} width={400} height={580} rx={8} fill={color} stroke={OUT} strokeWidth={8} />
    <rect x={-200} y={-290} width={30} height={580} fill="#000" opacity={0.25} />
    <rect x={-150} y={-250} width={320} height={500} fill="none" stroke="#e2b84a" strokeWidth={4} />
    {title.map((l, i) => (
      <text key={i} x={10} y={-120 + i * 74} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={Math.min(62, 300 / (l.length * 0.55))} fill="#f3ead2" letterSpacing={3}>
        {l}
      </text>
    ))}
    <path d="M -60 120 L 80 120" stroke="#e2b84a" strokeWidth={4} />
    {author && <text x={10} y={200} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={30} fill="#e2b84a" letterSpacing={4}>{author}</text>}
  </g>
);

/** Silhouette di spia in smoking (ombra sul muro). */
export const SpySilhouette: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <circle cx={0} cy={-560} r={70} fill="#0e0c0c" />
    <path d="M -110 -470 Q 0 -500 110 -470 L 130 -250 L 90 0 L 30 0 L 10 -200 L -10 -200 L -30 0 L -90 0 L -130 -250 Z" fill="#0e0c0c" />
    <path d="M 110 -440 L 230 -360 L 250 -380" stroke="#0e0c0c" strokeWidth={36} strokeLinecap="round" fill="none" />
    <path d="M -110 -440 L -150 -260" stroke="#0e0c0c" strokeWidth={36} strokeLinecap="round" fill="none" />
  </g>
);

/** Manichino da sarto con la divisa (per "non era mai stato un soldato"). */
export const DressDummy: React.FC<{x: number; y: number; s?: number; uniform?: boolean}> = ({x, y, s = 1, uniform = true}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -80 0 L 0 -40 L 80 0" stroke="#3a2416" strokeWidth={14} fill="none" strokeLinecap="round" />
    <line x1={0} y1={-40} x2={0} y2={-260} stroke="#3a2416" strokeWidth={16} />
    <path d="M -110 -560 Q -130 -420 -100 -280 L 100 -280 Q 130 -420 110 -560 Q 0 -600 -110 -560 Z" fill={uniform ? '#887749' : '#d9c79c'} stroke={OUT} strokeWidth={8} />
    {uniform && (
      <g>
        <path d="M -40 -572 L 0 -520 L 40 -572 Z" fill="#fffaf0" stroke={OUT} strokeWidth={5} />
        <path d="M -10 -540 L 10 -540 L 14 -470 L 0 -452 L -14 -470 Z" fill="#5a4a2a" stroke={OUT} strokeWidth={4} />
        {[-500, -450, -400, -350].map((yy) => <circle key={yy} cx={0} cy={yy} r={7} fill="#b8a46a" />)}
        <path d="M -108 -330 Q 0 -316 108 -330 L 106 -306 Q 0 -292 -106 -306 Z" fill="#5e5235" stroke={OUT} strokeWidth={5} />
        <rect x={50} y={-520} width={40} height={40} fill="none" stroke={OUT} strokeWidth={4} />
      </g>
    )}
    <rect x={-20} y={-620} width={40} height={50} fill="#3a2416" />
    <circle cx={0} cy={-640} r={28} fill="#5a3a24" stroke={OUT} strokeWidth={5} />
  </g>
);

/** Sipario rosso di teatro (close 0 aperto … 1 chiuso). */
export const Curtain: React.FC<{x: number; y: number; w: number; h: number; close: number}> = ({x, y, w, h, close}) => {
  const half = (w / 2) * (0.22 + 0.78 * clamp(close, 0, 1));
  const folds = (x0: number, ww: number, dir: number) => (
    <g>
      <rect x={dir > 0 ? x0 : x0 - ww} y={y} width={ww} height={h} fill="#8e1b1b" stroke={OUT} strokeWidth={6} />
      {Array.from({length: Math.max(2, Math.round(ww / 60))}, (_, i) => (
        <line key={i} x1={(dir > 0 ? x0 : x0 - ww) + (i + 0.5) * (ww / Math.max(2, Math.round(ww / 60)))} x2={(dir > 0 ? x0 : x0 - ww) + (i + 0.5) * (ww / Math.max(2, Math.round(ww / 60)))} y1={y} y2={y + h} stroke="#5e0f0f" strokeWidth={14} opacity={0.6} />
      ))}
    </g>
  );
  return (
    <g>
      {folds(x, half, 1)}
      {folds(x + w, half, -1)}
      <rect x={x - 20} y={y - 20} width={w + 40} height={120} fill="#a3201a" stroke={OUT} strokeWidth={6} />
      {Array.from({length: Math.ceil(w / 80)}, (_, i) => <path key={i} d={`M ${x + i * 80} ${y + 100} q 40 40 80 0`} fill="#a3201a" stroke={OUT} strokeWidth={5} />)}
      <path d={`M ${x - 20} ${y + 100} L ${x + w + 20} ${y + 100}`} stroke="#e2b84a" strokeWidth={8} />
    </g>
  );
};

/** Riflettore (fascio dall'alto). */
export const Spotlight: React.FC<{x: number; y: number; floorY: number; w?: number; o?: number; id: string; color?: string}> = ({x, y, floorY, w = 520, o = 1, id, color = '#fff3d0'}) => (
  <g>
    <defs>
      <linearGradient id={`${id}spot`} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0%" stopColor={color} stopOpacity={0.05 * o} />
        <stop offset="100%" stopColor={color} stopOpacity={0.4 * o} />
      </linearGradient>
    </defs>
    <path d={`M ${x - 30} ${y} L ${x + 30} ${y} L ${x + w / 2} ${floorY} L ${x - w / 2} ${floorY} Z`} fill={`url(#${id}spot)`} style={{mixBlendMode: 'screen'}} />
    <ellipse cx={x} cy={floorY} rx={w * 0.55} ry={w * 0.09} fill={color} opacity={0.35 * o} />
  </g>
);

/** Onde radio concentriche (trasmissione), p ciclico. */
export const RadioWaves: React.FC<{x: number; y: number; t: number; color?: string; s?: number; dir?: number}> = ({x, y, t, color = '#ffcf4a', s = 1, dir = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${dir}) scale(${s})`}>
    {[0, 1, 2, 3].map((i) => {
      const ph = (t * 0.9 + i / 4) % 1;
      return <path key={i} d={`M ${40 + ph * 260} ${-80 - ph * 180} A ${60 + ph * 300} ${60 + ph * 300} 0 0 1 ${40 + ph * 260} ${80 + ph * 180}`} stroke={color} strokeWidth={14 - ph * 8} fill="none" opacity={1 - ph} strokeLinecap="round" />;
    })}
  </g>
);

/** Antenna a traliccio. */
export const RadioMast: React.FC<{x: number; y: number; h?: number}> = ({x, y, h = 600}) => (
  <g>
    <path d={`M ${x - 90} ${y} L ${x} ${y - h} L ${x + 90} ${y}`} stroke="#2a2420" strokeWidth={12} fill="none" />
    {Array.from({length: 8}, (_, i) => {
      const yy = y - (i + 1) * (h / 9);
      const ww = 90 * (1 - (i + 1) / 9);
      return <path key={i} d={`M ${x - ww} ${yy} L ${x + ww} ${yy - h / 9} M ${x + ww} ${yy} L ${x - ww} ${yy - h / 9}`} stroke="#2a2420" strokeWidth={5} />;
    })}
    <circle cx={x} cy={y - h} r={12} fill="#c0303a" />
  </g>
);

/** Tenda/scrivania nel deserto (Nord Africa) — sfondo semplice con dune. */
export const Dunes: React.FC<{x: number; y: number; w: number; h: number}> = ({x, y, w, h}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill="#d9a85e" />
    <path d={`M ${x} ${y + 80} Q ${x + w * 0.25} ${y - 40} ${x + w * 0.5} ${y + 60} Q ${x + w * 0.75} ${y + 140} ${x + w} ${y + 30} L ${x + w} ${y + h} L ${x} ${y + h} Z`} fill="#c99448" stroke={OUT} strokeWidth={5} />
    <path d={`M ${x} ${y + 220} Q ${x + w * 0.4} ${y + 120} ${x + w * 0.7} ${y + 230} Q ${x + w * 0.85} ${y + 280} ${x + w} ${y + 200} L ${x + w} ${y + h} L ${x} ${y + h} Z`} fill="#b8843c" stroke={OUT} strokeWidth={5} />
  </g>
);

/** Rovine greche (colonne) per riconoscere la Grecia. */
export const GreekRuins: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-300} y={-30} width={600} height={30} fill="#e8e2d4" stroke={OUT} strokeWidth={5} />
    {[-240, -120, 0, 120, 240].map((cx, i) => (i === 3 ? <rect key={cx} x={cx - 26} y={-150} width={52} height={120} fill="#e8e2d4" stroke={OUT} strokeWidth={5} /> : <g key={cx}>
      <rect x={cx - 26} y={-330} width={52} height={300} fill="#e8e2d4" stroke={OUT} strokeWidth={5} />
      {[-12, 0, 12].map((d) => <line key={d} x1={cx + d} x2={cx + d} y1={-320} y2={-40} stroke="#c9c2b2" strokeWidth={3} />)}
    </g>))}
    <path d="M -300 -330 L 160 -330 L 160 -380 L -300 -380 Z" fill="#e8e2d4" stroke={OUT} strokeWidth={5} />
  </g>
);

/** Insegna/cartello di legno su palo (per luoghi: SARDINIA, HUELVA…). */
export const PostSign: React.FC<{x: number; y: number; text: string; s?: number; rot?: number; color?: string}> = ({x, y, text, s = 1, rot = -3, color = '#8a5a36'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-10} y={-260} width={20} height={260} fill="#4e2c18" stroke={OUT} strokeWidth={4} />
    <g transform={`translate(0 -250) rotate(${rot})`}>
      <rect x={-text.length * 18 - 30} y={-50} width={text.length * 36 + 60} height={90} rx={8} fill={color} stroke={OUT} strokeWidth={6} />
      <text x={0} y={18} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={50} fill="#fff1d0" letterSpacing={4}>{text}</text>
    </g>
  </g>
);

/** Granelli di polvere che fluttuano nel cono di luce. */
export const DustMotes: React.FC<{x: number; y: number; w: number; h: number; t: number; n?: number; color?: string}> = ({x, y, w, h, t, n = 30, color = '#fff1c4'}) => {
  const r = rand(33);
  return (
    <g>
      {Array.from({length: n}, (_, i) => {
        const bx = r() * w;
        const by = r() * h;
        const sp = 0.1 + r() * 0.25;
        const xx = x + ((bx + Math.sin(t * sp * 3 + i) * 40) % w);
        const yy = y + ((by + t * sp * 30) % h);
        return <circle key={i} cx={xx} cy={yy} r={1.5 + r() * 3} fill={color} opacity={0.3 + 0.4 * Math.abs(Math.sin(t + i))} />;
      })}
    </g>
  );
};

/** Pila di fascicoli/documenti su una mensola d'archivio. */
export const ArchiveShelf: React.FC<{x: number; y: number; w: number; rows?: number; seed?: number; pull?: number; pullIdx?: number}> = ({x, y, w, rows = 5, seed = 3, pull = 0, pullIdx = 7}) => {
  const r = rand(seed);
  const cols = ['#c9a86a', '#b8975a', '#8a6a3a', '#a68450', '#d8b878', '#6e5236'];
  return (
    <g>
      {Array.from({length: rows}, (_, row) => {
        const yy = y + row * 200;
        let xx = x + 10;
        const items: React.ReactNode[] = [];
        let k = 0;
        while (xx < x + w - 60) {
          const bw = 40 + r() * 40;
          const bh = 120 + r() * 50;
          const isPull = row === 2 && k === pullIdx;
          items.push(
            <g key={k} transform={isPull ? `translate(${pull * 20} ${-pull * 30}) ` : undefined}>
              <rect x={xx} y={yy + 180 - bh} width={bw} height={bh} fill={cols[Math.floor(r() * cols.length)]} stroke={OUT} strokeWidth={4} />
              <rect x={xx + bw * 0.2} y={yy + 180 - bh + 20} width={bw * 0.6} height={30} fill="#f3ead2" opacity={0.8} />
            </g>,
          );
          xx += bw + 4;
          k++;
        }
        return (
          <g key={row}>
            {items}
            <rect x={x} y={yy + 180} width={w} height={20} fill="#4e321f" stroke={OUT} strokeWidth={5} />
          </g>
        );
      })}
      <rect x={x - 20} y={y - 20} width={20} height={rows * 200 + 40} fill="#3a2416" />
      <rect x={x + w} y={y - 20} width={20} height={rows * 200 + 40} fill="#3a2416" />
    </g>
  );
};

/** Bombetta di fumo del sigaro (anelli) che sale. */
export const Smoke: React.FC<{x: number; y: number; t: number; n?: number; o?: number}> = ({x, y, t, n = 5, o = 0.5}) => (
  <g>
    {Array.from({length: n}, (_, i) => {
      const ph = (t * 0.35 + i / n) % 1;
      return <circle key={i} cx={x + Math.sin(ph * 6 + i) * 18 + ph * 30} cy={y - ph * 260} r={10 + ph * 34} fill="#e9e4da" opacity={o * (1 - ph)} />;
    })}
  </g>
);
