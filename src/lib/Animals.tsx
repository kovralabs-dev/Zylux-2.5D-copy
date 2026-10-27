import React from 'react';
import {OUT} from './Character';

/* =====================================================================
 * ANIMALI nello stile della guida (contorno marrone spesso, colori pieni, occhi a puntino, sopracciglia).
 * Origine = a terra sotto il centro del corpo; y verso l'alto negativo. Vista di profilo, muso verso destra
 * (usa scale(-1 1) per girarli).
 *
 * Camminata vera (feedback dell'utente): ogni zampa alterna APPOGGIO (piede fermo a terra mentre il corpo
 * avanza) e SLANCIO (piede sollevato che torna avanti). Per non far "pattinare" i piedi il corpo deve
 * avanzare a velocità = 2 × passo × frequenza (vedi trotX).
 * ===================================================================== */

/** Posizione del piede rispetto all'anca: fase 0..1, passo L, sollevamento lift. */
export const footAt = (phase: number, L: number, lift: number) => {
  const p = ((phase % 1) + 1) % 1;
  if (p < 0.5) return {x: L / 2 - (p / 0.5) * L, y: 0};
  const q = (p - 0.5) / 0.5;
  return {x: -L / 2 + q * L, y: -lift * Math.sin(Math.PI * q)};
};

/** Spostamento del corpo in avanti per un trotto a frequenza f (cicli/s) e passo L: piedi fermi a terra. */
export const trotX = (seconds: number, f: number, L: number) => seconds * 2 * L * f;

export type PigExpr = 'neutral' | 'worried' | 'surprised' | 'happy' | 'sly' | 'scared';

/** Il maiale (protagonista della storia di Falaise). phase = fase del trotto (undefined = fermo). */
/** Colori del maiale: rosa (Falaise) o nero di razza Berkshire (il maiale di San Juan, 1859) con muso rosa. */
const PIG_COLS = {
  pink: {body: '#f6aabd', hi: '#ffc6d3', ear: '#f08aa3', snout: '#f08aa3', brow: '#8a3a50', cheek: '#ff8c8c'},
  black: {body: '#3c3438', hi: '#5c5258', ear: '#2c2629', snout: '#f2b3b8', brow: '#1a1416', cheek: '#e07a8a'},
};

