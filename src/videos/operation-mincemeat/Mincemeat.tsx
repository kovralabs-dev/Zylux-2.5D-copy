import React from 'react';
import {AbsoluteFill, getInputProps, staticFile, useCurrentFrame} from 'remotion';
import '../../lib/fonts';
import {FONT_STAMP} from '../../lib/fonts';
import {clamp, rand, ramp, useT} from '../../lib/kit';
import {Captions} from './Captions';
import {C, LETTERBOX, PUNCHES, S, SHAKES} from './cues';
import {SCENES1} from './segs1';
import {SCENES2} from './segs2';
import {SCENES3} from './segs3';
import {SCENES4} from './segs4';
import {SCENES5} from './segs5';
import {Soundtrack} from './Soundtrack';
import type {Seg} from './segTypes';
import {EDIT} from './transitions';

/* =====================================================================
 * VIDEO LUNGO "OPERATION MINCEMEAT" (1920×1080, 30 fps, ~8:25)
 * Base 2.5D (scenografie dipinte, parallasse, luce di lampada) + momenti 3D (tavolo operativo, mare, sbarco).
 * Transizioni base: taglio, dissolvenza rapida, whip, flash, dip to black.
 * Transizioni nuove nate dagli oggetti della storia: il TIMBRO che sbatte sullo schermo (stamp), la CARTELLINA
 * che si chiude e si riapre (folder), l'OTTURATORE della macchina fotografica (shutter), il PERISCOPIO (periscope),
 * l'ONDA del mare (wave), il FOGLIO che scorre sul tavolo (paper).
 * ===================================================================== */

const SCENES: Record<string, (t: number) => React.ReactNode> = {...SCENES1, ...SCENES2, ...SCENES3, ...SCENES4, ...SCENES5};
export const SEGS: Seg[] = EDIT.map((e) => ({start: S[e.key], render: SCENES[e.key], in: {type: e.type, d: e.d, label: e.label}})).sort((a, b) => a.start - b.start);

const Layer: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => <AbsoluteFill style={style}>{children}</AbsoluteFill>;

