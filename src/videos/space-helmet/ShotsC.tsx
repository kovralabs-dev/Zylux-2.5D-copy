import React from 'react';
import {camAt, mix, ramp} from '../../lib/kit';
import {Astronaut, astroReach, toLocal, toWorld} from '../../lib/space/Astronaut';
import {Headset, Laptop, ModuleInterior} from '../../lib/space/rooms';
import {HelmetBeam} from '../../lib/space/sky';
import {Handrail, Hatch, ModuleWall, Tether} from '../../lib/space/station';
import {C, EV, S} from './cues';
import {Actor, RadioRings, Shot2D, SpaceBack, chatter, railHand, spring, wob} from './common';

/* Inquadrature 13–18: l'equipaggio che chiama, la risposta che non arriva, lo strattone del cavo, il cavo fino alla luce,
 * la risalita nel buio, i corrimano uno alla volta. */

const BG = '#03050b';
const FLOAT = {kneeL: 28, kneeR: 16, footL: 46, footR: 24};

/* 13. CREW – dentro la stazione: l'astronauta alla radio lo chiama, il collega al laptop. */
export const CrewScene: React.FC<{t: number}> = ({t}) => {
  const talk = chatter(t, S.crew + 0.1, C.they - 0.1, 10);
  const bob = Math.sin(t * 1.4) * 10;
  return (
    <Shot2D
      id="crew"
      t={t}
      camFn={(u) => camAt(u, [[S.crew, {x: 540, y: 980, z: 1.06}], [S.reply, {x: 520, y: 1000, z: 1.12}]])}
      bg="#cfc9ba"
      hand={0.6}
      layers={[
        {depth: 0.9, node: <ModuleInterior id="cr" t={t} vy={700} warm={0.6} />},
        {depth: 1, node: <Actor who="crewB" expr="worried" x={790} y={1520 - bob * 0.6} s={0.88} t={t} seed={5} shadow={false} pose={{...FLOAT, lean: -8, armL: 40, elbowL: -60}} look={-0.6} />},
        {depth: 1, node: <Laptop x={600} y={1420} s={1.1} t={t} text="EV2 COMM" />},
        {
          depth: 1,
          node: (
            <Actor who="crewA" expr={t > C.calling ? 'worried' : 'surprised'} x={320} y={1450 + bob} s={0.95} t={t} seed={2} shadow={false} mouthOpen={talk} onHead={<Headset talk={talk} />} pose={{...FLOAT, lean: 6, armR: 60, elbowR: -100, armL: 18}} look={0.4} rot={4} />
          ),
        },
        {depth: 1, node: <RadioRings x={300} y={980 + bob} t={t} a={EV.radio1} b={C.they - 0.1} s={0.8} />},
      ]}
    />
  );
};

/* 14. REPLY – il casco al buio: lui risponde, ma le onde radio si spezzano in fruscio. */
export const ReplyScene: React.FC<{t: number}> = ({t}) => {
  const talk = chatter(t, EV.speak, C.reply + 0.45, 11);
  const broken = ramp(t, EV.breakup - 0.1, EV.breakup + 0.4);
  const flash = Math.sin(t * 14) > 0;
  return (
    <Shot2D
      id="reply"
      t={t}
      camFn={(u) => camAt(u, [[S.reply, {x: 540, y: 820, z: 1.12}], [S.tug, {x: 540, y: 800, z: 1.22}]])}
      bg={BG}
      hand={0.9}
      layers={[
        {depth: 0.25, node: <SpaceBack id="rp" t={t} cy={3300} r={2400} night={1} />},
        {depth: 1, node: <RadioRings x={540} y={740} t={t} a={EV.speak} b={C.reply + 0.5} broken={broken} color="#ffd34a" s={1.4} n={4} />},
        {
          depth: 1,
          node: <Astronaut x={540} y={720} s={1.3} t={t} expr="worried" mouthOpen={talk} water={{a: 0.95, over: 0.62, t}} lights={1} dim={0.5} reflect={false} dcm={flash ? 'NO COMM' : ''} dcmColor="#ff5a4a" armL={6} armR={6} />,
        },
      ]}
    />
  );
};

