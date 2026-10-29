import React from 'react';
import {Expr, OUT} from '../../lib/Character';
import {FONT_HAND, FONT_STAMP} from '../../lib/fonts';
import {camAt, clamp, ramp} from '../../lib/kit';
import {HOLD_L, Key, poseAt, wobble} from '../../lib/pose';
import {HangLamp} from '../../lib/propsWW2';
import {OilLamp} from '../../lib/setsNY1835';
import {WoodGrain} from '../../lib/setsSpy';
import {Chick, Coin, Counter, Crate, INK, KitchenWall, ParcelForm, PostageStamp, PostOfficeWall, RED, RuleBook} from '../../lib/setsIdaho1914';
import {Actor, Shot2D, pathAt, reach, spring, wob} from './common';
import {C, EV, S} from './cues';
import {MayCoat} from './Scenes1';

/* =====================================================================
 * "Mailed May" – inquadrature 8–12:
 *  nothing    "And the rules said nothing about sending people."  i genitori si girano a guardarsi, poi guardano May
 *  stamps     "So they stuck fifty-three cents in stamps… on her coat."  papà stacca, lecca e incolla i francobolli
 *             sul cappotto di May (cinematica inversa: la mano va al foglio, alla bocca, al cappotto); mamma conta le monete
 *  better     "And it gets better."  l'impiegato si sporge sul bancone e alza il sopracciglio, si sistema gli occhiali
 *  paperwork  "On the paperwork, she was reportedly listed…"  il modulo che si riempie a penna, la penna si ferma su CONTENTS
 *  chicks     "…as a baby chick."  May in una cassa tra i pulcini, cartellino "BABY CHICK", fa "pio"
 * ===================================================================== */

