import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Character} from '../../lib/Character';
import {Plane, Stage3D, cam3At, lookAt, orbit} from '../../lib/Stage3D';

/* Prova del palco 3D: pavimento con sentiero circolare, parete di fondo, Gaia che cammina in tondo. */
export const StageTest: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const C: [number, number, number] = [0, 0, 0];
  const cam = cam3At(t, [
    [0, lookAt([0, -420, 1500], [0, -380, 0], 45)],
    [1.5, lookAt([0, -1900, 300], [0, 0, 0], 50), 'power2.inOut'],
    [3, lookAt(orbit(C, 1300, 60, 700), [0, -300, 0], 45), 'power2.inOut'],
  ]);
  const ang = t * 1.2;
  const gx = Math.sin(ang) * 420;
  const gz = Math.cos(ang) * 420;
  return (
    <AbsoluteFill style={{background: '#0d1512'}}>
      <Stage3D cam={cam} bg="#0d1512">
        {/* pavimento */}
        <Plane w={3000} h={3000} rx={90}>
          <rect width={3000} height={3000} fill="#5a3a24" />
          {Array.from({length: 40}, (_, i) => <line key={i} x1={i * 75} x2={i * 75} y1={0} y2={3000} stroke="#2a190f" strokeWidth={6} />)}
          <circle cx={1500} cy={1500} r={420} fill="none" stroke="#f3d9a0" strokeWidth={26} strokeDasharray="40 30" opacity={0.8} />
          <circle cx={1500} cy={1500} r={700} fill="url(#pool)" />
          <defs>
            <radialGradient id="pool">
              <stop offset="0%" stopColor="#ffe4ad" stopOpacity={0.5} />
              <stop offset="100%" stopColor="#ffe4ad" stopOpacity={0} />
            </radialGradient>
          </defs>
        </Plane>
        {/* parete */}
        <Plane z={-1500} y={-700} w={3000} h={1400}>
          <rect width={3000} height={1400} fill="#24463e" />
          <rect y={1000} width={3000} height={400} fill="#11261f" />
          <circle cx={1900} cy={500} r={110} fill="#f3ead7" stroke="#3a2216" strokeWidth={18} />
        </Plane>
        {/* Gaia (cartonato che guarda la camera) */}
        <Plane x={gx} z={gz} w={700} h={900} anchor="bottom" billboard={cam}>
          <g transform="translate(350 900) scale(0.95)">
            <Character who="gaia" expr="happy" walk={t * 9} />
          </g>
        </Plane>
      </Stage3D>
    </AbsoluteFill>
  );
};
