import React from 'react';
import {Character, OUT} from '../../lib/Character';
import {FONT_HAND, FONT_PRINT, FONT_STAMP, FONT_TYPE} from '../../lib/fonts';
import {camAt, clamp, mix, ramp, rand} from '../../lib/kit';
import {LAMP, Letter, Magnifier, MapArrow, OfficeWall, Paint, PlankFloor, SardineTin, Stamp, TileWall, WarMap, mxy, Hook} from '../../lib/propsWW2';
import {Draw, HandText, SpyIcon, TypeLine} from './bits';
import {C, S} from './cues';
import {
  AlexEnvelope, BankLetter, ClubBill, FatherLetter, IdCard, LongJohns, LoveLetter, PamPhoto, PocketBits, RationBook, RingReceipt, SardineNote, SecretLetter, TicketStub,
} from './items';
import {P, W16, popIn, talk} from './kit16';
import {NameTagWorld} from './Part1';
import {DeskTop, DoorSign, Morgue, StreetNight, WarRoom} from './sets';

/* =====================================================================
 * PARTE 2 (1:56–3:42): il corpo giusto, Glyndwr Michael, la nascita di "Major Martin", la pocket litter,
 * le lettere esca (Nye → Alexander, Mountbatten e le sardine), "tutto falso e noioso", la parte più difficile.
 * ===================================================================== */

const tick = (t: number, at: number) => ramp(t, at - 0.05, at + 0.3);
const Check: React.FC<{x: number; y: number; p: number}> = ({x, y, p}) => <Draw d={`M ${x - 30} ${y} L ${x - 6} ${y + 30} L ${x + 44} ${y - 40}`} p={p} color="#1f6a3a" w={14} />;

/* ---------------------------------------------------------------- 26 · "THE CORPSE HAD TO LOOK LIKE A MAN WHO DROWNED… NO BULLET HOLES." */
export const Checklist26: React.FC<{t: number}> = ({t}) => {
  const crash2 = C.drowned0 + 0.94;
  const cam = camAt(t, [
    [S.checklist, {x: 1920, y: 720, z: 1.35, r: -3}],
    [C.drowned0, {x: 1900, y: 930, z: 1.45, r: -1}, 'power2.inOut'],
    [crash2, {x: 1900, y: 1090, z: 1.45, r: 0}, 'power2.inOut'],
    [C.noBullet, {x: 1900, y: 1260, z: 1.5, r: 1}, 'power2.inOut'],
    [S.spDoctor, {x: 1900, y: 1250, z: 1.62, r: 2}],
  ]);
  const rows: [string, number][] = [
    ['look DROWNED AT SEA', C.drowned0 + 0.2],
    ['after a PLANE CRASH', crash2 + 0.2],
    ['NO BULLET HOLES', C.noBullet + 0.25],
  ];
  return (
    <DeskTop t={t} cam={cam} id="check" tone="green">
      <g transform="translate(1920 1080) rotate(-2)">
        <rect x={-560 + 14} y={-760 + 18} width={1120} height={1500} rx={30} fill="#000" opacity={0.3} />
        <rect x={-560} y={-760} width={1120} height={1500} rx={30} fill="#8a5a32" stroke={OUT} strokeWidth={8} />
        <rect x={-500} y={-680} width={1000} height={1360} fill="#f4ecd6" stroke={OUT} strokeWidth={5} />
        <rect x={-150} y={-800} width={300} height={110} rx={20} fill="#b9c4c8" stroke={OUT} strokeWidth={7} />
        <text x={0} y={-520} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={58} fill="#2a2420" letterSpacing={4}>THE BODY MUST:</text>
        {rows.map(([txt, at], i) => (
          <g key={i} transform={`translate(-420 ${-330 + i * 190})`}>
            <rect x={0} y={-60} width={80} height={80} fill="none" stroke="#2a2420" strokeWidth={6} />
            <Check x={40} y={-20} p={tick(t, at)} />
            <text x={120} y={0} fontFamily={FONT_TYPE} fontSize={54} fill="#2a2420">{txt}</text>
          </g>
        ))}
        <BlurLinesLite y={300} />
      </g>
    </DeskTop>
  );
};
const BlurLinesLite: React.FC<{y: number}> = ({y}) => (
  <g>
    {[0, 1, 2].map((i) => <rect key={i} x={-420} y={y + i * 70} width={600 - i * 120} height={14} rx={6} fill="#8a7a62" opacity={0.6} />)}
  </g>
);

