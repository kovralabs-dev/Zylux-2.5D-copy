import React, {useId} from 'react';
import {OUT} from './Character';
import {FONT_HAND, FONT_PRINT, FONT_TITLE, FONT_TYPE} from './fonts';
import {Glow, LightBeam, fbm} from './fx';
import {clamp, mix, rand} from './kit';

/* =====================================================================
 * SCENOGRAFIE DEL 1835 (Short "The Great Moon Hoax"), in coordinate del mondo 1080×1920.
 * Luce "marchio": il lampione a gas (in strada), la lampada a olio (in redazione e in tipografia), la candela (da Poe):
 * sempre una luce calda dall'alto con il cono visibile. Palette calda (mattoni, legno, ambra) per la Terra;
 * il freddo (viola, turchese, blu zaffiro) solo sulla Luna "inventata", che è il sogno del giornale.
 * Pezzi: cielo del crepuscolo con la Luna, case a schiera di mattoni, lampione a gas, selciato, la prima pagina del Sun,
 * la pressa a mano, la redazione, il telescopio gigante con la lente, l'osservatorio (e le fiamme), la Luna inventata
 * (prato lilla, fiori rossi, cristalli d'ametista, lago blu, alberi, la capanna dei castori, il tempio di zaffiro),
 * lo studio di Poe (candela, corvo, busto, manoscritto), la carta nautica dell'Atlantico, Città del Capo con la Table Mountain.
 * ===================================================================== */

const uid = () => useId().replace(/[^a-zA-Z0-9]/g, '');
const INK = '#2a1d16';

/* ================================================================ CIELO E LUNA */
/** Luna piena "vera" (senza faccia): crateri, mari, alone. */
export const BigMoon: React.FC<{x: number; y: number; r: number; glow?: number}> = ({x, y, r, glow = 1}) => {
  const id = uid();
  return (
    <g>
      <Glow x={x} y={y} r={r * 3.2} color="#fff1c8" o={0.5 * glow} id={`${id}g`} />
      <defs>
        <radialGradient id={`${id}m`} cx="40%" cy="38%" r="70%">
          <stop offset="0" stopColor="#fffbe8" />
          <stop offset="0.7" stopColor="#f2e6c4" />
          <stop offset="1" stopColor="#d9c99e" />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={r} fill={`url(#${id}m)`} stroke="#b8a77c" strokeWidth={r * 0.02} />
      {/* "mari" e crateri */}
      <path d={`M ${x - r * 0.5} ${y - r * 0.3} q ${r * 0.3} ${-r * 0.25} ${r * 0.55} ${-r * 0.05} q ${r * 0.1} ${r * 0.3} ${-r * 0.25} ${r * 0.35} q ${-r * 0.35} ${r * 0.05} ${-r * 0.3} ${-r * 0.3} Z`} fill="#cdbd94" opacity={0.6} />
      <path d={`M ${x + r * 0.1} ${y + r * 0.15} q ${r * 0.35} ${-r * 0.1} ${r * 0.45} ${r * 0.2} q ${-r * 0.05} ${r * 0.3} ${-r * 0.35} ${r * 0.25} q ${-r * 0.2} ${-r * 0.2} ${-r * 0.1} ${-r * 0.45} Z`} fill="#cdbd94" opacity={0.55} />
      {[[-0.2, 0.55, 0.12], [0.55, -0.45, 0.09], [-0.62, 0.15, 0.07], [0.3, 0.62, 0.06], [0.0, -0.66, 0.08]].map(([a, b, c], i) => (
        <circle key={i} cx={x + a * r} cy={y + b * r} r={c * r} fill="none" stroke="#c4b287" strokeWidth={r * 0.025} />
      ))}
    </g>
  );
};

/** Cielo del crepuscolo di New York: indaco in alto, ambra all'orizzonte, stelle che brillano, Luna grande. */
export const DuskSky: React.FC<{t: number; horizon?: number; x0?: number; w?: number; moon?: [number, number, number]; stars?: number; warm?: number}> = ({
  t, horizon = 1100, x0 = -600, w = 2400, moon, stars = 60, warm = 1,
}) => {
  const id = uid();
  const r = rand(1835);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1d1f3e" />
          <stop offset="0.45" stopColor="#3b3463" />
          <stop offset="0.78" stopColor={warm ? '#a0586a' : '#4a4a7a'} />
          <stop offset="1" stopColor={warm ? '#f0a35e' : '#6a6a9a'} />
        </linearGradient>
      </defs>
      <rect x={x0} y={-1400} width={w} height={horizon + 1420} fill={`url(#${id}s)`} />
      {Array.from({length: stars}, (_, i) => {
        const sx = x0 + r() * w;
        const sy = -1300 + r() * (horizon + 600);
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * (1 + r() * 2) + i));
        const big = r() < 0.15;
        return big ? (
          <path key={i} d={`M ${sx} ${sy - 9} L ${sx + 2.5} ${sy - 2.5} L ${sx + 9} ${sy} L ${sx + 2.5} ${sy + 2.5} L ${sx} ${sy + 9} L ${sx - 2.5} ${sy + 2.5} L ${sx - 9} ${sy} L ${sx - 2.5} ${sy - 2.5} Z`} fill="#fff6dc" opacity={tw} />
        ) : (
          <circle key={i} cx={sx} cy={sy} r={2 + r() * 2} fill="#fff6dc" opacity={tw * 0.8} />
        );
      })}
      {moon && <BigMoon x={moon[0]} y={moon[1]} r={moon[2]} />}
      {/* nuvole sottili davanti alla Luna */}
      {Array.from({length: 3}, (_, i) => {
        const cx = x0 + ((i * 0.37 * w + t * (10 + i * 4)) % w);
        const cy = 160 + i * 230;
        return <ellipse key={`c${i}`} cx={cx} cy={cy} rx={240 + i * 60} ry={18 + i * 4} fill="#8a6a8a" opacity={0.35} />;
      })}
    </g>
  );
};

/* ================================================================ NEW YORK */
/** Case a schiera di mattoni (3–4 piani) con finestre illuminate, scalinate, cornicioni, comignoli che fumano. */
export const RowHouses: React.FC<{x0: number; w: number; y: number; t: number; seed?: number; s?: number; dark?: number; signs?: boolean}> = ({x0, w, y, t, seed = 1, s = 1, dark = 0, signs = true}) => {
  const r = rand(seed * 71 + 5);
  const out: React.ReactNode[] = [];
  let x = x0;
  let i = 0;
  const BR = ['#9a4a36', '#8a3f30', '#a85a40', '#7c4232', '#94563c'];
  const SIGNS = ['OYSTERS', 'PRINTING', 'DRY GOODS', 'BOOKS', 'TAVERN'];
  while (x < x0 + w) {
    const bw = (240 + r() * 120) * s;
    const fl = 3 + Math.floor(r() * 2);
    const fh = 150 * s;
    const bh = fl * fh + 60 * s;
    const top = y - bh;
    const col = BR[Math.floor(r() * BR.length)];
    const k = i;
    out.push(
      <g key={k}>
        <rect x={x} y={top} width={bw + 2} height={bh} fill={col} stroke={OUT} strokeWidth={6 * s} />
        {/* filari di mattoni */}
        {Array.from({length: Math.floor(bh / (28 * s))}, (_, j) => (
          <line key={j} x1={x} x2={x + bw} y1={top + j * 28 * s} y2={top + j * 28 * s} stroke="#000" strokeOpacity={0.08} strokeWidth={2} />
        ))}
        {/* cornicione */}
        <rect x={x - 8 * s} y={top - 18 * s} width={bw + 16 * s} height={26 * s} fill="#d9c9a8" stroke={OUT} strokeWidth={5 * s} />
        {/* comignolo con fumo */}
        <rect x={x + bw * 0.7} y={top - 70 * s} width={34 * s} height={56 * s} fill="#6a3428" stroke={OUT} strokeWidth={5 * s} />
        {[0, 1, 2].map((q) => {
          const ph = (t * 0.25 + q / 3 + r() * 0.2) % 1;
          return <circle key={q} cx={x + bw * 0.7 + 17 * s + Math.sin(ph * 5 + k) * 18 * s + ph * 40 * s} cy={top - 80 * s - ph * 220 * s} r={(14 + ph * 40) * s} fill="#6a5a6e" opacity={0.35 * (1 - ph)} />;
        })}
        {/* finestre a ghigliottina */}
        {Array.from({length: fl}, (_, f) =>
          [0, 1, 2].map((c) => {
            const wx = x + bw * (0.18 + c * 0.28) - 26 * s;
            const wy = top + 40 * s + f * fh;
            const lit = (f === fl - 1 && c === 1) || fbm(k * 3.1 + f * 1.7 + c * 2.3, seed) > 0.05;
            const flick = lit ? 0.85 + 0.15 * Math.sin(t * 3 + f + c * 2 + k) : 0;
            return (
              <g key={`${f}${c}`}>
                <rect x={wx} y={wy} width={52 * s} height={84 * s} fill={lit ? `rgba(255,${190 + flick * 30},110,${0.75 + flick * 0.25})` : '#2a2440'} stroke={OUT} strokeWidth={4 * s} />
                <path d={`M ${wx} ${wy + 42 * s} L ${wx + 52 * s} ${wy + 42 * s} M ${wx + 26 * s} ${wy} L ${wx + 26 * s} ${wy + 84 * s}`} stroke={OUT} strokeWidth={3 * s} />
                <rect x={wx - 6 * s} y={wy - 10 * s} width={64 * s} height={10 * s} fill="#d9c9a8" stroke={OUT} strokeWidth={3 * s} />
                {lit && f === 0 && <rect x={wx - 4 * s} y={wy + 84 * s} width={60 * s} height={8 * s} fill="#d9c9a8" />}
              </g>
            );
          }),
        )}
        {/* porta con la scalinata (stoop) */}
        <rect x={x + bw * 0.12} y={y - 130 * s} width={58 * s} height={100 * s} rx={26 * s} fill="#3a2418" stroke={OUT} strokeWidth={5 * s} />
        {[0, 1, 2].map((q) => <rect key={q} x={x + bw * 0.1 - q * 10 * s} y={y - 30 * s + q * 10 * s} width={(70 + q * 20) * s} height={10 * s} fill="#b8a888" stroke={OUT} strokeWidth={3 * s} />)}
        {signs && r() < 0.6 && (
          <g transform={`translate(${x + bw * 0.55} ${y - 175 * s})`}>
            <rect x={-80 * s} y={-24 * s} width={160 * s} height={48 * s} rx={6 * s} fill="#2f4a3a" stroke={OUT} strokeWidth={5 * s} />
            <text x={0} y={12 * s} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={26 * s} fill="#e9c46a" letterSpacing={2}>{SIGNS[k % SIGNS.length]}</text>
          </g>
        )}
        {dark > 0 && <rect x={x} y={top - 18 * s} width={bw + 2} height={bh + 18 * s} fill="#1a1530" opacity={dark} />}
      </g>,
    );
    x += bw;
    i++;
  }
  return <g>{out}</g>;
};

