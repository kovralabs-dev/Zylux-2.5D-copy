import React from 'react';
import {OUT} from '../../lib/Character';
import {FONT_HAND} from '../../lib/fonts';
import {Drips, Dust, Glint, Glow, LightBeam, Ripples, Zoomlines, fbm} from '../../lib/fx';
import {Cam, camAt, clamp, mix, ramp, snapAt} from '../../lib/kit';
import {
  Briefcase, Chalkboard, Envelope, Eyelash, LetterRod, LetterSheet, Magnifier, PhotoPrint, PressCamera, RolledLetter, Safelight, TrapDoor, Tray, keyholePath,
} from '../../lib/propsSpy';
import {BerlinStudy, Darkroom, DeskTop, FrontDesk, LondonOffice, MapTable, NightOffice, WoodGrain} from '../../lib/setsSpy';
import {Shot2D, Who2, handAt} from './common';
import {C, S} from './cues';
import {OpenScene} from './Scenes1';
import {TOTAL} from './timeline';

/* =====================================================================
 * INQUADRATURE 2.5D (2ª metà) del Short "The Eyelash Trap": la stanza segreta di Madrid, la camera oscura,
 * il ritorno a Londra, la ciglia sparita, la "telltale", Berlino, lo sguardo di Hitler e il loop.
 * ===================================================================== */

const FLOOR = 1180;
const pop = (t: number, at: number, d = 0.3) => (t < at ? 0 : ramp(t, at, at + d, 'back.out(2.2)'));

