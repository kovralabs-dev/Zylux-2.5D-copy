import React from 'react';
import {AbsoluteFill, getInputProps, staticFile, useCurrentFrame} from 'remotion';
import '../../lib/fonts';
import {clamp, mix, rand, ramp, useT} from '../../lib/kit';
import {WaterBall} from '../../lib/space/Astronaut';
import {Captions} from './Captions';
import {PUNCHES, S, SHAKES, TOTAL} from './cues';
import {AntennaScene, CantScene, HandrailScene, HoustonScene, OpenScene, OutsideScene} from './ShotsA';
import {FlipScene, NoseScene, ReachScene, ShakeScene, SticksScene, SunsetScene} from './ShotsB';
import {CrewScene, FollowScene, RailsScene, ReplyScene, TetherScene, TugScene} from './ShotsC';
import {AirlockScene, EqualScene, HatchScene, PressureScene, WATER_LOOP, WipeScene} from './ShotsD';
import {Soundtrack} from './Soundtrack';
import {EDIT, InType} from './transitions';

/* =====================================================================
 * SHORT "SPACE HELMET" (1080×1920, 30 fps): l'astronauta col casco che si riempie d'acqua fuori dalla stazione.
 * Script e voce dell'utente. 24 inquadrature, base 2.5D: casco in primissimo piano, la stazione sopra la Terra, il
 * tramonto orbitale, il buio rotto solo dalle luci del casco, il cavo che riporta alla luce calda del portello.
 * Transizioni nuove: radio, capriola (roll), luce del portello (glow), diaframma del portello (iris), goccia (drop).
 * Loop: l'ultima inquadratura è l'apertura con t − durata, quindi l'ultimo fotogramma coincide col primo.
 * ===================================================================== */

const RENDER: Record<keyof typeof S, (t: number) => React.ReactNode> = {
  open: (t) => <OpenScene t={t} />,
  cant: (t) => <CantScene t={t} />,
  outside: (t) => <OutsideScene t={t} />,
  houston: (t) => <HoustonScene t={t} />,
  handrail: (t) => <HandrailScene t={t} />,
  antenna: (t) => <AntennaScene t={t} />,
  flip: (t) => <FlipScene t={t} />,
  nose: (t) => <NoseScene t={t} />,
  shake: (t) => <ShakeScene t={t} />,
  sticks: (t) => <SticksScene t={t} />,
  sunset: (t) => <SunsetScene t={t} />,
  reach: (t) => <ReachScene t={t} />,
  crew: (t) => <CrewScene t={t} />,
  reply: (t) => <ReplyScene t={t} />,
  tug: (t) => <TugScene t={t} />,
  tether: (t) => <TetherScene t={t} />,
  follow: (t) => <FollowScene t={t} />,
  rails: (t) => <RailsScene t={t} />,
  airlock: (t) => <AirlockScene t={t} />,
  hatch: (t) => <HatchScene t={t} />,
  pressure: (t) => <PressureScene t={t} />,
  equal: (t) => <EqualScene t={t} />,
  wipe: (t) => <WipeScene t={t} />,
  loop: (t) => <OpenScene t={t - TOTAL} />,
};

type Seg = {start: number; render: (t: number) => React.ReactNode; in: {type: InType; d: number}};
export const SEGS: Seg[] = EDIT.map((e) => ({start: S[e.key], render: RENDER[e.key], in: {type: e.type, d: e.d}}));

const Layer: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => <AbsoluteFill style={style}>{children}</AbsoluteFill>;

