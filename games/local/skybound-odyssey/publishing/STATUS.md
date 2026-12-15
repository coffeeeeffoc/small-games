# 无界滑行 · 上架资料

- 游戏 ID 为 `skybound-odyssey`，名称为《无界滑行》。更新于 2026-12-15。
- 本地工作区 H5 1.0.0，规则 v2，尚未提交。实测构建 SHA-256 为 `d2e2b6cf9d07c72657768c2dfcb0c6fb5ff0c85da95f6f1c8fbdc7b92016db48`，见[逐文件指纹](../docs/qa/runtime-sha256.json)。
- 目标是横屏手机 Web／H5 的基础资料。当前仅整理素材，未上传、未提审、未上线。
- 基本闭环已成立。首页开始滑行，转向、控速、追星、躲避，穿过十境结算，可重试或换线。另有三条挑战的失败、同线重试、通关解锁和无尽模式。见[本地验证](../docs/qa/verification.md)、[浏览器结果](../docs/qa/report.json)及[安卓模拟器结果](../docs/qa/android.json)。
- 正式提交前仍需按实际渠道入口复核素材条件、授权和签署文件，并在目标手机上实测体感、耗电、持续帧率和系统安全区。

## 八类资料

以下文件均对应上述构建，2026-12-15 核验。字节数、尺寸、SHA-256、截图帧号、音视频参数和剪辑位置见[文件检查](media-validation.json)，视频播放情况见[完整播放](playback-validation.json)。

| 类别 | 状态 | 文件与规格 | 核验 |
| --- | --- | --- | --- |
| 游戏简介 | 已提供 | [简介](copy/introduction.md) | UTF-8 文本，核对十境顺序、体感、触控、挑战和观赏接手 |
| 一句话推荐语 | 已提供 | [推荐语](copy/tagline.md) | 核对雪山、巨鹰、浪尖和星海均可在游戏里看到 |
| 开发者的话 | 已提供 | [开发者的话](copy/developer-note.md) | 核对展翼、握姿、调速与首局容错 |
| 图标 | 已提供 | [狐耳信使](icon/courier-1024.png)，1024×1024 PNG，RGB 不透明 | 打开原图及缩略图。彩色满底、直角，未加字、水印或渠道标志 |
| 宣传图 | 已提供 | [山巅云海](promo/images/skybound-1920x1080.jpg)，1920×1080 横版 JPG，871,311 字节 | 检查标题、角色、围巾、滑板和尾迹。无游戏图标和附加标语 |
| 宣传视频 | 已提供 | [穿越十境](promo/videos/skybound-1920x1080.mp4)，1920×1080，40.4 秒，69,768,651 字节 | 观赏镜头取材，20 段镜头按节拍剪辑，片尾标题淡入。MP4、H.264、60 帧/秒、AAC 双声道。全程解码播放并按镜头复查 |
| 游戏内截图 | 已提供 | [雪岭起滑](gameplay/screenshots/01-snow-1920x1080.jpg)至[近地轨道](gameplay/screenshots/10-orbit-1920x1080.jpg)，共 10 张 1920×1080 JPG，见下表 | 打开十张图片，核对各自与浏览器原始捕获帧散列一致。全幅运行画面、比例一致，最大 1,027,921 字节 |
| 游戏内视频 | 已提供 | [一局穿越](gameplay/videos/tilt-journey-1920x1080.mp4)，1920×1080，93.617 秒，89,038,522 字节 | Chromium 触屏环境，模拟姿态输入，第一帧就开始滑行，持续约 91 秒到结算。MP4、H.264、60 帧/秒、AAC 双声道。全程解码播放并核对起点、转弯、落点和结算 |

## 十境与录像时间点

下表的时间点对应连续操作录像，精确到 0.1 秒。

| 场景 | 录像时间 | 米数 | 画面 |
| --- | ---: | ---: | --- |
| [雪岭晨曦](gameplay/screenshots/01-snow-1920x1080.jpg) | 00:01.3 | 41 | 滑过雪林与石桥 |
| [万年之枝](gameplay/screenshots/02-bough-1920x1080.jpg) | 00:11.8 | 437 | 踏上红枫间的树枝 |
| [悬瀑千重](gameplay/screenshots/03-falls-1920x1080.jpg) | 00:23.4 | 846 | 展翼穿越水帘和拱桥 |
| [风暴之眼](gameplay/screenshots/04-cloud-1920x1080.jpg) | 00:31.4 | 1,139 | 收翼滑上巨鹰背部 |
| [原野来信](gameplay/screenshots/05-meadow-1920x1080.jpg) | 00:41.4 | 1,522 | 和老虎并肩，远处可见恐龙 |
| [日落列车](gameplay/screenshots/06-rail-1920x1080.jpg) | 00:49.0 | 1,787 | 沿铁轨与蒸汽列车擦肩 |
| [霓虹天际](gameplay/screenshots/07-city-1920x1080.jpg) | 00:59.7 | 2,194 | 踏上高架车队的车顶 |
| [潮汐之巅](gameplay/screenshots/08-tide-1920x1080.jpg) | 01:08.9 | 2,527 | 鲸鱼跃出海面，沿浪壁转弯 |
| [熔心裂谷](gameplay/screenshots/09-rift-1920x1080.jpg) | 01:18.1 | 2,861 | 越过熔岩和地裂 |
| [星海彼岸](gameplay/screenshots/10-orbit-1920x1080.jpg) | 01:27.3 | 3,211 | 越过大气层，飞向空间站 |

