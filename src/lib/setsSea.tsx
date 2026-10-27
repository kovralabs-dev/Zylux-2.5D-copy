import React from 'react';
import {OUT} from './Character';
import {clamp, mix, rand, ramp} from './kit';

/* =====================================================================
 * MARE E NAVI (video lungo "6 Wars So Dumb"): cieli, mare a strati, velieri del Settecento/Ottocento,
 * navi da guerra a vapore del 1896, bandiere, cannoni, fumo e vampe senza boato, ponte di nave per i primi piani.
 * Tutte le navi: origine sulla linea di galleggiamento al centro, prua verso destra (scale(-1 1) per girarle).
 * ===================================================================== */

export type SkyTone = 'day' | 'sunset' | 'dusk' | 'night' | 'tropic' | 'grey';
const SKIES: Record<SkyTone, [string, string, string]> = {
  day: ['#7fb2d6', '#b9d7e6', '#f1e6c8'],
  sunset: ['#4a5d8e', '#e59a6a', '#f8d49a'],
  dusk: ['#2b2f55', '#7a5a7a', '#e8a070'],
  night: ['#0c1430', '#1d2a50', '#3a4a70'],
  tropic: ['#3f9ad0', '#8cc9e4', '#e9f2e6'],
  grey: ['#6f7a86', '#a3abb2', '#d9d6cc'],
};

/** Cielo a gradiente con sole (o luna), nuvole che scorrono piano. Coordinate del mondo: da x0 per w, dall'alto fino a horizon. */
export const SeaSky: React.FC<{id: string; t: number; tone?: SkyTone; x0?: number; w?: number; y0?: number; horizon: number; sun?: [number, number]; clouds?: number; stars?: number}> = ({
  id, t, tone = 'day', x0 = -600, w = 3200, y0 = -600, horizon, sun, clouds = 5, stars = 0,
}) => {
  const [a, b, c] = SKIES[tone];
  const r = rand(7);
  const night = tone === 'night';
  return (
    <g>
      <defs>
        <linearGradient id={`${id}sk`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={a} />
          <stop offset="62%" stopColor={b} />
          <stop offset="100%" stopColor={c} />
        </linearGradient>
        <radialGradient id={`${id}sun`}>
          <stop offset="0%" stopColor={night ? '#fffbe6' : '#fff6d8'} stopOpacity={1} />
          <stop offset="35%" stopColor={night ? '#f4efd8' : '#ffe2a0'} stopOpacity={0.9} />
          <stop offset="100%" stopColor={night ? '#f4efd8' : '#ffd08a'} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={x0} y={y0} width={w} height={horizon - y0 + 40} fill={`url(#${id}sk)`} />
      {Array.from({length: stars}, (_, i) => (
        <circle key={i} cx={x0 + r() * w} cy={y0 + r() * (horizon - y0) * 0.8} r={1.5 + r() * 2.5} fill="#fffbe6" opacity={0.4 + 0.6 * Math.abs(Math.sin(t * 1.3 + i))} />
      ))}
      {sun && (
        <g>
          <circle cx={sun[0]} cy={sun[1]} r={night ? 160 : 260} fill={`url(#${id}sun)`} />
          <circle cx={sun[0]} cy={sun[1]} r={night ? 56 : 70} fill={night ? '#fbf7e4' : '#fff4d0'} />
          {night && [[-16, -12, 10], [14, 8, 7], [-6, 20, 6]].map(([dx, dy, rr], i) => <circle key={i} cx={sun[0] + dx} cy={sun[1] + dy} r={rr} fill="#e6dfc4" />)}
        </g>
      )}
      {Array.from({length: clouds}, (_, i) => {
        const rr = rand(i * 31 + 3);
        const cx = x0 + ((rr() * w + t * (8 + i * 3)) % w);
        const cy = y0 + 120 + rr() * (horizon - y0) * 0.5;
        const s = 0.6 + rr() * 0.8;
        return <Cloud key={i} x={cx} y={cy} s={s} tone={tone} />;
      })}
    </g>
  );
};

export const Cloud: React.FC<{x: number; y: number; s?: number; tone?: SkyTone; o?: number}> = ({x, y, s = 1, tone = 'day', o = 1}) => {
  const fill = tone === 'sunset' ? '#f6c9a6' : tone === 'dusk' ? '#9a7a94' : tone === 'night' ? '#2c3a60' : tone === 'grey' ? '#c9ccd0' : '#fbf6ea';
  const shade = tone === 'sunset' ? '#e09a7a' : tone === 'dusk' ? '#6a5a7a' : tone === 'night' ? '#1f2a4a' : tone === 'grey' ? '#a6abb2' : '#dfe6ea';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <path d="M -220 40 Q -230 -20 -160 -30 Q -140 -100 -60 -90 Q -10 -150 70 -110 Q 150 -120 160 -50 Q 240 -40 230 40 Z" fill={fill} />
      <path d="M -220 40 Q -120 10 0 30 Q 120 10 230 40 Z" fill={shade} />
    </g>
  );
};

