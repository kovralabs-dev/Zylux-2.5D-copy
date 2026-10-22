import React from 'react';
import {staticFile} from 'remotion';
import {OUT} from './Character';
import {FONT_HAND, FONT_PRINT} from './fonts';
import {rand} from './kit';

/* =====================================================================
 * SCENOGRAFIE "PRAGA 1618" (defenestrazione): muro esterno del castello con la finestra e il righello dei 70 piedi,
 * cancelleria, quadro devozionale con cornice d'oro, volantino a stampa, mucchio di letame, domino, dizionario,
 * facciata del municipio, ritratto ovale, sala del trono, stemma, scala sociale.
 * Coordinate del mondo 1080×N (2.5D) o locali w×h (piani 3D). Scritte sempre dentro il mondo.
 * ===================================================================== */

const Paint: React.FC<{x?: number; y?: number; w: number; h: number; o?: number}> = ({x = 0, y = 0, w, h, o = 0.4}) => (
  <image href={staticFile('assets/paint.png')} x={x} y={y} width={w} height={h} preserveAspectRatio="none" style={{mixBlendMode: 'overlay'}} opacity={o} />
);

/** Blocchi di pietra (riempie un rettangolo). */
export const Stones: React.FC<{x: number; y: number; w: number; h: number; seed?: number; tone?: string[]}> = ({x, y, w, h, seed = 3, tone = ['#6b5a4c', '#5b4a3e', '#4a3b31']}) => {
  const r = rand(seed);
  const sh = 100;
  const sw = 220;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={tone[1]} />
      {Array.from({length: Math.ceil(h / sh)}, (_, row) =>
        Array.from({length: Math.ceil(w / sw) + 1}, (_, c) => {
          const bx = x + c * sw - (row % 2) * (sw / 2);
          if (bx + sw < x || bx > x + w) return null;
          return <rect key={`${row}-${c}`} x={Math.max(x, bx + 5)} y={y + row * sh + 5} width={Math.min(sw - 10, x + w - Math.max(x, bx + 5))} height={Math.min(sh - 10, y + h - (y + row * sh + 5))} rx={10} fill={r() < 0.5 ? tone[0] : tone[2]} opacity={0.8} />;
        }),
      )}
    </g>
  );
};

/** Finestra ad arco con imposte di legno (open 0..1), interno illuminato. */
export const ArchWindow: React.FC<{x: number; y: number; w: number; h: number; open?: number; inside?: string; t?: number}> = ({x, y, w, h, open = 1, inside = '#ffcf73'}) => {
  const arch = `M ${x} ${y + h} L ${x} ${y + w / 2} A ${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2} L ${x + w} ${y + h} Z`;
  const shW = w / 2;
  return (
    <g>
      <path d={`M ${x - 22} ${y + h + 18} L ${x - 22} ${y + w / 2} A ${w / 2 + 22} ${w / 2 + 22} 0 0 1 ${x + w + 22} ${y + w / 2} L ${x + w + 22} ${y + h + 18} Z`} fill="#8a7a66" stroke={OUT} strokeWidth={8} />
      <path d={arch} fill={inside} stroke={OUT} strokeWidth={8} />
      {/* imposte: open 0 = chiuse, 1 = spalancate contro il muro */}
      {[-1, 1].map((sd) => {
        const hinge = sd < 0 ? x : x + w;
        const ang = open * Math.PI * 0.85;
        const ww = Math.max(8, shW * Math.abs(Math.cos(ang)));
        const inward = Math.cos(ang) > 0;
        const px = sd < 0 ? (inward ? hinge : hinge - ww) : inward ? hinge - ww : hinge;
        const top = y + w * 0.3;
        return (
          <g key={sd}>
            <rect x={px} y={top} width={ww} height={h - w * 0.3} fill="#5e3a22" stroke={OUT} strokeWidth={7} />
            {[0.35, 0.7].map((k) => <rect key={k} x={px} y={top + (h - w * 0.3) * k} width={ww} height={14} fill="#3a2418" />)}
          </g>
        );
      })}
      <rect x={x - 30} y={y + h + 4} width={w + 60} height={34} rx={6} fill="#9a8a74" stroke={OUT} strokeWidth={8} />
    </g>
  );
};

