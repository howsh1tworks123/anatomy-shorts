#!/bin/bash
# Render chapters three times each and keep one when all three match: bash render-all.sh 00 01 ...   (chapters end up in parts/)
cd "$(dirname "$0")"; mkdir -p parts
export VIVID=1 FULL=1 CAPS=0   # the approved look: vivid colours, full-screen picture, no burned-in captions
for n in "$@"; do export STORY=story-$n.js AUDIO_DIR=audio/$n TAIL=0.85; [ $n = 00 ] && export TAIL=0.4; [ $n = 17 ] && export TAIL=6
  for i in 1 2 3; do (node render.js --out parts/$n-$i.mp4 > parts/$n-$i.log 2>&1; ffmpeg -v error -y -i parts/$n-$i.mp4 -map 0:v -f framemd5 parts/$n-$i.fm) & done; wait
  if cmp -s parts/$n-1.fm parts/$n-2.fm && cmp -s parts/$n-1.fm parts/$n-3.fm && ! grep -q ERROR parts/$n-?.log; then mv parts/$n-1.mp4 parts/$n.mp4; rm parts/$n-2.mp4 parts/$n-3.mp4; echo "$n IDENTICAL $(grep -vc '^#' parts/$n-1.fm) frames"; else echo "$n DIFFERENT OR ERROR: $(diff parts/$n-1.fm parts/$n-2.fm | wc -l) $(diff parts/$n-1.fm parts/$n-3.fm | wc -l) $(grep -h ERROR parts/$n-?.log | sort -u | head -3)"; fi; done
