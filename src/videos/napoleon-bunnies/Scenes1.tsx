import React from 'react';
import {OUT, stepPhase, stepX} from '../../lib/Character';
import {FONT_HAND, FONT_TITLE} from '../../lib/fonts';
import {Cam, camAt, clamp, mix, ramp, rand} from '../../lib/kit';
import {Lantern, EuropeMap} from '../../lib/propsMedieval';
import {Rabbit, Rabbit2} from '../../lib/Rabbit';
import {Bunting, Confetti, Drum, Flag, HuntPoster, HuntTent, Musket} from '../../lib/setsHunt1807';
import {Bun, CoatTails, FLOOR, Herd, Shot2D, Who2, flick, herdPush, land, meadowLayers, spring, wob} from './common';
import {C, S} from './cues';

/* =====================================================================
 * "Napoleon and the Bunnies" – inquadrature 1–6 (2.5D):
 *  open   "Napoleon is running for his life… from a thousand bunnies."  (anche il loop, con t − durata)
 *  year   "It's 1807."  tamburo della Guardia con la data dipinta
 *  russia "He has just crushed Russia,"  timbro imperiale che schiaccia la Russia sulla mappa
 *  berthier "and his chief of staff, Berthier, throws him a party."  ghirlande e coriandoli
 *  idea   "The big idea?"   ·   poster "A rabbit hunt."
 * ===================================================================== */

/* ---------------------------------------------------------------- 1 · APERTURA: la fuga */
export const NAP = {x0: 300, y: 1300, s: 0.95, f: 2.3};
export const napX = (t: number) => NAP.x0 + stepX(t, NAP.f, NAP.s);
const WAVE: Bun[] = (() => {
  const r = rand(1807);
  const out: Bun[] = [];
  for (let i = 0; i < 84; i++) {
    const lead = i < 10;
    const y = lead ? mix(1180, 1460, r()) : mix(1120, 2150, Math.pow(r(), 1.15));
    const s = mix(0.3, 1.15, (y - 1120) / 1030);
    const k = 0.8 / s; // falcata uguale nel mondo per tutti: stessa velocità a ogni profondità
    out.push({
      x0: NAP.x0 - (lead ? 190 + i * 55 : 260 + Math.pow(r(), 0.8) * 2600), y, s, k, f: 3.6 + r() * 0.18, ph0: r(), t0: 0, dir: 1, fur: (['white', 'cream', 'grey', 'brown', 'black', 'dutch', 'spotted'] as const)[Math.floor(r() * 7)], seed: i + 1, expr: r() < 0.6 ? 'angry' : 'hungry',
    });
  }
  return out;
})();
const openCam = (t: number): Cam => {
  const pull = ramp(t, C.thousand - 0.05, C.bunnies + 0.5, 'power2.inOut');
  return {x: napX(t) - 80 - pull * 360, y: mix(990, 1060, pull), z: mix(1.22, 0.72, pull)};
};
export const OpenScene: React.FC<{t: number}> = ({t}) => {
  const nx = napX(t);
  const walk = stepPhase(t, NAP.f);
  const glance = flick(t, [[-9, -0.9], [0.9, 0.4], [1.6, -0.9], [2.6, -0.95]]);
  return (
    <Shot2D
      id="open"
      t={t}
      camFn={openCam}
      bg="#e7ab6c"
      hand={0.9}
      layers={meadowLayers({
        t,
        x0: -3600,
        w: 9000,
        y1: 1700,
        fg: false,
        push: [...herdPush(WAVE, t), {x: nx, y: NAP.y, r: 120}],
        back: (
          <g>
            {[-1600, 900, 2600].map((x, i) => (
              <g key={i} transform={`translate(${x} 940) scale(0.42)`}>
                <HuntTent t={t + i} />
              </g>
            ))}
          </g>
        ),
        mid: (
          <g>
            <Herd t={t} buns={WAVE.filter((b) => b.y < NAP.y)} />
            <CoatTails x={nx - 4} y={NAP.y} s={NAP.s} t={t} speed={1} />
            <Who2 who="napoleon" x={nx} y={NAP.y} s={NAP.s} expr={t > C.bunnies ? 'worried' : 'surprised'} side={1} walk={walk} look={glance} t={t} seed={2} />
            <Herd t={t} buns={WAVE.filter((b) => b.y >= NAP.y)} />
          </g>
        ),
      })}
    />
  );
};

