import React from 'react';
import {Character, Expr, Who} from '../../lib/Character';
import {Cam, blinkAt, bob, camAt, clamp, mix, ramp, rand, snapAt} from '../../lib/kit';
import {Bulb, LightCone, RoomShell, Shadow} from '../../lib/props';
import {
  Beam, BrainWall, BulbString, ChairBack, DeskFront, DuskSky, GasLamp, Hedge, House, IdeaBulb, KitchenTimer, LeverPanel, NeonSign, Scoreboard, Stone, StonePile,
  Stool, Target, Tree, Wheel, YarnBall,
} from '../../lib/props3d';
import {World2D} from '../../lib/World2D';
import {C, S} from './cues';
import {TOTAL} from './timeline';

/* =====================================================================
 * INQUADRATURE 2.5D del Short "Walk in Circles" (scenografie dipinte, parallasse, camera 2D).
 * Le scene 3D speciali (gru, orbita, giri dall'alto, esplosione di idee, finale) sono in Scenes.tsx.
 * ===================================================================== */

/** Personaggio piazzato nel mondo 2D: piedi in (x, y), scala s. */
const Who2: React.FC<{who: Who; x: number; y: number; s?: number; expr: Expr; walk?: number; look?: number; lookY?: number; tilt?: number; armL?: number; armR?: number; blink?: boolean; back?: boolean; shadow?: boolean; t: number}> = ({
  who, x, y, s = 0.95, expr, walk, look, lookY, tilt = 0, armL, armR, blink, back, shadow = true, t,
}) => (
  <g>
    {shadow && <Shadow x={x} y={y + 6} w={150 * s} o={0.5} />}
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Character who={who} expr={expr} walk={walk} look={look} lookY={lookY} tilt={tilt + bob(t, 1.2, 0.35)} armL={armL} armR={armR} blink={blink ?? blinkAt(t, 7)} back={back} />
    </g>
  </g>
);

/** Lampadine-idea che spuntano sopra una testa e salgono. */
const Pops: React.FC<{t: number; at: number[]; x: number; y: number; s?: number; spread?: number}> = ({t, at, x, y, s = 0.8, spread = 120}) => (
  <g>
    {at.map((a, i) => {
      if (t < a || t > a + 1.5) return null;
      const r = rand(i * 31 + Math.round(a * 10));
      const p = ramp(t, a, a + 0.25, 'back.out(3)');
      const rise = ramp(t, a, a + 1.5, 'power1.out');
      const dx = (r() - 0.5) * spread * 2;
      return (
        <g key={i} transform={`translate(${x + dx * rise} ${y - rise * 220}) scale(${s * (0.25 + 0.75 * p)})`} opacity={1 - ramp(t, a + 1.0, a + 1.5)}>
          <IdeaBulb rot={(r() - 0.5) * 30} />
        </g>
      );
    })}
  </g>
);

/* =====================================================================
 * STANZA DI GAIA (2.5D): parete verde, parquet, lampadina, scrivania vista di fronte
 * ===================================================================== */
type Room2DProps = {
  t: number; cam: Cam; id: string; gaia: {expr: Expr; sit?: number; look?: number; lookY?: number; tilt?: number; armL?: number; armR?: number; blink?: boolean};
  yarn?: {x: number; y: number; rot?: number} | null; timer?: number; phone?: {x: number; y: number; rot?: number} | null; drawer?: number; chair?: number; bgZoom?: number;
};

export const DESK_CAM2: Cam = {x: 540, y: 1080, z: 1.75};
const YARN0: {x: number; y: number; rot?: number} = {x: 335, y: 1145};
const PHONE0: {x: number; y: number; rot?: number} = {x: 610, y: 1214};

