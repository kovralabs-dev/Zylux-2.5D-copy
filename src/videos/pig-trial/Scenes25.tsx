import React from 'react';
import {Bug, Pig, PigExpr, Rat, trotX} from '../../lib/Animals';
import {Character, Expr, OUT, Who, stepPhase, stepX} from '../../lib/Character';
import {Cam, blinkAt, bob, camAt, clamp, mix, ramp, rand, snapAt} from '../../lib/kit';
import {Shadow} from '../../lib/props';
import {
  BarredWindow, Bookshelf, Candle, CellBars, ChurchDoors, ChurchWall, ClothBanner, CrowdHeads, Dock, EuropeMap, Gavel, GodRays, JudgeBench, Lantern, Medallion,
  NamePlate, OldBook, Platform, Poof, Pulpit, RatWall, Scroll, SignPost, StoneHall, Straw, Torch, Town, Wheat, Broom, mapXY,
} from '../../lib/propsMedieval';
import {World2D} from '../../lib/World2D';
import {C, S} from './cues';
import {TOTAL} from './timeline';

/* =====================================================================
 * INQUADRATURE 2.5D del Short "The Pig on Trial" (scenografie dipinte, parallasse, camera 2D).
 * Luce "marchio": lanterna a olio appesa con cono e pozza di luce. Scritte dentro il mondo
 * (pergamene, insegna di Falaise, mappa, stendardi, targhetta). Le scene 3D sono in Scenes3D.tsx.
 * ===================================================================== */

/** Personaggio piazzato nel mondo 2D: piedi in (x, y), scala s. */
const Who2: React.FC<{
  who: Who; x: number; y: number; s?: number; expr: Expr; walk?: number; side?: number; look?: number; lookY?: number; tilt?: number; armL?: number; armR?: number;
  blink?: boolean; shadow?: boolean; mouthOpen?: number; t: number;
}> = ({who, x, y, s = 0.95, expr, walk, side, look, lookY, tilt = 0, armL, armR, blink, shadow = true, mouthOpen, t}) => (
  <g>
    {shadow && <Shadow x={x} y={y + 6} w={150 * s} o={0.5} />}
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Character who={who} expr={expr} walk={walk} side={side} look={look} lookY={lookY} tilt={tilt + (walk === undefined ? bob(t, 1.2, 0.35) : 0)} armL={armL} armR={armR} blink={blink ?? blinkAt(t, 7)} mouthOpen={mouthOpen} />
    </g>
  </g>
);

