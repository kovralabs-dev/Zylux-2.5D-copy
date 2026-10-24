import React from 'react';
import {OUT} from '../../lib/Character';
import {FONT_HAND, FONT_PRINT, FONT_STAMP, FONT_STENCIL, FONT_TYPE} from '../../lib/fonts';
import {camAt, clamp, mix, ramp, rand, snapAt} from '../../lib/kit';
import {Bookshelf} from '../../lib/propsMedieval';
import {
  Blast, BookCover, Briefcase, DressDummy, DustMotes, Fish, Folder, HangLamp, LAMP, Magnifier, OfficeWall, Paint, Paper, Photo, PlankFloor, SoldierToken, SpySilhouette, Spotlight, Stamp, TankToken,
  TearCalendar, WarMap, mxy,
} from '../../lib/propsWW2';
import {Character} from '../../lib/Character';
import {BarristerWig, BigQ, BlurLines, Draw, DustPuff, HandText, HorizonFlashes, NavyCap, PlayingCard, RedCircle, SheetBody, ThoughtBubble, TypeLine} from './bits';
import {C, S} from './cues';
import {P, W16, popIn, talk, win} from './kit16';
import {Bunker, DeskTop, DoorSign, Morgue, WarRoom, Archive} from './sets';

/* =====================================================================
 * PARTE 1 (0:00–1:56): il gancio, il titolo, la Sicilia, il Trout Memo, Fleming, Montagu e Cholmondeley, il piano.
 * ===================================================================== */

/** Coordinate nel mondo di un punto della mappa a muro (WarRoom/Bunker: x 600, y 40, larghezza 720). */
const wm = (lon: number, lat: number): [number, number] => {
  const [u, v] = mxy(lon, lat);
  return [600 + u * 0.72, 40 + v * 0.72];
};

/* ---------------------------------------------------------------- 1 · "IN 1943, ONE OF THE MOST IMPORTANT OFFICERS… DEAD FOR THREE MONTHS." */
export const Open1: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [0, {x: 1900, y: 860, z: 2.3, r: -7}],
    [0.9, {x: 1920, y: 1060, z: 1.12, r: -2}, 'power3.out'],
    [C.dead0 - 0.1, {x: 1990, y: 1090, z: 1.3, r: 1}, 'sine.inOut'],
    [C.dead0 + 0.3, {x: 2080, y: 1150, z: 1.55, r: 2}, 'power3.out'],
    [S.dummy, {x: 2100, y: 1160, z: 1.62, r: 3}],
  ]);
  const open = ramp(t, 0.35, 0.95, 'power2.inOut');
  const typed = ramp(t, 1.0, 4.8, 'none');
  return (
    <DeskTop t={t} cam={cam} id="open1" tone="green">
      {/* mappa di guerra e carte intorno */}
      <g transform="translate(700 420) rotate(-12) scale(1.1)">
        <rect x={-20} y={-20} width={MAPW + 40} height={560} fill="#000" opacity={0.25} />
        <g transform="scale(0.7)">
          <WarMap id="open1map" glow={{sicily: 0.6}} />
        </g>
      </g>
      <Paper x={3050} y={700} w={700} h={900} rot={9} lines={[]} title="MOST SECRET" />
      <Paper x={3150} y={1500} w={650} h={820} rot={-6} lines={[]} />
      <circle cx={760} cy={1600} r={120} fill="none" stroke="#3a2416" strokeWidth={16} opacity={0.4} />
      <Folder x={1920} y={1080} w={1500} h={1040} open={open} label="MAJOR W. MARTIN, R.M." tab="PERSONAL FILE">
        <Paper w={1400} h={960} lines={[]} tone="#f1e7cc" />
        <text x={0} y={-380} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={40} fill="#2a2420" letterSpacing={6}>ADMIRALTY — PERSONNEL</text>
        <Photo x={-420} y={-60} w={330} h={420} id="open1ph" rot={-2}>
          <rect width={330} height={420} fill="#8d877c" />
          <g transform="translate(165 560) scale(0.62)">
            <Character who="martin" expr="neutral" />
          </g>
        </Photo>
        <TypeLine x={-140} y={-200} text="NAME:   W. MARTIN" p={ramp(typed, 0, 0.25)} size={46} />
        <TypeLine x={-140} y={-110} text="RANK:   CAPTAIN (ACTING MAJOR)" p={ramp(typed, 0.25, 0.55)} size={46} />
        <TypeLine x={-140} y={-20} text="UNIT:   ROYAL MARINES" p={ramp(typed, 0.55, 0.8)} size={46} />
        <TypeLine x={-140} y={70} text="STATUS:" p={ramp(typed, 0.8, 1)} size={46} />
        <Stamp text="DECEASED" x={260} y={190} p={ramp(t, C.dead0 - 0.12, C.dead0 + 0.04)} size={110} rot={-9} />
        <HandText x={250} y={380} text="3 months ago" p={ramp(t, C.months0 - 0.3, C.months0 + 0.5)} size={84} color="#b3261e" rot={-4} />
      </Folder>
    </DeskTop>
  );
};
const MAPW = 700;

