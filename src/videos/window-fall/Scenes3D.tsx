import React from 'react';
import {Character, Expr, Who} from '../../lib/Character';
import {blinkAt, ramp, rand} from '../../lib/kit';
import {DuskSky} from '../../lib/props3d';
import {Cobbles, EuropeMap, HouseFront, SignPost} from '../../lib/propsMedieval';
import {Cathedral, CastleWallPlane, Domino, HillPlane, Mound, PalaceFacade, RiverGround} from '../../lib/propsPrague';
import {Cam3, Plane, Stage3D, cam3At, lookAt} from '../../lib/Stage3D';
import {mapXY} from '../../lib/propsMedieval';
import {C, S} from './cues';

/* =====================================================================
 * MOMENTI 3D del Short "Window Fall" (palco 3D a teatrino di carta, camera vera):
 *  - la caduta: tre cartonati che volano fuori dalla finestra e cadono lungo il muro, la camera li segue
 *  - il castello di Praga: gru dal fiume sopra la città fino al palazzo e alla cattedrale
 *  - la guerra dei Trent'anni: catena di domino sulla mappa d'Europa, da Praga al "1648"
 * ===================================================================== */

type V3 = [number, number, number];

/** Cartonato di un personaggio centrato (per farlo ruotare mentre cade). */
const Tumbler: React.FC<{who: Who; expr: Expr; cam: Cam3; pos: V3; rot: number; s?: number; t: number; arms?: number; look?: number}> = ({who, expr, cam, pos, rot, s = 0.6, t, arms = 150, look = 0}) => (
  <Plane x={pos[0]} y={pos[1]} z={pos[2]} w={520} h={720} rz={rot} billboard={cam}>
    <g transform={`translate(260 ${360 + 300 * s}) scale(${s})`}>
      <Character who={who} expr={expr} armL={arms} armR={arms} look={look} blink={blinkAt(t, 3)} />
    </g>
  </Plane>
);

/* =====================================================================
 * 2 · "…THREE MEN WERE THROWN OUT OF A CASTLE WINDOW…" (caduta lungo il muro)
 * ===================================================================== */
const WIN_Y = -1950;
const G = 1154; // px/s² (21 m in ~1,8 s)
const MEN: Who[] = ['regent', 'regent2', 'secretary'];

export const SceneFall: React.FC<{t: number}> = ({t}) => {
  const cam = cam3At(t, [
    [S.fall, lookAt([520, -1760, 1500], [0, -1950, 0], 50, -3)],
    [C.thrown, lookAt([560, -1720, 1550], [0, -1900, 50], 50, -2), 'sine.inOut'],
    [C.windowEnd, lookAt([640, -1250, 1650], [0, -1150, 200], 50, 2), 'power1.inOut'],
    [S.survived, lookAt([700, -560, 1750], [0, -220, 300], 52, 4), 'power2.in'],
  ]);
  return (
    <Stage3D cam={cam} bg="#141c3a">
      <Plane y={-1600} z={-3500} w={10000} h={5200} px={0.25} layer={0}>
        <DuskSky w={10000} h={5200} />
      </Plane>
      <Plane z={500} w={5000} h={5000} rx={90} px={0.3} layer={0}>
        <Cobbles w={5000} h={5000} pool={{x: 2500, y: 2500 - 150, r: 900}} />
      </Plane>
      <Plane y={-1400} z={0} w={2400} h={2800} px={0.5} layer={1}>
        <CastleWallPlane w={2400} h={2800} wx={1200} wy={2800 + WIN_Y} />
      </Plane>
      <Plane x={0} y={0} z={340} w={900} h={400} anchor="bottom" billboard={cam}>
        <Mound x={450} y={392} w={820} h={330} />
      </Plane>
      {/* il nobile si affaccia */}
      {t >= C.thrown - 0.1 && (
        <Plane x={40} y={WIN_Y + 30} z={20} w={420} h={420} billboard={cam}>
          <g transform="translate(210 430) scale(0.45)">
            <Character who="noble" expr="sly" look={0} lookY={0.7} />
          </g>
        </Plane>
      )}
      {MEN.map((who, i) => {
        const t0 = C.thrown + i * 0.18;
        const dt = Math.max(0, t - t0);
        const x0 = (i - 1) * 80;
        const y = Math.min(-80, WIN_Y + 60 + 0.5 * G * dt * dt);
        const pos: V3 = [x0 + (i - 1) * 120 * dt, y, 40 + 260 * dt];
        const rot = dt * 260 * (i % 2 ? 1 : -1);
        return <Tumbler key={who} who={who} expr={dt > 0 ? 'surprised' : 'worried'} cam={cam} pos={pos} rot={rot} s={0.55} t={t + i} arms={dt > 0 ? 160 : 20} look={dt > 0 ? 0 : 0.5} />;
      })}
    </Stage3D>
  );
};

/* =====================================================================
 * 4 · "THIS WAS PRAGUE CASTLE." (gru dal fiume al castello)
 * ===================================================================== */
const HOUSES = (() => {
  const r = rand(61);
  const out: {x: number; z: number; s: number; seed: number}[] = [];
  for (let row = 0; row < 2; row++) {
    for (let k = 0; k < 11; k++) out.push({x: -2600 + k * 500 + r() * 120, z: 500 - row * 420 - r() * 80, s: 0.75 + r() * 0.35, seed: k + row * 11});
  }
  return out;
})();

