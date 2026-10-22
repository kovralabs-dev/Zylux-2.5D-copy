import React from 'react';
import {Character, Expr, HEAD_Y, OUT} from '../../lib/Character';
import {C, S} from './cues';
import {FONT_MARKER, FONT_PRINT} from '../../lib/fonts';
import {Cam, blinkAt, bob, camAt, camTransform, clamp, mix, ramp, snapAt, stepAt} from '../../lib/kit';
import {
  BedBack, BedFront, Bokeh, Bulb, Calendar, Chain, Clipboard, DreamCloud, DreamDust, Envelope, LightCone, Mood, PALETTES, Polygraph,
  PostIt, RoomShell, Shadow, Shockwave, Speaker, SpeedLines, TimeClock, WallClock, Whiteboard,
} from '../../lib/props';

/* =====================================================================
 * INQUADRATURE del Short "Clock Dream".
 * Ogni scena disegna il suo mondo (1080×1920) con camera, parallasse e profondità di campo.
 * Tutti i tempi vengono da cues.ts (parole del parlato).
 * ===================================================================== */

// posizioni fisse nel mondo
const MAX_FEET = {x: 540, y: 1560};
const MAX_S = 0.95;
const HEAD = {x: 540, y: MAX_FEET.y + HEAD_Y * MAX_S}; // (540, 990)
const CLOCK = {x: 850, y: 760};
const BED_HEAD = {x: 540, y: 1010};
const BED_S = 0.9;
/** Primo (e ultimo) fotogramma: primissimo piano di Max che guarda l'orologio → loop perfetto. */
export const LOOP_CAM: Cam = {x: 540, y: 1005, z: 2.45};

/* ---------------------------------------------------------------- impalcatura comune */
type Layer = {depth: number; node: React.ReactNode; dof?: boolean};

/** Mondo con camera, parallasse e sfocatura di sfondo crescente con lo zoom (profondità di campo). */
const World: React.FC<{cam: Cam; layers: Layer[]; bg: string; wobble?: number; t: number; id: string}> = ({cam, layers, bg, wobble = 0, t, id}) => {
  const dofScreen = clamp((cam.z - 1.25) * 4.2, 0, 10);
  const content = layers.map((l, i) => {
    const blur = l.dof ? dofScreen / Math.pow(cam.z, l.depth) : 0;
    return (
      <g key={i} transform={camTransform(cam, l.depth)} filter={blur > 0.3 ? `url(#${id}-dof${i})` : undefined}>
        {blur > 0.3 && (
          <defs>
            <filter id={`${id}-dof${i}`} x="-10%" y="-10%" width="120%" height="120%">
              <feGaussianBlur stdDeviation={blur} />
            </filter>
          </defs>
        )}
        {l.node}
      </g>
    );
  });
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, background: bg}}>
      {wobble > 0.2 ? (
        <>
          <defs>
            <filter id={`${id}-wob`} filterUnits="userSpaceOnUse" x={0} y={0} width={1080} height={1920}>
              <feTurbulence type="fractalNoise" baseFrequency="0.0035 0.006" numOctaves={2} seed={4} result="n" />
              <feOffset in="n" dx={t * 60} dy={t * -90} result="m" />
              <feDisplacementMap in="SourceGraphic" in2="m" scale={wobble} xChannelSelector="R" yChannelSelector="G" />
            </filter>
          </defs>
          <g filter={`url(#${id}-wob)`}>{content}</g>
        </>
      ) : (
        content
      )}
    </svg>
  );
};

/** Buio della stanza quando la lampadina è spenta. */
const Dark: React.FC<{on: number}> = ({on}) => (on < 1 ? <rect x={-3000} y={-3000} width={9000} height={9000} fill="#020203" opacity={(1 - on) * 0.94} /> : null);

/* ---------------------------------------------------------------- STANZA (vera o sogno) con Max */
type MaxPose = {expr: Expr; look?: number; lookY?: number; tilt?: number; armL?: number; armR?: number; float?: number; blink?: boolean};

