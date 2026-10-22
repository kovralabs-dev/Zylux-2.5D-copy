import React from 'react';
import {Character, Expr, Who} from '../../lib/Character';
import {blinkAt, clamp, mix, ramp, rand, snapAt} from '../../lib/kit';
import {
  BookPage, BrainWall, BulbString, ChairBack, DeskFront, DeskTop, DuskSky, FloorWood, FootprintCircle, GardenGround, GasLamp, HangingBulb, Hedge, House,
  IdeaBulb, KitchenTimer, LeverPanel, NeonSign, Phone, Scoreboard, Stone, StonePile, Stool, Target, Tree, Treadmill, Wheel, WallPanel, YarnBall, YarnLine,
  Beam,
} from '../../lib/props3d';
import {Cam3, Plane, Stage3D, cam3At, lookAt, orbit} from '../../lib/Stage3D';
import {C, S} from './cues';
import {TOTAL} from './timeline';

/* =====================================================================
 * INQUADRATURE del Short "Walk in Circles" — palco 3D (Stage3D): camera vera in 3D,
 * gru, orbite, dolly zoom, carrellate con parallasse, vista dall'alto.
 * Tutti i tempi vengono da cues.ts (parole del parlato).
 * ===================================================================== */

type V3 = [number, number, number];

/* ---------------------------------------------------------------- cartonato di un personaggio */
const Card: React.FC<{
  who: Who; expr: Expr; cam: Cam3; x: number; z: number; y?: number; s?: number; walk?: number; back?: boolean; look?: number; lookY?: number;
  tilt?: number; armL?: number; armR?: number; face?: boolean; blink?: boolean; shadow?: boolean; children?: React.ReactNode;
}> = ({who, expr, cam, x, z, y = 0, s = 0.95, walk, back, look, lookY, tilt, armL, armR, face, blink, shadow = true}) => (
  <>
    {shadow && (
      <Plane x={x} y={-1} z={z} w={420} h={420} rx={90} px={0.5} layer={1}>
        <defs>
          <radialGradient id="cardShadow">
            <stop offset="0%" stopColor="#000" stopOpacity={0.6} />
            <stop offset="100%" stopColor="#000" stopOpacity={0} />
          </radialGradient>
        </defs>
        <ellipse cx={210} cy={210} rx={180} ry={110} fill="url(#cardShadow)" />
      </Plane>
    )}
    <Plane x={x} y={y} z={z} w={780} h={980} anchor="bottom" billboard={cam} face={face}>
      <g transform={`translate(390 980) scale(${s})`}>
        <Character who={who} expr={expr} walk={walk} back={back} look={look} lookY={lookY} tilt={tilt} armL={armL} armR={armR} blink={blink} />
      </g>
    </Plane>
  </>
);

/** Lampadine-idea che spuntano sopra una testa e salgono (pop alle ore indicate). */
const IdeaPops: React.FC<{t: number; at: number[]; x: number; y: number; z: number; cam: Cam3; spread?: number}> = ({t, at, x, y, z, cam, spread = 160}) => (
  <>
    {at.map((a, i) => {
      if (t < a || t > a + 1.6) return null;
      const r = rand(i * 31 + Math.round(a * 10));
      const p = ramp(t, a, a + 0.25, 'back.out(3)');
      const rise = ramp(t, a, a + 1.6, 'power1.out');
      const dx = (r() - 0.5) * spread * 2;
      return (
        <Plane key={i} x={x + dx * rise} y={y - 80 - rise * 260} z={z + 10} w={300} h={300} billboard={cam} opacity={1 - ramp(t, a + 1.1, a + 1.6)}>
          <g transform={`translate(150 150) scale(${0.25 + 0.75 * p})`}>
            <IdeaBulb rot={(r() - 0.5) * 30} />
          </g>
        </Plane>
      );
    })}
  </>
);

/* =====================================================================
 * MONDO 1 — LA STANZA DI GAIA (scrivania, gomitolo, lampadina, sentiero di impronte)
 * ===================================================================== */
const DESK_Z = -500;
const GAIA_Z = -720;
const CIRCLE: V3 = [0, 0, 300];
const CIRCLE_R = 480;
const circlePos = (a: number): V3 => [Math.cos(a) * CIRCLE_R, 0, CIRCLE[2] + Math.sin(a) * CIRCLE_R];

type RoomState = {
  t: number; cam: Cam3; gaia?: {expr: Expr; blink?: boolean; sit?: number; x?: number; z?: number; walk?: number; back?: boolean; look?: number; lookY?: number; tilt?: number; face?: boolean; armL?: number; armR?: number};
  prints?: number; straighten?: number; yarn?: {pos?: V3; untangle?: number}; yarnLine?: number; timer?: number; hideTimer?: boolean; phone?: {pos: V3; tilt?: number}; drawer?: number; chairZ?: number; desk?: boolean;
};

