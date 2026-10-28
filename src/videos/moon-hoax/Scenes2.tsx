import React from 'react';
import {OUT} from '../../lib/Character';
import {Cam, camAt, clamp, mix, ramp, rand} from '../../lib/kit';
import {Beaver, ManBat, MoonUnicorn, beaverX, unicornX} from '../../lib/MoonFolk';
import {BeaverHut, Candle, Crystals, Desk, MoonLake, MoonMeadow, MoonSky, MoonTree, NamePlate, PallasBust, PoeManuscript, Raven, SunPaper} from '../../lib/setsNY1835';
import {BigMoon} from '../../lib/setsNY1835';
import {BatIllo} from './Scenes1';
import {FLOOR, Shot2D, TeleView, Who2, flick, hop, land, spring, streetLayers, wob} from './common';
import {C, S} from './cues';

/* =====================================================================
 * "The Great Moon Hoax" – inquadrature 7–12:
 *  unicorns  "Blue unicorns."  nell'oculare: due unicorni blu che saltellano come capre sul prato lunare
 *  beavers   "Beavers walking on two legs."  il castoro col piccolo in braccio passa davanti alla capanna col fuoco
 *  manbats   "Then the man-bats: furry little people with wings,"  un uomo-pipistrello plana, atterra, si scrolla il pelo
 *            e apre le ali; altri volano sullo sfondo, uno dorme appeso a un albero
 *  fight     "Crowds fight over every copy."  tiro alla fune con l'ultima copia, che si strappa
 *  poe       "Even Edgar Allan Poe is furious:"  Poe legge il Sun a lume di candela, col corvo sul busto
 *  poeIdea   "he says they stole his idea."  Poe sventola il suo racconto del viaggio sulla Luna e lo sbatte sul tavolo
 * ===================================================================== */

/** Il paesaggio della Luna "inventata": cielo viola con la Terra, cristalli, alberi, lago, prato lilla. */
const moonLayers = (o: {t: number; horizon?: number; mid?: React.ReactNode; back?: React.ReactNode; front?: React.ReactNode; seed?: number; earth?: [number, number, number]; lake?: boolean}) => {
  const {t, horizon = 1150, seed = 1} = o;
  return [
    {depth: 0.3, node: <MoonSky t={t} horizon={horizon} x0={-1400} w={4400} earth={o.earth ?? [880, 330, 120]} />},
    {
      depth: 0.6,
      node: (
        <g>
          <path d={`M -1400 ${horizon + 60} Q -600 ${horizon - 160} 0 ${horizon - 40} Q 700 ${horizon - 220} 1500 ${horizon - 60} Q 2200 ${horizon - 180} 3000 ${horizon} L 3000 2600 L -1400 2600 Z`} fill="#5a4a8a" />
          <Crystals x={-200} y={horizon + 20} s={1.2} seed={seed} t={t} />
          <Crystals x={1250} y={horizon + 30} s={1.4} seed={seed + 2} t={t} color="#c08ae0" />
          <MoonTree x={300} y={horizon + 40} s={0.7} t={t} seed={seed} />
        </g>
      ),
    },
    {
      depth: 1,
      node: (
        <g>
          <MoonMeadow t={t} y0={horizon + 60} y1={2000} x0={-1400} w={4400} seed={seed} flowers={0.6} />
          {o.lake !== false && <MoonLake x={760} y={horizon + 150} w={600} h={110} t={t} />}
          {o.back}
          {o.mid}
        </g>
      ),
    },
    ...(o.front ? [{depth: 1.2, node: o.front}] : []),
  ];
};

