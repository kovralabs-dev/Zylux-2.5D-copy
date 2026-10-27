import React from 'react';
import {OUT} from './Character';
import {FONT_HAND, FONT_PRINT, FONT_TITLE} from './fonts';
import {fbm} from './fx';
import {clamp, mix, rand} from './kit';
import {Puff, WavingFlag} from './setsSea';

/* =====================================================================
 * ZANZIBAR, 1896 (la guerra più breve della storia): mappa della costa dell'Africa orientale, il palazzo bianco sul porto
 * con la torre dell'orologio, le palme, i dhow, la sala del trono, il consolato tedesco, il cinema (per il paragone finale).
 * ===================================================================== */

/** Mappa: costa dell'Africa orientale e l'isola di Zanzibar (coordinate interne 1000×700). hl = isola evidenziata. */
export const ZanzibarMap: React.FC<{w: number; h: number; t: number; hl?: number; year?: string}> = ({w, h, t, hl = 0, year}) => {
  const blob = (pts: [number, number][], seed: number) => `M ${pts.map(([x, y], i) => `${x + fbm(i, seed) * 8} ${y + fbm(i + 7, seed) * 8}`).join(' L ')} Z`;
  return (
    <g transform={`scale(${w / 1000} ${h / 700})`}>
      <rect x={0} y={0} width={1000} height={700} rx={12} fill="#ecdcb4" stroke={OUT} strokeWidth={8} />
      <rect x={24} y={24} width={952} height={652} fill="#a9c9cc" opacity={0.6} />
      <path d={blob([[24, 24], [520, 24], [560, 120], [540, 220], [520, 320], [560, 420], [600, 520], [580, 676], [24, 676]], 2)} fill="#d8bd84" stroke={OUT} strokeWidth={6} />
      <path d={blob([[640, 300], [670, 280], [690, 330], [700, 400], [680, 450], [650, 430], [640, 370]], 5)} fill={hl > 0 ? `rgb(${Math.round(mix(216, 236, hl))},${Math.round(mix(189, 150, hl))},${Math.round(mix(132, 80, hl))})` : '#d8bd84'} stroke={OUT} strokeWidth={6} />
      <path d={blob([[690, 160], [710, 150], [720, 200], [700, 220], [686, 196]], 7)} fill="#d8bd84" stroke={OUT} strokeWidth={5} />
      {hl > 0 && <circle cx={670} cy={370} r={90 + hl * 20} fill="none" stroke="#c0303a" strokeWidth={6} strokeDasharray={`${hl * 640} 640`} opacity={hl} />}
      <text x={260} y={360} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize={50} fill="#5a3a22">East Africa</text>
      <text x={800} y={380} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={34} fill="#7a1d15" opacity={0.4 + hl * 0.6}>ZANZIBAR</text>
      <text x={820} y={560} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize={40} fill="#3a5a6a" opacity={0.8}>Indian Ocean</text>
      {year && <text x={860} y={110} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={76} fill="#8a2a24" opacity={0.85}>{year}</text>}
      {Array.from({length: 12}, (_, i) => {
        const r = rand(i + 70);
        const x = 620 + r() * 340;
        const y = 60 + r() * 600;
        return <path key={i} d={`M ${x} ${y} q 10 -8 20 0 q 10 8 20 0`} stroke="#7aa0a8" strokeWidth={3} fill="none" opacity={0.7} />;
      })}
      <rect x={0} y={0} width={1000} height={700} rx={12} fill="none" stroke="#a8844a" strokeWidth={26} opacity={0.35} />
      {t < -1 && null}
    </g>
  );
};

