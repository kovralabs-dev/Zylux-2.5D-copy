import React from 'react';
import {OUT} from './Character';
import {fbm} from './fx';
import {clamp, mix, rand, ramp} from './kit';
import {WavingFlag} from './setsSea';

/* =====================================================================
 * ISOLA DI SAN JUAN, 1859 (la guerra del maiale): monti innevati, colline di abeti, prato dorato,
 * la capanna di Cutlar con l'orto di patate, staccionate, il fortino americano, le tende, la mappa dello stretto.
 * ===================================================================== */

/** Monti lontani (Monte Baker innevato e la catena delle Olympic), velati dalla foschia. */
export const Mountains: React.FC<{x0: number; w: number; y: number; s?: number; haze?: number; seed?: number}> = ({x0, w, y, s = 1, haze = 0.35, seed = 2}) => {
  const r = rand(seed);
  const peaks = Array.from({length: Math.ceil(w / 420) + 1}, (_, i) => ({x: x0 + i * 420 + r() * 200, h: (180 + r() * 220) * s}));
  const bakerX = x0 + w * 0.68;
  return (
    <g>
      <path d={`M ${x0 - 200} ${y} ${peaks.map((p) => `L ${p.x - 160} ${y - p.h * 0.45} L ${p.x} ${y - p.h} L ${p.x + 180} ${y - p.h * 0.5}`).join(' ')} L ${x0 + w + 200} ${y} Z`} fill="#8aa0b4" />
      {peaks.map((p, i) => <path key={i} d={`M ${p.x - 60} ${y - p.h * 0.72} L ${p.x} ${y - p.h} L ${p.x + 66} ${y - p.h * 0.74} Q ${p.x} ${y - p.h * 0.68} ${p.x - 60} ${y - p.h * 0.72} Z`} fill="#f2f4f2" opacity={0.9} />)}
      {/* il vulcano innevato */}
      <path d={`M ${bakerX - 520 * s} ${y} L ${bakerX - 90 * s} ${y - 560 * s} Q ${bakerX} ${y - 600 * s} ${bakerX + 90 * s} ${y - 560 * s} L ${bakerX + 560 * s} ${y} Z`} fill="#9fb2c4" />
      <path d={`M ${bakerX - 200 * s} ${y - 340 * s} L ${bakerX - 90 * s} ${y - 560 * s} Q ${bakerX} ${y - 600 * s} ${bakerX + 90 * s} ${y - 560 * s} L ${bakerX + 230 * s} ${y - 320 * s} Q ${bakerX + 120 * s} ${y - 360 * s} ${bakerX + 40 * s} ${y - 300 * s} Q ${bakerX - 60 * s} ${y - 370 * s} ${bakerX - 200 * s} ${y - 340 * s} Z`} fill="#f6f7f4" />
      <rect x={x0 - 200} y={y - 700 * s} width={w + 400} height={700 * s} fill="#dfe7ea" opacity={haze} />
    </g>
  );
};

/** Abete (strati di aghi a triangolo, contorno spesso). */
export const Fir: React.FC<{x: number; y: number; h?: number; t?: number; c?: string; seed?: number}> = ({x, y, h = 420, t = 0, c = '#2f5a3e', seed = 1}) => {
  const sway = Math.sin(t * 1.2 + seed) * 2;
  const tiers = 5;
  return (
    <g transform={`translate(${x} ${y}) rotate(${sway})`}>
      <rect x={-14} y={-h * 0.18} width={28} height={h * 0.18} fill="#5a3a22" stroke={OUT} strokeWidth={6} />
      {Array.from({length: tiers}, (_, i) => {
        const k = i / tiers;
        const yy = -h * 0.12 - k * h * 0.78;
        const ww = h * 0.36 * (1 - k * 0.72);
        return (
          <path
            key={i}
            d={`M ${-ww} ${yy} Q ${-ww * 0.4} ${yy - h * 0.06} 0 ${yy - h * 0.26} Q ${ww * 0.4} ${yy - h * 0.06} ${ww} ${yy} Q 0 ${yy - h * 0.04} ${-ww} ${yy} Z`}
            fill={i % 2 ? c : '#3a6a48'}
            stroke={OUT}
            strokeWidth={7}
            strokeLinejoin="round"
          />
        );
      })}
    </g>
  );
};

