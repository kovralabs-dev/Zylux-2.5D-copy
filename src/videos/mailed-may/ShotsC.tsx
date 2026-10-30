import React from 'react';
import {Expr, OUT} from '../../lib/Character';
import {FONT_HAND, FONT_PRINT} from '../../lib/fonts';
import {Glint, Glow} from '../../lib/fx';
import {camAt, clamp, mix, ramp} from '../../lib/kit';
import {HANDS_HIPS, HUG, poseAt, wobble} from '../../lib/pose';
import {BRASS, ChickCrate, Chick3, Counter3, NightKitchen, Parcel1914, PendantLamp, PlankFloor, PostOfficeRoom, Stamp1914, Table3} from '../../lib/winter1914/indoor';
import {MailSack} from '../../lib/setsIdaho1914';
import {DipPen, FORM_H, FORM_W, ParcelForm3, RED, formRowY, handW} from '../../lib/winter1914/paper';
import {Actor, Shot2D, pathAt, reach, spring} from './common';
import {C, EV, S, STAMP_T} from './cues';
import {MayCoat} from './ShotsA';

/* =====================================================================
 * "Mailed May" v3 – inquadrature 11–16 (stamps, coat, better, paperwork, form, chicks). Vedi lo storyboard in cues.ts.
 * ===================================================================== */

/* I 9 francobolli del cappotto (coordinate del busto, come in MayCoat): 1+5+2+10+5+2+1+25+2 = 53 centesimi. */
const COAT: [number, number, number, string, string][] = [
  [-74, -392, -8, '#3f7a4a', '1¢'], [74, -388, 6, '#3a5a9a', '5¢'], [-78, -312, 7, '#b8433a', '2¢'], [76, -306, -6, '#c98a2a', '10¢'],
  [-72, -232, -4, '#3a5a9a', '5¢'], [0, -236, 5, '#b8433a', '2¢'], [72, -228, -7, '#3f7a4a', '1¢'], [-30, -268, 9, '#c98a2a', '25¢'], [34, -262, -9, '#b8433a', '2¢'],
];

/* ---------------------------------------------------------------- 11 · I FRANCOBOLLI SI INCOLLANO SUL CAPPOTTO */
/* Primo piano di May (testa e cappotto sopra la riga dei sottotitoli): i francobolli arrivano a volo da sinistra e da
 * destra (lanciati dai genitori fuori campo), si schiacciano sul cappotto a tempo con le parole; a ogni schiocco May
 * strizza gli occhi e sobbalza, poi ride. */
