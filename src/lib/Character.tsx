import React, {useId} from 'react';

/* =====================================================================
 * PERSONAGGI 2D (guida di stile "Shorts animati 2.5D")
 * testa tonda enorme, occhi a puntino, sopracciglia spesse, corpo a fagiolo,
 * braccia e gambe a stecchino, contorno marrone scuro spesso, colori pieni.
 * Niente mani, nasi o orecchie. Origine = punto tra i piedi (0,0), y verso l'alto negativo.
 * ===================================================================== */

export type Expr = 'neutral' | 'sleepy' | 'surprised' | 'sly' | 'happy' | 'annoyed' | 'excited' | 'worried' | 'asleep' | 'rem';
export type Who = 'max' | 'worsley';

export const OUT = '#3a2216';
const SKIN = '#f7d8bb';
const SKIN_SH = '#e9b791';
const R = 165; // raggio della testa
export const HEAD_Y = -600; // centro della testa rispetto ai piedi
const NECK_Y = -440;

type Brow = {dy: number; tilt: number; arch: number};
type EyeKind = 'dot' | 'O' | 'half' | 'happy' | 'closed';
type Face = {browL: Brow; browR: Brow; eye: EyeKind; lid?: number; mouth: string; mouthFill?: boolean; teeth?: boolean; sweat?: boolean};

const B = (dy: number, tilt = 0, arch = 7): Brow => ({dy, tilt, arch});

const FACES: Record<Expr, Face> = {
  neutral: {browL: B(0), browR: B(0), eye: 'dot', mouth: 'M -28 0 Q 0 14 28 0'},
  sleepy: {browL: B(10, -8, 3), browR: B(10, -8, 3), eye: 'half', lid: 0.62, mouth: 'M -16 6 Q 0 0 16 6'},
  surprised: {browL: B(-30, 0, 12), browR: B(-30, 0, 12), eye: 'O', mouth: 'M -30 4 Q -20 -8 -10 4 Q 0 14 10 4 Q 20 -8 30 4'},
  sly: {browL: B(-24, -6, 10), browR: B(8, 12, 3), eye: 'half', lid: 0.42, mouth: 'M -28 6 Q 4 16 32 -10'},
  happy: {browL: B(-14, 0, 10), browR: B(-14, 0, 10), eye: 'happy', mouth: 'M -40 -4 Q 0 36 40 -4'},
  annoyed: {browL: B(8, 15, 2), browR: B(8, 15, 2), eye: 'half', lid: 0.5, mouth: 'M -26 8 Q 0 -2 26 8'},
  excited: {browL: B(-28, -4, 12), browR: B(-28, -4, 12), eye: 'dot', mouth: 'M -50 -10 Q 0 -16 50 -10 Q 44 50 0 56 Q -44 50 -50 -10 Z', mouthFill: true, teeth: true},
  worried: {browL: B(-12, -18, 4), browR: B(-12, -18, 4), eye: 'O', mouth: 'M -24 6 Q -16 -4 -8 6 Q 0 14 8 6 Q 16 -4 24 6', sweat: true},
  asleep: {browL: B(8, -6, 3), browR: B(8, -6, 3), eye: 'closed', mouth: 'M -14 4 Q 0 10 14 4'},
  rem: {browL: B(4, -4, 5), browR: B(4, -4, 5), eye: 'half', lid: 0.5, mouth: 'M -14 4 Q 0 10 14 4'},
};

export type CharProps = {
  who: Who;
  expr: Expr;
  look?: number; // -1 sinistra … 1 destra (pupille)
  lookY?: number;
  tilt?: number; // gradi, testa
  armL?: number; // gradi dal braccio a riposo (+ = verso l'esterno/alto)
  armR?: number;
  legSwing?: number; // gambe che penzolano (sogno)
  blink?: boolean;
  xray?: boolean; // versione a raggi X
  eyeGlow?: number; // 0..1 occhi gialli luminosi (raggi X)
  electrodes?: boolean;
  bodyless?: boolean; // solo testa (primissimi piani o letto)
};

