import React from 'react';
import {Bicorne} from '../../lib/CastWW2';
import {OUT} from '../../lib/Character';
import {FONT_HAND} from '../../lib/fonts';
import {Glow} from '../../lib/fx';
import {Cam, camAt, clamp, mix, ramp, rand} from '../../lib/kit';
import {HOP, Rabbit, Rabbit2, RabbitFur, hopX} from '../../lib/Rabbit';
import {BarnWall, Carrot, CoinPurse, HuntTent, Hutch, Musket, NaturePlate, StrawFloor} from '../../lib/setsHunt1807';
import {FLOOR, Shot2D, Who2, flick, hop, meadowLayers, spring, wob} from './common';
import {C, S} from './cues';

/* =====================================================================
 * "Napoleon and the Bunnies" – inquadrature 8–16 (2.5D):
 *  gun    "The Emperor raises his gun,"            doors "the cages open…"
 *  stare  "and the rabbits don't run away."        charge "They run straight at him."
 *  twist  "But here's the twist." (fermo immagine) wild  "These weren't wild rabbits."
 *  farm   "They were tame, bought from farms,"     hungry "and hungry."
 *  dinner "They thought Napoleon… was bringing dinner."
 * ===================================================================== */

const FURS7: RabbitFur[] = ['white', 'cream', 'grey', 'brown', 'black', 'dutch', 'spotted'];

/* ---------------------------------------------------------------- 8 · "THE EMPEROR RAISES HIS GUN," */
export const GunScene: React.FC<{t: number}> = ({t}) => {
  const raise = ramp(t, C.raises - 0.05, C.gun + 0.1, 'back.out(1.6)');
  const aim = t > C.gun;
  const ang = mix(70, -8, raise) + (aim ? wob(t, C.gun + 0.1, 3, 4, 6) : 0);
  const nx = 470;
  return (
    <Shot2D
      id="gun"
      t={t}
      camFn={(tt) => camAt(tt, [[S.gun, {x: 520, y: 1000, z: 1.3}], [C.gun, {x: 570, y: 940, z: 1.48}, 'power2.inOut'], [S.doors, {x: 580, y: 930, z: 1.52}]])}
      bg="#e7ab6c"
      layers={meadowLayers({
        t,
        rows: 5,
        back: (
          <g>
            <g transform="translate(140 990) scale(0.5)"><HuntTent t={t} /></g>
            {[620, 820, 1020].map((x, i) => <g key={x} transform={`translate(${x} 1060) scale(0.55)`}><Hutch t={t} seed={i + 3} /></g>)}
          </g>
        ),
        mid: (
          <g>
            <Who2 who="berthier" x={900} y={FLOOR - 40} s={0.8} expr="happy" look={-0.6} t={t} seed={4} />
            <Who2 who="huntsman" x={110} y={FLOOR - 30} s={0.82} expr="neutral" look={0.6} t={t} seed={6} />
            <Who2 who="napoleon" x={nx} y={FLOOR + 40} s={0.98} expr={aim ? 'sly' : 'smug'} look={aim ? 0.9 : 0.3} armR={mix(10, 95, raise)} armL={mix(20, 70, raise)} t={t} seed={2} />
            <g transform={`translate(${nx + 120} ${FLOOR + 40 - 380}) rotate(${ang}) translate(-60 0) scale(0.9)`}>
              <Musket len={560} />
            </g>
          </g>
        ),
      })}
    />
  );
};

