import {C,S} from './cues';
import {cue} from './timeline';
export type Scene=Exclude<keyof typeof S,'end'>;
export type Shot=Scene|'reaction'|'colorado'|'lungs'|'priceMike'|'ship'|'press';
export type Transition='cut'|'push'|'shutter';
export type EditPoint={key:Shot;at:number;type:Transition;d:number;view?:[number,number,number]};
const cut=(key:Shot,at:number,view?:[number,number,number]):EditPoint=>({key,at,type:'cut',d:0,view});
export const EDIT:EditPoint[]=[
 cut('open',0,[560,850,1.12]),cut('chop',S.chop,[630,830,1.20]),
 cut('defy',C.head,[650,840,1.15]),cut('defy',S.defy,[660,830,1.18]),
 cut('reaction',C.refuses),cut('defy',C.die,[700,810,1.24]),
 {key:'date',at:S.date,type:'push',d:.13},cut('colorado',C.colorado),
 cut('morning',S.morning),cut('morning',cue('Mike was'),[690,820,1.18]),
 cut('morning',cue('alive'),[235,790,1.42]),
 cut('feed',S.feed),cut('dropper',C.feeding,[690,1060,1.26]),
 cut('feed',S.dropper),cut('dropper',C.water,[700,1060,1.32]),
 cut('dropper',C.dropper,[760,1030,1.38]),
 cut('peck',S.peck),cut('peck',C.peck,[730,900,1.25]),
 cut('beak',S.beak,[680,850,1.08]),cut('neighbors',S.neighbors),
 cut('reaction',cue('visiting')),cut('neighbors',C.watch,[645,860,1.19]),
 {key:'lab',at:S.lab,type:'push',d:.13},cut('lab',C.examined,[655,840,1.22]),
 cut('brain',S.brain),cut('brain',C.brain,[500,810,1.18]),cut('lungs',C.breath),
 cut('twist',S.twist,[540,820,1.17]),cut('tour',S.tour),
 cut('priceMike',cue('Mike on tour'),[655,860,1.10]),
 cut('ticket',S.ticket),cut('ticket',C.coin,[650,820,1.17]),cut('priceMike',cue('see him')),
 cut('port',S.port),cut('sailors',S.sailors),cut('ship',C.ships),
 cut('sailors',C.famous,[575,850,1.14]),cut('grow',S.grow),cut('grow',C.grow,[640,870,1.13]),
 {key:'press',at:S.life,type:'shutter',d:.10},
 // One continuous magazine -> calendar -> live bird. No edit at 41.92 or 43.56 s.
 cut('press',S.head,[655,825,1.17]),cut('ahead',S.ahead),
 {key:'loop',at:S.loop,type:'push',d:.12,view:[560,850,1.12]},
];
export const TRANSITIONS=EDIT.filter(e=>e.d>0).map(e=>({...e}));
