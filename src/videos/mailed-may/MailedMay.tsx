import React from 'react';
import {AbsoluteFill, getInputProps, staticFile, useCurrentFrame} from 'remotion';
import '../../lib/fonts';
import {OUT} from '../../lib/Character';
import {FONT_STAMP} from '../../lib/fonts';
import {clamp, mix, rand, ramp, useT} from '../../lib/kit';
import {Locomotive, MailCar, ShipTag, SteamPuffs} from '../../lib/setsIdaho1914';
import {Captions} from './Captions';
import {PUNCHES, S, SHAKES, TOTAL} from './cues';
import {LimitScene, OpenScene, RulesScene, TicketScene, TripScene, WeighScene, YearScene} from './Scenes1';
import {BetterScene, ChicksScene, NothingScene, PaperworkScene, StampsScene} from './Scenes2';
import {BanScene, CousinScene, DoorScene, MailcarScene, OthersScene, SpecialScene, TrainScene} from './Scenes3';
import {Soundtrack} from './Soundtrack';
import {EDIT, InType} from './transitions';

/* =====================================================================
 * SHORT "MAILED MAY" (1080×1920, 30 fps) – Idaho, 1914: i genitori spediscono la figlia per posta dai nonni.
 * Base 2.5D; richiesta dell'utente per questo video: braccia e gambe animate meglio → rig v2 (gomiti, ginocchia,
 * piedi, peso, inclinazione), pose a chiave con anticipazione e assestamento (lib/pose.ts), cinematica inversa del
 * braccio (la mano raggiunge timbri, francobolli, pagine, la porta), movimento secondario (gomiti, testa, trecce).
 * Transizioni nuove nate dagli oggetti dello script: la cartolina che si gira (postcard), la busta che si chiude e
 * si riapre (envelope), il timbro postale sullo schermo (stamp), la locomotiva che passa davanti alla camera (train),
 * il cartellino di May che dondola davanti alla camera (tag, il loop).
 * Loop: l'ultima inquadratura è l'apertura con t − durata, quindi l'ultimo fotogramma coincide col primo.
 * ===================================================================== */

const RENDER: Record<keyof typeof S, (t: number) => React.ReactNode> = {
  open: (t) => <OpenScene t={t} />,
  ticket: (t) => <TicketScene t={t} />,
  year: (t) => <YearScene t={t} />,
  trip: (t) => <TripScene t={t} />,
  rules: (t) => <RulesScene t={t} />,
  limit: (t) => <LimitScene t={t} />,
  weigh: (t) => <WeighScene t={t} />,
  nothing: (t) => <NothingScene t={t} />,
  stamps: (t) => <StampsScene t={t} />,
  better: (t) => <BetterScene t={t} />,
  paperwork: (t) => <PaperworkScene t={t} />,
  chicks: (t) => <ChicksScene t={t} />,
  train: (t) => <TrainScene t={t} />,
  mailcar: (t) => <MailcarScene t={t} />,
  cousin: (t) => <CousinScene t={t} />,
  door: (t) => <DoorScene t={t} />,
  others: (t) => <OthersScene t={t} />,
  ban: (t) => <BanScene t={t} />,
  special: (t) => <SpecialScene t={t} />,
  loop: (t) => <OpenScene t={t - TOTAL} />,
};

type Seg = {start: number; render: (t: number) => React.ReactNode; in: {type: InType; d: number}};
export const SEGS: Seg[] = EDIT.map((e) => ({start: S[e.key], render: RENDER[e.key], in: {type: e.type, d: e.d}}));

const Layer: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => <AbsoluteFill style={style}>{children}</AbsoluteFill>;

/** Il retro di una busta (transizione "envelope"): carta, pieghe in diagonale, lembo (flap 1 aperto → 0 chiuso), francobollo. */
const EnvelopeBack: React.FC<{y: number; flap: number}> = ({y, flap}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    <g transform={`translate(0 ${y})`}>
      <rect x={-20} y={0} width={1120} height={1940} fill="#efe1bd" stroke={OUT} strokeWidth={12} />
      <path d="M -20 1940 L 540 1000 L 1100 1940" stroke="#c9b48a" strokeWidth={8} fill="none" />
      <path d="M -20 0 L 540 900 L 1100 0" stroke="#d9c49a" strokeWidth={6} fill="none" opacity={0.6} />
      <g transform={`translate(0 0) scale(1 ${mix(-0.55, 1, 1 - flap)})`}>
        <path d="M -20 0 L 540 980 L 1100 0 Z" fill="#e6d4a8" stroke={OUT} strokeWidth={12} strokeLinejoin="round" />
      </g>
      <g transform="translate(860 1500) rotate(4)">
        <rect x={-80} y={-96} width={160} height={192} fill="#fbf4e2" stroke={OUT} strokeWidth={6} />
        <rect x={-66} y={-82} width={132} height={164} fill="#b8433a" />
        <text x={0} y={60} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={40} fill="#fbf4e2">2¢</text>
      </g>
      <text x={300} y={1420} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={54} fill="#3a4a7a" opacity={0.8}>PARCEL POST</text>
    </g>
  </svg>
);

