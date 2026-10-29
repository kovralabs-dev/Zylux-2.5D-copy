import React from 'react';
import {Character, Expr, OUT} from '../../lib/Character';
import {FONT_PRINT} from '../../lib/fonts';
import {camAt, clamp, mix, ramp} from '../../lib/kit';
import {CHIN_R, HUG, Pose, poseAt, wobble} from '../../lib/pose';
import {HangLamp, Typewriter} from '../../lib/propsWW2';
import {WoodGrain} from '../../lib/setsSpy';
import {
  Crate, HandStamp, IdahoPeaks, IdahoSky, INK, KitchenWall, Locomotive, MailCar, MailSack, Notice, PaperConfetti, Porch, PostOfficeWall, Rails, RollingHills, RPOInside, ShipTag, SpecialStamp,
  SteamPuffs, TelegraphPoles,
} from '../../lib/setsIdaho1914';
import {Actor, FLOOR, Shot2D, pathAt, reach, spring, wob} from './common';
import {C, EV, S} from './cues';
import {MayCoat} from './Scenes1';

/* =====================================================================
 * "Mailed May" – inquadrature 13–19:
 *  train    "Then she rode the train."  il treno attraversa le colline dell'Idaho, May guarda dal finestrino del vagone postale
 *  mailcar  "In the mail car."  dentro il vagone: May seduta su un sacco della posta, dondola le gambe
 *  cousin   "A cousin who worked for the post office kept an eye on her,"  il cugino smista le lettere, la controlla, occhiolino
 *  door     "and delivered her right to Grandma's door."  il portico: May bussa, la porta si apre, la nonna l'abbraccia
 *  others   "And May wasn't even the only kid sent by mail."  altri bambini spuntano da sacchi e casse all'ufficio postale
 *  ban      "Postal officials finally had to spell it out: no mailing humans."  il direttore batte a macchina, poi tre timbri
 *  special  "May turned a trip to Grandma's… into a special delivery."  dalla nonna, il timbro gigante SPECIAL DELIVERY
 * ===================================================================== */

