import React, {useId} from 'react';
import {OUT} from './Character';
import {FONT_STENCIL, FONT_TYPE} from './fonts';
import {Dust, Glow, LightBeam, fbm} from './fx';
import {clamp, mix, rand} from './kit';

/* =====================================================================
 * SCENOGRAFIE DELL'OUTBACK 1932 (Short "The Emu War"), in coordinate del mondo 1080×1920.
 * Luce "marchio": il sole basso dell'ora d'oro con i raggi nella polvere (di giorno) e la lanterna da campo (di notte).
 * Palette calda: grano dorato, terra rossa, eucalipti verde oliva, cielo ambra. Niente colori freddi.
 * Il grano ondeggia nel vento e si piega quando ci passa qualcuno (push), poi torna su.
 * ===================================================================== */

const uid = () => useId().replace(/[^a-zA-Z0-9]/g, '');

export type Tone = 'gold' | 'sunset' | 'noon';
const SKY: Record<Tone, [string, string, string]> = {
  gold: ['#f2a24e', '#f7c77a', '#ffe2a8'],
  sunset: ['#c8553a', '#ee8a45', '#ffc278'],
  noon: ['#e9b46a', '#f6d496', '#fff0c8'],
};

/** Cielo dell'ora d'oro con sole, nuvole a strisce, colline lontane ed eucalipti in controluce. horizon = y dell'orizzonte. */
export const OutbackSky: React.FC<{t: number; horizon?: number; sunX?: number; sunY?: number; tone?: Tone; x0?: number; w?: number; hills?: boolean; rays?: number}> = ({
  t, horizon = 900, sunX = 760, sunY = 640, tone = 'gold', x0 = -400, w = 1900, hills = true, rays = 0.5,
}) => {
  const id = uid();
  const [a, b, c] = SKY[tone];
  const r = rand(11);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="0.65" stopColor={b} />
          <stop offset="1" stopColor={c} />
        </linearGradient>
      </defs>
      <rect x={x0} y={-800} width={w} height={horizon + 820} fill={`url(#${id}s)`} />
      <Glow x={sunX} y={sunY} r={520} color="#fff1c2" o={0.85} id={`${id}g`} />
      <circle cx={sunX} cy={sunY} r={78} fill="#fff6d8" />
      {rays > 0 &&
        Array.from({length: 7}, (_, i) => (
          <LightBeam key={i} id={`${id}r${i}`} x={sunX} y={sunY} topW={20} botW={260} h={1500} rot={-70 + i * 22 + Math.sin(t * 0.3 + i) * 2} color="#fff0c0" o={0.16 * rays} t={t + i} />
        ))}
      {/* nuvole a strisce */}
      {Array.from({length: 6}, (_, i) => {
        const y = 140 + i * 95 + r() * 40;
        const cx = x0 + ((r() * w + t * (8 + i * 3)) % w);
        const cw = 260 + r() * 340;
        return <rect key={i} x={cx - cw / 2} y={y} width={cw} height={14 + r() * 12} rx={10} fill="#fff4dc" opacity={0.35 + r() * 0.25} />;
      })}
      {hills && (
        <g>
          <path d={`M ${x0} ${horizon - 40} Q ${x0 + 300} ${horizon - 150} ${x0 + 650} ${horizon - 70} T ${x0 + 1300} ${horizon - 90} T ${x0 + w} ${horizon - 60} L ${x0 + w} ${horizon + 10} L ${x0} ${horizon + 10} Z`} fill="#b9705a" opacity={0.55} />
          <path d={`M ${x0} ${horizon - 10} Q ${x0 + 420} ${horizon - 80} ${x0 + 900} ${horizon - 30} T ${x0 + w} ${horizon - 30} L ${x0 + w} ${horizon + 10} L ${x0} ${horizon + 10} Z`} fill="#8e5340" opacity={0.7} />
          {[0.08, 0.2, 0.5, 0.63, 0.86].map((u, i) => (
            <GumTree key={i} x={x0 + u * w} y={horizon + 4} s={0.32 + (i % 2) * 0.1} seed={i + 3} t={t} silhouette />
          ))}
        </g>
      )}
    </g>
  );
};

