import React, {useId} from 'react';
import {Character, Expr, OUT, Who} from '../Character';
import {rand} from '../kit';

/* =====================================================================
 * L'ASTRONAUTA IN TUTA (Short "Space Helmet")
 * Stesso stile dei personaggi (contorno marrone spesso, colori pieni): tuta bianca imbottita, zaino, pannello sul petto,
 * casco a bolla con il guscio e la visiera dorata alzata, luci del casco. Dentro il casco c'è la testa vera di Character
 * (espressioni, occhi, bocca), così la recitazione è la stessa degli altri video.
 * L'ACQUA nel casco: `water.a` = quanta (0..1, si arrampica dietro la testa e attorno), `water.over` = quanto copre il viso
 * (0 = solo sulla fronte, 1 = occhi e naso), con bordo che trema, riflessi e goccioline che galleggiano.
 * Coordinate: origine al centro del casco, s = scala. Braccia e gambe a due segmenti (gradi da "giù", + verso l'esterno).
 * part: 'body' = tutto tranne le braccia, 'arms' = solo le braccia (per un corrimano tra corpo e mani).
 * ===================================================================== */

export const SUIT = {white: '#f4f2ec', shade: '#d6d3ca', deep: '#b9b5aa', ring: '#8c9bb3', ringDark: '#5f6f88', stripe: '#d0392b'};
const SH = {x: 228, y: 250}; // spalla
const UA = 160; // braccio
const FA = 148; // avambraccio
const HIP = {x: 98, y: 690};
const TH = 205; // coscia
const SN = 195; // stinco
const D = Math.PI / 180;

export type Water = {a: number; over?: number; t: number; drops?: number};
export type Glove = 'open' | 'fist' | 'grip';

export type AstroProps = {
  x: number; y: number; s?: number; rot?: number; pivot?: [number, number]; t: number;
  who?: Who; expr?: Expr; look?: number; lookY?: number; blink?: boolean; mouthOpen?: number; shake?: number; headDy?: number;
  armL?: number; elbowL?: number; armR?: number; elbowR?: number; gloveL?: Glove; gloveR?: Glove;
  legL?: number; kneeL?: number; legR?: number; kneeR?: number;
  water?: Water; lights?: number; stripes?: boolean; dcm?: string; dcmColor?: string;
  /** casco tolto: alzato di helmetLift px (0 = in posizione), helmet=false = niente casco */
  helmet?: boolean; helmetLift?: number; helmetTilt?: number;
  visor?: number; // 0 alzata (si vede la falce dorata in alto) … 1 abbassata
  dim?: number; // 0 pieno giorno … 1 notte (resta visibile solo ciò che illuminano le luci del casco)
  reflect?: boolean; // la Terra riflessa nella bolla
  part?: 'all' | 'body' | 'arms';
  tether?: boolean; // l'aggancio del cavo di sicurezza sul fianco sinistro (a destra sullo schermo)
};

const dir = (side: number, deg: number) => ({x: side * Math.sin(deg * D), y: Math.cos(deg * D)});

/** Punti di spalla, gomito e mano (coordinate locali, s = 1). */
export const astroArm = (side: number, arm: number, elbow: number) => {
  const sh = {x: side * SH.x, y: SH.y};
  const a1 = 14 + arm;
  const d1 = dir(side, a1);
  const el = {x: sh.x + d1.x * UA, y: sh.y + d1.y * UA};
  const d2 = dir(side, a1 + elbow);
  const hd = {x: el.x + d2.x * FA, y: el.y + d2.y * FA};
  return {sh, el, hd, a2: a1 + elbow};
};

/** Cinematica inversa: arm/elbow perché il guanto arrivi in (tx, ty) (coordinate locali). bend 1 = gomito in basso. */
export const astroReach = (side: number, tx: number, ty: number, bend = 1) => {
  const sh = {x: side * SH.x, y: SH.y};
  const dx = (tx - sh.x) * side;
  const dy = ty - sh.y;
  const d = Math.min(UA + FA - 1, Math.max(40, Math.hypot(dx, dy)));
  const line = Math.atan2(dx, dy) / D;
  const al = Math.acos(Math.min(1, Math.max(-1, (UA * UA + d * d - FA * FA) / (2 * UA * d)))) / D;
  const be = Math.acos(Math.min(1, Math.max(-1, (UA * UA + FA * FA - d * d) / (2 * UA * FA)))) / D;
  return {arm: line + bend * al - 14, elbow: -bend * (180 - be)};
};

