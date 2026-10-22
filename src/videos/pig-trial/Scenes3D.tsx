import React from 'react';
import {Cat, Pig, PigExpr} from '../../lib/Animals';
import {Character, Expr, Who} from '../../lib/Character';
import {blinkAt, clamp, ramp, rand} from '../../lib/kit';
import {DuskSky, FloorWood} from '../../lib/props3d';
import {Candle, ClothBanner, Cobbles, Dock, HouseFront, JudgeBench, LanternSprite, Platform, RoadGround, StoneWall, Torch} from '../../lib/propsMedieval';
import {Cam3, Plane, Stage3D, cam3At, lookAt, orbit} from '../../lib/Stage3D';
import {C, S} from './cues';

/* =====================================================================
 * MOMENTI 3D del Short "The Pig on Trial" (palco 3D a teatrino di carta, camera vera):
 *  - aula del tribunale: volo sopra il banco degli imputati fino al giudice ("put on trial") e orbita ("turns out")
 *  - piazza: gru che sale e rivela la folla attorno al palco ("a crowd came to watch")
 *  - strada piena di gatti: carrellata bassa all'altezza di un ratto ("the road was full of cats")
 * ===================================================================== */

type V3 = [number, number, number];

/** Ombra morbida a terra. */
const Blob: React.FC<{x: number; z: number; w: number}> = ({x, z, w}) => (
  <Plane x={x} y={-1} z={z} w={w} h={w} rx={90} px={0.5} layer={1}>
    <defs>
      <radialGradient id="blob3">
        <stop offset="0%" stopColor="#000" stopOpacity={0.55} />
        <stop offset="100%" stopColor="#000" stopOpacity={0} />
      </radialGradient>
    </defs>
    <ellipse cx={w / 2} cy={w / 2} rx={w * 0.42} ry={w * 0.28} fill="url(#blob3)" />
  </Plane>
);

/** Cartonato di un personaggio (billboard). */
const Card: React.FC<{who: Who; expr: Expr; cam: Cam3; x: number; z: number; y?: number; s?: number; look?: number; lookY?: number; tilt?: number; t: number; seed?: number; shadow?: boolean}> = ({
  who, expr, cam, x, z, y = 0, s = 0.95, look, lookY, tilt = 0, t, seed = 1, shadow = true,
}) => (
  <>
    {shadow && y === 0 && <Blob x={x} z={z} w={380} />}
    <Plane x={x} y={y} z={z} w={780} h={1000} anchor="bottom" billboard={cam}>
      <g transform={`translate(390 1000) scale(${s})`}>
        <Character who={who} expr={expr} look={look} lookY={lookY} tilt={tilt + Math.sin(t * 1.3 + seed) * 2} blink={blinkAt(t, seed)} />
      </g>
    </Plane>
  </>
);

/** Cartonato del maiale (billboard, di profilo). */
const PigCard: React.FC<{cam: Cam3; x: number; y?: number; z: number; s?: number; expr: PigExpr; clothes?: number; look?: number; sweat?: boolean; shadow?: boolean}> = ({cam, x, y = 0, z, s = 1, expr, clothes, look, sweat, shadow = true}) => (
  <>
    {shadow && <Blob x={x} z={z} w={460} />}
    <Plane x={x} y={y} z={z} w={680} h={480} anchor="bottom" billboard={cam}>
      <g transform={`translate(330 470) scale(${s})`}>
        <Pig expr={expr} clothes={clothes} look={look} sweat={sweat} />
      </g>
    </Plane>
  </>
);

/* =====================================================================
 * AULA DEL TRIBUNALE 3D
 * ===================================================================== */
const DOCK: V3 = [-100, 0, 160];
const JUDGE_Z = -1050;
const GALLERY: {x: number; z: number; expr: Expr; look: number}[] = [
  {x: -1150, z: -500, expr: 'annoyed', look: 0.8},
  {x: -1250, z: 150, expr: 'surprised', look: 0.8},
  {x: -1100, z: 750, expr: 'sly', look: 0.6},
  {x: 1150, z: -450, expr: 'worried', look: -0.8},
  {x: 1250, z: 200, expr: 'annoyed', look: -0.8},
  {x: 1100, z: 800, expr: 'surprised', look: -0.6},
];

