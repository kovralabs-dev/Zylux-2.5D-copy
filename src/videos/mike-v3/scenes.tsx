import React from 'react';
import {Bird, FrontBird, Barn, bounce, Clinic, Dust, Farm, FeatherBurst, Frame, Harbor, Person, ramp, spike, Stump, Theater} from './art';

const INK='#493426';
const title=(text:string,x:number,y:number,size=60,fill='#fff0ce')=><text x={x} y={y} fill={fill} fontSize={size} textAnchor="middle" fontFamily="'Stardos Stencil',serif" fontWeight={700} letterSpacing="3" stroke={INK} strokeWidth="3" paintOrder="stroke">{text}</text>;
const burst=(x:number,y:number,r:number,n=10)=><g transform={`translate(${x} ${y})`} stroke="#f8df93" strokeWidth="8" strokeLinecap="round">{Array.from({length:n},(_,i)=>{const a=i*Math.PI*2/n;return <path key={i} d={`M${Math.cos(a)*r*.7} ${Math.sin(a)*r*.7} L${Math.cos(a)*r} ${Math.sin(a)*r}`}/>})}</g>;

/** The first/last image is the same setup; no graphic injury. */
export const Open:React.FC<{t:number;loop?:boolean}>=({t,loop=false})=>{
 const local=loop?0:t;
 const wind=ramp(local,.27,.69), strike=ramp(local,.78,1.05);
 const angle=-40-45*wind+133*strike;
 const arm=26+30*wind-30*strike, theta=(16+arm)*Math.PI/180;
 const gripX=286+1.7*(98+Math.sin(theta)*215), gripY=1470+1.7*(-418+Math.cos(theta)*215);
 const sh=(1-spike(local,1.01,.19)*.4);
 return <Frame t={t}><Farm t={loop?0:local}/>
  <g transform={`translate(${3*bounce(local,1.04)} 0)`}>
   <Stump x={688} y={1470} s={1.35}/>
   <Person who="mikeFarmer" x={286} y={1470} s={1.7} t={local} expr={local>1.07?'surprised':'neutral'} armR={arm} tilt={-4+8*strike}/>
   <Bird x={695} y={1339} s={1.57} t={local} headless={local>=1.04} wing={spike(local,1.01,.6)*.75} rot={bounce(local,1.04)*2}/>
   <g transform={`translate(${gripX} ${gripY}) rotate(${angle})`}>
    <path d="M-9 10 L-9 -345 Q0 -370 12 -344 L15 10Z" fill="#b67d47" stroke={INK} strokeWidth="11"/>
    <path d="M-20 -365 L85 -395 Q127 -385 132 -322 L83 -300 L-20 -318Z" fill="#aabbb0" stroke={INK} strokeWidth="12"/>
    <path d="M77 -385 Q111 -370 113 -340" stroke="#edf4d8" strokeWidth="9" fill="none"/>
   </g>
   {local>.82&&local<1.05&&<path d="M320 440 Q640 310 870 780" fill="none" stroke="#ffebbb" strokeWidth="23" strokeLinecap="round" opacity={.5}/>} 
   <Dust t={local} at={1.02} x={690} y={1370}/><FeatherBurst t={local} at={1.03} x={690} y={1080}/>
   {local>1.02&&local<1.16&&<g opacity={sh}>{burst(700,1000,185,11)}</g>}
  </g>
 </Frame>;
};

