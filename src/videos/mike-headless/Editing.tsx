import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp,ramp} from '../../lib/kit';
import {EDIT,EditPoint} from './transitions';
import {RENDER} from './RevisionScenes';
import {ScreenFraming} from '../../lib/ScreenFraming';

const Frame:React.FC<{point:EditPoint;t:number}>=({point,t})=>{
 return <ScreenFraming.Provider value={point.view??[540,860,1.06]}>{RENDER[point.key](t)}</ScreenFraming.Provider>;
};
export const Edit:React.FC<{t:number}>=({t})=>{
 let k=0;for(let i=0;i<EDIT.length;i++)if(t>=EDIT[i].at)k=i;
 let j=-1;for(let i=1;i<EDIT.length;i++){const p=EDIT[i];if(p.d&&Math.abs(t-p.at)<p.d/2){j=i;break;}}
 if(j<0)return <Frame point={EDIT[k]} t={t}/>;
 const point=EDIT[j],q=clamp((t-point.at+point.d/2)/point.d),p=ramp(t,point.at-point.d/2,point.at+point.d/2,'power2.inOut');
 const a=<Frame point={EDIT[j-1]} t={t}/>,b=<Frame point={point} t={t}/>;
 if(point.type==='shutter')return <>{q<.5?a:b}<AbsoluteFill style={{background:'#1b2017',opacity:Math.sin(q*Math.PI)*.92}}/></>;
 return <><AbsoluteFill style={{transform:`translateX(${-p*1080}px)`,filter:`blur(${Math.sin(q*Math.PI)*6}px)`}}>{a}</AbsoluteFill><AbsoluteFill style={{transform:`translateX(${(1-p)*1080}px)`,filter:`blur(${Math.sin(q*Math.PI)*6}px)`}}>{b}</AbsoluteFill></>;
};
