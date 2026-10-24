import React from 'react';
import {OUT} from '../../lib/Character';
import {FONT_PRINT, FONT_STENCIL, FONT_TYPE} from '../../lib/fonts';
import {Cam, rand} from '../../lib/kit';
import {
  ArchiveShelf, BlackoutWindow, BrickWall, Clock, DeskFront2, DeskLamp, DustMotes, FileCabinet, HangLamp, LAMP, MAP_H, MAP_W, MapMark, MorgueDrawers, Paint, PlankFloor, Rain,
  StreetLamp, TileWall, WarMap, OfficeWall,
} from '../../lib/propsWW2';
import {Layer2D} from '../../lib/World2D';
import {W16} from './kit16';

/* =====================================================================
 * SCENOGRAFIE RIUTILIZZABILI del video "Operation Mincemeat" (mondi 2.5D 16:9 con parallasse).
 * Ogni scenografia ha slot per i personaggi (dietro il tavolo / davanti) e per gli oggetti.
 * ===================================================================== */

type SetProps = {t: number; cam: Cam; id: string; behind?: React.ReactNode; onTable?: React.ReactNode; front?: React.ReactNode; fg?: React.ReactNode; extra?: Layer2D[]};

/** Mappa appesa al muro (cornice di legno) in coordinate del mondo: (x, y) angolo in alto a sinistra, larghezza w. */
export const WallMap: React.FC<{x: number; y: number; w: number; id: string; glow?: Record<string, number>; marks?: MapMark[]; sepia?: boolean; children?: React.ReactNode}> = ({x, y, w, id, glow, marks, sepia, children}) => {
  const s = w / MAP_W;
  return (
    <g>
      <rect x={x - 22} y={y - 22} width={w + 44} height={MAP_H * s + 44} fill="#3a2416" stroke={OUT} strokeWidth={6} />
      <rect x={x + 12} y={y + 16} width={w} height={MAP_H * s} fill="#000" opacity={0.35} />
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <WarMap id={id} glow={glow} marks={marks} sepia={sepia} />
        {children}
      </g>
    </g>
  );
};

/** Manifesto di propaganda britannico ("CARELESS TALK COSTS LIVES"). */
const Poster: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y}) rotate(-2)`}>
    <rect x={-110} y={-150} width={220} height={300} fill="#e9dfc6" stroke={OUT} strokeWidth={5} />
    <rect x={-110} y={-150} width={220} height={90} fill="#b3261e" />
    <text x={0} y={-112} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={34} fill="#fff" letterSpacing={2}>CARELESS</text>
    <text x={0} y={-72} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={34} fill="#fff" letterSpacing={2}>TALK</text>
    <circle cx={0} cy={10} r={44} fill="#2a2420" />
    <path d="M -18 -2 Q 0 -14 18 -2" stroke="#e9dfc6" strokeWidth={6} fill="none" />
    <text x={0} y={100} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={30} fill="#2a2420" letterSpacing={2}>COSTS LIVES</text>
  </g>
);

/* ---------------------------------------------------------------- UFFICIO DELL'INTELLIGENCE NAVALE (Londra) */
export const WarRoom: React.FC<SetProps & {mapGlow?: Record<string, number>; marks?: MapMark[]; sepia?: boolean; mapChildren?: React.ReactNode; lampOn?: number; noTable?: boolean; wallExtra?: React.ReactNode; noMap?: boolean; tone?: 'green' | 'cream' | 'grey'}> = ({
  t, cam, id, behind, onTable, front, fg, extra = [], mapGlow, marks, sepia = false, mapChildren, lampOn = 1, noTable = false, wallExtra, noMap = false, tone = 'green',
}) => (
  <W16
    id={id}
    cam={cam}
    bg="#1a1410"
    layers={[
      {
        depth: 0.82,
        node: (
          <g filter={sepia ? `url(#${id}sep)` : undefined}>
            {sepia && (
              <defs>
                <filter id={`${id}sep`}>
                  <feColorMatrix type="matrix" values="0.42 0.72 0.18 0 0  0.36 0.66 0.16 0 0  0.27 0.52 0.13 0 0  0 0 0 1 0" />
                </filter>
              </defs>
            )}
            <OfficeWall x={-900} y={-400} w={3700} h={1160} panelH={300} tone={tone} seed={3} />
            {!noMap && (
              <WallMap x={600} y={40} w={720} id={`${id}map`} glow={mapGlow} marks={marks} sepia={sepia}>
                {mapChildren}
              </WallMap>
            )}
            <BlackoutWindow x={1520} y={110} w={300} h={360} t={t} />
            <Clock x={330} y={150} r={64} h={11} m={(t * 6) % 60} />
            <Poster x={330} y={450} />
            <FileCabinet x={-80} y={760} />
            <FileCabinet x={2000} y={760} w={220} />
            {wallExtra}
            <Paint x={-900} y={-400} w={3700} h={1160} o={0.3} />
          </g>
        ),
      },
      {depth: 0.9, node: <PlankFloor x={-900} y={760} w={3700} h={700} />},
      {depth: 0.95, node: <HangLamp x={960} y={120} cord={500} floorY={1000} spread={1150} t={t} on={lampOn} id={`${id}lamp`} />},
      {
        depth: 1,
        node: (
          <g>
            {behind}
            {!noTable && <DeskFront2 x={330} y={850} w={1260} h={320} />}
            {onTable}
            {front}
          </g>
        ),
      },
      ...extra,
      ...(fg ? [{depth: 1.25, node: fg, dof: true}] : []),
    ]}
  />
);