const ang = (deg: number) => (deg * Math.PI) / 180;

/** Sopracciglio: tratto arrotondato spesso. side = -1 sinistro, 1 destro. */
const BrowPath: React.FC<{b: Brow; side: number; color: string}> = ({b, side, color}) => {
  const y0 = -48 + b.dy;
  const outer = {x: side * 90, y: y0 - side * 0 + b.tilt * -0.5};
  const inner = {x: side * 28, y: y0 + b.tilt * 0.5};
  const mx = (outer.x + inner.x) / 2;
  const my = (outer.y + inner.y) / 2 - b.arch;
  return <path d={`M ${outer.x} ${outer.y} Q ${mx} ${my} ${inner.x} ${inner.y}`} stroke={color} strokeWidth={17} strokeLinecap="round" fill="none" />;
};

/** Occhio a puntino / a "O" / socchiuso / felice / chiuso. */
const Eye: React.FC<{kind: EyeKind; side: number; look: number; lookY: number; lid: number; glow: number; xray: boolean}> = ({kind, side, look, lookY, lid, glow, xray}) => {
  const cx = side * 56;
  const cy = 10;
  const px = look * 13;
  const py = lookY * 8;
  const ink = xray ? '#fff6a8' : '#1a0f0a';
  const glowEl = glow > 0 ? <circle cx={cx + px} cy={cy + py} r={34} fill="url(#eyeGlowGrad)" opacity={glow} /> : null;
  if (kind === 'closed') return <path d={`M ${cx - 20} ${cy} Q ${cx} ${cy + 12} ${cx + 20} ${cy}`} stroke={ink} strokeWidth={8} strokeLinecap="round" fill="none" />;
  if (kind === 'happy') return <path d={`M ${cx - 20} ${cy + 6} Q ${cx} ${cy - 16} ${cx + 20} ${cy + 6}`} stroke={ink} strokeWidth={8} strokeLinecap="round" fill="none" />;
  if (kind === 'O')
    return (
      <g>
        {glowEl}
        <circle cx={cx} cy={cy} r={25} fill={xray ? 'rgba(255,255,255,0.15)' : '#fff'} stroke={ink} strokeWidth={6} />
        <circle cx={cx + px * 0.8} cy={cy + py * 0.8} r={10} fill={ink} />
      </g>
    );
  const r = 14;
  const x = cx + px;
  const y = cy + py;
  if (kind === 'half' && lid > 0) {
    // parte visibile del puntino sotto la palpebra (segmento circolare) + linea della palpebra
    const h = -r + 2 * r * lid;
    const hx = Math.sqrt(Math.max(0, r * r - h * h));
    const large = h < 0 ? 1 : 0;
    return (
      <g>
        {glowEl}
        {hx > 0.5 && <path d={`M ${x - hx} ${y + h} A ${r} ${r} 0 ${large} 0 ${x + hx} ${y + h} Z`} fill={ink} />}
        <path d={`M ${cx - 22} ${cy + h - 1} Q ${cx} ${cy + h - 5} ${cx + 22} ${cy + h - 1}`} stroke={ink} strokeWidth={6} strokeLinecap="round" fill="none" />
      </g>
    );
  }
  return (
    <g>
      {glowEl}
      <circle cx={x} cy={y} r={r} fill={ink} />
    </g>
  );
};