const W = 1920;
const H = 1080;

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
  const blur = Math.sin(q * Math.PI) * 26;
  switch (next.in.type) {
    case 'dissolve':
      out.push(<Layer key={`n${k}`} style={{opacity: q}}>{next.render(t)}</Layer>);
      break;
    case 'flash':
      if (q > 0.5) out.push(<Layer key={`n${k}`}>{next.render(t)}</Layer>);
      out.push(<AbsoluteFill key="flash" style={{background: '#fff4d0', opacity: Math.sin(q * Math.PI) * 0.95}} />);
      break;
    case 'dip':
      if (q > 0.5) out.push(<Layer key={`n${k}`}>{next.render(t)}</Layer>);
      out.push(<AbsoluteFill key="dip" style={{background: '#000', opacity: Math.sin(q * Math.PI)}} />);
      break;
    case 'whip':
    case 'whipUp':
    case 'whipL': {
      const ax = next.in.type === 'whipUp' ? 'Y' : 'X';
      const dist = next.in.type === 'whipUp' ? H : W;
      const sg = next.in.type === 'whipL' ? 1 : -1;
      out.length = 0;
      out.push(
        <Layer key={`s${k}`} style={{transform: `translate${ax}(${sg * q * dist}px)`, filter: `blur(${blur}px)`}}>{cur.render(t)}</Layer>,
        <Layer key={`n${k}`} style={{transform: `translate${ax}(${-sg * (1 - q) * dist}px)`, filter: `blur(${blur}px)`}}>{next.render(t)}</Layer>,
      );
      break;
    }
    case 'stamp': {
      // un grande timbro rosso sbatte sullo schermo: all'impatto si passa alla scena nuova, poi il timbro sbiadisce
      const hit = 0.45;
      if (ql >= hit) out.push(<Layer key={`n${k}`}>{next.render(t)}</Layer>);
      const fall = ramp(ql, 0, hit, 'power3.in');
      const fade = 1 - ramp(ql, hit + 0.15, 1);
      const sc = 2.6 - 1.6 * fall;
      const label = next.in.label ?? 'TOP SECRET';
      out.push(
        <svg key="stamp" width={W} height={H} style={{position: 'absolute', inset: 0}}>
          <g transform={`translate(960 540) rotate(-10) scale(${sc})`} opacity={(0.25 + 0.75 * fall) * fade}>
            <rect x={-label.length * 44 - 50} y={-95} width={label.length * 88 + 100} height={190} rx={18} fill="none" stroke="#b3261e" strokeWidth={18} />
            <text x={0} y={52} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={150} fill="#b3261e" letterSpacing={8}>{label}</text>
          </g>
        </svg>,
      );
      break;
    }
    case 'folder': {
      // la copertina di una cartellina manila si chiude sulla scena (ruota dal bordo sinistro) e si riapre sull'altra
      const closing = ql < 0.5;
      const a = closing ? 90 - ramp(ql, 0, 0.5, 'power2.in') * 90 : -ramp(ql, 0.5, 1, 'power2.out') * 90;
      if (!closing) out.length = 0, out.push(<Layer key={`n${k}`}>{next.render(t)}</Layer>);
      out.push(
        <div key="folder" style={{position: 'absolute', inset: 0, perspective: 2200, perspectiveOrigin: '50% 50%'}}>
          <div style={{position: 'absolute', inset: 0, transformOrigin: closing ? '0% 50%' : '100% 50%', transform: `rotateY(${closing ? -a : -a}deg)`, background: '#d8b878', boxShadow: '0 0 80px rgba(0,0,0,0.6)'}}>
            <svg width={W} height={H}>
              <rect x={40} y={40} width={W - 80} height={H - 80} fill="none" stroke="#a88a50" strokeWidth={6} />
              <rect x={660} y={430} width={600} height={160} fill="#f3ead2" stroke="#3a2216" strokeWidth={5} />
              <text x={960} y={535} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={64} fill="#b3261e">{next.in.label ?? 'MOST SECRET'}</text>
            </svg>
          </div>
        </div>,
      );
      break;
    }
    case 'shutter': {
      // otturatore a lamelle: si chiude a cerchio e si riapre sulla scena nuova
      const r = ql < 0.5 ? (1 - ramp(ql, 0, 0.5, 'power2.in')) * 1150 : ramp(ql, 0.5, 1, 'power2.out') * 1150;
      if (ql >= 0.5) out.length = 0, out.push(<Layer key={`n${k}`}>{next.render(t)}</Layer>);
      const rot = ql * 120;
      out.push(
        <svg key="shut" width={W} height={H} style={{position: 'absolute', inset: 0}}>
          <defs>
            <mask id="shutmask">
              <rect width={W} height={H} fill="#fff" />
              <polygon points={Array.from({length: 6}, (_, i) => `${960 + Math.cos((i / 6) * Math.PI * 2 + (rot * Math.PI) / 180) * r},${540 + Math.sin((i / 6) * Math.PI * 2 + (rot * Math.PI) / 180) * r}`).join(' ')} fill="#000" />
            </mask>
          </defs>
          <rect width={W} height={H} fill="#0c0c0e" mask="url(#shutmask)" />
          {Array.from({length: 6}, (_, i) => {
            const a = (i / 6) * Math.PI * 2 + (rot * Math.PI) / 180;
            return <line key={i} x1={960 + Math.cos(a) * r} y1={540 + Math.sin(a) * r} x2={960 + Math.cos(a + 1.1) * 2200} y2={540 + Math.sin(a + 1.1) * 2200} stroke="#2a2a30" strokeWidth={6} />;
          })}
        </svg>,
      );
      break;
    }
    case 'periscope': {
      // la scena nuova appare dentro il cerchio del periscopio con il reticolo, che si allarga
      const r = 120 + Math.pow(ql, 2) * 1300;
      out.push(
        <Layer key={`n${k}`} style={{clipPath: `circle(${r}px at 960px 540px)`}}>{next.render(t)}</Layer>,
        <svg key="peri" width={W} height={H} style={{position: 'absolute', inset: 0}} opacity={1 - ramp(ql, 0.7, 1)}>
          <circle cx={960} cy={540} r={r} fill="none" stroke="#0a0a0a" strokeWidth={40} />
          <path d={`M ${960 - r} 540 L ${960 + r} 540 M 960 ${540 - r} L 960 ${540 + r}`} stroke="#0a0a0a" strokeWidth={4} opacity={0.7} />
          {Array.from({length: 9}, (_, i) => <line key={i} x1={960 - r * 0.6 + i * r * 0.15} x2={960 - r * 0.6 + i * r * 0.15} y1={530} y2={550} stroke="#0a0a0a" strokeWidth={4} />)}
        </svg>,
      );
      break;
    }
    case 'wave': {
      // un'onda sale dal basso, copre l'inquadratura e scopre quella nuova
      const up = ql < 0.5 ? ramp(ql, 0, 0.5, 'power2.in') : 1 - ramp(ql, 0.5, 1, 'power2.out');
      if (ql >= 0.5) out.length = 0, out.push(<Layer key={`n${k}`}>{next.render(t)}</Layer>);
      const y = H - up * (H + 200);
      const crest = (x: number) => y + Math.sin(x / 140 + ql * 12) * 40;
      const d = `M 0 ${crest(0)} ${Array.from({length: 21}, (_, i) => `L ${i * 96} ${crest(i * 96)}`).join(' ')} L ${W} ${H + 400} L 0 ${H + 400} Z`;
      out.push(
        <svg key="wave" width={W} height={H} style={{position: 'absolute', inset: 0}}>
          <path d={d} fill="#1d3a54" />
          <path d={d} fill="none" stroke="#cfe6f0" strokeWidth={18} opacity={0.8} />
        </svg>,
      );
      break;
    }
    case 'paper': {
      // la scena nuova arriva da destra come un foglio fatto scivolare sul tavolo
      const x = (1 - ramp(ql, 0, 1, 'power3.out')) * W * 1.05;
      const rot = (1 - q) * 8;
      out.push(
        <Layer key={`n${k}`} style={{transform: `translateX(${x}px) rotate(${rot}deg)`, boxShadow: '-30px 20px 60px rgba(0,0,0,0.6)'}}>
          {next.render(t)}
        </Layer>,
      );
      break;
    }
    default:
      break;
  }
  return <>{out}</>;
};

