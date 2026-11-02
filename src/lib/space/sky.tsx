import React from 'react';
import {OUT} from '../Character';
import {clamp, mix, rand} from '../kit';

/* =====================================================================
 * SPAZIO (Short "Space Helmet"): stelle, la Terra vista dall'orbita (bordo curvo, oceani, nuvole che scorrono,
 * atmosfera azzurra, lato notte con le luci delle città, alba/tramonto arancio sul bordo), il Sole con il bagliore.
 * Tutto a gradienti (niente filtri pesanti) per tenere veloce il render.
 * ===================================================================== */

export const Stars: React.FC<{seed?: number; n?: number; area?: [number, number, number, number]; t?: number; o?: number}> = ({seed = 1, n = 160, area = [-600, -1200, 2280, 3200], t = 0, o = 1}) => {
  const r = rand(seed);
  return (
    <g opacity={o}>
      {Array.from({length: n}, (_, i) => {
        const x = area[0] + r() * area[2];
        const y = area[1] + r() * area[3];
        const big = r();
        const tw = 0.65 + 0.35 * Math.sin(t * (1 + r() * 2) + i);
        const sz = big > 0.94 ? 4.5 : big > 0.75 ? 2.8 : 1.7;
        return (
          <g key={i} opacity={tw}>
            <circle cx={x} cy={y} r={sz} fill={big > 0.97 ? '#ffe7c2' : big > 0.9 ? '#cfe3ff' : '#ffffff'} />
            {big > 0.94 && <path d={`M ${x - 12} ${y} L ${x + 12} ${y} M ${x} ${y - 12} L ${x} ${y + 12}`} stroke="#ffffff" strokeWidth={1.4} opacity={0.6} />}
          </g>
        );
      })}
    </g>
  );
};

/** La Terra: cerchio enorme centrato in (cx, cy) di raggio r; si vede solo il bordo. drift = scorrimento delle nuvole,
 *  night 0..1 = lato notte (luci delle città), dusk 0..1 = fascia arancio sul bordo verso il Sole (sunX = dove). */
export const Earth: React.FC<{id: string; cx: number; cy: number; r: number; t: number; drift?: number; night?: number; dusk?: number; sunX?: number; seed?: number; spread?: number}> = ({
  id, cx, cy, r, t, drift = 0.6, night = 0, dusk = 0, sunX = 0, seed = 5, spread = 40,
}) => {
  const rr = rand(seed);
  const clouds = Array.from({length: 90}, () => {
    const a0 = (rr() * 2 - 1) * spread;
    const d = r * (0.62 + rr() * 0.375);
    return {a0, d, w: 70 + rr() * 220, h: 20 + rr() * 50, o: 0.5 + rr() * 0.45, sp: 0.6 + rr() * 0.8};
  });
  const lands = Array.from({length: 7}, () => ({a0: (rr() * 2 - 1) * spread, d: r * (0.7 + rr() * 0.25), w: 260 + rr() * 420, h: 80 + rr() * 140, seed: Math.floor(rr() * 100)}));
  const cities = Array.from({length: 120}, () => ({a0: (rr() * 2 - 1) * spread, d: r * (0.8 + rr() * 0.198), s: 1.5 + rr() * 3.5}));
  const pos = (a0: number, d: number, sp = 1) => {
    const a = (-90 + a0 + t * drift * sp * 0.4) * (Math.PI / 180);
    return {x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, rot: (a * 180) / Math.PI + 90, fore: Math.max(0.12, Math.sqrt(Math.max(0, 1 - Math.pow(d / r, 2))) * 1.9)};
  };
  return (
    <g>
      <defs>
        <radialGradient id={`${id}ocean`} cx={cx} cy={cy} r={r} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#1f6fc0" />
          <stop offset="0.85" stopColor="#2a86d6" />
          <stop offset="0.97" stopColor="#5fb3ee" />
          <stop offset="1" stopColor="#bfe6ff" />
        </radialGradient>
        <radialGradient id={`${id}atmo`} cx={cx} cy={cy} r={r * 1.035} gradientUnits="userSpaceOnUse">
          <stop offset={0.955} stopColor="#7cc4ff" stopOpacity={0} />
          <stop offset={0.968} stopColor="#9fd6ff" stopOpacity={0.9} />
          <stop offset={0.985} stopColor="#4a8ee0" stopOpacity={0.35} />
          <stop offset={1} stopColor="#1a3a80" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}dusk`} cx={sunX} cy={cy - r} r={900} gradientUnits="userSpaceOnUse">
          <stop offset={0} stopColor="#ffb347" stopOpacity={1} />
          <stop offset={0.35} stopColor="#ff6a3d" stopOpacity={0.7} />
          <stop offset={1} stopColor="#ff6a3d" stopOpacity={0} />
        </radialGradient>
        <clipPath id={`${id}clip`}>
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>
      </defs>
      <circle cx={cx} cy={cy} r={r * 1.035} fill={`url(#${id}atmo)`} />
      <circle cx={cx} cy={cy} r={r} fill={`url(#${id}ocean)`} />
      <g clipPath={`url(#${id}clip)`}>
        {lands.map((l, i) => {
          const p = pos(l.a0, l.d, 0.5);
          return <ellipse key={i} cx={p.x} cy={p.y} rx={l.w} ry={l.h * p.fore} transform={`rotate(${p.rot + (l.seed % 30) - 15} ${p.x} ${p.y})`} fill={i % 3 === 0 ? '#c9a46a' : '#5f8f4e'} opacity={0.75} />;
        })}
        {clouds.map((c, i) => {
          const p = pos(c.a0, c.d, c.sp);
          return <ellipse key={i} cx={p.x} cy={p.y} rx={c.w} ry={c.h * p.fore} transform={`rotate(${p.rot} ${p.x} ${p.y})`} fill="#ffffff" opacity={c.o} />;
        })}
        {night > 0.01 && (
          <g>
            <circle cx={cx} cy={cy} r={r} fill="#040814" opacity={night * 0.9} />
            {cities.map((c, i) => {
              const p = pos(c.a0, c.d, 0.5);
              return <circle key={i} cx={p.x} cy={p.y} r={c.s} fill="#ffd27a" opacity={night * 0.9} />;
            })}
          </g>
        )}
        {dusk > 0.01 && <circle cx={cx} cy={cy} r={r} fill={`url(#${id}dusk)`} opacity={dusk} />}
      </g>
      {dusk > 0.01 && <circle cx={cx} cy={cy} r={r * 1.01} fill="none" stroke="#ff9a4a" strokeWidth={r * 0.012} opacity={dusk * 0.8} />}
    </g>
  );
};

