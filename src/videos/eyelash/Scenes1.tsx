import React from 'react';
import {Expr, OUT, stepPhase, stepX} from '../../lib/Character';
import {FONT_HAND, FONT_STENCIL, FONT_TYPE} from '../../lib/fonts';
import {Dust, Glint, Glow, LightLeak, Zoomlines, fbm} from '../../lib/fx';
import {Cam, bob, camAt, clamp, mix, ramp, snapAt} from '../../lib/kit';
import {Briefcase, CandlestickPhone, Eyelash, LetterSheet, Magnifier, NamePlate, NavySafe, RubberStamp, SteelChain, StampMark, Tweezers} from '../../lib/propsSpy';
import {Barrel, BerlinStudy, CafeTable, ColdRoom, DeskTop, FrontDesk, LondonOffice, MapTable, NavyOffice, Newspaper, NightOffice, PalmPot, SpanishStreet} from '../../lib/setsSpy';
import {Shot2D, Who2, handAt} from './common';
import {C, S} from './cues';

/* =====================================================================
 * INQUADRATURE 2.5D (1ª metà) del Short "The Eyelash Trap".
 * Luce marchio: lampada da banchiere verde / faro caldo. Scritte nel mondo: timbro "1943", targhetta d'ottone di Montagu,
 * tessera di Major Martin, timbro "FAKE" sui piani falsi, insegna del caffè.
 * ===================================================================== */

const FLOOR = 1180;
const spring = (t: number, at: number, d = 0.35) => ramp(t, at, at + d, 'back.out(2.2)');
const pop = (t: number, at: number) => (t < at ? 0 : spring(t, at, 0.3));

/* ---------------------------------------------------------------- 1 · "BRITISH SPIES ONCE CAUGHT HITLER'S AGENTS…"
 * La spia tedesca entra di soppiatto verso la valigetta; un agente britannico in controluce sulla porta; il faro la "cattura".
 * Usata anche per il LOOP (t negativo: la spia sta ancora entrando da sinistra). */
const openCam = (t: number): Cam =>
  camAt(t, [
    [-3, {x: 500, y: 880, z: 1.02, r: -1}],
    [C.caught - 0.05, {x: 540, y: 860, z: 1.12, r: 0}, 'sine.inOut'],
    [C.caught + 0.14, {x: 590, y: 760, z: 1.5, r: 1.5}, 'power3.out'],
    [S.lash + 0.4, {x: 600, y: 740, z: 1.68, r: 2}, 'sine.inOut'],
  ]);

