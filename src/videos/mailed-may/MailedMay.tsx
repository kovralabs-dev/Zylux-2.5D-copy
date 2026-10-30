import React from 'react';
import {AbsoluteFill, getInputProps, staticFile, useCurrentFrame} from 'remotion';
import '../../lib/fonts';
import {clamp, mix, rand, ramp, useT} from '../../lib/kit';
import {Loco, RailCar, SteamPlume} from '../../lib/winter1914/outdoor';
import {Postmark3} from '../../lib/winter1914/paper';
import {Captions} from './Captions';
import {PUNCHES, S, SHAKES, TOTAL} from './cues';
import {MapScene, MayScene, OpenScene, TicketScene, YearScene} from './ShotsA';
import {LimitScene, LookScene, NothingScene, RulesScene, WeighScene} from './ShotsB';
import {BetterScene, ChicksScene, CoatScene, FormScene, PaperworkScene, StampsScene} from './ShotsC';
import {CousinScene, DoorScene, MailcarScene, TrainScene} from './ShotsD';
import {BanScene, PapersScene, SpecialScene, SpellScene} from './ShotsE';
import {Soundtrack} from './Soundtrack';
import {EDIT, InType} from './transitions';

/* =====================================================================
 * SHORT "MAILED MAY" v3 (1080×1920, 30 fps) – Idaho, 19 febbraio 1914: i genitori spediscono la figlia per posta.
 * Rifatto da zero dopo il feedback dell'utente: inverno (neve, luci calde nelle finestre), 25 inquadrature con una
 * gag visiva ciascuna, primi piani con espressioni forti, una sola luce calda per scena con cono e polvere,
 * strati corretti (nessuno attraversa gli oggetti). Transizioni nuove: neve, lampada, timbro, treno, giornale, zoom.
 * Loop: l'ultima inquadratura è l'apertura con t − durata, quindi l'ultimo fotogramma coincide col primo.
 * ===================================================================== */

const RENDER: Record<keyof typeof S, (t: number) => React.ReactNode> = {
  open: (t) => <OpenScene t={t} />,
  ticket: (t) => <TicketScene t={t} />,
  year: (t) => <YearScene t={t} />,
  may: (t) => <MayScene t={t} />,
  map: (t) => <MapScene t={t} />,
  rules: (t) => <RulesScene t={t} />,
  limit: (t) => <LimitScene t={t} />,
  weigh: (t) => <WeighScene t={t} />,
  nothing: (t) => <NothingScene t={t} />,
  look: (t) => <LookScene t={t} />,
  stamps: (t) => <StampsScene t={t} />,
  coat: (t) => <CoatScene t={t} />,
  better: (t) => <BetterScene t={t} />,
  paperwork: (t) => <PaperworkScene t={t} />,
  form: (t) => <FormScene t={t} />,
  chicks: (t) => <ChicksScene t={t} />,
  train: (t) => <TrainScene t={t} />,
  mailcar: (t) => <MailcarScene t={t} />,
  cousin: (t) => <CousinScene t={t} />,
  door: (t) => <DoorScene t={t} />,
  papers: (t) => <PapersScene t={t} />,
  ban: (t) => <BanScene t={t} />,
  spell: (t) => <SpellScene t={t} />,
  special: (t) => <SpecialScene t={t} />,
  loop: (t) => <OpenScene t={t - TOTAL} />,
};

type Seg = {start: number; render: (t: number) => React.ReactNode; in: {type: InType; d: number}};
export const SEGS: Seg[] = EDIT.map((e) => ({start: S[e.key], render: RENDER[e.key], in: {type: e.type, d: e.d}}));

const Layer: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => <AbsoluteFill style={style}>{children}</AbsoluteFill>;