export const RoomWorld: React.FC<RoomState> = ({t, cam, gaia, prints = 0, straighten = 0, yarn, yarnLine = 0, timer = 0, hideTimer, phone, drawer = 0, chairZ = -830, desk = true}) => {
  const sit = gaia?.sit ?? 0;
  return (
    <Stage3D cam={cam} bg="#0b120f">
      <Plane w={4400} h={4400} rx={90} px={0.45} layer={0}>
        <FloorWood w={4400} h={4400} pool={{x: 2200, y: 2200 + 250, r: 1300, color: '#ffe4ad', o: 0.55}} />
      </Plane>
      <Plane y={-1100} z={-1500} w={4400} h={2200} px={0.5} layer={1}>
        <WallPanel w={4400} h={2200} />
      </Plane>
      <Plane x={-2200} y={-1100} z={0} w={3000} h={2200} ry={90} px={0.5} layer={1}>
        <WallPanel w={3000} h={2200} />
      </Plane>
      <Plane x={2200} y={-1100} z={0} w={3000} h={2200} ry={-90} px={0.5} layer={1}>
        <WallPanel w={3000} h={2200} />
      </Plane>
      {/* sentiero di impronte + filo rosso dritto (finale) */}
      {(prints > 0 || yarnLine > 0) && (
        <Plane x={CIRCLE[0]} y={-2} z={CIRCLE[2] - 300 * straighten} w={1400} h={1400 + 1600 * straighten} rx={90} px={0.6} layer={1}>
          <FootprintCircle w={1400} h={1400 + 1600 * straighten} r={CIRCLE_R} p={prints} straighten={straighten} />
          {yarnLine > 0 && <YarnLine w={1400} h={1400 + 1600 * straighten} p={yarnLine} />}
        </Plane>
      )}
      {desk && (
        <>
          <Plane x={0} y={-180} z={chairZ} w={440} h={520} anchor="bottom">
            <ChairBack w={440} h={520} />
          </Plane>
          {gaia && gaia.x === undefined && (
            <Card who="gaia" cam={cam} x={0} z={GAIA_Z} y={sit * 85} expr={gaia.expr} look={gaia.look} lookY={gaia.lookY} tilt={gaia.tilt} armL={gaia.armL} armR={gaia.armR} shadow={false} blink={gaia.blink ?? blinkAt(t, 5)} />
          )}
          <Plane x={0} y={-330} z={DESK_Z} w={1000} h={420} rx={90}>
            <DeskTop w={1000} h={420} />
          </Plane>
          <Plane x={0} y={0} z={DESK_Z + 210} w={1000} h={330} anchor="bottom">
            <DeskFront w={1000} h={330} drawer={drawer} />
          </Plane>
          {!hideTimer && (
            <Plane x={300} y={-332} z={DESK_Z + 150} w={220} h={220} anchor="bottom">
              <KitchenTimer w={220} h={220} turn={timer} />
            </Plane>
          )}
          {phone && (
            <Plane x={phone.pos[0]} y={phone.pos[1]} z={phone.pos[2]} w={96} h={180} rx={90 - (phone.tilt ?? 0)}>
              <Phone w={96} h={180} />
            </Plane>
          )}
        </>
      )}
      {yarn && (
        <Plane x={yarn.pos?.[0] ?? -100} y={yarn.pos?.[1] ?? -330} z={yarn.pos?.[2] ?? DESK_Z + 200} w={170} h={170} anchor="bottom" billboard={cam}>
          <YarnBall w={170} h={170} t={t} untangle={yarn.untangle} />
        </Plane>
      )}
      {gaia && gaia.x !== undefined && (
        <Card who="gaia" cam={cam} x={gaia.x} z={gaia.z ?? 0} expr={gaia.expr} walk={gaia.walk} back={gaia.back} look={gaia.look} tilt={gaia.tilt} face={gaia.face} armL={gaia.armL} armR={gaia.armR} />
      )}
      <Plane x={0} y={-760} z={-160} w={1500} h={1520} billboard={cam}>
        <HangingBulb w={1500} h={1520} on={1} t={t} />
      </Plane>
    </Stage3D>
  );
};

/** Primo (e ultimo) fotogramma: Gaia bloccata alla scrivania davanti al gomitolo. */
export const DESK_CAM: Cam3 = lookAt([60, -560, 520], [0, -480, GAIA_Z], 34, -2);

/* ---------------------------------------------------------------- 1 · "IF YOU'RE STUCK ON A HARD PROBLEM…" */
export const SceneDesk: React.FC<{t: number}> = ({t}) => {
  const cam = cam3At(t, [
    [0.2, DESK_CAM],
    [C.fastest, lookAt([20, -540, 260], [0, -490, GAIA_Z], 34, 1), 'sine.inOut'],
    [S.crane + 0.1, lookAt([0, -560, 120], [0, -500, GAIA_Z], 36, 0), 'power2.in'],
  ]);
  const expr: Expr = t >= C.might ? 'sly' : t >= C.hard ? 'worried' : 'annoyed';
  const look = snapAt(t, [[0, -0.5], [C.might, 0]], 0.2);
  return <RoomWorld t={t} cam={cam} gaia={{expr, sit: 1, look, lookY: t < C.might ? 0.6 : 0, tilt: t < C.might ? -4 : 3, blink: t < 1 ? false : undefined}} yarn={{}} phone={{pos: [-110, -333, DESK_Z + 40]}} />;
};

/* ---------------------------------------------------------------- 2 · GRU DALL'ALTO: "…WALKING IN CIRCLES" */
export const SceneCrane: React.FC<{t: number}> = ({t}) => {
  const top = lookAt([0, -2700, CIRCLE[2] + 1], [0, 0, CIRCLE[2]], 46);
  const cam = cam3At(t, [
    [S.crane, lookAt([0, -1500, 1600], [0, -200, CIRCLE[2]], 50)],
    [C.circles1 + 0.2, top, 'power3.out'],
    [S.standUp, {...top, roll: 25}, 'sine.inOut'],
  ]);
  const a0 = -Math.PI / 2;
  const prog = ramp(t, S.crane, S.standUp + 0.3, 'none') * 1.05;
  const a = a0 + prog * Math.PI * 2;
  const [x, , z] = circlePos(a);
  return <RoomWorld t={t} cam={cam} gaia={{expr: 'happy', x, z, walk: t * 9, face: true}} prints={prog} />;
};

