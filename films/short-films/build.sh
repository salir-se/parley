#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
python assemble.py
python cuts.py
name() { for kind in mp4 srt; do mv "$1.$kind" "$2.$kind"; done; }
name two Parley-02-What-Would-You-Say
name three Parley-03-Lets-Play-a-Little-Game
name four Parley-04-Too-Expensive
