import {S} from './cues';

/* Montaggio di "Napoleon and the Bunnies" (SOLO DATI): per ogni inquadratura la transizione d'ingresso, centrata sul taglio.
 * Lo usano il montaggio (NapoleonBunnies.tsx), la regia degli effetti (Soundtrack.tsx) e il pacchetto CapCut.
 * Transizioni nuove di questo video, nate dagli oggetti dello script:
 *  flag   = il tricolore che sventola attraversa lo schermo e scopre l'inquadratura nuova
 *  hat    = il bicorno di Napoleone cala sulla camera, poi si alza e ne salta fuori un coniglio ("il coniglio dal cappello")
 *  cage   = la porta a listelli di una gabbia riempie lo schermo, si sgancia e cade in avanti aprendosi sulla scena
 *  burrow = si entra nella tana del coniglio (buco di terra che si allarga) e si esce nel ricordo
 *  ink    = una macchia d'inchiostro delle memorie si allarga e diventa la mappa della battaglia */

export type InType = 'cut' | 'dissolve' | 'whip' | 'whipUp' | 'flash' | 'flag' | 'hat' | 'cage' | 'burrow' | 'ink';

export const EDIT: {key: keyof typeof S; type: InType; d: number}[] = [
  {key: 'open', type: 'cut', d: 0},
  {key: 'year', type: 'flag', d: 0.5},
  {key: 'russia', type: 'cut', d: 0},
  {key: 'berthier', type: 'whip', d: 0.22},
  {key: 'idea', type: 'cut', d: 0},
  {key: 'poster', type: 'cut', d: 0},
  {key: 'cages', type: 'hat', d: 0.6},
  {key: 'gun', type: 'whip', d: 0.22},
  {key: 'doors', type: 'cage', d: 0.5},
  {key: 'stare', type: 'cut', d: 0},
  {key: 'charge', type: 'cut', d: 0},
  {key: 'twist', type: 'flash', d: 0.16},
  {key: 'wild', type: 'whip', d: 0.22},
  {key: 'farm', type: 'burrow', d: 0.6},
  {key: 'hungry', type: 'cut', d: 0},
  {key: 'dinner', type: 'dissolve', d: 0.25},
  {key: 'whips', type: 'whip', d: 0.22},
  {key: 'nothing', type: 'cut', d: 0},
  {key: 'memoir', type: 'whipUp', d: 0.26},
  {key: 'flank', type: 'ink', d: 0.6},
  {key: 'army', type: 'cut', d: 0},
  {key: 'painting', type: 'whip', d: 0.22},
  {key: 'carriage', type: 'flag', d: 0.5},
  {key: 'waterloo', type: 'cut', d: 0},
  {key: 'hair', type: 'whipUp', d: 0.24},
  {key: 'ears', type: 'cut', d: 0},
  {key: 'loop', type: 'hat', d: 0.5},
];
