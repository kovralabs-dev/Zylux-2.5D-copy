import React from 'react';
import {Character, OUT} from '../Character';
import {FONT_HAND, FONT_PRINT, FONT_STAMP, FONT_TITLE} from '../fonts';
import {Dust, Glow, LightBeam} from '../fx';
import {clamp, rand} from '../kit';
import {Pine, Snowfall, WINTER, WinterSky} from './outdoor';

/* =====================================================================
 * IDAHO, INVERNO 1914 – INTERNI (Short "Mailed May", versione 3).
 * Regola della serie: UNA luce calda principale (lampada col cono visibile e la polvere nel fascio), sfondi più ricchi
 * dei personaggi, freddo azzurro solo dalle finestre. Ogni componente prende un id per i gradienti (niente collisioni).
 * ===================================================================== */

export const INK = '#2a1d16';
export const PAPER = '#f3e8cf';
export const RED = '#c0392b';
export const BRASS = '#c9a24a';

/* ---------------------------------------------------------------- PEZZI COMUNI */
/** Carta da parati damascata (colore di base + motivo dorato tenue). */
export const Wallpaper: React.FC<{id: string; x: number; y: number; w: number; h: number; base?: string; motif?: string; o?: number; scale?: number}> = ({id, x, y, w, h, base = '#2f5754', motif = '#c9a24a', o = 0.28, scale = 1}) => (
  <g>
    <defs>
      <pattern id={`${id}wp`} width={110 * scale} height={150 * scale} patternUnits="userSpaceOnUse">
        <rect width={110 * scale} height={150 * scale} fill={base} />
        <g transform={`scale(${scale})`} opacity={o}>
          <path d="M 55 20 C 30 40 30 70 55 75 C 80 70 80 40 55 20 Z M 55 75 C 40 90 42 110 55 130 C 68 110 70 90 55 75 Z" fill={motif} />
          <path d="M 55 75 Q 25 80 15 60 M 55 75 Q 85 80 95 60" stroke={motif} strokeWidth={4} fill="none" />
          <circle cx={0} cy={0} r={6} fill={motif} />
          <circle cx={110} cy={0} r={6} fill={motif} />
          <circle cx={0} cy={150} r={6} fill={motif} />
          <circle cx={110} cy={150} r={6} fill={motif} />
        </g>
        <rect x={0} y={0} width={3 * scale} height={150 * scale} fill="#000" opacity={0.08} />
      </pattern>
    </defs>
    <rect x={x} y={y} width={w} height={h} fill={`url(#${id}wp)`} />
  </g>
);

/** Boiserie di legno scuro a pannelli con la cornice. */
export const Wainscot: React.FC<{x: number; y: number; w: number; h: number; wood?: string; dark?: string}> = ({x, y, w, h, wood = '#5c3520', dark = '#3a2012'}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill={wood} />
    {Array.from({length: Math.ceil(w / 210)}, (_, i) => (
      <g key={i}>
        <rect x={x + 26 + i * 210} y={y + 46} width={160} height={h - 90} rx={6} fill="none" stroke={dark} strokeWidth={8} opacity={0.8} />
        <rect x={x + 40 + i * 210} y={y + 60} width={132} height={h - 118} rx={4} fill="#ffffff" opacity={0.04} />
      </g>
    ))}
    <rect x={x} y={y - 18} width={w} height={26} fill="#7a4a2a" stroke={OUT} strokeWidth={5} />
    <rect x={x} y={y - 18} width={w} height={6} fill="#a8703e" opacity={0.6} />
  </g>
);

/** Pavimento di assi in prospettiva leggera. */
export const PlankFloor: React.FC<{x: number; y: number; w: number; h: number; tone?: [string, string]}> = ({x, y, w, h, tone = ['#5a3a24', '#4a2e1c']}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill={tone[0]} />
    {Array.from({length: Math.ceil(h / 44)}, (_, i) => (
      <rect key={i} x={x} y={y + i * 44} width={w} height={44} fill={i % 2 ? tone[1] : tone[0]} opacity={0.8} />
    ))}
    {Array.from({length: 30}, (_, i) => (
      <line key={`j${i}`} x1={x + ((i * 173) % w)} x2={x + ((i * 173) % w)} y1={y + Math.floor(i / 3) * 44} y2={y + Math.floor(i / 3) * 44 + 44} stroke="#000" strokeOpacity={0.2} strokeWidth={3} />
    ))}
    <rect x={x} y={y} width={w} height={60} fill="#000" opacity={0.18} />
  </g>
);

/** Lampada a sospensione col paralume di vetro verde: la luce "marchio", con cono, bagliore e polvere. */
export const PendantLamp: React.FC<{id: string; x: number; y: number; cord?: number; t: number; floorY: number; spread?: number; color?: string; swing?: number; dust?: boolean; o?: number}> = ({
  id, x, y, cord = 500, t, floorY, spread = 700, color = '#ffd58a', swing = 1, dust = true, o = 1,
}) => {
  const a = Math.sin(t * 1.1) * 1.2 * swing;
  const fl = 0.93 + 0.07 * Math.sin(t * 17) * Math.sin(t * 5.3);
  return (
    <g>
      <g transform={`rotate(${a} ${x} ${y - cord})`}>
        <LightBeam id={`${id}b`} x={x} y={y + 30} topW={120} botW={spread} h={floorY - y - 30} color={color} o={0.42 * fl * o} t={t} />
        {dust && <Dust t={t} seed={x} n={34} area={[x - spread / 2, y + 60, spread, floorY - y - 60]} opacity={0.55 * o} />}
        <line x1={x} y1={y - cord} x2={x} y2={y - 26} stroke="#1a1210" strokeWidth={6} />
        <path d={`M ${x - 76} ${y + 28} Q ${x - 66} ${y - 30} ${x} ${y - 34} Q ${x + 66} ${y - 30} ${x + 76} ${y + 28} Z`} fill="#2f6a4a" stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
        <path d={`M ${x - 50} ${y - 10} Q ${x - 34} ${y - 24} ${x - 12} ${y - 26}`} stroke="#ffffff" strokeOpacity={0.35} strokeWidth={6} fill="none" strokeLinecap="round" />
        <ellipse cx={x} cy={y + 28} rx={76} ry={13} fill={color} opacity={0.95 * o} />
        <circle cx={x} cy={y + 34} r={22} fill="#fff8e2" opacity={o} />
      </g>
      <Glow id={`${id}g`} x={x} y={y + 30} r={260} color={color} o={0.55 * fl * o} />
    </g>
  );
};

/** Orologio da parete con il pendolo. */
export const PendulumClock: React.FC<{x: number; y: number; t: number; s?: number}> = ({x, y, t, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -80 -110 Q 0 -170 80 -110 L 80 230 L -80 230 Z" fill="#5a3320" stroke={OUT} strokeWidth={7} />
    <circle cx={0} cy={-60} r={62} fill="#f4ead2" stroke={OUT} strokeWidth={6} />
    {Array.from({length: 12}, (_, i) => <line key={i} x1={0} y1={-108} x2={0} y2={-98} stroke={INK} strokeWidth={4} transform={`rotate(${i * 30} 0 -60)`} />)}
    <line x1={0} y1={-60} x2={0} y2={-92} stroke={INK} strokeWidth={6} strokeLinecap="round" transform={`rotate(${120 + t} 0 -60)`} />
    <line x1={0} y1={-60} x2={0} y2={-104} stroke={INK} strokeWidth={4} strokeLinecap="round" transform={`rotate(${t * 6} 0 -60)`} />
    <rect x={-50} y={20} width={100} height={190} rx={6} fill="#2a1a10" stroke={OUT} strokeWidth={5} />
    <g transform={`rotate(${Math.sin(t * Math.PI) * 14} 0 24)`}>
      <line x1={0} y1={24} x2={0} y2={170} stroke={BRASS} strokeWidth={5} />
      <circle cx={0} cy={176} r={22} fill={BRASS} stroke={OUT} strokeWidth={4} />
    </g>
  </g>
);

/** Bancone del 1914: legno scuro a pannelli, piano lucido, bordo d'ottone. top = y del piano. */
export const Counter3: React.FC<{x0: number; w: number; top: number; h?: number; plaque?: string}> = ({x0, w, top, h = 760, plaque}) => (
  <g>
    <rect x={x0} y={top + 40} width={w} height={h} fill="#4e2c18" stroke={OUT} strokeWidth={9} />
    {Array.from({length: Math.ceil(w / 230)}, (_, i) => (
      <g key={i}>
        <rect x={x0 + 36 + i * 230} y={top + 100} width={170} height={h - 160} rx={10} fill="#5c3520" stroke="#2e180c" strokeWidth={7} />
        <rect x={x0 + 56 + i * 230} y={top + 120} width={130} height={h - 200} rx={6} fill="none" stroke="#8a5530" strokeWidth={4} opacity={0.6} />
      </g>
    ))}
    <rect x={x0 - 18} y={top} width={w + 36} height={46} rx={8} fill="#6e3f22" stroke={OUT} strokeWidth={9} />
    <rect x={x0 - 18} y={top + 4} width={w + 36} height={9} fill="#b07a48" opacity={0.75} />
    <rect x={x0 - 18} y={top + 40} width={w + 36} height={12} fill={BRASS} stroke={OUT} strokeWidth={4} />
    {plaque && (
      <g transform={`translate(${x0 + w / 2} ${top + 150})`}>
        <rect x={-190} y={-38} width={380} height={76} rx={10} fill={BRASS} stroke={OUT} strokeWidth={6} />
        <rect x={-178} y={-28} width={356} height={56} rx={6} fill="none" stroke="#7a5a1a" strokeWidth={3} />
        <text x={0} y={14} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={38} fill="#3a2a10" letterSpacing={6}>{plaque}</text>
      </g>
    )}
  </g>
);

/** Bilancia da banco per i pacchi (ghisa verde con filetti dorati, piatto d'ottone, quadrante crema). y = appoggio. */
export const CounterScale: React.FC<{x: number; y: number; s?: number; lbs: number; plate?: number; dialSide?: 1 | -1; dialDx?: number}> = ({x, y, s = 1, lbs, plate = 0, dialSide = 1, dialDx = 175}) => {
  const a = -125 + (clamp(lbs, 0, 60) / 60) * 250;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -210 0 L -190 -64 L 190 -64 L 210 0 Z" fill="#2d4a3e" stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
      <path d="M -180 -50 L 180 -50" stroke={BRASS} strokeWidth={4} />
      <path d="M -196 -14 L 196 -14" stroke={BRASS} strokeWidth={3} opacity={0.7} />
      <g transform={`translate(0 ${plate})`}>
        <rect x={-232} y={-98} width={464} height={36} rx={10} fill="#d9b25a" stroke={OUT} strokeWidth={8} />
        <rect x={-214} y={-92} width={428} height={9} rx={4} fill="#fff0b8" opacity={0.7} />
      </g>
      <rect x={dialSide * dialDx - 20} y={-470} width={40} height={410} fill="#2d4a3e" stroke={OUT} strokeWidth={8} />
      <path d={`M ${dialSide * dialDx - 20} -300 L ${dialSide * dialDx + 20} -300`} stroke={BRASS} strokeWidth={4} />
      <g transform={`translate(${dialSide * dialDx} -565)`}>
        <circle r={138} fill="#2d4a3e" stroke={OUT} strokeWidth={10} />
        <circle r={124} fill="none" stroke={BRASS} strokeWidth={6} />
        <circle r={110} fill="#f6ecd2" stroke={OUT} strokeWidth={5} />
        {Array.from({length: 13}, (_, i) => {
          const aa = -125 + i * (250 / 12);
          return (
            <g key={i} transform={`rotate(${aa})`}>
              <line x1={0} y1={-102} x2={0} y2={i % 2 ? -90 : -82} stroke={INK} strokeWidth={i % 2 ? 3 : 5} />
              {i % 2 === 0 && (
                <text x={0} y={-62} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={20} fill={i === 10 ? RED : INK} transform={`rotate(${-aa} 0 -68)`}>
                  {i * 5}
                </text>
              )}
            </g>
          );
        })}
        <path d="M 74 -76 A 106 106 0 0 1 101 -32" stroke={RED} strokeWidth={10} fill="none" opacity={0.8} />
        <text x={0} y={44} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={18} fill={INK}>POUNDS</text>
        <g transform={`rotate(${a})`}>
          <path d="M -6 12 L 0 -98 L 6 12 Z" fill={RED} stroke={OUT} strokeWidth={3} />
        </g>
        <circle r={13} fill={BRASS} stroke={OUT} strokeWidth={4} />
        <path d="M -70 -70 Q -40 -96 0 -100" stroke="#ffffff" strokeOpacity={0.6} strokeWidth={6} fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
};

/** Timbro a mano (oggetto da tenere: origine = mano sul pomello, il corpo scende lungo +y). */
export const HandStamp3: React.FC<{s?: number; ink?: string}> = ({s = 1, ink = RED}) => (
  <g transform={`scale(${s})`}>
    <circle cx={0} cy={6} r={32} fill="#9a5a2e" stroke={OUT} strokeWidth={6} />
    <circle cx={-10} cy={-4} r={9} fill="#d29a6a" opacity={0.7} />
    <path d="M -16 34 L -24 104 L 24 104 L 16 34 Z" fill="#7a4424" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
    <rect x={-76} y={104} width={152} height={36} rx={6} fill="#2a2420" stroke={OUT} strokeWidth={6} />
    <rect x={-82} y={134} width={164} height={14} rx={3} fill={ink} stroke={OUT} strokeWidth={4} />
  </g>
);

/** Pacco di carta da pacchi con lo spago a croce, il nodo, l'etichetta e due francobolli (origine = centro della base). */
export const Parcel1914: React.FC<{x: number; y: number; w?: number; h?: number; s?: number; rot?: number; seed?: number; tone?: string}> = ({x, y, w = 300, h = 200, s = 1, rot = 0, seed = 1, tone = '#c8a06a'}) => {
  const r = rand(seed * 13 + 5);
  const kx = (r() - 0.5) * w * 0.3;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <rect x={-w / 2} y={-h} width={w} height={h} rx={8} fill={tone} stroke={OUT} strokeWidth={8} />
      <rect x={-w / 2 + 8} y={-h + 8} width={w - 16} height={16} rx={6} fill="#ffffff" opacity={0.18} />
      <path d={`M ${-w / 2} ${-h * 0.55} L ${w / 2} ${-h * 0.55} M ${kx} ${-h} L ${kx} 0`} stroke="#efe2c0" strokeWidth={8} />
      <path d={`M ${kx} ${-h * 0.55} q -26 -24 -40 -6 q 14 18 40 6 q 26 -24 40 -6 q -14 18 -40 6`} fill="#efe2c0" stroke={OUT} strokeWidth={3} />
      <g transform={`translate(${kx > 0 ? -w * 0.24 : w * 0.24} ${-h * 0.28}) rotate(${(r() - 0.5) * 10})`}>
        <rect x={-56} y={-26} width={112} height={52} rx={4} fill="#fbf4e2" stroke={OUT} strokeWidth={4} />
        <path d="M -42 -8 L 42 -8 M -42 8 L 26 8" stroke={INK} strokeWidth={4} opacity={0.6} />
      </g>
      <Stamp1914 x={kx > 0 ? w * 0.3 : -w * 0.3} y={-h * 0.8} rot={(r() - 0.5) * 16} color={['#b8433a', '#3a5a9a', '#3f7a4a'][seed % 3]} w={44} h={52} />
    </g>
  );
};

