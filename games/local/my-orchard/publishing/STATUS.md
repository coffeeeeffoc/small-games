# 我的果园 · 上架资料

## 2026-12-26 · 我的果园 · 30 种果树与窗边日记

- 已核对 [TapTap 版本后台](https://developer.taptap.cn/v3/492506/app/1182956/store/update) 的应用身份。开发者 492506，应用 1182956，原线上版本 V-20261219，竖屏 H5 激励视频位 1065042 已生效。开发模式关闭，正式接口 https://api.nenggongzhiren.cn/small-games/v1 。
- 重新检查下方八类资料，更新介绍、开发者的话、10 张截图与两段视频，保留图标、推荐语、横版和方版宣传图。日记只写入设备，旧版本的账号接口保留兼容，当前客户端不调用。果树 28 种常规与 2 种隐藏，庭院、服装、伙伴和信箱见[本轮实测](../docs/design/README.md)。
- 本地规则 122 项、果园服务 6 项、分享路由 113 项、公共广告 39 项通过。实际生产 ZIP 共 150 个文件，逐个核对长度与 SHA-256。Chrome 触屏模拟验证公告有无、领补偿且重载防重、首页背包、音乐与虫声、写日记和存储恢复。TapTap SDK 以测试替身模拟，未实测宿主广告、跨设备分享和真机体验。

## 历史构建与上架素材

### 2026-12-22 · TapTap H5 激励视频生产包

- TapTap MCP 复核应用 `1182956`，竖屏，激励广告已生效，H5 广告位 `1065042`。沿用每日金币／加转、额外果园和天气节奏奖励入口。
- 生产构建批次 `20261222T034108285Z-3e018e`，[生产 ZIP](../outputs/platform-packages/taptap-h5/game.zip)，13,815,034 B，SHA-256 `f097cef5edf1b5b6b488b0465091ddfe28f4a7ba576611545d89d017b63aa46b`。广告开启、开发模式锁定关闭、正式 HTTPS API `https://api.nenggongzhiren.cn/small-games/v1`。
- 114 项游戏规则测试及公共广告 31 项通过。逐项核对 ZIP 的 121 个文件，Chrome 加载实际生产包首页，模拟 TapTap SDK 确认广告位、取消／失败／完播状态与重复完成保护。真实宿主播放及奖励待验。既有八类上架素材沿用下方当前版本。
- 本轮构建前查询确认原版本已上线，新包待开发者后台上传、提审。

- 2026-12-21（北京时间）补齐正式后管公告与金币补偿入口，存档兼容既有 v2。已通过 113 项本地规则与 Chrome 触屏领取、刷新防重回归，见[领取前](../docs/design/bulletin-before-claim.jpg)和[已到账](../docs/design/bulletin-claimed.jpg)。以下既有上架素材继续适用于本次增量功能，渠道上线版本须重新构建后才包含该入口。

- Game ID 为 `my-orchard`，核验于 2026-12-20（北京时间）。包版本 1.0.0，本轮将上架图标及首次加载图标更新为整座果园的景观，存档格式为 v2。
- 目标为微信小游戏、TapTap 小游戏与 TapTap H5。当前闭环成立。已从 0 金币完成采摘、出售、买种、浇水施肥、离线开花结果、购买并切换伙伴和装扮、邀请参观。证据见[逐页实测](../docs/design/README.md)、[划船视角实录](../docs/design/rowing.mp4)与[录屏](gameplay/videos/picking.mp4)。
- 素材已完成，并于 2026-12-20 上传至 TapTap 版本发布草稿。2026-12-21 首次审核反馈涉及游戏简介与游戏包体的真实国家／地区名指代，修订文案、游戏内地区名称及相应品种名称后更新生产 H5 包体，后台显示「审核中」。该版本后续已上线，当时设置为过审后立即发布。普通游玩和生长计算均不需要服务器。
- 本次按[仓库记录的 TapTap 上传规格](../../../../docs/game-publishing.md)核验，并于 2026-12-20 登录实际后台确认图标、宣传图、截图及视频字段。旧版存档与三维版互通范围见[游戏说明](../README.md)，原资料保存在[历史版本](https://github.com/coffeeeeffoc/small-games/tree/acd97f13/games/local/my-orchard/publishing)。

| 类别 | 状态 | 文件、格式和交付顺序 | 本轮验证 |
| --- | --- | --- | --- |
| 游戏简介 | 已提供 | [中文版](copy/introduction.md) | 对照果园容量、成长、宠物、骑乘、划船、小屋与分享 |
| 一句话推荐语 | 已提供 | [推荐语](copy/tagline.md) | 核对绕树、樱桃、猫狗和星空 |
| 开发者的话 | 已提供 | [说明](copy/developer-note.md) | 核对采摘声音、宠物反馈、本地存档和日记可见范围 |
| 游戏图标 | 已提供 | [果园景观](icon/orchard.png)，1024×1024 PNG，2,221,058 B | 2026-12-20 内置 imagegen 原图 1254×1254，经 Lanczos 重采样。实测 RGB 三通道，无透明、白底、黑底、文字或预切圆角。以果树、通往茅屋的小径及山谷为主体，另验 [144×144 启动图](../creator/startup.png) |
| 宣传图 | 已提供 | [横图](promo/images/promo.jpg) 1920×1080 JPG，1,029,830 B。[竖版实录方封面](promo/images/cover.jpg) 1440×1440 JPG，1,112,591 B | 横版 1672×941、方版 1254×1254 原画，统一构图元素，按目标画幅重采样。金毛、橘猫、苹果和山谷保持一致。文字只有完整游戏名，无 App 图标 |
| 宣传片 | 已提供 | [果园日夜](promo/videos/orchard.mp4)，1280×720，32.50 秒，MP4，17,062,367 B | 16:9，H.264、AAC、30 帧。开头为标题插画，随后剪辑横屏逛园、桃花、杨桃、苹果、喝水、抛球、摸猫和星夜 |
| 游戏截图 | 已提供 | [1 樱桃](gameplay/screenshots/cherry.jpg) · [2 逛园](gameplay/screenshots/walk.jpg) · [3 山竹](gameplay/screenshots/mangosteen.jpg) · [4 桃花](gameplay/screenshots/blossom.jpg) · [5 叶脉与瓢虫](gameplay/screenshots/leaf.jpg) · [6 金毛喝水](gameplay/screenshots/dog.jpg) · [7 摸橘猫](gameplay/screenshots/cat.jpg) · [8 窗边日记](gameplay/screenshots/journal.jpg) · [9 骑乘](gameplay/screenshots/rider.jpg) · [10 泛舟](gameplay/screenshots/boat.jpg) | 10 张 720×1280 JPG，逐张解码与目视检查，最大 461,901 B。全幅为游戏实拍，不包含商店界面 |
| 游戏实机录屏 | 已提供 | [枝头采摘](gameplay/videos/picking.mp4)，720×1280，32.55 秒，MP4，17,410,933 B | 9:16，H.264、AAC、30 帧。从樱桃近景开始，前 5 秒内摘下两颗，再用「找果子」逐颗定位、手动摘下八颗，接着看瓢虫、切到桃树摘桃。无旁白、字幕或画中画 |

所有图像均解码核对格式、尺寸与内容。两段视频用 FFprobe 校验视频与音频流，用 FFmpeg 完整解码并按时间抽帧复看，未发现解码错误。画面来自 Windows 桌面 Chromium 的实际游戏与模拟触控，实录保留原声，宣传片使用游戏配乐 canopy。用独立浏览器存档布置可达的种植和宠物状态，关闭对系统剪贴板的写入。原始录制程序为 [capture.mjs](../tests/capture.mjs)。录制环境为桌面浏览器，未以手机实录标注。参考[素材授权与完整提示词](../docs/design/prompts.md)和 [18 个交付文件的 SHA-256](SHA256SUMS)。

## TapTap 草稿配置

2026-12-20 通过 [TapTap 版本发布后台](https://developer.taptap.cn/v3/492506/app/1182956/store/update) 配置应用 `1182956` 的版本 `V-20261219`。游戏名称为「我的果园」，类型为模拟，填写上表三份文案；使用果园景观图标（素材编号 `image-1549859`，已替换红苹果图标）、横版及方版宣传图、按上表顺序的 10 张截图、横版宣传片与竖版采摘录屏。推荐语为 21/25 字，后台确认宣传图 2 张、截图 10 张、视频 2 段，完成度为「完成 / 可提审」且已自动保存。两段视频上传成功并已生成缩略图。

2026-12-20 草稿配置时，开发者认证及隐私政策与隐私检测已过审，AI 接入声明及游戏适龄分级审核中，关联既有 H5 包体 `334483`（版本号 `891313`）。2026-12-21 复核后台已显示全部 4 项资质通过。

## 2026-12-21 审核反馈修订与重新提审

收到 TapTap 反馈「游戏简介、游戏包体涉及真实国家／地区名指代」。将八个地区按原 ID 依次更名为青竹湖畔、雪杉岭、紫香原、暖沙绿洲、松风湾、蓝花屿、翠雨林和绯枫溪，保留固定气候参数、园址 ID 和存档结构。宠物及锦鲤使用中性名称，简介同步调整。旧存档（含其他已开果园）与旧版天气服务返回的名字在客户端统一转换；服务端地区目录版本提升至 2，尚未部署该服务端变更。依用户确认，本轮保留原远景地标素材。复核已上传十张截图的顶部 HUD 与两段视频内容抽帧，未发现本次修订的旧地区名或品种名。

使用 `pnpm build:games --build-type production --target taptap-h5` 构建批次 `20261220T195210067Z-cabc29`，正式 HTTPS API 为 `https://api.nenggongzhiren.cn/small-games/v1`，广告及开发模式关闭。包体 `outputs/platform-packages/taptap-h5/game.zip`（13,814,982 B，SHA-256 `1cadd54a5ebe4f9a1e8c2e858bc07903ef1103dbc94da932afb36086e46b86a8`），上传源为同批次归档 ZIP。实际生产包逐个检查 JS、HTML、JSON 和 CSS 文本，确认旧地区名及本轮修改的旧品种名不存在。114 项游戏规则测试、服务端果园 5 项专项通过；在桌面 Chrome 的独立网络隔离环境中运行实际生产 ZIP，[查看八个地区](../docs/design/fictional-weather.png)，选择雪杉岭安家并验证进入果园后的天气标签。

北京时间 03:55:43 上传并创建竖屏 H5 版本，包体 ID `342173`、版本号 `908280`。指定版本发布页已自动保存新简介和新包体；提交确认框核对相同包体 ID、文件名、竖屏设置，平台预检查未发现内容风险，随后显示「已提交审核」「审核中」。仍等待最终审核结果及上线；本轮未提交微信或 TapTap 原生小游戏包体，也未进行手机真机测试。

## 图标更新验证

开发包批次 `20261220T153615728Z-96c9bf` 通过统一构建入口生成并同步至各渠道固定目录。三端启动图片 SHA-256 均为 `a43fa10b8140e724f4121bc9015835bd6c5721f91bae61ff734c20101c94f190`（144×144 PNG，51,022 B）。检查微信工程和 TapTap 小游戏 ZIP 中的 `first-screen.js` 均启用及引用新 `logo.png`，H5 ZIP 中的 `index.html` 与 `startup.png` 均对应新图标。将本批次实际 H5 ZIP 解压，在桌面 Chrome 390×844 触屏模拟中短暂挂起游戏脚本，截图核对[首次加载页](../docs/design/startup-h5.png)，随后恢复实际脚本并正常进入果园，未出现页面错误。本轮未做原生小游戏真机加载验证。

| 目标 | 本批次实际产物 |
| --- | --- |
| 微信小游戏 | `outputs/platform-packages/wechat-minigame/game`，Creator 3.8.8 首屏资源已核对 |
| TapTap 小游戏 | `outputs/platform-packages/taptap-minigame/game.zip`，14,065,706 B，SHA-256 `82ae51951aafd4499f2c69331f888a2c2549f0702ec1e5834f9667162a50c6ae` |
| TapTap H5 | `outputs/platform-packages/taptap-h5/game.zip`，13,793,901 B，SHA-256 `79615c4398040c44d6acda7225d34760ebcfa4949d6b9e94fe702bbc5f31784a` |

## 昼夜图标开发包

代码 `ae9a5bac`，构建批次 `20261220T154430991Z-385a69`。白天显示太阳、星夜显示月亮。[H5 与微信实拍](../docs/design/README.md#当前昼夜图标)验证自然昼夜及手动往返切换。110 项规则测试和 TapTap H5 包的浏览器流程通过；微信开发者工具模拟触摸通过。TapTap 原生包通过官方转换、ZIP 完整性及图标资源检查。微信工程的 248 个构建文件及两个 ZIP 与批次归档校验一致。三端为联网开发包，手机真机未测。

| 目标 | 本批次产物 |
| --- | --- |
| 微信小游戏 | `outputs/platform-packages/wechat-minigame/game`，主包 2,585,004 B，总计 19,205,489 B |
| TapTap 小游戏 | `outputs/platform-packages/taptap-minigame/game.zip`，14,085,329 B，SHA-256 `2900774a3fbc8c2e6d6debfe716de443b3672dbc06c116974b53529b9a838f72` |
| TapTap H5 | `outputs/platform-packages/taptap-h5/game.zip`，13,812,578 B，SHA-256 `4cc3af486084b793fe6710246ff74fe953e8ab46cc94806aa8c8d76985c1ea52` |

## 两侧快捷入口开发包

构建批次 `20261220T162816966Z-c33e1e`，来自包含独立启动图标更新的本地工作树。两侧八个入口改为居中的纯图标，手账、转盘保留奖励红点，底部保留文字，首次安家提示图标顺序。[H5 前后对照与微信实拍](../docs/design/README.md#果园两侧快捷入口)和 110 项规则测试通过。已检查实际 H5 包的首次提示及首页布局，微信开发者工具模拟触摸检查手账、转盘、图鉴与引导。TapTap 小游戏通过官方转换、ZIP 与新引导文本检查，未在原生客户端或真机运行。八类上架资料仍适用，18 份交付文件的 SHA-256 均与现有清单一致。

| 目标 | 最新本地开发包 |
| --- | --- |
| 微信小游戏 | `outputs/platform-packages/wechat-minigame/game`，与本批归档 248 个构建文件相符 |
| TapTap 小游戏 | `outputs/platform-packages/taptap-minigame/game.zip`，14,085,422 B，SHA-256 `acad0d96be71b49967062e8e7428a6c7f4dd1e38d35de817029f8dab70be6896` |
| TapTap H5 | `outputs/platform-packages/taptap-h5/game.zip`，13,812,663 B，SHA-256 `6c861d4217115465353b46ff1238f78b5ca2131220f8d97e6b1af17b62be165f` |

## 本地测试包与证据

此前玩法验收开发包批次 `20261220T150402841Z-32484b`。微信和 TapTap 接入同一 Docker 测试服的 HTTPS 入口，使用各渠道的本地游客身份。开发模式可用试用金币。未配置正式 AppID、账号授权或广告位，另开新园每处 1200 金币，天气节奏每次修改 45 金币。自动化覆盖广告完播、取消、重复回调和分地区视频计数。

| 目标 | 产物与检查 |
| --- | --- |
| 微信小游戏 | Creator 3.8.8。主包 2,593,706 B，资源分包 16,601,556 B，总计 19,195,262 B。固定目录 `outputs/platform-packages/wechat-minigame/game` 与归档 244 个构建文件逐个相符，保留本机私有配置。在当前包的隔离副本中用微信开发者工具模拟触控，检查[唤鸡鸭走近、停步和骑马启停](../docs/design/gait-wx.jpg)。此前记录有[原地转向看牧场和鱼塘](../docs/design/sight-wx.jpg)、[船上双视角和投喂](../docs/design/rowing-wx.jpg)及[骑乘、日记和排行榜](../docs/design/lake-wx.jpg)。 |
| TapTap 小游戏 | 官方转换及复包，`outputs/platform-packages/taptap-minigame/game.zip`，14,074,498 B。SHA-256 为 `bd4b239d2f491e2b1b79a0501a7acb079ecf0c5ba76afc0346c64e78374ea4b5`。在隔离环境加载本轮 ZIP 的启动代码，通过模拟的 Tap 请求桥访问测试服，游客登录、八地天气、榜单请求均返回 HTTP 200。 |
| TapTap H5 | `outputs/platform-packages/taptap-h5/game.zip`，13,802,667 B。SHA-256 为 `7d9daf608874c6957140104cc873a9ea5c45fd6c230b5de902e464656d964f0a`。解压本轮渠道包后在桌面 Chrome 模拟触控，验证蹲下看牧场、查看鸡鸭、唤白鸭、船上两种视角、靠岸、小屋和日记。采摘出售、猫狗取球、喝水、绕圈、换装和串门流程通过。此前在桌面 Chrome 中模拟触控，检查[横屏远景](../docs/design/sight-h5.jpg)、骑乘、参观、点赞、宠物指令、读榜重试与云端日记的备份、取回、清空。[Android 14 模拟器](../docs/design/lake-android.jpg)内的 Chrome 113 打开解压后的页面，复测图册、泛舟、靠岸、日记软键盘、云端往返与图形恢复。 |

两个 ZIP 均和批次归档逐字节校验。微信工程与两个 ZIP 均包含本轮鸡鸭步态与宠物避让后更新动作的代码。[鸡鸭前后对比](../docs/design/gait.mp4)使用固定机位的桌面 WebGL 场景。TapTap 原生客户端和手机真机未测。三端全部匹配手部模型、七份三维动物数据、六枚图标和六份新增声音文件的源文件哈希。小游戏优先用用户文件，容量允许时另存键值副本。H5 使用 IndexedDB 和站点私有文件。主存储不可用时，自动尝试另一种存储。日记另存到独立的本机记录，手动备份到当前账号。服务端以身份和修订号校验，访客、排行榜和分享码不读取日记。自动测试构造 15 座满地块果园与 48 篇表情日记，分别为 436,990 B 和 48,001 B，验证配额不足、并发写入、重载和旧版本冲突。使用浏览器限制站点仅剩 1 KiB 时，写入失败会保留草稿，恢复配额后可重试并重载。上架前仍需部署支持日记的服务端与网关，在平台核对登录、域名、键盘和真机性能。未上传渠道、未提审。

本轮替换上架与启动图标，复核 18 份交付文件的 SHA-256 均与清单一致。此前复核八类资料时，图片与视频全部解码，并抽帧核对两段视频；已替换樱桃、蜜桃、第三人称泛舟截图及手动采摘录屏。用新版网页在桌面 Chrome 模拟触控录制，使用独立存档。继续使用两张宣传图、横版宣传片和其余七张截图。另有[模拟器和浏览器实拍](../docs/design/README.md)及可重复录制的田园体验片段。
