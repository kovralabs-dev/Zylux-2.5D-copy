import {S} from './cues';

/* Montaggio di "The Emu War" (SOLO DATI): per ogni inquadratura la transizione d'ingresso, centrata sul taglio.
 * Lo usano il montaggio (EmuWar.tsx), la regia degli effetti (Soundtrack.tsx) e il pacchetto CapCut.
 * Transizioni nuove di questo video, nate dagli oggetti dello script:
 *  emu   = un emù passa di corsa vicinissimo alla camera e "pulisce" l'inquadratura
 *  dust  = nuvola di polvere rossa che attraversa lo schermo
 *  wheat = spighe di grano in primo piano che spazzano l'inquadratura
 *  bino  = l'inquadratura si apre nella forma del binocolo
 *  iris  = iris da cartone animato d'epoca (si chiude su un punto e si riapre) */

export type InType = 'cut' | 'dissolve' | 'whip' | 'whipUp' | 'flash' | 'emu' | 'dust' | 'wheat' | 'bino' | 'iris';

export const EDIT: {key: keyof typeof S; type: InType; d: number}[] = [
  {key: 'open', type: 'cut', d: 0},
  {key: 'birds', type: 'cut', d: 0},
  {key: 'lost', type: 'whip', d: 0.22},
  {key: 'herd', type: 'dust', d: 0.5},
  {key: 'farm', type: 'cut', d: 0},
  {key: 'army', type: 'wheat', d: 0.5},
  {key: 'kit', type: 'cut', d: 0},
  {key: 'bino', type: 'whip', d: 0.22},
  {key: 'pov', type: 'bino', d: 0.36},
  {key: 'split', type: 'emu', d: 0.5},
  {key: 'range', type: 'cut', d: 0},
  {key: 'ambush', type: 'whip', d: 0.22},
  {key: 'thousand', type: 'wheat', d: 0.5},
  {key: 'jammed', type: 'cut', d: 0},
  {key: 'truck', type: 'dust', d: 0.5},
  {key: 'outran', type: 'cut', d: 0},
  {key: 'cartoon', type: 'flash', d: 0.16},
  {key: 'observers', type: 'iris', d: 0.6},
  {key: 'leader', type: 'cut', d: 0},
  {key: 'ornith', type: 'whip', d: 0.22},
  {key: 'units', type: 'emu', d: 0.5},
  {key: 'never', type: 'cut', d: 0},
  {key: 'meredith', type: 'dissolve', d: 0.3},
  {key: 'tanks', type: 'cut', d: 0},
  {key: 'win', type: 'whip', d: 0.22},
  {key: 'ran', type: 'wheat', d: 0.5},
  {key: 'loop', type: 'emu', d: 0.5},
];

export const TRANSITIONS = EDIT.slice(1).map((e) => ({at: S[e.key], type: e.type, d: e.d}));
