import React, {useId} from 'react';
import {OUT} from './Character';
import {FONT_TITLE} from './fonts';
import {Glow, LightBeam, fbm} from './fx';
import {clamp, mix, rand} from './kit';

/* =====================================================================
 * SCENOGRAFIE DELLA CACCIA DEL 1807 (Short "Napoleon and the Bunnies"), in coordinate del mondo 1080×1920.
 * Luce "marchio": il sole caldo del primo pomeriggio con i raggi nel pulviscolo (all'aperto) e la lanterna (nella tenda).
 * Palette calda: prato verde bottiglia e oliva, boschi scuri, cielo albicocca, blu/bianco/rosso solo nei dettagli.
 * L'erba ondeggia nel vento e si piega quando ci passa un coniglio o una persona (push), poi torna su.
 * ===================================================================== */

const uid = () => useId().replace(/[^a-zA-Z0-9]/g, '');

/** Cielo d'estate (albicocca → crema) con sole, nuvole tonde che passano e bosco lontano. */
export const MeadowSky: React.FC<{t: number; horizon?: number; sunX?: number; sunY?: number; x0?: number; w?: number; rays?: number; forest?: boolean}> = ({
  t, horizon = 900, sunX = 820, sunY = 520, x0 = -400, w = 1900, rays = 0.5, forest = true,
}) => {
  const id = uid();
  const r = rand(17);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e7ab6c" />
          <stop offset="0.55" stopColor="#f3cf94" />
          <stop offset="1" stopColor="#fbecc8" />
        </linearGradient>
      </defs>
      <rect x={x0} y={-900} width={w} height={horizon + 920} fill={`url(#${id}s)`} />
      <Glow x={sunX} y={sunY} r={560} color="#fff2c8" o={0.8} id={`${id}g`} />
      <circle cx={sunX} cy={sunY} r={70} fill="#fff8e2" />
      {rays > 0 &&
        Array.from({length: 7}, (_, i) => (
          <LightBeam key={i} id={`${id}r${i}`} x={sunX} y={sunY} topW={20} botW={280} h={1700} rot={-80 + i * 24 + Math.sin(t * 0.3 + i) * 2} color="#fff0c4" o={0.13 * rays} t={t + i} />
        ))}
      {/* nuvole tonde che passano lente */}
      {Array.from({length: 5}, (_, i) => {
        const y = 120 + i * 120 + r() * 60;
        const cx = x0 + ((r() * w + t * (6 + i * 2)) % (w + 400)) - 200;
        const s = 0.6 + r() * 0.7;
        return (
          <g key={i} transform={`translate(${cx} ${y}) scale(${s})`} opacity={0.75}>
            <ellipse cx={0} cy={0} rx={150} ry={40} fill="#fff6e2" />
            <circle cx={-60} cy={-24} r={52} fill="#fff6e2" />
            <circle cx={20} cy={-44} r={66} fill="#fff6e2" />
            <circle cx={90} cy={-18} r={44} fill="#fff6e2" />
            <ellipse cx={0} cy={18} rx={150} ry={16} fill="#f2d4a6" opacity={0.6} />
          </g>
        );
      })}
      {forest && <ForestLine x0={x0} w={w} y={horizon + 10} t={t} seed={3} s={1} haze={0.45} />}
    </g>
  );
};

/** Fila di alberi (querce e betulle) sull'orizzonte; haze = foschia calda della distanza. */
export const ForestLine: React.FC<{x0: number; w: number; y: number; t: number; seed?: number; s?: number; haze?: number}> = ({x0, w, y, t, seed = 1, s = 1, haze = 0.3}) => {
  const r = rand(seed * 31 + 7);
  const crowns: React.ReactNode[] = [];
  const birches: React.ReactNode[] = [];
  for (let x = x0; x < x0 + w; x += (70 + r() * 70) * s) {
    const h = (120 + r() * 120) * s;
    const sway = fbm(t * 0.4 + x * 0.01, seed) * 3 * s;
    const col = r() < 0.5 ? '#4f6a3a' : '#5d7a42';
    crowns.push(
      <g key={x}>
        <circle cx={x + sway} cy={y - h} r={(60 + r() * 30) * s} fill={col} />
        <circle cx={x - 40 * s + sway} cy={y - h * 0.7} r={(50 + r() * 20) * s} fill={col} />
        <circle cx={x + 44 * s + sway} cy={y - h * 0.72} r={(48 + r() * 20) * s} fill={col} />
        <circle cx={x + 10 * s + sway} cy={y - h * 1.15} r={(36 + r() * 16) * s} fill="#6f8c4c" opacity={0.7} />
      </g>,
    );
    if (r() < 0.35) birches.push(<path key={`b${x}`} d={`M ${x + 30 * s} ${y + 4} L ${x + 34 * s + sway} ${y - h * 0.9}`} stroke="#f4efe2" strokeWidth={8 * s} />);
  }
  return (
    <g>
      <rect x={x0} y={y - 40 * s} width={w} height={60 * s} fill="#4a6236" />
      {crowns}
      {birches}
      <rect x={x0} y={y - 320 * s} width={w} height={340 * s} fill="#f3d9a8" opacity={haze} />
    </g>
  );
};

export type Push = {x: number; y: number; r?: number; k?: number};