const RoomScene: React.FC<{
  t: number; cam: Cam; mood: 'warm' | 'dream'; light?: number; max: MaxPose; clock?: {x: number; y: number; r?: number; scramble?: number; spin?: number; tilt?: number};
  postit?: boolean; wobble?: number; extra?: React.ReactNode; aura?: number; id: string; clockFront?: boolean; hideMax?: boolean;
}> = ({t, cam, mood, light = 1, max, clock = {x: CLOCK.x, y: CLOCK.y}, postit, wobble, extra, aura = 0, id, clockFront, hideMax}) => {
  const dream = mood === 'dream';
  const fl = max.float ?? 0;
  const feetY = MAX_FEET.y - fl;
  const flicker = 1 + Math.sin(t * 37) * 0.015 + Math.sin(t * 13.3) * 0.02;
  return (
    <World
      id={id}
      t={t}
      cam={cam}
      bg={PALETTES[mood].lower}
      wobble={wobble}
      layers={[
        {
          depth: 0.82,
          dof: true,
          node: (
            <g>
              <RoomShell mood={mood} />
              {!clockFront && <WallClock x={clock.x} y={clock.y} r={clock.r ?? 95} t={t} scramble={clock.scramble} spin={clock.spin} tilt={clock.tilt} dream={dream} />}
              {postit && <PostIt x={835} y={1010} t={t} at={C.ask} writeA={C.amI} writeB={C.amIEnd} tallyA={C.ten} tallyB={C.tenEnd} />}
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <LightCone on={light * flicker} mood={mood} t={t} />
              {dream && <DreamDust t={t} />}
              <Shadow x={MAX_FEET.x} y={MAX_FEET.y + 8} w={150 - fl * 0.4} o={0.55 - fl * 0.002} />
              {aura > 0 && (
                <g opacity={aura} style={{mixBlendMode: 'screen'}}>
                  <defs>
                    <radialGradient id={`${id}-aura`}>
                      <stop offset="0%" stopColor="#e2b3ff" stopOpacity={0.9} />
                      <stop offset="60%" stopColor="#a35cff" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#a35cff" stopOpacity={0} />
                    </radialGradient>
                  </defs>
                  <circle cx={HEAD.x} cy={HEAD.y - fl + 150} r={520 + Math.sin(t * 4) * 20} fill={`url(#${id}-aura)`} />
                </g>
              )}
              {clockFront && <WallClock x={clock.x} y={clock.y} r={clock.r ?? 95} t={t} scramble={clock.scramble} spin={clock.spin} tilt={clock.tilt} dream={dream} />}
              {!hideMax && <g transform={`translate(${MAX_FEET.x} ${feetY}) scale(${MAX_S})`}>
                <Character
                  who="max"
                  expr={max.expr}
                  look={max.look}
                  lookY={max.lookY}
                  tilt={(max.tilt ?? 0) + bob(t, 1.2, 0.35)}
                  armL={max.armL}
                  armR={max.armR}
                  legSwing={fl > 0 ? Math.sin(t * 3) * 14 : 0}
                  blink={max.blink ?? blinkAt(t, 3)}
                />
              </g>}
              {extra}
            </g>
          ),
        },
        {depth: 1, node: <Bulb on={light} mood={mood} t={t} />},
        {depth: 1, node: <Dark on={light} />},
      ]}
    />
  );
};

/* ---------------------------------------------------------------- A · INTRO (0 → "Every time") */
export const SceneIntro: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [0.22, LOOP_CAM],
    [1.3, {x: 600, y: 1060, z: 1.08}, 'power3.inOut'],
    [C.wake - 0.05, {x: 590, y: 1045, z: 1.14}, 'sine.inOut'],
    [C.wake + 0.45, {x: 540, y: 1010, z: 1.95}, 'power3.out'],
    [S.habit + 0.2, {x: 540, y: 1005, z: 2.12}, 'sine.inOut'],
  ]);
  const expr: Expr = t >= C.dream1 ? 'surprised' : 'sly';
  const look = snapAt(t, [[0, 1], [C.wake, 0], [C.dream1, 0]], 0.18);
  const wob = ramp(t, C.inside, C.dream1 + 0.3, 'power1.in') * 26;
  return (
    <>
      <RoomScene id="intro" t={t} cam={cam} mood="warm" max={{expr, look, tilt: t < C.wake ? 4 : 0, blink: t < 1 ? false : undefined}} wobble={wob} />
      <DreamEdge p={ramp(t, C.inside, C.dream1 + 0.4)} />
    </>
  );
};

/** Bordo viola del sogno che invade l'inquadratura. */
export const DreamEdge: React.FC<{p: number}> = ({p}) =>
  p > 0 ? (
    <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 45%, transparent 35%, rgba(120,50,200,0.55) 80%, rgba(60,10,120,0.85) 100%)', opacity: p, mixBlendMode: 'screen'}} />
  ) : null;