/** Converte un punto del mondo nelle coordinate locali di un astronauta (x, y, s, rot attorno al pivot). */
export const toLocal = (a: {x: number; y: number; s?: number; rot?: number; pivot?: [number, number]}, wx: number, wy: number) => {
  const s = a.s ?? 1;
  const [px, py] = a.pivot ?? [0, 0];
  const r = -(a.rot ?? 0) * D;
  const lx = (wx - a.x) / s - px;
  const ly = (wy - a.y) / s - py;
  return {x: lx * Math.cos(r) - ly * Math.sin(r) + px, y: lx * Math.sin(r) + ly * Math.cos(r) + py};
};
/** E il contrario: dal locale al mondo. */
export const toWorld = (a: {x: number; y: number; s?: number; rot?: number; pivot?: [number, number]}, lx: number, ly: number) => {
  const s = a.s ?? 1;
  const [px, py] = a.pivot ?? [0, 0];
  const r = (a.rot ?? 0) * D;
  const qx = lx - px;
  const qy = ly - py;
  return {x: a.x + s * (qx * Math.cos(r) - qy * Math.sin(r) + px), y: a.y + s * (qx * Math.sin(r) + qy * Math.cos(r) + py)};
};

/** Contorno morbido che trema (acqua): Catmull-Rom chiuso su n punti. */
export const blobPath = (cx: number, cy: number, rx: number, ry: number, t: number, seed = 1, amp = 0.06, n = 18) => {
  const r = rand(seed);
  const ph = Array.from({length: 4}, () => r() * 6.28);
  const pts = Array.from({length: n}, (_, i) => {
    const th = (i / n) * Math.PI * 2;
    const k = 1 + amp * (Math.sin(th * 3 + t * 3.1 + ph[0]) * 0.6 + Math.sin(th * 5 - t * 4.3 + ph[1]) * 0.3 + Math.sin(th * 2 + t * 2.2 + ph[2]) * 0.5);
    return {x: cx + Math.cos(th) * rx * k, y: cy + Math.sin(th) * ry * k};
  });
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    d += ` C ${(p1.x + (p2.x - p0.x) / 6).toFixed(1)} ${(p1.y + (p2.y - p0.y) / 6).toFixed(1)} ${(p2.x - (p3.x - p1.x) / 6).toFixed(1)} ${(p2.y - (p3.y - p1.y) / 6).toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d + ' Z';
};

/** Sfera d'acqua che galleggia (fuori o dentro il casco). */
export const WaterBall: React.FC<{x: number; y: number; r: number; t: number; seed?: number; o?: number}> = ({x, y, r, t, seed = 3, o = 1}) => (
  <g opacity={o}>
    <path d={blobPath(x, y, r, r, t, seed, 0.07)} fill="rgba(150,210,255,0.55)" stroke="rgba(235,248,255,0.9)" strokeWidth={Math.max(2, r * 0.06)} />
    <path d={blobPath(x + r * 0.12, y + r * 0.15, r * 0.7, r * 0.62, t * 1.2, seed + 1, 0.05)} fill="rgba(80,150,220,0.35)" />
    <ellipse cx={x - r * 0.35} cy={y - r * 0.38} rx={r * 0.28} ry={r * 0.16} transform={`rotate(-30 ${x - r * 0.35} ${y - r * 0.38})`} fill="#ffffff" opacity={0.85} />
    <circle cx={x + r * 0.42} cy={y + r * 0.3} r={r * 0.08} fill="#ffffff" opacity={0.7} />
  </g>
);

/** Guanto: aperto (dita), pugno o presa (dita chiuse attorno a un corrimano orizzontale). ang = direzione dell'avambraccio. */
const GloveShape: React.FC<{x: number; y: number; ang: number; side: number; kind: Glove; dim: number}> = ({x, y, ang, side, kind}) => (
  <g transform={`translate(${x} ${y}) rotate(${-side * ang})`}>
    {/* polsino */}
    <rect x={-46} y={-30} width={92} height={30} rx={10} fill={SUIT.ring} stroke={OUT} strokeWidth={8} />
    {kind === 'open' ? (
      <g>
        {[-30, -10, 10, 30].map((fx, i) => (
          <rect key={i} x={fx - 10} y={20} width={20} height={56 - Math.abs(fx) * 0.4} rx={10} fill={SUIT.white} stroke={OUT} strokeWidth={7} />
        ))}
        <rect x={side * 34 - 11} y={2} width={22} height={44} rx={11} transform={`rotate(${side * -35} ${side * 34} 6)`} fill={SUIT.white} stroke={OUT} strokeWidth={7} />
        <rect x={-42} y={-6} width={84} height={50} rx={22} fill={SUIT.white} stroke={OUT} strokeWidth={8} />
        <rect x={-30} y={4} width={60} height={22} rx={10} fill="#9a958a" opacity={0.6} />
      </g>
    ) : (
      <g>
        <rect x={-44} y={-6} width={88} height={kind === 'grip' ? 64 : 70} rx={30} fill={SUIT.white} stroke={OUT} strokeWidth={8} />
        {[-24, -2, 20].map((fx, i) => (
          <path key={i} d={`M ${fx - 6} ${kind === 'grip' ? 44 : 50} q 8 10 16 0`} stroke={OUT} strokeWidth={5} fill="none" strokeLinecap="round" />
        ))}
        <rect x={-36} y={4} width={50} height={20} rx={9} fill="#9a958a" opacity={0.6} />
      </g>
    )}
  </g>
);

/** Braccio o gamba imbottiti: due segmenti spessi con contorno, anelli dei giunti, strisce rosse (compagno). */
const Limb: React.FC<{a: {x: number; y: number}; b: {x: number; y: number}; c: {x: number; y: number}; w: number; stripe?: boolean; rings?: boolean}> = ({a, b, c, w, stripe, rings = true}) => {
  const d = `M ${a.x} ${a.y} L ${b.x} ${b.y} L ${c.x} ${c.y}`;
  const mid = {x: (a.x + b.x) / 2, y: (a.y + b.y) / 2};
  const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  return (
    <g>
      <path d={d} stroke={OUT} strokeWidth={w + 18} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={d} stroke={SUIT.white} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={d} stroke={SUIT.shade} strokeWidth={w * 0.32} strokeLinecap="round" strokeLinejoin="round" fill="none" transform={`translate(${w * 0.22} ${w * 0.1})`} opacity={0.7} />
      {stripe && <rect x={mid.x - w * 0.5} y={mid.y - 16} width={w} height={32} fill={SUIT.stripe} stroke={OUT} strokeWidth={6} transform={`rotate(${ang + 90} ${mid.x} ${mid.y})`} />}
      {rings && <ellipse cx={b.x} cy={b.y} rx={w * 0.5} ry={w * 0.22} transform={`rotate(${ang + 90} ${b.x} ${b.y})`} fill="none" stroke={SUIT.deep} strokeWidth={8} />}
    </g>
  );
};

export const Astronaut: React.FC<AstroProps> = (p) => {
  const {
    x, y, s = 1, rot = 0, pivot = [0, 0], t, who = 'astro', expr = 'neutral', look = 0, lookY = 0, blink, mouthOpen, shake = 0, headDy = 0,
    armL = 6, elbowL = -18, armR = 6, elbowR = -18, gloveL = 'open', gloveR = 'open', legL = 6, kneeL = -12, legR = 6, kneeR = -12,
    water, lights = 0, stripes = false, dcm = 'O2 OK', dcmColor = '#7dff9e', helmet = true, helmetLift = 0, helmetTilt = 0, visor = 0, dim = 0, reflect = true, part = 'all', tether = false,
  } = p;
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const showBody = part !== 'arms';
  const showArms = part !== 'body';
  const arm = (side: number, a: number, e: number, g: Glove) => {
    const q = astroArm(side, a, e);
    return (
      <g key={side}>
        <Limb a={q.sh} b={q.el} c={q.hd} w={104} stripe={stripes} />
        <GloveShape x={q.hd.x} y={q.hd.y} ang={q.a2} side={side} kind={g} dim={dim} />
      </g>
    );
  };
  const leg = (side: number, a: number, k: number) => {
    const h = {x: side * HIP.x, y: HIP.y};
    const d1 = dir(side, a);
    const kn = {x: h.x + d1.x * TH, y: h.y + d1.y * TH};
    const d2 = dir(side, a + k);
    const ft = {x: kn.x + d2.x * SN, y: kn.y + d2.y * SN};
    const fang = a + k;
    return (
      <g key={side}>
        <Limb a={h} b={kn} c={ft} w={122} stripe={stripes} />
        <g transform={`translate(${ft.x} ${ft.y}) rotate(${-side * fang})`}>
          <path d={`M -58 -10 L 58 -10 Q 70 40 ${side * 50} 58 L ${-side * 60} 58 Q -72 30 -58 -10 Z`} fill="#e6e2d8" stroke={OUT} strokeWidth={9} strokeLinejoin="round" />
          <rect x={-62} y={44} width={124} height={22} rx={10} fill="#7d7a72" stroke={OUT} strokeWidth={7} />
        </g>
      </g>
    );
  };
  // testa nel casco
  const head = (
    <g transform={`translate(0 ${20 + headDy}) rotate(${shake}) scale(0.86) translate(0 600)`}>
      <Character who={who} expr={expr} look={look} lookY={lookY} blink={blink} mouthOpen={mouthOpen} part="head" />
    </g>
  );
  const w = water;
  const wa = w ? Math.max(0, w.a) : 0;
  const over = w?.over ?? 0;
  const hy = -helmetLift;
  const helmetG = (content: React.ReactNode) => <g transform={`translate(0 ${hy}) rotate(${helmetTilt} 0 200)`}>{content}</g>;
  const glassBack = (
    <g>
      <circle r={206} fill={`url(#glass${uid})`} />
    </g>
  );
  const waterBack = w && wa > 0.02 && (
    <g clipPath={`url(#clipH${uid})`}>
      <path d={blobPath(shake * 0.4, -40 - wa * 12, 130 + wa * 80, 118 + wa * 84, w.t, 11, 0.07)} fill="rgba(120,205,255,0.88)" stroke="rgba(240,252,255,1)" strokeWidth={10} />
      <path d={blobPath(shake * 0.4 - 30, -96 - wa * 20, 80 + wa * 60, 34 + wa * 34, w.t * 1.3, 4, 0.08)} fill="rgba(240,252,255,0.6)" />
      <path d={blobPath(shake * 0.4 + 70, -20, 40 + wa * 40, 70 + wa * 60, w.t * 1.1, 6, 0.1)} fill="rgba(40,130,230,0.4)" />
      {Array.from({length: 7}, (_, i) => {
        const r = rand(i * 17 + 3);
        const a0 = -Math.PI * (0.1 + r() * 0.8);
        const rr = 160 + r() * 30;
        return <circle key={i} cx={Math.cos(a0 + w.t * 0.3 * (r() - 0.5)) * rr} cy={Math.sin(a0) * rr * 0.9 - 30} r={4 + r() * 7} fill="none" stroke="#ffffff" strokeWidth={3} opacity={0.85} />;
      })}
    </g>
  );
  const sideK = Math.max(0, Math.min(1, (wa - 0.45) / 0.4));
  const waterSides = w && sideK > 0.02 && (
    <g clipPath={`url(#clipH${uid})`}>
      {[-1, 1].map((sd) => (
        <g key={sd} transform={`rotate(${shake * 0.6} 0 20)`}>
          <path d={blobPath(sd * 128, -10 + sd * 6, 22 + sideK * 16, 40 + sideK * 46, w.t * (1.2 + sd * 0.1), 30 + sd, 0.1)} fill="rgba(130,205,255,0.6)" stroke="rgba(240,252,255,0.95)" strokeWidth={6} />
          <ellipse cx={sd * 122 - 6} cy={-30} rx={6} ry={14} fill="#ffffff" opacity={0.75} />
        </g>
      ))}
    </g>
  );
  const waterFront = w && over > 0.01 && (
    <g clipPath={`url(#clipH${uid})`}>
      <g transform={`rotate(${shake * 0.7} 0 20)`}>
        <path d={blobPath(0, -150 + over * 150, 98 + over * 34, 30 + over * 58, w.t * 1.1, 21, 0.09)} fill="rgba(130,205,255,0.55)" stroke="rgba(240,252,255,1)" strokeWidth={8} />
        <path d={blobPath(-30, -165 + over * 140, 40 + over * 20, 12 + over * 18, w.t * 1.4, 22, 0.1)} fill="#ffffff" opacity={0.45} />
        <ellipse cx={46} cy={-120 + over * 150} rx={16} ry={8} fill="#ffffff" opacity={0.7} />
      </g>
    </g>
  );
  const drops = w && (w.drops ?? Math.round(wa * 6));
  const dropsG = !!drops && (
    <g clipPath={`url(#clipH${uid})`}>
      {Array.from({length: drops}, (_, i) => {
        const r = rand(i * 31 + 7);
        const ang = r() * 6.28 + w!.t * (0.2 + r() * 0.3) * (r() > 0.5 ? 1 : -1);
        const rad = 150 + r() * 40;
        return <WaterBall key={i} x={Math.cos(ang) * rad} y={Math.sin(ang) * rad * 0.9 - 20} r={8 + r() * 12} t={w!.t} seed={i + 40} />;
      })}
    </g>
  );
  const shell = (
    <g>
      <path d="M -228 -6 A 228 228 0 0 1 228 -6 L 222 70 Q 214 120 196 150 L 172 120 Q 180 70 178 14 A 178 176 0 0 0 -178 14 Q -180 70 -172 120 L -196 150 Q -214 120 -222 70 Z" fill={`url(#shell${uid})`} stroke={OUT} strokeWidth={10} strokeLinejoin="round" />
      {/* visiera dorata (alzata: falce in alto) */}
      <clipPath id={`clipV${uid}`}>
        <ellipse cx={0} cy={14} rx={178} ry={176} />
      </clipPath>
      <g clipPath={`url(#clipV${uid})`}>
        <path d={`M -200 -170 L 200 -170 L 200 ${-140 + visor * 340} Q 0 ${-100 + visor * 360} -200 ${-140 + visor * 340} Z`} fill={`url(#gold${uid})`} stroke={OUT} strokeWidth={8} />
        <path d={`M -150 ${-138 + visor * 330} Q 0 ${-104 + visor * 350} 150 ${-138 + visor * 330}`} stroke="#fff3b8" strokeWidth={6} fill="none" opacity={0.7} />
      </g>
      {/* luci del casco */}
      {[-1, 1].map((sd) => (
        <g key={sd} transform={`translate(${sd * 214} -96) rotate(${sd * 12})`}>
          <rect x={-34} y={-30} width={68} height={60} rx={12} fill="#cfcbc0" stroke={OUT} strokeWidth={8} />
          <circle cx={0} cy={0} r={18} fill={lights > 0.05 ? '#fff6d6' : '#5a6070'} stroke={OUT} strokeWidth={6} />
          {lights > 0.05 && <circle cx={0} cy={0} r={46} fill={`url(#lamp${uid})`} opacity={lights} />}
        </g>
      ))}
    </g>
  );
  const glassFront = (
    <g>
      {reflect && (
        <g clipPath={`url(#clipH${uid})`} opacity={0.55 * (1 - dim * 0.8)}>
          <path d="M -200 160 Q 0 70 200 160 L 200 220 L -200 220 Z" fill="#4fa3e6" opacity={0.5} />
          <path d="M -190 150 Q 0 64 190 150" stroke="#cdeeff" strokeWidth={6} fill="none" opacity={0.6} />
        </g>
      )}
      <path d="M -150 -90 Q -120 -150 -60 -170" stroke="#ffffff" strokeWidth={14} strokeLinecap="round" fill="none" opacity={0.5} />
      <path d="M -165 -40 Q -162 -60 -156 -72" stroke="#ffffff" strokeWidth={10} strokeLinecap="round" fill="none" opacity={0.4} />
      <circle r={206} fill="none" stroke={OUT} strokeWidth={9} />
    </g>
  );
  const body = showBody && (
    <g>
      {/* zaino */}
      <rect x={-262} y={130} width={524} height={480} rx={56} fill={SUIT.shade} stroke={OUT} strokeWidth={10} />
      <rect x={-262} y={130} width={524} height={70} rx={30} fill={SUIT.deep} opacity={0.5} />
      {[-1, 1].map((sd) => leg(sd, sd < 0 ? legL : legR, sd < 0 ? kneeL : kneeR))}
      {/* bacino */}
      <path d="M -170 590 L 170 590 Q 186 690 150 730 L -150 730 Q -186 690 -170 590 Z" fill={SUIT.white} stroke={OUT} strokeWidth={10} strokeLinejoin="round" />
      {/* busto rigido */}
      <path d="M -150 172 Q -236 178 -244 262 L -208 548 Q -202 598 -150 602 L 150 602 Q 202 598 208 548 L 244 262 Q 236 178 150 172 Z" fill={`url(#hut${uid})`} stroke={OUT} strokeWidth={10} strokeLinejoin="round" />
      <path d="M -120 470 Q 0 500 120 470" stroke={SUIT.deep} strokeWidth={8} fill="none" />
      <ellipse cx={0} cy={598} rx={180} ry={26} fill={SUIT.ring} stroke={OUT} strokeWidth={9} />
      {/* bandiera e pannello sul petto */}
      <rect x={-210} y={250} width={56} height={36} rx={4} fill="#2f5aa8" stroke={OUT} strokeWidth={5} />
      <rect x={-118} y={300} width={236} height={128} rx={20} fill="#dedad0" stroke={OUT} strokeWidth={9} />
      <rect x={-88} y={316} width={176} height={50} rx={6} fill="#14211a" stroke={OUT} strokeWidth={5} />
      <text x={0} y={351} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={30} fill={dcmColor}>
        {dcm}
      </text>
      {[-62, 0, 62].map((kx, i) => (
        <circle key={i} cx={kx} cy={396} r={15} fill={['#c0392b', '#3a4a5e', '#e2b84a'][i]} stroke={OUT} strokeWidth={5} />
      ))}
      {tether && (
        <g transform="translate(212 560)">
          <rect x={-30} y={-24} width={70} height={52} rx={12} fill="#7d8796" stroke={OUT} strokeWidth={7} />
          <circle cx={6} cy={2} r={14} fill="#3a4250" stroke={OUT} strokeWidth={5} />
        </g>
      )}
      {/* collare */}
      <ellipse cx={0} cy={186} rx={168} ry={40} fill={SUIT.ring} stroke={OUT} strokeWidth={9} />
    </g>
  );
  const helmetGroup = helmet && (
    <g>
      {helmetG(
        <g>
          {glassBack}
          {waterBack}
        </g>,
      )}
      {head}
      {helmetG(
        <g>
          {waterSides}
          {waterFront}
          {dropsG}
          {glassFront}
          {shell}
        </g>,
      )}
    </g>
  );
  const content = (
    <g>
      {body}
      {showBody && (helmet ? helmetGroup : head)}
      {showArms && [arm(-1, armL, elbowL, gloveL), arm(1, armR, elbowR, gloveR)]}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot} ${pivot[0]} ${pivot[1]})`}>
      <defs>
        <radialGradient id={`glass${uid}`} cx="0.45" cy="0.4" r="0.7">
          <stop offset="0" stopColor="#2a3a55" />
          <stop offset="1" stopColor="#0a1020" />
        </radialGradient>
        <linearGradient id={`shell${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor={SUIT.shade} />
        </linearGradient>
        <linearGradient id={`hut${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={SUIT.shade} />
          <stop offset="0.35" stopColor="#ffffff" />
          <stop offset="1" stopColor={SUIT.shade} />
        </linearGradient>
        <linearGradient id={`gold${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff0a0" />
          <stop offset="0.45" stopColor="#e0a530" />
          <stop offset="1" stopColor="#8a5a14" />
        </linearGradient>
        <radialGradient id={`lamp${uid}`}>
          <stop offset="0" stopColor="#fffbe8" stopOpacity={1} />
          <stop offset="1" stopColor="#fffbe8" stopOpacity={0} />
        </radialGradient>
        <clipPath id={`clipH${uid}`}>
          <circle r={204} />
        </clipPath>
        <filter id={`dim${uid}`}>
          <feComponentTransfer>
            <feFuncR type="linear" slope={1 - dim * 0.82} />
            <feFuncG type="linear" slope={1 - dim * 0.8} />
            <feFuncB type="linear" slope={1 - dim * 0.7} />
          </feComponentTransfer>
        </filter>
      </defs>
      {dim > 0.01 ? <g filter={`url(#dim${uid})`}>{content}</g> : content}
    </g>
  );
};
