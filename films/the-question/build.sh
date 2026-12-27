#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
for f in George0 George1 Maya0; do ffmpeg -loglevel error -y -i "$f.mp3" -ar 48000 -ac 1 "$f.wav"; done
python edit.py
ffmpeg -v error -y -i score.wav -af 'atempo=1.05263,apad,atrim=duration=171,afade=in:d=1.2,afade=out:st=167:d=4' bed.wav
ffmpeg -v error -y -i dialogue.wav -i bed.wav -filter_complex "[0]highpass=f=65,acompressor=threshold=0.15:ratio=2.2:attack=10:release=165,volume=1.7,asplit=2[sc][vo];[1]volume=1.3[m];[m][sc]sidechaincompress=threshold=0.035:ratio=2.6:attack=45:release=640[duck];[duck][vo]amix=inputs=2:normalize=0,loudnorm=I=-16:LRA=9:TP=-1.6" -ar 48000 mix.wav
python render.py
python check.py
python cover.py
