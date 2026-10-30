import {C,P,R,E,L,G,T,tag,mix,ease,rnd,fmt,bush,frond,sailor,monkey,progress} from './art.mjs';

// Small original 3-D mesh, projected into the same illustrated vector language.
// x = longitudinal axis, y = height, z = beam. The camera changes the projection.
export function ship(x,y,s,t,{cover=0,yaw=.28,elevation=.23,crew=true,flag=true,roll=true}={}){
 const ca=Math.cos(yaw),sa=Math.sin(yaw),ce=Math.cos(elevation),se=Math.sin(elevation);
 const q=(a,b,c)=>[a*ca+c*sa,-b*ce+(c*ca-a*sa)*se];
 const d=points=>points.map((p,i)=>(i?'L':'M')+q(...p).map(fmt).join(' ')).join(' ')+'Z';
 const poly=(pts,fill,sw=4,stroke=C.ink)=>P(d(pts),fill,sw,stroke);
 const line=(a,b,col=C.ink,sw=4)=>{let aa=q(...a),bb=q(...b);return L(...aa,...bb,col,sw);};
 const box=(xx,yy,zz,w,h,deep,front='#8D9C94',top='#C1C5AE')=>
  poly([[xx,yy,zz],[xx+w,yy,zz],[xx+w,yy+h,zz],[xx,yy+h,zz]],'#667C7C')+
  poly([[xx,yy,zz+deep],[xx+w,yy,zz+deep],[xx+w,yy+h,zz+deep],[xx,yy+h,zz+deep]],front)+
  poly([[xx+w,yy,zz],[xx+w,yy,zz+deep],[xx+w,yy+h,zz+deep],[xx+w,yy+h,zz]],'#718887')+
  poly([[xx,yy+h,zz],[xx+w,yy+h,zz],[xx+w,yy+h,zz+deep],[xx,yy+h,zz+deep]],top);
 let c='';
 c+=poly([[-376,36,-80],[306,36,-68],[437,29,0],[349,-68,0],[-315,-84,-56]],'#5F767B');
 c+=poly([[-376,36,80],[306,36,68],[437,29,0],[349,-68,0],[-315,-84,56]],'url(#hull)',5);
 c+=poly([[-376,36,-80],[-376,36,80],[-315,-84,56],[-315,-84,-56]],'#546C70',5);
 c+=poly([[-376,36,-80],[306,36,-68],[437,29,0],[306,36,68],[-376,36,80]],'#B4B4A0',5);
 c+=line([-365,-48,75],[337,-42,54],'#AAB6A8',3);
 c+=line([-341,-71,61],[351,-59,24],'#3E5A63',5);
 for(let k=0;k<17;k++){let xx=-333+k*40;let a=q(xx,15,78);c+=E(a[0],a[1],5.7,6.6,'#233E4C',2,'#B1BDB0');}
 for(let k=0;k<8;k++){let xx=-300+k*81;c+=line([xx,28,79],[xx,-54,63],'#6D8585',1.7);let p=q(xx,-28,73);c+=E(...p,1.8,1.8,'#C0C7B5',0);}
 // Far railing before the deckhouse.
 for(let k=0;k<18;k++){let xx=-360+k*42;c+=line([xx,39,-74],[xx,82,-74],'#525F5D',4);}
 c+=line([-360,80,-74],[331,80,-58],'#BFC6B0',5);
 c+=box(-200,40,-59,286,83,118);
 c+=box(-21,124,-49,144,77,99,'#9DADA0','#CECEB3');
 c+=box(1,202,-48,97,22,96,'#9DAAA0','#D5CFB0');
 for(let j=0;j<4;j++){let xx=-8+j*31;c+=poly([[xx,151,51],[xx+22,151,51],[xx+22,188,51],[xx,188,51]],'#3D5C64',3)+
 poly([[xx+3,176,52],[xx+17,176,52],[xx+17,185,52],[xx+3,185,52]],'#A6C3BA',0);}
 for(let j=0;j<5;j++){let xx=-182+j*47;c+=poly([[xx,65,61],[xx+26,65,61],[xx+26,102,61],[xx,102,61]],'#516E72',3);}
 // Stack and ventilators, kept recognisable when foliage is absent.
 c+=box(-157,121,-30,52,119,60,'#81948D','#C3C4AB');
 c+=box(-160,218,-33,58,24,66,'#354D52','#263A40');
 for(let j=0;j<3;j++){let xx=-238-j*29;c+=box(xx,42,5,21,29,24,'#8F9E95','#CECCB3');}
 // Foredeck gun shown as a small defensive mount, never firing at an invented attacker.
 let gun=q(268,58,0);c+=G(gun[0],gun[1],1,-6,E(0,10,41,15,'#6D8280',3)+R(-13,-27,24,37,'#7F938C',6,{stroke:C.ink,'stroke-width':3})+
 P('M-5-27L85-37L90-24L0-13Z','#92A399',4)+L(90,-30,108,-31,'#354F55',11));
 // Anchor, winch and tied deck cable.
 const a=q(357,4,56);
 c+=G(...a,.7,-10,P('M0-17V24M-22 8Q-24 36 0 39Q25 36 22 8M-15-7H15','none',5,'#2F4952')+E(0,-23,6,6,'none',4,'#2F4952'));
 let w=q(-285,54,38);c+=G(...w,.6,0,E(0,0,37,13,'#756746',3)+P('M-35-3Q-18-25 0-4Q20-25 35-3','none',6,'#BFA777'));
 // Mast with rigging.
 c+=line([35,226,-12],[35,393,-12],'#4C5B57',6)+line([-30,330,-12],[98,330,-12],'#4C5B57',5)+
 line([-100,124,-40],[35,388,-12],'#6F7562',1.8)+line([35,388,-12],[215,43,-30],'#6F7562',1.8);
 if(flag&&cover<.5){let f=q(35,377,-12);c+=G(...f,.7,0,P('M0 0Q20-12 41 0T88 0V44Q66 33 44 44T0 44Z','#F0E8CF',2)+P('M0 0Q20-12 41 0T88 0V15Q66 3 44 15T0 15Z','#BC5849',0)+P('M0 29Q20 17 41 29T88 29V44Q66 33 44 44T0 44Z','#4A6A87',0));}
 // Front rails are drawn after the major structures.
 for(let k=0;k<18;k++){let xx=-360+k*42;c+=line([xx,38,76],[xx,79,76],'#536B6D',3.5);}
 c+=line([-360,79,76],[330,79,57],'#CBD1B7',5);
 const fol=Math.max(0,Math.min(1,cover));
 // Pairs of layers with distinct local motions, anchored to the vessel mesh.
 if(fol>0){
  const clusters=[[-304,94,39,.9],[-229,145,30,1.1],[-135,233,28,1.05],[-45,272,24,1.18],[60,266,26,1.15],[150,149,36,1.0],[238,104,38,1.0],[320,72,22,.8]];
  clusters.forEach((k,j)=>{let p=q(k[0],k[1],k[2]),placed=ease(progress(fol,.12+j*.08,.38+j*.08));
   if(placed>0)c+=G(p[0],p[1]-(1-placed)*90,k[3]*(.7+.3*placed),Math.sin(t*.9+j)*1.3,bush(0,0,1,t+j,j%3===0?1:0));});
  for(let j=0;j<5;j++){let p=q(-240+j*118,145+Math.sin(j)*47,52);c+=frond(p[0],p[1],.44*fol,(-34+j*14)+Math.sin(t*.8+j)*1.5,t+j);}
  c+=G(0,0,1,0,P(d([[-375,22,84],[-230,-3,85],[-85,27,82],[104,12,73],[282,29,67],[370,12,36]]),'none',10,'#4C7046'),{opacity:fol*.8});
 }
 if(crew){const pp=q(115,76,65);c+=sailor(pp[0],pp[1],.23,t,{kind:2,pose:'point',expression:'happy',look:3});}
 const rr=roll?Math.sin(t*1.7)*.8:0;
 return G(x,y+(roll?Math.sin(t*1.7+.2)*4:0),s,rr,c);
}

