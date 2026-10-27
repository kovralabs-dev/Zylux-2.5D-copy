import data from './data/words.json';
export type Word={t:string;s:number;e:number};
export const FPS=30,VOICE_DURATION=50.12,DURATION_IN_FRAMES=Math.ceil(VOICE_DURATION*FPS),TOTAL=DURATION_IN_FRAMES/FPS;
export const WORDS=data as Word[];
const norm=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]/g,'');const normalized=WORDS.map(w=>norm(w.t));
const index=(phrase:string,after=0)=>{const tokens=phrase.split(/\s+/).map(norm);const i=WORDS.findIndex((w,n)=>w.s>=after-.001&&tokens.every((p,k)=>p===normalized[n+k]));if(i<0)throw new Error(`Missing Mike cue: ${phrase}`);return i;};
export const cue=(p:string,a=0)=>WORDS[index(p,a)].s;
export const cueEnd=(p:string,a=0)=>WORDS[index(p,a)+p.split(/\s+/).length-1].e;