/* ---------------------------------------------------------------- 3 · "STAND UP." (dal basso) */
export const SceneStandUp: React.FC<{t: number}> = ({t}) => {
  const cam = cam3At(t, [
    [S.standUp, lookAt([720, -360, -140], [0, -560, GAIA_Z], 48, 7)],
    [S.timer, lookAt([660, -340, -80], [0, -620, GAIA_Z], 44, -4), 'power2.out'],
  ]);
  const up = ramp(t, C.standUp, C.standUp + 0.22, 'back.out(2)');
  return (
    <RoomWorld
      t={t}
      cam={cam}
      gaia={{expr: t >= C.standUp ? 'surprised' : 'annoyed', sit: 1 - up, armL: up * 40, armR: up * 40}}
      chairZ={-830 - up * 220}
      hideTimer
      yarn={{}}
      phone={{pos: [-110, -333, DESK_Z + 40]}}
    />
  );
};

/* ---------------------------------------------------------------- 4 · "WALK FOR FIVE MINUTES." (macro sul timer) */
export const SceneTimer: React.FC<{t: number}> = ({t}) => {
  const cam = cam3At(t, [
    [S.timer, lookAt([470, -600, 690], [300, -440, DESK_Z + 150], 30, -6)],
    [S.phone, lookAt([200, -540, 610], [300, -440, DESK_Z + 150], 28, 4), 'sine.inOut'],
  ]);
  const turn = ramp(t, C.walkFive, C.five + 0.15, 'power2.out');
  return <RoomWorld t={t} cam={cam} gaia={{expr: 'neutral', sit: 0}} timer={turn} yarn={{}} phone={{pos: [-110, -333, DESK_Z + 40]}} />;
};

/* ---------------------------------------------------------------- 5 · "NO PHONE…" (il telefono finisce nel cassetto) */
export const ScenePhone: React.FC<{t: number}> = ({t}) => {
  const cam = cam3At(t, [
    [S.phone, lookAt([260, -1000, 260], [60, -300, DESK_Z + 120], 40, 8)],
    [S.toss, lookAt([180, -820, 420], [40, -250, DESK_Z + 160], 42, 2), 'sine.out'],
  ]);
  const slide = ramp(t, C.noPhone - 0.05, C.phone - 0.02 + 0.2, 'power2.in');
  const fall = ramp(t, C.phone + 0.15, C.phone + 0.38, 'power2.in');
  const drawer = t < C.phone + 0.42 ? ramp(t, C.noPhone - 0.1, C.noPhone + 0.15, 'back.out(2)') : 1 - ramp(t, C.phone + 0.45, C.phone + 0.6, 'power3.in');
  const pos: V3 = [mix(-110, 0, slide), -333 + fall * 200, mix(DESK_Z + 40, DESK_Z + 240, slide)];
  return <RoomWorld t={t} cam={cam} gaia={{expr: 'neutral', sit: 0}} timer={1} yarn={{}} phone={fall < 0.95 ? {pos, tilt: fall * 70} : undefined} drawer={drawer} />;
};

/* ---------------------------------------------------------------- 6 · "…AND DON'T TRY TO SOLVE ANYTHING." (gomitolo lanciato via) */
export const SceneToss: React.FC<{t: number}> = ({t}) => {
  const cam = cam3At(t, [
    [S.toss, lookAt([-260, -620, 700], [0, -560, GAIA_Z], 38, -2)],
    [S.weird, lookAt([200, -600, 560], [0, -560, GAIA_Z], 38, 2), 'sine.inOut'],
  ]);
  const fly = ramp(t, C.dontTry + 0.15, C.solve + 0.3, 'power1.in');
  const yarnPos: V3 = [mix(-100, -900, fly), -330 - Math.sin(fly * Math.PI) * 900 - fly * 300, mix(DESK_Z + 200, -1300, fly)];
  const expr: Expr = t >= C.solve ? 'happy' : 'sly';
  return (
    <RoomWorld
      t={t}
      cam={cam}
      gaia={{expr, sit: 0, armL: t >= C.dontTry && t < C.solve + 0.3 ? 140 * ramp(t, C.dontTry, C.dontTry + 0.15) : 0, tilt: t >= C.solve ? 6 : 0}}
      timer={1}
      yarn={fly < 1 ? {pos: yarnPos} : undefined}
    />
  );
};

/* ---------------------------------------------------------------- 7 · "NOW HERE'S THE WEIRD PART." — DOLLY ZOOM (vertigine) */
export const SceneWeird: React.FC<{t: number}> = ({t}) => {
  const p = ramp(t, C.now, S.study, 'power2.inOut');
  // il viso resta della stessa misura mentre la camera avanza e il campo visivo si apre: lo sfondo si deforma
  const d0 = 1650;
  const d1 = 520;
  const fov0 = 18;
  const f0 = 960 / Math.tan((fov0 * Math.PI) / 360);
  const d = mix(d0, d1, p);
  const fov = (2 * Math.atan(960 / ((f0 * d) / d0)) * 180) / Math.PI;
  const cam: Cam3 = {...lookAt([0, -575, GAIA_Z + d], [0, -575, GAIA_Z], fov), roll: Math.sin(p * Math.PI) * 4};
  return <RoomWorld t={t} cam={cam} gaia={{expr: 'sly', sit: 0, look: 0}} timer={1} />;
};