/** Selciato della strada (ciottoli in prospettiva leggera) con il marciapiede. */
export const Cobbles: React.FC<{y0: number; y1: number; x0: number; w: number; seed?: number; wet?: number}> = ({y0, y1, x0, w, seed = 3, wet = 0}) => {
  const r = rand(seed * 11);
  const rows = 14;
  return (
    <g>
      <rect x={x0} y={y0 - 30} width={w} height={34} fill="#9a8a72" stroke={OUT} strokeWidth={5} />
      <rect x={x0} y={y0} width={w} height={y1 - y0} fill="#5a4a46" />
      {Array.from({length: rows}, (_, j) => {
        const k = j / rows;
        const yy = y0 + Math.pow(k, 1.4) * (y1 - y0);
        const hh = 8 + k * 30;
        const ww = 22 + k * 60;
        return Array.from({length: Math.ceil(w / ww) + 1}, (_, c) => (
          <ellipse key={`${j}-${c}`} cx={x0 + c * ww + (j % 2) * ww * 0.5 + r() * 6} cy={yy + hh * 0.5} rx={ww * 0.44} ry={hh * 0.42} fill={r() < 0.5 ? '#6e5e58' : '#76665c'} stroke="#3e302c" strokeWidth={2 + k * 2} />
        ));
      })}
      {wet > 0 && <rect x={x0} y={y0} width={w} height={y1 - y0} fill="#ffb86a" opacity={0.08 * wet} />}
    </g>
  );
};

/** Lampione a gas (la luce "marchio" in strada): palo di ghisa, lanterna, alone e cono di luce sul selciato. */
export const GasLamp: React.FC<{x: number; y: number; t: number; h?: number; on?: number; cone?: number; s?: number}> = ({x, y, t, h = 560, on = 1, cone = 1, s = 1}) => {
  const id = uid();
  const fl = 0.9 + 0.1 * Math.sin(t * 9 + x) * Math.sin(t * 5.3);
  const ly = y - h * s;
  return (
    <g>
      {cone > 0 && on > 0 && <LightBeam id={`${id}b`} x={x} y={ly + 30 * s} topW={60 * s} botW={520 * s} h={h * s} color="#ffcf7a" o={0.32 * on * cone * fl} t={t} />}
      {on > 0 && <ellipse cx={x} cy={y + 10} rx={260 * s} ry={50 * s} fill="#ffc46a" opacity={0.22 * on * fl} />}
      <path d={`M ${x - 22 * s} ${y} L ${x - 12 * s} ${y - 60 * s} L ${x - 7 * s} ${ly + 40 * s} L ${x + 7 * s} ${ly + 40 * s} L ${x + 12 * s} ${y - 60 * s} L ${x + 22 * s} ${y} Z`} fill="#2a2a30" stroke={OUT} strokeWidth={5 * s} strokeLinejoin="round" />
      <path d={`M ${x - 30 * s} ${ly + 40 * s} L ${x + 30 * s} ${ly + 40 * s}`} stroke="#2a2a30" strokeWidth={10 * s} strokeLinecap="round" />
      {/* lanterna */}
      <path d={`M ${x - 34 * s} ${ly - 60 * s} L ${x + 34 * s} ${ly - 60 * s} L ${x + 24 * s} ${ly + 34 * s} L ${x - 24 * s} ${ly + 34 * s} Z`} fill={on > 0 ? `rgba(255,${200 + fl * 30},120,${0.6 + on * 0.4})` : '#3a3a48'} stroke={OUT} strokeWidth={6 * s} strokeLinejoin="round" />
      <path d={`M ${x} ${ly - 60 * s} L ${x} ${ly + 34 * s}`} stroke={OUT} strokeWidth={4 * s} />
      <path d={`M ${x - 44 * s} ${ly - 60 * s} L ${x} ${ly - 100 * s} L ${x + 44 * s} ${ly - 60 * s} Z`} fill="#2a2a30" stroke={OUT} strokeWidth={6 * s} strokeLinejoin="round" />
      <circle cx={x} cy={ly - 106 * s} r={8 * s} fill="#2a2a30" stroke={OUT} strokeWidth={4 * s} />
      {on > 0 && <Glow x={x} y={ly - 10 * s} r={200 * s} color="#ffd890" o={0.75 * on * fl} id={`${id}g`} />}
      {on > 0 && <ellipse cx={x} cy={ly - 6 * s} rx={10 * s} ry={16 * s} fill="#fffbe0" opacity={on} />}
    </g>
  );
};

/* ================================================================ IL GIORNALE */
/** Righe di testo finte in colonna (stampa fitta). */
export const TextLines: React.FC<{x: number; y: number; w: number; n: number; gap?: number; seed?: number; color?: string; th?: number}> = ({x, y, w, n, gap = 16, seed = 1, color = INK, th = 6}) => {
  const r = rand(seed * 31 + 2);
  return (
    <g>
      {Array.from({length: n}, (_, i) => {
        const end = i % 7 === 6 ? 0.4 + r() * 0.4 : 0.92 + r() * 0.08;
        return <rect key={i} x={x} y={y + i * gap} width={w * end} height={th} rx={th / 2} fill={color} opacity={0.55 + r() * 0.2} />;
      })}
    </g>
  );
};

/** Il sole del Sun (logo della testata). */
export const SunLogo: React.FC<{r?: number; t?: number}> = ({r = 40, t = 0}) => (
  <g>
    <g transform={`rotate(${t * 20})`}>
      {Array.from({length: 12}, (_, i) => <path key={i} d={`M ${-r * 0.18} ${-r * 1.05} L 0 ${-r * 1.55} L ${r * 0.18} ${-r * 1.05} Z`} transform={`rotate(${i * 30})`} fill={INK} />)}
    </g>
    <circle r={r} fill="none" stroke={INK} strokeWidth={r * 0.12} />
    <path d={`M ${-r * 0.4} ${-r * 0.1} q ${r * 0.1} ${-r * 0.12} ${r * 0.2} 0 M ${r * 0.2} ${-r * 0.1} q ${r * 0.1} ${-r * 0.12} ${r * 0.2} 0 M ${-r * 0.35} ${r * 0.3} q ${r * 0.35} ${r * 0.25} ${r * 0.7} 0`} stroke={INK} strokeWidth={r * 0.1} fill="none" strokeLinecap="round" />
  </g>
);

/**
 * Prima pagina del "Sun" (New York, 1835): testata con il sole, motto "IT SHINES FOR ALL", data, prezzo un penny,
 * titolo, illustrazione (slot) e colonne di testo. Coordinate locali: (0,0) in alto a sinistra, larghezza w, altezza h.
 */
