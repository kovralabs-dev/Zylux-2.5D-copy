import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {OUT} from '../../lib/Character';
import {emuFootfalls, emuX, FootDust} from '../../lib/Emu';
import {Glint, Zoomlines, fbm} from '../../lib/fx';
import {Cam, blinkAt, camAt, clamp, mix, rand, ramp} from '../../lib/kit';
import {ArmyTruck, Dam, GumTree, LewisGun, OutbackSky, RedEarth, Saltbush, Windmill} from '../../lib/setsOutback';
import {Emu2, FLOOR, Shot2D, Who2, fieldLayers, flick, headTurn, hop, land, spring, wob} from './common';
import {C, S} from './cues';

/* =====================================================================
 * INQUADRATURE 2.5D (2ª parte) di "The Emu War": la mandria che si divide, gli spari fuori tiro, l'imboscata alla diga,
 * la mitragliatrice che si inceppa, il camion con la mitragliatrice, l'inseguimento e il "cartone animato d'epoca".
 * ===================================================================== */

/* ---------------------------------------------------------------- 10 · "THE EMUS SPLIT INTO TINY GROUPS…" (dall'alto) */
type G = {dir: 1 | -1; vy: number; ds: number; members: {x: number; y: number; s: number; ph: number}[]};
const GROUPS: G[] = [
  {dir: -1, vy: -40, ds: -0.1, members: [{x: 420, y: 930, s: 0.4, ph: 0}, {x: 470, y: 960, s: 0.42, ph: 0.5}, {x: 380, y: 980, s: 0.43, ph: 0.25}]},
  {dir: 1, vy: -60, ds: -0.12, members: [{x: 600, y: 920, s: 0.4, ph: 0.1}, {x: 650, y: 950, s: 0.41, ph: 0.6}]},
  {dir: 1, vy: 160, ds: 0.3, members: [{x: 600, y: 1030, s: 0.47, ph: 0.3}, {x: 660, y: 1060, s: 0.48, ph: 0.8}, {x: 560, y: 1080, s: 0.5, ph: 0.55}]},
  {dir: -1, vy: 140, ds: 0.28, members: [{x: 460, y: 1060, s: 0.48, ph: 0.15}, {x: 410, y: 1100, s: 0.5, ph: 0.7}]},
];
export const SplitScene: React.FC<{t: number}> = ({t}) => {
  const go = C.split + 0.02;
  const after = Math.max(0, t - go);
  const turnL = flick(t, [[0, 0], [go + 0.1, -1], [go + 0.55, 1], [go + 1.0, -1], [go + 1.45, 1]], 0.14);
  return (
    <Shot2D
      id="split"
      t={t}
      camFn={(tt) => ({x: 540, y: 1060 - (tt - S.split) * 10, z: 1.22})}
      bg="#f2a24e"
      layers={fieldLayers({
        t,
        horizon: 520,
        sun: [820, 360],
        y0: 600,
        y1: 1500,
        rows: 6,
        push: GROUPS.flatMap((g) => g.members.map((m) => ({x: m.x + g.dir * emuX(after, 1.0, 'run', m.s), y: m.y + g.vy * after * 0.6, r: 70}))),
        mid: (
          <g>
            {GROUPS.flatMap((g, gi) =>
              g.members.map((m, i) => {
                const walking = t < go;
                const x = walking ? m.x + emuX(t - S.split, 0.9, 'walk', m.s) * 0.4 : m.x + emuX((go - S.split), 0.9, 'walk', m.s) * 0.4 + g.dir * emuX(after, 1.0, 'run', m.s);
                const y = m.y + g.vy * after * 0.6;
                const s = m.s * (1 + g.ds * after);
                return (
                  <Emu2 key={`${gi}${i}`} x={x} y={y} s={s} dir={walking ? 1 : g.dir} t={t} gait={walking ? 'walk' : 'run'} phase={walking ? m.ph + t * 0.9 : m.ph + after * 1.0} expr={walking ? 'neutral' : 'happy'} seed={gi * 10 + i + 80} />
                );
              }),
            )}
          </g>
        ),
        front: (
          <g>
            <g transform="translate(560 2000)">
              <LewisGun t={t} s={1.0} aim={turnL * 8} tripod={false} />
            </g>
            <Who2 who="sergeant" x={170} y={2130} s={0.85} expr="worried" back={turnL > -0.2 && turnL < 0.2} side={turnL < -0.2 ? -1 : turnL > 0.2 ? 1 : undefined} t={t} seed={2} shadow={false} />
            <Who2 who="gunner" x={920} y={2130} s={0.85} expr="surprised" back={turnL > -0.2 && turnL < 0.2} side={turnL < -0.2 ? 1 : turnL > 0.2 ? -1 : undefined} t={t} seed={3} shadow={false} />
          </g>
        ),
        frontDepth: 1.1,
        fg: false,
      })}
    />
  );
};

