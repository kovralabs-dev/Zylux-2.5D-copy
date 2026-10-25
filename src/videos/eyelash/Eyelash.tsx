import React from 'react';
import {AbsoluteFill, getInputProps, staticFile, useCurrentFrame} from 'remotion';
import '../../lib/fonts';
import {LightLeak} from '../../lib/fx';
import {clamp, mix, rand, ramp, useT} from '../../lib/kit';
import {keyholePath} from '../../lib/propsSpy';
import {Captions} from './Captions';
import {C, PUNCHES, S, SHAKES} from './cues';
import {ChainScene, DressScene, HitlerScene, LashScene, LondonScene, NavyScene, OpenScene, PlantScene, SpiesScene, YearScene} from './Scenes1';
import {
  BackScene, BerlinScene, DryScene, GoneScene, LoopScene, PerfectScene, PhotoScene, ReturnedScene, SlideScene, SoakScene, StareScene, StrangerScene, TelltaleScene, TrapScene,
} from './Scenes2';
import {BeachScene, FoldScene} from './Scenes3D';
import {Soundtrack} from './Soundtrack';
import {EDIT, InType} from './transitions';

/* =====================================================================
 * SHORT "THE EYELASH TRAP" (1080×1920, 30 fps) – Operation Mincemeat, la trappola della ciglia (1943).
 * Base 2.5D (scenografie dipinte, parallasse, camera a mano, mosso di camera) + 2 momenti in 3D vero:
 * la gru sulla spiaggia di Huelva e la lettera che si piega sopra la ciglia.
 * Transizioni nuove nate dagli oggetti dello script: la palpebra che sbatte (blink), il buco della serratura (keyhole),
 * l'increspatura dell'acqua (ripple), la fotografia che vola via (photo), il foglio che si piega (fold),
 * la luce calda del ricordo (leak), lo zoom nella macro (zoom).
 * Loop: l'ultima inquadratura torna esattamente al primo fotogramma.
 * ===================================================================== */

const RENDER: Record<keyof typeof S, (t: number) => React.ReactNode> = {
  open: (t) => <OpenScene t={t} />,
  lash: (t) => <LashScene t={t} />,
  year: (t) => <YearScene t={t} />,
  hitler: (t) => <HitlerScene t={t} />,
  dress: (t) => <DressScene t={t} />,
  chain: (t) => <ChainScene t={t} />,
  beach: (t) => <BeachScene t={t} />,
  spies: (t) => <SpiesScene t={t} />,
  navy: (t) => <NavyScene t={t} />,
  london: (t) => <LondonScene t={t} />,
  plant: (t) => <PlantScene t={t} />,
  fold: (t) => <FoldScene t={t} />,
  stranger: (t) => <StrangerScene t={t} />,
  slide: (t) => <SlideScene t={t} />,
  dry: (t) => <DryScene t={t} />,
  photo: (t) => <PhotoScene t={t} />,
  soak: (t) => <SoakScene t={t} />,
  back: (t) => <BackScene t={t} />,
  perfect: (t) => <PerfectScene t={t} />,
  returned: (t) => <ReturnedScene t={t} />,
  gone: (t) => <GoneScene t={t} />,
  telltale: (t) => <TelltaleScene t={t} />,
  trap: (t) => <TrapScene t={t} />,
  berlin: (t) => <BerlinScene t={t} />,
  stare: (t) => <StareScene t={t} />,
  loop: (t) => <LoopScene t={t} />,
};

type Seg = {start: number; render: (t: number) => React.ReactNode; in: {type: InType; d: number}};
export const SEGS: Seg[] = EDIT.map((e) => ({start: S[e.key], render: RENDER[e.key], in: {type: e.type, d: e.d}}));

const Layer: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => <AbsoluteFill style={style}>{children}</AbsoluteFill>;

