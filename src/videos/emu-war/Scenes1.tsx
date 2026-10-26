import React from 'react';
import {OUT} from '../../lib/Character';
import {emuFootfalls, emuX, FootDust} from '../../lib/Emu';
import {Glint, Zoomlines, fbm} from '../../lib/fx';
import {Cam, blinkAt, camAt, clamp, mix, ramp} from '../../lib/kit';
import {NamePlate} from '../../lib/propsSpy';
import {AmmoCrate, ArmyTruck, Fence, LewisGun, Mailbox, Push, WheatField} from '../../lib/setsOutback';
import {Emu2, FLOOR, Shot2D, Who2, fieldLayers, flick, headTurn, hop, land, spring, wob} from './common';
import {C, S} from './cues';

/* =====================================================================
 * INQUADRATURE 2.5D (1ª parte) di "The Emu War": dall'aggancio fino al binocolo di Meredith.
 * Luce marchio: il sole basso dell'ora d'oro con i raggi nella polvere. Scritte nel mondo: cassa "1932",
 * cassetta delle lettere "W.A.", targa d'ottone sul camion, casse "10,000 ROUNDS".
 * ===================================================================== */

const bump = (t: number, a: number, b: number, d = 0.12) => ramp(t, a, a + d, 'power2.out') * (1 - ramp(t, b - d, b, 'power2.in'));

/* ---------------------------------------------------------------- 1 · "IN 1932, AUSTRALIA WENT TO WAR AGAINST BIRDS…"
 * L'artigliere dietro la mitragliatrice nel grano all'ora d'oro. Usata anche dal LOOP (t negativo: arriva camminando). */
const openCam = (t: number): Cam =>
  camAt(t, [
    [-1.2, {x: 470, y: 900, z: 1.0}],
    [0, {x: 480, y: 900, z: 1.01}, 'none'],
    [C.war, {x: 500, y: 885, z: 1.07}, 'sine.inOut'],
    [S.birds, {x: 520, y: 875, z: 1.1}, 'sine.inOut'],
  ]);

export const OpenScene: React.FC<{t: number; id?: string}> = ({t, id = 'open'}) => {
  const f = 0.9;
  const stopAt = -0.25;
  const gx = 360 + (t < stopAt ? -stepXw(stopAt - t, f) : 0);
  const walking = t < stopAt;
  const settle = wob(t, stopAt, 1, 2.6, 7);
  // tira la leva d'armamento su "war": anticipazione indietro, poi scatto in avanti
  const grab = t < C.war - 0.16 ? 0 : t < C.war ? -ramp(t, C.war - 0.16, C.war, 'power2.out') : spring(t, C.war, 0.3, 2.6);
  const armR = walking ? 0 : t < C.war - 0.16 ? 12 : mix(-24, 78, grab < 0 ? 0 : grab) + (grab < 0 ? grab * 30 : 0);
  const tip = bump(t, C.australia - 0.05, C.australia + 0.6);
  const look = flick(t, [[-9, 0.8], [0.25, 0.9], [1.05, 0.2], [1.8, 0.9], [C.against + 0.25, 0.7]]);
  const expr = t < C.war - 0.05 ? 'annoyed' : 'angry';
  const kick = wob(t, C.war, 1, 5, 7);
  const rustle = ramp(t, C.against - 0.1, C.against + 0.2) * (0.6 + 0.4 * Math.sin(t * 22));
  const push: Push[] = [{x: 930 + Math.sin(t * 9) * 26, y: 1180, r: 120, k: rustle}];
  return (
    <Shot2D
      id={id}
      t={t}
      camFn={openCam}
      bg="#f2a24e"
      layers={fieldLayers({
        t,
        push,
        y1: 1320,
        rows: 5,
        mid: (
          <g>
            <g transform={`translate(190 1405)`}>
              <AmmoCrate label="1932" sub="LEWIS .303" w={270} h={160} squash={wob(t, C.in1932, 0.5, 4, 8)} />
            </g>
            <g transform={`translate(${630 + kick * -8} 1340)`}>
              <LewisGun t={t} s={1} aim={2 + kick * 2} />
            </g>
            <Who2
              who="gunner" x={gx} y={FLOOR} s={0.95} expr={walking ? 'neutral' : expr} side={1} walk={walking ? stepPh(t, f) : undefined}
              look={look} armR={armR} armL={tip * 150} t={t} sq={settle * 0.4} seed={3}
            />
            {tip > 0.6 && <Glint x={gx - 120} y={548} t={t} at={C.australia + 0.1} d={0.45} s={1.2} />}
          </g>
        ),
        front: <WheatField t={t} y0={1500} y1={2060} rows={3} seed={4} push={push} />,
        fg: false,
      })}
    />
  );
};
/* camminata laterale dei personaggi (stesso passo di Character: STRIDE 150) */
const stepXw = (sec: number, f: number) => sec * 2 * 150 * f * 0.95;
const stepPh = (sec: number, f: number) => sec * Math.PI * 2 * f;