export const SunPaper: React.FC<{
  w?: number; h?: number; date?: string; headline?: string; sub?: string; illo?: React.ReactNode; illoH?: number; t?: number; seed?: number; age?: number; fold?: number; id?: string;
}> = ({w = 700, h = 980, date = 'NEW-YORK, TUESDAY, AUGUST 25, 1835', headline = 'GREAT ASTRONOMICAL DISCOVERIES', sub = 'LATELY MADE BY SIR JOHN HERSCHEL', illo, illoH = 420, t = 0, seed = 1, age = 0.3, fold = 0}) => {
  const id = uid();
  const pad = w * 0.05;
  const iw = w - pad * 2;
  const ix = pad;
  const iy = h * 0.27;
  return (
    <g>
      <defs>
        <clipPath id={`${id}c`}>
          <rect x={ix} y={iy} width={iw} height={illoH} />
        </clipPath>
        <linearGradient id={`${id}p`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6ecd2" />
          <stop offset="1" stopColor="#e6d6b0" />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={w} height={h} fill={`url(#${id}p)`} stroke={OUT} strokeWidth={w * 0.009} />
      {/* testata */}
      <g transform={`translate(${w / 2} ${h * 0.085})`}>
        <text x={0} y={h * 0.03} textAnchor="middle" fontFamily='"Times New Roman", Georgia, serif' fontWeight={900} fontSize={w * 0.15} fill={INK} letterSpacing={w * 0.01}>THE SUN</text>
        <g transform={`translate(${-w * 0.36} 0)`}><SunLogo r={w * 0.045} t={t} /></g>
        <g transform={`translate(${w * 0.36} 0)`}><SunLogo r={w * 0.045} t={-t} /></g>
      </g>
      <text x={w / 2} y={h * 0.15} textAnchor="middle" fontFamily='"Times New Roman", Georgia, serif' fontStyle="italic" fontSize={w * 0.032} fill={INK}>“IT SHINES FOR ALL.”</text>
      <line x1={pad} x2={w - pad} y1={h * 0.163} y2={h * 0.163} stroke={INK} strokeWidth={w * 0.005} />
      <text x={pad} y={h * 0.183} fontFamily={FONT_PRINT} fontSize={w * 0.022} fill={INK}>{date}</text>
      <text x={w - pad} y={h * 0.183} textAnchor="end" fontFamily={FONT_PRINT} fontSize={w * 0.022} fill={INK}>PRICE ONE CENT</text>
      <line x1={pad} x2={w - pad} y1={h * 0.192} y2={h * 0.192} stroke={INK} strokeWidth={w * 0.005} />
      {/* titolo */}
      <text x={w / 2} y={h * 0.232} textAnchor="middle" fontFamily='"Times New Roman", Georgia, serif' fontWeight={900} fontSize={w * (headline.length > 26 ? 0.052 : 0.064)} fill={INK}>{headline}</text>
      <text x={w / 2} y={h * 0.258} textAnchor="middle" fontFamily='"Times New Roman", Georgia, serif' fontSize={w * 0.028} fill={INK} letterSpacing={2}>{sub}</text>
      {/* illustrazione (viva) incorniciata */}
      <rect x={ix} y={iy} width={iw} height={illoH} fill="#1d1f3e" />
      <g clipPath={`url(#${id}c)`}>
        <g transform={`translate(${ix} ${iy})`}>{illo}</g>
      </g>
      <rect x={ix} y={iy} width={iw} height={illoH} fill="none" stroke={INK} strokeWidth={w * 0.008} />
      {/* colonne */}
      {[0, 1, 2].map((c) => (
        <TextLines key={c} x={pad + c * (iw / 3) + 6} y={iy + illoH + h * 0.03} w={iw / 3 - 18} n={Math.floor((h - iy - illoH - h * 0.06) / (h * 0.019))} gap={h * 0.019} seed={seed + c} th={h * 0.0075} />
      ))}
      {[1, 2].map((c) => <line key={c} x1={pad + c * (iw / 3) - 3} x2={pad + c * (iw / 3) - 3} y1={iy + illoH + h * 0.025} y2={h - h * 0.03} stroke={INK} strokeWidth={2} opacity={0.6} />)}
      {/* ingiallimento e piega */}
      <rect x={0} y={0} width={w} height={h} fill="#b88a3a" opacity={0.08 * age} />
      {fold > 0 && <line x1={0} x2={w} y1={h / 2} y2={h / 2} stroke="#000" strokeOpacity={0.12 * fold} strokeWidth={6} />}
    </g>
  );
};

/* ================================================================ TIPOGRAFIA E REDAZIONE */
/** Pressa a mano in ghisa ("Washington press"): telaio, piano che scende con la leva (pull 0..1), carrello con la pagina. */
export const HandPress: React.FC<{x: number; y: number; s?: number; pull: number; paper?: React.ReactNode}> = ({x, y, s = 1, pull, paper}) => {
  const platY = -560 + pull * 120;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={6} rx={420} ry={40} fill="#000" opacity={0.3} />
      {/* telaio */}
      <path d="M -300 0 L -260 -820 Q 0 -880 260 -820 L 300 0 L 230 0 L 200 -760 Q 0 -800 -200 -760 L -230 0 Z" fill="#2c2a30" stroke={OUT} strokeWidth={10} strokeLinejoin="round" />
      <path d="M -250 -800 Q 0 -850 250 -800" stroke="#5a5660" strokeWidth={10} fill="none" />
      <circle cx={0} cy={-790} r={46} fill="#c9a24a" stroke={OUT} strokeWidth={8} />
      <text x={0} y={-778} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={30} fill="#3a2416">1835</text>
      {/* vite e piano */}
      <rect x={-22} y={-750} width={44} height={190 + pull * 120} fill="#8a8690" stroke={OUT} strokeWidth={6} />
      <rect x={-240} y={platY} width={480} height={70} rx={6} fill="#3a3840" stroke={OUT} strokeWidth={8} />
      <rect x={-230} y={platY + 6} width={460} height={14} fill="#6a6670" opacity={0.6} />
      {/* leva */}
      <g transform={`translate(200 ${-640}) rotate(${-30 + pull * 70})`}>
        <path d="M 0 0 L 300 -20" stroke={OUT} strokeWidth={34} strokeLinecap="round" />
        <path d="M 0 0 L 300 -20" stroke="#4a4650" strokeWidth={22} strokeLinecap="round" />
        <rect x={270} y={-44} width={70} height={46} rx={18} fill="#7a4a26" stroke={OUT} strokeWidth={7} />
      </g>
      <circle cx={200} cy={-640} r={26} fill="#5a5660" stroke={OUT} strokeWidth={7} />
      {/* carrello con la forma e il foglio */}
      <rect x={-290} y={-420} width={580} height={60} fill="#6a4a2e" stroke={OUT} strokeWidth={8} />
      <rect x={-250} y={-440} width={500} height={24} fill="#1d1a1e" stroke={OUT} strokeWidth={5} />
      {paper && <g transform="translate(-230 -470)">{paper}</g>}
      {/* gambe e pedana */}
      <rect x={-320} y={-360} width={640} height={50} fill="#5a3a22" stroke={OUT} strokeWidth={8} />
      {[-280, 280].map((lx) => <rect key={lx} x={lx - 20} y={-310} width={40} height={310} fill="#4a3020" stroke={OUT} strokeWidth={7} />)}
    </g>
  );
};

/** Lampada a olio appesa (luce "marchio" al chiuso): catena, paralume, bagliore e cono. */
export const OilLamp: React.FC<{x: number; y: number; t: number; drop?: number; s?: number; cone?: number; o?: number}> = ({x, y, t, drop = 600, s = 1, cone = 1, o = 1}) => {
  const id = uid();
  const sw = Math.sin(t * 1.3) * 2;
  const fl = 0.9 + 0.1 * Math.sin(t * 11 + x) * Math.sin(t * 6.1);
  return (
    <g transform={`rotate(${sw} ${x} ${y - drop})`}>
      <line x1={x} y1={y - drop - 400} x2={x} y2={y - 60 * s} stroke="#3a3430" strokeWidth={5 * s} strokeDasharray={`${10 * s} ${5 * s}`} />
      {cone > 0 && <LightBeam id={`${id}b`} x={x} y={y + 20 * s} topW={120 * s} botW={900 * s} h={1300 * s} color="#ffd38a" o={0.3 * cone * fl * o} t={t} />}
      <path d={`M ${x - 90 * s} ${y + 10 * s} Q ${x} ${y - 90 * s} ${x + 90 * s} ${y + 10 * s} Z`} fill="#2f4a3a" stroke={OUT} strokeWidth={6 * s} strokeLinejoin="round" />
      <ellipse cx={x} cy={y + 14 * s} rx={40 * s} ry={20 * s} fill="#fff4c8" opacity={o} />
      <Glow x={x} y={y + 20 * s} r={300 * s} color="#ffd38a" o={0.7 * fl * o} id={`${id}g`} />
    </g>
  );
};

/** Parete di redazione con la carta da parati, l'insegna "THE SUN" e la finestra sulla sera. */
export const NewsroomWall: React.FC<{x0?: number; w?: number; floor?: number; t: number; window?: boolean}> = ({x0 = -400, w = 1900, floor = 1400, t, window = true}) => (
  <g>
    <rect x={x0} y={-1000} width={w} height={floor + 1000} fill="#5a4a3a" />
    {Array.from({length: Math.ceil(w / 60)}, (_, i) => <rect key={i} x={x0 + i * 60} y={-1000} width={24} height={floor + 1000} fill="#64523f" />)}
    <rect x={x0} y={floor - 200} width={w} height={200} fill="#4a3424" stroke={OUT} strokeWidth={6} />
    <rect x={x0} y={floor - 214} width={w} height={20} fill="#6a4a30" stroke={OUT} strokeWidth={5} />
    {window && (
      <g transform="translate(800 340)">
        <rect x={-150} y={-230} width={300} height={430} fill="#2a2850" stroke={OUT} strokeWidth={10} />
        <BigMoon x={40} y={-110} r={56} glow={0.6} />
        <path d="M -150 -15 L 150 -15 M 0 -230 L 0 200" stroke="#4a3424" strokeWidth={16} />
        <rect x={-170} y={200} width={340} height={26} fill="#6a4a30" stroke={OUT} strokeWidth={6} />
      </g>
    )}
    {/* insegna */}
    <g transform="translate(300 230)">
      <rect x={-250} y={-70} width={500} height={140} rx={14} fill="#1d2a24" stroke={OUT} strokeWidth={10} />
      <text x={30} y={22} textAnchor="middle" fontFamily='"Times New Roman", Georgia, serif' fontWeight={900} fontSize={74} fill="#e9c46a" letterSpacing={4}>THE SUN</text>
      <g transform="translate(-180 0)">
        <circle r={34} fill="#e9c46a" />
        {Array.from({length: 10}, (_, i) => <path key={i} d="M -6 -40 L 0 -58 L 6 -40 Z" transform={`rotate(${i * 36 + t * 15})`} fill="#e9c46a" />)}
      </g>
    </g>
  </g>
);

