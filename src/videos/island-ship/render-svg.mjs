import {C,P,R,E,L,G,T,tag,defs,ocean,island,foreground,deck,sailor,monkey,branch,frond,bush,wake,cloud,mix,ease,progress,clamp,rnd,fmt} from './art.mjs';
import {ship,plane,mapBoard,harbor} from './vessel.mjs';
import {WORDS,DURATION} from './timing.mjs';

export const SHOTS=[
 {id:'hook',s:0,e:4.5},{id:'map',s:4.5,e:9.15},{id:'escape',s:9.15,e:12.2},
 {id:'guns',s:12.2,e:15.6},{id:'loading',s:15.6,e:19.55},{id:'covering',s:19.55,e:21.8},
 {id:'monkey',s:21.8,e:26.8},{id:'moving-island',s:26.8,e:28.95},{id:'night',s:28.95,e:30.75},
 {id:'day',s:30.75,e:33.3},{id:'quiet',s:33.3,e:37.2},{id:'refresh',s:37.2,e:40.9},
 {id:'garden',s:40.9,e:44.1},{id:'australia',s:44.1,e:46.85},{id:'loop',s:46.85,e:DURATION}
];
export const SHOT_STARTS=SHOTS.map(s=>s.s);
const boat=(t,cover=0,x=540,y=1110,size=1.12,extra={})=>(extra.still?'':wake(x,y+135*size,size,t,1-cover*.3))+ship(x,y,size,t,{cover,...extra});
function foregroundDeck(y=1620){
 let c=P('M-30 '+y+'L1110 '+(y+145)+'V1940H-30Z','url(#planks)',5);
 for(let i=0;i<8;i++)c+=L(-500+i*300,1930,80+i*130,y+10+i*17,'#72563B',3);
 c+=P('M-30 '+y+'L1110 '+(y+145)+'V'+(y+178)+'L-30 '+(y+33)+'Z','#758E89',5);
 return c;
}

function hook(t,ending=false){
 const z=t;let c=ocean(z,{horizon:770});
 c+=island(-80,835,1.1,z)+island(1037,809,.87,z);
 c+=boat(z,1,550+Math.sin(z*.4)*15,1068,1.12,{yaw:.26+Math.sin(z*.32)*.08});
 // A close foreground branch and the sailor's gesture reveal that the 'island' is a vessel.
 let reveal=Math.sin(z*1.3)*3;
 c+=monkey(890,978,.48,z,{swing:Math.sin(z*1.6)*3,handLeaf:true});
 c+=foregroundDeck(1635);
 c+=G(0,0,1,0,branch(178,1740,.87,-18+reveal,z),{opacity:.95});
 c+=sailor(251,1782,1.82,z,{kind:0,pose:'carry',expression:'happy',look:4,tilt:Math.sin(z*.9)*2});
 c+=branch(251,1484,1.38,31,z);
 c+=foreground(z);
 return c;
}

