import React from 'react';
import {OUT} from '../../lib/Character';
import {stepPhase, stepX} from '../../lib/Character';
import {FONT_HAND, FONT_PRINT, FONT_TITLE} from '../../lib/fonts';
import {camAt, clamp, mix, rand, ramp} from '../../lib/kit';
import {EuropeMap, mapXY} from '../../lib/propsMedieval';
import {ArchiveShelf, Magnifier, Paper, Spotlight, Stamp, TearCalendar} from '../../lib/propsWW2';
import {Ear, EarJar, Gazette, HeadBandage, WoodBucket} from '../../lib/propsDumb';
import {Barrel, Crate, Flash, Puff, SailShip, Sea, SeaSky, ShipDeck} from '../../lib/setsSea';
import {ThoughtBubble} from '../operation-mincemeat/bits';
import {C, S} from './cues';
import {P, Shot16, handPos, headSide, lip, spring} from './kit';
import {RankCard} from './rank';
import {CaribbeanMap, Commons, EarBanner, MPRow, RoyalRoom, Saber, ScoreBoard, ShipWheel, Swoosh} from './setsJenkins';
import {inkPath} from './wipes';

/* =====================================================================
 * 6 · LA GUERRA DELL'ORECCHIO DI JENKINS (0:33–1:48)
 * Jenkins è l'unico personaggio con un orecchio disegnato (lo stile del canale non ne ha): così si capisce subito cosa perde.
 * Il taglio è da cartone (lampo, "pop", l'orecchio che vola in mano allo spagnolo): niente sangue.
 * ===================================================================== */

/** Jenkins con l'orecchio (ear = 1) o con la benda (bandage = 1). */
const Jenkins: React.FC<Omit<React.ComponentProps<typeof P>, 'who'> & {ear?: number; bandage?: number}> = ({ear = 1, bandage = 0, ...p}) => {
  const s = p.s ?? 0.8;
  const [ex, ey] = headSide(p.x, p.y, s, 1);
  return (
    <g>
      <P {...p} who="jenkins" />
      {ear > 0 && <Ear x={ex - 4 * s} y={ey} s={0.95 * s} />}
      {bandage > 0 && (
        <g transform={`translate(${p.x} ${p.y - 600 * s}) rotate(${p.tilt ?? 0}) scale(${s})`} opacity={clamp(bandage * 3)}>
          <HeadBandage side={1} />
        </g>
      )}
    </g>
  );
};

/* ---------------------------------------------------------------- 6 · cartello */
export const Rank6: React.FC<{t: number}> = ({t}) => (
  <RankCard t={t} start={S.rank6} numAt={C.number6} titleAt={C.jenkinsTitle} n="6" title="THE WAR OF JENKINS' EAR" years="1739 – 1748" icon={<EarJar x={0} y={110} s={0.55} t={t} label="" />} tone="#1f2a44" />
);

