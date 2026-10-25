import React from 'react';
import {Cam, clamp, mix, rand} from './kit';

/* =====================================================================
 * EFFETTI VISIVI riutilizzabili (prima volta in "The Eyelash Trap"):
 *  - rumore liscio deterministico → camera a mano, oscillazioni organiche
 *  - mosso di camera (motion blur direzionale) calcolato dalla velocità della camera
 *  - polvere nel fascio di luce, bagliori (bloom), luce calda di flashback (light leak), goccioline, stelline di luce
 * Tutto è funzione del tempo t: nessuno stato, fotogrammi riproducibili.
 * ===================================================================== */

const hash = (i: number, seed: number) => {
  const x = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Rumore 1D liscio (interpolazione cubica di valori casuali), uscita in [-1, 1]. */
export const noise1 = (x: number, seed = 0) => {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return mix(hash(i, seed), hash(i + 1, seed), u) * 2 - 1;
};

/** Rumore frattale (2 ottave) per movimenti più naturali. */
export const fbm = (x: number, seed = 0) => noise1(x, seed) * 0.7 + noise1(x * 2.13 + 7.1, seed + 3) * 0.3;

/** Camera a mano: piccole derive (px) e rollio (gradi). amp 1 ≈ operatore tranquillo. */
export const handheld = (t: number, amp = 1, speed = 1, seed = 0) => ({
  dx: fbm(t * 0.9 * speed, seed + 1) * 9 * amp,
  dy: fbm(t * 0.8 * speed, seed + 2) * 7 * amp,
  r: fbm(t * 0.6 * speed, seed + 3) * 0.45 * amp,
});

/** Aggiunge la camera a mano a una camera 2D. */
export const withHandheld = (c: Cam, t: number, amp = 1, seed = 0): Cam => {
  const h = handheld(t, amp, 1, seed);
  return {x: c.x + h.dx / c.z, y: c.y + h.dy / c.z, z: c.z, r: (c.r ?? 0) + h.r};
};

/** Velocità della camera (px dello schermo per fotogramma) per il mosso: confronta t con il fotogramma prima. */
export const camBlur = (camFn: (t: number) => Cam, t: number, gain = 0.1, max = 6) => {
  const a = camFn(t - 1 / 30);
  const b = camFn(t);
  // solo lo spostamento laterale/verticale (panoramiche, whip): gli zoom non sfocano
  const vx = Math.abs((b.x - a.x) * b.z) * gain;
  const vy = Math.abs((b.y - a.y) * b.z) * gain;
  return {x: vx > 1.5 ? clamp(vx, 0, max) : 0, y: vy > 1.5 ? clamp(vy, 0, max) : 0};
};

/** Filtro SVG di mosso direzionale (da usare con <g filter="url(#id)">). */
export const BlurFilter: React.FC<{id: string; x: number; y: number}> = ({id, x, y}) => (
  <defs>
    <filter id={id} x="-5%" y="-5%" width="110%" height="110%">
      <feGaussianBlur stdDeviation={`${x.toFixed(2)} ${y.toFixed(2)}`} />
    </filter>
  </defs>
);

/** Polvere che fluttua nel fascio di luce: particelle morbide che scintillano piano. area = [x, y, w, h]. */
export const Dust: React.FC<{t: number; seed?: number; n?: number; area: [number, number, number, number]; color?: string; size?: number; opacity?: number; drift?: number}> = ({
  t, seed = 1, n = 40, area, color = '#ffe9b8', size = 1, opacity = 0.75, drift = 1,
}) => {
  const r = rand(seed * 977 + 3);
  const [ax, ay, aw, ah] = area;
  return (
    <g style={{mixBlendMode: 'screen'}}>
      {Array.from({length: n}, (_, i) => {
        const x0 = r() * aw;
        const y0 = r() * ah;
        const sp = 6 + r() * 18;
        const ph = r() * 10;
        const rad = (1.2 + r() * 3.2) * size;
        const x = ax + ((x0 + fbm(t * 0.25 + ph, seed + i) * 60 * drift + t * sp * 0.6 * drift) % aw + aw) % aw;
        const y = ay + ((y0 - t * sp * drift + fbm(t * 0.2 + ph * 2, seed + i + 50) * 40) % ah + ah) % ah;
        const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (1.2 + r() * 2) + ph * 6));
        return <circle key={i} cx={x} cy={y} r={rad} fill={color} opacity={opacity * tw} />;
      })}
    </g>
  );
};

