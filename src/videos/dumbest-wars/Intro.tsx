import React from 'react';
import {Pig} from '../../lib/Animals';
import {OUT} from '../../lib/Character';
import {FONT_PRINT, FONT_TITLE} from '../../lib/fonts';
import {Spotlight} from '../../lib/propsWW2';
import {EuropeMap, mapXY} from '../../lib/propsMedieval';
import {BigClock, EarJar, Plaque, Rosette, WoodBucket} from '../../lib/propsDumb';
import {camAt, clamp, mix, rand, ramp} from '../../lib/kit';
import {Rabbit2} from '../../lib/Rabbit';
import {Meadow, MeadowSky} from '../../lib/setsHunt1807';
import {Sea, SeaSky, SailShip, ShipDeck, Spyglass, WavingFlag} from '../../lib/setsSea';
import {Cabin, IslandGround, PotatoPatch, RailFence, FirHills, Mountains} from '../../lib/setsSanJuan';
import {stepPhase, stepX} from '../../lib/Character';
import {Emu} from '../../lib/Emu';
import {C, S} from './cues';
import {P, Shot16, lip, spring} from './kit';
import {MuseumWall, PAINT_X, VelvetRope, paintLive} from './museum';
import {sanJuanBay} from './sets';

/* =====================================================================
 * APERTURA (0:00–0:33): due marine pronte a spararsi… per un maiale; il museo delle guerre stupide; il titolo;
 * Napoleone (il numero uno); "But first, let's start with an ear".
 * ===================================================================== */

/* ---------------------------------------------------------------- "TWO NAVIES ARE READY TO KILL EACH OTHER. HUNDREDS OF SOLDIERS." */
export const PigBay: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [0, {x: 760, y: 600, z: 1.22, r: -1.5}],
      [C.hundreds - 0.2, {x: 900, y: 590, z: 1.08, r: 0}, 'sine.inOut'],
      [S.cannons, {x: 1000, y: 580, z: 1.12, r: 0.6}, 'sine.inOut'],
    ]);
  const open = (ship: number, i: number) => ramp(t, C.kill + 0.05 + ship * 0.12 + i * 0.06, C.kill + 0.35 + ship * 0.12 + i * 0.06, 'back.out(2)');
  const pigX = 520 + stepX(t, 1.1, 0.5) * 0.55;
  return (
    <Shot16
      id="pigbay"
      t={t}
      camFn={camFn}
      bg="#7fb2d6"
      hand={0.5}
      layers={sanJuanBay({
        t,
        ports: open,
        heads: ramp(t, C.hundreds - 0.1, C.hundreds + 0.9),
        marines: ramp(t, C.hundreds, C.hundreds + 0.8),
        pigX,
        pigPhase: t * 2.2,
        front: (
          <g>
            {Array.from({length: 26}, (_, i) => {
              const x = -200 + i * 95;
              const sw = Math.sin(t * 2 + i) * 6;
              return <path key={i} d={`M ${x} 1160 q ${sw} -110 ${10 + sw} -150 M ${x + 20} 1160 q ${sw + 8} -90 ${30 + sw} -120`} stroke="#8a7e40" strokeWidth={10} fill="none" strokeLinecap="round" />;
            })}
          </g>
        ),
      })}
    />
  );
};