/* ---------------------------------------------------------------- 2 · "…BIRDS" (un emù spunta dal grano davanti alla canna) */
export const BirdsScene: React.FC<{t: number}> = ({t}) => {
  const rise = spring(t, C.birds + 0.02, 0.45, 1.6);
  const turn = headTurn(t, C.birds + 0.62, true);
  const cam = (tt: number): Cam => ({x: 690 + (tt - S.birds) * 12, y: 905, z: 1.55});
  return (
    <Shot2D
      id="birds"
      t={t}
      camFn={cam}
      bg="#f2a24e"
      layers={fieldLayers({
        t,
        y1: 1460,
        rows: 4,
        push: [{x: 1010, y: 1400, r: 140, k: rise}],
        mid: (
          <g>
            <Emu2
              x={1010} y={1480} s={1.2} dir={-1} dy={mix(760, 250, rise)} t={t} expr={turn.head === 'front' ? 'sly' : 'curious'} neck={14} look={turn.head === 'front' ? 0 : 0.6}
              head={turn.head} turn={turn.turn} blink={blinkAt(t, 5) || (t > C.birds + 0.4 && t < C.birds + 0.47)} seed={4}
            />
            <g transform="translate(200 1250)">
              <LewisGun t={t} s={1.5} aim={1} />
            </g>
          </g>
        ),
        front: <WheatField t={t} y0={1380} y1={1760} rows={2} seed={8} push={[{x: 1010, y: 1400, r: 160, k: rise}]} />,
        fg: false,
      })}
    />
  );
};

