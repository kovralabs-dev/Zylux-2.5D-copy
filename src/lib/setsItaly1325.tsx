import React from 'react';
import {OUT} from './Character';
import {FONT_HAND, FONT_PRINT, FONT_TITLE} from './fonts';
import {fbm} from './fx';
import {clamp, mix, rand, ramp} from './kit';
import {WoodBucket} from './propsDumb';
import {WavingFlag} from './setsSea';

/* =====================================================================
 * ITALIA, 1325 (la guerra della secchia): mappa con Modena e Bologna, skyline delle due città (la Ghirlandina,
 * le Due Torri), mura merlate con la porta e la saracinesca, il pozzo con la secchia, folle di soldati, campo di Zappolino,
 * clessidra, palco dell'opera, la torre Ghirlandina oggi.
 * ===================================================================== */

const STONE = '#d9c49a';
const BRICK = '#c4825a';
const ROOF = '#b8553a';

/** Mappa dell'Italia su pergamena (coordinate interne 1000×700): lo stivale, Modena e Bologna vicine; hl = 0..1 le due città. */
export const ItalyMap: React.FC<{w: number; h: number; t: number; hl?: number; year?: string; fight?: number}> = ({w, h, t, hl = 0, year, fight = 0}) => {
  const boot = [
    [250, 90], [330, 80], [420, 70], [520, 90], [560, 140], [520, 170], [470, 200], [450, 240], [470, 290], [520, 340], [580, 390], [640, 440], [700, 470], [760, 520],
    [800, 560], [780, 600], [730, 580], [700, 610], [690, 660], [650, 640], [640, 580], [600, 520], [530, 470], [470, 420], [420, 360], [380, 300], [330, 250], [300, 200], [260, 150],
  ];
  const d = `M ${boot.map(([x, y], i) => `${x + fbm(i, 3) * 6} ${y + fbm(i + 9, 3) * 6}`).join(' L ')} Z`;
  const mod = [372, 196];
  const bol = [420, 208];
  return (
    <g transform={`scale(${w / 1000} ${h / 700})`}>
      <rect x={0} y={0} width={1000} height={700} rx={12} fill="#ecdcb4" stroke={OUT} strokeWidth={8} />
      <rect x={24} y={24} width={952} height={652} fill="#a9c9cc" opacity={0.55} />
      <path d="M 24 24 L 600 24 L 560 90 L 420 60 L 250 80 L 140 130 L 24 160 Z" fill="#cdb27a" stroke={OUT} strokeWidth={5} />
      <path d={d} fill="#d8bd84" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
      <path d="M 640 630 L 720 620 L 760 650 L 700 676 L 640 670 Z" fill="#d8bd84" stroke={OUT} strokeWidth={5} />
      <path d="M 300 420 L 340 410 L 350 480 L 310 500 L 290 460 Z" fill="#d8bd84" stroke={OUT} strokeWidth={5} />
      <text x={560} y={420} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize={40} fill="#5a3a22" transform="rotate(38 560 420)">Italy</text>
      {/* le due città rivali, a 40 km di distanza */}
      {[{p: mod, n: 'Modena', c: '#2f5aa8', dx: -70}, {p: bol, n: 'Bologna', c: '#c0392b', dx: 80}].map((c, i) => (
        <g key={i}>
          <circle cx={c.p[0]} cy={c.p[1]} r={9 + hl * 8} fill={c.c} stroke={OUT} strokeWidth={4} />
          <text x={c.p[0] + c.dx} y={c.p[1] - 24} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={28 + hl * 8} fill={c.c} opacity={0.4 + hl * 0.6}>{c.n}</text>
        </g>
      ))}
      {fight > 0 && (
        <g transform={`translate(396 202) scale(${fight})`}>
          <path d="M -30 -30 L 30 30 M 30 -30 L -30 30" stroke="#3a2416" strokeWidth={8} strokeLinecap="round" />
          <path d="M 0 -50 L 8 -20 L 40 -20 L 14 0 L 24 32 L 0 14 L -24 32 L -14 0 L -40 -20 L -8 -20 Z" fill="#f2c14e" opacity={0.4 + 0.4 * Math.sin(t * 9)} />
        </g>
      )}
      {year && <text x={860} y={110} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={76} fill="#8a2a24" opacity={0.85}>{year}</text>}
      <rect x={0} y={0} width={1000} height={700} rx={12} fill="none" stroke="#a8844a" strokeWidth={26} opacity={0.35} />
    </g>
  );
};

