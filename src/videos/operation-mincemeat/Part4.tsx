import React from 'react';
import {Character, OUT} from '../../lib/Character';
import {FONT_HAND, FONT_PRINT, FONT_STAMP, FONT_STENCIL, FONT_TYPE} from '../../lib/fonts';
import {camAt, clamp, mix, ramp, rand} from '../../lib/kit';
import {
  Briefcase, Clock, DeskFront2, Eyelash, Fish, HangLamp, LAMP, Letter, Magnifier, OfficeWall, Paint, PlankFloor, RadioMast, RadioWaves, SoldierToken, Stamp, TearCalendar, Telephone,
  TileWall, TripodCamera, mxy, Hook,
} from '../../lib/propsWW2';
import {BigQ, BlurLines, HandText, RedCircle, SpyIcon, ThoughtBubble, TypeLine} from './bits';
import {C, S} from './cues';
import {BankLetter, LoveLetter, SecretLetter} from './items';
import {P, W16, popIn, talk} from './kit16';
import {NameTagWorld} from './Part1';
import {Bunker, DeskTop, DoorSign, WarRoom} from './sets';

/* =====================================================================
 * PARTE 4 (5:00–6:36): la valigetta va alla Marina spagnola, la "spintarella" britannica, le spie tedesche
 * fotografano le lettere, la trappola del ciglio, la catena di comando fino a Hitler, il telegramma a Churchill.
 * ===================================================================== */

const wmx = (lon: number, lat: number): [number, number] => {
  const [u, v] = mxy(lon, lat);
  return [600 + u * 0.72, 40 + v * 0.72];
};

/* ---------------------------------------------------------------- UFFICIO DELLA MARINA SPAGNOLA (Huelva) */
const SpanishOffice: React.FC<{t: number; cam: {x: number; y: number; z: number; r?: number}; id: string; behind?: React.ReactNode; onTable?: React.ReactNode; front?: React.ReactNode; safe?: number}> = ({t, cam, id, behind, onTable, front, safe = 0}) => (
  <W16
    id={id}
    cam={cam}
    bg="#2a2018"
    layers={[
      {
        depth: 0.82,
        node: (
          <g>
            <rect x={-900} y={-400} width={3700} height={1160} fill="#e9dcc0" />
            <TileWall x={-900} y={500} w={3700} h={260} tone="azulejo" size={65} />
            <rect x={-900} y={490} width={3700} height={16} fill="#8a5a32" />
            <rect x={1380} y={40} width={380} height={420} fill="#ffe7a8" stroke={OUT} strokeWidth={10} />
            <path d="M 1570 40 L 1570 460 M 1380 250 L 1760 250" stroke={OUT} strokeWidth={10} />
            <DoorSign x={760} y={150} text="MARINA" sub="COMANDANCIA · HUELVA" />
            {/* cassaforte */}
            <g transform="translate(220 760)">
              <rect x={-130} y={-300} width={260} height={300} rx={10} fill="#4a4f4a" stroke={OUT} strokeWidth={8} />
              <g transform={`translate(-120 -290) scale(${1 - safe * 1.9} 1) translate(120 290)`}>
                <rect x={-120} y={-290} width={240} height={280} rx={8} fill="#5d6460" stroke={OUT} strokeWidth={6} />
                <circle cx={40} cy={-150} r={40} fill="#c9cbc0" stroke={OUT} strokeWidth={6} />
                <line x1={40} y1={-150} x2={40 + Math.cos(t * 3) * 30} y2={-150 + Math.sin(t * 3) * 30} stroke={OUT} strokeWidth={6} />
              </g>
            </g>
            <Paint x={-900} y={-400} w={3700} h={1160} o={0.25} />
          </g>
        ),
      },
      {depth: 0.9, node: <rect x={-900} y={760} width={3700} height={700} fill="#b5603a" />},
      {depth: 0.95, node: <HangLamp x={960} y={-80} cord={300} floorY={1000} spread={1000} t={t} id={`${id}lamp`} shade="#e9e4da" />},
      {
        depth: 1,
        node: (
          <g>
            {behind}
            <DeskFront2 x={330} y={850} w={1260} h={320} tone="#6a4428" />
            {onTable}
            {front}
          </g>
        ),
      },
    ]}
  />
);

/* ---------------------------------------------------------------- 67 · "BUT HERE'S THE TWIST. THE BRIEFCASE… DID NOT GO TO THE GERMANS." */
export const Twist67: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.twist, {x: 960, y: 560, z: 1.0, r: -1}],
    [C.didNot, {x: 1080, y: 640, z: 1.25, r: 1}, 'power2.inOut'],
    [S.navy, {x: 1000, y: 640, z: 1.3, r: 1}],
  ]);
  const reach = ramp(t, C.briefcase2 - 0.3, C.didNot, 'power2.out');
  const away = ramp(t, C.didNot + 0.1, C.didNot + 0.5, 'power3.out');
  return (
    <SpanishOffice
      t={t}
      cam={cam}
      id="twist"
      behind={<P who="spy" x={1400} y={1020} s={0.86} t={t} expr={away > 0.5 ? 'annoyed' : 'sly'} look={-0.8} lookY={0.5} armL={reach * 120 * (1 - away * 0.6)} tilt={reach * -8} seed={9} />}
      onTable={
        <g>
          <g transform={`translate(${mix(1060, 520, away)} 800) rotate(${away * -6})`}>
            <Briefcase x={0} y={0} s={0.45} wet />
          </g>
          {away > 0 && away < 1 && [0, 1, 2].map((i) => <line key={i} x1={mix(1060, 520, away) + 120 + i * 30} x2={mix(1060, 520, away) + 260 + i * 40} y1={760 + i * 24} y2={760 + i * 24} stroke="#fff" strokeWidth={6} opacity={(1 - away) * 0.8} strokeLinecap="round" />)}
        </g>
      }
    />
  );
};

/* ---------------------------------------------------------------- 68 · "IT WENT TO THE SPANISH NAVY." */
export const Navy68: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.navy, {x: 760, y: 560, z: 1.1, r: -1}],
    [S.wait, {x: 700, y: 540, z: 1.2, r: 1}, 'sine.inOut'],
  ]);
  return (
    <SpanishOffice
      t={t}
      cam={cam}
      id="navy"
      safe={ramp(t, C.navy - 0.2, C.navy + 0.3)}
      behind={<P who="navyES" x={760} y={1020} s={0.88} t={t} expr="smug" look={-0.4} lookY={0.4} armL={70} seed={3} />}
      onTable={
        <g transform="translate(520 800)">
          <Briefcase x={0} y={0} s={0.45} wet />
          <Stamp text="MARINA" x={0} y={-10} p={ramp(t, C.navy - 0.1, C.navy + 0.05)} size={60} rot={-10} />
        </g>
      }
    />
  );
};

