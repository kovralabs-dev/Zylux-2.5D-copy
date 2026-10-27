import React from 'react';
import {Bicorne} from '../../lib/CastWW2';
import {OUT, stepPhase, stepX} from '../../lib/Character';
import {FONT_HAND, FONT_TITLE} from '../../lib/fonts';
import {Glow} from '../../lib/fx';
import {camAt, clamp, mix, ramp, rand} from '../../lib/kit';
import {Rabbit, Rabbit2, RabbitFur, hopX} from '../../lib/Rabbit';
import {Carriage, Carrot, Flag, HeroCanvas, MemoirBook, RoadSign, Stick, Whip} from '../../lib/setsHunt1807';
import {Bun, CoatTails, FLOOR, Herd, Shot2D, TopBunny, Who2, bunX, flick, herdPush, makeHerd, meadowLayers, spring, wob} from './common';
import {C, DIVE, S, SLAM} from './cues';

/* =====================================================================
 * "Napoleon and the Bunnies" – inquadrature 17–26 (2.5D):
 *  whips "His men swing whips and sticks."  ·  nothing "Nothing works."
 *  memoir "According to one general's memoir,"  ·  flank "the bunnies split in two and attacked from both sides…"
 *  army "like a real army."  ·  painting "The man who conquered half of Europe… retreats."
 *  carriage "The story goes, he dove into his carriage… with bunnies right behind him."
 *  waterloo "Forget Waterloo."  ·  hair "Napoleon's most hare-raising defeat…"  ·  ears "had floppy ears."
 * ===================================================================== */

const FURS7: RabbitFur[] = ['white', 'cream', 'grey', 'brown', 'black', 'dutch', 'spotted'];

/* ---------------------------------------------------------------- 17 · "HIS MEN SWING WHIPS AND STICKS." */
const SWARM: Bun[] = [
  ...makeHerd({n: 9, xa: -500, xb: 200, ya: 1180, yb: 1480, sa: 0.34, sb: 0.52, f: 3.2, t0: 0, dir: 1, k: 1.3, seed: 31, expr: 'angry'}),
  ...makeHerd({n: 8, xa: 900, xb: 1600, ya: 1200, yb: 1500, sa: 0.34, sb: 0.52, f: 3.2, t0: 0, dir: -1, k: 1.3, seed: 32, expr: 'happy'}),
].map((b) => ({...b, t0: S.whips}));
export const WhipsScene: React.FC<{t: number}> = ({t}) => {
  const crackA = ramp(t, C.swing - 0.1, C.swing + 0.18, 'power2.in') - ramp(t, C.swing + 0.3, C.whips - 0.1);
  const crackB = ramp(t, C.whips - 0.1, C.whips + 0.18, 'power2.in');
  const stickA = ramp(t, C.sticks - 0.15, C.sticks + 0.1, 'power3.in');
  // il coniglio colpito: rimbalza girando su se stesso e riparte
  const bt = t - (C.whips + 0.12);
  const spin = bt > 0 && bt < 0.6;
  return (
    <Shot2D
      id="whips"
      t={t}
      camFn={(tt) => camAt(tt, [[S.whips, {x: 540, y: 960, z: 1.0}], [C.whips, {x: 520, y: 960, z: 1.06}, 'sine.inOut'], [S.nothing, {x: 560, y: 960, z: 1.1}]])}
      bg="#e7ab6c"
      hand={1}
      layers={meadowLayers({
        t,
        rows: 5,
        push: herdPush(SWARM, t),
        mid: (
          <g>
            <Herd t={t} buns={SWARM.filter((b) => b.y < 1330)} />
            <Who2 who="huntsman" x={250} y={FLOOR + 40} s={0.95} expr={t > C.whips + 0.3 ? 'worried' : 'angry'} armR={60 + Math.max(crackA, crackB) * 70} t={t} seed={6} rot={Math.sin(t * 3) * 2} />
            <g transform={`translate(${250 + 175} ${FLOOR + 40 - 470}) rotate(${-40 + Math.max(crackA, crackB) * 50})`}>
              <Whip crack={Math.max(crackA, crackB)} len={460} />
            </g>
            <Who2 who="officerFR" x={830} y={FLOOR + 50} s={0.95} expr={t > C.sticks + 0.3 ? 'worried' : 'angry'} armL={140 - stickA * 90} t={t} seed={8} />
            <g transform={`translate(${830 - 190} ${FLOOR + 50 - 560 + stickA * 160}) rotate(${-140 + stickA * 110})`}>
              <Stick len={380} />
            </g>
            {spin ? (
              <Rabbit2 x={540 + bt * 300} y={1360 - Math.sin(Math.min(1, bt / 0.5) * Math.PI) * 300} s={0.5} dir={1} rot={bt * 720} t={t} expr="scared" fur="grey" seed={90} />
            ) : (
              <Rabbit2 x={bt > 0 ? 690 + hopX((bt - 0.6) * 3.2, 0.5, 1.3) : 540 - (C.whips + 0.12 - t) * 380} y={1360} s={0.5} dir={1} t={t} phase={t * 3.2} stride={1.3} expr={bt > 0 ? 'happy' : 'angry'} fur="grey" seed={90} />
            )}
            <Herd t={t} buns={SWARM.filter((b) => b.y >= 1330)} />
          </g>
        ),
      })}
    />
  );
};

