import React, {useId} from 'react';
import {OUT} from './Character';
import {FONT_PRINT, FONT_TYPE} from './fonts';
import {Dust, Glow, LightBeam, fbm} from './fx';
import {clamp, mix, rand} from './kit';
import {BankerLamp, OfficeClock} from './propsSpy';

/* =====================================================================
 * SCENOGRAFIE "spy story" 1943 (prima volta in "The Eyelash Trap"), in coordinate del mondo 1080×1920
 * (l'inquadratura intera è la camera {x:540, y:860, z:1}). Ogni set ha la sua luce calda "marchio" e profondità.
 * ===================================================================== */

const uid = () => useId().replace(/[^a-zA-Z0-9]/g, '');

/** Venature del legno (pannelli, scrivanie). */
export const WoodGrain: React.FC<{x: number; y: number; w: number; h: number; base?: string; dark?: string; seed?: number; vertical?: boolean}> = ({x, y, w, h, base = '#6a4024', dark = '#4a2a14', seed = 1, vertical = false}) => {
  const r = rand(seed);
  const n = Math.round((vertical ? w : h) / 22);
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={base} />
      {Array.from({length: n}, (_, i) => {
        const o = (i + r() * 0.6) * 22;
        const amp = 6 + r() * 10;
        return vertical ? (
          <path key={i} d={`M ${x + o} ${y} q ${amp} ${h / 4} 0 ${h / 2} t 0 ${h / 2}`} fill="none" stroke={dark} strokeWidth={2 + r() * 3} opacity={0.35 + r() * 0.3} />
        ) : (
          <path key={i} d={`M ${x} ${y + o} q ${w / 4} ${amp} ${w / 2} 0 t ${w / 2} 0`} fill="none" stroke={dark} strokeWidth={2 + r() * 3} opacity={0.3 + r() * 0.3} />
        );
      })}
    </g>
  );
};

/** Pavimento di assi in prospettiva leggera (da y0 in giù). */
const Floorboards: React.FC<{y0: number; color?: string; dark?: string; w?: number}> = ({y0, color = '#4a2e1c', dark = '#2a180c', w = 1080}) => (
  <g>
    <rect x={-400} y={y0} width={w + 800} height={1400} fill={color} />
    {Array.from({length: 16}, (_, i) => (
      <line key={i} x1={-400 + i * 140} y1={y0} x2={-1400 + i * 260} y2={y0 + 1400} stroke={dark} strokeWidth={5} opacity={0.6} />
    ))}
    {Array.from({length: 8}, (_, i) => (
      <line key={`h${i}`} x1={-400} y1={y0 + Math.pow(i / 8, 1.6) * 1400} x2={w + 400} y2={y0 + Math.pow(i / 8, 1.6) * 1400} stroke={dark} strokeWidth={3} opacity={0.35} />
    ))}
    <rect x={-400} y={y0} width={w + 800} height={30} fill="#000" opacity={0.35} />
  </g>
);

/* ---------------------------------------------------------------- 1 · STANZA BUIA DI NOTTE (aggancio e loop)
 * Luce lunare a strisce dalle veneziane, porta socchiusa, scrivania con la valigetta. spot = faro che si accende. */