/** Capelli rossi a punta di Max (ciuffi verso l'alto + frangia a punte). */
const maxHair = (() => {
  const pts: [number, number][] = [];
  const n = 9;
  const a0 = -178;
  const a1 = -2;
  const tips = [30, 58, 52, 76, 60, 72, 54, 56, 30];
  pts.push([Math.cos(ang(a0 + 6)) * (R + 6), Math.sin(ang(a0 + 6)) * (R + 6) + 30]);
  for (let k = 0; k < n; k++) {
    const aa = a0 + ((a1 - a0) * k) / n;
    const ab = a0 + ((a1 - a0) * (k + 0.5)) / n;
    const lean = (ab + 90) * 0.12; // le punte si piegano verso l'esterno
    pts.push([Math.cos(ang(aa)) * (R + 10), Math.sin(ang(aa)) * (R + 10)]);
    pts.push([Math.cos(ang(ab + lean)) * (R + tips[k]), Math.sin(ang(ab + lean)) * (R + tips[k])]);
  }
  pts.push([Math.cos(ang(a1)) * (R + 10), Math.sin(ang(a1)) * (R + 10)]);
  pts.push([Math.cos(ang(a1 - 6)) * (R + 6), Math.sin(ang(a1 - 6)) * (R + 6) + 30]);
  // attaccatura e frangia a punte (da destra a sinistra)
  const fringe: [number, number][] = [
    [150, -40], [128, -78], [104, -92], [86, -66], [62, -100], [36, -76], [12, -104], [-14, -80], [-40, -106], [-66, -78], [-90, -98], [-112, -70], [-136, -84], [-152, -40],
  ];
  return 'M ' + [...pts, ...fringe].map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L ') + ' Z';
})();

const maxHighlights = ['M -60 -150 Q -40 -178 -20 -196', 'M 30 -170 Q 50 -190 66 -214', 'M 96 -140 Q 116 -156 128 -178', 'M -112 -118 Q -104 -140 -96 -160'];

/** Capelli castani a caschetto anni '70 di Worsley, con basettoni. */
const worsleyHair = (() => {
  const top: string[] = [];
  const n = 14;
  for (let k = 0; k <= n; k++) {
    const a = -190 + (200 * k) / n;
    const rr = R + 26 + (k % 2 ? 10 : 0);
    top.push(`${(Math.cos(ang(a)) * rr).toFixed(1)} ${(Math.sin(ang(a)) * rr).toFixed(1)}`);
  }
  return (
    `M -176 70 L ${top.join(' L ')} L 176 70 Q 160 84 146 66 L 142 -20 ` +
    'Q 120 -70 96 -88 Q 70 -70 50 -96 Q 24 -76 0 -100 Q -26 -74 -50 -98 Q -74 -72 -98 -90 Q -122 -68 -142 -20 L -146 66 Q -160 84 -176 70 Z'
  );
})();

