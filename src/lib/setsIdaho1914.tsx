import React from 'react';
import {OUT} from './Character';
import {FONT_HAND, FONT_PRINT, FONT_STAMP, FONT_TITLE, FONT_TYPE} from './fonts';
import {clamp, ramp, rand} from './kit';

/* =====================================================================
 * IDAHO, 1914 (Short "Mailed May"): scenografie e oggetti.
 *  ufficio postale (carta da parati, boiserie, casellario, insegne, bancone, bilancia dei pacchi col quadrante),
 *  timbro a mano, francobolli dentellati, cartellino di spedizione, monete, cucina della fattoria (assi, finestra,
 *  mensola, tavolo), regolamento del Parcel Post, cartolina "Greetings from Idaho", colline e montagne dell'Idaho,
 *  strada, pali del telegrafo, cartello delle miglia, case (quella di May e quella della nonna con il portico e la porta
 *  che si apre), treno a vapore (locomotiva con bielle, vagone postale), interno del vagone postale, modulo di spedizione,
 *  pulcini e cassa, sacco della posta, avviso ufficiale. Tutto in coordinate del mondo (piedi/base in y).
 * ===================================================================== */

export const INK = '#2a1d16';
export const PAPER_C = '#f3e8cf';
export const RED = '#c0392b';

/* ---------------------------------------------------------------- UFFICIO POSTALE */
/** Parete dell'ufficio postale: carta da parati a righe con gigli, boiserie, cornice, casellario, insegne, orologio. */
export const PostOfficeWall: React.FC<{t: number; x0?: number; w?: number; floor?: number; y0?: number; caseX?: number; signs?: boolean}> = ({
  t, x0 = -500, w = 2100, floor = 1500, y0 = -600, caseX = 640, signs = true,
}) => {
  const r = rand(19);
  const wain = floor - 380;
  return (
    <g>
      <defs>
        <pattern id="poPaper" width="90" height="120" patternUnits="userSpaceOnUse">
          <rect width="90" height="120" fill="#e9dcb8" />
          <rect width="30" height="120" fill="#e2d3ab" />
          <path d="M 60 40 q -8 -14 0 -22 q 8 8 0 22 M 60 40 q -14 -2 -16 -12 M 60 40 q 14 -2 16 -12" stroke="#b8a070" strokeWidth={3} fill="none" />
          <circle cx={15} cy={100} r={3} fill="#c8b488" />
        </pattern>
        <linearGradient id="poWain" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#7a4a2a" />
          <stop offset="1" stopColor="#4e2c18" />
        </linearGradient>
      </defs>
      <rect x={x0} y={y0} width={w} height={wain - y0} fill="url(#poPaper)" />
      <rect x={x0} y={wain} width={w} height={floor - wain} fill="url(#poWain)" />
      {Array.from({length: Math.ceil(w / 220)}, (_, i) => (
        <rect key={i} x={x0 + 30 + i * 220} y={wain + 50} width={170} height={floor - wain - 100} rx={8} fill="none" stroke="#3a2010" strokeWidth={8} opacity={0.6} />
      ))}
      <rect x={x0} y={wain - 22} width={w} height={30} fill="#8a5a34" stroke={OUT} strokeWidth={6} />
      <rect x={x0} y={y0 + 40} width={w} height={26} fill="#8a5a34" stroke={OUT} strokeWidth={6} />
      {/* casellario delle lettere */}
      <g transform={`translate(${caseX} ${wain - 700})`}>
        <rect x={-20} y={-20} width={540} height={460} fill="#5a3418" stroke={OUT} strokeWidth={10} rx={6} />
        {Array.from({length: 6}, (_, row) =>
          Array.from({length: 7}, (_, col) => {
            const full = r();
            return (
              <g key={`${row}${col}`} transform={`translate(${col * 72} ${row * 70})`}>
                <rect x={0} y={0} width={64} height={62} fill="#2e1a0e" stroke="#7a4a26" strokeWidth={4} />
                {full > 0.3 && <rect x={8} y={20 - full * 8} width={48} height={40} fill={full > 0.75 ? '#e8d6a8' : '#f4ead2'} stroke={OUT} strokeWidth={3} transform={`rotate(${(r() - 0.5) * 10} 32 40)`} />}
                {full > 0.85 && <rect x={14} y={14} width={40} height={44} fill="#d9c49a" stroke={OUT} strokeWidth={3} />}
              </g>
            );
          }),
        )}
        <rect x={-30} y={438} width={560} height={24} fill="#8a5a34" stroke={OUT} strokeWidth={6} />
      </g>
      {signs && (
        <g>
          {/* insegna dorata */}
          <g transform={`translate(${caseX + 250} ${wain - 830})`}>
            <rect x={-300} y={-60} width={600} height={110} rx={10} fill="#1f3a2c" stroke={OUT} strokeWidth={9} />
            <rect x={-286} y={-48} width={572} height={86} rx={6} fill="none" stroke="#c9a24a" strokeWidth={4} />
            <text x={0} y={18} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={60} fill="#e8c35a" letterSpacing={6}>U.S. POST OFFICE</text>
          </g>
          {/* manifesto del Parcel Post */}
          <g transform={`translate(${caseX - 330} ${wain - 640}) rotate(-2)`}>
            <rect x={0} y={0} width={250} height={330} fill="#efe1bd" stroke={OUT} strokeWidth={8} />
            <text x={125} y={58} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={42} fill={RED}>PARCEL</text>
            <text x={125} y={104} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={42} fill={RED}>POST</text>
            <g transform="translate(125 200)">
              <rect x={-62} y={-44} width={124} height={88} fill="#c99a5a" stroke={OUT} strokeWidth={6} />
              <path d="M -62 0 L 62 0 M 0 -44 L 0 44" stroke="#8a5a2a" strokeWidth={8} />
              <rect x={-14} y={-56} width={28} height={16} fill={RED} stroke={OUT} strokeWidth={4} />
            </g>
            <text x={125} y={300} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={22} fill={INK}>SEND IT BY MAIL!</text>
          </g>
          {/* orologio */}
          <g transform={`translate(${caseX + 660} ${wain - 620})`}>
            <circle r={78} fill="#f4ead2" stroke="#5a3418" strokeWidth={16} />
            <circle r={78} fill="none" stroke={OUT} strokeWidth={5} />
            {Array.from({length: 12}, (_, i) => <line key={i} x1={0} y1={-62} x2={0} y2={-52} stroke={INK} strokeWidth={5} transform={`rotate(${i * 30})`} />)}
            <line x1={0} y1={0} x2={0} y2={-40} stroke={INK} strokeWidth={7} strokeLinecap="round" transform={`rotate(${300 + t * 0.5})`} />
            <line x1={0} y1={0} x2={0} y2={-56} stroke={INK} strokeWidth={5} strokeLinecap="round" transform={`rotate(${t * 6})`} />
            <circle r={6} fill={INK} />
          </g>
        </g>
      )}
    </g>
  );
};

/** Bancone di legno (davanti): piano con il bordo lucido, pannelli, ringhiera d'ottone, campanello. top = y del piano. */
export const Counter: React.FC<{x0: number; w: number; top: number; h?: number; bell?: number; grille?: boolean}> = ({x0, w, top, h = 700, bell, grille = false}) => (
  <g>
    <rect x={x0} y={top + 34} width={w} height={h} fill="#6e3f22" stroke={OUT} strokeWidth={10} />
    {Array.from({length: Math.ceil(w / 260)}, (_, i) => (
      <g key={i}>
        <rect x={x0 + 40 + i * 260} y={top + 90} width={200} height={h - 140} rx={10} fill="#7c4a2a" stroke="#3a2010" strokeWidth={8} />
        <rect x={x0 + 62 + i * 260} y={top + 112} width={156} height={h - 184} rx={6} fill="none" stroke="#9a6236" strokeWidth={4} opacity={0.7} />
      </g>
    ))}
    <rect x={x0 - 20} y={top} width={w + 40} height={44} rx={8} fill="#9a6236" stroke={OUT} strokeWidth={10} />
    <rect x={x0} y={top + 8} width={w} height={8} fill="#c8925a" opacity={0.7} />
    {grille && (
      <g>
        {Array.from({length: Math.floor(w / 46)}, (_, i) => <line key={i} x1={x0 + 20 + i * 46} y1={top - 260} x2={x0 + 20 + i * 46} y2={top} stroke="#b8902a" strokeWidth={8} />)}
        <rect x={x0} y={top - 280} width={w} height={26} fill="#c9a24a" stroke={OUT} strokeWidth={6} />
      </g>
    )}
    {bell !== undefined && (
      <g transform={`translate(${bell} ${top})`}>
        <ellipse cx={0} cy={0} rx={40} ry={10} fill="#5a3a20" stroke={OUT} strokeWidth={5} />
        <path d="M -30 -2 Q -30 -44 0 -46 Q 30 -44 30 -2 Z" fill="#d4a940" stroke={OUT} strokeWidth={6} />
        <rect x={-4} y={-60} width={8} height={16} fill="#8a6a2a" stroke={OUT} strokeWidth={3} />
        <path d="M -16 -32 Q -10 -40 0 -40" stroke="#fff3c0" strokeWidth={4} fill="none" strokeLinecap="round" />
      </g>
    )}
  </g>
);