/** Righello dipinto sul muro: da yTop (feet piedi) a yBottom (0). */
export const WallRuler: React.FC<{x: number; yTop: number; yBottom: number; feet: number; hi?: number}> = ({x, yTop, yBottom, feet, hi = -1}) => {
  const pxPerFt = (yBottom - yTop) / feet;
  return (
    <g>
      <rect x={x - 22} y={yTop} width={44} height={yBottom - yTop} fill="#e8c14a" stroke={OUT} strokeWidth={6} />
      {Array.from({length: feet + 1}, (_, f) => {
        const y = yBottom - f * pxPerFt;
        const major = f % 10 === 0;
        return (
          <g key={f}>
            <line x1={x - 22} x2={x - 22 + (major ? 44 : f % 5 === 0 ? 30 : 16)} y1={y} y2={y} stroke={OUT} strokeWidth={major ? 6 : 3} />
            {major && f > 0 && (
              <g>
                <rect x={x + 34} y={y - 34} width={150} height={64} rx={10} fill={f === hi ? '#c0392b' : '#fff1d0'} stroke={OUT} strokeWidth={6} />
                <text x={x + 109} y={y + 12} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={40} fill={f === hi ? '#fff1d0' : '#3a2216'}>{f} FT</text>
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
};

/** Mucchio morbido sotto la finestra (fieno sopra, letame sotto: ambiguo finché non si dice). */
export const Mound: React.FC<{x: number; y: number; w: number; h: number; manure?: number; t?: number}> = ({x, y, w, h, manure = 0, t = 0}) => {
  const r = rand(17);
  return (
    <g>
      <path d={`M ${x - w / 2} ${y} C ${x - w * 0.42} ${y - h * 0.9} ${x + w * 0.42} ${y - h * 0.95} ${x + w / 2} ${y} Z`} fill={manure > 0.5 ? '#5a3a1e' : '#6b4a28'} stroke={OUT} strokeWidth={9} />
      {Array.from({length: 26}, (_, i) => {
        const px = x - w * 0.4 + r() * w * 0.8;
        const py = y - h * 0.15 - r() * h * 0.6;
        return <ellipse key={i} cx={px} cy={py} rx={30 + r() * 30} ry={16 + r() * 12} fill={manure > 0.5 ? '#4a2e16' : '#7a5530'} opacity={0.8} />;
      })}
      {manure < 1 &&
        Array.from({length: 40}, (_, i) => {
          const px = x - w * 0.42 + r() * w * 0.84;
          const py = y - h * 0.5 - r() * h * 0.35;
          const a = (r() - 0.5) * 120;
          return <line key={`s${i}`} x1={px} y1={py} x2={px + Math.cos((a * Math.PI) / 180) * 48} y2={py + Math.sin((a * Math.PI) / 180) * 14} stroke="#e6c46a" strokeWidth={6} strokeLinecap="round" opacity={1 - manure} />;
        })}
      {manure > 0 &&
        [0, 1, 2].map((i) => (
          <path key={`k${i}`} d={`M ${x - 140 + i * 140} ${y - h - 20} q 24 -40 0 -80 q -24 -40 0 -80`} stroke="#7fae3a" strokeWidth={10} fill="none" strokeLinecap="round" opacity={manure * (0.6 + 0.4 * Math.sin(t * 4 + i))} transform={`translate(${Math.sin(t * 3 + i) * 10} 0)`} />
        ))}
    </g>
  );
};

/** Mosche che girano attorno a un punto. */
export const Flies: React.FC<{x: number; y: number; t: number; n?: number; r?: number}> = ({x, y, t, n = 6, r = 160}) => (
  <g>
    {Array.from({length: n}, (_, i) => {
      const a = t * (3 + i * 0.7) + i * 2;
      const fx = x + Math.cos(a) * r * (0.5 + 0.5 * Math.sin(i + t));
      const fy = y + Math.sin(a * 1.3) * r * 0.5;
      return (
        <g key={i} transform={`translate(${fx} ${fy})`}>
          <ellipse cx={-6} cy={-8} rx={9} ry={5} fill="#e6f2ff" opacity={0.7} transform={`rotate(${Math.sin(t * 60 + i) * 30} -6 -8)`} />
          <circle r={7} fill="#1a1a1a" />
        </g>
      );
    })}
  </g>
);

/** Stelline del capogiro attorno a una testa. */
export const DizzyStars: React.FC<{x: number; y: number; t: number; r?: number; o?: number}> = ({x, y, t, r = 90, o = 1}) => (
  <g opacity={o}>
    {[0, 1, 2].map((i) => {
      const a = t * 5 + (i * Math.PI * 2) / 3;
      const sx = x + Math.cos(a) * r;
      const sy = y + Math.sin(a) * r * 0.3;
      return <path key={i} d="M 0 -18 L 5 -5 L 18 -5 L 8 4 L 12 18 L 0 9 L -12 18 L -8 4 L -18 -5 L -5 -5 Z" transform={`translate(${sx} ${sy}) scale(${1.2})`} fill="#ffd84a" stroke={OUT} strokeWidth={4} />;
    })}
  </g>
);

/** Cornice d'oro intagliata (quadro devozionale) con targhetta. */
export const GoldFrame: React.FC<{x: number; y: number; w: number; h: number; label?: string}> = ({x, y, w, h, label}) => (
  <g>
    <defs>
      <linearGradient id="goldG" x1="0" x2="1" y1="0" y2="1">
        <stop offset="0%" stopColor="#f6d36a" />
        <stop offset="50%" stopColor="#c9962c" />
        <stop offset="100%" stopColor="#8a5f16" />
      </linearGradient>
    </defs>
    <path fillRule="evenodd" d={`M ${x - 70} ${y - 70} H ${x + w + 70} V ${y + h + 70} H ${x - 70} Z M ${x} ${y} V ${y + h} H ${x + w} V ${y} Z`} fill="url(#goldG)" stroke={OUT} strokeWidth={10} />
    <rect x={x - 34} y={y - 34} width={w + 68} height={h + 68} fill="none" stroke="#8a5f16" strokeWidth={8} />
    {[[x - 70, y - 70], [x + w + 70, y - 70], [x - 70, y + h + 70], [x + w + 70, y + h + 70]].map(([cx, cy], i) => (
      <circle key={i} cx={cx} cy={cy} r={46} fill="url(#goldG)" stroke={OUT} strokeWidth={8} />
    ))}
    {label && (
      <g>
        <rect x={x + w / 2 - 200} y={y + h + 40} width={400} height={70} rx={10} fill="#3a2418" stroke="#c9962c" strokeWidth={6} />
        <text x={x + w / 2} y={y + h + 90} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={44} fill="#f6d36a" letterSpacing={4}>{label}</text>
      </g>
    )}
  </g>
);

/** Nuvole dorate + raggi (dentro il quadro). */
export const HeavenSky: React.FC<{x: number; y: number; w: number; h: number; t: number}> = ({x, y, w, h, t}) => {
  const r = rand(8);
  return (
    <g>
      <defs>
        <radialGradient id="heaven" cx="50%" cy="25%" r="80%">
          <stop offset="0%" stopColor="#fff6d0" />
          <stop offset="45%" stopColor="#f2c46a" />
          <stop offset="100%" stopColor="#b8704a" />
        </radialGradient>
      </defs>
      <rect x={x} y={y} width={w} height={h} fill="url(#heaven)" />
      {Array.from({length: 14}, (_, i) => {
        const a = -Math.PI / 2 + (i - 6.5) * 0.17 + Math.sin(t * 0.6) * 0.02;
        return <path key={i} d={`M ${x + w / 2} ${y + h * 0.18} L ${x + w / 2 + Math.cos(a - 0.04) * 2000} ${y + h * 0.18 + Math.sin(a - 0.04) * -2000 * -1} L ${x + w / 2 + Math.cos(a + 0.04) * 2000} ${y + h * 0.18 + Math.sin(a + 0.04) * 2000}`} fill="#fff8dc" opacity={0.12} />;
      })}
      {Array.from({length: 12}, (_, i) => {
        const cx = x + r() * w;
        const cy = y + h * (0.55 + r() * 0.45);
        const s = 0.8 + r() * 0.8;
        return (
          <g key={`c${i}`} transform={`translate(${cx + Math.sin(t * 0.5 + i) * 10} ${cy}) scale(${s})`}>
            {[[-60, 0, 60], [0, -30, 75], [60, 0, 60], [0, 20, 70]].map(([dx, dy, rr], k) => <circle key={k} cx={dx} cy={dy} r={rr} fill="#fff4e0" stroke="#e0b070" strokeWidth={5} />)}
          </g>
        );
      })}
    </g>
  );
};

/** Volantino a stampa (carta, bordo xilografico, titolo). */
export const PamphletSheet: React.FC<{x: number; y: number; w: number; h: number; title: string; sub?: string}> = ({x, y, w, h, title, sub}) => (
  <g>
    <rect x={x + 14} y={y + 18} width={w} height={h} fill="#000" opacity={0.35} />
    <rect x={x} y={y} width={w} height={h} fill="#efe3c6" stroke="#8a6a3a" strokeWidth={6} />
    <Paint x={x} y={y} w={w} h={h} o={0.6} />
    <rect x={x + 30} y={y + 30} width={w - 60} height={h - 60} fill="none" stroke="#3a2a1a" strokeWidth={10} />
    <rect x={x + 48} y={y + 48} width={w - 96} height={h - 96} fill="none" stroke="#3a2a1a" strokeWidth={3} strokeDasharray="14 8" />
    <text x={x + w / 2} y={y + 140} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={84} fill="#2a1a10" letterSpacing={4}>{title}</text>
    {sub && <text x={x + w / 2} y={y + 200} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize={48} fill="#4a2a18">{sub}</text>}
  </g>
);

/** Tessera del domino (piano 3D): avorio, bordo nero, etichetta e icona. */
export const Domino: React.FC<{w: number; h: number; label: string; icon: 'window' | 'swords' | 'cannon' | 'helmet' | 'flag' | 'skull' | 'none'; big?: boolean}> = ({w, h, label, icon, big}) => (
  <g>
    <rect x={4} y={4} width={w - 8} height={h - 8} rx={26} fill="#f4ecd8" stroke="#1a1414" strokeWidth={10} />
    <line x1={30} x2={w - 30} y1={h * 0.5} y2={h * 0.5} stroke="#1a1414" strokeWidth={8} />
    <g transform={`translate(${w / 2} ${h * (big ? 0.74 : 0.27)}) scale(${w / 260})`}>
      {icon === 'window' && (
        <g>
          <path d="M -40 50 L -40 -10 A 40 40 0 0 1 40 -10 L 40 50 Z" fill="#ffcf73" stroke="#1a1414" strokeWidth={8} />
          <circle cx={58} cy={10} r={14} fill="#1a1414" />
          <path d="M 58 24 L 70 60 M 58 34 L 40 46 M 58 34 L 82 30" stroke="#1a1414" strokeWidth={8} strokeLinecap="round" />
        </g>
      )}
      {icon === 'swords' && <path d="M -50 -50 L 50 50 M 50 -50 L -50 50 M -60 30 L -30 60 M 60 30 L 30 60" stroke="#1a1414" strokeWidth={12} strokeLinecap="round" />}
      {icon === 'cannon' && (
        <g fill="#1a1414">
          <rect x={-60} y={-20} width={100} height={36} rx={14} transform="rotate(-20)" />
          <circle cx={-10} cy={30} r={22} />
        </g>
      )}
      {icon === 'helmet' && <path d="M -60 20 Q -60 -50 0 -50 Q 60 -50 60 20 L 80 30 L -80 30 Z" fill="#1a1414" />}
      {icon === 'flag' && (
        <g>
          <line x1={-40} y1={-60} x2={-40} y2={60} stroke="#1a1414" strokeWidth={10} />
          <path d="M -40 -60 L 50 -40 L -40 -10 Z" fill="#c0392b" stroke="#1a1414" strokeWidth={6} />
        </g>
      )}
      {icon === 'skull' && (
        <g fill="#1a1414">
          <circle r={40} />
          <rect x={-24} y={26} width={48} height={30} rx={6} />
          <circle cx={-15} cy={-4} r={11} fill="#f4ecd8" />
          <circle cx={15} cy={-4} r={11} fill="#f4ecd8" />
        </g>
      )}
    </g>
    {/* sulla tessera grande la scritta sta in alto: in basso la copre la tessera precedente */}
    <text x={w / 2} y={big ? h * 0.24 : h * 0.78} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={big ? h * 0.16 : h * 0.16} fill="#1a1414">{label}</text>
    {big && <text x={w / 2} y={h * 0.4} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={h * 0.06} fill="#8e1b1b">THIRTY YEARS' WAR</text>}
  </g>
);

/** Dizionario aperto su un leggio (open 0..1 = copertina che si apre). Contenuto delle pagine passato come children (coordinate della pagina destra 0..pw). */
export const BigDictionary: React.FC<{x: number; y: number; w: number; h: number; open: number; children?: React.ReactNode; left?: React.ReactNode}> = ({x, y, w, h, open, children, left}) => {
  const pw = w / 2;
  return (
    <g>
      <rect x={x - 20} y={y + h - 10} width={w + 40} height={60} rx={14} fill="#5e3a22" stroke={OUT} strokeWidth={9} />
      <rect x={x + 12} y={y + 14} width={w} height={h} rx={16} fill="#000" opacity={0.3} />
      {/* pagine */}
      <rect x={x} y={y} width={w} height={h} rx={12} fill="#f3e8cc" stroke="#8a6a3a" strokeWidth={6} />
      <Paint x={x} y={y} w={w} h={h} o={0.5} />
      <line x1={x + pw} x2={x + pw} y1={y + 10} y2={y + h - 10} stroke="#b39461" strokeWidth={6} />
      <g transform={`translate(${x + pw} ${y})`}>{children}</g>
      <g transform={`translate(${x} ${y})`}>{left}</g>
      {/* copertina che si apre (si piega verso sinistra) */}
      {open < 1 && (
        <g transform={`translate(${x + pw} ${y}) scale(${Math.cos(open * Math.PI)} 1)`}>
          <rect x={0} y={-6} width={pw + 10} height={h + 12} rx={14} fill={open < 0.5 ? '#6e2f22' : '#efe0bd'} stroke={OUT} strokeWidth={9} />
          {open < 0.5 && (
            <g>
              <rect x={pw * 0.12} y={h * 0.1} width={pw * 0.8} height={h * 0.8} rx={8} fill="none" stroke="#d4a72c" strokeWidth={6} />
              <text x={pw * 0.52} y={h * 0.46} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={pw * 0.13} fill="#f3d27a" letterSpacing={3}>DICTIONARY</text>
            </g>
          )}
        </g>
      )}
    </g>
  );
};

/** Facciata del municipio con finestre datate. */
export const HallFacade: React.FC<{x: number; y: number; w: number; h: number; years: string[]; seed?: number}> = ({x, y, w, h, years, seed = 4}) => {
  const n = years.length;
  return (
    <g>
      <Stones x={x} y={y} w={w} h={h} seed={seed} tone={['#8a7a66', '#7a6a58', '#6a5a4a']} />
      <path d={`M ${x - 40} ${y} L ${x + w / 2} ${y - 260} L ${x + w + 40} ${y} Z`} fill="#6a3a2a" stroke={OUT} strokeWidth={10} strokeLinejoin="round" />
      <rect x={x} y={y} width={w} height={h} fill="none" stroke={OUT} strokeWidth={10} />
      {years.map((yr, i) => {
        const wx = x + (w / n) * (i + 0.5) - 90;
        return (
          <g key={i}>
            <ArchWindow x={wx} y={y + 120} w={180} h={300} open={1} />
            <rect x={wx + 10} y={y + 470} width={160} height={70} rx={10} fill="#3a2418" stroke="#c9962c" strokeWidth={6} />
            <text x={wx + 90} y={y + 520} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={46} fill="#f6d36a" letterSpacing={3}>{yr}</text>
          </g>
        );
      })}
    </g>
  );
};

/** Ritratto ovale con targhetta (il ritratto "prende vita": i figli sono il personaggio). */
export const OvalPortrait: React.FC<{cx: number; cy: number; rx: number; ry: number; name: string; children: React.ReactNode; id: string}> = ({cx, cy, rx, ry, name, children, id}) => (
  <g>
    <defs>
      <clipPath id={id}>
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} />
      </clipPath>
      <radialGradient id={`${id}bg`} cx="50%" cy="40%" r="70%">
        <stop offset="0%" stopColor="#5a7a5a" />
        <stop offset="100%" stopColor="#1e2e22" />
      </radialGradient>
    </defs>
    <ellipse cx={cx + 12} cy={cy + 16} rx={rx + 60} ry={ry + 60} fill="#000" opacity={0.35} />
    <ellipse cx={cx} cy={cy} rx={rx + 60} ry={ry + 60} fill="url(#goldG)" stroke={OUT} strokeWidth={10} />
    <ellipse cx={cx} cy={cy} rx={rx + 22} ry={ry + 22} fill="none" stroke="#8a5f16" strokeWidth={8} />
    <g clipPath={`url(#${id})`}>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${id}bg)`} />
      {children}
    </g>
    <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={OUT} strokeWidth={8} />
    <rect x={cx - 230} y={cy + ry + 80} width={460} height={78} rx={10} fill="#3a2418" stroke="#c9962c" strokeWidth={6} />
    <text x={cx} y={cy + ry + 134} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={46} fill="#f6d36a" letterSpacing={3}>{name}</text>
  </g>
);

/** Trono con tende rosse (sala del trono). */
export const ThroneRoom: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={-700} y={-700} width={2500} height={2400} fill="#3a1414" />
    {Array.from({length: 22}, (_, i) => (
      <rect key={i} x={-700 + i * 115} y={-700} width={60} height={2400} fill="#4a1a1a" opacity={0.7} />
    ))}
    <Paint x={-200} y={-200} w={1500} h={2000} o={0.35} />
    {/* stendardi con l'aquila */}
    {[150, 930].map((x, i) => (
      <g key={x} transform={`translate(${x - 110} 220)`}>
        <rect x={-10} y={-14} width={240} height={18} rx={8} fill="#5e3a22" />
        <path d={`M 0 0 L 220 0 L 220 ${520 + Math.sin(t + i) * 6} L 110 ${450 + Math.sin(t + i) * 6} L 0 ${520 + Math.sin(t + i) * 6} Z`} fill="#e8c14a" stroke={OUT} strokeWidth={7} />
        <g transform="translate(110 210)" fill="#1a1414">
          <ellipse rx={30} ry={46} />
          <path d="M -30 -20 L -100 -60 L -80 0 L -110 20 L -40 20 Z M 30 -20 L 100 -60 L 80 0 L 110 20 L 40 20 Z" />
          <circle cx={-18} cy={-60} r={16} />
          <circle cx={18} cy={-60} r={16} />
        </g>
      </g>
    ))}
    {/* trono */}
    <path d="M 360 1500 L 360 700 Q 540 520 720 700 L 720 1500 Z" fill="#8e1b1b" stroke={OUT} strokeWidth={10} />
    <path d="M 340 720 Q 540 470 740 720" fill="none" stroke="#e8c14a" strokeWidth={22} />
    <circle cx={540} cy={560} r={40} fill="#e8c14a" stroke={OUT} strokeWidth={8} />
    <rect x={300} y={1180} width={480} height={90} rx={14} fill="#e8c14a" stroke={OUT} strokeWidth={9} />
    <rect x={320} y={1270} width={60} height={260} fill="#e8c14a" stroke={OUT} strokeWidth={8} />
    <rect x={700} y={1270} width={60} height={260} fill="#e8c14a" stroke={OUT} strokeWidth={8} />
    <rect x={-700} y={1530} width={2500} height={600} fill="#5a1a1a" />
    <path d="M 340 1530 L 740 1530 L 900 2200 L 180 2200 Z" fill="#a32a1f" opacity={0.85} />
  </g>
);

/** Stemma con finestra e figurina che cade, elmo sopra e cartiglio (text, sub). */
export const CoatOfArms: React.FC<{x: number; y: number; s: number; text: string; textP: number; sub: string; subP: number; t: number}> = ({x, y, s, text, textP, sub, subP, t}) => {
  const fy = ((t * 0.9) % 1) * 160;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* elmo */}
      <g transform="translate(0 -330)">
        <path d="M -80 60 Q -90 -60 0 -70 Q 90 -60 80 60 Z" fill="#b8b8c0" stroke={OUT} strokeWidth={9} />
        {[-40, -15, 15, 40].map((dx) => <line key={dx} x1={dx} x2={dx} y1={-10} y2={50} stroke={OUT} strokeWidth={7} />)}
        <path d="M -40 -70 C -80 -160 40 -190 60 -120 C 20 -150 -10 -120 -40 -70 Z" fill="#c0392b" stroke={OUT} strokeWidth={7} />
      </g>
      {/* scudo */}
      <path d="M -230 -260 L 230 -260 L 230 40 Q 230 230 0 300 Q -230 230 -230 40 Z" fill="#2f5d8c" stroke={OUT} strokeWidth={12} />
      <path d="M 0 -260 L 0 296 M -230 -40 L 230 -40" stroke="#e8c14a" strokeWidth={10} opacity={0.5} />
      <g transform="translate(-30 -150)">
        <path d="M -70 160 L -70 30 A 70 70 0 0 1 70 30 L 70 160 Z" fill="#ffcf73" stroke={OUT} strokeWidth={9} />
        <path d="M -70 160 L -70 30 A 70 70 0 0 1 70 30 L 70 160" fill="none" stroke="#e8c14a" strokeWidth={6} />
      </g>
      {/* figurina che cade in loop dal davanzale */}
      <g transform={`translate(${90 + fy * 0.35} ${-10 + fy}) rotate(${fy * 1.6})`}>
        <circle r={22} fill="#f7d8bb" stroke={OUT} strokeWidth={6} />
        <path d="M 0 22 L 0 70 M 0 35 L -30 20 M 0 35 L 30 20 M 0 70 L -22 100 M 0 70 L 22 100" stroke={OUT} strokeWidth={9} strokeLinecap="round" />
      </g>
      {/* cartigli */}
      {[{txt: text, p: textP, yy: 360, c: '#efe0bd', fs: 64}, {txt: sub, p: subP, yy: 470, c: '#e8d0a0', fs: 50}].map((rb, i) =>
        rb.p > 0 ? (
          <g key={i} opacity={Math.min(1, rb.p * 1.5)} transform={`translate(0 ${rb.yy}) scale(${0.6 + 0.4 * rb.p} 1)`}>
            <path d="M -380 -50 L 380 -50 L 420 0 L 380 50 L -380 50 L -420 0 Z" fill={rb.c} stroke={OUT} strokeWidth={9} strokeLinejoin="round" />
            <text x={0} y={rb.fs * 0.35} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={rb.fs} fill="#5a1a10" letterSpacing={4}>{rb.txt}</text>
          </g>
        ) : null,
      )}
    </g>
  );
};

/** Scala alta di legno con targhette ai pioli (dal basso: labels[0]). */
export const SocialLadder: React.FC<{x: number; yBottom: number; h: number; labels: string[]}> = ({x, yBottom, h, labels}) => {
  const n = labels.length;
  const step = h / n;
  return (
    <g>
      <rect x={x - 130} y={yBottom - h - 60} width={34} height={h + 60} rx={10} fill="#8a5a36" stroke={OUT} strokeWidth={8} />
      <rect x={x + 96} y={yBottom - h - 60} width={34} height={h + 60} rx={10} fill="#8a5a36" stroke={OUT} strokeWidth={8} />
      {Array.from({length: n * 2}, (_, i) => (
        <rect key={i} x={x - 100} y={yBottom - (i + 0.5) * (step / 2) - 10} width={200} height={20} rx={8} fill="#a8743e" stroke={OUT} strokeWidth={6} />
      ))}
      {labels.map((l, i) => {
        const y = yBottom - (i + 0.5) * step;
        const right = i % 2 === 0;
        return (
          <g key={i} transform={`translate(${right ? x + 160 : x - 160} ${y})`}>
            <rect x={right ? 0 : -300} y={-40} width={300} height={80} rx={12} fill={i === n - 1 ? '#e8c14a' : '#efe0bd'} stroke={OUT} strokeWidth={7} />
            <text x={right ? 150 : -150} y={16} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={44} fill="#3a2216" letterSpacing={2}>{l}</text>
          </g>
        );
      })}
    </g>
  );
};

/** Cielo al tramonto 2.5D (per il muro esterno e i cieli). */
export const DuskBackdrop: React.FC<{x: number; y: number; w: number; h: number; id?: string}> = ({x, y, w, h, id = 'duskBd'}) => {
  const r = rand(5);
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#141c3a" />
          <stop offset="55%" stopColor="#4a3a68" />
          <stop offset="85%" stopColor="#c97a4e" />
          <stop offset="100%" stopColor="#f2b56b" />
        </linearGradient>
      </defs>
      <rect x={x} y={y} width={w} height={h} fill={`url(#${id})`} />
      {Array.from({length: 30}, (_, i) => <circle key={i} cx={x + r() * w} cy={y + r() * h * 0.4} r={2 + r() * 2.5} fill="#fff" opacity={0.3 + r() * 0.5} />)}
    </g>
  );
};

/** Profilo dei tetti di Praga in controluce (riga di case e guglie). */
export const RoofLine: React.FC<{x: number; y: number; w: number; color?: string; seed?: number}> = ({x, y, w, color = '#2a2238', seed = 9}) => {
  const r = rand(seed);
  const parts: string[] = [`M ${x} ${y + 400}`];
  let cx = x;
  while (cx < x + w) {
    const bw = 80 + r() * 120;
    const bh = 120 + r() * 200;
    const spire = r() < 0.18;
    parts.push(`L ${cx} ${y - bh + 60}`);
    if (spire) parts.push(`L ${cx + bw / 2} ${y - bh - 220}`);
    else parts.push(`L ${cx + bw / 2} ${y - bh}`);
    parts.push(`L ${cx + bw} ${y - bh + 60}`);
    cx += bw;
  }
  parts.push(`L ${x + w} ${y + 400} Z`);
  return <path d={parts.join(' ')} fill={color} />;
};

/* =====================================================================
 * DISEGNI PER I PIANI 3D
 * ===================================================================== */

/** Muro esterno del castello (piano 3D) con la finestra in alto (wx, wy = centro della finestra in coordinate locali). */
export const CastleWallPlane: React.FC<{w: number; h: number; wx: number; wy: number; open?: number}> = ({w, h, wx, wy, open = 1}) => (
  <g>
    <Stones x={0} y={0} w={w} h={h} seed={12} />
    <Paint w={w} h={h} o={0.35} />
    <ArchWindow x={wx - 150} y={wy - 220} w={300} h={420} open={open} />
    {[0.22, 0.78].map((k) => (
      <g key={k}>
        <ArchWindow x={w * k - 110} y={wy - 160} w={220} h={320} open={0} inside="#3a3046" />
      </g>
    ))}
  </g>
);

/** Facciata lunga del palazzo del castello (piano 3D). */
export const PalaceFacade: React.FC<{w: number; h: number}> = ({w, h}) => {
  const cols = Math.floor(w / 140);
  return (
    <g>
      <rect x={0} y={h * 0.22} width={w} height={h * 0.78} fill="#e8dcc2" stroke={OUT} strokeWidth={12} />
      <path d={`M -20 ${h * 0.24} L ${w * 0.08} 0 L ${w * 0.92} 0 L ${w + 20} ${h * 0.24} Z`} fill="#5a6a7a" stroke={OUT} strokeWidth={12} strokeLinejoin="round" />
      {[0, 1, 2].map((row) =>
        Array.from({length: cols}, (_, c) => (
          <rect key={`${row}-${c}`} x={c * 140 + 40} y={h * 0.3 + row * h * 0.22} width={60} height={h * 0.14} rx={6} fill={(row + c) % 3 === 0 ? '#ffcf73' : '#3a3046'} stroke={OUT} strokeWidth={6} />
        )),
      )}
      <Paint w={w} h={h} o={0.3} />
    </g>
  );
};

/** Cattedrale gotica con due guglie (piano 3D). */
export const Cathedral: React.FC<{w: number; h: number}> = ({w, h}) => (
  <g>
    <path d={`M ${w * 0.1} ${h} L ${w * 0.1} ${h * 0.45} L ${w * 0.2} ${h * 0.12} L ${w * 0.3} ${h * 0.45} L ${w * 0.3} ${h * 0.35} L ${w * 0.5} ${h * 0.0} L ${w * 0.7} ${h * 0.35} L ${w * 0.7} ${h * 0.45} L ${w * 0.8} ${h * 0.12} L ${w * 0.9} ${h * 0.45} L ${w * 0.9} ${h} Z`} fill="#4a4a52" stroke={OUT} strokeWidth={12} strokeLinejoin="round" />
    <circle cx={w * 0.5} cy={h * 0.55} r={w * 0.09} fill="#c97a4e" stroke={OUT} strokeWidth={8} />
    {[0.2, 0.8].map((k) => <rect key={k} x={w * k - 18} y={h * 0.55} width={36} height={h * 0.2} rx={16} fill="#ffcf73" stroke={OUT} strokeWidth={6} />)}
    <Paint w={w} h={h} o={0.3} />
  </g>
);

/** Collina verde-bruna (piano 3D). */
export const HillPlane: React.FC<{w: number; h: number}> = ({w, h}) => (
  <g>
    <path d={`M 0 ${h} C ${w * 0.1} ${h * 0.3} ${w * 0.3} ${h * 0.05} ${w * 0.5} ${h * 0.04} C ${w * 0.7} ${h * 0.05} ${w * 0.9} ${h * 0.3} ${w} ${h} Z`} fill="#3f5a36" stroke={OUT} strokeWidth={10} />
    {Array.from({length: 18}, (_, i) => {
      const r = rand(i + 70);
      const x = w * (0.1 + r() * 0.8);
      const y = h * (0.35 + r() * 0.5);
      return <circle key={i} cx={x} cy={y} r={40 + r() * 40} fill="#2f4a2a" />;
    })}
    <Paint w={w} h={h} o={0.35} />
  </g>
);

/** Terreno con il fiume (vista in pianta: il fiume corre lungo la larghezza). */
export const RiverGround: React.FC<{w: number; h: number; riverY: number; riverH: number}> = ({w, h, riverY, riverH}) => (
  <g>
    <rect width={w} height={h} fill="#3f5a36" />
    <rect x={0} y={riverY} width={w} height={riverH} fill="#2f4a6b" />
    {Array.from({length: 40}, (_, i) => {
      const r = rand(i + 90);
      const x = r() * w;
      const y = riverY + r() * riverH;
      return <path key={i} d={`M ${x} ${y} q 30 -14 60 0 q 30 14 60 0`} stroke="#6a8ab0" strokeWidth={8} fill="none" opacity={0.6} />;
    })}
    <Paint w={w} h={h} o={0.35} />
  </g>
);