/** Francobollo dentellato del 1914 (profilo stilizzato), con piccolo rimbalzo quando arriva (k 0..1). */
export const Stamp1914: React.FC<{w?: number; h?: number; value?: string; color?: string; rot?: number; x?: number; y?: number; s?: number}> = ({w = 70, h = 84, value = '2¢', color = '#b8433a', rot = 0, x = 0, y = 0, s = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-w / 2 + 3} y={-h / 2 + 4} width={w} height={h} fill="#000" opacity={0.22} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#fbf4e2" stroke="#fbf4e2" strokeWidth={10} strokeDasharray="5 5" />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#fbf4e2" stroke={OUT} strokeWidth={2.5} />
    <rect x={-w / 2 + 7} y={-h / 2 + 7} width={w - 14} height={h - 14} fill={color} />
    <ellipse cx={0} cy={-5} rx={w * 0.25} ry={h * 0.25} fill="#fbf4e2" opacity={0.9} />
    <path d={`M ${-w * 0.1} ${h * 0.09} q ${w * 0.03} ${-h * 0.32} ${w * 0.17} ${-h * 0.24} q ${-w * 0.02} ${h * 0.12} ${w * 0.05} ${h * 0.22} Z`} fill={color} opacity={0.8} />
    <text x={0} y={h / 2 - 12} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={h * 0.19} fill="#fbf4e2">{value}</text>
    <text x={0} y={-h / 2 + 18} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={h * 0.11} fill="#fbf4e2" opacity={0.9}>U.S.</text>
  </g>
);

/** Cartellino di spedizione con lo spago (origine = occhiello). */
export const Tag1914: React.FC<{lines: string[]; w?: number; h?: number; s?: number; color?: string; string?: number; ink?: number}> = ({lines, w = 160, h = 108, s = 1, color = '#e8c98a', string = 30, ink = 0}) => (
  <g transform={`scale(${s})`}>
    <path d={`M 0 ${-string} Q 10 ${-string / 2} 0 0`} stroke="#e6dcc2" strokeWidth={5} fill="none" />
    <path d={`M ${-w / 2} 28 L ${-w / 2 + 28} 0 L ${w / 2 - 28} 0 L ${w / 2} 28 L ${w / 2} ${h} L ${-w / 2} ${h} Z`} fill={color} stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
    <circle cx={0} cy={18} r={9} fill="#fffaf0" stroke={OUT} strokeWidth={4} />
    {lines.map((l, i) => (
      <text key={i} x={0} y={50 + i * ((h - 50) / Math.max(1, lines.length))} textAnchor="middle" fontFamily={i === 0 ? FONT_PRINT : FONT_HAND} fontSize={i === 0 ? 20 : 22} fill={INK}>{l}</text>
    ))}
    {ink > 0 && (
      <g opacity={ink} transform={`translate(0 ${h * 0.62}) rotate(-12)`}>
        <rect x={-62} y={-20} width={124} height={40} rx={6} fill="none" stroke={RED} strokeWidth={5} />
        <text x={0} y={9} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={22} fill={RED}>MAILED</text>
      </g>
    )}
  </g>
);

/* ---------------------------------------------------------------- UFFICIO POSTALE (apertura) */
/** Interno dell'ufficio postale: carta damascata verde-petrolio, boiserie, casellario, insegna, orologio, porta a vetri
 *  con la neve fuori (luce fredda), due lampade col cono. Il bancone e gli oggetti si disegnano a parte. */
export const PostOfficeRoom: React.FC<{t: number; id: string}> = ({t, id}) => {
  const r = rand(77);
  return (
    <g>
      <Wallpaper id={`${id}w`} x={-600} y={-700} w={2400} h={1620} />
      <Wainscot x={-600} y={900} w={2400} h={620} />
      {/* casellario dietro il bancone */}
      <g transform="translate(620 300)">
        <rect x={-24} y={-24} width={560} height={560} rx={6} fill="#3a2010" stroke={OUT} strokeWidth={10} />
        {Array.from({length: 7}, (_, row) =>
          Array.from({length: 7}, (_, col) => {
            const full = r();
            return (
              <g key={`${row}${col}`} transform={`translate(${col * 74} ${row * 74})`}>
                <rect x={0} y={0} width={66} height={66} fill="#1d0f06" stroke="#6a3c1e" strokeWidth={4} />
                {full > 0.25 && <rect x={8} y={18 - full * 6} width={50} height={44} fill={full > 0.7 ? '#e8d6a8' : '#f4ead2'} stroke={OUT} strokeWidth={2} transform={`rotate(${(r() - 0.5) * 12} 33 40)`} />}
                {full > 0.85 && <rect x={16} y={12} width={38} height={48} fill="#cfb88a" stroke={OUT} strokeWidth={2} />}
              </g>
            );
          }),
        )}
      </g>
      {/* insegna su vetro nero con lettere d'oro */}
      <g transform="translate(870 150)">
        <rect x={-300} y={-70} width={600} height={124} rx={10} fill="#141414" stroke={BRASS} strokeWidth={10} />
        <text x={0} y={14} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={64} fill="#e9c768" letterSpacing={6}>U.S. POST OFFICE</text>
        <path d="M -270 -54 L 270 -54" stroke="#ffffff" strokeOpacity={0.15} strokeWidth={6} />
      </g>
      <PendulumClock x={380} y={360} t={t} s={0.9} />
      {/* manifesto del Parcel Post */}
      <g transform="translate(330 600) rotate(-2)">
        <rect x={-120} y={-150} width={240} height={300} fill="#efe1bd" stroke={OUT} strokeWidth={7} />
        <text x={0} y={-96} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={44} fill={RED}>PARCEL</text>
        <text x={0} y={-50} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={44} fill={RED}>POST</text>
        <g transform="translate(0 40)">
          <rect x={-60} y={-40} width={120} height={84} fill="#c99a5a" stroke={OUT} strokeWidth={5} />
          <path d="M -60 2 L 60 2 M 0 -40 L 0 44" stroke="#8a5a2a" strokeWidth={7} />
        </g>
        <text x={0} y={128} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={22} fill={INK}>SEND IT BY MAIL!</text>
      </g>
      {/* porta d'ingresso con i vetri: fuori nevica (luce fredda) */}
      <g transform="translate(0 0)">
        <rect x={30} y={430} width={260} height={1080} fill="#4a2a18" stroke={OUT} strokeWidth={10} />
        <g>
          <clipPath id={`${id}door`}>
            <rect x={60} y={470} width={200} height={500} />
          </clipPath>
          <g clipPath={`url(#${id}door)`}>
            <rect x={60} y={470} width={200} height={500} fill="#7d8ec4" />
            <rect x={60} y={820} width={200} height={150} fill={WINTER.snow} />
            <Pine x={110} y={880} h={260} seed={3} />
            <Pine x={230} y={900} h={200} seed={5} tone={1} />
            <Snowfall t={t} area={[60, 470, 200, 500]} n={40} size={0.8} speed={80} seed={4} />
          </g>
          <rect x={60} y={470} width={200} height={500} fill="none" stroke={OUT} strokeWidth={8} />
          <path d="M 160 470 L 160 970" stroke="#4a2a18" strokeWidth={12} />
          <text x={160} y={540} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={24} fill="#e9c768" opacity={0.85} letterSpacing={2}>POST OFFICE</text>
        </g>
        <rect x={60} y={1010} width={200} height={420} rx={8} fill="#5c3520" stroke="#2e180c" strokeWidth={7} />
        <circle cx={240} cy={1000} r={12} fill={BRASS} stroke={OUT} strokeWidth={4} />
      </g>
      {/* luce fredda dalla porta sul pavimento */}
      <path d="M 60 1500 L 260 1500 L 520 1900 L -100 1900 Z" fill="#9fb6ff" opacity={0.12} />
    </g>
  );
};

