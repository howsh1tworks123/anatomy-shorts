#!/bin/bash
# Draw chapters three times each and keep one when all three match frame by frame: bash render-all.sh 00 01 ...   (chapters end up in parts/)
# Every pass draws every frame and writes a checksum of the picture Chromium made; only the first pass is encoded.
cd "$(dirname "$0")"; mkdir -p parts
export VIVID=1 FULL=1 CAPS=0   # the approved look: vivid colours, full-screen picture, no burned-in captions
for n in "$@"; do export STORY=story-$n.js AUDIO_DIR=audio/$n TAIL=0.85; [ $n = 00 ] && export TAIL=0.4; [ $n = 16 ] && export TAIL=6; rm -f parts/$n-?.sha
  node render.js --out parts/$n-1.mp4 --hash parts/$n-1.sha > parts/$n-1.log 2>&1 & for i in 2 3; do node render.js --hash parts/$n-$i.sha > parts/$n-$i.log 2>&1 & done; wait
  F=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 parts/$n-1.mp4 | tr -d ,); L=$(wc -l < parts/$n-1.sha)
  if cmp -s parts/$n-1.sha parts/$n-2.sha && cmp -s parts/$n-1.sha parts/$n-3.sha && [ "$F" = "$L" ] && ! grep -q "ERROR\|Error" parts/$n-?.log; then mv parts/$n-1.mp4 parts/$n.mp4; echo "$n IDENTICAL $F frames $(date -u +%H:%M)"
  else echo "$n DIFFERENT OR ERROR: $(diff parts/$n-1.sha parts/$n-2.sha | grep -c '^<') $(diff parts/$n-1.sha parts/$n-3.sha | grep -c '^<') frames differ, $F encoded of $L; $(grep -h 'ERROR\|Error' parts/$n-?.log | sort -u | head -3)"; fi; done
