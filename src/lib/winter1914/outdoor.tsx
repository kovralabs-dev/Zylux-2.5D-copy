import React from 'react';
import {OUT} from '../Character';
import {FONT_PRINT, FONT_TITLE} from '../fonts';
import {rand} from '../kit';

/* =====================================================================
 * IDAHO, INVERNO 1914 – ESTERNI (Short "Mailed May", versione 3).
 * Palette: cielo del crepuscolo invernale (blu notte → lilla → pesca), neve bianco-azzurra con ombre lavanda,
 * pini verde-petrolio carichi di neve, legno colorato con le finestre calde: il contrasto caldo/freddo è il "look".
 * Tutto è deterministico (funzione di t e di un seed): fotogrammi riproducibili.
 * ===================================================================== */

export const WINTER = {
  skyTop: '#1d2552',
  skyMid: '#3f4486',
  skyLow: '#9a78ad',
  glow: '#f2a88c',
  horizon: '#ffd3a1',
  snow: '#eef2fb',
  snowSh: '#b8c2e4',
  snowDeep: '#8f9cc8',
  pine: '#24433f',
  pineMid: '#335a52',
  window: '#ffcf6e',
  windowHot: '#fff0b8',
};

/** Cielo d'inverno al crepuscolo con stelle e nuvole a strati illuminate dal basso. mood: dusk | night | day. */
export const WinterSky: React.FC<{t: number; x0?: number; w?: number; y0?: number; horizon: number; mood?: 'dusk' | 'night' | 'day'; id: string; stars?: boolean; moon?: [number, number, number]}> = ({
  t, x0 = -1500, w = 4200, y0 = -1600, horizon, mood = 'dusk', id, stars = true, moon,
}) => {
  const r = rand(41);
  const stops =
    mood === 'night'
      ? ['#0f1433', '#1d2552', '#34407a', '#5a5d97']
      : mood === 'day'
        ? ['#6f9fd6', '#9cc0e6', '#cfe0f1', '#f1f2ee']
        : [WINTER.skyTop, WINTER.skyMid, WINTER.skyLow, WINTER.glow];
  return (
    <g>
      <defs>
        <linearGradient id={`${id}sky`} x1="0" x2="0" y1={y0} y2={horizon} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={stops[0]} />
          <stop offset="0.45" stopColor={stops[1]} />
          <stop offset="0.78" stopColor={stops[2]} />
          <stop offset="1" stopColor={stops[3]} />
        </linearGradient>
        <radialGradient id={`${id}sun`} cx="0.5" cy="1" r="0.6">
          <stop offset="0" stopColor={WINTER.horizon} stopOpacity={mood === 'dusk' ? 0.9 : 0.2} />
          <stop offset="1" stopColor={WINTER.horizon} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={x0} y={y0} width={w} height={horizon - y0 + 600} fill={`url(#${id}sky)`} />
      <ellipse cx={x0 + w * 0.55} cy={horizon} rx={w * 0.45} ry={520} fill={`url(#${id}sun)`} />
      {stars &&
        Array.from({length: 90}, (_, i) => {
          const sx = x0 + r() * w;
          const sy = y0 + r() * (horizon - y0) * 0.55;
          const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.6 + r() * 1.4) + i));
          const big = r() < 0.12;
          return big ? (
            <path key={i} d={`M ${sx} ${sy - 9} L ${sx + 2.5} ${sy - 2.5} L ${sx + 9} ${sy} L ${sx + 2.5} ${sy + 2.5} L ${sx} ${sy + 9} L ${sx - 2.5} ${sy + 2.5} L ${sx - 9} ${sy} L ${sx - 2.5} ${sy - 2.5} Z`} fill="#fff7e2" opacity={tw * (mood === 'day' ? 0 : 0.9)} />
          ) : (
            <circle key={i} cx={sx} cy={sy} r={1.2 + r() * 2} fill="#fff7e2" opacity={tw * (mood === 'day' ? 0 : 0.7)} />
          );
        })}
      {moon && (
        <g>
          <circle cx={moon[0]} cy={moon[1]} r={moon[2] * 2.6} fill="#fff4d6" opacity={0.08} />
          <circle cx={moon[0]} cy={moon[1]} r={moon[2] * 1.6} fill="#fff4d6" opacity={0.12} />
          <circle cx={moon[0]} cy={moon[1]} r={moon[2]} fill="#fbf1d2" />
          <circle cx={moon[0] - moon[2] * 0.3} cy={moon[1] - moon[2] * 0.2} r={moon[2] * 0.22} fill="#e9dcb8" opacity={0.7} />
          <circle cx={moon[0] + moon[2] * 0.35} cy={moon[1] + moon[2] * 0.3} r={moon[2] * 0.14} fill="#e9dcb8" opacity={0.7} />
        </g>
      )}
      {/* nuvole a strati: lilla sopra, pesca sotto dove le illumina il sole basso */}
      {Array.from({length: 6}, (_, i) => {
        const cx = x0 + ((r() * w + t * (6 + i * 3)) % w);
        const cy = horizon - 380 - r() * 700;
        const sw = 380 + r() * 520;
        return (
          <g key={`c${i}`} opacity={mood === 'day' ? 0.9 : 0.75}>
            <path d={`M ${cx - sw / 2} ${cy} Q ${cx - sw / 4} ${cy - 46} ${cx} ${cy - 30} Q ${cx + sw / 4} ${cy - 60} ${cx + sw / 2} ${cy} Z`} fill={mood === 'day' ? '#ffffff' : '#6d5f9e'} />
            <path d={`M ${cx - sw / 2 + 30} ${cy} Q ${cx} ${cy + 12} ${cx + sw / 2 - 20} ${cy} L ${cx + sw / 2 - 60} ${cy - 10} Q ${cx} ${cy - 2} ${cx - sw / 2 + 60} ${cy - 10} Z`} fill={mood === 'day' ? '#e3ecf5' : '#f0a58e'} opacity={0.85} />
          </g>
        );
      })}
    </g>
  );
};

