import React from 'react';
import {Pig, trotX} from '../../lib/Animals';
import {OUT} from '../../lib/Character';
import {Emu} from '../../lib/Emu';
import {FONT_PRINT, FONT_TITLE} from '../../lib/fonts';
import {camAt, clamp, mix, ramp} from '../../lib/kit';
import {Stamp} from '../../lib/propsWW2';
import {Rabbit2, hopX} from '../../lib/Rabbit';
import {C, S} from './cues';
import {Shot16, spring} from './kit';
import {MuseumWall, PAINT_X, VelvetRope, paintLive} from './museum';

/* =====================================================================
 * CHIUSURA: riepilogo nel museo delle guerre stupide (la camera passa da un quadro all'altro sulle parole della voce),
 * "all of it really happened" (tutti i quadri vivi) e la schermata finale con due cornici dorate per i video
 * dell'end screen di YouTube e il sigillo rosso per il pulsante Iscriviti.
 * ===================================================================== */

const PY = 470;
const PZ = 1.3;

/* ---------------------------------------------------------------- "SO THERE YOU HAVE IT. A WAR OVER AN EAR. A WAR OVER A BUCKET…" */
export const Recap: React.FC<{t: number}> = ({t}) => {
  const marks = [C.rEar, C.rBucket, C.r38, C.rPig, C.rBirds, C.rBunnies];
  const keys: [number, {x: number; y: number; z: number; r: number}, string?][] = [[S.recap, {x: -100, y: 420, z: 0.62, r: 0}]];
  marks.forEach((m, i) => {
    keys.push([m - 0.15, {x: PAINT_X[i] + (i ? -40 : -60), y: PY, z: PZ, r: i % 2 ? 1 : -1}, 'power3.inOut']);
    keys.push([(marks[i + 1] ?? S.really) - 0.45, {x: PAINT_X[i] + 40, y: PY - 10, z: PZ * 1.05, r: i % 2 ? 1 : -1}, 'sine.inOut']);
  });
  const camFn = (tt: number) => camAt(tt, keys as never);
  const live = marks.map((m) => paintLive(t, m - 0.1));
  const clockM = mix(0, 38, ramp(t, C.r38, C.r38 + 0.9, 'power2.inOut'));
  return (
    <Shot16
      id="recap"
      t={t}
      camFn={camFn}
      bg="#6a1f22"
      hand={0.4}
      layers={[
        {depth: 1, node: <MuseumWall t={t} live={live} light={live} poke={spring(t, C.rBirds + 0.3, 0.5)} clockM={clockM} />},
        {depth: 1.18, node: <VelvetRope x0={-1400} x1={6600} y={1240} t={t} />},
      ]}
    />
  );
};

/* ---------------------------------------------------------------- "MAYBE THE DUMBEST THING ABOUT HISTORY… IS THAT ALL OF IT REALLY HAPPENED." */
export const Really: React.FC<{t: number}> = ({t}) => {
  const camFn = (tt: number) =>
    camAt(tt, [
      [S.really, {x: PAINT_X[5], y: PY, z: PZ * 1.05, r: 0}],
      [C.reallyHappened - 0.2, {x: 2980, y: 460, z: 0.33, r: 0}, 'power2.inOut'],
      [S.endscreen, {x: 2980, y: 450, z: 0.31, r: 0}],
    ]);
  const live = [1, 1, 1, 1, 1, 1];
  const stamp = ramp(t, C.reallyHappened - 0.05, C.reallyHappened + 0.12);
  return (
    <Shot16
      id="really"
      t={t}
      camFn={camFn}
      bg="#6a1f22"
      hand={0.3}
      layers={[
        {
          depth: 1,
          node: (
            <g>
              <MuseumWall t={t} live={live} light={live} poke={1} clockM={38} />
              <Stamp text="IT ALL REALLY HAPPENED" x={2980} y={1080} p={stamp} size={230} rot={-4} />
            </g>
          ),
        },
        {depth: 1.18, node: <VelvetRope x0={-1400} x1={6600} y={1240} t={t} />},
      ]}
    />
  );
};

