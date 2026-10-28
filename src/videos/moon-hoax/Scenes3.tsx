import React from 'react';
import {OUT} from '../../lib/Character';
import {FONT_HAND, FONT_TITLE} from '../../lib/fonts';
import {Glow, LightBeam} from '../../lib/fx';
import {Cam, camAt, clamp, mix, ramp, rand} from '../../lib/kit';
import {Beaver, ManBat, MoonFace, MoonUnicorn, SunFace} from '../../lib/MoonFolk';
import {Stamp} from '../../lib/propsWW2';
import {
  AtlanticChart, Desk, DuskSky, GiantTelescope, Magnifier, NewsroomWall, Observatory, OilLamp, Portrait, QMark, SmallTelescope, Smoke, SunPaper, TableMountain, TeaTable, TextLines,
} from '../../lib/setsNY1835';
import {BatIllo} from './Scenes1';
import {FLOOR, Shot2D, Who2, flick, land, spring, streetLayers, wob} from './common';
import {C, IGNITE, S} from './cues';

/* =====================================================================
 * "The Great Moon Hoax" – inquadrature 14–22:
 *  crazy     "Now here's the crazy bit."  la lente d'ingrandimento sulla firma "SIR JOHN HERSCHEL", cerchiata in rosso
 *  real      "Herschel was real…"  il ritratto di Herschel, timbro "REAL"
 *  cape      "but he was in South Africa, and had no clue."  la rotta sulla carta nautica fino al Capo, poi Herschel
 *            di notte sotto la Table Mountain che beve il tè al telescopio, ignaro (scrollata di spalle, punto di domanda)
 *  ended     "Then The Sun ended it:"  il direttore del Sun scrive la parola fine e fa l'occhiolino
 *  lens      "the giant lens caught the sunlight…"  all'alba la lente concentra il sole in un punto rovente
 *  fire      "and burned the observatory down."  fiamme (senza boati), il tetto crolla, il tubo si piega
 *  sunmoon   "A newspaper called The Sun… lied about the Moon."  il Sole del giornale fischietta, la Luna lo fulmina
 *  lunacy    "Total lunacy."  la Luna con gli occhi a spirale e le creature che le girano attorno
 *  remember  "And remember:"  lo strillone fa l'occhiolino e alza il giornale verso la camera (→ loop)
 * ===================================================================== */