/* ---------------------------------------------------------------- 69 · "AND FOR DAYS, LONDON COULD ONLY WAIT, AND HOPE THAT SOMEONE WOULD OPEN IT." */
export const Wait69: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.wait, {x: 960, y: 560, z: 1.05, r: 1}],
    [C.hope, {x: 960, y: 640, z: 1.2, r: -1}, 'sine.inOut'],
    [S.push, {x: 960, y: 650, z: 1.26, r: -1}],
  ]);
  const days = Math.floor(ramp(t, C.forDays, C.hope, 'none') * 7);
  const pace = Math.sin((t - S.wait) * 1.6);
  return (
    <WarRoom
      t={t}
      cam={cam}
      id="wait"
      lampOn={0.9}
      behind={
        <g>
          <P who="montagu" x={600} y={1020} s={0.84} t={t} expr="annoyed" look={t > C.hope ? 0.6 : 0.2} lookY={t > C.hope ? 0.8 : 0} armR={40 + Math.abs(Math.sin(t * 14)) * 20} seed={2} />
          <P who="cholmondeley" x={1300 + pace * 140} y={1020} s={0.86} t={t} expr="worried" look={t > C.hope ? -0.6 : pace > 0 ? 0.8 : -0.8} lookY={t > C.hope ? 0.8 : 0} walk={t < C.hope ? t * 6 : undefined} side={t < C.hope ? (Math.cos((t - S.wait) * 1.6) > 0 ? 1 : -1) : undefined} seed={6} />
        </g>
      }
      onTable={
        <g>
          <Telephone x={960} y={850} s={0.9} />
          <g transform="translate(480 760)">
            <TearCalendar x={0} y={0} s={0.55} top="MAY" big={`${1 + days}`} sub="1943" rot={-4} />
          </g>
        </g>
      }
      wallExtra={<Clock x={330} y={150} r={64} h={(t - S.wait) * 24} m={((t - S.wait) * 600) % 60} />}
    />
  );
};

/* ---------------------------------------------------------------- 70 · "SO THE BRITISH GAVE THE GERMANS A LITTLE PUSH." */
export const Push70: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.push, {x: 960, y: 600, z: 1.05, r: -1}],
    [C.push, {x: 1060, y: 760, z: 1.45, r: 1}, 'power2.inOut'],
    [S.radio, {x: 1080, y: 760, z: 1.5, r: 1}],
  ]);
  const nudge = ramp(t, C.push - 0.25, C.push + 0.15, 'power2.out');
  return (
    <WarRoom
      t={t}
      cam={cam}
      id="push"
      behind={
        <g>
          <P who="montagu" x={700} y={1020} s={0.86} t={t} expr="sly" look={0.7} lookY={0.7} armR={20 + nudge * 50} seed={2} />
          <P who="cholmondeley" x={1420} y={1020} s={0.86} t={t} expr="smug" look={-0.6} lookY={0.7} seed={6} />
        </g>
      }
      onTable={
        <g>
          <line x1={860} y1={720} x2={mix(1000, 1080, nudge)} y2={836} stroke="#3a2416" strokeWidth={10} strokeLinecap="round" />
          <g transform={`translate(${mix(1110, 1170, nudge)} 850) rotate(${nudge * 6}) scale(0.95)`}>
            <SoldierToken color="#6a6d59" />
          </g>
          <g transform="translate(1340 820) scale(0.32)">
            <Briefcase x={0} y={0} />
          </g>
          <path d="M 1200 760 Q 1250 720 1290 760" stroke="#b3261e" strokeWidth={5} fill="none" strokeDasharray="10 8" opacity={nudge} />
        </g>
      }
    />
  );
};

