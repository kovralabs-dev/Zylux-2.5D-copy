import React from 'react';
import {Character, OUT} from '../../lib/Character';
import {Dust, Glint, Glow} from '../../lib/fx';
import {blinkAt, mix, ramp} from '../../lib/kit';
import {BankerLamp, Envelope, Eyelash, LetterSheet} from '../../lib/propsSpy';
import {DawnSkyArt, HuelvaSkyline, SandArt, SeaArt, WoodGrain} from '../../lib/setsSpy';
import {Cam3, Plane, Stage3D, cam3At, lookAt} from '../../lib/Stage3D';
import {C, S} from './cues';

/* =====================================================================
 * MOMENTI 3D del Short "The Eyelash Trap" (palco 3D a teatrino di carta, camera vera):
 *  - "The body washed up in Spain": gru dal cielo sopra il mare fino alla spiaggia di Huelva all'alba
 *  - "inside the fold of a letter": la lettera vera che si piega sopra la ciglia (piani che ruotano sulla piega)
 * ===================================================================== */

type V3 = [number, number, number];
const ahead = (cam: Cam3, d: number, dy = 0): V3 => {
  const yaw = ((cam.yaw ?? 0) * Math.PI) / 180;
  return [cam.x - Math.sin(yaw) * d, cam.y + dy, cam.z - Math.cos(yaw) * d];
};

/* ---------------------------------------------------------------- 7 · "THE BODY WASHED UP IN SPAIN," */
export const BeachScene: React.FC<{t: number}> = ({t}) => {
  const cam = cam3At(t, [
    [S.beach, lookAt([-200, -1700, 3600], [0, -100, -500], 46, -4)],
    [C.spain, lookAt([120, -760, 1250], [-20, -40, -380], 46, 0), 'power2.inOut'],
    [S.spies + 0.3, lookAt([260, -470, 420], [60, -60, -420], 48, 3), 'sine.out'],
  ]);
  const sky = ahead(cam, 9000, -2200);
  const run = ramp(t, C.washed, S.spies, 'power1.in');
  const fx = mix(760, 330, run);
  return (
    <Stage3D cam={cam} bg="#c86a6a">
      <Plane x={sky[0]} y={sky[1]} z={sky[2]} w={16000} h={7000} billboard={cam} px={0.2} layer={0}>
        <DawnSkyArt w={16000} h={7000} sunY={0.7} />
      </Plane>
      <Plane z={2600} w={9000} h={6000} rx={90} px={0.22} layer={0}>
        <SeaArt w={9000} h={6000} t={t} />
      </Plane>
      <Plane z={-1100} y={-1} w={9000} h={1600} rx={90} px={0.3} layer={0}>
        <SandArt w={9000} h={1600} t={t} />
      </Plane>
      <Plane z={-1900} w={6000} h={700} anchor="bottom" px={0.4} layer={1}>
        <HuelvaSkyline w={6000} h={700} />
      </Plane>
      {/* il corpo sulla sabbia (sdraiato), con il giubbotto di salvataggio */}
      <Plane x={-60} y={-3} z={-380} w={1000} h={440} rx={90} layer={1}>
        <ellipse cx={420} cy={240} rx={420} ry={110} fill="#000" opacity={0.25} />
        <g transform="translate(20 230) rotate(90) scale(0.68)">
          <Character who="martin" expr="asleep" pale={1} />
          <path d="M -110 -440 L 110 -440 L 120 -250 L -120 -250 Z" fill="#e8a23a" stroke={OUT} strokeWidth={10} opacity={0.95} />
        </g>
        {/* la valigetta legata al cappotto */}
        <g transform="translate(700 320) rotate(10) scale(1.3)">
          <rect x={-60} y={-40} width={120} height={84} rx={10} fill="#6b3d1f" stroke={OUT} strokeWidth={6} />
          <rect x={-46} y={-46} width={20} height={14} fill="#c9962e" stroke={OUT} strokeWidth={3} />
          <rect x={26} y={-46} width={20} height={14} fill="#c9962e" stroke={OUT} strokeWidth={3} />
        </g>
        <path d="M 400 240 Q 520 320 620 320" fill="none" stroke="#9aa6b2" strokeWidth={9} strokeDasharray="12 7" />
      </Plane>
      {/* il pescatore che corre verso il corpo */}
      <Plane x={fx} y={0} z={-520} w={560} h={760} anchor="bottom" billboard={cam}>
        <g transform="translate(280 750) scale(0.95)">
          <Character who="fisherman" expr={t < C.spain ? 'surprised' : 'worried'} look={-0.7} side={-1} walk={t * Math.PI * 2 * 1.4} blink={blinkAt(t, 2)} />
        </g>
      </Plane>
      {/* gabbiani */}
      {[0, 1, 2].map((k) => {
        const p = (t * 0.25 + k * 0.33) % 1;
        return (
          <Plane key={k} x={mix(-1400, 1400, p)} y={-900 - k * 160} z={-900 + k * 300} w={160} h={80} billboard={cam}>
            <path d={`M 10 40 Q 45 ${10 + Math.sin(t * 9 + k) * 18} 80 40 Q 115 ${10 + Math.sin(t * 9 + k) * 18} 150 40`} fill="none" stroke="#3a2a2a" strokeWidth={8} strokeLinecap="round" />
          </Plane>
        );
      })}
    </Stage3D>
  );
};

