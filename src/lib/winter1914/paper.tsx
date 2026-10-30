import React from 'react';
import {OUT} from '../Character';
import {FONT_HAND, FONT_PRINT, FONT_STAMP, FONT_TITLE, FONT_TYPE} from '../fonts';
import {clamp, rand} from '../kit';

/* =====================================================================
 * IDAHO, INVERNO 1914 – CARTA E OGGETTI (Short "Mailed May", versione 3):
 * mappa illustrata dell'Idaho, copertina e pagine del regolamento, lente d'ingrandimento che ingrandisce davvero,
 * modulo scritto col pennino, giornali d'epoca, macchina da scrivere da vicino, timbro postale.
 * ===================================================================== */

export const INK = '#2a1d16';
export const RED = '#c0392b';
const PAPERC = '#f1e4c6';

/** Carta invecchiata: rettangolo con macchie e bordi bruciati morbidi (origine in alto a sinistra). */
export const AgedPaper: React.FC<{w: number; h: number; id: string; color?: string; seed?: number}> = ({w, h, id, color = PAPERC, seed = 1}) => {
  const r = rand(seed * 41 + 9);
  return (
    <g>
      <defs>
        <radialGradient id={`${id}age`} cx="0.5" cy="0.5" r="0.75">
          <stop offset="0.6" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#7a4a1a" stopOpacity={0.45} />
        </radialGradient>
      </defs>
      <rect x={10} y={14} width={w} height={h} fill="#000" opacity={0.3} />
      <rect x={0} y={0} width={w} height={h} fill={color} stroke={OUT} strokeWidth={6} />
      {Array.from({length: 7}, (_, i) => <circle key={i} cx={r() * w} cy={r() * h} r={30 + r() * 80} fill="#c9a46a" opacity={0.08 + r() * 0.06} />)}
      <rect x={0} y={0} width={w} height={h} fill={`url(#${id}age)`} />
    </g>
  );
};

/* ---------------------------------------------------------------- MAPPA */
/** Punti del percorso del treno da Grangeville (0) a Lewiston (1) sulla mappa (coordinate della mappa). */
const ROUTE: [number, number][] = [[720, 1010], [660, 930], [600, 880], [560, 800], [520, 720], [480, 640], [430, 560], [380, 470], [320, 400], [250, 340]];
const routeLen = (() => {
  let L = 0;
  for (let i = 1; i < ROUTE.length; i++) L += Math.hypot(ROUTE[i][0] - ROUTE[i - 1][0], ROUTE[i][1] - ROUTE[i - 1][1]);
  return L;
})();
/** Punto (e direzione) del percorso a una frazione u (0..1). */
export const routeAt = (u: number) => {
  let d = clamp(u) * routeLen;
  for (let i = 1; i < ROUTE.length; i++) {
    const [ax, ay] = ROUTE[i - 1];
    const [bx, by] = ROUTE[i];
    const seg = Math.hypot(bx - ax, by - ay);
    if (d <= seg) return {x: ax + ((bx - ax) * d) / seg, y: ay + ((by - ay) * d) / seg, a: (Math.atan2(by - ay, bx - ax) * 180) / Math.PI};
    d -= seg;
  }
  const [lx, ly] = ROUTE[ROUTE.length - 1];
  return {x: lx, y: ly, a: 0};
};

/** Mappa illustrata dell'Idaho del nord (1000 × 1300): fiumi Snake e Clearwater che si incontrano a Lewiston, le montagne,
 *  la prateria di Camas, la linea del treno che si disegna (p 0..1) col trenino che la percorre, il timbro "73 MILES". */