/* ---------------------------------------------------------------- STAZIONE: BIGLIETTERIA */
/** Interno della stazione di legno: biglietteria ad arco con le sbarre d'ottone e il cartellino del prezzo che gira
 *  (flip 0..1), lavagna degli orari, finestra gelata, stufa panciuta accesa. */
export const DepotRoom: React.FC<{t: number; id: string; flip?: number}> = ({t, id, flip = 0}) => {
  const fl = 0.85 + 0.15 * Math.sin(t * 13) * Math.sin(t * 4.1);
  return (
    <g>
      <rect x={-600} y={-700} width={2400} height={2300} fill="#8a5a34" />
      {Array.from({length: 26}, (_, i) => <rect key={i} x={-600 + i * 96} y={-700} width={96} height={2300} fill={i % 2 ? '#8e5d36' : '#83552f'} stroke="#5a3820" strokeWidth={4} />)}
      <rect x={-600} y={980} width={2400} height={30} fill="#5a3820" stroke={OUT} strokeWidth={5} />
      {/* finestra gelata con la neve */}
      <g transform="translate(150 470)">
        <rect x={-170} y={-260} width={340} height={430} fill="#6d7fbf" stroke={OUT} strokeWidth={10} />
        <g>
          <clipPath id={`${id}win`}>
            <rect x={-160} y={-250} width={320} height={410} />
          </clipPath>
          <g clipPath={`url(#${id}win)`}>
            <WinterSky t={t} id={`${id}sk`} x0={-200} w={400} y0={-260} horizon={60} />
            <rect x={-200} y={40} width={400} height={200} fill={WINTER.snow} />
            <Pine x={-80} y={90} h={220} seed={7} />
            <Pine x={70} y={110} h={170} seed={9} tone={1} />
            <Snowfall t={t} area={[-160, -250, 320, 410]} n={36} size={0.9} seed={8} />
          </g>
        </g>
        <path d="M 0 -260 L 0 170 M -170 -40 L 170 -40" stroke="#efe6d0" strokeWidth={14} />
        <rect x={-170} y={-260} width={340} height={430} fill="none" stroke={OUT} strokeWidth={10} />
        {/* brina sugli angoli */}
        {[[-160, -250, 1, 1], [160, -250, -1, 1], [-160, 160, 1, -1], [160, 160, -1, -1]].map(([cx, cy, sx, sy], i) => (
          <path key={i} d={`M ${cx} ${cy} q ${sx * 60} ${sy * 4} ${sx * 90} ${sy * 30} q ${sx * -30} ${sy * 10} ${sx * -40} ${sy * 60} q ${sx * -20} ${sy * -40} ${sx * -50} ${sy * -10} Z`} fill="#f4f8ff" opacity={0.75} />
        ))}
        <rect x={-190} y={170} width={380} height={30} fill="#efe6d0" stroke={OUT} strokeWidth={7} />
      </g>
      {/* lavagna degli orari */}
      <g transform="translate(150 830)">
        <rect x={-150} y={-90} width={300} height={170} fill="#22312a" stroke="#5a3820" strokeWidth={14} />
        <text x={0} y={-40} textAnchor="middle" fontFamily={FONT_HAND} fontSize={36} fill="#f4f1ea">TRAINS</text>
        <text x={0} y={10} textAnchor="middle" fontFamily={FONT_HAND} fontSize={32} fill="#f4f1ea">to LEWISTON</text>
        <path d="M -110 46 L 100 46" stroke="#f4f1ea" strokeWidth={4} opacity={0.4} />
      </g>
      {/* biglietteria ad arco */}
      <g transform="translate(700 520)">
        <path d="M -230 360 L -230 -150 Q -230 -330 0 -330 Q 230 -330 230 -150 L 230 360 Z" fill="#5c3520" stroke={OUT} strokeWidth={10} />
        <path d="M -170 300 L -170 -130 Q -170 -270 0 -270 Q 170 -270 170 -130 L 170 300 Z" fill="#f2c26a" opacity={0.85} />
        <path d="M -170 300 L -170 -130 Q -170 -270 0 -270 Q 170 -270 170 -130 L 170 300 Z" fill="#3a2010" opacity={0.25} />
        {Array.from({length: 9}, (_, i) => <line key={i} x1={-160 + i * 40} y1={-250 + Math.abs(i - 4) * 10} x2={-160 + i * 40} y2={300} stroke={BRASS} strokeWidth={7} />)}
        <path d="M -170 -130 Q 0 -270 170 -130" stroke={BRASS} strokeWidth={8} fill="none" />
        <rect x={-260} y={300} width={520} height={50} fill="#6e3f22" stroke={OUT} strokeWidth={8} />
        <g transform="translate(0 -400)">
          <rect x={-170} y={-50} width={340} height={90} rx={8} fill="#1d2a24" stroke={BRASS} strokeWidth={8} />
          <text x={0} y={20} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={56} fill="#e9c768" letterSpacing={8}>TICKETS</text>
        </g>
        {/* cartellino del prezzo appeso alla sbarra: gira su se stesso */}
        <g transform="translate(-110 -120)">
          <line x1={0} y1={-40} x2={0} y2={0} stroke="#2a1d16" strokeWidth={3} />
          <g transform={`scale(${Math.cos(flip * Math.PI)} 1)`}>
            <rect x={-80} y={0} width={160} height={110} rx={6} fill="#fff6e0" stroke={OUT} strokeWidth={6} />
            {Math.cos(flip * Math.PI) > 0 ? (
              <g>
                <text x={0} y={42} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={26} fill={INK}>LEWISTON</text>
                <text x={0} y={86} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={34} fill={INK}>FARE</text>
              </g>
            ) : (
              <g transform="scale(-1 1)">
                <text x={0} y={80} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={66} fill={RED}>$$$</text>
              </g>
            )}
          </g>
        </g>
      </g>
      {/* stufa panciuta accesa */}
      <g transform="translate(1000 1000)">
        <rect x={-30} y={-700} width={60} height={420} fill="#1d1b1f" stroke={OUT} strokeWidth={6} />
        <ellipse cx={0} cy={-150} rx={130} ry={170} fill="#25232a" stroke={OUT} strokeWidth={8} />
        <ellipse cx={0} cy={-150} rx={60} ry={70} fill="#ff8a3a" opacity={0.85 * fl} />
        <ellipse cx={0} cy={-150} rx={30} ry={36} fill="#ffd27a" opacity={fl} />
        <rect x={-150} y={-30} width={300} height={40} rx={8} fill="#25232a" stroke={OUT} strokeWidth={6} />
        <Glow id={`${id}st`} x={0} y={-150} r={340} color="#ff9a4a" o={0.5 * fl} />
      </g>
      <PlankFloor x={-600} y={1300} w={2400} h={700} tone={['#6a4428', '#5a3820']} />
    </g>
  );
};

/** Lampadina dell'idea (calda, col bagliore e i raggi): appare con un piccolo rimbalzo (p 0..1). */
export const IdeaBulb: React.FC<{x: number; y: number; p: number; id: string; s?: number}> = ({x, y, p, id, s = 1}) => {
  if (p <= 0) return null;
  const k = clamp(p);
  return (
    <g transform={`translate(${x} ${y}) scale(${s * k})`}>
      <Glow id={`${id}g`} x={0} y={0} r={190} color="#ffe08a" o={0.85} />
      {Array.from({length: 10}, (_, i) => <line key={i} x1={0} y1={-86} x2={0} y2={-120} stroke="#fff3c0" strokeWidth={8} strokeLinecap="round" transform={`rotate(${i * 36})`} />)}
      <path d="M -40 26 Q -64 -10 -46 -44 Q -26 -76 0 -76 Q 26 -76 46 -44 Q 64 -10 40 26 L 30 50 L -30 50 Z" fill="#fff4b8" stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
      <path d="M -14 42 Q -18 0 0 -12 Q 18 0 14 42" stroke="#e8a530" strokeWidth={5} fill="none" />
      <rect x={-30} y={50} width={60} height={34} rx={6} fill="#9a9aa2" stroke={OUT} strokeWidth={6} />
      <path d="M -30 62 L 30 62 M -30 74 L 30 74" stroke={OUT} strokeWidth={4} />
      <path d="M -28 -40 Q -20 -60 0 -62" stroke="#ffffff" strokeWidth={7} fill="none" strokeLinecap="round" />
    </g>
  );
};