/** Torre medievale: larghezza w, altezza h, merli in cima; lean = gradi (la Garisenda pende). */
export const Tower: React.FC<{x: number; y: number; w: number; h: number; c?: string; lean?: number; spire?: boolean; windows?: number}> = ({x, y, w, h, c = BRICK, lean = 0, spire = false, windows = 3}) => (
  <g transform={`translate(${x} ${y}) rotate(${lean})`}>
    <rect x={-w / 2} y={-h} width={w} height={h} fill={c} stroke={OUT} strokeWidth={8} />
    <rect x={-w / 2} y={-h} width={w * 0.22} height={h} fill="#000" opacity={0.1} />
    {!spire && Array.from({length: Math.max(2, Math.round(w / 34))}, (_, i) => <rect key={i} x={-w / 2 + i * (w / Math.max(2, Math.round(w / 34))) + 3} y={-h - 26} width={w / Math.max(2, Math.round(w / 34)) - 12} height={28} fill={c} stroke={OUT} strokeWidth={6} />)}
    {spire && (
      <g>
        <path d={`M ${-w / 2 - 6} ${-h} L ${w / 2 + 6} ${-h} L ${w / 2 - 6} ${-h - 70} L ${-w / 2 + 6} ${-h - 70} Z`} fill={STONE} stroke={OUT} strokeWidth={7} />
        <path d={`M ${-w / 2 + 6} ${-h - 70} L 0 ${-h - 70 - w * 2.2} L ${w / 2 - 6} ${-h - 70} Z`} fill="#e8dcc0" stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
        <circle cx={0} cy={-h - 70 - w * 2.2} r={8} fill="#d4a84a" stroke={OUT} strokeWidth={4} />
      </g>
    )}
    {Array.from({length: windows}, (_, i) => (
      <path key={i} d={`M ${-w * 0.14} ${-h * (0.25 + i * 0.22)} L ${-w * 0.14} ${-h * (0.25 + i * 0.22) - 40} Q 0 ${-h * (0.25 + i * 0.22) - 62} ${w * 0.14} ${-h * (0.25 + i * 0.22) - 40} L ${w * 0.14} ${-h * (0.25 + i * 0.22)} Z`} fill="#2a1a12" />
    ))}
  </g>
);

/** Muro merlato da x0 a x1 con base a y e altezza h; gate = posizione della porta (opzionale), portcullis 0..1 abbassata. */
export const CityWall: React.FC<{x0: number; x1: number; y: number; h?: number; gate?: number; portcullis?: number; doors?: number; c?: string; children?: React.ReactNode}> = ({x0, x1, y, h = 260, gate, portcullis = 0, doors = 0, c = STONE, children}) => {
  const n = Math.round((x1 - x0) / 60);
  return (
    <g>
      <rect x={x0} y={y - h} width={x1 - x0} height={h} fill={c} stroke={OUT} strokeWidth={9} />
      {Array.from({length: n}, (_, i) => (i % 2 ? null : <rect key={i} x={x0 + i * 60} y={y - h - 44} width={60} height={46} fill={c} stroke={OUT} strokeWidth={7} />))}
      {Array.from({length: Math.round(h / 50)}, (_, j) => <path key={j} d={`M ${x0} ${y - h + 40 + j * 50} L ${x1} ${y - h + 40 + j * 50}`} stroke="#b8a070" strokeWidth={3} opacity={0.6} />)}
      {gate !== undefined && (
        <g>
          <path d={`M ${gate - 140} ${y} L ${gate - 140} ${y - 190} Q ${gate} ${y - 330} ${gate + 140} ${y - 190} L ${gate + 140} ${y} Z`} fill="#1e140e" stroke={OUT} strokeWidth={9} />
          {children}
          {/* battenti di legno che si chiudono (doors 0 aperti → 1 chiusi) */}
          {doors > 0 && (
            <g>
              <rect x={gate - 140} y={y - 230} width={140 * doors} height={230} fill="#7a5030" stroke={OUT} strokeWidth={7} />
              <rect x={gate + 140 - 140 * doors} y={y - 230} width={140 * doors} height={230} fill="#7a5030" stroke={OUT} strokeWidth={7} />
            </g>
          )}
          <g transform={`translate(0 ${-(1 - portcullis) * 280})`}>
            <clipPath id={`pc${Math.round(gate)}`}>
              <path d={`M ${gate - 140} ${y} L ${gate - 140} ${y - 190} Q ${gate} ${y - 330} ${gate + 140} ${y - 190} L ${gate + 140} ${y} Z`} />
            </clipPath>
            <g clipPath={`url(#pc${Math.round(gate)})`} style={{}}>
              {Array.from({length: 7}, (_, i) => <rect key={i} x={gate - 130 + i * 42} y={y - 340} width={14} height={360} fill="#3a3438" />)}
              {Array.from({length: 7}, (_, j) => <rect key={`h${j}`} x={gate - 140} y={y - 320 + j * 50} width={280} height={12} fill="#3a3438" />)}
            </g>
          </g>
          <path d={`M ${gate - 160} ${y - 200} Q ${gate} ${y - 350} ${gate + 160} ${y - 200}`} stroke={OUT} strokeWidth={10} fill="none" />
        </g>
      )}
    </g>
  );
};

