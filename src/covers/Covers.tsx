import React from 'react';
import {AbsoluteFill, getInputProps, staticFile} from 'remotion';
import {Pig} from '../lib/Animals';
import {Character, Expr, OUT, Who} from '../lib/Character';
import {FONT_TITLE} from '../lib/fonts';
import {rand} from '../lib/kit';
import {Bokeh, DreamDust, RoomShell, WallClock} from '../lib/props';
import {DuskSky, FootprintCircle, GasLamp, Hedge, House, IdeaBulb, Tree} from '../lib/props3d';
import {Candle, Dock, Gavel, JudgeBench, Lantern, StoneHall} from '../lib/propsMedieval';
import {CoverDumbWars, CoverMincemeat} from './CoverWide';
import {ArchWindow, DuskBackdrop, Mound, RoofLine, Stones, WallRuler} from '../lib/propsPrague';
import {Glint, Glow, LightBeam} from '../lib/fx';
import {Eyelash, LetterSheet, Magnifier} from '../lib/propsSpy';
import {DeskTop} from '../lib/setsSpy';
import {Emu} from '../lib/Emu';
import {LewisGun, OutbackSky, RedEarth, WheatField} from '../lib/setsOutback';
import {Rabbit} from '../lib/Rabbit';
import {HuntTent, Meadow, MeadowSky} from '../lib/setsHunt1807';
import {ManBat} from '../lib/MoonFolk';
import {Stamp} from '../lib/propsWW2';
import {BigMoon, GasLamp as GasLamp1835, RowHouses, SunPaper} from '../lib/setsNY1835';
import {Chick3, HandStamp3, Stamp1914} from '../lib/winter1914/indoor';
import {Snowfall, WINTER, WinterSky} from '../lib/winter1914/outdoor';
import {FORM_H, FORM_W, ParcelForm3} from '../lib/winter1914/paper';
import {MayCoat} from '../videos/mailed-may/ShotsA';
import {Astronaut, WaterBall} from '../lib/space/Astronaut';
import {Earth, Stars} from '../lib/space/sky';
import {Headset} from '../lib/space/rooms';

/* =====================================================================
 * COPERTINE (miniature) degli Short, 1080×1920, nello stile dei canali di storia animata (es. Squire Explains):
 * titolo enorme in alto su due righe (bianco + CIANO ACCESO al posto del rosso), contorno scuro spesso e ombra,
 * personaggio grande con espressione forte, scena ricca e illuminata dalla lampadina/lanterna "marchio".
 * Il titolo sta nella fascia centrale (YouTube taglia i lati nelle griglie); il viso nel terzo centrale.
 * Render: node tools/covers.mjs → out/covers/<id>-cover.jpg
 * ===================================================================== */

/** Colore della seconda riga del titolo: ciano acceso (scelto dall'utente al posto del rosso di Squire). */
export const TITLE_COLOR = '#00eaff';
const INK = '#1c0e06';

/** Titolo a due righe: riga 1 bianca, riga 2 ciano e più grande. Le righe si adattano alla larghezza. */
export const CoverTitle: React.FC<{l1: string; l2: string; y?: number; rot?: number}> = ({l1, l2, y = 250, rot = -2}) => {
  const fit = (txt: string, base: number) => Math.min(base, 1000 / (txt.length * 0.6));
  const s1 = fit(l1, 165);
  const s2 = fit(l2, 215);
  const line = (txt: string, size: number, yy: number, fill: string) => (
    <g>
      <text x={540} y={yy + 12} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={size} fill="#000" opacity={0.45} stroke="#000" strokeWidth={size * 0.2} strokeLinejoin="round" transform="translate(8 0)">
        {txt}
      </text>
      <text x={540} y={yy} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={size} fill={fill} stroke={INK} strokeWidth={size * 0.17} strokeLinejoin="round" paintOrder="stroke">
        {txt}
      </text>
      {/* riflesso in alto sulle lettere */}
      <text x={540} y={yy} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={size} fill="url(#titleShine)" opacity={0.35}>
        {txt}
      </text>
    </g>
  );
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="titleShine" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="45%" stopColor="#ffffff" stopOpacity={0} />
        </linearGradient>
      </defs>
      <g transform={`rotate(${rot} 540 ${y + 100})`}>
        {line(l1, s1, y, '#ffffff')}
        {line(l2, s2, y + s2 * 0.9 + 16, (getInputProps().titleColor as string) ?? TITLE_COLOR)}
      </g>
    </svg>
  );
};

