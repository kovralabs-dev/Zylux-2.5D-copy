import {S} from './cues';
export type Scene=Exclude<keyof typeof S,'end'>;
export type Transition='cut'|'feather'|'ticket'|'curtain'|'whip'|'flash';
export const EDIT:{key:Scene;type:Transition;d:number}[]=[
{key:'open',type:'cut',d:0},{key:'chop',type:'cut',d:0},{key:'defy',type:'feather',d:.36},{key:'date',type:'whip',d:.24},{key:'morning',type:'cut',d:0},{key:'feed',type:'cut',d:0},{key:'dropper',type:'cut',d:0},{key:'peck',type:'feather',d:.38},{key:'beak',type:'cut',d:0},{key:'neighbors',type:'cut',d:0},{key:'lab',type:'whip',d:.30},{key:'brain',type:'cut',d:0},{key:'breath',type:'cut',d:0},{key:'twist',type:'curtain',d:.38},{key:'tour',type:'cut',d:0},{key:'ticket',type:'ticket',d:.42},{key:'port',type:'ticket',d:.44},{key:'sailors',type:'cut',d:0},{key:'grow',type:'cut',d:0},{key:'life',type:'flash',d:.20},{key:'months',type:'cut',d:0},{key:'career',type:'curtain',d:.40},{key:'head',type:'cut',d:0},{key:'ahead',type:'cut',d:0},{key:'loop',type:'feather',d:.42}];
export const TRANSITIONS=EDIT.filter(e=>e.d>0).map(e=>({...e,at:S[e.key]}));
