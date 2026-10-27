import React from 'react';
import {OUT} from '../../lib/Character';
import {FONT_HAND, FONT_PRINT, FONT_TITLE} from '../../lib/fonts';
import {fbm} from '../../lib/fx';
import {clamp, mix, rand, ramp} from '../../lib/kit';
import {Ear} from '../../lib/propsDumb';
import {FlagFace, WavingFlag} from '../../lib/setsSea';

/* =====================================================================
 * SCENOGRAFIE E OGGETTI della guerra dell'orecchio di Jenkins (1731–1748):
 * mappa dei Caraibi, timone, sciabola, Camera dei Comuni, sala del trono di Giorgio II, stendardo con l'orecchio.
 * ===================================================================== */

const blob = (cx: number, cy: number, pts: [number, number][], seed: number, jag = 0.06) =>
  `M ${pts.map(([x, y], i) => `${cx + x * (1 + fbm(i * 0.9, seed) * jag)} ${cy + y * (1 + fbm(i * 0.9 + 3, seed) * jag)}`).join(' L ')} Z`;

/** Carta nautica dei Caraibi (coordinate interne 1000×700): Florida, Cuba, Hispaniola, Giamaica, Yucatán.
 *  route = 0..1 rotta della nave di Jenkins dalla Giamaica verso nord; cuba = evidenzia Cuba. */
export const CaribbeanMap: React.FC<{w: number; h: number; t: number; route?: number; cuba?: number; ship?: boolean; year?: string}> = ({w, h, t, route = 0, cuba = 0, ship = true, year}) => {
  const route0: [number, number][] = [[560, 470], [500, 430], [400, 400], [300, 330], [250, 250], [290, 160], [380, 90]];
  const pt = (k: number) => {
    const f = clamp(k) * (route0.length - 1);
    const i = Math.min(route0.length - 2, Math.floor(f));
    const u = f - i;
    return [mix(route0[i][0], route0[i + 1][0], u), mix(route0[i][1], route0[i + 1][1], u)];
  };
  const [sx, sy] = pt(route);
  const [nx, ny] = pt(Math.min(1, route + 0.02));
  const ang = (Math.atan2(ny - sy, nx - sx) * 180) / Math.PI;
  return (
    <g transform={`scale(${w / 1000} ${h / 700})`}>
      <rect x={0} y={0} width={1000} height={700} rx={12} fill="#ecdcb4" stroke={OUT} strokeWidth={8} />
      <rect x={24} y={24} width={952} height={652} fill="#a9c9cc" opacity={0.6} />
      {Array.from({length: 18}, (_, i) => {
        const r = rand(i + 50);
        const x = 40 + r() * 920;
        const y = 40 + r() * 620;
        return <path key={i} d={`M ${x} ${y} q 10 -8 20 0 q 10 8 20 0`} stroke="#7aa0a8" strokeWidth={3} fill="none" opacity={0.7} />;
      })}
      {/* rosa dei venti e linee lossodromiche */}
      {Array.from({length: 8}, (_, i) => <path key={i} d={`M 820 560 L ${820 + Math.cos((i * Math.PI) / 4) * 600} ${560 + Math.sin((i * Math.PI) / 4) * 600}`} stroke="#8a6a3a" strokeWidth={1.5} opacity={0.4} />)}
      {/* terre */}
      <path d={blob(0, 0, [[24, 24], [330, 24], [300, 90], [260, 120], [270, 200], [250, 230], [230, 200], [200, 120], [140, 100], [24, 120]], 2, 0.03)} fill="#cdb27a" stroke={OUT} strokeWidth={5} />
      <path d={blob(0, 0, [[24, 380], [120, 360], [170, 420], [150, 520], [110, 600], [24, 676]], 4, 0.03)} fill="#cdb27a" stroke={OUT} strokeWidth={5} />
      <path
        d={blob(0, 0, [[250, 300], [330, 280], [430, 300], [530, 330], [620, 360], [660, 390], [600, 395], [520, 380], [420, 345], [330, 330], [260, 330]], 6, 0.02)}
        fill={cuba > 0 ? `rgb(${Math.round(mix(205, 230, cuba))},${Math.round(mix(178, 140, cuba))},${Math.round(mix(122, 80, cuba))})` : '#cdb27a'}
        stroke={OUT}
        strokeWidth={5}
      />
      <path d={blob(0, 0, [[690, 360], [780, 350], [850, 380], [830, 420], [760, 430], [700, 410]], 8, 0.04)} fill="#cdb27a" stroke={OUT} strokeWidth={5} />
      <path d={blob(0, 0, [[520, 455], [580, 450], [610, 470], [560, 485], [520, 475]], 9, 0.04)} fill="#cdb27a" stroke={OUT} strokeWidth={5} />
      {[[480, 220], [520, 250], [560, 270], [600, 300]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={14} ry={8} fill="#cdb27a" stroke={OUT} strokeWidth={3} />)}
      <text x={440} y={325} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize={34} fill="#5a3a22">Cuba</text>
      <text x={170} y={70} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize={30} fill="#5a3a22">Florida</text>
      <text x={566} y={510} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize={26} fill="#5a3a22">Jamaica</text>
      <text x={700} y={180} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize={34} fill="#3a5a6a" opacity={0.8}>Atlantic</text>
      {cuba > 0 && (
        <g opacity={cuba}>
          <path d="M 250 300 Q 440 240 660 380" stroke="#c0303a" strokeWidth={6} fill="none" strokeDasharray={`${cuba * 600} 600`} />
          <text x={430} y={250} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={30} fill="#a8202a" letterSpacing={3}>SPANISH</text>
        </g>
      )}
      {/* rotta tratteggiata e la navicella */}
      {route > 0 && <path d={`M ${route0.map(([x, y]) => `${x} ${y}`).join(' L ')}`} stroke="#3a2416" strokeWidth={5} fill="none" strokeDasharray="14 10" strokeDashoffset={-t * 30} opacity={0.8} />}
      {ship && route > 0 && (
        <g transform={`translate(${sx} ${sy}) rotate(${ang + 90}) scale(0.7)`}>
          <path d="M 0 -40 Q 22 -10 18 30 L -18 30 Q -22 -10 0 -40 Z" fill="#8a5a32" stroke={OUT} strokeWidth={5} />
          <rect x={-3} y={-30} width={6} height={50} fill="#3a2416" />
          <path d="M -22 -14 Q 0 -4 22 -14 L 18 8 Q 0 14 -18 8 Z" fill="#f2ead6" stroke={OUT} strokeWidth={4} />
        </g>
      )}
      {year && <text x={880} y={90} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={70} fill="#8a2a24" opacity={0.85}>{year}</text>}
      <rect x={0} y={0} width={1000} height={700} rx={12} fill="none" stroke="#a8844a" strokeWidth={26} opacity={0.35} />
    </g>
  );
};