/** Collina coperta di abeti (silhouette a strati, i più lontani più chiari). */
export const FirHills: React.FC<{x0: number; w: number; y: number; t?: number; tone?: number; seed?: number; s?: number}> = ({x0, w, y, t = 0, tone = 0, seed = 3, s = 1}) => {
  const r = rand(seed);
  const n = Math.ceil(w / (70 * s));
  const cols = ['#2f5a3e', '#4a7a58', '#6f9a7c'];
  const c = cols[Math.min(2, tone)];
  return (
    <g>
      <path d={`M ${x0} ${y + 40} Q ${x0 + w * 0.3} ${y - 60 * s} ${x0 + w * 0.6} ${y - 10} Q ${x0 + w * 0.85} ${y - 50 * s} ${x0 + w} ${y + 20} L ${x0 + w} ${y + 400} L ${x0} ${y + 400} Z`} fill={c} />
      {Array.from({length: n}, (_, i) => {
        const x = x0 + i * 70 * s + r() * 40;
        const h = (140 + r() * 140) * s;
        const yy = y + 30 - Math.sin((i / n) * Math.PI * 2 + seed) * 30 * s;
        return <path key={i} d={`M ${x - h * 0.22} ${yy} L ${x} ${yy - h} L ${x + h * 0.22} ${yy} Z`} fill={c} stroke={tone === 0 ? '#1f3a28' : 'none'} strokeWidth={3} />;
      })}
    </g>
  );
};

/** Prato dell'isola: erba dorata d'estate, ciuffi e fiori, da y0 in giù. */
export const IslandGround: React.FC<{x0: number; w: number; y0: number; y1?: number; t: number; seed?: number; tone?: 'summer' | 'green' | 'snow' | 'autumn'}> = ({x0, w, y0, y1 = 1600, t, seed = 5, tone = 'summer'}) => {
  const c: Record<string, [string, string, string]> = {
    summer: ['#c9b46a', '#a99a52', '#8a7e40'],
    green: ['#8fb25a', '#6f9a44', '#557a34'],
    snow: ['#f2f4f6', '#dfe4ea', '#c6ced8'],
    autumn: ['#c98a4a', '#a86e38', '#82542a'],
  };
  const [a, b, d] = c[tone];
  const r = rand(seed);
  return (
    <g>
      <path d={`M ${x0} ${y0} Q ${x0 + w * 0.25} ${y0 - 26} ${x0 + w * 0.5} ${y0} Q ${x0 + w * 0.75} ${y0 + 20} ${x0 + w} ${y0 - 6} L ${x0 + w} ${y1} L ${x0} ${y1} Z`} fill={a} />
      <path d={`M ${x0} ${y0 + 160} Q ${x0 + w * 0.4} ${y0 + 120} ${x0 + w} ${y0 + 180} L ${x0 + w} ${y1} L ${x0} ${y1} Z`} fill={b} opacity={0.6} />
      {Array.from({length: Math.round(w / 40)}, (_, i) => {
        const x = x0 + r() * w;
        const y = y0 + 20 + Math.pow(r(), 1.3) * (y1 - y0 - 40);
        const k = (y - y0) / (y1 - y0);
        const h = 14 + k * 40;
        const sw = Math.sin(t * 2 + x * 0.01) * 4 * k;
        return tone === 'snow' ? null : <path key={i} d={`M ${x - 8} ${y} q ${sw} ${-h} ${4 + sw} ${-h * 1.1} M ${x} ${y} q ${sw + 4} ${-h * 1.2} ${sw + 10} ${-h * 1.3} M ${x + 8} ${y} q ${sw + 2} ${-h * 0.9} ${sw + 14} ${-h}`} stroke={d} strokeWidth={2 + k * 4} fill="none" strokeLinecap="round" />;
      })}
    </g>
  );
};

