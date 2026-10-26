import React from 'react';
import {AbsoluteFill, getInputProps, staticFile, useCurrentFrame} from 'remotion';
import '../../lib/fonts';
import {Emu} from '../../lib/Emu';
import {OUT} from '../../lib/Character';
import {clamp, mix, rand, ramp, useT} from '../../lib/kit';
import {Captions} from './Captions';
import {C, PUNCHES, S, SHAKES} from './cues';
import {ArmyScene, BinoScene, BirdsScene, FarmScene, KitScene, LostScene, OpenScene, PovScene} from './Scenes1';
import {CartoonScene, JammedScene, OutranScene, RangeScene, SplitScene, ThousandScene, TruckScene, AmbushScene} from './Scenes2';
import {LeaderScene, LoopScene, MeredithScene, NeverScene, ObserversScene, OrnithScene, RanScene, TanksScene, UnitsScene, WinScene} from './Scenes3';
import {HerdScene} from './Scenes3D';
import {Soundtrack} from './Soundtrack';
import {EDIT, InType} from './transitions';

/* =====================================================================
 * SHORT "THE EMU WAR" (1080×1920, 30 fps) – Australia, 1932: l'esercito contro gli emù… e vincono gli emù.
 * Base 2.5D (scenografie dipinte con parallasse) con l'attenzione sulla QUALITÀ dell'animazione (richiesta dell'utente):
 * emù con corsa e camminata vere, peso negli oggetti che cadono, anticipazioni e assestamenti, grano che si piega.
 * Un momento in 3D vero: la gru sulla mandria di 20.000 emù.
 * Transizioni nuove nate dagli oggetti dello script: l'emù che passa davanti alla camera (emu), la nuvola di polvere rossa
 * (dust), le spighe in primo piano (wheat), il binocolo (bino), l'iris da cartone animato d'epoca (iris).
 * Loop: l'ultima inquadratura torna esattamente al primo fotogramma.
 * ===================================================================== */

const RENDER: Record<keyof typeof S, (t: number) => React.ReactNode> = {
  open: (t) => <OpenScene t={t} />,
  birds: (t) => <BirdsScene t={t} />,
  lost: (t) => <LostScene t={t} />,
  herd: (t) => <HerdScene t={t} />,
  farm: (t) => <FarmScene t={t} />,
  army: (t) => <ArmyScene t={t} />,
  kit: (t) => <KitScene t={t} />,
  bino: (t) => <BinoScene t={t} />,
  pov: (t) => <PovScene t={t} />,
  split: (t) => <SplitScene t={t} />,
  range: (t) => <RangeScene t={t} />,
  ambush: (t) => <AmbushScene t={t} />,
  thousand: (t) => <ThousandScene t={t} />,
  jammed: (t) => <JammedScene t={t} />,
  truck: (t) => <TruckScene t={t} />,
  outran: (t) => <OutranScene t={t} />,
  cartoon: (t) => <CartoonScene t={t} />,
  observers: (t) => <ObserversScene t={t} />,
  leader: (t) => <LeaderScene t={t} />,
  ornith: (t) => <OrnithScene t={t} />,
  units: (t) => <UnitsScene t={t} />,
  never: (t) => <NeverScene t={t} />,
  meredith: (t) => <MeredithScene t={t} />,
  tanks: (t) => <TanksScene t={t} />,
  win: (t) => <WinScene t={t} />,
  ran: (t) => <RanScene t={t} />,
  loop: (t) => <LoopScene t={t} />,
};

type Seg = {start: number; render: (t: number) => React.ReactNode; in: {type: InType; d: number}};
export const SEGS: Seg[] = EDIT.map((e) => ({start: S[e.key], render: RENDER[e.key], in: {type: e.type, d: e.d}}));

const Layer: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => <AbsoluteFill style={style}>{children}</AbsoluteFill>;

/** Emù gigante che attraversa l'inquadratura di corsa, vicinissimo alla camera (la transizione "emu"). */
const EmuWipe: React.FC<{q: number; t: number}> = ({q, t}) => {
  const x = mix(-1500, 2300, q);
  const r = rand(Math.floor(t * 30) * 7 + 1);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <g transform={`translate(${x} 2650) scale(4.2)`} style={{filter: 'blur(3px)'}}>
        <Emu t={t} gait="run" phase={t * 3.2} expr="happy" shadow={false} seed={77} />
      </g>
      {/* piume che volano dietro */}
      {Array.from({length: 14}, (_, i) => {
        const u = q - i * 0.035;
        if (u < 0 || u > 1) return null;
        const fx = mix(-1500, 2300, u) - 700 - i * 30;
        const fy = 300 + ((i * 263) % 1300) + Math.sin(t * 9 + i) * 40;
        return <path key={i} d={`M ${fx} ${fy} q 30 -20 60 0 q -30 14 -60 0 Z`} fill="#6c533e" stroke={OUT} strokeWidth={4} transform={`rotate(${i * 47 + t * 300} ${fx + 30} ${fy})`} opacity={0.9 * (0.6 + r() * 0.4)} />;
      })}
    </svg>
  );
};