/* ---------------------------------------------------------------- 2 · "AND THE STRANGEST PART? HE HAD NEVER BEEN A SOLDIER AT ALL." */
export const Dummy2: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.dummy, {x: 960, y: 560, z: 1.0, r: -2}],
    [C.soldier0, {x: 960, y: 520, z: 1.12, r: 1}, 'sine.inOut'],
    [S.redact, {x: 980, y: 470, z: 1.3, r: 2}, 'power2.in'],
  ]);
  const on = ramp(t, C.strangest - 0.05, C.strangest + 0.08);
  const spin = Math.sin((t - S.dummy) * 0.9) * 6;
  return (
    <W16
      id="dummy"
      cam={cam}
      bg="#07060a"
      layers={[
        {depth: 0.8, node: <rect x={-500} y={-300} width={2900} height={1700} fill="#0d0b10" />},
        {depth: 0.9, node: <g><rect x={-500} y={900} width={2900} height={500} fill="#141016" /><Spotlight x={960} y={-200} floorY={960} w={760} o={on} id="dmy" /></g>},
        {
          depth: 1,
          node: (
            <g>
              <ellipse cx={960} cy={960} rx={260} ry={40} fill="#000" opacity={0.5} />
              <g transform={`rotate(${spin} 960 960)`}>
                <DressDummy x={960} y={960} s={1.25} />
              </g>
              {/* cartellino appeso */}
              <g transform={`translate(1110 330) rotate(${8 + Math.sin(t * 2) * 4})`}>
                <line x1={0} y1={0} x2={0} y2={70} stroke="#d9c79c" strokeWidth={4} />
                <rect x={-120} y={70} width={240} height={150} rx={10} fill="#e9dfc6" stroke={OUT} strokeWidth={5} />
                <circle cx={0} cy={92} r={10} fill="#0d0b10" />
                <text x={0} y={150} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={30} fill="#2a2420">ROYAL MARINES</text>
                <Stamp text="CIVILIAN" x={0} y={190} p={ramp(t, C.soldier0 + 0.55, C.soldier0 + 0.7)} size={44} rot={-8} />
              </g>
              <DustMotes x={700} y={0} w={520} h={900} t={t} n={26} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 3 · "HIS REAL NAME WOULD STAY SECRET FOR MORE THAN FIFTY YEARS." */
export const Redact3: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.redact, {x: 1650, y: 1060, z: 1.5, r: -3}],
    [C.secret0 + 0.3, {x: 1750, y: 1080, z: 1.35, r: 0}, 'sine.inOut'],
    [C.fifty0 - 0.1, {x: 2420, y: 1060, z: 1.45, r: 3}, 'power2.inOut'],
    [S.title, {x: 2440, y: 1050, z: 1.6, r: 3}],
  ]);
  const bar = ramp(t, C.realName0 + 0.15, C.realName0 + 0.75, 'power1.inOut');
  const years = Math.round(mix(1943, 1996, ramp(t, C.fifty0 - 0.1, S.title - 0.2, 'power2.in')));
  return (
    <DeskTop t={t} cam={cam} id="redact" tone="wood" lamp={{x: 1900, y: 1080}}>
      <g transform="translate(1650 1080) rotate(-4)">
        <rect x={-560} y={-330} width={1120} height={660} fill="#000" opacity={0.3} transform="translate(12 16)" />
        <rect x={-560} y={-330} width={1120} height={660} rx={10} fill="#f4ecd6" stroke={OUT} strokeWidth={6} />
        {[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={-540} x2={540} y1={-180 + i * 90} y2={-180 + i * 90} stroke="#9fb8d8" strokeWidth={3} />)}
        <line x1={-560} x2={560} y1={-250} y2={-250} stroke="#d06a6a" strokeWidth={4} />
        <text x={-500} y={-270} fontFamily={FONT_TYPE} fontSize={44} fill="#2a2420">INDEX CARD — MOST SECRET</text>
        <text x={-500} y={-110} fontFamily={FONT_TYPE} fontSize={54} fill="#2a2420">REAL NAME:</text>
        <text x={-130} y={-110} fontFamily={FONT_HAND} fontSize={76} fill="#1f3a7a">G~~~ M~~~~~</text>
        <rect x={-150} y={-180} width={620 * bar} height={96} fill="#141010" />
        <text x={-500} y={0} fontFamily={FONT_TYPE} fontSize={54} fill="#2a2420">DISCLOSE:</text>
        <text x={-130} y={0} fontFamily={FONT_TYPE} fontSize={54} fill="#b3261e">NEVER</text>
        <Stamp text="SECRET" x={260} y={170} p={ramp(t, C.secret0 - 0.1, C.secret0 + 0.05)} size={96} rot={-10} />
      </g>
      <g transform="translate(2450 1060)">
        <TearCalendar x={0} y={0} s={1.5} top="YEAR" big={String(years)} sub={years >= 1996 ? '53 YEARS' : 'SECRET'} rot={4} />
      </g>
    </DeskTop>
  );
};

/* ---------------------------------------------------------------- 4 · TITOLO: "OPERATION MINCEMEAT" (una sola volta, pulito, senza sottotitoli) */
export const Title4: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.title, {x: 960, y: 560, z: 0.82, r: -5}],
    [S.title + 0.9, {x: 960, y: 545, z: 1.0, r: -1}, 'power3.out'],
    [S.foolHitler, {x: 960, y: 540, z: 1.08, r: 0}],
  ]);
  const ink = ramp(t, C.mincemeat - 0.6, C.mincemeat + 0.05, 'power2.out');
  return (
    <W16
      id="title"
      cam={cam}
      bg="#0c0907"
      layers={[
        {
          depth: 0.9,
          node: (
            <g>
              <rect x={-600} y={-400} width={3100} height={1900} fill="#2a1a10" />
              {Array.from({length: 30}, (_, i) => <path key={i} d={`M -600 ${i * 70 - 400} Q 960 ${i * 70 - 380} 2500 ${i * 70 - 400}`} stroke="#3a2416" strokeWidth={10} fill="none" opacity={0.6} />)}
              <defs>
                <radialGradient id="titlePool">
                  <stop offset="0%" stopColor={LAMP} stopOpacity={0.22} />
                  <stop offset="100%" stopColor={LAMP} stopOpacity={0} />
                </radialGradient>
              </defs>
              <circle cx={960} cy={540} r={1100} fill="url(#titlePool)" />
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <Folder x={960} y={560} w={1500} h={820} open={0} rot={-2} tab="1943" />
              <g transform="translate(960 560) rotate(-2)">
                <text x={0} y={-230} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={44} fill="#3a2a1a" letterSpacing={10}>
                  NAVAL INTELLIGENCE · 1943
                </text>
                <text x={0} y={-60} textAnchor="middle" fontFamily={FONT_STENCIL} fontWeight={700} fontSize={140} fill="#2a2420" letterSpacing={18} opacity={0.9}>
                  OPERATION
                </text>
                <g opacity={ink}>
                  <text x={0} y={150} textAnchor="middle" fontFamily={FONT_STENCIL} fontWeight={700} fontSize={196} fill="#8e1b1b" letterSpacing={8} transform={`scale(${1 + (1 - ink) * 0.25})`}>
                    MINCEMEAT
                  </text>
                </g>
                <Stamp text="MOST SECRET" x={470} y={-300} p={ramp(t, C.mincemeat + 0.25, C.mincemeat + 0.4)} size={64} rot={8} />
              </g>
              <Paint x={160} y={100} w={1600} h={900} o={0.35} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 5 · "…THE PLAN TO FOOL HITLER WITH A DEAD BODY." */
export const FoolHitler5: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.foolHitler, {x: 960, y: 520, z: 1.25, r: -2}],
    [C.fool0 + 0.3, {x: 940, y: 560, z: 1.08, r: 0}, 'power2.out'],
    [C.deadBody0 - 0.15, {x: 1000, y: 640, z: 1.15, r: 1}, 'sine.inOut'],
    [C.deadBody0 + 0.25, {x: 1080, y: 800, z: 1.75, r: 3}, 'power3.out'],
    [S.map1, {x: 1090, y: 810, z: 1.85, r: 3}],
  ]);
  const point = ramp(t, C.fool0 - 0.1, C.fool0 + 0.2, 'back.out(2)');
  const crab = ramp(t, C.deadBody0 - 0.2, C.deadBody0 + 0.6, 'power2.out');
  return (
    <Bunker
      t={t}
      cam={cam}
      id="fool"
      mapGlow={{euboea: 0}}
      mapChildren={<circle cx={mxy(22, 38.8)[0]} cy={mxy(22, 38.8)[1]} r={40} fill="#ffcf4a" opacity={point * (0.5 + 0.2 * Math.sin(t * 6))} />}
      behind={<P who="hitler" x={900} y={1020} s={0.86} t={t} expr={t < C.fool0 ? 'smug' : 'happy'} look={t < C.fool0 ? 0.3 : 0.6} lookY={t < C.fool0 ? 0.7 : -0.4} armR={point * 130} armL={10} />}
      onTable={
        <g>
          <Briefcase x={1060} y={790} s={0.52} open={1} wet />
          {/* gocce d'acqua e un granchietto che esce dalla valigetta */}
          {[0, 1, 2].map((i) => {
            const ph = ((t * 1.3 + i * 0.33) % 1);
            return <ellipse key={i} cx={980 + i * 70} cy={862 + ph * 60} rx={7} ry={11} fill="#9fd0e6" opacity={1 - ph} />;
          })}
          <path d="M 1150 760 q 30 -40 10 -80 q -20 -30 10 -60" stroke="#4a6a2a" strokeWidth={12} fill="none" strokeLinecap="round" opacity={crab} />
          <g transform={`translate(${mix(1120, 1290, crab)} ${862}) scale(${0.8 + crab * 0.2})`} opacity={crab}>
            <ellipse cx={0} cy={-20} rx={40} ry={26} fill="#d0502a" stroke={OUT} strokeWidth={5} />
            {[-1, 1].map((s) => <path key={s} d={`M ${s * 30} -30 l ${s * 26} -30 l ${s * 10} 14`} stroke="#d0502a" strokeWidth={9} fill="none" strokeLinecap="round" />)}
            <circle cx={-10} cy={-48} r={6} fill="#141010" />
            <circle cx={10} cy={-48} r={6} fill="#141010" />
            {[-24, -8, 8, 24].map((x) => <line key={x} x1={x} y1={0} x2={x + (x > 0 ? 10 : -10)} y2={16 + Math.sin(t * 20 + x) * 4} stroke="#d0502a" strokeWidth={6} />)}
          </g>
        </g>
      }
    />
  );
};

/* ---------------------------------------------------------------- 7 · "THE PROBLEM? THE GERMANS CAN READ A MAP TOO." */
export const Problem7: React.FC<{t: number}> = ({t}) => {
  const [sx, sy] = wm(14.1, 37.5);
  const cam = camAt(t, [
    [S.problem, {x: sx, y: sy + 30, z: 1.9, r: 2}],
    [C.germansRead, {x: 960, y: 560, z: 1.05, r: -1}, 'power3.out'],
    [C.map0, {x: 930, y: 500, z: 1.18, r: 0}, 'sine.inOut'],
    [S.churchill1, {x: 930, y: 480, z: 1.28, r: 1}],
  ]);
  const look = snapAt(t, [[S.problem, 0.6], [C.map0 - 0.2, -0.7]], 0.12);
  return (
    <Bunker
      t={t}
      cam={cam}
      id="problem"
      mapChildren={<RedCircle x={mxy(14.1, 37.5)[0]} y={mxy(14.1, 37.5)[1]} rx={50} ry={34} p={ramp(t, C.map0 - 0.15, C.map0 + 0.45)} w={5} />}
      behind={
        <g>
          <P who="officerDE" x={640} y={1020} s={0.84} t={t} expr="sly" look={0.7} lookY={-0.5} armR={ramp(t, C.germansRead, C.germansRead + 0.3) * 95} seed={2} />
          <P who="officerDE" x={1300} y={1020} s={0.84} t={t} expr={t < C.map0 ? 'neutral' : 'smug'} look={look} lookY={-0.3} armL={ramp(t, C.map0 - 0.2, C.map0 + 0.1) * 120} seed={5} />
        </g>
      }
      front={
        <g transform={`translate(${mix(1100, sx + 60, ramp(t, C.germansRead, C.map0, 'power2.inOut'))} ${mix(700, sy + 20, ramp(t, C.germansRead, C.map0, 'power2.inOut'))})`}>
          <Magnifier x={0} y={0} s={0.55} rot={-35} />
        </g>
      }
    />
  );
};

/* ---------------------------------------------------------------- 8 · "AS CHURCHILL SUPPOSEDLY PUT IT, ANYONE BUT A FOOL WOULD KNOW IT WAS SICILY." */
export const Churchill8: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.churchill1, {x: 980, y: 560, z: 1.02, r: -1}],
    [C.anyone, {x: 960, y: 530, z: 1.12, r: 0}, 'sine.inOut'],
    [C.itWasSicily, {x: 900, y: 470, z: 1.32, r: 1}, 'power3.out'],
    [S.hitlerTroops, {x: 890, y: 460, z: 1.38, r: 1}],
  ]);
  const point = ramp(t, C.anyone - 0.1, C.anyone + 0.25, 'back.out(2)');
  const [sx, sy] = wm(14.1, 37.5);
  return (
    <WarRoom
      t={t}
      cam={cam}
      id="church1"
      mapGlow={{sicily: ramp(t, C.itWasSicily - 0.1, C.itWasSicily + 0.2)}}
      wallExtra={<DoorSign x={1670} y={600} text="WAR ROOM" sub="CABINET OFFICE" />}
      behind={
        <g>
          <P who="churchill" x={760} y={1020} s={0.88} t={t} expr={t < C.anyone ? 'smug' : t < C.itWasSicily ? 'sly' : 'happy'} look={0.5} lookY={-0.2} armR={point * 120} seed={4} />
        </g>
      }
      onTable={
        <g>
          <ellipse cx={1240} cy={858} rx={70} ry={16} fill="#2a2420" stroke={OUT} strokeWidth={4} />
          <rect x={1300} y={800} width={180} height={60} fill="#e9dfc6" stroke={OUT} strokeWidth={4} transform="rotate(-6 1390 830)" />
        </g>
      }
      fg={<g>{[0, 1, 2].map((i) => {
        const ph = ((t - S.churchill1) * 0.3 + i / 3) % 1;
        return <circle key={i} cx={870 + ph * 120 + Math.sin(ph * 8) * 20} cy={560 - ph * 380} r={20 + ph * 60} fill="#e9e4da" opacity={0.35 * (1 - ph)} />;
      })}</g>}
      extra={[{depth: 1.02, node: <g opacity={ramp(t, C.itWasSicily - 0.1, C.itWasSicily + 0.2)}><circle cx={sx} cy={sy} r={70 + Math.sin(t * 6) * 6} fill="none" stroke="#ffcf4a" strokeWidth={8} /></g>}]}
    />
  );
};