/** Bilancia dei pacchi: piatto (su cui sale May), colonna, quadrante con l'ago in libbre (0–60). y = piano d'appoggio. */
export const ParcelScale: React.FC<{x: number; y: number; s?: number; lbs: number; plate?: number; label?: boolean; dialSide?: 1 | -1; dialDx?: number}> = ({x, y, s = 1, lbs, plate = 0, label = true, dialSide = 1, dialDx = 170}) => {
  const a = -120 + (clamp(lbs, 0, 60) / 60) * 240;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* base */}
      <rect x={-200} y={-60} width={400} height={60} rx={10} fill="#3c4a46" stroke={OUT} strokeWidth={9} />
      <rect x={-180} y={-50} width={360} height={10} fill="#5f726c" opacity={0.7} />
      {/* piatto */}
      <g transform={`translate(0 ${plate})`}>
        <rect x={-220} y={-92} width={440} height={34} rx={8} fill="#b8b4a4" stroke={OUT} strokeWidth={8} />
        <rect x={-200} y={-86} width={400} height={8} fill="#e2ded0" opacity={0.8} />
      </g>
      {/* colonna e quadrante (dietro, a destra) */}
      {dialDx > 200 && <rect x={Math.min(0, dialSide * dialDx)} y={-100} width={Math.abs(dialSide * dialDx)} height={30} fill="#3c4a46" stroke={OUT} strokeWidth={7} />}
      <rect x={dialSide * dialDx - 20} y={-470} width={40} height={400} fill="#3c4a46" stroke={OUT} strokeWidth={8} />
      <g transform={`translate(${dialSide * dialDx} -560)`}>
        <circle r={130} fill="#3c4a46" stroke={OUT} strokeWidth={10} />
        <circle r={108} fill="#f4ead2" stroke={OUT} strokeWidth={5} />
        {Array.from({length: 13}, (_, i) => {
          const aa = -120 + i * 20;
          return (
            <g key={i} transform={`rotate(${aa})`}>
              <line x1={0} y1={-100} x2={0} y2={i % 2 ? -88 : -80} stroke={INK} strokeWidth={i % 2 ? 3 : 5} />
              {i % 2 === 0 && (
                <text x={0} y={-62} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={20} fill={i === 10 ? RED : INK} transform={`rotate(${-aa} 0 -68)`}>
                  {i * 5}
                </text>
              )}
            </g>
          );
        })}
        <path d="M -30 -98 A 104 104 0 0 1 30 -98" stroke={RED} strokeWidth={0} fill="none" />
        <path d={`M ${Math.sin(((80) * Math.PI) / 180) * 94} ${-Math.cos(((80) * Math.PI) / 180) * 94} A 94 94 0 0 1 ${Math.sin((120 * Math.PI) / 180) * 94} ${-Math.cos((120 * Math.PI) / 180) * 94}`} stroke={RED} strokeWidth={10} fill="none" opacity={0.75} />
        {label && <text x={0} y={46} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={20} fill={INK}>LBS.</text>}
        <g transform={`rotate(${a})`}>
          <path d="M -6 10 L 0 -96 L 6 10 Z" fill={RED} stroke={OUT} strokeWidth={3} />
        </g>
        <circle r={12} fill="#c9a24a" stroke={OUT} strokeWidth={4} />
      </g>
    </g>
  );
};

/** Timbro a mano (oggetto da tenere: origine = mano in cima al pomello, il corpo scende lungo +y). */
export const HandStamp: React.FC<{s?: number; ink?: string}> = ({s = 1, ink = RED}) => (
  <g transform={`scale(${s})`}>
    <circle cx={0} cy={6} r={30} fill="#a8683a" stroke={OUT} strokeWidth={6} />
    <circle cx={-9} cy={-4} r={8} fill="#d29a6a" opacity={0.7} />
    <path d="M -16 30 L -22 100 L 22 100 L 16 30 Z" fill="#8a5530" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
    <rect x={-70} y={100} width={140} height={34} rx={6} fill="#2a2420" stroke={OUT} strokeWidth={6} />
    <rect x={-76} y={128} width={152} height={12} rx={3} fill={ink} stroke={OUT} strokeWidth={4} />
  </g>
);