/** Skyline di una città (Modena con la Ghirlandina e il duomo, oppure Bologna con le Due Torri). */
export const CitySkyline: React.FC<{x: number; y: number; s?: number; city: 'modena' | 'bologna'; t?: number; flag?: boolean}> = ({x, y, s = 1, city, t = 0, flag = true}) => {
  const r = rand(city === 'modena' ? 3 : 8);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* case dietro le mura */}
      {Array.from({length: 9}, (_, i) => {
        const hx = -560 + i * 130 + r() * 40;
        const hh = 120 + r() * 120;
        return (
          <g key={i}>
            <rect x={hx} y={-hh - 200} width={120} height={hh} fill={i % 2 ? '#e2c8a0' : '#d4b088'} stroke={OUT} strokeWidth={6} />
            <path d={`M ${hx - 10} ${-hh - 200} L ${hx + 60} ${-hh - 250} L ${hx + 130} ${-hh - 200} Z`} fill={ROOF} stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
          </g>
        );
      })}
      {city === 'modena' ? (
        <g>
          {/* duomo romanico e la Ghirlandina */}
          <path d="M -320 -200 L -320 -420 L -180 -500 L -40 -420 L -40 -200 Z" fill="#efe2c8" stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
          <circle cx={-180} cy={-380} r={40} fill="#d9c49a" stroke={OUT} strokeWidth={6} />
          <Tower x={60} y={-200} w={90} h={620} c="#efe2c8" spire windows={4} />
        </g>
      ) : (
        <g>
          {/* le Due Torri: Asinelli (alta) e Garisenda (pendente) */}
          <Tower x={10} y={-200} w={80} h={760} c={BRICK} windows={4} />
          <Tower x={120} y={-200} w={80} h={420} c="#b87450" lean={6} windows={2} />
          <Tower x={-260} y={-200} w={60} h={380} c="#c08a62" windows={2} />
          <Tower x={330} y={-200} w={60} h={330} c="#b87450" windows={2} />
        </g>
      )}
      <CityWall x0={-620} x1={620} y={0} h={200} />
      {flag && (
        <g transform="translate(-560 -244)">
          <WavingFlag kind={city} t={t} w={150} h={96} pole={180} seed={city === 'modena' ? 1 : 2} />
        </g>
      )}
    </g>
  );
};

