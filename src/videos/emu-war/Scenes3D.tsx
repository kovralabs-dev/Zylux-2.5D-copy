import React from 'react';
import {OUT} from '../../lib/Character';
import {Emu, emuX} from '../../lib/Emu';
import {FONT_HAND, FONT_STENCIL} from '../../lib/fonts';
import {clamp, rand, ramp} from '../../lib/kit';
import {Cam3, Plane, Stage3D, cam3At, lookAt} from '../../lib/Stage3D';
import {C, S} from './cues';

/* =====================================================================
 * MOMENTO 3D di "The Emu War" (palco 3D a teatrino di carta, camera vera):
 *  "About twenty thousand emus…": la camera parte bassa tra le spighe, davanti al cartello del conteggio,
 *  e sale a gru sopra il campo fino a scoprire la mandria sterminata fino all'orizzonte.
 * ===================================================================== */

type V3 = [number, number, number];
const ahead = (cam: Cam3, d: number, dy = 0): V3 => {
  const yaw = ((cam.yaw ?? 0) * Math.PI) / 180;
  return [cam.x - Math.sin(yaw) * d, cam.y + dy, cam.z - Math.cos(yaw) * d];
};

const FieldArt: React.FC<{w: number; h: number}> = ({w, h}) => {
  const r = rand(17);
  return (
    <g>
      <defs>
        <linearGradient id="herdField" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9a24a" />
          <stop offset="1" stopColor="#e9b75a" />
        </linearGradient>
      </defs>
      <rect width={w} height={h} fill="url(#herdField)" />
      {Array.from({length: 60}, (_, i) => (
        <rect key={i} x={0} y={(i / 60) * h} width={w} height={h / 140} fill="#c9903a" opacity={0.5} />
      ))}
      {Array.from({length: 40}, (_, i) => (
        <ellipse key={`p${i}`} cx={r() * w} cy={r() * h} rx={300 + r() * 600} ry={120 + r() * 300} fill="#a8692e" opacity={0.35} />
      ))}
    </g>
  );
};

const SkyArt: React.FC<{w: number; h: number}> = ({w, h}) => (
  <g>
    <defs>
      <linearGradient id="herdSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f2a24e" />
        <stop offset="0.7" stopColor="#f7c77a" />
        <stop offset="1" stopColor="#ffe2a8" />
      </linearGradient>
      <radialGradient id="herdSun">
        <stop offset="0" stopColor="#fff6d8" stopOpacity={1} />
        <stop offset="0.12" stopColor="#fff1c2" stopOpacity={0.9} />
        <stop offset="1" stopColor="#fff1c2" stopOpacity={0} />
      </radialGradient>
    </defs>
    <rect width={w} height={h} fill="url(#herdSky)" />
    <circle cx={w * 0.62} cy={h * 0.78} r={h * 0.5} fill="url(#herdSun)" />
    <path d={`M 0 ${h * 0.9} Q ${w * 0.3} ${h * 0.82} ${w * 0.55} ${h * 0.88} T ${w} ${h * 0.86} L ${w} ${h} L 0 ${h} Z`} fill="#b9705a" opacity={0.6} />
  </g>
);

const HERD = (() => {
  const r = rand(23);
  return Array.from({length: 46}, (_, i) => {
    const z = -500 - Math.pow(r(), 0.8) * 6500;
    const x = (r() - 0.5) * (1400 + (-z) * 0.9);
    return {x, z, seed: i + 300, dir: (r() < 0.5 ? -1 : 1) as 1 | -1, mode: r() < 0.45 ? 'peck' : 'walk', ph: r()};
  });
})();

