import React from 'react';
import {staticFile} from 'remotion';
import {OUT} from './Character';
import {FONT_HAND, FONT_MARKER, FONT_PRINT} from './fonts';
import {clamp, mix, ramp, rand} from './kit';

/* =====================================================================
 * OGGETTI DI SCENA (coordinate del mondo 1080×1920)
 * Ogni scritta sta DENTRO il mondo: insegne, etichette, foglietti, lavagne.
 * ===================================================================== */

export type Mood = 'warm' | 'dream' | 'lab75' | 'lab21' | 'xray';

export const PALETTES = {
  warm: {wallTop: '#24463e', wallBot: '#17322b', lower: '#11261f', rail: '#35675a', floorA: '#6a442b', floorB: '#2a190f', seam: '#1c0f08', light: '#ffe4ad', glow: '#ffcf73'},
  dream: {wallTop: '#3d2466', wallBot: '#241340', lower: '#1b0d31', rail: '#6a45a6', floorA: '#563a85', floorB: '#1b0f33', seam: '#120824', light: '#ecc8ff', glow: '#c98bff'},
  lab75: {wallTop: '#4c5a4a', wallBot: '#36423a', lower: '#2a332d', rail: '#6c7a64', floorA: '#5d5446', floorB: '#26211b', seam: '#16120d', light: '#ffe6b5', glow: '#ffd27f'},
  lab21: {wallTop: '#22414f', wallBot: '#172d38', lower: '#10222b', rail: '#3b6577', floorA: '#4e4a4c', floorB: '#1d1b1e', seam: '#100f11', light: '#fff0d2', glow: '#ffdca0'},
  xray: {wallTop: '#071a2c', wallBot: '#04101d', lower: '#030c16', rail: '#0e3352', floorA: '#06182a', floorB: '#020810', seam: '#0a2a44', light: '#9fe3ff', glow: '#7fd3ff'},
};

/* ---------------------------------------------------------------- STANZA: muro, battiscopa, pavimento in legno */
export const RoomShell: React.FC<{mood: Mood; floorY?: number; tiles?: boolean}> = ({mood, floorY = 1330, tiles = false}) => {
  const p = PALETTES[mood];
  const id = `room-${mood}`;
  const vp = {x: 540, y: 700};
  const boards = Array.from({length: 27}, (_, i) => i - 13);
  const r = rand(5);
  const seams = Array.from({length: 26}, () => ({k: Math.floor(r() * 26) - 13, d: 0.15 + r() * 0.85}));
  const yb = 2300;
  const xAt = (k: number, y: number) => vp.x + k * 160 * ((y - vp.y) / (yb - vp.y));
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-wall`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={p.wallBot} />
          <stop offset="45%" stopColor={p.wallTop} />
          <stop offset="100%" stopColor={p.wallBot} />
        </linearGradient>
        <linearGradient id={`${id}-floor`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={p.floorB} />
          <stop offset="35%" stopColor={p.floorA} />
          <stop offset="100%" stopColor={p.floorB} />
        </linearGradient>
      </defs>
      <rect x={-900} y={-900} width={2880} height={floorY + 900} fill={`url(#${id}-wall)`} />
      {tiles &&
        Array.from({length: 40}, (_, i) => (
          <g key={i} opacity={0.22}>
            <line x1={-900} x2={1980} y1={floorY - 210 - i * 90} y2={floorY - 210 - i * 90} stroke={p.lower} strokeWidth={4} />
            <line x1={-900 + i * 90} x2={-900 + i * 90} y1={-900} y2={floorY - 210} stroke={p.lower} strokeWidth={4} />
          </g>
        ))}
      <rect x={-900} y={floorY - 210} width={2880} height={210} fill={p.lower} />
      <rect x={-900} y={floorY - 222} width={2880} height={16} fill={p.rail} />
      <rect x={-900} y={floorY - 24} width={2880} height={26} fill={p.seam} opacity={0.9} />
      <rect x={-900} y={floorY} width={2880} height={1400} fill={`url(#${id}-floor)`} />
      {boards.map((k) => (
        <line key={k} x1={xAt(k, floorY)} y1={floorY} x2={xAt(k, yb)} y2={yb} stroke={p.seam} strokeWidth={5} opacity={0.75} />
      ))}
      {seams.map((s, i) => {
        const y = floorY + s.d * s.d * 900;
        return <line key={i} x1={xAt(s.k, y)} x2={xAt(s.k + 1, y)} y1={y} y2={y} stroke={p.seam} strokeWidth={4} opacity={0.7} />;
      })}
      <image href={staticFile('assets/paint.png')} x={-160} y={-240} width={1400} height={2400} preserveAspectRatio="none" style={{mixBlendMode: 'overlay'}} opacity={0.5} />
    </g>
  );
};

