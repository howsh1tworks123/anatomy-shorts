#!/bin/bash
# Three full renders of a story, compared frame by frame: bash three.sh 01   -> parts/01.mp4 (picture), parts/01-1..3.sha
cd "$(dirname "$0")"; n=$1; export STORY=story-$n.js AUDIO_DIR=audio/$n; node render.js --out parts/$n.mp4 --hash parts/$n-1.sha >parts/$n.log 2>&1; for k in 2 3; do node render.js --hash parts/$n-$k.sha >>parts/$n.log 2>&1; done
cmp parts/$n-1.sha parts/$n-2.sha && cmp parts/$n-1.sha parts/$n-3.sha && echo "$n 3x IDENTICAL $(wc -l < parts/$n-1.sha) frames" || echo "$n DIFFERENT"
