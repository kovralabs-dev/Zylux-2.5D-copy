"""Encode, mux and make the aligned CapCut import package. Use --package-only after a checked mux."""
from pathlib import Path
import subprocess,sys,json,shutil,zipfile,hashlib
from PIL import Image
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'out';D=ROOT/'deliverables';D.mkdir(parents=True,exist_ok=True)
A=OUT/'audio';V=ROOT/'src/videos/island-ship';package_only='--package-only' in sys.argv

def ff(*args):subprocess.run(['ffmpeg','-hide_banner','-y',*map(str,args)],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)

if not package_only:
 ff('-framerate','30','-i',OUT/'frames/%05d.png','-frames:v','1569','-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p,setsar=1','-c:v','libx264','-threads','4','-preset','medium','-crf','18','-maxrate','12M','-bufsize','24M','-profile:v','high','-level','4.2','-color_range','tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-an','-movflags','+faststart',D/'Island_Ship_00_video_muto.mp4')
 ff('-i',D/'Island_Ship_00_video_muto.mp4','-i',A/'master-aac.m4a','-map','0:v:0','-map','1:a:0','-c','copy','-movflags','+faststart','-shortest',D/'Island_Ship_Short.mp4')

# Strip the exact final movie, so the editable silent track uses the same video packets.
ff('-i',D/'Island_Ship_Short.mp4','-map','0:v:0','-c','copy','-an','-movflags','+faststart',D/'muted-temp.mp4')
(D/'muted-temp.mp4').replace(D/'Island_Ship_00_video_muto.mp4')
Image.open(OUT/'stills/cover.png').convert('RGB').save(D/'Island_Ship_Cover.jpg',quality=96,subsampling=0)
shutil.copyfile(ROOT/'public/videos/island-ship/voice.wav',D/'01_voce_originale.wav')
for src,dst in [('02_music.wav','02_musica.wav'),('03_sfx.wav','03_effetti.wav'),('04_master_mix.wav','04_mix_finale.wav')]:shutil.copyfile(A/src,D/dst)
shutil.copyfile(V/'script.txt',D/'Script.txt')
readme='''ISLAND SHIP — PACCHETTO PER CAPCUT

Video verticale 1080×1920, 30 fps. Voce e tracce audio: 52,270 secondi.
Tutti i file iniziano al punto zero. Il video termina sull'arrotondamento al fotogramma (52,267 s); non spostare le tracce per compensare questi 3 ms.
Il video muto contiene già i sottotitoli impressi nell'immagine.
Questo archivio contiene media da importare: non è un progetto CapCut nativo con rig e livelli modificabili.

PER IL RISULTATO ESATTO DEL VIDEO CONSEGNATO
1. Crea un progetto 9:16 a 30 fps.
2. Importa Island_Ship_00_video_muto.mp4 e 04_mix_finale.wav, entrambi da 00:00.
3. Non aggiungere anche le tracce 01, 02 e 03: raddoppierebbero l'audio.

PER RITOCCARE L'AUDIO
Importa il video muto e, al posto del mix finale, le tracce:
01_voce_originale.wav — il file fornito, conservato senza cambi di testo, pause, velocità o timbro.
02_musica.wav — musica originale, senza voce.
03_effetti.wav — effetti puntuali, senza ambiente continuo.
Mantieni tutti gli inizi a 00:00 e regola i livelli. Le tracce originali non includono la dinamica e la normalizzazione del master, quindi la loro somma a 0 dB non ricrea esattamente 04_mix_finale.wav.

COPERTINA
Island_Ship_Cover.jpg — 1080×1920.

CONTROLLI
Master AAC del video: -14,08 LUFS integrati, -1,50 dBTP, LRA 3,50 LU.
Il WAV originale è identico all'allegato, verificato con SHA-256.
Render e decodifica del file finale completati. Verificati fotogrammi di contatto, tagli e loop.
Il mix è stato verificato tecnicamente; non è stato possibile ascoltarlo direttamente in cuffia o sul telefono in questa sessione.

SORGENTI DI ANIMAZIONE
https://github.com/Grik99/Zylux-2.5D-copy/tree/codex/mike-headless-short/src/videos/island-ship
'''
(D/'LEGGIMI.txt').write_text(readme)
sources=json.loads((V/'data/foley-sources.json').read_text());used={x['source'] for x in json.loads((A/'sfx-events.json').read_text())}
credits='''CREDITI E FONTI

Voce: file originale fornito da Grik. Conservato integralmente.
Animazione e disegni: vettori originali creati per questo Short.
Musica: composizione originale per il video. Campioni acustici VSCO 2 Community Edition (CC0):
https://github.com/sgossner/VSCO-2-CE
Versione campioni: 6dd651d55dde97fd4028699be9d4481f26917891
Marimba, pizzicato cello/violin. Nessuna traccia musicale originale dei canali di riferimento è stata copiata o identificata.

Foley registrato, CC0 1.0, Freesound:
'''+''.join(f"{name}: {sources[name]['page']}\n" for name in sorted(used))+'''
Font: Luckiest Guy e Montserrat ExtraBold, risorse già presenti nel progetto.

Fonti storiche:
Australian War Memorial:
https://www.awm.gov.au/visit/exhibitions/alliesinadversity/australia/crijnssen
Dutch Navy Museum:
https://www.marinemuseum.nl/nl/stories/ontsnapping/
https://www.marinemuseum.nl/nl/abraham-crijnssen/

Il museo cita una scimmia a bordo. Non si sostiene che fosse stata portata per il travestimento.
Partenza 6 marzo 1942; arrivo a Geraldton 15 marzo 1942. Fremantle fu una tappa successiva.
'''
(D/'CREDITI.txt').write_text(credits)
(D/'YouTube.txt').write_text('''TITLE
They Turned a Warship Into an Island

DESCRIPTION
In 1942, the crew of the Dutch minesweeper Abraham Crijnssen covered their ship in branches and leaves, sailed at night, and hid beside real islands during the day. Nine days later, they reached Australia. Their disguise even had a monkey aboard.

Sources: Australian War Memorial and the Dutch Navy Museum. Historical events are illustrated with original cartoon animation.

#History #WWII #Shorts
''')
for src,dst in [('loudness-report.json','Controllo_audio.json'),('sfx-events.json','Cue_effetti.json')]:shutil.copyfile(A/src,D/dst)
members=['Island_Ship_00_video_muto.mp4','01_voce_originale.wav','02_musica.wav','03_effetti.wav','04_mix_finale.wav','Island_Ship_Cover.jpg','LEGGIMI.txt','CREDITI.txt','YouTube.txt','Script.txt','Controllo_audio.json','Cue_effetti.json']
archive_tmp=D/'Island_Ship_CapCut.building'
with zipfile.ZipFile(archive_tmp,'w',compression=zipfile.ZIP_STORED) as z:
 for name in members:z.write(D/name,arcname=name)
with zipfile.ZipFile(archive_tmp) as z:assert z.testzip() is None
archive_tmp.replace(D/'Island_Ship_CapCut.zip')
report={name:{'bytes':(D/name).stat().st_size,'sha256':hashlib.sha256((D/name).read_bytes()).hexdigest()} for name in ['Island_Ship_Short.mp4','Island_Ship_Cover.jpg','Island_Ship_CapCut.zip']}
(OUT/'delivery-manifest.json').write_text(json.dumps(report,indent=2));print(json.dumps(report))
