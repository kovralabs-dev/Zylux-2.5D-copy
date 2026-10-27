import React, {useId} from 'react';
import {OUT} from './Character';
import {clamp, mix, rand} from './anim';
import {blinkAt} from './kit';

/* =====================================================================
 * IL CONIGLIO (Short "Napoleon and the Bunnies") nello stile della guida: contorno marrone spesso, colori pieni,
 * occhio a puntino con il riflesso, sopracciglio spesso solo quando serve all'espressione, dentoni bianchi.
 * Vista di profilo (muso verso destra; scale(-1 1) per girarlo) e vista di fronte (verso la camera).
 * Origine = a terra sotto il corpo; y verso l'alto negativo. Seduto è alto ≈ 300 px (≈ 470 con le orecchie) a scala 1.
 *
 * Animazione (richiesta dell'utente: QUALITÀ dei movimenti):
 *  - SALTO VERO a pose chiave: raccolto → spinta (le zampe posteriori restano piantate mentre il corpo si allunga) →
 *    volo (corpo disteso, zampe posteriori che restano indietro, anteriori che cercano il terreno) → atterraggio sulle
 *    anteriori (muso giù) → le posteriori passano avanti e si piantano → raccolto. Il corpo avanza SOLO in volo e i piedi
 *    a terra non scivolano: hopX() dà lo spostamento giusto per una fase data.
 *  - orecchie con ritardo (follow-through): in volo restano indietro nel vento, all'atterraggio frustano in avanti e si
 *    assestano; da fermo piccoli scatti d'orecchio, naso che fruga, respiro, battito di ciglia.
 * ===================================================================== */

export type RabbitExpr = 'neutral' | 'happy' | 'hungry' | 'angry' | 'scared' | 'sly' | 'love' | 'sad' | 'chew';
export type RabbitFur = 'white' | 'cream' | 'grey' | 'brown' | 'black' | 'dutch' | 'spotted' | 'hare';
export type RabbitHat = 'bicorne' | 'shako' | 'napoleon';

type Fur = {a: string; b: string; c: string; belly: string; inner: string; patch?: string; spots?: string; tip?: string};
const FUR: Record<RabbitFur, Fur> = {
  white: {a: '#fffdf8', b: '#f3eee4', c: '#d8cebd', belly: '#ffffff', inner: '#f5b3bd'},
  cream: {a: '#f9ead0', b: '#efd7ae', c: '#d2b383', belly: '#fbf2e2', inner: '#f2aab2'},
  grey: {a: '#c3c3cb', b: '#a9a9b4', c: '#86868f', belly: '#e6e4e8', inner: '#e8a0aa'},
  brown: {a: '#c49770', b: '#a87b53', c: '#83603f', belly: '#ecdcc6', inner: '#e59ea4'},
  black: {a: '#5a5357', b: '#433c40', c: '#2e292c', belly: '#6c6468', inner: '#d88f98'},
  dutch: {a: '#fffdf8', b: '#f3eee4', c: '#d8cebd', belly: '#ffffff', inner: '#f5b3bd', patch: '#4a4246'},
  spotted: {a: '#fffdf8', b: '#f3eee4', c: '#d8cebd', belly: '#ffffff', inner: '#f5b3bd', spots: '#a8784e'},
  hare: {a: '#b48a5c', b: '#9a7146', c: '#77552f', belly: '#e9d9bf', inner: '#d9978e', tip: '#2a1d16'},
};
export const FURS: RabbitFur[] = ['white', 'cream', 'grey', 'brown', 'black', 'dutch', 'spotted'];

/* ---------------------------------------------------------------- SALTO */
export const HOP = {D: 230, A: 0.5, P: 0.12};
const frac = (x: number) => x - Math.floor(x);
const smooth = (x: number) => x * x * (3 - 2 * x);
/** Avanzamento dentro un ciclo: il corpo si sposta SOLO in volo (0..A), a velocità costante. */
const adv = (u: number) => clamp(u / HOP.A);
/** Spostamento orizzontale coerente col salto: phase = cicli (salti). Velocità media = D·f. */
export const hopX = (phase: number, s = 1, k = 1) => HOP.D * s * k * (Math.floor(phase) + adv(frac(phase)));
/** Istanti (in fase) in cui il coniglio atterra: utili per polvere ed effetti sonori. */
export const hopLands = (phase0: number, phase1: number) => {
  const out: number[] = [];
  for (let k = Math.ceil(phase0 - HOP.A); k + HOP.A <= phase1; k++) if (k + HOP.A >= phase0) out.push(k + HOP.A);
  return out;
};