/* ---------------------------------------------------------------- B · L'ABITUDINE (look away, look back) */
export const SceneHabit: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.habit - 0.2, {x: 730, y: 960, z: 1.45, r: 1}],
    [S.postit, {x: 650, y: 945, z: 1.55, r: -1}, 'sine.inOut'],
  ]);
  const look = snapAt(t, [[0, 1], [C.away, -1], [C.back, 1]], 0.14);
  const tilt = snapAt(t, [[0, 5], [C.away, -12], [C.back, 7]], 0.2, 'back.out(2)');
  const expr: Expr = t >= C.back ? 'sly' : 'neutral';
  return <RoomScene id="habit" t={t} cam={cam} mood="warm" max={{expr, look, tilt}} />;
};

/* ---------------------------------------------------------------- C · IL POST-IT "AM I DREAMING?" */
export const ScenePostit: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.postit - 0.1, {x: 790, y: 880, z: 1.85}],
    [C.amI, {x: 815, y: 960, z: 2.1}, 'power2.out'],
    [S.weird, {x: 835, y: 1000, z: 2.45}, 'sine.inOut'],
  ]);
  const expr: Expr = t >= C.ten ? 'happy' : 'neutral';
  return <RoomScene id="postit" t={t} cam={cam} mood="warm" max={{expr, look: 1, lookY: -0.3, tilt: 6}} postit />;
};

/* ---------------------------------------------------------------- D · "NOW HERE'S THE WEIRD PART" + lampadina che si spegne */
export const SceneWeird: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.weird - 0.05, {x: 540, y: 1000, z: 2.1}],
    [C.weird + 0.1, {x: 540, y: 1005, z: 2.55}, 'power3.out'],
    [S.black, {x: 540, y: 1005, z: 2.7}, 'sine.in'],
  ]);
  const fl = C.partEnd - 0.04;
  const light = t < fl ? 1 : stepAt(t, [[fl, 0.25], [fl + 0.05, 0.85], [fl + 0.09, 0.1], [fl + 0.13, 0.6], [fl + 0.17, 0]]);
  return <RoomScene id="weird" t={t} cam={cam} mood="warm" light={light} max={{expr: 'sly', look: 0, tilt: 3}} postit />;
};

/* ---------------------------------------------------------------- E · NEL SOGNO (lampadina viola) */
export const SceneDream: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.dream, {x: 600, y: 1010, z: 1.12, r: -2}],
    [S.clock, {x: 650, y: 960, z: 1.34, r: 2}, 'sine.inOut'],
  ]);
  const on = t < C.tonight ? 0 : stepAt(t, [[C.tonight, 0.5], [C.tonight + 0.05, 0.1], [C.tonight + 0.1, 1]]);
  const look = snapAt(t, [[0, 0.4], [C.doIt, -1], [C.doIt + 0.45, 1]], 0.14);
  const expr: Expr = t >= C.doIt + 0.45 ? 'surprised' : t >= C.doIt ? 'neutral' : 'sleepy';
  const fl = 70 + bob(t, 16, 0.6);
  return (
    <RoomScene
      id="dream"
      t={t}
      cam={cam}
      mood="dream"
      light={on}
      max={{expr, look, lookY: -0.2, tilt: snapAt(t, [[0, 0], [C.doIt, -10], [C.doIt + 0.45, 6]], 0.2), float: fl, armL: 20 + bob(t, 6, 0.6), armR: 20 + bob(t, 6, 0.6, 1)}}
      clock={{x: 830, y: 740 + bob(t, 18, 0.5), r: 100, tilt: Math.sin(t * 0.9) * 10}}
      wobble={16}
    />
  );
};

/* ---------------------------------------------------------------- F · I NUMERI CHE CAMBIANO */
export const SceneClock: React.FC<{t: number}> = ({t}) => {
  const cy = 740 + bob(t, 18, 0.5);
  const cam = camAt(t, [
    [S.clock - 0.1, {x: 830, y: cy, z: 3.0, r: -5}],
    [S.aware, {x: 830, y: cy, z: 3.6, r: 7}, 'sine.inOut'],
  ]);
  const scramble = ramp(t, C.numbers + 0.15, C.shift + 0.1, 'power2.in');
  const spin = ramp(t, C.shift, C.shift + 1.2, 'power2.out');
  return (
    <RoomScene
      id="clock"
      t={t}
      cam={cam}
      mood="dream"
      max={{expr: 'surprised', look: 1}}
      clock={{x: 830, y: cy, r: 100, tilt: Math.sin(t * 0.9) * 10, scramble, spin}}
      clockFront
      hideMax
      wobble={10 + scramble * 26}
    />
  );
};

