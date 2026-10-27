import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import '../../lib/fonts';
import {FONT_CAPTION} from '../../lib/fonts';
import {ramp} from './art';
import {sceneFor} from './scenes';
import words from '../mike-headless/data/words.json';

type Word={t:string;s:number;e:number};
type Phrase={items:Word[]; start:number; end:number};
const clean=(s:string)=>s.replace(/[“”"…]/g,'').replace(/[.,:;?!]+$/,'');
const groups:Phrase[]=(()=>{
 const phrases:Word[][]=[];let a:Word[]=[];
 for(const w of words){a.push(w);if(/[.,:;?!…]$/.test(w.t)){phrases.push(a);a=[];}} if(a.length) phrases.push(a);
 const parts:Word[][]=[];for(const p of phrases){let i=0;while(i<p.length){const left=p.length-i;let n=left===4?2:Math.min(3,left);while(n>1&&p.slice(i,i+n).map(w=>clean(w.t)).join(' ').length>20)n--;parts.push(p.slice(i,i+n));i+=n;}}
 return parts.map((items,i)=>({items,start:Math.max(0,items[0].s-.025),end:Math.min(items[items.length-1].e+.18,(parts[i+1]?.[0].s??50.12)-.02)}));
})();
const Caption:React.FC<{t:number}>=({t})=>{
 const c=groups.find(g=>t>=g.start&&t<g.end);if(!c)return null;
 const str=c.items.map(w=>clean(w.t)).join(' ');const size=Math.min(str.length>16?72:82,940/(str.length*.61));
 const q=ramp(t,c.start,c.start+.10);
 return <svg width="1080" height="1920" style={{position:'absolute',inset:0}} viewBox="0 0 1080 1920"><g transform={`translate(540 1180) scale(${.92+.08*q})`} opacity={q}><text x="4" y="7" textAnchor="middle" fontFamily={FONT_CAPTION} fontWeight="800" fontSize={size} fill="#000" stroke="#000" strokeWidth="17" strokeLinejoin="round" opacity=".5">{str}</text><text textAnchor="middle" fontFamily={FONT_CAPTION} fontWeight="800" fontSize={size} fill="#fff" stroke="#17130f" strokeWidth="13" paintOrder="stroke" strokeLinejoin="round">{str}</text></g></svg>;
};

type Transition={at:number;dur:number;type:'whip'|'iris'|'flash'|'page'};
const transitions:Transition[]=[
 {at:5.26,dur:.20,type:'flash'},
 {at:10.94,dur:.22,type:'whip'},
 {at:20.90,dur:.24,type:'whip'},
 {at:22.88,dur:.30,type:'iris'},
 {at:26.40,dur:.22,type:'whip'},
 {at:32.60,dur:.24,type:'whip'},
 {at:39.32,dur:.18,type:'flash'},
 {at:43.56,dur:.24,type:'page'},
 {at:48.96,dur:.20,type:'whip'},
];
const Visual:React.FC<{t:number}>=({t})=>{
 const tr=transitions.find(x=>Math.abs(t-x.at)<x.dur/2);if(!tr)return sceneFor(t);
 const q=ramp(t,tr.at-tr.dur/2,tr.at+tr.dur/2);
 const A=sceneFor(Math.min(t,tr.at-.001)),B=sceneFor(Math.max(t,tr.at+.001));
 if(tr.type==='flash')return <>{q<.5?A:B}<AbsoluteFill style={{background:'#fff2d4',opacity:.72*Math.sin(q*Math.PI)}}/></>;
 if(tr.type==='iris')return <><AbsoluteFill>{A}</AbsoluteFill><AbsoluteFill style={{clipPath:`circle(${q*1700}px at 590px 875px)`}}>{B}</AbsoluteFill><svg width="1080" height="1920" style={{position:'absolute'}}><circle cx="590" cy="875" r={q*1700} fill="none" stroke="#e6d7b7" strokeWidth="20" opacity={Math.sin(Math.PI*q)}/></svg></>;
 if(tr.type==='page')return <><AbsoluteFill>{B}</AbsoluteFill><AbsoluteFill style={{clipPath:`inset(0 ${q*100}% 0 0)`,transform:`perspective(3000px) rotateY(${-q*12}deg)`,transformOrigin:'0% 50%'}}>{A}</AbsoluteFill><div style={{position:'absolute',left:`${(1-q)*100}%`,height:'100%',width:30,background:'linear-gradient(90deg,rgba(0,0,0,.18),transparent)',opacity:Math.sin(q*Math.PI)}}/></>;
 const blur=18*Math.sin(Math.PI*q);
 return <><AbsoluteFill style={{transform:`translateX(${-1080*q}px)`,filter:`blur(${blur}px)`}}>{A}</AbsoluteFill><AbsoluteFill style={{transform:`translateX(${1080*(1-q)}px)`,filter:`blur(${blur}px)`}}>{B}</AbsoluteFill></>;
};
export const MikeV3:React.FC=()=>{const t=useCurrentFrame()/30;return <AbsoluteFill style={{background:'#322c25'}}><Visual t={t}/><Caption t={t}/></AbsoluteFill>};