export function plane(x,y,s,t,{angle=0,far=false}={}){
 const p=Math.sin(t*35),c=P('M-130 5L-17-11L-8-41L13-41L20-12L128 3L144 22L25 17L20 89L50 105L48 116L-45 116L-49 105L-18 89L-23 17L-144 23Z','#667D73',4)+
 P('M-10-51Q5-62 16-51L19-13H-12Z','#7F9A98',3)+E(-90,7,10,10,'#B36553',2)+E(90,7,10,10,'#B36553',2)+
 L(-22,120,24,120,'#6E8478',5)+E(1,-57,38,Math.max(2,Math.abs(p)*7),'#D5DDC2',0,C.ink,{opacity:.75});
 return G(x,y,s,angle,c,{opacity:far?.6:1});
}
export function mapBoard(t,{route=0,threat=true}={}){
 let c=R(-500,-400,1000,1370,'url(#paper)',20,{stroke:'#684E38','stroke-width':10});
 c+=R(-465,-365,930,1300,'none',8,{stroke:'#A4885E','stroke-width':3});
 // Illustrated region: east-west Java and the western Australian coast, intentionally schematic.
 c+=P('M-440-165L-325-180L-225-143L-102-136L38-110L114-73L77-43L-62-67L-215-83L-350-115L-440-130Z','#8EAA6B',5,'#526C47');
 for(let j=0;j<5;j++)c+=E(134+j*58,-59+j*13,22-j*2,11,'#8EAA6B',3,'#526C47');
 c+=P('M-118 770L-115 564L-57 428L35 399L82 312L154 294L227 211L283 204L325 256L418 272L438 459L442 771Z','#C6AD73',5,'#7B7751')+
 P('M-57 428L35 399L82 312L154 294L227 211','none',12,'#E9CF92');
 for(let j=0;j<7;j++){let xx=-405+j*124;c+=L(xx,-330,xx,877,'#BBA579',1,{opacity:.35});}
 for(let j=0;j<9;j++)c+=L(-438,-254+j*132,438,-254+j*132,'#BBA579',1,{opacity:.35});
 c+=T('JAVA',-153,-188,49,'#546647')+T('AUSTRALIA',199,590,45,'#796B4E')+
 T('INDIAN OCEAN',-185,260,26,'#8B926D',{'letter-spacing':4})+
 T('1942',0,-278,72,'#7F5D42',{'font-family':'Luckiest Guy','font-weight':400});
 c+=E(-118,-104,10,10,'#B05D49',3)+E(-54,572,10,10,'#426773',3)+T('GERALDTON',96,664,25,'#796B4E');
 if(threat){for(let j=0;j<3;j++){let pr=progress(t,.5+j*.4,1.3+j*.4);c+=P('M'+(-300+j*210)+' -300Q'+(-260+j*160)+' -210 '+(-250+j*140)+' -120','none',9,'#B45E4A',{'stroke-dasharray':110,'stroke-dashoffset':110*(1-pr),opacity:.8});}}
 const pathLen=860;
 c+=P('M-118-85Q-209 44-180 223T-54 556','none',7,'#506E78',{'stroke-dasharray':pathLen,'stroke-dashoffset':pathLen*(1-route)});
 if(route>0){let yy=mix(-90,560,route),xx=-118-90*Math.sin(route*Math.PI);c+=G(xx,yy,.32,12,P('M-48-76L41-76L53 49L0 84L-51 49Z','#65817B',7)+R(-22,-28,43,64,'#CBCBB0',4));}
 for(let j=0;j<4;j++){let xx=-460+(j%2)*918,yy=-388+Math.floor(j/2)*1338;c+=G(xx,yy,1,0,L(-30,-10,28,10,'#B49A70',19)+L(-27,-9,26,9,'#E0C995',12));}
 return G(540,470,1,0,c);
}

