import React from 'react';
import {OUT} from '../../lib/Character';
import {emuFootfalls, emuX, FootDust} from '../../lib/Emu';
import {FONT_HAND} from '../../lib/fonts';
import {Glint, Glow, Zoomlines, fbm} from '../../lib/fx';
import {Cam, blinkAt, camAt, clamp, mix, rand, ramp} from '../../lib/kit';
import {Chalkboard} from '../../lib/propsSpy';
import {ArmyTent, ArmyTruck, BirdStudy, LewisGun, Push, ReportSheet, TankShadow, TermiteMound, WheatField} from '../../lib/setsOutback';
import {Emu2, FLOOR, Shot2D, Who2, fieldLayers, flick, headTurn, hop, spring, wob} from './common';
import {C, S, TOTAL} from './cues';
import {OpenScene} from './Scenes1';

/* =====================================================================
 * INQUADRATURE 2.5D (3ª parte) di "The Emu War": gli osservatori, il capo branco, l'ornitologo e la guerriglia,
 * il sergente che fa la giravolta, il rapporto di Meredith, l'emù-carro armato, la vittoria e la fuga col bottino.
 * ===================================================================== */

/* ---------------------------------------------------------------- 18 · "BUT ARMY OBSERVERS REPORTED…" taccuino sul crinale */
export const ObserversScene: React.FC<{t: number}> = ({t}) => {
  const write = ramp(t, C.reported - 0.1, S.leader + 0.2, 'none');
  const txt = 'Each pack has its own leader';
  const n = Math.floor(txt.length * write);
  return (
    <Shot2D
      id="observers"
      t={t}
      camFn={(x) => ({x: 560 + (x - S.observers) * 16, y: 900, z: 1.04})}
      bg="#ee8a45"
      layers={fieldLayers({
        t,
        horizon: 860,
        sun: [820, 660],
        tone: 'sunset',
        y0: 920,
        y1: 1120,
        rows: 4,
        mid: (
          <g>
            {[0, 1, 2].map((g) => (
              <g key={g}>
                {[0, 1, 2].map((i) => (
                  <Emu2 key={i} x={260 + g * 290 + i * 46} y={1000 + i * 10} s={i === 0 ? 0.3 : 0.24} leader={i === 0} tall={i === 0 ? 1 : 0} peck={i ? clamp(Math.sin(t * 4 + i + g)) : 0} t={t} seed={g * 5 + i + 160} />
                ))}
              </g>
            ))}
            {/* crinale e osservatori */}
            <path d="M -300 1240 Q 300 1150 700 1210 T 1500 1230 L 1500 2100 L -300 2100 Z" fill="#9a4e30" stroke={OUT} strokeWidth={8} />
            <Who2 who="sergeant" x={780} y={1500} s={0.85} expr="sly" back armL={120} armR={120} t={t} seed={2} />
          </g>
        ),
        front: (
          <g>
            <Who2 who="gunner" x={260} y={1900} s={1.1} expr="excited" look={0.6} lookY={0.6} armR={60} t={t} seed={3} />
            <g transform={`translate(560 1520) rotate(-6)`}>
              <rect x={-230} y={-160} width={460} height={320} rx={10} fill="#f3ead2" stroke={OUT} strokeWidth={8} />
              <path d="M -200 -100 L 200 -100 M -200 -30 L 200 -30 M -200 40 L 200 40 M -200 110 L 200 110" stroke="#c8b98e" strokeWidth={3} />
              <text x={-200} y={-118} fontFamily={FONT_HAND} fontSize={40} fill="#7a2a20">FIELD NOTES · NOV 1932</text>
              <text x={-200} y={-46} fontFamily={FONT_HAND} fontSize={50} fill="#2a1a12">{txt.slice(0, Math.min(n, 15))}</text>
              <text x={-200} y={24} fontFamily={FONT_HAND} fontSize={50} fill="#2a1a12">{txt.slice(15, Math.max(15, n))}</text>
              {write >= 1 && <path d="M -200 40 Q 0 54 200 36" stroke="#b3261e" strokeWidth={6} fill="none" />}
            </g>
          </g>
        ),
        frontDepth: 1.08,
        fg: false,
      })}
    />
  );
};

