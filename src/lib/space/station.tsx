import React from 'react';
import {OUT} from '../Character';
import {clamp, mix, rand} from '../kit';

/* =====================================================================
 * LA STAZIONE SPAZIALE (Short "Space Helmet"): moduli coperti di coperte termiche trapuntate, corrimano gialli,
 * antenne, pannelli solari, la stazione intera per i campi lunghi, il portello del modulo di uscita (airlock) con la
 * luce calda dentro, il cavo di sicurezza con il luccichio che lo percorre.
 * ===================================================================== */

export const RAIL = '#f2c230';

/** Parete di un modulo vista di fianco: rettangolo (x, y, w, h) con trapuntatura, ombreggiatura cilindrica, anelli. */
export const ModuleWall: React.FC<{id: string; x: number; y: number; w: number; h: number; tone?: string; dark?: number; seed?: number; quilt?: number}> = ({id, x, y, w, h, tone = '#efece4', dark = 0, seed = 2, quilt = 120}) => {
  const r = rand(seed);
  const cols = Math.ceil(w / quilt);
  const rows = Math.ceil(h / quilt);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}cyl`} x1="0" x2="0" y1="0" y2="1">
          <stop offset={0} stopColor="#9a978e" />
          <stop offset={0.18} stopColor={tone} />
          <stop offset={0.45} stopColor="#ffffff" />
          <stop offset={0.8} stopColor={tone} />
          <stop offset={1} stopColor="#8a877e" />
        </linearGradient>
      </defs>
      <rect x={x} y={y} width={w} height={h} fill={`url(#${id}cyl)`} stroke={OUT} strokeWidth={10} />
      {Array.from({length: cols * rows}, (_, i) => {
        const cx = x + (i % cols) * quilt;
        const cy = y + Math.floor(i / cols) * quilt;
        const o = 0.12 + r() * 0.1;
        return <rect key={i} x={cx + 8} y={cy + 8} width={quilt - 16} height={quilt - 16} rx={18} fill="none" stroke="#a8a49a" strokeWidth={4} opacity={o * 3} />;
      })}
      {Array.from({length: Math.ceil(w / 600)}, (_, i) => (
        <rect key={`p${i}`} x={x + 120 + i * 600} y={y + h * 0.15} width={180} height={h * 0.3} rx={10} fill="#d8d4c8" stroke="#a8a49a" strokeWidth={5} opacity={0.8} />
      ))}
      {dark > 0.01 && <rect x={x} y={y} width={w} height={h} fill="#03060c" opacity={dark} />}
    </g>
  );
};