/** Timone di legno (raggi e maniglie). rot in gradi. */
export const ShipWheel: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-40} y={0} width={80} height={330} fill="#7a5030" stroke={OUT} strokeWidth={8} />
    <g transform={`rotate(${rot})`}>
      {Array.from({length: 8}, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return (
          <g key={i}>
            <path d={`M 0 0 L ${Math.cos(a) * 230} ${Math.sin(a) * 230}`} stroke={OUT} strokeWidth={28} strokeLinecap="round" />
            <path d={`M 0 0 L ${Math.cos(a) * 230} ${Math.sin(a) * 230}`} stroke="#a8784a" strokeWidth={16} strokeLinecap="round" />
          </g>
        );
      })}
      <circle r={160} fill="none" stroke={OUT} strokeWidth={40} />
      <circle r={160} fill="none" stroke="#9a6a3a" strokeWidth={26} />
      <circle r={48} fill="#b8844e" stroke={OUT} strokeWidth={8} />
      <circle r={16} fill="#d4b45a" />
    </g>
  </g>
);

/** Sciabola: drawn = 0..1 quanto è uscita dal fodero (impugnatura nell'origine, lama verso +x). gleam = lampo sulla lama. */
export const Saber: React.FC<{x: number; y: number; rot?: number; s?: number; drawn?: number; gleam?: number; sheath?: boolean}> = ({x, y, rot = 0, s = 1, drawn = 1, gleam = 0, sheath = false}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {sheath && <path d="M 0 -14 L 380 -10 Q 400 0 380 10 L 0 14 Z" fill="#3a2416" stroke={OUT} strokeWidth={6} />}
    <g transform={`translate(${(drawn - 1) * 380} 0)`}>
      <path d="M 30 -10 L 400 -14 Q 450 -6 460 4 Q 420 10 400 10 L 30 10 Z" fill="#e8ecef" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
      <path d="M 40 -3 L 400 -6" stroke="#ffffff" strokeWidth={4} />
      {gleam > 0 && (
        <g transform={`translate(${120 + gleam * 300} -4)`} opacity={Math.sin(gleam * Math.PI)}>
          <path d="M 0 -40 L 8 -8 L 40 0 L 8 8 L 0 40 L -8 8 L -40 0 L -8 -8 Z" fill="#ffffff" />
        </g>
      )}
      <path d="M 0 -40 Q 40 -50 34 0 Q 40 50 0 40" fill="none" stroke="#d4a84a" strokeWidth={12} strokeLinecap="round" />
      <rect x={-70} y={-12} width={74} height={24} rx={8} fill="#5a3a22" stroke={OUT} strokeWidth={6} />
      <circle cx={-74} cy={0} r={14} fill="#d4a84a" stroke={OUT} strokeWidth={5} />
    </g>
  </g>
);