export const Room2D: React.FC<Room2DProps> = ({t, cam, id, gaia, yarn = YARN0, timer = 0, phone = PHONE0, drawer = 0, chair = 0, bgZoom}) => {
  const sit = gaia.sit ?? 0;
  const feetY = mix(1570, 1662, sit);
  return (
    <World2D
      id={id}
      cam={cam}
      bg="#11261f"
      layers={[
        {depth: 0.82, dof: true, zoomMul: bgZoom, node: <RoomShell mood="warm" />},
        {
          depth: 1,
          node: (
            <g>
              <LightCone on={1} mood="warm" t={t} />
              <g transform={`translate(${320 + chair * 70} ${900 - chair * 30}) scale(${1 - chair * 0.12})`}>
                <ChairBack w={440} h={520} />
              </g>
              <Who2 who="gaia" x={540} y={feetY} expr={gaia.expr} look={gaia.look} lookY={gaia.lookY} tilt={gaia.tilt} armL={gaia.armL} armR={gaia.armR} blink={gaia.blink} shadow={false} t={t} />
              {/* scrivania: piano visto un po' dall'alto + fronte con cassetto */}
              <ellipse cx={540} cy={1590} rx={470} ry={50} fill="#000" opacity={0.35} />
              <path d="M 110 1192 L 970 1192 L 948 1248 L 132 1248 Z" fill="#8a5a36" stroke="#3a2216" strokeWidth={9} strokeLinejoin="round" />
              <path d="M 150 1206 L 930 1206 M 140 1226 L 940 1226" stroke="#6f4528" strokeWidth={4} opacity={0.6} />
              <g transform="translate(130 1240)">
                <DeskFront w={820} h={330} drawer={drawer} />
              </g>
              {phone && (
                <g transform={`translate(${phone.x} ${phone.y}) rotate(${phone.rot ?? 0})`}>
                  <rect x={-62} y={-16} width={124} height={34} rx={9} fill="#1c1d22" stroke="#3a2216" strokeWidth={5} />
                  <rect x={-52} y={-10} width={104} height={20} rx={5} fill="#5d8fd0" opacity={0.85} />
                </g>
              )}
              <g transform="translate(700 1020)">
                <KitchenTimer w={210} h={210} turn={timer} />
              </g>
              {yarn && (
                <g transform={`translate(${yarn.x} ${yarn.y}) rotate(${yarn.rot ?? 0}) translate(-85 -85)`}>
                  <YarnBall w={170} h={170} t={t} />
                </g>
              )}
            </g>
          ),
        },
        {depth: 1, node: <Bulb on={1} mood="warm" t={t} />},
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 1 · "IF YOU'RE STUCK…" */
export const Desk25: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [0.2, DESK_CAM2],
    [C.fastest, {x: 540, y: 1065, z: 2.05, r: 1}, 'sine.inOut'],
    [S.crane + 0.1, {x: 540, y: 1050, z: 2.35, r: 0}, 'power2.in'],
  ]);
  const expr: Expr = t >= C.might ? 'sly' : t >= C.hard ? 'worried' : 'annoyed';
  const look = snapAt(t, [[0, -0.6], [C.might, 0]], 0.2);
  return <Room2D id="desk" t={t} cam={cam} gaia={{expr, sit: 1, look, lookY: t < C.might ? 0.7 : 0, tilt: t < C.might ? -4 : 3, blink: t < 1 ? false : undefined}} />;
};

/* ---------------------------------------------------------------- 3 · "STAND UP." */
export const StandUp25: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.standUp, {x: 540, y: 1110, z: 1.5, r: -6}],
    [S.timer, {x: 540, y: 1010, z: 1.7, r: 3}, 'power3.out'],
  ]);
  const up = ramp(t, C.standUp, C.standUp + 0.22, 'back.out(2)');
  return <Room2D id="stand" t={t} cam={cam} gaia={{expr: t >= C.standUp ? 'surprised' : 'annoyed', sit: 1 - up, armL: up * 40, armR: up * 40}} chair={up} />;
};

