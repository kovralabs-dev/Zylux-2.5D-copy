import React from 'react';
import {OUT, stepPhase, stepX} from '../../lib/Character';
import {FONT_HAND, FONT_PRINT, FONT_TITLE} from '../../lib/fonts';
import {camAt, clamp, mix, rand, ramp} from '../../lib/kit';
import {Paper, Stamp} from '../../lib/propsWW2';
import {Balance, BigClock, Stopwatch} from '../../lib/propsDumb';
import {Flash, HullFoam, Puff, Sea, SeaSky, Steamship, WavingFlag} from '../../lib/setsSea';
import {Cinema, Consulate, Dhow, Palace, Palm, ThroneHall, ZanzibarMap} from '../../lib/setsZanzibar';
import {OldCannon} from '../../lib/setsSea';
import {C, S} from './cues';
import {NameCard} from './Jenkins';
import {P, Shot16, handPos, lip, spring} from './kit';
import {RankCard} from './rank';

/* =====================================================================
 * 4 · LA GUERRA ANGLO-ZANZIBARIANA (2:54–3:50): 1896, la guerra più breve della storia (38–45 minuti).
 * I morti sono raccontati con rispetto (bilancia, niente gag sui caduti); gli spari sono lampi e fumo, senza boati.
 * ===================================================================== */

/** Lungomare di Zanzibar: cielo tropicale, mare, palme, dhow, il palazzo. */
const Harbor: React.FC<{t: number; id: string; ruin?: number; half?: number; clock?: {h: number; m: number}; flag?: 'zanzibar' | 'white'; children?: React.ReactNode; palaceX?: number; palaceS?: number; beachTo?: number}> = ({
  t, id, ruin = 0, half = 0, clock, flag = 'zanzibar', children, palaceX = 760, palaceS = 0.8, beachTo = 3200,
}) => (
  <g>
    <SeaSky id={id} t={t} tone="tropic" horizon={720} sun={[1600, 200]} clouds={6} x0={-1200} w={4400} />
    <Sea id={`${id}s`} t={t} horizon={720} x0={-1200} w={4400} y1={1300} tone="tropic" />
    <path d={`M -1200 820 L ${beachTo} 820 Q ${beachTo - 120} 900 ${beachTo - 380} 1000 L -1200 1000 Z`} fill="#e8d6a8" />
    <Palace x={palaceX} y={830} s={palaceS} t={t} ruin={ruin} half={half} clock={clock} flagKind={flag} />
    <Palm x={palaceX - 640 * palaceS} y={840} h={560} t={t} lean={-8} seed={1} />
    <Palm x={palaceX + 600 * palaceS} y={840} h={500} t={t} lean={10} seed={2} />
    {children}
  </g>
);

/* ---------------------------------------------------------------- 4 · cartello */
export const Rank4: React.FC<{t: number}> = ({t}) => (
  <RankCard
    t={t}
    start={S.rank4}
    numAt={C.number4}
    titleAt={C.zanTitle}
    n="4"
    title="THE ANGLO-ZANZIBAR WAR"
    years="1896"
    icon={<BigClock x={0} y={0} r={100} h={9} m={38} />}
    tone="#1f3a4a"
    extra={<Stamp text="SHORTEST WAR EVER" x={-330} y={772} p={ramp(t, C.shortest - 0.05, C.shortest + 0.12)} size={44} rot={-5} />}
  />
);

