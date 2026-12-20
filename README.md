<img src="release/steam/art/header.png" alt="火星计划 · Project Mars" width="920">

# 火星计划 · Project Mars

第一人称撤离与增量建造游戏。第一班火箭只能坐一人，你要借助实地回收、火星勘探、轨道作业、生产自动化和救援把 82 亿人送达火星。版本 1.4.1。

[**在线试玩**](https://xiaoxiaodelaozi.github.io/project-mars-port07/play.html?v=073d3670c36c)　[**Windows 便携版**](https://github.com/xiaoxiaodelaozi/project-mars/releases/download/v1.4.1/Project-Mars-Portable-x64.zip)　[**实机预告片**](https://github.com/xiaoxiaodelaozi/project-mars/releases/download/v1.4.1/Project-Mars-share-zh-CN.mp4)　[**全部下载**](https://github.com/xiaoxiaodelaozi/project-mars/releases)

[English](docs/EN.md) · 简体中文 / 繁體中文 / English / 日本語

## 从七号发射台出发

在首航选择自由撤离，按 H 找目标，按住 W 走近，按 E 操作。手机横握后跟随高亮按钮。第一位乘客抵达火星后，可以驾驶勘探车采矿，锻造发动机喷口，提高运力。中途还会接到地球救援和轨道站维修呼叫。

| 首航 | 采矿 | 营救 |
| --- | --- | --- |
| ![火箭点火](release/steam/media/screenshots/01-ignition.jpg) | ![开采火星矿脉](release/steam/media/screenshots/04-mine.jpg) | ![营救幸存者](release/steam/media/screenshots/07-shelter.jpg) |

- [源码与素材索引](docs/素材索引.md) · [完整源码 ZIP](https://github.com/xiaoxiaodelaozi/project-mars/releases/download/v1.4.1/Project-Mars-source.zip)
- [试玩网页版](https://xiaoxiaodelaozi.github.io/project-mars-port07/play.html?v=073d3670c36c) · [旧直达入口](https://xiaoxiaodelaozi.github.io/project-mars-port07/?v=7646d1b4809b)
- [第一班怎么飞、按键及存档](release/试玩与上架说明.md)
- [设计与测试记录](docs/设计与测试.md)
- [素材及第三方许可](THIRD-PARTY.md)
- [Steam 提交准备](release/steam/上架操作.md)
- [英语、日语与繁中宣传片](release/localized/使用说明.md)

## 构建

在 Windows x64、Node.js 22.14 和 Python 3.12 上测试。请在 D 盘或 E 盘的项目根目录打开独立 PowerShell 窗口。先执行下方环境脚本，把项目临时文件、Python 缓存、npm 下载、浏览器配置和模型缓存留在项目的 `output/work`，对当前进程及其子进程有效。使用已安装的外部工具时，可以从原位置读取程序。使用已有非 C 盘的 Chromium 时，可设置 `MARS_CHROME` 指向其 exe，跳过浏览器下载。

```powershell
. .\scripts\ProjectDrive.ps1
npm ci
npm run build
npm test
npx playwright install chromium
npm run check
npm start
```

使用上面的命令在本机缓存完整依赖后，可以将 `npm ci` 改为 `npm ci --offline --no-audit --no-fund` 离线重装。源码包保留版本与校验值，不携带全局工具和缓存。换到新电脑首次安装仍需获取依赖。

默认本地地址为 [直达游戏](http://127.0.0.1:4173/)，也可以选择 [带进度的入口](http://127.0.0.1:4173/play.html)。网页运行不依赖 Node.js、在线推理、CDN 或外部字体。发布包由构建过程写入 `release/Project-Mars-web.zip`。网页压缩包中的 `play.html` 与 `lite.html` 是同一份加载页，提供进度显示、错误重试和缓存校验。已有手机链接保留原网址，两个入口共用 `index.html`、站点缓存和存档。请在网站上把三个 HTML 放在同级目录。用本地文件协议直接打开时请选择 `index.html`。项目根目录与 Windows 包内仍保留可独立运行的 `lite.html` 完整副本。支持使用 `?lang=zh-CN`、`?lang=zh-TW`、`?lang=en`、`?lang=ja` 选择语言。不同域名之间通过存档导入和导出转移进度。

## 模块导航

| 位置 | 用途 |
| --- | --- |
| src/launch.html、scripts/launch-test.mjs | 小型网页入口、进度、重试、完整性及离线缓存测试 |
| src/main.js、src/guidance.js、src/touch.js | 交互、当前步骤、键盘和多点触控 |
| src/sim.js、src/campaign.js、src/ops.js | 资源、乘客总量、实地回收、地区工程和成长 |
| src/field.js、src/mining.js、src/colony.js | 勘探、采矿、锻造与定居点 |
| src/response.js、src/ascent.js、src/descent.js、src/orbital.js | 营救、发射、着陆和轨道建设 |
| src/world.js、src/materials.js、src/crew.js | WebGL 场景、材质和角色 |
| src/frame-budget.js、src/recover-renderer.js | 动态分辨率、WebGL 异常后的恢复 |
| locales、scripts/translation.mjs | 四语字典和构建时本地化检查 |
| desktop | Windows 宿主、存档、备份和便携版独立目录 |
| scripts/film.mjs、scripts/voice.json | 实机镜头清单和入选的中文配音 |
| scripts/film-lines.json、scripts/film-locales.mjs | 多语言字幕、标题、时序和字幕宽度检查 |
| output/dubbing/takes | 宣传片已选用的 21 段预制对白及元数据，已随仓库提供 |

## 网站与本地回归

可以把网页 ZIP 解压到任意静态站点根目录。若使用本项目的定向发布脚本，请另建网页仓库并将 `MARS_PAGES_REPO` 设为你管理的 `owner/name`。脚本仅发布三份网页，运行游戏不需要 GitHub 登录。


```powershell
node scripts/launch-test.mjs
node scripts/guide-test.mjs
node scripts/guide-test.mjs --touch --portrait
node scripts/languages-test.mjs
node scripts/input-test.mjs
node scripts/input-test.mjs --touch --transfer
node scripts/input-test.mjs --transfer
node scripts/mobile-finale.mjs --portrait
node scripts/mobile-finale.mjs --canvas
node scripts/campaign-sim.mjs
node scripts/parity-test.mjs
$env:RUN_TAG = 'keyboard-qa'
node scripts/full-run.mjs
$env:RUN_TAG = 'touch-qa'
node scripts/full-run.mjs --touch
```

网站部署后，可在设置环境变量 `MARS_URL` 为实际 `play.html` 或 `lite.html` 网址后执行 `node scripts/launch-live.mjs`，检查加载、重开和手机操作。浏览器测试用 Playwright。若仅做兼容性检查，可将 `MARS_SOFTWARE_QA` 设为 `1` 来选择软件渲染。评测显卡与录制宣传片时请使用正常硬件渲染。设置 `MARS_CHROME` 可指定自己的 Chromium 可执行文件。画面对照、宣传片和发布检查还需要命令行中可用的 `ffmpeg` 与 `ffprobe`。全流程脚本使用虚拟时钟和普通操作进入游戏，耗时与测试设备有关。每轮用独立的 `RUN_TAG` 保存测试结果。正常存档不会被测试覆盖。

## Windows、Steam 与实机宣传片

用 Windows 的 `tar.exe`、`curl.exe` 构建。下列命令会先渲染商店图片和图标，再获取并核验固定版本的 Electron 运行时。

```powershell
node scripts/store-art.mjs
node scripts/pass.mjs
node scripts/icon.mjs
node scripts/runtime.mjs
npm run desktop
node scripts/desktop-test.mjs
py -3.12 scripts/release.py portable
node scripts/portable-test.mjs
```

便携版解压到 C 盘以外的可写本地目录。保存与导出、会话、日志及游戏缓存位于程序旁的 `ProjectMarsData`。发布脚本按明确的清单打包，只加入程序文件。常规 Windows 版保留系统用户目录，与便携版档案相互独立。测试脚本只打开新解压的副本。构建目录与便携版均只约束可由本项目指定的路径，第三方工具、浏览器、系统和驱动程序有各自的存储设置。

`scripts/runtime.mjs` 会核对运行时压缩包的 SHA-256。网络不稳定时可将对应版本的官方文件放到 `output/runtime/electron-win64.zip`，再执行校验。Windows 本体和网站无需安装 Python 或音频模型。

宣传片录制使用实际游戏程序和分段存档。若要重剪，先准备含 libass 的 FFmpeg、Microsoft YaHei 和可用的 WebGL 2。重录会生成 2,820 帧和用于剪辑的音频，需要预留数 GB 空间。下列步骤可直接复用已选配音。

```powershell
py -3.12 -m venv output/dubbing/cpu
$py = "output/dubbing/cpu/Scripts/python.exe"
& $py -m pip install numpy scipy soundfile
$env:MARS_FILM_LANG = 'zh-CN'
node scripts/film.mjs --video
node scripts/score.mjs
node scripts/video.mjs
node scripts/share-film.mjs
node scripts/short-film.mjs
& $py scripts/release.py kit source sums
```

另外三版共用中文成片的混音与剪辑时刻。准备好上面的中文镜头及音轨后，在有 Segoe UI、Yu Gothic 和 Microsoft JhengHei 的环境执行以下命令。每一版都要重新录制对应语言的游戏，注意预留磁盘空间。若更改了游戏源文件或时间线，请先重新录制中文主片。

```powershell
try {
    foreach ($language in @('en', 'ja', 'zh-TW')) {
        $env:MARS_FILM_LANG = $language
        node scripts/film.mjs --video
        if ($LASTEXITCODE) { throw 'Recording failed' }
        node scripts/video.mjs
        if ($LASTEXITCODE) { throw 'Video encoding failed' }
    }
} finally {
    $env:MARS_FILM_LANG = 'zh-CN'
}
& $py scripts/release.py localized sums
```

配音不需要反复生成。需要换词时，在独立的 Python 3.12 环境安装与本机相符的 PyTorch 2.9.1、torchaudio 2.9.1、qwen-tts 0.1.1 和 numpy 2.3.5。运行 `scripts/fetch-voice.py` 拉取并校验公开模型，随后通过 `scripts/speak.py --device cpu --redo 片段ID` 生成指定片段。修改 `scripts/voice.json` 后要复听并重调字幕和停顿。模型和环境不随发行包分发。影片的工具、画面和配音说明见 [配音与素材](release/steam/配音与素材.md)。

`scripts/release.py` 用于此版本的交付验收，会核对当前清单、画幅、时长、字幕和压缩包中的实际文件。增删正式内容或修改剪辑时同步更新相关断言。它不会登录 Steam、选择分支或上传游戏。源码托管与在线试玩使用两个独立仓库。第三方归属见 [THIRD-PARTY.md](THIRD-PARTY.md)，公开下载未附带额外的游戏商业再发行授权。