/* ---------------------------------------------------------------- CAMERETTA: FINESTRA GELATA */
/** Parete con carta a fiori e una finestra gelata sul paesaggio innevato al crepuscolo; candela sul davanzale. */
export const FrostyWindowRoom: React.FC<{t: number; id: string; cx?: number; cy?: number}> = ({t, id, cx = 540, cy = 640}) => {
  const fl = 0.85 + 0.15 * Math.sin(t * 11) * Math.sin(t * 3.7);
  return (
    <g>
      <rect x={-600} y={-700} width={2400} height={2600} fill="#e9cfae" />
      <defs>
        <pattern id={`${id}fl`} width={120} height={120} patternUnits="userSpaceOnUse">
          <rect width={120} height={120} fill="#ecd3b2" />
          <g opacity={0.5}>
            <circle cx={30} cy={30} r={9} fill="#d98a7a" />
            <circle cx={20} cy={34} r={6} fill="#d98a7a" />
            <circle cx={38} cy={36} r={6} fill="#d98a7a" />
            <path d="M 30 40 q 6 20 -4 34" stroke="#7a9a6a" strokeWidth={4} fill="none" />
            <circle cx={90} cy={90} r={8} fill="#c9a24a" opacity={0.6} />
          </g>
        </pattern>
      </defs>
      <rect x={-600} y={-700} width={2400} height={2600} fill={`url(#${id}fl)`} />
      <g transform={`translate(${cx} ${cy})`}>
        <rect x={-330} y={-440} width={660} height={760} fill="#efe6d0" stroke={OUT} strokeWidth={12} />
        <clipPath id={`${id}win`}>
          <rect x={-300} y={-410} width={600} height={700} />
        </clipPath>
        <g clipPath={`url(#${id}win)`}>
          <WinterSky t={t} id={`${id}sk`} x0={-320} w={640} y0={-420} horizon={120} moon={[150, -250, 46]} />
          <path d="M -320 120 Q -100 40 80 110 Q 220 60 320 100 L 320 320 L -320 320 Z" fill="#c9d0ea" />
          <path d="M -320 170 Q 0 120 320 170 L 320 320 L -320 320 Z" fill={WINTER.snow} />
          <Pine x={-200} y={180} h={320} seed={21} />
          <Pine x={-60} y={160} h={220} seed={22} tone={1} />
          <Pine x={210} y={190} h={360} seed={23} />
          {/* casa lontana con la finestra accesa */}
          <g transform="translate(70 150)">
            <rect x={-40} y={-50} width={80} height={50} fill="#9a3b2e" />
            <path d="M -50 -48 L 0 -86 L 50 -48 Z" fill={WINTER.snow} />
            <rect x={-12} y={-36} width={20} height={18} fill={WINTER.window} />
          </g>
          <Snowfall t={t} area={[-300, -410, 600, 700]} n={60} size={1.1} seed={24} />
        </g>
        {/* brina: cristalli sui bordi e sugli angoli */}
        {Array.from({length: 4}, (_, q) => {
          const sx = q % 2 ? 1 : -1;
          const sy = q < 2 ? -1 : 1;
          return (
            <g key={q} transform={`translate(${sx * 300} ${sy === -1 ? -410 : 290}) scale(${-sx} ${-sy})`} opacity={0.85}>
              <path d="M 0 0 q 120 6 170 60 q -60 -10 -90 30 q -30 -50 -80 -40 q 20 60 -10 120 q -30 -60 10 -170 Z" fill="#f4f8ff" />
              {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${20 + i * 30} ${10 + i * 6} l 30 30 m -30 -30 l 8 38 m -8 -38 l 36 6`} stroke="#ffffff" strokeWidth={3} />)}
            </g>
          );
        })}
        <path d="M 0 -410 L 0 290 M -300 -60 L 300 -60" stroke="#efe6d0" strokeWidth={18} />
        <rect x={-300} y={-410} width={600} height={700} fill="none" stroke={OUT} strokeWidth={10} />
        {/* tendine di pizzo */}
        {[-1, 1].map((sd) => (
          <path key={sd} d={`M ${sd * 350} -470 L ${sd * 190} -470 Q ${sd * 230} -120 ${sd * 340} 120 Z`} fill="#fffaf2" stroke={OUT} strokeWidth={6} opacity={0.95} />
        ))}
        <rect x={-380} y={-492} width={760} height={30} rx={8} fill="#7a4a2a" stroke={OUT} strokeWidth={6} />
        <rect x={-370} y={318} width={740} height={44} fill="#efe6d0" stroke={OUT} strokeWidth={8} />
        {/* candela sul davanzale */}
        <g transform="translate(250 318)">
          <rect x={-18} y={-110} width={36} height={110} rx={6} fill="#fbf2dc" stroke={OUT} strokeWidth={5} />
          <path d={`M 0 -116 q ${-10 * fl} -20 0 -46 q ${10 * fl} 26 0 46 Z`} fill="#ffcf5a" stroke="#e08a20" strokeWidth={3} />
          <Glow id={`${id}cd`} x={0} y={-130} r={220} color="#ffcf7a" o={0.6 * fl} />
        </g>
      </g>
    </g>
  );
};

/** Fotografia ovale seppiata dei nonni in una cornice dorata (origine = centro). */
export const GrandparentsPhoto: React.FC<{s?: number; id: string}> = ({s = 1, id}) => (
  <g transform={`scale(${s})`}>
    <defs>
      <filter id={`${id}sep`}>
        <feColorMatrix type="matrix" values="0.39 0.77 0.19 0 0  0.35 0.69 0.17 0 0  0.27 0.53 0.13 0 0  0 0 0 1 0" />
      </filter>
      <clipPath id={`${id}ov`}>
        <ellipse cx={0} cy={0} rx={150} ry={190} />
      </clipPath>
    </defs>
    <ellipse cx={8} cy={12} rx={196} ry={238} fill="#000" opacity={0.3} />
    <ellipse cx={0} cy={0} rx={196} ry={238} fill="#c9a24a" stroke={OUT} strokeWidth={9} />
    <ellipse cx={0} cy={0} rx={178} ry={220} fill="none" stroke="#f2d27a" strokeWidth={8} />
    {Array.from({length: 16}, (_, i) => <circle key={i} cx={Math.cos((i / 16) * Math.PI * 2) * 186} cy={Math.sin((i / 16) * Math.PI * 2) * 228} r={9} fill="#e2b84a" stroke={OUT} strokeWidth={3} />)}
    <g clipPath={`url(#${id}ov)`}>
      <rect x={-160} y={-200} width={320} height={400} fill="#d9c49a" />
      <g filter={`url(#${id}sep)`}>
        <g transform="translate(-62 250) scale(0.42)">
          <Character who="grandpa1914" expr="happy" />
        </g>
        <g transform="translate(66 250) scale(0.4)">
          <Character who="grandma1914" expr="happy" />
        </g>
      </g>
      <rect x={-160} y={-200} width={320} height={400} fill="#7a5a2a" opacity={0.15} />
    </g>
    <ellipse cx={0} cy={0} rx={150} ry={190} fill="none" stroke={OUT} strokeWidth={6} />
    <path d="M -90 -150 Q -40 -186 20 -182" stroke="#ffffff" strokeOpacity={0.35} strokeWidth={10} fill="none" strokeLinecap="round" />
  </g>
);

/* ---------------------------------------------------------------- CUCINA DI NOTTE */
/** Cucina della fattoria di notte: pareti di assi blu-viola, mensola, stufa di ghisa accesa, finestra con la neve e la
 *  luna. La lampada a olio sul tavolo è il "marchio" (cono caldo, bagliore, polvere): lampX/lampY. */
export const NightKitchen: React.FC<{t: number; id: string; lampX?: number; lampY?: number; floor?: number; window?: boolean}> = ({t, id, lampX = 540, lampY = 1060, floor = 1500, window = true}) => {
  const fl = 0.9 + 0.1 * Math.sin(t * 12) * Math.sin(t * 4.7);
  return (
    <g>
      <rect x={-600} y={-700} width={2400} height={2700} fill="#2c2846" />
      {Array.from({length: 26}, (_, i) => <rect key={i} x={-600 + i * 100} y={-700} width={100} height={2700} fill={i % 2 ? '#2f2b4b' : '#292542'} stroke="#1c1930" strokeWidth={4} />)}
      {window && (
        <g transform="translate(820 360)">
          <rect x={-170} y={-230} width={340} height={400} fill="#efe6d0" stroke={OUT} strokeWidth={10} opacity={0.9} />
          <clipPath id={`${id}win`}>
            <rect x={-150} y={-210} width={300} height={360} />
          </clipPath>
          <g clipPath={`url(#${id}win)`}>
            <WinterSky t={t} id={`${id}sk`} mood="night" x0={-160} w={320} y0={-220} horizon={110} moon={[60, -120, 36]} />
            <path d="M -160 100 Q 0 60 160 110 L 160 160 L -160 160 Z" fill="#c9d0ea" />
            <Pine x={-90} y={150} h={200} seed={31} tone={1} />
            <Snowfall t={t} area={[-150, -210, 300, 360]} n={30} seed={32} />
          </g>
          <path d="M 0 -230 L 0 170 M -170 -30 L 170 -30" stroke="#d9cfb4" strokeWidth={12} />
          <rect x={-190} y={170} width={380} height={28} fill="#d9cfb4" stroke={OUT} strokeWidth={6} />
          {[-1, 1].map((sd) => <path key={sd} d={`M ${sd * 186} -248 L ${sd * 100} -248 Q ${sd * 120} -60 ${sd * 180} 60 Z`} fill="#8a3a4a" stroke={OUT} strokeWidth={6} />)}
        </g>
      )}
      {/* mensola con i barattoli e le pentole appese */}
      <g transform="translate(150 260)">
        <rect x={-190} y={0} width={380} height={22} fill="#5a3a24" stroke={OUT} strokeWidth={6} />
        {[-140, -70, 0, 70, 140].map((x, i) => (
          <g key={i} transform={`translate(${x} 0)`}>
            <rect x={-24} y={-[70, 90, 64, 84, 72][i]} width={48} height={[70, 90, 64, 84, 72][i]} rx={10} fill={['#c98a4a', '#9a3b3b', '#d9cfb4', '#5a7a5a', '#c9a24a'][i]} stroke={OUT} strokeWidth={5} opacity={0.9} />
            <rect x={-28} y={-[70, 90, 64, 84, 72][i] - 12} width={56} height={14} rx={4} fill="#efe6d0" stroke={OUT} strokeWidth={4} />
          </g>
        ))}
        {[-120, 20, 140].map((x, i) => (
          <g key={`p${i}`} transform={`translate(${x} 60) rotate(${Math.sin(t * 0.8 + i) * 2})`}>
            <line x1={0} y1={-30} x2={0} y2={10} stroke="#1a1414" strokeWidth={4} />
            <circle cx={0} cy={60} r={52 - i * 8} fill="#3a3a44" stroke={OUT} strokeWidth={6} />
            <rect x={-6} y={0} width={12} height={20} fill="#3a3a44" />
          </g>
        ))}
      </g>
      {/* stufa di ghisa con la fiamma */}
      <g transform="translate(-60 1240)">
        <rect x={-150} y={-260} width={300} height={260} rx={10} fill="#1f1d24" stroke={OUT} strokeWidth={8} />
        <rect x={-90} y={-180} width={180} height={110} rx={8} fill="#ff8a3a" opacity={0.85 * fl} />
        <rect x={-60} y={-150} width={120} height={60} rx={6} fill="#ffd27a" opacity={fl} />
        <rect x={-30} y={-760} width={60} height={500} fill="#1f1d24" stroke={OUT} strokeWidth={6} />
        <Glow id={`${id}stv`} x={0} y={-130} r={360} color="#ff8a3a" o={0.4 * fl} />
      </g>
      <PlankFloor x={-600} y={floor} w={2400} h={700} tone={['#3a2a3a', '#332432']} />
      {/* la lampada a olio sul tavolo: cono caldo verso il basso e bagliore su tutto */}
      <g>
        <Glow id={`${id}lg`} x={lampX} y={lampY - 120} r={760} color="#ffcf7a" o={0.55 * fl} />
        <Dust t={t} seed={7} n={40} area={[lampX - 500, lampY - 700, 1000, 900]} opacity={0.6} />
      </g>
    </g>
  );
};

/** Lampada a olio col tubo di vetro e la fiamma (origine = base sul tavolo). */
export const OilLamp1914: React.FC<{x: number; y: number; t: number; s?: number; id: string}> = ({x, y, t, s = 1, id}) => {
  const fl = 0.9 + 0.1 * Math.sin(t * 12) * Math.sin(t * 4.7);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Glow id={`${id}g`} x={0} y={-170} r={300} color="#ffd88a" o={0.75 * fl} />
      <ellipse cx={0} cy={0} rx={80} ry={16} fill="#3a2a20" opacity={0.5} />
      <path d="M -60 0 Q -70 -60 -30 -90 L 30 -90 Q 70 -60 60 0 Z" fill="#c9a24a" stroke={OUT} strokeWidth={6} />
      <path d="M -46 -30 Q 0 -40 46 -30" stroke="#fff0b8" strokeWidth={4} fill="none" opacity={0.7} />
      <rect x={-34} y={-110} width={68} height={22} rx={6} fill="#8a6a2a" stroke={OUT} strokeWidth={5} />
      <path d="M -26 -110 Q -44 -170 -20 -250 L 20 -250 Q 44 -170 26 -110 Z" fill="#fff6dc" opacity={0.5} stroke={OUT} strokeWidth={5} />
      <path d={`M 0 -130 q ${-14 * fl} -26 0 -70 q ${14 * fl} 40 0 70 Z`} fill="#ffcf5a" stroke="#e08a20" strokeWidth={3} />
      <path d="M -14 -220 Q -18 -170 -10 -130" stroke="#ffffff" strokeWidth={5} opacity={0.5} fill="none" />
    </g>
  );
};

/** Tavolo con la tovaglia a quadri (visto di fronte, top = y del bordo anteriore). */
export const Table3: React.FC<{x: number; top: number; w?: number; h?: number; cloth?: string}> = ({x, top, w = 900, h = 520, cloth = '#b8433a'}) => (
  <g>
    <defs>
      <pattern id={`tc${Math.round(x)}`} width={60} height={60} patternUnits="userSpaceOnUse">
        <rect width={60} height={60} fill="#f2e6cf" />
        <rect width={30} height={60} fill={cloth} opacity={0.55} />
        <rect width={60} height={30} fill={cloth} opacity={0.55} />
      </pattern>
    </defs>
    <path d={`M ${x - w / 2 - 20} ${top - 70} L ${x + w / 2 + 20} ${top - 70} L ${x + w / 2 + 40} ${top} L ${x - w / 2 - 40} ${top} Z`} fill={`url(#tc${Math.round(x)})`} stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
    <path d={`M ${x - w / 2 - 40} ${top} L ${x + w / 2 + 40} ${top} L ${x + w / 2 + 30} ${top + 150} Q ${x} ${top + 170} ${x - w / 2 - 30} ${top + 150} Z`} fill={`url(#tc${Math.round(x)})`} stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
    <path d={`M ${x - w / 2 - 40} ${top} L ${x + w / 2 + 40} ${top}`} stroke="#000" strokeOpacity={0.2} strokeWidth={10} />
    {[-1, 1].map((sd) => <rect key={sd} x={x + sd * (w / 2 - 30) - 22} y={top + 140} width={44} height={h} fill="#4a2a18" stroke={OUT} strokeWidth={7} />)}
  </g>
);

/* ---------------------------------------------------------------- BILANCIA A STADERA */
/** Bilancia a stadera da pavimento: pedana di legno, colonna, giogo graduato 0–60 libbre col romano che scorre (lbs),
 *  la punta del giogo oscilla dentro la staffa (tip: −1 giù … +1 su). y = pavimento, x = centro della pedana. */
export const BeamScale: React.FC<{x: number; y: number; s?: number; poise: number; tip: number; plate?: number}> = ({x, y, s = 1, poise, tip, plate = 0}) => {
  const beamY = -930;
  const bx0 = 40;
  const bx1 = 760;
  const px = bx0 + 80 + (clamp(poise, 0, 60) / 60) * (bx1 - bx0 - 160);
  const ang = -tip * 3.2;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* pedana */}
      <g transform={`translate(0 ${plate})`}>
        <path d="M -300 -20 L -270 -96 L 270 -96 L 300 -20 Z" fill="#9a6a3a" stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
        {Array.from({length: 6}, (_, i) => <line key={i} x1={-270 + i * 108} y1={-96} x2={-290 + i * 116} y2={-20} stroke="#6a4424" strokeWidth={4} />)}
      </g>
      <rect x={-310} y={-26} width={620} height={30} rx={6} fill="#2d3f4a" stroke={OUT} strokeWidth={7} />
      {/* colonna */}
      <rect x={250} y={beamY + 40} width={56} height={-beamY - 60} fill="#2d3f4a" stroke={OUT} strokeWidth={8} />
      <path d={`M 250 ${beamY + 200} L 306 ${beamY + 200}`} stroke={BRASS} strokeWidth={5} />
      <rect x={232} y={beamY + 20} width={92} height={50} rx={8} fill="#2d3f4a" stroke={OUT} strokeWidth={7} />
      {/* staffa della punta */}
      <path d={`M ${bx1 + 20} ${beamY - 80} L ${bx1 + 60} ${beamY - 80} L ${bx1 + 60} ${beamY + 80} L ${bx1 + 20} ${beamY + 80}`} stroke="#2d3f4a" strokeWidth={12} fill="none" />
      <line x1={bx1 + 18} y1={beamY} x2={bx1 + 62} y2={beamY} stroke={RED} strokeWidth={4} opacity={0.8} />
      <g transform={`rotate(${ang} 278 ${beamY})`}>
        {/* giogo graduato */}
        <rect x={bx0} y={beamY - 22} width={bx1 - bx0 + 40} height={44} rx={8} fill="#c9a24a" stroke={OUT} strokeWidth={7} />
        <rect x={bx0 + 10} y={beamY - 18} width={bx1 - bx0 + 20} height={8} rx={3} fill="#fff0b8" opacity={0.65} />
        {Array.from({length: 61}, (_, i) => {
          const tx = bx0 + 80 + (i / 60) * (bx1 - bx0 - 160);
          const big = i % 10 === 0;
          return <line key={i} x1={tx} y1={beamY + 2} x2={tx} y2={beamY + (big ? 20 : i % 5 === 0 ? 14 : 9)} stroke={INK} strokeWidth={big ? 4 : 2} />;
        })}
        {[0, 10, 20, 30, 40, 50, 60].map((v) => (
          <text key={v} x={bx0 + 80 + (v / 60) * (bx1 - bx0 - 160)} y={beamY - 2} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={20} fill={v === 50 ? RED : INK}>{v}</text>
        ))}
        {/* il romano */}
        <g transform={`translate(${px} ${beamY})`}>
          <path d="M -26 -36 L 26 -36 L 22 50 Q 0 70 -22 50 Z" fill="#3a3a44" stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
          <path d="M -26 -36 L 26 -36 L 26 -20 L -26 -20 Z" fill="#5a5a66" />
          <path d="M 0 -36 L 0 -20" stroke={RED} strokeWidth={4} />
        </g>
        {/* punta */}
        <path d={`M ${bx1 + 40} ${beamY - 12} L ${bx1 + 74} ${beamY} L ${bx1 + 40} ${beamY + 12} Z`} fill={RED} stroke={OUT} strokeWidth={4} />
        <circle cx={278} cy={beamY} r={12} fill="#2d3f4a" stroke={OUT} strokeWidth={5} />
      </g>
      {/* tiranteria verso la pedana */}
      <path d={`M 278 ${beamY + 70} L 278 -100`} stroke="#2d3f4a" strokeWidth={8} />
    </g>
  );
};

/** Bilancia a piattaforma da fattoria: pedana bassa, colonna DIETRO chi ci sale e grande quadrante in alto (0–60 libbre,
 *  zona rossa oltre 50), così il quadrante resta sopra la testa di chi si pesa. y = pavimento, x = centro della pedana,
 *  lbs = lancetta, plate = rimbalzo della pedana, dialY = altezza del centro del quadrante. Pedana: piano a y = −92. */
export const DIAL_TOP = -92;
export const DialScale: React.FC<{x: number; y: number; s?: number; lbs: number; plate?: number; dialY?: number; id: string; mark?: number}> = ({x, y, s = 1, lbs, plate = 0, dialY = -1040, id, mark}) => {
  const ang = (v: number) => -135 + (clamp(v, 0, 60) / 60) * 270;
  const pt = (r: number, v: number) => {
    const a = (ang(v) * Math.PI) / 180;
    return [Math.sin(a) * r, -Math.cos(a) * r];
  };
  const [rx0, ry0] = pt(112, 50);
  const [rx1, ry1] = pt(112, 60);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* colonna (sta dietro a chi sale sulla pedana) */}
      <rect x={-34} y={dialY + 150} width={68} height={-dialY - 200} fill="#2d4a3e" stroke={OUT} strokeWidth={8} />
      <rect x={-22} y={dialY + 170} width={14} height={-dialY - 240} fill="#ffffff" opacity={0.12} />
      <path d={`M -34 ${dialY + 330} L 34 ${dialY + 330} M -34 -240 L 34 -240`} stroke={BRASS} strokeWidth={5} />
      {/* base e pedana */}
      <path d="M -270 0 L -248 -62 L 248 -62 L 270 0 Z" fill="#2d4a3e" stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
      <path d="M -236 -46 L 236 -46" stroke={BRASS} strokeWidth={4} />
      <g transform={`translate(0 ${plate})`}>
        <rect x={-256} y={DIAL_TOP} width={512} height={36} rx={10} fill="#d9b25a" stroke={OUT} strokeWidth={8} />
        <rect x={-238} y={DIAL_TOP + 6} width={476} height={9} rx={4} fill="#fff0b8" opacity={0.7} />
      </g>
      {/* quadrante */}
      <g transform={`translate(0 ${dialY})`}>
        <Glow id={`${id}g`} x={0} y={0} r={300} color="#ffe6a8" o={0.35} />
        <circle r={176} fill="#2d4a3e" stroke={OUT} strokeWidth={10} />
        <circle r={160} fill="none" stroke={BRASS} strokeWidth={8} />
        <circle r={144} fill="#f6ecd2" stroke={OUT} strokeWidth={5} />
        <path d={`M ${rx0} ${ry0} A 112 112 0 0 1 ${rx1} ${ry1}`} stroke={RED} strokeWidth={22} fill="none" opacity={0.85} />
        {Array.from({length: 61}, (_, i) => {
          const big = i % 10 === 0;
          const mid = i % 5 === 0;
          return <line key={i} x1={0} y1={-136} x2={0} y2={big ? -112 : mid ? -120 : -128} stroke={INK} strokeWidth={big ? 5 : mid ? 3.5 : 2} transform={`rotate(${ang(i)})`} />;
        })}
        {[0, 10, 20, 30, 40, 50, 60].map((v) => {
          const [tx, ty] = pt(88, v);
          return <text key={v} x={tx} y={ty + 11} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={30} fill={v >= 50 ? RED : INK}>{v}</text>;
        })}
        <text x={0} y={-40} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={20} fill={INK} letterSpacing={2}>POUNDS</text>
        <text x={0} y={92} textAnchor="middle" fontFamily={FONT_HAND} fontSize={26} fill={INK} opacity={0.7}>U.S. Standard</text>
        {mark !== undefined && <line x1={0} y1={-146} x2={0} y2={-104} stroke={RED} strokeWidth={6} transform={`rotate(${ang(mark)})`} />}
        <g transform={`rotate(${ang(lbs)})`}>
          <path d="M -7 18 L 0 -126 L 7 18 Z" fill="#1d1b1f" stroke={OUT} strokeWidth={3} />
          <path d="M -3 -60 L 0 -126 L 3 -60 Z" fill={RED} />
        </g>
        <circle r={15} fill={BRASS} stroke={OUT} strokeWidth={4} />
        <path d="M -96 -92 Q -56 -128 0 -134" stroke="#ffffff" strokeOpacity={0.6} strokeWidth={8} fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
};

/* ---------------------------------------------------------------- VAGONE POSTALE */
/** Interno del vagone postale di notte: legno, soffitto a lanternino, lampade a petrolio che dondolano, rastrelliera dei
 *  sacchi, finestrini con la neve che sfreccia. sway = rollio del vagone (gradi). */
export const RPOCar: React.FC<{t: number; id: string; sway?: number; caseX?: number}> = ({t, id, sway = 0, caseX}) => {
  const r = rand(51);
  const speed = 900;
  return (
    <g>
      <rect x={-600} y={-700} width={2400} height={2700} fill="#7a5232" />
      {Array.from({length: 30}, (_, i) => <rect key={i} x={-600 + i * 80} y={-700} width={80} height={2700} fill={i % 2 ? '#7f5636' : '#744d2e'} stroke="#4a3018" strokeWidth={3} />)}
      {/* soffitto a lanternino */}
      <path d="M -600 -120 Q 540 -330 1700 -120 L 1700 -700 L -600 -700 Z" fill="#5a3a22" />
      <path d="M -600 -120 Q 540 -330 1700 -120" stroke="#3a2412" strokeWidth={14} fill="none" />
      {/* finestrini con la neve che sfreccia */}
      {[-40, 1040].map((wx, k) => (
        <g key={k} transform={`translate(${wx} 260)`}>
          <rect x={-130} y={-150} width={260} height={230} rx={14} fill="#1f2a50" stroke={OUT} strokeWidth={10} />
          <clipPath id={`${id}w${k}`}>
            <rect x={-122} y={-142} width={244} height={214} rx={10} />
          </clipPath>
          <g clipPath={`url(#${id}w${k})`}>
            <rect x={-130} y={-150} width={260} height={230} fill="#26305e" />
            {Array.from({length: 4}, (_, i) => {
              const u = (((i * 0.31 - t * 0.9) % 1) + 1) % 1;
              return <path key={i} d={`M ${-260 + u * 520} 40 l 60 -110 l 60 110 Z`} fill="#3d4a7a" />;
            })}
            {Array.from({length: 26}, (_, i) => {
              const yy = -140 + r() * 220;
              const xx = (((r() * 300 - t * speed * (0.6 + r())) % 300) + 300) % 300 - 150;
              return <line key={`f${i}`} x1={xx} y1={yy} x2={xx + 36} y2={yy - 4} stroke="#ffffff" strokeWidth={3} strokeLinecap="round" opacity={0.75} />;
            })}
          </g>
          <rect x={-150} y={70} width={300} height={24} fill="#5a3a22" stroke={OUT} strokeWidth={6} />
        </g>
      ))}
      {/* rastrelliera con i sacchi appesi */}
      <g transform="translate(140 360)">
        <rect x={-260} y={-20} width={560} height={22} fill="#3a3a40" stroke={OUT} strokeWidth={6} />
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(${-200 + i * 150} 0) rotate(${sway * (1 + i * 0.3) + Math.sin(t * 2.6 + i) * 2})`}>
            <path d="M -50 0 Q -70 120 -56 240 Q 0 262 56 240 Q 70 120 50 0 Z" fill="#cdb88a" stroke={OUT} strokeWidth={6} />
            <text x={0} y={150} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={28} fill="#3a4a7a" opacity={0.85}>U.S.</text>
            <text x={0} y={180} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={28} fill="#3a4a7a" opacity={0.85}>MAIL</text>
          </g>
        ))}
      </g>
      {caseX !== undefined && <SortingCase x={caseX} y={420} t={t} id={`${id}sc`} />}
      <PlankFloor x={-600} y={1480} w={2400} h={700} tone={['#5a3a22', '#4e321c']} />
    </g>
  );
};

/** Lanterna a petrolio appesa che dondola (luce calda "marchio" con cono e polvere). */
export const HangingLantern: React.FC<{id: string; x: number; y: number; t: number; floorY: number; swing?: number; cord?: number}> = ({id, x, y, t, floorY, swing = 6, cord = 260}) => {
  const a = Math.sin(t * 2.2) * swing;
  const fl = 0.9 + 0.1 * Math.sin(t * 14) * Math.sin(t * 5.1);
  return (
    <g>
      <g transform={`rotate(${a} ${x} ${y - cord})`}>
        <LightBeam id={`${id}b`} x={x} y={y + 60} topW={90} botW={760} h={floorY - y - 60} color="#ffd38a" o={0.38 * fl} t={t} />
        <line x1={x} y1={y - cord} x2={x} y2={y - 60} stroke="#1a1414" strokeWidth={5} />
        <path d={`M ${x - 40} ${y - 60} L ${x + 40} ${y - 60} L ${x + 28} ${y - 90} L ${x - 28} ${y - 90} Z`} fill="#2a2a30" stroke={OUT} strokeWidth={5} />
        <rect x={x - 34} y={y - 60} width={68} height={100} rx={10} fill="#ffe6a0" opacity={0.85 * fl} stroke={OUT} strokeWidth={6} />
        <path d={`M ${x - 34} ${y - 10} L ${x + 34} ${y - 10} M ${x} ${y - 60} L ${x} ${y + 40}`} stroke="#2a2a30" strokeWidth={5} />
        <rect x={x - 44} y={y + 40} width={88} height={22} rx={6} fill="#2a2a30" stroke={OUT} strokeWidth={5} />
        <Dust t={t} seed={Math.round(x)} n={26} area={[x - 300, y + 80, 600, floorY - y - 80]} opacity={0.55} />
      </g>
      <Glow id={`${id}g`} x={x} y={y} r={300} color="#ffd38a" o={0.6 * fl} />
    </g>
  );
};

/** Casellario per smistare le lettere: caselle con le lettere; eye = [riga, colonna] dove spunta l'occhio del cugino
 *  (eyeP 0..1 quanto è aperto, look −1..1 dove guarda, wink 0..1). */
export const SortingCase: React.FC<{x: number; y: number; t: number; id: string; cols?: number; rows?: number; eye?: [number, number]; eyeP?: number; look?: number; wink?: number; cell?: number}> = ({
  x, y, t, id, cols = 6, rows = 6, eye, eyeP = 0, look = 0, wink = 0, cell = 92,
}) => {
  const r = rand(61);
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-26} y={-26} width={cols * cell + 44} height={rows * cell + 44} rx={8} fill="#4a2a14" stroke={OUT} strokeWidth={10} />
      {Array.from({length: rows}, (_, row) =>
        Array.from({length: cols}, (_, col) => {
          const isEye = eye && eye[0] === row && eye[1] === col;
          const full = r();
          return (
            <g key={`${row}${col}`} transform={`translate(${col * cell} ${row * cell})`}>
              <rect x={0} y={0} width={cell - 8} height={cell - 8} fill="#1a0c04" stroke="#6a3c1e" strokeWidth={4} />
              {isEye ? (
                <g transform={`translate(${(cell - 8) / 2} ${(cell - 8) / 2})`} opacity={eyeP}>
                  {/* occhio del cugino che sbircia dalla casella */}
                  <ellipse cx={0} cy={4} rx={30} ry={22 * (1 - wink * 0.92)} fill="#fffaf0" stroke={OUT} strokeWidth={4} />
                  {wink < 0.6 && <circle cx={look * 12} cy={4} r={11 * (1 - wink)} fill={OUT} />}
                  {wink < 0.6 && <circle cx={look * 12 + 4} cy={0} r={3} fill="#ffffff" />}
                  <path d={`M -30 ${-24 - eyeP * 2} Q 0 ${-38} 30 ${-26}`} stroke="#6a4426" strokeWidth={8} fill="none" strokeLinecap="round" />
                  <path d={`M -34 4 Q 0 ${wink > 0.5 ? 14 : -26} 34 4`} stroke={OUT} strokeWidth={4} fill="none" opacity={wink} />
                </g>
              ) : (
                full > 0.22 && (
                  <g>
                    <rect x={8} y={20 - full * 6} width={cell - 24} height={cell - 34} fill={full > 0.7 ? '#e8d6a8' : '#f4ead2'} stroke={OUT} strokeWidth={2} transform={`rotate(${(r() - 0.5) * 12} ${cell / 2} ${cell / 2})`} />
                    {full > 0.8 && <rect x={cell - 34} y={18} width={14} height={16} fill={RED} />}
                  </g>
                )
              )}
            </g>
          );
        }),
      )}
      <rect x={-34} y={rows * cell + 10} width={cols * cell + 60} height={28} fill="#6a3c1e" stroke={OUT} strokeWidth={6} />
    </g>
  );
};

/** Lettera (busta) che vola: per le lettere lanciate nelle caselle. */
export const FlyingLetter: React.FC<{x: number; y: number; rot?: number; s?: number}> = ({x, y, rot = 0, s = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-38} y={-24} width={76} height={48} fill="#f4ead2" stroke={OUT} strokeWidth={4} />
    <path d="M -38 -24 L 0 4 L 38 -24" stroke={OUT} strokeWidth={3} fill="none" />
    <rect x={20} y={-18} width={12} height={14} fill={RED} />
  </g>
);

/* ---------------------------------------------------------------- PORTICO DELLA NONNA AL CREPUSCOLO */
/** Casa dei nonni a Lewiston al crepuscolo: facciata bianca, portico con tetto e colonne, lampada accesa, finestre calde,
 *  porta che si apre (open 0..1) con la luce calda che si allarga sul portico e sulla neve. inside = chi c'è sulla soglia
 *  (ritagliato nel vano). x = centro della porta, floor = piano del portico. */
export const GrandmaPorch: React.FC<{x: number; floor: number; t: number; id: string; open?: number; inside?: React.ReactNode}> = ({x, floor, t, id, open = 0, inside}) => {
  const dw = 300;
  const dh = 760;
  const fl = 0.9 + 0.1 * Math.sin(t * 10) * Math.sin(t * 4.1);
  const ang = open * 80;
  return (
    <g>
      {/* facciata */}
      <rect x={x - 1300} y={floor - 1500} width={2600} height={1500} fill="#e4e2ee" />
      {Array.from({length: 34}, (_, i) => <line key={i} x1={x - 1300} x2={x + 1300} y1={floor - 1500 + i * 44} y2={floor - 1500 + i * 44} stroke="#7a7a9a" strokeOpacity={0.18} strokeWidth={5} />)}
      <rect x={x - 1300} y={floor - 1500} width={2600} height={1500} fill="#3a3f7a" opacity={0.28} />
      {/* finestre calde con le tendine */}
      {[-1, 1].map((sd) => (
        <g key={sd} transform={`translate(${x + sd * 520} ${floor - 460})`}>
          <rect x={-130} y={-190} width={260} height={300} fill={WINTER.window} opacity={0.9 * fl} stroke={OUT} strokeWidth={9} />
          <path d="M 0 -190 L 0 110 M -130 -40 L 130 -40" stroke="#efe6d0" strokeWidth={12} />
          {[-1, 1].map((k) => <path key={k} d={`M ${k * 134} -200 L ${k * 40} -200 Q ${k * 60} -60 ${k * 130} 40 Z`} fill="#fffaf2" stroke={OUT} strokeWidth={5} opacity={0.9} />)}
          <rect x={-150} y={110} width={300} height={26} fill="#efe6d0" stroke={OUT} strokeWidth={6} />
          <path d="M -156 110 Q 0 92 156 110 Z" fill={WINTER.snow} />
          <Glow id={`${id}w${sd}`} x={0} y={-40} r={300} color="#ffcf7a" o={0.35 * fl} />
        </g>
      ))}
      {/* luce calda che esce dalla porta aperta: sul portico, sui gradini, sulla neve */}
      {open > 0 && (
        <g opacity={clamp(open * 1.6)} style={{mixBlendMode: 'screen'}}>
          <path d={`M ${x - dw / 2} ${floor} L ${x + dw / 2} ${floor} L ${x + dw * 1.6} ${floor + 520} L ${x - dw * 1.6} ${floor + 520} Z`} fill="#ffc96a" opacity={0.55} />
          <Glow id={`${id}dg`} x={x} y={floor - dh / 2} r={560} color="#ffcf7a" o={0.55} />
        </g>
      )}
      {/* vano della porta: dentro è caldo; chi c'è sulla soglia resta nel vano */}
      <rect x={x - dw / 2} y={floor - dh} width={dw} height={dh} fill="#3a2414" />
      <rect x={x - dw / 2} y={floor - dh} width={dw} height={dh} fill="#ffcf72" opacity={0.95 * open} />
      {inside && (
        <g opacity={clamp(open * 2)}>
          <clipPath id={`${id}in`}>
            <rect x={x - dw / 2} y={floor - dh} width={dw} height={dh + 4} />
          </clipPath>
          <g clipPath={`url(#${id}in)`}>{inside}</g>
        </g>
      )}
      <g transform={`translate(${x - dw / 2} ${floor - dh}) scale(${Math.cos((ang * Math.PI) / 180)} 1)`}>
        <rect x={0} y={0} width={dw} height={dh} fill="#6a2e2a" stroke={OUT} strokeWidth={9} />
        <rect x={36} y={50} width={dw - 72} height={dh * 0.38} rx={8} fill="#7a3a34" stroke="#4a1a14" strokeWidth={6} />
        <rect x={36} y={dh * 0.5} width={dw - 72} height={dh * 0.42} rx={8} fill="#7a3a34" stroke="#4a1a14" strokeWidth={6} />
        <rect x={70} y={80} width={dw - 140} height={dh * 0.26} rx={6} fill={WINTER.window} opacity={0.7} />
        <circle cx={dw - 40} cy={dh * 0.52} r={13} fill={BRASS} stroke={OUT} strokeWidth={4} />
        {/* ghirlanda */}
        <circle cx={dw / 2} cy={dh * 0.42} r={56} fill="none" stroke="#2f5a3e" strokeWidth={26} />
        <path d={`M ${dw / 2 - 16} ${dh * 0.42 + 46} l 16 22 l 16 -22`} fill="none" stroke={RED} strokeWidth={10} />
      </g>
      <rect x={x - dw / 2 - 26} y={floor - dh - 40} width={dw + 52} height={44} fill="#efe6d0" stroke={OUT} strokeWidth={8} />
      {[-1, 1].map((sd) => <rect key={sd} x={x + sd * (dw / 2 + 12) - 16} y={floor - dh} width={32} height={dh} fill="#efe6d0" stroke={OUT} strokeWidth={7} />)}
      {/* lampada accanto alla porta */}
      <g transform={`translate(${x + dw / 2 + 120} ${floor - 520})`}>
        <rect x={-6} y={-10} width={12} height={40} fill="#2a2a30" />
        <path d="M -34 0 L 34 0 L 24 -70 L -24 -70 Z" fill="#ffe8a8" opacity={0.95 * fl} stroke={OUT} strokeWidth={5} />
        <path d="M -40 -70 L 40 -70 L 0 -100 Z" fill="#2a2a30" stroke={OUT} strokeWidth={5} />
        <Glow id={`${id}lamp`} x={0} y={-36} r={260} color="#ffd38a" o={0.7 * fl} />
      </g>
      {/* tetto del portico con la neve e i ghiaccioli */}
      <path d={`M ${x - 1300} ${floor - 1000} L ${x + 1300} ${floor - 1000} L ${x + 1340} ${floor - 920} L ${x - 1340} ${floor - 920} Z`} fill="#4a4a6a" stroke={OUT} strokeWidth={8} />
      <path d={`M ${x - 1350} ${floor - 1000} Q ${x} ${floor - 1070} ${x + 1350} ${floor - 1000} Z`} fill={WINTER.snow} stroke={OUT} strokeWidth={4} />
      {Array.from({length: 40}, (_, i) => (
        <path key={i} d={`M ${x - 1300 + i * 66} ${floor - 920} l 7 ${20 + ((i * 7) % 5) * 9} l 7 ${-(20 + ((i * 7) % 5) * 9)} Z`} fill="#e8f2ff" stroke="#9fb3d8" strokeWidth={2} />
      ))}
      {[-660, -260, 260, 660].map((cx) => <rect key={cx} x={x + cx - 22} y={floor - 920} width={44} height={920} fill="#efe6d0" stroke={OUT} strokeWidth={7} />)}
      {/* pavimento del portico, gradini con la neve */}
      <rect x={x - 1300} y={floor} width={2600} height={60} fill="#8a8aa4" stroke={OUT} strokeWidth={7} />
      <path d={`M ${x - 1300} ${floor + 4} L ${x - 300} ${floor + 4} Q ${x - 200} ${floor - 12} ${x - 160} ${floor + 4} M ${x + 180} ${floor + 4} Q ${x + 260} ${floor - 14} ${x + 1300} ${floor + 4}`} stroke={WINTER.snow} strokeWidth={12} fill="none" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={x - 280 - i * 50} y={floor + 60 + i * 70} width={560 + i * 100} height={70} fill={i % 2 ? '#7a7a94' : '#8a8aa4'} stroke={OUT} strokeWidth={7} />
          <path d={`M ${x - 290 - i * 50} ${floor + 62 + i * 70} Q ${x - 140} ${floor + 46 + i * 70} ${x - 20} ${floor + 62 + i * 70}`} stroke={WINTER.snow} strokeWidth={10} fill="none" />
        </g>
      ))}
      <rect x={x - 1300} y={floor + 270} width={2600} height={1200} fill={WINTER.snow} />
      <rect x={x - 1300} y={floor + 270} width={2600} height={60} fill={WINTER.snowSh} opacity={0.5} />
    </g>
  );
};

