import React from 'react';
import {Character, OUT} from '../../lib/Character';
import {FONT_HAND, FONT_PRINT, FONT_STAMP, FONT_STENCIL, FONT_TYPE} from '../../lib/fonts';
import {camAt, clamp, mix, ramp, rand} from '../../lib/kit';
import {
  Canister, Clock, CoastTown, Coffin, Cypress, FloatingBody, Gravestone, HangLamp, LAMP, MapArrow, OfficeWall, Paint, PlankFloor, Rowboat, Sky, Stamp, Submarine, TearCalendar,
  TileWall, Van, WarMap, Waves, WhiteWall, mxy,
} from '../../lib/propsWW2';
import {DustPuff, HandText, SheetBody, ThoughtBubble} from './bits';
import {C, S} from './cues';
import {P, W16, popIn, talk} from './kit16';
import {NameTagWorld} from './Part1';
import {DeskTop} from './sets';

/* =====================================================================
 * PARTE 3 (3:42–5:00): il contenitore col ghiaccio secco, l'etichetta, il furgone nella notte, HMS Seraph,
 * il periscopio su Huelva, il salmo, il mare, il pescatore, l'autopsia interrotta per il pranzo, il funerale.
 * ===================================================================== */

/* ---------------------------------------------------------------- 50 · "THE BODY WAS PACKED INTO A STEEL CANISTER FILLED WITH DRY ICE…" */
const Workshop: React.FC<{t: number}> = ({t}) => (
  <g>
    <OfficeWall x={-900} y={-400} w={3700} h={1160} panelH={260} tone="grey" seed={11} />
    {/* pannello degli attrezzi */}
    <rect x={180} y={60} width={520} height={420} fill="#8a6a44" stroke={OUT} strokeWidth={6} />
    {Array.from({length: 48}, (_, i) => <circle key={i} cx={210 + (i % 12) * 40} cy={90 + Math.floor(i / 12) * 100} r={4} fill="#5a4024" />)}
    <path d="M 260 120 L 260 300 M 230 120 L 290 120" stroke="#9aa4aa" strokeWidth={16} strokeLinecap="round" />
    <path d="M 380 140 L 380 320 M 350 320 L 410 320" stroke="#9aa4aa" strokeWidth={14} strokeLinecap="round" />
    <circle cx={520} cy={200} r={60} fill="none" stroke="#c9a24a" strokeWidth={14} />
    <path d="M 620 120 L 640 330" stroke="#5a3a24" strokeWidth={20} strokeLinecap="round" />
    {/* lavagna */}
    <rect x={1260} y={60} width={560} height={440} fill="#1f2a24" stroke="#6e4a2e" strokeWidth={18} />
    <HandText x={1300} y={160} text="DRY ICE" p={ramp(t, C.dryIce - 0.1, C.dryIce + 0.4)} size={70} color="#f4f1ea" anchor="start" />
    <HandText x={1300} y={260} text="−78 °C" p={ramp(t, C.cold - 0.1, C.cold + 0.4)} size={70} color="#9fd0e6" anchor="start" />
    <HandText x={1300} y={370} text="air → OUT" p={ramp(t, C.pushedAir - 0.1, C.pushedAir + 0.4)} size={70} color="#ffd27a" anchor="start" />
    <Paint x={-900} y={-400} w={3700} h={1160} o={0.3} />
  </g>
);

