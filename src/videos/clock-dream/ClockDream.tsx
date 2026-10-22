import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame} from 'remotion';
import '../../lib/fonts';
import {Captions} from './Captions';
import {C, PUNCHES, S, SHAKES} from './cues';
import {clamp, rand, ramp, useT} from '../../lib/kit';
import {
  DreamEdge, SceneAware, SceneClock, SceneDream, SceneDreamEyes, SceneHabit, SceneIntro, SceneLab21, SceneLab75, SceneLoop, SceneObjection,
  ScenePaper, ScenePostit, SceneTimeclock, SceneWeird,
} from './Scenes';
import {Soundtrack} from './Soundtrack';
import {TOTAL} from './timeline';

/* =====================================================================
 * SHORT "CLOCK DREAM" (1080×1920, 30 fps) – stile "Shorts animati 2.5D"
 * Montaggio: un'immagine nuova ogni ~2 s, push-in e cambi di espressione sulle parole chiave,
 * transizioni dalla guida (dissolvenza rapida, lampadina, match cut, flash, linea scanner,
 * zoom nella pupilla, whip pan) e loop finale sul primo fotogramma.
 * ===================================================================== */

type In = {type: 'cut' | 'dissolve' | 'flash' | 'scan' | 'whip'; d?: number};
type Seg = {start: number; render: (t: number) => React.ReactNode; in?: In};

export const SEGS: Seg[] = [
  {start: S.intro, render: (t) => <SceneIntro t={t} />},
  {start: S.habit, render: (t) => <SceneHabit t={t} />, in: {type: 'dissolve', d: 0.22}},
  {start: S.postit, render: (t) => <ScenePostit t={t} />, in: {type: 'dissolve', d: 0.2}},
  {start: S.weird, render: (t) => <SceneWeird t={t} />, in: {type: 'cut'}},
  {start: S.black, render: () => null, in: {type: 'cut'}},
  {start: S.dream, render: (t) => <SceneDream t={t} />, in: {type: 'cut'}},
  {start: S.clock, render: (t) => <SceneClock t={t} />, in: {type: 'dissolve', d: 0.25}},
  {start: S.aware, render: (t) => <SceneAware t={t} />, in: {type: 'cut'}},
  {start: S.objection, render: (t) => <SceneObjection t={t} />, in: {type: 'cut'}},
  {start: S.lab, render: (t) => <SceneLab75 t={t} xray={false} />, in: {type: 'dissolve', d: 0.3}},
  {start: S.xray, render: (t) => <SceneLab75 t={t} xray />, in: {type: 'flash'}},
  {start: S.rem, render: (t) => <SceneLab75 t={t} xray={false} />, in: {type: 'scan', d: 0.5}},
  {start: S.paper, render: (t) => <ScenePaper t={t} />, in: {type: 'cut'}},
  {start: S.lab21, render: (t) => <SceneLab21 t={t} close={false} />, in: {type: 'dissolve', d: 0.25}},
  {start: S.answer, render: (t) => <SceneLab21 t={t} close />, in: {type: 'cut'}},
  {start: S.timeclock, render: (t) => <SceneTimeclock t={t} />, in: {type: 'whip', d: 0.3}},
  {start: S.dreamEyes, render: (t) => <SceneDreamEyes t={t} />, in: {type: 'dissolve', d: 0.25}},
  {start: S.loop, render: (t) => <SceneLoop t={t} end={TOTAL} />, in: {type: 'dissolve', d: 0.22}},
];

/** Transizioni usate anche dalla colonna sonora (SFX). */
export const TRANSITIONS = SEGS.slice(1).map((s) => ({at: s.start, type: s.in?.type ?? 'cut', d: s.in?.d ?? 0}));

const Layer: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => <AbsoluteFill style={style}>{children}</AbsoluteFill>;

const Edit: React.FC<{t: number}> = ({t}) => {
  let k = 0;
  for (let i = 0; i < SEGS.length; i++) if (t >= SEGS[i].start) k = i;
  const next = SEGS[k + 1];
  const cur = SEGS[k];
  const out: React.ReactNode[] = [<Layer key={`s${k}`}>{cur.render(t)}</Layer>];
  // transizione in ingresso del segmento successivo: avviene in [start - d, start]
  if (next && next.in && (next.in.d ?? 0) > 0 && t >= next.start - (next.in.d ?? 0)) {
    const d = next.in.d ?? 0;
    const p = ramp(t, next.start - d, next.start, 'power1.inOut');
    if (next.in.type === 'dissolve') {
      out.push(<Layer key={`n${k}`} style={{opacity: p}}>{next.render(t)}</Layer>);
    } else if (next.in.type === 'scan') {
      out.push(
        <Layer key={`n${k}`} style={{clipPath: `inset(0 0 ${(1 - p) * 100}% 0)`}}>
          {next.render(t)}
        </Layer>,
        <div key="scanline" style={{position: 'absolute', left: 0, right: 0, top: p * 1920 - 9, height: 18, background: '#dff8ff', boxShadow: '0 0 40px 18px rgba(120,220,255,0.8)'}} />,
      );
    } else if (next.in.type === 'whip') {
      // whip pan: le due inquadrature scorrono insieme con sfocatura di movimento
      const q = ramp(t, next.start - d, next.start, 'power2.inOut');
      const blur = Math.sin(q * Math.PI) * 30;
      out.length = 0;
      out.push(
        <Layer key={`s${k}`} style={{transform: `translateX(${-q * 1080}px)`, filter: `blur(${blur}px)`}}>{cur.render(t)}</Layer>,
        <Layer key={`n${k}`} style={{transform: `translateX(${(1 - q) * 1080}px)`, filter: `blur(${blur}px)`}}>{next.render(t)}</Layer>,
      );
    }
  }
  return <>{out}</>;
};

/** Flash bianco d'ingresso nella vista a raggi X. */
const Flash: React.FC<{t: number}> = ({t}) => {
  const f = SEGS.find((s) => s.in?.type === 'flash');
  if (!f) return null;
  const o = t < f.start ? ramp(t, f.start - 0.07, f.start) : 1 - ramp(t, f.start, f.start + 0.35, 'power2.out');
  return o > 0 ? <AbsoluteFill style={{background: '#f4fbff', opacity: o * 0.95}} /> : null;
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
    const r = rand(Math.floor(t * 30) * 13 + Math.floor(at * 100))();
    const r2 = rand(Math.floor(t * 30) * 29 + Math.floor(at * 100))();
    dx += (r - 0.5) * 2 * amp * e;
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
      <AbsoluteFill style={{backgroundImage: `url(${staticFile('assets/fx/grain.png')})`, backgroundPosition: `${ox}px ${oy}px`, mixBlendMode: 'overlay', opacity: 0.2}} />
      <AbsoluteFill style={{background: `rgba(255,236,200,${Math.max(0, flick)})`}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 60% at 50% 45%, transparent 55%, rgba(0,0,0,0.62) 100%)'}} />
    </AbsoluteFill>
  );
};

export const ClockDream: React.FC = () => {
  const t = useT();
  const punch = usePunch(t);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{...punch, transformOrigin: '50% 45%'}}>
        <Edit t={t} />
        {t >= S.dream && t < S.aware + 0.2 && <DreamEdge p={0.5} />}
        {t >= S.dreamEyes - 0.25 && t < S.loop && <DreamEdge p={0.45 * clamp((t - S.dreamEyes + 0.25) / 0.25)} />}
      </AbsoluteFill>
      <Flash t={t} />
      <FilmFX />
      <Captions />
      <Soundtrack />
    </AbsoluteFill>
  );
};

export {C};
