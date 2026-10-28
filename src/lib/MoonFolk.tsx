import React from 'react';
import {OUT} from './Character';
import {clamp, mix, rand} from './anim';
import {blinkAt} from './kit';

/* =====================================================================
 * LE CREATURE DELLA LUNA (Short "The Great Moon Hoax", 1835): come le descriveva il "Sun" di New York.
 *  - ManBat   l'uomo-pipistrello ("Vespertilio-homo"): pelo corto color rame, viso giallino, ali di membrana.
 *             Vista di fronte. Battito d'ali a POSE CHIAVE: ali in alto (dita aperte verso l'alto) → colpo verso il basso
 *             veloce (ali distese, dita a ventaglio) → risalita lenta con il gomito piegato e le dita che restano indietro
 *             (follow-through). Il corpo sale DOPO il colpo, le gambe penzolano in ritardo, le orecchie oscillano.
 *             Da fermo le ali si chiudono lungo il corpo come un mantello.
 *  - MoonUnicorn  "di color piombo bluastro, grande come una capra, con la barba e un solo corno": vista di profilo.
 *             Saltella come le capre (il "pronk"): raccolto → spinta con le zampe rigide → volo lento (gravità lunare) →
 *             atterraggio schiacciato. Avanza SOLO in volo (unicornX): gli zoccoli a terra non scivolano.
 *  - Beaver   il castoro che cammina su due zampe portando il piccolo in braccio. Ciclo del passo con i piedi piantati
 *             (beaverX), corpo che ondeggia, testa che sale e scende due volte per ciclo, coda piatta che striscia.
 *  - SunFace / MoonFace: il sole del giornale e la Luna con la faccia (finale).
 * Origine di tutti = a terra sotto i piedi; y verso l'alto negativo.
 * ===================================================================== */

type V = {x: number; y: number};
const frac = (x: number) => x - Math.floor(x);
const smooth = (x: number) => x * x * (3 - 2 * x);
const rad = (d: number) => (d * Math.PI) / 180;
const pol = (o: V, len: number, deg: number): V => ({x: o.x + Math.cos(rad(deg)) * len, y: o.y + Math.sin(rad(deg)) * len});

/* ---------------------------------------------------------------- OCCHI E SOPRACCIGLIA (stesso stile dei conigli) */
export type CritterExpr = 'neutral' | 'happy' | 'surprised' | 'sly' | 'scared' | 'angry' | 'love' | 'crazy' | 'smug' | 'grin';

const Eye: React.FC<{x: number; y: number; e: CritterExpr; blink: boolean; look: number; lookY: number; r: number; side?: number}> = ({x, y, e, blink, look, lookY, r, side = 1}) => {
  const px = x + look * r * 0.3;
  const py = y + lookY * r * 0.3;
  if (blink) return <path d={`M ${x - r} ${y + 2} Q ${x} ${y + r * 0.6} ${x + r} ${y + 2}`} stroke={OUT} strokeWidth={r * 0.45} strokeLinecap="round" fill="none" />;
  if (e === 'happy') return <path d={`M ${x - r} ${y + r * 0.4} Q ${x} ${y - r} ${x + r} ${y + r * 0.4}`} stroke={OUT} strokeWidth={r * 0.45} strokeLinecap="round" fill="none" />;
  if (e === 'surprised' || e === 'scared' || e === 'crazy') {
    const R = e === 'crazy' ? r * 1.5 : r * 1.3;
    // pupille a spirale per la "follia", altrimenti puntino piccolo nel bianco
    return (
      <g>
        <ellipse cx={x} cy={y} rx={R} ry={R * 1.12} fill="#fff" stroke={OUT} strokeWidth={r * 0.36} />
        {e === 'crazy' ? (
          <path d={`M ${x} ${y} m 0 -2 a 3 3 0 1 1 -3 3 a 7 7 0 1 1 7 -7 a 11 11 0 1 1 -11 11`} transform={`translate(${x} ${y}) scale(${R / 14}) translate(${-x} ${-y}) rotate(${side * 30} ${x} ${y})`} stroke={OUT} strokeWidth={3} fill="none" />
        ) : (
          <circle cx={px} cy={py} r={r * 0.42} fill="#140c0a" />
        )}
      </g>
    );
  }
  if (e === 'love') {
    return <path d={`M ${px} ${py + r * 0.9} l ${-r} ${-r} a ${r * 0.55} ${r * 0.55} 0 1 1 ${r} ${-r * 0.7} a ${r * 0.55} ${r * 0.55} 0 1 1 ${r} ${r * 0.7} Z`} fill="#e8475f" stroke={OUT} strokeWidth={r * 0.25} strokeLinejoin="round" />;
  }
  const lid = e === 'sly' || e === 'smug' ? 0.42 : 0;
  return (
    <g>
      <ellipse cx={px} cy={py} rx={r * 0.86} ry={r * 1.02} fill="#140c0a" />
      <circle cx={px - r * 0.3} cy={py - r * 0.38} r={r * 0.32} fill="#fff" />
      {lid > 0 && <path d={`M ${x - r * 1.15} ${y - r + r * 2 * lid} Q ${x} ${y - r * 1.25 + r * 2 * lid} ${x + r * 1.15} ${y - r + r * 2 * lid}`} stroke={OUT} strokeWidth={r * 0.42} strokeLinecap="round" fill="none" />}
    </g>
  );
};
const brow = (e: CritterExpr, x: number, y: number, dir: number, w: number) => {
  const d =
    e === 'angry' ? `M ${x - w * dir} ${y - w * 0.4} L ${x + w * dir} ${y + w * 0.3}` :
    e === 'scared' ? `M ${x - w * dir} ${y + w * 0.2} L ${x + w * dir} ${y - w * 0.5}` :
    e === 'surprised' || e === 'crazy' ? `M ${x - w} ${y - w * 0.3} Q ${x} ${y - w * 0.9} ${x + w} ${y - w * 0.3}` :
    e === 'sly' || e === 'smug' ? `M ${x - w * dir} ${y - w * 0.1} Q ${x} ${y - w * 0.5} ${x + w * dir} ${y - w * 0.2}` :
    e === 'grin' ? `M ${x - w * dir} ${y + w * 0.15} Q ${x - w * 0.2 * dir} ${y - w * 0.75} ${x + w * dir} ${y - w * 0.55}` :
    null;
  return d ? <path d={d} stroke={OUT} strokeWidth={w * 0.5} strokeLinecap="round" fill="none" /> : null;
};

