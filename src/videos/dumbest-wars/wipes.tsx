import React from 'react';
import {Bicorne} from '../../lib/CastWW2';
import {OUT} from '../../lib/Character';
import {Emu} from '../../lib/Emu';
import {fbm} from '../../lib/fx';
import {clamp, mix, ramp, rand} from '../../lib/kit';
import {Rabbit} from '../../lib/Rabbit';

/* Le transizioni speciali del video lungo (1920×1080): sovrapposizioni disegnate che coprono il taglio.
 * q = avanzamento lineare 0..1 della transizione (il taglio vero è a 0,5). */

export const W = 1920;
export const H = 1080;
const svgStyle: React.CSSProperties = {position: 'absolute', inset: 0};

/* ---------------------------------------------------------------- VELA (Jenkins) */
/** Una vela gonfia dal vento attraversa lo schermo da destra a sinistra, con cuciture, ralinga e cime. */
export const SailWipe: React.FC<{q: number; t: number}> = ({q, t}) => {
  const x = mix(2300, -2500, ramp(q, 0, 1, 'power1.inOut'));
  const belly = 160 + Math.sin(t * 7) * 30;
  const path = `M ${x} -120 Q ${x + 1100 + belly} -60 ${x + 2200} -120 Q ${x + 2200 + belly} 540 ${x + 2240} 1200 Q ${x + 1100 + belly * 0.6} 1150 ${x - 40} 1200 Q ${x + belly * 1.6} 540 ${x} -120 Z`;
  return (
    <svg width={W} height={H} style={svgStyle}>
      <defs>
        <linearGradient id="sailG" x1="0" x2="1">
          <stop offset="0%" stopColor="#d8ccb0" />
          <stop offset="40%" stopColor="#f6efdc" />
          <stop offset="100%" stopColor="#cdbf9e" />
        </linearGradient>
      </defs>
      <path d={path} fill="url(#sailG)" stroke={OUT} strokeWidth={14} strokeLinejoin="round" />
      {Array.from({length: 9}, (_, i) => (
        <path key={i} d={`M ${x + 240 * (i + 0.5)} -100 Q ${x + 240 * (i + 0.5) + belly * 0.8} 540 ${x + 240 * (i + 0.5) + 10} 1180`} stroke="#bfae88" strokeWidth={5} fill="none" opacity={0.8} />
      ))}
      {[220, 520, 820].map((y) => <path key={y} d={`M ${x + belly * 0.4} ${y} Q ${x + 1100 + belly} ${y + 40} ${x + 2210 + belly * 0.3} ${y}`} stroke="#c9b892" strokeWidth={4} fill="none" opacity={0.7} />)}
      <path d={`M ${x - 200} -60 L ${x} -120 M ${x + 2240} 1200 L ${x + 2500} 1260`} stroke="#6a4a2a" strokeWidth={10} />
      {Array.from({length: 6}, (_, i) => <circle key={i} cx={x + 60 + i * 420} cy={-90} r={12} fill="#8a6a44" stroke={OUT} strokeWidth={4} />)}
    </svg>
  );
};