/* ---------------------------------------------------------------- 13 · "AND IT GETS STRANGER." (un occhio nel buco della serratura) */
export const StrangerScene: React.FC<{t: number}> = ({t}) => {
  const eye = ramp(t, C.stranger - 0.2, C.stranger + 0.1, 'power2.out');
  const look = snapAt(t, [[0, -0.6], [C.stranger + 0.25, 0.5], [C.stranger + 0.6, 0]], 0.1);
  const cam = (tt: number): Cam =>
    camAt(tt, [
      [S.stranger, {x: 540, y: 860, z: 1.1, r: -2}],
      [S.slide, {x: 540, y: 830, z: 2.6, r: 2}, 'power2.in'],
    ]);
  return (
    <Shot2D
      id="stranger"
      t={t}
      camFn={cam}
      bg="#1a0e08"
      layers={[
        {
          depth: 1,
          node: (
            <g>
              <WoodGrain x={-600} y={-600} w={2300} h={3000} base="#4a2a14" dark="#2a160a" seed={44} vertical />
              {[-100, 700].map((x) => (
                <rect key={x} x={x} y={-300} width={480} height={2200} fill="none" stroke="#2a160a" strokeWidth={14} opacity={0.6} />
              ))}
              {/* placca d'ottone e buco della serratura illuminato */}
              <g transform="translate(540 860) scale(1.45)">
                <rect x={-120} y={-240} width={240} height={480} rx={60} fill="#c9962e" stroke={OUT} strokeWidth={9} />
                <rect x={-100} y={-220} width={30} height={440} rx={14} fill="#ffe9a8" opacity={0.5} />
                <path d={keyholePath(0, 0, 0.62)} fill="#ffd98a" stroke={OUT} strokeWidth={8} />
                <defs>
                  <clipPath id="khclip">
                    <path d={keyholePath(0, 0, 0.62)} />
                  </clipPath>
                </defs>
                <g clipPath="url(#khclip)">
                  <rect x={-100} y={-140} width={200} height={300} fill="#ffcf7a" />
                  {eye > 0 && (
                    <g transform={`translate(0 ${mix(160, -30, eye)})`}>
                      <ellipse rx={58} ry={40} fill="#fffaf0" stroke={OUT} strokeWidth={6} />
                      <circle cx={look * 22} cy={0} r={20} fill="#3a2a1a" />
                      <circle cx={look * 22 - 6} cy={-6} r={6} fill="#fff" />
                      <path d="M -66 -18 Q 0 -70 66 -18" fill="#e8c8a8" stroke={OUT} strokeWidth={5} opacity={t > C.stranger + 0.45 && t < C.stranger + 0.55 ? 1 : 0} />
                    </g>
                  )}
                </g>
                <Glow id="khglow" x={0} y={0} r={260} color="#ffd98a" o={0.35} />
              </g>
              <Dust t={t} seed={51} n={20} area={[200, 400, 680, 900]} color="#ffd98a" opacity={0.5} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 14 · "IN SECRET, THE LETTERS WERE SLID OUT OF THEIR SEALED ENVELOPES," */
export const SlideScene: React.FC<{t: number}> = ({t}) => {
  const rodIn = ramp(t, C.letters - 0.15, C.slid - 0.05, 'power2.out');
  const twist = ramp(t, C.slid - 0.1, C.out, 'none');
  const pull = ramp(t, C.out - 0.05, C.envelopes + 0.2, 'power2.inOut');
  const ex = 470;
  const ey = 900;
  const rodX = mix(1500, ex + 120, rodIn) + pull * 560;
  const cam = (tt: number): Cam =>
    camAt(tt, [
      [S.slide, {x: 560, y: 820, z: 1.08, r: -3}],
      [C.slid, {x: 620, y: 830, z: 1.16, r: -1}, 'sine.inOut'],
      [C.sealed, {x: 520, y: 800, z: 1.42, r: 2}, 'power2.inOut'],
      [S.dry + 0.3, {x: 500, y: 790, z: 1.55, r: 3}, 'sine.out'],
    ]);
  return (
    <Shot2D
      id="slide"
      t={t}
      camFn={cam}
      bg="#1a1408"
      layers={[
        {
          depth: 1,
          node: (
            <DeskTop t={t} tone="green">
              {/* la spia che guarda dall'alto (solo la testa, ai bordi) */}
              <Who2 who="spy" x={250} y={580} s={0.75} expr={t < C.sealed ? 'sly' : 'smug'} look={0.8} lookY={0.6} bodyless t={t} />
              <g transform={`translate(${ex} ${ey}) rotate(-4)`}>
                <Envelope w={620} h={400} seal />
              </g>
              {/* la lettera arrotolata che esce dalla fessura del lembo */}
              {pull > 0 && (
                <g transform={`translate(${ex + 160 + pull * 520} ${ey - 120}) rotate(-4)`}>
                  <RolledLetter len={300} r={26} />
                </g>
              )}
              <g transform={`translate(${rodX} ${ey - 120}) rotate(-4)`}>
                <g transform={`rotate(${twist * 720 * 0.02})`}>
                  <LetterRod len={420} />
                </g>
                {twist > 0 && twist < 1 && (
                  <g opacity={0.7}>
                    {[0, 1, 2].map((k) => (
                      <path key={k} d={`M ${-30 - k * 26} -40 a 40 40 0 0 1 0 80`} fill="none" stroke="#fff6dc" strokeWidth={5} strokeLinecap="round" transform={`rotate(${(t * 900 + k * 120) % 360} ${-30 - k * 26} 0)`} />
                    ))}
                  </g>
                )}
              </g>
              <Glint x={ex + 10} y={ey - 120} t={t} at={C.sealed} d={0.6} s={1.1} />
            </DeskTop>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 15 · "DRIED" (le lettere stese ad asciugare) */
export const DryScene: React.FC<{t: number}> = ({t}) => {
  const cam = (tt: number): Cam =>
    camAt(tt, [
      [S.dry, {x: 540, y: 700, z: 1.35, r: 3}],
      [S.photo + 0.2, {x: 600, y: 680, z: 1.5, r: -2}, 'sine.inOut'],
    ]);
  return (
    <Shot2D
      id="dry"
      t={t}
      camFn={cam}
      bg="#2a0c0a"
      layers={[
        {
          depth: 1,
          node: (
            <Darkroom t={t}>
              <path d="M -200 380 Q 540 470 1300 380" fill="none" stroke="#e8d8c8" strokeWidth={5} />
              {[150, 470, 790].map((x, i) => {
                const sw = Math.sin(t * 3 + i) * 3;
                return (
                  <g key={x} transform={`translate(${x} ${420 + (i === 1 ? 20 : 0)}) rotate(${sw})`}>
                    <g transform="scale(0.45)">
                      <LetterSheet w={600} h={800} wet={1} lines={9} heading={i === 1} sign={false} />
                    </g>
                    <rect x={120} y={-24} width={30} height={60} rx={6} fill="#c9a26a" stroke={OUT} strokeWidth={4} />
                    <Drips t={t} x={10} y={370} w={250} fall={460} every={0.5} seed={i + 3} color="#ffb0a0" />
                  </g>
                );
              })}
              <g transform="translate(860 120)">
                <Safelight />
              </g>
            </Darkroom>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 16 · "AND PHOTOGRAPHED FOR THE GERMANS…" (lampo nella camera oscura) */
export const PhotoScene: React.FC<{t: number}> = ({t}) => {
  const fl = t >= C.photographed ? Math.exp(-(t - C.photographed) * 9) : 0;
  const out = ramp(t, C.photographed + 0.15, C.germans + 0.1, 'power2.out');
  const dev = ramp(t, C.photographed + 0.3, C.germansEnd + 0.2, 'power1.inOut');
  const grab = ramp(t, C.germans, C.germans + 0.35, 'power2.inOut');
  const cam = (tt: number): Cam =>
    camAt(tt, [
      [S.photo, {x: 520, y: 760, z: 1.12, r: -1}],
      [C.photographed, {x: 540, y: 740, z: 1.22, r: 0}, 'sine.inOut'],
      [S.soak + 0.3, {x: 640, y: 760, z: 1.4, r: 2}, 'power2.inOut'],
    ]);
  return (
    <Shot2D
      id="photo"
      t={t}
      camFn={cam}
      bg="#2a0c0a"
      layers={[
        {
          depth: 1,
          node: (
            <Darkroom t={t} flash={fl * 0.85}>
              <g transform="translate(900 60)">
                <Safelight on={1} />
              </g>
              <Who2 who="spy" x={250} y={FLOOR} s={0.95} expr={t < C.photographed ? 'sly' : 'happy'} look={0.6} lookY={0.3} t={t} />
              <Who2 who="officerDE" x={860} y={FLOOR} s={0.95} expr={t < C.germans ? 'smug' : 'happy'} look={-0.6} armL={mix(0, 60, grab)} t={t} seed={4} />
              {/* tavolo con la lettera, macchina sul treppiede puntata giù */}
              <rect x={260} y={900} width={560} height={40} fill="#3a1a12" stroke={OUT} strokeWidth={7} />
              <rect x={300} y={940} width={30} height={240} fill="#2a100a" stroke={OUT} strokeWidth={6} />
              <rect x={750} y={940} width={30} height={240} fill="#2a100a" stroke={OUT} strokeWidth={6} />
              <g transform="translate(540 880) scale(0.62 0.18)">
                <LetterSheet w={600} h={800} lines={9} />
              </g>
              <g transform="translate(540 820) scale(0.78)">
                <PressCamera flash={fl} />
              </g>
              {/* la stampa che esce e si sviluppa, poi va all'ufficiale tedesco */}
              {out > 0 && (
                <g transform={`translate(${mix(560, 700, grab)} ${mix(640, 560, out) - grab * 40}) rotate(${mix(-10, 8, out)}) scale(${0.62 * out})`}>
                  <PhotoPrint w={360} h={450} dev={dev}>
                    <g transform="translate(40 30) scale(0.46)">
                      <LetterSheet w={600} h={800} lines={9} />
                    </g>
                  </PhotoPrint>
                </g>
              )}
            </Darkroom>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 17 · "THEN SOAKED AGAIN" (la lettera torna nell'acqua) */
export const SoakScene: React.FC<{t: number}> = ({t}) => {
  const dip = ramp(t, C.soaked - 0.15, C.soaked + 0.12, 'power2.in');
  const dip2 = ramp(t, C.again - 0.1, C.again + 0.1, 'power2.in') * (1 - ramp(t, C.again + 0.2, C.again + 0.5));
  const cam = (tt: number): Cam =>
    camAt(tt, [
      [S.soak, {x: 540, y: 860, z: 1.2, r: 4}],
      [S.back + 0.3, {x: 540, y: 880, z: 1.45, r: -2}, 'sine.inOut'],
    ]);
  return (
    <Shot2D
      id="soak"
      t={t}
      camFn={cam}
      bg="#1a0c08"
      layers={[
        {
          depth: 1,
          node: (
            <DeskTop t={t} tone="red">
              <g transform="translate(540 880)">
                <Tray w={860} h={620} liquid="#7a8a94" t={t} wave={clamp((t - C.soaked) * 2, 0, 1) * Math.exp(-Math.max(0, t - C.soaked) * 1.5) + dip2}>
                  <g transform={`translate(-200 ${-240}) scale(${mix(0.75, 0.66, dip)}) rotate(${mix(-14, -6, dip)})`} opacity={mix(1, 0.85, dip)}>
                    <LetterSheet w={600} h={720} wet={dip} lines={10} />
                  </g>
                </Tray>
                <Ripples x={0} y={0} t={t} at={C.soaked} n={3} s={1.3} />
                <Ripples x={60} y={40} t={t} at={C.again} n={2} s={1} />
              </g>
              {t > C.soaked && t < C.soaked + 0.6 &&
                Array.from({length: 10}, (_, i) => {
                  const p = (t - C.soaked) / 0.6;
                  const a = (i / 10) * Math.PI * 2;
                  return <circle key={i} cx={540 + Math.cos(a) * (100 + p * 380)} cy={880 + Math.sin(a) * (60 + p * 240) - Math.sin(p * Math.PI) * 120} r={14 * (1 - p)} fill="#dff2ff" opacity={1 - p} />;
                })}
            </DeskTop>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 18 · "AND SLIPPED BACK." (nella busta, nella valigetta, chiusa) */
export const BackScene: React.FC<{t: number}> = ({t}) => {
  const slip = ramp(t, S.back, C.slipped + 0.15, 'power2.in');
  const drop = ramp(t, C.slipped + 0.1, C.back + 0.05, 'power2.in');
  const shut = ramp(t, C.back + 0.05, C.backEnd + 0.15, 'power3.in');
  const cam = (tt: number): Cam =>
    camAt(tt, [
      [S.back, {x: 540, y: 760, z: 1.35, r: -3}],
      [C.back, {x: 540, y: 900, z: 1.2, r: 0}, 'power2.inOut'],
      [S.perfect + 0.3, {x: 540, y: 900, z: 1.3, r: 2}, 'sine.out'],
    ]);
  return (
    <Shot2D
      id="back"
      t={t}
      camFn={cam}
      bg="#1a1408"
      layers={[
        {
          depth: 1,
          node: (
            <DeskTop t={t} tone="green">
              <g transform="translate(540 1180)">
                <Briefcase w={760} h={500} open={1 - shut} papers={0} />
              </g>
              {drop < 1 && (
                <g transform={`translate(540 ${mix(620, 980, drop)}) scale(${mix(0.8, 0.6, drop)}) rotate(${mix(-4, 2, drop)})`} opacity={1 - ramp(drop, 0.8, 1)}>
                  <Envelope w={620} h={400} seal />
                  {slip < 1 && (
                    <g transform={`translate(${mix(560, 120, slip)} -120) rotate(-4)`}>
                      <RolledLetter len={300} r={26} />
                    </g>
                  )}
                </g>
              )}
              {[C.back + 0.12, C.backEnd + 0.12].map((at, i) => (
                <Zoomlines key={i} x={i ? 770 : 310} y={950} t={t} at={at} d={0.25} n={12} r0={50} color="#fff6dc" />
              ))}
            </DeskTop>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 19 · "SOUNDS PERFECT." (la spia e l'ufficiale soddisfatti) */
export const PerfectScene: React.FC<{t: number}> = ({t}) => {
  const tip = ramp(t, C.perfect - 0.1, C.perfect + 0.15, 'back.out(2)') * (1 - ramp(t, C.perfect + 0.5, C.perfect + 0.8));
  const cam = (tt: number): Cam =>
    camAt(tt, [
      [S.perfect, {x: 540, y: 700, z: 1.2, r: 0}],
      [S.returned + 0.3, {x: 540, y: 680, z: 1.38, r: 0}, 'sine.inOut'],
    ]);
  return (
    <Shot2D
      id="perfect"
      t={t}
      camFn={cam}
      bg="#0e1222"
      layers={[
        {
          depth: 1,
          node: (
            <NightOffice t={t}>
              <g transform="translate(540 1000)">
                <Briefcase w={320} h={220} shine={1} />
              </g>
              <Glint x={460} y={920} t={t} at={C.perfect} d={0.6} s={1.3} />
              <Who2 who="spy" x={320} y={FLOOR} s={1.0} expr="smug" look={0.3} tilt={-tip * 12} armR={tip * 120} t={t} />
              <Who2 who="officerDE" x={770} y={FLOOR} s={1.0} expr="smug" look={-0.3} t={t} seed={4} />
              <LightBeam id="perfb" x={540} y={-200} topW={140} botW={1000} h={1500} color="#ffe2a0" o={0.35} t={t} />
            </NightOffice>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 20 · "BUT WHEN THE BRIEFCASE CAME BACK TO THE BRITISH…" */
export const ReturnedScene: React.FC<{t: number}> = ({t}) => {
  const slideIn = ramp(t, C.briefcase3 - 0.2, C.came, 'power3.out');
  const open = ramp(t, C.back2, C.back2 + 0.35, 'back.out(1.6)');
  const lift = ramp(t, C.british2 - 0.1, C.british2End + 0.3, 'power2.inOut');
  const cam = (tt: number): Cam =>
    camAt(tt, [
      [S.returned, {x: 540, y: 760, z: 1.1}],
      [C.came, {x: 560, y: 760, z: 1.18}, 'sine.inOut'],
      [S.gone + 0.2, {x: 620, y: 620, z: 1.7}, 'power1.in'],
    ]);
  return (
    <Shot2D
      id="returned"
      t={t}
      camFn={cam}
      bg="#3a2416"
      hand={0.7}
      layers={[
        {
          depth: 1,
          node: (
            <LondonOffice t={t} clockSpeed={1}>
              <Who2 who="montagu" x={410} y={1080} s={1.0} expr={t < C.back2 ? 'neutral' : 'worried'} look={snapAt(t, [[0, 0.9], [C.came, 0.7], [C.british2, 0.6]], 0.15)} lookY={0.4 - lift * 0.4} t={t} shadow={false} />
              <g transform="translate(540 880)">
                <FrontDesk t={t} w={980} lampX={-0.44}>
                  <g transform={`translate(${mix(760, 250, slideIn)} -110)`}>
                    <Briefcase w={330} h={220} open={open} papers={0} />
                  </g>
                </FrontDesk>
              </g>
              {lift > 0 && (
                <g transform={`translate(${mix(700, 600, lift)} ${mix(760, 470, lift)}) rotate(${mix(-10, 3, lift)}) scale(${mix(0.2, 0.5, lift)})`}>
                  <LetterSheet w={600} h={800} lines={11} />
                </g>
              )}
            </LondonOffice>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 21 · "…THE EYELASH WAS GONE." (sotto la lente: sparita) */
export const GoneScene: React.FC<{t: number}> = ({t}) => {
  const ghost = ramp(t, C.gone - 0.05, C.gone + 0.25, 'power2.out');
  const tilt = ramp(t, C.gone + 0.45, S.telltale - 0.1, 'power2.inOut');
  const lens = {x: 560, y: 520};
  const cam = (tt: number): Cam =>
    camAt(tt, [
      [S.gone, {x: 560, y: 600, z: 1.3, r: -2}],
      [C.gone, {x: 570, y: 620, z: 1.42, r: 0}, 'power2.out'],
      [S.telltale + 0.3, {x: 570, y: 630, z: 1.5, r: 1}, 'sine.out'],
    ]);
  return (
    <Shot2D
      id="gone"
      t={t}
      camFn={cam}
      bg="#3a2416"
      layers={[
        {
          depth: 1,
          node: (
            <g>
              <WoodGrain x={-600} y={-600} w={2300} h={3400} base="#5a3620" dark="#3a200e" seed={61} />
              <g transform="translate(150 140)">
                <LetterSheet w={820} h={1000} lines={12} ghost={0} />
              </g>
              <g transform={`translate(${lens.x} ${lens.y})`}>
                <Magnifier r={300} rot={50}>
                  <g transform="scale(2.4) translate(-170 -262)">
                    <LetterSheet w={600} h={800} lines={10} heading={false} sign={false} ghost={ghost} />
                  </g>
                </Magnifier>
              </g>
              {t > C.gone - 0.05 && (
                <text x={lens.x + 160} y={lens.y - 300} textAnchor="middle" fontFamily={FONT_HAND} fontSize={150} fill="#c0392b" stroke="#fff" strokeWidth={10} paintOrder="stroke" opacity={ghost} transform={`rotate(-10 ${lens.x + 160} ${lens.y - 300}) scale(${1 + (1 - ghost) * 0.4})`} style={{transformBox: 'fill-box', transformOrigin: 'center'}}>
                  GONE!
                </text>
              )}
              <Zoomlines x={lens.x} y={lens.y} t={t} at={C.gone} d={0.4} color="#fff6dc" />
              <Dust t={t} seed={63} n={20} area={[100, 100, 900, 2000]} color="#ffe2a0" opacity={0.4} />
              {tilt > 0 && <rect x={-600} y={-600} width={2300} height={4000} fill="#000" opacity={0} />}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 22 · "SPIES CALL IT A TELLTALE." (lavagna) */
export const TelltaleScene: React.FC<{t: number}> = ({t}) => {
  const write = ramp(t, C.call - 0.05, C.telltaleEnd, 'power1.inOut');
  const sub = ramp(t, C.telltaleEnd + 0.1, S.trap + 0.2, 'power1.inOut');
  const point = ramp(t, C.telltale - 0.2, C.telltale, 'back.out(2)');
  const cam = (tt: number): Cam =>
    camAt(tt, [
      [S.telltale, {x: 520, y: 760, z: 1.08, r: -2}],
      [C.telltale, {x: 540, y: 740, z: 1.14, r: 0}, 'power2.out'],
      [S.trap + 0.3, {x: 540, y: 740, z: 1.2, r: 1}, 'sine.inOut'],
    ]);
  const hand = handAt(820, FLOOR, 0.95, -1, mix(10, 120, point));
  return (
    <Shot2D
      id="telltale"
      t={t}
      camFn={cam}
      bg="#3a2416"
      layers={[
        {
          depth: 1,
          node: (
            <LondonOffice t={t} rain={false}>
              <g transform="translate(420 600)">
                <Chalkboard w={660} h={420} text="TELLTALE" write={write} sub="a spy's tiny trap" subWrite={sub} />
                {write > 0.95 && (
                  <g transform="translate(250 -150)" opacity={ramp(t, C.telltaleEnd - 0.1, C.telltaleEnd + 0.2)}>
                    <path d="M 0 0 Q 50 -40 120 -30" fill="none" stroke="#f2f0e6" strokeWidth={6} strokeLinecap="round" />
                  </g>
                )}
              </g>
              <Who2 who="montagu" x={820} y={FLOOR} s={0.95} expr="smug" look={-0.8} armL={mix(10, 120, point)} t={t} />
              <line x1={hand.x} y1={hand.y} x2={hand.x - 230 * point} y2={hand.y - 120 * point} stroke="#6a4426" strokeWidth={10} strokeLinecap="round" />
            </LondonOffice>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 23 · "A TINY TRAP THAT SHOWS SOMEONE'S BEEN SNOOPING." */
export const TrapScene: React.FC<{t: number}> = ({t}) => {
  const open = ramp(t, C.shows - 0.1, C.someones + 0.1, 'power2.inOut');
  const fall = ramp(t, C.shows + 0.1, C.someones + 0.4, 'power2.in');
  const peek = ramp(t, C.someones, C.snooping, 'back.out(1.8)');
  const sniff = t > C.snooping ? Math.abs(Math.sin((t - C.snooping) * 18)) * 6 : 0;
  const cam = (tt: number): Cam =>
    camAt(tt, [
      [S.trap, {x: 640, y: 640, z: 2.4, r: 0}],
      [C.trap + 0.2, {x: 640, y: 640, z: 2.2, r: 0}, 'sine.out'],
      [C.someones, {x: 560, y: 740, z: 1.35, r: 2}, 'power2.inOut'],
      [S.berlin + 0.3, {x: 560, y: 760, z: 1.25, r: 3}, 'sine.out'],
    ]);
  return (
    <Shot2D
      id="trap"
      t={t}
      camFn={cam}
      bg="#2a1a10"
      layers={[
        {
          depth: 1,
          node: (
            <g>
              <WoodGrain x={-600} y={-600} w={2300} h={2000} base="#6a5038" dark="#4a3420" seed={71} vertical />
              <rect x={-600} y={FLOOR} width={2300} height={900} fill="#3a2416" />
              <g transform={`translate(330 ${FLOOR})`}>
                <TrapDoor
                  w={440} h={880} open={open} hairFall={fall}
                  inside={
                    peek > 0 ? (
                      <g transform={`translate(${mix(-140, 60, peek)} ${-120})`}>
                        <Who2 who="spy" x={100} y={-60} s={0.9} expr="sly" look={0.9} tilt={-10 - sniff} bodyless t={t} />
                      </g>
                    ) : null
                  }
                />
              </g>
              <Glint x={690} y={640} t={t} at={C.tiny - 0.05} d={0.5} s={0.8} />
              {t < C.shows && (
                <text x={640} y={560} textAnchor="middle" fontFamily={FONT_HAND} fontSize={44} fill="#fff6dc" stroke={OUT} strokeWidth={6} paintOrder="stroke" opacity={ramp(t, C.tiny, C.tiny + 0.2)} transform="rotate(-4 640 560)">
                  ← one hair
                </text>
              )}
              <Glow id="trapg" x={540} y={420} r={700} color="#ffd98a" o={0.25} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 24 · "TURNS OUT, THE GERMANS READ EVERY WORD…" (Berlino) */
export const BerlinScene: React.FC<{t: number}> = ({t}) => {
  const reading = t > C.read2 - 0.1;
  const scan = reading ? Math.sin((t - C.read2) * 11) * 0.8 : 0;
  const cam = (tt: number): Cam =>
    camAt(tt, [
      [S.berlin, {x: 540, y: 760, z: 1.15, r: 1}],
      [C.every, {x: 520, y: 700, z: 1.32, r: -1}, 'sine.inOut'],
      [S.stare + 0.3, {x: 500, y: 640, z: 1.6, r: -2}, 'power2.in'],
    ]);
  return (
    <Shot2D
      id="berlin"
      t={t}
      camFn={cam}
      bg="#24241f"
      layers={[
        {
          depth: 1,
          node: (
            <BerlinStudy t={t}>
              <Who2 who="officerDE" x={830} y={1090} s={0.95} expr="smug" look={-0.7} lookY={0.4} tilt={reading ? Math.sin(t * 6) * 5 : 0} t={t} shadow={false} seed={4} />
              <Who2 who="hitler" x={440} y={1090} s={1.02} expr={reading ? 'neutral' : 'sly'} look={reading ? scan : 0.3} lookY={0.55} t={t} shadow={false} />
              <g transform="translate(540 1010)">
                <MapTable w={980} pins={0}>
                  {[-300, -60, 180].map((x, i) => (
                    <g key={x} transform={`translate(${x} -200) rotate(${-6 + i * 6})`}>
                      <PhotoPrint w={200} h={250} dev={1}>
                        <g transform="translate(22 18) scale(0.26)">
                          <LetterSheet w={600} h={800} lines={9} />
                        </g>
                      </PhotoPrint>
                    </g>
                  ))}
                </MapTable>
              </g>
              {t > C.every && (
                <g opacity={1 - ramp(t, C.wordEnd, C.wordEnd + 0.4)}>
                  {['WORD', 'WORD', 'WORD'].map((w, i) => (
                    <text key={i} x={300 + i * 230} y={330 - i * 30 - ramp(t, C.every + i * 0.12, C.every + i * 0.12 + 0.5) * 40} fontFamily={FONT_HAND} fontSize={70} fill="#ffe9a8" stroke={OUT} strokeWidth={7} paintOrder="stroke" opacity={ramp(t, C.every + i * 0.12, C.every + i * 0.12 + 0.1)}>
                      {w}
                    </text>
                  ))}
                </g>
              )}
            </BerlinStudy>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 25 · "WITHOUT BATTING AN EYELASH." (Hitler non sbatte ciglio) */
export const StareScene: React.FC<{t: number}> = ({t}) => {
  const p = ramp(t, C.batting - 0.2, C.eyelash4End + 0.3, 'none');
  const lx = mix(1150, -250, p);
  const ly = 565 + Math.sin(p * Math.PI * 2) * 30;
  const cam = (tt: number): Cam =>
    camAt(tt, [
      [S.stare, {x: 540, y: 600, z: 1.55, r: 0}],
      [S.loop + 0.3, {x: 540, y: 590, z: 2.05, r: 0}, 'none'],
    ]);
  return (
    <Shot2D
      id="stare"
      t={t}
      camFn={cam}
      bg="#24241f"
      hand={0.5}
      layers={[
        {
          depth: 1,
          node: (
            <BerlinStudy t={t}>
              <Who2 who="hitler" x={540} y={1190} s={1.0} expr="neutral" look={0} lookY={0} blink={false} still t={t} shadow={false} />
              <Eyelash x={lx} y={ly} s={1.2} rot={-10 + Math.sin(p * 9) * 20} glow={1} />
            </BerlinStudy>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 26 · "SO…" (loop: si torna al primo fotogramma) */
export const LoopScene: React.FC<{t: number}> = ({t}) => <OpenScene t={t - TOTAL} id="loop" />;

export {LightBeam, NightOffice, Dust, fbm};