/* ---------------------------------------------------------------- 71 · "THEY SENT MESSAGES THEY EXPECTED THE ENEMY TO INTERCEPT…" */
export const Radio71: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.radio, {x: 600, y: 520, z: 1.05, r: -1}],
    [C.intercept, {x: 1500, y: 560, z: 1.1, r: 1}, 'power2.inOut'],
    [S.telegram, {x: 1560, y: 560, z: 1.18, r: 1}],
  ]);
  const heard = ramp(t, C.intercept - 0.2, C.intercept + 0.3);
  return (
    <W16
      id="radio"
      cam={cam}
      bg="#0a0e1c"
      layers={[
        {
          depth: 0.6,
          node: (
            <g>
              <rect x={-900} y={-500} width={4400} height={1400} fill="#0e1428" />
              {Array.from({length: 40}, (_, i) => <circle key={i} cx={(i * 397) % 4000 - 800} cy={(i * 211) % 600 - 300} r={2 + (i % 3)} fill="#fff" opacity={0.5} />)}
              <path d="M -900 760 Q 0 690 900 740 Q 1800 700 3400 750 L 3400 1400 L -900 1400 Z" fill="#141c30" />
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <RadioMast x={300} y={760} h={620} />
              <text x={300} y={830} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={36} fill="#c9c2a0" letterSpacing={6}>LONDON</text>
              {Array.from({length: 6}, (_, i) => {
                const ph = ((t - S.radio) * 0.7 + i / 6) % 1;
                const x = 300 + ph * 1500;
                return <path key={i} d={`M ${x} ${110 + Math.sin(ph * 8) * 20} q 40 -40 0 -80 M ${x + 30} ${150} q 70 -80 0 -160`} stroke="#ffcf4a" strokeWidth={8} fill="none" opacity={1 - ph} transform={`translate(0 ${ph * 40})`} />;
              })}
              <RadioWaves x={300} y={140} t={t} s={1.2} />
              {/* posto d'ascolto tedesco */}
              <rect x={1250} y={500} width={700} height={300} fill="#3a3a36" stroke={OUT} strokeWidth={8} />
              <rect x={1300} y={540} width={260} height={170} rx={10} fill="#5a4a34" stroke={OUT} strokeWidth={6} />
              {[0, 1, 2].map((i) => <circle key={i} cx={1350 + i * 80} cy={600} r={22} fill="#c9cbc0" stroke={OUT} strokeWidth={4} />)}
              <rect x={1340} y={650} width={180} height={30} fill="#ffe48a" opacity={0.4 + 0.4 * Math.abs(Math.sin(t * 9))} />
              <P who="officerDE" x={1720} y={1000} s={0.8} t={t} expr={heard > 0.5 ? 'smug' : 'neutral'} look={-0.8} lookY={0.2} armL={heard * 60} seed={5} />
              {/* cuffie */}
              <g transform={`translate(1720 ${1000 - 600 * 0.8}) scale(0.8)`}>
                <path d="M -170 -20 Q -170 -230 0 -230 Q 170 -230 170 -20" stroke="#1a1414" strokeWidth={18} fill="none" />
                <rect x={-196} y={-50} width={50} height={90} rx={16} fill="#1a1414" />
                <rect x={146} y={-50} width={50} height={90} rx={16} fill="#1a1414" />
              </g>
              <g transform="translate(1520 820) rotate(-6)" opacity={heard}>
                <rect x={-150} y={-60} width={300} height={120} fill="#f3ead2" stroke={OUT} strokeWidth={4} />
                <HandText x={-130} y={10} text="BRIEFCASE!!" p={ramp(t, C.intercept, C.intercept + 0.8)} size={46} color="#1d1a18" anchor="start" />
              </g>
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 72 · "…SAYING THE BRIEFCASE HAD TO BE RECOVERED AT ALL COSTS." */
export const Telegram72: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.telegram, {x: 1920, y: 960, z: 1.3, r: -2}],
    [C.recovered, {x: 1960, y: 1120, z: 1.4, r: 1}, 'power2.inOut'],
    [S.panic, {x: 1980, y: 1140, z: 1.5, r: 1}],
  ]);
  const l1 = ramp(t, S.telegram + 0.2, C.recovered - 0.1, 'none');
  const l2 = ramp(t, C.recovered - 0.1, C.recovered + 1.0, 'none');
  return (
    <DeskTop t={t} cam={cam} id="telegram" tone="wood">
      <g transform="translate(1920 1080) rotate(-2)">
        <rect x={-640 + 12} y={-420 + 16} width={1280} height={840} fill="#000" opacity={0.3} />
        <rect x={-640} y={-420} width={1280} height={840} fill="#efe2b8" stroke={OUT} strokeWidth={6} />
        <text x={0} y={-320} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={56} fill="#2a2420" letterSpacing={10}>SIGNAL</text>
        <text x={-560} y={-240} fontFamily={FONT_TYPE} fontSize={34} fill="#5a4a3a">PRIORITY: MOST IMMEDIATE</text>
        <line x1={-580} x2={580} y1={-210} y2={-210} stroke="#2a2420" strokeWidth={4} />
        {[
          ['BRIEFCASE OF MAJOR MARTIN', l1, -110],
          ['MUST BE RECOVERED', l2, 10],
          ['AT ALL COSTS', l2, 110],
        ].map(([txt, p, y], i) => (
          <g key={i} transform={`translate(-560 ${y})`}>
            <rect x={-8} y={-48} width={(txt as string).length * 40 * (p as number)} height={64} fill="#f4f0e0" />
            <TypeLine x={0} y={0} text={txt as string} p={p as number} size={60} />
          </g>
        ))}
        <Stamp text="URGENT" x={330} y={290} p={ramp(t, C.recovered + 0.85, C.recovered + 1.0)} size={80} rot={-8} />
      </g>
    </DeskTop>
  );
};

/* ---------------------------------------------------------------- 73 · "NOTHING MAKES A SECRET LOOK MORE REAL THAN PEOPLE PANICKING ABOUT IT." */
export const Panic73: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.panic, {x: 960, y: 560, z: 1.05, r: -2}],
    [C.panicking, {x: 960, y: 520, z: 1.15, r: 2}, 'sine.inOut'],
    [S.pressure, {x: 960, y: 510, z: 1.2, r: 2}],
  ]);
  const wink = t > C.panicking + 0.5;
  const panic = (ph: number) => Math.sin(t * 15 + ph) * 25;
  return (
    <WarRoom
      t={t}
      cam={cam}
      id="panic"
      behind={
        <g>
          <P who="montagu" x={640} y={1020} s={0.86} t={t} expr={wink ? 'sly' : 'worried'} look={wink ? 0 : Math.sin(t * 7)} armL={wink ? 20 : 140 + panic(0)} armR={wink ? 20 : 140 + panic(1)} tilt={wink ? 0 : Math.sin(t * 9) * 6} seed={2} />
          <P who="cholmondeley" x={1290} y={1020} s={0.88} t={t} expr={wink ? 'smug' : 'surprised'} look={wink ? 0 : Math.sin(t * 6 + 1)} armL={wink ? 20 : 150 + panic(2)} armR={wink ? 20 : 150 + panic(3)} tilt={wink ? 0 : Math.sin(t * 8 + 1) * 7} seed={6} />
          {!wink && [0, 1, 2, 3].map((i) => {
            const ph = ((t * 1.6 + i / 4) % 1);
            return <path key={i} d={`M ${560 + i * 260} ${420 - ph * 120} q 10 20 0 30 q -10 -10 0 -30 Z`} fill="#8fd3ff" stroke={OUT} strokeWidth={3} opacity={1 - ph} />;
          })}
        </g>
      }
      onTable={
        <g>
          <Telephone x={960} y={850} s={0.9} lift={wink ? 0 : Math.abs(Math.sin(t * 6)) * 0.4} />
          {[0, 1, 2].map((i) => {
            const ph = ((t * 0.8 + i / 3) % 1);
            return (
              <g key={i} transform={`translate(${700 + i * 260 + Math.sin(ph * 6) * 40} ${820 - ph * 500}) rotate(${ph * 300})`} opacity={wink ? 0 : 1 - ph}>
                <rect x={-50} y={-60} width={100} height={120} fill="#f3ead2" stroke={OUT} strokeWidth={4} />
              </g>
            );
          })}
        </g>
      }
    />
  );
};

/* ---------------------------------------------------------------- 74 · "IN SPAIN, GERMAN INTELLIGENCE PUSHED HARD TO SEE THOSE PAPERS. AND EVENTUALLY, THEY GOT THEIR CHANCE." */
export const Pressure74: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.pressure, {x: 960, y: 560, z: 1.0, r: 1}],
    [C.pushedHard, {x: 1000, y: 520, z: 1.12, r: -1}, 'power2.inOut'],
    [C.chance, {x: 900, y: 640, z: 1.25, r: 1}, 'power2.inOut'],
    [S.darkroom, {x: 900, y: 650, z: 1.3, r: 1}],
  ]);
  const lean = ramp(t, C.pushedHard - 0.2, C.pushedHard + 0.3);
  const slide = ramp(t, C.chance, C.chance + 0.5, 'power2.inOut');
  return (
    <SpanishOffice
      t={t}
      cam={cam}
      id="pressure"
      behind={
        <g>
          <P who="navyES" x={560} y={1020} s={0.86} t={t} expr={slide > 0.3 ? 'sly' : 'annoyed'} look={slide > 0.3 ? -0.8 : 0.7} lookY={slide > 0.3 ? -0.4 : 0} seed={3} />
          <P who="spy" x={1230} y={1020} s={0.86} t={t} expr={slide > 0.5 ? 'smug' : 'sly'} look={-0.8} tilt={-lean * 10} mouthOpen={talk(t, C.inSpain + 0.6, C.eventually)} seed={9} />
          <P who="officerDE" x={1520} y={1020} s={0.86} t={t} expr={slide > 0.5 ? 'happy' : 'angry'} look={-0.8} armL={lean * 120 * (1 - slide)} seed={5} />
        </g>
      }
      onTable={
        <g transform={`translate(${mix(700, 1180, slide)} 800)`}>
          <Briefcase x={0} y={0} s={0.42} wet />
        </g>
      }
    />
  );
};

