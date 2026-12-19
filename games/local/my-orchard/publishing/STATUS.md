# 我的果园 · 上架资料

- Game ID 为 `my-orchard`，核验于 2026-12-19（北京时间）。包版本 1.0.0，本轮为全果种哑光果皮、访客选宠、八格转盘与空转体验，存档 v2 兼容旧版。
- 目标为微信小游戏、TapTap 小游戏与 TapTap H5。当前闭环成立。已从 0 金币完成采摘、出售、买种、浇水施肥、离线开花结果、购买并切换伙伴和装扮、邀请参观。证据见[逐页实测](../docs/design/README.md)、[微信模拟器](../docs/design/wechat.jpg)与[录屏](gameplay/videos/picking.mp4)。
- 素材已完成。未上传，未提审，无审核结果，未上线。下一步是用正式主体核实应用标识、分享域名、广告条件和实际上传入口，再做两端真机测试。普通游玩和生长计算均不需要服务器。
- 本次按[仓库记录的 TapTap 上传规格](../../../../docs/game-publishing.md)核验，依据为 2026-10-26 与 2026-10-27 的需求记录。未登录后台比较平台最新字段。旧版存档与三维版互通范围见[游戏说明](../README.md)，原资料保存在[历史版本](https://github.com/coffeeeeffoc/small-games/tree/acd97f13/games/local/my-orchard/publishing)。

| 类别 | 状态 | 文件、格式和交付顺序 | 本轮验证 |
| --- | --- | --- | --- |
| 游戏简介 | 已提供 | [中文版](copy/introduction.md) | 逐项对照果园容量、成长、宠物与分享 |
| 一句话推荐语 | 已提供 | [推荐语](copy/tagline.md) | 核对绕树、樱桃、猫狗和星空 |
| 开发者的话 | 已提供 | [说明](copy/developer-note.md) | 核对采摘声音、宠物反馈与本地存档 |
| 游戏图标 | 已提供 | [红苹果](icon/orchard.png)，768×768 PNG，1,512,433 B | 内置 imagegen 原图 1254×1254，等比输出。实测 RGB 三通道，无透明、白底、黑底、文字或预切圆角。另验 144 像素启动图 |
| 宣传图 | 已提供 | [横图](promo/images/promo.jpg) 1920×1080 JPG，1,029,830 B。[竖版实录方封面](promo/images/cover.jpg) 1440×1440 JPG，1,112,591 B | 横版 1672×941、方版 1254×1254 原画，统一构图元素，按目标画幅重采样。金毛、橘猫、苹果和山谷保持一致。文字只有完整游戏名，无 App 图标 |
| 宣传片 | 已提供 | [果园日夜](promo/videos/orchard.mp4)，1280×720，27.60 秒，MP4，15,699,877 B | 16:9，H.264、AAC、30 帧。开头为标题插画，随后剪辑横屏逛园、桃花、苹果、喝水、抛球、摸猫和星夜 |
| 游戏截图 | 已提供 | [1 樱桃](gameplay/screenshots/cherry.jpg) · [2 逛园](gameplay/screenshots/walk.jpg) · [3 蜜桃](gameplay/screenshots/peach.jpg) · [4 桃花](gameplay/screenshots/blossom.jpg) · [5 叶脉与瓢虫](gameplay/screenshots/leaf.jpg) · [6 金毛喝水](gameplay/screenshots/dog.jpg) · [7 摸橘猫](gameplay/screenshots/cat.jpg) · [8 弯月](gameplay/screenshots/stars.jpg) | 8 张 720×1280 JPG，逐张解码与目视检查，单张小于 461 KB。全幅为游戏实拍，不包含商店界面 |
| 游戏实机录屏 | 已提供 | [枝头采摘](gameplay/videos/picking.mp4)，720×1280，30.43 秒，MP4，15,892,764 B | 9:16，H.264、AAC、30 帧。从樱桃近景开始，前 5 秒内摘下两颗，开启连摘后用相同落点再摘八颗，接着看叶片、切到桃树。无旁白、字幕或画中画 |

所有图像均解码核对格式、尺寸与内容。两段视频用 FFprobe 校验视频与音频流，用 FFmpeg 完整解码并按时间抽帧复看，未发现解码错误。画面和声音来自 Windows 桌面 Chrome 的实际游戏与模拟触控。用独立浏览器存档布置可达的种植和宠物状态，关闭对系统剪贴板的写入。原始录制程序为 [capture.mjs](../tests/capture.mjs)。上述素材适用于通用首版交付，不能替代渠道手机实测。参考[素材授权与完整提示词](../docs/design/prompts.md)和 [16 个交付文件的 SHA-256](SHA256SUMS)。

## 本地测试包与证据

本次开发包批次 `20261219T165226323Z-2f5df4`。微信和 TapTap 均接入同一 Docker 测试服的 HTTPS 入口，使用各渠道本地游客身份。开发模式可用试用金币。无正式 AppID、账号授权与广告位，实际开园每处 1200 金币，天气节奏每次修改 45 金币。已在自动化中覆盖完播、取消、重复回调和分地区视频计数。

| 目标 | 产物与检查 |
| --- | --- |
| 微信小游戏 | Creator 3.8.8。主包 2,474,715 B，总计 17,703,735 B。固定目录 `outputs/platform-packages/wechat-minigame/game` 与归档 208 个构建文件逐个相符。保留本机私有配置文件。[微信开发者工具临时副本](../docs/design/estates-wx.jpg)使用内存存档验证鱼塘、领养、骑马行走和读榜。 |
| TapTap 小游戏 | 官方转换及复包，`outputs/platform-packages/taptap-minigame/game.zip`，13,882,024 B。SHA-256 为 `20165d80ebe045e1864d2ce08404d5c82b5a6057ec908a49a5ed4bc723c64eae`。在隔离环境加载 ZIP 内实际启动段，用模拟 Tap 请求桥连接测试服，游客登录、八地天气、榜单均返回 HTTP 200。 |
| TapTap H5 | `outputs/platform-packages/taptap-h5/game.zip`，13,517,054 B。SHA-256 为 `f64c05b53a16916a969dfbe66e9f7877d59953a69dbc2340ce73b09f62ddad43`。解压后的网页通过 Chrome 触控模拟验证联网功能。 |

两个 ZIP 均和批次归档逐字节校验。榜单默认不公开，公开的是玩家选择提交的单座果园快照。测试服样例仅供本机联调，未加入正式服务。上架前需在对应平台核对域名与登录配置，部署兼容新果园码的服务端，并测试设备性能、激励广告和分享。未上传渠道、未提审。

本轮补充[简介](copy/introduction.md)及[游戏内实拍](../docs/design/README.md)，复核 16 项资料的 SHA-256。首版上架截图、录屏和宣传图未替换，未覆盖新加入的骑乘、养殖、分园及新版按钮。