/* ---------------------------------------------------------------- 7 · "BLUE UNICORNS." */
export const UnicornsScene: React.FC<{t: number}> = ({t}) => {
  const t0 = S.unicorns - 0.5;
  const big = {x0: 0, y: 1540, s: 1.05, f: 1.6, ph: 0.55};
  const small = {x0: 380, y: 1340, s: 0.62, f: 1.8, ph: 0.1};
  const ph1 = big.ph + (t - t0) * big.f;
  const ph2 = small.ph + (t - t0) * small.f;
  const x1 = big.x0 + unicornX(ph1, big.s) - unicornX(big.ph, big.s);
  const x2 = small.x0 + unicornX(ph2, small.s) - unicornX(small.ph, small.s);
  const camFn = (tt: number): Cam => ({x: big.x0 + 340 * big.s * big.f * (tt - t0) - 280 * big.s + 60, y: 1120, z: 1.0});
  return (
    <>
      <Shot2D
        id="unicorns"
        t={t}
        camFn={camFn}
        bg="#2a1d4e"
        hand={0.3}
        layers={moonLayers({
          t,
          mid: (
            <g>
              <g transform={`translate(${x2} ${small.y}) scale(${small.s})`}>
                <MoonUnicorn t={t} phase={ph2} expr="happy" seed={3} />
              </g>
              <g transform={`translate(${x1} ${big.y}) scale(${big.s})`}>
                <MoonUnicorn t={t} phase={ph1} expr={t > C.unicorns ? 'love' : 'happy'} seed={1} />
              </g>
            </g>
          ),
        })}
      />
      <TeleView cx={540} cy={900} r={720} />
    </>
  );
};

/* ---------------------------------------------------------------- 8 · "BEAVERS WALKING ON TWO LEGS." */
export const BeaversScene: React.FC<{t: number}> = ({t}) => {
  const t0 = S.beavers - 0.3;
  const f = 1.55;
  const ph = (t - t0) * f;
  const bx = 160 + beaverX(ph, 1.25);
  const ph2 = (t - t0) * 1.4 + 0.3;
  const bx2 = 1300 - beaverX(ph2, 0.5);
  const camFn = (tt: number): Cam =>
    camAt(tt, [
      [S.beavers, {x: 420, y: 1230, z: 1.0}],
      [C.two - 0.1, {x: 560, y: 1250, z: 1.04}, 'sine.inOut'],
      [S.manbats + 0.3, {x: 700, y: 1300, z: 1.16}, 'power2.inOut'],
    ]);
  return (
    <>
      <Shot2D
        id="beavers"
        t={t}
        camFn={camFn}
        bg="#2a1d4e"
        hand={0.3}
        layers={moonLayers({
          t,
          seed: 3,
          lake: false,
          earth: [200, 300, 100],
          back: (
            <g>
              <BeaverHut x={860} y={1380} s={0.9} t={t} />
              <g transform={`translate(${bx2} 1330) scale(-0.5 0.5)`}>
                <Beaver t={t} phase={ph2} expr="happy" baby={false} seed={4} />
              </g>
            </g>
          ),
          mid: (
            <g transform={`translate(${bx} 1590) scale(1.25)`}>
              <Beaver t={t} phase={ph} expr={t > C.two ? 'smug' : 'happy'} seed={1} look={t > C.legs ? 0.9 : 0.4} />
            </g>
          ),
        })}
      />
      <TeleView cx={540} cy={900} r={720} />
    </>
  );
};

