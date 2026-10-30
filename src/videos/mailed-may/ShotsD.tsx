import React from 'react';
import {Expr, OUT} from '../../lib/Character';
import {Glint, Glow} from '../../lib/fx';
import {camAt, clamp, mix, ramp} from '../../lib/kit';
import {poseAt, wobble} from '../../lib/pose';
import {MailSack} from '../../lib/setsIdaho1914';
import {FlyingLetter, GrandmaPorch, HangingLantern, RPOCar, SortingCase} from '../../lib/winter1914/indoor';
import {CanyonWall, FrozenRiver, Loco, Pine, RailCar, SnowRange, SteamPlume, Snowfall, Trestle, WINTER, WinterSky} from '../../lib/winter1914/outdoor';
import {Actor, Shot2D, pathAt, reach, spring} from './common';
import {C, EV, S} from './cues';
import {MayCoat} from './ShotsA';

/* =====================================================================
 * "Mailed May" v3 – inquadrature 17–20 (train, mailcar, cousin, door). Vedi lo storyboard in cues.ts.
 * ===================================================================== */

/* ---------------------------------------------------------------- 17 · IL TRENO SUL PONTE DI LEGNO NEL CANYON */
/* Tramonto d'inverno: il treno (locomotiva + vagone postale) attraversa un alto ponte a cavalletti sopra il fiume
 * ghiacciato, col vapore che resta indietro. La camera lo accompagna in panoramica. Il treno sta a metà schermo. */
