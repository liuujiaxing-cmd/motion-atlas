# Motion Atlas · 早期习作

[打开动态展厅](https://liuujiaxing-cmd.github.io/motion-atlas/archive.html)　·　[22 幅重绘手记](REVIEW.md)　·　[JSON 目录](https://liuujiaxing-cmd.github.io/motion-atlas/catalog.json)　·　[单帧示例](https://liuujiaxing-cmd.github.io/motion-atlas/frame.html?id=bioluminescent-flow&t=2.5)　·　[渲染自检](https://liuujiaxing-cmd.github.io/motion-atlas/check.html)

**40 幅代码绘制的动态作品，每幅 8 秒。** 从浪尖的木刻排线到水母触须，从百叶窗下的侧影到二色灯塔。打开一幅，拖动时间轴，看同一笔线怎样随时间改变。

[![九幅场景，含木刻海浪、水母、孔版橙子、日冕、夜蛾、海岸电车、雪渡、黑色电影和水银纽结](overview.jpg)](https://liuujiaxing-cmd.github.io/motion-atlas/archive.html)

**40 animated studies drawn with Canvas 2D.** Explore the [gallery](https://liuujiaxing-cmd.github.io/motion-atlas/archive.html), choose a technique from [catalog.json](catalog.json), or render a precise frame with JavaScript. All 22 first-edition IDs still resolve. The compositions have changed. No model, package install, external font or API key required.

## 先看哪幅

| 系列 | 作品数 | 建议观察 |
| --- | ---: | --- |
| [纸与印刷](https://liuujiaxing-cmd.github.io/motion-atlas/#copperplate) | 6 | 夜蛾的铜版排线怎样随翅膀改变密度 |
| [光与材质](https://liuujiaxing-cmd.github.io/motion-atlas/#bioluminescent-flow) | 6 | 水母收缩后，哪几束触须最后转向 |
| [平面设计](https://liuujiaxing-cmd.github.io/motion-atlas/#op-art) | 6 | 棋盘格怎样在平面上制造两个凸起 |
| [电影场景](https://liuujiaxing-cmd.github.io/motion-atlas/#coastal-rail) | 6 | 电车经过前后，视线怎样在架线和海面之间转换 |
| [仪器与图形](https://liuujiaxing-cmd.github.io/motion-atlas/#isometric-blueprint) | 6 | 轴测楼层分开时，楼梯和墙体如何对齐 |
| [像素艺术](https://liuujiaxing-cmd.github.io/motion-atlas/#onebit-dither-noir) | 10 | 只用两种颜色，如何区分月光、海面和灯塔光束 |

下载源码后双击 `archive.html` 即可离线浏览。搜索支持中英文技法、题材、ID 和十六进制色值。点色条复制颜色，点心形在本地收藏。方向键切换，空格控制播放，F 键进入剧场，Esc 退出。导出支持当前帧 PNG，浏览器支持 MediaRecorder 和 WebM 时也可实时录制。录制长度约 8 秒，实际帧率取决于设备。所有场景均为无声画面。

## 程序调用

1. 从 [catalog.json](catalog.json) 的 `styles` 选取 `id`。目录版本 2 保留第一版字段，新增 `group`、`technique`、`techniqueEn`。作品标题和技法名分开，建议以 ID 存储选择。
2. 打开 `frame.html?id=ink-wash&t=2.5`。等待 `body[data-status="ready"]` 后读取 `canvas#frame`。画布固定为 1280 × 720，不自动播放。错误时会显示 `body[data-status="error"]`。
3. 如果需要一系列图像，在任一项目页面的脚本环境里复用同一个画布。

```js
const canvas = document.createElement('canvas')
canvas.width = 1280
canvas.height = 720
const water = MotionAtlas.list().find(s => s.id === 'bioluminescent-flow')
MotionAtlas.render(canvas, water.id, 2.5)
const png = canvas.toDataURL('image/png')
```

**Programmatic access.** Read `styles[].id` from the catalog. Open `frame.html?id=ID&t=SECONDS` in a browser and wait for `body[data-status="ready"] #frame`. Alternatively load `engine.js`, the six scripts in `plates/` in the order used by [frame.html](frame.html), then `atlas.js`. Call `MotionAtlas.render(canvas, id, time)`. Time is in seconds, from 0 inclusive to 8 exclusive. Rendering resets the target canvas. Invalid IDs and times raise `UNKNOWN_STYLE` and `INVALID_TIME`.

同一环境可按时间重绘。不同平台的字体与抗锯齿会有差异。像素组先以 384 × 216、每秒 12 个时间点绘制，再用最近邻放大。画廊循环播放，个别镜头在首尾有切换。星图、地形、光学均为艺术化演示。调色板只列主色，画面中的文字由对应场景控制。

## 维护

- [engine.js](engine.js) 提供绘图、种子随机数与纹理。[plates](plates) 按系列存放场景。[atlas.js](atlas.js) 处理画布与时间。[gallery.js](gallery.js) 管理浏览、收藏和导出。
- 用 Node.js 在仓库根目录运行 `node catalog.mjs --check` 校验 ID、目录与页面加载顺序。更新后用 `node catalog.mjs > catalog.json` 重新生成目录。
- 在浏览器打开 [check.html](check.html) 检查 40 个场景在两个时刻的差异和重绘一致性、错误输入、掌机四色及灯塔二色。提交前另检查缩略图、首尾衔接和窄屏布局。