/** Nuvola di polvere rossa che attraversa lo schermo (la transizione "dust"). */
const DustWipe: React.FC<{q: number}> = ({q}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    {Array.from({length: 26}, (_, i) => {
      const r = rand(i * 31 + 5);
      const lag = r() * 0.25;
      const u = clamp((q - lag) / 0.75);
      const cx = mix(-700, 1800, u) + r() * 300;
      const cy = 100 + r() * 1800;
      const rad = 260 + r() * 260;
      return <circle key={i} cx={cx} cy={cy} r={rad * (0.6 + Math.sin(Math.PI * u) * 0.6)} fill={i % 3 ? '#c98a5a' : '#b8703f'} opacity={Math.sin(Math.PI * u) * 0.95} />;
    })}
  </svg>
);

/** Spighe di grano enormi in primo piano che spazzano l'inquadratura da destra a sinistra (la transizione "wheat"). */
const WheatWipe: React.FC<{q: number; t: number}> = ({q, t}) => {
  const off = mix(1300, -2600, q);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {Array.from({length: 40}, (_, i) => {
        const r = rand(i * 17 + 3);
        const x = off + i * 62 + r() * 30;
        const lean = -12 + r() * 10 + Math.sin(t * 3 + i) * 3;
        const h = 1500 + r() * 700;
        const a = (lean * Math.PI) / 180;
        const tx = x + Math.sin(a) * h;
        const ty = 2050 - Math.cos(a) * h;
        return (
          <g key={i}>
            <path d={`M ${x} 2050 Q ${x + Math.sin(a) * h * 0.4} ${2050 - h * 0.5} ${tx} ${ty}`} stroke={OUT} strokeWidth={34} fill="none" />
            <path d={`M ${x} 2050 Q ${x + Math.sin(a) * h * 0.4} ${2050 - h * 0.5} ${tx} ${ty}`} stroke={i % 2 ? '#c99a3e' : '#b8862e'} strokeWidth={24} fill="none" />
            {[0, 1, 2, 3, 4, 5].map((g) => {
              const u = g / 6;
              const cx = tx + Math.sin(a) * 330 * u;
              const cy = ty - Math.cos(a) * 330 * u;
              const col = i % 2 ? '#f1c25a' : '#e3ad44';
              return (
                <g key={g}>
                  <ellipse cx={cx - 34} cy={cy} rx={34} ry={56} fill={col} stroke="#b9852e" strokeWidth={5} transform={`rotate(${lean - 28} ${cx - 34} ${cy})`} />
                  <ellipse cx={cx + 34} cy={cy} rx={34} ry={56} fill={col} stroke="#b9852e" strokeWidth={5} transform={`rotate(${lean + 28} ${cx + 34} ${cy})`} />
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
};

const binoPath = (k: number) => {
  const r = 330 * k;
  const c = (cx: number) => `M ${cx - r} 860 a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0 Z`;
  return `${c(330)} ${c(750)}`;
};

const Edit: React.FC<{t: number}> = ({t}) => {
  let k = 0;
  for (let i = 0; i < SEGS.length; i++) if (t >= SEGS[i].start) k = i;
  const cur = SEGS[k];
  const next = SEGS[k + 1];
  const out: React.ReactNode[] = [<Layer key={`s${k}`}>{cur.render(t)}</Layer>];
  const tr = (() => {
    if (next && next.in.d > 0 && t >= next.start - next.in.d / 2) return {a: cur, b: next, s: next.start, d: next.in.d, type: next.in.type, prevK: k};
    if (cur.in.d > 0 && t < cur.start + cur.in.d / 2 && k > 0) return {a: SEGS[k - 1], b: cur, s: cur.start, d: cur.in.d, type: cur.in.type, prevK: k - 1};
    return null;
  })();
  if (!tr) return <>{out}</>;
  const {a, b, s, d, type} = tr;
  const q = ramp(t, s - d / 2, s + d / 2, 'power2.inOut');
  const ql = clamp((t - (s - d / 2)) / d);
  const A = <Layer key={`a${tr.prevK}`}>{a.render(t)}</Layer>;
  const B = (style?: React.CSSProperties) => <Layer key={`b${tr.prevK}`} style={style}>{b.render(t)}</Layer>;
  const blur = Math.sin(q * Math.PI) * 30;
  switch (type) {
    case 'dissolve':
      return <>{[A, B({opacity: q})]}</>;
    case 'flash':
      return (
        <>
          {q < 0.5 ? A : B()}
          <AbsoluteFill style={{background: '#fff4dc', opacity: Math.sin(q * Math.PI) * 0.95}} />
        </>
      );
    case 'whip':
    case 'whipUp': {
      const ax = type === 'whip' ? 'X' : 'Y';
      const dist = type === 'whip' ? 1080 : 1920;
      return (
        <>
          <Layer key="wa" style={{transform: `translate${ax}(${-q * dist}px)`, filter: `blur(${blur}px)`}}>{a.render(t)}</Layer>
          <Layer key="wb" style={{transform: `translate${ax}(${(1 - q) * dist}px)`, filter: `blur(${blur}px)`}}>{b.render(t)}</Layer>
        </>
      );
    }
    case 'emu':
      return (
        <>
          {ql < 0.5 ? A : B()}
          <EmuWipe q={ql} t={t} />
        </>
      );
    case 'dust':
      return (
        <>
          {ql < 0.5 ? A : B()}
          <DustWipe q={ql} />
        </>
      );
    case 'wheat':
      return (
        <>
          {ql < 0.5 ? A : B()}
          <WheatWipe q={ql} t={t} />
        </>
      );
    case 'bino':
      return (
        <>
          <Layer key="ba" style={{filter: `brightness(${1 - ql * 0.7})`}}>{a.render(t)}</Layer>
          <AbsoluteFill style={{background: '#050302', opacity: ql}} />
          {B({clipPath: `path('${binoPath(0.05 + Math.pow(ql, 1.6) * 1.0)}')`})}
        </>
      );
    case 'iris': {
      // iris da cartone d'epoca: si chiude su un punto (sfondo nero), poi si riapre sulla scena nuova
      const r = ql < 0.5 ? mix(1300, 0, ramp(ql, 0, 0.5, 'power2.in')) : mix(0, 1300, ramp(ql, 0.5, 1, 'power2.out'));
      const cx = ql < 0.5 ? 620 : 540;
      const cy = ql < 0.5 ? 700 : 860;
      return (
        <>
          <AbsoluteFill style={{background: '#000'}} />
          {ql < 0.5 ? <Layer key="ia" style={{clipPath: `circle(${r}px at ${cx}px ${cy}px)`}}>{a.render(t)}</Layer> : B({clipPath: `circle(${r}px at ${cx}px ${cy}px)`})}
        </>
      );
    }
    default:
      return <>{q < 0.5 ? A : B()}</>;
  }
};

/** Punch di camera (zoom 3.5%) + scossa sulle parole chiave e sugli impatti. */
const usePunch = (t: number) => {
  let scale = 1;
  let dx = 0;
  let dy = 0;
  const kick = (at: number, amp: number, zoom: number) => {
    if (t < at - 0.04 || t > at + 0.6) return;
    const e = t < at ? ramp(t, at - 0.04, at) : Math.exp(-(t - at) * 7);
    scale += zoom * e;
    const r1 = rand(Math.floor(t * 30) * 13 + Math.floor(at * 100))();
    const r2 = rand(Math.floor(t * 30) * 29 + Math.floor(at * 100))();
    dx += (r1 - 0.5) * 2 * amp * e;
    dy += (r2 - 0.5) * 2 * amp * e;
  };
  PUNCHES.forEach((p) => kick(p, 7, 0.035));
  SHAKES.forEach((p) => kick(p, 24, 0.05));
  return {transform: `translate(${dx}px, ${dy}px) scale(${scale})`};
};

/** Fotogramma d'impatto (2 fotogrammi ad alto contrasto) sui colpi forti. */
const impactFilter = (t: number) => {
  for (const at of SHAKES) if (t >= at && t < at + 0.067) return 'contrast(1.9) saturate(0.4) brightness(1.2)';
  return undefined;
};

/** Pellicola: grana leggera, vignettatura calda, micro-flicker. */
const FilmFX: React.FC = () => {
  const frame = useCurrentFrame();
  const r = rand(frame * 7919 + 13);
  const ox = Math.floor(r() * 512);
  const oy = Math.floor(r() * 512);
  const flick = (r() - 0.5) * 0.03;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{backgroundImage: `url(${staticFile('assets/fx/grain.png')})`, backgroundPosition: `${ox}px ${oy}px`, mixBlendMode: 'overlay', opacity: 0.18}} />
      <AbsoluteFill style={{background: `rgba(255,220,170,${Math.max(0, flick)})`}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 64% at 50% 44%, transparent 58%, rgba(30,10,0,0.55) 100%)'}} />
    </AbsoluteFill>
  );
};

export const EmuWar: React.FC = () => {
  const t = useT();
  const punch = usePunch(t);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{...punch, transformOrigin: '50% 42%', filter: impactFilter(t)}}>
        <Edit t={t} />
      </AbsoluteFill>
      <FilmFX />
      <Captions />
      {!getInputProps().stills && <Soundtrack />}
    </AbsoluteFill>
  );
};

export {C};