/* ---------------------------------------------------------------- 27 · "NOTHING A SPANISH DOCTOR MIGHT FIND SUSPICIOUS." */
export const SpDoctor27: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.spDoctor, {x: 960, y: 560, z: 1.0, r: -2}],
    [C.suspicious, {x: 1010, y: 470, z: 1.3, r: 1}, 'power2.inOut'],
    [S.spilsbury, {x: 1020, y: 460, z: 1.38, r: 2}],
  ]);
  const s = 1.05;
  const x = 960;
  const y = 1240;
  const hy = y - 600 * s;
  const sus = t > C.suspicious;
  const lens = ramp(t, S.spDoctor + 0.2, C.suspicious - 0.2, 'power2.out');
  return (
    <W16
      id="spdoc"
      cam={cam}
      bg="#2a2018"
      layers={[
        {
          depth: 0.8,
          node: (
            <g>
              <TileWall x={-900} y={-400} w={3700} h={1160} tone="azulejo" size={90} />
              <rect x={1300} y={40} width={420} height={520} fill="#ffe7a8" stroke={OUT} strokeWidth={10} />
              <path d="M 1510 40 L 1510 560 M 1300 300 L 1720 300" stroke={OUT} strokeWidth={10} />
              <path d="M 1300 560 L 900 1200 L 1500 1200 L 1720 560 Z" fill="#fff3c4" opacity={0.18} />
              <Paint x={-900} y={-400} w={3700} h={1160} o={0.25} />
            </g>
          ),
        },
        {depth: 0.9, node: <rect x={-900} y={760} width={3700} height={700} fill="#b5603a" />},
        {
          depth: 1,
          node: (
            <g>
              <P who="doctor" x={x} y={y} s={s} t={t} expr={sus ? 'annoyed' : 'sly'} look={0.4} lookY={0.3} armR={lens * 115} seed={4} />
              <g transform={`translate(${mix(1300, x + 56 * s, lens)} ${mix(1100, hy + 10 * s, lens)})`}>
                <Magnifier x={0} y={0} s={0.9} rot={-30} />
                {lens > 0.9 && (
                  <g>
                    <circle r={86} fill="#fff" opacity={0.9} />
                    <circle cx={8} cy={4} r={sus ? 30 : 38} fill="#1a0f0a" />
                    <circle cx={20} cy={-10} r={10} fill="#fff" />
                    {sus && <path d="M -80 -40 Q 0 -70 80 -50" stroke="#17110e" strokeWidth={24} fill="none" strokeLinecap="round" />}
                  </g>
                )}
              </g>
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 28 · "SIR BERNARD SPILSBURY, ADVISED THEM ON WHAT KIND OF BODY COULD FOOL A DOCTOR." */
const LungChart: React.FC<{fill: number}> = ({fill}) => (
  <g>
    <rect x={-20} y={0} width={40} height={300} fill="#3a2416" />
    <rect x={-260} y={-560} width={520} height={600} rx={10} fill="#f4efe2" stroke={OUT} strokeWidth={7} />
    <text x={0} y={-500} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={48} fill="#2a2420" letterSpacing={6}>LUNGS</text>
    <defs>
      <clipPath id="lungclip">
        <path d="M -30 -430 C -120 -440 -200 -300 -190 -160 C -180 -60 -90 -40 -30 -90 Z M 30 -430 C 120 -440 200 -300 190 -160 C 180 -60 90 -40 30 -90 Z" />
      </clipPath>
    </defs>
    <path d="M -30 -430 C -120 -440 -200 -300 -190 -160 C -180 -60 -90 -40 -30 -90 Z M 30 -430 C 120 -440 200 -300 190 -160 C 180 -60 90 -40 30 -90 Z" fill="#f2b8b0" stroke={OUT} strokeWidth={6} />
    <g clipPath="url(#lungclip)">
      <rect x={-220} y={-60 - 340 * fill} width={440} height={400} fill="#5f9fd0" opacity={0.75} />
    </g>
    <path d="M 0 -470 L 0 -400 M 0 -400 L -40 -360 M 0 -400 L 40 -360" stroke={OUT} strokeWidth={8} fill="none" />
    <text x={0} y={0} textAnchor="middle" fontFamily={FONT_HAND} fontSize={46} fill="#1f3a7a" opacity={fill > 0.5 ? 1 : 0}>fluid = "drowned"</text>
  </g>
);

export const Spilsbury28: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.spilsbury, {x: 900, y: 520, z: 1.12, r: -2}],
    [C.advised, {x: 1000, y: 520, z: 1.0, r: 0}, 'power2.inOut'],
    [C.foolDoctor, {x: 820, y: 470, z: 1.22, r: 1}, 'power2.inOut'],
    [S.coroner, {x: 810, y: 460, z: 1.28, r: 2}],
  ]);
  const point = ramp(t, C.advised - 0.2, C.advised + 0.2, 'back.out(2)');
  return (
    <Morgue
      t={t}
      cam={cam}
      id="spils"
      front={
        <g>
          <P who="spilsbury" x={660} y={1060} s={0.88} t={t} expr={t > C.foolDoctor ? 'sly' : 'neutral'} look={0.6} armR={point * 100} mouthOpen={talk(t, C.advised - 0.2, C.foolDoctor - 0.2)} seed={7} />
          {point > 0 && <line x1={760} y1={560} x2={mix(760, 1040, point)} y2={mix(560, 420, point)} stroke="#3a2416" strokeWidth={8} strokeLinecap="round" />}
          <g transform="translate(1180 760)">
            <LungChart fill={ramp(t, C.advised, C.advised + 1.6, 'power1.inOut')} />
          </g>
          <P who="montagu" x={1620} y={1060} s={0.82} t={t} expr="neutral" look={-0.7} lookY={0.1} armL={40} seed={2} />
          <g transform={`translate(1540 760) rotate(-10)`}>
            <rect x={-60} y={-80} width={120} height={160} fill="#f3ead2" stroke={OUT} strokeWidth={4} />
            {[0, 1, 2, 3].map((i) => <line key={i} x1={-40} x2={-40 + 80 * clamp((t - C.advised - i * 0.4) / 0.4, 0, 1)} y1={-50 + i * 30} y2={-50 + i * 30} stroke="#1f3a7a" strokeWidth={5} />)}
          </g>
          <NameTagWorld x={600} y={250} name="SIR BERNARD SPILSBURY" role="BRITAIN'S MOST FAMOUS PATHOLOGIST" p={popIn(t, C.spilsbury)} />
        </g>
      }
    />
  );
};

/* ---------------------------------------------------------------- 29 · "AND A LONDON CORONER FOUND THE RIGHT MAN." */
export const Coroner29: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.coroner, {x: 960, y: 560, z: 1.05, r: 1}],
    [C.rightMan, {x: 900, y: 600, z: 1.25, r: -1}, 'power2.inOut'],
    [S.glyndwr, {x: 890, y: 590, z: 1.3, r: -1}],
  ]);
  const found = ramp(t, C.rightMan - 0.1, C.rightMan + 0.3, 'back.out(2)');
  return (
    <WarRoom
      t={t}
      cam={cam}
      id="coroner"
      noMap
      tone="grey"
      wallExtra={<DoorSign x={1200} y={250} text="CORONER" sub="ST PANCRAS · LONDON" />}
      behind={<P who="coroner" x={760} y={1020} s={0.88} t={t} expr={found > 0.5 ? 'smug' : 'neutral'} look={0.4} lookY={found > 0.5 ? -0.3 : 0.7} armR={found * 100} seed={5} />}
      onTable={
        <g>
          {Array.from({length: 8}, (_, i) => {
            const fl = ramp(t, S.coroner + 0.2 + i * 0.12, S.coroner + 0.32 + i * 0.12);
            return (
              <g key={i} transform={`translate(${1040 + i * 4} ${840}) rotate(${-fl * 70 + 10})`}>
                <rect x={-120} y={-150} width={240} height={150} fill={i % 2 ? '#f3ead2' : '#e9dfc6'} stroke={OUT} strokeWidth={4} />
              </g>
            );
          })}
          <g transform={`translate(${mix(1150, 1260, found)} ${mix(840, 600, found)}) rotate(${-4 + (1 - found) * 30})`} opacity={found > 0.02 ? 1 : 0}>
            <rect x={-170} y={-110} width={340} height={220} fill="#f4ecd6" stroke={OUT} strokeWidth={5} />
            <text x={0} y={-50} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={30} fill="#2a2420">MALE · 34</text>
            <rect x={-130} y={-20} width={260} height={50} fill="#141010" />
            <text x={0} y={80} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={26} fill="#5a4a3a">JAN. 1943</text>
          </g>
          <NameTagWorld x={520} y={260} name="BENTLEY PURCHASE" role="LONDON CORONER" p={popIn(t, C.coroner0)} />
        </g>
      }
    />
  );
};

