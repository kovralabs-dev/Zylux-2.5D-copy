import React from 'react';
import {OUT} from './Character';
import {fbm} from './fx';
import {clamp, mix, rand} from './anim';

/* =====================================================================
 * L'EMÙ (Short "The Emu War") nello stile della guida: contorno marrone spesso, colori pieni, occhio a puntino,
 * sopracciglio spesso, niente dettagli realistici. Vista di profilo, becco verso destra (scale(-1 1) per girarlo).
 * Origine = a terra sotto l'anca; y verso l'alto negativo. Altezza in piedi ≈ 650 px a scala 1 (come i personaggi).
 *
 * Animazione (richiesta dell'utente: QUALITÀ dei movimenti):
 *  - zampe a due segmenti con l'articolazione all'indietro (cinematica inversa), dita che si chiudono in volo;
 *  - CORSA: appoggio breve (fase di volo), piede fermo a terra mentre il corpo avanza → emuX() dà lo spostamento giusto;
 *  - CAMMINATA: testa che "resta ferma nell'aria" e poi scatta in avanti (head-bob dei veri uccelli);
 *  - corpo che rimbalza 2 volte per ciclo, collo e piume che seguono in ritardo (follow-through), piume che
 *    restano indietro nella corsa; da fermo respiro e piccoli scatti della testa da uccello.
 * ===================================================================== */

export type EmuExpr = 'neutral' | 'smug' | 'surprised' | 'angry' | 'happy' | 'sly' | 'curious' | 'scared' | 'proud';
export type Gait = 'stand' | 'walk' | 'run';

const L1 = 150; // coscia visibile: ginocchio → caviglia
const L2 = 178; // tarso: caviglia → piede
const GAIT = {
  run: {L: 300, duty: 0.36, lift: 138, bob: 15, lean: 10},
  walk: {L: 190, duty: 0.62, lift: 70, bob: 7, lean: 3},
  stand: {L: 0, duty: 1, lift: 0, bob: 0, lean: 0},
};

/** Spostamento orizzontale coerente col passo (piedi fermi a terra): f = cicli al secondo. */
export const emuX = (seconds: number, f: number, gait: Gait = 'run', s = 1) => (gait === 'stand' ? 0 : (seconds * GAIT[gait].L * f * s) / GAIT[gait].duty);

const frac = (x: number) => x - Math.floor(x);
const smooth = (x: number) => x * x * (3 - 2 * x);
const deg = (a: number) => (a * Math.PI) / 180;
type P = {x: number; y: number};
const rot = (p: P, a: number, o: P = {x: 0, y: 0}): P => {
  const c = Math.cos(deg(a));
  const s = Math.sin(deg(a));
  return {x: o.x + (p.x - o.x) * c - (p.y - o.y) * s, y: o.y + (p.x - o.x) * s + (p.y - o.y) * c};
};

/** Piede rispetto all'anca per una zampa con fase p (0..1): appoggio (fermo a terra) e slancio. */
const foot = (p: number, g: (typeof GAIT)['run']) => {
  if (p < g.duty) {
    const u = p / g.duty;
    return {x: g.L / 2 - u * g.L, y: 0, swing: 0};
  }
  const q = (p - g.duty) / (1 - g.duty);
  // il piede si stacca e sale ancora dietro (calcio all'indietro), poi passa sotto il corpo e si allunga in avanti
  const k = smooth(Math.pow(q, 1.6));
  const up = Math.sin(Math.PI * Math.pow(q, 0.8));
  return {x: -g.L / 2 + g.L * k - Math.sin(Math.PI * q) * g.L * 0.08, y: -g.lift * up, swing: up};
};

/** Caviglia (articolazione all'indietro) con cinematica inversa a due segmenti. */
const ankle = (k: P, f: P): P => {
  const dx = f.x - k.x;
  const dy = f.y - k.y;
  const d = Math.min(Math.hypot(dx, dy), L1 + L2 - 1);
  const th = Math.atan2(dy, dx);
  const al = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  return {x: k.x + L1 * Math.cos(th + al), y: k.y + L1 * Math.sin(th + al)};
};