type V = {x: number; y: number};
type Pose = {
  hip: V; hipR: V; chest: V; chestR: V; head: V; pitch: number;
  heel: V; toe: V; paw: V; ear: number; tail: number;
};
const P = (o: Pose) => o;
// pose chiave (coordinate rispetto all'origine del salto, muso verso destra)
const SIT = P({hip: {x: -58, y: -98}, hipR: {x: 100, y: 88}, chest: {x: 42, y: -122}, chestR: {x: 72, y: 78}, head: {x: 98, y: -218}, pitch: 0, heel: {x: -112, y: -8}, toe: {x: 8, y: -8}, paw: {x: 74, y: -10}, ear: 0, tail: 0});
const CROUCH = P({hip: {x: -40, y: -86}, hipR: {x: 98, y: 80}, chest: {x: 52, y: -98}, chestR: {x: 70, y: 66}, head: {x: 118, y: -176}, pitch: 4, heel: {x: -70, y: -10}, toe: {x: 48, y: -8}, paw: {x: 122, y: -8}, ear: 8, tail: 6});
const PUSH = P({hip: {x: -46, y: -128}, hipR: {x: 96, y: 78}, chest: {x: 66, y: -160}, chestR: {x: 70, y: 64}, head: {x: 140, y: -238}, pitch: -20, heel: {x: -40, y: -70}, toe: {x: -5, y: -8}, paw: {x: 112, y: -128}, ear: 26, tail: 10});
const FLY = P({hip: {x: -92, y: -150}, hipR: {x: 96, y: 72}, chest: {x: 84, y: -162}, chestR: {x: 72, y: 60}, head: {x: 172, y: -196}, pitch: -4, heel: {x: -170, y: -118}, toe: {x: -252, y: -104}, paw: {x: 190, y: -118}, ear: 46, tail: 22});
const LAND = P({hip: {x: -64, y: -158}, hipR: {x: 96, y: 76}, chest: {x: 80, y: -96}, chestR: {x: 70, y: 64}, head: {x: 150, y: -132}, pitch: 18, heel: {x: -160, y: -150}, toe: {x: -226, y: -170}, paw: {x: 122, y: -8}, ear: -24, tail: -8});
const GATHER = P({hip: {x: -36, y: -112}, hipR: {x: 98, y: 82}, chest: {x: 60, y: -88}, chestR: {x: 70, y: 66}, head: {x: 128, y: -160}, pitch: 10, heel: {x: -50, y: -46}, toe: {x: 40, y: -34}, paw: {x: 122, y: -8}, ear: 12, tail: 0});
const KEYS: [number, Pose][] = [[0, CROUCH], [HOP.P, PUSH], [0.3, FLY], [HOP.A, LAND], [0.68, GATHER], [0.86, CROUCH], [1, CROUCH]];

const lv = (a: V, b: V, k: number): V => ({x: mix(a.x, b.x, k), y: mix(a.y, b.y, k)});
const lerpPose = (a: Pose, b: Pose, k: number): Pose => ({
  hip: lv(a.hip, b.hip, k), hipR: lv(a.hipR, b.hipR, k), chest: lv(a.chest, b.chest, k), chestR: lv(a.chestR, b.chestR, k), head: lv(a.head, b.head, k),
  pitch: mix(a.pitch, b.pitch, k), heel: lv(a.heel, b.heel, k), toe: lv(a.toe, b.toe, k), paw: lv(a.paw, b.paw, k), ear: mix(a.ear, b.ear, k), tail: mix(a.tail, b.tail, k),
});
const hopPose = (u: number, k = 1): Pose => {
  let i = 0;
  while (i < KEYS.length - 2 && u >= KEYS[i + 1][0]) i++;
  const [u0, a] = KEYS[i];
  const [u1, b] = KEYS[i + 1];
  const p = lerpPose(a, b, smooth(clamp((u - u0) / (u1 - u0))));
  // piedi piantati: le posteriori restano ferme a terra dal raccolto alla fine della spinta (il corpo avanza sopra)
  if (u >= 0.86) p.toe = {...CROUCH.toe};
  if (u < HOP.P) p.toe = {x: CROUCH.toe.x - HOP.D * k * adv(u), y: -8};
  // le anteriori toccano in A e restano ferme finché il coniglio si raccoglie
  if (u >= HOP.A && u < 0.94) p.paw = {...LAND.paw};
  // orecchie: dopo l'atterraggio frustano avanti e si assestano (oscillazione smorzata)
  if (u >= HOP.A) {
    const g = (u - HOP.A) / (1 - HOP.A);
    p.ear += -18 * Math.sin(g * Math.PI * 2.2) * Math.exp(-g * 2.6);
  }
  return p;
};
const sitPose = (crouch = 0): Pose => lerpPose(SIT, CROUCH, crouch);

/* ---------------------------------------------------------------- DISEGNO */
export type RabbitProps = {
  t: number;
  phase?: number; // fase del salto in cicli (undefined = seduto)
  expr?: RabbitExpr;
  fur?: RabbitFur;
  view?: 'side' | 'front' | 'back';
  stride?: number; // falcata (moltiplica la lunghezza del salto: usare lo stesso valore in hopX)
  look?: number; // pupille -1..1
  lookY?: number;
  ears?: 'up' | 'lop';
  earPerk?: number; // 0..1 orecchie dritte e allerta
  crouch?: number; // da seduto: 0 seduto … 1 raccolto pronto a scattare
  rear?: number; // da seduto: 0..1 si alza sulle zampe posteriori (curioso)
  blink?: boolean;
  chew?: number; // 0..1 mastica (bocca e naso che vanno su e giù)
  lick?: number; // 0..1 lingua che lecca i baffi
  hat?: RabbitHat;
  shadow?: boolean;
  seed?: number;
  turn?: number; // 0..1 schiacciamento orizzontale a metà girata (usato col cambio di vista)
  sq?: number; // schiacciamento extra (+ basso e largo)
  earFlop?: number; // gradi extra per far sbatacchiare le orecchie pendenti
};