/* ---------------------------------------------------------------- ACQUA DEL SECCHIO (la secchia) */
/** Il secchio si rovescia in alto: l'acqua scende come una cascata (copre la scena vecchia), poi scivola giù e scopre la nuova. */
export const WaterWipe: React.FC<{q: number; t: number}> = ({q, t}) => {
  const fill = ramp(q, 0.05, 0.5, 'power2.in');
  const drain = ramp(q, 0.5, 0.95, 'power2.in');
  const top = q < 0.5 ? -60 : mix(-60, H + 200, drain);
  const bottom = q < 0.5 ? mix(-60, H + 120, fill) : H + 260;
  const pts = (y: number, ph: number) => Array.from({length: 25}, (_, i) => [i * 80, y + Math.sin(i * 0.9 + t * 14 + ph) * 26] as const);
  const topP = pts(top, 0);
  const botP = pts(bottom, 2);
  const body = `M ${topP.map(([x, y]) => `${x} ${y}`).join(' L ')} L ${[...botP].reverse().map(([x, y]) => `${x} ${y}`).join(' L ')} Z`;
  const line = (p: readonly (readonly [number, number])[]) => `M ${p.map(([x, y]) => `${x} ${y}`).join(' L ')}`;
  const tip = q < 0.25 ? ramp(q, 0, 0.18, 'back.out(2)') : 1 - ramp(q, 0.55, 0.75);
  return (
    <svg width={W} height={H} style={svgStyle}>
      <defs>
        <linearGradient id="waterG" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#7fc0d8" />
          <stop offset="100%" stopColor="#2f6f96" />
        </linearGradient>
      </defs>
      <path d={body} fill="url(#waterG)" opacity={0.96} />
      {q < 0.5 && <path d={line(botP)} stroke="#e6f6fb" strokeWidth={14} fill="none" opacity={0.9} />}
      {q > 0.5 && <path d={line(topP)} stroke="#e6f6fb" strokeWidth={14} fill="none" opacity={0.9} />}
      {Array.from({length: 40}, (_, i) => {
        const r = rand(i * 13 + 2);
        const y = ((r() * H * 1.4 + q * 2200) % (H * 1.4)) - 200;
        return <ellipse key={i} cx={r() * W} cy={y} rx={5 + r() * 6} ry={18 + r() * 20} fill="#e6f6fb" opacity={0.7 * Math.sin(Math.PI * q)} />;
      })}
      {/* il secchio di legno che si rovescia in alto al centro */}
      <g transform={`translate(960 ${mix(-260, 40, tip)}) rotate(${mix(0, 150, ramp(q, 0.02, 0.2))})`} opacity={tip}>
        <path d="M -110 -90 L 110 -90 L 86 90 L -86 90 Z" fill="#a8774a" stroke={OUT} strokeWidth={12} strokeLinejoin="round" />
        {[-60, 0, 60].map((x) => <path key={x} d={`M ${x} -90 L ${x * 0.8} 90`} stroke="#7a5432" strokeWidth={6} />)}
        <path d="M -112 -50 L 112 -50 M -98 40 L 98 40" stroke="#4a4448" strokeWidth={14} />
        <path d="M -110 -90 Q 0 -230 110 -90" fill="none" stroke="#4a4448" strokeWidth={10} />
      </g>
    </svg>
  );
};

/* ---------------------------------------------------------------- SARACINESCA (la secchia) */
/** La saracinesca di ferro della porta di Bologna cala (rimbalza), poi si rialza sulla scena nuova. */
export const GateWipe: React.FC<{q: number}> = ({q}) => {
  const down = ramp(q, 0, 0.42, 'bounce.out');
  const up = ramp(q, 0.58, 1, 'power2.in');
  const y = q < 0.5 ? mix(-H - 80, 0, down) : mix(0, -H - 140, up);
  return (
    <svg width={W} height={H} style={svgStyle}>
      <g transform={`translate(0 ${y})`}>
        {Array.from({length: 13}, (_, i) => (
          <g key={`v${i}`}>
            <rect x={40 + i * 150} y={-40} width={44} height={H + 40} fill="#4a4448" stroke={OUT} strokeWidth={8} />
            <path d={`M ${40 + i * 150} ${H} L ${62 + i * 150} ${H + 70} L ${84 + i * 150} ${H}`} fill="#4a4448" stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
            <path d={`M ${52 + i * 150} -30 L ${52 + i * 150} ${H - 10}`} stroke="#7a7478" strokeWidth={6} />
          </g>
        ))}
        {Array.from({length: 6}, (_, j) => (
          <g key={`h${j}`}>
            <rect x={0} y={60 + j * 175} width={W} height={36} fill="#3c373b" stroke={OUT} strokeWidth={8} />
            {Array.from({length: 13}, (_, i) => <circle key={i} cx={62 + i * 150} cy={78 + j * 175} r={10} fill="#6a6670" stroke={OUT} strokeWidth={3} />)}
          </g>
        ))}
      </g>
    </svg>
  );
};