/* ---------------------------------------------------------------- LAMPADINA + CONO DI LUCE + POZZA (il "marchio" del canale) */
export const Bulb: React.FC<{x?: number; y?: number; on: number; mood: Mood; t: number; swing?: number}> = ({x = 540, y = 400, on, mood, t, swing = 1}) => {
  const p = PALETTES[mood];
  const a = Math.sin(t * 1.3) * 1.6 * swing;
  return (
    <g transform={`rotate(${a} ${x} -400)`}>
      <line x1={x} y1={-600} x2={x} y2={y - 60} stroke="#120b07" strokeWidth={7} />
      <rect x={x - 22} y={y - 64} width={44} height={46} rx={6} fill="#2a1d14" stroke="#120b07" strokeWidth={5} />
      <circle cx={x} cy={y + 12} r={260} fill={`url(#bulbGlow-${mood})`} opacity={0.75 * on} />
      <path d={`M ${x - 22} ${y - 20} Q ${x - 46} ${y + 6} ${x - 34} ${y + 36} Q ${x - 20} ${y + 66} ${x} ${y + 66} Q ${x + 20} ${y + 66} ${x + 34} ${y + 36} Q ${x + 46} ${y + 6} ${x + 22} ${y - 20} Z`} fill={on > 0.05 ? `url(#bulbGlass-${mood})` : '#3a3530'} stroke="#120b07" strokeWidth={4} opacity={0.95} />
      <defs>
        <radialGradient id={`bulbGlow-${mood}`}>
          <stop offset="0%" stopColor={p.light} stopOpacity={0.95} />
          <stop offset="18%" stopColor={p.glow} stopOpacity={0.45} />
          <stop offset="100%" stopColor={p.glow} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`bulbGlass-${mood}`} cx="45%" cy="55%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="50%" stopColor={p.light} />
          <stop offset="100%" stopColor={p.glow} />
        </radialGradient>
      </defs>
    </g>
  );
};