/** Arco bianco del fendente (per una frazione di secondo). */
export const Swoosh: React.FC<{cx: number; cy: number; r: number; k: number; a0?: number; a1?: number}> = ({cx, cy, r, k, a0 = -150, a1 = 30}) => {
  if (k <= 0 || k >= 1) return null;
  const a = mix(a0, a1, ramp(k, 0, 0.6, 'power2.out'));
  const b = mix(a0, a1, ramp(k, 0.3, 1, 'power2.out'));
  const P = (d: number) => [cx + Math.cos((d * Math.PI) / 180) * r, cy + Math.sin((d * Math.PI) / 180) * r];
  const [x0, y0] = P(b);
  const [x1, y1] = P(a);
  return <path d={`M ${x0} ${y0} A ${r} ${r} 0 0 1 ${x1} ${y1}`} stroke="#ffffff" strokeWidth={34} fill="none" strokeLinecap="round" opacity={0.85} />;
};

/* ---------------------------------------------------------------- CAMERA DEI COMUNI (1738) */
/** Sala dei Comuni: boiserie, finestre gotiche, seggio dello Speaker, banchi verdi su due lati (in prospettiva).
 *  benchL/benchR = deputati seduti dietro i banchi (coordinate del mondo), mid = davanti (Jenkins al centro). */