/* ---------------------------------------------------------------- 11 · "…AND SPRINTED OUT OF RANGE." Colpi che cadono corti */
export const RangeScene: React.FC<{t: number}> = ({t}) => {
  const fireA = C.sprinted + 0.12;
  const firing = t > fireA && t < S.ambush + 0.3;
  const tt = t - S.range;
  const emus = [0, 1, 2].map((i) => ({x: 760 + i * 95 + emuX(tt, 1.0, 'run', 0.36), y: 1060 + i * 16, s: 0.36}));
  const turn = headTurn(t, C.range + 0.05, true, 0.1);
  return (
    <Shot2D
      id="range"
      t={t}
      camFn={(x) => ({x: 520 + (x - S.range) * 40, y: 920, z: 1.04})}
      hand={firing ? 1.6 : 0.6}
      bg="#f2a24e"
      layers={fieldLayers({
        t,
        wheat: false,
        mid: (
          <g>
            {/* sbuffi di polvere dove cadono i colpi: sempre troppo corti */}
            {firing &&
              Array.from({length: 18}, (_, i) => {
                const at = fireA + 0.12 + i * 0.08;
                const u = (t - at) / 0.5;
                if (u < 0 || u > 1) return null;
                const r = rand(i * 13 + 2);
                const x = 560 + r() * 200 + i * 6;
                return <circle key={i} cx={x} cy={1120 - u * 40} r={14 + u * 46} fill="#c98a5a" opacity={(1 - u) * 0.8} />;
              })}
            {emus.map((e, i) => (
              <Emu2 key={i} x={e.x} y={e.y} s={e.s} t={t} gait="run" phase={i * 0.3 + tt * 1.0} expr="smug" head={i === 1 ? turn.head : 'side'} turn={i === 1 ? turn.turn : 0} seed={90 + i} />
            ))}
            {/* scie dei proiettili */}
            {firing &&
              Array.from({length: 6}, (_, i) => {
                const u = ((t * 8 + i / 6) % 1);
                const x = mix(420, 700, u);
                return <path key={i} d={`M ${x} ${1078 + u * 40} l 60 ${8}`} stroke="#ffe7a0" strokeWidth={5} opacity={0.8 * (1 - u)} strokeLinecap="round" />;
              })}
            <g transform="translate(380 1300)">
              <LewisGun t={t} s={0.95} fire={firing ? 1 : 0} aim={-2} />
            </g>
            {/* bossoli espulsi */}
            {firing &&
              Array.from({length: 5}, (_, i) => {
                const u = ((t * 6 + i / 5) % 1);
                return <rect key={i} x={260 - u * 60} y={1080 - 140 * u + 300 * u * u} width={9} height={22} rx={4} fill="#d9a83a" stroke={OUT} strokeWidth={3} transform={`rotate(${u * 720} ${260 - u * 60} ${1080 - 140 * u + 300 * u * u})`} />;
              })}
            <Who2 who="gunner" x={200} y={FLOOR} s={0.95} expr={t < C.range + 0.2 ? 'angry' : 'worried'} side={1} armR={70 + (firing ? Math.sin(t * 60) * 4 : 0)} armL={60} look={0.8} t={t} seed={3} />
          </g>
        ),
      })}
    />
  );
};