/** Francobollo dentellato (il 1914: profilo verde di Washington o Franklin, qui stilizzato). */
export const PostageStamp: React.FC<{w?: number; h?: number; value?: string; color?: string; rot?: number; x?: number; y?: number; s?: number}> = ({w = 70, h = 84, value = '2¢', color = '#b8433a', rot = 0, x = 0, y = 0, s = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#fbf4e2" stroke="#fbf4e2" strokeWidth={10} strokeDasharray="5 5" />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#fbf4e2" stroke={OUT} strokeWidth={3} />
    <rect x={-w / 2 + 7} y={-h / 2 + 7} width={w - 14} height={h - 14} fill={color} />
    <ellipse cx={0} cy={-4} rx={w * 0.26} ry={h * 0.26} fill="#fbf4e2" opacity={0.85} />
    <path d={`M ${-w * 0.12} ${h * 0.08} q ${w * 0.04} ${-h * 0.3} ${w * 0.18} ${-h * 0.22} q ${-w * 0.02} ${h * 0.12} ${w * 0.04} ${h * 0.2} Z`} fill={color} opacity={0.75} />
    <text x={0} y={h / 2 - 12} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={h * 0.2} fill="#fbf4e2">{value}</text>
  </g>
);

/** Cartellino di spedizione con lo spago (origine = occhiello). */
export const ShipTag: React.FC<{lines: string[]; w?: number; h?: number; rot?: number; s?: number; color?: string; string?: number}> = ({lines, w = 200, h = 120, rot = 0, s = 1, color = '#e8c98a', string = 50}) => (
  <g transform={`rotate(${rot}) scale(${s})`}>
    <path d={`M 0 ${-string} Q 10 ${-string / 2} 0 0`} stroke="#d9cfb4" strokeWidth={5} fill="none" />
    <g transform={`translate(0 0)`}>
      <path d={`M ${-w / 2} 28 L ${-w / 2 + 28} 0 L ${w / 2 - 28} 0 L ${w / 2} 28 L ${w / 2} ${h} L ${-w / 2} ${h} Z`} fill={color} stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
      <circle cx={0} cy={18} r={10} fill="#fffaf0" stroke={OUT} strokeWidth={4} />
      {lines.map((l, i) => (
        <text key={i} x={0} y={52 + i * (h - 48) / Math.max(1, lines.length)} textAnchor="middle" fontFamily={i === 0 ? FONT_PRINT : FONT_HAND} fontSize={i === 0 ? 22 : 24} fill={INK}>
          {l}
        </text>
      ))}
    </g>
  </g>
);

/** Moneta (penny di rame o dime d'argento). */
export const Coin: React.FC<{x: number; y: number; r?: number; silver?: boolean; label?: string; tilt?: number}> = ({x, y, r = 24, silver = false, label, tilt = 1}) => (
  <g transform={`translate(${x} ${y}) scale(1 ${tilt})`}>
    <circle r={r} fill={silver ? '#cfd2d4' : '#c87a3a'} stroke={OUT} strokeWidth={4} />
    <circle r={r * 0.78} fill="none" stroke={silver ? '#a8acae' : '#9a5a2a'} strokeWidth={3} />
    {label && <text y={r * 0.3} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={r * 0.8} fill={silver ? '#5a5e60' : '#6a3a1a'}>{label}</text>}
    <path d={`M ${-r * 0.5} ${-r * 0.5} q ${r * 0.3} ${-r * 0.2} ${r * 0.6} 0`} stroke="#ffffff" strokeOpacity={0.5} strokeWidth={4} fill="none" />
  </g>
);

/* ---------------------------------------------------------------- FATTORIA (cucina) */
/** Parete di assi della cucina con finestra (sera o giorno), mensola con barattoli, calendario "FEB 1914". */
export const KitchenWall: React.FC<{t: number; x0?: number; w?: number; floor?: number; night?: boolean; winX?: number; cal?: boolean}> = ({t, x0 = -500, w = 2100, floor = 1500, night = true, winX = 760, cal = true}) => {
  const r = rand(5);
  return (
    <g>
      <rect x={x0} y={-600} width={w} height={floor + 600} fill="#8a6440" />
      {Array.from({length: Math.ceil(w / 110)}, (_, i) => {
        const c = ['#93694a', '#86603f', '#7d5838'][i % 3];
        return <rect key={i} x={x0 + i * 110} y={-600} width={110} height={floor + 600} fill={c} stroke="#5a3a20" strokeWidth={5} />;
      })}
      {Array.from({length: 26}, (_, i) => <circle key={i} cx={x0 + 55 + Math.floor(r() * (w / 110)) * 110} cy={-500 + r() * (floor + 400)} r={5} fill="#4a2e18" />)}
      {/* finestra */}
      <g transform={`translate(${winX} 520)`}>
        <rect x={-190} y={-230} width={380} height={420} fill={night ? '#22284a' : '#a8d4e8'} stroke={OUT} strokeWidth={10} />
        {night ? (
          <g>
            {Array.from({length: 14}, (_, i) => <circle key={i} cx={-170 + r() * 340} cy={-210 + r() * 250} r={2 + r() * 2} fill="#fff6dc" opacity={0.5 + 0.5 * Math.abs(Math.sin(t * 1.3 + i))} />)}
            <path d="M -190 120 Q -80 40 20 100 Q 110 50 190 90 L 190 190 L -190 190 Z" fill="#1a1d36" />
            <circle cx={110} cy={-130} r={36} fill="#f4ecd0" />
          </g>
        ) : (
          <g>
            <path d="M -190 90 Q -60 20 40 70 Q 120 30 190 60 L 190 190 L -190 190 Z" fill="#7aa060" />
            <path d="M -190 140 Q -20 100 190 130 L 190 190 L -190 190 Z" fill="#c9b060" />
          </g>
        )}
        <path d="M 0 -230 L 0 190 M -190 -20 L 190 -20" stroke="#efe6d0" strokeWidth={16} />
        <rect x={-190} y={-230} width={380} height={420} fill="none" stroke={OUT} strokeWidth={10} />
        <rect x={-214} y={186} width={428} height={30} fill="#efe6d0" stroke={OUT} strokeWidth={8} />
        {/* tendine a quadretti */}
        {[-1, 1].map((sd) => (
          <path key={sd} d={`M ${sd * 200} -246 L ${sd * 90} -246 Q ${sd * 110} -60 ${sd * 196} 40 Z`} fill="#c94a3a" stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
        ))}
        <rect x={-214} y={-262} width={428} height={22} rx={6} fill="#5a3a20" stroke={OUT} strokeWidth={6} />
      </g>
      {/* mensola con barattoli */}
      <g transform={`translate(${winX - 560} 300)`}>
        <rect x={-150} y={0} width={300} height={22} fill="#6a4426" stroke={OUT} strokeWidth={7} />
        {[-100, -30, 40, 104].map((x, i) => (
          <g key={i} transform={`translate(${x} 0)`}>
            <rect x={-26} y={-[80, 100, 70, 90][i]} width={52} height={[80, 100, 70, 90][i]} rx={10} fill={['#d9a35a', '#c94a3a', '#e9dcb8', '#7aa060'][i]} stroke={OUT} strokeWidth={6} opacity={0.95} />
            <rect x={-30} y={-[80, 100, 70, 90][i] - 14} width={60} height={16} rx={4} fill="#efe6d0" stroke={OUT} strokeWidth={5} />
          </g>
        ))}
      </g>
      {cal && (
        <g transform={`translate(${winX - 560} 520)`}>
          <rect x={-100} y={-20} width={200} height={250} fill="#f4ead2" stroke={OUT} strokeWidth={7} />
          <rect x={-100} y={-20} width={200} height={70} fill={RED} stroke={OUT} strokeWidth={7} />
          <text x={0} y={34} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={40} fill="#fffaf0">FEB.</text>
          <text x={0} y={120} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={66} fill={INK}>1914</text>
          {Array.from({length: 4}, (_, i) => <line key={i} x1={-80} x2={80} y1={150 + i * 18} y2={150 + i * 18} stroke="#c9b893" strokeWidth={4} />)}
          <circle cx={0} cy={-34} r={8} fill={INK} />
        </g>
      )}
      <rect x={x0} y={floor - 30} width={w} height={40} fill="#5a3a20" stroke={OUT} strokeWidth={6} />
    </g>
  );
};

/** Tavolo di legno visto di fronte (top = y del piano). */
export const Table: React.FC<{x: number; top: number; w?: number; h?: number; cloth?: boolean}> = ({x, top, w = 760, h = 420, cloth = true}) => (
  <g>
    {[-1, 1].map((sd) => <rect key={sd} x={x + sd * (w / 2 - 60) - 18} y={top + 30} width={36} height={h} fill="#5a3418" stroke={OUT} strokeWidth={7} />)}
    <rect x={x - w / 2} y={top} width={w} height={44} rx={6} fill="#7c4a26" stroke={OUT} strokeWidth={9} />
    {cloth && (
      <g>
        <path d={`M ${x - w / 2 + 40} ${top - 4} L ${x + w / 2 - 40} ${top - 4} L ${x + w / 2 - 20} ${top + 120} L ${x - w / 2 + 20} ${top + 120} Z`} fill="#e9dcc0" stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
        {Array.from({length: 9}, (_, i) => <path key={i} d={`M ${x - w / 2 + 70 + i * ((w - 140) / 8)} ${top + 4} L ${x - w / 2 + 50 + i * ((w - 100) / 8)} ${top + 116}`} stroke={RED} strokeWidth={6} opacity={0.5} />)}
      </g>
    )}
  </g>
);

/* ---------------------------------------------------------------- CARTA: regolamento, modulo, cartolina, avviso */
/** Libro aperto del regolamento (pagine con titoli e righe). flip 0..1 = la pagina destra gira verso sinistra. */
export const RuleBook: React.FC<{w?: number; h?: number; flip?: number; title?: string; left?: React.ReactNode; right?: React.ReactNode; seed?: number}> = ({w = 620, h = 420, flip = 0, title = 'PARCEL POST', left, right, seed = 1}) => {
  const r = rand(seed);
  const lines = (x: number, n: number, y0: number) =>
    Array.from({length: n}, (_, i) => <rect key={i} x={x} y={y0 + i * 26} width={(w / 2 - 90) * (0.6 + r() * 0.4)} height={7} rx={3} fill={INK} opacity={0.5} />);
  const fx = Math.cos(flip * Math.PI);
  return (
    <g>
      <path d={`M ${-w / 2 - 16} ${-h / 2 + 10} L ${w / 2 + 16} ${-h / 2 + 10} L ${w / 2 + 16} ${h / 2 + 18} L ${-w / 2 - 16} ${h / 2 + 18} Z`} fill="#6a2a22" stroke={OUT} strokeWidth={8} />
      <path d={`M ${-w / 2} ${-h / 2} Q ${-w / 4} ${-h / 2 - 16} 0 ${-h / 2 + 6} L 0 ${h / 2} Q ${-w / 4} ${h / 2 - 12} ${-w / 2} ${h / 2} Z`} fill="#f4ead2" stroke={OUT} strokeWidth={6} />
      <path d={`M ${w / 2} ${-h / 2} Q ${w / 4} ${-h / 2 - 16} 0 ${-h / 2 + 6} L 0 ${h / 2} Q ${w / 4} ${h / 2 - 12} ${w / 2} ${h / 2} Z`} fill="#f4ead2" stroke={OUT} strokeWidth={6} />
      <g>
        {left ?? (
          <g>
            <text x={-w / 4} y={-h / 2 + 56} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={30} fill={INK}>{title}</text>
            {lines(-w / 2 + 40, 9, -h / 2 + 90)}
          </g>
        )}
        {right ?? <g>{lines(30, 11, -h / 2 + 50)}</g>}
      </g>
      {flip > 0 && flip < 1 && (
        <g transform={`scale(${fx} 1)`}>
          <path d={`M 0 ${-h / 2 + 6} Q ${w / 4} ${-h / 2 - 26} ${w / 2} ${-h / 2 - 6} L ${w / 2} ${h / 2 - 6} Q ${w / 4} ${h / 2 - 22} 0 ${h / 2} Z`} fill={fx > 0 ? '#efe2c4' : '#e6d6b0'} stroke={OUT} strokeWidth={6} />
        </g>
      )}
      <path d={`M 0 ${-h / 2 + 6} L 0 ${h / 2}`} stroke="#b8a070" strokeWidth={6} />
    </g>
  );
};

/** Modulo di spedizione del Parcel Post: campi riempiti a mano (reveal 0..1 per ogni riga). */
export const ParcelForm: React.FC<{w?: number; h?: number; rows: {label: string; value: string; p: number}[]; t?: number}> = ({w = 760, h = 620, rows}) => (
  <g>
    <rect x={-w / 2 + 12} y={-h / 2 + 14} width={w} height={h} fill="#000" opacity={0.25} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={PAPER_C} stroke={OUT} strokeWidth={8} />
    <text x={0} y={-h / 2 + 62} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={40} fill={INK} letterSpacing={3}>PARCEL POST</text>
    <text x={0} y={-h / 2 + 96} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={20} fill={INK} opacity={0.8}>POST OFFICE DEPARTMENT · FOURTH CLASS MAIL</text>
    <line x1={-w / 2 + 30} x2={w / 2 - 30} y1={-h / 2 + 116} y2={-h / 2 + 116} stroke={INK} strokeWidth={4} />
    {rows.map((r, i) => {
      const y = -h / 2 + 190 + i * ((h - 230) / rows.length);
      const n = Math.round(r.value.length * clamp(r.p));
      return (
        <g key={i}>
          <text x={-w / 2 + 40} y={y} fontFamily={FONT_TYPE} fontSize={26} fill={INK}>{r.label}</text>
          <line x1={-w / 2 + 240} x2={w / 2 - 40} y1={y + 8} y2={y + 8} stroke={INK} strokeWidth={3} opacity={0.6} />
          <text x={-w / 2 + 254} y={y - 2} fontFamily={FONT_HAND} fontSize={44} fill="#1f3a8a">{r.value.slice(0, n)}</text>
        </g>
      );
    })}
  </g>
);

/** Cartolina "Greetings from IDAHO": lettere giganti con il paesaggio, francobollo e timbro postale (post 0..1). */
export const Postcard: React.FC<{w?: number; h?: number; t: number; post?: number; year?: string}> = ({w = 900, h = 600, t, post = 0, year = '1914'}) => {
  const k = ramp(post, 0, 1, 'power3.in');
  return (
    <g>
      <rect x={-w / 2 + 14} y={-h / 2 + 18} width={w} height={h} fill="#000" opacity={0.3} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#f4e6c4" stroke={OUT} strokeWidth={8} />
      <clipPath id="pcClip">
        <rect x={-w / 2 + 26} y={-h / 2 + 26} width={w - 52} height={h - 52} />
      </clipPath>
      <g clipPath="url(#pcClip)">
        <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#9fd0e4" />
        <path d={`M ${-w / 2} ${20} L ${-w / 4} ${-130} L ${-60} ${-20} L ${80} ${-170} L ${w / 4 + 60} ${-30} L ${w / 2} ${-110} L ${w / 2} ${h / 2} L ${-w / 2} ${h / 2} Z`} fill="#7c8ca8" />
        <path d={`M ${-w / 4 - 30} ${-110} L ${-w / 4} ${-130} L ${-w / 4 + 34} ${-104} Z M 60 -150 L 80 -170 L 104 -146 Z`} fill="#f4f4f8" />
        <path d={`M ${-w / 2} ${70} Q ${-100} ${10} ${60} ${60} Q ${200} ${20} ${w / 2} ${50} L ${w / 2} ${h / 2} L ${-w / 2} ${h / 2} Z`} fill="#7aa060" />
        <path d={`M ${-w / 2} ${150} Q ${0} ${100} ${w / 2} ${140} L ${w / 2} ${h / 2} L ${-w / 2} ${h / 2} Z`} fill="#d9b85a" />
        {Array.from({length: 18}, (_, i) => <path key={i} d={`M ${-w / 2 + i * 54} ${h / 2} L ${-w / 2 + 30 + i * 54} ${150 + (i % 3) * 6}`} stroke="#b8963a" strokeWidth={5} opacity={0.6} />)}
        {/* un trenino che corre lontano (la cartolina è "viva") */}
        <g transform={`translate(${-w / 2 + ((t * 70) % (w + 200)) - 100} 92) scale(0.16)`}>
          <Locomotive x={0} y={0} t={t} speed={1} />
        </g>
      </g>
      <text x={-w / 2 + 60} y={-h / 2 + 100} fontFamily={FONT_HAND} fontSize={64} fill="#fffaf0" stroke={OUT} strokeWidth={8} paintOrder="stroke">Greetings from</text>
      <text x={0} y={70} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={190} fill="#e8b33a" stroke={OUT} strokeWidth={14} paintOrder="stroke" letterSpacing={6}>IDAHO</text>
      <text x={0} y={70} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={190} fill="none" stroke="#fff3c0" strokeWidth={3} letterSpacing={6} opacity={0.5}>IDAHO</text>
      {/* francobollo e timbro postale */}
      <PostageStamp x={w / 2 - 80} y={-h / 2 + 90} w={92} h={110} value="1¢" color="#3f7a4a" rot={3} />
      {post > 0 && (
        <g transform={`translate(${w / 2 - 230} ${-h / 2 + 150}) scale(${1.45 * (1 + (1 - k) * 1.2)}) rotate(-10)`} opacity={0.3 + 0.7 * k}>
          <circle r={84} fill="none" stroke="#1d2a5a" strokeWidth={7} />
          <circle r={62} fill="none" stroke="#1d2a5a" strokeWidth={4} />
          <text y={-28} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={20} fill="#1d2a5a">GRANGEVILLE</text>
          <text y={6} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={26} fill="#1d2a5a">FEB 19</text>
          <text y={40} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={34} fill="#1d2a5a">{year}</text>
          {[0, 1, 2, 3].map((i) => <path key={i} d={`M 96 ${-30 + i * 20} q 30 -12 60 0 t 60 0 t 60 0`} stroke="#1d2a5a" strokeWidth={6} fill="none" />)}
        </g>
      )}
    </g>
  );
};

/** Avviso ufficiale delle Poste con i timbri che arrivano uno alla volta (p = 0..1 per ogni parola). */
export const Notice: React.FC<{w?: number; h?: number; words: {text: string; p: number; size?: number; rot?: number}[]}> = ({w = 800, h = 1000, words}) => (
  <g>
    <rect x={-w / 2 + 14} y={-h / 2 + 18} width={w} height={h} fill="#000" opacity={0.3} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={PAPER_C} stroke={OUT} strokeWidth={8} />
    <text x={0} y={-h / 2 + 80} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={44} fill={INK} letterSpacing={3}>POST OFFICE DEPARTMENT</text>
    <text x={0} y={-h / 2 + 130} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={28} fill={INK}>OFFICIAL NOTICE TO POSTMASTERS</text>
    <line x1={-w / 2 + 40} x2={w / 2 - 40} y1={-h / 2 + 156} y2={-h / 2 + 156} stroke={INK} strokeWidth={5} />
    {Array.from({length: 5}, (_, i) => <rect key={i} x={-w / 2 + 60} y={-h / 2 + 190 + i * 30} width={(w - 120) * (i === 4 ? 0.5 : 1)} height={8} rx={4} fill={INK} opacity={0.45} />)}
    {words.map((wd, i) => {
      if (wd.p <= 0) return null;
      const k = ramp(wd.p, 0, 1, 'power3.in');
      const size = wd.size ?? 120;
      return (
        <g key={i} transform={`translate(0 ${-h / 2 + 470 + i * 170}) rotate(${wd.rot ?? (i % 2 ? 3 : -4)}) scale(${1 + (1 - k) * 1.4})`} opacity={0.3 + 0.7 * k}>
          <rect x={(-wd.text.length * size * 0.66) / 2 - 30} y={-size * 0.86} width={wd.text.length * size * 0.66 + 60} height={size * 1.16} rx={12} fill="none" stroke={RED} strokeWidth={10} />
          <text x={0} y={0} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={size} fill={RED} letterSpacing={6}>{wd.text}</text>
        </g>
      );
    })}
  </g>
);

/* ---------------------------------------------------------------- PAESAGGIO DELL'IDAHO */
export const IdahoSky: React.FC<{t: number; x0?: number; w?: number; horizon?: number; warm?: number}> = ({t, x0 = -1000, w = 3200, horizon = 900, warm = 0}) => {
  const r = rand(14);
  return (
    <g>
      <defs>
        <linearGradient id="idSky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={warm ? '#f2b27a' : '#7fb6dc'} />
          <stop offset="0.7" stopColor={warm ? '#f8dca0' : '#cfe6ef'} />
          <stop offset="1" stopColor={warm ? '#fbe9c0' : '#eef4e8'} />
        </linearGradient>
      </defs>
      <rect x={x0} y={-900} width={w} height={horizon + 1100} fill="url(#idSky)" />
      {Array.from({length: 7}, (_, i) => {
        const cx = x0 + ((r() * w + t * (8 + i * 2)) % w);
        const cy = -200 + r() * 600;
        const s = 0.6 + r() * 0.9;
        return (
          <g key={i} transform={`translate(${cx} ${cy}) scale(${s})`} opacity={0.9}>
            <ellipse cx={0} cy={0} rx={130} ry={44} fill="#ffffff" />
            <ellipse cx={-60} cy={-24} rx={70} ry={46} fill="#ffffff" />
            <ellipse cx={40} cy={-34} rx={80} ry={54} fill="#ffffff" />
            <ellipse cx={0} cy={18} rx={130} ry={20} fill="#e2ecf0" />
          </g>
        );
      })}
    </g>
  );
};

/** Montagne lontane (le Seven Devils / Sawtooth stilizzate) con la neve. */
export const IdahoPeaks: React.FC<{x0?: number; w?: number; y: number; s?: number; seed?: number; color?: string}> = ({x0 = -1000, w = 3200, y, s = 1, seed = 3, color = '#8494b4'}) => {
  const r = rand(seed);
  let d = `M ${x0} ${y}`;
  const peaks: [number, number][] = [];
  for (let x = x0; x <= x0 + w; x += 140 * s) {
    const h = (120 + r() * 260) * s;
    peaks.push([x + 70 * s, y - h]);
    d += ` L ${x + 70 * s} ${y - h} L ${x + 140 * s} ${y - h * (0.3 + r() * 0.3)}`;
  }
  d += ` L ${x0 + w} ${y + 300} L ${x0} ${y + 300} Z`;
  return (
    <g>
      <path d={d} fill={color} />
      {peaks.map(([px, py], i) => <path key={i} d={`M ${px - 36 * s} ${py + 46 * s} L ${px} ${py} L ${px + 36 * s} ${py + 46 * s} L ${px + 12 * s} ${py + 36 * s} L ${px} ${py + 50 * s} L ${px - 14 * s} ${py + 36 * s} Z`} fill="#f2f4f8" opacity={0.95} />)}
    </g>
  );
};

/** Colline ondulate a campi (verde, grano, maggese) con filari. */
export const RollingHills: React.FC<{x0?: number; w?: number; y: number; seed?: number; h?: number; colors?: string[]; dark?: number}> = ({x0 = -1000, w = 3200, y, seed = 4, h = 600, colors = ['#7aa060', '#c9b060', '#9ab070', '#b08a5a'], dark = 0}) => {
  const r = rand(seed);
  const n = 7;
  return (
    <g>
      {Array.from({length: n}, (_, i) => {
        const cx = x0 + (i + 0.5) * (w / n) + (r() - 0.5) * 120;
        const rw = w / n * (0.8 + r() * 0.6);
        const top = y - 60 - r() * 120;
        const c = colors[i % colors.length];
        return (
          <g key={i}>
            <path d={`M ${cx - rw} ${y + h} Q ${cx - rw * 0.6} ${top - 10} ${cx} ${top} Q ${cx + rw * 0.6} ${top - 10} ${cx + rw} ${y + h} Z`} fill={c} stroke={OUT} strokeWidth={5} opacity={1 - dark * 0.3} />
            {Array.from({length: 5}, (_, k) => (
              <path key={k} d={`M ${cx - rw * 0.7} ${top + 40 + k * 34} Q ${cx} ${top + 10 + k * 34} ${cx + rw * 0.7} ${top + 40 + k * 34}`} stroke="#000" strokeOpacity={0.08} strokeWidth={6} fill="none" />
            ))}
          </g>
        );
      })}
    </g>
  );
};

/** Pali del telegrafo con i fili lungo la ferrovia. */
export const TelegraphPoles: React.FC<{x0: number; x1: number; y: number; gap?: number; s?: number}> = ({x0, x1, y, gap = 420, s = 1}) => {
  const xs: number[] = [];
  for (let x = x0; x <= x1; x += gap) xs.push(x);
  return (
    <g>
      {xs.slice(1).map((x, i) => (
        <g key={i}>
          {[0, 1].map((k) => <path key={k} d={`M ${xs[i]} ${y - 380 * s + k * 26 * s} Q ${(xs[i] + x) / 2} ${y - 340 * s + k * 26 * s} ${x} ${y - 380 * s + k * 26 * s}`} stroke="#2a1d16" strokeWidth={3} fill="none" opacity={0.7} />)}
        </g>
      ))}
      {xs.map((x, i) => (
        <g key={i}>
          <rect x={x - 8 * s} y={y - 400 * s} width={16 * s} height={400 * s} fill="#5a3a20" stroke={OUT} strokeWidth={4} />
          <rect x={x - 50 * s} y={y - 384 * s} width={100 * s} height={12 * s} fill="#5a3a20" stroke={OUT} strokeWidth={3} />
          <rect x={x - 40 * s} y={y - 358 * s} width={80 * s} height={10 * s} fill="#5a3a20" stroke={OUT} strokeWidth={3} />
        </g>
      ))}
    </g>
  );
};

/** Binari visti di lato (massicciata, traversine, rotaia). */
export const Rails: React.FC<{x0: number; w: number; y: number; scroll?: number}> = ({x0, w, y, scroll = 0}) => (
  <g>
    <rect x={x0} y={y + 4} width={w} height={40} fill="#8a7a62" stroke={OUT} strokeWidth={5} />
    {Array.from({length: Math.ceil(w / 60) + 2}, (_, i) => <rect key={i} x={x0 + ((i * 60 - scroll) % (w + 60) + w + 60) % (w + 60) - 30} y={y + 2} width={34} height={16} fill="#5a3a20" stroke={OUT} strokeWidth={3} />)}
    <rect x={x0} y={y - 8} width={w} height={12} fill="#6a6a6e" stroke={OUT} strokeWidth={4} />
  </g>
);

/** Cartello di legno con la freccia (il "73 MI"). pop 0..1: spunta dal terreno e oscilla. */
export const MileSign: React.FC<{x: number; y: number; lines: string[]; pop?: number; swing?: number; s?: number}> = ({x, y, lines, pop = 1, swing = 0, s = 1}) => {
  const k = clamp(pop);
  if (k <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${swing}) scale(1 ${0.2 + 0.8 * k})`}>
      <rect x={-14} y={-300} width={28} height={300} fill="#6a4426" stroke={OUT} strokeWidth={7} />
      <path d="M -170 -300 L 140 -300 L 200 -240 L 140 -180 L -170 -180 Z" fill="#c99a5a" stroke={OUT} strokeWidth={9} strokeLinejoin="round" />
      {lines.map((l, i) => <text key={i} x={-10} y={-252 + i * 52} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={i ? 54 : 34} fill={INK}>{l}</text>)}
    </g>
  );
};

/** Casa della fattoria vista di fronte (tetto a capanna, portico opzionale, finestra con qualcuno). y = base. */
export const FarmHouse: React.FC<{x: number; y: number; s?: number; wall?: string; roof?: string; t?: number; window?: React.ReactNode; smoke?: boolean}> = ({x, y, s = 1, wall = '#e9dcc0', roof = '#8a3a2a', t = 0, window, smoke = true}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {smoke && Array.from({length: 4}, (_, i) => {
      const u = (t * 0.4 + i / 4) % 1;
      return <circle key={i} cx={110 + u * 60} cy={-470 - u * 220} r={20 + u * 40} fill="#f4f1ea" opacity={0.7 * (1 - u)} />;
    })}
    <rect x={90} y={-460} width={50} height={110} fill="#8a4a3a" stroke={OUT} strokeWidth={7} />
    <rect x={-220} y={-300} width={440} height={300} fill={wall} stroke={OUT} strokeWidth={9} />
    {Array.from({length: 9}, (_, i) => <line key={i} x1={-220} x2={220} y1={-270 + i * 32} y2={-270 + i * 32} stroke="#000" strokeOpacity={0.08} strokeWidth={4} />)}
    <path d="M -260 -290 L 0 -470 L 260 -290 Z" fill={roof} stroke={OUT} strokeWidth={10} strokeLinejoin="round" />
    <rect x={-50} y={-160} width={100} height={160} fill="#6a3a22" stroke={OUT} strokeWidth={8} />
    <circle cx={30} cy={-80} r={7} fill="#e2b84a" />
    {[-1, 1].map((sd) => (
      <g key={sd} transform={`translate(${sd * 140} -190)`}>
        <rect x={-50} y={-50} width={100} height={100} fill="#f8d878" stroke={OUT} strokeWidth={8} />
        {sd === 1 && window && (
          <g>
            {/* chi sta alla finestra è DENTRO la casa: si vede solo nel vano */}
            <clipPath id={`fhWin${Math.round(x)}`}>
              <rect x={-46} y={-46} width={92} height={92} />
            </clipPath>
            <g clipPath={`url(#fhWin${Math.round(x)})`}>{window}</g>
          </g>
        )}
        <path d="M 0 -50 L 0 50 M -50 0 L 50 0" stroke="#efe6d0" strokeWidth={8} />
        <rect x={-50} y={-50} width={100} height={100} fill="none" stroke={OUT} strokeWidth={8} />
      </g>
    ))}
  </g>
);

