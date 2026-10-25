import React, {useId} from 'react';
import {OUT} from './Character';
import {FONT_HAND, FONT_STAMP, FONT_TYPE} from './fonts';
import {clamp, mix, rand} from './kit';

/* =====================================================================
 * OGGETTI "spy story" 1943 (prima volta in "The Eyelash Trap"): ciglia, lettera, busta col sigillo, valigetta di cuoio con
 * catena, lampada da scrivania verde, lente d'ingrandimento, pinzette, asta per estrarre le lettere, lettera arrotolata,
 * vassoio della camera oscura, luce rossa, macchina fotografica a soffietto con flash, stampa fotografica, timbro, cassaforte,
 * telefono a candeliere, orologio da muro, porta con il capello-trappola, lavagna.
 * Stile della guida: contorno marrone scuro spesso, colori pieni con sfumature morbide, una luce calda dall'alto.
 * ===================================================================== */

const uid = () => useId().replace(/[^a-zA-Z0-9]/g, '');

/* ---------------------------------------------------------------- CIGLIA (l'eroina del video) */
export const Eyelash: React.FC<{x: number; y: number; s?: number; rot?: number; o?: number; glow?: number}> = ({x, y, s = 1, rot = 0, o = 1, glow = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    {glow > 0 && <path d="M 0 0 Q 90 -70 230 -52" fill="none" stroke="#fff3c4" strokeWidth={26} strokeLinecap="round" opacity={0.35 * glow} style={{mixBlendMode: 'screen'}} />}
    {/* radice più spessa, punta sottilissima, curva naturale */}
    <path d="M -4 4 Q 86 -78 232 -54 Q 228 -50 224 -50 Q 92 -64 6 10 Z" fill="#2a170e" stroke="#120904" strokeWidth={2} strokeLinejoin="round" />
    <path d="M 30 -22 Q 100 -64 190 -56" fill="none" stroke="#8a6248" strokeWidth={2.2} strokeLinecap="round" opacity={0.75} />
    <ellipse cx={0} cy={4} rx={6} ry={8} fill="#3a2214" />
  </g>
);

/* ---------------------------------------------------------------- CARTA */
const paperFill = (id: string, warm = 0) => (
  <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stopColor={mix(0, 1, warm) > 0.5 ? '#f3e2bd' : '#f7eedb'} />
    <stop offset="1" stopColor={warm > 0.5 ? '#dcc597' : '#e6d8b8'} />
  </linearGradient>
);

/** Foglio della lettera (w×h, origine in alto a sinistra). lines = righe dattiloscritte; crease = pieghe in tre parti. */
export const LetterSheet: React.FC<{
  w?: number; h?: number; lines?: number; heading?: boolean; crease?: boolean; wet?: number; sign?: boolean; lashAt?: {x: number; y: number; rot?: number; s?: number} | null; ghost?: number;
}> = ({w = 600, h = 800, lines = 12, heading = true, crease = true, wet = 0, sign = true, lashAt = null, ghost = 0}) => {
  const id = uid();
  const r = rand(w * 7 + h);
  return (
    <g>
      <defs>
        {paperFill(`${id}p`, wet)}
        <filter id={`${id}rough`} x="-2%" y="-2%" width="104%" height="104%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.27  0 0 0 0 0.15  0 0 0 0.08 0" result="c" />
          <feComposite in="c" in2="SourceGraphic" operator="in" result="t" />
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="t" />
          </feMerge>
        </filter>
      </defs>
      <rect x={8} y={12} width={w} height={h} rx={6} fill="#000" opacity={0.25} />
      <rect x={0} y={0} width={w} height={h} rx={6} fill={`url(#${id}p)`} stroke={OUT} strokeWidth={5} filter={`url(#${id}rough)`} />
      {wet > 0 && <rect x={0} y={0} width={w} height={h} rx={6} fill="#6a8aa0" opacity={0.18 * wet} />}
      {heading && (
        <>
          <text x={w / 2} y={70} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={w * 0.05} fill="#2a2420" letterSpacing={2}>PERSONAL AND MOST SECRET</text>
          <line x1={w * 0.22} y1={84} x2={w * 0.78} y2={84} stroke="#2a2420" strokeWidth={2.5} />
          <text x={w * 0.1} y={150} fontFamily={FONT_TYPE} fontSize={w * 0.05} fill="#2a2420">My dear Alex,</text>
        </>
      )}
      {Array.from({length: lines}, (_, i) => {
        const yy = (heading ? 200 : 70) + i * ((h - (heading ? 300 : 140)) / Math.max(1, lines));
        const len = i === lines - 1 ? 0.45 : 0.72 + r() * 0.1;
        return (
          <g key={i} opacity={0.75}>
            {Array.from({length: 6}, (_, k) => {
              const x0 = w * 0.1 + (k / 6) * w * 0.8 * len;
              const wl = (w * 0.8 * len) / 6 - 8 - r() * 14;
              return <rect key={k} x={x0} y={yy} width={Math.max(10, wl)} height={8} rx={4} fill="#4a3f36" />;
            })}
          </g>
        );
      })}
      {sign && <text x={w * 0.62} y={h - 60} fontFamily={FONT_HAND} fontSize={w * 0.075} fill="#1f3d7a" transform={`rotate(-6 ${w * 0.62} ${h - 60})`}>Archie Nye</text>}
      {crease && (
        <>
          <line x1={4} y1={h / 3} x2={w - 4} y2={h / 3} stroke="#8a7650" strokeWidth={2.5} opacity={0.55} />
          <line x1={4} y1={h / 3 + 3} x2={w - 4} y2={h / 3 + 3} stroke="#fff" strokeWidth={2} opacity={0.5} />
          <line x1={4} y1={(2 * h) / 3} x2={w - 4} y2={(2 * h) / 3} stroke="#8a7650" strokeWidth={2.5} opacity={0.55} />
          <line x1={4} y1={(2 * h) / 3 + 3} x2={w - 4} y2={(2 * h) / 3 + 3} stroke="#fff" strokeWidth={2} opacity={0.5} />
        </>
      )}
      {ghost > 0 && (
        // dove c'era la ciglia: contorno tratteggiato (è sparita)
        <path d={`M ${w * 0.3} ${h / 3 + 6} q ${w * 0.15} -26 ${w * 0.38} -18`} fill="none" stroke="#c0392b" strokeWidth={5} strokeDasharray="14 10" strokeLinecap="round" opacity={ghost} />
      )}
      {lashAt && <Eyelash x={lashAt.x} y={lashAt.y} rot={lashAt.rot ?? -4} s={lashAt.s ?? 0.9} />}
    </g>
  );
};

/** Busta vista da dietro: lembo (flap 0 chiuso … 1 aperto all'insù), sigillo di ceralacca rosso. Origine al centro. */
export const Envelope: React.FC<{w?: number; h?: number; flap?: number; seal?: boolean; front?: boolean; label?: string}> = ({w = 640, h = 420, flap = 0, seal = true, front = false, label = 'PERSONAL'}) => {
  const id = uid();
  const fy = mix(h * 0.08, -h * 0.62, flap);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}e`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#efe2c2" />
          <stop offset="1" stopColor="#d6c296" />
        </linearGradient>
        <radialGradient id={`${id}w`} cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#e2504a" />
          <stop offset="0.6" stopColor="#a8231f" />
          <stop offset="1" stopColor="#6e1210" />
        </radialGradient>
      </defs>
      <rect x={-w / 2 + 8} y={-h / 2 + 12} width={w} height={h} rx={10} fill="#000" opacity={0.25} />
      {flap > 0.5 && <path d={`M ${-w / 2} ${-h / 2} L 0 ${-h / 2 + fy} L ${w / 2} ${-h / 2} Z`} fill="#e3d2ab" stroke={OUT} strokeWidth={5} strokeLinejoin="round" />}
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={10} fill={`url(#${id}e)`} stroke={OUT} strokeWidth={6} />
      {front ? (
        <>
          <text x={0} y={-h * 0.12} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={w * 0.06} fill="#2a2420">{label}</text>
          <rect x={-w * 0.3} y={h * 0.02} width={w * 0.6} height={9} rx={4} fill="#4a3f36" opacity={0.7} />
          <rect x={-w * 0.24} y={h * 0.12} width={w * 0.48} height={9} rx={4} fill="#4a3f36" opacity={0.7} />
        </>
      ) : (
        <>
          <path d={`M ${-w / 2 + 6} ${h / 2 - 6} L 0 ${h * 0.02} L ${w / 2 - 6} ${h / 2 - 6}`} fill="none" stroke="#b9a479" strokeWidth={4} />
          {flap <= 0.5 && <path d={`M ${-w / 2} ${-h / 2} L 0 ${-h / 2 + fy + h * 0.1} L ${w / 2} ${-h / 2}`} fill="#e8d9b4" stroke={OUT} strokeWidth={5} strokeLinejoin="round" />}
          {seal && flap <= 0.5 && (
            <g transform={`translate(0 ${-h / 2 + fy + h * 0.1})`}>
              <path d="M -46 -6 Q -50 -40 -12 -46 Q 30 -52 44 -20 Q 56 12 30 36 Q -4 56 -32 36 Q -56 20 -46 -6 Z" fill={`url(#${id}w)`} stroke="#4a0c0a" strokeWidth={4} />
              <circle r={24} fill="none" stroke="#e8746e" strokeWidth={3} opacity={0.6} />
              <text x={0} y={9} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={26} fill="#7a1612">GR</text>
            </g>
          )}
        </>
      )}
    </g>
  );
};