export const IdahoMap: React.FC<{t: number; id: string; p: number; stamp?: number; pins?: React.ReactNode}> = ({t, id, p, stamp = 0, pins}) => {
  const r = rand(91);
  const path = `M ${ROUTE.map(([a, b]) => `${a} ${b}`).join(' L ')}`;
  const train = routeAt(p);
  const k = clamp(stamp);
  return (
    <g>
      <AgedPaper w={1000} h={1300} id={`${id}pp`} color="#efdcb4" seed={3} />
      {/* prateria */}
      <path d="M 520 860 Q 640 780 800 830 Q 900 900 880 1080 Q 760 1160 600 1110 Q 480 1040 520 860 Z" fill="#c9c27a" opacity={0.45} />
      <text x={700} y={1180} textAnchor="middle" fontFamily={FONT_HAND} fontSize={40} fill="#6a5a2a" opacity={0.8}>Camas Prairie</text>
      {/* fiumi */}
      <path d="M 170 0 Q 200 200 230 330 Q 250 450 200 650 Q 170 820 210 1000 Q 230 1150 190 1300" stroke="#5a8ac0" strokeWidth={16} fill="none" strokeLinecap="round" />
      <path d="M 230 340 Q 330 380 420 470 Q 520 560 640 560 Q 780 560 900 480 L 1000 440" stroke="#5a8ac0" strokeWidth={13} fill="none" strokeLinecap="round" />
      <text x={150} y={820} fontFamily={FONT_HAND} fontSize={34} fill="#3a6a9a" transform="rotate(-80 150 820)">Snake R.</text>
      <text x={640} y={530} fontFamily={FONT_HAND} fontSize={34} fill="#3a6a9a" transform="rotate(-6 640 530)">Clearwater R.</text>
      {/* montagne a icone */}
      {Array.from({length: 26}, (_, i) => {
        const mx = 560 + r() * 400;
        const my = 120 + r() * 380;
        const zone = r() < 0.5;
        const x0 = zone ? mx : 780 + r() * 200;
        const y0 = zone ? my : 900 + r() * 330;
        const s = 0.7 + r() * 0.6;
        return (
          <g key={i} transform={`translate(${x0} ${y0}) scale(${s})`}>
            <path d="M -40 30 L 0 -36 L 40 30 Z" fill="#a68a6a" stroke={INK} strokeWidth={3} />
            <path d="M -14 -14 L 0 -36 L 14 -14 L 6 -8 L 0 -14 L -6 -8 Z" fill="#fbf6ea" />
            <path d="M 0 -36 L 40 30 L 10 30 Z" fill="#000" opacity={0.15} />
          </g>
        );
      })}
      {/* boschi a icone */}
      {Array.from({length: 30}, (_, i) => {
        const fx = 330 + r() * 600;
        const fy = 300 + r() * 900;
        if (fx > 470 && fx < 780 && fy > 820 && fy < 1120) return null;
        return <path key={`f${i}`} d={`M ${fx} ${fy - 22} L ${fx + 12} ${fy} L ${fx - 12} ${fy} Z`} fill="#4a6a4a" opacity={0.75} />;
      })}
      {/* binario: tratteggio sotto + linea rossa che si disegna */}
      <path d={path} stroke={INK} strokeWidth={14} fill="none" strokeLinejoin="round" strokeDasharray="4 14" opacity={0.35} />
      <path d={path} stroke={RED} strokeWidth={10} fill="none" strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={`${p} 1`} />
      {/* città */}
      {[
        [250, 340, 'LEWISTON', -1],
        [720, 1010, 'GRANGEVILLE', 1],
      ].map(([x, y, n, sd]) => (
        <g key={n as string} transform={`translate(${x} ${y})`}>
          {[-18, 0, 18].map((hx, i) => (
            <g key={i} transform={`translate(${hx} ${-i * 4})`}>
              <rect x={-10} y={-20} width={20} height={20} fill="#c0392b" stroke={INK} strokeWidth={3} />
              <path d="M -13 -20 L 0 -32 L 13 -20 Z" fill={INK} />
            </g>
          ))}
          <circle cx={0} cy={0} r={12} fill="#fffaf0" stroke={INK} strokeWidth={5} />
          <text x={(sd as number) * 30} y={60} textAnchor={(sd as number) < 0 ? 'start' : 'end'} fontFamily={FONT_PRINT} fontSize={42} fill={INK} letterSpacing={3}>{n as string}</text>
        </g>
      ))}
      {/* trenino che corre sulla linea */}
      {p > 0.02 && p < 0.99 && (
        <g transform={`translate(${train.x} ${train.y}) rotate(${train.a + 180}) scale(0.9)`}>
          <rect x={-36} y={-16} width={44} height={26} rx={5} fill={INK} />
          <rect x={10} y={-12} width={30} height={22} rx={4} fill="#3a5a3a" stroke={INK} strokeWidth={3} />
          <rect x={-46} y={-26} width={12} height={14} fill={INK} />
          {Array.from({length: 4}, (_, i) => {
            const u = ((t * 1.6 + i / 4) % 1);
            return <circle key={i} cx={-40 + u * 30} cy={-34 - u * 40} r={6 + u * 12} fill="#ffffff" opacity={0.8 * (1 - u)} />;
          })}
        </g>
      )}
      {/* cartiglio del titolo e rosa dei venti */}
      <g transform="translate(760 150)">
        <path d="M -190 -60 L 190 -60 Q 220 0 190 60 L -190 60 Q -220 0 -190 -60 Z" fill="#f6ead0" stroke={INK} strokeWidth={6} />
        <text x={0} y={22} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={74} fill={RED} letterSpacing={8}>IDAHO</text>
      </g>
      <g transform="translate(150 1150)">
        <circle r={70} fill="none" stroke={INK} strokeWidth={4} />
        <path d="M 0 -96 L 14 -10 L 0 0 L -14 -10 Z" fill={RED} stroke={INK} strokeWidth={3} />
        <path d="M 0 96 L 14 10 L 0 0 L -14 10 Z" fill={INK} />
        <path d="M -96 0 L -10 14 L 0 0 L -10 -14 Z M 96 0 L 10 14 L 0 0 L 10 -14 Z" fill={INK} opacity={0.6} />
        <text x={0} y={-104} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={28} fill={INK}>N</text>
      </g>
      {pins}
      {/* timbro "73 MILES" sul percorso */}
      {k > 0 && (
        <g transform={`translate(560 640) rotate(-14) scale(${1 + (1 - k) * 1.4})`} opacity={0.3 + 0.7 * k}>
          <circle r={130} fill="#f6ead0" opacity={0.5} />
          <circle r={124} fill="none" stroke={RED} strokeWidth={12} />
          <circle r={98} fill="none" stroke={RED} strokeWidth={5} />
          <text x={0} y={18} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={96} fill={RED}>73</text>
          <text x={0} y={70} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={36} fill={RED} letterSpacing={6}>MILES</text>
        </g>
      )}
    </g>
  );
};

