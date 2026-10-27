import React from 'react';
import {OUT} from '../../lib/Character';
import {FootDust, emuFootfalls, emuX} from '../../lib/Emu';
import {FONT_HAND, FONT_PRINT, FONT_STENCIL, FONT_TITLE} from '../../lib/fonts';
import {camAt, clamp, mix, rand, ramp} from '../../lib/kit';
import {BigNumber} from '../../lib/propsDumb';
import {MapArrow} from '../../lib/propsWW2';
import {AmmoCrate, ArmyTruck, Dam, Fence, LewisGun, RedEarth, ReportSheet, Saltbush, TankShadow, TermiteMound, WheatField} from '../../lib/setsOutback';
import {Puff, WavingFlag} from '../../lib/setsSea';
import {Binoculars} from '../emu-war/Scenes1';
import {C, S} from './cues';
import {Earth, EmuAt, outbackBack} from './Emus1';
import {P, Shot16, handPos, lip, spring} from './kit';

/* =====================================================================
 * 2 · LA GRANDE GUERRA DEGLI EMÙ, seconda metà: il disastro, fuori tiro, il branco che si divide, l'imboscata alla
 * diga e la mitragliatrice inceppata, il camion sul terreno accidentato, l'emù nello sterzo, il capo branco nero,
 * il rapporto (9.860 colpi, 986 uccelli), "la divisione di emù", i carri armati, l'esercito che torna a casa.
 * ===================================================================== */

/** Polvere che si alza (sbuffi tondi color terra). */
const DustCloud: React.FC<{x: number; y: number; t: number; at: number; s?: number; n?: number; dur?: number}> = ({x, y, t, at, s = 1, n = 7, dur = 1.4}) => {
  const age = t - at;
  if (age < 0 || age > dur) return null;
  const u = age / dur;
  const r = rand(Math.round(at * 100));
  return (
    <g opacity={(1 - u) * 0.8}>
      {Array.from({length: n}, (_, i) => {
        const a = -Math.PI * (0.1 + r() * 0.8);
        const d = (80 + r() * 160) * s * Math.sqrt(u);
        return <circle key={i} cx={x + Math.cos(a) * d} cy={y + Math.sin(a) * d * 0.6} r={(40 + r() * 50) * s * (0.5 + u)} fill="#d29a68" />;
      })}
    </g>
  );
};

