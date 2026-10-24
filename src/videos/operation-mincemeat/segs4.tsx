import React from 'react';
import {
  Berlin76, Chain82, Churchill84, Darkroom75, Fish86, Gone78, HitlerMap83, Navy68, Ordinary81, Panic73, Pressure74, Push70, Question87, Radio71, Serious80, Someone79,
  Swallowed85, Telegram72, Trap77, Twist67, Wait69,
} from './Part4';
import {ScenePanzer} from './Scenes3D';

/* Disegno delle inquadrature della PARTE 4 (le transizioni sono in transitions.ts). */
export const SCENES4: Record<string, (t: number) => React.ReactNode> = {
  twist: (t) => <Twist67 t={t} />,
  navy: (t) => <Navy68 t={t} />,
  wait: (t) => <Wait69 t={t} />,
  push: (t) => <Push70 t={t} />,
  radio: (t) => <Radio71 t={t} />,
  telegram: (t) => <Telegram72 t={t} />,
  panic: (t) => <Panic73 t={t} />,
  pressure: (t) => <Pressure74 t={t} />,
  darkroom: (t) => <Darkroom75 t={t} />,
  berlin: (t) => <Berlin76 t={t} />,
  trap: (t) => <Trap77 t={t} />,
  gone: (t) => <Gone78 t={t} />,
  someone: (t) => <Someone79 t={t} />,
  serious: (t) => <Serious80 t={t} />,
  ordinary: (t) => <Ordinary81 t={t} />,
  chain: (t) => <Chain82 t={t} />,
  hitlerMap: (t) => <HitlerMap83 t={t} />,
  panzer: (t) => <ScenePanzer t={t} />,
  churchill2: (t) => <Churchill84 t={t} />,
  swallowed: (t) => <Swallowed85 t={t} />,
  fish: (t) => <Fish86 t={t} />,
  question: (t) => <Question87 t={t} />,
};