/* ---------------------------------------------------------------- 30 · "HIS NAME WAS GLYNDWR MICHAEL. A THIRTY-FOUR-YEAR-OLD HOMELESS MAN FROM WALES," */
export const Glyndwr30: React.FC<{t: number}> = ({t}) => {
  const walkEnd = C.homeless0 + 0.3;
  const wk = ramp(t, S.glyndwr, walkEnd, 'none');
  const walking = t < walkEnd;
  const x = mix(300, 860, wk);
  const cam = camAt(t, [
    [S.glyndwr, {x: 760, y: 520, z: 1.05, r: -1}],
    [S.lampOut, {x: 900, y: 560, z: 1.22, r: 1}, 'sine.inOut'],
  ]);
  return (
    <StreetNight
      t={t}
      cam={cam}
      id="glyn"
      behind={
        <g>
          <P who="glyndwr" x={x} y={980} s={0.8} t={t} expr="sad" look={walking ? 0.8 : 0.2} lookY={0.5} walk={walking ? (t - S.glyndwr) * 5.5 : undefined} side={walking ? 1 : undefined} tilt={walking ? 4 : 8} seed={9} />
          <NameTagWorld x={1360} y={300} name="GLYNDWR MICHAEL" role="34 · HOMELESS · FROM WALES" p={popIn(t, C.glyndwr)} />
        </g>
      }
    />
  );
};

/* ---------------------------------------------------------------- 31 · "…WHO DIED IN JANUARY 1943 AFTER SWALLOWING RAT POISON." (con discrezione: la luce si spegne) */
export const LampOut31: React.FC<{t: number}> = ({t}) => {
  const out = ramp(t, C.ratPoison + 0.45, C.ratPoison + 0.75);
  const flick = t > C.ratPoison + 0.2 && t < C.ratPoison + 0.75 ? (Math.floor(t * 22) % 3 === 0 ? 0.2 : 1) : 1;
  const lampOn = (1 - out) * flick;
  const page = ramp(t, C.january - 0.4, C.january + 0.8, 'power1.in');
  const cam = camAt(t, [
    [S.lampOut, {x: 960, y: 640, z: 1.35, r: -1}],
    [S.condition, {x: 950, y: 740, z: 1.5, r: 1}, 'sine.inOut'],
  ]);
  return (
    <StreetNight
      t={t}
      cam={cam}
      id="lampout"
      lampOn={lampOn}
      behind={
        <g opacity={1 - out * 0.85}>
          <P who="glyndwr" x={860} y={980} s={0.8} t={t} expr="sad" look={0.2} lookY={0.6} tilt={10} seed={9} blink={t > C.died0 + 0.3} />
        </g>
      }
      front={
        <g>
          {/* pagina del calendario che cade sotto la pioggia */}
          <g transform={`translate(${mix(1200, 1080, page) + Math.sin(page * 9) * 30} ${mix(260, 880, page)}) rotate(${Math.sin(page * 7) * 25 + page * 10})`} opacity={page > 0 ? 1 : 0}>
            <rect x={-90} y={-110} width={180} height={220} fill="#f4efe2" stroke={OUT} strokeWidth={5} />
            <rect x={-90} y={-110} width={180} height={56} fill="#b3261e" />
            <text x={0} y={-72} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={30} fill="#fff">JANUARY</text>
            <text x={0} y={40} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={64} fill="#2a2420">1943</text>
          </g>
          {/* barattolo */}
          <g transform={`translate(${mix(1300, 1020, ramp(t, C.swallowing - 0.3, C.ratPoison + 0.1, 'power2.out'))} 930) rotate(${ramp(t, C.swallowing - 0.3, C.ratPoison + 0.1) * -200})`} opacity={t > C.swallowing - 0.3 ? 1 : 0}>
            <rect x={-50} y={-70} width={100} height={70} rx={8} fill="#8a8a80" stroke={OUT} strokeWidth={5} />
            <rect x={-46} y={-56} width={92} height={40} fill="#e9dfc6" />
            <text x={0} y={-30} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={16} fill="#b3261e">RAT POISON</text>
          </g>
          <rect x={-600} y={-400} width={3100} height={1900} fill="#000" opacity={out * 0.7} />
        </g>
      }
    />
  );
};

/* ---------------------------------------------------------------- 32 · "THE CORONER AGREED TO HAND THE BODY OVER ON ONE CONDITION: HIS REAL NAME HAD TO STAY SECRET." */
export const Condition32: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.condition, {x: 960, y: 560, z: 1.0, r: -1}],
    [C.condition, {x: 760, y: 500, z: 1.2, r: 1}, 'power2.inOut'],
    [C.nameSecret, {x: 1000, y: 700, z: 1.35, r: 0}, 'power2.inOut'],
    [S.stranger, {x: 1010, y: 700, z: 1.42, r: 1}],
  ]);
  const slide = ramp(t, C.handOver - 0.1, C.handOver + 0.6, 'power2.inOut');
  const finger = ramp(t, C.condition - 0.1, C.condition + 0.2, 'back.out(2)') * (1 - ramp(t, C.nameSecret, C.nameSecret + 0.3));
  return (
    <WarRoom
      t={t}
      cam={cam}
      id="cond"
      noMap
      tone="grey"
      wallExtra={<DoorSign x={960} y={330} text="CORONER" sub="ST PANCRAS · LONDON" />}
      behind={
        <g>
          <P who="coroner" x={620} y={1020} s={0.86} t={t} expr={finger > 0.3 ? 'annoyed' : 'neutral'} look={0.6} armR={finger * 150} mouthOpen={talk(t, C.condition, C.secret2 + 0.3)} seed={5} />
          <P who="montagu" x={1320} y={1020} s={0.84} t={t} expr={t > C.secret2 ? 'sly' : 'neutral'} look={-0.6} lookY={t > C.nameSecret ? 0.6 : 0} tilt={t > C.secret2 ? Math.sin((t - C.secret2) * 10) * 5 : 0} seed={2} />
        </g>
      }
      onTable={
        <g transform={`translate(${mix(760, 1080, slide)} 830) rotate(-3)`}>
          <rect x={-200} y={-50} width={400} height={100} fill="#c9a86a" stroke={OUT} strokeWidth={5} />
          <text x={-170} y={8} fontFamily={FONT_TYPE} fontSize={30} fill="#2a2420">NAME:</text>
          <rect x={-60} y={-20} width={220} height={40} fill="#141010" />
          <Stamp text="SECRET" x={60} y={-10} p={ramp(t, C.secret2 - 0.1, C.secret2 + 0.05)} size={50} rot={-8} />
        </g>
      }
    />
  );
};

