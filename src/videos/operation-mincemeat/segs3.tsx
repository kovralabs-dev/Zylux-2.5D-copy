import React from 'react';
import {
  Autopsy62, Canister50, DeadOfficer61, Deck57, Dock54, FloatBrief59b, Fisherman60, Funeral65, Label51, Lunch63, Never66, Periscope56, Psalm58, Route53, Slide59, Van52,
  Verdict64, Weather55,
} from './Part3';
import {SceneDepart, SceneSlipped, SceneSurface} from './Scenes3D';

/* Disegno delle inquadrature della PARTE 3 (le transizioni sono in transitions.ts). */
export const SCENES3: Record<string, (t: number) => React.ReactNode> = {
  canister: (t) => <Canister50 t={t} />,
  label: (t) => <Label51 t={t} />,
  van: (t) => <Van52 t={t} />,
  route: (t) => <Route53 t={t} />,
  dock: (t) => <Dock54 t={t} />,
  weather: (t) => <Weather55 t={t} />,
  sea3d: (t) => <SceneDepart t={t} />,
  surface: (t) => <SceneSurface t={t} />,
  huelvaView: (t) => <Periscope56 t={t} />,
  deck: (t) => <Deck57 t={t} />,
  psalm: (t) => <Psalm58 t={t} />,
  slide: (t) => <Slide59 t={t} />,
  floatBrief: (t) => <FloatBrief59b t={t} />,
  slipped: (t) => <SceneSlipped t={t} />,
  fisherman: (t) => <Fisherman60 t={t} />,
  deadOfficer: (t) => <DeadOfficer61 t={t} />,
  autopsy: (t) => <Autopsy62 t={t} />,
  lunch: (t) => <Lunch63 t={t} />,
  verdict: (t) => <Verdict64 t={t} />,
  funeral: (t) => <Funeral65 t={t} />,
  never: (t) => <Never66 t={t} />,
};
