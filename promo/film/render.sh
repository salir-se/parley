#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
g++ -std=c++17 -O3 film.cpp -o animate -l:libcairo.so.2
for i in buyer atlas; do magick "../../src/web/assets/$i.webp" "$i.png"; done
if [[ ${1:-} == preview ]]; then for k in 0 1 2;do ./animate "$k" preview;done;exit;fi
for k in 0 1 2;do
 code=(EN SV RU)
 ./animate "$k" | ffmpeg -y -v error -f rawvideo -pixel_format bgra -s 1080x1350 -r 24 -i - -i score.wav -vf 'format=yuv420p' -c:v libx264 -preset veryfast -crf 18 -c:a aac -b:a 160k -af 'afade=t=out:st=19.7:d=0.3' -movflags +faststart -t 20 "../Parley-${code[$k]}.mp4"
done