/* ---------------------------------------------------------------- 9 · "IF HITLER FILLS THAT ISLAND WITH TROOPS…" */
export const HitlerTroops9: React.FC<{t: number}> = ({t}) => {
  const [sx, sy] = wm(14.1, 37.5);
  const slam = C.ifHitler + 0.55;
  const cam = camAt(t, [
    [S.hitlerTroops, {x: 960, y: 540, z: 1.08, r: 1}],
    [slam, {x: 950, y: 560, z: 1.0, r: -1}, 'power2.out'],
    [C.troops0, {x: sx, y: sy + 40, z: 1.65, r: 2}, 'power3.inOut'],
    [S.massacre, {x: sx, y: sy + 30, z: 1.8, r: 3}],
  ]);
  const armUp = t < slam ? ramp(t, S.hitlerTroops, slam - 0.15, 'power2.out') * 150 : 150 - ramp(t, slam - 0.1, slam, 'power3.in') * 170;
  const drops = Array.from({length: 9}, (_, i) => ({dx: ((i * 37) % 7) * 9 - 28, dy: ((i * 53) % 5) * 7 - 14, at: C.troops0 - 0.3 + i * 0.09}));
  return (
    <Bunker
      t={t}
      cam={cam}
      id="troops"
      mapGlow={{sicily: 0.5}}
      mapChildren={
        <g>
          {drops.map((d, i) => {
            const p = ramp(t, d.at, d.at + 0.22, 'power2.in');
            if (p <= 0) return null;
            const [u, v] = mxy(14.1, 37.5);
            return (
              <g key={i} transform={`translate(${u + d.dx * 1.3} ${v + d.dy - (1 - p) * 160}) scale(0.34)`} opacity={p}>
                <SoldierToken />
              </g>
            );
          })}
        </g>
      }
      behind={<P who="hitler" x={1420} y={1020} s={0.88} t={t} expr="angry" look={-0.6} lookY={-0.2} armL={Math.max(-20, armUp)} armR={20} mouthOpen={talk(t, S.hitlerTroops, S.massacre, 1.4)} />}
      onTable={
        <g>
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={`translate(${560 + i * 70} ${850 - (t > slam && t < slam + 0.4 ? Math.sin((t - slam) * 25) * 14 * Math.exp(-(t - slam) * 8) : 0)}) scale(0.3)`}>
              <SoldierToken />
            </g>
          ))}
        </g>
      }
    />
  );
};