/* ---------------------------------------------------------------- SCHERMATA FINALE: due cornici per i video consigliati + sigillo per l'iscrizione */
const FRAMES = [{x: 500, y: 440}, {x: 1420, y: 440}];
const FW = 760;
const FH = 428;
export const EndScreen: React.FC<{t: number}> = ({t}) => {
  const k = ramp(t, S.endscreen, S.endscreen + 0.9, 'power2.out');
  const camFn = (tt: number) => ({x: 960, y: 540, z: 1.0 + (1 - ramp(tt, S.endscreen, S.endscreen + 0.9, 'power2.out')) * 0.08});
  const seal = spring(t, S.endscreen + 0.6, 0.5);
  // piccole comparse durante l'attesa: un coniglio che saltella, l'emù che sbircia, il maiale che trotterella
  const bunT = (t - S.endscreen - 2) % 9;
  const bunX = bunT > 0 ? -150 + hopX(bunT * 2.6, 0.32, 1.2) : -400;
  const emuPeek = clamp(Math.sin(clamp((t - C.ifYouWant - 4) / 5) * Math.PI) * 1.2);
  const pigT = t - (S.endscreen + 10);
  const pigX = pigT > 0 ? 2100 - trotX(pigT, 2, 64 * 0.3) : 2400;
  return (
    <Shot16
      id="endscreen"
      t={t}
      camFn={camFn}
      bg="#6a1f22"
      hand={0.2}
      layers={[
        {
          depth: 0.9,
          node: (
            <g>
              <rect x={-400} y={-300} width={2800} height={1700} fill="#5e1a1d" />
              {Array.from({length: 26}, (_, i) =>
                Array.from({length: 9}, (_, j) => (
                  <path key={`${i}-${j}`} d={`M ${-300 + i * 110 + (j % 2) * 55} ${-200 + j * 150} q 18 -34 0 -60 q -18 26 0 60`} fill="none" stroke="#6f2427" strokeWidth={4} opacity={0.8} />
                )),
              )}
              <rect x={-400} y={940} width={2800} height={500} fill="#7a4a28" />
            </g>
          ),
        },
        {
          depth: 1,
          node: (
            <g opacity={k}>
              <text x={960} y={120} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={76} fill="#f2c14e" stroke={OUT} strokeWidth={9} paintOrder="stroke">MORE DUMB WARS</text>
              {FRAMES.map((f, i) => (
                <g key={i} transform={`translate(${f.x} ${f.y}) scale(${0.9 + 0.1 * k})`}>
                  <rect x={-FW / 2 - 40 + 12} y={-FH / 2 - 40 + 16} width={FW + 80} height={FH + 80} fill="#000" opacity={0.35} />
                  <rect x={-FW / 2 - 40} y={-FH / 2 - 40} width={FW + 80} height={FH + 80} rx={10} fill="#c9962c" stroke={OUT} strokeWidth={8} />
                  <rect x={-FW / 2 - 20} y={-FH / 2 - 20} width={FW + 40} height={FH + 40} fill="none" stroke="#f6d36a" strokeWidth={6} />
                  <rect x={-FW / 2} y={-FH / 2} width={FW} height={FH} fill="#1a1410" stroke={OUT} strokeWidth={5} />
                  {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy], j) => <circle key={j} cx={sx * (FW / 2 + 40)} cy={sy * (FH / 2 + 40)} r={26} fill="#c9962c" stroke={OUT} strokeWidth={6} />)}
                  <rect x={-150} y={FH / 2 + 56} width={300} height={56} rx={8} fill="#c9a24a" stroke={OUT} strokeWidth={5} />
                  <text x={0} y={FH / 2 + 96} textAnchor="middle" fontFamily={FONT_PRINT} fontWeight={700} fontSize={32} fill="#3a2416" letterSpacing={4}>{i ? 'WATCH NEXT' : 'BEST OF'}</text>
                </g>
              ))}
              {/* sigillo di ceralacca per il pulsante Iscriviti */}
              <g transform={`translate(960 880) scale(${seal}) rotate(${Math.sin(t * 1.2) * 3})`}>
                <path d="M -118 -10 Q -130 -90 -60 -116 Q 10 -138 74 -104 Q 130 -64 120 10 Q 112 92 40 116 Q -50 130 -100 70 Q -126 36 -118 -10 Z" fill="#a3201a" stroke={OUT} strokeWidth={8} />
                <circle r={84} fill="none" stroke="#c9504a" strokeWidth={6} strokeDasharray="10 8" />
              </g>
              {/* comparse */}
              <Rabbit2 x={bunX} y={1040} s={0.32} t={t} phase={bunT > 0 ? bunT * 2.6 : undefined} stride={1.2} fur="white" seed={990} expr="happy" />
              {emuPeek > 0 && (
                <g transform={`translate(${2050 - emuPeek * 260} 1080) rotate(-10) scale(-0.6 0.6)`}>
                  <Emu t={t} expr="sly" head="front" seed={4} shadow={false} look={0.5} />
                </g>
              )}
              {pigT > 0 && pigX > -400 && (
                <g transform={`translate(${pigX} 1050) scale(-0.3 0.3)`}>
                  <Pig fur="black" expr="happy" phase={pigT * 2} t={t} />
                </g>
              )}
            </g>
          ),
        },
      ]}
    />
  );
};