/** chew = 0..1 il maiale mastica (mandibola e guance che vanno su e giù). */
export const Pig: React.FC<{expr?: PigExpr; phase?: number; clothes?: number; look?: number; sweat?: boolean; tilt?: number; fur?: 'pink' | 'black'; chew?: number; t?: number}> = ({expr = 'neutral', phase, clothes = 0, look = 0, sweat, tilt = 0, fur = 'pink', chew = 0, t = 0}) => {
  const P = PIG_COLS[fur];
  const jaw = chew > 0 ? Math.abs(Math.sin(t * 9)) * 10 * chew : 0;
  // vestiti a strati (1 giacca con maniche, 2 + calzoni, 3 + cappello con piuma)
  const L = 64;
  const moving = phase !== undefined;
  const bob = moving ? -Math.abs(Math.sin(phase * Math.PI * 2)) * 6 : 0;
  const legs = [
    {hx: 95, off: 0, near: true},
    {hx: 125, off: 0.5, near: false},
    {hx: -95, off: 0.5, near: true},
    {hx: -65, off: 0, near: false},
  ];
  const leg = (l: (typeof legs)[0]) => {
    const f = moving ? footAt((phase ?? 0) + l.off, L, 26) : {x: 0, y: 0};
    const fx = l.hx + f.x;
    const kx = (l.hx + fx) / 2 + (l.hx > 0 ? 10 : -10);
    const hy = -85 + bob;
    const ky = -42 + f.y / 2;
    const leg = <path d={`M ${l.hx} ${hy} Q ${kx} ${ky} ${fx} ${f.y}`} stroke={l.near ? OUT : '#5a3426'} strokeWidth={13} strokeLinecap="round" fill="none" />;
    if (clothes < (l.hx > 0 ? 1 : 2)) return <g key={l.hx}>{leg}</g>;
    // maniche della giacca (zampe davanti) e calzoni (zampe dietro): metà alta della zampa
    const mx = 0.25 * l.hx + 0.5 * kx + 0.25 * fx;
    const my = 0.25 * hy + 0.5 * ky + 0.25 * f.y;
    const col = l.hx > 0 ? (l.near ? '#2f5d8c' : '#24476b') : l.near ? '#7a4a2a' : '#5e3820';
    return (
      <g key={l.hx}>
        {leg}
        <path d={`M ${l.hx} ${hy - 20} L ${mx} ${my}`} stroke={OUT} strokeWidth={40} strokeLinecap="round" />
        <path d={`M ${l.hx} ${hy - 20} L ${mx} ${my}`} stroke={col} strokeWidth={28} strokeLinecap="round" />
      </g>
    );
  };
  const brow = {neutral: [0, 0], worried: [-6, -14], surprised: [-18, 0], happy: [-8, 0], sly: [-4, 12], scared: [-10, -18]}[expr];
  const eye =
    expr === 'surprised' || expr === 'scared' ? (
      <g>
        <circle cx={178} cy={-236} r={18} fill="#fff" stroke={OUT} strokeWidth={5} />
        <circle cx={181 + look * 4} cy={-235} r={8} fill="#1a0f0a" />
      </g>
    ) : expr === 'happy' ? (
      <path d="M 164 -232 Q 178 -246 192 -232" stroke={fur === 'black' ? '#fffaf0' : '#1a0f0a'} strokeWidth={7} fill="none" strokeLinecap="round" />
    ) : fur === 'black' ? (
      <g>
        <circle cx={180} cy={-234} r={17} fill="#fffaf0" stroke={OUT} strokeWidth={4} />
        <circle cx={182 + look * 5} cy={-233} r={9} fill="#1a0f0a" />
        <circle cx={185 + look * 5} cy={-237} r={3} fill="#ffffff" />
      </g>
    ) : (
      <circle cx={180 + look * 5} cy={-234} r={11} fill="#1a0f0a" />
    );
  return (
    <g>
      <ellipse cx={0} cy={4} rx={170} ry={22} fill="#000" opacity={0.3} />
      {legs.filter((l) => !l.near).map(leg)}
      <g transform={`translate(0 ${bob}) rotate(${tilt} 0 -150)`}>
        {/* coda a ricciolo */}
        <path d="M -150 -170 q -40 -10 -36 -40 q 6 -24 26 -12 q 14 12 -6 22" stroke={OUT} strokeWidth={9} fill="none" strokeLinecap="round" />
        <ellipse cx={0} cy={-155} rx={158} ry={98} fill={P.body} stroke={OUT} strokeWidth={10} />
        <ellipse cx={-20} cy={-180} rx={110} ry={50} fill={P.hi} opacity={0.6} />
        {clothes >= 1 && (
          <g>
            <path d="M -60 -246 Q 40 -262 120 -230 L 130 -90 Q 30 -60 -70 -80 Z" fill="#2f5d8c" stroke={OUT} strokeWidth={9} strokeLinejoin="round" />
            {[-200, -165, -130].map((y) => <circle key={y} cx={110} cy={y} r={7} fill="#d4a72c" />)}
            <path d="M 70 -236 L 98 -200 L 120 -232" fill="#fffaf0" stroke={OUT} strokeWidth={5} />
          </g>
        )}
        {/* testa */}
        <g transform="translate(0 0)">
          <path d="M 120 -290 L 132 -340 L 165 -300 Z" fill={P.ear} stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
          <circle cx={165} cy={-215 + jaw * 0.3} r={98} fill={P.body} stroke={OUT} strokeWidth={10} />
          <path d="M 196 -300 L 222 -342 L 236 -290 Z" fill={P.ear} stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
          <circle cx={150} cy={-180 + jaw * 0.5} r={22} fill={P.cheek} opacity={0.35} />
          <ellipse cx={252} cy={-200 + jaw * 0.2} rx={36} ry={30} fill={P.snout} stroke={OUT} strokeWidth={8} />
          <ellipse cx={244} cy={-202} rx={6} ry={10} fill="#5a2a2a" />
          <ellipse cx={262} cy={-202} rx={6} ry={10} fill="#5a2a2a" />
          {eye}
          <path d={`M 150 ${-266 + brow[0] - brow[1] / 2} Q 175 ${-276 + brow[0]} 202 ${-266 + brow[0] + brow[1] / 2}`} stroke={P.brow} strokeWidth={13} strokeLinecap="round" fill="none" />
          {expr === 'happy' || expr === 'sly' ? (
            <path d="M 196 -160 Q 222 -146 244 -164" stroke={OUT} strokeWidth={7} fill="none" strokeLinecap="round" />
          ) : expr === 'surprised' || expr === 'scared' ? (
            <ellipse cx={222} cy={-155} rx={13} ry={11} fill="#6b2a1c" stroke={OUT} strokeWidth={5} />
          ) : (
            <path d={`M 200 ${-158 + jaw} Q 222 ${(expr === 'worried' ? -166 : -150) + jaw * 1.4} 242 ${-158 + jaw}`} stroke={OUT} strokeWidth={7} fill="none" strokeLinecap="round" />
          )}
          {(sweat || expr === 'worried' || expr === 'scared') && <path d="M 112 -262 Q 124 -238 118 -226 Q 110 -214 100 -224 Q 96 -236 112 -262 Z" fill="#8fd3ff" stroke={OUT} strokeWidth={4} />}
          {clothes >= 3 && (
            <g>
              <ellipse cx={168} cy={-300} rx={86} ry={14} fill="#1a1414" stroke={OUT} strokeWidth={6} />
              <path d="M 118 -302 L 128 -352 Q 168 -372 208 -352 L 218 -302 Z" fill="#1a1414" stroke={OUT} strokeWidth={6} />
              <path d="M 200 -350 Q 250 -400 262 -380" stroke="#c0392b" strokeWidth={9} fill="none" strokeLinecap="round" />
            </g>
          )}
        </g>
      </g>
      {legs.filter((l) => l.near).map(leg)}
    </g>
  );
};