/** Palma da cocco che ondeggia. */
export const Palm: React.FC<{x: number; y: number; h?: number; t: number; lean?: number; seed?: number}> = ({x, y, h = 520, t, lean = 8, seed = 0}) => {
  const sway = Math.sin(t * 1.3 + seed) * 3;
  const tx = Math.sin(((lean + sway) * Math.PI) / 180) * h;
  const ty = -Math.cos(((lean + sway) * Math.PI) / 180) * h;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M -16 0 Q ${tx * 0.4 - 10} ${ty * 0.5} ${tx - 8} ${ty} L ${tx + 8} ${ty} Q ${tx * 0.4 + 14} ${ty * 0.5} 16 0 Z`} fill="#8a6a44" stroke={OUT} strokeWidth={7} />
      {Array.from({length: 9}, (_, i) => <path key={i} d={`M ${tx * (i / 9) - 14} ${ty * (i / 9)} q 14 -6 28 0`} stroke="#6a4a2e" strokeWidth={4} fill="none" />)}
      {Array.from({length: 7}, (_, i) => {
        const a = (-160 + i * 40 + Math.sin(t * 2 + i + seed) * 6) * (Math.PI / 180);
        const L = 230 + (i % 2) * 40;
        const ex = tx + Math.cos(a) * L;
        const ey = ty + Math.sin(a) * L * 0.6 + 60;
        return <path key={i} d={`M ${tx} ${ty} Q ${tx + Math.cos(a) * L * 0.5} ${ty + Math.sin(a) * L * 0.4 - 40} ${ex} ${ey} Q ${tx + Math.cos(a) * L * 0.55} ${ty + Math.sin(a) * L * 0.3} ${tx} ${ty} Z`} fill={i % 2 ? '#3f8a4a' : '#4f9a52'} stroke={OUT} strokeWidth={6} strokeLinejoin="round" />;
      })}
      {[-14, 10, -2].map((dx, i) => <circle key={i} cx={tx + dx} cy={ty + 18 + (i % 2) * 8} r={13} fill="#6a4a2a" stroke={OUT} strokeWidth={4} />)}
    </g>
  );
};

/** Il palazzo del sultano sul lungomare (bianco, verande ad archi, torre dell'orologio, bandiera rossa).
 *  ruin = 0..1 distrutto (pezzi mancanti, fumo, annerito); flag = posizione della bandiera (0 in cima, 1 a mezz'asta). */
export const Palace: React.FC<{x: number; y: number; s?: number; t: number; ruin?: number; half?: number; clock?: {h: number; m: number}; flagKind?: 'zanzibar' | 'white'}> = ({x, y, s = 1, t, ruin = 0, half = 0, clock, flagKind = 'zanzibar'}) => {
  const W = 1100;
  const floors = 3;
  const r = rand(4);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* torre dell'orologio */}
      <g transform="translate(300 -560)">
        <rect x={-90} y={-360} width={180} height={360} fill="#f4efe2" stroke={OUT} strokeWidth={9} />
        <path d="M -110 -360 L 110 -360 L 80 -420 L -80 -420 Z" fill="#e8dcc0" stroke={OUT} strokeWidth={8} />
        <circle cx={0} cy={-240} r={64} fill="#fbf6ea" stroke={OUT} strokeWidth={7} />
        {clock && (
          <g transform="translate(0 -240)">
            <g transform={`rotate(${((clock.h % 12) / 12) * 360 + (clock.m / 60) * 30})`}><rect x={-5} y={-36} width={10} height={40} fill="#1c1a1e" /></g>
            <g transform={`rotate(${(clock.m / 60) * 360})`}><rect x={-3} y={-54} width={6} height={58} fill="#1c1a1e" /></g>
          </g>
        )}
        {ruin > 0.5 && <path d="M -90 -360 L -40 -300 L 10 -380 L 60 -310 L 90 -360 Z" fill="#3a3436" />}
      </g>
      {/* corpo a tre piani con verande */}
      <rect x={-W / 2} y={-560} width={W} height={560} fill="#f4efe2" stroke={OUT} strokeWidth={10} />
      {Array.from({length: floors}, (_, f) =>
        Array.from({length: 7}, (_, i) => {
          const ax = -W / 2 + 60 + i * 150;
          const ay = -60 - f * 175;
          return (
            <g key={`${f}-${i}`}>
              <path d={`M ${ax} ${ay} L ${ax} ${ay - 100} Q ${ax + 50} ${ay - 150} ${ax + 100} ${ay - 100} L ${ax + 100} ${ay} Z`} fill="#3a4a5a" stroke={OUT} strokeWidth={6} />
              <path d={`M ${ax + 10} ${ay} L ${ax + 10} ${ay - 90} M ${ax + 90} ${ay} L ${ax + 90} ${ay - 90}`} stroke="#6aa0b8" strokeWidth={6} opacity={0.6} />
            </g>
          );
        }),
      )}
      {Array.from({length: floors}, (_, f) => <rect key={`b${f}`} x={-W / 2 - 20} y={-50 - f * 175} width={W + 40} height={20} fill="#c9b48a" stroke={OUT} strokeWidth={6} />)}
      <path d={`M ${-W / 2 - 30} -560 L ${W / 2 + 30} -560 L ${W / 2} -600 L ${-W / 2} -600 Z`} fill="#e8dcc0" stroke={OUT} strokeWidth={8} />
      {/* bandiera rossa (a mezz'asta se half) */}
      <g transform="translate(-380 -600)">
        <WavingFlag kind={flagKind} t={t} w={160} h={100} pole={260} half={half} seed={2} />
      </g>
      {/* rovine: brecce scure, travi, macerie, fumo */}
      {ruin > 0 && (
        <g opacity={clamp(ruin * 1.5)}>
          <path d={`M ${-W / 2} -560 L -380 -420 L -300 -560 L -120 -380 L 0 -560 L 140 -330 L 260 -560 L 420 -400 L ${W / 2} -560 L ${W / 2} -600 L ${-W / 2} -600 Z`} fill="#2a2426" />
          {[-300, 50, 330].map((bx, i) => <path key={i} d={`M ${bx - 90} ${-120 - i * 60} Q ${bx} ${-260 - i * 40} ${bx + 100} ${-140 - i * 50} L ${bx + 80} ${-40} L ${bx - 70} ${-40} Z`} fill="#3a3436" opacity={0.85} />)}
          {Array.from({length: 18}, (_, i) => <rect key={i} x={-W / 2 + r() * W} y={-30 - r() * 40} width={40 + r() * 60} height={24 + r() * 30} fill={i % 2 ? '#c9b48a' : '#e8dcc0'} stroke={OUT} strokeWidth={4} transform={`rotate(${(r() - 0.5) * 50})`} />)}
          <path d="M -200 -560 L -140 -720 M 160 -560 L 230 -700" stroke="#5a3a22" strokeWidth={14} strokeLinecap="round" />
          {[0, 1, 2, 3].map((i) => <Puff key={i} x={-300 + i * 220} y={-560} t={t} at={t - 0.6 - ((t * 0.5 + i * 0.3) % 2.6)} s={2.2} dark />)}
        </g>
      )}
      <rect x={-W / 2 - 60} y={0} width={W + 120} height={30} fill="#c9b48a" stroke={OUT} strokeWidth={7} />
    </g>
  );
};

/** Dhow (barca a vela araba) ormeggiato. */
export const Dhow: React.FC<{x: number; y: number; s?: number; t: number; seed?: number}> = ({x, y, s = 1, t, seed = 0}) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 1.5 + seed) * 4}) rotate(${Math.sin(t * 1.2 + seed) * 2}) scale(${s})`}>
    <path d="M -200 -40 L 220 -60 Q 180 30 100 40 L -140 40 Q -200 10 -200 -40 Z" fill="#9a6a3a" stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
    <path d="M 0 -50 L 10 -360" stroke="#6a4a2e" strokeWidth={10} />
    <path d="M 10 -350 Q 160 -250 190 -80 L -120 -70 Q 0 -200 10 -350 Z" fill="#f2ead6" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
  </g>
);

