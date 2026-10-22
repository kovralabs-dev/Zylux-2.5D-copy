import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame} from 'remotion';
import '../../lib/fonts';
import {clamp, rand, ramp, useT} from '../../lib/kit';
import {BookPage} from '../../lib/props3d';
import {Captions} from './Captions';
import {C, PUNCHES, S, SHAKES} from './cues';
import {SceneBurst, SceneCrane, SceneForward, SceneStoneCam, SceneTreadmill} from './Scenes';
import {
  Beam25, Brain25, Darwin25, Desk25, Kick25, Loop25, Objection25, Path25, Phone25, SitDown25, StandUp25, Study25, Timer25, Toss25, Weird25, Wheel25,
} from './Scenes25';
import {Soundtrack} from './Soundtrack';

/* =====================================================================
 * SHORT "WALK IN CIRCLES" (1080×1920, 30 fps) – mix: inquadrature 2.5D (scenografie dipinte, parallasse)
 * + 5 momenti in 3D vero (gru sul cerchio, orbita sul tapis roulant, giri dall'alto con la pietra in camera,
 * esplosione di idee verso lo spettatore, finale "forward")
 * Transizioni nuove: whip verso l'alto (gru), dolly zoom, zoom-blur, scivolata "nastro",
 * pagina di libro che si gira in 3D, pietra che crepa lo schermo, iride; loop sul primo fotogramma.
 * ===================================================================== */

type InType = 'cut' | 'dissolve' | 'whipUp' | 'whip' | 'zoomBlur' | 'page' | 'crack' | 'iris' | 'flash';
type Seg = {start: number; render: (t: number) => React.ReactNode; in?: {type: InType; d?: number}};

export const SEGS: Seg[] = [
  {start: S.desk, render: (t) => <Desk25 t={t} />},
  {start: S.crane, render: (t) => <SceneCrane t={t} />, in: {type: 'whipUp', d: 0.32}},
  {start: S.standUp, render: (t) => <StandUp25 t={t} />, in: {type: 'cut'}},
  {start: S.timer, render: (t) => <Timer25 t={t} />, in: {type: 'whip', d: 0.24}},
  {start: S.phone, render: (t) => <Phone25 t={t} />, in: {type: 'cut'}},
  {start: S.toss, render: (t) => <Toss25 t={t} />, in: {type: 'dissolve', d: 0.14}},
  {start: S.weird, render: (t) => <Weird25 t={t} />, in: {type: 'cut'}},
  {start: S.study, render: (t) => <Study25 t={t} />, in: {type: 'zoomBlur', d: 0.34}},
  {start: S.treadmill, render: (t) => <SceneTreadmill t={t} />, in: {type: 'whip', d: 0.3}},
  {start: S.objection, render: (t) => <Objection25 t={t} />, in: {type: 'cut'}},
  {start: S.darwin, render: (t) => <Darwin25 t={t} />, in: {type: 'page', d: 0.6}},
  {start: S.path, render: (t) => <Path25 t={t} />, in: {type: 'dissolve', d: 0.2}},
  {start: S.laps, render: (t) => <Kick25 t={t} />, in: {type: 'cut'}},
  {start: S.stoneCam, render: (t) => <SceneStoneCam t={t} />, in: {type: 'whipUp', d: 0.26}},
  {start: S.brain, render: (t) => <Brain25 t={t} />, in: {type: 'crack', d: 0.45}},
  {start: S.beam, render: (t) => <Beam25 t={t} />, in: {type: 'cut'}},
  {start: S.burst, render: (t) => <SceneBurst t={t} />, in: {type: 'cut'}},
  {start: S.wheel, render: (t) => <Wheel25 t={t} />, in: {type: 'flash', d: 0.2}},
  {start: S.sitDown, render: (t) => <SitDown25 t={t} />, in: {type: 'cut'}},
  {start: S.forward, render: (t) => <SceneForward t={t} />, in: {type: 'iris', d: 0.45}},
  {start: S.loop, render: (t) => <Loop25 t={t} />, in: {type: 'dissolve', d: 0.22}},
];

export const TRANSITIONS = SEGS.slice(1).map((s) => ({at: s.start, type: s.in?.type ?? 'cut', d: s.in?.d ?? 0}));

const Layer: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => <AbsoluteFill style={style}>{children}</AbsoluteFill>;

/** Crepe "a ragnatela" sul vetro dove colpisce la pietra. */
const Cracks: React.FC<{p: number}> = ({p}) => {
  const r = rand(5);
  const lines = Array.from({length: 16}, (_, i) => {
    const a = (i / 16) * Math.PI * 2 + r() * 0.3;
    let x = 540;
    let y = 900;
    const pts = [`M ${x} ${y}`];
    for (let k = 0; k < 6; k++) {
      x += Math.cos(a + (r() - 0.5) * 0.6) * (60 + r() * 140);
      y += Math.sin(a + (r() - 0.5) * 0.6) * (60 + r() * 140);
      pts.push(`L ${x} ${y}`);
    }
    return pts.join(' ');
  });
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {lines.map((d, i) => <path key={i} d={d} stroke="#ffffff" strokeWidth={6} fill="none" pathLength={1} strokeDasharray={`${p} 2`} opacity={0.95} />)}
      {[90, 170, 260].map((rr, i) => <circle key={i} cx={540} cy={900} r={rr} fill="none" stroke="#fff" strokeWidth={4} opacity={0.8 * p} strokeDasharray="30 40" />)}
    </svg>
  );
};