/* ---------------------------------------------------------------- 33 · "NOW MONTAGU AND CHOLMONDELEY HAD TO TURN A STRANGER INTO A REAL PERSON." */
export const Stranger33: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.stranger, {x: 960, y: 560, z: 1.02, r: 1}],
    [C.realPerson, {x: 960, y: 600, z: 1.3, r: -1}, 'power2.inOut'],
    [S.idcard, {x: 960, y: 600, z: 1.36, r: -1}],
  ]);
  const real = ramp(t, C.realPerson, C.realPerson + 0.5, 'power2.inOut');
  return (
    <WarRoom
      t={t}
      cam={cam}
      id="stranger"
      behind={
        <g>
          <P who="montagu" x={560} y={1020} s={0.84} t={t} expr={real > 0.5 ? 'happy' : 'neutral'} look={0.7} lookY={0.3} seed={2} />
          <P who="cholmondeley" x={1360} y={1020} s={0.86} t={t} expr={real > 0.5 ? 'excited' : 'sly'} look={-0.7} lookY={0.3} seed={6} />
        </g>
      }
      onTable={
        <g transform="translate(960 600)">
          <rect x={-190} y={-250} width={380} height={500} fill="#000" opacity={0.3} transform="translate(10 14)" />
          <rect x={-190} y={-250} width={380} height={500} fill="#f4f0e6" stroke={OUT} strokeWidth={6} />
          <rect x={-170} y={-230} width={340} height={400} fill="#8d877c" />
          <defs>
            <clipPath id="strclip">
              <rect x={-170} y={-230} width={340} height={400} />
            </clipPath>
          </defs>
          <g clipPath="url(#strclip)">
            <g transform="translate(0 290) scale(0.62)" opacity={1 - real}>
              <g filter="url(#none)">
                <Silhouette />
              </g>
            </g>
            <g transform="translate(0 290) scale(0.62)" opacity={real}>
              <Character who="martin" expr="neutral" />
            </g>
          </g>
          <text x={0} y={225} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={34} fill="#2a2420">{real > 0.5 ? 'W. MARTIN' : '? ? ?'}</text>
        </g>
      }
    />
  );
};
const Silhouette: React.FC = () => (
  <g>
    <circle cx={0} cy={-600} r={165} fill="#5a564e" />
    <path d="M -92 -452 C -134 -446 -132 -320 -121 -244 L 121 -244 C 132 -320 134 -446 92 -452 Z" fill="#5a564e" />
    <text x={0} y={-540} textAnchor="middle" fontFamily={FONT_HAND} fontSize={200} fill="#8d877c">?</text>
  </g>
);

/* ---------------------------------------------------------------- 34 · "THEY CALLED HIM CAPTAIN WILLIAM MARTIN, ACTING MAJOR, ROYAL MARINES." */
export const IdCard34: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.idcard, {x: 1820, y: 1080, z: 1.0, r: -3}],
    [C.williamMartin0, {x: 2040, y: 1000, z: 1.35, r: -1}, 'power2.inOut'],
    [C.royalMarines, {x: 2040, y: 1180, z: 1.38, r: 1}, 'power2.inOut'],
    [S.litter, {x: 1980, y: 1120, z: 1.2, r: 2}],
  ]);
  return (
    <DeskTop t={t} cam={cam} id="idcard" tone="green">
      <g transform="translate(1920 1080) rotate(-3)">
        <IdCard p1={ramp(t, C.williamMartin0 - 0.1, C.williamMartin0 + 0.5, 'none')} p2={ramp(t, C.actingMajor - 0.1, C.actingMajor + 0.5, 'none')} p3={ramp(t, C.royalMarines - 0.1, C.royalMarines + 0.5, 'none')} />
      </g>
    </DeskTop>
  );
};

/* ---------------------------------------------------------------- 35 · "SPIES HAVE A NAME FOR WHAT CAME NEXT: POCKET LITTER." */
const Jacket: React.FC = () => (
  <g>
    <path d="M -420 -380 L -150 -440 L 0 -380 L 150 -440 L 420 -380 L 520 300 L 380 330 L 330 -60 L 300 420 L -300 420 L -330 -60 L -380 330 L -520 300 Z" fill="#887749" stroke={OUT} strokeWidth={9} strokeLinejoin="round" />
    <path d="M 0 -380 L 0 420" stroke={OUT} strokeWidth={6} />
    {[-260, -140, -20, 100].map((y) => <circle key={y} cx={30} cy={y} r={12} fill="#b8a46a" stroke={OUT} strokeWidth={4} />)}
    {[-1, 1].map((sd) => (
      <g key={sd}>
        <rect x={sd > 0 ? 70 : -250} y={-240} width={180} height={150} fill="#7a6a40" stroke={OUT} strokeWidth={6} />
        <path d={`M ${sd > 0 ? 70 : -250} -240 L ${sd > 0 ? 160 : -160} -200 L ${sd > 0 ? 250 : -70} -240`} fill="#887749" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
      </g>
    ))}
  </g>
);