function mapScene(t){
 let c=R(0,0,1080,1920,'#586D64');
 c+=P('M-50 0H1130V1920H-50Z','url(#planks)',0);
 c+=G(540,970,1+progress(t,0,4.6)*.035,-4,mapBoard(t,{route:0,threat:t>1.4}).replace('translate(540 470)','translate(-540 -470)'));
 // Real illustrated map is laid on a navigator's table rather than an arbitrary HUD.
 c=R(0,0,1080,1920,'url(#planks)')+G(0,80,1,0,mapBoard(t,{route:0,threat:t>1.35}));
 if(t>1.5){for(let j=0;j<3;j++){let p=progress(t,1.6+j*.35,2.8+j*.35);c+=plane(150+j*315,430+p*315,.34,t,{angle:160,far:false});}}
 c+=G(106,1590,1,-13,R(-33,-250,102,500,'#7B5D3D',12,{stroke:C.ink,'stroke-width':5})+R(-16,-216,68,431,'#D5B378',5,{stroke:'#6C593D','stroke-width':3})+
 Array.from({length:20},(_,i)=>L(-11,-194+i*20,i%5===0?17:6,-194+i*20,'#735E3F',2)).join(''));
 c+=G(939,1722,1,0,E(0,0,106,92,'#B89961',5)+E(0,0,84,71,'#E5D4A7',4)+P('M0-61L12-5L0 60L-12 5Z','#7A9A9B',3)+P('M0-61L12-5L-12 5Z','#B3634C',2));
 return c;
}
function escapeScene(t){
 let c=ocean(t+10,{horizon:750});
 c+=island(-60,811,1,t)+island(1080,855,.7,t);
 c+=boat(t,0,475+ease(t/3.05)*75,1118,1.08,{yaw:.38-t*.026});
 // A second physical plan in the foreground gives the destination and route.
 c+=G(756,1669,.64,-7,R(-350,-140,700,280,'url(#paper)',16,{stroke:'#61503A','stroke-width':6})+
 T('JAVA',-233,-42,32,'#625F43')+T('AUSTRALIA',153,82,38,'#625F43')+
 P('M-225-9Q-192 110 26 87','none',7,'#8E5B43',{'stroke-dasharray':'16 15'})+
 P('M13 59L54 83L14 108','#8E5B43',0));
 c+=foreground(t);
 return c;
}
function gunScene(t){
 let c=deck(t);
 c+=G(485,1240,1.7,0,E(0,160,180,35,'#577C7C',4)+P('M-47 139L-31 8L39 8L61 139Z','#82938A',5)+
 E(2,27,73,35,'#B5B9A5',5)+P('M-22 2L270-62L280-27L5 45Z','#8A9F96',6)+E(278,-44,12,21,'#334D54',4)+
 P('M-81 37L-47-24L2-38L20-10L-22 61Z','#9DAEA1',5)+L(-70,45,37,10,'#D1CFB0',4));
 c+=sailor(242,1635,1.7,t,{kind:2,pose:'point',expression:'worry',look:4});
 c+=plane(1030-t*280,356+Math.sin(t*.8)*25,.27,t,{angle:-72,far:true});
 return c+foreground(t);
}
function loading(t){
 let c=deck(t);
 const duration=2.6,travel=progress(t,0,duration),walkT=Math.min(t,duration),x=220+travel*365;
 c+=branch(901,1496,1.2,-25,t)+branch(906,1559,1.15,8,t+1)+branch(819,1507,1.05,-5,t+3);
 c+=sailor(820,1422,1.32,t,{kind:1,pose:'pull',expression:'calm',look:-3,tilt:-3,
 handL:{x:-6,y:-227},handR:{x:-8,y:-183}});
 c+=G(0,0,1,0,L(812,1122,800,351,'#5C6245',13)+L(812,1122,800,351,'#D3C19A',7));
 c+=G(765,343,1,0,E(0,0,37,34,'#846A44',5)+E(0,0,19,18,'#CED0AD',4)+L(-39,-5,45,-5,'#2E4A4F',8));
 c+=sailor(x,1470,1.55,t,{kind:0,pose:'carry',expression:travel<1?'calm':'happy',look:5,walkTime:travel<1?walkT:null,walkHz:365/(duration*60*1.55)});
 const hz=365/(duration*60*1.55),bodyBob=travel<1?-3*Math.cos(walkT*hz*Math.PI*4):Math.sin(t*1.8)*1.2;
 c+=branch(x,1216+bodyBob*1.55,1.18,31,t);
 // A corner of the net and a bundle rise under rope tension.
 const lift=ease(progress(t,1.3,3.8))*215;
 c+=branch(820,980-lift,1.5,-3+Math.sin(t*1.2)*2,t);
 c+=L(799,330,810,927-lift,'#3E4B3A',10)+L(799,330,810,927-lift,'#C5B28B',5);
 return c+G(0,1740,1.3,-40,frond(0,0,1,0,t));
}
function covering(t){
 let c=ocean(t,{horizon:710})+island(1020,800,.75,t);
 c+=boat(t,.45+.55*ease(t/2),505,1273,1.54,{yaw:.25,crew:false,flag:false});
 const bundleY=510+ease(t/2.1)*450;
 c+=branch(791,bundleY,1.08,18+Math.sin(t*.8)*3,t);
 c+=L(726,198,782,bundleY+8,'#6F6947',12)+L(726,198,782,bundleY+8,'#CCBE97',6);
 return c+frond(-5,1200,1.8,-38,t)+frond(1090,1410,1.7,39,t);
}
function monkeyScene(t){
 let c=deck(t+20);
 c+=bush(477,1247,3.15,t)+frond(118,1050,2.3,-28,t)+frond(940,1280,2.1,28,t);
 c+=P('M-100 570Q442 738 1200 459','none',38,'#684C32')+P('M-100 558Q442 726 1200 447','none',13,'#A17B4C');
 const swing=8*Math.sin(t*2.1)*Math.exp(-t*.25),ang=swing*Math.PI/180,ms=2.05;
 const gripX=432,gripY=920,mx=gripX+(62*Math.cos(ang)-157*Math.sin(ang))*ms,my=gripY+(62*Math.sin(ang)+157*Math.cos(ang))*ms;
 c+=L(gripX,628,gripX,gripY,'#6A6240',16)+L(gripX,628,gripX,gripY,'#AAB475',7);
 c+=monkey(mx,my,ms,t,{swing,handLeaf:t>1.4});
 c+=sailor(128,1690,1.43,t,{kind:0,expression:t<1.4?'shock':'happy',look:5,pose:'idle'});
 c+=frond(1110,1755,1.9,48,t);
 if(t<.8)c+=G(0,0,1,0,frond(530-ease(t/.8)*740,974,3.4,-37,t),{opacity:1-progress(t,.6,.8)});
 return c;
}
function movingIsland(t){
 let c=ocean(t,{horizon:710})+island(30,806,1.0,t)+island(1050,787,.85,t);
 let x=430+ease(t/2.15)*160;
 c+=boat(t,1,x,1137,1.0,{yaw:.2+Math.sin(t)*.07});
 c+=foregroundDeck(1600);
 c+=sailor(230,1770,2.08,t,{kind:2,pose:'point',expression:'shock',look:5,tilt:-5});
 c+=frond(1037,1820,2.0,35,t);
 return c;
}
function nightScene(t){
 let c=ocean(t+30,{night:true,horizon:730});
 c+=island(-20,792,1.0,t,true)+island(1090,831,1.25,t,true);
 c+=boat(t+30,1,435+135*ease(t/1.8),1180,1.06,{yaw:.24});
 c+=R(0,0,1080,1920,'#142D4A',0,{opacity:.2});
 c+=foreground(t,true);
 // Brief atmospheric change, same vessel trajectory and scale as the adjoining shot.
 const p=1-ease(progress(t,0,.16));
 if(p>0)c+=R(0,0,1080,1920,'#DBC99C',0,{opacity:p*.32});
 return c;
}
function dayScene(t){
 let c=ocean(t+34,{horizon:700});
 c+=island(-60,796,1.4,t)+island(1034,832,1.25,t);
 c+=boat(t,1,635,1160,1.02,{yaw:.24,still:true});
 c+=island(225,1360,1.5,t);
 c+=frond(-70,1760,2,-46,t)+frond(1150,1900,1.9,38,t);
 return c;
}
function quietScene(t){
 let c=deck(t+35);
 c+=bush(1030,1090,1.8,t)+frond(65,992,1.4,-37,t);
 c+=sailor(434,1594,2.09,t,{kind:2,pose:'quiet',expression:'stern',look:0,tilt:-2});
 c+=sailor(870,1510,1.46,t,{kind:0,pose:'idle',expression:t<.75?'shock':'calm',look:-5,tilt:3});
 c+=monkey(940,1118,.68,t,{swing:Math.sin(t*.7)*.5});
 c+=frond(1050,1800,1.8,35,t);
 return c;
}
function refreshScene(t,gag=false){
 let c=deck(t+40);
 c+=bush(523,1070,2.65,t)+frond(12,940,1.5,-25,t);
 const q=ease(progress(t,.45,2.3));
 c+=sailor(294,1511,1.62,t,{kind:0,pose:'carry',expression:'calm',look:5,tilt:Math.sin(t)*2,
  handL:{x:-54+q*12,y:-167-q*25},handR:{x:58+q*12,y:-157-q*25}});
 c+=sailor(817,1465,1.41,t,{kind:1,pose:'carry',expression:'happy',look:-4,tilt:-3,
  handL:{x:-54-q*80,y:-167+q*24},handR:{x:58-q*80,y:-157+q*24}});
 // The root of each branch stays on a hand target; leaves lag the handoff.
 c+=branch(294+q*20,1248-q*40,1.28,31,t,true);
 c+=branch(813-q*113,1237+q*34,1.08,31,t+1,false);
 if(t>1.2){let fall=progress(t,1.2,3.6);c+=G(497+fall*74,980+fall*540,1,fall*230,P('M0 0Q-35-42 5-74Q45-36 0 0Z','#A4A46A',3));}
 if(gag){
  const climb=ease(progress(t,3.7,4.5));
  c+='<defs><clipPath id="gagBehindBush"><rect width="1080" height="900"/></clipPath></defs>';
  c+=tag('g',{'clip-path':'url(#gagBehindBush)'},monkey(548,898+(1-climb)*390,1.12,t,{swing:Math.sin(t*1.8)*3,handLeaf:true}));
  c+=P('M300 1467Q310 1475 323 1468M790 1429Q804 1436 815 1428','none',4,'#E3CA91');
 }
 c+=frond(1080,1727,1.8,37,t);
 return c;
}
function australiaScene(t){
 let c=ocean(t+44,{horizon:760});
 c+=harbor(t);
 c+=boat(t,1,410+ease(t/2.75)*210,1300,.97,{yaw:.25,crew:true});
 c+=foregroundDeck(1680);
 c+=sailor(935,1745,1.47,t,{kind:1,pose:t>.8?'cheer':'point',expression:'happy',look:-5});
 c+=G(236,1712,1,-4,R(-184,-95,367,163,'#87694B',12,{stroke:C.ink,'stroke-width':5})+
 R(-172,-82,344,137,'#D6C392',6,{stroke:'#A78C5F','stroke-width':3})+T('GERALDTON',0,-28,34,'#425F5E')+T('AUSTRALIA',0,19,32,'#425F5E'));
 return c;
}
function loopScene(t){
 let c=hook(t-DURATION,true);
 let pp=progress(t,47.8,49.65);
 if(pp>0&&t<50.5){
  let w=Math.sin(pp*Math.PI);
  c+=G(1060-w*175,1290,.9+w*.32,-30+w*17,frond(0,0,1,0,t),{opacity:Math.min(1,(50.5-t)*3)});
 }
 return c;
}