/* ---------------------------------------------------------------- QUARTIER GENERALE TEDESCO (bunker di cemento) */
const Concrete: React.FC<{x: number; y: number; w: number; h: number}> = ({x, y, w, h}) => {
  const r = rand(17);
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#615f58" />
      {Array.from({length: Math.ceil(h / 120)}, (_, i) => <line key={i} x1={x} x2={x + w} y1={y + i * 120} y2={y + i * 120} stroke="#4f4d47" strokeWidth={5} />)}
      {Array.from({length: 60}, (_, i) => <circle key={i} cx={x + r() * w} cy={y + r() * h} r={2 + r() * 6} fill="#000" opacity={0.12} />)}
      {Array.from({length: 18}, (_, i) => <rect key={`s${i}`} x={x + r() * w} y={y + r() * h} width={80 + r() * 200} height={4 + r() * 8} fill="#000" opacity={0.08} />)}
    </g>
  );
};

export const Bunker: React.FC<SetProps & {mapGlow?: Record<string, number>; marks?: MapMark[]; mapChildren?: React.ReactNode; tableTone?: string}> = ({t, cam, id, behind, onTable, front, fg, extra = [], mapGlow, marks, mapChildren}) => (
  <W16
    id={id}
    cam={cam}
    bg="#141414"
    layers={[
      {
        depth: 0.82,
        node: (
          <g>
            <Concrete x={-900} y={-400} w={3700} h={1160} />
            <rect x={-900} y={700} width={3700} height={60} fill="#3e3c37" />
            {/* tende rosse ai lati della mappa (nessun simbolo) */}
            <rect x={470} y={-40} width={90} height={660} fill="#6a1a18" stroke={OUT} strokeWidth={5} />
            <rect x={1360} y={-40} width={90} height={660} fill="#6a1a18" stroke={OUT} strokeWidth={5} />
            <WallMap x={600} y={30} w={720} id={`${id}map`} glow={mapGlow} marks={marks}>
              {mapChildren}
            </WallMap>
            <Clock x={1640} y={170} r={60} h={3} m={(t * 4) % 60} face="#e8e4d8" />
            {/* tubature */}
            <path d="M -900 -60 L 2800 -60" stroke="#3a3a36" strokeWidth={28} />
            <path d="M 180 -60 L 180 760" stroke="#3a3a36" strokeWidth={20} />
            <Paint x={-900} y={-400} w={3700} h={1160} o={0.3} />
          </g>
        ),
      },
      {depth: 0.9, node: <PlankFloor x={-900} y={760} w={3700} h={700} tone={['#4a4842', '#33322e']} />},
      {depth: 0.95, node: <HangLamp x={960} y={110} cord={500} floorY={1000} spread={1150} t={t} id={`${id}lamp`} shade="#3a3e3a" />},
      {
        depth: 1,
        node: (
          <g>
            {behind}
            <DeskFront2 x={330} y={850} w={1260} h={320} tone="#4a3a2c" />
            {onTable}
            {front}
          </g>
        ),
      },
      ...extra,
      ...(fg ? [{depth: 1.25, node: fg, dof: true}] : []),
    ]}
  />
);