/* ---------------------------------------------------------------- 12 · "AT AN AMBUSH NEAR A DAM," dietro il cespuglio, rametti sul cappello */
const Twig: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <path d="M 0 0 L 0 -90 M 0 -40 L -30 -70 M 0 -60 L 28 -88" stroke="#5a3a20" strokeWidth={7} strokeLinecap="round" />
    {[[-30, -74], [28, -92], [0, -96], [-14, -50]].map(([a, b], i) => <ellipse key={i} cx={a} cy={b} rx={16} ry={9} fill="#7f8c4a" stroke={OUT} strokeWidth={4} transform={`rotate(${i * 50} ${a} ${b})`} />)}
  </g>
);
const ambushCam = (t: number): Cam =>
  camAt(t, [
    [S.ambush, {x: 540, y: 1160, z: 1.14}],
    [C.dam - 0.15, {x: 560, y: 1120, z: 1.12}, 'sine.inOut'],
    [C.dam + 0.35, {x: 620, y: 960, z: 0.98}, 'power3.inOut'],
    [S.thousand, {x: 630, y: 950, z: 0.97}, 'sine.out'],
  ]);
export const DamSet: React.FC<{t: number}> = ({t}) => (
  <g>
    <g transform="translate(930 1080)">
      <Windmill t={t} s={0.85} speed={0.8} />
    </g>
    <g transform="translate(560 1150)">
      <Dam t={t} w={820} h={150} />
    </g>
    <GumTree x={110} y={1080} s={0.6} seed={4} t={t} />
  </g>
);
export const AmbushScene: React.FC<{t: number}> = ({t}) => {
  const duck = (k: number) => {
    const d = ramp(t, C.ambush - 0.05 + k * 0.04, C.ambush + 0.1 + k * 0.04, 'power2.in') * (1 - ramp(t, C.ambush + 0.5 + k * 0.06, C.ambush + 0.75 + k * 0.06, 'back.out(2)'));
    return d * 70 + Math.sin(t * 2.4 + k) * 4;
  };
  return (
    <Shot2D
      id="ambush"
      t={t}
      camFn={ambushCam}
      bg="#f2a24e"
      layers={fieldLayers({
        t,
        horizon: 940,
        sun: [760, 760],
        wheat: false,
        mid: <DamSet t={t} />,
        front: (
          <g>
            {[{w: 'sergeant' as const, x: 300, k: 0, look: 0.6}, {w: 'gunner' as const, x: 520, k: 1, look: 0.8}, {w: 'meredith' as const, x: 750, k: 2, look: -0.5}].map((c) => (
              <g key={c.w}>
                <Who2 who={c.w} x={c.x} y={1660} dy={duck(c.k)} s={0.92} expr="sly" look={c.look} t={t} seed={c.k + 2} shadow={false} />
                {c.w !== 'meredith' && <Twig x={c.x - 60} y={1660 + duck(c.k) - 690} r={-14} />}
                {c.w !== 'meredith' && <Twig x={c.x + 70} y={1660 + duck(c.k) - 680} r={18} />}
              </g>
            ))}
            <g transform="translate(980 1550)">
              <LewisGun t={t} s={0.8} tripod={false} aim={-4} />
            </g>
            <g transform="translate(540 1830)">
              <Saltbush s={1.9} seed={3} t={t} shake={ramp(t, C.ambush - 0.05, C.ambush + 0.1) * (1 - ramp(t, C.ambush + 0.3, C.ambush + 0.5))} />
            </g>
          </g>
        ),
        frontDepth: 1.06,
        fg: false,
      })}
    />
  );
};