/** Forma "a ciuffi" attorno a un'ellisse: le piume pendono verso il basso e restano indietro nel vento (trail). */
const shaggy = (cx: number, cy: number, rx: number, ry: number, seed: number, sway: number, trail: number, hang = 1) => {
  const r = rand(seed);
  const n = 34;
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const down = Math.max(0, sa); // 0 sopra, 1 sotto
    const back = Math.max(0, -ca);
    const base = {x: cx + ca * rx, y: cy + sa * ry};
    const len = (8 + down * 34 + back * down * 26) * hang * (0.75 + r() * 0.5);
    // punta della piuma: verso fuori e verso il basso, spinta indietro dal vento e dondolante
    const tipDir = {x: ca * 0.55 - trail * (0.4 + down * 0.6), y: sa * 0.55 + down * 0.9 + 0.2};
    const tip = {x: base.x + tipDir.x * len + sway * down * len * 0.9, y: base.y + tipDir.y * len};
    const a2 = ((i + 0.5) / n) * Math.PI * 2;
    const inner = {x: cx + Math.cos(a2) * rx * 0.97, y: cy + Math.sin(a2) * ry * 0.97};
    pts.push(`${tip.x.toFixed(1)} ${tip.y.toFixed(1)}`, `${inner.x.toFixed(1)} ${inner.y.toFixed(1)}`);
  }
  return 'M ' + pts.join(' L ') + ' Z';
};

/** Collo rastremato lungo una curva di Bézier cubica (larghezza da w0 alla base a w1 in cima). */
const neckPath = (a: P, b: P, c: P, d: P, w0: number, w1: number) => {
  const N = 14;
  const L: P[] = [];
  const R: P[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const v = 1 - u;
    const p = {
      x: v * v * v * a.x + 3 * v * v * u * b.x + 3 * v * u * u * c.x + u * u * u * d.x,
      y: v * v * v * a.y + 3 * v * v * u * b.y + 3 * v * u * u * c.y + u * u * u * d.y,
    };
    const tx = 3 * v * v * (b.x - a.x) + 6 * v * u * (c.x - b.x) + 3 * u * u * (d.x - c.x);
    const ty = 3 * v * v * (b.y - a.y) + 6 * v * u * (c.y - b.y) + 3 * u * u * (d.y - c.y);
    const n = Math.hypot(tx, ty) || 1;
    const w = mix(w0, w1, Math.pow(u, 0.8)) / 2;
    L.push({x: p.x - (ty / n) * w, y: p.y + (tx / n) * w});
    R.push({x: p.x + (ty / n) * w, y: p.y - (tx / n) * w});
  }
  const f = (p: P) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  return {d: `M ${L.map(f).join(' L ')} L ${R.reverse().map(f).join(' L ')} Z`, at: (u: number) => {
    const v = 1 - u;
    return {x: v * v * v * a.x + 3 * v * v * u * b.x + 3 * v * u * u * c.x + u * u * u * d.x, y: v * v * v * a.y + 3 * v * v * u * b.y + 3 * v * u * u * c.y + u * u * u * d.y};
  }};
};

type Brow = [number, number]; // [alzata, inclinazione: + = arrabbiato (interno giù)]
const FACE: Record<EmuExpr, {brow: Brow; eye: 'dot' | 'O' | 'half' | 'happy'; lid?: number; beak?: number}> = {
  neutral: {brow: [0, 0], eye: 'dot'},
  smug: {brow: [-4, -8], eye: 'half', lid: 0.42},
  sly: {brow: [-8, 12], eye: 'half', lid: 0.5},
  surprised: {brow: [-16, -4], eye: 'O', beak: 0.45},
  scared: {brow: [-12, -16], eye: 'O', beak: 0.25},
  angry: {brow: [6, 22], eye: 'dot', beak: 0.3},
  happy: {brow: [-10, -4], eye: 'happy', beak: 0.35},
  curious: {brow: [-14, -6], eye: 'dot'},
  proud: {brow: [-6, -10], eye: 'half', lid: 0.3},
};

/** Piccoli scatti della testa da uccello quando sta fermo: valori a gradini con transizione rapidissima. */
const birdTwitch = (t: number, seed: number) => {
  const every = 0.7 + rand(seed)() * 0.5;
  const k = Math.floor(t / every);
  const pick = (kk: number) => {
    const r = rand(kk * 131 + seed * 7);
    return {x: (r() - 0.5) * 22, y: (r() - 0.5) * 16, a: (r() - 0.5) * 18};
  };
  const a = pick(k - 1);
  const b = pick(k);
  const u = smooth(clamp((t - k * every) / 0.07));
  return {x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), a: mix(a.a, b.a, u)};
};

