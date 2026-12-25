#!/bin/sh
# Finish the narration of a set of Shorts: sh shorts.sh submarine-shorts 01 02 ...  (takes must be recorded: batch.py)
cd "$(dirname "$0")"; export TAILMAX=0.05 GAP=0.15 LEADMAX=0.15 PAUSEMAX=0.12 CHGAP=1 HF_HUB_DISABLE_XET=1; V=$1; shift
for n in "$@"; do A=../videos/$V/audio/$n
  uv run python narrate.py ../scripts/$V/say/$n-*.md $A 2>&1 | tail -1
  uv run python words.py $A/narration.wav $A/timing.json $A/words.json 2>&1 | grep '; heard:' > $A/heard.txt; cut -c1-60 $A/heard.txt
  python3 tolines.py ../scripts/$V/say/$n-*.md $A
  ffmpeg -v error -y -i $A/narration.wav -c:a libopus -b:a 96k $A/narration.opus; done
