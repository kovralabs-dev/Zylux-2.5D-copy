import React from 'react';
import {staticFile} from 'remotion';
import {OUT} from './Character';
import {FONT_HAND, FONT_MARKER, FONT_PRINT} from './fonts';
import {clamp, rand, ramp} from './kit';

/* =====================================================================
 * DISEGNI PER IL PALCO 3D (Stage3D): ogni componente disegna il contenuto di un piano
 * in coordinate locali 0..w, 0..h. Stesso stile dei personaggi: contorno marrone spesso, colori pieni,
 * sfumature morbide, texture pittorica in overlay.
 * ===================================================================== */

const Paint: React.FC<{w: number; h: number; o?: number}> = ({w, h, o = 0.45}) => (
  <image href={staticFile('assets/paint.png')} x={0} y={0} width={w} height={h} preserveAspectRatio="none" style={{mixBlendMode: 'overlay'}} opacity={o} />
);

/* ---------------------------------------------------------------- PAVIMENTI E PARETI */
/** Parquet visto in pianta (piano orizzontale, rx = 90): le assi corrono in profondità. */
export const FloorWood: React.FC<{w: number; h: number; tone?: [string, string]; pool?: {x: number; y: number; r: number; color: string; o: number}}> = ({w, h, tone = ['#6a442b', '#4a2e1c'], pool}) => {
  const r = rand(9);
  return (
    <g>
      <defs>
        <radialGradient id="fwPool">
          <stop offset="0%" stopColor={pool?.color ?? '#ffe4ad'} stopOpacity={pool?.o ?? 0.5} />
          <stop offset="60%" stopColor={pool?.color ?? '#ffe4ad'} stopOpacity={(pool?.o ?? 0.5) * 0.35} />
          <stop offset="100%" stopColor={pool?.color ?? '#ffe4ad'} stopOpacity={0} />
        </radialGradient>
        <radialGradient id="fwVig" cx="50%" cy="50%" r="60%">
          <stop offset="40%" stopColor="#000" stopOpacity={0} />
          <stop offset="100%" stopColor="#000" stopOpacity={0.75} />
        </radialGradient>
      </defs>
      <rect width={w} height={h} fill={tone[0]} />
      {Array.from({length: Math.ceil(w / 110)}, (_, i) => (
        <g key={i}>
          <rect x={i * 110} y={0} width={110} height={h} fill={i % 3 === 0 ? tone[1] : 'transparent'} opacity={0.25} />
          <line x1={i * 110} x2={i * 110} y1={0} y2={h} stroke="#22140b" strokeWidth={6} opacity={0.8} />
          {Array.from({length: 4}, (_, k) => {
            const y = r() * h;
            return <line key={k} x1={i * 110} x2={i * 110 + 110} y1={y} y2={y} stroke="#22140b" strokeWidth={5} opacity={0.6} />;
          })}
        </g>
      ))}
      <Paint w={w} h={h} />
      {pool && <circle cx={pool.x} cy={pool.y} r={pool.r} fill="url(#fwPool)" />}
      <rect width={w} height={h} fill="url(#fwVig)" />
    </g>
  );
};