/* ---------------------------------------------------------------- SIPARIO (l'opera, la teca dell'orecchio) */
export const CurtainWipe: React.FC<{q: number; t: number}> = ({q, t}) => {
  const close = ramp(q, 0, 0.48, 'power2.in');
  const open = ramp(q, 0.55, 1, 'power2.out');
  const k = q < 0.5 ? close : 1 - open;
  const half = (side: 1 | -1) => {
    const edge = side < 0 ? mix(-80, 990, k) : mix(W + 80, 930, k);
    const x0 = side < 0 ? -40 : W + 40;
    const folds = Array.from({length: 9}, (_, i) => mix(x0, edge, (i + 0.5) / 9));
    return (
      <g key={side}>
        <path d={`M ${x0} -20 L ${edge} -20 Q ${edge + side * -30} 540 ${edge + Math.sin(t * 3) * 10} ${H + 20} L ${x0} ${H + 20} Z`} fill="#8e1f1f" stroke={OUT} strokeWidth={10} />
        {folds.map((fx, i) => <path key={i} d={`M ${fx} -20 Q ${fx + 18} 540 ${fx + Math.sin(t * 2 + i) * 8} ${H + 20}`} stroke={i % 2 ? '#6e1414' : '#b33a32'} strokeWidth={22} fill="none" opacity={0.75} />)}
      </g>
    );
  };
  return (
    <svg width={W} height={H} style={svgStyle}>
      {half(-1)}
      {half(1)}
      <path d={`M -20 -20 L ${W + 20} -20 L ${W + 20} 120 Q ${W * 0.75} 170 960 130 Q ${W * 0.25} 170 -20 120 Z`} fill="#a62a26" stroke={OUT} strokeWidth={10} />
      <path d={`M -20 100 Q ${W * 0.25} 150 960 112 Q ${W * 0.75} 150 ${W + 20} 100`} stroke="#e2b84a" strokeWidth={14} fill="none" />
    </svg>
  );
};

/* ---------------------------------------------------------------- OROLOGIO (Zanzibar) */
/** Spicchio che si apre in senso orario dietro la lancetta (centro dello schermo): la scena nuova compare dove passa. */
export const clockClip = (q: number) => {
  const a = ramp(q, 0, 1, 'power1.inOut') * Math.PI * 2;
  const R = 1400;
  const pts = [`960px 540px`, `960px ${540 - R}px`];
  const steps = Math.max(1, Math.ceil(a / 0.2));
  for (let i = 1; i <= steps; i++) {
    const b = (a * i) / steps;
    pts.push(`${960 + Math.sin(b) * R}px ${540 - Math.cos(b) * R}px`);
  }
  return `polygon(${pts.join(', ')})`;
};
export const ClockHand: React.FC<{q: number}> = ({q}) => {
  const a = ramp(q, 0, 1, 'power1.inOut') * 360;
  const o = Math.sin(Math.PI * clamp(q)) * 1;
  return (
    <svg width={W} height={H} style={svgStyle} opacity={o}>
      <g transform={`translate(960 540) rotate(${a})`}>
        <path d="M -16 60 L -10 -1200 L 10 -1200 L 16 60 Z" fill="#1c1a1e" stroke="#e2b84a" strokeWidth={4} />
      </g>
      <circle cx={960} cy={540} r={34} fill="#e2b84a" stroke={OUT} strokeWidth={8} />
    </svg>
  );
};

