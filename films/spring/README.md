# 借春 · Borrowed Spring

24 秒，1920 × 1080，24 fps，48 kHz 立体声。每秒制作 12 个独立的三维姿态，每个姿态保持两帧。镜头、布景、运动、灯光和音乐全部由代码在本地生成。

一把钥匙从园丁头顶换到铜花的底座。留意三个动作的声音。钥匙离开时，滴答声慢下来。钥匙转过三个半圈，园丁低下头。后来落进方孔的东西很轻。

[网页播放版](https://liuujiaxing-cmd.github.io/motion-atlas/#spring) 为 1280 × 720。附带工程可重制原始分辨率。

## 重制

在 [source](source) 目录运行。需要 Clang C++17、FFmpeg（含 libx264 和 AAC 编码器）、Python 3、NumPy 和 SciPy。执行 `bash master.sh`。可以用 `PYTHON=/path/to/python3 bash master.sh` 指定解释器。脚本在工程目录生成或覆盖 shoot、shoot.log、picture.mp4、spring.wav 和 借春.mp4。无需外部资源、模型或密钥。

下面的命令可以单独查看三个姿态。宽度须为 64 的倍数，第二个参数指定并行渲染的线程数，之后是秒数。

```sh
clang++ -O3 -ffast-math -std=c++17 -Wno-c++11-narrowing shoot.cpp -o shoot
./shoot 1280 3 5.69 14.73 18.02 | ffmpeg -v error -f rawvideo -pix_fmt rgb24 -s 1280x720 -i - frame-%02d.png
```

| 文件 | 内容 |
|---|---|
| shop.h | 曲面、齿轮、铆钉、材料 |
| tinker.h | 头部和手臂关节、双环钥匙、眼灯 |
| garden.h | 上弦底座、开合的三层花瓣、种子和幼苗 |
| studio.h | 木工台、窗光、镜头位置和焦点 |
| lens.h | 三角形光栅化、材质、阴影和环境遮蔽 |
| develop.h | 景深、辉光、色调曲线、颗粒 |
| shoot.cpp | 并行计算和按帧输出 |
| chamber.py | 簧片、琴弦、齿轮、木质共鸣和房间混响 |
| melody.py | 原创配乐与机械动作的时间表 |

## 观看实验

把第 13.5 秒和第 18.2 秒并排放置。头顶的开口在两个镜头里都能看到。再听一次从 11 秒到 19 秒，试试闭上眼睛是否还能辨认出它停下和醒来的位置。