/** Neve che cade: fiocchi deterministici. area = [x, y, w, h] nel mondo; size grande + blur per il primo piano. */
export const Snowfall: React.FC<{t: number; area: [number, number, number, number]; n?: number; size?: number; speed?: number; wind?: number; seed?: number; opacity?: number; color?: string; blur?: number; id?: string}> = ({
  t, area, n = 80, size = 1, speed = 90, wind = 25, seed = 1, opacity = 0.9, color = '#ffffff', blur = 0, id,
}) => {
  const r = rand(seed * 131 + 7);
  const [ax, ay, aw, ah] = area;
  const flakes = Array.from({length: n}, (_, i) => {
    const x0 = r() * aw;
    const y0 = r() * ah;
    const s = (0.55 + r() * 0.9) * size;
    const sp = speed * (0.6 + r() * 0.8) * (0.6 + s * 0.4);
    const amp = 8 + r() * 26;
    const f = 0.6 + r() * 1.2;
    const ph = r() * 6.28;
    const y = ay + (((y0 + t * sp) % ah) + ah) % ah;
    const x = ax + (((x0 + wind * t + Math.sin(t * f + ph) * amp) % aw) + aw) % aw;
    return <circle key={i} cx={x} cy={y} r={3.2 * s} fill={color} opacity={opacity * (0.55 + 0.45 * Math.sin(ph + t))} />;
  });
  if (blur > 0 && id)
    return (
      <g>
        <defs>
          <filter id={id} x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation={blur} />
          </filter>
        </defs>
        <g filter={`url(#${id})`}>{flakes}</g>
      </g>
    );
  return <g>{flakes}</g>;
};

/** Catena di montagne innevate: creste con neve sulle cime e velo di foschia (prospettiva aerea). */
export const SnowRange: React.FC<{x0?: number; w?: number; y: number; h?: number; seed?: number; rock?: string; snow?: string; haze?: string; hazeO?: number; step?: number}> = ({
  x0 = -1500, w = 4200, y, h = 420, seed = 3, rock = '#5d628f', snow = '#e7e4f2', haze = '#9a78ad', hazeO = 0.35, step = 170,
}) => {
  const r = rand(seed * 17 + 1);
  const pts: [number, number][] = [[x0, y]];
  for (let x = x0; x <= x0 + w; x += step * (0.7 + r() * 0.6)) {
    pts.push([x + step * 0.5, y - h * (0.45 + r() * 0.55)]);
    pts.push([x + step, y - h * (0.15 + r() * 0.3)]);
  }
  pts.push([x0 + w, y]);
  const d = `M ${pts.map(([a, b]) => `${a.toFixed(0)} ${b.toFixed(0)}`).join(' L ')} L ${x0 + w} ${y + 600} L ${x0} ${y + 600} Z`;
  const peaks = pts.filter((_, i) => i % 2 === 1);
  return (
    <g>
      <path d={d} fill={rock} />
      {peaks.map(([px, py], i) => {
        const sw = 46 + r() * 50;
        const sh = 70 + r() * 90;
        return (
          <path
            key={i}
            d={`M ${px - sw} ${py + sh} Q ${px - sw * 0.5} ${py + sh * 0.35} ${px} ${py} Q ${px + sw * 0.55} ${py + sh * 0.4} ${px + sw * 1.1} ${py + sh} Q ${px + sw * 0.5} ${py + sh * 0.75} ${px + sw * 0.2} ${py + sh * 0.95} Q ${px - sw * 0.2} ${py + sh * 0.7} ${px - sw * 0.55} ${py + sh * 0.95} Z`}
            fill={snow}
          />
        );
      })}
      {/* luce del tramonto sui versanti a ovest */}
      {peaks.map(([px, py], i) => (
        <path key={`l${i}`} d={`M ${px} ${py} L ${px - 90} ${py + 220} L ${px - 30} ${py + 220} Z`} fill="#f6b8a0" opacity={0.25} />
      ))}
      <rect x={x0} y={y - h - 50} width={w} height={h + 700} fill={haze} opacity={hazeO} />
    </g>
  );
};

/** Colline di neve morbide con ombre lavanda. */
export const SnowHills: React.FC<{x0?: number; w?: number; y: number; seed?: number; color?: string; shade?: string; amp?: number; n?: number}> = ({
  x0 = -1500, w = 4200, y, seed = 4, color = WINTER.snow, shade = WINTER.snowSh, amp = 120, n = 6,
}) => {
  const r = rand(seed * 23 + 5);
  let d = `M ${x0} ${y + 800} L ${x0} ${y}`;
  const seg = w / n;
  for (let i = 0; i < n; i++) {
    const xa = x0 + i * seg;
    d += ` Q ${xa + seg * 0.5} ${y - amp * (0.4 + r() * 0.8)} ${xa + seg} ${y + (r() - 0.5) * amp * 0.3}`;
  }
  d += ` L ${x0 + w} ${y + 800} Z`;
  return (
    <g>
      <path d={d} fill={color} />
      <path d={d} fill={shade} opacity={0.35} transform={`translate(0 ${amp * 0.25})`} />
    </g>
  );
};

/** Pino carico di neve: piani dentellati verde-petrolio, cappe di neve su ogni piano, tronco. */
export const Pine: React.FC<{x: number; y: number; h?: number; seed?: number; tone?: number; snow?: number; outline?: boolean; sway?: number}> = ({
  x, y, h = 420, seed = 1, tone = 0, snow = 1, outline = true, sway = 0,
}) => {
  const r = rand(seed * 37 + 11);
  const tiers = 5;
  const w0 = h * 0.42;
  const c1 = tone > 0.5 ? '#3d5e64' : WINTER.pine;
  const c2 = tone > 0.5 ? '#4f747a' : WINTER.pineMid;
  return (
    <g transform={`rotate(${sway} ${x} ${y})`}>
      <rect x={x - h * 0.03} y={y - h * 0.16} width={h * 0.06} height={h * 0.16} fill="#4a3324" stroke={outline ? OUT : 'none'} strokeWidth={4} />
      {Array.from({length: tiers}, (_, i) => {
        const k = i / tiers;
        const ty = y - h * 0.12 - k * h * 0.78;
        const tw = w0 * (1 - k * 0.72) * (0.9 + r() * 0.2);
        const th = h * 0.3;
        const jag = 6;
        let d = `M ${x} ${ty - th}`;
        for (let j = 0; j <= jag; j++) {
          const u = j / jag;
          const px = x + tw * u;
          const py = ty - th + th * u + (j % 2 ? -th * 0.08 : 0);
          d += ` L ${px.toFixed(1)} ${py.toFixed(1)}`;
        }
        for (let j = jag; j >= 0; j--) {
          const u = j / jag;
          const px = x - tw * u;
          const py = ty - th + th * u + (j % 2 ? -th * 0.08 : 0);
          d += ` L ${px.toFixed(1)} ${py.toFixed(1)}`;
        }
        d += ' Z';
        return (
          <g key={i}>
            <path d={d} fill={i % 2 ? c2 : c1} stroke={outline ? OUT : 'none'} strokeWidth={outline ? 4 : 0} strokeLinejoin="round" />
            {snow > 0 && (
              <path
                d={`M ${x - tw * 0.82} ${ty - th * 0.16} Q ${x - tw * 0.4} ${ty - th * 0.52} ${x} ${ty - th * 0.95} Q ${x + tw * 0.4} ${ty - th * 0.5} ${x + tw * 0.85} ${ty - th * 0.14} Q ${x + tw * 0.4} ${ty - th * 0.3} ${x + tw * 0.15} ${ty - th * 0.26} Q ${x - tw * 0.3} ${ty - th * 0.36} ${x - tw * 0.82} ${ty - th * 0.16} Z`}
                fill={WINTER.snow}
                opacity={snow}
              />
            )}
          </g>
        );
      })}
    </g>
  );
};

