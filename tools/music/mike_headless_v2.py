"""Revision 2: brisk, original E-minor/Dorian caper, 146 BPM.
Warm Karplus–Strong pizzicato and rounded marimba from the accepted early-Short
palette. No organ, FM chimes, reed caricature, kick, subdrop or ambient bed.
The arrangement answers the voice, with measured space and post-reverb stops.
"""
import json,pathlib,re,subprocess,sys
import numpy as np
import soundfile as sf
from pedalboard import Pedalboard,Compressor,HighpassFilter,HighShelfFilter,PeakFilter
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parents[1]))
from dsp import SR,bp,hp,lp,pan,reverb,t_axis
from mike_palette import pizz,marimba,bass,pad
ROOT=pathlib.Path(__file__).resolve().parents[2]
d=json.loads((ROOT/'src/videos/mike-headless/data/cues.json').read_text());C,S,TOTAL=d['C'],d['S'],d['total']
OUT=ROOT/'public/videos/mike-headless/music-v2.wav'
N=round(TOTAL*SR);dry=np.zeros((N+2*SR,2));send=np.zeros_like(dry);rng=np.random.default_rng(20261027)
B=60/146;E=B/2
def place(x,at,g=.4,p=0,wet=.16):
 x=pan(x,p);i=round(at*SR)
 if i<0:x=x[-i:];i=0
 n=min(len(x),len(dry)-i)
 if n>0:dry[i:i+n]+=x[:n]*g;send[i:i+n]+=x[:n]*g*wet
def tap(at,g=.12,low=False):
 t=t_axis(.045);x=bp(rng.normal(size=len(t)),800 if low else 2400,5800)*np.exp(-t*(125 if low else 160))*np.minimum(t/.001,1)
 place(x,at,g,.22,.03)

# Hand-composed eight-step patterns: a moving accompaniment, not a looped jingle.
patterns=[([52,59,64,59,55,59,66,59],40,[64,67,71]),
 ([48,55,60,55,52,55,62,55],36,[64,67,72]),
 ([50,57,62,57,54,57,64,57],38,[62,66,69]),
 ([47,54,59,54,51,54,57,54],35,[63,66,69])]
theme=[[(0,76,.42),(1.5,79,.26),(2,78,.31),(3.5,74,.25)],
 [(0,76,.35),(.75,74,.22),(1.5,72,.32),(3,74,.26)],
 [(.5,74,.32),(1.5,78,.30),(2.5,76,.24),(3.25,74,.22)],
 [(0,75,.31),(1.5,78,.27),(2.5,71,.35)]]
for k in range(int(TOTAL/(4*B))+1):
 at=k*4*B;notes,root,chord=patterns[k%4];lab=S['lab']<=at<S['twist'];show=S['tour']<=at<S['life'];final=at>=S['career'];scale=.68 if lab else (1.06 if final else .9)
 for j,n in enumerate(notes):
  tm=at+j*E
  if tm>TOTAL:continue
  vel=(.65 if j in [0,4] else .44)*scale*(.96+rng.random()*.08)
  place(pizz(n,.48 if lab else .6),tm+(rng.random()-.5)*.008,vel,(-1)**j*.24,.14)
  if j%2==0:tap(tm,.08 if lab else .12,low=j%4==2)
  if j in [0,4]:place(bass(root+(7 if j==4 and k%2 else 0),.25,.8),tm,.29*scale,-.05,.04)
  if (show or final) and j%2:place(pizz(chord[j%3]+12,.38),tm+E*.025,.22,(-1)**j*.34,.12)
 # Melodic replies leave holes for the spoken words; no sustained carpet.
 if not lab and k%2==0:
  for off,n,g in theme[k%4]:place(marimba(n,.48,.75),at+off*B,g*.7,-.15,.16)
 if show and k%2:
  for i,n in enumerate(chord):place(pizz(n+12,.5),at+(1+i*.125)*B,.23,(-1)**i*.2,.1)
 if final:
  for i,n in enumerate([76,79,83,81]):place(marimba(n,.42,.65),at+(i+.5)*B,.19,.15,.12)

# Narrative accents are musical voicings; the foley track carries the physical hits.
for at,notes,g in [(C['alive'],[64,71,76],.38),(C['twist'],[59,63,66],.31),(C['coin'],[67,71,74],.30),(C['months'],[64,67,71,76],.45),(C['ahead'],[67,71,76],.36)]:
 for i,n in enumerate(notes):place(pizz(n,.52),at+i*.025,g/(1+i*.18),(-1)**i*.12,.12)
# A compact dominant pickup resolves to the opening E-minor downbeat at the loop.
for i,n in enumerate([59,63,66]):place(pizz(n,.38),S['loop']+.12+i*.15,.32,(-1)**i*.12,.1)
mix=dry+reverb(send,.85,1,1945,damp=3400)[:len(dry)]*.30
board=Pedalboard([HighpassFilter(55),HighpassFilter(55),PeakFilter(cutoff_frequency_hz=2200,gain_db=-2,q=.8),HighShelfFilter(cutoff_frequency_hz=4200,gain_db=-3),Compressor(threshold_db=-19,ratio=1.7,attack_ms=15,release_ms=85)])
mix=board(mix.T.astype(np.float32),SR).T[:N]
gates=[(C['chop']+.04,C['chop']+.18),(S['defy']-.17,S['defy']+.02),(S['beak']-.08,C['beak']+.05),(S['twist']-.12,C['twist']+.025),(S['months']-.10,S['months']+.12)]
for a,b in gates:
 i,j=max(0,round(a*SR)),min(N,round(b*SR));fade=round(.006*SR)
 mix[max(0,i-fade):i]*=np.linspace(1,0,min(fade,i))[:,None];mix[i:j]=0;mix[j:j+fade]*=np.linspace(0,1,min(fade,N-j))[:,None]
mix[:round(.008*SR)]*=np.linspace(0,1,round(.008*SR))[:,None];mix[-round(.025*SR):]*=np.linspace(1,0,round(.025*SR))[:,None]
tmp=OUT.with_suffix('.raw.wav');sf.write(tmp,mix,SR,subtype='FLOAT')
log=subprocess.run(['ffmpeg','-nostats','-i',str(tmp),'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
lufs=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',log)[-1]);mix*=10**((-20-lufs)/20)
sf.write(OUT,mix,SR,subtype='PCM_24');tmp.unlink();print('V2: E minor, 146 BPM, -20 LUFS, peak',20*np.log10(np.abs(mix).max()))
