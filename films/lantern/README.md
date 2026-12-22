# 一灯过涧

绢纹先出现，随后是桥面、灯火和行旅。山石的轮廓最后才显出来。人和驮畜在画面里只占很小的位置，足以改变我们对山的判断。

| 时间 | 留意什么 | 实现 |
| --- | --- | --- |
| 00–03 s | 石壁上的线条还像绢上的折痕 | [场景采样](source/weather.h) 保留底纹，分离明暗变化 |
| 03–10 s | 灯在臂下摆动，蹄子跟着桥面高低落下 | [关节绘制](source/actors.h) 与 [桥面路径](source/stage.h) 使用同一套坐标 |
| 10–17 s | 飞鸟穿过两岸之间的空白 | [逐帧合成](source/take.cpp) 分层计算山雾、前景遮挡、灯光和水面 |
| 17–23 s | 提灯人走出画面，蹄声逐渐远去 | [声音合成](source/score.py) 从步态推算触地时间和声像 |

## 素材

山石和林木取自范宽《谿山行旅图》，台北故宫博物院藏。[公版数字图像及出处](https://commons.wikimedia.org/wiki/File:Fan_Kuan_-_Travelers_Among_Mountains_and_Streams_-_Google_Art_Project.jpg) 由 Google Art Project 提供。原作的空间层次和光色经过重组。石桥、行人、驮畜、灯、飞鸟、近景松树和水面由程序绘制，音轨为合成声音。

## 本地渲染

需要 C++17、Clang、Cairo、pkg-config、FFmpeg（含 libx264）、Python 3、NumPy 与 SciPy。以下命令在空的工作副本中运行，渲染脚本会写入当前目录。先准备指定的 2809 × 5633 JPEG。原始图像未打包进仓库。

```sh
cd films/lantern/source
curl -fL 'https://upload.wikimedia.org/wikipedia/commons/c/c2/Fan_Kuan_-_Travelers_Among_Mountains_and_Streams_-_Google_Art_Project.jpg' -o fan-source.jpg
sh raw.sh fan-source.jpg
sh produce.sh
python3 score.py
ffmpeg -i night.mp4 -i score.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart full.mp4
```

渲染输出为 1440 × 2560，24 fps，共 552 帧。在线展厅使用 720 × 1280 播放副本。

若只需要第 11.5 秒的画面，在编译完成并保留 `source.raw` 的情况下运行以下命令。

```sh
./take 1440 0 11.5 | ffmpeg -f rawvideo -pixel_format rgb24 -video_size 1440x2560 -i - -frames:v 1 still.png
```
