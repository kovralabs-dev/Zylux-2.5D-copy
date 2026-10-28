import React from 'react';
import {OUT} from '../../lib/Character';
import {FONT_HAND, FONT_PRINT} from '../../lib/fonts';
import {Glint} from '../../lib/fx';
import {Cam, camAt, clamp, mix, ramp, rand} from '../../lib/kit';
import {ManBat, MoonUnicorn} from '../../lib/MoonFolk';
import {BigMoon, DuskSky, GiantTelescope, HandPress, MoonSky, MoonTree, NamePlate, NewsroomWall, OilLamp, SunPaper} from '../../lib/setsNY1835';
import {FLOOR, Shot2D, Who2, flick, handAt, land, spring, streetLayers, wob} from './common';
import {C, S} from './cues';

/* =====================================================================
 * "The Great Moon Hoax" – inquadrature 1–6:
 *  open      "Today's newspaper says there are bat-people living on the Moon…"  l'illustrazione VIVA della prima pagina
 *            (un uomo-pipistrello che vola davanti alla Luna) → la camera arretra: è il giornale dello strillone in strada.
 *            È anche il loop finale (t − durata): l'ultimo fotogramma coincide col primo.
 *  crowd     "…and New York believes every word."  fila di newyorchesi che abbassano il giornale a bocca aperta
 *  year      "It's 1835. The Sun claims"  la pressa a mano col fregio "1835", il foglio fresco con la testata
 *  herschel  "astronomer John Herschel has built a giant telescope…"  Herschel e la gru lungo il telescopio gigante
 *  point     "…and pointed it at the Moon."  il tubo ruota verso la Luna
 *  report    "Every day, a new report."  le prime pagine che cadono una sull'altra, giorno dopo giorno
 * ===================================================================== */

/* ---------------------------------------------------------------- 1 · APERTURA (e loop) */
export const PAPER = {x: 600, y: 150, w: 560, h: 784};
const ILLO_H = 392;
const ILLO = {x: PAPER.x + PAPER.w * 0.05, y: PAPER.y + PAPER.h * 0.27, w: PAPER.w * 0.9, h: ILLO_H};
const BOY = {x: 420, s: 1};

