// Original vector artwork and deterministic puppet animation. All units: 1080x1920.
export const C={ink:'#302C29',cream:'#F4F0DE',white:'#F5F4F1',navy:'#294858',blue:'#537C8B',gold:'#DFBC70',wood:'#A87845',woodDark:'#704D32',green:'#5B824B',leaf:'#80A257',deep:'#274938',sea:'#4C9B9A',cyan:'#00EAFF'};
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const mix=(a,b,p)=>a+(b-a)*p;
export const ease=v=>{v=clamp(v);return v*v*(3-2*v);};
export const progress=(t,a,b)=>clamp((t-a)/(b-a));
export const rnd=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v);};
export const fmt=n=>Number(n.toFixed(3));
export const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
export function tag(n,a={},c=''){return '<'+n+Object.entries(a).map(([k,v])=>' '+k+'="'+esc(typeof v==='number'?fmt(v):v)+'"').join(' ')+'>'+c+'</'+n+'>';}
export const P=(d,fill='none',sw=4,stroke=C.ink,extra={})=>tag('path',{d,fill,stroke,'stroke-width':sw,'stroke-linecap':'round','stroke-linejoin':'round',...extra});
export const R=(x,y,w,h,fill,rx=0,extra={})=>tag('rect',{x,y,width:w,height:h,rx,fill,...extra});
export const E=(x,y,rx,ry,fill,sw=4,stroke=C.ink,extra={})=>tag('ellipse',{cx:x,cy:y,rx,ry,fill,stroke,'stroke-width':sw,...extra});
export const L=(x,y,x2,y2,stroke=C.ink,sw=4,extra={})=>tag('line',{x1:x,y1:y,x2,y2,stroke,'stroke-width':sw,'stroke-linecap':'round',...extra});
export const G=(x,y,s,r,c,extra={})=>tag('g',{transform:'translate('+fmt(x)+' '+fmt(y)+') rotate('+fmt(r)+') scale('+fmt(s)+')',...extra},c);
export const T=(txt,x,y,size=30,fill=C.cream,extra={})=>tag('text',{x,y,'font-family':'Montserrat','font-size':size,'font-weight':800,fill,'text-anchor':'middle',...extra},esc(txt));

export function defs(){return '<defs>'+
 '<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#72B7D2"/><stop offset=".6" stop-color="#B8D8D8"/><stop offset="1" stop-color="#FADEAD"/></linearGradient>'+
 '<linearGradient id="nightSky" x2="0" y2="1"><stop stop-color="#111C33"/><stop offset="1" stop-color="#52768A"/></linearGradient>'+
 '<linearGradient id="sea" x2=".1" y2="1"><stop stop-color="#699F9D"/><stop offset=".45" stop-color="#43928F"/><stop offset="1" stop-color="#276F78"/></linearGradient>'+
 '<linearGradient id="nightSea" x2=".3" y2="1"><stop stop-color="#345969"/><stop offset="1" stop-color="#173B52"/></linearGradient>'+
 '<linearGradient id="hull" x2="0" y2="1"><stop stop-color="#8F9B91"/><stop offset=".7" stop-color="#657C7C"/><stop offset="1" stop-color="#485E66"/></linearGradient>'+
 '<linearGradient id="leafShade" x2="1" y2="1"><stop stop-color="#9DB574"/><stop offset="1" stop-color="#456D43"/></linearGradient>'+
 '<linearGradient id="wood" x2=".25" y2="1"><stop stop-color="#D2A267"/><stop offset="1" stop-color="#95673E"/></linearGradient>'+
 '<linearGradient id="paper" x2="1" y2="1"><stop stop-color="#F7E7BF"/><stop offset="1" stop-color="#D6BE8D"/></linearGradient>'+
 '<radialGradient id="vignette"><stop offset=".5" stop-color="#152A2C" stop-opacity="0"/><stop offset="1" stop-color="#102334" stop-opacity=".16"/></radialGradient>'+
 '<radialGradient id="sunlight" cx=".12" cy=".2" r=".8"><stop stop-color="#FFF1B9" stop-opacity=".12"/><stop offset="1" stop-color="#FFF1B9" stop-opacity="0"/></radialGradient>'+
 '<filter id="soft"><feGaussianBlur stdDeviation="8"/></filter>'+
 '<pattern id="planks" width="310" height="88" patternUnits="userSpaceOnUse">'+R(0,0,310,88,'url(#wood)')+L(0,1,310,1,'#735438',3)+L(0,85,310,85,'#ECC58B',2)+L(150,1,150,88,'#805B3B',2)+P('M12 30Q63 17 130 30M170 58Q235 45 299 59','none',2,'#B1824D')+E(100,57,12,3,'none',2,'#AF7B48')+'</pattern>'+
 '</defs>';}