/* ---------------------------------------------------------------- OBITORIO (Londra) */
export const Morgue: React.FC<SetProps & {drawer?: number; open?: number; inside?: React.ReactNode; table?: boolean}> = ({t, cam, id, behind, front, fg, extra = [], drawer = 5, open = 0, inside, table = false}) => (
  <W16
    id={id}
    cam={cam}
    bg="#0e1414"
    layers={[
      {
        depth: 0.85,
        node: (
          <g>
            <TileWall x={-900} y={-400} w={3700} h={1160} tone="morgue" />
            <MorgueDrawers x={420} y={60} cols={4} rows={3} drawer={drawer} open={open} inside={inside} />
            <rect x={-900} y={740} width={3700} height={20} fill="#7d8a88" />
            <Paint x={-900} y={-400} w={3700} h={1160} o={0.25} />
          </g>
        ),
      },
      {
        depth: 0.9,
        node: (
          <g>
            <rect x={-900} y={760} width={3700} height={700} fill="#8a9a96" />
            {Array.from({length: 30}, (_, i) => <line key={i} x1={-900 + i * 130} x2={-1400 + i * 170} y1={760} y2={1460} stroke="#6e7e7a" strokeWidth={4} />)}
          </g>
        ),
      },
      {depth: 0.95, node: <HangLamp x={960} y={60} cord={500} floorY={1000} spread={1100} t={t} id={`${id}lamp`} shade="#c9d6d4" color="#e8f6ff" />},
      {
        depth: 1,
        node: (
          <g>
            {behind}
            {table && (
              <g>
                <rect x={560} y={860} width={800} height={36} rx={8} fill="#c9d3d6" stroke={OUT} strokeWidth={7} />
                <rect x={600} y={896} width={24} height={200} fill="#8a979c" stroke={OUT} strokeWidth={5} />
                <rect x={1296} y={896} width={24} height={200} fill="#8a979c" stroke={OUT} strokeWidth={5} />
              </g>
            )}
            {front}
          </g>
        ),
      },
      ...extra,
      ...(fg ? [{depth: 1.25, node: fg, dof: true}] : []),
    ]}
  />
);

/* ---------------------------------------------------------------- SCRIVANIA VISTA DALL'ALTO (documenti, "pocket litter") */
export const DeskTop: React.FC<{t: number; cam: Cam; id: string; children?: React.ReactNode; w?: number; h?: number; lamp?: {x: number; y: number}; tone?: 'wood' | 'green' | 'steel'; fg?: React.ReactNode}> = ({
  t, cam, id, children, w = 3840, h = 2160, lamp = {x: 1920, y: 1080}, tone = 'wood', fg,
}) => {
  const r = rand(4);
  const base = tone === 'steel' ? ['#8a979c', '#6e7a80'] : ['#5e3c24', '#4a2e1c'];
  return (
    <W16
      id={id}
      cam={cam}
      bg="#140e0a"
      t={t}
      layers={[
        {
          depth: 1,
          node: (
            <g>
              <defs>
                <radialGradient id={`${id}pool`} cx={lamp.x / w} cy={lamp.y / h} r="0.55">
                  <stop offset="0%" stopColor={LAMP} stopOpacity={0.35} />
                  <stop offset="55%" stopColor={LAMP} stopOpacity={0.08} />
                  <stop offset="100%" stopColor="#000" stopOpacity={0.55} />
                </radialGradient>
              </defs>
              <rect x={-w} y={-h} width={w * 3} height={h * 3} fill={base[1]} />
              {tone !== 'steel' &&
                Array.from({length: 40}, (_, i) => (
                  <path key={i} d={`M ${-w} ${i * 110 - 400} Q ${w / 2} ${i * 110 - 400 + (r() - 0.5) * 60} ${w * 2} ${i * 110 - 400}`} stroke={i % 3 ? '#3e2616' : '#6e4a2e'} strokeWidth={4 + r() * 6} fill="none" opacity={0.5} />
                ))}
              {tone === 'green' && <rect x={w * 0.12} y={h * 0.1} width={w * 0.76} height={h * 0.8} rx={20} fill="#2f5a3e" stroke="#1d3a26" strokeWidth={14} />}
              {tone === 'green' && <rect x={w * 0.12 + 30} y={h * 0.1 + 30} width={w * 0.76 - 60} height={h * 0.8 - 60} rx={14} fill="none" stroke="#c9a24a" strokeWidth={4} strokeDasharray="14 10" />}
              {children}
              <rect x={-w} y={-h} width={w * 3} height={h * 3} fill={`url(#${id}pool)`} style={{mixBlendMode: 'multiply'}} />
              <Paint x={-w} y={-h} w={w * 3} h={h * 3} o={0.22} />
            </g>
          ),
        },
        ...(fg ? [{depth: 1.4, node: fg, dof: true}] : []),
      ]}
    />
  );
};

