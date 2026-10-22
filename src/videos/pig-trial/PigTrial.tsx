import React from 'react';
import {AbsoluteFill, getInputProps, staticFile, useCurrentFrame} from 'remotion';
import '../../lib/fonts';
import {clamp, rand, ramp, useT} from '../../lib/kit';
import {WaxSeal} from '../../lib/propsMedieval';
import {Captions} from './Captions';
import {C, PUNCHES, S, SHAKES} from './cues';
import {SceneCats, SceneCrowd, SceneTrial, SceneTurns} from './Scenes3D';
import {
  Argument25, Arrest25, Attack25, Cell25, Clients25, Dressed25, Europe25, Excomm25, Falaise25, Gavel25, Grilled25, Insects25, Joke25, Judge25, Kick25, Lawyers25, Loop25,
  Name25, Open25, Rats25, Sentence25, Square25, WalkIn25, Weird25,
} from './Scenes25';
import {Soundtrack} from './Soundtrack';

/* =====================================================================
 * SHORT "THE PIG ON TRIAL" (1080×1920, 30 fps) – base 2.5D (scenografie dipinte, parallasse)
 * + 4 momenti in 3D vero (volo nell'aula fino al giudice, gru sulla folla in piazza,
 * carrellata bassa nella strada dei gatti, orbita attorno al banco degli imputati).
 * Transizioni nuove nate dagli oggetti dello script: sigillo di ceralacca che timbra lo schermo,
 * pergamena che si srotola, portone della chiesa che si apre; più whip, dissolvenze rapide e tagli.
 * Loop: l'ultima inquadratura torna esattamente al primo fotogramma.
 * ===================================================================== */

type InType = 'cut' | 'dissolve' | 'whip' | 'whipUp' | 'seal' | 'scroll' | 'doors';
type Seg = {start: number; render: (t: number) => React.ReactNode; in?: {type: InType; d?: number}};

export const SEGS: Seg[] = [
  {start: S.open, render: (t) => <Open25 t={t} />},
  {start: S.arrest, render: (t) => <Arrest25 t={t} />, in: {type: 'whip', d: 0.24}},
  {start: S.trial, render: (t) => <SceneTrial t={t} />, in: {type: 'whip', d: 0.24}},
  {start: S.gavel, render: (t) => <Gavel25 t={t} />, in: {type: 'cut'}},
  {start: S.falaise, render: (t) => <Falaise25 t={t} />, in: {type: 'seal', d: 0.5}},
  {start: S.attack, render: (t) => <Attack25 t={t} />, in: {type: 'dissolve', d: 0.2}},
  {start: S.cell, render: (t) => <Cell25 t={t} />, in: {type: 'dissolve', d: 0.15}},
  {start: S.judge, render: (t) => <Judge25 t={t} />, in: {type: 'whip', d: 0.2}},
  {start: S.sentence, render: (t) => <Sentence25 t={t} />, in: {type: 'scroll', d: 0.4}},
  {start: S.weird, render: (t) => <Weird25 t={t} />, in: {type: 'cut'}},
  {start: S.square, render: (t) => <Square25 t={t} />, in: {type: 'dissolve', d: 0.25}},
  {start: S.dressed, render: (t) => <Dressed25 t={t} />, in: {type: 'cut'}},
  {start: S.crowd, render: (t) => <SceneCrowd t={t} />, in: {type: 'cut'}},
  {start: S.joke, render: (t) => <Joke25 t={t} />, in: {type: 'whip', d: 0.26}},
  {start: S.europe, render: (t) => <Europe25 t={t} />, in: {type: 'scroll', d: 0.38}},
  {start: S.lawyers, render: (t) => <Lawyers25 t={t} />, in: {type: 'whip', d: 0.24}},
  {start: S.walkIn, render: (t) => <WalkIn25 t={t} />, in: {type: 'cut'}},
  {start: S.name, render: (t) => <Name25 t={t} />, in: {type: 'cut'}},
  {start: S.rats, render: (t) => <Rats25 t={t} />, in: {type: 'whip', d: 0.22}},
  {start: S.argument, render: (t) => <Argument25 t={t} />, in: {type: 'cut'}},
  {start: S.clients, render: (t) => <Clients25 t={t} />, in: {type: 'dissolve', d: 0.2}},
  {start: S.cats, render: (t) => <SceneCats t={t} />, in: {type: 'cut'}},
  {start: S.insects, render: (t) => <Insects25 t={t} />, in: {type: 'whipUp', d: 0.28}},
  {start: S.excomm, render: (t) => <Excomm25 t={t} />, in: {type: 'dissolve', d: 0.25}},
  {start: S.kick, render: (t) => <Kick25 t={t} />, in: {type: 'cut'}},
  {start: S.turns, render: (t) => <SceneTurns t={t} />, in: {type: 'doors', d: 0.5}},
  {start: S.grilled, render: (t) => <Grilled25 t={t} />, in: {type: 'cut'}},
  {start: S.loop, render: (t) => <Loop25 t={t} />, in: {type: 'dissolve', d: 0.3}},
];

export const TRANSITIONS = SEGS.slice(1).map((s) => ({at: s.start, type: s.in?.type ?? 'cut', d: s.in?.d ?? 0}));

