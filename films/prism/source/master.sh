#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
"${PYTHON:-python3}" spectrum.py
clang++ -O3 -ffast-math -std=c++17 -Wno-c++11-narrowing negative.cpp -o run
./run 2304 5 2>film.log | ffmpeg -v error -nostdin -y -f rawvideo -pix_fmt rgb24 -s 2304x960 -framerate 24 -i - -vf 'scale=1920:800:out_color_matrix=bt709:out_range=tv:flags=lanczos,format=yuv420p' -threads 4 -c:v libx264 -preset fast -crf 16 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart light.mp4
ffmpeg -nostdin -v error -y -i light.mp4 -i sound.wav -map 0:v -map 1:a -c:v copy -c:a aac -ar 48000 -b:a 256k -movflags +faststart -metadata title='白的剖面 / Cross Section of White' 白的剖面.mp4
ffmpeg -v error -xerror -i 白的剖面.mp4 -f null -