/** Scrivania di legno con pile di giornali, calamaio e penna d'oca. */
export const Desk: React.FC<{x: number; y: number; w?: number; t: number; piles?: number}> = ({x, y, w = 760, t, piles = 2}) => (
  <g transform={`translate(${x} ${y})`}>
    {Array.from({length: piles}, (_, i) => (
      <g key={i} transform={`translate(${-w / 2 + 80 + i * 130} -10)`}>
        {Array.from({length: 7}, (_, j) => <rect key={j} x={-60 + (j % 2) * 6} y={-j * 16 - 16} width={120} height={16} fill={j % 2 ? '#efe2c2' : '#e4d4ae'} stroke={OUT} strokeWidth={4} />)}
      </g>
    ))}
    <g transform={`translate(${w / 2 - 110} -30)`}>
      <path d="M -30 0 L -26 -50 L 26 -50 L 30 0 Z" fill="#1d1a24" stroke={OUT} strokeWidth={5} />
      <path d={`M 4 -48 Q ${30 + Math.sin(t * 2) * 4} -140 ${70 + Math.sin(t * 2) * 6} -190`} stroke="#f4efe2" strokeWidth={14} strokeLinecap="round" fill="none" />
      <path d={`M 4 -48 Q ${30 + Math.sin(t * 2) * 4} -140 ${70 + Math.sin(t * 2) * 6} -190`} stroke={OUT} strokeWidth={3} fill="none" />
    </g>
    <rect x={-w / 2} y={0} width={w} height={46} rx={6} fill="#7a4a2a" stroke={OUT} strokeWidth={8} />
    <rect x={-w / 2 + 30} y={46} width={w - 60} height={360} fill="#5e3820" stroke={OUT} strokeWidth={8} />
    {[0, 1].map((i) => <rect key={i} x={-w / 2 + 70 + i * (w / 2 - 40)} y={90} width={w / 2 - 110} height={120} rx={6} fill="#6a4226" stroke={OUT} strokeWidth={5} />)}
  </g>
);

/* ================================================================ TELESCOPIO E OSSERVATORIO */
/** Il telescopio gigante del "Sun": tubo enorme di legno cerchiato d'ottone, la lente in cima, sostenuto da un traliccio.
 *  Origine = base del traliccio. ang = inclinazione del tubo (gradi dall'orizzontale verso l'alto), len = lunghezza. */
export const GiantTelescope: React.FC<{t: number; ang?: number; len?: number; lensGlow?: number; burn?: number; id?: string}> = ({t, ang = 55, len = 1700, lensGlow = 0, burn = 0}) => {
  const id = uid();
  const a = (-ang * Math.PI) / 180;
  const piv = {x: 0, y: -620};
  const tip = {x: piv.x + Math.cos(a) * len * 0.7, y: piv.y + Math.sin(a) * len * 0.7};
  const tail = {x: piv.x - Math.cos(a) * len * 0.3, y: piv.y - Math.sin(a) * len * 0.3};
  const R0 = 150;
  const R1 = 230;
  const nx = -Math.sin(a);
  const ny = Math.cos(a);
  const tube = `M ${tail.x + nx * R0} ${tail.y + ny * R0} L ${tip.x + nx * R1} ${tip.y + ny * R1} L ${tip.x - nx * R1} ${tip.y - ny * R1} L ${tail.x - nx * R0} ${tail.y - ny * R0} Z`;
  const ring = (k: number) => {
    const p = {x: mix(tail.x, tip.x, k), y: mix(tail.y, tip.y, k)};
    const R = mix(R0, R1, k) + 14;
    return <path key={k} d={`M ${p.x + nx * R} ${p.y + ny * R} L ${p.x - nx * R} ${p.y - ny * R}`} stroke="#c9963a" strokeWidth={34} strokeLinecap="round" />;
  };
  return (
    <g>
      {/* traliccio di travi */}
      <path d={`M -420 0 L ${piv.x - 40} ${piv.y} L ${piv.x + 40} ${piv.y} L 420 0`} fill="none" stroke={OUT} strokeWidth={46} strokeLinejoin="round" />
      <path d={`M -420 0 L ${piv.x - 40} ${piv.y} L ${piv.x + 40} ${piv.y} L 420 0`} fill="none" stroke="#7a4e2c" strokeWidth={30} strokeLinejoin="round" />
      {[-0.66, -0.33, 0.33, 0.66].map((k) => <path key={k} d={`M ${k * 420} 0 L ${k * 200} ${piv.y * 0.5} L ${-k * 260} ${piv.y * 0.25}`} stroke="#5e3a20" strokeWidth={16} fill="none" />)}
      <path d={`M -360 ${piv.y * 0.18} L 360 ${piv.y * 0.18}`} stroke="#5e3a20" strokeWidth={20} />
      {/* funi tese */}
      <path d={`M -700 0 L ${tip.x * 0.6} ${tip.y * 0.6}`} stroke="#c9b48a" strokeWidth={6} />
      <path d={`M 700 0 L ${tip.x * 0.6} ${tip.y * 0.6}`} stroke="#c9b48a" strokeWidth={6} />
      {/* tubo */}
      <path d={tube} fill="#8a5a32" stroke={OUT} strokeWidth={12} strokeLinejoin="round" />
      <path d={`M ${tail.x + nx * R0 * 0.5} ${tail.y + ny * R0 * 0.5} L ${tip.x + nx * R1 * 0.5} ${tip.y + ny * R1 * 0.5}`} stroke="#b07a46" strokeWidth={36} strokeLinecap="round" />
      {[0.08, 0.3, 0.55, 0.8, 0.98].map(ring)}
      <circle cx={piv.x} cy={piv.y} r={60} fill="#c9963a" stroke={OUT} strokeWidth={10} />
      {burn > 0 && <path d={tube} fill="#1a100c" opacity={burn * 0.8} />}
      {/* la lente gigante (vista di sbieco) */}
      <g transform={`translate(${tip.x} ${tip.y}) rotate(${-ang})`}>
        <ellipse cx={0} cy={0} rx={70} ry={R1 + 30} fill="#c9963a" stroke={OUT} strokeWidth={12} />
        <ellipse cx={14} cy={0} rx={52} ry={R1} fill="#bfe4f0" stroke={OUT} strokeWidth={8} />
        <path d={`M 4 ${-R1 * 0.7} Q 30 ${-R1 * 0.2} 10 ${R1 * 0.4}`} stroke="#ffffff" strokeWidth={14} fill="none" opacity={0.75} strokeLinecap="round" />
        {lensGlow > 0 && <Glow x={14} y={0} r={R1 * 2.4} color="#fff3c0" o={lensGlow} id={`${id}lg`} />}
      </g>
      {/* oculare e scaletta */}
      <circle cx={tail.x} cy={tail.y} r={40} fill="#c9963a" stroke={OUT} strokeWidth={8} />
      <path d={`M ${tail.x - 90} 0 L ${tail.x - 30} ${tail.y + 40} M ${tail.x + 10} 0 L ${tail.x + 50} ${tail.y + 40}`} stroke="#6a4226" strokeWidth={14} />
      {Array.from({length: 6}, (_, i) => {
        const k = (i + 1) / 7;
        return <path key={i} d={`M ${mix(tail.x - 90, tail.x - 30, k)} ${mix(0, tail.y + 40, k)} L ${mix(tail.x + 10, tail.x + 50, k)} ${mix(0, tail.y + 40, k)}`} stroke="#6a4226" strokeWidth={9} />;
      })}
    </g>
  );
};

/** Fiamme da cartone: lingue che guizzano (rosso → arancio → giallo), k = intensità 0..1. */
export const Flames: React.FC<{x: number; y: number; w: number; h: number; t: number; k?: number; seed?: number}> = ({x, y, w, h, t, k = 1, seed = 1}) => {
  if (k <= 0.01) return null;
  const r = rand(seed * 19);
  const n = Math.max(3, Math.round(w / 70));
  const tongue = (cx: number, hh: number, ww: number, ph: number, col: string) => {
    const sway = Math.sin(t * 9 + ph) * ww * 0.35 + Math.sin(t * 15 + ph * 2) * ww * 0.12;
    const hj = hh * (0.85 + 0.15 * Math.sin(t * 12 + ph * 3));
    return <path d={`M ${cx - ww / 2} 0 C ${cx - ww / 2} ${-hj * 0.45} ${cx + sway - ww * 0.2} ${-hj * 0.7} ${cx + sway} ${-hj} C ${cx + sway + ww * 0.2} ${-hj * 0.6} ${cx + ww / 2} ${-hj * 0.4} ${cx + ww / 2} 0 Z`} fill={col} />;
  };
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({length: n}, (_, i) => {
        const cx = -w / 2 + (i + 0.5) * (w / n) + (r() - 0.5) * 20;
        const hh = h * k * (0.6 + r() * 0.5);
        const ph = r() * 10;
        return (
          <g key={i}>
            {tongue(cx, hh, (w / n) * 1.5, ph, '#d8402a')}
            {tongue(cx, hh * 0.7, (w / n) * 1.05, ph + 1, '#f2862e')}
            {tongue(cx, hh * 0.42, (w / n) * 0.6, ph + 2, '#ffd25a')}
          </g>
        );
      })}
      {/* scintille */}
      {Array.from({length: 10}, (_, i) => {
        const ph = (t * 0.8 + i / 10) % 1;
        return <circle key={`s${i}`} cx={(r() - 0.5) * w + Math.sin(ph * 6 + i) * 30} cy={-h * k * (0.5 + ph * 1.2)} r={5 * (1 - ph)} fill="#ffd25a" opacity={(1 - ph) * k} />;
      })}
    </g>
  );
};

/** Fumo che sale (pennacchio di sbuffi), k = intensità. */
export const Smoke: React.FC<{x: number; y: number; t: number; k?: number; s?: number; color?: string; seed?: number}> = ({x, y, t, k = 1, s = 1, color = '#4a4048', seed = 2}) => (
  <g>
    {Array.from({length: 9}, (_, i) => {
      const ph = (t * 0.35 + i / 9 + seed * 0.13) % 1;
      return <circle key={i} cx={x + Math.sin(ph * 5 + i + seed) * 40 * s + ph * 120 * s} cy={y - ph * 900 * s} r={(40 + ph * 160) * s} fill={color} opacity={0.5 * k * (1 - ph)} />;
    })}
  </g>
);