/** Grana, vignettatura e alone scuro in alto (leggibilità del titolo). */
const CoverFX: React.FC<{top?: number}> = ({top = 0.55}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(10,4,0,${top}) 0%, rgba(10,4,0,0) 34%)`}} />
    <AbsoluteFill style={{backgroundImage: `url(${staticFile('assets/fx/grain.png')})`, mixBlendMode: 'overlay', opacity: 0.16}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 62% at 50% 52%, transparent 58%, rgba(10,4,0,0.55) 100%)'}} />
  </AbsoluteFill>
);

/** Personaggio grande: piedi in (x, y), scala s, rotazione attorno al busto. */
const Big: React.FC<{who: Who; x: number; y: number; s: number; expr: Expr; look?: number; lookY?: number; tilt?: number; armL?: number; armR?: number; rot?: number; side?: number; walk?: number; mouthOpen?: number}> = ({
  who, x, y, s, expr, look, lookY, tilt, armL, armR, rot = 0, side, walk, mouthOpen,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot} 0 -320)`}>
    <Character who={who} expr={expr} look={look} lookY={lookY} tilt={tilt} armL={armL} armR={armR} side={side} walk={walk} mouthOpen={mouthOpen} />
  </g>
);

const Svg: React.FC<{children: React.ReactNode; bg: string; filter?: string}> = ({children, bg, filter}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, background: bg, filter}}>
    {children}
  </svg>
);

/* ---------------------------------------------------------------- CLOCK DREAM */
export const CoverClockDream: React.FC = () => (
  <AbsoluteFill>
    <Svg bg="#1a1033" filter="saturate(1.15) brightness(1.08)">
      <g transform="translate(540 980) scale(1.25) translate(-540 -980)">
        <RoomShell mood="dream" />
      </g>
      <Bokeh t={2} seed={7} colors={['#b98cff', '#6fd3ff', '#ff9ad5']} n={22} area={[0, 300, 1080, 1700]} />
      <DreamDust t={3} n={70} />
      <WallClock x={540} y={840} r={330} t={2.4} scramble={1} spin={0.3} tilt={-8} dream />
      <Big who="max" x={540} y={2330} s={1.75} expr="surprised" look={0} lookY={-0.5} tilt={-4} armL={40} armR={60} />
      {/* scintille attorno alla testa: "sta sognando" */}
      {Array.from({length: 12}, (_, i) => {
        const r = rand(i + 4);
        const a = r() * Math.PI * 2;
        const d = 360 + r() * 140;
        return <path key={i} d="M 0 -20 L 6 -6 L 20 0 L 6 6 L 0 20 L -6 6 L -20 0 L -6 -6 Z" transform={`translate(${540 + Math.cos(a) * d} ${1280 + Math.sin(a) * d * 0.8}) scale(${0.8 + r()})`} fill="#fff6c8" opacity={0.85} />;
      })}
    </Svg>
    <CoverFX />
    <CoverTitle l1="WAKE UP IN" l2="YOUR DREAM" />
  </AbsoluteFill>
);

