import React from 'react';
import {Character, Expr, Who} from '../../lib/Character';
import {Chicken} from '../../lib/Chicken';

export const W=1080, H=1920;
export const ease=(v:number)=>{const x=Math.max(0,Math.min(1,v)); return x*x*(3-2*x);};
export const ramp=(t:number,a:number,b:number)=>ease((t-a)/(b-a));
export const spike=(t:number,at:number,d=.35)=>{const x=(t-at)/d;return x<0||x>1?0:Math.sin(x*Math.PI);};
export const bounce=(t:number,at:number)=>{const x=t-at;return x<0?0:Math.sin(x*24)*Math.exp(-x*9);};
export const blink=(t:number,seed=0)=>{const x=(t+seed)%3.8;return x>.02&&x<.13;};

export const Definitions=()=> <defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stopColor="#85b5bb"/><stop offset=".53" stopColor="#d8d6a8"/><stop offset="1" stopColor="#f7cc83"/></linearGradient>
 <linearGradient id="dawn" x2="0" y2="1"><stop stopColor="#598a97"/><stop offset=".5" stopColor="#f3b879"/><stop offset="1" stopColor="#f9d998"/></linearGradient>
 <linearGradient id="wood" x2="1" y2="1"><stop stopColor="#e4a663"/><stop offset=".5" stopColor="#a6663e"/><stop offset="1" stopColor="#744329"/></linearGradient>
 <linearGradient id="wall" x2="0" y2="1"><stop stopColor="#f9dfaa"/><stop offset="1" stopColor="#c88a50"/></linearGradient>
 <linearGradient id="soil" x2="0" y2="1"><stop stopColor="#b98b5e"/><stop offset="1" stopColor="#70482f"/></linearGradient>
 <linearGradient id="sea" x2="0" y2="1"><stop stopColor="#82b6b2"/><stop offset="1" stopColor="#386c75"/></linearGradient>
 <linearGradient id="lab" x2="0" y2="1"><stop stopColor="#8fb0a5"/><stop offset="1" stopColor="#527a72"/></linearGradient>
 <linearGradient id="stage" x2="0" y2="1"><stop stopColor="#536d6a"/><stop offset="1" stopColor="#263e3a"/></linearGradient>
 <radialGradient id="sunbeam"><stop stopColor="#ffe8a5" stopOpacity=".7"/><stop offset="1" stopColor="#ffe8a5" stopOpacity="0"/></radialGradient>
 <radialGradient id="vig"><stop offset=".50" stopColor="#312418" stopOpacity="0"/><stop offset="1" stopColor="#312418" stopOpacity=".30"/></radialGradient>
 <filter id="bgblur"><feGaussianBlur stdDeviation="5"/></filter>
 <filter id="shadow" x="-40%" y="-40%" width="180%" height="200%"><feGaussianBlur stdDeviation="13"/></filter>
 <filter id="glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="14"/></filter>
</defs>;

export const Clouds:React.FC<{t:number;morning?:boolean}>=({t,morning})=><g opacity=".8" fill={morning?'#ffe4bc':'#fff2d6'}>
 {[0,1,2,3].map((i)=><g key={i} transform={`translate(${((i*380-t*(3+i))%1650)-250} ${150+(i%3)*145}) scale(${.8+(i%2)*.3})`}><path d="M0 70 Q4 25 64 34 Q85 -5 133 25 Q168 -5 210 28 Q270 18 281 67 Q280 92 245 93 H37 Q0 90 0 70Z"/></g>)}
</g>;

const Tree:React.FC<{x:number;y:number;s:number;t:number}>=({x,y,s,t})=><g transform={`translate(${x} ${y}) scale(${s})`}>
 <path d="M-25 10 L-14 -215 Q-30 -270 -55 -300 M-5 -225 Q28 -270 50 -300 M20 10 L14 -225" fill="#73513a" stroke="#51402d" strokeWidth="14" strokeLinecap="round"/>
 <g transform={`rotate(${Math.sin(t*1.1+x)*1.4} 0 -290)`} stroke="#546747" strokeWidth="9"><path d="M-159 -310 Q-182 -384 -105 -397 Q-104 -461 -35 -456 Q4 -508 55 -464 Q127 -476 141 -408 Q195 -390 161 -324 Q123 -282 72 -300 Q26 -271 -21 -301 Q-83 -275 -115 -305Z" fill="#78945f"/><path d="M-121 -388 Q-86 -438 -39 -420 M10 -444 Q75 -463 105 -415" fill="none" stroke="#a3b778" strokeWidth="12" opacity=".7"/></g></g>;