/* ---------------------------------------------------------------- IL REGOLAMENTO */
/** Copertina del grande regolamento (pelle rossa, titoli in oro, aquila stilizzata): origine al centro. pages = spessore. */
export const RuleBookCover: React.FC<{w?: number; h?: number; flutter?: number}> = ({w = 620, h = 820, flutter = 0}) => (
  <g>
    {/* le pagine che spuntano in alto (tremano quando si sfoglia) */}
    <path d={`M ${-w / 2 + 18} ${-h / 2 - 14} L ${w / 2 - 14} ${-h / 2 - 14} L ${w / 2 - 14} ${-h / 2 + 20} L ${-w / 2 + 18} ${-h / 2 + 20} Z`} fill="#f4ead2" stroke={OUT} strokeWidth={5} />
    {Array.from({length: 6}, (_, i) => (
      <path key={i} d={`M ${-w / 2 + 30 + i * 6} ${-h / 2 - 10 - Math.max(0, Math.sin(flutter * 9 + i)) * flutter * 26} Q 0 ${-h / 2 - 22 - flutter * 30} ${w / 2 - 30} ${-h / 2 - 10}`} stroke="#d9c9a4" strokeWidth={3} fill="none" />
    ))}
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={14} fill="#7a1e1e" stroke={OUT} strokeWidth={9} />
    <rect x={-w / 2} y={-h / 2} width={46} height={h} rx={10} fill="#5a1414" />
    <rect x={-w / 2 + 70} y={-h / 2 + 40} width={w - 110} height={h - 80} rx={8} fill="none" stroke="#d9b45a" strokeWidth={6} />
    <rect x={-w / 2 + 86} y={-h / 2 + 56} width={w - 142} height={h - 112} rx={6} fill="none" stroke="#d9b45a" strokeWidth={2} />
    <text x={22} y={-h / 2 + 170} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={74} fill="#e9c768" letterSpacing={4}>PARCEL</text>
    <text x={22} y={-h / 2 + 250} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={74} fill="#e9c768" letterSpacing={4}>POST</text>
    <text x={22} y={-h / 2 + 310} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={34} fill="#e9c768" letterSpacing={6}>RULES &amp; REGULATIONS</text>
    {/* aquila stilizzata */}
    <g transform={`translate(22 ${h * 0.12})`} fill="#e9c768">
      <path d="M 0 -60 Q 20 -40 14 -10 L 70 -50 Q 110 -60 140 -30 Q 100 -30 80 -10 Q 110 -10 120 10 Q 80 0 60 20 L 14 30 L 20 80 L 0 66 L -20 80 L -14 30 L -60 20 Q -80 0 -120 10 Q -110 -10 -80 -10 Q -100 -30 -140 -30 Q -110 -60 -70 -50 L -14 -10 Q -20 -40 0 -60 Z" />
      <circle cx={0} cy={-58} r={14} />
    </g>
    <text x={22} y={h / 2 - 110} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={30} fill="#e9c768" letterSpacing={4}>POST OFFICE DEPARTMENT</text>
    <text x={22} y={h / 2 - 66} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={34} fill="#e9c768" letterSpacing={6}>· 1914 ·</text>
    {/* angoli consumati */}
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy], i) => (
      <path key={i} d={`M ${sx * (w / 2)} ${sy * (h / 2 - 40)} L ${sx * (w / 2)} ${sy * (h / 2)} L ${sx * (w / 2 - 40)} ${sy * (h / 2)} Z`} fill="#d9b45a" opacity={0.85} />
    ))}
  </g>
);