/* ---------------------------------------------------------------- G · "THAT'S WHEN IT HITS YOU" */
export const SceneAware: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.aware - 0.1, {x: 540, y: 960, z: 1.8}],
    [C.hits, {x: 540, y: 965, z: 1.85}],
    [C.hits + 0.45, {x: 540, y: 1010, z: 1.42}, 'power3.out'],
    [S.objection, {x: 540, y: 1050, z: 1.28}, 'sine.inOut'],
  ]);
  const expr: Expr = t >= C.know ? 'happy' : t >= C.dreaming2 ? 'excited' : t >= C.hits ? 'surprised' : 'neutral';
  const arms = ramp(t, C.dreaming2, C.dreaming2 + 0.35, 'back.out(2)') * 125;
  const fl = 70 + bob(t, 16, 0.6) + ramp(t, C.dreaming2, C.dreaming2 + 0.5) * 40;
  return (
    <RoomScene
      id="aware"
      t={t}
      cam={cam}
      mood="dream"
      max={{expr, look: 0, float: fl, armL: arms + bob(t, 8, 1.2), armR: arms + bob(t, 8, 1.2, 1.5)}}
      clock={{x: 830, y: 740 + bob(t, 18, 0.5), r: 100, tilt: Math.sin(t * 0.9) * 10, spin: 1 + (t - C.hits) * 0.2}}
      aura={ramp(t, C.youre - 0.1, C.youre + 0.4)}
      wobble={14}
      extra={<Shockwave x={HEAD.x} y={HEAD.y - fl + 20} t={t} at={C.hits} />}
    />
  );
};

/* ---------------------------------------------------------------- H · "SOUNDS LIKE SCI-FI. BUT" */
export const SceneObjection: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.objection - 0.1, {x: 540, y: 1000, z: 2.0}],
    [S.lab, {x: 540, y: 1000, z: 2.9}, 'power2.in'],
  ]);
  return <RoomScene id="objection" t={t} cam={cam} mood="warm" max={{expr: 'annoyed', look: snapAt(t, [[0, 0.6], [C.scifi, 0]], 0.2), tilt: -4}} />;
};

/* ---------------------------------------------------------------- I · J · K  LABORATORIO DEL SONNO 1975 (Worsley) */
/** Camera del match cut: la faccia di Worsley prende il posto di quella di Max alla stessa misura. */
const MATCH_CAM: Cam = {x: 540, y: 1019.5, z: 3.06};

export const lab75Cam = (t: number): Cam =>
  camAt(t, [
    [S.lab - 0.15, MATCH_CAM],
    [C.y1975 + 0.15, {x: 545, y: 1030, z: 2.6}, 'sine.out'],
    [C.dreamer + 0.1, {x: 610, y: 1150, z: 1.02}, 'power3.inOut'],
    [C.message, {x: 640, y: 1110, z: 1.06}, 'sine.inOut'],
    [S.xray, {x: 690, y: 1140, z: 1.1}, 'sine.inOut'],
    [C.paralyzed - 0.2, {x: 600, y: 1220, z: 1.18}, 'sine.inOut'],
    [C.butEyes, {x: 570, y: 1240, z: 1.28}, 'sine.inOut'],
    [C.butEyes + 0.5, {x: 545, y: 1025, z: 2.6}, 'power3.out'],
    [S.rem, {x: 545, y: 1025, z: 2.8}, 'sine.inOut'],
    [C.r2 + 0.2, {x: 560, y: 1025, z: 3.1}, 'sine.inOut'],
    [S.paper, {x: 602, y: 1028, z: 140}, 'power4.in'],
  ]);

const lab75Look = (t: number) =>
  snapAt(
    t,
    [[0, 0], [C.move, -1], [C.move + 0.25, 1], [C.move + 0.5, 0], [C.l1, -1], [C.r1, 1], [C.l2, -1], [C.r2, 1]],
    0.08,
  );