/* ---------------------------------------------------------------- 9 · "THEN THE MAN-BATS: FURRY LITTLE PEOPLE WITH WINGS," */
export const ManBatsScene: React.FC<{t: number}> = ({t}) => {
  const touch = C.manbats + 0.35;
  // planata: arriva dall'alto a destra battendo le ali e atterra
  const fly = clamp((t - (S.manbats - 0.4)) / (touch - (S.manbats - 0.4)));
  const e = 1 - Math.pow(1 - fly, 2.2);
  const hx = mix(1150, 540, e);
  const hy = mix(200, 1280, e) - Math.sin(e * Math.PI) * 120;
  const landed = t >= touch;
  const l = land(t, touch, 0, 0.01);
  // si scrolla il pelo come un cane ("furry")
  const shakeK = ramp(t, C.furry - 0.05, C.furry + 0.05) * (1 - ramp(t, C.little - 0.05, C.little + 0.15));
  const shake = Math.sin(t * 46) * 9 * shakeK;
  // apre le ali ("with wings")
  const open = landed ? spring(t, C.with - 0.05, 0.4, 2.2) : 0;
  const camFn = (tt: number): Cam =>
    camAt(tt, [
      [S.manbats, {x: 620, y: 900, z: 0.95}],
      [touch, {x: 560, y: 960, z: 1.0}, 'power2.out'],
      [C.with - 0.1, {x: 545, y: 950, z: 1.05}, 'sine.inOut'],
      [S.temple, {x: 540, y: 920, z: 0.92}, 'power2.out'],
    ]);
  return (
    <Shot2D
      id="manbats"
      t={t}
      camFn={camFn}
      bg="#2a1d4e"
      hand={0.4}
      layers={moonLayers({
        t,
        seed: 5,
        lake: false,
        earth: [180, 260, 110],
        back: (
          <g>
            {/* altri uomini-pipistrello in volo sullo sfondo */}
            {[0, 1, 2].map((i) => {
              const ph = ((t - S.manbats) * 0.22 + i * 0.37) % 1;
              const x = mix(-200, 1400, ph);
              const y = 520 + i * 160 + Math.sin(t * 2 + i) * 30;
              return (
                <g key={i} transform={`translate(${x} ${y}) scale(${0.22 + i * 0.05}) rotate(${10})`}>
                  <ManBat t={t} flap={t * (2.4 + i * 0.3) + i * 0.4} expr="happy" fur={i === 1 ? 'gold' : 'dusk'} seed={i + 10} />
                </g>
              );
            })}
            {/* uno dorme appeso a testa in giù all'albero */}
            <MoonTree x={150} y={1340} s={1.1} t={t} seed={7} />
            <path d="M 150 1000 L 330 980" stroke="#5a3a5e" strokeWidth={22} strokeLinecap="round" />
            <g transform={`translate(300 986) rotate(${180 + Math.sin(t * 1.4) * 4}) scale(0.32)`}>
              <ManBat t={t} open={0} expr="happy" blink fur="copper" seed={21} />
            </g>
            <Crystals x={900} y={1360} s={0.9} seed={8} t={t} />
          </g>
        ),
        mid: (
          <g transform={`translate(${hx} ${hy}) rotate(${landed ? shake * 0.4 : -12 * (1 - e)}) scale(${0.88 * (landed ? l.sx : 1)} ${0.88 * (landed ? l.sy : 1)})`}>
            {landed && <ellipse cx={0} cy={6} rx={140} ry={22} fill="#000" opacity={0.25} />}
            <g transform={`translate(${shake} 0)`}>
              <ManBat
                t={t}
                flap={landed ? undefined : t * 2.8}
                open={landed ? open + (1 - ramp(t, touch, touch + 0.25, 'power2.out')) * (1 - open) * 0.9 : 0}
                expr={t > C.with ? 'smug' : t > C.furry ? (shakeK > 0.3 ? 'happy' : 'neutral') : 'happy'}
                look={flick(t, [[0, -0.6], [touch + 0.1, 0], [C.people, 0.4], [C.wings, 0]])}
                talk={0}
                seed={1}
              />
            </g>
            {/* ciuffi di pelo che volano via quando si scrolla */}
            {shakeK > 0 &&
              Array.from({length: 8}, (_, i) => {
                const r = rand(i * 7 + 3);
                const ph = ((t - C.furry) * 2 + r()) % 1;
                const a = r() * Math.PI * 2;
                return <path key={i} d={`M ${Math.cos(a) * (120 + ph * 160)} ${-260 + Math.sin(a) * (120 + ph * 160)} q 6 -10 0 -18`} stroke="#c46f36" strokeWidth={6} strokeLinecap="round" opacity={(1 - ph) * shakeK} />;
              })}
          </g>
        ),
      })}
    />
  );
};