/** Il Sole: disco bianco, alone caldo e raggi del bagliore (o = intensità). */
export const Sun: React.FC<{id: string; x: number; y: number; r?: number; o?: number; t?: number; warm?: number}> = ({id, x, y, r = 70, o = 1, t = 0, warm = 0}) => (
  <g opacity={o}>
    <defs>
      <radialGradient id={`${id}sun`}>
        <stop offset={0} stopColor="#ffffff" stopOpacity={1} />
        <stop offset={0.12} stopColor={warm > 0.5 ? '#ffe1a0' : '#fff8e0'} stopOpacity={1} />
        <stop offset={0.3} stopColor={warm > 0.5 ? '#ffb05a' : '#ffe9a8'} stopOpacity={0.55} />
        <stop offset={1} stopColor="#ffd08a" stopOpacity={0} />
      </radialGradient>
    </defs>
    <circle cx={x} cy={y} r={r * 9} fill={`url(#${id}sun)`} />
    {Array.from({length: 6}, (_, i) => {
      const a = i * 30 + t * 4;
      const L = r * (i % 2 ? 5 : 8);
      return <line key={i} x1={x - Math.cos((a * Math.PI) / 180) * L} y1={y - Math.sin((a * Math.PI) / 180) * L} x2={x + Math.cos((a * Math.PI) / 180) * L} y2={y + Math.sin((a * Math.PI) / 180) * L} stroke="#fffbe8" strokeWidth={i % 2 ? 3 : 6} opacity={0.5} />;
    })}
    <circle cx={x} cy={y} r={r} fill="#ffffff" />
  </g>
);

/** Ombra del terminatore: il buio che spazza la scena (k 0 = giorno, 1 = notte) con un bordo arancio. */
export const Terminator: React.FC<{k: number; w?: number; h?: number; angle?: number}> = ({k, w = 1080, h = 1920, angle = 0}) => {
  const x = mix(w + 500, -700, clamp(k));
  return (
    <g transform={`rotate(${angle} ${w / 2} ${h / 2})`}>
      <defs>
        <linearGradient id="termG" gradientUnits="userSpaceOnUse" x1={x - 260} x2={x + 60} y1={0} y2={0}>
          <stop offset={0} stopColor="#020409" stopOpacity={0} />
          <stop offset={0.45} stopColor="#ff8a4a" stopOpacity={0.22} />
          <stop offset={1} stopColor="#020409" stopOpacity={0.94} />
        </linearGradient>
      </defs>
      <rect x={x - 260} y={-800} width={w + 2400} height={h + 1600} fill="url(#termG)" />
    </g>
  );
};

/** Fasci di luce delle lampade del casco nel buio (cono dal casco verso (tx, ty)). */
export const HelmetBeam: React.FC<{id: string; x: number; y: number; tx: number; ty: number; w?: number; o?: number}> = ({id, x, y, tx, ty, w = 240, o = 1}) => {
  const a = Math.atan2(ty - y, tx - x);
  const L = Math.hypot(tx - x, ty - y);
  return (
    <g opacity={o} transform={`translate(${x} ${y}) rotate(${(a * 180) / Math.PI})`}>
      <defs>
        <linearGradient id={`${id}beam`} x1="0" x2="1" y1="0" y2="0">
          <stop offset={0} stopColor="#fff6d8" stopOpacity={0.55} />
          <stop offset={1} stopColor="#fff6d8" stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={`M 0 -16 L ${L} ${-w / 2} L ${L} ${w / 2} L 0 16 Z`} fill={`url(#${id}beam)`} />
    </g>
  );
};

export {OUT};