export const SceneLab75: React.FC<{t: number; xray: boolean}> = ({t, xray}) => {
  const cam = lab75Cam(t);
  const mood: Mood = xray ? 'xray' : 'lab75';
  const look = lab75Look(t);
  const expr: Expr = xray ? (t >= C.butEyes ? 'rem' : 'asleep') : t >= S.rem ? 'rem' : 'asleep';
  const glow = xray ? ramp(t, C.butEyes, C.butEyes + 0.4) : 0;
  const envP = ramp(t, C.message, C.hisDreamEnd - 0.1, 'power1.inOut');
  const envX = mix(650, 900, envP);
  const envY = mix(700, 1190, envP) - Math.sin(envP * Math.PI) * 160;
  const blinkLed = t > C.hisDreamEnd - 0.1 ? (Math.floor(t * 6) % 2 ? 1 : 0.2) : 0;
  const chains = [0, 1, 2].map((i) => ramp(t, C.paralyzed + i * 0.08, C.paralyzed + 0.2 + i * 0.08, 'power3.in'));
  const tag = ramp(t, C.atonia - 0.28, C.atonia + 0.05, 'back.out(2)');
  const dartP = (at: number) => clamp((t - at) / 0.3);
  const eyeX = BED_HEAD.x;
  const eyeY = BED_HEAD.y + 10 * BED_S;
  const wire = (ex: number, ey: number, c: string, k: number) => (
    <path key={k} d={`M ${ex} ${ey} Q ${ex + 160} ${ey - 120 + k * 30} ${790} ${1190 + k * 14}`} stroke={xray ? '#4fb7e6' : c} strokeWidth={5} fill="none" opacity={xray ? 0.5 : 0.95} />
  );
  return (
    <World
      id={xray ? 'lab75x' : 'lab75'}
      t={t}
      cam={cam}
      bg={PALETTES[mood].lower}
      layers={[
        {
          depth: 0.8,
          dof: true,
          node: (
            <g>
              <RoomShell mood={mood} tiles={!xray} />
              {xray &&
                Array.from({length: 30}, (_, i) => (
                  <g key={i} stroke="#0f3a5c" strokeWidth={3}>
                    <line x1={-600 + i * 90} x2={-600 + i * 90} y1={-600} y2={2400} />
                    <line x1={-600} x2={2000} y1={-600 + i * 90} y2={-600 + i * 90} />
                  </g>
                ))}
              {!xray && <Calendar x={190} y={560} month="APRIL" year="1975" />}
              {!xray && <Bokeh t={t} seed={75} colors={['#ffd27f', '#7fe0a0', '#ff8a6a']} n={12} area={[-200, 380, 1280, 1150]} />}
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <LightCone on={xray ? 0.35 : 1} mood={mood} t={t} floorY={1620} />
              <BedBack />
              <g transform={`translate(${BED_HEAD.x} ${BED_HEAD.y - HEAD_Y * BED_S}) scale(${BED_S})`}>
                <Character who="worsley" expr={expr} look={look} xray={xray} eyeGlow={glow} electrodes={!xray} bodyless={!xray} armL={-6} armR={-6} />
              </g>
              <BedFront xray={xray} />
              {wire(470, 900, '#e94b3c', 0)}
              {wire(540, 885, '#3b82f6', 1)}
              {wire(605, 905, '#f2c94c', 2)}
              {!xray && <Polygraph x={930} y={1160} t={t} blink={blinkLed} />}
              {!xray && <Clipboard x={540} y={1712} t={t} at={C.alan} />}
              {!xray && t < S.xray + 0.1 && <DreamCloud x={680} y={690} t={t} at={C.dreamer - 0.05} scale={0.95} />}
              {!xray && t >= C.message && t < C.hisDreamEnd + 0.05 && <Envelope x={envX} y={envY} rot={envP * 40 - 10} s={0.9 - envP * 0.35} />}
              {xray && (
                <g>
                  <Chain x1={330} y1={1270} x2={mix(330, 750, 1)} y2={1250} p={chains[0]} />
                  <Chain x1={350} y1={1385} x2={730} y2={1395} p={chains[1]} lock={false} />
                  <Chain x1={360} y1={1500} x2={720} y2={1490} p={chains[2]} />
                  {tag > 0 && (
                    <g transform={`translate(${540} ${1300}) rotate(${(1 - tag) * 40 + Math.sin(t * 3) * 4})`} opacity={clamp(tag * 2)}>
                      <line x1={0} y1={0} x2={0} y2={60} stroke="#c9d6e3" strokeWidth={5} />
                      <rect x={-120} y={60} width={240} height={96} rx={12} fill="#f3ead7" stroke={OUT} strokeWidth={6} />
                      <circle cx={-96} cy={108} r={9} fill="#071a2c" />
                      <text x={14} y={124} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={44} fill="#b3261e">REM ATONIA</text>
                    </g>
                  )}
                </g>
              )}
              {!xray && (
                <g>
                  {[C.l1, C.r1, C.l2, C.r2].map((at, i) => (
                    <SpeedLines key={i} x={eyeX + (i % 2 ? 1 : -1) * 0} y={eyeY} dir={i % 2 ? 1 : -1} p={dartP(at)} />
                  ))}
                </g>
              )}
            </g>
          ),
        },
        {depth: 1, node: <Bulb on={xray ? 0.25 : 1} mood={mood} t={t} />},
      ]}
    />
  );
};

