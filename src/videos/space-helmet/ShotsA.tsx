import React from 'react';
import {Character} from '../../lib/Character';
import {camAt, clamp, mix, ramp} from '../../lib/kit';
import {Astronaut, astroReach, toLocal} from '../../lib/space/Astronaut';
import {Headset, MissionControl} from '../../lib/space/rooms';
import {Antenna, Handrail, ModuleWall, Station} from '../../lib/space/station';
import {C, EV, S} from './cues';
import {Shot2D, SpaceBack, chatter, railHand, spring, wob} from './common';

/* Inquadrature 1–6: casco che si riempie, i guanti che non riescono a toglierlo, gru all'indietro sulla stazione,
 * il controllo missione, il corrimano, l'antenna. */

const BG = '#03050b';

/* 1. OPEN – primissimo piano del casco: l'acqua si arrampica attorno alla testa. Primo fotogramma già in movimento. */
export const OpenScene: React.FC<{t: number}> = ({t}) => {
  const tt = t - S.open;
  const a = mix(0.3, 0.85, ramp(tt, -0.6, 2.2, 'power1.inOut'));
  const over = mix(0.14, 0.34, ramp(tt, 0.4, 2.2));
  const up = ramp(tt, EV.grow[1] - 0.2, EV.grow[1] + 0.2);
  const cam = (u: number) => camAt(u, [
    [-0.6, {x: 540, y: 760, z: 1.18}],
    [2.3, {x: 540, y: 790, z: 1.3}, 'none'],
  ]);
  return (
    <Shot2D
      id="open"
      t={tt}
      camFn={cam}
      bg={BG}
      hand={0.8}
      layers={[
        {depth: 0.25, node: <SpaceBack id="op" t={tt} cy={3300} r={2400} />},
        {
          depth: 1,
          node: (
            <Astronaut
              x={540}
              y={730}
              s={1.5}
              t={tt}
              expr={tt < C.water1 - 0.1 ? 'worried' : 'surprised'}
              lookY={-0.5 * up}
              look={0.25 * Math.sin(tt * 1.6)}
              water={{a, over, t: tt, drops: 4}}
              lights={1}
              armL={4 + wob(tt, 0.2, 3, 1.2, 0.5)}
              armR={4}
            />
          ),
        },
      ]}
    />
  );
};

/* 2. CANT – i guanti tirano l'anello del collo: due strattoni, il casco non si muove; colpo sulla visiera. */
export const CantScene: React.FC<{t: number}> = ({t}) => {
  const tt = t;
  const A = {x: 540, y: 560, s: 1.1};
  const lift = ramp(tt, S.cant, S.cant + 0.35, 'power2.out');
  const yank = Math.max(0, 1 - Math.abs(tt - EV.tug1) / 0.12) + Math.max(0, 1 - Math.abs(tt - EV.tug2) / 0.12);
  const ringY = 190 - yank * 26;
  const tap = tt > EV.tap - 0.25;
  const tapK = tap ? Math.max(0, Math.sin(clamp((tt - (EV.tap - 0.25)) / 0.5) * Math.PI * 2)) : 0;
  const L = astroReach(-1, mix(-250, -150, lift), mix(560, ringY, lift));
  const R = tap ? astroReach(1, mix(170, 196 - tapK * 22, ramp(tt, EV.tap - 0.25, EV.tap - 0.05)), mix(ringY, 10, ramp(tt, EV.tap - 0.25, EV.tap - 0.05))) : astroReach(1, mix(250, 150, lift), mix(560, ringY, lift));
  return (
    <Shot2D
      id="cant"
      t={tt}
      camFn={(u) => camAt(u, [[S.cant, {x: 540, y: 760, z: 1.04}], [S.outside, {x: 540, y: 740, z: 1.1}]])}
      bg={BG}
      hand={1}
      layers={[
        {depth: 0.25, node: <SpaceBack id="ct" t={tt} cy={3200} r={2300} />},
        {
          depth: 1,
          node: (
            <Astronaut
              {...A}
              t={tt}
              expr={yank > 0.3 ? 'annoyed' : 'worried'}
              shake={yank * 4}
              water={{a: 0.88, over: 0.34, t: tt, drops: 4}}
              lights={1}
              armL={L.arm}
              elbowL={L.elbow}
              armR={R.arm}
              elbowR={R.elbow}
              gloveL="grip"
              gloveR={tap ? 'fist' : 'grip'}
              headDy={yank * -4}
            />
          ),
        },
      ]}
    />
  );
};

/* 3. OUTSIDE – gru all'indietro: dall'astronauta accanto al modulo alla stazione intera sopra la Terra.
 * Due scale dello stesso mondo: il modulo dettagliato (vicino) sfuma nella stazione intera (lontano). */