/* ---------------------------------------------------------------- 75 · CAMERA OSCURA: "THE LETTERS WERE CAREFULLY PULLED OUT, DRIED, AND PHOTOGRAPHED… THEN SOAKED AGAIN AND SLIPPED BACK INSIDE…" */
export const Darkroom75: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.darkroom, {x: 780, y: 560, z: 1.3, r: -2}],
    [C.dried, {x: 900, y: 440, z: 1.15, r: 0}, 'power2.inOut'],
    [C.photographed, {x: 1250, y: 520, z: 1.1, r: 1}, 'power2.inOut'],
    [C.soaked, {x: 800, y: 600, z: 1.3, r: -1}, 'power2.inOut'],
    [C.nobody, {x: 900, y: 560, z: 1.15, r: 0}, 'power2.inOut'],
    [S.berlin, {x: 920, y: 560, z: 1.2, r: 1}],
  ]);
  const pull = ramp(t, C.pulledOut, C.pulledOut + 0.7, 'power2.out');
  const hang = ramp(t, C.dried - 0.1, C.dried + 0.4, 'back.out(1.6)');
  const flashT = t - C.photographed - 0.15;
  const flash = flashT > 0 && flashT < 0.5 ? Math.exp(-flashT * 9) : 0;
  const soak = ramp(t, C.soaked, C.soaked + 0.6, 'power2.inOut');
  const back = ramp(t, C.slippedBack - 0.1, C.slippedBack + 0.5, 'power2.inOut');
  const onLine = hang > 0 && soak < 0.2;
  return (
    <W16
      id="dark"
      cam={cam}
      bg="#140606"
      layers={[
        {
          depth: 0.85,
          node: (
            <g>
              <OfficeWall x={-900} y={-400} w={3700} h={1160} panelH={260} tone="grey" seed={13} />
              <rect x={-900} y={-400} width={3700} height={1160} fill="#ff2a1a" opacity={0.28} style={{mixBlendMode: 'multiply'}} />
              <Paint x={-900} y={-400} w={3700} h={1160} o={0.3} />
            </g>
          ),
        },
        {depth: 0.9, node: <PlankFloor x={-900} y={760} w={3700} h={700} tone={['#3a1a14', '#2a120e']} />},
        {depth: 0.95, node: <HangLamp x={760} y={-60} cord={300} floorY={1000} spread={900} t={t} id="darklamp" shade="#3a1a14" color="#ff5a3a" />},
        {
          depth: 1,
          node: (
            <g>
              {/* filo per stendere */}
              <path d="M 300 160 Q 900 230 1500 160" stroke="#d9c79c" strokeWidth={4} fill="none" />
              {onLine &&
                [0, 1].map((i) => (
                  <g key={i} transform={`translate(${720 + i * 330} ${mix(-200, 200, hang) + Math.sin(t * 2 + i) * 4}) rotate(${Math.sin(t * 1.5 + i) * 3})`}>
                    <rect x={-14} y={-24} width={28} height={30} fill="#8a5a32" />
                    <rect x={-120} y={0} width={240} height={300} fill="#f3ead2" stroke={OUT} strokeWidth={4} />
                    <BlurLines x={-100} y={40} w={200} n={6} gap={36} seed={i + 40} />
                    {[0, 1, 2].map((k) => <ellipse key={k} cx={-60 + k * 60} cy={310 + ((t * 40 + k * 20) % 60)} rx={5} ry={8} fill="#9fd0e6" opacity={0.7} />)}
                  </g>
                ))}
              <TripodCamera x={1450} y={1000} s={0.95} flash={flash} />
              <P who="spy" x={1720} y={1020} s={0.78} t={t} expr={t > C.nobody ? 'sly' : 'neutral'} look={-0.8} seed={9} />
              {/* tavolo con vaschetta d'acqua e busta */}
              <g transform="translate(0 -90)">
              <rect x={260} y={820} width={900} height={36} fill="#5a3a24" stroke={OUT} strokeWidth={6} />
              <rect x={300} y={856} width={30} height={200} fill="#4a2e1c" />
              <rect x={1090} y={856} width={30} height={200} fill="#4a2e1c" />
              <rect x={360} y={760} width={360} height={64} rx={8} fill="#9fb8c8" stroke={OUT} strokeWidth={5} opacity={0.9} />
              <path d="M 380 776 Q 540 766 700 776" stroke="#e9f6ff" strokeWidth={4} fill="none" />
              <g transform="translate(920 790)">
                <Letter w={280} h={170} to="" rot={-4} seal stamp={false} />
              </g>
              {/* la lettera che esce, si bagna e rientra */}
              {pull > 0 && back < 1 && (
                <g transform={`translate(${mix(mix(920, 760, pull), 540, soak) + back * 380} ${mix(mix(790, 560, pull), 760, soak) + back * 30}) rotate(${mix(-90 * (1 - pull), 0, pull) + soak * 0})`} opacity={onLine ? 0 : 1}>
                  <rect x={-90} y={-110} width={180} height={220} fill="#f3ead2" stroke={OUT} strokeWidth={4} />
                  <BlurLines x={-70} y={-80} w={140} n={5} gap={34} seed={45} />
                </g>
              )}
              {/* sottile strumento a pinza */}
              {pull > 0 && pull < 1 && <path d={`M ${mix(920, 760, pull) + 40} ${mix(790, 560, pull) - 140} L ${mix(920, 760, pull)} ${mix(790, 560, pull) - 100}`} stroke="#c9cbc0" strokeWidth={6} />}
              </g>
            </g>
          ),
        },
        {depth: 1, node: <rect x={-900} y={-400} width={3700} height={1900} fill="#ffffff" opacity={flash * 0.85} />},
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 76 · "ON MAY 8TH, THE PHOTOS REACHED THE GERMANS." */
export const Berlin76: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.berlin, {x: 960, y: 560, z: 1.05, r: -1}],
    [C.photosReached, {x: 960, y: 700, z: 1.3, r: 1}, 'power2.inOut'],
    [S.trap, {x: 970, y: 710, z: 1.35, r: 1}],
  ]);
  const spread = ramp(t, C.photosReached, C.photosReached + 0.7, 'power3.out');
  return (
    <Bunker
      t={t}
      cam={cam}
      id="berlin"
      behind={<P who="officerDE" x={960} y={1020} s={0.88} t={t} expr={spread > 0.5 ? 'smug' : 'neutral'} look={0} lookY={0.8} seed={5} />}
      onTable={
        <g>
          <g transform="translate(470 760)">
            <TearCalendar x={0} y={0} s={0.5} top="MAY" big="8" sub="1943" rot={-4} />
          </g>
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={`translate(${960 + (i - 1.5) * 170 * spread} ${840 - spread * 20}) rotate(${(i - 1.5) * 10 * spread})`}>
              <rect x={-80} y={-100} width={160} height={200} fill="#f4f0e6" stroke={OUT} strokeWidth={4} />
              <rect x={-66} y={-86} width={132} height={150} fill="#8d877c" />
              <BlurLines x={-56} y={-70} w={112} n={4} gap={30} seed={60 + i} color="#3a3430" />
            </g>
          ))}
          <g transform={`translate(${mix(1300, 1260, spread)} 820) rotate(6)`}>
            <rect x={-130} y={-80} width={260} height={160} fill="#c9a86a" stroke={OUT} strokeWidth={5} />
            <Stamp text="BERLIN" x={0} y={0} p={1} size={44} rot={-8} />
          </g>
        </g>
      }
    />
  );
};

