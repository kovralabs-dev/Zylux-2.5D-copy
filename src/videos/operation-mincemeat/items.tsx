import React from 'react';
import {Character, OUT} from '../../lib/Character';
import {FONT_HAND, FONT_PRINT, FONT_STAMP, FONT_TYPE} from '../../lib/fonts';
import {clamp} from '../../lib/kit';
import {Photo} from '../../lib/propsWW2';
import {BlurLines} from './bits';

/* =====================================================================
 * LA "POCKET LITTER" DI MAJOR MARTIN e altri documenti (vista dall'alto, coordinate locali centrate in 0,0).
 * Solo dettagli verificati; il resto del testo è reso con righe illeggibili (BlurLines).
 * ===================================================================== */

const Shadowed: React.FC<{w: number; h: number; children: React.ReactNode; fill?: string; rx?: number}> = ({w, h, children, fill = '#f3ead2', rx = 4}) => (
  <g>
    <rect x={-w / 2 + 10} y={-h / 2 + 14} width={w} height={h} rx={rx} fill="#000" opacity={0.3} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={rx} fill={fill} stroke={OUT} strokeWidth={5} />
    {children}
  </g>
);

/** Foto di Pam (fronte) con dedica; retro: "M.I.5". */
export const PamPhoto: React.FC<{flip?: number; s?: number}> = ({flip = 0, s = 1}) => (
  <g transform={`scale(${s})`}>
    <Photo
      w={420}
      h={520}
      id="pamph"
      flip={flip}
      caption="all my love — Pam"
      back={
        <g>
          <text x={0} y={-120} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={34} fill="#5a4a3a">PHOTO OF:</text>
          <text x={0} y={-60} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={34} fill="#5a4a3a">A CLERK OF</text>
          <text x={0} y={40} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={120} fill="#b3261e" transform="rotate(-8)">M.I.5</text>
        </g>
      }
    >
      <rect width={420} height={520} fill="#a8a294" />
      <rect y={330} width={420} height={190} fill="#8a8476" />
      <g transform="translate(210 760) scale(0.78)">
        <Character who="pam" expr="happy" />
      </g>
    </Photo>
  </g>
);

/** Lettera d'amore (busta rosa con cuore + foglio scritto a mano). */
export const LoveLetter: React.FC<{text?: string; s?: number; rot?: number}> = ({text = 'My darling Bill,', s = 1, rot = 0}) => (
  <g transform={`rotate(${rot}) scale(${s})`}>
    <Shadowed w={520} h={640} fill="#fbf3e6">
      <text x={-210} y={-230} fontFamily={FONT_HAND} fontSize={52} fill="#1f3a7a">{text}</text>
      {Array.from({length: 7}, (_, i) => (
        <path key={i} d={`M -210 ${-150 + i * 62} q 60 -14 120 0 t 120 0 t 120 0`} stroke="#3a5aa0" strokeWidth={5} fill="none" opacity={0.7} />
      ))}
      <path d="M 120 250 C 90 220 60 250 120 290 C 180 250 150 220 120 250 Z" fill="#c0303a" />
    </Shadowed>
  </g>
);

/** Ricevuta della gioielleria (anello di fidanzamento, New Bond Street). */
export const RingReceipt: React.FC<{hl?: number; ring?: number}> = ({hl = 0, ring = 0}) => (
  <Shadowed w={560} h={760} fill="#f7f1e2">
    <text x={0} y={-300} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={48} fill="#2a2420" letterSpacing={4}>S. J. PHILLIPS</text>
    <text x={0} y={-252} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={30} fill="#4a3a2a">JEWELLERS</text>
    <rect x={-230} y={-220} width={460 * clamp(hl, 0, 1)} height={46} fill="#ffe48a" opacity={0.8} />
    <text x={0} y={-186} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={34} fill="#2a2420">NEW BOND STREET</text>
    <line x1={-240} x2={240} y1={-150} y2={-150} stroke="#2a2420" strokeWidth={3} />
    <text x={-230} y={-90} fontFamily={FONT_TYPE} fontSize={30} fill="#2a2420">1 Diamond</text>
    <text x={-230} y={-48} fontFamily={FONT_TYPE} fontSize={30} fill="#2a2420">engagement ring</text>
    <BlurLines x={-230} y={10} w={460} n={4} gap={44} seed={71} />
    <text x={60} y={300} fontFamily={FONT_HAND} fontSize={48} fill="#1f3a7a">Received with thanks</text>
    <g transform={`translate(150 -70) scale(${0.4 + 0.6 * clamp(ring, 0, 1)})`} opacity={clamp(ring * 2, 0, 1)}>
      <circle r={42} fill="none" stroke="#e2b84a" strokeWidth={12} />
      <path d="M -18 -54 L 0 -84 L 18 -54 Z" fill="#cfe9ff" stroke={OUT} strokeWidth={4} />
      <path d="M -8 -76 L 0 -64 L 8 -76" stroke="#fff" strokeWidth={3} fill="none" />
    </g>
  </Shadowed>
);