/** Parete con boiserie (come la stanza della guida). */
export const WallPanel: React.FC<{w: number; h: number; top?: string; bottom?: string; rail?: string; lower?: string; railY?: number}> = ({
  w, h, top = '#24463e', bottom = '#17322b', rail = '#35675a', lower = '#11261f', railY,
}) => {
  const ry = railY ?? h * 0.7;
  return (
    <g>
      <defs>
        <linearGradient id={`wall${top.slice(1)}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={bottom} />
          <stop offset="55%" stopColor={top} />
          <stop offset="100%" stopColor={bottom} />
        </linearGradient>
      </defs>
      <rect width={w} height={h} fill={`url(#wall${top.slice(1)})`} />
      <rect y={ry} width={w} height={h - ry} fill={lower} />
      <rect y={ry - 14} width={w} height={16} fill={rail} />
      <rect y={h - 30} width={w} height={30} fill="#0d0805" opacity={0.85} />
      <Paint w={w} h={h} o={0.5} />
    </g>
  );
};

/* ---------------------------------------------------------------- LUCE: lampadina appesa + cono (cartonato) */
export const HangingBulb: React.FC<{w: number; h: number; on: number; t: number; color?: string; glow?: string}> = ({w, h, on, t, color = '#ffe4ad', glow = '#ffcf73'}) => {
  const cx = w / 2;
  const by = h * 0.16;
  const sway = Math.sin(t * 1.3) * 1.5;
  return (
    <g transform={`rotate(${sway} ${cx} 0)`}>
      <defs>
        <radialGradient id={`hbGlow${glow.slice(1)}`}>
          <stop offset="0%" stopColor={color} stopOpacity={0.95} />
          <stop offset="20%" stopColor={glow} stopOpacity={0.45} />
          <stop offset="100%" stopColor={glow} stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`hbCone${glow.slice(1)}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.5} />
          <stop offset="60%" stopColor={color} stopOpacity={0.14} />
          <stop offset="100%" stopColor={color} stopOpacity={0.03} />
        </linearGradient>
        <filter id="hbBlur" x="-30%" y="-10%" width="160%" height="120%">
          <feGaussianBlur stdDeviation={18} />
        </filter>
      </defs>
      <g opacity={on} style={{mixBlendMode: 'screen'}}>
        <path d={`M ${cx - 30} ${by + 40} L ${cx + 30} ${by + 40} L ${w * 0.95} ${h} L ${w * 0.05} ${h} Z`} fill={`url(#hbCone${glow.slice(1)})`} filter="url(#hbBlur)" />
        <path d={`M ${cx - 18} ${by + 40} L ${cx + 18} ${by + 40} L ${w * 0.75} ${h} L ${w * 0.25} ${h} Z`} fill={`url(#hbCone${glow.slice(1)})`} opacity={0.5} filter="url(#hbBlur)" />
      </g>
      <line x1={cx} y1={0} x2={cx} y2={by - 40} stroke="#120b07" strokeWidth={8} />
      <rect x={cx - 24} y={by - 44} width={48} height={50} rx={7} fill="#2a1d14" stroke="#120b07" strokeWidth={5} />
      <circle cx={cx} cy={by + 20} r={280} fill={`url(#hbGlow${glow.slice(1)})`} opacity={0.8 * on} />
      <path
        d={`M ${cx - 24} ${by} Q ${cx - 50} ${by + 28} ${cx - 37} ${by + 60} Q ${cx - 22} ${by + 92} ${cx} ${by + 92} Q ${cx + 22} ${by + 92} ${cx + 37} ${by + 60} Q ${cx + 50} ${by + 28} ${cx + 24} ${by} Z`}
        fill={on > 0.05 ? '#fff6dc' : '#3a3530'}
        stroke="#120b07"
        strokeWidth={5}
      />
    </g>
  );
};

/* ---------------------------------------------------------------- SCRIVANIA, SEDIA, OGGETTI */
export const DeskFront: React.FC<{w: number; h: number; drawer?: number}> = ({w, h, drawer = 0}) => (
  <g>
    <rect x={6} y={0} width={w - 12} height={40} rx={10} fill="#8a5a36" stroke={OUT} strokeWidth={9} />
    <rect x={30} y={36} width={w - 60} height={h - 36} fill="#6b4329" stroke={OUT} strokeWidth={9} />
    <rect x={30} y={36} width={60} height={h - 36} fill="#5a3722" />
    <rect x={w - 90} y={36} width={60} height={h - 36} fill="#5a3722" />
    {/* cassetto: si apre verso la camera (più grande + ombra) */}
    <g transform={`translate(${w / 2} ${110}) scale(${1 + drawer * 0.12}) translate(${-w / 2} ${-110})`}>
      {drawer > 0 && <rect x={w * 0.28} y={74 + drawer * 20} width={w * 0.44} height={80} fill="#000" opacity={0.35} />}
      <rect x={w * 0.28} y={70} width={w * 0.44} height={84} rx={8} fill="#7a4d30" stroke={OUT} strokeWidth={8} />
      <rect x={w / 2 - 40} y={104} width={80} height={16} rx={8} fill="#d9b25c" stroke={OUT} strokeWidth={5} />
    </g>
    <Paint w={w} h={h} o={0.35} />
  </g>
);

export const DeskTop: React.FC<{w: number; h: number}> = ({w, h}) => (
  <g>
    <rect width={w} height={h} rx={14} fill="#8a5a36" stroke={OUT} strokeWidth={9} />
    {Array.from({length: 6}, (_, i) => <line key={i} x1={20} x2={w - 20} y1={30 + i * (h / 6)} y2={34 + i * (h / 6)} stroke="#6f4528" strokeWidth={4} opacity={0.6} />)}
    <Paint w={w} h={h} o={0.35} />
  </g>
);

export const ChairBack: React.FC<{w: number; h: number}> = ({w, h}) => (
  <g>
    <rect x={w * 0.12} y={0} width={w * 0.76} height={h * 0.62} rx={30} fill="#3f6d5f" stroke={OUT} strokeWidth={9} />
    <rect x={w * 0.2} y={h * 0.08} width={w * 0.6} height={h * 0.44} rx={22} fill="#4f8274" />
    <rect x={w * 0.15} y={h * 0.6} width={16} height={h * 0.4} fill="#2a1d14" />
    <rect x={w * 0.85 - 16} y={h * 0.6} width={16} height={h * 0.4} fill="#2a1d14" />
  </g>
);

/** Gomitolo rosso aggrovigliato (il problema). untangle 0..1: il filo si scioglie. */
export const YarnBall: React.FC<{w: number; h: number; t: number; untangle?: number}> = ({w, h, t, untangle = 0}) => {
  const r = rand(31);
  const cx = w / 2;
  const cy = h / 2;
  const R = Math.min(w, h) * 0.32;
  const loops = Array.from({length: 26}, () => {
    const a = r() * Math.PI * 2;
    const b = a + 1.2 + r() * 2.4;
    const rr = R * (0.4 + r() * 0.6);
    const x1 = cx + Math.cos(a) * rr;
    const y1 = cy + Math.sin(a) * rr;
    const x2 = cx + Math.cos(b) * rr;
    const y2 = cy + Math.sin(b) * rr;
    const mx = cx + (r() - 0.5) * R * 2.4;
    const my = cy + (r() - 0.5) * R * 2.4;
    return `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`;
  });
  return (
    <g opacity={1 - untangle}>
      <circle cx={cx} cy={cy} r={R} fill="#b8322a" stroke={OUT} strokeWidth={8} />
      {loops.map((d, i) => <path key={i} d={d} stroke={i % 3 ? '#e2574a' : '#8c2019'} strokeWidth={9} fill="none" strokeLinecap="round" />)}
      <path d={`M ${cx + R * 0.7} ${cy + R * 0.5} Q ${cx + R * 1.4} ${cy + R * 1.2} ${cx + R * 1.1} ${cy + R * 1.5} Q ${cx + R * 0.6} ${cy + R * 1.7} ${cx + R * 1.5} ${cy + R * 1.8}`} stroke="#d63c30" strokeWidth={9} fill="none" strokeLinecap="round" transform={`rotate(${Math.sin(t * 2) * 4} ${cx} ${cy})`} />
    </g>
  );
};

/** Timer da cucina a pomodoro: la ghiera gira fino a "5". */
export const KitchenTimer: React.FC<{w: number; h: number; turn: number}> = ({w, h, turn}) => {
  const cx = w / 2;
  const cy = h * 0.55;
  const R = Math.min(w, h) * 0.38;
  return (
    <g>
      <ellipse cx={cx} cy={cy + R * 0.95} rx={R * 0.9} ry={R * 0.2} fill="#000" opacity={0.35} />
      <path d={`M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy} L ${cx + R * 0.95} ${cy + R * 0.7} Q ${cx} ${cy + R * 1.05} ${cx - R * 0.95} ${cy + R * 0.7} Z`} fill="#e94b3c" stroke={OUT} strokeWidth={8} />
      <rect x={cx - R * 0.98} y={cy - 6} width={R * 1.96} height={R * 0.5} fill="#f6efe2" stroke={OUT} strokeWidth={7} />
      <clipPath id="timerBand">
        <rect x={cx - R * 0.98} y={cy - 6} width={R * 1.96} height={R * 0.5} />
      </clipPath>
      <g clipPath="url(#timerBand)">
      <g transform={`translate(${(1 - turn) * 280} 0)`}>
        {Array.from({length: 13}, (_, i) => {
          const x = cx + (i - 10) * 28;
          return (
            <g key={i}>
              <line x1={x} x2={x} y1={cy} y2={cy + 18} stroke={OUT} strokeWidth={4} />
              {i % 2 === 0 && <text x={x} y={cy + R * 0.42} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={26} fill={i === 10 ? '#c0392b' : OUT}>{i / 2}</text>}
            </g>
          );
        })}
      </g>
      </g>
      <path d={`M ${cx} ${cy - 10} L ${cx - 12} ${cy - 30} L ${cx + 12} ${cy - 30} Z`} fill={OUT} />
      <path d={`M ${cx - R * 0.2} ${cy - R * 0.98} q ${R * 0.2} ${-R * 0.4} ${R * 0.4} 0`} fill="#4caf50" stroke={OUT} strokeWidth={6} />
    </g>
  );
};

export const Phone: React.FC<{w: number; h: number; glow?: number}> = ({w, h, glow = 1}) => (
  <g>
    <rect x={4} y={4} width={w - 8} height={h - 8} rx={20} fill="#1c1d22" stroke={OUT} strokeWidth={7} />
    <rect x={14} y={22} width={w - 28} height={h - 50} rx={8} fill="#3b6ea8" opacity={0.4 + 0.6 * glow} />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={24} y={36 + i * 28} width={w - 48} height={16} rx={6} fill="#a8d0ff" opacity={0.6 * glow} />)}
  </g>
);

/* ---------------------------------------------------------------- IMPRONTE SUL PAVIMENTO (sentiero circolare che si disegna) */
export const FootprintCircle: React.FC<{w: number; h: number; r: number; p: number; color?: string; straighten?: number}> = ({w, h, r, p, color = '#f3d9a0', straighten = 0}) => {
  const n = 28;
  const cx = w / 2;
  const cy = h / 2;
  const prints = Array.from({length: n}, (_, i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    const side = i % 2 ? 1 : -1;
    // cerchio → linea dritta in avanti (verso l'alto del piano)
    const cxC = cx + Math.cos(a) * r;
    const cyC = cy + Math.sin(a) * r;
    const cxL = cx + side * 26;
    const cyL = cy + r - (i / n) * (h * 0.95);
    const x = cxC + (cxL - cxC) * straighten;
    const y = cyC + (cyL - cyC) * straighten;
    const rot = ((a + Math.PI / 2) * 180) / Math.PI * (1 - straighten);
    return {x, y, rot, side, show: i / n < p};
  });
  return (
    <g>
      {prints.map((f, i) =>
        f.show ? (
          <g key={i} transform={`translate(${f.x} ${f.y}) rotate(${f.rot}) translate(${f.side * 14} 0)`} opacity={0.85}>
            <ellipse cx={0} cy={-8} rx={15} ry={26} fill={color} />
            <ellipse cx={0} cy={26} rx={11} ry={13} fill={color} />
          </g>
        ) : null,
      )}
    </g>
  );
};

/* ---------------------------------------------------------------- LAMPADINA-IDEA (sprite) */
export const IdeaBulb: React.FC<{s?: number; glow?: number; rot?: number}> = ({s = 1, glow = 1, rot = 0}) => (
  <g transform={`rotate(${rot}) scale(${s})`}>
    <circle r={110} fill="url(#ideaGlow)" opacity={glow} />
    <defs>
      <radialGradient id="ideaGlow">
        <stop offset="0%" stopColor="#fff3b0" stopOpacity={0.9} />
        <stop offset="45%" stopColor="#ffd54a" stopOpacity={0.35} />
        <stop offset="100%" stopColor="#ffb300" stopOpacity={0} />
      </radialGradient>
    </defs>
    <path d="M -26 30 Q -50 6 -44 -22 Q -36 -56 0 -58 Q 36 -56 44 -22 Q 50 6 26 30 Z" fill="#ffe56b" stroke={OUT} strokeWidth={7} />
    <path d="M -14 0 L -6 18 L 0 4 L 6 18 L 14 0" stroke="#e0a100" strokeWidth={5} fill="none" strokeLinejoin="round" />
    <rect x={-22} y={30} width={44} height={22} rx={5} fill="#b7b7b7" stroke={OUT} strokeWidth={6} />
    <line x1={-20} x2={20} y1={41} y2={41} stroke={OUT} strokeWidth={4} />
    <path d="M -28 -30 Q -20 -44 -6 -46" stroke="#fffbe0" strokeWidth={8} strokeLinecap="round" fill="none" />
  </g>
);

/* ---------------------------------------------------------------- TABELLONE SEGNAPUNTI (studio di Stanford) */
export const Scoreboard: React.FC<{w: number; h: number; sit: number; walk: number; plus: number}> = ({w, h, sit, walk, plus}) => (
  <g>
    <rect x={10} y={10} width={w - 20} height={h - 20} rx={26} fill="#1e2a2f" stroke={OUT} strokeWidth={12} />
    <rect x={40} y={40} width={w - 80} height={70} rx={10} fill="#8c1515" />
    <text x={w / 2} y={92} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={48} fill="#fff4e6" letterSpacing={3}>STANFORD STUDY</text>
    {[
      {label: 'SITTING', v: sit, x: w * 0.27},
      {label: 'WALKING', v: walk, x: w * 0.73},
    ].map((c) => (
      <g key={c.label}>
        <text x={c.x} y={190} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={44} fill="#cfe6ea">{c.label}</text>
        <rect x={c.x - 120} y={215} width={240} height={170} rx={14} fill="#0e1417" stroke="#3b4a50" strokeWidth={6} />
        <text x={c.x} y={345} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={140} fill="#ffcf4a">{Math.round(c.v)}</text>
        <line x1={c.x - 120} x2={c.x + 120} y1={300} y2={300} stroke="#0e1417" strokeWidth={5} />
      </g>
    ))}
    {plus > 0 && (
      <g transform={`translate(${w * 0.73} ${h - 70}) rotate(-6) scale(${0.4 + 0.6 * plus})`} opacity={clamp(plus * 2)}>
        <rect x={-130} y={-50} width={260} height={96} rx={16} fill="#2e7d32" stroke={OUT} strokeWidth={8} />
        <text x={0} y={28} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={76} fill="#f1ffe9">+60%</text>
      </g>
    )}
  </g>
);

/* ---------------------------------------------------------------- TAPIS ROULANT (vista di 3/4, nastro che scorre) */
export const Treadmill: React.FC<{w: number; h: number; t: number}> = ({w, h, t}) => {
  const off = (t * 220) % 60;
  return (
    <g>
      <ellipse cx={w / 2} cy={h - 30} rx={w * 0.46} ry={34} fill="#000" opacity={0.4} />
      <path d={`M ${w * 0.08} ${h - 120} L ${w * 0.92} ${h - 120} L ${w * 0.96} ${h - 40} L ${w * 0.04} ${h - 40} Z`} fill="#2f3438" stroke={OUT} strokeWidth={9} strokeLinejoin="round" />
      <clipPath id="belt">
        <path d={`M ${w * 0.12} ${h - 112} L ${w * 0.88} ${h - 112} L ${w * 0.91} ${h - 56} L ${w * 0.09} ${h - 56} Z`} />
      </clipPath>
      <g clipPath="url(#belt)">
        <rect x={0} y={h - 120} width={w} height={70} fill="#15181a" />
        {Array.from({length: 30}, (_, i) => <line key={i} x1={i * 60 - off} x2={i * 60 - off - 10} y1={h - 112} y2={h - 56} stroke="#33393d" strokeWidth={6} />)}
      </g>
      <line x1={w * 0.1} y1={h - 120} x2={w * 0.16} y2={h * 0.12} stroke="#3a3f43" strokeWidth={18} strokeLinecap="round" />
      <line x1={w * 0.9} y1={h - 120} x2={w * 0.84} y2={h * 0.12} stroke="#3a3f43" strokeWidth={18} strokeLinecap="round" />
      <rect x={w * 0.14} y={h * 0.06} width={w * 0.72} height={h * 0.12} rx={18} fill="#2f3438" stroke={OUT} strokeWidth={8} />
      <rect x={w * 0.4} y={h * 0.08} width={w * 0.2} height={h * 0.07} rx={6} fill="#1b2b1b" />
      <text x={w / 2} y={h * 0.135} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={32} fill="#7dff8a">3.0 MPH</text>
    </g>
  );
};

/* ---------------------------------------------------------------- GIARDINO DI DARWIN */
export const DuskSky: React.FC<{w: number; h: number}> = ({w, h}) => (
  <g>
    <defs>
      <linearGradient id="dusk" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0%" stopColor="#0f1834" />
        <stop offset="55%" stopColor="#3a3a68" />
        <stop offset="82%" stopColor="#c97a4e" />
        <stop offset="100%" stopColor="#f2b56b" />
      </linearGradient>
    </defs>
    <rect width={w} height={h} fill="url(#dusk)" />
    {Array.from({length: 40}, (_, i) => {
      const r = rand(i + 3);
      return <circle key={i} cx={r() * w} cy={r() * h * 0.45} r={1.5 + r() * 2.5} fill="#fff" opacity={0.3 + r() * 0.5} />;
    })}
    <Paint w={w} h={h} o={0.35} />
  </g>
);

/** Prato visto in pianta con il "Sandwalk": anello di ghiaia ovale. */
export const GardenGround: React.FC<{w: number; h: number; ring: {cx: number; cy: number; rx: number; ry: number}}> = ({w, h, ring}) => {
  const r = rand(44);
  return (
    <g>
      <defs>
        <radialGradient id="lawnVig" cx="50%" cy="50%" r="60%">
          <stop offset="35%" stopColor="#000" stopOpacity={0} />
          <stop offset="100%" stopColor="#000" stopOpacity={0.7} />
        </radialGradient>
      </defs>
      <rect width={w} height={h} fill="#2c4a2a" />
      {Array.from({length: 260}, (_, i) => {
        const x = r() * w;
        const y = r() * h;
        return <path key={i} d={`M ${x} ${y} l -6 -18 M ${x + 6} ${y} l 2 -20 M ${x + 12} ${y} l 8 -16`} stroke="#3b6236" strokeWidth={4} strokeLinecap="round" />;
      })}
      <ellipse cx={ring.cx} cy={ring.cy} rx={ring.rx} ry={ring.ry} fill="none" stroke="#5a4a3c" strokeWidth={150} />
      <ellipse cx={ring.cx} cy={ring.cy} rx={ring.rx} ry={ring.ry} fill="none" stroke="#b9a68a" strokeWidth={128} />
      {Array.from({length: 900}, (_, i) => {
        const a = r() * Math.PI * 2;
        const d = (r() - 0.5) * 120;
        return <circle key={i} cx={ring.cx + Math.cos(a) * (ring.rx + d)} cy={ring.cy + Math.sin(a) * (ring.ry + d)} r={2 + r() * 4} fill={r() < 0.5 ? '#8e7b62' : '#d8c7a8'} />;
      })}
      <Paint w={w} h={h} o={0.4} />
      <rect width={w} height={h} fill="url(#lawnVig)" />
    </g>
  );
};

export const Tree: React.FC<{w: number; h: number; seed: number; dark?: number}> = ({w, h, seed, dark = 0}) => {
  const r = rand(seed);
  const blobs = Array.from({length: 7}, () => ({x: w * (0.25 + r() * 0.5), y: h * (0.12 + r() * 0.4), rr: w * (0.18 + r() * 0.14)}));
  const c1 = dark ? '#16301c' : '#24472a';
  const c2 = dark ? '#1d3b23' : '#2f5c33';
  return (
    <g>
      <path d={`M ${w * 0.46} ${h} L ${w * 0.48} ${h * 0.45} L ${w * 0.52} ${h * 0.45} L ${w * 0.55} ${h} Z`} fill="#3a2618" stroke={OUT} strokeWidth={7} />
      {blobs.map((b, i) => <circle key={i} cx={b.x} cy={b.y} r={b.rr + 8} fill={OUT} />)}
      {blobs.map((b, i) => <circle key={`f${i}`} cx={b.x} cy={b.y} r={b.rr} fill={i % 2 ? c1 : c2} />)}
    </g>
  );
};

export const Hedge: React.FC<{w: number; h: number; seed: number}> = ({w, h, seed}) => {
  const r = rand(seed);
  return (
    <g>
      <rect x={0} y={h * 0.25} width={w} height={h * 0.75} rx={40} fill="#1f3d24" stroke={OUT} strokeWidth={8} />
      {Array.from({length: Math.ceil(w / 60)}, (_, i) => <circle key={i} cx={i * 60 + 30} cy={h * 0.3 + r() * 20} r={40 + r() * 16} fill="#2a5230" />)}
    </g>
  );
};

/** Down House (stilizzata): facciata vittoriana con finestre calde. */
export const House: React.FC<{w: number; h: number}> = ({w, h}) => (
  <g>
    <rect x={w * 0.08} y={h * 0.3} width={w * 0.84} height={h * 0.7} fill="#c9c2b2" stroke={OUT} strokeWidth={10} />
    <path d={`M ${w * 0.04} ${h * 0.32} L ${w * 0.5} ${h * 0.04} L ${w * 0.96} ${h * 0.32} Z`} fill="#4a3a36" stroke={OUT} strokeWidth={10} strokeLinejoin="round" />
    <rect x={w * 0.2} y={h * 0.08} width={w * 0.07} height={h * 0.16} fill="#7a5040" stroke={OUT} strokeWidth={8} />
    {[0, 1, 2].map((r) =>
      [0, 1, 2, 3].map((c) => (
        <g key={`${r}${c}`}>
          <rect x={w * (0.16 + c * 0.19)} y={h * (0.4 + r * 0.19)} width={w * 0.1} height={h * 0.13} fill={(r + c) % 3 ? '#ffcf73' : '#3a3046'} stroke={OUT} strokeWidth={7} />
          <line x1={w * (0.21 + c * 0.19)} x2={w * (0.21 + c * 0.19)} y1={h * (0.4 + r * 0.19)} y2={h * (0.53 + r * 0.19)} stroke={OUT} strokeWidth={5} />
        </g>
      )),
    )}
    <Paint w={w} h={h} o={0.4} />
  </g>
);

/** Lampione a gas vittoriano: la "lampadina" di questa scena. */
export const GasLamp: React.FC<{w: number; h: number; t: number}> = ({w, h, t}) => {
  const fl = 0.9 + Math.sin(t * 17) * 0.05 + Math.sin(t * 7.3) * 0.05;
  return (
    <g>
      <defs>
        <radialGradient id="gasGlow">
          <stop offset="0%" stopColor="#ffe6a8" stopOpacity={0.95} />
          <stop offset="25%" stopColor="#ffb44a" stopOpacity={0.4} />
          <stop offset="100%" stopColor="#ff9a2a" stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={w / 2} cy={h * 0.12} r={w * 0.9} fill="url(#gasGlow)" opacity={fl} style={{mixBlendMode: 'screen'}} />
      <rect x={w / 2 - 12} y={h * 0.2} width={24} height={h * 0.8} fill="#1c1c20" stroke={OUT} strokeWidth={6} />
      <path d={`M ${w / 2 - 50} ${h * 0.06} L ${w / 2 + 50} ${h * 0.06} L ${w / 2 + 36} ${h * 0.2} L ${w / 2 - 36} ${h * 0.2} Z`} fill="#ffdc8a" stroke="#1c1c20" strokeWidth={9} strokeLinejoin="round" />
      <path d={`M ${w / 2 - 60} ${h * 0.06} L ${w / 2} ${h * 0.01} L ${w / 2 + 60} ${h * 0.06} Z`} fill="#1c1c20" />
      <rect x={w / 2 - 30} y={h * 0.96} width={60} height={h * 0.04} fill="#1c1c20" />
    </g>
  );
};

/** Mucchietto di pietre focaie (contapassi di Darwin): count pietre rimaste. */
export const StonePile: React.FC<{w: number; h: number; count: number}> = ({w, h, count}) => {
  const pos = [[0.5, 0.8], [0.32, 0.82], [0.68, 0.82], [0.42, 0.62], [0.6, 0.63], [0.51, 0.45]];
  return (
    <g>
      <ellipse cx={w / 2} cy={h * 0.9} rx={w * 0.38} ry={h * 0.07} fill="#000" opacity={0.35} />
      {pos.slice(0, count).map(([x, y], i) => <Stone key={i} x={w * x} y={h * y} s={w / 260} seed={i} />)}
    </g>
  );
};

export const Stone: React.FC<{x: number; y: number; s?: number; seed?: number; rot?: number}> = ({x, y, s = 1, seed = 0, rot = 0}) => {
  const r = rand(seed + 70);
  const pts = Array.from({length: 7}, (_, i) => {
    const a = (i / 7) * Math.PI * 2;
    const rr = 34 + r() * 14;
    return `${Math.cos(a) * rr * 1.2},${Math.sin(a) * rr * 0.85}`;
  });
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <polygon points={pts.join(' ')} fill="#9a9488" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
      <path d="M -18 -12 Q -4 -22 12 -14" stroke="#cfc8ba" strokeWidth={6} fill="none" strokeLinecap="round" />
    </g>
  );
};

