import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Expr, OUT} from '../../lib/Character';
import {FONT_HAND, FONT_PRINT, FONT_STAMP} from '../../lib/fonts';
import {Glint, Glow} from '../../lib/fx';
import {camAt, clamp, mix, rand, ramp} from '../../lib/kit';
import {poseAt, wobble} from '../../lib/pose';
import {MailSack} from '../../lib/setsIdaho1914';
import {BRASS, BankerLamp1914, CozyKitchen, OfficeDC, PlankFloor, Table3, Tag1914} from '../../lib/winter1914/indoor';
import {Newspaper1914, Postmark3, RED, TypewriterBig} from '../../lib/winter1914/paper';
import {RailCar} from '../../lib/winter1914/outdoor';
import {Actor, Shot2D, reach, spring} from './common';
import {C, EV, S, TYPE_LINES} from './cues';
import {MayCoat} from './ShotsA';

/* =====================================================================
 * "Mailed May" v3 – inquadrature 21–24 (papers, ban, spell, special). Vedi lo storyboard in cues.ts.
 * ===================================================================== */

/* ---------------------------------------------------------------- 21 · ALTRI BAMBINI SPEDITI PER POSTA */
/* Tre prime pagine arrivano girando (stile cinegiornale) e si posano una sull'altra sul tavolo. Fatti veri dell'epoca:
 * il bimbo dell'Ohio spedito alla nonna nel 1913 (15 centesimi), la bambina di 6 anni spedita in Virginia nel 1915. */
const kidTag = <g transform="translate(40 -380) rotate(6)"><Tag1914 lines={['PARCEL POST', 'HANDLE', 'WITH CARE']} w={140} h={96} s={0.9} string={20} /></g>;
const IlloBaby: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={0} y={0} width={760} height={1000} fill="#cdbb92" />
    <Actor who="cousin1914" expr="happy" x={210} y={790} s={0.42} t={t} seed={3} look={0.8} pose={{armR: 40, elbowR: -60}} shadow={false} />
    <MailSack x={430} y={790} s={0.32} peek={<Actor who="boy1914" kid expr="excited" x={0} y={-155} s={1.2} t={t} seed={4} shadow={false} pose={{armL: 30, armR: 30, elbowL: 20, elbowR: 20}} />} />
    <g transform="translate(560 560) rotate(8)"><Tag1914 lines={['BABY', '15¢']} w={120} h={86} s={0.9} string={30} /></g>
  </g>
);
const IlloGirl: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={0} y={0} width={760} height={1000} fill="#cdbb92" />
    <RailCar x={470} y={800} t={0} s={0.36} kind="mail" />
    <Actor who="girl1914" kid expr="happy" x={210} y={790} s={0.55} t={t} seed={5} shadow={false} onBody={kidTag} look={0.4} />
  </g>
);
const IlloKids: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={0} y={0} width={760} height={1000} fill="#cdbb92" />
    <MailSack x={380} y={790} s={0.55} />
    {[[200, 'boy1914'], [380, 'may'], [560, 'girl1914']].map(([x, who], i) => (
      <Actor key={i} who={who as 'may'} kid expr={i === 1 ? 'excited' : 'happy'} x={x as number} y={800} s={0.48} t={t} seed={i + 7} shadow={false} onBody={kidTag} look={(i - 1) * -0.5} />
    ))}
  </g>
);
const PAPERS: {name: string; headline: [string, string]; sub: string; rot: number; dx: number; dy: number; tone: string; Illo: React.FC<{t: number}>}[] = [
  {name: 'THE DAILY CLARION', headline: ['BABY BOY', 'MAILED!'], sub: 'Ohio parents pay 15 cents postage', rot: -8, dx: -70, dy: -40, tone: '#efe4c8', Illo: IlloBaby},
  {name: 'MORNING GAZETTE', headline: ['GIRL, 6, SENT', 'BY PARCEL POST'], sub: 'Rides 720 miles in the mail car', rot: 7, dx: 60, dy: 0, tone: '#ece0c0', Illo: IlloGirl},
  {name: 'THE PRAIRIE TIMES', headline: ['MORE KIDS', 'IN THE MAILS!'], sub: 'Postmasters ask: is a child a parcel?', rot: -2, dx: 0, dy: 30, tone: '#f1e6cc', Illo: IlloKids},
];
const PC = {x: 540, y: 860, s: 0.95};
export const PapersScene: React.FC<{t: number}> = ({t}) => (
  <Shot2D
    id="papers"
    t={t}
    camFn={(tt) => camAt(tt, [[S.papers - 0.3, {x: 540, y: 960, z: 1.0}], [S.ban, {x: 540, y: 930, z: 1.1}, 'sine.inOut']])}
    bg="#2a1a10"
    hand={0.3}
    layers={[
      {
        depth: 0.9,
        node: (
          <g>
            <rect x={-600} y={-700} width={2400} height={3200} fill="#4a2c16" />
            {Array.from({length: 22}, (_, i) => <rect key={i} x={-600} y={-700 + i * 150} width={2400} height={150} fill={i % 2 ? '#4e2f18' : '#462914'} />)}
            <Glow id="ppG" x={540} y={760} r={1200} color="#ffcf7a" o={0.35} />
          </g>
        ),
      },
      {
        depth: 1,
        node: (
          <g>
            {PAPERS.map((p, i) => {
              const at = EV.papers[i];
              if (t < at) return null;
              const u = ramp(t, at, at + 0.38, 'power3.out');
              const sc = mix(0.08, 1, u) * (1 + 0.04 * wobble(t, at + 0.38, 1, 3, 9));
              const rot = p.rot + (1 - u) * 720;
              const cx = PC.x + p.dx * u;
              const cy = PC.y + p.dy * u;
              return (
                <g key={i} transform={`translate(${cx} ${cy}) rotate(${rot}) scale(${sc * PC.s})`}>
                  <rect x={-380 + 14} y={-500 + 18} width={760} height={1000} fill="#000" opacity={0.3} />
                  <g transform="translate(-380 -500)">
                    <Newspaper1914 id={`pp${i}`} name={p.name} headline={p.headline} sub={p.sub} tone={p.tone} illo={<p.Illo t={t} />} />
                  </g>
                </g>
              );
            })}
          </g>
        ),
      },
    ]}
  />
);

