import {S} from './cues';

/* Montaggio di "The Eyelash Trap" (SOLO DATI): per ogni inquadratura la transizione d'ingresso, centrata sul taglio.
 * Lo usano il montaggio (Eyelash.tsx), la regia degli effetti (Soundtrack.tsx) e il pacchetto CapCut. */

export type InType = 'cut' | 'dissolve' | 'whip' | 'whipUp' | 'flash' | 'zoom' | 'blink' | 'ripple' | 'leak' | 'keyhole' | 'photo' | 'fold';

export const EDIT: {key: keyof typeof S; type: InType; d: number}[] = [
  {key: 'open', type: 'cut', d: 0},
  {key: 'lash', type: 'zoom', d: 0.34},
  {key: 'year', type: 'blink', d: 0.42},
  {key: 'hitler', type: 'whip', d: 0.24},
  {key: 'dress', type: 'cut', d: 0},
  {key: 'chain', type: 'cut', d: 0},
  {key: 'beach', type: 'ripple', d: 0.5},
  {key: 'spies', type: 'whip', d: 0.24},
  {key: 'navy', type: 'cut', d: 0},
  {key: 'london', type: 'whipUp', d: 0.26},
  {key: 'plant', type: 'leak', d: 0.5},
  {key: 'fold', type: 'cut', d: 0},
  {key: 'stranger', type: 'whip', d: 0.22},
  {key: 'slide', type: 'keyhole', d: 0.5},
  {key: 'dry', type: 'cut', d: 0},
  {key: 'photo', type: 'flash', d: 0.22},
  {key: 'soak', type: 'photo', d: 0.5},
  {key: 'back', type: 'ripple', d: 0.36},
  {key: 'perfect', type: 'cut', d: 0},
  {key: 'returned', type: 'whip', d: 0.24},
  {key: 'gone', type: 'cut', d: 0},
  {key: 'telltale', type: 'flash', d: 0.2},
  {key: 'trap', type: 'fold', d: 0.5},
  {key: 'berlin', type: 'whip', d: 0.24},
  {key: 'stare', type: 'cut', d: 0},
  {key: 'loop', type: 'blink', d: 0.42},
];

export const TRANSITIONS = EDIT.slice(1).map((e) => ({at: S[e.key], type: e.type, d: e.d}));
