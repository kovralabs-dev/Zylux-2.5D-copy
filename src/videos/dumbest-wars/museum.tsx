import React from 'react';
import {OUT} from '../../lib/Character';
import {Bicorne} from '../../lib/CastWW2';
import {Emu} from '../../lib/Emu';
import {FONT_PRINT, FONT_TITLE} from '../../lib/fonts';
import {clamp, mix, rand, ramp} from '../../lib/kit';
import {Pig} from '../../lib/Animals';
import {BigClock, EarJar, Plaque, WoodBucket} from '../../lib/propsDumb';
import {Rabbit} from '../../lib/Rabbit';

/* =====================================================================
 * IL MUSEO DELLE GUERRE STUPIDE: una parete con sei quadri dorati (uno per guerra) che si animano quando la camera
 * ci arriva sopra. Usato nell'apertura ("A war over a bucket…") e nel riepilogo finale ("So there you have it").
 * Coordinate del mondo: parete da x -600 a 6400, pavimento a y 1000, quadri centrati a y 430.
 * ===================================================================== */

export const PAINT_X = [600, 1550, 2500, 3450, 4400, 5350];
export const PAINT_Y = 430;
const PW = 600;
const PH = 440;
export type PaintKind = 'ear' | 'bucket' | 'clock' | 'pig' | 'emu' | 'bunny';
export const PAINTS: {kind: PaintKind; title: string; sub: string}[] = [
  {kind: 'ear', title: "JENKINS' EAR", sub: 'Britain vs Spain · 1739'},
  {kind: 'bucket', title: 'THE BUCKET', sub: 'Modena vs Bologna · 1325'},
  {kind: 'clock', title: '38 MINUTES', sub: 'Britain vs Zanzibar · 1896'},
  {kind: 'pig', title: 'THE PIG', sub: 'USA vs Britain · 1859'},
  {kind: 'emu', title: 'THE EMUS', sub: 'Australia vs birds · 1932'},
  {kind: 'bunny', title: 'THE BUNNIES', sub: 'Napoleon vs rabbits · 1807'},
];

/** Contenuto del quadro (600×440, origine in alto a sinistra). live = 0..1 il quadro si anima; poke = l'emù sporge dalla cornice. */
const PaintingArt: React.FC<{kind: PaintKind; t: number; live: number; clockM?: number; gone?: number}> = ({kind, t, live, clockM, gone = 0}) => {
  const tt = t * live;
  switch (kind) {
    case 'ear':
      return (
        <g>
          <rect width={PW} height={PH} fill="#4a2a2a" />
          <circle cx={300} cy={180} r={220} fill="#f3d9a0" opacity={0.25} />
          <rect x={160} y={360} width={280} height={80} fill="#6a2a2a" stroke={OUT} strokeWidth={5} />
          <EarJar x={300} y={370} s={0.95} t={tt + 0.3} label="" />
        </g>
      );
    case 'bucket':
      return (
        <g>
          <rect width={PW} height={PH} fill="#6e8fb0" />
          <rect y={300} width={PW} height={140} fill="#7a8a52" />
          {/* le torri di Modena in lontananza */}
          <path d="M 40 300 L 40 200 L 90 200 L 90 300 M 470 300 L 470 120 L 500 90 L 530 120 L 530 300" fill="#c9b48a" stroke={OUT} strokeWidth={5} />
          <WoodBucket x={300} y={230} s={1.1} rot={Math.sin(tt * 3) * 14 * live} rope={140} />
        </g>
      );
    case 'clock':
      return (
        <g>
          <rect width={PW} height={PH} fill="#2f6f8e" />
          <rect y={330} width={PW} height={110} fill="#1f4f6a" />
          <BigClock x={300} y={210} r={150} h={9} m={clockM ?? 38} />
        </g>
      );
    case 'pig':
      return (
        <g>
          <rect width={PW} height={PH} fill="#9cc2d6" />
          <path d="M 0 250 L 120 140 L 220 250 Z M 360 250 L 470 120 L 600 250 Z" fill="#6f9a7c" />
          <rect y={250} width={PW} height={190} fill="#c9b46a" />
          <g transform={`translate(270 410) scale(0.95)`}>
            <Pig fur="black" expr={live > 0.5 ? 'happy' : 'neutral'} chew={live} t={t} phase={undefined} />
          </g>
        </g>
      );
    case 'emu':
      return (
        <g>
          <rect width={PW} height={PH} fill="#e9b97a" />
          <rect y={320} width={PW} height={120} fill="#c98a5a" />
          {gone < 0.3 && (
            <g transform="translate(300 420) scale(0.42)">
              <Emu t={t} expr={live > 0.5 ? 'sly' : 'neutral'} seed={4} shadow={false} />
            </g>
          )}
          {gone >= 0.3 && <path d="M 230 400 q 20 -10 40 0 M 330 410 q 20 -10 40 0" stroke="#8a5a3a" strokeWidth={6} fill="none" />}
        </g>
      );
    case 'bunny':
      return (
        <g>
          <rect width={PW} height={PH} fill="#a8c47a" />
          <rect y={330} width={PW} height={110} fill="#7aa452" />
          <g transform="translate(300 400) scale(0.72)">
            <Rabbit t={t} view="front" expr={live > 0.5 ? 'happy' : 'neutral'} fur="white" seed={3} shadow={false} earPerk={live} />
          </g>
          <g transform={`translate(300 ${215 - Math.abs(Math.sin(tt * 4)) * 10 * live}) scale(0.32)`}>
            <Bicorne />
          </g>
        </g>
      );
  }
};

