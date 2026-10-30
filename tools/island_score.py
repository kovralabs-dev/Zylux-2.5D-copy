"""Original cue-shaped score, using CC0 acoustic recordings from VSCO 2 CE.
No oscillator instruments, generated noise, vocals or continuous ambience.
"""
from pathlib import Path
import re,json,subprocess,math
from functools import lru_cache
import numpy as np
from scipy.signal import resample_poly,sosfilt,butter
from scipy.io import wavfile

ROOT=Path(__file__).resolve().parents[1]
SR=48000; DURATION=52.27; N=round(SR*DURATION)
BPM=31*240/DURATION; BEAT=60/BPM; BAR=4*BEAT
LIB=ROOT/'libs/vsco'; OUT=ROOT/'out/audio';OUT.mkdir(parents=True,exist_ok=True)
rng=np.random.default_rng(1942)
parts={k:np.zeros((N,2),np.float32) for k in ['marimba','cello','violin']}
events=[]

def instrument(sfz):
 text=(LIB/sfz).read_text()
 base=re.search(r'default_path=(.*)',text).group(1).strip().replace('\\','/')
 rows=[]
 for section in text.split('<region>')[1:]:
  def value(k,default=0):
   m=re.search(r'(?:^|\s)'+k+r'=([^\r\n]+)',section);return m.group(1).strip() if m else default
  sample=value('sample')
  if sample:rows.append(dict(file=LIB/base/sample,key=int(value('pitch_keycenter')),low=int(value('lovel')),high=int(value('hivel',127))))
 return rows

banks={'marimba':instrument('Marimba.sfz'),'cello':instrument('CelloEnsPizz.sfz'),'violin':instrument('SViolinPizz.sfz')}