/* ---------------------------------------------------------------- 13 · IL TRENO */
const TRAIN_V = 700;
export const TrainScene: React.FC<{t: number}> = ({t}) => {
  const u = t - S.train;
  const lx = 900 + u * TRAIN_V;
  const rail = 1420;
  const peek = clamp((t - (C.rode - 0.1)) / 0.3);
  return (
    <Shot2D
      id="train"
      t={t}
      camFn={(tt) => {
        const uu = tt - S.train;
        return camAt(uu, [[-0.5, {x: 420 + uu * TRAIN_V, y: 1180, z: 0.74}], [1.8, {x: 200 + uu * TRAIN_V, y: 1180, z: 0.88}, 'sine.inOut']]);
      }}
      bg="#7fb6dc"
      hand={0.6}
      layers={[
        {depth: 0.25, node: <IdahoSky t={t} x0={-2000} w={9000} horizon={900} />},
        {depth: 0.45, node: <IdahoPeaks x0={-2000} w={9000} y={960} s={1.3} seed={8} />},
        {depth: 0.7, node: <RollingHills x0={-2000} w={9000} y={1050} seed={9} />},
        {
          depth: 1,
          node: (
            <g>
              <rect x={-2000} y={rail - 40} width={9000} height={3000} fill="#9ab070" />
              <TelegraphPoles x0={-1000} x1={4000} y={rail - 50} gap={520} s={0.8} />
              <Rails x0={-2000} w={9000} y={rail} />
              <SteamPuffs x={lx + 190} y={rail - 560} t={t} speed={1.4} s={1.1} n={11} />
              <MailCar
                x={lx - 940}
                y={rail}
                t={t}
                speed={1.6}
                window={
                  <g transform={`translate(0 ${60 - peek * 50})`}>
                    <g transform="scale(0.26)">
                      <Character who="may" expr="excited" kid bodyless look={0.5} lookY={-0.2} tilt={Math.sin(t * 6) * 4} />
                    </g>
                  </g>
                }
              />
              <Locomotive x={lx} y={rail} t={t} speed={1.6} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 14 · NEL VAGONE POSTALE */
/** May seduta dentro un sacco della posta aperto: si vede dalla vita in su (il bordo del sacco la copre sotto). */
const MayInSack: React.FC<{t: number; x: number; y: number; s: number; pose: Pose; expr: Expr; look?: number; rock?: number; elbowR?: number}> = ({t, x, y, s, pose, expr, look = 0, rock = 0, elbowR}) => {
  const ms = 1.05;
  const feet = -620 * s + 0.72 * ms * 200; // la vita di May all'altezza del bordo del sacco
  return (
    <MailSack x={x} y={y} s={s} open={0.85} rot={rock}
      peek={<g transform={`scale(${1 / s})`}><Actor who="may" kid expr={expr} x={0} y={feet} s={ms} t={t} seed={1} pose={pose} look={look} elbowR={elbowR} onBody={<MayCoat stamps={5} swing={Math.sin(t * 7) * 8} />} hairSway={Math.sin(t * 7 - 0.6) * 8} shadow={false} /></g>} />
  );
};

export const MailcarScene: React.FC<{t: number}> = ({t}) => {
  const rock = Math.sin(t * 7) * 1.2;
  return (
    <Shot2D
      id="mailcar"
      t={t}
      camFn={(tt) => ({...camAt(tt, [[S.mailcar, {x: 520, y: 960, z: 0.98}], [S.cousin, {x: 500, y: 940, z: 1.06}, 'sine.inOut']]), r: Math.sin(tt * 7) * 0.4})}
      bg="#5a3a20"
      hand={0.5}
      layers={[
        {depth: 0.7, node: <RPOInside t={t} winX={300} />},
        {
          depth: 1,
          node: (
            <g transform={`translate(0 ${Math.abs(Math.sin(t * 7)) * 4})`}>
              <HangLamp x={540} y={120} cord={400} floorY={1480} spread={800} t={t * 3} id="mcLamp" shade="#3a4a3a" />
              <MailSack x={820} y={1500} s={0.74} rot={-4} />
              <MayInSack t={t} x={430} y={1500} s={0.8} rock={rock} expr="happy" look={-0.9}
                pose={{armL: 70, armR: 64, elbowL: -40, elbowR: -36, tilt: rock * 3 - 4, lookY: -0.2}} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 15 · IL CUGINO */
const CO_WIN = 500;
const CO_CASE_Y = 700;
/** Centro della casella (riga, colonna) del casellario di RPOInside (winX = CO_WIN, caseY = CO_CASE_Y). */
const CUBBY = (row: number, col: number) => ({x: CO_WIN + 330 + col * 80 + 36, y: CO_CASE_Y + row * 72 + 32});
export const CousinScene: React.FC<{t: number}> = ({t}) => {
  const co = {x: 690, y: 1500, s: 1.18};
  const chest = {x: co.x - 30, y: co.y - 350};
  const keys: [number, {x: number; y: number}, 'io' | 'in' | 'out'][] = [[S.cousin - 0.3, chest, 'io']];
  EV.sorts.forEach((at, i) => {
    const c = CUBBY(i % 3, i % 2 ? 1 : 0);
    keys.push([at - 0.18, {x: chest.x + 20, y: chest.y - 20}, 'io']);
    keys.push([at, c, 'in']);
    keys.push([at + 0.16, {x: chest.x + 40, y: chest.y - 40}, 'out']);
  });
  keys.push([S.door, chest, 'io']);
  const hand = pathAt(t, keys);
  const arm = reach(co, 1, hand.x, hand.y);
  const look = poseAt(t, [[S.cousin, {look: 0.8, tilt: 4}], [C.kept - 0.1, {look: -1, tilt: -8, lean: -3}, 'back'], [S.door, {look: -1, tilt: -6}, 'io']]);
  const wink = t > EV.wink && t < EV.wink + 0.35;
  return (
    <Shot2D
      id="cousin"
      t={t}
      camFn={(tt) => ({...camAt(tt, [[S.cousin, {x: 640, y: 960, z: 0.98}], [C.kept, {x: 540, y: 970, z: 0.92}, 'power2.inOut'], [S.door, {x: 530, y: 970, z: 0.96}]]), r: Math.sin(tt * 7) * 0.3})}
      bg="#5a3a20"
      hand={0.5}
      layers={[
        {depth: 0.92, node: <RPOInside t={t} winX={CO_WIN} caseY={CO_CASE_Y} />},
        {
          depth: 1,
          node: (
            <g>
              <HangLamp x={600} y={120} cord={400} floorY={1480} spread={900} t={t * 3} id="coLamp" shade="#3a4a3a" />
              <Actor who="cousin1914" expr={wink ? 'smug' : t > C.kept ? 'happy' : 'neutral'} x={co.x} y={co.y} s={co.s} t={t} seed={8} pose={{...look, armL: 30, elbowL: -80}} armR={arm.arm} elbowR={arm.elbow} blink={wink || undefined}
                handR={<g transform="translate(0 8) rotate(-20)"><rect x={-40} y={-26} width={80} height={52} fill="#f4ead2" stroke={OUT} strokeWidth={4} /><path d="M -40 -26 L 0 4 L 40 -26" stroke={OUT} strokeWidth={3} fill="none" /></g>} />
              <MayInSack t={t} x={230} y={1500} s={0.72} expr={t > EV.wink ? 'excited' : 'happy'} look={1}
                pose={poseAt(t, [[S.cousin, {armL: 70, armR: 64, elbowL: -40, elbowR: -36}], [EV.wink + 0.1, {armR: 124, elbowR: 30}, 'back']])}
                elbowR={t > EV.wink + 0.1 ? 30 + Math.sin(t * 16) * 26 : undefined} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 16 · LA PORTA DELLA NONNA */
const KNOCKS = [0, 0.3, 0.56, 0.86, 1.18];
const DOOR_X = 640;
export const DoorScene: React.FC<{t: number}> = ({t}) => {
  const floor = 1450;
  const open = ramp(t, EV.door, EV.door + 0.45, 'power2.out');
  // May (di spalle) fa due passi verso la porta, poi bussa: la mano va avanti a ogni colpo (anticipazione indietro)
  const walkU = clamp((t - S.door) / 0.45);
  const mayX = mix(380, 470, ramp(walkU, 0, 1, 'power1.out')) + ramp(t, EV.hug - 0.35, EV.hug, 'power2.inOut') * 90;
  const knock = KNOCKS.reduce((v, k) => {
    const at = EV.knock + k;
    if (t < at - 0.1 || t > at + 0.14) return v;
    return t < at ? -ramp(t, at - 0.1, at - 0.03) * 0.6 + ramp(t, at - 0.03, at) * 1.6 : 1 - ramp(t, at, at + 0.14);
  }, 0);
  const mayPos = {x: mayX, y: floor + 40, s: 1.05, kid: true};
  const knocking = t > EV.knock - 0.25 && t < EV.door + 0.1;
  const kn = reach(mayPos, 1, DOOR_X - 60 + knock * 22, 1060 - knock * 6);
  const hugging = t > EV.hug - 0.25;
  const may = poseAt(t, [
    [S.door, {armL: 10, armR: 14, elbowL: 10, elbowR: 10}],
    [EV.door + 0.05, {armL: 12, armR: 30, elbowL: 10, elbowR: 20}, 'io'],
    [EV.hug - 0.1, {armL: 110, armR: 110, elbowL: 40, elbowR: 40}, 'back'],
    [EV.hug + 0.6, {armL: 100, armR: 100, elbowL: 60, elbowR: 60}, 'io'],
  ]);
  const gma = poseAt(t, [
    [EV.door, {armL: 10, armR: 10, elbowL: 10, elbowR: 10, squat: 0, lean: 0}],
    [EV.door + 0.35, {armL: 74, armR: 74, elbowL: 40, elbowR: 40, squat: 0.1}, 'back'],
    [EV.hug, {...HUG, squat: 0.55, tilt: 8}, 'io'],
    [EV.hug + 0.8, {...HUG, squat: 0.5, tilt: -6}, 'io'],
  ]);
  const gmaProps = {
    who: 'grandma1914' as const, expr: (hugging ? 'happy' : 'excited') as Expr, x: DOOR_X + 10, y: floor, s: 0.9, t, seed: 6, pose: gma,
    mouthOpen: t > EV.door + 0.1 && t < EV.hug - 0.1 ? 0.6 : undefined, shadow: false,
  };
  const co = poseAt(t, [[S.door, {armR: 10, elbowR: 10}], [C.door + 0.25, {armR: 150, elbowR: -100, tilt: 6}, 'back'], [S.others, {armR: 140, elbowR: -96}, 'io']]);
  const coWalk = t < S.door + 0.5;
  return (
    <Shot2D
      id="door"
      t={t}
      camFn={(tt) => camAt(tt, [[S.door, {x: 540, y: 1000, z: 0.9}], [EV.door, {x: 580, y: 990, z: 0.96}, 'sine.inOut'], [S.others, {x: 600, y: 980, z: 1.06}, 'sine.inOut']])}
      bg="#7aa060"
      hand={0.45}
      layers={[
        {
          depth: 1,
          node: (
            <g>
              <Porch x={DOOR_X} floor={floor} open={open} t={t}
                inside={<Actor {...gmaProps} part="body" />} />
              <Actor who="cousin1914" expr="happy" x={coWalk ? mix(60, 200, clamp((t - S.door) / 0.5)) : 200} y={floor + 30} s={1.0} t={t} seed={8} pose={co} look={0.6} walk={coWalk ? (t - S.door) * 9 : undefined} side={coWalk ? 1 : undefined} />
              <Actor who="may" kid back expr="happy" x={mayX} y={mayPos.y} s={mayPos.s} t={t} seed={1} pose={may} armR={knocking ? kn.arm : undefined} elbowR={knocking ? kn.elbow : undefined}
                walk={t < S.door + 0.45 ? (t - S.door) * 11 : undefined} hairSway={wobble(t, EV.hug, 12, 2, 3)} />
              {/* le braccia della nonna escono dalla porta e abbracciano May (solo a porta aperta: mai attraverso la porta chiusa) */}
              {open > 0.7 && <Actor {...gmaProps} part="arms" />}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 17 · GLI ALTRI BAMBINI SPEDITI */
export const OthersScene: React.FC<{t: number}> = ({t}) => {
  const pop = (i: number) => spring(t, EV.pops[i], 0.35, 2.4);
  const kidUp = (i: number, depth = 360) => (1 - pop(i)) * depth;
  const crate = {x: 200, y: 1500};
  return (
    <Shot2D
      id="others"
      t={t}
      camFn={(tt) => camAt(tt, [[S.others, {x: 480, y: 1000, z: 0.94}], [C.only, {x: 560, y: 990, z: 0.96}, 'sine.inOut'], [S.ban, {x: 640, y: 990, z: 1.0}, 'sine.inOut']])}
      bg="#2a1d16"
      hand={0.45}
      layers={[
        {
          depth: 0.65,
          node: (
            <g>
              <PostOfficeWall t={t} caseX={380} floor={1500} />
              <HangLamp x={560} y={120} cord={400} floorY={1450} spread={1000} t={t} id="otLamp" />
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <rect x={-600} y={1470} width={2300} height={800} fill="#6a4a2e" />
              <Actor who="clerk1914" expr={t > C.kid ? 'surprised' : 'worried'} x={1060} y={1440} s={0.92} t={t} seed={4} pose={{...CHIN_R, tilt: Math.sin(t * 2) * 6}} look={-0.8} />
              {/* il bambino nella cassa (non può uscire dal fondo della cassa) */}
              <clipPath id="otCrate">
                <rect x={-400} y={-1000} width={1200} height={crate.y - 12 + 1000} />
              </clipPath>
              <g clipPath="url(#otCrate)">
                <Actor who="boy1914" kid expr="excited" x={crate.x} y={crate.y - 20 + kidUp(0)} s={1.05} t={t} seed={3} pose={{armL: 110, armR: 120, elbowL: 20, elbowR: 30}} shadow={false}
                  onBody={<g transform="translate(40 -420)"><ShipTag lines={['PARCEL POST', 'FRAGILE!']} w={150} h={90} s={0.9} string={20} /></g>} />
              </g>
              <Crate x={crate.x} y={crate.y} w={440} h={300} label="THIS SIDE UP" />
              {/* la bambina nel sacco della posta */}
              <MailSack x={560} y={1500} s={0.74} open={pop(1)} peek={<g transform={`translate(0 ${-460 + kidUp(1, 300) / 0.74}) scale(${1 / 0.74})`}><Actor who="girl1914" kid expr="happy" x={0} y={0} s={1.05} t={t} seed={7} pose={{armL: 120, armR: 24, elbowL: 30, elbowR: 30}} shadow={false} /></g>} />
              {/* un altro sacco: spunta il ragazzo dei giornali */}
              <MailSack x={860} y={1520} s={0.64} rot={4} open={pop(2)} peek={<g transform={`translate(0 ${-470 + kidUp(2, 300) / 0.64}) scale(${1 / 0.64})`}><Actor who="newsboy" kid expr="sly" x={0} y={0} s={1.0} t={t} seed={9} pose={{armL: 20, armR: 140, elbowL: 30, elbowR: 20}} shadow={false} /></g>} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 18 · IL DIVIETO */
export const BanScene: React.FC<{t: number}> = ({t}) => {
  const typing = t > EV.typing - 0.1 && t < EV.typing + 0.6;
  const pm = poseAt(t, [
    [S.ban, {armL: 30, armR: 30, elbowL: -60, elbowR: -60, tilt: 0}],
    [EV.typing - 0.1, {armL: 44, armR: 44, elbowL: -30, elbowR: -30, tilt: -6, lean: 2}, 'io'],
    [EV.typing + 0.7, {armL: 30, armR: 30, elbowL: -60, elbowR: -60, tilt: 0}, 'io'],
  ]);
  const pmPos = {x: 470, y: 1500, s: 1.08};
  const key = {x: 760 + (typing ? Math.sin(t * 31) * 40 : 0), y: 1040 + (typing ? Math.abs(Math.sin(t * 40)) * 14 : 0)};
  const type = reach(pmPos, 1, key.x, key.y);
  const restR = reach(pmPos, 1, 640, 1146);
  const restL = reach(pmPos, -1, 360, 1146);
  const pmProps = {
    who: 'postmaster1914' as const, expr: (t > EV.typing ? 'angry' : 'annoyed') as Expr, x: pmPos.x, y: pmPos.y, s: pmPos.s, t, seed: 11, pose: pm,
    armR: typing ? type.arm : restR.arm, elbowR: typing ? type.elbow : restR.elbow, armL: restL.arm, elbowL: restL.elbow, look: 0.5, lookY: 0.6, shadow: false,
  };
  // gli stamp del notice: il timbro a mano scende e colpisce
  const stampP = (i: number) => clamp((t - (EV.bans[i] - 0.12)) / 0.12);
  const sx = [540, 520, 560];
  const sy = [2050, 2220, 2390];
  const stampKeys: [number, {x: number; y: number}, 'io' | 'in' | 'out'][] = [[C.out, {x: 900, y: 1700}, 'io']];
  EV.bans.forEach((at, i) => {
    stampKeys.push([at - 0.18, {x: sx[i] + 30, y: sy[i] - 260}, 'out']);
    stampKeys.push([at, {x: sx[i], y: sy[i] - 120}, 'in']);
    stampKeys.push([at + 0.12, {x: sx[i] + 20, y: sy[i] - 200}, 'out']);
  });
  stampKeys.push([EV.bans[2] + 0.45, {x: 980, y: 1760}, 'io']);
  stampKeys.push([S.special, {x: 1000, y: 1700}, 'io']);
  const stampPos = pathAt(t, stampKeys);
  return (
    <Shot2D
      id="ban"
      t={t}
      camFn={(tt) => camAt(tt, [[S.ban, {x: 580, y: 900, z: 0.96}], [C.out - 0.1, {x: 600, y: 900, z: 1.04}, 'sine.inOut'], [C.no - 0.12, {x: 540, y: 2180, z: 1.0}, 'power3.inOut'], [S.special, {x: 540, y: 2200, z: 1.05}]])}
      bg="#2a1d16"
      hand={0.4}
      layers={[
        {
          depth: 1,
          node: (
            <g>
              {/* ufficio del direttore (in alto) */}
              <WoodGrain x={-500} y={-400} w={2100} h={1700} base="#5a3a24" dark="#3e2616" seed={21} vertical />
              <g transform="translate(860 360)">
                <rect x={-150} y={-200} width={300} height={380} fill="#e9dcb8" stroke={OUT} strokeWidth={9} />
                <text x={0} y={-130} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={30} fill={INK}>POST OFFICE</text>
                <text x={0} y={-94} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={30} fill={INK}>DEPARTMENT</text>
                <circle cx={0} cy={40} r={80} fill="none" stroke="#1d2a5a" strokeWidth={8} />
                <path d="M -40 40 L 40 40 M 0 0 L 0 80" stroke="#1d2a5a" strokeWidth={8} />
              </g>
              <HangLamp x={400} y={120} cord={400} floorY={1150} spread={700} t={t} id="bnLamp" shade="#2f3a5a" />
              {/* strati: corpo dietro la scrivania → scrivania → macchina da scrivere → braccia (le mani sui tasti e sul piano) */}
              <Actor {...pmProps} part="body" />
              <rect x={-500} y={1150} width={2100} height={60} fill="#7a4a26" stroke={OUT} strokeWidth={9} />
              <rect x={-500} y={1206} width={2100} height={300} fill="#5a3418" stroke={OUT} strokeWidth={8} />
              <Typewriter x={840} y={1072} s={0.64} t={t} typing={typing} carriage={clamp((t - EV.typing) / 0.6)} />
              <Actor {...pmProps} part="arms" />
              {/* sotto: il piano della scrivania con l'avviso (la camera scende qui) */}
              <rect x={-500} y={1500} width={2100} height={2000} fill="#6a4026" />
              <WoodGrain x={-500} y={1500} w={2100} h={2000} base="#7a4a2a" dark="#5a3418" seed={22} />
              <g transform="translate(540 2160) rotate(-2)">
                <Notice w={820} h={1040} words={[{text: 'NO', p: stampP(0), size: 150}, {text: 'MAILING', p: stampP(1), size: 120}, {text: 'HUMANS!', p: stampP(2), size: 130}]} />
              </g>
              {t > C.out - 0.2 && (
                <g transform={`translate(${stampPos.x} ${stampPos.y}) scale(1.3)`}>
                  <HandStamp s={1} />
                </g>
              )}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 19 · SPECIAL DELIVERY */
export const SpecialScene: React.FC<{t: number}> = ({t}) => {
  const st = clamp((t - (EV.special - 0.12)) / 0.12);
  const cheer = t > EV.special;
  const may = poseAt(t, [
    [S.special, {armL: 60, armR: 60, elbowL: -60, elbowR: -60, tilt: 6}],
    [C.grandmas2, {armL: 70, armR: 66, elbowL: -70, elbowR: -64, tilt: 10}, 'io'],
    [EV.special - 0.15, {armL: 20, armR: 20, elbowL: 20, elbowR: 20, squat: 0.3, tilt: 0}, 'io'],
    [EV.special + 0.1, {armL: 130, armR: 130, elbowL: 10, elbowR: 10, squat: 0}, 'back'],
  ]);
  const gma = poseAt(t, [
    [S.special, {...HUG, squat: 0.3, lean: -6, tilt: -10}],
    [C.grandmas2 + 0.2, {...HUG, squat: 0.3, lean: -10, tilt: -14}, 'io'],
    [EV.special - 0.1, {armL: 30, armR: 30, elbowL: 30, elbowR: 30, squat: 0.1, lean: 0, tilt: 0}, 'io'],
    [EV.special + 0.15, {armL: 110, armR: 110, elbowL: 30, elbowR: 30, squat: 0, tilt: 8}, 'back'],
  ]);
  const gpa = poseAt(t, [[S.special, {armL: 30, armR: 30, elbowL: -90, elbowR: -90, tilt: 6}], [EV.special + 0.1, {armL: 120, armR: 20, elbowL: 30, elbowR: -60, tilt: -6}, 'back']]);
  const jump = cheer && t < EV.special + 0.6 ? Math.sin(((t - EV.special) / 0.6) * Math.PI) * 70 : 0;
  return (
    <Shot2D
      id="special"
      t={t}
      camFn={(tt) => camAt(tt, [[S.special, {x: 540, y: 960, z: 1.18}], [EV.special - 0.1, {x: 540, y: 940, z: 1.26}, 'sine.inOut'], [S.loop, {x: 540, y: 960, z: 1.12}, 'power2.out']])}
      bg="#8a6440"
      hand={0.45}
      layers={[
        {depth: 0.7, node: <KitchenWall t={t} night={false} winX={540} cal={false} />},
        {
          depth: 1,
          node: (
            <g>
              <rect x={-600} y={1480} width={2300} height={800} fill="#6a4a2e" />
              <Actor who="grandpa1914" expr={cheer ? 'excited' : 'happy'} x={890} y={1500} s={1.0} t={t} seed={12} pose={gpa} look={-0.7} />
              <Actor who="grandma1914" expr={cheer ? 'excited' : 'happy'} x={330} y={1500} s={1.02} t={t} seed={6} pose={gma} look={0.6} lookY={0.3} />
              <Actor who="may" kid expr={cheer ? 'excited' : 'happy'} x={560} y={1500} s={1.12} t={t} seed={1} pose={may} dy={-jump} look={-0.3} onBody={<MayCoat stamps={5} swing={wob(t, EV.special, 14, 2.5, 3)} />} hairSway={wobble(t, EV.special, 16, 2, 3)} />
            </g>
          ),
        },
        {
          depth: 1.05,
          node: (
            <g>
              <SpecialStamp x={540} y={560} p={st} s={0.98} />
              <PaperConfetti t={t} at={EV.special + 0.05} n={70} />
            </g>
          ),
        },
      ]}
    />
  );
};
