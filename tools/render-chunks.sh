#!/bin/sh
# Render MUTO a blocchi di un video lungo (bundle una volta, blocchi già fatti saltati) → out/<id>/<id>-video.mkv
# L'audio si monta dopo con:  node tools/export_audio_plan.mjs <id> && .venv/bin/python tools/stems.py <id> && sh tools/remux.sh <id>
# Uso:  (setsid nohup sh tools/render-chunks.sh <id> [frame_per_blocco] > out/<id>/render.log 2>&1 &)
cd "$(dirname "$0")/.."
set -e
ID=$1
STEP=${2:-2200}
# qualità del video intermedio: crf (default) oppure bitrate fisso per i video molto lunghi, es. Q="--video-bitrate=9M"
Q=${Q:---crf=16}
mkdir -p out/$ID/chunks
echo "bundle $(date +%H:%M:%S)"
npx remotion bundle src/index.ts --out-dir out/$ID/bundle --log=error
TOTAL=$(node -e "const fs=require('fs');const m=JSON.parse(fs.readFileSync('src/videos/$ID/data/meta.json'));console.log(Math.round(m.duration*30))")
echo "frames $TOTAL"
A=0
K=0
: > out/$ID/chunks/list.txt
while [ $A -lt $TOTAL ]; do
  B=$((A + STEP - 1)); [ $B -ge $TOTAL ] && B=$((TOTAL - 1))
  F=out/$ID/chunks/c$K.mkv
  if [ ! -s $F ]; then
    echo "chunk $K frames $A-$B start $(date +%H:%M:%S)"
    npx remotion render out/$ID/bundle $ID $F.tmp.mkv --codec=h264-mkv $Q --concurrency=4 --muted --props='{"stills":true}' --frames=$A-$B --log=error
    mv $F.tmp.mkv $F
    echo "chunk $K done $(date +%H:%M:%S)"
  else
    echo "chunk $K skip"
  fi
  echo "file 'c$K.mkv'" >> out/$ID/chunks/list.txt
  A=$((B + 1)); K=$((K + 1))
done
ffmpeg -v error -y -f concat -safe 0 -i out/$ID/chunks/list.txt -c copy out/$ID/$ID-video.mkv
ffprobe -v error -show_entries format=duration -of csv=p=0 out/$ID/$ID-video.mkv
[ -n "$KEEP" ] || rm -f out/$ID/chunks/c*.mkv
echo "VIDEO_OK $(date +%H:%M:%S)"