/* ---------------------------------------------------------------- 77 · "BUT THE BRITISH HAD SET A TRAP. INSIDE ONE OF THE LETTERS, THEY HAD HIDDEN A SINGLE EYELASH." */
export const Trap77: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.trap, {x: 1920, y: 1080, z: 0.95, r: -2}],
    [C.insideOne, {x: 1920, y: 1060, z: 1.25, r: 0}, 'power2.inOut'],
    [C.eyelash0, {x: 2020, y: 1040, z: 2.1, r: 1}, 'power3.inOut'],
    [S.gone, {x: 2030, y: 1040, z: 2.25, r: 1}],
  ]);
  const place = ramp(t, C.eyelash0 - 0.5, C.eyelash0 + 0.1, 'power2.inOut');
  const fold = ramp(t, C.eyelash0 + 0.4, S.gone, 'power2.inOut');
  return (
    <DeskTop t={t} cam={cam} id="trap" tone="green">
      <g transform="translate(1920 1080)">
        <g transform={`translate(0 ${-fold * 0}) scale(1 ${1 - fold * 0.5})`}>
          <rect x={-500} y={-620} width={1000} height={1240} fill="#f4ecd6" stroke={OUT} strokeWidth={6} />
          <line x1={-500} x2={500} y1={0} y2={0} stroke="#d9cdb0" strokeWidth={6} />
          <BlurLines x={-420} y={-540} w={840} n={9} gap={56} seed={70} />
          <BlurLines x={-420} y={60} w={840} n={9} gap={56} seed={71} />
        </g>
        <Eyelash x={mix(400, 100, place)} y={mix(-500, -20, place)} s={1.3} rot={-8} glow={t > C.eyelash0 ? 0.5 + 0.5 * Math.sin(t * 6) : 0} />
        {/* pinzette */}
        {place < 1 && (
          <g transform={`translate(${mix(400, 100, place) + 160} ${mix(-500, -20, place) - 60}) rotate(-30)`}>
            <path d="M 0 0 L 360 -40 M 0 6 L 360 30" stroke="#c9cbc0" strokeWidth={14} strokeLinecap="round" />
          </g>
        )}
      </g>
      <Stamp text="TRAP" x={2600} y={600} p={ramp(t, C.trap - 0.1, C.trap + 0.04)} size={150} rot={-10} />
    </DeskTop>
  );
};

/* ---------------------------------------------------------------- 78 · "WHEN THE BRIEFCASE FINALLY CAME BACK TO THEM ON MAY 11TH… THE EYELASH WAS GONE." */
export const Gone78: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.gone, {x: 960, y: 560, z: 1.0, r: -1}],
    [C.may11, {x: 960, y: 640, z: 1.12, r: 0}, 'sine.inOut'],
    [C.gone + 0.1, {x: 980, y: 700, z: 1.6, r: 2}, 'power3.inOut'],
    [S.someone, {x: 980, y: 700, z: 1.7, r: 2}],
  ]);
  const shock = t > C.goneW;
  const mag = ramp(t, C.gone - 0.6, C.gone, 'power2.inOut');
  return (
    <WarRoom
      t={t}
      cam={cam}
      id="gone"
      behind={
        <g>
          <P who="montagu" x={640} y={1020} s={0.86} t={t} expr={shock ? 'surprised' : 'neutral'} look={0.7} lookY={0.7} seed={2} />
          <P who="cholmondeley" x={1290} y={1020} s={0.88} t={t} expr={shock ? 'surprised' : 'worried'} look={-0.7} lookY={0.7} seed={6} />
        </g>
      }
      onTable={
        <g>
          <g transform="translate(470 760)">
            <TearCalendar x={0} y={0} s={0.5} top="MAY" big="11" sub="1943" rot={-4} />
          </g>
          <Briefcase x={1250} y={790} s={0.4} open={1} wet />
          <g transform="translate(960 800) rotate(-3)">
            <rect x={-170} y={-70} width={340} height={140} fill="#f4ecd6" stroke={OUT} strokeWidth={4} />
            <line x1={-170} x2={170} y1={0} y2={0} stroke="#d9cdb0" strokeWidth={4} />
            {/* dove c'era il ciglio */}
            <path d="M -50 -6 Q 0 -26 60 -14" stroke="#b3261e" strokeWidth={4} fill="none" strokeDasharray="8 7" opacity={shock ? 1 : 0} />
          </g>
          <g transform={`translate(${mix(1200, 990, mag)} ${mix(700, 790, mag)})`} opacity={mag}>
            <Magnifier x={0} y={0} s={0.55} rot={-30} />
          </g>
          {shock && <BigQ x={960} y={560} p={ramp(t, C.goneW, C.goneW + 0.3)} s={0.7} color="#b3261e" />}
        </g>
      }
    />
  );
};

