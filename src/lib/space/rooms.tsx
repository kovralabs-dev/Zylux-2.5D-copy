import React from 'react';
import {OUT} from '../Character';
import {clamp, mix, rand} from '../kit';
import {Earth, Stars} from './sky';
import {Station} from './station';

/* =====================================================================
 * INTERNI (Short "Space Helmet"): la sala di controllo missione (muro di schermi, cartello rosso che lampeggia,
 * consolle, lampada da tavolo calda), il modulo della stazione visto in lunghezza (tunnel a pannelli, corrimano,
 * cavi, laptop, oblò con la Terra), l'airlock (camera piccola, portello interno, luce calda), il manometro.
 * ===================================================================== */

/** Schermo con cornice (contenuto in coordinate locali 0..w, 0..h). */
const Screen: React.FC<{x: number; y: number; w: number; h: number; children?: React.ReactNode; glow?: string}> = ({x, y, w, h, children, glow = '#3a7bd5'}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-14} y={-14} width={w + 28} height={h + 28} rx={10} fill="#1b2230" stroke={OUT} strokeWidth={9} />
    <rect x={0} y={0} width={w} height={h} fill="#06101f" />
    <svg x={0} y={0} width={w} height={h} overflow="hidden">
      {children}
    </svg>
    <rect x={0} y={0} width={w} height={h} fill={glow} opacity={0.08} />
  </g>
);

/** Mappa del mondo stilizzata con la traccia a sinusoide della stazione e il puntino che lampeggia. */
const TrackMap: React.FC<{w: number; h: number; t: number}> = ({w, h, t}) => {
  const r = rand(9);
  const pts = Array.from({length: 60}, (_, i) => `${(i / 59) * w},${h / 2 + Math.sin((i / 59) * Math.PI * 2.4 + 0.6) * h * 0.32}`).join(' ');
  const u = ((t * 0.02) % 1) * 0.3 + 0.35;
  const dot = {x: u * w, y: h / 2 + Math.sin(u * Math.PI * 2.4 + 0.6) * h * 0.32};
  return (
    <g>
      <rect width={w} height={h} fill="#0a2240" />
      {Array.from({length: 12}, (_, i) => (
        <ellipse key={i} cx={r() * w} cy={h * 0.2 + r() * h * 0.6} rx={30 + r() * 90} ry={14 + r() * 40} fill="#1f5a5a" opacity={0.9} />
      ))}
      {Array.from({length: 8}, (_, i) => (
        <line key={i} x1={(i / 8) * w} y1={0} x2={(i / 8) * w} y2={h} stroke="#1c3c66" strokeWidth={2} />
      ))}
      <polyline points={pts} fill="none" stroke="#ffd34a" strokeWidth={4} strokeDasharray="12 8" />
      <circle cx={dot.x} cy={dot.y} r={12 + Math.sin(t * 8) * 3} fill="#ffffff" />
      <circle cx={dot.x} cy={dot.y} r={26} fill="none" stroke="#ffffff" strokeWidth={3} opacity={0.6} />
    </g>
  );
};

/** Grafico di telemetria che scorre. */
const Graph: React.FC<{w: number; h: number; t: number; seed: number; color: string}> = ({w, h, t, seed, color}) => {
  const pts = Array.from({length: 40}, (_, i) => {
    const x = (i / 39) * w;
    const v = Math.sin(i * 0.5 + t * 3 + seed) * 0.25 + Math.sin(i * 1.3 - t * 2 + seed * 2) * 0.15;
    return `${x},${h / 2 + v * h}`;
  }).join(' ');
  return (
    <g>
      {Array.from({length: 4}, (_, i) => (
        <line key={i} x1={0} y1={(h * (i + 1)) / 5} x2={w} y2={(h * (i + 1)) / 5} stroke="#123050" strokeWidth={2} />
      ))}
      <polyline points={pts} fill="none" stroke={color} strokeWidth={4} />
    </g>
  );
};

