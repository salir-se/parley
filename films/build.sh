#!/usr/bin/env bash
# Makes our films again from the files in this folder. Needs uv, ffmpeg and Chromium.
#   CHROMIUM_PATH=… films/build.sh the-question
#   CHROMIUM_PATH=… films/build.sh short-films
# The films end up in films/out/<name>/, which Git leaves alone.
set -euo pipefail
cd "$(dirname "$0")"

name=${1:-}
case "$name" in
  the-question | short-films) ;;
  *) echo 'Usage: CHROMIUM_PATH=… films/build.sh the-question|short-films' >&2; exit 1 ;;
esac
export CHROME=${CHROMIUM_PATH:?Set CHROMIUM_PATH to a Chromium program}

# The film scripts expect everything they use in one folder.
out="out/$name"
rm -rf "$out"
mkdir -p "$out"
cp shared/* "$name"/* "$out"
# The music is stored as FLAC: the same sound in a third of the space.
for music in "$out"/*.flac; do
  ffmpeg -v error -y -i "$music" "${music%.flac}.wav"
  rm "$music"
done

uv run --no-project --python 3.13 --with numpy==2.4.2 --with playwright==1.58.0 bash "$out/build.sh"
echo "Done: films/$out"
