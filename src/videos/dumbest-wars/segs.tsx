import React from 'react';
import {Admiral, Cannons, EarTease, Gallery, NapProud, NapRun, PigBay, PigReveal, Title} from './Intro';
import {
  Boarding, CommonsScene, CubaMap, Declare, EarCut, EarFlag, EarGone, Guarda, HandBack, JenkinsHelm, KingThreat, MeltMap, NeedReason, Newspapers, NobodyWon, Rank6, SailHome, SeaBattle, Shelf, Sillier,
  Sword, Trade, Uproar,
} from './Jenkins';

/* Disegno di ogni inquadratura (chiave di S → scena). Le transizioni sono in transitions.ts. */
export const SCENES: Record<string, (t: number) => React.ReactNode> = {
  // apertura
  pigBay: (t) => <PigBay t={t} />,
  cannons: (t) => <Cannons t={t} />,
  admiral: (t) => <Admiral t={t} />,
  pigReveal: (t) => <PigReveal t={t} />,
  gallery: (t) => <Gallery t={t} />,
  title: (t) => <Title t={t} />,
  napProud: (t) => <NapProud t={t} />,
  napRun: (t) => <NapRun t={t} />,
  earTease: (t) => <EarTease t={t} />,
  // 6 · Jenkins
  rank6: (t) => <Rank6 t={t} />,
  cubaMap: (t) => <CubaMap t={t} />,
  jenkinsHelm: (t) => <JenkinsHelm t={t} />,
  guarda: (t) => <Guarda t={t} />,
  boarding: (t) => <Boarding t={t} />,
  sword: (t) => <Sword t={t} />,
  earCut: (t) => <EarCut t={t} />,
  handBack: (t) => <HandBack t={t} />,
  kingThreat: (t) => <KingThreat t={t} />,
  sailHome: (t) => <SailHome t={t} />,
  shelf: (t) => <Shelf t={t} />,
  trade: (t) => <Trade t={t} />,
  needReason: (t) => <NeedReason t={t} />,
  commons: (t) => <CommonsScene t={t} />,
  uproar: (t) => <Uproar t={t} />,
  newspapers: (t) => <Newspapers t={t} />,
  declare: (t) => <Declare t={t} />,
  earFlag: (t) => <EarFlag t={t} />,
  seaBattle: (t) => <SeaBattle t={t} />,
  meltMap: (t) => <MeltMap t={t} />,
  nobodyWon: (t) => <NobodyWon t={t} />,
  earGone: (t) => <EarGone t={t} />,
  sillier: (t) => <Sillier t={t} />,
};