/* ---------------------------------------------------------------- 4 · "WALK FOR FIVE MINUTES." (timer in primo piano) */
export const Timer25: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.timer, {x: 806, y: 1130, z: 3.3, r: -5}],
    [S.phone, {x: 800, y: 1125, z: 3.8, r: 3}, 'sine.inOut'],
  ]);
  return <Room2D id="timer" t={t} cam={cam} gaia={{expr: 'neutral', sit: 0}} timer={ramp(t, C.walkFive, C.five + 0.15, 'power2.out')} />;
};

/* ---------------------------------------------------------------- 5 · "NO PHONE…" (telefono nel cassetto) */
export const Phone25: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.phone, {x: 590, y: 1280, z: 2.3, r: 5}],
    [S.toss, {x: 560, y: 1270, z: 2.0, r: 0}, 'sine.out'],
  ]);
  const slide = ramp(t, C.noPhone - 0.05, C.phone + 0.15, 'power2.in');
  const fall = ramp(t, C.phone + 0.15, C.phone + 0.38, 'power2.in');
  const drawer = t < C.phone + 0.42 ? ramp(t, C.noPhone - 0.1, C.noPhone + 0.15, 'back.out(2)') : 1 - ramp(t, C.phone + 0.45, C.phone + 0.6, 'power3.in');
  const ph = fall < 0.95 ? {x: mix(PHONE0.x, 540, slide), y: mix(PHONE0.y, 1240, slide) + fall * 130, rot: fall * 25} : null;
  return <Room2D id="phone" t={t} cam={cam} gaia={{expr: 'neutral', sit: 0}} timer={1} phone={ph} drawer={drawer} />;
};

/* ---------------------------------------------------------------- 6 · "…DON'T TRY TO SOLVE ANYTHING." (gomitolo lanciato via) */
export const Toss25: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.toss, {x: 500, y: 1010, z: 1.55, r: -2}],
    [S.weird, {x: 560, y: 1000, z: 1.75, r: 2}, 'sine.inOut'],
  ]);
  const fly = ramp(t, C.dontTry + 0.15, C.solve + 0.3, 'power1.in');
  const yarn = fly < 1 ? {x: mix(YARN0.x, -250, fly), y: YARN0.y - Math.sin(fly * Math.PI) * 650 - fly * 500, rot: fly * 540} : null;
  const throwArm = t >= C.dontTry && t < C.solve + 0.3 ? 140 * ramp(t, C.dontTry, C.dontTry + 0.15) : 0;
  return <Room2D id="toss" t={t} cam={cam} gaia={{expr: t >= C.solve ? 'happy' : 'sly', sit: 0, armL: throwArm, tilt: t >= C.solve ? 6 : 0}} timer={1} phone={null} yarn={yarn} />;
};

/* ---------------------------------------------------------------- 7 · "NOW HERE'S THE WEIRD PART." — vertigine 2.5D (lo sfondo si allontana, Gaia resta ferma) */
export const Weird25: React.FC<{t: number}> = ({t}) => {
  const p = ramp(t, C.now, S.study, 'power2.inOut');
  const cam: Cam = {x: 540, y: 1000, z: 2.45, r: Math.sin(p * Math.PI) * 3};
  return <Room2D id="weird" t={t} cam={cam} gaia={{expr: 'sly', sit: 0, look: 0}} timer={1} phone={null} yarn={null} bgZoom={mix(1.0, 0.5, p)} />;
};

/* ---------------------------------------------------------------- 8 · LO STUDIO DI STANFORD (seduti vs camminando) */
const SIT_POPS = [C.people + 0.1, C.people + 0.55];
const WALK_POPS = Array.from({length: 16}, (_, i) => C.sixty - 0.05 + i * 0.19);