/* ---------------------------------------------------------------- 9 · "THE CAGES OPEN…" */
export const DoorsScene: React.FC<{t: number}> = ({t}) => {
  const row = [0, 1, 2, 3, 4, 5];
  return (
    <Shot2D
      id="doors"
      t={t}
      camFn={(tt) => ({x: 620, y: 1420, z: mix(1.32, 1.42, ramp(tt, S.doors, S.stare, 'sine.inOut'))})}
      bg="#e7ab6c"
      hand={0.7}
      layers={meadowLayers({
        t,
        rows: 5,
        horizon: 820,
        mid: (
          <g>
            {/* il battitore tira la corda che sgancia le porte */}
            <path d={`M 130 ${980 - spring(t, C.open - 0.12, 0.2) * 40} L 1060 1440`} stroke="#8a6a44" strokeWidth={6} />
            <Who2 who="huntsman" x={110} y={1180} s={0.62} expr={t > C.open ? 'excited' : 'neutral'} armR={t > C.open - 0.12 ? spring(t, C.open - 0.12, 0.2) * 100 + 30 : 30} t={t} seed={6} />
            {[...row].reverse().map((i) => {
              const s = mix(0.62, 1.25, i / 5);
              const x = mix(360, 930, Math.pow(i / 5, 1.2));
              const y = mix(1180, 1560, Math.pow(i / 5, 1.1));
              const at = C.open - 0.05 + (5 - i) * 0.07;
              const o = ramp(t, at, at + 0.22, 'bounce.out');
              return (
                <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
                  <Hutch t={t} seed={i + 7} open={o} eyes={1} />
                </g>
              );
            })}
          </g>
        ),
      })}
    />
  );
};

/* ---------------------------------------------------------------- 10 · "AND THE RABBITS DON'T RUN AWAY." */
const STARERS = (() => {
  const r = rand(55);
  return Array.from({length: 16}, (_, i) => {
    const y = mix(1180, 1620, r());
    return {x: mix(-60, 560, r()), y, s: mix(0.4, 0.72, (y - 1180) / 440), dir0: (r() < 0.5 ? -1 : 1) as 1 | -1, fur: FURS7[Math.floor(r() * 7)], seed: i + 20, lag: r() * 0.12};
  });
})();
export const StareScene: React.FC<{t: number}> = ({t}) => {
  return (
    <Shot2D
      id="stare"
      t={t}
      camFn={(tt) => camAt(tt, [[S.stare, {x: 540, y: 1120, z: 1.22}], [C.dont + 0.2, {x: 490, y: 1140, z: 1.32}, 'power2.out'], [S.charge, {x: 470, y: 1140, z: 1.38}]])}
      bg="#e7ab6c"
      layers={meadowLayers({
        t,
        rows: 6,
        back: <g>{[-40, 200, 440, 680].map((x, i) => <g key={x} transform={`translate(${x} 1000) scale(0.5)`}><Hutch t={t} seed={i + 11} open={1} eyes={0} /></g>)}</g>,
        mid: (
          <g>
            {[...STARERS].sort((a, b) => a.y - b.y).map((b, i) => {
              const at = C.dont + b.lag;
              const turned = t > at;
              const turnK = Math.sin(clamp((t - at + 0.06) / 0.12) * Math.PI);
              const dir = turned ? 1 : b.dir0;
              return (
                <Rabbit2
                  key={i} x={b.x} y={b.y} s={b.s} dir={dir} t={t} fur={b.fur} seed={b.seed}
                  expr={t > C.away ? 'angry' : turned ? 'neutral' : 'chew'} chew={turned ? 0 : 1} earPerk={turned ? 1 : 0} crouch={ramp(t, C.away, C.away + 0.3)} turn={b.dir0 < 0 ? turnK : 0}
                  look={0.6}
                />
              );
            })}
            <Who2 who="napoleon" x={790} y={FLOOR + 60} s={0.98} expr={t > C.away ? 'worried' : t > C.dont ? 'surprised' : 'smug'} look={-0.9} lookY={0.5} armR={95} armL={70} t={t} seed={2} />
            <g transform={`translate(${910} ${FLOOR + 60 - 380}) rotate(${-8 + (t > C.dont ? spring(t, C.dont, 0.3) * 30 : 0)}) translate(-60 0) scale(0.9) scale(-1 1)`}>
              <Musket len={560} />
            </g>
          </g>
        ),
      })}
    />
  );
};