/** Sala del trono del palazzo: archi moreschi, tappeti, cuscini, il seggio. */
export const ThroneHall: React.FC<{t: number; children?: React.ReactNode}> = ({t, children}) => (
  <g>
    <rect x={-800} y={-600} width={3600} height={2400} fill="#e8dcc0" />
    {Array.from({length: 6}, (_, i) => (
      <g key={i} transform={`translate(${-200 + i * 480} 0)`}>
        <path d="M -170 900 L -170 260 Q -170 60 0 20 Q 170 60 170 260 L 170 900 Z" fill="#2f6d8e" stroke={OUT} strokeWidth={9} />
        <path d="M -140 900 L -140 270 Q -140 100 0 64 Q 140 100 140 270 L 140 900 Z" fill="#a8d0dc" opacity={0.7} />
        <path d="M -170 260 Q -170 60 0 20 Q 170 60 170 260" fill="none" stroke="#c9a24a" strokeWidth={14} />
      </g>
    ))}
    <rect x={-800} y={-100} width={3600} height={110} fill="#c9a24a" opacity={0.5} />
    {Array.from({length: 40}, (_, i) => <path key={i} d={`M ${-800 + i * 90} -60 l 45 -30 l 45 30 l -45 30 Z`} fill="none" stroke="#8a6a1e" strokeWidth={4} />)}
    <rect x={-800} y={900} width={3600} height={700} fill="#b8754a" />
    <path d="M 560 900 L 1360 900 L 1560 1600 L 360 1600 Z" fill="#8e2424" />
    {Array.from({length: 8}, (_, i) => <path key={i} d={`M ${520 + i * 120} 960 l 60 0`} stroke="#e2b84a" strokeWidth={8} opacity={0.6} />)}
    {/* il seggio del sultano */}
    <g transform="translate(960 900)">
      <path d="M -220 0 L -220 -420 Q 0 -560 220 -420 L 220 0 Z" fill="#7a1d1d" stroke={OUT} strokeWidth={10} />
      <path d="M -240 -420 Q 0 -580 240 -420" fill="none" stroke="#e2b84a" strokeWidth={18} />
      <rect x={-260} y={-140} width={520} height={90} rx={30} fill="#c9a24a" stroke={OUT} strokeWidth={8} />
      {[-180, 180].map((cx) => <ellipse key={cx} cx={cx} cy={-140} rx={70} ry={50} fill="#2f6d8e" stroke={OUT} strokeWidth={6} />)}
    </g>
    {children}
    {Array.from({length: 10}, (_, i) => {
      const rr = rand(i + 2);
      return <circle key={i} cx={rr() * 1920} cy={(rr() * 900 + t * 12) % 900} r={2 + rr() * 2} fill="#fff1c4" opacity={0.4} />;
    })}
  </g>
);