## 核对记录

- [交互与视觉证据](../docs/qa/verification.md)与这套素材分开。视频与十张截图都使用 Windows 桌面 Chromium 140.0.7339.186、WebGL 2、横屏 1920×1080 和种子 1049。实际运行 H5，关掉开发入口。连续游玩录像按 60 Hz 提交模拟的手机方向事件，用固定帧时间捕获浏览器合成画面。录制时沿用普通玩家的碰撞、计分、路线与过关规则。途中收集 230 颗星，3,360 米后出现「飞越星海」。它没有测量手机硬件的帧率。
- 宣传片使用另一趟「观赏」的镜头，去掉边角淡色暂停入口，先以海浪、熔岩、鹰翼、星门引出滑行，再从雪岭重走旅程。从不同时间点取景剪辑，片尾融入宣传画。两份视频的声音都来自游戏的 Web Audio 合成。连续版按游玩时间渲染音符、风和反馈音，短片另编节拍与转场。FFmpeg 对音轨做恒定增益和片尾淡出，并完成成片编码。
- 使用 FFprobe 检查容器、视频轨道、音轨、分辨率、帧数和时长。FFmpeg 完整解码，检查黑屏、片尾前冻结、响度与峰值。Chrome 159.0.8154.58 以原速离线从头播放到结束，无快进和媒体错误。连续版共 5,617 帧，宣传片共 2,424 帧，浏览器两次均报告 0 丢帧。综合响度分别为 −17.6 和 −17.5 LUFS，真峰值分别为 −2.5 和 −2.4 dBTP。另按全程和短片分镜抽帧检查，并试听音轨。
- 图像来源和加工见[美术提示词](../docs/design/prompts.md)。远景、图标、宣传画和界面美术为本轮生成，近景角色与地形为本地三维绘制。Three.js 许可随包携带。未引入第三方游戏画面、配乐或名人形象。尚未经发行主体确认权属或签署渠道材料。
- 原版图像、录像和记录保留在历史提交 `a59d148e3abfc4f1b5566eb1322c56ce5fdca40e`。本轮八类文件均更新，无本地材料缺项。
- 2026-12-15 按[仓库规格快照](../../../../docs/game-publishing.md)核对 2026-10-26 至 27 的 TapTap 参考条件。只有横屏录像，未触发竖版录屏的附加方形宣传图条件。未登录实际提审页，未验证微信原生、TapTap 宿主、真机录屏或平台审核。

## 复现素材

本游戏目录内运行。需要工作区依赖、带 WebGL 2 的 Playwright Chromium、支持 libx264 的 FFmpeg、FFprobe 和可播放 H.264 的 Chrome。

```powershell
pnpm build:portable
node tests/portable.mjs --evidence
node tests/browser.mjs --evidence
node tests/shell.mjs --evidence
node scripts/capture.mjs tilt
node scripts/capture.mjs tour
node scripts/export-media.mjs tilt
node scripts/export-media.mjs tour
node scripts/verify-media.mjs --evidence
node scripts/playback.mjs --masters --evidence
```

如需在手机上播放未剪辑的观赏版，可在保留观赏帧和音频时再运行 `node scripts/export-media.mjs mobile`、`node scripts/verify-media.mjs --mobile` 和 `node scripts/playback.mjs --mobile`。这份本地 MP4 沿用 1080p、60 帧/秒，降低码率以减小传输体积。另存于 `outputs/tour-mobile-1080p60.mp4`。

重录后须按[复验说明](../docs/qa/verification.md)核对开发者模式，重新检查每张图片和两条视频。逐帧图像和 PCM 可通过上述脚本重新生成。两条高码率本地母版保留在忽略目录 `outputs/`，上表链接均为持久资料。仅复核归档文件可执行 `pnpm verify:media` 和 `pnpm test:playback`。