/* ---------------------------------------------------------------- 79 · "SOMEONE HAD READ EVERYTHING." */
export const Someone79: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.someone, {x: 1920, y: 1080, z: 1.4, r: -3}],
    [S.serious, {x: 1920, y: 1060, z: 1.15, r: 2}, 'power2.out'],
  ]);
  const sh = ramp(t, S.someone, S.serious, 'none');
  return (
    <DeskTop t={t} cam={cam} id="someone" tone="wood" lamp={{x: 1920, y: 1080}}>
      <g transform="translate(1920 1080) rotate(-4)">
        <SecretLetter greece={1} sicily={1} cover={0} />
      </g>
      {/* ombre delle spie che si allungano sulla lettera */}
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${1520 + i * 380 + sh * 60} ${1500 + sh * 40}) skewX(-20) scale(${3.4})`} opacity={0.42}>
          <SpyIcon color="#000" eyes={false} />
        </g>
      ))}
    </DeskTop>
  );
};

/* ---------------------------------------------------------------- 80 · "AND IN GERMANY, THE LETTERS WERE TAKEN VERY SERIOUSLY." */
export const Serious80: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.serious, {x: 960, y: 560, z: 1.0, r: -1}],
    [C.seriously, {x: 960, y: 500, z: 1.25, r: 1}, 'power2.inOut'],
    [S.ordinary, {x: 960, y: 490, z: 1.3, r: 1}],
  ]);
  const nod = t > C.seriously ? Math.sin((t - C.seriously) * 10) * 6 : 0;
  return (
    <Bunker
      t={t}
      cam={cam}
      id="serious"
      behind={
        <g>
          {[600, 960, 1320].map((x, i) => (
            <g key={x}>
              <P who={i === 1 ? 'general' : 'officerDE'} x={x} y={1020} s={0.84} t={t} expr="annoyed" look={0} lookY={0.8} tilt={nod * (i % 2 ? 1 : -1)} seed={i + 4} />
              <g transform={`translate(${x + 60} ${700}) scale(0.4)`}>
                <Magnifier x={0} y={0} rot={-30} />
              </g>
            </g>
          ))}
        </g>
      }
      onTable={
        <g>
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i} transform={`translate(${560 + i * 200} 850) rotate(${(i - 2) * 6})`}>
              <rect x={-70} y={-50} width={140} height={100} fill="#f4f0e6" stroke={OUT} strokeWidth={4} />
              <rect x={-60} y={-40} width={120} height={70} fill="#8d877c" />
            </g>
          ))}
        </g>
      }
    />
  );
};

/* ---------------------------------------------------------------- 81 · "A GENERAL'S PRIVATE LETTER. A LOVESICK FIANCÉE. A BANK CHASING A DEBT. IT ALL FELT FAR TOO ORDINARY TO BE FAKE." */
export const Ordinary81: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.ordinary, {x: 960, y: 560, z: 1.0, r: -1}],
    [C.ordinary, {x: 960, y: 560, z: 1.05, r: 1}, 'sine.inOut'],
    [C.toBeFake, {x: 1180, y: 520, z: 1.25, r: 1}, 'power2.inOut'],
    [S.chain, {x: 1190, y: 520, z: 1.3, r: 1}],
  ]);
  const item = (at: number, until: number) => ramp(t, at - 0.1, at + 0.3, 'back.out(1.8)') * (1 - ramp(t, until - 0.2, until));
  const i1 = item(C.generalsLetter, C.lovesick);
  const i2 = item(C.lovesick, C.bankDebt);
  const i3 = item(C.bankDebt, C.ordinary);
  const expr = t < C.lovesick ? 'smug' : t < C.bankDebt ? 'happy' : t < C.ordinary ? 'worried' : 'sly';
  return (
    <Bunker
      t={t}
      cam={cam}
      id="ordinary"
      behind={<P who="officerDE" x={640} y={1020} s={0.88} t={t} expr={expr} look={0.7} lookY={0.2} armR={t > C.ordinary ? 80 : 30} seed={5} />}
      front={
        <g>
          {i1 > 0 && (
            <g transform={`translate(1220 560) scale(${0.42 * i1}) rotate(-4)`}>
              <SecretLetter greece={1} />
            </g>
          )}
          {i2 > 0 && (
            <g transform={`translate(1220 560) scale(${0.62 * i2}) rotate(5)`}>
              <LoveLetter />
            </g>
          )}
          {i2 > 0 && [0, 1, 2].map((k) => <path key={k} d="M 0 0 C -14 -16 -30 0 0 22 C 30 0 14 -16 0 0 Z" fill="#c0303a" transform={`translate(${880 + k * 60} ${330 - ((t * 60 + k * 30) % 90)}) scale(${1.4 * i2})`} opacity={i2} />)}
          {i3 > 0 && (
            <g transform={`translate(1220 560) scale(${0.5 * i3}) rotate(-6)`}>
              <BankLetter hl={1} />
            </g>
          )}
          <Stamp text="ECHT" sub="GENUINE" x={1220} y={560} p={ramp(t, C.toBeFake + 0.4, C.toBeFake + 0.55)} size={130} rot={-10} />
        </g>
      }
    />
  );
};

/* ---------------------------------------------------------------- 82 · "THE STORY MADE ITS WAY UP THE CHAIN, ALL THE WAY TO HITLER." */
export const Chain82: React.FC<{t: number}> = ({t}) => {
  const levels: {who: 'officerDE' | 'general' | 'rommel' | 'hitler'; y: number}[] = [
    {who: 'officerDE', y: 1000},
    {who: 'officerDE', y: 300},
    {who: 'general', y: -400},
    {who: 'hitler', y: -1100},
  ];
  const k = ramp(t, S.chain, C.hitlerTop, 'power1.inOut');
  const camY = mix(620, -1500, k);
  const cam = {x: 960, y: camY, z: 1.0, r: Math.sin(t * 2) * 0.6};
  const fileY = mix(820, -1280, ramp(t, S.chain + 0.2, C.hitlerTop + 0.1, 'power1.inOut'));
  return (
    <W16
      id="chain"
      cam={cam}
      bg="#1a1614"
      layers={[
        {
          depth: 0.8,
          node: (
            <g>
              <rect x={-900} y={-2400} width={3700} height={3900} fill="#615f58" />
              {Array.from({length: 32}, (_, i) => <line key={i} x1={-900} x2={2800} y1={-2400 + i * 120} y2={-2400 + i * 120} stroke="#4f4d47" strokeWidth={5} />)}
              <Paint x={-900} y={-2400} w={3700} h={3900} o={0.3} />
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              {levels.map((l, i) => (
                <g key={i}>
                  <HangLamp x={960} y={l.y - 650} cord={200} floorY={l.y - 120} spread={600} t={t + i} id={`chl${i}`} shade="#3a3e3a" pool={false} />
                  <P who={l.who} x={960 + (i % 2 ? 160 : -160)} y={l.y + 60} s={0.78} t={t} expr={l.who === 'hitler' ? (t > C.hitlerTop ? 'smug' : 'neutral') : 'neutral'} look={0} lookY={-0.8} armL={i % 2 ? 0 : 120} armR={i % 2 ? 120 : 0} seed={i + 2} shadow={false} />
                  <rect x={560} y={l.y - 150} width={800} height={36} fill="#5a3a24" stroke={OUT} strokeWidth={6} />
                  <rect x={600} y={l.y - 114} width={720} height={160} fill="#4a2e1c" stroke={OUT} strokeWidth={6} />
                </g>
              ))}
              <g transform={`translate(${960 + Math.sin(fileY / 200) * 120} ${fileY}) rotate(${Math.sin(fileY / 150) * 12})`}>
                <rect x={-80} y={-50} width={160} height={100} fill="#c9a86a" stroke={OUT} strokeWidth={5} />
                <text x={0} y={10} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={26} fill="#b3261e">GEHEIM</text>
              </g>
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 83 · "ON MAY 14TH, HITLER CONCLUDED THAT THE ALLIES WOULD STRIKE SARDINIA AND GREECE." */
export const HitlerMap83: React.FC<{t: number}> = ({t}) => {
  const [sx, sy] = wmx(9.0, 40.1);
  const [gx, gy] = wmx(22.0, 39.0);
  const cam = camAt(t, [
    [S.hitlerMap, {x: 960, y: 540, z: 1.0, r: -1}],
    [C.strike, {x: 960, y: 480, z: 1.12, r: 0}, 'sine.inOut'],
    [C.sardinia2, {x: sx + 60, y: sy, z: 1.5, r: 2}, 'power3.inOut'],
    [C.greece2, {x: gx - 60, y: gy, z: 1.5, r: -1}, 'power3.inOut'],
    [S.panzer, {x: gx - 80, y: gy + 10, z: 1.6, r: -1}],
  ]);
  const pinS = ramp(t, C.sardinia2 - 0.1, C.sardinia2 + 0.2, 'back.out(2.5)');
  const pinG = ramp(t, C.greece2 - 0.1, C.greece2 + 0.2, 'back.out(2.5)');
  const [msx, msy] = mxy(9.0, 40.1);
  const [mgx, mgy] = mxy(22.0, 39.0);
  return (
    <Bunker
      t={t}
      cam={cam}
      id="hitlermap"
      mapGlow={{sardinia: pinS}}
      mapChildren={
        <g>
          <RedCircle x={msx} y={msy} rx={36} ry={52} p={pinS} w={5} />
          <RedCircle x={mgx} y={mgy} rx={60} ry={50} p={pinG} w={5} />
          {[[msx, msy, pinS], [mgx, mgy, pinG]].map(([x, y, p], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${p})`}>
              <line x1={0} y1={0} x2={0} y2={-40} stroke="#2a1a10" strokeWidth={3} />
              <circle cx={0} cy={-40} r={9} fill="#b3261e" stroke="#2a1a10" strokeWidth={2} />
            </g>
          ))}
        </g>
      }
      behind={<P who="hitler" x={1380} y={1020} s={0.88} t={t} expr={t > C.strike ? 'angry' : 'smug'} look={-0.7} lookY={-0.4} armL={t > C.concluded ? 130 : 20} mouthOpen={talk(t, C.concluded, S.panzer, 1.3)} seed={1} />}
      onTable={
        <g transform="translate(470 760)">
          <TearCalendar x={0} y={0} s={0.5} top="MAY" big="14" sub="1943" rot={-4} />
        </g>
      }
    />
  );
};