export function cloud(x,y,s=1){return G(x,y,s,0,P('M-125 20Q-142-13-110-35Q-102-82-54-65Q-23-118 21-72Q74-83 82-32Q130-28 124 17Z','#F6EBD4',4,'#5A6867')+P('M-101 8Q-20 22 102 5','none',3,'#D6D8CB'));}
export function palm(x,y,s=1,phase=0){
 let c=P('M-13 0Q14-110 12-244L29-246Q43-110 11 0Z','#8B6944',5)+L(-4,-26,18,-28,'#B28D57',4)+L(0,-66,25,-67,'#B28D57',4)+L(4,-110,28,-112,'#B28D57',4)+L(9,-158,30,-158,'#B28D57',4);
 for(let j=0;j<7;j++){let a=-165+j*30+Math.sin(phase+j)*3;c+=G(22,-245,1,a,P('M0 0Q52-63 143-34Q80-31 0 0Z',j%2?'#496E43':'#6E9352',4)+P('M3 0Q73-43 132-34','none',2,'#35553B'));}
 return G(x,y,s,0,c);
}
export function bush(x,y,s=1,phase=0,tone=0){
 let c=P('M-103 35Q-139-11-91-35Q-98-91-42-81Q-6-127 31-82Q87-105 100-51Q154-41 118 17Q114 52 61 51L-52 59Z',tone===1?'#31553B':'url(#leafShade)',5,'#354A34');
 for(let j=0;j<9;j++){let a=j*1.98,x0=Math.cos(a)*70,y0=Math.sin(a)*43-25;
  c+=G(x0,y0,.6,Math.sin(phase+j)*4,P('M-20 10Q-48-30-6-50Q31-20 17 9Q0 24-20 10Z',j%3===0?'#A7B77A':j%3===1?'#6E9854':'#507A45',3,'#3B5E38')+P('M-6-39L-2 14M-5-13L-19-23M-3-4L13-21','none',2,'#ABC184'));}
 return G(x,y,s,0,c);
}
export function island(x,y,s=1,phase=0,dark=false){
 let c=E(0,19,222,21,'#E3CEA1',3,'#4F796A')+P('M-210 10Q-205-46-154-57Q-150-120-87-104Q-39-183 30-120Q103-160 137-98Q191-97 213 5Z',dark?'#355954':'#5A8555',5,'#35564B')+
 P('M-190-3Q-98-49-89-93Q-29-50-16-27Q71-83 120-83Q165-18 199 2Z',dark?'#527369':'#8FA673',3,'#54754C');
 for(let j=0;j<4;j++)c+=palm(-114+j*68,4,(.41+j%2*.12),phase+j);
 c+=P('M-214 21Q0 43 227 17','none',7,'#B8D5BC');
 return G(x,y,s,0,c);
}
export function ocean(t,{night=false,horizon=710}={}){
 let s=R(0,0,1080,1920,night?'url(#nightSky)':'url(#sky)');
 if(night){s+=E(818,272,74,74,'#F0EAD3',0);for(let j=0;j<35;j++)s+=E(35+rnd(j+30)*1010,85+rnd(j+100)*560,1.5+rnd(j)*2,1.5+rnd(j)*2,'#EFE7C9',0);}
 else {s+=E(167,318,91,91,'#F6E5B0',0);for(let j=0;j<5;j++)s+=cloud(130+j*256+Math.sin(t*.07+j)*20,190+(j%3)*143,.55+(j%2)*.28);}
 s+=R(0,horizon,1080,1920-horizon,night?'url(#nightSea)':'url(#sea)');
 s+=P('M0 '+horizon+'Q280 '+(horizon-8)+' 540 '+horizon+'T1080 '+horizon,'none',3,night?'#789392':'#D1D2AC');
 for(let row=0;row<18;row++){let y=horizon+35+row*67;for(let j=0;j<5;j++){
  let x=((j*253+row*49+t*(night?10:15)*(1+row*.015))%1370)-180,w=40+rnd(row*5+j)*100;
  s+=P('M'+fmt(x)+' '+y+'q'+fmt(w*.3)+' -7 '+fmt(w*.55)+' -1t'+fmt(w*.45)+' 0','none',1.5+row*.13,night?'#608A92':'#A5CBC0',{'opacity':.23+row*.013});}}
 return s;
}
export function wake(x,y,s,t,strength=1){
 let c='';for(let i=0;i<7;i++){let p=(t*.85+i*.15)%1;
 c+=E(-210-i*29,y?0:0,130+p*130,12+p*13,'none',4,'#C9E3D4',{'opacity':(1-p)*.45*strength,transform:'translate('+fmt(-p*140)+' '+fmt(i%2*13)+')'});}
 c+=P('M-400 18Q-60 57 368 6M-370 36Q0 74 362 20','none',5,'#DCEDDB',{'opacity':.7*strength});
 return G(x,y,s,0,c);
}
export function frond(x,y,s=1,r=0,phase=0,muted=false){
 let c=P('M0 145Q-12-22 6-170','none',12,'#4A643B');
 for(let j=0;j<8;j++){
 const yy=-152+j*35,len=65+Math.sin(j*.5)*36;
 for(let sign of [-1,1])c+=G(1,yy,1,sign*(3+Math.sin(phase+j)*2),P('M0 18Q'+(sign*len*.6)+' -67 '+(sign*len)+' -51Q'+(sign*len*.6)+' 1 0 18Z',muted?'#8B9557':j%2?'#79A253':'#9BB669',4,'#3E6038')+L(0,18,sign*len*.87,-43,'#B0C681',2));
 }
 return G(x,y,s,r,c);
}
export function foreground(t,night=false){
 return G(-55,1700,1.4,-36,frond(0,0,1,0,t,night),{opacity:night?.8:.94})+
 G(1110,1850,1.35,36,frond(0,0,1,0,t+3,night),{opacity:night?.9:1});
}