/** Palpebre che si chiudono (q 0 → 1) con la frangia di ciglia sul bordo. */
const Lids: React.FC<{close: number}> = ({close}) => {
  const h = close * 990;
  const lashes = (y: number, dir: 1 | -1) =>
    Array.from({length: 26}, (_, i) => {
      const x = 20 + i * 41;
      const curve = Math.sin((i / 25) * Math.PI);
      const L = 40 + curve * 60;
      return <path key={i} d={`M ${x} ${y} q ${-8 + (i - 13) * 1.2} ${dir * L * 0.6} ${(i - 13) * 2.4} ${dir * L}`} fill="none" stroke="#0a0604" strokeWidth={7} strokeLinecap="round" />;
    });
  const sag = 140 * (1 - close);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <path d={`M 0 0 L 1080 0 L 1080 ${h} Q 540 ${h + sag} 0 ${h} Z`} fill="#1a0d08" />
      <path d={`M 0 ${h} Q 540 ${h + sag} 1080 ${h}`} fill="none" stroke="#3a2016" strokeWidth={10} />
      <g transform={`translate(0 ${sag * 0.5})`}>{lashes(h, 1)}</g>
      <path d={`M 0 1920 L 1080 1920 L 1080 ${1920 - h} Q 540 ${1920 - h - sag} 0 ${1920 - h} Z`} fill="#1a0d08" />
      <path d={`M 0 ${1920 - h} Q 540 ${1920 - h - sag} 1080 ${1920 - h}`} fill="none" stroke="#3a2016" strokeWidth={10} />
    </svg>
  );
};

/** Filtro di increspatura dell'acqua (per CSS filter: url(#rippleFx)). */
const RippleDefs: React.FC<{amp: number; t: number}> = ({amp, t}) => (
  <svg width={0} height={0} style={{position: 'absolute'}}>
    <defs>
      <filter id="rippleFx" x="0" y="0" width="100%" height="100%" filterUnits="userSpaceOnUse">
        <feTurbulence type="turbulence" baseFrequency="0.004 0.018" numOctaves={2} seed={Math.floor(t * 30) % 50} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={amp} xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </defs>
  </svg>
);

