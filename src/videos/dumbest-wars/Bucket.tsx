import React from 'react';
import {OUT, stepPhase, stepX} from '../../lib/Character';
import {FONT_HAND, FONT_PRINT, FONT_TITLE} from '../../lib/fonts';
import {camAt, clamp, mix, rand, ramp} from '../../lib/kit';
import {Bookshelf} from '../../lib/propsMedieval';
import {Magnifier, Spotlight, TearCalendar} from '../../lib/propsWW2';
import {Plaque, WoodBucket} from '../../lib/propsDumb';
import {CitySkyline, CityWall, Hourglass, ItalyMap, Laurel, OperaStage, PoemBook, Tower, Troops, WallTorch, Well} from '../../lib/setsItaly1325';
import {SeaSky, WavingFlag} from '../../lib/setsSea';
import {C, S} from './cues';
import {P, Shot16, handPos, lip, spring} from './kit';
import {RankCard} from './rank';

/* =====================================================================
 * 5 · LA GUERRA DELLA SECCHIA (1:48–2:54): Modena contro Bologna, 1325. La secchia rubata, la battaglia di Zappolino,
 * la verità degli storici (papi e imperatori), il poema di Tassoni e l'opera di Salieri, la secchia ancora a Modena.
 * ===================================================================== */

const NIGHT = '#16203a';

/** Pianura emiliana: cielo, colline basse, prato. */
const Plain: React.FC<{t: number; id: string; tone?: 'day' | 'sunset' | 'dusk' | 'night'; horizon?: number}> = ({t, id, tone = 'day', horizon = 640}) => (
  <g>
    <SeaSky id={id} t={t} tone={tone} horizon={horizon} sun={tone === 'night' ? [1500, 200] : [1500, 260]} clouds={5} x0={-1200} w={4400} stars={tone === 'night' ? 60 : 0} />
    <path d={`M -1200 ${horizon} Q -400 ${horizon - 60} 300 ${horizon - 10} Q 1100 ${horizon - 70} 1800 ${horizon - 20} Q 2600 ${horizon - 60} 3200 ${horizon} L 3200 ${horizon + 900} L -1200 ${horizon + 900} Z`} fill={tone === 'night' ? '#2a3a3a' : tone === 'dusk' ? '#6a6a4a' : '#9ab062'} />
  </g>
);

const Field: React.FC<{y: number; tone?: 'day' | 'dusk' | 'night'}> = ({y, tone = 'day'}) => (
  <g>
    <rect x={-1200} y={y} width={4400} height={900} fill={tone === 'night' ? '#26302c' : tone === 'dusk' ? '#7a7448' : '#8fa850'} />
    {Array.from({length: 60}, (_, i) => {
      const r = rand(i + 3);
      const x = -1200 + r() * 4400;
      const yy = y + 20 + r() * 400;
      return <path key={i} d={`M ${x} ${yy} q 4 -20 10 -26 m 4 26 q 4 -18 14 -22`} stroke={tone === 'night' ? '#1a221e' : '#6f8a40'} strokeWidth={4} fill="none" />;
    })}
  </g>
);

/* ---------------------------------------------------------------- 5 · cartello */
export const Rank5: React.FC<{t: number}> = ({t}) => (
  <RankCard t={t} start={S.rank5} numAt={C.number5} titleAt={C.bucketTitle} n="5" title="THE WAR OF THE BUCKET" years="1325" icon={<WoodBucket x={0} y={60} s={0.7} rot={Math.sin(t * 3) * 8} />} tone="#2a3a24" />
);

