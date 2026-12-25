#!/usr/bin/env bash
# Draws the film in every language and replaces the three videos in promo/.
#   ./render.sh           the finished videos
#   ./render.sh preview   only a few still pictures, to check the layout
set -euo pipefail
cd "$(dirname "$0")"

codes=(EN SV RU) # In the order of the Language numbers in film.cpp.

g++ -std=c++17 -O3 film.cpp -o animate -l:libcairo.so.2
for sheet in buyer atlas; do
  magick "../../src/web/assets/$sheet.webp" "$sheet.png"
done

if [[ ${1:-} == preview ]]; then
  for language in "${!codes[@]}"; do
    ./animate "$language" preview
  done
  exit
fi

for language in "${!codes[@]}"; do
  ./animate "$language" |
    ffmpeg -y -v error -f rawvideo -pixel_format bgra -s 1080x1350 -r 24 -i - -i score.wav \
      -vf 'format=yuv420p' -c:v libx264 -preset veryfast -crf 18 \
      -c:a aac -b:a 160k -af 'afade=t=out:st=19.7:d=0.3' \
      -movflags +faststart -t 20 "../Parley-${codes[$language]}.mp4"
done
