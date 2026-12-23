# 白的剖面 · Cross Section of White

一条白线能藏下多少颜色？让光展成一排玻璃薄片，再绕成一只环。声音从 440 Hz 的敲击声开始，分到左右声道，最终回到同一个音高。

24 秒 · 1920 × 800 · 24 fps · 48 kHz 立体声

[网页播放版](https://liuujiaxing-cmd.github.io/motion-atlas/#prism) 为 1344 × 560。工程可重制原始分辨率。

## 观看

| 秒 | 画面与声音 |
|---|---|
| 0–4 | 白线展开，47 片玻璃由中心向两端依次抬起。可以戴耳机听左右两侧如何分离。 |
| 4–9 | 镜头推入玻璃切面，光束穿过板间的暗隙。 |
| 9–13 | 光带弯折，线的两端逐渐相遇。 |
| 13–18 | 84 片玻璃环绕一个不断变形的空心，听敲击速度如何变化。 |
| 18–24 | 两道亮点绕行，音高、光圈和白线先后收拢。 |

## 制作

三维玻璃阵列使用解析平面相交和局部折射方向计算，薄片按中心深度叠合。光带单独从微棱镜阵列投到感光平面，用八个采样波段表现色散。为突出视觉节奏，光源、折射率、颜色权重和辉光都做了艺术化调整。这个工程适用于影像创作，不能用于定量光学测量。

| 文件 | 内容 |
|---|---|
| score.h | 时间、镜头、线阵、环阵和光带 |
| crystal.h | 玻璃坐标系、表面反射与透光着色 |
| glass.h | 微棱镜、折射方向、颜色累积 |
| corona.h | 暗心、光环和弧光 |
| emulsion.h | 辉光和颗粒 |
| negative.cpp | 并发渲染、按时间输出帧 |
| harmonics.py | 振子、玻璃敲击、空气声和空间响应 |
| spectrum.py | 声部编排与声像 |

## 重制

准备 Clang C++17、FFmpeg（含 libx264 及 AAC 编码器）、Python 3、NumPy 和 SciPy。进入 [source](source) 目录，运行 `bash master.sh`。用 `PYTHON=/path/to/python3 bash master.sh` 可以指定解释器。脚本在工程目录中生成或更新 run、film.log、sound.wav、light.mp4 和 白的剖面.mp4。所有素材均由程序在本地生成，无须外部服务。

只看三个时刻可运行以下命令。宽度需为 24 的倍数且至少 480，第二个参数为线程数，之后为秒数。

```sh
clang++ -O3 -ffast-math -std=c++17 -Wno-c++11-narrowing negative.cpp -o run
./run 1440 3 4.2 9.6 19.4 | ffmpeg -v error -f rawvideo -pix_fmt rgb24 -s 1440x600 -i - frame-%02d.png
```

在工程副本中将 glass.h 里 refract 函数的 split 设为零，重制第 9.6 秒。比较两帧中仍会弯折的亮线和消失的彩色边缘。