/* ---------------------------------------------------------------- 19 · "…EACH PACK SEEMED TO HAVE ITS OWN LEADER." */
export const LeaderScene: React.FC<{t: number}> = ({t}) => {
  const turn = headTurn(t, C.leader - 0.02, true, 0.12);
  const rise = spring(t, C.pack, 0.5, 1.6);
  return (
    <Shot2D
      id="leader"
      t={t}
      camFn={(x) => camAt(x, [[S.leader, {x: 540, y: 820, z: 1.0}], [C.leader, {x: 560, y: 760, z: 1.1}, 'sine.inOut'], [S.ornith, {x: 570, y: 740, z: 1.16}, 'sine.out']])}
      bg="#c8553a"
      layers={fieldLayers({
        t,
        horizon: 1120,
        sun: [560, 820],
        tone: 'sunset',
        rays: 1,
        y0: 1180,
        y1: 1600,
        rows: 5,
        mid: (
          <g>
            <g transform="translate(560 1400)">
              <TermiteMound s={1.3} />
            </g>
            <Emu2
              x={540} y={1400 - 440} s={1.0} dy={(1 - rise) * 40} leader tall={rise} t={t} expr={turn.head === 'front' ? 'sly' : 'proud'} head={turn.head} turn={turn.turn} look={turn.head === 'front' ? 0 : 0.4}
              blink={blinkAt(t, 3)} seed={170}
            />
            {[{x: 180, s: 0.55}, {x: 930, s: 0.6}, {x: 300, s: 0.45}, {x: 820, s: 0.48}].map((e, i) => (
              <Emu2 key={i} x={e.x} y={1470 + (i % 2) * 40} s={e.s} dir={i % 2 ? -1 : 1} t={t} peck={clamp(0.4 + Math.sin(t * 4.5 + i * 2))} expr="happy" seed={180 + i} />
            ))}
            {turn.head === 'front' && <Glint x={575} y={905} t={t} at={C.leader + 0.05} d={0.5} s={1.2} />}
          </g>
        ),
        front: <WheatField t={t} y0={1600} y1={2060} rows={3} seed={9} />,
        fg: false,
      })}
    />
  );
};