/* ---------------------------------------------------------------- 18 · "NOTHING WORKS." */
export const NothingScene: React.FC<{t: number}> = ({t}) => {
  const bites = [C.nothing + 0.1, C.nothing + 0.38, C.works + 0.1];
  const nib = bites.filter((b) => t > b).length / 3;
  const chew = t > bites[0] ? 1 : 0;
  const tipX = 300 + 300 * (1 - nib * 0.55) * Math.cos((158 * Math.PI) / 180) + 328;
  return (
    <Shot2D
      id="nothing"
      t={t}
      camFn={(tt) => ({x: 540, y: 960, z: mix(1.22, 1.32, ramp(tt, S.nothing, S.memoir, 'sine.inOut'))})}
      bg="#e7ab6c"
      layers={meadowLayers({
        t,
        rows: 4,
        mid: (
          <g>
            <Who2 who="officerFR" x={900} y={FLOOR + 30} s={1.0} expr={nib >= 1 ? 'sad' : t > bites[0] ? 'worried' : 'angry'} look={-0.9} lookY={0.7} armL={110} t={t} seed={8} />
            {/* ceppo su cui sta il coniglio */}
            <g transform="translate(330 1100)">
              <path d="M -150 0 L -130 320 L 130 320 L 150 0 Z" fill="#8a5a32" stroke={OUT} strokeWidth={9} strokeLinejoin="round" />
              <ellipse cx={0} cy={0} rx={150} ry={40} fill="#d9b07a" stroke={OUT} strokeWidth={9} />
              <ellipse cx={0} cy={0} rx={90} ry={22} fill="none" stroke="#a8803e" strokeWidth={5} />
            </g>
            <g transform={`translate(628 816) rotate(${158 + Math.sin(t * 20) * (chew ? 1.2 : 0)})`}>
              <Stick len={300} nib={nib} />
            </g>
            <g transform="translate(330 1100) scale(0.95)">
              <Rabbit t={t} view="front" fur="dutch" seed={91} expr={nib >= 1 ? 'happy' : 'chew'} chew={chew} earPerk={1} />
            </g>
            {/* briciole di legno */}
            {bites.map((b, i) =>
              t > b && t < b + 0.5
                ? Array.from({length: 6}, (_, k) => {
                    const u = t - b;
                    const x = tipX + Math.cos(k) * 160 * u;
                    return <rect key={`${i}${k}`} x={x} y={930 + 600 * u * u - Math.sin(k + 1) * 140 * u} width={14} height={8} fill="#d8b07a" stroke={OUT} strokeWidth={3} transform={`rotate(${k * 60 + u * 400} ${x} 930)`} />;
                  })
                : null,
            )}
          </g>
        ),
      })}
    />
  );
};