const Fence:React.FC=()=> <g stroke="#8b6846" strokeWidth="16" strokeLinecap="round" fill="none" opacity=".9"><path d="M-20 1180 Q420 1210 1100 1160 M-20 1250 Q450 1275 1100 1225"/>{[20,180,350,535,730,920,1070].map((x,i)=><path key={x} d={`M${x} ${1130+i%2*6} l-10 190`} />)}</g>;
export const Farm:React.FC<{t:number;dawn?:boolean}>=({t,dawn=false})=><g>
 <rect width={1080} height={1920} fill={dawn?'url(#dawn)':'url(#sky)'}/><Clouds t={t} morning={dawn}/>
 <circle cx={822} cy={dawn?610:390} r="130" fill="#ffdfa0" opacity=".55"/><circle cx={822} cy={dawn?610:390} r="230" fill="url(#sunbeam)"/>
 <path d="M0 1000 Q115 780 260 935 Q385 750 540 922 Q675 772 810 915 Q942 742 1080 900 V1370 H0Z" fill="#8ba08b"/>
 <path d="M0 1055 Q172 914 305 1036 Q479 880 642 1021 Q841 932 1080 1016 V1420 H0Z" fill="#a0af84"/>
 <Tree x={38} y={1150} s={1.3} t={t}/><Tree x={1020} y={1140} s={1.1} t={t}/>
 <g transform="translate(115 626)" stroke="#5f3a2a" strokeLinejoin="round"><path d="M0 270 L250 88 L570 270 V636 H0Z" fill="#a9513c" strokeWidth="16"/><path d="M-30 274 L250 62 L610 275 L568 304 L250 116 L13 304Z" fill="#604438" strokeWidth="16"/><path d="M67 345 H487 V636 H67Z" fill="#6d493a" strokeWidth="10"/><path d="M78 363 H480 V636 H78Z" fill="#395c57" strokeWidth="9"/><path d="M280 360 V640 M80 395 L275 615 M480 395 L285 615" fill="none" stroke="#d6b782" strokeWidth="13"/><path d="M58 285 H505" stroke="#dfaa77" strokeWidth="12"/>
 {[0,1,2,3,4,5,6,7].map((i)=><path key={i} d={`M${40+i*66} 300 v310`} stroke="#d78c68" strokeWidth="5" opacity=".5"/>)}
 <path d="M610 480 L723 417 L841 480 V636 H610Z" fill="#d5b181" strokeWidth="12"/><rect x="667" y="511" width="68" height="90" fill="#425b4c" strokeWidth="9"/></g>
 <Fence/><path d="M0 1325 Q500 1252 1080 1315 V1920 H0Z" fill="#a27e53"/><path d="M0 1375 Q535 1310 1080 1370 V1920 H0Z" fill="url(#soil)"/>
 <g opacity=".28" stroke="#e8be7c" strokeWidth="6" fill="none"><path d="M540 1340 L-130 1920 M540 1340 L190 1920 M540 1340 L900 1920 M540 1340 L1220 1920"/><path d="M0 1505 Q500 1420 1080 1505 M0 1700 Q500 1580 1080 1690"/></g>
 <g opacity=".8" fill="#768858"><ellipse cx="10" cy="1330" rx="130" ry="55"/><ellipse cx="1050" cy="1325" rx="135" ry="57"/></g>
</g>;
export const Barn:React.FC<{t:number;light?:boolean}>=({t,light=true})=><g>
 <rect width="1080" height="1920" fill="#8c6549"/><rect y="0" width="1080" height="1280" fill="url(#wall)"/>
 {Array.from({length:10},(_,i)=><g key={i}><path d={`M${i*142-30} 0 V1270`} stroke="#936c4d" strokeWidth="13" opacity=".55"/><path d={`M${i*142+25} 0 V1270`} stroke="#ffe1a9" strokeWidth="4" opacity=".28"/></g>)}
 <path d="M0 180 L1080 570 M1080 180 L0 570 M-40 1270 H1120" fill="none" stroke="#5f4938" strokeWidth="40" opacity=".8"/>
 <g transform="translate(684 303)" stroke="#664a32" strokeWidth="18"><rect width="300" height="460" rx="5" fill="#a7c6ac"/><path d="M150 0 V460 M0 230 H300" fill="none"/><path d="M0 355 Q100 288 300 350 V460 H0Z" fill="#a7b182" stroke="none"/></g>
 {light&&<path d="M691 335 L985 320 L1070 1490 L290 1440Z" fill="#ffe3a0" opacity=".14"/>}
 <rect y="1260" width="1080" height="660" fill="url(#wood)"/><g stroke="#754932" strokeWidth="7" opacity=".55"><path d="M0 1420 H1080 M0 1600 H1080 M0 1800 H1080"/>{[-300,0,300,600,900,1200].map(x=><path key={x} d={`M540 1260 L${x} 1920`}/>)}</g>
 <g fill="#e0b675" stroke="#765338" strokeWidth="10"><rect x="-50" y="1120" width="200" height="190" rx="10"/><path d="M-20 1150 L120 1285 M120 1150 L-20 1285" fill="none"/></g>
 <g opacity=".55" fill="#f6dc9a">{Array.from({length:17},(_,i)=><circle key={i} cx={(i*131+t*(4+i%3))%1080} cy={160+(i*193)%1030} r={2+i%4}/>)}</g>
