import React from 'react';
import {S} from './cues';
import {
  Berlin76, Chain82, Churchill84, Darkroom75, Fish86, Gone78, HitlerMap83, Navy68, Ordinary81, Panic73, Pressure74, Push70, Question87, Radio71, Serious80, Someone79,
  Swallowed85, Telegram72, Trap77, Twist67, Wait69,
} from './Part4';
import {ScenePanzer} from './Scenes3D';
import type {Seg} from './segTypes';

/* Montaggio della PARTE 4. */
export const SEGS4: Seg[] = [
  {start: S.twist, render: (t) => <Twist67 t={t} />, in: {type: 'whip', d: 0.26}},
  {start: S.navy, render: (t) => <Navy68 t={t} />, in: {type: 'cut'}},
  {start: S.wait, render: (t) => <Wait69 t={t} />, in: {type: 'paper', d: 0.38}},
  {start: S.push, render: (t) => <Push70 t={t} />, in: {type: 'dissolve', d: 0.3}},
  {start: S.radio, render: (t) => <Radio71 t={t} />, in: {type: 'whipUp', d: 0.28}},
  {start: S.telegram, render: (t) => <Telegram72 t={t} />, in: {type: 'paper', d: 0.38}},
  {start: S.panic, render: (t) => <Panic73 t={t} />, in: {type: 'flash', d: 0.28}},
  {start: S.pressure, render: (t) => <Pressure74 t={t} />, in: {type: 'whip', d: 0.26}},
  {start: S.darkroom, render: (t) => <Darkroom75 t={t} />, in: {type: 'dip', d: 0.35}},
  {start: S.berlin, render: (t) => <Berlin76 t={t} />, in: {type: 'shutter', d: 0.45}},
  {start: S.trap, render: (t) => <Trap77 t={t} />, in: {type: 'whip', d: 0.26}},
  {start: S.gone, render: (t) => <Gone78 t={t} />, in: {type: 'dissolve', d: 0.3}},
  {start: S.someone, render: (t) => <Someone79 t={t} />, in: {type: 'cut'}},
  {start: S.serious, render: (t) => <Serious80 t={t} />, in: {type: 'dip', d: 0.3}},
  {start: S.ordinary, render: (t) => <Ordinary81 t={t} />, in: {type: 'cut'}},
  {start: S.chain, render: (t) => <Chain82 t={t} />, in: {type: 'whipUp', d: 0.28}},
  {start: S.hitlerMap, render: (t) => <HitlerMap83 t={t} />, in: {type: 'flash', d: 0.28}},
  {start: S.panzer, render: (t) => <ScenePanzer t={t} />, in: {type: 'whipUp', d: 0.3}},
  {start: S.churchill2, render: (t) => <Churchill84 t={t} />, in: {type: 'paper', d: 0.38}},
  {start: S.swallowed, render: (t) => <Swallowed85 t={t} />, in: {type: 'cut'}},
  {start: S.fish, render: (t) => <Fish86 t={t} />, in: {type: 'wave', d: 0.5}},
  {start: S.question, render: (t) => <Question87 t={t} />, in: {type: 'dip', d: 0.35}},
];