/* ---------------------------------------------------------------- 10 · "…THE INVASION COULD TURN INTO A MASSACRE." */
export const Massacre10: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.massacre, {x: 960, y: 540, z: 1.0, r: -1}],
    [C.massacre, {x: 980, y: 560, z: 1.08, r: 0}, 'sine.inOut'],
    [S.bluff, {x: 1000, y: 580, z: 1.22, r: 1}, 'power2.out'],
  ]);
  const red = ramp(t, C.massacre - 0.05, C.massacre + 0.12) * (1 - ramp(t, C.massacre + 0.3, S.bluff));
  const run = ramp(t, S.massacre, S.bluff, 'none');
  return (
    <W16
      id="massacre"
      cam={cam}
      bg="#06080f"
      layers={[
        {
          depth: 0.4,
          node: (
            <g>
              <defs>
                <linearGradient id="msky" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#05070f" />
                  <stop offset="100%" stopColor="#1c2440" />
                </linearGradient>
              </defs>
              <rect x={-600} y={-500} width={3100} height={1200} fill="url(#msky)" />
              <circle cx={1500} cy={130} r={52} fill="#e9eef8" />
              <circle cx={1500} cy={130} r={180} fill="#dfe8ff" opacity={0.08} />
              {[0, 1, 2].map((k) => {
                const a = Math.sin(t * 0.7 + k * 2.2) * 22 + (k - 1) * 14;
                return <path key={k} d={`M ${300 + k * 650} 640 l ${Math.tan((a * Math.PI) / 180) * 1000 - 50} -1100 l 120 0 Z`} fill="#dfe8ff" opacity={0.13} />;
              })}
              <HorizonFlashes x={-200} y={620} w={2300} t={t} at={C.massacre - 0.05} n={8} />
            </g>
          ),
        },
        {
          depth: 0.65,
          node: (
            <g>
              <rect x={-600} y={600} width={3100} height={400} fill="#16233a" />
              <path d="M -600 640 L 2500 640" stroke="#8fa8c8" strokeWidth={3} opacity={0.4} />
              {Array.from({length: 6}, (_, i) => (
                <g key={i} transform={`translate(${-80 + i * 400 + run * 60} ${660 + (i % 2) * 14}) scale(${0.55 + (i % 3) * 0.08})`}>
                  <path d="M -200 -40 L 180 -40 L 210 30 L -220 30 Z" fill="#0b1322" stroke="#24344e" strokeWidth={4} />
                  <path d="M 200 -40 L 240 30" stroke="#0b1322" strokeWidth={20} />
                  {[0, 1, 2, 3].map((k) => <path key={k} d={`M ${-150 + k * 80} -40 C ${-150 + k * 80} -70 ${-110 + k * 80} -70 ${-110 + k * 80} -40 Z`} fill="#0b1322" />)}
                  <ellipse cx={-260} cy={30} rx={70} ry={8} fill="#cfe0f0" opacity={0.35} />
                </g>
              ))}
            </g>
          ),
        },
        {
          depth: 0.85,
          node: (
            <g>
              <path d="M -600 780 Q 300 700 960 740 Q 1650 700 2500 770 L 2500 1400 L -600 1400 Z" fill="#3a3428" />
              <path d="M -600 780 Q 300 700 960 740 Q 1650 700 2500 770" stroke="#5a5242" strokeWidth={10} fill="none" />
              {[180, 1560].map((x, i) => (
                <g key={i} transform={`translate(${x} 745)`}>
                  <path d="M -200 0 Q -190 -140 0 -150 Q 190 -140 200 0 Z" fill="#5a564c" stroke={OUT} strokeWidth={6} />
                  <rect x={-90} y={-92} width={180} height={26} fill="#0a0a0a" />
                  <line x1={40} y1={-80} x2={220} y2={-66} stroke="#1a1a1a" strokeWidth={16} strokeLinecap="round" />
                  {t > C.massacre - 0.1 && t < C.massacre + 1.2 && Math.floor(t * 18 + i) % 2 === 0 && <circle cx={230} cy={-66} r={26} fill="#ffcf4a" />}
                </g>
              ))}
              {[0, 1, 2].map((i) => {
                const at = C.massacre - 0.1 + i * 0.22;
                return <Blast key={i} x={520 + i * 520} y={770} p={ramp(t, at, at + 1.1, 'none')} s={1.3} seed={i + 4} />;
              })}
            </g>
          ),
        },
        {
          depth: 1.1,
          node: (
            <g>
              <path d={`M -600 960 ${Array.from({length: 46}, (_, i) => `L ${-600 + i * 70} ${960 + (i % 2 ? -28 : 28)}`).join(' ')}`} stroke="#1d1a18" strokeWidth={6} fill="none" />
              <path d={`M -600 960 ${Array.from({length: 46}, (_, i) => `L ${-600 + i * 70} ${960 + (i % 2 ? 28 : -28)}`).join(' ')}`} stroke="#1d1a18" strokeWidth={6} fill="none" />
              {[120, 760, 1420, 2000].map((x, i) => (
                <g key={i} transform={`translate(${x} ${1080 + (i % 2) * 40}) scale(${1.1 + (i % 2) * 0.25})`}>
                  <path d="M -90 0 L 90 -130 M 90 0 L -90 -130 M 0 10 L 0 -150" stroke="#14110f" strokeWidth={26} strokeLinecap="round" />
                </g>
              ))}
            </g>
          ),
          dof: true,
        },
        {depth: 1, node: <rect x={-600} y={-500} width={3100} height={2000} fill="#ff3a1a" opacity={red * 0.28} style={{mixBlendMode: 'screen'}} />},
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 11 · "SO BRITISH INTELLIGENCE NEEDED A WAY… LOOK LIKE A BLUFF." */
const SicilyCardFront: React.FC = () => {
  const pts = [[12.4, 37.8], [13.3, 38.2], [14.5, 38.05], [15.6, 38.3], [15.1, 37.4], [15.3, 37.0], [15.1, 36.65], [14.4, 36.8], [13.5, 37.2], [12.6, 37.6]];
  const d = 'M ' + pts.map(([a, b]) => `${(a - 14) * 70} ${(37.5 - b) * 90}`).join(' L ') + ' Z';
  return (
    <g>
      <text x={0} y={-190} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={54} fill="#8e1b1b" letterSpacing={6}>SICILY</text>
      <path d={d} fill="#dccb9f" stroke={OUT} strokeWidth={6} />
      <circle cx={0} cy={0} r={120} fill="none" stroke="#b3261e" strokeWidth={8} />
      <path d="M -150 0 L 150 0 M 0 -150 L 0 150" stroke="#b3261e" strokeWidth={6} />
      <text x={0} y={220} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={36} fill="#2a2420">TARGET</text>
    </g>
  );
};

export const Bluff11: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.bluff, {x: 960, y: 560, z: 1.0, r: 0}],
    [C.obviousTarget, {x: 960, y: 600, z: 1.1, r: -1}, 'sine.inOut'],
    [C.look0 - 0.1, {x: 960, y: 650, z: 1.32, r: 1}, 'power2.inOut'],
    [S.archive, {x: 960, y: 660, z: 1.42, r: 2}],
  ]);
  const flip = ramp(t, C.look0, C.bluff + 0.05, 'power2.inOut');
  const after = t > C.bluff;
  return (
    <WarRoom
      t={t}
      cam={cam}
      id="bluff"
      mapGlow={{sicily: 0.6}}
      behind={
        <g>
          <P who="montagu" x={620} y={1020} s={0.84} t={t} expr={after ? 'sly' : t > C.obviousTarget ? 'worried' : 'neutral'} look={after ? 0.6 : 0.4} lookY={0.5} seed={2} />
          <P who="cholmondeley" x={1320} y={1020} s={0.86} t={t} expr={after ? 'smug' : t > C.obviousTarget ? 'worried' : 'neutral'} look={-0.4} lookY={0.5} seed={6} />
        </g>
      }
      onTable={
        <g>
          <PlayingCard x={960} y={700} w={300} h={430} flip={flip} front={<g transform="scale(0.8)"><SicilyCardFront /></g>} backText="BLUFF" rot={-3} />
          <rect x={460} y={830} width={220} height={40} fill="#e9dfc6" stroke={OUT} strokeWidth={4} transform="rotate(-4 570 850)" />
        </g>
      }
    />
  );
};

/* ---------------------------------------------------------------- 12 · "THE ANSWER CAME FROM AN OLD MEMO." */
export const Archive12: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.archive, {x: 960, y: 500, z: 1.0, r: -2}],
    [S.godfrey, {x: 1010, y: 420, z: 1.45, r: 1}, 'power2.in'],
  ]);
  const pull = ramp(t, C.memo0 - 0.2, C.memo0 + 0.3, 'back.out(2)');
  return (
    <Archive
      t={t}
      cam={cam}
      id="archive"
      pull={pull}
      front={<DustPuff x={1000} y={420} p={ramp(t, C.memo0, C.memo0 + 1.1)} s={1.2} />}
    />
  );
};