export const LightCone: React.FC<{x?: number; y?: number; floorY?: number; width?: number; on: number; mood: Mood; t: number}> = ({x = 540, y = 420, floorY = 1560, width = 470, on, mood, t}) => {
  const p = PALETTES[mood];
  const id = `cone-${mood}`;
  const r = rand(21);
  const dust = Array.from({length: 26}, () => ({u: r(), v: r(), s: 2 + r() * 3, sp: 0.02 + r() * 0.04, ph: r() * 6}));
  return (
    <g opacity={on} style={{mixBlendMode: 'screen'}}>
      <defs>
        <linearGradient id={`${id}-v`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={p.light} stopOpacity={0.5} />
          <stop offset="55%" stopColor={p.light} stopOpacity={0.16} />
          <stop offset="100%" stopColor={p.light} stopOpacity={0.05} />
        </linearGradient>
        <radialGradient id={`${id}-pool`}>
          <stop offset="0%" stopColor={p.light} stopOpacity={0.55} />
          <stop offset="55%" stopColor={p.light} stopOpacity={0.2} />
          <stop offset="100%" stopColor={p.light} stopOpacity={0} />
        </radialGradient>
        <filter id={`${id}-blur`} x="-30%" y="-10%" width="160%" height="120%">
          <feGaussianBlur stdDeviation={16} />
        </filter>
      </defs>
      <ellipse cx={x} cy={floorY} rx={width * 1.05} ry={width * 0.26} fill={`url(#${id}-pool)`} />
      <path d={`M ${x - 30} ${y} L ${x + 30} ${y} L ${x + width} ${floorY} L ${x - width} ${floorY} Z`} fill={`url(#${id}-v)`} filter={`url(#${id}-blur)`} />
      <path d={`M ${x - 18} ${y} L ${x + 18} ${y} L ${x + width * 0.55} ${floorY} L ${x - width * 0.55} ${floorY} Z`} fill={`url(#${id}-v)`} opacity={0.5} filter={`url(#${id}-blur)`} />
      {dust.map((d, i) => {
        const v = (d.v + t * d.sp) % 1;
        const w = 30 + (width - 30) * v;
        return <circle key={i} cx={x + (d.u - 0.5) * 1.6 * w + Math.sin(t + d.ph) * 10} cy={y + (floorY - y) * v} r={d.s} fill={p.light} opacity={0.35 * Math.sin(Math.PI * v)} />;
      })}
    </g>
  );
};

/** Ombra morbida sotto un personaggio. */
export const Shadow: React.FC<{x: number; y: number; w: number; o?: number}> = ({x, y, w, o = 0.5}) => (
  <g>
    <defs>
      <radialGradient id="softShadow">
        <stop offset="0%" stopColor="#000" stopOpacity={0.7} />
        <stop offset="100%" stopColor="#000" stopOpacity={0} />
      </radialGradient>
    </defs>
    <ellipse cx={x} cy={y} rx={w} ry={w * 0.22} fill="url(#softShadow)" opacity={o} />
  </g>
);

/* ---------------------------------------------------------------- OROLOGIO DA PARETE (analogico)
 * scramble 0..1: i numeri scivolano, cambiano e colano (sogno). spin: lancette impazzite. */
const NUMS = ['12', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'];
const WRONG = ['21', '7', '?', '8', '13', '0', '9', '44', '1', '6', '3', '99'];

export const WallClock: React.FC<{x: number; y: number; r?: number; t: number; scramble?: number; spin?: number; tilt?: number; dream?: boolean}> = ({x, y, r = 95, t, scramble = 0, spin = 0, tilt = 0, dream = false}) => {
  const sec = Math.floor(t);
  const tickP = ramp(t - sec, 0, 0.12, 'back.out(3)');
  const secA = (sec - 1 + tickP) * 6 + 90 + spin * 2200;
  const minA = 52 * 6 + t * 0.1 + spin * 900;
  const hrA = 10 * 30 + 26 + spin * 300;
  const hand = (a: number, len: number, w: number, c: string) => (
    <line x1={0} y1={0} x2={Math.sin((a * Math.PI) / 180) * len} y2={-Math.cos((a * Math.PI) / 180) * len} stroke={c} strokeWidth={w} strokeLinecap="round" />
  );
  const rr = rand(3);
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
      <circle r={r + 18} fill="#000" opacity={0.25} transform="translate(10 14)" />
      <circle r={r + 16} fill={dream ? '#4b2a74' : '#3a2216'} stroke={OUT} strokeWidth={7} />
      <circle r={r + 4} fill="#c9a35a" />
      <circle r={r} fill={dream ? '#f3e6ff' : '#f3ead7'} stroke={OUT} strokeWidth={4} />
      {Array.from({length: 60}, (_, i) => {
        const a = (i * 6 * Math.PI) / 180;
        const big = i % 5 === 0;
        const r0 = r - (big ? 16 : 8);
        return <line key={i} x1={Math.sin(a) * r0} y1={-Math.cos(a) * r0} x2={Math.sin(a) * (r - 4)} y2={-Math.cos(a) * (r - 4)} stroke={OUT} strokeWidth={big ? 4 : 1.6} />;
      })}
      {NUMS.map((n, i) => {
        const jitter = scramble * (rr() - 0.5) * 2;
        const a = ((i * 30 + scramble * (40 + i * 23) * Math.sin(t * 2.2 + i)) * Math.PI) / 180;
        const rad = r - 34 + scramble * jitter * 18;
        const drip = scramble * (8 + (i % 4) * 9) * (0.5 + 0.5 * Math.sin(t * 3 + i));
        const txt = scramble > 0.35 && (i + Math.floor(t * 6)) % 3 !== 0 ? WRONG[i] : n;
        return (
          <text
            key={i}
            x={Math.sin(a) * rad}
            y={-Math.cos(a) * rad + 10 + drip}
            textAnchor="middle"
            fontFamily={FONT_PRINT}
            fontWeight={700}
            fontSize={i % 3 === 0 ? 30 : 22}
            fill={scramble > 0.2 && i % 2 ? '#7b3fd1' : OUT}
            transform={scramble > 0 ? `rotate(${scramble * 25 * Math.sin(i + t * 2)} ${Math.sin(a) * rad} ${-Math.cos(a) * rad})` : undefined}
            style={{transformBox: 'fill-box'}}
          >
            {txt}
          </text>
        );
      })}
      {hand(hrA, r * 0.5, 9, OUT)}
      {hand(minA, r * 0.74, 6, OUT)}
      {hand(secA, r * 0.82, 2.5, '#c0392b')}
      <circle r={7} fill={OUT} />
    </g>
  );
};

/* ---------------------------------------------------------------- POST-IT con scritta a pennarello e tacche */
export const PostIt: React.FC<{x: number; y: number; t: number; at: number; writeA: number; writeB: number; tallyA: number; tallyB: number}> = ({x, y, t, at, writeA, writeB, tallyA, tallyB}) => {
  if (t < at) return null;
  const pop = ramp(t, at, at + 0.22, 'back.out(2.2)');
  const write = ramp(t, writeA, writeB, 'none');
  const n = Math.floor(clamp((t - tallyA) / ((tallyB - tallyA) / 10), 0, 10));
  const tally = Array.from({length: n}, (_, i) => {
    const g = Math.floor(i / 5);
    const k = i % 5;
    const gx = -66 + g * 84;
    if (k < 4) return <line key={i} x1={gx + k * 14} y1={46} x2={gx + k * 14 + 2} y2={86} stroke="#2a1d6e" strokeWidth={6} strokeLinecap="round" />;
    return <line key={i} x1={gx - 8} y1={80} x2={gx + 52} y2={52} stroke="#2a1d6e" strokeWidth={6} strokeLinecap="round" />;
  });
  return (
    <g transform={`translate(${x} ${y}) rotate(-5) scale(${pop})`}>
      <rect x={-104} y={-96} width={208} height={204} fill="#000" opacity={0.3} transform="translate(8 10)" />
      <path d="M -104 -96 L 104 -96 L 104 96 Q 60 112 -104 108 Z" fill="#ffe36b" stroke="#c9a92e" strokeWidth={3} />
      <defs>
        <clipPath id="postitWrite">
          <rect x={-100} y={-90} width={200 * write} height={60} />
          <rect x={-100} y={-30} width={write > 0.5 ? 200 * (write - 0.5) * 2 : 0} height={60} />
        </clipPath>
      </defs>
      <g clipPath="url(#postitWrite)">
        <text x={0} y={-48} textAnchor="middle" fontFamily={FONT_MARKER} fontSize={36} fill="#2a1d6e">AM I</text>
        <text x={0} y={2} textAnchor="middle" fontFamily={FONT_MARKER} fontSize={34} fill="#2a1d6e">DREAMING?</text>
      </g>
      {tally}
      <circle cx={0} cy={-86} r={13} fill="#d13c2f" stroke={OUT} strokeWidth={4} />
    </g>
  );
};

/* ---------------------------------------------------------------- LETTO visto dai piedi (testa sul cuscino, corpo sotto la coperta) */
export const BedBack: React.FC<{modern?: boolean}> = ({modern}) => (
  <g>
    <rect x={250} y={880} width={580} height={380} rx={40} fill={modern ? '#cfd6dc' : '#6b4a33'} stroke={OUT} strokeWidth={9} />
    {!modern && [0, 1, 2, 3].map((i) => <rect key={i} x={300 + i * 130} y={930} width={90} height={300} rx={14} fill="#5a3c28" opacity={0.8} />)}
    <ellipse cx={540} cy={1075} rx={230} ry={78} fill="#f2efe8" stroke={OUT} strokeWidth={8} />
    <path d="M 340 1080 Q 540 1110 740 1080" stroke="#d8d2c5" strokeWidth={6} fill="none" />
  </g>
);

export const BedFront: React.FC<{modern?: boolean; xray?: boolean}> = ({modern, xray}) => {
  const blanket = xray ? 'rgba(120,200,255,0.06)' : modern ? '#7d8b99' : '#a2463c';
  const line = xray ? '#7fd3ff' : OUT;
  return (
    <g>
      <path d="M 230 1170 Q 540 1140 850 1170 L 880 1690 Q 540 1720 200 1690 Z" fill={blanket} stroke={line} strokeWidth={9} strokeLinejoin="round" strokeDasharray={xray ? '18 14' : undefined} />
      {!xray && !modern && [0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${240 + i * 4} ${1290 + i * 90} Q 540 ${1270 + i * 90} ${840 - i * 4} ${1290 + i * 90}`} stroke="#8a3830" strokeWidth={10} fill="none" opacity={0.7} />)}
      <path d="M 226 1160 Q 540 1128 854 1160 L 858 1222 Q 540 1196 222 1222 Z" fill={xray ? 'rgba(200,240,255,0.08)' : '#f5f1e8'} stroke={line} strokeWidth={8} strokeLinejoin="round" />
      {/* pediera */}
      <rect x={180} y={1640} width={720} height={150} rx={26} fill={xray ? 'rgba(120,200,255,0.05)' : modern ? '#d7dde2' : '#5d3f2a'} stroke={line} strokeWidth={9} />
      <rect x={200} y={1790} width={34} height={90} fill={xray ? 'none' : '#3b2618'} stroke={line} strokeWidth={6} />
      <rect x={846} y={1790} width={34} height={90} fill={xray ? 'none' : '#3b2618'} stroke={line} strokeWidth={6} />
    </g>
  );
};

/* ---------------------------------------------------------------- POLIGRAFO (1975) su carrello, con carta e pennini */
export const Polygraph: React.FC<{x: number; y: number; t: number; blink?: number}> = ({x, y, t, blink = 0}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-150} y={0} width={300} height={190} rx={12} fill="#b9b19a" stroke={OUT} strokeWidth={8} />
    <rect x={-130} y={20} width={260} height={70} rx={6} fill="#efe6cf" stroke={OUT} strokeWidth={5} />
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M -126 ${36 + i * 20} ${Array.from({length: 26}, (_, k) => `L ${-126 + k * 10} ${36 + i * 20 + Math.sin(k * 1.7 + t * 9 + i) * (i === 1 ? 7 : 3)}`).join(' ')}`} stroke="#2a2a2a" strokeWidth={2} fill="none" />
    ))}
    {[-90, -30, 30, 90].map((dx, i) => (
      <g key={i}>
        <circle cx={dx} cy={130} r={20} fill="#3a3a36" stroke={OUT} strokeWidth={5} />
        <line x1={dx} y1={130} x2={dx + 12 * Math.cos(t + i)} y2={130 - 12 * Math.abs(Math.sin(t + i))} stroke="#e8e0c8" strokeWidth={4} />
      </g>
    ))}
    <circle cx={120} cy={168} r={9} fill={blink > 0.5 ? '#ff5a4a' : '#5a1a14'} />
    <circle cx={120} cy={168} r={30} fill="#ff5a4a" opacity={0.35 * blink} />
    <rect x={-160} y={190} width={320} height={26} rx={6} fill="#4a4a46" stroke={OUT} strokeWidth={6} />
    <line x1={-130} y1={216} x2={-130} y2={420} stroke="#3a3a36" strokeWidth={10} />
    <line x1={130} y1={216} x2={130} y2={420} stroke="#3a3a36" strokeWidth={10} />
    <circle cx={-130} cy={430} r={14} fill="#222" />
    <circle cx={130} cy={430} r={14} fill="#222" />
  </g>
);

