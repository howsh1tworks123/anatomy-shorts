#!/usr/bin/env bash
# TikTok / Shorts trailer for the long car-engine video (vertical, over 60 s).
# Five clips from the long video, re-rendered in the vertical layout, then an end card pointing to YouTube.
# usage: bash trailer.sh [outfile]
set -euo pipefail
cd "$(dirname "$0")"
OUT=${1:-car-engine-tiktok.mp4}
T=trailer; mkdir -p $T
# from / to in seconds of the long video: each starts at a line's beat and ends after the line
SEGS=(
  "0 13.57"        # hook: fuel exploding a hundred times a second
  "71.31 78.14"    # every cylinder does four things: suck, squeeze, bang, blow
  "101.05 119.06"  # bang: spark, flame, 2,000 degrees, four tonnes
  "323.52 339.25"  # timing belt snaps, pistons hit the valves
  "354.57 360.37"  # zoom out to the whole car
)
i=0; inputs=(); filt=""
for s in "${SEGS[@]}"; do
  set -- $s; f=$T/seg-$i.mp4
  node render.js --vertical --cut --from $1 --to $2 --out $f
  d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $f)
  inputs+=(-i $f)
  filt+="[$i:v]fade=t=in:st=0:d=0.2:color=0x1c4286,fade=t=out:st=$(echo "$d-0.2" | bc):d=0.2:color=0x1c4286[v$i];[$i:a]afade=t=in:d=0.05,afade=t=out:st=$(echo "$d-0.12" | bc):d=0.12[a$i];"
  i=$((i+1))
done
node render.js --vertical --outro $T/audio --out $T/outro.mp4
inputs+=(-i $T/outro.mp4)
filt+="[$i:v]fade=t=in:st=0:d=0.25:color=0x1c4286[v$i];[$i:a]afade=t=in:d=0.05[a$i];"
for j in $(seq 0 $i); do filt+="[v$j][a$j]"; done
filt+="concat=n=$((i+1)):v=1:a=1[v][a]"
ffmpeg -loglevel error -y "${inputs[@]}" -filter_complex "$filt" -map "[v]" -map "[a]" \
  -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "$OUT"
echo "wrote $OUT $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT") s"