/* ---------------------------------------------------------------- DENTRO IL CERVELLO */
export const BrainWall: React.FC<{w: number; h: number; light: number}> = ({w, h, light}) => {
  const r = rand(17);
  const folds = Array.from({length: 46}, () => {
    const x = r() * w;
    const y = r() * h;
    return `M ${x} ${y} q ${40 + r() * 60} ${-30 - r() * 50} ${90 + r() * 80} ${r() * 40 - 20} q ${30} ${40} ${-20} ${80}`;
  });
  return (
    <g>
      <defs>
        <linearGradient id="brainWall" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#4a1630" />
          <stop offset="60%" stopColor="#7a2a52" />
          <stop offset="100%" stopColor="#3a1026" />
        </linearGradient>
      </defs>
      <rect width={w} height={h} fill="url(#brainWall)" />
      {folds.map((d, i) => <path key={i} d={d} stroke="#a3416f" strokeWidth={16} fill="none" strokeLinecap="round" opacity={0.7} />)}
      <rect width={w} height={h} fill="#ffd6ec" opacity={0.18 * light} />
      <Paint w={w} h={h} o={0.4} />
    </g>
  );
};

/** Insegna al neon nel mondo (si accende con un piccolo sfarfallio). */
export const NeonSign: React.FC<{w: number; h: number; text: string; on: number; t: number; color?: string}> = ({w, h, text, on, t, color = '#7cf5ff'}) => {
  const flick = on < 1 ? on : 0.92 + Math.sin(t * 40) * 0.04;
  return (
    <g>
      <rect x={10} y={10} width={w - 20} height={h - 20} rx={24} fill="#1a0a14" stroke="#3a1a2c" strokeWidth={10} />
      <defs>
        <filter id="neonGlow" x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation={10} result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <text x={w / 2} y={h / 2 + 30} textAnchor="middle" fontFamily={FONT_MARKER} fontSize={h * 0.36} fill="none" stroke="#2a3a40" strokeWidth={10}>
        {text}
      </text>
      <text x={w / 2} y={h / 2 + 30} textAnchor="middle" fontFamily={FONT_MARKER} fontSize={h * 0.36} fill={color} opacity={flick} filter="url(#neonGlow)">
        {text}
      </text>
    </g>
  );
};