/** Pozzo di pietra col tettuccio di legno, la carrucola e la corda; bucket = la secchia appesa (false = rubata). */
export const Well: React.FC<{x: number; y: number; s?: number; t?: number; bucket?: boolean; rope?: number; night?: boolean}> = ({x, y, s = 1, t = 0, bucket = true, rope = 140, night = false}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-170} y={-430} width={26} height={350} fill="#7a5030" stroke={OUT} strokeWidth={7} />
    <rect x={144} y={-430} width={26} height={350} fill="#7a5030" stroke={OUT} strokeWidth={7} />
    <path d="M -230 -410 L 0 -540 L 230 -410 Z" fill={ROOF} stroke={OUT} strokeWidth={9} strokeLinejoin="round" />
    <rect x={-150} y={-400} width={300} height={22} fill="#8a5e36" stroke={OUT} strokeWidth={6} />
    <circle cx={0} cy={-389} r={30} fill="#9a6a3a" stroke={OUT} strokeWidth={6} />
    <path d={`M 0 -389 L 0 ${-389 + rope}`} stroke="#b8a47a" strokeWidth={8} />
    {bucket && <WoodBucket x={0} y={-389 + rope + 10} s={0.55} rot={Math.sin(t * 1.6) * 4} />}
    {!bucket && <circle cx={0} cy={-389 + rope} r={10} fill="none" stroke="#b8a47a" strokeWidth={6} />}
    <path d="M -200 -100 L 200 -100 L 180 0 L -180 0 Z" fill={night ? '#8a8070' : '#c9b48a'} stroke={OUT} strokeWidth={9} />
    {Array.from({length: 5}, (_, i) => <path key={i} d={`M ${-180 + i * 80} -100 L ${-176 + i * 80} 0`} stroke="#8a7a5a" strokeWidth={4} />)}
    <path d="M -200 -60 L 200 -60" stroke="#8a7a5a" strokeWidth={4} />
    <ellipse cx={0} cy={-100} rx={200} ry={34} fill="#2a2420" stroke={OUT} strokeWidth={8} />
  </g>
);

/** Folla di soldati vista da lontano: elmi e lance in file (n file × m colonne), con i loro stendardi. */
export const Troops: React.FC<{x: number; y: number; cols: number; rows: number; dx?: number; dy?: number; s?: number; t: number; color: string; march?: number; seed?: number; banner?: 'modena' | 'bologna'; spears?: boolean}> = ({
  x, y, cols, rows, dx = 44, dy = 26, s = 1, t, color, march = 0, seed = 1, banner, spears = true,
}) => {
  const r = rand(seed);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {Array.from({length: rows}, (_, j) =>
        Array.from({length: cols}, (_, i) => {
          const ox = i * dx + (j % 2) * dx * 0.5 + (r() - 0.5) * 10 + march * Math.sin(t * 6 + i * 0.7 + j) * 3;
          const oy = j * dy + Math.abs(Math.sin(t * 6 + i + j)) * -4 * march;
          return (
            <g key={`${i}-${j}`} transform={`translate(${ox} ${oy})`}>
              {spears && <path d="M 8 -10 L 14 -96" stroke="#6a4a2e" strokeWidth={4} />}
              {spears && <path d="M 11 -96 L 14 -112 L 18 -96 Z" fill="#c9ccd0" stroke={OUT} strokeWidth={2} />}
              <rect x={-12} y={-30} width={24} height={34} rx={6} fill={color} stroke={OUT} strokeWidth={3} />
              <circle cx={0} cy={-40} r={11} fill="#f2c9a4" stroke={OUT} strokeWidth={3} />
              <ellipse cx={0} cy={-48} rx={18} ry={6} fill="#a9b1b6" stroke={OUT} strokeWidth={3} />
              <path d="M -10 -48 Q 0 -66 10 -48" fill="#a9b1b6" stroke={OUT} strokeWidth={3} />
            </g>
          );
        }),
      )}
      {banner && [0.2, 0.6].map((k, i) => (
        <g key={i} transform={`translate(${cols * dx * k} ${-30})`}>
          <WavingFlag kind={banner} t={t} w={90} h={60} pole={170} seed={seed + i} />
        </g>
      ))}
    </g>
  );
};

