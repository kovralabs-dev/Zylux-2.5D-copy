import React from 'react';
import {OUT} from '../../lib/Character';
import {camAt, mix, ramp} from '../../lib/kit';
import {Astronaut, WaterBall, astroReach, toLocal} from '../../lib/space/Astronaut';
import {AirlockRoom, Gauge} from '../../lib/space/rooms';
import {Earth, Stars} from '../../lib/space/sky';
import {Hatch} from '../../lib/space/station';
import {C, EV, S} from './cues';
import {Actor, Shot2D, SpaceBack, pathAt, reach, spring, wob} from './common';

/* Inquadrature 19–23: dentro l'airlock, il portello che si chiude, la pressione che sale, il casco tolto,
 * l'asciugamano. */

const BG = '#03050b';
const FLOAT = {kneeL: 28, kneeR: 16, footL: 46, footR: 24};

/* 19. AIRLOCK – il portello rotondo con la luce calda: scivola dentro a testa avanti. */
export const AirlockScene: React.FC<{t: number}> = ({t}) => {
  const k = ramp(t, S.airlock - 0.2, C.airlock + 0.2, 'power2.inOut');
  const H = {x: 540, y: 700, r: 300};
  const s = mix(0.8, 0.2, k);
  const y = mix(1180, H.y - 70, k);
  const x = mix(330, H.x, k);
  const inside = k > 0.82;
  const astro = <Astronaut x={x} y={y} s={s} t={t} expr={k > 0.7 ? 'neutral' : 'worried'} water={{a: 0.95, over: 0.6, t}} lights={1} dim={mix(0.6, 0, k)} reflect={false} armL={60} elbowL={-40} armR={60} elbowR={-40} rot={mix(-14, 0, k)} legL={10} kneeL={-30} legR={4} kneeR={-20} tether />;
  return (
    <Shot2D
      id="airlock"
      t={t}
      camFn={(u) => camAt(u, [[S.airlock, {x: 520, y: 860, z: 0.9}], [C.airlock, {x: 540, y: 740, z: 1.25}], [S.hatch, {x: 540, y: 720, z: 1.5}]])}
      bg={BG}
      hand={0.6}
      layers={[
        {depth: 0.3, node: <SpaceBack id="al" t={t} cy={3300} r={2400} night={1} />},
        {depth: 1, node: <Hatch id="alh" x={H.x} y={H.y} r={H.r} open={1} glow={1} inside={inside ? <g transform={`translate(${-H.x} ${-H.y})`}>{astro}</g> : undefined} />},
        {depth: 1, node: inside ? null : astro},
      ]}
    />
  );
};

/* 20. HATCH – dall'interno: il compagno (strisce rosse) chiude il portello e gira la maniglia; fuori, il buio. */
export const HatchScene: React.FC<{t: number}> = ({t}) => {
  const H = {x: 560, y: 660, r: 290};
  const open = 1 - ramp(t, EV.shut - 0.25, EV.clunk, 'power2.in');
  const handle = ramp(t, EV.crank, EV.crank + 0.45, 'back.out(1.6)') * 90;
  const P = {x: 880, y: 560, s: 0.52};
  const knob = {x: H.x - H.r * 0.82 * open + H.r * 0.3 * (1 - open), y: H.y};
  const tgt = toLocal(P, knob.x, knob.y);
  const R = astroReach(-1, tgt.x, tgt.y);
  return (
    <Shot2D
      id="hatch"
      t={t}
      camFn={(u) => camAt(u, [[S.hatch, {x: 560, y: 760, z: 1.0}], [S.pressure, {x: 560, y: 760, z: 1.06}]])}
      bg="#5a5040"
      hand={0.6}
      layers={[
        {depth: 0.9, node: <AirlockRoom id="hr" t={t} hx={H.x} hy={H.y} />},
        {
          depth: 1,
          node: (
            <Hatch
              id="hth"
              x={H.x}
              y={H.y}
              r={H.r}
              open={open}
              glow={0}
              warm={false}
              handle={handle}
              inside={
                <g>
                  <rect x={-400} y={-400} width={800} height={800} fill="#03050b" />
                  <Stars seed={12} n={60} area={[-300, -300, 600, 600]} t={t} />
                  <Earth id="hte" cx={0} cy={1400} r={1250} t={t} night={1} spread={20} />
                </g>
              }
            />
          ),
        },
        {depth: 1, node: <Astronaut {...P} t={t} who="astro2" stripes expr={t > EV.clunk ? 'smug' : 'neutral'} look={-0.8} armL={R.arm} elbowL={R.elbow} gloveL={open < 0.95 ? 'grip' : 'open'} armR={20} elbowR={-30} visor={0.05} legL={8} kneeL={-20} legR={4} kneeR={-14} />},
        {depth: 1.15, node: <Astronaut x={210} y={860} s={0.62} t={t} expr="worried" look={0.7} lookY={-0.3} water={{a: 0.95, over: 0.6, t}} lights={0} armL={10} armR={40} elbowR={-40} />},
      ]}
    />
  );
};