/** Prato: fascia d'erba con ciuffi in file (più grandi verso la camera), fiori di campo; si piega dove passa qualcuno. */
export const Meadow: React.FC<{t: number; y0: number; y1: number; rows?: number; x0?: number; w?: number; push?: Push[]; seed?: number; flowers?: number; dark?: number; gap?: number; hScale?: number}> = ({
  t, y0, y1, rows = 6, x0 = -400, w = 1900, push = [], seed = 1, flowers = 0.12, dark = 0, gap = 26, hScale = 1,
}) => {
  const id = uid();
  const r = rand(seed * 13 + 5);
  const out: React.ReactNode[] = [];
  out.push(
    <defs key="d">
      <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={dark ? '#5f7a3a' : '#8fa850'} />
        <stop offset="1" stopColor={dark ? '#3c5226' : '#587a30'} />
      </linearGradient>
    </defs>,
  );
  out.push(<rect key="band" x={x0} y={y0 - 20} width={w} height={Math.max(y1 - y0 + 220, 2600 - y0)} fill={`url(#${id}f)`} />);
  // chiazze di luce e ombra sul prato
  for (let i = 0; i < 9; i++) {
    out.push(<ellipse key={`p${i}`} cx={x0 + r() * w} cy={mix(y0, y1, r())} rx={120 + r() * 220} ry={20 + r() * 30} fill={r() < 0.5 ? '#a8bd62' : '#4f6c2c'} opacity={0.35} />);
  }
  for (let k = 0; k < rows; k++) {
    const u = rows === 1 ? 1 : k / (rows - 1);
    const ry = mix(y0, y1, Math.pow(u, 1.3));
    const sc = mix(0.45, 1.3, u);
    const step = gap * sc;
    const tufts: React.ReactNode[] = [];
    for (let x = x0 + r() * step; x < x0 + w; x += step * (0.7 + r() * 0.6)) {
      const wind = fbm(t * 0.8 + x * 0.004 + k * 0.5, seed) * 14 + Math.sin(t * 1.6 + x * 0.012) * 3;
      let bend = wind;
      let flat = 0;
      for (const p of push) {
        const R = (p.r ?? 110) * Math.max(sc, 0.6);
        const dy = Math.abs(p.y - ry);
        if (dy > 130) continue;
        const dx = x - p.x;
        if (Math.abs(dx) > R) continue;
        const f = Math.pow(1 - Math.abs(dx) / R, 1.5) * (1 - dy / 130);
        bend += Math.sign(dx || 1) * f * 60 * (p.k ?? 1);
        flat = Math.max(flat, f * (p.k ?? 1));
      }
      const h = (46 + r() * 30) * sc * hScale * (1 - flat * 0.4);
      const col = r() < 0.5 ? (dark ? '#4c6a2c' : '#6f9a3a') : dark ? '#3e5a24' : '#5b8530';
      const blades = [-1, 0, 1].map((b) => {
        const a = ((bend + b * 16) * Math.PI) / 180;
        const bx = x + b * 6 * sc;
        const tx = bx + Math.sin(a) * h * (b === 0 ? 1.15 : 0.9);
        const ty = ry - Math.cos(a) * h * (b === 0 ? 1.15 : 0.9);
        const mx = bx + Math.sin(a * 0.4) * h * 0.5;
        const my = ry - h * 0.5;
        return <path key={b} d={`M ${bx - 4 * sc} ${ry} Q ${mx} ${my} ${tx} ${ty} Q ${mx + 4 * sc} ${my} ${bx + 4 * sc} ${ry} Z`} fill={col} />;
      });
      const fl = r() < flowers ? r() : -1;
      tufts.push(
        <g key={x}>
          {blades}
          {fl >= 0 && (
            <g transform={`translate(${x + Math.sin((bend * Math.PI) / 180) * h} ${ry - h * 0.95}) scale(${sc})`}>
              {fl < 0.45 ? (
                <g>
                  {[0, 1, 2, 3, 4, 5].map((i) => <ellipse key={i} cx={Math.cos((i * Math.PI) / 3) * 9} cy={Math.sin((i * Math.PI) / 3) * 9} rx={7} ry={4} transform={`rotate(${i * 60} ${Math.cos((i * Math.PI) / 3) * 9} ${Math.sin((i * Math.PI) / 3) * 9})`} fill="#fffaf0" />)}
                  <circle r={5} fill="#f2c23a" />
                </g>
              ) : fl < 0.75 ? (
                <g>
                  <circle r={11} fill="#d8452f" />
                  <circle r={4} fill="#2a1a12" />
                </g>
              ) : (
                <circle r={7} fill="#f6d34a" />
              )}
            </g>
          )}
        </g>,
      );
    }
    out.push(<g key={k}>{tufts}</g>);
  }
  return <g>{out}</g>;
};

/** Il tricolore che sventola (bande verticali blu, bianco, rosso), asta a sinistra. */
export const Flag: React.FC<{t: number; w?: number; h?: number; pole?: number; seed?: number; wind?: number}> = ({t, w = 240, h = 160, pole = 420, seed = 1, wind = 1}) => {
  const wave = (x: number) => Math.sin(x / w * 5 - t * 6 * wind + seed) * 12 * (x / w) * wind;
  const band = (a: number, b: number, c: string) => {
    const xa = a * w;
    const xb = b * w;
    const top = `M ${xa} ${wave(xa)} Q ${(xa + xb) / 2} ${wave((xa + xb) / 2) - 2} ${xb} ${wave(xb)}`;
    const bot = `L ${xb} ${h + wave(xb)} Q ${(xa + xb) / 2} ${h + wave((xa + xb) / 2) + 2} ${xa} ${h + wave(xa)} Z`;
    return <path d={`${top} ${bot}`} fill={c} />;
  };
  return (
    <g>
      <rect x={-8} y={-pole + h} width={16} height={pole} rx={6} fill="#6b4a2e" stroke={OUT} strokeWidth={6} />
      <circle cx={0} cy={-pole + h - 6} r={14} fill="#e2b84a" stroke={OUT} strokeWidth={5} />
      <g transform={`translate(8 ${-pole + h + 6})`}>
        {band(0, 0.34, '#2d4f9a')}
        {band(0.33, 0.67, '#fbf6ea')}
        {band(0.66, 1, '#c0392b')}
        <path d={`M 0 ${wave(0)} Q ${w / 2} ${wave(w / 2)} ${w} ${wave(w)} L ${w} ${h + wave(w)} Q ${w / 2} ${h + wave(w / 2)} 0 ${h + wave(0)} Z`} fill="none" stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
        {[0.25, 0.55, 0.85].map((u) => <path key={u} d={`M ${u * w} ${wave(u * w) + 6} L ${u * w} ${h + wave(u * w) - 6}`} stroke="#000" strokeWidth={14} opacity={0.08 + 0.08 * Math.sin(t * 6 - u * 5)} />)}
      </g>
    </g>
  );
};

