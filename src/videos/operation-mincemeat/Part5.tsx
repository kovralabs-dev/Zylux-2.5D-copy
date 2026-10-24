import React from 'react';
import {Character, OUT} from '../../lib/Character';
import {FONT_HAND, FONT_PRINT, FONT_STAMP, FONT_STENCIL, FONT_TYPE} from '../../lib/fonts';
import {camAt, clamp, mix, ramp, rand} from '../../lib/kit';
import {
  ArchiveShelf, BookCover, Coffin, Cypress, DressDummy, DustMotes, Folder, Gravestone, GreekRuins, HangLamp, LAMP, Magnifier, MapArrow, OfficeWall, Paint, Photo, PlankFloor,
  PostSign, Rain, Sky, SpySilhouette, Spotlight, Stamp, StreetLamp, TankToken, TearCalendar, Typewriter, WarMap, Waves, WhiteWall, BrickWall, Curtain, Blast, mxy,
} from '../../lib/propsWW2';
import {BigQ, BlurLines, DustPuff, HandText, TypeLine} from './bits';
import {C, S} from './cues';
import {P, W16, popIn, talk} from './kit16';
import {NameTagWorld} from './Part1';
import {Bunker, DeskTop, WarRoom} from './sets';

/* =====================================================================
 * PARTE 5 (6:36–fine): lo sbarco e la battaglia, le truppe nei posti sbagliati, Rommel in Grecia, il cimitero,
 * il libro e il film, la scoperta del 1996 e la nuova riga sulla lapide, Fleming e Bond, il finale e la schermata finale.
 * ===================================================================== */

/* ---------------------------------------------------------------- COLLINE DELLA SICILIA */
const SicilyHills: React.FC<{t: number; id: string; run?: number}> = ({t, id, run = 0}) => (
  <g>
    <Sky x={-900} y={-500} w={3700} h={1300} top="#7aa8d0" bottom="#f4d6a0" sun={{x: 1500, y: 200}} id={id} />
    <g transform={`translate(${-run * 120} 0)`}>
      <path d="M -900 560 Q -300 380 300 500 Q 900 320 1500 470 Q 2100 360 3000 520 L 3000 900 L -900 900 Z" fill="#b89a6a" />
      {/* paese sulla collina */}
      {Array.from({length: 9}, (_, i) => (
        <rect key={i} x={1100 + i * 60} y={420 - (i % 3) * 30} width={56} height={70 + (i % 3) * 30} fill="#e9dcc0" stroke={OUT} strokeWidth={3} />
      ))}
    </g>
    <g transform={`translate(${-run * 260} 0)`}>
      <path d="M -900 700 Q 0 600 900 680 Q 1700 600 3200 700 L 3200 1400 L -900 1400 Z" fill="#c9a46a" />
      {Array.from({length: 9}, (_, i) => (
        <g key={i} transform={`translate(${-600 + i * 520} ${690 - (i % 2) * 20})`}>
          <rect x={-8} y={-60} width={16} height={60} fill="#5a3a24" />
          <ellipse cx={0} cy={-90} rx={70} ry={46} fill="#6a7a44" stroke={OUT} strokeWidth={4} />
        </g>
      ))}
    </g>
  </g>
);