function ik(a,b,l1,l2,side=1){
 let dx=b.x-a.x,dy=b.y-a.y,d=Math.sqrt(dx*dx+dy*dy);d=Math.min(l1+l2-.01,Math.max(.01,d));
 let aa=Math.atan2(dy,dx)+side*Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));
 return {x:a.x+Math.cos(aa)*l1,y:a.y+Math.sin(aa)*l1};
}
export function sailor(x,y,s,t,{pose='idle',kind=0,expression='calm',look=0,handL=null,handR=null,walkTime=null,walkHz=1.4,tilt=0,cap=true}={}){
 const phase=(walkTime??0)*walkHz,bob=walkTime===null?Math.sin(t*1.8+kind)*1.2:-3*Math.cos(phase*Math.PI*4);
 const hipY=-98+bob,shirt=kind===2?'#304E5B':kind===1?'#8A9D91':'#527C89';
 let c=E(0,5,68,12,'#202F2C',0,C.ink,{opacity:.18});
 let legs='';
 for(let side of [-1,1]){
  let target={x:side*24,y:0};
  if(walkTime!==null){let ph=(phase+(side===1?.5:0))%1;if(ph<.6)target.x=side*8+18-ph*60;else{let q=(ph-.6)/.4;target.x=side*8+mix(-18,18,ease(q));target.y=-Math.sin(q*Math.PI)*24;}}
  let hip={x:side*24,y:hipY},knee=ik(hip,target,58,54,side);
  legs+=L(hip.x,hip.y,knee.x,knee.y,C.ink,31)+L(knee.x,knee.y,target.x,target.y-9,C.ink,27)+
   L(hip.x,hip.y,knee.x,knee.y,'#334B57',23)+L(knee.x,knee.y,target.x,target.y-9,'#334B57',19)+
   P('M'+(target.x-17)+' '+(target.y-15)+'q20-6 41 8v10h-45Z','#3F3A32',4);
 }
 c+=legs;
 c+=G(0,bob,1,0,P('M-40-183Q0-205 42-183L48-89Q0-71-47-90Z',shirt,5)+
 P('M-36-181L-10-161L0-187L12-160L36-181','none',4,'#DFDAC4')+
 L(0,-164,0,-93,'#334B55',2)+E(6,-141,2.5,2.5,'#D6B675',0)+E(6,-116,2.5,2.5,'#D6B675',0)+
 P('M-34-115H-13V-101H-34Z',shirt,2,'#3C5860'));
 const shoulders=[{x:-41,y:-178+bob},{x:41,y:-178+bob}];
 let hands=[handL??{x:-57,y:-97+bob},handR??{x:58,y:-96+bob}];
 if(pose==='carry'&&!handL&&!handR)hands=[{x:-54,y:-167+bob},{x:58,y:-157+bob}];
 if(pose==='quiet')hands=[{x:-7,y:-221+bob},{x:53,y:-104+bob}];
 if(pose==='point')hands=[{x:-59,y:-102+bob},{x:104,y:-206+bob}];
 if(pose==='pull'&&!handL&&!handR)hands=[{x:-37,y:-225+bob},{x:58,y:-209+bob}];
 if(pose==='cheer')hands=[{x:-88,y:-246+bob},{x:88,y:-244+bob}];
 for(let i=0;i<2;i++){let a=shoulders[i],b=hands[i],elbow=ik(a,b,58,53,i===0?1:-1);
 c+=L(a.x,a.y,elbow.x,elbow.y,C.ink,27)+L(elbow.x,elbow.y,b.x,b.y,C.ink,23)+
 L(a.x,a.y,elbow.x,elbow.y,shirt,19)+L(elbow.x,elbow.y,b.x,b.y,shirt,15)+E(b.x,b.y,12,13,C.white,4)+
 P('M'+(b.x-6)+' '+(b.y+3)+'q5-5 12-1','none',1.8,'#AAA69A');}
 let head=E(0,-242,65,63,C.white,5)+P('M-62-257Q-68-205-24-184Q-61-191-65-234Z','#D5D8D3',0)+
 E(-62,-239,9,16,C.white,4)+E(63,-239,8,15,C.white,4);
 const blinking=((t+kind*.83)%4.2)<.13;
 const shocked=expression==='shock',happy=expression==='happy',stern=expression==='stern',worried=expression==='worry';
 if(blinking)head+=P('M-33-244q10 7 20 0M13-244q10 7 20 0','none',4);
 else if(shocked)head+=E(-24+look,-245,11,15,C.white,3)+E(24+look,-245,11,15,C.white,3)+E(-24+look,-245,4,7,C.ink,0)+E(24+look,-245,4,7,C.ink,0);
 else head+=E(-24+look,-242,5,8,C.ink,0)+E(24+look,-242,5,8,C.ink,0);
 head+=P(stern?'M-39-265L-14-257M15-257L39-265':worried?'M-39-257L-15-269M15-269L39-257':'M-38-263q13-9 25-2M13-265q13-7 25 2','none',4);
 if(happy)head+=P('M-22-217Q0-199 23-218Q18-186 0-188Q-17-190-22-217Z','#6F4038',3)+P('M-18-214Q0-208 19-215L16-207H-15Z',C.white,0);
 else if(shocked)head+=E(0,-208,11,15,'#6D4039',3);
 else head+=P(worried?'M-14-201Q0-216 14-201':'M-13-208Q0-199 14-209','none',3);
 head+=P('M-42-218l-5 6M-35-216l-4 6M37-216l4 6M44-217l5 6','none',2,'#C9C2B6');
 if(kind===2)head+=P('M-24-213Q-11-223 0-214Q13-224 26-215Q15-200 0-209Q-14-200-24-213Z','#6C5B46',3);
 if(cap)head+=P('M-63-277Q-46-319 7-312Q48-311 64-279L53-268H-53Z','#F0EADC',5)+
 P('M-57-280Q0-292 58-280L55-263Q0-272-55-261Z','#294858',4)+E(0,-282,10,9,'#D3B268',2)+L(0,-287,0,-277,C.ink,2)+L(-5,-280,5,-280,C.ink,2)+P('M-14-266Q15-274 48-267Q47-253 24-251Z','#273B41',3);
 c+=G(0,bob,1,tilt,head);
 if(pose==='quiet')c+=G(-7,-219+bob,1,-3,R(-4,-12,8,26,C.white,4,{stroke:C.ink,'stroke-width':3}));
 return G(x,y,s,0,c);
}

