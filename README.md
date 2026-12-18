# 唱唱反调《理性爱国》

一期约 9 分 47 秒的视频，完全用 HTML / CSS / JavaScript 做成：画面是网页，
音效全部用 Web Audio 实时合成，旁白是神经网络合成语音。

成片：`render/out/唱唱反调-理性爱国.mp4`（1920×1080，30fps，H.264 + AAC）

## 直接观看

用浏览器打开 `index.html`（本地双击即可，不需要服务器），点击画面开始播放。

- 空格 播放/暂停 · ← → 快退/快进 5 秒 · S 字幕开关 · F 全屏
- 网址加 `?t=120` 从第 120 秒开始，加 `?nosubs` 关闭字幕
- 右下角「导出音轨」可以单独导出整条 WAV 音轨

## 目录

| 路径 | 内容 |
| --- | --- |
| `script/lines.json` | 旁白稿：每句台词的编号、音色、文字 |
| `js/story.js` | 剪辑表：每个镜头用哪个场景、哪几句旁白、音效落点 |
| `js/kit.js` | 共用工具：摆放与入场动画、镜头推拉、截图卡片、评论区、手绘圈、弹幕，以及代码绘制的小人（`K.fig`）、茧（`K.cocoon`）和天平（`K.balance`） |
| `js/cuts1.js` – `cuts3.js` | 各个镜头的画面：用图形和动画讲事，旁白只在字幕里出现 |
| `js/audio.js` | 全部音效的合成；`MUSIC_ENABLED` 控制是否加背景配乐（当前关闭） |
| `js/timeline.js` / `player.js` | 时间轴、字幕切分、播放器与导出接口 |
| `css/style.css` | 全片的字体、配色、字幕样式 |
| `generated/` | 合成好的旁白（mp3 + 逐字时间戳），`voice.js` 是打包进网页的版本 |
| `media/` | 字体子集和图片（来源与授权见 `CREDITS.md`） |

## 重新生成

需要 Python 3.9+、Node 18+、Google Chrome。

```sh
python3 -m venv tools/.venv
tools/.venv/bin/pip install edge-tts fonttools brotli imageio-ffmpeg

# 改了台词之后：只会重新合成改动过的句子
tools/.venv/bin/python tools/tts.py

# 画面里用到了新的汉字之后：重新裁剪字体（源字体文件列表见脚本开头）
tools/.venv/bin/python tools/subset_fonts.py /path/to/source/fonts

# 渲染
cd render && npm install && cd ..
node render/render.mjs --check          # 每个镜头出一张图，快速检查
node render/render.mjs --stills 3,42.5  # 指定秒数出 PNG
node render/render.mjs --from 60 --to 90  # 渲染一小段预览
caffeinate -i node render/render.mjs    # 渲染完整成片（约 15 分钟；caffeinate 防止 Mac 中途休眠）
```

成片按 10 秒一段渲染，每个进程用自己的浏览器；中途崩溃或被打断时，再运行同一条命令会从 `render/out/chunks/` 里已完成的段落接着渲染。

茧只按比例整体缩放（长宽比固定 1.62），不会被拉伸变形。

画面和声音都只由时间决定（随机数都用固定种子，没有实时状态），所以浏览器里看到的和导出的成片逐帧一致。