/** Lettera severa della banca (scoperto di £79 19s 2d). */
export const BankLetter: React.FC<{hl?: number}> = ({hl = 0}) => (
  <Shadowed w={700} h={900} fill="#f4efe2">
    <text x={0} y={-370} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={48} fill="#1d3a26" letterSpacing={4}>LLOYDS BANK</text>
    <text x={0} y={-326} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={28} fill="#4a3a2a">LIMITED</text>
    <text x={-300} y={-240} fontFamily={FONT_TYPE} fontSize={32} fill="#2a2420">Dear Sir,</text>
    <BlurLines x={-300} y={-200} w={600} n={3} gap={44} seed={81} />
    <text x={-300} y={-40} fontFamily={FONT_TYPE} fontSize={34} fill="#2a2420">your overdraft of</text>
    <g transform="translate(-300 50)">
      <rect x={-10} y={-50} width={480 * clamp(hl, 0, 1)} height={66} fill="#ffb0a0" opacity={0.6} />
      <text x={0} y={0} fontFamily={FONT_TYPE} fontSize={56} fill="#b3261e">£79. 19s. 2d.</text>
    </g>
    <BlurLines x={-300} y={110} w={600} n={4} gap={44} seed={82} />
    <text x={60} y={380} fontFamily={FONT_HAND} fontSize={46} fill="#1f3a7a">Yours faithfully,</text>
  </Shadowed>
);

/** Lettera del padre. */
export const FatherLetter: React.FC = () => (
  <Shadowed w={600} h={760} fill="#f1e8d2">
    <text x={-240} y={-280} fontFamily={FONT_HAND} fontSize={54} fill="#2a3a5a">My dear William,</text>
    {Array.from({length: 8}, (_, i) => (
      <path key={i} d={`M -240 ${-200 + i * 62} q 70 -12 140 0 t 140 0 t 140 0`} stroke="#3a4a6a" strokeWidth={5} fill="none" opacity={0.7} />
    ))}
    <text x={60} y={320} fontFamily={FONT_HAND} fontSize={48} fill="#2a3a5a">your loving Father</text>
  </Shadowed>
);

/** Matrice di biglietto del teatro. */
export const TicketStub: React.FC<{rot?: number; n?: string}> = ({rot = 0, n = 'C 11'}) => (
  <g transform={`rotate(${rot})`}>
    <rect x={-170 + 8} y={-80 + 10} width={340} height={160} fill="#000" opacity={0.3} />
    <path d="M -170 -80 L 170 -80 L 170 80 L -170 80 Z" fill="#e8c27a" stroke={OUT} strokeWidth={5} />
    <path d="M 100 -80 L 100 80" stroke={OUT} strokeWidth={3} strokeDasharray="10 8" />
    <text x={-35} y={-30} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={22} fill="#5a2a1a" letterSpacing={2}>PRINCE OF WALES</text>
    <text x={-35} y={4} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={26} fill="#5a2a1a" letterSpacing={3}>THEATRE</text>
    <text x={-35} y={46} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={26} fill="#2a2420">STALLS · ADMIT ONE</text>
    <text x={136} y={10} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={24} fill="#2a2420" transform="rotate(-90 136 10)">{n}</text>
  </g>
);

