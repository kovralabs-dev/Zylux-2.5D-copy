import React from 'react';
import {Expr, OUT} from '../../lib/Character';
import {FONT_PRINT} from '../../lib/fonts';
import {Glow} from '../../lib/fx';
import {camAt, clamp, mix, ramp} from '../../lib/kit';
import {HOLD_R, poseAt, wobble} from '../../lib/pose';
import {CoinPurse} from '../../lib/setsHunt1807';
import {MailSack} from '../../lib/setsIdaho1914';
import {BRASS, Counter3, DepotRoom, FrostyWindowRoom, GrandparentsPhoto, HandStamp3, IdeaBulb, Parcel1914, PendantLamp, PlankFloor, PostOfficeRoom, Stamp1914, Tag1914} from '../../lib/winter1914/indoor';
import {ChimneySmoke, ModelT, Pine, Sleigh, SnowGround, SnowRange, Snowfall, Storefront, StreetLamp1914, WINTER, WinterSky} from '../../lib/winter1914/outdoor';
import {IdahoMap, routeAt} from '../../lib/winter1914/paper';
import {Actor, Shot2D, pathAt, reach, spring} from './common';
import {C, EV, S} from './cues';

/* =====================================================================
 * "Mailed May" v3 – inquadrature 1–5 (open, ticket, year, may, map). Vedi lo storyboard in cues.ts.
 * ===================================================================== */

/* ---------------------------------------------------------------- MAY: cappotto coi francobolli e cartellino */
const COAT_STAMPS: [number, number, number, string, string][] = [
  [-74, -392, -8, '#3f7a4a', '1¢'], [74, -388, 6, '#3a5a9a', '5¢'], [-78, -312, 7, '#b8433a', '2¢'], [76, -306, -6, '#c98a2a', '10¢'],
  [-72, -232, -4, '#3a5a9a', '5¢'], [0, -236, 5, '#b8433a', '2¢'], [72, -228, -7, '#3f7a4a', '1¢'], [-30, -268, 9, '#c98a2a', '25¢'], [34, -262, -9, '#b8433a', '2¢'],
];
export const STAMP_POS = COAT_STAMPS.map(([x, y]) => ({x, y}));
/** Disegno sul busto di May: n francobolli (frazionario: l'ultimo arriva con uno schiocco), cartellino appeso a un bottone
 *  in basso a destra (tagAt, coordinate del busto: così il timbro dell'impiegato arriva di lato e non le passa davanti alla
 *  faccia), swing = dondolio, ink 0..1 = timbro "MAILED". */
export const TAG_AT = {x: 75, y: -300};
export const MayCoat: React.FC<{n?: number; tag?: boolean; swing?: number; ink?: number; tagLines?: string[]; tagAt?: {x: number; y: number}}> = ({n = 9, tag = true, swing = 0, ink = 0, tagLines = ['PARCEL POST', 'TO GRANDMA', 'LEWISTON, IDA.'], tagAt = TAG_AT}) => (
  <g>
    {COAT_STAMPS.slice(0, Math.ceil(n)).map(([x, y, r, c, v], i) => {
      const k = i < Math.floor(n) ? 1 : n - Math.floor(n);
      return <Stamp1914 key={i} x={x} y={y} rot={r} color={c} value={v} w={58} h={70} s={(0.5 + 0.5 * ramp(k, 0, 1, 'back.out(3)')) * 0.95} />;
    })}
    {tag && (
      <g transform={`translate(${tagAt.x} ${tagAt.y}) rotate(${swing})`}>
        <circle cx={0} cy={-26} r={9} fill="#e9d9b0" stroke={OUT} strokeWidth={4} />
        <Tag1914 lines={tagLines} w={150} h={104} s={0.92} string={24} ink={ink} />
      </g>
    )}
  </g>
);

