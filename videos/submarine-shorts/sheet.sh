#!/bin/bash
# A contact sheet of frames: bash sheet.sh 01 out.png [cols] [t1 t2 ...]   without times: the middle of every shot. AD=dir takes another audio folder
cd "$(dirname "$0")"; n=$1; o=$2; c=${3:-8}; shift 3; export STORY=story-$n.js AUDIO_DIR=${AD:-audio}/$n; d=$(mktemp -d)
T="$*"; [ -z "$T" ] && T=$(node render.js --beats | tail -1 | python3 -c "import json,sys; print(' '.join(f\"{b['a']+0.62*(b['b']-b['a']):.2f}\" for b in json.load(sys.stdin)['beats']))")
node render.js --stills "$(echo $T | tr ' ' ',')" --stilldir $d | grep -v '^/' ; i=100; for t in $T; do i=$((i+1)); ffmpeg -v error -y -i $d/t$(printf %.2f $t).png -vf "scale=${SW:-300}:-1,drawtext=text='$t':x=8:y=8:fontsize=20:fontcolor=yellow" $d/s$i.png </dev/null; done
ffmpeg -v error -y -pattern_type glob -i "$d/s*.png" -vf "tile=${c}x$(( ($(echo $T | wc -w) + c - 1) / c ))" -frames:v 1 -update 1 $o </dev/null; rm -r $d
