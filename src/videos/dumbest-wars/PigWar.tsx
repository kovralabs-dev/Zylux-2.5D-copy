import React from 'react';
import {Pig, trotX} from '../../lib/Animals';
import {OUT, stepPhase, stepX} from '../../lib/Character';
import {FONT_HAND, FONT_PRINT, FONT_TITLE} from '../../lib/fonts';
import {camAt, clamp, mix, rand, ramp} from '../../lib/kit';
import {Layer2D} from '../../lib/World2D';
import {BigNumber} from '../../lib/propsDumb';
import {MapArrow, OfficeWall, Paper, Rowboat, Stamp, TearCalendar} from '../../lib/propsWW2';
import {Confetti, Musket} from '../../lib/setsHunt1807';
import {ATent, Bill, Bugle, BuntingLine, Cabin, FeastTable, Fir, FirHills, IslandGround, Mountains, PlankSign, PotatoPatch, RailFence, Redoubt, StraitMap} from '../../lib/setsSanJuan';
import {Flash, Puff, SailShip, Sea, SeaSky, ShipDeck, SkyTone, WavingFlag} from '../../lib/setsSea';
import {C, S} from './cues';
import {NameCard} from './Jenkins';
import {P, Shot16, antic, handPos, lip, spring} from './kit';
import {RankCard} from './rank';

/* =====================================================================
 * 3 · LA GUERRA DEL MAIALE (3:50–5:42): isola di San Juan, 1859. Il maiale nero nell'orto di Cutlar, lo sparo (fuori
 * campo: volano via gli uccelli), Griffin e la Hudson's Bay Company, l'escalation (66 soldati → 461 + 14 cannoni contro
 * 5 navi, 70 cannoni, 2.000 uomini), l'ammiraglio Baynes che si rifiuta, dodici anni di "occupazione" con le feste
 * insieme, il Kaiser che decide, la lapide del maiale e Pickett a Gettysburg (in seppia, con rispetto).
 * ===================================================================== */

/** Fondale dell'isola: cielo, monti innevati (Mount Baker), colline di abeti; il livello 1 lo aggiunge la scena. */
const islandBack = (t: number, id: string, o: {horizon?: number; tone?: SkyTone; sun?: [number, number]} = {}): Layer2D[] => {
  const {horizon = 660, tone = 'day', sun = [1450, 240]} = o;
  return [
    {depth: 0.15, node: <SeaSky id={id} t={t} tone={tone} horizon={horizon + 40} sun={sun} clouds={6} x0={-1400} w={4800} />},
    {depth: 0.3, node: <Mountains x0={-1400} w={4800} y={horizon} s={1} haze={tone === 'sunset' ? 0.5 : 0.4} />},
    {depth: 0.5, node: <FirHills x0={-1400} w={4800} y={horizon - 10} t={t} tone={2} seed={4} s={0.6} />},
    {depth: 0.75, node: <FirHills x0={-1400} w={4800} y={horizon + 70} t={t} tone={1} seed={8} s={0.9} />},
  ];
};

