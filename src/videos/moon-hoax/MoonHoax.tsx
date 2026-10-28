import React from 'react';
import {AbsoluteFill, getInputProps, staticFile, useCurrentFrame} from 'remotion';
import '../../lib/fonts';
import {OUT} from '../../lib/Character';
import {fbm} from '../../lib/fx';
import {clamp, mix, rand, ramp, useT} from '../../lib/kit';
import {ManBat} from '../../lib/MoonFolk';
import {Captions} from './Captions';
import {C, PUNCHES, S, SHAKES, TOTAL} from './cues';
import {CrowdScene, HerschelScene, OpenScene, PointScene, ReportScene, YearScene} from './Scenes1';
import {BeaversScene, FightScene, ManBatsScene, PoeIdeaScene, PoeScene, UnicornsScene} from './Scenes2';
import {CapeScene, CrazyScene, EndedScene, FireScene, LensScene, LunacyScene, RealScene, RememberScene, SunMoonScene} from './Scenes3';
import {TempleScene} from './Scenes3D';
import {Soundtrack} from './Soundtrack';
import {EDIT, InType} from './transitions';

/* =====================================================================
 * SHORT "THE GREAT MOON HOAX" (1080×1920, 30 fps) – New York, 1835: il "Sun" racconta di uomini-pipistrello sulla Luna.
 * Base 2.5D con l'attenzione sulla QUALITÀ dell'animazione: uomo-pipistrello con il battito d'ali a pose chiave
 * (follow-through delle dita, corpo che sale dopo il colpo, gambe che penzolano), unicorni che saltellano come capre,
 * castoro col ciclo del passo a piedi piantati, peso negli oggetti (pagine che cadono e si assestano, la copia strappata).
 * Un momento in 3D vero: l'orbita attorno al tempio di zaffiro con gli uomini-pipistrello che volano.
 * Transizioni nuove nate dagli oggetti dello script: la pressa da stampa (press), la prima pagina che gira (spin),
 * l'oculare del telescopio (iris), l'uomo-pipistrello davanti alla camera (bat), la carta che brucia (burn),
 * dentro l'illustrazione del giornale (paper, il loop).
 * Loop: l'ultima inquadratura è l'apertura con t − durata, quindi l'ultimo fotogramma coincide col primo.
 * ===================================================================== */

const RENDER: Record<keyof typeof S, (t: number) => React.ReactNode> = {
  open: (t) => <OpenScene t={t} />,
  crowd: (t) => <CrowdScene t={t} />,
  year: (t) => <YearScene t={t} />,
  herschel: (t) => <HerschelScene t={t} />,
  point: (t) => <PointScene t={t} />,
  report: (t) => <ReportScene t={t} />,
  unicorns: (t) => <UnicornsScene t={t} />,
  beavers: (t) => <BeaversScene t={t} />,
  manbats: (t) => <ManBatsScene t={t} />,
  temple: (t) => <TempleScene t={t} />,
  fight: (t) => <FightScene t={t} />,
  poe: (t) => <PoeScene t={t} />,
  poeIdea: (t) => <PoeIdeaScene t={t} />,
  crazy: (t) => <CrazyScene t={t} />,
  real: (t) => <RealScene t={t} />,
  cape: (t) => <CapeScene t={t} />,
  ended: (t) => <EndedScene t={t} />,
  lens: (t) => <LensScene t={t} />,
  fire: (t) => <FireScene t={t} />,
  sunmoon: (t) => <SunMoonScene t={t} />,
  lunacy: (t) => <LunacyScene t={t} />,
  remember: (t) => <RememberScene t={t} />,
  loop: (t) => <OpenScene t={t - TOTAL} />,
};

type Seg = {start: number; render: (t: number) => React.ReactNode; in: {type: InType; d: number}};
export const SEGS: Seg[] = EDIT.map((e) => ({start: S[e.key], render: RENDER[e.key], in: {type: e.type, d: e.d}}));

const Layer: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => <AbsoluteFill style={style}>{children}</AbsoluteFill>;

/** Il piano di ghisa della pressa che cala sullo schermo (transizione "press"). y = bordo inferiore del piano. */
const PressPlate: React.FC<{y: number}> = ({y}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    <g transform={`translate(0 ${y - 1980})`}>
      <rect x={-20} y={0} width={1120} height={1980} fill="#2c2a30" />
      <rect x={-20} y={1880} width={1120} height={100} fill="#3a3840" stroke={OUT} strokeWidth={10} />
      <rect x={-20} y={1890} width={1120} height={18} fill="#6a6670" opacity={0.6} />
      {Array.from({length: 7}, (_, i) => <circle key={i} cx={80 + i * 155} cy={1930} r={16} fill="#5a5660" stroke={OUT} strokeWidth={5} />)}
      <rect x={490} y={0} width={100} height={1880} fill="#8a8690" stroke={OUT} strokeWidth={8} />
      <path d="M 40 300 L 1040 300 M 40 900 L 1040 900 M 40 1500 L 1040 1500" stroke="#3e3c44" strokeWidth={30} />
    </g>
  </svg>
);