/* ---------------------------------------------------------------- L · LA CARTA DEL POLIGRAFO */
const PEN_X = 760;
const SPEED = 120; // px/s di scorrimento della carta
const ROWS = [
  {y: 730, label: 'BRAIN (EEG)'},
  {y: 920, label: 'EYES (EOG)'},
  {y: 1080, label: 'CHIN (EMG)'},
  {y: 1230, label: 'HEART'},
];
const eog = (tt: number) => {
  const ev: [number, number][] = [[C.l1, -1], [C.r1, 1], [C.l2, -1], [C.r2, 1], [C.r2 + 0.4, 0]];
  let v = 0;
  let prev = 0;
  for (const [at, val] of ev) {
    if (tt >= at) {
      v = mix(prev, val, clamp((tt - at) / 0.07));
    }
    if (tt >= at + 0.07) prev = val;
  }
  return v;
};
const trace = (row: number, tt: number) => {
  if (row === 0) return Math.sin(tt * 47) * 6 + Math.sin(tt * 71 + 1) * 5 + Math.sin(tt * 23) * 4;
  if (row === 1) return -eog(tt) * 58 + Math.sin(tt * 31) * 2;
  if (row === 2) return Math.sin(tt * 90) * 1.2;
  const ph = (tt * 1.15) % 1;
  return ph < 0.04 ? -50 * Math.sin((ph / 0.04) * Math.PI) : Math.sin(tt * 8) * 2;
};