/** Clessidra (sand = 0..1 sabbia caduta). */
export const Hourglass: React.FC<{x: number; y: number; s?: number; sand: number; rot?: number}> = ({x, y, s = 1, sand, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-130} y={-230} width={260} height={30} rx={8} fill="#8a5e36" stroke={OUT} strokeWidth={7} />
    <rect x={-130} y={200} width={260} height={30} rx={8} fill="#8a5e36" stroke={OUT} strokeWidth={7} />
    {[-110, 110].map((xx) => <rect key={xx} x={xx - 10} y={-200} width={20} height={400} fill="#7a5030" stroke={OUT} strokeWidth={5} />)}
    <path d="M -90 -200 Q -90 -40 -10 0 Q -90 40 -90 200 L 90 200 Q 90 40 10 0 Q 90 -40 90 -200 Z" fill="#dfeef0" opacity={0.5} stroke={OUT} strokeWidth={6} />
    <path d={`M ${-80 * (1 - sand) - 4} ${-200 + 190 * sand + 10} Q 0 ${-200 + 190 * sand} ${80 * (1 - sand) + 4} ${-200 + 190 * sand + 10} L 8 -4 L -8 -4 Z`} fill="#e2b84a" opacity={1 - sand * 0.98} />
    <path d={`M -86 196 Q 0 ${196 - 170 * sand - 20} 86 196 Z`} fill="#e2b84a" />
    {sand < 1 && <path d="M 0 0 L 0 190" stroke="#e2b84a" strokeWidth={4} />}
  </g>
);

/** Palco dell'opera: sipario aperto, ribalta con le luci, quinte. */
export const OperaStage: React.FC<{t: number; open?: number; children?: React.ReactNode}> = ({t, open = 1, children}) => (
  <g>
    <rect x={-800} y={-600} width={3600} height={2400} fill="#2a0c10" />
    <rect x={160} y={80} width={1600} height={860} fill="#3a2a40" />
    <path d="M 160 640 Q 960 520 1760 640 L 1760 940 L 160 940 Z" fill="#5a4a6a" />
    {Array.from({length: 7}, (_, i) => <circle key={i} cx={300 + i * 220} cy={200 + Math.sin(i) * 40} r={4} fill="#fff6d8" opacity={0.6 + 0.4 * Math.sin(t * 2 + i)} />)}
    <circle cx={1500} cy={240} r={70} fill="#fff4d0" opacity={0.9} />
    {children}
    {/* sipario */}
    {[-1, 1].map((sd) => {
      const edge = sd < 0 ? mix(960, 260, open) : mix(960, 1660, open);
      const x0 = sd < 0 ? -200 : 2120;
      return (
        <g key={sd}>
          <path d={`M ${x0} -100 L ${edge} -100 Q ${edge + sd * -60} 500 ${edge + Math.sin(t) * 6} 1000 L ${x0} 1000 Z`} fill="#8e1f1f" stroke={OUT} strokeWidth={10} />
          {Array.from({length: 6}, (_, i) => <path key={i} d={`M ${mix(x0, edge, (i + 0.5) / 6)} -100 Q ${mix(x0, edge, (i + 0.5) / 6) + 20} 500 ${mix(x0, edge, (i + 0.5) / 6)} 1000`} stroke={i % 2 ? '#6e1414' : '#b33a32'} strokeWidth={26} fill="none" opacity={0.75} />)}
        </g>
      );
    })}
    <path d="M -200 -100 L 2120 -100 L 2120 60 Q 960 140 -200 60 Z" fill="#a62a26" stroke={OUT} strokeWidth={10} />
    <path d="M -200 50 Q 960 130 2120 50" stroke="#e2b84a" strokeWidth={16} fill="none" />
    {/* ribalta */}
    <rect x={-200} y={940} width={2320} height={80} fill="#5a3a24" stroke={OUT} strokeWidth={9} />
    {Array.from({length: 12}, (_, i) => (
      <g key={i}>
        <path d={`M ${100 + i * 160} 940 L ${60 + i * 160} 700 L ${140 + i * 160} 700 Z`} fill="#fff1c0" opacity={0.08} />
        <ellipse cx={100 + i * 160} cy={944} rx={30} ry={14} fill="#ffe08a" stroke={OUT} strokeWidth={4} />
      </g>
    ))}
    <rect x={-200} y={1020} width={2320} height={600} fill="#1a0a0c" />
  </g>
);