const CloseBird:React.FC<{t:number}>=({t})=>{
 const hop=spike(t,2.72,.48), wing=spike(t,2.64,.6);
 return <Frame t={t}><Barn t={t}/><g opacity=".65"><Person who="mikeFarmer" x={900} y={1430} s={1.55} t={t} expr="surprised" tilt={-11} look={-1}/></g>
 <Stump x={410} y={1570} s={2.2}/><Bird x={440} y={1400-105*hop} s={2.75} t={t} wing={wing*.95} rot={bounce(t,3.15)*3}/><Dust t={t} at={3.18} x={450} y={1430} scale={1.5}/>
 {t>3.05&&t<3.55&&burst(520,635,190,11)}
 </Frame>;
};
const Feet:React.FC<{t:number}>=({t})=><Frame t={t}><Barn t={t}/><g transform="translate(-160 220)"><Bird x={510+(t-4.1)*120} y={1510} s={3.1} t={t} walk phase={(t-4.1)*1.55} wing={.15}/><Dust t={t} at={4.12} x={400} y={1520}/><Dust t={t} at={4.45} x={560} y={1520}/></g><g opacity=".4" fill="#e8c586"><ellipse cx="80" cy="1560" rx="155" ry="38"/><ellipse cx="1000" cy="1620" rx="180" ry="40"/></g></Frame>;
const Establish:React.FC<{t:number}>=({t})=>{
 const p=ramp(t,5.3,5.65), sway=1.5*Math.sin(t*2);
 return <Frame t={t}><Farm t={t}/><Person who="mikeFarmer" x={312} y={1460} s={1.1} t={t} expr="surprised" look={1}/><Bird x={710+(t-5.26)*90} y={1480} s={1.3} t={t} walk phase={(t-5.26)*1.3} wing={.1}/>
 <g transform={`translate(580 610) rotate(${sway}) scale(${.84+.16*p})`} opacity={p}><path d="M-335 -112 Q0 -140 335 -112 L325 72 Q0 102 -325 72Z" fill="#f5dda4" stroke="#704b35" strokeWidth="13"/><path d="M-290 -75 H290 M-290 40 H290" stroke="#9f744e" strokeWidth="5"/>{title('COLORADO',0,0,65)}<text x="0" y="52" textAnchor="middle" fill="#75513a" fontSize="36" fontFamily="serif" fontWeight="bold">1945</text></g>
 </Frame>;
};
const Morning:React.FC<{t:number}>=({t})=>{
 const y=690-70*ramp(t,7.78,8.7);
 return <Frame t={t}><Farm t={t} dawn/><circle cx="846" cy={y} r="210" fill="url(#sunbeam)"/><path d="M0 825 Q250 750 420 850 Q640 905 1080 785 V1200 H0Z" fill="#fce9ba" opacity=".15"/>
 <Person who="mikeFarmer" x={300} y={1510} s={1.65} t={t} expr={t<8.8?'sleepy':'surprised'} armL={t<8.8?25:45} armR={t<8.8?15:42} tilt={t<8.8?-12:4} look={1}/>
 <FrontBird x={765} y={1500} s={1.8} t={t} wing={spike(t,9.18,.7)*.8}/>
 {t>8.95&&t<9.65&&burst(430,590,145,8)}
 </Frame>;
};
const Dropper:React.FC<{t:number}>=({t})=>{
 const z=ramp(t,11.3,11.9), drop=Math.max(0,Math.min(1,(t-12.82)/.5));
 return <Frame t={t}><Barn t={t}/>
 <Person who="mikeFarmer" x={270} y={1550} s={1.8} t={t} expr="worried" armR={72+z*12} look={1}/>
 <Stump x={764} y={1520} s={1.35}/><Bird x={744} y={1385} s={1.65} t={t} wing={spike(t,13.3,.6)*.5}/>
 <g transform={`translate(${520+z*80} ${790-z*40}) rotate(26)`}><path d="M-95 -48 Q-45 -70 0 -18 L40 4 L32 50 L-10 33 Q-53 44 -102 10Z" fill="#f3c49e" stroke={INK} strokeWidth="10"/><path d="M15 16 L230 22 L237 40 L15 39Z" fill="#cde6d3" stroke="#596e65" strokeWidth="8"/><ellipse cx="9" cy="28" rx="40" ry="35" fill="#596a5b" stroke={INK} strokeWidth="8"/><path d="M235 29 l50 6 -50 8Z" fill="#e0f0db" stroke="#596e65" strokeWidth="5"/></g>
 {drop>0&&drop<1&&<path d={`M${790+20*drop} ${940+240*drop} q-23 -32 0 -70 q23 38 0 70Z`} fill="#a6e2d8" stroke="#507a78" strokeWidth="5"/>}
 <Dust t={t} at={13.3} x={812} y={1225} scale={.35}/>
 </Frame>;
};
const Peck:React.FC<{t:number}>=({t})=>{
 const p=Math.max(spike(t,15.22,.72),spike(t,16.10,.65));
 return <Frame t={t}><Farm t={t}/><g transform="translate(0 40)"><g fill="#e7c573" stroke="#805d39" strokeWidth="3">{Array.from({length:17},(_,i)=><ellipse key={i} cx={650+(i*37)%350} cy={1390+Math.floor(i/6)*33} rx={14-i%3*3} ry="6" transform={`rotate(${i*23} ${650+(i*37)%350} ${1390+Math.floor(i/6)*33})`}/>)}</g>
 <Bird x={515} y={1390} s={2.6} t={t} peck={p*.95} wing={p*.45} rot={-3*p}/><Dust t={t} at={15.54} x={805} y={1405} scale={.5}/><Dust t={t} at={16.42} x={805} y={1405} scale={.4}/>
 </g><g opacity=".92"><Person who="mikeFarmer" x={125} y={1480} s={1.2} t={t} expr="surprised" look={1} tilt={7}/></g>
 {t>16.55&&t<17.32&&<g transform={`translate(850 670) scale(${ramp(t,16.55,16.8)})`}><path d="M-42 -40 Q0 -85 42 -40 Q76 0 35 20 Q3 38 0 65 M0 100 v5" fill="none" stroke="#fbe2a1" strokeWidth="18" strokeLinecap="round"/></g>}
 </Frame>;
};
const Crowd:React.FC<{t:number}>=({t})=><Frame t={t}><Farm t={t}/>
 <g transform="translate(0 -10)"><Person who="villager" x={250} y={1365} s={1.37} t={t} expr={t>19.1?'excited':'surprised'} armR={t>19.1?68:15} look={1}/><Person who="nora" x={556} y={1410} s={1.55} t={t} expr="happy" armL={36+8*Math.sin(t*5)} look={1}/><Person who="mikeFarmer" x={855} y={1378} s={1.35} t={t} expr="surprised" tilt={-9} look={-1}/></g>
 <path d="M0 1370 Q520 1310 1080 1360 M0 1460 Q520 1390 1080 1450" fill="none" stroke="#9a744d" strokeWidth="20"/><path d="M90 1320 v260 M395 1310 v265 M710 1310 v270 M1000 1310 v270" fill="none" stroke="#7e593c" strokeWidth="22"/>
 <FrontBird x={540} y={1670} s={1.95} t={t} wing={.15+.25*spike(t,18.6,.5)}/>
 <g opacity=".85">{[0,1,2].map(i=><g key={i} transform={`translate(${165+i*355} ${520+i%2*65}) scale(${ramp(t,18.4+i*.16,18.7+i*.16)})`}>{burst(0,0,75,6)}</g>)}</g>
 </Frame>;