/** Bagliore morbido (bloom) attorno a una luce. */
export const Glow: React.FC<{x: number; y: number; r: number; color: string; o?: number; id: string}> = ({x, y, r, color, o = 0.8, id}) => (
  <g style={{mixBlendMode: 'screen'}}>
    <defs>
      <radialGradient id={id}>
        <stop offset="0" stopColor={color} stopOpacity={o} />
        <stop offset="0.35" stopColor={color} stopOpacity={o * 0.35} />
        <stop offset="1" stopColor={color} stopOpacity={0} />
      </radialGradient>
    </defs>
    <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
  </g>
);

/** Fascio di luce volumetrico: trapezio sfumato dall'alto + bande lente che respirano. */
export const LightBeam: React.FC<{
  id: string; x: number; y: number; topW: number; botW: number; h: number; color?: string; o?: number; t: number; rot?: number;
}> = ({id, x, y, topW, botW, h, color = '#ffd98a', o = 0.5, t, rot = 0}) => {
  const p = `M ${-topW / 2} 0 L ${topW / 2} 0 L ${botW / 2} ${h} L ${-botW / 2} ${h} Z`;
  const breathe = 0.85 + 0.15 * Math.sin(t * 2.1) * Math.sin(t * 1.3 + 1);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} style={{mixBlendMode: 'screen'}}>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity={o * breathe} />
          <stop offset="0.6" stopColor={color} stopOpacity={o * 0.35 * breathe} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </linearGradient>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity={0.55} />
          <stop offset="0.25" stopColor="#000" stopOpacity={0} />
          <stop offset="0.75" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.55} />
        </linearGradient>
        <clipPath id={`${id}c`}>
          <path d={p} />
        </clipPath>
      </defs>
      <path d={p} fill={`url(#${id}g)`} />
      <g clipPath={`url(#${id}c)`} opacity={0.35}>
        {[0, 1, 2, 3].map((k) => {
          const bx = ((k * 0.27 + t * 0.03 * (k % 2 ? 1 : -1)) % 1) * botW - botW / 2;
          return <path key={k} d={`M ${bx * (topW / botW)} 0 L ${bx + 20 + k * 8} ${h} L ${bx + 60 + k * 14} ${h} L ${bx * (topW / botW) + 8} 0 Z`} fill={color} opacity={0.18 + 0.1 * Math.sin(t * 1.7 + k)} />;
        })}
      </g>
    </g>
  );
};

/** Luce calda che filtra sui bordi (flashback): macchie arancio che scorrono piano. Overlay a schermo intero. */
export const LightLeak: React.FC<{t: number; o?: number; w?: number; h?: number; seed?: number}> = ({t, o = 0.5, w = 1080, h = 1920, seed = 2}) => {
  const a = fbm(t * 0.15, seed);
  const b = fbm(t * 0.12, seed + 9);
  return (
    <svg width={w} height={h} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen', pointerEvents: 'none'}}>
      <defs>
        <radialGradient id={`lk${seed}a`}>
          <stop offset="0" stopColor="#ffb35a" stopOpacity={0.9} />
          <stop offset="0.5" stopColor="#ff6a2a" stopOpacity={0.35} />
          <stop offset="1" stopColor="#ff3a1a" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`lk${seed}b`}>
          <stop offset="0" stopColor="#fff0c0" stopOpacity={0.7} />
          <stop offset="1" stopColor="#ffb060" stopOpacity={0} />
        </radialGradient>
      </defs>
      <g opacity={o}>
        <ellipse cx={w * (0.05 + 0.1 * a)} cy={h * (0.25 + 0.15 * b)} rx={w * 0.55} ry={h * 0.32} fill={`url(#lk${seed}a)`} />
        <ellipse cx={w * (0.95 - 0.08 * b)} cy={h * (0.75 + 0.1 * a)} rx={w * 0.45} ry={h * 0.28} fill={`url(#lk${seed}a)`} />
        <ellipse cx={w * (0.3 + 0.2 * b)} cy={h * 0.05} rx={w * 0.4} ry={h * 0.12} fill={`url(#lk${seed}b)`} />
      </g>
    </svg>
  );
};