export function harbor(t){
 let c='';
 c+=P('M0 834Q253 793 487 824T1080 818V1060H0Z','#C3B683',4,'#7C865F');
 for(let j=0;j<10;j++){
 let x=j*120-18,base=870+(j%3)*19,h=90+(j%4)*15;
 c+=R(x,base-h,111,h,j%2?'#D9C49C':'#DBCDB0',0,{stroke:'#5F6353','stroke-width':4})+
 P('M'+(x-8)+' '+(base-h)+'l64-35 64 35Z',j%2?'#A87456':'#8F8F77',4,'#5F6353')+
 R(x+12,base-h+19,23,31,'#657779',2,{stroke:'#58675D','stroke-width':3})+
 R(x+68,base-h+19,25,31,'#657779',2,{stroke:'#58675D','stroke-width':3});
 }
 c+=R(898,536,58,294,'#D6CAB0',0,{stroke:'#5C635A','stroke-width':4})+P('M889 536L927 509L963 536Z','#996B55',4)+R(908,551,37,45,'#809894',0,{stroke:'#596A61','stroke-width':4});
 for(let j=0;j<9;j++)c+=P('M'+(j*150-50)+' 925l180 100v47l-180-98Z','#94734E',4,'#66563F');
 c+=P('M-40 966L1120 1143V1203L-40 1025Z','url(#wood)',6);
 for(let j=0;j<11;j++)c+=L(j*120,1020+j*16,j*120,1264+j*2,'#765738',29);
 return c;
}
