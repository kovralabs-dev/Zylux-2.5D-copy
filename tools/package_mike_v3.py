"""Mux the final mastered soundtrack, verify the result, and package aligned CapCut stems."""
import hashlib,json,pathlib,re,shutil,subprocess,wave,zipfile
ROOT=pathlib.Path(__file__).resolve().parents[1];OUT=ROOT/'out/mike-v3';CAP=OUT/'capcut';TOTAL=1504/30
video=OUT/'mike-headless-short-v3.mp4';silent=OUT/'video-silent.mp4';master=OUT/'master.m4a'
def run(args,**kw):return subprocess.run(args,check=True,**kw)
assert silent.exists() and master.exists()
run(['ffmpeg','-v','error','-y','-i',str(silent),'-i',str(master),'-map','0:v:0','-map','1:a:0','-c','copy','-t',str(TOTAL),'-movflags','+faststart',str(video)])
meta=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','stream=codec_name,width,height,r_frame_rate,nb_frames,sample_rate,channels,duration','-show_entries','format=duration,size','-of','json',str(video)]))
v=meta['streams'][0];assert v['width']==1080 and v['height']==1920 and v['r_frame_rate']=='30/1' and int(v['nb_frames'])==1504
assert abs(float(meta['format']['duration'])-TOTAL)<.02,meta
check=run(['ffmpeg','-xerror','-nostats','-i',str(video),'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True)
summary=check.stderr[check.stderr.rfind('Summary:'):];lufs=float(re.search(r'I:\s+(-?[\d.]+) LUFS',summary).group(1));peak=float(re.search(r'Peak:\s+(-?[\d.]+) dBFS',summary).group(1))
assert abs(lufs+14)<=.3 and peak<=-1,(lufs,peak)
shutil.copyfile(silent,CAP/'0_video_senza_audio.mp4')
run(['ffmpeg','-v','error','-y','-i',str(master),'-af',f'apad,atrim=0:{TOTAL}', '-ar','48000','-ac','2','-c:a','pcm_s16le',str(CAP/'mix_completo_riferimento.wav')])
for f in CAP.glob('*.wav'):
 with wave.open(str(f)) as w:assert abs(w.getnframes()/w.getframerate()-TOTAL)<2/48000,(f,w.getnframes())
voice=ROOT/'public/videos/mike-v3/voice.wav';expected='1c00b864bc6f9d752d8993aecd6ce9c36c6856e41c03be71c6723f394d24a311';assert hashlib.sha256(voice.read_bytes()).hexdigest()==expected
(CAP/'originale').mkdir(exist_ok=True);shutil.copyfile(voice,CAP/'originale/voce-originale.wav')
(CAP/'LEGGIMI.txt').write_text('''MIRACLE MIKE — MONTAGGIO RIFATTO (V3)

Importa 0_video_senza_audio.mp4 e le tracce WAV da 1 a 5.
Posiziona ogni file a 00:00: durata e sincronizzazione sono già allineate.
Il video contiene i sottotitoli in inglese.

Per ascoltare il master usa mix_completo_riferimento.wav da solo.
Non sommarlo alle cinque tracce, perché raddoppierebbe l'audio.
La cartella originale conserva la voce fornita, senza modifiche.

Colonna nuova a 124 BPM, effetti sonori puntuali da registrazioni Kenney/Sonniss.
Gli effetti sono forniti solo come tracce sincronizzate di questo progetto.
1080×1920, 30 fps, 50,13 secondi.
''')
archive=OUT/'mike-headless-capcut-v3.zip'
with zipfile.ZipFile(archive,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=1) as z:
 for f in sorted(CAP.rglob('*')):
  if f.is_file():z.write(f,f.relative_to(CAP))
assert video.stat().st_size<400_000_000 and archive.stat().st_size<400_000_000
report={'version':3,'metadata':meta,'lufs':lufs,'true_peak_dbtp':peak,'original_voice_sha256':expected,'mp4_bytes':video.stat().st_size,'capcut_bytes':archive.stat().st_size,'all_stems_aligned':True,'full_decode_passed':True}
(OUT/'final-validation.json').write_text(json.dumps(report,indent=2));print(json.dumps(report),flush=True)