export const SceneCastle: React.FC<{t: number}> = ({t}) => {
  const cam = cam3At(t, [
    [S.castle, lookAt([-330, -330, 2750], [-420, -250, 1900], 50, -2)],
    [C.prague + 0.1, lookAt([-120, -620, 2450], [0, -1350, -1200], 48, 1), 'power2.inOut'],
    [S.nobles, lookAt([120, -1250, 1100], [0, -1500, -1300], 46, 3), 'sine.inOut'],
  ]);
  return (
    <Stage3D cam={cam} bg="#141c3a">
      <Plane y={-2400} z={-6000} w={14000} h={6000} px={0.22} layer={0}>
        <DuskSky w={14000} h={6000} />
      </Plane>
      <Plane w={8000} h={8000} rx={90} px={0.25} layer={0}>
        <RiverGround w={8000} h={8000} riverY={4800} riverH={520} />
      </Plane>
      <Plane x={200} y={-950} z={-1550} w={1000} h={1800} anchor="bottom" layer={1} px={0.6}>
        <Cathedral w={1000} h={1800} />
      </Plane>
      <Plane x={-200} y={-900} z={-1250} w={2600} h={800} anchor="bottom" layer={1} px={0.6}>
        <PalaceFacade w={2600} h={800} />
      </Plane>
      <Plane x={0} y={0} z={-900} w={5200} h={1100} anchor="bottom" layer={1} px={0.5}>
        <HillPlane w={5200} h={1100} />
      </Plane>
      {HOUSES.map((h, i) => (
        <Plane key={i} x={h.x} y={0} z={h.z} w={420 * h.s} h={560 * h.s} anchor="bottom" px={0.6}>
          <HouseFront w={420 * h.s} h={560 * h.s} seed={h.seed} />
        </Plane>
      ))}
      <Plane x={-450} y={0} z={1900} w={700} h={480} anchor="bottom" billboard={cam}>
        <g transform="translate(200 470)">
          <SignPost text="PRAGUE" dir={1} swing={Math.sin(t * 1.5) * 2} />
        </g>
      </Plane>
    </Stage3D>
  );
};

/* =====================================================================
 * 12 · "BUT THAT FALL HELPED KICK OFF THE THIRTY YEARS' WAR," (catena di domino sulla mappa)
 * ===================================================================== */
const MAPW = 6000;
const MAPZ = -1500;
const [pmx, pmy] = mapXY(14.4, 50.1);
const PRAGUE: [number, number] = [MAPW * 0.04 + pmx * 0.92 * (MAPW / 1000) - MAPW / 2, MAPW * 0.08 + pmy * 0.88 * (MAPW / 1000) - MAPW / 2 + MAPZ];
const N = 14;
const STEP = 230;
const ICONS: ('swords' | 'cannon' | 'helmet' | 'flag' | 'skull')[] = ['swords', 'cannon', 'helmet', 'flag', 'skull'];
const DOMS = Array.from({length: N}, (_, i) => {
  const z = PRAGUE[1] - i * STEP;
  const x = PRAGUE[0] + 420 * Math.sin(i * 0.38);
  const dx = 420 * 0.38 * Math.cos(i * 0.38);
  const dz = -STEP;
  const ry = (Math.atan2(-dx, -dz) * 180) / Math.PI;
  const big = i === N - 1;
  return {x, z, ry, big, w: big ? 380 : 230, h: big ? 640 : 400};
});
const fallAt = (i: number) => (i === N - 1 ? C.war - 0.22 : C.kick + i * 0.1);

export const SceneDomino: React.FC<{t: number}> = ({t}) => {
  const k = Math.max(0, Math.min(N - 1, (t - C.kick) / 0.1));
  const zw = PRAGUE[1] - k * STEP;
  const xw = PRAGUE[0] + 420 * Math.sin(k * 0.38);
  const end = ramp(t, C.war - 0.55, C.war + 0.2, 'sine.inOut');
  const cam =
    t < C.kick
      ? cam3At(t, [
          [S.domino, lookAt([PRAGUE[0] + 420, -520, PRAGUE[1] + 1200], [PRAGUE[0], -180, PRAGUE[1] - 300], 46, -3)],
          [C.kick, lookAt([PRAGUE[0] + 360, -460, PRAGUE[1] + 900], [PRAGUE[0], -160, PRAGUE[1] - 300], 46, -1), 'sine.inOut'],
        ])
      : lookAt([xw + 360 - end * 210, -460 - end * 900, zw + 900 - end * 350], [xw, -160 + end * 160, zw - 300 - end * 60], 46 + end * 4, -1 + end * 4);
  return (
    <Stage3D cam={cam} bg="#2a1a10">
      <Plane z={MAPZ} w={MAPW} h={MAPW} rx={90} px={0.3} layer={0}>
        <EuropeMap w={MAPW} h={MAPW} />
      </Plane>
      {DOMS.map((d, i) => {
        const p = ramp(t, fallAt(i), fallAt(i) + (d.big ? 0.3 : 0.2), 'power2.in');
        return (
          <Plane key={i} x={d.x} y={0} z={d.z} w={d.w} h={d.h} anchor="bottom" ry={d.ry} rx={p * 80}>
            <Domino w={d.w} h={d.h} label={i === 0 ? '1618' : d.big ? '1648' : ''} icon={i === 0 ? 'window' : d.big ? 'swords' : ICONS[i % ICONS.length]} big={d.big} />
          </Plane>
        );
      })}
    </Stage3D>
  );
};