/* ---------------------------------------------------------------- 13 · "BACK IN 1939, BRITAIN'S HEAD OF NAVAL INTELLIGENCE… WILD IDEAS TO TRICK THE ENEMY." */
export const Godfrey13: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.godfrey, {x: 900, y: 520, z: 1.2, r: -2}],
    [C.circulated, {x: 960, y: 560, z: 1.0, r: 0}, 'power2.inOut'],
    [C.wildIdeas, {x: 980, y: 420, z: 1.12, r: 1}, 'sine.inOut'],
    [S.trout, {x: 1000, y: 400, z: 1.2, r: 2}],
  ]);
  const fly = ramp(t, C.circulated - 0.1, C.circulated + 1.3, 'power2.out');
  const bubble = ramp(t, C.wildIdeas - 0.15, C.wildIdeas + 0.4);
  return (
    <WarRoom
      t={t}
      cam={cam}
      id="godfrey"
      sepia
      behind={<P who="godfrey" x={960} y={1020} s={0.86} t={t} expr={t > C.wildIdeas ? 'sly' : 'neutral'} look={-0.2} mouthOpen={talk(t, C.back1939, S.trout - 0.3, 0.9)} armL={t > C.circulated ? 60 : 10} seed={3} />}
      onTable={
        <g>
          <TearCalendar x={470} y={760} s={0.5} top="YEAR" big="1939" rot={-5} />
          {Array.from({length: 7}, (_, i) => {
            const dir = i % 2 ? 1 : -1;
            const k = clamp(fly * 1.2 - i * 0.06, 0, 1);
            const x = 960 + dir * (120 + i * 140) * k;
            const y = 840 - Math.sin(k * Math.PI) * (260 + i * 30) + k * 40;
            return (
              <g key={i} transform={`translate(${x} ${y}) rotate(${dir * k * (200 + i * 40)}) scale(${0.5 + k * 0.4})`} opacity={k > 0.98 ? 0 : 1}>
                <rect x={-80} y={-100} width={160} height={200} fill="#f3ead2" stroke={OUT} strokeWidth={5} />
                <BlurLines x={-60} y={-70} w={120} n={5} gap={30} seed={i} />
              </g>
            );
          })}
          <rect x={860} y={830} width={200} height={40} fill="#f3ead2" stroke={OUT} strokeWidth={4} />
        </g>
      }
      front={
        <ThoughtBubble x={1360} y={300} r={210} p={bubble} from={{x: 1060, y: 420}}>
          <g transform="translate(-90 -30) scale(0.32)">
            <Fish x={0} y={0} />
          </g>
          <g transform="translate(90 -40) scale(0.55)">
            <TankToken color="#b9c4c8" />
          </g>
          <text x={10} y={110} textAnchor="middle" fontFamily={FONT_HAND} fontSize={56} fill="#b3261e">?!</text>
        </ThoughtBubble>
      }
      extra={[{depth: 1, node: <g />}]}
    />
  );
};

/* ---------------------------------------------------------------- 14 · "IT'S KNOWN AS THE TROUT MEMO." */
export const Trout14: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.trout, {x: 1920, y: 980, z: 1.3, r: -3}],
    [C.trout, {x: 1920, y: 1000, z: 1.12, r: 0}, 'power2.out'],
    [S.idea28, {x: 1940, y: 1020, z: 1.18, r: 2}],
  ]);
  const jump = ramp(t, C.trout - 0.05, C.trout + 0.95, 'none');
  const arc = Math.sin(jump * Math.PI);
  return (
    <DeskTop t={t} cam={cam} id="trout" tone="wood">
      <Paper x={1920} y={1080} w={1300} h={1500} rot={-3} lines={[]} />
      <g transform="translate(1920 1080) rotate(-3)">
        <text x={0} y={-560} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={46} fill="#2a2420" letterSpacing={4}>NAVAL INTELLIGENCE DIVISION</text>
        <text x={0} y={-470} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={34} fill="#5a4a3a">SEPT. 1939</text>
        <line x1={-520} x2={520} y1={-430} y2={-430} stroke="#2a2420" strokeWidth={4} />
        <text x={0} y={-330} textAnchor="middle" fontFamily={FONT_STENCIL} fontWeight={700} fontSize={110} fill="#1f3a5a" letterSpacing={8}>THE TROUT MEMO</text>
        <BlurLines x={-520} y={-220} w={1040} n={12} gap={56} seed={9} />
        <Stamp text="MOST SECRET" x={330} y={560} p={1} size={60} rot={-8} />
      </g>
      {/* la trota salta fuori dal foglio */}
      <g transform={`translate(${mix(1700, 2250, jump)} ${mix(1250, 1150, jump) - arc * 120}) scale(${(0.5 + arc * 0.55) * (jump > 0 ? 1 : 0.0001)}) rotate(${mix(-40, 30, jump)})`}>
        <ellipse cx={0} cy={160 + arc * 140} rx={260} ry={60} fill="#000" opacity={0.25 * arc} />
        <Fish x={0} y={0} color="#8aa86a" mouth={arc} />
      </g>
      {jump > 0.95 && [0, 1, 2, 3, 4].map((i) => {
        const q = ramp(t, C.trout + 0.9, C.trout + 1.5);
        return <circle key={i} cx={2250 + Math.cos(i * 1.3) * 160 * q} cy={1150 + Math.sin(i * 1.3) * 100 * q} r={18 * (1 - q) + 2} fill="#1f3a5a" opacity={1 - q} />;
      })}
    </DeskTop>
  );
};

/* ---------------------------------------------------------------- 15 · "IDEA NUMBER TWENTY-EIGHT WAS TITLED: 'A SUGGESTION. NOT A VERY NICE ONE.'" */
export const Idea28_15: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.idea28, {x: 1700, y: 500, z: 1.45, r: -2}],
    [C.n28, {x: 1760, y: 1140, z: 1.45, r: 0}, 'power2.inOut'],
    [C.suggestion, {x: 1780, y: 1150, z: 1.55, r: 1}, 'sine.inOut'],
    [S.panels, {x: 1800, y: 1150, z: 1.62, r: 2}],
  ]);
  const typed = ramp(t, C.suggestion - 0.1, C.notNice + 0.75, 'none');
  return (
    <DeskTop t={t} cam={cam} id="idea28" tone="wood">
      <Paper x={1920} y={900} w={1500} h={1900} rot={-1} lines={[]} />
      <g transform="translate(1920 900) rotate(-1)">
        {[25, 26, 27].map((n, i) => (
          <g key={n}>
            <text x={-640} y={-680 + i * 250} fontFamily={FONT_TYPE} fontSize={56} fill="#2a2420">{n}.</text>
            <BlurLines x={-520} y={-712 + i * 250} w={1100} n={3} gap={58} seed={n} />
          </g>
        ))}
        <text x={-640} y={130} fontFamily={FONT_TYPE} fontSize={64} fill="#2a2420">28.</text>
        <RedCircle x={-608} y={110} rx={78} ry={60} p={ramp(t, C.n28 - 0.1, C.n28 + 0.5)} w={9} />
        <TypeLine x={-500} y={130} text="A SUGGESTION" p={ramp(typed, 0, 0.42)} size={64} />
        <TypeLine x={-500} y={220} text="(NOT A VERY NICE ONE)" p={ramp(typed, 0.42, 1)} size={64} color="#8e1b1b" />
        <BlurLines x={-520} y={300} w={1100} n={4} gap={58} seed={31} />
      </g>
    </DeskTop>
  );
};