const Edit: React.FC<{t: number}> = ({t}) => {
  let k = 0;
  for (let i = 0; i < SEGS.length; i++) if (t >= SEGS[i].start) k = i;
  const cur = SEGS[k];
  const next = SEGS[k + 1];
  const out: React.ReactNode[] = [<Layer key={`s${k}`}>{cur.render(t)}</Layer>];
  if (!next || !next.in || !(next.in.d && next.in.d > 0) || t < next.start - next.in.d) return <>{out}</>;
  const d = next.in.d;
  const q = ramp(t, next.start - d, next.start, 'power2.inOut');
  const blur = Math.sin(q * Math.PI) * 30;
  switch (next.in.type) {
    case 'dissolve':
      out.push(<Layer key={`n${k}`} style={{opacity: q}}>{next.render(t)}</Layer>);
      break;
    case 'whip':
    case 'whipUp': {
      const ax = next.in.type === 'whip' ? 'X' : 'Y';
      const dist = next.in.type === 'whip' ? 1080 : 1920;
      out.length = 0;
      out.push(
        <Layer key={`s${k}`} style={{transform: `translate${ax}(${(next.in.type === 'whip' ? -1 : 1) * q * dist}px)`, filter: `blur(${blur}px)`}}>{cur.render(t)}</Layer>,
        <Layer key={`n${k}`} style={{transform: `translate${ax}(${(next.in.type === 'whip' ? 1 : -1) * (1 - q) * dist}px)`, filter: `blur(${blur}px)`}}>{next.render(t)}</Layer>,
      );
      break;
    }
    case 'zoomBlur': {
      out.length = 0;
      out.push(
        <Layer key={`s${k}`} style={{transform: `scale(${1 + q * 2.2})`, filter: `blur(${blur}px)`, opacity: 1 - ramp(q, 0.45, 0.7)}}>{cur.render(t)}</Layer>,
        <Layer key={`n${k}`} style={{transform: `scale(${0.55 + 0.45 * q})`, filter: `blur(${(1 - q) * 24}px)`, opacity: ramp(q, 0.4, 0.65)}}>{next.render(t)}</Layer>,
      );
      out.reverse();
      break;
    }
    case 'page': {
      // la scena diventa la pagina di un libro che si gira (3D) e rivela quella dopo
      out.length = 0;
      const ang = -q * 180;
      out.push(
        <Layer key={`n${k}`}>{next.render(t)}</Layer>,
        <div key="shadow" style={{position: 'absolute', inset: 0, background: `linear-gradient(90deg, rgba(0,0,0,${0.55 * Math.sin(q * Math.PI)}) 0%, transparent 70%)`}} />,
        <div key="page" style={{position: 'absolute', inset: 0, perspective: 2600, perspectiveOrigin: '0% 50%'}}>
          <div style={{position: 'absolute', inset: 0, transformOrigin: '0% 50%', transform: `rotateY(${ang}deg)`, transformStyle: 'preserve-3d'}}>
            <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden'}}>
              {cur.render(t)}
              <div style={{position: 'absolute', inset: 0, background: `linear-gradient(90deg, transparent 40%, rgba(0,0,0,${0.5 * q}) 100%)`}} />
            </div>
            <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)'}}>
              <svg width={1080} height={1920}>
                <BookPage w={1080} h={1920} />
              </svg>
            </div>
          </div>
        </div>,
      );
      break;
    }
    case 'crack': {
      // la pietra colpisce il "vetro": crepe, lampo, poi la scena dopo emerge
      const cr = ramp(t, next.start - d, next.start - d + 0.08);
      const fade = ramp(t, next.start - 0.2, next.start);
      out.push(
        <Layer key="crack">
          <Cracks p={cr} />
        </Layer>,
        <AbsoluteFill key="white" style={{background: '#fff', opacity: (1 - ramp(t, next.start - d, next.start - d + 0.12)) * 0.8 * (t > next.start - d ? 1 : 0)}} />,
        <Layer key={`n${k}`} style={{opacity: fade}}>{next.render(t)}</Layer>,
      );
      break;
    }
    case 'iris': {
      const r = q * 1300;
      out.push(<Layer key={`n${k}`} style={{clipPath: `circle(${r}px at 50% 46%)`}}>{next.render(t)}</Layer>);
      out.push(
        <svg key="ring" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <circle cx={540} cy={0.46 * 1920} r={r} fill="none" stroke="#ffe4ad" strokeWidth={14 * (1 - q)} opacity={1 - q} />
        </svg>,
      );
      break;
    }
    case 'flash':
      if (q > 0.5) out.push(<Layer key={`n${k}`}>{next.render(t)}</Layer>);
      out.push(<AbsoluteFill key="flash" style={{background: '#fff8e6', opacity: Math.sin(q * Math.PI) * 0.95}} />);
      break;
    default:
      break;
  }
  return <>{out}</>;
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
  SHAKES.forEach((p) => kick(p, 26, 0.05));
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
      <AbsoluteFill style={{backgroundImage: `url(${staticFile('assets/fx/grain.png')})`, backgroundPosition: `${ox}px ${oy}px`, mixBlendMode: 'overlay', opacity: 0.2}} />
      <AbsoluteFill style={{background: `rgba(255,236,200,${Math.max(0, flick)})`}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 60% at 50% 45%, transparent 55%, rgba(0,0,0,0.6) 100%)'}} />
    </AbsoluteFill>
  );
};

export const WalkCircles: React.FC = () => {
  const t = useT();
  const punch = usePunch(t);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{...punch, transformOrigin: '50% 45%'}}>
        <Edit t={t} />
      </AbsoluteFill>
      <FilmFX />
      <Captions />
      <Soundtrack />
    </AbsoluteFill>
  );
};

export {C, clamp};
