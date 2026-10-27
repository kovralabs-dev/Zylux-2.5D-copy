import React from 'react';
import {AbsoluteFill, getInputProps, staticFile, useCurrentFrame} from 'remotion';
import '../../lib/fonts';
import {Bicorne} from '../../lib/CastWW2';
import {OUT} from '../../lib/Character';
import {fbm} from '../../lib/fx';
import {clamp, mix, rand, ramp, useT} from '../../lib/kit';
import {Rabbit} from '../../lib/Rabbit';
import {Captions} from './Captions';
import {C, PUNCHES, S, SHAKES, TOTAL} from './cues';
import {BerthierScene, IdeaScene, OpenScene, PosterScene, RussiaScene, YearScene} from './Scenes1';
import {ChargeScene, DinnerScene, DoorsScene, FarmScene, GunScene, HungryScene, StareScene, TwistScene, WildScene} from './Scenes2';
import {ArmyScene, CarriageScene, EarsScene, FlankScene, HairScene, MemoirScene, NothingScene, PaintingScene, WaterlooScene, WhipsScene} from './Scenes3';
import {CagesScene} from './Scenes3D';
import {Soundtrack} from './Soundtrack';
import {EDIT, InType} from './transitions';

/* =====================================================================
 * SHORT "NAPOLEON AND THE BUNNIES" (1080×1920, 30 fps) – 1807: la caccia ai conigli di Berthier finisce con Napoleone in fuga.
 * Base 2.5D (scenografie dipinte con parallasse) con l'attenzione sulla QUALITÀ dell'animazione: conigli con un salto vero a
 * pose chiave (piedi piantati, orecchie in ritardo), peso negli oggetti, anticipazioni e assestamenti, erba che si piega.
 * Un momento in 3D vero: la gru sull'anello di gabbie attorno al prato.
 * Transizioni nuove nate dagli oggetti dello script: il tricolore (flag), il bicorno da cui salta fuori un coniglio (hat),
 * la porta della gabbia (cage), la tana (burrow), la macchia d'inchiostro delle memorie (ink).
 * Loop: l'ultima inquadratura è l'apertura con t − durata, quindi l'ultimo fotogramma coincide col primo.
 * ===================================================================== */

const RENDER: Record<keyof typeof S, (t: number) => React.ReactNode> = {
  open: (t) => <OpenScene t={t} />,
  year: (t) => <YearScene t={t} />,
  russia: (t) => <RussiaScene t={t} />,
  berthier: (t) => <BerthierScene t={t} />,
  idea: (t) => <IdeaScene t={t} />,
  poster: (t) => <PosterScene t={t} />,
  cages: (t) => <CagesScene t={t} />,
  gun: (t) => <GunScene t={t} />,
  doors: (t) => <DoorsScene t={t} />,
  stare: (t) => <StareScene t={t} />,
  charge: (t) => <ChargeScene t={t} />,
  twist: (t) => <TwistScene t={t} />,
  wild: (t) => <WildScene t={t} />,
  farm: (t) => <FarmScene t={t} />,
  hungry: (t) => <HungryScene t={t} />,
  dinner: (t) => <DinnerScene t={t} />,
  whips: (t) => <WhipsScene t={t} />,
  nothing: (t) => <NothingScene t={t} />,
  memoir: (t) => <MemoirScene t={t} />,
  flank: (t) => <FlankScene t={t} />,
  army: (t) => <ArmyScene t={t} />,
  painting: (t) => <PaintingScene t={t} />,
  carriage: (t) => <CarriageScene t={t} />,
  waterloo: (t) => <WaterlooScene t={t} />,
  hair: (t) => <HairScene t={t} />,
  ears: (t) => <EarsScene t={t} />,
  loop: (t) => <OpenScene t={t - TOTAL} />,
};

type Seg = {start: number; render: (t: number) => React.ReactNode; in: {type: InType; d: number}};
export const SEGS: Seg[] = EDIT.map((e) => ({start: S[e.key], render: RENDER[e.key], in: {type: e.type, d: e.d}}));

const Layer: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => <AbsoluteFill style={style}>{children}</AbsoluteFill>;

