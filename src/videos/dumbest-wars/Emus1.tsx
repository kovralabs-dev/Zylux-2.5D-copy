import React from 'react';
import {OUT, stepPhase, stepX} from '../../lib/Character';
import {Emu, EmuProps, FootDust, emuFootfalls, emuX} from '../../lib/Emu';
import {FONT_HAND, FONT_PRINT, FONT_STENCIL, FONT_TITLE} from '../../lib/fonts';
import {camAt, clamp, mix, rand, ramp} from '../../lib/kit';
import {Layer2D} from '../../lib/World2D';
import {BigNumber, Gazette} from '../../lib/propsDumb';
import {Stamp} from '../../lib/propsWW2';
import {AmmoCrate, ArmyTruck, Fence, GumTree, LewisGun, OutbackSky, RedEarth, Saltbush, Tone, WheatField, Windmill} from '../../lib/setsOutback';
import {PlankSign} from '../../lib/setsSanJuan';
import {C, S} from './cues';
import {P, Shot16, spring} from './kit';
import {RankCard} from './rank';

/* =====================================================================
 * 2 · LA GRANDE GUERRA DEGLI EMÙ (5:42–7:26), prima metà: Australia Occidentale 1932, i reduci diventati coltivatori
 * di grano, la crisi, l'arrivo di ~20.000 emù, l'esercito (Meredith, due soldati, due Lewis, 10.000 colpi),
 * il "cartone animato". Riusa l'emù del Short "The Emu War" (corsa e camminata vere, piedi fermi a terra).
 * ===================================================================== */

