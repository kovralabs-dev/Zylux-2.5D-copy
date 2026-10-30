"""Edit recorded CC0 foley into short, explicitly synchronized events."""
from pathlib import Path
import json,subprocess
import numpy as np
from scipy.signal import butter,sosfilt,resample_poly
from scipy.io import wavfile
ROOT=Path(__file__).resolve().parents[1];SR=48000;DURATION=52.27;N=round(SR*DURATION)
OUT=ROOT/'out/audio';OUT.mkdir(parents=True,exist_ok=True)
mix=np.zeros((N,2),np.float32);events=[];cache={}

def read(name):
 if name not in cache:
  data=subprocess.check_output(['ffmpeg','-v','error','-i',str(ROOT/'assets/sfx'/f'{name}.mp3'),'-f','f32le','-ar',str(SR),'-ac','2','pipe:1'])
  cache[name]=np.frombuffer(data,np.float32).reshape(-1,2).copy()
 return cache[name]

def cue(name,at,offset,length,peak=.16,pan=0,speed=1,highpass=150,lowpass=7000,label=''):
 a=read(name)[round(offset*SR):round((offset+length)*SR)].copy()
 if speed!=1:
  p=np.arange(round(len(a)/speed))*speed
  a=np.stack([np.interp(p,np.arange(len(a)),a[:,c]) for c in range(2)],axis=1)
 a=sosfilt(butter(2,highpass,btype='highpass',fs=SR,output='sos'),a,axis=0)
 a=sosfilt(butter(2,lowpass,btype='lowpass',fs=SR,output='sos'),a,axis=0)
 fadein=min(round(.012*SR),len(a)//3);fadeout=min(round(.065*SR),len(a)//3)
 a[:fadein]*=np.linspace(0,1,fadein)[:,None];a[-fadeout:]*=np.linspace(1,0,fadeout)[:,None]
 a*=peak/max(float(np.max(np.abs(a))),1e-6)
 a[:,0]*=1-max(0,pan)*.6;a[:,1]*=1+min(0,pan)*.6
 start=round(at*SR);count=min(len(a),N-start);mix[start:start+count]+=a[:count]
 events.append(dict(source=name,at=at,sourceOffset=offset,length=round(count/SR,4),peak=peak,pan=pan,speed=speed,event=label))

cue('leaves',1.03,2.47,.39,.14,-.26,label='branch settles in sailor hands')
cue('paper',4.5,1.44,.43,.23,0,highpass=240,label='map is introduced')
cue('splash',9.24,.34,.74,.10,-.15,speed=.82,highpass=110,lowpass=4500,label='vessel gets underway')
# Ground contacts computed from the puppet walk cycle, not a fixed generic loop.
period=2.6*60*1.55/365
for j in range(8):
 offset=[4.78,5.84,8.76,22.47][j%4]
 cue('woodsteps',15.6+j*period/2,offset,.235,.115 if j%2 else .14,-.3+j*.06,speed=1+(j%3-1)*.025,lowpass=6200,label='wood deck foot contact')
cue('leaves',16.8,2.9,.4,.115,-.1,label='branches shift while being carried')
cue('rope',17.06,2.17,.55,.10,.35,highpass=170,lowpass=3100,label='pulley takes branch weight')
cue('rope',17.83,2.8,.48,.085,.35,speed=.95,highpass=170,lowpass=3100,label='second rope pull')
cue('leaves',18.2,3.14,.49,.17,.1,label='carried branch settles')
cue('leaves',19.42,5.29,.39,.18,.15,speed=1.09,label='foreground foliage crosses lens')
cue('rope',20.32,3.49,.57,.073,.28,highpass=180,lowpass=3100,label='lowering foliage onto ship')
cue('leaves',21.52,2.43,.51,.20,.1,label='camouflage placement and foliage cut')
cue('leaves',23.2,5.33,.27,.13,.1,speed=1.14,label='monkey holds a leaf')
cue('splash',26.86,.40,.71,.12,.13,speed=.86,highpass=110,lowpass=4700,label='moving island reveals a wake')
cue('splash',29.06,.69,.79,.075,-.2,speed=.84,highpass=110,lowpass=3900,label='brief water movement with night departure')
cue('leaves',37.7,2.91,.48,.13,-.22,label='old branch is raised')
cue('leaves',39.13,5.25,.56,.19,.2,speed=.96,label='fresh branch handoff')
cue('leaves',40.07,2.44,.30,.095,0,speed=1.12,label='discarded leaf falls')
cue('leaves',42.08,3.16,.36,.10,0,label='gardening gag leaf movement')
cue('leaves',48.62,5.29,.40,.13,.3,speed=1.08,label='undercover foliage callback')
mix[:480]*=np.linspace(0,1,480)[:,None];mix[-480:]*=np.linspace(1,0,480)[:,None]
wavfile.write(OUT/'03_sfx.wav',SR,np.int16(np.clip(mix,-.98,.98)*32767))
(OUT/'sfx-events.json').write_text(json.dumps(events,indent=2))
print(json.dumps({'events':len(events),'peak':float(np.max(np.abs(mix))),'duration':DURATION}))
