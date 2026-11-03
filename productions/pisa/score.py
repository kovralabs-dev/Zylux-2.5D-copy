import numpy as np, scipy.signal as sig
from scipy.io import wavfile as wav
from pathlib import Path
import json,math,subprocess,re
S=48000; dur=2477/30; N=round(dur*S); rng=np.random.default_rng(1173)
out=[np.zeros((N,2),np.float32) for _ in range(4)]
def add(layer,t,x,level=1,pan=0):
 n=round(t*S);x=x[:max(0,N-n)]
 if not len(x) or n<0:return
 out[layer][n:n+len(x),0]+=x*(1-pan*.45)*level
 out[layer][n:n+len(x),1]+=x*(1+pan*.45)*level
def tt(d):return np.arange(round(S*d))/S
def hz(m):return 440*2**((m-69)/12)
def filt(x,lo,hi):return sig.sosfilt(sig.butter(2,[lo,hi],btype='bandpass',fs=S,output='sos'),x)
cache={}
def inst(m,kind):
 key=(m,kind)
 if key in cache:return cache[key]
 f=hz(m);t=tt({'pluck':1.35,'glass':1.65,'bass':.69,'reed':.46,'wood':.16}[kind]);phase=2*np.pi*f*t
 if kind=='pluck':
  # paired strings, independent decay of the high partials and soft fret attack
  x=sum(np.sin(phase*h+(.0008*h)*np.sin(21*t))*np.sin(.29*np.pi*h)*np.exp(-t*(3+h*1.75))/(h**1.18) for h in range(1,11));x+=.23*np.sin(phase*2.003)*np.exp(-8*t);x+=.08*filt(rng.normal(size=len(t)),650,2800)*np.exp(-82*t)
 elif kind=='glass':x=sum(a*np.sin(phase*k)*np.exp(-t*b) for k,a,b in [(1,.8,3),(2,.16,4.5),(3.98,.23,6.1),(6.03,.11,9),(8.4,.04,13)])
 elif kind=='bass':x=(np.sin(phase)+.42*np.sin(2*phase)+.17*np.sin(3*phase))*np.exp(-5*t)
 elif kind=='reed':x=(np.sin(phase+.065*np.sin(32*t))+.16*np.sin(3*phase)+.05*np.sin(5*phase))*np.sin(np.pi*t/t[-1])**1.4
 else:x=filt(rng.normal(size=len(t)),1200,3800)*np.exp(-60*t)+np.sin(phase*3.1)*np.exp(-54*t)*.22
 x*=np.minimum(t/(.035 if kind=='reed' else .005),1)*np.minimum((t[-1]-t)/.035,1);cache[key]=x.astype('f');return cache[key]