/** Portico della casa della nonna, da vicino: parete, porta che si apre (open 0..1), gradini, vaso di gerani. */
export const Porch: React.FC<{x: number; floor: number; open?: number; t: number; inside?: React.ReactNode}> = ({x, floor, open = 0, t, inside}) => {
  const dw = 330;
  const dh = 800;
  const ang = open * 78;
  return (
    <g>
      <rect x={x - 1200} y={-600} width={2400} height={floor + 600} fill="#e9dcc0" />
      {Array.from({length: 40}, (_, i) => <line key={i} x1={x - 1200} x2={x + 1200} y1={-560 + i * 50} y2={-560 + i * 50} stroke="#000" strokeOpacity={0.07} strokeWidth={6} />)}
      {/* porta: dentro è caldo (luce della casa) */}
      <rect x={x - dw / 2} y={floor - dh} width={dw} height={dh} fill="#3a2414" />
      <rect x={x - dw / 2} y={floor - dh} width={dw} height={dh} fill="#f6c96a" opacity={0.85 * open} />
      {inside && (
        <g opacity={clamp(open * 2)}>
          {/* chi è in casa si vede solo nel vano della porta (mai attraverso il muro) */}
          <clipPath id={`porchIn${Math.round(x)}`}>
            <rect x={x - dw / 2} y={floor - dh} width={dw} height={dh + 4} />
          </clipPath>
          <g clipPath={`url(#porchIn${Math.round(x)})`}>{inside}</g>
        </g>
      )}
      <g transform={`translate(${x - dw / 2} ${floor - dh}) scale(${Math.cos((ang * Math.PI) / 180)} 1)`}>
        <rect x={0} y={0} width={dw} height={dh} fill="#7a3a26" stroke={OUT} strokeWidth={9} />
        <rect x={34} y={50} width={dw - 68} height={dh * 0.4} rx={8} fill="#8a4a32" stroke="#4a2010" strokeWidth={6} />
        <rect x={34} y={dh * 0.5} width={dw - 68} height={dh * 0.42} rx={8} fill="#8a4a32" stroke="#4a2010" strokeWidth={6} />
        <circle cx={dw - 40} cy={dh / 2 + 20} r={12} fill="#e2b84a" stroke={OUT} strokeWidth={4} />
        <path d={`M ${dw / 2 - 30} 120 L ${dw / 2 + 30} 120`} stroke="#e2b84a" strokeWidth={8} />
      </g>
      <rect x={x - dw / 2 - 30} y={floor - dh - 36} width={dw + 60} height={40} fill="#efe6d0" stroke={OUT} strokeWidth={8} />
      {[-1, 1].map((sd) => <rect key={sd} x={x + sd * (dw / 2 + 10) - 14} y={floor - dh} width={28} height={dh} fill="#efe6d0" stroke={OUT} strokeWidth={7} />)}
      {/* finestra con le tendine */}
      <g transform={`translate(${x + 420} ${floor - 360})`}>
        <rect x={-120} y={-150} width={240} height={260} fill="#f8d878" stroke={OUT} strokeWidth={9} />
        <path d="M 0 -150 L 0 110 M -120 -20 L 120 -20" stroke="#efe6d0" strokeWidth={10} />
        {[-1, 1].map((sd) => <path key={sd} d={`M ${sd * 124} -160 L ${sd * 30} -160 Q ${sd * 50} -20 ${sd * 120} 60 Z`} fill="#fffaf0" stroke={OUT} strokeWidth={6} />)}
        <rect x={-140} y={110} width={280} height={60} fill="#8a4a32" stroke={OUT} strokeWidth={7} />
        {[-90, -30, 30, 90].map((fx, i) => <circle key={i} cx={fx} cy={100 + Math.sin(t * 2 + i) * 2} r={22} fill={i % 2 ? '#e2504a' : '#f07aa0'} stroke={OUT} strokeWidth={5} />)}
      </g>
      {/* assi del portico e gradini */}
      <rect x={x - 1200} y={floor} width={2400} height={60} fill="#9a7a52" stroke={OUT} strokeWidth={7} />
      {[0, 1].map((i) => <rect key={i} x={x - 260 - i * 40} y={floor + 60 + i * 70} width={520 + i * 80} height={70} fill={i ? '#8a6a44' : '#9a7a52'} stroke={OUT} strokeWidth={7} />)}
      <rect x={x - 1200} y={floor + 200} width={2400} height={900} fill="#7aa060" />
    </g>
  );
};

