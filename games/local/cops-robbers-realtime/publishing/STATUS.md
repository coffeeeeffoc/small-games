# 别跑！街区围捕上架资料

**2026-12-30 · 哔哩哔哩小游戏 IAA 联调**

测试包 v1.0.0（横屏），独立 ZIP 的 SHA-256 前 12 位为 `2d5745aa1330`。[联调批次与制品位置](../../../../docs/operations/bilibili-20261230.md) · [上架文案和试玩路径](copy/bilibili.md)。

开始追捕 → 01 岔路初见 → 出发，点击路口后显示黄色路径，一号队员移动，倒计时 3:00→2:59。

软著登记证及相关资质待提供，未取得正式 AppID，未上传、未提审。

## 2026-12-30 · TapTap dev1 候选（未提审）

[商店页](https://www.taptap.cn/app/980554) · [17 款对照与验证范围](../../../../docs/operations/taptap-dev1-20261230.md)。仅供本地比较，线上版本和提审记录未变。

和回合版的题材相近，实时追逃需要一开场就告诉双方下一步怎么操作。出发前按追方、逃方或同机模式分别提示第一步操作。

桥口包抄和动态路线在前，开头就让玩家知道行动不会等回合。

- 文案　[一句话](copy/taptap/20261230/tagline.md)、[游戏介绍](copy/taptap/20261230/introduction.md)、[开发者的话](copy/taptap/20261230/developer-note.md)
- 图标　[PNG 1254×1254](icon/icon.png)
- 宣传图　[JPG 1440×1440](promo/images/cover-1440x1440.jpg)、[JPG 1920×1080](promo/images/cover-1920x1080.jpg)
- 游戏截图　[1 · JPG 1688×780](gameplay/screenshots/02-bridge-1688x780.jpg)、[2 · JPG 1688×780](gameplay/screenshots/01-pursuit-1688x780.jpg)、[3 · JPG 1688×780](gameplay/screenshots/04-intercept-1688x780.jpg)、[4 · JPG 1688×780](gameplay/screenshots/03-streets-1688x780.jpg)
- 实机录屏　[MP4 1688×780 · 26.61 秒](gameplay/videos/gameplay-1688x780.mp4)
- 宣传片　[MP4 1280×720 · 20.80 秒](promo/videos/promo-1280x720.mp4)

本轮已提供并逐件核对以上八类。图片读取尺寸并看图，视频解码并抽帧，沿用素材保留原始录制环境。图集按建议顺序排列。

TapTap H5 测试包 · SakuraFrp · 批次 `20261229T173418600Z-cfaf9c` · SHA-256 `75050bf16b9ffa495addc6491a8487ee4874b4055f1d439ebb14d4bf4cf8ec14`。

Chrome 触控验证通过。出发后指挥队员移向路口，再原地守候。开发模式和广告关闭，未在 TapTap 客户端、真机或生产服验证。

**2026-12-27 · TapTap H5 顶部适配**

复用共享布局，横屏与竖屏分别检查十组。居中胶囊下实点设置和每日任务均能打开。仅作为布局回归，不上传或提审。

源码 `2c47a7ec9dd5`，批次 `undefined`。ZIP 的 SHA-256 为 `49cb1b77586f3e3688d06a6db1fd2d1dea4814f43df42a54f9e5ecf5e41e71d9`。Chromium 离线检查横竖两个方向的右上与居中胶囊，另测无菜单定位和普通浏览器。沿用已有八类上架资料，本次未测真机、实际广告或生产联机。

- 游戏为 别跑！街区围捕（`cops-robbers-realtime`），本轮核对日期为 2026-12-14。
- 素材来自 Cocos Creator 3.8.8 的 1.1.0 源码。本轮截图使用的 Web 编译批次为 `20261213T211907716Z-2561eb`，对应 H5 包 SHA-256 为 `1f5ef254c68dc9185244dd705129bd159a898e69ed6e3d4045a7fca537b6db92`。截图在独立副本运行，关闭开发按钮和广告，使用隔离的本地服务。录屏使用同版本的离线构建。后续打包产生的 ZIP 单独计算指纹。
- 已在 Chromium 模拟手机横屏跑通基本闭环。进入「街区挑战」第 1 关「岔路初见」，点出发，切换队员指定路口，封住逃方后进入胜利结算。 [操作图集](../docs/design/creator/atlas.html)可离线查看，需保留同目录的 `screens.jpg`。
- 本次整理微信小游戏与 TapTap 的候选素材，尚未上传或提审。正式提交前还需核对实际账号素材规格、应用 ID、请求域名、生产服务和设备表现。

## 必需资料

| 类别 | 状态 | 文件和规格 | 版本及核验 |
| --- | --- | --- | --- |
| 游戏简介 | 已提供 | [简介](copy/introduction.md) | 1.1.0，2026-12-14 对照实际规则及模式 |
| 一句话推荐语 | 已提供 | [推荐语](copy/tagline.md) | 1.1.0，2026-12-14 核对核心目标 |
| 开发者的话 | 已提供 | [开发者的话](copy/developer-note.md) | 1.1.0，2026-12-14 核对操作与语气 |
| 图标 | 已提供 | [PNG 图标](icon/icon.png)，1254×1254，RGB 无透明通道 | 1.1.0，2026-12-14 检查细节和缩略图 |
| 宣传图 | 已提供 | [横版](promo/images/cover-1920x1080.jpg) 1920×1080 及 [方版](promo/images/cover-1440x1440.jpg) 1440×1440 | 1.1.0，2026-12-14 检查标题、人物、裁边和文件大小 |
| 宣传视频 | 已提供 | [宣传片](promo/videos/promo-1280x720.mp4)，1280×720，20.80 秒，MP4，H.264 和 AAC | 1.1.0，2026-12-14 检查两场港口试炼的实录、转场、封面和音轨 |
| 游戏内截图 | 已提供 | [分路追捕](gameplay/screenshots/01-pursuit-1688x780.jpg)、[桥口夹击](gameplay/screenshots/02-bridge-1688x780.jpg)、[人机追逐](gameplay/screenshots/03-streets-1688x780.jpg)、[路口围堵](gameplay/screenshots/04-intercept-1688x780.jpg)、[同屏突围](gameplay/screenshots/05-duel-1688x780.jpg)，5 张同尺寸 JPG，1688×780 | 1.1.0，2026-12-14 逐张核对 Chromium 的 Cocos 画布和触摸操作 |
| 游戏内视频 | 已提供 | [完整实录](gameplay/videos/gameplay-1688x780.mp4)，1688×780，26.61 秒，MP4，H.264 和 AAC | 1.1.0，2026-12-14 Chromium 触屏模拟，游戏画布和原声音效直录 |

## 本次检查记录

- 实录覆盖一局核心操作。宣传片另录游戏画面，使用本游戏的封面、精灵与程序合成配乐。概念图和宣传图与运行截图分开保存。没有用微信真机或 TapTap 客户端录制。
- 逐张检查图像，抽帧复看录像，使用 ffprobe 确认像素、时长、编码及音轨，并用 FFmpeg 完整解码。文件清单和摘要见 [SHA256SUMS](SHA256SUMS)。
- 规格核对采用 small-games 的 `docs/game-publishing.md` 所记录的 2026-10-26、2026-10-27 上传页要求。2026-12-14 未获得 TapTap 后台的有效授权，未能复核当前账号入口和历史上架状态。
- 八类本地素材已齐。本轮未替换渠道上的任何历史文件。真实广告位和提审结果另行验收。