/* =====================================================================
 * MONDO 2 — LO STUDIO DI STANFORD (seduti vs camminando, tabellone)
 * ===================================================================== */
const SIT_POPS = [C.people + 0.1, C.people + 0.55];
const WALK_POPS = Array.from({length: 16}, (_, i) => C.sixty - 0.05 + i * 0.19);

export const SceneStudy: React.FC<{t: number}> = ({t}) => {
  const cam = cam3At(t, [
    [S.study, lookAt([0, -1500, 700], [0, -1250, -1200], 42)],
    [C.people - 0.1, lookAt([-620, -620, 520], [-650, -520, -400], 40, -3), 'power3.inOut'],
    [C.sixty - 0.15, lookAt([-560, -620, 520], [-650, -520, -400], 40, -2), 'sine.inOut'],
    [C.sixty + 0.2, lookAt([600, -780, 1000], [650, -780, -400], 42, 3), 'power3.inOut'],
    [C.whileWalking - 0.1, lookAt([560, -800, 1150], [650, -800, -400], 44, 1), 'sine.inOut'],
    [C.whileWalking + 0.45, lookAt([0, -860, 2050], [0, -720, -600], 54), 'power3.out'],
    [S.treadmill, lookAt([0, -880, 1900], [0, -740, -600], 54), 'sine.inOut'],
  ]);
  const sitN = SIT_POPS.filter((a) => t >= a).length * 5;
  const walkN = Math.min(16, WALK_POPS.filter((a) => t >= a).length);
  const plus = ramp(t, C.whileWalking + 0.15, C.whileWalking + 0.45, 'back.out(2)');
  const ga = t * 1.6;
  return (
    <Stage3D cam={cam} bg="#0c1418">
      <Plane w={4400} h={4400} rx={90} px={0.45} layer={0}>
        <FloorWood w={4400} h={4400} tone={['#5d6266', '#4a4f53']} pool={{x: 2200, y: 2000, r: 1500, color: '#fff0d2', o: 0.45}} />
      </Plane>
      <Plane y={-1100} z={-1500} w={4400} h={2200} px={0.5} layer={1}>
        <WallPanel w={4400} h={2200} top="#2b4552" bottom="#1b2d36" rail="#47707f" lower="#14232a" />
      </Plane>
      <Plane y={-1250} z={-1490} w={1200} h={760} layer={1}>
        <Scoreboard w={1200} h={760} sit={sitN} walk={walkN} plus={plus} />
      </Plane>
      {/* seduto: Max alla scrivania */}
      <Plane x={-650} y={-180} z={-560} w={400} h={480} anchor="bottom">
        <ChairBack w={400} h={480} />
      </Plane>
      <Card who="max" cam={cam} x={-650} z={-480} y={80} expr={t >= SIT_POPS[0] ? 'neutral' : 'sleepy'} shadow={false} />
      <Plane x={-650} y={-330} z={-300} w={760} h={340} rx={90}>
        <DeskTop w={760} h={340} />
      </Plane>
      <Plane x={-650} y={0} z={-130} w={760} h={330} anchor="bottom">
        <DeskFront w={760} h={330} />
      </Plane>
      <IdeaPops t={t} at={SIT_POPS} x={-650} y={-820} z={-480} cam={cam} />
      {/* camminando: Gaia */}
      <Card who="gaia" cam={cam} x={650 + Math.sin(ga) * 120} z={-400 + Math.cos(ga) * 80} expr={t >= C.creative ? 'excited' : 'happy'} walk={t * 9} />
      <IdeaPops t={t} at={WALK_POPS} x={650} y={-860} z={-400} cam={cam} spread={260} />
      {[-650, 650].map((bx) => (
        <Plane key={bx} x={bx} y={-760} z={-380} w={1300} h={1520} billboard={cam}>
          <HangingBulb w={1300} h={1520} on={1} t={t} color="#fff0d2" glow="#ffdca0" />
        </Plane>
      ))}
    </Stage3D>
  );
};

/* =====================================================================
 * MONDO 3 — TAPIS ROULANT DAVANTI A UN MURO BIANCO (orbita della camera)
 * ===================================================================== */
export const SceneTreadmill: React.FC<{t: number}> = ({t}) => {
  const az = mix(10, 160, ramp(t, S.treadmill, S.objection, 'power2.inOut'));
  const ctr: V3 = [0, -520, 0];
  const cam = lookAt(orbit(ctr, 1650, az, 60 + Math.sin((az * Math.PI) / 180) * 140), [0, -520, 0], 44);
  const back = Math.abs(((az + 180) % 360) - 180) < 90;
  const pops = [C.blank + 0.05, C.blank + 0.3, C.blank + 0.5, C.wallEnd + 0.1, C.wallEnd + 0.35, C.wallEnd + 0.6];
  return (
    <Stage3D cam={cam} bg="#101010">
      <Plane w={4000} h={4000} rx={90} px={0.45} layer={0}>
        <FloorWood w={4000} h={4000} tone={['#4a4a4e', '#3a3a3e']} pool={{x: 2000, y: 2000, r: 1100, color: '#ffffff', o: 0.35}} />
      </Plane>
      {/* il muro bianco, vuoto */}
      <Plane y={-1200} z={-900} w={4000} h={2400} px={0.5} layer={1}>
        <rect width={4000} height={2400} fill="#e7e3da" />
        <rect y={2300} width={4000} height={100} fill="#cfcac0" />
      </Plane>
      <Plane y={-1200} z={1600} w={4000} h={2400} ry={180} px={0.5} layer={1}>
        <WallPanel w={4000} h={2400} top="#2b2f33" bottom="#1d2023" rail="#3d4448" lower="#15181a" />
      </Plane>
      <Plane x={0} y={0} z={0} w={1000} h={900} anchor="bottom" billboard={cam}>
        <Treadmill w={1000} h={900} t={t} />
      </Plane>
      <Card who="gaia" cam={cam} x={0} z={0} y={-110} expr={t >= C.blank ? 'surprised' : 'neutral'} walk={t * 8} back={back} look={0} shadow={false} />
      <IdeaPops t={t} at={pops} x={0} y={-1100} z={0} cam={cam} spread={220} />
      <Plane x={0} y={-800} z={-200} w={1500} h={1600} billboard={cam}>
        <HangingBulb w={1500} h={1600} on={1} t={t} color="#ffffff" glow="#fff3d6" />
      </Plane>
    </Stage3D>
  );
};