export const Litter35: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.litter, {x: 1900, y: 1060, z: 1.25, r: -2}],
    [C.pocketLitter, {x: 1950, y: 1020, z: 1.0, r: 0}, 'power3.out'],
    [C.littleThings, {x: 2150, y: 1060, z: 0.92, r: 1}, 'sine.inOut'],
    [S.pam, {x: 2200, y: 1080, z: 0.95, r: 2}],
  ]);
  const burst = ramp(t, C.pocketLitter - 0.05, C.pocketLitter + 0.7, 'power2.out');
  const items = (() => {
    const r = rand(55);
    return Array.from({length: 14}, (_, i) => ({a: -1.4 + r() * 2.8 + (i % 2 ? 0.2 : -0.2), d: 500 + r() * 700, rot: (r() - 0.5) * 120, s: 0.9 + r() * 0.5, delay: r() * 0.25}));
  })();
  const src = {x: 1680, y: 880};
  return (
    <DeskTop t={t} cam={cam} id="litter" tone="wood">
      <g transform="translate(1600 1080) rotate(-6)">
        <Jacket />
      </g>
      {items.map((it, i) => {
        const k = clamp((burst - it.delay) / (1 - it.delay), 0, 1);
        if (k <= 0) return null;
        const e = ramp(k, 0, 1, 'power2.out');
        const x = src.x + Math.cos(it.a) * it.d * e + 300 * e;
        const y = src.y + Math.sin(it.a) * it.d * e * 0.7;
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${it.rot * e}) scale(${1 + Math.sin(k * Math.PI) * 0.5})`}>
            <PocketBits k={it.s * 1.5} i={i} />
          </g>
        );
      })}
      <g transform={`translate(2650 ${mix(500, 640, popIn(t, C.pocketLitter + 0.1))}) rotate(4)`} opacity={popIn(t, C.pocketLitter + 0.1)}>
        <rect x={-340} y={-80} width={680} height={160} fill="#f3ead2" stroke={OUT} strokeWidth={6} />
        <circle cx={-300} cy={0} r={14} fill="#2a1a10" />
        <text x={20} y={30} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={78} fill="#2a2420" letterSpacing={6}>POCKET LITTER</text>
      </g>
    </DeskTop>
  );
};

/* ---------------------------------------------------------------- 36–40 · LA POCKET LITTER SUL TAVOLO: Pam, le lettere, la foto, la ricevuta, la banca, il padre, i biglietti, il club */
const LAY = {
  pam: {x: 1300, y: 1000},
  love1: {x: 2050, y: 900},
  love2: {x: 2250, y: 1180},
  receipt: {x: 3000, y: 1000},
  bank: {x: 3900, y: 1050},
  father: {x: 4800, y: 1000},
  tix: {x: 5550, y: 900},
  club: {x: 6250, y: 1050},
};

/** Tutto il tavolo con la pocket litter: i singoli oggetti compaiono sui loro cue. */
const LitterTable: React.FC<{t: number; grey?: number; fakes?: number[]; front?: boolean}> = ({t, grey = 0, fakes = [], front = false}) => {
  const slideIn = (at: number) => ramp(t, at - 0.15, at + 0.35, 'power3.out');
  const sIn = (at: number, dx = 600) => `translate(${(1 - slideIn(at)) * dx} ${(1 - slideIn(at)) * -200})`;
  const show = (at: number) => (t >= at - 0.15 ? 1 : 0);
  const photoFlip = front ? 0 : ramp(t, C.actually, C.actually + 0.5, 'power2.inOut');
  return (
    <g filter={grey > 0.01 ? 'url(#litgrey)' : undefined}>
      <defs>
        <filter id="litgrey">
          <feColorMatrix type="saturate" values={String(1 - grey * 0.9)} />
        </filter>
      </defs>
      <g opacity={show(C.so2 + 0.25)} transform={sIn(C.so2 + 0.25)}>
        <g transform={`translate(${LAY.pam.x} ${LAY.pam.y}) rotate(-6)`}>
          <PamPhoto flip={photoFlip} s={1.1} />
        </g>
      </g>
      <g opacity={show(C.loveLetters)} transform={sIn(C.loveLetters)}>
        <g transform={`translate(${LAY.love1.x} ${LAY.love1.y})`}>
          <LoveLetter rot={8} s={0.95} />
        </g>
      </g>
      <g opacity={show(C.loveLetters + 0.3)} transform={sIn(C.loveLetters + 0.3)}>
        <g transform={`translate(${LAY.love2.x} ${LAY.love2.y})`}>
          <LoveLetter rot={-10} s={0.95} text="Darling," />
        </g>
      </g>
      <g opacity={show(C.receipt)} transform={sIn(C.receipt)}>
        <g transform={`translate(${LAY.receipt.x} ${LAY.receipt.y}) rotate(4)`}>
          <RingReceipt hl={ramp(t, C.bondStreet - 0.1, C.bondStreet + 0.5)} ring={ramp(t, C.ring - 0.1, C.ring + 0.3)} />
        </g>
      </g>
      <g opacity={show(C.sternLetter)} transform={sIn(C.sternLetter)}>
        <g transform={`translate(${LAY.bank.x} ${LAY.bank.y}) rotate(-3)`}>
          <BankLetter hl={ramp(t, C.eighty - 0.1, C.eighty + 0.4)} />
        </g>
      </g>
      <g opacity={show(C.father)} transform={sIn(C.father)}>
        <g transform={`translate(${LAY.father.x} ${LAY.father.y}) rotate(5)`}>
          <FatherLetter />
        </g>
      </g>
      <g opacity={show(C.tickets)} transform={sIn(C.tickets)}>
        <g transform={`translate(${LAY.tix.x} ${LAY.tix.y})`}>
          <TicketStub rot={-12} n="C 11" />
          <g transform="translate(60 160)">
            <TicketStub rot={6} n="C 12" />
          </g>
        </g>
      </g>
      <g opacity={show(C.bill)} transform={sIn(C.bill)}>
        <g transform={`translate(${LAY.club.x} ${LAY.club.y}) rotate(-4)`}>
          <ClubBill />
        </g>
      </g>
      {fakes.map((at, i) => {
        const pos = Object.values(LAY)[i];
        return <Stamp key={i} text="FAKE" x={pos.x + 40} y={pos.y + 60} p={ramp(t, at - 0.1, at + 0.02)} size={120} rot={-14 + (i % 3) * 8} />;
      })}
    </g>
  );
};

export const Pam36: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.pam, {x: 1500, y: 1000, z: 1.3, r: -2}],
    [C.pam, {x: 1360, y: 1040, z: 1.45, r: -1}, 'power2.out'],
    [C.loveLetters, {x: 1750, y: 1050, z: 1.05, r: 1}, 'power2.inOut'],
    [S.photo, {x: 1800, y: 1050, z: 1.08, r: 1}],
  ]);
  return (
    <DeskTop t={t} cam={cam} id="pam" tone="green" w={7600} lamp={{x: 3800, y: 1080}}>
      <LitterTable t={t} />
    </DeskTop>
  );
};

export const Photo37: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.photo, {x: 1700, y: 1050, z: 1.1, r: 1}],
    [C.photoHer + 0.4, {x: LAY.pam.x, y: LAY.pam.y + 40, z: 1.6, r: -2}, 'power2.inOut'],
    [S.receipt, {x: LAY.pam.x, y: LAY.pam.y + 40, z: 1.72, r: 0}],
  ]);
  return (
    <DeskTop t={t} cam={cam} id="photo" tone="green" w={7600} lamp={{x: 3800, y: 1080}}>
      <LitterTable t={t} />
    </DeskTop>
  );
};

export const Receipt38: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.receipt, {x: 2700, y: 1000, z: 1.2, r: -2}],
    [C.ring, {x: LAY.receipt.x, y: 980, z: 1.5, r: 0}, 'power2.out'],
    [C.bondStreet, {x: LAY.receipt.x, y: 860, z: 1.65, r: 1}, 'power2.inOut'],
    [S.bank, {x: LAY.receipt.x + 100, y: 860, z: 1.7, r: 1}],
  ]);
  return (
    <DeskTop t={t} cam={cam} id="receipt" tone="green" w={7600} lamp={{x: 3800, y: 1080}}>
      <LitterTable t={t} />
    </DeskTop>
  );
};

export const Bank39: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.bank, {x: LAY.bank.x - 300, y: 900, z: 1.25, r: -2}],
    [C.bank, {x: LAY.bank.x, y: 900, z: 1.35, r: 0}, 'power2.out'],
    [C.eighty, {x: LAY.bank.x - 50, y: 1080, z: 1.75, r: 1}, 'power2.inOut'],
    [S.father, {x: LAY.bank.x - 40, y: 1080, z: 1.85, r: 1}],
  ]);
  return (
    <DeskTop t={t} cam={cam} id="bank" tone="green" w={7600} lamp={{x: 3800, y: 1080}}>
      <LitterTable t={t} />
    </DeskTop>
  );
};

export const Father40: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.father, {x: LAY.father.x - 300, y: 1000, z: 1.3, r: -2}],
    [C.father + 0.3, {x: LAY.father.x, y: 1000, z: 1.4, r: 0}, 'power2.out'],
    [C.tickets, {x: LAY.tix.x + 30, y: 980, z: 1.5, r: 1}, 'power2.inOut'],
    [C.bill, {x: LAY.club.x, y: 1030, z: 1.4, r: -1}, 'power2.inOut'],
    [S.underwear, {x: LAY.club.x + 60, y: 1030, z: 1.45, r: -1}],
  ]);
  return (
    <DeskTop t={t} cam={cam} id="father" tone="green" w={7600} lamp={{x: 3800, y: 1080}}>
      <LitterTable t={t} />
    </DeskTop>
  );
};

/* ---------------------------------------------------------------- 41 · "WAIT, IT GETS BETTER. CLOTHES WERE RATIONED… EVEN HIS UNDERWEAR WAS BORROWED… FROM A LATE OXFORD PROFESSOR." */
export const Underwear41: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.underwear, {x: 960, y: 540, z: 1.12, r: -2}],
    [C.rationed, {x: 1160, y: 560, z: 1.2, r: 0}, 'power2.inOut'],
    [C.underwear, {x: 960, y: 560, z: 1.0, r: 0}, 'power2.out'],
    [C.oxford, {x: 1040, y: 470, z: 1.35, r: 1}, 'power2.inOut'],
    [S.bait, {x: 1050, y: 460, z: 1.42, r: 2}],
  ]);
  const book = ramp(t, C.rationed - 0.2, C.rationed + 0.2, 'back.out(2)') * (1 - ramp(t, C.underwear - 0.3, C.underwear));
  const up = ramp(t, C.underwear - 0.1, C.underwear + 0.45, 'back.out(1.5)');
  return (
    <WarRoom
      t={t}
      cam={cam}
      id="undies"
      behind={
        <g>
          <P who="montagu" x={560} y={1020} s={0.84} t={t} expr={up > 0.5 ? 'smug' : 'sly'} look={up > 0.5 ? 0.8 : 0.2} lookY={up > 0.5 ? -0.3 : 0} seed={2} />
          <P who="cholmondeley" x={1380} y={1020} s={0.86} t={t} expr={up > 0.5 ? 'surprised' : 'sly'} look={-0.8} lookY={up > 0.5 ? -0.3 : 0} armL={book * 110} seed={6} />
        </g>
      }
      onTable={
        <g>
          {book > 0 && (
            <g transform={`translate(1240 ${mix(900, 560, book)}) rotate(-8) scale(0.55)`}>
              <RationBook />
            </g>
          )}
          <rect x={800} y={800} width={320} height={60} fill="#b9a882" stroke={OUT} strokeWidth={5} />
          <g transform={`translate(960 ${mix(1000, 520, up)}) scale(0.62)`} opacity={up > 0.01 ? 1 : 0}>
            <LongJohns tag={ramp(t, C.oxford - 0.2, C.oxford + 0.2)} swing={Math.sin(t * 2.4) * 3} />
          </g>
        </g>
      }
    />
  );
};

/* ---------------------------------------------------------------- 42 · "THEN CAME THE REAL BAIT." */
export const Bait42: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.bait, {x: 960, y: 480, z: 1.1, r: -2}],
    [S.general, {x: 960, y: 560, z: 1.25, r: 1}, 'sine.inOut'],
  ]);
  const down = ramp(t, S.bait, C.bait + 0.2, 'power2.out');
  const r = rand(66);
  return (
    <W16
      id="bait"
      cam={cam}
      bg="#06121e"
      layers={[
        {
          depth: 0.6,
          node: (
            <g>
              <defs>
                <linearGradient id="deep" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#1d4a6a" />
                  <stop offset="100%" stopColor="#04101c" />
                </linearGradient>
              </defs>
              <rect x={-600} y={-400} width={3100} height={1900} fill="url(#deep)" />
              {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${300 + i * 420} -400 L ${200 + i * 420 + Math.sin(t * 0.5 + i) * 60} 1300 L ${360 + i * 420 + Math.sin(t * 0.5 + i) * 60} 1300 L ${400 + i * 420} -400 Z`} fill="#bfe6ff" opacity={0.06} />)}
              {/* occhi nel buio */}
              <g opacity={ramp(t, C.bait - 0.2, C.bait + 0.4)}>
                <circle cx={1500} cy={720} r={14} fill="#ffe48a" />
                <circle cx={1560} cy={720} r={14} fill="#ffe48a" />
              </g>
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <Hook x={960} y={mix(-200, 560, down)} len={900} swing={Math.sin(t * 1.4) * 4} bait={<Letter w={240} h={150} to="MOST SECRET" rot={-6} stamp={false} />} />
              {Array.from({length: 18}, (_, i) => {
                const ph = (t * (0.15 + r() * 0.2) + r()) % 1;
                return <circle key={i} cx={200 + r() * 1500 + Math.sin(t * 2 + i) * 10} cy={1100 - ph * 1300} r={4 + r() * 8} fill="none" stroke="#bfe6ff" strokeWidth={3} opacity={0.5 * (1 - ph)} />;
              })}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 43 · "A PERSONAL LETTER FROM ONE OF BRITAIN'S TOP GENERALS…" */
