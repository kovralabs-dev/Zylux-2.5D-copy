import React from 'react';
import {Chicken,chickenX} from '../../lib/Chicken';
import {OUT} from '../../lib/Character';
import {FONT_HAND,FONT_PRINT,FONT_TITLE,FONT_TYPE} from '../../lib/fonts';
import {clamp,mix,ramp} from '../../lib/kit';
import {World2D,Layer2D} from '../../lib/World2D';
import {Who2 as Human,hop,wob} from '../emu-war/common';
import {C,S} from './cues';
import {TOTAL} from './timeline';
import {Shot} from './transitions';
import {SCENES,OpenScene} from './Scenes';
import {Counter,Dropper,FarmLayers,Jar,LabLayers,PortLayers,Plaque,StageLayers,Stump,Ticket,Wood} from './sets';

const Set:React.FC<{id:string;t:number;layers:Layer2D[]}>=({id,t,layers})=><World2D id={'v2-'+id} t={t} cam={{x:540,y:860,z:1}} bg="#314638" layers={layers}/>;
const Bird:React.FC<React.ComponentProps<typeof Chicken>&{x:number;y:number;s?:number;rot?:number;dy?:number}>=({x,y,s=1,rot=0,dy=0,...p})=><g transform={`translate(${x} ${y+dy}) rotate(${rot}) scale(${s})`}><Chicken {...p}/></g>;