/* ---------------------------------------------------------------- 2 · "IT'S 1807." */
export const YearScene: React.FC<{t: number}> = ({t}) => {
  const roll = t < C.y1807 ? Math.abs(Math.sin(t * 34)) * 0.7 : 0;
  const big = t >= C.y1807 ? Math.max(0, 1 - (t - C.y1807) * 5) : 0;
  const drumSq = wob(t, C.y1807, 0.5, 6, 9);
  return (
    <Shot2D
      id="year"
      t={t}
      camFn={(tt) => ({x: 540, y: 1040, z: mix(1.22, 1.32, ramp(tt, S.year, S.russia, 'sine.inOut'))})}
      bg="#e7ab6c"
      layers={meadowLayers({
        t,
        rows: 5,
        back: (
          <g>
            <g transform="translate(160 960) scale(0.62)"><HuntTent t={t} /></g>
            <g transform="translate(930 980) scale(0.5)"><HuntTent t={t + 2} /></g>
            <g transform="translate(700 1040)"><Flag t={t} w={190} h={124} pole={420} seed={2} /></g>
          </g>
        ),
        mid: (
          <g>
            <Who2 who="grenadier" x={540} y={FLOOR + 10} s={0.95} expr={t >= C.y1807 ? 'smug' : 'neutral'} armL={34 + roll * 22} armR={34 + roll * 22} t={t} seed={5} />
            <g transform={`translate(540 ${FLOOR + 160}) scale(${1 + drumSq * 0.12} ${1 - drumSq * 0.12})`}>
              <Drum text="1807" hit={Math.max(roll, big)} w={360} />
            </g>
            {/* un coniglio curioso spunta da dietro il tamburo (anticipa la storia) */}
            <Rabbit2 x={820 - spring(t, S.year + 0.3, 0.3) * 60} y={FLOOR + 170} s={0.42} dir={-1} t={t} expr="neutral" fur="dutch" seed={4} earPerk={t > C.y1807 ? 1 : 0} />
          </g>
        ),
      })}
    />
  );
};