/* ---------------------------------------------------------------- TRENO */
/** Locomotiva a vapore di profilo (verso destra): caldaia, fumaiolo, cabina, scacciapietre, 3 ruote motrici con la
 *  biella che gira (t × speed), lampada. y = rotaia. */
export const Locomotive: React.FC<{x: number; y: number; t: number; speed?: number; s?: number}> = ({x, y, t, speed = 1, s = 1}) => {
  const ph = t * speed * Math.PI * 2 * 1.4;
  const wheel = (cx: number, r: number, k: number) => (
    <g key={k} transform={`translate(${cx} ${-r - 4})`}>
      <circle r={r} fill="#2a2a2e" stroke={OUT} strokeWidth={8} />
      <circle r={r * 0.78} fill="none" stroke="#c0392b" strokeWidth={6} />
      <g transform={`rotate(${(ph * 180) / Math.PI})`}>
        {Array.from({length: 8}, (_, i) => <line key={i} x1={0} y1={0} x2={0} y2={-r * 0.78} stroke="#c0392b" strokeWidth={5} transform={`rotate(${i * 45})`} />)}
      </g>
      <circle r={r * 0.2} fill="#c9a24a" stroke={OUT} strokeWidth={4} />
    </g>
  );
  const rx = Math.cos(ph) * 34;
  const ry = Math.sin(ph) * 34;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* cabina */}
      <rect x={-420} y={-470} width={210} height={300} fill="#3a2e2a" stroke={OUT} strokeWidth={10} />
      <rect x={-440} y={-500} width={250} height={40} rx={8} fill="#2a2220" stroke={OUT} strokeWidth={9} />
      <rect x={-390} y={-430} width={90} height={100} rx={8} fill="#f6c96a" stroke={OUT} strokeWidth={7} />
      {/* caldaia */}
      <rect x={-220} y={-400} width={480} height={190} rx={60} fill="#2c2c32" stroke={OUT} strokeWidth={10} />
      <rect x={-200} y={-390} width={440} height={30} rx={14} fill="#4a4a52" opacity={0.8} />
      {[-120, 0, 120].map((bx) => <rect key={bx} x={bx - 8} y={-404} width={16} height={196} fill="#c9a24a" stroke={OUT} strokeWidth={4} />)}
      <path d="M 40 -400 Q 40 -460 70 -460 Q 100 -460 100 -400 Z" fill="#c9a24a" stroke={OUT} strokeWidth={7} />
      {/* fumaiolo */}
      <path d="M 160 -400 L 150 -520 L 230 -520 L 220 -400 Z" fill="#2a2220" stroke={OUT} strokeWidth={9} strokeLinejoin="round" />
      <rect x={136} y={-546} width={108} height={34} rx={8} fill="#2a2220" stroke={OUT} strokeWidth={8} />
      {/* fronte, lampada, scacciapietre */}
      <circle cx={262} cy={-306} r={60} fill="#3a3a42" stroke={OUT} strokeWidth={9} />
      <rect x={236} y={-470} width={60} height={56} rx={8} fill="#2a2220" stroke={OUT} strokeWidth={7} />
      <circle cx={296} cy={-442} r={20} fill="#fff3b0" stroke={OUT} strokeWidth={5} />
      <path d="M 250 -200 L 370 -16 L 250 -16 Z" fill="#c0392b" stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
      {Array.from({length: 4}, (_, i) => <line key={i} x1={262 + i * 26} y1={-176 + i * 36} x2={262 + i * 26} y2={-16} stroke={OUT} strokeWidth={5} />)}
      <rect x={-440} y={-220} width={720} height={40} fill="#1d1a1e" stroke={OUT} strokeWidth={8} />
      {/* ruote */}
      {wheel(-340, 70, 0)}
      {wheel(-160, 96, 1)}
      {wheel(40, 96, 2)}
      {wheel(200, 52, 3)}
      {/* biella */}
      <line x1={-160 + rx} y1={-100 + ry} x2={40 + rx} y2={-100 + ry} stroke="#c9c9cc" strokeWidth={14} strokeLinecap="round" />
      <line x1={40 + rx} y1={-100 + ry} x2={200} y2={-150} stroke="#c9c9cc" strokeWidth={12} strokeLinecap="round" />
      <rect x={160} y={-180} width={90} height={60} rx={10} fill="#3a3a42" stroke={OUT} strokeWidth={7} />
    </g>
  );
};

