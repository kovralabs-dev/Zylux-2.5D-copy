import React from 'react';
import {camAt, clamp, mix, ramp} from '../../lib/kit';
import {Astronaut, astroReach, toLocal} from '../../lib/space/Astronaut';
import {Earth, HelmetBeam, Stars, Sun, Terminator} from '../../lib/space/sky';
import {Antenna, Handrail, ModuleWall, Station} from '../../lib/space/station';
import {C, EV, S} from './cues';
import {LensWater, Shot2D, SpaceBack, wob} from './common';
import {ANT, RAIL_Y} from './ShotsA';

/* Inquadrature 7–12: la capriola, l'acqua sul naso, la testa che si scuote, l'acqua che resta, il tramonto orbitale,
 * il buio. */

const BG = '#03050b';

/* 7. FLIP – si capovolge attorno al corrimano e passa oltre l'antenna. */
export const FlipScene: React.FC<{t: number}> = ({t}) => {
  const tt = t;
  const k = ramp(tt, EV.flipA, EV.flipB, 'power2.inOut');
  const hx = mix(880, 1560, k);
  const s = 0.6;
  // mani sul corrimano (locali) e perno a metà tra le mani
  const hands = {l: {x: -150, y: 450}, r: {x: 150, y: 450}};
  const pivot: [number, number] = [0, 450];
  const rot = k * 180 + wob(tt, EV.flipB, 8, 1.5, 3);
  const A = {x: hx, y: RAIL_Y - 12 - 450 * s, s, rot, pivot};
  const L = astroReach(-1, hands.l.x, hands.l.y);
  const R = astroReach(1, hands.r.x, hands.r.y);
  const camFn = (u: number) => {
    const kk = ramp(u, EV.flipA, EV.flipB, 'power2.inOut');
    return {x: mix(1010, 1500, kk), y: mix(820, 1060, kk), z: mix(0.84, 0.92, Math.sin(kk * Math.PI)), r: -Math.sin(kk * Math.PI) * 14};
  };
  return (
    <Shot2D
      id="flip"
      t={tt}
      camFn={camFn}
      bg={BG}
      hand={0.7}
      layers={[
        {depth: 0.25, node: <SpaceBack id="fl" t={tt} cy={3000} r={2400} />},
        {depth: 1, node: <ModuleWall id="flw" x={-800} y={1100} w={3600} h={1300} />},
        {depth: 1, node: <Antenna x={ANT.x} y={ANT.y} s={1.05} />},
        {depth: 1, node: <g>{[620, 1040, 1460, 1880].map((rx) => <Handrail key={rx} x={rx} y={RAIL_Y} len={380} />)}</g>},
        {
          depth: 1,
          node: (
            <Astronaut
              {...A}
              t={tt}
              expr={k > 0.05 && k < 0.95 ? 'surprised' : 'worried'}
              water={{a: 0.9, over: mix(0.38, 0.6, k), t: tt}}
              lights={1}
              armL={L.arm}
              elbowL={L.elbow}
              armR={R.arm}
              elbowR={R.elbow}
              gloveL="grip"
              gloveR="grip"
              legL={10 + k * 20}
              kneeL={-20 - Math.sin(k * Math.PI) * 50}
              legR={-2 + k * 10}
              kneeR={-10 - Math.sin(k * Math.PI) * 60}
              tether
            />
          ),
        },
      ]}
    />
  );
};

/* Primissimo piano del casco a testa in giù: la Terra in alto (usato da nose, shake, sticks). */
const UpsideHelmet: React.FC<{t: number; id: string; over: number; expr: React.ComponentProps<typeof Astronaut>['expr']; shake?: number; cam: (u: number) => {x: number; y: number; z: number; r?: number}; blink?: boolean; look?: number; lookY?: number; drops?: number}> = ({
  t, id, over, expr, shake = 0, cam, blink, look = 0, lookY = 0, drops = 4,
}) => (
  <Shot2D
    id={id}
    t={t}
    camFn={cam}
    bg={BG}
    hand={0.9}
    layers={[
      {depth: 0.25, node: <SpaceBack id={`${id}b`} t={t} cy={3300} r={2400} flip />},
      {
        depth: 1,
        node: <Astronaut x={540} y={740} s={1.5} t={t} expr={expr} shake={shake} water={{a: 0.95, over, t, drops}} lights={1} blink={blink} look={look} lookY={lookY} armL={4} armR={4} />,
      },
    ]}
  />
);

/* 8. NOSE – l'acqua scorre dalla fronte su occhi e naso; trattiene il fiato. */
export const NoseScene: React.FC<{t: number}> = ({t}) => {
  const over = mix(0.45, 1, ramp(t, EV.rollA, EV.rollB, 'power2.inOut'));
  const expr = over > 0.82 ? 'hold' : t > EV.rollA ? 'surprised' : 'worried';
  return (
    <UpsideHelmet
      t={t}
      id="nose"
      over={over}
      expr={expr}
      lookY={-0.6 * (1 - over)}
      shake={wob(t, EV.rollA, 3, 2, 3)}
      cam={(u) => camAt(u, [[S.nose, {x: 540, y: 760, z: 1.16, r: 6}], [S.shake, {x: 540, y: 740, z: 1.36, r: 0}]])}
    />
  );
};