/** Capanna di tronchi di Cutlar: porta che si apre (open 0..1), comignolo che fuma. */
export const Cabin: React.FC<{x: number; y: number; s?: number; t: number; open?: number; children?: React.ReactNode}> = ({x, y, s = 1, t, open = 0, children}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={180} y={-560} width={70} height={190} fill="#8a7a6a" stroke={OUT} strokeWidth={8} />
    {Array.from({length: 5}, (_, i) => {
      const ph = (t * 0.3 + i / 5) % 1;
      return <circle key={i} cx={215 + Math.sin(ph * 5 + i) * 20 + ph * 60} cy={-580 - ph * 260} r={18 + ph * 40} fill="#d9d4cc" opacity={0.6 * (1 - ph)} />;
    })}
    <path d="M -380 -330 L 0 -560 L 380 -330 Z" fill="#6a4a32" stroke={OUT} strokeWidth={10} strokeLinejoin="round" />
    {Array.from({length: 6}, (_, i) => <path key={i} d={`M ${-330 + i * 20} ${-350 - i * 30} L ${330 - i * 20} ${-350 - i * 30}`} stroke="#4e3624" strokeWidth={5} opacity={0.6} />)}
    <rect x={-340} y={-340} width={680} height={340} fill="#a8774a" stroke={OUT} strokeWidth={10} />
    {Array.from({length: 7}, (_, i) => (
      <g key={i}>
        <path d={`M -340 ${-40 - i * 46} L 340 ${-40 - i * 46}`} stroke="#7a5030" strokeWidth={8} />
        <circle cx={-340} cy={-20 - i * 46} r={20} fill="#c08c58" stroke={OUT} strokeWidth={6} />
        <circle cx={340} cy={-20 - i * 46} r={20} fill="#c08c58" stroke={OUT} strokeWidth={6} />
      </g>
    ))}
    {/* finestra */}
    <rect x={120} y={-250} width={140} height={110} fill="#f3d27a" stroke={OUT} strokeWidth={8} />
    <path d="M 190 -250 L 190 -140 M 120 -195 L 260 -195" stroke={OUT} strokeWidth={7} />
    {/* porta (si apre verso l'interno: si restringe) */}
    <rect x={-170} y={-260} width={170} height={260} fill="#2a1a10" stroke={OUT} strokeWidth={8} />
    {children}
    <g transform={`translate(-170 0) scale(${1 - open * 0.82} 1)`}>
      <rect x={0} y={-260} width={170} height={260} fill="#7a5030" stroke={OUT} strokeWidth={8} />
      {[40, 85, 130].map((xx) => <path key={xx} d={`M ${xx} -250 L ${xx} -10`} stroke="#5a3a22" strokeWidth={5} />)}
      <circle cx={140} cy={-130} r={9} fill="#d4b45a" stroke={OUT} strokeWidth={3} />
    </g>
  </g>
);