/** Libro antico aperto/chiuso con titolo in copertina (es. il poema di Tassoni). */
export const PoemBook: React.FC<{title: string; sub?: string; s?: number; open?: number; write?: number}> = ({title, sub, s = 1, open = 0, write = 0}) => (
  <g transform={`scale(${s})`}>
    {open < 0.5 ? (
      <g>
        <rect x={-230} y={-310} width={460} height={620} rx={14} fill="#6a1a1e" stroke={OUT} strokeWidth={10} />
        <rect x={-200} y={-280} width={400} height={560} rx={8} fill="none" stroke="#c9a24a" strokeWidth={6} />
        <text x={0} y={-120} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={56} fill="#e2b84a">{title.split(' ').slice(0, 2).join(' ')}</text>
        <text x={0} y={-50} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={56} fill="#e2b84a">{title.split(' ').slice(2).join(' ')}</text>
        <g transform="translate(0 110)"><WoodBucket s={0.75} gold={1} /></g>
        {sub && <text x={0} y={250} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={30} fill="#e2b84a">{sub}</text>}
      </g>
    ) : (
      <g>
        <path d="M -480 -300 Q -240 -330 0 -290 Q 240 -330 480 -300 L 480 300 Q 240 270 0 310 Q -240 270 -480 300 Z" fill="#f3e6c8" stroke={OUT} strokeWidth={10} />
        <path d="M 0 -290 L 0 310" stroke="#c9b48a" strokeWidth={8} />
        {Array.from({length: 9}, (_, i) => (
          <path key={i} d={`M -420 ${-220 + i * 52} L ${-420 + 360 * clamp(write * 9 - i)} ${-220 + i * 52}`} stroke="#3a2a6a" strokeWidth={6} strokeLinecap="round" />
        ))}
        <text x={240} y={-200} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize={54} fill="#3a2a6a">{title}</text>
        <g transform="translate(240 40)"><WoodBucket s={0.6} /></g>
      </g>
    )}
  </g>
);

/** Corona d'alloro (trofeo). */
export const Laurel: React.FC<{r?: number}> = ({r = 160}) => (
  <g>
    {[-1, 1].map((sd) => Array.from({length: 9}, (_, i) => {
      const a = Math.PI / 2 + sd * (0.25 + (i / 9) * 2.4);
      return <ellipse key={`${sd}${i}`} cx={Math.cos(a) * r} cy={Math.sin(a) * r} rx={30} ry={14} fill={i % 2 ? '#6a9a4a' : '#5a8a3e'} stroke={OUT} strokeWidth={4} transform={`rotate(${(a * 180) / Math.PI + 90 * sd} ${Math.cos(a) * r} ${Math.sin(a) * r})`} />;
    }))}
    <path d={`M -30 ${r + 10} L 0 ${r + 50} L 30 ${r + 10}`} stroke="#c0392b" strokeWidth={14} fill="none" />
  </g>
);

export const _it = {ramp};

/** Torcia a muro con la fiamma che guizza e l'alone di luce. Origine = supporto a muro. */
export const WallTorch: React.FC<{x: number; y: number; t: number; s?: number; seed?: number}> = ({x, y, t, s = 1, seed = 0}) => {
  const f = Math.sin(t * 11 + seed) * 6 + Math.sin(t * 17 + seed * 2) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <radialGradient id={`wtg${seed}`}>
          <stop offset="0%" stopColor="#ffd88a" stopOpacity={0.55 + Math.sin(t * 9 + seed) * 0.06} />
          <stop offset="45%" stopColor="#ffb860" stopOpacity={0.18} />
          <stop offset="100%" stopColor="#ffb860" stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={0} cy={-100} r={300} fill={`url(#wtg${seed})`} />
      <rect x={-12} y={-60} width={24} height={110} rx={6} fill="#5a3a22" stroke={OUT} strokeWidth={5} transform="rotate(10)" />
      <path d="M -30 40 L 30 40 L 20 70 L -20 70 Z" fill="#4a4448" stroke={OUT} strokeWidth={5} />
      <path d={`M -24 -60 Q -30 ${-110 + f} ${f * 0.6} ${-170 + f} Q 30 ${-110 - f} 24 -60 Z`} fill="#ff9a3a" stroke="#a8401a" strokeWidth={4} />
      <path d={`M -12 -64 Q -14 ${-100 + f * 0.5} ${f * 0.3} ${-130 + f} Q 14 ${-100 - f * 0.5} 12 -64 Z`} fill="#ffe08a" />
    </g>
  );
};