/** Il tricolore gigante che sventola attraversando lo schermo da sinistra a destra (transizione "flag"). */
const FlagWipe: React.FC<{q: number; t: number}> = ({q, t}) => {
  const x0 = mix(-2500, 1250, q);
  const bandW = 760;
  const edge = (x: number) => {
    let d = `M ${x + Math.sin(t * 7) * 30} -60`;
    for (let y = -60; y <= 1980; y += 60) d += ` L ${x + Math.sin(y / 260 + t * 7 + x * 0.003) * 46} ${y}`;
    return d;
  };
  const band = (i: number, c: string) => {
    const a = x0 + i * bandW;
    const b = a + bandW + 4;
    const left = edge(a);
    const right = edge(b).replace('M', 'L').split(' L ').reverse().join(' L ');
    return <path key={i} d={`${left} L ${right.startsWith('L') ? right.slice(1) : right} Z`} fill={c} />;
  };
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {band(0, '#2d4f9a')}
      {band(1, '#fbf6ea')}
      {band(2, '#c0392b')}
      {/* pieghe d'ombra che corrono sulla stoffa */}
      {Array.from({length: 9}, (_, i) => (
        <path key={i} d={edge(x0 + i * 260 + 120)} stroke="#000" strokeWidth={70} opacity={0.1 + 0.06 * Math.sin(t * 7 + i)} fill="none" />
      ))}
      <path d={edge(x0 + 3 * bandW + 4)} stroke={OUT} strokeWidth={14} fill="none" />
      <path d={edge(x0)} stroke={OUT} strokeWidth={14} fill="none" />
    </svg>
  );
};

/** Il bicorno gigante cala sulla camera, poi si alza e "tira fuori" un coniglio (transizione "hat"). */
const HatWipe: React.FC<{q: number; t: number}> = ({q, t}) => {
  const down = ramp(q, 0, 0.45, 'power3.in');
  const upk = ramp(q, 0.55, 1, 'power2.in');
  const y = q < 0.5 ? mix(-1600, 1250, down) : mix(1250, -2600, upk);
  const rot = q < 0.5 ? mix(-14, 0, down) : upk * 12;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <rect width={1080} height={1920} fill="#0c0a0e" opacity={Math.sin(clamp(q) * Math.PI) > 0.92 ? 1 : 0} />
      <g transform={`translate(540 ${y}) rotate(${rot}) scale(7.5)`}>
        {q > 0.5 && (
          <g transform="translate(0 -70) scale(0.42)">
            <Rabbit t={t} view="front" expr="happy" fur="white" seed={7} shadow={false} earPerk={1} />
          </g>
        )}
        <g transform="translate(0 120)">
          <Bicorne />
        </g>
        <rect x={-300} y={-1600} width={600} height={1560} fill="#141318" />
      </g>
    </svg>
  );
};

/** La porta a listelli di una gabbia gigante (transizione "cage"). */
const CageDoor: React.FC = () => (
  <svg width={1080} height={1920}>
    <rect x={0} y={0} width={1080} height={1920} fill="none" stroke="#7d5432" strokeWidth={90} />
    <rect x={0} y={0} width={1080} height={1920} fill="none" stroke={OUT} strokeWidth={14} />
    {Array.from({length: 6}, (_, i) => (
      <g key={i}>
        <rect x={60 + i * 180} y={40} width={70} height={1840} fill="#c08c58" stroke={OUT} strokeWidth={10} />
        <path d={`M ${80 + i * 180} 60 L ${80 + i * 180} 1860`} stroke="#e0b07a" strokeWidth={8} opacity={0.6} />
      </g>
    ))}
    {[560, 1260].map((y) => (
      <g key={y}>
        <rect x={20} y={y} width={1040} height={80} fill="#a8774a" stroke={OUT} strokeWidth={10} />
        {[100, 540, 980].map((x) => <circle key={x} cx={x} cy={y + 40} r={12} fill="#4a4448" stroke={OUT} strokeWidth={4} />)}
      </g>
    ))}
    <rect x={470} y={880} width={140} height={90} rx={12} fill="#6a6670" stroke={OUT} strokeWidth={10} />
  </svg>
);

/** Bordo di terra della tana (anello irregolare con radici). */
const burrowPath = (r: number, cx: number, cy: number, seed: number) => {
  let d = '';
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const rr = r * (1 + fbm(i * 0.4, seed) * 0.12);
    d += `${i ? 'L' : 'M'} ${cx + Math.cos(a) * rr * 1.05} ${cy + Math.sin(a) * rr * 0.85} `;
  }
  return d + 'Z';
};