/** Mare a strati: dal colore chiaro all'orizzonte al blu profondo in basso, onde che scorrono e scintille di luce. */
export const Sea: React.FC<{id: string; t: number; horizon: number; x0?: number; w?: number; y1?: number; tone?: SkyTone; speed?: number; glint?: number}> = ({
  id, t, horizon, x0 = -600, w = 3200, y1 = 1500, tone = 'day', speed = 1, glint = 0.5,
}) => {
  const cols: Record<SkyTone, [string, string]> = {
    day: ['#6aa6c4', '#1f4f72'],
    sunset: ['#c49a8a', '#2e4a6e'],
    dusk: ['#6a6a8a', '#1e2a48'],
    night: ['#24345a', '#0b1428'],
    tropic: ['#5ec4cf', '#1f6f8e'],
    grey: ['#8a9aa6', '#3a4a58'],
  };
  const [top, bot] = cols[tone];
  const rows = 9;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}sea`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={top} />
          <stop offset="100%" stopColor={bot} />
        </linearGradient>
      </defs>
      <rect x={x0} y={horizon} width={w} height={y1 - horizon} fill={`url(#${id}sea)`} />
      {Array.from({length: rows}, (_, i) => {
        const k = i / rows;
        const y = horizon + Math.pow(k, 1.7) * (y1 - horizon) + 6;
        const amp = 3 + k * 16;
        const len = 60 + k * 220;
        const off = ((t * (20 + k * 60) * speed) % len) * (i % 2 ? 1 : -1);
        let d = '';
        for (let x = x0 - len; x < x0 + w + len; x += len) d += `M ${x + off} ${y} q ${len / 4} ${-amp} ${len / 2} 0 `;
        return <path key={i} d={d} stroke={tone === 'night' ? '#3a5080' : '#d9eef4'} strokeOpacity={0.25 + k * 0.25} strokeWidth={2 + k * 5} fill="none" strokeLinecap="round" />;
      })}
      {Array.from({length: 26}, (_, i) => {
        const r = rand(i * 17 + 1);
        const x = x0 + r() * w;
        const y = horizon + 10 + r() * (y1 - horizon) * 0.6;
        const tw = Math.max(0, Math.sin(t * 3 + i * 1.7));
        return <ellipse key={i} cx={x} cy={y} rx={14 + r() * 26} ry={2.5} fill="#fff8e0" opacity={glint * tw * 0.8} />;
      })}
    </g>
  );
};

