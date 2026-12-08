# 克朗棋会所上架资料

克朗棋 1.1.0 的本地开发批次 `20261208T165233121Z-38f3ae` 已生成联网、无广告的 TapTap H5 和微信测试号工程。两名浏览器玩家经 SakuraFrp 连接本地 Docker，完成建房、凭房号入座、准备、开局和换手。浏览器已验证拖拽、撤杆、贴库瞄准和横竖屏结算；微信开发者工具已显示经典单打棋桌，真机手感待验。[验收记录](../docs/design/creator-validation/README.md#2026-12-09-拖动方向与帧间隔)

| 资料 | 状态 | 文件与验证 |
| --- | --- | --- |
| 游戏简介 | 已提供 | [游戏简介](copy/introduction.md)，核对自由练习、120 个限杆挑战、经典对局和无尽规则。 |
| 一句话推荐语 | 已提供 | [推荐语](copy/tagline.md)，描述触屏回拉与四角进袋。 |
| 开发者的话 | 已提供 | [开发者的话](copy/developer-note.md)，说明摆位、家庭玩法和机关棋桌的设计。 |
| 图标 | 已提供 | [棋手弹子](icon/红后-1024.png)，1024×1024 RGB PNG，采用与会所同款的棋手和棋子。 |
| 宣传图 | 已提供 | [横版](promo/images/棋桌-1920x1080.jpg)与[方版](promo/images/棋桌-1440x1440.jpg)，1920×1080、1440×1440 JPEG。两幅均展示标题、棋手与棋面。 |
| 宣传片 | 已提供 | [木桌上的四角](promo/videos/木桌上的四角.mp4)，18 秒，1280×720 H.264。庭院片头后展示真实经典单打片段、限杆选关与练习球路。 |
| 游戏截图 | 已提供 | [截图目录](gameplay/screenshots/)，12 张 780×1624 JPEG，单张小于 300 KB。本轮重录了[回拉蓄力](gameplay/screenshots/04-回拉瞄准.jpg)、机关桌、无尽桌与[首页](gameplay/screenshots/01-棋社会所.jpg)，另有[限杆选关](gameplay/screenshots/02-限杆选关.jpg)、[练习球路](gameplay/screenshots/19-练习球路.jpg)和[设置](gameplay/screenshots/16-全局设置.jpg)。 |
| 游戏内录屏 | 已提供 | [经典单打](gameplay/videos/经典单打-浏览器触屏.mp4)，18.24 秒，780×1624 H.264。Creator Web Mobile 浏览器触控实录，包含回拉、取消、摆位与击球。 |

图片已核对尺寸和文件大小。两份 MP4 均经 ffprobe 核对视频流，并用 FFmpeg 完整解码。上一批微信模拟器保留了[调整前的首页](../docs/design/creator-validation/欢乐棋会-微信-home.jpg)、[首关](../docs/design/creator-validation/欢乐棋会-微信-play.jpg)和[设置](../docs/design/creator-validation/欢乐棋会-微信-settings.jpg)画面。