/** Terreno innevato con cumuli, solchi delle slitte e scintille. */
export const SnowGround: React.FC<{x0?: number; w?: number; y: number; h?: number; seed?: number; tracks?: boolean; t?: number}> = ({x0 = -1500, w = 4200, y, h = 1600, seed = 5, tracks = false, t = 0}) => {
  const r = rand(seed * 19 + 3);
  return (
    <g>
      <defs>
        <linearGradient id={`sg${seed}`} x1="0" x2="0" y1={y} y2={y + h} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#d9e0f3" />
          <stop offset="0.25" stopColor={WINTER.snow} />
          <stop offset="1" stopColor="#dfe5f6" />
        </linearGradient>
      </defs>
      <rect x={x0} y={y} width={w} height={h} fill={`url(#sg${seed})`} />
      {Array.from({length: 18}, (_, i) => (
        <ellipse key={i} cx={x0 + r() * w} cy={y + 30 + r() * h * 0.6} rx={120 + r() * 260} ry={14 + r() * 26} fill={WINTER.snowSh} opacity={0.35} />
      ))}
      {tracks && (
        <g opacity={0.6}>
          {[0, 1].map((k) => (
            <path key={k} d={`M ${x0} ${y + 160 + k * 46} C ${x0 + w * 0.3} ${y + 120 + k * 46} ${x0 + w * 0.6} ${y + 210 + k * 40} ${x0 + w} ${y + 170 + k * 46}`} stroke={WINTER.snowDeep} strokeWidth={10} fill="none" opacity={0.55} />
          ))}
        </g>
      )}
      {Array.from({length: 40}, (_, i) => {
        const sx = x0 + r() * w;
        const sy = y + r() * h * 0.7;
        const tw = Math.max(0, Math.sin(t * 2 + i * 1.7)) ** 6;
        return <circle key={`s${i}`} cx={sx} cy={sy} r={2.5} fill="#ffffff" opacity={0.3 + tw * 0.7} />;
      })}
    </g>
  );
};

/** Fumo di un camino: sbuffi che salgono, si allargano e svaniscono (deriva con il vento). */
export const ChimneySmoke: React.FC<{x: number; y: number; t: number; s?: number; seed?: number; color?: string; wind?: number}> = ({x, y, t, s = 1, seed = 1, color = '#d8d6e6', wind = 30}) => (
  <g>
    {Array.from({length: 6}, (_, i) => {
      const u = ((t * 0.35 + i / 6 + seed * 0.13) % 1 + 1) % 1;
      const rr = (18 + u * 70) * s;
      return <circle key={i} cx={x + u * wind * 3 * s + Math.sin(u * 5 + i) * 10 * s} cy={y - u * 260 * s} r={rr} fill={color} opacity={0.55 * (1 - u) * Math.min(1, u * 6)} />;
    })}
  </g>
);