/* ---------------------------------------------------------------- 84 · "IN LONDON, A SHORT MESSAGE REACHED CHURCHILL." */
export const Churchill84: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.churchill2, {x: 960, y: 560, z: 1.0, r: 1}],
    [S.swallowed, {x: 860, y: 520, z: 1.3, r: -1}, 'power2.inOut'],
  ]);
  const hand = ramp(t, C.churchill2 - 0.6, C.churchill2, 'power2.out');
  return (
    <WarRoom
      t={t}
      cam={cam}
      id="church2"
      wallExtra={<DoorSign x={1670} y={600} text="WAR ROOM" sub="CABINET OFFICE" />}
      behind={
        <g>
          <P who="churchill" x={760} y={1020} s={0.88} t={t} expr={hand > 0.5 ? 'sly' : 'neutral'} look={0.6} lookY={0.4} seed={4} />
          <P who="officerRN" x={1400} y={1020} s={0.82} t={t} expr="neutral" look={-0.7} armL={hand * 80} seed={8} />
        </g>
      }
      onTable={
        <g transform={`translate(${mix(1240, 980, hand)} ${mix(700, 760, hand)}) rotate(${-6 + hand * 4})`}>
          <rect x={-120} y={-80} width={240} height={160} fill="#efe2b8" stroke={OUT} strokeWidth={4} />
          <text x={0} y={-36} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={28} fill="#2a2420" letterSpacing={4}>SIGNAL</text>
          <BlurLines x={-90} y={-10} w={180} n={3} gap={26} seed={88} />
        </g>
      }
    />
  );
};

/* ---------------------------------------------------------------- 85 · "MINCEMEAT SWALLOWED, ROD, LINE AND SINKER." */
export const Swallowed85: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.swallowed, {x: 1920, y: 1000, z: 1.25, r: -2}],
    [C.sinker, {x: 1920, y: 1080, z: 1.35, r: 1}, 'sine.inOut'],
    [S.fish, {x: 1930, y: 1090, z: 1.4, r: 1}],
  ]);
  const w = (at: number) => ramp(t, at - 0.05, at + 0.25, 'none');
  const words: [string, number, number, number][] = [
    ['MINCEMEAT', C.swallowed, -420, -60],
    ['SWALLOWED', C.swallowed + 0.34, 120, -60],
    ['ROD,', C.rod, -420, 90],
    ['LINE', C.line, -160, 90],
    ['AND SINKER', C.sinker - 0.12, 120, 90],
  ];
  return (
    <DeskTop t={t} cam={cam} id="swallow" tone="wood">
      <g transform="translate(1920 1080) rotate(-2)">
        <rect x={-640 + 12} y={-380 + 16} width={1280} height={760} fill="#000" opacity={0.3} />
        <rect x={-640} y={-380} width={1280} height={760} fill="#efe2b8" stroke={OUT} strokeWidth={6} />
        <text x={0} y={-280} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={54} fill="#2a2420" letterSpacing={10}>SIGNAL</text>
        <text x={-560} y={-210} fontFamily={FONT_TYPE} fontSize={32} fill="#5a4a3a">FROM: LONDON</text>
        <text x={560} y={-210} textAnchor="end" fontFamily={FONT_TYPE} fontSize={32} fill="#5a4a3a">TO: PRIME MINISTER</text>
        <line x1={-580} x2={580} y1={-180} y2={-180} stroke="#2a2420" strokeWidth={4} />
        {words.map(([txt, at, x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <rect x={-6} y={-54} width={txt.length * 44 * w(at)} height={70} fill="#f6efd6" />
            <TypeLine x={0} y={0} text={txt} p={w(at)} size={70} />
          </g>
        ))}
      </g>
      {/* fumo del sigaro che sale da sotto */}
      {[0, 1, 2, 3].map((i) => {
        const ph = ((t * 0.3 + i / 4) % 1);
        return <circle key={i} cx={2700 + Math.sin(ph * 6 + i) * 40} cy={1700 - ph * 900} r={40 + ph * 120} fill="#e9e4da" opacity={0.3 * (1 - ph)} />;
      })}
    </DeskTop>
  );
};