function captionGroups(){
 let arr=[],cur=[];
 for(let i=0;i<WORDS.length;i++){
  const w=WORDS[i];cur.push(w);
  const next=WORDS[i+1],end=/[.!?…]$/.test(w.t),pause=next&&next.s-w.e>.27;
  if(cur.length===3||end||pause||!next){arr.push(cur);cur=[];}
 }
 return arr;
}
const GROUPS=captionGroups();
export function captions(t){
 if(t>DURATION-.15)return '';
 const group=GROUPS.find(g=>t>=g[0].s&&t<=g[g.length-1].e+.09);
 if(!group)return '';
 const vals=group.map(w=>w.t.replace(/[.…,!?]+$/g,'').toUpperCase()),txt=vals.join(' ');
 const size=txt.length>23?51:txt.length>18?58:64;
 let x=540,scale=1+.032*Math.exp(-(t-group[0].s)*16);
 const spans=group.map((w,i)=>tag('tspan',{dx:i?18:0,fill:t>=w.s&&t<=w.e+.02?C.cyan:'#FFFDF4'},escWord(vals[i]))).join('');
 const text=tag('text',{x:0,y:0,'xml:space':'preserve','font-family':'Montserrat','font-weight':800,'font-size':size,'text-anchor':'middle',fill:'#FFFDF4',stroke:'#242B28','stroke-width':12,'stroke-linejoin':'round','paint-order':'stroke fill'},spans);
 return G(x,1516,scale,0,text);
}
function escWord(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}