/** Sala di controllo missione. sign 0..1 = cartello rosso acceso (lampeggia con t). Le consolle stanno a frontY. */
export const MissionControl: React.FC<{id: string; t: number; sign?: number; frontY?: number; part?: 'all' | 'back' | 'front'}> = ({id, t, sign = 0, frontY = 1180, part = 'all'}) => {
  const blink = sign > 0 ? (Math.sin(t * 9) > -0.2 ? 1 : 0.35) * sign : 0;
  const front = (
    <g>
      <rect x={-400} y={frontY} width={1880} height={900} fill="#2c3445" stroke={OUT} strokeWidth={10} />
      <rect x={-400} y={frontY} width={1880} height={40} fill="#4a5468" />
      {[-120, 300, 760].map((cx, i) => (
        <g key={i} transform={`translate(${cx} ${frontY - 150})`}>
          <rect x={0} y={0} width={200} height={150} rx={8} fill="#1b2230" stroke={OUT} strokeWidth={8} />
          <rect x={14} y={14} width={172} height={110} fill="#081a12" />
          {Array.from({length: 5}, (_, k) => (
            <rect key={k} x={24} y={26 + k * 19} width={40 + ((k * 37 + i * 13 + Math.floor(t * 4)) % 100)} height={8} fill="#5dffb0" opacity={0.7} />
          ))}
        </g>
      ))}
    </g>
  );
  if (part === 'front') return front;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}wall`} x1="0" x2="0" y1="0" y2="1">
          <stop offset={0} stopColor="#0c1424" />
          <stop offset={1} stopColor="#1a2438" />
        </linearGradient>
        <radialGradient id={`${id}lamp`} cx="0.5" cy="0" r="1">
          <stop offset={0} stopColor="#ffd890" stopOpacity={0.55} />
          <stop offset={1} stopColor="#ffd890" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={-600} y={-400} width={2280} height={2800} fill={`url(#${id}wall)`} />
      {/* muro di schermi */}
      <Screen x={-260} y={160} w={480} h={300} glow="#2a8a6a">
        <Graph w={480} h={300} t={t} seed={1} color="#5dffb0" />
      </Screen>
      <Screen x={290} y={120} w={500} h={340}>
        <TrackMap w={500} h={340} t={t} />
      </Screen>
      <Screen x={860} y={160} w={480} h={300}>
        <rect width={480} height={300} fill="#020610" />
        <Stars seed={4} n={40} area={[0, 0, 480, 300]} t={t} />
        <Earth id={`${id}e`} cx={240} cy={1500} r={1300} t={t} spread={20} />
        <Station x={240} y={110} s={0.08} rot={-12} />
      </Screen>
      {/* cartello */}
      <g transform="translate(540 600)">
        <rect x={-300} y={-62} width={600} height={124} rx={14} fill="#1a0a0a" stroke={OUT} strokeWidth={10} />
        <rect x={-284} y={-46} width={568} height={92} rx={8} fill={blink > 0.5 ? '#e0352b' : '#4a1410'} />
        <text x={0} y={18} textAnchor="middle" fontFamily="Oswald, sans-serif" fontWeight={700} fontSize={56} letterSpacing={3} fill={blink > 0.5 ? '#fff4f0' : '#8a3a30'}>
          EVA TERMINATED
        </text>
        {blink > 0.5 && <rect x={-330} y={-92} width={660} height={184} rx={30} fill="#ff4a3a" opacity={0.18} />}
      </g>
      {/* lampada da tavolo (luce calda) */}
      <ellipse cx={180} cy={frontY - 10} rx={420} ry={260} fill={`url(#${id}lamp)`} />
      {part === 'all' && front}
    </g>
  );
};

