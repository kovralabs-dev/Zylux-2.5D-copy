import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Character} from '../Character';
import {Astronaut} from './Astronaut';
import {AirlockRoom, Gauge, Headset, Laptop, MissionControl, ModuleInterior} from './rooms';
import {Earth, Stars, Sun} from './sky';
import {Antenna, Handrail, Hatch, ModuleWall, Station, Tether} from './station';

/* Foglio di prova della libreria spaziale (composition "space-sheet": un fotogramma per pagina). */
export const SpaceSheet: React.FC = () => {
  const f = useCurrentFrame();
  const t = 2;
  const page = [
    <g key={0}>
      <rect width={1080} height={1920} fill="#05070d" />
      <Stars seed={2} n={120} area={[0, 0, 1080, 1920]} />
      <Earth id="e0" cx={540} cy={4200} r={3000} t={t} />
      <Astronaut x={300} y={420} s={0.62} t={t} expr="worried" water={{a: 0.6, t}} lights={1} tether />
      <Astronaut x={790} y={420} s={0.62} t={t} expr="hold" water={{a: 0.9, over: 1, t}} armL={60} elbowL={-70} armR={110} elbowR={-40} gloveR="fist" stripes />
      <Astronaut x={540} y={1260} s={0.5} t={t} expr="happy" helmet={false} who="astro" />
    </g>,
    <g key={1}>
      <rect width={1080} height={1920} fill="#05070d" />
      <Stars seed={3} n={160} area={[0, 0, 1080, 1920]} />
      <Sun id="s1" x={860} y={420} r={50} />
      <Earth id="e1" cx={540} cy={3300} r={2200} t={t} dusk={0.8} sunX={860} />
      <Station x={540} y={900} s={0.5} rot={-10} />
    </g>,
    <g key={2}>
      <MissionControl id="mc" t={t} sign={1} />
      <g transform="translate(540 1500)">
        <Character who="capcom" expr="worried" part="all" armR={60} elbowR={-80} onHead={<Headset talk={0.6} />} mouthOpen={0.5} />
      </g>
    </g>,
    <g key={3}>
      <ModuleInterior id="mi" t={t} />
      <g transform="translate(340 1500)">
        <Character who="crewA" expr="worried" onHead={<Headset />} />
      </g>
      <g transform="translate(760 1560)">
        <Character who="crewB" expr="surprised" />
      </g>
      <Laptop x={540} y={1420} t={t} />
    </g>,
    <g key={4}>
      <rect width={1080} height={1920} fill="#05070d" />
      <ModuleWall id="mw" x={-200} y={300} w={1500} h={1100} />
      <Hatch id="h" x={540} y={700} r={240} open={0.6} />
      <Handrail x={540} y={1100} len={420} glow={0.8} />
      <Antenna x={880} y={1300} s={0.7} />
      <Tether x1={200} y1={1500} x2={900} y2={1700} glint={0.4} />
    </g>,
    <g key={5}>
      <AirlockRoom id="ar" t={t} />
      <Gauge id="g" x={540} y={900} psi={9} t={t} />
    </g>,
  ][f % 6];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg width={1080} height={1920}>{page}</svg>
    </AbsoluteFill>
  );
};
