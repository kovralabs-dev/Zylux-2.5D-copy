import React from 'react';
import {Expr, OUT} from '../../lib/Character';
import {FONT_HAND, FONT_PRINT, FONT_TYPE} from '../../lib/fonts';
import {Cam, camAt, clamp, mix, ramp} from '../../lib/kit';
import {Ease, HANDS_HIPS, HOLD_R, ease, poseAt, wobble} from '../../lib/pose';
import {HangLamp} from '../../lib/propsWW2';
import {CoinPurse} from '../../lib/setsHunt1807';
import {OilLamp} from '../../lib/setsNY1835';
import {WoodGrain} from '../../lib/setsSpy';
import {
  Coin, Counter, FarmHouse, HandStamp, IdahoPeaks, IdahoSky, INK, KitchenWall, MileSign, ParcelScale, PostageStamp, PostOfficeWall, Postcard, RED, RollingHills, RuleBook, ShipTag,
  Table, TelegraphPoles,
} from '../../lib/setsIdaho1914';
import {Actor, FLOOR, Shot2D, pathAt, reach, spring, wob} from './common';
import {C, EV, S} from './cues';

/* =====================================================================
 * "Mailed May" – inquadrature 1–7:
 *  open    "These parents mailed their daughter…"  ufficio postale: May in piedi sulla bilancia dei pacchi sul bancone,
 *          l'impiegato alza il timbro (anticipazione) e lo sbatte sul suo cartellino. È anche il loop (t − durata).
 *  ticket  "…to save on a train ticket."  la biglietteria: papà agita il borsellino e lo richiude, soddisfatto
 *  year    "It was 1914, in Idaho."  la cartolina "Greetings from IDAHO" (viva), timbro postale del 19 febbraio 1914
 *  trip    "Little May was going to visit her grandparents, about seventy-three miles away."  la casa di May → la casa
 *          della nonna (bacio dalla finestra) → si allarga: il cartello "73 MI" spunta a metà strada
 *  rules   "Her parents checked the parcel rules."  cucina di sera, il regolamento, le pagine che girano
 *  limit   "The weight limit was fifty pounds."  la pagina da vicino, la matita batte e cerchia "50 POUNDS"
 *  weigh   "May weighed forty-eight and a half."  May sale sulla bilancia, l'ago supera i 50 e torna a 48½
 * ===================================================================== */

/* ---------------------------------------------------------------- MAY: cappotto con francobolli e cartellino */
const STAMPS: [number, number, number, string, string][] = [
  [-62, -398, -8, '#3f7a4a', '1¢'], [-56, -300, 5, '#b8433a', '2¢'], [60, -236, -4, '#3a5a9a', '10¢'], [-10, -228, 7, '#3f7a4a', '1¢'], [60, -330, -6, '#b8433a', '2¢'],
];
/** Disegno sul busto di May: n francobolli (anche frazionario: l'ultimo arriva con uno schiocco) e il cartellino. */
export const MayCoat: React.FC<{stamps?: number; tag?: boolean; swing?: number; tagText?: string[]}> = ({stamps = 5, tag = true, swing = 0, tagText = ['PARCEL POST', 'TO GRANDMA', 'LEWISTON, IDA.']}) => (
  <g>
    {STAMPS.slice(0, Math.ceil(stamps)).map(([x, y, r, c, v], i) => {
      const k = i < Math.floor(stamps) ? 1 : stamps - Math.floor(stamps);
      return <PostageStamp key={i} x={x} y={y} rot={r} color={c} value={v} w={62} h={74} s={0.6 + 0.4 * ramp(k, 0, 1, 'back.out(3)')} />;
    })}
    {tag && (
      <g transform={`translate(66 -420) rotate(${swing})`}>
        <ShipTag lines={tagText} w={150} h={104} s={0.9} string={22} />
      </g>
    )}
  </g>
);

/* ---------------------------------------------------------------- 1 · APERTURA (e loop) */
const OP = {mayX: 380, top: 1150, clerk: {x: 760, y: 1272, s: 1.12}};
const OP_SCALE = 0.7;
const MAY_Y = OP.top - 64;
/** Punto del cartellino di May dove arriva il timbro (mondo). */
const TAG = {x: OP.mayX + 0.756 * 66, y: MAY_Y - 0.756 * 330};
const STAMP_LEN = 140 * OP.clerk.s;

export const openCam = (t: number): Cam =>
  camAt(t, [
    [0, {x: 540, y: 800, z: 0.98}],
    [S.ticket + 0.3, {x: 530, y: 790, z: 1.05}, 'sine.inOut'],
  ]);