export const Study25: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.study, {x: 540, y: 600, z: 1.6}],
    [C.people - 0.1, {x: 300, y: 1230, z: 2.0, r: -2}, 'power3.inOut'],
    [C.sixty - 0.15, {x: 310, y: 1230, z: 2.1, r: -1}, 'sine.inOut'],
    [C.sixty + 0.2, {x: 800, y: 1160, z: 2.0, r: 3}, 'power3.inOut'],
    [C.whileWalking - 0.1, {x: 790, y: 1140, z: 1.9, r: 1}, 'sine.inOut'],
    [C.whileWalking + 0.45, {x: 540, y: 960, z: 1.0, r: 0}, 'power3.out'],
    [S.treadmill, {x: 540, y: 950, z: 1.06}, 'sine.inOut'],
  ]);
  const sitN = SIT_POPS.filter((a) => t >= a).length * 5;
  const walkN = Math.min(16, WALK_POPS.filter((a) => t >= a).length);
  const plus = ramp(t, C.whileWalking + 0.15, C.whileWalking + 0.45, 'back.out(2)');
  const gx = 800 + Math.sin(t * 1.6) * 70;
  return (
    <World2D
      id="study"
      cam={cam}
      bg="#10222b"
      layers={[
        {
          depth: 0.85,
          dof: true,
          node: (
            <g>
              <RoomShell mood="lab21" />
              <g transform="translate(90 330) scale(0.75)">
                <Scoreboard w={1200} h={760} sit={sitN} walk={walkN} plus={plus} />
              </g>
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <LightCone x={290} y={760} floorY={1640} width={300} on={1} mood="lab21" t={t} />
              <LightCone x={800} y={760} floorY={1640} width={300} on={1} mood="lab21" t={t} />
              <g transform="translate(150 1150) scale(0.7)">
                <ChairBack w={400} h={480} />
              </g>
              <Who2 who="max" x={290} y={1680} s={0.62} expr={t >= SIT_POPS[0] ? 'neutral' : 'sleepy'} shadow={false} t={t} />
              <path d="M 100 1400 L 480 1400 L 470 1430 L 110 1430 Z" fill="#8a5a36" stroke="#3a2216" strokeWidth={7} strokeLinejoin="round" />
              <g transform="translate(110 1425) scale(0.45 0.6)">
                <DeskFront w={820} h={330} />
              </g>
              <Pops t={t} at={SIT_POPS} x={290} y={1120} s={0.6} />
              <Who2 who="gaia" x={gx} y={1640} s={0.62} expr={t >= C.creative ? 'excited' : 'happy'} walk={t * 9} t={t} />
              <Pops t={t} at={WALK_POPS} x={800} y={1080} s={0.6} spread={150} />
            </g>
          ),
        },
        {depth: 1, node: <g><Bulb x={290} y={720} on={1} mood="lab21" t={t} /><Bulb x={800} y={720} on={1} mood="lab21" t={t + 1} /></g>},
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 10 · "SOUNDS TOO EASY." */
export const Objection25: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.objection, {x: 540, y: 1000, z: 2.1}],
    [S.darwin, {x: 540, y: 1000, z: 2.75, r: -2}, 'power2.in'],
  ]);
  return <Room2D id="objection" t={t} cam={cam} gaia={{expr: 'annoyed', sit: 0, look: snapAt(t, [[0, 0.7], [C.easy, 0]], 0.2), tilt: -5}} timer={1} phone={null} yarn={null} />;
};

/* =====================================================================
 * GIARDINO DI DARWIN (2.5D): cielo al crepuscolo, Down House, alberi su più piani, sentiero di ghiaia
 * ===================================================================== */
const PILE_X = 1700;
const darwinX = (t: number) => Math.min(PILE_X - 70, 150 + (t - S.darwin) * 250);