const Edit: React.FC<{t: number}> = ({t}) => {
  let k = 0;
  for (let i = 0; i < SEGS.length; i++) if (t >= SEGS[i].start) k = i;
  const cur = SEGS[k];
  const next = SEGS[k + 1];
  const out: React.ReactNode[] = [<Layer key={`s${k}`}>{cur.render(t)}</Layer>];
  // le transizioni sono centrate sul taglio: metà prima, metà dopo (quella dopo la gestisce il segmento corrente)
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
          <AbsoluteFill style={{background: '#fffaf0', opacity: Math.sin(q * Math.PI) * 0.95}} />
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
    case 'zoom':
      // si "entra" nell'immagine: la scena vecchia esplode verso la camera, la nuova arriva da lontano
      return (
        <>
          {q < 0.6 && <Layer key="za" style={{transform: `scale(${1 + q * 2.2})`, filter: `blur(${q * 26}px)`, opacity: 1 - ramp(q, 0.35, 0.6)}}>{a.render(t)}</Layer>}
          {B({transform: `scale(${mix(0.55, 1, q)})`, filter: `blur(${(1 - q) * 18}px)`, opacity: ramp(q, 0.2, 0.6)})}
          <AbsoluteFill style={{background: 'radial-gradient(circle, rgba(255,240,200,0.6) 0%, rgba(0,0,0,0) 60%)', opacity: Math.sin(q * Math.PI)}} />
        </>
      );
    case 'blink': {
      const close = ql < 0.5 ? ramp(ql, 0, 0.5, 'power2.in') : 1 - ramp(ql, 0.5, 1, 'power2.out');
      return (
        <>
          {ql < 0.5 ? A : B()}
          <Lids close={close} />
        </>
      );
    }
    case 'ripple': {
      const amp = Math.sin(q * Math.PI) * 140;
      return (
        <>
          <RippleDefs amp={amp} t={t} />
          <Layer key="ra" style={{filter: 'url(#rippleFx)'}}>{a.render(t)}</Layer>
          <Layer key="rb" style={{opacity: q, filter: 'url(#rippleFx)'}}>{b.render(t)}</Layer>
          <AbsoluteFill style={{background: '#7ac0e8', mixBlendMode: 'soft-light', opacity: Math.sin(q * Math.PI) * 0.8}} />
        </>
      );
    }
    case 'leak':
      return (
        <>
          {A}
          {B({opacity: q})}
          <AbsoluteFill style={{background: '#ffb060', mixBlendMode: 'screen', opacity: Math.sin(q * Math.PI) * 0.7}} />
          <LightLeak t={t} o={Math.sin(q * Math.PI)} seed={5} />
        </>
      );
    case 'keyhole': {
      const sc = 0.15 + Math.pow(ql, 2.4) * 14;
      return (
        <>
          <Layer key="ka" style={{filter: `brightness(${1 - ql * 0.6})`}}>{a.render(t)}</Layer>
          {B({clipPath: `path('${keyholePath(540, 860, sc)}')`})}
        </>
      );
    }
    case 'photo': {
      // il fotogramma diventa una stampa col bordo bianco e vola via ruotando, scoprendo la scena nuova
      const shrink = ramp(ql, 0, 0.35, 'power2.out');
      const fly = ramp(ql, 0.3, 1, 'power2.in');
      return (
        <>
          {B()}
          <AbsoluteFill
            style={{
              transform: `translate(${fly * 1500}px, ${-fly * 500}px) rotate(${shrink * -6 + fly * 40}deg) scale(${1 - shrink * 0.16})`,
              boxShadow: `0 0 0 ${shrink * 34}px #fbfaf6, 0 40px 80px rgba(0,0,0,${0.6 * shrink})`,
            }}
          >
            {a.render(t)}
            <AbsoluteFill style={{background: '#fff', opacity: Math.max(0, 1 - ql * 6) * 0.9}} />
          </AbsoluteFill>
        </>
      );
    }
    case 'fold': {
      // la metà superiore del fotogramma si piega sulla metà inferiore come un foglio, poi il foglio piegato cade via
      const f = ramp(ql, 0, 0.55, 'power2.inOut');
      const drop = ramp(ql, 0.5, 1, 'power2.in');
      return (
        <>
          {B()}
          <div style={{position: 'absolute', inset: 0, transform: `translateY(${drop * 2000}px) rotate(${drop * 8}deg)`}}>
            <div style={{position: 'absolute', inset: 0, clipPath: 'inset(50% 0 0 0)'}}>{a.render(t)}</div>
            <div style={{position: 'absolute', inset: 0, perspective: 2600, perspectiveOrigin: '50% 50%'}}>
              <div style={{position: 'absolute', inset: 0, transformOrigin: '50% 50%', transform: `rotateX(${-f * 180}deg)`, transformStyle: 'preserve-3d'}}>
                <div style={{position: 'absolute', inset: 0, clipPath: 'inset(0 0 50% 0)', backfaceVisibility: 'hidden'}}>{a.render(t)}</div>
                <div style={{position: 'absolute', inset: 0, clipPath: 'inset(0 0 50% 0)', transform: 'rotateX(180deg)', backfaceVisibility: 'hidden', background: 'linear-gradient(#efe4c8, #d9c79e)'}} />
              </div>
            </div>
          </div>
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
  for (const at of SHAKES) if (t >= at && t < at + 0.067) return 'contrast(2.2) saturate(0.2) brightness(1.25)';
  return undefined;
};

/** Pellicola: grana leggera, vignettatura, micro-flicker. */
const FilmFX: React.FC = () => {
  const frame = useCurrentFrame();
  const r = rand(frame * 7919 + 13);
  const ox = Math.floor(r() * 512);
  const oy = Math.floor(r() * 512);
  const flick = (r() - 0.5) * 0.03;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{backgroundImage: `url(${staticFile('assets/fx/grain.png')})`, backgroundPosition: `${ox}px ${oy}px`, mixBlendMode: 'overlay', opacity: 0.2}} />
      <AbsoluteFill style={{background: `rgba(255,220,170,${Math.max(0, flick)})`}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 78% 62% at 50% 44%, transparent 55%, rgba(8,4,0,0.6) 100%)'}} />
    </AbsoluteFill>
  );
};

export const Eyelash: React.FC = () => {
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
