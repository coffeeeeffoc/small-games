# 浪湾卡丁车上架资料

**2026-12-30 · 哔哩哔哩小游戏 IAA 联调**

测试包 v1.0.0（横屏），独立 ZIP 的 SHA-256 前 12 位为 `1029c7a4aec0`。[联调批次与制品位置](../../../../docs/operations/bilibili-20261230.md) · [上架文案和试玩路径](copy/bilibili.md)。

设置按钮避开胶囊，点击打开设置。进入赛道 → 开始比赛 → 氮气冲刺，四车三圈，112 km/h，冷却 5.7 秒。

软著登记证及相关资质待提供，未取得正式 AppID，未上传、未提审。

## 2026-12-30 · TapTap dev1 候选（未提审）

[商店页](https://www.taptap.cn/app/984547) · [17 款对照与验证范围](../../../../docs/operations/taptap-dev1-20261230.md)。仅供本地比较，线上版本和提审记录未变。

漂移是最直接的卖点。联调发现联网测试包仍会隐藏好友，房间也可能连到旧网关。主页明确下一步选赛道，教学完成后按实际模式提示一圈或三圈。修正联网包隐藏好友和房间地址随旧构建走的问题。

先展示海湾弯道和漂移火花，再放冰川、丹霞及城市路线。第 2 张为本轮浏览器联机实拍，两个独立测试玩家同场发车。

- 文案　[一句话](copy/taptap/20261230/tagline.md)、[游戏介绍](copy/taptap/20261230/introduction.md)、[开发者的话](copy/taptap/20261230/developer-note.md)
- 图标　[PNG 1254×1254](icon/kart-1254.png)
- 宣传图　[JPG 1920×1080](promo/images/seaside-1920x1080.jpg)
- 游戏截图　[1 · JPG 1280×720](gameplay/screenshots/seaside-2.jpg)、[2 · JPG 1920×1080 · 新](gameplay/screenshots/taptap/race-for-two-1920x1080.jpg)、[3 · JPG 1280×720](gameplay/screenshots/glacier-2.jpg)、[4 · JPG 1280×720](gameplay/screenshots/danxia-2.jpg)、[5 · JPG 1280×720](gameplay/screenshots/city-2.jpg)
- 实机录屏　[MP4 1280×720 · 22.00 秒](gameplay/videos/seaside-1280x720.mp4)
- 宣传片　[MP4 1280×720 · 18.00 秒](promo/videos/routes-1280x720.mp4)

本轮已提供并逐件核对以上八类。图片读取尺寸并看图，视频解码并抽帧，沿用素材保留原始录制环境。图集按建议顺序排列。

TapTap H5 测试包 · 本机直连 · 批次 `20261229T182920974Z-3e9c16` · SHA-256 `3c66413b7714191c0e3f0287fab568f2202bff67b29bc1b5363b8d6ef7e4efa6`。

Chrome 触控验证通过。单人进入赛道。另用两个独立浏览器上下文建房、加入、准备、同场发车，双方都有 WebSocket 收发，未跑完全程。开发模式和广告关闭，未在 TapTap 客户端、真机或生产服验证。

**2026-12-27 · TapTap H5 顶部适配**

[TapTap 后台](https://developer.taptap.cn/v3/492506/app/984547/store/update) `V-20261103`，H5 `999693`，包体 `388271`，已上线。首页入口与驾驶界面在换算画布比例后避开胶囊。平台曾提示有可继续提审的资质待办，未改动资质声明。

源码 `6b508f1aee6d`，批次 `20261226T164109998Z-313d8d`。归档 `outputs/archives/20261227-388271/game.zip`。ZIP 的 SHA-256 为 `21ba28f9508783d7e320d01a2c5f776c61e7fd20046c6ec2d3dc19ec2b7a702d`。Chromium 离线检查四档横屏的右上与居中胶囊，另测无菜单定位和普通浏览器。沿用已有八类上架资料，本次未测真机、实际广告或生产联机。

更新于 2026-12-19。游戏 ID 为 `carding-car`，版本 0.1.0。当前 H5 由 Cocos Creator 3.8.8 构建，源码摘要为 `747d70bdba3f14067d9755fe0975385f72a81b76859a93f12b71d54c149bcd72`。已在 Sakura 测试环境用两个独立访客完成建房、三圈排位、重连、持久化结算及榜单核对。基础资料按[仓库规范](../../../../docs/game-publishing.md)准备。正式域名、平台身份、广告、真机体验和提交页要求仍需核对，未上传或提审。

| 类别 | 状态 | 本版文件和验证 |
| --- | --- | --- |
| 游戏简介 | 已提供 | [简介](copy/introduction.md)，核对一圈冲刺、三圈竞速和路线印章 |
| 一句话推荐语 | 已提供 | [推荐语](copy/tagline.md)，核对漂移操作 |
| 开发者的话 | 已提供 | [开发者的话](copy/developer-note.md)，核对分开记录的两种赛制 |
| 图标 | 已提供 | [满幅 PNG](icon/kart-1254.png)，1254×1254，RGB，无透明底，复用项目原有赛车插画 |
| 宣传图 | 已提供 | [海湾弯道](promo/images/seaside-1920x1080.jpg)，1920×1080 JPG，图中只有游戏标题。实录为横版 |
| 宣传视频 | 已提供 | [三地竞速](promo/videos/routes-1280x720.mp4)，1280×720，18 秒，H.264 与 AAC。城市、丹霞、冰川三场独立比赛剪辑，配原创合成音乐、引擎声与片尾封面 |
| 游戏截图 | 已提供 | [海湾加速](gameplay/screenshots/seaside-5.jpg)、[车群入弯](gameplay/screenshots/seaside-2.jpg)、[冰川](gameplay/screenshots/glacier-2.jpg)、[丹霞](gameplay/screenshots/danxia-2.jpg)、[城市](gameplay/screenshots/city-2.jpg)，5 张 1280×720 JPG，按此顺序使用 |
| 游戏录屏 | 已提供 | [海岸冲刺](gameplay/videos/seaside-1280x720.mp4)，1280×720，22 秒，H.264 与 AAC。从发车起连续展示转向、漂移和拾取补给，保留游戏原声 |

媒体于 2026-12-19 在 Windows 的 Chromium 中以模拟触控输入实录。录制前比对构建摘要，录制时通过触点驾驶，未改比赛状态或速度。游戏截图和实录均来自真实网页，尚未在手机实体设备录制。封面以项目图标和海湾赛道为参考由 ImageGen 另绘，按横版像素要求导出。逐项检查了图像尺寸、体积和画面，使用 ffprobe 核对两片音视频轨道，使用 FFmpeg 完整解码并逐秒抽帧复看。