export const General43: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.general, {x: 960, y: 560, z: 1.05, r: -1}],
    [C.topGenerals, {x: 900, y: 600, z: 1.25, r: 1}, 'power2.inOut'],
    [S.alexander, {x: 900, y: 610, z: 1.3, r: 1}],
  ]);
  return (
    <WarRoom
      t={t}
      cam={cam}
      id="general"
      noMap
      tone="cream"
      wallExtra={<DoorSign x={1200} y={250} text="WAR OFFICE" sub="WHITEHALL · LONDON" />}
      behind={<P who="general" x={820} y={1020} s={0.88} t={t} expr="smug" look={0.4} lookY={0.8} armR={30 + Math.sin(t * 9) * 6} seed={3} />}
      onTable={
        <g>
          <g transform="translate(1110 820) rotate(-6)">
            <rect x={-170} y={-60} width={340} height={120} fill="#f4ecd6" stroke={OUT} strokeWidth={4} />
            <HandText x={-150} y={0} text="My dear Alex," p={ramp(t, S.general + 0.2, S.general + 1.4)} size={44} anchor="start" />
          </g>
          <NameTagWorld x={470} y={270} name="GEN. SIR ARCHIBALD NYE" role="BRITISH ARMY · VICE-CHIEF OF STAFF" p={popIn(t, C.topGenerals - 0.2)} />
        </g>
      }
    />
  );
};