/* ---------------------------------------------------------------- 20 · "AN ORNITHOLOGIST LATER CALLED IT GUERRILLA TACTICS:" */
export const OrnithScene: React.FC<{t: number}> = ({t}) => {
  const write = ramp(t, C.guerrilla - 0.05, C.tactics - 0.02, 'none');
  const write2 = ramp(t, C.tactics, C.tactics + 0.5, 'none');
  const arm = 120 + Math.sin(t * 22) * 8 * (write > 0 && write < 1 ? 1 : 0);
  return (
    <Shot2D
      id="ornith"
      t={t}
      camFn={(x) => camAt(x, [[S.ornith, {x: 500, y: 880, z: 1.04}], [C.guerrilla, {x: 540, y: 840, z: 1.08}, 'sine.inOut'], [S.units, {x: 580, y: 800, z: 1.14}, 'sine.inOut']])}
      bg="#3a2414"
      layers={[
        {
          depth: 1,
          node: (
            <BirdStudy t={t}>
              <g transform="translate(700 700)">
                <Chalkboard w={700} h={460} text="GUERRILLA" write={write} sub="— TACTICS —" subWrite={write2} />
                {/* schizzo: un branco che si divide in tante frecce */}
                <g opacity={clamp(write * 2)} stroke="#f4f1ea" strokeWidth={5} fill="none" strokeLinecap="round">
                  <circle cx={-170} cy={110} r={34} />
                  {[-50, -15, 20, 55].map((a, i) => {
                    const r = (a * Math.PI) / 180;
                    return <path key={i} d={`M ${-130} ${110} l ${Math.cos(r) * 150} ${Math.sin(r) * 150} m -14 -6 l 14 6 l -10 12`} />;
                  })}
                </g>
              </g>
              <Who2 who="birdman" x={170} y={FLOOR + 80} s={0.95} expr={write > 0.1 ? 'excited' : 'happy'} side={write > 0 && write2 < 1 ? 1 : undefined} armR={write > 0 && write2 < 1 ? arm : 30} armL={14} look={0.6} t={t} seed={6} />
              <Glint x={200} y={800} t={t} at={C.called} d={0.4} s={1} />
            </BirdStudy>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 21 · "SMALL, FAST UNITS…" un gruppetto per parola */
const UNIT_F = 2.6;
const unitDefs = [
  {at: C.small - 0.15, y: 1020, s: 0.42, dir: 1 as const, x0: -260},
  {at: C.fast - 0.2, y: 1180, s: 0.62, dir: -1 as const, x0: 1360},
  {at: C.units - 0.15, y: 1420, s: 0.95, dir: 1 as const, x0: -520},
];
export const UnitsScene: React.FC<{t: number}> = ({t}) => {
  const pos = (u: (typeof unitDefs)[0], k: number, tt: number) => u.x0 - u.dir * k * 120 * u.s + u.dir * emuX(Math.max(0, tt - u.at), UNIT_F, 'run', u.s);
  const push: Push[] = unitDefs.flatMap((u) => [0, 1, 2].map((k) => ({x: pos(u, k, t), y: u.y, r: 110 * u.s + 40})));
  return (
    <Shot2D
      id="units"
      t={t}
      camFn={() => ({x: 540, y: 900, z: 1.02})}
      bg="#f2a24e"
      layers={fieldLayers({
        t,
        y1: 1520,
        rows: 6,
        push,
        mid: (
          <g>
            {unitDefs.map((u, ui) =>
              [0, 1, 2].map((k) => (
                <g key={`${ui}${k}`}>
                  <Emu2 x={pos(u, k, t)} y={u.y + (k % 2) * 14} s={u.s} dir={u.dir} t={t} gait="run" phase={k * 0.33 + t * UNIT_F} expr="happy" seed={200 + ui * 3 + k} />
                  <FootDust puffs={emuFootfalls(t, UNIT_F, 'run', (x) => pos(u, k, x), u.dir, u.s)} y={u.y} s={u.s} dir={u.dir} />
                </g>
              )),
            )}
          </g>
        ),
      })}
    />
  );
};

/* ---------------------------------------------------------------- 22 · "…THAT NEVER STAND AND FIGHT." il sergente fa la giravolta */
export const NeverScene: React.FC<{t: number}> = ({t}) => {
  const guard = spring(t, C.stand - 0.1, 0.3);
  const spinT = clamp((t - C.fight) / 0.7);
  const spin = Math.floor(spinT * 8);
  const views: {side?: number; back?: boolean}[] = [{}, {side: 1}, {back: true}, {side: -1}];
  const v = spinT > 0 && spinT < 1 ? views[spin % 4] : {};
  const dizzy = t > C.fight + 0.7;
  const passes = [
    {at: C.never + 0.15, y: 1250, s: 0.7, dir: 1 as const},
    {at: C.stand - 0.05, y: 1420, s: 0.95, dir: -1 as const},
    {at: C.fight - 0.15, y: 1300, s: 0.8, dir: 1 as const},
    {at: C.fight + 0.05, y: 1480, s: 1.05, dir: -1 as const},
  ];
  return (
    <Shot2D
      id="never"
      t={t}
      camFn={() => ({x: 540, y: 900, z: 1.06})}
      bg="#f2a24e"
      layers={fieldLayers({
        t,
        y1: 1200,
        rows: 4,
        mid: (
          <g>
            {passes.slice(0, 1).map((p, i) => (
              <Emu2 key={i} x={(p.dir > 0 ? -700 : 1700) + p.dir * emuX(t - p.at + 0.4, 2.6, 'run', p.s)} y={p.y} s={p.s} dir={p.dir} t={t} gait="run" phase={t * 2.6 + i * 0.4} expr="happy" seed={220 + i} />
            ))}
            <Who2
              who="sergeant" x={540} y={1380} s={1.0} expr={dizzy ? 'sleepy' : t > C.stand - 0.1 ? 'angry' : 'annoyed'} armL={dizzy ? 20 : guard * 135} armR={dizzy ? 20 : guard * 120 + Math.sin(t * 9) * 8 * guard}
              side={v.side} back={v.back} rot={dizzy ? Math.sin(t * 6) * 8 : 0} t={t} seed={2} sq={wob(t, C.stand - 0.1, 0.5, 4, 6)}
            />
            {dizzy &&
              [0, 1, 2].map((k) => {
                const a = t * 6 + (k * Math.PI * 2) / 3;
                return <path key={k} d={`M ${540 + Math.cos(a) * 120} ${700 + Math.sin(a) * 26} l 0 -22 l 14 18 l -24 -6 l 24 -6 l -14 18 Z`} fill="#ffe27a" stroke={OUT} strokeWidth={4} />;
              })}
            {passes.slice(1).map((p, i) => (
              <Emu2 key={i} x={(p.dir > 0 ? -700 : 1700) + p.dir * emuX(t - p.at + 0.4, 2.6, 'run', p.s)} y={p.y} s={p.s} dir={p.dir} t={t} gait="run" phase={t * 2.6 + i * 0.4} expr="smug" seed={224 + i} />
            ))}
            {t > C.fight && t < C.fight + 0.5 && <Zoomlines x={540} y={900} t={t} at={C.fight} d={0.45} color="#fff3cf" />}
          </g>
        ),
      })}
    />
  );
};

/* ---------------------------------------------------------------- 23 · "MEREDITH ADMITTED…" il rapporto di notte, nella tenda */
export const MeredithScene: React.FC<{t: number}> = ({t}) => {
  const write = ramp(t, S.meredith + 0.1, S.tanks + 0.1, 'none');
  const sigh = spring(t, C.admitted, 0.4);
  return (
    <Shot2D
      id="meredith"
      t={t}
      camFn={(x) => ({x: 560, y: 900 - (x - S.meredith) * 12, z: 1.06 + (x - S.meredith) * 0.03})}
      bg="#241a10"
      layers={[
        {
          depth: 1,
          node: (
            <ArmyTent t={t}>
              <Who2 who="meredith" x={250} y={1360} s={1.0} expr={t < C.admitted ? 'worried' : 'sad'} armR={70 + Math.sin(t * 20) * 5} armL={30} look={0.7} lookY={0.5} tilt={sigh * -6} dy={sigh * 14} t={t} seed={5} />
              <rect x={170} y={1170} width={800} height={50} rx={8} fill="#6a4628" stroke={OUT} strokeWidth={8} />
              <path d="M 220 1220 L 220 1400 M 920 1220 L 920 1400" stroke={OUT} strokeWidth={18} />
              <g transform="translate(730 900) rotate(4) scale(0.92)">
                <ReportSheet title="REPORT" lines={['Subject: EMUS', 'These birds can face', 'machine guns with', 'the invulnerability', 'of TANKS.']} write={write} hi={4} />
              </g>
            </ArmyTent>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 24 · "…COULD FACE MACHINE GUNS LIKE TANKS." l'ombra dell'emù è un carro armato */
export const TanksScene: React.FC<{t: number}> = ({t}) => {
  const tt = t - S.tanks;
  const x = 300 + emuX(tt, 0.75, 'walk', 0.9);
  const shadowO = ramp(t, C.machine2, C.tanks + 0.1);
  const hits = Array.from({length: 10}, (_, i) => S.tanks + 0.25 + i * 0.17);
  return (
    <Shot2D
      id="tanks"
      t={t}
      camFn={(q) => ({x: 560 + (q - S.tanks) * 60, y: 960, z: 1.0})}
      bg="#c8553a"
      layers={fieldLayers({
        t,
        horizon: 960,
        sun: [140, 780],
        tone: 'sunset',
        wheat: false,
        mid: (
          <g>
            <g transform={`translate(${x + 260} 1418) scale(0.95 0.55)`}>
              <TankShadow o={0.2 + shadowO * 0.55} />
            </g>
            <Emu2 x={x} y={1400} s={0.9} t={t} gait="walk" phase={tt * 0.75} expr={t > C.tanks - 0.1 ? 'smug' : 'neutral'} shadow={false} seed={240} />
            {hits.map((h, i) => {
              const u = (t - h) / 0.35;
              if (u < 0 || u > 1) return null;
              const r = rand(i * 9 + 1);
              const hx = x - 80 + r() * 150;
              const hy = 1020 + r() * 200;
              return (
                <g key={i}>
                  <path d={`M ${hx - 400 * (1 - u * 3)} ${hy} L ${hx} ${hy}`} stroke="#ffe7a0" strokeWidth={5} opacity={u < 0.3 ? 0.9 : 0} />
                  <Glint x={hx} y={hy} t={t} at={h + 0.08} d={0.25} s={0.9} color="#fff6c8" />
                  {u > 0.25 && <path d={`M ${hx} ${hy} q ${-40 - r() * 60} ${-60 * u} ${-120 * u} ${60 * u * u}`} stroke="#ffe7a0" strokeWidth={3} fill="none" opacity={1 - u} />}
                </g>
              );
            })}
            {t > C.tanks && t < C.tanks + 0.5 && <Zoomlines x={x + 40} y={1100} t={t} at={C.tanks} d={0.45} color="#fff3cf" />}
          </g>
        ),
      })}
    />
  );
};

/* ---------------------------------------------------------------- 25 · "TURNS OUT, THE EMUS DIDN'T JUST WIN THE WAR…" */
export const WinScene: React.FC<{t: number}> = ({t}) => {
  const tt = t - S.win;
  const puff = spring(t, C.win - 0.05, 0.4);
  const truckX = 700 + tt * 120;
  return (
    <Shot2D
      id="win"
      t={t}
      camFn={(q) => camAt(q, [[S.win, {x: 540, y: 880, z: 1.0}], [C.win, {x: 540, y: 860, z: 1.08}, 'sine.inOut'], [S.ran, {x: 540, y: 850, z: 1.12}, 'sine.out']])}
      bg="#c8553a"
      layers={fieldLayers({
        t,
        horizon: 940,
        sun: [420, 760],
        tone: 'sunset',
        y0: 1000,
        y1: 1460,
        rows: 5,
        trampled: 0.25,
        back: (
          <g transform={`translate(${truckX} 990) scale(0.3)`}>
            <ArmyTruck spin={tt * 2} bounce={Math.abs(Math.sin(t * 9)) * 6}>
              <g transform="translate(-380 -250)">
                <path d="M 0 0 L 0 -200" stroke={OUT} strokeWidth={10} />
                <path d={`M 0 -200 Q 60 ${-210 + Math.sin(t * 9) * 16} 120 -190 Q 70 ${-160 + Math.sin(t * 9 + 1) * 14} 0 -140 Z`} fill="#fbf6ea" stroke={OUT} strokeWidth={6} />
              </g>
            </ArmyTruck>
          </g>
        ),
        mid: (
          <g>
            {[{x: 200, s: 0.62, ph: 0}, {x: 860, s: 0.66, ph: 0.4}, {x: 330, s: 0.5, ph: 0.7}, {x: 760, s: 0.52, ph: 0.2}].map((e, i) => {
              const h = hop(t, S.win + 0.3 + e.ph + Math.floor((t - S.win - e.ph) / 0.7) * 0.7, 0.4, 60);
              return <Emu2 key={i} x={e.x} y={1330 - (i > 1 ? 120 : 0)} dy={h.dy} s={e.s} dir={i % 2 ? -1 : 1} t={t} expr="happy" head={i % 2 ? 'front' : 'side'} beak={0.5} seed={250 + i} />;
            })}
            <Emu2 x={540} y={1380} s={1.0} leader hat={1} tall={0.4 + puff * 0.6} t={t} expr="proud" head={t > C.win ? 'front' : 'side'} turn={headTurn(t, C.win - 0.05, true).turn} seed={260} />
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
              const r = rand(i * 5 + 3);
              const u = ((t * 0.5 + r()) % 1);
              return <path key={i} d={`M ${100 + r() * 900} ${300 + u * 900} q 20 -14 40 0 q -20 10 -40 0 Z`} fill="#6c533e" stroke={OUT} strokeWidth={3} transform={`rotate(${t * 120 + i * 40} ${120 + r() * 900} ${300 + u * 900})`} opacity={0.8} />;
            })}
          </g>
        ),
      })}
    />
  );
};

/* ---------------------------------------------------------------- 26 · "…THEY RAN AWAY WITH IT." l'emù col cappello scappa con la mitragliatrice */
export const RanScene: React.FC<{t: number}> = ({t}) => {
  const grab = C.ran - 0.05;
  const tt = Math.max(0, t - grab);
  const x = 300 + emuX(tt, 1.15, 'run', 0.85);
  const pre = t < grab;
  return (
    <Shot2D
      id="ran"
      t={t}
      camFn={(q) => ({x: 540 + Math.max(0, q - grab - 0.3) * 520, y: 880, z: 1.04})}
      bg="#c8553a"
      layers={fieldLayers({
        t,
        horizon: 920,
        sun: [860, 720],
        tone: 'sunset',
        rays: 1,
        y1: 1260,
        rows: 4,
        push: [{x, y: 1330, r: 140}],
        mid: (
          <g>
            <Emu2 x={x} y={FLOOR} s={0.85} hat={1} leader t={t} gait={pre ? 'stand' : 'run'} phase={tt * 1.15} expr={pre ? 'sly' : 'happy'} peck={pre ? ramp(t, S.ran, grab, 'power2.in') * 0.8 : 0} seed={270} />
            {/* la mitragliatrice nel becco */}
            {!pre && (
              <g transform={`translate(${x + 190 * 0.85} ${FLOOR - 520 * 0.85 + Math.cos(tt * 2 * Math.PI * 2.3) * 10}) rotate(${Math.sin(tt * 14) * 5}) scale(0.38)`}>
                <LewisGun t={t} s={1} tripod={false} />
              </g>
            )}
            {pre && (
              <g transform={`translate(560 ${FLOOR})`}>
                <LewisGun t={t} s={0.5} />
              </g>
            )}
            <FootDust puffs={emuFootfalls(t, 1.15, 'run', (q) => 300 + emuX(Math.max(0, q - grab), 1.15, 'run', 0.85), 1, 0.85)} y={FLOOR} s={0.85} />
          </g>
        ),
      })}
    />
  );
};

/* ---------------------------------------------------------------- 27 · "AND THAT'S WHY…" → loop sull'apertura */
export const LoopScene: React.FC<{t: number}> = ({t}) => <OpenScene t={t - TOTAL} id="loop" />;