/** Ratto (di profilo, muso a destra). phase = fase della corsetta. */
export const Rat: React.FC<{phase?: number; look?: number; color?: string}> = ({phase, look = 0, color = '#8d8d96'}) => {
  const b = phase !== undefined ? -Math.abs(Math.sin(phase * Math.PI * 2)) * 4 : 0;
  const lg = (hx: number, off: number) => {
    const f = phase !== undefined ? footAt(phase + off, 22, 10) : {x: 0, y: 0};
    return <path key={hx} d={`M ${hx} ${-14 + b} L ${hx + f.x} ${f.y}`} stroke={OUT} strokeWidth={6} strokeLinecap="round" />;
  };
  return (
    <g>
      <path d={`M -44 ${-24 + b} Q -90 -20 -110 -50`} stroke="#d99aa6" strokeWidth={6} fill="none" strokeLinecap="round" />
      {lg(-28, 0.5)}
      {lg(24, 0)}
      <g transform={`translate(0 ${b})`}>
        <ellipse cx={0} cy={-30} rx={48} ry={28} fill={color} stroke={OUT} strokeWidth={6} />
        <path d="M 30 -48 Q 70 -46 86 -30 Q 70 -16 32 -18 Z" fill={color} stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
        <circle cx={34} cy={-56} r={14} fill="#f3b3c0" stroke={OUT} strokeWidth={5} />
        <circle cx={58 + look * 2} cy={-38} r={5} fill="#1a0f0a" />
        <circle cx={86} cy={-30} r={5} fill="#e57b8f" />
        <path d="M 80 -26 l 18 -4 M 80 -24 l 18 4" stroke={OUT} strokeWidth={2} />
      </g>
      {lg(-16, 0)}
      {lg(36, 0.5)}
    </g>
  );
};