/* ---------------------------------------------------------------- 11 · "CROWDS FIGHT OVER EVERY COPY." */
export const FightScene: React.FC<{t: number}> = ({t}) => {
  const tear = C.copy + 0.05;
  const torn = t >= tear;
  const yank = Math.sin((t - C.fight) * 10) * (t > C.fight - 0.1 && !torn ? 1 : 0);
  const pullL = torn ? 0 : 14 + yank * 6;
  const fallK = ramp(t, tear, tear + 0.35, 'power2.in');
  const fallL = -62 * fallK;
  const fallR = 62 * fallK;
  const stretch = torn ? 0 : 0.06 + Math.abs(yank) * 0.06;
  const camFn = (tt: number): Cam =>
    camAt(tt, [
      [S.fight, {x: 560, y: 1000, z: 0.92}],
      [C.copy, {x: 540, y: 1060, z: 1.1}, 'sine.inOut'],
      [S.poe, {x: 540, y: 1040, z: 1.02}, 'power2.out'],
    ]);
  const paperY = FLOOR - 360;
  const halves = [-1, 1].map((sd) => {
    const k = ramp(t, tear, tear + 0.6, 'power2.out');
    return {x: 540 + sd * (20 + k * 260), y: paperY - Math.sin(k * Math.PI) * 220 + k * 120, r: sd * k * 160};
  });
  const r = rand(11);
  return (
    <Shot2D
      id="fight"
      t={t}
      camFn={camFn}
      bg="#1d1f3e"
      hand={0.7}
      layers={streetLayers({
        t,
        moon: [880, 220, 80],
        lamps: [-40, 1140],
        seed: 9,
        back: (
          <g>
            {/* folla che si accalca dietro */}
            {['nyWorker', 'nyLady', 'nyGent2', 'nyGent', 'nyLady2', 'nyWorker'].map((w, i) => (
              <Who2 key={i} who={w as 'nyGent'} x={-40 + i * 230} y={FLOOR - 80} s={0.66} expr={i % 2 ? 'angry' : 'excited'} armL={60 + Math.sin(t * 8 + i) * 40} armR={70 + Math.sin(t * 7 + i * 2) * 40} t={t} seed={i + 20} shadow={false} />
            ))}
            {/* lo strillone sulla cassa, che non sa più dove girarsi */}
            <rect x={760} y={FLOOR - 170} width={220} height={150} fill="#8a5a32" stroke={OUT} strokeWidth={7} />
            <Who2 who="newsboy" x={870} y={FLOOR - 170} s={0.7} expr="worried" armL={20} armR={140 + Math.sin(t * 6) * 20} look={flick(t, [[0, -0.8], [C.fight, 0.8], [C.every1, -0.8], [C.copy, 0.6]])} t={t} seed={1} />
          </g>
        ),
        mid: (
          <g>
            <Who2 who="nyGent" x={250} y={FLOOR} s={0.95} expr={torn ? 'surprised' : 'angry'} armR={pullL + 40} armL={20} tilt={-10 - yank * 4} rot={fallL} t={t} seed={3} dy={torn ? -Math.sin(fallK * Math.PI) * 30 : 0} />
            <Who2 who="nyLady2" x={830} y={FLOOR} s={0.92} expr={torn ? 'surprised' : 'angry'} armL={pullL + 40} armR={20} tilt={10 + yank * 4} rot={fallR} t={t} seed={4} dy={torn ? -Math.sin(fallK * Math.PI) * 30 : 0} />
            {/* il cilindro che vola via */}
            {torn && (
              <g transform={`translate(${250 - ramp(t, tear, tear + 0.8) * 200} ${FLOOR - 1000 - Math.sin(ramp(t, tear, tear + 0.8) * Math.PI) * 300 + ramp(t, tear, tear + 0.8) * 600}) rotate(${-(t - tear) * 400}) scale(0.5)`}>
                <path d="M -120 0 L 120 0 L 100 -280 L -100 -280 Z" fill="#1d1b20" stroke={OUT} strokeWidth={10} />
                <ellipse cx={0} cy={0} rx={190} ry={30} fill="#1d1b20" stroke={OUT} strokeWidth={10} />
              </g>
            )}
            {/* l'ultima copia, tirata e poi strappata */}
            {!torn ? (
              <g transform={`translate(540 ${paperY}) scale(${1 + stretch} ${1 - stretch * 0.5}) rotate(${yank * 2})`}>
                <g transform="translate(-170 -230)">
                  <SunPaper w={340} h={470} illoH={150} t={t} seed={7} headline="BAT-PEOPLE ON THE MOON!" sub="LAST COPY" illo={<BatIllo t={t} w={306} h={150} />} />
                </g>
              </g>
            ) : (
              halves.map((h, i) => (
                <g key={i} transform={`translate(${h.x} ${h.y}) rotate(${h.r})`}>
                  <g transform={`translate(${i ? 0 : -170} -230)`}>
                    <svg x={0} y={0} width={170} height={470} viewBox={`${i ? 170 : 0} 0 170 470`} overflow="hidden">
                      <SunPaper w={340} h={470} illoH={150} t={t} seed={7} headline="BAT-PEOPLE ON THE MOON!" sub="LAST COPY" illo={<BatIllo t={t} w={306} h={150} />} />
                    </svg>
                    <path d={`M ${i ? 0 : 170} 0 l ${i ? 8 : -8} 40 l ${i ? -6 : 6} 40 l ${i ? 9 : -9} 50 l ${i ? -7 : 7} 60 l ${i ? 8 : -8} 70 l ${i ? -6 : 6} 80 l ${i ? 7 : -7} 70 l ${i ? -5 : 5} 60`} stroke="#f6ecd2" strokeWidth={8} fill="none" />
                  </g>
                </g>
              ))
            )}
            {/* fogli che volano in aria */}
            {Array.from({length: 7}, (_, i) => {
              const ph = ((t - S.fight) * (0.35 + r() * 0.2) + r()) % 1;
              const x = -100 + r() * 1300 + Math.sin(t * 3 + i) * 60;
              const y = FLOOR - 200 - ph * 1400;
              return (
                <g key={`p${i}`} transform={`translate(${x} ${y}) rotate(${t * 200 * (i % 2 ? 1 : -1) + i * 40}) scale(${Math.cos(t * 5 + i) * 0.9} 1)`}>
                  <rect x={-50} y={-70} width={100} height={140} fill="#efe2c2" stroke={OUT} strokeWidth={4} />
                  <rect x={-40} y={-56} width={80} height={14} fill="#2a1d16" opacity={0.7} />
                </g>
              );
            })}
          </g>
        ),
      })}
    />
  );
};

