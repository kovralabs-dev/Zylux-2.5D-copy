import React from 'react';
import {Audio,Sequence,staticFile} from 'remotion';
import {C,S} from './cues';
import {DURATION_IN_FRAMES,FPS,WORDS} from './timeline';
import {TRANSITIONS} from './transitions';
export const VOICE='videos/mike-headless/voice.wav',MUSIC='videos/mike-headless/music-v2.wav',MUSIC_LEVEL=.6,DUCK_TO=.68;
export const BEDS:never[]=[];
export const DUCK=(()=>{const target=new Float32Array(DURATION_IN_FRAMES),env=new Float32Array(DURATION_IN_FRAMES);for(const w of WORDS)for(let i=Math.max(0,Math.floor((w.s-.1)*FPS));i<=Math.min(DURATION_IN_FRAMES-1,Math.ceil((w.e+.18)*FPS));i++)target[i]=1;let v=0;for(let i=0;i<target.length;i++){v+=(target[i]-v)*(1-Math.exp(-1/((target[i]>v?.08:.35)*FPS)));env[i]=v;}return env;})();
type Hit={at:number;src:string;vol:number};
const hit=(at:number,name:string,vol=.45):Hit=>({at,src:`assets/sfx/rec/mk2_${name}.wav`,vol});
const steps=(at:number,n:number,hz:number,level=.42)=>Array.from({length:n},(_,i)=>hit(at+(i+1)/(hz*2),`step_${i%4}`,level));
export const HITS:Hit[]=[
 ...TRANSITIONS.filter(x=>x.type==='push').map(tr=>hit(tr.at-tr.d/2,'tr_swish',.38)),
 hit(.02,'cloth_0',.30),hit(C.chop+.04,'tr_stick',.34),hit(C.chop+.18,'hit_wood_0',.65),hit(C.chop+.20,'cloth_1',.38),
 ...steps(S.defy,1,1.25),...steps(C.refuses,2,1.6,.32),hit(C.die+.22,'hit_wood_2',.38),
 hit(S.date,'book',.39),...steps(S.date,2,.8,.26),hit(C.colorado+.16,'hit_wood_1',.30),
 hit(C.alive,'cloth_2',.38),hit(S.feed,'cloth_0',.28),hit(C.feeding-.10,'cloth_1',.30),
 ...[C.feeding+.16,C.water+.12,C.dropper+.08].map(t=>hit(t,'drip',.44)),
 hit(C.peck+.06,'cloth_2',.40),hit(S.beak+.10,'cloth_0',.25),
 hit(S.neighbors+.04,'cloth_1',.30),hit(C.examined,'click',.45),hit(C.brain,'hit_soft',.28),
 hit(S.twist,'cloth_2',.45),hit(S.tour+.05,'cloth_1',.30),hit(S.ticket,'ticket',.46),
 ...[0,.19,.38].map((d,i)=>hit(C.coin+d,`coin_${i}`,.56)),hit(31.68,'ticket',.30),
 hit(S.sailors,'cloth_0',.31),hit(C.grow,'cloth_2',.40),
 hit(S.life-.035,'camera',.54),hit(S.life+.08,'paper',.32),
 hit(S.months-.14,'page',.55),hit(S.months+.10,'hit_soft',.30),
 hit(S.career-.10,'ticket',.47),hit(C.career-.10,'cloth_1',.35),hit(C.career+.34,'hit_wood_1',.40),
 ...steps(S.ahead,4,1.65,.38),
].filter(h=>h.at>=0&&h.at<DURATION_IN_FRAMES/FPS).sort((a,b)=>a.at-b.at);
export const Soundtrack:React.FC=()=> <><Audio src={staticFile(VOICE)}/><Audio src={staticFile(MUSIC)} volume={f=>MUSIC_LEVEL*(1-(1-DUCK_TO)*(DUCK[f]??0))}/>{HITS.map((h,i)=><Sequence key={i} from={Math.round(h.at*FPS)}><Audio src={staticFile(h.src)} volume={h.vol}/></Sequence>)}</>;
