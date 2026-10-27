"""Original Miracle Mike score: B-flat major, 118 BPM, swung plucks/FM wood/reed.
No external samples, ambient loop, kick, subdrop or borrowed melody.
Run after node tools/export_cues.mjs mike-headless. Gates follow the reverb.
"""
import json,pathlib,re,subprocess,sys
import numpy as np
import soundfile as sf
from pedalboard import Pedalboard,Chorus,Compressor,Reverb,HighpassFilter,LowpassFilter
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parents[1]))
from dsp import SR,t_axis,mtof,lp,hp,bp,adsr,pan
ROOT=pathlib.Path(__file__).resolve().parents[2]
data=json.loads((ROOT/'src/videos/mike-headless/data/cues.json').read_text());C,S,TOTAL=data['C'],data['S'],data['total']
OUT=ROOT/'public/videos/mike-headless/music.wav';rng=np.random.default_rng(19451022);N=round(TOTAL*SR);mix=np.zeros((N+2*SR,2));BEAT=60/118
def put(x,at,g=.2,p=0):
 x=pan(x,p);i=round(at*SR)
 if i<0:x=x[-i:];i=0
 n=min(len(x),len(mix)-i)
 if n>0:mix[i:i+n]+=x[:n]*g
def pluck(m,d=.65):
 t=t_axis(d);f=mtof(m);x=np.zeros(len(t))
 for k in range(1,10):x+=np.sin(2*np.pi*f*k*(1+.00012*k*k)*t+k*.13)*np.exp(-t*(3.6+k*1.8))/k**1.35
 x+=lp(rng.normal(size=len(t)),1800)*np.exp(-t*120)*.11
 return x*np.minimum(t/.003,1)*.6
def wooden(m,d=.85):
 t=t_axis(d);f=mtof(m);x=np.sin(2*np.pi*f*t+.75*np.sin(2*np.pi*f*3.97*t)*np.exp(-t*18))*np.exp(-t*6)+.17*np.sin(2*np.pi*f*9.32*t)*np.exp(-t*35)
 return x*np.minimum(t/.004,1)*.55
def reed(m,d=.42):
 t=t_axis(d);f=mtof(m);vib=.004*np.sin(2*np.pi*4.7*t)*np.minimum(t/.12,1);ph=np.cumsum(f*(1+vib))/SR*2*np.pi
 x=np.sin(ph)+.28*np.sin(3*ph)+.12*np.sin(5*ph)+bp(rng.normal(size=len(t)),800,3800)*.035
 return lp(x,2400)*adsr(len(t),.035,.1,.62,.09)*.36
def bass(m,d=.44):
 t=t_axis(d);f=mtof(m)
 return (np.sin(2*np.pi*f*t)+.25*np.sin(2*np.pi*f*2*t)+.1*np.sin(2*np.pi*f*3*t))*adsr(len(t),.009,.15,.24,.1)*.45
def pad(notes,d):
 t=t_axis(d);x=np.zeros((len(t),2))
 for m in notes:
  f=mtof(m)
  for ch,det in enumerate([.9994,1.0006]):x[:,ch]+=(np.sin(2*np.pi*f*det*t)+.12*np.sin(2*np.pi*f*2*t))*.22
 return x*adsr(len(t),.22,.3,.8,.35)[:,None]/len(notes)
def tick():
 t=t_axis(.07);return bp(rng.normal(size=len(t)),900,4800)*np.exp(-t*115)*np.minimum(t/.001,1)*.24
progression=[([58,62,65,69],46),([55,58,62,65],43),([63,67,70,74],51),([53,57,60,63],41)]
motif=[(0,74),(.66,77),(1.5,79),(2,77),(2.66,74),(3.5,72)]
for bar in range(int(TOTAL/(4*BEAT))+2):
 at=bar*4*BEAT;chord,root=progression[bar%4];lab=S['lab']<=at<S['twist'];show=at>=S['tour']
 if lab:chord,root=[55,58,62,69],43
 gain=.75 if lab else (1 if show else .88)
 for beat in range(4):
  tm=at+beat*BEAT
  if tm>=TOTAL:break
  put(bass(root+(7 if beat%2 else 0)),tm,.16*gain,-.12)
  put(pluck(chord[(beat+bar)%len(chord)]+12),tm+BEAT*(.65 if beat%2==0 else .58),.25*gain,(-1)**beat*.32)
  if not lab:put(tick(),tm+BEAT*.66,.16,.35)
 if bar%2==0 or show:put(pad(chord,4*BEAT+.2),at,.2 if show else .11)
 if not lab:
  for offset,note in motif:
   note+=-2 if bar%4==1 else 0;atn=at+offset*BEAT
   if bar%2==0 or show:put(wooden(note),atn,.19 if show else .14,.22)
   if show and bar%2:put(reed(note-12,.34),atn+.015,.2,-.27)
 else:
  for offset,note in [(0,74),(1.5,70),(3.1,69)]:put(wooden(note,1.1),at+offset*BEAT,.15,.13)
for key,notes in [('alive',[70,74,77]),('twist',[65,69,74]),('grow',[70,72,74,77]),('career',[70,74,77,82]),('ahead',[74,77,82])]:
 for i,note in enumerate(notes):put(wooden(note),C[key]+.05+i*.085,.2,(-1)**i*.18)
board=Pedalboard([HighpassFilter(55),HighpassFilter(55),LowpassFilter(7200),Chorus(rate_hz=.32,depth=.08,centre_delay_ms=8,feedback=.08,mix=.1),Compressor(threshold_db=-18,ratio=1.8,attack_ms=12,release_ms=110),Reverb(room_size=.22,damping=.78,wet_level=.1,dry_level=.94,width=.8)])
out=board(mix.T.astype(np.float32),SR).T[:N]
for a,b in [(C['head']-.12,C['head']+.1),(S['beak']-.14,C['beak']+.13),(S['twist']-.14,C['twist']+.04),(S['months']-.2,S['months']+.15)]:
 i,j=max(0,round(a*SR)),min(N,round(b*SR));fade=int(.008*SR)
 out[max(0,i-fade):i]*=np.linspace(1,0,min(fade,i))[:,None];out[i:j]=0;out[j:min(N,j+fade)]*=np.linspace(0,1,min(fade,N-j))[:,None]
out[-round(.1*SR):]*=np.linspace(1,0,round(.1*SR))[:,None];out[:round(.012*SR)]*=np.linspace(0,1,round(.012*SR))[:,None]
tmp=OUT.with_name('_music_raw.wav');sf.write(tmp,out,SR,subtype='FLOAT')
log=subprocess.run(['ffmpeg','-nostats','-i',str(tmp),'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
value=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',log)[-1]);out*=10**((-20-value)/20);sf.write(OUT,out,SR,subtype='PCM_24');tmp.unlink()
print(f'MIKE MUSIC {TOTAL:.3f}s, B-flat major, 118 BPM, -20 LUFS, peak {20*np.log10(np.max(np.abs(out))):.1f} dBFS')
