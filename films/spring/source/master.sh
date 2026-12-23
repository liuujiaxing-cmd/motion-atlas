#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
"${PYTHON:-python3}" melody.py
clang++ -O3 -ffast-math -std=c++17 -Wno-c++11-narrowing shoot.cpp -o shoot
./shoot 1920 4 2>shoot.log | ffmpeg -v error -nostdin -y -f rawvideo -pix_fmt rgb24 -s 1920x1080 -framerate 12 -i - -vf 'fps=24,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p' -threads 4 -c:v libx264 -preset fast -crf 17 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart picture.mp4
ffmpeg -v error -nostdin -y -i picture.mp4 -i spring.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 256k -ar 48000 -metadata title='借春 / Borrowed Spring' -movflags +faststart 借春.mp4
ffmpeg -v error -xerror -i 借春.mp4 -f null -
