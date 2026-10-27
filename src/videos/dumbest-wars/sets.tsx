import React from 'react';
import {Pig} from '../../lib/Animals';
import {Layer2D} from '../../lib/World2D';
import {clamp, mix} from '../../lib/kit';
import {Cloud, Sea, SeaSky, SailShip, SkyTone, WavingFlag} from '../../lib/setsSea';
import {FirHills, IslandGround, Mountains, Redoubt} from '../../lib/setsSanJuan';
import {P} from './kit';

/* Scenografie del video riusate in più inquadrature (restituiscono i livelli 2.5D per Shot16/W16). */

/** Baia dell'isola di San Juan dal colle del campo americano: navi inglesi nella baia, fortino con i cannoni a destra.
 *  ports(i) = apertura dei portelli; heads = 0..1 soldati che spuntano; pig = il maiale nero che trotterella in primo piano. */
export const sanJuanBay = (o: {
  t: number; tone?: SkyTone; ports?: (ship: number, i: number) => number; heads?: number; pigX?: number; pigPhase?: number; pigExpr?: 'neutral' | 'happy' | 'surprised'; extra?: React.ReactNode; front?: React.ReactNode; ships?: number; marines?: number;
}): Layer2D[] => {
  const {t, tone = 'day', ports = () => 0, heads = 0, ships = 5, marines = 0} = o;
  const fleet = [
    {x: 120, y: 690, s: 0.26, seed: 1},
    {x: 520, y: 700, s: 0.3, seed: 2},
    {x: 860, y: 712, s: 0.24, seed: 3},
    {x: -200, y: 720, s: 0.34, seed: 4},
    {x: 300, y: 740, s: 0.4, seed: 5},
  ].slice(0, ships);
  return [
    {depth: 0.12, node: <SeaSky id="sjb" t={t} tone={tone} horizon={640} sun={[1450, 260]} clouds={6} x0={-900} w={3800} />},
    {depth: 0.26, node: <Mountains x0={-900} w={3800} y={640} s={1} haze={0.4} />},
    {depth: 0.4, node: <FirHills x0={-900} w={3800} y={612} t={t} tone={2} seed={4} s={0.6} />},
    {
      depth: 0.62,
      node: (
        <g>
          <Sea id="sjbs" t={t} horizon={650} x0={-900} w={3800} y1={1100} tone={tone} />
          {fleet.map((f, k) => (
            <g key={k} transform={`translate(${f.x} ${f.y}) scale(${f.s})`}>
              <SailShip t={t} seed={f.seed} flag="whiteEnsign" hull="#2f2a2e" band="#e8e2d2" ports={7} portK={(i) => ports(k, i)} rock={0.6}
                crew={marines > 0 ? <g>{[-200, 0, 200].map((x, j) => <P key={j} who="marine" expr="angry" x={x} y={-200} s={0.3 * clamp(marines * 3 - j)} t={t} seed={j + k} shadow={false} />)}</g> : undefined} />
            </g>
          ))}
        </g>
      ),
    },
    {
      depth: 0.85,
      node: (
        <g>
          <path d="M 900 760 Q 1300 600 1900 640 L 2800 660 L 2800 1100 L 900 1100 Z" fill="#a99a52" />
          <FirHills x0={1500} w={1400} y={640} t={t} tone={1} seed={8} s={0.8} />
          <g transform="translate(1480 790)">
            <Redoubt x={0} y={0} w={760} s={0.62} guns={4}>
              {Array.from({length: 7}, (_, i) => {
                const k = clamp(heads * 7 - i);
                return <P key={i} who="usSoldier" expr={i % 3 ? 'angry' : 'neutral'} x={-300 + i * 100} y={-120 + (1 - k) * 160} s={0.24} t={t} seed={i} shadow={false} />;
              })}
            </Redoubt>
          </g>
          <g transform="translate(1720 690)">
            <WavingFlag kind="us1859" t={t} w={130} h={80} pole={230} seed={2} />
          </g>
        </g>
      ),
    },
    {
      depth: 1,
      node: (
        <g>
          <IslandGround x0={-700} w={3300} y0={880} y1={1500} t={t} seed={5} />
          {o.extra}
          {o.pigX !== undefined && (
            <g transform={`translate(${o.pigX} 1010) scale(0.5)`}>
              <Pig fur="black" expr={o.pigExpr ?? 'happy'} phase={o.pigPhase} t={t} />
            </g>
          )}
        </g>
      ),
    },
    ...(o.front ? [{depth: 1.25, node: o.front}] : []),
  ];
};

/** Nuvolette basse per riempire i cieli vuoti dei fondali. */
export const LowClouds: React.FC<{t: number; y: number; tone?: SkyTone}> = ({t, y, tone = 'day'}) => (
  <g>
    {[-200, 500, 1200, 1900].map((x, i) => (
      <Cloud key={i} x={x + ((t * 10 + i * 300) % 400)} y={y + (i % 2) * 40} s={0.8 + (i % 3) * 0.2} tone={tone} o={0.8} />
    ))}
  </g>
);

export const lerp = mix;