/* ---------------------------------------------------------------- WASHINGTON: L'UFFICIO DEL FUNZIONARIO */
/** Bandiera degli Stati Uniti del 1914 (48 stelle), che ondeggia appena. */
export const Flag48: React.FC<{x: number; y: number; w?: number; h?: number; t: number}> = ({x, y, w = 360, h = 240, t}) => {
  const wave = (u: number) => Math.sin(u * 6 + t * 2) * 8 * u;
  const stripes = Array.from({length: 13}, (_, i) => i);
  return (
    <g transform={`translate(${x} ${y})`}>
      <line x1={0} y1={-40} x2={0} y2={h + 520} stroke="#5a3a20" strokeWidth={14} />
      <circle cx={0} cy={-46} r={16} fill={BRASS} stroke={OUT} strokeWidth={4} />
      {stripes.map((i) => {
        const y0 = (i * h) / 13;
        const y1 = ((i + 1) * h) / 13;
        let d = `M 0 ${y0}`;
        for (let k = 0; k <= 12; k++) d += ` L ${(k / 12) * w} ${y0 + wave(k / 12)}`;
        for (let k = 12; k >= 0; k--) d += ` L ${(k / 12) * w} ${y1 + wave(k / 12)}`;
        return <path key={i} d={d + ' Z'} fill={i % 2 ? '#f4f1ea' : '#b8352a'} />;
      })}
      <path d={`M 0 0 L ${w * 0.42} ${wave(0.42)} L ${w * 0.42} ${(h * 7) / 13 + wave(0.42)} L 0 ${(h * 7) / 13} Z`} fill="#2a3a6e" />
      {Array.from({length: 6}, (_, row) =>
        Array.from({length: 8}, (_, col) => (
          <circle key={`${row}${col}`} cx={10 + col * ((w * 0.42 - 20) / 7)} cy={10 + row * (((h * 7) / 13 - 20) / 5) + wave((col * 0.42) / 8)} r={3.4} fill="#f4f1ea" />
        )),
      )}
      <rect x={0} y={0} width={w} height={h} fill="none" stroke={OUT} strokeWidth={4} opacity={0.6} />
    </g>
  );
};