/* ================================================================ L'UOMO-PIPISTRELLO */
export type BatFur = 'copper' | 'gold' | 'dusk';
const BATFUR: Record<BatFur, {a: string; b: string; c: string; face: string; mem: string; memL: string}> = {
  copper: {a: '#df9152', b: '#c46f36', c: '#8f4a22', face: '#f5d3a2', mem: '#7a3e2c', memL: '#a35a3e'},
  gold: {a: '#e9b25e', b: '#d18f3c', c: '#9c6424', face: '#f8deb0', mem: '#8a5230', memL: '#b07448'},
  dusk: {a: '#b67c64', b: '#9a614b', c: '#6c3f31', face: '#efcba0', mem: '#5c3240', memL: '#844c5c'},
};

/** Posa dell'ala destra (angoli assoluti in gradi, 0 = verso destra, + = verso il basso): braccio, avambraccio, 4 dita. */
type WingPose = {ua: number; fa: number; f: [number, number, number, number]; fl: number};
const W_TOP: WingPose = {ua: -58, fa: -42, f: [-62, -40, -16, 14], fl: 1};
const W_BOT: WingPose = {ua: 38, fa: 18, f: [12, 40, 66, 92], fl: 1};
const W_UP: WingPose = {ua: -6, fa: -72, f: [36, 60, 82, 102], fl: 0.86};
const W_GLIDE: WingPose = {ua: -14, fa: -18, f: [-24, 6, 36, 66], fl: 1};
const W_FOLD: WingPose = {ua: 40, fa: -100, f: [90, 95, 100, 106], fl: 1.0};
const lerpW = (a: WingPose, b: WingPose, k: number): WingPose => ({
  ua: mix(a.ua, b.ua, k), fa: mix(a.fa, b.fa, k), fl: mix(a.fl, b.fl, k), f: a.f.map((v, i) => mix(v, b.f[i], k)) as WingPose['f'],
});
/** Fase del battito (0..1): 0 ali in alto, 0.42 ali in basso (colpo veloce), poi risalita lenta con il gomito piegato. */
const flapPose = (u: number): WingPose => {
  if (u < 0.42) return lerpW(W_TOP, W_BOT, smooth(u / 0.42));
  if (u < 0.7) return lerpW(W_BOT, W_UP, smooth((u - 0.42) / 0.28));
  return lerpW(W_UP, W_TOP, smooth((u - 0.7) / 0.3));
};
const FINGER = [220, 240, 205, 165];

const Wing: React.FC<{p: WingPose; fur: (typeof BATFUR)[BatFur]; drag: number}> = ({p, fur, drag}) => {
  const S: V = {x: 66, y: -272};
  const E = pol(S, 150, p.ua);
  const Wr = pol(E, 175, p.fa);
  // le punte delle dita restano indietro rispetto al movimento (drag > 0 = l'ala sta salendo → le punte restano giù)
  const T = p.f.map((a, i) => pol(Wr, FINGER[i] * p.fl, a + drag * (8 + i * 6)));
  const H: V = {x: 70, y: -128};
  const scal = (a: V, b: V, depth = 0.34) => {
    const m = {x: (a.x + b.x) / 2, y: (a.y + b.y) / 2};
    return {x: m.x + (Wr.x - m.x) * depth, y: m.y + (Wr.y - m.y) * depth};
  };
  let d = `M ${S.x} ${S.y} L ${E.x} ${E.y} L ${Wr.x} ${Wr.y} L ${T[0].x} ${T[0].y}`;
  for (let i = 1; i < 4; i++) {
    const c = scal(T[i - 1], T[i]);
    d += ` Q ${c.x} ${c.y} ${T[i].x} ${T[i].y}`;
  }
  const ch = scal(T[3], H, 0.3);
  d += ` Q ${ch.x} ${ch.y} ${H.x} ${H.y} Z`;
  // velatura più chiara verso il polso (la membrana è sottile e lascia passare la luce)
  const inner = T.map((tp) => ({x: mix(Wr.x, tp.x, 0.62), y: mix(Wr.y, tp.y, 0.62)}));
  let d2 = `M ${Wr.x} ${Wr.y} L ${inner[0].x} ${inner[0].y}`;
  for (let i = 1; i < 4; i++) d2 += ` Q ${mix(Wr.x, (inner[i - 1].x + inner[i].x) / 2, 0.75)} ${mix(Wr.y, (inner[i - 1].y + inner[i].y) / 2, 0.75)} ${inner[i].x} ${inner[i].y}`;
  d2 += ' Z';
  return (
    <g>
      <path d={d} fill={fur.mem} stroke={OUT} strokeWidth={9} strokeLinejoin="round" />
      <path d={d2} fill={fur.memL} opacity={0.55} />
      {/* dita (ossa sottili) */}
      {T.map((tp, i) => (
        <path key={i} d={`M ${Wr.x} ${Wr.y} L ${tp.x} ${tp.y}`} stroke={OUT} strokeWidth={7} strokeLinecap="round" />
      ))}
      {/* braccio e avambraccio pelosi */}
      <path d={`M ${S.x} ${S.y} L ${E.x} ${E.y} L ${Wr.x} ${Wr.y}`} stroke={OUT} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={`M ${S.x} ${S.y} L ${E.x} ${E.y} L ${Wr.x} ${Wr.y}`} stroke={fur.b} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {/* pollice ad artiglio sul polso */}
      <path d={`M ${Wr.x} ${Wr.y} q ${8} ${-26} ${-6} ${-34}`} stroke={OUT} strokeWidth={8} strokeLinecap="round" fill="none" />
    </g>
  );
};

