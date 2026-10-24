import React from 'react';
import {S} from './cues';
import {
  Autopsy62, Canister50, DeadOfficer61, Deck57, Dock54, FloatBrief59b, Fisherman60, Funeral65, Label51, Lunch63, Never66, Periscope56, Psalm58, Route53, Slide59, Van52,
  Verdict64, Weather55,
} from './Part3';
import {SceneDepart, SceneSlipped, SceneSurface} from './Scenes3D';
import type {Seg} from './segTypes';

/* Montaggio della PARTE 3. */
export const SEGS3: Seg[] = [
  {start: S.canister, render: (t) => <Canister50 t={t} />, in: {type: 'dip', d: 0.35}},
  {start: S.label, render: (t) => <Label51 t={t} />, in: {type: 'whip', d: 0.24}},
  {start: S.van, render: (t) => <Van52 t={t} />, in: {type: 'dip', d: 0.3}},
  {start: S.route, render: (t) => <Route53 t={t} />, in: {type: 'paper', d: 0.38}},
  {start: S.dock, render: (t) => <Dock54 t={t} />, in: {type: 'dissolve', d: 0.35}},
  {start: S.weather, render: (t) => <Weather55 t={t} />, in: {type: 'cut'}},
  {start: S.sea3d, render: (t) => <SceneDepart t={t} />, in: {type: 'wave', d: 0.5}},
  {start: S.surface, render: (t) => <SceneSurface t={t} />, in: {type: 'dip', d: 0.5}},
  {start: S.huelvaView, render: (t) => <Periscope56 t={t} />, in: {type: 'periscope', d: 0.6}},
  {start: S.deck, render: (t) => <Deck57 t={t} />, in: {type: 'dip', d: 0.3}},
  {start: S.psalm, render: (t) => <Psalm58 t={t} />, in: {type: 'dissolve', d: 0.3}},
  {start: S.slide, render: (t) => <Slide59 t={t} />, in: {type: 'dip', d: 0.35}},
  {start: S.floatBrief, render: (t) => <FloatBrief59b t={t} />, in: {type: 'dissolve', d: 0.3}},
  {start: S.slipped, render: (t) => <SceneSlipped t={t} />, in: {type: 'cut'}},
  {start: S.fisherman, render: (t) => <Fisherman60 t={t} />, in: {type: 'flash', d: 0.35}},
  {start: S.deadOfficer, render: (t) => <DeadOfficer61 t={t} />, in: {type: 'cut'}},
  {start: S.autopsy, render: (t) => <Autopsy62 t={t} />, in: {type: 'whip', d: 0.24}},
  {start: S.lunch, render: (t) => <Lunch63 t={t} />, in: {type: 'cut'}},
  {start: S.verdict, render: (t) => <Verdict64 t={t} />, in: {type: 'paper', d: 0.3}},
  {start: S.funeral, render: (t) => <Funeral65 t={t} />, in: {type: 'dip', d: 0.4}},
  {start: S.never, render: (t) => <Never66 t={t} />, in: {type: 'dissolve', d: 0.35}},
];