/** Orto di patate: file di cumuli con le piantine; dug = 0..1 file mangiate (buche e patate sparse). */
export const PotatoPatch: React.FC<{x: number; y: number; w: number; rows?: number; t: number; dug?: number; s?: number}> = ({x, y, w, rows = 4, t, dug = 0, s = 1}) => {
  const r = rand(17);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {Array.from({length: rows}, (_, j) => {
        const yy = j * 70;
        const n = Math.round(w / 110);
        return (
          <g key={j}>
            <path d={`M ${-w / 2} ${yy} Q 0 ${yy - 40} ${w / 2} ${yy} L ${w / 2} ${yy + 30} L ${-w / 2} ${yy + 30} Z`} fill="#7a5638" stroke={OUT} strokeWidth={6} />
            {Array.from({length: n}, (_, i) => {
              const px = -w / 2 + (i + 0.5) * (w / n);
              const eaten = (i + j * 3) / (n + rows * 3) < dug;
              const sw = Math.sin(t * 2 + i + j) * 3;
              if (eaten)
                return (
                  <g key={i}>
                    <ellipse cx={px} cy={yy - 10} rx={34} ry={12} fill="#4a321e" />
                    <ellipse cx={px + 30} cy={yy - 18} rx={16} ry={12} fill="#c9a46a" stroke={OUT} strokeWidth={4} />
                  </g>
                );
              return (
                <g key={i} transform={`translate(${px} ${yy - 18}) rotate(${sw})`}>
                  {[-30, 0, 30].map((a) => <path key={a} d={`M 0 0 Q ${a * 0.6} -40 ${a} -60`} stroke="#3f7a3a" strokeWidth={6} fill="none" strokeLinecap="round" />)}
                  {[-30, 0, 30].map((a) => <ellipse key={`l${a}`} cx={a} cy={-62} rx={16} ry={10} fill={r() > 0.5 ? '#5a9a4a' : '#4a8a3e'} stroke={OUT} strokeWidth={3} transform={`rotate(${a} ${a} -62)`} />)}
                </g>
              );
            })}
          </g>
        );
      })}
    </g>
  );
};

/** Staccionata di pali e traverse (split rail), con un tratto rotto se snap > 0. */
export const RailFence: React.FC<{x0: number; x1: number; y: number; s?: number; t?: number; tally?: number}> = ({x0, x1, y, s = 1, tally = 0}) => {
  const n = Math.max(2, Math.round((x1 - x0) / (220 * s)));
  return (
    <g>
      {Array.from({length: n + 1}, (_, i) => {
        const x = mix(x0, x1, i / n);
        return <rect key={i} x={x - 14 * s} y={y - 190 * s} width={28 * s} height={200 * s} fill="#8a6440" stroke={OUT} strokeWidth={6} />;
      })}
      {[0.35, 0.7].map((k) => <path key={k} d={`M ${x0} ${y - 190 * s * k - 10} L ${x1} ${y - 190 * s * k - 14}`} stroke={OUT} strokeWidth={30 * s} strokeLinecap="round" />)}
      {[0.35, 0.7].map((k) => <path key={`b${k}`} d={`M ${x0} ${y - 190 * s * k - 10} L ${x1} ${y - 190 * s * k - 14}`} stroke="#a87a4a" strokeWidth={20 * s} strokeLinecap="round" />)}
      {/* tacche di gesso: le visite del maiale */}
      {Array.from({length: Math.floor(tally)}, (_, i) => {
        const gx = x0 + (Math.floor(i / 5) * 100) * s; // gruppi da cinque (quattro tacche e la barra)
        return <path key={`t${i}`} d={i % 5 === 4 ? `M ${gx + 36 * s} ${y - 126 * s} L ${gx + (40 + 4 * 16) * s} ${y - 86 * s}` : `M ${gx + (44 + (i % 5) * 16) * s} ${y - 130 * s} L ${gx + (44 + (i % 5) * 16) * s} ${y - 84 * s}`} stroke="#fbf6ea" strokeWidth={6 * s} strokeLinecap="round" />;
      })}
    </g>
  );
};