/* ---------------------------------------------------------------- 1 · APERTURA (e loop) */
/** Bilancia da pavimento per i pacchi: base di ghisa verde con i filetti d'oro, piatto d'ottone. y = pavimento. */
const FloorScale: React.FC<{x: number; y: number; s?: number; plate?: number; needle?: number}> = ({x, y, s = 1, plate = 0, needle = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -240 0 L -222 -70 L 222 -70 L 240 0 Z" fill="#2d4a3e" stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
    <path d="M -210 -54 L 210 -54 M -228 -16 L 228 -16" stroke={BRASS} strokeWidth={4} />
    <circle cx={0} cy={-34} r={22} fill="#f6ecd2" stroke={OUT} strokeWidth={5} />
    <line x1={0} y1={-34} x2={Math.sin(((40 + needle) * Math.PI) / 180) * 17} y2={-34 - Math.cos(((40 + needle) * Math.PI) / 180) * 17} stroke="#c0392b" strokeWidth={4} strokeLinecap="round" />
    <g transform={`translate(0 ${plate})`}>
      <rect x={-250} y={-104} width={500} height={38} rx={10} fill="#d9b25a" stroke={OUT} strokeWidth={8} />
      <rect x={-232} y={-98} width={464} height={9} rx={4} fill="#fff0b8" opacity={0.7} />
    </g>
  </g>
);

/* Messa in scena: May (sinistra) sulla bilancia davanti all'angolo del bancone, l'impiegato (destra) dietro il bancone.
 * Il timbro arriva da destra, inclinato verso l'impiegato, e colpisce il cartellino appeso in basso sul cappotto: la
 * traiettoria passa a destra e sotto la faccia di May (controllata punto per punto). Strati: busto dell'impiegato →
 * bancone → bilancia e May → braccia dell'impiegato (col timbro) → testa dell'impiegato. */
const OP = {may: {x: 430, y: 1480 - 104 * 0.9, s: 1.15}, clerk: {x: 930, y: 1440, s: 1.15}, top: 1030, floor: 1480};
const KM = 0.72 * OP.may.s;
const TAG_C = {x: OP.may.x + TAG_AT.x * KM, y: OP.may.y + TAG_AT.y * KM + 52 * 0.92 * KM};
const STAMP_TILT = 28;
const STAMP_L = 148 * 0.95 * OP.clerk.s;
/** Timbro dritto a riposo sul bancone, con la mano sul pomello (a sinistra della testa dell'impiegato). */
const STAMP_REST = {x: 718, y: OP.top + 6 - 148 * 0.95 * OP.clerk.s};
/** Mano (pomello) quando la gomma del timbro poggia sul cartellino. */
const HIT = {x: TAG_C.x + STAMP_L * Math.sin((STAMP_TILT * Math.PI) / 180), y: TAG_C.y - STAMP_L * Math.cos((STAMP_TILT * Math.PI) / 180)};
export const OpenScene: React.FC<{t: number}> = ({t}) => {
  // la mano dell'impiegato: dal bordo del bancone carica il timbro indietro, in basso tra le due teste (già in movimento al
  // primo fotogramma) → COLPO passando a destra e sotto il viso di May → rimbalzo e pressione → si stacca verso destra →
  // torna a riposo sul bordo del bancone. Ogni chiave è controllata contro la testa di May e quella dell'impiegato.
  const hand = pathAt(t, [
    [-1.25, STAMP_REST],
    [-0.75, STAMP_REST, 'hold'],
    [-0.2, {x: 772, y: 990}, 'io'],
    [EV.slam - 0.14, {x: 748, y: 902}, 'io'],
    [EV.slam - 0.05, {x: 690, y: 960}, 'in'],
    [EV.slam, HIT, 'out'],
    [EV.slam + 0.07, {x: HIT.x + 4, y: HIT.y - 16}, 'out'],
    [EV.slam + 0.24, {x: HIT.x + 2, y: HIT.y - 2}, 'spring'],
    [EV.slam + 0.6, STAMP_REST, 'io'],
  ]);
  const tilt = t < 0 ? mix(0, STAMP_TILT, ramp(t, -0.75, -0.2, 'power2.inOut')) : mix(STAMP_TILT, 0, ramp(t, EV.slam + 0.25, EV.slam + 0.6, 'power2.inOut'));
  const body = poseAt(t, [
    [-1.2, {lean: 0, squat: 0, tilt: 3}],
    [0, {lean: 4, squat: 0, tilt: -3}, 'io'],
    [EV.slam - 0.12, {lean: 6, squat: 0, tilt: -6}, 'out'],
    [EV.slam, {lean: -8, squat: 0.14, tilt: 7}, 'snap'],
    [EV.slam + 0.45, {lean: -4, squat: 0.04, tilt: 2}, 'spring'],
    [1.6, {lean: -1, squat: 0, tilt: -4}, 'io'],
  ]);
  const ck = {...OP.clerk, squat: body.squat, lean: body.lean};
  const armL = reach(ck, -1, hand.x, hand.y, 1);
  const armR = reach(ck, 1, 1070, OP.top - 4, -1);
  const after = t > EV.slam;
  const clerk = {
    who: 'clerk1914' as const, expr: (after ? (t > EV.slam + 0.5 ? 'smug' : 'happy') : 'sly') as Expr, ...OP.clerk, t, seed: 4, pose: body, armL: armL.arm, elbowL: armL.elbow, armR: armR.arm, elbowR: armR.elbow,
    look: after ? (t > EV.slam + 0.5 ? 0 : -0.5) : -0.75, lookY: after ? 0.1 : 0.45, handL: <g transform={`rotate(${tilt - (body.lean ?? 0)})`}><HandStamp3 s={0.95} /></g>, shadow: false,
  };
  // May: guarda il timbro che sale (occhi in su, ride), sobbalza al colpo (smorfia, schiacciata), poi ride e saluta
  // con la mano libera (sinistra) verso i genitori fuori campo; trecce e cartellino seguono in ritardo
  const flinch = t > EV.slam - 0.03 && t < EV.slam + 0.26;
  const may = poseAt(t, [
    [-1.2, {armL: 18, armR: 16, elbowL: 26, elbowR: 22, squat: 0, tilt: -3}],
    [EV.slam - 0.03, {armL: 22, armR: 18, elbowL: 30, elbowR: 24, squat: 0, tilt: -4}, 'io'],
    [EV.slam + 0.06, {armL: 30, armR: 20, elbowL: 4, elbowR: 4, squat: 0.26, tilt: -9}, 'snap'],
    [EV.slam + 0.5, {armL: 22, armR: 18, elbowL: 30, elbowR: 26, squat: 0.04, tilt: 5}, 'spring'],
    [EV.wave - 0.12, {armL: 30, armR: 26, elbowL: 30, elbowR: 26, squat: 0.22, tilt: 0}, 'io'],
    [EV.wave + 0.05, {armL: 46, armR: 40, elbowL: 10, elbowR: 10, squat: 0, tilt: -6}, 'out'],
    [EV.wave + 0.42, {armL: 34, armR: 30, elbowL: 20, elbowR: 18, squat: 0.06, tilt: 4}, 'spring'],
  ]);
  // saltello di gioia su "their daughter": stacco, volo, atterraggio (la pedana e la lancetta rispondono)
  const hop = t > EV.wave - 0.02 && t < EV.wave + 0.3 ? Math.sin(((t - EV.wave + 0.02) / 0.32) * Math.PI) * 64 : 0;
  const swing = Math.sin(t * 2.3) * 3 + wobble(t, EV.slam, 18, 2.4, 3.5);
  const plate = Math.max(0, wobble(t, EV.slam, 5, 4, 8)) + Math.max(0, wobble(t, EV.wave + 0.3, 5, 4, 8));
  const ink = clamp((t - EV.slam) / 0.05);
  const needle = wobble(t, EV.slam, 60, 2.2, 5) + wobble(t, EV.wave + 0.3, 40, 2.2, 5) - (hop > 0 ? 40 * Math.min(1, hop / 30) : 0);
  return (
    <Shot2D
      id="open"
      t={t}
      camFn={(tt) =>
        camAt(tt, [
          [-1.3, {x: 640, y: 1110, z: 1.06}],
          [0, {x: 648, y: 1120, z: 1.13}, 'sine.inOut'],
          [EV.slam, {x: 640, y: 1140, z: 1.2}, 'sine.inOut'],
          [EV.pullback + 0.75, {x: 600, y: 1030, z: 1.0}, 'power3.out'],
          [S.ticket + 0.3, {x: 596, y: 1024, z: 0.98}, 'sine.inOut'],
        ])
      }
      bg="#20140c"
      hand={0.4}
      layers={[
        {depth: 0.62, node: <PostOfficeRoom t={t} id="opRoom" />},
        {
          depth: 1,
          node: (
            <g>
              <PlankFloor x={-700} y={OP.floor - 60} w={2600} h={1100} tone={['#4e3220', '#43291a']} />
              <Actor {...clerk} part="torso" />
              <Counter3 x0={640} w={900} top={OP.top} h={OP.clerk.y - OP.top - 40} />
              <FloorScale x={OP.may.x} y={OP.floor} s={0.9} plate={plate} needle={needle} />
              <Actor who="may" kid expr={flinch ? 'eek' : after ? 'excited' : 'happy'} x={OP.may.x} y={OP.may.y + plate * 0.9} s={OP.may.s} t={t} seed={1} pose={may} dy={-hop}
                look={after ? -0.5 : 0.7} lookY={after ? -0.1 : -0.55} sq={wobble(t, EV.slam, 0.45, 3.4, 7)}
                hairSway={wobble(t, EV.slam, 16, 2, 3) + wobble(t, EV.wave, -14, 2, 3)} blush={0.35} onBody={<MayCoat swing={swing} ink={ink} />} />
              <Actor {...clerk} part="arms" />
              <Actor {...clerk} part="head" />
              {/* lampo d'inchiostro sul cartellino */}
              {t > EV.slam && t < EV.slam + 0.22 && (
                <g opacity={1 - (t - EV.slam) / 0.22}>
                  <circle cx={TAG_C.x} cy={TAG_C.y} r={50 + (t - EV.slam) * 420} fill="none" stroke="#fff6d0" strokeWidth={12} />
                  {Array.from({length: 8}, (_, i) => {
                    const a = (i / 8) * Math.PI * 2 + 0.3;
                    const d = 70 + (t - EV.slam) * 700;
                    return <line key={i} x1={TAG_C.x + Math.cos(a) * d} y1={TAG_C.y + Math.sin(a) * d} x2={TAG_C.x + Math.cos(a) * (d + 40)} y2={TAG_C.y + Math.sin(a) * (d + 40)} stroke="#fff6d0" strokeWidth={8} strokeLinecap="round" />;
                  })}
                </g>
              )}
            </g>
          ),
        },
        {depth: 1, node: <PendantLamp id="opLamp" x={480} y={240} cord={600} t={t} floorY={OP.floor} spread={820} />},
        {
          depth: 1.15,
          node: (
            <g filter="url(#opFg)">
              <defs>
                <filter id="opFg" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation={3.5} />
                </filter>
              </defs>
              <Parcel1914 x={190} y={1990} w={420} h={250} seed={1} rot={-2} />
              <Parcel1914 x={230} y={1748} w={330} h={210} seed={2} rot={4} tone="#b98f5c" />
              <Parcel1914 x={160} y={1546} w={250} h={170} seed={3} rot={-5} />
              <MailSack x={1080} y={2040} s={0.8} rot={-10} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 2 · "…TO SAVE ON A TRAIN TICKET." */
export const TicketScene: React.FC<{t: number}> = ({t}) => {
  const flip = ramp(t, EV.priceFlip, EV.priceFlip + 0.3, 'back.out(1.6)');
  const gasp = t > EV.gasp;
  const idea = t > EV.idea;
  const jump = t > EV.gasp && t < EV.gasp + 0.4 ? Math.sin(((t - EV.gasp) / 0.4) * Math.PI) * 46 : 0;
  const dad = poseAt(t, [
    [S.ticket - 0.3, {armR: 14, elbowR: -40, armL: 8, elbowL: 10, tilt: -6, lean: 0}],
    [EV.gasp - 0.05, {armR: 16, elbowR: -42, armL: 10, elbowL: 12, tilt: -8}, 'io'],
    // spavento: salta con le braccia rigide e aperte di poco (la mamma è a destra: niente gesti larghi verso di lei)
    [EV.gasp + 0.08, {armR: 12, elbowR: 4, armL: 22, elbowL: 4, tilt: 4, squat: 0}, 'snap'],
    [EV.clutch + 0.1, {armR: 26, elbowR: -100, armL: 30, elbowL: -104, tilt: -4, squat: 0.12}, 'back'],
    [EV.idea, {armR: 24, elbowR: -96, armL: 28, elbowL: -100, tilt: 8, squat: 0}, 'io'],
  ]);
  const mom = poseAt(t, [[S.ticket, {armL: 30, elbowL: -80, armR: 30, elbowR: -80, tilt: 4}], [EV.gasp + 0.1, {tilt: -8, lean: 3}, 'back'], [EV.idea + 0.2, {tilt: 10, lean: -2}, 'io']]);
  return (
    <Shot2D
      id="ticket"
      t={t}
      camFn={(tt) => camAt(tt, [[S.ticket - 0.2, {x: 560, y: 900, z: 0.95}], [EV.gasp, {x: 545, y: 890, z: 1.02}, 'sine.inOut'], [S.year + 0.2, {x: 520, y: 860, z: 1.1}, 'power2.inOut']])}
      bg="#3a2414"
      hand={0.5}
      layers={[
        {depth: 0.7, node: <DepotRoom t={t} id="tkRoom" flip={flip} />},
        {
          depth: 1,
          node: (
            <g>
              <Actor who="mom1914" expr={idea ? 'smug' : gasp ? 'worried' : 'neutral'} x={935} y={1500} s={1.0} t={t} seed={2} pose={mom} look={idea ? -0.8 : -0.4} lookY={idea ? 0 : -0.5} />
              <Actor who="dad1914" expr={idea ? 'sly' : gasp ? 'surprised' : 'neutral'} x={470} y={1650} s={1.32} t={t} seed={5} pose={dad} dy={-jump} sq={gasp && t < EV.gasp + 0.12 ? -0.3 : 0}
                mouthOpen={gasp && !idea ? 0.75 : undefined} look={idea ? 0.4 : 0.55} lookY={idea ? 0.1 : -0.75} blush={gasp && !idea ? 0.4 : 0}
                handR={<g transform="translate(-30 40) scale(0.95)"><CoinPurse open={0} /></g>} />
              <IdeaBulb x={470} y={1650 - 1.32 * 860} p={spring(t, EV.idea, 0.35, 2.6)} id="tkBulb" s={0.95} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 3 · "IT WAS 1914, IN IDAHO." */
const STREET_Y = 1400;
export const YearScene: React.FC<{t: number}> = ({t}) => {
  const sx = mix(-500, 1700, clamp((t - EV.sleigh) / 2.6));
  return (
    <Shot2D
      id="year"
      t={t}
      camFn={(tt) =>
        camAt(tt, [
          [S.year - 0.3, {x: 540, y: -300, z: 0.95}],
          [C.idaho - 0.2, {x: 540, y: 1000, z: 0.8}, 'power2.inOut'],
          [S.may + 0.3, {x: 560, y: 1060, z: 0.9}, 'sine.out'],
        ])
      }
      bg={WINTER.skyTop}
      hand={0.35}
      layers={[
        {depth: 0.25, node: <WinterSky t={t} id="yrSky" horizon={980} moon={[820, -360, 70]} />},
        {depth: 0.42, node: <SnowRange y={1000} h={480} seed={4} rock="#5a5f92" haze="#8f78ad" hazeO={0.4} />},
        {depth: 0.58, node: (
          <g>
            <SnowRange y={1080} h={300} seed={9} rock="#4a4f7e" haze="#7a6aa0" hazeO={0.3} step={130} />
            {Array.from({length: 22}, (_, i) => <Pine key={i} x={-900 + i * 140} y={1110 + (i % 3) * 12} h={150 + (i % 4) * 30} seed={i + 40} tone={1} outline={false} />)}
          </g>
        )},
        {
          depth: 0.8,
          node: (
            <g>
              <SnowGround y={1180} h={600} seed={6} />
              {/* fondo della strada: chiesa col campanile e la stazione col treno che fuma */}
              <g transform="translate(-420 1190)">
                <rect x={-90} y={-260} width={180} height={260} fill="#d9d4e6" stroke={OUT} strokeWidth={6} />
                <path d="M -110 -260 L 0 -360 L 110 -260 Z" fill="#7a3a3a" stroke={OUT} strokeWidth={6} />
                <rect x={-30} y={-480} width={60} height={140} fill="#d9d4e6" stroke={OUT} strokeWidth={6} />
                <path d="M -44 -480 L 0 -580 L 44 -480 Z" fill="#7a3a3a" stroke={OUT} strokeWidth={6} />
                <rect x={-14} y={-440} width={28} height={40} fill={WINTER.window} />
                <rect x={-20} y={-120} width={40} height={60} fill={WINTER.window} />
              </g>
              <ChimneySmoke x={1460} y={1040} t={t} s={1.4} seed={3} />
              <g transform="translate(1500 1190)">
                <rect x={-180} y={-150} width={360} height={150} fill="#9a5a3a" stroke={OUT} strokeWidth={6} />
                <path d="M -210 -150 L 0 -220 L 210 -150 Z" fill="#5a3a2a" stroke={OUT} strokeWidth={6} />
                <path d="M -214 -152 Q 0 -240 214 -152 Z" fill={WINTER.snow} />
                <text x={0} y={-80} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={34} fill="#f4e6c4">DEPOT</text>
              </g>
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <SnowGround y={STREET_Y} h={900} seed={7} tracks t={t} />
              <ChimneySmoke x={120} y={STREET_Y - 760} t={t} s={1.2} seed={1} />
              <ChimneySmoke x={1000} y={STREET_Y - 800} t={t} s={1.2} seed={2} />
              <Storefront x={-420} y={STREET_Y} w={420} h={640} body="#7a5a8a" sign="GENERAL STORE" t={t} seed={1} />
              <Storefront x={30} y={STREET_Y} w={460} h={720} body="#a8402e" sign="U.S. POST OFFICE" signBg="#1f3a2c" t={t} seed={2} goods="post" />
              <Storefront x={520} y={STREET_Y} w={520} h={760} body="#3f6a7a" sign="GRANGEVILLE HOTEL" t={t} seed={3} goods="hotel" />
              <Storefront x={1070} y={STREET_Y} w={420} h={600} body="#c08a3a" sign="BANK" t={t} seed={4} goods="bank" />
              <StreetLamp1914 x={10} y={STREET_Y + 20} t={t} id="yrL1" h={480} />
              <StreetLamp1914 x={1050} y={STREET_Y + 20} t={t} id="yrL2" h={480} />
              <ModelT x={820} y={STREET_Y + 60} s={0.55} />
              {/* passanti imbacuccati sul marciapiede di assi: passo vero di profilo */}
              <Actor who="nyWorker" expr="neutral" x={mix(-200, 700, clamp((t - S.year) / 3))} y={STREET_Y - 30} s={0.42} t={t} seed={8} side={1} walk={t * Math.PI * 2 * 1.3} shadow={false} />
              <Actor who="newsboy" expr="happy" x={mix(1300, 600, clamp((t - S.year) / 3))} y={STREET_Y - 26} s={0.36} t={t} seed={9} side={-1} walk={t * Math.PI * 2 * 1.6} shadow={false} />
              <Sleigh x={sx} y={STREET_Y + 330} s={0.62} t={t} />
              <Snowfall t={t} area={[-700, -1200, 2500, 3200]} n={140} size={1} speed={110} seed={5} />
            </g>
          ),
        },
        {
          depth: 1.25,
          node: (
            <g>
              <Pine x={-120} y={2050} h={900} seed={61} />
              <Pine x={1260} y={2080} h={980} seed={62} />
              <path d="M -600 1980 Q 0 1880 600 1960 Q 1200 2040 1800 1950 L 1800 2600 L -600 2600 Z" fill={WINTER.snow} />
              <Snowfall t={t} area={[-700, -1200, 2600, 3400]} n={26} size={3.2} speed={170} seed={6} blur={3} id="yrFg" opacity={0.85} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 4 · MAY ALLA FINESTRA CON LA FOTO DEI NONNI */
/* May tiene la foto dei nonni ALZATA accanto alla guancia (a destra), sopra la riga dei sottotitoli: la guarda, poi si gira
 * verso di noi tutta contenta ("going to visit") e saluta con l'altra mano, poi se la stringe alla guancia ("her
 * grandparents"). La foto è un oggetto in mano: si disegna con le braccia, quindi dietro la testa (la guancia la copre
 * appena, come quando la si preme sul viso). */
const MY = {x: 540, y: 1660, s: 1.6};
export const MayScene: React.FC<{t: number}> = ({t}) => {
  const hugging = t > EV.hug;
  const k = 0.72 * MY.s;
  // centro della foto nel mondo e mano che la regge dal bordo in basso a sinistra
  const ph = pathAt(t, [
    [S.may - 0.3, {x: 884, y: 930}],
    [C.may1, {x: 880, y: 918}, 'io'],
    [EV.photoUp, {x: 878, y: 880}, 'back'],
    [EV.hug, {x: 872, y: 912}, 'back'],
    [S.map + 0.3, {x: 868, y: 916}, 'io'],
  ]);
  const hand = {x: ph.x - 52, y: ph.y + 132};
  const body = poseAt(t, [
    [S.may - 0.3, {tilt: 10, squat: 0}],
    [C.may1 + 0.05, {tilt: -4}, 'back'],
    [C.going, {tilt: 3, squat: 0.08}, 'io'],
    [EV.photoUp + 0.05, {tilt: -2, squat: 0}, 'back'],
    [EV.hug, {tilt: 13, squat: 0.05}, 'back'],
    [S.map + 0.3, {tilt: 15, squat: 0.03}, 'io'],
  ]);
  const armR = reach({...MY, kid: true, squat: body.squat}, 1, hand.x, hand.y, 1);
  // la mano libera (sinistra): a riposo → saluto su "going to visit" → giù sull'abbraccio
  const left = poseAt(t, [
    [S.may - 0.3, {armL: 18, elbowL: 20}],
    [C.going - 0.1, {armL: 20, elbowL: 24}, 'io'],
    [C.going + 0.12, {armL: 95, elbowL: 40}, 'back'],
    [EV.hug - 0.08, {armL: 92, elbowL: 40}, 'io'],
    [EV.hug + 0.2, {armL: 26, elbowL: -60}, 'io'],
  ]);
  const waving = t > C.going + 0.1 && t < EV.hug - 0.05;
  const look = t < C.may1 ? 0.9 : hugging ? 0.6 : 0;
  const bounce = t > C.going && t < EV.photoUp + 0.4 ? Math.abs(Math.sin((t - C.going) * Math.PI * 3.2)) * 24 : 0;
  return (
    <Shot2D
      id="may"
      t={t}
      camFn={(tt) => camAt(tt, [[S.may - 0.3, {x: 560, y: 960, z: 1.0}], [EV.hug, {x: 580, y: 980, z: 1.08}, 'sine.inOut'], [S.map + 0.3, {x: 590, y: 985, z: 1.13}, 'sine.out']])}
      bg="#2a2240"
      hand={0.35}
      layers={[
        {depth: 0.85, node: <FrostyWindowRoom t={t} id="myRoom" cx={540} cy={560} />},
        {
          depth: 1,
          node: (
            <g>
              {/* busto e testa, poi le braccia DAVANTI (il saluto passa davanti alla treccia; la foto si appoggia alla guancia) */}
              {(['body', 'arms'] as const).map((part) => (
                <Actor key={part} part={part} who="may" kid expr={hugging ? 'dreamy' : t > C.may1 ? 'excited' : 'happy'} x={MY.x} y={MY.y} s={MY.s} t={t} seed={1} blush={hugging ? 0.8 : 0.3} dy={-bounce}
                  pose={{...body, ...left, armR: armR.arm, elbowR: armR.elbow}} elbowL={(left.elbowL ?? 0) + (waving ? Math.sin((t - C.going) * 16) * 22 : 0)}
                  look={look} lookY={t < C.may1 ? 0.15 : 0} shadow={part === 'body'}
                  hairSway={wobble(t, C.may1, 10, 2, 3) + wobble(t, EV.hug, -10, 2, 3)} rim="#9fb6ff" rimId={`myRim${part}`} rimO={0.55}
                  onBody={<MayCoat n={0} tag={false} />}
                  handR={<g transform={`translate(${(ph.x - hand.x) / k} ${(ph.y - hand.y) / k}) rotate(${hugging ? -8 : 6})`}><GrandparentsPhoto s={0.5} id="myPh" /></g>} />
              ))}
              {/* cuoricini quando abbraccia la foto */}
              {hugging &&
                [0, 1, 2].map((i) => {
                  const u = clamp((t - EV.hug - i * 0.16) / 1.1);
                  if (u <= 0 || u >= 1) return null;
                  return (
                    <g key={i} transform={`translate(${700 + (i - 1) * 120 + Math.sin(u * 6 + i) * 20} ${720 - u * 360}) scale(${0.6 + u * 0.5})`} opacity={1 - u}>
                      <path d="M 0 22 C -44 -8 -32 -52 0 -30 C 32 -52 44 -8 0 22 Z" fill="#e2504a" stroke={OUT} strokeWidth={5} />
                    </g>
                  );
                })}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 5 · LA MAPPA: 73 MIGLIA */
const MAP_O = {x: 40, y: 300};
export const MapScene: React.FC<{t: number}> = ({t}) => {
  const p = ramp(t, EV.routeA, EV.routeB, 'sine.inOut');
  const stamp = clamp((t - (EV.miles73 - 0.12)) / 0.12);
  return (
    <Shot2D
      id="map"
      t={t}
      camFn={(tt) => {
        // il punto del percorso resta a ~800 px (sopra i sottotitoli); finito il tragitto la camera arretra e centra la mappa
        const pp = ramp(tt, EV.routeA, EV.routeB, 'sine.inOut');
        const q = routeAt(pp);
        const zf = 1.3;
        const follow = {x: MAP_O.x + q.x, y: MAP_O.y + q.y + 160 / zf, z: zf};
        const start = {x: MAP_O.x + 700, y: MAP_O.y + 1010 + 160 / 1.55, z: 1.55};
        const end = {x: 545, y: 950, z: 0.78};
        const k0 = ramp(tt, S.map - 0.2, EV.routeA + 0.25, 'power2.out');
        const k = ramp(tt, EV.routeB - 0.05, EV.routeB + 0.5, 'power2.inOut');
        const lz = (a: number, b: number, u: number) => Math.exp(mix(Math.log(a), Math.log(b), u));
        return {x: mix(mix(start.x, follow.x, k0), end.x, k), y: mix(mix(start.y, follow.y, k0), end.y, k), z: lz(lz(start.z, follow.z, k0), end.z, k)};
      }}
      bg="#3a2414"
      hand={0.3}
      layers={[
        {
          depth: 0.9,
          node: (
            <g>
              <rect x={-600} y={-700} width={2400} height={3000} fill="#6a4428" />
              {Array.from({length: 26}, (_, i) => <rect key={i} x={-600 + i * 96} y={-700} width={96} height={3000} fill={i % 2 ? '#70482a' : '#664026'} stroke="#4a2e18" strokeWidth={4} />)}
              <Glow id="mpG" x={540} y={900} r={1100} color="#ffd38a" o={0.35} />
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g transform={`translate(${MAP_O.x} ${MAP_O.y}) rotate(-1.2 500 650)`}>
              <IdahoMap t={t} id="mpMap" p={p} stamp={stamp}
                pins={
                  <g>
                    {/* foto dei nonni appuntata su Lewiston, foto di May su Grangeville, con lo spillo rosso */}
                    <g transform="translate(170 190) rotate(-6)">
                      <GrandparentsPhoto s={0.3} id="mpGp" />
                      <circle cx={0} cy={-66} r={12} fill="#c0392b" stroke={OUT} strokeWidth={4} />
                    </g>
                    <g transform="translate(880 1130) rotate(5)">
                      <rect x={-70} y={-86} width={140} height={172} fill="#f4ead2" stroke={OUT} strokeWidth={6} />
                      <rect x={-56} y={-72} width={112} height={120} fill="#d9c49a" />
                      <g transform="translate(0 190) scale(0.3)">
                        <Actor who="may" kid expr="happy" x={0} y={0} s={1} t={t} seed={1} shadow={false} breathe={0} onBody={<MayCoat n={0} tag={false} />} />
                      </g>
                      <text x={0} y={72} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={20} fill="#2a1d16">MAY</text>
                      <circle cx={0} cy={-80} r={12} fill="#c0392b" stroke={OUT} strokeWidth={4} />
                    </g>
                  </g>
                }
              />
            </g>
          ),
        },
      ]}
    />
  );
};