/* ---------------------------------------------------------------- 88 · "THE DECEPTION DIDN'T WIN THE BATTLE ON ITS OWN. THOUSANDS OF SOLDIERS STILL HAD TO FIGHT…" */
export const Battle88: React.FC<{t: number}> = ({t}) => {
  const dt = t - S.battle;
  const cam = camAt(t, [
    [S.battle, {x: 960, y: 560, z: 1.1, r: -1}],
    [S.wrong, {x: 1000, y: 540, z: 1.0, r: 1}, 'sine.inOut'],
  ]);
  const more = ramp(t, C.thousands - 0.2, C.thousands + 0.8);
  return (
    <W16
      id="battle"
      cam={cam}
      bg="#7aa8d0"
      layers={[
        {
          depth: 0.6,
          node: (
            <g>
              <SicilyHills t={t} id="batsky" run={dt * 0.4} />
              {[0, 1, 2].map((i) => {
                const at = S.battle + 0.4 + i * 1.3;
                return <Blast key={i} x={300 + i * 700} y={560} p={ramp(t, at, at + 1.3, 'none')} s={1.1} seed={i + 9} />;
              })}
            </g>
          ),
        },
        {
          depth: 0.85,
          node: (
            <g opacity={more}>
              {Array.from({length: 12}, (_, i) => (
                <g key={i} transform={`translate(${-200 + i * 190 + dt * 60} ${760 + (i % 3) * 18}) scale(0.32)`}>
                  <Character who="tommy" expr="neutral" walk={t * 7 + i} side={1} />
                </g>
              ))}
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              {[0, 1, 2].map((i) => (
                <P key={i} who="tommy" x={420 + i * 420 + dt * 70} y={1000 + (i % 2) * 20} s={0.7} t={t} expr={i === 1 ? 'worried' : 'annoyed'} walk={t * 6.5 + i * 2} side={1} seed={i + 3} />
              ))}
              {[0, 1].map((i) => <DustPuff key={i} x={300 + i * 900 + dt * 70} y={1000} p={((t * 0.8 + i * 0.5) % 1)} s={0.6} color="#d9c08a" />)}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 89 · "BUT MANY GERMAN TROOPS AND TANKS WERE WAITING IN THE WRONG PLACES." */
export const Wrong89: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.wrong, {x: 760, y: 560, z: 1.12, r: -1}],
    [C.wrongPlaces, {x: 1100, y: 540, z: 1.05, r: 1}, 'power2.inOut'],
    [S.fallen, {x: 1130, y: 540, z: 1.1, r: 1}],
  ]);
  const yawn = t > C.tanks && t < C.tanks + 1.2;
  return (
    <W16
      id="wrong"
      cam={cam}
      bg="#7fb0d8"
      layers={[
        {
          depth: 0.6,
          node: (
            <g>
              <Sky x={-900} y={-500} w={3700} h={1200} top="#7fb0d8" bottom="#e9f0f4" id="wrsky" />
              <rect x={-900} y={560} width={3700} height={900} fill="#4f8ab0" />
              {Array.from({length: 20}, (_, i) => <path key={i} d={`M ${-900 + i * 190 + Math.sin(t * 0.8 + i) * 20} ${620 + (i % 4) * 50} q 40 -10 80 0`} stroke="#cfe6f0" strokeWidth={5} fill="none" opacity={0.7} />)}
            </g>
          ),
        },
        {
          depth: 0.9,
          node: (
            <g>
              <path d="M -900 760 Q 400 700 1200 740 Q 2000 700 2800 760 L 2800 1400 L -900 1400 Z" fill="#e2c890" />
              <g transform="translate(1500 760) scale(1.6)">
                <TankToken color="#6a6d59" />
              </g>
              <g transform="translate(1900 790) scale(1.3)">
                <TankToken color="#6a6d59" dir={-1} />
              </g>
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <PostSign x={300} y={1000} text="SARDINIA" />
              <P who="landser" x={760} y={1000} s={0.8} t={t} expr={yawn ? 'surprised' : 'sleepy'} look={-0.6} mouthOpen={yawn ? 0.9 : undefined} seed={4} />
              <P who="landser" x={1080} y={1010} s={0.78} t={t} expr="sleepy" look={-0.4} tilt={Math.sin(t * 1.5) * 6} seed={6} />
              {[0, 1, 2].map((i) => {
                const ph = ((t * 0.5 + i / 3) % 1);
                return <text key={i} x={1150 + ph * 80} y={420 - ph * 160} fontFamily={FONT_HAND} fontSize={40 + ph * 30} fill="#2a3a5a" opacity={1 - ph}>z</text>;
              })}
              <BigQ x={1500} y={460} p={ramp(t, C.wrongPlaces, C.wrongPlaces + 0.3)} s={0.7} color="#b3261e" />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 90 · "AND HERE'S THE WILDEST PART. EVEN AFTER THE LANDINGS, HITLER KEPT WORRYING ABOUT GREECE." */
export const Worry90: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.worry, {x: 960, y: 560, z: 1.0, r: 0}],
    [C.greece3, {x: 900, y: 500, z: 1.18, r: -1}, 'sine.inOut'],
    [S.rommel, {x: 880, y: 490, z: 1.25, r: -1}],
  ]);
  const ph = (t - S.worry) * 1.2;
  const x = 960 + Math.sin(ph) * 420;
  const dir = Math.cos(ph) > 0 ? 1 : -1;
  return (
    <Bunker
      t={t}
      cam={cam}
      id="worry"
      mapGlow={{euboea: 1}}
      mapChildren={<circle cx={mxy(22, 38.8)[0]} cy={mxy(22, 38.8)[1]} r={50 + Math.sin(t * 6) * 6} fill="none" stroke="#b3261e" strokeWidth={5} />}
      front={<P who="hitler" x={x} y={1080} s={0.84} t={t} expr="worried" look={dir * 0.8} walk={t * 7} side={dir} seed={1} />}
    />
  );
};

/* ---------------------------------------------------------------- 91 · "IN LATE JULY, HE SENT HIS MOST FAMOUS GENERAL, ERWIN ROMMEL, THERE… TO GUARD AGAINST AN INVASION THAT WAS NEVER COMING." */
export const Rommel91: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.rommel, {x: 800, y: 520, z: 1.0, r: -1}],
    [C.rommel, {x: 760, y: 480, z: 1.15, r: 0}, 'sine.inOut'],
    [C.neverComing, {x: 1250, y: 560, z: 1.0, r: 1}, 'power2.inOut'],
    [S.kursk, {x: 1300, y: 560, z: 1.05, r: 1}],
  ]);
  const gull = ramp(t, C.neverComing - 0.4, C.neverComing + 0.8, 'power2.out');
  return (
    <W16
      id="rommel"
      cam={cam}
      bg="#8ac0e0"
      layers={[
        {
          depth: 0.5,
          node: (
            <g>
              <Sky x={-900} y={-500} w={3700} h={1200} top="#5aa0d8" bottom="#e9f4f8" sun={{x: 300, y: 120}} id="romsky" />
              <rect x={-900} y={540} width={3700} height={900} fill="#2f7ab0" />
              {Array.from({length: 22}, (_, i) => <path key={i} d={`M ${-900 + i * 180 + Math.sin(t * 0.6 + i) * 20} ${600 + (i % 5) * 60} q 40 -10 80 0`} stroke="#cfe6f0" strokeWidth={5} fill="none" opacity={0.6} />)}
            </g>
          ),
        },
        {
          depth: 0.8,
          node: (
            <g>
              <path d="M -900 1400 L -900 560 Q -400 420 100 520 Q 400 560 620 760 L 700 1400 Z" fill="#c9b080" stroke={OUT} strokeWidth={6} />
              <GreekRuins x={-200} y={500} s={0.9} />
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <path d="M -900 1400 L -900 900 Q -200 820 520 880 L 640 1400 Z" fill="#b89a6a" stroke={OUT} strokeWidth={6} />
              <P who="rommel" x={300} y={900} s={0.84} t={t} expr={t > C.neverComing ? 'annoyed' : 'neutral'} look={0.9} armL={40} armR={120} seed={7} />
              {/* binocolo */}
              <g transform={`translate(${300 + 70} ${900 - 600 * 0.84 + 20})`}>
                <rect x={-10} y={-30} width={70} height={46} rx={14} fill="#1a1a1a" stroke={OUT} strokeWidth={4} />
                <rect x={50} y={-30} width={70} height={46} rx={14} fill="#1a1a1a" stroke={OUT} strokeWidth={4} />
              </g>
              <NameTagWorld x={760} y={230} name="ERWIN ROMMEL" role="HITLER'S MOST FAMOUS GENERAL" p={popIn(t, C.rommel - 0.1)} />
              {/* il gabbiano che arriva sul mare vuoto */}
              <g transform={`translate(${mix(1900, 1300, gull)} ${mix(200, 560, gull)})`}>
                <path d={`M -40 ${Math.sin(t * 9) * 10} Q -20 -14 0 0 Q 20 -14 40 ${Math.sin(t * 9) * 10}`} stroke="#3a3a3a" strokeWidth={6} fill="none" />
              </g>
              <BigQ x={1500} y={460} p={ramp(t, C.neverComing + 0.2, C.neverComing + 0.5)} s={0.6} color="#fffaf0" />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 92 · "MEANWHILE, THE MAN WHO MADE IT ALL POSSIBLE WAS LYING IN A QUIET CEMETERY IN SPAIN, UNDER A NAME THAT WASN'T HIS." */
const DuskCemetery: React.FC<{t: number; id: string; children?: React.ReactNode}> = ({t, id, children}) => (
  <g>
    <Sky x={-900} y={-500} w={3700} h={1300} top="#2a2a52" bottom="#f0a070" sun={{x: 1400, y: 560, c: '#ffb07a'}} stars={20} id={id} />
    <WhiteWall x={-900} y={460} w={3700} h={300} tone="#e9d8c8" />
    {[[-400, 720], [150, 840], [1450, 780], [1900, 900], [2300, 700]].map(([x, h], i) => <Cypress key={i} x={x} y={760} h={h} tone="#24382a" />)}
    <rect x={-900} y={760} width={3700} height={700} fill="#a88a5a" />
    {children}
    <DustMotes x={300} y={300} w={1300} h={600} t={t} n={24} color="#ffe2a0" />
    <Paint x={-900} y={-500} w={3700} h={2000} o={0.25} />
  </g>
);

export const Cemetery92: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.cemetery, {x: 960, y: 520, z: 0.95, r: 0}],
    [C.underName, {x: 960, y: 600, z: 1.3, r: 1}, 'sine.inOut'],
    [S.book, {x: 960, y: 610, z: 1.4, r: 1}],
  ]);
  const ghost = ramp(t, C.underName + 0.3, C.underName + 1.0);
  return (
    <W16
      id="cem"
      cam={cam}
      bg="#2a2a52"
      layers={[
        {
          depth: 1,
          node: (
            <DuskCemetery t={t} id="cemsky">
              <Gravestone x={960} y={940} s={0.8} lines={['WILLIAM MARTIN', 'DIED 1943', 'R.I.P.']} />
              <g opacity={ghost * (0.4 + 0.2 * Math.sin(t * 3))} transform="translate(960 590)">
                <text x={0} y={0} textAnchor="middle" fontFamily={FONT_HAND} fontSize={56} fill="#fffaf0">?</text>
              </g>
              {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={830 + i * 64} cy={940} r={14} fill={['#f4f1ea', '#c0303a', '#e0a43a'][i % 3]} stroke={OUT} strokeWidth={3} />)}
            </DuskCemetery>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 93 · "IN 1953, EWEN MONTAGU TOLD THE STORY IN A BOOK CALLED THE MAN WHO NEVER WAS." */
export const Book93: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.book, {x: 960, y: 560, z: 1.05, r: -1}],
    [C.manWho - 0.2, {x: 1250, y: 540, z: 1.2, r: 1}, 'power2.inOut'],
    [S.marquee, {x: 1280, y: 540, z: 1.28, r: 1}],
  ]);
  const book = ramp(t, C.manWho - 0.15, C.manWho + 0.3, 'back.out(1.8)');
  return (
    <WarRoom
      t={t}
      cam={cam}
      id="book"
      tone="cream"
      noMap
      behind={<P who="montagu" x={620} y={1020} s={0.86} t={t} expr={book > 0.5 ? 'happy' : 'smug'} look={0.4} lookY={0.7} armL={20 + Math.abs(Math.sin(t * 12)) * 25} armR={20 + Math.abs(Math.sin(t * 12 + 1)) * 25} seed={2} />}
      onTable={
        <g>
          <Typewriter x={760} y={840} s={0.4} t={t} typing={book < 0.5}>
            <TypeLine x={20} y={60} text="THE MAN WHO" p={ramp(t, S.book + 0.3, C.manWho)} size={40} />
            <TypeLine x={20} y={110} text="NEVER WAS" p={ramp(t, S.book + 1.2, C.manWho)} size={40} />
          </Typewriter>
          <g transform="translate(470 760)">
            <TearCalendar x={0} y={0} s={0.5} top="YEAR" big="1953" rot={-4} />
          </g>
          {book > 0 && (
            <g transform={`translate(1300 ${mix(900, 520, book)}) scale(${0.55 * book}) rotate(${-6 + (1 - book) * 20})`}>
              <BookCover x={0} y={0} title={['THE MAN', 'WHO', 'NEVER', 'WAS']} author="EWEN MONTAGU" color="#1f3a5a" />
            </g>
          )}
        </g>
      }
    />
  );
};

/* ---------------------------------------------------------------- 94 · "IT BECAME A BESTSELLER, AND THEN A MOVIE." */
export const Marquee94: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.marquee, {x: 700, y: 560, z: 1.12, r: -1}],
    [C.movie, {x: 1180, y: 460, z: 1.15, r: 1}, 'power2.inOut'],
    [S.secretName, {x: 1200, y: 450, z: 1.22, r: 1}],
  ]);
  const lit = ramp(t, C.movie - 0.1, C.movie + 0.2);
  return (
    <W16
      id="marquee"
      cam={cam}
      bg="#0a0a14"
      layers={[
        {
          depth: 0.7,
          node: (
            <g>
              <rect x={-900} y={-500} width={3700} height={1300} fill="#0e1024" />
              <BrickWall x={-900} y={-300} w={3700} h={1060} tone="#3a2626" seed={21} />
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              {/* cinema */}
              <g transform="translate(1180 0)" opacity={0.3 + 0.7 * lit}>
                <rect x={-560} y={180} width={1120} height={300} fill="#2a1a24" stroke={OUT} strokeWidth={10} />
                {Array.from({length: 28}, (_, i) => {
                  const x = -540 + (i % 14) * 83;
                  const y = i < 14 ? 196 : 464;
                  const on = Math.floor(t * 8 + i) % 3 !== 0;
                  return <circle key={i} cx={x} cy={y} r={10} fill={on && lit > 0.5 ? '#ffe7a8' : '#5a4a3a'} />;
                })}
                <text x={0} y={300} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={64} fill="#2a1a24" stroke="#ffe7a8" strokeWidth={0} letterSpacing={6}>
                  <tspan fill="#ffe7a8">THE MAN WHO</tspan>
                </text>
                <text x={0} y={390} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={64} fill="#ffe7a8" letterSpacing={6}>NEVER WAS</text>
                <rect x={-420} y={480} width={840} height={320} fill="#1a1414" stroke={OUT} strokeWidth={8} />
                <rect x={-120} y={560} width={240} height={240} fill="#3a2a1e" />
                <circle cx={0} cy={300} r={700} fill="#ffe7a8" opacity={0.08 * lit} />
              </g>
              <rect x={-900} y={800} width={3700} height={600} fill="#1a1a22" />
              {/* pila di libri con la fascetta "BESTSELLER" */}
              <g transform={`translate(420 800) scale(${0.3 + 0.7 * popIn(t, C.bestseller - 0.2)})`}>
                {Array.from({length: 6}, (_, i) => (
                  <g key={i} transform={`translate(${(i % 2) * 14 - 7} ${-i * 70}) rotate(${(i % 3) - 1})`}>
                    <rect x={-200} y={-66} width={400} height={66} fill={i % 2 ? '#1f3a5a' : '#2a4a6a'} stroke={OUT} strokeWidth={5} />
                    <text x={0} y={-24} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={26} fill="#f3ead2" letterSpacing={3}>THE MAN WHO NEVER WAS</text>
                  </g>
                ))}
                <g transform="translate(0 -470) rotate(-6)">
                  <rect x={-190} y={-40} width={380} height={80} fill="#b3261e" stroke={OUT} strokeWidth={5} />
                  <text x={0} y={16} textAnchor="middle" fontFamily={FONT_STENCIL} fontWeight={700} fontSize={44} fill="#fff" letterSpacing={4}>BESTSELLER</text>
                </g>
              </g>
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 95 · "BUT HE NEVER REVEALED THE DEAD MAN'S REAL NAME." */
export const SecretName95: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.secretName, {x: 960, y: 560, z: 1.05, r: 1}],
    [C.hidden, {x: 900, y: 520, z: 1.2, r: -1}, 'sine.inOut'],
  ]);
  const shh = ramp(t, C.neverRevealed + 0.2, C.neverRevealed + 0.5, 'back.out(2)');
  return (
    <WarRoom
      t={t}
      cam={cam}
      id="secret"
      tone="cream"
      noMap
      behind={<P who="montagu" x={760} y={1020} s={0.88} t={t} expr="sly" look={0.2} armR={shh * 150} seed={2} />}
      onTable={
        <g transform="translate(1200 640) rotate(4)">
          <rect x={-240} y={-150} width={480} height={300} fill="#f4ecd6" stroke={OUT} strokeWidth={5} />
          <text x={-200} y={-80} fontFamily={FONT_TYPE} fontSize={32} fill="#2a2420">REAL NAME:</text>
          <rect x={-200} y={-50} width={400 * ramp(t, C.neverRevealed + 0.4, C.neverRevealed + 1.0)} height={60} fill="#141010" />
          <Stamp text="SECRET" x={40} y={80} p={ramp(t, C.neverRevealed + 1.1, C.neverRevealed + 1.25)} size={64} rot={-8} />
        </g>
      }
    />
  );
};

/* ---------------------------------------------------------------- 96 · "IT STAYED HIDDEN FOR MORE THAN FIFTY YEARS AFTER HIS DEATH." */
export const Hidden96: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.hidden, {x: 960, y: 540, z: 1.25, r: -2}],
    [S.historian, {x: 980, y: 520, z: 1.45, r: 1}, 'sine.inOut'],
  ]);
  const yr = Math.round(mix(1953, 1996, ramp(t, S.hidden + 0.2, S.historian - 0.2, 'power2.in')));
  const dust = ramp(t, S.hidden, S.historian);
  return (
    <W16
      id="hidden"
      cam={cam}
      bg="#120d0a"
      layers={[
        {
          depth: 0.85,
          node: (
            <g>
              <rect x={-900} y={-400} width={3700} height={1300} fill="#2a1e16" />
              <ArchiveShelf x={100} y={-120} w={1720} rows={5} seed={14} />
              <Paint x={-900} y={-400} w={3700} h={1300} o={0.3} />
            </g>
          ),
        },
        {depth: 0.95, node: <HangLamp x={960} y={-80} cord={400} floorY={1000} spread={900} t={t} id="hidlamp" />},
        {
          depth: 1,
          node: (
            <g>
              <g transform="translate(960 560)">
                <TearCalendar x={0} y={0} s={1.3} top="YEAR" big={String(yr)} rot={-3} />
              </g>
              <rect x={760} y={330} width={400} height={480} fill="#9a8a70" opacity={dust * 0.4} />
              {/* ragnatela */}
              <g opacity={dust} stroke="#e9e4da" strokeWidth={2} fill="none">
                {Array.from({length: 6}, (_, i) => <path key={i} d={`M 1500 60 L ${1500 - Math.cos((i / 5) * Math.PI * 0.5) * 300} ${60 + Math.sin((i / 5) * Math.PI * 0.5) * 300}`} />)}
                {[80, 160, 240].map((r) => <path key={r} d={`M ${1500 - r} 60 Q ${1500 - r * 0.6} ${60 + r * 0.4} ${1500} ${60 + r}`} />)}
              </g>
              <DustMotes x={500} y={100} w={900} h={800} t={t} n={50} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 97 · "IN 1996, AN AMATEUR HISTORIAN FINALLY UNCOVERED IT." */
export const Historian97: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.historian, {x: 960, y: 560, z: 1.0, r: -1}],
    [C.uncovered, {x: 1150, y: 560, z: 1.3, r: 1}, 'power2.inOut'],
    [S.engrave, {x: 1170, y: 560, z: 1.35, r: 1}],
  ]);
  const open = ramp(t, C.uncovered - 0.3, C.uncovered + 0.3, 'power2.inOut');
  return (
    <W16
      id="historian"
      cam={cam}
      bg="#120d0a"
      layers={[
        {
          depth: 0.85,
          node: (
            <g>
              <rect x={-900} y={-400} width={3700} height={1300} fill="#2a1e16" />
              <ArchiveShelf x={-500} y={-120} w={2900} rows={5} seed={14} />
              <Paint x={-900} y={-400} w={3700} h={1300} o={0.3} />
            </g>
          ),
        },
        {depth: 0.9, node: <rect x={-900} y={860} width={3700} height={600} fill="#2a1e16" />},
        {
          depth: 1,
          node: (
            <g>
              <P who="historian" x={700} y={1060} s={0.86} t={t} expr={open > 0.5 ? 'excited' : 'neutral'} look={0.8} lookY={0.3} armR={80} seed={5} />
              {/* torcia elettrica */}
              <path d="M 820 560 L 1500 380 L 1500 820 Z" fill="#fff3c4" opacity={0.18} />
              <g transform="translate(1180 640)">
                <Folder w={520} h={360} open={open} label="NID — 1943" tab="MINCEMEAT">
                  <rect x={-240} y={-160} width={480} height={320} fill="#f4ecd6" />
                  <text x={0} y={-80} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={30} fill="#5a4a3a">REAL NAME:</text>
                  <text x={0} y={0} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={46} fill="#2a2420">GLYNDWR</text>
                  <text x={0} y={60} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={46} fill="#2a2420">MICHAEL</text>
                </Folder>
              </g>
              <NameTagWorld x={600} y={250} name="ROGER MORGAN" role="AMATEUR HISTORIAN · 1996" p={popIn(t, C.amateur - 0.1)} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 98–99 · "AND A YEAR LATER, A NEW LINE WAS ADDED TO THE GRAVESTONE IN HUELVA. 'GLYNDWR MICHAEL SERVED AS MAJOR WILLIAM MARTIN.'" */
export const Engrave98: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.engrave, {x: 960, y: 540, z: 1.0, r: -1}],
    [C.newLine, {x: 960, y: 560, z: 1.25, r: 1}, 'sine.inOut'],
    [S.inscription, {x: 960, y: 560, z: 1.32, r: 1}],
  ]);
  return (
    <W16
      id="engrave"
      cam={cam}
      bg="#2a2a52"
      layers={[
        {
          depth: 1,
          node: (
            <DuskCemetery t={t} id="engsky">
              <Gravestone x={960} y={960} s={0.85} lines={['WILLIAM MARTIN', 'DIED 1943', 'R.I.P.']} newLine="GLYNDWR MICHAEL" carve={ramp(t, C.newLine, S.inscription, 'none')} />
              <g transform="translate(1500 380)">
                <TearCalendar x={0} y={0} s={0.6} top="YEAR" big="1997" rot={4} />
              </g>
              {t > C.newLine && t < S.inscription && <DustPuff x={960 + Math.sin(t * 9) * 80} y={600} p={(t * 2) % 1} s={0.3} color="#e8e2d4" />}
            </DuskCemetery>
          ),
        },
      ]}
    />
  );
};

export const Inscription99: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.inscription, {x: 960, y: 520, z: 1.25, r: -1}],
    [S.homeless, {x: 960, y: 520, z: 1.45, r: 1}, 'sine.inOut'],
  ]);
  const l1 = ramp(t, C.inscription - 0.1, C.served - 0.05, 'none');
  const l2 = ramp(t, C.served - 0.05, C.served + 1.4, 'none');
  return (
    <W16
      id="inscr"
      cam={cam}
      bg="#2a2a52"
      layers={[
        {
          depth: 1,
          node: (
            <g>
              <rect x={-900} y={-500} width={3700} height={2000} fill="#d9d2c4" />
              <rect x={-900} y={-500} width={3700} height={2000} fill="#ffb07a" opacity={0.15} />
              <Paint x={-900} y={-500} w={3700} h={2000} o={0.5} />
              <text x={960} y={240} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={70} fill="#8a8274" letterSpacing={6}>WILLIAM MARTIN</text>
              <text x={960} y={330} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={50} fill="#8a8274" letterSpacing={6}>DIED 1943 · R.I.P.</text>
              <line x1={560} x2={1360} y1={390} y2={390} stroke="#8a8274" strokeWidth={4} />
              <text x={960} y={520} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={84} fill="#3a342c" letterSpacing={6}>
                {'GLYNDWR MICHAEL;'.slice(0, Math.ceil(16 * l1))}
              </text>
              <text x={960} y={630} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={60} fill="#3a342c" letterSpacing={4}>
                {'SERVED AS MAJOR WILLIAM MARTIN, RM'.slice(0, Math.ceil(35 * l2))}
              </text>
              <rect x={460} y={440} width={1000 * l1} height={4} fill="#c9a24a" opacity={0.6} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 100 · "A HOMELESS MAN WHO DIED ALMOST UNNOTICED IN LONDON… HELPED CHANGE THE COURSE OF THE WAR." */
export const Homeless100: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.homeless, {x: 900, y: 540, z: 1.1, r: -1}],
    [C.helped, {x: 960, y: 520, z: 1.0, r: 0}, 'power2.inOut'],
    [S.flemingEnd, {x: 980, y: 520, z: 1.08, r: 1}],
  ]);
  const map = ramp(t, C.helped - 0.2, C.helped + 0.6, 'power2.inOut');
  const bend = ramp(t, C.war - 0.4, C.war + 0.5, 'power2.inOut');
  const s = 1.85;
  const [ux, uy] = mxy(10, 33);
  const arrow1: [number, number][] = [mxy(10, 33), mxy(13, 36), mxy(14.1, 37.6)];
  const arrow2: [number, number][] = [mxy(10, 33), mxy(16, 35.5 + bend * 0.5), mxy(22 - bend * 7.9, 38.6 - bend * 1.0)];
  return (
    <W16
      id="homeless"
      cam={cam}
      bg="#0c0f18"
      layers={[
        {
          depth: 1,
          node: (
            <g>
              <g opacity={1 - map}>
                <rect x={-900} y={-500} width={3700} height={2000} fill="#141a2a" />
                <BrickWall x={-900} y={-300} w={3700} h={1060} tone="#3a2a2a" seed={6} windows={[{x: 200, y: -100}, {x: 1500, y: 0, lit: true}]} />
                <rect x={-900} y={760} width={3700} height={700} fill="#1e2230" />
                <StreetLamp x={1150} y={800} h={640} t={t} id="hlsl" />
                <P who="glyndwr" x={860} y={980} s={0.8} t={t} expr="sad" look={0.2} lookY={0.6} tilt={8} seed={9} />
                <Rain x={-600} y={-300} w={3200} h={1700} t={t} o={0.3} />
              </g>
              {map > 0 && (
                <g opacity={map}>
                  <g transform={`translate(${960 - ux * s} ${540 - uy * s + 60}) scale(${s})`}>
                    <WarMap id="hlmap" labels />
                    <MapArrow pts={arrow1} p={1} color="#2f5da8" w={6} />
                    <MapArrow pts={arrow2} p={1} color="#7a7d68" w={6} dash />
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

/* ---------------------------------------------------------------- 101 · "…IAN FLEMING WENT ON TO INVENT THE MOST FAMOUS SPY IN FICTION. JAMES BOND." */
export const FlemingEnd101: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.flemingEnd, {x: 960, y: 560, z: 1.05, r: -1}],
    [C.invent, {x: 1060, y: 600, z: 1.2, r: 1}, 'sine.inOut'],
    [C.jamesBond2, {x: 1200, y: 520, z: 1.1, r: 2}, 'power2.inOut'],
    [S.shot, {x: 1220, y: 520, z: 1.15, r: 2}],
  ]);
  const bond = ramp(t, C.jamesBond2 - 0.2, C.jamesBond2 + 0.3);
  return (
    <W16
      id="flemend"
      cam={cam}
      bg="#f0d8a0"
      layers={[
        {
          depth: 0.8,
          node: (
            <g>
              <rect x={-900} y={-400} width={3700} height={1160} fill="#f2e2bc" />
              {/* finestra sui tropici */}
              <rect x={1250} y={60} width={520} height={520} fill="#7fc0e0" stroke={OUT} strokeWidth={12} />
              <rect x={1250} y={460} width={520} height={120} fill="#3f8ab0" />
              <path d="M 1380 580 Q 1400 300 1440 200" stroke="#6a4a2a" strokeWidth={18} fill="none" />
              {[-60, -20, 20, 60].map((a, i) => <path key={i} d={`M 1440 200 q ${80 * Math.cos((a * Math.PI) / 180)} ${-40 + i * 20} ${170 * Math.cos((a * Math.PI) / 180)} ${30 + i * 30}`} stroke="#3f7a4a" strokeWidth={22} fill="none" strokeLinecap="round" />)}
              <path d="M 1510 60 L 1510 580 M 1250 320 L 1770 320" stroke={OUT} strokeWidth={10} />
              <g opacity={bond * 0.6} transform="translate(560 760) skewX(-10) translate(-560 -760)">
                <SpySilhouette x={560} y={760} s={1.2} />
              </g>
              <Paint x={-900} y={-400} w={3700} h={1160} o={0.25} />
            </g>
          ),
        },
        {depth: 0.9, node: <PlankFloor x={-900} y={760} w={3700} h={700} tone={['#8a6a44', '#6a4a2e']} />},
        {
          depth: 1,
          node: (
            <g>
              <P who="fleming" x={760} y={1060} s={0.86} t={t} expr={bond > 0.5 ? 'smug' : 'sly'} look={0.6} lookY={0.6} seed={8} />
              <rect x={900} y={820} width={760} height={40} fill="#8a5a32" stroke={OUT} strokeWidth={6} />
              <Typewriter x={1240} y={820} s={0.6} t={t} typing={t < C.jamesBond2}>
                <TypeLine x={30} y={70} text="CASINO ROYALE" p={ramp(t, C.invent - 0.3, C.invent + 1.0)} size={44} />
                <TypeLine x={30} y={130} text="by Ian Fleming" p={ramp(t, C.invent + 1.0, C.invent + 1.8)} size={34} />
                <TypeLine x={30} y={220} text="JAMES BOND" p={ramp(t, C.jamesBond2 - 0.1, C.jamesBond2 + 0.5)} size={40} color="#8e1b1b" />
              </Typewriter>
              <NameTagWorld x={600} y={250} name="IAN FLEMING" role="AUTHOR · 1953" p={popIn(t, C.fleming2 - 0.1)} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 102 · "TURNS OUT, THE MOST CONVINCING SOLDIER OF WORLD WAR TWO NEVER FIRED A SINGLE SHOT." */
export const Shot102: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.shot, {x: 1920, y: 1000, z: 1.1, r: -2}],
    [C.singleShot, {x: 2200, y: 1180, z: 1.35, r: 1}, 'power2.inOut'],
    [S.alive, {x: 2220, y: 1180, z: 1.4, r: 1}],
  ]);
  return (
    <DeskTop t={t} cam={cam} id="shot" tone="green">
      <g transform="translate(1600 1050) rotate(-4)">
        <Photo w={520} h={640} id="shotph" caption="Major W. Martin, R.M.">
          <rect width={520} height={640} fill="#8d877c" />
          <g transform="translate(260 930) scale(0.95)">
            <Character who="martin" expr="neutral" />
          </g>
        </Photo>
      </g>
      {/* nastrino di medaglia */}
      <g transform={`translate(2000 760) scale(${popIn(t, C.convincing)})`}>
        <rect x={-50} y={-90} width={100} height={110} fill="#b02a2a" stroke={OUT} strokeWidth={5} />
        <rect x={-14} y={-90} width={28} height={110} fill="#2f5da8" />
        <circle cx={0} cy={70} r={56} fill="#d4b45a" stroke={OUT} strokeWidth={6} />
        <path d="M 0 40 L 10 62 L 34 64 L 16 80 L 22 104 L 0 92 L -22 104 L -16 80 L -34 64 L -10 62 Z" fill="#f4dc8a" />
      </g>
      <g transform="translate(2280 1250) rotate(3)">
        <rect x={-300} y={-110} width={600} height={220} fill="#f4ecd6" stroke={OUT} strokeWidth={5} />
        <TypeLine x={-260} y={-20} text="SHOTS FIRED:" p={ramp(t, C.convincing, C.singleShot)} size={52} />
        <text x={180} y={70} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={120} fill="#b3261e" opacity={ramp(t, C.singleShot + 0.2, C.singleShot + 0.4)}>0</text>
      </g>
    </DeskTop>
  );
};

/* ---------------------------------------------------------------- 103 · "HE DIDN'T EVEN HAVE TO BE ALIVE." */
export const Alive103: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.alive, {x: 1700, y: 1080, z: 1.3, r: 1}],
    [S.playDead, {x: 1650, y: 1060, z: 1.45, r: -1}, 'sine.inOut'],
  ]);
  const flower = ramp(t, S.alive + 0.2, S.alive + 0.8, 'power2.out');
  return (
    <DeskTop t={t} cam={cam} id="alive" tone="green" lamp={{x: 1600, y: 1050}}>
      <g transform="translate(1600 1050) rotate(-4)">
        <Photo w={520} h={640} id="aliveph" caption="Major W. Martin, R.M.">
          <rect width={520} height={640} fill="#8d877c" />
          <g transform="translate(260 930) scale(0.95)">
            <Character who="martin" expr="neutral" />
          </g>
        </Photo>
      </g>
      <g transform={`translate(${mix(2400, 1880, flower)} ${mix(600, 1180, flower)}) rotate(${-30 + flower * 10})`} opacity={flower}>
        <path d="M 0 0 L 300 -60" stroke="#3f7a4a" strokeWidth={10} />
        <path d="M 120 -24 q 30 -40 70 -20 q -30 10 -70 20 Z" fill="#3f7a4a" />
        <circle cx={0} cy={0} r={40} fill="#c0303a" stroke={OUT} strokeWidth={5} />
        <path d="M -20 -10 Q 0 -30 20 -10 Q 0 10 -20 -10" fill="#8e1b1b" />
      </g>
    </DeskTop>
  );
};

/* ---------------------------------------------------------------- 104 · "HE JUST HAD TO PLAY DEAD… BETTER THAN ANYONE IN HISTORY." (teatro: sipario) */
export const PlayDead104: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.playDead, {x: 960, y: 560, z: 1.12, r: -1}],
    [C.history0, {x: 960, y: 540, z: 1.0, r: 0}, 'sine.inOut'],
    [S.subscribe, {x: 960, y: 540, z: 0.96, r: 0}],
  ]);
  const close = ramp(t, C.history0 + 0.6, S.subscribe - 0.05, 'power2.inOut');
  const bouquet = ramp(t, C.play, C.play + 0.5, 'bounce.out');
  return (
    <W16
      id="playdead"
      cam={cam}
      bg="#07060a"
      layers={[
        {depth: 0.8, node: <rect x={-500} y={-300} width={2900} height={1700} fill="#120c10" />},
        {
          depth: 1,
          node: (
            <g>
              <rect x={-500} y={900} width={2900} height={500} fill="#3a2418" />
              <path d="M -500 900 L 2400 900" stroke="#6e4a2e" strokeWidth={10} />
              <Spotlight x={960} y={-200} floorY={920} w={760} id="pdsp" />
              <DressDummy x={960} y={920} s={1.1} />
              <g transform={`translate(${mix(1500, 1080, bouquet)} ${mix(300, 900, bouquet)}) rotate(${bouquet * 30})`} opacity={bouquet > 0 ? 1 : 0}>
                <path d="M -40 0 L 40 0 L 10 -90 L -10 -90 Z" fill="#e9dfc6" stroke={OUT} strokeWidth={4} />
                {[[-20, -110], [10, -125], [30, -100], [-35, -95], [0, -100]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={20} fill={['#c0303a', '#f4f1ea', '#e0a43a'][i % 3]} stroke={OUT} strokeWidth={3} />)}
              </g>
              <Curtain x={-200} y={-120} w={2320} h={1100} close={close} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 105 · "IF THIS STORY BLEW YOUR MIND, SUBSCRIBE. HISTORY IS FULL OF PLANS THIS CRAZY… AND SOME OF THEM ACTUALLY WORKED." */
export const Subscribe105: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.subscribe, {x: 960, y: 560, z: 1.0, r: 0}],
    [C.subscribe, {x: 960, y: 640, z: 1.18, r: 1}, 'power2.inOut'],
    [C.historyFull, {x: 960, y: 420, z: 1.12, r: -1}, 'power2.inOut'],
    [S.endscreen, {x: 960, y: 520, z: 1.0, r: 0}, 'power2.inOut'],
  ]);
  const pins = Array.from({length: 14}, (_, i) => {
    const r = rand(i + 70);
    return {lon: -8 + r() * 44, lat: 33 + r() * 24, at: C.historyFull + 0.1 + i * 0.12};
  });
  const happy = t > C.worked;
  return (
    <WarRoom
      t={t}
      cam={cam}
      id="subs"
      mapChildren={
        <g>
          {pins.map((p, i) => {
            const [x, y] = mxy(p.lon, p.lat);
            return (
              <g key={i} transform={`translate(${x} ${y}) scale(${ramp(t, p.at, p.at + 0.2, 'back.out(2.5)')})`}>
                <line x1={0} y1={0} x2={0} y2={-30} stroke="#2a1a10" strokeWidth={3} />
                <circle cx={0} cy={-30} r={8} fill={i % 3 ? '#b3261e' : '#2f5da8'} stroke="#2a1a10" strokeWidth={2} />
              </g>
            );
          })}
        </g>
      }
      behind={
        <g>
          <P who="montagu" x={560} y={1020} s={0.86} t={t} expr={happy ? 'happy' : 'sly'} look={0.5} seed={2} />
          <P who="cholmondeley" x={1380} y={1020} s={0.88} t={t} expr={happy ? 'excited' : 'smug'} look={-0.5} armL={ramp(t, C.subscribe - 0.4, C.subscribe) * 130 * (1 - ramp(t, C.subscribe + 0.3, C.subscribe + 0.7))} seed={6} />
        </g>
      }
      onTable={
        <g>
          <Folder x={960} y={800} w={460} h={120} open={0} label="NEXT FILE" />
          <Stamp text="SUBSCRIBE" x={960} y={790} p={ramp(t, C.subscribe - 0.12, C.subscribe + 0.04)} size={64} rot={-6} />
        </g>
      }
    />
  );
};

/* ---------------------------------------------------------------- 106 · SCHERMATA FINALE (12 s): spazio per i due video consigliati e il pulsante Iscriviti di YouTube */
export const EndScreen106: React.FC<{t: number}> = ({t}) => {
  const k = ramp(t, S.endscreen, S.endscreen + 0.8, 'power2.out');
  const cam = {x: 1920, y: 1080, z: 1.0 + (1 - k) * 0.08, r: 0};
  return (
    <DeskTop t={t} cam={cam} id="endscreen" tone="green">
      <text x={1920} y={680} textAnchor="middle" fontFamily={FONT_STENCIL} fontWeight={700} fontSize={80} fill="#f3ead2" letterSpacing={10} opacity={k}>
        OPEN THE NEXT FILE
      </text>
      {/* due cartelline-cornice per i video dell'end screen (YouTube li sovrappone qui) */}
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${1920 + (i ? 450 : -450)} ${985}) rotate(${i ? 1.5 : -1.5}) scale(${0.85 + 0.15 * k})`} opacity={k}>
          <rect x={-410 + 10} y={-240 + 14} width={820} height={480} fill="#000" opacity={0.35} />
          <path d="M -410 -240 L -170 -240 L -150 -280 L 30 -280 L 50 -240 L 410 -240 L 410 240 L -410 240 Z" fill="#c9a86a" stroke={OUT} strokeWidth={6} />
          <rect x={-370} y={-205} width={740} height={418} fill="#1a1410" stroke={OUT} strokeWidth={4} />
          <text x={-60} y={-250} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={26} fill="#3a2a1a">{i ? 'FILE No. 2' : 'FILE No. 1'}</text>
        </g>
      ))}
      {/* sigillo per il pulsante Iscriviti */}
      <g transform={`translate(1920 1420) scale(${k})`}>
        <circle r={120} fill="#a3201a" stroke="#6a1212" strokeWidth={10} />
        <circle r={92} fill="none" stroke="#c9504a" strokeWidth={6} strokeDasharray="10 8" />
      </g>
      <DustMotes x={600} y={400} w={2600} h={1400} t={t} n={40} />
    </DeskTop>
  );
};

export {clamp, LAMP, Magnifier, Waves, Coffin, BlurLines, HandText, talk, OfficeWall, FONT_STAMP};