/** Punch di camera (zoom 3,5% + scossa) sulle parole chiave e sugli impatti. */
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

/** Pellicola: grana, vignettatura calda, leggero flicker; bande nere nei climax. */
const FilmFX: React.FC<{t: number}> = ({t}) => {
  const frame = useCurrentFrame();
  const r = rand(frame * 7919 + 13);
  const ox = Math.floor(r() * 512);
  const oy = Math.floor(r() * 512);
  const flick = (r() - 0.5) * 0.03;
  let lb = 0;
  for (const [a, b] of LETTERBOX) lb = Math.max(lb, clamp(Math.min((t - a) / 0.35, (b - t) / 0.35), 0, 1));
  const bar = ramp(lb, 0, 1, 'power2.inOut') * 120;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{backgroundImage: `url(${staticFile('assets/fx/grain.png')})`, backgroundPosition: `${ox}px ${oy}px`, mixBlendMode: 'overlay', opacity: 0.2}} />
      <AbsoluteFill style={{background: `rgba(255,220,170,${Math.max(0, flick)})`}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 78% 72% at 50% 48%, transparent 58%, rgba(8,4,0,0.6) 100%)'}} />
      {bar > 0.5 && (
        <>
          <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: bar, background: '#000'}} />
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: bar, background: '#000'}} />
        </>
      )}
    </AbsoluteFill>
  );
};

export const Mincemeat: React.FC = () => {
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