/** Corrimano giallo (orizzontale) lungo len, con due piedini; glow = luccichio quando lo tocca il guanto. */
export const Handrail: React.FC<{x: number; y: number; len?: number; rot?: number; glow?: number; dark?: number}> = ({x, y, len = 300, rot = 0, glow = 0, dark = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    {[-len / 2 + 30, len / 2 - 30].map((fx, i) => (
      <rect key={i} x={fx - 14} y={0} width={28} height={46} fill="#c9a028" stroke={OUT} strokeWidth={7} />
    ))}
    <rect x={-len / 2} y={-20} width={len} height={34} rx={17} fill={RAIL} stroke={OUT} strokeWidth={8} />
    <rect x={-len / 2 + 16} y={-14} width={len - 32} height={8} rx={4} fill="#fff1a8" opacity={0.8} />
    {dark > 0.01 && <rect x={-len / 2 - 6} y={-26} width={len + 12} height={78} fill="#03060c" opacity={dark} />}
    {glow > 0.01 && (
      <g opacity={glow}>
        <rect x={-len / 2 - 10} y={-30} width={len + 20} height={54} rx={27} fill="none" stroke="#fff3c0" strokeWidth={10} opacity={0.6} />
        <rect x={-len / 2} y={-20} width={len} height={34} rx={17} fill={RAIL} />
      </g>
    )}
  </g>
);

/** Antenna che sporge dal modulo: base, palo a sezioni, piatto e braccetti. */
export const Antenna: React.FC<{x: number; y: number; s?: number; rot?: number; dark?: number}> = ({x, y, s = 1, rot = 0, dark = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-60} y={-40} width={120} height={50} rx={10} fill="#b7b3a8" stroke={OUT} strokeWidth={9} />
    <rect x={-22} y={-520} width={44} height={490} fill="#d9d6cc" stroke={OUT} strokeWidth={9} />
    {[-140, -260, -380].map((yy) => (
      <rect key={yy} x={-32} y={yy} width={64} height={22} rx={6} fill="#9a968c" stroke={OUT} strokeWidth={6} />
    ))}
    <line x1={0} y1={-420} x2={-150} y2={-470} stroke={OUT} strokeWidth={10} />
    <line x1={0} y1={-420} x2={150} y2={-470} stroke={OUT} strokeWidth={10} />
    <g transform="translate(0 -560)">
      <ellipse cx={0} cy={0} rx={190} ry={70} fill="#f2f0ea" stroke={OUT} strokeWidth={10} />
      <ellipse cx={0} cy={-6} rx={150} ry={46} fill="#d8d4ca" />
      <line x1={0} y1={-6} x2={0} y2={-120} stroke={OUT} strokeWidth={8} />
      <circle cx={0} cy={-124} r={14} fill="#c0392b" stroke={OUT} strokeWidth={6} />
    </g>
    {dark > 0.01 && <rect x={-200} y={-700} width={400} height={720} fill="#03060c" opacity={dark} />}
  </g>
);

/** Ala di pannelli solari (rettangolo di celle blu con bordo dorato). */
export const SolarWing: React.FC<{x: number; y: number; w: number; h: number; rot?: number; t?: number}> = ({x, y, w, h, rot = 0}) => {
  const cols = Math.max(2, Math.round(w / 60));
  const rows = Math.max(2, Math.round(h / 60));
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#c9962e" stroke={OUT} strokeWidth={Math.max(3, w / 120)} />
      <rect x={-w / 2 + w * 0.02} y={-h / 2 + h * 0.03} width={w * 0.96} height={h * 0.94} fill="#1d2f66" />
      {Array.from({length: cols - 1}, (_, i) => (
        <line key={`c${i}`} x1={-w / 2 + ((i + 1) * w) / cols} y1={-h / 2} x2={-w / 2 + ((i + 1) * w) / cols} y2={h / 2} stroke="#5d78b8" strokeWidth={Math.max(1, w / 400)} />
      ))}
      {Array.from({length: rows - 1}, (_, i) => (
        <line key={`r${i}`} x1={-w / 2} y1={-h / 2 + ((i + 1) * h) / rows} x2={w / 2} y2={-h / 2 + ((i + 1) * h) / rows} stroke="#5d78b8" strokeWidth={Math.max(1, w / 400)} />
      ))}
      <path d={`M ${-w / 2} ${-h / 2} L ${w * 0.1} ${h * 0.1}`} stroke="#9fc0ff" strokeWidth={Math.max(2, w / 80)} opacity={0.35} />
    </g>
  );
};