/* ---------------------------------------------------------------- 44 · "…TO GENERAL ALEXANDER, ONE OF THE ALLIED COMMANDERS IN NORTH AFRICA." */
export const Alexander44: React.FC<{t: number}> = ({t}) => {
  const MS = 2.6;
  const [lx, ly] = mxy(-0.1, 51.5);
  const [tx, ty] = mxy(9.5, 35.5);
  const fly = ramp(t, S.alexander, C.northAfrica2, 'power2.inOut');
  const ex = 600 + mix(lx, tx, fly) * MS;
  const ey = 150 + mix(ly, ty, fly) * MS - Math.sin(fly * Math.PI) * 300;
  const cam = camAt(t, [
    [S.alexander, {x: 600 + lx * MS, y: 150 + ly * MS, z: 1.1, r: -2}],
    [C.northAfrica2, {x: 600 + tx * MS, y: 150 + ty * MS - 100, z: 1.0, r: 1}, 'power2.inOut'],
    [S.greece, {x: 600 + tx * MS, y: 150 + ty * MS - 120, z: 1.1, r: 2}],
  ]);
  return (
    <DeskTop t={t} cam={cam} id="alex" tone="wood" w={4000} h={2400} lamp={{x: 2200, y: 1300}}>
      <g transform={`translate(600 150) scale(${MS})`}>
        <WarMap id="alexmap" />
        <MapArrow pts={[[lx, ly], [mix(lx, tx, 0.5) - 40, mix(ly, ty, 0.5)], [tx, ty]]} p={fly} color="#b3261e" w={4} dash />
      </g>
      <g transform={`translate(${ex} ${ey}) rotate(${-8 + fly * 14}) scale(${0.55 + Math.sin(fly * Math.PI) * 0.2})`}>
        <AlexEnvelope />
      </g>
    </DeskTop>
  );
};

/* ---------------------------------------------------------------- 45 · "IT HINTED THAT THE REAL TARGET WAS GREECE… AND THAT SICILY WAS JUST A COVER STORY." */
export const Greece45: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.greece, {x: 1920, y: 820, z: 1.15, r: -2}],
    [C.greece0, {x: 2000, y: 1000, z: 1.45, r: 0}, 'power2.inOut'],
    [C.sicily2, {x: 1820, y: 1230, z: 1.45, r: 1}, 'power2.inOut'],
    [S.mountbatten, {x: 1880, y: 1260, z: 1.38, r: 2}],
  ]);
  return (
    <DeskTop t={t} cam={cam} id="greece" tone="wood">
      <g transform="translate(1920 1080) rotate(-2)">
        <SecretLetter greece={ramp(t, C.greece0 - 0.1, C.greece0 + 0.5)} sicily={ramp(t, C.sicily2, C.sicily2 + 0.4)} cover={ramp(t, C.cover - 0.1, C.cover + 0.05)} />
      </g>
    </DeskTop>
  );
};

