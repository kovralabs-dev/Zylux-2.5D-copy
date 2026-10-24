import React from 'react';
import {
  Alive103, Battle88, Book93, Cemetery92, EndScreen106, Engrave98, FlemingEnd101, Hidden96, Historian97, Homeless100, Inscription99, Marquee94, PlayDead104, Rommel91,
  SecretName95, Shot102, Subscribe105, Worry90, Wrong89,
} from './Part5';
import {SceneFallen, SceneInvasion, SceneKursk} from './Scenes3D';

/* Disegno delle inquadrature della PARTE 5 (le transizioni sono in transitions.ts). */
export const SCENES5: Record<string, (t: number) => React.ReactNode> = {
  invasion: (t) => <SceneInvasion t={t} />,
  battle: (t) => <Battle88 t={t} />,
  wrong: (t) => <Wrong89 t={t} />,
  fallen: (t) => <SceneFallen t={t} />,
  worry: (t) => <Worry90 t={t} />,
  rommel: (t) => <Rommel91 t={t} />,
  kursk: (t) => <SceneKursk t={t} />,
  cemetery: (t) => <Cemetery92 t={t} />,
  book: (t) => <Book93 t={t} />,
  marquee: (t) => <Marquee94 t={t} />,
  secretName: (t) => <SecretName95 t={t} />,
  hidden: (t) => <Hidden96 t={t} />,
  historian: (t) => <Historian97 t={t} />,
  engrave: (t) => <Engrave98 t={t} />,
  inscription: (t) => <Inscription99 t={t} />,
  homeless: (t) => <Homeless100 t={t} />,
  flemingEnd: (t) => <FlemingEnd101 t={t} />,
  shot: (t) => <Shot102 t={t} />,
  alive: (t) => <Alive103 t={t} />,
  playDead: (t) => <PlayDead104 t={t} />,
  subscribe: (t) => <Subscribe105 t={t} />,
  endscreen: (t) => <EndScreen106 t={t} />,
};