/* ---------------------------------------------------------------- 86 · "THE FISH HAD TAKEN THE BAIT." */
export const Fish86: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.fish, {x: 960, y: 540, z: 1.1, r: -2}],
    [S.question, {x: 980, y: 560, z: 1.25, r: 1}, 'power2.in'],
  ]);
  const gulp = ramp(t, C.bait2 - 0.35, C.bait2 + 0.05, 'power2.in');
  const swim = ramp(t, S.fish, C.bait2 - 0.3, 'power1.out');
  const fx = mix(1900, 1180, swim) - gulp * 60;
  return (
    <W16
      id="fish"
      cam={cam}
      bg="#06121e"
      layers={[
        {
          depth: 0.6,
          node: (
            <g>
              <defs>
                <linearGradient id="deep2" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#1d4a6a" />
                  <stop offset="100%" stopColor="#04101c" />
                </linearGradient>
              </defs>
              <rect x={-600} y={-400} width={3100} height={1900} fill="url(#deep2)" />
              {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${300 + i * 420} -400 L ${200 + i * 420} 1300 L ${360 + i * 420} 1300 L ${400 + i * 420} -400 Z`} fill="#bfe6ff" opacity={0.06} />)}
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              {gulp < 0.9 && <Hook x={820} y={560} len={1000} swing={Math.sin(t * 1.3) * 3} bait={<Letter w={220} h={140} to="" rot={-6} stamp={false} />} />}
              <Fish x={fx} y={640} s={1.25} dir={-1} mouth={gulp < 0.9 ? 0.6 + gulp * 0.4 : 0} stache eye={-0.8} color="#7a8a6a" />
              {gulp > 0.9 && [0, 1, 2, 3].map((i) => <circle key={i} cx={fx - 300 + i * 30} cy={560 - ((t - C.bait2) * 300 + i * 40)} r={10 + i * 3} fill="none" stroke="#bfe6ff" strokeWidth={4} />)}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 87 · "NOW THE ONLY QUESTION WAS WHETHER IT WOULD LAST… UNTIL THE REAL INVASION BEGAN." */
const Hourglass: React.FC<{x: number; y: number; s?: number; p: number; t: number}> = ({x, y, s = 1, p, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-110} y={-260} width={220} height={24} rx={6} fill="#5a3a24" stroke={OUT} strokeWidth={5} />
    <rect x={-110} y={236} width={220} height={24} rx={6} fill="#5a3a24" stroke={OUT} strokeWidth={5} />
    <path d="M -90 -236 L 90 -236 Q 90 -100 10 0 Q 90 100 90 236 L -90 236 Q -90 100 -10 0 Q -90 -100 -90 -236 Z" fill="#cfe6f0" fillOpacity={0.3} stroke={OUT} strokeWidth={5} />
    <path d={`M ${-80 * (1 - p)} ${-220 + 200 * p} L ${80 * (1 - p)} ${-220 + 200 * p} L 0 -10 Z`} fill="#e0c07a" />
    <path d={`M -86 230 L 86 230 L ${60 * (1 - p * 0.7)} ${230 - 150 * p} L ${-60 * (1 - p * 0.7)} ${230 - 150 * p} Z`} fill="#e0c07a" />
    <line x1={0} y1={0} x2={0} y2={230 - 150 * p} stroke="#e0c07a" strokeWidth={4} strokeDasharray="6 6" strokeDashoffset={-t * 60} />
  </g>
);

export const Question87: React.FC<{t: number}> = ({t}) => {
  const [sx, sy] = wmx(14.1, 37.5);
  const cam = camAt(t, [
    [S.question, {x: 960, y: 560, z: 1.0, r: 0}],
    [C.last, {x: 900, y: 600, z: 1.15, r: -1}, 'sine.inOut'],
    [C.realInvasion, {x: sx, y: sy + 40, z: 1.5, r: 1}, 'power2.inOut'],
    [S.invasion, {x: sx, y: sy + 30, z: 1.75, r: 1}, 'power2.in'],
  ]);
  const sand = ramp(t, S.question, S.invasion, 'none');
  const month = t < C.last ? 'MAY' : t < C.realInvasion ? 'JUNE' : 'JULY';
  return (
    <WarRoom
      t={t}
      cam={cam}
      id="question"
      lampOn={0.75}
      mapGlow={{sicily: ramp(t, C.realInvasion, C.began)}}
      mapChildren={
        <g transform={`translate(${mxy(14.1, 37.5)[0]} ${mxy(14.1, 37.5)[1]}) scale(${ramp(t, C.began - 0.2, C.began + 0.1, 'back.out(2.5)')})`}>
          <line x1={0} y1={0} x2={0} y2={-40} stroke="#2a1a10" strokeWidth={3} />
          <circle cx={0} cy={-40} r={9} fill="#2f5da8" stroke="#2a1a10" strokeWidth={2} />
        </g>
      }
      behind={
        <g>
          <P who="montagu" x={560} y={1020} s={0.84} t={t} expr="worried" look={0.6} lookY={0.6} seed={2} />
          <P who="cholmondeley" x={1380} y={1020} s={0.86} t={t} expr="worried" look={-0.6} lookY={0.6} seed={6} />
        </g>
      }
      onTable={
        <g>
          <Hourglass x={960} y={720} s={0.5} p={sand} t={t} />
          <g transform="translate(1180 770)">
            <TearCalendar x={0} y={0} s={0.45} top={month} big="1943" rot={4} />
          </g>
        </g>
      }
    />
  );
};

export {clamp, rand, FONT_HAND, FONT_STENCIL, LAMP, ThoughtBubble, Character, NameTagWorld, popIn};