export function branch(x,y,s=1,r=0,t=0,old=false){
 let c=P('M-113 52Q-12-16 106-49','none',14,'#654B32')+P('M-45 8L-80-52M5-13L12-88M54-35L72 18','none',7,'#76563A');
 for(let j=0;j<11;j++){let xx=-100+j*20,yy=37-j*8;
 c+=G(xx,yy,1,(j%2?-45:45)+Math.sin(t*2+j)*2,P('M0 0Q-54-34-13-72Q27-48 0 0Z',old?(j%2?'#A5A068':'#85905C'):(j%2?'#6D944E':'#8BA85E'),3,'#3E5935')+L(-12,-61,0,0,old?'#B4AB79':'#B4CA84',2));}
 return G(x,y,s,r,c);
}
export function monkey(x,y,s,t,{swing=0,expression='happy',handLeaf=false}={}){
 const blink=t%3.7<.14;let c=P('M42-45Q111-92 111-32Q108 22 66-1Q48-18 81-28','none',17,'#765138')+
 P('M42-45Q111-92 111-32Q108 22 66-1Q48-18 81-28','none',8,'#A37A4F')+
 E(-22,-22,17,34,'#8C623F',4)+E(23,-22,17,34,'#8C623F',4)+
 E(-25,4,20,9,'#C3A276',4)+E(27,4,20,9,'#C3A276',4)+E(0,-73,45,57,'#8F6644',5)+E(0,-66,28,40,'#CEAF7B',3)+
 L(-32,-105,-61,-154,C.ink,20)+L(-32,-105,-61,-154,'#976E47',13)+E(-62,-157,14,15,'#C9A977',4)+
 L(34,-106,64,-88,C.ink,20)+L(34,-106,64,-88,'#976E47',13)+E(65,-88,14,15,'#C9A977',4)+
 E(-56,-164,25,29,'#916340',4)+E(56,-164,25,29,'#916340',4)+E(-56,-164,15,19,'#CEAD79',2)+E(56,-164,15,19,'#CEAD79',2)+
 E(0,-172,59,56,'#8B603C',5)+P('M-44-188Q-25-211 0-193Q28-214 45-187Q59-161 32-135Q0-116-31-136Q-59-154-44-188Z','#D1B181',4)+
 (blink?P('M-30-177q10 7 20 0M11-177q10 7 20 0','none',4):E(-21,-174,5,8,C.ink,0)+E(21,-174,5,8,C.ink,0))+
 E(0,-152,8,5,'#674A37',0)+P('M-21-141Q0-125 24-143','none',4)+P('M-28-204Q-17-213-5-207M9-208Q23-216 32-207','none',4);
 if(handLeaf)c+=G(73,-89,.7,60,P('M0 0Q-49-28-10-68Q24-42 0 0Z','#8FA660',3)+L(-8,-57,0,0,'#C1CC80',2));
 return G(x,y,s,swing,c);
}

