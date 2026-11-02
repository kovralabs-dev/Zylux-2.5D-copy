import {S} from './cues';

/* Montaggio di "Space Helmet" (SOLO DATI): per ogni inquadratura la transizione d'ingresso, centrata sul taglio.
 * Lo usano il montaggio (SpaceHelmet.tsx), la regia degli effetti (Soundtrack.tsx) e il pacchetto CapCut.
 * Transizioni nuove, nate dagli oggetti della storia:
 *  radio = disturbo radio: righe di scansione, fruscio e sdoppiamento RGB (controllo missione, equipaggio, risposta)
 *  roll  = l'inquadratura si capovolge di 180° come l'astronauta (la Terra finisce in alto)
 *  glow  = la luce calda del portello invade lo schermo e svela l'airlock
 *  iris  = il portello rotondo si chiude come un diaframma e si riapre sul manometro
 *  drop  = la camera entra nella sfera d'acqua e ne esce dentro il casco dell'apertura (il loop) */

export type InType = 'cut' | 'dissolve' | 'whip' | 'whipUp' | 'radio' | 'roll' | 'glow' | 'iris' | 'drop';

export const EDIT: {key: keyof typeof S; type: InType; d: number}[] = [
  {key: 'open', type: 'cut', d: 0},
  {key: 'cant', type: 'cut', d: 0},
  {key: 'outside', type: 'cut', d: 0},
  {key: 'houston', type: 'radio', d: 0.3},
  {key: 'handrail', type: 'whip', d: 0.22},
  {key: 'antenna', type: 'dissolve', d: 0.25},
  {key: 'flip', type: 'cut', d: 0},
  {key: 'nose', type: 'roll', d: 0.4},
  {key: 'shake', type: 'cut', d: 0},
  {key: 'sticks', type: 'dissolve', d: 0.25},
  {key: 'sunset', type: 'whipUp', d: 0.24},
  {key: 'reach', type: 'dissolve', d: 0.3},
  {key: 'crew', type: 'radio', d: 0.3},
  {key: 'reply', type: 'radio', d: 0.26},
  {key: 'tug', type: 'cut', d: 0},
  {key: 'tether', type: 'whip', d: 0.22},
  {key: 'follow', type: 'dissolve', d: 0.3},
  {key: 'rails', type: 'cut', d: 0},
  {key: 'airlock', type: 'glow', d: 0.45},
  {key: 'hatch', type: 'cut', d: 0},
  {key: 'pressure', type: 'iris', d: 0.45},
  {key: 'equal', type: 'whip', d: 0.22},
  {key: 'wipe', type: 'cut', d: 0},
  {key: 'loop', type: 'drop', d: 0.5},
];