/* ---------------------------------------------------------------- FUMO (Zanzibar) */
export const SmokeWipe: React.FC<{q: number; t: number}> = ({q, t}) => (
  <svg width={W} height={H} style={svgStyle}>
    {Array.from({length: 34}, (_, i) => {
      const r = rand(i * 19 + 7);
      const lag = r() * 0.3;
      const u = clamp((q - lag) / 0.7);
      const cx = r() * W + Math.sin(t * 2 + i) * 40;
      const cy = H + 200 - u * (H + 500) * (0.5 + r() * 0.6);
      const rad = (220 + r() * 260) * (0.4 + Math.sin(Math.PI * u) * 0.9);
      const g = 0.62 + r() * 0.25;
      return <circle key={i} cx={cx} cy={cy} r={rad} fill={`rgb(${Math.round(200 * g)},${Math.round(196 * g)},${Math.round(188 * g)})`} opacity={Math.sin(Math.PI * u) * 0.97} />;
    })}
  </svg>
);

/* ---------------------------------------------------------------- ONDA (navi) */
export const WaveWipe: React.FC<{q: number}> = ({q}) => {
  const up = q < 0.5 ? ramp(q, 0, 0.5, 'power2.in') : 1 - ramp(q, 0.5, 1, 'power2.out');
  const y = H - up * (H + 220);
  const crest = (x: number, ph: number) => y + Math.sin(x / 150 + q * 12 + ph) * 42;
  const d = (ph: number, dy: number) => `M 0 ${crest(0, ph) + dy} ${Array.from({length: 21}, (_, i) => `L ${i * 96} ${crest(i * 96, ph) + dy}`).join(' ')} L ${W} ${H + 400} L 0 ${H + 400} Z`;
  return (
    <svg width={W} height={H} style={svgStyle}>
      <path d={d(1.3, -40)} fill="#3f7fa0" />
      <path d={d(0, 0)} fill="#1d4a6a" />
      <path d={`M 0 ${crest(0, 0)} ${Array.from({length: 21}, (_, i) => `L ${i * 96} ${crest(i * 96, 0)}`).join(' ')}`} fill="none" stroke="#dff0f4" strokeWidth={18} opacity={0.85} />
    </svg>
  );
};

/* ---------------------------------------------------------------- STACCIONATA (il maiale) */
export const FenceWipe: React.FC<{q: number}> = ({q}) => {
  const close = ramp(q, 0, 0.46, 'back.out(1.4)');
  const open = ramp(q, 0.56, 1, 'power2.in');
  const k = q < 0.5 ? close : 1 - open;
  const plank = (x: number, i: number) => (
    <g key={i}>
      <path d={`M ${x} 40 L ${x + 60} 0 L ${x + 120} 40 L ${x + 120} ${H + 20} L ${x} ${H + 20} Z`} fill={i % 3 ? '#b88654' : '#a8774a'} stroke={OUT} strokeWidth={9} strokeLinejoin="round" />
      <path d={`M ${x + 30} 80 Q ${x + 40} 540 ${x + 28} ${H}`} stroke="#8a5e36" strokeWidth={5} fill="none" opacity={0.7} />
      {[260, 800].map((y) => <circle key={y} cx={x + 60} cy={y} r={7} fill="#4a4448" />)}
    </g>
  );
  return (
    <svg width={W} height={H} style={svgStyle}>
      <g transform={`translate(${mix(-1000, 0, k)} 0)`}>
        {Array.from({length: 8}, (_, i) => plank(i * 124 - 30, i))}
        <rect x={-40} y={230} width={1010} height={60} fill="#8f6640" stroke={OUT} strokeWidth={9} />
        <rect x={-40} y={770} width={1010} height={60} fill="#8f6640" stroke={OUT} strokeWidth={9} />
      </g>
      <g transform={`translate(${mix(1000, 0, k)} 0)`}>
        {Array.from({length: 8}, (_, i) => plank(960 + i * 124 - 20, i + 8))}
        <rect x={950} y={230} width={1010} height={60} fill="#8f6640" stroke={OUT} strokeWidth={9} />
        <rect x={950} y={770} width={1010} height={60} fill="#8f6640" stroke={OUT} strokeWidth={9} />
      </g>
    </svg>
  );
};