/* ---------------------------------------------------------------- CALENDARIO da parete con l'anno */
export const Calendar: React.FC<{x: number; y: number; month: string; year: string; scale?: number}> = ({x, y, month, year, scale = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(2) scale(${scale})`}>
    <rect x={-95} y={-10} width={190} height={230} fill="#000" opacity={0.25} transform="translate(8 10)" />
    <rect x={-95} y={-10} width={190} height={230} fill="#f4efe2" stroke={OUT} strokeWidth={6} />
    <rect x={-95} y={-10} width={190} height={58} fill="#c0392b" stroke={OUT} strokeWidth={6} />
    <text x={0} y={30} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={30} fill="#fff4e0">{month}</text>
    <text x={0} y={128} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={70} fill={OUT}>{year}</text>
    {Array.from({length: 14}, (_, i) => <rect key={i} x={-78 + (i % 7) * 23} y={150 + Math.floor(i / 7) * 26} width={16} height={16} fill="#cfc6b1" />)}
    <circle cx={0} cy={-24} r={8} fill="#555" />
  </g>
);

/* ---------------------------------------------------------------- CARTELLINA ai piedi del letto */
export const Clipboard: React.FC<{x: number; y: number; t: number; at: number}> = ({x, y, t, at}) => {
  const p = ramp(t, at, at + 0.3, 'back.out(2)');
  return (
    <g transform={`translate(${x} ${y}) rotate(${-4 + (1 - p) * -30}) scale(${0.6 + 0.4 * p})`} opacity={p}>
      <rect x={-110} y={-60} width={220} height={150} rx={10} fill="#8b6a45" stroke={OUT} strokeWidth={7} />
      <rect x={-96} y={-44} width={192} height={122} fill="#f7f2e6" />
      <rect x={-34} y={-72} width={68} height={26} rx={6} fill="#9aa0a6" stroke={OUT} strokeWidth={5} />
      <text x={-82} y={-12} fontFamily={FONT_PRINT} fontWeight={700} fontSize={22} fill="#555">SUBJECT:</text>
      <text x={-82} y={36} fontFamily={FONT_HAND} fontWeight={700} fontSize={46} fill="#1d2a6e">A. Worsley</text>
      <line x1={-82} x2={82} y1={58} y2={58} stroke="#c9c1ae" strokeWidth={3} />
    </g>
  );
};

/* ---------------------------------------------------------------- NUVOLA DEL SOGNO + BUSTA (il messaggio esce dal sogno) */
export const DreamCloud: React.FC<{x: number; y: number; t: number; at: number; scale?: number}> = ({x, y, t, at, scale = 1}) => {
  if (t < at) return null;
  const p = ramp(t, at, at + 0.35, 'back.out(1.8)');
  const bumps = [[-90, 0, 70], [-30, -40, 80], [50, -36, 78], [104, 6, 62], [40, 40, 70], [-50, 40, 66]];
  return (
    <g transform={`translate(${x} ${y}) scale(${p * scale})`}>
      {[[-150, 150, 16], [-118, 108, 24]].map(([cx, cy, rr], i) => (
        <circle key={i} cx={cx} cy={cy} r={rr} fill="#d7b6ff" stroke={OUT} strokeWidth={6} opacity={ramp(t, at + i * 0.08, at + 0.2 + i * 0.08)} />
      ))}
      {bumps.map(([cx, cy, rr], i) => <circle key={i} cx={cx} cy={cy} r={rr} fill={OUT} />)}
      {bumps.map(([cx, cy, rr], i) => <circle key={`f${i}`} cx={cx} cy={cy} r={rr - 7} fill="#d7b6ff" />)}
      {/* mini orologio nel sogno */}
      <g transform={`rotate(${Math.sin(t * 2) * 12})`}>
        <circle r={44} fill="#f3e6ff" stroke={OUT} strokeWidth={6} />
        <line x1={0} y1={0} x2={0} y2={-30} stroke={OUT} strokeWidth={6} strokeLinecap="round" transform={`rotate(${t * 300})`} />
        <line x1={0} y1={0} x2={22} y2={0} stroke={OUT} strokeWidth={6} strokeLinecap="round" />
      </g>
    </g>
  );
};

export const Envelope: React.FC<{x: number; y: number; rot?: number; s?: number}> = ({x, y, rot = 0, s = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-60} y={-40} width={120} height={80} rx={6} fill="#fffaf0" stroke={OUT} strokeWidth={6} />
    <path d="M -60 -40 L 0 8 L 60 -40" fill="none" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
    <circle cx={0} cy={10} r={11} fill="#c0392b" />
  </g>
);

/* ---------------------------------------------------------------- CATENA con lucchetto (atonia: corpo bloccato) */
export const Chain: React.FC<{x1: number; y1: number; x2: number; y2: number; p: number; color?: string; lock?: boolean}> = ({x1, y1, x2, y2, p, color = '#c9d6e3', lock = true}) => {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const n = Math.floor(len / 34);
  const a = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  const shown = Math.floor(n * p);
  return (
    <g transform={`translate(${x1} ${y1}) rotate(${a})`}>
      {Array.from({length: shown}, (_, i) => (
        <ellipse key={i} cx={i * 34 + 17} cy={0} rx={22} ry={i % 2 ? 6 : 12} fill="none" stroke={color} strokeWidth={7} />
      ))}
      {lock && p >= 1 && (
        <g transform={`translate(${len / 2} 14) rotate(${-a})`}>
          <path d="M -18 0 L -18 -18 Q 0 -44 18 -18 L 18 0" fill="none" stroke={color} strokeWidth={8} />
          <rect x={-30} y={-2} width={60} height={50} rx={8} fill="#e8b84a" stroke="#6b4a10" strokeWidth={6} />
          <circle cx={0} cy={20} r={6} fill="#6b4a10" />
        </g>
      )}
    </g>
  );
};

/* ---------------------------------------------------------------- LAVAGNA BIANCA (2021) con pennarello */
export const Whiteboard: React.FC<{x: number; y: number; t: number; writeA: number; writeB: number; answerAt: number}> = ({x, y, t, writeA, writeB, answerAt}) => {
  const w = ramp(t, writeA, writeB, 'none');
  const ans = ramp(t, answerAt, answerAt + 0.35, 'power2.out');
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-200} y={-140} width={400} height={280} rx={10} fill="#000" opacity={0.3} transform="translate(10 12)" />
      <rect x={-200} y={-140} width={400} height={280} rx={10} fill="#f6f8f9" stroke="#8d969c" strokeWidth={12} />
      <rect x={-190} y={-130} width={380} height={260} fill="url(#wbShine)" opacity={0.6} />
      <defs>
        <linearGradient id="wbShine" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#fff" stopOpacity={0.9} />
          <stop offset="40%" stopColor="#fff" stopOpacity={0} />
        </linearGradient>
        <clipPath id="wbWrite">
          <rect x={-190} y={-130} width={380 * w} height={200} />
        </clipPath>
      </defs>
      <g clipPath="url(#wbWrite)">
        <text x={-58} y={10} textAnchor="middle" fontFamily={FONT_MARKER} fontSize={96} fill="#1f4fbf">2 + 2 =</text>
        {ans < 0.5 && <text x={128} y={10} textAnchor="middle" fontFamily={FONT_MARKER} fontSize={96} fill="#1f4fbf">?</text>}
      </g>
      {ans > 0 && (
        <g opacity={ans} transform={`translate(128 0) scale(${0.6 + 0.4 * ans})`}>
          <text x={0} y={10} textAnchor="middle" fontFamily={FONT_MARKER} fontSize={110} fill="#1b8a3a">4</text>
          <path d="M -40 60 L -10 92 L 50 30" stroke="#1b8a3a" strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      <rect x={-150} y={140} width={300} height={16} rx={6} fill="#8d969c" />
      <rect x={60} y={124} width={70} height={18} rx={8} fill="#1f4fbf" />
    </g>
  );
};

/* ---------------------------------------------------------------- ALTOPARLANTE a muro (le domande ai sognatori) */
export const Speaker: React.FC<{x: number; y: number; t: number; at: number; until: number}> = ({x, y, t, at, until}) => {
  const on = t >= at && t < until;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-50} y={-60} width={100} height={120} rx={14} fill="#2e3438" stroke={OUT} strokeWidth={7} />
      <circle cx={0} cy={0} r={32} fill="#15191b" />
      {Array.from({length: 5}, (_, i) => <circle key={i} cx={0} cy={0} r={6 + i * 6} fill="none" stroke="#3a4247" strokeWidth={2} />)}
      {on &&
        [0, 1, 2].map((i) => {
          const ph = ((t - at) * 2.2 + i / 3) % 1;
          return <path key={i} d={`M ${-70 - ph * 60} -40 Q ${-90 - ph * 60} 0 ${-70 - ph * 60} 40`} stroke="#bfe8ff" strokeWidth={8} fill="none" strokeLinecap="round" opacity={1 - ph} />;
        })}
    </g>
  );
};

/* ---------------------------------------------------------------- OROLOGIO MARCATEMPO con cartellino */
export const TimeClock: React.FC<{x: number; y: number; t: number; insertAt: number; stampAt: number}> = ({x, y, t, insertAt, stampAt}) => {
  const ins = ramp(t, insertAt, insertAt + 0.28, 'power3.in');
  const out = ramp(t, stampAt + 0.12, stampAt + 0.5, 'back.out(1.6)');
  const press = t >= stampAt && t < stampAt + 0.12 ? 1 : 0;
  const cardY = -470 + ins * 250 - out * 150;
  const stamped = t >= stampAt + 0.05;
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* cartellino */}
      <g transform={`translate(0 ${cardY}) rotate(${(1 - ins) * -6 + out * 4})`}>
        <rect x={-80} y={-130} width={160} height={260} fill="#f1e8cf" stroke={OUT} strokeWidth={6} />
        <text x={0} y={-82} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={40} fill={OUT}>BODY</text>
        {Array.from({length: 6}, (_, i) => <line key={i} x1={-66} x2={66} y1={-50 + i * 26} y2={-50 + i * 26} stroke="#b8ab8a" strokeWidth={3} />)}
        {stamped && (
          <g transform="translate(0 30) rotate(-12)">
            <rect x={-74} y={-40} width={148} height={80} rx={8} fill="none" stroke="#c0392b" strokeWidth={7} />
            <text x={0} y={-6} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={30} fill="#c0392b">CLOCKED</text>
            <text x={0} y={28} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={30} fill="#c0392b">OUT</text>
          </g>
        )}
      </g>
      {/* macchina */}
      <g transform={`translate(0 ${press * 8})`}>
        <rect x={-190} y={-220} width={380} height={440} rx={30} fill="#c9b38a" stroke={OUT} strokeWidth={10} />
        <circle cx={0} cy={-80} r={110} fill="#f3ead7" stroke={OUT} strokeWidth={8} />
        {Array.from({length: 12}, (_, i) => {
          const a = (i * 30 * Math.PI) / 180;
          return <line key={i} x1={Math.sin(a) * 88} y1={-80 - Math.cos(a) * 88} x2={Math.sin(a) * 100} y2={-80 - Math.cos(a) * 100} stroke={OUT} strokeWidth={5} />;
        })}
        <line x1={0} y1={-80} x2={52} y2={-110} stroke={OUT} strokeWidth={9} strokeLinecap="round" />
        <line x1={0} y1={-80} x2={-4} y2={-164} stroke={OUT} strokeWidth={6} strokeLinecap="round" />
        <rect x={-110} y={70} width={220} height={40} rx={8} fill="#2a1d14" />
        <rect x={-150} y={140} width={300} height={50} rx={10} fill="#a8916a" stroke={OUT} strokeWidth={6} />
        <text x={0} y={176} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={30} fill={OUT}>TIME CLOCK</text>
      </g>
    </g>
  );
};

/* ---------------------------------------------------------------- BOKEH (luci sfocate di apparecchi sullo sfondo) */
export const Bokeh: React.FC<{t: number; seed: number; colors: string[]; n?: number; area?: [number, number, number, number]}> = ({t, seed, colors, n = 14, area = [0, 300, 1080, 1200]}) => {
  const r = rand(seed);
  const pts = Array.from({length: n}, () => ({x: area[0] + r() * (area[2] - area[0]), y: area[1] + r() * (area[3] - area[1]), s: 18 + r() * 46, c: colors[Math.floor(r() * colors.length)], ph: r() * 6}));
  return (
    <g style={{mixBlendMode: 'screen'}}>
      <defs>
        {colors.map((c, i) => (
          <radialGradient key={i} id={`bokeh${seed}-${i}`}>
            <stop offset="0%" stopColor={c} stopOpacity={0.55} />
            <stop offset="70%" stopColor={c} stopOpacity={0.3} />
            <stop offset="100%" stopColor={c} stopOpacity={0} />
          </radialGradient>
        ))}
      </defs>
      {pts.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={p.s} fill={`url(#bokeh${seed}-${colors.indexOf(p.c)})`} opacity={0.6 + 0.4 * Math.sin(t * 0.8 + p.ph)} />
      ))}
    </g>
  );
};

