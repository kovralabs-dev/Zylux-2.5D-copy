"""Build aligned 48-kHz CapCut stems. Foley is edited into this project; raw source files are not distributed."""
from pathlib import Path
import hashlib, math, subprocess
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt

ROOT=Path(__file__).resolve().parents[1]; OUT=ROOT/'out/mike-v3'; CAP=OUT/'capcut'; CAP.mkdir(parents=True,exist_ok=True)
SR=48000; N=round(1504/30*SR)
VOICE=ROOT/'public/videos/mike-v3/voice.wav'
assert hashlib.sha256(VOICE.read_bytes()).hexdigest()=='1c00b864bc6f9d752d8993aecd6ce9c36c6856e41c03be71c6723f394d24a311'

def load(p):
    x,sr=sf.read(p,dtype='float32',always_2d=True)
    if x.shape[1]==1:x=np.repeat(x,2,axis=1)
    elif x.shape[1]>2:x=x[:,:2]
    if sr!=SR:
        d=math.gcd(int(sr),SR);x=resample_poly(x,SR//d,sr//d,axis=0).astype(np.float32)
    return x

def aligned(x):
    v=np.zeros((N,2),dtype=np.float32); n=min(N,len(x));v[:n]=x[:n];return v

def write(name,x):sf.write(CAP/name,x,SR,subtype='PCM_16')
voice=aligned(load(VOICE));music=aligned(load(ROOT/'public/videos/mike-v3/music.wav'))
# Smooth music ducking driven by the original narration; attack 150 ms, release 800 ms.
hop=480; n=(N+hop-1)//hop; env=np.zeros(n); gain=np.ones(n); state=0.
for i in range(n):
    piece=voice[i*hop:min(N,(i+1)*hop)];rms=float(np.sqrt(np.mean(piece**2)+1e-10));target=min(1.,max(0.,(rms-.006)/.055));tau=.15 if target>state else .8;state+=(target-state)*(1-math.exp(-.01/tau));env[i]=state;gain[i]=1-.23*state
music*=np.interp(np.arange(N)/hop,np.arange(n),gain).astype(np.float32)[:,None]
transition=np.zeros((N,2),np.float32);impact=np.zeros_like(transition);objects=np.zeros_like(transition)
SON=ROOT/'libs/sonniss'; RPG=ROOT/'libs/kenney/kenney_rpg-audio/Audio'; IMP=ROOT/'libs/kenney/kenney_impact-sounds/Audio'
cache={}
def event(dest,path,at,dur,peak_db=-23,pan=0.,start=None,highpass=120):
    path=Path(path)
    if path not in cache:cache[path]=load(path)
    raw=cache[path]
    if start is None:
        # Choose the first clear transient from the source; preserve a few ms of attack.
        mono=np.max(np.abs(raw[:min(len(raw),SR*4)]),axis=1); peak=float(np.max(mono))
        hits=np.flatnonzero(mono>peak*.10);start=max(0,(int(hits[0])/SR-.008)) if len(hits) else 0
    ix=int(start*SR); clip=raw[ix:ix+int(dur*SR)].copy()
    if len(clip)<64:return
    clip=sosfilt(butter(2,highpass,'highpass',fs=SR,output='sos'),clip,axis=0).astype(np.float32)
    fade=min(int(.015*SR),len(clip)//4);clip[:fade]*=np.linspace(0,1,fade)[:,None];clip[-fade:]*=np.linspace(1,0,fade)[:,None]
    peak=max(float(np.max(np.abs(clip))),1e-8);clip*=10**(peak_db/20)/peak
    clip[:,0]*=math.sqrt(1-pan);clip[:,1]*=math.sqrt(1+pan)
    pos=max(0,int(at*SR));length=min(len(clip),N-pos)
    if length>0:dest[pos:pos+length]+=clip[:length]

# A few compact transitions only; the majority of cuts stay silent.
for at,p in [(10.84,-.12),(20.80,.08),(26.30,-.08),(32.48,.1),(48.86,-.05)]:event(transition,SON/'wh_woosh20.wav',at,.24,-25,p)
# Actual edited recordings for the axe, impacts and contact with the floor.
event(transition,SON/'wh_slide1.wav',.80,.20,-22,-.20)
event(impact,IMP/'impactWood_medium_004.ogg',1.03,.22,-18,.08)
event(impact,RPG/'chop.ogg',1.04,.16,-23,-.08)
event(objects,IMP/'footstep_wood_003.ogg',4.13,.19,-25,-.18)
event(objects,IMP/'footstep_wood_004.ogg',4.46,.19,-25,.18)
event(objects,SON/'splash_small.wav',13.24,.16,-24,.05)
event(objects,IMP/'impactWood_light_002.ogg',15.55,.13,-27,.2)
event(objects,IMP/'impactWood_light_001.ogg',16.94,.12,-27,.2)
event(objects,SON/'switch.wav',21.68,.16,-29,-.05)
event(objects,RPG/'handleCoins2.ogg',30.55,.25,-22,-.08)
event(objects,SON/'pap_slide.wav',31.20,.30,-25,.12)
event(objects,IMP/'footstep_wood_002.ogg',33.18,.18,-28,-.2)
event(objects,IMP/'footstep_wood_004.ogg',33.55,.18,-28,.2)
event(objects,SON/'cam_old.wav',39.73,.28,-24,.12)
event(objects,SON/'pap_shuffle.wav',41.34,.28,-28,.08)
event(objects,IMP/'footstep_wood_003.ogg',47.19,.16,-27,.08)
event(objects,IMP/'footstep_wood_002.ogg',48.01,.16,-27,-.08)
for name,x in [('1_voce.wav',voice),('2_musica.wav',music),('3_sfx_transizioni.wav',transition),('4_sfx_impatti.wav',impact),('5_sfx_oggetti.wav',objects)]:write(name,x)
mix=voice+music+transition+impact+objects
sf.write(OUT/'mix_unmastered.wav',mix,SR,subtype='FLOAT')
print('Five synchronized stems and float mix written.',flush=True)