/** Riga di testo stampato (finte righe di testo a grigio, per i paragrafi). */
const Lines: React.FC<{x: number; y: number; w: number; n: number; gap?: number; seed?: number; o?: number}> = ({x, y, w, n, gap = 34, seed = 1, o = 0.4}) => {
  const r = rand(seed);
  return (
    <g>
      {Array.from({length: n}, (_, i) => <rect key={i} x={x} y={y + i * gap} width={w * (i === n - 1 ? 0.55 : 0.82 + r() * 0.18)} height={9} rx={4} fill={INK} opacity={o} />)}
    </g>
  );
};

/** Pagina del regolamento con il limite di peso: "FIFTY POUNDS" (centro restituito da LIMIT_SPOT). 940 × 1400. */
export const LIMIT_SPOT = {x: 470, y: 760};
export const LimitPage: React.FC<{id: string}> = ({id}) => (
  <g>
    <AgedPaper w={940} h={1400} id={id} seed={5} />
    <text x={470} y={130} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={58} fill={INK} letterSpacing={5}>PARCEL POST</text>
    <text x={470} y={186} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={30} fill={INK}>REGULATIONS · POST OFFICE DEPARTMENT</text>
    <line x1={70} x2={870} y1={214} y2={214} stroke={INK} strokeWidth={5} />
    <Lines x={70} y={260} w={800} n={7} seed={3} />
    <text x={70} y={560} fontFamily={FONT_PRINT} fontSize={44} fill={INK}>SEC. 7. — LIMIT OF WEIGHT.</text>
    <text x={70} y={620} fontFamily={FONT_TYPE} fontSize={32} fill={INK}>Parcels for delivery within the first</text>
    <text x={70} y={664} fontFamily={FONT_TYPE} fontSize={32} fill={INK}>and second zones may weigh up to</text>
    <text x={LIMIT_SPOT.x} y={LIMIT_SPOT.y + 34} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={118} fill={INK} letterSpacing={4}>FIFTY POUNDS.</text>
    <Lines x={70} y={880} w={800} n={11} seed={7} />
  </g>
);

