#!/bin/bash
# renders the four covers at full quality and puts them where each video keeps its thumbnail: bash all.sh [samples]
cd "$(dirname "$0")"; PY=${PY:-/home/user/covers/.venv/bin/python}; V=../videos
for p in ${ONLY:-sub:submarine atom:nuclear plant:nuclear/thumbnail-plant.png rig:oil-rig}; do d=${p##*:}; case $d in *.png) f=$V/$d;; *) f=$V/$d/thumbnail.png;; esac; nice -n 10 $PY ${p%%:*}.py $f ${1:-128} 1280 2>&1 | grep -i "error\|Traceback"; rm -f $f.npy; ls -la $f; done