export const Commons: React.FC<{t: number; back?: React.ReactNode; benchL?: React.ReactNode; benchR?: React.ReactNode; mid?: React.ReactNode; light?: number}> = ({t, back, benchL, benchR, mid, light = 0}) => (
  <g>
    <rect x={-800} y={-700} width={3600} height={2300} fill="#4a3020" />
    {/* boiserie e finestre */}
    {Array.from({length: 7}, (_, i) => (
      <g key={i} transform={`translate(${-300 + i * 420} 0)`}>
        <rect x={-150} y={-120} width={300} height={480} fill="#5a3a24" stroke="#2e1c10" strokeWidth={8} />
        <path d="M -110 330 L -110 -20 Q 0 -150 110 -20 L 110 330 Z" fill="#b8c8d0" stroke="#2e1c10" strokeWidth={10} />
        <path d="M 0 -90 L 0 330 M -110 120 L 110 120" stroke="#2e1c10" strokeWidth={8} />
        <path d="M -90 300 L -90 0 Q 0 -110 30 -60" stroke="#ffffff" strokeWidth={12} opacity={0.3} fill="none" />
      </g>
    ))}
    <rect x={-800} y={360} width={3600} height={300} fill="#5a3a24" />
    {Array.from({length: 30}, (_, i) => <rect key={i} x={-780 + i * 120} y={380} width={96} height={240} rx={6} fill="none" stroke="#3a2416" strokeWidth={6} />)}
    {/* fasci di luce dalle finestre */}
    {Array.from({length: 7}, (_, i) => <path key={`l${i}`} d={`M ${-410 + i * 420} 330 L ${-190 + i * 420} 330 L ${60 + i * 420} 1200 L ${-260 + i * 420} 1200 Z`} fill="#fff0c8" opacity={0.06 + light * 0.06} />)}
    {/* seggio dello Speaker */}
    <g transform="translate(960 600)">
      <path d="M -150 0 L -150 -420 Q 0 -560 150 -420 L 150 0 Z" fill="#3a2414" stroke={OUT} strokeWidth={10} />
      <path d="M -120 -40 L -120 -380 Q 0 -490 120 -380 L 120 -40 Z" fill="#2f5a3e" stroke={OUT} strokeWidth={8} />
      <path d="M 0 -560 L -30 -620 L 0 -680 L 30 -620 Z" fill="#c9a24a" stroke={OUT} strokeWidth={6} />
      <path d="M -170 -440 Q 0 -590 170 -440" stroke="#c9a24a" strokeWidth={14} fill="none" />
    </g>
    {back}
    {/* il tavolo del cancelliere con la mazza */}
    <g transform="translate(960 760)">
      <path d="M -260 0 L 260 0 L 300 90 L -300 90 Z" fill="#2f5a3e" stroke={OUT} strokeWidth={8} />
      <rect x={-300} y={90} width={600} height={70} fill="#5a3a24" stroke={OUT} strokeWidth={8} />
      <path d="M -180 -10 L 180 -20" stroke="#d4a84a" strokeWidth={18} strokeLinecap="round" />
      <circle cx={190} cy={-20} r={26} fill="#d4a84a" stroke={OUT} strokeWidth={6} />
    </g>
    {/* banchi di sinistra (in prospettiva verso il centro) */}
    {[0, 1].map((k) => (
      <g key={`L${k}`}>
        <path d={`M -700 ${650 + k * 180} L 640 ${700 + k * 120} L 640 ${770 + k * 120} L -700 ${760 + k * 180} Z`} fill="#2f6a46" stroke={OUT} strokeWidth={8} />
      </g>
    ))}
    {benchL}
    {[0, 1].map((k) => (
      <path key={`Lf${k}`} d={`M -700 ${760 + k * 180} L 640 ${770 + k * 120} L 640 ${860 + k * 120} L -700 ${900 + k * 180} Z`} fill="#5a3a24" stroke={OUT} strokeWidth={8} />
    ))}
    {/* banchi di destra */}
    {[0, 1].map((k) => (
      <path key={`R${k}`} d={`M 2620 ${650 + k * 180} L 1280 ${700 + k * 120} L 1280 ${770 + k * 120} L 2620 ${760 + k * 180} Z`} fill="#2f6a46" stroke={OUT} strokeWidth={8} />
    ))}
    {benchR}
    {[0, 1].map((k) => (
      <path key={`Rf${k}`} d={`M 2620 ${760 + k * 180} L 1280 ${770 + k * 120} L 1280 ${860 + k * 120} L 2620 ${900 + k * 180} Z`} fill="#5a3a24" stroke={OUT} strokeWidth={8} />
    ))}
    {/* pavimento */}
    <path d="M 640 990 L 1280 990 L 1700 1600 L 220 1600 Z" fill="#7a5a3a" />
    <path d="M 640 990 L 1280 990 L 1700 1600 L 220 1600 Z" fill="#2f5a3e" opacity={0.5} />
    {mid}
    {Array.from({length: 16}, (_, i) => {
      const r = rand(i + 4);
      return <circle key={`d${i}`} cx={-200 + r() * 2400} cy={(r() * 800 + t * 14) % 900} r={2 + r() * 3} fill="#fff1c4" opacity={0.35} />;
    })}
  </g>
);

/** Una fila di deputati seduti dietro un banco: x0..x1 lungo la riga, y alla base del busto, scala che diminuisce verso il centro. */
export const MPRow: React.FC<{x0: number; x1: number; y0: number; y1: number; s0: number; s1: number; n: number; render: (i: number, x: number, y: number, s: number) => React.ReactNode}> = ({x0, x1, y0, y1, s0, s1, n, render}) => (
  <g>{Array.from({length: n}, (_, i) => {
    const k = n === 1 ? 0 : i / (n - 1);
    return <React.Fragment key={i}>{render(i, mix(x0, x1, k), mix(y0, y1, k), mix(s0, s1, k))}</React.Fragment>;
  })}</g>
);