const Examination:React.FC<{t:number}>=({t})=>{
 const q=ramp(t,21.2,21.7), scan=590+90*Math.sin((t-21.2)*2);
 return <Frame t={t}><Clinic t={t}/><Person who="mikeScientist" x={280} y={1500} s={1.8} t={t} expr="neutral" armR={65+q*12} look={1} tilt={-4}/>
 <path d="M380 1320 H1030 V1450 H380Z" fill="#d0b38e" stroke="#5a5948" strokeWidth="15"/><path d="M440 1450 v390 M975 1450 v390" stroke="#5a5948" strokeWidth="23"/>
 <Bird x={730} y={1303} s={1.55} t={t} wing={spike(t,21.8,.5)*.4}/>
 <g transform={`translate(${scan} 875) rotate(-17)`}><circle r="146" fill="#cce8d5" fillOpacity=".30" stroke="#43584e" strokeWidth="22"/><circle r="122" fill="none" stroke="#f1f6d9" strokeWidth="6" opacity=".8"/><path d="M0 145 V310" stroke="#43584e" strokeWidth="32" strokeLinecap="round"/><path d="M-60 -65 Q-28 -105 20 -104" fill="none" stroke="#fffbea" strokeWidth="12" strokeLinecap="round" opacity=".8"/></g>
 </Frame>;
};
const Xray:React.FC<{t:number}>=({t})=>{
 const appear=ramp(t,23.0,23.45), pulse=.5+.5*Math.sin(t*6), expand=1+.08*Math.sin((t-24)*6);
 return <Frame t={t}><Clinic t={t}/><g transform="translate(65 300)"><rect width="950" height="920" rx="30" fill="#253f3e" stroke="#c7c49d" strokeWidth="18"/><rect x="24" y="24" width="902" height="872" rx="14" fill="#345a58" stroke="#769c88" strokeWidth="4"/>
 <g transform="translate(425 620) scale(1.7)" opacity=".78"><Bird x={0} y={0} s={1} t={t} wing={.12}/></g>
 <g opacity={.30+.08*pulse}><path d={`M40 ${165+((t-22.88)*210)%640} H880`} stroke="#c4f0d2" strokeWidth="7"/><path d={`M40 ${150+((t-22.88)*210)%640} H880`} stroke="#b5ecd4" strokeWidth="32" opacity=".3" filter="url(#glow)"/></g>
 <g transform="translate(685 215)"><path d="M-90 15 C-107 -38 -70 -88 -13 -84 C4 -108 44 -103 56 -76 C105 -82 123 -38 98 -4 Q108 30 70 43 L65 82 L38 115 L18 110 L29 65 Q-30 77 -49 43 Q-86 54 -90 15Z" fill="#e6bc88" stroke="#ffe4b7" strokeWidth="9"/><path d="M10 81 Q10 145 -6 175" stroke="#f4ce95" strokeWidth="22" fill="none" strokeLinecap="round"/>
 <circle cx="7" cy="165" r={40+pulse*14} fill="#ffdf91" opacity={.18*appear} filter="url(#glow)"/><circle cx="7" cy="165" r={20+pulse*7} fill="#ffd77e" opacity={appear}/>
 <path d="M-52 -37 q-20 12 -5 35 q-15 17 4 30 M-17 -58 q-19 15 -2 33 q-14 18 2 34 M26 -58 q-13 19 4 32 q-17 15 1 30 M65 -42 q-11 14 7 24" stroke="#ba906d" strokeWidth="6" fill="none"/>
 </g>
 <path d="M675 440 Q700 525 725 555" fill="none" stroke="#f3ce8d" strokeWidth="7" strokeDasharray="12 12"/>
 <g transform={`translate(750 630) scale(${expand})`} fill="#e8d2a5" stroke="#eadfbf" strokeWidth="6"><path d="M-6 -92 Q-60 -120 -76 -55 Q-100 42 -48 62 Q-18 70 -6 25Z"/><path d="M6 -92 Q60 -120 76 -55 Q100 42 48 62 Q18 70 6 25Z"/><path d="M0 -135 V-65" strokeWidth="12"/></g>
 </g><Person who="mikeScientist" x={125} y={1550} s={1.05} t={t} expr="neutral" look={1} armR={55}/>
 </Frame>;
};
const Promotion:React.FC<{t:number}>=({t})=>{
 const carX=100+Math.min(650,(t-27.55)*260), wheel=t*320;
 return <Frame t={t}><Farm t={t}/><path d="M0 1300 Q560 1180 1080 1300 V1920 H0Z" fill="#bb9868"/>
 <path d="M-60 1550 Q500 1430 1140 1550" fill="none" stroke="#e4c791" strokeWidth="55" strokeDasharray="75 55" opacity=".55"/>
 <g transform={`translate(${carX} 1390)`}><path d="M-230 -92 L-145 -92 L-95 -205 H120 Q160 -200 195 -90 H280 Q325 -90 320 -20 L-235 -20Z" fill="#ad593d" stroke={INK} strokeWidth="13"/><path d="M-75 -183 H98 Q129 -179 148 -106 H-112Z" fill="#c2d3b7" stroke={INK} strokeWidth="9"/><path d="M10 -182 V-107" stroke={INK} strokeWidth="9"/><circle cx="-140" cy="-15" r="60" fill="#453a31" stroke="#b9a37e" strokeWidth="10"/><circle cx="205" cy="-15" r="60" fill="#453a31" stroke="#b9a37e" strokeWidth="10"/><g stroke="#d2b98b" strokeWidth="7" transform={`rotate(${wheel} -140 -15)`}><path d="M-190 -15 h100 M-140 -65 v100"/></g><g stroke="#d2b98b" strokeWidth="7" transform={`rotate(${wheel} 205 -15)`}><path d="M155 -15 h100 M205 -65 v100"/></g></g>
 <g transform={`translate(${carX-50} 1248) scale(.47)`}><circle r="108" fill="#f5d4ad" stroke={INK} strokeWidth="13"/><path d="M-65 -20 Q-45 -45 -20 -20 M25 -20 Q45 -45 65 -20 M-35 35 Q0 62 36 35" fill="none" stroke={INK} strokeWidth="9" strokeLinecap="round"/></g>
 <path d="M80 505 C250 435 310 570 455 535 S755 465 925 490" fill="none" stroke="#f7e1ae" strokeWidth="9" strokeDasharray="20 16"/>
 <g transform="translate(880 492)"><circle r="30" fill="#ae563a" stroke="#6c4833" strokeWidth="8"/><path d="M-13 -3 L0 13 25 -25" stroke="#f7dfab" strokeWidth="8" fill="none"/></g>
 <Dust t={t} at={27.8} x={160} y={1420} scale={.7}/>
 </Frame>;
};
const Tickets:React.FC<{t:number}>=({t})=>{
 const coin=ramp(t,30.25,30.72), ticket=ramp(t,31.05,31.55);
 return <Frame t={t}><Theater t={t}/><Bird x={810} y={1260} s={1.25} t={t} bow wing={.25}/><Person who="mikePromoter" x={250} y={1380} s={1.4} t={t} expr="happy" armR={90} look={1}/>
 <path d="M0 1420 H1080 V1920 H0Z" fill="#9e6948" stroke="#664333" strokeWidth="14"/><path d="M0 1470 H1080" stroke="#e6b880" strokeWidth="13"/>
 <g transform={`translate(${220+coin*255} ${890+coin*250}) rotate(${coin*650})`}><circle r="82" fill="#e3b85e" stroke="#7b5d37" strokeWidth="12"/><circle r="61" fill="none" stroke="#f3d48b" strokeWidth="6"/><text textAnchor="middle" y="20" fill="#775b36" fontSize="65" fontWeight="bold">25¢</text></g>
 <g transform={`translate(${780-ticket*190} ${1060+ticket*155}) rotate(${-12+ticket*7})`}><path d="M-160 -75 H-30 Q0 -42 30 -75 H160 V75 H30 Q0 42 -30 75 H-160Z" fill="#efd59f" stroke="#7b5739" strokeWidth="10"/><path d="M75 -65 V65" stroke="#a4825b" strokeWidth="5" strokeDasharray="8 8"/><text x="-35" y="-5" textAnchor="middle" fill="#65482f" fontSize="32" fontWeight="bold">ADMIT ONE</text><text x="-35" y="37" textAnchor="middle" fill="#8f6240" fontSize="21">MIRACLE MIKE</text></g>
 </Frame>;
};
const Port:React.FC<{t:number}>=({t})=><Frame t={t}><Harbor t={t}/>
 <Person who="mikeSailor" x={200+(t-32.6)*90} y={1480} s={1.4} t={t} expr="neutral" walk={(t-32.6)*7} side={1}/><Person who="mikeSailor" x={535+(t-32.6)*70} y={1500} s={1.18} t={t+.8} expr="happy" walk={(t-32.6)*7+2} side={1}/>
 <g transform="translate(790 675) rotate(-7)"><path d="M-175 -120 H175 V120 H-175Z" fill="#efdaa8" stroke="#79543a" strokeWidth="12"/>{title('CALIFORNIA',0,-12,42,'#493b2f')}<path d="M-125 30 Q-40 90 40 30 Q88 2 130 35" stroke="#9f7250" strokeWidth="7" fill="none"/></g>
 </Frame>;
