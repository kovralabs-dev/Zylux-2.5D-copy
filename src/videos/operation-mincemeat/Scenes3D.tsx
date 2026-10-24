import React from 'react';
import {Character, Who} from '../../lib/Character';
import {FONT_HAND, FONT_PRINT, FONT_STENCIL} from '../../lib/fonts';
import {WIDE, blinkAt, clamp, mix, ramp, rand} from '../../lib/kit';
import {Blast, FlagPin, FloatingBody, LAMP, LandingCraft, MAP_H, MAP_W, MapArrow, Paint, ShipToken, SoldierToken, Submarine, TankToken, WarMap, mxy} from '../../lib/propsWW2';
import {Cam3, Plane, Stage3D, cam3At, lookAt} from '../../lib/Stage3D';
import {PlaneIcon, SpyIcon} from './bits';
import {C, S} from './cues';

/* =====================================================================
 * MOMENTI 3D del video lungo (palco 3D a teatrino di carta, camera vera):
 *  - il tavolo operativo con la mappa del Mediterraneo (Nord Africa → Sicilia, il piano, la Panzer division, Kursk…)
 *  - il mare: il sottomarino HMS Seraph che parte, riemerge davanti a Huelva e si immerge
 *  - lo sbarco in Sicilia (flotta, mezzi da sbarco, esplosioni)
 * ===================================================================== */

type V3 = [number, number, number];
/** Punto a distanza d davanti alla camera (sul piano orizzontale): per cieli e orizzonti "all'infinito". */
const ahead = (cam: Cam3, d: number): [number, number] => {
  const a = ((cam.yaw ?? 0) * Math.PI) / 180;
  return [cam.x - Math.sin(a) * d, cam.z - Math.cos(a) * d];
};
const SIZE = {w: WIDE.w, h: WIDE.h};

/* ---------------------------------------------------------------- TAVOLO OPERATIVO */
const MW = 4000;
const MH = (MW * MAP_H) / MAP_W;
const K = MW / MAP_W;
/** Punto della mappa (lon, lat) nel mondo 3D (piano del tavolo y = 0). */
export const g3 = (lon: number, lat: number, y = 0): V3 => {
  const [u, v] = mxy(lon, lat);
  return [u * K - MW / 2, y, v * K - MH / 2];
};
/** Punto della mappa nelle coordinate 1000×766 (per le frecce disegnate sulla mappa). */
const m2 = (lon: number, lat: number) => mxy(lon, lat);

/** Pedina in piedi sulla mappa (sempre rivolta alla camera). */
export const Token: React.FC<{cam: Cam3; at: V3; w?: number; h?: number; s?: number; p?: number; children: React.ReactNode; lift?: number; face?: boolean}> = ({cam, at, w = 260, h = 260, s = 1, p = 1, children, lift = 0, face = false}) => {
  if (p <= 0) return null;
  const k = ramp(p, 0, 1, 'back.out(2.2)');
  return (
    <Plane x={at[0]} y={at[1] - lift} z={at[2]} w={w * s} h={h * s} anchor="bottom" billboard={cam} face={face}>
      <g transform={`translate(${(w * s) / 2} ${h * s}) scale(${s * k})`}>{children}</g>
    </Plane>
  );
};

export const MapTable3D: React.FC<{
  cam: Cam3; t: number; id: string; glow?: Record<string, number>; overlay?: React.ReactNode; children?: React.ReactNode; pool?: V3; dim?: number; bg?: string;
}> = ({cam, t, id, glow, overlay, children, pool, dim = 0, bg = '#0d0a08'}) => {
  const [pu, pv] = pool ? [(pool[0] + MW / 2) / K, (pool[2] + MH / 2) / K] : [500, 380];
  return (
    <Stage3D cam={cam} bg={bg} size={SIZE}>
      {/* bordo del tavolo */}
      <Plane y={8} w={MW + 500} h={MH + 500} rx={90} layer={0} px={0.25}>
        <rect width={MW + 500} height={MH + 500} fill="#3a2416" />
        <rect x={60} y={60} width={MW + 380} height={MH + 380} fill="#4e321f" stroke="#2a1a10" strokeWidth={30} />
      </Plane>
      <Plane w={MW} h={MH} rx={90} layer={0} px={0.5}>
        <g transform={`scale(${K})`}>
          <WarMap id={id} glow={glow} dim={dim} />
          <defs>
            <radialGradient id={`${id}pool`} cx={pu / MAP_W} cy={pv / MAP_H} r="0.6">
              <stop offset="0%" stopColor={LAMP} stopOpacity={0.22} />
              <stop offset="60%" stopColor="#000" stopOpacity={0.05} />
              <stop offset="100%" stopColor="#000" stopOpacity={0.6} />
            </radialGradient>
          </defs>
          <rect width={MAP_W} height={MAP_H} fill={`url(#${id}pool)`} style={{mixBlendMode: 'multiply'}} />
        </g>
      </Plane>
      {overlay && (
        <Plane y={-2} w={MW} h={MH} rx={90} layer={1} px={0.5}>
          <g transform={`scale(${K})`}>{overlay}</g>
        </Plane>
      )}
      {children}
    </Stage3D>
  );
};