/* ---------------------------------------------------------------- FANGO (il maiale) */
const splat = (cx: number, cy: number, r: number, seed: number) => {
  let d = '';
  const n = 28;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const spike = i % 4 === 0 ? 1.35 + fbm(i, seed) * 0.4 : 1;
    const rr = r * (0.85 + fbm(i * 0.7, seed) * 0.3) * spike;
    d += `${i ? 'L' : 'M'} ${cx + Math.cos(a) * rr} ${cy + Math.sin(a) * rr} `;
  }
  return d + 'Z';
};
export const MudWipe: React.FC<{q: number}> = ({q}) => {
  const drip = ramp(q, 0.52, 1, 'power2.in');
  return (
    <svg width={W} height={H} style={svgStyle}>
      <g transform={`translate(0 ${drip * (H + 400)})`}>
        {Array.from({length: 16}, (_, i) => {
          const r = rand(i * 23 + 9);
          const at = (i / 16) * 0.42;
          const s = ramp(q, at, at + 0.08, 'back.out(2.5)');
          if (s <= 0) return null;
          const cx = r() * W;
          const cy = r() * H;
          const rad = (260 + r() * 260) * s;
          return (
            <g key={i}>
              <path d={splat(cx, cy, rad, i)} fill={i % 2 ? '#5a3c22' : '#6e4a2a'} />
              <path d={`M ${cx - rad * 0.3} ${cy} q 10 ${rad * 0.9 + drip * 300} 0 ${rad * 1.2 + drip * 400}`} stroke="#5a3c22" strokeWidth={rad * 0.18} strokeLinecap="round" fill="none" />
              <ellipse cx={cx - rad * 0.25} cy={cy - rad * 0.3} rx={rad * 0.18} ry={rad * 0.1} fill="#8a6440" opacity={0.7} />
            </g>
          );
        })}
      </g>
    </svg>
  );
};

/* ---------------------------------------------------------------- EMÙ / POLVERE / BINOCOLO (dall'Emu War, in 16:9) */
export const EmuWipe: React.FC<{q: number; t: number}> = ({q, t}) => {
  const x = mix(-1700, 3600, q);
  const r = rand(Math.floor(t * 30) * 7 + 1);
  return (
    <svg width={W} height={H} style={svgStyle}>
      <g transform={`translate(${x} 1900) scale(3.8)`} style={{filter: 'blur(3px)'}}>
        <Emu t={t} gait="run" phase={t * 3.2} expr="happy" shadow={false} seed={77} />
      </g>
      {Array.from({length: 14}, (_, i) => {
        const u = q - i * 0.035;
        if (u < 0 || u > 1) return null;
        const fx = mix(-1700, 3600, u) - 800 - i * 30;
        const fy = 120 + ((i * 263) % 860) + Math.sin(t * 9 + i) * 40;
        return <path key={i} d={`M ${fx} ${fy} q 30 -20 60 0 q -30 14 -60 0 Z`} fill="#6c533e" stroke={OUT} strokeWidth={4} transform={`rotate(${i * 47 + t * 300} ${fx + 30} ${fy})`} opacity={0.9 * (0.6 + r() * 0.4)} />;
      })}
    </svg>
  );
};

export const DustWipe: React.FC<{q: number}> = ({q}) => (
  <svg width={W} height={H} style={svgStyle}>
    {Array.from({length: 30}, (_, i) => {
      const r = rand(i * 31 + 5);
      const lag = r() * 0.25;
      const u = clamp((q - lag) / 0.75);
      const cx = mix(-800, W + 900, u) + r() * 300;
      const cy = 40 + r() * 1000;
      const rad = 240 + r() * 260;
      return <circle key={i} cx={cx} cy={cy} r={rad * (0.6 + Math.sin(Math.PI * u) * 0.6)} fill={i % 3 ? '#c98a5a' : '#b8703f'} opacity={Math.sin(Math.PI * u) * 0.95} />;
    })}
  </svg>
);