/** Stellina di luce a 4 punte (riflesso su metallo, sulla ciglia): appare e scompare in d secondi da at. */
export const Glint: React.FC<{x: number; y: number; t: number; at: number; d?: number; s?: number; color?: string}> = ({x, y, t, at, d = 0.5, s = 1, color = '#fffbe8'}) => {
  if (t < at || t > at + d) return null;
  const p = (t - at) / d;
  const k = Math.sin(p * Math.PI);
  const L = 70 * s * k;
  const W = 7 * s * k;
  return (
    <g transform={`translate(${x} ${y}) rotate(${p * 40})`} style={{mixBlendMode: 'screen'}}>
      <path d={`M 0 ${-L} Q ${W * 0.3} ${-W * 0.3} ${L} 0 Q ${W * 0.3} ${W * 0.3} 0 ${L} Q ${-W * 0.3} ${W * 0.3} ${-L} 0 Q ${-W * 0.3} ${-W * 0.3} 0 ${-L} Z`} fill={color} opacity={0.95} />
      <circle r={W * 2.4} fill={color} opacity={0.5} />
    </g>
  );
};

/** Gocce che cadono (da un foglio bagnato): da (x, y) per una larghezza w, cadute ogni ~every s. */
export const Drips: React.FC<{t: number; x: number; y: number; w: number; fall?: number; every?: number; seed?: number; color?: string}> = ({
  t, x, y, w, fall = 420, every = 0.45, seed = 3, color = '#bfe3ff',
}) => {
  const r = rand(seed);
  const cols = Array.from({length: 6}, () => ({x: x + r() * w, off: r() * every}));
  return (
    <g>
      {cols.map((c, i) => {
        const ph = ((t + c.off) % every) / every;
        const yy = y + ph * ph * fall;
        const grow = clamp(ph * 4, 0, 1);
        return (
          <g key={i} opacity={1 - ph * 0.6}>
            <ellipse cx={c.x} cy={yy} rx={5 * grow} ry={8 * grow} fill={color} opacity={0.85} />
            <circle cx={c.x - 1.5} cy={yy - 2} r={1.6 * grow} fill="#fff" opacity={0.9} />
          </g>
        );
      })}
    </g>
  );
};

/** Anelli d'acqua che si allargano (impatto sull'acqua o goccia nel vassoio). */
export const Ripples: React.FC<{x: number; y: number; t: number; at: number; n?: number; s?: number; color?: string}> = ({x, y, t, at, n = 3, s = 1, color = '#e6f6ff'}) => (
  <g>
    {Array.from({length: n}, (_, i) => {
      const p = clamp((t - at - i * 0.16) / 0.9, 0, 1);
      if (p <= 0 || p >= 1) return null;
      return <ellipse key={i} cx={x} cy={y} rx={30 * s + p * 220 * s} ry={(30 * s + p * 220 * s) * 0.32} fill="none" stroke={color} strokeWidth={6 * (1 - p)} opacity={1 - p} />;
    })}
  </g>
);

/** Linee di velocità (punch dinamico) attorno a un centro. */
export const Zoomlines: React.FC<{x: number; y: number; t: number; at: number; d?: number; n?: number; r0?: number; color?: string}> = ({x, y, t, at, d = 0.35, n = 26, r0 = 320, color = '#fff'}) => {
  if (t < at || t > at + d) return null;
  const p = (t - at) / d;
  const r = rand(Math.floor(at * 100));
  return (
    <g opacity={1 - p}>
      {Array.from({length: n}, (_, i) => {
        const a = (i / n) * Math.PI * 2 + r() * 0.2;
        const a0 = r0 + p * 160 + r() * 60;
        const a1 = a0 + 260 + r() * 300;
        return <line key={i} x1={x + Math.cos(a) * a0} y1={y + Math.sin(a) * a0} x2={x + Math.cos(a) * a1} y2={y + Math.sin(a) * a1} stroke={color} strokeWidth={3 + r() * 5} strokeLinecap="round" />;
      })}
    </g>
  );
};