/* ---------------------------------------------------------------- 22 · WASHINGTON: IL FUNZIONARIO ABBASSA IL GIORNALE */
/* L'ufficio di notte a Washington: il funzionario legge il giornale con la storia di May (giornale davanti alla faccia,
 * le mani lo tengono dai bordi); lo abbassa, ci guarda; su "finally" il monocolo gli salta via e penzola dalla catenella,
 * poi si arrabbia (sbuffi di vapore). Strati: busto e testa → braccia → giornale → scrivania. */
const OF = {x: 600, y: 1650, s: 1.35};
const Monocle: React.FC<{t: number}> = ({t}) => {
  // nell'occhio (testa: centro 0,0, raggio 165) → su "finally" schizza via in alto a sinistra girando e cade fuori campo
  const u = t - EV.monocle;
  if (u > 0.9) return null;
  const x = u > 0 ? -56 - u * 420 : -56;
  const y = u > 0 ? 10 - u * 620 + u * u * 1500 : 10;
  const rot = u > 0 ? u * 900 : 0;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <circle cx={0} cy={0} r={40} fill="#dfe8f0" fillOpacity={0.35} stroke={BRASS} strokeWidth={8} />
      <path d="M -22 -18 Q -6 -30 12 -26" stroke="#ffffff" strokeWidth={5} fill="none" strokeLinecap="round" />
      {u <= 0 && <path d="M 0 40 Q -10 140 30 230" stroke={BRASS} strokeWidth={4} fill="none" />}
    </g>
  );
};
export const BanScene: React.FC<{t: number}> = ({t}) => {
  const low = ramp(t, EV.lower - 0.05, EV.lower + 0.3, 'back.out(1.3)');
  const pc = {x: OF.x, y: mix(840, 1330, low)};
  const pw = 760 * 0.6;
  const ph = 1000 * 0.6;
  const aL = reach(OF, -1, pc.x - pw / 2 + 14, pc.y, 1);
  const aR = reach(OF, 1, pc.x + pw / 2 - 14, pc.y, 1);
  const angry = t > EV.monocle + 0.35;
  const expr = t > EV.monocle ? (angry ? 'angry' : 'surprised') : 'annoyed';
  const shake = angry ? Math.sin(t * 50) * 3 : 0;
  const off = {who: 'postmaster1914' as const, expr: expr as Expr, ...OF, t, seed: 9, shadow: false, look: 0, lookY: 0.1, tilt: shake,
    pose: {armL: aL.arm, elbowL: aL.elbow, armR: aR.arm, elbowR: aR.elbow}, onHead: <Monocle t={t} />};
  return (
    <Shot2D
      id="ban"
      t={t}
      camFn={(tt) => camAt(tt, [[S.ban - 0.2, {x: 600, y: 960, z: 1.0}], [EV.monocle, {x: 600, y: 930, z: 1.08}, 'sine.inOut'], [S.spell + 0.2, {x: 600, y: 900, z: 1.18}, 'power2.out']])}
      bg="#1a2a22"
      hand={0.35}
      layers={[
        {depth: 0.7, node: <OfficeDC t={t} id="bnOff" />},
        {
          depth: 1,
          node: (
            <g>
              <Actor {...off} part="body" />
              <Actor {...off} part="arms" />
              <g transform={`translate(${pc.x - pw / 2} ${pc.y - ph / 2}) scale(0.6)`}>
                <rect x={12} y={16} width={760} height={1000} fill="#000" opacity={0.3} />
                <Newspaper1914 id="bnPaper" name="CAPITAL HERALD" headline={['GIRL MAILED', 'TO GRANDMA!']} sub="Idaho tot travels by parcel post for 53 cents"
                  illo={<g><rect x={0} y={0} width={760} height={1000} fill="#cdbb92" /><MailSack x={380} y={790} s={0.32} peek={<Actor who="may" kid expr="excited" x={0} y={-155} s={1.2} t={t} seed={1} shadow={false} onBody={<MayCoat tag={false} />} />} /></g>} />
              </g>
              {/* scrivania di mogano con la lampada verde e la targhetta */}
              <rect x={-200} y={1400} width={1600} height={700} fill="#5a2a18" stroke={OUT} strokeWidth={10} />
              <rect x={-200} y={1400} width={1600} height={40} fill="#7a3a22" stroke={OUT} strokeWidth={8} />
              <g transform="translate(860 1480)">
                <rect x={-170} y={-36} width={340} height={72} rx={8} fill={BRASS} stroke={OUT} strokeWidth={6} />
                <text x={0} y={12} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={30} fill="#3a2a10" letterSpacing={3}>POSTMASTER</text>
              </g>
              <BankerLamp1914 x={190} y={1404} id="bnLamp" s={1.1} />
              {/* sbuffi di rabbia */}
              {angry && [0, 1, 2, 3].map((i) => {
                const u = ((t - EV.monocle - 0.35) * 1.6 + i / 4) % 1;
                const sd = i % 2 ? 1 : -1;
                return <circle key={i} cx={OF.x + sd * (150 + u * 120)} cy={OF.y - 1.35 * 780 - u * 160} r={20 + u * 46} fill="#ffffff" opacity={0.7 * (1 - u)} />;
              })}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 23 · LA MACCHINA DA SCRIVERE: "NO MAILING HUMANS." */
/* Primo piano della macchina da scrivere dell'ufficio: il foglio nel rullo; le lettere si battono a tempo con le parole
 * (il martelletto colpisce a ogni lettera, il carrello scorre e torna a capo), "ding" a fine riga, timbro OFFICIAL. */
const LINES = TYPE_LINES.map((l, i) => ({...l, size: i === 0 ? 70 : 150}));
const TW = {x: 540, y: 1400};
export const SpellScene: React.FC<{t: number}> = ({t}) => {
  const counts = LINES.map((l) => Math.floor(clamp((t - l.a) / (l.b - l.a)) * l.text.length + (t >= l.b ? 0 : 0)));
  const typed = LINES.map((l, i) => ({text: l.text, n: t >= l.b ? l.text.length : counts[i], size: l.size, color: i === 3 ? RED : undefined}));
  // riga attiva e carrello (scorre poco: il testo resta leggibile), ritorno a capo veloce tra una riga e l'altra
  let active = 0;
  LINES.forEach((l, i) => {
    if (t >= l.a - 0.12) active = i;
  });
  const L = LINES[active];
  const cw = L.size * 0.6 + 6;
  const n = typed[active].n;
  const carriage = 0.35 * (370 - n * cw);
  // martelletto: colpisce per 0.05 s a ogni nuova lettera
  const strikeT = (() => {
    for (const l of LINES) {
      if (t < l.a || t > l.b + 0.06) continue;
      const step = (l.b - l.a) / l.text.length;
      const k = (t - l.a) / step;
      const fr = k - Math.floor(k);
      return fr < 0.35 ? 1 - fr / 0.35 : 0;
    }
    return 0;
  })();
  const keyDown = strikeT > 0.3 ? Math.floor(rand(Math.floor(t * 30))() * 38) : -1;
  const ding = t > EV.ding && t < EV.ding + 0.5;
  const stampP = clamp((t - EV.official) / 0.12);
  return (
    <Shot2D
      id="spell"
      t={t}
      camFn={(tt) => camAt(tt, [[S.spell - 0.2, {x: 540, y: 940, z: 0.98}], [EV.typeNo, {x: 540, y: 900, z: 1.04}, 'sine.inOut'], [S.special + 0.2, {x: 540, y: 880, z: 1.12}, 'sine.inOut']])}
      bg="#1a2a22"
      hand={0.3}
      layers={[
        {depth: 0.6, node: <OfficeDC t={t} id="spOff" />},
        {
          depth: 1,
          node: (
            <g>
              <rect x={-400} y={1500} width={1900} height={900} fill="#5a2a18" stroke={OUT} strokeWidth={10} />
              <Glow id="spLamp" x={180} y={700} r={900} color="#ffd890" o={0.3} />
              <g transform={`translate(${TW.x} ${TW.y})`}>
                <TypewriterBig lines={typed} strike={strikeT} carriage={carriage} keyDown={keyDown} />
                {/* timbro OFFICIAL sul foglio */}
                {stampP > 0 && (
                  <g transform={`translate(${carriage + 170} ${-1180 + 200}) rotate(-10) scale(${1 + (1 - stampP) * 1.2})`} opacity={0.3 + 0.7 * stampP}>
                    <rect x={-250} y={-70} width={500} height={140} rx={12} fill="none" stroke={RED} strokeWidth={14} />
                    <text x={0} y={22} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={70} fill={RED} letterSpacing={6}>OFFICIAL</text>
                    <text x={0} y={60} textAnchor="middle" fontFamily={FONT_STAMP} fontSize={24} fill={RED} letterSpacing={4}>POST OFFICE DEPT.</text>
                  </g>
                )}
              </g>
              {ding && (
                <g transform={`translate(${TW.x + 300} ${TW.y - 600}) scale(${spring(t, EV.ding, 0.3, 2.4)})`}>
                  <path d="M -80 -40 Q 0 -66 80 -40 Q 100 0 80 34 Q 30 44 6 40 L -14 66 L -12 38 Q -66 34 -80 26 Q -100 0 -80 -40 Z" fill="#fffaf0" stroke={OUT} strokeWidth={5} />
                  <text x={0} y={14} textAnchor="middle" fontFamily={FONT_HAND} fontSize={48} fill="#2a1d16">ding!</text>
                </g>
              )}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 24 · DALLA NONNA: "…INTO A SPECIAL DELIVERY" */
/* La cucina calda della nonna: May al tavolo coi biscotti (il tavolo copre il corpo), la nonna accanto le dà un bacio
 * sulla guancia; poi la camera arretra e la scena diventa un francobollo "SPECIAL DELIVERY · 10 CENTS" su una busta,
 * con l'annullo postale di Lewiston del 19 febbraio 1914. */
const KitchenMoment: React.FC<{t: number}> = ({t}) => {
  const kiss = ramp(t, EV.kiss - 0.25, EV.kiss + 0.05, 'power2.inOut') * (1 - ramp(t, EV.kiss + 0.55, EV.kiss + 0.85, 'power2.inOut'));
  const kissed = t > EV.kiss;
  const chew = t < EV.kiss - 0.3 ? Math.abs(Math.sin(t * 11)) * 0.5 : undefined;
  const gma = poseAt(t, [[S.special - 0.3, {armL: 30, armR: 30, elbowL: -90, elbowR: -90, lean: 0, tilt: 0}], [EV.kiss, {armL: 40, armR: 30, elbowL: -100, elbowR: -90}, 'io']]);
  return (
    <Shot2D
      id="special"
      t={t}
      camFn={(tt) => camAt(tt, [[S.special - 0.3, {x: 600, y: 980, z: 1.0}], [EV.kiss, {x: 640, y: 960, z: 1.08}, 'sine.inOut'], [EV.pullOut, {x: 640, y: 960, z: 1.1}]])}
      bg="#e8b860"
      hand={0.3}
      layers={[
        {depth: 0.7, node: <CozyKitchen t={t} id="spK" />},
        {
          depth: 1,
          node: (
            <g>
              <PlankFloor x={-700} y={1560} w={2600} h={900} tone={['#7a4a2a', '#6a3e22']} />
              <Actor who="grandma1914" expr={kissed ? 'dreamy' : 'happy'} x={910} y={1560} s={1.1} t={t} seed={7} pose={{...gma, lean: -6 * kiss, tilt: -8 * kiss}} look={-0.8} lookY={0.3} blush={0.4} />
              <Actor who="may" kid expr={kissed ? 'excited' : 'happy'} x={520} y={1500} s={1.25} t={t} seed={1} look={kissed ? 0.6 : 0} mouthOpen={chew} blush={kissed ? 0.9 : 0.4}
                pose={{armL: 30, armR: 30, elbowL: -70, elbowR: -70, tilt: kiss * 6}} hairSway={wobble(t, EV.kiss, 8, 2, 3)} onBody={<MayCoat ink={1} tag={false} />} />
              <Table3 x={620} top={1250} w={1300} cloth="#c94a3a" />
              {/* piatto di biscotti e tazza di latte */}
              <g transform="translate(560 1262)">
                <ellipse cx={0} cy={0} rx={150} ry={26} fill="#f4f1ea" stroke={OUT} strokeWidth={6} />
                {[-70, 0, 70, -35, 35].map((cx, i) => <circle key={i} cx={cx} cy={i < 3 ? -16 : -38} r={34} fill="#c98a3a" stroke={OUT} strokeWidth={5} />)}
                {[-70, 0, 70].map((cx) => [0, 1, 2].map((k) => <circle key={`${cx}${k}`} cx={cx - 12 + k * 12} cy={-20 + (k % 2) * 8} r={4} fill="#4a2a14" />))}
              </g>
              <g transform="translate(860 1262)">
                <path d="M -40 0 L -46 -110 L 46 -110 L 40 0 Z" fill="#fffaf0" stroke={OUT} strokeWidth={6} />
                <path d="M 46 -90 Q 86 -70 46 -40" stroke={OUT} strokeWidth={8} fill="none" />
              </g>
              {/* cuori del bacio */}
              {kissed && [0, 1, 2].map((i) => {
                const u = clamp((t - EV.kiss - i * 0.15) / 1.0);
                if (u <= 0 || u >= 1) return null;
                return (
                  <g key={i} transform={`translate(${700 + (i - 1) * 90 + Math.sin(u * 6 + i) * 18} ${700 - u * 320}) scale(${0.55 + u * 0.5})`} opacity={1 - u}>
                    <path d="M 0 22 C -44 -8 -32 -52 0 -30 C 32 -52 44 -8 0 22 Z" fill="#e2504a" stroke={OUT} strokeWidth={5} />
                  </g>
                );
              })}
            </g>
          ),
        },
      ]}
    />
  );
};

/** Bordo dentellato bianco del francobollo attorno a una finestra (w × h) centrata in (0,0). */
const StampEdge: React.FC<{w: number; h: number; m: number; bg: string}> = ({w, h, m, bg}) => {
  const W = w + m * 2;
  const H = h + m * 2;
  const r = m * 0.28;
  const nx = Math.round(W / (r * 3));
  const ny = Math.round(H / (r * 3));
  return (
    <g>
      <rect x={-W / 2 + 10} y={-H / 2 + 14} width={W} height={H} fill="#000" opacity={0.25} />
      <path d={`M ${-W / 2} ${-H / 2} H ${W / 2} V ${H / 2} H ${-W / 2} Z M ${-w / 2} ${-h / 2} V ${h / 2} H ${w / 2} V ${-h / 2} Z`} fill="#fbf6e8" fillRule="evenodd" />
      {Array.from({length: nx + 1}, (_, i) => [-1, 1].map((sd) => <circle key={`x${i}${sd}`} cx={-W / 2 + (i * W) / nx} cy={(sd * H) / 2} r={r} fill={bg} />))}
      {Array.from({length: ny + 1}, (_, i) => [-1, 1].map((sd) => <circle key={`y${i}${sd}`} cx={(sd * W) / 2} cy={-H / 2 + (i * H) / ny} r={r} fill={bg} />))}
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="none" stroke={OUT} strokeWidth={4} />
    </g>
  );
};

const ENV = '#e6d3a8';
export const SpecialScene: React.FC<{t: number}> = ({t}) => {
  const k = ramp(t, EV.pullOut, EV.stampFrame, 'power2.inOut');
  const sc = mix(1, 0.5, k);
  const cx = 540;
  const cy = mix(960, 715, k);
  const win = {w: mix(1080, 540, k), h: mix(1920, 680, k)};
  const left = cx - win.w / 2;
  const top = cy - win.h / 2;
  const m = 48 * k;
  const cancel = clamp((t - EV.cancel) / 0.14);
  const label = clamp((t - EV.stampFrame + 0.15) / 0.3);
  return (
    <AbsoluteFill style={{background: ENV}}>
      {/* la busta: carta, righe dell'indirizzo, altri francobolli piccoli */}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}} opacity={k}>
        <rect x={0} y={0} width={1080} height={1920} fill={ENV} />
        <path d="M 0 0 L 540 520 L 1080 0" stroke="#cdb888" strokeWidth={6} fill="none" opacity={0.6} />
        <text x={150} y={1420} fontFamily={FONT_HAND} fontSize={76} fill="#2a2a5a">Grandma &amp; Grandpa</text>
        <text x={210} y={1510} fontFamily={FONT_HAND} fontSize={66} fill="#2a2a5a">Lewiston, Idaho</text>
        <path d="M 150 1440 L 900 1440 M 210 1530 L 880 1530" stroke="#2a2a5a" strokeWidth={3} opacity={0.4} />
      </svg>
      <div style={{position: 'absolute', left, top, width: win.w, height: win.h, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: '0 0', transform: `translate(${cx - 540 * sc - left}px, ${cy - 960 * sc - top}px) scale(${sc})`}}>
          <KitchenMoment t={t} />
        </div>
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {k > 0.01 && (
          <g transform={`translate(${cx} ${cy})`}>
            <StampEdge w={win.w} h={win.h} m={m} bg={ENV} />
            <g opacity={label}>
              <rect x={-win.w / 2} y={-win.h / 2} width={win.w} height={86} fill="#1f3a6a" opacity={0.92} />
              <text x={0} y={-win.h / 2 + 60} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={44} fill="#fbf6e8" letterSpacing={5}>SPECIAL DELIVERY</text>
              <rect x={-win.w / 2} y={win.h / 2 - 80} width={win.w} height={80} fill="#1f3a6a" opacity={0.92} />
              <text x={-win.w / 2 + 30} y={win.h / 2 - 24} fontFamily={FONT_PRINT} fontSize={40} fill="#fbf6e8" letterSpacing={3}>U.S. POSTAGE</text>
              <text x={win.w / 2 - 30} y={win.h / 2 - 22} textAnchor="end" fontFamily={FONT_PRINT} fontSize={50} fill="#fbf6e8">10¢</text>
            </g>
          </g>
        )}
        {cancel > 0 && (
          <g transform={`translate(${cx + 170} ${cy - 210}) rotate(-14) scale(0.8)`}>
            <Postmark3 p={cancel} city="LEWISTON · IDA." date="FEB 19" year="1914" color="#1d2a5a" />
          </g>
        )}
        {cancel > 0.9 && <Glint x={cx - 200} y={cy - 300} t={t} at={EV.cancel + 0.1} d={0.5} s={1.1} />}
      </svg>
    </AbsoluteFill>
  );
};