/* ---------------------------------------------------------------- 3 · "HE HAS JUST CRUSHED RUSSIA," */
const MAP = {x: 120, y: 1180, w: 860, h: 640};
const mapPt = (lon: number, lat: number) => ({x: MAP.x + MAP.w * 0.04 + (lon + 11) * 20 * ((MAP.w * 0.92) / 1000), y: MAP.y + MAP.h * 0.08 + (71 - lat) * 27 * ((MAP.h * 0.88) / 1000)});
const ToySoldier: React.FC<{c: string; hat: string}> = ({c, hat}) => (
  <g>
    <rect x={-10} y={-50} width={20} height={34} rx={6} fill={c} stroke={OUT} strokeWidth={4} />
    <circle cx={0} cy={-58} r={10} fill="#f2d2b0" stroke={OUT} strokeWidth={4} />
    <rect x={-10} y={-82} width={20} height={18} rx={4} fill={hat} stroke={OUT} strokeWidth={4} />
    <path d="M -6 -16 L -6 0 M 6 -16 L 6 0" stroke={OUT} strokeWidth={5} />
    <ellipse cx={0} cy={2} rx={14} ry={5} fill="#5a4a3a" />
  </g>
);
export const RussiaScene: React.FC<{t: number}> = ({t}) => {
  const moscow = mapPt(32, 55);
  const paris = mapPt(2.3, 48.9);
  const hit = C.crushed + 0.12;
  const st = land(t, hit, 900, 0.22);
  const lift = ramp(t, hit + 0.55, hit + 0.85, 'power2.in');
  const stampY = moscow.y - 40 + st.dy - lift * 900;
  const flown = t > hit;
  const russians = [[-60, 10], [0, -20], [50, 14], [-20, 40], [70, -30]];
  return (
    <Shot2D
      id="russia"
      t={t}
      camFn={(tt) => camAt(tt, [[S.russia, {x: 540, y: 980, z: 1.0}], [C.crushed - 0.1, {x: 600, y: 1000, z: 1.08}, 'sine.inOut'], [C.russia + 0.3, {x: 700, y: 1060, z: 1.22}, 'power2.out'], [S.berthier, {x: 710, y: 1060, z: 1.24}]])}
      bg="#3a2a1e"
      hand={0.5}
      layers={[
        {
          depth: 0.6,
          node: (
            <g>
              {/* parete della tenda a strisce, buia, illuminata dalla lanterna */}
              <rect x={-600} y={-400} width={2400} height={2600} fill="#4a3a2a" />
              {Array.from({length: 26}, (_, i) => <rect key={i} x={-600 + i * 96} y={-400} width={48} height={2600} fill="#2f4470" opacity={0.55} />)}
              <path d="M -600 300 Q 540 120 1800 300" stroke="#2a1d14" strokeWidth={30} fill="none" opacity={0.5} />
              <rect x={-600} y={-400} width={2400} height={2600} fill="#120a05" opacity={0.35} />
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <Lantern x={540} y={300} t={t} floorY={1700} width={760} />
              <Who2 who="napoleon" x={540} y={1450} s={0.95} expr={t > hit + 0.1 ? 'smug' : 'neutral'} look={flick(t, [[0, 0.2], [C.crushed - 0.2, 0.8]])} lookY={0.6} armL={30} armR={t > C.crushed - 0.1 && t < hit + 0.6 ? 120 : 40} t={t} seed={3} />
              {/* tavolo con la mappa d'Europa */}
              <rect x={40} y={1150} width={1000} height={760} rx={20} fill="#6e4a2e" stroke={OUT} strokeWidth={10} />
              <g transform={`translate(${MAP.x} ${MAP.y})`}>
                <EuropeMap w={MAP.w} h={MAP.h} />
              </g>
              {/* pedine francesi a Parigi */}
              {[[-30, 0], [20, 10], [-4, 30]].map(([dx, dy], i) => (
                <g key={i} transform={`translate(${paris.x + dx} ${paris.y + dy}) scale(0.9)`}>
                  <ToySoldier c="#2a4682" hat="#141318" />
                </g>
              ))}
              {/* pedine russe: volano via quando il timbro le schiaccia */}
              {russians.map(([dx, dy], i) => {
                const u = flown ? t - hit : 0;
                const vx = (dx >= 0 ? 1 : -1) * (180 + i * 40);
                const x = moscow.x + dx + vx * u;
                const y = moscow.y + dy - (flown ? 700 * u - 2400 * u * u : 0);
                const gone = y > moscow.y + 400;
                return gone ? null : (
                  <g key={i} transform={`translate(${x} ${y}) rotate(${flown ? u * (dx >= 0 ? 900 : -900) : 0}) scale(0.9)`}>
                    <ToySoldier c="#3f6b3e" hat="#3a2a1e" />
                  </g>
                );
              })}
              {/* il marchio lasciato dal timbro */}
              {lift > 0 && (
                <g transform={`translate(${moscow.x} ${moscow.y})`} opacity={clamp(lift * 2)}>
                  <circle r={78} fill="none" stroke="#c0392b" strokeWidth={10} />
                  <text y={30} textAnchor="middle" fontFamily="serif" fontWeight={700} fontSize={96} fill="#c0392b">N</text>
                </g>
              )}
              {/* timbro imperiale */}
              {st.on && (
                <g transform={`translate(${moscow.x} ${stampY}) scale(${st.sx} ${st.sy})`}>
                  <ellipse cx={0} cy={44} rx={110} ry={20} fill="#000" opacity={0.3 * (1 - lift)} />
                  <rect x={-100} y={-30} width={200} height={70} rx={12} fill="#7a4a26" stroke={OUT} strokeWidth={9} />
                  <rect x={-90} y={30} width={180} height={18} rx={6} fill="#c0392b" stroke={OUT} strokeWidth={6} />
                  <path d="M -26 -30 L -34 -150 L 34 -150 L 26 -30 Z" fill="#8a5a32" stroke={OUT} strokeWidth={8} />
                  <circle cx={0} cy={-176} r={44} fill="#a8723e" stroke={OUT} strokeWidth={9} />
                  <text y={22} textAnchor="middle" fontFamily="serif" fontWeight={700} fontSize={42} fill="#e2b84a">N</text>
                </g>
              )}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 4 · "AND HIS CHIEF OF STAFF, BERTHIER, THROWS HIM A PARTY." */
const BER = {x0: 1230, x1: 770, f: 1.6, s: 0.95};
export const BerthierScene: React.FC<{t: number}> = ({t}) => {
  const tt = t - S.berthier;
  const walkDur = (BER.x0 - BER.x1) / stepX(1, BER.f, BER.s);
  const walking = tt < walkDur;
  const bx = walking ? BER.x0 - stepX(tt, BER.f, BER.s) : BER.x1;
  const bow = t > C.berthier - 0.05 ? Math.sin(clamp((t - C.berthier + 0.05) / 0.5) * Math.PI) * 14 : 0;
  const tag = land(t, C.berthier, 700, 0.22);
  const party = t >= C.party;
  return (
    <Shot2D
      id="berthier"
      t={t}
      camFn={(tt2) => camAt(tt2, [[S.berthier, {x: 600, y: 1000, z: 1.18}], [C.berthier + 0.2, {x: 640, y: 980, z: 1.24}], [C.party + 0.05, {x: 560, y: 980, z: 1.12}, 'back.out(2)'], [S.idea, {x: 560, y: 980, z: 1.14}]])}
      bg="#e7ab6c"
      layers={meadowLayers({
        t,
        rows: 5,
        back: (
          <g>
            <g transform="translate(520 980) scale(0.7)"><HuntTent t={t} /></g>
            <g transform="translate(60 1040)"><Flag t={t} w={170} h={110} pole={380} seed={5} /></g>
          </g>
        ),
        mid: (
          <g>
            <Who2 who="napoleon" x={290} y={FLOOR + 20} s={0.95} expr={party ? 'excited' : t > C.berthier ? 'neutral' : 'smug'} look={flick(t, [[0, 0.8], [C.party + 0.2, 0.2]])} armL={party ? spring(t, C.party, 0.3) * 140 + 10 : 20} armR={party ? spring(t, C.party + 0.05, 0.3) * 140 + 10 : 20} t={t} sq={wob(t, C.party, 0.4, 5, 7)} seed={2} />
            <Who2
              who="berthier" x={bx} y={FLOOR + 20} s={BER.s} expr={party ? 'happy' : 'smug'} side={walking ? -1 : undefined} walk={walking ? tt * Math.PI * 2 * BER.f : undefined}
              look={walking ? undefined : -0.7} armL={t > C.throws ? spring(t, C.throws, 0.3) * 120 : 20} armR={t > C.throws ? spring(t, C.throws + 0.06, 0.3) * 150 : 20} rot={-bow} t={t} seed={4}
            />
            {/* targa col nome, cala su una corda */}
            {tag.on && (
              <g transform={`translate(${BER.x1 + 10} ${300 + tag.dy}) rotate(${wob(t, C.berthier, 4, 2.5, 3)} 0 -200) scale(${tag.sx} ${tag.sy})`}>
                <path d="M -110 -400 L -80 0 M 110 -400 L 80 0" stroke="#7a5a3a" strokeWidth={6} />
                <rect x={-190} y={0} width={380} height={130} rx={14} fill="#c08c58" stroke={OUT} strokeWidth={8} />
                <text x={0} y={62} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={58} fill="#3a2216">BERTHIER</text>
                <text x={0} y={106} textAnchor="middle" fontFamily={FONT_HAND} fontSize={38} fill="#3a2216">chief of staff</text>
              </g>
            )}
            {/* cannoncino dei coriandoli */}
            <g transform={`translate(${940} ${FLOOR + 30}) rotate(-30) translate(${party ? -wob(t, C.party, 18, 4, 7) : 0} 0)`}>
              <rect x={-70} y={-26} width={150} height={52} rx={22} fill="#c9a03a" stroke={OUT} strokeWidth={7} />
              <circle cx={80} cy={0} r={28} fill="#2a2630" stroke={OUT} strokeWidth={7} />
            </g>
            <g transform={`translate(${1000} ${FLOOR - 40})`}>
              <Confetti t={t} at={C.party} n={70} spread={1.2} seed={3} />
            </g>
          </g>
        ),
        front: (
          <g transform={`translate(540 ${240})`}>
            <Bunting t={t} w={1300} drop={ramp(t, C.throws, C.party + 0.15, 'bounce.out')} n={13} sag={140} />
          </g>
        ),
        frontDepth: 1.06,
      })}
    />
  );
};

/* ---------------------------------------------------------------- 5 · "THE BIG IDEA?" */
export const IdeaScene: React.FC<{t: number}> = ({t}) => {
  const lean = spring(t, C.big, 0.4);
  return (
    <Shot2D
      id="idea"
      t={t}
      camFn={(tt) => ({x: 540, y: 820, z: mix(1.55, 1.68, ramp(tt, S.idea, S.poster, 'sine.inOut'))})}
      bg="#e7ab6c"
      layers={meadowLayers({
        t,
        rows: 4,
        fg: false,
        back: <g transform="translate(560 980) scale(0.8)"><HuntTent t={t} /></g>,
        mid: (
          <g>
            <Who2 who="napoleon" x={330} y={FLOOR} s={0.95} expr={t > C.idea ? 'surprised' : 'neutral'} look={0.9} rot={lean * 4} t={t} seed={2} />
            <Who2 who="berthier" x={770} y={FLOOR} s={0.95} expr={Math.floor((t - C.idea) * 6) % 2 === 0 || t < C.idea ? 'sly' : 'smug'} look={-0.9} rot={-lean * 10} t={t} seed={4} />
          </g>
        ),
      })}
    />
  );
};

/* ---------------------------------------------------------------- 6 · "A RABBIT HUNT." */
export const PosterScene: React.FC<{t: number}> = ({t}) => {
  const un = ramp(t, C.a1 - 0.05, C.hunt + 0.2, 'power2.out');
  const show = clamp((un - 0.45) * 3);
  return (
    <Shot2D
      id="poster"
      t={t}
      camFn={(tt) => ({x: 580, y: 900, z: mix(1.12, 1.2, ramp(tt, S.poster, S.cages, 'sine.inOut'))})}
      bg="#e7ab6c"
      layers={meadowLayers({
        t,
        rows: 5,
        back: <g transform="translate(160 1000) scale(0.5)"><HuntTent t={t} /></g>,
        mid: (
          <g>
            {/* pali e manifesto */}
            {[330, 950].map((x) => <rect key={x} x={x - 12} y={300} width={24} height={1080} fill="#6b4a2e" stroke={OUT} strokeWidth={6} />)}
            <g transform="translate(640 330)">
              <HuntPoster w={560} h={760} unroll={un} t={t} />
              <g opacity={show}>
                <g transform="translate(0 600) scale(0.62)"><Rabbit t={t} view="front" expr="happy" fur="white" seed={9} shadow={false} /></g>
                {[-1, 1].map((sd) => (
                  <g key={sd} transform={`translate(${sd * 40} 560) rotate(${sd > 0 ? -150 : -30}) scale(0.5)`}>
                    <Musket len={460} />
                  </g>
                ))}
              </g>
            </g>
            <Who2 who="berthier" x={1010} y={FLOOR + 40} s={0.95} expr="happy" look={-0.9} armL={spring(t, C.a1, 0.3) * 120 + 20} t={t} seed={4} />
            <Who2 who="napoleon" x={190} y={FLOOR + 90} s={0.98} expr={t > C.rabbit ? 'excited' : 'surprised'} look={0.7} lookY={-0.3} armL={t > C.hunt ? spring(t, C.hunt, 0.3) * 130 + 15 : 15} armR={t > C.hunt ? spring(t, C.hunt + 0.05, 0.3) * 130 + 15 : 15} t={t} sq={wob(t, C.hunt, 0.4, 5, 7)} seed={2} />
          </g>
        ),
      })}
    />
  );
};
