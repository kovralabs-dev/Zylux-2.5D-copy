import React, {useId} from 'react';
import {Armband, SPECS, WWBody, WWFace, WWHairBack, WWHead, WWRear, WWWho, isWW, skinStops} from './CastWW2';

/* =====================================================================
 * PERSONAGGI 2D (guida di stile "Shorts animati 2.5D")
 * testa tonda enorme, occhi a puntino, sopracciglia spesse, corpo a fagiolo,
 * braccia e gambe a stecchino, contorno marrone scuro spesso, colori pieni.
 * Niente mani, nasi o orecchie. Origine = punto tra i piedi (0,0), y verso l'alto negativo.
 * ===================================================================== */

export type Expr = 'neutral' | 'sleepy' | 'surprised' | 'sly' | 'happy' | 'annoyed' | 'excited' | 'worried' | 'asleep' | 'rem' | 'angry' | 'sad' | 'smug' | 'hold' | 'dreamy' | 'eek';
export type Who = 'max' | 'worsley' | 'gaia' | 'darwin' | 'nora' | 'neuro' | 'judge' | 'lawyer' | 'bishop' | 'villager' | 'regent' | 'regent2' | 'secretary' | 'noble' | 'angel' | 'emperor' | WWWho;

export const OUT = '#3a2216';
const SKIN = '#f7d8bb';
const SKIN_SH = '#e9b791';
const R = 165; // raggio della testa
export const HEAD_Y = -600; // centro della testa rispetto ai piedi
const NECK_Y = -440;

type Brow = {dy: number; tilt: number; arch: number};
type EyeKind = 'dot' | 'O' | 'half' | 'happy' | 'closed';
type Face = {browL: Brow; browR: Brow; eye: EyeKind; lid?: number; mouth: string; mouthFill?: boolean; teeth?: boolean; sweat?: boolean; puff?: boolean};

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
  angry: {browL: B(12, 30, 0), browR: B(12, 30, 0), eye: 'dot', mouth: 'M -42 2 Q 0 -8 42 2 Q 34 46 0 50 Q -34 46 -42 2 Z', mouthFill: true, teeth: true},
  sad: {browL: B(-8, -22, 3), browR: B(-8, -22, 3), eye: 'dot', mouth: 'M -26 12 Q 0 -6 26 12'},
  smug: {browL: B(-18, -4, 9), browR: B(-6, 8, 5), eye: 'half', lid: 0.3, mouth: 'M -34 0 Q 0 22 34 -6'},
  // trattiene il fiato: occhi strizzati, guance gonfie, bocca a fessura (Mailed May: la pesata)
  hold: {browL: B(-22, -10, 9), browR: B(-22, -10, 9), eye: 'closed', mouth: 'M -14 6 Q 0 2 14 6', puff: true},
  // sognante/commossa: occhi chiusi a mezzaluna, sorriso dolce
  dreamy: {browL: B(-16, -10, 8), browR: B(-16, -10, 8), eye: 'happy', mouth: 'M -26 0 Q 0 22 26 0'},
  // sobbalzo: occhi strizzati, sopracciglia su, smorfia a denti stretti
  eek: {browL: B(-24, -16, 8), browR: B(-24, -16, 8), eye: 'closed', mouth: 'M -46 -4 Q 0 -10 46 -4 Q 40 26 0 28 Q -40 26 -46 -4 Z', mouthFill: true, teeth: true},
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
  walk?: number; // fase della camminata in radianti (undefined = fermo): gambe alternate, braccia che oscillano, rimbalzo
  mouthOpen?: number; // 0..1 bocca che parla (sovrascrive la bocca dell'espressione)
  back?: boolean; // visto di spalle (per orbite e camminate "in avanti")
  side?: number; // vista di 3/4-profilo per camminare di lato: 1 verso destra, -1 verso sinistra (con walk = ciclo del passo vero)
  pale?: number; // 0..1 pelle pallida (il corpo di Major Martin)
  /* --- rig v2 (Short "Mailed May"): braccia e gambe a due segmenti, peso del corpo --- */
  elbowL?: number; // gradi: + l'avambraccio ruota verso l'esterno/l'alto (saluto), − verso il corpo (mano sul fianco)
  elbowR?: number;
  kneeL?: number; // gradi in più di piegamento del ginocchio (verso l'esterno, vista di fronte)
  kneeR?: number;
  footL?: number; // px: piede sollevato da terra
  footR?: number;
  squat?: number; // 0..1: il bacino scende e le ginocchia si piegano (anticipazione di un salto, peso)
  hip?: number; // px: spostamento del peso a destra/sinistra (i piedi restano fermi)
  lean?: number; // gradi: busto e testa che si inclinano attorno al bacino
  kid?: boolean; // proporzioni da bambino: corpo e gambe più corti, testa più grande in proporzione
  onBody?: React.ReactNode; // disegno sul busto (francobolli, cartellino): segue peso, inclinazione e rimbalzo
  handL?: React.ReactNode; // oggetto in mano (origine = mano, "giù" = lungo l'avambraccio se grip = 1)
  handR?: React.ReactNode;
  gripL?: number; // 0 l'oggetto resta dritto, 1 ruota con l'avambraccio
  gripR?: number;
  hairSway?: number; // gradi in più per trecce e code (movimento secondario: in ritardo rispetto alla testa)
  /** Disegno a strati: 'body' = tutto tranne le braccia, 'arms' = solo braccia e oggetti in mano. Serve quando un oggetto
   *  sta davanti al corpo ma dietro le mani (tavolo, libro, bancone): corpo → oggetto → braccia, senza compenetrazioni. */
  part?: 'all' | 'body' | 'arms' | 'torso' | 'head'; // torso = gambe e busto senza testa, head = solo la testa
  onHead?: React.ReactNode; // oggetto sulla testa (coordinate della testa: centro 0,0, raggio 165): segue inclinazione e rimbalzo
  blush?: number; // 0..1 guance più rosse (emozione, freddo)
};
const KID_K = 0.72 / 0.92; // bambino: il corpo è scalato 0.72, la testa 0.92 (spostamenti della testa riportati al corpo)
const UPPER = 112; // braccio
const FORE = 108; // avambraccio

/* ---------------------------------------------------------------- CICLO DEL PASSO (vista di profilo)
 * Pose chiave: contatto (fase 0 e π, corpo in basso), appoggio, passaggio (π/2 e 3π/2, corpo in alto), spinta.
 * In appoggio il piede resta fermo a terra mentre il corpo avanza: il piede scorre all'indietro rispetto al corpo
 * alla stessa velocità con cui il personaggio trasla → usare stepX() per spostare il personaggio. */