const leafEar = (L: number, W: number) => `M -${W * 0.42} 0 C -${W * 0.72} -${L * 0.42} -${W * 0.46} -${L * 0.92} 0 -${L} C ${W * 0.46} -${L * 0.92} ${W * 0.72} -${L * 0.42} ${W * 0.42} 0 Z`;
const innerEar = (L: number, W: number) => `M -${W * 0.16} -${L * 0.12} C -${W * 0.4} -${L * 0.44} -${W * 0.24} -${L * 0.82} 0 -${L * 0.9} C ${W * 0.24} -${L * 0.82} ${W * 0.4} -${L * 0.44} ${W * 0.16} -${L * 0.12} Z`;

/** Orecchio: base nell'origine, angolo in gradi (0 = verso l'alto, + = verso destra). droop = 0..1 per le orecchie pendenti. */
const Ear: React.FC<{ang: number; L: number; W: number; fur: Fur; dark?: boolean; droop?: number; bend?: number}> = ({ang, L, W, fur, dark, droop = 0, bend = 0}) => {
  // orecchio in due pezzi: la metà alta si piega di bend gradi (morbidezza, follow-through)
  const half = L * 0.5;
  const col = dark ? fur.c : fur.b;
  return (
    <g transform={`rotate(${ang + droop * 160})`}>
      <path d={`M -${W * 0.42} 0 C -${W * 0.7} -${half * 0.8} -${W * 0.6} -${half} -${W * 0.5} -${half} L ${W * 0.5} -${half} C ${W * 0.6} -${half} ${W * 0.7} -${half * 0.8} ${W * 0.42} 0 Z`} fill={col} stroke={OUT} strokeWidth={9} strokeLinejoin="round" />
      <g transform={`translate(0 -${half - 4}) rotate(${bend})`}>
        <path d={leafEar(half + 8, W)} transform="scale(1.04 1)" fill={col} stroke={OUT} strokeWidth={9} strokeLinejoin="round" />
        {!dark && <path d={innerEar(half, W)} fill={fur.inner} />}
        {fur.tip && <path d={`M -${W * 0.3} -${half * 0.72} C -${W * 0.2} -${half * 0.92} ${W * 0.2} -${half * 0.92} ${W * 0.3} -${half * 0.72} L 0 -${half + 6} Z`} fill={fur.tip} stroke={OUT} strokeWidth={6} strokeLinejoin="round" />}
      </g>
      <rect x={-W * 0.47} y={-half - 6} width={W * 0.94} height={14} fill={col} />
      {!dark && <path d={`M -${W * 0.16} -6 C -${W * 0.3} -${half * 0.6} -${W * 0.2} -${half} 0 -${half + 4} C ${W * 0.2} -${half} ${W * 0.3} -${half * 0.6} ${W * 0.16} -6 Z`} fill={fur.inner} />}
    </g>
  );
};

const Whiskers: React.FC<{x: number; y: number; dir: number; w: number}> = ({x, y, dir, w}) => (
  <g stroke={OUT} strokeWidth={3.5} strokeLinecap="round" fill="none" opacity={0.8}>
    {[-1, 0, 1].map((k) => (
      <path key={k} d={`M ${x} ${y + k * 7} q ${dir * w * 0.5} ${k * 6 - 4} ${dir * w} ${k * 16 - 2}`} />
    ))}
  </g>
);

/** Occhio (profilo o fronte): puntino lucido con riflesso, o variante per l'espressione. */
const Eye: React.FC<{x: number; y: number; e: RabbitExpr; blink: boolean; look: number; lookY: number; r?: number}> = ({x, y, e, blink, look, lookY, r = 14}) => {
  const px = x + look * 4;
  const py = y + lookY * 4;
  if (blink || e === 'chew') return <path d={`M ${x - r} ${y + 2} Q ${x} ${y + 10} ${x + r} ${y + 2}`} stroke={OUT} strokeWidth={7} strokeLinecap="round" fill="none" />;
  if (e === 'happy') return <path d={`M ${x - r} ${y + 6} Q ${x} ${y - 14} ${x + r} ${y + 6}`} stroke={OUT} strokeWidth={7} strokeLinecap="round" fill="none" />;
  if (e === 'scared')
    return (
      <g>
        <ellipse cx={x} cy={y} rx={r * 1.35} ry={r * 1.55} fill="#fff" stroke={OUT} strokeWidth={6} />
        <circle cx={px} cy={py} r={r * 0.45} fill="#140c0a" />
      </g>
    );
  if (e === 'love' || e === 'hungry') {
    const R = r * 1.35;
    return (
      <g>
        <ellipse cx={px} cy={py} rx={R} ry={R * 1.12} fill="#140c0a" />
        <circle cx={px - R * 0.35} cy={py - R * 0.4} r={R * 0.38} fill="#fff" />
        <circle cx={px + R * 0.35} cy={py + R * 0.32} r={R * 0.18} fill="#fff" />
        {e === 'love' && <path d={`M ${px} ${py + R * 0.1} c -4 -6 -12 -2 -8 4 l 8 8 l 8 -8 c 4 -6 -4 -10 -8 -4 z`} fill="#ff7a9a" />}
      </g>
    );
  }
  const lid = e === 'sly' ? 0.45 : e === 'sad' ? 0.25 : 0;
  return (
    <g>
      <ellipse cx={px} cy={py} rx={r * 0.86} ry={r * 1.02} fill="#140c0a" />
      <circle cx={px - r * 0.3} cy={py - r * 0.38} r={r * 0.32} fill="#fff" />
      {lid > 0 && <rect x={x - r * 1.2} y={y - r * 1.3} width={r * 2.4} height={r * 2.6 * lid} fill="transparent" />}
      {lid > 0 && <path d={`M ${x - r * 1.1} ${y - r + r * 2 * lid} Q ${x} ${y - r * 1.2 + r * 2 * lid} ${x + r * 1.1} ${y - r + r * 2 * lid}`} stroke={OUT} strokeWidth={6} strokeLinecap="round" fill="none" />}
    </g>
  );
};