/* ---------------------------------------------------------------- 16 · "TAKE A CORPSE, DRESS IT AS AN AIRMAN, PUT SECRET PAPERS… AS IF HIS PARACHUTE HAD FAILED." */
export const Panels16: React.FC<{t: number}> = ({t}) => {
  const P1 = {x: 1500, y: 760};
  const P2 = {x: 2340, y: 760};
  const P3 = {x: 1500, y: 1420};
  const P4 = {x: 2340, y: 1420};
  const cam = camAt(t, [
    [S.panels, {x: P1.x, y: P1.y, z: 1.5, r: -2}],
    [C.dress - 0.3, {x: P1.x, y: P1.y, z: 1.6, r: -1}, 'sine.inOut'],
    [C.dress + 0.12, {x: P2.x, y: P2.y, z: 1.55, r: 1}, 'power3.inOut'],
    [C.putPapers - 0.3, {x: P2.x, y: P2.y, z: 1.62, r: 1}, 'sine.inOut'],
    [C.putPapers + 0.12, {x: P3.x, y: P3.y, z: 1.55, r: -1}, 'power3.inOut'],
    [C.drop - 0.35, {x: P3.x, y: P3.y, z: 1.62, r: -1}, 'sine.inOut'],
    [C.drop + 0.08, {x: P4.x, y: P4.y, z: 1.55, r: 2}, 'power3.inOut'],
    [C.failed - 0.1, {x: P4.x, y: P4.y, z: 1.65, r: 2}, 'sine.inOut'],
    [C.failed + 0.4, {x: 1920, y: 1090, z: 1.0, r: 0}, 'power2.inOut'],
    [S.novel, {x: 1920, y: 1090, z: 1.04, r: 0}],
  ]);
  const p1 = ramp(t, C.takeCorpse, C.dress - 0.1);
  const p2 = ramp(t, C.dress, C.putPapers - 0.1);
  const p3 = ramp(t, C.putPapers, C.drop - 0.2);
  const p4 = ramp(t, C.drop, C.parachute + 0.2);
  const fail = ramp(t, C.failed - 0.2, C.failed + 0.5, 'power2.in');
  const box = (c: {x: number; y: number}, n: string, children: React.ReactNode) => (
    <g transform={`translate(${c.x} ${c.y})`}>
      <rect x={-380} y={-280} width={760} height={560} fill="#f8f2e0" stroke="#3a3430" strokeWidth={6} />
      <text x={-350} y={-235} fontFamily={FONT_HAND} fontSize={44} fill="#3a3430">{n}</text>
      {children}
    </g>
  );
  return (
    <DeskTop t={t} cam={cam} id="panels" tone="wood">
      <rect x={1050} y={420} width={1740} height={1340} fill="#000" opacity={0.25} transform="translate(14 18)" />
      <rect x={1050} y={420} width={1740} height={1340} fill="#efe6cc" stroke={OUT} strokeWidth={6} />
      {box(P1, '1.', (
        <g>
          <Draw d="M -300 120 L 300 120 M -260 120 L -260 180 M 260 120 L 260 180" p={p1 * 1.4} />
          <Draw d="M -290 110 C -290 40 -230 20 -180 26 C -140 -10 -80 0 -60 30 L 220 40 Q 290 44 300 110" p={p1 * 1.2 - 0.2} w={7} />
          <Draw d="M -60 30 Q 60 50 210 46" p={p1 * 1.4 - 0.4} w={4} />
          <HandText x={0} y={240} text="a corpse…" p={p1 * 2 - 1} size={50} color="#3a3430" />
        </g>
      ))}
      {box(P2, '2.', (
        <g>
          <Draw d="M -120 200 L -150 -40 Q -140 -100 -60 -110 L 60 -110 Q 140 -100 150 -40 L 120 200 Z" p={p2 * 1.3} w={7} fill="#a07a4a" />
          <Draw d="M -60 -110 L 0 -40 L 60 -110 M 0 -40 L 0 200" p={p2 * 1.5 - 0.3} />
          <Draw d="M -150 -40 L -230 140 M 150 -40 L 230 140" p={p2 * 1.5 - 0.4} />
          <Draw d="M -70 -190 a 40 30 0 1 0 1 0 M 70 -190 a 40 30 0 1 0 1 0 M -30 -190 L 30 -190" p={p2 * 1.6 - 0.6} w={7} />
          <HandText x={0} y={250} text="…as an airman" p={p2 * 2 - 1} size={50} color="#3a3430" />
        </g>
      ))}
      {box(P3, '3.', (
        <g>
          <Draw d="M -200 -60 L 200 -60 L 180 200 L -180 200 Z M -200 -60 L 0 40 L 200 -60" p={p3 * 1.3} w={7} />
          <g transform={`translate(0 ${mix(-260, 40, ramp(p3, 0.4, 0.9, 'power2.in'))})`} opacity={p3 > 0.35 ? 1 : 0}>
            <rect x={-110} y={-120} width={220} height={150} fill="#fffaf0" stroke="#3a3430" strokeWidth={5} />
            <text x={0} y={-36} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={34} fill="#b3261e">SECRET</text>
          </g>
          <HandText x={0} y={250} text="…secret papers" p={p3 * 2 - 1} size={50} color="#3a3430" />
        </g>
      ))}
      {box(P4, '4.', (
        <g>
          <Draw d="M -380 150 Q -200 110 -60 160 Q 100 210 200 150 Q 300 110 380 140" p={p4 * 1.5} w={6} />
          <Draw d="M -380 200 L 380 200" p={p4 * 1.5 - 0.2} w={3} />
          <g transform={`translate(${mix(-150, 60, fail)} ${mix(-160, 100, fail * fail)}) rotate(${fail * 30})`}>
            {fail < 0.5 ? (
              <Draw d="M -140 -60 Q 0 -200 140 -60 Z M -140 -60 L -10 60 M 140 -60 L 10 60 M 0 -110 L 0 60" p={p4 * 1.6 - 0.3} w={6} />
            ) : (
              <path d="M -10 -200 Q 30 -120 -20 -40 Q -40 0 0 60 M -10 60 L 10 60" stroke="#3a3430" strokeWidth={7} fill="none" strokeLinecap="round" />
            )}
            <circle cx={0} cy={80} r={18} fill="none" stroke="#3a3430" strokeWidth={6} opacity={p4 > 0.8 ? 1 : 0} />
          </g>
          <HandText x={90} y={-200} text="enemy coast" p={p4 * 2 - 0.8} size={46} color="#3a3430" />
          {fail > 0.4 && <HandText x={-200} y={60} text="failed!" p={1} size={62} color="#b3261e" rot={-10} />}
        </g>
      ))}
    </DeskTop>
  );
};

/* ---------------------------------------------------------------- 17 · "THE IDEA WAS BORROWED FROM A NOVEL." */
export const Novel17: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.novel, {x: 1960, y: 1080, z: 0.95, r: -2}],
    [S.fleming, {x: 1800, y: 1060, z: 1.15, r: 1}, 'power2.inOut'],
  ]);
  const drop = ramp(t, C.novel - 0.4, C.novel, 'bounce.out');
  return (
    <DeskTop t={t} cam={cam} id="novel" tone="wood">
      <Paper x={2560} y={1080} w={900} h={1200} rot={6} lines={[]} />
      <g transform="translate(2560 1080) rotate(6)">
        <text x={-360} y={-200} fontFamily={FONT_TYPE} fontSize={56} fill="#2a2420">28.</text>
        <BlurLines x={-260} y={-240} w={600} n={3} gap={58} seed={28} />
      </g>
      <g transform={`translate(1700 ${mix(600, 1080, drop)}) scale(${mix(1.5, 1.4, drop)})`}>
        <BookCover x={0} y={0} s={1} title={['THE', "MILLINER'S", 'HAT', 'MYSTERY']} author="BASIL THOMSON" color="#5a1e1a" rot={-6} />
      </g>
      <Draw d="M 2060 900 C 2180 760 2260 820 2300 900" p={ramp(t, C.novel, C.novel + 0.5)} color="#b3261e" w={12} />
    </DeskTop>
  );
};

/* ---------------------------------------------------------------- 18 · "…WHO MIGHT HAVE WRITTEN IT DOWN? … IAN FLEMING. THE FUTURE CREATOR OF JAMES BOND." */
export const Fleming18: React.FC<{t: number}> = ({t}) => {
  const enter = ramp(t, C.admirals - 0.3, C.admirals + 1.0, 'power2.out');
  const fx = mix(2200, 1240, enter);
  const walking = t > C.admirals - 0.3 && t < C.admirals + 1.0;
  const bond = ramp(t, C.future, C.jamesBond0 + 0.2, 'power2.inOut');
  const cam = camAt(t, [
    [S.fleming, {x: 1400, y: 520, z: 1.3, r: 2}],
    [C.admirals, {x: 1100, y: 560, z: 1.05, r: -1}, 'power2.inOut'],
    [C.ianFleming, {x: 1200, y: 500, z: 1.25, r: 0}, 'sine.inOut'],
    [C.jamesBond0, {x: 1340, y: 500, z: 1.15, r: 2}, 'power2.inOut'],
    [S.dusted, {x: 1360, y: 500, z: 1.2, r: 2}],
  ]);
  return (
    <WarRoom
      t={t}
      cam={cam}
      id="fleming"
      sepia
      noTable
      lampOn={1 - bond * 0.6}
      behind={
        <g>
          <P who="godfrey" x={640} y={1040} s={0.8} t={t} expr={t > C.admirals ? 'smug' : 'neutral'} look={0.6} seed={3} />
          {/* il "?" dietro la porta a vetri smerigliati */}
          <g opacity={1 - enter}>
            <rect x={1480} y={300} width={360} height={700} fill="#c9c0a0" stroke={OUT} strokeWidth={8} opacity={0.9} />
            <ellipse cx={1660} cy={560} rx={90} ry={110} fill="#5a5040" opacity={0.6} />
            <BigQ x={1660} y={660} p={ramp(t, C.whoMight, C.whoMight + 0.3)} s={0.8} color="#2a2420" />
          </g>
          {/* ombra della spia sul muro */}
          <g opacity={bond * 0.55} transform="translate(1600 760) skewX(-12) translate(-1600 -760)">
            <SpySilhouette x={1620} y={760} s={1.25} />
          </g>
          <P who="fleming" x={fx} y={1040} s={0.82} t={t} expr={t > C.future ? 'smug' : 'sly'} look={-0.5} walk={walking ? (t - C.admirals) * 9 : undefined} side={walking ? -1 : undefined} seed={8} />
        </g>
      }
      front={
        <g>
          {(() => {
            const p = popIn(t, C.ianFleming - 0.1);
            return <g transform="translate(0 0)"><NameTagWorld x={1240} y={240} name="IAN FLEMING" role="THE ADMIRAL'S ASSISTANT" p={p} /></g>;
          })()}
          <Spotlightish x={1240} on={bond} />
        </g>
      }
    />
  );
};