/** Emù in (x, y) con scala s; dir -1 = becco a sinistra. */
export const EmuAt: React.FC<EmuProps & {x: number; y: number; s?: number; dir?: 1 | -1; rot?: number}> = ({x, y, s = 0.7, dir = 1, rot = 0, ...p}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * dir} ${s})`}>
    <Emu {...p} />
  </g>
);

/** Fondale dell'outback (cielo dell'ora d'oro con colline ed eucalipti) per il formato 16:9. */
export const outbackBack = (t: number, o: {horizon?: number; tone?: Tone; sun?: [number, number]; rays?: number} = {}): Layer2D[] => {
  const {horizon = 760, tone = 'gold', sun = [1400, 470], rays = 0.4} = o;
  return [{depth: 0.25, node: <OutbackSky t={t} horizon={horizon} sunX={sun[0]} sunY={sun[1]} tone={tone} rays={rays} x0={-1600} w={5200} />}];
};

/** Terra rossa larga (per le inquadrature 16:9 con la camera che si muove). */
export const Earth: React.FC<{y: number; x0?: number; w?: number}> = ({y, x0 = -1600, w = 5200}) => <RedEarth y={y} x0={x0} w={w} h={1200} />;

/** Mappa dell'Australia (contorno da longitudine/latitudine) con l'Australia Occidentale evidenziata. */
const AUS: [number, number][] = [
  [113.2, -26.2], [113.6, -24.5], [114.1, -21.8], [116.7, -20.6], [118.6, -20.3], [121.0, -19.5], [122.2, -18.0], [123.6, -16.4], [125.2, -15.0], [126.9, -13.7], [128.2, -14.9], [129.0, -14.9],
  [130.3, -12.9], [130.8, -12.4], [132.0, -11.3], [133.5, -11.8], [135.5, -12.1], [136.8, -12.2], [136.0, -13.5], [135.9, -15.0], [137.5, -16.2], [139.5, -17.5],
  [140.8, -17.4], [141.6, -15.0], [141.6, -12.5], [142.5, -10.7], [143.5, -12.8], [144.6, -14.3], [145.2, -15.5], [145.8, -16.9], [146.3, -18.9], [148.8, -20.3], [149.2, -21.1], [150.8, -22.6], [151.5, -24.0], [153.2, -25.0], [153.5, -27.5],
  [153.6, -28.6], [153.0, -30.6], [152.5, -32.5], [151.3, -33.9], [150.8, -35.0], [150.1, -36.3], [149.9, -37.5],
  [148.0, -37.8], [146.4, -39.1], [145.0, -38.5], [143.5, -38.8], [141.6, -38.4],
  [140.5, -37.9], [139.7, -36.9], [139.4, -35.6], [138.0, -35.6], [137.6, -33.0], [136.0, -34.9], [135.5, -34.8], [134.2, -32.8], [133.0, -32.1], [131.0, -31.5],
  [129.0, -31.7], [126.0, -32.3], [123.5, -33.9], [121.9, -33.9], [119.9, -34.0], [117.9, -35.0], [115.1, -34.4], [115.7, -31.9], [114.9, -29.5], [114.6, -28.8],
];
const TAS: [number, number][] = [[144.6, -40.7], [146.5, -41.1], [148.3, -40.9], [148.0, -43.2], [146.8, -43.6], [145.2, -42.2]];
const proj = ([lon, lat]: [number, number]): [number, number] => [40 + (lon - 112) * 22, 25 + (-lat - 9) * 25];
const poly = (pts: [number, number][]) => pts.map((p, i) => `${i ? 'L' : 'M'} ${proj(p)[0].toFixed(1)} ${proj(p)[1].toFixed(1)}`).join(' ') + ' Z';
const WA: [number, number][] = [...AUS.slice(0, AUS.findIndex(([lo, la]) => lo === 129.0 && la === -14.9) + 1), ...AUS.slice(AUS.findIndex(([lo, la]) => lo === 129.0 && la === -31.7))];

const AusMap: React.FC<{t: number; hl: number; dot: number}> = ({t, hl, dot}) => {
  const [wx, wy] = proj([118.6, -31.4]);
  const [px, py] = proj([115.86, -31.95]);
  return (
    <g>
      <rect x={0} y={0} width={1000} height={800} rx={12} fill="#ecdcb4" stroke={OUT} strokeWidth={8} />
      <rect x={18} y={18} width={964} height={764} fill="#9cc0c8" opacity={0.5} />
      <path d={poly(AUS)} fill="#d9b678" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
      <path d={poly(TAS)} fill="#d9b678" stroke={OUT} strokeWidth={5} strokeLinejoin="round" />
      {hl > 0 && <path d={poly(WA)} fill="#c8603a" opacity={hl * 0.75} stroke="#8a2a1a" strokeWidth={5} strokeLinejoin="round" />}
      <path d={`M ${proj([129, -14.9])[0]} ${proj([129, -14.9])[1]} L ${proj([129, -31.7])[0]} ${proj([129, -31.7])[1]}`} stroke="#6a4a2a" strokeWidth={4} strokeDasharray="12 8" />
      <text x={proj([121.5, -25])[0]} y={proj([121.5, -25])[1]} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize={42} fill="#3a2416" opacity={0.4 + hl * 0.6}>Western</text>
      <text x={proj([121.5, -25])[0]} y={proj([121.5, -25])[1] + 42} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize={42} fill="#3a2416" opacity={0.4 + hl * 0.6}>Australia</text>
      <text x={proj([139, -27])[0]} y={proj([139, -27])[1]} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize={56} fill="#5a3a22" opacity={0.75}>AUSTRALIA</text>
      <circle cx={px} cy={py} r={9} fill="#2a2420" />
      <text x={px - 14} y={py + 6} textAnchor="end" fontFamily={FONT_HAND} fontWeight={700} fontSize={30} fill="#2a2420">Perth</text>
      {dot > 0 && (
        <g>
          <circle cx={wx} cy={wy} r={14 * dot} fill="#c0303a" stroke={OUT} strokeWidth={4} />
          <circle cx={wx} cy={wy} r={14 + ((t * 40) % 40)} fill="none" stroke="#c0303a" strokeWidth={4} opacity={(1 - ((t * 40) % 40) / 40) * dot} />
          <text x={wx + 22} y={wy - 18} fontFamily={FONT_PRINT} fontWeight={700} fontSize={30} fill="#7a1d15" opacity={dot}>WHEATBELT</text>
        </g>
      )}
    </g>
  );
};

/* ---------------------------------------------------------------- 2 · cartello */
export const Rank2: React.FC<{t: number}> = ({t}) => (
  <RankCard
    t={t}
    start={S.rank2}
    numAt={C.number2}
    titleAt={C.emuTitle}
    n="2"
    title="THE GREAT EMU WAR"
    years="1932"
    icon={<g transform="translate(-30 150) scale(0.42)"><Emu t={t} expr="smug" seed={3} /></g>}
    tone="#5a2a1a"
  />
);

/* ---------------------------------------------------------------- "IT'S 1932, IN WESTERN AUSTRALIA." */
export const AusMapScene: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.ausMap, {x: 960, y: 540, z: 1.0, r: -1}],
      [C.waust - 0.1, {x: 940, y: 540, z: 1.06, r: 0}, 'sine.inOut'],
      [C.waust + 0.6, {x: 700, y: 540, z: 1.65, r: 0}, 'power2.inOut'],
      [S.veterans, {x: 690, y: 560, z: 1.75, r: 1}],
    ]);
  return (
    <Shot16
      id="ausmap"
      t={t}
      camFn={camFn}
      bg="#4a2a1a"
      layers={[
        {depth: 0.85, node: <rect x={-800} y={-600} width={3600} height={2400} fill="#5a3424" />},
        {
          depth: 1,
          node: (
            <g>
              <g transform="translate(460 120)"><AusMap t={t} hl={ramp(t, C.waust, C.waust + 0.6)} dot={spring(t, C.waust + 0.7, 0.4)} /></g>
              <Stamp text="1932" x={1350} y={300} p={ramp(t, C.y1932 - 0.05, C.y1932 + 0.12)} size={86} rot={-8} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "AFTER THE FIRST WORLD WAR, THOUSANDS OF VETERANS WERE GIVEN LAND TO BECOME WHEAT FARMERS." */
export const Veterans: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.veterans, {x: 640, y: 600, z: 1.12}],
      [C.veterans, {x: 960, y: 560, z: 1.0}, 'sine.inOut'],
      [S.crash, {x: 990, y: 560, z: 1.06}, 'sine.inOut'],
    ]);
  const wt = clamp(t - S.veterans, 0, 1.8);
  const walking = t - S.veterans < 1.8;
  const crew: {who: 'sergeant' | 'gunner' | 'farmer'; x0: number; seed: number}[] = [
    {who: 'farmer', x0: 690, seed: 1},
    {who: 'gunner', x0: 430, seed: 2},
    {who: 'sergeant', x0: 170, seed: 3},
  ];
  const sign = spring(t, C.veterans + 0.1, 0.5);
  const grow = ramp(t, C.wheatFarmers - 0.1, C.wheatFarmers + 0.9, 'power2.out');
  const happy = t > C.wheatFarmers + 0.2;
  return (
    <Shot16
      id="veterans"
      t={t}
      camFn={camFn}
      bg="#f2a24e"
      layers={[
        ...outbackBack(t),
        {
          depth: 1,
          node: (
            <g>
              <Earth y={780} />
              <g transform="translate(1720 830)"><Windmill t={t} s={0.55} /></g>
              {sign > 0 && <g transform={`translate(0 ${(1 - sign) * 320})`}><PlankSign x={1580} y={720} text="SOLDIER SETTLEMENT" sub="WESTERN AUSTRALIA" w={540} s={0.85} rot={-3} /></g>}
              {crew.map((c, i) => (
                <P key={c.who} who={c.who} expr={happy ? 'happy' : walking ? 'neutral' : 'smug'} x={c.x0 + stepX(wt, 1.4, 0.62)} y={1040 - i * 6} s={0.62} t={t} seed={c.seed} side={walking ? 1 : undefined} walk={walking ? stepPhase(wt, 1.4) + i : undefined} armR={happy && i === 0 ? 140 : undefined} />
              ))}
              {grow > 0 && (
                <g transform={`translate(0 1100) scale(1 ${grow}) translate(0 -1100)`}>
                  <WheatField t={t} y0={930} y1={1120} rows={3} x0={-200} w={2400} gap={34} seed={3} />
                </g>
              )}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "THEN THE GREAT DEPRESSION HIT, WHEAT PRICES CRASHED…" */
export const Crash: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.crash, {x: 900, y: 540, z: 1.04}],
      [C.crashed - 0.1, {x: 1100, y: 520, z: 1.1}, 'sine.inOut'],
      [C.crashed + 0.3, {x: 1360, y: 520, z: 1.32}, 'power2.out'],
      [S.emusCome, {x: 1370, y: 525, z: 1.36}],
    ]);
  const rise = ramp(t, S.crash + 0.2, C.depression + 1.4, 'none');
  const fall = ramp(t, C.crashed, C.crashed + 0.35, 'power2.in');
  const pts: [number, number][] = [[-300, 120], [-220, 70], [-140, 90], [-60, 20], [20, 40], [100, -60]];
  const seg1 = pts.slice(0, Math.max(2, Math.ceil(rise * pts.length)));
  return (
    <Shot16
      id="crash"
      t={t}
      camFn={camFn}
      bg="#5a3a22"
      layers={[
        {
          depth: 0.9,
          node: (
            <g>
              <rect x={-800} y={-600} width={3600} height={2400} fill="#7a5232" />
              {Array.from({length: 24}, (_, i) => <path key={i} d={`M ${-800 + i * 150} -600 L ${-800 + i * 150} 1800`} stroke="#5a3a22" strokeWidth={8} />)}
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <g transform="translate(760 380) rotate(-3)">
                <Gazette w={380} h={500} name="THE DAILY NEWS" headline="DEPRESSION!" date="PERTH · 1930" />
              </g>
              {/* il cartellone del prezzo del grano */}
              <g transform="translate(1400 470)">
                <rect x={-370} y={-250} width={740} height={500} rx={10} fill="#2f3a2e" stroke={OUT} strokeWidth={10} />
                <rect x={-370} y={-250} width={740} height={500} rx={10} fill="none" stroke="#8a6440" strokeWidth={22} />
                <text x={0} y={-180} textAnchor="middle" fontFamily={FONT_STENCIL} fontSize={56} fill="#f3ead2">WHEAT · PRICE</text>
                <path d="M -320 -130 L -320 190 L 320 190" stroke="#f3ead2" strokeWidth={5} fill="none" opacity={0.7} />
                <path d={seg1.map((p, i) => `${i ? 'L' : 'M'} ${p[0]} ${p[1]}`).join(' ')} stroke="#f2c14e" strokeWidth={10} fill="none" strokeLinejoin="round" strokeLinecap="round" />
                {fall > 0 && (
                  <g>
                    <path d={`M 100 -60 L ${100 + fall * 190} ${-60 + fall * 290}`} stroke="#e8483a" strokeWidth={12} strokeLinecap="round" />
                    <path d={`M ${100 + fall * 190} ${-60 + fall * 290} l -46 -6 m 46 6 l 4 -44`} stroke="#e8483a" strokeWidth={12} strokeLinecap="round" opacity={fall > 0.9 ? 1 : 0} />
                  </g>
                )}
              </g>
              <P who="farmer" expr={fall > 0 ? 'surprised' : t > C.depression + 0.3 ? 'worried' : 'neutral'} x={330} y={1070} s={0.76} t={t} seed={1} look={1} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "…AND THEN CAME THE EMUS." */
export const EmusCome: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.emusCome, {x: 960, y: 640, z: 1.05}], [S.herd, {x: 1000, y: 620, z: 1.22}, 'sine.inOut']]);
  const heads = Array.from({length: 11}, (_, i) => ({x: 300 + i * 140 + (i % 2) * 30, at: C.emusCame + 0.15 + ((i * 7) % 11) * 0.06}));
  const spot = t > C.emusCame + 0.4;
  return (
    <Shot16
      id="emuscome"
      t={t}
      camFn={camFn}
      bg="#c8553a"
      layers={[
        ...outbackBack(t, {tone: 'sunset', sun: [1000, 560], horizon: 760}),
        {
          depth: 0.6,
          node: (
            <g>
              {heads.map((h, i) => {
                const k = ramp(t, h.at, h.at + 0.3, 'back.out(2)');
                return k > 0 ? <EmuAt key={i} x={h.x} y={870 + (1 - k) * 240} s={0.34} t={t} dir={i % 3 ? -1 : 1} expr="neutral" dark={1} seed={i + 40} tall={0.6} /> : null;
              })}
              {/* la cresta davanti nasconde i corpi */}
              <path d="M -1400 800 Q 200 760 960 790 Q 1700 770 3400 800 L 3400 1400 L -1400 1400 Z" fill="#8e4a30" />
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <Earth y={900} />
              <WheatField t={t} y0={930} y1={1180} rows={3} x0={-600} w={3200} gap={34} seed={6} />
              <P who="farmer" expr={spot ? 'surprised' : 'neutral'} x={620} y={1080} s={0.7} t={t} seed={1} look={spot ? 1 : 0.3} lookY={-0.3} tilt={spot ? -4 : 0} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "ABOUT TWENTY THOUSAND OF THEM." */
export const Herd: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.herd, {x: 960, y: 560, z: 1.0}], [S.ruler, {x: 960, y: 560, z: 1.06}, 'sine.inOut']]);
  const rows = [
    {n: 10, y: 830, s: 0.24, dark: 0.35, f: 2.0, x0: 2400, sp: 2600},
    {n: 7, y: 920, s: 0.4, dark: 0.15, f: 1.9, x0: 2500, sp: 2700},
    {n: 4, y: 1060, s: 0.66, dark: 0, f: 1.7, x0: 2700, sp: 3000},
  ];
  const tl = t - S.herd + 0.4;
  const count = spring(t, C.twentyK + 0.05, 0.5);
  const n = Math.round(mix(0, 20000, ramp(t, C.twentyK, C.twentyK + 1.0, 'power2.out')) / 100) * 100;
  return (
    <Shot16
      id="herd"
      t={t}
      camFn={camFn}
      bg="#f2a24e"
      hand={0.8}
      layers={[
        ...outbackBack(t, {horizon: 790}),
        {
          depth: 1,
          node: (
            <g>
              <Earth y={790} />
              {rows.map((r, ri) =>
                Array.from({length: r.n}, (_, i) => {
                  const rr = rand(ri * 31 + i);
                  const x = r.x0 + i * (r.sp / r.n) + rr() * 80 - emuX(tl, r.f, 'run', r.s);
                  const xx = ((x % (r.sp + 600)) + r.sp + 600) % (r.sp + 600) - 600;
                  return <EmuAt key={`${ri}${i}`} x={xx} y={r.y + rr() * 30} s={r.s} dir={-1} t={t} gait="run" phase={tl * r.f + rr()} expr={rr() > 0.5 ? 'happy' : 'neutral'} dark={r.dark} seed={ri * 10 + i} />;
                }),
              )}
              {Array.from({length: 8}, (_, i) => {
                const ph = (t * 0.8 + i / 8) % 1;
                return <circle key={i} cx={1900 - ((i * 300 + t * 600) % 2600)} cy={1000 - ph * 80} r={60 + ph * 100} fill="#d29a68" opacity={0.35 * (1 - ph)} />;
              })}
            </g>
          ),
        },
        {
          depth: 0.1,
          node:
            count > 0 ? (
              <g transform="translate(960 260)">
                <BigNumber n={n.toLocaleString('en-US')} k={count} size={200} />
                <text x={0} y={140} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={50} fill="#fbf6ea" stroke={OUT} strokeWidth={8} paintOrder="stroke" letterSpacing={6} opacity={clamp(count * 2)}>EMUS</text>
              </g>
            ) : (
              <g />
            ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "GIANT BIRDS, ALMOST TWO METERS TALL," */
export const Ruler: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.ruler, {x: 900, y: 860, z: 1.35}], [C.twoMeters + 0.2, {x: 960, y: 560, z: 1.0}, 'power2.inOut'], [S.speed, {x: 960, y: 550, z: 1.02}]]);
  const up = ramp(t, C.twoMeters, C.twoMeters + 0.5, 'power2.out');
  const groundY = 1040;
  const H = 650; // 2 m
  return (
    <Shot16
      id="ruler"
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
              {/* l'asta graduata */}
              <rect x={1140} y={groundY - H - 30} width={70} height={H + 30} fill="#f3ead2" stroke={OUT} strokeWidth={7} />
              {Array.from({length: 21}, (_, i) => <path key={i} d={`M 1140 ${groundY - (i * H) / 20} l ${i % 10 === 0 ? 70 : i % 5 === 0 ? 44 : 24} 0`} stroke={OUT} strokeWidth={i % 5 === 0 ? 6 : 3} />)}
              <text x={1230} y={groundY - H / 2 + 14} fontFamily={FONT_PRINT} fontWeight={700} fontSize={40} fill="#3a2416">1 m</text>
              <text x={1230} y={groundY - H + 14} fontFamily={FONT_TITLE} fontSize={60} fill="#c0303a" stroke={OUT} strokeWidth={6} paintOrder="stroke" opacity={0.4 + up * 0.6}>2 m</text>
              <EmuAt x={900} y={groundY} s={0.95} t={t} expr={up > 0.5 ? 'smug' : 'curious'} tall={0.8} look={0} seed={5} />
              <P who="farmer" expr={up > 0.3 ? 'surprised' : 'neutral'} x={560} y={groundY + 6} s={0.58} t={t} seed={1} look={1} lookY={-0.6 * up} tilt={-6 * up} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "THAT CAN RUN FIFTY KILOMETERS AN HOUR." */
export const Speed: React.FC<{t: number}> = ({t}) => {
  const tl = t - S.speed;
  const f = 2.2;
  const s = 0.8;
  const ex = 900 + emuX(tl, f, 'run', s);
  const camFn = (tt: number) => ({...camAt(tt, [[S.speed, {x: 960, y: 560, z: 1.04}], [S.fences, {x: 960, y: 560, z: 1.0}]]), x: 960 + emuX(tt - S.speed, f, 'run', s)});
  const kmh = mix(0, 50, ramp(t, C.fifty - 0.1, C.fifty + 0.6, 'power2.out')) + (t > C.fifty + 0.6 ? Math.sin(t * 20) * 0.8 : 0);
  const a = -120 + (kmh / 60) * 240;
  return (
    <Shot16
      id="speed"
      t={t}
      camFn={camFn}
      bg="#f2a24e"
      hand={0.9}
      blur={false}
      layers={[
        ...outbackBack(t, {horizon: 760, sun: [1300, 470]}),
        {
          depth: 1,
          node: (
            <g>
              <RedEarth y={800} x0={-1000} w={7600} h={1200} />
              {Array.from({length: 18}, (_, i) => (
                <g key={i} transform={`translate(${-600 + i * 420} ${880 + (i % 3) * 40})`}><Saltbush s={0.3 + (i % 2) * 0.1} seed={i + 1} t={t} /></g>
              ))}
              {Array.from({length: 40}, (_, i) => <ellipse key={`r${i}`} cx={-600 + i * 180 + (i % 4) * 30} cy={1020 + (i % 5) * 26} rx={20} ry={8} fill="#8a4428" opacity={0.7} />)}
              <EmuAt x={ex} y={1030} s={s} t={t} gait="run" phase={tl * f} expr="happy" seed={7} />
              <FootDust puffs={emuFootfalls(t, f, 'run', (x) => 900 + emuX(x - S.speed, f, 'run', s), 1, s)} y={1030} s={s} />
              {Array.from({length: 6}, (_, i) => <path key={`l${i}`} d={`M ${ex - 380 - i * 40} ${640 + i * 60} l ${-260 - (i % 2) * 80} 0`} stroke="#fff3d8" strokeWidth={7} opacity={0.5} strokeLinecap="round" />)}
            </g>
          ),
        },
        {
          depth: 0,
          node: (
            <g transform={`translate(1620 250) scale(${spring(t, C.canRun + 0.2, 0.45)})`}>
              <circle r={170} fill="#f3ead2" stroke={OUT} strokeWidth={10} />
              <circle r={150} fill="none" stroke="#c9b48a" strokeWidth={4} />
              {Array.from({length: 13}, (_, i) => {
                const aa = ((-120 + i * 20 - 90) * Math.PI) / 180;
                return <path key={i} d={`M ${Math.cos(aa) * 128} ${Math.sin(aa) * 128} L ${Math.cos(aa) * (i % 2 ? 112 : 100)} ${Math.sin(aa) * (i % 2 ? 112 : 100)}`} stroke={OUT} strokeWidth={i % 2 ? 3 : 6} />;
              })}
              {[0, 20, 40, 60].map((v) => {
                const aa = ((-120 + (v / 60) * 240 - 90) * Math.PI) / 180;
                return <text key={v} x={Math.cos(aa) * 78} y={Math.sin(aa) * 78 + 12} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={30} fill="#3a2416">{v}</text>;
              })}
              <path d="M -10 0 L 0 -130 L 10 0 Z" fill="#c0303a" stroke={OUT} strokeWidth={4} transform={`rotate(${a})`} />
              <circle r={16} fill="#3a2416" />
              <text x={0} y={90} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={52} fill="#c0303a">{Math.round(kmh)}</text>
              <text x={0} y={128} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={26} fill="#3a2416" letterSpacing={3}>KM/H</text>
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "THEY WALKED IN FROM THE DRY INLAND, FLATTENED FENCES, AND ATE THE WHEAT." */
export const Fences: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.fences, {x: 760, y: 600, z: 1.05}],
      [C.flattened, {x: 960, y: 640, z: 1.12}, 'sine.inOut'],
      [C.ateWheat + 0.2, {x: 1180, y: 700, z: 1.3}, 'power2.inOut'],
      [S.office, {x: 1200, y: 710, z: 1.34}],
    ]);
  const snap = ramp(t, C.flattened + 0.05, C.flattened + 0.3, 'power3.out');
  const birds = [0, 1, 2, 3].map((i) => {
    const at0 = S.fences - 0.6 + i * 0.45;
    const k = ramp(t, at0, C.flattened + 0.4 + i * 0.3, 'none');
    const k2 = ramp(t, C.flattened + 0.4 + i * 0.3, C.ateWheat + 0.4 + i * 0.2, 'sine.out');
    const x = mix(mix(120, 1000 + i * 90, k), 1150 + i * 150, k2);
    const y = mix(mix(860, 1000 + (i % 2) * 30, k), 1050 + (i % 2) * 40, k2);
    const s = mix(mix(0.32, 0.56, k), 0.64, k2);
    const moving = k < 1 || k2 < 1;
    return {x, y, s, moving, eat: t > C.ateWheat + 0.3 + i * 0.15};
  });
  return (
    <Shot16
      id="fences"
      t={t}
      camFn={camFn}
      bg="#f2a24e"
      layers={[
        ...outbackBack(t, {horizon: 760, tone: 'noon', sun: [700, 380]}),
        {
          depth: 1,
          node: (
            <g>
              <Earth y={800} />
              {[[-200, 900], [250, 880], [520, 920]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><Saltbush s={0.4} seed={i + 4} t={t} /></g>)}
              <g transform="translate(-300 870)"><GumTree x={0} y={0} s={0.6} seed={2} t={t} /></g>
              <Fence x0={700} x1={1600} y={990} s={0.8} snap={snap} t={t} />
              <WheatField t={t} y0={1020} y1={1260} rows={3} x0={900} w={2000} gap={32} seed={2} push={birds.map((b) => ({x: b.x, y: b.y, r: 140}))} />
              {birds.map((b, i) => (
                <EmuAt key={i} x={b.x} y={b.y} s={b.s} t={t} gait={b.moving ? 'walk' : 'stand'} phase={t * 1.3 + i * 0.3} expr={b.eat ? 'happy' : 'neutral'} peck={b.eat ? clamp(Math.sin(t * 4 + i) * 1.2) : 0} seed={i + 20} />
              ))}
              {snap > 0 && snap < 1 && <circle cx={1150} cy={900} r={60 + snap * 120} fill="#d29a68" opacity={0.5 * (1 - snap)} />}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "SO THE FARMERS ASKED THE GOVERNMENT FOR HELP." */
export const Office: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.office, {x: 960, y: 560, z: 1.05}], [C.govSent, {x: 1000, y: 520, z: 1.15}, 'sine.inOut'], [S.lineup, {x: 1010, y: 515, z: 1.18}]]);
  const plead = Math.sin(t * 6) * 6;
  return (
    <Shot16
      id="office"
      t={t}
      camFn={camFn}
      bg="#e8dcc0"
      layers={[
        {depth: 0.2, node: <rect x={-800} y={-600} width={3600} height={2400} fill="#9cc6dc" />},
        {
          depth: 1,
          node: (
            <g>
              {/* palazzo del governo: colonne, scalinata, la porta */}
              <rect x={-400} y={80} width={2700} height={820} fill="#e8dcc0" stroke={OUT} strokeWidth={10} />
              <path d="M -400 80 L 960 -120 L 2300 80 Z" fill="#d9ccb0" stroke={OUT} strokeWidth={10} strokeLinejoin="round" />
              {[-200, 120, 440, 1480, 1800, 2120].map((x) => <rect key={x} x={x - 50} y={180} width={100} height={700} fill="#f3ead2" stroke={OUT} strokeWidth={8} />)}
              <rect x={760} y={420} width={400} height={480} fill="#5a3a22" stroke={OUT} strokeWidth={10} />
              <rect x={600} y={240} width={720} height={110} rx={8} fill="#2f3a2e" stroke={OUT} strokeWidth={8} />
              <text x={960} y={312} textAnchor="middle" fontFamily={FONT_STENCIL} fontSize={56} fill="#f2c14e" letterSpacing={4}>DEPT. OF DEFENCE</text>
              {[0, 1, 2].map((i) => <rect key={i} x={-400} y={900 + i * 40} width={2700} height={40} fill={i % 2 ? '#cfc2a2' : '#d9ccb0'} stroke={OUT} strokeWidth={6} />)}
              {/* i contadini con la petizione */}
              {[{x: 540, s: 1}, {x: 1500, s: 3}, {x: 820, s: 2}].map((f, i) => (
                <P key={i} who="farmer" expr={i === 2 ? 'worried' : 'sad'} x={f.x} y={1090} s={0.66} t={t} seed={f.s} armR={i === 2 ? 60 + plead : 10} look={i === 0 ? 1 : i === 1 ? -1 : 0.6} />
              ))}
              <g transform={`translate(1140 ${790 + plead * 0.5}) rotate(${-2 + plead * 0.2})`}>
                <rect x={-200} y={-120} width={400} height={240} fill="#f3ead2" stroke={OUT} strokeWidth={6} />
                <text x={0} y={-60} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize={46} fill="#1f3a7a">PLEASE HELP!</text>
                <text x={0} y={-10} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize={34} fill="#1f3a7a">The emus are eating</text>
                <text x={0} y={30} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize={34} fill="#1f3a7a">all our wheat.</text>
                <text x={0} y={86} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize={30} fill="#1f3a7a">— the farmers</text>
              </g>
              <Stamp text="APPROVED" x={1200} y={850} p={ramp(t, C.govSent - 0.05, C.govSent + 0.12)} size={60} rot={-10} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "…THE ARMY. MAJOR MEREDITH, TWO SOLDIERS, TWO LEWIS MACHINE GUNS, AND TEN THOUSAND ROUNDS OF AMMUNITION." */
const arc = (t: number, at: number, d: number, from: [number, number], to: [number, number], h = 160) => {
  const k = ramp(t, at, at + d, 'sine.inOut');
  return {x: mix(from[0], to[0], k), y: mix(from[1], to[1], k) - Math.sin(Math.PI * k) * h, k, on: t >= at};
};
export const Lineup: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.lineup, {x: 780, y: 700, z: 1.38}],
      [C.theArmy + 0.6, {x: 980, y: 600, z: 1.05}, 'power2.inOut'],
      [C.meredith0, {x: 1220, y: 560, z: 1.22}, 'sine.inOut'],
      [C.twoSoldiers + 0.3, {x: 1360, y: 590, z: 1.12}, 'sine.inOut'],
      [C.twoLewis + 0.4, {x: 1360, y: 650, z: 1.12}, 'sine.inOut'],
      [C.tenThousand + 0.3, {x: 860, y: 600, z: 1.0}, 'power2.inOut'],
      [S.cartoon, {x: 880, y: 600, z: 1.02}],
    ]);
  const mer = arc(t, C.theArmy + 0.35, 0.55, [900, 770], [1260, 1040], 180);
  const sg = arc(t, C.twoSoldiers - 0.1, 0.5, [620, 760], [1450, 1040], 200);
  const gn = arc(t, C.twoSoldiers + 0.15, 0.5, [520, 760], [1630, 1040], 220);
  const gun = (i: number) => {
    const at = C.twoLewis + i * 0.25;
    const k = ramp(t, at - 0.3, at, 'power3.in');
    const b = t > at ? Math.abs(Math.sin((t - at) * 14)) * 30 * Math.exp(-(t - at) * 6) : 0;
    return {y: mix(-600, 1075, k) - b, on: t > at - 0.3};
  };
  const crates = Array.from({length: 10}, (_, i) => ({x: 180 + (i % 4) * 150 + (Math.floor(i / 4) % 2) * 75, y: 1040 - Math.floor(i / 4) * 120, at: C.tenThousand + i * 0.07}));
  const count = spring(t, C.tenThousand + 0.1, 0.5);
  const n = Math.round(mix(0, 10000, ramp(t, C.tenThousand, C.tenThousand + 1.0, 'power2.out')) / 100) * 100;
  return (
    <Shot16
      id="lineup"
      t={t}
      camFn={camFn}
      bg="#f2a24e"
      layers={[
        ...outbackBack(t, {horizon: 760, tone: 'noon', sun: [500, 360]}),
        {
          depth: 1,
          node: (
            <g>
              <Earth y={800} />
              <g transform="translate(760 1000)">
                <ArmyTruck s={0.9} t={t} driver={<g transform="translate(150 -250) scale(0.42)"><P who="meredith" expr="smug" x={0} y={0} s={1} t={t} seed={5} shadow={false} side={1} /></g>} />
              </g>
              {crates.map((c, i) => {
                const k = ramp(t, c.at - 0.25, c.at, 'power3.in');
                return t > c.at - 0.25 ? <g key={i} transform={`translate(${c.x} ${mix(c.y - 700, c.y, k)})`}><AmmoCrate label=".303" w={150} h={110} squash={t > c.at ? Math.exp(-(t - c.at) * 10) : 0} /></g> : null;
              })}
              {[0, 1].map((i) => {
                const g = gun(i);
                return g.on ? <g key={i} transform={`translate(${1360 + i * 260} ${g.y})`}><LewisGun t={t} s={0.55} /></g> : null;
              })}
              {mer.on && <P who="meredith" expr={mer.k < 1 ? 'excited' : 'smug'} x={mer.x} y={mer.y} s={0.62} t={t} seed={5} armR={mer.k < 1 ? 120 : mix(120, 150, ramp(t, C.meredith0, C.meredith0 + 0.3))} armL={mer.k < 1 ? 100 : 10} shadow={mer.k >= 1} />}
              {sg.on && <P who="sergeant" expr={sg.k < 1 ? 'excited' : 'smug'} x={sg.x} y={sg.y} s={0.58} t={t} seed={2} armL={sg.k < 1 ? 110 : 10} shadow={sg.k >= 1} />}
              {gn.on && <P who="gunner" expr={gn.k < 1 ? 'surprised' : 'happy'} x={gn.x} y={gn.y} s={0.58} t={t} seed={3} armR={gn.k < 1 ? 120 : 10} shadow={gn.k >= 1} />}
              {t > C.meredith0 && t < C.twoSoldiers + 0.2 && (
                <g transform={`translate(1260 230) scale(${spring(t, C.meredith0 + 0.05, 0.45)}) rotate(-3)`}>
                  <rect x={-280} y={-50} width={560} height={130} fill="#f3ead2" stroke={OUT} strokeWidth={5} />
                  <rect x={-280} y={-50} width={560} height={22} fill="#b3261e" />
                  <text x={0} y={22} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={44} fill="#2a2420" letterSpacing={2}>MAJOR G. P. W. MEREDITH</text>
                  <text x={0} y={62} textAnchor="middle" fontFamily="Special Elite, monospace" fontSize={26} fill="#4a3a2a">ROYAL AUSTRALIAN ARTILLERY</text>
                </g>
              )}
              {count > 0 && (
                <g transform="translate(440 430)">
                  <BigNumber n={n.toLocaleString('en-US')} k={count} size={150} />
                  <text x={0} y={110} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={44} fill="#fbf6ea" stroke={OUT} strokeWidth={7} paintOrder="stroke" letterSpacing={5} opacity={clamp(count * 2)}>ROUNDS</text>
                </g>
              )}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "IT SOUNDS LIKE A CARTOON." (cartone d'epoca: seppia, passo due, graffi) */
export const Cartoon: React.FC<{t: number}> = ({t}) => {
  const tt = Math.floor(t * 12) / 12;
  const tl = tt - S.cartoon;
  const camFn = () => ({x: 960, y: 600, z: 1.0});
  const ex = 500 + emuX(tl, 2.0, 'run', 0.6);
  const mx = 140 + stepX(tl, 2.4, 0.6);
  const r = rand(Math.floor(t * 12) * 31 + 7);
  return (
    <Shot16
      id="cartoon"
      t={tt}
      camFn={camFn}
      bg="#2a2018"
      hand={0}
      blur={false}
      filter="grayscale(1) sepia(0.55) contrast(1.3) brightness(1.06)"
      layers={[
        ...outbackBack(tt, {horizon: 760, rays: 0}),
        {
          depth: 1,
          node: (
            <g transform={`translate(0 ${(r() - 0.5) * 8})`}>
              <Earth y={800} />
              {[[300, 900], [1300, 880], [1800, 910]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><Saltbush s={0.35} seed={i + 2} t={tt} /></g>)}
              <EmuAt x={ex} y={1010} s={0.6} t={tt} gait="run" phase={tl * 2.0} expr="happy" seed={9} />
              <P who="meredith" expr="angry" x={mx} y={1030} s={0.6} t={tt} seed={5} side={1} walk={stepPhase(tl, 2.4)} />
              {/* graffi e polvere della pellicola */}
              {Array.from({length: 3}, (_, i) => <path key={i} d={`M ${r() * 1920} -200 L ${r() * 1920} 1300`} stroke="#f4ead2" strokeWidth={1.5 + r() * 2} opacity={0.35 + r() * 0.3} />)}
              {Array.from({length: 12}, (_, i) => <circle key={`d${i}`} cx={r() * 1920} cy={r() * 1080} r={1.5 + r() * 4} fill={i % 2 ? '#1a120a' : '#f4ead2'} opacity={0.7} />)}
            </g>
          ),
        },
        {depth: 0, node: <rect x={-40} y={-40} width={2000} height={1160} rx={220} fill="none" stroke="#120c08" strokeWidth={150} />},
      ]}
    />
  );
};
