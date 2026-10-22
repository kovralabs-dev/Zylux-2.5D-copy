import React from 'react';
import {AbsoluteFill, getInputProps, staticFile, useCurrentFrame} from 'remotion';
import '../../lib/fonts';
import {clamp, rand, ramp, useT} from '../../lib/kit';
import {Captions} from './Captions';
import {C, PUNCHES, S, SHAKES} from './cues';
import {SceneCastle, SceneDomino, SceneFall} from './Scenes3D';
import {
  Angels25, Defen25, Emperor25, Ending25, Fabricius25, FellUp25, Hohenfall25, Ladder25, Legend25, Literally25, Loop25, Manure25, Map25, Nobles25, Open25, Prague2_25,
  Ridiculous25, Secretary25, Survived25, Threw25, Word25,
} from './Scenes25';
import {Soundtrack} from './Soundtrack';

/* =====================================================================
 * SHORT "WINDOW FALL" (1080×1920, 30 fps) – la defenestrazione di Praga (1618).
 * Base 2.5D (scenografie dipinte, parallasse) + 3 momenti in 3D vero: la caduta lungo il muro,
 * la gru sul castello di Praga, la catena di domino della guerra dei Trent'anni sulla mappa d'Europa.
 * Transizioni nuove nate dagli oggetti dello script: la scena che "cade" dall'alto e atterra (drop),
 * il volo attraverso una finestra ad arco (window), l'inquadratura che si ribalta come un domino (tipover).
 * Loop: l'ultima inquadratura torna esattamente al primo fotogramma.
 * ===================================================================== */

type InType = 'cut' | 'dissolve' | 'whip' | 'whipUp' | 'flash' | 'drop' | 'window' | 'tipover';
type Seg = {start: number; render: (t: number) => React.ReactNode; in?: {type: InType; d?: number}};

export const SEGS: Seg[] = [
  {start: S.open, render: (t) => <Open25 t={t} />},
  {start: S.fall, render: (t) => <SceneFall t={t} />, in: {type: 'cut'}},
  {start: S.survived, render: (t) => <Survived25 t={t} />, in: {type: 'drop', d: 0.32}},
  {start: S.castle, render: (t) => <SceneCastle t={t} />, in: {type: 'whipUp', d: 0.28}},
  {start: S.nobles, render: (t) => <Nobles25 t={t} />, in: {type: 'window', d: 0.45}},
  {start: S.secretary, render: (t) => <Secretary25 t={t} />, in: {type: 'cut'}},
  {start: S.threw, render: (t) => <Threw25 t={t} />, in: {type: 'whip', d: 0.22}},
  {start: S.ridiculous, render: (t) => <Ridiculous25 t={t} />, in: {type: 'cut'}},
  {start: S.angels, render: (t) => <Angels25 t={t} />, in: {type: 'flash', d: 0.24}},
  {start: S.manure, render: (t) => <Manure25 t={t} />, in: {type: 'whip', d: 0.24}},
  {start: S.legend, render: (t) => <Legend25 t={t} />, in: {type: 'cut'}},
  {start: S.domino, render: (t) => <SceneDomino t={t} />, in: {type: 'tipover', d: 0.45}},
  {start: S.map, render: (t) => <Map25 t={t} />, in: {type: 'dissolve', d: 0.2}},
  {start: S.word, render: (t) => <Word25 t={t} />, in: {type: 'whip', d: 0.24}},
  {start: S.defen, render: (t) => <Defen25 t={t} />, in: {type: 'cut'}},
  {start: S.literally, render: (t) => <Literally25 t={t} />, in: {type: 'cut'}},
  {start: S.prague2, render: (t) => <Prague2_25 t={t} />, in: {type: 'dissolve', d: 0.2}},
  {start: S.fabricius, render: (t) => <Fabricius25 t={t} />, in: {type: 'whip', d: 0.24}},
  {start: S.ending, render: (t) => <Ending25 t={t} />, in: {type: 'cut'}},
  {start: S.emperor, render: (t) => <Emperor25 t={t} />, in: {type: 'dissolve', d: 0.25}},
  {start: S.hohenfall, render: (t) => <Hohenfall25 t={t} />, in: {type: 'cut'}},
  {start: S.ladder, render: (t) => <Ladder25 t={t} />, in: {type: 'dissolve', d: 0.22}},
  {start: S.fellUp, render: (t) => <FellUp25 t={t} />, in: {type: 'cut'}},
  {start: S.loop, render: (t) => <Loop25 t={t} />, in: {type: 'dissolve', d: 0.3}},
];

export const TRANSITIONS = SEGS.slice(1).map((s) => ({at: s.start, type: s.in?.type ?? 'cut', d: s.in?.d ?? 0}));

const Layer: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => <AbsoluteFill style={style}>{children}</AbsoluteFill>;