const Spotlightish: React.FC<{x: number; on: number}> = ({x, on}) => (on > 0 ? <Spotlight x={x} y={-200} floorY={1040} w={620} o={on} id="flemsp" /> : null);

/** Cartellino del personaggio (alias locale per non confondere con il nome del componente). */
const NameTagWorld: React.FC<{x: number; y: number; name: string; role: string; p: number}> = ({x, y, name, role, p}) => {
  if (p <= 0) return null;
  const k = ramp(p, 0, 1, 'back.out(2)');
  const w = 560;
  return (
    <g transform={`translate(${x} ${y}) rotate(${-3 + (1 - k) * 10}) scale(${0.6 + 0.4 * k})`} opacity={clamp(p * 3, 0, 1)}>
      <line x1={0} y1={-140} x2={0} y2={-50} stroke="#d9c79c" strokeWidth={4} />
      <rect x={-w / 2 + 8} y={-40} width={w} height={130} fill="#000" opacity={0.3} />
      <rect x={-w / 2} y={-50} width={w} height={130} fill="#f3ead2" stroke={OUT} strokeWidth={5} />
      <rect x={-w / 2} y={-50} width={w} height={22} fill="#b3261e" />
      <text x={0} y={22} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={Math.min(46, (w * 0.9) / (name.length * 0.55))} fill="#2a2420" letterSpacing={2}>{name}</text>
      <text x={0} y={62} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={Math.min(26, (w * 0.92) / (role.length * 0.58))} fill="#4a3a2a">{role}</text>
    </g>
  );
};
export {NameTagWorld};

/* ---------------------------------------------------------------- 19 · "IN LATE 1942, TWO OFFICERS DUSTED IT OFF." */
export const Dusted19: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.dusted, {x: 960, y: 560, z: 1.02, r: -1}],
    [C.dusted, {x: 980, y: 640, z: 1.25, r: 1}, 'sine.inOut'],
    [S.montagu, {x: 990, y: 660, z: 1.35, r: 2}],
  ]);
  const blow = ramp(t, C.dusted - 0.35, C.dusted, 'power2.out');
  const dust = ramp(t, C.dusted, C.dusted + 1.3);
  return (
    <WarRoom
      t={t}
      cam={cam}
      id="dusted"
      behind={
        <g>
          <P who="montagu" x={620} y={1020} s={0.84} t={t} expr={t > C.dusted + 0.3 ? 'happy' : 'neutral'} look={0.5} lookY={0.5} seed={2} />
          <P who="cholmondeley" x={1260} y={1020} s={0.86} t={t} expr={blow > 0.2 && t < C.dusted + 0.5 ? 'surprised' : 'sly'} look={-0.6} lookY={0.6} tilt={-blow * 10} mouthOpen={t > C.dusted - 0.35 && t < C.dusted + 0.5 ? 0.5 : undefined} seed={6} />
        </g>
      }
      onTable={
        <g>
          <TearCalendar x={470} y={760} s={0.5} top="YEAR" big="1942" rot={-5} />
          <Folder x={960} y={830} w={420} h={90} open={0} label="TROUT MEMO 1939" />
          <rect x={750} y={785} width={420} height={90} fill="#bdb6a6" opacity={0.6 * (1 - dust)} />
          <DustPuff x={1000} y={780} p={dust} s={1.4} />
        </g>
      }
    />
  );
};

/* ---------------------------------------------------------------- 20 · "EWEN MONTAGU, A SHARP LAWYER TURNED NAVAL INTELLIGENCE OFFICER," */
const Library: React.FC<{children?: React.ReactNode}> = ({children}) => (
  <g>
    <OfficeWall x={-900} y={-400} w={3700} h={1160} panelH={300} tone="cream" seed={5} />
    {[-200, 1400].map((x) => <g key={x} transform={`translate(${x} -60)`}><Bookshelf w={700} h={820} /></g>)}
    {children}
    <Paint x={-900} y={-400} w={3700} h={1160} o={0.3} />
  </g>
);

export const Montagu20: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.montagu, {x: 960, y: 470, z: 1.25, r: -2}],
    [C.turned, {x: 960, y: 450, z: 1.35, r: 0}, 'sine.inOut'],
    [S.cholm, {x: 980, y: 440, z: 1.45, r: 2}],
  ]);
  const swap = C.turned + 0.05;
  const k = 0.95;
  const hx = 960;
  const hy = 1150 - 600 * k;
  return (
    <W16
      id="montagu"
      cam={cam}
      bg="#1a1410"
      layers={[
        {depth: 0.8, node: <Library />},
        {depth: 0.9, node: <PlankFloor x={-900} y={760} w={3700} h={700} />},
        {depth: 0.95, node: <HangLamp x={960} y={-120} cord={400} floorY={1100} spread={1100} t={t} id="montlamp" />},
        {
          depth: 1,
          node: (
            <g>
              <P who="montagu" x={hx} y={1150} s={k} t={t} expr={t < swap ? 'smug' : 'sly'} look={0.3} armL={t > swap ? 30 : 10} seed={2} />
              <g transform={`translate(${hx} ${hy}) scale(${k})`}>
                {t < swap && <BarristerWig />}
                {t >= swap && (
                  <g transform={`translate(0 ${(1 - ramp(t, swap, swap + 0.25, 'bounce.out')) * -300})`}>
                    <NavyCap />
                  </g>
                )}
              </g>
              <DustPuff x={hx} y={hy - 120} p={ramp(t, swap - 0.05, swap + 0.7)} s={1.4} color="#f2efe6" />
              <NameTagWorld x={1450} y={300} name="EWEN MONTAGU" role="LAWYER → NAVAL INTELLIGENCE" p={popIn(t, C.ewen)} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 21 · "…AND CHARLES CHOLMONDELEY, A QUIET AIR FORCE OFFICER WITH A WILD IMAGINATION." */
export const Cholm21: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.cholm, {x: 960, y: 480, z: 1.22, r: 2}],
    [C.wild, {x: 1040, y: 420, z: 1.08, r: -1}, 'power2.inOut'],
    [S.plan, {x: 1060, y: 400, z: 1.12, r: -2}],
  ]);
  const wild = ramp(t, C.wild - 0.1, C.wild + 0.45);
  const k = 0.95;
  return (
    <W16
      id="cholm"
      cam={cam}
      bg="#1a1410"
      layers={[
        {depth: 0.8, node: <g><OfficeWall x={-900} y={-400} w={3700} h={1160} panelH={300} tone="grey" seed={7} /><BlackoutWindowLite t={t} /><Paint x={-900} y={-400} w={3700} h={1160} o={0.3} /></g>},
        {depth: 0.9, node: <PlankFloor x={-900} y={760} w={3700} h={700} />},
        {depth: 0.95, node: <HangLamp x={760} y={-120} cord={400} floorY={1100} spread={1100} t={t} id="cholmlamp" />},
        {
          depth: 1,
          node: (
            <g>
              <P who="cholmondeley" x={760} y={1150} s={k} t={t} expr={t < C.wild ? (t < C.quiet ? 'neutral' : 'sleepy') : 'excited'} look={0.5} lookY={t > C.wild ? -0.6 : 0} armL={t > C.wild ? 120 : 0} armR={t > C.wild ? 130 : 0} seed={6} />
              <ThoughtBubble x={1380} y={330} r={300} p={wild} from={{x: 860, y: 400}}>
                <g transform={`translate(-150 -40) rotate(${Math.sin(t * 3) * 8}) scale(0.6)`}>
                  <TankToken color="#f2b8c6" />
                  <circle cx={-90} cy={-90} r={14} fill="#fff" stroke={OUT} strokeWidth={4} />
                </g>
                <g transform={`translate(110 -70) rotate(${Math.sin(t * 2) * 10})`}>
                  <path d="M -70 -40 Q 0 -130 70 -40 Z" fill="#f4f1ea" stroke={OUT} strokeWidth={5} />
                  <path d="M -70 -40 L -10 30 M 70 -40 L 10 30" stroke={OUT} strokeWidth={4} />
                  <g transform="translate(0 50) scale(0.18)"><Fish x={0} y={0} color="#9fb8d8" /></g>
                </g>
                <g transform="translate(30 120)">
                  <path d="M -140 0 L 140 0" stroke="#b3261e" strokeWidth={0} />
                  <text x={0} y={0} textAnchor="middle" fontFamily={FONT_HAND} fontSize={60} fill="#b3261e">!!</text>
                </g>
              </ThoughtBubble>
              <NameTagWorld x={430} y={250} name="CHARLES CHOLMONDELEY" role="R.A.F. FLIGHT LIEUTENANT" p={popIn(t, C.charles)} />
            </g>
          ),
        },
      ]}
    />
  );
};

const BlackoutWindowLite: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={1280} y={60} width={420} height={480} fill="#3a2416" stroke={OUT} strokeWidth={6} />
    <rect x={1300} y={80} width={380} height={440} fill="#141c34" />
    <path d={`M 1300 80 L 1680 520 M 1680 80 L 1300 520`} stroke="#e9dfc6" strokeWidth={12} opacity={0.8} />
    <path d={`M ${1400 + Math.sin(t * 0.4) * 60} 520 l -40 -440 l 60 0 Z`} fill="#dfe8ff" opacity={0.1} />
  </g>
);