# E Dorian, six-eight with contrasting sparse middle and a rising rescue figure
beat=60/119; step=beat/3
chords=[(52,55,59,62),(50,54,57,62),(45,52,57,61),(47,54,59,62),(52,55,59,64),(55,59,62,66),(45,52,57,61),(47,54,59,63)]
motifs=[[0,2,1,3],[1,0,2,1],[2,1,3,2],[3,2,1,0]]
for bar in range(int(dur/(6*step))+1):
 t=bar*6*step; chord=chords[(bar//2+(2 if 39<t<60 else 0))%8];part=0 if t<21 else 1 if t<40 else 2 if t<60 else 3 if t<70 else 4
 if any(a<t<b for a,b in [(31.6,33.7),(48.65,49.65),(63.8,65),(78.4,79.7)]):continue
 add(0,t,inst(chord[0]-12,'bass'),.39 if part!=2 else .25,-.06)
 for j in ([0,2,3,5] if part in [0,3,4] else [0,3,4] if part==1 else [1,4]):
  ix=motifs[bar%4][j%4];note=chord[ix]+(12 if j%2 or part==3 else 0)
  add(0,t+step*j+.006*(j%2),inst(note,'pluck'),.27*(.82+rng.random()*.27),(-1)**j*.37)
 if bar%4 in [0,1,3]:
  for j in ([0,3,5] if bar%4==0 else [1,4] if bar%4==1 else [3]):
   n=chord[motifs[(bar//2)%4][j%4]]+12
   add(0,t+step*j,inst(n,'glass' if part in [0,2,4] else 'reed'),.13 if part!=4 else .19,.32)
 if part!=2:
  for j in [2,3,5]:add(0,t+j*step,inst(63+j,'wood'),.055 if j!=3 else .1,-.3)
# late reflections for music only
for ms,g in [(31,.09),(53,.06),(86,.045),(127,.028)]:
 n=int(ms*S/1000);out[0][n:]+=out[0][:-n,::-1]*g
def noise(d,lo,hi):
 t=tt(d);return t,filt(rng.normal(size=len(t)),lo,hi)
def fx(kind,d=.3,pitch=1):
 t=tt(d)
 if kind=='swish':
  t,n=noise(d,360,3300);x=n*np.sin(np.pi*t/d)**2
 elif kind=='paper':
  t,n=noise(d,700,6500);x=n*(.28+.72*np.sin(t*59)**2)*np.exp(-5*t/d)*np.minimum(t/.014,1)
 elif kind in ['earth','saw','drill']:
  t,n=noise(d,210,2400 if kind=='earth' else 4200);x=n*(.18+.82*np.sin(t*({'earth':31,'drill':145,'saw':17}[kind]))**2)*np.sin(np.pi*t/d)**.8
  if kind=='drill':x+=.19*np.sin(2*np.pi*147*t+4*np.sin(2*np.pi*73*t))*np.sin(np.pi*t/d)
 elif kind=='splash':
  t,n=noise(d,690,5200);x=n*np.exp(-6*t/d)*np.minimum(t/.008,1)+.28*np.sin(2*np.pi*(520*t+960*t*t))*np.exp(-8*t/d)
 else:
  base={'stone':296,'metal':618,'creak':321,'stamp':195,'bell':829,'tap':502,'click':860}[kind]*pitch
  x=sum(a*np.sin(2*np.pi*base*k*t+(.6*np.sin(45*t) if kind=='creak' else 0))*np.exp(-(b/d)*t) for k,a,b in [(1,.65,5),(1.62,.39,7.2),(2.77,.22,8.4),(4.33,.13,15)])
  x+=filt(rng.normal(size=len(t)),800,5100)*.4*np.exp(-65*t/d);x*=np.minimum(t/.003,1)
 return .75*x/(np.max(np.abs(x))+.001)
def event(l,t,k,d=.3,g=.4,pan=0):add(l,t,fx(k,d,.92+.16*rng.random()),g,pan)
cuts=[2.96,5.86,8.48,10.42,12.45,14.65,18.36,21.43,24.65,27.84,30.48,32.24,34.45,37.53,39.76,41.65,44.05,46.64,49.52,51.49,54.65,57.79,61.05,62.55,64.48,65.76,68.48,70.05,72.12,74.85,78.48,79.86,82.32]
for j,t in enumerate(cuts):
 event(1,t-.12,'paper' if j in [5,15,19,27] else 'swish',.18 if j%3 else .25,.14 if j%3 else .29,(-1)**j*.38)
for t,k,d in [(0.12,'bell',.6),(2.96,'drill',1.9),(4.79,'earth',.48),(6.17,'tap',.2),(8.75,'stone',.38),(9.66,'stone',.4),(11.12,'creak',.5),(12.55,'earth',.7),(14.12,'earth',.27),(15.3,'stone',.25),(16.3,'stone',.26),(17.15,'stone',.26),(20.48,'creak',.27),(22.95,'earth',.77),(23.87,'earth',.48),(24.79,'splash',.64),(25.16,'splash',.45),(26.12,'creak',.56),(29.36,'drill',1.07),(30.57,'splash',.48),(31.17,'splash',.4),(32.52,'creak',.5),(38.53,'creak',.49),(40.7,'tap',.18),(41.87,'metal',.29),(42.62,'metal',.28),(44.18,'drill',1.5),(45.86,'creak',.51),(46.8,'click',.22),(47.48,'click',.22),(48.36,'click',.18),(52.21,'stamp',.19),(55.77,'stone',.33),(58.18,'earth',.85),(60.1,'earth',.28),(61.24,'tap',.19),(61.65,'tap',.19),(62.94,'tap',.3),(64.55,'saw',1.06),(65.96,'drill',1.48),(67.64,'earth',.63),(68.66,'metal',.24),(69.24,'earth',.41),(70.48,'paper',.42),(71.04,'stamp',.23),(73.23,'bell',.45),(76.47,'creak',.36),(78.81,'stamp',.22),(81.91,'click',.2)]:event(2 if k in ['stamp','stone'] else 3,t,k,d,.35 if k not in ['drill','earth'] else .48,.23*math.sin(t))
for start in [34.45,49.52]:
 for j in range(9):event(2,start+.24+j*.10,'metal',.21,.33 if j%3==0 else .21,-.12+j*.03)
def loud(x):
 res=subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ar',str(S),'-ac','2','-i','-','-af','ebur128','-f','null','-'],input=x.astype('<f4').tobytes(),stderr=subprocess.PIPE);return float(re.findall(r'I:\s+([-\d.]+) LUFS',res.stderr.decode())[-1])
# Stereo voice is brought up at final mastering. Duck instruments during spoken phrases.
sr,v=wav.read('voice.wav');v=v.astype(float)/32768;voice=sig.resample_poly(v,S//math.gcd(S,sr),sr//math.gcd(S,sr));voice=np.pad(voice[:N],(0,max(0,N-len(voice))));voice=np.column_stack((voice,voice)).astype('f');V=loud(voice)
speech=sig.resample_poly(abs(voice[:,0]),1,480);env=np.convolve(np.clip(speech*10,0,1),np.ones(48)/48,'same');out[0]*=np.interp(np.arange(N)/480,np.arange(len(env)),1-.23*env)[:,None]
for lo,hi in [(31.98,32.58),(48.94,49.52),(64.14,64.55),(78.18,78.74)]:
 t=np.arange(round(lo*S),round(hi*S));out[0][t]*=np.clip(np.maximum((lo+.045-t/S)/.045,(t/S-hi+.04)/.04),0,1)[:,None]
gainlist=[V-10,-30,-28,-27.5]
for x,vref in zip(out,gainlist):x*=10**((vref-loud(x))/20)
master=voice+sum(out)
def save(path,x):wav.write(path,S,(np.clip(x,-.99997,.99997)*32767).astype('int16'))
for name,x in zip(['2_musica','3_sfx_transizioni','4_sfx_impatti','5_sfx_oggetti'],out):save(name+'.wav',x)
wav.write('premix.wav',S,master.astype('f'));print('V',V,'premix',loud(master),flush=True)