</g>;
export const Clinic:React.FC<{t:number}>=({t})=><g>
 <rect width="1080" height="1920" fill="url(#lab)"/><path d="M0 1010 H1080 V1920 H0Z" fill="#75978a"/><path d="M0 1320 H1080 V1920 H0Z" fill="#b7ad8a"/>
 <g opacity=".2" stroke="#dbd5b7" strokeWidth="5">{[0,1,2,3,4,5,6,7].map(i=><path key={i} d={`M${i*170} 0 V1310`}/>)}</g>
 <g transform="translate(670 275)" stroke="#435d52" strokeWidth="16"><rect width="370" height="490" rx="6" fill="#c3d5bd"/><path d="M185 0 V490 M0 245 H370"/><path d="M12 340 Q110 306 181 340 M200 330 Q280 305 360 330" fill="none" stroke="#a5bd9d" strokeWidth="16"/></g>
 <g transform="translate(65 380)"><rect x="0" y="0" width="255" height="380" rx="5" fill="#d2ceac" stroke="#455d52" strokeWidth="16"/><path d="M0 190 H255 M128 0 V380" fill="none" stroke="#778e7a" strokeWidth="9"/>
 {[0,1,2,3].map(i=><g key={i} transform={`translate(${35+i%2*120} ${80+Math.floor(i/2)*190})`}><path d="M5 0 h48 v90 q0 12 -12 12 H17 Q5 102 5 90Z" fill={['#edc684','#e7dfbf','#8bb3a3','#d0a678'][i]} stroke="#50675b" strokeWidth="7"/><path d="M15 0 v-20 h28 V0" fill="#e7e0c3" stroke="#50675b" strokeWidth="7"/></g>)}</g>
 <path d="M0 1450 H1080 M0 1650 H1080 M0 1850 H1080" fill="none" stroke="#9b9c7f" strokeWidth="6" opacity=".7"/>
</g>;
export const Theater:React.FC<{t:number}>=({t})=><g>
 <rect width="1080" height="1920" fill="url(#stage)"/><path d="M50 0 L310 0 510 1400 0 1400Z M1030 0 L770 0 570 1400 1080 1400Z" fill="#ffd78c" opacity=".12"/>
 <path d="M0 0 H1080 V290 Q950 365 850 260 Q770 365 650 280 Q540 390 430 280 Q300 360 200 260 Q90 350 0 280Z" fill="#a84235" stroke="#6a2f28" strokeWidth="16"/>
 <path d="M0 240 Q75 180 150 270 Q98 680 190 1040 Q130 1140 0 1080Z M1080 240 Q1005 180 930 270 Q982 680 890 1040 Q950 1140 1080 1080Z" fill="#ab4e3d" stroke="#69382e" strokeWidth="17"/>
 <path d="M30 260 Q90 420 45 870 M1050 260 Q990 420 1035 870" fill="none" stroke="#d47b5c" strokeWidth="20" opacity=".7"/>
 <path d="M0 1270 H1080 V1920 H0Z" fill="#a76d48"/><g stroke="#754b38" strokeWidth="7" fill="none"><path d="M0 1440 H1080 M0 1620 H1080 M0 1810 H1080"/>{[0,230,460,690,920,1150].map((x,i)=><path key={x} d={`M540 1270 L${x} 1920`} opacity={.7}/>)}</g>
 <g fill="#ffe3a1">{Array.from({length:17},(_,i)=><circle key={i} cx={20+i*65} cy="1305" r="9" opacity={.6+.4*Math.sin(t*3+i)**2}/>)}</g>
