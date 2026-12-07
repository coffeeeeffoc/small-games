# 克朗棋上架资料

- 游戏 ID 为 `carrom-club`，更新于 2026-12-06。素材取自本次未提交的 Creator 改版。录制批次的主场景脚本为 `assets/main/index.59358.js`，SHA-256 为 `5e04c098b7fe86a86b4cc120de98d1e94e7b608b6bf4c429f42ffa94bebb46c1`。
- 目标为 TapTap H5 与微信小游戏。此批媒体使用真实 Creator Web Mobile 产物和桌面 Chromium 触屏模拟。
- 通过真实触屏输入在首关摆位、瞄准，一杆进袋后出现三星结算，再返回会所。三个浏览器身份通过大厅成为好友并完成三人房的一杆同步。[运行记录](../docs/design/creator-validation/README.md)
- 当前阶段为本地素材已制作。本次没有平台上传、送审或上线。渠道提审前需按实际账号后台复查规格，并单独核验微信真机、联网域名和广告位。

| 资料 | 状态 | 实际文件与核验 |
| --- | --- | --- |
| 游戏简介 | 已提供 | [简介](copy/introduction.md)，核对实际操作、家庭局和装扮用途 |
| 一句话推荐语 | 已提供 | [推荐语](copy/tagline.md)，描述回拉进袋 |
| 开发者的话 | 已提供 | [开发者的话](copy/developer-note.md)，介绍袋口、模式分桌与公平性 |
| 游戏图标 | 已提供 | [红后](icon/红后-1024.png)，1024×1024 RGB PNG。完整木面和绿毡背景，未切圆角 |
| 宣传图 | 已提供 | [1920×1080 横版](promo/images/棋桌-1920x1080.jpg) 与 [1440×1440 方版](promo/images/棋桌-1440x1440.jpg)。取实际木纹、棋盘刻花和棋子样式另行布置透视棋桌，只有游戏标题。两张 JPG 均小于 1 MB |
| 宣传片 | 已提供 | [木桌上的四角](promo/videos/木桌上的四角.mp4)，1280×720 H.264，19.42 秒。封面、实战片段和机关及好友棋桌分镜分别编排 |
| 游戏内截图 | 已提供 | [首页](gameplay/screenshots/01-棋社会所.jpg)、[限杆选关](gameplay/screenshots/02-限杆选关.jpg)、[回拉瞄准](gameplay/screenshots/04-回拉瞄准.jpg)、[传统棋桌](gameplay/screenshots/06-传统棋桌.jpg)、[两极引力](gameplay/screenshots/09-两极引力.jpg)、[冰封棋阵](gameplay/screenshots/14-冰封棋阵.jpg)。均为 780×1624 JPG，单张小于 200 KB |
| 游戏内视频 | 已提供 | [经典单打](gameplay/videos/经典单打-浏览器触屏.mp4)，780×1624 H.264，24.00 秒。连续真实输入、开球和人机轮转，静音，无额外字幕或设备界面 |

2026-12-06 已解码核验 PNG/JPG、比例及体积，复看视频分镜与实际操作画面，使用 FFprobe 检查视频轨道，并用 FFmpeg 完整解码两份 MP4。规格依据[仓库上架规范](../../../../docs/game-publishing.md)。旧版浏览器验收图留在原设计目录，未作为本版实机素材。

2026-12-08，微信开发者工具 2.02.2608080 使用当前账号的小游戏测试号运行离线预览批次 `20261207T160559166Z-6c1fba`。重新编译后显示[棋社会所首页](../docs/design/creator-validation/wechat-simulator-home.jpg)，点「开始经典单打」进入[等候玩家出杆的棋桌](../docs/design/creator-validation/wechat-simulator-classic.jpg)。以上为开发者工具模拟器截图，手机扫码预览仍待实测。