/** Arco della finestra (centro cx, base cy, larghezza w, altezza h) come percorso. */
const archPath = (cx: number, cy: number, w: number, h: number) => {
  const r = w / 2;
  return `M ${cx - r} ${cy} L ${cx - r} ${cy - h + r} A ${r} ${r} 0 0 1 ${cx + r} ${cy - h + r} L ${cx + r} ${cy} Z`;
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
  const ql = ramp(t, next.start - d, next.start, 'none');
  const blur = Math.sin(q * Math.PI) * 30;
  switch (next.in.type) {
    case 'dissolve':
      out.push(<Layer key={`n${k}`} style={{opacity: q}}>{next.render(t)}</Layer>);
      break;
    case 'flash':
      if (q > 0.5) out.push(<Layer key={`n${k}`}>{next.render(t)}</Layer>);
      out.push(<AbsoluteFill key="flash" style={{background: '#fff4d0', opacity: Math.sin(q * Math.PI) * 0.95}} />);
      break;
    case 'whip':
    case 'whipUp': {
      const ax = next.in.type === 'whip' ? 'X' : 'Y';
      const dist = next.in.type === 'whip' ? 1080 : 1920;
      const sg = next.in.type === 'whip' ? -1 : 1;
      out.length = 0;
      out.push(
        <Layer key={`s${k}`} style={{transform: `translate${ax}(${sg * q * dist}px)`, filter: `blur(${blur}px)`}}>{cur.render(t)}</Layer>,
        <Layer key={`n${k}`} style={{transform: `translate${ax}(${-sg * (1 - q) * dist}px)`, filter: `blur(${blur}px)`}}>{next.render(t)}</Layer>,
      );
      break;
    }
    case 'drop': {
      // la scena nuova cade dall'alto e atterra con un piccolo rimbalzo
      const y = (1 - ramp(ql, 0, 1, 'bounce.out')) * -1920;
      out.push(
        <Layer key={`n${k}`} style={{transform: `translateY(${y}px)`, boxShadow: '0 30px 60px rgba(0,0,0,0.6)'}}>
          {next.render(t)}
        </Layer>,
      );
      break;
    }
    case 'window': {
      // si vola dentro una finestra ad arco che si allarga fino a riempire lo schermo
      const w = 140 + Math.pow(ql, 2.2) * 2600;
      const h = w * 1.55;
      const cy = 980 + h * 0.42;
      const path = archPath(540, cy, w, h);
      out.push(
        <Layer key={`n${k}`} style={{clipPath: `path('${path}')`}}>
          {next.render(t)}
        </Layer>,
        <svg key="frame" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <path d={archPath(540, cy + w * 0.05, w * 1.12, h * 1.08)} fill="none" stroke="#8a7a66" strokeWidth={w * 0.06} opacity={1 - ql * 0.8} />
          <path d={path} fill="none" stroke="#3a2216" strokeWidth={Math.max(4, w * 0.015)} opacity={1 - ql * 0.8} />
        </svg>,
      );
      break;
    }
    case 'tipover': {
      // l'inquadratura cade all'indietro come una tessera del domino e scopre la scena dopo
      const ang = Math.pow(ql, 1.8) * 92;
      out.length = 0;
      out.push(
        <Layer key={`n${k}`}>{next.render(t)}</Layer>,
        <div key="tip" style={{position: 'absolute', inset: 0, perspective: 1700, perspectiveOrigin: '50% 30%'}}>
          <div style={{position: 'absolute', inset: 0, transformOrigin: '50% 100%', transform: `rotateX(${ang}deg)`, filter: `brightness(${1 - ql * 0.5})`}}>{cur.render(t)}</div>
        </div>,
      );
      break;
    }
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

/** Pellicola: grana leggera, vignettatura calda, micro-flicker da lanterna. */
const FilmFX: React.FC = () => {
  const frame = useCurrentFrame();
  const r = rand(frame * 7919 + 13);
  const ox = Math.floor(r() * 512);
  const oy = Math.floor(r() * 512);
  const flick = (r() - 0.5) * 0.035;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{backgroundImage: `url(${staticFile('assets/fx/grain.png')})`, backgroundPosition: `${ox}px ${oy}px`, mixBlendMode: 'overlay', opacity: 0.22}} />
      <AbsoluteFill style={{background: `rgba(255,220,170,${Math.max(0, flick)})`}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 60% at 50% 45%, transparent 55%, rgba(10,4,0,0.62) 100%)'}} />
    </AbsoluteFill>
  );
};

export const WindowFall: React.FC = () => {
  const t = useT();
  const punch = usePunch(t);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{...punch, transformOrigin: '50% 45%'}}>
        <Edit t={t} />
      </AbsoluteFill>
      <FilmFX />
      <Captions />
      {!getInputProps().stills && <Soundtrack />}
    </AbsoluteFill>
  );
};

export {C, clamp};