/* ---------------------------------------------------------------- 3 · "…AND LOST." La mandria passa di corsa, un emù ruba il cappello */
const RUN_F = 2.4;
const THIEF = {x0: -722, y: 1250, s: 0.8};
const thiefX = (t: number) => THIEF.x0 + emuX(t - S.lost, RUN_F, 'run', THIEF.s);
export const LostScene: React.FC<{t: number}> = ({t}) => {
  const tt = t - S.lost;
  const herd = [
    {x0: -200, y: 1080, s: 0.45, ph: 0.1},
    {x0: -480, y: 1100, s: 0.42, ph: 0.6},
    {x0: -760, y: 1070, s: 0.44, ph: 0.3},
    {x0: -300, y: 1230, s: 0.72, ph: 0.8},
    {x0: -1500, y: 1590, s: 1.2, ph: 0.45},
  ];
  const hatOff = t >= C.lost;
  const catchT = C.lost + 0.34;
  const hu = clamp((t - C.lost) / (catchT - C.lost));
  const thiefHead = {x: thiefX(Math.min(t, catchT)) + 135, y: THIEF.y - 470};
  const hat = {x: mix(540, thiefHead.x, hu), y: mix(470, thiefHead.y, hu) - Math.sin(Math.PI * hu) * 260, r: hu * 540};
  const push: Push[] = [...herd.map((h) => ({x: h.x0 + emuX(tt, RUN_F, 'run', h.s), y: h.y, r: 130})), {x: thiefX(t), y: THIEF.y, r: 140}];
  return (
    <Shot2D
      id="lost"
      t={t}
      camFn={() => ({x: 540, y: 880, z: 1.04})}
      bg="#f2a24e"
      layers={fieldLayers({
        t,
        y1: 1330,
        rows: 5,
        push,
        mid: (
          <g>
            {herd.slice(0, 3).map((h, i) => (
              <Emu2 key={i} x={h.x0 + emuX(tt, RUN_F, 'run', h.s)} y={h.y} s={h.s} t={t} gait="run" phase={h.ph + tt * RUN_F} expr="happy" seed={i + 11} />
            ))}
            <Emu2 x={herd[3].x0 + emuX(tt, RUN_F, 'run', herd[3].s)} y={herd[3].y} s={herd[3].s} t={t} gait="run" phase={0.8 + tt * RUN_F} expr="smug" seed={14} />
            <Who2
              who={hatOff ? 'gunnerBare' : 'gunner'} x={540} y={FLOOR + 20} s={0.95} expr={t < C.lost - 0.1 ? 'worried' : 'surprised'} look={flick(t, [[0, -0.6], [C.lost - 0.1, 0.2], [C.lost + 0.3, 0.9]])}
              armL={hatOff ? spring(t, C.lost, 0.25) * 150 : 20} armR={hatOff ? spring(t, C.lost + 0.04, 0.25) * 150 : 20} t={t} sq={wob(t, C.lost, 0.6, 5, 6)} rot={wob(t, C.lost, 6, 3, 4)} seed={3}
            />
            <Emu2 x={thiefX(t)} y={THIEF.y} s={THIEF.s} t={t} gait="run" phase={0.25 + tt * RUN_F} expr={t > catchT ? 'smug' : 'neutral'} hat={t > catchT ? 1 : 0} seed={21} />
            {hatOff && t <= catchT && (
              <g transform={`translate(${hat.x} ${hat.y}) rotate(${hat.r}) scale(0.42)`}>
                <path d="M -112 -112 Q 60 -88 244 -112 Q 250 -140 220 -146 Q 60 -150 -112 -142 Z" fill="#86744c" stroke={OUT} strokeWidth={14} />
                <path d="M -130 -132 C -138 -236 -76 -262 0 -246 C 76 -262 138 -236 130 -132 Z" fill="#86744c" stroke={OUT} strokeWidth={14} />
                <path d="M -130 -158 Q 0 -140 130 -158 L 130 -132 Q 0 -116 -130 -132 Z" fill="#6b5a36" stroke={OUT} strokeWidth={10} />
              </g>
            )}
            <FootDust puffs={emuFootfalls(t, RUN_F, 'run', thiefX, 1, THIEF.s)} y={THIEF.y} s={THIEF.s} />
          </g>
        ),
        front: (
          <g>
            <Emu2 x={herd[4].x0 + emuX(tt, RUN_F, 'run', herd[4].s)} y={herd[4].y} s={herd[4].s} t={t} gait="run" phase={0.45 + tt * RUN_F} expr="happy" seed={31} />
            <FootDust puffs={emuFootfalls(t, RUN_F, 'run', (x) => herd[4].x0 + emuX(x - S.lost, RUN_F, 'run', herd[4].s), 1, herd[4].s)} y={herd[4].y} s={herd[4].s} />
          </g>
        ),
        frontDepth: 1.05,
      })}
    />
  );
};

/* ---------------------------------------------------------------- 5 · "…THE WHEAT FARMS OF WESTERN AUSTRALIA." */
const farmCam = (t: number): Cam =>
  camAt(t, [
    [S.farm, {x: 430, y: 880, z: 1.12}],
    [C.western - 0.1, {x: 470, y: 880, z: 1.14}, 'sine.inOut'],
    [C.western + 0.4, {x: 720, y: 930, z: 1.22}, 'power3.inOut'],
    [S.army, {x: 740, y: 930, z: 1.24}, 'sine.out'],
  ]);
