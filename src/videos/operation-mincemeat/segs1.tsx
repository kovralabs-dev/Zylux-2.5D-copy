import React from 'react';
import {
  Archive12, Bluff11, Briefcase23, Cholm21, Churchill8, Dummy2, Dusted19, Fleming18, FoolHitler5, Godfrey13, HitlerTroops9, Idea28_15, Massacre10, Montagu20, NeedBody25, Novel17,
  Open1, Panels16, Problem7, Redact3, SpyMovie24, Title4, Trout14,
} from './Part1';
import {SceneMap1, ScenePlan} from './Scenes3D';

/* Disegno delle inquadrature della PARTE 1 (le transizioni sono in transitions.ts). */
export const SCENES1: Record<string, (t: number) => React.ReactNode> = {
  open: (t) => <Open1 t={t} />,
  dummy: (t) => <Dummy2 t={t} />,
  redact: (t) => <Redact3 t={t} />,
  title: (t) => <Title4 t={t} />,
  foolHitler: (t) => <FoolHitler5 t={t} />,
  map1: (t) => <SceneMap1 t={t} />,
  problem: (t) => <Problem7 t={t} />,
  churchill1: (t) => <Churchill8 t={t} />,
  hitlerTroops: (t) => <HitlerTroops9 t={t} />,
  massacre: (t) => <Massacre10 t={t} />,
  bluff: (t) => <Bluff11 t={t} />,
  archive: (t) => <Archive12 t={t} />,
  godfrey: (t) => <Godfrey13 t={t} />,
  trout: (t) => <Trout14 t={t} />,
  idea28: (t) => <Idea28_15 t={t} />,
  panels: (t) => <Panels16 t={t} />,
  novel: (t) => <Novel17 t={t} />,
  fleming: (t) => <Fleming18 t={t} />,
  dusted: (t) => <Dusted19 t={t} />,
  montagu: (t) => <Montagu20 t={t} />,
  cholm: (t) => <Cholm21 t={t} />,
  plan: (t) => <ScenePlan t={t} />,
  briefcase: (t) => <Briefcase23 t={t} />,
  spyMovie: (t) => <SpyMovie24 t={t} />,
  needBody: (t) => <NeedBody25 t={t} />,
};