/** Osservatorio di legno (la casetta col tetto apribile) che prende fuoco: fire 0..1, char = annerimento. */
export const Observatory: React.FC<{t: number; fire?: number; char?: number}> = ({t, fire = 0, char = 0}) => (
  <g>
    <path d="M -300 0 L -300 -380 L 0 -540 L 300 -380 L 300 0 Z" fill="#a8743e" stroke={OUT} strokeWidth={10} strokeLinejoin="round" />
    {Array.from({length: 9}, (_, i) => <line key={i} x1={-300 + i * 75} x2={-300 + i * 75} y1={0} y2={-380 - Math.max(0, 160 - Math.abs(-300 + i * 75) * 0.53)} stroke="#7a4e2a" strokeWidth={6} />)}
    <path d="M -330 -370 L 0 -560 L 330 -370" stroke="#5a3820" strokeWidth={34} fill="none" strokeLinecap="round" />
    <path d="M -60 -470 L 60 -470 L 60 -540 L -60 -540 Z" fill="#1d1a24" stroke={OUT} strokeWidth={8} />
    <rect x={-70} y={-200} width={140} height={200} fill="#4a2e1a" stroke={OUT} strokeWidth={8} />
    <rect x={-230} y={-260} width={100} height={100} fill={fire > 0.2 ? '#ffb54a' : '#ffd890'} stroke={OUT} strokeWidth={7} />
    <rect x={130} y={-260} width={100} height={100} fill={fire > 0.2 ? '#ffb54a' : '#ffd890'} stroke={OUT} strokeWidth={7} />
    <text x={0} y={-300} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={34} fill="#3a2416" letterSpacing={4}>OBSERVATORY</text>
    {char > 0 && <path d="M -300 0 L -300 -380 L 0 -540 L 300 -380 L 300 0 Z" fill="#1d120c" opacity={char * 0.75} />}
    <Flames x={-150} y={-360} w={300} h={420} t={t} k={fire} seed={3} />
    <Flames x={170} y={-300} w={260} h={360} t={t + 0.4} k={fire * 0.9} seed={5} />
    <Flames x={0} y={0} w={640} h={300} t={t + 0.8} k={fire * 0.8} seed={7} />
    {fire > 0 && <Smoke x={0} y={-500} t={t} k={fire} s={1.3} color="#3a3038" />}
  </g>
);

/* ================================================================ LA LUNA "INVENTATA" (sogno del giornale) */
export const MOON_COL = {skyA: '#2a1d4e', skyB: '#5b3f8a', skyC: '#b07ab8', grassA: '#8fb8a8', grassB: '#6a9a8c', grassC: '#4f7a70', flower: '#e8475f', crystal: '#a77ad8', lake: '#4fa8d8'};

/** Cielo della Luna: viola profondo con stelle e la Terra che sorge (piccola, azzurra). */
export const MoonSky: React.FC<{t: number; horizon?: number; x0?: number; w?: number; earth?: [number, number, number]}> = ({t, horizon = 1000, x0 = -600, w = 2400, earth = [820, 380, 110]}) => {
  const id = uid();
  const r = rand(55);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#140e30" />
          <stop offset="0.55" stopColor={MOON_COL.skyA} />
          <stop offset="0.85" stopColor={MOON_COL.skyB} />
          <stop offset="1" stopColor={MOON_COL.skyC} />
        </linearGradient>
      </defs>
      <rect x={x0} y={-1400} width={w} height={horizon + 1420} fill={`url(#${id}s)`} />
      {Array.from({length: 90}, (_, i) => (
        <circle key={i} cx={x0 + r() * w} cy={-1300 + r() * (horizon + 1000)} r={1.5 + r() * 2.5} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(t * (0.8 + r()) + i))} />
      ))}
      {earth && (
        <g>
          <Glow x={earth[0]} y={earth[1]} r={earth[2] * 2.6} color="#8fd0ff" o={0.45} id={`${id}e`} />
          <circle cx={earth[0]} cy={earth[1]} r={earth[2]} fill="#3f7fc8" stroke={OUT} strokeWidth={6} />
          <path d={`M ${earth[0] - earth[2] * 0.6} ${earth[1] - earth[2] * 0.2} q ${earth[2] * 0.3} ${-earth[2] * 0.5} ${earth[2] * 0.6} ${-earth[2] * 0.1} q ${earth[2] * 0.1} ${earth[2] * 0.4} ${-earth[2] * 0.3} ${earth[2] * 0.6} Z M ${earth[0] + earth[2] * 0.2} ${earth[1] + earth[2] * 0.1} q ${earth[2] * 0.4} ${-earth[2] * 0.1} ${earth[2] * 0.4} ${earth[2] * 0.4} q ${-earth[2] * 0.2} ${earth[2] * 0.3} ${-earth[2] * 0.4} 0 Z`} fill="#6ab070" />
          <path d={`M ${earth[0]} ${earth[1] - earth[2]} A ${earth[2]} ${earth[2]} 0 0 1 ${earth[0]} ${earth[1] + earth[2]} A ${earth[2] * 0.55} ${earth[2]} 0 0 0 ${earth[0]} ${earth[1] - earth[2]} Z`} fill="#0a1030" opacity={0.45} />
        </g>
      )}
    </g>
  );
};