/* ---------------------------------------------------------------- 13 · "A THOUSAND BIRDS WALKED RIGHT IN…" la processione verso l'acqua */
const WALK_F = 1.25;
export const ThousandScene: React.FC<{t: number}> = ({t}) => {
  const tt = t - S.thousand;
  const line = (row: number) =>
    Array.from({length: 9}, (_, i) => {
      const s = row ? 0.42 : 0.6;
      const x = 330 + i * (row ? 150 : 210) - emuX(tt, WALK_F, 'walk', s) + (row ? 60 : 0);
      return {x, y: row ? 1040 : 1150, s, ph: i * 0.37 + row * 0.2, i};
    });
  const grin = t > C.rightIn - 0.1;
  return (
    <Shot2D
      id="thousand"
      t={t}
      camFn={(x) => camAt(x, [[S.thousand, {x: 560, y: 980, z: 1.0}], [C.rightIn, {x: 520, y: 1000, z: 1.06}, 'sine.inOut'], [S.jammed, {x: 420, y: 1060, z: 1.2}, 'power2.inOut']])}
      bg="#f2a24e"
      layers={fieldLayers({
        t,
        horizon: 900,
        sun: [700, 720],
        wheat: false,
        mid: (
          <g>
            <DamSet t={t} />
            {[...line(1), ...line(0)].map((e) => (
              <Emu2 key={`${e.y}${e.i}`} x={e.x} y={e.y} s={e.s} dir={-1} t={t} gait="walk" phase={e.ph + tt * WALK_F} expr="neutral" seed={100 + e.i + (e.y > 1100 ? 20 : 0)} />
            ))}
          </g>
        ),
        front: (
          <g>
            <Who2 who="gunner" x={130} y={2000} s={0.95} expr={grin ? 'excited' : 'sly'} look={0.9} t={t} seed={3} shadow={false} />
            <g transform="translate(270 1760)">
              <LewisGun t={t} s={0.95} tripod={false} aim={3} />
            </g>
            <g transform="translate(90 2040)">
              <Saltbush s={1.3} seed={6} t={t} />
            </g>
            {grin && <Glint x={120} y={1400} t={t} at={C.rightIn - 0.05} d={0.4} s={1.1} />}
          </g>
        ),
        frontDepth: 1.12,
        fg: false,
      })}
    />
  );
};