export type EmuProps = {
  t: number;
  gait?: Gait;
  phase?: number; // cicli del passo (fase continua: f · secondi)
  expr?: EmuExpr;
  look?: number;
  head?: 'side' | 'front'; // testa di profilo o girata verso la camera
  turn?: number; // schiacciamento orizzontale della testa durante la girata (0..1)
  beak?: number; // becco aperto 0..1 (sovrascrive l'espressione)
  blink?: boolean;
  neck?: number; // gradi in più verso avanti
  peck?: number; // 0..1 testa giù a beccare
  tall?: number; // 0..1 collo dritto e alto (allerta, sentinella)
  leader?: boolean; // piumaggio nero e cresta più grande
  hat?: number; // 0 nessuno, 1 cappello "slouch" rubato sulla testa
  seed?: number;
  speed?: number; // moltiplica il vento sulle piume (0 fermo)
  shadow?: boolean;
  dark?: number; // 0..1 scurisce (sagome lontane)
  wink?: boolean; // strizza l'occhio (testa di fronte)
};

export const Emu: React.FC<EmuProps> = ({
  t, gait = 'stand', phase = 0, expr = 'neutral', look = 0, head = 'side', turn = 0, beak, blink = false, neck = 0, peck = 0, tall = 0, leader = false, hat = 0, seed = 1,
  speed, shadow = true, dark = 0, wink = false,
}) => {
  const g = GAIT[gait];
  const moving = gait !== 'stand';
  const ph = phase;
  const face = FACE[expr];
  // rimbalzo del corpo: più basso a metà appoggio di ciascuna zampa (2 volte per ciclo)
  const cyc = moving ? 2 * Math.PI * 2 * (ph - g.duty / 2) : 0;
  const breathe = moving ? 0 : Math.sin(t * 2.4 + seed) * 3;
  const bobY = moving ? g.bob * Math.cos(cyc) : breathe;
  const lag = moving ? Math.cos(cyc - 1.1) : Math.sin(t * 2.4 + seed - 1.1) * 0.25; // ritardo per collo e piume
  const tilt = g.lean + (moving ? 2.5 * Math.cos(cyc - 0.6) : 0) + fbm(t * 0.4, seed) * 2;
  const wind = speed ?? (gait === 'run' ? 1 : gait === 'walk' ? 0.3 : 0);

  // anca e corpo
  const K: P = {x: 6, y: -292 + bobY};
  const bodyC = rot({x: -26, y: -378 + bobY}, tilt, K);
  const neckBase = rot({x: 104, y: -440 + bobY}, tilt, K);

  // testa: posizione di riposo per andatura, sentinella, beccata, head-bob della camminata, scatti da fermo
  const tw = moving ? {x: 0, y: 0, a: 0} : birdTwitch(t, seed);
  const rest: P = gait === 'run' ? {x: 150, y: -150} : gait === 'walk' ? {x: 78, y: -212} : {x: 52, y: -222};
  const up: P = {x: 36, y: -262};
  let hp: P = {x: neckBase.x + mix(rest.x, up.x, tall) + tw.x * (1 - tall), y: neckBase.y + mix(rest.y, up.y, tall) + tw.y};
  if (gait === 'walk') {
    // la testa resta ferma nel mondo per il 70% del passo, poi scatta in avanti
    const st = frac(ph * 2);
    const A = 30;
    const off = st < 0.7 ? A - (2 * A * st) / 0.7 : -A + 2 * A * smooth((st - 0.7) / 0.3);
    hp = {x: hp.x + off, y: hp.y + Math.abs(off) * 0.15};
  }
  if (gait === 'run') hp = {x: hp.x + lag * 10, y: hp.y + lag * 12};
  hp = rot(hp, neck, neckBase);
  const ground: P = {x: neckBase.x + 170, y: -40};
  hp = {x: mix(hp.x, ground.x, peck), y: mix(hp.y, ground.y, peck)};
  const headA = (gait === 'run' ? -tilt * 0.6 + lag * 4 : tw.a * 0.6) + peck * 78 + neck * 0.3;

  // collo a S
  const c1 = {x: neckBase.x + 28 + peck * 70, y: neckBase.y - 70 - peck * 30};
  const c2 = {x: hp.x - mix(gait === 'run' ? 70 : 30, 20, peck) - lag * 8, y: hp.y + mix(gait === 'run' ? 40 : 90, -200, peck)};
  const nk = neckPath(neckBase, c1, c2, {x: hp.x - 8, y: hp.y + 10}, 66, 30);

  // zampe
  const legs = [0, 0.5].map((off, j) => {
    const p = frac(ph + off);
    const f = moving ? foot(p, g) : {x: j ? -26 : 30, y: 0, swing: 0};
    const kk = {x: K.x + (j ? -14 : 10), y: K.y + 8};
    const F = {x: K.x + f.x, y: f.y};
    const A = ankle(kk, F);
    return {kk, A, F, swing: f.swing, near: j === 0};
  });

  const shade = (c: string) => (dark > 0 ? mixHex(c, '#2a1d16', dark) : c);
  const plum = leader ? ['#3e3029', '#2e231d', '#1f1814'] : ['#86694f', '#6c533e', '#4e3a2b'];
  const P0 = shade(plum[0]);
  const P1 = shade(plum[1]);
  const P2 = shade(plum[2]);
  const SKIN = shade(leader ? '#5e7698' : '#7d93b3');
  const LEG = shade('#8c7c66');
  const LEGD = shade('#6c5e4c');
  const sway = lag * 0.22 * (moving ? 1 : 0.4);
  const r = rand(seed * 17 + 3);
  const strokes = Array.from({length: 16}, () => ({x: (r() - 0.5) * 260, y: (r() - 0.3) * 150, l: 18 + r() * 26, a: 70 + (r() - 0.5) * 40}));

  const Leg = ({kk, A, F, swing, near}: (typeof legs)[0]) => {
    const toeA = swing * 62; // dita che si chiudono in volo
    const tc = near ? LEG : LEGD;
    const toes = [
      {a: -6, l: 64},
      {a: 6, l: 54},
      {a: 18, l: 44},
    ].map((d, i) => {
      const a = deg(d.a + toeA);
      const e = {x: F.x + Math.cos(a) * d.l, y: F.y + Math.sin(a) * d.l * 0.7 + 4};
      const m = {x: (F.x + e.x) / 2, y: (F.y + e.y) / 2 - 6};
      return <path key={i} d={`M ${F.x} ${F.y} Q ${m.x} ${m.y} ${e.x} ${e.y}`} stroke={OUT} strokeWidth={17} strokeLinecap="round" fill="none" />;
    });
    const toesFill = [
      {a: -6, l: 64},
      {a: 6, l: 54},
      {a: 18, l: 44},
    ].map((d, i) => {
      const a = deg(d.a + toeA);
      const e = {x: F.x + Math.cos(a) * d.l, y: F.y + Math.sin(a) * d.l * 0.7 + 4};
      const m = {x: (F.x + e.x) / 2, y: (F.y + e.y) / 2 - 6};
      return <path key={i} d={`M ${F.x} ${F.y} Q ${m.x} ${m.y} ${e.x} ${e.y}`} stroke={tc} strokeWidth={7} strokeLinecap="round" fill="none" />;
    });
    // squame sul tarso
    const sc = Array.from({length: 5}, (_, i) => {
      const u = 0.25 + i * 0.13;
      const p = {x: mix(A.x, F.x, u), y: mix(A.y, F.y, u)};
      const ang = Math.atan2(F.y - A.y, F.x - A.x) + Math.PI / 2;
      return <path key={i} d={`M ${p.x - Math.cos(ang) * 8} ${p.y - Math.sin(ang) * 8} L ${p.x + Math.cos(ang) * 8} ${p.y + Math.sin(ang) * 8}`} stroke={OUT} strokeWidth={3} opacity={0.35} />;
    });
    // "pantaloni" di piume sulla parte alta della coscia: tratto spesso del colore del corpo con 3 punte in fondo
    const mid = {x: mix(kk.x, A.x, 0.5), y: mix(kk.y, A.y, 0.5)};
    const ux = A.x - kk.x;
    const uy = A.y - kk.y;
    const ul = Math.hypot(ux, uy) || 1;
    const nx = -uy / ul;
    const ny = ux / ul;
    const tips = [-1, 0, 1].map((k) => {
      const b = {x: mid.x + nx * k * 18, y: mid.y + ny * k * 18};
      const tp = {x: b.x + (ux / ul) * 26 - wind * 8, y: b.y + (uy / ul) * 26};
      return `M ${(b.x - nx * 10).toFixed(1)} ${(b.y - ny * 10).toFixed(1)} L ${tp.x.toFixed(1)} ${tp.y.toFixed(1)} L ${(b.x + nx * 10).toFixed(1)} ${(b.y + ny * 10).toFixed(1)} Z`;
    });
    return (
      <g>
        <path d={`M ${kk.x} ${kk.y} L ${A.x} ${A.y}`} stroke={OUT} strokeWidth={46} strokeLinecap="round" />
        <path d={`M ${kk.x} ${kk.y} L ${A.x} ${A.y}`} stroke={tc} strokeWidth={30} strokeLinecap="round" />
        <path d={`M ${A.x} ${A.y} L ${F.x} ${F.y}`} stroke={OUT} strokeWidth={30} strokeLinecap="round" />
        <path d={`M ${A.x} ${A.y} L ${F.x} ${F.y}`} stroke={tc} strokeWidth={16} strokeLinecap="round" />
        {sc}
        <circle cx={A.x} cy={A.y} r={15} fill={tc} stroke={OUT} strokeWidth={7} />
        {tips.map((d, i) => <path key={i} d={d} fill={near ? P1 : P2} stroke={OUT} strokeWidth={6} strokeLinejoin="round" />)}
        <path d={`M ${kk.x} ${kk.y} L ${mid.x} ${mid.y}`} stroke={OUT} strokeWidth={58} strokeLinecap="round" />
        <path d={`M ${kk.x} ${kk.y} L ${mid.x} ${mid.y}`} stroke={near ? P1 : P2} strokeWidth={44} strokeLinecap="round" />
        {toes}
        {toesFill}
      </g>
    );
  };

  // testa (coordinate locali: centro del cranio in 0,0)
  const beakOpen = beak ?? face.beak ?? 0;
  const Eye = ({x, y, lk}: {x: number; y: number; lk: number}) => {
    if (blink) return <path d={`M ${x - 11} ${y} Q ${x} ${y + 6} ${x + 11} ${y}`} stroke="#140c08" strokeWidth={6} strokeLinecap="round" fill="none" />;
    if (face.eye === 'happy') return <path d={`M ${x - 12} ${y + 4} Q ${x} ${y - 10} ${x + 12} ${y + 4}`} stroke="#140c08" strokeWidth={6} strokeLinecap="round" fill="none" />;
    if (face.eye === 'O')
      return (
        <g>
          <circle cx={x} cy={y} r={17} fill="#fff" stroke={OUT} strokeWidth={5} />
          <circle cx={x + lk * 5} cy={y} r={7} fill="#140c08" />
        </g>
      );
    const lid = face.eye === 'half' ? face.lid ?? 0.5 : 0;
    return (
      <g>
        <circle cx={x + lk * 4} cy={y} r={10} fill="#140c08" />
        <circle cx={x + lk * 4 + 3} cy={y - 3} r={3} fill="#fff" opacity={0.9} />
        {lid > 0 && <path d={`M ${x - 15} ${y - 10 + lid * 18} Q ${x} ${y - 14 + lid * 18} ${x + 15} ${y - 10 + lid * 18} L ${x + 15} ${y - 16} L ${x - 15} ${y - 16} Z`} fill={SKIN} stroke="#140c08" strokeWidth={5} strokeLinejoin="round" />}
      </g>
    );
  };
  const BrowS = ({x, y, side}: {x: number; y: number; side: number}) => {
    const [dy, tl] = face.brow;
    const x0 = x - 16;
    const x1 = x + 16;
    // side 1: interno (verso il becco) a destra
    const yi = y + dy + (tl * 0.5);
    const yo = y + dy - (tl * 0.5);
    return <path d={side > 0 ? `M ${x0} ${yo} Q ${x} ${y + dy - 8} ${x1} ${yi}` : `M ${x0} ${yi} Q ${x} ${y + dy - 8} ${x1} ${yo}`} stroke="#1c120c" strokeWidth={10} strokeLinecap="round" fill="none" />;
  };
  const crest = leader ? 'M -40 -24 L -58 -64 L -30 -40 L -22 -82 L -4 -42 L 10 -74 L 16 -36 Z' : 'M -36 -22 L -48 -50 L -24 -36 L -14 -60 L 0 -36 L 10 -52 L 14 -30 Z';
  const HatMini = () =>
    hat > 0 ? (
      <g transform="translate(-6 24) scale(0.46) rotate(-10)" opacity={hat}>
        <path d="M -118 -128 Q -196 -150 -190 -286 Q -150 -250 -96 -214 Z" fill="#86744c" stroke={OUT} strokeWidth={14} strokeLinejoin="round" />
        <circle cx={-160} cy={-226} r={18} fill="#c9a24a" stroke={OUT} strokeWidth={8} />
        <path d="M -112 -112 Q 60 -88 244 -112 Q 250 -140 220 -146 Q 60 -150 -112 -142 Z" fill="#86744c" stroke={OUT} strokeWidth={14} strokeLinejoin="round" />
        <path d="M -130 -132 C -138 -236 -76 -262 0 -246 C 76 -262 138 -236 130 -132 Z" fill="#86744c" stroke={OUT} strokeWidth={14} strokeLinejoin="round" />
        <path d="M -130 -158 Q 0 -140 130 -158 L 130 -132 Q 0 -116 -130 -132 Z" fill="#6b5a36" stroke={OUT} strokeWidth={10} strokeLinejoin="round" />
      </g>
    ) : null;
  const HeadSide = () => {
    const bo = beakOpen * 18;
    return (
      <g>
        <path d={crest} fill={P2} stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
        {/* becco: mandibola inferiore (si apre) e superiore */}
        <path d={`M 26 ${10} Q 60 ${16 + bo * 0.6} 92 ${14 + bo} Q 70 ${30 + bo * 0.8} 30 ${24}`} fill="#4a403a" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
        <path d="M 22 -10 Q 66 -12 104 10 Q 74 22 26 14 Z" fill="#5a4e46" stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
        <path d="M 40 -4 Q 66 -4 88 6" stroke="#8a7d72" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.7} />
        <ellipse cx={0} cy={0} rx={46} ry={38} fill={SKIN} stroke={OUT} strokeWidth={8} />
        {/* piumette scure sulla nuca */}
        <path d="M -44 -6 Q -40 -34 -12 -38 Q -20 -20 -30 10 Z" fill={P2} opacity={0.85} />
        <Eye x={10} y={-4} lk={look} />
        <BrowS x={10} y={-28} side={1} />
        <HatMini />
      </g>
    );
  };
  const HeadFront = () => {
    const bo = beakOpen * 16;
    return (
      <g>
        <path d={crest} transform="translate(14 0)" fill={P2} stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
        <ellipse cx={0} cy={0} rx={50} ry={42} fill={SKIN} stroke={OUT} strokeWidth={8} />
        <Eye x={-21} y={-6} lk={look} />
        {wink ? <path d="M 10 -4 Q 21 4 32 -4" stroke="#140c08" strokeWidth={6} strokeLinecap="round" fill="none" /> : <Eye x={21} y={-6} lk={look} />}
        <BrowS x={-21} y={-30} side={-1} />
        <BrowS x={21} y={wink ? -22 : -30} side={1} />
        {/* becco visto di fronte: corto e largo */}
        <path d={`M -20 16 Q 0 ${30 + bo} 20 16 Q 0 ${44 + bo * 1.6} -20 16 Z`} fill="#4a403a" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
        <path d="M -24 12 Q 0 4 24 12 Q 14 34 0 38 Q -14 34 -24 12 Z" fill="#5a4e46" stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
        <HatMini />
      </g>
    );
  };

  const bodyPath = shaggy(bodyC.x, bodyC.y, 172, 118, seed, sway, wind * 0.6, 1);
  const neckFeathers = (() => {
    // collare di piume sul collo basso: ciuffi frastagliati che si assottigliano verso la testa e seguono il vento
    const n = 12;
    const side = (sgn: number) => {
      const pts: string[] = [];
      for (let i = 0; i <= n; i++) {
        const u = (i / n) * 0.5;
        const p = nk.at(u);
        const q = nk.at(Math.min(1, u + 0.02));
        const m = Math.hypot(q.x - p.x, q.y - p.y) || 1;
        const nx = -(q.y - p.y) / m;
        const ny = (q.x - p.x) / m;
        const w = mix(46, 16, Math.pow(u / 0.5, 0.9)) + (i % 2 ? 12 * (1 - u) : 0);
        const tr = (-wind * 16 + sway * 24) * (1 - u);
        pts.push(`${(p.x + sgn * nx * w + tr).toFixed(1)} ${(p.y + sgn * ny * w + (i % 2 ? 10 : 0)).toFixed(1)}`);
      }
      return pts;
    };
    const a = side(1);
    const b = side(-1).reverse();
    return 'M ' + [...a, ...b].join(' L ') + ' Z';
  })();

  return (
    <g>
      {shadow && <ellipse cx={0} cy={4} rx={150} ry={20} fill="#000" opacity={0.28} />}
      {/* zampa lontana */}
      <Leg {...legs[1]} />
      {/* corpo */}
      <path d={bodyPath} fill={P1} stroke={OUT} strokeWidth={9} strokeLinejoin="round" />
      <ellipse cx={bodyC.x + 10} cy={bodyC.y - 44} rx={120} ry={52} fill={P0} opacity={0.65} transform={`rotate(${tilt} ${bodyC.x} ${bodyC.y})`} />
      <g transform={`rotate(${tilt + sway * 12} ${bodyC.x} ${bodyC.y})`}>
        {strokes.map((s, i) => (
          <path
            key={i}
            d={`M ${bodyC.x + s.x} ${bodyC.y + s.y - 30} q ${Math.cos(deg(s.a + wind * 30)) * s.l * -0.4} ${s.l * 0.5} ${Math.cos(deg(s.a + wind * 30)) * -s.l} ${s.l}`}
            stroke={P2}
            strokeWidth={5}
            fill="none"
            strokeLinecap="round"
            opacity={0.7}
          />
        ))}
      </g>
      {/* collo */}
      <path d={nk.d} fill={SKIN} stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
      <path d={neckFeathers} fill={P1} stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
      {/* testa */}
      <g transform={`translate(${hp.x} ${hp.y}) rotate(${headA}) scale(${1 - turn * 0.45} ${1 + turn * 0.08})`}>{head === 'front' ? <HeadFront /> : <HeadSide />}</g>
      {/* zampa vicina */}
      <Leg {...legs[0]} />
    </g>
  );
};

