"""Preserve the source WAV; dynamics and ducking apply only to the master mix."""
from pathlib import Path
import subprocess
ROOT=Path(__file__).resolve().parents[1];A=ROOT/'out/audio';A.mkdir(exist_ok=True,parents=True)
filters='[0:a]aresample=48000,acompressor=threshold=0.25:ratio=2.3:attack=7:release=110:makeup=1:mix=0.8,pan=stereo|c0=c0|c1=c0,asplit=2[v][det];[1:a][det]sidechaincompress=threshold=0.09:ratio=1.5:attack=40:release=280:mix=0.5[m];[v][m][2:a]amix=inputs=3:duration=longest:normalize=0,atrim=end=52.27[a]'
subprocess.run(['ffmpeg','-hide_banner','-y','-i',str(ROOT/'public/videos/island-ship/voice.wav'),'-i',str(A/'02_music.wav'),'-i',str(A/'03_sfx.wav'),'-filter_complex',filters,'-map','[a]','-c:a','pcm_f32le',str(A/'mix-pre.wav')],check=True)