/** Cristalli d'ametista (le "rocce di quarzo viola" del giornale): gruppo di prismi lucidi. */
export const Crystals: React.FC<{x: number; y: number; s?: number; seed?: number; t?: number; color?: string}> = ({x, y, s = 1, seed = 1, t = 0, color = MOON_COL.crystal}) => {
  const r = rand(seed * 13);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {Array.from({length: 7}, (_, i) => {
        const a = (r() - 0.5) * 60;
        const h = 120 + r() * 260;
        const w = 40 + r() * 40;
        const cx = (r() - 0.5) * 220;
        const shine = 0.3 + 0.3 * Math.sin(t * 2 + i);
        return (
          <g key={i} transform={`translate(${cx} 0) rotate(${a})`}>
            <path d={`M ${-w / 2} 0 L ${-w / 2} ${-h} L 0 ${-h - w * 0.8} L ${w / 2} ${-h} L ${w / 2} 0 Z`} fill={color} stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
            <path d={`M 0 0 L 0 ${-h - w * 0.8} L ${w / 2} ${-h} L ${w / 2} 0 Z`} fill="#000" opacity={0.18} />
            <path d={`M ${-w * 0.3} ${-h * 0.2} L ${-w * 0.3} ${-h * 0.9}`} stroke="#fff" strokeWidth={6} opacity={shine} strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
};

/** Albero lunare: tronco ricurvo e chioma tonda turchese (le "foreste" del giornale). */
export const MoonTree: React.FC<{x: number; y: number; s?: number; t: number; seed?: number}> = ({x, y, s = 1, t, seed = 1}) => {
  const sw = Math.sin(t * 1.1 + seed) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -18 0 C -10 -120 -40 -200 -10 -300 L 14 -300 C -10 -200 20 -120 18 0 Z" fill="#5a3a5e" stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
      <g transform={`rotate(${sw} 0 -300)`}>
        {[[-80, -330, 90], [60, -350, 100], [0, -420, 110], [-40, -260, 70], [70, -270, 70]].map(([cx, cy, rr], i) => (
          <circle key={i} cx={cx} cy={cy} r={rr} fill={i % 2 ? '#3f9a8a' : '#4fb0a0'} stroke={OUT} strokeWidth={8} />
        ))}
        {[[-60, -360], [30, -450], [80, -330]].map(([cx, cy], i) => <circle key={`f${i}`} cx={cx} cy={cy} r={14} fill="#f6d36a" opacity={0.85} />)}
      </g>
    </g>
  );
};

/** Prato lunare lilla-turchese con i papaveri rossi del giornale. Fiori e fili d'erba ondeggiano. */
export const MoonMeadow: React.FC<{t: number; y0: number; y1: number; x0?: number; w?: number; seed?: number; flowers?: number}> = ({t, y0, y1, x0 = -600, w = 2400, seed = 1, flowers = 0.5}) => {
  const r = rand(seed * 97 + 1);
  const rows = 7;
  return (
    <g>
      <rect x={x0} y={y0} width={w} height={y1 - y0 + 800} fill={MOON_COL.grassB} />
      {Array.from({length: rows}, (_, j) => {
        const k = j / (rows - 1);
        const yy = mix(y0, y1, Math.pow(k, 1.3));
        const sc = 0.4 + k * 1.2;
        const n = Math.ceil(w / (60 * sc));
        return (
          <g key={j}>
            <path d={`M ${x0} ${yy + 30 * sc} ${Array.from({length: 13}, (_, q) => `Q ${x0 + (q + 0.5) * (w / 12)} ${yy - 30 * sc + r() * 10} ${x0 + (q + 1) * (w / 12)} ${yy + 10 * sc}`).join(' ')} L ${x0 + w} ${yy + 400} L ${x0} ${yy + 400} Z`} fill={j % 2 ? MOON_COL.grassA : MOON_COL.grassB} />
            {Array.from({length: n}, (_, i) => {
              const gx = x0 + i * 60 * sc + r() * 40 * sc;
              const sway = Math.sin(t * 2 + gx * 0.01 + j) * 8 * sc;
              const fl = r() < flowers * 0.25;
              return (
                <g key={i}>
                  <path d={`M ${gx} ${yy + 20 * sc} q ${sway * 0.5} ${-22 * sc} ${sway} ${-46 * sc}`} stroke={MOON_COL.grassC} strokeWidth={5 * sc} strokeLinecap="round" fill="none" />
                  {fl && (
                    <g transform={`translate(${gx + sway} ${yy - 30 * sc}) scale(${sc})`}>
                      {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={0} cy={-11} rx={8} ry={12} fill={MOON_COL.flower} stroke={OUT} strokeWidth={3} transform={`rotate(${a + t * 10})`} />)}
                      <circle r={6} fill="#2a1a24" />
                    </g>
                  )}
                </g>
              );
            })}
          </g>
        );
      })}
    </g>
  );
};

/** Lago blu con la spiaggia di sabbia bianca (riflessi che scorrono). */
export const MoonLake: React.FC<{x: number; y: number; w: number; h: number; t: number}> = ({x, y, w, h, t}) => (
  <g>
    <ellipse cx={x} cy={y} rx={w / 2 + 40} ry={h / 2 + 16} fill="#f2ead8" stroke={OUT} strokeWidth={6} />
    <ellipse cx={x} cy={y} rx={w / 2} ry={h / 2} fill={MOON_COL.lake} stroke={OUT} strokeWidth={6} />
    {Array.from({length: 6}, (_, i) => {
      const ph = (t * 0.2 + i / 6) % 1;
      return <path key={i} d={`M ${x - w * 0.3 + ph * w * 0.4} ${y - h * 0.2 + i * h * 0.08} q 20 -6 40 0`} stroke="#bfe8ff" strokeWidth={5} fill="none" opacity={0.7 * Math.sin(ph * Math.PI)} strokeLinecap="round" />;
    })}
  </g>
);

/** Capanna dei castori (cupola di rami) con il fuoco acceso davanti e il fumo che sale. */
export const BeaverHut: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Smoke x={30} y={-300} t={t} k={0.6} s={0.5} color="#b8a8c8" />
    <path d="M -220 0 C -230 -200 -110 -310 0 -310 C 110 -310 230 -200 220 0 Z" fill="#7a5236" stroke={OUT} strokeWidth={10} />
    {Array.from({length: 14}, (_, i) => {
      const a = -Math.PI + (i / 13) * Math.PI;
      return <path key={i} d={`M ${Math.cos(a) * 200} ${Math.sin(a) * 280 * 0.98} L ${Math.cos(a) * 60} ${Math.sin(a) * 90}`} stroke="#5a3a24" strokeWidth={10} strokeLinecap="round" />;
    })}
    <path d="M -70 0 C -70 -110 70 -110 70 0 Z" fill="#2a1a12" stroke={OUT} strokeWidth={8} />
    <ellipse cx={0} cy={-20} rx={50} ry={30} fill="#ff9a3a" opacity={0.5 + 0.2 * Math.sin(t * 10)} />
    {/* fuoco davanti alla capanna (i castori del giornale "usavano il fuoco") */}
    <g transform="translate(170 10)">
      <path d="M -40 0 L 40 -14 M -40 -14 L 40 0" stroke="#5a3a24" strokeWidth={14} strokeLinecap="round" />
      <Flames x={0} y={-6} w={70} h={110} t={t} k={1} seed={9} />
    </g>
  </g>
);

/** Colonna del tempio di zaffiro (per il palco 3D: cartonato billboard, alta h). */
export const SapphireColumn: React.FC<{h?: number; t: number; i?: number}> = ({h = 700, t, i = 0}) => (
  <g>
    <rect x={-58} y={-h} width={116} height={h} fill="#2f5fc8" stroke={OUT} strokeWidth={9} />
    <rect x={-58} y={-h} width={40} height={h} fill="#5a8ae8" opacity={0.7} />
    <rect x={18} y={-h} width={40} height={h} fill="#1d3f94" opacity={0.6} />
    {[0.25, 0.5, 0.75].map((k) => <line key={k} x1={-58} x2={58} y1={-h * k} y2={-h * k} stroke="#8fb6ff" strokeWidth={3} opacity={0.4} />)}
    <path d={`M -36 ${-h * 0.9} L -36 ${-h * 0.1}`} stroke="#fff" strokeWidth={8} opacity={0.3 + 0.25 * Math.sin(t * 2 + i)} strokeLinecap="round" />
    <rect x={-80} y={-h - 40} width={160} height={44} fill="#e9c46a" stroke={OUT} strokeWidth={8} />
    <rect x={-80} y={-22} width={160} height={30} fill="#e9c46a" stroke={OUT} strokeWidth={8} />
  </g>
);

/** Cupola del tempio: oro (il "metallo giallo" del giornale), con la sfera in cima. Origine = base della cupola. */
export const TempleDome: React.FC<{w?: number; t: number}> = ({w = 1100, t}) => (
  <g>
    <rect x={-w / 2 - 40} y={-60} width={w + 80} height={70} fill="#e9c46a" stroke={OUT} strokeWidth={10} />
    <rect x={-w / 2 - 40} y={-60} width={w + 80} height={20} fill="#fff0b0" opacity={0.6} />
    <path d={`M ${-w / 2} -60 C ${-w / 2} ${-w * 0.62} ${w / 2} ${-w * 0.62} ${w / 2} -60 Z`} fill="#e2b13c" stroke={OUT} strokeWidth={10} />
    <path d={`M ${-w * 0.3} -100 C ${-w * 0.28} ${-w * 0.42} ${-w * 0.05} ${-w * 0.5} ${w * 0.06} ${-w * 0.5}`} stroke="#fff3c0" strokeWidth={30} fill="none" opacity={0.55} strokeLinecap="round" />
    {[-0.3, 0, 0.3].map((k) => <path key={k} d={`M ${k * w} -60 Q ${k * w * 0.6} ${-w * 0.4} 0 ${-w * 0.46}`} stroke="#b8862a" strokeWidth={8} fill="none" />)}
    <circle cx={0} cy={-w * 0.5} r={46} fill="#2f5fc8" stroke={OUT} strokeWidth={9} />
    <circle cx={-12} cy={-w * 0.5 - 14} r={12} fill="#fff" opacity={0.6 + 0.3 * Math.sin(t * 3)} />
  </g>
);

/* ================================================================ LO STUDIO DI POE */
/** Candela accesa (luce "marchio" da Poe): fiamma che guizza, cera colata, bagliore. */
export const Candle: React.FC<{x: number; y: number; t: number; s?: number; out?: number}> = ({x, y, t, s = 1, out = 0}) => {
  const id = uid();
  const fl = 0.9 + 0.1 * Math.sin(t * 13 + x) * Math.sin(t * 7.3);
  const sw = Math.sin(t * 6) * 4;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={0} rx={70} ry={18} fill="#c9a24a" stroke={OUT} strokeWidth={6} />
      <rect x={-26} y={-180} width={52} height={180} fill="#f4ecd8" stroke={OUT} strokeWidth={6} />
      <path d="M -26 -170 q 10 30 4 60 q 12 -10 14 -60" fill="#fffaf0" stroke={OUT} strokeWidth={3} />
      <line x1={0} y1={-180} x2={0} y2={-196} stroke={OUT} strokeWidth={4} />
      {out < 1 && (
        <g opacity={1 - out}>
          <Glow x={0} y={-230} r={420} color="#ffcf7a" o={0.7 * fl} id={`${id}g`} />
          <path d={`M -14 -196 C -16 -230 ${sw} -260 ${sw * 1.5} -${270 * fl} C 16 -240 14 -214 14 -196 Z`} fill="#ffb54a" />
          <path d={`M -7 -198 C -8 -220 ${sw * 0.6} -236 ${sw} -${244 * fl} C 8 -228 8 -212 7 -198 Z`} fill="#fff4c0" />
        </g>
      )}
    </g>
  );
};