const Sailors:React.FC<{t:number}>=({t})=><Frame t={t}><Harbor t={t}/>
 <Person who="mikeSailor" x={220} y={1450} s={1.65} t={t} expr="surprised" armR={45} look={1}/><Person who="mikeSailor" x={930} y={1440} s={1.55} t={t+.4} expr="excited" armL={70} look={-1}/><Stump x={568} y={1515} s={1.35}/><Bird x={580} y={1370} s={1.62} t={t} bow wing={spike(t,35.7,.7)*.6}/>
 {t>35.6&&t<36.2&&burst(595,760,190,10)}
 </Frame>;
const Grow:React.FC<{t:number}>=({t})=>{
 const p=ramp(t,36.88,38.2);
 return <Frame t={t}><Theater t={t}/><g transform="translate(150 405)"><path d="M0 0 H200 V750 H0Z" fill="#e4ca93" stroke="#775239" strokeWidth="12"/>{Array.from({length:11},(_,i)=><path key={i} d={`M${i%2?105:75} ${80+i*62} H190`} stroke="#946b45" strokeWidth={i%2?7:10}/>)}</g>
 <Bird x={610} y={1420} s={1.42+p*.75} t={t} bow wing={spike(t,37.5,.7)*.6}/><path d={`M850 1180 L850 ${1070-200*p} M800 ${1120-200*p} l50 -55 50 55`} stroke="#f1d795" fill="none" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round"/>
 <Person who="mikePromoter" x={920} y={1470} s={1.1} t={t} expr="excited" armL={75} look={-1}/>
 </Frame>;
};
/** The photo, magazine, and chicken remain continuous through 41–42 seconds. */
const Magazine:React.FC<{t:number}>=({t})=>{
 const enter=ramp(t,39.32,39.82), flash=spike(t,39.75,.26), month=ramp(t,40.96,41.18), flip=spike(t,41.36,.42), turn=ramp(t,43.2,43.55);
 const count=Math.min(18,Math.max(1,1+Math.floor((t-41.0)*18)));const page=t>=41.0&&t<41.94?1-.18*Math.abs(Math.sin((t-41)*18*Math.PI)):1;
 return <Frame t={t}><Theater t={t}/><g transform={`translate(540 850) rotate(${-7+7*enter}) scale(${.78+.22*enter})`}>
 <rect x="-378" y="-520" width="800" height="1080" rx="5" fill="#332f2b" opacity=".24" transform="translate(18 28)"/>
 <path d="M-380 -520 H380 V540 H-380Z" fill="#f2dfb7" stroke="#826d54" strokeWidth="11"/>
 <rect x="-343" y="-488" width="185" height="112" fill="#b84632"/><text x="-250" y="-403" textAnchor="middle" fill="#fff1d6" fontFamily="Georgia,serif" fontWeight="bold" fontSize="86">LIFE</text>
 <text x="100" y="-439" textAnchor="middle" fill="#685747" fontFamily="Georgia,serif" fontSize="22">AN UNLIKELY STAR</text>
 <rect x="-322" y="-330" width="645" height="700" fill="#a9b5a1" stroke="#8e866b" strokeWidth="8"/>
 <path d="M-322 100 Q0 0 323 100 V370 H-322Z" fill="#85795c"/>
 <g transform="translate(-5 280)"><Bird x={0} y={0} s={1.32} t={t} bow wing={.18}/></g>
 <text x="0" y="440" fill="#5c4938" textAnchor="middle" fontWeight="bold" fontFamily="Georgia,serif" fontSize="38">MIRACLE MIKE</text>
 <path d="M-290 472 H290 M-230 494 H230" stroke="#b2a286" strokeWidth="8"/>
 <g opacity={month} transform={`translate(225 -286) rotate(${bounce(t,41.95)*3}) scale(1 ${page})`}><path d="M-110 -60 H135 V100 H-110Z" fill="#efd79a" stroke="#8e6947" strokeWidth="9"/><path d="M95 -60 l40 40 h-40Z" fill="#fff0c8" stroke="#a5845e" strokeWidth="4"/><text x="12" y="8" textAnchor="middle" fill="#68472f" fontWeight="bold" fontFamily="Georgia,serif" fontSize="62">{count}</text><text x="12" y="57" textAnchor="middle" fill="#68472f" fontWeight="bold" fontFamily="Georgia,serif" fontSize="29">MONTHS</text></g>
 <path d={`M380 -520 L${380-110*flip} -500 Q${375-160*flip} -60 380 540Z`} fill="#fff0cc" opacity={flip*.8}/>
 </g><rect width="1080" height="1920" fill="#fff8e1" opacity={flash*.75}/>
 {turn>0&&<path d={`M${-100+turn*1220} 0 Q${20+turn*1220} 960 ${-100+turn*1220} 1920 L${-240+turn*1220} 1920 Q${-120+turn*1220} 960 ${-240+turn*1220} 0Z`} fill="#f3dfb5" opacity=".9"/>}
 </Frame>;
};
const Finale:React.FC<{t:number}>=({t})=>{
 const applause=Math.sin(t*9), p=ramp(t,43.56,44.1);
 return <Frame t={t}><Theater t={t}/><g opacity=".23"><path d="M410 0 H670 L860 1270 H210Z" fill="#ffdf91"/></g><ellipse cx="540" cy="1450" rx="330" ry="70" fill="#f4db9e" opacity=".25"/>
 <FrontBird x={530+20*Math.sin(t*3)} y={1345} s={2} t={t} bow wing={.30+.4*spike(t,44.6,.6)}/>
 <Person who="mikePromoter" x={150} y={1480} s={1.2} t={t} expr="excited" armR={75} look={1}/><Person who="mikeSailor" x={930} y={1460} s={1.1} t={t} expr="happy" armL={55+applause*10} look={-1}/>
 <g fill="#263834">{Array.from({length:9},(_,i)=><g key={i} transform={`translate(${i*140-15} ${1740+(i%2)*35}) rotate(${Math.sin(t*5+i)*3})`}><circle cy="-40" r="75"/><path d="M-90 100 Q-80 15 0 10 Q80 15 90 100Z"/></g>)}</g>
 {t>44.4&&Array.from({length:22},(_,i)=>{const a=(t-44.4)*(.5+(i%4)*.09), x=(i*197+120)%1080,y=400+(a*250+(i*73)%820)%1050;return <rect key={i} x={x+25*Math.sin(a*3+i)} y={y} width="14" height="30" rx="3" fill={['#e9c377','#d87959','#b3d3bd'][i%3]} transform={`rotate(${i*32+a*100} ${x} ${y})`} opacity={p}/>})}
 </Frame>;
};
const Punchline:React.FC<{t:number}>=({t})=>{
 const a=ramp(t,46.65,47.25), b=ramp(t,47.45,48.08);
 const x=300+155*a+165*b, y=1390-130*a-130*b-85*Math.sin(Math.PI*a)-85*Math.sin(Math.PI*b);
 return <Frame t={t}><Theater t={t}/><path d="M0 1490 H220 V1390 H400 V1260 H580 V1130 H760 V1000 H940 V1500 H1080 V1920 H0Z" fill="#c49563" stroke="#604538" strokeWidth="15"/>
 <Bird x={x} y={y} s={1.55} t={t} bow wing={.2+.55*Math.max(Math.sin(Math.PI*a),Math.sin(Math.PI*b),spike(t,48.15,.7))}/>
 <Person who="mikePromoter" x={110} y={1630} s={1.25} t={t} expr="excited" armR={85} look={1}/>
 {t>48.12&&<g transform={`translate(770 580) scale(${ramp(t,48.12,48.35)})`}>{burst(0,0,170,12)}</g>}
 </Frame>;
};

