#!/usr/bin/env bash
# Makes the AVIF twin of every WebP picture in src/web/assets/. Browsers without AVIF keep using the WebP.
# Run it after adding or changing a picture. Needs ffmpeg with libaom.
set -euo pipefail
cd "$(dirname "$0")/../../src/web/assets"
one(){
  local to="${1%.webp}.avif"
  [ "$to" -nt "$1" ] && return
  # Colours are tagged in full, so every browser shows the same ones.
  ffmpeg -v error -y -i "$1" -vf scale=out_color_matrix=bt709:out_range=pc -pix_fmt yuv420p \
    -color_range pc -colorspace bt709 -color_primaries bt709 -color_trc iec61966-2-1 \
    -c:v libaom-av1 -still-picture 1 -crf 36 -b:v 0 -cpu-used 3 "$to"
}
export -f one
printf '%s\0' *.webp | xargs -0 -P "${JOBS:-6}" -I{} bash -c 'one "$1"' _ {}