/** Eucalipto: tronco chiaro che si dirama, chioma oliva a nuvole. silhouette = in controluce sull'orizzonte. */
export const GumTree: React.FC<{x: number; y: number; s?: number; seed?: number; t: number; silhouette?: boolean}> = ({x, y, s = 1, seed = 1, t, silhouette}) => {
  const r = rand(seed * 41);
  const sway = fbm(t * 0.5, seed) * 2;
  const trunk = silhouette ? '#6e3f30' : '#e9dcc4';
  const leaf = silhouette ? '#6a3a2c' : '#6f7a46';
  const leafD = silhouette ? '#5a3024' : '#566236';
  const blobs = Array.from({length: 7}, () => ({x: (r() - 0.5) * 360, y: -520 - r() * 260, r: 90 + r() * 70}));
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${sway} 0 0)`}>
      <path d="M -26 0 C -20 -200 -40 -330 -110 -480 M -10 -260 C 10 -360 60 -420 120 -520 M -18 -160 C -60 -220 -120 -260 -180 -300" stroke={silhouette ? trunk : OUT} strokeWidth={silhouette ? 34 : 44} fill="none" strokeLinecap="round" />
      {!silhouette && <path d="M -26 0 C -20 -200 -40 -330 -110 -480 M -10 -260 C 10 -360 60 -420 120 -520 M -18 -160 C -60 -220 -120 -260 -180 -300" stroke={trunk} strokeWidth={30} fill="none" strokeLinecap="round" />}
      {blobs.map((b, i) => (
        <circle key={i} cx={b.x} cy={b.y} r={b.r} fill={i % 2 ? leaf : leafD} stroke={silhouette ? 'none' : OUT} strokeWidth={8} />
      ))}
      {!silhouette && blobs.map((b, i) => <circle key={`h${i}`} cx={b.x - b.r * 0.25} cy={b.y - b.r * 0.3} r={b.r * 0.45} fill="#8c9658" opacity={0.6} />)}
    </g>
  );
};

/** Terra rossa dell'outback con sassi e ciuffi d'erba secca. */
export const RedEarth: React.FC<{y: number; x0?: number; w?: number; h?: number; seed?: number}> = ({y, x0 = -400, w = 1900, h = 1400, seed = 2}) => {
  const id = uid();
  const r = rand(seed * 13);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}e`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c46a3e" />
          <stop offset="0.5" stopColor="#a8532f" />
          <stop offset="1" stopColor="#7a3a22" />
        </linearGradient>
      </defs>
      <rect x={x0} y={y} width={w} height={h} fill={`url(#${id}e)`} />
      {Array.from({length: 60}, (_, i) => {
        const px = x0 + r() * w;
        const py = y + Math.pow(r(), 1.6) * h * 0.7;
        const k = 0.4 + (py - y) / 400;
        return i % 3 ? (
          <ellipse key={i} cx={px} cy={py} rx={(6 + r() * 14) * k} ry={(3 + r() * 5) * k} fill="#8a4428" opacity={0.6} />
        ) : (
          <path key={i} d={`M ${px} ${py} l ${-8 * k} ${-22 * k} M ${px} ${py} l ${2 * k} ${-28 * k} M ${px} ${py} l ${10 * k} ${-20 * k}`} stroke="#d9a75a" strokeWidth={3 * k} strokeLinecap="round" opacity={0.75} />
        );
      })}
    </g>
  );
};

export type Push = {x: number; y: number; r?: number; k?: number};

