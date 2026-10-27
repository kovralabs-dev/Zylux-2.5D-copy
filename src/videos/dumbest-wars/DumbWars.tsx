import React from 'react';
import {AbsoluteFill, getInputProps, staticFile, useCurrentFrame} from 'remotion';
import '../../lib/fonts';
import {FONT_TITLE} from '../../lib/fonts';
import {clamp, mix, rand, ramp, useT} from '../../lib/kit';
import {Captions} from './Captions';
import {C, LETTERBOX, PUNCHES, S, SHAKES} from './cues';
import {SCENES} from './segs';
import {Soundtrack} from './Soundtrack';
import type {Seg} from './segTypes';
import {EDIT} from './transitions';
import {
  CageDoor, ClockHand, CurtainWipe, DustWipe, EmuWipe, FenceWipe, GateWipe, H, HatWipe, MudWipe, SailWipe, SmokeWipe, W, WaterWipe, WaveWipe, binoPath, burrowPath, clockClip, inkPath,
} from './wipes';

/* =====================================================================
 * VIDEO LUNGO "6 WARS SO DUMB THEY SOUND FAKE" (1920×1080, 30 fps, 9:20)
 * Sei storie (orecchio di Jenkins, la secchia, Zanzibar, il maiale, gli emù, i conigli di Napoleone) in 2.5D:
 * scenografie dipinte con parallasse, camera a mano leggera, personaggi con pose chiave e follow-through.
 * Il montaggio è una lista di dati (transitions.ts); le transizioni sono centrate sul taglio.
 * ===================================================================== */

const Placeholder: React.FC<{name: string; t: number}> = ({name, t}) => (
  <AbsoluteFill style={{background: '#2a2026', alignItems: 'center', justifyContent: 'center'}}>
    <div style={{fontFamily: FONT_TITLE, fontSize: 90, color: '#f3ead2'}}>{name}</div>
    <div style={{fontFamily: FONT_TITLE, fontSize: 40, color: '#b8a888'}}>{t.toFixed(2)}</div>
  </AbsoluteFill>
);

export const SEGS: Seg[] = EDIT.map((e) => ({start: S[e.key], render: SCENES[e.key] ?? ((t: number) => <Placeholder name={e.key} t={t} />), in: {type: e.type, d: e.d}})).sort(
  (a, b) => a.start - b.start,
);

const Layer: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => <AbsoluteFill style={style}>{children}</AbsoluteFill>;