/** Padiglione da campo a strisce blu e bianche con la mantovana smerlata e la bandiera in cima. Origine = centro della base. */
export const HuntTent: React.FC<{t: number; w?: number; h?: number; open?: number}> = ({t, w = 520, h = 520, open = 0.6}) => {
  const id = uid();
  const half = w / 2;
  return (
    <g>
      <defs>
        <pattern id={`${id}p`} width={64} height={64} patternUnits="userSpaceOnUse">
          <rect width={64} height={64} fill="#f6efe0" />
          <rect width={32} height={64} fill="#3a5c9e" />
        </pattern>
      </defs>
      <ellipse cx={0} cy={6} rx={half + 40} ry={26} fill="#000" opacity={0.2} />
      {/* pareti */}
      <path d={`M ${-half} 0 L ${-half + 30} ${-h * 0.55} L ${half - 30} ${-h * 0.55} L ${half} 0 Z`} fill={`url(#${id}p)`} stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
      {/* ingresso aperto */}
      <path d={`M ${-w * 0.16 * open} 0 L 0 ${-h * 0.5} L ${w * 0.16 * open} 0 Z`} fill="#2a1d14" />
      <path d={`M 0 ${-h * 0.5} L ${-w * 0.16 * open} 0 M 0 ${-h * 0.5} L ${w * 0.16 * open} 0`} stroke={OUT} strokeWidth={6} />
      {/* tetto conico */}
      <path d={`M ${-half - 20} ${-h * 0.55} L 0 ${-h} L ${half + 20} ${-h * 0.55} Z`} fill={`url(#${id}p)`} stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
      {/* mantovana smerlata con gallone d'oro */}
      <path
        d={`M ${-half - 20} ${-h * 0.55} ${Array.from({length: 9}, (_, i) => {
          const x0 = -half - 20 + (i * (w + 40)) / 9;
          const x1 = x0 + (w + 40) / 9;
          return `Q ${(x0 + x1) / 2} ${-h * 0.55 + 46} ${x1} ${-h * 0.55}`;
        }).join(' ')} Z`}
        fill="#c0392b" stroke={OUT} strokeWidth={7} strokeLinejoin="round"
      />
      <path d={`M ${-half - 20} ${-h * 0.55 + 4} L ${half + 20} ${-h * 0.55 + 4}`} stroke="#e2b84a" strokeWidth={8} />
      <g transform={`translate(0 ${-h - 4})`}>
        <Flag t={t} w={110} h={72} pole={150} seed={4} />
      </g>
    </g>
  );
};

/** Gabbia/conigliera di legno: porta a listelli incernierata in basso. open 0..1 = la porta cade in avanti. eyes = occhi nel buio. */
export const Hutch: React.FC<{t: number; w?: number; h?: number; open?: number; eyes?: number; seed?: number; mesh?: boolean}> = ({t, w = 240, h = 180, open = 0, eyes = 1, seed = 1, mesh = false}) => {
  const r = rand(seed * 19 + 3);
  const plank = '#a8774a';
  const ex = (r() - 0.5) * w * 0.3;
  const look = Math.sin(t * 1.7 + seed) * 4;
  const blink = (t * 0.6 + r()) % 1 < 0.06;
  // la porta ruota attorno alla cerniera in basso: scaleY da 1 a -0.3 (si apre verso di noi), con un rimbalzo
  const sy = 1 - open * 1.28;
  return (
    <g>
      <ellipse cx={0} cy={6} rx={w * 0.62} ry={16} fill="#000" opacity={0.22} />
      {/* cassa */}
      <rect x={-w / 2} y={-h} width={w} height={h} rx={10} fill={plank} stroke={OUT} strokeWidth={8} />
      {[0.33, 0.66].map((u) => <path key={u} d={`M ${-w / 2} ${-h + u * h} L ${w / 2} ${-h + u * h}`} stroke="#7d5432" strokeWidth={4} />)}
      <path d={`M ${-w / 2 - 10} ${-h - 4} L ${w / 2 + 10} ${-h - 4}`} stroke={OUT} strokeWidth={22} strokeLinecap="round" />
      <path d={`M ${-w / 2 - 10} ${-h - 4} L ${w / 2 + 10} ${-h - 4}`} stroke="#8a5e38" strokeWidth={12} strokeLinecap="round" />
      {/* apertura buia */}
      <rect x={-w / 2 + 22} y={-h + 22} width={w - 44} height={h - 34} rx={6} fill="#1e140d" />
      {eyes > 0 && !blink && (
        <g opacity={eyes}>
          {[-1, 1].map((sd) => (
            <g key={sd}>
              <ellipse cx={ex + sd * 22 + look} cy={-h * 0.52} rx={9} ry={11} fill="#fff6dc" />
              <circle cx={ex + sd * 22 + look + 2} cy={-h * 0.52 + 1} r={5} fill="#140c0a" />
            </g>
          ))}
          <path d={`M ${ex + look - 6} ${-h * 0.38} l 12 0 l -6 7 z`} fill="#f2a0ab" />
        </g>
      )}
      {/* porta a listelli (o rete) */}
      <g transform={`translate(0 -10) scale(1 ${sy}) translate(0 10)`}>
        <rect x={-w / 2 + 14} y={-h + 14} width={w - 28} height={h - 24} rx={6} fill="none" stroke={OUT} strokeWidth={8} />
        {mesh ? (
          <g stroke="#9a9286" strokeWidth={3}>
            {Array.from({length: 10}, (_, i) => <path key={i} d={`M ${-w / 2 + 20 + i * ((w - 40) / 9)} ${-h + 18} L ${-w / 2 + 20 + i * ((w - 40) / 9)} -14`} />)}
            {Array.from({length: 7}, (_, i) => <path key={`h${i}`} d={`M ${-w / 2 + 18} ${-h + 20 + i * ((h - 36) / 6)} L ${w / 2 - 18} ${-h + 20 + i * ((h - 36) / 6)}`} />)}
          </g>
        ) : (
          Array.from({length: 5}, (_, i) => {
            const x = -w / 2 + 30 + i * ((w - 60) / 4);
            return (
              <g key={i}>
                <rect x={x - 9} y={-h + 16} width={18} height={h - 28} fill="#c08c58" stroke={OUT} strokeWidth={5} />
              </g>
            );
          })
        )}
        <rect x={-w / 2 + 14} y={-h * 0.55} width={w - 28} height={18} fill="#b07c4a" stroke={OUT} strokeWidth={5} />
      </g>
      {/* cerniere */}
      {[-1, 1].map((sd) => <rect key={sd} x={sd * w * 0.3 - 12} y={-16} width={24} height={14} rx={3} fill="#4a4448" stroke={OUT} strokeWidth={4} />)}
    </g>
  );
};