/* ---------------------------------------------------------------- STUDIO DI POE (comune alle due inquadrature) */
const PoeRoom: React.FC<{t: number; caw: number; ravenDy?: number; ravenLook?: number; candleK?: number}> = ({t, caw, ravenDy = 0, ravenLook = 0}) => (
  <g>
    <rect x={-600} y={-800} width={2400} height={2400} fill="#23302a" />
    {Array.from({length: 30}, (_, i) => (
      <g key={i}>
        <rect x={-600 + i * 80} y={-800} width={30} height={2400} fill="#2a3a32" />
        {Array.from({length: 18}, (_, j) => <path key={j} d={`M ${-585 + i * 80} ${-760 + j * 130} q 8 -16 16 0 q -8 16 -16 0`} fill="#344a3e" opacity={0.7} />)}
      </g>
    ))}
    {/* finestra con la Luna (vera) */}
    <g transform="translate(250 520)">
      <rect x={-190} y={-300} width={380} height={560} fill="#151a36" stroke={OUT} strokeWidth={12} />
      <BigMoon x={60} y={-140} r={80} glow={0.7} />
      <path d="M -190 -20 L 190 -20 M 0 -300 L 0 260" stroke="#3a2a1e" strokeWidth={18} />
      <path d="M -230 -320 Q -150 0 -220 290 L -190 290 L -190 -300 Z" fill="#6a1f24" stroke={OUT} strokeWidth={8} />
      <path d="M 230 -320 Q 150 0 220 290 L 190 290 L 190 -300 Z" fill="#6a1f24" stroke={OUT} strokeWidth={8} />
    </g>
    {/* libreria */}
    <g transform="translate(-260 300)">
      <rect x={-200} y={-500} width={400} height={1100} fill="#4a2e1a" stroke={OUT} strokeWidth={10} />
      {[0, 1, 2, 3].map((j) => (
        <g key={j}>
          <rect x={-180} y={-480 + j * 260} width={360} height={14} fill="#3a2214" />
          {Array.from({length: 9}, (_, i) => <rect key={i} x={-176 + i * 39} y={-470 + j * 260 + (i % 3) * 12} width={34} height={234 - (i % 3) * 12} fill={['#7a2a2a', '#2f4a6a', '#5a6a2a', '#7a5a2a'][(i + j) % 4]} stroke={OUT} strokeWidth={4} />)}
        </g>
      ))}
    </g>
    {/* busto di Pallade col corvo */}
    <g transform="translate(880 1230)">
      <rect x={-110} y={0} width={220} height={400} fill="#4a2e1a" stroke={OUT} strokeWidth={8} />
      <PallasBust />
      <g transform={`translate(0 ${-300 + ravenDy})`}>
        <Raven t={t} caw={caw} look={ravenLook} s={1.05} />
      </g>
    </g>
  </g>
);