/* ---------------------------------------------------------------- 14 · "…AND THE GUN JAMMED." */
export const JammedScene: React.FC<{t: number}> = ({t}) => {
  const jam = ramp(t, C.jammed, C.jammed + 0.4, 'power2.out');
  const pull = spring(t, C.gun - 0.05, 0.2) - (t > C.jammed ? 0 : 0);
  const shock = t > C.jammed;
  const hatJump = hop(t, C.jammed + 0.02, 0.3, 40);
  const look = headTurn(t, C.jammed + 0.15, true, 0.1);
  const flee = Math.max(0, t - (C.jammed + 0.45));
  return (
    <Shot2D
      id="jammed"
      t={t}
      camFn={() => ({x: 560, y: 1000, z: 1.18})}
      bg="#f2a24e"
      layers={[
        ...fieldLayers({
          t,
          horizon: 900,
          sun: [700, 720],
          wheat: false,
          fg: false,
          mid: (
            <g>
              <DamSet t={t} />
              {[0, 1, 2, 3, 4].map((i) => (
                <Emu2
                  key={i} x={560 + i * 110 + emuX(flee, 2, 'run', 0.4)} y={1150 + (i % 2) * 10} s={0.4} dir={flee > 0 ? 1 : -1} t={t} gait={flee > 0 ? 'run' : 'stand'} phase={i * 0.3 + flee * 2}
                  peck={t < C.jammed + 0.1 ? clamp(Math.sin(t * 4 + i)) * 0.9 : 0} head={flee > 0 ? 'side' : look.head} turn={look.turn} expr={t > C.jammed ? 'surprised' : 'neutral'} seed={130 + i}
                />
              ))}
            </g>
          ),
        }),
        {
          depth: 1.1,
          node: (
            <g>
              <Who2
                who="gunner" x={300} y={1720} s={1.3} expr={shock ? 'surprised' : 'excited'} side={shock ? undefined : 1} look={shock ? -0.4 : 0.8} armR={70 + pull * 8} armL={shock ? spring(t, C.jammed, 0.3) * 120 : 50}
                t={t} seed={3} dy={hatJump.dy * 0.3} sq={wob(t, C.jammed, 0.7, 5, 6)}
              />
              <g transform={`translate(${560 + wob(t, C.jammed, 10, 6, 6)} 1690)`}>
                <LewisGun t={t} s={1.3} jam={jam} aim={wob(t, C.jammed, 3, 5, 6)} />
              </g>
              {shock && <Zoomlines x={360} y={950} t={t} at={C.jammed} d={0.4} color="#fff3cf" />}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 15 · "SO THEY MOUNTED A GUN ON A TRUCK." */
export const TruckScene: React.FC<{t: number}> = ({t}) => {
  const g = land(t, C.mounted + 0.1, 600, 0.24);
  const go = C.truck + 0.05;
  const squat = ramp(t, go - 0.18, go, 'power2.out') * (1 - ramp(t, go, go + 0.15));
  const dx = t > go ? 1400 * Math.pow(t - go, 2) : 0;
  const tx = 420 + dx;
  const j = hop(t, C.mounted + 0.4, 0.38, 120);
  const onBed = t > C.mounted + 0.4;
  const jolt = t > go ? Math.exp(-(t - go) * 4) : 0;
  return (
    <Shot2D
      id="truck"
      t={t}
      camFn={(x) => ({x: 500 + Math.max(0, x - go) * 160, y: 880, z: 1.0})}
      bg="#f2a24e"
      layers={fieldLayers({
        t,
        y1: 1140,
        rows: 4,
        mid: (
          <g>
            <g transform={`translate(${tx} ${FLOOR + 30})`}>
              <ArmyTruck
                s={1.4} spin={dx / (2 * Math.PI * 80 * 1.4)} bounce={t > go ? Math.abs(Math.sin(t * 18)) * 7 : 0} tilt={-squat * 3 + jolt * 2 + wob(t, C.mounted + 0.1, 0.8, 4, 6)}
                driver={<g transform="translate(150 -250) scale(0.42)"><Who2 who="meredith" x={0} y={0} s={1} expr="smug" side={1} t={t} seed={5} shadow={false} /></g>}
              >
                {g.on && (
                  <g transform={`translate(-150 ${-250 + g.dy}) scale(${g.sx} ${g.sy})`}>
                    <LewisGun t={t} s={0.62} aim={4} />
                  </g>
                )}
                {onBed && <Who2 who="gunner" x={-330} y={-250} dy={j.dy} sq={j.sq} s={0.62} expr={t > go ? 'surprised' : 'excited'} side={1} armR={60} armL={t > go ? 130 : 20} t={t} seed={3} shadow={false} />}
                <Who2 who="sergeant" x={-40} y={-250} s={0.62} expr="smug" armL={t > go ? 140 : 10} t={t} seed={2} shadow={false} />
              </ArmyTruck>
            </g>
            {!onBed && <Who2 who="gunner" x={mix(-60, 20, ramp(t, S.truck, C.mounted + 0.3))} y={FLOOR + 30} dy={j.dy} sq={j.sq} s={0.88} expr="excited" side={1} walk={t < C.mounted + 0.3 ? t * 11 : undefined} t={t} seed={3} />}
            {t > go &&
              [0, 1, 2, 3, 4, 5].map((i) => {
                const u = clamp((t - go - i * 0.06) / 0.8);
                if (u <= 0) return null;
                return <circle key={i} cx={tx - 560 - u * 300 + i * 40} cy={FLOOR - 20 - u * 140} r={70 + u * 180} fill="#d29a68" opacity={(1 - u) * 0.75} />;
              })}
          </g>
        ),
      })}
    />
  );
};

/* ---------------------------------------------------------------- 16 · "THE EMUS OUTRAN IT." carrellata laterale col camion che sobbalza */
const V = 900; // velocità del camion (px/s)
/** Posizione relativa al camion dell'emù vicino: arriva da dietro, si affianca e guarda nella cabina, poi sorpassa
 * e resta davanti (fino alla fine del "cartone"). */
const nearRel = (t: number) => {
  const a = S.outran;
  const look = C.outran + 0.2;
  const pass = C.outran + 0.85;
  const ahead = pass + 0.55;
  if (t < a) return -760;
  if (t < look) return mix(-760, -10, ramp(t, a, look, 'power2.out'));
  if (t < pass) return -10 + Math.sin((t - look) * 9) * 8;
  if (t < ahead) return mix(-10, 360, ramp(t, pass, ahead, 'sine.inOut'));
  return 360 + Math.sin((t - ahead) * 2.2) * 26;
};
/** Fase della corsa integrata dalla velocità a terra (piedi fermi sul terreno che scorre). */
const runPhase = (relFn: (t: number) => number, t: number, s: number, t0: number) => {
  let ph = 0;
  const dt = 1 / 60;
  for (let x = t0; x < t; x += dt) {
    const v = V + (relFn(x + dt) - relFn(x)) / dt;
    ph += (v * 0.36 * dt) / (300 * s);
  }
  return ph;
};
const ScrollGround: React.FC<{t: number; y: number}> = ({t, y}) => {
  const off = (k: number, sp: number, w: number) => (((-t * V * sp) % w) + w) % w;
  return (
    <g>
      <RedEarth y={y - 360} x0={-200} w={1500} />
      {Array.from({length: 14}, (_, i) => {
        const x = ((i * 190 + off(0, 1, 2660)) % 2660) - 400;
        const r = rand(i * 7);
        return <ellipse key={i} cx={x} cy={y + 20 + r() * 260} rx={14 + r() * 26} ry={6 + r() * 8} fill="#8a4428" opacity={0.7} />;
      })}
      {Array.from({length: 6}, (_, i) => {
        const x = ((i * 520 + off(0, 0.55, 3120)) % 3120) - 500;
        return <Saltbush key={i} s={0.35} seed={i + 1} t={t} />;
      }).map((n, i) => (
        <g key={i} transform={`translate(${((i * 520 + off(0, 0.55, 3120)) % 3120) - 500} ${y - 330})`}>{n}</g>
      ))}
    </g>
  );
};
export const OutranScene: React.FC<{t: number; oldie?: boolean}> = ({t, oldie}) => {
  const bounce = Math.abs(Math.sin(t * 13)) * 10 + Math.max(0, Math.sin(t * 3.1)) * 18;
  const pitch = Math.sin(t * 6.5) * 1.6;
  const near = nearRel(t);
  const far = (x: number) => -500 + (x - S.outran) * 520;
  const nearPh = runPhase(nearRel, t, 0.95, S.outran);
  const farPh = runPhase((x) => far(x), t, 0.62, S.outran);
  const wink = t > C.cartoon - 0.02 && t < C.cartoon + 0.5;
  const turn = headTurn(t, C.outran + 0.25, true, 0.1);
  const winkTurn = headTurn(t, C.cartoon - 0.12, true, 0.1);
  const front = t > C.cartoon - 0.12 ? winkTurn : turn;
  const lookIn = t > C.outran + 0.25 && t < C.outran + 0.9;
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(${-((t * V * 0.06) % 300)} 0)`}>
          <OutbackSky t={t} horizon={880} sunX={860} sunY={620} rays={0.4} x0={-300} w={1800} />
        </g>
        <ScrollGround t={t} y={1240} />
        {/* emù lontano (dall'altra parte del camion) */}
        <g transform={`translate(${330 + far(t)} 1180)`}>
          <Emu2 x={0} y={0} s={0.62} t={t} gait="run" phase={farPh} expr="happy" seed={150} />
        </g>
        <g transform={`translate(330 ${FLOOR + 20})`}>
          <ArmyTruck
            s={1.25} spin={(t * V) / (2 * Math.PI * 80 * 1.25)} bounce={bounce} tilt={pitch}
            driver={<g transform="translate(150 -250) scale(0.42)"><Who2 who="meredith" x={0} y={0} s={1} expr={lookIn ? 'surprised' : 'angry'} side={1} look={lookIn ? -1 : 1} t={t} seed={5} shadow={false} /></g>}
          >
            <g transform={`translate(-150 ${-250 - bounce * 0.4}) rotate(${Math.sin(t * 30) * 3})`}>
              <LewisGun t={t} s={0.62} aim={Math.sin(t * 17) * 6} fire={Math.sin(t * 2) > 0 ? 1 : 0} />
            </g>
            <Who2 who="gunner" x={-330} y={-250} dy={-Math.abs(Math.sin(t * 13 + 0.6)) * 40} s={0.62} expr="worried" side={1} armR={70} armL={140} t={t} seed={3} shadow={false} rot={Math.sin(t * 9) * 5} />
          </ArmyTruck>
        </g>
        {/* emù vicino: sorpassa, poi corre accanto alla cabina guardando dentro */}
        <g transform={`translate(${330 + near} ${FLOOR + 190})`}>
          <Emu2 x={0} y={0} s={0.95} t={t} gait="run" phase={nearPh + 0.3} expr={wink ? 'happy' : lookIn ? 'smug' : 'happy'} head={front.head} turn={front.turn} wink={wink} look={-0.5} seed={151} />
        </g>
        <FootDust puffs={emuFootfalls(t, 1.6, 'run', (x) => 330 + nearRel(x) - (t - x) * V, 1, 0.95)} y={FLOOR + 190} s={0.95} />
        {!oldie &&
          Array.from({length: 7}, (_, i) => {
            const y = 300 + i * 230;
            const x = ((-(t * 2600) - i * 300) % 1600 + 1600) % 1600;
            return <path key={i} d={`M ${x} ${y} l 240 0`} stroke="#fff3d8" strokeWidth={6} opacity={0.35} strokeLinecap="round" />;
          })}
      </svg>
    </div>
  );
};

/* ---------------------------------------------------------------- 17 · "SOUNDS LIKE A CARTOON?" la stessa corsa diventa un cartone d'epoca */
export const CartoonScene: React.FC<{t: number}> = ({t}) => {
  const frame = useCurrentFrame();
  const tt = Math.floor(t * 12) / 12; // animazione "a passo due" da cartone degli anni '30
  const r = rand(frame * 31 + 7);
  const jitter = (r() - 0.5) * 6;
  return (
    <AbsoluteFill style={{background: '#100c08'}}>
      <AbsoluteFill style={{filter: 'grayscale(1) sepia(0.55) contrast(1.35) brightness(1.08)', transform: `translateY(${jitter}px)`}}>
        <OutranScene t={tt} oldie />
      </AbsoluteFill>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {/* graffi e polvere della pellicola */}
        {Array.from({length: 3}, (_, i) => (
          <path key={i} d={`M ${r() * 1080} 0 L ${r() * 1080} 1920`} stroke="#f4ead2" strokeWidth={1.5 + r() * 2} opacity={0.35 + r() * 0.3} />
        ))}
        {Array.from({length: 10}, (_, i) => (
          <circle key={`d${i}`} cx={r() * 1080} cy={r() * 1920} r={1.5 + r() * 4} fill={i % 2 ? '#1a120a' : '#f4ead2'} opacity={0.7} />
        ))}
        <rect x={0} y={0} width={1080} height={1920} fill="none" stroke="#100c08" strokeWidth={90} rx={160} />
      </svg>
      <AbsoluteFill style={{background: `rgba(255,240,210,${(r() - 0.5) * 0.08 + 0.02})`}} />
    </AbsoluteFill>
  );
};