/* ---------------------------------------------------------------- 12 · "…INSIDE THE FOLD OF A LETTER." (la piega in 3D) */
const LW = 600;
const LH = 800;
const PART = LH / 3;

export const FoldScene: React.FC<{t: number}> = ({t}) => {
  const f1 = ramp(t, C.fold - 0.2, C.fold + 0.35, 'power2.inOut'); // terzo superiore che si piega sopra la ciglia
  const f2 = ramp(t, C.letter - 0.05, C.letterEnd + 0.25, 'power2.inOut'); // terzo inferiore
  const cam = cam3At(t, [
    [S.fold, lookAt([-320, -1750, 1150], [0, 0, -40], 44, -6)],
    [C.fold, lookAt([-140, -1500, 950], [0, 0, -30], 44, -3), 'sine.inOut'],
    [S.stranger + 0.3, lookAt([240, -1580, 1000], [0, 0, 10], 44, 4), 'sine.inOut'],
  ]);
  const lash = (
    <g>
      <Glow id="foldglow" x={320} y={34} r={140} color="#ffe2a0" o={0.5} />
      <Eyelash x={210} y={40} s={0.85} rot={-6} glow={0.8} />
    </g>
  );
  // ogni pezzo della lettera è ritagliato sul suo piano (gli SVG dei piani non tagliano da soli)
  const clip = (id: string, node: React.ReactNode) => (
    <g>
      <defs>
        <clipPath id={id}>
          <rect x={0} y={0} width={LW} height={PART} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>{node}</g>
    </g>
  );
  const blank = (w: number, h: number) => (
    <g>
      <rect width={w} height={h} fill="#e8dcc0" stroke={OUT} strokeWidth={5} />
      <rect width={w} height={h} fill="#000" opacity={0.06} />
    </g>
  );
  return (
    <Stage3D cam={cam} bg="#2a160a">
      {/* piano della scrivania con la pozza di luce */}
      <Plane z={0} w={3400} h={3000} rx={90} px={0.4} layer={0}>
        <WoodGrain x={0} y={0} w={3400} h={3000} base="#5a3620" dark="#3a200e" seed={81} />
        <ellipse cx={1700} cy={1500} rx={900} ry={760} fill="#ffd98a" opacity={0.22} />
        <rect width={3400} height={3000} fill="url(#none)" />
      </Plane>
      <Plane x={480} y={-2} z={-260} w={620} h={400} rx={90} rz={18} layer={1}>
        <g transform="translate(310 200)">
          <Envelope w={600} h={380} flap={1} seal={false} />
        </g>
      </Plane>
      {/* terzo centrale (fermo) con la ciglia vicino alla piega */}
      <Plane x={0} y={-3} z={0} w={LW} h={PART} rx={90} layer={1}>
        {clip(
          'foldmid',
          <g transform={`translate(0 ${-PART})`}>
            <LetterSheet w={LW} h={LH} lines={12} crease={false} />
          </g>,
        )}
        {f1 < 0.98 && lash}
      </Plane>
      {/* terzo superiore: perno sulla piega (z = -PART/2), si ribalta verso la camera */}
      <Plane x={0} y={-4 - f1 * 2} z={-PART / 2} w={LW} h={PART} rx={mix(90, -88, f1)} anchor="bottom" layer={2} depthBias={-40 * f1}>
        {f1 < 0.5 ? (
          clip('foldtop', <LetterSheet w={LW} h={LH} lines={12} crease={false} />)
        ) : (
          <g transform={`translate(0 ${PART}) scale(1 -1)`}>{blank(LW, PART)}</g>
        )}
      </Plane>
      {/* terzo inferiore: perno sulla piega (z = +PART/2), si ribalta indietro sopra gli altri */}
      <Plane x={0} y={-6 - f2 * 4} z={PART / 2} w={LW} h={PART} rx={mix(-90, 88, f2)} anchor="bottom" layer={2} depthBias={-80 * f2}>
        {f2 < 0.5 ? (
          clip(
            'foldbot',
            <g transform={`translate(0 ${PART}) scale(1 -1) translate(0 ${-2 * PART})`}>
              <LetterSheet w={LW} h={LH} lines={12} crease={false} />
            </g>,
          )
        ) : (
          blank(LW, PART)
        )}
      </Plane>
      {/* lampada da banchiere sullo sfondo */}
      <Plane x={-560} y={0} z={-620} w={420} h={520} anchor="bottom" billboard={cam}>
        <g transform="translate(210 260) scale(0.9)">
          <BankerLamp />
        </g>
      </Plane>
      <Plane x={0} y={-420} z={0} w={1400} h={1400} billboard={cam} layer={2} depthBias={-2000}>
        <Dust t={t} seed={83} n={26} area={[0, 0, 1400, 1400]} color="#ffe2a0" opacity={0.6} />
        <Glint x={480} y={700} t={t} at={C.inside} d={0.5} s={1} />
      </Plane>
    </Stage3D>
  );
};