/** Cuffia con microfono (sulla testa di Character: onHead, centro 0,0, raggio 165). */
export const Headset: React.FC<{talk?: number}> = ({talk = 0}) => (
  <g>
    <path d="M -160 -20 Q -170 -190 0 -192 Q 170 -190 160 -20" stroke={OUT} strokeWidth={22} fill="none" />
    <path d="M -160 -20 Q -170 -190 0 -192 Q 170 -190 160 -20" stroke="#3a4250" strokeWidth={12} fill="none" />
    <rect x={-184} y={-60} width={40} height={90} rx={16} fill="#2a303c" stroke={OUT} strokeWidth={8} />
    <rect x={144} y={-60} width={40} height={90} rx={16} fill="#2a303c" stroke={OUT} strokeWidth={8} />
    <path d="M -164 20 Q -150 110 -50 112" stroke={OUT} strokeWidth={10} fill="none" />
    <ellipse cx={-44} cy={112} rx={18} ry={14} fill="#1b1f28" stroke={OUT} strokeWidth={6} />
    {talk > 0.05 && <circle cx={-44} cy={112} r={24 + talk * 10} fill="none" stroke="#7dff9e" strokeWidth={3} opacity={0.6} />}
  </g>
);

/** Modulo della stazione visto in lunghezza (tunnel): anelli di pannelli che si stringono verso il fondo (vx, vy),
 *  corrimano, cavi, laptop, oblò con la Terra. */
export const ModuleInterior: React.FC<{id: string; t: number; vx?: number; vy?: number; warm?: number}> = ({id, t, vx = 540, vy = 760, warm = 0.5}) => {
  const rings = [1, 0.74, 0.55, 0.41, 0.3, 0.22];
  const W = 1500;
  const H = 1900;
  return (
    <g>
      <defs>
        <radialGradient id={`${id}end`} cx={vx} cy={vy} r={420} gradientUnits="userSpaceOnUse">
          <stop offset={0} stopColor="#fff4dc" />
          <stop offset={1} stopColor="#c8c2b2" />
        </radialGradient>
        <radialGradient id={`${id}warm`} cx={vx} cy={vy - 300} r={900} gradientUnits="userSpaceOnUse">
          <stop offset={0} stopColor="#ffe2a8" stopOpacity={0.5 * warm} />
          <stop offset={1} stopColor="#ffe2a8" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={-600} y={-400} width={2280} height={2800} fill="#cfc9ba" />
      {rings.map((k, i) => {
        const w = W * k;
        const h = H * k;
        const shade = mix(0.9, 0.62, i / rings.length);
        const c = Math.round(255 * shade);
        return (
          <g key={i}>
            <rect x={vx - w / 2} y={vy - h / 2} width={w} height={h} rx={140 * k} fill={`rgb(${c},${c - 6},${c - 18})`} stroke={OUT} strokeWidth={Math.max(3, 9 * k)} />
            {/* pannelli */}
            {[-1, 1].map((sd) => (
              <g key={sd}>
                <rect x={vx + sd * w * 0.36 - (sd < 0 ? w * 0.1 : 0)} y={vy - h * 0.3} width={w * 0.1} height={h * 0.24} rx={8 * k} fill="#e8e3d6" stroke="#9a9484" strokeWidth={3 * k} />
                <rect x={vx + sd * w * 0.36 - (sd < 0 ? w * 0.1 : 0)} y={vy + h * 0.05} width={w * 0.1} height={h * 0.24} rx={8 * k} fill="#e8e3d6" stroke="#9a9484" strokeWidth={3 * k} />
              </g>
            ))}
            {/* corrimano blu */}
            <rect x={vx - w * 0.2} y={vy - h * 0.44} width={w * 0.4} height={Math.max(4, 16 * k)} rx={8 * k} fill="#4a7ac8" stroke={OUT} strokeWidth={Math.max(2, 5 * k)} />
          </g>
        );
      })}
      <rect x={vx - 150} y={vy - 190} width={300} height={380} rx={40} fill={`url(#${id}end)`} stroke={OUT} strokeWidth={4} />
      {/* cavi e borse */}
      <path d={`M ${vx - 700} ${vy - 600} Q ${vx - 520} ${vy - 300} ${vx - 640} ${vy + 100}`} stroke="#3a4a6a" strokeWidth={14} fill="none" />
      <path d={`M ${vx + 680} ${vy - 500} Q ${vx + 560} ${vy - 200} ${vx + 660} ${vy + 260}`} stroke="#b83a3a" strokeWidth={12} fill="none" />
      <rect x={vx + 430} y={vy + 240} width={150} height={110} rx={16} fill="#6a7a5a" stroke={OUT} strokeWidth={7} />
      <rect x={vx - 600} y={vy + 260} width={130} height={130} rx={16} fill="#8a6a4a" stroke={OUT} strokeWidth={7} />
      <rect x={-600} y={-400} width={2280} height={2800} fill={`url(#${id}warm)`} />
    </g>
  );
};