@lru_cache(maxsize=500)
def sample(kind,note,variant):
 vel=53 if kind!='marimba' else 85
 rows=[r for r in banks[kind] if r['low']<=vel<=r['high']]
 distance=min(abs(r['key']-note) for r in rows)
 rows=[r for r in rows if abs(r['key']-note)==distance]
 r=rows[variant%len(rows)]
 sr,a=wavfile.read(r['file'])
 if np.issubdtype(a.dtype,np.integer):a=a.astype(np.float32)/max(abs(np.iinfo(a.dtype).min),np.iinfo(a.dtype).max)
 else:a=a.astype(np.float32)
 if a.ndim==1:a=np.repeat(a[:,None],2,axis=1)
 # Resampling a natural recording changes pitch and duration together.
 speed=2**((note-r['key'])/12)
 length=round(len(a)*SR/(sr*speed))
 positions=np.arange(length)*sr*speed/SR
 b=np.stack([np.interp(positions,np.arange(len(a)),a[:,c]) for c in range(2)],axis=1)
 energy=np.max(np.abs(b),axis=1);inds=np.flatnonzero(energy>max(energy.max()*.013,1e-5))
 if len(inds):b=b[max(0,inds[0]-round(SR*.004)):]
 maxlen={'marimba':1.18,'cello':.73,'violin':.43}[kind]
 b=b[:round(maxlen*SR)]
 fade=min(round(SR*.11),len(b)//3);b[-fade:]*=np.linspace(1,0,fade)[:,None]
 b[:144]*=np.linspace(0,1,144)[:,None]
 b/=max(np.max(np.abs(b)),1e-6)
 return b.astype(np.float32)

def note(kind,pitch,t,level=.12,variant=0):
 a=sample(kind,pitch,variant)*level
 i=round(t*SR)
 if i<0 or i>=N:return
 count=min(N-i,len(a));parts[kind][i:i+count]+=a[:count]
 events.append({'instrument':kind,'midi':pitch,'at':round(t,4),'level':round(level,4)})

# Tonal centers: D minor for the problem; F major for the arrival.
chords=[(50,[62,65,69,72]),(46,[62,65,70,74]),(43,[62,67,70,74]),(45,[61,64,69,73])]
major=[(53,[65,69,72,77]),(48,[64,67,72,76]),(46,[65,70,74,77]),(45,[61,64,69,73])]
motifs=[[(0,0),(.75,1),(1.5,2),(2.25,1),(3,3),(3.5,2)],
        [(0,1),(.5,2),(1.25,3),(2,2),(3,1),(3.5,0)],
        [(0,0),(1,1),(1.75,2),(2.5,3),(3.5,1)],
        [(0,2),(.75,1),(1.5,0),(2.5,1),(3,2),(3.5,0)]]

for bar in range(31):
 start=bar*BAR;root,tones=(major if start>=44.0 else chords)[bar%4]
 night=28.8<=start<33.2;quiet=33.2<=start<37.0;monkey=21.8<=start<26.8
 gain=.74 if quiet else .81 if night else 1
 # The first bar starts gently under the first spoken word.
 for j,beat in enumerate([0,2]):
  note('cello',root+(7 if j else 0),start+beat*BEAT+.006,float((.066 if not night else .052)*gain),bar+j)
 if not night and not quiet:
  for j,beat in enumerate([.5,1.5,2.5,3.5]):
   pitch=tones[(bar+j)%3]-12
   note('violin',pitch,start+beat*BEAT+.008+rng.uniform(-.009,.009),.043*(.85 if j%2 else 1),bar+j)
 motif=motifs[bar%4]
 if night:motif=[(0,0),(1.5,1),(3,0)]
 if quiet:motif=[(.5,0),(2.5,1)]
 for j,(beat,index) in enumerate(motif):
  pitch=tones[index]+(12 if monkey and j in [1,4] else 0)
  t=start+beat*BEAT+.018+rng.uniform(-.006,.006)
  if 26.95<t<28.75 or 43.5<t<44.05 or 49.95<t<51.12:continue
  level=(.10 if night else .105 if quiet else .145)*(.86 if j%2 else 1)
  note('marimba',pitch,t,level*gain,bar+j)

# Sparse accents answer actual story turns rather than adding random sweeps.
for offset,pitch,lev in [(0,74,.12),(.13,77,.10),(.28,81,.085)]:note('marimba',pitch,23.58+offset,lev,2)
for offset,pitch in [(0,62),(.17,65),(.34,69)]:note('marimba',pitch,27.1+offset,.078,3)
for offset,pitch in [(0,65),(.17,69),(.34,72),(.52,77)]:note('marimba',pitch,44.18+offset,.13,1)
note('marimba',62,50.76,.105,0);note('cello',50,50.76,.055,0)

music=sum(parts.values())
music=sosfilt(butter(2,105,btype='highpass',fs=SR,output='sos'),music,axis=0)
music=sosfilt(butter(2,7300,btype='lowpass',fs=SR,output='sos'),music,axis=0)
# Gentle cue automation, including an exposed voice pocket for “Literally”.
t=np.arange(N)/SR
knots=[(0,.8),(.1,1),(26.9,1),(27.05,.55),(28.7,.6),(28.95,.8),(33.1,.8),(33.3,.62),(36.9,.62),(37.2,1),(43.5,.9),(43.75,.5),(44.15,1),(46.5,.9),(49.85,.7),(50.1,.23),(50.8,.23),(51.1,.8),(52.23,.8),(52.27,0)]
env=np.interp(t,[k[0] for k in knots],[k[1] for k in knots]);music*=env[:,None]
music[:960]*=np.linspace(0,1,960)[:,None]
wavfile.write(OUT/'02_music.wav',SR,np.int16(np.clip(music,-.98,.98)*32767))
(OUT/'score-events.json').write_text(json.dumps({'bpm':BPM,'beatsPerBar':4,'bars':31,'duration':DURATION,'events':events},indent=2))
print(json.dumps({'notes':len(events),'bpm':BPM,'peak':float(np.max(np.abs(music))),'rms_db':float(20*np.log10(np.sqrt(np.mean(music**2))))}))
