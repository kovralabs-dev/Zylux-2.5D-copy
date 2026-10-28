import React from 'react';
import {OUT} from '../../lib/Character';
import {mix, rand, ramp} from '../../lib/kit';
import {ManBat} from '../../lib/MoonFolk';
import {Crystals, MOON_COL, MoonTree, SapphireColumn, TempleDome} from '../../lib/setsNY1835';
import {Cam3, Plane, Stage3D, cam3At, lookAt, orbit} from '../../lib/Stage3D';
import {C, S} from './cues';

/* =====================================================================
 * MOMENTO 3D di "The Great Moon Hoax" (palco 3D a teatrino di carta, camera vera):
 *  "flying around their temples.": orbita attorno al tempio rotondo di zaffiro col tetto d'oro (come lo descriveva il
 *  giornale), con gli uomini-pipistrello che gli volano attorno a quote diverse. Le colonne e la cupola sono cartonati
 *  che guardano la camera (un cilindro e una cupola si vedono uguali da ogni lato), il basamento è un disco a terra.
 * ===================================================================== */

type V3 = [number, number, number];
const ahead = (cam: Cam3, d: number, dy = 0): V3 => {
  const yaw = ((cam.yaw ?? 0) * Math.PI) / 180;
  return [cam.x - Math.sin(yaw) * d, cam.y + dy, cam.z - Math.cos(yaw) * d];
};

const GroundArt: React.FC<{w: number; h: number}> = ({w, h}) => {
  const r = rand(35);
  return (
    <g>
      <rect width={w} height={h} fill={MOON_COL.grassB} />
      {Array.from({length: 80}, (_, i) => <ellipse key={i} cx={r() * w} cy={r() * h} rx={200 + r() * 500} ry={80 + r() * 200} fill={r() < 0.5 ? MOON_COL.grassA : MOON_COL.grassC} opacity={0.35} />)}
      {Array.from({length: 900}, (_, i) => {
        const x = r() * w;
        const y = r() * h;
        return <path key={`g${i}`} d={`M ${x} ${y} l -8 -24 M ${x} ${y} l 8 -20`} stroke={r() < 0.5 ? MOON_COL.grassC : '#9ac8b8'} strokeWidth={5} />;
      })}
      {Array.from({length: 220}, (_, i) => <circle key={`f${i}`} cx={r() * w} cy={r() * h} r={9} fill={r() < 0.7 ? MOON_COL.flower : '#f6d36a'} />)}
    </g>
  );
};

const SkyArt: React.FC<{w: number; h: number; t: number}> = ({w, h, t}) => {
  const r = rand(8);
  return (
    <g>
      <defs>
        <linearGradient id="tmSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#140e30" />
          <stop offset="0.6" stopColor={MOON_COL.skyA} />
          <stop offset="0.85" stopColor={MOON_COL.skyB} />
          <stop offset="1" stopColor={MOON_COL.skyC} />
        </linearGradient>
      </defs>
      <rect width={w} height={h} fill="url(#tmSky)" />
      {Array.from({length: 260}, (_, i) => <circle key={i} cx={r() * w} cy={r() * h * 0.75} r={4 + r() * 6} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(t * (0.8 + r()) + i))} />)}
      {/* la Terra */}
      <circle cx={w * 0.62} cy={h * 0.25} r={280} fill="#3f7fc8" stroke={OUT} strokeWidth={12} />
      <path d={`M ${w * 0.62 - 160} ${h * 0.25 - 40} q 90 -140 170 -20 q 20 120 -80 160 Z`} fill="#6ab070" />
      {/* catena di colline lilla con cristalli */}
      {Array.from({length: 40}, (_, i) => {
        const x = (i / 39) * w;
        const rr = 500 + ((i * 97) % 400);
        return <circle key={`h${i}`} cx={x} cy={h * 1.02 - ((i * 53) % 200)} r={rr} fill={i % 2 ? '#5a4a8a' : '#4f4280'} />;
      })}
    </g>
  );
};

const CENTER: V3 = [0, 0, -1600];
const COLS = Array.from({length: 10}, (_, i) => {
  const a = (i / 10) * Math.PI * 2;
  return {x: CENTER[0] + Math.sin(a) * 400, z: CENTER[2] + Math.cos(a) * 400, i};
});
const BATS = [
  {r: 760, h: 520, a0: 0.2, w: 1.15, s: 0.32, fur: 'copper' as const},
  {r: 900, h: 900, a0: 2.3, w: 1.0, s: 0.3, fur: 'gold' as const},
  {r: 680, h: 1150, a0: 4.0, w: 1.25, s: 0.28, fur: 'dusk' as const},
  {r: 1000, h: 650, a0: 5.2, w: 0.9, s: 0.34, fur: 'copper' as const},
  {r: 820, h: 1350, a0: 1.2, w: 1.1, s: 0.26, fur: 'gold' as const},
  {r: 600, h: 300, a0: 3.2, w: 1.3, s: 0.3, fur: 'dusk' as const},
];
const DECOR = Array.from({length: 14}, (_, i) => {
  const r = rand(i * 13 + 2);
  const a = (i / 14) * Math.PI * 2 + r() * 0.3;
  const d = 1500 + r() * 1300;
  return {x: CENTER[0] + Math.sin(a) * d, z: CENTER[2] + Math.cos(a) * d, kind: i % 3 === 0 ? 'tree' : 'crystal', seed: i + 1, s: 0.8 + r() * 0.6};
});

