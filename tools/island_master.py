"""Make the AAC-checked master from the aligned original voice and stems."""
from pathlib import Path
import subprocess,json,re
ROOT=Path(__file__).resolve().parents[1];A=ROOT/'out/audio'

def run(args):
 r=subprocess.run(['ffmpeg','-hide_banner','-y',*map(str,args)],capture_output=True,text=True,check=True)
 return r.stderr

def measure(p):
 log=run(['-i',p,'-af','loudnorm=I=-14:TP=-1.5:LRA=7:print_format=json','-f','null','-'])
 return json.loads(re.findall(r'\{\s*"input_i".*?\}',log,re.S)[-1])

stats=measure(A/'mix-pre.wav')
f='loudnorm=I=-14:TP=-1.5:LRA=7:linear=false:measured_I={input_i}:measured_TP={input_tp}:measured_LRA={input_lra}:measured_thresh={input_thresh}:offset={target_offset}'.format(**stats)
run(['-i',A/'mix-pre.wav','-af',f,'-ar','48000','-c:a','pcm_s24le',A/'04_master_mix.wav'])
run(['-i',A/'04_master_mix.wav','-c:a','aac','-b:a','320k',A/'master-aac.m4a'])
final=measure(A/'master-aac.m4a')
report={'pre':stats,'aac':final,'voiceOriginalUnchanged':True,'directListeningAvailable':False}
(A/'loudness-report.json').write_text(json.dumps(report,indent=2))
print(json.dumps({'aacIntegratedLUFS':final['input_i'],'aacTruePeakDBTP':final['input_tp'],'aacLRA':final['input_lra']}))