const Reaction:React.FC<{t:number}>=({t})=>{
 const farm=t<S.neighbors,at=farm?C.refuses:S.neighbors,look=ramp(t,at,at+.12,'back.out(2)'),dt=Math.max(0,t-at);
 return <Set t={t} id="reaction" layers={FarmLayers(t,<>
  <Human who={farm?'mikeFarmer':'consul'} x={farm?355:340} y={1670} s={1.46} t={t} expr="surprised" look={1} lookY={.1} tilt={mix(-8,10,look)} armR={70+look*30} armL={20}/>
  <Bird x={915+(farm?chickenX(dt,1.6,1.18):0)} y={1090} s={1.18} t={t} walk={farm} phase={dt*1.6} wing={farm?.45:.1}/><Counter x={735} y={1100} w={700} base={1610}/>
  <g transform={`translate(700 475) rotate(${wob(t,at+.05,8)})`} opacity={ramp(t,at,at+.10)}><text fontFamily={FONT_TITLE} fontSize={185} fill="#edcf88" stroke={OUT} strokeWidth={9} paintOrder="stroke">?!</text></g>
 </>)}/>;
};
const Colorado:React.FC<{t:number}>=({t})=>{
 const q=ramp(t,C.colorado,C.colorado+.20,'back.out(1.3)');
 return <Set t={t} id="colorado" layers={FarmLayers(t,<>
  <g transform={`translate(540 680) rotate(${-3+wob(t,C.colorado,3)})`}><rect x={-390} y={-255} width={780} height={570} rx={12} fill="#dfc995" stroke={OUT} strokeWidth={14}/><text x={0} y={-145} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={94} fill={OUT}>COLORADO</text><path d="M-235 -95 L225 -87 L214 175 L-242 166Z" fill="#718868" stroke={OUT} strokeWidth={8}/><path d="M-220 65 L-140 -25 -74 45 10 -55 115 60 211 -4 V165 L-235 158Z" fill="#a3ad7d"/><g transform={`translate(-190 35) scale(${q})`}><circle r={34} fill="#b94c31" stroke={OUT} strokeWidth={6}/><circle r={11} fill="#fbe6b7"/><path d="M27 9 L168 63" stroke={OUT} strokeWidth={6}/></g><text x={95} y={252} textAnchor="middle" fontFamily={FONT_HAND} fontSize={70} fill={OUT}>Fruita, 1945</text></g><Bird x={890} y={1510} s={.8} t={t} wing={.3}/>
 </>)}/>;
};
const Feed:React.FC<{t:number}>=({t})=>{
 const pour=ramp(t,C.feeding-.10,C.feeding+.12,'power2.inOut'),tilt=mix(-53,-70,pour)+Math.sin(t*4)*.6,drops=[C.feeding+.16,C.water+.12,C.dropper+.08];
 return <Set t={t} id="feed" layers={FarmLayers(t,<>
  <Human who="mikeFarmer" x={230} y={1410} s={1.03} t={t} expr="worried" look={1} lookY={.4} armR={95} tilt={7}/><Counter x={390} y={1380} w={850} base={1820}/><Bird x={650} y={1370} s={1.08} t={t} wing={.08*Math.sin(t*4)}/><Jar x={488} y={1355} s={.72}/><Dropper x={675} y={952} r={tilt} s={1}/>
  {drops.map((at,i)=>{const q=clamp((t-at)/.16);return t>=at&&q<1?<path key={i} d="M0 -10 Q-12 5 0 12 Q12 5 0 -10" fill="#d1e4cb" stroke="#536e5c" strokeWidth={3} transform={`translate(800 ${1002+q*q*35}) scale(.8)`}/>:null;})}<Plaque x={540} y={400} w={650} line="ONE DROP AT A TIME"/>
 </>)}/>;
};
const Lungs:React.FC<{t:number}>=({t})=>{const q=.5+.5*Math.sin((t-C.breath)*9);return <Set t={t} id="breathing" layers={LabLayers(t,<><Human who="mikeScientist" x={170} y={1490} s={.96} t={t} expr="happy" look={1} armR={78} tilt={-5}/><Wood x={360} y={1115} w={850} h={250} light/><g transform={`translate(690 1105) scale(${1.34*(1+q*.012)} 1.34)`}><Chicken t={t} wing={.08}/></g><g transform={`translate(770 795) scale(${.85+q*.12})`} opacity={.72} fill="#e9d6a1" stroke="#fff1c5" strokeWidth={5}><path d="M-7 -26 Q-30 -63 -45 -12 Q-65 48 -10 48Z M7 -26 Q30 -63 45 -12 Q65 48 10 48Z"/><path d="M0 -65 V-10" fill="none"/></g></>)}/>;};
const PriceMike:React.FC<{t:number}>=({t})=><Set t={t} id="price-mike" layers={StageLayers(t,<><Human who="mikePromoter" x={135} y={1430} s={.92} t={t} expr="smug" look={1} armR={105} tilt={-8}/><Stump x={655} y={1260} s={1.1}/><Bird x={635} y={1060} s={1.35} t={t} bow wing={.38}/><Ticket x={690} y={1460} s={.67} r={-7}/></>)}/>;
const Ship:React.FC<{t:number}>=({t})=><Set t={t} id="ship" layers={PortLayers(t,<><Human who="mikeSailor" x={320} y={1480} s={1.13} t={t} expr="surprised" look={.8} armR={35} tilt={12}/><Human who="mikeSailor" x={865} y={1390} s={.9} t={t+.6} expr="surprised" look={-1} armL={70} tilt={-8}/><Bird x={620} y={1630} s={.86} t={t} bow wing={.12}/></>)}/>;

