set -eu
mkdir -p ../deliver
ffmpeg -loglevel error -y -i premix.wav -af "volume=0.65dB,aresample=192000,alimiter=limit=0.84:attack=5:release=55:level=false:latency=true,aresample=48000" -c:a pcm_s24le mix_completo_riferimento.wav
ffmpeg -loglevel error -y -i 0_video_senza_audio.mp4 -i mix_completo_riferimento.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -movflags +faststart ../deliver/Pisa_Zylux_Short.mp4
ffmpeg -i ../deliver/Pisa_Zylux_Short.mp4 -vn -af ebur128=peak=true -f null - 2> metrics.log
cp voice.wav 1_voce.wav
zip -q -2 ../deliver/Pisa_CapCut.zip 0_video_senza_audio.mp4 1_voce.wav 2_musica.wav 3_sfx_transizioni.wav 4_sfx_impatti.wav 5_sfx_oggetti.wav mix_completo_riferimento.wav