/** La stazione intera (campi lunghi): traliccio, moduli, otto ali di pannelli, radiatori. Centro (x, y), scala s. */
export const Station: React.FC<{x: number; y: number; s?: number; rot?: number; t?: number; dark?: number}> = ({x, y, s = 1, rot = 0, dark = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {/* traliccio */}
    <rect x={-900} y={-28} width={1800} height={56} fill="#d6d2c6" stroke={OUT} strokeWidth={8} />
    {Array.from({length: 30}, (_, i) => (
      <path key={i} d={`M ${-900 + i * 60} -28 L ${-870 + i * 60} 28 L ${-840 + i * 60} -28`} stroke="#8f8b80" strokeWidth={4} fill="none" />
    ))}
    {/* pannelli */}
    {[-1, 1].map((sd) =>
      [0, 1].map((k) => (
        <g key={`${sd}${k}`}>
          <SolarWing x={sd * (560 + k * 260)} y={-260} w={150} h={440} />
          <SolarWing x={sd * (560 + k * 260)} y={260} w={150} h={440} />
        </g>
      )),
    )}
    {/* radiatori */}
    <rect x={-300} y={40} width={90} height={300} fill="#f6f6f2" stroke={OUT} strokeWidth={6} />
    <rect x={210} y={40} width={90} height={300} fill="#f6f6f2" stroke={OUT} strokeWidth={6} />
    {/* moduli */}
    <rect x={-70} y={-360} width={140} height={720} rx={50} fill="#efece4" stroke={OUT} strokeWidth={8} />
    <rect x={-260} y={-120} width={520} height={110} rx={45} fill="#e9e6dc" stroke={OUT} strokeWidth={8} />
    <rect x={-50} y={360} width={100} height={260} rx={30} fill="#d8d4c8" stroke={OUT} strokeWidth={8} />
    <rect x={-80} y={-560} width={160} height={210} rx={40} fill="#e9e6dc" stroke={OUT} strokeWidth={8} />
    {[-300, -60, 180, 440].map((yy) => (
      <rect key={yy} x={-70} y={yy} width={140} height={14} fill="#b5b1a6" />
    ))}
    {dark > 0.01 && <rect x={-1000} y={-700} width={2000} height={1400} fill="#03060c" opacity={dark} />}
  </g>
);

/** Portello rotondo dell'airlock visto da fuori: telaio, porta che si apre (open 0..1, si gira come un'ellisse), luce
 *  calda dall'interno (glow). */
export const Hatch: React.FC<{id: string; x: number; y: number; r?: number; open?: number; glow?: number; inside?: React.ReactNode; handle?: number; warm?: boolean}> = ({id, x, y, r = 260, open = 1, glow = 1, inside, handle = 0, warm = true}) => (
  <g transform={`translate(${x} ${y})`}>
    <defs>
      <radialGradient id={`${id}warm`}>
        <stop offset={0} stopColor="#fff2c8" />
        <stop offset={0.6} stopColor="#ffc46a" />
        <stop offset={1} stopColor="#a0602a" />
      </radialGradient>
      <radialGradient id={`${id}halo`}>
        <stop offset={0} stopColor="#ffd890" stopOpacity={0.7} />
        <stop offset={1} stopColor="#ffd890" stopOpacity={0} />
      </radialGradient>
      <clipPath id={`${id}hole`}>
        <circle r={r * 0.82} />
      </clipPath>
    </defs>
    <circle r={r * 2.6} fill={`url(#${id}halo)`} opacity={glow} />
    <circle r={r} fill="#cfcbc0" stroke={OUT} strokeWidth={12} />
    <circle r={r * 0.9} fill="#a9a59a" stroke={OUT} strokeWidth={8} />
    <circle r={r * 0.82} fill={warm ? `url(#${id}warm)` : '#03050b'} opacity={warm ? 0.35 + glow * 0.65 : 1} />
    <g clipPath={`url(#${id}hole)`}>{inside}</g>
    {Array.from({length: 12}, (_, i) => (
      <circle key={i} cx={Math.cos((i / 12) * 6.283) * r * 0.95} cy={Math.sin((i / 12) * 6.283) * r * 0.95} r={8} fill="#7d7a70" />
    ))}
    {/* porta: ruota sul cardine a sinistra (open 1 = aperta, si vede di taglio) */}
    {open < 0.99 && (
      <g transform={`translate(${-r * 0.82} 0) scale(${Math.max(0.04, 1 - open)} 1) translate(${r * 0.82} 0)`}>
        <circle r={r * 0.84} fill="#dedad0" stroke={OUT} strokeWidth={10} />
        <circle r={r * 0.6} fill="none" stroke="#b5b1a6" strokeWidth={8} />
        <rect x={-r * 0.36} y={-20} width={r * 0.72} height={40} rx={20} fill="#7d8796" stroke={OUT} strokeWidth={7} transform={`rotate(${handle})`} />
        <circle r={30} fill="#5f6f88" stroke={OUT} strokeWidth={7} />
      </g>
    )}
  </g>
);

/** Cavo di sicurezza: curva da (x1, y1) a (x2, y2) con una pancia laterale (sag); tight 0..1 lo tende; glint 0..1 =
 *  luccichio che corre lungo il cavo. */
export const Tether: React.FC<{x1: number; y1: number; x2: number; y2: number; sag?: number; tight?: number; glint?: number; w?: number; dark?: number}> = ({x1, y1, x2, y2, sag = 160, tight = 0, glint = -1, w = 10, dark = 0}) => {
  const k = sag * (1 - clamp(tight));
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const L = Math.hypot(x2 - x1, y2 - y1) || 1;
  const nx = -(y2 - y1) / L;
  const ny = (x2 - x1) / L;
  const cx = mx + nx * k;
  const cy = my + ny * k;
  const d = `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;
  const g = clamp(glint);
  const gp = {x: (1 - g) * (1 - g) * x1 + 2 * (1 - g) * g * cx + g * g * x2, y: (1 - g) * (1 - g) * y1 + 2 * (1 - g) * g * cy + g * g * y2};
  return (
    <g>
      <path d={d} stroke={OUT} strokeWidth={w + 8} fill="none" strokeLinecap="round" />
      <path d={d} stroke={mix(0, 1, dark) > 0.5 ? '#5a6272' : '#c8cdd6'} strokeWidth={w} fill="none" strokeLinecap="round" />
      <path d={d} stroke="#ffffff" strokeWidth={w * 0.3} fill="none" strokeLinecap="round" opacity={0.5 * (1 - dark)} strokeDasharray="30 50" />
      {glint >= 0 && glint <= 1 && (
        <g>
          <circle cx={gp.x} cy={gp.y} r={w * 5} fill="#fff6d8" opacity={0.35} />
          <circle cx={gp.x} cy={gp.y} r={w * 1.6} fill="#ffffff" />
          <path d={`M ${gp.x - w * 6} ${gp.y} L ${gp.x + w * 6} ${gp.y} M ${gp.x} ${gp.y - w * 6} L ${gp.x} ${gp.y + w * 6}`} stroke="#ffffff" strokeWidth={3} />
        </g>
      )}
    </g>
  );
};