export const STRIDE = 150; // lunghezza del passo (px, scala 1)
const THIGH = 100;
const SHIN = 100;
/** Spostamento orizzontale coerente col passo: fase = 2π·f·t → velocità = 2·STRIDE·f. */
export const stepX = (seconds: number, f: number, s = 1) => seconds * 2 * STRIDE * f * s;
/** Fase del passo per una camminata a f cicli al secondo. */
export const stepPhase = (seconds: number, f: number) => seconds * Math.PI * 2 * f;
const sideFoot = (p: number) => {
  const q = ((p % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  if (q < Math.PI) return {x: (STRIDE / 2) * Math.cos(q), y: 0, swing: 0}; // appoggio: piede fermo nel mondo
  const k = (q - Math.PI) / Math.PI; // slancio: il piede si stacca, passa sotto il corpo e torna avanti
  return {x: -(STRIDE / 2) * Math.cos(Math.PI * k), y: -Math.sin(Math.PI * k) * 46, swing: Math.sin(Math.PI * k)};
};
const sideBounce = (ph: number) => 6 - Math.pow(Math.sin(ph), 2) * 14; // giù al contatto, su al passaggio (2 volte per ciclo)

const ang = (deg: number) => (deg * Math.PI) / 180;

/** Sopracciglio: tratto arrotondato spesso. side = -1 sinistro, 1 destro. */
const BrowPath: React.FC<{b: Brow; side: number; color: string; w?: number}> = ({b, side, color, w = 17}) => {
  const y0 = -48 + b.dy;
  const outer = {x: side * 90, y: y0 - side * 0 + b.tilt * -0.5};
  const inner = {x: side * 28, y: y0 + b.tilt * 0.5};
  const mx = (outer.x + inner.x) / 2;
  const my = (outer.y + inner.y) / 2 - b.arch;
  return <path d={`M ${outer.x} ${outer.y} Q ${mx} ${my} ${inner.x} ${inner.y}`} stroke={color} strokeWidth={w} strokeLinecap="round" fill="none" />;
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

/** Gaia: caschetto castano con frangia di lato (davanti) + coda alta con elastico rosa (dietro). */
const gaiaBack = 'M -168 40 C -190 -120 -80 -200 30 -190 C 150 -180 196 -90 172 40 Q 150 70 130 40 L 130 -20 L -130 -20 L -132 40 Q -150 70 -168 40 Z';
const gaiaTail = 'M 92 -150 C 170 -210 262 -150 250 -40 C 244 40 214 110 236 170 C 170 140 150 60 168 -10 C 178 -70 150 -110 104 -112 Z';
const gaiaFront =
  'M -164 30 C -186 -120 -70 -196 40 -184 C 138 -174 182 -100 166 10 C 152 -40 126 -78 84 -88 C 40 -56 -14 -46 -66 -64 C -104 -78 -132 -50 -148 4 Z';
const gaiaShine = ['M -100 -150 Q -60 -176 -10 -178', 'M 190 -120 Q 220 -90 222 -40'];

/** Darwin (il "Barone" con barba bianca): calvo, ciuffi bianchi ai lati, barbone bianco lungo. */
const darwinTufts = ['M -150 -70 C -200 -60 -206 30 -160 60 C -176 20 -170 -30 -150 -70 Z', 'M 150 -70 C 200 -60 206 30 160 60 C 176 20 170 -30 150 -70 Z'];
const darwinBeard =
  'M -150 10 C -170 120 -120 250 -40 300 Q 0 330 40 300 C 120 250 170 120 150 10 C 120 60 80 70 50 56 Q 0 84 -50 56 C -80 70 -120 60 -150 10 Z';
const darwinBeardLines = ['M -90 90 Q -100 170 -60 240', 'M -40 110 Q -40 200 -10 270', 'M 30 110 Q 40 200 20 270', 'M 90 90 Q 100 170 60 240'];
const darwinMoustache = 'M -74 52 Q -40 22 0 40 Q 40 22 74 52 Q 40 70 0 58 Q -40 70 -74 52 Z';

/** Dott.ssa Nora: capelli neri raccolti, chignon con matita gialla. */
const noraBack = 'M -170 30 C -190 -130 -70 -196 30 -188 C 150 -178 194 -90 170 30 Q 150 56 134 30 L 132 -40 L -132 -40 L -134 30 Q -152 56 -170 30 Z';
const noraFront = 'M -160 0 C -170 -120 -70 -184 30 -176 C 130 -168 172 -100 160 0 C 140 -60 90 -98 0 -98 C -90 -98 -140 -60 -160 0 Z';

/** Neuro: la testa È un cervello rosa con le pieghe. */
const neuroHead = (() => {
  const pts: string[] = [];
  const n = 14;
  for (let k = 0; k < n; k++) {
    const a0 = (k / n) * Math.PI * 2;
    const a1 = ((k + 0.5) / n) * Math.PI * 2;
    const a2 = ((k + 1) / n) * Math.PI * 2;
    const rr = R + 6;
    const bump = R + 30 + (k % 3) * 6;
    if (k === 0) pts.push(`M ${(Math.cos(a0) * rr).toFixed(1)} ${(Math.sin(a0) * rr * 0.92).toFixed(1)}`);
    pts.push(`Q ${(Math.cos(a1) * bump).toFixed(1)} ${(Math.sin(a1) * bump * 0.92).toFixed(1)} ${(Math.cos(a2) * rr).toFixed(1)} ${(Math.sin(a2) * rr * 0.92).toFixed(1)}`);
  }
  return pts.join(' ') + ' Z';
})();
const neuroFolds = ['M -120 -60 Q -80 -100 -40 -70 Q -10 -50 -30 -10', 'M 10 -150 Q 30 -110 0 -90', 'M 60 -120 Q 110 -110 120 -60', 'M -140 60 Q -110 80 -90 120', 'M 100 70 Q 130 80 140 30', 'M -20 -150 Q -60 -130 -70 -110'];

/** Stile di ogni personaggio: vestito, colore delle sopracciglia, capelli. */
const LOOKS: Record<Who, {body: string; brow: string; browW: number; shirt?: string}> = {
  max: {body: 'hoodie', brow: '#a8441a', browW: 17},
  worsley: {body: 'pj', brow: '#4a2c16', browW: 17},
  gaia: {body: 'gaia', brow: '#4a2a18', browW: 16},
  darwin: {body: 'darwin', brow: '#f4f1ea', browW: 24},
  nora: {body: 'nora', brow: '#1a1414', browW: 15},
  neuro: {body: 'neuro', brow: '#9c3a63', browW: 17},
  judge: {body: 'judge', brow: '#d9d4cc', browW: 22},
  lawyer: {body: 'lawyer', brow: '#2a1a12', browW: 18},
  bishop: {body: 'bishop', brow: '#cfc8bb', browW: 20},
  villager: {body: 'villager', brow: '#4a2c16', browW: 16},
  regent: {body: 'regent', brow: '#2a1a12', browW: 18},
  regent2: {body: 'regent', brow: '#cfc8bb', browW: 20},
  secretary: {body: 'secretary', brow: '#7a4a26', browW: 15},
  noble: {body: 'noble', brow: '#3a2216', browW: 20},
  angel: {body: 'angel', brow: '#c9a24a', browW: 14},
  emperor: {body: 'emperor', brow: '#d9d4cc', browW: 22},
  ...(Object.fromEntries(Object.entries(SPECS).map(([k, v]) => [k, {body: k, brow: v.brow, browW: v.browW ?? 18}])) as Record<WWWho, {body: string; brow: string; browW: number}>),
};
/** Colori dei vestiti medievali: [chiaro, base, ombra]. */
const ROBES: Record<string, [string, string, string]> = {judge: ['#b02a2a', '#8e1b1b', '#6a1212'], lawyer: ['#2c2c36', '#1d1d24', '#121217'], bishop: ['#ffffff', '#efeae0', '#d6cfc0'], villager: ['#8a6a4a', '#73563a', '#5a422c'],
  regent: ['#2c2c36', '#1d1d24', '#121217'], secretary: ['#8a5a36', '#6e4428', '#52321c'], noble: ['#3f7a4a', '#2f6a3a', '#22502b'],
  angel: ['#ffffff', '#f4f1ff', '#dcd6ee'], emperor: ['#c0392b', '#a32a1f', '#7a1d15'],
  ...Object.fromEntries(Object.entries(SPECS).map(([k, v]) => [k, v.coat]))};

export const Character: React.FC<CharProps> = ({
  who, expr, look: look0, lookY = 0, tilt = 0, armL = 0, armR = 0, legSwing = 0, blink = false, xray = false, eyeGlow = 0, electrodes = false, bodyless = false, walk, mouthOpen, back = false, side, pale = 0,
  elbowL, elbowR, kneeL = 0, kneeR = 0, footL = 0, footR = 0, squat = 0, hip = 0, lean = 0, kid = false,
  onBody, handL, handR, gripL = 0, gripR = 0, hairSway = 0, part = 'all', onHead, blush = 0,
}) => {
  const showBody = part === 'all' || part === 'body' || part === 'torso'; // gambe e busto
  const showHead = part === 'all' || part === 'body' || part === 'head';
  const showArms = part === 'all' || part === 'arms';
  const ww = isWW(who) ? who : null;
  const sk = skinStops(ww ? SPECS[ww] : null, pale);
  const sv = side && !back ? Math.sign(side) : 0; // vista di profilo
  const look = look0 ?? sv * 0.8;
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const f = FACES[expr];
  const eye: EyeKind = blink && (f.eye === 'dot' || f.eye === 'half' || f.eye === 'O') ? 'closed' : f.eye;
  const line = xray ? '#c9f3ff' : OUT;
  const skin = xray ? 'rgba(120,210,255,0.16)' : `url(#skin${uid})`;
  const isMax = who === 'max';
  const lk = LOOKS[who];
  const bodyFill = xray ? 'rgba(120,210,255,0.12)' : `url(#${lk.body}${uid})`;
  const hairFill = xray ? 'rgba(160,225,255,0.10)' : isMax ? '#e2662a' : who === 'gaia' ? '#5a3420' : who === 'nora' ? '#1d1a1f' : '#6a4426';
  const browColor = xray ? '#c9f3ff' : lk.brow;
  // camminata: gambe alternate, braccia in controfase, piccolo rimbalzo del corpo
  const walking = walk !== undefined;
  const ph = walk ?? 0;
  const bounce = walking ? (sv ? sideBounce(ph) : -Math.abs(Math.sin(ph)) * 14) : 0;
  const swingA = walking && !sv ? Math.sin(ph) * 26 : 0;
  // profilo: gamba a due segmenti (anca → ginocchio → piede) con il ginocchio che si piega in avanti
  const sideLeg = (off: number, far: boolean) => {
    const ft = walking ? sideFoot(ph + off) : {x: 0, y: 0, swing: 0};
    const hx = sv * (far ? -8 : 8);
    const hy = -186 + bounce;
    const fx = sv * ft.x;
    const fy = ft.y;
    let dx = fx - hx;
    let dy = fy - hy;
    let d = Math.hypot(dx, dy);
    const maxD = THIGH + SHIN - 2;
    if (d > maxD) {
      dx *= maxD / d;
      dy *= maxD / d;
      d = maxD;
    }
    const h = Math.sqrt(Math.max(0, THIGH * THIGH - (d / 2) * (d / 2)));
    // normale alla linea anca-piede, orientata verso la direzione di marcia
    const nx = -dy / d;
    const ny = dx / d;
    const sgn = nx * sv >= 0 ? 1 : -1;
    const kx = hx + dx / 2 + nx * h * sgn;
    const ky = hy + dy / 2 + ny * h * sgn;
    const ex = hx + dx;
    const ey = hy + dy;
    const toe = ang(ft.swing * 32);
    const col = far ? (xray ? line : '#5a3426') : line;
    return (
      <g key={off}>
        <path d={`M ${hx} ${hy} L ${kx} ${ky} L ${ex} ${ey}`} stroke={col} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d={`M ${ex - sv * 4} ${ey} L ${ex + sv * Math.cos(toe) * 30} ${ey + Math.sin(toe) * 30}`} stroke={col} strokeWidth={13} strokeLinecap="round" fill="none" />
      </g>
    );
  };
  // profilo: braccia avanti e indietro in opposizione alla gamba dello stesso lato
  const sideArm = (off: number, far: boolean) => {
    const sx = sv * (far ? -10 : 10);
    const sy = -418 + bounce;
    const a = ang(walking ? -28 * Math.cos(ph + off) : 0) * sv;
    const L = 210;
    const ex = sx + Math.sin(a) * L;
    const ey = sy + Math.cos(a) * L;
    const mx = (sx + ex) / 2 + sv * 12;
    const my = (sy + ey) / 2;
    return <path key={off} d={`M ${sx} ${sy} Q ${mx} ${my} ${ex} ${ey}`} stroke={far ? (xray ? line : '#5a3426') : line} strokeWidth={11} strokeLinecap="round" fill="none" />;
  };

  // braccia (rig v2): spalla → gomito → mano. L'angolo del braccio è misurato dalla verticale verso l'esterno (16° a riposo);
  // il gomito ruota l'avambraccio (+ verso l'esterno/l'alto, − verso il corpo). Camminando le braccia oscillano in
  // opposizione alle gambe e il gomito si piega di più quando il braccio va avanti. Tratto morbido che passa per il gomito.
  const drop = squat * 70;
  const arm = (side: number, extra: number, elbow0?: number) => {
    const sx = side * 98;
    const sy = -418 + bounce;
    const a = 16 + extra + side * swingA;
    const elbow = elbow0 ?? (walking && !sv ? 10 + 16 * Math.max(0, Math.sin(ph) * side) : 8);
    const ex = sx + side * Math.sin(ang(a)) * UPPER;
    const ey = sy + Math.cos(ang(a)) * UPPER;
    const a2 = a + elbow;
    const hx = ex + side * Math.sin(ang(a2)) * FORE;
    const hy = ey + Math.cos(ang(a2)) * FORE;
    const mx = 2 * ex - (sx + hx) / 2;
    const my = 2 * ey - (sy + hy) / 2;
    // quando il gomito è quasi dritto il controllo coincide col gomito: si torna alla leggera curva di prima
    const cx = Math.abs(elbow) < 10 ? (sx + hx) / 2 + side * 14 * Math.cos(ang(a)) : (mx + ex) / 2;
    const cy = Math.abs(elbow) < 10 ? (sy + hy) / 2 - 10 * Math.sin(ang(a)) : (my + ey) / 2;
    return (
      <g>
        <path d={`M ${sx} ${sy} Q ${cx} ${cy} ${hx} ${hy}`} stroke={line} strokeWidth={11} strokeLinecap="round" fill="none" />
        {(side < 0 ? handL : handR) && <g transform={`translate(${hx} ${hy}) rotate(${-side * a2 * (side < 0 ? gripL : gripR)})`}>{side < 0 ? handL : handR}</g>}
        {ww && SPECS[ww].armband && !xray && (back ? side < 0 : side > 0) && <Armband sx={sx} sy={sy} mx={cx} my={cy} ex={hx} ey={hy} line={line} />}
      </g>
    );
  };
  // gambe (rig v2): anca → ginocchio → piede con cinematica inversa; il ginocchio si piega verso l'esterno.
  // Il bacino segue squat/hip (peso del corpo) mentre i piedi restano piantati; camminando il piede si stacca e il
  // ginocchio si piega di più nel passaggio. Un piedino corto verso l'esterno dà appoggio.
  const leg = (side: number) => {
    const sw = legSwing * side;
    const lift = walking ? Math.max(0, Math.sin(ph + (side > 0 ? Math.PI : 0))) * 46 : side > 0 ? footR : footL;
    const kneeX = (side > 0 ? kneeR : kneeL) + (walking ? lift * 0.5 : 0);
    const hx = side * 42 + hip;
    const hy = -186 + bounce + drop;
    const fx = side * 48 + sw;
    const fy = -lift;
    let dx = fx - hx;
    let dy = fy - hy;
    let d = Math.hypot(dx, dy);
    const maxD = THIGH + SHIN - 1;
    if (d > maxD) {
      dx *= maxD / d;
      dy *= maxD / d;
      d = maxD;
    }
    const h = Math.sqrt(Math.max(0, THIGH * THIGH - (d / 2) * (d / 2))) * 0.85 + kneeX * 0.9;
    const nx = -dy / d;
    const ny = dx / d;
    const sgn = nx * side >= 0 ? 1 : -1;
    const kx = hx + dx / 2 + nx * h * sgn;
    const ky = hy + dy / 2 + ny * h * sgn;
    const ex = hx + dx;
    const ey = hy + dy;
    const cx = 2 * kx - (hx + ex) / 2;
    const cy = 2 * ky - (hy + ey) / 2;
    return (
      <g key={side}>
        <path d={`M ${hx} ${hy} Q ${(cx + kx) / 2} ${(cy + ky) / 2} ${ex} ${ey}`} stroke={line} strokeWidth={11} strokeLinecap="round" fill="none" />
        <path d={`M ${ex - side * 4} ${ey} L ${ex + side * 22} ${ey + 1}`} stroke={line} strokeWidth={14} strokeLinecap="round" fill="none" />
      </g>
    );
  };
  const bean = 'M -92 -452 C -134 -446 -132 -320 -121 -244 C -115 -198 -108 -178 -62 -174 L 62 -174 C 108 -178 115 -198 121 -244 C 132 -320 134 -446 92 -452 Z';

  return (
    <g>
      <defs>
        <radialGradient id={`skin${uid}`} cx="38%" cy="30%" r="75%">
          <stop offset="0%" stopColor={sk[0]} />
          <stop offset="62%" stopColor={sk[1]} />
          <stop offset="100%" stopColor={sk[2]} />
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
        <linearGradient id={`gaia${uid}`} x1="0" x2="1" y1="0" y2="0.3">
          <stop offset="0%" stopColor="#f4c650" />
          <stop offset="60%" stopColor="#E8B53A" />
          <stop offset="100%" stopColor="#cf9a26" />
        </linearGradient>
        <linearGradient id={`darwin${uid}`} x1="0" x2="1" y1="0" y2="0.3">
          <stop offset="0%" stopColor="#4a3a31" />
          <stop offset="60%" stopColor="#3b2e27" />
          <stop offset="100%" stopColor="#2a201b" />
        </linearGradient>
        <linearGradient id={`nora${uid}`} x1="0" x2="1" y1="0" y2="0.3">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="60%" stopColor="#f1efea" />
          <stop offset="100%" stopColor="#d9d5cc" />
        </linearGradient>
        <linearGradient id={`neuro${uid}`} x1="0" x2="1" y1="0" y2="0.3">
          <stop offset="0%" stopColor="#4fbcb4" />
          <stop offset="60%" stopColor="#3FA7A0" />
          <stop offset="100%" stopColor="#2f8781" />
        </linearGradient>
        <radialGradient id={`brainHead${uid}`} cx="40%" cy="32%" r="75%">
          <stop offset="0%" stopColor="#ffc6da" />
          <stop offset="65%" stopColor="#f99ab9" />
          <stop offset="100%" stopColor="#e7779d" />
        </radialGradient>
        {Object.entries(ROBES).map(([k, c]) => (
          <linearGradient key={k} id={`${k}${uid}`} x1="0" x2="1" y1="0" y2="0.3">
            <stop offset="0%" stopColor={c[0]} />
            <stop offset="60%" stopColor={c[1]} />
            <stop offset="100%" stopColor={c[2]} />
          </linearGradient>
        ))}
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
        <g transform={kid ? 'scale(0.72)' : undefined}>
          {showBody && (sv ? (
            <>
              {sideArm(Math.PI, true)}
              {sideLeg(Math.PI, true)}
              {sideLeg(0, false)}
            </>
          ) : (
            <>
              {leg(-1)}
              {leg(1)}
            </>
          ))}
          <g transform={`translate(${hip} ${drop}) rotate(${lean} 0 -186)`}>
          {showBody && (
          <g transform={`translate(0 ${bounce})${sv ? ` translate(${sv * 6} 0) scale(0.84 1)` : ''}`}>
          {who === 'angel' && !xray && (
            <g>
              {[-1, 1].map((sd) => (
                <path key={sd} d={`M ${sd * 60} -400 C ${sd * 200} -560 ${sd * 330} -470 ${sd * 300} -330 C ${sd * 280} -260 ${sd * 200} -250 ${sd * 90} -280 Z`} fill="#ffffff" stroke={line} strokeWidth={9} strokeLinejoin="round" />
              ))}
              {[-1, 1].map((sd) => (
                <path key={`f${sd}`} d={`M ${sd * 140} -420 Q ${sd * 210} -390 ${sd * 250} -340 M ${sd * 120} -360 Q ${sd * 180} -330 ${sd * 220} -300`} stroke="#d6d0e6" strokeWidth={7} fill="none" strokeLinecap="round" />
              ))}
            </g>
          )}
          {/* cappuccio sulle spalle (Max) */}
          {isMax && !xray && <ellipse cx={0} cy={-446} rx={104} ry={34} fill="#3d6f48" stroke={line} strokeWidth={9} />}
          <path d={bean} fill={bodyFill} stroke={line} strokeWidth={10} strokeLinejoin="round" />
          {who === 'worsley' && !xray && <path d={bean} fill={`url(#pjStripe${uid})`} opacity={0.55} />}
          {who === 'gaia' && !xray && !back && <path d="M -44 -452 L 0 -398 L 44 -452" fill="none" stroke="#b9861c" strokeWidth={9} strokeLinejoin="round" />}
          {who === 'darwin' && !xray && !back && (
            <g>
              <path d="M -40 -452 L 0 -330 L 40 -452 Z" fill="#f4f1ea" stroke={line} strokeWidth={6} strokeLinejoin="round" />
              <path d="M -84 -446 L -10 -300 L -60 -420 Z M 84 -446 L 10 -300 L 60 -420 Z" fill="#54443a" stroke={line} strokeWidth={6} strokeLinejoin="round" />
              {[-280, -240, -200].map((y) => <circle key={y} cx={0} cy={y} r={7} fill="#1a1210" />)}
            </g>
          )}
          {who === 'judge' && !xray && !back && <path d="M -30 -452 L 0 -410 L 30 -452 Z M -12 -420 L -12 -360 M 12 -420 L 12 -360" fill="#fffaf0" stroke="#fffaf0" strokeWidth={10} strokeLinecap="round" />}
          {who === 'lawyer' && !xray && !back && <path d="M -16 -440 L -20 -380 L -4 -380 Z M 16 -440 L 20 -380 L 4 -380 Z" fill="#fffaf0" stroke={line} strokeWidth={4} />}
          {who === 'bishop' && !xray && !back && <path d="M 0 -420 L 0 -250 M -50 -360 L 50 -360" stroke="#d4a72c" strokeWidth={18} strokeLinecap="round" />}
          {who === 'villager' && !xray && !back && <path d="M -110 -300 L 110 -300" stroke="#4a3622" strokeWidth={16} />}
          {(who === 'regent' || who === 'regent2' || who === 'secretary') && !xray && (
            <g>
              {/* gorgiera bianca a "macina" */}
              <ellipse cx={0} cy={-448} rx={who === 'secretary' ? 96 : 118} ry={who === 'secretary' ? 26 : 34} fill="#fffaf0" stroke={line} strokeWidth={7} />
              {Array.from({length: 9}, (_, i) => <path key={i} d={`M ${-90 + i * 22.5} -470 Q ${-84 + i * 22.5} -448 ${-90 + i * 22.5} -426`} stroke="#d9d2c4" strokeWidth={4} fill="none" transform={who === 'secretary' ? 'scale(0.82 0.8) translate(0 -112)' : undefined} />)}
              {who !== 'secretary' && !back && [-360, -310, -260].map((y) => <circle key={y} cx={0} cy={y} r={7} fill="#c9a24a" />)}
              {who === 'secretary' && !back && <path d="M -112 -300 L 112 -300" stroke="#3a2216" strokeWidth={14} />}
            </g>
          )}
          {who === 'noble' && !xray && !back && (
            <g>
              <path d="M -60 -452 L 0 -405 L 60 -452 Z" fill="#fffaf0" stroke={line} strokeWidth={6} strokeLinejoin="round" />
              <path d="M -100 -430 L 100 -250" stroke="#d4a72c" strokeWidth={22} strokeLinecap="round" />
              {[-370, -320, -270].map((y) => <circle key={y} cx={-30} cy={y} r={7} fill="#fffaf0" />)}
            </g>
          )}
          {who === 'angel' && !xray && !back && <path d="M -110 -290 Q 0 -270 110 -290" stroke="#e8c14a" strokeWidth={12} fill="none" strokeLinecap="round" />}
          {who === 'emperor' && !xray && (
            <g>
              <path d="M -126 -452 Q 0 -360 126 -452 Q 140 -400 120 -370 Q 0 -310 -120 -370 Q -140 -400 -126 -452 Z" fill="#fffaf0" stroke={line} strokeWidth={8} strokeLinejoin="round" />
              {[-90, -50, 0, 50, 90].map((x, i) => <path key={i} d={`M ${x} ${-400 + (i % 2) * 14} l -5 12 l 5 6 l 5 -6 Z`} fill="#1a1414" />)}
              {!back && <path d="M -80 -350 Q 0 -280 80 -350" stroke="#e8c14a" strokeWidth={10} fill="none" />}
            </g>
          )}
          {who === 'nora' && !xray && !back && (
            <g>
              <path d="M -38 -452 L 0 -392 L 38 -452 Z" fill="#6E4BA8" stroke={line} strokeWidth={6} strokeLinejoin="round" />
              <path d="M -38 -452 L 0 -392 L 0 -180 M 38 -452 L 0 -392" fill="none" stroke="#c9c4ba" strokeWidth={6} />
              <rect x={30} y={-330} width={60} height={50} rx={6} fill="none" stroke="#c9c4ba" strokeWidth={5} />
              <line x1={46} y1={-346} x2={46} y2={-318} stroke="#d63b3b" strokeWidth={7} strokeLinecap="round" />
              <line x1={62} y1={-350} x2={62} y2={-318} stroke="#3366cc" strokeWidth={7} strokeLinecap="round" />
            </g>
          )}
          {isMax && !xray && !back && (
            <g>
              <path d="M -74 -300 L 74 -300 L 88 -214 L -88 -214 Z" fill="#46805300" stroke={line} strokeWidth={7} strokeLinejoin="round" />
              <path d="M -24 -436 L -28 -372" stroke="#f4efe6" strokeWidth={7} strokeLinecap="round" />
              <path d="M 24 -436 L 28 -368" stroke="#f4efe6" strokeWidth={7} strokeLinecap="round" />
            </g>
          )}
          {who === 'worsley' && !xray && <path d="M -46 -452 L 0 -392 L 46 -452" fill="none" stroke="#e9eef5" strokeWidth={10} strokeLinejoin="round" />}
          {ww && !xray && <WWBody who={ww} line={line} back={back} uid={uid} bean={bean} />}
          {!back && !xray && onBody}
          {xray && (
            <g>
              {/* scheletro stilizzato: colonna con impulso nervoso giallo */}
              <path d="M 0 -440 L 0 -190" stroke="#ffe066" strokeWidth={9} strokeLinecap="round" opacity={0.9} />
              {[-410, -380, -350, -320, -290, -260, -230].map((y) => (
                <path key={y} d={`M -34 ${y} Q 0 ${y + 10} 34 ${y}`} stroke="#bfefff" strokeWidth={5} fill="none" opacity={0.55} />
              ))}
            </g>
          )}
          </g>
          )}
          {showArms && (sv ? (
            sideArm(0, false)
          ) : (
            <>
              {arm(-1, armL, elbowL)}
              {arm(1, armR, elbowR)}
            </>
          ))}
          </g>
        </g>
      )}

      {/* TESTA */}
      {showHead && (
      <g transform={kid ? `translate(0 88) scale(0.92) translate(${hip * KID_K} ${drop * KID_K}) rotate(${lean} 0 -241)` : `translate(${hip} ${drop}) rotate(${lean} 0 -186)`}>
      {back ? (
        <g transform={`translate(0 ${bounce}) rotate(${tilt} 0 ${NECK_Y})`}>
          <g transform={`translate(0 ${HEAD_Y})`}>
            {who === 'neuro' ? (
              <g>
                <path d={neuroHead} fill={`url(#brainHead${uid})`} stroke={line} strokeWidth={10} strokeLinejoin="round" />
                {neuroFolds.map((d, i) => <path key={i} d={d} transform="scale(-1 1)" stroke="#d8648c" strokeWidth={8} strokeLinecap="round" fill="none" />)}
              </g>
            ) : (
              <circle r={R} fill={who === 'darwin' ? `url(#skin${uid})` : hairFill} stroke={line} strokeWidth={10} />
            )}
            {who === 'darwin' && <path d="M -150 20 Q 0 110 150 20 Q 160 80 120 120 Q 0 170 -120 120 Q -160 80 -150 20 Z" fill="#f4f1ea" stroke={line} strokeWidth={8} strokeLinejoin="round" />}
            {who === 'gaia' && (
              <g>
                <path d="M -40 -150 C -70 -60 -40 60 0 120 C 40 60 70 -60 40 -150 Z" fill="#4c2c1a" opacity={0.5} />
                <path d="M -46 -120 C -90 -10 -60 140 -10 230 C 30 160 70 40 46 -120 Z" fill={hairFill} stroke={line} strokeWidth={9} strokeLinejoin="round" transform={`rotate(${walking ? Math.sin(ph) * 8 : 0} 0 -120)`} />
                <circle cx={0} cy={-128} r={18} fill="#f06292" stroke={line} strokeWidth={6} />
              </g>
            )}
            {isMax && <path d={maxHair} fill={hairFill} stroke={line} strokeWidth={10} strokeLinejoin="round" transform="translate(0 40) scale(1 1.15)" />}
            {ww && <WWRear who={ww} line={line} skin={`url(#skin${uid})`} />}
          </g>
        </g>
      ) : (
      <g transform={`translate(0 ${bounce}) rotate(${tilt} 0 ${NECK_Y})`}>
        <g transform={`translate(0 ${HEAD_Y})`}>
          {who === 'worsley' && <path d={worsleyHair} fill={hairFill} stroke={line} strokeWidth={10} strokeLinejoin="round" />}
          {ww && !xray && <WWHairBack who={ww} line={line} sway={-tilt * 0.6 + hairSway + (walking ? Math.sin(ph) * 7 : 0)} />}
          {who === 'gaia' && (
            <g>
              <path d={gaiaTail} fill={hairFill} stroke={line} strokeWidth={10} strokeLinejoin="round" transform={`rotate(${walking ? Math.sin(ph * 2) * 6 : 0} 110 -130)`} />
              <path d={gaiaBack} fill={hairFill} stroke={line} strokeWidth={10} strokeLinejoin="round" />
            </g>
          )}
          {who === 'nora' && (
            <g>
              <circle cx={0} cy={-196} r={58} fill={hairFill} stroke={line} strokeWidth={10} />
              <line x1={-20} y1={-270} x2={30} y2={-150} stroke="#f2c94c" strokeWidth={13} strokeLinecap="round" />
              <path d="M 24 -164 L 34 -140 L 38 -166 Z" fill="#3a2216" />
              <path d={noraBack} fill={hairFill} stroke={line} strokeWidth={10} strokeLinejoin="round" />
            </g>
          )}
          {who === 'darwin' && !xray && darwinTufts.map((d, i) => <path key={i} d={d} fill="#f4f1ea" stroke={line} strokeWidth={8} strokeLinejoin="round" />)}
          {who === 'neuro' ? (
            <g>
              <path d={neuroHead} fill={xray ? skin : `url(#brainHead${uid})`} stroke={line} strokeWidth={10} strokeLinejoin="round" />
              {!xray && neuroFolds.map((d, i) => <path key={i} d={d} stroke="#d8648c" strokeWidth={8} strokeLinecap="round" fill="none" />)}
            </g>
          ) : (
            <circle r={R} fill={skin} stroke={line} strokeWidth={10} />
          )}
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
          {who === 'worsley' && !xray && <path d="M -20 -150 Q 30 -170 70 -140" stroke="#8a5a34" strokeWidth={8} fill="none" strokeLinecap="round" />}
          {who === 'gaia' && (
            <g>
              <path d={gaiaFront} fill={hairFill} stroke={line} strokeWidth={10} strokeLinejoin="round" />
              {!xray && gaiaShine.map((d, i) => <path key={i} d={d} stroke="#7d4c30" strokeWidth={9} strokeLinecap="round" fill="none" />)}
              <circle cx={112} cy={-150} r={17} fill="#f06292" stroke={line} strokeWidth={6} />
            </g>
          )}
          {who === 'nora' && <path d={noraFront} fill={hairFill} stroke={line} strokeWidth={10} strokeLinejoin="round" />}
          {who === 'judge' && !xray && (
            <g>
              {darwinTufts.map((d, i) => <path key={i} d={d} fill="#e9e4da" stroke={line} strokeWidth={8} strokeLinejoin="round" />)}
              <path d="M -150 -90 Q -150 -200 0 -205 Q 150 -200 150 -90 Q 0 -125 -150 -90 Z" fill="#1a1414" stroke={line} strokeWidth={9} strokeLinejoin="round" />
              <path d="M -150 -92 Q 0 -126 150 -92" stroke="#b08a2a" strokeWidth={10} fill="none" />
            </g>
          )}
          {who === 'lawyer' && !xray && (
            <g>
              <path d="M -140 -100 L -120 -200 L 120 -200 L 140 -100 Q 0 -130 -140 -100 Z" fill="#141418" stroke={line} strokeWidth={9} strokeLinejoin="round" />
              <path d="M -150 40 C -150 150 -80 200 0 205 C 80 200 150 150 150 40 C 120 90 80 96 0 92 C -80 96 -120 90 -150 40 Z" fill="#3a2418" stroke={line} strokeWidth={8} strokeLinejoin="round" />
            </g>
          )}
          {who === 'bishop' && !xray && (
            <g>
              <path d="M -120 -110 L -96 -280 Q 0 -360 96 -280 L 120 -110 Q 0 -140 -120 -110 Z" fill="#f4efe4" stroke={line} strokeWidth={9} strokeLinejoin="round" />
              <path d="M 0 -310 L 0 -130 M -50 -220 L 50 -220" stroke="#d4a72c" strokeWidth={14} strokeLinecap="round" />
            </g>
          )}
          {who === 'villager' && !xray && <path d="M -175 30 C -200 -150 -60 -230 40 -215 C 160 -200 205 -110 175 30 C 150 -60 110 -110 0 -112 C -110 -110 -150 -60 -175 30 Z" fill="#5a422c" stroke={line} strokeWidth={10} strokeLinejoin="round" />}
          {(who === 'regent' || who === 'regent2') && !xray && (
            <g>
              <path d="M -160 -40 C -170 -150 -90 -175 0 -172 C 90 -175 170 -150 160 -40 C 130 -110 80 -122 0 -120 C -80 -122 -130 -110 -160 -40 Z" fill={who === 'regent' ? '#2a1a12' : '#cfc8bb'} stroke={line} strokeWidth={9} strokeLinejoin="round" />
              <path d="M -46 118 Q 0 260 46 118 Q 0 136 -46 118 Z" fill={who === 'regent' ? '#2a1a12' : '#cfc8bb'} stroke={line} strokeWidth={7} strokeLinejoin="round" />
              <path d="M -56 70 Q -20 52 0 64 Q 20 52 56 70 Q 30 84 0 74 Q -30 84 -56 70 Z" fill={who === 'regent' ? '#2a1a12' : '#cfc8bb'} stroke={line} strokeWidth={5} />
            </g>
          )}
          {who === 'secretary' && !xray && (
            <g>
              <path d="M -165 -20 C -175 -150 -60 -185 30 -170 C 130 -160 175 -100 165 -20 C 150 -90 100 -130 -10 -118 C -40 -90 -110 -80 -165 -20 Z" fill="#a8743e" stroke={line} strokeWidth={9} strokeLinejoin="round" />
              <path d="M 130 -40 L 220 -190" stroke="#f4f1ea" strokeWidth={12} strokeLinecap="round" />
              <path d="M 220 -190 Q 195 -140 168 -95" stroke="#d6cfc0" strokeWidth={18} strokeLinecap="round" fill="none" />
            </g>
          )}
          {who === 'noble' && !xray && (
            <g>
              <path d="M -175 -80 C -170 -150 -90 -165 0 -165 C 90 -165 170 -150 175 -80" fill="#3a2216" stroke={line} strokeWidth={8} />
              <ellipse cx={0} cy={-128} rx={230} ry={40} fill="#1a1414" stroke={line} strokeWidth={9} />
              <path d="M -120 -140 C -120 -260 120 -260 120 -140 Z" fill="#1a1414" stroke={line} strokeWidth={9} strokeLinejoin="round" />
              <path d="M -110 -150 L 110 -150" stroke="#b02a2a" strokeWidth={14} />
              <path d="M 90 -170 C 160 -300 260 -280 300 -230 C 240 -250 180 -220 120 -160 Z" fill="#f4f1ea" stroke={line} strokeWidth={7} strokeLinejoin="round" />
              <path d="M -70 72 Q -40 50 0 64 Q 40 50 70 72 M -70 72 q -14 -10 -10 -26 M 70 72 q 14 -10 10 -26" stroke="#3a2216" strokeWidth={12} fill="none" strokeLinecap="round" />
            </g>
          )}
          {who === 'angel' && !xray && (
            <g>
              {[-130, -90, -45, 0, 45, 90, 130].map((x, i) => <circle key={i} cx={x} cy={-120 - Math.cos((x / 130) * 1.2) * 40} r={44} fill="#f6d36a" stroke={line} strokeWidth={8} />)}
              <ellipse cx={0} cy={-235} rx={110} ry={24} fill="none" stroke="#f6c53a" strokeWidth={16} />
              <ellipse cx={0} cy={-235} rx={110} ry={24} fill="none" stroke="#fff3b0" strokeWidth={5} />
            </g>
          )}
          {who === 'emperor' && !xray && (
            <g>
              {darwinTufts.map((d, i) => <path key={i} d={d} fill="#e9e4da" stroke={line} strokeWidth={8} strokeLinejoin="round" />)}
              <path d="M -120 -110 L -130 -250 L -70 -190 L 0 -280 L 70 -190 L 130 -250 L 120 -110 Q 0 -140 -120 -110 Z" fill="#e8c14a" stroke={line} strokeWidth={9} strokeLinejoin="round" />
              {[-70, 0, 70].map((x) => <circle key={x} cx={x} cy={-150} r={14} fill={x === 0 ? '#c0392b' : '#2f6db3'} stroke={line} strokeWidth={5} />)}
              <path d="M -130 60 C -130 170 -60 220 0 222 C 60 220 130 170 130 60 C 100 100 60 104 0 100 C -60 104 -100 100 -130 60 Z" fill="#e9e4da" stroke={line} strokeWidth={8} strokeLinejoin="round" />
            </g>
          )}
          {who === 'darwin' && !xray && <path d="M -60 -130 Q -20 -150 30 -138" stroke="#fff6ea" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.7} />}
          {ww && !xray && <WWHead who={ww} line={line} />}
          <g transform={`translate(${sv * 44} 0)`}>
          {/* guance */}
          {!xray && f.puff && (
            <g>
              {[-1, 1].map((sd) => (
                <g key={sd}>
                  <circle cx={sd * 104} cy={58} r={46} fill={`url(#skin${uid})`} stroke={line} strokeWidth={7} />
                  <circle cx={sd * 104} cy={60} r={30} fill="#ff8c8c" opacity={0.45} />
                  <path d={`M ${sd * 88} 34 q ${sd * 14} -8 ${sd * 26} 2`} stroke="#ffffff" strokeOpacity={0.5} strokeWidth={6} fill="none" strokeLinecap="round" />
                </g>
              ))}
            </g>
          )}
          {!xray && pale < 0.5 && !f.puff && (
            <g opacity={0.28 + blush * 0.45}>
              <circle cx={-98} cy={52} r={24 + blush * 8} fill="#ff8c8c" />
              <circle cx={98} cy={52} r={24 + blush * 8} fill="#ff8c8c" />
            </g>
          )}
          <BrowPath b={f.browL} side={-1} color={browColor} w={lk.browW} />
          <BrowPath b={f.browR} side={1} color={browColor} w={lk.browW} />
          <Eye kind={eye} side={-1} look={look} lookY={lookY} lid={f.lid ?? 0} glow={eyeGlow} xray={xray} />
          <Eye kind={eye} side={1} look={look} lookY={lookY} lid={f.lid ?? 0} glow={eyeGlow} xray={xray} />
          {who === 'secretary' && (
            <g fill="none" stroke={line} strokeWidth={6}>
              <circle cx={-56} cy={10} r={34} />
              <circle cx={56} cy={10} r={34} />
              <path d="M -22 6 Q 0 -4 22 6" />
            </g>
          )}
          {who === 'nora' && (
            <g fill="none" stroke={line} strokeWidth={6}>
              <circle cx={-56} cy={10} r={36} />
              <circle cx={56} cy={10} r={36} />
              <path d="M -20 6 Q 0 -6 20 6" />
            </g>
          )}
          {who === 'worsley' && <path d="M -62 54 Q -32 28 0 42 Q 32 28 62 54 Q 34 66 0 56 Q -34 66 -62 54 Z" fill={xray ? 'rgba(200,240,255,0.25)' : '#5a3a20'} stroke={line} strokeWidth={6} strokeLinejoin="round" />}
          {who === 'darwin' && (
            <g>
              <path d={darwinBeard} fill={xray ? 'rgba(220,245,255,0.2)' : '#f4f1ea'} stroke={line} strokeWidth={9} strokeLinejoin="round" />
              {!xray && darwinBeardLines.map((d, i) => <path key={i} d={d} stroke="#d9d2c4" strokeWidth={7} strokeLinecap="round" fill="none" />)}
              <path d={darwinMoustache} fill={xray ? 'rgba(220,245,255,0.3)' : '#fbf8f2'} stroke={line} strokeWidth={6} strokeLinejoin="round" />
            </g>
          )}
          {ww && !xray && <WWFace who={ww} line={line} layer="under" />}
          <g transform={`translate(0 ${isMax || who === 'gaia' || who === 'nora' || who === 'neuro' ? 78 : 86})`}>
            {mouthOpen !== undefined ? (
              <path d={`M -26 -4 Q 0 ${-8 + 0} 26 -4 Q 22 ${10 + mouthOpen * 30} 0 ${14 + mouthOpen * 34} Q -22 ${10 + mouthOpen * 30} -26 -4 Z`} fill={xray ? 'rgba(255,255,255,0.2)' : '#6b2a1c'} stroke={line} strokeWidth={7} strokeLinejoin="round" />
            ) : f.mouthFill ? (
              <g>
                <path d={f.mouth} fill={xray ? 'rgba(255,255,255,0.2)' : '#6b2a1c'} stroke={line} strokeWidth={7} strokeLinejoin="round" />
                {f.teeth && !xray && <path d="M -42 -8 Q 0 -13 42 -8 L 38 8 Q 0 4 -38 8 Z" fill="#fffaf2" />}
              </g>
            ) : (
              <path d={f.mouth} stroke={ww && SPECS[ww].lips && !xray ? SPECS[ww].lips : line} strokeWidth={ww && SPECS[ww].lips ? 11 : 8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            )}
          </g>
          {ww && !xray && <WWFace who={ww} line={line} layer="over" />}
          {f.sweat && !xray && <path d="M 132 -50 Q 146 -24 140 -12 Q 132 0 122 -10 Q 116 -22 132 -50 Z" fill="#8fd3ff" stroke={line} strokeWidth={5} />}
          </g>
          {electrodes && (
            <g>
              {[[-70, -120, '#e94b3c'], [0, -140, '#3b82f6'], [70, -118, '#f2c94c'], [-120, -60, '#3b82f6'], [120, -58, '#e94b3c']].map(([x, y, c], i) => (
                <circle key={i} cx={x as number} cy={y as number} r={13} fill={c as string} stroke={line} strokeWidth={5} />
              ))}
            </g>
          )}
          {onHead}
        </g>
      </g>
      )}
      </g>
      )}
    </g>
  );
};