/* ---------------------------------------------------------------- "SEVENTY CANNONS." */
export const Cannons: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.cannons, {x: 760, y: 660, z: 1.45, r: 1}],
      [S.admiral + 0.3, {x: 1180, y: 650, z: 1.52, r: -1}, 'sine.inOut'],
    ]);
  const portK = (i: number) => ramp(t, S.cannons + 0.12 + i * 0.13, S.cannons + 0.3 + i * 0.13, 'back.out(2.4)');
  return (
    <Shot16
      id="cannons"
      t={t}
      camFn={camFn}
      bg="#7fb2d6"
      hand={0.6}
      layers={[
        {depth: 0.2, node: <SeaSky id="cn" t={t} horizon={520} tone="day" sun={[1600, 200]} clouds={5} x0={-900} w={3800} />},
        {depth: 0.5, node: <g><Sea id="cns" t={t} horizon={520} x0={-900} w={3800} y1={1200} /><g transform="translate(1700 560) scale(0.3)"><SailShip t={t} seed={3} flag="whiteEnsign" hull="#2f2a2e" band="#e8e2d2" ports={7} open={1} /></g></g>},
        {
          depth: 1,
          node: (
            <g transform="translate(960 920) scale(1.55)">
              <SailShip t={t} seed={1} flag="whiteEnsign" hull="#2f2a2e" band="#e8e2d2" ports={8} portK={portK} rock={0.5} />
            </g>
          ),
        },
        {depth: 1.2, node: <Sea id="cnf" t={t} horizon={1020} x0={-900} w={3800} y1={1400} />},
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "AND THE BRITISH ADMIRAL LOOKS AT ALL OF IT… AND SAYS NO." */
export const Admiral: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.admiral, {x: 1060, y: 560, z: 1.0, r: -1}],
      [C.saysNo - 0.1, {x: 1120, y: 520, z: 1.12, r: 0}, 'sine.inOut'],
      [C.no0 + 0.2, {x: 1200, y: 470, z: 1.38, r: 1}, 'power3.out'],
      [S.pigReveal, {x: 1210, y: 466, z: 1.42, r: 1}],
    ]);
  const lower = spring(t, C.saysNo - 0.05, 0.5);
  const look = ramp(t, S.admiral, C.looksAt + 0.6);
  const shake = t > C.no0 - 0.05 ? Math.sin((t - C.no0) * 22) * 7 * Math.exp(-(t - C.no0) * 2.2) : 0;
  const expr = t < C.saysNo ? 'neutral' : 'annoyed';
  return (
    <Shot16
      id="admiral"
      t={t}
      camFn={camFn}
      bg="#7fb2d6"
      hand={0.6}
      layers={[
        {depth: 0.15, node: <SeaSky id="ad" t={t} horizon={500} tone="day" sun={[300, 160]} clouds={5} x0={-900} w={3800} />},
        {depth: 0.35, node: <g><Mountains x0={-900} w={3800} y={500} s={0.7} /><FirHills x0={-900} w={3800} y={490} t={t} tone={2} s={0.5} /></g>},
        {depth: 0.5, node: <Sea id="ads" t={t} horizon={510} x0={-900} w={3800} y1={1100} />},
        {
          depth: 1,
          node: (
            <ShipDeck t={t} horizon={560} floorY={1010} mastX={420} rock={0.6}>
              <P who="marine" expr={t < C.saysNo ? 'excited' : 'surprised'} x={720} y={1000} s={0.62} t={t} seed={4} armR={t < C.saysNo ? 120 : 30} />
              <g>
                <P who="baynes" expr={expr} x={1260} y={1020} s={0.72} t={t} seed={2} tilt={shake} armL={mix(150, 10, lower)} armR={8} mouthOpen={lip(t, C.no0 - 0.02, C.no0 + 0.45)} look={-0.7 * (1 - lower)} />
                {lower < 0.9 && (
                  <g transform={`translate(${1260 - 0.72 * 70} ${1020 - 0.72 * 615 + lower * 260})`}>
                    <Spyglass x={0} y={0} rot={180 + lower * 70} ext={0.6 + look * 0.4} s={0.72} />
                  </g>
                )}
              </g>
            </ShipDeck>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "BECAUSE THIS WAR IS ABOUT A PIG." */
export const PigReveal: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.pigReveal, {x: 900, y: 640, z: 1.0, r: 0}],
      [C.pig0, {x: 980, y: 700, z: 1.3, r: 0}, 'sine.inOut'],
      [C.pig0 + 0.35, {x: 1010, y: 720, z: 1.55, r: 1}, 'power3.out'],
      [S.gallery, {x: 1020, y: 720, z: 1.6, r: 1}],
    ]);
  const pop = spring(t, C.pig0 - 0.05, 0.4);
  const hop = Math.max(0, Math.sin(Math.min(1, (t - C.pig0 + 0.05) / 0.3) * Math.PI)) * (t > C.pig0 - 0.05 ? 40 : 0);
  return (
    <Shot16
      id="pigrev"
      t={t}
      camFn={camFn}
      bg="#9cc2d6"
      layers={[
        {depth: 0.15, node: <SeaSky id="pr" t={t} horizon={560} tone="day" sun={[1500, 200]} clouds={5} x0={-900} w={3800} />},
        {depth: 0.35, node: <g><Mountains x0={-900} w={3800} y={560} s={0.8} /><FirHills x0={-900} w={3800} y={540} t={t} tone={1} seed={6} s={0.7} /></g>},
        {
          depth: 0.8,
          node: (
            <g>
              <IslandGround x0={-800} w={3600} y0={620} y1={1400} t={t} tone="green" />
              <Cabin x={300} y={760} s={0.55} t={t} />
              <RailFence x0={-400} x1={2600} y={790} s={0.6} />
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <PotatoPatch x={960} y={820} w={1900} rows={4} t={t} dug={0.35} />
              <g transform={`translate(960 ${1050 - hop}) scale(${0.9 * (1 + pop * 0.05)} ${0.9 * (1 - pop * 0.03 + Math.min(0, Math.sin((t - C.pig0) * 20)) * 0.02)})`}>
                <Pig fur="black" expr={t > C.pig0 - 0.05 ? 'happy' : 'neutral'} chew={t < C.pig0 - 0.05 ? 1 : 0.3} t={t} look={t > C.pig0 ? 1 : 0} />
                {/* patata in bocca */}
                <ellipse cx={262} cy={-150} rx={30} ry={22} fill="#c9a46a" stroke={OUT} strokeWidth={6} transform="rotate(-15 262 -150)" />
              </g>
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- IL MUSEO: "HISTORY IS FULL OF WARS THAT MAKE NO SENSE…" */
export const Gallery: React.FC<{t: number}> = ({t}) => {
  const P0 = {y: 470, z: 1.35};
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.gallery, {x: 1900, y: 380, z: 0.42, r: 0}],
      [C.bucket0 - 0.25, {x: 2300, y: 400, z: 0.46, r: 0}, 'sine.inOut'],
      [C.bucket0 + 0.25, {x: PAINT_X[1], y: P0.y, z: P0.z, r: -1}, 'power3.inOut'],
      [C.thirtyEight0 - 0.2, {x: PAINT_X[1] + 30, y: P0.y, z: P0.z * 1.04, r: -1}],
      [C.thirtyEight0 + 0.3, {x: PAINT_X[2], y: P0.y, z: P0.z, r: 1}, 'power3.inOut'],
      [C.army0 - 0.2, {x: PAINT_X[2] + 30, y: P0.y, z: P0.z * 1.04, r: 1}],
      [C.army0 + 0.35, {x: PAINT_X[4], y: P0.y - 20, z: P0.z * 0.95, r: 0}, 'power3.inOut'],
      [C.birds0 + 0.2, {x: PAINT_X[4] + 160, y: P0.y - 60, z: P0.z * 1.05, r: 0}, 'power2.out'],
      [S.title, {x: PAINT_X[4] + 180, y: P0.y - 70, z: P0.z * 1.08, r: 0}],
    ]);
  const live = [0, paintLive(t, C.bucket0), paintLive(t, C.thirtyEight0), 0, paintLive(t, C.army0), 0];
  const clockM = mix(0, 38, ramp(t, C.minutes0 - 0.2, C.minutes0 + 0.8, 'power2.inOut'));
  return (
    <Shot16
      id="gallery"
      t={t}
      camFn={camFn}
      bg="#6a1f22"
      hand={0.4}
      layers={[
        {depth: 1, node: <MuseumWall t={t} live={live} light={live} poke={spring(t, C.birds0 - 0.1, 0.5)} clockM={clockM} />},
        {depth: 1.18, node: <VelvetRope x0={-800} x1={6400} y={1240} t={t} />},
      ]}
    />
  );
};

/* ---------------------------------------------------------------- TITOLO: "THESE ARE THE SIX DUMBEST WARS IN HISTORY." */
const ICONS = (t: number, k: number) => {
  const items: React.ReactNode[] = [
    <EarJar key="e" x={0} y={60} s={0.32} t={t} label="" />,
    <WoodBucket key="b" x={0} y={0} s={0.42} rot={Math.sin(t * 3) * 10} />,
    <BigClock key="c" x={0} y={-10} r={52} h={9} m={38} />,
    <g key="p" transform="translate(-40 60) scale(0.3)"><Pig fur="black" expr="happy" t={t} /></g>,
    <g key="m" transform="translate(-10 90) scale(0.2)"><Emu t={t} expr="smug" seed={2} shadow={false} /></g>,
    <g key="r" transform="translate(0 70)"><Rabbit2 x={0} y={0} s={0.24} t={t} view="front" expr="happy" fur="white" seed={2} shadow={false} /></g>,
  ];
  return items.map((it, i) => {
    const p = spring(t, k + i * 0.09, 0.45);
    const x = -625 + i * 250;
    const bob = Math.sin(t * 3 + i) * 8;
    return (
      <g key={i} transform={`translate(${x} ${300 + bob}) scale(${p * 0.82})`}>
        <circle r={95} fill="#2a1416" stroke="#c9a24a" strokeWidth={8} />
        {it}
      </g>
    );
  });
};

export const Title: React.FC<{t: number}> = ({t}) => {
  const six = ramp(t, C.six0 - 0.08, C.six0 + 0.6);
  const words = spring(t, C.dumbest0 - 0.05, 0.4);
  const hist = spring(t, C.dumbest0 + 0.55, 0.4);
  const camFn = (tt: number) => camAt(tt, [[S.title, {x: 960, y: 540, z: 1.0}], [S.napProud, {x: 960, y: 540, z: 1.08}, 'sine.inOut']]);
  return (
    <Shot16
      id="title"
      t={t}
      camFn={camFn}
      bg="#4a1416"
      hand={0.3}
      layers={[
        {
          depth: 0.8,
          node: (
            <g>
              <rect x={-800} y={-600} width={3600} height={2400} fill="#5a1a1e" />
              {Array.from({length: 26}, (_, i) => <path key={i} d={`M ${-800 + i * 150} -600 Q ${-760 + i * 150} 540 ${-800 + i * 150} 1700`} stroke={i % 2 ? '#4a1216' : '#6e2226'} strokeWidth={60} fill="none" opacity={0.7} />)}
            </g>
          ),
        },
        {depth: 0.9, node: <Spotlight x={960} y={-300} floorY={1100} w={1300} o={0.9} id="tsp" />},
        {
          depth: 1,
          node: (
            <g transform="translate(960 520)">
              <text x={0} y={-330} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={64} fill="#e8d9b0" letterSpacing={18} opacity={ramp(t, S.title + 0.1, S.title + 0.4)}>THE</text>
              <g transform="translate(-520 -20)">
                <g transform={`rotate(${-8 + (1 - ramp(six, 0, 1)) * -30})`}>
                  <text x={0} y={0} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={560} fill="#000" opacity={0.3 * six} transform="translate(16 20)">6</text>
                  <text x={0} y={0} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={560 * (1 + (1 - ramp(six, 0, 1, 'elastic.out(1,0.45)')) * 1.5)} fill="#f2c14e" stroke={OUT} strokeWidth={22} paintOrder="stroke" opacity={clamp(six * 5)}>6</text>
                </g>
              </g>
              <g transform={`translate(150 -120) scale(${words})`}>
                <text x={0} y={0} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={190} fill="#fbf6ea" stroke={OUT} strokeWidth={18} paintOrder="stroke">DUMBEST</text>
                <text x={0} y={180} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={190} fill="#00eaff" stroke={OUT} strokeWidth={18} paintOrder="stroke">WARS</text>
              </g>
              <g transform={`translate(150 170) scale(${hist})`}>
                <rect x={-250} y={-58} width={500} height={84} rx={14} fill="#c0392b" stroke={OUT} strokeWidth={8} />
                <text x={0} y={8} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={56} fill="#fbf6ea" letterSpacing={10}>IN HISTORY</text>
              </g>
              {ICONS(t, C.dumbest0 + 0.8)}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "AND NUMBER ONE? … NAPOLEON BONAPARTE, THE MAN WHO CONQUERED HALF OF EUROPE…" */
export const NapProud: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.napProud, {x: 980, y: 560, z: 1.12, r: -1}],
      [C.conquered0, {x: 960, y: 540, z: 1.0, r: 0}, 'sine.inOut'],
      [S.napRun, {x: 900, y: 520, z: 1.08, r: 1}, 'sine.inOut'],
    ]);
  const conquer = ramp(t, C.conquered0 + 0.2, C.europe0 + 0.6, 'power2.inOut');
  const ros = spring(t, C.numberOne0 + 0.1, 0.5);
  const [px, py] = mapXY(2.3, 48.9);
  const M = {x: 260, y: 90, w: 1400, h: 900};
  const toW = (lon: number, lat: number) => {
    const [u, v] = mapXY(lon, lat);
    return [M.x + M.w * 0.04 + u * ((M.w * 0.92) / 1000), M.y + M.h * 0.08 + v * ((M.h * 0.88) / 1000)];
  };
  const paris = toW(2.3, 48.9);
  const r = rand(4);
  return (
    <Shot16
      id="napproud"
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
              {/* l'impero che si allarga da Parigi: macchie blu con il bordo frastagliato */}
              <g opacity={0.55}>
                {Array.from({length: 26}, (_, i) => {
                  const a = r() * Math.PI * 2;
                  const d = r() * 330;
                  const k = clamp(conquer * 1.6 - d / 330);
                  return <circle key={i} cx={paris[0] + Math.cos(a) * d * 1.2} cy={paris[1] + Math.sin(a) * d * 0.7} r={110 * k} fill="#2f5aa8" />;
                })}
              </g>
              {px > -1e9 && py > -1e9 && null}
              <g transform={`translate(${paris[0]} ${paris[1]})`}>
                <circle r={16} fill="#c0392b" stroke={OUT} strokeWidth={5} />
              </g>
              <P who="napoleon" expr={t < C.conquered0 ? 'smug' : 'happy'} x={1460} y={1060} s={0.85} t={t} seed={2} armL={t > C.conquered0 ? mix(10, 120, spring(t, C.conquered0, 0.6)) : 10} armR={20} />
              <g transform={`translate(420 260) rotate(${-10 + (1 - ros) * 40})`}>
                <Rosette s={0.9 * ros} text="#1" spin={t * 20} />
              </g>
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "…RAN FOR HIS LIFE." */
export const NapRun: React.FC<{t: number}> = ({t}) => {
  const tl = t - S.napRun;
  const nx = 300 + stepX(tl, 2.6, 0.62) * 1.0;
  const camFn = (tt: number) => {
    const l = tt - S.napRun;
    return {x: 760 + stepX(l, 2.6, 0.62) * 0.8, y: 620, z: 1.05, r: 0};
  };
  return (
    <Shot16
      id="naprun"
      t={t}
      camFn={camFn}
      bg="#e7ab6c"
      layers={[
        {depth: 0.25, node: <MeadowSky t={t} horizon={640} sunX={1300} sunY={360} x0={-900} w={4200} />},
        {
          depth: 1,
          node: (
            <g>
              <Meadow t={t} y0={700} y1={1100} x0={-900} w={4400} rows={4} />
              <P who="napoleon" expr="worried" x={nx} y={1000} s={0.62} t={t} seed={2} side={1} walk={stepPhase(tl, 2.6)} shadow />
              {/* orecchie di coniglio che saltano nell'erba dietro di lui */}
              {Array.from({length: 18}, (_, i) => {
                const rr = rand(i * 7 + 2);
                const ph = tl * 3.4 + rr();
                const air = Math.max(0, Math.sin((ph % 1) * Math.PI * 2));
                const x = nx - 200 - i * 70 - rr() * 60;
                const y = 1010 + rr() * 50 - air * 70;
                return <Rabbit2 key={i} x={x} y={y} s={0.38 + rr() * 0.08} t={t} phase={ph} stride={2} fur={(['white', 'brown', 'grey', 'cream', 'black'] as const)[i % 5]} expr="angry" seed={i} />;
              })}
            </g>
          ),
        },
        {depth: 1.2, node: <Meadow t={t} y0={1080} y1={1300} x0={-900} w={4800} rows={2} hScale={1.5} seed={9} />},
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "BUT FIRST, LET'S START WITH AN EAR." */
export const EarTease: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.earTease, {x: 960, y: 560, z: 1.0}],
      [C.ear0, {x: 960, y: 520, z: 1.25}, 'sine.inOut'],
      [S.rank6, {x: 960, y: 500, z: 1.45}, 'power2.in'],
    ]);
  return (
    <Shot16
      id="eartease"
      t={t}
      camFn={camFn}
      bg="#1a0e10"
      hand={0.3}
      layers={[
        {depth: 0.8, node: <rect x={-800} y={-600} width={3600} height={2400} fill="#2a1216" />},
        {depth: 0.9, node: <Spotlight x={960} y={-200} floorY={1000} w={900} o={ramp(t, S.earTease, S.earTease + 0.6)} id="esp" />},
        {
          depth: 1,
          node: (
            <g>
              <path d="M 680 1000 L 1240 1000 L 1180 760 L 740 760 Z" fill="#5a1a1e" stroke={OUT} strokeWidth={8} />
              <rect x={720} y={700} width={480} height={70} fill="#6e2226" stroke={OUT} strokeWidth={8} />
              <EarJar x={960} y={705} s={1.1} t={t} glow={ramp(t, C.ear0 - 0.2, C.ear0 + 0.3)} />
              {/* campana di vetro */}
              <path d="M 740 700 L 740 300 Q 740 200 960 200 Q 1180 200 1180 300 L 1180 700" fill="#cfe6e4" opacity={0.12} stroke="#e8f4f4" strokeWidth={6} />
              <path d="M 780 320 Q 780 250 860 236" stroke="#ffffff" strokeWidth={12} opacity={0.4} fill="none" strokeLinecap="round" />
              <Plaque x={960} y={870} w={520} text="EXHIBIT No. 6" sub="THE EAR — 1731" />
            </g>
          ),
        },
      ]}
    />
  );
};

export const _unused = {WavingFlag, Sea};
