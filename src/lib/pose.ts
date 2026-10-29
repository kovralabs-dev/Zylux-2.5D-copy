/* =====================================================================
 * POSE A CHIAVE per i personaggi (rig v2 di Character: gomiti, ginocchia, piedi, peso, inclinazione).
 * Richiesta dell'utente (Short "Mailed May"): braccia e gambe animate meglio. Quindi:
 *  - ogni gesto è fatto di pose chiave con la sua curva (anticipazione = una chiave "al contrario" prima del gesto,
 *    arrivo con sovraelongazione e assestamento elastico, non interpolazioni lineari);
 *  - ogni proprietà si interpola SOLO tra le chiavi che la definiscono (chiavi sparse);
 *  - movimento secondario: gomiti, testa e trecce seguono con un piccolo ritardo (lag) → niente "robot";
 *  - respiro e oscillazione del peso quando il personaggio è fermo (idle), mai statue.
 * Uso:
 *   const p = poseAt(t, [[C.save - 0.3, REST], [C.save - 0.1, {armR: -10, elbowR: -20}, 'in'], [C.save + 0.1, WAVE_UP, 'back']]);
 *   <Character {...p} who="dad1914" expr="happy" />
 * ===================================================================== */

export type Pose = {
  armL?: number; armR?: number; elbowL?: number; elbowR?: number;
  kneeL?: number; kneeR?: number; footL?: number; footR?: number;
  squat?: number; hip?: number; lean?: number; tilt?: number; look?: number; lookY?: number; hairSway?: number;
};
type Prop = keyof Pose;
export type Ease = 'io' | 'in' | 'out' | 'back' | 'spring' | 'snap' | 'hold' | 'lin';
export type Key = [t: number, pose: Pose, ease?: Ease];

const PROPS: Prop[] = ['armL', 'armR', 'elbowL', 'elbowR', 'kneeL', 'kneeR', 'footL', 'footR', 'squat', 'hip', 'lean', 'tilt', 'look', 'lookY', 'hairSway'];

/** Curve: io = morbida, in = parte piano (anticipazione), out = arriva piano, back = supera e torna,
 *  spring = arriva veloce e oscilla smorzata (peso), snap = scatto (colpo, timbro), hold = gradino, lin = lineare. */
export const ease = (e: Ease, u: number): number => {
  const x = Math.min(1, Math.max(0, u));
  switch (e) {
    case 'in':
      return x * x * x;
    case 'out':
      return 1 - (1 - x) ** 3;
    case 'back': {
      const c = 1.9;
      return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2;
    }
    case 'spring':
      return 1 - Math.exp(-6.5 * x) * Math.cos(x * Math.PI * 2.6);
    case 'snap':
      return 1 - (1 - x) ** 5;
    case 'hold':
      return x < 1 ? 0 : 1;
    case 'lin':
      return x;
    default:
      return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
  }
};

/** Durata della transizione verso una chiave: dalla chiave precedente. La curva è quella della chiave d'ARRIVO. */
const track = (t: number, keys: Key[], p: Prop): number | undefined => {
  let prev: Key | undefined;
  for (const k of keys) {
    const v = k[1][p];
    if (v === undefined) continue;
    if (t < k[0]) {
      if (!prev) return v;
      const a = prev[1][p] as number;
      const u = (t - prev[0]) / Math.max(1e-6, k[0] - prev[0]);
      return a + (v - a) * ease(k[2] ?? 'io', u);
    }
    prev = k;
  }
  return prev ? (prev[1][p] as number) : undefined;
};

/** Ritardi del movimento secondario (s): gomiti e testa seguono le spalle, le trecce seguono la testa. */
export const LAG: Partial<Record<Prop, number>> = {elbowL: 0.06, elbowR: 0.06, tilt: 0.08, hairSway: 0.14, kneeL: 0.03, kneeR: 0.03};

/** Posa al tempo t (secondi). Le chiavi devono essere in ordine di tempo. */
export const poseAt = (t: number, keys: Key[], base: Pose = {}, lag: Partial<Record<Prop, number>> = LAG): Pose => {
  const o: Pose = {...base};
  for (const p of PROPS) {
    const v = track(t - (lag[p] ?? 0), keys, p);
    if (v !== undefined) o[p] = v;
  }
  return o;
};

/** Somma di pose (la seconda si aggiunge alla prima: utile per respiro, gesti sopra una posa di base). */
export const addPose = (a: Pose, b: Pose): Pose => {
  const o: Pose = {...a};
  for (const p of PROPS) if (b[p] !== undefined) o[p] = (o[p] ?? 0) + (b[p] as number);
  return o;
};

/** Respiro e peso quando il personaggio è fermo: le spalle salgono e scendono, il peso passa lento da un piede
 *  all'altro, la testa ondeggia appena. seed sfasa i personaggi tra loro (mai tutti uguali). */
export const idle = (t: number, seed = 0, amt = 1): Pose => {
  const b = Math.sin(t * 2.1 + seed * 1.7);
  const w = Math.sin(t * 0.7 + seed * 2.3);
  return {
    armL: b * 1.6 * amt, armR: -b * 1.4 * amt, elbowL: b * 2 * amt, elbowR: b * 2 * amt,
    hip: w * 5 * amt, lean: w * -0.8 * amt, tilt: Math.sin(t * 0.9 + seed) * 1.5 * amt, kneeL: Math.max(0, w) * 5 * amt, kneeR: Math.max(0, -w) * 5 * amt,
  };
};

/** Oscillazione smorzata dopo un arrivo (rimbalzo di un oggetto o di un ciuffo): 0 prima di t0. */
export const wobble = (t: number, t0: number, amp: number, freq = 3, damp = 5): number =>
  t < t0 ? 0 : amp * Math.exp(-(t - t0) * damp) * Math.sin((t - t0) * freq * Math.PI * 2);

/* ---------------------------------------------------------------- POSE PRONTE (vista di fronte)
 * arm: gradi dal braccio a riposo (+ verso l'esterno/alto), elbow: + l'avambraccio sale verso l'esterno, − verso il corpo. */
export const REST: Pose = {armL: 0, armR: 0, elbowL: 8, elbowR: 8, kneeL: 0, kneeR: 0, footL: 0, footR: 0, squat: 0, hip: 0, lean: 0, tilt: 0};
export const HANDS_HIPS: Pose = {armL: 34, armR: 34, elbowL: -118, elbowR: -118};
export const ARMS_UP: Pose = {armL: 122, armR: 122, elbowL: -6, elbowR: -6}; // a V, sopra le spalle (non dietro la testa)
export const SHRUG: Pose = {armL: 28, armR: 28, elbowL: 96, elbowR: 96, tilt: 6};
export const WAVE_R: Pose = {armR: 118, elbowR: 38};
export const POINT_R: Pose = {armR: 82, elbowR: 4};
export const HUG: Pose = {armL: 66, armR: 66, elbowL: -96, elbowR: -96};
export const CHIN_R: Pose = {armR: 20, elbowR: -150};
export const HOLD_R: Pose = {armR: 34, elbowR: -70}; // regge qualcosa davanti al petto
export const HOLD_L: Pose = {armL: 34, elbowL: -70};
/** Saluto con la mano: l'avambraccio va avanti e indietro (fase in secondi). */
export const waveR = (t: number, rate = 2.6): Pose => ({armR: 118 + Math.sin(t * rate * Math.PI * 2) * 6, elbowR: 38 + Math.sin(t * rate * Math.PI * 2 + 0.6) * 26});