export const FarmScene: React.FC<{t: number}> = ({t}) => {
  const snap = ramp(t, C.farms + 0.05, C.farms + 0.3, 'back.out(2)');
  const through = ramp(t, C.farms, C.western + 0.6, 'power1.inOut');
  const pecker = clamp(Math.sin((t - C.western) * Math.PI * 4.2)) * (t > C.western - 0.1 && t < C.western + 0.75 ? 1 : 0);
  const dent = t > C.western + 0.06 ? 1 : 0;
  const fist = t > S.farm + 0.15 && t < C.australia2 ? 128 + Math.sin(t * 15) * 22 : 20;
  const eaters = [
    {x: 520, y: 1100, s: 0.5, peck: 1, ph: 0},
    {x: 650, y: 1060, s: 0.42, peck: 0, ph: 0.4},
    {x: 900, y: 1120, s: 0.55, peck: 1, ph: 0.7},
    {x: 300, y: 1050, s: 0.4, peck: 1, ph: 0.2},
  ];
  return (
    <Shot2D
      id="farm"
      t={t}
      camFn={farmCam}
      bg="#f2a24e"
      layers={fieldLayers({
        t,
        y1: 1180,
        rows: 4,
        trampled: 0.18,
        push: eaters.map((e) => ({x: e.x, y: e.y, r: 90})),
        mid: (
          <g>
            {eaters.map((e, i) => (
              <Emu2 key={i} x={e.x + Math.sin(t * 0.8 + i) * 12} y={e.y} s={e.s} dir={i % 2 ? -1 : 1} t={t} peck={e.peck ? clamp(0.5 + Math.sin(t * 5 + e.ph * 6) * 0.9) : 0} expr="happy" seed={i + 40} />
            ))}
            <Fence x0={-120} x1={1220} y={1250} t={t} snap={snap} />
            {/* emù che sfonda la recinzione */}
            <Emu2 x={700 + emuX(clamp(t - C.farms, 0, 1.0), 0.6, 'walk', 0.78)} y={mix(1240, 1290, through)} s={0.78} dir={1} t={t} gait={t > C.farms && t < C.farms + 1.0 ? 'walk' : 'stand'} phase={(t - C.farms) * 0.6} expr="smug" seed={44} />
            <Who2 who="farmer" x={300} y={FLOOR + 40} s={0.98} expr={t < C.australia2 ? 'angry' : 'sad'} look={0.7} armR={fist} armL={14} t={t} seed={8} tilt={t < C.australia2 ? 0 : -4} />
            <g transform={`translate(930 ${FLOOR + 30})`}>
              <Mailbox label="W.A." dent={wob(t, C.western + 0.06, 0.6, 5, 6) + dent * 0.4} />
            </g>
            <Emu2 x={1080} y={FLOOR + 20} s={0.85} dir={-1} t={t} peck={pecker * 0.55} neck={pecker * 10} expr="sly" seed={47} />
          </g>
        ),
      })}
    />
  );
};

/* ---------------------------------------------------------------- 6 · "SO THE ARMY SENT IN MAJOR MEREDITH," */
const truckX = (t: number) => mix(-900, 380, ramp(t, S.army - 0.2, C.army + 0.32, 'power3.out'));
const armyCam = (t: number): Cam =>
  camAt(t, [
    [S.army, {x: 340, y: 900, z: 1.0}],
    [C.army + 0.32, {x: 520, y: 900, z: 1.02}, 'power2.out'],
    [C.meredith, {x: 700, y: 880, z: 1.12}, 'power2.inOut'],
    [S.kit, {x: 720, y: 875, z: 1.16}, 'sine.out'],
  ]);