/* ---------------------------------------------------------------- 1 · "EARLY 1943… SICILY… LIKE A STEPPING STONE." */
const FLAG_UK = '#b02a2a';
const FLAG_US = '#3f6a3a';
export const SceneMap1: React.FC<{t: number}> = ({t}) => {
  const tun = g3(9.6, 35.2);
  const sic = g3(14.1, 37.5);
  const cal = g3(16.2, 39.0);
  const cam = cam3At(t, [
    [S.map1, lookAt([tun[0] - 200, -900, tun[2] + 1100], [tun[0] + 120, 0, tun[2] - 50], 40, -4)],
    [C.africa0 + 0.6, lookAt([tun[0] + 150, -1050, tun[2] + 1150], [tun[0] + 200, 0, tun[2] - 120], 42, -2), 'sine.inOut'],
    [C.sicily0 - 0.15, lookAt([sic[0] - 150, -1150, sic[2] + 1050], [sic[0], 0, sic[2] + 40], 40, 2), 'power2.inOut'],
    [C.island0 + 0.3, lookAt([sic[0] - 260, -1450, sic[2] + 1500], [sic[0] + 40, 0, sic[2] + 120], 44, 3), 'sine.inOut'],
    [S.problem, lookAt([sic[0] + 220, -1150, sic[2] + 1250], [sic[0] + 140, 0, sic[2] + 10], 42, -1), 'sine.inOut'],
  ]);
  const win = ramp(t, C.allies0, C.africa0 + 1.2, 'power2.inOut');
  const glowS = ramp(t, C.sicily0 - 0.1, C.sicily0 + 0.4);
  const stones = [g3(11.3, 36.9), g3(12.6, 37.2), sic, g3(15.0, 38.4), cal];
  const flags: {at: V3; c: string; l: string; d: number}[] = [
    {at: g3(10.1, 36.6), c: FLAG_UK, l: 'UK', d: 0},
    {at: g3(8.6, 35.5), c: FLAG_US, l: 'US', d: 0.25},
    {at: g3(11.2, 33.9), c: FLAG_UK, l: 'UK', d: 0.5},
    {at: g3(3.0, 36.4), c: FLAG_US, l: 'US', d: 0.75},
    {at: g3(20.0, 31.6), c: FLAG_UK, l: 'UK', d: 1.0},
  ];
  return (
    <MapTable3D
      cam={cam}
      t={t}
      id="map1"
      glow={{sicily: glowS}}
      pool={sic}
      overlay={
        <g>
          <MapArrow pts={[m2(28, 30.8), m2(23, 32), m2(18.5, 31.2), m2(13.5, 32.6), m2(11.2, 33.6)]} p={win} color={FLAG_UK} w={6} />
          <MapArrow pts={[m2(-1, 35.2), m2(3.5, 36.2), m2(7.5, 36.1), m2(8.8, 35.6)]} p={win} color={FLAG_US} w={6} />
          <MapArrow pts={[m2(10.6, 36.9), m2(12.4, 37.4), m2(13.6, 37.6)]} p={ramp(t, C.obvious0 - 0.3, C.sicily0 + 0.1, 'power2.inOut')} color="#e0a43a" w={7} dash />
          <MapArrow pts={[m2(15.2, 38.2), m2(16.0, 39.0), m2(16.5, 40.4)]} p={ramp(t, C.italy0 - 0.2, C.italy0 + 0.6)} color="#e0a43a" w={6} dash />
          {glowS > 0 && <circle cx={m2(14.1, 37.5)[0]} cy={m2(14.1, 37.5)[1]} r={30 + Math.sin(t * 5) * 3} fill="none" stroke="#ffcf4a" strokeWidth={3} opacity={glowS} />}
        </g>
      }
    >
      {/* forze dell'Asse in Tunisia che cadono */}
      {[g3(9.8, 36.2), g3(10.3, 35.4), g3(9.2, 35.0)].map((at, i) => {
        const fall = ramp(t, C.africa0 + 0.2 + i * 0.25, C.africa0 + 0.6 + i * 0.25, 'power2.in');
        return (
          <Plane key={`ax${i}`} x={at[0]} y={0} z={at[2]} w={260} h={160} anchor="bottom" billboard={cam} rx={-fall * 80}>
            <g transform="translate(130 150) scale(0.9)">
              <TankToken color="#6a6d59" />
            </g>
          </Plane>
        );
      })}
      {flags.map((f, i) => (
        <Token key={i} cam={cam} at={f.at} w={160} h={180} p={ramp(t, C.allies0 + f.d * 0.8, C.allies0 + f.d * 0.8 + 0.35)}>
          <FlagPin color={f.c} label={f.l} s={1.2} wave={Math.sin(t * 3 + i)} />
        </Token>
      ))}
      {/* pietre del guado: Tunisia → Sicilia → Italia */}
      {stones.map((st, i) => (
        <Plane key={`st${i}`} x={st[0]} y={-3} z={st[2]} w={150} h={110} rx={90} layer={1} opacity={ramp(t, C.stepping - 0.3 + i * 0.12, C.stepping - 0.1 + i * 0.12)}>
          <ellipse cx={75} cy={55} rx={66} ry={44} fill="#8a8274" stroke="#2a1a10" strokeWidth={8} />
          <ellipse cx={62} cy={44} rx={30} ry={16} fill="#b0a898" />
        </Plane>
      ))}
      <Token cam={cam} at={sic} w={220} h={260} p={ramp(t, C.sicily0, C.sicily0 + 0.35)} s={1.1}>
        <FlagPin color="#e0a43a" label="?" s={1.4} wave={Math.sin(t * 2.5)} />
      </Token>
    </MapTable3D>
  );
};

