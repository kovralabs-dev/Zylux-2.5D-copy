import {S} from './cues';

/* Montaggio di "Mailed May" (SOLO DATI): per ogni inquadratura la transizione d'ingresso, centrata sul taglio.
 * Lo usano il montaggio (MailedMay.tsx), la regia degli effetti (Soundtrack.tsx) e il pacchetto CapCut.
 * Transizioni nuove di questo video, nate dagli oggetti dello script:
 *  postcard = l'inquadratura si gira come una cartolina e dietro c'è quella nuova
 *  envelope = il lembo di una busta si chiude sullo schermo e si riapre sulla scena nuova
 *  stamp    = il timbro postale (cerchio con le onde) si stampa sullo schermo e "cancella" la scena vecchia
 *  train    = la locomotiva passa davanti alla camera tra sbuffi di vapore
 *  tag      = il cartellino di spedizione di May dondola davanti alla camera */

export type InType = 'cut' | 'dissolve' | 'whip' | 'whipUp' | 'flash' | 'postcard' | 'envelope' | 'stamp' | 'train' | 'tag';

export const EDIT: {key: keyof typeof S; type: InType; d: number}[] = [
  {key: 'open', type: 'cut', d: 0},
  {key: 'ticket', type: 'whip', d: 0.22},
  {key: 'year', type: 'postcard', d: 0.6},
  {key: 'trip', type: 'whip', d: 0.22},
  {key: 'rules', type: 'envelope', d: 0.6},
  {key: 'limit', type: 'cut', d: 0},
  {key: 'weigh', type: 'whip', d: 0.22},
  {key: 'nothing', type: 'cut', d: 0},
  {key: 'stamps', type: 'stamp', d: 0.5},
  {key: 'better', type: 'whipUp', d: 0.24},
  {key: 'paperwork', type: 'cut', d: 0},
  {key: 'chicks', type: 'whip', d: 0.22},
  {key: 'train', type: 'train', d: 0.7},
  {key: 'mailcar', type: 'cut', d: 0},
  {key: 'cousin', type: 'whip', d: 0.22},
  {key: 'door', type: 'dissolve', d: 0.25},
  {key: 'others', type: 'postcard', d: 0.6},
  {key: 'ban', type: 'stamp', d: 0.5},
  {key: 'special', type: 'envelope', d: 0.6},
  {key: 'loop', type: 'tag', d: 0.6},
];
