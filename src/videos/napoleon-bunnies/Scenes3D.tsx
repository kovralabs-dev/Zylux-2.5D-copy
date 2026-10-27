import React from 'react';
import {Character} from '../../lib/Character';
import {clamp, rand, ramp} from '../../lib/kit';
import {Rabbit} from '../../lib/Rabbit';
import {Flag, HuntTent, Hutch} from '../../lib/setsHunt1807';
import {Cam3, Plane, Stage3D, cam3At, lookAt} from '../../lib/Stage3D';
import {C, S} from './cues';

/* =====================================================================
 * MOMENTO 3D di "Napoleon and the Bunnies" (palco 3D a teatrino di carta, camera vera):
 *  "About a thousand rabbits wait in cages around a field.": la camera parte bassa davanti a una gabbia (occhi e naso
 *  nel buio, un coniglio che sbircia), poi sale a gru e arretra fino a scoprire l'anello di gabbie attorno al prato,
 *  con la comitiva di caccia al centro e le tende imperiali sullo sfondo.
 * ===================================================================== */

type V3 = [number, number, number];
const ahead = (cam: Cam3, d: number, dy = 0): V3 => {
  const yaw = ((cam.yaw ?? 0) * Math.PI) / 180;
  return [cam.x - Math.sin(yaw) * d, cam.y + dy, cam.z - Math.cos(yaw) * d];
};

const GroundArt: React.FC<{w: number; h: number}> = ({w, h}) => {
  const r = rand(7);
  return (
    <g>
      <defs>
        <radialGradient id="cgGround" cx="50%" cy="45%" r="70%">
          <stop offset="0" stopColor="#9ab55a" />
          <stop offset="1" stopColor="#5d7f32" />
        </radialGradient>
      </defs>
      <rect width={w} height={h} fill="url(#cgGround)" />
      {Array.from({length: 70}, (_, i) => (
        <ellipse key={i} cx={r() * w} cy={r() * h} rx={200 + r() * 500} ry={80 + r() * 220} fill={r() < 0.5 ? '#a9c266' : '#4f6f2a'} opacity={0.3} />
      ))}
      {Array.from({length: 900}, (_, i) => {
        const x = r() * w;
        const y = r() * h;
        return <path key={`g${i}`} d={`M ${x} ${y} l -8 -26 M ${x} ${y} l 8 -22 M ${x} ${y} l 0 -30`} stroke={r() < 0.5 ? '#4f7a2a' : '#7aa040'} strokeWidth={5} />;
      })}
      {Array.from({length: 160}, (_, i) => <circle key={`f${i}`} cx={r() * w} cy={r() * h} r={8} fill={r() < 0.5 ? '#fffaf0' : '#e8452f'} />)}
    </g>
  );
};

const SkyArt: React.FC<{w: number; h: number}> = ({w, h}) => (
  <g>
    <defs>
      <linearGradient id="cgSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e7ab6c" />
        <stop offset="0.65" stopColor="#f3cf94" />
        <stop offset="1" stopColor="#fbecc8" />
      </linearGradient>
      <radialGradient id="cgSun">
        <stop offset="0" stopColor="#fff8e2" stopOpacity={1} />
        <stop offset="0.12" stopColor="#fff2c8" stopOpacity={0.85} />
        <stop offset="1" stopColor="#fff2c8" stopOpacity={0} />
      </radialGradient>
    </defs>
    <rect width={w} height={h} fill="url(#cgSky)" />
    <circle cx={w * 0.66} cy={h * 0.62} r={h * 0.45} fill="url(#cgSun)" />
    {/* bosco lontano */}
    {Array.from({length: 70}, (_, i) => {
      const x = (i / 69) * w;
      const rr = 260 + ((i * 97) % 220);
      return <circle key={i} cx={x} cy={h * 0.93 - ((i * 53) % 160)} r={rr} fill={i % 2 ? '#5d7a42' : '#4f6a3a'} />;
    })}
    <rect x={0} y={h * 0.86} width={w} height={h * 0.14} fill="#4a6236" />
    <rect x={0} y={h * 0.7} width={w} height={h * 0.3} fill="#f3d9a8" opacity={0.35} />
  </g>
);

