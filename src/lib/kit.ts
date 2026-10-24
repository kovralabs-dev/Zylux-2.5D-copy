import {useCurrentFrame} from 'remotion';
import {clamp, ease, mix, ramp, rand} from './anim';
/** Tutti gli Short sono a 30 fps. */
export const FPS = 30;

export {clamp, ease, mix, ramp, rand};

/** Tempo assoluto dello Short in secondi. */
export const useT = () => useCurrentFrame() / FPS;

/* ---------------------------------------------------------------- CAMERA
 * La camera inquadra un punto del "mondo" (x, y) con zoom z e rotazione r.
 * Il mondo è disegnato in coordinate 1080×1920: con {x:540, y:860, z:1} si vede l'inquadratura intera. */
export type Cam = {x: number; y: number; z: number; r?: number};
export const ANCHOR = {x: 540, y: 860};
export const FULL: Cam = {x: 540, y: 860, z: 1};

type Key = [number, Cam, string?];

/** Interpola le chiavi di camera [tempo, camera, easing verso questa chiave]. Lo zoom è interpolato in scala logaritmica. */
export const camAt = (t: number, keys: Key[]): Cam => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [tb, b, e] = keys[i];
    const [ta, a] = keys[i - 1];
    if (t <= tb) {
      const p = ramp(t, ta, tb, e ?? 'power2.inOut');
      return {
        x: mix(a.x, b.x, p),
        y: mix(a.y, b.y, p),
        z: Math.exp(mix(Math.log(a.z), Math.log(b.z), p)),
        r: mix(a.r ?? 0, b.r ?? 0, p),
      };
    }
  }
  return keys[keys.length - 1][1];
};

/** Trasformazione SVG della camera per un livello a profondità `depth` (parallasse: <1 sfondo, >1 primo piano). */
export const camTransform = (c: Cam, depth = 1, anchor: {x: number; y: number} = ANCHOR) => {
  const z = Math.pow(c.z, depth);
  const fx = anchor.x + (c.x - anchor.x) * depth;
  const fy = anchor.y + (c.y - anchor.y) * depth;
  return `translate(${anchor.x} ${anchor.y}) rotate(${(c.r ?? 0) * depth}) scale(${z}) translate(${-fx} ${-fy})`;
};

/** Formato 16:9 (video lunghi): inquadratura 1920×1080, la camera {x: 960, y: 540, z: 1} mostra tutto il fotogramma. */
export const WIDE = {w: 1920, h: 1080, anchor: {x: 960, y: 540}};
export const FULL_WIDE: Cam = {x: 960, y: 540, z: 1};

/** Valore a gradini nel tempo: [[t0, v0], [t1, v1], …] → ultimo valore con t >= ti. */
export const stepAt = <V,>(t: number, steps: [number, V][]): V => {
  let v = steps[0][1];
  for (const [ti, vi] of steps) if (t >= ti) v = vi;
  return v;
};

/** Sguardo che "scatta" tra valori con una transizione breve (default 0.09 s). */
export const snapAt = (t: number, steps: [number, number][], dur = 0.09, e = 'power2.out') => {
  let v = steps[0][1];
  for (let i = 1; i < steps.length; i++) {
    const [ti, vi] = steps[i];
    if (t >= ti) v = mix(steps[i - 1][1], vi, ramp(t, ti, ti + dur, e));
  }
  return v;
};

/** Ammiccamento naturale: chiude gli occhi per ~3 fotogrammi ogni tanto (deterministico). */
export const blinkAt = (t: number, seed = 1, every = 3.1) => {
  const k = Math.floor((t + seed * 0.7) / every);
  const r = rand(k * 97 + seed)();
  const at = k * every - seed * 0.7 + 0.4 + r * (every - 0.9);
  return t >= at && t < at + 0.1;
};

/** Ondeggiamento continuo (respiro / galleggiamento). */
export const bob = (t: number, amp = 1, speed = 1, ph = 0) => Math.sin(t * speed * 2 * Math.PI * 0.5 + ph) * amp;