const Reaction:React.FC<{t:number}>=({t})=><Frame t={t}><Barn t={t}/>
 <g transform="translate(0 100)"><Person who="mikeFarmer" x={550} y={1560} s={2.3} t={t} expr="surprised" tilt={bounce(t,3.58)*7} look={1} armL={40} armR={50}/></g>
 <g transform="translate(880 1240)"><FrontBird x={0} y={0} s={1.4} t={t} wing={.6}/></g>{burst(800,400,90,7)}
 </Frame>;
const MorningReaction:React.FC<{t:number}>=({t})=><Frame t={t}><Farm t={t} dawn/>
 <Person who="mikeFarmer" x={480} y={1660} s={2.3} t={t} expr="surprised" look={1} tilt={bounce(t,9.45)*6} armR={72}/>
 <FrontBird x={870} y={1500} s={1.7} t={t} wing={.3+.35*spike(t,9.65,.5)}/>
 <g transform={`translate(735 520) scale(${ramp(t,9.38,9.6)})`}>{burst(0,0,110,9)}</g>
 </Frame>;
const DropMacro:React.FC<{t:number}>=({t})=>{
 const fall=Math.max(0,Math.min(1,(t-12.82)/.45));
 return <Frame t={t}><Barn t={t}/><Bird x={300} y={1540} s={2.5} t={t} wing={.12+.35*spike(t,13.28,.5)}/>
 <g transform={`translate(560 ${280+8*Math.sin(t*2)}) rotate(18)`}>
 <path d="M-115 -120 Q-80 -175 -15 -115 L50 -75 Q88 -43 55 -4 L-15 -30 Q-60 -12 -106 -42Z" fill="#f2c5a0" stroke={INK} strokeWidth="12"/>
 <path d="M-5 -40 L64 -40 L64 5 L-5 5Z" fill="#5e6b5a" stroke={INK} strokeWidth="9"/>
 <path d="M45 -32 L115 -32 L180 250 L156 273 L89 4 L45 2Z" fill="#c9e3d7" stroke="#556f64" strokeWidth="9"/><path d="M98 44 L151 217" stroke="#f8fff1" strokeWidth="9" opacity=".8"/>
 </g>
 {fall>0&&fall<1&&<path d={`M650 ${600+95*fall} q-30 -40 0 -90 q30 50 0 90Z`} fill="#a7e1dc" stroke="#538989" strokeWidth="7"/>}
 {fall>=.92&&<g opacity={1-ramp(t,13.28,13.6)}><circle cx="650" cy="690" r={30+80*(fall-.9)} stroke="#c1f1e4" strokeWidth="9" fill="none"/><path d="M610 680 l-25 -28 M690 680 l25 -28" stroke="#c1f1e4" strokeWidth="8"/></g>}
 </Frame>;
};
const NoBeak:React.FC<{t:number}>=({t})=>{
 const p=spike(t,16.68,.48);
 return <Frame t={t}><Farm t={t}/><Bird x={410} y={1480} s={2.55} t={t} peck={.22+.6*p} wing={.15+.4*p}/>
 <g fill="#e7c573" stroke="#805d39" strokeWidth="3">{Array.from({length:12},(_,i)=><ellipse key={i} cx={705+i*26} cy={1450+(i%3)*20} rx="12" ry="7"/>)}</g>
 <path d={`M830 650 Q${870+30*p} 600 900 650 Q920 690 875 715 M875 765 v2`} fill="none" stroke="#fff0be" strokeWidth="20" strokeLinecap="round"/>
 <Dust t={t} at={16.95} x={760} y={1430} scale={.45}/></Frame>;
};
const CrowdReaction:React.FC<{t:number}>=({t})=><Frame t={t}><Farm t={t}/>
 <Person who="villager" x={170} y={1520} s={1.9} t={t} expr="surprised" armR={55} look={1}/><Person who="nora" x={550} y={1530} s={2.05} t={t} expr="excited" armL={65+15*Math.sin(t*8)} armR={65-15*Math.sin(t*8)}/><Person who="mikeFarmer" x={940} y={1520} s={1.85} t={t} expr="surprised" look={-1} armL={40}/>
 <FrontBird x={550} y={1760} s={1.2} t={t} wing={.3}/></Frame>;