const Garden2D: React.FC<{t: number; cam: Cam; id: string; darwin: {x: number; expr: Expr; walk?: number; armR?: number}; pile: number; stone?: {x: number; y: number; rot: number} | null}> = ({t, cam, id, darwin, pile, stone}) => {
  const far = rand(3);
  const farTrees = Array.from({length: 14}, (_, i) => ({x: -1400 + i * 330 + far() * 120, s: 0.7 + far() * 0.4, seed: i + 11}));
  const trunks = [-700, 700, 2100];
  return (
    <World2D
      id={id}
      cam={cam}
      bg="#0f1834"
      layers={[
        {depth: 0.45, node: <g transform="translate(-1400 -200)"><DuskSky w={4600} h={1600} /></g>},
        {depth: 0.6, dof: true, node: <g transform="translate(-60 680) scale(0.42)"><House w={2400} h={1400} /></g>},
        {
          depth: 0.8,
          dof: true,
          node: (
            <g>
              {farTrees.map((tr, i) => (
                <g key={i} transform={`translate(${tr.x} ${1300 - 900 * tr.s}) scale(${tr.s})`}>
                  <Tree w={520} h={900} seed={tr.seed} dark={1} />
                </g>
              ))}
              <g transform="translate(-1500 1180)"><Hedge w={4800} h={160} seed={4} /></g>
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <rect x={-2000} y={1290} width={6000} height={1200} fill="#2c4a2a" />
              {/* sentiero di ghiaia (il "Sandwalk") */}
              <path d="M -2000 1500 C -600 1440 900 1600 2400 1500 C 3000 1460 3600 1500 4000 1500 L 4000 1640 C 3000 1620 2200 1700 900 1700 C -400 1700 -1200 1600 -2000 1640 Z" fill="#b9a68a" stroke="#5a4a3c" strokeWidth={10} />
              {Array.from({length: 420}, (_, i) => {
                const r = rand(i + 900);
                const x = -2000 + r() * 6000;
                return <circle key={i} cx={x} cy={1520 + r() * 150} r={2 + r() * 4} fill={r() < 0.5 ? '#8e7b62' : '#d8c7a8'} />;
              })}
              <g transform="translate(1930 760) scale(0.62)"><GasLamp w={600} h={1500} t={t} /></g>
              <path d={`M 2060 900 L 2160 900 L 2420 1620 L 1800 1620 Z`} fill="#ffcf73" opacity={0.08} />
              <g transform={`translate(${PILE_X - 130} 1430)`}><StonePile w={260} h={220} count={pile} /></g>
              <Who2 who="darwin" x={darwin.x} y={1600} s={0.88} expr={darwin.expr} walk={darwin.walk} armR={darwin.armR} t={t} />
              {stone && <Stone x={stone.x} y={stone.y} s={1.2} seed={3} rot={stone.rot} />}
            </g>
          ),
        },
        {
          // primo piano: cespugli scuri in basso e tronchi sottili che passano veloci (parallasse senza coprire Darwin)
          depth: 1.35,
          node: (
            <g>
              <g transform="translate(-1600 1700)"><Hedge w={5600} h={260} seed={9} /></g>
              {trunks.map((x, i) => (
                <rect key={i} x={x} y={-400} width={70} height={2400} fill="#0d150e" stroke="#3a2216" strokeWidth={6} />
              ))}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 11 · "BUT CHARLES DARWIN DID IT EVERY SINGLE DAY." */
export const Darwin25: React.FC<{t: number}> = ({t}) => {
  const dx = darwinX(t);
  const cam = camAt(t, [
    [S.darwin, {x: dx + 200, y: 980, z: 1.05}],
    [S.path, {x: dx + 120, y: 1120, z: 1.45}, 'sine.inOut'],
  ]);
  return <Garden2D id="darwin" t={t} cam={{...cam, x: dx + 160 - (t - S.darwin) * 15}} darwin={{x: dx, expr: t >= C.every ? 'happy' : 'neutral', walk: t * 7}} pile={6} />;
};

/* ---------------------------------------------------------------- 12 · "BEHIND HIS HOUSE, HE WALKED THE SAME GRAVEL PATH" (carrellata laterale) */
export const Path25: React.FC<{t: number}> = ({t}) => {
  const dx = darwinX(t);
  const z = mix(1.6, 1.85, ramp(t, S.path, S.laps));
  return <Garden2D id="path" t={t} cam={{x: dx + 60, y: 1200, z, r: Math.sin(t) * 1.2}} darwin={{x: dx, expr: t >= C.gravel ? 'sly' : 'neutral', walk: dx < PILE_X - 71 ? t * 7 : undefined}} pile={6} />;
};

/* ---------------------------------------------------------------- 13 · "KICKING AWAY A STONE" */
export const Kick25: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.laps, {x: PILE_X - 40, y: 1260, z: 2.1, r: 3}],
    [S.stoneCam, {x: PILE_X + 60, y: 1250, z: 2.3, r: -2}, 'sine.inOut'],
  ]);
  const k0 = C.kicking + 0.12;
  const p = clamp((t - k0) / 0.6);
  const stone = t >= k0 && p < 1 ? {x: mix(PILE_X, PILE_X + 900, p), y: 1500 - Math.sin(p * Math.PI) * 520, rot: p * 720} : null;
  return <Garden2D id="kick" t={t} cam={cam} darwin={{x: PILE_X - 70, expr: t >= C.kicking ? 'excited' : 'neutral', armR: t >= C.kicking ? 40 : 0}} pile={t >= k0 ? 5 : 6} stone={stone} />;
};

/* =====================================================================
 * DENTRO IL CERVELLO (2.5D)
 * ===================================================================== */
const BULBS_N = 9;
const neonOn = (t: number) => (t < C.divergent ? 0 : t < C.divergent + 0.3 ? (Math.floor((t - C.divergent) * 30) % 3 ? 1 : 0.15) : 1);
const bulbLevels = (t: number, on: number, fadeFrom: number) =>
  Array.from({length: BULBS_N}, (_, i) => ramp(t, on + i * 0.06, on + i * 0.06 + 0.1) * (1 - 0.75 * ramp(t, fadeFrom + i * 0.25, fadeFrom + 1.6 + i * 0.25)));

const Brain2D: React.FC<{t: number; cam: Cam; id: string; neon: number; light: number; bulbs: number[]; children: React.ReactNode}> = ({t, cam, id, neon, light, bulbs, children}) => (
  <World2D
    id={id}
    cam={cam}
    bg="#1a0610"
    layers={[
      {
        depth: 0.85,
        dof: true,
        node: (
          <g>
            <g transform="translate(-400 -200)"><BrainWall w={1900} h={1800} light={light} /></g>
            <rect x={-400} y={1580} width={1900} height={900} fill="#3a0f24" />
            <ellipse cx={540} cy={1640} rx={700} ry={120} fill="#ff9cc8" opacity={0.18 + 0.25 * light} />
            <g transform="translate(90 500)"><NeonSign w={900} h={210} text="DIVERGENT THINKING" on={neon} t={t} /></g>
            <g transform="translate(-160 230)"><BulbString w={1400} h={240} levels={bulbs} /></g>
          </g>
        ),
      },
      {depth: 1, node: <g>{children}</g>},
    ]}
  />
);

/* ---------------------------------------------------------------- 14 · "SCIENTISTS CALL IT DIVERGENT THINKING" */
export const Brain25: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.brain, {x: 540, y: 900, z: 1.0, r: 4}],
    [C.divergent + 0.25, {x: 540, y: 700, z: 1.55, r: 0}, 'power3.out'],
    [S.beam, {x: 540, y: 820, z: 1.45, r: -1}, 'sine.inOut'],
  ]);
  return (
    <Brain2D id="brain" t={t} cam={cam} neon={neonOn(t)} light={0.3} bulbs={Array(BULBS_N).fill(0)}>
      <Who2 who="neuro" x={540} y={1640} s={0.8} expr={t >= C.divergent ? 'excited' : 'neutral'} lookY={-0.7} t={t} />
    </Brain2D>
  );
};