/* ---------------------------------------------------------------- 8 · "SOUNDS TOO EASY." (Gaia scettica) */
export const SceneObjection: React.FC<{t: number}> = ({t}) => {
  const cam = cam3At(t, [
    [S.objection, lookAt([0, -575, GAIA_Z + 900], [0, -575, GAIA_Z], 32)],
    [S.darwin, lookAt([0, -575, GAIA_Z + 560], [0, -575, GAIA_Z], 32, -3), 'power2.in'],
  ]);
  return <RoomWorld t={t} cam={cam} gaia={{expr: 'annoyed', sit: 0, look: snapAt(t, [[0, 0.7], [C.easy, 0]], 0.2), tilt: -5}} timer={1} />;
};

/* =====================================================================
 * MONDO 4 — IL GIARDINO DI DARWIN (Down House, "Sandwalk" al crepuscolo)
 * ===================================================================== */
const RING = {x: 0, z: -1300, rx: 1300, rz: 650};
const ringPos = (phi: number): V3 => [RING.x + Math.cos(phi) * RING.rx, 0, RING.z + Math.sin(phi) * RING.rz];
const PILE: V3 = [240, 0, RING.z + RING.rz + 120];
const TREES = (() => {
  const r = rand(123);
  const out: {x: number; z: number; s: number; seed: number; hedge?: boolean}[] = [];
  for (let i = 0; i < 26; i++) {
    const a = r() * Math.PI * 2;
    const inside = r() < 0.4;
    const k = inside ? 0.3 + r() * 0.35 : 1.35 + r() * 0.6;
    const tz = RING.z + Math.sin(a) * RING.rz * k;
    if (tz > RING.z + RING.rz * 0.25 && inside) continue;
    if (!inside && tz > RING.z - RING.rz * 0.6) continue;
    out.push({x: RING.x + Math.cos(a) * RING.rx * k, z: tz, s: 0.8 + r() * 0.6, seed: i + 5, hedge: r() < 0.3});
  }
  // alberi in primo piano per la carrellata (parallasse), lontani dal mucchio di pietre
  [[-1500, 120], [-700, 200], [1500, 80]].forEach(([x, z], i) => out.push({x, z, s: 1.25, seed: 60 + i}));
  return out;
})();

const GardenWorld: React.FC<{t: number; cam: Cam3; darwin: {phi: number; expr: Expr; walk?: number; kick?: number}; pile: number; flying?: {pos: V3; rot: number}[]; topDown?: boolean}> = ({t, cam, darwin, pile, flying = [], topDown}) => {
  const [dx, , dz] = ringPos(darwin.phi);
  const back = false;
  return (
    <Stage3D cam={cam} bg="#0f1834">
      <Plane y={-1600} z={-5200} w={9000} h={3600} px={0.35} layer={0}>
        <DuskSky w={9000} h={3600} />
      </Plane>
      <Plane y={-700} z={-4300} w={2400} h={1400} px={0.6} layer={1}>
        <House w={2400} h={1400} />
      </Plane>
      <Plane z={-1700} w={7000} h={7000} rx={90} px={0.35} layer={0}>
        <GardenGround w={7000} h={7000} ring={{cx: 3500 + RING.x, cy: 3500 + (RING.z + 1700), rx: RING.rx, ry: RING.rz}} />
      </Plane>
      {TREES.map((tr, i) =>
        tr.hedge ? (
          <Plane key={i} x={tr.x} z={tr.z} w={700 * tr.s} h={360 * tr.s} anchor="bottom" billboard={cam} face={topDown}>
            <Hedge w={700 * tr.s} h={360 * tr.s} seed={tr.seed} />
          </Plane>
        ) : (
          <Plane key={i} x={tr.x} z={tr.z} w={700 * tr.s} h={1300 * tr.s} anchor="bottom" billboard={cam} face={topDown}>
            <Tree w={700 * tr.s} h={1300 * tr.s} seed={tr.seed} dark={tr.z > 0 ? 1 : 0} />
          </Plane>
        ),
      )}
      <Plane x={PILE[0]} z={PILE[2]} w={300} h={260} anchor="bottom" billboard={cam} face={topDown}>
        <StonePile w={300} h={260} count={pile} />
      </Plane>
      {flying.map((f, i) => (
        <Plane key={i} x={f.pos[0]} y={f.pos[1]} z={f.pos[2]} w={140} h={140} billboard={cam}>
          <Stone x={70} y={70} s={1.3} seed={i + 2} rot={f.rot} />
        </Plane>
      ))}
      <Plane x={620} z={PILE[2] - 60} w={600} h={1500} anchor="bottom" billboard={cam} face={topDown}>
        <GasLamp w={600} h={1500} t={t} />
      </Plane>
      <Card who="darwin" cam={cam} x={dx} z={dz} expr={darwin.expr} walk={darwin.walk} back={back} armR={darwin.kick ? 0 : 0} face={topDown} />
    </Stage3D>
  );
};