/** Laptop aperto (coordinate: base al centro). */
export const Laptop: React.FC<{x: number; y: number; s?: number; t: number; text?: string}> = ({x, y, s = 1, t, text = 'EV2 COMM'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -150 -10 L -130 -190 L 130 -190 L 150 -10 Z" fill="#2a2e36" stroke={OUT} strokeWidth={8} />
    <rect x={-116} y={-176} width={232} height={150} fill="#0b1a2a" />
    <text x={0} y={-120} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={26} fill="#7dff9e">
      {text}
    </text>
    <rect x={-90} y={-92} width={Math.abs(Math.sin(t * 6)) * 180} height={14} fill="#ff6a4a" />
    <rect x={-170} y={-12} width={340} height={30} rx={8} fill="#3a3f4a" stroke={OUT} strokeWidth={8} />
  </g>
);

/** Interno dell'airlock: camera stretta e calda, con il portello rotondo verso l'esterno al centro (hx, hy). */
export const AirlockRoom: React.FC<{id: string; t: number; hx?: number; hy?: number; light?: number}> = ({id, t, hx = 540, hy = 760, light = 1}) => (
  <g>
    <defs>
      <radialGradient id={`${id}al`} cx={hx} cy={hy - 400} r={1200} gradientUnits="userSpaceOnUse">
        <stop offset={0} stopColor="#f6e2b8" />
        <stop offset={0.6} stopColor="#b9a888" />
        <stop offset={1} stopColor="#5a5040" />
      </radialGradient>
    </defs>
    <rect x={-600} y={-400} width={2280} height={2800} fill={`url(#${id}al)`} opacity={0.4 + light * 0.6} />
    {[1, 0.78].map((k, i) => (
      <rect key={i} x={hx - 760 * k} y={hy - 900 * k} width={1520 * k} height={1800 * k} rx={160 * k} fill="none" stroke="#7a6e5a" strokeWidth={14 * k} opacity={0.7} />
    ))}
    {/* lampada in alto */}
    <rect x={hx - 180} y={hy - 760} width={360} height={46} rx={20} fill="#fff6dc" stroke={OUT} strokeWidth={8} />
    <ellipse cx={hx} cy={hy - 700} rx={520} ry={160} fill="#fff1c8" opacity={0.25 * light} />
    {/* tubi, pannello con le lucine */}
    <rect x={hx - 640} y={hy - 300} width={120} height={520} rx={18} fill="#d8d0bc" stroke={OUT} strokeWidth={8} />
    {[0, 1, 2, 3].map((k) => (
      <circle key={k} cx={hx - 580} cy={hy - 240 + k * 100} r={16} fill={k === 0 ? (Math.sin(t * 6) > 0 ? '#ff5a4a' : '#6a2a2a') : '#5dffb0'} stroke={OUT} strokeWidth={5} />
    ))}
    <path d={`M ${hx + 620} ${hy - 600} L ${hx + 620} ${hy + 700}`} stroke="#9a9078" strokeWidth={30} />
    <path d={`M ${hx + 680} ${hy - 600} L ${hx + 680} ${hy + 700}`} stroke="#7a705a" strokeWidth={22} />
  </g>
);

/** Manometro dell'airlock: 0..15 PSI, zona verde attorno a 14,7; needle = PSI. */
export const Gauge: React.FC<{id: string; x: number; y: number; r?: number; psi: number; t: number; green?: number}> = ({id, x, y, r = 300, psi, t, green = 0}) => {
  const A0 = -225;
  const A1 = 45;
  const ang = (v: number) => mix(A0, A1, clamp(v / 15));
  const jitter = Math.sin(t * 40) * 0.08;
  const na = ang(psi + jitter);
  const pt = (a: number, rr: number) => ({x: Math.cos((a * Math.PI) / 180) * rr, y: Math.sin((a * Math.PI) / 180) * rr});
  const arc = (a: number, b: number, rr: number) => {
    const p = pt(a, rr);
    const q = pt(b, rr);
    return `M ${p.x} ${p.y} A ${rr} ${rr} 0 ${b - a > 180 ? 1 : 0} 1 ${q.x} ${q.y}`;
  };
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <radialGradient id={`${id}face`} cx="0.45" cy="0.35" r="0.8">
          <stop offset={0} stopColor="#fffdf6" />
          <stop offset={1} stopColor="#d9d2c0" />
        </radialGradient>
      </defs>
      <circle r={r * 1.14} fill="#8c8a84" stroke={OUT} strokeWidth={12} />
      <circle r={r * 1.04} fill="#c9c6bc" />
      <circle r={r} fill={`url(#${id}face)`} stroke={OUT} strokeWidth={8} />
      <path d={arc(ang(13.6), ang(15), r * 0.82)} stroke="#2fbf6a" strokeWidth={r * 0.1} fill="none" />
      <path d={arc(ang(0), ang(4), r * 0.82)} stroke="#d0392b" strokeWidth={r * 0.1} fill="none" />
      {Array.from({length: 16}, (_, i) => {
        const a = ang(i);
        const p1 = pt(a, r * 0.9);
        const p2 = pt(a, r * (i % 5 === 0 ? 0.7 : 0.78));
        const lp = pt(a, r * 0.56);
        return (
          <g key={i}>
            <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={OUT} strokeWidth={i % 5 === 0 ? 9 : 5} strokeLinecap="round" />
            {i % 5 === 0 && (
              <text x={lp.x} y={lp.y + r * 0.06} textAnchor="middle" fontFamily="Oswald, sans-serif" fontWeight={700} fontSize={r * 0.17} fill={OUT}>
                {i}
              </text>
            )}
          </g>
        );
      })}
      <text x={0} y={r * 0.42} textAnchor="middle" fontFamily="Oswald, sans-serif" fontWeight={700} fontSize={r * 0.15} letterSpacing={4} fill={OUT}>
        PSI
      </text>
      <g transform={`rotate(${na})`}>
        <path d={`M ${-r * 0.16} -10 L ${r * 0.86} -3 L ${r * 0.86} 3 L ${-r * 0.16} 10 Z`} fill="#c0392b" stroke={OUT} strokeWidth={5} />
      </g>
      <circle r={r * 0.09} fill="#3a3a3a" stroke={OUT} strokeWidth={6} />
      {green > 0.01 && <circle r={r * 1.18} fill="none" stroke="#5dffb0" strokeWidth={14} opacity={green * 0.8} />}
      <path d={`M ${-r * 0.7} ${-r * 0.5} Q ${-r * 0.3} ${-r * 0.92} ${r * 0.3} ${-r * 0.9}`} stroke="#ffffff" strokeWidth={r * 0.06} strokeLinecap="round" fill="none" opacity={0.6} />
    </g>
  );
};