/* ---------------------------------------------------------------- 15 · "…STOPS HUNTING FOR ONE RIGHT ANSWER" (torcia e bersaglio) */
export const Beam25: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.beam, {x: 590, y: 1180, z: 1.22, r: -2}],
    [S.burst, {x: 600, y: 1160, z: 1.32, r: 1}, 'sine.inOut'],
  ]);
  const sweep = t < C.one ? Math.sin((t - S.beam) * 4.2) * 14 : mix(Math.sin((C.one - S.beam) * 4.2) * 14, 0, ramp(t, C.one, C.one + 0.2));
  const lit = ramp(t, C.one, C.one + 0.15);
  return (
    <Brain2D id="beam" t={t} cam={cam} neon={1} light={0.3} bulbs={Array(BULBS_N).fill(0)}>
      <g transform="translate(700 950)"><Target w={300} h={340} lit={lit} /></g>
      <g transform={`translate(400 1150) rotate(${-8 + sweep})`}>
        <g transform="translate(0 -150)"><Beam w={520} h={300} o={0.9} /></g>
      </g>
      <Who2 who="neuro" x={300} y={1640} s={0.8} expr={t >= C.one ? 'happy' : 'neutral'} look={1} armR={90} t={t} />
    </Brain2D>
  );
};

/* ---------------------------------------------------------------- 17 · "MOVING YOUR LEGS SEEMS TO SWITCH IT ON" (ruota + leva) */
export const Wheel25: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.wheel, {x: 520, y: 1160, z: 1.45, r: -3}],
    [S.sitDown, {x: 560, y: 1000, z: 1.15, r: 2}, 'sine.inOut'],
  ]);
  const lever = ramp(t, C.switchOn - 0.1, C.switchOn + 0.12, 'back.out(2)');
  const light = 0.3 + 0.7 * ramp(t, C.switchOn, C.switchOn + 0.6);
  return (
    <Brain2D id="wheel" t={t} cam={cam} neon={1} light={light} bulbs={bulbLevels(t, C.switchOn, 99)}>
      <g transform="translate(90 840)"><Wheel w={700} h={800} t={t} spin={(t - S.wheel) * 0.9} /></g>
      <Who2 who="neuro" x={440} y={1440} s={0.5} expr={t >= C.switchOn ? 'happy' : 'neutral'} walk={t * 10} shadow={false} t={t} />
      <g transform="translate(770 1240)"><LeverPanel w={280} h={380} p={lever} /></g>
    </Brain2D>
  );
};

