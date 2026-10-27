import React from 'react';
import {Bicorne} from '../../lib/CastWW2';
import {OUT, stepPhase, stepX} from '../../lib/Character';
import {FONT_HAND, FONT_PRINT, FONT_TITLE} from '../../lib/fonts';
import {camAt, clamp, mix, rand, ramp} from '../../lib/kit';
import {Layer2D} from '../../lib/World2D';
import {BigNumber} from '../../lib/propsDumb';
import {EuropeMap} from '../../lib/propsMedieval';
import {MapArrow, Paper, Stamp, TearCalendar} from '../../lib/propsWW2';
import {FURS, Rabbit, Rabbit2, RabbitFur, hopX} from '../../lib/Rabbit';
import {BarnWall, Bunting, Carriage, Carrot, CoinPurse, Confetti, Flag, HuntPoster, HuntTent, Hutch, Meadow, MeadowSky, MemoirBook, Musket, NaturePlate, Stick, StrawFloor, Whip} from '../../lib/setsHunt1807';
import {Laurel} from '../../lib/setsItaly1325';
import {CoatTails, TopBunny} from '../napoleon-bunnies/common';
import {C, S} from './cues';
import {NameCard} from './Jenkins';
import {P, Shot16, handPos, lip, spring} from './kit';
import {RankCard} from './rank';

/* =====================================================================
 * 1 · LA BATTAGLIA CHE NAPOLEONE PERSE… CONTRO I CONIGLI (7:26–8:46): luglio 1807, Tilsit, Berthier organizza la
 * caccia, ~1.000 conigli in gabbia, le porte si aprono e i conigli caricano Napoleone (erano conigli domestici comprati
 * nelle fattorie: vedevano la cena), la manovra "in due ali" secondo le memorie di Thiébault, la fuga in carrozza.
 * Riusa il coniglio del Short "Napoleon and the Bunnies" (salto a pose chiave, piedi mai scivolati: hopX).
 * ===================================================================== */

const F7 = FURS as RabbitFur[];

/** Prato del 1807 per il 16:9: cielo albicocca con i boschi + prato. */
const meadowBack = (t: number, o: {horizon?: number; sun?: [number, number]; rays?: number} = {}): Layer2D[] => {
  const {horizon = 700, sun = [1400, 360], rays = 0.5} = o;
  return [{depth: 0.25, node: <MeadowSky t={t} horizon={horizon} sunX={sun[0]} sunY={sun[1]} rays={rays} x0={-1600} w={5200} />}];
};
const Grass: React.FC<{t: number; y0: number; y1?: number; rows?: number; seed?: number; push?: {x: number; y: number; r?: number; k?: number}[]}> = ({t, y0, y1 = 1300, rows = 4, seed = 1, push = []}) => (
  <Meadow t={t} y0={y0} y1={y1} rows={rows} x0={-1600} w={5200} gap={30} seed={seed} push={push} />
);

const Tag: React.FC<{t: number; at: number; x: number; y: number; name: string; role: string; w?: number; until?: number}> = ({t, at, x, y, name, role, w, until = 1e9}) => {
  const k = spring(t, at, 0.5) * (1 - ramp(t, until, until + 0.25, 'power2.in'));
  return k > 0 ? <g transform={`translate(${x} ${y}) scale(${k}) rotate(-3)`}><NameCard name={name} role={role} w={w} /></g> : null;
};

/* ---------------------------------------------------------------- 1 · cartello */
export const Rank1: React.FC<{t: number}> = ({t}) => (
  <RankCard
    t={t}
    start={S.rank1}
    numAt={C.number1}
    titleAt={C.battleNapoleon}
    n="1"
    title="NAPOLEON VS. THE BUNNIES"
    years="1807"
    icon={
      <g transform="translate(0 110) scale(0.42)">
        <Rabbit t={t} view="front" expr="happy" fur="white" seed={3} shadow={false} />
        <g transform="translate(0 -300) scale(0.75)"><Bicorne /></g>
      </g>
    }
    tone="#24345a"
    extra={
      <g>
        {[-500, -250, 0, 250, 500].map((x, i) => {
          const k = spring(t, C.toBunnies + i * 0.07, 0.4);
          return k > 0 ? (
            <g key={i} transform={`translate(${x} 244) scale(${0.34 * k})`}>
              <Rabbit t={t} view="front" expr={i % 2 ? 'angry' : 'sly'} fur={F7[i]} seed={20 + i} shadow={false} earPerk={1} />
            </g>
          ) : null;
        })}
      </g>
    }
  />
);