/* ---------------------------------------------------------------- 22 · "A BRITISH OFFICER DIES IN A PLANE CRASH AT SEA… CRAWLING WITH GERMAN SPIES." */
const HUELVA = g3(-6.95, 37.25);
export const ScenePlan: React.FC<{t: number}> = ({t}) => {
  const crashAt: V3 = g3(-8.2, 36.6);
  const cam = cam3At(t, [
    [S.plan, lookAt([crashAt[0] - 500, -700, crashAt[2] + 900], [crashAt[0] + 50, 0, crashAt[2]], 42, -3)],
    [C.crash0 + 0.4, lookAt([crashAt[0] - 300, -560, crashAt[2] + 700], [crashAt[0] + 60, 0, crashAt[2] - 20], 40, 2), 'sine.inOut'],
    [C.washes + 0.9, lookAt([HUELVA[0] - 180, -620, HUELVA[2] + 700], [HUELVA[0] + 60, 0, HUELVA[2] - 40], 40, -1), 'power2.inOut'],
    [C.neutral - 0.2, lookAt([HUELVA[0] + 100, -1500, HUELVA[2] + 1350], [HUELVA[0] + 380, 0, HUELVA[2] - 420], 44, 1), 'power2.inOut'],
    [S.briefcase, lookAt([HUELVA[0] + 160, -1650, HUELVA[2] + 1200], [HUELVA[0] + 420, 0, HUELVA[2] - 480], 46, 3), 'sine.inOut'],
  ]);
  // l'aereo arriva da ovest e cade in mare
  const fly = ramp(t, C.officerDies - 0.6, C.crash0 + 0.25, 'power1.in');
  const planeP: V3 = [mix(crashAt[0] - 1100, crashAt[0], fly), mix(-520, -10, Math.pow(fly, 2.4)), mix(crashAt[2] - 300, crashAt[2], fly)];
  const crashed = t > C.crash0 + 0.25;
  const drift = ramp(t, C.washes - 0.2, C.spain0 + 0.4, 'sine.inOut');
  const bodyP: V3 = [mix(crashAt[0] + 40, HUELVA[0] - 60, drift), -4, mix(crashAt[2] + 40, HUELVA[2] + 70, drift)];
  const spies = (() => {
    const r = rand(44);
    return Array.from({length: 13}, () => g3(-7.5 + r() * 9.5, 37.0 + r() * 5.6));
  })();
  return (
    <MapTable3D
      cam={cam}
      t={t}
      id="plan"
      pool={HUELVA}
      glow={{}}
      overlay={
        <g>
          {crashed && <circle cx={m2(-8.2, 36.6)[0]} cy={m2(-8.2, 36.6)[1]} r={10 + ramp(t, C.crash0 + 0.25, C.crash0 + 1.2) * 30} fill="none" stroke="#e9f2f6" strokeWidth={3} opacity={1 - ramp(t, C.crash0 + 0.25, C.crash0 + 1.4)} />}
          <MapArrow pts={[m2(-8.0, 36.7), m2(-7.6, 36.95), m2(-7.1, 37.1)]} p={ramp(t, C.washes - 0.2, C.spain0 + 0.3)} color="#9fd0e6" w={4} dash />
          {/* la Spagna "neutrale" */}
          <g opacity={ramp(t, C.neutral - 0.2, C.neutral + 0.3)}>
            <text x={m2(-3.6, 42.2)[0]} y={m2(-3.6, 42.2)[1]} textAnchor="middle" fontFamily={FONT_STENCIL} fontWeight={700} fontSize={22} fill="#f4f1ea" stroke="#2a1a10" strokeWidth={4} paintOrder="stroke" letterSpacing={4}>NEUTRAL</text>
          </g>
          <g transform={`translate(${m2(-6.95, 37.25)[0]} ${m2(-6.95, 37.25)[1]})`} opacity={ramp(t, C.spain0, C.spain0 + 0.3)}>
            <circle r={4} fill="#b02a2a" stroke="#2a1a10" strokeWidth={1.5} />
            <text x={-8} y={-6} textAnchor="end" fontFamily={FONT_PRINT} fontWeight={700} fontSize={11} fill="#2a1a10" stroke="#e9dfc6" strokeWidth={3} paintOrder="stroke">HUELVA</text>
          </g>
        </g>
      }
    >
      {!crashed && (
        <Plane x={planeP[0]} y={planeP[1]} z={planeP[2]} w={260} h={260} billboard={cam} face>
          <g transform={`translate(130 130) rotate(${115 + fly * 20})`}>
            <PlaneIcon s={1.1} />
          </g>
        </Plane>
      )}
      {t > C.crash0 + 0.2 && t < C.crash0 + 1.6 && (
        <Plane x={crashAt[0]} y={0} z={crashAt[2]} w={360} h={300} anchor="bottom" billboard={cam}>
          <g transform="translate(180 290)">
            {Array.from({length: 9}, (_, i) => {
              const p = ramp(t, C.crash0 + 0.2, C.crash0 + 1.5, 'power2.out');
              const a = -Math.PI / 2 + (i - 4) * 0.28;
              return <circle key={i} cx={Math.cos(a) * 140 * p} cy={Math.sin(a) * 220 * p + 200 * p * p} r={18 * (1 - p) + 6} fill="#e9f2f6" opacity={1 - p} />;
            })}
          </g>
        </Plane>
      )}
      {t > C.washes - 0.4 && (
        <Plane x={bodyP[0]} y={-3} z={bodyP[2]} w={220} h={120} rx={90} layer={1}>
          <g transform={`translate(110 60) scale(0.55) rotate(${-20 + Math.sin(t * 1.3) * 6})`}>
            <FloatingBody x={0} y={0} t={t} />
          </g>
        </Plane>
      )}
      <Token cam={cam} at={g3(-4.2, 39.6)} w={200} h={220} p={ramp(t, C.neutral - 0.3, C.neutral + 0.1)} s={1.2}>
        <FlagPin color="#f4f1ea" s={1.3} wave={Math.sin(t * 3)} />
      </Token>
      {spies.map((at, i) => (
        <Token key={i} cam={cam} at={at} w={150} h={250} p={ramp(t, C.crawling + i * 0.07, C.crawling + i * 0.07 + 0.3)} s={1.25}>
          <SpyIcon s={1.3} />
        </Token>
      ))}
    </MapTable3D>
  );
};