/* ---------------------------------------------------------------- VALIGETTA DI CUOIO con fibbie d'ottone */
export const Briefcase: React.FC<{w?: number; h?: number; open?: number; papers?: number; shine?: number; tag?: boolean}> = ({w = 520, h = 360, open = 0, papers = 1, shine = 0, tag = false}) => {
  const id = uid();
  const lid = open * h * 0.75;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}l`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a5530" />
          <stop offset="0.5" stopColor="#6b3d1f" />
          <stop offset="1" stopColor="#4a2812" />
        </linearGradient>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe39a" />
          <stop offset="0.5" stopColor="#c9962e" />
          <stop offset="1" stopColor="#7a5414" />
        </linearGradient>
        <linearGradient id={`${id}in`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a8433a" />
          <stop offset="1" stopColor="#6a2420" />
        </linearGradient>
      </defs>
      <ellipse cx={0} cy={h / 2 + 10} rx={w * 0.55} ry={22} fill="#000" opacity={0.35} />
      {/* maniglia */}
      <path d={`M ${-w * 0.16} ${-h / 2 - lid} q 0 -70 ${w * 0.16} -70 q ${w * 0.16} 0 ${w * 0.16} 70`} fill="none" stroke={OUT} strokeWidth={30} strokeLinecap="round" />
      <path d={`M ${-w * 0.16} ${-h / 2 - lid} q 0 -70 ${w * 0.16} -70 q ${w * 0.16} 0 ${w * 0.16} 70`} fill="none" stroke="#5a3218" strokeWidth={18} strokeLinecap="round" />
      {/* coperchio aperto: fodera rossa e fogli */}
      {open > 0.02 && (
        <g>
          <path d={`M ${-w / 2 + 10} ${-h / 2} L ${-w / 2 + 30} ${-h / 2 - lid} L ${w / 2 - 30} ${-h / 2 - lid} L ${w / 2 - 10} ${-h / 2} Z`} fill={`url(#${id}in)`} stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
          {papers > 0 &&
            [0, 1, 2].map((k) => (
              <g key={k} transform={`translate(${-w * 0.28 + k * 26} ${-h / 2 - lid * (0.55 + k * 0.12) * papers}) rotate(${-4 + k * 4})`}>
                <rect width={w * 0.5} height={h * 0.62} rx={4} fill="#f4ead2" stroke={OUT} strokeWidth={4} />
                <rect x={14} y={18} width={w * 0.26} height={7} rx={3} fill="#4a3f36" opacity={0.6} />
                <rect x={14} y={34} width={w * 0.38} height={7} rx={3} fill="#4a3f36" opacity={0.5} />
              </g>
            ))}
        </g>
      )}
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={26} fill={`url(#${id}l)`} stroke={OUT} strokeWidth={8} />
      <rect x={-w / 2 + 18} y={-h / 2 + 18} width={w - 36} height={h - 36} rx={16} fill="none" stroke="#c99a6a" strokeWidth={3} strokeDasharray="10 8" opacity={0.6} />
      <rect x={-w / 2 + 4} y={-h / 2 + 4} width={w - 8} height={h * 0.18} rx={20} fill="#fff" opacity={0.08 + shine * 0.2} />
      {/* banda e fibbie */}
      <rect x={-w / 2} y={-h * 0.18} width={w} height={h * 0.1} fill="#000" opacity={0.18} />
      {[-1, 1].map((sd) => (
        <g key={sd} transform={`translate(${sd * w * 0.3} ${-h / 2 + 6})`}>
          <rect x={-28} y={-6} width={56} height={58} rx={8} fill={`url(#${id}b)`} stroke={OUT} strokeWidth={5} />
          <rect x={-12} y={open > 0.02 ? 30 : 10} width={24} height={20} rx={4} fill="#5a3a0e" />
          <circle cx={-14} cy={4} r={3} fill="#fff6c8" opacity={0.9} />
        </g>
      ))}
      {tag && (
        <g transform={`translate(${w * 0.36} ${h * 0.05}) rotate(8)`}>
          <line x1={0} y1={-30} x2={0} y2={0} stroke={OUT} strokeWidth={4} />
          <rect x={-40} y={0} width={80} height={52} rx={6} fill="#efe2c2" stroke={OUT} strokeWidth={4} />
          <text x={0} y={34} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={18} fill="#2a2420">W.M.</text>
        </g>
      )}
    </g>
  );
};