/* ---------------------------------------------------------------- 18 · "…STICKS AROUND AFTER YOU SIT BACK DOWN" (le luci restano accese) */
export const SitDown25: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.sitDown, {x: 540, y: 960, z: 1.1}],
    [S.forward, {x: 540, y: 1050, z: 1.45, r: -1}, 'sine.inOut'],
  ]);
  const sat = ramp(t, C.sit, C.sit + 0.25, 'power2.out');
  return (
    <Brain2D id="sit" t={t} cam={cam} neon={1} light={1 - 0.45 * ramp(t, C.sit + 0.2, S.forward + 0.5)} bulbs={bulbLevels(t, -10, C.sit + 0.2)}>
      <Who2 who="neuro" x={540} y={1640 + sat * 130} s={0.8} expr={t >= C.sit ? 'happy' : 'excited'} walk={t < C.sit ? t * 8 : undefined} shadow={false} t={t} />
      <g transform="translate(360 1340)" opacity={sat}><Stool w={360} h={300} /></g>
    </Brain2D>
  );
};

/* ---------------------------------------------------------------- "SO…" → primo fotogramma (loop) */
export const Loop25: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.loop - 0.2, {x: 540, y: 1070, z: 2.05}],
    [TOTAL, DESK_CAM2, 'power2.out'],
  ]);
  // il tempo dell'ambiente arriva a 0 alla fine: l'ultimo fotogramma si salda al primo
  return <Room2D id="loop" t={t - TOTAL} cam={cam} gaia={{expr: 'annoyed', sit: 1, look: -0.6, lookY: 0.7, tilt: -4, blink: false}} />;
};