const mixHex = (a: string, b: string, k: number) => {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) * (1 - k) + ((pb >> s) & 255) * k);
  return `#${((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1)}`;
};

/** Quando una zampa tocca terra (inizio dell'appoggio): per gli sbuffi di polvere. Restituisce gli appoggi recenti. */
export const emuFootfalls = (t: number, f: number, gait: Gait, xAt: (t: number) => number, dir: 1 | -1, s: number, window = 0.7) => {
  if (gait === 'stand' || f <= 0) return [];
  const g = GAIT[gait];
  const out: {x: number; age: number; k: number}[] = [];
  const k1 = Math.floor(t * f * 2);
  for (let k = k1; k > k1 - 6; k--) {
    const tk = k / (2 * f);
    const age = t - tk;
    if (age < 0 || age > window) continue;
    out.push({x: xAt(tk) + dir * s * (g.L / 2 + 6), age, k});
  }
  return out;
};

/** Sbuffi di polvere rossa ai piedi (terra dell'outback). */
export const FootDust: React.FC<{puffs: {x: number; age: number; k: number}[]; y: number; s?: number; color?: string; dir?: number}> = ({puffs, y, s = 1, color = '#c98a5a', dir = 1}) => (
  <g>
    {puffs.map((p) => {
      const u = p.age / 0.7;
      const r = rand(p.k * 31 + 7);
      return (
        <g key={p.k} opacity={(1 - u) * 0.7}>
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={p.x - dir * (u * 60 + i * 22) * s + (r() - 0.5) * 20} cy={y - (u * 50 + i * 10) * s} r={(18 + u * 46 + i * 8) * s} fill={color} />
          ))}
        </g>
      );
    })}
  </g>
);