/** Conto del club (quattro notti). */
export const ClubBill: React.FC = () => (
  <Shadowed w={560} h={720} fill="#f6f0e0">
    <text x={0} y={-280} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={36} fill="#2a2420" letterSpacing={3}>NAVAL &amp; MILITARY</text>
    <text x={0} y={-238} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={36} fill="#2a2420" letterSpacing={3}>CLUB</text>
    <line x1={-230} x2={230} y1={-200} y2={-200} stroke="#2a2420" strokeWidth={3} />
    <text x={-230} y={-130} fontFamily={FONT_TYPE} fontSize={34} fill="#2a2420">Room — 4 nights</text>
    <BlurLines x={-230} y={-80} w={460} n={5} gap={50} seed={91} />
    <text x={-230} y={260} fontFamily={FONT_TYPE} fontSize={34} fill="#2a2420">TOTAL</text>
    <rect x={40} y={225} width={180} height={44} fill="none" stroke="#2a2420" strokeWidth={3} />
  </Shadowed>
);

/** Tessera d'identità navale con foto e campi dattiloscritti. */
export const IdCard: React.FC<{p1?: number; p2?: number; p3?: number}> = ({p1 = 1, p2 = 1, p3 = 1}) => {
  const type = (s: string, p: number) => s.slice(0, Math.floor(s.length * clamp(p, 0, 1)));
  return (
    <Shadowed w={1100} h={700} fill="#e9e2c8" rx={18}>
      <rect x={-550} y={-350} width={1100} height={90} rx={18} fill="#1f3a5a" />
      <text x={0} y={-292} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={48} fill="#f4ecd8" letterSpacing={8}>NAVAL IDENTITY CARD</text>
      <g transform="translate(-330 60)">
        <rect x={-180} y={-230} width={360} height={440} fill="#f4f0e6" stroke={OUT} strokeWidth={5} />
        <rect x={-160} y={-210} width={320} height={400} fill="#8d877c" />
        <defs>
          <clipPath id="idclip">
            <rect x={-160} y={-210} width={320} height={400} />
          </clipPath>
          <filter id="idbw">
            <feColorMatrix type="saturate" values="0.05" />
          </filter>
        </defs>
        <g clipPath="url(#idclip)" filter="url(#idbw)">
          <g transform="translate(0 300) scale(0.6)">
            <Character who="martin" expr="neutral" />
          </g>
        </g>
      </g>
      <text x={-80} y={-150} fontFamily={FONT_TYPE} fontSize={30} fill="#5a4a3a">NAME</text>
      <text x={-80} y={-95} fontFamily={FONT_TYPE} fontSize={46} fill="#2a2420">{type('WILLIAM MARTIN', p1)}</text>
      <text x={-80} y={-20} fontFamily={FONT_TYPE} fontSize={30} fill="#5a4a3a">RANK</text>
      <text x={-80} y={35} fontFamily={FONT_TYPE} fontSize={46} fill="#2a2420">{type('CAPTAIN (A/MAJOR)', p2)}</text>
      <text x={-80} y={110} fontFamily={FONT_TYPE} fontSize={30} fill="#5a4a3a">CORPS</text>
      <text x={-80} y={165} fontFamily={FONT_TYPE} fontSize={46} fill="#2a2420">{type('ROYAL MARINES', p3)}</text>
      <path d="M 140 260 q 40 -50 80 0 t 80 -10 t 60 20" stroke="#1f3a7a" strokeWidth={6} fill="none" opacity={p3 >= 1 ? 1 : 0} />
    </Shadowed>
  );
};

/** Tessera annonaria per i vestiti (razionamento). */
export const RationBook: React.FC = () => (
  <Shadowed w={420} h={560} fill="#cfd8b8" rx={10}>
    <text x={0} y={-200} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={40} fill="#2a3a20" letterSpacing={3}>CLOTHING</text>
    <text x={0} y={-150} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={40} fill="#2a3a20" letterSpacing={3}>BOOK</text>
    <text x={0} y={-104} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={24} fill="#3a4a30">1942 – 1943</text>
    {Array.from({length: 12}, (_, i) => (
      <rect key={i} x={-150 + (i % 4) * 78} y={-60 + Math.floor(i / 4) * 90} width={66} height={78} fill="#e9eedc" stroke="#5a6a4a" strokeWidth={3} strokeDasharray="6 4" />
    ))}
  </Shadowed>
);