/** Consolato tedesco: edificio coloniale bianco con la bandiera imperiale e la targa; door = 0..1 porta aperta. */
export const Consulate: React.FC<{x: number; y: number; s?: number; t: number; door?: number}> = ({x, y, s = 1, t, door = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-420} y={-520} width={840} height={520} fill="#f6f2e6" stroke={OUT} strokeWidth={10} />
    <path d="M -460 -520 L 0 -680 L 460 -520 Z" fill="#c4825a" stroke={OUT} strokeWidth={10} strokeLinejoin="round" />
    {[-300, -150, 150, 300].map((wx) => (
      <g key={wx}>
        <rect x={wx - 50} y={-430} width={100} height={150} fill="#3a4a5a" stroke={OUT} strokeWidth={7} />
        <rect x={wx - 70} y={-430} width={20} height={150} fill="#2f6a46" stroke={OUT} strokeWidth={5} />
        <rect x={wx + 50} y={-430} width={20} height={150} fill="#2f6a46" stroke={OUT} strokeWidth={5} />
      </g>
    ))}
    <rect x={-90} y={-260} width={180} height={260} fill="#1e140e" stroke={OUT} strokeWidth={8} />
    <g transform="translate(-90 0)">
      <g transform={`scale(${1 - door * 0.85} 1)`}>
        <rect x={0} y={-260} width={180} height={260} fill="#7a5030" stroke={OUT} strokeWidth={8} />
        <circle cx={150} cy={-130} r={10} fill="#d4b45a" />
      </g>
    </g>
    <g transform="translate(0 -320)">
      <rect x={-210} y={-34} width={420} height={68} rx={8} fill="#e2b84a" stroke={OUT} strokeWidth={6} />
      <text x={0} y={10} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={30} fill="#3a2416" letterSpacing={3}>GERMAN CONSULATE</text>
    </g>
    <g transform="translate(330 -520)">
      <WavingFlag kind="germany1896" t={t} w={170} h={110} pole={280} seed={5} />
    </g>
    <rect x={-480} y={0} width={960} height={30} fill="#c9b48a" stroke={OUT} strokeWidth={7} />
  </g>
);

/** Sala del cinema d'epoca: schermo, fascio del proiettore, file di poltrone in controluce. children = il film sullo schermo (1200×640). */
export const Cinema: React.FC<{t: number; children?: React.ReactNode}> = ({t, children}) => (
  <g>
    <rect x={-800} y={-600} width={3600} height={2400} fill="#1a0e10" />
    <rect x={300} y={90} width={1320} height={720} fill="#2a1416" stroke="#c9a24a" strokeWidth={14} />
    <g transform="translate(360 130)">
      <rect width={1200} height={640} fill="#f2ead6" />
      <clipPath id="cinemaclip">
        <rect width={1200} height={640} />
      </clipPath>
      <g clipPath="url(#cinemaclip)">{children}</g>
      <rect width={1200} height={640} fill="#000" opacity={0.06 + 0.04 * Math.sin(t * 40)} />
    </g>
    <path d="M 960 -200 L 360 130 L 1560 130 Z" fill="#fff6d8" opacity={0.08} />
    {[-1, 1].map((sd) => <path key={sd} d={`M ${960 + sd * 760} -100 Q ${960 + sd * 700} 500 ${960 + sd * 760} 1100 L ${960 + sd * 1400} 1100 L ${960 + sd * 1400} -100 Z`} fill="#6e1414" />)}
    {Array.from({length: 3}, (_, row) =>
      Array.from({length: 11}, (_, i) => <path key={`${row}-${i}`} d={`M ${120 + i * 170 + row * 60} ${1080 - row * 70} q 0 -110 70 -110 q 70 0 70 110 Z`} fill="#0c0406" />),
    )}
  </g>
);