const Edit: React.FC<{t: number}> = ({t}) => {
  let k = 0;
  for (let i = 0; i < SEGS.length; i++) if (t >= SEGS[i].start) k = i;
  const cur = SEGS[k];
  const next = SEGS[k + 1];
  const tr = (() => {
    if (next && next.in.d > 0 && t >= next.start - next.in.d / 2) return {a: cur, b: next, s: next.start, d: next.in.d, type: next.in.type, prevK: k};
    if (cur.in.d > 0 && t < cur.start + cur.in.d / 2 && k > 0) return {a: SEGS[k - 1], b: cur, s: cur.start, d: cur.in.d, type: cur.in.type, prevK: k - 1};
    return null;
  })();
  if (!tr) return <Layer key={`s${k}`}>{cur.render(t)}</Layer>;
  const {a, b, s, d, type} = tr;
  const q = ramp(t, s - d / 2, s + d / 2, 'power2.inOut');
  const ql = clamp((t - (s - d / 2)) / d);
  const A = <Layer key={`a${tr.prevK}`}>{a.render(t)}</Layer>;
  const B = (style?: React.CSSProperties) => <Layer key={`b${tr.prevK}`} style={style}>{b.render(t)}</Layer>;
  const blur = Math.sin(q * Math.PI) * 30;
  const swap = ql < 0.5 ? A : B();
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
    case 'dip':
      return (
        <>
          {q < 0.5 ? A : B()}
          <AbsoluteFill style={{background: '#000', opacity: Math.sin(q * Math.PI)}} />
        </>
      );
    case 'whip':
    case 'whipL':
    case 'whipUp': {
      const ax = type === 'whipUp' ? 'Y' : 'X';
      const dist = type === 'whipUp' ? H : W;
      const sg = type === 'whipL' ? 1 : -1;
      return (
        <>
          <Layer key="wa" style={{transform: `translate${ax}(${sg * q * dist}px)`, filter: `blur(${blur}px)`}}>{a.render(t)}</Layer>
          <Layer key="wb" style={{transform: `translate${ax}(${-sg * (1 - q) * dist}px)`, filter: `blur(${blur}px)`}}>{b.render(t)}</Layer>
        </>
      );
    }
    case 'paper': {
      // la scena nuova arriva da destra come un foglio fatto scivolare sul tavolo
      const x = (1 - ramp(ql, 0, 1, 'power3.out')) * W * 1.05;
      return (
        <>
          {A}
          {B({transform: `translateX(${x}px) rotate(${(1 - q) * 7}deg)`, boxShadow: '-30px 20px 60px rgba(0,0,0,0.6)'})}
        </>
      );
    }
    case 'rank': {
      // il cartello del numero cala dall'alto davanti alla scena vecchia (che si scurisce) e rimbalza
      const drop = ramp(ql, 0, 1, 'bounce.out');
      return (
        <>
          <Layer key="ra" style={{filter: `brightness(${1 - ql * 0.75})`}}>{a.render(t)}</Layer>
          {B({transform: `translateY(${(drop - 1) * H}px)`, boxShadow: '0 30px 80px rgba(0,0,0,0.7)'})}
        </>
      );
    }
    case 'sail':
      return (
        <>
          {swap}
          <SailWipe q={ql} t={t} />
        </>
      );
    case 'water':
      return (
        <>
          {swap}
          <WaterWipe q={ql} t={t} />
        </>
      );
    case 'gate':
      return (
        <>
          {swap}
          <GateWipe q={ql} />
        </>
      );
    case 'curtain':
      return (
        <>
          {swap}
          <CurtainWipe q={ql} t={t} />
        </>
      );
    case 'clock':
      return (
        <>
          {A}
          {B({clipPath: clockClip(ql)})}
          <ClockHand q={ql} />
        </>
      );
    case 'smoke':
      return (
        <>
          {swap}
          <SmokeWipe q={ql} t={t} />
        </>
      );
    case 'wave':
      return (
        <>
          {swap}
          <WaveWipe q={ql} />
        </>
      );
    case 'fence':
      return (
        <>
          {swap}
          <FenceWipe q={ql} />
        </>
      );
    case 'mud':
      return (
        <>
          {swap}
          <MudWipe q={ql} />
        </>
      );
    case 'emu':
      return (
        <>
          {swap}
          <EmuWipe q={ql} t={t} />
        </>
      );
    case 'dust':
      return (
        <>
          {swap}
          <DustWipe q={ql} />
        </>
      );
    case 'bino':
      return (
        <>
          <Layer key="ba" style={{filter: `brightness(${1 - ql * 0.7})`}}>{a.render(t)}</Layer>
          <AbsoluteFill style={{background: '#050302', opacity: ql}} />
          {B({clipPath: `path('${binoPath(0.05 + Math.pow(ql, 1.6) * 1.6)}')`})}
        </>
      );
    case 'iris': {
      // iris da cartone d'epoca: si chiude su un punto, poi si riapre sulla scena nuova
      const r = ql < 0.5 ? mix(1200, 0, ramp(ql, 0, 0.5, 'power2.in')) : mix(0, 1200, ramp(ql, 0.5, 1, 'power2.out'));
      return (
        <>
          <AbsoluteFill style={{background: '#000'}} />
          {ql < 0.5 ? <Layer key="ia" style={{clipPath: `circle(${r}px at 1000px 520px)`}}>{a.render(t)}</Layer> : B({clipPath: `circle(${r}px at 960px 540px)`})}
        </>
      );
    }
    case 'hat':
      return (
        <>
          {swap}
          <HatWipe q={ql} t={t} />
        </>
      );
    case 'cage': {
      const drop = ramp(ql, 0, 0.42, 'bounce.out');
      const fall = ramp(ql, 0.55, 1, 'power2.in');
      return (
        <>
          {swap}
          <div style={{position: 'absolute', inset: 0, perspective: 1600, perspectiveOrigin: '50% 100%'}}>
            <div style={{position: 'absolute', inset: 0, transformOrigin: '50% 100%', transform: `translateY(${(1 - drop) * -H}px) rotateX(${-fall * 92}deg)`, filter: `brightness(${1 - fall * 0.4})`}}>
              <CageDoor />
            </div>
          </div>
        </>
      );
    }
    case 'burrow': {
      const inK = ramp(ql, 0, 0.5, 'power2.in');
      const outK = ramp(ql, 0.5, 1, 'power2.out');
      if (ql < 0.5) {
        const r = mix(20, 1400, inK);
        return (
          <>
            {A}
            <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
              <path d={burrowPath(r * 1.12, 960, 700, 3)} fill="#6a4a2a" />
              <path d={burrowPath(r, 960, 700, 5)} fill="#0e0905" />
            </svg>
          </>
        );
      }
      const r = mix(30, 1400, outK);
      return (
        <>
          <AbsoluteFill style={{background: '#0e0905'}} />
          {B({clipPath: `path('${burrowPath(r, 960, 540, 7)}')`})}
          <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
            <path d={burrowPath(r, 960, 540, 7)} fill="none" stroke="#6a4a2a" strokeWidth={40 * (1 - outK) + 6} />
          </svg>
        </>
      );
    }
    case 'ink': {
      // una macchia d'inchiostro si allarga sulla scena vecchia e dentro compare la mappa
      const kk = ramp(ql, 0, 1, 'power2.in');
      const r = mix(10, 1500, kk);
      const p = inkPath(r, 960, 540, t);
      return (
        <>
          {A}
          <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
            <path d={inkPath(r * 1.08 + 20, 960, 540, t + 1)} fill="#1c1a2e" opacity={0.85} />
            {Array.from({length: 10}, (_, i) => {
              const rr = rand(i * 11 + 3);
              const an = rr() * Math.PI * 2;
              const dd = r * (1.1 + rr() * 0.4);
              return <circle key={i} cx={960 + Math.cos(an) * dd} cy={540 + Math.sin(an) * dd} r={(8 + rr() * 22) * (0.4 + kk)} fill="#1c1a2e" />;
            })}
          </svg>
          {B({clipPath: `path('${p}')`, opacity: clamp(kk * 4)})}
        </>
      );
    }
    default:
      return <>{q < 0.5 ? A : B()}</>;
  }
};