/** Schiuma e scia ai lati dello scafo (da mettere davanti alla nave, sulla linea dell'acqua). */
export const HullFoam: React.FC<{x: number; y: number; w: number; t: number; s?: number}> = ({x, y, w, t, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={`M ${-w / 2} 6 ${Array.from({length: 16}, (_, i) => `Q ${-w / 2 + (i + 0.5) * (w / 16)} ${-8 + Math.sin(t * 6 + i) * 6} ${-w / 2 + (i + 1) * (w / 16)} 6`).join(' ')} L ${w / 2} 22 L ${-w / 2} 22 Z`} fill="#eef7f8" opacity={0.85} />
  </g>
);

/* ---------------------------------------------------------------- BANDIERE */
export type FlagKind = 'redEnsign' | 'whiteEnsign' | 'spain' | 'union' | 'us1859' | 'zanzibar' | 'germany1896' | 'modena' | 'bologna' | 'white';

const UnionJack: React.FC<{w: number; h: number}> = ({w, h}) => (
  <g>
    <rect width={w} height={h} fill="#22357a" />
    <path d={`M 0 0 L ${w} ${h} M ${w} 0 L 0 ${h}`} stroke="#ffffff" strokeWidth={h * 0.2} />
    <path d={`M 0 0 L ${w} ${h} M ${w} 0 L 0 ${h}`} stroke="#c8202f" strokeWidth={h * 0.07} />
    <path d={`M ${w / 2} 0 L ${w / 2} ${h} M 0 ${h / 2} L ${w} ${h / 2}`} stroke="#ffffff" strokeWidth={h * 0.33} />
    <path d={`M ${w / 2} 0 L ${w / 2} ${h} M 0 ${h / 2} L ${w} ${h / 2}`} stroke="#c8202f" strokeWidth={h * 0.2} />
  </g>
);

/** Contenuto della bandiera in un rettangolo w×h (origine in alto a sinistra). */
export const FlagFace: React.FC<{kind: FlagKind; w: number; h: number}> = ({kind, w, h}) => {
  switch (kind) {
    case 'redEnsign':
      return (
        <g>
          <rect width={w} height={h} fill="#c8202f" />
          <UnionJack w={w / 2} h={h / 2} />
        </g>
      );
    case 'whiteEnsign':
      return (
        <g>
          <rect width={w} height={h} fill="#f6f3ea" />
          <path d={`M ${w * 0.62} 0 L ${w * 0.62} ${h} M 0 ${h / 2} L ${w} ${h / 2}`} stroke="#c8202f" strokeWidth={h * 0.16} />
          <UnionJack w={w / 2} h={h / 2} />
        </g>
      );
    case 'union':
      return <UnionJack w={w} h={h} />;
    case 'spain':
      // bandiera della marina spagnola del Settecento: bianca con la croce di Borgogna rossa
      return (
        <g>
          <rect width={w} height={h} fill="#f6f3ea" />
          <path d={`M ${w * 0.18} ${h * 0.1} L ${w * 0.82} ${h * 0.9} M ${w * 0.82} ${h * 0.1} L ${w * 0.18} ${h * 0.9}`} stroke="#c0392b" strokeWidth={h * 0.12} strokeLinecap="round" />
          {[0.3, 0.5, 0.7].map((k) => <circle key={k} cx={w * (0.18 + 0.64 * k)} cy={h * (0.1 + 0.8 * k)} r={h * 0.05} fill="#c0392b" />)}
        </g>
      );
    case 'us1859':
      return (
        <g>
          {Array.from({length: 13}, (_, i) => <rect key={i} y={(i * h) / 13} width={w} height={h / 13 + 0.5} fill={i % 2 ? '#f6f3ea' : '#c8202f'} />)}
          <rect width={w * 0.42} height={(h * 7) / 13} fill="#22357a" />
          {Array.from({length: 20}, (_, i) => <circle key={i} cx={w * 0.04 + (i % 5) * w * 0.085} cy={h * 0.06 + Math.floor(i / 5) * h * 0.12} r={Math.max(1.5, h * 0.025)} fill="#ffffff" />)}
        </g>
      );
    case 'zanzibar':
      return <rect width={w} height={h} fill="#c8202f" />;
    case 'germany1896':
      return (
        <g>
          <rect width={w} height={h / 3} fill="#1a1a1e" />
          <rect y={h / 3} width={w} height={h / 3} fill="#f6f3ea" />
          <rect y={(2 * h) / 3} width={w} height={h / 3} fill="#c8202f" />
        </g>
      );
    case 'modena':
      return (
        <g>
          <rect width={w / 2} height={h} fill="#2f5aa8" />
          <rect x={w / 2} width={w / 2} height={h} fill="#e8c14a" />
        </g>
      );
    case 'bologna':
      return (
        <g>
          <rect width={w} height={h} fill="#f6f3ea" />
          <path d={`M ${w / 2} 0 L ${w / 2} ${h} M 0 ${h / 2} L ${w} ${h / 2}`} stroke="#c0392b" strokeWidth={h * 0.22} />
        </g>
      );
    case 'white':
      return <rect width={w} height={h} fill="#fbf8f0" />;
  }
};

/** Bandiera che sventola su un'asta: l'asta parte da (0,0) e sale per `pole`; la bandiera è appesa in cima. */
export const WavingFlag: React.FC<{kind: FlagKind; t: number; w?: number; h?: number; pole?: number; seed?: number; dir?: 1 | -1; droop?: number; noPole?: boolean; half?: number}> = ({
  kind, t, w = 180, h = 110, pole = 300, seed = 0, dir = 1, droop = 0, noPole = false, half = 0,
}) => {
  const id = `fl${kind}${seed}${Math.round(w)}`;
  const n = 10;
  const top = -pole + half * pole * 0.45;
  const pts = Array.from({length: n + 1}, (_, i) => {
    const u = i / n;
    const wave = Math.sin(u * 5 - t * 7 + seed) * 12 * u * (1 - droop * 0.7) + Math.sin(u * 2.3 - t * 4 + seed) * 6 * u;
    return {x: u * w * (1 - droop * 0.5), y: wave + droop * u * h * 0.9};
  });
  const d = `M 0 ${top} ${pts.map((p) => `L ${p.x} ${top + p.y}`).join(' ')} L ${pts[n].x} ${top + pts[n].y + h} ${[...pts].reverse().map((p) => `L ${p.x} ${top + p.y + h}`).join(' ')} Z`;
  return (
    <g transform={`scale(${dir} 1)`}>
      <defs>
        <clipPath id={id}>
          <path d={d} />
        </clipPath>
      </defs>
      {!noPole && <line x1={0} y1={0} x2={0} y2={-pole - 16} stroke="#6a4a2e" strokeWidth={9} strokeLinecap="round" />}
      {!noPole && <circle cx={0} cy={-pole - 18} r={9} fill="#e2b84a" stroke={OUT} strokeWidth={3} />}
      <g clipPath={`url(#${id})`}>
        <g transform={`translate(0 ${top - 20})`}>
          <FlagFace kind={kind} w={w * 1.1} h={h + 40} />
        </g>
        {pts.slice(1).map((p, i) => <rect key={i} x={pts[i].x} y={top - 40} width={p.x - pts[i].x + 1} height={h + 120} fill="#000" opacity={0.12 * Math.max(0, Math.sin(i * 1.3 - t * 7 + seed))} />)}
      </g>
      <path d={d} fill="none" stroke={OUT} strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
};

/* ---------------------------------------------------------------- FUMO E VAMPE (niente boati: solo luce e sbuffi) */
/** Sbuffo di fumo che si allarga e sale a partire da `at` (nel tempo t). */
export const Puff: React.FC<{x: number; y: number; t: number; at: number; s?: number; dir?: number; dark?: boolean}> = ({x, y, t, at, s = 1, dir = 1, dark = false}) => {
  const age = t - at;
  if (age < 0 || age > 3.2) return null;
  const k = ramp(age, 0, 0.5, 'power2.out');
  const fade = 1 - ramp(age, 1.2, 3.2);
  const r = rand(Math.round(at * 100) + Math.round(x));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={fade}>
      {Array.from({length: 7}, (_, i) => {
        const a = r() * Math.PI * 2;
        const dd = (30 + r() * 70) * k + age * 18;
        const cx = Math.cos(a) * dd + dir * age * 60 * (0.5 + r());
        const cy = Math.sin(a) * dd * 0.6 - age * (30 + r() * 30);
        const rad = (40 + r() * 50) * (0.3 + k) * (1 + age * 0.25);
        const g = dark ? 0.55 + r() * 0.2 : 0.85 + r() * 0.12;
        return <circle key={i} cx={cx} cy={cy} r={rad} fill={`rgb(${Math.round(240 * g)},${Math.round(236 * g)},${Math.round(226 * g)})`} />;
      })}
    </g>
  );
};

/** Vampa di sparo (2–3 fotogrammi di luce gialla a stella). */
export const Flash: React.FC<{x: number; y: number; t: number; at: number; s?: number; dir?: number}> = ({x, y, t, at, s = 1, dir = 1}) => {
  const age = t - at;
  if (age < 0 || age > 0.12) return null;
  const k = 1 - age / 0.12;
  return (
    <g transform={`translate(${x} ${y}) scale(${dir * s * (0.6 + k * 0.6)} ${s * (0.6 + k * 0.6)})`}>
      <path d="M 0 -50 L 40 -18 L 150 0 L 40 18 L 0 50 L 10 0 Z" fill="#ffd25a" opacity={0.95} />
      <path d="M 0 -26 L 26 -8 L 90 0 L 26 8 L 0 26 Z" fill="#fff6d0" />
      <circle cx={0} cy={0} r={60} fill="#ffe08a" opacity={0.35 * k} />
    </g>
  );
};

/* ---------------------------------------------------------------- VELIERO (1731–1859) */
export type SailShipProps = {
  t: number;
  hull?: string; // colore dello scafo
  band?: string; // fascia dipinta
  sails?: number; // 0 = vele raccolte … 1 = tutte spiegate
  ports?: number; // numero di portelli
  open?: number; // 0..1 portelli aperti e cannoni fuori
  portK?: (i: number) => number; // apertura del singolo portello (sovrascrive open: si aprono uno dopo l'altro)
  fire?: number[]; // istanti degli spari (uno per portello, a giro)
  flag?: FlagKind;
  masts?: 2 | 3;
  rock?: number; // ampiezza del rollio
  sink?: number; // 0..1 affonda inclinandosi
  seed?: number;
  crew?: React.ReactNode; // personaggi sul ponte (coordinate della nave)
};

export const SailShip: React.FC<SailShipProps> = ({t, hull = '#6a4428', band = '#d0a24a', sails = 1, ports = 6, open: open0 = 0, portK, fire = [], flag = 'redEnsign', masts = 3, rock = 1, sink = 0, seed = 0, crew}) => {
  const roll = Math.sin(t * 1.1 + seed) * 1.6 * rock + sink * 18;
  const bob = Math.sin(t * 1.4 + seed * 2) * 6 * rock + sink * 260;
  const mx = masts === 3 ? [-280, 30, 320] : [-160, 220];
  const mh = masts === 3 ? [620, 780, 640] : [700, 640];
  const wind = Math.sin(t * 2.2 + seed) * 10;
  const sail = (x: number, y: number, w: number, h: number, k: number) => {
    const hh = h * k;
    if (hh < 4) return <rect x={x - w / 2} y={y - 6} width={w} height={14} rx={7} fill="#e9dfc6" stroke={OUT} strokeWidth={5} />;
    const belly = 26 + wind;
    return (
      <g>
        <path d={`M ${x - w / 2} ${y} L ${x + w / 2} ${y} Q ${x + w / 2 + belly} ${y + hh / 2} ${x + w / 2 - 6} ${y + hh} Q ${x + belly * 0.6} ${y + hh + 22} ${x - w / 2 + 6} ${y + hh} Q ${x - w / 2 + belly * 0.8} ${y + hh / 2} ${x - w / 2} ${y} Z`} fill="#f2ead6" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
        <path d={`M ${x - w / 4} ${y + 4} Q ${x - w / 4 + belly * 0.7} ${y + hh / 2} ${x - w / 4 + 4} ${y + hh + 10} M ${x + w / 4} ${y + 4} Q ${x + w / 4 + belly * 0.7} ${y + hh / 2} ${x + w / 4} ${y + hh + 8}`} stroke="#cfc2a2" strokeWidth={4} fill="none" />
        <path d={`M ${x - w / 2 - 10} ${y} L ${x + w / 2 + 10} ${y}`} stroke="#5a3a22" strokeWidth={10} strokeLinecap="round" />
      </g>
    );
  };
  const portXs = Array.from({length: ports}, (_, i) => mix(-360, 380, (i + 0.5) / ports));
  return (
    <g transform={`translate(0 ${bob}) rotate(${roll})`}>
      {/* sartiame dietro le vele */}
      {mx.map((x, i) => (
        <g key={`r${i}`} stroke="#3a2a1e" strokeWidth={3} opacity={0.8}>
          <path d={`M ${x} ${-mh[i]} L ${x - 110} -150 M ${x} ${-mh[i]} L ${x + 110} -150 M ${x} ${-mh[i] * 0.6} L ${x - 90} -150 M ${x} ${-mh[i] * 0.6} L ${x + 90} -150`} />
        </g>
      ))}
      <path d={`M ${mx[0]} ${-mh[0]} L ${mx[1]} ${-mh[1]} ${masts === 3 ? `L ${mx[2]} ${-mh[2]}` : ''} L 640 -200`} stroke="#3a2a1e" strokeWidth={3} fill="none" opacity={0.8} />
      {/* alberi e vele quadre */}
      {mx.map((x, i) => (
        <g key={`m${i}`}>
          <rect x={x - 10} y={-mh[i]} width={20} height={mh[i]} fill="#7a5432" stroke={OUT} strokeWidth={5} />
          {sail(x, -mh[i] + 70, 260 - i * 10, 120, sails)}
          {sail(x, -mh[i] + 230, 310 - i * 10, 150, sails)}
          {sail(x, -mh[i] + 420, 340 - i * 10, 170, sails)}
          <rect x={x - 34} y={-mh[i] + 34} width={68} height={22} fill="#5a3a22" stroke={OUT} strokeWidth={4} />
        </g>
      ))}
      {/* fiocchi a prua e bompresso */}
      <path d="M 470 -200 L 760 -300" stroke="#7a5432" strokeWidth={14} strokeLinecap="round" />
      {sails > 0.2 && <path d={`M ${mx[mx.length - 1] + 10} ${-mh[mx.length - 1] + 60} L 740 -296 Q ${560 + wind} -250 ${mx[mx.length - 1] + 30} -220 Z`} fill="#efe6d0" stroke={OUT} strokeWidth={5} strokeLinejoin="round" opacity={clamp(sails * 1.5)} />}
      {/* bandiera a poppa e fiamma in cima all'albero */}
      <g transform={`translate(-520 -230)`}>
        <WavingFlag kind={flag} t={t} w={150} h={90} pole={120} seed={seed} dir={-1} />
      </g>
      <path d={`M ${mx[1]} ${-mh[1] - 10} q -60 ${-10 + wind} -150 ${wind * 0.6}`} stroke="#c0392b" strokeWidth={10} fill="none" strokeLinecap="round" />
      {/* scafo con il cassero di poppa */}
      <path d="M -540 -250 L -400 -250 L -390 -200 L 470 -200 Q 540 -210 600 -240 Q 590 -120 520 -20 Q 470 60 380 90 L -400 90 Q -500 60 -540 -40 Z" fill={hull} stroke={OUT} strokeWidth={10} strokeLinejoin="round" />
      <path d="M -536 -190 L 560 -170" stroke={band} strokeWidth={26} />
      <path d="M -530 -110 Q 0 -96 560 -110" stroke={band} strokeWidth={16} opacity={0.85} />
      <path d="M -540 -250 L -400 -250 L -390 -200 L 470 -200 Q 540 -210 600 -240" fill="none" stroke="#3a2416" strokeWidth={12} />
      {/* finestre di poppa */}
      {[-500, -460, -420].map((x) => <rect key={x} x={x} y={-236} width={26} height={30} fill="#f3d27a" stroke={OUT} strokeWidth={4} />)}
      {/* portelli: coperchi che si alzano, cannoni che escono, vampe e sbuffi */}
      {portXs.map((x, i) => {
        const open = portK ? portK(i) : open0;
        return (
        <g key={`p${i}`}>
          <rect x={x - 24} y={-150} width={48} height={40} fill="#1e140e" stroke={OUT} strokeWidth={5} />
          <g transform={`rotate(${-open * 80} ${x - 24} -150)`}>
            <rect x={x - 24} y={-150} width={48} height={40} fill="#a8322a" stroke={OUT} strokeWidth={5} />
          </g>
          {open > 0.05 && (
            <g>
              <ellipse cx={x} cy={-130} rx={14 + open * 8} ry={12 + open * 6} fill="#3a3e44" stroke={OUT} strokeWidth={4} />
              <ellipse cx={x} cy={-130} rx={7 + open * 3} ry={6 + open * 3} fill="#0c0c0e" />
            </g>
          )}
        </g>
        );
      })}
      {crew}
      {/* bagnasciuga scuro sotto la linea dell'acqua */}
      <path d="M -470 40 Q 0 60 520 30 L 500 70 Q 0 110 -460 80 Z" fill="#3a2a1e" opacity={0.6} />
      {/* vampe dei cannoni (il fumo esce verso il mare: verso lo spettatore) */}
      {fire.map((at, i) => {
        const x = portXs[i % portXs.length];
        return (
          <g key={`f${i}`}>
            <Flash x={x} y={-110} t={t} at={at} s={1.1} dir={1} />
            <Puff x={x} y={-80} t={t} at={at} s={1.2} dir={0.4} />
          </g>
        );
      })}
    </g>
  );
};

/** Bocche di cannone che sporgono dal fianco (da mettere sopra i portelli, vista di 3/4 verso la camera). */
export const CannonMuzzle: React.FC<{x: number; y: number; s?: number; out?: number}> = ({x, y, s = 1, out = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={out * 40} rx={34} ry={30} fill="#2a2a2e" stroke={OUT} strokeWidth={6} />
    <ellipse cx={0} cy={out * 40} rx={18} ry={16} fill="#0c0c0e" />
  </g>
);

/* ---------------------------------------------------------------- NAVE DA GUERRA A VAPORE (1896) */
export const Steamship: React.FC<{t: number; hull?: string; upper?: string; funnel?: string; flag?: FlagKind; guns?: number; fire?: number[]; rock?: number; sink?: number; seed?: number; len?: number; smoke?: boolean}> = ({
  t, hull = '#4a5058', upper = '#e8e2d2', funnel = '#c9a24a', flag = 'whiteEnsign', guns = 4, fire = [], rock = 1, sink = 0, seed = 0, len = 1, smoke = true,
}) => {
  const roll = Math.sin(t * 1.0 + seed) * 1.0 * rock + sink * 14;
  const bob = Math.sin(t * 1.3 + seed * 2) * 5 * rock + sink * 240;
  const L = 560 * len;
  const gx = Array.from({length: guns}, (_, i) => mix(-L * 0.6, L * 0.62, (i + 0.5) / guns));
  return (
    <g transform={`translate(0 ${bob}) rotate(${roll})`}>
      {/* alberi */}
      {[-L * 0.55, L * 0.45].map((x, i) => (
        <g key={i}>
          <rect x={x - 8} y={-560} width={16} height={420} fill="#4a3a2e" stroke={OUT} strokeWidth={4} />
          <rect x={x - 40} y={-470} width={80} height={36} rx={6} fill="#5a5048" stroke={OUT} strokeWidth={4} />
          <path d={`M ${x - 120} -520 L ${x + 120} -520`} stroke="#4a3a2e" strokeWidth={8} />
        </g>
      ))}
      <path d={`M ${-L * 0.55} -560 L ${L * 0.45} -560`} stroke="#3a2a1e" strokeWidth={3} opacity={0.7} />
      <g transform={`translate(${-L * 0.55 - 10} -520)`}>
        <WavingFlag kind={flag} t={t} w={130} h={80} pole={40} seed={seed} dir={-1} />
      </g>
      {/* fumaioli e fumo */}
      {[-L * 0.12, L * 0.12].map((x, i) => (
        <g key={i}>
          <path d={`M ${x - 40} -170 L ${x - 34} -380 L ${x + 34} -380 L ${x + 40} -170 Z`} fill={funnel} stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
          <rect x={x - 36} y={-400} width={72} height={36} fill="#1a1a1e" stroke={OUT} strokeWidth={5} />
          {smoke && Array.from({length: 6}, (_, k) => {
            const ph = (t * 0.4 + k / 6 + i * 0.3) % 1;
            return <circle key={k} cx={x - ph * 260 + Math.sin(ph * 6 + k) * 12} cy={-410 - ph * 180} r={20 + ph * 60} fill="#4a4a50" opacity={0.55 * (1 - ph)} />;
          })}
        </g>
      ))}
      {/* sovrastrutture */}
      <path d={`M ${-L * 0.4} -150 L ${-L * 0.4} -230 L ${L * 0.3} -230 L ${L * 0.3} -150 Z`} fill={upper} stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
      {Array.from({length: 8}, (_, i) => <rect key={i} x={-L * 0.36 + i * L * 0.085} y={-212} width={L * 0.05} height={28} rx={4} fill="#2a3440" />)}
      <path d={`M ${L * 0.18} -230 L ${L * 0.18} -290 L ${L * 0.36} -290 L ${L * 0.36} -230 Z`} fill={upper} stroke={OUT} strokeWidth={6} />
      {/* scafo */}
      <path d={`M ${-L} -150 L ${L * 0.95} -150 L ${L * 1.02} -150 Q ${L * 0.98} -40 ${L * 0.9} 80 L ${-L * 0.9} 80 Q ${-L * 1.02} 0 ${-L} -150 Z`} fill={hull} stroke={OUT} strokeWidth={10} strokeLinejoin="round" />
      <path d={`M ${-L} -150 L ${L * 1.02} -150`} stroke="#2a2e34" strokeWidth={14} />
      {Array.from({length: 14}, (_, i) => <circle key={i} cx={-L * 0.85 + i * L * 0.13} cy={-100} r={8} fill="#e8e2d2" stroke={OUT} strokeWidth={3} />)}
      <path d={`M ${-L * 0.95} 40 L ${L * 0.92} 40 L ${L * 0.88} 80 L ${-L * 0.88} 80 Z`} fill="#8a2a24" opacity={0.85} />
      {/* cannoni sul ponte */}
      {gx.map((x, i) => (
        <g key={`g${i}`}>
          <path d={`M ${x - 46} -150 Q ${x - 46} -200 ${x} -200 Q ${x + 46} -200 ${x + 46} -150 Z`} fill="#5c636b" stroke={OUT} strokeWidth={6} />
          <rect x={x} y={-186} width={110} height={18} rx={8} fill="#3a4048" stroke={OUT} strokeWidth={5} />
        </g>
      ))}
      {fire.map((at, i) => {
        const x = gx[i % gx.length] + 120;
        return (
          <g key={`f${i}`}>
            <Flash x={x} y={-177} t={t} at={at} s={1.2} />
            <Puff x={x + 60} y={-180} t={t} at={at} s={1.3} dir={1} />
          </g>
        );
      })}
    </g>
  );
};

/* ---------------------------------------------------------------- CANNONE ANTICO (affusto di legno, vista di profilo) */
export const OldCannon: React.FC<{x?: number; y?: number; s?: number; t?: number; aim?: number; droop?: number; rust?: boolean; fireAt?: number}> = ({x = 0, y = 0, s = 1, t = 0, aim = 0, droop = 0, rust = false, fireAt}) => {
  const recoil = fireAt !== undefined && t >= fireAt ? Math.exp(-(t - fireAt) * 6) * Math.sin(Math.min(1, (t - fireAt) * 8) * Math.PI) * -30 : 0;
  return (
    <g transform={`translate(${x + recoil * s} ${y}) scale(${s})`}>
      <g transform={`rotate(${-aim + droop} -40 -110)`}>
        <path d="M -150 -136 L 180 -128 Q 200 -112 180 -96 L -150 -88 Q -176 -112 -150 -136 Z" fill={rust ? '#7a5a42' : '#3a3e44'} stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
        {[-90, 20, 120].map((xx) => <path key={xx} d={`M ${xx} -134 L ${xx} -90`} stroke={rust ? '#5a3e2a' : '#2a2e34'} strokeWidth={10} />)}
        <circle cx={-170} cy={-112} r={14} fill={rust ? '#7a5a42' : '#3a3e44'} stroke={OUT} strokeWidth={6} />
        <ellipse cx={186} cy={-112} rx={8} ry={18} fill="#0c0c0e" />
        {rust && <path d="M -60 -120 q 20 -6 40 2 M 60 -116 q 16 8 30 0" stroke="#a8744a" strokeWidth={6} fill="none" />}
        {fireAt !== undefined && (
          <g>
            <Flash x={190} y={-112} t={t} at={fireAt} s={1} />
            <Puff x={230} y={-112} t={t} at={fireAt} s={1} dir={1} />
          </g>
        )}
      </g>
      <path d="M -120 -96 L 90 -96 L 60 -40 L -110 -40 Z" fill="#8a5a32" stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
      {[-80, 50].map((xx) => (
        <g key={xx}>
          <circle cx={xx} cy={-36} r={36} fill="#7a4e2c" stroke={OUT} strokeWidth={8} />
          <circle cx={xx} cy={-36} r={10} fill="#3a2a1e" />
          {[0, 60, 120].map((a) => <path key={a} d={`M ${xx + Math.cos((a * Math.PI) / 180) * 30} ${-36 + Math.sin((a * Math.PI) / 180) * 30} L ${xx - Math.cos((a * Math.PI) / 180) * 30} ${-36 - Math.sin((a * Math.PI) / 180) * 30}`} stroke="#5a3a22" strokeWidth={5} />)}
        </g>
      ))}
    </g>
  );
};

/* ---------------------------------------------------------------- PONTE DI UNA NAVE (primi piani) */
/** Ponte in prospettiva: tavolato che va verso l'orizzonte, parapetto, albero maestro con le cime, barili. */
export const ShipDeck: React.FC<{t: number; x0?: number; w?: number; horizon: number; floorY: number; mastX?: number; rock?: number; children?: React.ReactNode}> = ({t, x0 = -400, w = 2800, horizon, floorY, mastX = 1500, rock = 1, children}) => {
  const tilt = Math.sin(t * 1.1) * 1.4 * rock;
  return (
    <g transform={`rotate(${tilt} 960 ${floorY})`}>
      {/* parapetto lontano */}
      <path d={`M ${x0} ${horizon + 60} L ${x0 + w} ${horizon + 40} L ${x0 + w} ${horizon + 120} L ${x0} ${horizon + 140} Z`} fill="#6a4428" stroke={OUT} strokeWidth={8} />
      {Array.from({length: 26}, (_, i) => <rect key={i} x={x0 + 30 + i * (w / 26)} y={horizon + 46 - i * 0.6} width={16} height={70} fill="#4e321e" />)}
      <path d={`M ${x0} ${horizon + 60} L ${x0 + w} ${horizon + 40}`} stroke="#8a5e36" strokeWidth={22} />
      {/* tavolato */}
      <path d={`M ${x0} ${horizon + 140} L ${x0 + w} ${horizon + 120} L ${x0 + w} 1500 L ${x0} 1500 Z`} fill="#b07a48" />
      {Array.from({length: 22}, (_, i) => {
        const y = horizon + 130 + Math.pow(i / 22, 1.6) * (1500 - horizon);
        return <path key={i} d={`M ${x0} ${y} L ${x0 + w} ${y - 18}`} stroke="#7a5030" strokeWidth={2 + (i / 22) * 6} opacity={0.7} />;
      })}
      {Array.from({length: 14}, (_, i) => {
        const x = x0 + (i + 0.5) * (w / 14);
        return <path key={i} d={`M ${mix(960, x, 0.35)} ${horizon + 130} L ${mix(960, x, 1.4)} 1500`} stroke="#8a5e36" strokeWidth={3} opacity={0.4} />;
      })}
      {/* albero maestro con le cime */}
      <rect x={mastX - 34} y={-700} width={68} height={floorY + 700} fill="#8a5e36" stroke={OUT} strokeWidth={9} />
      <path d={`M ${mastX - 20} -700 L ${mastX - 20} ${floorY}`} stroke="#a8784a" strokeWidth={10} opacity={0.6} />
      {[-1, 1].map((sd) => <path key={sd} d={`M ${mastX} -600 L ${mastX + sd * 520} ${horizon + 70}`} stroke="#3a2a1e" strokeWidth={6} />)}
      {Array.from({length: 7}, (_, i) => <path key={i} d={`M ${mastX - 330 + i * 30} ${horizon + 70 - i * 90} L ${mastX + 330 - i * 30} ${horizon + 70 - i * 90}`} stroke="#3a2a1e" strokeWidth={3} opacity={0.7} />)}
      <ellipse cx={mastX} cy={floorY} rx={70} ry={16} fill="#6a4428" stroke={OUT} strokeWidth={6} />
      {children}
    </g>
  );
};

/** Barile e cassa (contrabbando). */
export const Barrel: React.FC<{x: number; y: number; s?: number; open?: number}> = ({x, y, s = 1, open = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -70 -190 Q -96 -95 -70 0 L 70 0 Q 96 -95 70 -190 Z" fill="#9a6a3a" stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
    {[-160, -30].map((yy) => <path key={yy} d={`M -84 ${yy} Q 0 ${yy + 12} 84 ${yy}`} stroke="#4a4448" strokeWidth={12} fill="none" />)}
    <ellipse cx={0} cy={-190} rx={70} ry={18} fill="#b8844e" stroke={OUT} strokeWidth={7} />
    {open > 0 && <g transform={`translate(${open * 60} ${-190 - open * 60}) rotate(${open * 40})`}><ellipse rx={70} ry={18} fill="#b8844e" stroke={OUT} strokeWidth={7} /></g>}
  </g>
);

export const Crate: React.FC<{x: number; y: number; s?: number; open?: number; label?: string; fill?: React.ReactNode}> = ({x, y, s = 1, open = 0, label, fill}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {open > 0 && fill}
    <rect x={-110} y={-170} width={220} height={170} fill="#b88654" stroke={OUT} strokeWidth={8} />
    <path d="M -110 -170 L 110 0 M 110 -170 L -110 0" stroke="#8a5e36" strokeWidth={10} />
    <rect x={-110} y={-170} width={220} height={170} fill="none" stroke={OUT} strokeWidth={8} />
    {label && <text x={0} y={-74} textAnchor="middle" fontFamily="Oswald, sans-serif" fontWeight={700} fontSize={38} fill="#3a2416" opacity={0.8}>{label}</text>}
    <g transform={`translate(-110 -170) rotate(${-open * 110})`}>
      <rect x={0} y={-22} width={220} height={22} fill="#c8965e" stroke={OUT} strokeWidth={7} />
    </g>
  </g>
);

/** Cannocchiale (in mano o appoggiato): lungo l = 1 → 260 px allungato. */
export const Spyglass: React.FC<{x: number; y: number; rot?: number; ext?: number; s?: number}> = ({x, y, rot = 0, ext = 1, s = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={0} y={-16} width={110} height={32} rx={6} fill="#6a4a2a" stroke={OUT} strokeWidth={6} />
    <rect x={100} y={-13} width={70 * ext + 10} height={26} rx={5} fill="#d4a84a" stroke={OUT} strokeWidth={6} />
    <rect x={160 * ext + 10} y={-10} width={60} height={20} rx={4} fill="#d4a84a" stroke={OUT} strokeWidth={6} />
    <ellipse cx={220 * ext + 10} cy={0} rx={6} ry={14} fill="#9fd0e0" stroke={OUT} strokeWidth={4} />
  </g>
);
