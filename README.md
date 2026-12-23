# Motion Atlas

[放映厅 · Watch](https://liuujiaxing-cmd.github.io/motion-atlas/)　·　[精选目录 · Films JSON](films.json)　·　[早期习作 · Archive](ARCHIVE.md)

一部短片研究一个关于时间的视觉问题。每部作品都附有可播放的影片、观察线索和实现它的代码。

## 005　[白的剖面](https://liuujiaxing-cmd.github.io/motion-atlas/#prism)　Cross Section of White

[![展开的玻璃阵列折出从冷到暖的光](films/prism/poster.jpg)](https://liuujiaxing-cmd.github.io/motion-atlas/#prism)

**能听见颜色散开吗？** 一条白线展开为 47 片玻璃。声音从 440 Hz 出发，向左右分离，最终回到同一个音高。

[观看 MP4](https://liuujiaxing-cmd.github.io/motion-atlas/films/prism/prism.mp4)　·　[制作笔记与源码](films/prism)　·　24 秒，有声，无对白

One line of white, one pitch at 440 Hz. A glass array unfolds as the tones separate across the stereo field, then converge again.

## 004　[借春](https://liuujiaxing-cmd.github.io/motion-atlas/#spring)　Borrowed Spring

[![黄铜钥匙还在园丁头顶，铜花垂着头](films/spring/poster.jpg)](https://liuujiaxing-cmd.github.io/motion-atlas/#spring)

**一个小动作，怎样让人看出它付出的代价？** 铁皮园丁给铜花上弦时，用的是自己的钥匙。听最后一声滴答，再看它头顶留下的方孔。

[观看 MP4](https://liuujiaxing-cmd.github.io/motion-atlas/films/spring/spring.mp4)　·　[制作笔记与源码](films/spring)　·　24 秒，有声，无对白

A tin gardener winds a brass flower with its own key. Watch the empty socket after the ticking stops. The miniature is animated in 3D, holding each pose for two frames.

## 003　[第四拍](https://liuujiaxing-cmd.github.io/motion-atlas/#beat)　The Fourth Beat

[![黑猫跃过琴键，扑向一枚红色的四](films/beat/poster.jpg)](https://liuujiaxing-cmd.github.io/motion-atlas/#beat)

**能听见一段空白吗？** 跟着鼓点数到四。黑猫把最后一拍偷走，又抢在拍子落下之前还了回来。

[观看 MP4](https://liuujiaxing-cmd.github.io/motion-atlas/films/beat/beat.mp4)　·　[制作笔记与源码](films/beat)　·　30 秒，有声，无对白

A black cat steals the fourth beat. On its return the cat comes in four frames early, one triplet subdivision at 120 BPM.

## 002　[回翎](https://liuujiaxing-cmd.github.io/motion-atlas/#crane)　The Returning Wing

[![空中的白鹤与它走过的弧线](films/crane/poster.jpg)](https://liuujiaxing-cmd.github.io/motion-atlas/#crane)

**一只鹤能跳一支双人舞吗？** 第一次看翼尖，第二次看两只鹤俯身时的距离。金色身影沿用了白鹤七秒前的动作。

[观看 MP4](https://liuujiaxing-cmd.github.io/motion-atlas/films/crane/crane.mp4)　·　[制作笔记与源码](films/crane)　·　22 秒，有声，无对白

A crane dances with its own past. Its first turn leaves a trail of blue wings. On landing, the bird meets a golden echo of its earlier self.

## 001　[一灯过涧](https://liuujiaxing-cmd.github.io/motion-atlas/#lantern)　A Lantern over the Ravine

<a href="https://liuujiaxing-cmd.github.io/motion-atlas/#lantern"><img alt="提灯人牵着驮畜走过山脚的一座桥" width="295" src="films/lantern/poster.jpg"></a>

**一座山在什么时候变大？** 镜头始终没动。留意你第一次看见灯火的那一刻，再沿着山壁上的细线去找瀑布。

[观看 MP4](https://liuujiaxing-cmd.github.io/motion-atlas/films/lantern/lantern.mp4)　·　[制作笔记与源码](films/lantern)　·　23 秒，有声，无对白

A lantern draws the eye to a crossing. Look back at the texture above it. A mountain has come into focus. The camera never moves. The landscape uses a [scan of Fan Kuan’s *Travelers Among Mountains and Streams*](https://commons.wikimedia.org/wiki/File:Fan_Kuan_-_Travelers_Among_Mountains_and_Streams_-_Google_Art_Project.jpg), National Palace Museum, Taipei.

## 程序调用

[films.json](https://liuujiaxing-cmd.github.io/motion-atlas/films.json) 只列正式入选的影片。时间单位为秒，路径相对于目录中的 `baseUrl`。The film manifest includes media paths, chapters, source code and attribution.

```js
const url = "https://liuujiaxing-cmd.github.io/motion-atlas/films.json"
const { baseUrl, films } = await (await fetch(url)).json()
const film = films.find(item => item.id === "lantern")
console.log(new URL(film.file, baseUrl).href, film.chapters)
```

## 早期习作

[旧版展厅](https://liuujiaxing-cmd.github.io/motion-atlas/archive.html) 和 [40 幅习作的目录与渲染说明](ARCHIVE.md) 单独保留。原有 ID、收藏、[catalog.json](catalog.json)、`MotionAtlas.render` 和 [单帧接口](https://liuujiaxing-cmd.github.io/motion-atlas/frame.html?id=ink-wash&t=2.5) 继续使用。