/** Particelle del sogno (stelline e pulviscolo viola che salgono). */
export const DreamDust: React.FC<{t: number; n?: number}> = ({t, n = 50}) => {
  const r = rand(77);
  const pts = Array.from({length: n}, () => ({x: -100 + r() * 1280, y: r() * 2000, s: 3 + r() * 7, v: 20 + r() * 60, ph: r() * 6, star: r() < 0.3}));
  return (
    <g>
      {pts.map((p, i) => {
        const y = ((p.y - t * p.v) % 2000 + 2000) % 2000;
        const o = 0.35 + 0.35 * Math.sin(t * 2 + p.ph);
        if (p.star)
          return <path key={i} d={`M ${p.x} ${y - p.s * 2} L ${p.x + p.s * 0.5} ${y} L ${p.x} ${y + p.s * 2} L ${p.x - p.s * 0.5} ${y} Z M ${p.x - p.s * 2} ${y} L ${p.x} ${y + p.s * 0.5} L ${p.x + p.s * 2} ${y} L ${p.x} ${y - p.s * 0.5} Z`} fill="#f3dcff" opacity={o} />;
        return <circle key={i} cx={p.x + Math.sin(t + p.ph) * 14} cy={y} r={p.s * 0.6} fill="#e7c6ff" opacity={o * 0.6} />;
      })}
    </g>
  );
};