export const ArmyScene: React.FC<{t: number}> = ({t}) => {
  const tx = truckX(t);
  const stop = C.army + 0.32;
  const moving = t < stop;
  const brake = wob(t, stop, 1, 2.2, 5);
  const jump = hop(t, C.major - 0.08, 0.32, 70);
  const meX = mix(tx + 520, 860, ramp(t, C.major - 0.08, C.major + 0.24));
  const out = t > C.major - 0.12;
  return (
    <Shot2D
      id="army"
      t={t}
      camFn={armyCam}
      bg="#f2a24e"
      layers={fieldLayers({
        t,
        y1: 1150,
        rows: 4,
        mid: (
          <g>
            <path d="M -500 1290 L 1600 1290 L 1600 1420 L -500 1420 Z" fill="#b8643a" opacity={0.55} />
            <g transform={`translate(${tx} ${FLOOR + 40})`}>
              <ArmyTruck s={1.45} spin={(tx / (2 * Math.PI * 82 * 1.45))} bounce={moving ? Math.abs(Math.sin(t * 16)) * 6 : 0} tilt={moving ? 0 : brake * 2.5} label="">
                <g transform="translate(-190 -200) scale(0.72)">
                  <NamePlate name="MAJOR MEREDITH" role="ROYAL AUSTRALIAN ARTILLERY" w={560} />
                </g>
              </ArmyTruck>
            </g>
            {/* polvere che raggiunge il camion dopo la frenata */}
            {[0, 1, 2, 3, 4].map((i) => {
              const u = clamp((t - stop + 0.1 + i * 0.05) / 1.1);
              if (u <= 0) return null;
              return <circle key={i} cx={tx - 640 + u * 520 + i * 70} cy={FLOOR - 30 - u * 110 - i * 16} r={80 + u * 150} fill="#d29a68" opacity={(1 - u) * 0.6} />;
            })}
            {out && (
              <Who2
                who="meredith" x={meX} y={FLOOR + 40} s={0.95} dy={jump.dy - (t < C.major - 0.08 ? 140 : 0)} sq={jump.sq} expr={t < C.meredith ? 'neutral' : 'smug'} side={t < C.major + 0.2 ? 1 : undefined}
                look={-0.3} tilt={t > C.meredith ? -5 : 0} armL={t > C.meredith ? spring(t, C.meredith, 0.3) * 34 : 6} armR={t > C.meredith ? spring(t, C.meredith, 0.3) * 34 : 6} t={t} seed={5}
              />
            )}
          </g>
        ),
      })}
    />
  );
};

/* ---------------------------------------------------------------- 7 · "TWO SOLDIERS, TWO MACHINE GUNS AND TEN THOUSAND BULLETS." */
const kitCam = (t: number): Cam =>
  camAt(t, [
    [S.kit, {x: 300, y: 900, z: 1.2}],
    [C.two2 - 0.05, {x: 320, y: 900, z: 1.2}, 'sine.inOut'],
    [C.two2 + 0.25, {x: 700, y: 900, z: 1.16}, 'power3.inOut'],
    [C.ten - 0.05, {x: 740, y: 890, z: 1.14}, 'sine.inOut'],
    [C.ten + 0.25, {x: 1010, y: 820, z: 1.1}, 'power3.inOut'],
    [C.bullets + 0.2, {x: 1000, y: 820, z: 1.08}, 'sine.inOut'],
    [S.bino, {x: 650, y: 860, z: 0.88}, 'power2.inOut'],
  ]);