/** Vagone postale (Railway Post Office) di profilo: "U.S. MAIL", finestrella con qualcuno che guarda (window). */
export const MailCar: React.FC<{x: number; y: number; t: number; speed?: number; s?: number; window?: React.ReactNode; w?: number}> = ({x, y, t, speed = 1, s = 1, window, w = 900}) => {
  const ph = t * speed * Math.PI * 2 * 1.4;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-w / 2} y={-500} width={w} height={360} rx={14} fill="#5a6e4a" stroke={OUT} strokeWidth={10} />
      <path d={`M ${-w / 2 - 20} -500 Q 0 -560 ${w / 2 + 20} -500 Z`} fill="#3a3a32" stroke={OUT} strokeWidth={9} strokeLinejoin="round" />
      <rect x={-w / 2 + 20} y={-470} width={w - 40} height={14} fill="#c9a24a" opacity={0.7} />
      <text x={-60} y={-280} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={74} fill="#e8c35a" stroke={OUT} strokeWidth={6} paintOrder="stroke" letterSpacing={6}>U.S. MAIL</text>
      <text x={-60} y={-200} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={30} fill="#e8c35a" letterSpacing={4}>RAILWAY POST OFFICE</text>
      <g transform={`translate(${w / 2 - 140} -380)`}>
        <rect x={-70} y={-60} width={140} height={120} rx={10} fill="#f6c96a" stroke={OUT} strokeWidth={8} />
        {window}
        <rect x={-70} y={-60} width={140} height={120} rx={10} fill="none" stroke={OUT} strokeWidth={8} />
      </g>
      <rect x={-w / 2 + 40} y={-410} width={90} height={250} fill="#4a5a3c" stroke={OUT} strokeWidth={7} />
      <rect x={-w / 2} y={-150} width={w} height={30} fill="#1d1a1e" stroke={OUT} strokeWidth={7} />
      {[-w / 2 + 120, -w / 2 + 230, w / 2 - 230, w / 2 - 120].map((cx, i) => (
        <g key={i} transform={`translate(${cx} -54)`}>
          <circle r={50} fill="#2a2a2e" stroke={OUT} strokeWidth={8} />
          <g transform={`rotate(${(ph * 180) / Math.PI})`}>
            <line x1={-40} y1={0} x2={40} y2={0} stroke="#6a6a70" strokeWidth={6} />
            <line x1={0} y1={-40} x2={0} y2={40} stroke="#6a6a70" strokeWidth={6} />
          </g>
          <circle r={12} fill="#6a6a70" stroke={OUT} strokeWidth={4} />
        </g>
      ))}
    </g>
  );
};