/* ---------------------------------------------------------------- STRADA DI LONDRA DI NOTTE (pioggia) */
export const StreetNight: React.FC<SetProps & {lampOn?: number; rain?: number}> = ({t, cam, id, behind, front, fg, extra = [], lampOn = 1, rain = 1}) => (
  <W16
    id={id}
    cam={cam}
    bg="#0c0f18"
    layers={[
      {
        depth: 0.6,
        node: (
          <g>
            <rect x={-900} y={-500} width={3700} height={1400} fill="#141a2a" />
            <BrickWall x={-900} y={-300} w={1400} h={1060} tone="#3a2a2a" seed={6} windows={[{x: -700, y: -120}, {x: -350, y: -120, lit: true}, {x: 0, y: 220}]} />
            <BrickWall x={1500} y={-200} w={1400} h={960} tone="#3a2626" seed={8} windows={[{x: 1700, y: 0, lit: true}, {x: 2100, y: 0}]} />
          </g>
        ),
      },
      {
        depth: 0.85,
        node: (
          <g>
            <BrickWall x={400} y={-260} w={1200} h={1020} tone="#4a3028" seed={9} windows={[{x: 560, y: -60}, {x: 1300, y: -60, lit: true}]} />
            <rect x={760} y={420} width={260} height={340} fill="#1d1414" stroke={OUT} strokeWidth={6} />
            <rect x={770} y={430} width={240} height={330} fill="#2a1a16" />
            <circle cx={980} cy={600} r={8} fill="#c9a24a" />
            <Paint x={-900} y={-400} w={3700} h={1160} o={0.25} />
          </g>
        ),
      },
      {
        depth: 0.92,
        node: (
          <g>
            <rect x={-900} y={760} width={3700} height={700} fill="#1e2230" />
            {Array.from({length: 26}, (_, i) => <path key={i} d={`M ${-900 + i * 150} 760 L ${-1400 + i * 190} 1460`} stroke="#14182a" strokeWidth={6} />)}
            {Array.from({length: 8}, (_, i) => <line key={`h${i}`} x1={-900} x2={2800} y1={790 + i * i * 12} y2={790 + i * i * 12} stroke="#14182a" strokeWidth={5} />)}
            {/* riflesso del lampione sul selciato bagnato */}
            <rect x={1240} y={780} width={120} height={600} fill={LAMP} opacity={0.12 * lampOn} />
          </g>
        ),
      },
      {depth: 0.97, node: <StreetLamp x={1300} y={800} h={640} on={lampOn} t={t} id={`${id}sl`} />},
      {depth: 1, node: <g>{behind}{front}</g>},
      ...extra,
      {depth: 1.1, node: <Rain x={-600} y={-300} w={3200} h={1700} t={t} o={0.3 * rain} />},
      ...(fg ? [{depth: 1.25, node: fg, dof: true}] : []),
    ]}
  />
);

/* ---------------------------------------------------------------- ARCHIVIO (scaffali di fascicoli e polvere nel cono di luce) */
export const Archive: React.FC<SetProps & {pull?: number; sepia?: boolean}> = ({t, cam, id, behind, front, fg, extra = [], pull = 0}) => (
  <W16
    id={id}
    cam={cam}
    bg="#120d0a"
    layers={[
      {
        depth: 0.75,
        node: (
          <g>
            <rect x={-900} y={-400} width={3700} height={1200} fill="#2a1e16" />
            <ArchiveShelf x={-700} y={-200} w={900} rows={5} seed={2} />
            <ArchiveShelf x={1700} y={-200} w={900} rows={5} seed={5} />
          </g>
        ),
      },
      {
        depth: 0.88,
        node: (
          <g>
            <ArchiveShelf x={300} y={-160} w={1320} rows={5} seed={9} pull={pull} pullIdx={9} />
            <Paint x={-900} y={-400} w={3700} h={1300} o={0.3} />
          </g>
        ),
      },
      {depth: 0.92, node: <rect x={-900} y={860} width={3700} height={600} fill="#2a1e16" />},
      {depth: 0.95, node: <HangLamp x={960} y={40} cord={500} floorY={980} spread={1000} t={t} id={`${id}lamp`} />},
      {depth: 0.97, node: <DustMotes x={500} y={100} w={900} h={800} t={t} n={40} />},
      {depth: 1, node: <g>{behind}{front}</g>},
      ...extra,
      ...(fg ? [{depth: 1.25, node: fg, dof: true}] : []),
    ]}
  />
);

/** Cartello stencil sul muro (porte, uffici). */
export const DoorSign: React.FC<{x: number; y: number; text: string; sub?: string}> = ({x, y, text, sub}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-150} y={-46} width={300} height={sub ? 120 : 92} rx={6} fill="#e9dfc6" stroke={OUT} strokeWidth={5} />
    <text x={0} y={14} textAnchor="middle" fontFamily={FONT_STENCIL} fontWeight={700} fontSize={44} fill="#2a2420" letterSpacing={4}>{text}</text>
    {sub && <text x={0} y={58} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={24} fill="#4a3a2a">{sub}</text>}
  </g>
);

export {DeskLamp};