export type ManBatProps = {
  t: number;
  flap?: number; // fase del battito in cicli (undefined = ali ferme: glide/fold)
  open?: number; // ali ferme: 0 chiuse come un mantello … 1 distese in planata
  expr?: CritterExpr;
  look?: number;
  lookY?: number;
  blink?: boolean;
  talk?: number; // 0..1 bocca che parla
  fur?: BatFur;
  seed?: number;
  shadow?: boolean;
  hold?: React.ReactNode; // oggetto tra le mani (disegnato davanti al petto)
};

export const ManBat: React.FC<ManBatProps> = ({t, flap, open = 0, expr = 'happy', look = 0, lookY = 0, blink, talk = 0, fur: furName = 'copper', seed = 1, shadow = false, hold}) => {
  const fur = BATFUR[furName];
  const r = rand(seed * 131 + 9);
  const flying = flap !== undefined;
  const u = flying ? frac(flap) : 0;
  const pose = flying ? flapPose(u) : lerpW(W_FOLD, W_GLIDE, open);
  // l'ala che sale trascina le punte in basso, quella che scende le lascia in alto
  const drag = flying ? (u < 0.42 ? -Math.sin((u / 0.42) * Math.PI) : Math.sin(((u - 0.42) / 0.58) * Math.PI)) : 0;
  // il corpo sale dopo il colpo d'ala (ritardo), le gambe penzolano in ritardo, le orecchie oscillano
  const bodyDy = flying ? 22 * Math.cos(2 * Math.PI * (u - 0.08)) : Math.sin(t * 2.2 + seed) * 3;
  const legSwing = flying ? 10 * Math.sin(2 * Math.PI * (u - 0.3)) : 0;
  const earSwing = flying ? -7 * Math.sin(2 * Math.PI * (u - 0.18)) : Math.sin(t * 1.7 + seed) * 2;
  const bl = blink ?? blinkAt(t, seed, 2.7 + r() * 1.5);
  const mouthO = expr === 'surprised' || expr === 'scared' ? 0.8 : talk > 0 ? Math.abs(Math.sin(t * 14 + seed)) * talk : 0;
  return (
    <g>
      {shadow && <ellipse cx={0} cy={6} rx={110} ry={18} fill="#000" opacity={0.25} />}
      <g transform={`translate(0 ${bodyDy})`}>
        {/* ali dietro il corpo */}
        <Wing p={pose} fur={fur} drag={drag} />
        <g transform="scale(-1 1)">
          <Wing p={pose} fur={fur} drag={drag} />
        </g>
        {/* gambe corte con i piedini ad artiglio */}
        {[-1, 1].map((sd) => (
          <g key={sd} transform={`translate(${sd * 34} -96) rotate(${legSwing * (flying ? 1 : 0) + sd * (flying ? 6 : 0)})`}>
            <path d="M 0 0 L 0 82" stroke={OUT} strokeWidth={30} strokeLinecap="round" />
            <path d="M 0 0 L 0 82" stroke={fur.c} strokeWidth={16} strokeLinecap="round" />
            <path d={`M -16 92 q 16 -16 32 0 M 0 86 l 0 14`} stroke={OUT} strokeWidth={8} strokeLinecap="round" fill="none" />
          </g>
        ))}
        {/* corpo a fagiolo, pelo corto lucido */}
        <path d="M -92 -210 C -98 -300 -50 -336 0 -336 C 50 -336 98 -300 92 -210 C 88 -130 56 -84 0 -82 C -56 -84 -88 -130 -92 -210 Z" fill={fur.b} stroke={OUT} strokeWidth={10} />
        <path d="M -52 -220 C -56 -280 -26 -300 0 -300 C 26 -300 56 -280 52 -220 C 50 -160 30 -116 0 -114 C -30 -116 -50 -160 -52 -220 Z" fill={fur.a} />
        {Array.from({length: 7}, (_, i) => (
          <path key={i} d={`M ${-40 + i * 13} ${-150 - (i % 2) * 40} q 4 -10 0 -18`} stroke={fur.c} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.5} />
        ))}
        {hold}
        {/* testa */}
        <g transform="translate(0 -420)">
          {/* orecchie da pipistrello */}
          {[-1, 1].map((sd) => (
            <g key={sd} transform={`translate(${sd * 62} -60) rotate(${sd * (24 + earSwing)})`}>
              <path d="M -40 10 C -44 -70 -18 -134 0 -150 C 18 -134 44 -70 40 10 Z" fill={fur.b} stroke={OUT} strokeWidth={9} strokeLinejoin="round" />
              <path d="M -20 0 C -22 -60 -8 -104 0 -116 C 8 -104 22 -60 20 0 Z" fill={fur.memL} />
            </g>
          ))}
          <circle r={116} fill={fur.b} stroke={OUT} strokeWidth={10} />
          {/* ciuffo */}
          <path d="M -30 -110 q 18 -40 34 -12 q 10 -34 30 -6" stroke={OUT} strokeWidth={8} fill={fur.b} strokeLinejoin="round" />
          {/* maschera del viso giallina */}
          <path d="M -96 0 C -96 -64 -56 -70 -30 -52 Q 0 -36 30 -52 C 56 -70 96 -64 96 0 C 96 66 52 100 0 100 C -52 100 -96 66 -96 0 Z" fill={fur.face} />
          <ellipse cx={-62} cy={34} rx={18} ry={11} fill="#ff8f86" opacity={0.4} />
          <ellipse cx={62} cy={34} rx={18} ry={11} fill="#ff8f86" opacity={0.4} />
          <Eye x={-40} y={-8} e={expr} blink={bl} look={look} lookY={lookY} r={18} side={-1} />
          <Eye x={40} y={-8} e={expr} blink={bl} look={look} lookY={lookY} r={18} side={1} />
          {brow(expr, -40, -40, 1, 20)}
          {brow(expr, 40, -40, -1, 20)}
          {/* nasino a foglia */}
          <path d="M -16 22 Q 0 8 16 22 Q 10 36 0 34 Q -10 36 -16 22 Z" fill={fur.c} stroke={OUT} strokeWidth={5} strokeLinejoin="round" />
          {/* bocca */}
          {expr === 'grin' ? (
            <g>
              <path d="M -48 44 Q 0 52 48 44 Q 44 104 0 108 Q -44 104 -48 44 Z" fill="#5a1d1a" stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
              <path d="M -20 92 Q 0 78 20 92 Q 14 106 0 106 Q -14 106 -20 92 Z" fill="#ff7f86" />
              <path d="M -34 46 l 7 18 l 7 -16 M 20 47 l 7 16 l 7 -18" fill="#fff" stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
            </g>
          ) : mouthO > 0.08 ? (
            <g>
              <ellipse cx={0} cy={60} rx={22} ry={8 + mouthO * 18} fill="#5a1d1a" stroke={OUT} strokeWidth={6} />
              <path d="M -10 52 l 4 10 l 4 -10 M 6 52 l 4 10 l 4 -10" fill="#fff" stroke={OUT} strokeWidth={2} />
            </g>
          ) : expr === 'angry' || expr === 'scared' ? (
            <path d="M -26 66 Q 0 52 26 66" stroke={OUT} strokeWidth={7} strokeLinecap="round" fill="none" />
          ) : (
            <g>
              <path d={expr === 'sly' || expr === 'smug' ? 'M -22 56 Q 6 72 28 50' : 'M -30 52 Q 0 80 30 52'} stroke={OUT} strokeWidth={7} strokeLinecap="round" fill="none" />
              <path d="M -14 60 l 5 11 l 5 -9 M 8 60 l 5 10 l 4 -11" fill="#fff" stroke={OUT} strokeWidth={2.5} strokeLinejoin="round" />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

/* ================================================================ L'UNICORNO BLU (capra con un corno) */
export const PRONK = {D: 340, A: 0.18, B: 0.78};
/** Spostamento coerente col salto: avanza solo in volo (tra A e B). */
export const unicornX = (phase: number, s = 1, k = 1) => PRONK.D * s * k * (Math.floor(phase) + clamp((frac(phase) - PRONK.A) / (PRONK.B - PRONK.A)));

const Leg: React.FC<{hx: number; hy: number; foot: V; knee: number; col: string; dark: string; front: boolean}> = ({hx, hy, foot, knee, col, dark, front}) => {
  // ginocchio: piegato all'indietro per le anteriori, in avanti per le posteriori
  const mx = (hx + foot.x) / 2 + (front ? -knee : knee);
  const my = (hy + foot.y) / 2;
  return (
    <g>
      <path d={`M ${hx} ${hy} L ${mx} ${my} L ${foot.x} ${foot.y - 14}`} stroke={OUT} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={`M ${hx} ${hy} L ${mx} ${my} L ${foot.x} ${foot.y - 14}`} stroke={col} strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={`M ${foot.x - 15} ${foot.y - 20} L ${foot.x + 15} ${foot.y - 20} L ${foot.x + 17} ${foot.y} L ${foot.x - 15} ${foot.y} Z`} fill={dark} stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
    </g>
  );
};

export const MoonUnicorn: React.FC<{t: number; phase?: number; expr?: CritterExpr; seed?: number; shadow?: boolean; look?: number; graze?: number}> = ({t, phase, expr = 'happy', seed = 1, shadow = true, look = 0.4, graze = 0}) => {
  const col = {a: '#9cb6dd', b: '#7f9bc8', c: '#5c76a6', dark: '#2f3a5c', horn: '#f6e7b4'};
  const hopping = phase !== undefined;
  const u = hopping ? frac(phase) : 0.95;
  const inAir = hopping && u >= PRONK.A && u < PRONK.B;
  const v = inAir ? (u - PRONK.A) / (PRONK.B - PRONK.A) : 0;
  const air = 4 * v * (1 - v);
  // compressione al contatto: prima dello stacco (raccolta) e dopo l'atterraggio (assorbe il peso)
  const press = hopping ? (u < PRONK.A ? Math.sin((u / PRONK.A) * Math.PI * 0.5 + Math.PI * 0.5) : u >= PRONK.B ? Math.sin(((u - PRONK.B) / (1 - PRONK.B)) * Math.PI) : 0) : 0;
  const lift = air * 170;
  const pitch = inAir ? mix(-10, 9, v) : hopping ? (u < PRONK.A ? -4 * (1 - u / PRONK.A) : 6 * (1 - (u - PRONK.B) / (1 - PRONK.B))) : 0;
  const bodyY = -210 - lift + press * 26;
  const k = inAir ? 10 + 26 * Math.sin(v * Math.PI) : press * 34;
  const lag = inAir ? Math.cos(v * Math.PI) : -press;
  const breath = !hopping ? Math.sin(t * 2.1 + seed) * 2 : 0;
  const bl = blinkAt(t, seed, 3.3);
  // in volo le zampe si raccolgono un po' sotto la pancia (piedi alzati rispetto alla linea delle anche)
  const legLen = 150 - (inAir ? 26 * Math.sin(v * Math.PI) : press * 26);
  const R = (x: number, y: number): V => {
    const a = rad(pitch);
    return {x: x * Math.cos(a) - y * Math.sin(a), y: bodyY + breath + x * Math.sin(a) + y * Math.cos(a)};
  };
  const fH = R(80, 30);
  const rH = R(-86, 30);
  const feet = (h: V, dx: number) => ({x: h.x + dx, y: inAir ? h.y + legLen : 0});
  const headA = graze ? 40 * graze : pitch * 0.6 + lag * 6;
  const neckB = R(96, -40);
  const headP = {x: neckB.x + 74 + graze * 30, y: neckB.y - 104 + graze * 170};
  return (
    <g>
      {shadow && <ellipse cx={0} cy={6} rx={170 * (1 - air * 0.3)} ry={22 * (1 - air * 0.3)} fill="#000" opacity={0.24 * (1 - air * 0.5)} />}
      {/* zampe lontane (più scure) */}
      <Leg hx={fH.x - 18} hy={fH.y} foot={feet(fH, inAir ? 10 : 6)} knee={k} col={col.c} dark={col.dark} front />
      <Leg hx={rH.x - 18} hy={rH.y} foot={feet(rH, inAir ? -8 : -10)} knee={k} col={col.c} dark={col.dark} front={false} />
      {/* coda a ciuffo dritta (oscilla in ritardo) */}
      <g transform={`translate(${R(-140, -20).x} ${R(-140, -20).y}) rotate(${-30 + lag * 18})`}>
        <path d="M 0 0 C -10 -40 -40 -60 -30 -84 C -10 -70 10 -40 12 -4 Z" fill={col.a} stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
      </g>
      {/* corpo */}
      <g transform={`translate(0 ${bodyY + breath}) rotate(${pitch})`}>
        <path d="M -150 -10 C -160 -70 -100 -88 -20 -86 C 70 -88 150 -70 156 -6 C 160 50 100 74 0 72 C -100 74 -146 50 -150 -10 Z" fill={col.b} stroke={OUT} strokeWidth={10} />
        <path d="M -110 -40 C -60 -66 60 -66 120 -40" stroke={col.a} strokeWidth={22} strokeLinecap="round" fill="none" opacity={0.7} />
        <path d="M -100 50 Q 0 70 100 50" stroke={col.c} strokeWidth={10} strokeLinecap="round" fill="none" opacity={0.5} />
      </g>
      {/* collo da capra: tubo spesso dalla spalla alla nuca */}
      <path d={`M ${neckB.x} ${neckB.y} Q ${neckB.x + 40} ${neckB.y - 70} ${headP.x - 18} ${headP.y + 6}`} stroke={OUT} strokeWidth={86} strokeLinecap="round" fill="none" />
      <path d={`M ${neckB.x} ${neckB.y} Q ${neckB.x + 40} ${neckB.y - 70} ${headP.x - 18} ${headP.y + 6}`} stroke={col.b} strokeWidth={66} strokeLinecap="round" fill="none" />
      <path d={`M ${neckB.x - 6} ${neckB.y - 20} Q ${neckB.x + 30} ${neckB.y - 80} ${headP.x - 30} ${headP.y - 10}`} stroke={col.a} strokeWidth={14} strokeLinecap="round" fill="none" opacity={0.6} />
      <g transform={`translate(${headP.x} ${headP.y}) rotate(${headA})`}>
        {/* orecchio orizzontale da capra (sbatte in ritardo) */}
        <g transform={`translate(-30 -16) rotate(${-150 + lag * 22})`}>
          <path d="M 0 -14 C 40 -20 70 -6 78 0 C 70 8 40 20 0 14 Z" fill={col.b} stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
        </g>
        {/* corno a spirale leggermente inclinato in avanti */}
        <g transform="translate(14 -50) rotate(28)">
          <path d="M -14 0 L 0 -124 L 14 0 Z" fill={col.horn} stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
          {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${-12 + i * 3} ${-14 - i * 26} L ${10 - i * 3} ${-26 - i * 26}`} stroke="#c9a85a" strokeWidth={4} />)}
        </g>
        <path d="M -54 -20 C -56 -60 0 -70 40 -44 C 80 -20 104 8 96 30 C 86 50 40 44 0 34 C -40 28 -54 10 -54 -20 Z" fill={col.b} stroke={OUT} strokeWidth={9} strokeLinejoin="round" />
        <ellipse cx={86} cy={22} rx={16} ry={12} fill={col.c} />
        <circle cx={92} cy={18} r={4} fill={OUT} />
        {/* barba che dondola */}
        <g transform={`translate(54 40) rotate(${lag * 16})`}>
          <path d="M -14 -6 C -16 30 -4 54 4 66 C 10 50 16 26 14 -6 Z" fill="#e7eef8" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
        </g>
        <path d="M 60 38 Q 74 44 86 38" stroke={OUT} strokeWidth={5} strokeLinecap="round" fill="none" />
        <Eye x={16} y={-20} e={expr} blink={bl} look={look} lookY={0} r={13} />
        {brow(expr, 16, -44, -1, 14)}
      </g>
      {/* zampe vicine */}
      <Leg hx={fH.x + 14} hy={fH.y} foot={feet(fH, inAir ? 30 : 34)} knee={k} col={col.b} dark={col.dark} front />
      <Leg hx={rH.x + 12} hy={rH.y} foot={feet(rH, inAir ? 14 : 18)} knee={k} col={col.b} dark={col.dark} front={false} />
    </g>
  );
};

/* ================================================================ IL CASTORO CHE CAMMINA SU DUE ZAMPE */
export const BEAVER = {L: 64};
/** Spostamento coerente col passo: 2 passi per ciclo, ogni piede resta piantato per mezzo ciclo. */
export const beaverX = (phase: number, s = 1) => 2 * BEAVER.L * s * phase;

export const Beaver: React.FC<{t: number; phase?: number; expr?: CritterExpr; baby?: boolean; seed?: number; shadow?: boolean; look?: number; smokePipe?: boolean}> = ({t, phase, expr = 'happy', baby = true, seed = 1, shadow = true, look = 0.4}) => {
  const col = {a: '#b8844f', b: '#9a6a3e', c: '#6e4826', belly: '#d6ad7a', tail: '#4d3b36', tailL: '#6a544c', tooth: '#f7d36a'};
  const walking = phase !== undefined;
  const ph = walking ? phase : 0;
  const L = BEAVER.L;
  const foot = (off: number) => {
    const uu = frac(ph + off);
    if (!walking) return {x: off ? -18 : 22, y: 0};
    if (uu < 0.5) return {x: L / 2 - (uu / 0.5) * L, y: 0};
    const w = (uu - 0.5) / 0.5;
    return {x: -L / 2 + smooth(w) * L, y: -Math.sin(w * Math.PI) * 26};
  };
  const fA = foot(0);
  const fB = foot(0.5);
  const bob = walking ? -5 * (1 - Math.cos(4 * Math.PI * ph)) : Math.sin(t * 2 + seed) * 2;
  const sway = walking ? 4 * Math.sin(2 * Math.PI * ph) : 0;
  const tailA = walking ? 5 * Math.sin(2 * Math.PI * ph + 1) : 0;
  const bl = blinkAt(t, seed, 3);
  const babyBl = blinkAt(t, seed + 7, 2.4);
  const LegB: React.FC<{f: V; far: boolean}> = ({f, far}) => (
    <g>
      <path d={`M ${far ? -16 : 8} ${-86 + bob} Q ${f.x + 6} ${(f.y - 86 + bob) / 2} ${f.x} ${f.y - 12}`} stroke={OUT} strokeWidth={42} strokeLinecap="round" fill="none" />
      <path d={`M ${far ? -16 : 8} ${-86 + bob} Q ${f.x + 6} ${(f.y - 86 + bob) / 2} ${f.x} ${f.y - 12}`} stroke={far ? col.c : col.b} strokeWidth={28} strokeLinecap="round" fill="none" />
      {/* piede palmato */}
      <path d={`M ${f.x - 26} ${f.y} Q ${f.x - 30} ${f.y - 22} ${f.x} ${f.y - 20} L ${f.x + 46} ${f.y - 12} Q ${f.x + 52} ${f.y} ${f.x + 40} ${f.y + 2} Z`} fill={far ? '#3e2c22' : '#55402f'} stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
    </g>
  );
  return (
    <g>
      {shadow && <ellipse cx={-50} cy={6} rx={170} ry={20} fill="#000" opacity={0.24} />}
      {/* coda piatta a squame che striscia dietro */}
      <g transform={`translate(-50 -70) rotate(${tailA})`}>
        <path d="M 0 0 C -40 20 -80 60 -150 64 C -210 66 -236 50 -230 34 C -222 14 -170 20 -120 4 C -80 -8 -40 -20 0 -24 Z" fill={col.tail} stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
        {Array.from({length: 6}, (_, i) => <path key={i} d={`M ${-60 - i * 28} ${20 + i * 6} l -14 16 M ${-70 - i * 28} ${12 + i * 6} l 14 18`} stroke={col.tailL} strokeWidth={4} strokeLinecap="round" />)}
      </g>
      <LegB f={fB} far />
      <g transform={`translate(0 ${bob}) rotate(${sway} 0 -90)`}>
        {/* corpo a pera */}
        <path d="M -96 -150 C -110 -260 -60 -320 10 -320 C 80 -320 110 -250 100 -150 C 94 -80 60 -60 0 -58 C -60 -60 -90 -90 -96 -150 Z" fill={col.b} stroke={OUT} strokeWidth={10} />
        <path d="M -20 -150 C -24 -250 30 -276 70 -250 C 92 -200 86 -110 40 -82 C 10 -76 -16 -100 -20 -150 Z" fill={col.belly} />
        {/* il piccolo in braccio */}
        {baby && (
          <g transform="translate(70 -262)">
            <ellipse cx={0} cy={10} rx={56} ry={46} fill={col.a} stroke={OUT} strokeWidth={8} />
            <circle cx={22} cy={-34} r={36} fill={col.a} stroke={OUT} strokeWidth={8} />
            <circle cx={4} cy={-62} r={11} fill={col.b} stroke={OUT} strokeWidth={5} />
            <ellipse cx={52} cy={-28} rx={12} ry={9} fill={OUT} />
            <Eye x={28} y={-42} e="happy" blink={babyBl} look={0.5} lookY={0} r={7} />
            <rect x={42} y={-18} width={9} height={11} rx={2} fill={col.tooth} stroke={OUT} strokeWidth={3} />
          </g>
        )}
        {/* braccia che lo tengono */}
        <path d="M 0 -250 Q 60 -170 128 -232" stroke={OUT} strokeWidth={30} strokeLinecap="round" fill="none" />
        <path d="M 0 -250 Q 60 -170 128 -232" stroke={col.b} strokeWidth={17} strokeLinecap="round" fill="none" />
        <circle cx={128} cy={-234} r={14} fill={col.c} stroke={OUT} strokeWidth={6} />
        {/* testa */}
        <g transform={`translate(26 -366) rotate(${sway * -0.6 + (walking ? 2 * Math.sin(4 * Math.PI * ph + 0.8) : 0)})`}>
          <circle cx={-40} cy={-58} r={24} fill={col.b} stroke={OUT} strokeWidth={8} />
          <circle cx={-40} cy={-58} r={11} fill={col.c} />
          <path d="M -86 10 C -96 -60 -40 -96 20 -88 C 80 -80 116 -40 112 10 C 108 54 60 70 0 66 C -50 64 -80 46 -86 10 Z" fill={col.b} stroke={OUT} strokeWidth={10} />
          <ellipse cx={74} cy={14} rx={46} ry={34} fill={col.belly} />
          <ellipse cx={108} cy={-4} rx={18} ry={13} fill="#2a1a14" stroke={OUT} strokeWidth={4} />
          {/* dentoni arancioni */}
          <path d="M 80 40 L 80 70 L 104 70 L 104 38 Z M 92 40 L 92 70" fill={col.tooth} stroke={OUT} strokeWidth={5} strokeLinejoin="round" />
          <path d="M 56 34 Q 80 46 112 30" stroke={OUT} strokeWidth={6} strokeLinecap="round" fill="none" />
          <g stroke={OUT} strokeWidth={3} opacity={0.7}>
            <path d="M 96 18 q 30 -4 50 -14 M 96 26 q 30 4 52 6" fill="none" />
          </g>
          <Eye x={40} y={-28} e={expr} blink={bl} look={look} lookY={0} r={13} />
          {brow(expr, 40, -52, -1, 14)}
        </g>
      </g>
      <LegB f={fA} far={false} />
    </g>
  );
};

/* ================================================================ IL SOLE E LA LUNA CON LA FACCIA */
export const SunFace: React.FC<{t: number; r?: number; expr?: CritterExpr; wink?: number; talk?: number; spin?: number}> = ({t, r = 200, expr = 'sly', wink = 0, talk = 0, spin = 0}) => {
  const bl = blinkAt(t, 3, 2.8);
  const m = talk > 0 ? Math.abs(Math.sin(t * 13)) * talk : 0;
  return (
    <g>
      <g transform={`rotate(${t * 12 + spin})`}>
        {Array.from({length: 16}, (_, i) => (
          <path key={i} d={`M ${-r * 0.16} ${-r * 1.02} L 0 ${-r * (i % 2 ? 1.36 : 1.56)} L ${r * 0.16} ${-r * 1.02} Z`} transform={`rotate(${i * 22.5})`} fill={i % 2 ? '#f6b23a' : '#ffcf4a'} stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
        ))}
      </g>
      <circle r={r * 1.04} fill="#ffd458" stroke={OUT} strokeWidth={10} />
      <circle cx={-r * 0.2} cy={-r * 0.24} r={r * 0.7} fill="#ffe489" opacity={0.6} />
      <ellipse cx={-r * 0.56} cy={r * 0.22} rx={r * 0.17} ry={r * 0.1} fill="#ff8d5a" opacity={0.55} />
      <ellipse cx={r * 0.56} cy={r * 0.22} rx={r * 0.17} ry={r * 0.1} fill="#ff8d5a" opacity={0.55} />
      <Eye x={-r * 0.34} y={-r * 0.12} e={expr} blink={bl} look={0.4} lookY={0} r={r * 0.11} />
      {wink > 0.5 ? <path d={`M ${r * 0.22} ${-r * 0.1} Q ${r * 0.34} ${-r * 0.2} ${r * 0.46} ${-r * 0.1}`} stroke={OUT} strokeWidth={r * 0.05} strokeLinecap="round" fill="none" /> : <Eye x={r * 0.34} y={-r * 0.12} e={expr} blink={bl} look={0.4} lookY={0} r={r * 0.11} />}
      {brow(expr, -r * 0.34, -r * 0.32, 1, r * 0.12)}
      {brow(expr, r * 0.34, -r * 0.32, -1, r * 0.12)}
      {m > 0.1 ? (
        <ellipse cx={0} cy={r * 0.38} rx={r * 0.2} ry={r * (0.06 + m * 0.14)} fill="#7a2a1a" stroke={OUT} strokeWidth={r * 0.035} />
      ) : (
        <path d={`M ${-r * 0.3} ${r * 0.3} Q ${r * 0.05} ${r * 0.52} ${r * 0.34} ${r * 0.22}`} stroke={OUT} strokeWidth={r * 0.05} strokeLinecap="round" fill="none" />
      )}
    </g>
  );
};

export const MoonFace: React.FC<{t: number; r?: number; expr?: CritterExpr; look?: number; talk?: number; tongue?: number}> = ({t, r = 260, expr = 'angry', look = 0, talk = 0, tongue = 0}) => {
  const bl = blinkAt(t, 5, 3.4);
  const m = talk > 0 ? Math.abs(Math.sin(t * 12)) * talk : 0;
  const crater = (x: number, y: number, rr: number, i: number) => (
    <g key={i}>
      <circle cx={x * r} cy={y * r} r={rr * r} fill="#cfc6ae" stroke="#a89e86" strokeWidth={r * 0.02} />
      <path d={`M ${(x - rr * 0.7) * r} ${(y + rr * 0.3) * r} A ${rr * r * 0.8} ${rr * r * 0.8} 0 0 0 ${(x + rr * 0.6) * r} ${(y + rr * 0.5) * r}`} stroke="#f4eedc" strokeWidth={r * 0.02} fill="none" opacity={0.7} />
    </g>
  );
  return (
    <g>
      <circle r={r * 1.18} fill="#fff6d8" opacity={0.18} />
      <circle r={r} fill="#ece4cc" stroke={OUT} strokeWidth={10} />
      <path d={`M ${r * 0.2} ${-r * 0.98} A ${r} ${r} 0 0 1 ${r * 0.2} ${r * 0.98} A ${r * 1.1} ${r * 1.1} 0 0 0 ${r * 0.2} ${-r * 0.98} Z`} fill="#d9cfb2" opacity={0.6} />
      {[[-0.55, -0.55, 0.13], [0.5, -0.6, 0.1], [0.66, 0.4, 0.12], [-0.68, 0.38, 0.09], [0.1, 0.72, 0.08], [-0.2, -0.82, 0.06]].map(([x, y, rr], i) => crater(x, y, rr, i))}
      <ellipse cx={-r * 0.5} cy={r * 0.2} rx={r * 0.15} ry={r * 0.08} fill="#f0a08a" opacity={0.45} />
      <ellipse cx={r * 0.5} cy={r * 0.2} rx={r * 0.15} ry={r * 0.08} fill="#f0a08a" opacity={0.45} />
      <Eye x={-r * 0.3} y={-r * 0.12} e={expr} blink={bl} look={look} lookY={0} r={r * 0.1} side={-1} />
      <Eye x={r * 0.3} y={-r * 0.12} e={expr} blink={bl} look={look} lookY={0} r={r * 0.1} side={1} />
      {brow(expr, -r * 0.3, -r * 0.32, 1, r * 0.12)}
      {brow(expr, r * 0.3, -r * 0.32, -1, r * 0.12)}
      {m > 0.1 ? (
        <ellipse cx={0} cy={r * 0.38} rx={r * 0.18} ry={r * (0.05 + m * 0.12)} fill="#6a2a22" stroke={OUT} strokeWidth={r * 0.03} />
      ) : expr === 'crazy' || tongue > 0 ? (
        <g>
          <path d={`M ${-r * 0.32} ${r * 0.3} Q 0 ${r * 0.62} ${r * 0.32} ${r * 0.3} Z`} fill="#6a2a22" stroke={OUT} strokeWidth={r * 0.035} strokeLinejoin="round" />
          <path d={`M ${-r * 0.08} ${r * 0.42} q ${r * 0.1} ${r * (0.12 + tongue * 0.12)} ${r * 0.2} 0`} fill="#ff7f8a" stroke={OUT} strokeWidth={r * 0.025} />
        </g>
      ) : (
        <path d={expr === 'angry' ? `M ${-r * 0.24} ${r * 0.42} Q 0 ${r * 0.3} ${r * 0.24} ${r * 0.42}` : `M ${-r * 0.26} ${r * 0.32} Q 0 ${r * 0.48} ${r * 0.26} ${r * 0.32}`} stroke={OUT} strokeWidth={r * 0.04} strokeLinecap="round" fill="none" />
      )}
    </g>
  );
};