const CRATES = [0, 1, 2, 3, 4].map((i) => ({at: C.ten + i * ((C.bullets - C.ten) / 4), i}));
export const KitScene: React.FC<{t: number}> = ({t}) => {
  const j1 = hop(t, C.soldiers - 0.25, 0.32, 80);
  const j2 = hop(t, C.soldiers - 0.05, 0.32, 80);
  const in1 = ramp(t, C.soldiers - 0.25, C.soldiers + 0.07, 'power1.out');
  const in2 = ramp(t, C.soldiers - 0.05, C.soldiers + 0.27, 'power1.out');
  const salute = spring(t, C.soldiers + 0.45, 0.3, 2.4);
  const g1 = land(t, C.two2 + 0.12, 700);
  const g2 = land(t, C.guns, 700);
  // torre di casse che oscilla dopo ogni atterraggio
  const sway = CRATES.reduce((a, c) => a + wob(t, c.at, 2.2 + c.i * 0.6, 1.6, 2.6), 0);
  return (
    <Shot2D
      id="kit"
      t={t}
      camFn={kitCam}
      bg="#f2a24e"
      layers={fieldLayers({
        t,
        y1: 1180,
        rows: 4,
        mid: (
          <g>
            <Who2 who="sergeant" x={mix(-80, 180, in1)} y={FLOOR} dy={j1.dy} sq={j1.sq} s={0.95} expr={salute > 0 ? 'smug' : 'neutral'} armR={salute * 152} armL={8} look={0.2} t={t} seed={2} />
            <Who2 who="gunner" x={mix(-80, 400, in2)} y={FLOOR} dy={j2.dy} sq={j2.sq} s={0.95} expr={salute > 0 ? 'excited' : 'neutral'} armR={salute * 152} armL={8} look={-0.2} t={t} seed={3} />
            {[{g: g1, x: 640, a: C.two2 + 0.12}, {g: g2, x: 860, a: C.guns}].map(({g, x, a}, i) =>
              g.on ? (
                <g key={i} transform={`translate(${x} ${FLOOR + g.dy}) scale(${g.sx} ${g.sy})`}>
                  <LewisGun t={t} s={0.82} aim={6} />
                  {t > a && t < a + 0.5 && <circle cx={0} cy={0} r={40 + (t - a) * 300} fill="#d29a68" opacity={0.6 * (1 - (t - a) / 0.5)} />}
                </g>
              ) : null,
            )}
            <g transform={`translate(1110 ${FLOOR + 10}) rotate(${sway} 0 0)`}>
              {CRATES.map(({at, i}) => {
                const l = land(t, at, 900, 0.22);
                if (!l.on) return null;
                return (
                  <g key={i} transform={`translate(${(i % 2) * 14 - 7} ${-i * 132 + l.dy}) scale(${l.sx} ${l.sy})`}>
                    <AmmoCrate w={250} h={132} label={i === 4 ? '10,000' : '.303'} sub={i === 4 ? 'ROUNDS' : 'BALL AMMO'} />
                  </g>
                );
              })}
            </g>
            {/* bossoli che saltano fuori dall'ultima cassa */}
            {t > C.bullets &&
              [0, 1, 2, 3].map((k) => {
                const u = t - C.bullets;
                const vx = (k - 1.5) * 220;
                const x = 1110 + vx * u;
                const y = FLOOR - 560 - 700 * u + 1800 * u * u;
                if (y > FLOOR + 10) return null;
                return <rect key={k} x={x - 7} y={y - 22} width={14} height={44} rx={6} fill="#d9a83a" stroke={OUT} strokeWidth={4} transform={`rotate(${u * 900 + k * 40} ${x} ${y})`} />;
              })}
          </g>
        ),
      })}
    />
  );
};