/** Timbro postale gigante (transizione "stamp"): cerchio con la data e le onde. k 0..1 = arrivo, o = opacità. */
const Postmark: React.FC<{k: number; o: number; text?: string}> = ({k, o, text = 'GRANGEVILLE · IDA.'}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    <g transform={`translate(520 900) rotate(-12) scale(${1 + (1 - k) * 1.6})`} opacity={o * (0.3 + 0.7 * k)}>
      <circle r={330} fill="none" stroke="#1d2a5a" strokeWidth={26} />
      <circle r={250} fill="none" stroke="#1d2a5a" strokeWidth={12} />
      <text y={-120} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={58} fill="#1d2a5a">{text}</text>
      <text y={40} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={110} fill="#1d2a5a">FEB 19</text>
      <text y={170} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={90} fill="#1d2a5a">1914</text>
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M 360 ${-160 + i * 80} q 90 -40 180 0 t 180 0 t 180 0`} stroke="#1d2a5a" strokeWidth={22} fill="none" />)}
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M -1100 ${-160 + i * 80} q 90 -40 180 0 t 180 0 t 180 0 t 180 0`} stroke="#1d2a5a" strokeWidth={22} fill="none" />)}
    </g>
  </svg>
);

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
    case 'postcard': {
      // l'inquadratura è una cartolina: si gira su se stessa (asse verticale) e dietro c'è la scena nuova
      const ang = q * 180;
      const sc = 1 - Math.sin(q * Math.PI) * 0.18;
      const front = ang < 90;
      return (
        <>
          <AbsoluteFill style={{background: '#3a2414'}} />
          <Layer key={front ? `a${tr.prevK}` : `b${tr.prevK}`} style={{transform: `perspective(2400px) rotateY(${front ? ang : ang - 180}deg) scale(${sc})`, boxShadow: '0 40px 90px rgba(0,0,0,0.6)', outline: `${Math.sin(q * Math.PI) * 30}px solid #f4e6c4`}}>
            {front ? a.render(t) : b.render(t)}
          </Layer>
        </>
      );
    }
    case 'envelope': {
      // la busta sale dal basso e copre la scena, il lembo si chiude; poi la busta scende e scopre la scena nuova
      const up = ramp(ql, 0, 0.4, 'power3.out');
      const close = ramp(ql, 0.38, 0.5, 'power2.in');
      const down = ramp(ql, 0.6, 1, 'power3.in');
      const y = ql < 0.6 ? mix(1960, -10, up) : mix(-10, 1990, down);
      return (
        <>
          {ql < 0.5 ? A : B()}
          <EnvelopeBack y={y} flap={ql < 0.5 ? 1 - close : 0} />
        </>
      );
    }
    case 'stamp': {
      // il timbro postale si stampa sullo schermo: taglio sotto l'inchiostro, che poi sbiadisce
      const kk = ramp(ql, 0, 0.42, 'power3.in');
      const o = 1 - ramp(ql, 0.6, 1);
      return (
        <>
          {ql < 0.45 ? A : B()}
          <Postmark k={kk} o={o} />
        </>
      );
    }
    case 'train': {
      // la locomotiva (e il vagone postale) passa davanti alla camera da sinistra a destra tra gli sbuffi di vapore
      const x = mix(-1500, 2600, ramp(ql, 0, 1, 'power1.inOut'));
      return (
        <>
          {ql < 0.5 ? A : B()}
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            <g style={{filter: 'blur(3px)'}}>
              <SteamPuffs x={x + 120} y={500} t={t} speed={1.6} s={2.4} n={10} />
              <MailCar x={x - 2300} y={1900} t={t} speed={2} s={2.6} />
              <Locomotive x={x} y={1900} t={t} speed={2} s={2.6} />
            </g>
          </svg>
        </>
      );
    }
    case 'tag': {
      // il cartellino di May dondola davanti alla camera (pendolo) e lo copre per un attimo
      const sw = mix(-70, 60, ramp(ql, 0, 1, 'power1.inOut'));
      return (
        <>
          {ql < 0.5 ? A : B()}
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            <g transform={`translate(540 -500) rotate(${sw})`}>
              <line x1={0} y1={0} x2={0} y2={700} stroke="#d9cfb4" strokeWidth={16} />
              <g transform="translate(0 700) scale(6.4)">
                <ShipTag lines={['PARCEL POST', 'TO GRANDMA', 'LEWISTON, IDA.']} w={150} h={104} string={0} />
              </g>
            </g>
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

export const MailedMay: React.FC = () => {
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

