#!/usr/bin/env bash
# Makes the AVIF twin of every WebP picture in src/web/assets/. Browsers without AVIF keep using the WebP.
# Run it after adding or changing a picture. Needs ffmpeg with libaom.
set -euo pipefail
cd "$(dirname "$0")/../../src/web/assets"

make_avif() {
  local webp=$1
  local avif="${webp%.webp}.avif"
  if [ "$avif" -nt "$webp" ]; then return; fi
  # Colours are tagged in full, so every browser shows the same ones.
  ffmpeg -v error -y -i "$webp" -vf scale=out_color_matrix=bt709:out_range=pc -pix_fmt yuv420p \
    -color_range pc -colorspace bt709 -color_primaries bt709 -color_trc iec61966-2-1 \
    -c:v libaom-av1 -still-picture 1 -crf 36 -b:v 0 -cpu-used 3 "$avif"
}
export -f make_avif

printf '%s\0' *.webp | xargs -0 -P "${JOBS:-6}" -I{} bash -c 'make_avif "$1"' _ {}