/** Fortino in terra battuta con i cannoni che spuntano (il campo americano). */
export const Redoubt: React.FC<{x: number; y: number; w: number; s?: number; guns?: number; children?: React.ReactNode}> = ({x, y, w, s = 1, guns = 4, children}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {children}
    <path d={`M ${-w / 2 - 160} 60 Q ${-w / 2} -10 ${-w / 2 + 60} -150 Q 0 -190 ${w / 2 - 60} -150 Q ${w / 2} -10 ${w / 2 + 160} 60 Z`} fill="#8a7a48" stroke={OUT} strokeWidth={9} strokeLinejoin="round" />
    <path d={`M ${-w / 2 + 60} -150 Q 0 -190 ${w / 2 - 60} -150`} stroke="#7a9a4a" strokeWidth={26} fill="none" strokeLinecap="round" />
    <path d={`M ${-w / 2 - 100} 30 Q 0 -30 ${w / 2 + 100} 30`} stroke="#6f8a40" strokeWidth={10} fill="none" opacity={0.5} />
    {Array.from({length: 9}, (_, i) => <path key={`lg${i}`} d={`M ${-w / 2 + 40 + i * (w - 80) / 8} -112 l 0 70`} stroke="#5a4628" strokeWidth={8} opacity={0.5} />)}
    {Array.from({length: guns}, (_, i) => {
      const gx = mix(-w / 2 + 160, w / 2 - 160, guns === 1 ? 0.5 : i / (guns - 1));
      return (
        <g key={i}>
          <path d={`M ${gx - 50} -150 L ${gx - 40} -190 L ${gx + 40} -190 L ${gx + 50} -150 Z`} fill="#6a5838" stroke={OUT} strokeWidth={6} />
          <rect x={gx - 14} y={-232} width={28} height={70} rx={10} fill="#2a2a2e" stroke={OUT} strokeWidth={6} transform={`rotate(90 ${gx} -196)`} />
          <ellipse cx={gx + 36} cy={-196} rx={8} ry={14} fill="#0c0c0e" />
        </g>
      );
    })}
    {Array.from({length: Math.round(w / 60)}, (_, i) => <path key={`g${i}`} d={`M ${-w / 2 + 40 + i * 60} -10 q 6 -24 12 -30 m 4 30 q 4 -20 14 -26`} stroke="#6a5a34" strokeWidth={4} fill="none" />)}
  </g>
);

/** Tenda militare a capanna (bianca), con la falda d'ingresso. */
export const ATent: React.FC<{x: number; y: number; s?: number; t?: number; open?: number; c?: string}> = ({x, y, s = 1, t = 0, open = 0.3, c = '#ece6d6'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -200 0 L 0 -260 L 200 0 Z" fill={c} stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
    <path d={`M 0 -250 L ${-60 * open} 0 L ${60 * open} 0 Z`} fill="#3a2e24" />
    <path d={`M 0 -250 Q ${20 + Math.sin(t * 2) * 6} -120 ${60 * open + 40} 0`} stroke="#c9c1ae" strokeWidth={6} fill="none" />
    <path d="M 0 -260 L 0 -320" stroke="#6a4a2e" strokeWidth={8} />
    <path d="M -200 0 L -240 20 M 200 0 L 240 20" stroke="#6a4a2e" strokeWidth={4} />
  </g>
);

/** Banconota (dollari del 1859): verde, con il numero grande. */
export const Bill: React.FC<{x: number; y: number; amount: string; s?: number; rot?: number}> = ({x, y, amount, s = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-150} y={-70} width={300} height={140} rx={8} fill="#cfe0b0" stroke={OUT} strokeWidth={6} />
    <rect x={-136} y={-56} width={272} height={112} rx={6} fill="none" stroke="#5a8a4a" strokeWidth={4} />
    <ellipse cx={0} cy={0} rx={46} ry={40} fill="#e6efd2" stroke="#5a8a4a" strokeWidth={4} />
    <text x={0} y={16} textAnchor="middle" fontFamily="Oswald, sans-serif" fontWeight={700} fontSize={44} fill="#2f5a2a">{amount}</text>
    <text x={-110} y={-26} textAnchor="middle" fontFamily="Oswald, sans-serif" fontWeight={700} fontSize={26} fill="#2f5a2a">{amount}</text>
    <text x={110} y={46} textAnchor="middle" fontFamily="Oswald, sans-serif" fontWeight={700} fontSize={26} fill="#2f5a2a">{amount}</text>
  </g>
);

/** Tromba militare (per "the Americans call the army"). */
export const Bugle: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M 0 0 L 160 -10 Q 200 -40 160 -70 L 40 -70 Q 0 -70 10 -40" stroke="#d4a84a" strokeWidth={16} fill="none" strokeLinecap="round" />
    <path d="M 0 0 L 160 -10" stroke={OUT} strokeWidth={3} fill="none" />
    <path d="M 150 -14 L 230 -50 L 230 34 Z" fill="#e2b84a" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
    <path d="M 120 -30 Q 70 0 30 -40" stroke="#c0392b" strokeWidth={8} fill="none" />
    <circle cx={0} cy={0} r={10} fill="#d4a84a" stroke={OUT} strokeWidth={4} />
  </g>
);

