set -eo pipefail
clang++ -std=c++17 -O3 -ffast-math -mcpu=native film.cpp -o flight
./flight 3264 2216 3 2>progress.log | ffmpeg -hide_banner -loglevel error -y -f rawvideo -pix_fmt rgb24 -s 3264x2040 -framerate 24 -i - -vf "scale=2304:1440:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -threads 5 -preset medium -crf 18 -x264-params "aq-mode=3:aq-strength=0.92:keyint=96" -colorspace bt709 -color_trc bt709 -color_primaries bt709 -movflags +faststart -an final-flight.mp4
python3 music.py
ffmpeg -v warning -n -i final-flight.mp4 -i feathers.wav -c:v copy -c:a aac -b:a 256k -movflags +faststart -metadata title="回翎" -metadata artist="Motion Atlas" "回翎.mp4"