/* 9. SHAKE – scuote la testa tre volte: l'acqua ondeggia in ritardo ma resta. */
export const ShakeScene: React.FC<{t: number}> = ({t}) => {
  const sh = EV.shakes.reduce((acc, at) => acc + wob(t, at, 16, 3.2, 5), 0);
  return <UpsideHelmet t={t} id="shake" over={1} expr="hold" shake={sh} cam={(u) => camAt(u, [[S.shake, {x: 580, y: 760, z: 1.3, r: -3}], [S.sticks, {x: 560, y: 750, z: 1.38, r: 0}]])} drops={6} />;
};

/* 10. STICKS – macro: la pellicola d'acqua resta attaccata al viso; gli occhi si aprono dietro l'acqua. */
export const SticksScene: React.FC<{t: number}> = ({t}) => (
  <UpsideHelmet
    t={t}
    id="sticks"
    over={1}
    expr={t > EV.cling + 0.25 ? 'worried' : 'hold'}
    blink={Math.abs(t - (EV.cling + 0.7)) < 0.06}
    look={Math.sin(t * 2) * 0.3}
    cam={(u) => camAt(u, [[S.sticks, {x: 540, y: 770, z: 2.0}], [S.sunset, {x: 540, y: 780, z: 2.35}]])}
    drops={7}
  />
);

/* 11. SUNSET – il Sole scende dietro il bordo della Terra: l'atmosfera si accende di arancio, poi il buio spazza la
 *  stazione (tramonto orbitale). */
export const SunsetScene: React.FC<{t: number}> = ({t}) => {
  const sunY = mix(700, 980, ramp(t, S.sunset, EV.dark, 'power1.in'));
  const dusk = ramp(t, S.sunset + 0.2, EV.sunTouch + 0.3) * (1 - 0.6 * ramp(t, EV.dark + 0.3, EV.dark + 1.2));
  const night = ramp(t, EV.dark - 0.1, EV.dark + 0.9);
  const term = ramp(t, EV.dark - 0.35, EV.dark + 0.75, 'power1.inOut');
  return (
    <Shot2D
      id="sunset"
      t={t}
      camFn={(u) => camAt(u, [[S.sunset, {x: 560, y: 820, z: 1.0}], [S.reach, {x: 600, y: 860, z: 1.08}]])}
      bg={BG}
      hand={0.5}
      layers={[
        {
          depth: 0.3,
          node: (
            <g>
              <rect x={-1500} y={-2000} width={4080} height={6000} fill="#03050b" />
              <Stars seed={9} n={220} area={[-1200, -1600, 3480, 5200]} t={t} o={0.5 + night * 0.5} />
              <Sun id="ss" x={700} y={sunY} r={46} warm={dusk} o={1 - ramp(t, EV.dark - 0.05, EV.dark + 0.25)} />
              <Earth id="ssE" cx={540} cy={3500} r={2600} t={t} dusk={dusk} sunX={700} night={night} />
            </g>
          ),
        },
        {
          depth: 1.1,
          node: (
            <g>
              <Station x={300} y={520} s={0.3} rot={-18} dark={night * 0.75} />
              <Astronaut x={250} y={470} s={0.05} t={t} expr="worried" dim={night * 0.8} lights={1} />
            </g>
          ),
        },
        {depth: 0, node: <Terminator k={term} />},
      ]}
    />
  );
};

/* 12. REACH – buio: solo le luci del casco; il guanto cerca il corrimano successivo… e la vista si annebbia. */
export const ReachScene: React.FC<{t: number}> = ({t}) => {
  const A = {x: 420, y: 720, s: 0.82};
  const rail = {x: 960, y: 1060};
  const reachK = ramp(t, EV.reachA - 0.1, C.rail1, 'power2.out');
  const grope = Math.sin((t - EV.reachA) * 7) * 30 * ramp(t, C.rail1, C.rail1 + 0.3);
  const target = toLocal(A, mix(640, rail.x - 90, reachK) + grope, mix(1000, rail.y - 30, reachK) - grope * 0.5);
  const R = astroReach(1, target.x, target.y);
  const blur = ramp(t, EV.blur - 0.2, EV.blur + 0.3);
  return (
    <>
      <Shot2D
        id="reach"
        t={t}
        camFn={(u) => camAt(u, [[S.reach, {x: 600, y: 840, z: 0.98}], [S.crew, {x: 680, y: 860, z: 1.1}]])}
        bg={BG}
        hand={1.1}
        filter={blur > 0.01 ? `blur(${blur * 9}px)` : undefined}
        layers={[
          {depth: 0.3, node: <SpaceBack id="rc" t={t} cy={3200} r={2400} night={1} stars={0.8} />},
          {depth: 0.95, node: <ModuleWall id="rcw" x={-800} y={1000} w={3200} h={1400} dark={0.88} />},
          {depth: 1, node: <Handrail x={rail.x} y={rail.y} len={300} dark={0.8} />},
          {depth: 1, node: <HelmetBeam id="rb" x={A.x + 175} y={A.y - 80} tx={rail.x + 200} ty={rail.y + 80} w={380} o={0.8} />},
          {depth: 1, node: <Astronaut {...A} t={t} expr={t > C.see - 0.2 ? 'surprised' : 'worried'} water={{a: 0.95, over: 0.85, t}} lights={1} dim={0.84} reflect={false} armR={R.arm} elbowR={R.elbow} gloveR="open" armL={14} elbowL={-24} tether />},
        ]}
      />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <LensWater t={t} k={blur} />
        <rect width={1080} height={1920} fill="#0a1830" opacity={blur * 0.25} />
      </svg>
    </>
  );
};

export {clamp};