export const Canister50: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.canister, {x: 960, y: 560, z: 1.0, r: -1}],
    [C.dryIce, {x: 1020, y: 560, z: 1.18, r: 1}, 'power2.inOut'],
    [C.pushedAir, {x: 1150, y: 440, z: 1.3, r: 0}, 'power2.inOut'],
    [S.label, {x: 1160, y: 430, z: 1.36, r: 1}],
  ]);
  const drop = ramp(t, C.canister0 - 0.35, C.canister0 + 0.05, 'power2.in');
  const land = t > C.canister0 + 0.05 ? Math.exp(-(t - C.canister0 - 0.05) * 9) * Math.sin((t - C.canister0) * 40) * 8 : 0;
  const cut = ramp(t, C.dryIce - 0.1, C.dryIce + 0.5);
  const air = ramp(t, C.pushedAir - 0.1, C.pushedAir + 0.9);
  return (
    <W16
      id="canister"
      cam={cam}
      bg="#141210"
      layers={[
        {depth: 0.82, node: <Workshop t={t} />},
        {depth: 0.9, node: <PlankFloor x={-900} y={760} w={3700} h={700} tone={['#4a4842', '#33322e']} />},
        {depth: 0.95, node: <HangLamp x={960} y={-40} cord={400} floorY={1060} spread={1000} t={t} id="canlamp" />},
        {
          depth: 1,
          node: (
            <g>
              <P who="cholmondeley" x={460} y={1080} s={0.82} t={t} expr={cut > 0.5 ? 'excited' : 'neutral'} look={0.8} lookY={-0.2} seed={6} />
              <P who="montagu" x={1560} y={1080} s={0.8} t={t} expr={air > 0.3 ? 'sly' : 'neutral'} look={-0.8} lookY={-0.2} seed={2} />
              <g transform={`translate(0 ${(1 - drop) * -900 + land})`}>
                <Canister x={960} y={1040} s={1.0} t={t} label={0} cut={cut} fog={cut * 0.6} />
              </g>
              {/* l'aria spinta fuori dall'alto */}
              {air > 0 &&
                [0, 1, 2].map((i) => {
                  const k = clamp(air * 1.3 - i * 0.15, 0, 1);
                  return (
                    <g key={i} opacity={1 - k} transform={`translate(${960 + (i - 1) * 70} ${280 - k * 260})`}>
                      <path d="M 0 40 L 0 -20 M -18 0 L 0 -26 L 18 0" stroke="#ffd27a" strokeWidth={10} fill="none" strokeLinecap="round" />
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

/* ---------------------------------------------------------------- 51 · "THE LABEL ON THE OUTSIDE SAID: 'HANDLE WITH CARE. OPTICAL INSTRUMENTS.'" */
export const Label51: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.label, {x: 960, y: 420, z: 1.25, r: -2}],
    [C.handle, {x: 960, y: 470, z: 1.15, r: 0}, 'power2.out'],
    [C.optical, {x: 960, y: 640, z: 1.15, r: 1}, 'power2.inOut'],
    [S.van, {x: 960, y: 640, z: 1.22, r: 2}],
  ]);
  const word = (txt: string, a: number, b: number, y: number, size: number, color: string) => {
    const n = Math.floor(txt.length * ramp(t, a, b, 'none'));
    return (
      <text x={960} y={y} textAnchor="middle" fontFamily={FONT_STENCIL} fontWeight={700} fontSize={size} fill={color} letterSpacing={10}>
        {txt.slice(0, n)}
      </text>
    );
  };
  const h0 = C.labelSaid + 0.45;
  const sprayX = t < C.optical - 0.25 ? mix(560, 1360, ramp(t, h0, C.handle + 0.5)) : mix(460, 1460, ramp(t, C.optical - 0.25, C.optical + 0.6));
  const sprayY = t < C.optical - 0.15 ? 420 : 680;
  const spraying = (t > h0 && t < C.handle + 0.55) || (t > C.optical - 0.25 && t < C.optical + 0.65);
  return (
    <W16
      id="label"
      cam={cam}
      bg="#2a2e30"
      layers={[
        {
          depth: 1,
          node: (
            <g>
              <defs>
                <linearGradient id="lblsteel" x1="0" x2="1">
                  <stop offset="0%" stopColor="#4a555a" />
                  <stop offset="40%" stopColor="#b9c4c8" />
                  <stop offset="60%" stopColor="#9aa6ab" />
                  <stop offset="100%" stopColor="#40494d" />
                </linearGradient>
              </defs>
              <rect x={-400} y={-400} width={2720} height={1900} fill="url(#lblsteel)" />
              {[-200, 1180].map((y) => <rect key={y} x={-400} y={y} width={2720} height={60} fill="#7d8a90" stroke={OUT} strokeWidth={6} />)}
              {Array.from({length: 30}, (_, i) => <circle key={i} cx={-300 + i * 100} cy={-170} r={9} fill="#5d6a70" stroke={OUT} strokeWidth={3} />)}
              <rect x={300} y={240} width={1320} height={560} fill="#d9c79c" stroke={OUT} strokeWidth={6} opacity={0.95} />
              {word('HANDLE WITH CARE', C.labelSaid + 0.45, C.handle + 0.5, 470, 120, '#2a2420')}
              {word('OPTICAL INSTRUMENTS', C.optical - 0.25, C.optical + 0.6, 700, 100, '#b3261e')}
              {spraying && (
                <g transform={`translate(${sprayX} ${sprayY - 260})`}>
                  <rect x={-40} y={-140} width={80} height={180} rx={14} fill="#b3261e" stroke={OUT} strokeWidth={6} />
                  <rect x={-14} y={-170} width={28} height={30} fill="#2a2420" />
                  {Array.from({length: 16}, (_, i) => {
                    const r = rand(Math.floor(t * 30) * 7 + i)();
                    const r2 = rand(Math.floor(t * 30) * 13 + i)();
                    return <circle key={i} cx={(r - 0.5) * 120} cy={80 + r2 * 160} r={3 + r * 6} fill="#2a2420" opacity={0.3} />;
                  })}
                </g>
              )}
              <Paint x={-400} y={-400} w={2720} h={1900} o={0.3} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 52 · "THEN AN MI5 DRIVER TOOK IT THROUGH THE NIGHT…" */
export const Van52: React.FC<{t: number}> = ({t}) => {
  const dt = t - S.van;
  const cam = camAt(t, [
    [S.van, {x: 960, y: 560, z: 1.25, r: -2}],
    [S.route, {x: 1020, y: 600, z: 1.05, r: 1}, 'sine.inOut'],
  ]);
  const bump = Math.sin(t * 18) * 3 + Math.sin(t * 7.3) * 2;
  const r = rand(14);
  const trees = Array.from({length: 10}, (_, i) => ({x: i * 520 + r() * 100, h: 300 + r() * 220}));
  return (
    <W16
      id="van"
      cam={cam}
      bg="#06080f"
      layers={[
        {depth: 0.3, node: <Sky x={-600} y={-500} w={3100} h={1400} top="#04060c" bottom="#1a2440" stars={70} moon={{x: 1500, y: 140}} id="vansky" />},
        {
          depth: 0.5,
          node: (
            <g transform={`translate(${-((dt * 120) % 1600)} 0)`}>
              {[0, 1600, 3200].map((x) => (
                <path key={x} d={`M ${x - 600} 760 Q ${x - 200} 520 ${x + 200} 640 Q ${x + 600} 500 ${x + 1000} 700 L ${x + 1000} 900 L ${x - 600} 900 Z`} fill="#0d1424" />
              ))}
            </g>
          ),
        },
        {
          depth: 0.8,
          node: (
            <g transform={`translate(${-((dt * 900) % 5200)} 0)`}>
              {[0, 5200].map((off) =>
                trees.map((tr, i) => (
                  <g key={`${off}-${i}`}>
                    <path d={`M ${off + tr.x} 790 L ${off + tr.x - 70} 790 L ${off + tr.x} ${790 - tr.h} L ${off + tr.x + 70} 790 Z`} fill="#0a1018" />
                    {i % 3 === 0 && <rect x={off + tr.x + 220} y={420} width={16} height={380} fill="#140e0a" />}
                  </g>
                )),
              )}
            </g>
          ),
        },
        {
          depth: 0.95,
          node: (
            <g>
              <rect x={-600} y={790} width={3100} height={600} fill="#1c1e22" />
              <g transform={`translate(${-((dt * 1500) % 400)} 0)`}>
                {Array.from({length: 12}, (_, i) => <rect key={i} x={-600 + i * 400} y={900} width={200} height={14} fill="#c9c2a0" opacity={0.5} />)}
              </g>
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g transform={`translate(0 ${bump})`}>
              <Van
                x={900}
                y={880}
                s={1.05}
                wheel={dt * 900}
                lights={1}
                driver={
                  <g transform="scale(0.32) translate(0 450)">
                    <Character who="driver" expr="sly" look={0.8} />
                  </g>
                }
              />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 53 · "…ABOUT FOUR HUNDRED MILES NORTH, TO SCOTLAND, IN A PLAIN OLD VAN." */
export const Route53: React.FC<{t: number}> = ({t}) => {
  const MS = 5.2;
  const ox = 0;
  const oy = 0;
  const [lx, ly] = mxy(-0.12, 51.5);
  const [gx, gy] = mxy(-4.9, 56.0);
  const mid = mxy(-2.4, 54.0);
  const pts: [number, number][] = [[lx, ly], [mxy(-1.2, 52.8)[0], mxy(-1.2, 52.8)[1]], mid, [mxy(-3.4, 55.2)[0], mxy(-3.4, 55.2)[1]], [gx, gy]];
  const p = ramp(t, C.miles - 0.2, C.scotland + 0.4, 'power1.inOut');
  const cam = camAt(t, [
    [S.route, {x: ox + lx * MS, y: oy + ly * MS - 100, z: 1.3, r: -2}],
    [C.scotland + 0.3, {x: ox + mid[0] * MS, y: oy + mid[1] * MS - 60, z: 0.95, r: 1}, 'power2.inOut'],
    [S.dock, {x: ox + gx * MS, y: oy + gy * MS, z: 1.15, r: 2}, 'power2.in'],
  ]);
  // furgoncino lungo il percorso
  const segs = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
  let left = segs.reduce((a, b) => a + b, 0) * p;
  let pos = pts[0];
  for (let i = 0; i < segs.length; i++) {
    if (left <= segs[i]) {
      const k = left / segs[i];
      pos = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k];
      break;
    }
    left -= segs[i];
    pos = pts[i + 1];
  }
  return (
    <DeskTop t={t} cam={cam} id="route" tone="wood" w={5200} h={4000} lamp={{x: (lx + gx) * 0.5 * MS, y: (ly + gy) * 0.5 * MS}}>
      <g transform={`translate(${ox} ${oy}) scale(${MS})`}>
        <WarMap id="routemap" labels={false} marks={[{lon: -0.12, lat: 51.5, label: 'LONDON'}, {lon: -4.9, lat: 56.0, label: 'HOLY LOCH', p: ramp(t, C.scotland - 0.1, C.scotland + 0.3)}]} />
        <MapArrow pts={pts} p={p} color="#b3261e" w={2.2} dash />
        <text x={mid[0] + 14} y={mid[1] + 4} fontFamily={FONT_HAND} fontSize={18} fill="#b3261e" opacity={ramp(t, C.miles, C.miles + 0.4)} transform={`rotate(-20 ${mid[0]} ${mid[1]})`}>400 miles</text>
        <text x={mxy(-4.5, 57.2)[0]} y={mxy(-4.5, 57.2)[1]} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={9} fill="#5a4220" letterSpacing={2}>SCOTLAND</text>
        <text x={mxy(-1.5, 52.4)[0]} y={mxy(-1.5, 52.4)[1]} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={9} fill="#5a4220" letterSpacing={2}>ENGLAND</text>
        <g transform={`translate(${pos[0]} ${pos[1] - 4}) scale(0.022)`}>
          <Van x={0} y={0} lights={0} />
        </g>
      </g>
    </DeskTop>
  );
};

/* ---------------------------------------------------------------- MOLO NOTTURNO (Holy Loch) con il sottomarino */
const Gantry: React.FC<{x: number; y: number; hook: number; load?: React.ReactNode}> = ({x, y, hook, load}) => (
  <g>
    <path d={`M ${x} ${y} L ${x} ${y - 900} L ${x + 620} ${y - 900}`} stroke="#2a2420" strokeWidth={30} fill="none" strokeLinejoin="round" />
    {Array.from({length: 8}, (_, i) => <line key={i} x1={x - 14} y1={y - i * 110} x2={x + 14} y2={y - i * 110 - 110} stroke="#3a342c" strokeWidth={8} />)}
    <path d={`M ${x} ${y - 760} L ${x + 300} ${y - 900}`} stroke="#2a2420" strokeWidth={14} />
    <line x1={x + 560} y1={y - 900} x2={x + 560} y2={y - 900 + hook} stroke="#9aa4aa" strokeWidth={6} />
    <g transform={`translate(${x + 560} ${y - 900 + hook})`}>{load}</g>
  </g>
);

const Harbour: React.FC<{t: number; children?: React.ReactNode; hook?: number; load?: React.ReactNode; id: string}> = ({t, children, hook = 300, load, id}) => (
  <g>
    <Sky x={-900} y={-500} w={3700} h={1400} top="#04060c" bottom="#1d2844" stars={60} moon={{x: 1650, y: 120}} id={id} />
    <path d="M -900 560 Q -300 380 300 500 Q 900 360 1500 480 Q 2100 380 2800 520 L 2800 640 L -900 640 Z" fill="#0b111e" />
    <rect x={-900} y={620} width={3700} height={800} fill="#14203a" />
    {Array.from({length: 22}, (_, i) => <path key={i} d={`M ${-900 + i * 180 + Math.sin(t + i) * 20} ${700 + (i % 4) * 60} q 40 -10 80 0`} stroke="#4a6a8a" strokeWidth={4} fill="none" opacity={0.6} />)}
    {children}
    <Gantry x={330} y={1000} hook={hook} load={load} />
  </g>
);

/* ---------------------------------------------------------------- 54 · "THERE, THE CANISTER WAS LOADED ONTO A BRITISH SUBMARINE, HMS SERAPH." */
export const Dock54: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.dock, {x: 900, y: 520, z: 1.0, r: -1}],
    [C.seraph, {x: 980, y: 560, z: 1.1, r: 1}, 'sine.inOut'],
    [S.weather, {x: 1000, y: 570, z: 1.15, r: 1}],
  ]);
  const lower = ramp(t, C.loaded - 0.3, C.submarine0 + 0.5, 'power2.inOut');
  return (
    <W16
      id="dock"
      cam={cam}
      bg="#06080f"
      layers={[
        {
          depth: 0.9,
          node: (
            <Harbour t={t} id="docksky" hook={mix(20, 262, lower)} load={<g transform="scale(0.42) translate(0 760)"><Canister x={0} y={0} t={t} label={1} /></g>}>
              <g transform={`translate(1050 ${730 + Math.sin(t * 1.1) * 4})`}>
                <Submarine x={0} y={0} s={0.85} />
              </g>
            </Harbour>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <rect x={-600} y={1000} width={1100} height={400} fill="#3a2a1e" stroke={OUT} strokeWidth={8} />
              {Array.from({length: 8}, (_, i) => <line key={i} x1={-600 + i * 140} x2={-600 + i * 140} y1={1000} y2={1400} stroke="#2a1a10" strokeWidth={6} />)}
              <g transform="translate(60 1000)">
                <rect x={-10} y={-340} width={20} height={340} fill="#2a1a10" />
                <rect x={-210} y={-420} width={420} height={140} rx={10} fill="#1f2a24" stroke="#6e4a2e" strokeWidth={14} />
                <text x={0} y={-366} textAnchor="middle" fontFamily={FONT_STENCIL} fontWeight={700} fontSize={50} fill="#f4f1ea" letterSpacing={6} opacity={ramp(t, C.seraph - 0.3, C.seraph)}>H.M.S. SERAPH</text>
                <text x={0} y={-310} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={28} fill="#c9c2a0">HOLY LOCH · SCOTLAND</text>
              </g>
              <P who="sailor" x={1300} y={720} s={0.42} t={t} expr="neutral" look={-0.6} lookY={-0.6} shadow={false} seed={3} />
              <P who="sailor" x={1420} y={720} s={0.42} t={t} expr="surprised" look={-0.8} lookY={-0.6} shadow={false} seed={5} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 55 · "THE CREW WAS TOLD IT HELD A TOP SECRET WEATHER DEVICE." */
const WeatherGizmo: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={-120} y={-40} width={240} height={140} rx={16} fill="#9aa6ab" stroke={OUT} strokeWidth={6} />
    {[-60, 0, 60].map((x, i) => (
      <g key={x} transform={`translate(${x} 20)`}>
        <circle r={24} fill="#f4f1ea" stroke={OUT} strokeWidth={4} />
        <line x1={0} y1={0} x2={Math.cos(t * (2 + i) + i) * 18} y2={Math.sin(t * (2 + i) + i) * 18} stroke="#b3261e" strokeWidth={4} />
      </g>
    ))}
    <line x1={0} y1={-40} x2={0} y2={-120} stroke={OUT} strokeWidth={6} />
    {[0, 1, 2].map((i) => <ellipse key={i} cx={0} cy={-120} rx={30 + i * 22} ry={10 + i * 4} fill="none" stroke="#3a6a9a" strokeWidth={4} transform={`rotate(${t * 200 + i * 60} 0 -120)`} />)}
    <g transform={`translate(${90 + Math.sin(t * 2) * 10} -150)`}>
      <ellipse cx={0} cy={0} rx={70} ry={40} fill="#c9d3d6" stroke={OUT} strokeWidth={5} />
      {[-30, 0, 30].map((x) => <line key={x} x1={x} y1={40} x2={x - 10} y2={70 + ((t * 120 + x) % 30)} stroke="#3a6a9a" strokeWidth={5} strokeLinecap="round" />)}
    </g>
    <path d="M -130 -150 L -100 -110 L -122 -110 L -92 -60" stroke="#ffcf4a" strokeWidth={8} fill="none" strokeLinejoin="round" />
  </g>
);

export const Weather55: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.weather, {x: 960, y: 520, z: 1.1, r: 1}],
    [C.weather, {x: 1060, y: 440, z: 1.2, r: -1}, 'power2.inOut'],
    [S.sea3d, {x: 1070, y: 430, z: 1.25, r: -1}],
  ]);
  const bub = ramp(t, C.weather - 0.3, C.weather + 0.25);
  return (
    <W16
      id="weather"
      cam={cam}
      bg="#06080f"
      layers={[
        {depth: 0.6, node: <Sky x={-900} y={-500} w={3700} h={1400} top="#04060c" bottom="#1d2844" stars={60} moon={{x: 300, y: 120}} id="wsky" />},
        {
          depth: 0.9,
          node: (
            <g>
              <rect x={-900} y={760} width={3700} height={700} fill="#14203a" />
              <path d="M -900 820 L 2800 820 L 2800 1100 L -900 1100 Z" fill="#3a434a" stroke={OUT} strokeWidth={8} />
              <path d="M 1300 820 L 1330 520 L 1700 520 L 1740 820 Z" fill="#3a434a" stroke={OUT} strokeWidth={8} />
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g>
              <P who="sailor" x={560} y={1020} s={0.86} t={t} expr={bub > 0.5 ? 'surprised' : 'sly'} look={0.7} mouthOpen={talk(t, S.weather + 0.1, C.weather - 0.2, 1.3)} seed={3} />
              <P who="sailor" x={900} y={1020} s={0.84} t={t} expr={bub > 0.5 ? 'excited' : 'neutral'} look={-0.7} seed={5} tilt={-6} />
              <g transform={`translate(1230 ${1020})`}>
                <g transform="scale(0.5) translate(0 0)">
                  <Canister x={0} y={0} t={t} label={1} />
                </g>
              </g>
              <ThoughtBubble x={1180} y={300} r={230} p={bub} from={{x: 760, y: 470}}>
                <g transform="scale(0.85) translate(0 40)">
                  <WeatherGizmo t={t} />
                </g>
              </ThoughtBubble>
              <P who="jewell" x={1560} y={1020} s={0.82} t={t} expr="sly" look={-0.9} seed={7} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 56 · PERISCOPIO: "…A SPANISH TOWN CALLED HUELVA." */
export const Periscope56: React.FC<{t: number}> = ({t}) => {
  const pan = ramp(t, S.huelvaView, S.deck, 'sine.inOut');
  const cam = {x: mix(820, 1100, pan), y: 560, z: 1.0 + pan * 0.15, r: Math.sin(t * 1.2) * 1.2};
  return (
    <div style={{position: 'absolute', inset: 0, background: '#000'}}>
      <div style={{position: 'absolute', inset: 0, clipPath: 'circle(470px at 960px 540px)'}}>
        <W16
          id="peri"
          cam={cam}
          bg="#1a2440"
          layers={[
            {depth: 0.4, node: <Sky x={-900} y={-500} w={3700} h={1100} top="#121a36" bottom="#c9839a" stars={20} id="perisky" />},
            {
              depth: 0.7,
              node: (
                <g>
                  <path d="M -900 600 Q 0 560 960 580 Q 1800 560 2800 600 L 2800 700 L -900 700 Z" fill="#2a2a3e" />
                  <CoastTown x={300} y={612} w={1300} s={0.7} night={0.8} seed={9} />
                  <g transform="translate(1700 612)">
                    <path d="M -20 0 L -12 -170 L 12 -170 L 20 0 Z" fill="#e9e4da" stroke={OUT} strokeWidth={4} />
                    <rect x={-16} y={-200} width={32} height={30} fill="#ffe7a8" />
                    <path d={`M 0 -186 L ${-600 * Math.cos(t * 1.4)} ${-186 - 60} L ${-600 * Math.cos(t * 1.4)} ${-186 + 60} Z`} fill="#fff3c4" opacity={0.18} />
                  </g>
                  <g transform="translate(980 500)">
                    <text x={0} y={0} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={64} fill="#ffe7a8" letterSpacing={10} opacity={ramp(t, C.huelva0, C.huelva0 + 0.4)}>HUELVA</text>
                  </g>
                </g>
              ),
            },
            {depth: 1, node: <Waves x={-900} y={700} w={3700} t={t} color="#26355a" amp={16} />},
          ]}
        />
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
          <path d="M 490 540 L 1430 540 M 960 70 L 960 1010" stroke="#0a0a0a" strokeWidth={3} opacity={0.8} />
          {Array.from({length: 13}, (_, i) => <line key={i} x1={600 + i * 60} x2={600 + i * 60} y1={528} y2={552} stroke="#0a0a0a" strokeWidth={3} />)}
          <circle cx={960} cy={540} r={470} fill="none" stroke="#000" strokeWidth={12} />
        </svg>
      </div>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <defs>
          <radialGradient id="perivig">
            <stop offset="80%" stopColor="#000" stopOpacity={0} />
            <stop offset="100%" stopColor="#000" stopOpacity={0.8} />
          </radialGradient>
        </defs>
        <circle cx={960} cy={540} r={470} fill="url(#perivig)" />
      </svg>
    </div>
  );
};

/* ---------------------------------------------------------------- PONTE DEL SOTTOMARINO (prima dell'alba) */
const DeckSet: React.FC<{t: number; id: string; children?: React.ReactNode; dawn?: number}> = ({t, id, children, dawn = 0}) => (
  <g>
    <Sky x={-900} y={-500} w={3700} h={1400} top={dawn > 0.5 ? '#1a2244' : '#070a16'} bottom={dawn > 0.5 ? '#a86a7a' : '#2a2a4a'} stars={dawn > 0.5 ? 20 : 70} id={id} />
    <rect x={-900} y={560} width={3700} height={900} fill="#16203a" />
    <path d="M -900 640 L 2800 640" stroke="#4a6a8a" strokeWidth={4} opacity={0.5} />
    {/* torretta */}
    <path d="M 1180 780 L 1220 260 L 1760 260 L 1820 780 Z" fill="#323a40" stroke={OUT} strokeWidth={9} strokeLinejoin="round" />
    <rect x={1250} y={220} width={480} height={50} rx={10} fill="#2a3036" stroke={OUT} strokeWidth={7} />
    <line x1={1500} y1={220} x2={1500} y2={-80} stroke={OUT} strokeWidth={18} />
    {/* ponte */}
    <path d="M -900 780 L 2800 780 L 2800 860 L -900 860 Z" fill="#3a434a" stroke={OUT} strokeWidth={8} />
    {Array.from({length: 30}, (_, i) => <line key={i} x1={-900 + i * 130} x2={-900 + i * 130} y1={782} y2={858} stroke="#2a3136" strokeWidth={4} />)}
    {/* boccaporto */}
    <ellipse cx={420} cy={790} rx={90} ry={24} fill="#141414" stroke={OUT} strokeWidth={6} />
    <Waves x={-900} y={860} w={3700} t={t} color="#1d2a48" amp={12} />
    {children}
  </g>
);

/** Orologio da tasca con l'ora (4:15). */
const PocketWatch: React.FC<{x: number; y: number; s?: number; p: number}> = ({x, y, s = 1, p}) =>
  p <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s * ramp(p, 0, 1, 'back.out(2)')})`}>
      <path d="M 0 -150 Q 30 -200 70 -230" stroke="#d4b45a" strokeWidth={6} fill="none" />
      <circle cx={0} cy={-150} r={14} fill="#d4b45a" stroke={OUT} strokeWidth={4} />
      <Clock x={0} y={0} r={120} h={4} m={15} face="#f4ecd8" />
    </g>
  );

/* ---------------------------------------------------------------- 57 · "AT 4:15 IN THE MORNING, THE CAPTAIN SENT THE CREW BELOW. ONLY THE OFFICERS STAYED ON DECK." */
export const Deck57: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.deck, {x: 760, y: 540, z: 1.25, r: -1}],
    [C.crewBelow, {x: 760, y: 560, z: 1.0, r: 0}, 'power2.inOut'],
    [C.onlyOfficers, {x: 900, y: 540, z: 1.1, r: 1}, 'sine.inOut'],
    [S.psalm, {x: 920, y: 520, z: 1.18, r: 1}],
  ]);
  const watch = ramp(t, C.at415 - 0.1, C.at415 + 0.25) * (1 - ramp(t, C.crewBelow - 0.4, C.crewBelow - 0.1));
  const crew = [0, 1, 2].map((i) => ramp(t, C.crewBelow + 0.1 + i * 0.3, C.crewBelow + 0.6 + i * 0.3, 'power2.in'));
  return (
    <W16
      id="deck"
      cam={cam}
      bg="#07090f"
      layers={[
        {
          depth: 1,
          node: (
            <DeckSet t={t} id="decksky">
              <defs>
                <clipPath id="hatchclip">
                  <rect x={-900} y={-600} width={3700} height={1390} />
                </clipPath>
              </defs>
              <g clipPath="url(#hatchclip)">
                {crew.map((c, i) => (
                  <g key={i} transform={`translate(${mix(560 + i * 110, 420, Math.min(1, c * 2))} ${c > 0.5 ? (c - 0.5) * 2 * 520 : 0})`}>
                    <P who="sailor" x={0} y={790} s={0.6} t={t} expr={i === 1 ? 'annoyed' : 'neutral'} look={-0.6} walk={c > 0 && c < 0.5 ? t * 8 : undefined} side={c > 0 && c < 0.5 ? -1 : undefined} seed={i + 3} shadow={false} />
                  </g>
                ))}
              </g>
              <P who="jewell" x={980} y={790} s={0.66} t={t} expr={t > C.crewBelow ? 'neutral' : 'sly'} look={-0.5} armR={watch * 100 + (t > C.crewBelow && t < C.onlyOfficers ? 60 : 0)} mouthOpen={talk(t, C.crewBelow - 0.2, C.crewBelow + 0.5)} seed={7} />
              <P who="officerRN" x={1240} y={790} s={0.62} t={t} expr="neutral" look={-0.5} seed={4} />
              <P who="officerRN2" x={1420} y={790} s={0.62} t={t} expr="worried" look={-0.6} seed={8} />
              <PocketWatch x={1110} y={430} s={0.8} p={watch} />
            </DeckSet>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 58 · "THEY OPENED THE CANISTER. THE CAPTAIN QUIETLY READ A PSALM." */
export const Psalm58: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.psalm, {x: 820, y: 520, z: 1.2, r: -1}],
    [C.psalm, {x: 980, y: 470, z: 1.32, r: 0}, 'sine.inOut'],
    [S.slide, {x: 1000, y: 460, z: 1.4, r: 1}],
  ]);
  const open = ramp(t, C.opened, C.opened + 0.6, 'power2.out');
  const solemn = t > C.psalm - 0.3;
  return (
    <W16
      id="psalm"
      cam={cam}
      bg="#07090f"
      layers={[
        {
          depth: 1,
          node: (
            <DeckSet t={t} id="psalmsky">
              <g transform="translate(560 790) scale(0.62)">
                <Canister x={0} y={0} t={t} label={1} open={open} fog={open} />
              </g>
              <P who="jewell" x={960} y={790} s={0.7} t={t} expr={solemn ? 'asleep' : 'neutral'} look={-0.4} lookY={0.6} tilt={solemn ? 8 : 0} armR={solemn ? 70 : 0} armL={solemn ? 70 : 0} mouthOpen={solemn ? talk(t, C.psalm, S.slide, 0.5) : undefined} seed={7} />
              {solemn && (
                <g transform="translate(1000 470) rotate(-8)">
                  <rect x={-60} y={-40} width={120} height={80} rx={6} fill="#1a1414" stroke={OUT} strokeWidth={4} />
                  <path d="M 0 -40 L 0 40" stroke="#c9a24a" strokeWidth={4} />
                  <path d="M -50 -30 L -6 -30 M -50 -10 L -6 -10 M 6 -30 L 50 -30 M 6 -10 L 50 -10" stroke="#f4ecd8" strokeWidth={4} opacity={0.6} />
                </g>
              )}
              <P who="officerRN" x={1240} y={790} s={0.64} t={t} expr={solemn ? 'sad' : 'neutral'} look={-0.5} lookY={solemn ? 0.6 : 0} tilt={solemn ? 6 : 0} seed={4} />
              <P who="officerRN2" x={1420} y={790} s={0.64} t={t} expr={solemn ? 'sad' : 'worried'} look={-0.6} lookY={solemn ? 0.6 : 0} tilt={solemn ? 6 : 0} seed={8} />
            </DeckSet>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 59 · "THEN THEY SLID MAJOR MARTIN INTO THE SEA…" (inquadratura larga, discreta) */
export const Slide59: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.slide, {x: 960, y: 560, z: 1.0, r: 0}],
    [S.floatBrief, {x: 900, y: 620, z: 1.12, r: 1}, 'sine.inOut'],
  ]);
  const slide = ramp(t, C.slid - 0.1, C.intoSea + 0.3, 'power2.in');
  const splash = ramp(t, C.intoSea + 0.3, C.intoSea + 1.4);
  return (
    <W16
      id="slide"
      cam={cam}
      bg="#0a0e1c"
      layers={[
        {depth: 0.4, node: <Sky x={-900} y={-500} w={3700} h={1200} top="#0c1430" bottom="#8a5a72" stars={30} id="slsky" />},
        {
          depth: 0.8,
          node: (
            <g>
              <rect x={-900} y={640} width={3700} height={800} fill="#16203a" />
              <g transform={`translate(1100 ${700 + Math.sin(t * 1.2) * 4})`}>
                <path d="M -760 0 Q -740 -40 -600 -50 L 560 -50 Q 720 -40 780 0 Z" fill="#141a22" />
                <path d="M -100 -50 L -80 -250 L 160 -250 L 200 -50 Z" fill="#141a22" />
                {[0, 1, 2, 3].map((i) => <rect key={i} x={-20 + i * 60} y={-120} width={26} height={70} rx={10} fill="#141a22" />)}
              </g>
              {/* la sagoma avvolta che scivola in mare */}
              {slide < 1 && (
                <g transform={`translate(${mix(500, 360, slide)} ${mix(650, 760, slide * slide)}) rotate(${mix(0, 40, slide)})`}>
                  <rect x={-110} y={-20} width={220} height={40} rx={18} fill="#3a4658" stroke="#0a0e18" strokeWidth={5} />
                </g>
              )}
              {splash > 0 && splash < 1 && Array.from({length: 10}, (_, i) => {
                const a = -Math.PI / 2 + (i - 4.5) * 0.25;
                return <circle key={i} cx={360 + Math.cos(a) * 160 * splash} cy={760 + Math.sin(a) * 200 * splash + 260 * splash * splash} r={14 * (1 - splash) + 4} fill="#cfe0f0" opacity={1 - splash} />;
              })}
              {splash > 0 && <ellipse cx={360} cy={770} rx={60 + splash * 160} ry={10 + splash * 24} fill="none" stroke="#cfe0f0" strokeWidth={4} opacity={1 - splash} />}
            </g>
          ),
        },
        {depth: 1, node: <Waves x={-900} y={860} w={3700} t={t} color="#1a2848" amp={14} />},
      ]}
    />
  );
};

/** "…the briefcase still chained to his coat." (in superficie: giubbotto, valigetta, catena) */
export const FloatBrief59b: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.floatBrief, {x: 1000, y: 560, z: 1.4, r: -2}],
    [S.slipped, {x: 1060, y: 560, z: 1.6, r: 1}, 'sine.inOut'],
  ]);
  return (
    <W16
      id="floatb"
      cam={cam}
      bg="#0e1830"
      layers={[
        {depth: 0.6, node: <Sky x={-900} y={-500} w={3700} h={1100} top="#1a2244" bottom="#c98a8a" id="fbsky" />},
        {depth: 0.85, node: <rect x={-900} y={560} width={3700} height={900} fill="#1d2e4c" />},
        {
          depth: 1,
          node: (
            <g>
              <FloatingBody x={960} y={620} s={2.4} t={t} />
              <Waves x={-900} y={650} w={3700} t={t} color="#1d2e4c" amp={10} speed={0.6} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- SPIAGGIA DI HUELVA (mattino) */
const Beach: React.FC<{t: number; id: string; children?: React.ReactNode; far?: React.ReactNode}> = ({t, id, children, far}) => (
  <g>
    <Sky x={-900} y={-500} w={3700} h={1300} top="#7fb0d8" bottom="#ffe2b8" sun={{x: 300, y: 260}} id={id} />
    <path d="M -900 560 Q -200 520 400 540 L 400 600 L -900 600 Z" fill="#c9b68a" />
    <CoastTown x={-700} y={560} w={1000} s={0.6} seed={6} />
    <rect x={-900} y={590} width={3700} height={900} fill="#4f8ab0" />
    {Array.from({length: 26}, (_, i) => <path key={i} d={`M ${-900 + i * 160 + Math.sin(t * 0.8 + i) * 20} ${640 + (i % 5) * 50} q 40 -10 80 0`} stroke="#cfe6f0" strokeWidth={5} fill="none" opacity={0.7} />)}
    {far}
    {children}
  </g>
);

/* ---------------------------------------------------------------- 60 · "AT ABOUT 9:30 THAT MORNING, A LOCAL FISHERMAN SPOTTED SOMETHING FLOATING IN THE WATER." */
export const Fisherman60: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.fisherman, {x: 700, y: 520, z: 1.05, r: -1}],
    [C.spotted, {x: 820, y: 560, z: 1.12, r: 0}, 'sine.inOut'],
    [C.floating, {x: 1250, y: 680, z: 1.3, r: 1}, 'power2.inOut'],
    [S.deadOfficer, {x: 1280, y: 690, z: 1.36, r: 1}],
  ]);
  const spot = ramp(t, C.spotted - 0.1, C.spotted + 0.3, 'back.out(2)');
  const rock = Math.sin(t * 1.4) * 3;
  return (
    <W16
      id="fisher"
      cam={cam}
      bg="#7fb0d8"
      layers={[
        {depth: 0.6, node: <Beach t={t} id="fishsky" />},
        {
          depth: 1,
          node: (
            <g>
              <FloatingBody x={1380} y={760} s={0.9} t={t} />
              <Rowboat x={620} y={840 + Math.sin(t * 1.4) * 6} s={0.95} rock={rock}>
                <g transform="translate(-60 -60)">
                  <P who="fisherman" x={0} y={0} s={0.6} t={t} expr={spot > 0.5 ? 'surprised' : 'neutral'} look={spot > 0.5 ? 0.9 : 0.2} armR={spot * 110} armL={spot < 0.5 ? 60 + Math.sin(t * 3) * 20 : 10} shadow={false} seed={5} />
                </g>
              </Rowboat>
              <Waves x={-900} y={880} w={3700} t={t} color="#3f7aa0" amp={12} />
              {/* gabbiani */}
              {[0, 1, 2].map((i) => {
                const x = ((t * 60 + i * 400) % 2400) - 300;
                const fl = Math.sin(t * 8 + i) * 10;
                return <path key={i} d={`M ${x - 30} ${200 + i * 60 + fl} Q ${x - 15} ${190 + i * 60} ${x} ${200 + i * 60} Q ${x + 15} ${190 + i * 60} ${x + 30} ${200 + i * 60 + fl}`} stroke="#3a3a3a" strokeWidth={5} fill="none" />;
              })}
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 61 · "A DEAD BRITISH OFFICER." */
export const DeadOfficer61: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.deadOfficer, {x: 900, y: 600, z: 1.08, r: -2}],
    [S.autopsy, {x: 900, y: 590, z: 1.2, r: 1}, 'power2.out'],
  ]);
  return (
    <W16
      id="deadoff"
      cam={cam}
      bg="#7fb0d8"
      layers={[
        {depth: 0.5, node: <Beach t={t} id="dosky" />},
        {
          depth: 1,
          node: (
            <g>
              <Rowboat x={1350} y={880} s={1.1} rock={Math.sin(t * 1.4) * 2}>
                <g transform="translate(-60 -60)">
                  <P who="fisherman" x={0} y={0} s={0.8} t={t} expr="surprised" look={-0.8} lookY={0.5} armL={40} armR={40} shadow={false} seed={5} />
                </g>
              </Rowboat>
              <FloatingBody x={620} y={850} s={1.4} t={t} />
              <Waves x={-900} y={960} w={3700} t={t} color="#3f7aa0" amp={12} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- SALA DELL'AUTOPSIA (Huelva) */
const AutopsyRoom: React.FC<{t: number; clockM: number; clockH: number; cal?: React.ReactNode}> = ({t, clockM, clockH, cal}) => (
  <g>
    <TileWall x={-900} y={-400} w={3700} h={1160} tone="azulejo" size={90} />
    <rect x={1420} y={60} width={360} height={460} fill="#ffe7a8" stroke={OUT} strokeWidth={10} />
    <path d="M 1600 60 L 1600 520 M 1420 290 L 1780 290" stroke={OUT} strokeWidth={10} />
    <Clock x={380} y={180} r={80} h={clockH} m={clockM} />
    {cal}
    <Paint x={-900} y={-400} w={3700} h={1160} o={0.25} />
    <rect x={-900} y={760} width={3700} height={700} fill="#c98a5a" />
    <HangLamp x={960} y={-40} cord={300} floorY={1000} spread={900} t={t} id="autlamp" shade="#e9e4da" color="#fff6e0" />
  </g>
);

/* ---------------------------------------------------------------- 62 · "THE SPANISH TOOK THE BODY TO HUELVA FOR AN AUTOPSY. A BRITISH DIPLOMAT WAS IN THE ROOM…" */
export const Autopsy62: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.autopsy, {x: 900, y: 540, z: 1.05, r: -1}],
    [C.diplomat, {x: 960, y: 560, z: 1.0, r: 0}, 'sine.inOut'],
    [S.lunch, {x: 1100, y: 530, z: 1.12, r: 1}, 'power2.inOut'],
  ]);
  const walkEnd = C.diplomat + 1.0;
  const walking = t > C.diplomat - 0.2 && t < walkEnd;
  const cx = mix(2200, 1420, ramp(t, C.diplomat - 0.2, walkEnd, 'none'));
  return (
    <W16
      id="autopsy"
      cam={cam}
      bg="#2a2018"
      layers={[
        {depth: 0.85, node: <AutopsyRoom t={t} clockH={12} clockM={30 + (t - S.autopsy) * 2} />},
        {
          depth: 1,
          node: (
            <g>
              <P who="doctor" x={700} y={900} s={0.84} t={t} expr="neutral" look={0.5} lookY={0.6} armR={40} seed={4} />
              <SheetBody x={760} y={860} s={1.0} />
              <rect x={440} y={870} width={640} height={30} rx={8} fill="#c9d3d6" stroke={OUT} strokeWidth={6} />
              <P who="consul" x={cx} y={900} s={0.84} t={t} expr="worried" look={-0.8} walk={walking ? t * 9 : undefined} side={walking ? -1 : undefined} seed={6} />
              <NameTagWorld x={1450} y={250} name="FRANCIS HASELDEN" role="BRITISH VICE-CONSUL, HUELVA" p={popIn(t, C.diplomat + 0.2)} />
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 63 · "…AND THE EXAM WAS CUT SHORT IN TIME FOR LUNCH. LESS TIME TO NOTICE THE BODY WAS THREE MONTHS OLD." */
export const Lunch63: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.lunch, {x: 1100, y: 530, z: 1.12, r: 1}],
    [C.lunch, {x: 760, y: 480, z: 1.18, r: -1}, 'power2.inOut'],
    [C.threeMonths - 0.3, {x: 520, y: 360, z: 1.45, r: 1}, 'power2.inOut'],
    [S.verdict, {x: 520, y: 360, z: 1.55, r: 1}],
  ]);
  const spin = ramp(t, C.exam, C.lunch, 'power2.inOut');
  const bub = ramp(t, C.lunch - 0.2, C.lunch + 0.2);
  const leave = ramp(t, C.lunch + 0.6, C.lessTime + 0.2, 'none');
  const months = Math.round(mix(0, 3, ramp(t, C.threeMonths - 0.6, C.threeMonths)));
  const cal = (
    <g transform="translate(640 400)">
      <TearCalendar x={0} y={0} s={0.9} top="DEAD FOR" big={`${months}`} sub="MONTHS" rot={-3} />
    </g>
  );
  return (
    <W16
      id="lunch"
      cam={cam}
      bg="#2a2018"
      layers={[
        {depth: 0.85, node: <AutopsyRoom t={t} clockH={12 + spin} clockM={30 + spin * 30} cal={t > C.lessTime - 0.2 ? cal : undefined} />},
        {
          depth: 1,
          node: (
            <g>
              <P who="doctor" x={mix(700, -300, leave)} y={900} s={0.84} t={t} expr={bub > 0.5 ? 'happy' : 'neutral'} look={-0.6} walk={leave > 0 && leave < 1 ? t * 9 : undefined} side={leave > 0 && leave < 1 ? -1 : undefined} seed={4} />
              <SheetBody x={760} y={860} s={1.0} />
              <rect x={440} y={870} width={640} height={30} rx={8} fill="#c9d3d6" stroke={OUT} strokeWidth={6} />
              <P who="consul" x={1420} y={900} s={0.84} t={t} expr={leave > 0.3 ? 'happy' : 'worried'} look={-0.7} armL={leave > 0.3 ? 100 : 0} seed={6} />
              <ThoughtBubble x={mix(700, -300, leave) + 300} y={340} r={170} p={bub * (1 - leave)} from={{x: mix(700, -300, leave) + 80, y: 420}}>
                <g>
                  <ellipse cx={0} cy={30} rx={120} ry={40} fill="#f4f1ea" stroke={OUT} strokeWidth={5} />
                  <ellipse cx={0} cy={18} rx={90} ry={26} fill="#e0a43a" />
                  {[-40, 0, 40].map((x) => <circle key={x} cx={x} cy={12} r={10} fill="#c0303a" />)}
                  <path d="M 110 -80 L 110 20 M 96 -80 L 124 -80" stroke="#8e1b1b" strokeWidth={10} />
                  <ellipse cx={110} cy={-50} rx={22} ry={30} fill="#8e1b1b" opacity={0.7} />
                </g>
              </ThoughtBubble>
              <g transform="translate(380 300)" opacity={ramp(t, C.lunch - 0.2, C.lunch + 0.2) * (1 - ramp(t, C.lessTime - 0.4, C.lessTime))}>
                <text x={0} y={0} textAnchor="middle" fontFamily={FONT_HAND} fontSize={60} fill="#b3261e" transform="rotate(-10)">lunch!</text>
              </g>
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 64 · "THE VERDICT: DROWNED AT SEA." */
export const Verdict64: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.verdict, {x: 1920, y: 1000, z: 1.25, r: -2}],
    [S.funeral, {x: 1940, y: 1080, z: 1.4, r: 1}],
  ]);
  return (
    <DeskTop t={t} cam={cam} id="verdict" tone="wood">
      <g transform="translate(1920 1080) rotate(-3)">
        <rect x={-520 + 12} y={-640 + 16} width={1040} height={1280} fill="#000" opacity={0.3} />
        <rect x={-520} y={-640} width={1040} height={1280} fill="#f4ecd6" stroke={OUT} strokeWidth={6} />
        <text x={0} y={-520} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={54} fill="#2a2420" letterSpacing={6}>INFORME FORENSE</text>
        <text x={0} y={-460} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={36} fill="#5a4a3a">HUELVA · 1943</text>
        <line x1={-440} x2={440} y1={-420} y2={-420} stroke="#2a2420" strokeWidth={4} />
        <text x={-440} y={-300} fontFamily={FONT_TYPE} fontSize={44} fill="#2a2420">CAUSE OF DEATH:</text>
        {[0, 1, 2, 3].map((i) => <rect key={i} x={-440} y={-220 + i * 70} width={700 - i * 90} height={16} rx={6} fill="#8a7a62" opacity={0.6} />)}
        <Stamp text="DROWNED AT SEA" x={0} y={220} p={ramp(t, C.drownedSea - 0.12, C.drownedSea + 0.02)} size={92} rot={-8} />
      </g>
    </DeskTop>
  );
};

/* ---------------------------------------------------------------- CIMITERO DI HUELVA */
const Cemetery: React.FC<{t: number; id: string; dusk?: number; children?: React.ReactNode}> = ({id, dusk = 0, children}) => (
  <g>
    <Sky x={-900} y={-500} w={3700} h={1300} top={dusk > 0.5 ? '#3a2a5a' : '#6a9ac8'} bottom={dusk > 0.5 ? '#f09a6a' : '#ffe2b8'} sun={{x: 1500, y: 520, c: dusk > 0.5 ? '#ffb07a' : undefined}} id={id} />
    <WhiteWall x={-900} y={420} w={3700} h={340} />
    {[[-300, 700], [200, 820], [1300, 760], [1750, 880], [2200, 720]].map(([x, h], i) => <Cypress key={i} x={x} y={760} h={h} />)}
    <rect x={-900} y={760} width={3700} height={700} fill="#b89a6a" />
    {[[-250, 830], [100, 860], [1500, 840], [1900, 870]].map(([x, y], i) => (
      <g key={i} transform={`translate(${x} ${y}) scale(0.45)`}>
        <path d="M -120 0 L -120 -260 Q -120 -330 0 -336 Q 120 -330 120 -260 L 120 0 Z" fill="#e8e2d4" stroke={OUT} strokeWidth={10} />
        <path d="M 0 -300 L 0 -230 M -26 -276 L 26 -276" stroke="#8a8274" strokeWidth={14} strokeLinecap="round" />
      </g>
    ))}
    {children}
    <Paint x={-900} y={-500} w={3700} h={2000} o={0.25} />
  </g>
);

/* ---------------------------------------------------------------- 65 · "ON MAY 2ND, MAJOR WILLIAM MARTIN WAS BURIED WITH FULL MILITARY HONORS." */
export const Funeral65: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.funeral, {x: 900, y: 560, z: 1.05, r: -1}],
    [C.honors, {x: 960, y: 600, z: 1.0, r: 0}, 'sine.inOut'],
    [S.never, {x: 980, y: 610, z: 1.08, r: 1}],
  ]);
  const salute = ramp(t, C.honors - 0.2, C.honors + 0.2, 'back.out(2)');
  return (
    <W16
      id="funeral"
      cam={cam}
      bg="#6a9ac8"
      layers={[
        {
          depth: 0.85,
          node: <Cemetery t={t} id="funsky" dusk={1} />,
        },
        {
          depth: 1,
          node: (
            <g>
              <Coffin x={960} y={860} s={0.9} />
              <g transform="translate(960 750)">
                <circle r={60} fill="none" stroke="#3f7a4a" strokeWidth={22} />
                {Array.from({length: 10}, (_, i) => <circle key={i} cx={Math.cos(i * 0.63) * 60} cy={Math.sin(i * 0.63) * 60} r={10} fill={i % 2 ? '#e9e4da' : '#c0303a'} />)}
              </g>
              <P who="navyES" x={250} y={960} s={0.72} t={t} expr="sad" look={0.6} armR={salute * 150} seed={3} />
              <P who="navyES" x={560} y={970} s={0.72} t={t} expr="sad" look={0.6} armR={salute * 150} seed={5} />
              <P who="consul" x={1460} y={970} s={0.74} t={t} expr="sad" look={-0.6} lookY={0.4} seed={6} />
              <g transform="translate(1180 330)" opacity={ramp(t, C.may2 - 0.2, C.may2 + 0.3)}>
                <TearCalendar x={0} y={0} s={0.7} top="MAY" big="2" sub="1943" rot={4} />
              </g>
            </g>
          ),
        },
      ]}
    />
  );
};

/* ---------------------------------------------------------------- 66 · "A MAN WHO NEVER EXISTED GOT A SOLDIER'S FUNERAL." */
export const Never66: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [
    [S.never, {x: 960, y: 560, z: 1.0, r: -1}],
    [C.funeral, {x: 960, y: 520, z: 1.12, r: 1}, 'sine.inOut'],
    [S.twist, {x: 960, y: 515, z: 1.18, r: 1}],
  ]);
  const ghost = t > C.neverExisted + 0.5 ? 0.55 + 0.45 * Math.abs(Math.sin((t - C.neverExisted) * 5)) : 1;
  return (
    <W16
      id="never"
      cam={cam}
      bg="#6a9ac8"
      layers={[
        {depth: 0.7, node: <Cemetery t={t} id="nevsky" dusk={1} />},
        {
          depth: 1,
          node: (
            <g>
              <g opacity={ghost}>
                <Gravestone x={960} y={920} s={0.95} lines={['WILLIAM MARTIN', 'DIED 1943', 'R.I.P.']} />
              </g>
              <g transform="translate(960 920)">
                {Array.from({length: 7}, (_, i) => <circle key={i} cx={-160 + i * 52} cy={-6 + (i % 2) * 8} r={18} fill={['#f4f1ea', '#c0303a', '#e0a43a'][i % 3]} stroke={OUT} strokeWidth={3} />)}
              </g>
              <DustPuff x={1240} y={360} p={ramp(t, C.neverExisted + 0.3, C.neverExisted + 1.5)} s={0.9} color="#f4f1ea" />
            </g>
          ),
        },
      ]}
    />
  );
};

export {FONT_STAMP, LAMP};