/** Ufficio di Washington: pareti a pannelli verde scuro, ritratto, bandiera, finestra con la cupola del Campidoglio
 *  nella notte innevata, lampada da banchiere verde (luce "marchio"). */
export const OfficeDC: React.FC<{t: number; id: string}> = ({t, id}) => (
  <g>
    <rect x={-600} y={-700} width={2400} height={2700} fill="#24382e" />
    {Array.from({length: 12}, (_, i) => (
      <rect key={i} x={-560 + i * 220} y={-600} width={180} height={1500} rx={8} fill="none" stroke="#1a2a22" strokeWidth={10} />
    ))}
    {/* finestra col Campidoglio */}
    <g transform="translate(830 330)">
      <rect x={-200} y={-300} width={400} height={520} fill="#1c2346" stroke="#5a3a20" strokeWidth={16} />
      <clipPath id={`${id}win`}>
        <rect x={-190} y={-290} width={380} height={500} />
      </clipPath>
      <g clipPath={`url(#${id}win)`}>
        <WinterSky t={t} id={`${id}sk`} mood="night" x0={-200} w={400} y0={-300} horizon={200} stars />
        {/* cupola del Campidoglio */}
        <g transform="translate(20 210)">
          <rect x={-170} y={-60} width={340} height={60} fill="#cfd3e6" />
          <rect x={-70} y={-150} width={140} height={90} fill="#dfe2f0" />
          <path d="M -80 -150 Q 0 -270 80 -150 Z" fill="#e6e8f4" />
          <rect x={-8} y={-300} width={16} height={40} fill="#e6e8f4" />
          <circle cx={0} cy={-306} r={10} fill="#e6e8f4" />
          {Array.from({length: 7}, (_, i) => <rect key={i} x={-60 + i * 20} y={-140} width={6} height={70} fill="#9aa0c0" />)}
          {Array.from({length: 9}, (_, i) => <rect key={`w${i}`} x={-160 + i * 38} y={-50} width={14} height={20} fill={WINTER.window} opacity={0.8} />)}
        </g>
        <Snowfall t={t} area={[-190, -290, 380, 500]} n={34} seed={71} />
      </g>
      <path d="M 0 -300 L 0 220 M -200 -40 L 200 -40" stroke="#5a3a20" strokeWidth={12} />
      {[-1, 1].map((sd) => <path key={sd} d={`M ${sd * 230} -340 L ${sd * 120} -340 Q ${sd * 140} -40 ${sd * 220} 230 Z`} fill="#6a1e24" stroke={OUT} strokeWidth={7} />)}
    </g>
    {/* ritratto incorniciato */}
    <g transform="translate(250 330)">
      <rect x={-150} y={-190} width={300} height={380} fill="#c9a24a" stroke={OUT} strokeWidth={9} />
      <rect x={-124} y={-164} width={248} height={328} fill="#4a3a2a" />
      <g transform="translate(0 250) scale(0.5)">
        <Character who="nyGent2" expr="neutral" />
      </g>
      <rect x={-124} y={-164} width={248} height={328} fill="#3a2a1a" opacity={0.3} />
    </g>
    <Flag48 x={480} y={120} w={300} h={200} t={t} />
  </g>
);