/* ---------------------------------------------------------------- 8 · "NOTHING ABOUT SENDING PEOPLE" */
export const NothingScene: React.FC<{t: number}> = ({t}) => {
  const turn = (side: number, d: number) =>
    poseAt(t, [
      [S.nothing, {lean: 0, tilt: 0, look: 0, armL: 30, armR: 30, elbowL: -70, elbowR: -70}],
      [EV.look + d, {lean: side * 5, tilt: side * 8, look: side * 1}, 'back'],
      [EV.grin - 0.15 + d, {lean: side * 6, tilt: side * 10, look: side * 1}, 'io'],
      [EV.grin + d, {lean: -side * 7, tilt: -side * 12, look: -side * 0.6}, 'back'],
    ]);
  const dad = turn(1, 0);
  const mom = turn(-1, 0.08);
  const grin = t > EV.grin;
  const may = poseAt(t, [
    [S.nothing, {armL: 16, armR: 16, elbowL: 20, elbowR: 20, look: -0.7, tilt: -6}],
    [EV.look + 0.2, {look: 0.7, tilt: 6}, 'back'],
    [EV.look + 0.7, {look: -0.6, tilt: -6}, 'back'],
    [EV.grin + 0.15, {armL: 40, armR: 40, elbowL: 80, elbowR: 80, look: 0, tilt: 0, squat: 0.2, hip: -10}, 'snap'],
    [EV.grin + 0.6, {armL: 34, armR: 34, elbowL: 70, elbowR: 70, squat: 0.08}, 'spring'],
  ]);
  const Y = 1400;
  return (
    <Shot2D
      id="nothing"
      t={t}
      camFn={(tt) => camAt(tt, [[S.nothing, {x: 540, y: 900, z: 0.94}], [EV.grin, {x: 540, y: 880, z: 1.06}, 'sine.inOut'], [S.stamps, {x: 540, y: 900, z: 1.12}, 'sine.out']])}
      bg="#2a2030"
      hand={0.45}
      layers={[
        {depth: 0.7, node: <KitchenWall t={t} night winX={540} cal={false} />},
        {
          depth: 1,
          node: (
            <g>
              <rect x={-600} y={Y - 20} width={2300} height={900} fill="#4a3220" />
              <OilLamp x={540} y={160} t={t} drop={400} s={0.9} />
              <Actor who="dad1914" expr={grin ? 'smug' : t > EV.look ? 'sly' : 'neutral'} x={250} y={Y} s={1.05} t={t} seed={5} pose={dad} lookY={grin ? 0.5 : 0}
                handL={<g transform="translate(-6 -10) rotate(-8) scale(0.36)"><RuleBook w={300} h={400} /></g>} />
              <Actor who="mom1914" expr={grin ? 'smug' : t > EV.look ? 'sly' : 'neutral'} x={830} y={Y} s={1.0} t={t} seed={2} pose={mom} lookY={grin ? 0.5 : 0} />
              <Actor who="may" kid expr={grin ? 'surprised' : 'neutral'} x={540} y={Y + 40} s={1.02} t={t} seed={1} pose={may} lookY={-0.5} onBody={<MayCoat stamps={0} tag={false} />} hairSway={wobble(t, EV.grin + 0.1, 12, 2, 3)} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 9 · I FRANCOBOLLI SUL CAPPOTTO */
const ST = {dad: {x: 300, y: 1500, s: 1.05}, may: {x: 590, y: 1290, s: 1.05}, mom: {x: 900, y: 1500, s: 1.0}};
const STAMP_PTS: [number, number][] = [[-62, -398], [-56, -300], [60, -236], [-10, -228], [60, -330]];
const coatPt = (i: number) => {
  const k = ST.may.s * 0.72;
  return {x: ST.may.x + STAMP_PTS[i][0] * k, y: ST.may.y + STAMP_PTS[i][1] * k};
};

export const StampsScene: React.FC<{t: number}> = ({t}) => {
  const mouth = {x: ST.dad.x + 34, y: ST.dad.y - ST.dad.s * 520};
  const sheet = {x: ST.dad.x - 40, y: ST.dad.y - ST.dad.s * 330};
  const keys: [number, {x: number; y: number}, 'io' | 'in' | 'out' | 'spring'][] = [[S.stamps - 0.3, {x: sheet.x + 40, y: sheet.y + 10}, 'io']];
  EV.slaps.forEach((at, i) => {
    const p = coatPt(i);
    keys.push([EV.licks[i] - 0.16, {x: sheet.x + 30, y: sheet.y}, 'io']);
    keys.push([EV.licks[i], mouth, 'out']);
    keys.push([at - 0.07, {x: p.x - 40, y: p.y - 30}, 'io']);
    keys.push([at, p, 'in']);
    keys.push([at + 0.1, {x: p.x - 16, y: p.y - 10}, 'out']);
  });
  keys.push([S.better + 0.4, {x: sheet.x + 60, y: sheet.y + 40}, 'io']);
  const hand = pathAt(t, keys);
  const arm = reach(ST.dad, 1, hand.x, hand.y);
  const n = EV.slaps.reduce((v, at) => (t >= at ? v + 1 : v), 0);
  const last = EV.slaps[n - 1] ?? -9;
  const stamps = n === 0 ? 0 : n - 1 + clamp((t - last) / 0.18);
  const licking = EV.licks.some((at) => t > at - 0.05 && t < at + 0.14);
  const hitNow = EV.slaps.some((at) => t > at && t < at + 0.18);
  const mayKeys: Key[] = [[S.stamps, {armL: 30, armR: 30, elbowL: 40, elbowR: 40, tilt: 4}]];
  EV.slaps.forEach((at, i) => {
    mayKeys.push([at - 0.02, {tilt: i % 2 ? 6 : -4, squat: 0}, 'io']);
    mayKeys.push([at + 0.08, {tilt: i % 2 ? -8 : 10, squat: 0.18, armL: 46, armR: 50, elbowL: 70, elbowR: 70}, 'snap']);
    mayKeys.push([at + 0.35, {squat: 0.02, armL: 32, armR: 34, elbowL: 46, elbowR: 46}, 'spring']);
  });
  const may = poseAt(t, mayKeys);
  const coins = clamp((t - EV.coins) / 0.5);
  const dadProps = {
    who: 'dad1914' as const, expr: (licking ? 'surprised' : hitNow ? 'excited' : 'happy') as Expr, x: ST.dad.x, y: ST.dad.y, s: ST.dad.s, t, seed: 5,
    pose: {...HOLD_L, lean: 3, tilt: 5}, look: 0.7, mouthOpen: licking ? 0.5 : undefined, armR: arm.arm, elbowR: arm.elbow,
    handR: t > EV.licks[0] - 0.2 && !hitNow && n < 5 ? <PostageStamp w={60} h={72} s={0.8} value="2¢" /> : undefined,
    handL: (
      <g transform="translate(26 -20) rotate(-10)">
        <rect x={-70} y={-50} width={140} height={110} fill="#fbf4e2" stroke={OUT} strokeWidth={5} />
        {Array.from({length: 6}, (_, i) => <rect key={i} x={-60 + (i % 3) * 42} y={-40 + Math.floor(i / 3) * 50} width={36} height={42} fill={i < 5 - n ? '#b8433a' : '#fbf4e2'} stroke="#e0d4b8" strokeWidth={2} />)}
      </g>
    ),
  };
  return (
    <Shot2D
      id="stamps"
      t={t}
      camFn={(tt) => camAt(tt, [[S.stamps, {x: 560, y: 980, z: 0.96}], [C.cents, {x: 550, y: 970, z: 1.0}, 'sine.inOut'], [C.coat, {x: 580, y: 950, z: 1.2}, 'power2.inOut'], [S.better, {x: 585, y: 950, z: 1.24}]])}
      bg="#3a2a1e"
      hand={0.45}
      layers={[
        {depth: 0.7, node: <KitchenWall t={t} night={false} winX={760} />},
        {
          depth: 1,
          node: (
            <g>
              <rect x={-600} y={1480} width={2300} height={800} fill="#5a3e28" />
              {/* sgabello di May */}
              <g transform={`translate(${ST.may.x} ${ST.may.y})`}>
                <rect x={-150} y={0} width={300} height={40} rx={8} fill="#8a5a34" stroke={OUT} strokeWidth={8} />
                {[-110, 110].map((x) => <rect key={x} x={x - 16} y={36} width={32} height={180} fill="#6a4426" stroke={OUT} strokeWidth={7} />)}
              </g>
              {/* papà dietro, May, poi le braccia di papà DAVANTI: il francobollo arriva sul cappotto, non dietro May */}
              <Actor {...dadProps} part="body" />
              <Actor who="may" kid expr={hitNow ? 'excited' : 'happy'} x={ST.may.x} y={ST.may.y} s={ST.may.s} t={t} seed={1} pose={may} look={-0.5} onBody={<MayCoat stamps={stamps} tag={false} />} hairSway={wobble(t, last, 10, 2.2, 3)} />
              <Actor {...dadProps} part="arms" shadow={false} />
              {/* la mamma tiene il piattino con le monete dei 53 centesimi (oggetto nella mano, si muove con lei) */}
              <Actor who="mom1914" expr="happy" x={ST.mom.x} y={ST.mom.y} s={ST.mom.s} t={t} seed={2} pose={{armL: 34, elbowL: -78, armR: 30, elbowR: -70, tilt: -4}} look={-0.6} lookY={0.4}
                handL={
                  <g transform="translate(-10 -6)">
                    <ellipse cx={0} cy={0} rx={80} ry={20} fill="#efe6d0" stroke={OUT} strokeWidth={6} />
                    {[0, 1, 2, 3, 4].map((i) => (coins > i / 5 ? <Coin key={i} x={-44 + i * 22} y={-6 - (i % 2) * 8} r={16} silver={i < 3} tilt={0.5} /> : null))}
                    {coins > 0.9 && (
                      <g transform={`translate(0 -76) scale(${spring(t, EV.coins + 0.45, 0.3, 2.4)})`}>
                        <rect x={-66} y={-36} width={132} height={60} rx={10} fill="#fffaf0" stroke={OUT} strokeWidth={6} />
                        <text x={0} y={10} textAnchor="middle" fontFamily={FONT_HAND} fontSize={44} fill={INK}>53¢</text>
                      </g>
                    )}
                  </g>
                } />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 10 · "AND IT GETS BETTER." */
const ROWS: [string, string][] = [['SENDER:', 'Pierstorff, Grangeville'], ['TO:', 'Grandparents, Lewiston'], ['WEIGHT:', '48½ lbs.'], ['POSTAGE:', '53¢'], ['CONTENTS:', '']];

export const BetterScene: React.FC<{t: number}> = ({t}) => {
  // l'impiegato si sporge, alza il sopracciglio e solleva il modulo accanto alla faccia (anticipazione verso il basso,
  // poi su con un piccolo oltrepasso): "e non è finita"
  const ck = {x: 500, y: 1640, s: 1.3};
  // la mano parte appoggiata sul bancone (mai sotto il piano), si abbassa un attimo (anticipazione) e sale col modulo
  const up = pathAt(t, [[S.better - 0.2, {x: 720, y: 1172}], [C.better - 0.35, {x: 740, y: 1178}, 'io'], [C.better - 0.05, {x: 830, y: 930}, 'back'], [S.paperwork + 0.3, {x: 832, y: 940}, 'io']]);
  const restL = reach(ck, -1, ck.x - 170, 1176);
  const arm = reach(ck, 1, up.x, up.y);
  const body = poseAt(t, [[S.better - 0.2, {lean: 6, tilt: 6, squat: 0}], [C.better - 0.1, {lean: -4, tilt: -10, squat: 0.12}, 'back'], [S.paperwork + 0.3, {lean: -3, tilt: -8, squat: 0.1}, 'io']]);
  const clerk = {
    who: 'clerk1914' as const, expr: (t > C.better - 0.15 ? 'sly' : 'smug') as Expr, x: ck.x, y: ck.y, s: ck.s, t, seed: 4, pose: body,
    armL: restL.arm, elbowL: restL.elbow, armR: arm.arm, elbowR: arm.elbow, look: 0.5, shadow: false,
    handR: <g transform="translate(0 -150) rotate(6) scale(0.34)"><ParcelForm w={760} h={760} rows={ROWS.map(([label, value], i) => ({label, value, p: i < 4 ? 1 : 0}))} /></g>,
  };
  return (
    <Shot2D
      id="better"
      t={t}
      camFn={(tt) => camAt(tt, [[S.better - 0.2, {x: 560, y: 860, z: 1.12}], [S.paperwork + 0.2, {x: 600, y: 830, z: 1.3}, 'power2.out']])}
      bg="#2a1d16"
      hand={0.5}
      layers={[
        {
          depth: 0.6,
          node: (
            <g>
              <PostOfficeWall t={t} caseX={300} floor={1500} />
              <HangLamp x={760} y={120} cord={400} floorY={1200} spread={700} t={t} id="btLamp" />
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              {/* busto dietro il bancone → bancone → braccia (il modulo alzato sta DAVANTI al bancone) → testa */}
              <Actor {...clerk} part="torso" />
              <Counter x0={-400} w={1900} top={1180} />
              <Actor {...clerk} part="arms" />
              <Actor {...clerk} part="head" />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 11 · IL MODULO */
export const PaperworkScene: React.FC<{t: number}> = ({t}) => {
  const t0 = EV.quill;
  const per = (EV.quillStop - t0) / 4;
  const rows = ROWS.map(([label, value], i) => ({label, value, p: clamp((t - (t0 + i * per)) / (per * 0.85))}));
  const W = 840;
  const H = 1020;
  const rowY = (i: number) => -H / 2 + 190 + i * ((H - 230) / ROWS.length);
  const writing = rows.findIndex((r) => r.p > 0 && r.p < 1);
  const idx = writing >= 0 ? writing : t > EV.quillStop ? 4 : 0;
  const p = writing >= 0 ? rows[writing].p : 0;
  const tipX = -W / 2 + 254 + (writing >= 0 ? rows[writing].value.length * 22 * p : 30) + Math.sin(t * 40) * (writing >= 0 ? 6 : 0);
  const tipY = rowY(idx) - 8 - (writing >= 0 ? Math.abs(Math.sin(t * 26)) * 10 : 30 + Math.sin(t * 3) * 6);
  return (
    <Shot2D
      id="paperwork"
      t={t}
      camFn={(tt) => camAt(tt, [[S.paperwork, {x: 540, y: 860, z: 1.0}], [EV.quillStop - 0.4, {x: 540, y: 880, z: 1.04}, 'sine.inOut'], [S.chicks, {x: 470, y: 1120, z: 1.55}, 'power2.inOut']])}
      bg="#3a2a1e"
      hand={0.35}
      layers={[
        {depth: 0.9, node: <WoodGrain x={-600} y={-600} w={2300} h={3000} base="#7a4a2a" dark="#5a3418" seed={11} />},
        {
          depth: 1,
          node: (
            <g transform="translate(540 900) rotate(2)">
              <ParcelForm w={W} h={H} rows={rows} />
              {/* penna d'oca: la punta segue la scrittura */}
              <g transform={`translate(${tipX} ${tipY}) rotate(28)`}>
                <path d="M 0 0 L -8 -40 L 8 -40 Z" fill="#2a2a32" stroke={OUT} strokeWidth={4} />
                <path d="M 0 -36 C -60 -140 -40 -330 30 -420 C 50 -300 40 -150 0 -36 Z" fill="#f4f1ea" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
                <path d="M 0 -40 Q 10 -220 24 -400" stroke="#c9c2b4" strokeWidth={4} fill="none" />
              </g>
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 12 · "…AS A BABY CHICK." */
export const ChicksScene: React.FC<{t: number}> = ({t}) => {
  const peep = t > C.chick - 0.02 && t < C.chick + 0.35;
  const may = poseAt(t, [
    [S.chicks, {armL: 40, armR: 40, elbowL: 40, elbowR: 40, tilt: -4}],
    [C.chick - 0.1, {armL: 70, armR: 74, elbowL: 50, elbowR: 54, tilt: 8}, 'back'],
    [C.chick + 0.5, {armL: 36, armR: 40, elbowL: 60, elbowR: 60, tilt: -6}, 'spring'],
    [S.train, {armL: 50, armR: 46, elbowL: 50, elbowR: 70, tilt: 4}, 'io'],
  ]);
  const tagPop = spring(t, C.chick - 0.05, 0.35, 2.6);
  const crateY = 1470;
  const chicks: [number, number, number, 1 | -1][] = [[220, 1520, 1.0, 1], [860, 1530, 1.05, -1], [380, crateY - 300, 0.8, 1], [700, crateY - 300, 0.8, -1], [130, 1600, 1.1, 1], [960, 1620, 1.1, -1]];
  return (
    <Shot2D
      id="chicks"
      t={t}
      camFn={(tt) => camAt(tt, [[S.chicks, {x: 540, y: 1000, z: 1.3}], [C.chick, {x: 540, y: 980, z: 1.18}, 'power2.out'], [S.train, {x: 540, y: 990, z: 1.12}, 'sine.out']])}
      bg="#3a2a1e"
      hand={0.4}
      layers={[
        {
          depth: 0.6,
          node: (
            <g>
              <PostOfficeWall t={t} caseX={420} floor={1500} />
              <HangLamp x={540} y={140} cord={400} floorY={1450} spread={900} t={t} id="chLamp" />
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <rect x={-600} y={1470} width={2300} height={800} fill="#6a4a2e" />
              {/* May seduta nella cassa dei pulcini (si vede dal busto in su) */}
              <Actor who="may" kid expr={peep ? 'excited' : 'happy'} x={540} y={crateY + 40} s={1.1} t={t} seed={1} pose={may} mouthOpen={peep ? 0.7 : undefined} look={Math.sin(t * 1.4) * 0.6}
                onBody={<MayCoat stamps={5} swing={wob(t, C.chick, 10, 2.5, 3)} tagText={['PARCEL POST', 'CONTENTS:', tagPop > 0.1 ? 'BABY CHICK' : '']} />} hairSway={wobble(t, C.chick, 14, 2, 3)} shadow={false} />
              <Crate x={540} y={crateY + 40} w={760} h={330} label="LIVE BABY CHICKS" label2="HANDLE WITH CARE" />
              {/* un pulcino seduto sul bordo della cassa (davanti, sopra il bordo) */}
              <Chick x={760} y={crateY + 40 - 330 + 6} s={0.6} t={t} seed={9} dir={-1} peep={peep ? 1 : undefined} />
              {chicks.map(([x, y, s, d], i) => <Chick key={i} x={x} y={y} s={s} t={t} seed={i + 1} dir={d} />)}
              {/* il timbro rosso BABY CHICK sul fianco della cassa */}
              {t > C.chick && (
                <g transform={`translate(760 ${crateY - 80}) rotate(-10) scale(${1 + (1 - ramp(t, C.chick, C.chick + 0.12, 'power3.in')) * 1.2})`}>
                  <rect x={-150} y={-46} width={300} height={84} rx={8} fill="none" stroke={RED} strokeWidth={8} />
                  <text x={0} y={18} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={56} fill={RED}>BABY CHICK</text>
                </g>
              )}
            </g>
          ),
        },
      ]}
    />
  );
};