/** Mutandoni di lana con il cartellino "OXFORD" (biancheria prestata). */
export const LongJohns: React.FC<{tag?: number; swing?: number}> = ({tag = 1, swing = 0}) => (
  <g transform={`rotate(${swing})`}>
    <path d="M -150 -260 L 150 -260 L 160 -150 L 140 260 L 40 260 L 10 -60 L -10 -60 L -40 260 L -140 260 L -160 -150 Z" fill="#efe4cc" stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
    <path d="M -150 -230 L 150 -230" stroke="#d9cdb0" strokeWidth={14} />
    {[-200, -150, -100].map((y) => <circle key={y} cx={0} cy={y} r={7} fill="#c9bb98" stroke={OUT} strokeWidth={3} />)}
    <path d="M -130 240 L -50 240 M 50 240 L 130 240" stroke="#d9cdb0" strokeWidth={12} />
    <g opacity={clamp(tag, 0, 1)} transform={`translate(150 -220) rotate(${12 + Math.sin(swing) * 6})`}>
      <line x1={0} y1={0} x2={40} y2={60} stroke="#8a7a5a" strokeWidth={3} />
      <rect x={10} y={60} width={200} height={100} rx={8} fill="#f3ead2" stroke={OUT} strokeWidth={4} />
      <text x={110} y={102} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={28} fill="#2a2420">PROPERTY OF</text>
      <text x={110} y={142} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={36} fill="#1f3a5a" letterSpacing={3}>OXFORD</text>
    </g>
  </g>
);

/** Oggetti sparsi da tasca: chiavi, monete, scatola di fiammiferi, francobolli, matita, sigarette. */
export const PocketBits: React.FC<{k: number; i: number}> = ({k, i}) => {
  switch (i % 6) {
    case 0:
      return (
        <g transform={`scale(${k})`}>
          <circle r={40} fill="none" stroke="#c9cbc0" strokeWidth={10} />
          <path d="M 30 20 L 140 70 L 130 90 L 110 80 L 100 100 L 85 92" stroke="#d4b45a" strokeWidth={14} fill="none" strokeLinejoin="round" />
        </g>
      );
    case 1:
      return (
        <g transform={`scale(${k})`}>
          {[0, 1, 2].map((c) => <circle key={c} cx={c * 50} cy={c * 14} r={34} fill={c === 1 ? '#c9a24a' : '#b9b4a8'} stroke={OUT} strokeWidth={5} />)}
        </g>
      );
    case 2:
      return (
        <g transform={`scale(${k})`}>
          <rect x={-80} y={-50} width={160} height={100} rx={6} fill="#b3261e" stroke={OUT} strokeWidth={5} />
          <rect x={-60} y={-30} width={120} height={60} fill="#e9dfc6" />
          <text x={0} y={10} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={22} fill="#2a2420">MATCHES</text>
        </g>
      );
    case 3:
      return (
        <g transform={`scale(${k})`}>
          {[0, 1].map((c) => (
            <g key={c} transform={`translate(${c * 70} ${c * -20})`}>
              <rect x={-30} y={-38} width={60} height={76} fill="#b3261e" stroke="#f3ead2" strokeWidth={5} strokeDasharray="6 4" />
              <circle cx={0} cy={-6} r={14} fill="#f3d9a8" />
            </g>
          ))}
        </g>
      );
    case 4:
      return (
        <g transform={`scale(${k}) rotate(30)`}>
          <rect x={-90} y={-12} width={160} height={24} fill="#e2b84a" stroke={OUT} strokeWidth={4} />
          <path d="M 70 -12 L 110 0 L 70 12 Z" fill="#e9c7a4" stroke={OUT} strokeWidth={4} />
          <rect x={-110} y={-12} width={22} height={24} fill="#d48a8a" stroke={OUT} strokeWidth={4} />
        </g>
      );
    default:
      return (
        <g transform={`scale(${k})`}>
          <rect x={-70} y={-90} width={140} height={180} rx={6} fill="#e9e4da" stroke={OUT} strokeWidth={5} />
          <rect x={-70} y={-90} width={140} height={60} rx={6} fill="#2f5a3e" stroke={OUT} strokeWidth={5} />
          <text x={0} y={30} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={22} fill="#2a2420">CIGARETTES</text>
        </g>
      );
  }
};