/* ---------------------------------------------------------------- "IT'S 1731, NEAR SPANISH CUBA." */
export const CubaMap: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.cubaMap, {x: 980, y: 560, z: 1.05, r: -2}],
      [C.cuba, {x: 940, y: 560, z: 1.16, r: 0}, 'sine.inOut'],
      [S.jenkinsHelm, {x: 900, y: 570, z: 1.24, r: 1}, 'sine.inOut'],
    ]);
  return (
    <Shot16
      id="cubamap"
      t={t}
      camFn={camFn}
      bg="#3a2a1e"
      layers={[
        {depth: 0.85, node: <rect x={-800} y={-600} width={3600} height={2400} fill="#4a3424" />},
        {
          depth: 1,
          node: (
            <g transform="translate(260 80)">
              <CaribbeanMap w={1400} h={980} t={t} route={ramp(t, S.cubaMap + 0.3, S.jenkinsHelm + 0.3)} cuba={ramp(t, C.cuba - 0.1, C.cuba + 0.7)} year="1731" />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "A BRITISH CAPTAIN NAMED ROBERT JENKINS IS SAILING HOME…" */
export const JenkinsHelm: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.jenkinsHelm, {x: 900, y: 540, z: 1.05, r: 0}],
      [C.robertJenkins, {x: 980, y: 500, z: 1.2, r: 1}, 'sine.inOut'],
      [S.guarda, {x: 1000, y: 490, z: 1.26, r: 1}],
    ]);
  const tag = spring(t, C.robertJenkins, 0.5);
  const whistle = Math.sin(t * 2.4) * 4;
  return (
    <Shot16
      id="helm"
      t={t}
      camFn={camFn}
      bg="#7fb2d6"
      layers={[
        {depth: 0.15, node: <SeaSky id="hm" t={t} horizon={520} tone="day" sun={[1500, 160]} clouds={6} x0={-900} w={3800} />},
        {depth: 0.45, node: <Sea id="hms" t={t} horizon={520} x0={-900} w={3800} y1={1100} />},
        {
          depth: 1,
          node: (
            <ShipDeck t={t} horizon={540} floorY={1000} mastX={1560} rock={1}>
              <ShipWheel x={760} y={660} s={1} rot={Math.sin(t * 0.9) * 18} />
              <Jenkins x={1060} y={1010} s={0.78} t={t} expr="happy" seed={3} armL={70 + whistle} armR={20} tilt={Math.sin(t * 1.8) * 3} />
              {/* note fischiettate */}
              {Array.from({length: 3}, (_, i) => {
                const ph = (t * 0.6 + i / 3) % 1;
                return <text key={i} x={1180 + ph * 160} y={480 - ph * 140} fontFamily={FONT_TITLE} fontSize={46} fill="#3a2416" opacity={Math.sin(ph * Math.PI)}>♪</text>;
              })}
            </ShipDeck>
          ),
        },
        {depth: 1, node: tag > 0 ? <g transform={`translate(1500 210) scale(${tag}) rotate(-3)`}><NameCard name="CAPT. ROBERT JENKINS" role="BRITISH MERCHANT CAPTAIN" /></g> : <g />},
      ]}
    />
  );
};

/** Cartellino col nome (in alto, come negli altri video lunghi). */
export const NameCard: React.FC<{name: string; role: string; w?: number}> = ({name, role, w = 560}) => (
  <g>
    <rect x={-w / 2 + 8} y={-50 + 10} width={w} height={130} fill="#000" opacity={0.3} />
    <rect x={-w / 2} y={-50} width={w} height={130} fill="#f3ead2" stroke={OUT} strokeWidth={5} />
    <rect x={-w / 2} y={-50} width={w} height={22} fill="#b3261e" />
    <text x={0} y={22} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={Math.min(46, (w * 0.9) / (name.length * 0.55))} fill="#2a2420" letterSpacing={2}>{name}</text>
    <text x={0} y={62} textAnchor="middle" fontFamily="Special Elite, monospace" fontSize={Math.min(26, (w * 0.92) / (role.length * 0.58))} fill="#4a3a2a">{role}</text>
  </g>
);

/* ---------------------------------------------------------------- "…WHEN A SPANISH COAST GUARD SHIP STOPS HIM." */
export const Guarda: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.guarda, {x: 860, y: 560, z: 1.0, r: 0}],
      [C.stops, {x: 1000, y: 560, z: 1.1, r: 0}, 'sine.inOut'],
      [S.boarding, {x: 1040, y: 560, z: 1.18, r: 1}, 'power2.out'],
    ]);
  const stop = ramp(t, C.stops - 0.1, C.stops + 0.8, 'power2.out');
  const brit = 640 + (t - S.guarda) * 60 * (1 - stop * 0.8);
  const spain = mix(2400, 1560, ramp(t, S.guarda, C.stops + 0.3, 'power2.out'));
  const shot = C.stops - 0.35;
  return (
    <Shot16
      id="guarda"
      t={t}
      camFn={camFn}
      bg="#7fb2d6"
      layers={[
        {depth: 0.15, node: <SeaSky id="gd" t={t} horizon={600} tone="day" sun={[400, 180]} clouds={6} x0={-900} w={3800} />},
        {depth: 0.35, node: <g><path d="M -900 600 Q -400 540 0 590 L 0 620 L -900 620 Z" fill="#4a7a58" /><path d="M 1700 600 Q 2100 520 2900 590 L 2900 620 L 1700 620 Z" fill="#6a9a7c" /></g>},
        {
          depth: 0.8,
          node: (
            <g>
              <Sea id="gds" t={t} horizon={600} x0={-900} w={3800} y1={1200} tone="tropic" />
              <g transform={`translate(${spain} 780) scale(-0.58 0.58)`}>
                <SailShip t={t} seed={5} flag="spain" hull="#5a2a22" band="#d4a84a" ports={6} open={ramp(t, C.coastGuard, C.coastGuard + 0.6)} fire={[shot]} />
              </g>
              <g transform={`translate(${brit} 820) scale(0.62)`}>
                <SailShip t={t} seed={1} flag="redEnsign" sails={1 - stop * 0.65} ports={4} masts={2} rock={1 + stop} />
              </g>
            </g>
          ),
        },
        {depth: 1.15, node: <Sea id="gdf" t={t} horizon={1000} x0={-900} w={3800} y1={1300} tone="tropic" />},
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "THE SPANIARDS BOARD HIS SHIP AND ACCUSE HIM OF SMUGGLING." */
export const Boarding: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.boarding, {x: 960, y: 520, z: 1.0, r: 0}],
      [C.accuse, {x: 1000, y: 540, z: 1.08, r: -1}, 'sine.inOut'],
      [C.smuggling, {x: 760, y: 600, z: 1.3, r: 0}, 'power3.inOut'],
      [S.sword, {x: 740, y: 610, z: 1.36, r: 0}],
    ]);
  // marinai che arrivano appesi alle cime (arco), atterrano con lo schiacciamento
  const swingIn = (i: number) => {
    const at = S.boarding + 0.1 + i * 0.28;
    const k = ramp(t, at, at + 0.7, 'power1.in');
    const land = t > at + 0.7 ? Math.sin(Math.min(1, (t - at - 0.7) / 0.25) * Math.PI) : 0;
    return {x: mix(2100 + i * 80, 1500 + i * 150, k), y: mix(300, 1000, Math.pow(k, 1.4)) - Math.sin(k * Math.PI) * 120, sq: land, k};
  };
  const lid = ramp(t, C.smuggling - 0.05, C.smuggling + 0.3, 'back.out(2)');
  return (
    <Shot16
      id="boarding"
      t={t}
      camFn={camFn}
      bg="#8cc9e4"
      layers={[
        {depth: 0.15, node: <SeaSky id="bd" t={t} horizon={520} tone="tropic" sun={[300, 160]} clouds={5} x0={-900} w={3800} />},
        {depth: 0.45, node: <g><Sea id="bds" t={t} horizon={520} x0={-900} w={3800} y1={1100} tone="tropic" /><g transform="translate(1900 600) scale(-0.5 0.5)"><SailShip t={t} seed={5} flag="spain" hull="#5a2a22" band="#d4a84a" ports={6} open={1} /></g></g>},
        {
          depth: 1,
          node: (
            <ShipDeck t={t} horizon={560} floorY={1000} mastX={180} rock={0.8}>
              <Barrel x={420} y={1000} s={0.9} />
              <Crate x={640} y={1010} s={1.05} open={lid} label="SUGAR" fill={<g>{[-60, 0, 60].map((x) => <rect key={x} x={x - 18} y={-250} width={36} height={90} rx={10} fill="#3f6a3a" stroke={OUT} strokeWidth={5} />)}</g>} />
              <Jenkins x={900} y={1010} s={0.7} t={t} expr="worried" seed={3} armL={150} armR={150} />
              <P who="fandino" expr={t > C.accuse ? 'angry' : 'smug'} x={1160} y={1010} s={0.74} t={t} seed={6} armL={t > C.accuse ? mix(10, 85, spring(t, C.accuse, 0.4)) : 10} armR={20} mouthOpen={lip(t, C.accuse, C.smuggling + 0.5)} />
              {[0, 1, 2].map((i) => {
                const sw = swingIn(i);
                return (
                  <g key={i}>
                    {sw.k < 1 && <path d={`M ${sw.x + 300} -200 L ${sw.x} ${sw.y - 500}`} stroke="#5a3a22" strokeWidth={6} />}
                    <P who="sailorES" expr={i === 1 ? 'angry' : 'excited'} x={sw.x} y={sw.y} s={0.6} t={t} seed={i + 7} armL={sw.k < 1 ? 160 : 30} armR={sw.k < 1 ? 160 : 20} breathe={sw.k >= 1} rot={sw.k < 1 ? -10 : 0} shadow={sw.k >= 1} />
                  </g>
                );
              })}
            </ShipDeck>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "AND THEN THEIR CAPTAIN DOES SOMETHING NOBODY EXPECTS." */
export const Sword: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.sword, {x: 1100, y: 460, z: 1.3, r: 0}],
      [C.nobodyExpects, {x: 1060, y: 440, z: 1.5, r: -1}, 'sine.inOut'],
      [S.earCut, {x: 1040, y: 430, z: 1.62, r: -2}],
    ]);
  const draw = ramp(t, C.andThen + 0.2, C.nobodyExpects + 0.6, 'power2.inOut');
  const [hx, hy] = handPos(1220, 1010, 0.8, -1, 70);
  return (
    <Shot16
      id="sword"
      t={t}
      camFn={camFn}
      bg="#8cc9e4"
      hand={0.4}
      layers={[
        {depth: 0.15, node: <SeaSky id="sw" t={t} horizon={520} tone="tropic" sun={[300, 160]} clouds={5} x0={-900} w={3800} />},
        {depth: 0.45, node: <Sea id="sws" t={t} horizon={520} x0={-900} w={3800} y1={1100} tone="tropic" />},
        {
          depth: 1,
          node: (
            <ShipDeck t={t} horizon={560} floorY={1000} mastX={300} rock={0.5}>
              <Jenkins x={720} y={1010} s={0.78} t={t} expr="worried" seed={3} armL={30} armR={30} look={0.7} />
              <P who="fandino" expr="sly" x={1220} y={1010} s={0.8} t={t} seed={6} armL={70} armR={10} look={-0.6} />
              <Saber x={hx} y={hy} rot={-100 + draw * 10} s={0.8} drawn={draw} gleam={ramp(t, C.nobodyExpects, C.nobodyExpects + 0.5)} sheath />
            </ShipDeck>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "HE GRABS JENKINS… AND CUTS OFF HIS EAR." */
export const EarCut: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.earCut, {x: 960, y: 480, z: 1.25, r: 0}],
      [C.cutsOff, {x: 1000, y: 460, z: 1.42, r: 1}, 'sine.inOut'],
      [S.handBack, {x: 1040, y: 440, z: 1.5, r: 2}],
    ]);
  const grab = spring(t, C.grabs + 0.05, 0.4);
  const cut = C.earCut - 0.08;
  const swk = ramp(t, cut - 0.12, cut + 0.1);
  const fly = ramp(t, cut, cut + 0.75, 'power1.out');
  const jx = mix(760, 860, grab);
  const lift = grab * 26;
  const [ex0, ey0] = headSide(jx, 1010 - lift, 0.78, 1);
  const [cx, cy] = handPos(1200, 1010, 0.8, 1, 60);
  const earX = mix(ex0, cx, fly);
  const earY = mix(ey0, cy, fly) - Math.sin(fly * Math.PI) * 260;
  const after = t >= cut;
  return (
    <Shot16
      id="earcut"
      t={t}
      camFn={camFn}
      bg="#8cc9e4"
      hand={0.5}
      layers={[
        {depth: 0.15, node: <SeaSky id="ec" t={t} horizon={520} tone="tropic" sun={[300, 160]} clouds={5} x0={-900} w={3800} />},
        {depth: 0.45, node: <Sea id="ecs" t={t} horizon={520} x0={-900} w={3800} y1={1100} tone="tropic" />},
        {
          depth: 1,
          node: (
            <ShipDeck t={t} horizon={560} floorY={1000} mastX={300} rock={0.5}>
              <Jenkins x={jx} y={1010 - lift} s={0.78} t={t} expr={after ? 'surprised' : 'worried'} seed={3} armL={after ? 150 : 40} armR={after ? 165 : 30} ear={after ? 0 : 1} breathe={false} />
              <P who="fandino" expr={after ? 'smug' : 'angry'} x={1200} y={1010} s={0.8} t={t} seed={6} armL={mix(10, 80, grab)} armR={after ? 60 : 120} />
              {!after && <Saber x={cx} y={cy - 100} rot={-60 + swk * 120} s={0.8} drawn={1} />}
              {after && <Saber x={cx + 40} y={cy + 60} rot={70} s={0.8} drawn={1} />}
              <Swoosh cx={ex0} cy={ey0} r={190} k={swk} a0={-120} a1={60} />
              {after && <Ear x={earX} y={earY} s={0.75} rot={fly * 540} />}
              {/* stelline e "pop" da cartone */}
              {after && t < cut + 0.6 && Array.from({length: 6}, (_, i) => {
                const a = (i / 6) * Math.PI * 2;
                const d = 40 + (t - cut) * 300;
                return <path key={i} d={`M 0 -14 L 4 -4 L 14 0 L 4 4 L 0 14 L -4 4 L -14 0 L -4 -4 Z`} fill="#fff4b0" stroke={OUT} strokeWidth={3} transform={`translate(${ex0 + Math.cos(a) * d} ${ey0 + Math.sin(a) * d}) scale(${1.6 - (t - cut) * 2})`} />;
              })}
            </ShipDeck>
          ),
        },
        {depth: 1, node: <rect x={-900} y={-600} width={3800} height={2400} fill="#fff4dc" opacity={t >= cut && t < cut + 0.07 ? 0.9 : 0} />},
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "THE STORY GOES, HE EVEN HANDED IT BACK AND SAID:" */
export const HandBack: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.handBack, {x: 980, y: 480, z: 1.3, r: 0}],
      [C.handed, {x: 1000, y: 470, z: 1.42, r: 0}, 'sine.inOut'],
      [S.kingThreat, {x: 1010, y: 460, z: 1.48, r: 0}],
    ]);
  const give = spring(t, C.handed - 0.1, 0.6);
  const [fx, fy] = handPos(1180, 1010, 0.8, -1, mix(20, 75, give));
  return (
    <Shot16
      id="handback"
      t={t}
      camFn={camFn}
      bg="#8cc9e4"
      layers={[
        {depth: 0.15, node: <SeaSky id="hb" t={t} horizon={520} tone="tropic" sun={[300, 160]} clouds={5} x0={-900} w={3800} />},
        {depth: 0.45, node: <Sea id="hbs" t={t} horizon={520} x0={-900} w={3800} y1={1100} tone="tropic" />},
        {
          depth: 1,
          node: (
            <ShipDeck t={t} horizon={560} floorY={1000} mastX={300} rock={0.5}>
              <Jenkins x={780} y={1010} s={0.78} t={t} expr={t > C.handed + 0.3 ? 'sad' : 'annoyed'} seed={3} armL={20} armR={mix(10, 60, give)} ear={0} bandage={1} look={0.5} />
              <P who="fandino" expr="smug" x={1180} y={1010} s={0.8} t={t} seed={6} armL={mix(20, 75, give)} armR={10} look={-0.5} />
              <Ear x={fx - 10} y={fy - 10} s={0.62} rot={-20 + Math.sin(t * 3) * 6} />
            </ShipDeck>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "TELL YOUR KING THE SAME WILL HAPPEN TO HIM." */
export const KingThreat: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.kingThreat, {x: 820, y: 500, z: 1.45, r: 0}],
      [C.sameWill, {x: 900, y: 470, z: 1.25, r: 0}, 'sine.inOut'],
      [S.sailHome, {x: 940, y: 460, z: 1.2, r: 0}],
    ]);
  const bub = ramp(t, C.sameWill - 0.2, C.sameWill + 0.4);
  const grab = spring(t, C.happenHim - 0.1, 0.4);
  return (
    <Shot16
      id="king"
      t={t}
      camFn={camFn}
      bg="#8cc9e4"
      layers={[
        {depth: 0.15, node: <SeaSky id="kt" t={t} horizon={520} tone="tropic" sun={[300, 160]} clouds={5} x0={-900} w={3800} />},
        {depth: 0.45, node: <Sea id="kts" t={t} horizon={520} x0={-900} w={3800} y1={1100} tone="tropic" />},
        {
          depth: 1,
          node: (
            <ShipDeck t={t} horizon={560} floorY={1000} mastX={1700} rock={0.5}>
              <P who="fandino" expr={t < C.sameWill ? 'sly' : 'smug'} x={620} y={1010} s={0.82} t={t} seed={6} armR={mix(20, 100, spring(t, C.tellKing, 0.4))} armL={10} mouthOpen={lip(t, C.tellKing, C.happenHim + 0.5)} tilt={Math.sin(t * 5) * 2} />
              <ThoughtBubble x={1260} y={390} r={300} p={bub} from={{x: 760, y: 470}}>
                <g transform="translate(0 260) scale(0.62)">
                  <P who="george2" expr={grab > 0.3 ? 'worried' : 'neutral'} x={0} y={0} s={1} t={t} seed={9} armL={mix(10, 160, grab)} armR={mix(10, 160, grab)} shadow={false} />
                </g>
              </ThoughtBubble>
            </ShipDeck>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "JENKINS SAILED HOME. AND HE KEPT THE EAR." */
export const SailHome: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.sailHome, {x: 960, y: 520, z: 1.0, r: 0}],
      [C.keptEar, {x: 900, y: 520, z: 1.22, r: 0}, 'sine.inOut'],
      [S.shelf, {x: 880, y: 520, z: 1.3, r: 0}],
    ]);
  const drop = ramp(t, C.keptEar - 0.1, C.keptEar + 0.35, 'power2.in');
  const [jx, jy] = handPos(840, 1010, 0.78, 1, 50);
  const pat = t > C.keptEar + 0.4 ? Math.abs(Math.sin((t - C.keptEar) * 9)) * 12 : 0;
  return (
    <Shot16
      id="sailhome"
      t={t}
      camFn={camFn}
      bg="#4a5d8e"
      layers={[
        {depth: 0.12, node: <SeaSky id="sh" t={t} horizon={560} tone="sunset" sun={[1300, 470]} clouds={5} x0={-900} w={3800} />},
        {depth: 0.4, node: <Sea id="shs" t={t} horizon={560} x0={-900} w={3800} y1={1100} tone="sunset" glint={1} />},
        {
          depth: 1,
          node: (
            <ShipDeck t={t} horizon={590} floorY={1000} mastX={1650} rock={0.8}>
              <Jenkins x={840} y={1010} s={0.78} t={t} expr={t > C.keptEar + 0.3 ? 'happy' : 'sad'} seed={3} armL={20} armR={50 + pat} ear={0} bandage={1} look={0.6} />
              <EarJar x={jx + 90} y={jy + 150} s={0.62} t={t} label="" />
              {drop < 1 && <Ear x={jx + 90} y={mix(jy - 130, jy + 40, drop)} s={0.5} rot={drop * 200} />}
              {drop >= 1 && t < C.keptEar + 1 && <Puff x={jx + 90} y={jy - 10} t={t} at={C.keptEar + 0.35} s={0.3} />}
            </ShipDeck>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "FOR SEVEN YEARS, NOTHING HAPPENED." */
export const Shelf: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.shelf, {x: 960, y: 540, z: 1.05}], [S.trade, {x: 900, y: 520, z: 1.22}, 'sine.inOut']]);
  const yrs = Math.min(1738, 1731 + Math.floor(ramp(t, S.shelf + 0.2, S.trade - 0.3) * 7.99));
  const dust = ramp(t, S.shelf + 0.2, S.trade - 0.2);
  return (
    <Shot16
      id="shelf"
      t={t}
      camFn={camFn}
      bg="#4a3424"
      layers={[
        {
          depth: 1,
          node: (
            <g>
              <rect x={-800} y={-600} width={3600} height={2400} fill="#6a4a32" />
              {Array.from({length: 26}, (_, i) => <rect key={i} x={-800 + i * 140} y={-600} width={70} height={2400} fill="#5e4028" opacity={0.6} />)}
              {/* camino e mensola */}
              <rect x={460} y={620} width={760} height={60} fill="#8a5e36" stroke={OUT} strokeWidth={8} />
              <rect x={500} y={680} width={680} height={420} fill="#3a2a22" stroke={OUT} strokeWidth={8} />
              <path d="M 580 1100 L 580 820 Q 840 700 1100 820 L 1100 1100 Z" fill="#141010" />
              <EarJar x={840} y={622} s={0.75} t={t} dust={dust} />
              <TearCalendar x={1450} y={500} s={1.3} top="YEAR" big={String(yrs)} sub="LONDON" rot={4} />
              {/* ragno che scende */}
              <line x1={1010} y1={-100} x2={1010} y2={mix(-100, 330, dust)} stroke="#e8e4dc" strokeWidth={3} />
              <g transform={`translate(1010 ${mix(-100, 340, dust)})`}>
                <circle r={16} fill="#2a2420" />
                {[-1, 1].map((sd) => [0, 1, 2].map((k) => <path key={`${sd}${k}`} d={`M 0 0 L ${sd * 26} ${-10 + k * 10} L ${sd * 34} ${k * 12}`} stroke="#2a2420" strokeWidth={4} fill="none" />))}
              </g>
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "THEN, IN 1738, BRITAIN WAS ALREADY FURIOUS AT SPAIN OVER TRADE," */
export const Trade: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.trade, {x: 960, y: 520, z: 1.0, r: 0}],
      [C.furious, {x: 1000, y: 500, z: 1.12, r: 1}, 'sine.inOut'],
      [S.needReason, {x: 1030, y: 490, z: 1.2, r: 1}],
    ]);
  const slam = spring(t, C.furious - 0.05, 0.3);
  const bump = t > C.furious ? Math.exp(-(t - C.furious) * 6) * 30 : 0;
  return (
    <Shot16
      id="trade"
      t={t}
      camFn={camFn}
      bg="#3a2a1e"
      layers={[
        {depth: 0.8, node: <rect x={-800} y={-600} width={3600} height={2400} fill="#4a3424" />},
        {
          depth: 1,
          node: (
            <g>
              <rect x={180} y={560} width={1560} height={560} fill="#6a4428" stroke={OUT} strokeWidth={10} />
              <g transform={`translate(260 ${590 - bump * 0.3}) skewX(-8)`}>
                <CaribbeanMap w={760} h={460} t={t} route={0} ship={false} />
              </g>
              {/* navicelle: le mercantili inglesi fermate dalle guardacoste spagnole */}
              {[0, 1, 2].map((i) => (
                <g key={i} transform={`translate(${380 + i * 210} ${800 + (i % 2) * 60 - bump * (0.5 + i * 0.2)}) scale(0.11)`}>
                  <SailShip t={t} seed={i} flag="redEnsign" sails={0.4} ports={3} masts={2} rock={0.3} />
                </g>
              ))}
              {[0, 1].map((i) => (
                <g key={`s${i}`} transform={`translate(${470 + i * 230} ${740 + (i % 2) * 80 - bump * 0.6}) scale(-0.12 0.12)`}>
                  <SailShip t={t} seed={5 + i} flag="spain" hull="#5a2a22" ports={4} masts={2} rock={0.3} />
                </g>
              ))}
              <P who="mp3" expr={t > C.furious - 0.1 ? 'angry' : 'annoyed'} x={1400} y={1060} s={0.8} t={t} seed={5} armL={mix(20, 150, slam) - (t > C.furious + 0.2 ? 60 * ramp(t, C.furious + 0.2, C.furious + 0.4) : 0)} armR={20} />
              <g transform="translate(1100 330) scale(0.85)">
                <Paper x={0} y={0} w={300} h={380} rot={6} lines={['IMPORTS', 'EXPORTS', 'LOSSES']} />
                <path d="M -110 60 L -40 100 L 20 70 L 100 160" stroke="#b3261e" strokeWidth={10} fill="none" strokeLinecap="round" />
              </g>
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "…AND POLITICIANS NEEDED A REASON." */
export const NeedReason: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.needReason, {x: 960, y: 520, z: 1.05}], [S.commons, {x: 960, y: 500, z: 1.18}, 'sine.inOut']]);
  const box = spring(t, C.reason1 - 0.2, 0.5);
  const scratch = (k: number) => Math.sin(t * 14 + k) * 10;
  return (
    <Shot16
      id="needreason"
      t={t}
      camFn={camFn}
      bg="#2a1e18"
      layers={[
        {
          depth: 1,
          node: (
            <g>
              <rect x={-800} y={-600} width={3600} height={2400} fill="#3a2a22" />
              <Spotlight x={960} y={-200} floorY={1000} w={1100} o={0.8} id="nrs" />
              {Array.from({length: 8}, (_, i) => <circle key={i} cx={400 + i * 160 + Math.sin(t + i) * 30} cy={250 + Math.sin(t * 0.7 + i * 2) * 40} r={90} fill="#8a8078" opacity={0.12} />)}
              <path d="M 440 860 L 1480 860 L 1560 960 L 360 960 Z" fill="#2f5a3e" stroke={OUT} strokeWidth={8} />
              <rect x={360} y={960} width={1200} height={60} fill="#5a3a24" stroke={OUT} strokeWidth={8} />
              <P who="mp1" expr="worried" x={560} y={940} s={0.7} t={t} seed={1} armR={150 + scratch(1)} armL={10} />
              <P who="mp2" expr="annoyed" x={960} y={900} s={0.66} t={t} seed={2} armL={150 + scratch(2)} armR={20} />
              <P who="mp3" expr="sad" x={1360} y={940} s={0.7} t={t} seed={3} armL={10} armR={140 + scratch(3)} />
              {/* la scatola vuota delle ragioni */}
              <g transform={`translate(960 860) scale(${box})`}>
                <rect x={-150} y={-160} width={300} height={160} fill="#c8965e" stroke={OUT} strokeWidth={8} />
                <path d="M -150 -160 L -190 -230 L 110 -230 L 150 -160 Z" fill="#b8844e" stroke={OUT} strokeWidth={7} />
                <text x={0} y={-60} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={34} fill="#3a2416">REASONS</text>
                <text x={0} y={-22} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={26} fill="#3a2416">FOR WAR</text>
                <text x={120} y={-170} fontFamily={FONT_HAND} fontWeight={700} fontSize={64} fill="#b3261e" opacity={ramp(t, C.reason1 + 0.3, C.reason1 + 0.6)}>?</text>
              </g>
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "SO JENKINS WAS CALLED BEFORE PARLIAMENT… HE SHOWED THEM HIS PRESERVED EAR." */
const mpBenches = (t: number, mood: (i: number) => 'neutral' | 'surprised' | 'angry' | 'excited' | 'worried', stand = 0, wigOff = 0) => {
  const who = (i: number) => (['mp1', 'mp2', 'mp3'] as const)[i % 3];
  const row = (x0: number, x1: number, y0: number, y1: number, s0: number, s1: number, n: number, seed: number) => (
    <MPRow
      x0={x0} x1={x1} y0={y0} y1={y1} s0={s0} s1={s1} n={n}
      render={(i, x, y, s) => {
        const st = clamp(stand * 3 - (i % 3) * 0.3);
        const jump = st > 0 ? Math.abs(Math.sin(t * 7 + i + seed)) * 30 * st : 0;
        return (
          <g>
            <P who={who(i + seed)} expr={mood(i + seed)} x={x} y={y - st * 120 * s - jump} s={s} t={t} seed={i + seed} armL={st > 0 ? 140 + Math.sin(t * 9 + i) * 20 : 10} armR={st > 0 ? 120 + Math.cos(t * 8 + i) * 20 : 10} shadow={false} />
            {/* parrucche che volano via */}
            {wigOff > 0 && (i + seed) % 2 === 0 && (
              <g transform={`translate(${x + Math.sin(i * 3) * 120 * wigOff} ${y - st * 120 * s - jump - 640 * s - wigOff * 380}) rotate(${wigOff * 400 * (i % 2 ? 1 : -1)}) scale(${s})`}>
                <path d="M -166 -14 C -180 -168 -76 -198 0 -196 C 76 -198 180 -168 166 -14 C 150 -100 100 -128 0 -126 C -100 -128 -150 -100 -166 -14 Z" fill="#efebe3" stroke={OUT} strokeWidth={9} />
              </g>
            )}
          </g>
        );
      }}
    />
  );
  return {
    benchL: <g>{row(-560, 520, 760, 790, 0.62, 0.42, 6, 0)}{row(-640, 520, 930, 900, 0.72, 0.5, 6, 3)}</g>,
    benchR: <g>{row(2480, 1400, 760, 790, 0.62, 0.42, 6, 1)}{row(2560, 1400, 930, 900, 0.72, 0.5, 6, 4)}</g>,
  };
};

export const CommonsScene: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.commons, {x: 960, y: 520, z: 0.92, r: 0}],
      [C.showed - 0.3, {x: 960, y: 560, z: 1.0, r: 0}, 'sine.inOut'],
      [C.preserved, {x: 960, y: 520, z: 1.35, r: 0}, 'power3.inOut'],
      [S.uproar, {x: 960, y: 510, z: 1.42, r: 0}],
    ]);
  const walkK = ramp(t, S.commons + 0.2, C.accounts, 'none');
  const jx = mix(260, 900, walkK);
  const walking = walkK > 0 && walkK < 1;
  const raise = spring(t, C.showed + 0.1, 0.6);
  const [hx, hy] = handPos(jx, 1060, 0.62, 1, mix(20, 150, raise));
  const gasp = t > C.preserved - 0.1;
  const {benchL, benchR} = mpBenches(t, (i) => (gasp ? (i % 2 ? 'surprised' : 'worried') : 'neutral'));
  return (
    <Shot16
      id="commons"
      t={t}
      camFn={camFn}
      bg="#4a3020"
      hand={0.4}
      layers={[
        {
          depth: 1,
          node: (
            <Commons
              t={t}
              light={raise}
              benchL={benchL}
              benchR={benchR}
              mid={
                <g>
                  {raise > 0 && <circle cx={hx} cy={hy - 160} r={300 * raise} fill="#fff1c0" opacity={0.25 * raise} />}
                  <Jenkins x={jx} y={1060} s={0.62} t={t} expr={raise > 0.5 ? 'smug' : 'neutral'} seed={3} side={walking ? 1 : undefined} walk={walking ? stepPhase(t - S.commons, 1.6) : undefined} armR={walking ? 0 : mix(20, 150, raise)} armL={10} ear={0} bandage={1} />
                  <EarJar x={hx + 10} y={hy + 40} s={0.42} t={t} glow={raise} label="" />
                </g>
              }
            />
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "PARLIAMENT EXPLODED." */
export const Uproar: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.uproar, {x: 960, y: 560, z: 1.0, r: -1}], [S.newspapers, {x: 960, y: 540, z: 0.95, r: 1}, 'sine.inOut']]);
  const st = ramp(t, C.exploded - 0.05, C.exploded + 0.3, 'back.out(2)');
  const {benchL, benchR} = mpBenches(t, (i) => (i % 3 === 0 ? 'angry' : i % 3 === 1 ? 'excited' : 'angry'), st, ramp(t, C.exploded + 0.1, S.newspapers + 0.3));
  const r = rand(12);
  return (
    <Shot16
      id="uproar"
      t={t}
      camFn={camFn}
      bg="#4a3020"
      hand={1.6}
      layers={[
        {
          depth: 1,
          node: (
            <Commons
              t={t}
              benchL={benchL}
              benchR={benchR}
              mid={
                <g>
                  <Jenkins x={900} y={1060} s={0.62} t={t} expr="happy" seed={3} armR={150} ear={0} bandage={1} />
                  {/* fogli lanciati in aria */}
                  {Array.from({length: 18}, (_, i) => {
                    const k = ramp(t, C.exploded + r() * 0.4, C.exploded + 1.6);
                    const x = r() * 1920;
                    const y = 900 - k * (500 + r() * 400) + k * k * 300;
                    return <rect key={i} x={x} y={y} width={60} height={80} fill="#f3ead2" stroke={OUT} strokeWidth={4} transform={`rotate(${k * 720 * (r() - 0.5)} ${x + 30} ${y + 40})`} opacity={k > 0 ? 1 : 0} />;
                  })}
                </g>
              }
            />
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "NEWSPAPERS WENT WILD." */
export const Newspapers: React.FC<{t: number}> = ({t}) => {
  const papers = [
    {h: 'OUTRAGE!', at: S.newspapers + 0.05, x: 520, y: 520, r: -12},
    {h: 'THE EAR!', at: S.newspapers + 0.4, x: 1420, y: 500, r: 10},
    {h: 'WAR?!', at: S.newspapers + 0.8, x: 960, y: 560, r: -3},
  ];
  return (
    <Shot16
      id="news"
      t={t}
      camFn={() => ({x: 960, y: 540, z: 1.0})}
      bg="#2a1e18"
      hand={0.4}
      layers={[
        {
          depth: 1,
          node: (
            <g>
              <rect x={-800} y={-600} width={3600} height={2400} fill="#3a2a22" />
              <g transform={`translate(960 540) rotate(${t * 40})`}>
                {Array.from({length: 16}, (_, i) => <path key={i} d={`M 0 0 L ${Math.cos((i / 16) * Math.PI * 2) * 1600} ${Math.sin((i / 16) * Math.PI * 2) * 1600} L ${Math.cos((i / 16 + 0.03) * Math.PI * 2) * 1600} ${Math.sin((i / 16 + 0.03) * Math.PI * 2) * 1600} Z`} fill="#fff1c4" opacity={0.06} />)}
              </g>
              {papers.map((p, i) => {
                const k = ramp(t, p.at, p.at + 0.45, 'power3.out');
                if (k <= 0) return null;
                const spin = (1 - k) * 720;
                return (
                  <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${p.r + spin}) scale(${0.1 + k * 0.9})`}>
                    <Gazette headline={p.h} w={520} h={680}>
                      <g transform="translate(150 190) scale(0.45)">
                        <Ear x={0} y={-200} s={2.2} />
                      </g>
                    </Gazette>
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

/* ---------------------------------------------------------------- "AND IN 1739, BRITAIN DECLARED WAR ON SPAIN." */
export const Declare: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.declare, {x: 960, y: 540, z: 1.0, r: 0}],
      [C.declared - 0.1, {x: 960, y: 640, z: 1.25, r: 0}, 'sine.inOut'],
      [S.earFlag, {x: 960, y: 650, z: 1.3, r: 0}],
    ]);
  const write = ramp(t, S.declare + 0.4, C.declared - 0.1);
  const stamp = ramp(t, C.declared - 0.05, C.declared + 0.12);
  return (
    <Shot16
      id="declare"
      t={t}
      camFn={camFn}
      bg="#6a1a1e"
      layers={[
        {
          depth: 1,
          node: (
            <RoyalRoom t={t}>
              <P who="george2" expr={stamp > 0 ? 'angry' : 'smug'} x={960} y={900} s={0.66} t={t} seed={9} armR={mix(20, 70, write)} armL={stamp > 0 ? 110 : 10} />
              <g transform="translate(960 900)">
                <path d="M -360 -10 L 360 -10 L 400 60 L -400 60 Z" fill="#5a3a24" stroke={OUT} strokeWidth={8} />
                <g transform="translate(0 -60) rotate(-2)">
                  <Paper x={0} y={0} w={420} h={300} rot={0} lines={[]} title="DECLARATION" />
                  <text x={0} y={-30} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize={40} fill="#1f3a7a" opacity={write}>War on Spain</text>
                  <text x={60} y={40} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize={34} fill="#1f3a7a" opacity={ramp(write, 0.6, 1)}>George R.</text>
                  <Stamp text="WAR" x={-60} y={60} p={stamp} size={110} rot={-12} />
                </g>
                <text x={-470} y={-360} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={90} fill="#e2b84a" stroke={OUT} strokeWidth={8} paintOrder="stroke" opacity={ramp(t, C.y1739 - 0.1, C.y1739 + 0.3)}>1739</text>
              </g>
            </RoyalRoom>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "A WAR NAMED AFTER A BODY PART." */
export const EarFlag: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.earFlag, {x: 900, y: 540, z: 0.95}], [S.seaBattle, {x: 1200, y: 520, z: 1.08}, 'sine.inOut']]);
  const tl = t - S.earFlag;
  return (
    <Shot16
      id="earflag"
      t={t}
      camFn={camFn}
      bg="#9fc4d6"
      layers={[
        {depth: 0.2, node: <SeaSky id="ef" t={t} horizon={700} tone="day" sun={[1500, 200]} clouds={6} x0={-900} w={3800} />},
        {depth: 0.5, node: <path d="M -900 700 Q 400 640 1200 690 Q 2000 640 2900 700 L 2900 1400 L -900 1400 Z" fill="#7aa452" />},
        {
          depth: 1,
          node: (
            <g>
              <rect x={-900} y={880} width={3800} height={600} fill="#8fb25a" />
              {Array.from({length: 7}, (_, i) => {
                const x = -200 + i * 190 + stepX(tl, 1.8, 0.5);
                return <P key={i} who="marine" expr={i % 2 ? 'angry' : 'smug'} x={x} y={1000} s={0.5} t={t} seed={i} side={1} walk={stepPhase(tl, 1.8) + i * 0.4} />;
              })}
              <g transform={`translate(${1000 + stepX(tl, 1.8, 0.5)} ${330 + Math.abs(Math.sin(stepPhase(tl, 1.8))) * 8})`}>
                <EarBanner t={t} unfurl={ramp(t, C.bodyPart - 0.4, C.bodyPart + 0.1)} />
              </g>
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "IT DRAGGED ON FOR YEARS, SHIPS SANK, THOUSANDS DIED," */
export const SeaBattle: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.seaBattle, {x: 900, y: 540, z: 1.0}], [S.meltMap, {x: 1060, y: 560, z: 1.12}, 'sine.inOut']]);
  const fireB = [S.seaBattle + 0.3, S.seaBattle + 0.9, C.shipsSank - 0.4, C.thousandsDied, C.thousandsDied + 0.6];
  const fireS = [S.seaBattle + 0.6, S.seaBattle + 1.3, C.shipsSank - 0.1, C.thousandsDied + 0.3];
  const sink = ramp(t, C.shipsSank, S.meltMap + 0.3, 'power1.in');
  return (
    <Shot16
      id="seabattle"
      t={t}
      camFn={camFn}
      bg="#2b2f55"
      layers={[
        {depth: 0.12, node: <SeaSky id="sb" t={t} horizon={600} tone="dusk" sun={[960, 560]} clouds={6} x0={-900} w={3800} />},
        {
          depth: 0.7,
          node: (
            <g>
              <Sea id="sbs" t={t} horizon={600} x0={-900} w={3800} y1={1200} tone="dusk" />
              <g transform="translate(420 760) scale(0.5)"><SailShip t={t} seed={1} flag="redEnsign" ports={6} open={1} fire={fireB} /></g>
              <g transform="translate(1500 740) scale(-0.46 0.46)"><SailShip t={t} seed={5} flag="spain" hull="#5a2a22" band="#d4a84a" ports={6} open={1} fire={fireS} sink={sink} /></g>
              <g transform="translate(980 700) scale(0.26)"><SailShip t={t} seed={7} flag="spain" hull="#5a2a22" ports={5} open={1} fire={[S.seaBattle + 1.1, C.thousandsDied + 0.2]} /></g>
              {[0, 1, 2].map((i) => <g key={i} opacity={0.6}><Puff x={500 + i * 420} y={600} t={t} at={S.seaBattle + i * 0.9} s={1.1} dark /></g>)}
            </g>
          ),
        },
        {depth: 1.15, node: <Sea id="sbf" t={t} horizon={1020} x0={-900} w={3800} y1={1300} tone="dusk" />},
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "…AND IN THE END IT MELTED INTO AN EVEN BIGGER EUROPEAN WAR." */
export const MeltMap: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.meltMap, {x: 960, y: 540, z: 1.12}], [S.nobodyWon, {x: 960, y: 540, z: 0.98}, 'sine.inOut']]);
  const M = {x: 260, y: 90, w: 1400, h: 900};
  const toW = (lon: number, lat: number) => {
    const [u, v] = mapXY(lon, lat);
    return [M.x + M.w * 0.04 + u * ((M.w * 0.92) / 1000), M.y + M.h * 0.08 + v * ((M.h * 0.88) / 1000)];
  };
  const spread = ramp(t, C.inTheEnd + 0.2, C.europeanWar + 0.9, 'power2.in');
  const [cx, cy] = toW(14, 49);
  return (
    <Shot16
      id="meltmap"
      t={t}
      camFn={camFn}
      bg="#3a2a1e"
      layers={[
        {depth: 0.85, node: <rect x={-800} y={-600} width={3600} height={2400} fill="#4a3424" />},
        {
          depth: 1,
          node: (
            <g>
              <g transform={`translate(${M.x} ${M.y})`}>
                <EuropeMap w={M.w} h={M.h} label="EUROPE" />
              </g>
              <path d={inkPath(mix(10, 520, spread), cx, cy, t)} fill="#b3261e" opacity={0.42} />
              {spread > 0.1 && (
                <g transform={`translate(${cx} ${cy + 200}) rotate(-4)`} opacity={ramp(spread, 0.3, 0.7)}>
                  <rect x={-330} y={-50} width={660} height={100} rx={10} fill="#f3ead2" stroke={OUT} strokeWidth={5} />
                  <text x={0} y={-4} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={36} fill="#7a1d15">WAR OF THE AUSTRIAN</text>
                  <text x={0} y={36} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={36} fill="#7a1d15">SUCCESSION · 1740–48</text>
                </g>
              )}
              {/* il piccolo orecchio in un angolo, ormai dimenticato */}
              <g transform="translate(400 860)">
                <Ear s={0.8 * (1 - spread * 0.6)} rot={-20} />
              </g>
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "NOBODY REALLY WON." */
export const NobodyWon: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) => camAt(tt, [[S.nobodyWon, {x: 960, y: 540, z: 1.05}], [S.earGone, {x: 960, y: 520, z: 1.15}, 'sine.inOut']]);
  const shrug = Math.max(0, Math.sin(Math.min(1, (t - S.nobodyWon - 0.3) / 0.5) * Math.PI));
  return (
    <Shot16
      id="nobodywon"
      t={t}
      camFn={camFn}
      bg="#8a9aa6"
      layers={[
        {depth: 0.2, node: <SeaSky id="nw" t={t} horizon={640} tone="grey" sun={[1500, 240]} clouds={5} x0={-900} w={3800} />},
        {depth: 0.6, node: <Sea id="nws" t={t} horizon={640} x0={-900} w={3800} y1={1100} tone="grey" />},
        {
          depth: 1,
          node: (
            <g>
              <path d="M -900 900 Q 960 840 2900 900 L 2900 1400 L -900 1400 Z" fill="#c9b48a" />
              <g transform="translate(960 420)"><ScoreBoard left="BRITAIN" right="SPAIN" a="0" b="0" p={ramp(t, S.nobodyWon + 0.1, S.nobodyWon + 0.5)} /></g>
              <Barrel x={560} y={1000} s={0.8} />
              <Barrel x={1360} y={1000} s={0.8} />
              <P who="marine" expr="sad" x={560} y={860} s={0.55} t={t} seed={1} armL={20 + shrug * 70} armR={20 + shrug * 70} />
              <P who="fandino" expr="sad" x={1360} y={860} s={0.55} t={t} seed={2} armL={20 + shrug * 70} armR={20 + shrug * 70} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "AND THE EAR? NOBODY KNOWS WHERE IT ENDED UP." */
export const EarGone: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.earGone, {x: 500, y: 520, z: 1.2}],
      [C.nobodyKnows, {x: 1250, y: 520, z: 1.25}, 'power2.inOut'],
      [S.sillier, {x: 1300, y: 520, z: 1.4}, 'sine.inOut'],
    ]);
  const mag = ramp(t, C.nobodyKnows, S.sillier);
  return (
    <Shot16
      id="eargone"
      t={t}
      camFn={camFn}
      bg="#2a221c"
      layers={[
        {depth: 0.9, node: <rect x={-800} y={-600} width={3600} height={2400} fill="#2e2620" />},
        {
          depth: 1,
          node: (
            <g>
              <ArchiveShelf x={-200} y={120} w={2400} rows={4} seed={5} />
              {/* il posto vuoto: il segno nella polvere e il cartellino col punto di domanda */}
              <g transform="translate(1250 560)">
                <ellipse cx={0} cy={0} rx={110} ry={22} fill="#1a1410" opacity={0.6} />
                <ellipse cx={0} cy={0} rx={110} ry={22} fill="none" stroke="#8a7e6a" strokeWidth={6} strokeDasharray="10 8" />
                <g transform="translate(0 60) rotate(4)">
                  <rect x={-130} y={-30} width={260} height={70} rx={6} fill="#f3ead2" stroke={OUT} strokeWidth={5} />
                  <text x={0} y={14} textAnchor="middle" fontFamily="Special Elite, monospace" fontSize={26} fill="#3a2416">EAR — JENKINS</text>
                </g>
                <text x={150} y={-40} fontFamily={FONT_HAND} fontWeight={700} fontSize={120} fill="#f2c14e" opacity={ramp(t, C.nobodyKnows + 0.2, C.nobodyKnows + 0.6)}>?</text>
              </g>
              <g transform={`translate(${1150 + Math.sin(mag * 6) * 120} ${540 + Math.cos(mag * 5) * 40})`}>
                <Magnifier x={0} y={0} s={1.2} />
              </g>
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "AT LEAST JENKINS' WAR HAD A REASON. OUR NEXT WAR… EVEN SILLIER. OR DID IT?" */
export const Sillier: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.sillier, {x: 900, y: 520, z: 1.1}],
      [C.ourNext, {x: 1000, y: 500, z: 1.0}, 'sine.inOut'],
      [C.orDidIt, {x: 1080, y: 470, z: 1.3}, 'power2.inOut'],
      [S.rank5, {x: 1100, y: 460, z: 1.36}],
    ]);
  const lower = spring(t, C.sillier - 0.2, 0.7);
  const swing = Math.sin((t - C.sillier) * 4) * 14 * Math.exp(-Math.max(0, t - C.sillier) * 0.5);
  const proud = t > C.hadReason;
  const sly = t > C.orDidIt - 0.1;
  return (
    <Shot16
      id="sillier"
      t={t}
      camFn={camFn}
      bg="#2a1416"
      hand={0.4}
      layers={[
        {depth: 0.8, node: <rect x={-800} y={-600} width={3600} height={2400} fill="#3a1a1e" />},
        {depth: 0.9, node: <Spotlight x={760} y={-200} floorY={1000} w={800} o={0.8} id="sl1" />},
        {depth: 0.9, node: <Spotlight x={1360} y={-200} floorY={1000} w={700} o={lower} id="sl2" />},
        {
          depth: 1,
          node: (
            <g>
              <rect x={-800} y={1000} width={3600} height={600} fill="#2a1012" />
              <Jenkins x={760} y={1010} s={0.72} t={t} expr={sly ? 'sly' : proud ? 'smug' : 'neutral'} seed={3} armR={proud ? 70 : 20} armL={10} ear={0} bandage={1} look={sly ? 1 : lower > 0.5 ? 0.8 : 0} />
              <EarJar x={handPos(760, 1010, 0.72, 1, 70)[0] + 70} y={handPos(760, 1010, 0.72, 1, 70)[1] + 120} s={0.45} t={t} label="" />
              <g transform={`translate(1360 ${mix(-500, 560, lower)})`}>
                <WoodBucket x={0} y={0} s={1.3} rot={swing} rope={900} />
              </g>
            </g>
          ),
        },
      ]}
    />
  );
};

export const _j = {Flash, stepPhase, Puff};