/** Lampada da banchiere col paralume verde (luce calda verso il basso). Origine = base sul tavolo. */
export const BankerLamp1914: React.FC<{x: number; y: number; id: string; s?: number}> = ({x, y, id, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Glow id={`${id}g`} x={0} y={-60} r={420} color="#ffd890" o={0.55} />
    <ellipse cx={0} cy={0} rx={70} ry={14} fill={BRASS} stroke={OUT} strokeWidth={5} />
    <rect x={-8} y={-160} width={16} height={160} fill={BRASS} stroke={OUT} strokeWidth={4} />
    <path d="M -110 -130 Q -100 -200 0 -200 Q 100 -200 110 -130 Z" fill="#1f6a4a" stroke={OUT} strokeWidth={7} />
    <path d="M -86 -170 Q -40 -192 10 -192" stroke="#ffffff" strokeOpacity={0.35} strokeWidth={7} fill="none" strokeLinecap="round" />
    <ellipse cx={0} cy={-130} rx={110} ry={16} fill="#fff1c0" opacity={0.95} />
    <path d="M -110 -128 L -240 160 L 240 160 L 110 -128 Z" fill="#ffd890" opacity={0.18} style={{mixBlendMode: 'screen'}} />
  </g>
);

/* ---------------------------------------------------------------- CUCINA DELLA NONNA (finale) */
/** Cucina calda della nonna: pareti gialle, credenza coi piatti, stufa col bollitore che fuma, finestra sulla notte innevata. */
export const CozyKitchen: React.FC<{t: number; id: string}> = ({t, id}) => {
  const fl = 0.9 + 0.1 * Math.sin(t * 12) * Math.sin(t * 4.7);
  return (
    <g>
      <rect x={-600} y={-700} width={2400} height={2700} fill="#e8b860" />
      <defs>
        <pattern id={`${id}st`} width={80} height={80} patternUnits="userSpaceOnUse">
          <rect width={80} height={80} fill="#e9bb64" />
          <rect width={40} height={80} fill="#e2b058" />
        </pattern>
      </defs>
      <rect x={-600} y={-700} width={2400} height={1600} fill={`url(#${id}st)`} />
      <Wainscot x={-600} y={900} w={2400} h={700} wood="#7a4a2a" dark="#4a2a14" />
      {/* credenza con i piatti */}
      <g transform="translate(170 520)">
        <rect x={-220} y={-380} width={440} height={420} fill="#7a3a2a" stroke={OUT} strokeWidth={9} />
        {[0, 1, 2].map((row) => (
          <g key={row}>
            <rect x={-200} y={-350 + row * 130} width={400} height={16} fill="#5a2a1a" />
            {[-140, -50, 40, 130].map((px, i) => (
              <g key={i} transform={`translate(${px} ${-390 + row * 130 + 40})`}>
                <circle r={38} fill="#f4f1ea" stroke={OUT} strokeWidth={5} />
                <circle r={24} fill="none" stroke="#3a6aa8" strokeWidth={5} />
              </g>
            ))}
          </g>
        ))}
      </g>
      {/* finestra sulla notte */}
      <g transform="translate(820 380)">
        <rect x={-180} y={-240} width={360} height={420} fill="#efe6d0" stroke={OUT} strokeWidth={10} />
        <clipPath id={`${id}win`}>
          <rect x={-160} y={-220} width={320} height={380} />
        </clipPath>
        <g clipPath={`url(#${id}win)`}>
          <WinterSky t={t} id={`${id}sk`} mood="night" x0={-180} w={360} y0={-240} horizon={120} moon={[70, -130, 40]} />
          <path d="M -180 110 Q 0 70 180 120 L 180 200 L -180 200 Z" fill={WINTER.snow} />
          <Pine x={-80} y={150} h={230} seed={81} tone={1} />
          <Snowfall t={t} area={[-160, -220, 320, 380]} n={30} seed={82} />
        </g>
        <path d="M 0 -240 L 0 180 M -180 -30 L 180 -30" stroke="#efe6d0" strokeWidth={12} />
        {[-1, 1].map((sd) => <path key={sd} d={`M ${sd * 200} -260 L ${sd * 110} -260 Q ${sd * 130} -60 ${sd * 196} 70 Z`} fill="#c94a3a" stroke={OUT} strokeWidth={6} />)}
        <rect x={-200} y={180} width={400} height={28} fill="#efe6d0" stroke={OUT} strokeWidth={6} />
      </g>
      {/* stufa col bollitore */}
      <g transform="translate(-80 1180)">
        <rect x={-170} y={-280} width={340} height={280} rx={12} fill="#2a2830" stroke={OUT} strokeWidth={8} />
        <rect x={-100} y={-200} width={200} height={110} rx={8} fill="#ff8a3a" opacity={0.85 * fl} />
        <path d="M -60 -280 Q -60 -360 0 -360 Q 60 -360 60 -280 Z" fill="#7a7a86" stroke={OUT} strokeWidth={6} />
        <path d="M 60 -320 L 110 -340" stroke="#7a7a86" strokeWidth={14} strokeLinecap="round" />
        {Array.from({length: 5}, (_, i) => {
          const u = ((t * 0.6 + i / 5) % 1);
          return <circle key={i} cx={116 + u * 60 + Math.sin(u * 6) * 10} cy={-350 - u * 220} r={14 + u * 30} fill="#ffffff" opacity={0.5 * (1 - u)} />;
        })}
        <Glow id={`${id}stv`} x={0} y={-150} r={380} color="#ff9a4a" o={0.4 * fl} />
      </g>
    </g>
  );
};

/* ---------------------------------------------------------------- PULCINI */
/** Pulcino morbido (batuffolo con la peluria), salta, sbatte le ali, fa "pio". dir 1 guarda a destra. */
export const Chick3: React.FC<{x: number; y: number; s?: number; t: number; seed?: number; dir?: 1 | -1; peep?: number; hop?: number; look?: number}> = ({x, y, s = 1, t, seed = 1, dir = 1, peep, hop, look = 0}) => {
  const r = rand(seed * 11 + 3);
  const ph = r() * 10;
  const hp = hop ?? Math.max(0, Math.sin(t * (4.5 + r() * 3) + ph)) ** 6 * 30;
  const pp = peep ?? Math.max(0, Math.sin(t * (3 + r() * 2) + ph * 2)) ** 12;
  const flap = Math.sin(t * 24 + ph) * 22 * (hp > 4 ? 1 : 0.15);
  const sq = hp > 2 ? 0.92 : 1 + Math.sin(t * 9 + ph) * 0.025;
  const fuzz = Array.from({length: 18}, (_, i) => {
    const a = (i / 18) * Math.PI * 2;
    return <circle key={i} cx={Math.cos(a) * 50} cy={-58 + Math.sin(a) * 44} r={11} fill="#ffdc4a" />;
  });
  return (
    <g transform={`translate(${x} ${y - hp}) scale(${dir * s} ${s})`}>
      <ellipse cx={0} cy={hp + 4} rx={44} ry={9} fill="#000" opacity={0.2} transform={`translate(0 ${-hp})`} />
      {[-14, 12].map((lx, i) => <path key={i} d={`M ${lx} -14 L ${lx - 4} 0 L ${lx - 14} 4 M ${lx - 4} 0 L ${lx + 6} 4`} stroke="#e8861a" strokeWidth={6} strokeLinecap="round" fill="none" />)}
      <g transform={`scale(${2 - sq} ${sq})`}>
        {fuzz}
        <ellipse cx={0} cy={-58} rx={52} ry={46} fill="#ffd93f" stroke={OUT} strokeWidth={5} />
        <ellipse cx={-6} cy={-48} rx={36} ry={28} fill="#ffe680" opacity={0.7} />
        <path d={`M -26 -62 Q -60 ${-50 + flap} -62 ${-28 + flap} Q -40 -36 -24 -44 Z`} fill="#f8c52a" stroke={OUT} strokeWidth={4} strokeLinejoin="round" />
        <circle cx={24} cy={-100} r={36} fill="#ffe14f" stroke={OUT} strokeWidth={5} />
        {Array.from({length: 3}, (_, i) => <path key={i} d={`M ${16 + i * 8} -134 q ${4 - i * 2} -14 ${10} -4`} stroke="#f8c52a" strokeWidth={5} fill="none" strokeLinecap="round" />)}
        <circle cx={32 + look * 4} cy={-106} r={6.5} fill={OUT} />
        <circle cx={34 + look * 4} cy={-109} r={2.2} fill="#ffffff" />
        <path d={`M 52 ${-102 - pp * 5} L ${74 + pp * 5} -95 L 52 ${-88 + pp * 7} Z`} fill="#f39a1a" stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
        <circle cx={18} cy={-88} r={7} fill="#ff9aa8" opacity={0.65} />
      </g>
    </g>
  );
};

/** Cassa di legno a listelli con la scritta a stampino e la paglia (base in y). */
export const ChickCrate: React.FC<{x: number; y: number; w?: number; h?: number; label?: string; label2?: string}> = ({x, y, w = 780, h = 340, label = 'LIVE BABY CHICKS', label2 = 'HANDLE WITH CARE · THIS SIDE UP'}) => (
  <g transform={`translate(${x} ${y})`}>
    {/* paglia che spunta */}
    {Array.from({length: 26}, (_, i) => (
      <path key={i} d={`M ${-w / 2 + 20 + i * (w / 26)} ${-h + 6} l ${((i * 37) % 30) - 15} ${-26 - ((i * 13) % 20)}`} stroke="#e8c45a" strokeWidth={5} strokeLinecap="round" />
    ))}
    <rect x={-w / 2} y={-h} width={w} height={h} fill="#c99a5a" stroke={OUT} strokeWidth={9} />
    {Array.from({length: 3}, (_, i) => <rect key={i} x={-w / 2} y={-h + 12 + i * (h / 3)} width={w} height={h / 3 - 24} fill={i % 2 ? '#b8884a' : '#c99a5a'} stroke={OUT} strokeWidth={5} />)}
    {[-1, 1].map((sd) => <rect key={sd} x={sd * (w / 2 - 24) - 20} y={-h} width={40} height={h} fill="#a87838" stroke={OUT} strokeWidth={6} />)}
    <text x={0} y={-h / 2 + 4} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={50} fill="#3a2010" opacity={0.85}>{label}</text>
    <text x={0} y={-h / 2 + 54} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={26} fill={RED} opacity={0.85}>{label2}</text>
    {/* buchi per l'aria */}
    {[-1, 1].map((sd) => [0, 1].map((k) => <circle key={`${sd}${k}`} cx={sd * (w / 2 - 110) + k * sd * 40} cy={-h + 40} r={10} fill="#3a2010" />))}
  </g>
);