/* ---------------------------------------------------------------- 12 · "EVEN EDGAR ALLAN POE IS FURIOUS:" */
export const PoeScene: React.FC<{t: number}> = ({t}) => {
  const mad = t > C.furious - 0.05;
  const stand = spring(t, C.furious - 0.05, 0.35, 2);
  const crumple = ramp(t, C.furious, C.furious + 0.25, 'power3.out');
  const caw = mad ? Math.max(0, Math.sin((t - C.furious - 0.1) * 18)) * (1 - ramp(t, C.furious + 0.4, C.furious + 0.6)) : 0;
  const camFn = (tt: number): Cam =>
    camAt(tt, [
      [S.poe, {x: 520, y: 940, z: 0.95}],
      [C.poe, {x: 500, y: 960, z: 1.06}, 'sine.inOut'],
      [S.poeIdea, {x: 480, y: 980, z: 1.14}, 'power2.out'],
    ]);
  return (
    <Shot2D
      id="poe"
      t={t}
      camFn={camFn}
      bg="#23302a"
      hand={0.3}
      layers={[
        {depth: 0.85, node: <PoeRoom t={t} caw={caw} ravenLook={flick(t, [[0, 0], [C.poe, -0.9]])} />},
        {
          depth: 1,
          node: (
            <g>
              <Who2 who="poe" x={440} y={1480} s={0.98} expr={mad ? 'angry' : t > C.edgar ? 'surprised' : 'neutral'} armL={40 + stand * 30} armR={40 + stand * 30} dy={-stand * 50} sq={wob(t, C.furious - 0.05, 0.5, 3, 6)} look={mad ? 0.2 : 0.3} lookY={mad ? 0 : 0.6} t={t} seed={4} />
              {/* il giornale tra le mani: si accartoccia */}
              <g transform={`translate(440 ${1170 - stand * 50}) scale(${1 - crumple * 0.45} ${1 - crumple * 0.25}) rotate(${crumple * 8})`}>
                <g transform="translate(-200 -140)">
                  <SunPaper w={400} h={550} illoH={170} t={t} seed={5} headline="BAT-PEOPLE ON THE MOON!" sub="BY SIR JOHN HERSCHEL" illo={<BatIllo t={t} w={360} h={170} />} />
                </g>
                {crumple > 0 && Array.from({length: 9}, (_, i) => <path key={i} d={`M ${-180 + i * 45} ${-120 + (i % 3) * 30} l ${30} ${80 + (i % 2) * 40} l -20 90`} stroke="#8a7a5a" strokeWidth={6} fill="none" opacity={crumple} />)}
              </g>
              <Desk x={460} y={1500} w={900} t={t} piles={1} />
              <Candle x={760} y={1500} t={t} />
              <g transform="translate(330 1590)">
                <NamePlate text="EDGAR ALLAN POE" w={460} />
              </g>
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 13 · "HE SAYS THEY STOLE HIS IDEA." */
export const PoeIdeaScene: React.FC<{t: number}> = ({t}) => {
  const slam = C.stole + 0.04;
  const lift = ramp(t, S.poeIdea, C.he1 + 0.3, 'back.out(1.6)') * (1 - ramp(t, slam - 0.12, slam, 'power3.in'));
  const msY = mix(1500, 1020, lift);
  const after = t > slam;
  const l = land(t, slam, 0, 0.01);
  const ravenHop = hop(t, slam + 0.02, 0.4, 70);
  const talking = (t > C.he1 && t < C.idea + 0.45) ? 0.85 : 0;
  const cross = ramp(t, C.idea + 0.5, C.idea + 0.8, 'back.out(1.8)');
  const camFn = (tt: number): Cam =>
    camAt(tt, [
      [S.poeIdea, {x: 470, y: 1000, z: 1.24}],
      [slam, {x: 500, y: 1040, z: 1.34}, 'sine.inOut'],
      [S.crazy, {x: 520, y: 1020, z: 1.3}, 'power2.out'],
    ]);
  return (
    <Shot2D
      id="poeIdea"
      t={t}
      camFn={camFn}
      bg="#23302a"
      hand={0.35}
      layers={[
        {depth: 0.85, node: <PoeRoom t={t} caw={after ? Math.max(0, Math.sin((t - slam) * 16)) * (1 - ramp(t, slam + 0.3, slam + 0.5)) : 0} ravenDy={ravenHop.dy} ravenLook={-0.8} />},
        {
          depth: 1,
          node: (
            <g>
              <Who2 who="poe" x={420} y={1480} s={0.98} expr={cross > 0.5 ? 'annoyed' : 'angry'} armL={mix(130 * lift + 20, -10, cross)} armR={mix(after ? 30 : 70, -10, cross)} mouthOpen={talking ? Math.abs(Math.sin(t * 13)) * talking : undefined} tilt={after && !cross ? wob(t, slam, 6, 3, 5) : -cross * 6} look={0.6} t={t} seed={4} />
              {/* braccia conserte (dopo lo sfogo) */}
              {cross > 0 && <path d={`M ${320} ${1100} Q 420 ${1180 - cross * 20} 520 1100`} stroke={OUT} strokeWidth={14} fill="none" strokeLinecap="round" opacity={cross} />}
              {/* il Sun sul tavolo e il manoscritto di Poe */}
              <g transform="translate(700 1440) rotate(-8) scale(0.55 0.3)">
                <g transform="translate(-350 -490)">
                  <SunPaper w={700} h={980} illoH={360} t={t} seed={5} headline="BAT-PEOPLE ON THE MOON!" sub="BY SIR JOHN HERSCHEL" illo={<BatIllo t={t} w={630} h={360} />} />
                </g>
              </g>
              <Desk x={460} y={1500} w={900} t={t} piles={0} />
              <g transform={`translate(${270} ${msY}) rotate(${-10 * lift + (after ? wob(t, slam, 4, 4, 6) : 0)}) scale(${0.8 * (after ? l.sx : 1)} ${0.8 * (after ? l.sy : 1) * (after ? 0.35 : 1)})`}>
                <g transform="translate(-210 -560)">
                  <PoeManuscript />
                </g>
              </g>
              <Candle x={820} y={1500} t={t} s={1 + (after ? Math.exp(-(t - slam) * 6) * 0.3 : 0)} />
            </g>
          ),
        },
      ]}
    />
  );
};