/* ---------------------------------------------------------------- 19 · "ACCORDING TO ONE GENERAL'S MEMOIR," */
export const MemoirScene: React.FC<{t: number}> = ({t}) => {
  const write = ramp(t, S.memoir, C.memoir + 0.3, 'none');
  const sketch = ramp(t, C.memoir, S.flank + 0.4, 'power1.inOut');
  return (
    <Shot2D
      id="memoir"
      t={t}
      camFn={(tt) => camAt(tt, [[S.memoir, {x: 540, y: 1120, z: 1.0}], [C.memoir, {x: 580, y: 1080, z: 1.1}, 'sine.inOut'], [S.flank, {x: 720, y: 1020, z: 1.36}, 'power2.in']])}
      bg="#2a1d14"
      hand={0.4}
      layers={[
        {
          depth: 1,
          node: (
            <g>
              <rect x={-400} y={-400} width={1900} height={2800} fill="#4a301e" />
              {Array.from({length: 18}, (_, i) => <path key={i} d={`M -400 ${i * 160 - 300} Q 540 ${i * 160 - 260} 1500 ${i * 160 - 310}`} stroke="#3a2416" strokeWidth={10} fill="none" opacity={0.7} />)}
              <Glow x={160} y={520} r={700} color="#ffcf7a" o={0.6} id="memGlow" />
              {/* candela */}
              <g transform="translate(150 600)">
                <rect x={-26} y={-160} width={52} height={160} rx={8} fill="#f4ead2" stroke={OUT} strokeWidth={7} />
                <path d={`M 0 -160 C ${-20 + Math.sin(t * 13) * 4} -200 ${-6 + Math.sin(t * 17) * 4} -236 0 -250 C ${8 + Math.sin(t * 11) * 4} -236 20 -200 0 -160 Z`} fill="#ffcf5a" />
                <ellipse cx={0} cy={4} rx={70} ry={20} fill="#c9a03a" stroke={OUT} strokeWidth={6} />
              </g>
              {/* calamaio e lettere sigillate sulla scrivania */}
              <g transform="translate(260 1560) rotate(-8)">
                <rect x={-150} y={-90} width={300} height={190} rx={8} fill="#efe2c2" stroke={OUT} strokeWidth={8} />
                <path d="M -150 -90 L 0 10 L 150 -90" stroke={OUT} strokeWidth={6} fill="none" />
                <circle cx={0} cy={10} r={30} fill="#b02a2a" stroke={OUT} strokeWidth={6} />
              </g>
              <g transform="translate(800 1600)">
                <ellipse cx={0} cy={70} rx={110} ry={30} fill="#000" opacity={0.3} />
                <path d="M -80 60 L -60 -40 L 60 -40 L 80 60 Z" fill="#2a2630" stroke={OUT} strokeWidth={9} strokeLinejoin="round" />
                <ellipse cx={0} cy={-40} rx={60} ry={16} fill="#141218" stroke={OUT} strokeWidth={7} />
                <path d="M 10 -50 C 40 -160 90 -260 160 -320 C 110 -230 60 -140 20 -46 Z" fill="#fbf6ea" stroke={OUT} strokeWidth={6} />
              </g>
              <g transform="translate(540 1040) rotate(-3)">
                <MemoirBook w={1000} h={720} t={t} write={write} sketch={sketch} title="MEMOIRS" sub="General Thiébault · 1807" />
              </g>
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 20 · "THE BUNNIES SPLIT IN TWO AND ATTACKED FROM BOTH SIDES…" (mappa vista dall'alto) */
type P2 = {x: number; y: number};
const bez = (a: P2, b: P2, c: P2, d: P2, u: number): P2 => {
  const v = 1 - u;
  return {x: v * v * v * a.x + 3 * v * v * u * b.x + 3 * v * u * u * c.x + u * u * u * d.x, y: v * v * v * a.y + 3 * v * v * u * b.y + 3 * v * u * u * c.y + u * u * u * d.y};
};
const PARTY = {x: 540, y: 980};
const wing = (sd: number, u: number): P2 => {
  // tronco comune che sale dal basso, poi ogni ala gira attorno alla comitiva
  if (u < 0.3) return {x: 540, y: mix(2150, 1560, u / 0.3)};
  return bez({x: 540, y: 1560}, {x: 540 + sd * 360, y: 1420}, {x: 540 + sd * 420, y: 860}, {x: PARTY.x + sd * 210, y: PARTY.y + 10}, (u - 0.3) / 0.7);
};
const MAPBUNS = Array.from({length: 40}, (_, i) => {
  const r = rand(i * 13 + 5);
  return {sd: i % 2 ? 1 : -1, lag: (i >> 1) * 0.028 + r() * 0.02, jit: (r() - 0.5) * 90, ph: r(), col: FURS7[Math.floor(r() * 7)]};
});
const FURCOL: Record<RabbitFur, string> = {white: '#f3eee4', cream: '#efd7ae', grey: '#a9a9b4', brown: '#a87b53', black: '#433c40', dutch: '#f3eee4', spotted: '#f3eee4', hare: '#9a7146'};
export const FlankScene: React.FC<{t: number}> = ({t}) => {
  const prog = (lag: number) => clamp(ramp(t, S.flank - 0.2, C.both + 0.25, 'none') * 1.25 - lag);
  const arrow = ramp(t, C.split, C.both, 'power1.inOut');
  const panic = t > C.both;
  return (
    <Shot2D
      id="flank"
      t={t}
      camFn={(tt) => camAt(tt, [[S.flank, {x: 540, y: 1300, z: 0.95}], [C.split + 0.2, {x: 540, y: 1220, z: 0.98}, 'sine.inOut'], [C.both + 0.2, {x: 540, y: 1080, z: 1.16}, 'power2.inOut'], [S.army, {x: 540, y: 1060, z: 1.2}]])}
      bg="#7c9a48"
      hand={0.5}
      layers={[
        {
          depth: 1,
          node: (
            <g>
              {/* prato visto dall'alto, colorato come una mappa di battaglia */}
              <rect x={-600} y={-600} width={2300} height={3300} fill="#8aa555" />
              {Array.from({length: 60}, (_, i) => {
                const r = rand(i + 900);
                return <ellipse key={i} cx={-400 + r() * 1900} cy={-400 + r() * 3000} rx={60 + r() * 160} ry={40 + r() * 100} fill={r() < 0.5 ? '#9cb763' : '#76924a'} opacity={0.6} />;
              })}
              {Array.from({length: 220}, (_, i) => {
                const r = rand(i + 2000);
                const x = -400 + r() * 1900;
                const y = -400 + r() * 3000;
                return <path key={`g${i}`} d={`M ${x} ${y} l -6 -10 M ${x} ${y} l 6 -10`} stroke="#5f7d36" strokeWidth={4} />;
              })}
              {/* bosco in alto e gabbie aperte in basso */}
              {Array.from({length: 12}, (_, i) => <circle key={`t${i}`} cx={-300 + i * 160} cy={-120 + (i % 2) * 40} r={120} fill="#4f6a3a" stroke={OUT} strokeWidth={6} />)}
              {[-200, 120, 960, 1280].map((x) => <rect key={x} x={x} y={2060} width={180} height={120} rx={10} fill="#a8774a" stroke={OUT} strokeWidth={7} />)}
              {/* frecce a inchiostro rosso della manovra */}
              {[-1, 1].map((sd) => {
                const pts = Array.from({length: 30}, (_, i) => wing(sd, 0.3 + (i / 29) * 0.68));
                const d = `M ${pts.map((p) => `${p.x + sd * 70} ${p.y + 40}`).join(' L ')}`;
                return (
                  <g key={sd}>
                    <path d={d} stroke="#b02a2a" strokeWidth={22} fill="none" strokeLinecap="round" strokeDasharray={`${arrow * 1700} 2000`} opacity={0.85} />
                    {arrow > 0.95 && (
                      <path d={`M ${pts[29].x + sd * 70 - sd * 50} ${pts[29].y + 10} L ${pts[29].x + sd * 70} ${pts[29].y + 40} L ${pts[29].x + sd * 70 - sd * 40} ${pts[29].y + 90}`} stroke="#b02a2a" strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    )}
                  </g>
                );
              })}
              <text x={540} y={2010} textAnchor="middle" fontFamily={FONT_HAND} fontSize={64} fill="#3a2216" opacity={ramp(t, S.flank, S.flank + 0.3)}>the bunnies</text>
              {/* la comitiva vista dall'alto: Napoleone (bicorno), Berthier (piume), due granatieri */}
              <g transform={`translate(${PARTY.x} ${PARTY.y}) scale(1.5)`}>
                {[[-160, 50, 'gren'], [120, -60, 'gren'], [-70, -50, 'ber'], [30, 40, 'nap']].map(([dx, dy, k], i) => (
                  <g key={i} transform={`translate(${(dx as number) + (panic ? Math.sin(t * 40 + i) * 6 : 0)} ${dy}) rotate(${k === 'nap' && panic ? (t - C.both) * 500 : 0})`}>
                    <ellipse cx={0} cy={0} rx={46} ry={34} fill="#2a4682" stroke={OUT} strokeWidth={7} />
                    {k === 'nap' && <path d="M -64 6 Q 0 -60 64 6 Q 0 -14 -64 6 Z" fill="#141318" stroke="#e2b84a" strokeWidth={6} />}
                    {k === 'ber' && <path d="M -60 6 Q 0 -60 60 6 Q 0 -14 -60 6 Z" fill="#141318" stroke="#fffaf0" strokeWidth={8} />}
                    {k === 'gren' && <g><ellipse cx={18} cy={0} rx={22} ry={18} fill="#141318" stroke={OUT} strokeWidth={5} /><path d="M 30 -10 l 14 -8" stroke="#c0392b" strokeWidth={8} strokeLinecap="round" /></g>}
                  </g>
                ))}
              </g>
              {/* i conigli: tronco comune, poi le due ali */}
              {MAPBUNS.map((b, i) => {
                const u = prog(b.lag);
                if (u <= 0) return null;
                const p = wing(b.sd, Math.min(u, 0.999));
                const q = wing(b.sd, Math.min(u + 0.01, 1));
                const a = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI;
                const nx = -(q.y - p.y);
                const ny = q.x - p.x;
                const nl = Math.hypot(nx, ny) || 1;
                const j = b.jit * (u < 0.3 ? 1 : 0.6);
                return <TopBunny key={i} x={p.x + (nx / nl) * j} y={p.y + (ny / nl) * j} a={a} s={1.25} ph={b.ph + t * 3.4} col={FURCOL[b.col]} />;
              })}
              {/* carta antica sopra tutto: tinta e bordi bruciati */}
              <rect x={-600} y={-600} width={2300} height={3300} fill="#f0d9a0" opacity={0.18} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 21 · "LIKE A REAL ARMY." */
export const ArmyScene: React.FC<{t: number}> = ({t}) => {
  const beat = (t - S.army) * 2.4;
  const salute = t > C.army;
  const rows = [
    {y: 1120, s: 0.34, n: 9, x0: 140, dx: 100},
    {y: 1250, s: 0.42, n: 7, x0: 160, dx: 125},
    {y: 1420, s: 0.55, n: 5, x0: 170, dx: 175},
  ];
  return (
    <Shot2D
      id="army"
      t={t}
      camFn={(tt) => ({x: 560, y: 1150, z: mix(1.3, 1.42, ramp(tt, S.army, S.painting, 'sine.inOut'))})}
      bg="#e7ab6c"
      layers={meadowLayers({
        t,
        rows: 5,
        mid: (
          <g>
            {/* il generale coniglio in piedi su una gabbia, col bicorno */}
            <g transform="translate(760 1060)">
              <rect x={-120} y={-150} width={240} height={150} rx={10} fill="#a8774a" stroke={OUT} strokeWidth={8} />
              <Rabbit2 x={0} y={-150} s={0.5} dir={-1} t={t} rear={1} hat="bicorne" fur="black" seed={95} expr="angry" earPerk={salute ? 1 : 0} />
            </g>
            {rows.map((r, ri) =>
              Array.from({length: r.n}, (_, i) => {
                const x = r.x0 + i * r.dx + (ri % 2) * 30;
                const special = ri === 2 && (i === 0 || i === 4);
                return (
                  <g key={`${ri}${i}`} transform={`translate(${x} ${r.y}) scale(${r.s})`}>
                    <Rabbit t={t} view="front" phase={beat + (ri * 0.07)} stride={0} fur={FURS7[(i * 3 + ri) % 7]} seed={ri * 20 + i} expr="angry" hat={ri === 2 && !special ? 'shako' : undefined} earPerk={salute ? 1 : 0} />
                    {special && i === 0 && (
                      <g transform="translate(150 -60)">
                        <rect x={-50} y={-70} width={100} height={70} fill="#2d4f9a" stroke={OUT} strokeWidth={7} />
                        <ellipse cx={0} cy={-70} rx={50} ry={14} fill="#efe2c2" stroke={OUT} strokeWidth={6} />
                        <path d={`M -20 ${-90 - Math.abs(Math.sin(t * 15)) * 30} L 0 -76 M 26 ${-90 - Math.abs(Math.cos(t * 15)) * 30} L 6 -76`} stroke={OUT} strokeWidth={8} strokeLinecap="round" />
                      </g>
                    )}
                    {special && i === 4 && (
                      <g transform="translate(-130 -60)">
                        <rect x={-8} y={-420} width={16} height={430} fill="#6b4a2e" stroke={OUT} strokeWidth={6} />
                        <path d={`M 8 -410 Q 90 ${-430 + Math.sin(t * 6) * 14} 190 -410 L 190 -290 Q 90 ${-310 + Math.sin(t * 6 + 1) * 14} 8 -290 Z`} fill="#fbf6ea" stroke={OUT} strokeWidth={7} />
                        <g transform="translate(100 -350) rotate(-60) scale(0.3)"><Carrot len={220} t={t} /></g>
                      </g>
                    )}
                  </g>
                );
              }),
            )}
          </g>
        ),
      })}
    />
  );
};

/* ---------------------------------------------------------------- 22 · "THE MAN WHO CONQUERED HALF OF EUROPE… RETREATS." */
export const PaintingScene: React.FC<{t: number}> = ({t}) => {
  const run = t > C.retreats - 0.05;
  const rt = t - (C.retreats - 0.05);
  const jumpU = clamp(rt / 0.35);
  const nx = run ? 540 - (rt < 0.35 ? jumpU * 120 : 120 + stepX(rt - 0.35, 2.4, 0.62)) : 540;
  const ny = run ? (rt < 0.35 ? mix(780, 1300, jumpU) - Math.sin(jumpU * Math.PI) * 160 : 1300) : 780;
  const flagFall = ramp(t, C.retreats + 0.05, C.retreats + 0.6, 'power2.in');
  const chasers: Bun[] = [0, 1, 2].map((i) => ({x0: 1250 + i * 160, y: 1330, s: 0.42, f: 3.4, ph0: i * 0.3, t0: C.retreats + 0.3, dir: -1, k: 1.4, fur: FURS7[i + 2], seed: 120 + i, expr: 'angry'}));
  return (
    <Shot2D
      id="painting"
      t={t}
      camFn={(tt) => camAt(tt, [[S.painting, {x: 540, y: 760, z: 1.0}], [C.europe + 0.2, {x: 540, y: 700, z: 1.2}, 'sine.inOut'], [C.retreats + 0.05, {x: 520, y: 860, z: 0.96}, 'power3.out'], [S.carriage, {x: 480, y: 880, z: 0.94}]])}
      bg="#2f3a2a"
      hand={0.4}
      layers={[
        {
          depth: 1,
          node: (
            <g>
              {/* parete di palazzo: tappezzeria verde a rombi e zoccolo di legno */}
              <rect x={-500} y={-400} width={2100} height={2800} fill="#3d5136" />
              {Array.from({length: 120}, (_, i) => <path key={i} d={`M ${-500 + (i % 12) * 180} ${-400 + Math.floor(i / 12) * 200} l 90 100 l -90 100 l -90 -100 z`} fill="none" stroke="#4d6544" strokeWidth={6} />)}
              <rect x={-500} y={1340} width={2100} height={1100} fill="#5a3a24" />
              <rect x={-500} y={1330} width={2100} height={24} fill="#c9a03a" stroke={OUT} strokeWidth={5} />
              <g transform="translate(540 1110)">
                <HeroCanvas w={700} h={860} t={t}>
                  {!run && (
                    <g>
                      <g transform="translate(150 -330)"><Flag t={t} w={170} h={110} pole={460} seed={7} wind={1.4} /></g>
                    </g>
                  )}
                </HeroCanvas>
              </g>
              <rect x={400} y={1170} width={280} height={60} rx={8} fill="#c9a03a" stroke={OUT} strokeWidth={6} />
              <text x={540} y={1212} textAnchor="middle" fontFamily="serif" fontWeight={700} fontSize={30} fill="#3a2216" letterSpacing={3}>THE CONQUEROR</text>
              {/* la bandiera cade fuori dal quadro quando lui scappa */}
              {run && flagFall < 1 && (
                <g transform={`translate(${690} ${780 + flagFall * 520}) rotate(${flagFall * 80})`}>
                  <g transform="translate(0 -330)"><Flag t={t} w={170} h={110} pole={460} seed={7} /></g>
                </g>
              )}
              {/* Napoleone: eroico sulla roccia, poi salta fuori dal quadro e scappa */}
              {run && rt > 0.35 && <CoatTails x={nx} y={ny} s={0.62} t={t} dir={-1} />}
              <Who2
                who="napoleon" x={nx} y={ny} s={0.62} expr={run ? 'worried' : 'smug'} side={run && rt > 0.2 ? -1 : undefined} walk={run && rt > 0.35 ? stepPhase(rt - 0.35, 2.4) : undefined}
                armR={run ? 20 : 150} armL={run ? 20 : 30} look={run ? -0.9 : 0.4} lookY={run ? 0 : -0.4} shadow={run} t={t} seed={2}
              />
              <Herd t={t} buns={chasers} puffs={false} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 23 · "THE STORY GOES, HE DOVE INTO HIS CARRIAGE… WITH BUNNIES RIGHT BEHIND HIM." */
const CAR = {x: 720, y: 1460, s: 0.85};
const RUNF = 2.2;
const runStart = DIVE - 1.3;
const napRunX = (t: number) => 560 - stepX(DIVE - t, RUNF, 0.82);
const LEAPS = [C.with + 0.25, C.bunnies3 + 0.1, C.behind, C.behind + 0.22];
export const CarriageScene: React.FC<{t: number}> = ({t}) => {
  const door = 1 - ramp(t, SLAM - 0.1, SLAM, 'power3.in');
  const leave = Math.max(0, t - (C.himEnd - 0.1));
  const cx = CAR.x + leave * leave * 1100;
  const rock = LEAPS.reduce((a, at) => a + wob(t, at + 0.25, 4, 3, 4), 0) + wob(t, SLAM, 5, 3, 4) + wob(t, DIVE + 0.3, 3, 3, 4) - leave * 6;
  const wheel = ((cx - CAR.x) / (150 * CAR.s)) * 57.3;
  const diveU = clamp((t - DIVE) / 0.32);
  const window = {x: cx, y: CAR.y - 515 * CAR.s};
  return (
    <Shot2D
      id="carriage"
      t={t}
      camFn={(tt) => camAt(tt, [[S.carriage, {x: 560, y: 1230, z: 1.26}], [DIVE, {x: 640, y: 1215, z: 1.3}, 'sine.inOut'], [C.behind, {x: 680, y: 1215, z: 1.34}], [S.waterloo, {x: 820, y: 1215, z: 1.24}, 'power2.in']])}
      bg="#e7ab6c"
      hand={0.9}
      layers={meadowLayers({
        t,
        rows: 4,
        y1: 1300,
        back: <g />,
        mid: (
          <g>
            {/* strada sterrata */}
            <path d="M -800 1380 Q 540 1340 2000 1380 L 2000 1620 Q 540 1580 -800 1620 Z" fill="#c9a46a" />
            {Array.from({length: 40}, (_, i) => <ellipse key={i} cx={-700 + i * 70} cy={1450 + ((i * 37) % 120)} rx={16} ry={6} fill="#a8834e" />)}
            {/* polvere quando parte */}
            {leave > 0 && Array.from({length: 8}, (_, i) => <circle key={`d${i}`} cx={cx - 420 - i * 60} cy={CAR.y - 30 - i * 8} r={30 + i * 10 + leave * 60} fill="#d9bf8a" opacity={Math.max(0, 0.7 - i * 0.07)} />)}
            <g transform={`translate(${cx} ${CAR.y}) scale(${CAR.s})`}>
              <Carriage t={t} door={door} rock={rock} wheel={wheel}>
                {/* dentro: le orecchie dei conigli che spuntano */}
                {LEAPS.map((at, i) => (t > at + 0.3 ? <g key={i} transform={`translate(${-60 + i * 40} -470) scale(0.28)`}><Rabbit t={t} view="back" fur={FURS7[i]} seed={130 + i} shadow={false} /></g> : null))}
              </Carriage>
            </g>
            {/* Napoleone corre e si tuffa */}
            {t < DIVE && t >= runStart - 0.6 && (
              <g>
                <CoatTails x={napRunX(t)} y={CAR.y} s={0.82} t={t} />
                <Who2 who="napoleon" x={napRunX(t)} y={CAR.y} s={0.82} expr="worried" side={1} walk={stepPhase(t, RUNF)} look={-0.9} t={t} seed={2} />
              </g>
            )}
            {t >= DIVE && diveU < 1 && (
              <g transform={`translate(${mix(560, cx - 20, diveU)} ${mix(CAR.y, CAR.y - 380, diveU) - Math.sin(diveU * Math.PI) * 220}) rotate(${diveU * 80}) scale(${0.82 * (1 - diveU * 0.25)})`}>
                <Who2 who="napoleon" x={0} y={0} s={1} expr="surprised" side={1} armL={150} armR={150} t={t} shadow={false} seed={2} />
              </g>
            )}
            {/* i conigli che lo inseguono e saltano dentro dal finestrino */}
            {LEAPS.map((at, i) => {
              const runIn = at - 0.7;
              if (t < runIn || t > at + 0.32) return null;
              if (t < at) {
                const x = mix(-200, 520 - i * 10, (t - runIn) / 0.7);
                return <Rabbit2 key={i} x={x} y={CAR.y + 10} s={0.42} dir={1} t={t} phase={(t - runIn) * 3.4 + i * 0.3} stride={1.4} fur={FURS7[i]} seed={130 + i} expr="angry" />;
              }
              const u = clamp((t - at) / 0.32);
              const wx = window.x - 20 + i * 12;
              return <Rabbit2 key={i} x={mix(520, wx, u)} y={mix(CAR.y + 10, window.y + 50, u) - Math.sin(u * Math.PI) * 240} s={0.42 * (1 - u * 0.3)} dir={1} rot={mix(-20, 30, u)} t={t} phase={0.3} fur={FURS7[i]} seed={130 + i} expr="angry" />;
            })}
          </g>
        ),
      })}
    />
  );
};

/* ---------------------------------------------------------------- 24 · "FORGET WATERLOO." */
export const WaterlooScene: React.FC<{t: number}> = ({t}) => {
  const kick = C.waterloo + 0.35;
  const bun: Bun = {x0: -60, y: 1440, s: 0.5, f: 3.2, ph0: 0.2, t0: S.waterloo, dir: 1, k: 1.5, fur: 'white', seed: 140, stop: kick - 0.25, expr: 'angry'};
  const flip = ramp(t, kick, kick + 0.55, 'back.out(1.4)');
  return (
    <Shot2D
      id="waterloo"
      t={t}
      camFn={(tt) => ({x: 560, y: 1250, z: mix(1.22, 1.3, ramp(tt, S.waterloo, S.hair, 'sine.inOut'))})}
      bg="#e7ab6c"
      layers={meadowLayers({
        t,
        rows: 5,
        mid: (
          <g>
            <path d="M -800 1400 Q 540 1360 2000 1400 L 2000 1640 Q 540 1600 -800 1640 Z" fill="#c9a46a" />
            <g transform={`translate(640 1470) rotate(${wob(t, kick, 3, 3, 4)}) scale(1.2)`}>
              <RoadSign front={['WATERLOO', '1815 →']} back={['BUNNIES', '1807']} flip={flip} swing={wob(t, kick + 0.5, 6, 2, 3)} />
            </g>
            <Rabbit2 x={Math.min(bunX(bun, t), 420)} y={1460} s={0.5} dir={1} t={t} phase={t < kick - 0.2 ? (t - S.waterloo) * 3.2 + 0.2 : undefined} stride={1.5} expr={t > kick ? 'sly' : 'angry'} fur="white" seed={140} sq={wob(t, kick, 0.4, 5, 7)} />
          </g>
        ),
      })}
    />
  );
};

/* ---------------------------------------------------------------- 25–26 · DENTRO LA CARROZZA */
const CarriageInterior: React.FC<{t: number}> = ({t}) => {
  const scroll = (t * 420) % 600;
  return (
    <g>
      <rect x={-500} y={-400} width={2100} height={2800} fill="#6a1e1e" />
      {Array.from({length: 80}, (_, i) => (
        <circle key={i} cx={-460 + (i % 10) * 200 + (Math.floor(i / 10) % 2) * 100} cy={-300 + Math.floor(i / 10) * 200} r={9} fill="#3e1010" />
      ))}
      {/* finestrino con il paesaggio che scorre */}
      <g>
        <rect x={700} y={320} width={340} height={300} rx={30} fill="#f3cf94" stroke={OUT} strokeWidth={14} />
        <clipPath id="carWin">
          <rect x={700} y={320} width={340} height={300} rx={30} />
        </clipPath>
        <g clipPath="url(#carWin)">
          <rect x={700} y={500} width={340} height={140} fill="#7f9a48" />
          {Array.from({length: 5}, (_, i) => <circle key={i} cx={700 + ((i * 160 - scroll + 1200) % 600) - 60} cy={500} r={70} fill="#4f6a3a" />)}
        </g>
        <path d="M 870 320 L 870 620" stroke={OUT} strokeWidth={10} />
      </g>
      {/* schienale */}
      <rect x={-200} y={760} width={1500} height={600} rx={60} fill="#8a2a2a" stroke={OUT} strokeWidth={10} />
      {Array.from({length: 6}, (_, i) => <circle key={`b${i}`} cx={0 + i * 220} cy={980} r={12} fill="#5a1414" />)}
    </g>
  );
};
const SeatFront: React.FC = () => (
  <g>
    <rect x={-300} y={1360} width={1700} height={700} rx={40} fill="#7a2222" stroke={OUT} strokeWidth={12} />
    <rect x={-300} y={1360} width={1700} height={40} fill="#e2b84a" opacity={0.6} />
    {Array.from({length: 8}, (_, i) => <circle key={i} cx={-200 + i * 220} cy={1560} r={12} fill="#5a1414" />)}
  </g>
);

export const HairScene: React.FC<{t: number}> = ({t}) => {
  const up = spring(t, C.hare - 0.05, 0.3, 3);
  const droop = ramp(t, C.defeat, C.defeat + 0.4);
  const hx = 520;
  const s = 1.15;
  const headY = 1480 - 600 * s;
  const hairH = up * (1 - droop * 0.4) * 160;
  const shake = Math.sin(t * 50) * 3 * (1 - droop) * (t > C.hare ? 1 : 0);
  return (
    <Shot2D
      id="hair"
      t={t}
      camFn={(tt) => camAt(tt, [[S.hair, {x: 540, y: 880, z: 1.0}], [C.hare, {x: 530, y: 820, z: 1.12}, 'power2.out'], [S.ears, {x: 530, y: 840, z: 1.16}]])}
      bg="#6a1e1e"
      hand={1.1}
      layers={[
        {depth: 0.85, node: <CarriageInterior t={t} />},
        {
          depth: 1,
          node: (
            <g transform={`translate(${shake} 0)`}>
              <Who2 who="napoleonBare" x={hx} y={1480} s={s} expr={t > C.defeat ? 'sad' : t > C.hare ? 'surprised' : 'worried'} t={t} shadow={false} seed={2} />
              {/* capelli dritti dallo spavento ("hair-raising") che sollevano il bicorno */}
              {hairH > 2 && (
                <g transform={`translate(${hx} ${headY - 150 * s}) scale(${s})`}>
                  <path
                    d={`M -150 40 ${Array.from({length: 9}, (_, i) => {
                      const x = -150 + (i + 0.5) * (300 / 9);
                      const tip = -hairH * (0.75 + 0.25 * Math.sin(i * 1.7)) - 20;
                      return `L ${x - 12} 10 L ${x + Math.sin(t * 30 + i) * 4} ${tip} L ${x + 12} 10`;
                    }).join(' ')} L 150 40 Z`}
                    fill="#3a2618" stroke={OUT} strokeWidth={8} strokeLinejoin="round"
                  />
                </g>
              )}
              <g transform={`translate(${hx} ${headY - hairH * s - Math.abs(Math.sin(t * 12)) * 10 * up * (1 - droop)}) rotate(${wob(t, C.hare, 8, 3, 3)}) scale(${s})`}>
                <Bicorne />
              </g>
            </g>
          ),
        },
        {depth: 1.05, node: <SeatFront />},
      ]}
    />
  );
};

export const EarsScene: React.FC<{t: number}> = ({t}) => {
  const pop = spring(t, C.had - 0.02, 0.35, 2.6);
  const flop = wob(t, C.floppy, 26, 3.2, 3.5) + wob(t, C.ears, 18, 3.2, 4);
  return (
    <Shot2D
      id="ears"
      t={t}
      camFn={(tt) => camAt(tt, [[S.ears, {x: 560, y: 880, z: 0.98}], [C.floppy, {x: 600, y: 900, z: 1.06}, 'sine.inOut'], [S.loop, {x: 620, y: 900, z: 1.1}]])}
      bg="#6a1e1e"
      hand={0.6}
      layers={[
        {depth: 0.85, node: <CarriageInterior t={t} />},
        {
          depth: 1,
          node: (
            <g>
              <Who2 who="napoleon" x={360} y={1480} s={1.05} expr={t > C.floppy ? 'annoyed' : 'sad'} look={flick(t, [[0, 0], [C.had + 0.3, 0.95]])} t={t} shadow={false} seed={2} />
              <g transform={`translate(800 ${mix(1760, 1390, pop)})`}>
                <g transform="scale(0.95)">
                  <Rabbit t={t} view="front" ears="lop" fur="cream" seed={150} expr="happy" chew={1} earFlop={flop} shadow={false} sq={wob(t, C.had + 0.3, 0.3, 4, 6)} />
                </g>
                <g transform={`translate(70 -150) rotate(${120 + Math.sin(t * 6) * 4}) scale(0.45)`}>
                  <Carrot len={240} t={t} bite={ramp(t, C.floppy, S.loop)} />
                </g>
              </g>
            </g>
          ),
        },
        {depth: 1.05, node: <SeatFront />},
      ]}
    />
  );
};

export {FONT_TITLE, Glow, rand};