/* ---------------------------------------------------------------- "IT'S JULY 1807. NAPOLEON HAS JUST CRUSHED THE RUSSIAN ARMY AND SIGNED A PEACE TREATY." */
const Toy: React.FC<{x: number; y: number; fr: boolean; fall?: number; s?: number}> = ({x, y, fr, fall = 0, s = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${fall * (fr ? 80 : -80)}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={30} ry={10} fill="#3a2a1c" stroke={OUT} strokeWidth={4} />
    <rect x={-14} y={-62} width={28} height={58} rx={6} fill={fr ? '#2a4682' : '#3f6a3a'} stroke={OUT} strokeWidth={4} />
    <circle cx={0} cy={-76} r={14} fill="#f3d2b0" stroke={OUT} strokeWidth={4} />
    {fr ? <path d="M -24 -88 Q 0 -110 24 -88 Z" fill="#141318" stroke={OUT} strokeWidth={3} /> : <rect x={-12} y={-112} width={24} height={26} fill="#1e2a1e" stroke={OUT} strokeWidth={3} />}
    <path d="M 14 -50 L 22 -100" stroke="#5a3a22" strokeWidth={5} />
  </g>
);
export const Treaty: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.treaty, {x: 960, y: 540, z: 1.0, r: -1}],
      [C.crushedRussian, {x: 1060, y: 470, z: 1.35, r: 0}, 'power2.inOut'],
      [C.signed - 0.1, {x: 1080, y: 480, z: 1.32, r: 0}],
      [C.signed + 0.4, {x: 960, y: 560, z: 1.08, r: 0}, 'power2.inOut'],
      [S.powerful, {x: 950, y: 570, z: 1.1, r: 0}],
    ]);
  const fall = (i: number) => ramp(t, C.crushedRussian + 0.3 + i * 0.09, C.crushedRussian + 0.55 + i * 0.09, 'bounce.out');
  const push = ramp(t, C.crushedRussian - 0.2, C.crushedRussian + 0.4, 'power2.out');
  const paper = ramp(t, C.signed - 0.3, C.signed + 0.15, 'power3.out');
  const sign = ramp(t, C.signed + 0.3, C.signed + 1.0, 'none');
  return (
    <Shot16
      id="treaty"
      t={t}
      camFn={camFn}
      bg="#3a2a1e"
      layers={[
        {depth: 0.85, node: <rect x={-800} y={-600} width={3600} height={2400} fill="#4a3424" />},
        {
          depth: 1,
          node: (
            <g>
              <g transform="translate(260 50)"><EuropeMap w={1400} h={980} label="EUROPE" /></g>
              <TearCalendar x={420} y={260} s={0.75} top="1807" big="JULY" rot={-5} />
              {/* i soldatini: i francesi avanzano, i russi cadono */}
              {Array.from({length: 6}, (_, i) => <Toy key={`f${i}`} x={880 + (i % 3) * 60 + push * 120} y={470 + Math.floor(i / 3) * 70} fr />)}
              {Array.from({length: 6}, (_, i) => <Toy key={`r${i}`} x={1150 + (i % 3) * 60} y={460 + Math.floor(i / 3) * 70} fr={false} fall={fall(i)} />)}
              {paper > 0 && (
                <g transform={`translate(${mix(1900, 1300, paper)} ${mix(900, 640, paper)}) rotate(${mix(20, -4, paper)})`}>
                  <Paper x={0} y={0} w={460} h={560} title="TREATY OF PEACE" lines={['TILSIT', '7 JULY 1807', '', '', '']} size={30} />
                  <g opacity={sign > 0 ? 1 : 0}>
                    <defs>
                      <clipPath id="sigclip">
                        <rect x={-180} y={60} width={360 * sign} height={120} />
                      </clipPath>
                    </defs>
                    <text x={-150} y={140} fontFamily={FONT_HAND} fontWeight={700} fontSize={84} fill="#1f3a7a" clipPath="url(#sigclip)">Napoléon</text>
                  </g>
                </g>
              )}
              <P who="napoleon" expr={t > C.crushedRussian + 0.3 ? 'smug' : 'neutral'} x={1720} y={1140} s={0.78} t={t} seed={2} look={-1} armL={mix(10, 70, spring(t, C.signed - 0.2, 0.4))} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "HE'S THE MOST POWERFUL MAN IN EUROPE." */
export const Powerful: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.powerful, {x: 960, y: 760, z: 1.3}], [C.mostPowerful + 0.4, {x: 960, y: 520, z: 1.05}, 'power2.inOut'], [S.berthier, {x: 960, y: 500, z: 1.08}]]);
  const crown = spring(t, C.mostPowerful + 0.6, 0.5);
  return (
    <Shot16
      id="powerful"
      t={t}
      camFn={camFn}
      bg="#e7ab6c"
      layers={[
        ...meadowBack(t, {horizon: 760, sun: [960, 360], rays: 1}),
        {
          depth: 1,
          node: (
            <g>
              <Grass t={t} y0={800} seed={3} />
              <g transform={`translate(960 400) rotate(${t * 8})`}>
                {Array.from({length: 16}, (_, i) => <path key={i} d={`M 0 0 L ${Math.cos((i / 16) * Math.PI * 2) * 1400} ${Math.sin((i / 16) * Math.PI * 2) * 1400} L ${Math.cos((i / 16 + 0.025) * Math.PI * 2) * 1400} ${Math.sin((i / 16 + 0.025) * Math.PI * 2) * 1400} Z`} fill="#fff1c2" opacity={0.22} />)}
              </g>
              {/* il piedistallo */}
              <path d="M 700 960 L 740 740 L 1180 740 L 1220 960 Z" fill="#e8dcc0" stroke={OUT} strokeWidth={10} strokeLinejoin="round" />
              <rect x={720} y={720} width={480} height={40} fill="#d9ccb0" stroke={OUT} strokeWidth={8} />
              <text x={960} y={850} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={64} fill="#8a6a3a" letterSpacing={10}>EMPEROR</text>
              <P who="napoleon" expr="smug" x={960} y={730} s={0.66} t={t} seed={2} armR={150} tilt={-4} />
              {crown > 0 && <g transform={`translate(960 ${730 - 0.66 * 860 - (1 - crown) * 200}) scale(${0.42 * crown} ${0.2 * crown})`}><Laurel r={170} /></g>}
              {/* gli ufficiali che applaudono, in controluce */}
              {[300, 470, 1450, 1620].map((x, i) => <P key={i} who={i % 2 ? 'grenadier' : 'officerFR'} expr="excited" x={x} y={1080} s={0.55} t={t} seed={i + 4} armL={120 + Math.sin(t * 9 + i) * 20} armR={120 + Math.sin(t * 9 + i + 1) * 20} />)}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "AND HIS CHIEF OF STAFF, ALEXANDRE BERTHIER, WANTS TO THROW HIM A PARTY." */
export const BerthierScene: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.berthier, {x: 860, y: 560, z: 1.1}], [C.party, {x: 960, y: 540, z: 1.04}, 'sine.inOut'], [S.poster, {x: 970, y: 540, z: 1.06}]]);
  const wt = clamp(t - S.berthier, 0, 1.4);
  const walking = t - S.berthier < 1.4;
  const bx = 360 + stepX(wt, 1.4, 0.72);
  const bow = t > C.berthier + 0.1 && t < C.party - 0.1 ? Math.sin(clamp((t - C.berthier - 0.1) / 0.9) * Math.PI) : 0;
  const party = spring(t, C.party, 0.5);
  return (
    <Shot16
      id="berthier"
      t={t}
      camFn={camFn}
      bg="#e7ab6c"
      layers={[
        ...meadowBack(t, {horizon: 720}),
        {
          depth: 1,
          node: (
            <g>
              <Grass t={t} y0={760} seed={4} />
              <g transform="translate(1500 900)"><HuntTent t={t} w={620} h={560} open={0.4} /></g>
              <g transform="translate(380 900)"><Flag t={t} w={200} h={130} pole={420} seed={2} /></g>
              {party > 0 && <g transform="translate(960 300)"><Bunting t={t} w={1500} drop={party} n={15} /></g>}
              <P who="berthier" expr={party > 0.3 ? 'excited' : 'smug'} x={bx} y={1050} s={0.72} t={t} seed={3} side={walking ? 1 : undefined} walk={walking ? stepPhase(wt, 1.4) : undefined} tilt={bow * 14} armL={party > 0.3 ? 140 : 10} armR={party > 0.3 ? 140 : bow * 50} />
              <Tag t={t} at={C.berthier + 0.05} x={1300} y={230} name="ALEXANDRE BERTHIER" role="NAPOLEON'S CHIEF OF STAFF" w={560} />
              <g transform="translate(960 200)"><Confetti t={t} at={C.party + 0.1} n={60} spread={0.9} seed={3} /></g>
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "THE BIG IDEA? A RABBIT HUNT." */
export const PosterScene: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.poster, {x: 900, y: 520, z: 1.05}], [C.rabbitHunt + 0.3, {x: 1000, y: 480, z: 1.2}, 'power2.inOut'], [S.cages, {x: 1010, y: 470, z: 1.24}]]);
  const unroll = ramp(t, C.rabbitHunt - 0.1, C.rabbitHunt + 0.5, 'bounce.out');
  const bulb = spring(t, C.bigIdea + 0.1, 0.4);
  return (
    <Shot16
      id="poster"
      t={t}
      camFn={camFn}
      bg="#e7ab6c"
      layers={[
        ...meadowBack(t, {horizon: 720}),
        {
          depth: 1,
          node: (
            <g>
              <Grass t={t} y0={760} seed={5} />
              {/* il palo con il manifesto che si srotola */}
              <rect x={1160} y={60} width={30} height={1000} fill="#7a5030" stroke={OUT} strokeWidth={7} />
              <rect x={880} y={60} width={600} height={30} rx={10} fill="#7a5030" stroke={OUT} strokeWidth={7} />
              <g transform="translate(1180 90)"><HuntPoster w={540} h={700} unroll={unroll} t={t} /></g>
              <P who="berthier" expr={unroll > 0.5 ? 'excited' : 'sly'} x={560} y={1060} s={0.72} t={t} seed={3} armR={mix(10, 80, unroll)} look={unroll > 0.2 ? 1 : 0} />
              {bulb > 0 && t < C.rabbitHunt + 0.2 && (
                <g transform={`translate(560 ${1060 - 0.72 * 1100}) scale(${bulb})`}>
                  <circle r={150} fill="#fff1c2" opacity={0.4} />
                  <path d="M -50 30 Q -80 -10 -80 -50 Q -80 -120 0 -120 Q 80 -120 80 -50 Q 80 -10 50 30 Z" fill="#ffe27a" stroke={OUT} strokeWidth={8} />
                  <rect x={-40} y={30} width={80} height={40} rx={8} fill="#b8b0a0" stroke={OUT} strokeWidth={6} />
                </g>
              )}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "BERTHIER'S MEN GATHER ABOUT A THOUSAND RABBITS AND KEEP THEM IN CAGES AROUND A FIELD." */
export const Cages: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.cages, {x: 640, y: 620, z: 1.25}],
      [C.thousandRabbits, {x: 900, y: 600, z: 1.08}, 'sine.inOut'],
      [C.cagesField + 0.3, {x: 960, y: 520, z: 0.8}, 'power2.inOut'],
      [S.arrives, {x: 960, y: 520, z: 0.78}],
    ]);
  const ct = t - S.cages;
  const carry = (i: number) => ({x: -300 + stepX(clamp(ct - i * 0.3, 0, 3), 1.6, 0.6) + i * 40, y: 1000 + i * 30});
  const rows = Array.from({length: 18}, (_, i) => {
    const row = Math.floor(i / 9);
    return {x: -260 + (i % 9) * 300 + row * 150, y: 820 + row * 170, s: 0.6 + row * 0.2, at: C.thousandRabbits + 0.05 + (i % 9) * 0.06 + row * 0.15};
  });
  const n = Math.round(mix(0, 1000, ramp(t, C.thousandRabbits, C.thousandRabbits + 1.0, 'power2.out')) / 10) * 10;
  const count = spring(t, C.thousandRabbits + 0.05, 0.45);
  return (
    <Shot16
      id="cages"
      t={t}
      camFn={camFn}
      bg="#e7ab6c"
      layers={[
        ...meadowBack(t, {horizon: 700}),
        {
          depth: 1,
          node: (
            <g>
              <Grass t={t} y0={740} seed={6} y1={1600} />
              {rows.map((h, i) => {
                const k = spring(t, h.at, 0.4);
                return k > 0 ? <g key={i} transform={`translate(${h.x} ${h.y}) scale(${h.s * k})`}><Hutch t={t} seed={i + 3} eyes={1} /></g> : null;
              })}
              {/* gli uomini di Berthier portano le gabbie */}
              {[0, 1].map((i) => {
                const c = carry(i);
                const walking = ct - i * 0.3 < 3 && ct > i * 0.3;
                return (
                  <g key={i}>
                    <P who="huntsman" expr="happy" x={c.x} y={c.y} s={0.6} t={t} seed={6 + i} side={walking ? 1 : undefined} walk={walking ? stepPhase(ct, 1.6) + i : undefined} armR={70} />
                    <g transform={`translate(${c.x + 110} ${c.y - 300}) scale(0.5) rotate(${Math.sin(t * 6 + i) * 3})`}><Hutch t={t} seed={30 + i} eyes={1} /></g>
                  </g>
                );
              })}
            </g>
          ),
        },
        {
          depth: 0.08,
          node:
            count > 0 ? (
              <g transform="translate(960 230)">
                <BigNumber n={n.toLocaleString('en-US')} k={count} size={180} />
                <text x={0} y={128} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={48} fill="#fbf6ea" stroke={OUT} strokeWidth={8} paintOrder="stroke" letterSpacing={6} opacity={clamp(count * 2)}>RABBITS</text>
              </g>
            ) : (
              <g />
            ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "NAPOLEON ARRIVES WITH HIS HUNTING PARTY, HIS GENERALS AND HIS GUNS." */
export const Arrives: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.arrives, {x: 760, y: 600, z: 1.08}], [C.generals, {x: 1000, y: 580, z: 1.04}, 'sine.inOut'], [C.guns + 0.2, {x: 1120, y: 560, z: 1.14}, 'power2.inOut'], [S.doors, {x: 1130, y: 560, z: 1.16}]]);
  const stop = C.arrives + 0.2;
  const drive = ramp(t, S.arrives - 0.2, stop, 'power2.out');
  const cx = mix(-500, 560, drive);
  const rock = t > stop ? Math.sin((t - stop) * 9) * 5 * Math.exp(-(t - stop) * 3) : Math.sin(t * 8) * 1.5;
  const door = ramp(t, stop + 0.2, stop + 0.5, 'power2.out');
  const hop = ramp(t, stop + 0.45, stop + 0.95, 'sine.inOut');
  const nx = mix(560, 900, hop);
  const ny = mix(1040 - 330, 1050, hop) - Math.sin(Math.PI * hop) * 120;
  const gen = (i: number) => spring(t, C.generals + i * 0.12, 0.45);
  const guns = spring(t, C.guns, 0.45);
  const crew: {who: 'berthier' | 'officerFR' | 'grenadier'; x: number}[] = [{who: 'berthier', x: 1180}, {who: 'officerFR', x: 1370}, {who: 'grenadier', x: 1560}];
  return (
    <Shot16
      id="arrives"
      t={t}
      camFn={camFn}
      bg="#e7ab6c"
      layers={[
        ...meadowBack(t, {horizon: 700}),
        {
          depth: 1,
          node: (
            <g>
              <Grass t={t} y0={740} seed={7} />
              <g transform="translate(1800 900)"><Flag t={t} w={220} h={140} pole={460} seed={4} /></g>
              <g transform={`translate(${cx} 1040) scale(0.78)`}><Carriage t={t} door={door} rock={rock} wheel={drive * 900} /></g>
              {hop > 0 && <P who="napoleon" expr={hop < 1 ? 'excited' : 'smug'} x={nx} y={ny} s={mix(0.5, 0.64, hop)} t={t} seed={2} armR={hop < 1 ? 120 : 30} shadow={hop >= 1} />}
              {crew.map((c, i) => {
                const k = gen(i);
                if (k <= 0) return null;
                const [hx, hy] = handPos(c.x, 1050, 0.6, 1, mix(10, 150, guns));
                return (
                  <g key={c.who}>
                    <P who={c.who} expr={guns > 0.5 ? 'excited' : 'smug'} x={c.x} y={1050 + (1 - k) * 200} s={0.6} t={t} seed={i + 3} armR={mix(10, 150, guns)} />
                    {guns > 0 && <g transform={`translate(${hx - 20} ${hy + 10}) rotate(${-70 * guns}) scale(0.5)`}><Musket len={520} /></g>}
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

/* ---------------------------------------------------------------- "THE CAGES OPEN…" */
export const Doors: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.doors, {x: 900, y: 640, z: 1.12}], [S.charge, {x: 940, y: 650, z: 1.22}, 'sine.inOut']]);
  const pull = spring(t, C.cagesOpen - 0.12, 0.2);
  return (
    <Shot16
      id="doors"
      t={t}
      camFn={camFn}
      bg="#e7ab6c"
      hand={0.8}
      layers={[
        ...meadowBack(t, {horizon: 700}),
        {
          depth: 1,
          node: (
            <g>
              <Grass t={t} y0={740} seed={8} />
              <path d={`M 260 ${720 - pull * 40} L 1700 1040`} stroke="#8a6a44" strokeWidth={6} />
              <P who="huntsman" expr={t > C.cagesOpen ? 'excited' : 'neutral'} x={220} y={960} s={0.6} t={t} seed={6} armR={30 + pull * 100} />
              {[0, 1, 2, 3, 4, 5, 6].map((i) => {
                const s = mix(0.6, 1.25, i / 6);
                const x = mix(520, 1560, Math.pow(i / 6, 1.1));
                const y = mix(880, 1120, Math.pow(i / 6, 1.1));
                const at = C.cagesOpen - 0.05 + (6 - i) * 0.06;
                const o = ramp(t, at, at + 0.22, 'bounce.out');
                return <g key={i} transform={`translate(${x} ${y}) scale(${s})`}><Hutch t={t} seed={i + 7} open={o} eyes={1} /></g>;
              })}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "AND THE RABBITS DON'T RUN AWAY. THEY RUN STRAIGHT AT HIM." */
const PACK = (() => {
  const r = rand(301);
  return Array.from({length: 22}, (_, i) => ({x: 120 + r() * 680, y: 900 + r() * 200, f: 3 + r() * 0.5, ph: r(), fur: F7[Math.floor(r() * 7)], seed: 300 + i, tilt: r()}));
})();
export const Charge: React.FC<{t: number}> = ({t}) => {
  const go = C.straightAtHim - 0.1;
  const camFn = (tt: number) => camAt(tt, [[S.charge, {x: 760, y: 620, z: 1.12}], [go, {x: 900, y: 620, z: 1.04}, 'sine.inOut'], [S.twist, {x: 1180, y: 610, z: 1.12}, 'power2.in']]);
  const run = Math.max(0, t - go);
  const shock = t > go + 0.3;
  return (
    <Shot16
      id="charge"
      t={t}
      camFn={camFn}
      bg="#e7ab6c"
      hand={run > 0 ? 1.2 : 0.5}
      layers={[
        ...meadowBack(t, {horizon: 700}),
        {
          depth: 1,
          node: (
            <g>
              <Grass t={t} y0={740} seed={9} />
              {[0, 1, 2].map((i) => <g key={i} transform={`translate(${-60 + i * 260} ${860 + i * 30}) scale(0.7)`}><Hutch t={t} seed={i + 40} open={1} eyes={0} /></g>)}
              {/* la squadra di caccia, sicura di sé, poi in panico */}
              <P who="officerFR" expr={shock ? 'surprised' : 'smug'} x={1880} y={1010} s={0.6} t={t} seed={5} look={-1} />
              <P who="berthier" expr={shock ? 'worried' : 'happy'} x={1700} y={1050} s={0.62} t={t} seed={3} look={-1} armL={shock ? 130 : 10} />
              <P who="napoleon" expr={shock ? 'surprised' : t > C.dontRun + 0.5 ? 'annoyed' : 'smug'} x={1480} y={1070} s={0.66} t={t} seed={2} look={-1} armL={shock ? 140 : 10} armR={shock ? 120 : 10} />
              {[...PACK].sort((a, b) => a.y - b.y).map((b, i) => {
                const ph = b.ph + run * b.f;
                const x = b.x + (run > 0 ? hopX(ph, 0.42, 1.6) - hopX(b.ph, 0.42, 1.6) : 0);
                return (
                  <Rabbit2
                    key={i} x={x} y={b.y} s={0.42} dir={1} t={t} phase={run > 0 ? ph : undefined} stride={1.6} fur={b.fur} seed={b.seed}
                    expr={run > 0 ? 'angry' : t > C.dontRun + 0.2 ? 'sly' : 'neutral'} earPerk={t > C.dontRun ? 1 : 0} look={0.8} crouch={run <= 0 && t > go - 0.4 ? 0.8 : 0}
                  />
                );
              })}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "HERE'S THE TWIST. BERTHIER'S MEN HADN'T CAUGHT WILD RABBITS." (fermo immagine seppia) */
export const Twist: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.twist, {x: 960, y: 560, z: 1.05}], [C.hadnt + 0.2, {x: 760, y: 800, z: 1.35}, 'power2.inOut'], [C.wild - 0.1, {x: 780, y: 800, z: 1.38}], [C.wild + 0.3, {x: 1080, y: 540, z: 1.05}, 'power2.inOut'], [S.farm, {x: 1100, y: 540, z: 1.08}]]);
  const tf = S.twist - 0.4;
  const circle = ramp(t, C.hadnt, C.hadnt + 0.6);
  const plate = ramp(t, C.wild - 0.15, C.wild + 0.3, 'power3.out');
  const cross = ramp(t, C.wild + 0.5, C.wild + 0.8);
  return (
    <Shot16
      id="twist"
      t={t}
      camFn={camFn}
      bg="#c9b08a"
      hand={0.2}
      layers={[
        {
          depth: 1,
          node: (
            <g>
              <g style={{filter: 'sepia(0.8) saturate(0.7)'}}>
                <MeadowSky t={tf} horizon={700} sunX={1400} sunY={360} rays={0.3} x0={-1600} w={5200} />
                <Grass t={tf} y0={740} seed={9} />
                <P who="napoleon" expr="surprised" x={1480} y={1070} s={0.66} t={tf} seed={2} look={-1} armL={140} armR={120} />
                {[...PACK].sort((a, b) => a.y - b.y).slice(0, 12).map((b, i) => <Rabbit2 key={i} x={b.x + 260} y={b.y} s={0.42} t={tf} phase={b.ph + 0.3} stride={1.6} fur={b.fur} seed={b.seed} expr="angry" />)}
              </g>
              {circle > 0 && <ellipse cx={760} cy={960} rx={150} ry={130} fill="none" stroke="#c0303a" strokeWidth={10} strokeDasharray={`${circle * 900} 900`} transform="rotate(-10 760 960)" />}
              {circle > 0.6 && <text x={900} y={790} fontFamily={FONT_HAND} fontWeight={700} fontSize={64} fill="#c0303a" transform="rotate(-8 900 790)">TAME!</text>}
              {plate > 0 && (
                <g transform={`translate(${mix(2200, 1420, plate)} 520) rotate(${mix(12, 3, plate)})`}>
                  <NaturePlate w={560} h={640} caption="Lepus — the WILD rabbit">
                    <g transform="translate(-20 140) scale(0.75)"><Rabbit t={t} fur="hare" expr="sly" seed={5} shadow={false} earPerk={1} /></g>
                  </NaturePlate>
                  {cross > 0 && <path d={`M -200 -220 L ${-200 + 400 * cross} ${-220 + 440 * cross} M 200 -220 L ${200 - 400 * clamp(cross * 2 - 1)} ${-220 + 440 * clamp(cross * 2 - 1)}`} stroke="#c0303a" strokeWidth={22} strokeLinecap="round" />}
                </g>
              )}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "THEY HAD BOUGHT TAME ONES FROM LOCAL FARMS. RABBITS USED TO BEING FED BY HUMANS." */
export const Farm: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.farm, {x: 900, y: 560, z: 1.12}], [C.farms, {x: 960, y: 560, z: 1.04}, 'sine.inOut'], [C.fedHumans + 0.2, {x: 1180, y: 620, z: 1.2}, 'power2.inOut'], [S.dinner, {x: 1200, y: 625, z: 1.24}]]);
  const pay = spring(t, C.bought + 0.05, 0.4);
  const [px, py] = handPos(640, 1060, 0.7, 1, mix(10, 70, pay));
  const feed = t > C.fedHumans - 0.1;
  const buns = Array.from({length: 7}, (_, i) => {
    const r = rand(i + 500);
    const x0 = 1100 + r() * 700;
    const y = 960 + r() * 120;
    const fr = clamp((t - C.fedHumans - i * 0.08) * 2.4, 0, 2.4);
    const ph = r() + fr * 1.0;
    return {x: x0 - (feed ? hopX(ph, 0.4, 1) - hopX(r(), 0.4, 1) : 0) * 0.6, y, ph, fur: F7[i % 7], seed: 520 + i, moving: feed && fr < 2.4};
  });
  return (
    <Shot16
      id="farm"
      t={t}
      camFn={camFn}
      bg="#c99a5a"
      layers={[
        {depth: 0.8, node: <BarnWall t={t} x0={-1200} w={4400} y0={-400} h={1400} />},
        {
          depth: 1,
          node: (
            <g>
              <StrawFloor y={880} x0={-1200} w={4400} />
              <g transform="translate(300 900)"><Hutch t={t} seed={60} eyes={1} /></g>
              <P who="huntsman" expr="smug" x={360} y={1060} s={0.68} t={t} seed={6} look={1} />
              <P who="peasant1807" expr={pay > 0.5 ? 'happy' : 'neutral'} x={640} y={1060} s={0.7} t={t} seed={8} armR={mix(10, 70, pay)} look={-1} />
              {pay > 0 && <g transform={`translate(${px + 10} ${py + 40})`}><CoinPurse open={pay} /></g>}
              <P who="peasant1807" expr={feed ? 'happy' : 'neutral'} x={1060} y={1080} s={0.66} t={t} seed={9} armR={feed ? 70 : 10} look={1} />
              {feed && (() => {
                const [cx, cy] = handPos(1060, 1080, 0.66, 1, 70);
                return <g transform={`translate(${cx + 30} ${cy}) rotate(-80) scale(0.7)`}><Carrot len={220} t={t} /></g>;
              })()}
              {buns.map((b, i) => <Rabbit2 key={i} x={b.x} y={b.y} s={0.4} dir={-1} t={t} phase={b.moving ? b.ph : undefined} fur={b.fur} seed={b.seed} expr={feed ? 'love' : 'happy'} chew={feed ? 0 : 0.5} />)}
              <Tag t={t} at={C.tame + 0.1} x={1450} y={250} name="TAME FARM RABBITS" role="NOT WILD ONES" w={500} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "SO WHEN THEY SAW A CROWD OF MEN WALKING TOWARD THEM, THEY DIDN'T SEE HUNTERS. THEY SAW DINNER." */
export const Dinner: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.dinner, {x: 960, y: 600, z: 1.05}], [C.dinner, {x: 1000, y: 560, z: 1.12}, 'sine.inOut'], [S.swarm, {x: 1010, y: 555, z: 1.15}]]);
  const wt = t - S.dinner;
  const bub = spring(t, C.hunters - 0.3, 0.45);
  const food = ramp(t, C.dinner - 0.1, C.dinner + 0.25, 'power2.out');
  const men: {who: 'napoleon' | 'berthier' | 'officerFR' | 'grenadier'; x: number}[] = [{who: 'officerFR', x: 1000}, {who: 'napoleon', x: 1180}, {who: 'berthier', x: 1360}, {who: 'grenadier', x: 1540}];
  return (
    <Shot16
      id="dinner"
      t={t}
      camFn={camFn}
      bg="#e7ab6c"
      layers={[
        ...meadowBack(t, {horizon: 700}),
        {
          depth: 1,
          node: (
            <g>
              <Grass t={t} y0={740} seed={10} />
              {men.map((m, i) => <P key={m.who} who={m.who} expr="smug" x={m.x} y={820 + Math.abs(Math.sin(wt * 4.4 + i)) * -6} s={0.3 + wt * 0.01} t={t} seed={i + 2} back={false} walk={stepPhase(wt, 1.1) + i} />)}
              {bub > 0 && (
                <g transform={`translate(560 360) scale(${bub})`}>
                  <ellipse cx={0} cy={0} rx={360} ry={260} fill="#fffaf0" stroke={OUT} strokeWidth={8} />
                  {[[-120, 250, 30], [-170, 300, 18]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#fffaf0" stroke={OUT} strokeWidth={6} />)}
                  {food < 1 && (
                    <g opacity={1 - food}>
                      <P who="officerFR" expr="angry" x={-90} y={160} s={0.34} t={t} seed={4} armR={120} />
                      <P who="grenadier" expr="angry" x={90} y={160} s={0.34} t={t} seed={5} armL={120} />
                    </g>
                  )}
                  {food > 0 && (
                    <g opacity={food} transform={`scale(${0.6 + 0.4 * food})`}>
                      {/* Napoleone diventa una carota col bicorno, servita su un piatto */}
                      <ellipse cx={0} cy={170} rx={250} ry={40} fill="#e8e2d4" stroke={OUT} strokeWidth={6} />
                      <g transform="translate(0 -50)"><Carrot len={250} t={t} /></g>
                      <g transform="translate(0 -62) scale(0.3)"><Bicorne /></g>
                      <text x={0} y={238} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={52} fill="#c0392b">DINNER!</text>
                    </g>
                  )}
                </g>
              )}
            </g>
          ),
        },
        {
          depth: 1.15,
          node: (
            <g>
              <Rabbit2 x={460} y={1180} s={1.0} t={t} view="back" fur="white" seed={600} earPerk={1} />
              <Rabbit2 x={760} y={1230} s={0.9} t={t} fur="grey" seed={601} expr={food > 0.5 ? 'love' : 'hungry'} lick={food > 0.5 ? clamp(Math.sin(t * 5)) : 0} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "HUNDREDS OF HUNGRY BUNNIES SWARM THE EMPEROR." */
export const Swarm: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.swarm, {x: 960, y: 640, z: 1.0}], [C.swarmW, {x: 960, y: 600, z: 1.22}, 'power2.inOut'], [S.whips, {x: 960, y: 590, z: 1.28}]]);
  const sw = t - S.swarm;
  const ring = Array.from({length: 26}, (_, i) => {
    const r = rand(i + 700);
    const a = r() * Math.PI * 2;
    const d0 = 900 + r() * 300;
    const d = Math.max(150 + r() * 120, d0 - sw * (500 + r() * 200));
    const x = 960 + Math.cos(a) * d * 1.1;
    const y = 1000 + Math.sin(a) * d * 0.22;
    return {x, y, s: mix(0.32, 0.5, (Math.sin(a) + 1) / 2), ph: r() + sw * 3.2, dir: (Math.cos(a) > 0 ? -1 : 1) as 1 | -1, fur: F7[i % 7], seed: 700 + i, moving: d > 160 + r() * 120 - 1};
  });
  const jump = (i: number) => {
    const at = C.swarmW + i * 0.25;
    const u = clamp((t - at) / 0.5);
    return {u, on: t >= at};
  };
  return (
    <Shot16
      id="swarm"
      t={t}
      camFn={camFn}
      bg="#e7ab6c"
      hand={1.0}
      layers={[
        ...meadowBack(t, {horizon: 700}),
        {
          depth: 1,
          node: (
            <g>
              <Grass t={t} y0={740} seed={11} />
              {ring.filter((b) => b.y < 1000).sort((a, b) => a.y - b.y).map((b, i) => <Rabbit2 key={`a${i}`} x={b.x} y={b.y} s={b.s} dir={b.dir} t={t} phase={b.moving ? b.ph : undefined} fur={b.fur} seed={b.seed} expr="hungry" />)}
              <P who="napoleon" expr="worried" x={960} y={1000} s={0.66} t={t} seed={2} armL={130 + Math.sin(t * 7) * 15} armR={130 + Math.sin(t * 7 + 1) * 15} tilt={Math.sin(t * 5) * 4} />
              {[0, 1, 2].map((i) => {
                const j = jump(i);
                if (!j.on || j.u >= 1) return null;
                const sx = i % 2 ? 1300 : 620;
                return <Rabbit2 key={`j${i}`} x={mix(sx, [790, 960, 1130][i], j.u)} y={mix(1010, [830, 456, 830][i], j.u) - Math.sin(j.u * Math.PI) * 160} s={0.42} dir={i % 2 ? -1 : 1} t={t} phase={0.3} fur={F7[i + 2]} seed={720 + i} expr="hungry" />;
              })}
              {[0, 1, 2].map((i) => (jump(i).u >= 1 ? <Rabbit2 key={`c${i}`} x={[790, 960, 1130][i]} y={[830, 456, 830][i]} s={0.34} dir={i % 2 ? -1 : 1} t={t} fur={F7[i + 2]} seed={720 + i} expr="love" chew={1} /> : null))}
              {ring.filter((b) => b.y >= 1000).sort((a, b) => a.y - b.y).map((b, i) => <Rabbit2 key={`b${i}`} x={b.x} y={b.y} s={b.s} dir={b.dir} t={t} phase={b.moving ? b.ph : undefined} fur={b.fur} seed={b.seed} expr="hungry" />)}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "HIS MEN SWING WHIPS AND STICKS. NOTHING WORKS." */
export const Whips: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.whips, {x: 760, y: 600, z: 1.12}], [C.sticks, {x: 1160, y: 600, z: 1.12}, 'power2.inOut'], [C.nothingWorks + 0.2, {x: 1280, y: 600, z: 1.3}, 'power2.inOut'], [S.memoir, {x: 1290, y: 600, z: 1.32}]]);
  const crack = (t - C.whips) * 2.2;
  const cr = crack > 0 ? crack % 1 : 0;
  const swing = t > C.sticks ? Math.sin((t - C.sticks) * 9) * 40 : 0;
  const nib = ramp(t, C.nothingWorks + 0.2, C.nothingWorks + 1.0);
  const [wx, wy] = handPos(560, 1060, 0.7, 1, 100);
  const [sx, sy] = handPos(1320, 1060, 0.7, 1, 60 + swing);
  return (
    <Shot16
      id="whips"
      t={t}
      camFn={camFn}
      bg="#e7ab6c"
      layers={[
        ...meadowBack(t, {horizon: 700}),
        {
          depth: 1,
          node: (
            <g>
              <Grass t={t} y0={740} seed={12} />
              <P who="huntsman" expr="angry" x={560} y={1060} s={0.7} t={t} seed={6} armR={100} />
              <g transform={`translate(${wx} ${wy})`}><Whip crack={cr} len={440} /></g>
              {crack > 0 && cr < 0.15 && <text x={wx + 440} y={wy - 80} fontFamily={FONT_TITLE} fontSize={60} fill="#fbf6ea" stroke={OUT} strokeWidth={8} paintOrder="stroke">CRACK!</text>}
              {/* i conigli saltano la frusta come una corda */}
              {[0, 1, 2].map((i) => {
                const ph = (t - S.whips) * 2.2 + i * 0.33;
                const air = Math.max(0, Math.sin((ph % 1) * Math.PI));
                return <Rabbit2 key={i} x={880 + i * 110} y={1080 - air * 120} s={0.42} dir={-1} t={t} phase={air > 0.1 ? 0.3 : undefined} fur={F7[i]} seed={800 + i} expr="happy" />;
              })}
              <P who="grenadier" expr={nib > 0.3 ? 'sad' : 'angry'} x={1320} y={1060} s={0.7} t={t} seed={4} armR={60 + swing} look={nib > 0.3 ? 1 : 0} />
              <g transform={`translate(${sx} ${sy}) rotate(${-20 + swing * 0.5})`}><Stick len={320} nib={nib} /></g>
              <Rabbit2 x={sx + 300 * (1 - nib * 0.55) + 40} y={sy + 140} s={0.4} dir={-1} t={t} fur="brown" seed={810} expr="chew" chew={nib > 0 ? 1 : 0} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "ACCORDING TO THE MEMOIRS OF GENERAL THIÉBAULT," */
export const Memoir: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.memoir, {x: 860, y: 560, z: 1.1}], [S.flank, {x: 900, y: 560, z: 1.18}, 'sine.inOut']]);
  return (
    <Shot16
      id="memoir"
      t={t}
      camFn={camFn}
      bg="#2a1a12"
      layers={[
        {
          depth: 0.85,
          node: (
            <g>
              <rect x={-800} y={-600} width={3600} height={2400} fill="#3a2414" />
              <circle cx={1400} cy={380} r={420} fill="#ffd38a" opacity={0.18} />
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <rect x={-800} y={820} width={3600} height={600} fill="#5a3a22" stroke={OUT} strokeWidth={10} />
              <g transform="translate(760 600) rotate(-3)"><MemoirBook w={760} h={500} t={t} write={ramp(t, S.memoir, S.flank, 'none')} title="MÉMOIRES" sub="du Général Thiébault" /></g>
              <P who="officerFR" expr="sly" x={1480} y={1180} s={0.86} t={t} seed={5} look={-1} armL={70} />
              <g transform="translate(260 840)">
                <rect x={-14} y={-90} width={28} height={90} fill="#f4efe2" stroke={OUT} strokeWidth={5} />
                <path d={`M 0 -90 Q ${-8 + Math.sin(t * 9) * 4} -116 0 -138 Q ${8 + Math.sin(t * 7) * 4} -116 0 -90 Z`} fill="#ffb347" />
                <circle cx={0} cy={-110} r={70} fill="#ffd38a" opacity={0.3} />
              </g>
              <Tag t={t} at={C.thiebault0 + 0.05} x={1340} y={200} name="GEN. PAUL THIÉBAULT" role="FRENCH GENERAL · MEMOIR WRITER" w={560} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "THE RABBITS SPLIT IN TWO AND ATTACKED FROM BOTH SIDES… LIKE A REAL ARMY." (mappa della battaglia) */
const MAP_BUNS = Array.from({length: 40}, (_, i) => {
  const r = rand(i + 900);
  return {wing: i % 2 ? 1 : -1, off: r(), lane: (r() - 0.5) * 70, fur: F7[i % 7], ph: r()};
});
const FURCOL: Record<RabbitFur, string> = {white: '#f3eee4', cream: '#efd7ae', grey: '#a9a9b4', brown: '#a87b53', black: '#433c40', dutch: '#f3eee4', spotted: '#f3eee4', hare: '#9a7146'};
export const Flank: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.flank, {x: 960, y: 540, z: 1.04}], [C.realArmy, {x: 1200, y: 540, z: 1.2}, 'power2.inOut'], [S.legs, {x: 1220, y: 540, z: 1.24}]]);
  const N = {x: 1420, y: 540};
  const k = (b: (typeof MAP_BUNS)[0]) => clamp((t - S.flank) * 0.24 - b.off * 0.35);
  const pos = (b: (typeof MAP_BUNS)[0]) => {
    const u = k(b);
    // dal fondo a sinistra si dividono in due ali che girano attorno a Napoleone
    const p0 = {x: 360, y: 540};
    const p1 = {x: 900, y: 540 + b.wing * 300};
    const p2 = {x: N.x + 40, y: N.y + b.wing * 70};
    const a = (1 - u) * (1 - u);
    const bb = 2 * u * (1 - u);
    const c = u * u;
    return {x: a * p0.x + bb * p1.x + c * p2.x, y: a * p0.y + bb * p1.y + c * p2.y + b.lane * (1 - u)};
  };
  const swords = spring(t, C.realArmy, 0.45);
  return (
    <Shot16
      id="flank"
      t={t}
      camFn={camFn}
      bg="#3a2a1e"
      layers={[
        {depth: 0.85, node: <rect x={-800} y={-600} width={3600} height={2400} fill="#4a3424" />},
        {
          depth: 1,
          node: (
            <g>
              <rect x={160} y={80} width={1600} height={920} rx={16} fill="#ead9b0" stroke="#8a6a3a" strokeWidth={12} />
              <rect x={190} y={110} width={1540} height={860} rx={10} fill="none" stroke="#b39461" strokeWidth={4} strokeDasharray="18 10" />
              <text x={260} y={190} fontFamily={FONT_HAND} fontWeight={700} fontSize={56} fill="#5a3a22">The Battle of the Bunnies, 1807</text>
              {/* bosco e prato disegnati */}
              {Array.from({length: 14}, (_, i) => <circle key={i} cx={260 + i * 105} cy={900 + (i % 2) * 20} r={36} fill="#8fa86a" stroke="#5a6a3a" strokeWidth={3} />)}
              <MapArrow pts={[[400, 540], [820, 300], [1300, 470]]} p={ramp(t, C.splitTwo, C.bothSides)} color="#c0392b" w={12} />
              <MapArrow pts={[[400, 540], [820, 780], [1300, 610]]} p={ramp(t, C.splitTwo + 0.2, C.bothSides + 0.2)} color="#c0392b" w={12} />
              <text x={780} y={260} fontFamily={FONT_HAND} fontWeight={700} fontSize={44} fill="#c0392b" opacity={ramp(t, C.bothSides, C.bothSides + 0.3)}>left wing</text>
              <text x={760} y={860} fontFamily={FONT_HAND} fontWeight={700} fontSize={44} fill="#c0392b" opacity={ramp(t, C.bothSides + 0.2, C.bothSides + 0.5)}>right wing</text>
              {MAP_BUNS.map((b, i) => {
                const p = pos(b);
                const q = pos({...b, off: b.off - 0.04});
                return <TopBunny key={i} x={p.x} y={p.y} a={(Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI + 180} s={0.7} ph={b.ph + t * 3} col={FURCOL[b.fur]} />;
              })}
              {/* Napoleone e la sua squadra (pedine) */}
              <circle cx={N.x} cy={N.y} r={56} fill="#2a4682" stroke={OUT} strokeWidth={6} />
              <g transform={`translate(${N.x} ${N.y - 4}) scale(0.24)`}><Bicorne /></g>
              {swords > 0 && (
                <g transform={`translate(${N.x} ${N.y - 140}) scale(${swords})`}>
                  <path d="M -60 -60 L 60 60 M 60 -60 L -60 60" stroke="#3a2416" strokeWidth={14} strokeLinecap="round" />
                  <path d="M -70 40 L -40 70 M 70 40 L 40 70" stroke="#3a2416" strokeWidth={14} strokeLinecap="round" />
                </g>
              )}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "THEY PILED UP BETWEEN HIS LEGS, AND THE CONQUEROR OF EUROPE WAS FORCED TO RETREAT." */
export const Legs: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.legs, {x: 960, y: 700, z: 1.2}],
      [C.conqueror, {x: 960, y: 640, z: 1.15}, 'sine.inOut'],
      [C.conqueror + 0.4, {x: 960, y: 520, z: 1.65}, 'power2.inOut'],
      [C.retreat - 0.1, {x: 960, y: 520, z: 1.7}],
      [C.retreat + 0.5, {x: 760, y: 620, z: 1.05}, 'power2.inOut'],
      [S.carriage, {x: 600, y: 620, z: 1.04}],
    ]);
  const pile = Array.from({length: 9}, (_, i) => ({at: C.piled + 0.05 + i * 0.16, x: 960 + ((i % 3) - 1) * 70, y: 1040 - Math.floor(i / 3) * 70, fur: F7[i % 7], seed: 900 + i}));
  const run = Math.max(0, t - C.retreat);
  const nx = 960 - stepX(run, 2.6, 0.66);
  return (
    <Shot16
      id="legs"
      t={t}
      camFn={camFn}
      bg="#e7ab6c"
      layers={[
        ...meadowBack(t, {horizon: 700}),
        {
          depth: 1,
          node: (
            <g>
              <Grass t={t} y0={740} seed={13} />
              {run <= 0 && (
                <g>
                  <P who="napoleon" expr={t > C.conqueror ? 'worried' : 'surprised'} x={960} y={1050} s={0.66} t={t} seed={2} tilt={Math.sin(t * 6) * 5} armL={120} armR={110} lookY={0.6} />
                  {pile.map((b, i) => {
                    const k = ramp(t, b.at - 0.25, b.at, 'power2.out');
                    return k > 0 ? <Rabbit2 key={i} x={mix(b.x + (i % 2 ? 400 : -400), b.x, k)} y={b.y - Math.sin(k * Math.PI) * 120} s={0.34} dir={i % 2 ? -1 : 1} t={t} fur={b.fur} seed={b.seed} expr={k < 1 ? 'hungry' : 'love'} chew={k >= 1 ? 1 : 0} /> : null;
                  })}
                </g>
              )}
              {run > 0 && (
                <g>
                  <CoatTails x={nx} y={1050} s={0.66} t={t} dir={-1} />
                  <P who="napoleon" expr="worried" x={nx} y={1050} s={0.66} t={t} seed={2} side={-1} walk={stepPhase(run, 2.6)} look={1} />
                  {Array.from({length: 8}, (_, i) => {
                    const ph = run * 3.2 + i * 0.27;
                    return <Rabbit2 key={i} x={nx + 300 + i * 90 - hopX(ph, 0.36, 1.3) + hopX(i * 0.27, 0.36, 1.3)} y={1040 + (i % 3) * 25} s={0.36} dir={-1} t={t} phase={ph} stride={1.3} fur={F7[i % 7]} seed={910 + i} expr="hungry" />;
                  })}
                </g>
              )}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "THE STORY GOES, HE DOVE INTO HIS CARRIAGE, WITH BUNNIES JUMPING IN RIGHT BEHIND HIM." */
export const CarriageScene: React.FC<{t: number}> = ({t}) => {
  const DIVE = C.dove + 0.1;
  const SLAM = C.carriage + 0.05;
  const CAR = {x: 1180, y: 1040, s: 0.8};
  const camFn = (tt: number) => camAt(tt, [[S.carriage, {x: 860, y: 640, z: 1.12}], [DIVE, {x: 980, y: 620, z: 1.15}, 'sine.inOut'], [C.jumpingIn + 0.3, {x: 1120, y: 620, z: 1.2}], [S.thiebault, {x: 1160, y: 620, z: 1.18}]]);
  const door = 1 - ramp(t, SLAM - 0.1, SLAM, 'power3.in');
  const leaps = [C.jumpingIn, C.jumpingIn + 0.22, C.jumpingIn + 0.45, C.jumpingIn + 0.7];
  const wob = (at: number, a: number) => (t > at ? Math.sin((t - at) * 18) * a * Math.exp(-(t - at) * 4) : 0);
  const rock = leaps.reduce((a, at) => a + wob(at + 0.3, 4), 0) + wob(SLAM, 5) + wob(DIVE + 0.3, 3);
  const runStart = DIVE - 1.0;
  const napX = (tt: number) => CAR.x - 520 - stepX(DIVE - tt, 2.4, 0.64);
  const diveU = clamp((t - DIVE) / 0.32);
  const win = {x: CAR.x, y: CAR.y - 515 * CAR.s};
  return (
    <Shot16
      id="carriage"
      t={t}
      camFn={camFn}
      bg="#e7ab6c"
      layers={[
        ...meadowBack(t, {horizon: 700}),
        {
          depth: 1,
          node: (
            <g>
              <Grass t={t} y0={740} seed={14} />
              <path d="M -1600 1060 Q 960 1030 3600 1060 L 3600 1300 L -1600 1300 Z" fill="#c9a46a" />
              <g transform={`translate(${CAR.x} ${CAR.y}) scale(${CAR.s})`}>
                <Carriage t={t} door={door} rock={rock}>
                  {leaps.map((at, i) => (t > at + 0.3 ? <g key={i} transform={`translate(${-60 + i * 40} -470) scale(0.28)`}><Rabbit t={t} view="back" fur={F7[i]} seed={930 + i} shadow={false} /></g> : null))}
                </Carriage>
                {/* le orecchie e i musi dei conigli dietro il vetro della portiera */}
                <defs>
                  <clipPath id="carWin">
                    <rect x={-80} y={-570} width={160} height={110} rx={14} />
                  </clipPath>
                </defs>
                <g clipPath="url(#carWin)" transform={`rotate(${rock} 0 -260)`}>
                  {leaps.map((at, i) => (t > at + 0.35 ? <g key={i} transform={`translate(${-50 + i * 34} ${-440 + Math.sin(t * 6 + i) * 6}) scale(0.26)`}><Rabbit t={t} view="front" fur={F7[i]} seed={930 + i} shadow={false} expr="happy" chew={1} /></g> : null))}
                </g>
              </g>
              {t < DIVE && t >= runStart - 0.6 && (
                <g>
                  <CoatTails x={napX(t)} y={CAR.y} s={0.64} t={t} />
                  <P who="napoleon" expr="worried" x={napX(t)} y={CAR.y} s={0.64} t={t} seed={2} side={1} walk={stepPhase(t, 2.4)} look={-0.9} />
                </g>
              )}
              {t >= DIVE && diveU < 1 && (
                <g transform={`translate(${mix(CAR.x - 520, CAR.x - 20, diveU)} ${mix(CAR.y, CAR.y - 380 * CAR.s, diveU) - Math.sin(diveU * Math.PI) * 200}) rotate(${diveU * 80}) scale(${0.64 * (1 - diveU * 0.25)})`}>
                  <P who="napoleon" expr="surprised" x={0} y={0} s={1} t={t} armL={150} armR={150} shadow={false} seed={2} side={1} />
                </g>
              )}
              {leaps.map((at, i) => {
                const runIn = at - 0.7;
                if (t < runIn || t > at + 0.32) return null;
                if (t < at) return <Rabbit2 key={i} x={mix(200, CAR.x - 420 - i * 10, (t - runIn) / 0.7)} y={CAR.y + 10} s={0.4} dir={1} t={t} phase={(t - runIn) * 3.4 + i * 0.3} stride={1.4} fur={F7[i]} seed={930 + i} expr="angry" />;
                const u = clamp((t - at) / 0.32);
                return <Rabbit2 key={i} x={mix(CAR.x - 420, win.x - 20 + i * 12, u)} y={mix(CAR.y + 10, win.y + 50, u) - Math.sin(u * Math.PI) * 220} s={0.4 * (1 - u * 0.3)} dir={1} rot={mix(-20, 30, u)} t={t} phase={0.3} fur={F7[i]} seed={930 + i} expr="angry" />;
              })}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "NOW, THIÉBAULT DIDN'T LIKE BERTHIER, SO HE MIGHT HAVE MADE IT A LITTLE FUNNIER." */
export const Thiebault: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.thiebault, {x: 960, y: 540, z: 1.05}], [C.funnier, {x: 860, y: 600, z: 1.2}, 'sine.inOut'], [S.storybook, {x: 850, y: 605, z: 1.24}]]);
  const sly = t > C.funnier - 0.1;
  return (
    <Shot16
      id="thiebault"
      t={t}
      camFn={camFn}
      bg="#2a1a12"
      layers={[
        {depth: 0.85, node: <rect x={-800} y={-600} width={3600} height={2400} fill="#3a2414" />},
        {
          depth: 1,
          node: (
            <g>
              {/* il ritratto di Berthier sul muro: Thiébault lo guarda storto */}
              <g transform="translate(1380 340)">
                <rect x={-200} y={-240} width={400} height={480} fill="#c9962c" stroke={OUT} strokeWidth={10} />
                <rect x={-160} y={-200} width={320} height={400} fill="#5a6a7a" />
                <defs>
                  <clipPath id="berthPortrait">
                    <rect x={-160} y={-200} width={320} height={400} />
                  </clipPath>
                </defs>
                <g clipPath="url(#berthPortrait)"><P who="berthier" expr="smug" x={0} y={420} s={0.8} t={t} seed={3} shadow={false} /></g>
                {sly && <path d={`M -60 -60 l 40 20 M 60 -60 l -40 20 M -40 60 q 40 -30 80 0`} stroke="#1a1a1a" strokeWidth={8} fill="none" opacity={ramp(t, C.funnier, C.funnier + 0.4)} />}
              </g>
              <rect x={-800} y={820} width={3600} height={600} fill="#5a3a22" stroke={OUT} strokeWidth={10} />
              <P who="officerFR" expr={sly ? 'sly' : 'annoyed'} x={560} y={1180} s={0.86} t={t} seed={5} look={sly ? 1 : 0.8} lookY={-0.3} armR={sly ? 60 + Math.sin(t * 8) * 10 : 20} />
              <g transform="translate(980 700) rotate(-4)"><MemoirBook w={600} h={400} t={t} write={1} title="MÉMOIRES" sub="du Général Thiébault" sketch={ramp(t, C.funnier, C.funnier + 0.8)} /></g>
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "BUT THE STORY HAS BEEN TOLD FOR MORE THAN TWO HUNDRED YEARS." */
export const Storybook: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.storybook, {x: 960, y: 540, z: 1.0}], [S.recap, {x: 960, y: 520, z: 1.12}, 'sine.inOut']]);
  const flips = Array.from({length: 6}, (_, i) => S.storybook + 0.3 + i * 0.32);
  const year = Math.round(mix(1807, 2026, ramp(t, S.storybook + 0.2, C.twoHundredYears + 0.4, 'power1.inOut')));
  const big = spring(t, C.twoHundredYears, 0.45);
  return (
    <Shot16
      id="storybook"
      t={t}
      camFn={camFn}
      bg="#4a2a1a"
      layers={[
        {depth: 0.85, node: <g><rect x={-800} y={-600} width={3600} height={2400} fill="#5a3424" /><circle cx={960} cy={480} r={600} fill="#ffd38a" opacity={0.15} /></g>},
        {
          depth: 1,
          node: (
            <g>
              {/* il libro aperto con la figura: Napoleone in fuga dai conigli */}
              <g transform="translate(960 560)">
                <path d="M -760 -340 Q -380 -390 0 -330 Q 380 -390 760 -340 L 760 360 Q 380 310 0 370 Q -380 310 -760 360 Z" fill="#6e2f22" stroke={OUT} strokeWidth={10} />
                <path d="M -720 -320 Q -360 -360 0 -310 L 0 340 Q -360 290 -720 330 Z" fill="#f4e8cc" stroke={OUT} strokeWidth={6} />
                <path d="M 720 -320 Q 360 -360 0 -310 L 0 340 Q 360 290 720 330 Z" fill="#f4e8cc" stroke={OUT} strokeWidth={6} />
                <text x={-360} y={-200} textAnchor="middle" fontFamily="serif" fontWeight={700} fontSize={52} fill="#3a2216">Napoleon</text>
                <text x={-360} y={-140} textAnchor="middle" fontFamily="serif" fontWeight={700} fontSize={52} fill="#3a2216">and the Bunnies</text>
                {Array.from({length: 6}, (_, i) => <path key={i} d={`M -640 ${-60 + i * 50} L -80 ${-60 + i * 50}`} stroke="#c9b48a" strokeWidth={6} />)}
                <g transform="translate(360 20)">
                  <rect x={-300} y={-260} width={600} height={500} fill="#e9dcbc" stroke="#8a6a3a" strokeWidth={4} />
                  <g transform="translate(-60 200) scale(0.4)">
                    <P who="napoleon" expr="worried" x={0} y={0} s={1} t={t} seed={2} side={1} walk={t * 14} shadow={false} />
                  </g>
                  {[0, 1, 2].map((i) => <g key={i} transform={`translate(${-230 + i * 60} 210) scale(0.2)`}><Rabbit t={t} phase={t * 3 + i * 0.3} fur={F7[i]} seed={950 + i} expr="angry" shadow={false} /></g>)}
                </g>
                {/* pagine che girano */}
                {flips.map((at, i) => {
                  const u = clamp((t - at) / 0.3);
                  if (u <= 0 || u >= 1) return null;
                  return <path key={i} d={`M 0 -310 Q ${720 * Math.cos(u * Math.PI)} ${-340 - Math.sin(u * Math.PI) * 60} ${720 * Math.cos(u * Math.PI)} -320 L ${720 * Math.cos(u * Math.PI)} 330 Q ${360 * Math.cos(u * Math.PI)} 300 0 340 Z`} fill="#fbf2dc" stroke={OUT} strokeWidth={5} />;
                })}
              </g>
              <g transform="translate(960 170)">
                <text x={0} y={0} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={120} fill="#f2c14e" stroke={OUT} strokeWidth={12} paintOrder="stroke">{year}</text>
              </g>
              {big > 0 && (
                <g transform={`translate(1560 900) scale(${big}) rotate(-6)`}>
                  <rect x={-250} y={-80} width={500} height={160} rx={20} fill="#c0392b" stroke={OUT} strokeWidth={8} />
                  <text x={0} y={26} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={76} fill="#fbf6ea">200+ YEARS</text>
                </g>
              )}
            </g>
          ),
        },
      ]}
    />
  );
};
