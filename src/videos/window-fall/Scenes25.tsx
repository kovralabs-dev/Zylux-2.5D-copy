import React from 'react';
import {Character, Expr, OUT, Who, stepPhase, stepX} from '../../lib/Character';
import {FONT_HAND, FONT_PRINT} from '../../lib/fonts';
import {Cam, blinkAt, bob, camAt, clamp, mix, ramp, rand, snapAt} from '../../lib/kit';
import {Shadow} from '../../lib/props';
import {Candle, EuropeMap, Lantern, Poof, Scroll, SignPost, Torch, mapXY} from '../../lib/propsMedieval';
import {Bookshelf, OldBook} from '../../lib/propsMedieval';
import {
  ArchWindow, BigDictionary, CoatOfArms, DizzyStars, DuskBackdrop, Flies, GoldFrame, HallFacade, HeavenSky, Mound, OvalPortrait, PamphletSheet, RoofLine,
  SocialLadder, Stones, ThroneRoom, WallRuler,
} from '../../lib/propsPrague';
import {World2D} from '../../lib/World2D';
import {C, S} from './cues';
import {TOTAL} from './timeline';

/* =====================================================================
 * INQUADRATURE 2.5D del Short "Window Fall" (defenestrazione di Praga, 1618).
 * Luce "marchio": lanterna/torcia calda. Scritte dentro il mondo (targa "ANNO 1618", righello dei 70 piedi,
 * cornice "THE MIRACLE", volantino "A TRUE REPORT", dizionario, targhe 1419/1618, ritratto, stemma, scala sociale).
 * Le scene 3D (caduta dalla finestra, castello di Praga, domino della guerra) sono in Scenes3D.tsx.
 * ===================================================================== */

/** Personaggio piazzato nel mondo 2D: piedi in (x, y), scala s. */
const Who2: React.FC<{
  who: Who; x: number; y: number; s?: number; expr: Expr; walk?: number; side?: number; look?: number; lookY?: number; tilt?: number; armL?: number; armR?: number;
  blink?: boolean; shadow?: boolean; mouthOpen?: number; back?: boolean; t: number; rot?: number;
}> = ({who, x, y, s = 0.95, expr, walk, side, look, lookY, tilt = 0, armL, armR, blink, shadow = true, mouthOpen, back, t, rot = 0}) => (
  <g>
    {shadow && <Shadow x={x} y={y + 6} w={150 * s} o={0.5} />}
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot} 0 -320)`}>
      <Character who={who} expr={expr} walk={walk} side={side} look={look} lookY={lookY} tilt={tilt + (walk === undefined ? bob(t, 1.2, 0.35) : 0)} armL={armL} armR={armR} blink={blink ?? blinkAt(t, 7)} mouthOpen={mouthOpen} back={back} />
    </g>
  </g>
);

const SEPIA = '0.393 0.769 0.189 0 0  0.349 0.686 0.168 0 0  0.272 0.534 0.131 0 0  0 0 0 1 0';

/* =====================================================================
 * MURO ESTERNO DEL CASTELLO (2.5D): finestra in alto, righello dei 70 piedi, mucchio sotto la finestra.
 * Il muro va da y -800 a y 2700 (terra): la camera può scorrere in verticale per tutta l'altezza.
 * ===================================================================== */
const WIN = {x: 430, y: 300, w: 280, h: 420};
const GROUND = 2700;
const MOUND = {x: 570, w: 820, h: 330};
const THREE: {who: Who; x: number}[] = [
  {who: 'regent', x: 490},
  {who: 'regent2', x: 570},
  {who: 'secretary', x: 650},
];

type ExtProps = {
  t: number; cam: Cam; id: string;
  inWindow?: {expr: Expr; look?: number}[] | null; // i tre uomini alla finestra
  noble?: Expr | null; // il nobile alla finestra
  ruler?: number; // 0 = niente righello; altrimenti piedi evidenziati (-1 nessuno)
  manure?: number;
  front?: React.ReactNode; // nodi davanti al muro (coordinate del mondo)
  behindMound?: React.ReactNode; // nodi dentro il mucchio (coperti dal mucchio)
  grey?: number; // desaturazione del mondo (fermo immagine)
};

export const Exterior2D: React.FC<ExtProps> = ({t, cam, id, inWindow = null, noble = null, ruler = 0, manure = 0, front, behindMound, grey = 0}) => (
  <World2D
    id={id}
    cam={cam}
    bg="#141c3a"
    layers={[
      {
        depth: 0.45,
        node: (
          <g>
            <DuskBackdrop x={-2000} y={-1800} w={5000} h={4200} id={`${id}sky`} />
            <RoofLine x={-1600} y={2500} w={2000} seed={3} />
            <RoofLine x={-1600} y={2700} w={2000} color="#1c1628" seed={7} />
          </g>
        ),
      },
      {
        depth: 1,
        node: (
          <g filter={grey > 0.01 ? `url(#${id}grey)` : undefined}>
            {grey > 0.01 && (
              <defs>
                <filter id={`${id}grey`}>
                  <feColorMatrix type="saturate" values={String(1 - grey * 0.85)} />
                </filter>
              </defs>
            )}
            <Stones x={200} y={-800} w={1600} h={GROUND + 800} seed={12} />
            <rect x={200} y={-800} width={40} height={GROUND + 800} fill="#000" opacity={0.35} />
            <rect x={240} y={-800} width={14} height={GROUND + 800} fill="#fff" opacity={0.08} />
            {/* targa con l'anno */}
            <g transform="translate(752 290)">
              <rect x={0} y={0} width={180} height={124} rx={12} fill="#9a8a74" stroke={OUT} strokeWidth={8} />
              <text x={90} y={40} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={28} fill="#3a2a1a" letterSpacing={6}>ANNO</text>
              <text x={90} y={102} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={58} fill="#3a2a1a" letterSpacing={3}>1618</text>
            </g>
            <g transform="translate(772 470)">
              <Torch w={140} h={300} t={t} seed={2} />
            </g>
            <ArchWindow x={WIN.x} y={WIN.y} w={WIN.w} h={WIN.h} open={1} inside="#ffcf73" />
            <defs>
              <clipPath id={`${id}win`}>
                <path d={`M ${WIN.x} ${WIN.y + WIN.h} L ${WIN.x} ${WIN.y + WIN.w / 2} A ${WIN.w / 2} ${WIN.w / 2} 0 0 1 ${WIN.x + WIN.w} ${WIN.y + WIN.w / 2} L ${WIN.x + WIN.w} ${WIN.y + WIN.h} Z`} />
              </clipPath>
            </defs>
            <g clipPath={`url(#${id}win)`}>
              {noble && <Who2 who="noble" x={610} y={830} s={0.5} expr={noble} look={0} lookY={0.6} shadow={false} t={t} />}
              {inWindow &&
                THREE.map((m, i) => <Who2 key={m.who} who={m.who} x={m.x} y={880} s={0.5} expr={inWindow[i]?.expr ?? 'worried'} look={inWindow[i]?.look} shadow={false} t={t + i} />)}
            </g>
            {ruler !== 0 && <WallRuler x={330} yTop={WIN.y + WIN.h + 20} yBottom={GROUND} feet={70} hi={ruler} />}
            {behindMound}
            <rect x={-1000} y={GROUND} width={3200} height={900} fill="#4a3a28" />
            <Mound x={MOUND.x} y={GROUND} w={MOUND.w} h={MOUND.h} manure={manure} t={t} />
          </g>
        ),
      },
      ...(front ? [{depth: 1, node: front}] : []),
    ]}
  />
);

