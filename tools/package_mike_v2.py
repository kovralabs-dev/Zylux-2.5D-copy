"""Encode, validate and package the revised short with aligned CapCut stems."""
import hashlib,json,pathlib,re,shutil,subprocess,wave,zipfile
ROOT=pathlib.Path(__file__).resolve().parents[1];OUT=ROOT/'out/mike-headless';REV=OUT/'revision-2';CAP=OUT/'capcut'
TOTAL=1504/30
def run(args,**kw):return subprocess.run(args,check=True,**kw)
master=REV/'master.m4a'
if not master.exists():raise FileNotFoundError('Master the v2 stem mix before packaging')
video=OUT/'mike-headless-short-v2.mp4'
run(['ffmpeg','-v','error','-y','-i',str(REV/'video.mkv'),'-i',str(master),'-map','0:v:0','-map','1:a:0','-c:v','libx264','-preset','medium','-crf','20','-maxrate','16M','-bufsize','32M','-threads','4','-pix_fmt','yuv420p','-profile:v','high','-c:a','copy','-t',str(TOTAL),'-movflags','+faststart','-progress',str(REV/'encode-progress.log'),'-nostats',str(video)])
print('MP4 encoded',flush=True)
meta=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','stream=codec_name,width,height,r_frame_rate,nb_frames,sample_rate,channels,duration','-show_entries','format=duration,size','-of','json',str(video)]))
v=meta['streams'][0];assert v['width']==1080 and v['height']==1920 and v['r_frame_rate']=='30/1' and int(v['nb_frames'])==1504
assert abs(float(meta['format']['duration'])-TOTAL)<.001
check=run(['ffmpeg','-xerror','-nostats','-i',str(video),'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True)
(REV/'final-check.log').write_text(check.stderr)
summary=check.stderr[check.stderr.rfind('Summary:'):];lufs=float(re.search(r'I:\s+(-?[\d.]+) LUFS',summary).group(1));peak=float(re.search(r'Peak:\s+(-?[\d.]+) dBFS',summary).group(1))
assert abs(lufs+14)<=.2 and peak<=-1,(lufs,peak)
run(['ffmpeg','-v','error','-y','-i',str(video),'-an','-c:v','copy',str(CAP/'0_video_senza_audio.mp4')])
for f in CAP.glob('*.wav'):
 with wave.open(str(f)) as w:assert abs(w.getnframes()/w.getframerate()-TOTAL)<1/48000
voice=ROOT/'public/videos/mike-headless/voice.wav';expected='1c00b864bc6f9d752d8993aecd6ce9c36c6856e41c03be71c6723f394d24a311'
assert hashlib.sha256(voice.read_bytes()).hexdigest()==expected
(CAP/'originale').mkdir(exist_ok=True);shutil.copyfile(voice,CAP/'originale/voce-originale.wav')
(CAP/'LEGGIMI.txt').write_text('''MIRACLE MIKE — REVISIONE 2

Importa 0_video_senza_audio.mp4 e le tracce WAV da 1 a 5.
Posiziona tutto a 00:00: durata e sincronizzazione sono già allineate.
Il video contiene i sottotitoli.

Per ascoltare il mix completo usa mix_completo_riferimento.wav da solo.
Non sommarlo alle cinque tracce: raddoppierebbe l'audio.
La cartella originale conserva la voce fornita, senza modifiche.

Nuovo montaggio, nuova musica a 146 BPM e foley registrato Kenney/Sonniss.
Il passaggio della rivista ai 18 mesi e al palco è continuo.
Gli effetti sono forniti solo come tracce sincronizzate di questo progetto.

1080×1920, 30 fps, 50,13 secondi.
''')
archive=OUT/'mike-headless-capcut-v2.zip'
with zipfile.ZipFile(archive,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=1) as z:
 for f in sorted(CAP.rglob('*')):
  if f.is_file():z.write(f,f.relative_to(CAP))
assert video.stat().st_size<400_000_000 and archive.stat().st_size<400_000_000
shutil.copyfile(video,OUT/'mike-headless-short.mp4');shutil.copyfile(archive,OUT/'mike-headless-capcut.zip')
report={'revision':2,'metadata':meta,'lufs':lufs,'true_peak_dbtp':peak,'original_voice_sha256':expected,'mp4_bytes':video.stat().st_size,'capcut_bytes':archive.stat().st_size,'all_stems_aligned':True,'full_decode_passed':True}
(REV/'final-validation.json').write_text(json.dumps(report,indent=2));print(json.dumps(report),flush=True)