/* ---------------------------------------------------------------- MARE (sottomarino) */
/** Sottomarino ritagliato alla linea di galleggiamento: sink 0 = emerso, 1 = sott'acqua. */
const SubCut: React.FC<{sink: number; t: number; foam?: number}> = ({sink, t, foam = 1}) => {
  const W = 2000;
  const H = 800;
  const water = 560; // y della linea di galleggiamento nel disegno
  const dy = sink * 520;
  return (
    <g>
      <defs>
        <clipPath id="subcut">
          <rect x={0} y={0} width={W} height={water} />
        </clipPath>
      </defs>
      <g clipPath="url(#subcut)">
        <g transform={`translate(0 ${dy + Math.sin(t * 1.2) * 6})`}>
          <Submarine x={1000} y={water + 10} s={1} />
        </g>
      </g>
      {foam > 0 && (
        <g opacity={foam}>
          {Array.from({length: 16}, (_, i) => {
            const x = 120 + i * 115 + Math.sin(t * 2 + i) * 10;
            return <ellipse key={i} cx={x} cy={water + 4} rx={60 + (i % 3) * 20} ry={10} fill="#e9f2f6" opacity={0.75} />;
          })}
        </g>
      )}
    </g>
  );
};

const SeaPlane: React.FC<{w: number; h: number; tone: [string, string]; t: number; seed?: number}> = ({w, h, tone, t, seed = 3}) => {
  const r = rand(seed);
  return (
    <g>
      <defs>
        <linearGradient id={`sea${tone[0].slice(1)}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={tone[1]} />
          <stop offset="100%" stopColor={tone[0]} />
        </linearGradient>
      </defs>
      <rect width={w} height={h} fill={`url(#sea${tone[0].slice(1)})`} />
      {Array.from({length: 140}, (_, i) => {
        const x = (r() * w + t * 30) % w;
        const y = r() * h;
        const s = 30 + r() * 90;
        return <path key={i} d={`M ${x} ${y} q ${s / 2} ${-s * 0.18} ${s} 0`} stroke="#9fc0d4" strokeWidth={4} fill="none" opacity={0.25 + r() * 0.3} />;
      })}
    </g>
  );
};

const SkyPlane: React.FC<{w: number; h: number; top: string; mid: string; bottom: string; stars?: number; moon?: [number, number]; glow?: string}> = ({w, h, top, mid, bottom, stars = 0, moon, glow}) => {
  const r = rand(8);
  return (
    <g>
      <defs>
        <linearGradient id={`sky${top.slice(1)}${bottom.slice(1)}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={top} />
          <stop offset="65%" stopColor={mid} />
          <stop offset="100%" stopColor={bottom} />
        </linearGradient>
      </defs>
      <rect width={w} height={h} fill={`url(#sky${top.slice(1)}${bottom.slice(1)})`} />
      {Array.from({length: stars}, (_, i) => <circle key={i} cx={r() * w} cy={r() * h * 0.6} r={3 + r() * 5} fill="#fff" opacity={0.3 + r() * 0.6} />)}
      {moon && (
        <g>
          <circle cx={moon[0]} cy={moon[1]} r={260} fill="#dfe8ff" opacity={0.08} />
          <circle cx={moon[0]} cy={moon[1]} r={90} fill="#eef2ff" />
        </g>
      )}
      {glow && <ellipse cx={w / 2} cy={h} rx={w * 0.5} ry={h * 0.3} fill={glow} opacity={0.5} />}
    </g>
  );
};

/** Sottomarino visto di lato, in piedi sull'acqua (piano verticale, ritagliato alla linea di galleggiamento). */
const SubPlane: React.FC<{x: number; z: number; ry?: number; sink: number; t: number; foam?: number; s?: number}> = ({x, z, ry = 0, sink, t, foam, s = 1}) => (
  <Plane x={x} y={0} z={z} w={2000 * s} h={800 * s} anchor="bottom" ry={ry} viewBox="0 0 2000 800" depthBias={0}>
    <g transform="translate(0 240)">
      <SubCut sink={sink} t={t} foam={foam} />
    </g>
  </Plane>
);

/** Partenza dalla Scozia (notte): banchina con lavagna "DEPARTS 19 APRIL 1943", il sottomarino che scivola via. */
export const SceneDepart: React.FC<{t: number}> = ({t}) => {
  const cam = cam3At(t, [
    [S.sea3d, lookAt([-900, -260, 2300], [200, -150, 0], 38, -2)],
    [C.setOff, lookAt([-700, -320, 2100], [400, -160, -200], 38, 1), 'sine.inOut'],
    [S.surface, lookAt([-500, -380, 1900], [700, -160, -600], 40, 2), 'sine.inOut'],
  ]);
  const go = ramp(t, S.sea3d, S.surface + 0.5, 'power1.in');
  return (
    <Stage3D cam={cam} bg="#0b1020" size={SIZE}>
      <Plane x={ahead(cam, 9000)[0]} y={-1700} z={ahead(cam, 9000)[1]} w={26000} h={4400} billboard={cam} layer={0} px={0.15}>
        <SkyPlane w={26000} h={4400} top="#05070f" mid="#121a32" bottom="#25304e" stars={120} moon={[9000, 900]} />
      </Plane>
      <Plane x={ahead(cam, 8000)[0]} y={-120} z={ahead(cam, 8000)[1]} w={14000} h={700} anchor="bottom" billboard={cam} layer={0} px={0.2}>
        <path d="M 0 700 L 0 380 Q 1200 120 2600 300 Q 4000 80 5600 260 Q 7400 60 9200 280 Q 11200 120 14000 330 L 14000 700 Z" fill="#0a0f1a" />
      </Plane>
      <Plane w={12000} h={10000} rx={90} z={-1000} layer={0} px={0.2}>
        <SeaPlane w={12000} h={10000} tone={['#1c2c44', '#0d1626']} t={t} />
      </Plane>
      <SubPlane x={mix(200, 1300, go)} z={mix(-300, -1500, go)} ry={-14} sink={0} t={t} foam={0.7} />
      {/* banchina in primo piano con la lavagna */}
      <Plane x={-1150} y={-60} z={1150} w={1400} h={300} rx={90} layer={1}>
        <rect width={1400} height={300} fill="#4a3424" stroke="#1a1210" strokeWidth={10} />
        {Array.from({length: 9}, (_, i) => <line key={i} x1={i * 160} x2={i * 160} y1={0} y2={300} stroke="#2a1a10" strokeWidth={6} />)}
      </Plane>
      <Plane x={-800} y={-60} z={950} w={520} h={560} anchor="bottom" ry={22}>
        <rect x={250} y={260} width={20} height={300} fill="#2a1a10" />
        <rect x={20} y={20} width={480} height={280} rx={10} fill="#1f2a24" stroke="#6e4a2e" strokeWidth={18} />
        <text x={260} y={92} textAnchor="middle" fontFamily={FONT_HAND} fontSize={56} fill="#f4f1ea">H.M.S. SERAPH</text>
        <text x={260} y={170} textAnchor="middle" fontFamily={FONT_HAND} fontSize={48} fill="#f4f1ea">departs</text>
        <text x={260} y={250} textAnchor="middle" fontFamily={FONT_HAND} fontSize={58} fill="#ffd27a">19 April 1943</text>
        <Paint x={20} y={20} w={480} h={280} o={0.3} />
      </Plane>
      <Plane x={-1350} y={-60} z={1250} w={300} h={900} anchor="bottom" ry={10}>
        <rect x={140} y={120} width={22} height={780} fill="#1a1a1a" />
        <rect x={110} y={60} width={80} height={80} fill="#ffe7a8" stroke="#1a1210" strokeWidth={6} />
      </Plane>
    </Stage3D>
  );
};

/** Undici giorni dopo, prima dell'alba: il sottomarino riemerge al largo di Huelva. */
export const SceneSurface: React.FC<{t: number}> = ({t}) => {
  const cam = cam3At(t, [
    [S.surface, lookAt([-900, -160, 1300], [200, -200, -200], 38, 2)],
    [C.surfaced + 0.2, lookAt([-760, -220, 1150], [250, -230, -250], 38, -1), 'sine.inOut'],
    [S.huelvaView, lookAt([-650, -280, 1050], [300, -260, -250], 40, -2), 'sine.inOut'],
  ]);
  const sink = 1 - ramp(t, C.eleven + 0.4, C.surfaced + 0.2, 'power2.out');
  const foam = ramp(t, C.surfaced - 0.4, C.surfaced, 'none') * (0.6 + 0.4 * (1 - sink));
  return (
    <Stage3D cam={cam} bg="#101830" size={SIZE}>
      <Plane x={ahead(cam, 9000)[0]} y={-1700} z={ahead(cam, 9000)[1]} w={26000} h={4400} billboard={cam} layer={0} px={0.15}>
        <SkyPlane w={26000} h={4400} top="#0a1024" mid="#2a2c52" bottom="#7a5a7a" stars={60} glow="#d98a6a" />
      </Plane>
      <Plane x={ahead(cam, 8000)[0]} y={-100} z={ahead(cam, 8000)[1]} w={14000} h={400} anchor="bottom" billboard={cam} layer={0} px={0.2}>
        <path d="M 0 400 L 0 260 Q 3000 200 6000 240 Q 9000 180 14000 250 L 14000 400 Z" fill="#141826" />
        {Array.from({length: 26}, (_, i) => <circle key={i} cx={5200 + i * 70 + (i % 3) * 20} cy={250 + (i % 4) * 8} r={10} fill="#ffd27a" opacity={0.8} />)}
      </Plane>
      <Plane w={12000} h={10000} rx={90} z={-1000} layer={0} px={0.2}>
        <SeaPlane w={12000} h={10000} tone={['#24304e', '#121a30']} t={t} seed={5} />
      </Plane>
      <SubPlane x={200} z={-300} ry={-8} sink={sink} t={t} foam={foam} />
    </Stage3D>
  );
};

/** "The submarine slipped away. Now everything was up to the tide." */
export const SceneSlipped: React.FC<{t: number}> = ({t}) => {
  const cam = cam3At(t, [
    [S.slipped, lookAt([-1200, -300, 1500], [100, -200, 0], 40, 1)],
    [C.nowTide, lookAt([-1000, -900, 1900], [400, 0, -400], 44, -1), 'power2.inOut'],
    [S.fisherman, lookAt([-700, -1300, 1700], [700, 0, -900], 46, -2), 'sine.inOut'],
  ]);
  const sink = ramp(t, C.slipped + 0.2, C.slipped + 2.0, 'power2.in');
  return (
    <Stage3D cam={cam} bg="#2a3a5a" size={SIZE}>
      <Plane x={ahead(cam, 9000)[0]} y={-1700} z={ahead(cam, 9000)[1]} w={26000} h={4400} billboard={cam} layer={0} px={0.15}>
        <SkyPlane w={26000} h={4400} top="#24345a" mid="#7a7aa0" bottom="#f0b48a" glow="#ffd2a0" />
      </Plane>
      <Plane x={ahead(cam, 8000)[0]} y={-100} z={ahead(cam, 8000)[1]} w={14000} h={400} anchor="bottom" billboard={cam} layer={0} px={0.2}>
        <path d="M 0 400 L 0 260 Q 3000 200 6000 240 Q 9000 180 14000 250 L 14000 400 Z" fill="#3a3a52" />
      </Plane>
      <Plane w={12000} h={10000} rx={90} z={-1000} layer={0} px={0.2}>
        <SeaPlane w={12000} h={10000} tone={['#3a5a7a', '#24405e']} t={t} seed={6} />
      </Plane>
      <Plane y={-3} z={-600} w={12000} h={4000} rx={90} layer={1} px={0.2}>
        {/* frecce della marea verso la costa */}
        {[0, 1, 2].map((i) => {
          const p = ramp(t, C.tide - 0.3 + i * 0.15, C.tide + 0.6 + i * 0.15);
          const x0 = 6000 + (i - 1) * 900;
          return (
            <g key={i} opacity={p}>
              <path d={`M ${x0} ${2600} q 300 -500 900 ${-1300 * p}`} stroke="#e9f2f6" strokeWidth={30} fill="none" strokeDasharray="80 60" strokeLinecap="round" />
            </g>
          );
        })}
      </Plane>
      <SubPlane x={200} z={-300} ry={-8} sink={sink} t={t} foam={1 - sink * 0.6} />
      <Plane x={900} y={-4} z={-500} w={260} h={140} rx={90} layer={1}>
        <g transform={`translate(130 70) scale(0.6)`}>
          <FloatingBody x={0} y={0} t={t} />
        </g>
      </Plane>
    </Stage3D>
  );
};

/* ---------------------------------------------------------------- 64 · PANZER DIVISION DALLA FRANCIA ALLA GRECIA + SARDEGNA RADDOPPIATA */
export const ScenePanzer: React.FC<{t: number}> = ({t}) => {
  const path: [number, number][] = [[2.0, 47.6], [6.5, 47.8], [11.5, 47.6], [15.0, 46.0], [18.5, 44.6], [21.0, 42.5], [22.0, 40.0], [22.4, 38.0]];
  const p = ramp(t, C.panzer - 0.2, C.toGreece + 0.9, 'sine.inOut');
  // posizione lungo la spezzata
  const segs = path.slice(1).map((q, i) => Math.hypot(q[0] - path[i][0], q[1] - path[i][1]));
  const tot = segs.reduce((a, b) => a + b, 0);
  let left = tot * p;
  let pos = path[0];
  for (let i = 0; i < segs.length; i++) {
    if (left <= segs[i]) {
      const k = left / segs[i];
      pos = [path[i][0] + (path[i + 1][0] - path[i][0]) * k, path[i][1] + (path[i + 1][1] - path[i][1]) * k];
      break;
    }
    left -= segs[i];
    pos = path[i + 1];
  }
  const tank = g3(pos[0], pos[1]);
  const sar = g3(9.0, 40.1);
  const sardFocus = ramp(t, C.endJune - 0.2, C.endJune + 0.8, 'power2.inOut');
  const camFollow = lookAt([tank[0] - 500, -1300, tank[2] + 1350], [tank[0] + 80, 0, tank[2] - 60], 42, -2);
  const camSard = lookAt([sar[0] - 300, -1200, sar[2] + 1250], [sar[0] + 20, 0, sar[2] - 40], 40, 2);
  const cam = t < C.endJune - 0.2 ? (t < C.panzer - 0.2 ? cam3At(t, [[S.panzer, lookAt([g3(2, 47.6)[0] - 300, -1700, g3(2, 47.6)[2] + 1600], [g3(8, 44)[0], 0, g3(8, 44)[2]], 44, 1)], [C.panzer - 0.2, camFollow, 'sine.inOut']]) : camFollow) : cam3At(t, [[C.endJune - 0.2, camFollow], [C.endJune + 0.8, camSard, 'power2.inOut'], [S.churchill2, lookAt([sar[0] - 200, -1100, sar[2] + 1100], [sar[0] + 20, 0, sar[2] - 30], 40, 3), 'sine.inOut']]);
  void sardFocus;
  const soldiers = (() => {
    const r = rand(23);
    return Array.from({length: 8}, (_, i) => g3(8.6 + r() * 1.0, 39.3 + r() * 1.6 + (i % 2) * 0.05));
  })();
  return (
    <MapTable3D
      cam={cam}
      t={t}
      id="panzer"
      glow={{sardinia: 0.7 + 0.3 * Math.sin(t * 3), euboea: 0}}
      pool={t < C.endJune ? tank : sar}
      overlay={
        <g>
          <MapArrow pts={path.map(([a, b]) => m2(a, b))} p={p} color="#7a7d68" w={9} />
          <circle cx={m2(22.2, 39.0)[0]} cy={m2(22.2, 39.0)[1]} r={46} fill="#ffcf4a" opacity={0.25 + 0.15 * Math.sin(t * 3)} />
          <text x={m2(2, 48.5)[0]} y={m2(2, 48.5)[1]} textAnchor="middle" fontFamily={FONT_STENCIL} fontWeight={700} fontSize={16} fill="#2a1a10" opacity={1 - ramp(t, C.toGreece, C.toGreece + 0.5)}>FRANCE</text>
          <g opacity={ramp(t, C.doubled - 0.1, C.doubled + 0.3)} transform={`translate(${m2(11.4, 40.6)[0]} ${m2(11.4, 40.6)[1]}) rotate(-8)`}>
            <text x={0} y={0} textAnchor="middle" fontFamily={FONT_HAND} fontSize={64} fill="#b3261e" stroke="#f4f1ea" strokeWidth={3} paintOrder="stroke">×2</text>
          </g>
        </g>
      }
    >
      <Token cam={cam} at={tank} w={300} h={170} s={1.4}>
        <TankToken color="#6a6d59" t={t} dir={1} />
      </Token>
      {soldiers.map((at, i) => (
        <Token key={i} cam={cam} at={at} w={120} h={170} s={1.2} p={i < 4 ? ramp(t, S.panzer + 0.2 + i * 0.1, S.panzer + 0.5 + i * 0.1) : ramp(t, C.doubled - 0.2 + (i - 4) * 0.12, C.doubled + 0.1 + (i - 4) * 0.12)}>
          <SoldierToken color="#6a6d59" />
        </Token>
      ))}
    </MapTable3D>
  );
};

/* ---------------------------------------------------------------- 72 · "BY AUGUST 17TH, SICILY HAD FALLEN." */
export const SceneFallen: React.FC<{t: number}> = ({t}) => {
  const sic = g3(14.1, 37.5);
  const cam = cam3At(t, [
    [S.fallen, lookAt([sic[0] - 400, -800, sic[2] + 900], [sic[0], 0, sic[2]], 38, -3)],
    [S.worry, lookAt([sic[0] - 150, -1000, sic[2] + 1000], [sic[0] + 60, 0, sic[2] - 20], 40, 2), 'sine.inOut'],
  ]);
  const pts = [g3(14.25, 37.07), g3(15.2, 37.1), g3(13.4, 38.1), g3(15.5, 38.2), g3(14.0, 37.6)];
  const fl = ramp(t, C.fallenW - 0.4, C.fallenW + 0.2);
  return (
    <MapTable3D cam={cam} t={t} id="fallen" glow={{sicily: 1 - fl * 0.6}} pool={sic}>
      {pts.map((at, i) => (
        <Token key={i} cam={cam} at={at} w={170} h={190} p={ramp(t, S.fallen + 0.2 + i * 0.25, S.fallen + 0.5 + i * 0.25)}>
          <FlagPin color={i % 2 ? FLAG_US : FLAG_UK} label={i % 2 ? 'US' : 'UK'} s={1.2} wave={Math.sin(t * 3 + i)} />
        </Token>
      ))}
      <Token cam={cam} at={g3(14.1, 37.55)} w={260} h={300} p={fl} s={1.5}>
        <FlagPin color="#2f5da8" label="ALLIES" s={1.4} wave={Math.sin(t * 3)} />
      </Token>
    </MapTable3D>
  );
};

/* ---------------------------------------------------------------- 74 · KURSK */
export const SceneKursk: React.FC<{t: number}> = ({t}) => {
  const ku = g3(36.2, 51.7);
  const cam = cam3At(t, [
    [S.kursk, lookAt([ku[0] - 900, -1300, ku[2] + 1300], [ku[0], 0, ku[2]], 42, -3)],
    [C.kursk, lookAt([ku[0] - 500, -1000, ku[2] + 1000], [ku[0] + 30, 0, ku[2] - 20], 40, 1), 'sine.inOut'],
    [S.cemetery, lookAt([ku[0] - 300, -1200, ku[2] + 1100], [ku[0] + 40, 0, ku[2] - 40], 42, 3), 'sine.inOut'],
  ]);
  const adv = ramp(t, S.kursk + 0.3, C.calling, 'sine.inOut');
  const stop = ramp(t, C.calling, C.calling + 0.8, 'power2.out');
  const back = ramp(t, C.daysAfter - 0.5, C.daysAfter + 1.0, 'power2.inOut');
  const k = adv * (1 - back * 0.7);
  const north: V3 = g3(36.1 + 0 * k, 54.2 - 1.9 * k);
  const south: V3 = g3(36.9 - 0.4 * k, 49.4 + 1.6 * k);
  return (
    <MapTable3D
      cam={cam}
      t={t}
      id="kursk"
      pool={ku}
      overlay={
        <g>
          <MapArrow pts={[m2(36.1, 54.4), m2(36.1, 54.2 - 1.9 * k)]} p={1} color="#7a7d68" w={10} />
          <MapArrow pts={[m2(37.0, 49.2), m2(36.9 - 0.4 * k, 49.4 + 1.6 * k)]} p={1} color="#7a7d68" w={10} />
          <g transform={`translate(${m2(36.2, 51.7)[0]} ${m2(36.2, 51.7)[1]})`}>
            <circle r={6} fill="#b02a2a" stroke="#2a1a10" strokeWidth={2} />
            <text x={10} y={4} fontFamily={FONT_PRINT} fontWeight={700} fontSize={14} fill="#2a1a10" stroke="#e9dfc6" strokeWidth={3} paintOrder="stroke">KURSK</text>
          </g>
          {stop > 0 && (
            <g opacity={stop * (1 - back)} transform={`translate(${m2(37.6, 51.9)[0]} ${m2(37.6, 51.9)[1]}) rotate(-10)`}>
              <rect x={-36} y={-20} width={72} height={34} rx={4} fill="#b3261e" stroke="#2a1a10" strokeWidth={3} />
              <text x={0} y={6} textAnchor="middle" fontFamily={FONT_STENCIL} fontWeight={700} fontSize={22} fill="#fff">HALT</text>
            </g>
          )}
        </g>
      }
    >
      {[north, south].map((at, i) => (
        <Token key={i} cam={cam} at={at} w={300} h={170} s={1.4}>
          <TankToken color="#6a6d59" t={t} dir={i ? -1 : 1} />
        </Token>
      ))}
      {[g3(37.6, 52.8), g3(35.0, 51.0), g3(37.8, 50.6)].map((at, i) => (
        <Token key={`r${i}`} cam={cam} at={at} w={300} h={170} s={1.1} p={ramp(t, S.kursk + 0.4 + i * 0.2, S.kursk + 0.7 + i * 0.2)}>
          <TankToken color="#5a6a3a" dir={i % 2 ? 1 : -1} />
        </Token>
      ))}
    </MapTable3D>
  );
};

/* ---------------------------------------------------------------- 70 · LO SBARCO IN SICILIA (9 luglio 1943) */
export const SceneInvasion: React.FC<{t: number}> = ({t}) => {
  const cam = cam3At(t, [
    [S.invasion, lookAt([-600, -1400, 3200], [300, -100, -600], 40, -3)],
    [C.launched, lookAt([-300, -600, 2300], [400, -120, -500], 40, 1), 'power2.inOut'],
    [S.battle, lookAt([100, -260, 1500], [500, -150, -500], 42, 3), 'sine.inOut'],
  ]);
  const crafts = Array.from({length: 7}, (_, i) => ({x: -1500 + i * 520, z: 900 - (i % 3) * 300, d: i * 0.13}));
  const run = ramp(t, S.invasion, S.battle + 0.4, 'power1.inOut');
  return (
    <Stage3D cam={cam} bg="#2a2a3a" size={SIZE}>
      <Plane x={ahead(cam, 9000)[0]} y={-1700} z={ahead(cam, 9000)[1]} w={26000} h={4400} billboard={cam} layer={0} px={0.15}>
        <SkyPlane w={26000} h={4400} top="#1a2440" mid="#6a5a70" bottom="#f0a070" glow="#ffc08a" />
      </Plane>
      <Plane x={ahead(cam, 8000)[0]} y={-60} z={ahead(cam, 8000)[1]} w={14000} h={900} anchor="bottom" billboard={cam} layer={0} px={0.2}>
        <path d="M 0 900 L 0 520 Q 1600 260 3200 420 Q 5200 120 7200 380 Q 9400 180 11600 400 Q 12800 300 14000 440 L 14000 900 Z" fill="#5a4a3e" />
        <path d="M 0 900 L 0 700 Q 4000 600 8000 680 Q 11000 620 14000 700 L 14000 900 Z" fill="#c9a46a" />
      </Plane>
      <Plane w={14000} h={10000} rx={90} z={-1000} layer={0} px={0.2}>
        <SeaPlane w={14000} h={10000} tone={['#2c4a62', '#1a2e44']} t={t} seed={9} />
      </Plane>
      {/* navi all'orizzonte */}
      {[-3000, -1800, -400, 1200, 2600, 3800].map((x, i) => (
        <Plane key={`sh${i}`} x={x} y={0} z={-2600 - (i % 2) * 500} w={700} h={260} anchor="bottom" billboard={cam}>
          <g transform="translate(350 240) scale(2)">
            <ShipToken color="#6a7480" />
          </g>
        </Plane>
      ))}
      {crafts.map((c, i) => (
        <Plane key={`lc${i}`} x={c.x} y={0} z={c.z - run * 2600 + Math.sin(t * 2 + i) * 10} w={620} h={300} anchor="bottom" billboard={cam}>
          <g transform="translate(310 260) scale(1)">
            <LandingCraft x={0} y={0} />
            {Array.from({length: 5}, (_, k) => <ellipse key={k} cx={-260 - k * 50} cy={30} rx={40} ry={10} fill="#e9f2f6" opacity={0.6 - k * 0.1} />)}
          </g>
        </Plane>
      ))}
      {/* esplosioni sulla spiaggia */}
      {[0, 1, 2, 3].map((i) => {
        const at = C.launched + i * 0.55;
        const p = ramp(t, at, at + 1.2, 'none');
        return (
          <Plane key={`bl${i}`} x={-1600 + i * 1100} y={-60} z={-4500} w={700} h={700} anchor="bottom" billboard={cam}>
            <Blast x={350} y={620} p={p} s={2.2} seed={i + 2} />
          </Plane>
        );
      })}
    </Stage3D>
  );
};

/* Cartonato di un personaggio per i palchi 3D. */
export const Cardboard: React.FC<{who: Who; cam: Cam3; at: V3; s?: number; expr?: 'neutral' | 'sly' | 'surprised' | 'worried' | 'happy' | 'angry'; t: number; back?: boolean}> = ({who, cam, at, s = 0.6, expr = 'neutral', t, back}) => (
  <Plane x={at[0]} y={at[1]} z={at[2]} w={520} h={720} anchor="bottom" billboard={cam}>
    <g transform={`translate(260 ${710}) scale(${s})`}>
      <Character who={who} expr={expr} blink={blinkAt(t, 3)} back={back} />
    </g>
  </Plane>
);

export {clamp};