export const OpenScene: React.FC<{t: number}> = ({t}) => {
  // mano dell'impiegato: giù col timbro → su (anticipazione, un po' oltre) → COLPO (accelera) → rimbalzo → si rialza
  const hit = {x: TAG.x, y: TAG.y - STAMP_LEN + 6};
  const hand = pathAt(t, [
    [-1.25, {x: 690, y: 1010}],
    [0.42, {x: 612, y: 560}, 'io'],
    [EV.slam - 0.11, {x: 618, y: 536}, 'out'],
    [EV.slam, hit, 'in'],
    [EV.slam + 0.1, {x: hit.x + 4, y: hit.y - 22}, 'out'],
    [EV.slam + 0.32, {x: hit.x + 2, y: hit.y - 8}, 'spring'],
    [1.55, {x: 640, y: 780}, 'io'],
    [2.3, {x: 670, y: 930}, 'io'],
  ]);
  const clerkBody = poseAt(t, [
    [-1.2, {lean: 2, squat: 0, tilt: 3, look: -0.6}],
    [0.42, {lean: 5, squat: 0, tilt: -4, look: -0.8}, 'io'],
    [EV.slam, {lean: -7, squat: 0.14, tilt: 6, look: -0.9}, 'snap'],
    [EV.slam + 0.4, {lean: -3, squat: 0.04, tilt: 2}, 'spring'],
    [1.6, {lean: 0, squat: 0, tilt: -3, look: 0.4}, 'io'],
  ]);
  const ck = {...OP.clerk, hip: 0, squat: clerkBody.squat};
  const arm = reach(ck, -1, hand.x, hand.y, 1);
  const after = t > EV.slam;
  const clerkProps = {
    who: 'clerk1914' as const, expr: (after ? 'happy' : 'sly') as Expr, x: OP.clerk.x, y: OP.clerk.y, s: OP.clerk.s, t, seed: 4,
    pose: {...clerkBody, armR: 10, elbowR: -40}, armL: arm.arm, elbowL: arm.elbow, handL: <HandStamp s={0.95} />, shadow: false,
  };
  // May: braccia un po' aperte, sobbalza al colpo e poi ride; trecce e cartellino seguono in ritardo
  const may = poseAt(t, [
    [-1.2, {armL: 18, armR: 20, elbowL: 24, elbowR: 26, squat: 0, tilt: -3}],
    [EV.slam - 0.02, {armL: 22, armR: 24, elbowL: 30, elbowR: 30, squat: 0, tilt: -2}, 'io'],
    [EV.slam + 0.08, {armL: 58, armR: 62, elbowL: 70, elbowR: 74, squat: 0.25, tilt: 8}, 'snap'],
    [EV.slam + 0.55, {armL: 26, armR: 30, elbowL: 40, elbowR: 44, squat: 0.04, tilt: -6}, 'spring'],
    [2.2, {armL: 20, armR: 24, elbowL: 30, elbowR: 30, squat: 0, tilt: 4}, 'io'],
  ]);
  const swing = 8 * Math.sin(t * 2.2) * 0.3 + wobble(t, EV.slam, 22, 2.4, 3.5);
  const plate = Math.max(0, wobble(t, EV.slam, 5, 4, 8));
  return (
    <Shot2D
      id="open"
      t={t}
      camFn={openCam}
      bg="#2a1d16"
      hand={0.4}
      layers={[
        {
          depth: 0.6,
          node: (
            <g>
              <PostOfficeWall t={t} caseX={560} floor={1500} />
              <HangLamp x={420} y={170} cord={500} floorY={OP.top} spread={760} t={t} id="opLamp" shade="#2f5a3a" />
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <Actor {...clerkProps} part="torso" />
              <Counter x0={-400} w={1900} top={OP.top} grille={false} bell={900} />
              {/* tampone e pacchi sul bancone */}
              <g transform={`translate(760 ${OP.top})`}>
                <rect x={-60} y={-26} width={120} height={26} rx={6} fill="#2a2420" stroke={OUT} strokeWidth={6} />
                <rect x={-50} y={-30} width={100} height={8} rx={3} fill={RED} />
              </g>
              <g transform={`translate(-60 ${OP.top})`}>
                <rect x={-120} y={-170} width={220} height={170} fill="#c99a5a" stroke={OUT} strokeWidth={8} />
                <path d="M -120 -85 L 100 -85 M -10 -170 L -10 0" stroke="#8a5a2a" strokeWidth={8} />
              </g>
              <ParcelScale x={OP.mayX} y={OP.top} s={OP_SCALE} lbs={48.5 + wobble(t, EV.slam, 1.5, 3, 5)} plate={plate} dialSide={-1} />
              <Actor who="may" kid expr={t > EV.slam - 0.02 && t < EV.slam + 0.3 ? 'surprised' : t > EV.slam ? 'happy' : 'excited'} x={OP.mayX} y={MAY_Y + plate * OP_SCALE} s={1.05} t={t} seed={1} pose={may} look={after ? 0.3 : 0.6} lookY={after ? 0 : -0.2}
                sq={wob(t, EV.slam, 0.5, 3.5, 7)} hairSway={wobble(t, EV.slam, 14, 2, 3)} onBody={<MayCoat stamps={5} swing={swing} />} shadow={false} />
              {/* le braccia dell'impiegato DAVANTI a May (il timbro arriva sul cartellino) ma DIETRO la sua testa (il timbro
                  alzato non gli passa davanti alla faccia): busto → bancone → May → braccia → testa */}
              <Actor {...clerkProps} part="arms" />
              <Actor {...clerkProps} part="head" />
              {/* lampo d'inchiostro sul cartellino al colpo */}
              {t > EV.slam && t < EV.slam + 0.25 && <circle cx={TAG.x} cy={TAG.y} r={40 + (t - EV.slam) * 300} fill="none" stroke="#fff6d0" strokeWidth={10} opacity={1 - (t - EV.slam) / 0.25} />}
            </g>
          ),
        },
        {
          // i genitori di spalle in primo piano: salutano May (il braccio saluta, il peso passa da un piede all'altro)
          depth: 1.1,
          node: (
            <g>
              <Actor who="dad1914" back expr="happy" x={110} y={2010} s={1.25} t={t} seed={5} pose={poseAt(t, [[-1.2, {armR: 100, elbowR: 40}], [EV.slam, {armR: 130, elbowR: 20}, 'back']])} elbowR={30 + Math.sin(t * 9) * 24} shadow={false} />
              <Actor who="mom1914" back expr="happy" x={990} y={2030} s={1.2} t={t} seed={2} pose={poseAt(t, [[-1.2, {armL: 96, elbowL: 50}], [EV.slam, {armL: 126, elbowL: 30}, 'back']])} elbowL={34 + Math.sin(t * 8 + 1) * 22} shadow={false} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 2 · "…TO SAVE ON A TRAIN TICKET." */
const DepotWall: React.FC<{t: number}> = ({t}) => (
  <g>
    <WoodGrain x={-500} y={-600} w={2100} h={2100} base="#7a5a3a" dark="#5a3e24" seed={4} vertical />
    <rect x={-500} y={1180} width={2100} height={30} fill="#5a3a20" stroke={OUT} strokeWidth={6} />
    {/* insegna della stazione */}
    <g transform="translate(300 230)">
      <rect x={-320} y={-62} width={640} height={124} rx={10} fill="#f2e6c8" stroke={OUT} strokeWidth={10} />
      <text x={0} y={22} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={70} fill={INK} letterSpacing={8}>GRANGEVILLE</text>
    </g>
    {/* lavagna degli orari */}
    <g transform="translate(160 600)">
      <rect x={-150} y={-160} width={300} height={320} fill="#2a3a30" stroke="#6a4426" strokeWidth={16} />
      <text x={0} y={-104} textAnchor="middle" fontFamily={FONT_HAND} fontSize={40} fill="#f4f1ea">TRAINS</text>
      <text x={0} y={-40} textAnchor="middle" fontFamily={FONT_HAND} fontSize={36} fill="#f4f1ea">to LEWISTON</text>
      <text x={0} y={20} textAnchor="middle" fontFamily={FONT_HAND} fontSize={34} fill="#f4f1ea" opacity={0.85}>daily · 8:15</text>
      <path d="M -100 70 L 100 70 M -100 110 L 60 110" stroke="#f4f1ea" strokeWidth={5} opacity={0.4} />
    </g>
    {/* finestra della biglietteria */}
    <g transform="translate(860 560)">
      <rect x={-200} y={-250} width={400} height={480} fill="#3a2414" stroke={OUT} strokeWidth={10} />
      <rect x={-180} y={-230} width={360} height={440} fill="#f6c96a" opacity={0.75} />
      {Array.from({length: 8}, (_, i) => <line key={i} x1={-160 + i * 46} y1={-230} x2={-160 + i * 46} y2={210} stroke="#b8902a" strokeWidth={8} />)}
      <rect x={-230} y={-330} width={460} height={80} rx={8} fill="#1f3a2c" stroke={OUT} strokeWidth={8} />
      <text x={0} y={-272} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={52} fill="#e8c35a" letterSpacing={6}>TICKETS</text>
    </g>
    <Counter x0={600} w={600} top={790} h={420} />
    <rect x={-500} y={1210} width={2100} height={600} fill="#6a4a2e" />
    {Array.from({length: 10}, (_, i) => <line key={i} x1={-500} x2={1600} y1={1250 + i * 60} y2={1250 + i * 60} stroke="#4a3220" strokeWidth={5} />)}
    {t < 0 && null}
  </g>
);

export const TicketScene: React.FC<{t: number}> = ({t}) => {
  // papà: borsellino al petto → lo agita (monete) → lo chiude con uno scatto e lo mette in tasca, sorrisetto
  const shake = t > EV.jingle && t < EV.jingle + 0.7 ? Math.sin((t - EV.jingle) * 34) * 10 * (1 - (t - EV.jingle) / 0.7) : 0;
  const dad = poseAt(t, [
    [S.ticket - 0.4, {...HOLD_R, armR: 30, elbowR: -64, armL: 4, elbowL: 10, tilt: 0, lean: 0}],
    [EV.jingle - 0.1, {armR: 42, elbowR: -40, tilt: -5}, 'io'],
    [EV.purse - 0.12, {armR: 50, elbowR: -26, tilt: 3}, 'io'],
    [EV.purse, {armR: 34, elbowR: -70, tilt: 0}, 'snap'],
    [EV.purse + 0.35, {armR: 6, elbowR: -50, lean: -3, tilt: -6}, 'back'],
    [4.3, {armR: 4, elbowR: -46, lean: -2, tilt: -5}, 'io'],
  ]);
  const closed = t > EV.purse;
  const mom = poseAt(t, [[S.ticket, {...HANDS_HIPS, tilt: 4}], [EV.purse + 0.1, {...HANDS_HIPS, tilt: -6}, 'io'], [EV.purse + 0.4, {tilt: 6}, 'spring']]);
  const may = poseAt(t, [[S.ticket, {armL: 10, armR: 10, elbowL: 20, elbowR: 20}], [EV.purse + 0.05, {armL: 40, armR: 44, elbowL: 50, elbowR: 54, squat: 0.2}, 'out'], [EV.purse + 0.5, {armL: 20, armR: 24, elbowL: 30, elbowR: 30, squat: 0}, 'spring']]);
  return (
    <Shot2D
      id="ticket"
      t={t}
      camFn={(tt) => camAt(tt, [[S.ticket - 0.2, {x: 560, y: 950, z: 0.9}], [S.year + 0.2, {x: 530, y: 930, z: 0.98}, 'sine.inOut']])}
      bg="#3a2a1e"
      hand={0.5}
      layers={[
        {depth: 0.7, node: <DepotWall t={t} />},
        {
          depth: 1,
          node: (
            <g>
              <Actor who="mom1914" expr={closed ? 'smug' : 'sly'} x={170} y={FLOOR} s={1.0} t={t} seed={2} pose={mom} look={closed ? 0.5 : 0.8} />
              <Actor who="dad1914" expr={closed ? 'smug' : 'happy'} x={820} y={FLOOR} s={1.04} t={t} seed={5} pose={dad} look={closed ? -0.2 : -0.6} lookY={closed ? 0 : 0.4}
                handR={<g transform={`rotate(${shake}) translate(0 70) scale(0.9)`}><CoinPurse open={closed ? 0 : clamp((t - EV.jingle + 0.2) * 3) * (t < EV.purse - 0.1 ? 1 : 0)} /></g>} />
              <Actor who="may" kid expr={closed ? 'happy' : 'excited'} x={480} y={FLOOR + 10} s={1.0} t={t} seed={1} pose={may} look={0.7} lookY={-0.6} onBody={<MayCoat stamps={0} tag={false} />}
                dy={-Math.max(0, Math.sin((t - EV.purse) * 9)) * 30 * (t > EV.purse && t < EV.purse + 0.7 ? 1 : 0)} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 3 · "IT WAS 1914, IN IDAHO." */
export const YearScene: React.FC<{t: number}> = ({t}) => {
  const post = clamp((t - (EV.postmark - 0.12)) / 0.12);
  const drop = spring(t, S.year - 0.2, 0.55, 1.6);
  return (
    <Shot2D
      id="year"
      t={t}
      camFn={(tt) => camAt(tt, [[S.year, {x: 540, y: 860, z: 0.98}], [C.idaho - 0.1, {x: 540, y: 840, z: 1.08}, 'sine.inOut'], [S.trip + 0.3, {x: 540, y: 850, z: 1.2}, 'power2.in']])}
      bg="#5a3a22"
      hand={0.3}
      layers={[
        {
          depth: 0.85,
          node: (
            <g>
              <WoodGrain x={-600} y={-600} w={2300} h={3000} base="#8a5a34" dark="#6a4024" seed={7} />
              <Coin x={180} y={1420} r={34} label="1" />
              <Coin x={250} y={1470} r={30} silver label="10" />
              <g transform="translate(870 1380) rotate(24)">
                <rect x={-14} y={-200} width={28} height={330} rx={8} fill="#2a3a6a" stroke={OUT} strokeWidth={6} />
                <path d="M -14 130 L 0 180 L 14 130 Z" fill="#c9a24a" stroke={OUT} strokeWidth={5} />
              </g>
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g transform={`translate(540 ${780 - (1 - drop) * 140}) rotate(${-4 + (1 - drop) * 8}) scale(${0.98 + drop * 0.02})`}>
              <Postcard w={990} h={660} t={t} post={post} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 4 · IL VIAGGIO: 73 MIGLIA */
const TRIP_Y = 1380;
const GRAN = {x: 2350, y: 1300};
export const TripScene: React.FC<{t: number}> = ({t}) => {
  const hopY = Math.max(0, Math.sin((t - C.may1 + 0.1) * 9)) * 60 * (t > C.may1 - 0.1 && t < C.may1 + 0.6 ? 1 : 0);
  const may = poseAt(t, [
    [S.trip, {armL: 20, armR: 30, elbowL: 30, elbowR: 30}],
    [C.may1, {armL: 30, armR: 130, elbowL: 40, elbowR: 30, squat: 0}, 'back'],
    [C.may1 + 0.7, {armL: 24, armR: 118, elbowL: 30, elbowR: 50}, 'io'],
    [C.grandparents, {armL: 20, armR: 34, elbowL: 30, elbowR: 30}, 'io'],
  ]);
  const wave = t > C.may1 && t < C.grandparents ? Math.sin(t * 16) * 22 : 0;
  const pop = spring(t, EV.sign, 0.4, 2.6);
  const kiss = clamp((t - EV.kiss) / 0.6);
  return (
    <Shot2D
      id="trip"
      t={t}
      camFn={(tt) =>
        camAt(tt, [
          [S.trip, {x: 430, y: 980, z: 1.22}],
          [C.may1 + 0.4, {x: 450, y: 990, z: 1.28}, 'sine.out'],
          [C.grandparents - 0.15, {x: GRAN.x - 60, y: 960, z: 1.18}, 'power3.inOut'],
          [C.seventy - 0.2, {x: GRAN.x - 40, y: 960, z: 1.22}, 'sine.inOut'],
          [C.miles, {x: 1340, y: 930, z: 0.48}, 'power2.inOut'],
          [S.rules + 0.3, {x: 1340, y: 930, z: 0.46}, 'sine.out'],
        ])
      }
      bg="#7fb6dc"
      hand={0.4}
      layers={[
        {depth: 0.3, node: <IdahoSky t={t} x0={-2500} w={7000} horizon={880} />},
        {depth: 0.45, node: <IdahoPeaks x0={-2500} w={7000} y={900} s={1.2} seed={5} />},
        {depth: 0.7, node: <RollingHills x0={-1800} w={6000} y={960} seed={6} />},
        {
          depth: 1,
          node: (
            <g>
              <rect x={-1500} y={1040} width={5600} height={3200} fill="#8ab068" />
              {/* la strada che va dalla casa di May a quella della nonna, e la ferrovia accanto */}
              <path d={`M 300 ${TRIP_Y + 40} C 800 ${TRIP_Y + 140} 1000 1180 1500 1200 S 2100 1300 ${GRAN.x} ${GRAN.y + 30}`} stroke="#c9a46a" strokeWidth={90} fill="none" strokeLinecap="round" />
              <path d={`M 300 ${TRIP_Y + 40} C 800 ${TRIP_Y + 140} 1000 1180 1500 1200 S 2100 1300 ${GRAN.x} ${GRAN.y + 30}`} stroke="#e2c48a" strokeWidth={20} fill="none" strokeDasharray="40 50" opacity={0.6} />
              <path d={`M -400 1100 L 3300 1080`} stroke="#5a4a3a" strokeWidth={10} />
              <path d={`M -400 1110 L 3300 1090`} stroke="#8a7a62" strokeWidth={6} />
              <TelegraphPoles x0={-300} x1={3200} y={1100} gap={380} s={0.5} />
              <FarmHouse x={180} y={TRIP_Y + 20} s={0.9} t={t} roof="#3a5a8a" />
              <FarmHouse
                x={GRAN.x}
                y={GRAN.y}
                s={1}
                t={t}
                roof="#8a3a2a"
                window={
                  <g transform="translate(0 64) scale(0.3)">
                    <Actor who="grandma1914" expr="happy" x={0} y={0} s={1} t={t} seed={6} bodyless={false} shadow={false} mouthOpen={t > EV.kiss && t < EV.kiss + 0.3 ? 0.3 : undefined}
                      pose={poseAt(t, [[C.grandparents - 0.3, {armR: 10, elbowR: 10}], [EV.kiss - 0.1, {armR: 30, elbowR: -150}, 'io'], [EV.kiss + 0.25, {armR: 110, elbowR: 10}, 'back'], [EV.kiss + 0.9, {armR: 100, elbowR: 40}, 'io']])} />
                  </g>
                }
              />
              {/* il bacio della nonna che vola */}
              {kiss > 0 && kiss < 1 && (
                <g transform={`translate(${GRAN.x + 140 - kiss * 500} ${GRAN.y - 220 - Math.sin(kiss * Math.PI) * 120}) scale(${0.6 + kiss * 0.8})`} opacity={1 - kiss * 0.6}>
                  <path d="M 0 20 C -40 -10 -30 -50 0 -30 C 30 -50 40 -10 0 20 Z" fill="#e2504a" stroke={OUT} strokeWidth={5} />
                </g>
              )}
              <MileSign x={1350} y={1250} lines={['LEWISTON', '73 MI']} pop={pop} swing={wob(t, EV.sign + 0.3, 6, 2.4, 3)} s={1.2} />
              <Actor who="may" kid expr={t > C.grandparents ? 'excited' : 'happy'} x={420} y={TRIP_Y + 60} s={1.1} t={t} seed={1} pose={{...may, elbowR: (may.elbowR ?? 0) + wave}} look={t > C.grandparents - 0.4 ? 1 : 0.2} dy={-hopY} onBody={<MayCoat stamps={0} tag={false} />} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 5 · IL REGOLAMENTO (cucina di sera) */
const TABLE_TOP = 1290;
const BOOK_W = 560;
const BOOK_H = 340;
const BOOK_SX = 0.82;
const BOOK_SY = 0.62;
/** Il libro è APPOGGIATO sul tavolo (il bordo basso sul piano). */
const BOOKC = {x: 520, y: TABLE_TOP - (BOOK_H / 2) * BOOK_SY + 8};
const FLIP = 0.42;
const flipU = (t: number, at: number) => clamp((t - at) / FLIP);
/** Angolo basso della pagina che gira (nel mondo): la mano lo tiene per tutta la girata. */
const pageCorner = (u: number) => ({
  x: BOOKC.x + Math.cos(ease('io', u) * Math.PI) * (BOOK_W / 2 - 14) * BOOK_SX,
  y: BOOKC.y + (BOOK_H / 2 - 30) * BOOK_SY - Math.sin(u * Math.PI) * 34,
});

export const RulesScene: React.FC<{t: number}> = ({t}) => {
  // Strati: corpi dei genitori → tavolo → libro → braccia. Così le mani stanno SOPRA il libro e i corpi DIETRO il tavolo.
  // Papà: la sinistra tiene aperta la pagina di sinistra; la destra va all'angolo della pagina di destra, lo prende e lo
  // accompagna lungo tutta la girata (la mano segue il bordo della pagina), poi torna a destra. Tre pagine.
  const dadPos = {x: 330, y: 1540, s: 1.02};
  const momPos = {x: 830, y: 1540, s: 1.0};
  const rest = {x: BOOKC.x + 150, y: BOOKC.y + 60};
  const keys: [number, {x: number; y: number}, Ease][] = [[S.rules - 0.3, rest, 'io']];
  EV.pages.forEach((at) => {
    keys.push([at - 0.24, pageCorner(0), 'io']);
    keys.push([at, pageCorner(0), 'hold']);
    keys.push([at + FLIP, pageCorner(1), 'hold']);
    keys.push([at + FLIP + 0.3, rest, 'io']);
  });
  const flipping = EV.pages.find((at) => t >= at && t < at + FLIP);
  const hand = flipping !== undefined ? pageCorner(flipU(t, flipping)) : pathAt(t, keys);
  const armR = reach(dadPos, 1, hand.x, hand.y, -1); // gomito verso il corpo: niente "ala di pollo" sopra il libro
  const left = {x: BOOKC.x - 190 + (flipping !== undefined && flipU(t, flipping) > 0.75 ? -14 : 0), y: BOOKC.y + 62};
  const armL = reach(dadPos, -1, left.x, left.y);
  const flip = flipping !== undefined ? flipU(t, flipping) : 0;
  const pages = EV.pages.filter((p) => t >= p + FLIP).length;
  const momBody = poseAt(t, [[S.rules, {lean: -4, tilt: -6}], [C.parcel - 0.2, {lean: -9, tilt: -10}, 'io'], [S.limit, {lean: -6, tilt: -4}, 'io']]);
  const pt = pathAt(t, [[S.rules, {x: 900, y: TABLE_TOP - 8}], [C.parcel - 0.3, {x: 900, y: TABLE_TOP - 8}], [C.parcel, {x: BOOKC.x + 90, y: BOOKC.y - 10}, 'back'], [C.rules1 + 0.4, {x: BOOKC.x + 100, y: BOOKC.y}, 'io']]);
  const momL = reach(momPos, -1, pt.x, pt.y);
  const momR = reach(momPos, 1, 960, TABLE_TOP - 6);
  const dad = {who: 'dad1914' as const, expr: (t > C.rules1 ? 'sly' : 'neutral') as Expr, ...dadPos, t, seed: 5, lookY: 0.7, look: 0.7, pose: {lean: 3, tilt: 6}, armR: armR.arm, elbowR: armR.elbow, armL: armL.arm, elbowL: armL.elbow};
  const mom = {who: 'mom1914' as const, expr: (t > C.parcel ? 'sly' : 'neutral') as Expr, ...momPos, t, seed: 2, lookY: 0.6, look: -0.7, pose: momBody, armL: momL.arm, elbowL: momL.elbow, armR: momR.arm, elbowR: momR.elbow};
  return (
    <Shot2D
      id="rules"
      t={t}
      camFn={(tt) => camAt(tt, [[S.rules, {x: 540, y: 1070, z: 0.95}], [S.limit, {x: 530, y: 1100, z: 1.1}, 'sine.inOut']])}
      bg="#2a2030"
      hand={0.45}
      layers={[
        {
          depth: 0.7,
          node: (
            <g>
              <KitchenWall t={t} night winX={860} />
              <rect x={-600} y={1480} width={2300} height={800} fill="#4a3220" />
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <OilLamp x={540} y={560} t={t} drop={700} s={1.1} />
              <Actor {...dad} part="body" />
              <Actor {...mom} part="body" />
              <Table x={540} top={TABLE_TOP} w={1000} h={300} />
              <g transform={`translate(${BOOKC.x} ${BOOKC.y}) scale(${BOOK_SX} ${BOOK_SY})`}>
                <RuleBook w={BOOK_W} h={BOOK_H} flip={flip} seed={pages + 1} />
              </g>
              <Actor {...dad} part="arms" shadow={false} />
              <Actor {...mom} part="arms" shadow={false} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 6 · "THE WEIGHT LIMIT WAS FIFTY POUNDS." */
export const LimitScene: React.FC<{t: number}> = ({t}) => {
  const circle = clamp((t - (C.fifty + 0.05)) / 0.45);
  const pencil = pathAt(t, [
    [S.limit, {x: 980, y: 760}],
    [EV.taps[0] - 0.12, {x: 760, y: 905}, 'out'],
    [EV.taps[0], {x: 752, y: 930}, 'in'],
    [EV.taps[0] + 0.12, {x: 760, y: 900}, 'out'],
    [EV.taps[1], {x: 754, y: 930}, 'in'],
    [EV.taps[1] + 0.14, {x: 770, y: 896}, 'out'],
    [S.weigh + 0.3, {x: 800, y: 860}, 'io'],
  ]);
  const cx = 540;
  const cy = 980;
  return (
    <Shot2D
      id="limit"
      t={t}
      camFn={(tt) => camAt(tt, [[S.limit, {x: 540, y: 900, z: 1.0}], [S.weigh, {x: 545, y: 930, z: 1.1}, 'sine.inOut']])}
      bg="#2a2030"
      hand={0.35}
      layers={[
        {
          depth: 1,
          node: (
            <g>
              <rect x={-200} y={-200} width={1500} height={2400} fill="#3a2a1e" />
              <g transform="translate(540 900) rotate(-3)">
                <rect x={-470} y={-700} width={940} height={1400} fill="#f4ead2" stroke={OUT} strokeWidth={10} />
                <rect x={-470} y={-700} width={60} height={1400} fill="#000" opacity={0.08} />
                <text x={0} y={-560} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={56} fill={INK} letterSpacing={4}>PARCEL POST</text>
                <text x={0} y={-500} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={30} fill={INK}>REGULATIONS · 1914</text>
                <line x1={-400} x2={400} y1={-470} y2={-470} stroke={INK} strokeWidth={5} />
                {Array.from({length: 6}, (_, i) => <rect key={i} x={-400} y={-420 + i * 40} width={800 * (i === 5 ? 0.6 : 1)} height={10} rx={5} fill={INK} opacity={0.35} />)}
                <text x={-400} y={-90} fontFamily={FONT_TYPE} fontSize={40} fill={INK}>SEC. 8 — WEIGHT LIMIT</text>
                <text x={-400} y={-30} fontFamily={FONT_TYPE} fontSize={32} fill={INK} opacity={0.85}>First and second zones:</text>
                <text x={0} y={120} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={150} fill={INK}>50 POUNDS</text>
                {Array.from({length: 5}, (_, i) => <rect key={i} x={-400} y={230 + i * 40} width={800 * (i === 4 ? 0.4 : 1)} height={10} rx={5} fill={INK} opacity={0.35} />)}
              </g>
              {/* cerchio rosso a matita intorno a "50 POUNDS" */}
              <path
                d={`M ${cx - 380} ${cy - 10} C ${cx - 400} ${cy - 160} ${cx + 380} ${cy - 170} ${cx + 400} ${cy - 30} C ${cx + 410} ${cy + 110} ${cx - 360} ${cy + 130} ${cx - 390} ${cy - 30}`}
                stroke={RED} strokeWidth={14} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={`${circle} 1`} transform="rotate(-3 540 900)" />
              {/* matita rossa */}
              <g transform={`translate(${pencil.x} ${pencil.y}) rotate(-35)`}>
                <path d="M 0 0 L -14 -50 L 14 -50 Z" fill="#e8c9a0" stroke={OUT} strokeWidth={5} strokeLinejoin="round" />
                <path d="M 0 0 L -5 -18 L 5 -18 Z" fill={RED} />
                <rect x={-16} y={-470} width={32} height={420} rx={6} fill={RED} stroke={OUT} strokeWidth={6} />
                <rect x={-16} y={-470} width={10} height={420} fill="#ffffff" opacity={0.25} />
              </g>
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 7 · LA BILANCIA: 48 E MEZZO */
const SC = {x: 540, y: 1500, s: 1.0};
export const weighLbs = (t: number) => {
  if (t < EV.needle) return 0;
  const u = (t - EV.needle) / (EV.settle - EV.needle);
  if (u >= 1) return 48.5;
  return 48.5 * (1 - Math.exp(-4.2 * u) * Math.cos(u * Math.PI * 2.5)) + (1 - u) * 0;
};

export const WeighScene: React.FC<{t: number}> = ({t}) => {
  // May sale sulla bilancia con un saltello (anticipazione → volo → atterraggio schiacciato), braccia larghe per l'equilibrio
  const t0 = EV.step - 0.3;
  const u = clamp((t - t0) / 0.3);
  const plateTop = SC.y - 92 * SC.s;
  const mx = mix(330, SC.x, ramp(u, 0, 1, 'power1.inOut'));
  const my = mix(SC.y, plateTop, u) - Math.sin(u * Math.PI) * 90 * (t > t0 && t < EV.step ? 1 : 0);
  const settled = t > EV.settle;
  const may = poseAt(t, [
    [S.weigh, {armL: 20, armR: 20, elbowL: 20, elbowR: 20, squat: 0}],
    [t0, {armL: 30, armR: 30, elbowL: 30, elbowR: 30, squat: 0.35, footR: 0}, 'io'],
    [EV.step - 0.12, {armL: 80, armR: 80, elbowL: 30, elbowR: 30, squat: 0, footR: 30}, 'out'],
    [EV.step, {armL: 70, armR: 74, elbowL: 20, elbowR: 24, squat: 0.3, footR: 0}, 'in'],
    [EV.step + 0.4, {armL: 62, armR: 58, elbowL: 30, elbowR: 26, squat: 0.05}, 'spring'],
    [EV.needle + 0.3, {armL: 10, armR: 10, elbowL: -60, elbowR: -60, squat: 0.1}, 'io'],
    [EV.settle + 0.05, {armL: 120, armR: 124, elbowL: 10, elbowR: 12, squat: 0}, 'back'],
  ]);
  const lbs = weighLbs(t);
  const parent = (side: number) =>
    poseAt(t, [
      [S.weigh, {lean: side * -3, tilt: side * -4, armL: 10, armR: 10, elbowL: -40, elbowR: -40}],
      [EV.needle, {lean: side * -10, tilt: side * -8, squat: 0.15}, 'io'],
      [EV.settle + 0.05, {lean: side * -2, tilt: side * 6, squat: 0, armL: 110, armR: 110, elbowL: 30, elbowR: 30}, 'back'],
    ]);
  return (
    <Shot2D
      id="weigh"
      t={t}
      camFn={(tt) => camAt(tt, [[S.weigh, {x: 560, y: 1000, z: 0.9}], [EV.needle + 0.1, {x: 620, y: 990, z: 0.98}, 'sine.inOut'], [EV.settle - 0.05, {x: 730, y: 960, z: 1.22}, 'power2.inOut'], [S.nothing, {x: 730, y: 960, z: 1.2}]])}
      bg="#2a2030"
      hand={0.45}
      layers={[
        {depth: 0.7, node: <KitchenWall t={t} night winX={280} cal={false} />},
        {
          depth: 1,
          node: (
            <g>
              <rect x={-600} y={1480} width={2300} height={800} fill="#4a3220" />
              <OilLamp x={560} y={300} t={t} drop={500} s={1} />
              <Actor who="dad1914" expr={settled ? 'excited' : t > EV.needle ? 'worried' : 'neutral'} x={150} y={FLOOR + 20} s={1.04} t={t} seed={5} pose={parent(-1)} look={0.9} lookY={-0.2} />
              <Actor who="mom1914" expr={settled ? 'happy' : t > EV.needle ? 'worried' : 'neutral'} x={1110} y={FLOOR + 20} s={1.0} t={t} seed={2} pose={parent(1)} look={-0.9} lookY={-0.2} />
              <ParcelScale x={SC.x} y={SC.y} s={SC.s} lbs={lbs} plate={t > EV.step ? Math.max(0, wobble(t, EV.step, 6, 4, 7)) : 0} dialDx={270} />
              <Actor who="may" kid expr={settled ? 'excited' : t > EV.needle ? 'worried' : 'happy'} x={mx} y={my} s={1.08} t={t} seed={1} pose={may} look={0.5} lookY={t > EV.needle && !settled ? -0.6 : 0} onBody={<MayCoat stamps={0} tag={false} />}
                hairSway={wobble(t, EV.step, 16, 2, 3)} />
              {/* il numero che compare quando l'ago si ferma */}
              {settled && (
                <g transform={`translate(${SC.x + 270} ${SC.y - 760}) scale(${spring(t, EV.settle, 0.3, 2.4)})`}>
                  <rect x={-120} y={-56} width={240} height={90} rx={14} fill="#fffaf0" stroke={OUT} strokeWidth={7} />
                  <text x={0} y={16} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={58} fill={INK}>48½ lbs</text>
                </g>
              )}
            </g>
          ),
        },
      ]}
    />
  );
};