/** Maiale nero di San Juan in (x, y) con scala s; dir -1 = guarda a sinistra. */
const PigAt: React.FC<{x: number; y: number; s: number; dir?: 1 | -1} & React.ComponentProps<typeof Pig>> = ({x, y, s, dir = 1, ...p}) => (
  <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`}>
    <Pig fur="black" {...p} />
  </g>
);

/** Cartellino col nome che entra "a molla". */
const Tag: React.FC<{t: number; at: number; x: number; y: number; name: string; role: string; w?: number; until?: number}> = ({t, at, x, y, name, role, w, until = 1e9}) => {
  const k = spring(t, at, 0.5) * (1 - ramp(t, until, until + 0.25, 'power2.in'));
  return k > 0 ? <g transform={`translate(${x} ${y}) scale(${k}) rotate(-3)`}><NameCard name={name} role={role} w={w} /></g> : null;
};

/** Bandiera che cade dall'alto e si pianta nel terreno (at = momento dell'impatto), poi oscilla e si assesta. */
const DropFlag: React.FC<{t: number; at: number; x: number; y: number; kind: 'us1859' | 'union' | 'whiteEnsign'; w?: number; h?: number; pole?: number; lean?: number; seed?: number}> = ({t, at, x, y, kind, w = 200, h = 128, pole = 380, lean = 0, seed = 1}) => {
  if (t < at - 0.32) return null;
  const k = ramp(t, at - 0.32, at, 'power3.in');
  const wob = t > at ? Math.sin((t - at) * 16) * 9 * Math.exp(-(t - at) * 4) : 0;
  return (
    <g>
      <g transform={`translate(${x} ${y - (1 - k) * 1000}) rotate(${wob + lean})`}>
        <WavingFlag kind={kind} t={t} w={w} h={h} pole={pole} seed={seed} />
      </g>
      {t > at && <Puff x={x} y={y} t={t} at={at} s={0.7} dir={0} />}
    </g>
  );
};

/* ---------------------------------------------------------------- 3 · cartello */
export const Rank3: React.FC<{t: number}> = ({t}) => (
  <RankCard
    t={t}
    start={S.rank3}
    numAt={C.number3}
    titleAt={C.pigTitle}
    n="3"
    title="THE PIG WAR"
    years="1859"
    icon={<g transform="translate(-40 80) scale(0.5)"><Pig fur="black" expr="happy" chew={0.6} t={t} /></g>}
    tone="#24402c"
  />
);

/* ---------------------------------------------------------------- "IT'S 1859, ON SAN JUAN ISLAND, A TINY ISLAND BETWEEN THE UNITED STATES AND BRITISH CANADA." */
export const PnwMap: React.FC<{t: number}> = ({t}) => {
  // mappa 1400×980 in (260, 50): l'isola (520, 380 nella mappa) cade in (988, 582)
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.pnwMap, {x: 960, y: 540, z: 1.0, r: -1}],
      [C.sanJuan - 0.1, {x: 975, y: 555, z: 1.1, r: 0}, 'sine.inOut'],
      [C.sanJuan + 0.7, {x: 988, y: 582, z: 1.7, r: 0}, 'power2.inOut'],
      [C.tiny + 0.35, {x: 988, y: 582, z: 2.4, r: 1}, 'power3.inOut'],
      [C.usCanada + 0.6, {x: 1000, y: 470, z: 1.05, r: 0}, 'power2.inOut'],
      [S.twoFlags, {x: 1010, y: 470, z: 1.1, r: 0}],
    ]);
  const us = spring(t, C.usCanada + 0.1, 0.5);
  const uk = spring(t, C.usCanada + 0.9, 0.5);
  const tiny = ramp(t, C.tiny + 0.1, C.tiny + 0.5);
  return (
    <Shot16
      id="pnwmap"
      t={t}
      camFn={camFn}
      bg="#2a3a2e"
      layers={[
        {depth: 0.85, node: <rect x={-800} y={-600} width={3600} height={2400} fill="#34463a" />},
        {
          depth: 1,
          node: (
            <g>
              <g transform="translate(260 50)">
                <StraitMap w={1400} h={980} t={t} hl={ramp(t, C.sanJuan, C.sanJuan + 0.8)} />
              </g>
              <Stamp text="1859" x={450} y={330} p={ramp(t, C.y1859 - 0.05, C.y1859 + 0.12)} size={80} rot={-8} />
              {tiny > 0 && (
                <g opacity={tiny * (1 - ramp(t, C.usCanada, C.usCanada + 0.3))}>
                  <text x={1095} y={520} fontFamily={FONT_HAND} fontWeight={700} fontSize={40} fill="#c0303a" transform="rotate(-8 1095 520)">tiny!</text>
                  <path d="M 1092 528 Q 1070 545 1060 560" stroke="#c0303a" strokeWidth={4} fill="none" strokeLinecap="round" />
                </g>
              )}
              {uk > 0 && <g transform={`translate(1240 190) scale(${uk})`}><WavingFlag kind="union" t={t} w={110} h={70} pole={150} seed={2} /></g>}
              {us > 0 && <g transform={`translate(1324 638) scale(${us})`}><WavingFlag kind="us1859" t={t} w={110} h={70} pole={150} seed={5} /></g>}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "AND HERE'S THE PROBLEM: BOTH COUNTRIES THINK THE ISLAND IS THEIRS." */
export const TwoFlags: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.twoFlags, {x: 960, y: 560, z: 1.18}],
      [C.both, {x: 930, y: 520, z: 1.28}, 'sine.inOut'],
      [C.theirs + 0.3, {x: 960, y: 500, z: 1.42}, 'power2.inOut'],
      [S.fence, {x: 960, y: 500, z: 1.48}],
    ]);
  const usAt = C.both + 0.25;
  const ukAt = C.theirs + 0.1;
  // le due bandiere si spintonano: si inclinano insieme, ora verso una ora verso l'altra
  const shove = t > ukAt + 0.25 ? Math.sin((t - ukAt - 0.25) * 6.5) * 7 * ramp(t, ukAt + 0.25, ukAt + 0.6) : 0;
  const q = spring(t, C.problem + 0.15, 0.4) * (1 - ramp(t, usAt - 0.2, usAt));
  return (
    <Shot16
      id="twoflags"
      t={t}
      camFn={camFn}
      bg="#7fb2d6"
      layers={[
        {depth: 0.15, node: <SeaSky id="tf" t={t} tone="day" horizon={700} sun={[1500, 220]} clouds={7} x0={-1200} w={4400} />},
        {depth: 0.35, node: <Mountains x0={-1200} w={4400} y={700} s={0.7} haze={0.5} />},
        {
          depth: 1,
          node: (
            <g>
              <Sea id="tfs" t={t} horizon={700} x0={-1200} w={4400} y1={1400} tone="day" />
              {/* l'isola */}
              <path d="M 180 840 Q 520 560 960 530 Q 1400 560 1740 840 Q 960 880 180 840 Z" fill="#8fb25a" stroke={OUT} strokeWidth={10} strokeLinejoin="round" />
              <path d="M 300 800 Q 600 640 960 620 Q 1320 640 1620 800" stroke="#7a9a4a" strokeWidth={14} fill="none" opacity={0.6} />
              <path d="M 170 846 Q 960 900 1750 846" stroke="#eef7f8" strokeWidth={12} fill="none" opacity={0.8} strokeLinecap="round" />
              {[[420, 770, 200, 1], [560, 690, 250, 2], [700, 640, 210, 3], [1240, 650, 220, 4], [1390, 700, 250, 5], [1530, 780, 190, 6]].map(([x, y, h, sd]) => <Fir key={sd} x={x} y={y} h={h} t={t} seed={sd} />)}
              <DropFlag t={t} at={usAt} x={880} y={548} kind="us1859" lean={shove} seed={1} />
              <DropFlag t={t} at={ukAt} x={1050} y={548} kind="union" lean={shove} seed={4} />
              {q > 0 && <text x={960} y={330} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={190 * q} fill="#c0303a" stroke={OUT} strokeWidth={10} paintOrder="stroke">?</text>}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "SO AMERICAN AND BRITISH SETTLERS LIVE SIDE BY SIDE, WAITING FOR SOMEONE TO MAKE A MISTAKE." */
/** Staccionata che entra in profondità (vista di scorcio): pali sempre più piccoli verso il fondo. */
const FenceDepth: React.FC<{x0: number; y0: number; x1: number; y1: number; n?: number; h0?: number; h1?: number}> = ({x0, y0, x1, y1, n = 6, h0 = 210, h1 = 80}) => {
  const pts = Array.from({length: n}, (_, i) => {
    const k = i / (n - 1);
    return {x: mix(x0, x1, k), y: mix(y0, y1, k), h: mix(h0, h1, k)};
  }).reverse();
  return (
    <g>
      {[0.35, 0.72].map((r) => (
        <g key={r}>
          <path d={`M ${pts[0].x} ${pts[0].y - pts[0].h * r} L ${pts[n - 1].x} ${pts[n - 1].y - pts[n - 1].h * r}`} stroke={OUT} strokeWidth={22} strokeLinecap="round" />
          <path d={`M ${pts[0].x} ${pts[0].y - pts[0].h * r} L ${pts[n - 1].x} ${pts[n - 1].y - pts[n - 1].h * r}`} stroke="#a87a4a" strokeWidth={13} strokeLinecap="round" />
        </g>
      ))}
      {pts.map((p, i) => <rect key={i} x={p.x - p.h * 0.08} y={p.y - p.h} width={p.h * 0.16} height={p.h} fill="#8a6440" stroke={OUT} strokeWidth={6} />)}
    </g>
  );
};

export const FenceScene: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.fence, {x: 960, y: 560, z: 1.0}],
      [C.waiting, {x: 960, y: 600, z: 1.14}, 'sine.inOut'],
      [C.mistake + 0.2, {x: 1000, y: 650, z: 1.3}, 'power2.inOut'],
      [S.cutlarDoor, {x: 1010, y: 655, z: 1.34}],
    ]);
  const wait = t > C.waiting - 0.1;
  const pigT = t - (C.mistake - 0.35);
  const pigX = 1210 - (pigT > 0 ? trotX(pigT, 2.2, 64 * 0.32) : 0);
  const seen = t > C.mistake + 0.35;
  // gli occhi che si studiano: scatti di sguardo, non uno scorrimento continuo
  const dart = Math.sin(Math.floor(t * 1.6) * 2.3) > 0 ? 1 : 0.6;
  return (
    <Shot16
      id="fence"
      t={t}
      camFn={camFn}
      bg="#7fb2d6"
      layers={[
        ...islandBack(t, 'fn'),
        {
          depth: 1,
          node: (
            <g>
              <IslandGround x0={-1200} w={4400} y0={860} y1={1500} t={t} seed={5} />
              <Cabin x={380} y={900} s={0.55} t={t} />
              <g transform="translate(1560 900) scale(-1 1)"><Cabin x={0} y={0} s={0.55} t={t + 3} /></g>
              <g transform="translate(130 905)"><WavingFlag kind="us1859" t={t} w={150} h={96} pole={330} seed={1} /></g>
              <g transform="translate(1800 905)"><WavingFlag kind="union" t={t} w={150} h={96} pole={330} seed={3} dir={-1} /></g>
              <FenceDepth x0={930} y0={1130} x1={985} y1={800} />
              {pigT > 0 && <PigAt x={pigX} y={935} s={0.32} dir={-1} expr="happy" phase={pigT * 2.2} t={t} />}
              <P who="cutlar" expr={seen ? 'angry' : wait ? 'sly' : 'annoyed'} x={640} y={1010} s={0.6} t={t} seed={1} look={seen ? 1 : dart} tilt={wait ? 4 : 0} armL={wait ? 14 : 6} />
              <P who="griffin" expr={seen ? 'surprised' : wait ? 'sly' : 'annoyed'} x={1290} y={1010} s={0.6} t={t} seed={2} look={seen ? -0.6 : -dart} tilt={wait ? -4 : 0} armR={wait ? 14 : 6} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "ON JUNE FIFTEENTH, AN AMERICAN FARMER NAMED LYMAN CUTLAR FINDS A PIG IN HIS GARDEN." */
export const CutlarDoor: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.cutlarDoor, {x: 560, y: 640, z: 1.45}],
      [C.cutlar0, {x: 650, y: 620, z: 1.33}, 'sine.inOut'],
      [C.pigGarden + 0.15, {x: 1100, y: 640, z: 1.2}, 'power2.inOut'],
      [S.potatoes, {x: 1150, y: 650, z: 1.24}],
    ]);
  const open = ramp(t, C.cutlar0 - 0.75, C.cutlar0 - 0.35, 'power2.out');
  const out = ramp(t, C.cutlar0 - 0.45, C.cutlar0 + 0.3, 'power2.out');
  const yawn = t > C.cutlar0 - 0.3 && t < C.pigGarden - 0.1 ? ramp(t, C.cutlar0 - 0.3, C.cutlar0 + 0.1) * (0.6 + 0.2 * Math.sin(t * 3)) : undefined;
  const spot = t > C.pigGarden - 0.05;
  const tear = ramp(t, C.june + 0.15, C.june + 1.0, 'power1.in');
  const stretch = yawn !== undefined ? 150 : spot ? mix(150, 40, ramp(t, C.pigGarden - 0.05, C.pigGarden + 0.25)) : 10;
  return (
    <Shot16
      id="cutlardoor"
      t={t}
      camFn={camFn}
      bg="#f2c9a0"
      layers={[
        ...islandBack(t, 'cd', {tone: 'sunset', sun: [260, 380]}),
        {
          depth: 1,
          node: (
            <g>
              <IslandGround x0={-1200} w={4400} y0={880} y1={1500} t={t} seed={7} />
              <Cabin x={640} y={900} s={0.85} t={t} open={open}>
                {open > 0.2 && (
                  <P who="cutlar" expr={spot ? 'surprised' : 'sleepy'} x={-85 + out * 55} y={mix(-12, 74, out)} s={mix(0.6, 0.74, out)} t={t} seed={1} shadow={out > 0.6} mouthOpen={yawn} armL={stretch} armR={stretch} look={spot ? 1 : 0} />
                )}
              </Cabin>
              {/* calendario a strappo sulla parete: vola via il 14 */}
              <TearCalendar x={430} y={735} s={0.5} top="JUNE" big="15" sub="1859" rot={-4} />
              {tear < 1 && (
                <g transform={`translate(${430 + tear * 260} ${745 + tear * 260 - Math.sin(tear * Math.PI) * 120}) rotate(${-4 + tear * 220}) scale(0.5)`}>
                  <rect x={-120} y={-80} width={240} height={220} fill="#f4efe2" stroke={OUT} strokeWidth={6} />
                  <text x={0} y={90} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={150} fill="#2a2420">14</text>
                </g>
              )}
              <PotatoPatch x={1420} y={890} w={820} rows={3} t={t} dug={0.35} s={0.8} />
              <PigAt x={1360} y={1000} s={0.46} expr={spot ? 'sly' : 'happy'} chew={1} t={t} look={spot ? -1 : 0} />
              <Tag t={t} at={C.cutlar0 + 0.15} x={920} y={330} name="LYMAN CUTLAR" role="AMERICAN FARMER" w={480} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "EATING HIS POTATOES. AGAIN." */
export const Potatoes: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.potatoes, {x: 860, y: 610, z: 1.22}],
      [C.again - 0.05, {x: 880, y: 620, z: 1.3}, 'sine.inOut'],
      [C.again + 0.22, {x: 1640, y: 660, z: 1.45}, 'power3.inOut'],
      [S.shot, {x: 1660, y: 660, z: 1.5}],
    ]);
  const r = rand(11);
  const bits = Array.from({length: 7}, () => ({ph: r(), vx: 120 + r() * 160, vy: 260 + r() * 140}));
  const mark = ramp(t, C.again + 0.25, C.again + 0.5);
  const peek = spring(t, C.again + 0.3, 0.45);
  return (
    <Shot16
      id="potatoes"
      t={t}
      camFn={camFn}
      bg="#f2c9a0"
      layers={[
        ...islandBack(t, 'pt', {tone: 'sunset', sun: [260, 380]}),
        {
          depth: 1,
          node: (
            <g>
              <IslandGround x0={-1200} w={4400} y0={860} y1={1500} t={t} seed={7} />
              <PotatoPatch x={820} y={850} w={1300} rows={2} t={t} dug={0.7} s={1.2} />
              <PigAt x={760} y={1000} s={1.0} expr="happy" chew={1} t={t} look={0.5} />
              {/* pezzetti di patata che volano via dal muso */}
              {bits.map((b, i) => {
                const ph = (t * 1.3 + b.ph) % 1;
                return <ellipse key={i} cx={1010 + b.vx * ph} cy={800 - b.vy * ph + 520 * ph * ph} rx={11} ry={8} fill="#d8b878" stroke={OUT} strokeWidth={3} opacity={1 - ph} />;
              })}
              {/* la staccionata con le tacche di gesso: una per ogni visita del maiale */}
              <P who="cutlar" expr="annoyed" x={2020} y={1070 + (1 - peek) * 260} s={0.62} t={t} seed={1} look={-1} shadow={false} />
              <RailFence x0={1380} x1={2300} y={940} s={1.1} tally={12} />
              <text x={1560} y={700} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize={46} fill="#fbf6ea" transform="rotate(-3 1560 700)">PIG VISITS</text>
              {mark > 0 && <path d={`M ${1380 + (2 * 100 + 44 + 2 * 16) * 1.1} ${940 - 130 * 1.1} l 0 ${46 * 1.1 * mark}`} stroke="#fbf6ea" strokeWidth={7} strokeLinecap="round" />}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "SO HE SHOOTS IT." (lo sparo resta fuori campo: volano via gli uccelli) */
export const ShotScene: React.FC<{t: number}> = ({t}) => {
  const fire = C.shoots + 0.32;
  const camFn = (tt: number) => camAt(tt, [[S.shot, {x: 760, y: 610, z: 1.28}], [fire, {x: 780, y: 600, z: 1.34}, 'sine.inOut'], [fire + 0.25, {x: 860, y: 580, z: 1.18}, 'power2.out'], [S.griffin, {x: 880, y: 570, z: 1.15}]]);
  const kick = t > fire ? Math.exp(-(t - fire) * 7) * Math.sin(Math.min(1, (t - fire) * 10) * Math.PI) : 0;
  const [, hy] = handPos(660, 1040, 0.72, 1, 82);
  const birds = Array.from({length: 12}, (_, i) => {
    const r = rand(i + 40);
    return {a: -0.5 - r() * 2.1, v: 300 + r() * 380, d: r() * 0.15, f: 9 + r() * 5};
  });
  return (
    <Shot16
      id="shot"
      t={t}
      camFn={camFn}
      bg="#f2c9a0"
      layers={[
        ...islandBack(t, 'sh', {tone: 'sunset', sun: [260, 380]}),
        {
          depth: 1,
          node: (
            <g>
              <IslandGround x0={-1200} w={4400} y0={880} y1={1500} t={t} seed={7} />
              <Fir x={1460} y={900} h={560} t={t} seed={3} />
              <Fir x={1720} y={920} h={470} t={t} seed={4} />
              {t > fire &&
                birds.map((b, i) => {
                  const dt = t - fire - b.d;
                  if (dt < 0) return null;
                  const x = 1500 + Math.cos(b.a) * b.v * dt;
                  const y = 560 + Math.sin(b.a) * b.v * dt;
                  const fl = Math.sin(dt * b.f * 2);
                  return <path key={i} d={`M ${x - 22} ${y} Q ${x - 10} ${y - 16 * fl} ${x} ${y} Q ${x + 10} ${y - 16 * fl} ${x + 22} ${y}`} stroke="#2a2420" strokeWidth={6} fill="none" strokeLinecap="round" />;
                })}
              <P who="cutlar" expr="angry" x={660} y={1040} s={0.72} t={t} seed={1} look={1} armR={82} tilt={-kick * 6} />
              <g transform={`translate(${700 - kick * 26} ${hy + 6}) rotate(${-2 - kick * 9}) scale(0.9)`}>
                <Musket len={560} />
              </g>
              <Flash x={700 + 0.9 * 560} y={hy - 6} t={t} at={fire} s={1.2} />
              <Puff x={760 + 0.9 * 560} y={hy - 10} t={t} at={fire} s={1.1} dir={1} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "THE PIG BELONGED TO AN IRISHMAN WORKING FOR THE BRITISH HUDSON'S BAY COMPANY." */
const Sheep: React.FC<{x: number; y: number; s?: number; t: number; seed?: number}> = ({x, y, s = 1, t, seed = 0}) => {
  const graze = Math.sin(t * 1.5 + seed) > 0.3 ? 14 : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[-50, -20, 30, 55].map((lx) => <path key={lx} d={`M ${lx} -30 L ${lx} 0`} stroke={OUT} strokeWidth={9} strokeLinecap="round" />)}
      <ellipse cx={0} cy={-62} rx={86} ry={50} fill="#f6f1e4" stroke={OUT} strokeWidth={7} />
      {[-50, -10, 30].map((cx) => <circle key={cx} cx={cx} cy={-104} r={20} fill="#f6f1e4" stroke={OUT} strokeWidth={5} />)}
      <ellipse cx={92} cy={-70 + graze} rx={28} ry={34} fill="#3a3436" stroke={OUT} strokeWidth={6} transform={`rotate(${graze * 2} 92 ${-70 + graze})`} />
    </g>
  );
};

export const GriffinScene: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.griffin, {x: 920, y: 580, z: 1.25}],
      [C.irishman, {x: 880, y: 560, z: 1.2}, 'sine.inOut'],
      [C.hudson + 0.25, {x: 1170, y: 545, z: 1.04}, 'power2.inOut'],
      [S.haggle, {x: 1190, y: 545, z: 1.05}],
    ]);
  const frame = spring(t, C.belonged + 0.2, 0.5);
  const arm = mix(8, 62, frame);
  const [fx, fy] = handPos(880, 1040, 0.72, 1, arm);
  const sign = spring(t, C.hudson + 0.05, 0.5);
  return (
    <Shot16
      id="griffin"
      t={t}
      camFn={camFn}
      bg="#7fb2d6"
      layers={[
        ...islandBack(t, 'gr'),
        {
          depth: 1,
          node: (
            <g>
              <IslandGround x0={-1200} w={4400} y0={860} y1={1500} t={t} seed={9} tone="green" />
              <g transform="translate(1900 880) scale(-1 1)"><Cabin x={0} y={0} s={0.5} t={t} /></g>
              <Sheep x={1720} y={940} s={0.5} t={t} seed={1} />
              <Sheep x={300} y={920} s={0.45} t={t} seed={2} />
              <g transform="translate(2060 890)"><WavingFlag kind="union" t={t} w={160} h={100} pole={360} seed={2} dir={-1} /></g>
              {sign > 0 && (
                <g transform={`translate(0 ${(1 - sign) * 320})`}>
                  <PlankSign x={1590} y={700} text="HUDSON'S BAY COMPANY" sub="BELLE VUE FARM · SAN JUAN" w={600} s={0.9} rot={-2} />
                </g>
              )}
              {t > C.hudson + 0.05 && t < C.hudson + 1.2 && <Puff x={1590} y={930} t={t} at={C.hudson + 0.1} s={0.55} dir={0} />}
              <P who="griffin" expr={t > C.irishman + 0.2 ? 'angry' : 'sad'} x={880} y={1040} s={0.72} t={t} seed={2} armR={arm} look={t > C.hudson ? 1 : 0} />
              {/* il ritratto del maiale, col nastro nero */}
              {frame > 0 && (
                <g transform={`translate(${fx + 50} ${fy - 70}) rotate(${4 + Math.sin(t * 2) * 2}) scale(${frame})`}>
                  <rect x={-130} y={-105} width={260} height={210} rx={6} fill="#c9a24a" stroke={OUT} strokeWidth={7} />
                  <rect x={-108} y={-84} width={216} height={168} fill="#f2e6c8" stroke={OUT} strokeWidth={4} />
                  <g transform="translate(-30 70) scale(0.4)"><Pig fur="black" expr="happy" t={t} /></g>
                  <path d="M 70 -105 L 130 -45 L 130 -15 L 40 -105 Z" fill="#1a1416" />
                </g>
              )}
              <Tag t={t} at={C.irishman + 0.1} x={640} y={300} name="CHARLES GRIFFIN" role="IRISHMAN · HUDSON'S BAY COMPANY" w={560} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "CUTLAR OFFERS TEN DOLLARS. THE OWNER REPORTEDLY WANTS A HUNDRED." */
export const Haggle: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.haggle, {x: 960, y: 560, z: 1.05}],
      [C.tenDollars + 0.25, {x: 790, y: 590, z: 1.25}, 'power2.inOut'],
      [C.hundred - 0.08, {x: 1090, y: 520, z: 1.25}, 'power2.inOut'],
      [S.arrest, {x: 1110, y: 510, z: 1.3}],
    ]);
  const offer = antic(t, C.tenDollars + 0.15, 0.4);
  const armC = mix(8, 74, offer);
  const [bx, by] = handPos(600, 1040, 0.72, 1, armC);
  const big = spring(t, C.hundred + 0.05, 0.45);
  const shock = t > C.hundred + 0.2;
  return (
    <Shot16
      id="haggle"
      t={t}
      camFn={camFn}
      bg="#7fb2d6"
      layers={[
        ...islandBack(t, 'hg'),
        {
          depth: 1,
          node: (
            <g>
              <IslandGround x0={-1200} w={4400} y0={860} y1={1500} t={t} seed={5} />
              <RailFence x0={-400} x1={2400} y={900} s={0.7} />
              <P who="cutlar" expr={shock ? 'surprised' : offer > 0.5 ? 'happy' : 'neutral'} x={600} y={1040} s={0.72} t={t} seed={1} armR={armC} look={1} mouthOpen={lip(t, C.tenDollars, C.tenDollars + 1.0)} />
              {offer > 0.05 && <Bill x={bx + 70} y={by - 30} amount="$10" s={0.62} rot={-8 + Math.sin(t * 7) * 4} />}
              <P who="griffin" expr={big > 0.3 ? 'smug' : 'annoyed'} x={1320} y={1040} s={0.72} t={t} seed={2} look={-1} armR={big > 0 ? mix(8, 150, big) : 8} armL={8} />
              {big > 0 && (
                <g transform={`translate(1360 250) scale(${big}) rotate(${-4 + Math.sin(t * 3) * 3})`}>
                  <Bill x={0} y={0} amount="$100" s={1.25} />
                </g>
              )}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "AND WHEN THE BRITISH THREATEN TO ARREST CUTLAR," */
export const Arrest: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.arrest, {x: 960, y: 520, z: 1.04}], [C.arrest, {x: 980, y: 560, z: 1.12}, 'power2.out'], [S.callArmy, {x: 990, y: 570, z: 1.18}]]);
  const slide = ramp(t, S.arrest - 0.1, C.threaten + 0.5, 'power3.out');
  const peek = spring(t, C.arrest + 0.25, 0.4);
  return (
    <Shot16
      id="arrest"
      t={t}
      camFn={camFn}
      bg="#3a2e24"
      layers={[
        {depth: 0.85, node: <OfficeWall x={-600} y={-300} w={3200} h={1200} tone="green" />},
        {
          depth: 1,
          node: (
            <g>
              <g transform="translate(1660 900)"><WavingFlag kind="union" t={t} w={260} h={160} pole={640} seed={3} dir={-1} /></g>
              {/* il tavolo */}
              <rect x={-600} y={820} width={3200} height={500} fill="#6a4428" stroke={OUT} strokeWidth={10} />
              <path d="M -600 860 L 2600 860" stroke="#7a5432" strokeWidth={10} />
              <P who="cutlar" expr="worried" x={300} y={1230 - peek * 40} s={0.78} t={t} seed={1} look={1} shadow={false} />
              <g transform={`translate(${mix(1900, 980, slide)} 520) rotate(${mix(14, -3, slide)})`}>
                <Paper x={0} y={0} w={540} h={660} title="WARRANT" lines={['FOR THE ARREST OF', 'LYMAN CUTLAR', '', 'CHARGE:', 'SHOOTING A PIG']} size={36} />
              </g>
              <Stamp text="ARREST" x={1000} y={700} p={ramp(t, C.arrest - 0.05, C.arrest + 0.12)} size={96} rot={-12} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "THE AMERICANS CALL THE ARMY." */
export const CallArmy: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.callArmy, {x: 920, y: 540, z: 1.06}], [S.landing, {x: 960, y: 520, z: 1.28}, 'power2.out']]);
  const blow = ramp(t, C.callArmy - 0.05, C.callArmy + 0.2);
  return (
    <Shot16
      id="callarmy"
      t={t}
      camFn={camFn}
      bg="#7fb2d6"
      hand={0.8}
      layers={[
        {depth: 0.15, node: <SeaSky id="ca" t={t} tone="day" horizon={760} sun={[300, 200]} clouds={6} x0={-1200} w={4400} />},
        {
          depth: 1,
          node: (
            <g>
              <IslandGround x0={-1200} w={4400} y0={900} y1={1500} t={t} seed={3} />
              <g transform="translate(1400 1000)"><WavingFlag kind="us1859" t={t} w={620} h={390} pole={940} seed={2} /></g>
              <P who="usSoldier" expr="excited" x={820} y={1080} s={0.86} t={t} seed={4} tilt={-7 * blow} armR={70} armL={10} />
              <g transform={`translate(${846} ${612}) rotate(-16) scale(1.35 -1.35)`}>
                <Bugle x={0} y={0} />
              </g>
              {/* il richiamo: onde e note che escono dal padiglione */}
              {blow > 0 &&
                Array.from({length: 6}, (_, i) => {
                  const ph = (t * 1.6 + i / 6) % 1;
                  const x = 1150 + ph * 520;
                  const y = 470 - ph * 180 + Math.sin(ph * 9 + i) * 20;
                  return i % 2 ? (
                    <path key={i} d={`M ${x} ${y - 60} Q ${x + 30} ${y} ${x} ${y + 60}`} stroke="#fbf6ea" strokeWidth={8} fill="none" opacity={1 - ph} strokeLinecap="round" />
                  ) : (
                    <text key={i} x={x} y={y} fontFamily="serif" fontSize={80} fill="#2a2420" stroke="#fbf6ea" strokeWidth={4} paintOrder="stroke" opacity={1 - ph}>♪</text>
                  );
                })}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "CAPTAIN GEORGE PICKETT LANDS WITH SIXTY-SIX SOLDIERS." */
export const Landing: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.landing, {x: 640, y: 620, z: 1.22}],
      [C.pickett0 + 1.0, {x: 860, y: 620, z: 1.2}, 'sine.inOut'],
      [C.sixtySix, {x: 1100, y: 560, z: 1.0}, 'power2.inOut'],
      [S.escalate, {x: 1130, y: 560, z: 1.0}],
    ]);
  const land = C.pickett0 + 0.6;
  const bk = ramp(t, S.landing - 0.3, land, 'power2.out');
  const bx = mix(-260, 640, bk);
  const bump = t > land ? Math.sin((t - land) * 14) * 3 * Math.exp(-(t - land) * 5) : 0;
  const by = 880 + Math.sin(t * 2) * 5 * (1 - ramp(t, land - 0.2, land));
  const hopAt = C.pickett0 + 0.95;
  const hk = ramp(t, hopAt, hopAt + 0.5, 'sine.inOut');
  const px = mix(bx + 86, 1010, hk);
  const py = mix(by - 43, 1012, hk) - Math.sin(Math.PI * hk) * 130;
  const ps = mix(0.52, 0.6, hk);
  const n66 = Math.round(mix(0, 66, ramp(t, C.sixtySix, C.sixtySix + 0.9, 'power2.out')));
  const count = spring(t, C.sixtySix, 0.5);
  const rowers = (
    <g>
      {[-200, -60].map((x, i) => <P key={i} who="usSoldier" expr="neutral" x={x} y={-60} s={0.6} t={t} seed={i + 3} shadow={false} armL={30 + Math.sin(t * 5 + i) * 25} armR={30 + Math.sin(t * 5 + i) * 25} />)}
      {hk <= 0 && <P who="pickett" expr="smug" x={120} y={-60} s={0.72} t={t} seed={7} shadow={false} armR={40} />}
    </g>
  );
  return (
    <Shot16
      id="landing"
      t={t}
      camFn={camFn}
      bg="#7fb2d6"
      layers={[
        {depth: 0.15, node: <SeaSky id="ld" t={t} tone="day" horizon={660} sun={[1500, 220]} clouds={6} x0={-1400} w={4800} />},
        {depth: 0.35, node: <Mountains x0={-1400} w={4800} y={660} s={0.7} haze={0.5} />},
        {
          depth: 1,
          node: (
            <g>
              <Sea id="lds" t={t} horizon={660} x0={-1400} w={4800} y1={1400} tone="day" />
              <path d="M 560 1300 Q 720 880 1020 830 Q 1500 790 3400 800 L 3400 1300 Z" fill="#e8d6a8" stroke={OUT} strokeWidth={8} />
              <path d="M 560 1300 Q 720 880 1020 830 Q 1500 790 3400 800" stroke="#eef7f8" strokeWidth={14} fill="none" opacity={0.7} />
              <FirHills x0={1500} w={1900} y={800} t={t} tone={1} seed={6} s={0.7} />
              <Fir x={1760} y={840} h={380} t={t} seed={3} />
              <Fir x={1960} y={830} h={430} t={t} seed={4} />
              {/* i 66: compaiono in fila sulla spiaggia */}
              {Array.from({length: 11}, (_, i) => {
                const k = spring(t, C.sixtySix + 0.05 + i * 0.05, 0.4);
                return k > 0 ? <P key={i} who="usSoldier" expr={i % 3 ? 'neutral' : 'smug'} x={1180 + i * 72} y={930 + (1 - k) * 180} s={0.32} t={t} seed={i} /> : null;
              })}
              <Rowboat x={bx} y={by} s={0.72} rock={bump + Math.sin(t * 2.2) * 2}>{rowers}</Rowboat>
              <DropFlag t={t} at={hopAt + 0.85} x={1140} y={1012} kind="us1859" w={170} h={108} pole={360} seed={6} />
              {hk > 0 && <P who="pickett" expr="smug" x={px} y={py} s={ps} t={t} seed={7} armR={hk < 1 ? 70 : mix(70, 20, ramp(t, hopAt + 0.9, hopAt + 1.3))} armL={hk < 1 ? 60 : 10} shadow={hk >= 1} />}
              <Tag t={t} at={C.pickett0 + 0.25} x={1300} y={250} name="CAPT. GEORGE PICKETT" role="U.S. ARMY" w={560} until={C.sixtySix - 0.2} />
              {count > 0 && (
                <g transform="translate(1560 430)">
                  <BigNumber n={String(n66)} k={count} size={210} />
                  <text x={0} y={150} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={52} fill="#fbf6ea" stroke={OUT} strokeWidth={8} paintOrder="stroke" letterSpacing={6} opacity={clamp(count * 2)}>SOLDIERS</text>
                </g>
              )}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "THE BRITISH ANSWER WITH WARSHIPS. THE AMERICANS BRING MORE MEN. THE BRITISH BRING MORE SHIPS." */
const RN = {hull: '#2f2a2e', band: '#e8e2d2'};
export const Escalate: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.escalate, {x: 500, y: 640, z: 1.35}],
      [C.moreMen - 0.15, {x: 520, y: 640, z: 1.36}],
      [C.moreMen + 0.12, {x: 1650, y: 690, z: 1.35}, 'power3.inOut'],
      [C.moreShips - 0.15, {x: 1660, y: 690, z: 1.36}],
      [C.moreShips + 0.12, {x: 420, y: 640, z: 1.35}, 'power3.inOut'],
      [C.moreShips + 0.8, {x: 430, y: 640, z: 1.3}],
      [S.camp, {x: 960, y: 600, z: 0.84}, 'power2.inOut'],
    ]);
  const slide = (at: number) => -1000 * (1 - ramp(t, at - 0.1, at + 0.7, 'power2.out'));
  const wave1 = [{x: 160, y: 840, s: 0.34}, {x: 560, y: 880, s: 0.4}, {x: -200, y: 890, s: 0.3}];
  const wave2 = [{x: 20, y: 760, s: 0.24}, {x: 380, y: 770, s: 0.26}, {x: 720, y: 762, s: 0.22}];
  const men1 = [1450, 1560, 1670, 1780, 1890];
  const men2 = [
    ...[1400, 1510, 1620, 1730, 1840, 1950].map((x) => ({x, y: 845, s: 0.28})),
    ...[1380, 1580, 1780, 1980].map((x) => ({x, y: 990, s: 0.4})),
  ];
  return (
    <Shot16
      id="escalate"
      t={t}
      camFn={camFn}
      bg="#7fb2d6"
      layers={[
        {depth: 0.15, node: <SeaSky id="es2" t={t} tone="day" horizon={640} sun={[1500, 220]} clouds={7} x0={-1400} w={4800} />},
        {depth: 0.35, node: <Mountains x0={-1400} w={4800} y={640} s={0.7} haze={0.5} />},
        {
          depth: 1,
          node: (
            <g>
              <Sea id="es2s" t={t} horizon={640} x0={-1400} w={4800} y1={1400} tone="day" />
              {t > C.moreShips - 0.2 && wave2.map((w, i) => (
                <g key={i} transform={`translate(${w.x + slide(C.moreShips + i * 0.12)} ${w.y}) scale(${w.s})`}>
                  <SailShip t={t} seed={i + 7} flag="whiteEnsign" hull={RN.hull} band={RN.band} ports={7} open={1} rock={0.7} />
                </g>
              ))}
              {t > C.warships1 - 0.2 && wave1.map((w, i) => (
                <g key={i} transform={`translate(${w.x + slide(C.warships1 + i * 0.12)} ${w.y}) scale(${w.s})`}>
                  <SailShip t={t} seed={i + 2} flag="whiteEnsign" hull={RN.hull} band={RN.band} ports={7} open={1} rock={0.8} />
                </g>
              ))}
              {/* la collina americana */}
              <path d="M 1150 1400 Q 1220 760 1480 700 Q 2200 660 3400 690 L 3400 1400 Z" fill="#a99a52" stroke={OUT} strokeWidth={9} />
              <FirHills x0={1700} w={1700} y={690} t={t} tone={1} seed={5} s={0.7} />
              <g transform="translate(2120 860)"><WavingFlag kind="us1859" t={t} w={170} h={108} pole={330} seed={2} /></g>
              {men1.map((x, i) => <P key={i} who="usSoldier" expr="angry" x={x} y={910} s={0.34} t={t} seed={i} />)}
              {men2.map((m, i) => {
                const k = spring(t, C.moreMen + 0.05 + i * 0.05, 0.4);
                return k > 0 ? <P key={`m${i}`} who="usSoldier" expr={i % 2 ? 'angry' : 'smug'} x={m.x} y={m.y + (1 - k) * 160} s={m.s} t={t} seed={i + 5} /> : null;
              })}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "BY AUGUST, FOUR HUNDRED AND SIXTY-ONE AMERICAN SOLDIERS WITH FOURTEEN CANNONS ARE DUG IN ON THE ISLAND." */
export const Camp: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.camp, {x: 420, y: 470, z: 1.4}],
      [C.fourSixtyOne - 0.15, {x: 560, y: 490, z: 1.28}, 'sine.inOut'],
      [C.fourSixtyOne + 0.45, {x: 960, y: 520, z: 1.0}, 'power2.inOut'],
      [C.dugIn, {x: 960, y: 560, z: 1.02}],
      [S.bay, {x: 980, y: 640, z: 1.14}, 'sine.inOut'],
    ]);
  const n = Math.round(mix(0, 461, ramp(t, C.fourSixtyOne, C.fourSixtyOne + 1.4, 'power2.out')));
  const count = spring(t, C.fourSixtyOne, 0.5);
  const guns = spring(t, C.fourteen + 0.05, 0.45);
  const duck = ramp(t, C.dugIn, C.dugIn + 0.3);
  const W = 2100;
  const gunX = (i: number) => 960 + mix(-W / 2 + 160, W / 2 - 160, i / 13) * 0.8;
  return (
    <Shot16
      id="camp"
      t={t}
      camFn={camFn}
      bg="#7fb2d6"
      layers={[
        ...islandBack(t, 'cp', {horizon: 640}),
        {
          depth: 0.88,
          node: (
            <g>
              <IslandGround x0={-1400} w={4800} y0={780} y1={1300} t={t} seed={4} />
              {Array.from({length: 10}, (_, i) => <ATent key={i} x={-60 + i * 230} y={800 + (i % 2) * 14} s={0.42} t={t + i} open={0.25 + (i % 3) * 0.1} />)}
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <path d="M -1400 900 Q 960 860 3400 900 L 3400 1500 L -1400 1500 Z" fill="#b8a45e" />
              {/* il calendario inchiodato a un palo */}
              <rect x={290} y={400} width={22} height={520} fill="#7a5030" stroke={OUT} strokeWidth={6} />
              <TearCalendar x={300} y={420} s={0.75} top="1859" big="AUG" rot={-3} />
              <Redoubt x={960} y={1010} w={W} s={0.8} guns={14}>
                {Array.from({length: 22}, (_, i) => {
                  const k = clamp(ramp(t, C.fourSixtyOne, C.fourSixtyOne + 1.2) * 22 - i);
                  return <P key={i} who="usSoldier" expr={i % 4 ? 'angry' : 'neutral'} x={-W / 2 + 180 + i * ((W - 360) / 21)} y={-110 + (1 - k) * 170 + duck * 34} s={0.3} t={t} seed={i} shadow={false} />;
                })}
              </Redoubt>
              <g transform="translate(1780 840)"><WavingFlag kind="us1859" t={t} w={150} h={96} pole={300} seed={2} /></g>
              {/* i 14 cannoni "si accendono" uno dopo l'altro */}
              {guns > 0 &&
                Array.from({length: 14}, (_, i) => {
                  const k = ramp(t, C.fourteen + i * 0.05, C.fourteen + 0.35 + i * 0.05);
                  return k > 0 && k < 1 ? <circle key={i} cx={gunX(i) + 20} cy={853} r={20 + k * 50} fill="none" stroke="#f2c14e" strokeWidth={8 * (1 - k)} /> : null;
                })}
              {/* terra che vola dalle pale */}
              {duck > 0 &&
                Array.from({length: 10}, (_, i) => {
                  const ph = (t * 1.4 + i * 0.37) % 1;
                  const x0 = 200 + i * 170;
                  return <ellipse key={i} cx={x0 + ph * 70} cy={850 - Math.sin(ph * Math.PI) * 120} rx={10} ry={8} fill="#6a5434" opacity={1 - ph} />;
                })}
              {count > 0 && (
                <g transform="translate(960 200)">
                  <BigNumber n={String(n)} k={count} size={190} />
                  <text x={0} y={128} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={46} fill="#fbf6ea" stroke={OUT} strokeWidth={8} paintOrder="stroke" letterSpacing={5} opacity={clamp(count * 2)}>AMERICAN SOLDIERS</text>
                  {guns > 0 && (
                    <text x={0} y={200} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={64 * guns} fill="#f2c14e" stroke={OUT} strokeWidth={9} paintOrder="stroke">+ 14 CANNONS</text>
                  )}
                </g>
              )}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "IN THE BAY, FIVE BRITISH WARSHIPS, SEVENTY CANNONS, AND MORE THAN TWO THOUSAND MEN." */
export const Bay: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.bay, {x: 620, y: 620, z: 1.2}],
      [C.fiveWarships + 0.2, {x: 960, y: 560, z: 1.0}, 'power2.inOut'],
      [C.seventyCannons - 0.1, {x: 970, y: 560, z: 1.0}],
      [C.seventyCannons + 0.4, {x: 620, y: 740, z: 1.4}, 'power2.inOut'],
      [C.twoThousandMen + 0.1, {x: 1320, y: 700, z: 1.32}, 'power2.inOut'],
      [S.standoff, {x: 1290, y: 680, z: 1.28}],
    ]);
  const portK = (k: number) => (i: number) => ramp(t, C.seventyCannons + k * 0.3 + i * 0.07, C.seventyCannons + 0.3 + k * 0.3 + i * 0.07, 'back.out(2)');
  const marines = ramp(t, C.twoThousandMen, C.twoThousandMen + 0.8);
  const crew = (k: number) => (
    <g>
      {[-330, -220, -110, 0, 110, 220, 330].map((x, j) => {
        const v = clamp(marines * 7 - j);
        return v > 0 ? <P key={j} who="marine" expr={j % 2 ? 'angry' : 'neutral'} x={x} y={-150 + (1 - v) * 80} s={0.2} t={t} seed={j + k * 5} shadow={false} /> : null;
      })}
    </g>
  );
  const label = (at: number, y: number, text: string) => {
    const k = spring(t, at, 0.4);
    return k > 0 ? (
      <g transform={`translate(110 ${y}) scale(${k})`}>
        <text x={0} y={0} fontFamily={FONT_TITLE} fontSize={78} fill="#fbf6ea" stroke={OUT} strokeWidth={11} paintOrder="stroke">{text}</text>
      </g>
    ) : null;
  };
  return (
    <Shot16
      id="bay"
      t={t}
      camFn={camFn}
      bg="#7fb2d6"
      layers={[
        {depth: 0.12, node: <SeaSky id="by" t={t} tone="day" horizon={630} sun={[1500, 220]} clouds={7} x0={-1400} w={4800} />},
        {depth: 0.3, node: <Mountains x0={-1400} w={4800} y={630} s={0.7} haze={0.5} />},
        {
          depth: 0.5,
          node: (
            <g>
              <Sea id="bys" t={t} horizon={630} x0={-1400} w={4800} y1={1800} tone="day" />
              <FirHills x0={1150} w={2400} y={615} t={t} tone={1} seed={8} s={0.8} />
              <g transform="translate(1650 620)"><WavingFlag kind="us1859" t={t} w={60} h={38} pole={110} seed={9} /></g>
            </g>
          ),
        },
        {
          depth: 0.75,
          node: (
            <g>
              {[{x: 120, y: 690, s: 0.26}, {x: 620, y: 700, s: 0.3}, {x: 1080, y: 690, s: 0.25}].map((f, k) => (
                <g key={k} transform={`translate(${f.x} ${f.y}) scale(${f.s})`}>
                  <SailShip t={t} seed={k + 11} flag="whiteEnsign" hull={RN.hull} band={RN.band} ports={7} portK={portK(k + 2)} rock={0.6} />
                </g>
              ))}
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              {[{x: 430, y: 960, s: 0.6}, {x: 1400, y: 990, s: 0.64}].map((f, k) => (
                <g key={k} transform={`translate(${f.x} ${f.y}) scale(${f.s})`}>
                  <SailShip t={t} seed={k + 3} flag="whiteEnsign" hull={RN.hull} band={RN.band} ports={7} portK={portK(k)} rock={0.7} crew={crew(k)} />
                </g>
              ))}
            </g>
          ),
        },
        {
          depth: 0.04,
          node: (
            <g>
              {label(C.fiveWarships, 150, '5 WARSHIPS')}
              {label(C.seventyCannons, 245, '70 CANNONS')}
              {label(C.twoThousandMen, 340, '2,000+ MEN')}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "TWO OF THE MOST POWERFUL NATIONS ON EARTH ARE ONE GUNSHOT AWAY FROM WAR." / "OVER A PIG." */
const Standoff: React.FC<{t: number; ghost?: number}> = ({t, ghost = 0}) => {
  const usX = [140, 235, 330, 425, 520];
  const ukX = [1400, 1495, 1590, 1685, 1780];
  const sweat = ramp(t, C.oneGunshot + 0.35, C.oneGunshot + 1.2);
  return (
    <g>
      <IslandGround x0={-1400} w={4800} y0={860} y1={1500} t={t} seed={6} />
      {usX.map((x, i) => {
        const [, hy] = handPos(x, 960, 0.42, 1, 80);
        return (
          <g key={`u${i}`}>
            <P who="usSoldier" expr="angry" x={x} y={960} s={0.42} t={t} seed={i} armR={80} look={1} />
            <g transform={`translate(${x + 20} ${hy + 4}) scale(0.55)`}><Musket len={520} /></g>
          </g>
        );
      })}
      {ukX.map((x, i) => {
        const [, hy] = handPos(x, 960, 0.42, -1, 80);
        return (
          <g key={`k${i}`}>
            <P who="marine" expr="angry" x={x} y={960} s={0.42} t={t} seed={i + 5} armL={80} look={-1} />
            <g transform={`translate(${x - 20} ${hy + 4}) scale(-0.55 0.55)`}><Musket len={520} /></g>
          </g>
        );
      })}
      <P who="pickett" expr="angry" x={660} y={1010} s={0.56} t={t} seed={7} look={1} />
      {sweat > 0 && <path d={`M ${660 + 70} ${1010 - 0.56 * 640 + sweat * 60} q 10 18 0 26 q -12 -4 -8 -16 z`} fill="#8fd3ff" stroke={OUT} strokeWidth={3} opacity={1 - ramp(t, C.oneGunshot + 1.1, C.oneGunshot + 1.3)} />}
      <P who="marine" expr="angry" x={1270} y={1010} s={0.56} t={t} seed={9} look={-1} />
      {/* il fantasma del maiale (con l'aureola) fluttua proprio in mezzo */}
      {ghost > 0 && (
        <g opacity={ghost} transform={`translate(0 ${Math.sin(t * 2.6) * 14})`}>
          <circle cx={960} cy={780} r={210} fill="#fffaf0" opacity={0.25} />
          {[-1, 1].map((d) => (
            <path key={d} d={`M ${960 + d * 10} 760 Q ${960 + d * 120} ${640 - Math.sin(t * 9) * 30} ${960 + d * 190} 690 Q ${960 + d * 130} 720 ${960 + d * 150} 760 Q ${960 + d * 80} 760 ${960 + d * 10} 790 Z`} fill="#fbf6ea" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
          ))}
          <g opacity={0.85}><PigAt x={930} y={900} s={0.55} expr="happy" chew={0.6} t={t} /></g>
          <ellipse cx={930 + 165 * 0.55} cy={900 - 380 * 0.55} rx={62} ry={16} fill="none" stroke="#f2c14e" strokeWidth={9} />
        </g>
      )}
    </g>
  );
};

export const StandoffScene: React.FC<{t: number}> = ({t}) => {
  const g = C.oneGunshot;
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.standoff, {x: 960, y: 600, z: 1.0}],
      [g - 0.2, {x: 960, y: 640, z: 1.14}, 'sine.inOut'],
      [g + 0.15, {x: 680, y: 650, z: 2.0}, 'power3.inOut'],
      [g + 1.0, {x: 680, y: 655, z: 2.06}],
      [g + 1.15, {x: 1250, y: 655, z: 2.06}, 'power3.inOut'],
      [S.overPig, {x: 1250, y: 655, z: 2.1}],
    ]);
  return <Shot16 id="standoff" t={t} camFn={camFn} bg="#7fb2d6" hand={0.35} layers={[...islandBack(t, 'so'), {depth: 1, node: <Standoff t={t} />}]} />;
};

export const OverPig: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.overPig, {x: 960, y: 700, z: 1.55}], [S.governor, {x: 960, y: 700, z: 1.66}]]);
  return <Shot16 id="overpig" t={t} camFn={camFn} bg="#7fb2d6" layers={[...islandBack(t, 'op'), {depth: 1, node: <Standoff t={t} ghost={ramp(t, S.overPig - 0.1, S.overPig + 0.15)} />}]} />;
};

/* ---------------------------------------------------------------- "AND THIS IS WHERE IT GETS RIDICULOUS. THE BRITISH GOVERNOR ORDERS THE NAVY TO LAND AND ATTACK." */
export const Governor: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.governor, {x: 560, y: 800, z: 2.1}],
      [C.ridiculous + 1.2, {x: 570, y: 790, z: 1.95}, 'sine.inOut'],
      [C.ridiculous + 1.7, {x: 880, y: 600, z: 1.15}, 'power3.inOut'],
      [C.governor, {x: 880, y: 600, z: 1.16}],
      [C.governor + 0.2, {x: 890, y: 590, z: 1.22}, 'power2.out'],
      [C.landAttack, {x: 1120, y: 520, z: 1.25}, 'power2.inOut'],
      [S.baynes, {x: 1150, y: 500, z: 1.3}],
    ]);
  const fume = ramp(t, C.ridiculous, C.governor);
  const slam = t > C.governor ? Math.exp(-(t - C.governor) * 5) : 0;
  const hop = t > C.governor ? Math.max(0, Math.sin(Math.min(1, (t - C.governor) / 0.45) * Math.PI)) : 0;
  const rattle = Math.sin(t * 46) * (2 + fume * 6);
  const point = spring(t, C.landAttack - 0.1, 0.45);
  return (
    <Shot16
      id="governor"
      t={t}
      camFn={camFn}
      bg="#3a2e24"
      layers={[
        {depth: 0.85, node: <OfficeWall x={-600} y={-300} w={3200} h={1200} tone="cream" seed={3} />},
        {
          depth: 1,
          node: (
            <g>
              {/* finestra sulla baia e la mappa sul muro */}
              <g>
                <rect x={180} y={140} width={420} height={420} fill="#9cc6dc" stroke={OUT} strokeWidth={10} />
                <rect x={180} y={420} width={420} height={140} fill="#3f78a0" />
                <path d="M 390 140 L 390 560 M 180 350 L 600 350" stroke={OUT} strokeWidth={9} />
              </g>
              <g transform="translate(1110 150)"><StraitMap w={600} h={420} t={t} /></g>
              <MapArrow pts={[[1260, 470], [1330, 430], [1410, 392]]} p={ramp(t, C.landAttack, C.landAttack + 0.5)} color="#c0303a" w={9} />
              {point > 0.5 && <text x={1480} y={540} fontFamily={FONT_HAND} fontWeight={700} fontSize={56} fill="#c0303a" transform="rotate(-6 1480 540)">ATTACK!</text>}
              <P who="douglas" expr={fume > 0.3 ? 'angry' : 'annoyed'} x={820} y={1070 - slam * 26} s={0.8} t={t} seed={2} armR={mix(10, 112, point)} armL={10} tilt={rattle * 0.15} mouthOpen={lip(t, C.governor, C.landAttack + 0.8)} />
              {/* il fumo dalle orecchie: si sta scaldando */}
              {fume > 0.2 &&
                [0, 1].map((i) => {
                  const ph = (t * 1.2 + i * 0.5) % 1;
                  return <circle key={i} cx={820 + (i ? 150 : -150) + (i ? 1 : -1) * ph * 40} cy={540 - ph * 140} r={18 + ph * 30} fill="#e8e2d6" opacity={(1 - ph) * fume} />;
                })}
              <rect x={-600} y={860} width={3200} height={60} fill="#7a5236" stroke={OUT} strokeWidth={8} />
              <rect x={-560} y={920} width={3120} height={400} fill="#5a3a24" stroke={OUT} strokeWidth={8} />
              {/* tazza che trema sul piattino, poi salta al pugno sul tavolo */}
              <g transform={`translate(560 ${862 - hop * 70}) rotate(${rattle})`}>
                <ellipse cx={0} cy={0} rx={90} ry={16} fill="#f4efe2" stroke={OUT} strokeWidth={6} />
                <path d="M -54 -6 L -46 -84 L 46 -84 L 54 -6 Z" fill="#f4efe2" stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
                <path d="M 50 -66 q 36 0 36 24 q 0 22 -34 20" stroke={OUT} strokeWidth={8} fill="none" />
                <path d="M -40 -50 L 40 -50" stroke="#2f5aa8" strokeWidth={8} />
                <ellipse cx={0} cy={-84} rx={46} ry={9} fill="#8a5a32" />
                {fume > 0.5 && <path d={`M -20 -100 q -10 -30 6 -50 M 16 -104 q 12 -26 -4 -48`} stroke="#fbf6ea" strokeWidth={5} fill="none" opacity={0.7} />}
              </g>
              {[0, 1, 2].map((i) => (
                <rect key={i} x={1000 + i * 120} y={850 - hop * (50 + i * 30)} width={150} height={22} fill="#f3ead2" stroke={OUT} strokeWidth={4} transform={`rotate(${-6 + i * 5 + hop * (i - 1) * 20} ${1075 + i * 120} 860)`} />
              ))}
              <Tag t={t} at={C.governor + 0.1} x={700} y={200} name="GOV. JAMES DOUGLAS" role="BRITISH GOVERNOR" w={520} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "BUT THE ADMIRAL, ROBERT BAYNES, REFUSES." */
export const BaynesScene: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.baynes, {x: 900, y: 560, z: 1.12}], [C.refuses, {x: 900, y: 540, z: 1.28}, 'power2.inOut'], [S.squabble, {x: 900, y: 530, z: 1.33}]]);
  const shake = t > C.refuses && t < C.refuses + 0.8 ? Math.sin((t - C.refuses) * 22) * 9 * (1 - (t - C.refuses) / 0.8) : 0;
  const fly = ramp(t, C.refuses + 0.15, C.refuses + 1.4, 'power1.in');
  const [hx, hy] = handPos(900, 1060, 0.78, 1, 40);
  return (
    <Shot16
      id="baynes"
      t={t}
      camFn={camFn}
      bg="#7fb2d6"
      layers={[
        {depth: 0.15, node: <SeaSky id="bn" t={t} tone="day" horizon={640} sun={[300, 200]} clouds={6} x0={-1400} w={4800} />},
        {
          depth: 1,
          node: (
            <ShipDeck t={t} horizon={640} floorY={1000} mastX={1560}>
              <P who="baynes" expr={t > C.refuses - 0.05 ? 'annoyed' : 'neutral'} x={900} y={1060} s={0.78} t={t} seed={3} tilt={shake} armR={t < C.refuses + 0.15 ? 40 : 10} />
              {/* l'ordine del governatore: lo lascia andare e vola via col vento */}
              <g transform={`translate(${hx + 40 + fly * 900} ${hy - 20 - fly * 520 + Math.sin(fly * 9) * 30}) rotate(${-8 + fly * 540}) scale(${1 - fly * 0.4})`}>
                <Paper x={0} y={0} w={170} h={220} title="ORDERS" lines={['LAND AND', 'ATTACK.', '— DOUGLAS']} size={20} />
              </g>
              <Tag t={t} at={C.baynes + 0.05} x={1360} y={250} name="ADM. ROBERT BAYNES" role="ROYAL NAVY" w={520} />
            </ShipDeck>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "HE REPORTEDLY SAYS HE WON'T INVOLVE TWO GREAT NATIONS IN A WAR OVER A SQUABBLE ABOUT A PIG." */
export const Squabble: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.squabble, {x: 900, y: 520, z: 1.0}], [S.stay, {x: 880, y: 520, z: 1.08}, 'sine.inOut']]);
  const bub = spring(t, C.heReportedly + 0.1, 0.45);
  const flags = spring(t, C.twoGreat + 0.05, 0.5);
  const pig = spring(t, C.squabble + 0.6, 0.45);
  const shrink = ramp(t, C.squabble + 0.3, C.squabble + 0.8, 'power2.inOut');
  return (
    <Shot16
      id="squabble"
      t={t}
      camFn={camFn}
      bg="#7fb2d6"
      layers={[
        {depth: 0.15, node: <SeaSky id="sq" t={t} tone="day" horizon={640} sun={[300, 200]} clouds={6} x0={-1400} w={4800} />},
        {
          depth: 1,
          node: (
            <ShipDeck t={t} horizon={640} floorY={1000} mastX={1700}>
              <P who="baynes" expr={t > C.squabble + 0.4 ? 'smug' : 'annoyed'} x={540} y={1200} s={0.98} t={t} seed={3} mouthOpen={lip(t, C.heReportedly, S.stay - 0.2)} look={t > C.squabble + 0.6 ? 1 : 0.3} />
              {bub > 0 && (
                <g transform={`translate(1240 400) scale(${bub})`}>
                  <path d="M -420 -260 Q -460 -260 -460 -220 L -460 220 Q -460 260 -420 260 L -280 260 L -520 330 L -210 260 L 420 260 Q 460 260 460 220 L 460 -220 Q 460 -260 420 -260 Z" fill="#fffaf0" stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
                  {flags > 0 && (
                    <g>
                      <g transform={`translate(${mix(-200, -330, shrink)} ${mix(60, 80, shrink)}) scale(${flags * mix(1, 0.65, shrink)})`}><WavingFlag kind="union" t={t} w={250} h={160} pole={260} seed={3} /></g>
                      <g transform={`translate(${mix(140, 260, shrink)} ${mix(60, 80, shrink)}) scale(${flags * mix(1, 0.65, shrink)})`}><WavingFlag kind="us1859" t={t} w={250} h={160} pole={260} seed={5} /></g>
                      <text x={0} y={-180} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={44} fill="#2a2420" letterSpacing={4} opacity={clamp(flags * 2) * (1 - shrink)}>TWO GREAT NATIONS</text>
                    </g>
                  )}
                  {pig > 0 && (
                    <g>
                      <g transform={`translate(-40 150) scale(${pig})`}><PigAt x={0} y={0} s={0.5} expr="surprised" t={t} /></g>
                      <text x={0} y={-180} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={44} fill="#c0303a" letterSpacing={4} opacity={clamp(pig * 2)}>VS. ONE PIG?</text>
                    </g>
                  )}
                </g>
              )}
            </ShipDeck>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "SO INSTEAD OF FIGHTING, BOTH ARMIES JUST… STAY. FOR TWELVE YEARS." */
type Season = 'summer' | 'green' | 'snow' | 'autumn';
const Camps: React.FC<{t: number; lower: number; sit: number; ground?: [Season, Season, number]; snow?: number; zzz?: number}> = ({t, lower, sit, ground = ['summer', 'summer', 0], snow = 0, zzz = 0}) => {
  const usX = [330, 450, 570, 690];
  const ukX = [1230, 1350, 1470, 1590];
  const drop = sit * 70;
  const crate = (x: number) => (
    <g opacity={clamp(sit * 3)}>
      <rect x={x - 54} y={1000 - 70} width={108} height={70} fill="#a8774a" stroke={OUT} strokeWidth={6} />
      <path d={`M ${x - 54} ${1000 - 35} L ${x + 54} ${1000 - 35}`} stroke="#7a5030" strokeWidth={5} />
    </g>
  );
  const soldier = (who: 'usSoldier' | 'marine', x: number, i: number, dir: 1 | -1) => {
    const arm = mix(80, 14, lower);
    const [, hy] = handPos(x, 1000, 0.46, dir, arm);
    return (
      <g key={`${who}${i}`}>
        <P who={who} expr={sit > 0.5 ? (i % 2 ? 'sleepy' : 'neutral') : 'angry'} x={x} y={1000 + drop} s={0.46} t={t} seed={i + (dir > 0 ? 0 : 5)} armR={dir > 0 ? arm : 8} armL={dir < 0 ? arm : 8} look={sit > 0.5 ? 0 : dir} shadow={sit < 0.5} />
        {sit < 0.5 && <g transform={`translate(${x + dir * 22} ${hy + 4 + drop}) scale(${dir * 0.55} 0.55) rotate(${-lower * 78})`}><Musket len={520} /></g>}
        {crate(x)}
        {sit >= 0.5 && <g transform={`translate(${x + dir * 70} 1000) rotate(${-dir * 78}) scale(0.5)`}><Musket len={520} /></g>}
      </g>
    );
  };
  const [g0, g1, gk] = ground;
  return (
    <g>
      <IslandGround x0={-1400} w={4800} y0={860} y1={1500} t={t} seed={6} tone={g0} />
      {gk > 0 && <g opacity={gk}><IslandGround x0={-1400} w={4800} y0={860} y1={1500} t={t} seed={6} tone={g1} /></g>}
      <ATent x={120} y={880} s={0.5} t={t} />
      <ATent x={-80} y={900} s={0.55} t={t + 1} />
      <g transform="translate(240 900)"><WavingFlag kind="us1859" t={t} w={150} h={96} pole={330} seed={1} /></g>
      <ATent x={1820} y={880} s={0.5} t={t + 2} c="#f2e8d4" />
      <ATent x={2020} y={900} s={0.55} t={t + 3} c="#f2e8d4" />
      <g transform="translate(1700 900)"><WavingFlag kind="union" t={t} w={150} h={96} pole={330} seed={3} dir={-1} /></g>
      {usX.map((x, i) => soldier('usSoldier', x, i, 1))}
      {ukX.map((x, i) => soldier('marine', x, i, -1))}
      {zzz > 0 &&
        [0, 1, 2].map((i) => {
          const ph = (t * 0.8 + i / 3) % 1;
          return <text key={i} x={470 + ph * 60} y={760 - ph * 160} fontFamily={FONT_TITLE} fontSize={40 + ph * 30} fill="#fbf6ea" stroke={OUT} strokeWidth={5} paintOrder="stroke" opacity={zzz * (1 - ph)}>z</text>;
        })}
      {snow > 0 &&
        Array.from({length: 60}, (_, i) => {
          const r = rand(i + 70);
          const x = -400 + r() * 2800;
          const y = ((r() * 1400 + t * (120 + r() * 80)) % 1400) - 200;
          return <circle key={i} cx={x + Math.sin(t * 2 + i) * 20} cy={y} r={4 + r() * 6} fill="#ffffff" opacity={snow * 0.9} />;
        })}
    </g>
  );
};

export const Stay: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.stay, {x: 960, y: 620, z: 1.0}], [C.stay, {x: 960, y: 640, z: 1.06}, 'sine.inOut'], [S.seasons, {x: 960, y: 660, z: 1.14}, 'sine.inOut']]);
  const lower = ramp(t, C.insteadFighting + 0.4, C.insteadFighting + 1.0, 'power2.inOut');
  const sit = ramp(t, C.stay - 0.05, C.stay + 0.12, 'power2.in');
  return <Shot16 id="stay" t={t} camFn={camFn} bg="#7fb2d6" layers={[...islandBack(t, 'st'), {depth: 1, node: <Camps t={t} lower={lower} sit={sit} zzz={ramp(t, C.stay + 0.9, C.stay + 1.3)} />}]} />;
};

export const Seasons: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.seasons, {x: 960, y: 660, z: 1.14}], [S.holidays, {x: 960, y: 640, z: 1.0}, 'sine.inOut']]);
  const k = ramp(t, S.seasons + 0.05, S.holidays - 0.1, 'none') * 4;
  const order: Season[] = ['summer', 'autumn', 'snow', 'green', 'summer'];
  const i = Math.min(3, Math.floor(k));
  const f = clamp(k - i);
  const year = Math.round(mix(1860, 1871, ramp(t, S.seasons, S.holidays - 0.15, 'none')));
  const snow = order[i] === 'snow' ? 1 - f : order[i + 1] === 'snow' ? f : 0;
  return (
    <Shot16
      id="seasons"
      t={t}
      camFn={camFn}
      bg="#7fb2d6"
      layers={[
        ...islandBack(t, 'ss'),
        {
          depth: 1,
          node: (
            <g>
              <Camps t={t} lower={1} sit={1} ground={[order[i], order[i + 1], f]} snow={snow} zzz={1} />
              <rect x={950} y={600} width={20} height={400} fill="#7a5030" stroke={OUT} strokeWidth={6} />
              <TearCalendar x={960} y={620} s={0.85} top="YEAR" big={String(year)} rot={2} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "…ON THE SAME SMALL ISLAND, VISITING EACH OTHER'S CAMPS, EVEN CELEBRATING HOLIDAYS TOGETHER." */
export const Holidays: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.holidays, {x: 1150, y: 600, z: 0.74}],
      [C.visiting, {x: 900, y: 640, z: 0.92}, 'sine.inOut'],
      [C.holidays + 0.25, {x: 1180, y: 700, z: 1.36}, 'power2.inOut'],
      [S.envoys, {x: 1190, y: 705, z: 1.42}],
    ]);
  const wt = t - C.visiting;
  const walkerX = 520 + (wt > 0 ? Math.min(stepX(wt, 1.4, 0.42), 1.7 * 2 * 150 * 1.4 * 0.42) : 0);
  const walking = wt > 0 && wt < 1.7;
  const party = spring(t, C.holidays, 0.5);
  const cheers = t > C.holidays + 0.35 ? Math.abs(Math.sin((t - C.holidays - 0.35) * 5)) : 0;
  const guests: {who: 'usSoldier' | 'marine'; x: number}[] = [
    {who: 'usSoldier', x: 1040},
    {who: 'marine', x: 1150},
    {who: 'usSoldier', x: 1260},
    {who: 'marine', x: 1370},
  ];
  return (
    <Shot16
      id="holidays"
      t={t}
      camFn={camFn}
      bg="#7fb2d6"
      layers={[
        ...islandBack(t, 'hd'),
        {
          depth: 1,
          node: (
            <g>
              <IslandGround x0={-1400} w={4800} y0={860} y1={1500} t={t} seed={8} tone="green" />
              {/* i due accampamenti ai due capi dell'isola */}
              <ATent x={60} y={900} s={0.55} t={t} />
              <ATent x={280} y={890} s={0.5} t={t + 1} />
              <g transform="translate(400 900)"><WavingFlag kind="us1859" t={t} w={150} h={96} pole={330} seed={1} /></g>
              <ATent x={2060} y={890} s={0.5} t={t + 2} c="#f2e8d4" />
              <ATent x={2280} y={900} s={0.55} t={t + 3} c="#f2e8d4" />
              <g transform="translate(1960 900)"><WavingFlag kind="union" t={t} w={150} h={96} pole={330} seed={3} dir={-1} /></g>
              {party > 0 && <g transform={`translate(0 ${(1 - party) * -420})`}><BuntingLine x0={880} x1={1540} y={560} t={t} sag={70} /></g>}
              {guests.map((g, i) => {
                const up = cheers * (i % 2 ? 1 : 0.8);
                const arm = mix(14, 130, up);
                const [mx, my] = handPos(g.x, 1000, 0.42, i % 2 ? -1 : 1, arm);
                return (
                  <g key={i} opacity={clamp(party * 2)}>
                    <P who={g.who} expr={i % 2 ? 'happy' : 'excited'} x={g.x} y={1000} s={0.42} t={t} seed={i + 2} armR={i % 2 ? 10 : arm} armL={i % 2 ? arm : 10} look={i % 2 ? -1 : 1} shadow={false} />
                    <g transform={`translate(${mx} ${my - 10})`}>
                      <rect x={-16} y={-40} width={32} height={40} rx={4} fill="#d9c79c" stroke={OUT} strokeWidth={4} />
                      <ellipse cx={0} cy={-40} rx={16} ry={6} fill="#fbf6ea" />
                    </g>
                  </g>
                );
              })}
              <g opacity={clamp(party * 2)}><FeastTable x={1205} y={1010} w={560} t={t} s={0.9} /></g>
              <P who="usSoldier" expr="happy" x={walkerX} y={1010} s={0.42} t={t} seed={9} side={walking ? 1 : undefined} walk={walking ? stepPhase(wt, 1.4) : undefined} look={1} armR={walking ? undefined : 40} />
              <g transform="translate(1205 820)"><Confetti t={t} at={C.holidays + 0.2} n={50} spread={0.8} seed={4} /></g>
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "IN 1872, THEY FINALLY ASK SOMEONE ELSE TO DECIDE:" */
const WaxSeal: React.FC<{x: number; y: number; p: number; color: string; mark: string}> = ({x, y, p, color, mark}) => {
  if (p <= 0) return null;
  const k = ramp(p, 0, 1, 'power3.in');
  const sc = 1 + (1 - k) * 1.2;
  return (
    <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={0.4 + 0.6 * k}>
      <path d="M -62 -8 Q -70 -50 -30 -62 Q 10 -76 44 -54 Q 74 -30 64 10 Q 58 56 14 64 Q -40 70 -60 34 Q -74 14 -62 -8 Z" fill={color} stroke={OUT} strokeWidth={5} />
      <circle r={40} fill="none" stroke="#00000044" strokeWidth={6} />
      <text x={0} y={14} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={38} fill="#00000055">{mark}</text>
    </g>
  );
};

export const Envoys: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.envoys, {x: 960, y: 560, z: 1.12}], [C.someoneElse + 0.5, {x: 980, y: 540, z: 1.2}, 'sine.inOut'], [S.kaiser, {x: 1080, y: 540, z: 1.26}, 'power2.in']]);
  const typed = ramp(t, S.envoys + 0.2, C.someoneElse + 0.2, 'none');
  const away = ramp(t, S.kaiser - 0.45, S.kaiser + 0.1, 'power2.in');
  return (
    <Shot16
      id="envoys"
      t={t}
      camFn={camFn}
      bg="#4a2e1c"
      layers={[
        {
          depth: 1,
          node: (
            <g>
              <rect x={-800} y={-600} width={3600} height={2400} fill="#6a4428" />
              {Array.from({length: 14}, (_, i) => <path key={i} d={`M -800 ${-200 + i * 110} Q 960 ${-180 + i * 110 + (i % 3) * 16} 2800 ${-200 + i * 110}`} stroke="#5a3820" strokeWidth={6} fill="none" opacity={0.6} />)}
              {/* calamaio e penna */}
              <g transform="translate(330 720)">
                <path d="M -70 0 L -60 -90 L 60 -90 L 70 0 Z" fill="#2a2a34" stroke={OUT} strokeWidth={7} />
                <ellipse cx={0} cy={-90} rx={40} ry={10} fill="#111" />
                <path d={`M 10 -90 Q 60 -260 ${150 + Math.sin(t * 2) * 6} -400`} stroke="#f4efe2" strokeWidth={12} fill="none" strokeLinecap="round" />
              </g>
              <g transform={`translate(${960 + away * 1300} ${540 - away * 80}) rotate(${-2 + away * 12})`}>
                <Paper x={0} y={0} w={640} h={760} title="ARBITRATION" lines={['THE SAN JUAN ISLAND', 'DISPUTE', '', 'U.S.A. vs. GREAT BRITAIN', '', 'WE CANNOT AGREE.', 'PLEASE DECIDE.']} typed={typed} size={34} />
                <WaxSeal x={-150} y={290} p={ramp(t, C.someoneElse + 0.15, C.someoneElse + 0.32)} color="#2f4f9a" mark="US" />
                <WaxSeal x={150} y={290} p={ramp(t, C.someoneElse + 0.45, C.someoneElse + 0.62)} color="#b3261e" mark="GB" />
              </g>
              <Stamp text="1872" x={1520} y={260} p={ramp(t, C.y1872 - 0.05, C.y1872 + 0.12)} size={90} rot={8} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "THE GERMAN KAISER. HE GIVES THE ISLAND TO THE UNITED STATES." */
export const Kaiser: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.kaiser, {x: 820, y: 540, z: 1.14}],
      [C.givesUS - 0.1, {x: 900, y: 520, z: 1.1}, 'sine.inOut'],
      [C.givesUS + 0.45, {x: 1290, y: 470, z: 1.4}, 'power2.inOut'],
      [S.grave, {x: 1300, y: 460, z: 1.45}],
    ]);
  const win = ramp(t, C.givesUS + 0.15, C.givesUS + 0.7);
  const point = spring(t, C.givesUS - 0.1, 0.45);
  // isola sulla mappa: (1150, 180) + (520, 380) × 0.64
  const ix = 1150 + 520 * 0.64;
  const iy = 180 + 380 * 0.64;
  return (
    <Shot16
      id="kaiser"
      t={t}
      camFn={camFn}
      bg="#2a2a34"
      layers={[
        {depth: 0.85, node: <OfficeWall x={-600} y={-300} w={3200} h={1200} tone="grey" seed={5} />},
        {
          depth: 1,
          node: (
            <g>
              {/* cavalletto con la mappa */}
              <path d="M 1300 640 L 1250 1000 M 1600 640 L 1650 1000 M 1450 640 L 1450 1000" stroke="#5a3a22" strokeWidth={16} />
              <g transform="translate(1150 180)"><StraitMap w={640} h={448} t={t} lines={1} usWin={win} /></g>
              {/* sull'isola: l'Union Jack scende, sale la bandiera americana */}
              <g transform={`translate(${ix + 12} ${iy}) scale(${1 - win})`}><WavingFlag kind="union" t={t} w={60} h={38} pole={80} seed={4} /></g>
              <g transform={`translate(${ix - 10} ${iy}) scale(${spring(t, C.givesUS + 0.4, 0.45)})`}><WavingFlag kind="us1859" t={t} w={70} h={44} pole={96} seed={1} /></g>
              <Stamp text="U.S.A." x={1640} y={560} p={ramp(t, C.givesUS + 0.75, C.givesUS + 0.9)} size={60} rot={-10} />
              <P who="kaiser" expr={t > C.givesUS ? 'smug' : 'neutral'} x={700} y={1080} s={0.82} t={t} seed={6} armR={mix(10, 100, point)} look={point > 0.3 ? 1 : 0} mouthOpen={lip(t, C.givesUS, C.givesUS + 1.2)} />
              <rect x={-600} y={880} width={1700} height={60} fill="#5a3a24" stroke={OUT} strokeWidth={8} />
              <rect x={-560} y={940} width={1620} height={400} fill="#4a2e1c" stroke={OUT} strokeWidth={8} />
              <Tag t={t} at={C.kaiser + 0.1} x={400} y={190} name="KAISER WILHELM I" role="GERMAN EMPEROR" w={500} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "TOTAL CASUALTIES OF THE PIG WAR: ONE PIG." */
export const Grave: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.grave, {x: 960, y: 610, z: 1.0}], [S.pickettLater, {x: 1000, y: 720, z: 1.32}, 'sine.inOut']]);
  const sign = spring(t, C.casualties + 0.2, 0.5);
  const one = spring(t, C.onePig, 0.45);
  return (
    <Shot16
      id="grave"
      t={t}
      camFn={camFn}
      bg="#f2b98a"
      hand={0.3}
      layers={[
        ...islandBack(t, 'gv', {tone: 'sunset', sun: [1500, 420]}),
        {
          depth: 1,
          node: (
            <g>
              <IslandGround x0={-1400} w={4800} y0={860} y1={1500} t={t} seed={3} />
              <Fir x={1380} y={900} h={560} t={t} seed={5} />
              <g transform="translate(900 985)">
                <ellipse cx={0} cy={4} rx={170} ry={20} fill="#000" opacity={0.25} />
                <path d="M -130 0 L -130 -230 Q -130 -330 0 -336 Q 130 -330 130 -230 L 130 0 Z" fill="#d9d4c6" stroke={OUT} strokeWidth={8} />
                <path d="M -108 -20 L -108 -226 Q -108 -306 0 -312 Q 108 -306 108 -226 L 108 -20 Z" fill="none" stroke="#b8b0a0" strokeWidth={4} />
                <text x={0} y={-240} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={40} fill="#5a5448">HERE LIES</text>
                <text x={0} y={-180} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={50} fill="#4a4438">THE PIG</text>
                <text x={0} y={-120} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={36} fill="#5a5448">1859</text>
                <g transform="translate(0 -62) scale(0.16)"><g opacity={0.5}><Pig fur="black" expr="happy" t={0} /></g></g>
              </g>
              {/* fiori e una patata in omaggio */}
              {[-90, -60, 70].map((dx, i) => (
                <g key={i} transform={`translate(${900 + dx} 990)`}>
                  <path d="M 0 0 L 0 -40" stroke="#3f7a3a" strokeWidth={5} />
                  <circle cx={0} cy={-46} r={11} fill={['#f2d24a', '#e86a8a', '#fbf6ea'][i]} stroke={OUT} strokeWidth={3} />
                </g>
              ))}
              <ellipse cx={940} cy={994} rx={24} ry={16} fill="#c9a46a" stroke={OUT} strokeWidth={4} />
              {sign > 0 && (
                <g transform={`translate(0 ${(1 - sign) * 300})`}>
                  <PlankSign x={1180} y={790} text="TOTAL CASUALTIES" w={420} s={0.8} rot={4} />
                </g>
              )}
              {one > 0 && (
                <g transform={`translate(1190 662) scale(${one}) rotate(4)`}>
                  <text x={0} y={0} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={70} fill="#c0303a" stroke={OUT} strokeWidth={8} paintOrder="stroke">1 PIG</text>
                </g>
              )}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "AND CAPTAIN PICKETT? A FEW YEARS LATER," */
export const PickettLater: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.pickettLater, {x: 800, y: 600, z: 1.2}], [S.gettysburg, {x: 880, y: 570, z: 1.32}, 'sine.inOut']]);
  const pages = ['1860', '1861', '1862', '1863'];
  return (
    <Shot16
      id="pickettlater"
      t={t}
      camFn={camFn}
      bg="#6a6a8a"
      layers={[
        ...islandBack(t, 'pl', {tone: 'dusk', sun: [1500, 520]}),
        {
          depth: 1,
          node: (
            <g>
              <IslandGround x0={-1400} w={4800} y0={860} y1={1500} t={t} seed={2} tone="green" />
              <P who="pickett" expr={t > C.fewYears ? 'worried' : 'neutral'} x={760} y={1040} s={0.72} t={t} seed={7} look={1} lookY={-0.3} />
              {/* i fogli del calendario portati via dal vento */}
              {pages.map((y, i) => {
                const at = C.fewYears + i * 0.28;
                const k = ramp(t, at, at + 1.3, 'none');
                if (k <= 0 || k >= 1) return null;
                return (
                  <g key={y} transform={`translate(${mix(-200, 2100, k)} ${420 + i * 60 - Math.sin(k * Math.PI) * 160}) rotate(${-20 + k * 260})`}>
                    <rect x={-80} y={-60} width={160} height={120} fill="#f4efe2" stroke={OUT} strokeWidth={5} />
                    <rect x={-80} y={-60} width={160} height={28} fill="#b3261e" />
                    <text x={0} y={42} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={50} fill="#2a2420">{y}</text>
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

/* ---------------------------------------------------------------- "…ONE OF THE BLOODIEST CHARGES OF THE AMERICAN CIVIL WAR, AT GETTYSBURG." (seppia, con rispetto) */
export const Gettysburg: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.gettysburg, {x: 780, y: 540, z: 1.1}], [S.rank2, {x: 1120, y: 530, z: 1.04}, 'sine.inOut']]);
  const title = ramp(t, C.gettysburg, C.gettysburg + 0.6);
  // file di soldatini in silhouette che avanzano nel campo verso il muretto di pietra
  const ranks = [0, 1, 2].map((r) => ({y: 780 + r * 70, s: 0.7 + r * 0.16, x0: -500 + r * 90}));
  const mv = (t - S.gettysburg) * 30;
  return (
    <Shot16
      id="gettysburg"
      t={t}
      camFn={camFn}
      bg="#b8a88a"
      hand={0.3}
      filter="sepia(0.85) saturate(0.6) contrast(0.95) brightness(0.95)"
      layers={[
        {depth: 0.15, node: <SeaSky id="gb" t={t} tone="grey" horizon={620} sun={[1500, 220]} clouds={8} x0={-1400} w={4800} />},
        {
          depth: 0.5,
          node: (
            <g>
              <path d="M -1400 640 Q 0 580 1200 610 Q 2200 570 3400 620 L 3400 1300 L -1400 1300 Z" fill="#8a8a5a" />
              {Array.from({length: 26}, (_, i) => <Fir key={i} x={-1200 + i * 180} y={622 - (i % 3) * 8} h={150 + (i % 4) * 30} t={t} seed={i} c="#5a6a4a" />)}
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <path d="M -1400 690 Q 960 660 3400 690 L 3400 1500 L -1400 1500 Z" fill="#a89c66" />
              <RailFence x0={-800} x1={1500} y={730} s={0.5} />
              {/* fumo lungo la cresta */}
              {Array.from({length: 8}, (_, i) => {
                const ph = (t * 0.25 + i / 8) % 1;
                return <circle key={i} cx={1250 + i * 120 + ph * 80} cy={700 - ph * 140} r={60 + ph * 100} fill="#e8e2d6" opacity={0.45 * (1 - ph)} />;
              })}
              {ranks.map((r, ri) =>
                Array.from({length: 24}, (_, i) => {
                  const x = r.x0 + i * 60 * r.s + mv;
                  const b = Math.abs(Math.sin(t * 5 + i * 0.7 + ri)) * 4;
                  return (
                    <g key={`${ri}${i}`} transform={`translate(${x} ${r.y - b}) scale(${r.s})`} opacity={0.85}>
                      <rect x={-16} y={-110} width={32} height={70} rx={8} fill="#3a342c" />
                      <circle cx={0} cy={-128} r={18} fill="#3a342c" />
                      <rect x={-20} y={-150} width={40} height={14} rx={4} fill="#3a342c" />
                      <path d={`M -10 -40 L ${-14 + Math.sin(t * 5 + i) * 8} 0 M 10 -40 L ${14 - Math.sin(t * 5 + i) * 8} 0`} stroke="#3a342c" strokeWidth={10} strokeLinecap="round" />
                      <path d="M 14 -100 L 30 -190" stroke="#3a342c" strokeWidth={5} />
                    </g>
                  );
                }),
              )}
              {/* il muretto di pietra sulla cresta (in primo piano a destra) */}
              <path d="M 1100 1100 L 1300 830 L 3000 790 L 3000 1100 Z" fill="#8a8478" stroke={OUT} strokeWidth={8} />
              {Array.from({length: 18}, (_, i) => <ellipse key={i} cx={1320 + i * 95} cy={820 - i * 1.5} rx={48} ry={22} fill="#9a9488" stroke={OUT} strokeWidth={4} />)}
              {title > 0 && (
                <g opacity={title}>
                  <text x={1120} y={210} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={84} fill="#f3ead2" stroke={OUT} strokeWidth={8} paintOrder="stroke" letterSpacing={12}>GETTYSBURG</text>
                  <text x={1120} y={280} textAnchor="middle" fontFamily="Special Elite, monospace" fontSize={40} fill="#f3ead2" stroke={OUT} strokeWidth={5} paintOrder="stroke">JULY 3, 1863</text>
                </g>
              )}
            </g>
          ),
        },
      ]}
    />
  );
};
