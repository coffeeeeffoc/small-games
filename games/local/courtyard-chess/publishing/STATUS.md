# 童年石子棋 · 上架资料

**2027-01-03 · TapTap H5 规则与反馈更新**

核对下方八类上架资料，沿用图标、宣传图、宣传视频与游戏录屏。补充[状态切换实拍](../docs/design/summer/turns-v2.jpg)、[联机实拍](../docs/design/summer/rooms-v2.jpg)和[本次审核路径](copy/taptap/review.md)。旧版截图保留作历史记录。H5 与服务器使用 `courtyard-v2`，旧版无请求头继续用 `courtyard-v1`。两版匹配队列隔离，16 关星数保留。

2027-01-03 00:31（北京时间）[TapTap 开发者后台](https://developer.taptap.cn/v3/492506/app/1199571/store/update)显示已提交审核。版本 `V-20270102`，竖屏 H5 `1138057`，包体 `462517`，审核通过后手动发布。变更项仅为包体与更新说明，沿用原激励广告位。此处记录提审时状态。

- 代码 `c489b9a6d → 0ab8e3966`。正式包批次 `20270102T162616781Z-e6e779`，构建记录为干净提交。归档 `outputs/archives/20270103-0ab8e3966/game.zip`，4,787,719 字节，SHA-256 为 `569b622bf96628217fb0eefe3e3a398b18036a5c58fe6b59f1b1503ce06c3366`。
- 生产 Runtime `2027.1.3`，发布记录 `0ab8e3966ee2-1798907222069-8c21ca`。原镜像 `2027.1.2`（`c6e9f534af9d`）仍在。仅更新 Runtime，Kart 同镜像重建，无数据库迁移。已备份，未演练恢复。公网临时访客读取新旧规则各 31 项后退出。
- 49 个规则测试通过。固定种子跑完 496 局，隔离双访客跑完 31 种联机玩法共 2,080 次操作。双炮隔空样本为 8 胜、6 负、2 和，八字歌和上下对阵各有 14 和。连跳狼与三炮样本仍偏向进攻方。小样本用于查错，不代表真人胜率。浏览器触控与模拟宿主验证不覆盖 TapTap 真机或真实出片。

**2026-12-30 · 哔哩哔哩小游戏 IAA 联调**

测试包 v1.0.0（竖屏），独立 ZIP 的 SHA-256 前 12 位为 `dfa2f1b01191`。[联调批次与制品位置](../../../../docs/operations/bilibili-20261230.md) · [上架文案和试玩路径](copy/bilibili.md)。

和电脑下 → 狼羊棋 → 三狼十五羊标准对局。规则演示完成后，将中间的狼前进一格，对局切换到电脑思考。

软著登记证及相关资质待提供，未取得正式 AppID，未上传、未提审。

## 2026-12-30 · TapTap dev1 候选（未提审）

[商店页](https://www.taptap.cn/app/1199571) · [17 款对照与验证范围](../../../../docs/operations/taptap-dev1-20261230.md)。仅供本地比较，线上版本和提审记录未变。

怀旧场景有辨识度，初次在多种民间棋里选规则仍有门槛。首次人机对战可直接试下狼羊棋，已有棋局优先续局。

先给狼羊棋残局，再展示散窑和别的棋种，说明有多少种玩法。

- 文案　[一句话](copy/taptap/20261230/tagline.md)、[游戏介绍](copy/taptap/20261230/introduction.md)、[开发者的话](copy/taptap/20261230/developer-note.md)
- 图标　[PNG 1024×1024](icon/courtyard.png)
- 宣传图　[JPG 1440×1440](promo/images/friends.jpg)、[JPG 1920×1080](promo/images/summer.jpg)
- 游戏截图　[1 · PNG 720×1280](gameplay/screenshots/01-wolf-chain.png)、[2 · PNG 720×1280](gameplay/screenshots/03-kiln.png)、[3 · PNG 720×1280](gameplay/screenshots/02-gourd.png)、[4 · PNG 720×1280](gameplay/screenshots/09-dragon.png)、[5 · PNG 720×1280](gameplay/screenshots/04-cat.png)、[6 · PNG 720×1280](gameplay/screenshots/07-horn.png)
- 实机录屏　[MP4 720×1280 · 42.80 秒](gameplay/videos/wolf.mp4)
- 宣传片　[MP4 1280×720 · 53.23 秒](promo/videos/after-school.mp4)

本轮已提供并逐件核对以上八类。图片读取尺寸并看图，视频解码并抽帧，沿用素材保留原始录制环境。图集按建议顺序排列。

TapTap H5 测试包 · SakuraFrp · 批次 `20261229T173418600Z-cfaf9c` · SHA-256 `7c39fb05ea968556312bd3d2706fa30eeff1aaef708ce615e3b58815e4fb35be`。

Chrome 触控验证通过。首次人机直达狼羊棋，走子后电脑回应。暂停回首页再续局，保留双方两手棋。开发模式和广告关闭，未在 TapTap 客户端、真机或生产服验证。

**2026-12-27 · TapTap H5 顶部适配**

[TapTap 后台](https://developer.taptap.cn/v3/492506/app/1199571/store/update) `V-20261224`，H5 `999298`，包体 `388050`，已上线。首页资料、金币与信箱按可用宽度排布。320×568 居中胶囊下点击金币进入每日任务，首次进入的引导仍可操作。

源码 `e0decdc89e78`，批次 `20261226T161105561Z-379d4e`。归档 `outputs/archives/20261227-388050/game.zip`。ZIP 的 SHA-256 为 `c088d26526305d1b93562eed1e1968ff7a643963a3852d69b56d0437d0e6dff5`。Chromium 离线检查四档竖屏的右上与居中胶囊，另测无菜单定位和普通浏览器。沿用已有八类上架资料，本次未测真机、实际广告或生产联机。

- 游戏为 `courtyard-chess`，本次检查时间为 2026-12-24（北京时间），[新版界面核对](../docs/design/summer/README.md#实际画面对照)。
- 对应版本为 1.0.0 的 Creator 3.8.8 工作树，规则版本 `courtyard-v1`。美术源文件见 [creator/art](../creator/art)。目标为微信小游戏和 TapTap H5。
- 已跑通选棋、切换玩法、开局前演示、局内重播、点按与拖动、吃子、胜负结算、再次开局。见[浏览器用例](../tests/browser.mjs)与[双会话测试](../tests/community.mjs)。
- TapTap [童年石子棋 1199571](https://developer.taptap.cn/v3/492506/app/1199571) 已上线[网页游戏版 V-20261223-1](https://developer.taptap.cn/v3/492506/app/1199571/store/update)。北京时间 12 月 24 日 00:23 提审，00:46 审核通过并自动上线，Android 和 iOS 均选择正式上线。开发者后台版本记录为「已上线」，商店快照为试用版（TRIAL）。微信仍在测试构建阶段。

| 资料       | 状态   | 交付与本次核验                                                                                                                                      |
| ---------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| 游戏简介   | 已提供 | [简介](copy/introduction.md)，核对收录的棋、玩法和残局数                                                                                            |
| 一句话推荐 | 已提供 | [推荐语](copy/tagline.md)                                                                                                                           |
| 开发者的话 | 已提供 | [开发者的话](copy/developer-note.md)，介绍各地玩法                                                                                                  |
| 图标       | 已提供 | [方图](icon/courtyard.png)，1024 × 1024 PNG，561500 字节，全幅背景，不透明，未切圆角                                                                |
| 宣传图     | 已提供 | [横版](promo/images/summer.jpg) 1920 × 1080，695919 字节。[方版](promo/images/friends.jpg) 1440 × 1440，667082 字节。两张均为 JPG，仅片名，均无图标 |
| 宣传视频   | 已提供 | [放学后](promo/videos/after-school.mp4)，1280 × 720，53.23 秒，横版 MP4，H.264 与 AAC，16691205 字节                                                |
| 游戏内截图 | 已提供 | [9 张原始游戏画面](gameplay/screenshots)，均为 720 × 1280 PNG，单张 838634 到 1315476 字节，按文件编号排列                                          |
| 游戏内视频 | 已提供 | [三狼连跳](gameplay/videos/wolf.mp4)，720 × 1280，42.80 秒，竖版 MP4，H.264 与 AAC，10371753 字节                                                   |

## TapTap 网页游戏

早期资料版 V-20261223 为「敬请期待」。本次上线的网页游戏版本为 V-20261223-1，分类选休闲，需要联网，适龄提示 8+，四项资质检查通过。已关联[竖屏 H5 版本 949486](https://developer.taptap.cn/v3/492506/app/1199571/store/packages)，包体 361951，于 2026-12-24 00:12:26 上传。

上传记录对应上表文件顺序。图标为 1645197，横版和方版封面为 1644937、1645254，宣传视频和游戏内演示视频为 6322146、6322152。九张截图按 01 至 09 的素材编号为 1645048、1645055、1645047、1645052、1645050、1645049、1645051、1645045、1645053。

本次提审的 ZIP 使用提交 `b48b441c9b1cbbc748e99313015f4fb7de80efc5`，共 4,778,989 字节、118 个文件，SHA-256 为 `f2b23413fd020aa3d2ba56501126e416a1d5e951792165d09d6617ae50703306`。构建使用 `infra/builds/courtyard-chess.mjs`、`taptap-h5` 和 `production`，设置 `COURTYARD_CHESS_TAPTAP_AD_UNIT_ID=1065042` 和 `CLUB_GAMES_PRODUCTION_API_URL=https://api.nenggongzhiren.cn/small-games/v1`。未配置激励位时仍可构建无广告包。

竖屏激励广告位已生效。用实际 ZIP 在隔离浏览器验证了首次免费、后续自选看视频、看完发放提示、中途退出或异常不发放、重复回调不重复发放、视频期间暂停倒计时。两名访客在隔离服务完成了匹配、断线恢复、超时结算和再次匹配。上述测试使用模拟宿主，仍需在 TapTap 真机客户端按[审核体验路径](copy/taptap/review.md)核实真实出片和联网。

北京时间 12 月 24 日 01:15 生产 API 恢复，01:17:57 控制版本 18 启用本游戏，Runtime 和 Kart 都已应用。平台上线到启用之间存在联机不可用时段。生产环境已验证两名临时访客创建、加入和退出私密房间。实际 ZIP 在模拟 TapTap 来源下直连生产，完成访客登录、社区、钱包、规则教学和人机走子。验收退出访客会话，未在生产提交排位或对局成绩。

## 采集与核对

本轮沿用小院封面和图标，新增玩具、纸签、按钮底板、手写字和功能插画。用 sharp 核对实际尺寸、格式、透明通道和字节数，打开图标和两幅封面并排检查。两幅封面都有两个孩子在土路上用石子下棋，身后三个伙伴围观。声音沿用[游戏内原声](../creator/audio)，随构建复制，背景曲压缩为 MP3。

九张截图和两段录像来自 Windows 上 Chromium 触屏模拟、双倍像素密度和 Creator WebGL。视频采集 WebAudio 原声，竖版用同机轮流下，连续展示 30 次走子，首秒选棋，四连跳收尾并展示结算。没有外加字幕、旁白或商业界面。横版另录选棋、先看演示、憋葫芦儿、大炮小炮、散窑、上刀山、蚂蚁搬家、小猫钓鱼和摆四龙，包含「雪地小队」和夜景。FFmpeg 剪辑、调整原声音量、转码和完整解码，用 ffprobe 检查图像与声音轨道，30 帧每秒。逐秒复看动作、结算和切换。均未使用微信或 TapTap 原生真机录制。

截图顺序为[狼羊连跳](gameplay/screenshots/01-wolf-chain.png)、[憋葫芦](gameplay/screenshots/02-gourd.png)、[散窑](gameplay/screenshots/03-kiln.png)、[小猫钓鱼](gameplay/screenshots/04-cat.png)、[上刀山](gameplay/screenshots/05-hill.png)、[蚂蚁搬家](gameplay/screenshots/06-ant.png)、[钻牛角尖儿](gameplay/screenshots/07-horn.png)、[大炮小炮动图教学](gameplay/screenshots/08-guide.png)和[摆四龙](gameplay/screenshots/09-dragon.png)。本轮更新全部游戏截图和两段视频。本地以[仓库保存的 TapTap 规格](../../../../docs/game-publishing.md)核对，未据此判定平台审核结果。