const MS = {x: 540, y: 1700, s: 1.8};
const KS = 0.72 * MS.s;
export const StampsScene: React.FC<{t: number}> = ({t}) => {
  const placed = STAMP_T.filter((at) => t >= at).length;
  const last = placed > 0 ? STAMP_T[placed - 1] : -9;
  const pop = placed > 0 && t - last < 0.25 ? (t - last) / 0.25 : 1;
  const n = placed === 0 ? 0 : placed - 1 + pop;
  const hit = EV.slaps.some((at) => t >= at - 0.01 && t < at + 0.13);
  const jig = EV.slaps.reduce((v, at) => v + wobble(t, at, 0.5, 3, 9), 0);
  const end = t > C.stamps;
  const may = poseAt(t, [
    [S.stamps - 0.3, {armL: 16, armR: 16, elbowL: 20, elbowR: 20, tilt: 0}],
    [EV.slaps[0], {armL: 26, armR: 26, elbowL: 30, elbowR: 30, tilt: -4}, 'io'],
    [EV.slaps[3], {armL: 30, armR: 30, elbowL: 34, elbowR: 34, tilt: 4}, 'io'],
    [C.stamps + 0.1, {armL: 44, armR: 44, elbowL: 20, elbowR: 20, tilt: -3}, 'back'],
  ]);
  return (
    <Shot2D
      id="stamps"
      t={t}
      camFn={(tt) => camAt(tt, [[S.stamps - 0.3, {x: 540, y: 1356, z: 0.98}], [S.coat, {x: 540, y: 1350, z: 1.06}, 'sine.inOut']])}
      bg="#1c1930"
      hand={0.4}
      layers={[
        {depth: 0.7, node: <NightKitchen t={t} id="stK" lampX={540} lampY={1500} floor={1900} />},
        {
          depth: 1,
          node: (
            <g>
              <Glow id="stUp" x={540} y={1200} r={900} color="#ffcf8a" o={0.28} />
              <Actor who="may" kid expr={hit ? 'eek' : end ? 'excited' : 'happy'} x={MS.x} y={MS.y} s={MS.s} t={t} seed={1} pose={may} sq={jig} look={0} lookY={hit ? 0 : 0.6}
                hairSway={EV.slaps.reduce((v, at, i) => v + wobble(t, at, i % 2 ? 9 : -9, 2.5, 4), 0)} blush={0.4}
                onBody={<MayCoat n={n} tag={false} />} />
              <Table3 x={540} top={1560} w={1500} h={700} cloth="#7a3a5a" />
              <StampSheet x={250} y={1586} t={t} />
              <CoinPurse x={830} y={1590} />
              {/* francobolli in volo: arco dal bordo dell'inquadratura al punto del cappotto, ruotando */}
              {STAMP_T.map((at, j) => {
                const u = (t - (at - 0.22)) / 0.22;
                if (u <= 0 || u >= 1) return null;
                const [lx, ly, rot, col, val] = COAT[j];
                const tx = MS.x + lx * KS;
                const ty = MS.y + ly * KS;
                const from = j % 2 ? {x: 1260, y: ty - 260} : {x: -180, y: ty - 220};
                const e = ramp(u, 0, 1, 'power2.in');
                const x = mix(from.x, tx, e);
                const y = mix(from.y, ty, e) - Math.sin(u * Math.PI) * 120;
                return <Stamp1914 key={j} x={x} y={y} rot={rot + (1 - e) * (j % 2 ? 260 : -260)} color={col} value={val} w={58 * KS} h={70 * KS} s={0.95} />;
              })}
              {/* sbuffo a ogni schiocco */}
              {EV.slaps.map((at, i) => {
                const u = (t - at) / 0.25;
                if (u < 0 || u > 1) return null;
                const j = STAMP_T.findIndex((x) => x >= at - 0.001);
                const [lx, ly] = COAT[Math.max(0, j)];
                return (
                  <g key={i} transform={`translate(${MS.x + lx * KS} ${MS.y + ly * KS})`} opacity={1 - u}>
                    {Array.from({length: 6}, (_, k) => {
                      const a = (k / 6) * Math.PI * 2 + i;
                      return <line key={k} x1={Math.cos(a) * (60 + u * 60)} y1={Math.sin(a) * (60 + u * 60)} x2={Math.cos(a) * (90 + u * 70)} y2={Math.sin(a) * (90 + u * 70)} stroke="#fff6d0" strokeWidth={8} strokeLinecap="round" />;
                    })}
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

/** Foglio di francobolli sul tavolo (visto di taglio, un po' inclinato): mancano quelli già incollati. */
const StampSheet: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => {
  const gone = STAMP_T.filter((at) => t >= at - 0.22).length;
  return (
    <g transform={`translate(${x} ${y}) rotate(-6)`}>
      <rect x={-170} y={-70} width={340} height={96} fill="#f6efdc" stroke={OUT} strokeWidth={5} />
      {Array.from({length: 10}, (_, i) => {
        const col = i % 5;
        const row = Math.floor(i / 5);
        if (i < gone) return <rect key={i} x={-158 + col * 66} y={-60 + row * 44} width={56} height={38} fill="none" stroke="#b8a888" strokeWidth={2} strokeDasharray="4 3" />;
        return <rect key={i} x={-158 + col * 66} y={-60 + row * 44} width={56} height={38} fill={['#b8433a', '#3a5a9a', '#3f7a4a', '#c98a2a'][i % 4]} stroke="#fbf4e2" strokeWidth={4} />;
      })}
    </g>
  );
};
/** Borsellino aperto con le monete sul tavolo. */
const CoinPurse: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M -80 10 Q -96 -60 -40 -76 L 40 -76 Q 96 -60 80 10 Z" fill="#7a4a2a" stroke={OUT} strokeWidth={6} />
    <path d="M -46 -76 Q 0 -110 46 -76" stroke={BRASS} strokeWidth={9} fill="none" />
    {[[-120, 14], [-90, 20], [110, 16], [140, 22], [124, 6]].map(([cx, cy], i) => (
      <g key={i}>
        <ellipse cx={cx} cy={cy} rx={24} ry={9} fill={i % 2 ? '#c9c9cf' : '#c98a3a'} stroke={OUT} strokeWidth={4} />
      </g>
    ))}
  </g>
);

/* ---------------------------------------------------------------- 12 · MAY FIERA SULLA SEDIA, COPERTA DI FRANCOBOLLI */
/* Totale della cucina: May in piedi sulla sedia al centro (così la testa sta all'altezza di quelle dei genitori, senza
 * toccarle), mamma e papà ai lati che la guardano orgogliosi. Su "coat" May mette le mani sui fianchi e alza il mento. */
const KitchenChair: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {/* schienale (dietro a chi ci sta in piedi) */}
    <rect x={-120} y={-560} width={24} height={330} fill="#6a3a1e" stroke={OUT} strokeWidth={6} />
    <rect x={96} y={-560} width={24} height={330} fill="#6a3a1e" stroke={OUT} strokeWidth={6} />
    {[-520, -450, -380].map((yy) => <rect key={yy} x={-112} y={yy} width={224} height={22} rx={6} fill="#8a4e28" stroke={OUT} strokeWidth={5} />)}
    {/* seduta e gambe */}
    <rect x={-150} y={-250} width={300} height={34} rx={8} fill="#9a5a2e" stroke={OUT} strokeWidth={7} />
    <rect x={-140} y={-216} width={22} height={216} fill="#6a3a1e" stroke={OUT} strokeWidth={5} />
    <rect x={118} y={-216} width={22} height={216} fill="#6a3a1e" stroke={OUT} strokeWidth={5} />
    <rect x={-118} y={-90} width={236} height={14} fill="#6a3a1e" stroke={OUT} strokeWidth={4} />
  </g>
);
const SEAT = 250;
export const CoatScene: React.FC<{t: number}> = ({t}) => {
  const floor = 1560;
  const proud = t > EV.proud;
  const may = poseAt(t, [
    [S.coat - 0.2, {armL: 30, armR: 30, elbowL: 20, elbowR: 20, tilt: -4, squat: 0}],
    [EV.proud - 0.15, {armL: 24, armR: 24, elbowL: 10, elbowR: 10, tilt: 0, squat: 0.12}, 'io'],
    [EV.proud + 0.12, {...HANDS_HIPS, tilt: 9, squat: 0}, 'back'],
  ]);
  const twirl = ramp(t, EV.proud - 0.15, EV.proud + 0.3, 'power2.inOut');
  const mom = poseAt(t, [[S.coat - 0.2, {armL: 30, armR: 30, elbowL: -80, elbowR: -80, tilt: 4}], [EV.proud + 0.2, {...HUG, tilt: 12}, 'back']]);
  const dad = poseAt(t, [[S.coat - 0.2, {armL: 30, armR: 30, elbowL: -86, elbowR: -86, tilt: -4}], [EV.proud + 0.25, {...HANDS_HIPS, tilt: -10, lean: -2}, 'back']]);
  return (
    <Shot2D
      id="coat"
      t={t}
      camFn={(tt) => camAt(tt, [[S.coat - 0.2, {x: 540, y: 1180, z: 0.99}], [EV.proud, {x: 540, y: 1165, z: 1.02}, 'sine.inOut'], [S.better, {x: 540, y: 1140, z: 1.06}, 'power2.inOut']])}
      bg="#1c1930"
      hand={0.4}
      layers={[
        {depth: 0.7, node: <NightKitchen t={t} id="ctK" lampX={540} lampY={1150} floor={floor} />},
        {
          depth: 1,
          node: (
            <g>
              <PlankFloor x={-700} y={floor - 40} w={2600} h={900} tone={['#3a2a3a', '#33243a']} />
              <KitchenChair x={540} y={floor} />
              <Actor who="mom1914" expr={proud ? 'dreamy' : 'happy'} x={185} y={floor + 30} s={0.97} t={t} seed={2} pose={mom} look={0.8} lookY={-0.4} blush={0.4} />
              <Actor who="dad1914" expr={proud ? 'smug' : 'happy'} x={895} y={floor + 30} s={0.99} t={t} seed={5} pose={dad} look={-0.8} lookY={-0.4} />
              <Actor who="may" kid expr={proud ? 'smug' : 'excited'} x={540} y={floor - SEAT} s={1.0} t={t} seed={1} pose={may} look={proud ? 0 : -0.3} lookY={proud ? -0.25 : 0}
                hairSway={wobble(t, EV.proud, 12, 2, 3)} rot={Math.sin(twirl * Math.PI) * 4} blush={0.4} onBody={<MayCoat swing={Math.sin(t * 2.3) * 3} ink={1} />} />
              <Glint x={540 - 50} y={floor - SEAT - 280} t={t} at={EV.proud + 0.15} d={0.45} s={1.1} />
              <Glint x={540 + 60} y={floor - SEAT - 200} t={t} at={EV.proud + 0.3} d={0.45} s={0.8} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 13 · "AND IT GETS BETTER": IL SOPRACCIGLIO */
/* Primo piano dell'impiegato dietro la grata d'ottone dello sportello: guarda il modulo, poi alza un sopracciglio verso di
 * noi con un mezzo sorriso, gli occhiali luccicano. */
const Grille: React.FC = () => (
  <g>
    {/* cornice dello sportello con l'arco: le sbarre stanno ai lati, il viso resta libero */}
    <path d="M -400 2600 L -400 -700 L 1480 -700 L 1480 2600 L 900 2600 L 900 560 Q 900 300 540 300 Q 180 300 180 560 L 180 2600 Z" fill="#3a2010" stroke={OUT} strokeWidth={12} />
    {[200, 240, 840, 880].map((bx) => <rect key={bx} x={bx - 7} y={420} width={14} height={1500} fill={BRASS} stroke={OUT} strokeWidth={4} />)}
    <path d="M 180 560 Q 180 300 540 300 Q 900 300 900 560" stroke={BRASS} strokeWidth={16} fill="none" />
    <path d="M 214 560 Q 214 336 540 336 Q 866 336 866 560" stroke="#8a6a2a" strokeWidth={6} fill="none" />
    <g transform="translate(540 210)">
      <rect x={-210} y={-50} width={420} height={92} rx={10} fill="#141414" stroke={BRASS} strokeWidth={8} />
      <text x={0} y={18} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={50} fill="#e9c768" letterSpacing={6}>PARCELS</text>
    </g>
  </g>
);
export const BetterScene: React.FC<{t: number}> = ({t}) => {
  const up = t > EV.brow;
  const nod = ramp(t, EV.brow - 0.05, EV.brow + 0.25, 'back.out(2)');
  return (
    <Shot2D
      id="better"
      t={t}
      camFn={(tt) => camAt(tt, [[S.better - 0.2, {x: 540, y: 980, z: 1.0}], [EV.brow, {x: 540, y: 960, z: 1.06}, 'sine.inOut'], [S.paperwork + 0.2, {x: 545, y: 950, z: 1.12}, 'power2.out']])}
      bg="#20140c"
      hand={0.35}
      layers={[
        {depth: 0.62, node: <PostOfficeRoom t={t} id="btRoom" />},
        {
          depth: 1,
          node: (
            <g>
              <Actor who="clerk1914" expr={up ? 'sly' : 'neutral'} x={540} y={1880} s={1.7} t={t} seed={4} tilt={mix(-3, 7, nod)} look={up ? 0.1 : -0.3} lookY={up ? 0 : 0.6}
                pose={{armL: 20, armR: 20, elbowL: -40, elbowR: -40}} shadow={false} />
              <Counter3 x0={-200} w={1500} top={1440} h={700} />
              <Glint x={540 + 120} y={1880 - 1.7 * 610} t={t} at={EV.brow + 0.12} d={0.45} s={1.2} />
            </g>
          ),
        },
        {depth: 1.05, node: <Grille />},
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 14 · L'IMPIEGATO SCRIVE IL MODULO, MAY CURIOSA */
/* Stesso ufficio dell'apertura, più vicino: il modulo è appoggiato sul piano del bancone, l'impiegato intinge il pennino
 * nel calamaio e scrive (la mano segue davvero la penna); May, sulla bilancia, si allunga per sbirciare. Strati: busto
 * dell'impiegato → bancone (con modulo e calamaio) → May → braccia dell'impiegato → testa. */
const PW = {may: {x: 340, y: 1480 - 104 * 0.9, s: 1.15}, clerk: {x: 860, y: 1440, s: 1.15}, top: 1030};
const INKWELL = {x: 1000, y: PW.top - 4};
const FORM_ON = {x0: 600, x1: 900, y: PW.top - 2};
export const PaperworkScene: React.FC<{t: number}> = ({t}) => {
  // pennino: intinge nel calamaio → scrive a piccoli tratti da sinistra a destra sul modulo
  const dip = pathAt(t, [
    [S.paperwork - 0.3, {x: INKWELL.x, y: INKWELL.y - 60}],
    [EV.penStart - 0.15, {x: INKWELL.x, y: INKWELL.y - 8}, 'io'],
    [EV.penStart + 0.05, {x: INKWELL.x - 20, y: INKWELL.y - 70}, 'out'],
    [EV.penStart + 0.3, {x: FORM_ON.x0 + 20, y: FORM_ON.y - 6}, 'io'],
  ]);
  const writing = t > EV.penStart + 0.3;
  const wu = clamp((t - EV.penStart - 0.3) / 1.2);
  const tip = writing ? {x: FORM_ON.x0 + 20 + wu * 240 + Math.sin(t * 38) * 6, y: FORM_ON.y - 6 - Math.abs(Math.sin(t * 19)) * 8} : dip;
  const body = poseAt(t, [[S.paperwork - 0.3, {lean: -3, tilt: 6}], [EV.penStart + 0.3, {lean: -5, tilt: 9}, 'io']]);
  const ck = {...PW.clerk, lean: body.lean};
  // la penna è inclinata: la mano sta sull'asta, sopra la punta
  const handPt = {x: tip.x + 90, y: tip.y - 150};
  const armL = reach(ck, -1, handPt.x, handPt.y, 1);
  const armR = reach(ck, 1, 1090, PW.top - 4, -1);
  const clerk = {who: 'clerk1914' as const, expr: 'sly' as Expr, ...PW.clerk, t, seed: 4, pose: body, armL: armL.arm, elbowL: armL.elbow, armR: armR.arm, elbowR: armR.elbow, look: -0.5, lookY: 0.75, shadow: false,
    handL: <g transform={`rotate(${-(body.lean ?? 0)}) translate(${(tip.x - handPt.x) / PW.clerk.s} ${(tip.y - handPt.y) / PW.clerk.s})`}><DipPen rot={31} s={0.42} /></g>};
  const crane = ramp(t, S.paperwork + 0.2, S.paperwork + 0.7, 'power2.inOut');
  return (
    <Shot2D
      id="paperwork"
      t={t}
      camFn={(tt) => camAt(tt, [[S.paperwork - 0.2, {x: 660, y: 1080, z: 1.12}], [S.form, {x: 690, y: 1060, z: 1.22}, 'sine.inOut']])}
      bg="#20140c"
      hand={0.4}
      layers={[
        {depth: 0.62, node: <PostOfficeRoom t={t} id="pwRoom" />},
        {
          depth: 1,
          node: (
            <g>
              <PlankFloor x={-700} y={1420} w={2600} h={1100} tone={['#4e3220', '#43291a']} />
              <Actor {...clerk} part="torso" />
              <Counter3 x0={560} w={980} top={PW.top} h={PW.clerk.y - PW.top - 40} />
              {/* modulo appoggiato sul piano (visto di taglio) e calamaio */}
              <path d={`M ${FORM_ON.x0} ${FORM_ON.y} L ${FORM_ON.x1} ${FORM_ON.y} L ${FORM_ON.x1 - 16} ${FORM_ON.y - 14} L ${FORM_ON.x0 + 16} ${FORM_ON.y - 14} Z`} fill="#f4ead2" stroke={OUT} strokeWidth={4} />
              {writing && <path d={`M ${FORM_ON.x0 + 24} ${FORM_ON.y - 7} L ${FORM_ON.x0 + 24 + wu * 236} ${FORM_ON.y - 7}`} stroke="#1f3a8a" strokeWidth={3} strokeDasharray="10 5" />}
              <g transform={`translate(${INKWELL.x} ${INKWELL.y})`}>
                <path d="M -34 0 L -28 -46 L 28 -46 L 34 0 Z" fill="#1d2a5a" stroke={OUT} strokeWidth={5} />
                <rect x={-16} y={-62} width={32} height={18} rx={4} fill="#2a2a30" stroke={OUT} strokeWidth={4} />
              </g>
              <Actor who="may" kid expr={t > EV.penStart + 0.4 ? 'surprised' : 'happy'} x={PW.may.x} y={PW.may.y} s={PW.may.s} t={t} seed={1}
                pose={{lean: mix(0, 4, crane), tilt: mix(0, 8, crane), armL: 20, armR: 26, elbowL: 24, elbowR: 30}} look={mix(0.3, 1, crane)} lookY={mix(0, 0.55, crane)}
                hairSway={mix(0, -8, crane)} blush={0.35} onBody={<MayCoat ink={1} />} />
              <Actor {...clerk} part="arms" />
              <Actor {...clerk} part="head" />
            </g>
          ),
        },
        {depth: 1, node: <PendantLamp id="pwLamp" x={760} y={230} cord={600} t={t} floorY={1480} spread={760} />},
        {
          depth: 1.15,
          node: (
            <g filter="url(#pwFg)">
              <defs>
                <filter id="pwFg" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation={3.5} />
                </filter>
              </defs>
              <Parcel1914 x={300} y={2010} w={420} h={250} seed={4} rot={2} />
              <Parcel1914 x={260} y={1770} w={320} h={200} seed={5} rot={-4} tone="#b98f5c" />
              <MailSack x={1120} y={2060} s={0.8} rot={-8} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 15 · IL MODULO: "…AS A BABY CHICK" */
/* Il modulo da vicino: i campi si riempiono a pennino (la punta segue la scrittura); su CONTENTS il pennino si ferma e
 * aspetta ("reportedly listed…"), poi scrive "baby chick" e disegna un pulcino. */
const FO = {x: 110, y: 380};
const ROWS: {label: string; value: string; a: number; b: number}[] = [
  {label: 'FROM:', value: 'Grangeville, Ida.', a: 0, b: 0.32},
  {label: 'TO:', value: 'Grandma, Lewiston', a: 0.32, b: 0.62},
  {label: 'WEIGHT:', value: '48½ lbs.', a: 0.62, b: 0.8},
  {label: 'POSTAGE:', value: '53 cents', a: 0.8, b: 1},
  {label: 'CONTENTS:', value: 'baby chick', a: 1, b: 1},
];
export const FormScene: React.FC<{t: number}> = ({t}) => {
  const fill = clamp((t - EV.formFill) / (EV.penStop - 0.25 - EV.formFill));
  const chick = clamp((t - EV.writeChick) / 0.42);
  const rows = ROWS.map((r, i) => ({label: r.label, value: r.value, p: i < 4 ? clamp((fill - r.a) / (r.b - r.a)) : chick}));
  // dove sta scrivendo il pennino
  const active = rows.findIndex((r) => r.p > 0 && r.p < 1);
  const rowI = active >= 0 ? active : fill < 1 ? 0 : 4;
  const r = rows[rowI];
  const nn = Math.round(r.value.length * r.p);
  const wiggle = active >= 0 ? Math.sin(t * 40) * 6 : 0;
  const tipX = FO.x + 314 + handW(nn) + wiggle;
  const tipY = FO.y + formRowY(rowI, 5) - 14 - (active >= 0 ? Math.abs(Math.sin(t * 20)) * 14 : 0);
  // pausa su CONTENTS: il pennino si alza un poco e aspetta, con un piccolo tremolio
  const waiting = fill >= 1 && t < EV.writeChick;
  const hover = waiting ? 40 + Math.sin(t * 6) * 6 : 0;
  const doodle = clamp((t - EV.writeChick - 0.35) / 0.3);
  return (
    <Shot2D
      id="form"
      t={t}
      camFn={(tt) => {
        const fl = clamp((tt - EV.formFill) / (EV.penStop - 0.25 - EV.formFill));
        const yy = FO.y + formRowY(Math.min(4, Math.floor(fl * 4 + (tt > EV.penStop - 0.3 ? 1 : 0))), 5);
        return {x: 560, y: mix(FO.y + FORM_H / 2, yy + 150, ramp(tt, S.form, EV.formFill + 0.3, 'power2.out')), z: mix(0.98, 1.16, ramp(tt, S.form, EV.formFill + 0.3, 'power2.out')) + ramp(tt, EV.penStop, EV.writeChick, 'sine.inOut') * 0.12};
      }}
      bg="#2a1a10"
      hand={0.3}
      layers={[
        {
          depth: 0.9,
          node: (
            <g>
              <rect x={-600} y={-700} width={2400} height={3200} fill="#5a3418" />
              {Array.from({length: 22}, (_, i) => <rect key={i} x={-600} y={-700 + i * 150} width={2400} height={150} fill={i % 2 ? '#5e381c' : '#55321a'} />)}
              <Glow id="foG" x={540} y={900} r={1300} color="#ffcf7a" o={0.32} />
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <g transform={`translate(${FO.x} ${FO.y})`}>
                <ParcelForm3 rows={rows} id="foPg" />
                {/* pulcino disegnato a penna accanto a "baby chick" */}
                {doodle > 0 && (
                  <g transform={`translate(${314 + handW(10) + 70} ${formRowY(4, 5) - 30})`} opacity={doodle}>
                    <circle cx={0} cy={0} r={28 * doodle} fill="none" stroke="#1f3a8a" strokeWidth={5} />
                    <circle cx={22} cy={-30} r={18 * doodle} fill="none" stroke="#1f3a8a" strokeWidth={5} />
                    <path d="M 38 -32 l 14 4 l -14 4" stroke="#1f3a8a" strokeWidth={4} fill="none" />
                    <circle cx={26} cy={-34} r={3} fill="#1f3a8a" />
                  </g>
                )}
                {/* il "?" di chi esita, a matita, sopra CONTENTS */}
                {waiting && (
                  <text x={314 + 230} y={formRowY(4, 5) - 6} fontFamily={FONT_HAND} fontSize={76} fill={RED} opacity={clamp((t - EV.penStop) / 0.2)}>?</text>
                )}
              </g>
              <g transform={`translate(${tipX} ${tipY - hover})`}>
                <DipPen rot={28} s={0.9} />
              </g>
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 16 · MAY TRA I PULCINI: "PIO!" */
/* May seduta dentro la cassa dei pulcini (la cassa davanti copre il corpo: niente gambe che la attraversano), i pulcini
 * saltellano sul bordo; uno le salta in testa e fa "pio", lei ride. */
export const ChicksScene: React.FC<{t: number}> = ({t}) => {
  const top = 1100;
  const onHead = t > EV.peep - 0.25;
  const hp = ramp(t, EV.peep - 0.25, EV.peep, 'power1.out');
  const hx = mix(760, 548, hp);
  const headTop = top + 480 - 464 * 1.5 - 152 * 1.5 * 0.96;
  const hy = mix(top, headTop, hp) - Math.sin(hp * Math.PI) * 120;
  const giggle = t > EV.peep + 0.1;
  return (
    <Shot2D
      id="chicks"
      t={t}
      camFn={(tt) => camAt(tt, [[S.chicks - 0.2, {x: 540, y: 960, z: 1.0}], [S.train, {x: 540, y: 930, z: 1.08}, 'sine.inOut']])}
      bg="#20140c"
      hand={0.4}
      layers={[
        {depth: 0.62, node: <PostOfficeRoom t={t} id="chRoom" />},
        {
          depth: 1,
          node: (
            <g>
              <PlankFloor x={-700} y={1580} w={2600} h={1000} tone={['#4e3220', '#43291a']} />
              {/* May seduta nella cassa: si vede da metà busto in su */}
              <Actor who="may" kid expr={giggle ? 'excited' : onHead ? 'surprised' : 'happy'} x={540} y={top + 480} s={1.5} t={t} seed={1}
                pose={{armL: 30, armR: 30, elbowL: -60, elbowR: -60, tilt: giggle ? Math.sin(t * 18) * 4 : 0}} look={onHead ? 0 : 0.6} lookY={onHead ? -0.9 : 0.2}
                hairSway={wobble(t, EV.peep, 10, 2, 3)} blush={0.5} onBody={<MayCoat ink={1} />} shadow={false} />
              <ChickCrate x={540} y={top + 500} w={900} h={500} />
              {/* pulcini sul bordo della cassa */}
              {[[200, -1, 1], [330, 1, 2], [780, -1, 3], [890, -1, 4]].map(([cx, dir, sd]) => (
                <Chick3 key={sd} x={cx} y={top + 4} s={0.85} t={t} seed={sd} dir={dir as 1 | -1} />
              ))}
              {/* il pulcino che salta in testa a May e fa "pio" */}
              <Chick3 x={hx} y={onHead ? hy : top + 4} s={0.85} t={t} seed={7} dir={-1} hop={0} peep={t > EV.peep && t < EV.peep + 0.3 ? 1 : 0} look={-0.5} />
              {t > EV.peep && t < EV.peep + 0.7 && (
                <g transform={`translate(${hx + 70} ${hy - 170}) scale(${spring(t, EV.peep, 0.3, 2.4)})`}>
                  <path d="M -96 -46 Q 0 -80 96 -46 Q 120 0 96 40 Q 40 52 10 46 L -16 76 L -14 44 Q -80 40 -96 30 Q -120 0 -96 -46 Z" fill="#fffaf0" stroke={OUT} strokeWidth={6} />
                  <text x={0} y={18} textAnchor="middle" fontFamily={FONT_HAND} fontSize={58} fill="#2a1d16">peep!</text>
                </g>
              )}
            </g>
          ),
        },
      ]}
    />
  );
};