/** Catena d'acciaio tra due punti, con abbassamento al centro (sag) e maglie alternate. p = quanta catena è stesa (0..1). */
export const SteelChain: React.FC<{x1: number; y1: number; x2: number; y2: number; sag?: number; p?: number; link?: number; swing?: number}> = ({x1, y1, x2, y2, sag = 80, p = 1, link = 34, swing = 0}) => {
  const id = uid();
  const mx = (x1 + x2) / 2 + swing;
  const my = (y1 + y2) / 2 + sag;
  const pt = (u: number) => ({
    x: (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * mx + u * u * x2,
    y: (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * my + u * u * y2,
  });
  const L = Math.hypot(x2 - x1, y2 - y1) + sag;
  const n = Math.max(2, Math.round((L / link) * p));
  return (
    <g>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f2f6fa" />
          <stop offset="0.5" stopColor="#9aa6b2" />
          <stop offset="1" stopColor="#4a525a" />
        </linearGradient>
      </defs>
      {Array.from({length: n}, (_, i) => {
        const u = (i / Math.max(1, n - 1)) * p;
        const a = pt(u);
        const b = pt(Math.min(1, u + 0.01));
        const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
        const flat = i % 2 === 0;
        return (
          <g key={i} transform={`translate(${a.x} ${a.y}) rotate(${ang})`}>
            {flat ? (
              <ellipse rx={link * 0.62} ry={link * 0.34} fill="none" stroke={OUT} strokeWidth={10} />
            ) : (
              <rect x={-link * 0.62} y={-5} width={link * 1.24} height={10} rx={5} fill={OUT} />
            )}
            {flat ? <ellipse rx={link * 0.62} ry={link * 0.34} fill="none" stroke={`url(#${id}s)`} strokeWidth={5.5} /> : <rect x={-link * 0.6} y={-2.5} width={link * 1.2} height={5} rx={2.5} fill="#c9d2da" />}
          </g>
        );
      })}
    </g>
  );
};

/* ---------------------------------------------------------------- LUCE MARCHIO: lampada da banchiere verde */
export const BankerLamp: React.FC<{s?: number; on?: number}> = ({s = 1, on = 1}) => {
  const id = uid();
  return (
    <g transform={`scale(${s})`}>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3f9a62" />
          <stop offset="0.6" stopColor="#1f6a3e" />
          <stop offset="1" stopColor="#0f3a22" />
        </linearGradient>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7a5414" />
          <stop offset="0.4" stopColor="#ffe39a" />
          <stop offset="1" stopColor="#8a6418" />
        </linearGradient>
      </defs>
      <ellipse cx={0} cy={210} rx={110} ry={22} fill={`url(#${id}b)`} stroke={OUT} strokeWidth={6} />
      <rect x={-10} y={40} width={20} height={170} fill={`url(#${id}b)`} stroke={OUT} strokeWidth={5} />
      <path d="M -150 40 Q -150 -30 0 -40 Q 150 -30 150 40 Z" fill={`url(#${id}g)`} stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
      <path d="M -120 4 Q -60 -26 40 -26" fill="none" stroke="#9ff0c0" strokeWidth={6} strokeLinecap="round" opacity={0.5} />
      <rect x={-152} y={36} width={304} height={14} rx={7} fill={`url(#${id}b)`} stroke={OUT} strokeWidth={5} />
      <ellipse cx={0} cy={50} rx={130} ry={10} fill="#fff1c0" opacity={0.85 * on} />
      <line x1={70} y1={50} x2={70} y2={110} stroke="#c9962e" strokeWidth={4} />
      <circle cx={70} cy={116} r={7} fill="#c9962e" stroke={OUT} strokeWidth={3} />
    </g>
  );
};

/* ---------------------------------------------------------------- LENTE D'INGRANDIMENTO
 * children = ciò che si vede ingrandito dentro la lente (già trasformato dal chiamante), r = raggio della lente. */
export const Magnifier: React.FC<{r?: number; rot?: number; children?: React.ReactNode; handle?: boolean}> = ({r = 170, rot = 35, children, handle = true}) => {
  const id = uid();
  return (
    <g>
      <defs>
        <clipPath id={`${id}c`}>
          <circle r={r} />
        </clipPath>
        <radialGradient id={`${id}g`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ffffff" stopOpacity={0.35} />
          <stop offset="0.5" stopColor="#cfe8ff" stopOpacity={0.06} />
          <stop offset="1" stopColor="#7aa0c0" stopOpacity={0.22} />
        </radialGradient>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe39a" />
          <stop offset="0.5" stopColor="#b8862a" />
          <stop offset="1" stopColor="#6a4810" />
        </linearGradient>
      </defs>
      {handle && (
        <g transform={`rotate(${rot})`}>
          <rect x={r - 6} y={-22} width={70} height={44} rx={10} fill={`url(#${id}b)`} stroke={OUT} strokeWidth={6} />
          <rect x={r + 58} y={-28} width={250} height={56} rx={28} fill="#3a2214" stroke={OUT} strokeWidth={6} />
          <rect x={r + 80} y={-20} width={200} height={10} rx={5} fill="#7a5a3a" opacity={0.7} />
        </g>
      )}
      <g clipPath={`url(#${id}c)`}>
        <circle r={r} fill="#f4ead2" />
        {children}
        <circle r={r} fill={`url(#${id}g)`} />
        <path d={`M ${-r * 0.6} ${-r * 0.3} A ${r * 0.7} ${r * 0.7} 0 0 1 ${-r * 0.1} ${-r * 0.72}`} fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.55} />
      </g>
      <circle r={r} fill="none" stroke={OUT} strokeWidth={30} />
      <circle r={r} fill="none" stroke={`url(#${id}b)`} strokeWidth={20} />
      <circle r={r - 9} fill="none" stroke="#fff6c8" strokeWidth={3} opacity={0.6} />
    </g>
  );
};

/** Pinzette d'acciaio (punta in 0,0, corpo verso l'alto a destra). open 0..1. */
export const Tweezers: React.FC<{open?: number}> = ({open = 0.2}) => {
  const a = 4 + open * 8;
  return (
    <g>
      {[-1, 1].map((sd) => (
        <g key={sd} transform={`rotate(${sd * a})`}>
          <path d="M 0 0 L 14 -12 L 300 -40 L 300 -18 Z" fill="#cfd6dc" stroke={OUT} strokeWidth={5} strokeLinejoin="round" transform={sd < 0 ? 'scale(1 -1) rotate(-6)' : 'rotate(-6)'} />
        </g>
      ))}
      <rect x={292} y={-34} width={30} height={30} rx={6} fill="#8a949c" stroke={OUT} strokeWidth={5} transform="rotate(-6)" />
    </g>
  );
};

/** Asta sottile d'acciaio con manico di legno (per estrarre le lettere arrotolandole). Punta in 0,0 verso destra. */
export const LetterRod: React.FC<{len?: number}> = ({len = 380}) => (
  <g>
    <rect x={-len} y={-4} width={len} height={8} rx={4} fill="#d6dde2" stroke={OUT} strokeWidth={3} />
    <rect x={-len - 170} y={-20} width={180} height={40} rx={18} fill="#7a4a26" stroke={OUT} strokeWidth={6} />
    <rect x={-len - 150} y={-12} width={130} height={7} rx={3} fill="#a8724a" opacity={0.8} />
  </g>
);

/** Lettera arrotolata attorno all'asta (cilindro di carta visto di lato). */
export const RolledLetter: React.FC<{len?: number; r?: number}> = ({len = 360, r = 30}) => {
  const id = uid();
  return (
    <g>
      <defs>
        <linearGradient id={`${id}c`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff8e6" />
          <stop offset="0.45" stopColor="#efe0bc" />
          <stop offset="1" stopColor="#b8a274" />
        </linearGradient>
      </defs>
      <rect x={-len / 2} y={-r} width={len} height={r * 2} rx={8} fill={`url(#${id}c)`} stroke={OUT} strokeWidth={5} />
      {[0.2, 0.45, 0.7].map((k) => (
        <path key={k} d={`M ${-len / 2 + len * k} ${-r} q 12 ${r} 0 ${2 * r}`} fill="none" stroke="#a8946a" strokeWidth={2.5} opacity={0.7} />
      ))}
      <ellipse cx={len / 2} cy={0} rx={10} ry={r} fill="#e8d8b0" stroke={OUT} strokeWidth={4} />
      <path d={`M ${len / 2} 0 m -4 -10 a 6 10 0 1 0 0.1 0`} fill="none" stroke="#a8946a" strokeWidth={2} />
    </g>
  );
};

/* ---------------------------------------------------------------- CAMERA OSCURA */
/** Vassoio visto dall'alto in leggera prospettiva (larghezza w, profondità h). liquid: colore del liquido. */
export const Tray: React.FC<{w?: number; h?: number; liquid?: string; t: number; wave?: number; children?: React.ReactNode}> = ({w = 560, h = 300, liquid = '#9fb7a8', t, wave = 0, children}) => {
  const id = uid();
  const inset = 26;
  return (
    <g>
      <defs>
        <clipPath id={`${id}c`}>
          <rect x={-w / 2 + inset} y={-h / 2 + inset} width={w - 2 * inset} height={h - 2 * inset} rx={12} />
        </clipPath>
      </defs>
      <rect x={-w / 2 + 10} y={-h / 2 + 18} width={w} height={h} rx={22} fill="#000" opacity={0.4} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={22} fill="#e9e6de" stroke={OUT} strokeWidth={7} />
      <rect x={-w / 2 + inset} y={-h / 2 + inset} width={w - 2 * inset} height={h - 2 * inset} rx={12} fill={liquid} stroke="#7a776e" strokeWidth={3} />
      <g clipPath={`url(#${id}c)`}>
        {children}
        <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={liquid} opacity={0.35} />
        {[0, 1, 2, 3].map((k) => (
          <path
            key={k}
            d={`M ${-w / 2} ${-h / 2 + 50 + k * 60 + Math.sin(t * 3 + k) * 6 * (1 + wave)} q ${w / 4} ${-14 * (1 + wave * 3)} ${w / 2} 0 t ${w / 2} 0`}
            fill="none"
            stroke="#ffffff"
            strokeWidth={4}
            opacity={0.25 + wave * 0.3}
          />
        ))}
      </g>
    </g>
  );
};

/** Luce rossa di sicurezza della camera oscura (lampada a parete). */
export const Safelight: React.FC<{on?: number}> = ({on = 1}) => (
  <g>
    <rect x={-70} y={-30} width={140} height={110} rx={14} fill="#2a2422" stroke={OUT} strokeWidth={6} />
    <rect x={-52} y={-12} width={104} height={74} rx={8} fill={on > 0.5 ? '#ff3a24' : '#5a1a14'} stroke={OUT} strokeWidth={4} />
    <rect x={-44} y={-6} width={40} height={14} rx={7} fill="#ffb0a0" opacity={0.6 * on} />
  </g>
);

/** Macchina fotografica a soffietto su treppiede, puntata in basso. flash 0..1 = lampo. Origine = obiettivo. */
export const PressCamera: React.FC<{flash?: number}> = ({flash = 0}) => {
  const id = uid();
  return (
    <g>
      <defs>
        <radialGradient id={`${id}f`}>
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.3" stopColor="#fff6d8" stopOpacity={0.9} />
          <stop offset="1" stopColor="#fff6d8" stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* treppiede */}
      <path d="M 0 -260 L -170 300 M 0 -260 L 170 300 M 0 -260 L 20 320" stroke={OUT} strokeWidth={16} strokeLinecap="round" />
      <path d="M 0 -260 L -170 300 M 0 -260 L 170 300 M 0 -260 L 20 320" stroke="#5a4636" strokeWidth={8} strokeLinecap="round" />
      {/* corpo, soffietto, obiettivo */}
      <rect x={-120} y={-420} width={240} height={170} rx={14} fill="#2a2624" stroke={OUT} strokeWidth={7} />
      <path d="M -90 -250 L -60 -120 L 60 -120 L 90 -250 Z" fill="#1a1716" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
      {[0, 1, 2, 3].map((k) => (
        <line key={k} x1={-84 + k * 8} y1={-230 + k * 30} x2={84 - k * 8} y2={-230 + k * 30} stroke="#4a4442" strokeWidth={4} />
      ))}
      <rect x={-66} y={-128} width={132} height={40} rx={10} fill="#3a3634" stroke={OUT} strokeWidth={6} />
      <circle cx={0} cy={-80} r={34} fill="#1a2a3a" stroke={OUT} strokeWidth={6} />
      <circle cx={-10} cy={-90} r={10} fill="#9ad0ff" opacity={0.6} />
      {/* flash a parabola */}
      <g transform="translate(150 -440) rotate(25)">
        <rect x={-10} y={0} width={20} height={110} fill="#5a5452" stroke={OUT} strokeWidth={5} />
        <path d="M -70 0 Q 0 -60 70 0 Z" fill="#e8ecef" stroke={OUT} strokeWidth={6} />
        <circle cx={0} cy={-14} r={14} fill={flash > 0.05 ? '#ffffff' : '#c9d2da'} stroke={OUT} strokeWidth={3} />
        {flash > 0.02 && <circle cx={0} cy={-14} r={60 + flash * 520} fill={`url(#${id}f)`} opacity={flash} style={{mixBlendMode: 'screen'}} />}
      </g>
    </g>
  );
};

/** Stampa fotografica con bordo bianco; dev 0..1 = l'immagine che compare nello sviluppo. Origine in alto a sinistra. */
export const PhotoPrint: React.FC<{w?: number; h?: number; dev?: number; children?: React.ReactNode; tint?: string}> = ({w = 360, h = 460, dev = 1, children, tint = '#efe9dc'}) => {
  const id = uid();
  return (
    <g>
      <defs>
        <clipPath id={`${id}c`}>
          <rect x={22} y={22} width={w - 44} height={h - 80} />
        </clipPath>
      </defs>
      <rect x={6} y={10} width={w} height={h} fill="#000" opacity={0.3} />
      <rect width={w} height={h} fill="#fbfaf6" stroke={OUT} strokeWidth={5} />
      <rect x={22} y={22} width={w - 44} height={h - 80} fill={tint} />
      <g clipPath={`url(#${id}c)`} opacity={dev} style={{filter: `grayscale(1) contrast(${1 + dev * 0.3})`}}>
        {children}
      </g>
    </g>
  );
};

/* ---------------------------------------------------------------- TIMBRO e impronta */
export const StampMark: React.FC<{text: string; p?: number; color?: string; w?: number; rot?: number}> = ({text, p = 1, color = '#b3261e', w = 420, rot = -8}) => {
  const id = uid();
  return (
    <g transform={`rotate(${rot}) scale(${mix(1.25, 1, clamp(p * 1.4))})`} opacity={clamp(p * 3)}>
      <defs>
        <filter id={`${id}ink`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves={2} seed={8} />
          <feDisplacementMap in="SourceGraphic" scale={6} />
        </filter>
      </defs>
      <g filter={`url(#${id}ink)`}>
        <rect x={-w / 2} y={-w * 0.22} width={w} height={w * 0.44} rx={14} fill="none" stroke={color} strokeWidth={14} />
        <text x={0} y={w * 0.11} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={w * 0.27} fill={color} letterSpacing={6}>{text}</text>
      </g>
    </g>
  );
};

/** Timbro di gomma con manico di legno (visto di lato). Origine = faccia del timbro. */
export const RubberStamp: React.FC = () => (
  <g>
    <rect x={-150} y={-60} width={300} height={60} rx={8} fill="#2a2420" stroke={OUT} strokeWidth={7} />
    <rect x={-160} y={-14} width={320} height={18} rx={4} fill="#b3261e" stroke={OUT} strokeWidth={5} />
    <path d="M -40 -60 L -30 -200 Q 0 -230 30 -200 L 40 -60 Z" fill="#8a5530" stroke={OUT} strokeWidth={7} />
    <circle cx={0} cy={-250} r={62} fill="#a8683a" stroke={OUT} strokeWidth={7} />
    <circle cx={-18} cy={-270} r={16} fill="#d29a6a" opacity={0.7} />
  </g>
);

/* ---------------------------------------------------------------- UFFICIO */
export const CandlestickPhone: React.FC<{ring?: number; t?: number}> = ({ring = 0, t = 0}) => {
  const sh = ring * Math.sin(t * 60) * 4;
  return (
    <g transform={`rotate(${sh})`}>
      <ellipse cx={0} cy={0} rx={90} ry={22} fill="#141210" stroke={OUT} strokeWidth={6} />
      <rect x={-14} y={-300} width={28} height={300} fill="#1e1b18" stroke={OUT} strokeWidth={6} />
      <path d="M -50 -330 Q 0 -360 50 -330 L 30 -296 L -30 -296 Z" fill="#1e1b18" stroke={OUT} strokeWidth={6} />
      <rect x={-4} y={-290} width={6} height={260} fill="#5a524a" opacity={0.6} />
      <g transform="translate(40 -210)">
        <path d="M 0 0 Q 50 10 60 60" fill="none" stroke={OUT} strokeWidth={8} />
        <rect x={40} y={50} width={44} height={110} rx={18} fill="#1e1b18" stroke={OUT} strokeWidth={6} />
      </g>
    </g>
  );
};

/** Orologio da muro d'ufficio (raggio r). speed = moltiplicatore del tempo (lancette veloci = attesa). */
export const OfficeClock: React.FC<{r?: number; t: number; speed?: number; base?: number}> = ({r = 110, t, speed = 1, base = 10.4}) => {
  const id = uid();
  const hrs = base + (t * speed) / 3600;
  const mins = (hrs % 1) * 60;
  const ha = (hrs % 12) * 30;
  const ma = mins * 6;
  return (
    <g>
      <defs>
        <radialGradient id={`${id}f`} cx="0.4" cy="0.35">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset="1" stopColor="#e2d6bc" />
        </radialGradient>
      </defs>
      <circle r={r + 16} fill="#3a2214" stroke={OUT} strokeWidth={7} />
      <circle r={r} fill={`url(#${id}f)`} stroke={OUT} strokeWidth={5} />
      {Array.from({length: 12}, (_, i) => (
        <rect key={i} x={-4} y={-r + 10} width={8} height={i % 3 === 0 ? 24 : 14} rx={3} fill="#2a2420" transform={`rotate(${i * 30})`} />
      ))}
      <rect x={-7} y={-r * 0.5} width={14} height={r * 0.55} rx={6} fill="#1a1612" transform={`rotate(${ha})`} />
      <rect x={-5} y={-r * 0.82} width={10} height={r * 0.88} rx={5} fill="#1a1612" transform={`rotate(${ma})`} />
      <circle r={10} fill="#b8862a" stroke={OUT} strokeWidth={4} />
    </g>
  );
};

/** Targhetta d'ottone da scrivania con nome e ruolo (scritta nel mondo). */
export const NamePlate: React.FC<{name: string; role: string; w?: number}> = ({name, role, w = 440}) => {
  const id = uid();
  return (
    <g>
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe9a8" />
          <stop offset="0.5" stopColor="#c9962e" />
          <stop offset="1" stopColor="#8a6418" />
        </linearGradient>
      </defs>
      <path d={`M ${-w / 2} 60 L ${-w / 2 + 20} 0 L ${w / 2 - 20} 0 L ${w / 2} 60 Z`} fill="#3a2214" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
      <rect x={-w / 2 + 26} y={6} width={w - 52} height={48} rx={6} fill={`url(#${id}b)`} stroke={OUT} strokeWidth={4} />
      <text x={0} y={33} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={26} fill="#2a1a08" fontWeight={700}>{name}</text>
      <text x={0} y={50} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={14} fill="#3a2a10">{role}</text>
    </g>
  );
};

/** Cassaforte d'acciaio con l'àncora (ufficio della Marina spagnola). open 0..1 = sportello. Origine in basso al centro. */
export const NavySafe: React.FC<{open?: number; w?: number; h?: number; children?: React.ReactNode}> = ({open = 0, w = 420, h = 480, children}) => {
  const id = uid();
  const dw = (w - 40) * Math.cos(open * Math.PI * 0.55);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5a6a74" />
          <stop offset="1" stopColor="#2a343a" />
        </linearGradient>
      </defs>
      <ellipse cx={0} cy={6} rx={w * 0.56} ry={22} fill="#000" opacity={0.4} />
      <rect x={-w / 2} y={-h} width={w} height={h} rx={18} fill={`url(#${id}s)`} stroke={OUT} strokeWidth={8} />
      <rect x={-w / 2 + 20} y={-h + 20} width={w - 40} height={h - 40} rx={10} fill="#141a1e" />
      {children}
      <g transform={`translate(${-w / 2 + 20} ${-h + 20})`}>
        <rect width={dw} height={h - 40} rx={10} fill={`url(#${id}s)`} stroke={OUT} strokeWidth={6} />
        {open < 0.6 && (
          <g transform={`translate(${dw * 0.5} ${(h - 40) * 0.42}) scale(${dw / (w - 40)} 1)`}>
            <circle r={70} fill="#3a464e" stroke={OUT} strokeWidth={6} />
            {Array.from({length: 12}, (_, i) => (
              <rect key={i} x={-3} y={-66} width={6} height={14} fill="#c9d2da" transform={`rotate(${i * 30})`} />
            ))}
            <circle r={26} fill="#c9d2da" stroke={OUT} strokeWidth={5} />
            <g transform="translate(0 150)" fill="none" stroke="#e2b84a" strokeWidth={9} strokeLinecap="round">
              <line x1={0} y1={-40} x2={0} y2={40} />
              <line x1={-26} y1={-22} x2={26} y2={-22} />
              <path d="M -40 14 Q 0 64 40 14" />
              <circle cx={0} cy={-50} r={10} />
            </g>
          </g>
        )}
      </g>
    </g>
  );
};

/* ---------------------------------------------------------------- PORTA CON IL CAPELLO-TRAPPOLA */
/** Porta di legno (w×h, origine in basso a sinistra del telaio). open 0..1. hair: capello teso tra porta e stipite (0 = caduto). */
export const TrapDoor: React.FC<{w?: number; h?: number; open?: number; hair?: number; hairFall?: number; inside?: React.ReactNode}> = ({w = 420, h = 860, open = 0, hair = 1, hairFall = 0, inside}) => {
  const id = uid();
  const dw = w * Math.cos(open * Math.PI * 0.42);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}d`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7a4a26" />
          <stop offset="1" stopColor="#5a3218" />
        </linearGradient>
      </defs>
      <rect x={-30} y={-h - 30} width={w + 60} height={h + 30} fill="#3a2214" stroke={OUT} strokeWidth={8} />
      <rect x={0} y={-h} width={w} height={h} fill="#0e0a08" />
      {inside}
      <g>
        <rect x={0} y={-h} width={dw} height={h} fill={`url(#${id}d)`} stroke={OUT} strokeWidth={7} />
        {dw > 60 && (
          <>
            <rect x={dw * 0.12} y={-h + 60} width={dw * 0.76} height={h * 0.36} rx={8} fill="none" stroke="#4a2a14" strokeWidth={8} />
            <rect x={dw * 0.12} y={-h * 0.5} width={dw * 0.76} height={h * 0.4} rx={8} fill="none" stroke="#4a2a14" strokeWidth={8} />
            <circle cx={dw * 0.86} cy={-h * 0.5} r={16} fill="#c9962e" stroke={OUT} strokeWidth={5} />
          </>
        )}
      </g>
      {/* il capello: teso dal bordo della porta allo stipite, poi cade */}
      {hair > 0 && hairFall < 1 && (
        <path
          d={`M ${dw - 40} ${-h * 0.62 + hairFall * 380} q ${40 + hairFall * 30} ${-6 + hairFall * 60} ${80 + hairFall * 20} ${hairFall * 140}`}
          fill="none"
          stroke="#1a0e08"
          strokeWidth={3.5}
          strokeLinecap="round"
          opacity={hair}
        />
      )}
    </g>
  );
};

/** Lavagna con la scritta che compare tratto per tratto (write 0..1). */
export const Chalkboard: React.FC<{w?: number; h?: number; text: string; write?: number; sub?: string; subWrite?: number}> = ({w = 760, h = 460, text, write = 1, sub, subWrite = 0}) => {
  const id = uid();
  return (
    <g>
      <defs>
        <clipPath id={`${id}c`}>
          <rect x={-w / 2} y={-h / 2} width={w * write} height={h * 0.62} />
        </clipPath>
        <clipPath id={`${id}s`}>
          <rect x={-w / 2} y={0} width={w * subWrite} height={h / 2} />
        </clipPath>
      </defs>
      <rect x={-w / 2 - 26} y={-h / 2 - 26} width={w + 52} height={h + 52} rx={14} fill="#6a4426" stroke={OUT} strokeWidth={8} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} fill="#22382c" stroke={OUT} strokeWidth={5} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} fill="#ffffff" opacity={0.04} />
      <g clipPath={`url(#${id}c)`}>
        <text x={0} y={-h * 0.04} textAnchor="middle" fontFamily={FONT_HAND} fontSize={h * 0.34} fill="#f2f0e6" opacity={0.95}>{text}</text>
      </g>
      {sub && (
        <g clipPath={`url(#${id}s)`}>
          <text x={0} y={h * 0.32} textAnchor="middle" fontFamily={FONT_HAND} fontSize={h * 0.13} fill="#f7e27a" opacity={0.95}>{sub}</text>
        </g>
      )}
      <rect x={-w / 2 + 40} y={h / 2 + 2} width={90} height={16} rx={6} fill="#f2f0e6" stroke={OUT} strokeWidth={3} />
    </g>
  );
};

/** Buco della serratura (forma) centrato in (cx, cy), scala s: utile anche come maschera per la transizione. */
export const keyholePath = (cx: number, cy: number, s: number) =>
  `M ${cx} ${cy - 110 * s} a ${70 * s} ${70 * s} 0 1 1 -0.1 0 Z M ${cx - 42 * s} ${cy - 10 * s} L ${cx + 42 * s} ${cy - 10 * s} L ${cx + 70 * s} ${cy + 190 * s} L ${cx - 70 * s} ${cy + 190 * s} Z`;
