# 第四拍 · The Fourth Beat

一只黑猫从乐队里偷走了第四拍。30 秒，24 fps，1920 × 1080，48 kHz 立体声。

[网页播放版](https://liuujiaxing-cmd.github.io/motion-atlas/#beat) 为 1280 × 720。附带工程可重制上面的原始分辨率。

## 时间

曲速 120 BPM，每拍 12 帧。先听熟 F、降 A、C、F 这四个音。7.5 秒和 9.5 秒，本该落在第四拍的高音消失。猫在第 608 帧把它抢先按回去，整整提前了三连音中的一格。最后一轮才落在正拍上。

| 文件 | 内容 |
|---|---|
| print.h | 颜料、几何形和手绘数字 |
| cat.h | 眼神、耳朵、爪子、四肢和尾巴的姿态 |
| jazz.h | 唱机、四个鼓面、黑猫的特写 |
| chase.h | 琴键上的追逐和铜管即兴段 |
| story.h | 扑接、熄灯、片名手绘字与全片剪辑 |
| take.cpp | 纸纤维、套色偏移、油墨颗粒和按顺序出帧 |
| palette.py | 合成打击乐、拨弦低音、铜管、琴声及空间混响 |
| score.py | 原创曲谱和音效的时间安排 |

## 重制

需要 Clang C++17、Cairo、pkg-config、FFmpeg（含 libx264 和 AAC 编码器）、Python 3、NumPy 和 SciPy。音效、音乐和画面在本地生成，无须下载媒体、字库或其他素材。

在 [source](source) 目录运行 `bash master.sh`。需要指定 Python 时运行 `PYTHON=/path/to/python3 bash master.sh`。脚本会在同一目录创建或更新 take、progress.log、mix.wav、silent.mp4、light.mp4 和 第四拍.mp4。不同平台上的光栅化及音色可能略有差异。

只抽取三个画面可以运行以下命令。最后三个数是从零算起的拍数。

```sh
clang++ -std=c++17 -O3 -ffast-math take.cpp -o take $(pkg-config --cflags --libs cairo)
./take 1280 3 14.75 26.5 58.67 | ffmpeg -v error -f rawvideo -pix_fmt rgb24 -s 1280x720 -i - frame-%02d.png
```