/* ---------------------------------------------------------------- 1 · "IN 1618," (aggancio: tre uomini alla finestra) */
export const OPEN_CAM: Cam = {x: 605, y: 600, z: 1.6, r: -1};
const openState = (t: number) => ({
  inWindow: [
    {expr: 'worried' as Expr, look: snapAt(t, [[0, -0.6], [0.9, 0.4]], 0.12)},
    {expr: 'worried' as Expr, look: snapAt(t, [[0, 0.5], [1.2, -0.5]], 0.12)},
    {expr: 'surprised' as Expr, look: 0},
  ],
  noble: 'annoyed' as Expr,
});

export const Open25: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [0, OPEN_CAM],
    [S.fall, {x: 590, y: 570, z: 1.85, r: 1}, 'power2.inOut'],
  ]);
  return <Exterior2D id="open" t={t} cam={cam} {...openState(t)} />;
};

/** Loop: si torna esattamente al primo fotogramma (il tempo dell'ambiente arriva a 0 alla fine del video). */
export const Loop25: React.FC<{t: number}> = ({t}) => {
  const tau = t - TOTAL;
  const cam = camAt(t, [
    [S.loop, {x: 590, y: 540, z: 1.95, r: 2}],
    [TOTAL, OPEN_CAM, 'power2.inOut'],
  ]);
  return <Exterior2D id="loop" t={tau} cam={cam} {...openState(tau)} />;
};

/* ---------------------------------------------------------------- 3 · "…AND ALL THREE SURVIVED." (spuntano dal mucchio, storditi) */
export const Survived25: React.FC<{t: number}> = ({t}) => {
  const rises = [C.all, C.three2, C.survived];
  const cam = camAt(t, [
    [S.survived, {x: 570, y: 2340, z: 1.4, r: -2}],
    [C.survived + 0.05, {x: 570, y: 2320, z: 1.6, r: 1}, 'power3.out'],
    [S.castle, {x: 570, y: 2315, z: 1.7, r: 2}],
  ]);
  const happy = t >= C.survived + 0.35;
  return (
    <Exterior2D
      id="survived"
      t={t}
      cam={cam}
      ruler={-1}
      behindMound={
        <g>
          {THREE.map((m, i) => {
            const up = ramp(t, rises[i] - 0.08, rises[i] + 0.14, 'back.out(2.2)');
            const x = [400, 570, 740][i];
            return (
              <g key={m.who}>
                <Who2 who={m.who} x={x} y={GROUND + 40 + (1 - up) * 420} s={0.62} expr={happy ? 'happy' : 'surprised'} look={[0.5, 0, -0.5][i]} tilt={Math.sin(t * 6 + i) * 6 * (happy ? 0.3 : 1)} shadow={false} t={t} />
                {up > 0.5 && !happy && <DizzyStars x={x} y={GROUND + 40 - 0.62 * 780} t={t + i} r={80} />}
              </g>
            );
          })}
        </g>
      }
      front={<Poof x={570} y={GROUND - 200} p={ramp(t, C.and1, C.and1 + 0.7)} s={2.4} color="#c9a46a" soft />}
    />
  );
};

/* ---------------------------------------------------------------- 7 · "…AND THREW THEM OUT FROM ABOUT SEVENTY FEET UP." */
export const Threw25: React.FC<{t: number}> = ({t}) => {
  const out = (i: number) => ramp(t, C.threw - 0.05 + i * 0.12, C.threw + 0.45 + i * 0.12, 'power1.in');
  const cam = camAt(t, [
    [S.threw, {x: 570, y: 560, z: 1.7, r: 0}],
    [C.threw + 0.5, {x: 560, y: 600, z: 1.6, r: -2}, 'sine.inOut'],
    [C.seventy - 0.3, {x: 520, y: 2480, z: 1.4, r: 2}, 'power3.in'],
    [C.up + 0.08, {x: 520, y: 760, z: 1.15, r: 0}, 'power2.inOut'],
    [S.ridiculous, {x: 530, y: 740, z: 1.22, r: -1}],
  ]);
  return (
    <Exterior2D
      id="threw"
      t={t}
      cam={cam}
      ruler={t >= C.seventy ? 70 : -1}
      noble={t >= C.threw ? 'sly' : 'annoyed'}
      inWindow={t < C.threw ? [{expr: 'surprised'}, {expr: 'surprised'}, {expr: 'surprised'}] : null}
      behindMound={
        <g>
          {/* gambe che spuntano dal mucchio */}
          {[420, 560, 720].map((x, i) => (
            <g key={x} transform={`translate(${x} ${GROUND - 250}) rotate(${(i - 1) * 18})`}>
              <path d={`M -16 0 L -22 ${-120 - Math.sin(t * 8 + i) * 10} M 16 0 L 22 ${-120 + Math.sin(t * 8 + i) * 10}`} stroke={OUT} strokeWidth={12} strokeLinecap="round" />
              <ellipse cx={-24} cy={-126} rx={18} ry={10} fill="#1a1414" />
              <ellipse cx={24} cy={-126} rx={18} ry={10} fill="#1a1414" />
            </g>
          ))}
        </g>
      }
      front={
        <g>
          {t >= C.threw - 0.05 &&
            THREE.map((m, i) => {
              const p = out(i);
              if (p >= 1) return null;
              const x = mix(m.x, [200, 560, 920][i], p);
              const y = mix(860, 1500, p * p);
              return <Who2 key={m.who} who={m.who} x={x} y={y} s={mix(0.5, 1.1, p)} expr="surprised" armL={140} armR={140} rot={p * [-160, 120, 200][i]} shadow={false} t={t} />;
            })}
        </g>
      }
    />
  );
};