const CourtWorld3D: React.FC<{t: number; cam: Cam3; pig: {expr: PigExpr; look?: number}; judge: Expr}> = ({t, cam, pig, judge}) => (
  <Stage3D cam={cam} bg="#120c08">
    <Plane z={-300} w={3600} h={3600} rx={90} px={0.4} layer={0}>
      <FloorWood w={3600} h={3600} pool={{x: 1800 + DOCK[0], y: 1800 + DOCK[2] + 300, r: 1100, color: '#ffd890', o: 0.6}} />
    </Plane>
    <Plane y={-1100} z={-1500} w={3600} h={2200} px={0.5} layer={1}>
      <StoneWall w={3600} h={2200} />
    </Plane>
    <Plane x={-1800} y={-1100} z={-300} w={3600} h={2200} ry={90} px={0.5} layer={1}>
      <StoneWall w={3600} h={2200} seed={4} />
    </Plane>
    <Plane x={1800} y={-1100} z={-300} w={3600} h={2200} ry={-90} px={0.5} layer={1}>
      <StoneWall w={3600} h={2200} seed={7} />
    </Plane>
    {[-760, 760].map((x, i) => (
      <Plane key={x} x={x} y={-1350} z={-1490} w={340} h={520} layer={1}>
        <g transform="translate(20 24)">
          <ClothBanner w={300} h={480} text="LEX" t={t + i} />
        </g>
      </Plane>
    ))}
    {/* giudice in alto dietro il banco */}
    <Card who="judge" expr={judge} cam={cam} x={0} y={-300} z={JUDGE_Z} s={1.0} look={0} lookY={0.6} t={t} seed={3} shadow={false} />
    <Plane x={0} y={0} z={-900} w={1100} h={560} anchor="bottom" layer={2}>
      <JudgeBench w={1100} h={560} />
    </Plane>
    {[-420, 420].map((x, i) => (
      <Plane key={x} x={x} y={-560} z={-880} w={160} h={200} anchor="bottom" billboard={cam}>
        <Candle x={80} y={190} t={t + i} s={1.4} />
      </Plane>
    ))}
    {/* banco degli imputati con il maiale */}
    <PigCard cam={cam} x={DOCK[0]} y={-230} z={DOCK[2] - 40} expr={pig.expr} look={pig.look} sweat shadow={false} />
    <Plane x={DOCK[0]} y={0} z={DOCK[2] + 150} w={700} h={380} anchor="bottom">
      <Dock w={700} h={380} />
    </Plane>
    <Plane x={DOCK[0] - 350} y={0} z={DOCK[2]} w={300} h={380} ry={90} anchor="bottom">
      <Dock w={300} h={380} />
    </Plane>
    <Plane x={DOCK[0] + 350} y={0} z={DOCK[2]} w={300} h={380} ry={-90} anchor="bottom">
      <Dock w={300} h={380} />
    </Plane>
    <Plane x={DOCK[0]} y={-1450} z={DOCK[2]} w={340} h={760} billboard={cam}>
      <LanternSprite w={340} h={760} t={t} />
    </Plane>
    {GALLERY.map((g, i) => (
      <Card key={i} who="villager" expr={g.expr} cam={cam} x={g.x} z={g.z} s={0.9} look={g.look} t={t} seed={i + 5} />
    ))}
  </Stage3D>
);

/* ---------------------------------------------------------------- 3 · "PUT ON TRIAL…" (volo sopra il maiale fino al giudice) */
export const SceneTrial: React.FC<{t: number}> = ({t}) => {
  const cam = cam3At(t, [
    [S.trial, lookAt([DOCK[0] + 80, -540, 1650], [-60, -360, -400], 50, -3)],
    [C.trial, lookAt([DOCK[0] + 60, -580, 1450], [-50, -400, -400], 49, -2), 'sine.inOut'],
    [S.gavel, lookAt([0, -860, -280], [0, -900, JUDGE_Z], 42, 4), 'power3.in'],
  ]);
  return <CourtWorld3D t={t} cam={cam} pig={{expr: 'worried', look: 0.6}} judge="annoyed" />;
};