</g>;
export const Harbor:React.FC<{t:number}>=({t})=><g>
 <rect width="1080" height="1920" fill="url(#sky)"/><Clouds t={t}/><circle cx="825" cy="460" r="150" fill="#ffdf9d"/>
 <path d="M0 920 Q180 850 320 920 Q520 860 750 910 Q900 880 1080 890 V1920 H0Z" fill="url(#sea)"/>
 <g fill="none" stroke="#c8dfc4" strokeWidth="7" opacity=".55">{[0,1,2,3,4,5].map(i=><path key={i} d={`M${-50+((t*20+i*89)%180)} ${1010+i*75} q130 -28 260 0 t260 0 t260 0 t260 0`}/>)}</g>
 <g transform="translate(450 495) scale(1.15)"><path d="M40 370 H765 L690 510 Q635 555 170 520 L70 465Z" fill="#314e50" stroke="#263d3a" strokeWidth="15"/><path d="M210 310 H580 V370 H210Z M285 180 H480 V310 H285Z" fill="#e9d8b5" stroke="#50635b" strokeWidth="13"/><path d="M375 180 V70 M340 70 H410 V180" fill="#8c6050" stroke="#50635b" strokeWidth="13"/><path d="M372 70 Q350 20 400 0" fill="none" stroke="#e3dcc3" strokeWidth="24" strokeLinecap="round" opacity=".6"/><g fill="#466c69">{[0,1,2,3,4].map(i=><circle key={i} cx={210+i*100} cy="410" r="20"/>)}</g></g>
 <path d="M0 1390 H1080 V1920 H0Z" fill="url(#wood)"/><g stroke="#754932" strokeWidth="10"><path d="M0 1500 H1080 M0 1680 H1080 M0 1880 H1080"/>{[0,200,400,600,800,1000].map(x=><path key={x} d={`M${x} 1390 v530`}/>)}</g>
</g>;
export const Person:React.FC<{who:Who;x:number;y:number;s?:number;t:number;expr?:Expr;armL?:number;armR?:number;tilt?:number;look?:number;walk?:number;bodyless?:boolean;back?:boolean;side?:number}>=({who,x,y,s=1,t,expr='neutral',armL=0,armR=0,tilt=0,look=0,walk,bodyless,back,side})=><g transform={`translate(${x} ${y}) scale(${s})`}>
 {!bodyless&&<ellipse cx="0" cy="10" rx="145" ry="22" fill="#342619" opacity=".25"/>}
 <Character who={who} expr={expr} armL={armL} armR={armR} tilt={tilt+Math.sin(t*2+x)*.6} look={look} blink={blink(t,x*.01)} walk={walk} bodyless={bodyless} back={back} side={side}/>
</g>;
export const Bird:React.FC<{x:number;y:number;s?:number;t:number;headless?:boolean;walk?:boolean;phase?:number;peck?:number;wing?:number;bow?:boolean;rot?:number}>=({x,y,s=1,t,headless=true,walk=false,phase=0,peck=0,wing=0,bow=false,rot=0})=><g transform={`translate(${x} ${y}) rotate(${rot})`}><Chicken t={t} headless={headless} size={s} walk={walk} phase={phase} peck={peck} wing={wing} bow={bow}/></g>;
/** Front pose for reactions: wings pivot independently instead of reusing the side silhouette. */
export const FrontBird:React.FC<{x:number;y:number;s?:number;t:number;wing?:number;bow?:boolean}>=({x,y,s=1,t,wing=0,bow=false})=><g transform={`translate(${x} ${y}) scale(${s})`}>
 <ellipse cy="8" rx="165" ry="23" fill="#342619" opacity=".24"/>
 <g fill="#536f69" stroke="#493426" strokeWidth="9" strokeLinejoin="round"><path d="M-125 -250 Q-247 -293 -232 -390 Q-215 -418 -190 -377 Q-182 -407 -164 -398 Q-136 -391 -139 -318Z"/><path d="M125 -250 Q247 -293 232 -390 Q215 -418 190 -377 Q182 -407 164 -398 Q136 -391 139 -318Z"/></g>
 <g stroke="#493426" strokeLinecap="round" strokeLinejoin="round" fill="none"><path d="M-64 -112 Q-72 -45 -65 -10 l-27 12 m27 -12 l22 14 M64 -112 Q72 -45 65 -10 l27 12 m-27 -12 l-22 14" strokeWidth="13"/><path d="M-64 -112 Q-72 -45 -65 -10 l-27 12 m27 -12 l22 14 M64 -112 Q72 -45 65 -10 l27 12 m-27 -12 l-22 14" stroke="#e5ab4b" strokeWidth="7"/></g>
 <g transform={`translate(0 ${2*Math.sin(t*3)})`}><path d="M-155 -242 Q-143 -345 -77 -337 Q-52 -329 -48 -354 Q-34 -376 -22 -356 Q-10 -376 0 -358 Q12 -377 24 -356 Q36 -376 48 -353 Q50 -329 78 -337 Q145 -345 157 -242 Q178 -131 91 -106 Q0 -76 -92 -106 Q-178 -131 -155 -242Z" fill="#e6dfc9" stroke="#493426" strokeWidth="10"/>
 <path d="M-142 -190 Q-98 -103 0 -115 Q100 -104 143 -190 Q135 -114 86 -106 Q0 -76 -92 -106 Q-145 -120 -142 -190Z" fill="#bdbba5"/>
 <path d="M-52 -220 q9 19 22 4 M-16 -225 q9 19 22 4 M20 -225 q9 19 22 4 M-32 -178 q9 19 22 4 M6 -178 q9 19 22 4" fill="none" stroke="#8a9b8c" strokeWidth="5" strokeLinecap="round" opacity=".8"/>
 <g transform={`rotate(${-wing*45} -122 -245)`}><path d="M-122 -260 Q-181 -267 -187 -210 Q-183 -161 -140 -159 Q-103 -160 -83 -205 Q-88 -242 -122 -260Z" fill="#d4d5c0" stroke="#493426" strokeWidth="8"/><path d="M-155 -232 q0 24 18 17 M-139 -228 q0 23 18 15 M-150 -204 q5 23 21 13" stroke="#65736a" strokeWidth="5" fill="none"/></g>
 <g transform={`rotate(${wing*45} 122 -245)`}><path d="M122 -260 Q181 -267 187 -210 Q183 -161 140 -159 Q103 -160 83 -205 Q88 -242 122 -260Z" fill="#d4d5c0" stroke="#493426" strokeWidth="8"/><path d="M155 -232 q0 24 -18 17 M139 -228 q0 23 -18 15 M150 -204 q-5 23 -21 13" stroke="#65736a" strokeWidth="5" fill="none"/></g>
 {bow&&<g transform="translate(0 -265)"><path d="M-5 0 L-42 -22 Q-55 0 -41 25 L-5 8 L29 27 Q44 0 30 -23 L5 -4Z" fill="#b84b34" stroke="#493426" strokeWidth="6"/><circle r="9" fill="#df7b4b" stroke="#493426" strokeWidth="4"/></g>}</g>