/** Il corvo (sul busto di Pallade, come nella poesia): gracchia (caw 0..1), testa che scatta, piume. */
export const Raven: React.FC<{t: number; caw?: number; look?: number; s?: number}> = ({t, caw = 0, look = 0, s = 1}) => {
  const tilt = Math.sin(t * 0.9) * 6 + (Math.sin(t * 3.7) > 0.9 ? 12 : 0);
  const blink = Math.sin(t * 1.9 + 1) > 0.985;
  return (
    <g transform={`scale(${s})`}>
      <path d="M -40 -20 L -120 30 L -100 40 L -30 6 Z" fill="#1c1a24" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
      <path d="M -60 0 C -70 -80 -20 -120 30 -110 C 70 -100 80 -50 60 -10 C 40 20 -30 26 -60 0 Z" fill="#24222e" stroke={OUT} strokeWidth={7} />
      <path d="M -40 -40 C -20 -70 20 -70 40 -50" stroke="#4a4660" strokeWidth={8} fill="none" opacity={0.7} />
      {[-14, 14].map((fx) => <path key={fx} d={`M ${fx} 4 l -6 20 M ${fx} 4 l 6 20 M ${fx} 4 l 0 22`} stroke="#3a3436" strokeWidth={5} strokeLinecap="round" />)}
      <g transform={`translate(40 -110) rotate(${tilt + look * 10})`}>
        <circle r={44} fill="#24222e" stroke={OUT} strokeWidth={7} />
        <g transform={`rotate(${-caw * 14})`}>
          <path d="M 30 -10 L 96 4 L 34 12 Z" fill="#3a3640" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
        </g>
        <g transform={`rotate(${caw * 18})`}>
          <path d="M 32 8 L 84 14 L 32 20 Z" fill="#3a3640" stroke={OUT} strokeWidth={5} strokeLinejoin="round" />
        </g>
        {blink ? <path d="M 6 -12 q 10 6 20 0" stroke="#e9c46a" strokeWidth={5} fill="none" /> : <circle cx={16} cy={-12} r={9} fill="#e9c46a" stroke={OUT} strokeWidth={3} />}
        {!blink && <circle cx={18} cy={-12} r={4} fill="#140c0a" />}
        <path d="M -10 -40 q 10 -20 24 -6" stroke="#24222e" strokeWidth={10} fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
};

/** Busto bianco di Pallade (su cui sta il corvo). */
export const PallasBust: React.FC = () => (
  <g>
    <rect x={-90} y={-60} width={180} height={60} fill="#e6e0d2" stroke={OUT} strokeWidth={7} />
    <path d="M -110 -60 C -110 -140 -60 -170 0 -170 C 60 -170 110 -140 110 -60 Z" fill="#efe9dc" stroke={OUT} strokeWidth={7} />
    <circle cx={0} cy={-240} r={74} fill="#f4efe4" stroke={OUT} strokeWidth={7} />
    <path d="M -80 -260 C -70 -330 70 -340 86 -270 L 60 -250 C 40 -290 -40 -290 -60 -250 Z" fill="#dcd4c2" stroke={OUT} strokeWidth={6} />
    <path d="M -24 -246 q 10 -6 20 0 M 14 -246 q 10 -6 20 0 M -10 -206 q 14 8 28 0" stroke="#a89e8a" strokeWidth={4} fill="none" />
  </g>
);

/** Manoscritto di Poe: il racconto del viaggio sulla Luna in pallone (1835), con il disegno del pallone. */
export const PoeManuscript: React.FC<{w?: number; h?: number; t?: number; title?: boolean}> = ({w = 420, h = 560, title = true}) => (
  <g>
    <rect x={0} y={0} width={w} height={h} fill="#f2e8cc" stroke={OUT} strokeWidth={6} />
    {title && (
      <g>
        <text x={w / 2} y={60} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize={40} fill="#2a2440">Hans Pfaall</text>
        <text x={w / 2} y={100} textAnchor="middle" fontFamily={FONT_HAND} fontSize={30} fill="#2a2440">a Voyage to the Moon</text>
        <text x={w / 2} y={130} textAnchor="middle" fontFamily={FONT_HAND} fontSize={24} fill="#5a4a6a">by E. A. Poe · June 1835</text>
      </g>
    )}
    {/* il pallone disegnato a penna */}
    <g transform={`translate(${w * 0.72} ${h * 0.5})`} stroke="#2a2440" strokeWidth={4} fill="none">
      <ellipse cx={0} cy={0} rx={50} ry={60} />
      <path d="M -40 34 L -16 96 M 40 34 L 16 96 M 0 60 L 0 96" />
      <rect x={-22} y={96} width={44} height={30} />
      <circle cx={-60} cy={-90} r={22} />
    </g>
    {Array.from({length: 12}, (_, i) => (
      <path key={i} d={`M 30 ${170 + i * 30} q ${40 + (i % 3) * 20} -6 ${i % 4 === 3 ? 120 : 210} 0`} stroke="#3a3450" strokeWidth={4} fill="none" opacity={0.7} />
    ))}
  </g>
);

/* ================================================================ CARTA NAUTICA DELL'ATLANTICO */
type Poly = [number, number][];
/** Proiezione equirettangolare della carta: lon −100…40, lat 56…−46 → 1000×740. */
export const atl = (lon: number, lat: number): [number, number] => [((lon + 100) / 140) * 1000, ((56 - lat) / 102) * 740];
const AMERICAS: Poly = [
  [-100, 60], [-60, 60], [-56, 52], [-66, 45], [-70, 43.5], [-70, 41.6], [-74, 40.6], [-75.5, 38], [-76, 35], [-80, 32], [-81, 30], [-80, 26], [-81, 25], [-82.5, 27.5], [-84, 30], [-89, 30], [-94, 29.5],
  [-97, 26], [-97, 21], [-95, 18.5], [-91, 18.5], [-90.5, 21], [-87, 21.5], [-88, 16], [-84, 15], [-83.5, 11], [-79.5, 9], [-77, 8.5], [-75, 11], [-72, 12], [-64, 10.5], [-60, 8.5], [-52, 5], [-50, 0],
  [-44, -2.5], [-35, -5], [-35, -9], [-39, -15], [-41, -22], [-48, -26], [-53, -34], [-58, -38], [-62, -40], [-65, -42], [-65, -50], [-100, -50],
];
const AFRICA_EU: Poly = [
  [-10, 60], [-10, 44], [-9, 43.5], [-9, 37], [-6, 36], [-10, 31], [-13, 28], [-17, 21], [-16.5, 15], [-17, 14.5], [-15, 11], [-13, 8], [-10, 6], [-7, 4.5], [-3, 5], [2, 6], [6, 4.5], [9, 4], [9.5, 2], [9, -1],
  [12, -5], [13, -9], [12, -15], [11.7, -17], [14.5, -23], [15, -27], [17, -29], [18.4, -34.2], [20, -34.8], [22, -34], [25.5, -34], [27, -33.5], [30, -31], [32, -28], [33, -25.5], [35.5, -24], [35, -20],
  [40, -16], [45, -16], [45, 60],
];
const BRITAIN: Poly = [[-5.7, 50.1], [1.4, 51.2], [1.7, 52.7], [0, 54.5], [-2, 57], [-3.3, 58.6], [-6, 57.5], [-4.8, 54.8], [-3, 53.4], [-4.6, 52.8], [-5.2, 51.7]];
const polyPath = (p: Poly) => 'M ' + p.map(([lo, la]) => atl(lo, la).map((v) => v.toFixed(1)).join(' ')).join(' L ') + ' Z';

/** Carta nautica d'epoca: mare color carta, terre sabbia, rosa dei venti, serpente marino, la rotta tratteggiata (route 0..1). */
export const AtlanticChart: React.FC<{t: number; route?: number; pins?: number; id?: string}> = ({t, route = 0, pins = 1}) => {
  const id = uid();
  const ny = atl(-74, 40.7);
  const cape = atl(18.4, -33.9);
  const ctrl = atl(-30, 0);
  const pathD = `M ${ny[0]} ${ny[1]} Q ${ctrl[0]} ${ctrl[1]} ${cape[0]} ${cape[1]}`;
  const r = rand(5);
  return (
    <g>
      <defs>
        <clipPath id={`${id}c`}>
          <rect x={0} y={0} width={1000} height={740} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}c)`}>
        <rect x={0} y={0} width={1000} height={740} fill="#d9c8a0" />
        {Array.from({length: 40}, (_, i) => {
          const x = r() * 1000;
          const y = r() * 740;
          return <path key={i} d={`M ${x} ${y} q 6 -5 12 0 q 6 5 12 0`} stroke="#8a7a5a" strokeWidth={2} fill="none" opacity={0.6} />;
        })}
        {Array.from({length: 8}, (_, i) => <line key={`v${i}`} x1={i * 140} x2={i * 140} y1={0} y2={740} stroke="#a8956a" strokeWidth={1.5} />)}
        {Array.from({length: 6}, (_, i) => <line key={`h${i}`} x1={0} x2={1000} y1={i * 145} y2={i * 145} stroke="#a8956a" strokeWidth={1.5} />)}
        {[AMERICAS, AFRICA_EU, BRITAIN].map((p, i) => (
          <g key={i}>
            <path d={polyPath(p)} fill="#e8d8ae" stroke="#6a5030" strokeWidth={3} strokeLinejoin="round" />
            <path d={polyPath(p)} fill="none" stroke="#b49a68" strokeWidth={9} opacity={0.35} transform="translate(3 3)" />
          </g>
        ))}
        {/* rosa dei venti */}
        <g transform="translate(560 420)">
          {[0, 90, 180, 270].map((a) => <path key={a} d="M 0 0 L -12 -12 L 0 -70 L 12 -12 Z" transform={`rotate(${a})`} fill={a % 180 ? '#e8d8ae' : '#8a3a2a'} stroke="#5a4020" strokeWidth={3} />)}
          <circle r={8} fill="#5a4020" />
        </g>
        {/* serpente marino */}
        <g transform={`translate(420 ${600 + Math.sin(t * 2) * 6})`} stroke="#4a6a5a" strokeWidth={5} fill="#7aa08a">
          {[0, 1, 2].map((k) => <path key={k} d={`M ${k * 50 - 60} 0 q 22 ${-40 - Math.sin(t * 3 + k) * 6} 44 0`} />)}
          <path d="M 90 0 q 20 -50 44 -40 q 10 10 -6 20" />
        </g>
        <text x={240} y={130} fontFamily={FONT_HAND} fontWeight={700} fontSize={40} fill="#5a4020">America</text>
        <text x={700} y={360} fontFamily={FONT_HAND} fontWeight={700} fontSize={44} fill="#5a4020">Africa</text>
        <text x={430} y={300} fontFamily={FONT_HAND} fontSize={34} fill="#6a5a3a" opacity={0.8}>Atlantic Ocean</text>
        {/* rotta tratteggiata che si disegna (maschera che scorre lungo il percorso) */}
        <mask id={`${id}m`}>
          <path d={pathD} stroke="#fff" strokeWidth={24} fill="none" pathLength={1} strokeDasharray={`${route} 2`} />
        </mask>
        <path d={pathD} stroke="#a8321e" strokeWidth={8} strokeDasharray="22 14" fill="none" strokeLinecap="round" mask={`url(#${id}m)`} />
        {route > 0 && route < 1 && (() => {
          // la nave che segue la rotta
          const u = route;
          const bx = (1 - u) * (1 - u) * ny[0] + 2 * (1 - u) * u * ctrl[0] + u * u * cape[0];
          const by = (1 - u) * (1 - u) * ny[1] + 2 * (1 - u) * u * ctrl[1] + u * u * cape[1];
          return (
            <g transform={`translate(${bx} ${by}) rotate(${Math.sin(t * 4) * 6})`}>
              <path d="M -26 0 L 26 0 L 18 12 L -18 12 Z" fill="#6a4226" stroke={OUT} strokeWidth={4} />
              <path d="M 0 0 L 0 -40 M 0 -36 L 18 -10 L 0 -10 Z M 0 -30 L -16 -10 L 0 -10" stroke={OUT} strokeWidth={3} fill="#f4efe2" />
            </g>
          );
        })()}
        {pins > 0 &&
          [
            {p: ny, label: 'NEW YORK', d: 0},
            {p: cape, label: 'CAPE OF GOOD HOPE', d: 0.9},
          ].map((q, i) => {
            const k = clamp((route - q.d) * 6) * pins;
            if (i === 1 && k <= 0) return null;
            return (
              <g key={i} transform={`translate(${q.p[0]} ${q.p[1]}) scale(${i ? k : pins})`}>
                <circle r={18} fill="#c0392b" stroke={OUT} strokeWidth={5} />
                <circle r={6} fill="#fff" />
                <text x={i ? -26 : 28} y={i ? 50 : -24} textAnchor={i ? 'end' : 'start'} fontFamily={FONT_PRINT} fontWeight={700} fontSize={30} fill="#3a2416" letterSpacing={2}>{q.label}</text>
              </g>
            );
          })}
      </g>
      <rect x={0} y={0} width={1000} height={740} fill="none" stroke="#5a4020" strokeWidth={12} />
    </g>
  );
};