/** Cono di torcia (ricerca della "sola risposta giusta"). */
export const Beam: React.FC<{w: number; h: number; o: number}> = ({w, h, o}) => (
  <g opacity={o} style={{mixBlendMode: 'screen'}}>
    <defs>
      <linearGradient id="beamG" x1="0" x2="1">
        <stop offset="0%" stopColor="#fff4c0" stopOpacity={0.85} />
        <stop offset="100%" stopColor="#fff4c0" stopOpacity={0.1} />
      </linearGradient>
    </defs>
    <path d={`M 0 ${h / 2 - 14} L ${w} ${h * 0.12} L ${w} ${h * 0.88} L 0 ${h / 2 + 14} Z`} fill="url(#beamG)" />
  </g>
);

/** Bersaglio con cartello "1 RIGHT ANSWER". */
export const Target: React.FC<{w: number; h: number; lit: number}> = ({w, h, lit}) => (
  <g>
    {[1, 0.75, 0.5, 0.25].map((k, i) => <circle key={i} cx={w / 2} cy={h * 0.42} r={w * 0.4 * k} fill={i % 2 ? '#f5efe0' : '#c0392b'} stroke={OUT} strokeWidth={7} />)}
    <rect x={w * 0.1} y={h * 0.82} width={w * 0.8} height={h * 0.16} rx={10} fill="#f5efe0" stroke={OUT} strokeWidth={7} />
    <text x={w / 2} y={h * 0.94} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={h * 0.1} fill={OUT}>1 RIGHT ANSWER</text>
    <circle cx={w / 2} cy={h * 0.42} r={w * 0.5} fill="#fff4c0" opacity={0.25 * lit} />
  </g>
);