/** Folata di neve (transizione "snow"): nebbia bianca e fiocchi grandi spinti dal vento. k 0..1 (picco a 0.5). */
const SnowGust: React.FC<{k: number; t: number}> = ({k, t}) => {
  const r = rand(17);
  const fog = Math.sin(clamp(k) * Math.PI);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="gustFog" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#f4f7ff" stopOpacity={0.2} />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity={1} />
          <stop offset="1" stopColor="#e6ecff" stopOpacity={0.4} />
        </linearGradient>
      </defs>
      <rect x={mix(-1400, 200, k)} y={0} width={2200} height={1920} fill="url(#gustFog)" opacity={fog * 0.92} />
      {Array.from({length: 120}, (_, i) => {
        const y = r() * 1920;
        const sp = 0.6 + r() * 0.8;
        const x = mix(-300, 1500, clamp(k * 1.4 * sp - r() * 0.4));
        const s = 2 + r() * 9;
        return <ellipse key={i} cx={x} cy={y + Math.sin(t * 3 + i) * 20} rx={s * 2.2} ry={s} fill="#ffffff" opacity={fog * (0.5 + r() * 0.5)} />;
      })}
    </svg>
  );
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
    case 'snow':
      return (
        <>
          {ql < 0.5 ? A : B()}
          <SnowGust k={ql} t={t} />
        </>
      );
    case 'lamp': {
      // la scena vecchia si spegne nel buio; poi la lampada si accende e la luce si allarga sulla scena nuova
      const dark = ramp(ql, 0, 0.45, 'power2.in');
      const open = ramp(ql, 0.5, 1, 'power2.out');
      return (
        <>
          {ql < 0.5 ? A : B({clipPath: `circle(${mix(40, 1500, open)}px at 540px 760px)`})}
          <AbsoluteFill style={{background: '#000', opacity: ql < 0.5 ? dark : 0, pointerEvents: 'none'}} />
          {ql >= 0.5 && <AbsoluteFill style={{background: `radial-gradient(circle at 540px 760px, rgba(255,214,140,${0.55 * (1 - open)}) 0px, rgba(0,0,0,0) ${mix(60, 1500, open)}px)`, mixBlendMode: 'screen'}} />}
        </>
      );
    }
    case 'stamp': {
      const kk = ramp(ql, 0, 0.42, 'power3.in');
      const o = 1 - ramp(ql, 0.6, 1);
      return (
        <>
          {ql < 0.45 ? A : B()}
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            <g transform="translate(500 860) rotate(-12)" opacity={o}>
              <Postmark3 p={kk} city="GRANGEVILLE · IDA." />
            </g>
          </svg>
        </>
      );
    }
    case 'train': {
      const x = mix(-1500, 2700, ramp(ql, 0, 1, 'power1.inOut'));
      return (
        <>
          {ql < 0.5 ? A : B()}
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            <g style={{filter: 'blur(3px)'}}>
              <SteamPlume x={x + 160} y={480} t={t} s={2.2} n={12} />
              <RailCar x={x - 2340} y={1960} t={t} speed={2} s={2.6} />
              <Loco x={x} y={1960} t={t} speed={2} s={2.6} />
            </g>
          </svg>
        </>
      );
    }
    case 'spin': {
      const sc = mix(0.05, 1, ramp(ql, 0, 1, 'power2.out'));
      const rot = mix(-1080, 0, ramp(ql, 0, 1, 'power3.out'));
      return (
        <>
          {A}
          <AbsoluteFill style={{background: '#000', opacity: 0.45 * ql}} />
          <Layer key={`b${tr.prevK}`} style={{transform: `scale(${sc}) rotate(${rot}deg)`, boxShadow: '0 30px 80px rgba(0,0,0,0.6)', filter: `blur(${(1 - ql) * 5}px)`}}>
            {b.render(t)}
          </Layer>
        </>
      );
    }
    case 'zoom': {
      const za = mix(1, 3.6, ramp(ql, 0, 0.7, 'power2.in'));
      const zb = mix(0.55, 1, ramp(ql, 0.35, 1, 'power2.out'));
      return (
        <>
          <Layer key={`a${tr.prevK}`} style={{transform: `scale(${za})`, transformOrigin: '50% 44%', filter: `blur(${Math.sin(ql * Math.PI) * 6}px)`}}>{a.render(t)}</Layer>
          {B({opacity: ramp(ql, 0.35, 0.8), transform: `scale(${zb})`, transformOrigin: '50% 44%'})}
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

/** Pellicola: grana leggera, vignettatura, micro-flicker. */
const FilmFX: React.FC = () => {
  const frame = useCurrentFrame();
  const r = rand(frame * 7919 + 13);
  const ox = Math.floor(r() * 512);
  const oy = Math.floor(r() * 512);
  const flick = (r() - 0.5) * 0.03;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{backgroundImage: `url(${staticFile('assets/fx/grain.png')})`, backgroundPosition: `${ox}px ${oy}px`, mixBlendMode: 'overlay', opacity: 0.16}} />
      <AbsoluteFill style={{background: `rgba(255,220,170,${Math.max(0, flick)})`}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 82% 66% at 50% 44%, transparent 58%, rgba(14,8,20,0.5) 100%)'}} />
    </AbsoluteFill>
  );
};

export const MailedMay: React.FC = () => {
  const t = useT();
  const punch = usePunch(t);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{...punch, transformOrigin: '50% 42%'}}>
        <Edit t={t} />
      </AbsoluteFill>
      <FilmFX />
      <Captions />
      {!getInputProps().stills && <Soundtrack />}
    </AbsoluteFill>
  );
};