/** Pagina con l'elenco di ciò che NON si può spedire (icone + nomi) e lo spazio vuoto sotto. 940 × 1400. */
export const NOT_MAILABLE = ['EXPLOSIVES', 'POISONS', 'INTOXICATING LIQUORS', 'MATCHES'];
export const NOT_SPOT = (i: number) => ({x: 470, y: 470 + i * 190});
export const NotMailablePage: React.FC<{id: string}> = ({id}) => (
  <g>
    <AgedPaper w={940} h={1400} id={id} seed={8} />
    <text x={470} y={130} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={52} fill={INK} letterSpacing={4}>SEC. 12. — NOT MAILABLE:</text>
    <line x1={70} x2={870} y1={170} y2={170} stroke={INK} strokeWidth={5} />
    <Lines x={70} y={220} w={800} n={4} seed={11} />
    {NOT_MAILABLE.map((name, i) => {
      const {y} = NOT_SPOT(i);
      return (
        <g key={name}>
          <g transform={`translate(150 ${y})`}>
            {i === 0 && (
              <g>
                {[-24, 0, 24].map((dx) => <rect key={dx} x={dx - 11} y={-44} width={22} height={86} rx={6} fill={RED} stroke={OUT} strokeWidth={4} />)}
                <path d="M 0 -44 Q 10 -70 30 -76" stroke={OUT} strokeWidth={4} fill="none" />
                <circle cx={32} cy={-78} r={7} fill="#ffcf5a" />
              </g>
            )}
            {i === 1 && (
              <g>
                <path d="M -26 -10 L -26 40 Q -26 50 -16 50 L 16 50 Q 26 50 26 40 L 26 -10 Q 26 -26 10 -32 L 10 -50 L -10 -50 L -10 -32 Q -26 -26 -26 -10 Z" fill="#4a7a5a" stroke={OUT} strokeWidth={4} />
                <circle cx={0} cy={10} r={11} fill="#fffaf0" />
                <path d="M -8 26 L 8 26" stroke="#fffaf0" strokeWidth={5} />
              </g>
            )}
            {i === 2 && (
              <g>
                <path d="M -30 50 L -30 -10 Q -30 -40 0 -40 Q 30 -40 30 -10 L 30 50 Z" fill="#8a6a4a" stroke={OUT} strokeWidth={4} />
                <rect x={-8} y={-58} width={16} height={20} fill="#5a3a24" stroke={OUT} strokeWidth={3} />
                <text x={0} y={22} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={24} fill="#fffaf0">XXX</text>
              </g>
            )}
            {i === 3 && (
              <g>
                <rect x={-40} y={-24} width={80} height={48} rx={4} fill="#d9b45a" stroke={OUT} strokeWidth={4} />
                {[-20, -6, 8, 22].map((mx) => <g key={mx}><line x1={mx} y1={-20} x2={mx + 10} y2={-60} stroke="#e8d6a8" strokeWidth={5} /><circle cx={mx + 10} cy={-62} r={6} fill={RED} /></g>)}
              </g>
            )}
          </g>
          <text x={240} y={y + 16} fontFamily={FONT_PRINT} fontSize={50} fill={INK} letterSpacing={2}>{name}</text>
          <line x1={230} x2={860} y1={y + 46} y2={y + 46} stroke={INK} strokeWidth={2} opacity={0.3} />
        </g>
      );
    })}
    {/* spazio vuoto: nessuna parola sulle persone */}
    <rect x={70} y={1220} width={800} height={9} rx={4} fill={INK} opacity={0.15} />
  </g>
);

/** Lente d'ingrandimento che ingrandisce davvero ciò che sta sotto: content è lo stesso disegno della pagina (coordinate
 *  della pagina), (x, y) il centro della lente, zoom l'ingrandimento. handle in gradi. */