/** Darwin percorre l'anello: angolo φ nel tempo (verso antiorario visto dall'alto). */
const darwinPhi = (t: number) => {
  // giro normale, poi "time-lapse" veloce durante i giri dall'alto
  const base = Math.PI * 0.95 - (t - S.darwin) * 0.32;
  const fast = ramp(t, S.stoneCam, C.count, 'sine.inOut') * Math.PI * 2 * 3;
  return base - fast;
};

export const SceneDarwin: React.FC<{t: number}> = ({t}) => {
  const phi = darwinPhi(t);
  const [dx, , dz] = ringPos(phi);
  const cam = cam3At(t, [
    [S.darwin, lookAt([1000, -760, 700], [-900, -520, -1150], 48, 3)],
    [S.path, lookAt([dx + 300, -560, dz + 1500], [dx, -560, dz], 44, -1), 'sine.inOut'],
  ]);
  return <GardenWorld t={t} cam={cam} darwin={{phi, expr: t >= C.every ? 'happy' : 'neutral', walk: t * 7}} pile={6} />;
};

export const ScenePath: React.FC<{t: number}> = ({t}) => {
  const phi = darwinPhi(t);
  const [dx, , dz] = ringPos(phi);
  // carrellata laterale: la camera segue Darwin a distanza fissa, gli alberi in primo piano scorrono
  const cam = lookAt([dx + 120, -520, dz + 1350], [dx, -560, dz], 40, Math.sin(t) * 1.5);
  return <GardenWorld t={t} cam={cam} darwin={{phi, expr: t >= C.gravel ? 'sly' : 'neutral', walk: t * 7}} pile={6} />;
};

/** Pietra calciata: parabola dal mucchio verso un punto. */
const kicked = (t: number, at: number, to: V3, dur = 0.6): {pos: V3; rot: number} | null => {
  if (t < at || t > at + dur) return null;
  const p = (t - at) / dur;
  return {pos: [mix(PILE[0], to[0], p), -60 - Math.sin(p * Math.PI) * 420 + to[1] * p, mix(PILE[2], to[2], p)], rot: p * 720};
};

export const SceneLaps: React.FC<{t: number}> = ({t}) => {
  const [px, , pz] = PILE;
  const cam = cam3At(t, [
    [S.laps, lookAt([px + 700, -380, pz + 700], [px - 100, -400, pz], 40, 4)],
    [S.stoneCam, lookAt([px + 500, -420, pz + 600], [px - 100, -420, pz], 40, -2), 'sine.inOut'],
  ]);
  const k = kicked(t, C.kicking + 0.12, [px - 1300, 0, pz - 500]);
  return <GardenWorld t={t} cam={cam} darwin={{phi: Math.PI * 0.5 + 0.12, expr: t >= C.kicking ? 'excited' : 'neutral', walk: t >= C.kicking ? undefined : t * 7}} pile={t >= C.kicking + 0.12 ? 5 : 6} flying={k ? [k] : []} />;
};

/** Giri dall'alto in time-lapse (le pietre calano), poi l'ultima pietra calciata dritta in camera. */
export const SceneStoneCam: React.FC<{t: number}> = ({t}) => {
  const lapsLeft = 5 - Math.floor(ramp(t, S.stoneCam, C.count, 'sine.inOut') * 3 * 1.33);
  const top = lookAt([0, -4200, RING.z + 1], [0, 0, RING.z], 44);
  const low: Cam3 = lookAt([PILE[0] - 200, -420, PILE[2] + 1000], [-100, -450, -620], 46);
  const toCam = C.count + 0.1;
  const cam = t < C.count ? cam3At(t, [[S.stoneCam, lookAt([0, -2600, RING.z + 2600], [0, 0, RING.z], 46)], [S.stoneCam + 0.45, top, 'power3.out']]) : low;
  const phi = t < C.count ? darwinPhi(t) : Math.PI * 0.5 + 0.12;
  const k = t >= toCam ? kicked(t, toCam, [low.x, -200, low.z - 40], 0.55) : null;
  return (
    <GardenWorld
      t={t}
      cam={cam}
      topDown={t < C.count}
      darwin={{phi, expr: t >= C.count ? 'sly' : 'happy', walk: t < C.count ? t * 14 : undefined}}
      pile={t >= toCam ? 0 : Math.max(1, lapsLeft)}
      flying={k ? [k] : []}
    />
  );
};

/* =====================================================================
 * MONDO 5 — DENTRO IL CERVELLO (Neuro, insegna al neon, torcia, esplosione di idee, ruota, leva)
 * ===================================================================== */