/** Cartello di legno con scritta (es. "HUDSON'S BAY COMPANY"). */
export const PlankSign: React.FC<{x: number; y: number; text: string; sub?: string; w?: number; s?: number; rot?: number; post?: boolean}> = ({x, y, text, sub, w = 520, s = 1, rot = 0, post = true}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {post && <rect x={-16} y={0} width={32} height={260} fill="#7a5030" stroke={OUT} strokeWidth={7} />}
    <rect x={-w / 2} y={-130} width={w} height={sub ? 150 : 120} rx={10} fill="#c8965e" stroke={OUT} strokeWidth={8} />
    <path d={`M ${-w / 2 + 20} -100 L ${w / 2 - 20} -96`} stroke="#a8784a" strokeWidth={4} opacity={0.6} />
    <text x={0} y={sub ? -62 : -52} textAnchor="middle" fontFamily="Oswald, sans-serif" fontWeight={700} fontSize={Math.min(56, (w * 0.9) / (text.length * 0.55))} fill="#3a2416" letterSpacing={2}>{text}</text>
    {sub && <text x={0} y={-12} textAnchor="middle" fontFamily="Oswald, sans-serif" fontWeight={700} fontSize={30} fill="#5a3a22">{sub}</text>}
  </g>
);

/** Tavolata delle feste (soldati americani e inglesi insieme): tovaglia, boccali, torte, festoni con le due bandiere. */
export const FeastTable: React.FC<{x: number; y: number; w: number; t: number; s?: number}> = ({x, y, w, t, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-w / 2} y={-150} width={w} height={40} fill="#f4efe2" stroke={OUT} strokeWidth={7} />
    <path d={`M ${-w / 2} -110 ${Array.from({length: 12}, (_, i) => `Q ${-w / 2 + (i + 0.5) * (w / 12)} -70 ${-w / 2 + (i + 1) * (w / 12)} -110`).join(' ')}`} fill="#f4efe2" stroke={OUT} strokeWidth={6} />
    {[-w / 2 + 60, w / 2 - 60].map((lx) => <rect key={lx} x={lx - 14} y={-110} width={28} height={110} fill="#7a5030" stroke={OUT} strokeWidth={6} />)}
    {Array.from({length: 6}, (_, i) => {
      const px = -w / 2 + (i + 0.5) * (w / 6);
      return i % 2 ? (
        <g key={i} transform={`translate(${px} -150)`}>
          <path d="M -50 0 Q -50 -50 0 -54 Q 50 -50 50 0 Z" fill="#c9884a" stroke={OUT} strokeWidth={6} />
          <path d="M -40 -26 L 40 -26" stroke="#a8683a" strokeWidth={5} />
        </g>
      ) : (
        <g key={i} transform={`translate(${px} -150)`}>
          <rect x={-22} y={-60} width={44} height={60} rx={6} fill="#d9c79c" stroke={OUT} strokeWidth={5} />
          <path d="M 22 -46 q 22 0 22 18 q 0 16 -22 16" stroke={OUT} strokeWidth={6} fill="none" />
          <ellipse cx={0} cy={-60} rx={22} ry={8} fill="#fbf6ea" />
        </g>
      );
    })}
  </g>
);

