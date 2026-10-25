#!/bin/sh
# Rimonta l'audio su un video già renderizzato (senza rifare i fotogrammi): utile quando si ritocca solo il mix,
# o quando il video è stato renderizzato muto mentre gli SFX/la musica erano ancora in lavorazione.
# Uso:  node tools/export_audio_plan.mjs <id> && .venv/bin/python tools/stems.py <id> && sh tools/remux.sh <id>
# Ingresso: out/<id>/<id>-video.mkv (render muto: npx remotion render … --muted --props='{"stills":true}')
#           out/<id>/capcut/mix_completo_riferimento.wav (stesso mix del Soundtrack.tsx, da tools/stems.py)
# Uscita:   out/<id>/<id>-short.mp4 (master -14 LUFS / -1 dBTP, tetto 16 Mbps)
#           master audio con tools/master_audio.py (limitatore 4x, AAC 320k, picco reale misurato dopo la codifica)
#           video lunghi (oltre 3 minuti): out/<id>/<id>-youtube.mp4 con tetto 5 Mbps per restare sotto i 400 MB d'invio
cd "$(dirname "$0")/.."
set -e
ID=$1
V=out/$ID/$ID-video.mkv
A=out/$ID/capcut/mix_completo_riferimento.wav
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $A | cut -d. -f1)
OUTF=out/$ID/$ID-short.mp4; RATE="-crf 20 -maxrate 16M -bufsize 32M"
if [ "$DUR" -gt 180 ]; then OUTF=out/$ID/$ID-youtube.mp4; RATE="-crf 21 -maxrate 5M -bufsize 10M"; fi
# master audio a parte (tools/master_audio.py): -14 LUFS e picco reale ≤ -1 dBTP misurato DOPO l'AAC 320k;
# poi un solo passaggio: video ricodificato + audio copiato così com'è
python3 tools/master_audio.py $A out/$ID/_master.m4a
ffmpeg -v error -y -i $V -i out/$ID/_master.m4a -map 0:v:0 -map 1:a:0 -c:v libx264 -preset slow $RATE -pix_fmt yuv420p -profile:v high \
  -c:a copy -shortest -movflags +faststart $OUTF
rm -f out/$ID/_master.m4a
ffmpeg -nostats -i $OUTF -vn -af ebur128=peak=true -f null - 2>&1 | grep -A20 Summary | grep -E "I:|Peak:"
ls -la $OUTF
echo "REMUX_OK $(date +%H:%M:%S)"