/** Bordo organico del buco che si allarga (transizione "burn"). */
const burnPath = (r: number, cx: number, cy: number, t: number, seed = 3) => {
  let d = '';
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const rr = r * (1 + fbm(i * 0.5 + t * 0.4, seed) * 0.32 + Math.sin(i * 1.7) * 0.04);
    d += `${i ? 'L' : 'M'} ${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)} `;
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
    case 'press': {
      // il piano cala veloce (con un piccolo rimbalzo), resta giù un attimo, poi si rialza sulla pagina nuova
      const down = ramp(ql, 0, 0.42, 'power3.in');
      const bounce = ql > 0.42 && ql < 0.55 ? Math.sin(((ql - 0.42) / 0.13) * Math.PI) * 26 : 0;
      const up = ramp(ql, 0.55, 1, 'power2.in');
      const y = ql < 0.55 ? mix(0, 1990, down) - bounce : mix(1990, -60, up);
      return (
        <>
          {ql < 0.5 ? A : B({filter: `contrast(${1 + (1 - up) * 0.3}) brightness(${0.9 + up * 0.1})`})}
          <PressPlate y={y} />
        </>
      );
    }
    case 'spin': {
      // la prima pagina gira verso la camera: dentro c'è già l'inquadratura nuova
      const sc = mix(0.04, 1.32, ramp(ql, 0, 1, 'power2.out'));
      const rot = mix(-900, 0, ramp(ql, 0, 1, 'power3.out'));
      return (
        <>
          {A}
          <AbsoluteFill style={{background: '#000', opacity: 0.35 * ql}} />
          <Layer key={`b${tr.prevK}`} style={{transform: `scale(${sc}) rotate(${rot}deg)`, boxShadow: '0 30px 80px rgba(0,0,0,0.6)', outline: '46px solid #f2e6c8', filter: `blur(${(1 - ql) * 6}px)`}}>
            {b.render(t)}
          </Layer>
        </>
      );
    }
    case 'iris': {
      // l'oculare del telescopio si chiude sulla scena vecchia e si riapre sulla Luna
      const close = ramp(ql, 0, 0.48, 'power3.in');
      const open = ramp(ql, 0.52, 1, 'power2.out');
      const r = ql < 0.5 ? mix(1250, 0, close) : mix(0, 1250, open);
      return (
        <>
          <AbsoluteFill style={{background: '#08060c'}} />
          {ql < 0.5 ? (
            <Layer key={`a${tr.prevK}`} style={{clipPath: `circle(${r}px at 540px 900px)`}}>{a.render(t)}</Layer>
          ) : (
            B({clipPath: `circle(${r}px at 540px 900px)`})
          )}
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            <circle cx={540} cy={900} r={r + 10} fill="none" stroke="#a87a2a" strokeWidth={26} />
            <circle cx={540} cy={900} r={r + 24} fill="none" stroke={OUT} strokeWidth={8} />
          </svg>
        </>
      );
    }
    case 'bat': {
      // un uomo-pipistrello gigante attraversa la camera: le ali coprono lo schermo a metà transizione
      const x = mix(-1100, 2200, ramp(ql, 0, 1, 'power1.inOut'));
      const y = mix(2300, 600, ql);
      return (
        <>
          {ql < 0.5 ? A : B()}
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            <g transform={`translate(${x} ${y}) scale(4.2) rotate(-24)`} style={{filter: 'blur(2px)'}}>
              <ManBat t={t} flap={t * 3.2} expr="happy" seed={9} />
            </g>
          </svg>
        </>
      );
    }
    case 'burn': {
      // la carta prende fuoco da un punto: bordo arancio incandescente, anello bruciato, braci
      const kk = ramp(ql, 0, 1, 'power2.in');
      const r = mix(5, 1900, kk);
      const cx = 420;
      const cy = 1350;
      const hole = burnPath(r, cx, cy, t);
      return (
        <>
          {A}
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            <path d={burnPath(r * 1.12 + 40, cx, cy, t, 5)} fill="#3a1e10" opacity={0.85} />
            <path d={burnPath(r * 1.04 + 16, cx, cy, t, 4)} fill="#c8501e" />
            <path d={burnPath(r + 6, cx, cy, t, 3)} fill="#ffb54a" />
          </svg>
          {B({clipPath: `path('${hole}')`})}
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            {Array.from({length: 16}, (_, i) => {
              const rr = rand(i * 17 + 5);
              const a = rr() * Math.PI * 2;
              const dd = r * (1.05 + rr() * 0.2);
              const up = ((t * 1.5 + rr()) % 1) * 120;
              return <circle key={i} cx={cx + Math.cos(a) * dd} cy={cy + Math.sin(a) * dd - up} r={4 + rr() * 6} fill="#ffcf5a" opacity={(1 - kk) * 0.9} />;
            })}
          </svg>
        </>
      );
    }
    case 'paper': {
      // si entra nell'illustrazione della prima pagina: la scena vecchia si ingrandisce e lascia il posto al loop
      const z = mix(1, 3.2, ramp(ql, 0, 1, 'power2.in'));
      return (
        <>
          <Layer key={`a${tr.prevK}`} style={{transform: `scale(${z})`, transformOrigin: '50% 40%', filter: `blur(${Math.sin(ql * Math.PI) * 6}px)`}}>{a.render(t)}</Layer>
          {B({opacity: ramp(ql, 0.35, 0.85)})}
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

/** Pellicola: grana leggera, vignettatura, micro-flicker. */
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
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 64% at 50% 44%, transparent 58%, rgba(20,8,10,0.55) 100%)'}} />
    </AbsoluteFill>
  );
};

export const MoonHoax: React.FC = () => {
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