/* ---------------------------------------------------------------- 8 · "AND THAT'S WHEN…" Meredith alza il binocolo, sicuro di sé */
export const Binoculars: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    <rect x={-150} y={-62} width={300} height={124} rx={50} fill="#2a2420" stroke={OUT} strokeWidth={9} />
    {[-1, 1].map((k) => (
      <g key={k} transform={`translate(${k * 78} 0)`}>
        <circle r={66} fill="#3a322c" stroke={OUT} strokeWidth={9} />
        <circle r={46} fill="#5f8fa8" stroke="#1a1410" strokeWidth={7} />
        <circle r={28} fill="#2c4a5a" />
        <path d="M -24 -20 Q -6 -34 14 -30" stroke="#e6f6ff" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.85} />
      </g>
    ))}
    <rect x={-18} y={-40} width={36} height={56} rx={10} fill="#4a4038" stroke={OUT} strokeWidth={6} />
  </g>
);
export const BinoScene: React.FC<{t: number}> = ({t}) => {
  const up = spring(t, S.bino + 0.05, 0.3, 2);
  return (
    <Shot2D
      id="bino"
      t={t}
      camFn={(tt) => ({x: 540, y: 840 - (tt - S.bino) * 20, z: 1.0})}
      bg="#f2a24e"
      layers={fieldLayers({
        t,
        horizon: 1040,
        sun: [300, 760],
        y1: 1500,
        rows: 4,
        mid: (
          <g>
            <Who2 who="meredith" x={540} y={1700} s={1.3} expr="smug" armL={mix(10, 128, up)} armR={mix(10, 128, up)} tilt={-6} t={t} seed={5} />
            <g transform={`translate(540 ${mix(1300, 905, up)}) rotate(${mix(20, 0, up)})`}>
              <Binoculars s={1.2} />
            </g>
            <Glint x={480} y={870} t={t} at={S.bino + 0.32} d={0.4} s={1.3} />
          </g>
        ),
      })}
    />
  );
};

/* ---------------------------------------------------------------- 9 · "…IT GOT EMBARRASSING." Nel binocolo: un emù a un palmo dalle lenti */
export const PovScene: React.FC<{t: number}> = ({t}) => {
  const pan = (tt: number): Cam => ({x: mix(380, 760, ramp(tt, S.pov, C.embarrassing + 0.05, 'sine.inOut')) + fbm(tt * 2, 4) * 18, y: 1020 + fbm(tt * 1.7, 7) * 14, z: 2.3});
  const pop = spring(t, C.embarrassing + 0.02, 0.32, 1.8);
  const turn = headTurn(t, C.embarrassing + 0.02, true, 0.08);
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <Shot2D
        id="pov"
        t={t}
        camFn={pan}
        hand={0.4}
        bg="#f2a24e"
        filter={`blur(${Math.max(0, 1 - ramp(t, C.embarrassing + 0.02, C.embarrassing + 0.4)) * (pop > 0 ? 6 : 0)}px)`}
        layers={fieldLayers({
          t,
          y1: 1300,
          rows: 4,
          mid: (
            <g>
              {[0, 1, 2, 3, 4].map((i) => (
                <Emu2 key={i} x={420 + i * 110 + Math.sin(t + i) * 10} y={1010 + (i % 2) * 20} s={0.2} dir={i % 2 ? 1 : -1} t={t} peck={clamp(Math.sin(t * 4 + i * 2))} seed={i + 60} />
              ))}
            </g>
          ),
          front:
            pop > 0 ? (
              <Emu2 x={pan(t).x - 127} y={pan(t).y + 857 + mix(420, 0, pop)} s={1.4} dir={1} t={t} head={turn.head} turn={turn.turn} expr="sly" blink={blinkAt(t, 9)} seed={66} shadow={false} />
            ) : null,
          frontDepth: 1,
          fg: false,
        })}
      />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <defs>
          <mask id="binoMask">
            <rect width={1080} height={1920} fill="#fff" />
            <circle cx={330} cy={760} r={330} fill="#000" />
            <circle cx={750} cy={760} r={330} fill="#000" />
          </mask>
          <radialGradient id="binoVig">
            <stop offset="0.7" stopColor="#000" stopOpacity={0} />
            <stop offset="1" stopColor="#000" stopOpacity={0.7} />
          </radialGradient>
        </defs>
        <circle cx={330} cy={760} r={330} fill="url(#binoVig)" />
        <circle cx={750} cy={760} r={330} fill="url(#binoVig)" />
        <rect width={1080} height={1920} fill="#050302" mask="url(#binoMask)" />
      </svg>
      {pop > 0 && t < C.embarrassing + 0.5 && (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <Zoomlines x={540} y={860} t={t} at={C.embarrassing + 0.02} d={0.4} color="#fff3cf" />
        </svg>
      )}
    </div>
  );
};