/* ---------------------------------------------------------------- 8 · "AND THIS IS WHERE IT GETS RIDICULOUS." (riavvolgimento e fermo immagine a mezz'aria) */
export const Ridiculous25: React.FC<{t: number}> = ({t}) => {
  const rew = ramp(t, S.ridiculous, S.ridiculous + 0.4, 'power2.out');
  const frozen = t >= S.ridiculous + 0.4;
  const cam = camAt(t, [
    [S.ridiculous, {x: 570, y: 1500, z: 1.25, r: 0}],
    [C.ridiculous, {x: 570, y: 1490, z: 1.32, r: -1}, 'sine.inOut'],
    [C.ridiculous + 0.12, {x: 580, y: 1470, z: 1.6, r: 3}, 'power4.out'],
    [S.angels, {x: 580, y: 1465, z: 1.66, r: 3.5}],
  ]);
  const look = t >= C.ridiculous;
  const jit = frozen ? 0 : 1;
  return (
    <g>
      <Exterior2D
        id="ridic"
        t={frozen ? S.ridiculous + 0.4 : t}
        cam={cam}
        ruler={-1}
        grey={rew}
        front={
          <g>
            {THREE.map((m, i) => {
              const tx = [380, 570, 760][i];
              const ty = mix(GROUND - 100, [1680, 1600, 1700][i], rew);
              return (
                <Who2
                  key={m.who}
                  who={m.who}
                  x={tx + jit * Math.sin(t * 40 + i) * 6}
                  y={ty}
                  s={0.62}
                  expr={look ? 'worried' : 'surprised'}
                  look={look ? 0 : [0.8, -0.6, 0.5][i]}
                  lookY={look ? 0 : -0.6}
                  armL={[150, 120, 160][i]}
                  armR={[110, 160, 130][i]}
                  rot={[-24, 14, -10][i] * (look ? 0.4 : 1)}
                  shadow={false}
                  t={frozen ? S.ridiculous + 0.4 : t}
                />
              );
            })}
          </g>
        }
      />
      {/* righe di riavvolgimento (stile nastro) */}
      {!frozen && (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          {Array.from({length: 7}, (_, i) => {
            const r = rand(Math.floor(t * 30) * 7 + i);
            return <rect key={i} x={0} y={r() * 1920} width={1080} height={6 + r() * 20} fill="#fff" opacity={0.25 + r() * 0.3} />;
          })}
        </svg>
      )}
    </g>
  );
};

/* =====================================================================
 * CANCELLERIA (2.5D): parete chiara e boiserie, finestra grande a destra, scrivania, lanterna.
 * ===================================================================== */
const Chancellery2D: React.FC<{t: number; cam: Cam; id: string; behindDesk?: React.ReactNode; front?: React.ReactNode}> = ({t, cam, id, behindDesk, front}) => (
  <World2D
    id={id}
    cam={cam}
    bg="#2a1a10"
    layers={[
      {
        depth: 0.85,
        dof: true,
        node: (
          <g>
            <rect x={-800} y={-800} width={2800} height={2200} fill="#d9c7a4" />
            <rect x={-800} y={1300} width={2800} height={400} fill="#5e3a22" />
            {Array.from({length: 26}, (_, i) => <rect key={i} x={-800 + i * 110 + 10} y={1320} width={90} height={360} rx={8} fill="#6b4329" stroke="#3a2216" strokeWidth={5} />)}
            <rect x={-800} y={1296} width={2800} height={18} fill="#8a5a36" />
            <ArchWindow x={760} y={480} w={300} h={680} open={1} inside="#e8a46a" />
            {/* stendardo con il leone di Boemia */}
            <g transform="translate(120 360)">
              <rect x={-12} y={-14} width={244} height={18} rx={8} fill="#5e3a22" />
              <path d="M 0 0 L 220 0 L 220 460 L 110 400 L 0 460 Z" fill="#b02a2a" stroke={OUT} strokeWidth={7} />
              <path d="M 50 250 L 40 140 L 80 190 L 110 110 L 140 190 L 180 140 L 170 250 Z" fill="#e8c14a" stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
              {[80, 110, 140].map((x) => <circle key={x} cx={x} cy={225} r={10} fill="#fffaf0" />)}
            </g>
            <rect x={-800} y={-800} width={2800} height={2200} fill="url(#chanVig)" />
            <defs>
              <radialGradient id="chanVig" cx="45%" cy="40%" r="70%">
                <stop offset="40%" stopColor="#000" stopOpacity={0} />
                <stop offset="100%" stopColor="#000" stopOpacity={0.5} />
              </radialGradient>
            </defs>
          </g>
        ),
      },
      {
        depth: 1,
        node: (
          <g>
            <Lantern x={440} y={300} t={t} floorY={1720} width={430} />
            {behindDesk}
            {/* scrivania con panno verde, carte, calamaio */}
            <rect x={150} y={1268} width={700} height={44} rx={10} fill="#2f5a3a" stroke={OUT} strokeWidth={8} />
            <rect x={170} y={1308} width={660} height={340} fill="#6b4329" stroke={OUT} strokeWidth={9} />
            {[0.25, 0.75].map((k) => <rect key={k} x={170 + 660 * k - 120} y={1340} width={240} height={270} rx={10} fill="#7a4d30" stroke="#3a2216" strokeWidth={5} />)}
            <g transform="translate(250 1262) rotate(-4)">
              <rect x={0} y={-16} width={150} height={20} fill="#f3e8cc" stroke="#8a6a3a" strokeWidth={4} />
            </g>
            <g transform="translate(680 1262)">
              <rect x={-26} y={-44} width={52} height={44} rx={8} fill="#1a1414" stroke={OUT} strokeWidth={5} />
              <path d="M 8 -40 L 60 -130" stroke="#f4f1ea" strokeWidth={9} strokeLinecap="round" />
            </g>
            <Candle x={560} y={1266} t={t} />
            {front}
          </g>
        ),
      },
    ]}
  />
);

/* ---------------------------------------------------------------- 5 · "ANGRY PROTESTANT NOBLES GRABBED TWO OF THE EMPEROR'S OFFICIALS" */
export const Nobles25: React.FC<{t: number}> = ({t}) => {
  const arrive = C.grabbed - 0.15;
  const walkT = Math.min(t, arrive) - S.nobles;
  const NOB = [
    {x1: 200, s: 0.85},
    {x1: -30, s: 0.85},
  ];
  const lift = ramp(t, C.grabbed, C.grabbed + 0.25, 'back.out(2)') * 70;
  const cam = camAt(t, [
    [S.nobles, {x: 420, y: 1180, z: 1.3, r: -1}],
    [C.grabbed + 0.05, {x: 430, y: 1160, z: 1.5, r: 1.5}, 'power3.out'],
    [S.secretary, {x: 450, y: 1150, z: 1.56, r: 2}],
  ]);
  const regExpr: Expr = t >= C.grabbed ? 'worried' : t >= C.angry ? 'surprised' : 'neutral';
  return (
    <Chancellery2D
      id="nobles"
      t={t}
      cam={cam}
      behindDesk={
        <g>
          <Who2 who="regent" x={360} y={1560 - lift} s={0.8} expr={regExpr} look={-0.7} tilt={t >= C.grabbed ? -8 : 0} armL={t >= C.grabbed ? 130 : 0} armR={t >= C.grabbed ? 130 : 0} shadow={false} t={t} />
          <Who2 who="regent2" x={600} y={1560 - lift * 0.8} s={0.8} expr={regExpr} look={-0.8} tilt={t >= C.grabbed ? 6 : 0} armL={t >= C.grabbed ? 140 : 0} armR={t >= C.grabbed ? 120 : 0} shadow={false} t={t + 1} />
        </g>
      }
      front={
        <g>
          {NOB.map((n, i) => {
            const walking = t < arrive;
            const x = n.x1 - stepX(arrive - S.nobles - walkT, 1.6, n.s);
            return walking ? (
              <Who2 key={i} who="noble" x={x} y={1760} s={n.s} expr="annoyed" walk={stepPhase(walkT, 1.6) + i * 1.3} side={1} t={t} />
            ) : (
              <Who2 key={i} who="noble" x={n.x1} y={1760} s={n.s} expr="annoyed" look={0.8} armR={130 * ramp(t, arrive, C.grabbed + 0.05, 'back.out(2)')} armL={40} t={t} />
            );
          })}
        </g>
      }
    />
  );
};