/* ---------------------------------------------------------------- 26 · "TURNS OUT, BACK THEN," (orbita attorno al banco degli imputati) */
export const SceneTurns: React.FC<{t: number}> = ({t}) => {
  const center: V3 = [DOCK[0], -440, DOCK[2]];
  const az = 38 - ramp(t, S.turns, S.grilled, 'sine.inOut') * 70;
  const pos = orbit(center, 1550 - ramp(t, S.turns, S.grilled) * 250, az, 360);
  const cam = lookAt(pos, [DOCK[0], -330, DOCK[2]], 46, Math.sin(t * 1.2) * 1.5);
  return <CourtWorld3D t={t} cam={cam} pig={{expr: 'worried', look: t >= C.backThen ? 1 : -0.4}} judge="sly" />;
};

/* =====================================================================
 * PIAZZA 3D: palco al centro, case a graticcio tutt'attorno, folla, torce
 * ===================================================================== */
const HOUSES = Array.from({length: 11}, (_, i) => {
  const a = -165 + i * 33;
  return {a, x: Math.sin((a * Math.PI) / 180) * 2100, z: Math.cos((a * Math.PI) / 180) * 2100, seed: i};
});
const CROWD = (() => {
  const r = rand(23);
  const out: {x: number; z: number; expr: Expr; s: number; seed: number}[] = [];
  const exprs: Expr[] = ['surprised', 'happy', 'excited', 'sly', 'annoyed', 'worried'];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 + r() * 0.15;
    const rr = 820 + (i % 2) * 330 + r() * 80;
    const deg = (((a * 180) / Math.PI + 540) % 360) - 180;
    if (deg > -42 && deg < 48) continue; // corridoio libero davanti alla camera (la gru parte vicino al maiale)
    out.push({x: Math.sin(a) * rr, z: Math.cos(a) * rr * 0.9, expr: exprs[i % exprs.length], s: 0.82 + r() * 0.12, seed: i + 30});
  }
  return out;
})();

const SquareWorld3D: React.FC<{t: number; cam: Cam3}> = ({t, cam}) => (
  <Stage3D cam={cam} bg="#0f1834">
    <Plane y={-1600} z={-5200} w={9000} h={3600} px={0.35} layer={0}>
      <DuskSky w={9000} h={3600} />
    </Plane>
    <Plane w={6000} h={6000} rx={90} px={0.3} layer={0}>
      <Cobbles w={6000} h={6000} pool={{x: 3000, y: 3000, r: 1500}} />
    </Plane>
    {HOUSES.map((h) => (
      <Plane key={h.seed} x={h.x} y={0} z={h.z} w={900} h={1250} ry={h.a + 180} anchor="bottom" layer={1} px={0.6}>
        <HouseFront w={900} h={1250} seed={h.seed} />
      </Plane>
    ))}
    {/* palco */}
    <Plane x={0} y={-300} z={0} w={1000} h={700} rx={90} layer={1} depthBias={-20}>
      <FloorWood w={1000} h={700} tone={['#7a4d30', '#5a3722']} />
    </Plane>
    <Plane x={0} y={0} z={350} w={1000} h={300} anchor="bottom">
      <Platform w={1000} h={300} />
    </Plane>
    <Plane x={-500} y={0} z={0} w={700} h={300} ry={90} anchor="bottom">
      <Platform w={700} h={300} />
    </Plane>
    <Plane x={500} y={0} z={0} w={700} h={300} ry={-90} anchor="bottom">
      <Platform w={700} h={300} />
    </Plane>
    {[[-460, -300], [460, -300], [-460, 300], [460, 300]].map(([x, z], i) => (
      <Plane key={i} x={x} y={-300} z={z} w={170} h={560} anchor="bottom" billboard={cam}>
        <Torch w={170} h={560} t={t} seed={i} />
      </Plane>
    ))}
    <PigCard cam={cam} x={0} y={-300} z={0} expr="happy" clothes={3} look={0.4} shadow={false} />
    {CROWD.map((c, i) => (
      <Card key={i} who="villager" expr={c.expr} cam={cam} x={c.x} z={c.z} s={c.s} look={clamp(-c.x / 600, -1, 1)} lookY={-0.3} t={t * 1.4} seed={c.seed} />
    ))}
  </Stage3D>
);

