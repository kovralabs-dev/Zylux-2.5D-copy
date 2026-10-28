import {S} from './cues';

/* Montaggio di "The Great Moon Hoax" (SOLO DATI): per ogni inquadratura la transizione d'ingresso, centrata sul taglio.
 * Lo usano il montaggio (MoonHoax.tsx), la regia degli effetti (Soundtrack.tsx) e il pacchetto CapCut.
 * Transizioni nuove di questo video, nate dagli oggetti dello script:
 *  press = il piano della pressa da stampa cala sullo schermo e si rialza: sotto c'è la pagina nuova, ancora fresca d'inchiostro
 *  spin  = la prima pagina che gira vorticosa verso la camera (come nei vecchi film) e si apre sull'inquadratura nuova
 *  iris  = l'oculare del telescopio: un cerchio d'ottone si chiude sulla scena e si riapre sulla Luna
 *  bat   = un uomo-pipistrello passa davanti alla camera e le sue ali coprono lo schermo
 *  burn  = la carta del giornale prende fuoco da un punto e brucia scoprendo la scena nuova
 *  paper = si entra nell'illustrazione della prima pagina (loop finale) */

export type InType = 'cut' | 'dissolve' | 'whip' | 'whipUp' | 'flash' | 'press' | 'spin' | 'iris' | 'bat' | 'burn' | 'paper';

export const EDIT: {key: keyof typeof S; type: InType; d: number}[] = [
  {key: 'open', type: 'cut', d: 0},
  {key: 'crowd', type: 'whip', d: 0.22},
  {key: 'year', type: 'press', d: 0.5},
  {key: 'herschel', type: 'whip', d: 0.22},
  {key: 'point', type: 'cut', d: 0},
  {key: 'report', type: 'spin', d: 0.7},
  {key: 'unicorns', type: 'iris', d: 0.5},
  {key: 'beavers', type: 'whip', d: 0.22},
  {key: 'manbats', type: 'bat', d: 0.55},
  {key: 'temple', type: 'cut', d: 0},
  {key: 'fight', type: 'spin', d: 0.7},
  {key: 'poe', type: 'whip', d: 0.22},
  {key: 'poeIdea', type: 'cut', d: 0},
  {key: 'crazy', type: 'flash', d: 0.16},
  {key: 'real', type: 'cut', d: 0},
  {key: 'cape', type: 'whipUp', d: 0.26},
  {key: 'ended', type: 'press', d: 0.5},
  {key: 'lens', type: 'dissolve', d: 0.25},
  {key: 'fire', type: 'cut', d: 0},
  {key: 'sunmoon', type: 'burn', d: 0.8},
  {key: 'lunacy', type: 'bat', d: 0.55},
  {key: 'remember', type: 'whip', d: 0.22},
  {key: 'loop', type: 'paper', d: 0.6},
];