const BULBS_N = 9;
const BrainWorld: React.FC<{t: number; cam: Cam3; neon: number; light: number; bulbs: number[]; children?: React.ReactNode}> = ({t, cam, neon, light, bulbs, children}) => (
  <Stage3D cam={cam} bg="#1a0610">
    <Plane w={4000} h={4000} rx={90} px={0.45} layer={0}>
      <rect width={4000} height={4000} fill="#3a0f24" />
      <circle cx={2000} cy={2000} r={1400} fill="url(#brainFloor)" />
      <defs>
        <radialGradient id="brainFloor">
          <stop offset="0%" stopColor="#ff9cc8" stopOpacity={0.35 + 0.3 * light} />
          <stop offset="100%" stopColor="#ff9cc8" stopOpacity={0} />
        </radialGradient>
      </defs>
    </Plane>
    <Plane y={-1100} z={-1300} w={4000} h={2200} px={0.5} layer={1}>
      <BrainWall w={4000} h={2200} light={light} />
    </Plane>
    <Plane x={-2000} y={-1100} w={2600} h={2200} ry={90} px={0.5} layer={1}>
      <BrainWall w={2600} h={2200} light={light} />
    </Plane>
    <Plane x={2000} y={-1100} w={2600} h={2200} ry={-90} px={0.5} layer={1}>
      <BrainWall w={2600} h={2200} light={light} />
    </Plane>
    <Plane y={-1330} z={-1290} w={1700} h={360} layer={1}>
      <NeonSign w={1700} h={360} text="DIVERGENT THINKING" on={neon} t={t} />
    </Plane>
    <Plane y={-1700} z={-1250} w={3600} h={300} layer={1}>
      <BulbString w={3600} h={300} levels={bulbs} />
    </Plane>
    {children}
  </Stage3D>
);

const neonOn = (t: number) => (t < C.divergent ? 0 : t < C.divergent + 0.3 ? (Math.floor((t - C.divergent) * 30) % 3 ? 1 : 0.15) : 1);

export const SceneBrain: React.FC<{t: number}> = ({t}) => {
  const cam = cam3At(t, [
    [S.brain, lookAt([0, -1000, 2600], [0, -950, -1300], 54, 6)],
    [C.divergent + 0.2, lookAt([0, -950, 1900], [0, -980, -1300], 50, 0), 'power3.out'],
    [S.beam, lookAt([120, -900, 1650], [0, -950, -1300], 48, -2), 'sine.inOut'],
  ]);
  return (
    <BrainWorld t={t} cam={cam} neon={neonOn(t)} light={0.3} bulbs={Array(BULBS_N).fill(0)}>
      <Card who="neuro" cam={cam} x={0} z={-300} expr={t >= C.divergent ? 'excited' : 'neutral'} look={0} lookY={-0.6} />
    </BrainWorld>
  );
};

export const SceneBeam: React.FC<{t: number}> = ({t}) => {
  // sopra la spalla di Neuro: il fascio cerca, poi si ferma sul bersaglio "1 RIGHT ANSWER"
  const cam = cam3At(t, [
    [S.beam, lookAt([-520, -760, 900], [500, -560, -900], 46, -3)],
    [S.burst, lookAt([-440, -740, 700], [700, -560, -900], 44, 2), 'sine.inOut'],
  ]);
  const sweep = t < C.one ? Math.sin((t - S.beam) * 4.2) * 22 : mix(Math.sin((C.one - S.beam) * 4.2) * 22, 0, ramp(t, C.one, C.one + 0.2));
  const lit = ramp(t, C.one, C.one + 0.15);
  return (
    <BrainWorld t={t} cam={cam} neon={1} light={0.3} bulbs={Array(BULBS_N).fill(0)}>
      <Plane x={700} y={-560} z={-950} w={420} h={480} billboard={cam}>
        <Target w={420} h={480} lit={lit} />
      </Plane>
      <Plane x={360} y={-640} z={-470} w={900} h={420} ry={-38 + sweep}>
        <Beam w={900} h={420} o={0.9} />
      </Plane>
      <Card who="neuro" cam={cam} x={0} z={-300} expr="neutral" back armR={95} />
    </BrainWorld>
  );
};

const BURST = (() => {
  const r = rand(808);
  return Array.from({length: 34}, () => {
    const a = r() * Math.PI * 2;
    const e = (r() - 0.3) * 1.2;
    return {dir: [Math.cos(a) * Math.cos(e), -Math.abs(Math.sin(e)) - 0.3 - r() * 0.6, Math.sin(a) * 0.5 + 0.6 + r() * 0.9] as V3, sp: 900 + r() * 1300, rot: (r() - 0.5) * 80, d: r() * 0.25};
  });
})();

export const SceneBurst: React.FC<{t: number}> = ({t}) => {
  const cam = cam3At(t, [
    [S.burst, lookAt([0, -760, 1200], [0, -700, -300], 46)],
    [C.throwing, lookAt([0, -760, 1150], [0, -700, -300], 46), 'none'],
    [C.dozens + 0.3, lookAt([0, -900, 1500], [0, -800, -300], 50, 3), 'power3.out'],
    [S.wheel, lookAt([0, -950, 1700], [0, -800, -300], 50, 0), 'sine.out'],
  ]);
  const t0 = C.throwing;
  return (
    <BrainWorld t={t} cam={cam} neon={1} light={0.3 + 0.5 * ramp(t, C.dozens, C.dozens + 0.4)} bulbs={Array(BULBS_N).fill(0)}>
      <Card who="neuro" cam={cam} x={0} z={-300} expr={t >= t0 ? 'excited' : 'neutral'} armL={t >= t0 ? 120 : 0} armR={t >= t0 ? 120 : 0} />
      {t >= t0 &&
        BURST.map((b, i) => {
          const tt = Math.max(0, t - t0 - b.d);
          if (tt <= 0) return null;
          const k = 1 - Math.exp(-tt * 2.2);
          const pos: V3 = [b.dir[0] * b.sp * k, -900 + b.dir[1] * b.sp * k * 0.8, -300 + b.dir[2] * b.sp * k];
          return (
            <Plane key={i} x={pos[0]} y={pos[1]} z={pos[2]} w={260} h={260} billboard={cam}>
              <g transform={`translate(130 130) scale(${clamp(tt * 5)})`}>
                <IdeaBulb rot={b.rot * k} />
              </g>
            </Plane>
          );
        })}
    </BrainWorld>
  );
};

