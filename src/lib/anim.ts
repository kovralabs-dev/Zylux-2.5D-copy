import gsap from 'gsap';

/* Easing GSAP usati in modo deterministico (frame-based) dentro Remotion. */
const cache: Record<string, (p: number) => number> = {};
export const ease = (name: string) => (cache[name] ??= gsap.parseEase(name) as (p: number) => number);

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** Progresso 0..1 tra i secondi a e b con easing GSAP. */
export const ramp = (t: number, a: number, b: number, e = 'power2.inOut') => {
  if (b <= a) return t >= a ? 1 : 0;
  return ease(e)(clamp((t - a) / (b - a)));
};

export const mix = (a: number, b: number, p: number) => a + (b - a) * p;

/** PRNG deterministico (mulberry32). */
export const rand = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
