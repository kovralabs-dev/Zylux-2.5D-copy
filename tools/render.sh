#!/bin/sh
# Render di uno Short (SVG, niente WebGL: un solo passaggio) → master audio -14 LUFS / -1 dBTP → MP4 per YouTube Shorts.
# Uso:  (setsid nohup sh tools/render.sh <id> > out/<id>/render.log 2>&1 &)
# Output: out/<id>/<id>.mkv (master video+PCM) e out/<id>/<id>-short.mp4 (da caricare / inviare, ~100 MB)
cd "$(dirname "$0")/.."
set -e
ID=$1
mkdir -p out/$ID
echo "render $(date +%H:%M:%S)"
npx remotion render src/index.ts $ID out/$ID/$ID.mkv --codec=h264-mkv --audio-codec=pcm-16 --crf=16 --concurrency=4 --log=info
echo "master $(date +%H:%M:%S)"
M=$(ffmpeg -hide_banner -i out/$ID/$ID.mkv -af loudnorm=I=-14:TP=-1:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
get() { echo "$M" | grep "\"$1\"" | sed 's/.*: "\(.*\)".*/\1/'; }
# la grana fa esplodere il bitrate a crf fisso: tetto a 16 Mbps (YouTube ricomprime comunque)
ffmpeg -v error -y -i out/$ID/$ID.mkv -c:v libx264 -preset slow -crf 20 -maxrate 16M -bufsize 32M -pix_fmt yuv420p -profile:v high \
  -af "loudnorm=I=-14:TP=-1:LRA=11:measured_I=$(get input_i):measured_TP=$(get input_tp):measured_LRA=$(get input_lra):measured_thresh=$(get input_thresh):offset=$(get target_offset):linear=true" \
  -c:a aac -b:a 192k -ar 48000 -movflags +faststart out/$ID/$ID-short.mp4
ls -la out/$ID/$ID-short.mp4
echo "PIPELINE_OK $(date +%H:%M:%S)"