/** Gatto seduto (di fronte), con occhi che guardano di lato. */
export const Cat: React.FC<{color?: string; look?: number; blink?: boolean; tail?: number}> = ({color = '#e08a3c', look = 0, blink, tail = 0}) => (
  <g>
    <ellipse cx={0} cy={2} rx={70} ry={12} fill="#000" opacity={0.3} />
    <path d={`M 40 -20 Q ${110 + tail * 20} -30 ${90 + tail * 10} -110`} stroke={OUT} strokeWidth={22} fill="none" strokeLinecap="round" />
    <path d={`M 40 -20 Q ${110 + tail * 20} -30 ${90 + tail * 10} -110`} stroke={color} strokeWidth={12} fill="none" strokeLinecap="round" />
    <path d="M -60 0 C -70 -90 -40 -130 0 -130 C 40 -130 70 -90 60 0 Z" fill={color} stroke={OUT} strokeWidth={8} />
    <path d="M -62 -190 L -70 -262 L -20 -222 Z M 62 -190 L 70 -262 L 20 -222 Z" fill={color} stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
    <circle cx={0} cy={-185} r={72} fill={color} stroke={OUT} strokeWidth={8} />
    {blink ? (
      <path d="M -40 -190 q 12 8 24 0 M 16 -190 q 12 8 24 0" stroke={OUT} strokeWidth={6} fill="none" />
    ) : (
      <g>
        <ellipse cx={-28} cy={-192} rx={14} ry={16} fill="#f6e04c" stroke={OUT} strokeWidth={4} />
        <ellipse cx={28} cy={-192} rx={14} ry={16} fill="#f6e04c" stroke={OUT} strokeWidth={4} />
        <ellipse cx={-28 + look * 5} cy={-192} rx={4} ry={12} fill="#1a0f0a" />
        <ellipse cx={28 + look * 5} cy={-192} rx={4} ry={12} fill="#1a0f0a" />
      </g>
    )}
    <path d="M -46 -222 Q -28 -230 -12 -220 M 46 -222 Q 28 -230 12 -220" stroke={OUT} strokeWidth={8} fill="none" strokeLinecap="round" />
    <path d="M -10 -160 Q 0 -150 10 -160" stroke={OUT} strokeWidth={5} fill="none" strokeLinecap="round" />
    <path d="M -40 -165 l -40 -6 M -40 -158 l -40 6 M 40 -165 l 40 -6 M 40 -158 l 40 6" stroke={OUT} strokeWidth={2.5} />
  </g>
);

/** Insetto (coleottero) visto di lato. phase = zampette in movimento. */
export const Bug: React.FC<{phase?: number; color?: string}> = ({phase = 0, color = '#3f6b3a'}) => (
  <g>
    {[-22, 0, 22].map((x, i) => (
      <path key={x} d={`M ${x} -14 L ${x + Math.sin((phase + i / 3) * Math.PI * 2) * 10 - 6} 0`} stroke={OUT} strokeWidth={5} strokeLinecap="round" />
    ))}
    <ellipse cx={0} cy={-26} rx={40} ry={22} fill={color} stroke={OUT} strokeWidth={6} />
    <path d="M -36 -26 Q 0 -44 36 -26" stroke="#7fae6a" strokeWidth={5} fill="none" />
    <circle cx={44} cy={-24} r={14} fill="#2a2a24" stroke={OUT} strokeWidth={5} />
    <circle cx={48} cy={-28} r={4} fill="#fff" />
    <path d="M 52 -34 q 14 -20 28 -16 M 50 -32 q 20 -8 30 2" stroke={OUT} strokeWidth={3} fill="none" />
  </g>
);