/** Punch di camera (zoom 3,5% + scossa) sulle parole chiave e scosse forti sugli impatti. */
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
  PUNCHES.forEach((p) => kick(p, 8, 0.035));
  SHAKES.forEach((p) => kick(p, 24, 0.05));
  return {transform: `translate(${dx}px, ${dy}px) scale(${scale})`};
};

/** Pellicola: grana, vignettatura calda, leggero flicker; bande nere nei momenti culminanti. */
const FilmFX: React.FC<{t: number}> = ({t}) => {
  const frame = useCurrentFrame();
  const r = rand(frame * 7919 + 13);
  const ox = Math.floor(r() * 512);
  const oy = Math.floor(r() * 512);
  const flick = (r() - 0.5) * 0.03;
  let lb = 0;
  for (const [a, b] of LETTERBOX) lb = Math.max(lb, clamp(Math.min((t - a) / 0.35, (b - t) / 0.35), 0, 1));
  const bar = ramp(lb, 0, 1, 'power2.inOut') * 110;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{backgroundImage: `url(${staticFile('assets/fx/grain.png')})`, backgroundPosition: `${ox}px ${oy}px`, mixBlendMode: 'overlay', opacity: 0.18}} />
      <AbsoluteFill style={{background: `rgba(255,220,170,${Math.max(0, flick)})`}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 74% at 50% 48%, transparent 60%, rgba(20,8,0,0.5) 100%)'}} />
      {bar > 0.5 && (
        <>
          <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: bar, background: '#000'}} />
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: bar, background: '#000'}} />
        </>
      )}
    </AbsoluteFill>
  );
};

export const DumbWars: React.FC = () => {
  const t = useT();
  const punch = usePunch(t);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{...punch, transformOrigin: '50% 48%'}}>
        <Edit t={t} />
      </AbsoluteFill>
      <FilmFX t={t} />
      <Captions />
      {!getInputProps().stills && <Soundtrack />}
    </AbsoluteFill>
  );
};

export {C, S};