export const Magnifier: React.FC<{x: number; y: number; r?: number; zoom?: number; content: React.ReactNode; id: string; handle?: number; glint?: number}> = ({x, y, r = 170, zoom = 1.7, content, id, handle = 40, glint = 0}) => (
  <g>
    <circle cx={x + 16} cy={y + 22} r={r + 16} fill="#000" opacity={0.28} />
    <g transform={`rotate(${handle} ${x} ${y})`}>
      <rect x={x - 26} y={y + r + 6} width={52} height={250} rx={22} fill="#5a2e18" stroke={OUT} strokeWidth={8} />
      <rect x={x - 32} y={y + r - 4} width={64} height={40} rx={8} fill="#c9a24a" stroke={OUT} strokeWidth={6} />
    </g>
    <clipPath id={`${id}lens`}>
      <circle cx={x} cy={y} r={r} />
    </clipPath>
    <g clipPath={`url(#${id}lens)`}>
      <g transform={`translate(${x} ${y}) scale(${zoom}) translate(${-x} ${-y})`}>{content}</g>
      <circle cx={x} cy={y} r={r} fill="#bfe0ff" opacity={0.08} />
      <path d={`M ${x - r * 0.7} ${y - r * 0.3} Q ${x - r * 0.5} ${y - r * 0.75} ${x - r * 0.05} ${y - r * 0.82}`} stroke="#ffffff" strokeOpacity={0.55 + glint * 0.4} strokeWidth={14} fill="none" strokeLinecap="round" />
    </g>
    <circle cx={x} cy={y} r={r} fill="none" stroke="#c9a24a" strokeWidth={22} />
    <circle cx={x} cy={y} r={r + 11} fill="none" stroke={OUT} strokeWidth={6} />
    <circle cx={x} cy={y} r={r - 11} fill="none" stroke={OUT} strokeWidth={4} />
  </g>
);

/* ---------------------------------------------------------------- IL MODULO */
export type FormRow = {label: string; value: string; p: number};
export const FORM_W = 860;
export const FORM_H = 1080;
/** Riga y (coordinate del modulo) del campo i. */
export const formRowY = (i: number, n: number) => 300 + i * ((FORM_H - 380) / n);
/** Modulo del Parcel Post: campi scritti a pennino (p 0..1 = quante lettere sono già scritte). Origine in alto a sinistra. */
export const ParcelForm3: React.FC<{rows: FormRow[]; id: string}> = ({rows, id}) => (
  <g>
    <AgedPaper w={FORM_W} h={FORM_H} id={id} color="#f4ead2" seed={12} />
    <text x={FORM_W / 2} y={110} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={62} fill={INK} letterSpacing={6}>PARCEL POST</text>
    <text x={FORM_W / 2} y={160} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={28} fill={INK}>DECLARATION OF CONTENTS · FOURTH CLASS</text>
    <line x1={60} x2={FORM_W - 60} y1={190} y2={190} stroke={INK} strokeWidth={5} />
    {rows.map((row, i) => {
      const y = formRowY(i, rows.length);
      const n = Math.round(row.value.length * clamp(row.p));
      return (
        <g key={i}>
          <text x={60} y={y} fontFamily={FONT_TYPE} fontSize={34} fill={INK}>{row.label}</text>
          <line x1={300} x2={FORM_W - 60} y1={y + 12} y2={y + 12} stroke={INK} strokeWidth={3} opacity={0.6} />
          <text x={314} y={y} fontFamily={FONT_HAND} fontSize={60} fill="#1f3a8a">{row.value.slice(0, n)}</text>
        </g>
      );
    })}
    <rect x={FORM_W - 210} y={FORM_H - 190} width={150} height={150} fill="none" stroke={INK} strokeWidth={3} strokeDasharray="8 8" opacity={0.5} />
    <text x={FORM_W - 135} y={FORM_H - 104} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={20} fill={INK} opacity={0.6}>STAMP</text>
  </g>
);
/** Larghezza approssimativa (px) di n lettere scritte a mano a 60 px. */
export const handW = (n: number) => n * 25;

/** Pennino a mano (penna con l'asta di legno): la punta è all'origine. */
export const DipPen: React.FC<{rot?: number; s?: number}> = ({rot = 30, s = 1}) => (
  <g transform={`rotate(${rot}) scale(${s})`}>
    <path d="M 0 0 L -9 -44 L 9 -44 Z" fill="#c9cbd0" stroke={OUT} strokeWidth={4} strokeLinejoin="round" />
    <line x1={0} y1={-6} x2={0} y2={-38} stroke={OUT} strokeWidth={2} />
    <rect x={-12} y={-80} width={24} height={40} rx={4} fill="#c9a24a" stroke={OUT} strokeWidth={4} />
    <path d="M -10 -80 L -14 -420 Q 0 -440 14 -420 L 10 -80 Z" fill="#6a3a1e" stroke={OUT} strokeWidth={5} />
    <path d="M -6 -100 L -8 -400" stroke="#9a5a2e" strokeWidth={4} />
  </g>
);