/* ================================================================ CITTÀ DEL CAPO, DI NOTTE */
/** Table Mountain (la montagna piatta) con la "tovaglia" di nuvole che scivola giù dal bordo. */
export const TableMountain: React.FC<{x0?: number; w?: number; y: number; t: number}> = ({x0 = -400, w = 1900, y, t}) => (
  <g>
    <path d={`M ${x0} ${y} L ${x0 + w * 0.12} ${y - 260} L ${x0 + w * 0.24} ${y - 520} L ${x0 + w * 0.66} ${y - 540} L ${x0 + w * 0.74} ${y - 330} L ${x0 + w * 0.82} ${y - 380} L ${x0 + w * 0.92} ${y - 120} L ${x0 + w} ${y} Z`} fill="#3a3456" stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
    {Array.from({length: 12}, (_, i) => <path key={i} d={`M ${x0 + w * (0.26 + i * 0.033)} ${y - 520} l ${-10 - (i % 3) * 8} ${200 + (i % 4) * 40}`} stroke="#2c2846" strokeWidth={8} />)}
    {/* tovaglia di nuvole */}
    {Array.from({length: 8}, (_, i) => {
      const cx = x0 + w * (0.25 + i * 0.055) + Math.sin(t * 0.6 + i) * 10;
      return <ellipse key={`n${i}`} cx={cx} cy={y - 540 + (i % 2) * 10} rx={70} ry={30} fill="#d9d4ea" opacity={0.8} />;
    })}
    {Array.from({length: 6}, (_, i) => {
      const ph = (t * 0.15 + i / 6) % 1;
      return <ellipse key={`d${i}`} cx={x0 + w * (0.3 + i * 0.06)} cy={y - 520 + ph * 160} rx={40} ry={60 * ph + 10} fill="#d9d4ea" opacity={0.5 * (1 - ph)} />;
    })}
  </g>
);

/** Telescopio "vero" di Herschel (rifrattore sul treppiede), puntato in alto. */
export const SmallTelescope: React.FC<{ang?: number; s?: number}> = ({ang = 40, s = 1}) => (
  <g transform={`scale(${s})`}>
    <path d="M 0 -300 L -110 0 M 0 -300 L 110 0 M 0 -300 L 20 0" stroke={OUT} strokeWidth={22} strokeLinecap="round" />
    <path d="M 0 -300 L -110 0 M 0 -300 L 110 0 M 0 -300 L 20 0" stroke="#7a4e2c" strokeWidth={12} strokeLinecap="round" />
    <g transform={`translate(0 -310) rotate(${-ang})`}>
      <rect x={-140} y={-26} width={330} height={52} rx={10} fill="#c9963a" stroke={OUT} strokeWidth={8} />
      <rect x={160} y={-34} width={50} height={68} rx={8} fill="#a87a2a" stroke={OUT} strokeWidth={7} />
      <rect x={-170} y={-14} width={40} height={28} rx={6} fill="#3a3430" stroke={OUT} strokeWidth={6} />
      <path d="M -100 -14 L 140 -14" stroke="#ffe29a" strokeWidth={6} opacity={0.6} />
    </g>
    <circle cx={0} cy={-310} r={20} fill="#3a3430" stroke={OUT} strokeWidth={6} />
  </g>
);

/** Tavolino con la teiera e la tazza (Herschel che beve il tè, ignaro). */
export const TeaTable: React.FC<{t: number; steam?: number}> = ({t, steam = 1}) => (
  <g>
    <rect x={-120} y={-150} width={240} height={24} rx={6} fill="#7a4a2a" stroke={OUT} strokeWidth={7} />
    <path d="M -90 -126 L -100 0 M 90 -126 L 100 0" stroke={OUT} strokeWidth={14} strokeLinecap="round" />
    <path d="M -90 -126 L -100 0 M 90 -126 L 100 0" stroke="#7a4a2a" strokeWidth={7} strokeLinecap="round" />
    <g transform="translate(-40 -150)">
      <path d="M -50 0 C -60 -70 50 -70 40 0 Z" fill="#e8f0f4" stroke={OUT} strokeWidth={6} />
      <path d="M 40 -30 Q 80 -40 86 -66" stroke={OUT} strokeWidth={10} fill="none" strokeLinecap="round" />
      <path d="M -50 -30 C -80 -30 -80 -6 -54 -6" stroke={OUT} strokeWidth={8} fill="none" />
      <circle cx={-6} cy={-58} r={10} fill="#e8f0f4" stroke={OUT} strokeWidth={5} />
      <path d="M -20 -30 q 10 -10 20 0" stroke="#4a7ab0" strokeWidth={6} fill="none" />
    </g>
    {steam > 0 &&
      [0, 1, 2].map((i) => {
        const ph = (t * 0.6 + i / 3) % 1;
        return <path key={i} d={`M ${46 + Math.sin(ph * 6 + i) * 8} ${-216 - ph * 120} q 10 -14 0 -28`} stroke="#ffffff" strokeWidth={6} fill="none" opacity={0.5 * (1 - ph) * steam} strokeLinecap="round" />;
      })}
  </g>
);

/* ================================================================ VARIE */
/** Lente d'ingrandimento (per leggere la firma sull'articolo). Origine = centro della lente. */
export const Magnifier: React.FC<{r?: number; children?: React.ReactNode; id?: string; zoom?: number}> = ({r = 200, children, zoom = 1.8}) => {
  const id = uid();
  return (
    <g>
      <defs>
        <clipPath id={`${id}c`}>
          <circle r={r} />
        </clipPath>
      </defs>
      <path d={`M ${r * 0.7} ${r * 0.7} L ${r * 1.6} ${r * 1.6}`} stroke={OUT} strokeWidth={r * 0.26} strokeLinecap="round" />
      <path d={`M ${r * 0.75} ${r * 0.75} L ${r * 1.55} ${r * 1.55}`} stroke="#6a3a22" strokeWidth={r * 0.16} strokeLinecap="round" />
      <g clipPath={`url(#${id}c)`}>
        <circle r={r} fill="#f6ecd2" />
        <g transform={`scale(${zoom})`}>{children}</g>
        <circle r={r} fill="#bfe4ff" opacity={0.12} />
        <path d={`M ${-r * 0.6} ${-r * 0.3} A ${r * 0.7} ${r * 0.7} 0 0 1 ${-r * 0.2} ${-r * 0.66}`} stroke="#fff" strokeWidth={r * 0.08} fill="none" opacity={0.6} strokeLinecap="round" />
      </g>
      <circle r={r} fill="none" stroke="#c9963a" strokeWidth={r * 0.1} />
      <circle r={r + r * 0.05} fill="none" stroke={OUT} strokeWidth={6} />
      <circle r={r - r * 0.05} fill="none" stroke={OUT} strokeWidth={4} />
    </g>
  );
};

/** Ritratto incorniciato (dipinto a olio) con un soggetto dentro (slot). Origine = centro. */
export const Portrait: React.FC<{w?: number; h?: number; children?: React.ReactNode; plate?: string}> = ({w = 520, h = 660, children, plate}) => {
  const id = uid();
  return (
    <g>
      <defs>
        <clipPath id={`${id}c`}>
          <rect x={-w / 2} y={-h / 2} width={w} height={h} />
        </clipPath>
        <radialGradient id={`${id}g`} cx="50%" cy="40%" r="70%">
          <stop offset="0" stopColor="#6a5a3a" />
          <stop offset="1" stopColor="#2a2016" />
        </radialGradient>
      </defs>
      <rect x={-w / 2 - 50} y={-h / 2 - 50} width={w + 100} height={h + 100} rx={10} fill="#c9963a" stroke={OUT} strokeWidth={10} />
      <rect x={-w / 2 - 30} y={-h / 2 - 30} width={w + 60} height={h + 60} fill="none" stroke="#f0cd72" strokeWidth={8} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={`url(#${id}g)`} stroke={OUT} strokeWidth={6} />
      <g clipPath={`url(#${id}c)`}>{children}</g>
      {plate && (
        <g transform={`translate(0 ${h / 2 + 90})`}>
          <rect x={-200} y={-30} width={400} height={60} rx={8} fill="#d9b45a" stroke={OUT} strokeWidth={6} />
          <text x={0} y={12} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={32} fill="#3a2416" letterSpacing={3}>{plate}</text>
        </g>
      )}
    </g>
  );
};

/** Targhetta d'ottone col nome (scritta nel mondo). */
export const NamePlate: React.FC<{text: string; sub?: string; w?: number}> = ({text, sub, w = 520}) => (
  <g>
    <rect x={-w / 2} y={-50} width={w} height={sub ? 110 : 80} rx={12} fill="#d9b45a" stroke={OUT} strokeWidth={7} />
    <rect x={-w / 2 + 10} y={-40} width={w - 20} height={sub ? 90 : 60} rx={8} fill="none" stroke="#8a6a24" strokeWidth={3} />
    <text x={0} y={sub ? 0 : 6} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={38} fill="#3a2416" letterSpacing={3}>{text}</text>
    {sub && <text x={0} y={42} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={28} fill="#5a3a20">{sub}</text>}
  </g>
);

/** Punto interrogativo che fluttua (Herschel che non sa niente). */
export const QMark: React.FC<{x: number; y: number; k: number; t: number; s?: number}> = ({x, y, k, t, s = 1}) =>
  k > 0 ? (
    <g transform={`translate(${x} ${y - k * 30 + Math.sin(t * 3) * 6}) scale(${s * k}) rotate(${Math.sin(t * 2) * 8})`}>
      <text x={0} y={0} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={150} fill="#fff6dc" stroke={OUT} strokeWidth={10} paintOrder="stroke">?</text>
    </g>
  ) : null;
