"""Recorded revision-2 foley. Kenney CC0 + selected Sonniss GDC recordings.
Source recordings and derived clips stay outside git. Only the synchronized
project stems are delivered. Fetch lists and licenses are documented in README.
"""
import pathlib
from fractions import Fraction
import numpy as np
import soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly
from sfx_rec import load,trim,fades
ROOT=pathlib.Path(__file__).resolve().parents[1];OUT=ROOT/'public/assets/sfx/rec';OUT.mkdir(parents=True,exist_ok=True);SR=48000
KENNEY=ROOT/'libs/kenney';SONNISS=ROOT/'libs/sonniss'
def find(pat):
 f=sorted(KENNEY.rglob(pat))
 if not f:raise FileNotFoundError(pat)
 return f[0]
def rolling(x,n):
 c=np.r_[0,np.cumsum(x*x)];return (c[n:]-c[:-n])/n
def convert(name,path,db=-20,pitch=1,maxsec=.35,swish=False):
 x=trim(load(str(path)),floor=-38)
 if pitch!=1:
  f=Fraction(pitch).limit_denominator(100);x=resample_poly(x,f.denominator,f.numerator,axis=0)
 x=sosfilt(butter(3,130,'highpass',fs=SR,output='sos'),x,axis=0)
 x=sosfilt(butter(2,7600,'lowpass',fs=SR,output='sos'),x,axis=0)
 n=round(maxsec*SR)
 if len(x)>n:
  if swish:
   power=rolling(x.mean(axis=1),min(n,len(x)));a=int(np.argmax(power));x=x[a:a+n]
   x*=np.sin(np.linspace(0,np.pi,len(x)))[:,None]**.6
  else:x=x[:n]
 x=fades(x,fi=.003,fo=min(.035,maxsec*.16))
 win=min(round(.06*SR),len(x));rms=np.sqrt(rolling(x.mean(axis=1),win).max()+1e-12)
 x*=10**(db/20)/rms;x*=min(1,.72/(np.abs(x).max()+1e-12))
 sf.write(OUT/f'mk2_{name}.wav',x,SR,subtype='PCM_24');print(name,len(x)/SR,float(np.abs(x).max()))
for i in range(4):convert(f'step_{i}',find(f'footstep_wood_{i:03d}.ogg'),-23,pitch=1.55,maxsec=.16)
for i in range(3):
 convert(f'hit_wood_{i}',find(f'impactWood_light_{i:03d}.ogg'),-19,pitch=.95+i*.07,maxsec=.21)
 convert(f'cloth_{i}',find(f'cloth{i+1}.ogg'),-23,maxsec=.22)
 convert(f'coin_{i}',find(f'chip-lay-{i+1}.ogg'),-20,maxsec=.24)
convert('hit_soft',find('impactSoft_medium_001.ogg'),-20,maxsec=.18)
convert('click',find('metalClick.ogg'),-23,maxsec=.16)
convert('ticket',find('card-slide-3.ogg'),-21,pitch=1.08,maxsec=.22)
convert('book',find('bookFlip2.ogg'),-22,pitch=1.1,maxsec=.25)
convert('paper',SONNISS/'pap_light.wav',-22,maxsec=.32)
convert('page',SONNISS/'pap_turn.wav',-21,pitch=1.08,maxsec=.26)
convert('camera',SONNISS/'cam_minolta.wav',-20,maxsec=.32)
convert('drip',SONNISS/'drip.wav',-25,pitch=1.1,maxsec=.19)
convert('tr_swish',SONNISS/'wh_fast.wav',-22,pitch=1.15,maxsec=.16,swish=True)
convert('tr_stick',SONNISS/'wh_stick.wav',-23,pitch=1.1,maxsec=.14,swish=True)