/** Macchia d'inchiostro organica che si allarga (transizione "ink"). */
const inkPath = (r: number, cx: number, cy: number, t: number) => {
  let d = '';
  for (let i = 0; i <= 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    const rr = r * (1 + fbm(i * 0.55 + t * 0.6, 11) * 0.28 + Math.sin(i * 2.7) * 0.05);
    d += `${i ? 'L' : 'M'} ${cx + Math.cos(a) * rr} ${cy + Math.sin(a) * rr} `;
  }
  return d + 'Z';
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
    case 'flag':
      return (
        <>
          {ql < 0.5 ? A : B()}
          <FlagWipe q={ql} t={t} />
        </>
      );
    case 'hat':
      return (
        <>
          {ql < 0.5 ? A : B()}
          <HatWipe q={ql} t={t} />
        </>
      );
    case 'cage': {
      // la porta scende dall'alto davanti alla scena vecchia, poi (con la scena nuova dietro) si sgancia e cade in avanti
      const drop = ramp(ql, 0, 0.42, 'bounce.out');
      const fall = ramp(ql, 0.55, 1, 'power2.in');
      return (
        <>
          {ql < 0.5 ? A : B()}
          <div style={{position: 'absolute', inset: 0, perspective: 1600, perspectiveOrigin: '50% 100%'}}>
            <div style={{position: 'absolute', inset: 0, transformOrigin: '50% 100%', transform: `translateY(${(1 - drop) * -1920}px) rotateX(${-fall * 92}deg)`, filter: `brightness(${1 - fall * 0.4})`}}>
              <CageDoor />
            </div>
          </div>
        </>
      );
    }
    case 'burrow': {
      // si entra nella tana (il buco nero si allarga sulla scena vecchia), si esce nel ricordo (cerchio che si apre)
      const inK = ramp(ql, 0, 0.5, 'power2.in');
      const outK = ramp(ql, 0.5, 1, 'power2.out');
      const cx = 540;
      const cy = 1150;
      if (ql < 0.5) {
        const r = mix(20, 1500, inK);
        return (
          <>
            {A}
            <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
              <path d={burrowPath(r * 1.12, cx, cy, 3)} fill="#6a4a2a" />
              <path d={burrowPath(r, cx, cy, 5)} fill="#0e0905" />
              {Array.from({length: 7}, (_, i) => {
                const a = (i / 7) * Math.PI * 2 + 0.3;
                return <path key={i} d={`M ${cx + Math.cos(a) * r} ${cy + Math.sin(a) * r * 0.85} q ${Math.cos(a + 1) * 40} ${Math.sin(a + 1) * 40} ${Math.cos(a) * -60} ${Math.sin(a) * -50}`} stroke="#8a6a44" strokeWidth={10} fill="none" strokeLinecap="round" />;
              })}
            </svg>
          </>
        );
      }
      const r = mix(30, 1500, outK);
      return (
        <>
          <AbsoluteFill style={{background: '#0e0905'}} />
          {B({clipPath: `path('${burrowPath(r, cx, 900, 7)}')`})}
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            <path d={burrowPath(r, cx, 900, 7)} fill="none" stroke="#6a4a2a" strokeWidth={40 * (1 - outK) + 6} />
            {Array.from({length: 14}, (_, i) => {
              const rr = rand(i * 7 + 1);
              const a = rr() * Math.PI * 2;
              const dd = r * (0.9 + outK * 0.6);
              return <circle key={i} cx={cx + Math.cos(a) * dd} cy={900 + Math.sin(a) * dd * 0.85} r={6 + rr() * 10} fill="#6a4a2a" opacity={1 - outK} />;
            })}
          </svg>
        </>
      );
    }
    case 'ink': {
      // la macchia parte dallo schizzo sulla pagina destra e dentro l'inchiostro compare la mappa della battaglia
      const k = ramp(ql, 0, 1, 'power2.in');
      const r = mix(10, 2000, k);
      const cx = 760;
      const cy = 1000;
      const p = inkPath(r, cx, cy, t);
      return (
        <>
          {A}
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            <path d={inkPath(r * 1.08 + 20, cx, cy, t + 1)} fill="#1c1a2e" opacity={0.85} />
            {Array.from({length: 10}, (_, i) => {
              const rr = rand(i * 11 + 3);
              const a = rr() * Math.PI * 2;
              const dd = r * (1.1 + rr() * 0.4);
              return <circle key={i} cx={cx + Math.cos(a) * dd} cy={cy + Math.sin(a) * dd} r={(8 + rr() * 22) * (0.4 + k)} fill="#1c1a2e" />;
            })}
          </svg>
          {B({clipPath: `path('${p}')`, opacity: clamp(k * 4)})}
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

export const NapoleonBunnies: React.FC = () => {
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