/** Edificio "false front" del West: facciata alta con insegna, vetrine calde, porticato, neve su cornici e tettoia. */
export const Storefront: React.FC<{
  x: number; y: number; w: number; h: number; body: string; trim?: string; sign: string; signBg?: string; signFg?: string; t?: number; lit?: number; door?: boolean; awning?: string; seed?: number; goods?: 'store' | 'post' | 'hotel' | 'bank';
}> = ({x, y, w, h, body, trim = '#efe6d0', sign, signBg = '#2b2b33', signFg = '#f2d27a', t = 0, lit = 1, door = true, awning = '#7a4a2e', seed = 1, goods = 'store'}) => {
  const r = rand(seed * 7 + 2);
  const flick = 0.9 + 0.1 * Math.sin(t * 7 + seed) * Math.sin(t * 3.1 + seed);
  const winW = (w - 120) / 2 - 20;
  const winH = h * 0.32;
  const wy = y - winH - 70;
  return (
    <g>
      {/* corpo con le assi orizzontali */}
      <rect x={x} y={y - h} width={w} height={h} fill={body} stroke={OUT} strokeWidth={7} />
      {Array.from({length: Math.floor(h / 26)}, (_, i) => (
        <line key={i} x1={x} x2={x + w} y1={y - h + 26 * (i + 1)} y2={y - h + 26 * (i + 1)} stroke="#000" strokeOpacity={0.12} strokeWidth={3} />
      ))}
      {/* cornicione con mensole e neve sopra */}
      <rect x={x - 14} y={y - h - 26} width={w + 28} height={30} fill={trim} stroke={OUT} strokeWidth={6} />
      {Array.from({length: Math.floor(w / 60)}, (_, i) => (
        <path key={i} d={`M ${x + 20 + i * 60} ${y - h + 4} l 10 0 l -4 22 l -2 0 Z`} fill={trim} stroke={OUT} strokeWidth={3} />
      ))}
      <path d={`M ${x - 22} ${y - h - 26} Q ${x + w * 0.25} ${y - h - 52} ${x + w * 0.5} ${y - h - 40} Q ${x + w * 0.75} ${y - h - 56} ${x + w + 22} ${y - h - 26} Z`} fill={WINTER.snow} stroke={OUT} strokeWidth={4} />
      {/* insegna */}
      <rect x={x + 30} y={y - h + 40} width={w - 60} height={h * 0.16} rx={6} fill={signBg} stroke={OUT} strokeWidth={6} />
      <text x={x + w / 2} y={y - h + 40 + h * 0.16 * 0.68} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={Math.min(h * 0.1, (w - 90) / (sign.length * 0.55))} fill={signFg} letterSpacing={3}>
        {sign}
      </text>
      {/* finestre del piano alto */}
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${x + w * (0.22 + i * 0.28)} ${y - h * 0.62})`}>
          <rect x={-30} y={-44} width={60} height={88} fill={lit > 0 && r() > 0.3 ? WINTER.window : '#3a4170'} stroke={OUT} strokeWidth={5} opacity={0.95} />
          <path d="M 0 -44 L 0 44 M -30 0 L 30 0" stroke={trim} strokeWidth={5} />
          <path d="M -36 -44 L 36 -44" stroke={WINTER.snow} strokeWidth={8} strokeLinecap="round" />
        </g>
      ))}
      {/* tettoia del porticato */}
      <path d={`M ${x - 20} ${y - h * 0.4} L ${x + w + 20} ${y - h * 0.4} L ${x + w + 40} ${y - h * 0.4 + 40} L ${x - 40} ${y - h * 0.4 + 40} Z`} fill={awning} stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M ${x - 30} ${y - h * 0.4 + 2} Q ${x + w * 0.5} ${y - h * 0.4 - 26} ${x + w + 30} ${y - h * 0.4 + 2} Z`} fill={WINTER.snow} stroke={OUT} strokeWidth={4} />
      {/* ghiaccioli */}
      {Array.from({length: Math.floor(w / 34)}, (_, i) => (
        <path key={i} d={`M ${x - 30 + i * 34 + 10} ${y - h * 0.4 + 40} l 6 ${18 + ((i * 7) % 5) * 6} l 6 ${-(18 + ((i * 7) % 5) * 6)} Z`} fill="#e8f2ff" stroke="#9fb3d8" strokeWidth={2} />
      ))}
      {/* vetrine calde con la merce in controluce */}
      {[0, 1].map((i) => {
        const vx = x + 40 + i * (winW + 40 + (door ? 60 : 0));
        return (
          <g key={i}>
            <rect x={vx} y={wy} width={winW} height={winH} fill={WINTER.window} opacity={0.35 + 0.65 * lit * flick} stroke={OUT} strokeWidth={6} />
            {goods === 'store' && [0, 1, 2].map((k) => <rect key={k} x={vx + 14 + k * (winW / 3)} y={wy + winH - 46 - (k % 2) * 20} width={winW / 3 - 22} height={46 + (k % 2) * 20} fill="#7a4a2e" opacity={0.6} />)}
            {goods === 'post' && <text x={vx + winW / 2} y={wy + winH / 2 + 10} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={30} fill="#7a3a1a" opacity={0.75}>U.S. MAIL</text>}
            {goods === 'hotel' && <circle cx={vx + winW / 2} cy={wy + winH * 0.4} r={18} fill="#fff6d0" opacity={0.9} />}
            <path d={`M ${vx} ${wy + winH * 0.5} L ${vx + winW} ${wy + winH * 0.5}`} stroke={trim} strokeWidth={4} opacity={0.6} />
            <rect x={vx - 6} y={wy + winH - 4} width={winW + 12} height={14} fill={trim} stroke={OUT} strokeWidth={4} />
            <path d={`M ${vx - 8} ${wy + winH + 2} Q ${vx + winW / 2} ${wy + winH - 12} ${vx + winW + 8} ${wy + winH + 2} Z`} fill={WINTER.snow} />
          </g>
        );
      })}
      {door && (
        <g>
          <rect x={x + w / 2 - 34} y={y - 210} width={68} height={170} fill="#5a3422" stroke={OUT} strokeWidth={6} />
          <rect x={x + w / 2 - 22} y={y - 196} width={44} height={70} fill={WINTER.window} opacity={0.4 + 0.6 * lit * flick} />
        </g>
      )}
      {/* pali del porticato e marciapiede di assi */}
      {[x - 20, x + w + 20].map((px, i) => <rect key={i} x={px - 8} y={y - h * 0.4 + 36} width={16} height={h * 0.4 - 36} fill={trim} stroke={OUT} strokeWidth={4} />)}
      <rect x={x - 40} y={y - 40} width={w + 80} height={40} fill="#6a4a30" stroke={OUT} strokeWidth={5} />
      <path d={`M ${x - 46} ${y - 40} Q ${x + w * 0.3} ${y - 58} ${x + w * 0.6} ${y - 44} Q ${x + w * 0.85} ${y - 56} ${x + w + 46} ${y - 40} Z`} fill={WINTER.snow} opacity={0.9} />
    </g>
  );
};