/* ---------------------------------------------------------------- GIORNALI */
/** Prima pagina d'epoca (760 × 1000): testata, data, titolone su due righe, sommario, illustrazione (seppia), colonne. */
export const Newspaper1914: React.FC<{id: string; name: string; headline: [string, string]; sub: string; illo?: React.ReactNode; tone?: string}> = ({id, name, headline, sub, illo, tone = '#efe4c8'}) => (
  <g>
    <defs>
      <filter id={`${id}sep`}>
        <feColorMatrix type="matrix" values="0.39 0.77 0.19 0 0  0.35 0.69 0.17 0 0  0.27 0.53 0.13 0 0  0 0 0 1 0" />
      </filter>
      <pattern id={`${id}dot`} width={8} height={8} patternUnits="userSpaceOnUse">
        <circle cx={4} cy={4} r={1.6} fill="#2a1d16" opacity={0.25} />
      </pattern>
    </defs>
    <AgedPaper w={760} h={1000} id={`${id}p`} color={tone} seed={name.length} />
    <text x={380} y={110} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={78} fill={INK} letterSpacing={2}>{name}</text>
    <line x1={40} x2={720} y1={136} y2={136} stroke={INK} strokeWidth={6} />
    <text x={380} y={166} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={22} fill={INK}>VOL. XXI · ONE CENT · 1914 · ALL THE NEWS</text>
    <line x1={40} x2={720} y1={180} y2={180} stroke={INK} strokeWidth={3} />
    <text x={380} y={264} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={72} fill={INK}>{headline[0]}</text>
    <text x={380} y={340} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={72} fill={INK}>{headline[1]}</text>
    <text x={380} y={392} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={28} fill={INK}>{sub}</text>
    <rect x={60} y={420} width={640} height={360} fill="#d9c9a4" stroke={INK} strokeWidth={5} />
    <g>
      <clipPath id={`${id}il`}>
        <rect x={64} y={424} width={632} height={352} />
      </clipPath>
      <g clipPath={`url(#${id}il)`} filter={`url(#${id}sep)`}>{illo}</g>
      <rect x={64} y={424} width={632} height={352} fill={`url(#${id}dot)`} />
    </g>
    {[0, 1, 2].map((c) => <Lines key={c} x={60 + c * 220} y={810} w={200} n={5} gap={30} seed={c + name.length} o={0.35} />)}
  </g>
);

/* ---------------------------------------------------------------- MACCHINA DA SCRIVERE (primo piano) */
/** Macchina da scrivere del 1914 vista dall'alto-davanti: il foglio nel rullo col testo battuto (righe già scritte),
 *  il cestello dei martelletti a semicerchio (strike 0..1 = un martelletto che colpisce), i tasti tondi. Origine = centro
 *  del rullo. carriage = spostamento del carrello (px). */