/* 15. TUG – qualcosa tira il fianco sinistro: il cavo di sicurezza si tende, il corpo sobbalza. */
export const TugScene: React.FC<{t: number}> = ({t}) => {
  const jerk = spring(t, EV.tugT, 0.45, 2.6);
  const A = {x: 470 + jerk * 70, y: 760, s: 0.74, rot: jerk * 7 - wob(t, EV.tugT + 0.2, 3, 1.5, 3), pivot: [0, 450] as [number, number]};
  const hip = toWorld(A, 232, 562);
  return (
    <Shot2D
      id="tug"
      t={t}
      camFn={(u) => camAt(u, [[S.tug, {x: 600, y: 860, z: 1.0}], [S.tether, {x: 640, y: 860, z: 1.05}]])}
      bg={BG}
      hand={0.8}
      layers={[
        {depth: 0.3, node: <SpaceBack id="tg" t={t} cy={3300} r={2400} night={1} stars={0.9} />},
        {depth: 0.95, node: <ModuleWall id="tgw" x={-800} y={1260} w={3200} h={1200} dark={0.86} />},
        {depth: 1, node: <HelmetBeam id="tb" x={A.x + 150} y={A.y - 80} tx={1300} ty={1200} w={420} o={0.65} />},
        {depth: 1, node: <Tether x1={hip.x} y1={hip.y} x2={1500} y2={1380} sag={260} tight={ramp(t, EV.tugT - 0.12, EV.tugT + 0.05)} dark={0.3} glint={t > EV.tugT ? (t - EV.tugT) * 1.2 : -1} />},
        {
          depth: 1,
          node: <Astronaut {...A} t={t} expr={t > EV.tugT ? 'surprised' : 'worried'} look={t > EV.turnLeft ? 0.9 : 0} lookY={t > EV.turnLeft ? 0.4 : 0} water={{a: 0.95, over: 0.7, t}} lights={1} dim={0.62} reflect={false} tether armL={14} elbowL={-24} armR={30 + jerk * 20} elbowR={-40} legL={10} kneeL={-24} legR={-4} kneeR={-30} />,
        },
      ]}
    />
  );
};

/* Il portello lontano con la luce calda (tether, follow). */
const FAR_HATCH = {x: 2700, y: 700};

/* 16. TETHER – la camera corre lungo il cavo fino alla luce calda del portello. */
export const TetherScene: React.FC<{t: number}> = ({t}) => {
  const A = {x: 300, y: 900, s: 0.42};
  const hip = toWorld(A, 232, 562);
  const glint = ramp(t, EV.glint - 0.1, S.follow + 0.2, 'power1.inOut');
  return (
    <Shot2D
      id="tether"
      t={t}
      camFn={(u) => camAt(u, [[S.tether, {x: 520, y: 900, z: 0.92}], [S.follow + 0.15, {x: 2350, y: 780, z: 0.86}, 'power2.inOut']])}
      bg={BG}
      hand={0.5}
      layers={[
        {depth: 0.3, node: <SpaceBack id="th" t={t} cy={3300} r={2400} night={1} />},
        {depth: 0.95, node: <ModuleWall id="thw" x={-800} y={1150} w={4600} h={1300} dark={0.88} />},
        {depth: 1, node: <Hatch id="thh" x={FAR_HATCH.x} y={FAR_HATCH.y} r={140} open={1} glow={1} />},
        {depth: 1, node: <Tether x1={hip.x} y1={hip.y} x2={FAR_HATCH.x - 120} y2={FAR_HATCH.y + 60} sag={120} tight={0.6} glint={glint} dark={0.2} w={9} />},
        {depth: 1, node: <Astronaut {...A} t={t} expr="worried" look={0.9} water={{a: 0.95, over: 0.7, t}} lights={1} dim={0.65} reflect={false} tether />},
      ]}
    />
  );
};

