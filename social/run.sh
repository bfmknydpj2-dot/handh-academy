#!/bin/sh
# sh social/run.sh week.json outdir   -> 2 pictures and 1 video
export NODE_PATH="${NODE_PATH:-$(npm root -g)}"; D="$(dirname "$0")"
python3 "$D/voice.py" "$1" "$2/tmp" && node "$D/make.js" "$1" "$2"