/** Sopracciglio dell'espressione (solo quando serve). */
const brow = (e: RabbitExpr, x: number, y: number, dir: number) => {
  const d =
    e === 'angry' ? `M ${x - 18 * dir} ${y - 8} L ${x + 16 * dir} ${y + 6}` :
    e === 'scared' || e === 'sad' ? `M ${x - 16 * dir} ${y + 4} L ${x + 16 * dir} ${y - 8}` :
    e === 'sly' ? `M ${x - 16 * dir} ${y - 2} Q ${x} ${y - 10} ${x + 16 * dir} ${y - 4}` :
    null;
  return d ? <path d={d} stroke={OUT} strokeWidth={9} strokeLinecap="round" fill="none" /> : null;
};

const Hat: React.FC<{kind: RabbitHat}> = ({kind}) => {
  if (kind === 'shako')
    return (
      <g>
        <path d="M -44 0 L -38 -78 L 38 -78 L 44 0 Z" fill="#1e2028" stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
        <path d="M -48 0 Q 0 10 48 0 L 50 12 Q 0 22 -50 12 Z" fill="#141418" stroke={OUT} strokeWidth={6} />
        <circle cx={0} cy={-56} r={11} fill="#e8c35a" stroke={OUT} strokeWidth={4} />
        <path d="M 0 -78 L 0 -118" stroke="#c0392b" strokeWidth={13} strokeLinecap="round" />
      </g>
    );
  // bicorno nero (il "napoleon" è messo di traverso, con la coccarda tricolore)
  return (
    <g transform={kind === 'napoleon' ? 'rotate(-6)' : undefined}>
      <path d="M -92 4 Q -60 -66 0 -72 Q 60 -66 92 4 Q 0 -18 -92 4 Z" fill="#17161b" stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
      <path d="M -82 -2 Q 0 -24 82 -2" stroke="#e8c35a" strokeWidth={5} fill="none" />
      <circle cx={34} cy={-36} r={13} fill="#2d4f9a" stroke={OUT} strokeWidth={4} />
      <circle cx={34} cy={-36} r={8} fill="#fff" />
      <circle cx={34} cy={-36} r={4} fill="#c0392b" />
    </g>
  );
};

