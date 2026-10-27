import React from 'react';
import {OUT} from './Character';
import {clamp} from './kit';
/** Feet at origin. Linear stance cancels chickenX exactly. No wound is depicted. */
export const CHICKEN_DUTY=.62, CHICKEN_STRIDE=92;
export const chickenX=(seconds:number,hz=1.25,scale=1)=>seconds*hz*CHICKEN_STRIDE/CHICKEN_DUTY*scale;
export const chickenFoot=(phase:number)=>{const q=((phase%1)+1)%1;if(q<CHICKEN_DUTY)return {x:46-CHICKEN_STRIDE*q/CHICKEN_DUTY,y:0,planted:true};const u=(q-CHICKEN_DUTY)/(1-CHICKEN_DUTY);return {x:-46+CHICKEN_STRIDE*u*u*(3-2*u),y:-48*Math.sin(Math.PI*u),planted:false};};
export type ChickenProps={t:number;phase?:number;walk?:boolean;headless?:boolean;peck?:number;bow?:boolean;wing?:number;shadow?:boolean;size?:number};
export const Chicken:React.FC<ChickenProps>=({t,phase=0,walk=false,headless=true,peck=0,bow=false,wing=0,shadow=true,size=1})=>{
 const cycle=phase*Math.PI*2,bounce=walk?-8*Math.abs(Math.sin(cycle)):Math.sin(t*3)*2,p=clamp(peck),rotate=32*p+(walk?Math.sin(cycle)*2:0);
 const leg=(rear:boolean)=>{const foot=walk?chickenFoot(phase+(rear?.5:0)):{x:rear?-35:30,y:0};const hip=rear?-58:35;const d=`M${hip} ${-103+bounce} Q${hip+24} -62 ${foot.x} ${foot.y-10} l33 11 m-33 -11 l-18 10 m18 -10 l11 17`;return <g stroke={OUT} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" fill="none"><path d={d}/><path d={d} stroke={rear?'#c28a35':'#efba51'} strokeWidth={7}/></g>;};
 return <g transform={`scale(${size})`}>{shadow&&<ellipse cy={6} rx={178} ry={23} fill="#20180f" opacity={.25}/>} {leg(true)}
 <g transform={`translate(0 ${bounce}) rotate(${rotate} 0 -100)`}>
 <g transform={`rotate(${-p*12+Math.sin(cycle-1.1)*3} -145 -205)`} stroke={OUT} strokeWidth={9} strokeLinejoin="round"><path d="M-131 -148 Q-280 -232 -277 -369 Q-264 -406 -235 -366 Q-218 -334 -211 -273 Q-229 -398 -194 -410 Q-155 -403 -176 -274 Q-156 -378 -125 -361 Q-100 -333 -143 -211Z" fill="#3c5955"/><path d="M-144 -170 Q-218 -232 -233 -331 M-152 -178 Q-186 -263 -183 -349 M-137 -181 Q-143 -257 -130 -313" stroke="#78908a" strokeWidth={6} fill="none"/></g>
 <path d="M-176 -217 C-169 -314 -58 -340 36 -291 Q80 -276 91 -319 L96 -344 Q117 -333 125 -350 Q138 -332 151 -341 Q163 -321 179 -322 L181 -265 Q210 -222 180 -159 C144 -100 45 -82 -54 -105 Q-173 -118 -176 -217Z" fill="#e6dfc9" stroke={OUT} strokeWidth={10} strokeLinejoin="round"/>
 <path d="M-159 -202 C-120 -125 60 -119 166 -206 Q150 -102 9 -104 Q-144 -106 -159 -202Z" fill="#bdbba5" opacity={.85}/><path d="M-146 -250 Q-83 -319 31 -283 Q47 -270 62 -253" stroke="#fff4d7" strokeWidth={13} fill="none" strokeLinecap="round"/>
 <g stroke="#596860" strokeWidth={6} fill="none" opacity={.78}>{Array.from({length:8},(_,i)=><path key={i} d={`M${-119+i*35} ${-263+i%2*26} q3 26 20 9`}/>)}{Array.from({length:6},(_,i)=><path key={i} d={`M${-90+i*38} -158 q5 22 20 4`}/>)}</g>
 <g transform={`rotate(${wing*38+Math.sin(t*3.5-.7)*1.5} 20 -246)`}><path d="M45 -248 Q5 -282 -71 -257 Q-104 -241 -106 -200 Q-92 -154 -36 -160 Q18 -160 64 -210 Q81 -234 45 -248Z" fill="#d4d5c0" stroke={OUT} strokeWidth={8}/><path d="M-69 -238 Q-65 -208 -39 -224 M-39 -240 Q-32 -207 -9 -224 M-8 -239 Q-1 -209 22 -224 M-76 -211 Q-63 -180 -42 -199 M-38 -210 Q-25 -182 -4 -205 M-7 -212 Q8 -190 32 -215" stroke="#52605a" strokeWidth={7} fill="none" strokeLinecap="round"/></g>
 {headless?<path d="M98 -341 Q109 -361 119 -345 Q132 -363 142 -342 Q157 -354 176 -326" fill="#fff0ce" stroke={OUT} strokeWidth={7} strokeLinejoin="round"/>:<g><path d="M90 -308 Q71 -381 112 -419 Q151 -451 190 -410 Q208 -381 186 -341 L173 -285" fill="#f3e6c8" stroke={OUT} strokeWidth={9}/><path d="M105 -419 Q93 -450 115 -455 Q119 -484 139 -460 Q158 -479 170 -448 Q188 -448 180 -420" fill="#bf4e35" stroke={OUT} strokeWidth={7}/><path d="M189 -392 l46 18 -44 14Z" fill="#e9ae40" stroke={OUT} strokeWidth={7}/><circle cx={165} cy={-394} r={10} fill={OUT}/><circle cx={168} cy={-398} r={3} fill="#fff"/><path d="M177 -355 Q207 -324 184 -311 Q161 -307 169 -349" fill="#bf4e35" stroke={OUT} strokeWidth={7}/></g>}
 {bow&&<g transform="translate(148 -267) rotate(15)"><path d="M-7 0 L-43 -25 Q-56 0 -40 25 L-5 8 L29 28 Q44 0 31 -24 L5 -4Z" fill="#b84b34" stroke={OUT} strokeWidth={6}/><ellipse rx={11} ry={13} fill="#df7b4b" stroke={OUT} strokeWidth={4}/></g>}
 </g>{leg(false)}</g>;
};