/* ---------------------------------------------------------------- "IT'S 1896. THE SULTAN OF ZANZIBAR, AN ISLAND OFF EAST AFRICA," */
export const ZanMap: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.zanMap, {x: 960, y: 540, z: 1.0, r: -1}],
      [C.island0, {x: 1080, y: 560, z: 1.2, r: 0}, 'sine.inOut'],
      [S.flagHalf, {x: 1140, y: 560, z: 1.3, r: 1}],
    ]);
  return (
    <Shot16
      id="zanmap"
      t={t}
      camFn={camFn}
      bg="#3a2a1e"
      layers={[
        {depth: 0.85, node: <rect x={-800} y={-600} width={3600} height={2400} fill="#4a3424" />},
        {depth: 1, node: <g transform="translate(260 80)"><ZanzibarMap w={1400} h={980} t={t} hl={ramp(t, C.island0 - 0.2, C.island0 + 0.6)} year="1896" /></g>},
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "…DIES SUDDENLY." */
export const FlagHalf: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.flagHalf, {x: 760, y: 500, z: 1.0}], [S.throne, {x: 620, y: 440, z: 1.2}, 'sine.inOut']]);
  return (
    <Shot16
      id="flaghalf"
      t={t}
      camFn={camFn}
      bg="#3f9ad0"
      layers={[
        {
          depth: 1,
          node: (
            <Harbor t={t} id="fh" half={ramp(t, C.dies + 0.1, C.dies + 1.4, 'power1.inOut')} clock={{h: 7, m: 10}}>
              <Dhow x={1500} y={900} s={0.6} t={t} seed={1} />
              <Dhow x={-100} y={920} s={0.5} t={t} seed={2} />
            </Harbor>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "BRITAIN WANTS ITS OWN MAN ON THE THRONE." */
export const ThroneScene: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.throne, {x: 900, y: 540, z: 1.0}], [S.khalid, {x: 960, y: 540, z: 1.08}, 'sine.inOut']]);
  const tl = t - S.throne;
  const dist = clamp(stepX(tl - 0.3, 1.4, 0.7) / 420) * 420;
  const walk = dist / 420;
  const hx = 260 + dist;
  return (
    <Shot16
      id="throne"
      t={t}
      camFn={camFn}
      bg="#e8dcc0"
      layers={[
        {
          depth: 1,
          node: (
            <ThroneHall t={t}>
              <P who="hamud" expr="happy" x={hx} y={1040} s={0.7} t={t} seed={4} side={walk > 0 && walk < 1 ? 1 : undefined} walk={walk > 0 && walk < 1 ? stepPhase(tl - 0.3, 1.4) : undefined} />
              <P who="rawson" expr="smug" x={1460} y={1040} s={0.72} t={t} seed={5} armL={mix(10, 80, spring(t, C.britainWants + 0.4, 0.5))} armR={10} />
            </ThroneHall>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "BUT HIS COUSIN, KHALID, MOVES INTO THE PALACE FIRST AND DECLARES HIMSELF SULTAN." */
export const KhalidScene: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.khalid, {x: 960, y: 540, z: 1.08}],
      [C.palaceFirst, {x: 960, y: 500, z: 1.2}, 'sine.inOut'],
      [C.declares + 0.2, {x: 960, y: 430, z: 1.45}, 'power3.inOut'],
      [S.ultimatum, {x: 960, y: 420, z: 1.5}],
    ]);
  const zip = ramp(t, C.khalid0 - 0.1, C.khalid0 + 0.35, 'power3.in');
  const kx = mix(-300, 960, zip);
  const sit = spring(t, C.khalid0 + 0.35, 0.4);
  const decl = ramp(t, C.declares, C.declares + 0.5);
  const tag = spring(t, C.khalid0 + 0.5, 0.5);
  return (
    <Shot16
      id="khalid"
      t={t}
      camFn={camFn}
      bg="#e8dcc0"
      layers={[
        {
          depth: 1,
          node: (
            <ThroneHall t={t}>
              {decl > 0 && (
                <g transform="translate(960 560)">
                  {Array.from({length: 16}, (_, i) => <path key={i} d={`M 0 0 L ${Math.cos((i / 16) * Math.PI * 2 + t * 0.4) * 900} ${Math.sin((i / 16) * Math.PI * 2 + t * 0.4) * 900} L ${Math.cos((i / 16 + 0.03) * Math.PI * 2 + t * 0.4) * 900} ${Math.sin((i / 16 + 0.03) * Math.PI * 2 + t * 0.4) * 900} Z`} fill="#ffe8a0" opacity={0.25 * decl} />)}
                </g>
              )}
              <P who="hamud" expr={zip > 0.5 ? 'surprised' : 'happy'} x={660} y={1040} s={0.7} t={t} seed={4} />
              <P who="rawson" expr={zip > 0.5 ? 'annoyed' : 'smug'} x={1460} y={1040} s={0.72} t={t} seed={5} />
              {/* Khalid sfreccia e si siede sul trono per primo */}
              {zip < 1 && Array.from({length: 5}, (_, i) => <path key={i} d={`M ${kx - 200 - i * 40} ${700 + i * 50} L ${kx - 520 - i * 40} ${700 + i * 50}`} stroke="#3a2416" strokeWidth={6} opacity={0.5} strokeLinecap="round" />)}
              <P who="khalid" expr={decl > 0 ? 'smug' : 'sly'} x={kx} y={mix(1000, 880, sit)} s={0.72} t={t} seed={6} armL={decl > 0 ? mix(10, 150, spring(t, C.declares, 0.4)) : 60} armR={decl > 0 ? mix(10, 150, spring(t, C.declares, 0.4)) : 60} breathe={zip >= 1} />
              {tag > 0 && <g transform={`translate(1250 190) scale(${tag}) rotate(-3)`}><NameCard name="KHALID BIN BARGHASH" role="THE SULTAN'S COUSIN" /></g>}
            </ThroneHall>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "THE BRITISH GIVE HIM AN ULTIMATUM: LEAVE BY NINE IN THE MORNING." */
export const Ultimatum: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.ultimatum, {x: 960, y: 540, z: 1.0}], [C.leaveNine, {x: 1120, y: 450, z: 1.2}, 'power2.inOut'], [S.lockIn, {x: 1140, y: 440, z: 1.25}]]);
  const give = spring(t, C.ultimatum + 0.2, 0.5);
  const circle = ramp(t, C.leaveNine + 0.1, C.leaveNine + 0.7);
  const [lx, ly] = handPos(560, 1040, 0.72, 1, mix(10, 70, give));
  return (
    <Shot16
      id="ultimatum"
      t={t}
      camFn={camFn}
      bg="#e8dcc0"
      layers={[
        {
          depth: 1,
          node: (
            <ThroneHall t={t}>
              <g transform="translate(1470 360)">
                <BigClock x={0} y={0} r={170} h={8} m={Math.round(mix(0, 20, ramp(t, S.ultimatum, S.lockIn)))} />
                <circle cx={-118} cy={0} r={46} fill="none" stroke="#c0303a" strokeWidth={10} strokeDasharray={`${circle * 300} 300`} transform="rotate(180 -118 0)" />
                <text x={-230} y={-140} fontFamily={FONT_HAND} fontWeight={700} fontSize={52} fill="#c0303a" opacity={circle}>9:00!</text>
              </g>
              <P who="rawson" expr="angry" x={560} y={1040} s={0.72} t={t} seed={5} armR={mix(10, 70, give)} mouthOpen={lip(t, C.ultimatum, C.leaveNine + 0.8)} />
              <g transform={`translate(${lx + 60} ${ly - 30}) rotate(-6)`}>
                <Paper x={0} y={0} w={220} h={280} lines={['LEAVE BY', '9 A.M.']} title="ULTIMATUM" size={26} />
              </g>
              <P who="khalid" expr="annoyed" x={960} y={880} s={0.72} t={t} seed={6} armL={70} armR={70} />
            </ThroneHall>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "KHALID LOCKS HIMSELF IN THE PALACE WITH A FEW THOUSAND MEN, SOME OLD CANNONS, AND ONE ROYAL SHIP." */
export const LockIn: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.lockIn, {x: 900, y: 540, z: 0.96}], [C.royalShip, {x: 1100, y: 560, z: 0.92}, 'sine.inOut'], [S.bombard, {x: 1160, y: 560, z: 0.96}]]);
  const men = ramp(t, C.fewThousand - 0.1, C.fewThousand + 0.6);
  const guns = spring(t, C.oldCannons - 0.05, 0.5);
  const ship = ramp(t, C.royalShip - 0.3, C.royalShip + 0.5, 'power2.out');
  return (
    <Shot16
      id="lockin"
      t={t}
      camFn={camFn}
      bg="#3f9ad0"
      layers={[
        {
          depth: 1,
          node: (
            <Harbor t={t} id="li" clock={{h: 8, m: 30}} palaceX={700}>
              {/* askari sulle verande */}
              {Array.from({length: 7}, (_, i) => {
                const k = clamp(men * 7 - i);
                return <P key={i} who="askari" expr={i % 2 ? 'angry' : 'neutral'} x={330 + i * 120} y={830 - 0.8 * 400 + (1 - k) * 60} s={0.24} t={t} seed={i} shadow={false} breathe={false} />;
              })}
              {/* vecchi cannoni sul lungomare (uno arrugginito che si piega) */}
              {[0, 1, 2].map((i) => (
                <g key={i} transform={`translate(${200 + i * 380} ${960 + (1 - guns) * 200})`} opacity={clamp(guns * 2)}>
                  <OldCannon x={0} y={0} s={0.7} rust={i === 1} droop={i === 1 ? ramp(t, C.oldCannons + 0.5, C.oldCannons + 1.2, 'bounce.out') * 22 : 0} aim={6} />
                </g>
              ))}
              {/* la nave reale, l'HHS Glasgow */}
              <g transform={`translate(${mix(2400, 1600, ship)} 780) scale(0.42)`}>
                <Steamship t={t} hull="#f4efe2" upper="#f4efe2" funnel="#e2b84a" flag="zanzibar" guns={2} seed={3} len={0.8} />
              </g>
            </Harbor>
          ),
        },
      ]}
    />
  );
};

/** Nave a galla: lo scafo sotto la linea di galleggiamento è tagliato (la nave dondola "dentro" l'acqua), schiuma sul bordo. */
const Afloat: React.FC<{id: string; x: number; y: number; s: number; t: number; dir?: 1 | -1; children: React.ReactNode; w?: number}> = ({id, x, y, s, t, dir = 1, children, w = 1120}) => (
  <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`}>
    <defs>
      <clipPath id={`${id}wl`}>
        <rect x={-3000} y={-3000} width={6000} height={3014} />
      </clipPath>
    </defs>
    <g clipPath={`url(#${id}wl)`}>{children}</g>
    <HullFoam x={0} y={-2} w={w} t={t} />
  </g>
);

/* ---------------------------------------------------------------- "AT NINE O'CLOCK, BRITISH WARSHIPS OPEN FIRE." */
export const Bombard: React.FC<{t: number}> = ({t}) => {
  // si parte stretti sull'orologio del palazzo (le 9 in punto), poi la camera si apre sulla flotta che fa fuoco
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.bombard, {x: 420, y: 340, z: 1.6, r: 0}],
      [C.openFire - 0.4, {x: 960, y: 540, z: 1.0, r: 0}, 'power2.inOut'],
      [S.nineForty, {x: 1000, y: 540, z: 0.96, r: 0}],
    ]);
  const fire = (k: number) => [C.openFire + 0.1 + k * 0.17, C.openFire + 0.7 + k * 0.23, C.openFire + 1.4 + k * 0.2, C.openFire + 2.1 + k * 0.19];
  const ships = [
    {x: 1190, y: 790, s: 0.36, k: 2},
    {x: 1760, y: 845, s: 0.5, k: 1},
    {x: 1380, y: 925, s: 0.66, k: 0},
  ];
  return (
    <Shot16
      id="bombard"
      t={t}
      camFn={camFn}
      bg="#3f9ad0"
      hand={0.7}
      layers={[
        {
          depth: 1,
          node: (
            <Harbor t={t} id="bm" clock={{h: 9, m: 0}} palaceX={420} palaceS={0.62} beachTo={980} ruin={ramp(t, C.openFire + 0.5, S.nineForty + 0.6) * 0.6}>
              {t > C.openFire + 0.15 && [0, 1, 2].map((i) => <Puff key={i} x={220 + i * 200} y={560} t={t} at={C.openFire + 0.3 + i * 0.5} s={1.6} dark />)}
              {ships.map((sh) => (
                <Afloat key={sh.k} id={`bm${sh.k}`} x={sh.x} y={sh.y} s={sh.s} t={t} dir={-1}>
                  <Steamship t={t} flag="whiteEnsign" fire={fire(sh.k)} seed={sh.k + 5} />
                </Afloat>
              ))}
            </Harbor>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "AT AROUND NINE FORTY… IT'S OVER." */
export const NineForty: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.nineForty, {x: 960, y: 520, z: 1.25}], [C.over, {x: 960, y: 520, z: 1.0}, 'power2.inOut'], [S.ruins, {x: 960, y: 520, z: 0.98}]]);
  const m = mix(0, 40, ramp(t, C.nineForty + 0.1, C.nineForty + 1.1, 'power2.inOut'));
  const white = ramp(t, C.over - 0.1, C.over + 0.7, 'power2.out');
  return (
    <Shot16
      id="nineforty"
      t={t}
      camFn={camFn}
      bg="#7a8a96"
      layers={[
        {depth: 0.6, node: <g><SeaSky id="nf" t={t} tone="grey" horizon={900} sun={[1500, 200]} clouds={6} x0={-1200} w={4400} />{[0, 1, 2, 3].map((i) => <Puff key={i} x={200 + i * 500} y={800} t={t} at={t - 0.8 - ((t * 0.4 + i * 0.25) % 2.2)} s={2.6} dark />)}</g>},
        {
          depth: 1,
          node: (
            <g>
              <BigClock x={960} y={480} r={330} h={9} m={m} face="#f4efe2" rim="#c9b48a" />
              {white > 0 && (
                <g transform={`translate(1420 ${900 - white * 400})`}>
                  <WavingFlag kind="white" t={t} w={260} h={170} pole={360} seed={7} />
                </g>
              )}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "THE PALACE IS IN RUINS." */
export const Ruins: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.ruins, {x: 760, y: 520, z: 1.05}], [S.sunk, {x: 800, y: 520, z: 1.12}, 'sine.inOut']]);
  return (
    <Shot16
      id="ruins"
      t={t}
      camFn={camFn}
      bg="#7a8a96"
      layers={[{depth: 1, node: <Harbor t={t} id="rn" ruin={1} clock={{h: 9, m: 40}} flag="white" />}]}
    />
  );
};

/* ---------------------------------------------------------------- "THE ROYAL SHIP IS AT THE BOTTOM OF THE HARBOR." */
export const Sunk: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.sunk, {x: 960, y: 420, z: 1.0}], [C.bottom, {x: 960, y: 640, z: 1.05}, 'power2.inOut'], [S.scale, {x: 960, y: 660, z: 1.08}]]);
  const r = rand(5);
  return (
    <Shot16
      id="sunk"
      t={t}
      camFn={camFn}
      bg="#3f9ad0"
      layers={[
        {
          depth: 1,
          node: (
            <g>
              <SeaSky id="sk" t={t} tone="tropic" horizon={300} sun={[1500, 60]} clouds={4} x0={-1200} w={4400} y0={-900} />
              <rect x={-1200} y={300} width={4400} height={1300} fill="#1f6f8e" />
              <rect x={-1200} y={300} width={4400} height={1300} fill="#0b3448" opacity={0.5} />
              <path d={`M -1200 300 ${Array.from({length: 46}, (_, i) => `Q ${-1200 + i * 100 + 50} ${300 + Math.sin(t * 3 + i) * 12} ${-1200 + (i + 1) * 100} 300`).join(' ')}`} stroke="#dff0f4" strokeWidth={10} fill="none" />
              {/* raggi di luce nell'acqua */}
              {Array.from({length: 6}, (_, i) => <path key={i} d={`M ${200 + i * 300} 300 L ${100 + i * 300} 1200 L ${260 + i * 300} 1200 Z`} fill="#bfe6f0" opacity={0.08} />)}
              {/* la nave sul fondale, gli alberi che spuntano dall'acqua */}
              <g transform="translate(960 1080) rotate(-12) scale(0.7)">
                <Steamship t={0} hull="#a8b8b4" upper="#c9d6d0" funnel="#8a7a4a" flag="zanzibar" guns={2} rock={0} smoke={false} len={0.8} />
              </g>
              <rect x={-1200} y={1120} width={4400} height={500} fill="#c9b48a" />
              {Array.from({length: 10}, (_, i) => {
                const fx = ((r() * 2400 + t * (60 + i * 10)) % 2600) - 300;
                const fy = 500 + r() * 500;
                return (
                  <g key={i} transform={`translate(${fx} ${fy})`}>
                    <path d="M 0 0 Q 30 -18 60 0 Q 30 18 0 0 Z M 0 0 L -20 -14 L -20 14 Z" fill={i % 2 ? '#f2a03a' : '#e8d24a'} stroke={OUT} strokeWidth={3} />
                    <circle cx={44} cy={-3} r={3} fill="#1a1414" />
                  </g>
                );
              })}
              {Array.from({length: 12}, (_, i) => {
                const ph = (t * 0.5 + i / 12) % 1;
                return <circle key={`b${i}`} cx={800 + i * 30 + Math.sin(ph * 9 + i) * 10} cy={1000 - ph * 680} r={4 + (i % 4) * 2} fill="#dff0f4" opacity={0.6 * (1 - ph)} />;
              })}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "AROUND FIVE HUNDRED OF KHALID'S MEN ARE KILLED OR WOUNDED. ON THE BRITISH SIDE, ONE SAILOR IS WOUNDED." */
export const ScaleScene: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.scale, {x: 960, y: 520, z: 1.0}], [C.oneSailor + 0.1, {x: 1160, y: 470, z: 1.3}, 'power2.inOut'], [S.stopwatch, {x: 1170, y: 470, z: 1.34}]]);
  const tilt = mix(0, 24, ramp(t, C.fiveHundred + 0.2, C.killed + 0.8, 'power2.out'));
  return (
    <Shot16
      id="scale"
      t={t}
      camFn={camFn}
      bg="#2a2426"
      layers={[
        {depth: 0.85, node: <rect x={-800} y={-600} width={3600} height={2400} fill="#3a3234" />},
        {
          depth: 1,
          node: (
            <g transform="translate(960 300) scale(0.9)">
              <Balance
                tilt={tilt}
                left={
                  <g transform="translate(0 -10)">
                    <path d="M -130 0 Q -140 -160 -40 -190 L 40 -190 Q 140 -160 130 0 Z" fill="#5a4a3a" stroke={OUT} strokeWidth={7} />
                    <path d="M -40 -190 Q 0 -230 40 -190" stroke="#3a2a1e" strokeWidth={10} fill="none" />
                    <text x={0} y={-70} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={70} fill="#f3ead2">≈500</text>
                  </g>
                }
                right={
                  <g transform="translate(0 0)">
                    <P who="sailor" expr={t > C.oneSailor ? 'worried' : 'neutral'} x={0} y={0} s={0.26} t={t} seed={3} armL={t > C.oneSailor ? 60 : 10} shadow={false} />
                    {t > C.oneSailor && <rect x={-48} y={-74} width={30} height={14} rx={4} fill="#e8c8a8" stroke={OUT} strokeWidth={3} transform="rotate(-30 -33 -67)" />}
                  </g>
                }
              />
              <text x={-520} y={-80} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={46} fill="#e8dcc0">ZANZIBAR</text>
              <text x={520} y={-80} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={46} fill="#e8dcc0">BRITAIN</text>
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "THE WAR LASTED SOMEWHERE BETWEEN THIRTY-EIGHT AND FORTY-FIVE MINUTES." */
export const StopwatchScene: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.stopwatch, {x: 980, y: 540, z: 1.05}], [S.cinema, {x: 980, y: 520, z: 1.2}, 'sine.inOut']]);
  const min = mix(0, 38, ramp(t, S.stopwatch + 0.2, C.between38 + 0.7, 'power2.out')) + mix(0, 7, ramp(t, C.fortyFive - 0.1, C.fortyFive + 0.5, 'power2.inOut'));
  return (
    <Shot16
      id="stopwatch"
      t={t}
      camFn={camFn}
      bg="#1e2a34"
      layers={[
        {depth: 0.85, node: <rect x={-800} y={-600} width={3600} height={2400} fill="#24323e" />},
        {
          depth: 1,
          node: (
            <g>
              <Stopwatch x={780} y={560} s={1.25} sec={(t * 60) % 60} min={min} press={t < S.stopwatch + 0.3 ? 1 - ramp(t, S.stopwatch, S.stopwatch + 0.3) : 0} />
              <text x={1430} y={600} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={130} fill="#f2c14e" stroke={OUT} strokeWidth={10} paintOrder="stroke" transform={`rotate(-4 1430 600)`}>{`${Math.round(min)} MIN`}</text>
              <text x={1430} y={690} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={44} fill="#e8dcc0" letterSpacing={6} opacity={ramp(t, S.stopwatch + 0.4, S.stopwatch + 0.8)}>TOTAL WAR</text>
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "SHORTER THAN A MOVIE." */
export const CinemaScene: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.cinema, {x: 960, y: 520, z: 1.0}], [S.escape, {x: 960, y: 500, z: 1.08}, 'sine.inOut']]);
  return (
    <Shot16
      id="cinema"
      t={t}
      camFn={camFn}
      bg="#1a0e10"
      layers={[
        {
          depth: 1,
          node: (
            <Cinema t={t}>
              <rect width={1200} height={640} fill="#d9d2c4" />
              <text x={600} y={180} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={110} fill="#2a2420">THE WAR</text>
              <text x={600} y={330} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={70} fill="#2a2420">RUNNING TIME: 38 MIN</text>
              <text x={600} y={470} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={50} fill="#7a1d15">(an average movie: 2 hours)</text>
              {Array.from({length: 4}, (_, i) => <path key={i} d={`M ${(i * 337 + t * 900) % 1200} 0 L ${(i * 337 + t * 900) % 1200 + 3} 640`} stroke="#8a8278" strokeWidth={2} opacity={0.5} />)}
            </Cinema>
          ),
        },
        {
          depth: 1.25,
          node: (
            <g transform="translate(1660 1080)">
              <path d="M -120 0 L -90 -260 L 90 -260 L 120 0 Z" fill="#f4efe2" stroke={OUT} strokeWidth={8} />
              {[-60, 0, 60].map((x) => <path key={x} d={`M ${x - 16} -260 L ${x * 1.2 - 10} 0`} stroke="#c0392b" strokeWidth={22} />)}
              {Array.from({length: 12}, (_, i) => <circle key={i} cx={-80 + (i % 6) * 32} cy={-280 - Math.floor(i / 6) * 26 + Math.sin(i) * 6} r={22} fill="#fff6d8" stroke={OUT} strokeWidth={4} />)}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "AND KHALID? HE ESCAPED THROUGH A BACK DOOR…" */
export const Escape: React.FC<{t: number}> = ({t}) => {
  // retro del palazzo: fumo dietro il tetto, la porticina trema… e su "back door" si spalanca e Khalid scappa
  const burst = C.backDoor - 0.3;
  const camFn = (tt: number) => camAt(tt, [[S.escape, {x: 900, y: 560, z: 1.12}], [burst, {x: 880, y: 600, z: 1.3}, 'sine.inOut'], [burst + 0.25, {x: 960, y: 590, z: 1.18}, 'power2.out'], [S.consulate, {x: 1080, y: 580, z: 1.15}]]);
  const open = t < burst ? 0 : 1 - Math.exp(-(t - burst) * 18) * Math.cos((t - burst) * 22);
  const rattle = t > C.andKhalid + 0.35 && t < burst ? Math.sin(t * 70) * 3 * ramp(t, C.andKhalid + 0.35, burst) : 0;
  const tr = t - burst;
  const kx = 880 + (tr > 0 ? stepX(tr, 2.6, 0.62) : 0);
  const ks = mix(0.5, 0.62, ramp(t, burst, burst + 0.3, 'power2.out'));
  return (
    <Shot16
      id="escape"
      t={t}
      camFn={camFn}
      bg="#c9d6d0"
      layers={[
        {depth: 0.3, node: <g><SeaSky id="es" t={t} tone="grey" horizon={700} sun={[1500, 200]} clouds={5} x0={-1200} w={4400} />{[0, 1, 2].map((i) => <Puff key={i} x={200 + i * 700} y={260} t={t} at={t - 0.6 - ((t * 0.5 + i * 0.7) % 2.2)} s={3} dark />)}</g>},
        {
          depth: 1,
          node: (
            <g>
              <rect x={-1200} y={-200} width={4400} height={1100} fill="#ece6d6" stroke={OUT} strokeWidth={10} />
              {Array.from({length: 7}, (_, i) => <rect key={i} x={-400 + i * 420} y={100} width={140} height={200} fill="#3a4a5a" stroke={OUT} strokeWidth={7} />)}
              {/* crepe e calcinacci (il palazzo è sotto tiro) */}
              <path d="M 1300 -200 L 1340 40 L 1290 160 L 1360 330" stroke="#8a8070" strokeWidth={6} fill="none" />
              {Array.from({length: 4}, (_, i) => {
                const ph = (t * 0.7 + i * 0.29) % 1;
                return <rect key={i} x={560 + i * 160} y={-40 + ph * 940} width={16} height={12} fill="#b8ae98" stroke={OUT} strokeWidth={3} transform={`rotate(${ph * 400} ${568 + i * 160} ${-34 + ph * 940})`} />;
              })}
              <rect x={760} y={560} width={240} height={340} fill="#1e140e" stroke={OUT} strokeWidth={9} />
              {/* la porta: trema, poi si spalanca sui cardini (a sinistra) */}
              <g transform={`translate(${760 + rattle} 0)`}>
                <g transform={`scale(${1 - clamp(open) * 0.85 + Math.max(0, open - 1) * -0.6} 1)`}>
                  <rect x={0} y={560} width={240} height={340} fill="#7a5030" stroke={OUT} strokeWidth={9} />
                  <path d="M 30 600 L 210 600 L 210 860 L 30 860 Z" fill="none" stroke="#5a3820" strokeWidth={6} />
                  <circle cx={200} cy={730} r={12} fill="#d4b45a" />
                </g>
              </g>
              <rect x={-1200} y={900} width={4400} height={700} fill="#c9b48a" />
              {tr > 0 && tr < 0.6 && <Puff x={790} y={600} t={t} at={burst} s={0.8} dir={-1} />}
              {tr > 0 && Array.from({length: 4}, (_, i) => <path key={i} d={`M ${kx - 110 - i * 26} ${740 + i * 64} L ${kx - 280 - i * 26} ${740 + i * 64}`} stroke="#3a2416" strokeWidth={6} opacity={0.45} strokeLinecap="round" />)}
              {tr > 0 && <P who="khalid" expr="worried" x={kx} y={mix(990, 1010, ramp(t, burst, burst + 0.3))} s={ks} t={t} seed={6} side={1} walk={stepPhase(tr, 2.6)} look={-1} />}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "…AND RAN TO THE GERMAN CONSULATE." */
export const ConsulateScene: React.FC<{t: number}> = ({t}) => {
  const tl = t - S.consulate;
  const camFn = (tt: number) => camAt(tt, [[S.consulate, {x: 760, y: 540, z: 1.0}], [C.consulate + 0.4, {x: 1200, y: 520, z: 1.05}, 'power2.inOut'], [S.rank3, {x: 1240, y: 520, z: 1.08}]]);
  const kx = 200 + stepX(tl, 2.8, 0.6) * 1.0;
  const inside = kx > 1320;
  const door = inside ? 1 - ramp(t, S.consulate + 1.6, S.consulate + 1.8, 'bounce.out') : ramp(t, S.consulate + 0.6, S.consulate + 1.0);
  return (
    <Shot16
      id="consulate"
      t={t}
      camFn={camFn}
      bg="#3f9ad0"
      layers={[
        {depth: 0.25, node: <SeaSky id="cs" t={t} tone="tropic" horizon={700} sun={[1600, 200]} clouds={6} x0={-1200} w={4400} />},
        {
          depth: 1,
          node: (
            <g>
              <rect x={-1200} y={880} width={4400} height={700} fill="#e8d6a8" />
              <Palm x={-100} y={900} h={520} t={t} lean={-6} seed={3} />
              <Consulate x={1400} y={900} s={0.95} t={t} door={door} />
              <Palm x={2100} y={900} h={480} t={t} lean={8} seed={4} />
              {!inside && <P who="khalid" expr="worried" x={kx} y={1010} s={0.62} t={t} seed={6} side={1} walk={stepPhase(tl, 2.8)} />}
              {!inside && Array.from({length: 3}, (_, i) => <path key={i} d={`M ${kx - 120 - i * 30} ${780 + i * 60} L ${kx - 260 - i * 30} ${780 + i * 60}`} stroke="#3a2416" strokeWidth={6} opacity={0.4} strokeLinecap="round" />)}
            </g>
          ),
        },
      ]}
    />
  );
};

export const _z = {Flash};