/** Ruota da criceto gigante (Neuro cammina e accende le luci). */
export const Wheel: React.FC<{w: number; h: number; t: number; spin: number}> = ({w, h, t, spin}) => {
  const cx = w / 2;
  const cy = h * 0.45;
  const R = Math.min(w, h) * 0.42;
  const a = spin * 360;
  return (
    <g>
      <rect x={cx - 16} y={cy} width={32} height={h - cy} fill="#4a4f55" stroke={OUT} strokeWidth={7} />
      <rect x={cx - R * 0.6} y={h - 40} width={R * 1.2} height={40} rx={10} fill="#4a4f55" stroke={OUT} strokeWidth={7} />
      <circle cx={cx} cy={cy} r={R} fill="none" stroke={OUT} strokeWidth={34} />
      <circle cx={cx} cy={cy} r={R} fill="none" stroke="#c9a35a" strokeWidth={22} />
      <g transform={`rotate(${a} ${cx} ${cy})`}>
        {Array.from({length: 12}, (_, i) => {
          const an = (i / 12) * Math.PI * 2;
          return <line key={i} x1={cx} y1={cy} x2={cx + Math.cos(an) * R} y2={cy + Math.sin(an) * R} stroke="#8a7040" strokeWidth={8} />;
        })}
      </g>
      <circle cx={cx} cy={cy} r={22} fill="#c9a35a" stroke={OUT} strokeWidth={7} />
      {t < 0 && null}
    </g>
  );
};