/* ---------------------------------------------------------------- 14 · "NOW HERE'S THE CRAZY BIT." */
const ARTICLE = {x: 40, y: 260, w: 1000, h: 1400};
const NAME = {x: ARTICLE.x + 500, y: ARTICLE.y + 1080};
const Article: React.FC<{t: number}> = ({t}) => (
  <g>
    <g transform={`translate(${ARTICLE.x} ${ARTICLE.y})`}>
      <SunPaper w={ARTICLE.w} h={ARTICLE.h} illoH={420} t={t} seed={3} headline="GREAT ASTRONOMICAL DISCOVERIES" sub="LATELY MADE BY SIR JOHN HERSCHEL" illo={<BatIllo t={t} w={900} h={420} />} />
    </g>
    {/* la firma in fondo all'articolo */}
    <rect x={NAME.x - 330} y={NAME.y - 60} width={660} height={110} fill="#f1e5c6" />
    <text x={NAME.x} y={NAME.y + 14} textAnchor="middle" fontFamily='"Times New Roman", Georgia, serif' fontWeight={900} fontSize={54} fill="#2a1d16" letterSpacing={2}>SIR JOHN HERSCHEL</text>
    <text x={NAME.x} y={NAME.y + 46} textAnchor="middle" fontFamily='"Times New Roman", Georgia, serif' fontStyle="italic" fontSize={26} fill="#2a1d16">L.L.D. F.R.S. &amp;c.</text>
  </g>
);
export const CrazyScene: React.FC<{t: number}> = ({t}) => {
  const k = ramp(t, S.crazy + 0.05, C.crazy - 0.02, 'power3.inOut');
  const lx = mix(900, NAME.x, k);
  const ly = mix(1600, NAME.y - 6, k);
  const circle = ramp(t, C.bit, C.bit + 0.35, 'power2.inOut');
  const camFn = (tt: number): Cam =>
    camAt(tt, [
      [S.crazy, {x: 540, y: 980, z: 0.95}],
      [C.crazy, {x: 560, y: 1160, z: 1.12}, 'power2.inOut'],
      [S.real, {x: 560, y: 1200, z: 1.2}, 'sine.out'],
    ]);
  return (
    <Shot2D
      id="crazy"
      t={t}
      camFn={camFn}
      bg="#5a3a22"
      hand={0.4}
      layers={[
        {
          depth: 1,
          node: (
            <g>
              <rect x={-500} y={-400} width={2100} height={2800} fill="#6a4026" />
              {Array.from({length: 26}, (_, i) => <path key={i} d={`M -500 ${-400 + i * 110} q 1000 ${(i % 3) * 12 - 12} 2100 0`} stroke="#5a341e" strokeWidth={8} fill="none" opacity={0.7} />)}
              <Article t={t} />
              {/* cerchio a mano col pennello rosso */}
              {circle > 0 && (
                <ellipse cx={NAME.x} cy={NAME.y - 4} rx={360} ry={90} fill="none" stroke="#c0392b" strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray={`${circle} 1`} transform={`rotate(-3 ${NAME.x} ${NAME.y})`} />
              )}
              <g transform={`translate(${lx} ${ly}) rotate(-20)`}>
                <Magnifier r={190} zoom={1.7}>
                  <g transform={`rotate(20) translate(${-lx} ${-ly})`}>
                    <Article t={t} />
                  </g>
                </Magnifier>
              </g>
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 15 · "HERSCHEL WAS REAL…" */
export const RealScene: React.FC<{t: number}> = ({t}) => {
  const stamp = ramp(t, C.real - 0.08, C.real + 0.06);
  const camFn = (tt: number): Cam => ({x: 540, y: 900, z: mix(1.12, 1.2, ramp(tt, S.real, S.cape))});
  return (
    <Shot2D
      id="real"
      t={t}
      camFn={camFn}
      bg="#3a2a1e"
      hand={0.3}
      layers={[
        {depth: 0.85, node: <NewsroomWall t={t} floor={2200} window={false} />},
        {
          depth: 1,
          node: (
            <g>
              <OilLamp x={540} y={120} t={t} cone={0.6} drop={300} />
              <g transform="translate(540 860)">
                <Portrait w={560} h={700} plate="SIR JOHN HERSCHEL · 1792–1871">
                  <g transform="translate(0 600) scale(1.2)">
                    <Who2 who="herschel" x={0} y={0} s={1} expr={t > C.real ? 'happy' : 'neutral'} t={t} seed={8} shadow={false} />
                  </g>
                </Portrait>
              </g>
              <Stamp text="REAL" x={600} y={1060} p={stamp} size={150} rot={-14} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 16 · "BUT HE WAS IN SOUTH AFRICA, AND HAD NO CLUE." */
const CHART = {x: 40, y: 560, s: 1.0};
export const CapeScene: React.FC<{t: number}> = ({t}) => {
  const route = ramp(t, S.cape + 0.05, C.africa + 0.15, 'power1.inOut');
  const switchT = C.and3 - 0.05;
  const mix2 = ramp(t, switchT - 0.12, switchT + 0.12);
  const capePt = {x: CHART.x + ((18.4 + 100) / 140) * 1000 * CHART.s, y: CHART.y + ((56 + 33.9) / 102) * 740 * CHART.s};
  const camA = (tt: number): Cam =>
    camAt(tt, [
      [S.cape, {x: 470, y: 900, z: 1.22}],
      [C.africa + 0.1, {x: 620, y: 960, z: 1.3}, 'sine.inOut'],
      [switchT + 0.15, {x: capePt.x, y: capePt.y, z: 3.6}, 'power3.in'],
    ]);
  const camB = (tt: number): Cam =>
    camAt(tt, [
      [switchT - 0.1, {x: 560, y: 940, z: 1.3}],
      [C.no, {x: 540, y: 960, z: 1.08}, 'power2.out'],
      [S.ended, {x: 540, y: 950, z: 1.12}, 'sine.inOut'],
    ]);
  const shrug = ramp(t, C.no - 0.05, C.no + 0.2, 'back.out(2)') * (1 - ramp(t, C.clue + 0.6, C.clue + 0.9));
  const turn = t > C.no - 0.1;
  const sip = Math.sin(clamp((t - (switchT + 0.1)) / 0.6) * Math.PI);
  return (
    <>
      {mix2 < 1 && (
        <div style={{position: 'absolute', inset: 0, opacity: 1 - mix2}}>
          <Shot2D
            id="capeA"
            t={t}
            camFn={camA}
            bg="#5a3a22"
            hand={0.3}
            layers={[
              {
                depth: 1,
                node: (
                  <g>
                    <rect x={-500} y={-400} width={2100} height={2800} fill="#6a4026" />
                    <g transform={`translate(${CHART.x} ${CHART.y}) scale(${CHART.s})`}>
                      <AtlanticChart t={t} route={route} />
                    </g>
                  </g>
                ),
              },
            ]}
          />
        </div>
      )}
      {mix2 > 0 && (
        <div style={{position: 'absolute', inset: 0, opacity: mix2}}>
          <Shot2D
            id="capeB"
            t={t}
            camFn={camB}
            bg="#141030"
            hand={0.35}
            layers={[
              {
                depth: 0.3,
                node: (
                  <g>
                    <DuskSky t={t} horizon={1300} x0={-1200} w={3600} warm={0} stars={110} />
                    {/* la Croce del Sud */}
                    {[[760, 180], [800, 320], [700, 260], [860, 250], [790, 360]].map(([x, y], i) => (
                      <path key={i} d={`M ${x} ${y - 14} L ${x + 4} ${y - 4} L ${x + 14} ${y} L ${x + 4} ${y + 4} L ${x} ${y + 14} L ${x - 4} ${y + 4} L ${x - 14} ${y} L ${x - 4} ${y - 4} Z`} fill="#fff6dc" opacity={0.6 + 0.4 * Math.sin(t * 3 + i)} />
                    ))}
                  </g>
                ),
              },
              {depth: 0.6, node: <TableMountain y={1420} t={t} x0={-900} w={2900} />},
              {
                depth: 1,
                node: (
                  <g>
                    <path d="M -900 1500 Q 540 1440 2000 1520 L 2000 2600 L -900 2600 Z" fill="#2c2a40" />
                    <g transform="translate(300 1520)">
                      <SmallTelescope ang={42} s={0.9} />
                    </g>
                    <g transform="translate(840 1520)">
                      <TeaTable t={t} />
                    </g>
                    <Who2 who="herschel" x={560} y={1520} s={0.9} expr={turn ? 'happy' : 'neutral'} armL={shrug * 70 + 6} armR={shrug * 70 + 30 * sip} look={turn ? 0 : -0.8} lookY={turn ? 0 : -0.8} tilt={turn ? shrug * 8 : -6} t={t} seed={2} />
                    {/* la tazza di tè in mano */}
                    <g transform={`translate(${700 + sip * -40} ${1230 - sip * 120 - shrug * 60})`}>
                      <path d="M -26 0 L 26 0 L 20 34 L -20 34 Z" fill="#e8f0f4" stroke={OUT} strokeWidth={5} />
                      <path d="M 26 8 q 16 2 12 16 q -4 8 -14 6" stroke={OUT} strokeWidth={5} fill="none" />
                    </g>
                    <QMark x={560} y={760} k={spring(t, C.clue - 0.05, 0.35, 2.4)} t={t} s={1.3} />
                  </g>
                ),
              },
            ]}
          />
        </div>
      )}
    </>
  );
};

/* ---------------------------------------------------------------- 17 · "THEN THE SUN ENDED IT:" */
export const EndedScene: React.FC<{t: number}> = ({t}) => {
  const write = ramp(t, S.ended + 0.1, C.ended + 0.05, 'linear');
  const dot = C.ended + 0.15;
  const wink = t > C.it2 + 0.05 && t < C.it2 + 0.45;
  const camFn = (tt: number): Cam =>
    camAt(tt, [
      [S.ended, {x: 540, y: 980, z: 1.2}],
      [C.ended, {x: 540, y: 1000, z: 1.3}, 'sine.inOut'],
      [S.lens, {x: 540, y: 960, z: 1.26}, 'sine.out'],
    ]);
  const scribble = t < dot ? Math.sin(t * 30) * 10 : 0;
  return (
    <Shot2D
      id="ended"
      t={t}
      camFn={camFn}
      bg="#3a2a1e"
      hand={0.3}
      layers={[
        {depth: 0.85, node: <NewsroomWall t={t} floor={1460} />},
        {
          depth: 1,
          node: (
            <g>
              <OilLamp x={540} y={260} t={t} />
              <Who2 who="editor" x={520} y={1500} s={0.95} expr="sly" armR={50 + scribble} armL={14} mouthOpen={undefined} blink={wink} look={t > C.it2 ? 0 : 0.5} lookY={t > C.it2 ? 0 : 0.7} t={t} seed={6} />
              <Desk x={540} y={1460} w={900} t={t} piles={2} />
              {/* l'ultima pagina: la parola fine scritta a mano */}
              <g transform="translate(560 1380) rotate(-4)">
                <rect x={-260} y={-150} width={520} height={160} fill="#f4ecd4" stroke={OUT} strokeWidth={6} />
                <TextLines x={-230} y={-130} w={460} n={3} gap={18} seed={4} />
                <svg x={-240} y={-80} width={480 * write} height={90} overflow="hidden">
                  <text x={10} y={70} fontFamily={FONT_HAND} fontWeight={700} fontSize={66} fill="#2a2440">The End.</text>
                </svg>
              </g>
              {t > dot && <circle cx={560 + 210} cy={1330} r={10 * spring(t, dot, 0.2)} fill="#2a2440" />}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 18 · "THE GIANT LENS CAUGHT THE SUNLIGHT…" */
const LENS = {x: 820, y: 560, r: 300};
const SPOT = {x: 300, y: 1420};
export const LensScene: React.FC<{t: number}> = ({t}) => {
  const sunUp = ramp(t, S.lens - 0.3, C.sunlight, 'power2.out');
  const focus = ramp(t, C.caught - 0.1, C.sunlight + 0.2, 'power2.inOut');
  const hot = ramp(t, C.sunlight, IGNITE, 'power2.in');
  const camFn = (tt: number): Cam =>
    camAt(tt, [
      [S.lens, {x: 700, y: 760, z: 1.0}],
      [C.caught, {x: 640, y: 860, z: 0.96}, 'sine.inOut'],
      [S.fire, {x: 420, y: 1240, z: 1.25}, 'power2.inOut'],
    ]);
  const sunY = mix(1500, 1020, sunUp);
  return (
    <Shot2D
      id="lens"
      t={t}
      camFn={camFn}
      bg="#f0a35e"
      hand={0.3}
      layers={[
        {
          depth: 0.3,
          node: (
            <g>
              <defs>
                <linearGradient id="dawnSky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#4a3a6a" />
                  <stop offset="0.5" stopColor="#d8706a" />
                  <stop offset="1" stopColor="#ffcf7a" />
                </linearGradient>
              </defs>
              <rect x={-1200} y={-1200} width={3600} height={2700} fill="url(#dawnSky)" />
              <Glow x={-80} y={sunY} r={700} color="#fff2c0" o={0.9} id="lensSun" />
              <circle cx={-80} cy={sunY} r={130} fill="#fff6d8" />
              <path d="M -1200 1300 Q -200 1180 600 1290 Q 1400 1380 2400 1260 L 2400 2600 L -1200 2600 Z" fill="#6a4a5a" />
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <path d="M -900 1500 Q 540 1460 2000 1520 L 2000 2600 L -900 2600 Z" fill="#7a5a4a" />
              {/* tetto dell'osservatorio in basso a sinistra */}
              <g transform={`translate(${SPOT.x} ${SPOT.y + 520}) scale(1)`}>
                <Observatory t={t} fire={0} />
              </g>
              {/* il fascio che entra nella lente */}
              <LightBeam id="lensIn" x={LENS.x} y={LENS.y} topW={20} botW={LENS.r * 2.2} h={900} rot={-120} color="#fff2c0" o={0.35 * sunUp} t={t} />
              {/* il tubo del telescopio gigante (dietro la lente) */}
              <path d={`M ${LENS.x + 60} ${LENS.y - 40} L 1500 -400 L 1700 -200 L ${LENS.x + 60} ${LENS.y + 260}`} fill="#8a5a32" stroke={OUT} strokeWidth={12} />
              {/* il cono che converge sul punto rovente */}
              {focus > 0 && (
                <path d={`M ${LENS.x - 10} ${LENS.y - LENS.r * 0.8} L ${mix(LENS.x - 300, SPOT.x, focus)} ${mix(LENS.y + 200, SPOT.y, focus)} L ${LENS.x - 10} ${LENS.y + LENS.r * 0.8} Z`} fill="#fff2b0" opacity={0.35 + focus * 0.25} style={{mixBlendMode: 'screen'}} />
              )}
              <g transform={`translate(${LENS.x} ${LENS.y}) rotate(-28)`}>
                <ellipse cx={0} cy={0} rx={110} ry={LENS.r + 40} fill="#c9963a" stroke={OUT} strokeWidth={12} />
                <ellipse cx={18} cy={0} rx={86} ry={LENS.r} fill="#bfe4f0" stroke={OUT} strokeWidth={8} />
                <path d={`M 4 ${-LENS.r * 0.7} Q 40 ${-LENS.r * 0.2} 14 ${LENS.r * 0.4}`} stroke="#ffffff" strokeWidth={18} fill="none" opacity={0.8} strokeLinecap="round" />
                <Glow x={18} y={0} r={LENS.r * 1.6} color="#fff3c0" o={0.6 * sunUp} id="lensGlow" />
              </g>
              {/* il punto rovente: prima bianco, poi fumo */}
              {focus > 0.2 && (
                <g>
                  <Glow x={SPOT.x} y={SPOT.y} r={60 + hot * 160} color="#fff6d0" o={0.9} id="spotGlow" />
                  <circle cx={SPOT.x} cy={SPOT.y} r={10 + hot * 14} fill="#fffef0" />
                  <Smoke x={SPOT.x} y={SPOT.y - 20} t={t} k={hot} s={0.35} color="#5a4a50" />
                </g>
              )}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 19 · "AND BURNED THE OBSERVATORY DOWN." */
export const FireScene: React.FC<{t: number}> = ({t}) => {
  const fire = mix(0.25, 1, ramp(t, S.fire, C.burned + 0.1, 'power2.in'));
  const collapse = ramp(t, C.down - 0.05, C.down + 0.2, 'power3.in');
  const l = land(t, C.down + 0.2, 0, 0.01);
  const sag = ramp(t, C.observatory, C.down + 0.25, 'power2.in');
  const ang = mix(58, 12, sag);
  const camFn = (tt: number): Cam =>
    camAt(tt, [
      [S.fire, {x: 540, y: 1180, z: 0.95}],
      [C.burned, {x: 540, y: 1160, z: 0.88}, 'power2.out'],
      [S.sunmoon, {x: 540, y: 1200, z: 0.92}, 'sine.inOut'],
    ]);
  return (
    <Shot2D
      id="fire"
      t={t}
      camFn={camFn}
      bg="#f0a35e"
      hand={0.6}
      layers={[
        {
          depth: 0.3,
          node: (
            <g>
              <defs>
                <linearGradient id="fireSky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#3a2a4a" />
                  <stop offset="0.6" stopColor="#c8604a" />
                  <stop offset="1" stopColor="#ffb86a" />
                </linearGradient>
              </defs>
              <rect x={-1200} y={-1200} width={3600} height={2700} fill="url(#fireSky)" />
              <Glow x={540} y={1200} r={900} color="#ff9a4a" o={0.5 * fire} id="fireGlow" />
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <path d="M -900 1640 Q 540 1600 2000 1660 L 2000 2600 L -900 2600 Z" fill="#5a3a3a" />
              {/* il telescopio gigante dietro, che si piega e cade */}
              <g transform="translate(820 1640) scale(0.5)">
                <GiantTelescope t={t} ang={ang} len={2600} burn={ramp(t, C.burned, C.down + 0.3)} />
              </g>
              <g transform={`translate(420 1650) scale(${l.sx * mix(1, 1.15, collapse)} ${l.sy * mix(1, 0.32, collapse)})`}>
                <Observatory t={t} fire={fire * (1 - collapse * 0.3)} char={ramp(t, C.burned, C.down)} />
              </g>
              {/* sbuffo di polvere e cenere quando crolla */}
              {t > C.down + 0.15 &&
                Array.from({length: 12}, (_, i) => {
                  const r = rand(i * 5 + 1);
                  const k = ramp(t, C.down + 0.15, C.down + 1.2, 'power2.out');
                  const a = Math.PI + r() * Math.PI;
                  return <circle key={i} cx={420 + Math.cos(a) * 380 * k * (0.6 + r() * 0.6)} cy={1640 + Math.sin(a) * 120 * k} r={(40 + r() * 50) * (0.5 + k)} fill="#4a3a3a" opacity={0.6 * (1 - k)} />;
                })}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 20 · "A NEWSPAPER CALLED THE SUN… LIED ABOUT THE MOON." */
const SpaceBg: React.FC<{t: number; spin?: number}> = ({t, spin = 0}) => {
  const r = rand(91);
  return (
    <g>
      <rect x={-1400} y={-1400} width={3900} height={4700} fill="#120e2a" />
      <g transform={`rotate(${spin} 540 960)`}>
        {Array.from({length: 160}, (_, i) => <circle key={i} cx={-1000 + r() * 3100} cy={-1000 + r() * 3900} r={1.5 + r() * 3} fill="#fff6dc" opacity={0.3 + 0.6 * Math.abs(Math.sin(t * (0.7 + r() * 2) + i))} />)}
      </g>
    </g>
  );
};
export const SunMoonScene: React.FC<{t: number}> = ({t}) => {
  const paperK = 1 - ramp(t, C.sun3 - 0.25, C.sun3 + 0.1, 'power2.in');
  const sunPop = spring(t, C.sun3 - 0.1, 0.45, 2.2);
  const moonIn = spring(t, C.lied - 0.2, 0.5, 1.6);
  const sweat = t > C.lied + 0.1;
  const sunLook = flick(t, [[0, 0.3], [C.lied + 0.05, 0.9], [C.about, -1]]);
  const camFn = (tt: number): Cam =>
    camAt(tt, [
      [S.sunmoon, {x: 540, y: 900, z: 1.05}],
      [C.sun3, {x: 460, y: 820, z: 1.12}, 'power2.inOut'],
      [C.lied + 0.2, {x: 600, y: 900, z: 0.92}, 'power2.inOut'],
      [S.lunacy, {x: 620, y: 920, z: 0.95}, 'sine.out'],
    ]);
  return (
    <Shot2D
      id="sunmoon"
      t={t}
      camFn={camFn}
      bg="#120e2a"
      hand={0.4}
      layers={[
        {depth: 0.4, node: <SpaceBg t={t} />},
        {
          depth: 1,
          node: (
            <g>
              {/* la Luna che arriva arrabbiata */}
              <g transform={`translate(${mix(1700, 820, moonIn)} ${1000 + wob(t, C.lied, 20, 2, 4)}) rotate(${(1 - moonIn) * 30})`}>
                <MoonFace t={t} r={250} expr={t > C.moon3 ? 'angry' : 'surprised'} look={-0.9} talk={0} />
              </g>
              {/* il Sole del giornale: prima il logo sulla pagina, poi si gonfia e fischietta */}
              <g transform={`translate(330 640) scale(${0.3 + sunPop * 0.7}) rotate(${Math.sin(t * 2) * 4})`}>
                <SunFace t={t} r={220} expr={sweat ? 'scared' : 'sly'} wink={0} talk={0} />
                {sweat && [0, 1].map((i) => {
                  const ph = ((t - C.lied) * 1.6 + i * 0.5) % 1;
                  return <path key={i} d={`M ${180 + i * 40} ${-60 + ph * 140} q -12 22 0 30 q 12 -8 0 -30`} fill="#8fd0ff" stroke={OUT} strokeWidth={4} opacity={1 - ph} />;
                })}
                {!sweat && t > C.sun3 + 0.3 && [0, 1].map((i) => {
                  const ph = ((t - C.sun3) * 1.2 + i * 0.5) % 1;
                  return <text key={i} x={190 + ph * 80} y={160 - ph * 160} fontFamily={FONT_TITLE} fontSize={70} fill="#fff6dc" opacity={1 - ph} stroke={OUT} strokeWidth={5} paintOrder="stroke">♪</text>;
                })}
                {sunLook && null}
              </g>
              {/* la prima pagina che galleggia (e da cui nasce il Sole) */}
              {paperK > 0 && (
                <g transform={`translate(${mix(540, 330, 1 - paperK)} ${mix(900, 640, 1 - paperK)}) scale(${0.9 * paperK}) rotate(${Math.sin(t * 1.4) * 5})`}>
                  <g transform="translate(-350 -490)">
                    <SunPaper w={700} h={980} illoH={360} t={t} seed={9} headline="BAT-PEOPLE ON THE MOON!" sub="BY SIR JOHN HERSCHEL" illo={<BatIllo t={t} w={630} h={360} />} />
                  </g>
                </g>
              )}
              {paperK <= 0 && (
                <g transform={`translate(${mix(520, 600, ramp(t, C.lied, S.lunacy))} ${1450 + Math.sin(t * 1.3) * 20}) scale(0.42) rotate(${-8 + Math.sin(t * 1.4) * 5})`}>
                  <g transform="translate(-350 -490)">
                    <SunPaper w={700} h={980} illoH={360} t={t} seed={9} headline="BAT-PEOPLE ON THE MOON!" sub="BY SIR JOHN HERSCHEL" illo={<BatIllo t={t} w={630} h={360} />} />
                  </g>
                </g>
              )}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 21 · "TOTAL LUNACY." */
export const LunacyScene: React.FC<{t: number}> = ({t}) => {
  const spinK = ramp(t, C.total, C.lunacy + 0.2, 'power2.in');
  const camFn = (tt: number): Cam => ({x: 540, y: 900, z: mix(0.9, 1.05, ramp(tt, S.lunacy, S.remember, 'sine.inOut')), r: Math.sin(tt * 3) * 2 * spinK});
  const orbiters = [
    {kind: 'bat', a0: 0, rx: 470, ry: 160, y: -260, s: 0.25},
    {kind: 'bat', a0: 2.1, rx: 430, ry: 150, y: -230, s: 0.2},
    {kind: 'unicorn', a0: 4.2, rx: 480, ry: 170, y: -200, s: 0.2},
    {kind: 'beaver', a0: 1.0, rx: 460, ry: 140, y: -300, s: 0.18},
  ];
  return (
    <Shot2D
      id="lunacy"
      t={t}
      camFn={camFn}
      bg="#120e2a"
      hand={0.5}
      layers={[
        {depth: 0.4, node: <SpaceBg t={t} spin={t * 20 * spinK} />},
        {
          depth: 1,
          node: (
            <g transform="translate(540 900)">
              {/* le creature girano attorno alla testa come gli uccellini dei cartoni */}
              {orbiters.map((o, i) => {
                const a = o.a0 + t * 3.2;
                const x = Math.cos(a) * o.rx;
                const y = o.y + Math.sin(a) * o.ry;
                const behind = Math.sin(a) < 0;
                if (!behind) return null;
                return <Orbiter key={i} kind={o.kind} x={x} y={y} s={o.s * (0.85 + 0.15 * Math.sin(a))} t={t} dir={Math.sin(a + Math.PI / 2) > 0 ? 1 : -1} />;
              })}
              <g transform={`rotate(${Math.sin(t * 5) * 6 * spinK})`}>
                <MoonFace t={t} r={330} expr={t > C.total + 0.1 ? 'crazy' : 'surprised'} tongue={spinK} />
              </g>
              {orbiters.map((o, i) => {
                const a = o.a0 + t * 3.2;
                const x = Math.cos(a) * o.rx;
                const y = o.y + Math.sin(a) * o.ry;
                if (Math.sin(a) < 0) return null;
                return <Orbiter key={i} kind={o.kind} x={x} y={y} s={o.s * (0.85 + 0.15 * Math.sin(a))} t={t} dir={Math.sin(a + Math.PI / 2) > 0 ? 1 : -1} />;
              })}
            </g>
          ),
        },
      ]}
    />
  );
};
const Orbiter: React.FC<{kind: string; x: number; y: number; s: number; t: number; dir: number}> = ({kind, x, y, s, t, dir}) => (
  <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`}>
    {kind === 'bat' && <ManBat t={t} flap={t * 3} expr="crazy" seed={3} />}
    {kind === 'unicorn' && <MoonUnicorn t={t} phase={t * 1.6} expr="crazy" shadow={false} />}
    {kind === 'beaver' && <Beaver t={t} phase={t * 1.8} expr="crazy" shadow={false} />}
  </g>
);

/* ---------------------------------------------------------------- 22 · "AND REMEMBER:" */
export const RememberScene: React.FC<{t: number}> = ({t}) => {
  const raise = ramp(t, C.never - 0.45, C.never + 0.1, 'power2.in');
  const wink = t > C.remember + 0.1 && t < C.remember + 0.55;
  const point = spring(t, C.and5, 0.35, 2);
  const camFn = (tt: number): Cam =>
    camAt(tt, [
      [S.remember, {x: 470, y: 900, z: 1.45}],
      [C.never, {x: 520, y: 860, z: 1.6}, 'power2.in'],
    ]);
  return (
    <Shot2D
      id="remember"
      t={t}
      camFn={camFn}
      bg="#1d1f3e"
      hand={0.4}
      layers={streetLayers({
        t,
        moon: [260, 240, 110],
        lamps: [-160, 1200],
        mid: (
          <g>
            <Who2 who="newsboy" x={420} y={FLOOR} s={1} expr="sly" blink={wink} armL={point * 120} armR={30 + raise * 90} look={0} t={t} seed={1} />
            {/* il giornale che sale verso la camera */}
            <g transform={`translate(${mix(700, 560, raise)} ${mix(1200, 760, raise)}) scale(${mix(0.45, 1.5, raise)}) rotate(${mix(10, 0, raise)})`}>
              <g transform="translate(-280 -392)">
                <SunPaper w={560} h={784} illoH={392} t={t} headline="BAT-PEOPLE ON THE MOON!" sub="GREAT ASTRONOMICAL DISCOVERIES" illo={<BatIllo t={t} w={504} h={392} />} />
              </g>
            </g>
          </g>
        ),
      })}
    />
  );
};
