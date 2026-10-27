"""Original deterministic high-passed foley. No recordings, explosions or ambience."""
import pathlib
import numpy as np
from dsp import SR,t_axis,hp,lp,bp,pan,save
OUT=pathlib.Path(__file__).resolve().parents[1]/'public/assets/sfx';OUT.mkdir(parents=True,exist_ok=True);rng=np.random.default_rng(1962045)
def write(name,x,peak=.6):
 x=hp(hp(x,110),110);fade=min(220,len(x)//4);x[:fade]*=np.linspace(0,1,fade);x[-fade:]*=np.linspace(1,0,fade);save(OUT/f'mh_{name}.wav',pan(x,.05),peak=peak)
def noise(d):return rng.normal(size=int(d*SR))
def rustle(d,lo=900,hi=7500):
 t=t_axis(d);return bp(noise(d),lo,hi)*np.sin(np.pi*t/d)**1.4*(.55+.45*np.sin(2*np.pi*31*t)**2)
for i in range(4):
 t=t_axis(.15);x=bp(noise(.15),400,3800)*np.exp(-t*42)+.18*np.sin(2*np.pi*(380+i*31)*t)*np.exp(-t*60);write(f'step_{i}',x,.38)
t=t_axis(.23);write('wood',sum(np.sin(2*np.pi*f*t)*np.exp(-t*d)*a for f,d,a in [(310,28,.5),(780,43,.3),(1340,55,.2)])+bp(noise(.23),500,4800)*np.exp(-t*120)*.35,.62)
write('cloth',rustle(.28,600,5300),.38);write('feather',rustle(.38,1400,8000),.35);write('paper',rustle(.23,850,7500),.42)
t=t_axis(.24);ph=2*np.pi*np.cumsum(1200+1600*np.exp(-t*35))/SR;write('drop',np.sin(ph)*np.exp(-t*27)+.17*np.sin(ph*1.91)*np.exp(-t*45),.43)
t=t_axis(.38);ph=2*np.pi*np.cumsum(520+230*np.sin(2*np.pi*7*t)*np.exp(-t*7))/SR;write('spring',np.sin(ph)*np.exp(-t*10)+.16*np.sin(ph*2.1)*np.exp(-t*12),.37)
t=t_axis(.14);write('squeak',np.sin(2*np.pi*(680*t+400*t*t))*np.sin(np.pi*t/.14)**1.3,.34)
t=t_axis(.2);write('lens',bp(noise(.2),600,7000)*np.exp(-t*50)+.2*np.sin(2*np.pi*1350*t)*np.exp(-t*55),.42)
t=t_axis(.48);write('coin',sum(a*np.sin(2*np.pi*f*t)*np.exp(-t*d) for a,f,d in [(1,2100,17),(.4,3431,22),(.2,4790,29)])+bp(noise(.48),1300,8000)*np.exp(-t*180)*.25,.59)
t=t_axis(.8);write('bell',sum(a*np.sin(2*np.pi*f*t)*np.exp(-t*d) for a,f,d in [(1,1046.5,7),(.35,2095,11),(.12,2895,17)]),.4)
t=t_axis(.2);write('camera',bp(noise(.2),650,6500)*(np.exp(-t*140)+np.where(t>.065,np.exp(-np.maximum(t-.065,0)*80),0)*.8),.6)
t=t_axis(.18);env=sum(np.where(t>=off,np.exp(-np.maximum(t-off,0)*75),0)*g for off,g in [(0,.6),(.014,1),(.029,.7)]);write('clap',bp(noise(.18),650,6500)*env,.5)
write('tr_feather',rustle(.4,1000,6900),.43);write('tr_ticket',rustle(.44,650,8000),.5);write('tr_curtain',rustle(.42,450,4300),.44);write('tr_whip',rustle(.29,850,9000),.47)
t=t_axis(.18);write('tr_flash',bp(noise(.18),1100,9500)*np.exp(-t*55),.5)