/** Fucile da caccia (canna lunga, calcio di legno). Origine = calcio, punta verso +x. */
export const Musket: React.FC<{len?: number}> = ({len = 520}) => (
  <g>
    <path d={`M 0 0 L 150 -18 L 160 10 Q 80 30 10 40 Q -10 30 0 0 Z`} fill="#8a5a32" stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
    <rect x={150} y={-20} width={len - 150} height={16} rx={5} fill="#5d5a62" stroke={OUT} strokeWidth={6} />
    <rect x={160} y={-6} width={len - 240} height={12} rx={4} fill="#8a5a32" stroke={OUT} strokeWidth={5} />
    <path d={`M 170 -18 l 10 -18 l 12 4 l -6 16 z`} fill="#3a3640" stroke={OUT} strokeWidth={4} />
    <circle cx={len - 6} cy={-12} r={5} fill="#2a2830" />
  </g>
);

/** Frusta del battitore: manico + corda che schiocca. crack 0..1 = la corda si distende e schiocca (curva a "S" → dritta). */
export const Whip: React.FC<{crack: number; len?: number}> = ({crack, len = 420}) => {
  const c = clamp(crack);
  const bend = Math.sin(c * Math.PI) * 120;
  const tip = {x: len * (0.5 + 0.5 * c), y: -bend * 0.4 + (1 - c) * 140};
  return (
    <g>
      <path d={`M 0 0 C ${len * 0.3} ${-bend} ${len * 0.6} ${bend * 0.6} ${tip.x} ${tip.y}`} stroke={OUT} strokeWidth={13} fill="none" strokeLinecap="round" />
      <path d={`M 0 0 C ${len * 0.3} ${-bend} ${len * 0.6} ${bend * 0.6} ${tip.x} ${tip.y}`} stroke="#7a4a26" strokeWidth={7} fill="none" strokeLinecap="round" />
      <path d={`M -90 30 L 4 0`} stroke={OUT} strokeWidth={22} strokeLinecap="round" />
      <path d={`M -90 30 L 4 0`} stroke="#5a3820" strokeWidth={14} strokeLinecap="round" />
      {c > 0.85 && c < 1 && (
        <g transform={`translate(${tip.x} ${tip.y})`} opacity={(1 - c) * 6}>
          {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M ${Math.cos(i) * 14} ${Math.sin(i) * 14} L ${Math.cos(i) * 46} ${Math.sin(i) * 46}`} stroke="#fff6d8" strokeWidth={6} strokeLinecap="round" />)}
        </g>
      )}
    </g>
  );
};

/** Bastone da battitore. nib = 0..1 quanto ne hanno rosicchiato i conigli. */
export const Stick: React.FC<{len?: number; nib?: number}> = ({len = 360, nib = 0}) => {
  const L = len * (1 - nib * 0.55);
  return (
    <g>
      <path d={`M 0 0 L ${L} -8`} stroke={OUT} strokeWidth={24} strokeLinecap="round" />
      <path d={`M 0 0 L ${L} -8`} stroke="#9a6a3c" strokeWidth={14} strokeLinecap="round" />
      {nib > 0 && <path d={`M ${L - 6} -18 l 8 6 l -6 6 l 8 6 l -8 6`} stroke={OUT} strokeWidth={5} fill="#d8b07a" />}
    </g>
  );
};

/** Carrozza imperiale di profilo (verso destra): cassa nera laccata con filetti d'oro e la "N", porta con finestrino.
 * door 0..1 = porta aperta (si apre verso di noi), rock = rollio (gradi), wheel = rotazione delle ruote (gradi). Origine = a terra al centro. */
export const Carriage: React.FC<{t: number; door?: number; rock?: number; wheel?: number; s?: number; children?: React.ReactNode}> = ({t, door = 0, rock = 0, wheel = 0, children}) => {
  const id = uid();
  const Wheel = ({x, r}: {x: number; r: number}) => (
    <g transform={`translate(${x} ${-r}) rotate(${wheel})`}>
      <circle r={r} fill="none" stroke={OUT} strokeWidth={22} />
      <circle r={r} fill="none" stroke="#b03a2a" strokeWidth={12} />
      {Array.from({length: 10}, (_, i) => <path key={i} d={`M 0 0 L ${Math.cos((i * Math.PI) / 5) * r} ${Math.sin((i * Math.PI) / 5) * r}`} stroke="#b03a2a" strokeWidth={8} />)}
      <circle r={r * 0.18} fill="#e2b84a" stroke={OUT} strokeWidth={6} />
    </g>
  );
  return (
    <g>
      <defs>
        <linearGradient id={`${id}b`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#3a3640" />
          <stop offset="1" stopColor="#17151b" />
        </linearGradient>
      </defs>
      <ellipse cx={0} cy={8} rx={420} ry={30} fill="#000" opacity={0.25} />
      <Wheel x={-250} r={150} />
      <g transform={`rotate(${rock} 0 -260)`}>
        {/* molle e telaio */}
        <path d="M -380 -250 Q -250 -300 -120 -260 M 120 -260 Q 250 -300 380 -250" stroke={OUT} strokeWidth={14} fill="none" />
        <path d="M -400 -240 L 420 -240" stroke={OUT} strokeWidth={20} strokeLinecap="round" />
        <path d="M -400 -240 L 420 -240" stroke="#5a3a24" strokeWidth={10} strokeLinecap="round" />
        {/* cassa */}
        <path d="M -300 -300 C -320 -420 -290 -620 -200 -640 L 220 -640 C 310 -620 330 -420 310 -300 Q 0 -260 -300 -300 Z" fill={`url(#${id}b)`} stroke={OUT} strokeWidth={10} strokeLinejoin="round" />
        <path d="M -270 -320 C -288 -420 -262 -596 -190 -612 L 210 -612 C 282 -596 300 -420 282 -320 Q 0 -286 -270 -320 Z" fill="none" stroke="#e2b84a" strokeWidth={6} />
        <path d="M -240 -660 L 250 -660 L 230 -640 L -220 -640 Z" fill="#2a2630" stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
        {[-200, -80, 40, 160].map((x) => <circle key={x} cx={x} cy={-676} r={14} fill="#e2b84a" stroke={OUT} strokeWidth={5} />)}
        {/* interno (si vede quando la porta è aperta) */}
        <rect x={-110} y={-590} width={220} height={270} rx={18} fill="#5a1e1e" stroke={OUT} strokeWidth={8} />
        <rect x={-96} y={-430} width={192} height={60} rx={10} fill="#8a2a2a" stroke={OUT} strokeWidth={6} />
        {children}
        {/* porta: ruota sul cardine sinistro verso la camera (scaleX) */}
        <g transform={`translate(-110 0) scale(${1 - door * 1.7} 1) translate(110 0)`}>
          <rect x={-110} y={-590} width={220} height={270} rx={18} fill={`url(#${id}b)`} stroke={OUT} strokeWidth={8} />
          <rect x={-80} y={-570} width={160} height={110} rx={14} fill="#f3e2b8" stroke={OUT} strokeWidth={7} opacity={0.9} />
          <path d="M -60 -560 L -20 -470 M 0 -560 L 40 -470" stroke="#ffffff" strokeWidth={8} opacity={0.5} />
          <circle cx={0} cy={-390} r={34} fill="none" stroke="#e2b84a" strokeWidth={6} />
          <text x={0} y={-376} textAnchor="middle" fontFamily="serif" fontWeight={700} fontSize={44} fill="#e2b84a">N</text>
          <rect x={70} y={-440} width={20} height={8} rx={3} fill="#e2b84a" />
        </g>
        {/* lanterne */}
        {[-300, 300].map((x) => (
          <g key={x} transform={`translate(${x} -560)`}>
            <rect x={-18} y={-40} width={36} height={56} rx={6} fill="#ffe7a6" stroke={OUT} strokeWidth={6} />
            <path d="M -22 -40 L 0 -60 L 22 -40 Z" fill="#2a2630" stroke={OUT} strokeWidth={5} />
          </g>
        ))}
      </g>
      <Wheel x={260} r={120} />
    </g>
  );
};

/** Tamburo militare con la scritta dipinta (es. "1807"), bacchette sopra. hit = 0..1 rimbalzo delle bacchette. */
export const Drum: React.FC<{text: string; hit?: number; w?: number}> = ({text, hit = 0, w = 300}) => {
  const h = w * 0.82;
  return (
    <g>
      <ellipse cx={0} cy={4} rx={w * 0.62} ry={22} fill="#000" opacity={0.25} />
      <rect x={-w / 2} y={-h} width={w} height={h} fill="#2d4f9a" stroke={OUT} strokeWidth={9} />
      <path d={`M ${-w / 2} ${-h + 30} ${Array.from({length: 6}, (_, i) => `L ${-w / 2 + (i + 0.5) * (w / 6)} ${-30} L ${-w / 2 + (i + 1) * (w / 6)} ${-h + 30}`).join(' ')}`} stroke="#fbf6ea" strokeWidth={6} fill="none" />
      <rect x={-w / 2 - 8} y={-h - 10} width={w + 16} height={36} rx={8} fill="#c0392b" stroke={OUT} strokeWidth={7} />
      <rect x={-w / 2 - 8} y={-36} width={w + 16} height={36} rx={8} fill="#c0392b" stroke={OUT} strokeWidth={7} />
      <ellipse cx={0} cy={-h - 10} rx={w / 2 + 8} ry={30} fill="#efe2c2" stroke={OUT} strokeWidth={8} />
      <text x={0} y={-h * 0.38} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={w * 0.3} fill="#fbf6ea" stroke={OUT} strokeWidth={8} paintOrder="stroke">{text}</text>
      {[-1, 1].map((sd) => (
        <g key={sd} transform={`translate(${sd * 50} ${-h - 20 - hit * 50 * (sd > 0 ? 1 : 0.6)}) rotate(${sd * 28 - hit * sd * 14})`}>
          <path d="M 0 0 L 0 -150" stroke={OUT} strokeWidth={16} strokeLinecap="round" />
          <path d="M 0 0 L 0 -150" stroke="#c9a46a" strokeWidth={8} strokeLinecap="round" />
          <circle cx={0} cy={-2} r={12} fill="#fffaf0" stroke={OUT} strokeWidth={5} />
        </g>
      ))}
    </g>
  );
};

/** Ghirlanda di bandierine tricolori (drop 0..1 = cade dall'alto e oscilla). */
export const Bunting: React.FC<{t: number; w: number; drop?: number; n?: number; sag?: number}> = ({t, w, drop = 1, n = 11, sag = 90}) => {
  const y0 = -360 * (1 - drop);
  const sw = Math.sin(t * 2.2) * 6 * drop;
  const pt = (u: number) => ({x: -w / 2 + u * w, y: y0 + Math.sin(u * Math.PI) * (sag + sw)});
  const cols = ['#2d4f9a', '#fbf6ea', '#c0392b'];
  return (
    <g>
      <path d={`M ${pt(0).x} ${pt(0).y} Q 0 ${y0 + (sag + sw) * 2} ${pt(1).x} ${pt(1).y}`} stroke="#5a3a22" strokeWidth={5} fill="none" />
      {Array.from({length: n}, (_, i) => {
        const a = pt((i + 0.25) / n);
        const b = pt((i + 0.75) / n);
        const flap = Math.sin(t * 5 + i) * 6;
        return <path key={i} d={`M ${a.x} ${a.y} L ${b.x} ${b.y} L ${(a.x + b.x) / 2 + flap} ${Math.max(a.y, b.y) + 70} Z`} fill={cols[i % 3]} stroke={OUT} strokeWidth={5} strokeLinejoin="round" />;
      })}
    </g>
  );
};

/** Coriandoli e stelle filanti che esplodono da (0,0) all'istante at. */
export const Confetti: React.FC<{t: number; at: number; n?: number; spread?: number; seed?: number}> = ({t, at, n = 60, spread = 1, seed = 1}) => {
  if (t < at) return null;
  const dt = t - at;
  const r = rand(seed * 7 + 1);
  const cols = ['#2d4f9a', '#fbf6ea', '#c0392b', '#e2b84a'];
  return (
    <g>
      {Array.from({length: n}, (_, i) => {
        const a = -Math.PI / 2 + (r() - 0.5) * 2.2;
        const v = (700 + r() * 900) * spread;
        const x = Math.cos(a) * v * dt * Math.exp(-dt * 1.2) + Math.sin(t * 5 + i) * 20 * dt;
        const y = Math.sin(a) * v * dt * Math.exp(-dt * 1.2) + 380 * dt * dt;
        const rot = (r() - 0.5) * 900 * dt;
        return <rect key={i} x={x - 7} y={y - 4} width={14} height={8} fill={cols[i % 4]} transform={`rotate(${rot} ${x} ${y})`} opacity={Math.max(0, 1 - dt / 3)} />;
      })}
    </g>
  );
};

/** Manifesto della caccia che si srotola (unroll 0..1). */
export const HuntPoster: React.FC<{w: number; h: number; unroll: number; t: number}> = ({w, h, unroll, t}) => {
  const hh = h * clamp(unroll);
  return (
    <g>
      <rect x={-w / 2} y={0} width={w} height={hh} fill="#f2e2bc" stroke={OUT} strokeWidth={8} />
      <g clipPath={undefined}>
        {hh > h * 0.25 && (
          <text x={0} y={h * 0.2} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={w * 0.13} fill="#c0392b" stroke={OUT} strokeWidth={5} paintOrder="stroke" opacity={clamp((hh - h * 0.25) / (h * 0.08))}>GRAND</text>
        )}
        {hh > h * 0.42 && (
          <text x={0} y={h * 0.37} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={w * 0.11} fill="#2d4f9a" stroke={OUT} strokeWidth={5} paintOrder="stroke" opacity={clamp((hh - h * 0.42) / (h * 0.08))}>RABBIT HUNT</text>
        )}
        {hh > h * 0.9 && (
          <text x={0} y={h * 0.93} textAnchor="middle" fontFamily="serif" fontStyle="italic" fontSize={w * 0.06} fill="#5a3a22" opacity={clamp((hh - h * 0.9) / (h * 0.06))}>by order of His Majesty · 1807</text>
        )}
      </g>
      {/* rullo in fondo */}
      <g transform={`translate(0 ${hh})`}>
        <rect x={-w / 2 - 20} y={-14} width={w + 40} height={28} rx={14} fill="#c9a46a" stroke={OUT} strokeWidth={7} />
        <path d={`M ${-w / 2 + 10} -4 L ${w / 2 - 10} -4`} stroke="#f0d9a8" strokeWidth={5} opacity={0.7 + 0.3 * Math.sin(t * 9)} />
      </g>
      <rect x={-w / 2 - 20} y={-14} width={w + 40} height={28} rx={14} fill="#c9a46a" stroke={OUT} strokeWidth={7} />
    </g>
  );
};

/** Carota (anche gigante): ciuffo verde che si muove. */
export const Carrot: React.FC<{len?: number; t?: number; bite?: number}> = ({len = 220, t = 0, bite = 0}) => {
  const w = len * 0.26;
  const L = len * (1 - bite * 0.4);
  return (
    <g>
      {[-1, 0, 1].map((k) => (
        <path key={k} d={`M 0 ${-6} q ${k * 30 + Math.sin(t * 4 + k) * 6} ${-w * 1.4} ${k * 18} ${-w * 2.2}`} stroke="#4f8a3a" strokeWidth={w * 0.28} strokeLinecap="round" fill="none" />
      ))}
      <path d={`M ${-w / 2} 0 Q ${-w * 0.42} ${L * 0.6} 0 ${L} Q ${w * 0.42} ${L * 0.6} ${w / 2} 0 Z`} fill="#ec8a2a" stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
      {[0.25, 0.45, 0.65].map((u) => <path key={u} d={`M ${-w * 0.3 * (1 - u)} ${L * u} l ${w * 0.22} 4`} stroke="#c56a18" strokeWidth={5} strokeLinecap="round" />)}
      {bite > 0 && <path d={`M -12 ${L - 4} q 6 -12 12 0 q 6 -12 12 0`} fill="#f9c58a" stroke={OUT} strokeWidth={4} />}
    </g>
  );
};

/** Il quadro dell'eroe (cornice dorata con il cielo drammatico e la roccia). Il personaggio lo disegna la scena (children). */
export const HeroCanvas: React.FC<{w: number; h: number; t: number; children?: React.ReactNode}> = ({w, h, t, children}) => {
  const id = uid();
  return (
    <g>
      <defs>
        <linearGradient id={`${id}s`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#5a6a7a" />
          <stop offset="0.5" stopColor="#c9a36a" />
          <stop offset="1" stopColor="#e9c98a" />
        </linearGradient>
        <clipPath id={`${id}c`}>
          <rect x={-w / 2} y={-h} width={w} height={h} />
        </clipPath>
      </defs>
      <rect x={-w / 2 - 60} y={-h - 60} width={w + 120} height={h + 120} rx={14} fill="#c9a03a" stroke={OUT} strokeWidth={10} />
      <rect x={-w / 2 - 40} y={-h - 40} width={w + 80} height={h + 80} rx={10} fill="none" stroke="#f4d77a" strokeWidth={10} />
      {Array.from({length: 16}, (_, i) => <circle key={i} cx={-w / 2 - 30 + ((i % 8) * (w + 60)) / 7} cy={i < 8 ? -h - 30 : 30} r={9} fill="#f4d77a" />)}
      <g clipPath={`url(#${id}c)`}>
        <rect x={-w / 2} y={-h} width={w} height={h} fill={`url(#${id}s)`} />
        {[0, 1, 2].map((i) => <path key={i} d={`M ${-w / 2 + i * 120} ${-h + 80 + i * 60} q 200 -60 ${w} ${30}`} stroke="#3e4a58" strokeWidth={40} opacity={0.35} fill="none" />)}
        <path d={`M ${-w / 2} 0 L ${-w / 2} ${-h * 0.25} Q ${-w * 0.2} ${-h * 0.45} 0 ${-h * 0.42} Q ${w * 0.25} ${-h * 0.4} ${w / 2} ${-h * 0.22} L ${w / 2} 0 Z`} fill="#6a5a48" stroke={OUT} strokeWidth={8} />
        <path d={`M ${-w * 0.2} ${-h * 0.4} L ${-w * 0.05} ${-h * 0.3} M ${w * 0.15} ${-h * 0.38} L ${w * 0.3} ${-h * 0.26}`} stroke="#4a3e32" strokeWidth={8} />
        {children}
        <rect x={-w / 2} y={-h} width={w} height={h} fill="#f7d58a" opacity={0.08 + 0.03 * Math.sin(t * 2)} />
      </g>
    </g>
  );
};

/** Libro delle memorie aperto: pagine color avorio con righe scritte a mano che compaiono (write 0..1) e uno schizzo. */
export const MemoirBook: React.FC<{w: number; h: number; t: number; write?: number; title?: string; sub?: string; sketch?: number}> = ({w, h, t, write = 1, title = 'MEMOIRS', sub = 'vol. IV · 1807', sketch = 0}) => {
  const r = rand(77);
  const lines = 11;
  return (
    <g>
      <ellipse cx={0} cy={h * 0.52} rx={w * 0.58} ry={40} fill="#000" opacity={0.3} />
      <rect x={-w / 2 - 16} y={-h / 2 - 10} width={w + 32} height={h + 30} rx={18} fill="#6e2f22" stroke={OUT} strokeWidth={9} />
      {[-1, 1].map((sd) => (
        <path key={sd} d={`M 0 ${-h / 2 + 6} Q ${sd * w * 0.25} ${-h / 2 - 18} ${sd * w / 2} ${-h / 2 + 4} L ${sd * w / 2} ${h / 2} Q ${sd * w * 0.25} ${h / 2 - 20} 0 ${h / 2 + 4} Z`} fill="#f6ecd2" stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
      ))}
      <path d={`M 0 ${-h / 2 + 6} L 0 ${h / 2 + 4}`} stroke="#c9b48a" strokeWidth={10} />
      <text x={-w / 4} y={-h / 2 + 70} textAnchor="middle" fontFamily="serif" fontWeight={700} fontSize={w * 0.05} fill="#3a2216" letterSpacing={3}>{title}</text>
      <text x={-w / 4} y={-h / 2 + 110} textAnchor="middle" fontFamily="serif" fontStyle="italic" fontSize={w * 0.03} fill="#6a4a30">{sub}</text>
      {Array.from({length: lines}, (_, i) => {
        const u = clamp(write * lines - i);
        const y = -h / 2 + 160 + i * ((h - 220) / lines);
        const len = (w * 0.38) * (0.6 + r() * 0.4);
        let d = `M ${-w / 2 + 40} ${y}`;
        for (let x = 0; x < len * u; x += 18) d += ` q 6 ${-10 - r() * 6} 12 0 t 6 ${r() * 4}`;
        return <path key={i} d={d} stroke="#3a2a4a" strokeWidth={3.2} fill="none" strokeLinecap="round" />;
      })}
      {/* pagina destra: schizzo della manovra (conigli in due ali attorno all'Imperatore) */}
      <g transform={`translate(${w / 4} ${0})`} opacity={clamp(sketch * 3)}>
        <circle cx={0} cy={-10} r={18} fill="#2d4f9a" stroke="#3a2a4a" strokeWidth={3} />
        {[-1, 1].map((sd) => (
          <path key={sd} d={`M 0 ${h * 0.3} C ${sd * w * 0.25} ${h * 0.2} ${sd * w * 0.25} ${-h * 0.15} ${sd * 40} ${-h * 0.05}`} stroke="#3a2a4a" strokeWidth={6} fill="none" strokeDasharray={`${sketch * 600} 600`} />
        ))}
        {sketch > 0.6 && [-1, 1].map((sd) => <path key={`h${sd}`} d={`M ${sd * 40} ${-h * 0.05} l ${sd * -4} ${24} m ${sd * 4} ${-24} l ${sd * 22} ${14}`} stroke="#3a2a4a" strokeWidth={6} fill="none" strokeLinecap="round" />)}
      </g>
      <g transform={`translate(${w * 0.3} ${h * 0.42}) rotate(-30)`}>
        <path d="M 0 0 C 30 -90 80 -200 150 -260 C 110 -170 60 -80 10 6 Z" fill="#fbf6ea" stroke={OUT} strokeWidth={6} />
        <path d="M 0 0 L -10 22" stroke={OUT} strokeWidth={8} strokeLinecap="round" />
        <path d="M 30 -60 Q 80 -150 140 -240" stroke="#d9cfb8" strokeWidth={4} fill="none" />
      </g>
      <g opacity={0.6 + 0.4 * Math.sin(t * 3)}>
        <circle cx={-w * 0.45} cy={-h * 0.45} r={4} fill="#fff6d8" />
      </g>
    </g>
  );
};

/** Tavola naturalistica di un libro: la lepre SELVATICA (magra, orecchie con la punta nera), con didascalia. */
export const NaturePlate: React.FC<{w: number; h: number; children?: React.ReactNode; caption?: string}> = ({w, h, children, caption = 'Lepus — the WILD rabbit'}) => (
  <g>
    <rect x={-w / 2 + 14} y={-h / 2 + 18} width={w} height={h} rx={10} fill="#000" opacity={0.3} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={10} fill="#f4e8cc" stroke={OUT} strokeWidth={9} />
    <rect x={-w / 2 + 30} y={-h / 2 + 30} width={w - 60} height={h - 60} fill="none" stroke="#a8875a" strokeWidth={4} />
    <text x={0} y={-h / 2 + 90} textAnchor="middle" fontFamily="serif" fontWeight={700} fontSize={w * 0.06} fill="#3a2216" letterSpacing={4}>PLATE XII</text>
    {children}
    <text x={0} y={h / 2 - 70} textAnchor="middle" fontFamily="serif" fontStyle="italic" fontSize={w * 0.055} fill="#3a2216">{caption}</text>
  </g>
);

/** Parete del fienile con le conigliere impilate, paglia a terra e luce che entra dalle assi. */
export const BarnWall: React.FC<{t: number; w?: number; h?: number; x0?: number; y0?: number}> = ({t, w = 1900, h = 1500, x0 = -400, y0 = -200}) => {
  const r = rand(5);
  return (
    <g>
      <rect x={x0} y={y0} width={w} height={h} fill="#8a5a36" />
      {Array.from({length: Math.ceil(w / 110)}, (_, i) => (
        <g key={i}>
          <rect x={x0 + i * 110} y={y0} width={110} height={h} fill={i % 2 ? '#93613b' : '#845533'} stroke="#5a3820" strokeWidth={6} />
          {[0.2, 0.55, 0.8].map((u) => <circle key={u} cx={x0 + i * 110 + 55 + (r() - 0.5) * 40} cy={y0 + u * h} r={6} fill="#5a3820" opacity={0.6} />)}
        </g>
      ))}
      {Array.from({length: 4}, (_, i) => (
        <path key={i} d={`M ${x0 + 300 + i * 260} ${y0} L ${x0 + 340 + i * 260} ${y0} L ${x0 + 700 + i * 260} ${y0 + h} L ${x0 + 560 + i * 260} ${y0 + h} Z`} fill="#ffe6a8" opacity={0.08 + 0.03 * Math.sin(t + i)} />
      ))}
    </g>
  );
};

/** Paglia a terra (fascia con steli). */
export const StrawFloor: React.FC<{y: number; x0?: number; w?: number; seed?: number}> = ({y, x0 = -400, w = 1900, seed = 3}) => {
  const r = rand(seed);
  return (
    <g>
      <rect x={x0} y={y} width={w} height={900} fill="#c9a256" />
      {Array.from({length: 160}, (_, i) => {
        const x = x0 + r() * w;
        const yy = y + r() * 600;
        const a = (r() - 0.5) * 2.4;
        const L = 30 + r() * 50;
        return <path key={i} d={`M ${x} ${yy} l ${Math.cos(a) * L} ${Math.sin(a) * L * 0.4}`} stroke={r() < 0.5 ? '#e8c46a' : '#a8833e'} strokeWidth={5} strokeLinecap="round" />;
      })}
    </g>
  );
};

/** Cartello stradale per Waterloo. flip 0..1 = la tavola gira sul perno e mostra il retro; fall = cade. */
export const RoadSign: React.FC<{front: string[]; back: string[]; flip: number; swing?: number}> = ({front, back, flip, swing = 0}) => {
  const sx = Math.cos(flip * Math.PI);
  const showBack = sx < 0;
  const lines = showBack ? back : front;
  return (
    <g>
      <rect x={-14} y={-560} width={28} height={560} fill="#6b4a2e" stroke={OUT} strokeWidth={7} />
      <g transform={`translate(0 -470) rotate(${swing}) scale(${Math.abs(sx) < 0.05 ? 0.05 : Math.abs(sx)} 1)`}>
        <path d="M -230 -70 L 200 -70 L 260 0 L 200 70 L -230 70 Z" fill={showBack ? '#e9dcc0' : '#f4e8cc'} stroke={OUT} strokeWidth={9} strokeLinejoin="round" />
        {lines.map((l, i) => (
          <text key={i} x={-10} y={-12 + i * 52 - (lines.length - 1) * 18} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={lines.length > 1 ? 46 : 64} fill={showBack ? '#c0392b' : '#3a2216'}>{l}</text>
        ))}
      </g>
    </g>
  );
};

/** Sacchetto di monete (per "bought from farms"). */
export const CoinPurse: React.FC<{open?: number}> = ({open = 0}) => (
  <g>
    <path d="M -50 -10 C -80 -40 -70 -110 -30 -120 L 30 -120 C 70 -110 80 -40 50 -10 Q 0 6 -50 -10 Z" fill="#a8783e" stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
    <path d="M -30 -120 Q 0 -140 30 -120" stroke="#5a3a1e" strokeWidth={10} fill="none" />
    <path d="M -24 -118 L -40 -150 M 24 -118 L 40 -150" stroke="#5a3a1e" strokeWidth={8} strokeLinecap="round" />
    {open > 0 && [0, 1, 2].map((i) => <circle key={i} cx={-20 + i * 20} cy={-130 - open * 30} r={14} fill="#e2b84a" stroke={OUT} strokeWidth={5} />)}
  </g>
);