/** Fila di lampadine appese (si accendono una dopo l'altra). levels 0..1 per lampadina. */
export const BulbString: React.FC<{w: number; h: number; levels: number[]}> = ({w, h, levels}) => {
  const n = levels.length;
  return (
    <g>
      <path d={`M 0 20 ${Array.from({length: n}, (_, i) => `Q ${(i + 0.5) * (w / n)} ${h * 0.45} ${(i + 1) * (w / n)} 20`).join(' ')}`} stroke="#1a0f12" strokeWidth={6} fill="none" />
      {levels.map((l, i) => {
        const x = (i + 0.5) * (w / n);
        const y = h * 0.3;
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <circle r={70} fill="url(#ideaGlow)" opacity={l} />
            <path d="M -16 -6 Q -26 20 0 34 Q 26 20 16 -6 Z" fill={l > 0.2 ? '#fff0a0' : '#5a4a50'} stroke={OUT} strokeWidth={5} />
            <rect x={-10} y={-20} width={20} height={16} fill="#888" stroke={OUT} strokeWidth={4} />
          </g>
        );
      })}
    </g>
  );
};

/** Leva grande sul pannello di controllo, con etichetta "LEGS". p 0..1 = abbassata. */
export const LeverPanel: React.FC<{w: number; h: number; p: number}> = ({w, h, p}) => (
  <g>
    <rect x={20} y={h * 0.35} width={w - 40} height={h * 0.62} rx={24} fill="#3d4247" stroke={OUT} strokeWidth={10} />
    <rect x={w * 0.25} y={h * 0.42} width={w * 0.5} height={h * 0.12} rx={8} fill="#f3ead7" stroke={OUT} strokeWidth={7} />
    <text x={w / 2} y={h * 0.51} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={h * 0.08} fill={OUT}>LEGS</text>
    <text x={w * 0.2} y={h * 0.9} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={h * 0.06} fill="#e57373">OFF</text>
    <text x={w * 0.8} y={h * 0.9} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={h * 0.06} fill="#81c784">ON</text>
    <g transform={`rotate(${-50 + p * 100} ${w / 2} ${h * 0.82})`}>
      <rect x={w / 2 - 14} y={h * 0.2} width={28} height={h * 0.62} rx={12} fill="#9aa0a6" stroke={OUT} strokeWidth={7} />
      <circle cx={w / 2} cy={h * 0.2} r={w * 0.09} fill="#e53935" stroke={OUT} strokeWidth={8} />
    </g>
    <circle cx={w / 2} cy={h * 0.82} r={w * 0.08} fill="#5f6368" stroke={OUT} strokeWidth={8} />
  </g>
);