export const OpenScene: React.FC<{t: number; id?: string}> = ({t, id = 'open'}) => {
  const f = 0.85;
  const stopAt = C.caught - 0.35;
  const walkT = Math.min(t, stopAt);
  const x = 590 + stepX(walkT - stopAt, f, 0.95);
  const walking = t < stopAt;
  const caught = t >= C.caught - 0.04;
  const spot = ramp(t, C.caught - 0.05, C.caught + 0.02, 'none');
  const brit = pop(t, C.british - 0.05);
  const spyX = Math.max(-300, x);
  return (
    <Shot2D
      id={id}
      t={t}
      camFn={openCam}
      bg="#0e1222"
      layers={[
        {
          depth: 1,
          node: (
            <NightOffice
              t={t}
              spot={spot}
              spotX={spyX + 10}
              front={
                <g>
                  {/* agente britannico in controluce sulla porta (silhouette) */}
                  {brit > 0 && (
                    <g filter={`url(#${id}sil)`} opacity={brit}>
                      <defs>
                        <filter id={`${id}sil`}>
                          <feComponentTransfer>
                            <feFuncR type="linear" slope={0.12} />
                            <feFuncG type="linear" slope={0.12} />
                            <feFuncB type="linear" slope={0.16} />
                          </feComponentTransfer>
                        </filter>
                      </defs>
                      <Who2 who="montagu" x={200} y={FLOOR - 4} s={0.95 * (0.9 + 0.1 * brit)} expr="sly" t={t} shadow={false} look={0.7} />
                    </g>
                  )}
                  {/* scrivania con la valigetta */}
                  <g transform="translate(900 876) scale(0.62)">
                    <FrontDesk t={t} lamp={false} w={920}>
                      <g transform="translate(0 -230)">
                        <Briefcase w={420} h={290} shine={spot} />
                      </g>
                    </FrontDesk>
                  </g>
                  <Who2
                    who="spy" x={spyX} y={FLOOR} s={1.02}
                    expr={caught ? 'surprised' : 'sly'}
                    side={caught ? undefined : 1}
                    walk={walking ? stepPhase(t, f) : undefined}
                    look={caught ? -0.1 : 0.8}
                    armL={caught ? mix(0, 150, spring(t, C.caught, 0.25)) : 0}
                    armR={caught ? mix(0, 150, spring(t, C.caught, 0.25)) : 0}
                    t={t}
                  />
                  {caught && <Zoomlines x={spyX} y={600} t={t} at={C.caught} d={0.4} color="#fff3cf" />}
                </g>
              }
            />
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 2 · "…WITH A SINGLE EYELASH." (macro sulla ciglia) */
export const LashScene: React.FC<{t: number}> = ({t}) => {
  const p = ramp(t, S.lash, C.eyelash + 0.05, 'power2.out');
  const lx = mix(620, 520, p) + fbm(t * 0.8, 3) * 30 * (1 - p);
  const ly = mix(260, 900, p);
  const rot = mix(-40, -8, p) + Math.sin(t * 5) * 12 * (1 - p);
  const ring = ramp(t, C.single - 0.05, C.single + 0.35, 'power2.out');
  const cam = (tt: number): Cam =>
    camAt(tt, [
      [S.lash, {x: 560, y: 760, z: 1.05}],
      [C.eyelash, {x: 600, y: 840, z: 1.5}, 'power2.inOut'],
      [S.year + 0.4, {x: 610, y: 850, z: 1.7}, 'sine.out'],
    ]);
  return (
    <Shot2D
      id="lash"
      t={t}
      camFn={cam}
      bg="#140a06"
      hand={0.6}
      layers={[
        {
          depth: 0.55,
          dof: true,
          node: (
            <g>
              <rect x={-800} y={-800} width={2700} height={3600} fill="#140a06" />
              {[[200, 300, '#ffb060'], [880, 520, '#ffd98a'], [140, 1300, '#ff8a4a'], [960, 1500, '#ffcf7a'], [520, 120, '#ffe6b0']].map(([x, y, c], i) => (
                <Glow key={i} id={`lashb${i}`} x={x as number} y={y as number} r={170 + i * 30} color={c as string} o={0.45} />
              ))}
            </g>
          ),
        },
        {
          depth: 0.8,
          dof: true,
          node: (
            <g transform="translate(140 980) rotate(-6)">
              <LetterSheet w={820} h={1080} lines={10} />
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <Glow id="lashglow" x={lx + 100} y={ly - 50} r={300} color="#ffe2a0" o={0.35} />
              <Eyelash x={lx} y={ly} rot={rot} s={1.25} glow={1} />
              <Glint x={lx + 200} y={ly - 80} t={t} at={C.eyelash - 0.08} d={0.55} s={1.4} />
              {ring > 0 && (
                <circle cx={lx + 130} cy={ly - 55} r={210} fill="none" stroke="#fff6dc" strokeWidth={9} strokeDasharray={`${ring * 1320} 1400`} strokeLinecap="round" transform={`rotate(-100 ${lx + 130} ${ly - 55})`} opacity={0.9} />
              )}
              <Dust t={t} seed={5} n={34} area={[100, 200, 900, 1300]} color="#ffe2a0" opacity={0.7} size={1.3} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 3 · "IT WAS 1943." (timbro sul fascicolo, vista dall'alto) */
export const YearScene: React.FC<{t: number}> = ({t}) => {
  const hit = C.year + 0.02;
  const down = ramp(t, S.year, hit, 'power3.in');
  const up = ramp(t, hit + 0.18, hit + 0.55, 'power2.in');
  const h = t < hit ? 1 - down : up; // 1 = in alto (vicino alla camera)
  const sc = 1 + h * 1.6;
  const cam = (tt: number): Cam =>
    camAt(tt, [
      [S.year, {x: 540, y: 820, z: 1.15, r: -4}],
      [hit, {x: 540, y: 800, z: 1.2, r: -2}, 'power2.in'],
      [S.hitler + 0.3, {x: 560, y: 780, z: 1.38, r: 1}, 'power2.out'],
    ]);
  return (
    <Shot2D
      id="year"
      t={t}
      camFn={cam}
      bg="#2a160a"
      hand={0.5}
      layers={[
        {
          depth: 1,
          node: (
            <DeskTop t={t}>
              {/* fascicolo color manila con l'etichetta */}
              <g transform="translate(150 360) rotate(-3)">
                <rect x={10} y={16} width={790} height={980} rx={10} fill="#000" opacity={0.3} />
                <path d="M 0 40 L 0 1000 L 790 1000 L 790 40 L 420 40 L 380 0 L 40 0 Z" fill="#d9b878" stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
                <rect x={60} y={90} width={420} height={70} fill="#efe2c2" stroke={OUT} strokeWidth={4} />
                <text x={80} y={138} fontFamily={FONT_TYPE} fontSize={34} fill="#2a2420">NAVAL INTELLIGENCE</text>
                <text x={395} y={300} textAnchor="middle" fontFamily={FONT_STENCIL} fontSize={64} fill="#5a3a18" opacity={0.85}>MOST SECRET</text>
                <rect x={150} y={330} width={490} height={8} fill="#5a3a18" opacity={0.6} />
              </g>
              {/* impronta del timbro */}
              {t >= hit && (
                <g transform="translate(545 840)">
                  <StampMark text="1943" p={ramp(t, hit, hit + 0.12, 'power2.out')} w={520} rot={-7} />
                </g>
              )}
              <g transform="translate(860 1240) rotate(28)">
                <rect x={-14} y={-200} width={28} height={300} rx={10} fill="#1a1a1a" stroke={OUT} strokeWidth={5} />
                <path d="M -14 100 L 0 140 L 14 100 Z" fill="#c9962e" stroke={OUT} strokeWidth={4} />
              </g>
            </DeskTop>
          ),
        },
        {
          depth: 1,
          node:
            h < 0.999 ? (
              <g>
                <ellipse cx={560} cy={860} rx={190 * (1 + h * 0.4)} ry={150 * (1 + h * 0.4)} fill="#000" opacity={0.45 * (1 - h * 0.7)} />
                <g transform={`translate(${545 + h * 60} ${840 - h * 220}) scale(${sc})`}>
                  <circle r={88} fill="#a8683a" stroke={OUT} strokeWidth={8} />
                  <circle cx={-26} cy={-26} r={26} fill="#d29a6a" opacity={0.7} />
                  <circle r={40} fill="#8a5530" stroke={OUT} strokeWidth={5} />
                </g>
              </g>
            ) : null,
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 4 · "TO FOOL HITLER," (la valigetta come esca all'amo) */
export const HitlerScene: React.FC<{t: number}> = ({t}) => {
  const drop = ramp(t, S.hitler - 0.1, C.fool + 0.1, 'back.out(1.6)');
  const sway = Math.sin((t - S.hitler) * 4.2) * 9 * (1 - ramp(t, C.fool, C.hitler + 0.6));
  const bx = 860;
  const by = mix(-200, 620, drop) + Math.sin(t * 6) * 6;
  const cam = (tt: number): Cam =>
    camAt(tt, [
      [S.hitler, {x: 600, y: 700, z: 1.28, r: 1}],
      [S.dress + 0.3, {x: 620, y: 680, z: 1.45, r: -1}, 'sine.inOut'],
    ]);
  return (
    <Shot2D
      id="hitler"
      t={t}
      camFn={cam}
      bg="#24241f"
      layers={[
        {
          depth: 1,
          node: (
            <BerlinStudy t={t}>
              <Who2 who="hitler" x={500} y={1090} s={1.02} expr={t < C.fool ? 'smug' : 'sly'} look={snapAt(t, [[0, -0.2], [C.fool - 0.15, 0.85]], 0.15)} lookY={0.15} tilt={t > C.hitler ? 6 : 0} t={t} shadow={false} />
              <g transform="translate(540 1010)">
                <MapTable w={980} />
              </g>
              {/* lenza con l'amo e la valigetta-esca */}
              <g transform={`rotate(${sway} ${bx} -400)`}>
                <line x1={bx} y1={-400} x2={bx} y2={by - 120} stroke="#e8e2d0" strokeWidth={3} />
                <path d={`M ${bx} ${by - 120} q 0 30 -18 34`} fill="none" stroke="#c9d2da" strokeWidth={6} strokeLinecap="round" />
                <g transform={`translate(${bx} ${by})`}>
                  <Briefcase w={240} h={165} shine={0.5} />
                </g>
                <Glint x={bx - 60} y={by - 70} t={t} at={C.hitler} d={0.5} s={0.8} />
              </g>
            </BerlinStudy>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 5 · "BRITAIN DRESSED A DEAD MAN AS AN OFFICER" */
export const DressScene: React.FC<{t: number}> = ({t}) => {
  const swap = C.dead + 0.12;
  const fly = ramp(t, C.dressed - 0.15, swap, 'power2.in');
  const puff = t >= swap - 0.05 && t < swap + 0.45 ? ramp(t, swap - 0.05, swap + 0.45, 'power2.out') : 0;
  const card = pop(t, C.officer - 0.05);
  const cam = (tt: number): Cam =>
    camAt(tt, [
      [S.dress, {x: 540, y: 800, z: 1.12}],
      [swap, {x: 560, y: 760, z: 1.22}, 'sine.inOut'],
      [S.chain + 0.3, {x: 600, y: 760, z: 1.36}, 'sine.out'],
    ]);
  return (
    <Shot2D
      id="dress"
      t={t}
      camFn={cam}
      bg="#5f8494"
      layers={[
        {
          depth: 1,
          node: (
            <ColdRoom t={t}>
              <Who2 who={t < swap ? 'glyndwr' : 'martin'} x={540} y={FLOOR} s={1.05} expr="asleep" pale={1} still t={t} />
              {/* l'uniforme che vola addosso */}
              {t < swap && t > C.dressed - 0.2 && (
                <g transform={`translate(${mix(-300, 540, fly)} ${mix(420, 900, fly)}) rotate(${mix(-60, 0, fly)}) scale(${mix(0.6, 1.1, fly)})`}>
                  <path d="M -130 -220 L 130 -220 L 170 160 L -170 160 Z" fill="#8a7a4a" stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
                  <path d="M -130 -220 L -260 40 L -200 70 L -110 -120 Z M 130 -220 L 260 40 L 200 70 L 110 -120 Z" fill="#7a6a3a" stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
                  {[-120, -40, 40].map((y) => (
                    <circle key={y} cx={0} cy={y} r={10} fill="#c9b27a" stroke={OUT} strokeWidth={3} />
                  ))}
                </g>
              )}
              {puff > 0 &&
                Array.from({length: 9}, (_, i) => {
                  const a = (i / 9) * Math.PI * 2;
                  const d = 80 + puff * 260;
                  return <circle key={i} cx={540 + Math.cos(a) * d} cy={820 + Math.sin(a) * d * 1.3} r={120 * (1 - puff) + 20} fill="#e9f2f6" opacity={0.85 * (1 - puff)} />;
                })}
              {/* tessera di riconoscimento */}
              {card > 0 && (
                <g transform={`translate(830 640) rotate(${mix(20, 6, card)}) scale(${card})`}>
                  <rect x={-150} y={-100} width={300} height={200} rx={12} fill="#efe2c2" stroke={OUT} strokeWidth={6} />
                  <rect x={-130} y={-78} width={92} height={116} fill="#c9bb98" stroke={OUT} strokeWidth={4} />
                  <circle cx={-84} cy={-34} r={26} fill="#e8d8c8" stroke={OUT} strokeWidth={3} />
                  <text x={34} y={-50} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={24} fill="#2a2420">MAJOR</text>
                  <text x={34} y={-14} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={26} fill="#2a2420">W. MARTIN</text>
                  <text x={34} y={22} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={18} fill="#5a4a3a">ROYAL MARINES</text>
                  <rect x={-130} y={54} width={260} height={8} rx={4} fill="#4a3f36" opacity={0.5} />
                </g>
              )}
            </ColdRoom>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 6 · "…AND CHAINED A BRIEFCASE FULL OF FAKE WAR PLANS TO HIS COAT." */
export const ChainScene: React.FC<{t: number}> = ({t}) => {
  const swingIn = ramp(t, S.chain, C.chained, 'power2.out');
  const dt = Math.max(0, t - C.chained);
  const swing = Math.sin(dt * 7) * 14 * Math.exp(-dt * 2.2) + (1 - swingIn) * 40;
  const caseX = mix(1400, 800, swingIn);
  const caseY = 1210;
  const open = ramp(t, C.briefcase - 0.05, C.briefcase + 0.25, 'back.out(1.6)') * (1 - ramp(t, C.coat - 0.1, C.coat + 0.12, 'power3.in'));
  const lock = pop(t, C.chained);
  const fake = t >= C.fake ? ramp(t, C.fake, C.fake + 0.1, 'power2.out') : 0;
  const belt = {x: 560, y: 880};
  const cam = (tt: number): Cam =>
    camAt(tt, [
      [S.chain, {x: 560, y: 760, z: 1.18, r: -2}],
      [C.chained, {x: 640, y: 900, z: 1.25, r: 1}, 'power2.inOut'],
      [C.briefcase + 0.2, {x: 760, y: 1000, z: 1.42, r: 2}, 'power2.inOut'],
      [S.beach + 0.3, {x: 780, y: 1040, z: 1.58, r: 3}, 'sine.inOut'],
    ]);
  return (
    <Shot2D
      id="chain"
      t={t}
      camFn={cam}
      bg="#5f8494"
      layers={[
        {
          depth: 1,
          node: (
            <ColdRoom t={t}>
              <Who2 who="martin" x={500} y={1610} s={1.95} expr="asleep" pale={1} still t={t} shadow={false} />
              <SteelChain x1={belt.x} y1={belt.y} x2={caseX - 10 + swing * 2} y2={caseY - 260 - open * 0} sag={60 + (1 - swingIn) * 120} link={30} />
              {lock > 0 && (
                <g transform={`translate(${belt.x} ${belt.y}) scale(${lock})`}>
                  <rect x={-34} y={-30} width={68} height={60} rx={14} fill="#9aa6b2" stroke={OUT} strokeWidth={6} />
                  <circle r={12} fill="#2a343a" />
                </g>
              )}
              {t >= C.chained && <Zoomlines x={belt.x} y={belt.y} t={t} at={C.chained} d={0.3} n={18} r0={90} color="#ffffff" />}
              <g transform={`rotate(${swing} ${caseX} ${caseY - 300}) translate(${caseX} ${caseY})`}>
                <Briefcase w={480} h={330} open={open} papers={open} />
                {open > 0.3 && (
                  <g transform={`translate(-40 ${-170 - open * 160})`}>
                    {/* mini mappa sul foglio in cima: frecce verso Grecia e Sardegna */}
                    <path d="M -60 40 Q 0 -20 60 10" fill="none" stroke="#c0392b" strokeWidth={8} strokeLinecap="round" markerEnd="" />
                    <text x={70} y={14} fontFamily={FONT_HAND} fontSize={40} fill="#c0392b">GREECE</text>
                    {fake > 0 && (
                      <g transform="translate(30 60)">
                        <StampMark text="FAKE" p={fake} w={300} rot={-12} />
                      </g>
                    )}
                  </g>
                )}
              </g>
            </ColdRoom>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 8 · "…A COUNTRY CRAWLING WITH GERMAN SPIES." */
type Pop = {at: number; x: number; y: number; s: number; expr: Expr; kind: 'window' | 'palm' | 'barrel' | 'paper' | 'awning' | 'arch' | 'street'; look?: number};

export const SpiesScene: React.FC<{t: number}> = ({t}) => {
  const a = C.country;
  const step = (C.spies2 - a) / 6;
  const pops: Pop[] = [
    {at: a + 0.05, x: 210, y: 610, s: 0.5, expr: 'sly', kind: 'window', look: 0.6},
    {at: a + step * 1, x: 980, y: 1250, s: 0.78, expr: 'surprised', kind: 'barrel'},
    {at: a + step * 2, x: 500, y: 1080, s: 0.6, expr: 'sly', kind: 'paper'},
    {at: a + step * 3, x: 1270, y: 1230, s: 0.85, expr: 'sly', kind: 'palm', look: -0.6},
    {at: a + step * 4, x: 640, y: 690, s: 0.5, expr: 'smug', kind: 'window', look: -0.5},
    {at: a + step * 5, x: 1640, y: 1225, s: 0.9, expr: 'sly', kind: 'arch', look: -0.8},
    {at: a + step * 5.5, x: 120, y: 1240, s: 0.95, expr: 'sly', kind: 'street', look: 0.5},
  ];
  const all = t >= C.spies2 - 0.05;
  const cam = (tt: number): Cam =>
    camAt(tt, [
      [S.spies, {x: 380, y: 860, z: 1.2, r: -1}],
      [C.german, {x: 900, y: 860, z: 1.14, r: 1}, 'sine.inOut'],
      [S.navy + 0.3, {x: 1040, y: 840, z: 1.02, r: 0}, 'power2.out'],
    ]);
  const shutters = [pops[0], pops[4]].map((p) => ramp(t, p.at - 0.12, p.at + 0.05, 'power2.out'));
  const person = (p: Pop, i: number) => {
    const k = pop(t, p.at);
    if (k <= 0) return null;
    const look = all ? 0 : p.look;
    const expr = all ? 'surprised' : p.expr;
    if (p.kind === 'window') return <Who2 key={i} who="spy" x={p.x} y={p.y + (1 - k) * 160} s={p.s} expr={expr} look={look} bodyless t={t + i} />;
    if (p.kind === 'barrel')
      return (
        <g key={i}>
          <defs>
            <clipPath id={`brl${i}`}>
              <rect x={p.x - 300} y={-500} width={600} height={p.y - 300 + 500} />
            </clipPath>
          </defs>
          <g clipPath={`url(#brl${i})`}>
            <Who2 who="spy" x={p.x} y={p.y + mix(520, 60, k)} s={p.s} expr={expr} look={look} t={t + i} shadow={false} />
          </g>
          <g transform={`translate(${p.x} ${p.y - 300 - k * 40}) rotate(${k * -25})`}>
            <ellipse rx={110} ry={26} fill="#a8683a" stroke={OUT} strokeWidth={7} />
          </g>
        </g>
      );
    if (p.kind === 'paper')
      return (
        <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${(1 - k) * 30}) scale(${k})`}>
          <Newspaper w={300} h={380} />
          {[-50, 40].map((ex) => (
            <g key={ex}>
              <circle cx={ex} cy={-60} r={22} fill="#fff" stroke={OUT} strokeWidth={4} />
              <circle cx={ex + (all ? 0 : 6)} cy={-58} r={9} fill="#1a1612" />
            </g>
          ))}
          <path d="M -150 -190 L -120 -270 L 120 -270 L 150 -190 Z" fill="#3a3530" stroke={OUT} strokeWidth={5} opacity={k} />
        </g>
      );
    return <Who2 key={i} who="spy" x={p.x} y={p.y} s={p.s * (0.85 + 0.15 * k)} expr={expr} look={look} tilt={p.kind === 'palm' ? -14 * k : 0} t={t + i} />;
  };
  return (
    <Shot2D
      id="spies"
      t={t}
      camFn={cam}
      bg="#5aa6e0"
      layers={[
        {
          depth: 1,
          node: (
            <SpanishStreet t={t} shutters={[shutters[0], shutters[1]]}>
              {pops.filter((p) => p.kind === 'window').map((p, i) => person(p, i))}
              <g transform="translate(980 1250)">
                <Barrel s={1.05} />
              </g>
              {person(pops[1], 1)}
              <g transform="translate(470 1240)">
                <CafeTable s={1.1} />
              </g>
              {person(pops[2], 2)}
              {person(pops[5], 5)}
              {person(pops[3], 3)}
              <g transform="translate(1210 1250)">
                <PalmPot t={t} s={1.15} />
              </g>
              {person(pops[6], 6)}
            </SpanishStreet>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 9 · "BUT THE BRIEFCASE ENDED UP WITH THE SPANISH NAVY…" */
export const NavyScene: React.FC<{t: number}> = ({t}) => {
  const into = ramp(t, C.navy - 0.25, C.navy + 0.2, 'power2.inOut');
  const door = 1 - ramp(t, C.navy + 0.25, C.navy + 0.5, 'power3.in');
  const sal = ramp(t, C.navy + 0.55, C.navy + 0.8, 'back.out(2)');
  const hand = handAt(700, FLOOR, 1.0, 1, -6);
  const cx = mix(hand.x + 10, 270, into);
  const cy = mix(hand.y + 120, 920, into) - Math.sin(into * Math.PI) * 160;
  const lift = ramp(t, C.ended, C.spanish, 'back.out(2)') * (1 - into);
  const cam = (tt: number): Cam =>
    camAt(tt, [
      [S.navy, {x: 640, y: 820, z: 1.3, r: 1}],
      [C.navy - 0.2, {x: 560, y: 820, z: 1.2, r: 0}, 'sine.inOut'],
      [S.london + 0.3, {x: 520, y: 800, z: 1.3, r: -1}, 'power2.out'],
    ]);
  return (
    <Shot2D
      id="navy"
      t={t}
      camFn={cam}
      bg="#f3eddc"
      layers={[
        {
          depth: 1,
          node: (
            <NavyOffice t={t}>
              <g transform={`translate(280 ${FLOOR})`}>
                <NavySafe open={door} w={400} h={470} />
              </g>
              <Who2 who="navyES" x={700} y={FLOOR} s={1.0} expr={t < C.navy ? 'smug' : 'happy'} look={t < C.navy - 0.3 ? 0.2 : -0.8} armR={sal > 0 ? mix(-6, 150, sal) : -6 + lift * 40} t={t} />
              {into < 0.98 && (
                <g transform={`translate(${cx} ${cy - lift * 60}) rotate(${into * -12})`}>
                  <Briefcase w={260} h={180} shine={0.4} tag />
                </g>
              )}
            </NavyOffice>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 10 · "…AND LONDON HAD NO IDEA IF ANYONE HAD READ IT." */
export const LondonScene: React.FC<{t: number}> = ({t}) => {
  const q = pop(t, C.idea - 0.05);
  const cam = (tt: number): Cam =>
    camAt(tt, [
      [S.london, {x: 540, y: 760, z: 1.08}],
      [S.plant + 0.3, {x: 520, y: 700, z: 1.32}, 'sine.inOut'],
    ]);
  return (
    <Shot2D
      id="london"
      t={t}
      camFn={cam}
      bg="#3a2416"
      hand={1.2}
      layers={[
        {
          depth: 1,
          node: (
            <LondonOffice t={t} clockSpeed={900}>
              <Who2 who="montagu" x={520} y={1080} s={1.0} expr="worried" look={snapAt(t, [[0, 0.3], [C.no, -0.4], [C.anyone, -0.9], [C.read, 0.1]], 0.12)} lookY={t > C.anyone ? 0.4 : 0} tilt={t > C.read ? -5 : 0} t={t} shadow={false} />
              <g transform="translate(540 880)">
                <FrontDesk t={t} w={980}>
                  <g transform="translate(-300 -60) scale(0.7)">
                    <CandlestickPhone />
                  </g>
                </FrontDesk>
              </g>
              {q > 0 && (
                <g transform={`translate(760 330) scale(${q}) rotate(${Math.sin(t * 5) * 5})`}>
                  <text x={0} y={0} textAnchor="middle" fontFamily={FONT_HAND} fontSize={260} fill="#fff6dc" stroke={OUT} strokeWidth={10} paintOrder="stroke">?</text>
                </g>
              )}
            </LondonOffice>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 11 · "LUCKILY, EWEN MONTAGU'S TEAM HAD HIDDEN ONE EYELASH…" (flashback) */
export const PlantScene: React.FC<{t: number}> = ({t}) => {
  const plate = pop(t, C.ewen - 0.05);
  const team = pop(t, C.team - 0.1);
  const mx = 360;
  const my = 1080;
  const raise = ramp(t, S.plant, C.hidden, 'power2.inOut');
  const arm = mix(30, 128, raise);
  const hR = handAt(mx, my, 1.0, 1, arm);
  // pinzette corte tenute in alto davanti agli occhi, con la ciglia sulla punta
  const dir = (-48 * Math.PI) / 180;
  const tip = {x: hR.x + Math.cos(dir) * 150, y: hR.y + Math.sin(dir) * 150};
  const ang = (Math.atan2(hR.y - tip.y, hR.x - tip.x) * 180) / Math.PI + 6;
  const cam = (tt: number): Cam =>
    camAt(tt, [
      [S.plant, {x: 540, y: 740, z: 1.1}],
      [C.montagu, {x: 540, y: 720, z: 1.16}, 'sine.inOut'],
      [C.one, {x: 580, y: 640, z: 1.42}, 'power2.inOut'],
      [S.fold + 0.3, {x: 600, y: 620, z: 1.55}, 'sine.out'],
    ]);
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <Shot2D
        id="plant"
        t={t}
        camFn={cam}
        bg="#3a2416"
        filter="sepia(0.55) saturate(1.15) contrast(1.06) brightness(1.04)"
        layers={[
          {
            depth: 1,
            node: (
              <LondonOffice t={t} rain={false} clockSpeed={1}>
                {team > 0 && <Who2 who="cholmondeley" x={mix(1250, 900, team)} y={1100} s={0.86} expr="happy" look={-0.8} lookY={-0.2} t={t} shadow={false} seed={3} />}
                <Who2 who="montagu" x={mx} y={my} s={1.0} expr={t < C.one ? 'sly' : 'smug'} look={0.75} lookY={-0.35} tilt={-6} armR={arm} t={t} shadow={false} />
                <g transform={`translate(${tip.x} ${tip.y}) rotate(${ang}) scale(0.5)`}>
                  <Tweezers open={0.06} />
                </g>
                <Glow id="plantglow" x={tip.x} y={tip.y} r={120} color="#fff3c4" o={0.5 * ramp(t, C.one - 0.3, C.one)} />
                <Eyelash x={tip.x - 6} y={tip.y + 4} s={0.34} rot={-30} glow={1} />
                <Glint x={tip.x + 30} y={tip.y - 20} t={t} at={C.one - 0.1} d={0.55} s={1} />
                <g transform="translate(540 880)">
                  <FrontDesk t={t} w={980} lampX={-0.4}>
                    <g transform="translate(150 -70)">
                      <rect x={-170} y={-40} width={340} height={70} rx={4} fill="#f4ead2" stroke={OUT} strokeWidth={4} transform="skewX(-20)" />
                      <rect x={-130} y={-24} width={200} height={6} rx={3} fill="#4a3f36" opacity={0.5} transform="skewX(-20)" />
                      <rect x={-130} y={-8} width={240} height={6} rx={3} fill="#4a3f36" opacity={0.5} transform="skewX(-20)" />
                    </g>
                  </FrontDesk>
                </g>
                {plate > 0 && (
                  <g transform={`translate(420 ${872}) scale(${plate * 0.9})`}>
                    <NamePlate name="EWEN MONTAGU" role="NAVAL INTELLIGENCE" w={460} />
                  </g>
                )}
              </LondonOffice>
            ),
          },
        ]}
      />
      <LightLeak t={t} o={0.55} />
    </div>
  );
};

export {bob, clamp};