/* ---------------------------------------------------------------- 23 · "AND CHAINED TO HIS COAT? A BRIEFCASE FULL OF TOP SECRET LETTERS…" */
export const Briefcase23: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.briefcase, {x: 1560, y: 900, z: 1.7, r: -4}],
    [C.briefcase0, {x: 1900, y: 1060, z: 1.1, r: 0}, 'power3.out'],
    [C.invadeElse - 0.2, {x: 1980, y: 960, z: 1.25, r: 1}, 'sine.inOut'],
    [S.spyMovie, {x: 2000, y: 940, z: 1.35, r: 2}],
  ]);
  const chain = ramp(t, C.chained0, C.chained0 + 0.45, 'power2.out');
  const open = ramp(t, C.briefcase0 + 0.1, C.briefcase0 + 0.55, 'back.out(1.6)');
  const rise = ramp(t, C.invadeElse - 0.3, C.invadeElse + 0.3, 'back.out(1.5)');
  return (
    <DeskTop t={t} cam={cam} id="brief" tone="wood">
      {/* lembo del cappotto kaki con la manetta */}
      <g transform="translate(1450 760) rotate(-20)">
        <path d="M -260 -60 L 120 -80 L 140 60 L -250 70 Z" fill="#8a7a4a" stroke={OUT} strokeWidth={6} />
        <rect x={-40} y={-20} width={80} height={40} rx={8} fill="#5e5235" stroke={OUT} strokeWidth={4} />
      </g>
      <g transform="translate(1950 1150)">
        <Briefcase x={0} y={0} s={1.6} open={open} chain={chain} />
      </g>
      {rise > 0 && (
        <g transform={`translate(2000 ${mix(1150, 760, rise)}) scale(${0.4 + rise * 0.6}) rotate(${-4 + (1 - rise) * 20})`}>
          <rect x={-420} y={-300} width={840} height={600} fill="#000" opacity={0.3} transform="translate(14 18)" />
          <rect x={-420} y={-300} width={840} height={600} fill="#f3ead2" stroke={OUT} strokeWidth={6} />
          <text x={0} y={-220} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={54} fill="#b3261e">TOP SECRET</text>
          <g transform="translate(-60 40) scale(0.55)">
            <WarMapMini />
          </g>
          <text x={-150} y={200} textAnchor="middle" fontFamily={FONT_HAND} fontSize={64} fill="#b3261e" transform="rotate(-6)">not Sicily…</text>
        </g>
      )}
    </DeskTop>
  );
};

/** Mini cartina con la Sicilia barrata e una freccia verso est (lettera "fai finta"). */
const WarMapMini: React.FC = () => {
  const [u, v] = mxy(14.1, 37.5);
  const [g1, g2] = mxy(22, 39);
  return (
    <g transform={`translate(${-u} ${-v + 60})`}>
      <g transform="scale(1)">
        <WarMap id="mini" labels={false} />
      </g>
      <path d={`M ${u - 40} ${v - 40} L ${u + 40} ${v + 40} M ${u + 40} ${v - 40} L ${u - 40} ${v + 40}`} stroke="#b3261e" strokeWidth={14} strokeLinecap="round" />
      <path d={`M ${u + 30} ${v - 30} Q ${(u + g1) / 2} ${v - 160} ${g1} ${g2}`} stroke="#b3261e" strokeWidth={12} fill="none" strokeDasharray="30 18" />
    </g>
  );
};

/* ---------------------------------------------------------------- 24 · "SOUNDS LIKE A SPY MOVIE. BUT THERE WAS ONE BIG PROBLEM." */
export const SpyMovie24: React.FC<{t: number}> = ({t}) => {
  const scratch = C.but1;
  const cam = camAt(t, [
    [S.spyMovie, {x: 960, y: 560, z: 1.18, r: -3}],
    [scratch - 0.05, {x: 960, y: 540, z: 1.28, r: 3}, 'sine.inOut'],
    [scratch + 0.15, {x: 960, y: 580, z: 1.0, r: 0}, 'power3.out'],
    [S.needBody, {x: 960, y: 560, z: 1.06, r: 0}],
  ]);
  const movie = t < scratch;
  return (
    <WarRoom
      t={t}
      cam={cam}
      id="spymovie"
      lampOn={movie ? 0.35 : 1}
      behind={
        <g>
          {movie && <Spotlight x={960} y={-200} floorY={1000} w={1200} id="spm" o={0.9} />}
          <P who="montagu" x={700} y={1020} s={0.86} t={t} expr={movie ? 'smug' : 'worried'} look={movie ? 0 : 0.6} lookY={movie ? 0 : -0.2} armL={movie ? 40 : 0} seed={2} />
          <P who="cholmondeley" x={1220} y={1020} s={0.88} t={t} expr={movie ? 'sly' : 'worried'} look={movie ? 0 : -0.6} lookY={movie ? 0 : -0.2} armR={movie ? 40 : 0} seed={6} />
          <BigQ x={960} y={420} p={ramp(t, C.bigProblem - 0.1, C.bigProblem + 0.3)} s={0.9} />
        </g>
      }
    />
  );
};

/* ---------------------------------------------------------------- 25 · "THEY NEEDED A BODY. AND NOT JUST ANY BODY." */
export const NeedBody25: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.needBody, {x: 960, y: 520, z: 1.0, r: -1}],
    [C.neededBody + 0.5, {x: 800, y: 420, z: 1.35, r: 1}, 'power2.inOut'],
    [C.notJust, {x: 900, y: 500, z: 1.15, r: 0}, 'power2.inOut'],
    [S.checklist, {x: 910, y: 500, z: 1.2, r: 1}],
  ]);
  const open = ramp(t, C.neededBody + 0.1, C.neededBody + 0.6, 'power2.out');
  const shake = t > C.notJust ? Math.sin((t - C.notJust) * 16) * 10 * Math.exp(-(t - C.notJust) * 1.2) : 0;
  return (
    <Morgue
      t={t}
      cam={cam}
      id="needbody"
      drawer={5}
      open={open}
      inside={<rect x={20} y={20} width={200} height={140} fill="#0a0c0c" />}
      front={
        <g>
          <P who="montagu" x={430} y={1060} s={0.84} t={t} expr={t > C.notJust ? 'annoyed' : 'worried'} look={0.7} lookY={-0.4} seed={2} armR={t > C.notJust ? 120 + Math.sin(t * 14) * 15 : 0} />
          <P who="cholmondeley" x={1500} y={1060} s={0.86} t={t} expr="worried" look={-0.7} lookY={-0.4} tilt={shake} seed={6} />
        </g>
      }
    />
  );
};

export {rand};
