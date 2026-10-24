#!/bin/sh
# Rimonta l'audio su un video già renderizzato (senza rifare i fotogrammi): utile quando si ritocca solo il mix,
# o quando il video è stato renderizzato muto mentre gli SFX/la musica erano ancora in lavorazione.
# Uso:  node tools/export_audio_plan.mjs <id> && .venv/bin/python tools/stems.py <id> && sh tools/remux.sh <id>
# Ingresso: out/<id>/<id>-video.mkv (render muto: npx remotion render … --muted --props='{"stills":true}')
#           out/<id>/capcut/mix_completo_riferimento.wav (stesso mix del Soundtrack.tsx, da tools/stems.py)
# Uscita:   out/<id>/<id>-short.mp4 (master -14 LUFS / -1 dBTP, tetto 16 Mbps)
#           il limitatore lavora a -2.5 dBTP: la codifica AAC aggiunge ~1.2 dB di picco (misurato su operation-mincemeat)
#           video lunghi (oltre 3 minuti): out/<id>/<id>-youtube.mp4 con tetto 5 Mbps per restare sotto i 400 MB d'invio
cd "$(dirname "$0")/.."
set -e
ID=$1
V=out/$ID/$ID-video.mkv
A=out/$ID/capcut/mix_completo_riferimento.wav
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $A | cut -d. -f1)
OUTF=out/$ID/$ID-short.mp4; RATE="-crf 20 -maxrate 16M -bufsize 32M"
if [ "$DUR" -gt 180 ]; then OUTF=out/$ID/$ID-youtube.mp4; RATE="-crf 21 -maxrate 5M -bufsize 10M"; fi
M=$(ffmpeg -hide_banner -i $A -af loudnorm=I=-14:TP=-2.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
get() { echo "$M" | grep "\"$1\"" | sed 's/.*: "\(.*\)".*/\1/'; }
ffmpeg -v error -y -i $V -i $A -map 0:v:0 -map 1:a:0 -c:v libx264 -preset slow $RATE -pix_fmt yuv420p -profile:v high \
  -af "loudnorm=I=-14:TP=-2.5:LRA=11:measured_I=$(get input_i):measured_TP=$(get input_tp):measured_LRA=$(get input_lra):measured_thresh=$(get input_thresh):offset=$(get target_offset):linear=true" \
  -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart $OUTF
ls -la $OUTF
echo "REMUX_OK $(date +%H:%M:%S)"