export function renderSVG(t,{cover=false,noCaptions=false}={}){
 let shot=SHOTS.find(z=>t>=z.s&&t<z.e)||SHOTS[SHOTS.length-1],local=t-shot.s,c='';
 if(cover){
  c=hook(.6)+sailor(808,1840,2.65,.6,{kind:2,expression:'shock',pose:'point',look:-5});
  c+=G(0,0,1,0,T("IT'S A WARSHIP",540,228,111,'#FFFDF0',{'font-family':'Luckiest Guy','font-weight':400,stroke:'#25352D','stroke-width':14,'paint-order':'stroke fill'})+
  T('NOT AN ISLAND',540,365,111,C.cyan,{'font-family':'Luckiest Guy','font-weight':400,stroke:'#25352D','stroke-width':14,'paint-order':'stroke fill'}));
 }else{
  switch(shot.id){
   case 'hook':c=hook(t);break;case 'map':c=mapScene(local);break;case 'escape':c=escapeScene(local);break;
   case 'guns':c=gunScene(local);break;case 'loading':c=loading(local);break;case 'covering':c=covering(local);break;
   case 'monkey':c=monkeyScene(local);break;case 'moving-island':c=movingIsland(local);break;
   case 'night':c=nightScene(local);break;case 'day':c=dayScene(local);break;case 'quiet':c=quietScene(local);break;
   case 'refresh':c=refreshScene(local);break;case 'garden':c=refreshScene(local+3.7,true);break;
   case 'australia':c=australiaScene(local);break;case 'loop':c=loopScene(t);break;
  }
  // The only masked scene change is made by foliage already present in the set.
  for(const cut of [19.55,21.8]){
   if(Math.abs(t-cut)<.17){let pp=(t-(cut-.17))/.34;
    c+=frond(mix(1350,-450,pp),960,4.1,-28,t);
   }
  }
  c+=R(0,0,1080,1920,'url(#sunlight)')+R(0,0,1080,1920,'url(#vignette)');
  if(!noCaptions)c+=captions(t);
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1080" height="1920" viewBox="0 0 1080 1920">'+defs()+c+'</svg>';
}
