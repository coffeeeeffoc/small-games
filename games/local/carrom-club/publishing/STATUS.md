# 克朗棋会所上架资料

游戏 ID 为 `carrom-club`。2026-12-08 核验 1.1.0 欢乐棋会庭院版，目标制品为微信小游戏开发工程与 TapTap H5 开发包，采用离线、无广告配置。浏览器真实操作完成首关进袋、三星结算与返回；微信开发者工具模拟器进入首关棋桌，并实际切换声音。当前完成本地素材与开发包验证；平台提审、手机验证另行进行。[模拟器与浏览器对照](../docs/design/creator-validation/README.md)

| 资料 | 状态 | 文件与验证 |
| --- | --- | --- |
| 游戏简介 | 已提供 | [游戏简介](copy/introduction.md)，核对自由练习、120 个限杆挑战、经典对局和无尽规则。 |
| 一句话推荐语 | 已提供 | [推荐语](copy/tagline.md)，描述触屏回拉与四角进袋。 |
| 开发者的话 | 已提供 | [开发者的话](copy/developer-note.md)，说明摆位、家庭玩法和机关棋桌的设计。 |
| 图标 | 已提供 | [棋手弹子](icon/红后-1024.png)，1024×1024 RGB PNG，采用与会所同款的棋手和棋子。 |
| 宣传图 | 已提供 | [横版](promo/images/棋桌-1920x1080.jpg)与[方版](promo/images/棋桌-1440x1440.jpg)，1920×1080、1440×1440 JPEG。两幅均展示标题、棋手与棋面。 |
| 宣传片 | 已提供 | [木桌上的四角](promo/videos/木桌上的四角.mp4)，18 秒，1280×720 H.264。庭院片头后展示真实经典单打片段、限杆选关与练习球路。 |
| 游戏截图 | 已提供 | [截图目录](gameplay/screenshots/)，12 张 780×1624 JPEG，单张小于 200 KB。包含[限杆选关](gameplay/screenshots/02-限杆选关.jpg)、[练习球路](gameplay/screenshots/19-练习球路.jpg)和[设置](gameplay/screenshots/16-全局设置.jpg)。 |
| 游戏内录屏 | 已提供 | [经典单打](gameplay/videos/经典单打-浏览器触屏.mp4)，约 18 秒，780×1624 H.264。Creator Web Mobile 浏览器触控实录，包含回拉、取消、摆位与击球。 |

图片已核对画面、尺寸和文件大小。两份 MP4 均经 ffprobe 核对视频流，并用 FFmpeg 完整解码。微信模拟器分别保留了[首页](../docs/design/creator-validation/欢乐棋会-微信-home.jpg)、[首关](../docs/design/creator-validation/欢乐棋会-微信-play.jpg)和[设置](../docs/design/creator-validation/欢乐棋会-微信-settings.jpg)画面。