const BrainDetail:React.FC<{t:number}>=({t})=>{
 const pulse=.5+.5*Math.sin(t*7), q=ramp(t,24.4,24.9);
 return <Frame t={t}><Clinic t={t}/><path d="M65 320 H1015 V1270 H65Z" fill="#2d504d" stroke="#d2c59e" strokeWidth="20"/>
 <g transform="translate(560 740) scale(2.1)"><path d="M-115 5 Q-135 -75 -64 -110 Q-25 -125 0 -108 Q45 -140 75 -100 Q135 -90 120 -35 Q140 8 92 37 Q65 65 34 54 L31 110 L6 160 L-15 151 L-4 72 Q-70 82 -86 48 Q-125 40 -115 5Z" fill="#dfb892" stroke="#ffdfba" strokeWidth="8"/><path d="M-70 -64 q-38 15 -17 39 q-19 25 5 39 M-25 -88 q-28 22 -6 43 q-21 23 5 42 M20 -92 q-22 22 0 40 q-16 20 6 39 M70 -76 q-16 19 7 35" fill="none" stroke="#b78b72" strokeWidth="6"/>
 <circle cx="-4" cy="130" r={40+18*pulse} fill="#ffde84" opacity={q*.26} filter="url(#glow)"/><circle cx="-4" cy="130" r={16+5*pulse} fill="#f4d47d" opacity={q}/></g>
 <path d="M540 1090 Q670 1180 820 1300" fill="none" stroke="#f0d68e" strokeWidth="8" strokeDasharray="16 14"/>
 <g transform={`translate(840 1420) scale(${1+.1*Math.sin(t*6)})`} fill="#e7d5ad" stroke="#faf1ce" strokeWidth="6"><path d="M-6 -90 Q-65 -120 -80 -40 Q-92 43 -48 60 Q-18 70 -6 25Z M6 -90 Q65 -120 80 -40 Q92 43 48 60 Q18 70 6 25Z"/><path d="M0 -135 V-65" strokeWidth="12"/></g>
 </Frame>;
};
const Announcer:React.FC<{t:number}>=({t})=>{
 const p=ramp(t,27.1,27.6);
 return <Frame t={t}><Theater t={t}/><Person who="mikePromoter" x={450} y={1470} s={2.0} t={t} expr="excited" armL={30+50*p} armR={50+40*p} look={1}/><FrontBird x={850} y={1480} s={1.35} t={t} bow wing={p*.6}/>
 <g transform={`translate(865 510) rotate(${bounce(t,26.6)*10}) scale(${ramp(t,26.5,26.8)})`}>{burst(0,0,130,10)}</g>
 </Frame>;
};
const CoinClose:React.FC<{t:number}>=({t})=>{
 const p=ramp(t,30.36,30.82),spin=p*720,tip=ramp(t,31.08,31.52);
 return <Frame t={t}><Theater t={t}/><path d="M0 1500 H1080 V1920 H0Z" fill="#a06e4a" stroke="#694736" strokeWidth="14"/>
 <g transform={`translate(${315+210*p} ${690+300*p}) rotate(${spin})`}><circle r="175" fill="#d9ad54" stroke="#6f5336" strokeWidth="17"/><circle r="145" fill="none" stroke="#fae2a3" strokeWidth="9"/><text y="45" textAnchor="middle" fill="#735233" fontSize="125" fontWeight="bold">25¢</text></g>
 <g transform={`translate(${870-220*tip} ${1040+190*tip}) rotate(-10)`}><path d="M-165 -86 H165 V86 H-165Z" fill="#f1d8a2" stroke="#77543c" strokeWidth="12"/><path d="M80 -72 V72" stroke="#af8860" strokeWidth="6" strokeDasharray="10 10"/><text x="-35" y="-4" textAnchor="middle" fill="#62462e" fontSize="35" fontWeight="bold">ADMIT ONE</text><text x="-35" y="40" textAnchor="middle" fill="#826043" fontSize="22">MIRACLE MIKE</text></g>
 <g transform="translate(130 1620) scale(1.5)"><path d="M0 0 Q80 -155 172 -98 L250 -28 Q285 10 252 46 L170 10 Q100 36 0 24Z" fill="#f0c49f" stroke={INK} strokeWidth="10"/></g>
 </Frame>;
};
const SailorClose:React.FC<{t:number}>=({t})=><Frame t={t}><Harbor t={t}/>
 <Person who="mikeSailor" x={320} y={1530} s={2.1} t={t} expr="surprised" look={1} armR={50}/><Person who="mikeSailor" x={770} y={1510} s={2.0} t={t+.4} expr="excited" armL={70+10*Math.sin(t*7)} look={-1}/>
 <FrontBird x={570} y={1700} s={1.45} t={t} bow wing={.3}/>{t>35.5&&burst(540,535,110,8)}</Frame>;