/** Anelli d'urto (shockwave) bianchi che si allargano. */
export const Shockwave: React.FC<{x: number; y: number; t: number; at: number; color?: string; n?: number}> = ({x, y, t, at, color = '#ffffff', n = 3}) => {
  if (t < at || t > at + 1.2) return null;
  return (
    <g>
      {Array.from({length: n}, (_, i) => {
        const p = ramp(t, at + i * 0.1, at + 0.7 + i * 0.1, 'power2.out');
        if (p <= 0 || p >= 1) return null;
        return <circle key={i} cx={x} cy={y} r={60 + p * 700} fill="none" stroke={color} strokeWidth={22 * (1 - p)} opacity={0.85 * (1 - p)} />;
      })}
    </g>
  );
};

/** Linee di velocità ai lati degli occhi (scatto dello sguardo). */
export const SpeedLines: React.FC<{x: number; y: number; dir: number; p: number}> = ({x, y, dir, p}) => {
  if (p <= 0 || p >= 1) return null;
  return (
    <g opacity={1 - p}>
      {[-30, 0, 30].map((dy, i) => (
        <line key={i} x1={x - dir * (70 + p * 40)} y1={y + dy} x2={x - dir * (150 + p * 60)} y2={y + dy * 1.3} stroke="#fff" strokeWidth={9} strokeLinecap="round" />
      ))}
    </g>
  );
};

export {mix};