/** Campo di grano: righe dal fondo (piccole, scure) al davanti. Ondeggia nel vento; push = chi ci passa in mezzo piega le spighe. */
export const WheatField: React.FC<{
  t: number; y0: number; y1: number; rows?: number; x0?: number; w?: number; push?: Push[]; seed?: number; trampled?: number; dark?: number; gap?: number;
}> = ({t, y0, y1, rows = 6, x0 = -300, w = 1700, push = [], seed = 1, trampled = 0, dark = 0, gap = 22}) => {
  const id = uid();
  const r = rand(seed * 7 + 1);
  const out: React.ReactNode[] = [];
  // fascia di fondo compatta (economica) con il bordo a spighe
  const top = y0 - 30;
  let edge = `M ${x0} ${y0 + 40}`;
  for (let x = x0; x <= x0 + w; x += 14) edge += ` L ${x} ${top + Math.sin(x * 0.21) * 6 + fbm(t * 0.6 + x * 0.004, seed) * 10} L ${x + 7} ${top + 16}`;
  edge += ` L ${x0 + w} ${y1} L ${x0} ${y1} Z`;
  out.push(
    <defs key="d">
      <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e9b44c" />
        <stop offset="1" stopColor="#b97a2a" />
      </linearGradient>
    </defs>,
  );
  out.push(<path key="band" d={edge} fill={`url(#${id}f)`} />);
  for (let k = 0; k < rows; k++) {
    const u = rows === 1 ? 1 : k / (rows - 1);
    const ry = mix(y0, y1, Math.pow(u, 1.3));
    const sc = mix(0.45, 1.25, u);
    const h = 150 * sc;
    const step = gap * sc;
    const stalks: React.ReactNode[] = [];
    for (let x = x0 + r() * step; x < x0 + w; x += step * (0.7 + r() * 0.6)) {
      const wind = fbm(t * 0.7 + x * 0.003 + k * 0.4, seed) * 16 + Math.sin(t * 1.3 + x * 0.01) * 3;
      let bend = wind;
      let flat = 0;
      for (const p of push) {
        const R = (p.r ?? 120) * Math.max(sc, 0.6);
        const dy = Math.abs(p.y - ry);
        if (dy > 140) continue;
        const dx = x - p.x;
        if (Math.abs(dx) > R) continue;
        const f = Math.pow(1 - Math.abs(dx) / R, 1.5) * (1 - dy / 140);
        bend += Math.sign(dx || 1) * f * 55 * (p.k ?? 1);
        flat = Math.max(flat, f * (p.k ?? 1));
      }
      if (trampled > 0 && r() < trampled) {
        bend += (r() - 0.5) * 140;
        flat = Math.max(flat, 0.6);
      }
      const hh = h * (0.85 + r() * 0.3) * (1 - flat * 0.35);
      const a = (bend * Math.PI) / 180;
      const tip = {x: x + Math.sin(a) * hh, y: ry - Math.cos(a) * hh};
      const mid = {x: x + Math.sin(a * 0.4) * hh * 0.55, y: ry - Math.cos(a * 0.4) * hh * 0.55};
      const ear = 34 * sc;
      const col = r() < 0.5 ? '#f3c65e' : '#e6b04a';
      const ex = Math.sin(a);
      const ey = -Math.cos(a);
      // spiga: chicchi a coppie lungo l'asse (spina di pesce) + reste sottili verso l'alto
      const grains = [0, 1, 2, 3, 4].map((g) => {
        const u = 0.12 + g * 0.2;
        const cx = tip.x + ex * ear * u;
        const cy = tip.y + ey * ear * u;
        const w = 5.2 * sc * (1 - u * 0.35);
        return (
          <g key={g}>
            <ellipse cx={cx - ey * w * 0.7} cy={cy + ex * w * 0.7} rx={w} ry={w * 1.5} fill={col} transform={`rotate(${bend - 25} ${cx - ey * w * 0.7} ${cy + ex * w * 0.7})`} />
            <ellipse cx={cx + ey * w * 0.7} cy={cy - ex * w * 0.7} rx={w} ry={w * 1.5} fill={col} transform={`rotate(${bend + 25} ${cx + ey * w * 0.7} ${cy - ex * w * 0.7})`} />
          </g>
        );
      });
      stalks.push(
        <g key={x}>
          <path d={`M ${x} ${ry} Q ${mid.x} ${mid.y} ${tip.x} ${tip.y}`} stroke="#b9852e" strokeWidth={3.4 * sc} fill="none" />
          {grains}
          <path d={`M ${tip.x + ex * ear} ${tip.y + ey * ear} l ${Math.sin(a + 0.12) * 22 * sc} ${-Math.cos(a + 0.12) * 22 * sc} M ${tip.x + ex * ear * 0.8} ${tip.y + ey * ear * 0.8} l ${Math.sin(a - 0.2) * 20 * sc} ${-Math.cos(a - 0.2) * 20 * sc}`} stroke="#f8dc94" strokeWidth={1.4 * sc} />
        </g>,
      );
    }
    out.push(
      <g key={k} opacity={1 - dark * (1 - u) * 0.6}>
        {stalks}
      </g>,
    );
  }
  return <g>{out}</g>;
};

