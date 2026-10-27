import {stepX} from '../../lib/Character';
import {Cam, T, V3} from '../three-demo/shot';
import {MPP} from './cutout';
import {clamp01, lerp, smooth} from '../three-demo/toon';

/* Prova three.js "B" – regia. Stessa composizione dello Short (Napoleone corre verso destra, il branco lo insegue da sinistra),
 * ma con la camera vera: carrellata laterale bassa → gru che sale e scopre il branco in profondità → discesa sul cartello "1807". */

export {T};
export const NAP = {s: 0.95, f: 2.3, x0: -1.4};
/** Napoleone avanza esattamente quanto i suoi passi (piedi fermi a terra), convertito in metri. */
export const napX = (t: number) => NAP.x0 + stepX(t, NAP.f, NAP.s) * MPP;
export const NAP_V = stepX(1, NAP.f, NAP.s) * MPP;

const mix3 = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const ease = (x: number) => {
  const u = clamp01(x);
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
};

export const SIGN: V3 = [4.6, 0, 2.7];

export const camB = (t: number): Cam => {
  const nx = napX(t);
  const sway = Math.sin(t * 1.4) * 0.05;
  const A: Cam = {p: [nx + 2.1, 1.05 + sway * 0.4, 3.7 - t * 0.04], at: [nx - 0.7, 0.85, -0.4], fov: 40};
  const B: Cam = {p: [nx + 4.5, 9, 5.5], at: [nx - 4, 0, -5], fov: 46};
  const C: Cam = {p: [SIGN[0] + 0.7 + (t - 6) * 0.1, 1.2, SIGN[2] + 5.6], at: [SIGN[0] - 0.8 + (t - 6) * 0.25, 0.85, 0], fov: 40};
  if (t < T.thousand) return A;
  if (t < 3.75) {
    const u = ease((t - T.thousand) / 1.3);
    const uy = smooth((t - T.thousand) / 1.15);
    const p = mix3(A.p, B.p, u);
    p[1] = lerp(A.p[1], B.p[1], uy);
    return {p, at: mix3(A.at, B.at, u), fov: lerp(A.fov, B.fov, u)};
  }
  const u = ease((t - 3.75) / 1.2);
  const uy = smooth((t - 3.8) / 1.1);
  const p = mix3(B.p, C.p, u);
  p[1] = lerp(B.p[1], C.p[1], uy);
  return {p, at: mix3(B.at, C.at, u), fov: lerp(B.fov, C.fov, u)};
};