/* ---------------------------------------------------------------- 6 · "…AND THEIR SECRETARY," (nascosto dietro la scrivania) */
export const Secretary25: React.FC<{t: number}> = ({t}) => {
  const pop = ramp(t, C.secretary - 0.15, C.secretary + 0.05, 'back.out(2.5)');
  const lean = ramp(t, C.secretary + 0.05, C.secretary + 0.3, 'power3.out');
  const cam = camAt(t, [
    [S.secretary, {x: 700, y: 1200, z: 1.85, r: 2}],
    [C.secretary + 0.05, {x: 690, y: 1180, z: 2.2, r: -1}, 'power4.out'],
    [S.threw, {x: 680, y: 1175, z: 2.3, r: -2}],
  ]);
  return (
    <Chancellery2D
      id="secretary"
      t={t}
      cam={cam}
      behindDesk={<Who2 who="secretary" x={790} y={1640 + (1 - pop) * 280} s={0.75} expr="worried" look={-0.6} lookY={-0.2} shadow={false} t={t} />}
      front={lean > 0 ? <Who2 who="noble" x={mix(80, 300, lean)} y={1800} s={0.9} expr="sly" look={1} tilt={10 * lean} shadow={false} t={t} /> : null}
    />
  );
};

/* ---------------------------------------------------------------- 9 · "CATHOLICS CLAIMED ANGELS CAUGHT THEM IN MIDAIR." (quadro devozionale) */
const FRAME = {x: 100, y: 250, w: 880, h: 1100};
export const Angels25: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.angels, {x: 540, y: 880, z: 1.0, r: 0}],
    [C.caught + 0.1, {x: 540, y: 840, z: 1.1, r: 0}, 'sine.inOut'],
    [S.manure, {x: 540, y: 820, z: 1.16, r: 0}],
  ]);
  const fallP = ramp(t, S.angels, C.caught, 'power1.in');
  const swoop = ramp(t, C.angels - 0.1, C.caught, 'power2.out');
  const rise = ramp(t, C.caught, S.manure, 'sine.inOut');
  const caught = t >= C.caught;
  const MEN = [
    {x: 300, y0: 420, y1: 760},
    {x: 540, y0: 360, y1: 700},
    {x: 780, y0: 440, y1: 780},
  ];
  return (
    <World2D
      id="angels"
      cam={cam}
      bg="#1a120c"
      layers={[
        {
          depth: 0.9,
          node: (
            <g>
              <Stones x={-800} y={-800} w={2700} h={3000} seed={33} tone={['#4a4040', '#3b3333', '#2c2626']} />
              <Candle x={30} y={1560} t={t} s={1.6} />
              <Candle x={1050} y={1560} t={t + 1} s={1.6} />
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <defs>
                <clipPath id="paintClip">
                  <rect x={FRAME.x} y={FRAME.y} width={FRAME.w} height={FRAME.h} />
                </clipPath>
              </defs>
              <g clipPath="url(#paintClip)">
                <HeavenSky x={FRAME.x} y={FRAME.y} w={FRAME.w} h={FRAME.h} t={t} />
                {MEN.map((m, i) => {
                  const y = caught ? m.y1 - rise * 120 : mix(m.y0, m.y1, fallP);
                  const ax = mix(i === 1 ? m.x : m.x + (i === 0 ? -600 : 600), m.x, swoop);
                  const ay = mix(i === 1 ? m.y1 + 700 : m.y1 + 260, m.y1 + 230, swoop) - (caught ? rise * 120 : 0);
                  return (
                    <g key={i}>
                      {swoop > 0 && <Who2 who="angel" x={ax} y={ay + 230} s={0.5} expr="happy" look={0} tilt={Math.sin(t * 3 + i) * 5} armL={60 + Math.sin(t * 8 + i) * 25} armR={60 + Math.sin(t * 8 + i) * 25} shadow={false} t={t + i} />}
                      <Who2 who={THREE[i].who} x={m.x} y={y + 230} s={0.48} expr={caught ? 'happy' : 'surprised'} armL={caught ? 30 : 150} armR={caught ? 30 : 150} rot={caught ? 0 : [-20, 15, -10][i]} shadow={false} t={t} />
                    </g>
                  );
                })}
              </g>
              <GoldFrame x={FRAME.x} y={FRAME.y} w={FRAME.w} h={FRAME.h} label="THE MIRACLE" />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 10 · "PROTESTANTS CLAIMED THEY LANDED IN A GIANT PILE OF MANURE." (volantino a stampa) */
export const Manure25: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.manure, {x: 540, y: 860, z: 1.0, r: 2}],
    [C.landed, {x: 540, y: 940, z: 1.18, r: 0}, 'sine.inOut'],
    [C.manure + 0.1, {x: 540, y: 1000, z: 1.42, r: -2}, 'power3.out'],
    [S.legend, {x: 540, y: 1000, z: 1.48, r: -2.5}],
  ]);
  const IMG = {x: 110, y: 440, w: 860, h: 980};
  const grow = 0.8 + 0.35 * ramp(t, C.giant - 0.1, C.giant + 0.3, 'back.out(2)');
  const stink = ramp(t, C.manure - 0.1, C.manure + 0.3);
  const plop = (i: number) => ramp(t, C.landed - 0.25 + i * 0.12, C.landed + 0.05 + i * 0.12, 'power2.in');
  return (
    <World2D
      id="manure"
      cam={cam}
      bg="#2a1a10"
      layers={[
        {
          depth: 0.9,
          node: (
            <g>
              <rect x={-800} y={-800} width={2700} height={3000} fill="#5a3722" />
              {Array.from({length: 26}, (_, i) => <line key={i} x1={-800 + i * 110} x2={-800 + i * 110} y1={-800} y2={2200} stroke="#3a2216" strokeWidth={6} opacity={0.7} />)}
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g transform={`rotate(-2 540 900)`}>
              <PamphletSheet x={60} y={200} w={960} h={1300} title="A TRUE REPORT" sub="from Prague, 1618" />
              <defs>
                <clipPath id="pamClip">
                  <rect x={IMG.x} y={IMG.y} width={IMG.w} height={IMG.h} />
                </clipPath>
                <filter id="sepiaInk">
                  <feColorMatrix type="matrix" values={SEPIA} />
                  <feComponentTransfer>
                    <feFuncR type="linear" slope={1.1} intercept={-0.02} />
                    <feFuncG type="linear" slope={1.1} intercept={-0.02} />
                    <feFuncB type="linear" slope={1.1} intercept={-0.02} />
                  </feComponentTransfer>
                </filter>
              </defs>
              <g clipPath="url(#pamClip)" filter="url(#sepiaInk)">
                <rect x={IMG.x} y={IMG.y} width={IMG.w} height={IMG.h} fill="#e8dcc2" />
                <Stones x={IMG.x} y={IMG.y} w={IMG.w} h={700} seed={44} tone={['#8a7a66', '#7a6a58', '#6a5a4a']} />
                <rect x={IMG.x} y={IMG.y + 700} width={IMG.w} height={300} fill="#6a5a3a" />
                <g transform={`translate(540 1250) scale(${grow}) translate(-540 -1250)`}>
                  {THREE.map((m, i) => {
                    const p = plop(i);
                    const x = [400, 560, 700][i];
                    if (i === 0)
                      return (
                        <g key={i} transform={`translate(${x} ${mix(500, 1080, p)})`}>
                          <path d="M -16 0 L -26 -120 M 16 0 L 26 -120" stroke={OUT} strokeWidth={12} strokeLinecap="round" />
                          <ellipse cx={-28} cy={-126} rx={18} ry={10} fill="#1a1414" />
                          <ellipse cx={28} cy={-126} rx={18} ry={10} fill="#1a1414" />
                        </g>
                      );
                    return <Who2 key={i} who={m.who} x={x} y={mix(600, [1290, 1340][i - 1], p)} s={0.55} expr={i === 1 ? 'worried' : 'annoyed'} look={i === 1 ? 0.5 : -0.5} shadow={false} t={t + i} />;
                  })}
                  <Mound x={540} y={1250} w={720} h={360} manure={1} t={t} />
                </g>
                {stink > 0 && (
                  <g opacity={stink}>
                    <Flies x={540} y={930} t={t} n={9} r={260} />
                  </g>
                )}
              </g>
              <rect x={IMG.x} y={IMG.y} width={IMG.w} height={IMG.h} fill="none" stroke="#3a2a1a" strokeWidth={8} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 11 · "SOUNDS LIKE A SILLY LEGEND?" (Gaia legge il volantino e ride) */
export const Legend25: React.FC<{t: number}> = ({t}) => {
  const laugh = t >= C.legend;
  const cam = camAt(t, [
    [S.legend, {x: 540, y: 1360, z: 1.45, r: -2}],
    [C.legend + 0.05, {x: 540, y: 1350, z: 1.65, r: 2}, 'power3.out'],
    [S.domino, {x: 540, y: 1345, z: 1.7, r: 3}],
  ]);
  const shake = laugh ? Math.sin(t * 28) * 3 : 0;
  return (
    <World2D
      id="legend"
      cam={cam}
      bg="#1a120c"
      layers={[
        {
          depth: 0.8,
          dof: true,
          node: (
            <g>
              <rect x={-800} y={-800} width={2700} height={3200} fill="#3b2a20" />
              <g transform="translate(-60 380)">
                <Bookshelf w={520} h={900} seed={5} />
              </g>
              <g transform="translate(640 380)">
                <Bookshelf w={520} h={900} seed={9} />
              </g>
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <Lantern x={540} y={720} t={t} floorY={1760} width={380} />
              <Who2 who="gaia" x={540} y={1720} s={0.8} expr={laugh ? 'happy' : 'sly'} tilt={shake + (laugh ? -6 : 3)} mouthOpen={laugh ? 0.5 + 0.5 * Math.abs(Math.sin(t * 14)) : undefined} armL={30} armR={30} t={t} />
              <g transform={`translate(400 ${1330 + shake * 2}) rotate(${laugh ? -4 : 2})`}>
                <OldBook w={280} h={200} title={['PRAGUE', 'LEGENDS']} />
              </g>
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 13 · "ONE OF THE DEADLIEST WARS IN EUROPE'S HISTORY." (la mappa si scurisce) */
const MAP = {x: 40, y: 460, w: 1000, h: 1000};
const onMap = (lon: number, lat: number) => {
  const [mx, my] = mapXY(lon, lat);
  return {x: MAP.x + MAP.w * 0.04 + mx * 0.92, y: MAP.y + MAP.h * 0.08 + my * 0.88};
};
const BATTLES: [number, number, number][] = [
  [14.4, 50.1, 0],
  [11.5, 51.5, 0.25],
  [9, 49.5, 0.5],
  [13, 53.5, 0.75],
  [16.5, 48.3, 1.0],
  [6.5, 50.5, 1.25],
  [18.5, 52.5, 1.5],
];
export const Map25: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.map, {x: 600, y: 860, z: 1.45, r: -2}],
    [S.word, {x: 560, y: 920, z: 1.15, r: 1}, 'sine.inOut'],
  ]);
  const spread = ramp(t, S.map, S.word, 'power1.out');
  const pr = onMap(14.4, 50.1);
  return (
    <World2D
      id="map"
      cam={cam}
      bg="#2a1a10"
      layers={[
        {
          depth: 1,
          node: (
            <g>
              <rect x={-600} y={-600} width={2300} height={3200} fill="#5a3722" />
              {Array.from({length: 22}, (_, i) => <line key={i} x1={-600 + i * 110} x2={-600 + i * 110} y1={-600} y2={2600} stroke="#3a2216" strokeWidth={6} opacity={0.7} />)}
              <g transform={`translate(${MAP.x} ${MAP.y}) rotate(-1.5 500 500)`}>
                <EuropeMap w={MAP.w} h={MAP.h} />
              </g>
              <defs>
                <radialGradient id="warStain">
                  <stop offset="0%" stopColor="#5a0a0a" stopOpacity={0.85} />
                  <stop offset="60%" stopColor="#7a1010" stopOpacity={0.55} />
                  <stop offset="100%" stopColor="#7a1010" stopOpacity={0} />
                </radialGradient>
              </defs>
              <ellipse cx={pr.x - 40} cy={pr.y} rx={60 + spread * 420} ry={50 + spread * 330} fill="url(#warStain)" style={{mixBlendMode: 'multiply'}} />
              {BATTLES.map(([lon, lat, d], i) => {
                const p = ramp(t, S.map + 0.1 + d, S.map + 0.3 + d, 'back.out(3)');
                if (p <= 0) return null;
                const {x, y} = onMap(lon, lat);
                return (
                  <g key={i} transform={`translate(${x} ${y}) scale(${p})`}>
                    <circle r={30} fill="#1a1414" opacity={0.7} />
                    <path d="M -18 -18 L 18 18 M 18 -18 L -18 18" stroke="#efe0bd" strokeWidth={7} strokeLinecap="round" />
                  </g>
                );
              })}
              <g transform="translate(540 1420)">
                <rect x={-220} y={-50} width={440} height={86} rx={12} fill="#3a2418" stroke="#c9962c" strokeWidth={6} />
                <text x={0} y={14} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={50} fill="#f6d36a" letterSpacing={4}>1618 – 1648</text>
              </g>
              <Candle x={980} y={1580} t={t} s={1.6} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* =====================================================================
 * DIZIONARIO GIGANTE sul leggio (biblioteca): "defenestration", "de = out of", "fenestra = window", omino che vola fuori
 * ===================================================================== */
const DICT = {x: 120, y: 720, w: 840, h: 600};
const Dictionary2D: React.FC<{t: number; cam: Cam; id: string; open: number; head: number; defs: number; latin: number; doodle: number}> = ({t, cam, id, open, head, defs, latin, doodle}) => {
  const pw = DICT.w / 2;
  const dp = clamp(doodle, 0, 1);
  return (
    <World2D
      id={id}
      cam={cam}
      bg="#1a120c"
      layers={[
        {
          depth: 0.8,
          dof: true,
          node: (
            <g>
              <rect x={-800} y={-800} width={2700} height={3200} fill="#3b2a20" />
              <g transform="translate(-80 200)">
                <Bookshelf w={560} h={1000} seed={12} />
              </g>
              <g transform="translate(620 200)">
                <Bookshelf w={560} h={1000} seed={14} />
              </g>
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <Lantern x={540} y={260} t={t} floorY={1500} width={460} />
              <path d={`M ${DICT.x + 140} ${DICT.y + DICT.h + 40} L ${DICT.x + DICT.w - 140} ${DICT.y + DICT.h + 40} L ${DICT.x + DICT.w / 2 + 70} 1900 L ${DICT.x + DICT.w / 2 - 70} 1900 Z`} fill="#4a2e1c" stroke={OUT} strokeWidth={9} />
              <BigDictionary
                x={DICT.x}
                y={DICT.y}
                w={DICT.w}
                h={DICT.h}
                open={open}
                left={
                  <g>
                    <defs>
                      <clipPath id={`${id}head`}>
                        <rect x={20} y={40} width={(pw - 40) * head} height={120} />
                      </clipPath>
                    </defs>
                    <text x={pw / 2} y={130} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={46} fill="#2a1a10" clipPath={`url(#${id}head)`}>DEFENESTRATION</text>
                    <text x={pw / 2} y={190} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize={40} fill="#6a4a2a" opacity={head}>(noun)</text>
                    {['the act of throwing', 'someone out', 'of a window'].map((l, i) => (
                      <text key={i} x={pw / 2} y={290 + i * 62} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize={46} fill="#2a1a10" opacity={clamp(defs * 3 - i)}>{l}</text>
                    ))}
                  </g>
                }
              >
                <g>
                  <text x={pw / 2} y={100} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize={44} fill="#6a4a2a" opacity={latin > 0 ? 1 : 0}>Latin:</text>
                  {[
                    ['DE', 'out of'],
                    ['FENESTRA', 'window'],
                  ].map(([a, b], i) => (
                    <g key={i} opacity={clamp(latin * 2 - i)} transform={`translate(0 ${170 + i * 80})`}>
                      <text x={pw * 0.46} y={0} textAnchor="end" fontFamily={FONT_PRINT} fontWeight={700} fontSize={46} fill="#8e1b1b">{a}</text>
                      <text x={pw * 0.5} y={0} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize={40} fill="#2a1a10">=</text>
                      <text x={pw * 0.55} y={0} textAnchor="start" fontFamily={FONT_HAND} fontWeight={700} fontSize={44} fill="#2a1a10">{b}</text>
                    </g>
                  ))}
                  {/* scarabocchio: finestrella e omino che vola fuori */}
                  <g transform="translate(70 360)" opacity={doodle > 0 ? 1 : 0} stroke="#2a1a10" strokeWidth={5} fill="none" strokeLinecap="round">
                    <path d="M 0 180 L 0 60 A 50 50 0 0 1 100 60 L 100 180 Z" />
                    <path d="M 50 10 L 50 180 M 0 110 L 100 110" />
                    <g transform={`translate(${60 + dp * 190} ${120 - Math.sin(dp * Math.PI) * 110 + dp * dp * 60}) rotate(${dp * 300})`}>
                      <circle r={14} />
                      <path d="M 0 14 L 0 44 M 0 22 L -16 12 M 0 22 L 16 12 M 0 44 L -12 64 M 0 44 L 12 64" />
                    </g>
                    {dp > 0.1 && <path d={`M 110 110 Q ${110 + dp * 90} ${30} ${110 + dp * 180} ${100 + dp * 40}`} strokeDasharray="8 10" opacity={0.6} />}
                  </g>
                </g>
              </BigDictionary>
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 14 · "THERE'S EVEN A WORD FOR IT:" (il dizionario si apre) */
export const Word25: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.word, {x: 540, y: 1000, z: 1.12, r: -2}],
    [C.word + 0.3, {x: 540, y: 1010, z: 1.32, r: 0}, 'power2.out'],
    [S.defen, {x: 520, y: 1000, z: 1.42, r: 1}],
  ]);
  return <Dictionary2D id="word" t={t} cam={cam} open={ramp(t, C.word - 0.15, C.word + 0.25, 'power2.inOut')} head={0} defs={0} latin={0} doodle={0} />;
};

/* ---------------------------------------------------------------- 15 · "DEFENESTRATION." (la parola si scrive) */
export const Defen25: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.defen, {x: 330, y: 900, z: 2.0, r: -2}],
    [S.literally, {x: 330, y: 930, z: 2.2, r: 1}, 'sine.inOut'],
  ]);
  return <Dictionary2D id="defen" t={t} cam={cam} open={1} head={ramp(t, C.defen - 0.05, C.defenEnd + 0.05, 'none')} defs={ramp(t, C.defenEnd, C.defenEnd + 0.4)} latin={0} doodle={0} />;
};

/* ---------------------------------------------------------------- 16 · "LITERALLY, THROWING SOMEONE OUT OF A WINDOW." (latino + omino) */
export const Literally25: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.literally, {x: 740, y: 920, z: 1.9, r: 1}],
    [C.throwing + 0.3, {x: 740, y: 960, z: 1.9, r: 0}, 'sine.inOut'],
    [C.window2, {x: 750, y: 1080, z: 1.95, r: -1}, 'power2.inOut'],
    [S.prague2, {x: 750, y: 1090, z: 2.0, r: -2}],
  ]);
  return (
    <Dictionary2D
      id="literally"
      t={t}
      cam={cam}
      open={1}
      head={1}
      defs={1}
      latin={ramp(t, C.literally - 0.05, C.throwing + 0.4)}
      doodle={t >= C.window2 - 0.4 ? ramp(t, C.window2 - 0.3, C.window2 + 0.5, 'power1.in') + 0.0001 : 0}
    />
  );
};

/* ---------------------------------------------------------------- 17 · "AND PRAGUE DID IT MORE THAN ONCE." (finestre datate 1419 e 1618) */
export const Prague2_25: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.prague2, {x: 330, y: 1040, z: 1.4, r: -1}],
    [C.more + 0.1, {x: 340, y: 1030, z: 1.45, r: 0}, 'sine.inOut'],
    [C.once + 0.05, {x: 760, y: 1030, z: 1.45, r: 1}, 'power3.inOut'],
    [S.fabricius, {x: 770, y: 1025, z: 1.5, r: 1.5}],
  ]);
  const FAC = {x: 40, y: 700, w: 1000, h: 820};
  const fly = (at: number, wx: number) => {
    const p = ramp(t, at - 0.05, at + 0.7, 'power1.in');
    if (p <= 0 || p >= 1) return null;
    return <Who2 who="villager" x={wx + p * 260} y={1050 - Math.sin(p * Math.PI) * 120 + p * p * 520} s={0.35} expr="surprised" armL={150} armR={150} rot={p * 400} shadow={false} t={t} />;
  };
  return (
    <World2D
      id="prague2"
      cam={cam}
      bg="#141c3a"
      layers={[
        {
          depth: 0.6,
          node: (
            <g>
              <DuskBackdrop x={-1500} y={-1200} w={4000} h={3200} id="p2sky" />
              <RoofLine x={-1200} y={1500} w={3400} seed={11} />
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <HallFacade x={FAC.x} y={FAC.y} w={FAC.w} h={FAC.h} years={['1419', '1618']} />
              <rect x={-600} y={FAC.y + FAC.h} width={2300} height={800} fill="#4a3a28" />
              <g transform="translate(470 980)">
                <Torch w={150} h={560} t={t} seed={3} />
              </g>
              {fly(C.more, FAC.x + 250 - 90 + 90)}
              {fly(C.once, FAC.x + 750 - 90 + 90)}
              <Poof x={FAC.x + 420} y={FAC.y + FAC.h} p={ramp(t, C.more + 0.6, C.more + 1.1)} s={1} color="#c9a46a" soft />
              <Poof x={FAC.x + 920} y={FAC.y + FAC.h} p={ramp(t, C.once + 0.6, C.once + 1.1)} s={1} color="#c9a46a" soft />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 18 · "THE SECRETARY, PHILIP FABRICIUS," (ritratto che prende vita) */
export const Fabricius25: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.fabricius, {x: 540, y: 860, z: 1.05, r: -1}],
    [C.fabricius + 0.1, {x: 540, y: 820, z: 1.2, r: 1}, 'power3.out'],
    [S.ending, {x: 540, y: 815, z: 1.24, r: 1.5}],
  ]);
  const alive = t >= C.fabricius;
  const P = {cx: 540, cy: 700, rx: 290, ry: 370};
  return (
    <World2D
      id="fabricius"
      cam={cam}
      bg="#2a1a10"
      layers={[
        {
          depth: 0.85,
          dof: true,
          node: (
            <g>
              <rect x={-800} y={-800} width={2800} height={3200} fill="#c9b48a" />
              {Array.from({length: 30}, (_, i) => <rect key={i} x={-800 + i * 100} y={-800} width={50} height={3200} fill="#b8a27a" opacity={0.5} />)}
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <Lantern x={540} y={-80} t={t} floorY={1700} width={520} />
              <OvalPortrait cx={P.cx} cy={P.cy} rx={P.rx} ry={P.ry} name="PHILIP FABRICIUS" id="fabPort">
                <Who2 who="secretary" x={P.cx} y={P.cy + 470} s={0.95} expr={alive ? 'happy' : 'neutral'} look={alive ? 0 : -0.3} tilt={alive ? -6 : 0} blink={!alive ? false : undefined} shadow={false} t={t} />
              </OvalPortrait>
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 19 · "…GOT THE BEST ENDING." (se ne va camminando, felice) */
export const Ending25: React.FC<{t: number}> = ({t}) => {
  const s = 0.8;
  const x = 120 + stepX(t - S.ending, 1.2, s);
  const cam = {x: x + 160, y: 1230, z: 1.45, r: Math.sin(t * 1.4) * 1.2};
  return (
    <World2D
      id="ending"
      cam={cam}
      bg="#141c3a"
      layers={[
        {
          depth: 0.55,
          node: (
            <g>
              <DuskBackdrop x={-1500} y={-1200} w={4500} h={3400} id="endSky" />
              <RoofLine x={-1200} y={1500} w={3600} seed={21} />
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <rect x={-800} y={1560} width={3600} height={900} fill="#6a5236" />
              <rect x={-800} y={1560} width={3600} height={20} fill="#8a6a42" />
              <g transform="translate(900 1600)">
                <SignPost text="EMPEROR" dir={1} swing={Math.sin(t * 1.6) * 2} />
              </g>
              <Who2 who="secretary" x={x} y={1600} s={s} expr="happy" walk={stepPhase(t - S.ending, 1.2)} side={1} t={t} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 20 · "THE EMPEROR REWARDED HIM WITH A BRAND-NEW NOBLE TITLE:" */
export const Emperor25: React.FC<{t: number}> = ({t}) => {
  const p = ramp(t, C.title - 0.1, C.title + 0.35, 'power2.out');
  const show = ramp(t, C.brand - 0.1, C.brand + 0.15, 'back.out(2)');
  const cam = camAt(t, [
    [S.emperor, {x: 500, y: 1020, z: 1.2, r: -1}],
    [C.brand, {x: 470, y: 960, z: 1.25, r: 0}, 'sine.inOut'],
    [C.title + 0.1, {x: 400, y: 760, z: 1.5, r: 1}, 'power3.out'],
    [S.hohenfall, {x: 395, y: 755, z: 1.55, r: 1.5}],
  ]);
  return (
    <World2D
      id="emperor"
      cam={cam}
      bg="#2a0e0e"
      layers={[
        {depth: 0.85, dof: true, node: <ThroneRoom t={t} />},
        {
          depth: 1,
          node: (
            <g>
              <Lantern x={760} y={260} t={t} floorY={1640} width={420} />
              <Who2 who="emperor" x={660} y={1560} s={0.95} expr={t >= C.rewarded ? 'happy' : 'neutral'} look={-0.7} armR={0} armL={110 * ramp(t, C.rewarded - 0.1, C.rewarded + 0.2, 'back.out(2)')} t={t} />
              <Who2 who="secretary" x={250} y={1530} s={0.75} expr={t >= C.title ? 'excited' : 'worried'} look={0.8} tilt={t < C.title ? -14 : 4} t={t} />
              {show > 0 && (
                <g transform={`translate(150 ${300 + (1 - show) * 200}) scale(${0.6 + 0.4 * show})`} opacity={show}>
                  <Scroll w={420} title="PATENT OF NOBILITY" lines={['for Philip', 'Fabricius']} p={Math.max(0.04, p)} />
                </g>
              )}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 21 · "'VON HOHENFALL'… 'OF THE HIGH FALL.'" (lo stemma) */
export const Hohenfall25: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.hohenfall, {x: 540, y: 900, z: 1.2, r: -2}],
    [C.hohenfall + 0.1, {x: 540, y: 950, z: 1.02, r: 0}, 'power3.out'],
    [C.fall2 + 0.05, {x: 540, y: 980, z: 1.1, r: 2}, 'power3.out'],
    [S.ladder, {x: 540, y: 985, z: 1.14, r: 2.5}],
  ]);
  return (
    <World2D
      id="hohenfall"
      cam={cam}
      bg="#2a1a10"
      layers={[
        {
          depth: 0.8,
          node: (
            <g>
              <rect x={-800} y={-800} width={2700} height={3200} fill="#e8d8b0" />
              {Array.from({length: 24}, (_, i) => {
                const a = (i / 24) * Math.PI * 2 + t * 0.15;
                return <path key={i} d={`M 540 640 L ${540 + Math.cos(a - 0.06) * 2400} ${640 + Math.sin(a - 0.06) * 2400} L ${540 + Math.cos(a + 0.06) * 2400} ${640 + Math.sin(a + 0.06) * 2400} Z`} fill="#f6d36a" opacity={0.35} />;
              })}
            </g>
          ),
        },
        {
          depth: 1,
          node: <CoatOfArms x={540} y={620} s={1} text="VON HOHENFALL" textP={ramp(t, C.von - 0.05, C.hohenfall + 0.25, 'back.out(1.6)')} sub="OF THE HIGH FALL" subP={ramp(t, C.of2 - 0.05, C.of2 + 0.3, 'back.out(1.6)')} t={t} />,
        },
      ]}
    />
  );
};

/* =====================================================================
 * SCALA SOCIALE (mondo alto: la camera sale in verticale)
 * ===================================================================== */
const LAD = {x: 540, yBottom: 3000, h: 2400};
const RUNGS = ['PEASANT', 'SERVANT', 'CLERK', 'SECRETARY', 'KNIGHT', 'NOBLE'];
const rungY = (i: number) => LAD.yBottom - (i + 0.5) * (LAD.h / RUNGS.length);
const Ladder2D: React.FC<{t: number; cam: Cam; id: string; fab: {y: number; expr: Expr; rot?: number; arms?: number}; speed?: number}> = ({t, cam, id, fab, speed = 0}) => (
  <World2D
    id={id}
    cam={cam}
    bg="#141c3a"
    layers={[
      {
        depth: 0.6,
        node: (
          <g>
            <DuskBackdrop x={-1500} y={-600} w={4000} h={4200} id={`${id}sky`} />
            {Array.from({length: 10}, (_, i) => {
              const r = rand(i + 50);
              return (
                <g key={i} transform={`translate(${r() * 1500 - 200} ${r() * 1400 + 100})`} opacity={0.75}>
                  {[[-60, 0, 60], [0, -30, 75], [60, 0, 60]].map(([dx, dy, rr], k) => <circle key={k} cx={dx} cy={dy} r={rr} fill="#f4e4d0" />)}
                </g>
              );
            })}
          </g>
        ),
      },
      {
        depth: 1,
        node: (
          <g>
            <rect x={-800} y={LAD.yBottom} width={2700} height={900} fill="#3f5a36" />
            <SocialLadder x={LAD.x} yBottom={LAD.yBottom} h={LAD.h} labels={RUNGS} />
            {/* gli altri salgono a fatica (di spalle) */}
            {[0, 1].map((i) => {
              const step = Math.floor((t * 1.6 + i * 0.5) % 2);
              return <Who2 key={i} who="villager" x={LAD.x + (i ? 30 : -30)} y={rungY(i) + 140 - step * 30} s={0.5} expr="annoyed" back armL={150} armR={150} shadow={false} t={t} />;
            })}
            {speed > 0 &&
              Array.from({length: 10}, (_, i) => {
                const r = rand(i + 7);
                const x = LAD.x - 250 + r() * 500;
                return <line key={i} x1={x} x2={x} y1={fab.y + 100 + r() * 200} y2={fab.y + 400 + r() * 500} stroke="#fff" strokeWidth={6} opacity={0.5 * speed} />;
              })}
            <Who2 who="secretary" x={LAD.x} y={fab.y} s={0.55} expr={fab.expr} armL={fab.arms ?? 150} armR={fab.arms ?? 150} rot={fab.rot ?? 0} shadow={false} t={t} />
          </g>
        ),
      },
    ]}
  />
);

/* ---------------------------------------------------------------- 22 · "MOST PEOPLE CLIMB THE SOCIAL LADDER…" */
export const Ladder25: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.ladder, {x: 540, y: 2620, z: 1.25, r: -1}],
    [S.fellUp, {x: 540, y: 2120, z: 1.25, r: 1}, 'sine.inOut'],
  ]);
  return <Ladder2D id="ladder" t={t} cam={cam} fab={{y: rungY(3) + 180, expr: 'neutral', arms: 150}} />;
};

/* ---------------------------------------------------------------- 23 · "…HE FELL UP IT." (cade verso l'alto fino a NOBLE) */
export const FellUp25: React.FC<{t: number}> = ({t}) => {
  const up = ramp(t, C.fell - 0.05, C.it, 'power2.in');
  const y = mix(rungY(3) + 180, rungY(5) + 160, up);
  const landed = t >= C.it;
  const cam = camAt(t, [
    [S.fellUp, {x: 540, y: rungY(3) + 40, z: 1.35, r: 0}],
    [C.fell, {x: 540, y: rungY(3) + 40, z: 1.35, r: 0}],
    [C.it + 0.05, {x: 540, y: rungY(5) + 40, z: 1.4, r: 2}, 'power2.inOut'],
    [S.loop, {x: 540, y: rungY(5) + 30, z: 1.48, r: 3}],
  ]);
  return (
    <g>
      <Ladder2D id="fellup" t={t} cam={cam} fab={{y, expr: landed ? 'happy' : t >= C.fell - 0.05 ? 'surprised' : 'worried', rot: landed ? 0 : up * 180, arms: landed ? 60 : 160}} speed={landed ? 0 : up > 0 ? 1 : 0} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <Poof x={540} y={860 + (rungY(5) + 160 - (rungY(5) + 40)) * 1.4} p={ramp(t, C.it, C.it + 0.5)} s={1.2} color="#fff6e6" soft />
      </svg>
    </g>
  );
};