export const ScenePaper: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.paper, {x: PEN_X, y: ROWS[1].y, z: 70}],
    [C.andLab + 0.55, {x: 560, y: 1000, z: 1.6}, 'power3.out'],
    [S.lab21, {x: 470, y: 960, z: 1.85}, 'sine.inOut'],
  ]);
  const shift = (t - S.paper) * SPEED;
  const circleP = ramp(t, C.caught, C.caught + 0.45, 'power2.out');
  const sigP = ramp(t, C.caught + 0.3, C.caughtEnd + 0.2, 'power2.out');
  // posizione sulla carta (si muove con la carta) del gruppo di 4 scatti
  const mid = (C.l1 + C.r2) / 2;
  const cx = PEN_X - (t - mid) * SPEED;
  const path = (row: number) => {
    const pts: string[] = [];
    for (let x = -700; x <= PEN_X; x += 4) {
      const tt = t - (PEN_X - x) / SPEED;
      pts.push(`${x} ${(ROWS[row].y + trace(row, tt)).toFixed(1)}`);
    }
    return 'M ' + pts.join(' L ');
  };
  return (
    <World
      id="paper"
      t={t}
      cam={cam}
      bg="#1e1712"
      layers={[
        {
          depth: 1,
          node: (
            <g>
              <rect x={-900} y={-600} width={2800} height={3200} fill="#241a12" />
              <rect x={-900} y={640} width={2800} height={700} fill="#f4eedd" />
              {/* griglia della carta che scorre */}
              {Array.from({length: 120}, (_, i) => {
                const x = (((i * 40 - shift) % 4800) + 4800) % 4800 - 900;
                return <line key={i} x1={x} x2={x} y1={640} y2={1340} stroke="#f0b8b0" strokeWidth={i % 5 ? 1.5 : 3.5} />;
              })}
              {Array.from({length: 18}, (_, i) => <line key={i} x1={-900} x2={1900} y1={640 + i * 40} y2={640 + i * 40} stroke="#f0b8b0" strokeWidth={i % 5 ? 1.5 : 3} />)}
              {ROWS.map((r, i) => (
                <g key={i}>
                  <path d={path(i)} stroke="#1c1c22" strokeWidth={i === 1 ? 6 : 4.5} fill="none" strokeLinejoin="round" />
                  <rect x={30} y={r.y - 64} width={230} height={34} fill="#f4eedd" opacity={0.85} />
                  <text x={40} y={r.y - 38} fontFamily={FONT_PRINT} fontWeight={700} fontSize={26} fill="#8a5a50">{r.label}</text>
                </g>
              ))}
              {/* pennini e braccetti */}
              {ROWS.map((r, i) => (
                <g key={i}>
                  <line x1={PEN_X + 260} y1={r.y - 40} x2={PEN_X + 6} y2={r.y + trace(i, t)} stroke="#5a5a55" strokeWidth={10} strokeLinecap="round" />
                  <circle cx={PEN_X} cy={r.y + trace(i, t)} r={11} fill="#0d0d10" />
                </g>
              ))}
              <rect x={PEN_X + 240} y={600} width={900} height={800} rx={20} fill="#b9b19a" stroke={OUT} strokeWidth={10} />
              <rect x={-900} y={580} width={2800} height={60} fill="#3a3a36" />
              <rect x={-900} y={1340} width={2800} height={60} fill="#3a3a36" />
              {/* cerchio rosso a mano + SIGNAL! */}
              {circleP > 0 && (
                <ellipse
                  cx={cx}
                  cy={ROWS[1].y + 6}
                  rx={190}
                  ry={98}
                  fill="none"
                  stroke="#d22b1f"
                  strokeWidth={11}
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray={`${circleP * 1.05} 2`}
                  transform={`rotate(-6 ${cx} ${ROWS[1].y})`}
                />
              )}
              {sigP > 0 && (
                <text x={cx - 20} y={ROWS[1].y - 98} textAnchor="middle" fontFamily={FONT_MARKER} fontSize={64} fill="#d22b1f" opacity={sigP} transform={`rotate(-8 ${cx} ${ROWS[1].y - 120}) scale(1)`}>
                  SIGNAL!
                </text>
              )}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- M · N  LABORATORIO 2021 (Max sogna, risponde con gli occhi) */
export const SceneLab21: React.FC<{t: number; close: boolean}> = ({t, close}) => {
  const cam = close
    ? camAt(t, [
        [S.answer - 0.05, {x: 690, y: 905, z: 1.72}],
        [S.timeclock, {x: 680, y: 930, z: 1.9}, 'sine.inOut'],
      ])
    : camAt(t, [
        [S.lab21 - 0.3, {x: 560, y: 1020, z: 1.0}],
        [C.asked, {x: 600, y: 960, z: 1.12}, 'sine.inOut'],
        [S.answer, {x: 700, y: 820, z: 1.5}, 'power2.inOut'],
      ]);
  const a = C.answered;
  const look = snapAt(t, [[0, 0], [a, -1], [a + 0.11, 1], [a + 0.22, -1], [a + 0.33, 1], [a + 0.5, 0]], 0.05);
  const expr: Expr = t >= a - 0.1 && t < a + 0.6 ? 'rem' : 'asleep';
  return (
    <World
      id={close ? 'lab21c' : 'lab21'}
      t={t}
      cam={cam}
      bg={PALETTES.lab21.lower}
      layers={[
        {
          depth: 0.8,
          dof: true,
          node: (
            <g>
              <RoomShell mood="lab21" />
              <Calendar x={180} y={560} month="SLEEP LAB" year="2021" />
              <Speaker x={345} y={700} t={t} at={C.asked} until={C.mathEnd} />
              <Bokeh t={t} seed={21} colors={['#7fd3ff', '#9dffb0', '#ffd27f']} n={10} area={[-200, 380, 1280, 1150]} />
            </g>
          ),
        },
        {depth: 0.92, node: <Whiteboard x={800} y={660} t={t} writeA={C.math} writeB={C.mathEnd - 0.1} answerAt={C.theirEyes + 0.1} />},
        {
          depth: 1,
          node: (
            <g>
              <LightCone on={1} mood="lab21" t={t} floorY={1620} />
              <BedBack modern />
              <g transform={`translate(${BED_HEAD.x} ${BED_HEAD.y - HEAD_Y * BED_S}) scale(${BED_S})`}>
                <Character who="max" expr={expr} look={look} electrodes bodyless />
              </g>
              <BedFront modern />
              {[[470, 905, '#e94b3c', 0], [540, 885, '#3b82f6', 1], [605, 905, '#f2c94c', 2]].map(([x, y, c, k]) => (
                <path key={k as number} d={`M ${x} ${y} Q ${(x as number) + 200} ${(y as number) - 60} 880 ${1200 + (k as number) * 12}`} stroke={c as string} strokeWidth={5} fill="none" />
              ))}
              <g transform="translate(930 1160)">
                <rect x={-110} y={0} width={220} height={150} rx={14} fill="#1b2226" stroke={OUT} strokeWidth={8} />
                <path d={`M -96 70 ${Array.from({length: 40}, (_, k) => `L ${-96 + k * 5} ${70 + Math.sin(k * 0.9 + t * 10) * 10 + (t >= a && t < a + 0.5 ? Math.sin(k * 0.5) * 30 : 0)}`).join(' ')}`} stroke="#5dff8a" strokeWidth={4} fill="none" />
                <rect x={-12} y={150} width={24} height={300} fill="#3a3f43" />
              </g>
            </g>
          ),
        },
        {depth: 1, node: <Bulb on={1} mood="lab21" t={t} />},
      ]}
    />
  );
};

/* ---------------------------------------------------------------- O · IL CORPO "TIMBRA IL CARTELLINO" */
export const SceneTimeclock: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.timeclock - 0.2, {x: 560, y: 930, z: 1.25}],
    [C.clocksOut, {x: 545, y: 880, z: 1.45}, 'sine.inOut'],
    [S.dreamEyes, {x: 540, y: 850, z: 1.65}, 'sine.inOut'],
  ]);
  return (
    <World
      id="timeclock"
      t={t}
      cam={cam}
      bg={PALETTES.warm.lower}
      layers={[
        {depth: 0.85, dof: true, node: <RoomShell mood="warm" />},
        {
          depth: 1,
          node: (
            <g>
              <LightCone on={1} mood="warm" t={t} y={370} />
              <TimeClock x={540} y={1060} t={t} insertAt={C.night} stampAt={C.clocksOut} />
              <Shockwave x={540} y={840} t={t} at={C.clocksOut} color="#ffe4ad" n={2} />
            </g>
          ),
        },
        {depth: 1, node: <Bulb on={1} mood="warm" t={t} y={330} />},
      ]}
    />
  );
};

/* ---------------------------------------------------------------- P · "BUT YOUR EYES STAY ON THE CLOCK" */
export const SceneDreamEyes: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.dreamEyes - 0.1, {x: 640, y: 930, z: 1.25, r: -2}],
    [C.onClock, {x: 600, y: 940, z: 1.6, r: 1}, 'sine.inOut'],
    [S.loop + 0.2, {x: 545, y: 925, z: 2.3, r: 0}, 'power2.inOut'],
  ]);
  const fl = 70 + bob(t, 16, 0.6);
  return (
    <RoomScene
      id="dreamEyes"
      t={t}
      cam={cam}
      mood="dream"
      max={{expr: t >= C.onClock ? 'sly' : 'neutral', look: 1, lookY: -0.4, tilt: 5, float: fl, armL: 20, armR: 20, blink: false}}
      clock={{x: 830, y: 740 + bob(t, 18, 0.5), r: 100, tilt: Math.sin(t * 0.9) * 10}}
      wobble={14}
    />
  );
};

/* ---------------------------------------------------------------- Q · "SO…" → torna al primo fotogramma (loop) */
export const SceneLoop: React.FC<{t: number; end: number}> = ({t, end}) => {
  const cam = camAt(t, [
    [S.loop - 0.2, {x: 540, y: 1000, z: 2.15}],
    [end, LOOP_CAM, 'power2.out'],
  ]);
  // il tempo dell'ambiente (lampadina, polvere, lancette) arriva a 0 alla fine: l'ultimo fotogramma si salda al primo
  return <RoomScene id="loop" t={t - end} cam={cam} mood="warm" max={{expr: 'sly', look: 1, tilt: 4, blink: false}} />;
};

export {FONT_MARKER};