export const NightOffice: React.FC<{t: number; spot?: number; spotX?: number; children?: React.ReactNode; front?: React.ReactNode}> = ({t, spot = 0, spotX = 540, children, front}) => {
  const id = uid();
  return (
    <g>
      <defs>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a2238" />
          <stop offset="1" stopColor="#0e1222" />
        </linearGradient>
        <radialGradient id={`${id}spot`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff3cf" stopOpacity={0.95} />
          <stop offset="0.7" stopColor="#ffd98a" stopOpacity={0.45} />
          <stop offset="1" stopColor="#ffd98a" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={-600} y={-600} width={2300} height={2000} fill={`url(#${id}w)`} />
      {/* pannelli */}
      {Array.from({length: 9}, (_, i) => (
        <rect key={i} x={-560 + i * 260} y={420} width={220} height={760} rx={8} fill="none" stroke="#0a0d18" strokeWidth={10} opacity={0.8} />
      ))}
      {/* finestra con veneziane (a destra) */}
      <g transform="translate(760 180)">
        <rect x={-20} y={-20} width={420} height={640} fill="#0a0d18" stroke={OUT} strokeWidth={10} />
        <rect x={0} y={0} width={380} height={600} fill="#24345e" />
        <circle cx={260} cy={150} r={60} fill="#e9efff" opacity={0.85} />
        {Array.from({length: 16}, (_, i) => (
          <rect key={i} x={0} y={i * 38} width={380} height={18} fill="#0e1424" opacity={0.92} />
        ))}
      </g>
      {/* strisce di luna sul muro e sul pavimento (dalle veneziane) */}
      <g style={{mixBlendMode: 'screen'}} opacity={0.38}>
        {Array.from({length: 9}, (_, i) => (
          <path key={i} d={`M ${-200 + i * 0} ${560 + i * 70} L ${740} ${300 + i * 38} L ${740} ${318 + i * 38} L ${-200} ${600 + i * 70} Z`} fill="#9fb8ff" opacity={0.5} />
        ))}
      </g>
      <Floorboards y0={1180} color="#1e1a24" dark="#0c0a10" />
      {/* porta socchiusa a sinistra con luce del corridoio */}
      <g transform="translate(40 1180)">
        <rect x={-30} y={-760} width={330} height={760} fill="#0a0806" stroke={OUT} strokeWidth={10} />
        <rect x={0} y={-730} width={270} height={730} fill="#ffcf7a" opacity={0.85} />
        <path d="M 0 -730 L 150 -700 L 150 -30 L 0 0 Z" fill="#2a1a10" stroke={OUT} strokeWidth={8} />
        <path d="M 270 -10 L 520 300 L 120 300 Z" fill="#ffcf7a" opacity={0.25} />
      </g>
      {children}
      {/* faro: luce che "cattura" */}
      {spot > 0 && (
        <g>
          <rect x={-600} y={-600} width={2300} height={2600} fill="#000" opacity={0.45 * spot} />
          <LightBeam id={`${id}b`} x={spotX} y={-300} topW={120} botW={760} h={1700} color="#fff1c8" o={0.55 * spot} t={t} />
          <ellipse cx={spotX} cy={1330} rx={330} ry={70} fill={`url(#${id}spot)`} opacity={spot} style={{mixBlendMode: 'screen'}} />
        </g>
      )}
      <Dust t={t} seed={4} n={30} area={[0, 200, 1080, 1100]} color="#c9d8ff" opacity={0.45} />
      {front}
    </g>
  );
};

/* ---------------------------------------------------------------- 2 · PIANO DI LAVORO DI LEGNO (vista dall'alto) */
export const DeskTop: React.FC<{t: number; tone?: 'warm' | 'green' | 'red' | 'cold'; lamp?: boolean; children?: React.ReactNode; dust?: boolean}> = ({t, tone = 'warm', lamp = true, children, dust = true}) => {
  const id = uid();
  const light = {warm: '#ffd98a', green: '#d8ffb0', red: '#ff5a3a', cold: '#cfe6ff'}[tone];
  return (
    <g>
      <defs>
        <radialGradient id={`${id}pool`} cx="0.5" cy="0.42" r="0.6">
          <stop offset="0" stopColor={light} stopOpacity={0.55} />
          <stop offset="0.55" stopColor={light} stopOpacity={0.12} />
          <stop offset="1" stopColor="#000" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}vig`} cx="0.5" cy="0.45" r="0.75">
          <stop offset="0.45" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.85} />
        </radialGradient>
      </defs>
      <WoodGrain x={-700} y={-700} w={2500} h={3300} base={tone === 'red' ? '#4a1e14' : '#5a3620'} dark={tone === 'red' ? '#2a0e08' : '#3a200e'} seed={9} />
      <rect x={-700} y={-700} width={2500} height={3300} fill={`url(#${id}pool)`} style={{mixBlendMode: 'screen'}} />
      {children}
      <rect x={-700} y={-700} width={2500} height={3300} fill={`url(#${id}vig)`} />
      {lamp && <Glow id={`${id}g`} x={540} y={300} r={700} color={light} o={0.25} />}
      {dust && <Dust t={t} seed={11} n={26} area={[100, 100, 900, 1300]} color={light} opacity={0.5} />}
    </g>
  );
};

/* ---------------------------------------------------------------- 3 · STUDIO DI HITLER (Berlino): niente simboli */
export const BerlinStudy: React.FC<{t: number; children?: React.ReactNode; front?: React.ReactNode}> = ({t, children, front}) => {
  const id = uid();
  return (
    <g>
      <defs>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a3a34" />
          <stop offset="1" stopColor="#24241f" />
        </linearGradient>
        <linearGradient id={`${id}c`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#2a3428" />
          <stop offset="0.5" stopColor="#3e4a38" />
          <stop offset="1" stopColor="#222a20" />
        </linearGradient>
      </defs>
      <rect x={-600} y={-600} width={2300} height={2000} fill={`url(#${id}w)`} />
      {/* lesene di pietra */}
      {[-260, 120, 920, 1300].map((x, i) => (
        <g key={i}>
          <rect x={x} y={-600} width={120} height={1800} fill="#4a4840" stroke={OUT} strokeWidth={6} />
          <rect x={x + 14} y={-600} width={16} height={1800} fill="#fff" opacity={0.06} />
        </g>
      ))}
      {/* finestra alta al tramonto tra tende pesanti */}
      <g transform="translate(300 60)">
        <rect x={0} y={0} width={480} height={760} fill="#d98a4a" />
        <rect x={0} y={420} width={480} height={340} fill="#7a3a2a" />
        <circle cx={330} cy={380} r={70} fill="#ffd27a" />
        <rect x={232} y={0} width={16} height={760} fill="#1e1c18" />
        <rect x={0} y={370} width={480} height={16} fill="#1e1c18" />
        <rect x={-10} y={-10} width={500} height={780} fill="none" stroke={OUT} strokeWidth={12} />
      </g>
      {[220, 700].map((x, i) => (
        <g key={i}>
          <path d={`M ${x} -40 Q ${x + 80 + fbm(t * 0.3, i) * 6} 400 ${x + 30} 1180 L ${x + 170} 1180 Q ${x + 140} 400 ${x + 170} -40 Z`} fill={`url(#${id}c)`} stroke={OUT} strokeWidth={7} />
          {[0.3, 0.55, 0.8].map((k) => (
            <path key={k} d={`M ${x + 40 + k * 100} -40 Q ${x + 60 + k * 100} 500 ${x + 50 + k * 100} 1180`} fill="none" stroke="#141a12" strokeWidth={6} opacity={0.5} />
          ))}
        </g>
      ))}
      <rect x={180} y={-60} width={720} height={60} fill="#3a2a1a" stroke={OUT} strokeWidth={7} />
      <Floorboards y0={1180} color="#3a2a1e" dark="#1e140c" />
      <Glow id={`${id}g`} x={540} y={520} r={760} color="#ffb060" o={0.25} />
      {children}
      <Dust t={t} seed={7} n={22} area={[100, 300, 880, 1000]} color="#ffd9a0" opacity={0.4} />
      {front}
    </g>
  );
};

/** Grande tavolo con la mappa del Mediterraneo (vista frontale, piano visto un po' dall'alto). Origine: centro del bordo anteriore. */
export const MapTable: React.FC<{w?: number; pins?: number; children?: React.ReactNode}> = ({w = 900, pins = 1, children}) => (
  <g>
    <path d={`M ${-w / 2} 0 L ${-w / 2 + 90} -230 L ${w / 2 - 90} -230 L ${w / 2} 0 Z`} fill="#5a3620" stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
    <path d={`M ${-w / 2 + 40} -16 L ${-w / 2 + 116} -214 L ${w / 2 - 116} -214 L ${w / 2 - 40} -16 Z`} fill="#3c6a8a" stroke={OUT} strokeWidth={5} />
    {/* terre del Mediterraneo (stilizzate) */}
    <path d={`M ${-w * 0.36} -40 Q ${-w * 0.1} -70 ${w * 0.36} -40 L ${w * 0.38} -18 L ${-w * 0.38} -18 Z`} fill="#d9c08a" stroke={OUT} strokeWidth={3} />
    <path d={`M ${-w * 0.12} -214 Q ${-w * 0.05} -150 ${w * 0.04} -120 Q ${w * 0.07} -104 ${w * 0.05} -96 Q ${w * 0.0} -120 ${-w * 0.08} -150 Q ${-w * 0.16} -190 ${-w * 0.2} -214 Z`} fill="#d9c08a" stroke={OUT} strokeWidth={3} />
    <path d={`M ${w * 0.0} -92 L ${w * 0.07} -86 L ${w * 0.02} -74 Z`} fill="#e9d29a" stroke={OUT} strokeWidth={3} />
    <ellipse cx={-w * 0.15} cy={-128} rx={w * 0.018} ry={20} fill="#d9c08a" stroke={OUT} strokeWidth={3} />
    <path d={`M ${w * 0.18} -214 Q ${w * 0.2} -150 ${w * 0.26} -120 Q ${w * 0.3} -110 ${w * 0.28} -150 Q ${w * 0.34} -190 ${w * 0.3} -214 Z`} fill="#d9c08a" stroke={OUT} strokeWidth={3} />
    {pins > 0 && (
      <>
        {[[-w * 0.15, -132], [w * 0.26, -140]].map(([px, py], i) => (
          <g key={i} transform={`translate(${px} ${py})`} opacity={pins}>
            <line x1={0} y1={0} x2={0} y2={-36} stroke={OUT} strokeWidth={4} />
            <circle cx={0} cy={-40} r={11} fill="#d83a2a" stroke={OUT} strokeWidth={3} />
          </g>
        ))}
      </>
    )}
    {children}
    <rect x={-w / 2} y={0} width={w} height={60} fill="#4a2a14" stroke={OUT} strokeWidth={8} />
    <rect x={-w / 2 + 40} y={60} width={40} height={330} fill="#3a200e" stroke={OUT} strokeWidth={7} />
    <rect x={w / 2 - 80} y={60} width={40} height={330} fill="#3a200e" stroke={OUT} strokeWidth={7} />
  </g>
);

/* ---------------------------------------------------------------- 4 · STANZA FREDDA (obitorio, luce azzurra) */
export const ColdRoom: React.FC<{t: number; children?: React.ReactNode; front?: React.ReactNode}> = ({t, children, front}) => {
  const id = uid();
  return (
    <g>
      <defs>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9fc0cf" />
          <stop offset="1" stopColor="#5f8494" />
        </linearGradient>
      </defs>
      <rect x={-600} y={-600} width={2300} height={2000} fill={`url(#${id}w)`} />
      {Array.from({length: 20}, (_, r) =>
        Array.from({length: 22}, (_, c) => (
          <rect key={`${r}-${c}`} x={-600 + c * 110 + (r % 2) * 0} y={-600 + r * 90} width={106} height={86} fill="none" stroke="#e9f6fb" strokeWidth={3} opacity={0.45} />
        )),
      )}
      <rect x={-600} y={1180} width={2300} height={800} fill="#4f6e7a" />
      {Array.from({length: 12}, (_, i) => (
        <line key={i} x1={-600 + i * 200} y1={1180} x2={-1000 + i * 320} y2={2000} stroke="#3a5560" strokeWidth={4} />
      ))}
      {/* lampada fredda */}
      <g transform="translate(540 -40)">
        <line x1={0} y1={-600} x2={0} y2={60} stroke={OUT} strokeWidth={6} />
        <path d="M -120 120 Q 0 20 120 120 Z" fill="#dfe8ec" stroke={OUT} strokeWidth={7} />
        <ellipse cx={0} cy={120} rx={110} ry={14} fill="#f4fbff" />
      </g>
      <LightBeam id={`${id}b`} x={540} y={90} topW={220} botW={980} h={1240} color="#e6f6ff" o={0.42} t={t} />
      {children}
      <Dust t={t} seed={13} n={36} area={[80, 160, 920, 1150]} color="#ffffff" opacity={0.65} drift={0.6} />
      {front}
    </g>
  );
};

/* ---------------------------------------------------------------- 5 · STRADA SPAGNOLA (case bianche, archi, persiane) */
export const SpanishStreet: React.FC<{t: number; children?: React.ReactNode; front?: React.ReactNode; shutters?: number[]}> = ({t, children, front, shutters = []}) => {
  const id = uid();
  const win = (x: number, y: number, k: number) => {
    const o = clamp(shutters[k] ?? 0);
    return (
      <g key={k} transform={`translate(${x} ${y})`}>
        <rect x={-6} y={-6} width={172} height={232} fill="#c9b48a" stroke={OUT} strokeWidth={6} />
        <rect x={0} y={0} width={160} height={220} fill="#2a1e18" />
        {[0, 1].map((sd) => {
          const w = 80 * Math.cos(o * Math.PI * 0.45);
          return (
            <g key={sd} transform={`translate(${sd ? 160 : 0} 0) scale(${sd ? -1 : 1} 1)`}>
              <rect x={0} y={0} width={w} height={220} fill="#2f7a5a" stroke={OUT} strokeWidth={5} />
              {Array.from({length: 9}, (_, i) => (
                <line key={i} x1={6} y1={14 + i * 23} x2={w - 6} y2={14 + i * 23} stroke="#1f5a40" strokeWidth={5} />
              ))}
            </g>
          );
        })}
        <rect x={-14} y={220} width={188} height={20} fill="#e8dcc4" stroke={OUT} strokeWidth={5} />
        <path d="M -4 240 q 20 26 40 0 q 20 26 40 0 q 20 26 40 0 q 20 26 40 0 q 20 26 40 0" fill="#d83a4a" stroke={OUT} strokeWidth={4} />
      </g>
    );
  };
  return (
    <g>
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5aa6e0" />
          <stop offset="1" stopColor="#bfe4f6" />
        </linearGradient>
        <linearGradient id={`${id}wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbf6ea" />
          <stop offset="1" stopColor="#e6dac0" />
        </linearGradient>
      </defs>
      <rect x={-900} y={-700} width={3000} height={900} fill={`url(#${id}sky)`} />
      {/* campanile lontano */}
      <g transform="translate(1180 160)">
        <rect x={0} y={-300} width={130} height={340} fill="#efe4cc" stroke={OUT} strokeWidth={6} />
        <path d="M -10 -300 L 65 -400 L 140 -300 Z" fill="#c9683a" stroke={OUT} strokeWidth={6} />
        <path d="M 35 -200 a 30 30 0 0 1 60 0 L 95 -140 L 35 -140 Z" fill="#3a2a20" />
      </g>
      {/* muro bianco con archi */}
      <rect x={-900} y={160} width={3000} height={1060} fill={`url(#${id}wall)`} stroke={OUT} strokeWidth={8} />
      <path d={`M -900 160 L 2100 160 L 2100 120 L -900 120 Z`} fill="#c9683a" stroke={OUT} strokeWidth={7} />
      {Array.from({length: 30}, (_, i) => (
        <path key={i} d={`M ${-900 + i * 100} 120 q 50 -40 100 0`} fill="#d97a48" stroke={OUT} strokeWidth={5} />
      ))}
      {[-420, 940, 1500].map((x, i) => (
        <g key={i} transform={`translate(${x} 1220)`}>
          <path d="M 0 0 L 0 -420 A 150 150 0 0 1 300 -420 L 300 0 Z" fill="#3a2a20" stroke={OUT} strokeWidth={8} />
          <path d="M 20 0 L 20 -410 A 130 130 0 0 1 280 -410 L 280 0 Z" fill="#5a4030" opacity={0.6} />
        </g>
      ))}
      {win(130, 330, 0)}
      {win(560, 330, 1)}
      {win(-300, 330, 2)}
      {/* insegna del caffè e tenda a strisce */}
      <g transform="translate(340 720)">
        <path d="M -60 0 L 520 0 L 560 110 L -100 110 Z" fill="#fff" stroke={OUT} strokeWidth={7} />
        {Array.from({length: 7}, (_, i) => (
          <path key={i} d={`M ${-60 + i * 83} 0 L ${-60 + i * 83 + 42} 0 L ${-100 + i * 94 + 47} 110 L ${-100 + i * 94} 110 Z`} fill="#d83a2a" />
        ))}
        <path d="M -100 110 q 33 30 66 0 q 33 30 66 0 q 33 30 66 0 q 33 30 66 0 q 33 30 66 0 q 33 30 66 0 q 33 30 66 0 q 33 30 66 0 q 33 30 66 0 q 33 30 66 0" fill="#d83a2a" stroke={OUT} strokeWidth={5} />
        <text x={230} y={-24} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={44} fill="#2a2420" letterSpacing={6}>CAFÉ</text>
      </g>
      {/* selciato */}
      <rect x={-900} y={1220} width={3000} height={800} fill="#bda988" />
      {Array.from({length: 60}, (_, i) => {
        const r = rand(i + 3);
        return <ellipse key={i} cx={-900 + r() * 3000} cy={1240 + r() * 700} rx={30 + r() * 30} ry={12 + r() * 8} fill="#a8946e" opacity={0.6} />;
      })}
      <rect x={-900} y={1220} width={3000} height={20} fill="#000" opacity={0.25} />
      <Glow id={`${id}sun`} x={900} y={-200} r={900} color="#fff3c0" o={0.45} />
      {children}
      {front}
    </g>
  );
};

/** Palma in vaso. Origine alla base del vaso. */
export const PalmPot: React.FC<{t: number; s?: number}> = ({t, s = 1}) => (
  <g transform={`scale(${s})`}>
    <path d="M -80 0 L -100 -160 L 100 -160 L 80 0 Z" fill="#c9683a" stroke={OUT} strokeWidth={7} />
    <rect x={-110} y={-180} width={220} height={30} rx={8} fill="#d97a48" stroke={OUT} strokeWidth={6} />
    <path d="M 0 -170 Q -10 -380 10 -560" fill="none" stroke="#7a5430" strokeWidth={28} strokeLinecap="round" />
    {Array.from({length: 7}, (_, i) => {
      const a = -160 + i * 36 + fbm(t * 0.6, i) * 6;
      return (
        <g key={i} transform={`translate(10 -560) rotate(${a})`}>
          <path d="M 0 0 Q 140 -60 280 20 Q 140 -10 0 0 Z" fill="#3f8a3a" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
        </g>
      );
    })}
  </g>
);

/** Barile di legno. Origine alla base. */
export const Barrel: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    <path d="M -110 0 Q -140 -150 -110 -300 L 110 -300 Q 140 -150 110 0 Z" fill="#8a5530" stroke={OUT} strokeWidth={8} />
    {[-260, -150, -40].map((y) => (
      <path key={y} d={`M -128 ${y} Q 0 ${y + 18} 128 ${y}`} fill="none" stroke="#3a3430" strokeWidth={16} />
    ))}
    <ellipse cx={0} cy={-300} rx={110} ry={26} fill="#a8683a" stroke={OUT} strokeWidth={7} />
  </g>
);

/** Tavolino del caffè con sedia. Origine alla base del tavolo. */
export const CafeTable: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    <ellipse cx={0} cy={-260} rx={170} ry={36} fill="#efe6d4" stroke={OUT} strokeWidth={7} />
    <rect x={-12} y={-250} width={24} height={250} fill="#2a2420" />
    <ellipse cx={0} cy={0} rx={80} ry={16} fill="#2a2420" />
    <g transform="translate(-60 -320)">
      <rect x={-20} y={-60} width={40} height={60} rx={6} fill="#fff" stroke={OUT} strokeWidth={4} />
      <ellipse cx={0} cy={-60} rx={20} ry={6} fill="#5a3218" />
    </g>
  </g>
);

/** Giornale aperto con due buchi per gli occhi (spia nascosta). Origine al centro. */
export const Newspaper: React.FC<{w?: number; h?: number; title?: string}> = ({w = 360, h = 460, title = 'EL DIARIO'}) => {
  const r = rand(5);
  return (
    <g>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#efe9da" stroke={OUT} strokeWidth={6} />
      <line x1={0} y1={-h / 2} x2={0} y2={h / 2} stroke="#b9b09a" strokeWidth={3} />
      <text x={-w / 4} y={-h / 2 + 52} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={34} fill="#1a1612">{title}</text>
      {Array.from({length: 14}, (_, i) => (
        <rect key={i} x={(i % 2 ? 14 : -w / 2 + 14)} y={-h / 2 + 80 + Math.floor(i / 2) * 50} width={w / 2 - 30 - r() * 30} height={10} rx={4} fill="#6a6458" opacity={0.6} />
      ))}
    </g>
  );
};

/* ---------------------------------------------------------------- 6 · UFFICIO DI LONDRA (Admiralty, di notte) */
export const LondonOffice: React.FC<{t: number; clockSpeed?: number; rain?: boolean; children?: React.ReactNode; front?: React.ReactNode; lamp?: number}> = ({t, clockSpeed = 1, rain = true, children, front, lamp = 1}) => {
  const id = uid();
  return (
    <g>
      <WoodGrain x={-600} y={-600} w={2300} h={1800} base="#5a3a24" dark="#3a2214" seed={21} vertical />
      {Array.from({length: 8}, (_, i) => (
        <g key={i}>
          <rect x={-560 + i * 300} y={560} width={260} height={560} rx={8} fill="#000" opacity={0.12} stroke="#2a180c" strokeWidth={8} />
          <rect x={-560 + i * 300} y={-460} width={260} height={940} rx={8} fill="none" stroke="#2a180c" strokeWidth={8} opacity={0.7} />
        </g>
      ))}
      <rect x={-600} y={500} width={2300} height={40} fill="#3a2214" stroke={OUT} strokeWidth={6} />
      {/* finestra col nastro adesivo a croce, pioggia, palloni di sbarramento */}
      <g transform="translate(640 -40)">
        <rect x={-14} y={-14} width={408} height={508} fill="#2a1a10" stroke={OUT} strokeWidth={10} />
        <rect x={0} y={0} width={380} height={480} fill="#1c2a44" />
        {[0, 1, 2].map((k) => {
          const bx = ((t * 6 + k * 130) % 520) - 60;
          return (
            <g key={k} transform={`translate(${bx} ${110 + k * 90}) scale(${0.5 + k * 0.15})`} opacity={0.75}>
              <ellipse rx={70} ry={30} fill="#7a8494" stroke="#141c2c" strokeWidth={5} />
              <path d="M 50 0 L 90 -26 L 90 26 Z" fill="#6a7484" stroke="#141c2c" strokeWidth={4} />
              <line x1={0} y1={30} x2={0} y2={300} stroke="#141c2c" strokeWidth={2} />
            </g>
          );
        })}
        {rain &&
          Array.from({length: 26}, (_, i) => {
            const r = rand(i * 7 + 2);
            const x = r() * 380;
            const y = ((t * 900 + r() * 480) % 520) - 20;
            return <line key={i} x1={x} y1={y} x2={x - 8} y2={y + 34} stroke="#9fb8d8" strokeWidth={2.5} opacity={0.55} />;
          })}
        <line x1={0} y1={0} x2={380} y2={480} stroke="#e8ddb8" strokeWidth={14} opacity={0.85} />
        <line x1={380} y1={0} x2={0} y2={480} stroke="#e8ddb8" strokeWidth={14} opacity={0.85} />
        <rect x={183} y={0} width={14} height={480} fill="#2a1a10" />
        <rect x={0} y={233} width={380} height={14} fill="#2a1a10" />
      </g>
      {/* mappa del Mediterraneo al muro */}
      <g transform="translate(-60 40)">
        <rect x={-14} y={-14} width={548} height={388} fill="#3a2214" stroke={OUT} strokeWidth={8} />
        <rect x={0} y={0} width={520} height={360} fill="#9cc2d6" />
        <path d="M 0 300 Q 200 270 520 290 L 520 360 L 0 360 Z" fill="#e2cf9a" stroke={OUT} strokeWidth={3} />
        <path d="M 150 0 Q 190 120 250 200 Q 268 214 262 226 Q 236 200 210 160 Q 170 90 120 0 Z" fill="#e2cf9a" stroke={OUT} strokeWidth={3} />
        <path d="M 236 236 L 286 240 L 252 262 Z" fill="#f0dca4" stroke={OUT} strokeWidth={3} />
        <ellipse cx={120} cy={170} rx={14} ry={32} fill="#e2cf9a" stroke={OUT} strokeWidth={3} />
        <path d="M 360 0 Q 372 120 410 190 Q 440 210 430 150 Q 470 90 440 0 Z" fill="#e2cf9a" stroke={OUT} strokeWidth={3} />
        <text x={260} y={30} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={20} fill="#2a2420">MEDITERRANEAN</text>
      </g>
      {/* orologio */}
      <g transform="translate(330 120)">
        <OfficeClock r={84} t={t} speed={clockSpeed} />
      </g>
      <Floorboards y0={1180} color="#3a2416" dark="#1e120a" />
      {children}
      <Glow id={`${id}g`} x={540} y={880} r={720} color="#ffcf7a" o={0.3 * lamp} />
      <Dust t={t} seed={23} n={26} area={[80, 500, 920, 800]} color="#ffe4b0" opacity={0.45} />
      {front}
    </g>
  );
};

/** Scrivania vista di fronte (origine al centro del bordo anteriore del piano), con lampada da banchiere opzionale. */
export const FrontDesk: React.FC<{w?: number; lamp?: boolean; lampOn?: number; lampX?: number; t: number; children?: React.ReactNode; id?: string}> = ({w = 920, lamp = true, lampOn = 1, lampX = 0.3, t, children}) => {
  const id = uid();
  return (
    <g>
      <path d={`M ${-w / 2} 0 L ${-w / 2 + 60} -130 L ${w / 2 - 60} -130 L ${w / 2} 0 Z`} fill="#6a4024" stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
      <path d={`M ${-w / 2 + 120} -20 L ${-w / 2 + 160} -110 L ${w / 2 - 160} -110 L ${w / 2 - 120} -20 Z`} fill="#2f4a3a" stroke={OUT} strokeWidth={4} opacity={0.9} />
      {lamp && (
        <g transform={`translate(${w * lampX} -330)`}>
          <BankerLamp s={0.9} on={lampOn} />
          <LightBeam id={`${id}l`} x={0} y={50} topW={240} botW={620} h={300} color="#ffe2a0" o={0.35 * lampOn} t={t} />
        </g>
      )}
      {children}
      <rect x={-w / 2} y={0} width={w} height={70} fill="#4a2a14" stroke={OUT} strokeWidth={8} />
      <rect x={-w / 2 + 30} y={70} width={w - 60} height={420} fill="#3e2412" stroke={OUT} strokeWidth={8} />
      {[0, 1].map((k) => (
        <g key={k}>
          <rect x={-w / 2 + 60 + k * (w / 2 - 30)} y={110} width={w / 2 - 90} height={150} rx={8} fill="#4a2a14" stroke={OUT} strokeWidth={6} />
          <rect x={-w / 2 + 60 + k * (w / 2 - 30) + (w / 2 - 90) / 2 - 40} y={176} width={80} height={16} rx={8} fill="#c9962e" stroke={OUT} strokeWidth={4} />
        </g>
      ))}
    </g>
  );
};

/* ---------------------------------------------------------------- 7 · CAMERA OSCURA (Madrid): luce rossa */
export const Darkroom: React.FC<{t: number; flash?: number; children?: React.ReactNode; front?: React.ReactNode}> = ({t, flash = 0, children, front}) => {
  const id = uid();
  const r = rand(31);
  return (
    <g>
      <rect x={-600} y={-600} width={2300} height={2000} fill="#2a0c0a" />
      {/* scaffale di bottiglie */}
      {[0, 1].map((row) => (
        <g key={row} transform={`translate(-80 ${120 + row * 260})`}>
          <rect x={0} y={150} width={620} height={22} fill="#1a0806" stroke={OUT} strokeWidth={5} />
          {Array.from({length: 7}, (_, i) => {
            const h = 90 + r() * 60;
            return (
              <g key={i} transform={`translate(${30 + i * 84} 150)`}>
                <rect x={0} y={-h} width={56} height={h} rx={10} fill={['#5a1a10', '#3a0e08', '#6a2a14'][i % 3]} stroke={OUT} strokeWidth={4} />
                <rect x={16} y={-h - 26} width={24} height={30} fill="#1a0806" stroke={OUT} strokeWidth={3} />
                <rect x={8} y={-h + 20} width={10} height={h - 40} fill="#ff8a6a" opacity={0.25} />
              </g>
            );
          })}
        </g>
      ))}
      {/* filo con le stampe appese */}
      <path d="M -200 -20 Q 540 60 1300 -20" fill="none" stroke="#1a0806" strokeWidth={4} />
      {children}
      <Glow id={`${id}r`} x={820} y={80} r={900} color="#ff3a20" o={0.5} />
      <Dust t={t} seed={33} n={20} area={[0, 0, 1080, 1300]} color="#ff9a80" opacity={0.35} />
      {front}
      {flash > 0 && <rect x={-600} y={-600} width={2300} height={2600} fill="#fffaf0" opacity={flash} />}
    </g>
  );
};

/* ---------------------------------------------------------------- 8 · UFFICIO DELLA MARINA SPAGNOLA (oblò sul porto) */
export const NavyOffice: React.FC<{t: number; children?: React.ReactNode; front?: React.ReactNode}> = ({t, children, front}) => {
  const id = uid();
  return (
    <g>
      <rect x={-600} y={-600} width={2300} height={2000} fill="#f3eddc" />
      <rect x={-600} y={640} width={2300} height={560} fill="#1f3a6a" />
      <rect x={-600} y={624} width={2300} height={24} fill="#e2b84a" stroke={OUT} strokeWidth={5} />
      {Array.from({length: 12}, (_, i) => (
        <rect key={i} x={-560 + i * 220} y={700} width={180} height={440} rx={8} fill="none" stroke="#14284e" strokeWidth={8} />
      ))}
      {/* oblò con il porto e una nave */}
      <g transform="translate(820 260)">
        <circle r={190} fill="#c9962e" stroke={OUT} strokeWidth={10} />
        <circle r={160} fill="#8ac8ec" stroke={OUT} strokeWidth={6} />
        <defs>
          <clipPath id={`${id}p`}>
            <circle r={160} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${id}p)`}>
          <rect x={-170} y={30} width={340} height={140} fill="#2f6ea8" />
          {[0, 1, 2].map((k) => (
            <path key={k} d={`M -170 ${50 + k * 30} q 40 ${-10 + Math.sin(t * 2 + k) * 6} 85 0 t 85 0 t 85 0 t 85 0`} fill="none" stroke="#bfe4f6" strokeWidth={4} opacity={0.6} />
          ))}
          <g transform={`translate(${-40 + Math.sin(t * 0.5) * 10} ${30 + Math.sin(t * 1.4) * 3})`}>
            <path d="M -110 0 L 110 0 L 80 40 L -90 40 Z" fill="#6a7484" stroke={OUT} strokeWidth={5} />
            <rect x={-40} y={-50} width={70} height={50} fill="#8a94a4" stroke={OUT} strokeWidth={5} />
            <rect x={-10} y={-100} width={16} height={50} fill="#4a5464" stroke={OUT} strokeWidth={4} />
          </g>
        </g>
        {Array.from({length: 8}, (_, i) => (
          <circle key={i} cx={Math.cos((i / 8) * Math.PI * 2) * 175} cy={Math.sin((i / 8) * Math.PI * 2) * 175} r={9} fill="#7a5414" stroke={OUT} strokeWidth={3} />
        ))}
      </g>
      {/* ventilatore da soffitto */}
      <g transform={`translate(300 -140)`}>
        <line x1={0} y1={-300} x2={0} y2={0} stroke={OUT} strokeWidth={8} />
        <g transform={`scale(1 0.22) rotate(${t * 400})`}>
          {[0, 90, 180, 270].map((a) => (
            <rect key={a} x={10} y={-26} width={260} height={52} rx={20} fill="#6a4024" stroke={OUT} strokeWidth={10} transform={`rotate(${a})`} />
          ))}
        </g>
        <circle r={30} fill="#c9962e" stroke={OUT} strokeWidth={6} />
      </g>
      <Floorboards y0={1180} color="#5a3a24" dark="#3a2214" />
      <Glow id={`${id}g`} x={600} y={500} r={800} color="#fff6d8" o={0.35} />
      {children}
      <Dust t={t} seed={41} n={22} area={[60, 200, 960, 980]} color="#fffbe8" opacity={0.5} />
      {front}
    </g>
  );
};

/* ---------------------------------------------------------------- 9 · SPIAGGIA DI HUELVA ALL'ALBA (fondali per il 3D) */
export const DawnSkyArt: React.FC<{w: number; h: number; sunY?: number}> = ({w, h, sunY = 0.62}) => {
  const id = uid();
  return (
    <g>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a3a6a" />
          <stop offset="0.45" stopColor="#c86a6a" />
          <stop offset="0.7" stopColor="#f2a65a" />
          <stop offset="1" stopColor="#ffe0a0" />
        </linearGradient>
        <radialGradient id={`${id}sun`}>
          <stop offset="0" stopColor="#fff8d8" />
          <stop offset="0.25" stopColor="#ffe28a" />
          <stop offset="1" stopColor="#ffb060" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={w} height={h} fill={`url(#${id}s)`} />
      <circle cx={w * 0.62} cy={h * sunY} r={h * 0.32} fill={`url(#${id}sun)`} opacity={0.8} />
      <circle cx={w * 0.62} cy={h * sunY} r={h * 0.06} fill="#fff6d0" />
      {[0, 1, 2, 3].map((k) => (
        <ellipse key={k} cx={w * (0.15 + k * 0.22)} cy={h * (0.22 + (k % 2) * 0.12)} rx={w * 0.12} ry={h * 0.025} fill="#ffc8a8" opacity={0.55} />
      ))}
    </g>
  );
};

/** Mare visto dall'alto: bande d'onda che scorrono verso la riva (in basso). */
export const SeaArt: React.FC<{w: number; h: number; t: number}> = ({w, h, t}) => {
  const id = uid();
  return (
    <g>
      <defs>
        <linearGradient id={`${id}m`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1e3e6a" />
          <stop offset="0.7" stopColor="#3a7aa8" />
          <stop offset="1" stopColor="#7ac0d8" />
        </linearGradient>
      </defs>
      <rect width={w} height={h} fill={`url(#${id}m)`} />
      {Array.from({length: 22}, (_, i) => {
        const y = ((i / 22) * h + t * 40) % h;
        const a = 0.15 + (y / h) * 0.45;
        return (
          <path key={i} d={`M 0 ${y} q ${w / 16} ${-40} ${w / 8} 0 t ${w / 8} 0 t ${w / 8} 0 t ${w / 8} 0 t ${w / 8} 0 t ${w / 8} 0 t ${w / 8} 0 t ${w / 8} 0`} fill="none" stroke="#e6f6ff" strokeWidth={22 + (y / h) * 30} opacity={a} />
        );
      })}
      {/* riflesso del sole */}
      {Array.from({length: 14}, (_, i) => {
        const r = rand(i + 9);
        return <rect key={`r${i}`} x={w * 0.55 + (r() - 0.5) * w * 0.15} y={r() * h * 0.6} width={40 + r() * 80} height={6} rx={3} fill="#ffe6a8" opacity={0.35 + 0.3 * Math.sin(t * 3 + i)} />;
      })}
    </g>
  );
};

/** Sabbia bagnata con la schiuma dell'onda che va e viene (bordo in alto = linea dell'acqua). */
export const SandArt: React.FC<{w: number; h: number; t: number}> = ({w, h, t}) => {
  const id = uid();
  const surf = 0.12 + 0.06 * Math.sin(t * 1.3);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b89a6a" />
          <stop offset="0.3" stopColor="#e2c890" />
          <stop offset="1" stopColor="#f0dcaa" />
        </linearGradient>
      </defs>
      <rect width={w} height={h} fill={`url(#${id}s)`} />
      <path d={`M 0 0 L ${w} 0 L ${w} ${h * surf} q ${-w / 8} ${30} ${-w / 4} 0 t ${-w / 4} 0 t ${-w / 4} 0 t ${-w / 4} 0 Z`} fill="#bfe4f0" opacity={0.75} />
      <path d={`M 0 ${h * surf} q ${w / 8} ${30} ${w / 4} 0 t ${w / 4} 0 t ${w / 4} 0 t ${w / 4} 0`} fill="none" stroke="#ffffff" strokeWidth={14} opacity={0.85} />
      {Array.from({length: 40}, (_, i) => {
        const r = rand(i + 77);
        return <circle key={i} cx={r() * w} cy={h * 0.3 + r() * h * 0.7} r={3 + r() * 5} fill="#c9ad78" opacity={0.6} />;
      })}
    </g>
  );
};

/** Profilo di Huelva all'alba: case bianche e campanile (cartonato). */
export const HuelvaSkyline: React.FC<{w: number; h: number}> = ({w, h}) => {
  const r = rand(17);
  return (
    <g>
      {Array.from({length: 14}, (_, i) => {
        const bw = w / 14;
        const bh = h * (0.3 + r() * 0.35);
        return (
          <g key={i}>
            <rect x={i * bw} y={h - bh} width={bw + 2} height={bh} fill={mix(0, 1, r()) > 0.5 ? '#f2e2d0' : '#e8d2bc'} stroke="#5a4038" strokeWidth={4} />
            <rect x={i * bw + bw * 0.3} y={h - bh + 30} width={bw * 0.25} height={bh * 0.25} fill="#5a4038" opacity={0.6} />
          </g>
        );
      })}
      <g transform={`translate(${w * 0.62} ${h})`}>
        <rect x={-50} y={-h * 0.95} width={100} height={h * 0.95} fill="#efd8c0" stroke="#5a4038" strokeWidth={5} />
        <path d={`M -60 ${-h * 0.95} L 0 ${-h * 1.12} L 60 ${-h * 0.95} Z`} fill="#c9683a" stroke="#5a4038" strokeWidth={5} />
        <path d={`M -22 ${-h * 0.8} a 22 22 0 0 1 44 0 L 22 ${-h * 0.68} L -22 ${-h * 0.68} Z`} fill="#5a4038" />
      </g>
    </g>
  );
};