/** Maiale nel mondo 2D: piedi in (x, y), dir 1 = muso a destra. */
const Pig2: React.FC<{x: number; y: number; s?: number; dir?: number; expr: PigExpr; phase?: number; clothes?: number; look?: number; sweat?: boolean; tilt?: number}> = ({
  x, y, s = 1, dir = 1, ...p
}) => (
  <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`}>
    <Pig {...p} />
  </g>
);

/** Silhouette nera sfumata (ombre proiettate sul muro). */
const SilFilter: React.FC<{id: string; o?: number; blur?: number}> = ({id, o = 0.85, blur = 5}) => (
  <filter id={id} x="-20%" y="-20%" width="140%" height="140%">
    <feColorMatrix type="matrix" values={`0 0 0 0 0.05  0 0 0 0 0.02  0 0 0 0 0.02  0 0 0 ${o} 0`} />
    <feGaussianBlur stdDeviation={blur} />
  </filter>
);

/* =====================================================================
 * AULA DEL TRIBUNALE (2.5D): muro di pietra, banco del giudice a destra, maiale sul banco degli imputati a sinistra,
 * lanterna appesa sopra. Usata da apertura, giudice, martelletto, avvocati, ratti e dal loop finale.
 * ===================================================================== */
export const OPEN_CAM: Cam = {x: 600, y: 1040, z: 1.32, r: -1.5};
const PIG_IN_DOCK = {x: 420, y: 1300, s: 0.95};

type CourtProps = {
  t: number; cam: Cam; id: string;
  pig?: {expr: PigExpr; look?: number; sweat?: boolean; tilt?: number; jump?: number} | null;
  judge?: {expr: Expr; look?: number; lookY?: number; tilt?: number};
  year?: number;
  gavel?: number;
  lawyer?: {x: number; expr: Expr; armL?: number; armR?: number; look?: number; tilt?: number} | null;
  rats?: number;
  ratLook?: number;
  crowd?: boolean;
  dust?: number;
};

export const Court2D: React.FC<CourtProps> = ({t, cam, id, pig, judge = {expr: 'annoyed', look: -0.6, lookY: 0.5}, year = 0, gavel = 0, lawyer = null, rats = 0, ratLook = 0, crowd = true, dust = 0}) => {
  const RATS = [205, 300, 395, 490, 585, 680];
  return (
    <World2D
      id={id}
      cam={cam}
      bg="#1a120c"
      layers={[
        {
          depth: 0.8,
          dof: true,
          node: (
            <g>
              <StoneHall floorY={1500} />
              <g transform="translate(170 420)">
                <Scroll w={300} title="ANNO DOMINI" lines={['1386']} p={year} />
              </g>
              <g transform="translate(830 250)">
                <ClothBanner w={200} h={330} text="LEX" t={t} />
              </g>
            </g>
          ),
        },
        {
          depth: 0.9,
          node: (
            <g>
              <Who2 who="judge" x={790} y={1230} s={0.78} expr={judge.expr} look={judge.look} lookY={judge.lookY} tilt={judge.tilt} shadow={false} t={t} />
              <g transform="translate(510 940)">
                <JudgeBench w={560} h={420} />
              </g>
              <Candle x={560} y={940} t={t} />
              <Candle x={1030} y={940} t={t + 1} />
              <g transform="translate(940 932) scale(0.55)">
                <Gavel x={0} y={0} a={gavel} />
              </g>
              <Poof x={905} y={925} p={dust} s={0.8} color="#d9c7a4" soft />
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <Lantern x={540} y={330} t={t} floorY={1640} width={430} />
              {lawyer && <Who2 who="lawyer" x={lawyer.x} y={1640} s={0.88} expr={lawyer.expr} look={lawyer.look} armL={lawyer.armL} armR={lawyer.armR} tilt={lawyer.tilt} t={t} />}
              {pig && <Pig2 x={PIG_IN_DOCK.x} y={PIG_IN_DOCK.y - (pig.jump ?? 0)} s={PIG_IN_DOCK.s} expr={pig.expr} look={pig.look} sweat={pig.sweat} tilt={pig.tilt} />}
              {RATS.map((x, i) => {
                const show = ramp(rats, i / RATS.length, (i + 1) / RATS.length, 'back.out(2)');
                if (show <= 0) return null;
                const dir = i % 3 === 1 ? -1 : 1;
                const peek = Math.sin(t * 3 + i * 1.7) * 6;
                return (
                  <g key={i} transform={`translate(${x} ${1268 + (1 - show) * 110 + peek}) scale(${dir * 1.45} 1.45)`}>
                    <Rat look={ratLook * dir} color={i % 2 ? '#8d8d96' : '#7a6e60'} />
                  </g>
                );
              })}
              <g transform="translate(150 1240)">
                <Dock w={560} h={330} />
              </g>
            </g>
          ),
        },
        ...(crowd ? [{depth: 1.3, node: <CrowdHeads w={1080} y={1980} t={t} seed={8} n={7} />}] : []),
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 1 · "IN 1386…" (aggancio: il maiale sul banco degli imputati) */
const openState = (t: number) => ({
  pig: {expr: 'worried' as PigExpr, look: snapAt(t, [[0, 0.4], [0.95, -0.6], [1.5, 0.5]], 0.12), sweat: true},
  judge: {expr: 'annoyed' as Expr, look: -0.7, lookY: 0.5},
  year: ramp(t, C.year - 0.15, C.year + 0.35, 'power2.out'),
});

export const Open25: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [0, OPEN_CAM],
    [S.arrest, {x: 575, y: 1090, z: 1.55, r: 1}, 'power2.inOut'],
  ]);
  return <Court2D id="open" t={t} cam={cam} {...openState(t)} />;
};

/** Loop: si torna esattamente al primo fotogramma (il tempo dell'ambiente arriva a 0 alla fine del video). */
export const Loop25: React.FC<{t: number}> = ({t}) => {
  const tau = t - TOTAL;
  const cam = camAt(t, [
    [S.loop, {x: 640, y: 1120, z: 1.7, r: 2}],
    [TOTAL, OPEN_CAM, 'power2.inOut'],
  ]);
  return <Court2D id="loop" t={tau} cam={cam} {...openState(tau)} />;
};

/** Catena che pende (curva) dalla mano al collare: p 0..1 = quanta catena è già "lanciata". */
const SagChain: React.FC<{x1: number; y1: number; x2: number; y2: number; sag: number; p: number}> = ({x1, y1, x2, y2, sag, p}) => {
  const cx = (x1 + x2) / 2;
  const cy = Math.max(y1, y2) + sag;
  const len = Math.hypot(x2 - x1, y2 - y1) + sag;
  const n = Math.floor((len / 30) * p);
  return (
    <g>
      {Array.from({length: n}, (_, i) => {
        const u = i / Math.max(1, len / 30);
        const x = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * cx + u * u * x2;
        const y = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * cy + u * u * y2;
        const dx = 2 * (1 - u) * (cx - x1) + 2 * u * (x2 - cx);
        const dy = 2 * (1 - u) * (cy - y1) + 2 * u * (y2 - cy);
        const a = (Math.atan2(dy, dx) * 180) / Math.PI;
        return <ellipse key={i} cx={x} cy={y} rx={20} ry={i % 2 ? 5 : 11} transform={`rotate(${a} ${x} ${y})`} fill="none" stroke="#9a9aa6" strokeWidth={7} />;
      })}
    </g>
  );
};

/* ---------------------------------------------------------------- 2 · "A PIG WAS ARRESTED" (trotto per le vie, catena) */
const STREET_Y = 1560;
export const Arrest25: React.FC<{t: number}> = ({t}) => {
  const run = Math.min(t, C.arrested + 0.05) - S.arrest;
  const pull = ramp(t, C.arrested + 0.1, C.arrested + 0.45, 'power2.out') * 50;
  const px = 300 + trotX(run, 1.8, 64 * 1.05) - pull;
  const pxA = 300 + trotX(C.arrested + 0.05 - S.arrest, 1.8, 64 * 1.05);
  const phase = run * 1.8;
  const cam = camAt(t, [
    [S.arrest, {x: 400, y: 1420, z: 1.45, r: -2}],
    [C.arrested, {x: pxA + 120, y: 1410, z: 1.5, r: 0}, 'none'],
    [C.arrested + 0.3, {x: pxA + 250, y: 1385, z: 1.62, r: 3}, 'power3.out'],
    [S.trial, {x: pxA + 265, y: 1380, z: 1.7, r: 3.5}, 'sine.inOut'],
  ]);
  const caught = t >= C.arrested;
  const chainP = ramp(t, C.arrested - 0.06, C.arrested + 0.08, 'power2.out');
  const conX = pxA + 620;
  const neck = {x: px + 96 * 1.05, y: STREET_Y - 118 * 1.05};
  const hand = {x: conX - 79, y: STREET_Y + 20 - 194};
  return (
    <World2D
      id="arrest"
      cam={cam}
      bg="#1b2a4a"
      layers={[
        {depth: 0.6, dof: true, node: <Town t={t} sign={false} />},
        {
          depth: 1,
          node: (
            <g>
              <rect x={-600} y={1480} width={3000} height={900} fill="#4a3e30" />
              {Array.from({length: 40}, (_, i) => (
                <ellipse key={i} cx={-500 + (i % 20) * 150 + Math.floor(i / 20) * 75} cy={1530 + Math.floor(i / 20) * 90} rx={64} ry={22} fill="#5e4f3e" stroke="#2e261c" strokeWidth={5} />
              ))}
              <Torch w={160} h={700} t={t} />
              <g transform="translate(-60 900)">
                <Torch w={160} h={700} t={t} seed={2} />
              </g>
              <Who2 who="villager" x={conX} y={STREET_Y + 20} s={0.95} expr={caught ? 'sly' : 'annoyed'} look={-0.8} armL={caught ? -20 : 0} t={t} />
              {/* la catena passa dietro la testa e si aggancia al collare */}
              {chainP > 0 && <SagChain x1={hand.x} y1={hand.y} x2={neck.x} y2={neck.y} sag={70} p={chainP} />}
              <Pig2 x={px} y={STREET_Y} s={1.05} expr={caught ? (t > C.arrested + 0.35 ? 'scared' : 'surprised') : 'happy'} phase={caught ? undefined : phase} tilt={caught ? -6 * ramp(t, C.arrested, C.arrested + 0.2) : 0} />
              {chainP > 0 && (
                <g transform={`translate(${px} ${STREET_Y}) scale(1.05) rotate(${-6 * ramp(t, C.arrested, C.arrested + 0.2)} 0 -150)`}>
                  <path d="M 86 -250 Q 70 -190 92 -122" stroke={OUT} strokeWidth={30} fill="none" strokeLinecap="round" opacity={chainP} />
                  <path d="M 86 -250 Q 70 -190 92 -122" stroke="#5a4636" strokeWidth={18} fill="none" strokeLinecap="round" opacity={chainP} />
                </g>
              )}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 4 · "…AND LOST." (martelletto in primo piano) */
export const Gavel25: React.FC<{t: number}> = ({t}) => {
  const slam = t < C.lost ? -0.25 * ramp(t, S.gavel, C.lost - 0.08, 'power2.out') + ramp(t, C.lost - 0.08, C.lost, 'power3.in') * 1.25 : 1;
  const cam = camAt(t, [
    [S.gavel, {x: 860, y: 870, z: 2.3, r: -4}],
    [C.lost - 0.02, {x: 880, y: 880, z: 2.45, r: -2}, 'sine.inOut'],
    [C.lost + 0.12, {x: 900, y: 900, z: 2.85, r: 2}, 'power4.out'],
    [S.falaise, {x: 905, y: 905, z: 2.95, r: 3}],
  ]);
  return (
    <Court2D
      id="gavel"
      t={t}
      cam={cam}
      pig={null}
      judge={{expr: t >= C.lost ? 'sly' : 'annoyed', look: -0.5, lookY: 0.6, tilt: t >= C.lost ? 4 : 0}}
      gavel={clamp(slam, -0.3, 1)}
      crowd={false}
      dust={ramp(t, C.lost, C.lost + 0.45)}
    />
  );
};

/* ---------------------------------------------------------------- 5 · "THIS REALLY HAPPENED IN FALAISE, FRANCE" (gru dal castello all'insegna) */
export const Falaise25: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.falaise, {x: 400, y: 480, z: 1.55, r: -3}],
    [C.falaise, {x: 720, y: 1150, z: 1.5, r: 1}, 'power2.inOut'],
    [C.france + 0.1, {x: 470, y: 780, z: 1.35, r: -1}, 'power2.inOut'],
    [S.attack, {x: 480, y: 800, z: 1.42, r: -2}, 'sine.inOut'],
  ]);
  const swing = Math.exp(-Math.max(0, t - C.falaise) * 3) * Math.sin(Math.max(0, t - C.falaise) * 12) * 7;
  const vx = -150 + stepX(t - S.falaise, 1.1, 0.5);
  return (
    <World2D
      id="falaise"
      cam={cam}
      bg="#1b2a4a"
      layers={[
        {
          depth: 1,
          node: (
            <g>
              <Town t={t} flag={ramp(t, C.france - 0.1, C.france + 0.4, 'back.out(1.6)')} signSwing={swing} />
              <Who2 who="villager" x={vx} y={1300} s={0.5} expr="neutral" walk={stepPhase(t, 1.1)} side={1} t={t} />
            </g>
          ),
        },
        {depth: 1.35, node: <CrowdHeads w={1400} y={2150} t={t} seed={3} n={6} color="#0d0a12" />},
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 6 · "THE PIG HAD ATTACKED A CHILD" (ombre sul muro, niente violenza mostrata) */
export const Attack25: React.FC<{t: number}> = ({t}) => {
  const lunge = ramp(t, C.attacked - 0.12, C.attacked + 0.16, 'power3.out');
  const run = ramp(t, C.child - 0.25, S.cell, 'none');
  const cam = camAt(t, [
    [S.attack, {x: 560, y: 1120, z: 1.08, r: 3}],
    [C.attacked + 0.1, {x: 580, y: 1100, z: 1.22, r: -3}, 'power3.out'],
    [S.cell, {x: 600, y: 1090, z: 1.32, r: -5}, 'sine.inOut'],
  ]);
  const red = ramp(t, C.attacked - 0.05, C.attacked + 0.3) * 0.3;
  const fl = 0.85 + Math.sin(t * 13) * 0.05 + Math.sin(t * 7.3) * 0.05;
  return (
    <World2D
      id="attack"
      cam={cam}
      bg="#1a120c"
      layers={[
        {
          depth: 1,
          node: (
            <g>
              <defs>
                <SilFilter id="silPig" o={0.82} blur={5} />
                <SilFilter id="silKid" o={0.78} blur={4} />
                <radialGradient id="atkLight" cx="20%" cy="45%" r="70%">
                  <stop offset="0%" stopColor="#ffd08a" stopOpacity={0.95} />
                  <stop offset="45%" stopColor="#e09a5a" stopOpacity={0.55} />
                  <stop offset="100%" stopColor="#000" stopOpacity={0} />
                </radialGradient>
              </defs>
              <StoneHall floorY={1560} />
              <rect x={-300} y={-300} width={1700} height={2400} fill="url(#atkLight)" opacity={fl} style={{mixBlendMode: 'screen'}} />
              <g transform="translate(-20 640)">
                <Torch w={220} h={700} t={t} seed={4} />
              </g>
              {/* il bambino scappa (solo ombra) */}
              <g filter="url(#silKid)" transform={`translate(${820 + run * 220} 1520) scale(0.55)`}>
                <Character who="villager" expr="worried" walk={stepPhase(t, 2.2)} side={1} />
              </g>
              {/* l'ombra del maiale cresce e "si lancia" */}
              <g filter="url(#silPig)" transform={`translate(${290 + lunge * 150} ${1530 - lunge * 30}) scale(${1.55 + lunge * 0.35})`}>
                <Pig expr="neutral" tilt={-10 * lunge} />
              </g>
              <rect x={-300} y={-300} width={1700} height={2400} fill="#a01010" opacity={red} style={{mixBlendMode: 'multiply'}} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* =====================================================================
 * CELLA: muro freddo, finestrella con la luna, paglia, sbarre in primo piano che si chiudono
 * ===================================================================== */
const CELL_PIG = {x: 420, y: 1540, s: 1.0};
const Cell2D: React.FC<{t: number; cam: Cam; id: string; bars: number; pig: {expr: PigExpr; look?: number; jump?: number; tilt?: number}; dim?: number}> = ({t, cam, id, bars, pig, dim = 0}) => (
  <World2D
    id={id}
    cam={cam}
    bg="#10141c"
    layers={[
      {
        depth: 0.85,
        dof: true,
        node: (
          <g>
            <StoneHall floorY={1560} tone="cold" />
            <BarredWindow x={600} y={430} ray={0.22} />
          </g>
        ),
      },
      {
        depth: 1,
        node: (
          <g>
            <Lantern x={300} y={260} t={t} floorY={1620} width={360} on={1 - dim * 0.85} />
            <Straw x={150} y={1560} w={720} />
            <Pig2 x={CELL_PIG.x} y={CELL_PIG.y - (pig.jump ?? 0)} s={CELL_PIG.s} expr={pig.expr} look={pig.look} sweat tilt={pig.tilt} />
          </g>
        ),
      },
      {depth: 1.12, node: <CellBars x={-120} y={-200} w={1360} h={2400} p={bars} />},
    ]}
  />
);

/* ---------------------------------------------------------------- 7 · "SO IT GOT A CELL" (sbarre che si chiudono) */
export const Cell25: React.FC<{t: number}> = ({t}) => {
  const bars = ramp(t, C.cell - 0.45, C.cell + 0.05, 'power2.in');
  const jolt = t >= C.cell + 0.05 ? Math.exp(-(t - C.cell - 0.05) * 9) * Math.sin((t - C.cell) * 30) * 22 : 0;
  const cam = camAt(t, [
    [S.cell, {x: 560, y: 1330, z: 1.3, r: 2}],
    [S.judge, {x: 540, y: 1350, z: 1.55, r: -2}, 'sine.inOut'],
  ]);
  return <Cell2D id="cell" t={t} cam={cam} bars={bars + jolt * 0.002} pig={{expr: t >= C.cell + 0.05 ? 'scared' : 'worried', look: t >= C.cell - 0.3 ? 1 : 0, jump: Math.abs(jolt)}} />;
};

/* ---------------------------------------------------------------- 8 · "A JUDGE" (scatto sul giudice) */
export const Judge25: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.judge, {x: 800, y: 870, z: 1.9, r: 4}],
    [C.judge + 0.05, {x: 790, y: 850, z: 2.55, r: 0}, 'power4.out'],
    [S.sentence, {x: 790, y: 845, z: 2.7, r: -1}],
  ]);
  const tap = t < C.judge ? -0.2 * ramp(t, S.judge, C.judge - 0.08) + ramp(t, C.judge - 0.08, C.judge, 'power3.in') * 1.2 : 1;
  return <Court2D id="judge" t={t} cam={cam} pig={null} judge={{expr: t >= C.judge ? 'sly' : 'annoyed', look: -0.4, lookY: 0.3}} gavel={clamp(tap, -0.3, 1)} crowd={false} />;
};

/* ---------------------------------------------------------------- 9 · "AND A PUBLIC SENTENCE." (il banditore srotola la sentenza) */
export const Sentence25: React.FC<{t: number}> = ({t}) => {
  const p = ramp(t, C.publicW - 0.05, C.sentence + 0.25, 'power2.out');
  const cam = camAt(t, [
    [S.sentence, {x: 560, y: 1050, z: 1.3, r: -2}],
    [S.weird, {x: 520, y: 1000, z: 1.55, r: 2}, 'sine.inOut'],
  ]);
  return (
    <World2D
      id="sentence"
      cam={cam}
      bg="#1b2a4a"
      layers={[
        {depth: 0.7, dof: true, node: <Town t={t} sign={false} />},
        {
          depth: 1,
          node: (
            <g>
              <Who2 who="villager" x={790} y={1590} s={0.95} expr={t >= C.sentence ? 'excited' : 'neutral'} look={-0.6} armL={70 * ramp(t, C.publicW - 0.1, C.publicW + 0.2)} t={t} />
              <g transform={`translate(150 640) rotate(${-3 + Math.sin(t * 2) * 1})`}>
                <Scroll w={500} title="PUBLIC SENTENCE" lines={['The PIG', 'is GUILTY']} p={p} seal />
              </g>
            </g>
          ),
        },
        {depth: 1.3, node: <CrowdHeads w={1300} y={2080} t={t} seed={11} n={7} />},
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 10 · "NOW HERE'S THE WEIRD PART." (la lanterna si spegne, occhio di bue sul maiale) */
export const Weird25: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.weird, {x: 560, y: 1330, z: 1.65, r: 0}],
    [C.weird + 0.05, {x: 600, y: 1320, z: 2.35, r: 8}, 'power4.out'],
    [S.square, {x: 600, y: 1320, z: 2.45, r: 9}],
  ]);
  const dark = ramp(t, C.now - 0.05, C.now + 0.12);
  const spot = ramp(t, C.weird - 0.06, C.weird + 0.06, 'power2.out');
  // posizione della testa del maiale sullo schermo (per l'occhio di bue)
  const z = cam.z;
  const hx = 540 + (CELL_PIG.x + 165 - cam.x) * z;
  const hy = 860 + (CELL_PIG.y - 215 - cam.y) * z;
  return (
    <g>
      <Cell2D id="weird" t={t} cam={cam} bars={1} pig={{expr: t >= C.weird ? 'surprised' : 'worried', look: t >= C.weird ? 1 : -0.5, jump: t >= C.weird ? 14 * Math.exp(-(t - C.weird) * 8) : 0}} dim={dark} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <defs>
          <radialGradient id="spotG" cx={hx} cy={hy} r={420 * (0.6 + 0.4 * spot)} gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#000" stopOpacity={0} />
            <stop offset="55%" stopColor="#000" stopOpacity={0} />
            <stop offset="100%" stopColor="#000" stopOpacity={0.92} />
          </radialGradient>
        </defs>
        <rect width={1080} height={1920} fill="#000" opacity={dark * (1 - spot) * 0.7} />
        <rect width={1080} height={1920} fill="url(#spotG)" opacity={spot} />
        <circle cx={hx} cy={hy} r={300} fill="#fff4d6" opacity={spot * 0.12} style={{mixBlendMode: 'screen'}} />
      </svg>
    </g>
  );
};

/* =====================================================================
 * PIAZZA: palco di legno, torce, folla in controluce. Niente esecuzione mostrata.
 * ===================================================================== */
const Square2D: React.FC<{t: number; cam: Cam; id: string; pig?: {expr: PigExpr; clothes: number; look?: number; tilt?: number} | null; poofs?: {x: number; y: number; at: number}[]; crowd?: number}> = ({
  t, cam, id, pig, poofs = [], crowd = 1,
}) => (
  <World2D
    id={id}
    cam={cam}
    bg="#1b2a4a"
    layers={[
      {depth: 0.7, dof: true, node: <Town t={t} sign={false} />},
      {
        depth: 1,
        node: (
          <g>
            <g transform="translate(150 1060)">
              <Torch w={180} h={520} t={t} seed={1} />
            </g>
            <g transform="translate(750 1060)">
              <Torch w={180} h={520} t={t} seed={3} />
            </g>
            <g transform="translate(140 1500)">
              <Platform w={800} h={420} />
            </g>
            {pig && <Pig2 x={470} y={1500} s={1.0} expr={pig.expr} clothes={pig.clothes} look={pig.look} tilt={pig.tilt} />}
            {poofs.map((pf, i) => (
              <Poof key={i} x={pf.x} y={pf.y} p={ramp(t, pf.at, pf.at + 0.4)} s={0.8} />
            ))}
          </g>
        ),
      },
      {depth: 1.3, node: <g opacity={crowd}><CrowdHeads w={1300} y={2060} t={t} seed={14} n={8} /></g>},
    ]}
  />
);

/* ---------------------------------------------------------------- 11 · "FOR THE EXECUTION, THE STORY GOES," (gru verso il palco vuoto) */
export const Square25: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.square, {x: 540, y: 520, z: 1.35, r: -2}],
    [C.story, {x: 540, y: 1180, z: 1.3, r: 1}, 'power2.inOut'],
    [S.dressed, {x: 560, y: 1250, z: 1.6, r: 0}, 'power2.in'],
  ]);
  return <Square2D id="square" t={t} cam={cam} pig={null} />;
};

/* ---------------------------------------------------------------- 12 · "THEY DRESSED THE PIG IN HUMAN CLOTHES…" (giacca, calzoni, cappello) */
export const Dressed25: React.FC<{t: number}> = ({t}) => {
  const a1 = C.dressed + 0.12;
  const a2 = C.human + 0.05;
  const a3 = C.clothes + 0.08;
  const clothes = (t >= a1 ? 1 : 0) + (t >= a2 ? 1 : 0) + (t >= a3 ? 1 : 0);
  const expr: PigExpr = t >= a3 + 0.35 ? 'happy' : t >= a2 ? 'worried' : t >= a1 ? 'surprised' : 'neutral';
  const cam = camAt(t, [
    [S.dressed, {x: 620, y: 1260, z: 1.85, r: -2}],
    [a2, {x: 600, y: 1290, z: 2.0, r: 1}, 'sine.inOut'],
    [S.crowd, {x: 640, y: 1250, z: 2.15, r: 2}, 'sine.inOut'],
  ]);
  return (
    <Square2D
      id="dressed"
      t={t}
      cam={cam}
      pig={{expr, clothes, look: t >= a3 && t < a3 + 0.35 ? -0.8 : 0.4, tilt: t >= a3 + 0.35 ? -4 : 0}}
      poofs={[
        {x: 520, y: 1330, at: a1},
        {x: 380, y: 1440, at: a2},
        {x: 640, y: 1190, at: a3},
      ]}
      crowd={0.8}
    />
  );
};

/* ---------------------------------------------------------------- 14 · "SOUNDS LIKE A MEDIEVAL JOKE." (Max legge la cronaca e ride) */
export const Joke25: React.FC<{t: number}> = ({t}) => {
  const laugh = t >= C.joke;
  const cam = camAt(t, [
    [S.joke, {x: 540, y: 1360, z: 1.45, r: -2}],
    [C.joke + 0.05, {x: 540, y: 1350, z: 1.65, r: 2}, 'power3.out'],
    [S.europe, {x: 540, y: 1345, z: 1.72, r: 3}],
  ]);
  const shake = laugh ? Math.sin(t * 28) * 3 : 0;
  return (
    <World2D
      id="joke"
      cam={cam}
      bg="#1a120c"
      layers={[
        {
          depth: 0.8,
          dof: true,
          node: (
            <g>
              <StoneHall floorY={1650} />
              <g transform="translate(-60 380)">
                <Bookshelf w={520} h={900} seed={2} />
              </g>
              <g transform="translate(640 380)">
                <Bookshelf w={520} h={900} seed={7} />
              </g>
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <Lantern x={540} y={720} t={t} floorY={1760} width={380} />
              <Who2 who="max" x={540} y={1720} s={0.8} expr={laugh ? 'happy' : 'sly'} tilt={shake + (laugh ? -6 : 3)} mouthOpen={laugh ? 0.5 + 0.5 * Math.abs(Math.sin(t * 14)) : undefined} armL={30} armR={30} t={t} />
              <g transform={`translate(390 ${1340 + shake * 2}) rotate(${laugh ? -4 : 2})`}>
                <OldBook w={300} h={215} title={['ANIMAL', 'TRIALS']} />
              </g>
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 15 · "BUT ANIMALS STOOD TRIAL ALL OVER EUROPE FOR CENTURIES." (mappa con medaglioni) */
const MAP = {x: 40, y: 460, w: 1000, h: 1000};
const onMap = (lon: number, lat: number) => {
  const [mx, my] = mapXY(lon, lat);
  return {x: MAP.x + MAP.w * 0.04 + mx * 0.92, y: MAP.y + MAP.h * 0.08 + my * 0.88};
};
const PINS: {lon: number; lat: number; kind: 'pig' | 'rat' | 'bug'; at: () => number}[] = [
  {lon: -0.2, lat: 48.9, kind: 'pig', at: () => C.animals},
  {lon: 4.3, lat: 47, kind: 'rat', at: () => C.stood},
  {lon: 7.4, lat: 46.6, kind: 'bug', at: () => C.trial2},
  {lon: 10.5, lat: 51, kind: 'pig', at: () => C.all},
  {lon: 12.5, lat: 42.8, kind: 'rat', at: () => C.all + 0.25},
  {lon: -3.7, lat: 40.6, kind: 'bug', at: () => C.europe},
  {lon: 4.5, lat: 50.8, kind: 'pig', at: () => C.europe + 0.25},
  {lon: 15.5, lat: 49.5, kind: 'bug', at: () => C.centuries - 0.15},
  {lon: 9.5, lat: 56, kind: 'rat', at: () => C.centuries + 0.05},
  {lon: 1.5, lat: 44, kind: 'bug', at: () => C.centuries + 0.25},
  {lon: 20.5, lat: 46.5, kind: 'pig', at: () => C.centuries + 0.45},
];
export const Europe25: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.europe, {x: 420, y: 880, z: 1.6, r: -4}],
    [C.europe, {x: 560, y: 930, z: 1.3, r: -1}, 'sine.inOut'],
    [C.centuries + 0.1, {x: 540, y: 950, z: 1.08, r: 1}, 'power2.inOut'],
    [S.lawyers, {x: 540, y: 950, z: 1.03, r: 1.5}],
  ]);
  return (
    <World2D
      id="europe"
      cam={cam}
      bg="#2a1a10"
      layers={[
        {
          depth: 1,
          node: (
            <g>
              <rect x={-600} y={-600} width={2300} height={3200} fill="#5a3722" />
              {Array.from({length: 22}, (_, i) => <line key={i} x1={-600 + i * 110} x2={-600 + i * 110} y1={-600} y2={2600} stroke="#3a2216" strokeWidth={6} opacity={0.7} />)}
              <defs>
                <radialGradient id="mapLight" cx="50%" cy="45%" r="60%">
                  <stop offset="0%" stopColor="#ffd890" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#000" stopOpacity={0.55} />
                </radialGradient>
              </defs>
              <g transform={`translate(${MAP.x} ${MAP.y}) rotate(-1.5 500 500)`}>
                <EuropeMap w={MAP.w} h={MAP.h} />
              </g>
              {PINS.map((pn, i) => {
                const a = pn.at();
                const p = ramp(t, a - 0.04, a + 0.18, 'back.out(3)');
                if (p <= 0) return null;
                const {x, y} = onMap(pn.lon, pn.lat);
                return (
                  <g key={i} transform={`translate(${x} ${y - (1 - p) * 80}) scale(${0.3 + 0.7 * p})`}>
                    <Medallion s={0.85}>
                      {pn.kind === 'pig' ? (
                        <g transform="translate(-14 4) scale(0.17)">
                          <Pig expr="worried" />
                        </g>
                      ) : pn.kind === 'rat' ? (
                        <g transform="translate(-6 -4) scale(0.5)">
                          <Rat />
                        </g>
                      ) : (
                        <g transform="translate(-6 -6) scale(0.6)">
                          <Bug />
                        </g>
                      )}
                    </Medallion>
                  </g>
                );
              })}
              <Candle x={960} y={1560} t={t} s={1.6} />
              <rect x={-600} y={-600} width={2300} height={3200} fill="url(#mapLight)" />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 16 · "SOME EVEN HAD LAWYERS." */
export const Lawyers25: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.lawyers, {x: 680, y: 1180, z: 1.45, r: 3}],
    [C.lawyers + 0.05, {x: 680, y: 1170, z: 1.72, r: -1}, 'power3.out'],
    [S.walkIn, {x: 690, y: 1165, z: 1.8, r: -2}],
  ]);
  return (
    <Court2D
      id="lawyers"
      t={t}
      cam={cam}
      pig={{expr: t >= C.lawyers ? 'happy' : 'worried', look: 0.6}}
      judge={{expr: 'annoyed', look: -0.3, lookY: 0.6}}
      lawyer={{x: 860, expr: 'sly', armL: t >= C.lawyers ? 95 * ramp(t, C.lawyers - 0.1, C.lawyers + 0.15, 'back.out(2)') : 0, look: -0.7}}
    />
  );
};

/* ---------------------------------------------------------------- 17 · "IN THE 1500s, A FRENCH LAWYER" (l'avvocato entra camminando di profilo) */
export const WalkIn25: React.FC<{t: number}> = ({t}) => {
  const s = 0.95;
  const lx = 120 + stepX(t - S.walkIn, 0.95, s);
  const cam = {x: lx + 90, y: 1130, z: 1.5, r: Math.sin(t * 1.3) * 1.2};
  const benches = [-200, 560, 1320, 2080];
  return (
    <World2D
      id="walkin"
      cam={cam}
      bg="#1a120c"
      layers={[
        {
          depth: 0.75,
          dof: true,
          node: (
            <g>
              <StoneHall floorY={1600} />
              <rect x={1100} y={-900} width={1600} height={2500} fill="#4a3b31" />
              <g transform="translate(240 380)">
                <ClothBanner w={260} h={420} text="AUTUN" t={t} color="#24476b" />
              </g>
              <g transform="translate(760 380)">
                <ClothBanner w={260} h={420} text="1500s" t={t + 1} />
              </g>
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <rect x={-600} y={1600} width={3200} height={900} fill="#3b2617" />
              {Array.from({length: 30}, (_, i) => <line key={i} x1={-600 + i * 110} x2={-600 + i * 110} y1={1600} y2={2400} stroke="#24170d" strokeWidth={5} />)}
              <Lantern x={lx + 140} y={320} t={t} floorY={1680} width={380} />
              <Who2 who="lawyer" x={lx} y={1650} s={s} expr={t >= C.lawyer ? 'sly' : 'neutral'} walk={stepPhase(t - S.walkIn, 0.95)} side={1} t={t} />
            </g>
          ),
        },
        {
          depth: 1.4,
          node: (
            <g>
              {benches.map((x) => (
                <g key={x}>
                  <rect x={x} y={1800} width={560} height={60} rx={10} fill="#3a2418" stroke="#120b07" strokeWidth={8} />
                  <rect x={x + 40} y={1860} width={40} height={400} fill="#24170d" />
                  <rect x={x + 480} y={1860} width={40} height={400} fill="#24170d" />
                </g>
              ))}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 18 · "NAMED BARTHOLOMEW CHASSENÉE" (targhetta che si incide) */
export const Name25: React.FC<{t: number}> = ({t}) => {
  const p = ramp(t, C.bartholomew - 0.1, C.chassenee + 0.55, 'none');
  const cam = camAt(t, [
    [S.name, {x: 540, y: 1080, z: 1.4, r: -3}],
    [C.chassenee, {x: 540, y: 1060, z: 1.55, r: 0}, 'sine.inOut'],
    [S.rats, {x: 540, y: 1050, z: 1.75, r: 2}, 'power2.in'],
  ]);
  return (
    <World2D
      id="name"
      cam={cam}
      bg="#1a120c"
      layers={[
        {
          depth: 0.82,
          dof: true,
          node: (
            <g>
              <StoneHall floorY={1600} />
              <g transform="translate(70 200)">
                <ClothBanner w={180} h={300} text="AUTUN" t={t} color="#24476b" />
              </g>
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <Lantern x={790} y={250} t={t} floorY={1650} width={380} />
              <g transform="translate(200 610)">
                <NamePlate w={680} lines={['BARTHOLOMEW', 'CHASSENÉE']} p={p} />
              </g>
              <Who2 who="lawyer" x={540} y={1690} s={1.0} expr={t >= C.chassenee ? 'sly' : 'neutral'} look={t >= C.chassenee ? 0.2 : -0.4} lookY={t < C.chassenee ? -0.6 : 0} tilt={t >= C.chassenee ? 5 : -3} t={t} />
              <rect x={210} y={1300} width={660} height={420} rx={12} fill="#6b4329" stroke={OUT} strokeWidth={9} />
              <rect x={180} y={1270} width={720} height={50} rx={12} fill="#8a5a36" stroke={OUT} strokeWidth={9} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 19 · "DEFENDED A BUNCH OF RATS." (i ratti sul banco degli imputati) */
export const Rats25: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.rats, {x: 430, y: 1280, z: 2.3, r: -3}],
    [C.rats + 0.1, {x: 600, y: 1230, z: 1.42, r: 0}, 'power3.out'],
    [S.argument, {x: 610, y: 1225, z: 1.38, r: 1}],
  ]);
  return (
    <Court2D
      id="rats"
      t={t}
      cam={cam}
      pig={null}
      rats={ramp(t, S.rats + 0.05, C.rats + 0.1, 'none')}
      ratLook={Math.sin(t * 4)}
      judge={{expr: t >= C.rats ? 'surprised' : 'annoyed', look: -0.6, lookY: 0.6}}
      lawyer={{x: 860, expr: 'happy', armL: 100 * ramp(t, C.defended, C.defended + 0.25, 'back.out(2)'), look: -0.8}}
    />
  );
};

/* ---------------------------------------------------------------- 20 · "HIS ARGUMENT?" (primissimo piano) */
export const Argument25: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.argument, {x: 850, y: 1180, z: 2.4, r: 3}],
    [C.argument + 0.05, {x: 850, y: 1170, z: 2.9, r: -2}, 'power4.out'],
    [S.clients, {x: 850, y: 1165, z: 3.0, r: -3}],
  ]);
  return (
    <Court2D
      id="argument"
      t={t}
      cam={cam}
      pig={null}
      rats={1}
      crowd={false}
      lawyer={{x: 860, expr: 'sly', armR: 150 * ramp(t, C.argument - 0.1, C.argument + 0.12, 'back.out(2)'), look: 0.4, tilt: 6}}
    />
  );
};

/* ---------------------------------------------------------------- 21 · "HIS CLIENTS COULDN'T COME TO COURT…" (ratti nei buchi del muro) */
const HOLES: [number, number][] = [
  [110, 1500],
  [330, 1500],
  [550, 1500],
];
export const Clients25: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.clients, {x: 540, y: 1420, z: 1.4, r: -2}],
    [C.court, {x: 580, y: 1430, z: 1.5, r: 1}, 'sine.inOut'],
    [S.cats, {x: 600, y: 1440, z: 1.6, r: 3}, 'power2.in'],
  ]);
  const shakeHead = t >= C.court ? Math.sin((t - C.court) * 18) * Math.exp(-(t - C.court) * 2) : 0;
  return (
    <World2D
      id="clients"
      cam={cam}
      bg="#1a120c"
      layers={[
        {
          depth: 1,
          node: (
            <g>
              <defs>
                {HOLES.map(([x, y], i) => (
                  <clipPath key={i} id={`hole${i}`}>
                    <path d={`M ${x - 90} ${y} Q ${x - 90} ${y - 130} ${x} ${y - 130} Q ${x + 90} ${y - 130} ${x + 90} ${y} Z`} />
                  </clipPath>
                ))}
              </defs>
              <StoneHall floorY={1500} />
              <RatWall holes={HOLES} />
              {HOLES.map(([x, y], i) => {
                const pop = ramp(t, S.clients + 0.1 + i * 0.15, S.clients + 0.35 + i * 0.15, 'back.out(2)');
                return (
                  <g key={i} clipPath={`url(#hole${i})`}>
                    <g transform={`translate(${x - 150 + pop * 70} ${y + 6}) scale(1.9)`}>
                      <Rat look={shakeHead * 2 + 0.5} color={i === 1 ? '#7a6e60' : '#8d8d96'} />
                    </g>
                  </g>
                );
              })}
              <rect x={-600} y={1500} width={2300} height={900} fill="#5a4630" />
              <Lantern x={420} y={760} t={t} floorY={1580} width={420} />
              <g transform="translate(680 1700)">
                <SignPost text="COURT" dir={1} swing={Math.sin(t * 1.6) * 2} />
              </g>
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 23 · "INSECTS GOT IT WORSE:" (campo di grano e insetti) */
export const Insects25: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.insects, {x: 540, y: 1400, z: 1.9, r: 3}],
    [C.worse + 0.05, {x: 580, y: 1390, z: 2.2, r: -2}, 'power3.out'],
    [S.excomm, {x: 590, y: 1385, z: 2.3, r: -3}],
  ]);
  const r = rand(4);
  const bugs = Array.from({length: 9}, () => ({x: r() * 900 + 90, y: 1330 + r() * 60, sp: 30 + r() * 50, ph: r(), fly: r() < 0.35}));
  return (
    <World2D
      id="insects"
      cam={cam}
      bg="#2a2a48"
      layers={[
        {
          depth: 0.7,
          dof: true,
          node: (
            <g>
              <defs>
                <linearGradient id="fieldSky" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#2a2a58" />
                  <stop offset="70%" stopColor="#b8704a" />
                  <stop offset="100%" stopColor="#f0b060" />
                </linearGradient>
              </defs>
              <rect x={-600} y={-600} width={2300} height={1900} fill="url(#fieldSky)" />
              <rect x={-600} y={1280} width={2300} height={1200} fill="#6a5a2a" />
              {Array.from({length: 26}, (_, i) => <Wheat key={i} x={-300 + i * 70} y={1300} h={300} t={t} seed={i} />)}
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <rect x={-600} y={1450} width={2300} height={900} fill="#5a4a24" />
              {bugs.map((b, i) => {
                const x = b.x + (t - S.insects) * b.sp * (i % 2 ? 1 : -1);
                const y = b.fly ? b.y - 230 + Math.sin(t * 9 + i) * 26 : b.y + 40;
                const freeze = t >= C.worse ? 1 : 0;
                return (
                  <g key={i} transform={`translate(${x} ${y}) scale(${(i % 2 ? 1 : -1) * 1.5} 1.5) rotate(${b.fly ? -10 : 0})`}>
                    {b.fly && (
                      <g opacity={0.6}>
                        <ellipse cx={-6} cy={-50} rx={30} ry={12} fill="#e6f2ff" transform={`rotate(${-30 + Math.sin(t * 60 + i) * 25} -6 -40)`} />
                        <ellipse cx={10} cy={-50} rx={30} ry={12} fill="#e6f2ff" transform={`rotate(${30 + Math.cos(t * 60 + i) * 25} 10 -40)`} />
                      </g>
                    )}
                    <Bug phase={freeze ? 0 : t * 4 + b.ph} color={['#3f6b3a', '#6b3a2a', '#2a4a6b'][i % 3]} />
                  </g>
                );
              })}
            </g>
          ),
        },
        {
          depth: 1.35,
          node: (
            <g>
              {[-80, 120, 900, 1100].map((x, i) => <Wheat key={i} x={x} y={2050} h={700} t={t} seed={i + 40} />)}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 24 · "CHURCH COURTS COULD HIT THEM WITH EXCOMMUNICATION," */
export const Excomm25: React.FC<{t: number}> = ({t}) => {
  const p = ramp(t, C.excommunication - 0.1, C.excommunication + 0.35, 'power2.out');
  const cam = camAt(t, [
    [S.excomm, {x: 560, y: 1060, z: 1.2, r: -2}],
    [C.hit + 0.05, {x: 580, y: 1010, z: 1.3, r: 1}, 'power3.out'],
    [C.excommunication + 0.1, {x: 600, y: 940, z: 1.36, r: -1}, 'power2.out'],
    [S.kick, {x: 605, y: 930, z: 1.4, r: -2}],
  ]);
  return (
    <World2D
      id="excomm"
      cam={cam}
      bg="#10141c"
      layers={[
        {
          depth: 0.85,
          dof: true,
          node: (
            <g>
              <ChurchWall t={t} />
              <GodRays x={540} y={540} t={t} />
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <Lantern x={760} y={280} t={t} floorY={1600} width={360} />
              <Who2 who="bishop" x={380} y={1500} s={0.8} expr={t >= C.excommunication ? 'sly' : 'annoyed'} look={0.6} lookY={0.6} armR={110 * ramp(t, C.excommunication - 0.2, C.excommunication + 0.1, 'back.out(2)')} shadow={false} t={t} />
              <g transform="translate(150 1210)">
                <Pulpit w={460} h={420} />
              </g>
              <g transform={`translate(560 570) rotate(${4 + Math.sin(t * 2) * 1})`}>
                <Scroll w={410} title="EXCOMMUNICATIO" lines={['Bugs:', 'OUT!']} p={p} seal />
              </g>
            </g>
          ),
        },
        {
          depth: 1.18,
          node: (
            <g>
              {[180, 420, 660, 900].map((x, i) => (
                <g key={i} transform={`translate(${x} ${1820 + Math.sin(t * 5 + i) * 4}) scale(${(i % 2 ? -1 : 1) * 2.2} 2.2) rotate(-12)`}>
                  <Bug phase={t * 3 + i} color={['#3f6b3a', '#6b3a2a', '#2a4a6b', '#4a3a6b'][i]} />
                </g>
              ))}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 25 · "OFFICIALLY KICKING THE BUGS OUT OF THE CHURCH." (scopa, porte che sbattono) */
export const Kick25: React.FC<{t: number}> = ({t}) => {
  const open = 1 - ramp(t, C.out + 0.05, C.church2, 'power3.in');
  const cam = camAt(t, [
    [S.kick, {x: 540, y: 1180, z: 1.3, r: 2}],
    [C.church2, {x: 540, y: 1100, z: 1.55, r: -1}, 'power2.in'],
    [C.church2 + 0.26, {x: 540, y: 1078, z: 2.45, r: 0}, 'power3.out'],
  ]);
  const sweep = Math.sin(clamp((t - C.kicking + 0.15) / 0.5, 0, 3) * Math.PI) * 35;
  const r = rand(9);
  const bugs = Array.from({length: 10}, (_, i) => ({x0: 120 + r() * 840, y0: 1640 + r() * 160, at: C.kicking + 0.05 + i * 0.09, arc: 200 + r() * 300}));
  const DOOR = {x: 290, y: 700, w: 500, h: 760};
  return (
    <World2D
      id="kick"
      cam={cam}
      bg="#10141c"
      layers={[
        {
          depth: 0.9,
          node: (
            <g>
              <StoneHall floorY={1460} tone="cold" />
              <ChurchDoors x={DOOR.x} y={DOOR.y} w={DOOR.w} h={DOOR.h} open={open} />
              <path d={`M ${DOOR.x} ${DOOR.y + DOOR.h} L ${DOOR.x + DOOR.w} ${DOOR.y + DOOR.h} L ${DOOR.x + DOOR.w + 300} 2100 L ${DOOR.x - 300} 2100 Z`} fill="#fff2cc" opacity={0.2 * open} />
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              {bugs.map((b, i) => {
                const p = ramp(t, b.at, b.at + 0.75, 'power1.in');
                if (p >= 1) return null;
                const x = mix(b.x0, DOOR.x + DOOR.w / 2, p);
                const y = mix(b.y0, DOOR.y + DOOR.h - 80, p) - Math.sin(p * Math.PI) * b.arc;
                const s = mix(1.6, 0.35, p);
                return (
                  <g key={i} transform={`translate(${x} ${y}) scale(${s}) rotate(${p * 540})`}>
                    <Bug phase={t * 6 + i} color={['#3f6b3a', '#6b3a2a', '#2a4a6b'][i % 3]} />
                  </g>
                );
              })}
              <Broom x={300 + ramp(t, C.kicking - 0.2, C.out, 'sine.inOut') * 380} y={1880} rot={sweep - 10} />
              <Poof x={540} y={1440} p={ramp(t, C.church2, C.church2 + 0.6)} s={1.6} color="#b8b2a6" soft />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 27 · "EVEN A PIG COULD GET GRILLED… BY A JUDGE." (strisce della "griglia", il giudice si sporge) */
export const Grilled25: React.FC<{t: number}> = ({t}) => {
  const grill = ramp(t, C.grilled - 0.05, C.grilled + 0.12, 'power2.out');
  const lean = ramp(t, C.by - 0.15, C.by + 0.2, 'back.out(1.4)');
  const cam = camAt(t, [
    [S.grilled, {x: 540, y: 1300, z: 1.15, r: -2}],
    [C.grilled + 0.05, {x: 520, y: 1290, z: 1.35, r: 2}, 'power3.out'],
    [C.by, {x: 620, y: 1260, z: 1.25, r: 0}, 'sine.inOut'],
    [C.judge2 + 0.05, {x: 640, y: 1240, z: 1.36, r: -2}, 'power4.out'],
    [S.loop, {x: 640, y: 1240, z: 1.4, r: -2.5}],
  ]);
  const pig = {x: 320, y: 1500, s: 1.5};
  const pigNode = <Pig expr={t >= C.grilled ? 'scared' : 'worried'} sweat look={t >= C.by ? 1 : 0.3} tilt={t >= C.grilled ? -5 : 0} />;
  return (
    <World2D
      id="grilled"
      cam={cam}
      bg="#1a120c"
      layers={[
        {
          depth: 0.8,
          dof: true,
          node: (
            <g>
              <StoneHall floorY={1600} />
              <g transform="translate(510 830)">
                <JudgeBench w={560} h={420} />
              </g>
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <defs>
                <filter id="whiteSil" x="-20%" y="-20%" width="140%" height="140%">
                  <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0" />
                </filter>
                <mask id="pigMask" maskUnits="userSpaceOnUse" x={-600} y={-600} width={2400} height={3200}>
                  <g filter="url(#whiteSil)" transform={`translate(${pig.x} ${pig.y}) scale(${pig.s})`}>
                    {pigNode}
                  </g>
                </mask>
                <pattern id="grillPat" width={90} height={90} patternUnits="userSpaceOnUse" patternTransform="rotate(-30)">
                  <rect width={90} height={90} fill="none" />
                  <rect width={28} height={90} fill="#2a0f06" />
                </pattern>
              </defs>
              <Lantern x={680 + Math.sin(t * 2.2) * 40 * grill} y={260} t={t} floorY={1660} width={420} />
              <g transform={`translate(${pig.x} ${pig.y}) scale(${pig.s})`}>{pigNode}</g>
              <rect x={-200} y={600} width={1500} height={1100} fill="url(#grillPat)" mask="url(#pigMask)" opacity={0.7 * grill} />
              {[0, 1, 2, 3].map((i) => (
                <Poof key={i} x={380 + i * 90} y={1100 - ramp(t, C.grilled + i * 0.12, C.grilled + 0.9 + i * 0.12) * 260} p={ramp(t, C.grilled + i * 0.12, C.grilled + 0.9 + i * 0.12)} s={0.8} color="#f4f1ea" soft />
              ))}
              <rect x={60} y={1440} width={760} height={330} rx={10} fill="#6b4329" stroke={OUT} strokeWidth={9} />
              <rect x={60} y={1440} width={760} height={30} rx={8} fill="#8a5a36" stroke={OUT} strokeWidth={8} />
            </g>
          ),
        },
        {
          depth: 1.15,
          node: (
            <g>
              {lean > 0 && <Who2 who="judge" x={mix(1560, 1060, lean)} y={2060} s={1.35} expr="sly" look={-1} lookY={0.4} tilt={-10 * lean} shadow={false} t={t} />}
            </g>
          ),
        },
      ]}
    />
  );
};