/* ---------------------------------------------------------------- 13 · "…AND A CROWD CAME TO WATCH." (gru che sale e gira) */
export const SceneCrowd: React.FC<{t: number}> = ({t}) => {
  const cam = cam3At(t, [
    [S.crowd, lookAt([380, -600, 950], [60, -480, 0], 46, -2)],
    [C.crowd + 0.25, lookAt([-200, -1200, 1550], [0, -420, 0], 50, 2), 'power2.inOut'],
    [S.joke, lookAt([-700, -1650, 1750], [0, -360, 0], 52, 4), 'sine.out'],
  ]);
  return <SquareWorld3D t={t} cam={cam} />;
};

/* =====================================================================
 * STRADA PIENA DI GATTI (3D): carrellata bassa all'altezza di un ratto
 * ===================================================================== */
const CATS = (() => {
  const r = rand(91);
  const colors = ['#e08a3c', '#3b3b44', '#9a9aa6', '#f1ece2', '#b5773a', '#5a4a3a'];
  const out: {x: number; z: number; color: string; s: number; ph: number}[] = [];
  for (let k = 0; k < 12; k++) {
    for (const side of [-1, 1]) {
      out.push({x: side * (250 + r() * 110), z: 350 - k * 380 - r() * 120, color: colors[Math.floor(r() * colors.length)], s: 1.25 + r() * 0.3, ph: r() * 6});
    }
    if (k >= 3 && k % 2 === 1) out.push({x: (r() - 0.5) * 160, z: 350 - k * 380 - 190, color: colors[Math.floor(r() * colors.length)], s: 1.3 + r() * 0.2, ph: r() * 6});
  }
  return out;
})();

export const SceneCats: React.FC<{t: number}> = ({t}) => {
  const stop = C.cats - 0.04;
  const travel = ramp(t, S.cats, stop, 'sine.in');
  const z = 1500 - travel * 1250;
  const jolt = t >= stop ? Math.exp(-(t - stop) * 6) * Math.sin((t - stop) * 30) * 3 : 0;
  const push = ramp(t, stop, S.insects, 'power2.out');
  const cam = lookAt([0, -110 - push * 40, z - push * 120], [0, -190 - push * 30, -3200], 50 - push * 6, jolt + Math.sin(t * 2) * 1);
  const glare = ramp(t, C.cats - 0.05, C.cats + 0.12);
  return (
    <Stage3D cam={cam} bg="#0f1834">
      <Plane y={-1800} z={-6500} w={10000} h={4000} px={0.3} layer={0}>
        <DuskSky w={10000} h={4000} />
      </Plane>
      {[-1800, -700, 600, 1700].map((x, i) => (
        <Plane key={x} x={x} y={0} z={-5200} w={1200} h={1500} anchor="bottom" layer={1} px={0.5}>
          <HouseFront w={1200} h={1500} seed={i + 3} />
        </Plane>
      ))}
      <Plane z={-2700} w={4000} h={9000} rx={90} px={0.3} layer={0}>
        <RoadGround w={4000} h={9000} road={720} />
      </Plane>
      {CATS.map((c, i) => {
        const look = t >= C.cats - 0.05 ? -Math.sign(c.x) * Math.min(1, Math.abs(c.x) / 120) : Math.sin(t * 0.8 + c.ph);
        return (
          <Plane key={i} x={c.x} y={0} z={c.z} w={480} h={480} anchor="bottom" billboard={cam}>
            <defs>
              <radialGradient id="catGlow">
                <stop offset="0%" stopColor="#fff36a" stopOpacity={0.95} />
                <stop offset="100%" stopColor="#ffd400" stopOpacity={0} />
              </radialGradient>
            </defs>
            <g transform={`translate(240 462) scale(${c.s})`}>
              <Cat color={c.color} look={look} blink={glare === 0 && blinkAt(t, i + 2, 2.4)} tail={Math.sin(t * 2 + c.ph)} />
              {glare > 0 && (
                <g opacity={glare}>
                  <circle cx={-28 + look * 5} cy={-192} r={30} fill="url(#catGlow)" />
                  <circle cx={28 + look * 5} cy={-192} r={30} fill="url(#catGlow)" />
                </g>
              )}
            </g>
          </Plane>
        );
      })}
    </Stage3D>
  );
};