/* ---------------------------------------------------------------- WALK IN CIRCLES */
export const CoverWalkCircles: React.FC = () => (
  <AbsoluteFill>
    <Svg bg="#0f1834" filter="saturate(1.12) brightness(1.1)">
      <DuskSky w={1080} h={1920} />
      <g transform="translate(-260 820)">
        <House w={1600} h={940} />
      </g>
      {[[-160, 760, 3], [880, 700, 9]].map(([x, y, sd]) => (
        <g key={sd} transform={`translate(${x} ${y})`}>
          <Tree w={460} h={860} seed={sd} />
        </g>
      ))}
      <rect x={0} y={1420} width={1080} height={500} fill="#2f4a2a" />
      <g transform="translate(-60 1360)">
        <FootprintCircle w={1200} h={560} r={420} p={1} />
      </g>
      <g transform="translate(-40 1500)">
        <Hedge w={420} h={220} seed={2} />
      </g>
      <g transform="translate(720 1520)">
        <Hedge w={420} h={220} seed={5} />
      </g>
      <g transform="translate(780 640)">
        <GasLamp w={300} h={860} t={1} />
      </g>
      {/* Darwin in lontananza sul sentiero */}
      <Big who="darwin" x={210} y={1530} s={0.42} expr="happy" side={1} walk={1.3} />
      <Big who="gaia" x={560} y={2300} s={1.65} expr="excited" look={0} lookY={-0.4} armL={150} armR={150} tilt={3} />
      {/* lampadine-idea che esplodono attorno alla testa */}
      {[[260, 960, -25, 1.3], [820, 930, 20, 1.4], [170, 1260, -10, 1.0], [920, 1240, 15, 1.1], [420, 820, -8, 1.0], [680, 790, 12, 1.15]].map(([x, y, r, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          <IdeaBulb rot={r} />
        </g>
      ))}
    </Svg>
    <CoverFX />
    <CoverTitle l1="THIS WALK =" l2="+60% IDEAS" />
  </AbsoluteFill>
);

/* ---------------------------------------------------------------- THE PIG ON TRIAL */
export const CoverPigTrial: React.FC = () => (
  <AbsoluteFill>
    <Svg bg="#1a120c" filter="saturate(1.15) brightness(1.12)">
      <g transform="translate(540 960) scale(1.15) translate(-540 -960)">
        <StoneHall floorY={1600} />
      </g>
      {/* giudice severo dietro il banco, martelletto alzato */}
      <Big who="judge" x={770} y={1520} s={1.05} expr="annoyed" look={-0.8} lookY={0.5} tilt={-6} />
      <g transform="translate(420 1150)">
        <JudgeBench w={700} h={520} />
      </g>
      <g transform="translate(980 1130) scale(1.1)">
        <Gavel x={0} y={0} a={0.1} />
      </g>
      <Candle x={470} y={1150} t={1} s={1.4} />
      <Lantern x={360} y={560} t={1} floorY={1950} width={520} />
      {/* il maiale sul banco degli imputati, terrorizzato */}
      <g transform="translate(330 1700) scale(1.95)">
        <Pig expr="scared" sweat look={0.5} tilt={-6} />
      </g>
      <g transform="translate(-20 1580)">
        <Dock w={860} h={420} />
      </g>
    </Svg>
    <CoverFX />
    <CoverTitle l1="THEY PUT A PIG" l2="ON TRIAL" />
  </AbsoluteFill>
);

/* ---------------------------------------------------------------- WINDOW FALL */
export const CoverWindowFall: React.FC = () => (
  <AbsoluteFill>
    <Svg bg="#141c3a" filter="saturate(1.12) brightness(1.1)">
      <DuskBackdrop x={0} y={0} w={1080} h={1920} id="cvSky" />
      <RoofLine x={-100} y={1820} w={600} seed={3} />
      <Stones x={250} y={0} w={900} h={1920} seed={12} />
      <rect x={250} y={0} width={36} height={1920} fill="#000" opacity={0.35} />
      <g transform="translate(560 560) scale(1.25) translate(-560 -560)">
        <ArchWindow x={430} y={420} w={280} h={380} open={1} inside="#ffcf73" />
      </g>
      <g transform="translate(310 0)">
        <WallRuler x={0} yTop={980} yBottom={2900} feet={70} hi={70} />
      </g>
      {/* il nobile si affaccia soddisfatto */}
      <Big who="noble" x={600} y={1200} s={0.75} expr="sly" look={0} lookY={0.7} />
      <g transform="translate(560 560) scale(1.25) translate(-560 -560)">
        <rect x={400} y={798} width={340} height={40} rx={6} fill="#9a8a74" stroke={OUT} strokeWidth={8} />
      </g>
      {/* i tre che precipitano */}
      <Big who="regent" x={330} y={1600} s={0.8} expr="surprised" armL={160} armR={140} rot={-28} />
      <Big who="regent2" x={640} y={1760} s={0.8} expr="surprised" armL={150} armR={165} rot={22} />
      <Big who="secretary" x={860} y={1560} s={0.78} expr="worried" armL={160} armR={150} rot={-14} />
      {/* linee di velocità */}
      {Array.from({length: 14}, (_, i) => {
        const r = rand(i + 21);
        const x = 220 + r() * 760;
        const y = 900 + r() * 600;
        return <line key={i} x1={x} x2={x} y1={y} y2={y - 120 - r() * 120} stroke="#fff" strokeWidth={6} opacity={0.45} strokeLinecap="round" />;
      })}
      <Mound x={560} y={2000} w={1200} h={330} />
    </Svg>
    <CoverFX />
    <CoverTitle l1="THEY FELL 70 FT" l2="AND LIVED" />
  </AbsoluteFill>
);


/* "The Eyelash Trap": la ciglia gigante sotto la lente, la spia tedesca colta sul fatto. */
export const CoverEyelash: React.FC = () => (
  <AbsoluteFill>
    <Svg bg="#2a160a" filter="saturate(1.18) brightness(1.12) contrast(1.04)">
      <DeskTop t={0.5} dust={false}>
        <g transform="translate(90 640) rotate(-7)">
          <LetterSheet w={900} h={1200} lines={13} />
        </g>
      </DeskTop>
      <LightBeam id="cvBeam" x={420} y={-200} topW={160} botW={1100} h={1900} color="#fff1c8" o={0.4} t={0.5} />
      <Glow id="cvGlow" x={430} y={1000} r={520} color="#ffe2a0" o={0.55} />
      {/* la spia, sconvolta, entra dal lato destro */}
      <Big who="spy" x={860} y={2130} s={1.45} expr="surprised" look={-0.85} lookY={-0.1} tilt={-8} />
      {/* lente con la ciglia enorme */}
      <g transform="translate(410 1010) rotate(-8)">
        <Magnifier r={330} rot={140}>
          <g transform="scale(1.9) translate(-125 50)">
            <Eyelash x={0} y={0} s={1.1} rot={-6} glow={1} />
          </g>
        </Magnifier>
      </g>
      <Glint x={590} y={905} t={0.25} at={0} d={0.5} s={1.1} />
    </Svg>
    <CoverFX top={0.6} />
    <CoverTitle l1="SPIES CAUGHT BY" l2="ONE EYELASH" />
  </AbsoluteFill>
);

/* ---------------------------------------------------------------- THE EMU WAR: l'emù capo col cappello rubato e la mitragliatrice,
 * il soldato sconvolto, il campo di grano all'ora d'oro */
export const CoverEmuWar: React.FC = () => (
  <AbsoluteFill>
    <Svg bg="#f2a24e" filter="saturate(1.2) brightness(1.08) contrast(1.05)">
      <OutbackSky t={1} horizon={1180} sunX={760} sunY={980} rays={1} />
      <RedEarth y={1160} />
      <WheatField t={1} y0={1220} y1={1700} rows={5} seed={3} />
      {/* il soldato senza cappello, sconvolto, a sinistra */}
      <Big who="gunnerBare" x={250} y={2000} s={1.25} expr="surprised" look={0.8} armL={150} armR={150} tilt={6} />
      {/* l'emù capo, enorme, col cappello e la mitragliatrice nel becco */}
      <g transform="translate(700 1780) scale(1.55)">
        <Emu t={0.4} expr="smug" leader hat={1} tall={0.6} head="front" seed={9} />
      </g>
      <g transform="translate(745 905) rotate(-12) scale(0.7)">
        <LewisGun t={0} s={1} tripod={false} />
      </g>
      <WheatField t={1.3} y0={1720} y1={2060} rows={2} seed={8} />
      <Glow id="cvSun" x={760} y={980} r={600} color="#fff1c2" o={0.4} />
    </Svg>
    <CoverFX top={0.55} />
    <CoverTitle l1="THE ARMY LOST" l2="TO 20,000 EMUS" />
  </AbsoluteFill>
);

export const CoverNapoleon: React.FC = () => (
  <AbsoluteFill>
    <Svg bg="#e7ab6c" filter="saturate(1.22) brightness(1.06) contrast(1.06)">
      <MeadowSky t={1} horizon={980} sunX={820} sunY={760} rays={1} />
      <g transform="translate(140 1000) scale(0.5)"><HuntTent t={1} /></g>
      <Meadow t={1} y0={1020} y1={1600} rows={5} seed={3} flowers={0.25} />
      {/* l'onda di conigli dietro */}
      {[[120, 1160, 0.36, 'grey'], [300, 1130, 0.34, 'cream'], [800, 1140, 0.36, 'black'], [980, 1180, 0.4, 'spotted'], [60, 1300, 0.46, 'brown'], [1040, 1320, 0.48, 'white']].map(([x, y, s, f], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          <Rabbit t={0.3 + i} view="front" phase={0.25 + i * 0.13} fur={f as 'white'} expr="angry" seed={i + 3} />
        </g>
      ))}
      {/* conigli in pieno salto che gli piombano addosso */}
      {[[210, 980, 0.62, -18, 'white'], [880, 900, 0.66, 16, 'brown'], [560, 640, 0.5, 4, 'grey']].map(([x, y, s, r, f], i) => (
        <g key={`j${i}`} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
          <Rabbit t={0.2 + i} view="front" phase={0.22} fur={f as 'white'} expr="angry" seed={i + 30} shadow={false} />
        </g>
      ))}
      {/* Napoleone terrorizzato */}
      <Big who="napoleon" x={540} y={1980} s={1.45} expr="surprised" look={-0.3} lookY={-0.5} armL={150} armR={150} tilt={-6} />
      {/* conigli in primo piano che lo caricano */}
      <g transform="translate(150 1960) scale(1.2)"><Rabbit t={1} view="front" phase={0.3} fur="white" expr="angry" seed={21} /></g>
      <g transform="translate(940 1990) scale(1.3)"><Rabbit t={2} view="front" phase={0.12} fur="dutch" expr="angry" seed={22} /></g>
      <Meadow t={1.3} y0={1780} y1={2060} rows={2} seed={8} hScale={2.4} flowers={0.3} />
      <Glow id="cvSunN" x={820} y={760} r={620} color="#fff2c8" o={0.4} />
    </Svg>
    <CoverFX top={0.55} />
    <CoverTitle l1="NAPOLEON VS" l2="1,000 BUNNIES" />
  </AbsoluteFill>
);

/* ---------------------------------------------------------------- THE GREAT MOON HOAX
 * v2 (richiesta dell'utente: "più acchiappa click e bella"): l'uomo-pipistrello enorme con le ali spalancate e il ghigno
 * furbo che guarda lo spettatore, controluce della Luna gigante coi raggi, lo strillone sconvolto col giornale e il timbro
 * rosso "FAKE NEWS", nastro rosso sotto il titolo che dice la storia in una riga. */
const MoonCover: React.FC<{l1: string; l2: string; ribbon: string}> = ({l1, l2, ribbon}) => {
  const MX = 540;
  const MY = 1000;
  const MR = 470;
  const r = rand(1835);
  return (
    <AbsoluteFill>
      <Svg bg="#1b1440" filter="saturate(1.25) brightness(1.06) contrast(1.08)">
        <defs>
          <linearGradient id="cvMh2Sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#120c34" />
            <stop offset="0.45" stopColor="#3e2a7c" />
            <stop offset="0.72" stopColor="#b2507e" />
            <stop offset="0.9" stopColor="#f4905a" />
            <stop offset="1" stopColor="#ffbf6a" />
          </linearGradient>
          <filter id="cvMh2Rim" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur in="SourceAlpha" stdDeviation={14} result="b" />
            <feFlood floodColor="#fff4cc" floodOpacity={0.95} />
            <feComposite in2="b" operator="in" result="g" />
            <feMerge>
              <feMergeNode in="g" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="cvMh2Floor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#000" stopOpacity={0} />
            <stop offset="1" stopColor="#0a0618" stopOpacity={0.75} />
          </linearGradient>
        </defs>
        <rect width={1080} height={1920} fill="url(#cvMh2Sky)" />
        {/* raggi di luce dalla Luna */}
        <g transform={`translate(${MX} ${MY})`} style={{mixBlendMode: 'screen'}}>
          {Array.from({length: 18}, (_, i) => (
            <path key={i} d="M 0 0 L -70 -1500 L 70 -1500 Z" transform={`rotate(${i * 20 + 6})`} fill="#fff1c8" opacity={i % 2 ? 0.05 : 0.1} />
          ))}
        </g>
        {Array.from({length: 70}, (_, i) => {
          const x = r() * 1080;
          const y = r() * 1500;
          const big = r() < 0.18;
          return big ? (
            <path key={i} d={`M ${x} ${y - 14} L ${x + 4} ${y - 4} L ${x + 14} ${y} L ${x + 4} ${y + 4} L ${x} ${y + 14} L ${x - 4} ${y + 4} L ${x - 14} ${y} L ${x - 4} ${y - 4} Z`} fill="#fff6dc" opacity={0.9} />
          ) : (
            <circle key={i} cx={x} cy={y} r={2 + r() * 3} fill="#fff6dc" opacity={0.45 + r() * 0.5} />
          );
        })}
        <BigMoon x={MX} y={MY} r={MR} glow={1.5} />
        <Glow id="cvMh2G" x={MX} y={MY} r={MR * 1.9} color="#fff1c8" o={0.35} />
        {/* altri uomini-pipistrello lontani in controluce */}
        {[[170, 1180, 0.14, 0.3], [930, 1240, 0.13, 0.75], [880, 690, 0.1, 0.55], [200, 660, 0.09, 0.1]].map(([x, y, s, f], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${s}) rotate(${i % 2 ? 10 : -10})`} opacity={0.95}>
            <ManBat t={1 + i} flap={f} expr="happy" fur={i % 2 ? 'gold' : 'dusk'} seed={i + 4} />
          </g>
        ))}
        {/* tetti di New York */}
        <RowHouses x0={-200} w={1500} y={1690} t={1} seed={3} s={0.85} dark={0.35} signs={false} />
        <GasLamp1835 x={960} y={1820} t={1} h={560} />
        <rect x={0} y={1500} width={1080} height={420} fill="url(#cvMh2Floor)" />
        {/* l'uomo-pipistrello: ali spalancate, ghigno furbo, guarda lo spettatore, bordo di luce della Luna */}
        <g transform="translate(548 1290) scale(1.12) rotate(-4)" filter="url(#cvMh2Rim)">
          <ManBat t={2} flap={0.02} expr="grin" seed={1} look={0} lookY={0.15} blink={false} />
        </g>
        {/* scintille attorno */}
        {[[130, 900, 1.2], [960, 860, 1.0], [300, 560, 0.8], [800, 1420, 0.9], [90, 1300, 0.7]].map(([x, y, s], i) => (
          <path key={`s${i}`} d="M 0 -30 L 7 -7 L 30 0 L 7 7 L 0 30 L -7 7 L -30 0 L -7 -7 Z" transform={`translate(${x} ${y}) scale(${s})`} fill="#fffbe8" />
        ))}
        {/* il giornale col timbro rosso */}
        <g transform="translate(610 1330) rotate(7) scale(0.74)">
          <rect x={14} y={20} width={560} height={784} fill="#000" opacity={0.35} />
          <SunPaper
            w={560}
            h={784}
            illoH={300}
            t={1}
            headline="BAT-PEOPLE ON THE MOON!"
            sub="GREAT ASTRONOMICAL DISCOVERIES"
            illo={
              <g>
                <rect width={504} height={300} fill="#1d1a3e" />
                <BigMoon x={252} y={150} r={110} glow={0.8} />
                <g transform="translate(252 200) scale(0.13)"><ManBat t={1} flap={0.1} expr="happy" seed={2} /></g>
              </g>
            }
          />
          <Stamp text="FAKE NEWS" x={280} y={330} p={1} rot={-16} size={100} color="#d32a1e" />
        </g>
        {/* lo strillone sconvolto */}
        <Big who="newsboy" x={235} y={2170} s={1.2} expr="surprised" mouthOpen={1} armR={128} armL={30} look={0.6} lookY={-0.6} tilt={-4} />
      </Svg>
      <CoverFX top={0.65} />
      <CoverTitle l1={l1} l2={l2} />
      {/* nastro rosso sotto il titolo: la storia in una riga */}
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <g transform="translate(540 528) rotate(-2)">
          <path d="M -430 -46 L 430 -46 L 470 0 L 430 46 L -430 46 L -470 0 Z" fill="#000" opacity={0.35} transform="translate(8 10)" />
          <path d="M -430 -46 L 430 -46 L 470 0 L 430 46 L -430 46 L -470 0 Z" fill="#d32a1e" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <text x={0} y={18} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={ribbon.length > 24 ? 48 : 54} fill="#fff" letterSpacing={2}>{ribbon}</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
export const CoverMoonHoax: React.FC = () => <MoonCover l1="BAT-MEN ON" l2="THE MOON?!" ribbon="NEW YORK BELIEVED IT · 1835" />;
export const CoverMoonHoaxB: React.FC = () => <MoonCover l1="THE FAKE NEWS" l2="THAT FOOLED NYC" ribbon="BAT-MEN ON THE MOON · 1835" />;

/* ---------------------------------------------------------------- "Mailed May" (Idaho, 1914) – v3, inverno */
/* May ENORME al centro, coperta di francobolli col cartellino PARCEL POST, che ride verso lo spettatore; dietro di lei
 * un gigantesco annullo postale come aureola (raggi caldi) nella notte di neve; in basso a sinistra l'impiegato sconvolto
 * col timbro in mano, in basso a destra la prova: il modulo con CONTENTS: BABY CHICK, il pulcino e il timbro MAILED! */
const MailedCover: React.FC<{l1: string; l2: string; ribbon: string}> = ({l1, l2, ribbon}) => {
  const CX = 540;
  const HY = 980; // centro della testa di May
  const MS = 1.55;
  const FEET = HY + 464 * MS;
  const may = {who: 'may' as const, kid: true, expr: 'excited' as Expr, look: 0, lookY: 0.05, tilt: -5, blink: false, blush: 0.7,
    armL: 80, armR: 80, elbowL: 42, elbowR: 42, hairSway: 6, onBody: <MayCoat n={9} ink={1} />};
  return (
    <AbsoluteFill>
      <Svg bg="#1d1838" filter="saturate(1.25) brightness(1.06) contrast(1.08)">
        <defs>
          <radialGradient id="cvMmHalo" cx={CX} cy={HY} r={720} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#fff2c0" stopOpacity={0.95} />
            <stop offset="0.42" stopColor="#ffc860" stopOpacity={0.5} />
            <stop offset="1" stopColor="#ff9a3a" stopOpacity={0} />
          </radialGradient>
          <filter id="cvMmRim" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur in="SourceAlpha" stdDeviation={14} result="b" />
            <feFlood floodColor="#fff4cc" floodOpacity={0.95} />
            <feComposite in2="b" operator="in" result="g" />
            <feMerge>
              <feMergeNode in="g" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <WinterSky t={2} id="cvMmSky" mood="night" horizon={1560} x0={-200} w={1500} y0={-100} stars />
        {/* tetti innevati con le finestre calde, in fondo */}
        {[[-60, 1560, 300, '#5a3a5a'], [230, 1520, 250, '#3f4a6a'], [600, 1580, 280, '#6a3a34'], [860, 1530, 300, '#3a5a5a']].map(([x, y, w, c], i) => (
          <g key={i}>
            <rect x={x as number} y={y as number} width={w as number} height={600} fill={c as string} stroke={OUT} strokeWidth={6} />
            <path d={`M ${(x as number) - 20} ${y} L ${(x as number) + (w as number) / 2} ${(y as number) - 110} L ${(x as number) + (w as number) + 20} ${y} Z`} fill={WINTER.snow} stroke={OUT} strokeWidth={6} />
            {[0, 1].map((k) => <rect key={k} x={(x as number) + 40 + k * ((w as number) - 130)} y={(y as number) + 60} width={50} height={64} fill={WINTER.window} />)}
          </g>
        ))}
        {/* aureola: raggi caldi, bagliore e l'annullo postale stampato nel cielo dietro la testa */}
        <g transform={`translate(${CX} ${HY})`} style={{mixBlendMode: 'screen'}}>
          {Array.from({length: 22}, (_, i) => <path key={i} d="M 0 0 L -70 -1500 L 70 -1500 Z" transform={`rotate(${i * (360 / 22) + 3})`} fill="#fff1c8" opacity={i % 2 ? 0.06 : 0.14} />)}
        </g>
        <circle cx={CX} cy={HY} r={720} fill="url(#cvMmHalo)" />
        <g transform={`translate(${CX} ${HY}) rotate(-12)`} opacity={0.9}>
          <circle r={345} fill="none" stroke="#2a3f8a" strokeWidth={22} />
          <circle r={305} fill="none" stroke="#2a3f8a" strokeWidth={9} />
          {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M 370 ${-150 + i * 72} q 70 -34 140 0 t 140 0 t 140 0`} stroke="#2a3f8a" strokeWidth={20} fill="none" />)}
        </g>
        {/* francobolli che volano */}
        {[[120, 720, -20, '#b8433a', '2¢'], [965, 690, 16, '#3f7a4a', '1¢'], [95, 1130, 12, '#3a5a9a', '10¢'], [985, 1120, -14, '#c98a2a', '25¢']].map(([x, y, r, c, v], i) => (
          <Stamp1914 key={i} x={x as number} y={y as number} rot={r as number} color={c as string} value={v as string} w={104} h={124} />
        ))}
        {/* MAY in piedi, ride verso di noi: busto e testa, poi le braccia aperte davanti */}
        <g filter="url(#cvMmRim)">
          <g transform={`translate(${CX} ${FEET}) scale(${MS})`}>
            <Character {...may} part="body" />
            <Character {...may} part="arms" />
          </g>
        </g>
        <Snowfall t={3} area={[0, 0, 1080, 1920]} n={70} size={1.6} seed={12} />
        {[[160, 930, 1.2], [930, 880, 1.0], [300, 640, 0.8], [790, 620, 0.9], [70, 1420, 0.7], [1010, 1400, 0.8]].map(([x, y, sc], i) => (
          <path key={`s${i}`} d="M 0 -30 L 7 -7 L 30 0 L 7 7 L 0 30 L -7 7 L -30 0 L -7 -7 Z" transform={`translate(${x} ${y}) scale(${sc})`} fill="#fffbe8" />
        ))}
        {/* la prova in basso a destra: il modulo (CONTENTS: baby chick), il timbro rosso e il pulcino */}
        <g transform="translate(720 1330) rotate(7) scale(0.36)">
          <rect x={14} y={18} width={FORM_W} height={FORM_H} fill="#000" opacity={0.35} />
          <ParcelForm3 id="cvMmForm" rows={[{label: 'WEIGHT:', value: '48½ lbs.', p: 1}, {label: 'POSTAGE:', value: '53 cents', p: 1}, {label: 'CONTENTS:', value: 'baby chick', p: 1}]} />
          <g transform="translate(430 600) rotate(-16)">
            <rect x={-330} y={-100} width={660} height={200} rx={18} fill="none" stroke="#d32a1e" strokeWidth={22} />
            <text x={0} y={52} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={150} fill="#d32a1e">MAILED!</text>
          </g>
        </g>
        <Chick3 x={1000} y={1372} s={1.05} t={0.4} seed={3} dir={-1} peep={1} hop={0} />
        {/* l'impiegato delle Poste sconvolto in basso a sinistra, col timbro alzato dal lato opposto a May */}
        <g transform="translate(150 1990) scale(0.9)">
          <Character who="clerk1914" expr="surprised" mouthOpen={1} look={0.8} lookY={-0.6} tilt={10} armL={112} elbowL={30} armR={22}
            handL={<g transform="rotate(150)"><HandStamp3 s={0.9} /></g>} />
        </g>
      </Svg>
      <CoverFX top={0.65} />
      <CoverTitle l1={l1} l2={l2} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <g transform="translate(540 528) rotate(-2)">
          <path d="M -430 -46 L 430 -46 L 470 0 L 430 46 L -430 46 L -470 0 Z" fill="#000" opacity={0.35} transform="translate(8 10)" />
          <path d="M -430 -46 L 430 -46 L 470 0 L 430 46 L -430 46 L -470 0 Z" fill="#d32a1e" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <text x={0} y={18} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={ribbon.length > 24 ? 48 : 54} fill="#fff" letterSpacing={2}>{ribbon}</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
export const CoverMailedMay: React.FC = () => <MailedCover l1="THEY MAILED" l2="A KID?!" ribbon="53¢ IN STAMPS · IDAHO 1914" />;
export const CoverMailedMayB: React.FC = () => <MailedCover l1="SHIPPED AS A" l2="BABY CHICK?!" ribbon="TRUE STORY · IDAHO 1914" />;

/* ---------------------------------------------------------------- SPACE HELMET */
const SpaceCover: React.FC<{l1: string; l2: string; ribbon: string}> = ({l1, l2, ribbon}) => {
  const CX = 540;
  const HY = 1000; // centro del casco
  const AS = 1.9;
  return (
    <AbsoluteFill>
      <Svg bg="#03050b" filter="saturate(1.25) brightness(1.06) contrast(1.08)">
        <defs>
          <radialGradient id="cvShHalo" cx={CX} cy={HY} r={760} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#d8f6ff" stopOpacity={0.95} />
            <stop offset="0.4" stopColor="#5fd0ff" stopOpacity={0.5} />
            <stop offset="1" stopColor="#1a6aff" stopOpacity={0} />
          </radialGradient>
        </defs>
        <Stars seed={21} n={260} area={[0, 0, 1080, 1920]} t={1} />
        <Earth id="cvShE" cx={540} cy={3300} r={2050} t={4} spread={30} />
        {/* alone e raggi dietro il casco */}
        <g transform={`translate(${CX} ${HY})`} style={{mixBlendMode: 'screen'}}>
          {Array.from({length: 22}, (_, i) => <path key={i} d="M 0 0 L -70 -1500 L 70 -1500 Z" transform={`rotate(${i * (360 / 22) + 3})`} fill="#e6f8ff" opacity={i % 2 ? 0.06 : 0.14} />)}
        </g>
        <circle cx={CX} cy={HY} r={760} fill="url(#cvShHalo)" />
        {/* gocce che galleggiano fuori dal casco (anche verso di noi) */}
        {[[150, 760, 46], [935, 700, 38], [110, 1180, 30], [985, 1150, 54], [880, 1500, 26]].map(([x, y, r], i) => (
          <WaterBall key={i} x={x} y={y} r={r} t={1.3 + i} seed={i + 30} />
        ))}
        <Astronaut x={CX} y={HY} s={AS} t={1.2} expr="surprised" mouthOpen={0.9} look={0} lookY={0.05} water={{a: 1, over: 0.55, t: 1.2, drops: 7}} lights={1} armL={60} elbowL={-80} armR={60} elbowR={-80} gloveL="open" gloveR="open" />
        {[[200, 960, 1.2], [880, 930, 1.0], [300, 640, 0.8], [780, 610, 0.9]].map(([x, y, sc], i) => (
          <path key={`s${i}`} d="M 0 -30 L 7 -7 L 30 0 L 7 7 L 0 30 L -7 7 L -30 0 L -7 -7 Z" transform={`translate(${x} ${y}) scale(${sc})`} fill="#fffbe8" />
        ))}
        {/* la prova in basso a destra: la lista dell'uscita con il timbro rosso */}
        <g transform="translate(830 1560) rotate(8)">
          <rect x={-150} y={-120} width={300} height={250} rx={12} fill="#000" opacity={0.35} transform="translate(10 12)" />
          <rect x={-150} y={-120} width={300} height={250} rx={12} fill="#f6f1e2" stroke={OUT} strokeWidth={8} />
          <rect x={-60} y={-138} width={120} height={36} rx={8} fill="#8c96a6" stroke={OUT} strokeWidth={6} />
          <text x={0} y={-62} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={40} fill="#2f5aa8">EVA</text>
          {[-30, 0, 30, 60].map((yy) => <rect key={yy} x={-110} y={yy} width={220} height={10} rx={5} fill="#c9c2ae" />)}
          <g transform="translate(0 30) rotate(-18)">
            <rect x={-150} y={-46} width={300} height={92} rx={12} fill="none" stroke="#d32a1e" strokeWidth={12} />
            <text x={0} y={26} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={70} fill="#d32a1e">ABORTED</text>
          </g>
        </g>
        {/* il controllore sconvolto in basso a sinistra, con la cuffia */}
        <g transform="translate(170 2010) scale(0.85)">
          <Character who="capcom" expr="surprised" mouthOpen={1} look={0.7} lookY={-0.6} tilt={10} armL={120} elbowL={30} armR={20} onHead={<Headset />} />
        </g>
      </Svg>
      <CoverFX top={0.65} />
      <CoverTitle l1={l1} l2={l2} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <g transform="translate(540 528) rotate(-2)">
          <path d="M -430 -46 L 430 -46 L 470 0 L 430 46 L -430 46 L -470 0 Z" fill="#000" opacity={0.35} transform="translate(8 10)" />
          <path d="M -430 -46 L 430 -46 L 470 0 L 430 46 L -430 46 L -470 0 Z" fill="#d32a1e" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <text x={0} y={18} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={ribbon.length > 24 ? 46 : 54} fill="#fff" letterSpacing={2}>{ribbon}</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
export const CoverSpaceHelmet: React.FC = () => <SpaceCover l1="DROWNING" l2="IN SPACE?!" ribbon="TRUE STORY · SPACEWALK" />;
export const CoverSpaceHelmetB: React.FC = () => <SpaceCover l1="WATER IN" l2="HIS HELMET!" ribbon="HE ALMOST DROWNED IN SPACE" />;

export const COVERS: {id: string; component: React.FC; w?: number; h?: number}[] = [
  {id: 'clock-dream', component: CoverClockDream},
  {id: 'walk-circles', component: CoverWalkCircles},
  {id: 'pig-trial', component: CoverPigTrial},
  {id: 'window-fall', component: CoverWindowFall},
  {id: 'eyelash', component: CoverEyelash},
  {id: 'emu-war', component: CoverEmuWar},
  {id: 'napoleon-bunnies', component: CoverNapoleon},
  {id: 'moon-hoax', component: CoverMoonHoax},
  {id: 'moon-hoax-b', component: CoverMoonHoaxB},
  {id: 'mailed-may', component: CoverMailedMay},
  {id: 'mailed-may-b', component: CoverMailedMayB},
  {id: 'space-helmet', component: CoverSpaceHelmet},
  {id: 'space-helmet-b', component: CoverSpaceHelmetB},
  // video lunghi (16:9)
  {id: 'operation-mincemeat', component: CoverMincemeat, w: 1920, h: 1080},
  {id: 'dumbest-wars', component: CoverDumbWars, w: 1920, h: 1080},
];