export const Painting: React.FC<{i: number; t: number; live?: number; light?: number; poke?: number; clockM?: number}> = ({i, t, live = 0, light = 0, poke = 0, clockM}) => {
  const x = PAINT_X[i] - PW / 2;
  const y = PAINT_Y - PH / 2;
  const p = PAINTS[i];
  return (
    <g>
      {/* lampada da quadro e cono di luce */}
      <path d={`M ${PAINT_X[i] - 140} ${y - 120} L ${PAINT_X[i] + 140} ${y - 120} L ${PAINT_X[i] + 420} ${y + PH + 160} L ${PAINT_X[i] - 420} ${y + PH + 160} Z`} fill="#ffe7b0" opacity={0.1 + 0.18 * light} />
      <rect x={PAINT_X[i] - 150} y={y - 140} width={300} height={30} rx={14} fill="#c9a24a" stroke={OUT} strokeWidth={6} />
      <path d={`M ${PAINT_X[i]} ${y - 110} L ${PAINT_X[i]} ${y - 86}`} stroke="#8a6a1e" strokeWidth={10} />
      {/* ombra e cornice dorata */}
      <rect x={x - 50} y={y - 34} width={PW + 100} height={PH + 100} fill="#000" opacity={0.3} />
      <defs>
        <clipPath id={`pc${i}`}>
          <rect x={x} y={y} width={PW} height={PH} />
        </clipPath>
        <linearGradient id={`gf${i}`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#f6d36a" />
          <stop offset="50%" stopColor="#c9962c" />
          <stop offset="100%" stopColor="#8a5f16" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#pc${i})`}>
        <g transform={`translate(${x} ${y})`}>
          <PaintingArt kind={p.kind} t={t} live={live} clockM={clockM} gone={poke} />
        </g>
        {/* velatura da quadro antico */}
        <rect x={x} y={y} width={PW} height={PH} fill="#5a3a12" opacity={0.18 * (1 - live)} />
      </g>
      <path fillRule="evenodd" d={`M ${x - 56} ${y - 56} H ${x + PW + 56} V ${y + PH + 56} H ${x - 56} Z M ${x} ${y} V ${y + PH} H ${x + PW} V ${y} Z`} fill={`url(#gf${i})`} stroke={OUT} strokeWidth={9} />
      <rect x={x - 28} y={y - 28} width={PW + 56} height={PH + 56} fill="none" stroke="#8a5f16" strokeWidth={7} />
      {[[x - 56, y - 56], [x + PW + 56, y - 56], [x - 56, y + PH + 56], [x + PW + 56, y + PH + 56]].map(([cx, cy], k) => (
        <circle key={k} cx={cx} cy={cy} r={34} fill={`url(#gf${i})`} stroke={OUT} strokeWidth={7} />
      ))}
      {/* l'emù sporge dalla cornice e becca */}
      {p.kind === 'emu' && poke > 0 && (
        <g transform={`translate(${x + PW - 60 + poke * 70} ${y + PH + 40})`}>
          <g transform={`rotate(${-8 + Math.sin(t * 7) * 3 * poke})`}>
            <g transform={`scale(${0.62 * poke})`}>
              <Emu t={t} expr="smug" head="front" seed={4} shadow={false} look={-0.6} />
            </g>
          </g>
        </g>
      )}
      <Plaque x={PAINT_X[i]} y={y + PH + 130} w={430} text={p.title} sub={p.sub} />
    </g>
  );
};

/** Parete del museo (carta da parati damascata, boiserie, pavimento lucido) con i sei quadri. */
export const MuseumWall: React.FC<{t: number; live?: number[]; light?: number[]; poke?: number; clockM?: number; sign?: number}> = ({t, live = [], light = [], poke = 0, clockM, sign = 1}) => {
  const r = rand(9);
  return (
    <g>
      <rect x={-1400} y={-700} width={8800} height={1700} fill="#6a1f22" />
      {Array.from({length: 70}, (_, i) =>
        Array.from({length: 7}, (_, j) => (
          <path key={`${i}-${j}`} d={`M ${-1400 + i * 130 + (j % 2) * 65} ${-640 + j * 190} q 20 -40 0 -70 q -20 30 0 70 q 30 -10 40 -40 q -40 0 -40 40 q -30 -10 -40 -40 q 40 0 40 40`} fill="none" stroke="#7d2a2c" strokeWidth={5} opacity={0.8} />
        )),
      )}
      <rect x={-1400} y={760} width={8800} height={240} fill="#5a3a22" />
      {Array.from({length: 46}, (_, i) => <rect key={i} x={-1400 + i * 190 + 20} y={790} width={150} height={170} rx={6} fill="none" stroke="#3e2614" strokeWidth={6} />)}
      <rect x={-1400} y={750} width={8800} height={24} fill="#7a5432" stroke={OUT} strokeWidth={5} />
      <rect x={-1400} y={-720} width={8800} height={60} fill="#4a1416" />
      <rect x={-1400} y={1000} width={8800} height={700} fill="#7a4a28" />
      {Array.from({length: 30}, (_, i) => <path key={`f${i}`} d={`M ${-1400 + i * 300} 1000 L ${-1700 + i * 300 - 600} 1700`} stroke="#5e3820" strokeWidth={6} opacity={0.6} />)}
      <rect x={-1400} y={1000} width={8800} height={700} fill="#fff1d0" opacity={0.06} />
      {/* insegna della sala */}
      {sign > 0 && (
        <g transform="translate(-260 360)">
          <rect x={-260} y={-210} width={520} height={420} rx={20} fill="#2a1a12" stroke="#c9a24a" strokeWidth={14} />
          <text x={0} y={-90} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={56} fill="#c9a24a" letterSpacing={6}>HALL OF</text>
          <text x={0} y={30} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={110} fill="#f2c14e">DUMB</text>
          <text x={0} y={140} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={110} fill="#f2c14e">WARS</text>
        </g>
      )}
      {PAINT_X.map((_, i) => (
        <Painting key={i} i={i} t={t} live={live[i] ?? 0} light={light[i] ?? 0} poke={i === 4 ? poke : 0} clockM={i === 2 ? clockM : undefined} />
      ))}
      {/* polvere nella luce */}
      {Array.from({length: 30}, (_, i) => {
        const x = -400 + r() * 6400;
        const y = 100 + ((r() * 700 + t * 12 * (0.5 + r())) % 700);
        return <circle key={`d${i}`} cx={x} cy={y} r={2 + r() * 3} fill="#fff1c4" opacity={0.3 + 0.3 * Math.sin(t * 2 + i)} />;
      })}
    </g>
  );
};

/** Colonnine con il cordone di velluto (primo piano del museo). */
export const VelvetRope: React.FC<{x0: number; x1: number; y: number; t: number}> = ({x0, x1, y, t}) => {
  const n = Math.max(1, Math.round((x1 - x0) / 700));
  return (
    <g>
      {Array.from({length: n}, (_, i) => {
        const a = mix(x0, x1, i / n);
        const b = mix(x0, x1, (i + 1) / n);
        return <path key={i} d={`M ${a} ${y - 230} Q ${(a + b) / 2} ${y - 120 + Math.sin(t + i) * 6} ${b} ${y - 230}`} stroke="#8e1f1f" strokeWidth={26} fill="none" />;
      })}
      {Array.from({length: n + 1}, (_, i) => {
        const x = mix(x0, x1, i / n);
        return (
          <g key={`p${i}`}>
            <rect x={x - 16} y={y - 250} width={32} height={250} fill="#c9a24a" stroke={OUT} strokeWidth={6} />
            <circle cx={x} cy={y - 260} r={26} fill="#e2b84a" stroke={OUT} strokeWidth={6} />
            <ellipse cx={x} cy={y} rx={70} ry={18} fill="#c9a24a" stroke={OUT} strokeWidth={6} />
          </g>
        );
      })}
    </g>
  );
};

export const paintLive = (t: number, on: number, off = Infinity) => clamp(Math.min(ramp(t, on, on + 0.4), 1 - ramp(t, off, off + 0.4)));
