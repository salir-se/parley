#!/usr/bin/env bash
# Makes a smaller copy of each film for sharing, next to the original.
set -euo pipefail
cd "$(dirname "$0")"
for code in EN SV RU; do
  ffmpeg -v error -i "../Parley-$code.mp4" \
    -c:v libx264 -preset fast -threads 4 -pix_fmt yuv420p -crf 23 -maxrate 2900k -bufsize 5M \
    -c:a copy -movflags +faststart -y "../Parley-$code-small.mp4"
done