/* ---------------------------------------------------------------- 11 · "THEY RUN STRAIGHT AT HIM." (di spalle, verso Napoleone) */
const NAPY = 1150;
const CHARGERS = (() => {
  const r = rand(91);
  return Array.from({length: 34}, (_, i) => {
    const d0 = r(); // 0 = vicino alla camera
    return {x: mix(-120, 1200, r()), d0, f: 3.3 + r() * 0.4, ph0: r(), fur: FURS7[Math.floor(r() * 7)], seed: i + 40};
  });
})();
/** Profondità (0 vicino … 1 a Napoleone) → y e scala sullo schermo. */
const depthY = (d: number) => mix(1980, NAPY + 30, Math.pow(d, 0.7));
const depthS = (d: number) => mix(1.25, 0.34, Math.pow(d, 0.55));
export const ChargeScene: React.FC<{t: number}> = ({t}) => {
  const tt = t - S.charge;
  const arrive = C.him2 + 0.05;
  return (
    <Shot2D
      id="charge"
      t={t}
      camFn={(t2) => camAt(t2, [[S.charge, {x: 540, y: 1000, z: 1.0}], [arrive, {x: 540, y: 960, z: 1.14}, 'power2.in'], [S.twist, {x: 540, y: 960, z: 1.16}]])}
      bg="#e7ab6c"
      hand={1.2}
      layers={meadowLayers({
        t,
        rows: 6,
        fg: false,
        back: <g>{[160, 900].map((x, i) => <g key={x} transform={`translate(${x} 990) scale(0.5)`}><Hutch t={t} seed={i + 3} open={1} eyes={0} /></g>)}</g>,
        mid: (
          <g>
            <Who2 who="napoleon" x={540} y={NAPY} s={0.75} expr={t > arrive - 0.15 ? 'worried' : 'surprised'} look={0} lookY={0.8} armL={t > arrive ? 120 : 40} armR={t > arrive ? 120 : 40} sq={wob(t, arrive, 0.6, 5, 6)} t={t} seed={2} />
            {[...CHARGERS]
              .map((b) => {
                // i conigli avanzano verso Napoleone a salti: la profondità cresce solo in volo
                const ph = b.ph0 + tt * b.f;
                const prog = hopX(ph, 1, 1) / HOP.D;
                const d = Math.min(0.97, b.d0 * 0.75 + prog * 0.09);
                return {b, ph, d};
              })
              .sort((a, b) => b.d - a.d)
              .map(({b, ph, d}, i) => {
                const s = depthS(d);
                const x = mix(b.x, 540 + (b.x - 540) * 0.35, Math.pow(d, 0.8));
                return (
                  <g key={i} transform={`translate(${x} ${depthY(d)}) scale(${s})`}>
                    <Rabbit t={t} view="back" phase={ph} fur={b.fur} seed={b.seed} />
                  </g>
                );
              })}
          </g>
        ),
      })}
    />
  );
};

/* ---------------------------------------------------------------- 12 · "BUT HERE'S THE TWIST." (fermo immagine) */
export const TwistScene: React.FC<{t: number}> = ({t}) => {
  const freeze = C.him2 - 0.12;
  const draw = ramp(t, C.twist - 0.1, C.twist + 0.4, 'power2.out');
  const zoom = mix(1, 1.18, ramp(t, S.twist, S.wild, 'sine.inOut'));
  const jit = Math.sin(t * 61) * 1.5;
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: `translate(${jit}px, 0) scale(${zoom})`, transformOrigin: '50% 58%', filter: 'sepia(0.75) saturate(0.7) contrast(1.15) brightness(0.95)'}}>
        <ChargeScene t={freeze} />
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {/* cerchio a penna rossa attorno a un coniglio: "guardate bene questo" */}
        <g transform="translate(540 1380)">
          <path d="M -210 0 C -210 -170 210 -190 220 -10 C 230 150 -120 190 -200 60" stroke="#c0392b" strokeWidth={14} fill="none" strokeLinecap="round" strokeDasharray={`${draw * 1500} 1500`} transform={`scale(${zoom})`} />
        </g>
        <rect width={1080} height={1920} fill="none" stroke="#1a120c" strokeWidth={40} />
      </svg>
    </div>
  );
};

