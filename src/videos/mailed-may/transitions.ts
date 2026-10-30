import {S} from './cues';

/* Montaggio di "Mailed May" v3 (SOLO DATI): per ogni inquadratura la transizione d'ingresso, centrata sul taglio.
 * Lo usano il montaggio (MailedMay.tsx), la regia degli effetti (Soundtrack.tsx) e il pacchetto CapCut.
 * Transizioni nuove di questa versione, nate dagli oggetti e dall'inverno dello script:
 *  snow   = una folata di neve riempie lo schermo e si dirada sulla scena nuova (esterni)
 *  lamp   = buio, poi la lampada si accende e illumina la scena nuova (la cucina di notte)
 *  stamp  = il timbro postale si stampa sullo schermo (onde e data) e sotto cambia la scena
 *  train  = la locomotiva passa davanti alla camera tra il vapore
 *  spin   = la prima pagina del giornale gira verso la camera (stile cinegiornale)
 *  zoom   = la camera entra nel francobollo e ne esce sul cartellino di May (il loop) */

export type InType = 'cut' | 'dissolve' | 'whip' | 'whipUp' | 'snow' | 'lamp' | 'stamp' | 'train' | 'spin' | 'zoom';

export const EDIT: {key: keyof typeof S; type: InType; d: number}[] = [
  {key: 'open', type: 'cut', d: 0},
  {key: 'ticket', type: 'whip', d: 0.22},
  {key: 'year', type: 'snow', d: 0.55},
  {key: 'may', type: 'dissolve', d: 0.3},
  {key: 'map', type: 'whip', d: 0.22},
  {key: 'rules', type: 'lamp', d: 0.5},
  {key: 'limit', type: 'cut', d: 0},
  {key: 'weigh', type: 'whip', d: 0.22},
  {key: 'nothing', type: 'whipUp', d: 0.24},
  {key: 'look', type: 'cut', d: 0},
  {key: 'stamps', type: 'stamp', d: 0.5},
  {key: 'coat', type: 'cut', d: 0},
  {key: 'better', type: 'whipUp', d: 0.24},
  {key: 'paperwork', type: 'cut', d: 0},
  {key: 'form', type: 'cut', d: 0},
  {key: 'chicks', type: 'whip', d: 0.2},
  {key: 'train', type: 'train', d: 0.7},
  {key: 'mailcar', type: 'cut', d: 0},
  {key: 'cousin', type: 'whip', d: 0.22},
  {key: 'door', type: 'snow', d: 0.55},
  {key: 'papers', type: 'spin', d: 0.6},
  {key: 'ban', type: 'whip', d: 0.22},
  {key: 'spell', type: 'cut', d: 0},
  {key: 'special', type: 'dissolve', d: 0.35},
  {key: 'loop', type: 'zoom', d: 0.6},
];