/* ---------------------------------------------------------------- "IT'S 1325, IN ITALY." */
export const ItalyMapScene: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.italyMap, {x: 960, y: 540, z: 1.0, r: -1}],
      [C.italy + 0.2, {x: 940, y: 520, z: 1.12, r: 0}, 'sine.inOut'],
      [S.rivals, {x: 820, y: 360, z: 1.9, r: 1}, 'power2.in'],
    ]);
  return (
    <Shot16
      id="italymap"
      t={t}
      camFn={camFn}
      bg="#3a2a1e"
      layers={[
        {depth: 0.85, node: <rect x={-800} y={-600} width={3600} height={2400} fill="#4a3424" />},
        {depth: 1, node: <g transform="translate(260 80)"><ItalyMap w={1400} h={980} t={t} hl={ramp(t, C.italy, S.rivals)} year="1325" /></g>},
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "TWO NEIGHBORING CITIES, MODENA AND BOLOGNA, HATE EACH OTHER." */
const Grawlix: React.FC<{x: number; y: number; p: number; t: number}> = ({x, y, p, t}) =>
  p <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${ramp(p, 0, 1, 'back.out(2)')}) rotate(${Math.sin(t * 9) * 4})`}>
      <path d="M -150 -70 Q -150 -110 -100 -110 L 100 -110 Q 150 -110 150 -70 L 150 40 Q 150 80 100 80 L 10 80 L -30 130 L -20 80 L -100 80 Q -150 80 -150 40 Z" fill="#fffaf0" stroke={OUT} strokeWidth={7} />
      <text x={0} y={10} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={70} fill="#c0392b">#@$%!</text>
    </g>
  );

export const Rivals: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.rivals, {x: 560, y: 520, z: 1.25, r: 0}],
      [C.bologna0, {x: 1360, y: 520, z: 1.25, r: 0}, 'power2.inOut'],
      [C.hate, {x: 960, y: 540, z: 0.9, r: 0}, 'power2.inOut'],
      [S.sneak, {x: 960, y: 540, z: 0.95, r: 0}],
    ]);
  const angry = t > C.hate - 0.2;
  return (
    <Shot16
      id="rivals"
      t={t}
      camFn={camFn}
      bg="#7fb2d6"
      layers={[
        {depth: 0.2, node: <Plain t={t} id="rv" horizon={720} />},
        {
          depth: 1,
          node: (
            <g>
              <Field y={860} />
              <CitySkyline x={230} y={880} s={0.72} city="modena" t={t} />
              <CitySkyline x={1700} y={880} s={0.72} city="bologna" t={t} />
              <P who="modenese" expr={angry ? 'angry' : 'smug'} x={430} y={760} s={0.36} t={t} seed={1} armL={angry ? 140 + Math.sin(t * 12) * 20 : 10} armR={angry ? 120 : 10} mouthOpen={angry ? lip(t, C.hate, S.sneak) : undefined} shadow={false} />
              <P who="bolognese" expr={angry ? 'angry' : 'annoyed'} x={1500} y={760} s={0.36} t={t} seed={2} armR={angry ? 150 + Math.sin(t * 11) * 20 : 10} armL={angry ? 100 : 10} mouthOpen={angry ? lip(t, C.hate + 0.1, S.sneak) : undefined} shadow={false} />
              <Grawlix x={640} y={360} p={ramp(t, C.hate, C.hate + 0.3)} t={t} />
              <Grawlix x={1290} y={360} p={ramp(t, C.hate + 0.2, C.hate + 0.5)} t={t + 1} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "ONE NIGHT, THE STORY GOES, SOLDIERS FROM MODENA SNEAK INTO BOLOGNA…" */
const NightStreet: React.FC<{t: number; children?: React.ReactNode}> = ({t, children}) => (
  <g>
    <rect x={-1200} y={-600} width={4400} height={2400} fill={NIGHT} />
    <SeaSky id="ns" t={t} tone="night" horizon={700} sun={[1500, 180]} clouds={3} x0={-1200} w={4400} stars={70} />
    {/* case di Bologna (portici) */}
    {Array.from({length: 9}, (_, i) => {
      const x = -400 + i * 380;
      const h = 420 + (i % 3) * 80;
      return (
        <g key={i}>
          <rect x={x} y={900 - h} width={360} height={h} fill={i % 2 ? '#7a5a4a' : '#6a4a3e'} stroke={OUT} strokeWidth={8} />
          <path d={`M ${x - 10} ${900 - h} L ${x + 180} ${900 - h - 80} L ${x + 370} ${900 - h} Z`} fill="#5a2a22" stroke={OUT} strokeWidth={7} />
          {[0, 1, 2].map((k) => <path key={k} d={`M ${x + 20 + k * 115} 900 L ${x + 20 + k * 115} 760 Q ${x + 70 + k * 115} 700 ${x + 120 + k * 115} 760 L ${x + 120 + k * 115} 900 Z`} fill="#2a1e1a" />)}
          <rect x={x + 130} y={900 - h + 80} width={90} height={110} fill={i % 3 === 1 ? '#f3c96a' : '#2a2a3a'} stroke={OUT} strokeWidth={6} />
        </g>
      );
    })}
    <Tower x={2900} y={900} w={90} h={900} c="#7a4a3a" windows={4} />
    <rect x={-1200} y={900} width={4400} height={700} fill="#3a3436" />
    {Array.from({length: 40}, (_, i) => <path key={i} d={`M ${-1200 + i * 120} 900 L ${-1400 + i * 120 - 300} 1600`} stroke="#2a2426" strokeWidth={4} opacity={0.6} />)}
    {children}
    <rect x={-1200} y={-600} width={4400} height={2400} fill="#1a2448" opacity={0.25} />
  </g>
);

export const Sneak: React.FC<{t: number}> = ({t}) => {
  const tl = t - S.sneak;
  const camFn = (tt: number) => {
    const l = tt - S.sneak;
    return camAt(tt, [
      [S.sneak, {x: 700, y: 560, z: 1.05, r: 0}],
      [S.steal, {x: 700 + 0.55 * stepX(l, 0.9, 0.5), y: 560, z: 1.12, r: 0}, 'none'],
    ]);
  };
  return (
    <Shot16
      id="sneak"
      t={t}
      camFn={camFn}
      bg={NIGHT}
      hand={0.4}
      layers={[
        {
          depth: 1,
          node: (
            <NightStreet t={t}>
              <WallTorch x={1500} y={540} t={t} />
              {/* guardia bolognese addormentata */}
              <P who="bolognese" expr="asleep" x={1500} y={960} s={0.5} t={t} seed={4} tilt={14} armL={-6} armR={-6} />
              {Array.from({length: 3}, (_, i) => (
                <text key={i} x={1560 + ((t * 40 + i * 30) % 90)} y={560 - ((t * 60 + i * 40) % 140)} fontFamily={FONT_TITLE} fontSize={40 + i * 8} fill="#d9e4ff" opacity={0.8}>z</text>
              ))}
              {/* tre modenesi in punta di piedi */}
              {[0, 1, 2].map((i) => {
                const x = 200 - i * 230 + stepX(tl, 0.9, 0.5) * 1.0;
                return <P key={i} who="modenese" expr={i === 0 ? 'sly' : 'worried'} x={x} y={990 - Math.abs(Math.sin(stepPhase(tl, 0.9) + i)) * 12} s={0.52} t={t} seed={i + 5} side={1} walk={stepPhase(tl, 0.9) + i * 0.6} />;
              })}
            </NightStreet>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "AND STEAL A WOODEN BUCKET FROM THE TOWN WELL." */
export const Steal: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.steal, {x: 960, y: 560, z: 1.0, r: 0}],
      [C.woodenBucket, {x: 1000, y: 500, z: 1.28, r: 0}, 'power2.inOut'],
      [S.wantsBack, {x: 1060, y: 520, z: 1.2, r: 0}],
    ]);
  const lift = ramp(t, C.woodenBucket - 0.25, C.woodenBucket + 0.35, 'back.out(1.6)');
  const run = ramp(t, C.townWell + 0.3, S.wantsBack + 0.4, 'power2.in');
  const [hx, hy] = handPos(1150 + run * 900, 1000, 0.6, -1, mix(20, 140, lift));
  return (
    <Shot16
      id="steal"
      t={t}
      camFn={camFn}
      bg={NIGHT}
      layers={[
        {
          depth: 1,
          node: (
            <NightStreet t={t}>
              <Well x={960} y={1000} s={0.8} t={t} bucket={false} rope={130} night />
              <WallTorch x={380} y={560} t={t} seed={2} />
              <P who="modenese" expr="excited" x={700 + run * 700} y={1000} s={0.55} t={t} seed={5} armL={130} armR={40} />
              <P who="modenese" expr="sly" x={1150 + run * 900} y={1000} s={0.6} t={t} seed={6} armL={mix(20, 140, lift)} armR={20} />
              <WoodBucket x={mix(960, hx, lift)} y={mix(1000 - 0.8 * 389 + 0.8 * 140, hy - 80, lift)} s={0.48} rot={lift * -20 + Math.sin(t * 5) * 6} />
              {lift > 0.3 && <path d={`M ${hx - 40} ${hy - 160} l -20 -30 M ${hx} ${hy - 170} l 0 -36 M ${hx + 40} ${hy - 160} l 20 -30`} stroke="#ffe08a" strokeWidth={6} strokeLinecap="round" opacity={Math.sin(lift * Math.PI)} />}
            </NightStreet>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "BOLOGNA WANTS ITS BUCKET BACK." */
export const WantsBack: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.wantsBack, {x: 960, y: 560, z: 1.08}], [S.modenaNo, {x: 900, y: 520, z: 1.22}, 'sine.inOut']]);
  const point = spring(t, C.wantsBack + 0.3, 0.45);
  return (
    <Shot16
      id="wantsback"
      t={t}
      camFn={camFn}
      bg="#9fc4d6"
      layers={[
        {depth: 0.25, node: <Plain t={t} id="wb" horizon={700} />},
        {
          depth: 1,
          node: (
            <g>
              <rect x={-1200} y={900} width={4400} height={800} fill="#b8a888" />
              <CityWall x0={-1200} x1={3200} y={900} h={380} c="#c9a06a" />
              <Well x={760} y={1000} s={0.85} t={t} bucket={false} rope={150 + Math.sin(t * 2) * 6} />
              <P who="podesta" expr="angry" x={1200} y={1010} s={0.7} t={t} seed={3} armL={mix(10, 85, point)} armR={20} mouthOpen={lip(t, C.wantsBack, S.modenaNo)} />
              {[0, 1, 2, 3].map((i) => <P key={i} who="bolognese" expr={i % 2 ? 'angry' : 'annoyed'} x={1480 + i * 140} y={960 - (i % 2) * 20} s={0.46} t={t} seed={i + 9} armR={i % 2 ? 140 + Math.sin(t * 8 + i) * 16 : 20} />)}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "MODENA SAYS NO." */
export const ModenaNo: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.modenaNo, {x: 960, y: 520, z: 1.25}], [S.bolArmy, {x: 960, y: 500, z: 1.35}, 'sine.inOut']]);
  const shake = t > C.modenaNo + 0.3 ? Math.sin((t - C.modenaNo) * 20) * 9 * Math.exp(-(t - C.modenaNo - 0.3) * 1.5) : 0;
  return (
    <Shot16
      id="modenano"
      t={t}
      camFn={camFn}
      bg="#9fc4d6"
      layers={[
        {depth: 0.3, node: <Plain t={t} id="mn" horizon={700} />},
        {
          depth: 1,
          node: (
            <g>
              <CityWall x0={-1200} x1={3200} y={1200} h={460} c="#e2d0a8" />
              <g transform="translate(1400 740)"><WavingFlag kind="modena" t={t} w={220} h={140} pole={420} seed={1} /></g>
              <P who="modenese" expr="smug" x={960} y={1000} s={0.82} t={t} seed={5} armL={70} armR={70} tilt={shake} mouthOpen={lip(t, C.modenaNo + 0.25, C.modenaNo + 0.7)} />
              <WoodBucket x={960} y={720} s={0.62} rot={Math.sin(t * 2) * 3} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "AND SO, MORE THAN THIRTY THOUSAND BOLOGNESE SOLDIERS MARCH AGAINST…" */
const Herald: React.FC<{x: number; y: number; text: string; p: number; color: string}> = ({x, y, text, p, color}) => (
  <g transform={`translate(${x} ${y}) scale(${ramp(p, 0, 1, 'back.out(2)')})`}>
    <rect x={-10} y={0} width={20} height={240} fill="#6a4a2e" stroke={OUT} strokeWidth={6} />
    <rect x={-210} y={-120} width={420} height={140} rx={12} fill="#f3ead2" stroke={OUT} strokeWidth={8} />
    <rect x={-210} y={-120} width={420} height={26} fill={color} />
    <text x={0} y={-2} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={84} fill={color} stroke={OUT} strokeWidth={4} paintOrder="stroke">{text}</text>
  </g>
);

export const BolArmy: React.FC<{t: number}> = ({t}) => {
  const tl = t - S.bolArmy;
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.bolArmy, {x: 1400, y: 560, z: 1.25, r: 0}],
      [C.thirtyThousand + 0.4, {x: 1100, y: 520, z: 0.62, r: 0}, 'power2.inOut'],
      [S.modArmy, {x: 960, y: 520, z: 0.58, r: 0}],
    ]);
  const adv = tl * 70;
  return (
    <Shot16
      id="bolarmy"
      t={t}
      camFn={camFn}
      bg="#9fc4d6"
      hand={0.6}
      layers={[
        {depth: 0.25, node: <Plain t={t} id="ba" horizon={560} />},
        {
          depth: 1,
          node: (
            <g>
              <Field y={640} />
              {[0, 1, 2, 3, 4, 5].map((j) => <Troops key={j} x={600 - adv + (j % 2) * 30} y={640 + j * 110} cols={40} rows={3} s={0.9 + j * 0.08} t={t} color="#f4efe2" march={1} seed={j + 1} banner={j % 2 ? 'bologna' : undefined} />)}
              <Herald x={1700} y={480} text="30,000" p={ramp(t, C.thirtyThousand - 0.1, C.thirtyThousand + 0.4)} color="#c0392b" />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "…ABOUT SEVEN THOUSAND FROM MODENA." */
export const ModArmy: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.modArmy, {x: 960, y: 560, z: 1.0}], [S.wins, {x: 900, y: 540, z: 1.12}, 'sine.inOut']]);
  const gulp = t > C.sevenThousand + 0.8 ? Math.sin((t - C.sevenThousand - 0.8) * 10) * Math.exp(-(t - C.sevenThousand - 0.8) * 3) * 10 : 0;
  return (
    <Shot16
      id="modarmy"
      t={t}
      camFn={camFn}
      bg="#9fc4d6"
      layers={[
        {depth: 0.25, node: <Plain t={t} id="ma" horizon={620} />},
        {
          depth: 1,
          node: (
            <g>
              <Field y={720} />
              <Troops x={240} y={760} cols={9} rows={3} s={1.1} t={t} color="#2f5aa8" seed={4} banner="modena" />
              <P who="modenese" expr="worried" x={1100} y={1010} s={0.7} t={t} seed={5} armL={20} armR={20} tilt={gulp} />
              <Herald x={1560} y={520} text="7,000" p={ramp(t, C.sevenThousand - 0.1, C.sevenThousand + 0.4)} color="#2f5aa8" />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "BUT HERE'S THE TWIST. MODENA WINS." */
export const Wins: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.wins, {x: 960, y: 540, z: 1.1}], [C.modenaWins, {x: 960, y: 500, z: 1.0}, 'power3.out'], [S.field, {x: 960, y: 500, z: 1.05}]]);
  const win = t > C.modenaWins - 0.1;
  return (
    <Shot16
      id="wins"
      t={t}
      camFn={camFn}
      bg="#9fc4d6"
      hand={win ? 1.2 : 0.5}
      layers={[
        {depth: 0.25, node: <Plain t={t} id="wn" horizon={640} />},
        {
          depth: 0.7,
          node: (
            <g>
              {/* i bolognesi che scappano sullo sfondo */}
              {win && Array.from({length: 8}, (_, i) => {
                const x = 1400 + i * 120 + (t - C.modenaWins) * 300;
                return <P key={i} who="bolognese" expr="worried" x={x} y={760 + (i % 3) * 20} s={0.3} t={t} seed={i} side={1} walk={stepPhase(t, 2.6) + i} shadow={false} />;
              })}
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <Field y={820} />
              {[0, 1, 2, 3, 4].map((i) => {
                const jump = win ? Math.abs(Math.sin((t - C.modenaWins) * 7 + i * 1.3)) * 60 : 0;
                return (
                  <g key={i}>
                    <P who="modenese" expr={win ? 'excited' : 'worried'} x={360 + i * 280} y={1010 - jump} s={0.6} t={t} seed={i + 2} armL={win ? 150 : 20} armR={win ? 160 : 20} />
                  </g>
                );
              })}
              {win && <g transform={`translate(1450 ${380 - (t - C.modenaWins) * 120}) rotate(${(t - C.modenaWins) * 400})`}><ellipse rx={80} ry={20} fill="#a9b1b6" stroke={OUT} strokeWidth={6} /></g>}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "IN ABOUT TWO HOURS, AROUND TWO THOUSAND MEN ARE DEAD," */
export const FieldScene: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.field, {x: 900, y: 540, z: 1.0}], [S.chase, {x: 1040, y: 560, z: 1.1}, 'sine.inOut']]);
  const r = rand(21);
  return (
    <Shot16
      id="field"
      t={t}
      camFn={camFn}
      bg="#4a3a4a"
      layers={[
        {depth: 0.2, node: <Plain t={t} id="fd" tone="dusk" horizon={640} />},
        {
          depth: 1,
          node: (
            <g>
              <Field y={760} tone="dusk" />
              {/* il campo dopo la battaglia: elmi, lance spezzate, stendardi a terra */}
              {Array.from({length: 26}, (_, i) => {
                const x = -200 + r() * 2300;
                const y = 800 + r() * 260;
                const k = r();
                return k < 0.4 ? (
                  <g key={i} transform={`translate(${x} ${y}) rotate(${(r() - 0.5) * 60})`}>
                    <ellipse rx={36} ry={10} fill="#8a9096" stroke={OUT} strokeWidth={4} />
                    <path d="M -22 0 Q 0 -28 22 0" fill="#8a9096" stroke={OUT} strokeWidth={4} />
                  </g>
                ) : k < 0.8 ? (
                  <path key={i} d={`M ${x} ${y} l ${80 + r() * 60} ${-40 - r() * 60}`} stroke="#6a4a2e" strokeWidth={8} strokeLinecap="round" />
                ) : (
                  <g key={i} transform={`translate(${x} ${y}) rotate(${70 + r() * 30})`}><WavingFlag kind={r() < 0.5 ? 'bologna' : 'modena'} t={0} w={90} h={60} pole={140} droop={0.8} seed={i} /></g>
                );
              })}
              <g transform="translate(1600 520)"><Hourglass x={0} y={0} s={0.8} sand={ramp(t, S.field, C.twoThousandDead + 0.4)} /></g>
              <text x={1600} y={780} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize={64} fill="#f4efe2" opacity={ramp(t, C.twoHours, C.twoHours + 0.4)}>2 hours</text>
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "…AND THE MODENESE CHASE THE BOLOGNESE ALL THE WAY TO THEIR CITY GATES." */
export const Chase: React.FC<{t: number}> = ({t}) => {
  const tl = t - S.chase;
  const run = (k: number) => stepX(tl, 2.4, 0.5) * 1.05 + k;
  const camFn = (tt: number) => {
    const l = tt - S.chase;
    return {x: Math.min(1500, 600 + stepX(l, 2.4, 0.5) * 0.95), y: 560, z: 1.0, r: 0};
  };
  const shut = ramp(t, C.cityGates + 0.1, C.cityGates + 0.5, 'bounce.out');
  return (
    <Shot16
      id="chase"
      t={t}
      camFn={camFn}
      bg="#9fc4d6"
      hand={0.8}
      layers={[
        {depth: 0.25, node: <Plain t={t} id="ch" horizon={620} />},
        {
          depth: 1,
          node: (
            <g>
              <Field y={880} />
              <CityWall x0={1900} x1={3600} y={900} h={520} gate={2300} doors={shut}>
                <g />
              </CityWall>
              <g transform="translate(2700 380)"><WavingFlag kind="bologna" t={t} w={170} h={110} pole={240} seed={3} /></g>
              {[0, 1, 2, 3].map((i) => {
                const x = 700 + run(i * 150);
                const inside = x > 2240 && shut > 0;
                return inside ? null : <P key={`b${i}`} who="bolognese" expr="worried" x={Math.min(x, 2300)} y={1010} s={0.52} t={t} seed={i} side={1} walk={stepPhase(tl, 2.4) + i} />;
              })}
              {[0, 1, 2].map((i) => <P key={`m${i}`} who="modenese" expr="angry" x={260 + run(i * 180)} y={1010} s={0.52} t={t} seed={i + 4} side={1} walk={stepPhase(tl, 2.4) + i * 0.7} armR={i === 0 ? 120 : 30} />)}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "AND ON THE WAY HOME… THEY GRAB A BUCKET." */
export const GrabBucket: React.FC<{t: number}> = ({t}) => {
  const tl = t - S.grabBucket;
  const camFn = (tt: number) => camAt(tt, [[S.grabBucket, {x: 1100, y: 540, z: 1.05}], [C.grabBucket, {x: 960, y: 520, z: 1.25}, 'sine.inOut'], [S.historians, {x: 900, y: 520, z: 1.3}]]);
  const walkX = 1500 - stepX(tl, 1.3, 0.55);
  const grab = ramp(t, C.grabBucket - 0.15, C.grabBucket + 0.2, 'back.out(2)');
  const [hx, hy] = handPos(walkX, 1010, 0.6, -1, mix(20, 60, grab));
  const whistle = Array.from({length: 2}, (_, i) => {
    const ph = (t * 0.7 + i / 2) % 1;
    return <text key={i} x={walkX - 80 - ph * 120} y={540 - ph * 120} fontFamily={FONT_TITLE} fontSize={44} fill="#3a2416" opacity={Math.sin(ph * Math.PI)}>♪</text>;
  });
  return (
    <Shot16
      id="grabbucket"
      t={t}
      camFn={camFn}
      bg="#e8b880"
      layers={[
        {depth: 0.25, node: <Plain t={t} id="gb" tone="sunset" horizon={640} />},
        {
          depth: 1,
          node: (
            <g>
              <Field y={880} />
              <Well x={960} y={1000} s={0.8} t={t} bucket={grab <= 0} rope={130} />
              {grab > 0 && <WoodBucket x={hx - 10} y={hy + 40} s={0.46} rot={Math.sin(t * 6) * 8} />}
              <P who="modenese" expr="smug" x={walkX} y={1010} s={0.6} t={t} seed={7} side={-1} walk={stepPhase(tl, 1.3)} armL={mix(0, 40, grab)} />
              {[1, 2].map((i) => <P key={i} who="modenese" expr="happy" x={walkX + i * 220} y={1010} s={0.56} t={t} seed={7 + i} side={-1} walk={stepPhase(tl, 1.3) + i} />)}
              {whistle}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "WAIT, IT GETS BETTER. HISTORIANS SAY THE WAR WASN'T REALLY ABOUT THE BUCKET AT ALL." */
export const Historians: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.historians, {x: 960, y: 520, z: 1.05}], [C.notBucket, {x: 1200, y: 480, z: 1.25}, 'power2.inOut'], [S.popes, {x: 1220, y: 470, z: 1.3}]]);
  const cross = ramp(t, C.notBucket + 0.2, C.notBucket + 0.7, 'power2.inOut');
  return (
    <Shot16
      id="historians"
      t={t}
      camFn={camFn}
      bg="#3a2a1e"
      layers={[
        {
          depth: 1,
          node: (
            <g>
              <rect x={-800} y={-600} width={3600} height={2400} fill="#4a3424" />
              <g transform="translate(-300 60)"><Bookshelf w={900} h={900} seed={3} /></g>
              <g transform="translate(1000 140)">
                <rect x={0} y={0} width={680} height={520} rx={12} fill="#2f3a32" stroke="#7a5030" strokeWidth={24} />
                <text x={340} y={90} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize={56} fill="#f4f1ea">CAUSES OF THE WAR</text>
                <g transform="translate(220 270)"><WoodBucket s={0.7} /></g>
                <text x={480} y={300} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize={64} fill="#f4f1ea">BUCKET</text>
                <path d={`M 140 ${220} L ${140 + 440 * cross} ${360 - 40 * cross}`} stroke="#e85a4a" strokeWidth={16} strokeLinecap="round" />
                <path d={`M 140 ${360} L ${140 + 440 * cross} ${220 + 40 * cross}`} stroke="#e85a4a" strokeWidth={16} strokeLinecap="round" />
              </g>
              <P who="historian" expr={t > C.notBucket ? 'sly' : 'neutral'} x={720} y={1060} s={0.8} t={t} seed={4} armR={t > C.itGetsBetter + 0.6 ? 120 : 20} armL={10} mouthOpen={lip(t, C.historians, C.power - 0.1)} />
              <Magnifier x={handPos(720, 1060, 0.8, 1, 120)[0] + 40} y={handPos(720, 1060, 0.8, 1, 120)[1] - 80} s={0.9} rot={-20} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "IT WAS ABOUT POWER, POPES AND EMPERORS." */
export const Popes: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.popes, {x: 960, y: 560, z: 1.0}], [S.trophy, {x: 960, y: 540, z: 1.1}, 'sine.inOut']]);
  const tug = Math.sin((t - C.popes) * 5) * 40 * ramp(t, C.popes - 0.2, C.popes + 0.3);
  return (
    <Shot16
      id="popes"
      t={t}
      camFn={camFn}
      bg="#3a2a1e"
      layers={[
        {depth: 0.85, node: <rect x={-800} y={-600} width={3600} height={2400} fill="#4a3424" />},
        {
          depth: 1,
          node: (
            <g>
              <g transform="translate(560 160) scale(0.8)"><ItalyMap w={1000} h={700} t={t} hl={1} fight={ramp(t, C.power, C.power + 0.4)} /></g>
              <path d={`M 300 ${640 + tug * 0.2} Q 960 ${680 + tug * 0.5} 1620 ${640 - tug * 0.2}`} stroke="#b8a47a" strokeWidth={16} fill="none" />
              <P who="bishop" expr="angry" x={300 + tug} y={1040} s={0.72} t={t} seed={2} armR={70} armL={60} tilt={-8} />
              <P who="emperor" expr="angry" x={1620 + tug} y={1040} s={0.72} t={t} seed={3} armL={70} armR={60} tilt={8} />
              <text x={300} y={300} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={48} fill="#f3ead2" opacity={ramp(t, C.popes, C.popes + 0.3)}>THE POPE</text>
              <text x={1620} y={300} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={48} fill="#f3ead2" opacity={ramp(t, C.emperors, C.emperors + 0.3)}>THE EMPEROR</text>
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "THE BUCKET WAS JUST A TROPHY, TAKEN AFTER THE BATTLE." */
export const Trophy: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.trophy, {x: 960, y: 470, z: 1.0}], [S.poem, {x: 960, y: 450, z: 1.18}, 'sine.inOut']]);
  const shine = ramp(t, C.trophyW - 0.1, C.trophyW + 0.6);
  return (
    <Shot16
      id="trophy"
      t={t}
      camFn={camFn}
      bg="#1e1218"
      layers={[
        {depth: 0.85, node: <rect x={-800} y={-600} width={3600} height={2400} fill="#2a1820" />},
        {depth: 0.9, node: <Spotlight x={960} y={-260} floorY={1000} w={900} o={1} id="trs" />},
        {
          depth: 1,
          node: (
            <g>
              <path d="M 760 1000 L 1160 1000 L 1120 720 L 800 720 Z" fill="#e8dcc0" stroke={OUT} strokeWidth={8} />
              <rect x={760} y={690} width={400} height={40} fill="#f3ead2" stroke={OUT} strokeWidth={8} />
              <g transform="translate(960 470)"><Laurel r={230} /></g>
              <WoodBucket x={960} y={560} s={1.0} gold={shine} rot={Math.sin(t * 1.4) * 2} />
              {Array.from({length: 8}, (_, i) => {
                const a = (i / 8) * Math.PI * 2 + t;
                return <path key={i} d="M 0 -14 L 4 -4 L 14 0 L 4 4 L 0 14 L -4 4 L -14 0 L -4 -4 Z" fill="#fff4b0" transform={`translate(${960 + Math.cos(a) * 260} ${520 + Math.sin(a) * 160}) scale(${shine * (1 + Math.sin(t * 6 + i) * 0.4)})`} />;
              })}
              <Plaque x={960} y={880} w={460} text="TROPHY" sub={t > C.afterBattle ? 'taken after the battle · 1325' : '1325'} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "BUT THE LEGEND WAS SO GOOD THAT ITALIANS WROTE A FAMOUS POEM ABOUT IT," */
export const Poem: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.poem, {x: 960, y: 540, z: 1.0}], [C.poem, {x: 1100, y: 600, z: 1.18}, 'sine.inOut'], [S.opera, {x: 1120, y: 600, z: 1.22}]]);
  const open = ramp(t, C.poem - 0.4, C.poem - 0.1);
  const write = ramp(t, C.poem, S.opera);
  const [hx, hy] = handPos(560, 1040, 0.72, 1, 70);
  return (
    <Shot16
      id="poem"
      t={t}
      camFn={camFn}
      bg="#2a1e18"
      layers={[
        {
          depth: 1,
          node: (
            <g>
              <rect x={-800} y={-600} width={3600} height={2400} fill="#3e2c20" />
              <rect x={1300} y={80} width={360} height={460} rx={10} fill="#1a2a44" stroke={OUT} strokeWidth={10} />
              <circle cx={1520} cy={200} r={50} fill="#f4efd8" />
              <path d="M 400 820 L 1680 820 L 1720 900 L 360 900 Z" fill="#6a4428" stroke={OUT} strokeWidth={8} />
              <g transform="translate(1140 700) rotate(-3)"><PoemBook title="La Secchia Rapita" sub="A. Tassoni · 1622" s={0.62} open={open} write={write} /></g>
              <P who="poet" expr={write > 0.1 ? 'happy' : 'sly'} x={560} y={1040} s={0.72} t={t} seed={8} armR={70 + Math.sin(t * 9) * 4 * (write > 0 ? 1 : 0)} armL={10} />
              {/* piuma d'oca */}
              <path d={`M ${hx + 20} ${hy - 10} Q ${hx + 120} ${hy - 160} ${hx + 60} ${hy - 260} Q ${hx + 40} ${hy - 140} ${hx + 20} ${hy - 10} Z`} fill="#fbf6ea" stroke={OUT} strokeWidth={5} />
              <text x={1140} y={330} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize={50} fill="#e2b84a" opacity={ramp(t, C.poem + 0.3, C.poem + 0.8)}>"The Stolen Bucket"</text>
              <WallTorch x={250} y={420} t={t} seed={4} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "…AND EVEN AN OPERA." */
export const Opera: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.opera, {x: 960, y: 560, z: 1.0}], [S.tower, {x: 960, y: 520, z: 1.12}, 'sine.inOut']]);
  const sing = lip(t, C.opera + 0.1, S.tower) ?? 0;
  return (
    <Shot16
      id="opera"
      t={t}
      camFn={camFn}
      bg="#2a0c10"
      layers={[
        {
          depth: 1,
          node: (
            <OperaStage t={t} open={1}>
              <P who="modenese" expr="excited" x={960} y={940} s={0.82} t={t} seed={3} armL={140 + Math.sin(t * 3) * 8} armR={150} mouthOpen={0.4 + sing * 0.6} tilt={Math.sin(t * 2) * 4} />
              <WoodBucket x={handPos(960, 940, 0.82, 1, 150)[0]} y={handPos(960, 940, 0.82, 1, 150)[1] - 40} s={0.5} gold={0.6} />
              {Array.from({length: 5}, (_, i) => {
                const ph = (t * 0.5 + i / 5) % 1;
                return <text key={i} x={760 + i * 90 + Math.sin(ph * 6) * 30} y={420 - ph * 260} fontFamily={FONT_TITLE} fontSize={56} fill="#f2c14e" opacity={Math.sin(ph * Math.PI)}>♪</text>;
              })}
              <text x={960} y={160} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={44} fill="#e2b84a" letterSpacing={6}>LA SECCHIA RAPITA · 1772</text>
            </OperaStage>
          ),
        },
        {
          depth: 1.2,
          node: <g>{Array.from({length: 14}, (_, i) => <circle key={i} cx={-200 + i * 180} cy={1180 + (i % 2) * 20} r={80} fill="#0c0406" />)}</g>,
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "AND THE BUCKET? IT'S STILL IN MODENA TODAY." */
export const TowerScene: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.tower, {x: 1000, y: 700, z: 0.95}],
      [C.stillModena, {x: 1060, y: 260, z: 0.74}, 'power2.inOut'],
      [S.waiting, {x: 1080, y: 180, z: 0.84}, 'sine.inOut'],
    ]);
  return (
    <Shot16
      id="tower"
      t={t}
      camFn={camFn}
      bg="#e59a6a"
      layers={[
        {depth: 0.2, node: <SeaSky id="tw" t={t} tone="sunset" horizon={900} sun={[1500, 500]} clouds={6} x0={-1200} w={4400} y0={-1400} />},
        {
          depth: 1,
          node: (
            <g>
              <rect x={-1200} y={1000} width={4400} height={700} fill="#b8a080" />
              {/* il duomo e la Ghirlandina */}
              <path d="M 100 1000 L 100 500 L 560 300 L 1020 500 L 1020 1000 Z" fill="#efe2c8" stroke={OUT} strokeWidth={10} strokeLinejoin="round" />
              <circle cx={560} cy={560} r={100} fill="#d9c49a" stroke={OUT} strokeWidth={8} />
              {Array.from({length: 6}, (_, i) => <path key={i} d={`M ${160 + i * 150} 1000 L ${160 + i * 150} 760 Q ${220 + i * 150} 700 ${280 + i * 150} 760 L ${280 + i * 150} 1000`} fill="#d9c49a" stroke={OUT} strokeWidth={6} />)}
              <Tower x={1180} y={1000} w={300} h={1400} c="#efe2c8" spire windows={5} />
              {/* la secchia nella nicchia illuminata */}
              <g transform="translate(1180 -60)">
                <rect x={-70} y={-110} width={140} height={190} rx={60} fill="#3a2414" stroke={OUT} strokeWidth={7} />
                <circle cx={0} cy={0} r={110} fill="#ffe8a0" opacity={0.25 + 0.15 * Math.sin(t * 3)} />
                <WoodBucket x={0} y={0} s={0.42} rot={Math.sin(t * 1.5) * 4} />
              </g>
              <g transform="translate(1560 880)">
                <rect x={-10} y={0} width={20} height={120} fill="#4a4448" />
                <rect x={-140} y={-60} width={280} height={70} rx={8} fill="#2f5aa8" stroke={OUT} strokeWidth={6} />
                <text x={0} y={-12} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={40} fill="#fbf6ea" letterSpacing={6}>MODENA</text>
              </g>
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "SEVEN HUNDRED YEARS LATER, BOLOGNA STILL HASN'T GOT IT BACK." */
export const Waiting: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.waiting, {x: 960, y: 560, z: 1.0}], [C.notBack, {x: 860, y: 540, z: 1.18}, 'sine.inOut'], [S.rank4, {x: 840, y: 540, z: 1.22}]]);
  const yrs = Math.round(mix(1325, 2025, ramp(t, S.waiting + 0.2, C.notBack + 0.3, 'power2.in')));
  const beard = ramp(t, S.waiting, C.notBack + 0.5);
  return (
    <Shot16
      id="waiting"
      t={t}
      camFn={camFn}
      bg="#9fc4d6"
      layers={[
        {depth: 0.25, node: <Plain t={t} id="wt" horizon={700} />},
        {
          depth: 1,
          node: (
            <g>
              <rect x={-1200} y={900} width={4400} height={800} fill="#b8a888" />
              <CityWall x0={-1200} x1={3200} y={900} h={380} c="#c9a06a" />
              <Well x={1100} y={1000} s={0.85} t={t} bucket={false} rope={150} />
              <P who="bolognese" expr="sleepy" x={700} y={1020} s={0.72} t={t} seed={3} armL={10} armR={10} tilt={-6} />
              {/* barba che cresce per sette secoli */}
              <path d={`M ${700 - 64} ${1020 - 0.72 * 560} C ${690 - 70} ${1020 - 0.72 * 560 + 300 * beard} ${700 - 20} ${1020 - 0.72 * 560 + 420 * beard} ${700 + 10 * Math.sin(t * 2)} ${1020 - 0.72 * 560 + 480 * beard} C ${700 + 30} ${1020 - 0.72 * 560 + 400 * beard} ${700 + 70} ${1020 - 0.72 * 560 + 300 * beard} ${700 + 64} ${1020 - 0.72 * 560} Q ${700} ${1020 - 0.72 * 520} ${700 - 64} ${1020 - 0.72 * 560} Z`} fill="#f4f1ea" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
              {beard > 0.2 && <path d={`M ${700 - 30} ${1020 - 0.72 * 500} q 10 ${120 * beard} 0 ${240 * beard} M ${700 + 24} ${1020 - 0.72 * 500} q -8 ${110 * beard} 4 ${220 * beard}`} stroke="#d9d4cc" strokeWidth={4} fill="none" />}
              <path d={`M 1180 ${1000 - 0.85 * 430} L 1300 ${1000 - 0.85 * 430 + 60} M 1180 ${1000 - 0.85 * 430} L 1260 ${1000 - 0.85 * 430 + 100}`} stroke="#e8e4dc" strokeWidth={3} opacity={beard} />
              <TearCalendar x={1460} y={400} s={1.1} top="YEAR" big={String(yrs)} sub="BOLOGNA" rot={4} />
              <g transform="translate(420 760) rotate(-6)">
                <rect x={-10} y={0} width={20} height={200} fill="#6a4a2e" />
                <rect x={-150} y={-90} width={300} height={100} rx={8} fill="#f3ead2" stroke={OUT} strokeWidth={6} />
                <text x={0} y={-25} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize={44} fill="#c0392b">GIVE IT BACK</text>
              </g>
            </g>
          ),
        },
      ]}
    />
  );
};

export const _b = {clamp};