/** L'illustrazione viva della prima pagina (coordinate locali w × h): l'uomo-pipistrello davanti alla Luna. */
export const BatIllo: React.FC<{t: number; w: number; h: number}> = ({t, w, h}) => {
  const r = rand(77);
  const bx = w / 2 + Math.sin(t * 1.3) * 10;
  const by = h / 2 + 64 + Math.cos(t * 1.7) * 8;
  return (
    <g>
      <rect x={0} y={0} width={w} height={h} fill="#1d1a3e" />
      {Array.from({length: 40}, (_, i) => <circle key={i} cx={r() * w} cy={r() * h} r={0.8 + r() * 1.4} fill="#fff6dc" opacity={0.4 + 0.5 * Math.abs(Math.sin(t * (1 + r()) + i))} />)}
      <BigMoon x={w / 2} y={h / 2 - 10} r={140} glow={0.9} />
      {/* altri uomini-pipistrello lontani, in controluce */}
      {[0, 1, 2].map((i) => {
        const ph = t * 0.12 + i * 0.33;
        const x = ((ph % 1) * (w + 80)) - 40;
        const y = 70 + i * 50 + Math.sin(t * 2 + i) * 6;
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(0.045)`} opacity={0.8}>
            <ManBat t={t} flap={t * 3 + i * 0.3} expr="happy" fur="dusk" seed={i + 4} />
          </g>
        );
      })}
      <g transform={`translate(${bx} ${by}) scale(0.17) rotate(${Math.sin(t * 1.3) * 4})`}>
        <ManBat t={t} flap={t * 2.4} expr="happy" seed={1} look={0.2} />
      </g>
      {/* tratteggio da incisione sul bordo (vignetta di stampa) */}
      <rect x={0} y={0} width={w} height={h} fill="none" stroke="#000" strokeWidth={30} opacity={0.25} />
    </g>
  );
};

export const openCam = (t: number): Cam =>
  camAt(t, [
    [0, {x: ILLO.x + ILLO.w / 2, y: ILLO.y + ILLO.h / 2 - 19, z: 5.3}],
    [C.bat - 0.2, {x: ILLO.x + ILLO.w / 2 - 4, y: ILLO.y + ILLO.h / 2 - 16, z: 5.0}, 'sine.inOut'],
    [C.living + 0.1, {x: PAPER.x + PAPER.w / 2 - 60, y: 700, z: 1.5}, 'power3.inOut'],
    [C.moon1 + 0.5, {x: 600, y: 860, z: 0.86}, 'power2.inOut'],
    [S.crowd + 0.2, {x: 590, y: 880, z: 0.84}, 'sine.out'],
  ]);

const Walker: React.FC<{t: number; who: 'nyGent' | 'nyLady' | 'nyGent2' | 'nyWorker' | 'nyLady2'; x0: number; dir: 1 | -1; s: number; f?: number; seed: number}> = ({t, who, x0, dir, s, f = 1.4, seed}) => {
  const x = x0 + dir * 2 * 150 * f * s * t;
  return <Who2 who={who} x={x} y={FLOOR - 40} s={s} expr="neutral" side={dir} walk={t * Math.PI * 2 * f} t={t} seed={seed} />;
};

export const OpenScene: React.FC<{t: number}> = ({t}) => {
  const shout = t > C.living ? Math.abs(Math.sin(t * 9)) * 0.9 : 0.3 + Math.abs(Math.sin(t * 7)) * 0.3;
  const hand = handAt(BOY.x, FLOOR, BOY.s, 1, 128);
  const sway = Math.sin(t * 2.1) * 2.2;
  return (
    <Shot2D
      id="open"
      t={t}
      camFn={openCam}
      bg="#1d1f3e"
      hand={0.35}
      layers={streetLayers({
        t,
        moon: [250, 230, 110],
        lamps: [-160, 1200],
        back: (
          <g>
            <Walker t={t} who="nyGent" x0={-200} dir={1} s={0.62} seed={3} />
            <Walker t={t} who="nyLady" x0={1300} dir={-1} s={0.6} seed={4} />
          </g>
        ),
        mid: (
          <g>
            <Who2 who="newsboy" x={BOY.x} y={FLOOR} s={BOY.s} expr="excited" armR={128 + Math.sin(t * 2.1) * 4} armL={30 + Math.sin(t * 9) * 8} mouthOpen={shout} look={0.6} lookY={-0.2} t={t} seed={1} />
            {/* pila di giornali ai piedi */}
            <g transform={`translate(${BOY.x - 230} ${FLOOR})`}>
              {Array.from({length: 8}, (_, i) => <rect key={i} x={-90 + (i % 2) * 8} y={-i * 22 - 22} width={180} height={22} fill={i % 2 ? '#efe2c2' : '#e4d4ae'} stroke={OUT} strokeWidth={5} />)}
            </g>
            {/* la prima pagina tenuta in alto (l'illustrazione è viva) */}
            <g transform={`rotate(${sway} ${hand.x} ${hand.y})`}>
              <g transform={`translate(${PAPER.x} ${PAPER.y})`}>
                <SunPaper w={PAPER.w} h={PAPER.h} illoH={ILLO_H} t={t} headline="BAT-PEOPLE ON THE MOON!" sub="GREAT ASTRONOMICAL DISCOVERIES" illo={<BatIllo t={t} w={ILLO.w} h={ILLO.h} />} />
              </g>
            </g>
          </g>
        ),
      })}
    />
  );
};

/* ---------------------------------------------------------------- 2 · "AND NEW YORK BELIEVES EVERY WORD." */
const READERS: {who: 'nyGent' | 'nyLady' | 'nyWorker' | 'nyGent2' | 'nyLady2'; x: number; s: number; seed: number}[] = [
  {who: 'nyLady2', x: 60, s: 0.82, seed: 5},
  {who: 'nyGent', x: 330, s: 0.88, seed: 6},
  {who: 'nyWorker', x: 590, s: 0.84, seed: 7},
  {who: 'nyLady', x: 840, s: 0.8, seed: 8},
  {who: 'nyGent2', x: 1100, s: 0.86, seed: 9},
];
export const CrowdScene: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number): Cam => ({x: mix(420, 760, ramp(tt, S.crowd, S.year, 'sine.inOut')), y: 980, z: 0.9});
  return (
    <Shot2D
      id="crowd"
      t={t}
      camFn={camFn}
      bg="#1d1f3e"
      hand={0.5}
      layers={streetLayers({
        t,
        moon: [700, 250, 90],
        lamps: [460, 1360],
        seed: 4,
        mid: (
          <g>
            {READERS.map((p, i) => {
              const down = spring(t, C.believes + i * 0.06, 0.3, 1.8) * (1 - ramp(t, C.word + 0.05 + i * 0.04, C.word + 0.25 + i * 0.04, 'back.in(2)'));
              const py = mix(FLOOR - p.s * 600, FLOOR - p.s * 300, down);
              const shock = t > C.believes + i * 0.06 + 0.1;
              const look = flick(t, [[0, 0], [C.every1 - 0.1 + i * 0.05, i % 2 ? -0.8 : 0.8], [C.word - 0.1, 0]]);
              return (
                <g key={i}>
                  <Who2 who={p.who} x={p.x} y={FLOOR} s={p.s} expr={shock ? 'surprised' : 'neutral'} armL={34 - down * 12} armR={34 - down * 12} look={look} t={t} seed={p.seed} sq={wob(t, C.believes + i * 0.06, 0.4, 3, 6)} />
                  <g transform={`translate(${p.x} ${py}) rotate(${(i % 2 ? 3 : -3) * (1 - down)}) scale(${p.s * 0.95})`}>
                    <g transform="translate(-170 -230)">
                      <SunPaper w={340} h={470} illoH={150} t={t} seed={i + 2} headline="BAT-PEOPLE ON THE MOON!" sub="BY SIR JOHN HERSCHEL" illo={<BatIllo t={t} w={306} h={150} />} />
                    </g>
                  </g>
                </g>
              );
            })}
          </g>
        ),
      })}
    />
  );
};

/* ---------------------------------------------------------------- 3 · "IT'S 1835. THE SUN CLAIMS" */
const PRESS = {x: 540, y: 1600, s: 0.95};
export const YearScene: React.FC<{t: number}> = ({t}) => {
  const pull = ramp(t, C.y1835 - 0.12, C.y1835 + 0.08, 'power3.in') * (1 - ramp(t, C.y1835 + 0.75, C.y1835 + 1.05, 'back.out(1.6)'));
  const crest = {x: PRESS.x, y: PRESS.y - 790 * PRESS.s};
  const shake = wob(t, C.y1835 + 0.08, 8, 9, 7);
  const camFn = (tt: number): Cam =>
    camAt(tt, [
      [S.year, {x: crest.x, y: crest.y + 40, z: 2.9}],
      [C.y1835 + 0.15, {x: crest.x, y: crest.y + 60, z: 3.1}, 'sine.inOut'],
      [C.y1835 + 0.9, {x: 560, y: 1000, z: 1.0}, 'power3.inOut'],
      [S.herschel, {x: 540, y: 880, z: 1.02}, 'sine.inOut'],
    ]);
  // il foglio appena stampato si stacca dal carrello e vola verso la camera (la testata del Sun)
  const peel = ramp(t, C.the1 - 0.3, C.sun1 + 0.05, 'power3.out');
  const sheetY = mix(PRESS.y - 470 * PRESS.s, 160, peel);
  const sheetS = mix(0.32, 1.25, peel);
  const sheetSy = mix(0.15, 1, ramp(t, C.the1 - 0.3, C.the1 + 0.05, 'power2.out'));
  const worker = {x: 900, y: PRESS.y};
  return (
    <Shot2D
      id="year"
      t={t}
      camFn={camFn}
      bg="#3a2a1e"
      hand={0.4}
      layers={[
        {depth: 0.85, node: <NewsroomWall t={t} floor={PRESS.y - 40} />},
        {
          depth: 1,
          node: (
            <g>
              <rect x={-600} y={PRESS.y - 40} width={2400} height={900} fill="#4a3424" />
              {Array.from({length: 18}, (_, i) => <line key={i} x1={-600 + i * 140} x2={-800 + i * 180} y1={PRESS.y - 40} y2={PRESS.y + 800} stroke="#3a2618" strokeWidth={6} />)}
              <OilLamp x={540} y={260} t={t} />
              {/* fogli stesi ad asciugare su una corda */}
              <path d="M -200 120 Q 540 190 1300 110" stroke="#c9b48a" strokeWidth={5} fill="none" />
              {[-60, 180, 900, 1140].map((x, i) => (
                <g key={i} transform={`translate(${x} ${140 + Math.abs(x - 540) * -0.03 + 40}) rotate(${Math.sin(t * 1.5 + i) * 2})`}>
                  <rect x={-90} y={0} width={180} height={250} fill="#efe2c2" stroke={OUT} strokeWidth={5} />
                  <rect x={-70} y={20} width={140} height={22} fill="#2a1d16" opacity={0.7} />
                  {[0, 1, 2, 3, 4, 5].map((k) => <rect key={k} x={-70} y={60 + k * 28} width={140} height={8} fill="#2a1d16" opacity={0.4} />)}
                </g>
              ))}
              <g transform={`translate(${shake * 0.3} 0)`}>
                <HandPress x={PRESS.x} y={PRESS.y} s={PRESS.s} pull={pull} />
              </g>
              <Who2 who="nyWorker" x={worker.x} y={worker.y} s={0.95} expr={pull > 0.5 ? 'annoyed' : 'happy'} armL={110 + pull * 40} armR={20} tilt={-pull * 10} look={-0.7} t={t} seed={3} sq={pull * 0.3} />
              {/* il foglio che vola verso la camera */}
              {t > C.the1 - 0.3 && (
                <g transform={`translate(${PRESS.x} ${sheetY}) scale(${sheetS} ${sheetS * sheetSy}) rotate(${(1 - peel) * -8})`}>
                  <g transform="translate(-350 0)">
                    <SunPaper w={700} h={980} illoH={360} t={t} headline="GREAT ASTRONOMICAL DISCOVERIES" sub="LATELY MADE BY SIR JOHN HERSCHEL" date="NEW-YORK, TUESDAY, AUGUST 25, 1835" illo={<BatIllo t={t} w={630} h={360} />} />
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

/* ---------------------------------------------------------------- 4 · HERSCHEL E IL TELESCOPIO GIGANTE */
const SCOPE = {x: 650, y: 1560, ang: 72, len: 2600};
const scopeTip = () => {
  const a = (-SCOPE.ang * Math.PI) / 180;
  return {x: SCOPE.x + Math.cos(a) * SCOPE.len * 0.7, y: SCOPE.y - 620 + Math.sin(a) * SCOPE.len * 0.7};
};
export const HerschelScene: React.FC<{t: number}> = ({t}) => {
  const tip = scopeTip();
  const camFn = (tt: number): Cam =>
    camAt(tt, [
      [S.herschel, {x: 400, y: 1080, z: 1.12}],
      [C.has, {x: 430, y: 1060, z: 1.08}, 'sine.inOut'],
      [C.telescope + 0.2, {x: tip.x - 160, y: tip.y + 380, z: 0.66}, 'power2.inOut'],
      [S.point, {x: tip.x - 170, y: tip.y + 340, z: 0.64}, 'sine.out'],
    ]);
  const present = spring(t, C.has - 0.05, 0.4, 1.8);
  const bow = Math.sin(clamp((t - C.john) / 0.5) * Math.PI) * 8;
  return (
    <Shot2D
      id="herschel"
      t={t}
      camFn={camFn}
      bg="#1d1f3e"
      hand={0.4}
      layers={[
        {depth: 0.3, node: <DuskSky t={t} horizon={1500} x0={-1500} w={4400} moon={[1400, -300, 120]} />},
        {
          depth: 0.7,
          node: <path d="M -1600 1450 Q -600 1300 300 1420 Q 1200 1520 2600 1380 L 2600 2400 L -1600 2400 Z" fill="#2a2a46" />,
        },
        {
          depth: 1,
          node: (
            <g>
              <path d="M -1200 1560 Q 0 1500 2400 1580 L 2400 2600 L -1200 2600 Z" fill="#3a3a52" />
              <g transform={`translate(${SCOPE.x} ${SCOPE.y})`}>
                <GiantTelescope t={t} ang={SCOPE.ang} len={SCOPE.len} />
              </g>
              <g transform="translate(560 860) rotate(-3)">
                <NamePlate text="SIR JOHN HERSCHEL" sub="astronomer" w={500} />
              </g>
              <Who2 who="herschel" x={260} y={1560} s={0.86} expr={t > C.has ? 'smug' : 'happy'} armR={present * 95} armL={10} tilt={-bow} look={present > 0.5 ? 0.9 : 0.3} lookY={present > 0.5 ? -0.6 : 0} t={t} seed={2} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 5 · "…AND POINTED IT AT THE MOON." */
export const PointScene: React.FC<{t: number}> = ({t}) => {
  const base = {x: 470, y: 1700};
  const s = 0.55;
  const swing = ramp(t, C.pointed - 0.25, C.moon2 - 0.1, 'back.out(1.3)');
  const ang = mix(22, 60, swing) + wob(t, C.moon2 - 0.1, 1.2, 2, 5);
  const piv = {x: base.x, y: base.y - 620 * s};
  const a = (-60 * Math.PI) / 180;
  const moon = {x: piv.x + Math.cos(a) * 1200, y: piv.y + Math.sin(a) * 1200, r: 230};
  const camFn = (tt: number): Cam =>
    camAt(tt, [
      [S.point, {x: 720, y: 820, z: 0.72}],
      [C.moon2 - 0.1, {x: 760, y: 760, z: 0.76}, 'sine.inOut'],
      [S.report + 0.3, {x: moon.x - 40, y: moon.y + 200, z: 1.3}, 'power2.in'],
    ]);
  const crank = t * 300 * (swing < 1 && t > C.pointed - 0.25 ? 1 : 0.1);
  return (
    <Shot2D
      id="point"
      t={t}
      camFn={camFn}
      bg="#1d1f3e"
      hand={0.4}
      layers={[
        {depth: 0.35, node: <DuskSky t={t} horizon={1650} x0={-1400} w={4200} />},
        {
          depth: 1,
          node: (
            <g>
              <BigMoon x={moon.x} y={moon.y} r={moon.r} glow={1 + ramp(t, C.moon2 - 0.1, C.moon2 + 0.3) * 0.6} />
              <path d="M -1200 1700 Q 300 1640 2400 1720 L 2400 2600 L -1200 2600 Z" fill="#3a3a52" />
              <g transform={`translate(${base.x} ${base.y}) scale(${s})`}>
                <GiantTelescope t={t} ang={ang} len={2600} lensGlow={ramp(t, C.moon2 - 0.05, C.moon2 + 0.2) * 0.8} />
              </g>
              {/* Herschel alla manovella */}
              <g transform={`translate(${base.x + 300} ${base.y - 120})`}>
                <circle r={70} fill="none" stroke={OUT} strokeWidth={14} />
                <circle r={70} fill="none" stroke="#8a5a32" strokeWidth={8} />
                {[0, 60, 120].map((k) => <line key={k} x1={-70} x2={70} y1={0} y2={0} stroke="#8a5a32" strokeWidth={8} transform={`rotate(${k + crank})`} />)}
              </g>
              <Who2 who="herschel" x={base.x + 430} y={base.y} s={0.5} expr={t > C.moon2 ? 'excited' : 'happy'} armL={60 + Math.sin(crank * 0.0174) * 30} look={-0.6} lookY={-0.6} t={t} seed={2} />
              {t > C.moon2 - 0.05 && <Glint x={moon.x - 120} y={moon.y - 100} t={t} at={C.moon2} s={2.4} />}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 6 · "EVERY DAY, A NEW REPORT." */
const PAGES = [
  {head: 'GREAT ASTRONOMICAL DISCOVERIES', sub: 'LATELY MADE BY SIR JOHN HERSCHEL', day: 25, rot: -6, x: 520, y: 980},
  {head: 'FORESTS, OCEANS & BEACHES!', sub: 'SECOND REPORT FROM THE MOON', day: 26, rot: 7, x: 560, y: 940},
  {head: 'STRANGE ANIMALS SEEN!', sub: 'THIRD REPORT FROM THE MOON', day: 27, rot: -4, x: 500, y: 960},
  {head: 'MORE WONDERS TOMORROW', sub: 'FOURTH REPORT FROM THE MOON', day: 28, rot: 5, x: 545, y: 950},
];
const PageIllo: React.FC<{k: number; t: number; w: number; h: number}> = ({k, t, w, h}) => {
  if (k === 0) return <BatIllo t={t} w={w} h={h} />;
  return (
    <g>
      <MoonSky t={t} horizon={h * 0.6} x0={0} w={w} earth={k === 1 ? [w * 0.8, h * 0.2, 26] : undefined} />
      <rect x={0} y={h * 0.6} width={w} height={h} fill="#6a9a8c" />
      {k === 1 && (
        <g>
          <ellipse cx={w * 0.4} cy={h * 0.75} rx={w * 0.25} ry={h * 0.08} fill="#4fa8d8" />
          <MoonTree x={w * 0.8} y={h * 0.95} s={0.3} t={t} />
          <MoonTree x={w * 0.15} y={h * 0.92} s={0.25} t={t} seed={3} />
        </g>
      )}
      {k === 2 && <g transform={`translate(${w * 0.5} ${h * 0.92}) scale(0.32)`}><MoonUnicorn t={t} phase={t * 1.5} /></g>}
      {k === 3 && <text x={w / 2} y={h * 0.6} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize={h * 0.4} fill="#fff6dc">???</text>}
    </g>
  );
};
export const ReportScene: React.FC<{t: number}> = ({t}) => {
  const times = [S.report - 0.05, C.day - 0.05, C.new - 0.05, C.report - 0.02];
  const camFn = (tt: number): Cam => ({x: 540, y: 980, z: mix(1.0, 1.08, ramp(tt, S.report, S.unicorns)), r: mix(-2, 1, ramp(tt, S.report, S.unicorns))});
  const calDay = times.reduce((d, tm, i) => (t >= tm ? PAGES[i].day : d), 25);
  return (
    <Shot2D
      id="report"
      t={t}
      camFn={camFn}
      bg="#5a3a22"
      hand={0.3}
      layers={[
        {
          depth: 1,
          node: (
            <g>
              {/* piano della scrivania visto dall'alto */}
              <rect x={-400} y={-200} width={1900} height={2400} fill="#7a4a2a" />
              {Array.from({length: 22}, (_, i) => <path key={i} d={`M -400 ${-200 + i * 110} q 900 ${(i % 3) * 14 - 14} 1900 0`} stroke="#6a3e22" strokeWidth={8} fill="none" opacity={0.7} />)}
              <OilLamp x={540} y={-120} t={t} cone={0.5} drop={200} />
              {/* calendario da tavolo che sfoglia i giorni */}
              <g transform="translate(150 360) rotate(-8)">
                <rect x={-110} y={-130} width={220} height={250} rx={10} fill="#f4efe2" stroke={OUT} strokeWidth={7} />
                <rect x={-110} y={-130} width={220} height={70} rx={10} fill="#b8433a" stroke={OUT} strokeWidth={7} />
                <text x={0} y={-80} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={44} fill="#fff" letterSpacing={4}>AUG</text>
                <text x={0} y={70} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={130} fill="#2a1d16">{calDay}</text>
                <text x={0} y={108} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={28} fill="#5a4a3a">1835</text>
              </g>
              {PAGES.map((p, i) => {
                const tm = times[i];
                if (t < tm - 0.3) return null;
                const l = land(t, tm, 0, 0.3);
                const fall = clamp((tm - t) / 0.3);
                const sc = 1 + fall * 0.6;
                return (
                  <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${p.rot + fall * 14}) scale(${sc * l.sx} ${sc * l.sy})`}>
                    <rect x={-330} y={-460} width={700} height={980} fill="#000" opacity={0.3 * (1 - fall)} transform="translate(18 24)" />
                    <g transform="translate(-350 -490)">
                      <SunPaper w={700} h={980} illoH={360} t={t} seed={i + 1} headline={p.head} sub={p.sub} date={`NEW-YORK, AUGUST ${p.day}, 1835`} illo={<PageIllo k={i} t={t} w={630} h={360} />} />
                    </g>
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