/** Recinzione di filo con pali di legno. snap = 0..1 il filo centrale si spezza e si arriccia. */
export const Fence: React.FC<{x0: number; x1: number; y: number; s?: number; snap?: number; t: number}> = ({x0, x1, y, s = 1, snap = 0, t}) => {
  const posts: number[] = [];
  for (let x = x0; x <= x1; x += 220 * s) posts.push(x);
  const wires = [0.35, 0.6, 0.85];
  return (
    <g>
      {wires.map((h, i) => {
        const yy = y - 200 * s * h;
        if (i === 1 && snap > 0) {
          const mx = (x0 + x1) / 2;
          const c = snap * 120 * s;
          return (
            <g key={i}>
              <path d={`M ${x0} ${yy} L ${mx - 40 - c} ${yy + c * 0.3} q ${-30} ${30 * snap} ${-10} ${50 * snap}`} stroke="#5a5048" strokeWidth={3.5 * s} fill="none" />
              <path d={`M ${x1} ${yy} L ${mx + 40 + c} ${yy + c * 0.3} q ${30} ${30 * snap} ${10} ${50 * snap}`} stroke="#5a5048" strokeWidth={3.5 * s} fill="none" />
            </g>
          );
        }
        return <path key={i} d={`M ${x0} ${yy} Q ${(x0 + x1) / 2} ${yy + 14 * s + Math.sin(t * 2 + i) * 2} ${x1} ${yy}`} stroke="#5a5048" strokeWidth={3.5 * s} fill="none" />;
      })}
      {posts.map((x, i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${(i % 3) - 1})`}>
          <rect x={-11 * s} y={-215 * s} width={22 * s} height={225 * s} rx={4} fill="#7a5232" stroke={OUT} strokeWidth={6 * s} />
          <path d={`M ${-4 * s} ${-200 * s} L ${-4 * s} ${-20 * s}`} stroke="#5e3c22" strokeWidth={3 * s} />
        </g>
      ))}
    </g>
  );
};

/** Cassetta delle lettere su palo con la scritta dipinta (es. "W.A."). */
export const Mailbox: React.FC<{label: string; s?: number; dent?: number}> = ({label, s = 1, dent = 0}) => (
  <g transform={`scale(${s})`}>
    <rect x={-10} y={-260} width={20} height={262} fill="#6a4628" stroke={OUT} strokeWidth={6} />
    <g transform={`rotate(${dent * -14} 0 -260)`}>
      <path d="M -90 -260 L -90 -350 Q -90 -400 -30 -400 L 90 -400 L 90 -260 Z" fill="#b8402e" stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
      <path d="M 90 -400 L 120 -390 L 120 -270 L 90 -260" fill="#8e2e20" stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
      <text x={0} y={-312} textAnchor="middle" fontFamily={FONT_STENCIL} fontSize={46} fill="#fff1d0">{label}</text>
    </g>
  </g>
);

/** Mulino a vento per l'acqua (Southern Cross) con la ruota che gira e la coda. */
export const Windmill: React.FC<{t: number; s?: number; speed?: number}> = ({t, s = 1, speed = 1}) => {
  const a = t * 90 * speed;
  return (
    <g transform={`scale(${s})`}>
      <path d="M -90 0 L -16 -620 M 90 0 L 16 -620 M -70 -160 L 70 -160 M -50 -330 L 50 -330 M -30 -490 L 30 -490 M -80 -80 L 60 -240 M 80 -80 L -60 -240 M -56 -250 L 44 -410 M 56 -250 L -44 -410" stroke={OUT} strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d="M -90 0 L -16 -620 M 90 0 L 16 -620 M -70 -160 L 70 -160 M -50 -330 L 50 -330 M -30 -490 L 30 -490 M -80 -80 L 60 -240 M 80 -80 L -60 -240 M -56 -250 L 44 -410 M 56 -250 L -44 -410" stroke="#9aa0a4" strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d="M 0 -660 L -190 -640 L -200 -700 L -20 -680 Z" fill="#c9cdc8" stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
      <text x={-110} y={-662} textAnchor="middle" fontFamily={FONT_STENCIL} fontSize={22} fill="#7a2a20">SOUTHERN</text>
      <g transform={`translate(30 -660) rotate(${a})`}>
        {Array.from({length: 16}, (_, i) => (
          <path key={i} d="M 0 -30 L -16 -170 L 16 -170 Z" transform={`rotate(${i * 22.5})`} fill={i % 2 ? '#d8dcd6' : '#b9bdb6'} stroke={OUT} strokeWidth={5} strokeLinejoin="round" />
        ))}
        <circle r={34} fill="#7a7f80" stroke={OUT} strokeWidth={7} />
        <circle r={174} fill="none" stroke={OUT} strokeWidth={6} />
      </g>
    </g>
  );
};

/** Diga di terra (laghetto) con il riflesso del cielo e le increspature. */
export const Dam: React.FC<{t: number; w?: number; h?: number}> = ({t, w = 900, h = 180}) => {
  const id = uid();
  return (
    <g>
      <defs>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd59a" />
          <stop offset="0.5" stopColor="#c9a06e" />
          <stop offset="1" stopColor="#7c6a52" />
        </linearGradient>
      </defs>
      <ellipse cx={0} cy={0} rx={w / 2 + 40} ry={h / 2 + 26} fill="#9a5434" stroke={OUT} strokeWidth={8} />
      <ellipse cx={0} cy={4} rx={w / 2} ry={h / 2} fill={`url(#${id}w)`} stroke={OUT} strokeWidth={6} />
      {Array.from({length: 6}, (_, i) => {
        const yy = -h / 3 + i * (h / 8);
        const ww = (w / 2) * Math.sqrt(1 - Math.pow(yy / (h / 2), 2)) * 0.8;
        const sh = Math.sin(t * 1.5 + i) * 20;
        return <path key={i} d={`M ${-ww + sh} ${yy} L ${ww * 0.4 + sh} ${yy}`} stroke="#fff4d8" strokeWidth={4} opacity={0.5} strokeLinecap="round" />;
      })}
    </g>
  );
};

/** Cespuglio di saltbush (grigio-verde) per nascondersi. */
export const Saltbush: React.FC<{s?: number; seed?: number; t: number; shake?: number}> = ({s = 1, seed = 1, t, shake = 0}) => {
  const r = rand(seed * 29);
  const blobs = Array.from({length: 9}, () => ({x: (r() - 0.5) * 300, y: -60 - r() * 140, r: 60 + r() * 40}));
  const sh = Math.sin(t * 40) * shake * 6;
  return (
    <g transform={`scale(${s}) translate(${sh} 0)`}>
      {blobs.map((b, i) => (
        <circle key={i} cx={b.x} cy={b.y} r={b.r} fill={i % 2 ? '#8e9468' : '#7a8058'} stroke={OUT} strokeWidth={8} />
      ))}
      {blobs.map((b, i) => (
        <circle key={`h${i}`} cx={b.x - b.r * 0.3} cy={b.y - b.r * 0.35} r={b.r * 0.4} fill="#aab07e" opacity={0.6} />
      ))}
    </g>
  );
};

/** Camion dell'esercito anni '30 (di lato, muso a destra). bounce = sobbalzo della carrozzeria, spin = giri delle ruote. */
export const ArmyTruck: React.FC<{s?: number; bounce?: number; spin?: number; tilt?: number; children?: React.ReactNode; driver?: React.ReactNode; dust?: number; t?: number; label?: string}> = ({
  s = 1, bounce = 0, spin = 0, tilt = 0, children, driver, label = 'R.A.A.',
}) => {
  const Wheel = ({x}: {x: number}) => (
    <g transform={`translate(${x} -70)`}>
      <circle r={82} fill="#1e1a18" stroke={OUT} strokeWidth={8} />
      <circle r={50} fill="#6a6450" stroke={OUT} strokeWidth={6} />
      <g transform={`rotate(${spin * 360})`}>
        {Array.from({length: 6}, (_, i) => (
          <path key={i} d="M 0 0 L 0 -46" transform={`rotate(${i * 60})`} stroke="#3a3628" strokeWidth={9} strokeLinecap="round" />
        ))}
      </g>
      <circle r={14} fill="#c9b27a" stroke={OUT} strokeWidth={5} />
    </g>
  );
  return (
    <g transform={`scale(${s})`}>
      <ellipse cx={0} cy={6} rx={430} ry={26} fill="#000" opacity={0.3} />
      <g transform={`translate(0 ${-bounce}) rotate(${tilt} 0 -150)`}>
        {/* pianale */}
        <path d="M -420 -150 L 40 -150 L 40 -250 L -420 -250 Z" fill="#6c6a44" stroke={OUT} strokeWidth={9} strokeLinejoin="round" />
        {Array.from({length: 5}, (_, i) => <path key={i} d={`M ${-400 + i * 90} -246 L ${-400 + i * 90} -154`} stroke="#57552f" strokeWidth={6} />)}
        <text x={-190} y={-186} textAnchor="middle" fontFamily={FONT_STENCIL} fontSize={44} fill="#e9dcae" opacity={0.9}>{label}</text>
        {children}
        {/* cabina */}
        <path d="M 40 -150 L 40 -400 Q 40 -420 60 -420 L 220 -420 Q 250 -420 260 -390 L 290 -250 L 420 -230 Q 450 -224 452 -190 L 452 -150 Z" fill="#7a784c" stroke={OUT} strokeWidth={9} strokeLinejoin="round" />
        <path d="M 70 -390 L 220 -390 L 246 -270 L 70 -270 Z" fill="#f7d79a" stroke={OUT} strokeWidth={7} strokeLinejoin="round" opacity={0.95} />
        {driver && (
          <g>
            <clipPath id="truckWin">
              <path d="M 70 -390 L 220 -390 L 246 -270 L 70 -270 Z" />
            </clipPath>
            <g clipPath="url(#truckWin)">{driver}</g>
          </g>
        )}
        <path d="M 290 -250 L 420 -230" stroke="#57552f" strokeWidth={8} />
        {/* parafanghi */}
        <path d="M -330 -150 Q -330 -240 -230 -240 Q -130 -240 -130 -150" fill="#5a583a" stroke={OUT} strokeWidth={8} />
        <path d="M 220 -150 Q 220 -250 320 -250 Q 420 -250 430 -150" fill="#5a583a" stroke={OUT} strokeWidth={8} />
        <rect x={440} y={-210} width={22} height={40} rx={6} fill="#ffe8a8" stroke={OUT} strokeWidth={5} />
      </g>
      <Wheel x={-230} />
      <Wheel x={325} />
    </g>
  );
};

/** Mitragliatrice Lewis su treppiede (di lato, canna verso destra). fire = colpi (lampi a fotogrammi alterni), jam = 0..1 molla che salta. */
export const LewisGun: React.FC<{t: number; fire?: number; jam?: number; s?: number; aim?: number; tripod?: boolean}> = ({t, fire = 0, jam = 0, s = 1, aim = 0, tripod = true}) => {
  const flash = fire > 0 && Math.floor(t * 30) % 2 === 0;
  const recoil = fire > 0 ? (Math.floor(t * 30) % 2 ? -6 : 0) : 0;
  return (
    <g transform={`scale(${s})`}>
      {tripod && (
        <g>
          <path d="M 0 -170 L -150 0 M 0 -170 L 120 0 M 0 -170 L -20 0" stroke={OUT} strokeWidth={22} strokeLinecap="round" />
          <path d="M 0 -170 L -150 0 M 0 -170 L 120 0 M 0 -170 L -20 0" stroke="#4a4a40" strokeWidth={11} strokeLinecap="round" />
        </g>
      )}
      <g transform={`translate(${recoil} -190) rotate(${-aim})`}>
        {/* calcio e impugnatura */}
        <path d="M -250 -10 L -120 -20 L -120 20 L -250 40 Q -270 16 -250 -10 Z" fill="#7a4a26" stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
        <path d="M -150 16 L -170 80 L -140 82 L -120 20 Z" fill="#6a3e20" stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
        {/* corpo e manicotto alettato */}
        <rect x={-130} y={-30} width={130} height={56} rx={10} fill="#4a4c48" stroke={OUT} strokeWidth={8} />
        <rect x={-6} y={-36} width={250} height={66} rx={20} fill="#3c3e3a" stroke={OUT} strokeWidth={8} />
        {Array.from({length: 9}, (_, i) => <path key={i} d={`M ${16 + i * 26} -30 L ${16 + i * 26} 24`} stroke="#565852" strokeWidth={5} />)}
        <rect x={240} y={-14} width={70} height={22} rx={6} fill="#2e302c" stroke={OUT} strokeWidth={6} />
        {/* caricatore a tamburo */}
        <ellipse cx={-60} cy={-44} rx={92} ry={20} fill="#55574f" stroke={OUT} strokeWidth={7} />
        <ellipse cx={-60} cy={-50} rx={30} ry={8} fill="#2e302c" />
        {flash && (
          <g transform="translate(330 -3)">
            <path d="M 0 0 L 60 -26 L 40 -4 L 110 0 L 40 6 L 60 28 Z" fill="#ffe27a" stroke="#ff9a3a" strokeWidth={5} strokeLinejoin="round" />
            <circle r={18} fill="#fff6c8" />
          </g>
        )}
        {jam > 0 && (
          <g transform={`translate(-70 -30)`}>
            <path d={`M 0 0 ${Array.from({length: 10}, (_, i) => `L ${(i % 2 ? 22 : -22)} ${-12 - i * 20 * jam}`).join(' ')}`} stroke={OUT} strokeWidth={13} fill="none" strokeLinejoin="round" transform={`rotate(${jam * 34})`} />
            <path d={`M 0 0 ${Array.from({length: 10}, (_, i) => `L ${(i % 2 ? 22 : -22)} ${-12 - i * 20 * jam}`).join(' ')}`} stroke="#d8dcd6" strokeWidth={7} fill="none" strokeLinejoin="round" transform={`rotate(${jam * 34})`} />
            <circle cx={30 * jam} cy={-60 * jam} r={22 * jam} fill="#d9d0c0" opacity={0.7 * (1 - jam * 0.5)} />
            <circle cx={60 * jam} cy={-90 * jam} r={30 * jam} fill="#d9d0c0" opacity={0.5 * (1 - jam * 0.5)} />
          </g>
        )}
      </g>
    </g>
  );
};

/** Cassa di munizioni di legno con la scritta a stencil. */
export const AmmoCrate: React.FC<{label?: string; sub?: string; w?: number; h?: number; squash?: number}> = ({label = '.303', sub, w = 260, h = 150, squash = 0}) => (
  <g transform={`scale(${1 + squash * 0.12} ${1 - squash * 0.12})`}>
    <rect x={-w / 2} y={-h} width={w} height={h} rx={6} fill="#8a6a3e" stroke={OUT} strokeWidth={8} />
    <path d={`M ${-w / 2 + 12} ${-h + 14} L ${w / 2 - 12} ${-h + 14} M ${-w / 2 + 12} -14 L ${w / 2 - 12} -14`} stroke="#6a4e2a" strokeWidth={6} />
    <rect x={-w / 2 - 6} y={-h * 0.62} width={18} height={30} rx={4} fill="#4a4a40" stroke={OUT} strokeWidth={4} />
    <rect x={w / 2 - 12} y={-h * 0.62} width={18} height={30} rx={4} fill="#4a4a40" stroke={OUT} strokeWidth={4} />
    <text x={0} y={-h * 0.48} textAnchor="middle" fontFamily={FONT_STENCIL} fontSize={h * 0.3} fill="#2a1a0e" opacity={0.85}>{label}</text>
    {sub && <text x={0} y={-h * 0.2} textAnchor="middle" fontFamily={FONT_STENCIL} fontSize={h * 0.17} fill="#2a1a0e" opacity={0.75}>{sub}</text>}
  </g>
);

/** Lanterna da campo (marchio di notte): vetro con la fiamma che tremola e il bagliore. */
export const Lantern: React.FC<{t: number; s?: number; on?: number; id: string}> = ({t, s = 1, on = 1, id}) => {
  const fl = 0.85 + 0.15 * fbm(t * 6, 3);
  return (
    <g transform={`scale(${s})`}>
      <Glow x={0} y={-70} r={340} color="#ffc56a" o={0.75 * on * fl} id={id} />
      <path d="M -40 -150 Q 0 -200 40 -150" stroke={OUT} strokeWidth={8} fill="none" />
      <rect x={-46} y={-150} width={92} height={22} rx={6} fill="#a4472e" stroke={OUT} strokeWidth={6} />
      <path d="M -40 -128 Q -54 -70 -40 -20 L 40 -20 Q 54 -70 40 -128 Z" fill="#ffe6a8" opacity={0.85} stroke={OUT} strokeWidth={6} />
      <path d={`M 0 -40 Q ${-14 + fbm(t * 8, 2) * 6} -70 0 ${-104 - fl * 10} Q ${14 + fbm(t * 7, 5) * 6} -70 0 -40 Z`} fill="#ff9a3a" />
      <path d="M 0 -46 Q -6 -64 0 -84 Q 6 -64 0 -46 Z" fill="#fff4c8" />
      <rect x={-50} y={-22} width={100} height={26} rx={6} fill="#a4472e" stroke={OUT} strokeWidth={6} />
    </g>
  );
};

/** Tenda militare di notte (interno) con la lanterna appesa al palo: luce calda e ombre. */
export const ArmyTent: React.FC<{t: number; children?: React.ReactNode; front?: React.ReactNode}> = ({t, children, front}) => {
  const id = uid();
  return (
    <g>
      <defs>
        <radialGradient id={`${id}l`} cx="0.5" cy="0.35" r="0.65">
          <stop offset="0" stopColor="#e2b072" />
          <stop offset="0.6" stopColor="#8e6a3e" />
          <stop offset="1" stopColor="#3a2a18" />
        </radialGradient>
      </defs>
      <rect x={-500} y={-600} width={2100} height={2800} fill="#241a10" />
      <path d="M -400 1300 L 540 -40 L 1480 1300 Z" fill={`url(#${id}l)`} stroke={OUT} strokeWidth={12} strokeLinejoin="round" />
      {[-0.6, -0.3, 0.3, 0.6].map((k, i) => <path key={i} d={`M 540 -40 L ${540 + k * 1300} 1300`} stroke="#6e5232" strokeWidth={8} opacity={0.6} />)}
      <rect x={526} y={-40} width={28} height={1400} fill="#5a3a20" stroke={OUT} strokeWidth={8} />
      <rect x={-500} y={1260} width={2100} height={900} fill="#4a3420" />
      {children}
      <g transform={`translate(${540 + Math.sin(t * 1.4) * 6} 330) rotate(${Math.sin(t * 1.4) * 3})`}>
        <Lantern t={t} s={1.1} id={`${id}lan`} />
      </g>
      <Dust t={t} seed={8} n={26} area={[200, 200, 700, 900]} color="#ffd9a0" opacity={0.5} />
      {front}
    </g>
  );
};

/** Foglio di rapporto a macchina con le righe che si scrivono (write 0..1) e una parola evidenziata. */
export const ReportSheet: React.FC<{w?: number; h?: number; title?: string; lines: string[]; write?: number; hi?: number}> = ({w = 520, h = 640, title = 'REPORT', lines, write = 1, hi = -1}) => {
  const total = lines.join('').length;
  let shown = Math.floor(total * write);
  return (
    <g>
      <rect x={-w / 2 + 10} y={-h / 2 + 12} width={w} height={h} fill="#000" opacity={0.25} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#f3ead2" stroke={OUT} strokeWidth={7} />
      <text x={0} y={-h / 2 + 70} textAnchor="middle" fontFamily={FONT_STENCIL} fontSize={54} fill="#7a2a20">{title}</text>
      <path d={`M ${-w / 2 + 40} ${-h / 2 + 96} L ${w / 2 - 40} ${-h / 2 + 96}`} stroke="#7a2a20" strokeWidth={4} />
      {lines.map((ln, i) => {
        const n = clamp(shown, 0, ln.length);
        shown -= ln.length;
        return (
          <g key={i}>
            {i === hi && n === ln.length && <rect x={-w / 2 + 34} y={-h / 2 + 128 + i * 64} width={w - 68} height={50} fill="#ffd35a" opacity={0.55} />}
            <text x={-w / 2 + 40} y={-h / 2 + 166 + i * 64} fontFamily={FONT_TYPE} fontSize={34} fill="#2a1a12">{ln.slice(0, n)}</text>
          </g>
        );
      })}
    </g>
  );
};

/** Termitaio rosso (il piedistallo del capo branco). */
export const TermiteMound: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    <path d="M -170 0 Q -150 -120 -90 -200 Q -60 -330 -10 -360 Q 30 -300 60 -240 Q 120 -200 150 -110 Q 170 -40 180 0 Z" fill="#b8603a" stroke={OUT} strokeWidth={9} strokeLinejoin="round" />
    <path d="M -90 -200 Q -40 -150 -60 -40 M 60 -240 Q 20 -150 40 -30 M -10 -360 Q 0 -280 -20 -200" stroke="#8e4428" strokeWidth={8} fill="none" strokeLinecap="round" />
    <path d="M -120 -110 Q -80 -130 -50 -100" stroke="#d98a5a" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.7} />
  </g>
);

/** Ombra a terra di un carro armato (scafo con cingoli e ruote, torretta e cannone). */
export const TankShadow: React.FC<{o?: number}> = ({o = 0.45}) => (
  <g opacity={o} fill="#2a120a">
    <path d="M -320 -20 Q -340 -110 -260 -130 L 270 -130 Q 350 -110 330 -20 Q 300 30 -290 30 Q -330 20 -320 -20 Z" />
    <rect x={-230} y={-210} width={400} height={90} rx={14} />
    <rect x={-90} y={-290} width={200} height={90} rx={30} />
    <rect x={100} y={-262} width={300} height={30} rx={12} />
  </g>
);

/** Studio dell'ornitologo: libreria, scrivania con lampada verde (marchio), stampe di uccelli. */
export const BirdStudy: React.FC<{t: number; children?: React.ReactNode; front?: React.ReactNode}> = ({t, children, front}) => {
  const id = uid();
  const r = rand(5);
  const books = Array.from({length: 4}, (_, row) =>
    Array.from({length: 13}, (_, i) => ({x: i * 62 + r() * 6, w: 40 + r() * 18, h: 120 + r() * 40, c: ['#7a2a20', '#2f5d3a', '#7a5a2a', '#3a3a5a', '#8a6a3a'][Math.floor(r() * 5)], row})),
  ).flat();
  return (
    <g>
      <rect x={-500} y={-600} width={2100} height={2800} fill="#3a2414" />
      <rect x={-500} y={1240} width={2100} height={900} fill="#4a2e1a" />
      <g transform="translate(-60 160)">
        <rect x={-20} y={-20} width={880} height={900} fill="#2a1a10" stroke={OUT} strokeWidth={10} />
        {[0, 1, 2, 3].map((k) => <rect key={k} x={-20} y={200 + k * 220} width={880} height={22} fill="#5a3a22" stroke={OUT} strokeWidth={6} />)}
        {books.map((b, i) => (
          <rect key={i} x={b.x} y={200 + b.row * 220 - b.h} width={b.w} height={b.h} fill={b.c} stroke={OUT} strokeWidth={4} />
        ))}
      </g>
      <Glow x={860} y={900} r={460} color="#ffd38a" o={0.55} id={`${id}g`} />
      <Dust t={t} seed={6} n={22} area={[300, 300, 700, 800]} color="#ffe4b0" opacity={0.4} />
      {children}
      {front}
    </g>
  );
};