export const binoPath = (k: number) => {
  const r = 360 * k;
  const c = (cx: number) => `M ${cx - r} 540 a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0 Z`;
  return `${c(700)} ${c(1220)}`;
};

/* ---------------------------------------------------------------- BICORNO / GABBIA / TANA / INCHIOSTRO (da Napoleon, in 16:9) */
export const HatWipe: React.FC<{q: number; t: number}> = ({q, t}) => {
  const down = ramp(q, 0, 0.45, 'power3.in');
  const upk = ramp(q, 0.55, 1, 'power2.in');
  const y = q < 0.5 ? mix(-1300, 760, down) : mix(760, -2200, upk);
  const rot = q < 0.5 ? mix(-14, 0, down) : upk * 12;
  return (
    <svg width={W} height={H} style={svgStyle}>
      <rect width={W} height={H} fill="#0c0a0e" opacity={Math.sin(clamp(q) * Math.PI) > 0.92 ? 1 : 0} />
      <g transform={`translate(960 ${y}) rotate(${rot}) scale(5.2)`}>
        {q > 0.5 && (
          <g transform="translate(0 -70) scale(0.42)">
            <Rabbit t={t} view="front" expr="happy" fur="white" seed={7} shadow={false} earPerk={1} />
          </g>
        )}
        <g transform="translate(0 120)">
          <Bicorne />
        </g>
        <rect x={-300} y={-1600} width={600} height={1560} fill="#141318" />
      </g>
    </svg>
  );
};

export const CageDoor: React.FC = () => (
  <svg width={W} height={H}>
    <rect x={0} y={0} width={W} height={H} fill="none" stroke="#7d5432" strokeWidth={90} />
    <rect x={0} y={0} width={W} height={H} fill="none" stroke={OUT} strokeWidth={14} />
    {Array.from({length: 10}, (_, i) => (
      <g key={i}>
        <rect x={60 + i * 185} y={40} width={70} height={H - 80} fill="#c08c58" stroke={OUT} strokeWidth={10} />
        <path d={`M ${80 + i * 185} 60 L ${80 + i * 185} ${H - 60}`} stroke="#e0b07a" strokeWidth={8} opacity={0.6} />
      </g>
    ))}
    {[300, 700].map((y) => (
      <g key={y}>
        <rect x={20} y={y} width={W - 40} height={80} fill="#a8774a" stroke={OUT} strokeWidth={10} />
        {[100, 960, 1820].map((x) => <circle key={x} cx={x} cy={y + 40} r={12} fill="#4a4448" stroke={OUT} strokeWidth={4} />)}
      </g>
    ))}
    <rect x={890} y={470} width={140} height={90} rx={12} fill="#6a6670" stroke={OUT} strokeWidth={10} />
  </svg>
);

export const burrowPath = (r: number, cx: number, cy: number, seed: number) => {
  let d = '';
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const rr = r * (1 + fbm(i * 0.4, seed) * 0.12);
    d += `${i ? 'L' : 'M'} ${cx + Math.cos(a) * rr * 1.05} ${cy + Math.sin(a) * rr * 0.85} `;
  }
  return d + 'Z';
};

export const inkPath = (r: number, cx: number, cy: number, t: number) => {
  let d = '';
  for (let i = 0; i <= 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    const rr = r * (1 + fbm(i * 0.55 + t * 0.6, 11) * 0.28 + Math.sin(i * 2.7) * 0.05);
    d += `${i ? 'L' : 'M'} ${cx + Math.cos(a) * rr} ${cy + Math.sin(a) * rr} `;
  }
  return d + 'Z';
};