/** Sbuffi di vapore che escono dal fumaiolo e restano indietro (la locomotiva corre verso destra). */
export const SteamPuffs: React.FC<{x: number; y: number; t: number; speed?: number; s?: number; n?: number; dark?: boolean}> = ({x, y, t, speed = 1, s = 1, n = 9, dark = false}) => (
  <g>
    {Array.from({length: n}, (_, i) => {
      const u = (t * 1.6 * speed + i / n) % 1;
      const r = rand(i * 7 + 3);
      const px = x - u * 900 * s - r() * 40;
      const py = y - u * 260 * s - Math.sin(u * 3 + i) * 30;
      const rad = (40 + u * 140) * s * (0.8 + r() * 0.4);
      const g = dark ? 0.6 + r() * 0.15 : 0.9 + r() * 0.08;
      return <circle key={i} cx={px} cy={py} r={rad} fill={`rgb(${Math.round(244 * g)},${Math.round(240 * g)},${Math.round(232 * g)})`} opacity={(1 - u) * 0.95} />;
    })}
  </g>
);

/** Interno del vagone postale: pareti di legno, casellario, sacchi appesi ai ganci, finestrino col paesaggio che scorre. */
export const RPOInside: React.FC<{t: number; x0?: number; w?: number; floor?: number; winX?: number; speed?: number; caseY?: number}> = ({t, x0 = -500, w = 2100, floor = 1500, winX = 260, speed = 1, caseY = 160}) => {
  const sway = Math.sin(t * 6) * 2;
  const r = rand(8);
  const scroll = (t * 600 * speed) % 400;
  return (
    <g>
      <rect x={x0} y={-600} width={w} height={floor + 600} fill="#a8804e" />
      {Array.from({length: Math.ceil(w / 90)}, (_, i) => <rect key={i} x={x0 + i * 90} y={-600} width={90} height={floor + 600} fill={i % 2 ? '#a07a4a' : '#ad8654'} stroke="#6a4a26" strokeWidth={4} />)}
      {/* finestrino */}
      <g transform={`translate(${winX} 420)`}>
        <clipPath id="rpoWin">
          <rect x={-150} y={-120} width={300} height={220} rx={14} />
        </clipPath>
        <g clipPath="url(#rpoWin)">
          <rect x={-150} y={-120} width={300} height={220} fill="#bfe0ee" />
          {Array.from({length: 5}, (_, i) => <path key={i} d={`M ${-260 + ((i * 160 - scroll * 0.4) % 800 + 800) % 800 - 200} 40 q 80 -90 160 0 Z`} fill="#8494b4" />)}
          {Array.from({length: 5}, (_, i) => <path key={i} d={`M ${-260 + ((i * 140 - scroll) % 700 + 700) % 700 - 200} 100 q 70 -70 140 0 Z`} fill="#7aa060" />)}
          {Array.from({length: 3}, (_, i) => <rect key={i} x={((i * 300 - scroll * 2.2) % 900 + 900) % 900 - 300} y={-120} width={14} height={220} fill="#5a3a20" />)}
        </g>
        <rect x={-150} y={-120} width={300} height={220} rx={14} fill="none" stroke={OUT} strokeWidth={10} />
        <rect x={-166} y={96} width={332} height={24} fill="#6a4426" stroke={OUT} strokeWidth={6} />
      </g>
      {/* casellario dello smistamento */}
      <g transform={`translate(${winX + 330} ${caseY})`}>
        <rect x={-14} y={-14} width={500} height={520} fill="#5a3418" stroke={OUT} strokeWidth={9} />
        {Array.from({length: 7}, (_, row) =>
          Array.from({length: 6}, (_, col) => (
            <g key={`${row}${col}`} transform={`translate(${col * 80} ${row * 72})`}>
              <rect x={0} y={0} width={72} height={64} fill="#2e1a0e" stroke="#7a4a26" strokeWidth={4} />
              {r() > 0.35 && <rect x={10} y={16} width={52} height={44} fill={r() > 0.5 ? '#f4ead2' : '#e2d0a4'} stroke={OUT} strokeWidth={3} />}
            </g>
          )),
        )}
        <text x={236} y={-30} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={30} fill="#3a2010">LEWISTON · GRANGEVILLE</text>
      </g>
      {/* sacchi appesi alla rastrelliera */}
      <g transform={`translate(${winX - 420} 300)`}>
        <rect x={-60} y={-40} width={520} height={20} fill="#3a3a40" stroke={OUT} strokeWidth={6} />
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${30 + i * 160} -20) rotate(${sway * (1 + i * 0.3)})`}>
            <MailSack x={0} y={420} s={0.62} />
          </g>
        ))}
      </g>
      <rect x={x0} y={floor - 40} width={w} height={60} fill="#6a4426" stroke={OUT} strokeWidth={6} />
    </g>
  );
};

/* ---------------------------------------------------------------- SACCHI, CASSE, PULCINI */
/** Sacco della posta di tela (base in y): "U.S. MAIL" a stampino, cordino in cima. peek = qualcosa che spunta. */
export const MailSack: React.FC<{x: number; y: number; s?: number; peek?: React.ReactNode; open?: number; rot?: number}> = ({x, y, s = 1, peek, open = 0, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {peek && (
      <g>
        {/* ciò che sta nel sacco non può uscire dal fondo: si vede solo sopra la base */}
        <clipPath id={`sk${Math.round(x)}_${Math.round(y)}`}>
          <rect x={-900} y={-3000} width={1800} height={2990} />
        </clipPath>
        <g clipPath={`url(#sk${Math.round(x)}_${Math.round(y)})`}>{peek}</g>
      </g>
    )}
    <path d={`M -150 0 Q -190 -260 -110 -560 L ${-60 - open * 50} -620 L ${60 + open * 50} -620 L 110 -560 Q 190 -260 150 0 Q 0 30 -150 0 Z`} fill="#d9c49a" stroke={OUT} strokeWidth={9} strokeLinejoin="round" />
    <path d="M -100 -520 Q -60 -300 -110 -40 M 60 -540 Q 90 -300 70 -20" stroke="#b8a070" strokeWidth={6} fill="none" opacity={0.7} />
    <text x={0} y={-300} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={66} fill="#3a4a7a" opacity={0.9}>U.S.</text>
    <text x={0} y={-230} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={66} fill="#3a4a7a" opacity={0.9}>MAIL</text>
    <path d={`M ${-70 - open * 50} -600 Q 0 ${-570 + open * 20} ${70 + open * 50} -600`} stroke="#6a4426" strokeWidth={10} fill="none" />
  </g>
);