export const TypewriterBig: React.FC<{lines: {text: string; n: number; size?: number; color?: string}[]; strike?: number; carriage?: number; keyDown?: number}> = ({lines, strike = 0, carriage = 0, keyDown = -1}) => {
  const r = rand(3);
  return (
    <g>
      {/* foglio */}
      <g transform={`translate(${carriage} 0)`}>
        <rect x={-430} y={-1180} width={860} height={1120} fill="#fbf5e6" stroke={OUT} strokeWidth={6} />
        <rect x={-430} y={-1180} width={860} height={1120} fill="#000" opacity={0.03} />
        {lines.map((ln, i) => {
          const size = ln.size ?? 150;
          const y = -1180 + 300 + i * (size * 1.18);
          return (
            <text key={i} x={-370} y={y} fontFamily={FONT_TYPE} fontSize={size} fill={ln.color ?? '#1a1a22'} letterSpacing={6}>
              {ln.text.slice(0, ln.n)}
            </text>
          );
        })}
        {/* rullo */}
        <rect x={-520} y={-70} width={1040} height={120} rx={58} fill="#1a1a1e" stroke={OUT} strokeWidth={8} />
        <rect x={-520} y={-60} width={1040} height={26} rx={12} fill="#4a4a54" opacity={0.7} />
        {[-1, 1].map((sd) => <circle key={sd} cx={sd * 560} cy={-10} r={56} fill="#2a2a30" stroke={OUT} strokeWidth={7} />)}
      </g>
      {/* corpo con le decorazioni dorate */}
      <path d="M -560 60 L 560 60 L 640 900 L -640 900 Z" fill="#1d1d22" stroke={OUT} strokeWidth={9} strokeLinejoin="round" />
      <path d="M -500 100 L 500 100" stroke="#c9a24a" strokeWidth={5} />
      <text x={0} y={180} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={44} fill="#c9a24a" letterSpacing={10} opacity={0.9}>STANDARD</text>
      {/* cestello dei martelletti */}
      {Array.from({length: 23}, (_, i) => {
        const a = -70 + (i / 22) * 140;
        const hit = Math.abs(i - 11) < 1 ? strike : 0;
        const rot = a * (1 - hit);
        return (
          <g key={i} transform={`translate(0 420) rotate(${rot})`}>
            <rect x={-5} y={-300 + hit * 0} width={10} height={260} fill="#8a8a94" stroke={OUT} strokeWidth={2} transform={`translate(0 ${-hit * 60})`} />
          </g>
        );
      })}
      <circle cx={0} cy={420} r={60} fill="#2a2a30" stroke={OUT} strokeWidth={6} />
      {/* tastiera */}
      {[0, 1, 2, 3].map((row) =>
        Array.from({length: 11 - row}, (_, i) => {
          const kx = -470 + row * 40 + i * 92;
          const ky = 560 + row * 92;
          const idx = row * 11 + i;
          const down = idx === keyDown ? 10 : 0;
          return (
            <g key={`${row}-${i}`} transform={`translate(${kx} ${ky + down})`}>
              <line x1={0} y1={-40} x2={0} y2={0} stroke="#5a5a64" strokeWidth={6} />
              <circle r={36} fill="#f4ecd8" stroke={OUT} strokeWidth={6} />
              <circle r={28} fill="none" stroke="#c9a24a" strokeWidth={3} />
              <text x={0} y={11} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={30} fill={INK}>{'QWERTYUIOPASDFGHJKLZXCVBNM'[(idx * 7 + Math.floor(r() * 3)) % 26]}</text>
            </g>
          );
        }),
      )}
    </g>
  );
};

/* ---------------------------------------------------------------- TIMBRI POSTALI */
/** Annullo postale: cerchio con città e data + le onde. p 0..1 (arrivo con schiacciamento), color = inchiostro. */
export const Postmark3: React.FC<{p: number; city?: string; date?: string; year?: string; color?: string; waves?: boolean}> = ({p, city = 'LEWISTON · IDA.', date = 'FEB 19', year = '1914', color = '#1d2a5a', waves = true}) => {
  if (p <= 0) return null;
  const k = clamp(p);
  return (
    <g transform={`scale(${1 + (1 - k) * 1.5})`} opacity={0.25 + 0.75 * k}>
      <circle r={210} fill="none" stroke={color} strokeWidth={20} />
      <circle r={160} fill="none" stroke={color} strokeWidth={9} />
      <text x={0} y={-95} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={40} fill={color}>{city}</text>
      <text x={0} y={20} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={84} fill={color}>{date}</text>
      <text x={0} y={110} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={62} fill={color}>{year}</text>
      {waves && [0, 1, 2, 3, 4].map((i) => <path key={i} d={`M 230 ${-110 + i * 55} q 70 -32 140 0 t 140 0 t 140 0 t 140 0`} stroke={color} strokeWidth={17} fill="none" />)}
    </g>
  );
};
