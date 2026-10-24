import React from 'react';
import {S} from './cues';
import {
  Alexander44, Bait42, Bank39, Checklist26, Condition32, Coroner29, Fake48, Father40, General43, Glyndwr30, Greece45, Hardest49, IdCard34, LampOut31, Litter35, Mountbatten46,
  Pam36, Photo37, Receipt38, Sardines47, SpDoctor27, Spilsbury28, Stranger33, Underwear41,
} from './Part2';
import type {Seg} from './segTypes';

/* Montaggio della PARTE 2. */
export const SEGS2: Seg[] = [
  {start: S.checklist, render: (t) => <Checklist26 t={t} />, in: {type: 'paper', d: 0.38}},
  {start: S.spDoctor, render: (t) => <SpDoctor27 t={t} />, in: {type: 'whip', d: 0.24}},
  {start: S.spilsbury, render: (t) => <Spilsbury28 t={t} />, in: {type: 'dissolve', d: 0.3}},
  {start: S.coroner, render: (t) => <Coroner29 t={t} />, in: {type: 'whipL', d: 0.24}},
  {start: S.glyndwr, render: (t) => <Glyndwr30 t={t} />, in: {type: 'dip', d: 0.4}},
  {start: S.lampOut, render: (t) => <LampOut31 t={t} />, in: {type: 'dissolve', d: 0.3}},
  {start: S.condition, render: (t) => <Condition32 t={t} />, in: {type: 'dip', d: 0.4}},
  {start: S.stranger, render: (t) => <Stranger33 t={t} />, in: {type: 'folder', d: 0.55, label: 'CAPT. W. MARTIN'}},
  {start: S.idcard, render: (t) => <IdCard34 t={t} />, in: {type: 'flash', d: 0.28}},
  {start: S.litter, render: (t) => <Litter35 t={t} />, in: {type: 'paper', d: 0.38}},
  {start: S.pam, render: (t) => <Pam36 t={t} />, in: {type: 'whip', d: 0.24}},
  {start: S.photo, render: (t) => <Photo37 t={t} />, in: {type: 'cut'}},
  {start: S.receipt, render: (t) => <Receipt38 t={t} />, in: {type: 'whip', d: 0.22}},
  {start: S.bank, render: (t) => <Bank39 t={t} />, in: {type: 'whip', d: 0.22}},
  {start: S.father, render: (t) => <Father40 t={t} />, in: {type: 'whip', d: 0.22}},
  {start: S.underwear, render: (t) => <Underwear41 t={t} />, in: {type: 'flash', d: 0.28}},
  {start: S.bait, render: (t) => <Bait42 t={t} />, in: {type: 'wave', d: 0.5}},
  {start: S.general, render: (t) => <General43 t={t} />, in: {type: 'dip', d: 0.3}},
  {start: S.alexander, render: (t) => <Alexander44 t={t} />, in: {type: 'paper', d: 0.38}},
  {start: S.greece, render: (t) => <Greece45 t={t} />, in: {type: 'whipUp', d: 0.26}},
  {start: S.mountbatten, render: (t) => <Mountbatten46 t={t} />, in: {type: 'paper', d: 0.38}},
  {start: S.sardines, render: (t) => <Sardines47 t={t} />, in: {type: 'whip', d: 0.24}},
  {start: S.fake, render: (t) => <Fake48 t={t} />, in: {type: 'dissolve', d: 0.25}},
  {start: S.hardest, render: (t) => <Hardest49 t={t} />, in: {type: 'dip', d: 0.3}},
];