const SB = 11; // scala della stazione rispetto al modulo vicino
const SX = 540 - 100 * SB;
const SY = 1150 + 120 * SB;
export const OutsideScene: React.FC<{t: number}> = ({t}) => {
  const tt = t;
  const cam = (u: number) =>
    camAt(u, [
      [S.outside, {x: 540, y: 760, z: 1.05}],
      [EV.craneA + 0.3, {x: 540, y: 780, z: 0.92}, 'power1.in'],
      [EV.craneB, {x: SX + 60, y: SY - 260, z: 0.052}, 'power3.inOut'],
      [S.houston + 0.4, {x: SX + 40, y: SY - 240, z: 0.048}],
    ]);
  const z = cam(tt).z;
  const near = clamp((z - 0.12) / 0.2);
  const earthZ = mix(1, 0.62, ramp(tt, EV.craneA, EV.craneB, 'power2.inOut'));
  return (
    <Shot2D
      id="outside"
      t={tt}
      camFn={cam}
      bg={BG}
      hand={0.5}
      layers={[
        {
          depth: 0,
          node: (
            <g transform={`translate(540 1100) scale(${earthZ}) translate(-540 -1100)`}>
              <SpaceBack id="os" t={tt} cy={3400} r={2600} />
            </g>
          ),
        },
        {depth: 1, node: <g opacity={1 - near}><Station x={SX} y={SY} s={SB} rot={0} /></g>},
        {
          depth: 1,
          node: (
            <g opacity={near}>
              <ModuleWall id="osw" x={-2600} y={1150} w={6000} h={2400} />
              <Handrail x={540} y={1240} len={500} />
              <Handrail x={1500} y={1240} len={500} />
              <Handrail x={-420} y={1240} len={500} />
            </g>
          ),
        },
        {
          depth: 1,
          node: <Astronaut x={540} y={640} s={0.92} t={tt} expr="worried" water={{a: 0.9, over: 0.36, t: tt}} lights={1} armL={20} elbowL={-30} armR={30} elbowR={-50} gloveR="grip" tether legL={10} kneeL={-25} legR={4} kneeR={-10} />,
        },
      ]}
    />
  );
};

/* 4. HOUSTON – controllo missione: il cartello rosso lampeggia, il controllore con la cuffia richiama l'astronauta. */
export const HoustonScene: React.FC<{t: number}> = ({t}) => {
  const tt = t;
  const sign = ramp(tt, EV.sign - 0.1, EV.sign + 0.05);
  const lean = spring(tt, C.calls - 0.15, 0.4) * 8;
  const talk = chatter(tt, C.calls - 0.05, C.back + 0.35);
  return (
    <Shot2D
      id="houston"
      t={tt}
      camFn={(u) => camAt(u, [[S.houston, {x: 540, y: 700, z: 1.12}], [C.calls, {x: 540, y: 820, z: 1.02}, 'power2.inOut'], [S.handrail, {x: 540, y: 830, z: 1.06}]])}
      bg="#0c1424"
      hand={0.6}
      layers={[
        {depth: 0.95, node: <MissionControl id="mc" t={tt} sign={sign} part="back" frontY={1060} />},
        {
          depth: 1,
          node: (
            <g transform="translate(540 1400)">
              <Character who="capcom" expr={tt > C.calls - 0.2 ? 'worried' : 'surprised'} lean={lean} mouthOpen={talk} armR={50} elbowR={-95} armL={20} elbowL={-30} onHead={<Headset talk={talk} />} blink={Math.abs(tt - 6.5) < 0.06} look={tt < C.calls ? -0.4 : 0} lookY={tt < C.calls ? -0.7 : 0} />
            </g>
          ),
        },
        {depth: 1, node: <MissionControl id="mcf" t={tt} part="front" frontY={1060} />},
        {depth: 1.2, node: <DeskStuff t={tt} />},
      ]}
    />
  );
};

/** Primo piano della scrivania del controllore (sfocato): tastiera, tazza col vapore, blocco appunti. */
const DeskStuff: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={-200} y={1500} width={1500} height={600} fill="#232a38" />
    <g transform="translate(250 1560) rotate(-4)">
      <rect x={-260} y={-40} width={520} height={110} rx={14} fill="#3a4250" stroke="#3a2216" strokeWidth={10} />
      {Array.from({length: 24}, (_, i) => (
        <rect key={i} x={-240 + (i % 12) * 40} y={-26 + Math.floor(i / 12) * 44} width={32} height={34} rx={5} fill="#5a6474" />
      ))}
    </g>
    <g transform="translate(860 1520)">
      <rect x={-80} y={-150} width={160} height={190} rx={22} fill="#e8e2d2" stroke="#3a2216" strokeWidth={10} />
      <path d="M 80 -110 q 70 10 60 60 q -10 40 -60 40" stroke="#3a2216" strokeWidth={14} fill="none" />
      <text x={0} y={-50} textAnchor="middle" fontFamily="Oswald, sans-serif" fontWeight={700} fontSize={40} fill="#2f5aa8">EVA</text>
      {[0, 1].map((i) => (
        <path key={i} d={`M ${-30 + i * 40} -170 q ${-20 + Math.sin(t * 2 + i) * 14} -50 0 -100 q 20 -40 0 -80`} stroke="#ffffff" strokeWidth={8} fill="none" opacity={0.35} strokeLinecap="round" />
      ))}
    </g>
  </g>
);