/** Cassa di legno a listelli (base in y), con scritta. */
export const Crate: React.FC<{x: number; y: number; w?: number; h?: number; label?: string; label2?: string; front?: boolean; s?: number}> = ({x, y, w = 520, h = 300, label, label2, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-w / 2} y={-h} width={w} height={h} fill="#c99a5a" stroke={OUT} strokeWidth={9} />
    {Array.from({length: 3}, (_, i) => <rect key={i} x={-w / 2} y={-h + 10 + i * (h / 3)} width={w} height={h / 3 - 20} fill={i % 2 ? '#b8884a' : '#c99a5a'} stroke={OUT} strokeWidth={5} />)}
    {[-1, 1].map((sd) => <rect key={sd} x={sd * (w / 2 - 22) - 18} y={-h} width={36} height={h} fill="#a87838" stroke={OUT} strokeWidth={6} />)}
    {label && <text x={0} y={-h / 2 + 4} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={44} fill="#3a2010" opacity={0.85}>{label}</text>}
    {label2 && <text x={0} y={-h / 2 + 50} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={28} fill={RED} opacity={0.85}>{label2}</text>}
  </g>
);

/** Pulcino: batuffolo giallo, ali che sbattono, becco che fa "pio", zampette. hop = salto (px). */
export const Chick: React.FC<{x: number; y: number; s?: number; t: number; seed?: number; dir?: 1 | -1; peep?: number; hop?: number; look?: number}> = ({x, y, s = 1, t, seed = 1, dir = 1, peep, hop, look = 0}) => {
  const r = rand(seed * 11 + 3);
  const ph = r() * 10;
  const hp = hop ?? Math.max(0, Math.sin(t * (5 + r() * 3) + ph)) ** 6 * 26;
  const pp = peep ?? Math.max(0, Math.sin(t * (3 + r() * 2) + ph * 2)) ** 12;
  const flap = Math.sin(t * 22 + ph) * 18 * (hp > 4 ? 1 : 0.2);
  const squish = hp > 2 ? 0.94 : 1 + Math.sin(t * 9 + ph) * 0.02;
  return (
    <g transform={`translate(${x} ${y - hp}) scale(${dir * s} ${s})`}>
      <ellipse cx={0} cy={hp + 4} rx={40} ry={8} fill="#000" opacity={0.18} transform={`translate(0 ${-hp})`} />
      {[-14, 12].map((lx, i) => <path key={i} d={`M ${lx} -16 L ${lx - 4} 0 L ${lx - 14} 4 M ${lx - 4} 0 L ${lx + 6} 4`} stroke="#e08a1a" strokeWidth={5} strokeLinecap="round" fill="none" />)}
      <g transform={`scale(${2 - squish} ${squish})`}>
        <ellipse cx={0} cy={-56} rx={52} ry={46} fill="#ffd84a" stroke={OUT} strokeWidth={6} />
        <path d={`M -24 -60 Q -56 ${-48 + flap} -60 ${-30 + flap}`} stroke={OUT} strokeWidth={5} fill="#f8c832" strokeLinejoin="round" />
        <circle cx={22} cy={-96} r={34} fill="#ffe26a" stroke={OUT} strokeWidth={6} />
        <path d="M 8 -128 q 4 -14 12 -6 q 4 -12 10 0" stroke="#f8c832" strokeWidth={5} fill="none" strokeLinecap="round" />
        <circle cx={30 + look * 4} cy={-102} r={5} fill={OUT} />
        <path d={`M 50 ${-98 - pp * 4} L ${70 + pp * 4} -92 L 50 ${-86 + pp * 6} Z`} fill="#f39a1a" stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
        <circle cx={14} cy={-86} r={6} fill="#ff9aa8" opacity={0.6} />
      </g>
    </g>
  );
};

/** Grande timbro rosso "SPECIAL DELIVERY" (p 0..1: cade dall'alto e si stampa). */
export const SpecialStamp: React.FC<{x: number; y: number; p: number; s?: number; rot?: number}> = ({x, y, p, s = 1, rot = -8}) => {
  if (p <= 0) return null;
  const k = ramp(p, 0, 1, 'power3.in');
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * (1 + (1 - k) * 1.6)})`} opacity={0.25 + 0.75 * k}>
      <rect x={-430} y={-170} width={860} height={340} rx={30} fill="none" stroke={RED} strokeWidth={22} />
      <rect x={-400} y={-140} width={800} height={280} rx={20} fill="none" stroke={RED} strokeWidth={8} />
      <text x={0} y={-20} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={124} fill={RED} letterSpacing={8}>SPECIAL</text>
      <text x={0} y={110} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={124} fill={RED} letterSpacing={8}>DELIVERY</text>
      {Array.from({length: 18}, (_, i) => {
        const a = rand(i * 13 + 5)();
        const b = rand(i * 29 + 1)();
        return <rect key={i} x={-420 + a * 820} y={-160 + b * 300} width={40} height={10} fill="#f6ecd4" opacity={0.6} />;
      })}
    </g>
  );
};

/** Coriandoli di carta che cadono (festa). */
export const PaperConfetti: React.FC<{t: number; at: number; n?: number; seed?: number; x0?: number; w?: number; y0?: number}> = ({t, at, n = 60, seed = 2, x0 = 0, w = 1080, y0 = -100}) => {
  if (t < at) return null;
  const r = rand(seed);
  const cols = ['#e2504a', '#f5c842', '#4a8ad8', '#5ab06a', '#f07aa0'];
  return (
    <g>
      {Array.from({length: n}, (_, i) => {
        const x = x0 + r() * w;
        const v = 500 + r() * 500;
        const u = t - at - r() * 0.3;
        if (u < 0) return null;
        const y = y0 + (r() * 300 - 200) + u * v - Math.max(0, 0.4 - u) * 600 * r();
        const sw = Math.sin(u * 6 + i) * 30;
        return <rect key={i} x={x + sw} y={y} width={18} height={10} fill={cols[i % 5]} transform={`rotate(${u * 400 * (r() - 0.5)} ${x + sw} ${y})`} />;
      })}
    </g>
  );
};