export const TempleScene: React.FC<{t: number}> = ({t}) => {
  const target: V3 = [0, -520, -1600];
  const az = mix(-42, 48, ramp(t, S.temple, S.fight + 0.3, 'sine.inOut'));
  const rad = mix(2400, 2050, ramp(t, S.temple, S.fight, 'sine.inOut'));
  const hgt = mix(420, 900, ramp(t, S.temple, S.fight, 'sine.inOut'));
  const cam = cam3At(t, [[S.temple - 1, lookAt(orbit(CENTER, rad, az, hgt), target, 50, 0)]]);
  const cam2 = lookAt(orbit(CENTER, rad, az, hgt), target, 50, -2 + Math.sin(t * 1.3));
  const c = cam2 ?? cam;
  const sky = ahead(c, 9000, -1700);
  return (
    <Stage3D cam={c} bg="#2a1d4e">
      <Plane x={sky[0]} y={sky[1]} z={sky[2]} w={24000} h={8000} billboard={c} px={0.1} layer={0}>
        <SkyArt w={24000} h={8000} t={t} />
      </Plane>
      <Plane z={-1600} w={10000} h={10000} rx={90} px={0.14} layer={0}>
        <GroundArt w={10000} h={10000} />
      </Plane>
      {/* basamento rotondo di pietra chiara con i gradini */}
      <Plane x={0} y={-2} z={-1600} w={1240} h={1240} rx={90} px={0.5} layer={1}>
        <g transform="translate(620 620)">
          <circle r={610} fill="#d9d4ea" stroke={OUT} strokeWidth={12} />
          <circle r={540} fill="#c8c2dc" stroke={OUT} strokeWidth={8} />
          <circle r={470} fill="#e6e2f2" stroke={OUT} strokeWidth={8} />
          {Array.from({length: 16}, (_, i) => <line key={i} x1={0} y1={0} x2={Math.cos((i / 16) * Math.PI * 2) * 470} y2={Math.sin((i / 16) * Math.PI * 2) * 470} stroke="#b8b2cc" strokeWidth={6} />)}
          <circle r={140} fill="#2f5fc8" opacity={0.35} />
        </g>
      </Plane>
      {DECOR.map((d, i) => (
        <Plane key={`d${i}`} x={d.x} y={0} z={d.z} w={700} h={700} anchor="bottom" billboard={c}>
          <g transform={`translate(350 690) scale(${d.s})`}>{d.kind === 'tree' ? <MoonTree x={0} y={0} s={1.2} t={t} seed={d.seed} /> : <Crystals x={0} y={0} s={1.3} seed={d.seed} t={t} />}</g>
        </Plane>
      ))}
      {COLS.map((k) => (
        <Plane key={`c${k.i}`} x={k.x} y={0} z={k.z} w={200} h={780} anchor="bottom" billboard={c}>
          <g transform="translate(100 760)">
            <SapphireColumn h={700} t={t} i={k.i} />
          </g>
        </Plane>
      ))}
      <Plane x={0} y={-700} z={-1600} w={1200} h={760} anchor="bottom" billboard={c} depthBias={-10}>
        <g transform="translate(600 740)">
          <TempleDome w={1020} t={t} />
        </g>
      </Plane>
      {BATS.map((b, i) => {
        const a = b.a0 + (t - S.temple) * b.w;
        const x = CENTER[0] + Math.sin(a) * b.r;
        const z = CENTER[2] + Math.cos(a) * b.r;
        const y = -b.h + Math.sin(t * 2 + i) * 40;
        return (
          <Plane key={`b${i}`} x={x} y={y} z={z} w={500} h={300} billboard={c}>
            <g transform={`translate(250 260) scale(${b.s}) rotate(${Math.cos(a) * 12})`}>
              <ManBat t={t} flap={t * (2.4 + i * 0.15) + i * 0.3} expr={i % 2 ? 'happy' : 'smug'} fur={b.fur} seed={i + 30} />
            </g>
          </Plane>
        );
      })}
      {/* uno passa vicinissimo alla camera all'inizio */}
      {t < C.around + 0.4 && (() => {
        const k = ramp(t, S.temple - 0.1, C.around + 0.4, 'linear');
        const p = ahead(c, mix(500, 380, k), -60);
        const yaw = ((c.yaw ?? 0) * Math.PI) / 180;
        const side = mix(-700, 700, k);
        return (
          <Plane x={p[0] + Math.cos(yaw) * side} y={p[1] - 80} z={p[2] - Math.sin(yaw) * side} w={600} h={400} billboard={c} depthBias={-100}>
            <g transform="translate(300 360) scale(0.4) rotate(14)">
              <ManBat t={t} flap={t * 3.2} expr="happy" seed={44} />
            </g>
          </Plane>
        );
      })()}
    </Stage3D>
  );
};
