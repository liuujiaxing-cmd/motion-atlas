# 回翎 · Motion Atlas

22 秒，24 fps，2304 × 1440，立体声。[网页播放版](https://liuujiaxing-cmd.github.io/motion-atlas/#crane) 为 1280 × 800，主工程可渲染上面的原始分辨率。

片中只有一套丹顶鹤骨架。金色身影取自白鹤 168 帧之前的姿态，在两次俯身接近时放缓时间。金影在七秒前的起跳姿态短暂停住，再散成微粒。

## 渲染

进入 [source](source) 目录后运行 `bash master.sh`，需要 C++17、Clang、FFmpeg（含 libx264）、Python 3、NumPy 和 SciPy。脚本在本目录写出新的可执行文件、中间影片与音轨。无须外部图片、模型、录音或密钥。原片在 Apple Silicon 上渲染，不同编译环境的抗锯齿和声音采样可能略有差别。

只看关键帧可以使用以下命令。

```sh
clang++ -std=c++17 -O3 -ffast-math film.cpp -o flight
./flight 1280 1280 3 8.9 12.79 16.4 | ffmpeg -f rawvideo -pix_fmt rgb24 -s 1280x800 -i - frame-%02d.png
```

## 文件

| 文件 | 内容 |
|---|---|
| light.h | 三角形、深度、羽片纹理和着色 |
| crane.h | 躯干、颈、翼与脚趾的姿态，展翅、起跳及落点 |
| view.h | 镜头和画幅 |
| memory.h | 按姿态保留的时间切片、冷暖两次重叠曝光 |
| stage.h | 舞台、辉光、水面、飞沫和金色粒子 |
| film.cpp | 生成缓存，按时间顺序输出各帧 |
| music.py | 合成弦音、玻璃质感的泛音、水声和羽翼声 |

### 观察实验

在单独的副本中跳过 `stage.h` 的 `remember(plate,*this,t)` 和 `shedding()` 两个调用，重新渲染第 8.9、12.79、16.4 秒。观察独自转身和对上一段时间做出回应的差别。
