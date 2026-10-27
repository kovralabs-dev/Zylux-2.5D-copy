import {clamp01, lerp, smooth} from './toon';

/* Prova three.js – regia. Stessi tempi dell'apertura dello Short "Napoleon and the Bunnies"
 * (cue presi da napoleon-bunnies/data/cues.json): "Napoleon is running for his life… from a thousand bunnies. It's 1807." */

export const T = {
  life: 1.38,
  thousand: 2.4,
  thousandW: 2.52, // "thousand" (punch)
  bunnies: 3.04,
  its: 4.34,
  y1807: 4.56,
  voiceEnd: 5.45,
  total: 6.6,
};
export const PUNCHES = [T.thousandW, T.y1807];
export const DURATION = Math.round(T.total * 30);

/** Velocità della fuga (m/s): Napoleone e il branco vanno alla stessa velocità media. */
export const V = 2.9;
export const napZ = (t: number) => -2 + V * t;

export type V3 = [number, number, number];
export type Cam = {p: V3; at: V3; fov: number};

const mix3 = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const ease = (x: number) => {
  const u = clamp01(x);
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
};

/**
 * 1) primo piano basso davanti a Napoleone che corre verso di noi (la camera arretra con lui), conigli che saltano dietro;
 * 2) su "a thousand" gru che sale e si allarga: si scopre l'ondata di conigli che riempie il prato;
 * 3) prima di "It's 1807" la camera scende di lato, bassa, dietro il cartello "1807", e il branco le sfila davanti.
 */
export const camAt = (t: number): Cam => {
  const nz = napZ(t);
  const drift = Math.sin(t * 1.3) * 0.08;
  const A: Cam = {p: [0.5 + drift + t * 0.05, 1.08 + t * 0.03, nz + 3.45], at: [0.05, 0.92, nz], fov: 40};
  const B: Cam = {p: [1.4, 9.4, nz + 7.6], at: [-1.2, 0, nz - 7.2], fov: 46};
  const C: Cam = {p: [9.6 - (t - 6) * 0.2, 1.3, 12.2 + (t - 6) * 0.35], at: [2.2, 0.75, 4.6 + (t - 6) * 0.7], fov: 40};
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