/** Lettera dattiloscritta "riservata" con parole evidenziabili (GREECE / SICILY). */
export const SecretLetter: React.FC<{greece?: number; sicily?: number; cover?: number; head?: string}> = ({greece = 0, sicily = 0, cover = 0, head = 'Dear Alex,'}) => (
  <Shadowed w={900} h={1080} fill="#f4ecd6">
    <text x={0} y={-460} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={48} fill="#b3261e">MOST SECRET AND PERSONAL</text>
    <text x={-380} y={-370} fontFamily={FONT_HAND} fontSize={60} fill="#1f3a7a">{head}</text>
    <BlurLines x={-380} y={-320} w={760} n={4} gap={52} seed={101} />
    <text x={-380} y={-50} fontFamily={FONT_TYPE} fontSize={44} fill="#2a2420">…the real target:</text>
    <g transform="translate(150 -52)">
      <text x={0} y={0} fontFamily={FONT_TYPE} fontSize={52} fill="#2a2420">GREECE</text>
      {greece > 0 && <ellipse cx={100} cy={-16} rx={140 * clamp(greece * 1.2, 0, 1.05)} ry={50} fill="none" stroke="#c0303a" strokeWidth={8} />}
    </g>
    <BlurLines x={-380} y={20} w={760} n={2} gap={52} seed={102} />
    <text x={-380} y={190} fontFamily={FONT_TYPE} fontSize={44} fill="#2a2420">…and</text>
    <text x={-240} y={190} fontFamily={FONT_TYPE} fontSize={52} fill="#2a2420">SICILY</text>
    {sicily > 0 && <line x1={-250} x2={-250 + 220 * clamp(sicily, 0, 1)} y1={174} y2={174} stroke="#c0303a" strokeWidth={8} />}
    <text x={30} y={190} fontFamily={FONT_TYPE} fontSize={44} fill="#2a2420">as a cover.</text>
    <BlurLines x={-380} y={250} w={760} n={3} gap={52} seed={103} />
    {cover > 0 && (
      <g transform={`translate(160 300) rotate(-10) scale(${1 + (1 - clamp(cover, 0, 1)) * 1.2})`} opacity={0.3 + 0.7 * clamp(cover, 0, 1)}>
        <rect x={-200} y={-60} width={400} height={120} rx={10} fill="none" stroke="#b3261e" strokeWidth={10} />
        <text x={0} y={30} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={90} fill="#b3261e">COVER</text>
      </g>
    )}
  </Shadowed>
);

/** Lettera di Mountbatten con la battuta sulle sardine (scritta a mano). */
export const SardineNote: React.FC<{p?: number}> = ({p = 1}) => {
  const txt = '…he might bring some sardines with him!';
  return (
    <Shadowed w={860} h={560} fill="#f7f1e2">
      <text x={-380} y={-170} fontFamily={FONT_PRINT} fontWeight={700} fontSize={34} fill="#2a2420" letterSpacing={3}>COMBINED OPERATIONS H.Q.</text>
      <BlurLines x={-380} y={-120} w={760} n={3} gap={50} seed={111} />
      <text x={-380} y={110} fontFamily={FONT_HAND} fontSize={56} fill="#1f3a7a">{txt.slice(0, Math.ceil(txt.length * clamp(p, 0, 1)))}</text>
    </Shadowed>
  );
};

/** Busta indirizzata al generale Alexander. */
export const AlexEnvelope: React.FC = () => (
  <Shadowed w={760} h={440} fill="#efe4c8" rx={8}>
    <path d="M -380 -220 L 0 30 L 380 -220" fill="none" stroke="#b9a882" strokeWidth={5} />
    <text x={-330} y={90} fontFamily={FONT_TYPE} fontSize={36} fill="#2a2420">General Sir Harold Alexander</text>
    <text x={-330} y={140} fontFamily={FONT_TYPE} fontSize={30} fill="#4a3a2a">H.Q. 18th Army Group</text>
    <text x={-330} y={180} fontFamily={FONT_TYPE} fontSize={30} fill="#4a3a2a">North Africa</text>
    <circle cx={0} cy={30} r={36} fill="#a3201a" stroke="#6a1212" strokeWidth={5} />
    <text x={240} y={-150} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={34} fill="#b3261e" transform="rotate(8 240 -150)">PERSONAL</text>
  </Shadowed>
);