export const Character: React.FC<CharProps> = ({
  who, expr, look = 0, lookY = 0, tilt = 0, armL = 0, armR = 0, legSwing = 0, blink = false, xray = false, eyeGlow = 0, electrodes = false, bodyless = false,
}) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const f = FACES[expr];
  const eye: EyeKind = blink && (f.eye === 'dot' || f.eye === 'half' || f.eye === 'O') ? 'closed' : f.eye;
  const line = xray ? '#c9f3ff' : OUT;
  const skin = xray ? 'rgba(120,210,255,0.16)' : `url(#skin${uid})`;
  const isMax = who === 'max';
  const bodyFill = xray ? 'rgba(120,210,255,0.12)' : isMax ? `url(#hoodie${uid})` : `url(#pj${uid})`;
  const hairFill = xray ? 'rgba(160,225,255,0.10)' : isMax ? '#e2662a' : '#6a4426';
  const browColor = xray ? '#c9f3ff' : isMax ? '#a8441a' : '#4a2c16';

  // braccia: dalla spalla, angolo dal riposo (18° verso l'esterno), leggera curva
  const arm = (side: number, extra: number) => {
    const sx = side * 98;
    const sy = -418;
    const a = ang(16 + extra);
    const L = 215;
    const ex = sx + side * Math.sin(a) * L;
    const ey = sy + Math.cos(a) * L;
    const mx = (sx + ex) / 2 + side * 14 * Math.cos(a);
    const my = (sy + ey) / 2 - 10 * Math.sin(a);
    return <path d={`M ${sx} ${sy} Q ${mx} ${my} ${ex} ${ey}`} stroke={line} strokeWidth={11} strokeLinecap="round" fill="none" />;
  };
  const leg = (side: number) => {
    const sw = legSwing * side;
    return <path d={`M ${side * 42} -186 Q ${side * 46 + sw * 0.5} -90 ${side * 48 + sw} 0`} stroke={line} strokeWidth={11} strokeLinecap="round" fill="none" />;
  };
  const bean = 'M -92 -452 C -134 -446 -132 -320 -121 -244 C -115 -198 -108 -178 -62 -174 L 62 -174 C 108 -178 115 -198 121 -244 C 132 -320 134 -446 92 -452 Z';

  return (
    <g>
      <defs>
        <radialGradient id={`skin${uid}`} cx="38%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#fde8d3" />
          <stop offset="62%" stopColor={SKIN} />
          <stop offset="100%" stopColor={SKIN_SH} />
        </radialGradient>
        <linearGradient id={`hoodie${uid}`} x1="0" x2="1" y1="0" y2="0.3">
          <stop offset="0%" stopColor="#5a9a66" />
          <stop offset="60%" stopColor="#4F8A5B" />
          <stop offset="100%" stopColor="#3d6f48" />
        </linearGradient>
        <pattern id={`pjStripe${uid}`} width="34" height="34" patternUnits="userSpaceOnUse">
          <rect width="34" height="34" fill="#5d7fa6" />
          <rect width="12" height="34" fill="#86a6c9" />
        </pattern>
        <linearGradient id={`pj${uid}`} x1="0" x2="1">
          <stop offset="0%" stopColor="#6c8db3" />
          <stop offset="100%" stopColor="#4d6d92" />
        </linearGradient>
        <radialGradient id="eyeGlowGrad">
          <stop offset="0%" stopColor="#fff7a0" stopOpacity={1} />
          <stop offset="45%" stopColor="#ffd84a" stopOpacity={0.55} />
          <stop offset="100%" stopColor="#ffb300" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`brain${uid}`} cx="45%" cy="40%" r="65%">
          <stop offset="0%" stopColor="#ffc0d6" />
          <stop offset="100%" stopColor="#ff6f9e" />
        </radialGradient>
      </defs>

      {!bodyless && (
        <g>
          {leg(-1)}
          {leg(1)}
          {/* cappuccio sulle spalle (Max) */}
          {isMax && !xray && <ellipse cx={0} cy={-446} rx={104} ry={34} fill="#3d6f48" stroke={line} strokeWidth={9} />}
          <path d={bean} fill={bodyFill} stroke={line} strokeWidth={10} strokeLinejoin="round" />
          {!isMax && !xray && <path d={bean} fill={`url(#pjStripe${uid})`} opacity={0.55} />}
          {isMax && !xray && (
            <g>
              <path d="M -74 -300 L 74 -300 L 88 -214 L -88 -214 Z" fill="#46805300" stroke={line} strokeWidth={7} strokeLinejoin="round" />
              <path d="M -24 -436 L -28 -372" stroke="#f4efe6" strokeWidth={7} strokeLinecap="round" />
              <path d="M 24 -436 L 28 -368" stroke="#f4efe6" strokeWidth={7} strokeLinecap="round" />
            </g>
          )}
          {!isMax && !xray && <path d="M -46 -452 L 0 -392 L 46 -452" fill="none" stroke="#e9eef5" strokeWidth={10} strokeLinejoin="round" />}
          {xray && (
            <g>
              {/* scheletro stilizzato: colonna con impulso nervoso giallo */}
              <path d="M 0 -440 L 0 -190" stroke="#ffe066" strokeWidth={9} strokeLinecap="round" opacity={0.9} />
              {[-410, -380, -350, -320, -290, -260, -230].map((y) => (
                <path key={y} d={`M -34 ${y} Q 0 ${y + 10} 34 ${y}`} stroke="#bfefff" strokeWidth={5} fill="none" opacity={0.55} />
              ))}
            </g>
          )}
          {arm(-1, armL)}
          {arm(1, armR)}
        </g>
      )}

      {/* TESTA */}
      <g transform={`rotate(${tilt} 0 ${NECK_Y})`}>
        <g transform={`translate(0 ${HEAD_Y})`}>
          {!isMax && <path d={worsleyHair} fill={hairFill} stroke={line} strokeWidth={10} strokeLinejoin="round" />}
          <circle r={R} fill={skin} stroke={line} strokeWidth={10} />
          {xray && (
            <g>
              <path
                d="M -96 -40 C -110 -100 -60 -130 -20 -118 C 10 -140 70 -128 84 -92 C 120 -80 118 -20 96 0 C 100 30 60 46 30 36 C 10 54 -40 50 -56 30 C -96 34 -112 0 -96 -40 Z"
                fill={`url(#brain${uid})`}
                stroke="#ff9cc0"
                strokeWidth={5}
              />
              <path d="M -60 -70 Q -30 -50 -40 -20 M 0 -100 Q 10 -60 -10 -30 M 50 -90 Q 30 -50 60 -20 M 20 0 Q 40 20 70 0" stroke="#e05587" strokeWidth={5} fill="none" strokeLinecap="round" />
            </g>
          )}
          {isMax && (
            <g>
              <path d={maxHair} fill={hairFill} stroke={line} strokeWidth={10} strokeLinejoin="round" />
              {!xray && maxHighlights.map((d, i) => <path key={i} d={d} stroke="#f6a560" strokeWidth={9} strokeLinecap="round" fill="none" />)}
            </g>
          )}
          {!isMax && !xray && <path d="M -20 -150 Q 30 -170 70 -140" stroke="#8a5a34" strokeWidth={8} fill="none" strokeLinecap="round" />}
          {/* guance */}
          {!xray && (
            <g opacity={0.28}>
              <circle cx={-98} cy={52} r={24} fill="#ff8c8c" />
              <circle cx={98} cy={52} r={24} fill="#ff8c8c" />
            </g>
          )}
          <BrowPath b={f.browL} side={-1} color={browColor} />
          <BrowPath b={f.browR} side={1} color={browColor} />
          <Eye kind={eye} side={-1} look={look} lookY={lookY} lid={f.lid ?? 0} glow={eyeGlow} xray={xray} />
          <Eye kind={eye} side={1} look={look} lookY={lookY} lid={f.lid ?? 0} glow={eyeGlow} xray={xray} />
          {!isMax && <path d="M -62 54 Q -32 28 0 42 Q 32 28 62 54 Q 34 66 0 56 Q -34 66 -62 54 Z" fill={xray ? 'rgba(200,240,255,0.25)' : '#5a3a20'} stroke={line} strokeWidth={6} strokeLinejoin="round" />}
          <g transform={`translate(0 ${isMax ? 78 : 86})`}>
            {f.mouthFill ? (
              <g>
                <path d={f.mouth} fill={xray ? 'rgba(255,255,255,0.2)' : '#6b2a1c'} stroke={line} strokeWidth={7} strokeLinejoin="round" />
                {f.teeth && !xray && <path d="M -42 -8 Q 0 -13 42 -8 L 38 8 Q 0 4 -38 8 Z" fill="#fffaf2" />}
              </g>
            ) : (
              <path d={f.mouth} stroke={line} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            )}
          </g>
          {f.sweat && !xray && <path d="M 132 -50 Q 146 -24 140 -12 Q 132 0 122 -10 Q 116 -22 132 -50 Z" fill="#8fd3ff" stroke={line} strokeWidth={5} />}
          {electrodes && (
            <g>
              {[[-70, -120, '#e94b3c'], [0, -140, '#3b82f6'], [70, -118, '#f2c94c'], [-120, -60, '#3b82f6'], [120, -58, '#e94b3c']].map(([x, y, c], i) => (
                <circle key={i} cx={x as number} cy={y as number} r={13} fill={c as string} stroke={line} strokeWidth={5} />
              ))}
            </g>
          )}
        </g>
      </g>
    </g>
  );
};
