#!/usr/bin/env bash
# Sound, four slices of picture side by side, then one file.
set -euo pipefail
cd "$(dirname "$0")"
parts=${PARTS_DIR:-tmp}; mkdir -p "$parts"
if [ "${1:-}" != join ]; then
  python3 audio.py
  pids=(); for k in 0 1 2 3; do node render.js part $k 4 "$parts/p$k.mp4" & pids+=($!); done
  for p in "${pids[@]}"; do wait "$p"; done
fi
for k in 0 1 2 3; do echo "file '$(realpath "$parts")/p$k.mp4'"; done > "$parts/list.txt"
ffmpeg -y -v error -f concat -safe 0 -i "$parts/list.txt" -i audio.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart ne-nazhimat.mp4
