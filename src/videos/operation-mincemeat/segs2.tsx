import React from 'react';
import {
  Alexander44, Bait42, Bank39, Checklist26, Condition32, Coroner29, Fake48, Father40, General43, Glyndwr30, Greece45, Hardest49, IdCard34, LampOut31, Litter35, Mountbatten46,
  Pam36, Photo37, Receipt38, Sardines47, SpDoctor27, Spilsbury28, Stranger33, Underwear41,
} from './Part2';

/* Disegno delle inquadrature della PARTE 2 (le transizioni sono in transitions.ts). */
export const SCENES2: Record<string, (t: number) => React.ReactNode> = {
  checklist: (t) => <Checklist26 t={t} />,
  spDoctor: (t) => <SpDoctor27 t={t} />,
  spilsbury: (t) => <Spilsbury28 t={t} />,
  coroner: (t) => <Coroner29 t={t} />,
  glyndwr: (t) => <Glyndwr30 t={t} />,
  lampOut: (t) => <LampOut31 t={t} />,
  condition: (t) => <Condition32 t={t} />,
  stranger: (t) => <Stranger33 t={t} />,
  idcard: (t) => <IdCard34 t={t} />,
  litter: (t) => <Litter35 t={t} />,
  pam: (t) => <Pam36 t={t} />,
  photo: (t) => <Photo37 t={t} />,
  receipt: (t) => <Receipt38 t={t} />,
  bank: (t) => <Bank39 t={t} />,
  father: (t) => <Father40 t={t} />,
  underwear: (t) => <Underwear41 t={t} />,
  bait: (t) => <Bait42 t={t} />,
  general: (t) => <General43 t={t} />,
  alexander: (t) => <Alexander44 t={t} />,
  greece: (t) => <Greece45 t={t} />,
  mountbatten: (t) => <Mountbatten46 t={t} />,
  sardines: (t) => <Sardines47 t={t} />,
  fake: (t) => <Fake48 t={t} />,
  hardest: (t) => <Hardest49 t={t} />,
};