/* 21. PRESSURE – il manometro: la lancetta sale; lui la fissa, la goccia nel casco trema. */
export const PressureScene: React.FC<{t: number}> = ({t}) => {
  const psi = mix(0, 9.6, ramp(t, EV.needleA - 0.1, S.equal + 0.2, 'power1.inOut'));
  return (
    <Shot2D
      id="pressure"
      t={t}
      camFn={(u) => camAt(u, [[S.pressure, {x: 560, y: 800, z: 1.0}], [S.equal, {x: 540, y: 780, z: 1.08}]])}
      bg="#5a5040"
      hand={0.6}
      layers={[
        {depth: 0.85, node: <AirlockRoom id="pr" t={t} hx={540} hy={900} />},
        {depth: 1, node: <Gauge id="prg" x={390} y={560} r={250} psi={psi} t={t} />},
        {depth: 1, node: <Astronaut x={800} y={880} s={0.92} t={t} expr="worried" look={-0.9} lookY={-0.5} water={{a: 0.95, over: 0.62, t: t * 1.6, drops: 6}} lights={0} shake={Math.sin(t * 30) * 0.6} armL={30} elbowL={-60} armR={6} />},
      ]}
    />
  );
};

const Towel: React.FC = () => (
  <g transform="translate(-40 -20)">
    <path d="M -20 0 Q 60 -26 150 -6 L 160 110 Q 70 128 -10 104 Z" fill="#e9f2ff" stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
    <path d="M 20 10 Q 60 2 120 12 M 14 60 Q 70 54 130 64" stroke="#a8c4e6" strokeWidth={6} fill="none" />
    <path d="M -10 104 Q 70 128 160 110" stroke="#7aa6dc" strokeWidth={10} fill="none" />
  </g>
);

/* 22. EQUAL – la lancetta arriva nel verde; l'equipaggio gli sfila il casco: l'acqua resta a galleggiare. */
const EA = {x: 540, y: 760, s: 0.8};
export const EqualScene: React.FC<{t: number}> = ({t}) => {
  const psi = mix(9.6, 14.7, ramp(t, S.equal, EV.green, 'power2.out'));
  const green = ramp(t, EV.green - 0.05, EV.green + 0.1) * (1 - ramp(t, EV.green + 0.6, EV.green + 1));
  const lift = ramp(t, EV.liftOff, EV.liftOff + 0.6, 'power2.inOut');
  const liftPx = lift * 300;
  const hy = EA.y - liftPx * EA.s;
  const bob = Math.sin(t * 1.3) * 8;
  const crew = (side: number) => {
    const a = {x: side < 0 ? 168 : 912, y: 950 + bob * side, s: 0.8};
    const h = reach(a, -side, EA.x + side * 214 * EA.s, hy - 40 * EA.s, -1);
    return {a, h};
  };
  const ca = crew(-1);
  const cb = crew(1);
  const gasp = ramp(t, EV.liftOff + 0.3, EV.liftOff + 0.5);
  return (
    <Shot2D
      id="equal"
      t={t}
      camFn={(u) => camAt(u, [[S.equal, {x: 540, y: 720, z: 1.0}], [S.wipe, {x: 540, y: 700, z: 1.06}]])}
      bg="#5a5040"
      hand={0.6}
      layers={[
        {depth: 0.85, node: <AirlockRoom id="eq" t={t} hx={540} hy={760} />},
        {depth: 0.9, node: <Gauge id="eqg" x={540} y={240} r={110} psi={psi} t={t} green={green} />},
        {depth: 1, node: <Actor who="crewA" expr={lift > 0.6 ? 'happy' : 'worried'} x={ca.a.x} y={ca.a.y} s={ca.a.s} t={t} seed={2} shadow={false} part="body" pose={{...FLOAT, lean: 10}} look={0.6} lookY={0.4} />},
        {depth: 1, node: <Actor who="crewB" expr={lift > 0.6 ? 'happy' : 'worried'} x={cb.a.x} y={cb.a.y} s={cb.a.s} t={t} seed={5} shadow={false} part="body" pose={{...FLOAT, lean: -10}} look={-0.6} lookY={0.4} />},
        {
          depth: 1,
          node: (
            <g>
              <Astronaut {...EA} t={t} expr={gasp > 0.5 ? 'surprised' : 'hold'} mouthOpen={gasp * 0.8} water={{a: 0.95 * (1 - lift), over: 0.62 * (1 - lift), t}} helmetLift={liftPx} lights={0} armL={30} elbowL={-30} armR={30} elbowR={-30} />
              {lift > 0.15 && <WaterBall x={EA.x + 150 + lift * 30} y={EA.y - 80 - lift * 70} r={30 + lift * 34} t={t} seed={8} />}
              {lift > 0.3 && <WaterBall x={EA.x - 160} y={EA.y - 140 - lift * 40} r={14} t={t} seed={9} />}
            </g>
          ),
        },
        {depth: 1, node: <Actor who="crewA" expr="worried" x={ca.a.x} y={ca.a.y} s={ca.a.s} t={t} seed={2} shadow={false} part="arms" pose={{...FLOAT, lean: 10, armR: ca.h.arm, elbowR: ca.h.elbow}} />},
        {depth: 1, node: <Actor who="crewB" expr="worried" x={cb.a.x} y={cb.a.y} s={cb.a.s} t={t} seed={5} shadow={false} part="arms" pose={{...FLOAT, lean: -10, armL: cb.h.arm, elbowL: cb.h.elbow}} />},
      ]}
    />
  );
};