/* ---------------------------------------------------------------- SALA DEL TRONO DI GIORGIO II */
export const RoyalRoom: React.FC<{t: number; children?: React.ReactNode}> = ({t, children}) => (
  <g>
    <rect x={-800} y={-700} width={3600} height={2300} fill="#6a1a1e" />
    {Array.from({length: 28}, (_, i) => <path key={i} d={`M ${-800 + i * 130} -700 Q ${-770 + i * 130} 400 ${-800 + i * 130} 1600`} stroke={i % 2 ? '#5a1418' : '#7e2428'} strokeWidth={50} fill="none" opacity={0.6} />)}
    {/* baldacchino */}
    <path d="M 560 -40 L 1360 -40 L 1300 120 Q 960 200 620 120 Z" fill="#8e1b1b" stroke={OUT} strokeWidth={10} />
    <path d="M 560 -40 L 1360 -40" stroke="#c9a24a" strokeWidth={20} />
    {Array.from({length: 9}, (_, i) => <path key={i} d={`M ${640 + i * 80} 120 l 20 40 l 20 -40`} fill="#c9a24a" stroke={OUT} strokeWidth={3} />)}
    {/* monogramma GR e corona */}
    <g transform="translate(960 280)">
      <circle r={120} fill="#5a1418" stroke="#c9a24a" strokeWidth={10} />
      <text x={0} y={40} textAnchor="middle" fontFamily="Special Elite, serif" fontSize={120} fill="#e2b84a">GR</text>
      <path d="M -70 -110 L -80 -170 L -40 -140 L 0 -190 L 40 -140 L 80 -170 L 70 -110 Z" fill="#e2b84a" stroke={OUT} strokeWidth={6} />
    </g>
    {/* trono */}
    <path d="M 760 1000 L 760 480 Q 960 380 1160 480 L 1160 1000 Z" fill="#a32a1f" stroke={OUT} strokeWidth={10} />
    <path d="M 740 500 Q 960 360 1180 500" fill="none" stroke="#e2b84a" strokeWidth={22} />
    <rect x={720} y={760} width={480} height={80} rx={14} fill="#e2b84a" stroke={OUT} strokeWidth={9} />
    {children}
    <rect x={-800} y={1000} width={3600} height={600} fill="#4a1014" />
    <path d="M 760 1000 L 1160 1000 L 1360 1600 L 560 1600 Z" fill="#a32a1f" opacity={0.85} />
    {Array.from({length: 10}, (_, i) => {
      const r = rand(i + 9);
      return <circle key={i} cx={300 + r() * 1400} cy={(r() * 900 + t * 10) % 1000} r={2 + r() * 2} fill="#fff1c4" opacity={0.3} />;
    })}
  </g>
);

/** Stendardo militare con un orecchio gigante ricamato (la guerra prende il nome da una parte del corpo). */
export const EarBanner: React.FC<{t: number; unfurl?: number}> = ({t, unfurl = 1}) => {
  const k = ramp(unfurl, 0, 1, 'back.out(1.4)');
  const wav = (x: number) => Math.sin(x * 0.012 - t * 5) * 14;
  return (
    <g>
      <rect x={-14} y={-60} width={28} height={760} fill="#6a4a2e" stroke={OUT} strokeWidth={7} />
      <circle cx={0} cy={-70} r={22} fill="#e2b84a" stroke={OUT} strokeWidth={6} />
      <g transform={`scale(${k} 1)`}>
        <path d={`M 0 0 L 520 ${wav(520)} L 560 ${150 + wav(560)} L 520 ${300 + wav(520)} L 0 300 Z`} fill="#c8202f" stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
        <g transform="translate(26 26) scale(0.3)"><FlagFace kind="union" w={420} h={260} /></g>
        <Ear x={300} y={160} s={1.5} rot={8} />
        <text x={300} y={290} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={30} fill="#fbf6ea" letterSpacing={6}>FOR THE EAR!</text>
      </g>
    </g>
  );
};

/** Lavagna col punteggio (gesso). */
export const ScoreBoard: React.FC<{left: string; right: string; a: string; b: string; p?: number}> = ({left, right, a, b, p = 1}) => (
  <g>
    <rect x={-360} y={-220} width={720} height={420} rx={14} fill="#2f3a32" stroke="#7a5030" strokeWidth={26} />
    <text x={-180} y={-110} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize={56} fill="#f4f1ea">{left}</text>
    <text x={180} y={-110} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize={56} fill="#f4f1ea">{right}</text>
    <path d="M 0 -170 L 0 150" stroke="#f4f1ea" strokeWidth={5} opacity={0.6} />
    <text x={-180} y={90} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize={190} fill="#f4f1ea" opacity={clamp(p * 2)}>{a}</text>
    <text x={180} y={90} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize={190} fill="#f4f1ea" opacity={clamp(p * 2 - 0.5)}>{b}</text>
  </g>
);

export const _flag = WavingFlag;
