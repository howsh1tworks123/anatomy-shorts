#!/bin/bash
# picture + sound -> the finished Short: bash mux.sh 01 dive
cd "$(dirname "$0")"; n=$1; O=submarine-short-$n-$2.mp4; F=$(wc -l < parts/$n-1.sha); T=$(python3 -c "print($F/30)")
ffmpeg -v error -y -i parts/$n.mp4 -i parts/s$n.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -t $T -movflags +faststart $O
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,r_frame_rate -of csv=p=0 $O; ffmpeg -v error -i $O -f null - && echo "decodes"; ffmpeg -hide_banner -i $O -af ebur128=peak=true -vn -f null - 2>&1 | grep "I:\|Peak:" | tail -2