</g>;
export const Stump:React.FC<{x:number;y:number;s?:number}>=({x,y,s=1})=><g transform={`translate(${x} ${y}) scale(${s})`} stroke="#61412c" strokeWidth="12"><path d="M-152 -90 L-135 75 Q0 130 145 75 L157 -90Z" fill="#a16a3f"/><ellipse cy="-90" rx="157" ry="45" fill="#ddb377"/><ellipse cy="-90" rx="98" ry="27" fill="none" stroke="#bb8b56" strokeWidth="6"/><path d="M-94 -65 Q-82 -15 -90 70 M20 -60 Q8 8 30 85 M100 -70 Q81 -10 98 72" fill="none" stroke="#73482d" strokeWidth="6"/></g>;
export const Dust:React.FC<{t:number;at:number;x:number;y:number;scale?:number}>=({t,at,x,y,scale=1})=>{const p=Math.max(0,Math.min(1,(t-at)/.7));return p>0&&p<1?<g opacity={1-p} transform={`translate(${x} ${y}) scale(${scale})`}>{Array.from({length:11},(_,i)=>{const a=(i/10)*Math.PI*1.5-.2;return <ellipse key={i} cx={Math.cos(a)*(30+150*p)} cy={-Math.sin(a)*(20+95*p)} rx={12+10*p} ry={8+8*p} fill={i%2?'#ffe3a5':'#cead7d'}/>})}</g>:null};
export const FeatherBurst:React.FC<{t:number;at:number;x:number;y:number}>=({t,at,x,y})=>{const p=Math.max(0,Math.min(1,(t-at)/1.4));return p>0&&p<1?<g transform={`translate(${x} ${y})`} opacity={Math.min(1,(1-p)*3)}>{Array.from({length:9},(_,i)=>{const a=(i*2.4+.3),d=(70+i*13)*p;return <g key={i} transform={`translate(${Math.cos(a)*d} ${Math.sin(a)*d+180*p*p}) rotate(${i*54+200*p})`}><path d="M0 0 Q-25 -30 -7 -66 Q20 -49 0 0Z" fill="#fff1d2" stroke="#7d7159" strokeWidth="4"/><path d="M0 -4 L-5 -50" stroke="#aa9a7d" strokeWidth="3"/></g>})}</g>:null};
export const Frame:React.FC<{children:React.ReactNode;t:number}>=({children,t})=><svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position:'absolute',inset:0}}><Definitions/>{children}<rect width="1080" height="1920" fill="url(#vig)" pointerEvents="none"/></svg>;