const CENTER: V3 = [0, 0, -1700];
const RING = Array.from({length: 18}, (_, i) => {
  const a = (i / 18) * Math.PI * 2 + 0.17;
  return {x: CENTER[0] + Math.sin(a) * 1150, z: CENTER[2] + Math.cos(a) * 1150, seed: i + 1};
});
const PARTY: {who: 'napoleon' | 'berthier' | 'grenadier' | 'huntsman'; x: number; z: number}[] = [
  {who: 'grenadier', x: -40, z: -1900},
  {who: 'napoleon', x: 180, z: -1760},
  {who: 'berthier', x: 380, z: -1820},
  {who: 'huntsman', x: 580, z: -1940},
];

export const CagesScene: React.FC<{t: number}> = ({t}) => {
  const cam = cam3At(t, [
    [S.cages, lookAt([-330, -150, -280], [-420, -150, -600], 46, 0)],
    [C.thousand2 + 0.2, lookAt([-350, -180, -220], [-420, -150, -620], 46, 0), 'sine.inOut'],
    [C.cages + 0.3, lookAt([-120, -900, 300], [0, -100, -1500], 50, -2), 'power2.inOut'],
    [C.field + 0.3, lookAt([-260, -2100, 1100], [0, 0, -1700], 50, -3), 'power2.inOut'],
    [S.gun + 0.3, lookAt([-280, -2240, 1180], [0, 0, -1700], 50, -3), 'sine.out'],
  ]);
  const sky = ahead(cam, 9000, -1800);
  const peek = ramp(t, S.cages + 0.25, S.cages + 0.6, 'back.out(2)') * (1 - ramp(t, C.cages + 0.4, C.cages + 0.8));
  return (
    <Stage3D cam={cam} bg="#e7ab6c">
      <Plane x={sky[0]} y={sky[1]} z={sky[2]} w={22000} h={7000} billboard={cam} px={0.12} layer={0}>
        <SkyArt w={22000} h={7000} />
      </Plane>
      <Plane z={-1700} w={9000} h={9000} rx={90} px={0.16} layer={0}>
        <GroundArt w={9000} h={9000} />
      </Plane>
      {/* tende imperiali dietro l'anello */}
      {[-900, 0, 900].map((x, i) => (
        <Plane key={`t${i}`} x={x} y={0} z={-3300} w={700} h={760} anchor="bottom" billboard={cam}>
          <g transform="translate(350 740) scale(1.1)">
            <HuntTent t={t + i} />
          </g>
        </Plane>
      ))}
      {[-1500, 1500].map((x, i) => (
        <Plane key={`f${i}`} x={x} y={0} z={-2600} w={300} h={520} anchor="bottom" billboard={cam}>
          <g transform="translate(20 500)">
            <Flag t={t} w={200} h={130} pole={480} seed={i + 3} />
          </g>
        </Plane>
      ))}
      {/* l'anello di gabbie */}
      {RING.map((c, i) => (
        <Plane key={`h${i}`} x={c.x} y={0} z={c.z} w={420} h={360} anchor="bottom" billboard={cam}>
          <g transform="translate(210 340) scale(1.4)">
            <Hutch t={t} seed={c.seed} />
          </g>
        </Plane>
      ))}
      {/* la gabbia davanti alla camera, con un coniglio che sbircia tra i listelli */}
      <Plane x={-420} y={0} z={-620} w={300} h={300} anchor="bottom" billboard={cam} layer={2}>
        <g transform="translate(150 280)">
          <Hutch t={t} seed={42} eyes={1 - peek} />
          <g transform={`translate(0 ${-70 - peek * 30}) scale(0.34)`} opacity={peek}>
            <Rabbit t={t} view="front" expr="neutral" fur="white" seed={8} shadow={false} earPerk={1} />
          </g>
        </g>
      </Plane>
      {/* la comitiva di caccia al centro del prato */}
      {PARTY.map((p, i) => (
        <Plane key={`p${i}`} x={p.x} y={0} z={p.z} w={420} h={860} anchor="bottom" billboard={cam}>
          <g transform="translate(210 830) scale(0.95)">
            <Character who={p.who} expr={p.who === 'napoleon' ? 'smug' : 'happy'} blink={clamp(Math.sin(t * 2 + i * 3)) > 0.97} />
          </g>
        </Plane>
      ))}
    </Stage3D>
  );
};
