import React from 'react';
import {S} from './cues';
import {
  Archive12, Bluff11, Briefcase23, Cholm21, Churchill8, Dummy2, Dusted19, Fleming18, FoolHitler5, Godfrey13, HitlerTroops9, Idea28_15, Massacre10, Montagu20, NeedBody25, Novel17,
  Open1, Panels16, Problem7, Redact3, SpyMovie24, Title4, Trout14,
} from './Part1';
import {SceneMap1, ScenePlan} from './Scenes3D';
import type {Seg} from './segTypes';

/* Montaggio della PARTE 1. */
export const SEGS1: Seg[] = [
  {start: S.open, render: (t) => <Open1 t={t} />},
  {start: S.dummy, render: (t) => <Dummy2 t={t} />, in: {type: 'dip', d: 0.3}},
  {start: S.redact, render: (t) => <Redact3 t={t} />, in: {type: 'whip', d: 0.24}},
  {start: S.title, render: (t) => <Title4 t={t} />, in: {type: 'stamp', d: 0.42, label: 'TOP SECRET'}},
  {start: S.foolHitler, render: (t) => <FoolHitler5 t={t} />, in: {type: 'flash', d: 0.3}},
  {start: S.map1, render: (t) => <SceneMap1 t={t} />, in: {type: 'whipUp', d: 0.3}},
  {start: S.problem, render: (t) => <Problem7 t={t} />, in: {type: 'whip', d: 0.26}},
  {start: S.churchill1, render: (t) => <Churchill8 t={t} />, in: {type: 'paper', d: 0.4}},
  {start: S.hitlerTroops, render: (t) => <HitlerTroops9 t={t} />, in: {type: 'whipL', d: 0.24}},
  {start: S.massacre, render: (t) => <Massacre10 t={t} />, in: {type: 'cut'}},
  {start: S.bluff, render: (t) => <Bluff11 t={t} />, in: {type: 'dip', d: 0.35}},
  {start: S.archive, render: (t) => <Archive12 t={t} />, in: {type: 'dissolve', d: 0.3}},
  {start: S.godfrey, render: (t) => <Godfrey13 t={t} />, in: {type: 'flash', d: 0.3}},
  {start: S.trout, render: (t) => <Trout14 t={t} />, in: {type: 'paper', d: 0.38}},
  {start: S.idea28, render: (t) => <Idea28_15 t={t} />, in: {type: 'cut'}},
  {start: S.panels, render: (t) => <Panels16 t={t} />, in: {type: 'whip', d: 0.26}},
  {start: S.novel, render: (t) => <Novel17 t={t} />, in: {type: 'dissolve', d: 0.25}},
  {start: S.fleming, render: (t) => <Fleming18 t={t} />, in: {type: 'cut'}},
  {start: S.dusted, render: (t) => <Dusted19 t={t} />, in: {type: 'dip', d: 0.3}},
  {start: S.montagu, render: (t) => <Montagu20 t={t} />, in: {type: 'folder', d: 0.55, label: 'EWEN MONTAGU'}},
  {start: S.cholm, render: (t) => <Cholm21 t={t} />, in: {type: 'whip', d: 0.26}},
  {start: S.plan, render: (t) => <ScenePlan t={t} />, in: {type: 'whipUp', d: 0.3}},
  {start: S.briefcase, render: (t) => <Briefcase23 t={t} />, in: {type: 'shutter', d: 0.45}},
  {start: S.spyMovie, render: (t) => <SpyMovie24 t={t} />, in: {type: 'flash', d: 0.28}},
  {start: S.needBody, render: (t) => <NeedBody25 t={t} />, in: {type: 'whip', d: 0.24}},
];