export const sceneFor=(t:number):React.ReactElement=>{
 if(t>=48.96)return <Open t={t} loop/>;
 if(t<1.65)return <Open t={t}/>;
 if(t<3.56)return <CloseBird t={t}/>;
 if(t<4.08)return <Reaction t={t}/>;
 if(t<5.26)return <Feet t={t}/>;
 if(t<7.78)return <Establish t={t}/>;
 if(t<9.38)return <Morning t={t}/>;
 if(t<10.94)return <MorningReaction t={t}/>;
 if(t<12.20)return <Dropper t={t}/>;
 if(t<14.68)return <DropMacro t={t}/>;
 if(t<16.58)return <Peck t={t}/>;
 if(t<17.86)return <NoBeak t={t}/>;
 if(t<19.55)return <Crowd t={t}/>;
 if(t<20.90)return <CrowdReaction t={t}/>;
 if(t<22.88)return <Examination t={t}/>;
 if(t<24.32)return <Xray t={t}/>;
 if(t<26.40)return <BrainDetail t={t}/>;
 if(t<27.84)return <Announcer t={t}/>;
 if(t<29.78)return <Promotion t={t}/>;
 if(t<30.36)return <Tickets t={t}/>;
 if(t<32.60)return <CoinClose t={t}/>;
 if(t<34.15)return <Port t={t}/>;
 if(t<35.40)return <Sailors t={t}/>;
 if(t<36.66)return <SailorClose t={t}/>;
 if(t<39.32)return <Grow t={t}/>;
 if(t<43.56)return <Magazine t={t}/>;
 if(t<46.0)return <Finale t={t}/>;
 return <Punchline t={t}/>;
};