/* 23. WIPE – l'asciugamano gli asciuga il viso: sorriso stanco; la sfera d'acqua galleggia. */
export const WATER_LOOP = {x: 840, y: 540, r: 74};
export const WipeScene: React.FC<{t: number}> = ({t}) => {
  const A = {x: 640, y: 820, s: 1.0};
  const crewA = {x: 250, y: 1110, s: 1.0};
  const p = pathAt(t, [
    [S.wipe, {x: 470, y: 900}],
    [EV.towel, {x: 520, y: 800}, 'out'],
    [EV.towel + 0.3, {x: 545, y: 760}],
    [EV.towel + 0.55, {x: 520, y: 805}],
    [EV.smile - 0.12, {x: 430, y: 930}, 'io'],
  ]);
  const h = reach(crewA, 1, p.x, p.y, 1);
  const smile = ramp(t, EV.smile - 0.05, EV.smile + 0.15);
  return (
    <Shot2D
      id="wipe"
      t={t}
      camFn={(u) => camAt(u, [[S.wipe, {x: 560, y: 780, z: 1.0}], [S.loop, {x: 600, y: 760, z: 1.08}]])}
      bg="#5a5040"
      hand={0.6}
      layers={[
        {depth: 0.85, node: <AirlockRoom id="wp" t={t} hx={560} hy={760} />},
        {depth: 1, node: <Actor who="crewA" expr="happy" x={crewA.x} y={crewA.y} s={crewA.s} t={t} seed={2} shadow={false} part="body" pose={{...FLOAT, lean: 8}} look={0.7} />},
        {depth: 1, node: <Astronaut {...A} t={t} helmet={false} expr={smile > 0.5 ? 'happy' : 'sleepy'} blink={smile < 0.5 && t > EV.towel} look={-0.3} armL={20} elbowL={-30} armR={40} elbowR={-50} />},
        {depth: 1, node: <Actor who="crewA" expr="happy" x={crewA.x} y={crewA.y} s={crewA.s} t={t} seed={2} shadow={false} part="arms" pose={{...FLOAT, lean: 8, armR: h.arm, elbowR: h.elbow}} handR={<Towel />} />},
        {
          depth: 1,
          node: (
            <g>
              <WaterBall x={WATER_LOOP.x + Math.sin(t) * 12} y={WATER_LOOP.y + Math.cos(t * 0.8) * 10} r={WATER_LOOP.r} t={t} seed={8} />
              <WaterBall x={920} y={760 + wob(t, S.wipe, 6, 1, 1)} r={16} t={t} seed={10} />
              <WaterBall x={300} y={480} r={12} t={t} seed={11} />
            </g>
          ),
        },
      ]}
    />
  );
};

export {spring};