const RAIL = 1000;
const ground = (x: number) => {
  const u = clamp((x + 700) / 2600);
  return mix(1120, 1880, Math.sin(u * Math.PI) ** 0.7);
};
export const TrainScene: React.FC<{t: number}> = ({t}) => {
  const u = (t - S.train) / (S.mailcar - S.train);
  const lx = mix(-150, 1450, u);
  const sTrain = 0.66;
  return (
    <Shot2D
      id="train"
      t={t}
      camFn={(tt) => {
        const uu = (tt - S.train) / (S.mailcar - S.train);
        return {x: mix(330, 820, uu), y: 1010, z: 0.95};
      }}
      bg="#2a1f45"
      hand={0.3}
      layers={[
        {depth: 0.15, node: <WinterSky t={t} id="trSky" mood="dusk" horizon={1080} x0={-1500} w={4200} />},
        {
          depth: 0.3,
          node: (
            <g>
              <circle cx={600} cy={830} r={170} fill="#ffcf8a" opacity={0.9} />
              <Glow id="trSun" x={600} y={830} r={700} color="#ffb070" o={0.55} />
            </g>
          ),
        },
        {depth: 0.4, node: <SnowRange x0={-1500} w={4400} y={1180} h={460} seed={12} rock="#5a4a7a" haze="#c98aa0" hazeO={0.45} />},
        {
          depth: 0.65,
          node: (
            <g>
              <SnowRange x0={-1500} w={4400} y={1300} h={260} seed={14} rock="#4a3f6a" haze="#a07aa0" hazeO={0.3} step={140} />
              {Array.from({length: 24}, (_, i) => <Pine key={i} x={-1300 + i * 170} y={1320 + (i % 3) * 14} h={150 + (i % 4) * 30} seed={i + 90} tone={1} outline={false} />)}
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <CanyonWall x={-700} y={1960} h={860} w={420} side={-1} seed={3} tone="#5e4a72" />
              <CanyonWall x={1900} y={1960} h={860} w={420} side={1} seed={5} tone="#5e4a72" />
              <path d={`M -900 1960 L -700 1880 Q 600 1980 1900 1880 L 2100 1960 L 2100 2600 L -900 2600 Z`} fill="#4a3d5e" />
              <FrozenRiver x0={-800} w={2800} y={1880} t={t} />
              <Trestle x0={-850} x1={2150} y={RAIL} ground={ground} bay={150} />
              {/* il treno: vapore dietro, vagone postale, locomotiva */}
              <SteamPlume x={lx + 190 * sTrain} y={RAIL - 560 * sTrain} t={t} s={0.75} n={14} />
              <RailCar x={lx - 930 * sTrain} y={RAIL - 14} t={t} speed={1.6} s={sTrain} kind="mail" />
              <Loco x={lx} y={RAIL - 14} t={t} speed={1.6} s={sTrain} />
              {/* fischio: sbuffo bianco dal fischietto sopra la cabina */}
              {t < S.train + 0.6 && (
                <g opacity={1 - (t - S.train) / 0.6}>
                  {[0, 1, 2].map((i) => <circle key={i} cx={lx - 300 * sTrain + i * 14} cy={RAIL - 560 * sTrain - 30 - (t - S.train) * 260 - i * 26} r={18 + (t - S.train) * 70 + i * 6} fill="#ffffff" opacity={0.85} />)}
                </g>
              )}
            </g>
          ),
        },
        {
          depth: 1.3,
          node: (
            <g>
              <Pine x={-260} y={2160} h={1000} seed={95} />
              <Pine x={2100} y={2200} h={1100} seed={96} />
              <Snowfall t={t} area={[-900, -900, 3800, 3400]} n={30} size={3.4} speed={190} seed={97} blur={3} id="trFg" opacity={0.8} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 18 · NEL VAGONE POSTALE: MAY NEL SACCO */
/* Interno del vagone di notte: May dentro un sacco della posta (spunta solo da metà collo in su: il sacco davanti copre
 * il corpo), la lanterna che dondola, la neve che sfreccia nel finestrino; il vagone rolla e May si guarda attorno. */
const SackMay: React.FC<{t: number; x: number; y: number; s: number; sway: number; expr: Expr; look: number; lookY?: number}> = ({t, x, y, s, sway, expr, look, lookY = 0}) => (
  <MailSack x={x} y={y} s={s} rot={sway} open={0.6}
    peek={<Actor who="may" kid expr={expr} x={0} y={-330} s={1.25} t={t} seed={1} look={look} lookY={lookY} tilt={-sway * 1.5} shadow={false} blush={0.45}
      pose={{armL: 20, armR: 20, elbowL: 20, elbowR: 20}} hairSway={sway * 2} onBody={<MayCoat ink={1} tag={false} />} />} />
);
export const MailcarScene: React.FC<{t: number}> = ({t}) => {
  const sway = Math.sin(t * 2.4) * 2.2 + Math.sin(t * 5.3) * 0.6;
  const lookAround = Math.sin((t - S.mailcar) * 3.2);
  return (
    <Shot2D
      id="mailcar"
      t={t}
      camFn={(tt) => {
        const c = camAt(tt, [[S.mailcar - 0.2, {x: 550, y: 1010, z: 1.0}], [S.cousin, {x: 540, y: 990, z: 1.1}, 'sine.inOut']]);
        return {...c, r: Math.sin(tt * 2.4) * 1.2};
      }}
      bg="#3a2414"
      hand={0.5}
      layers={[
        {depth: 0.75, node: <RPOCar t={t} id="mcCar" sway={sway} />},
        {
          depth: 1,
          node: (
            <g>
              <Glow id="mcWarm" x={620} y={900} r={900} color="#ffcf8a" o={0.25} />
              <SackMay t={t} x={540} y={1800} s={1.15} sway={sway * 0.6} expr={t > C.car ? 'excited' : 'happy'} look={lookAround * 0.9} lookY={-0.2} />
              {/* altri sacchi accanto */}
              <MailSack x={150} y={1840} s={0.95} rot={-10} />
              <MailSack x={960} y={1850} s={0.9} rot={9} />
            </g>
          ),
        },
        {depth: 1, node: <HangingLantern id="mcLamp" x={880} y={230} t={t} floorY={1800} swing={7} cord={330} />},
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 19 · IL CUGINO: "KEPT AN EYE ON HER" */
/* Il cugino smista le lettere lanciandole nelle caselle (la mano parte e la lettera vola a parabola); su "post office"
 * si gira e passa DIETRO il casellario (il mobile lo copre del tutto); su "kept an eye" il suo occhio spunta da una
 * casella vuota e ci fa l'occhiolino (noi siamo May). */
const CASE = {x: 560, y: 520, cols: 6, rows: 6, cell: 92};
const caseW = CASE.cols * CASE.cell + 44;
const caseH = CASE.rows * CASE.cell + 44;
const CABINET_TOP = CASE.y + caseH - 20;
const cubby = (row: number, col: number) => ({x: CASE.x + col * CASE.cell + 42, y: CASE.y + row * CASE.cell + 42});
const THROWS: [number, number, number][] = [[EV.sorts[0], 4, 0], [EV.sorts[1], 2, 1], [EV.sorts[2], 5, 2], [EV.sorts[3], 1, 0], [EV.sorts[4], 3, 3]];
export const CousinScene: React.FC<{t: number}> = ({t}) => {
  const CZ = {x: 330, y: 1560, s: 1.12};
  // camminata dietro il mobile: dal punto di lancio verso destra, di profilo
  const walkU = ramp(t, EV.duck - 0.15, EV.duck + 0.45, 'power1.inOut');
  const walking = walkU > 0 && walkU < 1;
  const cx = mix(CZ.x, CZ.x + 520, walkU);
  // lancio: la mano va indietro e scatta verso la casella; la lettera parte dalla mano a fine scatto
  let hand = {x: 600, y: 1150};
  let throwing = false;
  for (const [at] of THROWS) {
    if (t > at - 0.18 && t < at + 0.12) {
      const k = (t - (at - 0.18)) / 0.3;
      hand = k < 0.5 ? {x: mix(560, 520, k * 2), y: mix(1150, 1190, k * 2)} : {x: mix(520, 640, (k - 0.5) * 2), y: mix(1190, 1060, (k - 0.5) * 2)};
      throwing = true;
    }
  }
  const armR = reach(CZ, 1, hand.x, hand.y, 1);
  const sorter = {who: 'cousin1914' as const, expr: (throwing ? 'excited' : 'happy') as Expr, ...CZ, t, seed: 6, look: 0.8, lookY: -0.3, shadow: false,
    pose: {armR: armR.arm, elbowR: armR.elbow, armL: 20, elbowL: -40, tilt: throwing ? 6 : 2}};
  const eyeP = clamp((t - EV.eyeIn) / 0.18);
  const wink = t > EV.wink && t < EV.wink + 0.35 ? Math.sin(((t - EV.wink) / 0.35) * Math.PI) : 0;
  const eyeCell = cubby(2, 2);
  return (
    <Shot2D
      id="cousin"
      t={t}
      camFn={(tt) => camAt(tt, [[S.cousin - 0.2, {x: 600, y: 1020, z: 1.0}], [EV.duck, {x: 640, y: 980, z: 1.04}, 'sine.inOut'], [EV.eyeIn + 0.1, {x: eyeCell.x, y: eyeCell.y + 110, z: 1.9}, 'power2.inOut'], [S.door, {x: eyeCell.x, y: eyeCell.y + 105, z: 2.0}]])}
      bg="#3a2414"
      hand={0.45}
      layers={[
        {depth: 0.75, node: <RPOCar t={t} id="csCar" sway={Math.sin(t * 2.4) * 2} />},
        {
          depth: 1,
          node: (
            <g>
              <Glow id="csWarm" x={600} y={900} r={900} color="#ffcf8a" o={0.22} />
              {/* il cugino: prima a sinistra che smista (busto dietro, braccio davanti al casellario), poi di profilo passa
                  dietro il mobile (tutto dietro) */}
              {walking || walkU >= 1 ? (
                <Actor who="cousin1914" expr="happy" x={cx} y={CZ.y} s={CZ.s} t={t} seed={6} side={1} walk={(t - EV.duck) * Math.PI * 2 * 1.6} shadow={false} />
              ) : (
                <Actor {...sorter} part="body" />
              )}
              {/* casellario e mobile sotto (coprono il cugino quando ci passa dietro) */}
              <SortingCase x={CASE.x} y={CASE.y} t={t} id="csCase" cols={CASE.cols} rows={CASE.rows} cell={CASE.cell} eye={[2, 2]} eyeP={eyeP} look={-0.4} wink={wink} />
              <rect x={CASE.x - 40} y={CABINET_TOP} width={caseW + 70} height={CZ.y + 40 - CABINET_TOP} fill="#5a3418" stroke={OUT} strokeWidth={9} />
              {[0, 1, 2].map((i) => <rect key={i} x={CASE.x - 10 + i * 205} y={CABINET_TOP + 40} width={180} height={CZ.y - CABINET_TOP - 60} rx={8} fill="#6a3c1e" stroke="#3a2010" strokeWidth={6} />)}
              {!(walking || walkU >= 1) && <Actor {...sorter} part="arms" />}
              {/* lettere in volo verso le caselle */}
              {THROWS.map(([at, row, col], i) => {
                const k = (t - at) / 0.32;
                if (k <= 0 || k >= 1) return null;
                const to = cubby(row, col);
                const from = {x: 650, y: 1050};
                return <FlyingLetter key={i} x={mix(from.x, to.x, k)} y={mix(from.y, to.y, k) - Math.sin(k * Math.PI) * 120} rot={k * 540} s={0.9} />;
              })}
              {wink > 0.5 && <Glint x={eyeCell.x + 50} y={eyeCell.y - 40} t={t} at={EV.wink + 0.1} d={0.4} s={0.7} />}
            </g>
          ),
        },
        {depth: 1, node: <HangingLantern id="csLamp" x={300} y={300} t={t} floorY={1560} swing={6} cord={360} />},
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 20 · LA PORTA DELLA NONNA */
/* Portico al crepuscolo con la neve: il cugino bussa (la mano tocca davvero la porta), May accanto saltella; la porta si
 * apre, la luce calda si allarga sulla neve e la nonna sulla soglia (ritagliata nel vano) spalanca le braccia. */
const PORCH = {x: 640, floor: 1360};
export const DoorScene: React.FC<{t: number}> = ({t}) => {
  const open = ramp(t, EV.doorOpen, EV.doorOpen + 0.45, 'power2.out');
  const cz = {x: 280, y: PORCH.floor, s: 1.0};
  const doorX = PORCH.x - 150 + 18;
  const knocks = [EV.knock, EV.knock + 0.3, EV.knock + 0.56];
  let kx = doorX;
  let ky = PORCH.floor - 470;
  let knocking = false;
  if (t > EV.knock - 0.35 && t < knocks[2] + 0.35) {
    knocking = true;
    // pugno che va e viene sulla porta: tocca il legno a ogni colpo
    const near = knocks.reduce((m, k) => Math.min(m, Math.abs(t - k)), 9);
    kx = doorX - 30 * clamp(near / 0.1);
    ky = PORCH.floor - 470 - 20 * clamp(near / 0.1);
  }
  const arm = reach(cz, 1, knocking ? kx : cz.x + 140, knocking ? ky : PORCH.floor - 330, 1);
  const hug = t > EV.hug2 - 0.15;
  const may = poseAt(t, [[S.door - 0.2, {armL: 20, armR: 20, elbowL: 20, elbowR: 20}], [EV.doorOpen + 0.2, {armL: 30, armR: 30, elbowL: 20, elbowR: 20}, 'io'], [EV.hug2, {armL: 80, armR: 80, elbowL: 40, elbowR: 40}, 'back']]);
  const hop = hug ? Math.abs(Math.sin((t - EV.hug2) * Math.PI * 2.4)) * 40 : 0;
  const gma = poseAt(t, [[EV.doorOpen, {armL: 20, armR: 20, elbowL: -40, elbowR: -40}], [C.door, {armL: 56, armR: 56, elbowL: -70, elbowR: -70, tilt: -6}, 'back']]);
  return (
    <Shot2D
      id="door"
      t={t}
      camFn={(tt) => camAt(tt, [[S.door - 0.3, {x: 640, y: 1000, z: 0.88}], [EV.doorOpen, {x: 640, y: 970, z: 0.94}, 'sine.inOut'], [S.papers + 0.3, {x: 650, y: 950, z: 1.02}, 'power2.inOut']])}
      bg="#2a2848"
      hand={0.35}
      layers={[
        {depth: 0.3, node: <WinterSky t={t} id="drSky" mood="dusk" horizon={1500} x0={-1400} w={4000} stars />},
        {
          depth: 1,
          node: (
            <g>
              <GrandmaPorch x={PORCH.x} floor={PORCH.floor} t={t} id="drPorch" open={open}
                inside={<Actor who="grandma1914" expr={open > 0.6 ? 'excited' : 'surprised'} x={PORCH.x} y={PORCH.floor + 10} s={0.9} t={t} seed={7} pose={gma} look={-0.5} shadow={false} />} />
              <Actor who="cousin1914" expr={open > 0.5 ? 'happy' : 'neutral'} x={cz.x} y={cz.y} s={cz.s} t={t} seed={6} pose={{armR: arm.arm, elbowR: arm.elbow, armL: 20, elbowL: 10, tilt: open > 0.5 ? 8 : 0}} look={open > 0.5 ? 0.8 : 1} />
              {/* May: esultando le braccia stanno davanti alle trecce (non le attraversano) */}
              <Actor who="may" kid part="body" expr={hug ? 'excited' : open > 0.3 ? 'surprised' : 'happy'} x={1000} y={PORCH.floor} s={1.05} t={t} seed={1} pose={may} dy={-hop} look={-0.8}
                hairSway={wobble(t, EV.hug2, 12, 2, 3)} blush={0.5} onBody={<MayCoat ink={1} />} />
              <Actor who="may" kid part="arms" expr="happy" x={1000} y={PORCH.floor} s={1.05} t={t} seed={1} pose={may} dy={-hop} shadow={false} />
              <Snowfall t={t} area={[-700, -900, 2700, 3200]} n={110} size={1.1} speed={90} seed={33} />
            </g>
          ),
        },
        {
          depth: 1.25,
          node: <Snowfall t={t} area={[-900, -900, 3200, 3600]} n={26} size={3.2} speed={150} seed={34} blur={3} id="drFg" opacity={0.85} />,
        },
      ]}
    />
  );
};