export const Stool: React.FC<{w: number; h: number}> = ({w, h}) => (
  <g>
    <ellipse cx={w / 2} cy={h * 0.15} rx={w * 0.42} ry={h * 0.1} fill="#8a5a36" stroke={OUT} strokeWidth={8} />
    <line x1={w * 0.2} y1={h * 0.2} x2={w * 0.12} y2={h} stroke={OUT} strokeWidth={12} />
    <line x1={w * 0.8} y1={h * 0.2} x2={w * 0.88} y2={h} stroke={OUT} strokeWidth={12} />
    <line x1={w / 2} y1={h * 0.22} x2={w / 2} y2={h} stroke={OUT} strokeWidth={12} />
  </g>
);

/** Pagina di libro antico (retro della pagina che si gira). */
export const BookPage: React.FC<{w: number; h: number}> = ({w, h}) => {
  const r = rand(5);
  return (
    <g>
      <defs>
        <linearGradient id="pageShade" x1="0" x2="1">
          <stop offset="0%" stopColor="#000" stopOpacity={0.35} />
          <stop offset="12%" stopColor="#000" stopOpacity={0} />
          <stop offset="90%" stopColor="#000" stopOpacity={0} />
          <stop offset="100%" stopColor="#000" stopOpacity={0.2} />
        </linearGradient>
      </defs>
      <rect width={w} height={h} fill="#efe2c4" />
      <text x={w / 2} y={h * 0.16} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize={84} fill="#5a4630">Down House, Kent</text>
      {Array.from({length: 26}, (_, i) => (
        <rect key={i} x={w * 0.1} y={h * 0.24 + i * 52} width={w * (0.6 + r() * 0.2)} height={14} rx={7} fill="#c9b48f" />
      ))}
      <Paint w={w} h={h} o={0.6} />
      <rect width={w} height={h} fill="url(#pageShade)" />
    </g>
  );
};

/** Freccia di filo rosso dritta (il gomitolo sciolto diventa la strada "in avanti"). */
export const YarnLine: React.FC<{w: number; h: number; p: number}> = ({w, h, p}) => (
  <g>
    <path d={`M ${w / 2} ${h} L ${w / 2} ${h - h * 0.92 * p}`} stroke="#d63c30" strokeWidth={22} strokeLinecap="round" />
    {p > 0.9 && <path d={`M ${w / 2 - 70} ${h * 0.16} L ${w / 2} ${h * 0.05} L ${w / 2 + 70} ${h * 0.16}`} stroke="#d63c30" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={ramp(p, 0.9, 1)} />}
  </g>
);
