ffmpeg -hide_banner -loglevel error -y -i "$1" -f rawvideo -pix_fmt rgb24 "source.raw"