/** Lampione della strada (lanterna calda): il marchio della serie anche all'aperto. */
export const StreetLamp1914: React.FC<{x: number; y: number; h?: number; t: number; id: string; on?: number}> = ({x, y, h = 520, t, id, on = 1}) => {
  const fl = 0.9 + 0.1 * Math.sin(t * 9 + x) * Math.sin(t * 4.3);
  return (
    <g>
      <defs>
        <radialGradient id={`${id}g`}>
          <stop offset="0" stopColor="#ffe6a6" stopOpacity={0.85 * on * fl} />
          <stop offset="0.4" stopColor="#ffbf62" stopOpacity={0.3 * on * fl} />
          <stop offset="1" stopColor="#ffbf62" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}p`}>
          <stop offset="0" stopColor="#ffd894" stopOpacity={0.55 * on} />
          <stop offset="1" stopColor="#ffd894" stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={x} cy={y + 6} rx={200} ry={40} fill={`url(#${id}p)`} style={{mixBlendMode: 'screen'}} />
      <rect x={x - 9} y={y - h} width={18} height={h} fill="#2a2a33" stroke={OUT} strokeWidth={4} />
      <rect x={x - 22} y={y - 30} width={44} height={30} fill="#2a2a33" stroke={OUT} strokeWidth={4} />
      <path d={`M ${x - 30} ${y - h - 10} L ${x + 30} ${y - h - 10} L ${x + 22} ${y - h - 80} L ${x - 22} ${y - h - 80} Z`} fill="#ffe8a8" opacity={0.9 * on * fl} stroke={OUT} strokeWidth={5} />
      <path d={`M ${x - 40} ${y - h - 80} L ${x + 40} ${y - h - 80} L ${x} ${y - h - 112} Z`} fill="#2a2a33" stroke={OUT} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M ${x - 44} ${y - h - 82} Q ${x} ${y - h - 122} ${x + 44} ${y - h - 82} Z`} fill={WINTER.snow} />
      <circle cx={x} cy={y - h - 46} r={170} fill={`url(#${id}g)`} style={{mixBlendMode: 'screen'}} />
    </g>
  );
};

/** Slitta trainata da un cavallo, di profilo verso destra: zampe al trotto (diagonali), testa che annuisce, campanelli. */
export const Sleigh: React.FC<{x: number; y: number; s?: number; t: number; dir?: 1 | -1}> = ({x, y, s = 1, t, dir = 1}) => {
  const ph = t * Math.PI * 2 * 2.2;
  const leg = (bx: number, off: number, front: boolean) => {
    const a = Math.sin(ph + off);
    const lift = Math.max(0, -Math.cos(ph + off)) * 26;
    const kx = bx + a * 22;
    const fx = bx + a * 40;
    return (
      <path key={`${bx}${off}`} d={`M ${bx} -170 Q ${kx + (front ? 8 : -8)} ${-95 - lift * 0.6} ${fx} ${-10 - lift}`} stroke={OUT} strokeWidth={14} fill="none" strokeLinecap="round" />
    );
  };
  const nod = Math.sin(ph * 2) * 3;
  const bounce = Math.abs(Math.sin(ph)) * 6;
  return (
    <g transform={`translate(${x} ${y}) scale(${dir * s} ${s})`}>
      {/* slitta */}
      <g transform={`translate(-330 ${-bounce * 0.3})`}>
        <path d="M -120 -10 Q -150 -10 -160 -40 M -120 -10 L 150 -10 Q 190 -10 200 -60" stroke="#3a2a22" strokeWidth={10} fill="none" strokeLinecap="round" />
        <path d="M -110 -30 L -110 -150 Q -110 -190 -60 -190 L 40 -190 L 60 -110 L 140 -110 Q 170 -110 170 -60 L 170 -30 Z" fill="#b8352a" stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
        <path d="M -96 -60 L 150 -60" stroke="#e2b84a" strokeWidth={6} />
        <path d="M -120 -190 Q -60 -214 46 -194 L 40 -186 Q -60 -204 -112 -184 Z" fill={WINTER.snow} />
        {/* passeggero imbacuccato */}
        <circle cx={-40} cy={-240} r={46} fill="#f2d2b6" stroke={OUT} strokeWidth={6} />
        <path d="M -90 -250 Q -40 -320 10 -250 L 6 -236 Q -40 -270 -86 -236 Z" fill="#5a3a2a" stroke={OUT} strokeWidth={6} />
        <rect x={-86} y={-206} width={92} height={40} rx={12} fill="#2f4f7a" stroke={OUT} strokeWidth={6} />
        <path d="M -40 -200 L 30 -205 L 46 -170" stroke="#c0392b" strokeWidth={14} strokeLinecap="round" fill="none" />
        <circle cx={-26} cy={-244} r={4} fill={OUT} />
      </g>
      {/* stanghe */}
      <path d={`M -160 ${-110 - bounce * 0.3} L 40 ${-150 - bounce}`} stroke="#3a2a22" strokeWidth={8} />
      {/* cavallo */}
      <g transform={`translate(0 ${-bounce})`}>
        {leg(-60, Math.PI, false)}
        {leg(70, 0, true)}
        <path d="M -110 -230 Q -130 -150 -70 -150 L 90 -150 Q 140 -160 130 -230 Q 120 -270 40 -270 L -60 -270 Q -110 -270 -110 -230 Z" fill="#6b4630" stroke={OUT} strokeWidth={7} />
        <path d="M -112 -240 Q -150 -230 -150 -170" stroke="#3a2418" strokeWidth={16} fill="none" strokeLinecap="round" />
        <g transform={`rotate(${nod} 110 -250)`}>
          <path d="M 90 -250 Q 120 -330 160 -350 L 230 -310 Q 240 -290 220 -280 L 170 -290 Q 150 -230 130 -200 Z" fill="#6b4630" stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
          <path d="M 120 -320 Q 100 -280 96 -246" stroke="#3a2418" strokeWidth={14} fill="none" strokeLinecap="round" />
          <circle cx={190} cy={-318} r={6} fill={OUT} />
          <path d="M 156 -350 L 162 -380 L 176 -350" fill="#6b4630" stroke={OUT} strokeWidth={5} />
          <circle cx={230} cy={-300} r={4} fill="#1a1210" />
          {/* fiato nel freddo */}
          <circle cx={262 + ((t * 40) % 40)} cy={-292 - ((t * 20) % 20)} r={10 + ((t * 20) % 14)} fill="#ffffff" opacity={0.4 * (1 - ((t * 0.9) % 1))} />
        </g>
        {leg(-80, 0, false)}
        {leg(50, Math.PI, true)}
        {/* finimenti con i campanelli */}
        <path d="M -60 -240 L 120 -240" stroke="#2a1a14" strokeWidth={10} />
        {[-40, 0, 40, 80].map((cx) => <circle key={cx} cx={cx} cy={-226} r={8} fill="#e2b84a" stroke={OUT} strokeWidth={3} />)}
        <path d="M -60 -268 Q -20 -290 60 -276 L 70 -266 Q 0 -280 -60 -258 Z" fill={WINTER.snow} opacity={0.9} />
      </g>
    </g>
  );
};

/** Ford Model T parcheggiata con la neve sul tetto (di profilo). */
export const ModelT: React.FC<{x: number; y: number; s?: number; dir?: 1 | -1}> = ({x, y, s = 1, dir = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${dir * s} ${s})`}>
    {[-130, 140].map((wx) => (
      <g key={wx} transform={`translate(${wx} -62)`}>
        <circle r={62} fill="#1d1d22" stroke={OUT} strokeWidth={6} />
        <circle r={40} fill="none" stroke="#8a6a3a" strokeWidth={5} />
        {Array.from({length: 10}, (_, i) => <line key={i} x1={0} y1={0} x2={0} y2={-40} stroke="#8a6a3a" strokeWidth={3} transform={`rotate(${i * 36})`} />)}
        <circle r={9} fill="#c9a24a" />
      </g>
    ))}
    <path d="M -210 -90 L -190 -150 L 70 -150 L 120 -110 L 230 -110 L 240 -80 L -200 -80 Z" fill="#1f2229" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -180 -150 L -170 -290 L 70 -290 L 80 -150" fill="none" stroke="#1f2229" strokeWidth={10} />
    <path d="M -190 -290 L 90 -290 L 80 -270 L -180 -270 Z" fill="#1f2229" stroke={OUT} strokeWidth={5} />
    <path d="M -200 -292 Q -60 -330 96 -292 L 86 -282 Q -60 -310 -190 -282 Z" fill={WINTER.snow} />
    <path d="M -150 -260 L 50 -260 L 50 -160 L -150 -160 Z" fill="#9fb0d8" opacity={0.35} />
    <rect x={200} y={-150} width={40} height={40} rx={6} fill="#c9a24a" stroke={OUT} strokeWidth={4} />
    <path d="M 120 -112 Q 180 -130 228 -112" fill={WINTER.snow} opacity={0.9} />
  </g>
);

/** Striscione appeso attraverso la strada. */
export const StreetBanner: React.FC<{x1: number; x2: number; y: number; text: string; t?: number}> = ({x1, x2, y, text, t = 0}) => {
  const mid = (x1 + x2) / 2;
  const sw = Math.sin(t * 1.4) * 4;
  return (
    <g>
      <path d={`M ${x1} ${y - 40} Q ${mid} ${y + 30} ${x2} ${y - 40}`} stroke="#2a1d16" strokeWidth={4} fill="none" />
      <g transform={`translate(${mid} ${y}) rotate(${sw * 0.3})`}>
        <path d={`M -330 -40 L 330 -40 L 340 40 L -340 40 Z`} fill="#efe1bd" stroke={OUT} strokeWidth={6} />
        <path d={`M -330 -40 L 330 -40 L 332 -26 L -332 -26 Z`} fill="#c0392b" />
        <path d={`M -338 26 L 338 26 L 340 40 L -340 40 Z`} fill="#2f4f7a" />
        <text x={0} y={14} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={46} fill="#2a1d16" letterSpacing={4}>{text}</text>
        <path d="M -334 -42 Q 0 -60 334 -42 Z" fill={WINTER.snow} />
      </g>
    </g>
  );
};

/** Fiato che si condensa nel freddo davanti alla bocca di un personaggio. */
export const Breath: React.FC<{x: number; y: number; t: number; dir?: 1 | -1; every?: number; s?: number}> = ({x, y, t, dir = 1, every = 1.6, s = 1}) => {
  const u = (t % every) / every;
  if (u > 0.55) return null;
  const k = u / 0.55;
  return (
    <g opacity={0.55 * (1 - k)}>
      {[0, 1, 2].map((i) => <circle key={i} cx={x + dir * (20 + k * 70 + i * 16) * s} cy={y - k * 18 * s - i * 6} r={(12 + k * 26 - i * 3) * s} fill="#ffffff" />)}
    </g>
  );
};

/* ---------------------------------------------------------------- CANYON E PONTE */
/** Ponte a cavalletti di legno (trestle) che attraversa il canyon: impalcato su campate a traliccio. y = binario. */
export const Trestle: React.FC<{x0: number; x1: number; y: number; ground: (x: number) => number; bay?: number}> = ({x0, x1, y, ground, bay = 150}) => {
  const bents: number[] = [];
  for (let x = x0; x <= x1; x += bay) bents.push(x);
  return (
    <g>
      {bents.map((bx, i) => {
        const gy = ground(bx);
        const levels = Math.max(1, Math.floor((gy - y) / 130));
        return (
          <g key={i}>
            {/* gambe divaricate */}
            <path d={`M ${bx - 26} ${y + 20} L ${bx - 26 - (gy - y) * 0.12} ${gy} M ${bx + 26} ${y + 20} L ${bx + 26 + (gy - y) * 0.12} ${gy} M ${bx} ${y + 20} L ${bx} ${gy}`} stroke="#4a3426" strokeWidth={10} />
            {Array.from({length: levels}, (_, k) => {
              const ya = y + 20 + k * ((gy - y - 20) / levels);
              const yb = ya + (gy - y - 20) / levels;
              const spreadA = (ya - y) * 0.12 + 26;
              const spreadB = (yb - y) * 0.12 + 26;
              return (
                <g key={k}>
                  <path d={`M ${bx - spreadA} ${ya} L ${bx + spreadB} ${yb} M ${bx + spreadA} ${ya} L ${bx - spreadB} ${yb}`} stroke="#5a4030" strokeWidth={6} />
                  <path d={`M ${bx - spreadB - 6} ${yb} L ${bx + spreadB + 6} ${yb}`} stroke="#3a2a20" strokeWidth={7} />
                </g>
              );
            })}
            {i < bents.length - 1 && (
              <path d={`M ${bx} ${y + 40} L ${bx + bay} ${y + 40}`} stroke="#3a2a20" strokeWidth={8} />
            )}
          </g>
        );
      })}
      {/* impalcato, traversine, rotaie e neve */}
      <rect x={x0 - 40} y={y} width={x1 - x0 + 80} height={30} fill="#3a2a20" stroke={OUT} strokeWidth={5} />
      {Array.from({length: Math.floor((x1 - x0 + 80) / 34)}, (_, i) => <rect key={i} x={x0 - 40 + i * 34} y={y - 8} width={20} height={12} fill="#4a3426" />)}
      <rect x={x0 - 40} y={y - 14} width={x1 - x0 + 80} height={7} fill="#7a7c88" />
      <path d={`M ${x0 - 40} ${y + 2} Q ${(x0 + x1) / 2} ${y - 8} ${x1 + 40} ${y + 2}`} stroke={WINTER.snow} strokeWidth={8} fill="none" opacity={0.85} />
    </g>
  );
};

/** Fiume ghiacciato sul fondo del canyon: lastre bianche e un canale d'acqua scura che scorre. */
export const FrozenRiver: React.FC<{x0: number; w: number; y: number; t: number}> = ({x0, w, y, t}) => (
  <g>
    <path d={`M ${x0} ${y} Q ${x0 + w * 0.3} ${y - 30} ${x0 + w * 0.5} ${y} T ${x0 + w} ${y} L ${x0 + w} ${y + 120} L ${x0} ${y + 120} Z`} fill="#dfe6f6" />
    <path d={`M ${x0} ${y + 50} Q ${x0 + w * 0.25} ${y + 30} ${x0 + w * 0.5} ${y + 56} T ${x0 + w} ${y + 50} L ${x0 + w} ${y + 82} Q ${x0 + w * 0.5} ${y + 70} ${x0} ${y + 86} Z`} fill="#2c3c66" />
    {Array.from({length: 12}, (_, i) => {
      const u = ((i / 12 + t * 0.12) % 1);
      return <path key={i} d={`M ${x0 + u * w} ${y + 64} l 40 -2`} stroke="#9fb4e0" strokeWidth={4} opacity={0.6} />;
    })}
  </g>
);

/** Fiume/valle: parete del canyon a strati di roccia con la neve sulle cenge. side: -1 parete sinistra, 1 destra. */
export const CanyonWall: React.FC<{x: number; y: number; h: number; w: number; side: 1 | -1; seed?: number; tone?: string}> = ({x, y, h, w, side, seed = 2, tone = '#6a5a7a'}) => {
  const r = rand(seed * 29 + 1);
  let d = `M ${x} ${y - h}`;
  const n = 7;
  for (let i = 1; i <= n; i++) {
    const yy = y - h + (h * i) / n;
    const xx = x + side * (w * (i / n) + (r() - 0.5) * 60);
    d += ` L ${xx.toFixed(0)} ${yy.toFixed(0)}`;
  }
  d += ` L ${x + side * (w + 800)} ${y} L ${x + side * (w + 800)} ${y - h} Z`;
  return (
    <g>
      <path d={d} fill={tone} stroke={OUT} strokeWidth={5} strokeLinejoin="round" />
      {Array.from({length: 7}, (_, i) => {
        const yy = y - h + (h * (i + 0.5)) / 7;
        const xx = x + side * (w * ((i + 0.5) / 7));
        return <path key={i} d={`M ${xx} ${yy} l ${side * 200} 6 l ${side * -20} 18 Q ${xx + side * 80} ${yy + 22} ${xx} ${yy + 10} Z`} fill={WINTER.snow} opacity={0.92} />;
      })}
      {Array.from({length: 9}, (_, i) => (
        <path key={`s${i}`} d={`M ${x + side * (40 + r() * w)} ${y - h + r() * h} l ${side * (60 + r() * 120)} ${10 + r() * 20}`} stroke="#000" strokeOpacity={0.15} strokeWidth={5} />
      ))}
    </g>
  );
};

/* ---------------------------------------------------------------- TRENO */
/** Locomotiva a vapore di profilo (verso destra) con neve sul tetto, lanterna accesa, bielle che girano. y = rotaia. */
export const Loco: React.FC<{x: number; y: number; t: number; speed?: number; s?: number; lamp?: boolean}> = ({x, y, t, speed = 1, s = 1, lamp = true}) => {
  const ph = t * speed * Math.PI * 2 * 1.4;
  const wheel = (cx: number, rr: number, k: number) => (
    <g key={k} transform={`translate(${cx} ${-rr - 4})`}>
      <circle r={rr} fill="#1e1e24" stroke={OUT} strokeWidth={7} />
      <circle r={rr * 0.8} fill="none" stroke="#b33a2c" strokeWidth={6} />
      <g transform={`rotate(${(ph * 180) / Math.PI})`}>{Array.from({length: 8}, (_, i) => <line key={i} x1={0} y1={0} x2={0} y2={-rr * 0.8} stroke="#b33a2c" strokeWidth={5} transform={`rotate(${i * 45})`} />)}</g>
      <circle r={rr * 0.2} fill="#c9a24a" stroke={OUT} strokeWidth={4} />
    </g>
  );
  const rx = Math.cos(ph) * 34;
  const ry = Math.sin(ph) * 34;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* cabina con il finestrino caldo */}
      <rect x={-430} y={-470} width={210} height={300} fill="#2c2a30" stroke={OUT} strokeWidth={9} />
      <rect x={-450} y={-500} width={250} height={40} rx={8} fill="#1d1b20" stroke={OUT} strokeWidth={8} />
      <path d="M -456 -502 Q -330 -540 -196 -502 Z" fill={WINTER.snow} />
      <rect x={-396} y={-430} width={96} height={100} rx={8} fill={WINTER.window} stroke={OUT} strokeWidth={6} />
      {/* caldaia */}
      <rect x={-230} y={-400} width={490} height={190} rx={60} fill="#26262d" stroke={OUT} strokeWidth={9} />
      <rect x={-210} y={-392} width={450} height={26} rx={12} fill="#45454f" opacity={0.85} />
      <path d="M -220 -404 Q 20 -436 250 -404 L 246 -392 Q 20 -420 -216 -392 Z" fill={WINTER.snow} />
      {[-120, 0, 120].map((bx) => <rect key={bx} x={bx - 8} y={-404} width={16} height={196} fill="#c9a24a" stroke={OUT} strokeWidth={3} />)}
      <path d="M 40 -400 Q 40 -460 70 -460 Q 100 -460 100 -400 Z" fill="#c9a24a" stroke={OUT} strokeWidth={6} />
      {/* fumaiolo */}
      <path d="M 160 -400 L 148 -530 L 232 -530 L 220 -400 Z" fill="#1d1b20" stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
      <rect x={134} y={-556} width={112} height={34} rx={8} fill="#1d1b20" stroke={OUT} strokeWidth={7} />
      {/* fronte, lanterna, scacciapietre */}
      <circle cx={262} cy={-306} r={60} fill="#34343c" stroke={OUT} strokeWidth={8} />
      <rect x={236} y={-474} width={62} height={58} rx={8} fill="#1d1b20" stroke={OUT} strokeWidth={6} />
      {lamp && (
        <g>
          <circle cx={298} cy={-446} r={22} fill="#fff3b0" stroke={OUT} strokeWidth={5} />
          <path d="M 300 -470 L 1100 -560 L 1100 -320 L 300 -424 Z" fill="#fff0b0" opacity={0.18} />
        </g>
      )}
      <path d="M 250 -200 L 372 -16 L 250 -16 Z" fill="#b33a2c" stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
      {Array.from({length: 4}, (_, i) => <line key={i} x1={262 + i * 26} y1={-176 + i * 36} x2={262 + i * 26} y2={-16} stroke={OUT} strokeWidth={5} />)}
      <rect x={-450} y={-220} width={730} height={40} fill="#1a181d" stroke={OUT} strokeWidth={7} />
      {wheel(-340, 70, 0)}
      {wheel(-160, 96, 1)}
      {wheel(40, 96, 2)}
      {wheel(200, 52, 3)}
      <line x1={-160 + rx} y1={-100 + ry} x2={40 + rx} y2={-100 + ry} stroke="#c9c9cc" strokeWidth={14} strokeLinecap="round" />
      <line x1={40 + rx} y1={-100 + ry} x2={200} y2={-150} stroke="#c9c9cc" strokeWidth={12} strokeLinecap="round" />
      <rect x={160} y={-180} width={90} height={60} rx={10} fill="#34343c" stroke={OUT} strokeWidth={6} />
      {/* vapore dai cilindri */}
      <circle cx={140 + ((t * 300) % 80)} cy={-40} r={20 + ((t * 60) % 30)} fill="#ffffff" opacity={0.5 * (1 - ((t * 3.7) % 1))} />
    </g>
  );
};

/** Vagone postale (Railway Post Office) o carrozza, con neve sul tetto e finestrini caldi; window = contenuto del primo finestrino. */
export const RailCar: React.FC<{x: number; y: number; t: number; speed?: number; s?: number; w?: number; kind?: 'mail' | 'coach'; window?: React.ReactNode}> = ({
  x, y, t, speed = 1, s = 1, w = 900, kind = 'mail', window,
}) => {
  const ph = t * speed * Math.PI * 2 * 1.4;
  const body = kind === 'mail' ? '#3f5a3a' : '#6a2e28';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-w / 2} y={-500} width={w} height={360} rx={14} fill={body} stroke={OUT} strokeWidth={9} />
      <path d={`M ${-w / 2 - 20} -500 Q 0 -566 ${w / 2 + 20} -500 Z`} fill="#2a2a2a" stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
      <path d={`M ${-w / 2 - 26} -504 Q 0 -590 ${w / 2 + 26} -504 Q 0 -560 ${-w / 2 - 26} -504 Z`} fill={WINTER.snow} />
      <rect x={-w / 2 + 20} y={-470} width={w - 40} height={12} fill="#c9a24a" opacity={0.7} />
      {kind === 'mail' ? (
        <g>
          <text x={-80} y={-282} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={76} fill="#e8c35a" stroke={OUT} strokeWidth={6} paintOrder="stroke" letterSpacing={6}>U.S. MAIL</text>
          <text x={-80} y={-206} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={30} fill="#e8c35a" letterSpacing={4}>RAILWAY POST OFFICE</text>
          <g transform={`translate(${w / 2 - 140} -380)`}>
            <rect x={-70} y={-60} width={140} height={120} rx={10} fill={WINTER.window} stroke={OUT} strokeWidth={8} />
            <g>
              <clipPath id="railWin">
                <rect x={-64} y={-54} width={128} height={108} rx={8} />
              </clipPath>
              <g clipPath="url(#railWin)">{window}</g>
            </g>
            <rect x={-70} y={-60} width={140} height={120} rx={10} fill="none" stroke={OUT} strokeWidth={8} />
          </g>
          <rect x={-w / 2 + 40} y={-410} width={90} height={250} fill="#34492f" stroke={OUT} strokeWidth={7} />
        </g>
      ) : (
        <g>
          {Array.from({length: 6}, (_, i) => (
            <rect key={i} x={-w / 2 + 50 + i * ((w - 100) / 6)} y={-430} width={(w - 100) / 6 - 30} height={110} rx={10} fill={WINTER.window} stroke={OUT} strokeWidth={6} />
          ))}
        </g>
      )}
      <rect x={-w / 2} y={-150} width={w} height={30} fill="#1a181d" stroke={OUT} strokeWidth={7} />
      {[-w / 2 + 120, -w / 2 + 230, w / 2 - 230, w / 2 - 120].map((cx, i) => (
        <g key={i} transform={`translate(${cx} -54)`}>
          <circle r={50} fill="#1e1e24" stroke={OUT} strokeWidth={7} />
          <g transform={`rotate(${(ph * 180) / Math.PI})`}>
            <line x1={-40} y1={0} x2={40} y2={0} stroke="#6a6a70" strokeWidth={6} />
            <line x1={0} y1={-40} x2={0} y2={40} stroke="#6a6a70" strokeWidth={6} />
          </g>
          <circle r={12} fill="#6a6a70" stroke={OUT} strokeWidth={4} />
        </g>
      ))}
    </g>
  );
};

/** Pennacchio di vapore della locomotiva che resta indietro mentre il treno corre (verso destra), illuminato dal tramonto. */
export const SteamPlume: React.FC<{x: number; y: number; t: number; s?: number; n?: number; warm?: boolean}> = ({x, y, t, s = 1, n = 14, warm = true}) => (
  <g>
    {Array.from({length: n}, (_, i) => {
      const u = ((t * 1.3 + i / n) % 1);
      const r = rand(i * 7 + 3);
      const px = x - u * 1100 * s - r() * 30;
      const py = y - u * 300 * s - Math.sin(u * 3 + i) * 30;
      const rad = (40 + u * 160) * s * (0.8 + r() * 0.4);
      return (
        <g key={i} opacity={(1 - u) * 0.95}>
          <circle cx={px} cy={py} r={rad} fill="#e9e6f2" />
          {warm && <circle cx={px + rad * 0.25} cy={py + rad * 0.3} r={rad * 0.7} fill="#f6b8a0" opacity={0.35} />}
        </g>
      );
    })}
  </g>
);

