#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
export LC_ALL=C
"${PYTHON:-python3}" score.py
clang++ -std=c++17 -O3 -ffast-math take.cpp -o take $(pkg-config --cflags --libs cairo)
./take 2304 4 2>progress.log | ffmpeg -nostdin -v error -y -f rawvideo -pix_fmt rgb24 -s 2304x1296 -framerate 24 -i - -vf 'scale=1920:1080:out_color_matrix=bt709:out_range=tv:flags=lanczos,format=yuv420p' -c:v libx264 -threads 5 -preset fast -crf 16 -colorspace bt709 -color_trc bt709 -color_primaries bt709 -movflags +faststart silent.mp4
ffmpeg -hide_banner -v error -y -i silent.mp4 -c:v libx264 -threads 6 -preset medium -crf 21 -tune animation -pix_fmt yuv420p -movflags +faststart light.mp4
ffmpeg -v error -y -i light.mp4 -i mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 256k -ar 48000 -metadata title='第四拍 / The Fourth Beat' -movflags +faststart 第四拍.mp4
ffmpeg -v error -xerror -i 第四拍.mp4 -f null -