/** Festone di bandierine alternate (inglesi e americane). */
export const BuntingLine: React.FC<{x0: number; x1: number; y: number; t: number; sag?: number}> = ({x0, x1, y, t, sag = 80}) => {
  const n = Math.round((x1 - x0) / 70);
  const at = (k: number) => ({x: mix(x0, x1, k), y: y + Math.sin(Math.PI * k) * sag});
  return (
    <g>
      <path d={`M ${x0} ${y} Q ${(x0 + x1) / 2} ${y + sag * 2} ${x1} ${y}`} stroke="#5a3a22" strokeWidth={4} fill="none" />
      {Array.from({length: n}, (_, i) => {
        const p = at((i + 0.5) / n);
        const sw = Math.sin(t * 3 + i) * 6;
        const c = ['#c8202f', '#f6f3ea', '#22357a'][i % 3];
        return <path key={i} d={`M ${p.x - 24} ${p.y} L ${p.x + 24} ${p.y} L ${p.x + sw} ${p.y + 50} Z`} fill={c} stroke={OUT} strokeWidth={4} strokeLinejoin="round" />;
      })}
    </g>
  );
};

/* ---------------------------------------------------------------- MAPPA DELLO STRETTO (Isola di Vancouver, San Juan, terraferma) */
/** Mappa d'epoca su pergamena: coordinate interne 1000×700. hl = 0..1 isola di San Juan evidenziata; lines = 0..1 i due confini contesi. */
export const StraitMap: React.FC<{w: number; h: number; t: number; hl?: number; lines?: number; flags?: number; usWin?: number}> = ({w, h, t, hl = 0, lines = 0, flags = 0, usWin = 0}) => {
  const sx = w / 1000;
  const sy = h / 700;
  const blob = (cx: number, cy: number, rx: number, ry: number, seed: number) => {
    let d = '';
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      const rr = 1 + fbm(i * 0.5, seed) * 0.3;
      d += `${i ? 'L' : 'M'} ${cx + Math.cos(a) * rx * rr} ${cy + Math.sin(a) * ry * rr} `;
    }
    return d + 'Z';
  };
  return (
    <g transform={`scale(${sx} ${sy})`}>
      <rect x={0} y={0} width={1000} height={700} rx={10} fill="#ecdcb4" stroke={OUT} strokeWidth={8} />
      <rect x={20} y={20} width={960} height={660} fill="#9cc0c8" opacity={0.55} />
      {/* isola di Vancouver (britannica) a sinistra, terraferma a destra e in basso (USA e Canada britannico) */}
      <path d="M 20 60 L 260 80 Q 340 200 360 330 Q 380 450 300 560 L 20 640 Z" fill="#cdb27a" stroke={OUT} strokeWidth={6} />
      <path d="M 980 20 L 640 20 Q 600 120 680 220 Q 720 300 700 400 Q 690 520 760 680 L 980 680 Z" fill="#cdb27a" stroke={OUT} strokeWidth={6} />
      <path d="M 300 680 Q 420 600 560 640 Q 640 660 700 680 Z" fill="#cdb27a" stroke={OUT} strokeWidth={6} />
      {/* confine sul 49° parallelo */}
      <path d="M 640 150 L 980 150" stroke="#8a2a24" strokeWidth={5} strokeDasharray="14 10" />
      <text x={820} y={120} textAnchor="middle" fontFamily="Caveat, cursive" fontWeight={700} fontSize={40} fill="#5a3a22">British Canada</text>
      <text x={850} y={330} textAnchor="middle" fontFamily="Caveat, cursive" fontWeight={700} fontSize={44} fill="#5a3a22">United States</text>
      <text x={150} y={360} textAnchor="middle" fontFamily="Caveat, cursive" fontWeight={700} fontSize={38} fill="#5a3a22" transform="rotate(-70 150 360)">Vancouver Island</text>
      {/* l'arcipelago di San Juan in mezzo */}
      <path d={blob(520, 380, 70, 54, 3)} fill={hl > 0 ? `rgb(${Math.round(mix(205, 236, hl))},${Math.round(mix(178, 200, hl))},${Math.round(mix(122, 90, hl))})` : '#cdb27a'} stroke={OUT} strokeWidth={6} />
      {[[450, 300, 30, 22, 5], [600, 290, 36, 26, 7], [470, 470, 28, 20, 9], [610, 470, 30, 22, 11]].map(([cx, cy, rx, ry, sd], i) => <path key={i} d={blob(cx, cy, rx, ry, sd)} fill="#cdb27a" stroke={OUT} strokeWidth={5} />)}
      {hl > 0 && <path d={blob(520, 380, 70 + 30 * hl, 54 + 24 * hl, 3)} fill="none" stroke="#c0303a" strokeWidth={6} opacity={hl} strokeDasharray={`${hl * 900} 900`} />}
      <text x={520} y={392} textAnchor="middle" fontFamily="Oswald, sans-serif" fontWeight={700} fontSize={24} fill="#3a2416">SAN JUAN</text>
      {/* i due confini: Haro (lo vogliono gli americani) e Rosario (lo vogliono gli inglesi) */}
      {lines > 0 && (
        <g>
          <path d="M 400 160 Q 420 300 400 420 Q 380 520 430 640" stroke="#22357a" strokeWidth={8} fill="none" strokeDasharray={`${lines * 700} 700`} />
          <path d="M 640 160 Q 650 300 640 420 Q 630 520 660 640" stroke="#c8202f" strokeWidth={8} fill="none" strokeDasharray={`${lines * 700} 700`} />
          <text x={380} y={150} textAnchor="middle" fontFamily="Caveat, cursive" fontWeight={700} fontSize={34} fill="#22357a" opacity={lines}>U.S. line</text>
          <text x={680} y={150} textAnchor="middle" fontFamily="Caveat, cursive" fontWeight={700} fontSize={34} fill="#c8202f" opacity={lines}>British line</text>
        </g>
      )}
      {/* le due bandierine piantate sull'isola */}
      {flags > 0 && (
        <g>
          <g transform={`translate(490 ${380 - 6 * Math.sin(t * 6)})`}>
            <WavingFlag kind="us1859" t={t} w={70 * clamp(flags * 2)} h={44} pole={90} seed={1} />
          </g>
          <g transform="translate(555 380)">
            <WavingFlag kind="union" t={t} w={70 * clamp(flags * 2 - 0.4)} h={44} pole={90} seed={4} />
          </g>
        </g>
      )}
      {usWin > 0 && <path d={blob(520, 380, 74, 58, 3)} fill="#22357a" opacity={usWin * 0.45} />}
      <g transform="translate(900 600)">
        <circle r={50} fill="none" stroke="#5a3a22" strokeWidth={4} />
        <path d="M 0 -60 L 12 0 L 0 60 L -12 0 Z" fill="#5a3a22" />
        <text y={-70} textAnchor="middle" fontFamily="Oswald, sans-serif" fontWeight={700} fontSize={24} fill="#5a3a22">N</text>
      </g>
      <rect x={0} y={0} width={1000} height={700} rx={10} fill="none" stroke={OUT} strokeWidth={8} />
      {/* bruciature agli angoli */}
      <rect x={0} y={0} width={1000} height={700} rx={10} fill="none" stroke="#a8844a" strokeWidth={30} opacity={0.35} />
      {ramp(t, 0, 1) >= 0 && null}
    </g>
  );
};
