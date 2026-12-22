set -eo pipefail
clang++ take.cpp -o take -std=c++17 -O3 -ffast-math -mcpu=native $(pkg-config --cflags --libs cairo)
./take 1440 552 4 24 2> render.log | ffmpeg -hide_banner -loglevel warning -nostdin -y -f rawvideo -pixel_format rgb24 -video_size 1440x2560 -framerate 24 -i pipe:0 -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -threads 5 -preset fast -x264-params "crf=15.7:psy-rd=1.08,0.22:aq-mode=3:aq-strength=0.83:keyint=96" -colorspace bt709 -color_trc bt709 -color_primaries bt709 -movflags +faststart -an night.mp4