export const Rabbit: React.FC<RabbitProps> = (p) => {
  const {earFlop = 0, t, phase, stride = 1, expr = 'neutral', fur: furName = 'white', view = 'side', look = 0.3, lookY = 0, ears = 'up', earPerk = 0, crouch = 0, rear = 0, chew = 0, lick = 0, hat, shadow = true, seed = 1, turn = 0, sq = 0} = p;
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const fur = FUR[furName];
  const r = rand(seed * 977 + 3);
  const blink = p.blink ?? blinkAt(t, seed, 2.6 + r() * 1.6);
  const hopping = phase !== undefined;
  const u = hopping ? frac(phase) : 0;
  const lop = ears === 'lop';
  const hare = furName === 'hare';
  // naso che fruga e respiro (solo da fermi)
  const sniff = !hopping ? Math.max(0, Math.sin(t * 17 + seed)) * (0.5 + 0.5 * Math.sin(t * 1.3 + seed * 2)) : 0;
  const breath = !hopping ? Math.sin(t * 2.4 + seed) * 2.2 : 0;
  // scatti d'orecchio casuali da fermo
  const twitchT = (t * 0.45 + r()) % 1;
  const twitch = !hopping && twitchT < 0.08 ? Math.sin((twitchT / 0.08) * Math.PI) * 14 : 0;
  const chewK = chew > 0 ? Math.abs(Math.sin(t * 13)) * chew : 0;

  if (view === 'back') {
    // ---------------------------------------------------------------- VISTA DI SPALLE (il coniglio si allontana dalla camera)
    const air = hopping && u < HOP.A ? Math.sin((u / HOP.A) * Math.PI) : 0;
    const g = hopping && u >= HOP.A ? (u - HOP.A) / (1 - HOP.A) : 1;
    const landSq = hopping ? (u >= HOP.A ? Math.sin(Math.min(1, g * 2.4) * Math.PI) * Math.exp(-g * 3) : -air * 0.5) : 0;
    const push = hopping && u < 0.2 ? Math.sin((u / 0.2) * Math.PI) : 0;
    const k = sq + landSq * 0.28;
    const y = -air * 130;
    const earA = hopping ? (u < HOP.A ? 16 * air : -12 * Math.sin(g * Math.PI * 2) * Math.exp(-g * 3)) : twitch * 0.6;
    return (
      <g>
        {shadow && <ellipse cx={0} cy={6} rx={120 * (1 - air * 0.3)} ry={20 * (1 - air * 0.3)} fill="#000" opacity={0.25 * (1 - air * 0.5)} />}
        <g transform={`translate(0 ${y}) scale(${1 + k * 0.5} ${1 - k * 0.5})`}>
          {[-1, 1].map((sd) => (
            <g key={sd} transform={`translate(${sd * 34} -296)`}>
              {lop ? <Ear ang={sd * 160} L={190} W={58} fur={fur} dark /> : <Ear ang={sd * (8 + earA)} L={hare ? 240 : 190} W={56} fur={fur} dark bend={sd * (6 + earA * 0.5)} />}
            </g>
          ))}
          <circle cx={0} cy={-232} r={92} fill={fur.b} stroke={OUT} strokeWidth={10} />
          <ellipse cx={0} cy={-112 + breath} rx={118} ry={110} fill={fur.b} stroke={OUT} strokeWidth={10} />
          <ellipse cx={0} cy={-170} rx={80} ry={40} fill={fur.a} opacity={0.6} />
          {fur.patch && <ellipse cx={0} cy={-96} rx={100} ry={84} fill={fur.patch} />}
          {fur.spots && <circle cx={40} cy={-140} r={24} fill={fur.spots} />}
          {/* piante dei piedi posteriori: si vedono quando spinge */}
          {[-1, 1].map((sd) => (
            <g key={sd} transform={`translate(${sd * 64} ${-16 - push * 26}) rotate(${sd * -6})`}>
              <ellipse rx={36} ry={22 + push * 20} fill={fur.c} stroke={OUT} strokeWidth={8} />
              {push > 0.2 && <ellipse cx={0} cy={4} rx={16} ry={10 + push * 8} fill="#e9a0a8" />}
            </g>
          ))}
          <circle cx={0} cy={-58} r={38} fill="#fffdf8" stroke={OUT} strokeWidth={9} />
          <path d="M -16 -66 q 10 -12 22 -4" stroke="#e8e2d6" strokeWidth={7} fill="none" strokeLinecap="round" />
          {hat && <g transform="translate(0 -318) scale(1.05)"><Hat kind={hat} /></g>}
        </g>
      </g>
    );
  }
  if (view === 'front') {
    // ---------------------------------------------------------------- VISTA DI FRONTE
    const air = hopping && u < HOP.A ? Math.sin((u / HOP.A) * Math.PI) : 0;
    const g = hopping && u >= HOP.A ? (u - HOP.A) / (1 - HOP.A) : 1;
    const landSq = hopping ? (u >= HOP.A ? Math.sin(Math.min(1, g * 2.4) * Math.PI) * Math.exp(-g * 3) : -air * 0.5) : 0;
    const k = sq + landSq * 0.28 - rear * 0.12;
    const y = -air * 130;
    const sx = (1 + k * 0.5) * (1 - turn * 0.25);
    const sy = 1 - k * 0.5 + rear * 0.1;
    const earA = lop ? 0 : (hopping ? (u < HOP.A ? 14 * air : -10 * Math.sin(g * Math.PI * 2) * Math.exp(-g * 3)) : twitch * 0.6) - earPerk * 6;
    const head = {x: 0, y: -232 - rear * 40 + breath * 0.5};
    return (
      <g>
        {shadow && <ellipse cx={0} cy={6} rx={120 * (1 - air * 0.3)} ry={20 * (1 - air * 0.3)} fill="#000" opacity={0.25 * (1 - air * 0.5)} />}
        <g transform={`translate(0 ${y}) scale(${sx} ${sy})`}>
          {/* orecchie dietro la testa */}
          {[-1, 1].map((sd) => (
            <g key={sd} transform={`translate(${head.x + sd * 34} ${head.y - 62})`}>
              {lop ? (
                <Ear ang={sd * (160 - earFlop)} L={hare ? 230 : 190} W={58} fur={fur} droop={0} bend={sd * (-10 - earFlop * 0.8)} />
              ) : (
                <Ear ang={sd * (8 + earA) - earPerk * sd * 2} L={hare ? 240 : 190} W={56} fur={fur} bend={sd * (6 + earA * 0.5)} />
              )}
            </g>
          ))}
          {/* zampe posteriori (piedi lunghi verso di noi) */}
          {[-1, 1].map((sd) => (
            <ellipse key={sd} cx={sd * 74} cy={-14 + (hopping ? air * 30 : 0)} rx={46} ry={22} fill={fur.c} stroke={OUT} strokeWidth={8} />
          ))}
          {/* corpo */}
          <ellipse cx={0} cy={-112 - rear * 20 + breath} rx={112} ry={108 + rear * 18} fill={fur.b} stroke={OUT} strokeWidth={10} />
          <ellipse cx={0} cy={-92 - rear * 18 + breath} rx={64} ry={70} fill={fur.belly} />
          {fur.spots && <circle cx={-60} cy={-150} r={20} fill={fur.spots} />}
          {/* zampe anteriori */}
          {[-1, 1].map((sd) => (
            <ellipse key={sd} cx={sd * 36} cy={-18 - rear * 70 + (hopping ? air * 20 : 0)} rx={24} ry={18} fill={fur.a} stroke={OUT} strokeWidth={7} />
          ))}
          {/* testa */}
          <g transform={`translate(${head.x} ${head.y})`}>
            <path d="M -98 10 C -104 -60 -60 -96 0 -96 C 60 -96 104 -60 98 10 C 96 60 60 84 0 86 C -60 84 -96 60 -98 10 Z" fill={fur.b} stroke={OUT} strokeWidth={10} />
            {fur.patch && <path d="M -98 10 C -104 -60 -60 -96 0 -96 L 0 86 C -60 84 -96 60 -98 10 Z" fill={fur.patch} stroke={OUT} strokeWidth={10} strokeLinejoin="round" />}
            {fur.patch && <path d="M 0 -96 C 60 -96 104 -60 98 10 C 96 60 60 84 0 86" fill="none" stroke={OUT} strokeWidth={10} />}
            {/* guance */}
            <ellipse cx={-34} cy={38 + chewK * 4} rx={40} ry={28} fill={fur.a} />
            <ellipse cx={34} cy={38 + chewK * 4} rx={40} ry={28} fill={fur.a} />
            <ellipse cx={-62} cy={22} rx={16} ry={9} fill="#ff9aa8" opacity={0.45} />
            <ellipse cx={62} cy={22} rx={16} ry={9} fill="#ff9aa8" opacity={0.45} />
            <Eye x={-40} y={-10} e={expr} blink={blink} look={look} lookY={lookY} r={15} />
            <Eye x={40} y={-10} e={expr} blink={blink} look={look} lookY={lookY} r={15} />
            {brow(expr, -40, -38, 1)}
            {brow(expr, 40, -38, -1)}
            {/* naso, bocca, dentoni */}
            <path d={`M -12 ${20 - sniff * 3} L 12 ${20 - sniff * 3} L 0 ${32 - sniff * 2} Z`} fill={fur.inner} stroke={OUT} strokeWidth={5} strokeLinejoin="round" />
            <path d={`M 0 ${32 - sniff * 2} L 0 ${42 + chewK * 4} M 0 ${42 + chewK * 4} Q -12 ${54 + chewK * 4} -24 ${46 + chewK * 4} M 0 ${42 + chewK * 4} Q 12 ${54 + chewK * 4} 24 ${46 + chewK * 4}`} stroke={OUT} strokeWidth={5} strokeLinecap="round" fill="none" />
            {(expr === 'angry' || expr === 'hungry' || expr === 'happy' || expr === 'love' || chew > 0) && (
              <path d={`M -11 ${46 + chewK * 4} L -11 ${62 + chewK * 6} L 11 ${62 + chewK * 6} L 11 ${46 + chewK * 4} Z M 0 ${46 + chewK * 4} L 0 ${62 + chewK * 6}`} fill="#fffef6" stroke={OUT} strokeWidth={4} strokeLinejoin="round" />
            )}
            {lick > 0 && <path d={`M 4 ${50} q ${18 * lick} ${10} ${26 * lick} ${-4}`} stroke="#ff7f93" strokeWidth={11} strokeLinecap="round" fill="none" />}
            <Whiskers x={-30} y={30} dir={-1} w={70} />
            <Whiskers x={30} y={30} dir={1} w={70} />
            {hat && <g transform="translate(0 -84) scale(1.05)"><Hat kind={hat} /></g>}
          </g>
        </g>
      </g>
    );
  }

  // ---------------------------------------------------------------- VISTA DI PROFILO
  const pose = hopping ? hopPose(u, stride) : lerpPose(sitPose(crouch), {...SIT, hip: {x: -46, y: -112}, chest: {x: 34, y: -196}, chestR: {x: 64, y: 84}, head: {x: 70, y: -298}, paw: {x: 70, y: -170}, pitch: -6}, rear);
  const hipR = {x: pose.hipR.x * (1 + sq * 0.12), y: pose.hipR.y * (1 - sq * 0.12)};
  const air = hopping && u < HOP.A && u > HOP.P;
  const earBase = lop ? 0 : -6 - pose.ear - twitch + earPerk * 10;
  const headY = pose.head.y + breath * 0.6;
  const head = {x: pose.head.x, y: headY};
  const hipJoint = {x: pose.hip.x - 6, y: pose.hip.y + hipR.y * 0.55};
  const shoulder = {x: pose.chest.x + 14, y: pose.chest.y + pose.chestR.y * 0.45};
  const legW = hare ? 26 : 30;
  const limb = (pts: V[], w: number, col: string) => {
    const d = `M ${pts.map((q) => `${q.x} ${q.y}`).join(' L ')}`;
    return (
      <g>
        <path d={d} stroke={OUT} strokeWidth={w + 16} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d={d} stroke={col} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
    );
  };
  const off = (q: V, dx: number, dy = 0): V => ({x: q.x + dx, y: q.y + dy});
  // corpo = unione di anca, torace e testa: prima i contorni spessi, poi i riempimenti (un solo contorno esterno)
  const bodyShapes = (fill: boolean, key: string) => {
    const fl = fill ? fur.b : OUT;
    const st = fill ? 'none' : OUT;
    const sw = fill ? 0 : 20;
    // forme "piatte" (senza <g>): servono anche dentro il clipPath
    return [
      <ellipse key={`${key}h`} cx={pose.hip.x} cy={pose.hip.y + breath} rx={hipR.x} ry={hipR.y} fill={fl} stroke={st} strokeWidth={sw} />,
      <ellipse key={`${key}c`} cx={pose.chest.x} cy={pose.chest.y + breath * 0.5} rx={pose.chestR.x} ry={pose.chestR.y} fill={fl} stroke={st} strokeWidth={sw} />,
      <path
        key={`${key}b`}
        d={`M ${pose.hip.x} ${pose.hip.y - hipR.y} L ${pose.chest.x} ${pose.chest.y - pose.chestR.y} L ${pose.chest.x} ${pose.chest.y + pose.chestR.y * 0.9} L ${pose.hip.x} ${pose.hip.y + hipR.y * 0.92} Z`}
        fill={fl} stroke={st} strokeWidth={sw} strokeLinejoin="round"
      />,
      <path key={`${key}n`} d={`M ${pose.chest.x - 30} ${pose.chest.y - pose.chestR.y * 0.6} L ${head.x - 40} ${head.y - 30} L ${head.x + 10} ${head.y + 50} L ${pose.chest.x + 50} ${pose.chest.y} Z`} fill={fl} stroke={st} strokeWidth={sw} strokeLinejoin="round" />,
      <path key={`${key}d`} d={headPath(hare)} transform={`translate(${head.x} ${head.y}) rotate(${pose.pitch * 0.6})`} fill={fl} stroke={st} strokeWidth={sw} strokeLinejoin="round" />,
    ];
  };
  const earL = hare ? 250 : 196;
  return (
    <g>
      <defs>
        <clipPath id={`rb${uid}`}>{bodyShapes(true, 'k')}</clipPath>
      </defs>
      {shadow && (
        <ellipse cx={-10 + (hopping ? 0 : 0)} cy={6} rx={170 * (air ? 0.75 : 1)} ry={22 * (air ? 0.75 : 1)} fill="#000" opacity={air ? 0.14 : 0.25} />
      )}
      <g transform={`rotate(${pose.pitch * 0.4} 0 -120)`}>
        {/* orecchio lontano */}
        <g transform={`translate(${head.x - 34} ${head.y - 64}) rotate(${pose.pitch * 0.6})`}>
          <Ear ang={lop ? -150 : earBase - 14} L={earL} W={54} fur={fur} dark droop={lop ? 0 : 0} bend={lop ? 0 : -8 - pose.ear * 0.5} />
        </g>
        {/* zampe lontane (più scure, leggermente sfasate) */}
        {limb([off(hipJoint, 16, -6), off(pose.heel, 18, -4), off(pose.toe, 20, -2)], legW - 4, fur.c)}
        {limb([off(shoulder, 14), off(pose.paw, 20)], legW - 8, fur.c)}
        {/* coda */}
        <g transform={`translate(${pose.hip.x - hipR.x * 0.92} ${pose.hip.y - hipR.y * 0.35}) rotate(${-pose.tail})`}>
          <circle r={hare ? 22 : 30} fill="#fffdf8" stroke={OUT} strokeWidth={9} />
          <path d="M -12 -8 q 8 -10 18 -4" stroke="#e8e2d6" strokeWidth={6} fill="none" strokeLinecap="round" />
        </g>
        {/* zampa posteriore vicina sotto il corpo */}
        {limb([hipJoint, pose.heel, pose.toe], legW, fur.c)}
        {/* corpo: contorno unico + riempimento */}
        {/* zampa anteriore vicina: spunta da sotto il petto (corta da seduto, lunga in volo) */}
        {limb([shoulder, pose.paw], legW - 2, fur.b)}
        <ellipse cx={pose.paw.x + 8} cy={pose.paw.y - 2} rx={22} ry={13} fill={fur.a} stroke={OUT} strokeWidth={7} />
        {bodyShapes(false, 'o')}
        {bodyShapes(true, 'f')}
        <g clipPath={`url(#rb${uid})`}>
          {/* pancia chiara, ombra sotto, luce sulla schiena */}
          <ellipse cx={pose.chest.x + 10} cy={pose.chest.y + pose.chestR.y * 0.75} rx={pose.chestR.x * 0.9} ry={pose.chestR.y * 0.62} fill={fur.belly} opacity={0.9} />
          <ellipse cx={pose.hip.x + 20} cy={pose.hip.y + hipR.y * 0.95} rx={hipR.x * 1.1} ry={hipR.y * 0.4} fill={fur.c} opacity={0.6} />
          <ellipse cx={pose.hip.x + 10} cy={pose.hip.y - hipR.y * 0.75} rx={hipR.x * 0.8} ry={hipR.y * 0.3} fill={fur.a} opacity={0.8} />
          {fur.patch && <ellipse cx={pose.hip.x - 10} cy={pose.hip.y} rx={hipR.x * 0.85} ry={hipR.y * 1.05} fill={fur.patch} />}
          {fur.spots && [[-40, -30, 26], [10, 10, 18], [-80, 20, 16], [40, -20, 14]].map(([dx, dy, rr], i) => <circle key={i} cx={pose.hip.x + dx} cy={pose.hip.y + dy} r={rr} fill={fur.spots} />)}
        </g>
        {/* contorno della coscia (si legge il "salto" della zampa) */}
        <path d={`M ${pose.hip.x - hipR.x * 0.2} ${pose.hip.y + hipR.y * 0.85} Q ${pose.hip.x + hipR.x * 0.55} ${pose.hip.y + hipR.y * 0.5} ${pose.hip.x + hipR.x * 0.45} ${pose.hip.y - hipR.y * 0.1}`} stroke={OUT} strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.55} />
        {/* testa */}
        <g transform={`translate(${head.x} ${head.y}) rotate(${pose.pitch * 0.6}) scale(${1 - turn * 0.3} 1)`}>
          {fur.patch && <path d="M -68 -30 C -64 -78 -14 -90 30 -76 C 50 -66 46 -40 40 -20 C 36 6 22 18 0 18 C -30 30 -56 22 -66 6 C -72 -6 -72 -18 -68 -30 Z" fill={fur.patch} />}
          {/* guancia e muso */}
          <ellipse cx={44} cy={18 + chewK * 4} rx={36} ry={28} fill={fur.a} />
          <ellipse cx={14} cy={30} rx={18} ry={10} fill="#ff9aa8" opacity={0.4} />
          <Eye x={16} y={-14} e={expr} blink={blink} look={look} lookY={lookY} r={hare ? 12 : 14} />
          {brow(expr, 16, -42, 1)}
          {/* naso che fruga */}
          <path d={`M ${80 - sniff * 2} ${-2 - sniff * 4} q 12 0 10 12 q -8 4 -14 -2 z`} fill={fur.inner} stroke={OUT} strokeWidth={5} strokeLinejoin="round" />
          {/* bocca e dentoni */}
          <path d={`M 82 ${14 - sniff * 2} Q 78 ${28 + chewK * 6} 64 ${30 + chewK * 6}`} stroke={OUT} strokeWidth={5} strokeLinecap="round" fill="none" />
          {(expr === 'angry' || expr === 'hungry' || expr === 'love' || expr === 'happy' || chew > 0) && (
            <path d={`M 70 ${28 + chewK * 4} L 70 ${44 + chewK * 6} L 84 ${42 + chewK * 6} L 82 ${26 + chewK * 4} Z`} fill="#fffef6" stroke={OUT} strokeWidth={4} strokeLinejoin="round" />
          )}
          {lick > 0 && <path d={`M 70 ${32} q ${10 * lick} ${14 * lick} ${24 * lick} ${2}`} stroke="#ff7f93" strokeWidth={11} strokeLinecap="round" fill="none" />}
          <Whiskers x={74} y={14} dir={1} w={74} />
          {hat && <g transform="translate(-14 -72) scale(0.95)"><Hat kind={hat} /></g>}
        </g>
        {/* orecchio vicino */}
        <g transform={`translate(${head.x - 18} ${head.y - 66}) rotate(${pose.pitch * 0.6})`}>
          {lop ? (
            <g transform="translate(-26 18)">
              <Ear ang={-158 + Math.sin(t * 3 + seed) * 4 + earFlop} L={earL * 0.95} W={60} fur={fur} bend={-14 + Math.sin(t * 3 + seed + 1) * 6 + earFlop * 0.8} />
            </g>
          ) : (
            <Ear ang={earBase} L={earL} W={56} fur={fur} bend={-10 - pose.ear * 0.6} />
          )}
        </g>
      </g>
    </g>
  );
};