/* ---------------------------------------------------------------- 46 · "THEN THEY ADDED A LETTER FROM LORD MOUNTBATTEN WITH A SILLY JOKE ABOUT SARDINES." */
export const Mountbatten46: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.mountbatten, {x: 960, y: 560, z: 1.05, r: 1}],
    [C.silly, {x: 1000, y: 640, z: 1.15, r: -1}, 'power2.inOut'],
    [S.sardines, {x: 1010, y: 660, z: 1.2, r: -1}],
  ]);
  const note = ramp(t, C.silly - 0.1, C.silly + 0.25, 'back.out(1.6)');
  return (
    <WarRoom
      t={t}
      cam={cam}
      id="mountb"
      behind={<P who="mountbatten" x={680} y={1020} s={0.88} t={t} expr={t > C.silly ? 'happy' : 'smug'} look={0.4} lookY={t > C.silly ? 0 : 0.7} seed={4} />}
      onTable={
        <g>
          <g transform={`translate(1270 ${mix(860, 650, note)}) scale(${0.3 + note * 0.42}) rotate(${-4 + (1 - note) * 12})`} opacity={note > 0.01 ? 1 : 0}>
            <SardineNote p={ramp(t, C.silly, C.sardines + 0.6, 'none')} />
          </g>
          <NameTagWorld x={600} y={250} name="LORD LOUIS MOUNTBATTEN" role="CHIEF OF COMBINED OPERATIONS" p={popIn(t, C.mountbatten - 0.1)} />
        </g>
      }
    />
  );
};

/* ---------------------------------------------------------------- 47 · "A LITTLE WINK TOWARD A SECOND TARGET: SARDINIA." */
export const Sardines47: React.FC<{t: number}> = ({t}) => {
  const MS = 2.2;
  const [sx, sy] = mxy(9.0, 40.1);
  const mapX = 2300;
  const mapY = 0;
  const cam = camAt(t, [
    [S.sardines, {x: 1500, y: 1050, z: 1.3, r: -2}],
    [C.wink + 0.4, {x: 1500, y: 1050, z: 1.42, r: 0}, 'sine.inOut'],
    [C.secondTarget + 0.2, {x: mapX + sx * MS, y: mapY + sy * MS, z: 1.45, r: 2}, 'power3.inOut'],
    [S.fake, {x: mapX + sx * MS, y: mapY + sy * MS, z: 1.6, r: 2}],
  ]);
  const glow = ramp(t, C.secondTarget + 0.1, C.sardinia0 + 0.2);
  return (
    <DeskTop t={t} cam={cam} id="sard" tone="wood" w={4800} lamp={{x: 2400, y: 1080}}>
      <g transform={`translate(${mapX} ${mapY}) scale(${MS})`}>
        <WarMap id="sardmap" glow={{sardinia: glow}} />
      </g>
      <SardineTin x={1500} y={990} s={1.3} open={ramp(t, S.sardines, S.sardines + 0.35)} wink={t > C.wink + 0.1 && t < C.wink + 0.7 ? 1 : 0} />
    </DeskTop>
  );
};

/* ---------------------------------------------------------------- 48 · "EVERY DETAIL WAS FAKE. AND EVERY DETAIL HAD TO LOOK BORING." */
export const Fake48: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.fake, {x: 3780, y: 1050, z: 0.37, r: -1}],
    [C.everyBoring, {x: 3780, y: 1050, z: 0.34, r: 0}, 'sine.inOut'],
    [S.hardest, {x: 3780, y: 1050, z: 0.4, r: 1}, 'power2.in'],
  ]);
  const fakes = Array.from({length: 8}, (_, i) => C.fake - 0.15 + i * 0.09);
  const grey = ramp(t, C.everyBoring, C.boring + 0.1);
  return (
    <DeskTop t={t} cam={cam} id="fake" tone="green" w={7600} lamp={{x: 3800, y: 1080}}>
      <LitterTable t={S.underwear} grey={grey} fakes={fakes.map((x) => x - t + S.underwear)} front />
      <g transform="translate(3800 1080)">
        <Stamp text="BORING" x={0} y={0} p={ramp(t, C.boring - 0.1, C.boring + 0.04)} size={420} rot={-8} color="#4a5a7a" />
      </g>
    </DeskTop>
  );
};

/* ---------------------------------------------------------------- 49 · "NOW CAME THE HARDEST PART. GETTING A MAN WHO HAD BEEN DEAD FOR MONTHS… INTO ENEMY HANDS." */
export const Hardest49: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.hardest, {x: 960, y: 560, z: 1.0, r: 0}],
    [C.getting, {x: 860, y: 420, z: 1.35, r: -1}, 'power2.inOut'],
    [C.enemyHands, {x: 800, y: 430, z: 1.55, r: 1}, 'power2.inOut'],
    [S.canister, {x: 800, y: 440, z: 1.62, r: 2}],
  ]);
  const route: [number, number][] = [mxy(-0.1, 51.5), mxy(-4.5, 50.2), mxy(-8.5, 47.5), mxy(-10.2, 43.0), mxy(-10.0, 38.5), mxy(-8.0, 36.7)];
  const spies = (() => {
    const r = rand(12);
    return Array.from({length: 8}, () => mxy(-7.5 + r() * 8, 37 + r() * 5));
  })();
  return (
    <WarRoom
      t={t}
      cam={cam}
      id="hardest"
      mapChildren={
        <g>
          <MapArrow pts={route} p={ramp(t, C.getting - 0.1, C.deadMonths + 0.6, 'power1.inOut')} color="#e9dfc6" w={4} dash />
          {spies.map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${0.16 * popIn(t, C.enemyHands + i * 0.06)})`}>
              <SpyIcon />
            </g>
          ))}
          <g transform={`translate(${mxy(-7, 37.2)[0]} ${mxy(-7, 37.2)[1]})`} opacity={ramp(t, C.enemyHands, C.enemyHands + 0.3)}>
            <circle r={18 + Math.sin(t * 6) * 3} fill="none" stroke="#b3261e" strokeWidth={4} />
          </g>
        </g>
      }
      behind={
        <g>
          <P who="montagu" x={300} y={1020} s={0.84} t={t} expr={t > C.enemyHands ? 'sly' : 'worried'} look={0.8} lookY={-0.6} seed={2} />
          <P who="cholmondeley" x={1620} y={1020} s={0.86} t={t} expr="worried" look={-0.8} lookY={-0.6} seed={6} />
        </g>
      }
    />
  );
};

export {LAMP, OfficeWall, PlankFloor, FONT_STAMP, TypeLine};