const Layer: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => <AbsoluteFill style={style}>{children}</AbsoluteFill>;

/** Anta del portone (transizione "doors"): assi di legno con fasce di ferro. */
const DoorLeaf: React.FC<{side: number}> = ({side}) => (
  <svg width={540} height={1920} style={{display: 'block'}}>
    <rect width={540} height={1920} fill="#5e3a22" />
    {Array.from({length: 6}, (_, i) => <rect key={i} x={i * 90} y={0} width={90} height={1920} fill={i % 2 ? '#6b4329' : '#5a3620'} stroke="#2a1a10" strokeWidth={6} />)}
    {[0.22, 0.62].map((k) => <rect key={k} x={0} y={1920 * k} width={540} height={60} fill="#2a2a2e" stroke="#111" strokeWidth={5} />)}
    {[0.22, 0.62].map((k) => [60, 200, 340, 480].map((x) => <circle key={`${k}${x}`} cx={x} cy={1920 * k + 30} r={10} fill="#77777f" />))}
    <circle cx={side > 0 ? 470 : 70} cy={1000} r={46} fill="none" stroke="#2a2a2e" strokeWidth={14} />
    <rect width={540} height={1920} fill={`url(#doorShade${side})`} />
    <defs>
      <linearGradient id={`doorShade${side}`} x1={side > 0 ? 0 : 1} x2={side > 0 ? 1 : 0}>
        <stop offset="0%" stopColor="#000" stopOpacity={0.45} />
        <stop offset="100%" stopColor="#000" stopOpacity={0} />
      </linearGradient>
    </defs>
  </svg>
);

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
    case 'seal': {
      // un sigillo di ceralacca timbra lo schermo; poi la scena dopo si apre dal centro del sigillo,
      // con un anello di ceralacca che si allarga sul bordo
      const st = ramp(ql, 0, 0.36, 'power3.in');
      const rv = ramp(ql, 0.42, 1, 'power2.in');
      const rc = 190 + rv * 1000;
      if (rv > 0) out.push(<Layer key={`n${k}`} style={{clipPath: `circle(${rc}px at 50% 45%)`}}>{next.render(t)}</Layer>);
      if (st > 0)
        out.push(
          <svg key="seal" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            {rv === 0 ? (
              <>
                <circle cx={540} cy={864} r={260 * (2.6 - 1.6 * st)} fill="#000" opacity={0.35 * st} />
                <g transform={`translate(540 864) scale(${2.6 - 1.6 * st})`}>
                  <WaxSeal r={230} />
                </g>
              </>
            ) : (
              <circle cx={540} cy={864} r={rc + 20 * (1 - rv)} fill="none" stroke="#a3221b" strokeWidth={70 * (1 - rv) + 6} opacity={1 - ramp(rv, 0.6, 1)} />
            )}
          </svg>,
        );
      break;
    }
    case 'scroll': {
      // pergamena che si srotola dall'alto: sopra il rullo c'è già la scena nuova
      const y = q * 2000;
      out.push(<Layer key={`n${k}`} style={{clipPath: `inset(0 0 ${Math.max(0, 1920 - y)}px 0)`}}>{next.render(t)}</Layer>);
      out.push(
        <svg key="roll" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <defs>
            <linearGradient id="rollG" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#efe0bd" />
              <stop offset="50%" stopColor="#c9ad78" />
              <stop offset="100%" stopColor="#8a6a3a" />
            </linearGradient>
            <linearGradient id="rollShade" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#efe0bd" stopOpacity={0} />
              <stop offset="100%" stopColor="#efe0bd" stopOpacity={0.95} />
            </linearGradient>
          </defs>
          <rect x={0} y={y - 160} width={1080} height={160} fill="url(#rollShade)" />
          <rect x={-10} y={y - 30} width={1100} height={80} rx={40} fill="url(#rollG)" stroke="#6e4f24" strokeWidth={8} />
          <rect x={0} y={y + 50} width={1080} height={40} fill="#000" opacity={0.3} />
        </svg>,
      );
      break;
    }
    case 'doors': {
      // il portone (chiuso) si apre verso l'interno e rivela la scena dopo
      const ang = ramp(ql, 0.15, 1, 'power2.inOut') * 105;
      out.length = 0;
      out.push(
        <Layer key={`n${k}`}>{next.render(t)}</Layer>,
        <div key="doors" style={{position: 'absolute', inset: 0, perspective: 1800, perspectiveOrigin: '50% 45%'}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: 540, height: 1920, transformOrigin: '0% 50%', transform: `rotateY(${ang}deg)`}}>
            <DoorLeaf side={1} />
          </div>
          <div style={{position: 'absolute', left: 540, top: 0, width: 540, height: 1920, transformOrigin: '100% 50%', transform: `rotateY(${-ang}deg)`}}>
            <DoorLeaf side={-1} />
          </div>
        </div>,
        <AbsoluteFill key="light" style={{background: '#fff2cc', opacity: Math.sin(ramp(ql, 0.15, 1) * Math.PI) * 0.35}} />,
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

export const PigTrial: React.FC = () => {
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