/* 17. FOLLOW – nel buio si tira lungo il cavo verso la luce, una mano dopo l'altra. */
export const FollowScene: React.FC<{t: number}> = ({t}) => {
  const x = mix(260, 760, ramp(t, S.follow - 0.2, S.rails + 0.3, 'none'));
  const A = {x, y: 860, s: 0.58};
  const railY = 1150;
  const gl = railHand(x, 170, 0, 10);
  const gr = railHand(x, 170, 85, 160);
  const hL = toLocal(A, gl.x, railY - 12 - gl.lift * 40);
  const hR = toLocal(A, gr.x, railY - 12 - gr.lift * 40);
  const L = astroReach(-1, hL.x, hL.y);
  const R = astroReach(1, hR.x, hR.y);
  const hip = toWorld(A, 232, 562);
  return (
    <Shot2D
      id="follow"
      t={t}
      camFn={(u) => {
        const xx = mix(260, 760, ramp(u, S.follow - 0.2, S.rails + 0.3, 'none'));
        return {x: xx + 320, y: 820, z: 0.86};
      }}
      bg={BG}
      hand={0.6}
      layers={[
        {depth: 0.3, node: <SpaceBack id="fo" t={t} cy={3300} r={2400} night={1} />},
        {depth: 0.95, node: <ModuleWall id="fow" x={-800} y={1100} w={4000} h={1300} dark={0.86} />},
        {depth: 1, node: <Hatch id="foh" x={1700} y={640} r={150} open={1} glow={1} />},
        {depth: 1, node: <Astronaut {...A} t={t} part="body" expr="worried" look={0.8} water={{a: 0.95, over: 0.7, t}} lights={1} dim={0.6} reflect={false} tether legL={12} kneeL={-28} legR={-2} kneeR={-18} />},
        {depth: 1, node: <g>{[220, 560, 900, 1240].map((rx) => <Handrail key={rx} x={rx} y={railY} len={300} dark={0.75} />)}</g>},
        {depth: 1, node: <Tether x1={hip.x} y1={hip.y} x2={1590} y2={690} sag={80} tight={0.7} dark={0.2} w={8} />},
        {depth: 1, node: <Astronaut {...A} t={t} part="arms" dim={0.6} armL={L.arm} elbowL={L.elbow} armR={R.arm} elbowR={R.elbow} gloveL={gl.lift > 0.2 ? 'open' : 'grip'} gloveR={gr.lift > 0.2 ? 'open' : 'grip'} />},
        {depth: 1, node: <HelmetBeam id="fb" x={A.x + 120} y={A.y - 60} tx={A.x + 700} ty={railY + 100} w={300} o={0.55} />},
      ]}
    />
  );
};

/* 18. RAILS – i guanti trovano un corrimano alla volta: la mano destra cerca nel buio, afferra, tira; il corrimano
 *  scorre dietro di lui e la mano va a cercare il successivo. */
const GAP = 420;
export const RailsScene: React.FC<{t: number}> = ({t}) => {
  const T = EV.railT;
  const off = T.reduce((acc, ti) => acc + GAP * ramp(t, ti + 0.02, ti + 0.32, 'power2.inOut'), 0);
  const railX = (i: number) => 760 + GAP * i - off;
  const railY = 900;
  const A = {x: 330, y: 660, s: 1.05};
  let iR = 0;
  T.forEach((ti, i) => {
    if (t >= ti - 0.2) iR = i;
  });
  const reachK = ramp(t, T[iR] - 0.2, T[iR], 'power2.out');
  const held = t >= T[iR] && t < T[iR] + 0.32;
  // mano: dal punto dove ha lasciato il corrimano precedente (più a sinistra) al nuovo, con un piccolo arco
  const from = {x: 640, y: railY + 40};
  // tiene il corrimano mentre tira, ma lo lascia prima che arrivi davanti al casco (resta a x ≥ 620)
  const rx = held ? Math.max(620, railX(iR)) : mix(from.x, railX(iR), reachK);
  const ry = held ? railY - 16 : mix(from.y, railY - 16, reachK) - Math.sin(reachK * Math.PI) * 50;
  const loc = toLocal(A, rx, ry);
  const R = astroReach(1, loc.x, loc.y);
  return (
    <Shot2D
      id="rails"
      t={t}
      camFn={(u) => camAt(u, [[S.rails, {x: 560, y: 840, z: 1.0}], [S.airlock, {x: 580, y: 850, z: 1.04}]])}
      bg={BG}
      hand={0.7}
      layers={[
        {depth: 0.3, node: <g transform={`translate(${-off * 0.15} 0)`}><SpaceBack id="rl" t={t} cy={3300} r={2400} night={1} /></g>},
        {depth: 0.95, node: <g transform={`translate(${-off} 0)`}><ModuleWall id="rlw" x={-600} y={1000} w={4200} h={1500} dark={0.86} /></g>},
        {
          depth: 1,
          node: (
            <g>
              {T.map((ti, i) => (
                <Handrail key={i} x={railX(i)} y={railY} len={220} dark={0.7 * (1 - ramp(t, ti - 0.05, ti + 0.05))} glow={ramp(t, ti - 0.05, ti + 0.05) * (1 - ramp(t, ti + 0.3, ti + 0.7))} />
              ))}
            </g>
          ),
        },
        {depth: 1, node: <Astronaut {...A} t={t} expr={held ? 'annoyed' : 'worried'} look={0.8} water={{a: 0.95, over: 0.7, t}} lights={1} dim={0.55} reflect={false} tether armL={22} elbowL={-46} armR={R.arm} elbowR={R.elbow} gloveR={held && railX(iR) > 625 ? 'grip' : 'open'} />},
        {depth: 1, node: <HelmetBeam id="rlb" x={A.x + 190} y={A.y - 90} tx={rx + 60} ty={ry + 30} w={260} o={0.6} />},
      ]}
    />
  );
};