export const HerdScene: React.FC<{t: number}> = ({t}) => {
  const cam = cam3At(t, [
    [S.herd, lookAt([140, -220, 700], [0, -250, -600], 50, 0)],
    [C.twenty + 0.1, lookAt([120, -320, 560], [0, -240, -900], 50, -1), 'sine.inOut'],
    [C.emus + 0.3, lookAt([-80, -1900, 1500], [0, 0, -2600], 50, -3), 'power2.inOut'],
    [S.farm + 0.3, lookAt([-140, -2300, 1300], [0, 0, -3000], 50, -4), 'sine.out'],
  ]);
  const sky = ahead(cam, 14000, -3200);
  const count = Math.round(ramp(t, C.twenty - 0.05, C.emus + 0.1, 'power2.out') * 20000);
  return (
    <Stage3D cam={cam} bg="#f2a24e">
      <Plane x={sky[0]} y={sky[1]} z={sky[2]} w={26000} h={9000} billboard={cam} px={0.12} layer={0}>
        <SkyArt w={26000} h={9000} />
      </Plane>
      <Plane z={-5200} w={18000} h={13000} rx={90} px={0.12} layer={0}>
        <FieldArt w={18000} h={13000} />
      </Plane>
      {HERD.map((e, i) => {
        const walk = e.mode === 'walk';
        const x = e.x + (walk ? e.dir * emuX(t - S.herd, 0.5, 'walk', 0.95) : 0);
        return (
          <Plane key={i} x={x} y={0} z={e.z} w={460} h={720} anchor="bottom" billboard={cam}>
            <g transform={`translate(230 700) scale(${0.95 * e.dir} 0.95)`}>
              <Emu t={t} gait={walk ? 'walk' : 'stand'} phase={e.ph + (t - S.herd) * 0.5} peck={walk ? 0 : clamp(0.5 + Math.sin(t * 4 + e.ph * 9) * 0.8)} expr="happy" seed={e.seed} />
            </g>
          </Plane>
        );
      })}
      {/* spighe vicine alla camera (danno profondità quando la camera sale) */}
      {[-260, -420, -620].map((z, k) => (
        <Plane key={`w${k}`} x={0} y={0} z={z} w={1800} h={300} anchor="bottom" layer={2}>
          {Array.from({length: 46}, (_, i) => {
            const x = i * 40 + ((k * 13) % 20);
            const b = Math.sin(t * 1.4 + i * 0.5 + k) * 8;
            return (
              <g key={i}>
                <path d={`M ${x} 300 Q ${x + b * 0.4} 200 ${x + b} ${110 + (i % 3) * 20}`} stroke="#c38e34" strokeWidth={5} fill="none" />
                {[0, 1, 2, 3, 4].map((g) => {
                  const cy = 112 + (i % 3) * 20 - g * 12;
                  const cx = x + b + (b / 60) * g * 12;
                  return (
                    <g key={g}>
                      <ellipse cx={cx - 5} cy={cy} rx={5} ry={8} fill="#f3c65e" transform={`rotate(${b - 25} ${cx - 5} ${cy})`} />
                      <ellipse cx={cx + 5} cy={cy} rx={5} ry={8} fill="#e6b04a" transform={`rotate(${b + 25} ${cx + 5} ${cy})`} />
                    </g>
                  );
                })}
                <path d={`M ${x + b} ${60 + (i % 3) * 20} l ${b * 0.2} -26`} stroke="#f8dc94" strokeWidth={2} />
              </g>
            );
          })}
        </Plane>
      ))}
      {/* cartello del conteggio piantato nel campo */}
      <Plane x={-250} y={0} z={-180} w={420} h={520} anchor="bottom" layer={2}>
        <rect x={196} y={200} width={28} height={320} fill="#6a4628" stroke={OUT} strokeWidth={6} />
        <rect x={20} y={20} width={380} height={230} rx={10} fill="#8a6a3e" stroke={OUT} strokeWidth={8} />
        <text x={210} y={92} textAnchor="middle" fontFamily={FONT_STENCIL} fontSize={56} fill="#2a1a0e">EMUS</text>
        <text x={210} y={200} textAnchor="middle" fontFamily={FONT_HAND} fontSize={92} fill="#fff4dc">{count.toLocaleString('en-US')}</text>
      </Plane>
    </Stage3D>
  );
};