/* ---------------------------------------------------------------- 13 · "THESE WEREN'T WILD RABBITS." */
export const WildScene: React.FC<{t: number}> = ({t}) => {
  const x1 = ramp(t, C.wild - 0.05, C.wild + 0.2, 'power2.out');
  const x2 = ramp(t, C.wild + 0.15, C.wild + 0.4, 'power2.out');
  return (
    <Shot2D
      id="wild"
      t={t}
      camFn={(tt) => ({x: 540, y: 880, z: mix(1.02, 1.1, ramp(tt, S.wild, S.farm, 'sine.inOut'))})}
      bg="#5a3a24"
      hand={0.5}
      layers={[
        {
          depth: 1,
          node: (
            <g>
              <rect x={-300} y={-300} width={1700} height={2600} fill="#6e4a2e" />
              {Array.from({length: 14}, (_, i) => <path key={i} d={`M -300 ${i * 180 - 200} Q 540 ${i * 180 - 160} 1400 ${i * 180 - 210}`} stroke="#5a3a24" strokeWidth={8} fill="none" opacity={0.6} />)}
              <g transform="translate(540 880) rotate(-2)">
                <NaturePlate w={820} h={1000}>
                  <g transform="translate(0 260) scale(1.25)">
                    <Rabbit t={t} fur="hare" rear={1} earPerk={1} expr="neutral" look={0.6} seed={13} />
                  </g>
                </NaturePlate>
                {/* la X a pennello */}
                <path d="M -330 -380 L 330 340" stroke="#c0392b" strokeWidth={46} strokeLinecap="round" strokeDasharray={`${x1 * 1000} 1000`} opacity={0.9} />
                <path d="M 330 -380 L -330 340" stroke="#c0392b" strokeWidth={46} strokeLinecap="round" strokeDasharray={`${x2 * 1000} 1000`} opacity={0.9} />
              </g>
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 14 · "THEY WERE TAME, BOUGHT FROM FARMS," */
export const FarmScene: React.FC<{t: number}> = ({t}) => {
  const fly = clamp((t - C.bought) / 0.5);
  const purse = {x: mix(860, 170, fly), y: mix(1020, 1320, fly) - Math.sin(Math.PI * fly) * 360};
  const pet = t > C.tame - 0.1 && t < C.bought;
  const shelf = [
    {x: 640, y: 1040, fur: 'cream' as RabbitFur},
    {x: 800, y: 1040, fur: 'spotted' as RabbitFur},
    {x: 960, y: 1040, fur: 'grey' as RabbitFur},
    {x: 720, y: 760, fur: 'dutch' as RabbitFur},
    {x: 900, y: 760, fur: 'white' as RabbitFur},
  ];
  return (
    <Shot2D
      id="farm"
      t={t}
      camFn={(tt) => camAt(tt, [[S.farm, {x: 560, y: 1000, z: 1.12}], [C.bought, {x: 540, y: 1000, z: 1.17}, 'sine.inOut'], [S.hungry, {x: 520, y: 1000, z: 1.22}]])}
      bg="#8a5a36"
      hand={0.5}
      layers={[
        {
          depth: 0.8,
          node: (
            <g>
              <BarnWall t={t} />
              <StrawFloor y={1300} />
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              {/* scaffale con le conigliere */}
              <rect x={540} y={560} width={520} height={20} fill="#5a3820" stroke={OUT} strokeWidth={6} />
              <rect x={540} y={840} width={520} height={20} fill="#5a3820" stroke={OUT} strokeWidth={6} />
              <rect x={540} y={1120} width={520} height={20} fill="#5a3820" stroke={OUT} strokeWidth={6} />
              {shelf.map((b, i) => (
                <Rabbit2 key={i} x={b.x} y={b.y + 80} s={0.36} dir={i % 2 ? -1 : 1} t={t} fur={b.fur} seed={i + 60} expr="chew" chew={1} />
              ))}
              <Who2 who="peasant1807" x={300} y={FLOOR + 40} s={0.95} expr={t > C.bought + 0.4 ? 'excited' : 'happy'} armR={pet ? 70 + Math.sin(t * 9) * 12 : 20} armL={t > C.bought + 0.4 ? spring(t, C.bought + 0.4, 0.3) * 120 : 20} t={t} seed={7} />
              {/* il coniglio domestico che si fa accarezzare */}
              <g transform={`translate(500 ${FLOOR - 230})`}>
                <rect x={-110} y={-10} width={220} height={240} rx={8} fill="#a8774a" stroke={OUT} strokeWidth={7} />
                <Rabbit2 x={0} y={-10} s={0.48} dir={-1} t={t} fur="white" seed={61} expr={pet ? 'happy' : 'neutral'} blink={pet} earPerk={pet ? 0 : 0.5} ears={pet ? 'lop' : 'up'} />
              </g>
              <Who2 who="officerFR" x={900} y={FLOOR + 60} s={0.95} expr={t > C.bought ? 'smug' : 'neutral'} look={-0.8} armL={t > C.bought - 0.15 && t < C.bought + 0.3 ? 120 : 20} t={t} seed={8} />
              {t > C.bought - 0.05 && fly < 1 && (
                <g transform={`translate(${purse.x} ${purse.y}) rotate(${fly * 360})`}>
                  <CoinPurse open={fly} />
                </g>
              )}
              {fly >= 1 && (
                <g transform={`translate(170 ${1320 + land2(t)})`}>
                  <CoinPurse open={0} />
                </g>
              )}
              {/* tinta del ricordo: calda, con la vignettatura */}
              <rect x={-400} y={-400} width={1900} height={2800} fill="#ffcf8a" opacity={0.12} />
            </g>
          ),
        },
      ]}
    />
  );
};
const land2 = (t: number) => -Math.abs(Math.sin((t - C.bought - 0.5) * 9)) * Math.exp(-(t - C.bought - 0.5) * 6) * 40;

/* ---------------------------------------------------------------- 15 · "AND HUNGRY." */
export const HungryScene: React.FC<{t: number}> = ({t}) => {
  const rumble = t > C.and3 && t < C.hungry + 0.4 ? Math.sin(t * 60) * 0.12 * Math.sin(clamp((t - C.and3) / 0.6) * Math.PI) : 0;
  const lick = t > C.hungry + 0.25 ? Math.abs(Math.sin((t - C.hungry - 0.25) * 6)) : 0;
  return (
    <Shot2D
      id="hungry"
      t={t}
      camFn={(tt) => ({x: 540, y: 960, z: mix(1.0, 1.12, ramp(tt, S.hungry, S.dinner, 'sine.inOut'))})}
      bg="#2a1d14"
      hand={0.4}
      layers={[
        {
          depth: 1,
          node: (
            <g>
              <rect x={-300} y={-300} width={1700} height={2600} fill="#3a2818" />
              {Array.from({length: 10}, (_, i) => <rect key={i} x={-300 + i * 180} y={-300} width={170} height={2600} fill={i % 2 ? '#43301e' : '#3a2818'} />)}
              <rect x={-300} y={1290} width={1700} height={1000} fill="#c9a256" />
              <ellipse cx={540} cy={1300} rx={420} ry={60} fill="#000" opacity={0.25} />
              <g transform={`translate(540 1300) scale(1.5)`}>
                <Rabbit t={t} view="front" fur="cream" seed={70} expr={t > C.hungry ? 'hungry' : 'sad'} lick={lick} sq={rumble} look={0.4} lookY={0.6} shadow={false} />
              </g>
              {/* ciotola vuota */}
              <g transform="translate(820 1400)">
                <ellipse cx={0} cy={0} rx={110} ry={34} fill="#8a6a44" stroke={OUT} strokeWidth={8} />
                <path d="M -110 0 Q -100 50 0 54 Q 100 50 110 0" fill="#a8845a" stroke={OUT} strokeWidth={8} />
                <ellipse cx={0} cy={-2} rx={86} ry={22} fill="#5a3e24" />
              </g>
              {/* brontolio della pancia: tratti che vibrano */}
              {rumble !== 0 && [-1, 1].map((sd) => <path key={sd} d={`M ${540 + sd * 190} 1170 q ${sd * 20} -14 ${sd * 40} 0 q ${sd * 20} 14 ${sd * 40} 0`} stroke="#f2d9a8" strokeWidth={8} fill="none" strokeLinecap="round" />)}
            </g>
          ),
        },
        {
          depth: 1.25,
          node: (
            <g opacity={0.9}>
              {Array.from({length: 9}, (_, i) => <path key={i} d={`M ${-200 + i * 180} -300 L ${-200 + i * 180} 2300`} stroke="#8e8a80" strokeWidth={10} />)}
              {Array.from({length: 14}, (_, i) => <path key={`h${i}`} d={`M -300 ${-200 + i * 180} L 1400 ${-200 + i * 180}`} stroke="#8e8a80" strokeWidth={10} />)}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 16 · "THEY THOUGHT NAPOLEON… WAS BRINGING DINNER." */
export const DinnerScene: React.FC<{t: number}> = ({t}) => {
  const tt = t - S.dinner;
  const walkF = 1.3;
  const ny = 1080 + tt * 50;
  const ns = 0.6 + tt * 0.05;
  const morph = ramp(t, C.bringing - 0.1, C.dinner + 0.1, 'power2.inOut');
  const love = t > C.dinner;
  return (
    <Shot2D
      id="dinner"
      t={t}
      camFn={(t2) => camAt(t2, [[S.dinner, {x: 540, y: 960, z: 1.0}], [C.dinner, {x: 540, y: 900, z: 1.12}, 'power2.inOut'], [S.whips, {x: 540, y: 900, z: 1.16}]])}
      bg="#e7ab6c"
      layers={meadowLayers({
        t,
        rows: 5,
        fg: 1640,
        mid: (
          <g>
            <g opacity={1 - morph}>
              <Who2 who="napoleon" x={540} y={ny} s={ns} expr="smug" walk={tt * Math.PI * 2 * walkF} t={t} seed={2} />
            </g>
            {morph > 0 && (
              <g opacity={morph}>
                <Glow x={540} y={ny - 300} r={460} color="#fff3c0" o={0.9 * morph} id="dinnerGlow" />
                {/* Napoleone come lo vedono i conigli: una carota gigante col bicorno */}
                <g transform={`translate(540 ${ny - 640 * ns}) scale(${ns * 2.1}) rotate(${Math.sin(tt * 8) * 4})`}>
                  <Carrot len={300} t={t} />
                  <g transform="translate(0 50) scale(0.32)"><Bicorne /></g>
                  <path d="M -26 104 Q -14 96 -4 104 M 6 104 Q 18 96 28 104" stroke={OUT} strokeWidth={5} fill="none" strokeLinecap="round" />
                  <path d="M -10 130 Q 2 140 14 130" stroke={OUT} strokeWidth={4} fill="none" strokeLinecap="round" />
                  {[-1, 1].map((sd) => <path key={sd} d={`M ${sd * 12} 290 L ${sd * 16 + Math.sin(tt * 9 + sd) * 8} 330`} stroke={OUT} strokeWidth={6} strokeLinecap="round" />)}
                </g>
                {Array.from({length: 10}, (_, i) => {
                  const a = (i / 10) * Math.PI * 2 + t;
                  const rr = 280 + Math.sin(t * 3 + i) * 30;
                  return <path key={i} d="M 0 -16 L 4 -4 L 16 0 L 4 4 L 0 16 L -4 4 L -16 0 L -4 -4 Z" fill="#fff6c8" transform={`translate(${540 + Math.cos(a) * rr} ${ny - 360 + Math.sin(a) * rr * 0.8}) scale(${0.8 + 0.4 * Math.sin(t * 7 + i)})`} />;
                })}
              </g>
            )}
          </g>
        ),
        front: (
          <g>
            {/* i conigli in primo piano (di spalle) che guardano arrivare la "cena" */}
            {[[230, 1760, 1.05, 'white'], [840, 1800, 1.15, 'brown']].map(([x, y, s, fur], i) => (
              <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
                <Rabbit t={t} view="back" fur={fur as RabbitFur} seed={80 + i} sq={love ? wob(t, C.dinner + i * 0.08, 0.3, 4, 6) : 0} />
              </g>
            ))}
            {love && (
              <g transform={`translate(${mix(1300, 900, spring(t, C.dinner + 0.05, 0.35))} 1500) scale(1.0)`}>
                <Rabbit t={t} view="front" fur="spotted" seed={83} expr="love" lick={Math.abs(Math.sin((t - C.dinner) * 7))} />
              </g>
            )}
          </g>
        ),
        frontDepth: 1.12,
      })}
    />
  );
};

export {hop, flick, FONT_HAND};
export type {Cam};
