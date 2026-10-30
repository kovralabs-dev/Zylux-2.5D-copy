import React from 'react';
import {Expr, OUT} from '../../lib/Character';
import {FONT_HAND} from '../../lib/fonts';
import {Glint, Glow} from '../../lib/fx';
import {camAt, clamp, mix, ramp} from '../../lib/kit';
import {ARMS_UP, poseAt, wobble} from '../../lib/pose';
import {DIAL_TOP, DialScale, NightKitchen, OilLamp1914, PlankFloor, Table3} from '../../lib/winter1914/indoor';
import {LIMIT_SPOT, LimitPage, Magnifier, NOT_SPOT, NotMailablePage, RED, RuleBookCover} from '../../lib/winter1914/paper';
import {Actor, Shot2D, pathAt, reach, spring} from './common';
import {C, EV, S} from './cues';
import {MayCoat} from './ShotsA';

/* =====================================================================
 * "Mailed May" v3 – inquadrature 6–10 (rules, limit, weigh, nothing, look). Vedi lo storyboard in cues.ts.
 * ===================================================================== */

/* ---------------------------------------------------------------- 6 · I GENITORI SBIRCIANO SOPRA IL REGOLAMENTO */
const BOOK = {x: 540, y: 1330, s: 1.02};
export const RulesScene: React.FC<{t: number}> = ({t}) => {
  // gli occhi leggono riga per riga (sinistra → destra, poi a capo), le pagine fremono a ogni pagina girata
  const read = (ph: number) => {
    const u = ((t * 1.6 + ph) % 1 + 1) % 1;
    return u < 0.82 ? mix(-0.8, 0.8, u / 0.82) : mix(0.8, -0.8, (u - 0.82) / 0.18);
  };
  const flutter = EV.pageTurns.reduce((v, at) => v + Math.max(0, 1 - Math.abs(t - at - 0.15) / 0.25), 0);
  const brow = t > C.parcel - 0.05;
  const dadPos = {x: 350, y: 1500, s: 1.15};
  const momPos = {x: 735, y: 1500, s: 1.12};
  // le mani tengono i bordi del libro DA DIETRO: le braccia si disegnano prima del libro
  const dL = reach(dadPos, -1, BOOK.x - 300, BOOK.y - 80, -1);
  const dR = reach(dadPos, 1, BOOK.x - 60, BOOK.y + 120, -1);
  const mL = reach(momPos, -1, BOOK.x + 60, BOOK.y + 120, -1);
  const mR = reach(momPos, 1, BOOK.x + 300, BOOK.y - 80, -1);
  const lean = Math.sin(t * 1.3) * 1.5;
  const dad = {who: 'dad1914' as const, expr: (brow ? 'sly' : 'neutral') as Expr, ...dadPos, t, seed: 5, pose: {tilt: 8 + lean, lean: 2}, look: read(0), lookY: 0.55, armL: dL.arm, elbowL: dL.elbow, armR: dR.arm, elbowR: dR.elbow};
  const mom = {who: 'mom1914' as const, expr: (brow ? 'sly' : 'neutral') as Expr, ...momPos, t, seed: 2, pose: {tilt: -8 - lean, lean: -2}, look: read(0.3), lookY: 0.55, armL: mL.arm, elbowL: mL.elbow, armR: mR.arm, elbowR: mR.elbow};
  return (
    <Shot2D
      id="rules"
      t={t}
      camFn={(tt) => camAt(tt, [[S.rules - 0.2, {x: 540, y: 1000, z: 0.98}], [S.limit, {x: 540, y: 990, z: 1.1}, 'sine.inOut']])}
      bg="#1c1930"
      hand={0.4}
      layers={[
        {depth: 0.7, node: <NightKitchen t={t} id="rlK" lampX={880} lampY={1520} />},
        {
          depth: 1,
          node: (
            <g>
              <Actor {...dad} part="body" />
              <Actor {...mom} part="body" />
              <Actor {...dad} part="arms" shadow={false} />
              <Actor {...mom} part="arms" shadow={false} />
              <g transform={`translate(${BOOK.x} ${BOOK.y + Math.sin(t * 2.2) * 3}) scale(${BOOK.s}) rotate(${Math.sin(t * 1.1) * 0.8})`}>
                <RuleBookCover flutter={clamp(flutter)} />
              </g>
              <Table3 x={540} top={1620} w={1000} />
              <OilLamp1914 x={900} y={1560} t={t} s={1.05} id="rlLamp" />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 7 · "FIFTY POUNDS": LA MATITA ROSSA LO CERCHIA */
/* La camera scende lungo la pagina fino a FIFTY POUNDS e si avvicina; la matita rossa lo cerchia due volte (tratto
 * che si disegna, la punta segue il tratto). Tutto sopra la riga dei sottotitoli. */
const PAGE = {x: 70, y: 230};
const RING = {x: PAGE.x + LIMIT_SPOT.x, y: PAGE.y + LIMIT_SPOT.y + 4, rx: 400, ry: 104};
const ringPt = (u: number) => {
  // due giri leggermente diversi (a mano libera), si parte da sinistra in alto
  const a = -Math.PI * 0.85 + u * Math.PI * 2 * 1.85;
  const g = 1 + 0.05 * Math.sin(u * 9) + (u > 0.55 ? 0.06 : 0);
  return {x: RING.x + Math.cos(a) * RING.rx * g, y: RING.y + Math.sin(a) * RING.ry * g + (u > 0.55 ? 6 : 0)};
};
export const LimitScene: React.FC<{t: number}> = ({t}) => {
  const u = ramp(t, EV.underline - 0.25, EV.underline + 0.45, 'power1.inOut');
  const n = Math.max(2, Math.round(u * 80));
  const pts = Array.from({length: n}, (_, i) => ringPt((i / (n - 1)) * u));
  const tip = ringPt(u);
  const pencilIn = ramp(t, EV.underline - 0.55, EV.underline - 0.25, 'power2.out');
  const pencilOut = ramp(t, EV.underline + 0.5, EV.underline + 0.8, 'power2.in');
  const px = tip.x + (1 - pencilIn) * 300 + pencilOut * 380;
  const py = tip.y + (1 - pencilIn) * 420 + pencilOut * 300;
  return (
    <Shot2D
      id="limit"
      t={t}
      camFn={(tt) => camAt(tt, [[S.limit - 0.1, {x: 540, y: 760, z: 1.0}], [EV.lensStop, {x: 540, y: RING.y + 150 / 1.08, z: 1.08}, 'power2.inOut'], [S.weigh + 0.2, {x: 540, y: RING.y + 150 / 1.13, z: 1.13}, 'sine.out']])}
      bg="#2a1a10"
      hand={0.3}
      layers={[
        {
          depth: 0.9,
          node: (
            <g>
              <rect x={-600} y={-700} width={2400} height={3000} fill="#5a3418" />
              {Array.from({length: 20}, (_, i) => <rect key={i} x={-600} y={-700 + i * 150} width={2400} height={150} fill={i % 2 ? '#5e381c' : '#55321a'} />)}
              <Glow id="lmG" x={540} y={760} r={1200} color="#ffcf7a" o={0.35} />
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <g transform={`translate(${PAGE.x} ${PAGE.y})`}>
                <LimitPage id="lmPg" />
              </g>
              {u > 0 && <path d={`M ${pts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L ')}`} stroke={RED} strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.9} />}
              {pencilIn > 0 && pencilOut < 1 && (
                <g transform={`translate(${px} ${py}) rotate(-32)`}>
                  <path d="M 0 0 L -13 -48 L 13 -48 Z" fill="#e8c9a0" stroke={OUT} strokeWidth={4} strokeLinejoin="round" />
                  <path d="M 0 0 L -4 -16 L 4 -16 Z" fill={RED} />
                  <rect x={-16} y={-470} width={32} height={424} rx={5} fill={RED} stroke={OUT} strokeWidth={5} />
                  <rect x={-8} y={-460} width={7} height={400} fill="#ffffff" opacity={0.25} />
                </g>
              )}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 8 · LA PESATA: 48 E MEZZO */
/* Bilancia a piattaforma con il quadrante in alto (sopra la testa di May): May sale sulla pedana con un saltello e trattiene
 * il fiato (come se così pesasse meno), mamma e papà ai lati si sporgono e trattengono il fiato anche loro; la lancetta
 * schizza nel rosso, oscilla e si ferma a 48½ → esultano. Nessuno attraversa niente: colonna dietro May, genitori ai lati. */
const WS = {x: 430, y: 1560, s: 1.0};
const WD = {x: 925, y: 1620, s: 1.1};
const W_TOP = WS.y + DIAL_TOP * WS.s;
/** Lancetta: 0 prima della salita, poi oscillazione smorzata attorno a 48½ (entra nel rosso e ne esce). */
export const needleAt = (t: number) => {
  if (t < EV.stepOn) return 0;
  const u = t - EV.stepOn;
  const settle = 48.5 + 14 * Math.exp(-u * 2.6) * Math.cos(u * 9);
  return mix(0, settle, ramp(u, 0, 0.12, 'power2.out'));
};
export const WeighScene: React.FC<{t: number}> = ({t}) => {
  const lbs = needleAt(t);
  const red = lbs > 50;
  const t0 = EV.stepOn - 0.3;
  const hopU = clamp((t - t0) / 0.3);
  const onPlate = t >= EV.stepOn;
  const plate = onPlate ? Math.max(0, wobble(t, EV.stepOn, 6, 4, 7)) : 0;
  const mayY = onPlate ? W_TOP + plate : mix(WS.y + 40, W_TOP, hopU) - Math.sin(hopU * Math.PI) * 70;
  const holding = t > EV.stepOn + 0.12 && t < EV.balance;
  const done = t > EV.balance;
  const may = poseAt(t, [
    [S.weigh - 0.2, {armL: 20, armR: 20, elbowL: 24, elbowR: 24, squat: 0}],
    [t0, {armL: 34, armR: 34, elbowL: 30, elbowR: 30, squat: 0.3}, 'io'],
    [EV.stepOn - 0.1, {armL: 70, armR: 70, elbowL: 20, elbowR: 20, squat: 0}, 'out'],
    [EV.stepOn, {armL: 54, armR: 54, elbowL: 14, elbowR: 14, squat: 0.28}, 'in'],
    // fiato trattenuto: spalle su, braccia rigide lungo i fianchi
    [EV.stepOn + 0.3, {armL: 8, armR: 8, elbowL: -8, elbowR: -8, squat: 0, tilt: 0}, 'spring'],
    [EV.balance + 0.08, {armL: 80, armR: 80, elbowL: 40, elbowR: 40, squat: 0, tilt: 0}, 'back'],
  ]);
  // papà (a destra) si sporge appena verso il quadrante, trattiene il fiato, poi esulta con le braccia a V
  const dad = poseAt(t, [
    [S.weigh - 0.2, {armL: 30, armR: 30, elbowL: -86, elbowR: -86, lean: 0, tilt: 0}],
    [EV.stepOn + 0.1, {armL: 30, armR: 30, elbowL: -96, elbowR: -96, lean: -1, tilt: -4}, 'io'],
    [EV.balance - 0.05, {armL: 26, armR: 26, elbowL: -100, elbowR: -100, lean: -2, tilt: -5}, 'io'],
    [EV.balance + 0.1, {...ARMS_UP, lean: 0, tilt: 4}, 'back'],
  ]);
  const pexpr = (base: Expr): Expr => (done ? 'excited' : red && onPlate ? 'worried' : holding ? 'hold' : base);
  const chalk = spring(t, EV.balance + 0.05, 0.3, 2.4);
  const cheer = done ? Math.abs(Math.sin((t - EV.balance) * Math.PI * 2.6)) * 22 : 0;
  return (
    <Shot2D
      id="weigh"
      t={t}
      camFn={(tt) => camAt(tt, [[S.weigh - 0.2, {x: 590, y: 990, z: 0.96}], [EV.stepOn + 0.2, {x: 585, y: 950, z: 0.99}, 'sine.inOut'], [EV.balance, {x: 575, y: 900, z: 1.04}, 'power2.inOut'], [S.nothing + 0.3, {x: 575, y: 890, z: 1.06}]])}
      bg="#1c1930"
      hand={0.4}
      layers={[
        {depth: 0.7, node: <NightKitchen t={t} id="wgK" lampX={430} lampY={1180} window={false} />},
        {
          depth: 1,
          node: (
            <g>
              <PlankFloor x={-700} y={WS.y - 40} w={2600} h={900} tone={['#3a2a3a', '#33243a']} />
              <DialScale x={WS.x} y={WS.y} s={WS.s} lbs={lbs} plate={plate} id="wgSc" mark={done ? 48.5 : undefined} />
              <Actor who="dad1914" expr={pexpr('neutral')} x={WD.x} y={WD.y} s={WD.s} t={t} seed={5} pose={dad} look={done ? -0.3 : -0.8} lookY={done ? 0 : -0.75} dy={-cheer * 0.8} />
              {[done ? 'body' : 'all', done ? 'arms' : null].map((part) => part && (
                <Actor key={part} part={part as 'all'} who="may" kid expr={done ? 'excited' : holding ? 'hold' : 'happy'} x={WS.x} y={mayY} s={1.15} t={t} seed={1} pose={may} look={holding ? 0.15 : 0} lookY={holding ? -0.8 : 0}
                  hairSway={wobble(t, EV.stepOn, 16, 2, 3) + wobble(t, EV.balance, 12, 2, 3)} onBody={<MayCoat n={0} tag={false} />} blush={holding ? 0.7 : 0.3} sq={holding ? -0.06 : 0} dy={-cheer} shadow={part !== 'arms'} />
              ))}
              {/* "48½ lbs!" su un cartellino accanto al quadrante */}
              {chalk > 0.01 && (
                <g transform={`translate(${WS.x + 330} ${WS.y - 1040 * WS.s - 70}) rotate(8) scale(${chalk})`}>
                  <path d="M -130 -50 Q 0 -70 130 -50 Q 150 0 130 50 Q 0 66 -130 50 Q -150 0 -130 -50 Z" fill="#fffaf0" stroke={OUT} strokeWidth={6} />
                  <text x={0} y={20} textAnchor="middle" fontFamily={FONT_HAND} fontSize={66} fill="#2a1d16">48½ lbs!</text>
                </g>
              )}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 9 · "NOTHING ABOUT SENDING PEOPLE" */
/* La lente scende voce per voce sull'elenco "NOT MAILABLE" e si ferma sullo spazio vuoto sotto: spunta un grande "?" rosso.
 * La camera tiene la lente a ~780 px, sopra i sottotitoli. */
const NP = {x: 70, y: 230};
const lensKeys: [number, {x: number; y: number}, ('io' | 'out' | 'spring')?][] = [
  [S.nothing - 0.1, {x: NP.x + 820, y: NP.y + NOT_SPOT(0).y - 230}],
  ...[0, 1, 2, 3].map((i): [number, {x: number; y: number}, 'out'] => [i < 3 ? EV.listItems[i] : EV.listItems[2] + 0.17, {x: NP.x + 560, y: NP.y + NOT_SPOT(i).y + 8}, 'out']),
  [EV.blank, {x: NP.x + 470, y: NP.y + 1230}, 'io'],
  [EV.blank + 0.3, {x: NP.x + 470, y: NP.y + 1222}, 'spring'],
];
export const NothingScene: React.FC<{t: number}> = ({t}) => {
  const lens = pathAt(t, lensKeys);
  const page = (
    <g transform={`translate(${NP.x} ${NP.y})`}>
      <NotMailablePage id="ntPg" />
    </g>
  );
  const q = spring(t, EV.blank + 0.12, 0.35, 2.2);
  return (
    <Shot2D
      id="nothing"
      t={t}
      camFn={(tt) => {
        const l = pathAt(tt, lensKeys);
        const z = mix(1.0, 1.1, ramp(tt, S.nothing, EV.listItems[0], 'sine.inOut'));
        return {x: mix(540, l.x, 0.3), y: l.y + 180 / z, z};
      }}
      bg="#2a1a10"
      hand={0.3}
      layers={[
        {
          depth: 0.9,
          node: (
            <g>
              <rect x={-600} y={-700} width={2400} height={3400} fill="#5a3418" />
              {Array.from({length: 24}, (_, i) => <rect key={i} x={-600} y={-700 + i * 150} width={2400} height={150} fill={i % 2 ? '#5e381c' : '#55321a'} />)}
              <Glow id="ntG" x={540} y={1100} r={1300} color="#ffcf7a" o={0.32} />
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              {page}
              {/* il punto interrogativo che spunta dallo spazio vuoto (dietro la lente, ingrandito dentro) */}
              {q > 0.01 && (
                <g transform={`translate(${NP.x + 470} ${NP.y + 1290}) rotate(${(1 - q) * -20}) scale(${q})`}>
                  <text x={0} y={0} textAnchor="middle" fontFamily={FONT_HAND} fontSize={300} fill={RED} stroke={OUT} strokeWidth={4}>?</text>
                </g>
              )}
              <Magnifier x={lens.x} y={lens.y} r={200} zoom={1.5} id="ntLens" handle={34} content={page} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 10 · I GENITORI SI GUARDANO… POI GUARDANO NOI */
/* Due primi piani stretti attorno alla lampada a olio sul tavolo (luce calda dal basso, aria da complotto): si guardano,
 * sorriso furbo, poi si girano insieme verso la camera e alzano le sopracciglia. Il tavolo copre la vita. */
export const LookScene: React.FC<{t: number}> = ({t}) => {
  const toEach = ramp(t, EV.turnEach, EV.turnEach + 0.25, 'back.out(1.6)');
  const toCam = ramp(t, EV.turnCam, EV.turnCam + 0.22, 'back.out(1.8)');
  const look = (side: number) => mix(mix(side * -0.3, side, toEach), 0, toCam);
  const tilt = (side: number) => mix(mix(0, side * 6, toEach), side * -4, toCam);
  const grin = t > EV.turnEach + 0.2;
  const waggle = t > EV.turnCam + 0.15 && t < EV.turnCam + 0.6 ? Math.sin((t - EV.turnCam) * 40) * 5 : 0;
  const ex = (): Expr => (grin ? (t > EV.turnCam ? 'smug' : 'sly') : 'neutral');
  return (
    <Shot2D
      id="look"
      t={t}
      camFn={(tt) => camAt(tt, [[S.look, {x: 540, y: 1000, z: 1.02}], [S.stamps, {x: 540, y: 980, z: 1.12}, 'sine.inOut']])}
      bg="#1c1930"
      hand={0.4}
      layers={[
        {depth: 0.6, node: <NightKitchen t={t} id="lkK" lampX={540} lampY={1340} />},
        {
          depth: 1,
          node: (
            <g>
              <Actor who="dad1914" expr={ex()} x={295} y={1600} s={1.3} t={t} seed={5} look={look(1)} tilt={tilt(1) + waggle} lookY={0.05}
                pose={{armL: 30, elbowL: -80, armR: 30, elbowR: -80}} />
              <Actor who="mom1914" expr={ex()} x={795} y={1600} s={1.25} t={t} seed={2} look={look(-1)} tilt={tilt(-1) - waggle} lookY={0.05}
                pose={{armL: 30, elbowL: -80, armR: 30, elbowR: -80}} />
              <Table3 x={540} top={1330} w={1300} cloth="#7a3a5a" />
              <OilLamp1914 x={540} y={1336} t={t} s={1.1} id="lkLamp" />
              <Glint x={295 + 30} y={1600 - 1.3 * 600 - 20} t={t} at={EV.turnCam + 0.2} d={0.4} s={0.9} />
              <Glint x={795 - 30} y={1600 - 1.25 * 600 - 20} t={t} at={EV.turnCam + 0.25} d={0.4} s={0.9} />
              <Glow id="lkUp" x={540} y={1200} r={820} color="#ffbf6a" o={0.32} />
            </g>
          ),
        },
      ]}
    />
  );
};
