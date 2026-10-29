import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Character, CharProps} from '../../lib/Character';
import {ARMS_UP, CHIN_R, HANDS_HIPS, HOLD_R, HUG, POINT_R, Pose, REST, SHRUG, WAVE_R, poseAt} from '../../lib/pose';

/* Foglio di controllo del cast del 1914 e delle pose del rig v2 (composition "may-sheet"). */
const cell = (x: number, y: number, s: number, node: React.ReactNode, label: string) => (
  <g transform={`translate(${x} ${y})`}>
    <line x1={-120} x2={120} y1={0} y2={0} stroke="#7a5a3a" strokeWidth={3} />
    <g transform={`scale(${s})`}>{node}</g>
    <text x={0} y={30} textAnchor="middle" fontSize={22} fill="#3a2a1e" fontFamily="sans-serif">{label}</text>
  </g>
);

export const MaySheet: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const xs = [140, 400, 660, 920];
  const cast: [CharProps['who'], boolean][] = [['may', true], ['mom1914', false], ['dad1914', false], ['clerk1914', false], ['cousin1914', false], ['grandma1914', false], ['grandpa1914', false], ['postmaster1914', false]];
  const poses: [string, Pose][] = [['rest', REST], ['hands hips', HANDS_HIPS], ['arms up', ARMS_UP], ['shrug', SHRUG], ['wave', WAVE_R], ['point', POINT_R], ['hug', HUG], ['chin', CHIN_R], ['hold', HOLD_R], ['squat', {squat: 0.5, armL: 30, armR: 30, elbowL: -40, elbowR: -40}], ['lean+hip', {lean: -8, hip: 30, kneeR: 30, footR: 18}], ['kick', {footR: 60, kneeR: 50, hip: -18, armL: 40, elbowL: 30}]];
  // timbro: carica (anticipazione) → colpo (snap) → assestamento
  const slam = poseAt(t, [[0, {armR: 20, elbowR: -60, squat: 0, lean: 0}], [0.35, {armR: 150, elbowR: 30, squat: 0.05, lean: -4}, 'out'], [0.5, {armR: 40, elbowR: -30, squat: 0.25, lean: 6}, 'snap'], [0.9, {armR: 34, elbowR: -50, squat: 0.05, lean: 2}, 'spring']]);
  return (
    <AbsoluteFill style={{background: '#efe7da'}}>
      <svg width={1080} height={1920}>
        {cast.map(([w, kid], i) => cell(xs[i % 4], 290 + Math.floor(i / 4) * 280, 0.3, <Character who={w} expr={i % 2 ? 'happy' : 'neutral'} kid={kid} />, w))}
        {poses.map(([n, p], i) => cell(xs[i % 4], 870 + Math.floor(i / 4) * 280, 0.3, <Character who={i % 3 === 0 ? 'may' : 'dad1914'} kid={i % 3 === 0} expr="neutral" {...p} />, n))}
        {cell(270, 1860, 0.5, <Character who="clerk1914" expr="sly" {...slam} />, `slam ${t.toFixed(2)}`)}
        {cell(xs[2], 1860, 0.3, <Character who="may" kid expr="happy" tilt={12} />, 'tilt 12')}
        {cell(xs[3], 1860, 0.3, <Character who="cousin1914" expr="happy" walk={t * 7} side={1} />, 'side walk')}
      </svg>
    </AbsoluteFill>
  );
};