/* ---------------------------------------------------------------- "IT WAS A DISASTER." */
export const Disaster: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.disaster, {x: 960, y: 590, z: 1.08}], [S.range, {x: 900, y: 590, z: 1.14}, 'sine.inOut']]);
  const t0 = C.disaster - 0.3;
  const v = emuX(1, 2.2, 'run', 0.7);
  const stopAt = t0 + (2300 - 260) / v;
  const run = t < stopAt;
  const ex = run ? 2300 - emuX(Math.max(0, t - t0), 2.2, 'run', 0.7) : 260;
  const passed = ex < 1010;
  return (
    <Shot16
      id="disaster"
      t={t}
      camFn={camFn}
      bg="#f2a24e"
      layers={[
        ...outbackBack(t),
        {
          depth: 1,
          node: (
            <g>
              <Earth y={800} />
              {[[160, 900], [1700, 880]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><Saltbush s={0.4} seed={i + 7} t={t} /></g>)}
              <P who="meredith" expr={passed ? 'angry' : 'annoyed'} x={620} y={1060} s={0.7} t={t} seed={5} look={passed ? -1 : 1} />
              <P who={passed ? 'gunnerBare' : 'gunner'} expr={passed ? 'surprised' : 'neutral'} x={1010} y={1060} s={0.7} t={t} seed={3} look={passed ? -1 : 1} armL={passed ? 130 : 10} />
              {t > t0 && <EmuAt x={ex} y={1080} s={0.7} dir={-1} t={t} gait={run ? 'run' : 'stand'} phase={(t - t0) * 2.2} expr={run ? 'happy' : 'smug'} hat={passed ? 1 : 0} seed={12} head={!run && t > stopAt + 0.15 ? 'front' : 'side'} turn={!run ? clamp((t - stopAt - 0.1) / 0.12) : 0} />}
              {t > t0 && <FootDust puffs={emuFootfalls(t, 2.2, 'run', (x) => 2300 - emuX(Math.max(0, x - t0), 2.2, 'run', 0.7), -1, 0.7).filter((p) => p.x > 240)} y={1080} s={0.7} dir={-1} />}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "THE FIRST TIME THE SOLDIERS FOUND A FLOCK, THE EMUS WERE OUT OF RANGE." (nel binocolo) */
const BinoMask: React.FC = () => (
  <g>
    <defs>
      <mask id="binoMask">
        <rect x={-200} y={-200} width={2320} height={1480} fill="#fff" />
        <circle cx={750} cy={540} r={410} fill="#000" />
        <circle cx={1170} cy={540} r={410} fill="#000" />
      </mask>
    </defs>
    <rect x={-200} y={-200} width={2320} height={1480} fill="#0c0a08" mask="url(#binoMask)" />
  </g>
);

export const Range: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.range, {x: 1260, y: 790, z: 2.1}],
      [C.outOfRange - 0.4, {x: 1240, y: 790, z: 2.05}],
      [C.outOfRange + 0.3, {x: 1000, y: 800, z: 1.35}, 'power2.inOut'],
      [S.scatter, {x: 990, y: 800, z: 1.32}],
    ]);
  const flock = Array.from({length: 7}, (_, i) => ({x: 1130 + i * 46 + (i % 2) * 14, y: 800 + (i % 3) * 8}));
  const shots = [0, 1, 2, 3, 4].map((i) => C.outOfRange - 0.25 + i * 0.18);
  return (
    <Shot16
      id="range"
      t={t}
      camFn={camFn}
      bg="#f2a24e"
      hand={1.4}
      layers={[
        ...outbackBack(t, {horizon: 760, sun: [700, 460]}),
        {
          depth: 1,
          node: (
            <g>
              <Earth y={780} />
              {[[400, 840], [900, 850], [1600, 830]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><Saltbush s={0.2} seed={i + 2} t={t} /></g>)}
              {flock.map((f, i) => (
                <EmuAt key={i} x={f.x} y={f.y} s={0.15} t={t} dir={i % 2 ? -1 : 1} expr={i === 3 && t > C.outOfRange + 0.4 ? 'smug' : 'neutral'} peck={i === 3 && t > C.outOfRange + 0.4 ? 0 : clamp(Math.sin(t * 3 + i) * 1.3)} seed={60 + i} />
              ))}
              {/* i colpi cadono a metà strada */}
              {shots.map((at, i) => <Puff key={i} x={700 + i * 70} y={860 + (i % 2) * 20} t={t} at={at} s={0.5} dir={0} />)}
              <g opacity={ramp(t, C.outOfRange, C.outOfRange + 0.3)}>
                <path d="M 980 900 L 980 760" stroke="#5a3a22" strokeWidth={6} />
                <path d="M 980 760 L 1060 780 L 980 800 Z" fill="#c0303a" stroke={OUT} strokeWidth={4} />
                <text x={990} y={930} textAnchor="middle" fontFamily={FONT_STENCIL} fontSize={34} fill="#3a2416">MAX RANGE</text>
              </g>
            </g>
          ),
        },
        {depth: 0, node: <BinoMask />},
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "AND WHEN THEY OPENED FIRE, THE BIRDS SPLIT INTO SMALL GROUPS AND RAN IN EVERY DIRECTION." */
type Grp = {dx: number; y1: number; s1: number; dir: 1 | -1; f: number};
const GROUPS: Grp[] = [
  {dx: 1, y1: 0, s1: 1, dir: 1, f: 0.95},
  {dx: -0.5, y1: -150, s1: 0.5, dir: -1, f: 1.1},
  {dx: 0.6, y1: 190, s1: 1.5, dir: 1, f: 0.75},
  {dx: -1, y1: 40, s1: 1.1, dir: -1, f: 0.9},
];
export const Scatter: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.scatter, {x: 1020, y: 640, z: 1.16}],
      [C.split, {x: 1000, y: 640, z: 1.1}, 'sine.inOut'],
      [C.everyDirection, {x: 960, y: 620, z: 0.86}, 'power2.inOut'],
      [S.ambush, {x: 960, y: 620, z: 0.84}],
    ]);
  const firing = t > C.openedFire && t < C.openedFire + 1.3;
  const go = Math.max(0, t - C.split);
  const confused = t > C.everyDirection - 0.3;
  return (
    <Shot16
      id="scatter"
      t={t}
      camFn={camFn}
      bg="#f2a24e"
      layers={[
        ...outbackBack(t, {horizon: 760}),
        {
          depth: 1,
          node: (
            <g>
              <Earth y={780} />
              {[[-300, 880], [400, 860], [2000, 870], [2600, 900]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><Saltbush s={0.35} seed={i + 3} t={t} /></g>)}
              {firing && [0, 1, 2, 3, 4, 5].map((i) => <Puff key={i} x={900 + i * 110} y={960 + (i % 2) * 40} t={t} at={C.openedFire + 0.1 + i * 0.18} s={0.6} dir={0} />)}
              {Array.from({length: 12}, (_, i) => {
                const g = GROUPS[i % 4];
                const r = rand(i + 90);
                const x0 = 900 + (i % 6) * 90 + r() * 40;
                const y0 = 930 + Math.floor(i / 6) * 50 + r() * 20;
                const s0 = 0.42;
                const k = clamp(go / 2.5);
                const s = mix(s0, s0 * g.s1, k);
                const d = emuX(go, g.f, 'run', s);
                const x = x0 + g.dir * d;
                const y = y0 + g.y1 * k;
                const startle = t > C.openedFire + 0.15;
                return (
                  <EmuAt
                    key={i} x={x} y={y} s={s} dir={go > 0 ? g.dir : i % 2 ? -1 : 1} t={t} gait={go > 0 ? 'run' : 'stand'} phase={go * g.f + r()}
                    expr={go > 0 ? 'happy' : startle ? 'surprised' : 'neutral'} tall={startle && go <= 0 ? 1 : 0} peck={!startle ? clamp(Math.sin(t * 3 + i) * 1.3) : 0} seed={70 + i}
                  />
                );
              })}
            </g>
          ),
        },
        {
          depth: 1.15,
          node: (
            <g>
              <P who="gunner" expr={confused ? 'surprised' : 'angry'} x={150} y={1260} s={0.85} t={t} seed={3} look={confused ? Math.sin(t * 5) : 1} armR={70} />
              <g transform="translate(420 1230)"><LewisGun t={t} s={0.8} fire={firing ? 1 : 0} aim={confused ? Math.sin(t * 6) * 14 : 4} /></g>
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "SO MEREDITH PLANNED AN AMBUSH AT A DAM." (il piano disegnato a matita) */
export const Ambush: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.ambush, {x: 960, y: 540, z: 1.02}], [C.dam + 0.2, {x: 820, y: 520, z: 1.16}, 'power2.inOut'], [S.approach, {x: 810, y: 520, z: 1.2}]]);
  const draw = (at: number) => ramp(t, at, at + 0.5, 'power1.inOut');
  const ring = ramp(t, C.dam, C.dam + 0.5);
  return (
    <Shot16
      id="ambush"
      t={t}
      camFn={camFn}
      bg="#6a4428"
      layers={[
        {
          depth: 0.9,
          node: (
            <g>
              <rect x={-800} y={-600} width={3600} height={2400} fill="#8a6a3e" />
              {Array.from({length: 16}, (_, i) => <path key={i} d={`M -800 ${-300 + i * 110} L 2800 ${-300 + i * 110}`} stroke="#6a4e2a" strokeWidth={8} />)}
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <g transform="translate(860 520) rotate(-2)">
                <rect x={-560} y={-360} width={1120} height={720} fill="#000" opacity={0.25} transform="translate(12 16)" />
                <rect x={-560} y={-360} width={1120} height={720} fill="#f3ead2" stroke={OUT} strokeWidth={7} />
                {Array.from({length: 10}, (_, i) => <path key={i} d={`M -540 ${-300 + i * 66} L 540 ${-300 + i * 66}`} stroke="#c9d6e6" strokeWidth={2} />)}
                <text x={-500} y={-290} fontFamily={FONT_HAND} fontWeight={700} fontSize={56} fill="#1f3a7a">PLAN: AMBUSH</text>
                {/* la diga */}
                <ellipse cx={-40} cy={60} rx={170} ry={90} fill="#9cc0d8" stroke="#1f3a7a" strokeWidth={5} />
                <text x={-40} y={74} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize={40} fill="#1f3a7a">DAM</text>
                {/* le piste degli emù verso l'acqua */}
                <MapArrow pts={[[-500, -160], [-330, -80], [-200, 0]]} p={draw(C.ambush + 0.2)} color="#1f3a7a" w={6} dash />
                <MapArrow pts={[[-520, 200], [-360, 140], [-220, 90]]} p={draw(C.ambush + 0.5)} color="#1f3a7a" w={6} dash />
                <MapArrow pts={[[-200, -300], [-120, -180], [-80, -40]]} p={draw(C.ambush + 0.8)} color="#1f3a7a" w={6} dash />
                {/* i fucili nascosti */}
                {[[300, -40], [330, 150]].map(([x, y], i) => (
                  <g key={i} opacity={clamp(draw(C.ambush + 1.1 + i * 0.25) * 3)}>
                    <path d={`M ${x - 26} ${y - 26} L ${x + 26} ${y + 26} M ${x + 26} ${y - 26} L ${x - 26} ${y + 26}`} stroke="#c0303a" strokeWidth={9} strokeLinecap="round" />
                  </g>
                ))}
                <text x={390} y={60} fontFamily={FONT_HAND} fontWeight={700} fontSize={40} fill="#c0303a" opacity={draw(C.ambush + 1.5)}>GUNS</text>
                {ring > 0 && <ellipse cx={-40} cy={60} rx={220} ry={130} fill="none" stroke="#c0303a" strokeWidth={8} strokeDasharray={`${ring * 1150} 1150`} transform="rotate(-6 -40 60)" />}
              </g>
              <P who="meredith" expr="smug" x={1640} y={1110} s={0.72} t={t} seed={5} armL={mix(10, 80, spring(t, C.ambush + 0.1, 0.4))} look={-1} mouthOpen={lip(t, C.ambush, C.dam + 0.6)} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "A THOUSAND BIRDS WALKED RIGHT TOWARD THE GUNS." */
export const Approach: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.approach, {x: 900, y: 640, z: 1.1}], [S.jam, {x: 960, y: 650, z: 1.18}, 'sine.inOut']]);
  const tl = t - S.approach + 4;
  const count = spring(t, C.thousandBirds + 0.05, 0.45);
  const n = Math.round(mix(0, 1000, ramp(t, C.thousandBirds, C.thousandBirds + 0.8, 'power2.out')) / 10) * 10;
  return (
    <Shot16
      id="approach"
      t={t}
      camFn={camFn}
      bg="#f2a24e"
      layers={[
        ...outbackBack(t, {horizon: 760, sun: [1500, 460]}),
        {
          depth: 1,
          node: (
            <g>
              <Earth y={780} />
              <g transform="translate(1250 900)"><Dam t={t} w={760} h={150} /></g>
              {Array.from({length: 16}, (_, i) => {
                const u = clamp(((tl * 0.11 + i * 0.075) % 1.2) - 0.05);
                if (u <= 0 || u >= 1) return null;
                const x = mix(-300, 1000, u);
                const y = mix(790, 960, Math.pow(u, 1.4));
                const s = mix(0.12, 0.42, Math.pow(u, 1.3));
                return <EmuAt key={i} x={x} y={y} s={s} t={t} gait="walk" phase={t * 1.3 + i * 0.37} expr="neutral" seed={100 + i} dark={0.3 * (1 - u)} />;
              })}
            </g>
          ),
        },
        {
          depth: 1.18,
          node: (
            <g>
              <g transform="translate(1600 1180) rotate(-6)"><LewisGun t={t} s={0.7} tripod={false} aim={-4} /></g>
              <g transform="translate(1720 1240)"><Saltbush s={1.1} seed={5} t={t} /></g>
            </g>
          ),
        },
        {
          depth: 0.1,
          node:
            count > 0 ? (
              <g transform="translate(560 250)">
                <BigNumber n={n.toLocaleString('en-US')} k={count} size={170} />
                <text x={0} y={120} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={46} fill="#fbf6ea" stroke={OUT} strokeWidth={7} paintOrder="stroke" letterSpacing={5} opacity={clamp(count * 2)}>BIRDS</text>
              </g>
            ) : (
              <g />
            ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "THE SOLDIERS WAITED, AIMED, FIRED… AND THE GUN JAMMED." */
export const Jam: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.jam, {x: 960, y: 620, z: 1.0}],
      [C.aimed, {x: 720, y: 640, z: 1.3}, 'power2.inOut'],
      [C.fired, {x: 780, y: 640, z: 1.32}],
      [C.jammed, {x: 620, y: 660, z: 1.55}, 'power3.out'],
      [C.jammed + 0.75, {x: 940, y: 630, z: 1.08}, 'power2.inOut'],
      [S.truck, {x: 960, y: 630, z: 1.06}],
    ]);
  const firing = t > C.fired && t < C.jammed - 0.05;
  const jam = ramp(t, C.jammed, C.jammed + 0.4, 'power2.out');
  const shock = t > C.jammed;
  const flee = Math.max(0, t - (C.jammed + 0.55));
  const sweat = t > C.waited + 0.3 && t < C.fired ? ramp(t, C.waited + 0.3, C.aimed + 0.4) : 0;
  return (
    <Shot16
      id="jam"
      t={t}
      camFn={camFn}
      bg="#f2a24e"
      layers={[
        ...outbackBack(t, {horizon: 760, sun: [1450, 470]}),
        {
          depth: 1,
          node: (
            <g>
              <Earth y={780} />
              <g transform="translate(1340 900)"><Dam t={t} w={820} h={150} /></g>
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <EmuAt
                  key={i} x={1100 + i * 95 + emuX(flee, 2.2, 'run', 0.34)} y={880 + (i % 2) * 22} s={0.34} dir={flee > 0 ? 1 : -1} t={t} gait={flee > 0 ? 'run' : 'stand'} phase={i * 0.3 + flee * 2.2}
                  peck={!shock ? clamp(Math.sin(t * 4 + i) * 1.2) * 0.9 : 0} head={shock && flee <= 0 ? 'front' : 'side'} turn={shock ? clamp((t - C.jammed - 0.1) / 0.12) : 0} expr={shock ? 'surprised' : 'neutral'} seed={130 + i}
                />
              ))}
              {firing && [0, 1].map((i) => <Puff key={i} x={1180 + i * 160} y={940} t={t} at={C.fired + 0.12 + i * 0.22} s={0.5} dir={0} />)}
            </g>
          ),
        },
        {
          depth: 1.12,
          node: (
            <g>
              <g transform="translate(1500 1180)"><Saltbush s={0.8} seed={9} t={t} /></g>
              <P who="gunner" expr={shock ? 'surprised' : t > C.aimed ? 'angry' : 'sly'} x={330} y={1250} s={0.95} t={t} seed={3} look={shock ? -0.4 : 1} armR={70} armL={shock ? mix(10, 130, spring(t, C.jammed, 0.3)) : 50} />
              {sweat > 0 && <path d={`M ${330 + 120} ${1250 - 0.95 * 650 + sweat * 50} q 10 18 0 26 q -12 -4 -8 -16 z`} fill="#8fd3ff" stroke={OUT} strokeWidth={3} />}
              <g transform={`translate(${600 + (shock ? Math.sin((t - C.jammed) * 40) * 8 * Math.exp(-(t - C.jammed) * 6) : 0)} 1220)`}>
                <LewisGun t={t} s={0.95} fire={firing ? 1 : 0} jam={jam} aim={shock ? Math.sin((t - C.jammed) * 30) * 3 * Math.exp(-(t - C.jammed) * 6) : 2} />
              </g>
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "THEN THEY MOUNTED A MACHINE GUN ON A TRUCK TO CHASE THEM." */
export const Truck: React.FC<{t: number}> = ({t}) => {
  const go = C.truckW;
  const dx = t > go ? 800 * Math.pow(t - go, 2) : 0;
  const tx = 640 + dx;
  const camFn = (tt: number) => {
    const d = tt > go ? 800 * Math.pow(tt - go, 2) : 0;
    return {...camAt(tt, [[S.truck, {x: 900, y: 620, z: 1.1}], [go, {x: 960, y: 620, z: 1.02}, 'sine.inOut']]), x: mix(900, 960, ramp(tt, S.truck, go)) + d * 0.85};
  };
  const gunK = ramp(t, C.truck + 0.05, C.truck + 0.35, 'power3.in');
  const gunHit = t > C.truck + 0.35 ? Math.sin((t - C.truck - 0.35) * 30) * 6 * Math.exp(-(t - C.truck - 0.35) * 8) : 0;
  const hopK = ramp(t, C.truck + 0.6, C.truck + 1.1, 'sine.inOut');
  const onBed = hopK >= 1;
  const squat = ramp(t, go - 0.18, go, 'power2.out') * (1 - ramp(t, go, go + 0.15));
  const flee = Math.max(0, t - (go - 0.3));
  return (
    <Shot16
      id="truck"
      t={t}
      camFn={camFn}
      bg="#f2a24e"
      layers={[
        ...outbackBack(t, {horizon: 760, sun: [1500, 470]}),
        {
          depth: 1,
          node: (
            <g>
              <RedEarth y={800} x0={-1000} w={7000} h={1200} />
              {Array.from({length: 10}, (_, i) => <g key={i} transform={`translate(${-400 + i * 560} ${880 + (i % 3) * 30})`}><Saltbush s={0.32} seed={i + 1} t={t} /></g>)}
              {[0, 1, 2].map((i) => <EmuAt key={i} x={1750 + i * 180 + emuX(flee, 2.1, 'run', 0.4)} y={930 + (i % 2) * 30} s={0.4} t={t} gait={flee > 0 ? 'run' : 'stand'} phase={flee * 2.1 + i * 0.3} expr={flee > 0 ? 'happy' : 'neutral'} head={flee > 0 ? 'side' : 'front'} turn={flee > 0 ? 0 : 1} seed={140 + i} />)}
              <g transform={`translate(${tx} 1030)`}>
                <ArmyTruck
                  s={0.95} t={t} spin={dx / (2 * Math.PI * 80 * 0.95)} bounce={t > go ? Math.abs(Math.sin(t * 18)) * 6 : 0} tilt={-squat * 3}
                  driver={<g transform="translate(150 -250) scale(0.42)"><P who="meredith" expr="smug" x={0} y={0} s={1} t={t} seed={5} shadow={false} side={1} /></g>}
                >
                  {gunK > 0 && <g transform={`translate(-150 ${-250 - (1 - gunK) * 700 + gunHit})`}><LewisGun t={t} s={0.6} aim={4} /></g>}
                  {onBed && <P who="gunner" expr={t > go ? 'surprised' : 'excited'} x={-330} y={-250} s={0.6} t={t} seed={3} armR={60} armL={t > go ? 130 : 20} shadow={false} />}
                </ArmyTruck>
              </g>
              {!onBed && <P who="gunner" expr="excited" x={mix(220, tx - 330 * 0.95, hopK)} y={mix(1030, 1030 - 250 * 0.95, hopK) - Math.sin(Math.PI * hopK) * 140} s={mix(0.62, 0.57, hopK)} t={t} seed={3} armR={hopK > 0 ? 120 : 10} armL={hopK > 0 ? 120 : 10} />}
              {t > go && <DustCloud x={tx - 520} y={1000} t={t} at={go} s={1.3} dur={2} />}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "BUT THE TRUCK COULDN'T KEEP UP ON THE ROUGH GROUND, AND THE GUNNER COULDN'T AIM." */
const V = 900;
const Rough: React.FC<{t: number; y: number; x0: number; w: number}> = ({t, y, x0, w}) => (
  <g>
    <RedEarth y={y} x0={x0} w={w} h={1200} />
    {Array.from({length: Math.round(w / 140)}, (_, i) => {
      const r = rand(i * 7 + 3);
      return <ellipse key={i} cx={x0 + i * 140 + r() * 80} cy={y + 180 + r() * 220} rx={16 + r() * 30} ry={8 + r() * 10} fill="#7a3a22" stroke={OUT} strokeWidth={3} />;
    })}
    {Array.from({length: Math.round(w / 520)}, (_, i) => <g key={`b${i}`} transform={`translate(${x0 + i * 520 + 200} ${y + 60 + (i % 3) * 30})`}><Saltbush s={0.3 + (i % 2) * 0.08} seed={i + 2} t={t} /></g>)}
  </g>
);

export const Bumpy: React.FC<{t: number}> = ({t}) => {
  const tl = t - S.bumpy;
  const tx = 300 + V * tl;
  const camFn = (tt: number) => ({x: 300 + V * (tt - S.bumpy) + 340, y: 620, z: 1.02});
  const bounce = Math.abs(Math.sin(t * 13)) * 12 + Math.max(0, Math.sin(t * 3.1)) * 24;
  const pitch = Math.sin(t * 6.5) * 2.2;
  const wild = t > C.couldntAim - 0.4;
  const aim = Math.sin(t * 17) * (wild ? 16 : 8) + Math.sin(t * 5.3) * 6;
  const firing = Math.sin(t * 2.4) > -0.2;
  const emus = [
    {rel: 880, y: 1080, s: 0.62},
    {rel: 1120, y: 990, s: 0.44},
    {rel: 1290, y: 1040, s: 0.52},
  ];
  return (
    <Shot16
      id="bumpy"
      t={t}
      camFn={camFn}
      bg="#f2a24e"
      blur={false}
      hand={0.6}
      layers={[
        ...outbackBack(t, {horizon: 760, sun: [1500, 470]}),
        {
          depth: 1,
          node: (
            <g>
              <Rough t={t} y={800} x0={-800} w={6200} />
              {emus.map((e, i) => {
                const rel = e.rel + Math.sin(t * 1.7 + i) * 50;
                const f = (V * 0.36) / (300 * e.s);
                return (
                  <g key={i}>
                    <EmuAt x={tx + rel} y={e.y} s={e.s} t={t} gait="run" phase={tl * f + i * 0.3} expr={wild && i === 0 ? 'smug' : 'happy'} look={wild && i === 0 ? -1 : 0} seed={150 + i} />
                    <FootDust puffs={emuFootfalls(t, f, 'run', (x) => 300 + V * (x - S.bumpy) + rel, 1, e.s)} y={e.y} s={e.s} />
                  </g>
                );
              })}
              <g transform={`translate(${tx} 1050)`}>
                <ArmyTruck
                  s={1.0} t={t} spin={(tl * V) / (2 * Math.PI * 80)} bounce={bounce} tilt={pitch}
                  driver={<g transform="translate(150 -250) scale(0.42)"><P who="meredith" expr="angry" x={0} y={0} s={1} t={t} seed={5} shadow={false} side={1} /></g>}
                >
                  <g transform={`translate(-150 ${-250 - bounce * 0.4}) rotate(${Math.sin(t * 30) * 3})`}>
                    <LewisGun t={t} s={0.62} aim={aim} fire={firing ? 1 : 0} />
                  </g>
                  <P who="gunner" expr={wild ? 'worried' : 'angry'} x={-330} y={-250 - Math.abs(Math.sin(t * 13 + 0.6)) * 40} s={0.62} t={t} seed={3} armR={70} armL={wild ? 140 : 70} shadow={false} rot={Math.sin(t * 9) * 6} />
                </ArmyTruck>
              </g>
              {/* i colpi che vanno ovunque tranne che sugli emù */}
              {firing &&
                [0, 1, 2].map((i) => {
                  const ph = (t * 6 + i / 3) % 1;
                  const a = ((-aim - 6 - i * 4) * Math.PI) / 180;
                  const x0 = tx - 150 + 330 * 0.62;
                  const y0 = 1050 - 250 - 190 * 0.62 - bounce;
                  return <path key={i} d={`M ${x0 + Math.cos(a) * ph * 900} ${y0 + Math.sin(a) * ph * 900} l ${Math.cos(a) * 90} ${Math.sin(a) * 90}`} stroke="#ffe27a" strokeWidth={5} opacity={1 - ph} strokeLinecap="round" />;
                })}
              <DustCloud x={tx - 560} y={1020} t={t} at={t - ((t * 2) % 1) * 0.5} s={1.1} dur={0.9} />
              {Array.from({length: 6}, (_, i) => {
                const y = 300 + i * 120;
                const x = tx - 900 + ((i * 410 + t * 300) % 2400);
                return <path key={`s${i}`} d={`M ${x} ${y} l -220 0`} stroke="#fff3d8" strokeWidth={6} opacity={0.3} strokeLinecap="round" />;
              })}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "ONE EMU REPORTEDLY GOT TANGLED IN THE STEERING, AND THE TRUCK CRASHED THROUGH A FENCE." */
export const Tangled: React.FC<{t: number}> = ({t}) => {
  const tc = C.crashed2;
  const tm = Math.min(t, tc);
  const after = Math.max(0, t - tc);
  const slide = 120 * (1 - Math.exp(-after * 8));
  const tx = 300 + V * (tm - S.tangled) + slide;
  const crashX = 300 + V * (tc - S.tangled) + 120;
  const camFn = (tt: number) => {
    const m = Math.min(tt, tc);
    const a = Math.max(0, tt - tc);
    return {x: 300 + V * (m - S.tangled) + 380 + 140 * (1 - Math.exp(-a * 6)), y: 640, z: mix(1.05, 1.12, ramp(tt, tc, tc + 0.5))};
  };
  const lean = ramp(t, C.tangled + 0.4, C.tangled + 0.8, 'power2.out');
  const steer = t > C.steering ? Math.sin((t - C.steering) * 8) : 0;
  const swerve = t > C.steering && t < tc ? steer * 14 : 0;
  const bounce = t < tc ? Math.abs(Math.sin(t * 13)) * 8 : 0;
  const crashTilt = after > 0 ? 7 * Math.exp(-after * 3) * Math.cos(after * 10) + 3 : 0;
  // l'emù: corre accanto alla cabina, infila la testa nel finestrino; dopo lo schianto prosegue tranquillo
  const er = after > 0 ? 300 + emuX(after, 2.2, 'run', 0.62) * 0.7 : mix(-300, 300, ramp(t, S.tangled, C.tangled + 0.4, 'power2.out'));
  const ex = tx + er;
  const ef = (V * 0.36) / (300 * 0.62);
  // la testa dell'emù che entra dal finestrino (coordinate del gruppo "driver" della cabina)
  const inWin = after <= 0 ? ramp(t, C.tangled + 0.5, C.tangled + 0.9, 'power2.out') : 0;
  const hx = mix(330, 110, inWin) + Math.sin(t * 9) * 8;
  return (
    <Shot16
      id="tangled"
      t={t}
      camFn={camFn}
      bg="#f2a24e"
      blur={false}
      hand={0.5}
      layers={[
        ...outbackBack(t, {horizon: 760, sun: [1600, 470]}),
        {
          depth: 1,
          node: (
            <g>
              <Rough t={t} y={800} x0={-800} w={7600} />
              <Fence x0={crashX + 300} x1={crashX + 1300} y={1000} s={0.85} snap={ramp(t, tc, tc + 0.25, 'power3.out')} t={t} />
              {after <= 0 && (
                <g>
                  <defs>
                    <clipPath id="tgCab">
                      <rect x={-5000} y={-2000} width={tx + 0.95 * 430 + 5000 - (inWin > 0 ? 0 : -3000)} height={5000} />
                    </clipPath>
                  </defs>
                  <g clipPath="url(#tgCab)"><EmuAt x={ex} y={1000} s={0.62} t={t} gait="run" phase={(t - S.tangled) * ef} expr="happy" neck={inWin * 35} peck={inWin * 0.3} seed={160} /></g>
                </g>
              )}
              <g transform={`translate(${tx} ${1050 + swerve * 0.4})`}>
                <ArmyTruck
                  s={0.95} t={t} spin={((tm - S.tangled) * V + slide) / (2 * Math.PI * 80 * 0.95)} bounce={bounce} tilt={swerve * 0.3 + crashTilt}
                  driver={
                    <g transform="translate(150 -250) scale(0.42)">
                      <P who="meredith" expr={t > C.steering ? 'surprised' : 'angry'} x={0} y={0} s={1} t={t} seed={5} shadow={false} side={1} />
                      <g transform={`translate(60 -110) rotate(${steer * 120})`}>
                        <circle r={70} fill="none" stroke="#2a2420" strokeWidth={14} />
                        <path d="M -70 0 L 70 0 M 0 -70 L 0 70" stroke="#2a2420" strokeWidth={10} />
                      </g>
                      {inWin > 0 && (
                        <g>
                          <path d={`M 460 -60 Q ${hx + 160} -230 ${hx + 50} -210`} stroke={OUT} strokeWidth={96} fill="none" strokeLinecap="round" />
                          <path d={`M 460 -60 Q ${hx + 160} -230 ${hx + 50} -210`} stroke="#6f8fc4" strokeWidth={74} fill="none" strokeLinecap="round" />
                          <circle cx={hx} cy={-215} r={86} fill="#6f8fc4" stroke={OUT} strokeWidth={12} />
                          <path d={`M ${hx - 70} -240 L ${hx - 210} ${-212 + (t > C.steering ? 26 : 0)} L ${hx - 70} -180 Z`} fill="#3a3436" stroke={OUT} strokeWidth={10} strokeLinejoin="round" />
                          <circle cx={hx - 10} cy={-238} r={26} fill="#fffaf0" stroke={OUT} strokeWidth={7} />
                          <circle cx={hx - 18} cy={-238} r={12} fill="#1a0f0a" />
                          <path d={`M ${hx - 40} -276 L ${hx + 20} -268`} stroke={OUT} strokeWidth={12} strokeLinecap="round" />
                        </g>
                      )}
                    </g>
                  }
                >
                  <g transform="translate(-150 -250)"><LewisGun t={t} s={0.6} aim={4 + swerve * 0.4} /></g>
                  <P who="gunner" expr={t > C.steering ? 'surprised' : 'worried'} x={-330} y={-250 - (t < tc ? Math.abs(Math.sin(t * 13)) * 30 : 0)} s={0.6} t={t} seed={3} armL={130} armR={70} shadow={false} rot={swerve * 0.5} />
                </ArmyTruck>
              </g>

              {after > 0 && <EmuAt x={ex} y={1040} s={0.62} t={t} gait="run" phase={(t - S.tangled) * 2.2} expr="happy" seed={160} />}
              {after > 0 && <DustCloud x={crashX + 380} y={980} t={t} at={tc} s={1.8} n={10} dur={1.6} />}
              {after > 0 && after < 0.3 && <circle cx={crashX + 420} cy={860} r={60 + after * 600} fill="#fff3d8" opacity={0.6 * (1 - after / 0.3)} />}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "OBSERVERS NOTICED SOMETHING STRANGE:" */
export const Observers: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.observers, {x: 960, y: 600, z: 1.08}], [S.leader, {x: 920, y: 580, z: 1.2}, 'sine.inOut']]);
  const write = Math.floor(t * 6) % 2;
  return (
    <Shot16
      id="observers"
      t={t}
      camFn={camFn}
      bg="#f2a24e"
      layers={[
        ...outbackBack(t, {horizon: 760}),
        {
          depth: 1,
          node: (
            <g>
              <Earth y={800} />
              <P who="birdman" expr="sly" x={820} y={1090} s={0.76} t={t} seed={8} armL={110} armR={110} lookY={-0.2} />
              <g transform={`translate(830 ${1090 - 0.76 * 610}) rotate(-4)`}><Binoculars s={0.62} /></g>
              <P who="farmer" expr="surprised" x={1260} y={1090} s={0.7} t={t} seed={2} armL={50} look={-0.6} />
              {(() => {
                const [nx, ny] = handPos(1260, 1090, 0.7, -1, 50);
                return (
                  <g transform={`translate(${nx - 40} ${ny - 40}) rotate(-8)`}>
                    <rect x={-70} y={-90} width={140} height={180} rx={6} fill="#f3ead2" stroke={OUT} strokeWidth={5} />
                    {[0, 1, 2, 3].map((i) => <path key={i} d={`M -50 ${-50 + i * 34} l ${80 + (i === 3 ? write * 10 : 0)} 0`} stroke="#1f3a7a" strokeWidth={4} />)}
                  </g>
                );
              })()}
              <g transform="translate(330 1120)"><Saltbush s={0.9} seed={4} t={t} /></g>
              <g transform="translate(1700 1120)"><Saltbush s={0.8} seed={6} t={t} /></g>
              <text x={1080} y={360} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={140} fill="#fbf6ea" stroke={OUT} strokeWidth={10} paintOrder="stroke" opacity={spring(t, C.observers + 0.6, 0.4)}>?!</text>
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "EACH FLOCK SEEMED TO HAVE A LEADER, A TALL, BLACK-FEATHERED BIRD THAT KEPT WATCH WHILE THE OTHERS ATE." */
export const Leader: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.leader, {x: 960, y: 620, z: 1.0}],
      [C.blackBird - 0.2, {x: 1000, y: 610, z: 1.04}, 'sine.inOut'],
      [C.blackBird + 0.5, {x: 1290, y: 560, z: 1.45}, 'power2.inOut'],
      [S.report, {x: 1300, y: 560, z: 1.5}],
    ]);
  // la sentinella guarda a destra e a sinistra con scatti decisi (non uno scorrimento)
  const turnSeq = Math.floor((t - S.leader) / 1.1);
  const dir: 1 | -1 = turnSeq % 2 ? -1 : 1;
  const glow = ramp(t, C.blackBird, C.blackBird + 0.5);
  const eaters = [
    {x: 380, y: 1010, s: 0.5}, {x: 640, y: 960, s: 0.42}, {x: 860, y: 1050, s: 0.56}, {x: 1600, y: 1000, s: 0.5}, {x: 1820, y: 960, s: 0.4}, {x: 500, y: 900, s: 0.32}, {x: 1060, y: 920, s: 0.36},
  ];
  return (
    <Shot16
      id="leader"
      t={t}
      camFn={camFn}
      bg="#f2a24e"
      layers={[
        ...outbackBack(t, {horizon: 760, sun: [1300, 420]}),
        {
          depth: 1,
          node: (
            <g>
              <Earth y={780} />
              <WheatField t={t} y0={860} y1={1180} rows={3} x0={-600} w={3200} gap={34} seed={8} push={eaters.map((e) => ({x: e.x, y: e.y, r: 120}))} />
              {glow > 0 && <circle cx={1300} cy={560} r={320} fill="#fff1c2" opacity={0.45 * glow} />}
              <g transform="translate(1300 920)"><TermiteMound s={0.6} /></g>
              <EmuAt x={1290} y={920 - 0.6 * 300} s={0.62} dir={dir} t={t} leader tall={1} expr={t > C.keptWatch ? 'sly' : 'neutral'} seed={170} />
              {eaters.map((e, i) => (
                <EmuAt key={i} x={e.x} y={e.y} s={e.s} dir={i % 2 ? -1 : 1} t={t} peck={clamp(Math.sin(t * 3.4 + i * 1.3) * 1.3)} expr="happy" seed={180 + i} />
              ))}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "AFTER ABOUT A MONTH, THE SOLDIERS HAD FIRED ALMOST TEN THOUSAND ROUNDS AND CLAIMED AROUND A THOUSAND BIRDS." */
export const Report: React.FC<{t: number}> = ({t}) => {
  const lines = ['DURATION: ABOUT 1 MONTH', 'ROUNDS FIRED: 9,860', 'BIRDS CLAIMED: 986'];
  const marks = [C.month, C.rounds, C.claimed];
  // ogni riga si scrive sul suo cue
  const done = lines.map((ln, i) => ramp(t, marks[i], marks[i] + 0.9, 'none') * ln.length);
  const total = lines.join('').length;
  const write = done.reduce((a, b) => a + b, 0) / total;
  const hi = t > C.claimed + 0.9 ? 2 : t > C.rounds + 0.9 ? 1 : -1;
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.report, {x: 960, y: 540, z: 1.0}],
      [C.rounds, {x: 900, y: 540, z: 1.12}, 'sine.inOut'],
      [C.claimed + 0.2, {x: 860, y: 570, z: 1.22}, 'sine.inOut'],
      [S.impressed, {x: 860, y: 575, z: 1.25}],
    ]);
  return (
    <Shot16
      id="report"
      t={t}
      camFn={camFn}
      bg="#5a3a22"
      layers={[
        {
          depth: 0.9,
          node: (
            <g>
              <rect x={-800} y={-600} width={3600} height={2400} fill="#8a6a3e" />
              {Array.from({length: 16}, (_, i) => <path key={i} d={`M -800 ${-300 + i * 110} L 2800 ${-300 + i * 110}`} stroke="#6a4e2a" strokeWidth={8} />)}
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              {[0, 1, 2].map((i) => <g key={i} transform={`translate(${200 + i * 60} ${1000 - i * 140}) rotate(${-4 + i * 3})`}><AmmoCrate label="EMPTY" w={240} h={130} /></g>)}
              <g transform="translate(820 520) rotate(-2)">
                <ReportSheet w={820} h={620} title="OPERATION REPORT · 1932" lines={lines} write={write} hi={hi} />
              </g>
              <P who="meredith" expr={t > C.claimed + 0.4 ? 'smug' : 'neutral'} x={1560} y={1120} s={0.76} t={t} seed={5} look={-1} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "AND MEREDITH WAS IMPRESSED. HE SAID IF HE HAD A DIVISION…" */
export const Impressed: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.impressed, {x: 960, y: 600, z: 1.05}], [C.division, {x: 820, y: 580, z: 1.2}, 'sine.inOut'], [S.emuDivision, {x: 800, y: 575, z: 1.24}]]);
  const wow = t > C.impressed + 0.2;
  return (
    <Shot16
      id="impressed"
      t={t}
      camFn={camFn}
      bg="#f2a24e"
      layers={[
        ...outbackBack(t, {horizon: 760}),
        {
          depth: 1,
          node: (
            <g>
              <Earth y={800} />
              <P who="meredith" expr={wow ? 'excited' : 'neutral'} x={640} y={1080} s={0.74} t={t} seed={5} look={1} armR={mix(10, 70, spring(t, C.division, 0.4))} mouthOpen={lip(t, C.division, S.emuDivision + 0.2)} />
              <EmuAt x={1260} y={1080} s={0.85} dir={-1} t={t} expr="proud" tall={0.7} seed={190} />
              {wow &&
                Array.from({length: 6}, (_, i) => {
                  const ph = (t * 0.9 + i / 6) % 1;
                  const a = (i / 6) * Math.PI * 2 + t * 0.6;
                  const x = 1220 + Math.cos(a) * (220 + ph * 60);
                  const y = 680 + Math.sin(a) * (200 + ph * 40);
                  return <path key={i} d={`M ${x} ${y - 22} L ${x + 6} ${y - 6} L ${x + 22} ${y} L ${x + 6} ${y + 6} L ${x} ${y + 22} L ${x - 6} ${y + 6} L ${x - 22} ${y} L ${x - 6} ${y - 6} Z`} fill="#fff1c2" opacity={Math.sin(ph * Math.PI)} />;
                })}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "…WITH THE BULLET-CARRYING CAPACITY OF THESE BIRDS, IT WOULD FACE ANY ARMY IN THE WORLD." (il sogno di Meredith) */
export const EmuDivision: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.emuDivision, {x: 960, y: 600, z: 1.08}], [C.anyArmy, {x: 960, y: 620, z: 1.0}, 'sine.inOut'], [S.tanks, {x: 960, y: 630, z: 0.98}]]);
  const tl = t - S.emuDivision;
  const f = 2.0;
  const halt = t > C.anyArmy - 0.1;
  const march = (tt: number) => emuX(Math.min(tt, C.anyArmy - 0.1 - S.emuDivision), f, 'walk', 0.42);
  const face = halt ? clamp((t - C.anyArmy) / 0.15) : 0;
  return (
    <Shot16
      id="emudivision"
      t={t}
      camFn={camFn}
      bg="#f2c08a"
      filter="sepia(0.35) saturate(1.1) brightness(1.04)"
      layers={[
        ...outbackBack(t, {horizon: 760, sun: [960, 420], rays: 0.8}),
        {
          depth: 1,
          node: (
            <g>
              <Earth y={800} />
              <g transform="translate(960 240)">
                <path d="M -520 -60 L 520 -60 L 480 0 L 520 60 L -520 60 L -480 0 Z" fill="#7a2a20" stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
                <text x={0} y={22} textAnchor="middle" fontFamily={FONT_STENCIL} fontSize={64} fill="#f3ead2" letterSpacing={6}>1ST EMU DIVISION</text>
              </g>
              {[0, 1, 2].map((row) =>
                Array.from({length: 5}, (_, i) => {
                  const s = 0.34 + row * 0.06;
                  const x = -700 + i * 230 + row * 40 + march(tl);
                  return (
                    <EmuAt
                      key={`${row}${i}`} x={x} y={860 + row * 90} s={s} t={t} gait={halt ? 'stand' : 'walk'} phase={tl * f} hat={1} expr={halt ? 'angry' : 'proud'} head={face > 0.5 ? 'front' : 'side'} turn={face} seed={200 + row * 5 + i}
                    />
                  );
                }),
              )}
              <P who="meredith" expr="excited" x={1640} y={1100} s={0.7} t={t} seed={5} armR={150} look={-1} />
            </g>
          ),
        },
        {
          depth: 0,
          node: (
            <g opacity={0.9}>
              {Array.from({length: 28}, (_, i) => {
                const a = (i / 28) * Math.PI * 2;
                const rx = 1060 + Math.sin(i * 3.1) * 40;
                const ry = 640 + Math.cos(i * 2.3) * 30;
                return <circle key={i} cx={960 + Math.cos(a) * rx} cy={540 + Math.sin(a) * ry} r={150 + (i % 3) * 30} fill="#fffaf0" />;
              })}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "THEY COULD FACE MACHINE GUNS WITH THE INVULNERABILITY OF TANKS." */
export const Tanks: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.tanks, {x: 960, y: 640, z: 1.1}], [C.tanks + 0.2, {x: 980, y: 660, z: 1.22}, 'power2.inOut'], [S.wentHome, {x: 985, y: 665, z: 1.25}]]);
  const hits = Array.from({length: 9}, (_, i) => C.tanks0 + 0.2 + i * 0.32);
  const shadow = ramp(t, C.tanks - 0.1, C.tanks + 0.5);
  const shine = ramp(t, C.tanks + 0.1, C.tanks + 0.8, 'none');
  return (
    <Shot16
      id="tanks"
      t={t}
      camFn={camFn}
      bg="#f2a24e"
      layers={[
        ...outbackBack(t, {horizon: 760}),
        {
          depth: 1,
          node: (
            <g>
              <Earth y={800} />
              <g transform="translate(1060 990) scale(1.05 0.9)"><TankShadow o={0.5 * shadow} /></g>
              <EmuAt x={1000} y={990} s={0.9} dir={-1} t={t} expr="smug" tall={0.6} seed={210} />
              {shine > 0 && shine < 1 && <rect x={760 + shine * 520} y={400} width={60} height={700} fill="#ffffff" opacity={0.35} transform={`skewX(-18)`} />}
              {hits.map((at, i) => {
                const age = t - at;
                if (age < -0.12 || age > 0.5) return null;
                const hy = 570 + (i % 4) * 70;
                const hx = 900 + (i % 3) * 30;
                if (age < 0) {
                  const k = 1 + age / 0.12;
                  return <path key={i} d={`M ${mix(-200, hx, k) - 90} ${hy} l 90 0`} stroke="#ffe27a" strokeWidth={6} strokeLinecap="round" />;
                }
                const a = ((-140 - (i % 3) * 30) * Math.PI) / 180;
                return (
                  <g key={i}>
                    <path d={`M ${hx} ${hy} L ${hx + Math.cos(a) * 400 * age * 4} ${hy + Math.sin(a) * 400 * age * 4}`} stroke="#ffe27a" strokeWidth={4} opacity={1 - age * 2} />
                    <circle cx={hx} cy={hy} r={10 + age * 60} fill="#fff6c8" opacity={1 - age * 2} />
                    <text x={hx - 30} y={hy - 30 - age * 60} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={40} fill="#fbf6ea" stroke={OUT} strokeWidth={6} paintOrder="stroke" opacity={1 - age * 2}>PING!</text>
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

/* ---------------------------------------------------------------- "THE ARMY WENT HOME. THE EMUS STAYED. AND THE FARMERS KEPT LOSING THEIR WHEAT." */
export const WentHome: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.wentHome, {x: 760, y: 640, z: 1.12}],
      [C.emusStayed, {x: 1060, y: 640, z: 1.1}, 'sine.inOut'],
      [C.farmersKept + 0.25, {x: 1320, y: 660, z: 1.22}, 'power2.inOut'],
      [S.lostWar, {x: 1340, y: 660, z: 1.26}],
    ]);
  const away = ramp(t, C.wentHome - 0.2, C.emusStayed + 1.4, 'sine.in');
  const tx = mix(700, -260, away);
  const ty = mix(1000, 800, away);
  const ts = mix(0.62, 0.16, away);
  return (
    <Shot16
      id="wenthome"
      t={t}
      camFn={camFn}
      bg="#f2a24e"
      layers={[
        ...outbackBack(t, {horizon: 760, tone: 'sunset', sun: [400, 560]}),
        {
          depth: 1,
          node: (
            <g>
              <Earth y={780} />
              <path d="M 400 1400 Q 300 900 -400 790 L -200 790 Q 600 900 1000 1400 Z" fill="#c98a5a" opacity={0.7} />
              <WheatField t={t} y0={900} y1={1200} rows={3} x0={1100} w={1500} gap={34} seed={9} trampled={0.15} push={[{x: 1480, y: 1000, r: 160}, {x: 1750, y: 1040, r: 160}]} />
              <g transform={`translate(${tx} ${ty}) scale(-1 1)`}>
                <ArmyTruck s={ts} t={t} spin={away * 30} bounce={Math.abs(Math.sin(t * 12)) * 4 * ts} />
              </g>
              {away > 0.02 && <circle cx={tx + 420 * ts} cy={ty - 60 * ts} r={(80 + Math.sin(t * 3) * 10) * ts * 2} fill="#d29a68" opacity={0.4 * (1 - away)} />}
              {[{x: 980, y: 1000, s: 0.5}, {x: 1160, y: 960, s: 0.42}].map((e, i) => (
                <EmuAt key={i} x={e.x} y={e.y} s={e.s} dir={-1} t={t} expr="smug" seed={220 + i} tall={t < C.emusStayed + 0.5 ? 0.6 : 0} />
              ))}
              {[{x: 1480, y: 1000, s: 0.5}, {x: 1750, y: 1040, s: 0.56}].map((e, i) => (
                <EmuAt key={`w${i}`} x={e.x} y={e.y} s={e.s} dir={i % 2 ? 1 : -1} t={t} expr="happy" peck={clamp(Math.sin(t * 3.6 + i) * 1.3)} seed={225 + i} />
              ))}
              <P who="farmer" expr="sad" x={1250} y={1130} s={0.72} t={t} seed={1} look={1} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "AUSTRALIA LOST A WAR… TO BIRDS." */
export const LostWar: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.lostWar, {x: 960, y: 640, z: 1.02}], [C.toBirds2, {x: 960, y: 560, z: 1.25}, 'power2.inOut'], [S.lostWar + 3.2, {x: 960, y: 550, z: 1.3}]]);
  const face = clamp((t - C.toBirds2 - 0.15) / 0.12);
  const stack = [{x: 820, y: 0}, {x: 1100, y: 0}, {x: 960, y: 1}];
  return (
    <Shot16
      id="lostwar"
      t={t}
      camFn={camFn}
      bg="#c8553a"
      layers={[
        ...outbackBack(t, {horizon: 780, tone: 'sunset', sun: [960, 560], rays: 1}),
        {
          depth: 1,
          node: (
            <g>
              <Earth y={800} />
              {stack.map((c, i) => <g key={i} transform={`translate(${c.x} ${1060 - c.y * 150})`}><AmmoCrate label=".303" w={280} h={150} /></g>)}
              <g transform="translate(1260 1065) rotate(14)"><WavingFlag kind="white" t={t} w={110} h={70} pole={220} seed={3} droop={0.6} /></g>
              <EmuAt x={950} y={1060 - 300} s={0.62} t={t} hat={1} expr="proud" tall={1} head={face > 0.5 ? 'front' : 'side'} turn={face} wink={face >= 1 && t < C.toBirds2 + 1.0} seed={230} />
              {[{x: 420, y: 1080, s: 0.55, d: 1}, {x: 600, y: 1000, s: 0.4, d: 1}, {x: 1460, y: 1010, s: 0.42, d: -1}, {x: 1640, y: 1090, s: 0.56, d: -1}].map((e, i) => (
                <EmuAt key={i} x={e.x} y={e.y} s={e.s} dir={e.d as 1 | -1} t={t} expr="happy" tall={0.4} seed={235 + i} />
              ))}
            </g>
          ),
        },
      ]}
    />
  );
};