/** One continuous photo/calendar/live-bird transform. No swap at 41.92 s. */
const Press:React.FC<{t:number}>=({t})=>{
 const enter=ramp(t,S.life,S.life+.20,'power3.out'),page=ramp(t,S.months-.14,S.months+.10,'power2.inOut'),release=ramp(t,S.career-.10,S.career+.16,'power2.inOut');
 const cardX=540+(1-enter)*135-release*1250,cardY=785+(1-enter)*110+release*120,rot=-4+(1-enter)*11-release*19,scale=.95;
 const startR=-4*Math.PI/180,startX=540+Math.cos(startR)*19-Math.sin(startR)*237.5,startY=785+Math.sin(startR)*19+Math.cos(startR)*237.5;
 const photoX=cardX+Math.cos(rot*Math.PI/180)*19-Math.sin(rot*Math.PI/180)*237.5,photoY=cardY+Math.sin(rot*Math.PI/180)*19+Math.cos(rot*Math.PI/180)*237.5;
 const bx=release>0?mix(startX,655,release):photoX,by=release>0?mix(startY,1080,release):photoY,bs=mix(1.045,1.31,release),jump=hop(t,C.career,.34,62);
 return <Set t={t} id="press" layers={StageLayers(t,<>
  <g opacity={release}><Human who="mikePromoter" x={190} y={1380} s={.9} t={t} expr="excited" look={1} armR={90} armL={105} tilt={-7}/><Stump x={670} y={1280} s={1.1}/></g>
  {release<1&&<g transform={`translate(${cardX} ${cardY}) rotate(${rot}) scale(${scale})`}>
   <defs><clipPath id="calendar-reveal"><rect x={-360} y={-390} width={720*page} height={160}/></clipPath></defs>
   <rect x={-348} y={-376} width={720} height={920} fill="#241e15" opacity={.4}/><rect x={-360} y={-390} width={720} height={920} rx={6} fill="#e5d8b3" stroke={OUT} strokeWidth={10}/><rect x={-360} y={-390} width={330} height={153} fill="#a34430"/><text x={-195} y={-266} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={142} fill="#fff4cf">LIFE</text><text x={54} y={-296} fontFamily={FONT_TYPE} fontSize={25} fill={OUT}>OCTOBER 22, 1945</text><text x={55} y={-253} fontFamily={FONT_TYPE} fontSize={24} fill={OUT}>AN UNLIKELY STAR</text>
   <g clipPath="url(#calendar-reveal)"><rect x={-360} y={-390} width={720} height={160} fill="#365448"/><text x={-232} y={-258} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={155} fill="#ffe0a0">18</text><text x={88} y={-281} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={70} fill="#f4e2b4">MONTHS</text></g>
   {page>0&&page<1&&<path d={`M${-360+720*page} -390 l-95 0 95 160 28 -100Z`} fill="#f3e9cb" stroke="#a18a5c" strokeWidth={3}/>}
   <rect x={-320} y={-205} width={640} height={485} fill="#758372" stroke="#574b36" strokeWidth={5}/><text x={0} y={494} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={44} fill={OUT}>{page>.5?'WITHOUT A HEAD':'MIRACLE MIKE'}</text><text x={0} y={522} textAnchor="middle" fontFamily={FONT_TYPE} fontSize={17} fill={OUT}>{page>.5?'AND STILL IN SHOW BUSINESS':'THE CHICKEN THAT LIVED'}</text>
  </g>}
  <Bird x={bx} y={by} s={bs} rot={mix(release>0?-4:rot,0,release)} dy={release===1?jump.dy:0} t={t} bow wing={release===1?.35*Math.sin((t-S.career)*7):.07}/>
  {release===1&&t<C.career+.7&&[0,1,2,3,4,5].map(i=><rect key={i} x={395+i*72} y={530+((t-S.career)*170+i*95)%600} width={7} height={18} fill="#dfb66d" transform={`rotate(${i*43+t*70} ${395+i*72} ${530+((t-S.career)*170+i*95)%600})`}/>)}
 </>)}/>;
};
const Beak:React.FC<{t:number}>=({t})=><Set t={t} id="no-beak" layers={FarmLayers(t,<><Counter x={120} y={1120} w={1100} base={1720}/><Bird x={515} y={1110} s={1.58} t={t} wing={.18}/><g opacity={ramp(t,S.beak,S.beak+.14)}><path d="M900 510 Q960 550 833 587 M862 558 L822 590 L865 604" fill="none" stroke="#edcf8a" strokeWidth={9}/><text x={745} y={485} textAnchor="middle" fontFamily={FONT_HAND} fontSize={74} fill="#f7e4b0">…no beak.</text></g></>)}/>;
export const RENDER:Record<Shot,(t:number)=>React.ReactNode>={...SCENES,beak:t=><Beak t={t}/>,reaction:t=><Reaction t={t}/>,colorado:t=><Colorado t={t}/>,feed:t=><Feed t={t}/>,dropper:t=><Feed t={t}/>,lungs:t=><Lungs t={t}/>,priceMike:t=><PriceMike t={t}/>,ship:t=><Ship t={t}/>,press:t=><Press t={t}/>,loop:t=><OpenScene t={t-TOTAL}/>};