/** Profilo della testa (muso verso destra), centrato sull'occhio/guancia. */
const headPath = (hare: boolean) =>
  hare
    ? 'M -64 -30 C -60 -74 -10 -84 30 -66 C 64 -52 96 -18 98 8 C 98 30 76 46 46 48 C 10 52 -40 44 -58 20 C -68 6 -68 -12 -64 -30 Z'
    : 'M -70 -26 C -66 -78 -14 -92 30 -76 C 70 -62 98 -24 96 6 C 94 36 70 54 36 56 C -4 60 -50 50 -66 24 C -74 10 -74 -8 -70 -26 Z';

/** Coniglio piazzato nel mondo 2D: piedi in (x, y), scala s, dir 1 = verso destra. */
export const Rabbit2: React.FC<RabbitProps & {x: number; y: number; s?: number; dir?: 1 | -1; dy?: number; rot?: number}> = ({x, y, s = 0.5, dir = 1, dy = 0, rot = 0, ...p}) => (
  <g transform={`translate(${x} ${y + dy}) rotate(${rot}) scale(${s * dir} ${s})`}>
    <Rabbit {...p} />
  </g>
);

/** Polvere/erba che si solleva dove il coniglio atterra (puffs: x nel mondo, età in secondi). */
export const HopPuffs: React.FC<{puffs: {x: number; age: number}[]; y: number; s?: number; color?: string}> = ({puffs, y, s = 1, color = '#cdbf8a'}) => (
  <g>
    {puffs.map((q, i) => {
      if (q.age < 0 || q.age > 0.5) return null;
      const k = q.age / 0.5;
      return (
        <g key={i} opacity={(1 - k) * 0.7}>
          {[-1, 0, 1].map((j) => (
            <circle key={j} cx={q.x + j * 26 * s * (0.6 + k)} cy={y - 10 * s - k * 30 * s - (j === 0 ? 10 * s : 0)} r={(12 + k * 26) * s} fill={color} />
          ))}
        </g>
      );
    })}
  </g>
);
