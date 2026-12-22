# Motion Atlas · 22 种代码动效

[在线试用 · Live demo](https://liuujiaxing-cmd.github.io/motion-atlas/)　·　[风格目录 JSON](https://liuujiaxing-cmd.github.io/motion-atlas/catalog.json)　·　[单帧示例](https://liuujiaxing-cmd.github.io/motion-atlas/frame.html?id=wuxia-pixel-ink&t=2.5)　·　[自检](https://liuujiaxing-cmd.github.io/motion-atlas/check.html)

为一段讲解找画面时，可以先比较构图和运动方式，再选颜色与时间点。这里有 12 种平面与电影风格、10 种像素风格。所有画面都由 Canvas 2D 绘制，无需下载模型、视频或字体。

**22 Canvas sketches, one frame interface.** Open `index.html` in a browser or choose a style from [catalog.json](catalog.json) and render a frame at a specific time. No API key or package installation required.

![Six frames at 2.5 seconds showing kinetic type, an ink landscape, an astronomical chart, an isometric city, a flow field and a sunset](overview.jpg)

## 直接看

下载并解压仓库，双击 `index.html`。点卡片进入剧场，拖动时间轴查看构图。方向键切换风格，空格暂停，Esc 返回。支持 MediaRecorder 和 WebM 的浏览器还可以实时录制 8 秒样片。

| 想表现的内容 | 可从这几个 ID 开始 |
| --- | --- |
| 数字、观点、结构 | `swiss-kinetic` · `isometric-blueprint` |
| 天文或复杂运动 | `celestial-brass` · `bioluminescent-flow` |
| 雨夜、城市、山水 | `cyberpunk-pixel-rain` · `iso-pixel-city` · `wuxia-pixel-ink` |

## 程序怎么调用

1. 读取 [catalog.json](catalog.json) 的 `styles`，根据中英文名称、用途、动效和配色选择 `id`。
2. 在浏览器打开 `frame.html?id=wuxia-pixel-ink&t=2.5`。当 `body[data-status="ready"]` 出现，读取或截取 `canvas#frame`。页面固定输出 1280 × 720 的单帧，没有自动播放。
3. 在页面上下文中也可以这样绘制。第二个参数是风格 ID，第三个参数是秒数，范围是 [0, 8)。

```js
const canvas = document.createElement('canvas')
canvas.width = 1280
canvas.height = 720
MotionAtlas.render(canvas, 'cozy-pixel-sunset', 3.25)
const png = canvas.toDataURL('image/png')
```

`MotionAtlas.list()` 返回目录副本。传入未知 ID 或越界时间会抛出 `UNKNOWN_STYLE` 或 `INVALID_TIME`。单帧页遇到错误将设置 `body[data-status="error"]`。每次绘制会重置目标画布，推荐 16:9。字体、颜色和光栅化会随浏览器及平台变化。

## 修改与检查

画面在四个 `styles_part*.js` 文件里。[atlas.js](atlas.js) 负责按 ID 绘制，网页和程序共用同一组绘制函数。标题与场景内容写在各自的函数里。示例演示视觉风格，未包含通用字幕替换或 MP4 编码。

用 Node.js 24 检查名称、ID、配色和目录同步。

```sh
node catalog.mjs --check
```

更新风格后可用 `node catalog.mjs > catalog.json` 重新生成目录。在浏览器打开 [check.html](check.html)，可检查同一风格在两个时间点是否变化，以及跳回原时间后能否得到相同像素。