export function deck(t,{night=false,side=0}={}){
 let s=ocean(t,{night,horizon:690});
 s+=island(-70,795,1.1,t,night)+island(1020,827,.85,t,night);
 s+=P('M-70 1040L820 888L1160 1120V1940H-70Z','url(#planks)',5);
 for(let i=0;i<12;i++)s+=L(-500+i*200,1920,410+i*27,1000,'#775A3F',3,{opacity:.65});
 s+=P('M-30 887L1140 1010L1136 1093L-30 969Z','#A8B1A0',5)+P('M-30 931L1139 1053','none',4,'#D7D5B8');
 for(let j=0;j<8;j++)s+=L(j*170-20,1000+j*14,j*170-20,810+j*20,'#708B8B',14);
 s+=P('M-30 810L1140 943','none',15,'#A3B2A3')+P('M-30 806L1140 939','none',3,'#D6D9BB');
 s+=G(-100,390,1,0,R(0,0,340,630,'#81948F',18,{stroke:C.ink,'stroke-width':6})+R(65,95,220,225,'#364E58',18,{stroke:C.ink,'stroke-width':6})+R(80,110,190,185,'#7DA5AD',10)+L(175,110,175,299,'#334E55',8)+L(80,200,265,200,'#334E55',8)+P('M95 131L155 127L95 177Z','#B5CCC3',0));
 if(night)s+=R(0,0,1080,1920,'#172C45',0,{opacity:.22});
 return s;
}