/* 5. HANDRAIL – il guanto si chiude sul corrimano giallo e tira. */
export const HandrailScene: React.FC<{t: number}> = ({t}) => {
  const tt = t;
  const pull = ramp(tt, EV.pullRail, EV.pullRail + 0.5, 'power2.inOut');
  const A = {x: 300 + pull * 120, y: 260 + pull * 30, s: 1.25};
  const rail = {x: 700, y: 1010};
  const grab = ramp(tt, S.handrail, EV.grip, 'power2.out');
  const loc = toLocal(A, rail.x, rail.y - 28);
  const startLoc = {x: 330, y: 640};
  const R = astroReach(1, mix(startLoc.x, loc.x, grab), mix(startLoc.y, loc.y, grab), 1);
  return (
    <Shot2D
      id="handrail"
      t={tt}
      camFn={(u) => camAt(u, [[S.handrail, {x: 600, y: 780, z: 1.0}], [S.antenna, {x: 640, y: 820, z: 1.08}]])}
      bg={BG}
      hand={0.9}
      layers={[
        {depth: 0.3, node: <SpaceBack id="hr" t={tt} cx={-400} cy={2500} r={2300} />},
        {depth: 0.9, node: <ModuleWall id="hrw" x={-600} y={900} w={2400} h={1400} />},
        {depth: 1, node: <Astronaut {...A} t={tt} part="body" expr="worried" water={{a: 0.9, over: 0.36, t: tt}} lights={1} armR={R.arm} elbowR={R.elbow} />},
        {depth: 1, node: <Handrail x={rail.x} y={rail.y} len={560} glow={ramp(tt, EV.grip - 0.05, EV.grip + 0.05) * (1 - ramp(tt, EV.grip + 0.2, EV.grip + 0.6))} />},
        {depth: 1, node: <Astronaut {...A} t={tt} part="arms" armR={R.arm} elbowR={R.elbow} gloveR={tt > EV.grip ? 'grip' : 'open'} armL={10} elbowL={-20} />},
      ]}
    />
  );
};

/* 6. ANTENNA – lungo il modulo verso destra, un'antenna gli sbarra la strada: si ferma. */
export const ANT = {x: 1320, y: 1250};
export const RAIL_Y = 1160;
export const AntennaScene: React.FC<{t: number}> = ({t}) => {
  const tt = t;
  const move = ramp(tt, S.antenna - 0.3, EV.halt, 'power1.out');
  const x = mix(560, 860, move) + spring(tt, EV.halt, 0.4) * 0 - wob(tt, EV.halt, 14, 2, 4);
  const A = {x, y: 880, s: 0.6};
  // mano sinistra e destra sul corrimano, alternate
  const gl = railHand(x, 170, 0, 10);
  const gr = railHand(x, 170, 85, 160);
  const hL = toLocal(A, gl.x, RAIL_Y - 12 - gl.lift * 40);
  const hR = toLocal(A, gr.x, RAIL_Y - 12 - gr.lift * 40);
  const L = astroReach(-1, hL.x, hL.y);
  const R = astroReach(1, hR.x, hR.y);
  return (
    <Shot2D
      id="antenna"
      t={tt}
      camFn={(u) => camAt(u, [[S.antenna, {x: 700, y: 820, z: 0.9}], [EV.reveal + 0.5, {x: 1000, y: 780, z: 0.82}, 'power2.inOut'], [S.flip, {x: 1010, y: 780, z: 0.84}]])}
      bg={BG}
      hand={0.7}
      layers={[
        {depth: 0.25, node: <SpaceBack id="an" t={tt} cy={3000} r={2400} />},
        {depth: 1, node: <ModuleWall id="anw" x={-800} y={1100} w={3400} h={1200} />},
        {depth: 1, node: <Antenna x={ANT.x} y={ANT.y} s={1.05} />},
        {depth: 1, node: <Astronaut {...A} t={tt} part="body" expr={tt > EV.halt - 0.1 ? 'surprised' : 'worried'} look={0.8} water={{a: 0.9, over: 0.38, t: tt}} lights={1} legL={14} kneeL={-30} legR={-4} kneeR={-20} tether />},
        {depth: 1, node: <g>{[200, 620, 1040].map((rx) => <Handrail key={rx} x={rx} y={RAIL_Y} len={380} />)}</g>},
        {depth: 1, node: <Astronaut {...A} t={tt} part="arms" armL={L.arm} elbowL={L.elbow} armR={R.arm} elbowR={R.elbow} gloveL={gl.lift > 0.2 ? 'open' : 'grip'} gloveR={gr.lift > 0.2 ? 'open' : 'grip'} />},
      ]}
    />
  );
};
