#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
for code in EN SV RU; do
  ffmpeg -v error -i "../Parley-$code.mp4" -crf 23 -maxrate 2900k -bufsize 5M -preset fast -threads 4 -pix_fmt yuv420p -c:v libx264 -c:a copy -movflags +faststart -y "../Parley-$code-small.mp4"
done