/** Disturbo radio: righe di scansione, fasce di rumore e lampi verdi. k 0..1 (picco a 0.5). */
const RadioNoise: React.FC<{k: number; t: number}> = ({k, t}) => {
  const a = Math.sin(clamp(k) * Math.PI);
  const r = rand(Math.floor(t * 30) * 7 + 3);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {Array.from({length: 14}, (_, i) => {
        const y = r() * 1920;
        const h = 6 + r() * 60;
        return <rect key={i} x={-20 + r() * 80} y={y} width={1120} height={h} fill={r() > 0.5 ? '#d8ffe6' : '#0a140e'} opacity={a * (0.3 + r() * 0.5)} />;
      })}
      {Array.from({length: 120}, (_, i) => (
        <rect key={`l${i}`} x={0} y={i * 16} width={1080} height={4} fill="#000" opacity={a * 0.35} />
      ))}
      <rect width={1080} height={1920} fill="#7dff9e" opacity={a * 0.12} />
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
    case 'radio': {
      const sh = Math.sin(ql * Math.PI) * 26;
      const st = {transform: `translateX(${(rand(Math.floor(t * 30))() - 0.5) * sh}px)`};
      return (
        <>
          {ql < 0.5 ? <Layer key={`a${tr.prevK}`} style={st}>{a.render(t)}</Layer> : B(st)}
          <RadioNoise k={ql} t={t} />
        </>
      );
    }
    case 'roll': {
      // l'inquadratura gira di 180° con mosso; a metà si passa alla nuova (già "capovolta" nel suo mondo)
      const rot = mix(0, 180, q);
      return (
        <>
          {q < 0.5 ? (
            <Layer key={`a${tr.prevK}`} style={{transform: `rotate(${rot}deg) scale(${1 + Math.sin(q * Math.PI) * 0.25})`, filter: `blur(${blur * 0.6}px)`}}>
              {a.render(t)}
            </Layer>
          ) : (
            B({transform: `rotate(${rot - 180}deg) scale(${1 + Math.sin(q * Math.PI) * 0.25})`, filter: `blur(${blur * 0.6}px)`})
          )}
        </>
      );
    }
    case 'glow': {
      const g = Math.sin(ql * Math.PI);
      return (
        <>
          {[A, B({opacity: ramp(ql, 0.35, 0.65)})]}
          <AbsoluteFill style={{background: 'radial-gradient(circle at 540px 760px, rgba(255,226,160,1) 0px, rgba(255,190,110,0.85) 420px, rgba(255,170,90,0) 1300px)', opacity: g, mixBlendMode: 'screen'}} />
        </>
      );
    }
    case 'iris': {
      // diaframma rotondo: si chiude sul centro del portello e si riapre sulla scena nuova
      const r = ql < 0.5 ? mix(1300, 0, ramp(ql, 0, 0.5, 'power2.in')) : mix(0, 1300, ramp(ql, 0.5, 1, 'power2.out'));
      return (
        <>
          <AbsoluteFill style={{background: '#000'}} />
          {ql < 0.5 ? <Layer key={`a${tr.prevK}`} style={{clipPath: `circle(${r}px at 560px 660px)`}}>{a.render(t)}</Layer> : B({clipPath: `circle(${r}px at 390px 560px)`})}
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            <circle cx={ql < 0.5 ? 560 : 390} cy={ql < 0.5 ? 660 : 560} r={Math.max(0, r)} fill="none" stroke="#3a2216" strokeWidth={22} />
          </svg>
        </>
      );
    }
    case 'drop': {
      // entra nella sfera d'acqua dell'ultima scena e ne esce nel casco dell'apertura (stessa forma tonda)
      const za = mix(1, 9, ramp(ql, 0, 0.62, 'power2.in'));
      const zb = mix(1.6, 1, ramp(ql, 0.45, 1, 'power2.out'));
      const ox = WATER_LOOP.x;
      const oy = WATER_LOOP.y;
      return (
        <>
          <Layer key={`a${tr.prevK}`} style={{transform: `scale(${za})`, transformOrigin: `${ox}px ${oy}px`, filter: `blur(${Math.sin(ql * Math.PI) * 6}px)`}}>
            {a.render(t)}
          </Layer>
          {B({opacity: ramp(ql, 0.45, 0.75), transform: `scale(${zb})`, transformOrigin: '540px 760px'})}
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: Math.sin(ql * Math.PI) * 0.7}}>
            <WaterBall x={540} y={900} r={mix(200, 1300, ql)} t={t} seed={8} />
          </svg>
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
  SHAKES.forEach((p) => kick(p, 22, 0.05));
  return {transform: `translate(${dx}px, ${dy}px) scale(${scale})`};
};

/** Pellicola: grana leggera, vignettatura fredda. */
const FilmFX: React.FC = () => {
  const frame = useCurrentFrame();
  const r = rand(frame * 7919 + 13);
  const ox = Math.floor(r() * 512);
  const oy = Math.floor(r() * 512);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{backgroundImage: `url(${staticFile('assets/fx/grain.png')})`, backgroundPosition: `${ox}px ${oy}px`, mixBlendMode: 'overlay', opacity: 0.14}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 82% 66% at 50% 44%, transparent 58%, rgba(4,8,20,0.55) 100%)'}} />
    </AbsoluteFill>
  );
};

export const SpaceHelmet: React.FC = () => {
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