const bulbLevels = (t: number, on: number, fadeFrom: number) =>
  Array.from({length: BULBS_N}, (_, i) => {
    const up = ramp(t, on + i * 0.06, on + i * 0.06 + 0.1);
    const down = 1 - 0.75 * ramp(t, fadeFrom + i * 0.25, fadeFrom + 1.6 + i * 0.25);
    return up * down;
  });

export const SceneWheel: React.FC<{t: number}> = ({t}) => {
  const cam = cam3At(t, [
    [S.wheel, lookAt([-900, -700, 1500], [0, -900, -500], 50, -4)],
    [S.sitDown, lookAt([-400, -760, 1700], [80, -950, -500], 52, 2), 'sine.inOut'],
  ]);
  const lever = ramp(t, C.switchOn - 0.1, C.switchOn + 0.12, 'back.out(2)');
  const spin = (t - S.wheel) * 0.9;
  const light = 0.3 + 0.7 * ramp(t, C.switchOn, C.switchOn + 0.6);
  return (
    <BrainWorld t={t} cam={cam} neon={1} light={light} bulbs={bulbLevels(t, C.switchOn, 99)}>
      <Plane x={-150} y={0} z={-550} w={1000} h={1150} anchor="bottom">
        <Wheel w={1000} h={1150} t={t} spin={spin} />
      </Plane>
      <Card who="neuro" cam={cam} x={-150} z={-520} y={-250} s={0.6} expr={t >= C.switchOn ? 'happy' : 'neutral'} walk={t * 10} shadow={false} />
      <Plane x={620} y={0} z={-420} w={420} h={560} anchor="bottom" billboard={cam}>
        <LeverPanel w={420} h={560} p={lever} />
      </Plane>
    </BrainWorld>
  );
};

export const SceneSitDown: React.FC<{t: number}> = ({t}) => {
  const cam = cam3At(t, [
    [S.sitDown, lookAt([350, -850, 1800], [0, -900, -400], 50, 2)],
    [S.forward, lookAt([120, -800, 1350], [0, -820, -400], 48, -1), 'sine.inOut'],
  ]);
  const sat = ramp(t, C.sit, C.sit + 0.25, 'power2.out');
  return (
    <BrainWorld t={t} cam={cam} neon={1} light={1 - 0.45 * ramp(t, C.sit + 0.2, S.forward + 0.5)} bulbs={bulbLevels(t, -10, C.sit + 0.2)}>
      <Card who="neuro" cam={cam} x={0} z={-420} y={sat * 150} expr={t >= C.sit ? 'happy' : 'excited'} walk={t < C.sit ? t * 8 : undefined} shadow={false} />
      <Plane x={0} y={0} z={-340} w={420} h={330} anchor="bottom" opacity={sat}>
        <Stool w={420} h={330} />
      </Plane>
    </BrainWorld>
  );
};

/* ---------------------------------------------------------------- FINALE · "GOING IN CIRCLES IS THE FASTEST WAY FORWARD." */
export const SceneForward: React.FC<{t: number}> = ({t}) => {
  const st = ramp(t, C.fastest2 - 0.1, C.fastest2 + 0.55, 'power2.inOut');
  const top = lookAt([0, -2800, CIRCLE[2] + 1], [0, 0, CIRCLE[2]], 46);
  const cam = cam3At(t, [
    [S.forward, {...top, roll: -30}],
    [C.fastest2, top, 'sine.inOut'],
    [C.forward + 0.1, lookAt([0, -620, CIRCLE[2] + 1700], [0, -450, CIRCLE[2] - 1400], 50), 'power3.inOut'],
    [S.loop + 0.2, lookAt([0, -600, CIRCLE[2] + 1450], [0, -450, CIRCLE[2] - 1400], 50), 'sine.out'],
  ]);
  // prima gira in tondo, poi cammina dritta in avanti lungo il filo
  const a = -Math.PI / 2 + (t - S.forward) * 1.6;
  const [cx, , cz] = circlePos(a);
  const fx = 0;
  const fz = CIRCLE[2] + CIRCLE_R - (t - C.fastest2) * 330;
  const x = mix(cx, fx, st);
  const z = mix(cz, fz, st);
  const topDown = t < C.forward;
  return (
    <RoomWorld
      t={t}
      cam={cam}
      gaia={{expr: 'happy', x, z, walk: t * 9, back: st > 0.5, face: topDown}}
      prints={1}
      straighten={st}
      yarnLine={ramp(t, C.fastest2 + 0.2, C.forward + 0.3, 'power2.out')}
      desk={false}
    />
  );
};

/* ---------------------------------------------------------------- "SO…" → primo fotogramma (loop) */
export const SceneLoop: React.FC<{t: number}> = ({t}) => {
  const cam = cam3At(t, [
    [S.loop - 0.2, lookAt([40, -550, 380], [0, -480, GAIA_Z], 34, -1)],
    [TOTAL, DESK_CAM, 'power2.out'],
  ]);
  // il tempo dell'ambiente arriva a 0 alla fine: l'ultimo fotogramma si salda al primo
  const te = t - TOTAL;
  return <RoomWorld t={te} cam={cam} gaia={{expr: 'annoyed', sit: 1, look: -0.5, lookY: 0.6, tilt: -4, blink: false}} yarn={{}} phone={{pos: [-110, -333, DESK_Z + 40]}} />;
};

export {BookPage, House};
