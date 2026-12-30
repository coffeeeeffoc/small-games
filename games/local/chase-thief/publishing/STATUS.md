# 小贼哪里跑 · 上架资料

**2026-12-30 · 哔哩哔哩小游戏 IAA 联调**

测试包 v1.0.0（竖屏），独立 ZIP 的 SHA-256 前 12 位为 `ad7389bbbe39`。[联调批次与制品位置](../../../../docs/operations/bilibili-20261230.md) · [上架文案和试玩路径](copy/bilibili.md)。

第 1 关飞走的船票正常追捕，结算 86 米、失物 10、336 分，重试恢复三颗心并重新计分。

软著登记证及相关资质待提供，未取得正式 AppID，未上传、未提审。

## 2026-12-30 · TapTap dev1 候选（未提审）

[商店页](https://www.taptap.cn/app/1003107) · [17 款对照与验证范围](../../../../docs/operations/taptap-dev1-20261230.md)。仅供本地比较，线上版本和提审记录未变。

实录闪过上一局结算。启动时慢音频会拖住开始按钮。网页不再等待 14 段可选音频再开放操作，晚到的音乐就绪后按设置播放。

实录先放越障，去掉开头上一场的结算，图集先跳跃再下滑。从已有实录剪去开头约 0.2 秒的上局结算，保留原声。

- 文案　[一句话](copy/taptap/20261230/tagline.md)、[游戏介绍](copy/taptap/20261230/introduction.md)、[开发者的话](copy/taptap/20261230/developer-note.md)
- 图标　[PNG 1024×1024](icon/harbor.png)
- 宣传图　[JPG 1440×1440](promo/images/harbor-square.jpg)、[JPG 1920×1080](promo/images/harbor-wide.jpg)
- 游戏截图　[1 · JPG 720×1280](gameplay/screenshots/harbor-01-overpass.jpg)、[2 · JPG 720×1280](gameplay/screenshots/harbor-02-slide.jpg)、[3 · JPG 720×1280](gameplay/screenshots/harbor-05-pursuit.jpg)、[4 · JPG 720×1280](gameplay/screenshots/harbor-03-duel.jpg)、[5 · JPG 720×1280](gameplay/screenshots/harbor-08-lighthouse.jpg)、[6 · JPG 720×1280](gameplay/screenshots/harbor-07-recapture.jpg)
- 实机录屏　[MP4 720×1280 · 29.40 秒 · 新](gameplay/videos/taptap/harbor-opening-720x1280.mp4)
- 宣传片　[MP4 1280×720 · 26.67 秒](promo/videos/harbor-race-1280x720.mp4)

本轮已提供并逐件核对以上八类。图片读取尺寸并看图，视频解码并抽帧，沿用素材保留原始录制环境。图集按建议顺序排列。

TapTap H5 测试包 · SakuraFrp · 批次 `20261229T174532486Z-4b378d` · SHA-256 `56cd726ed5cc53a2cba48c9a693ce3181babfde6420771927bfb707aeff46abd`。

Chrome 触控验证通过。模拟 14 段音频都未返回，已能开始追捕、上滑跳跃并前进。开发模式和广告关闭，未在 TapTap 客户端、真机或生产服验证。

**2026-12-27 · TapTap H5 顶部适配**

[TapTap 后台](https://developer.taptap.cn/v3/492506/app/1003107/store/update) `V-20261226`，H5 `999829`，包体 `388340`，已上线。另处理 WebGL 改变尺寸后的贴图失效。普通 Web 复测改变窗口大小后仍可见，微信保留原贴图生命周期。

源码 `571b035dcd2b`，批次 `20261226T165345235Z-72dc10`。归档 `outputs/archives/20261227-388340/game.zip`。ZIP 的 SHA-256 为 `9bd9f66005770fbc322cffc170d47ce7ae70677f2f1e13ae465541123fcc6cd1`。Chromium 离线检查四档竖屏的右上与居中胶囊，另测无菜单定位和普通浏览器。沿用已有八类上架资料，本次未测真机、实际广告或生产联机。

## 2026-12-24 晴港海岸 · TapTap H5 已提交复审

北京时间 02:54，[TapTap 版本发布页](https://developer.taptap.cn/v3/492506/app/1003107/store/update)显示《小贼哪里跑》`V-20261224` **审核中**，原提交按钮变为“撤销审核”。保留“过审后立即发布”。原线上版本的“素材审核未通过”提醒仍在，以上为新版本提交后的状态，后续审核结论以平台为准。

- 开发者 `492506`，应用 `1003107`。本次针对场景道具细度、重复街景、材质光影、UI 主题和追距层级改版，见[新旧画面对照](../docs/design/harbor/tide/before-after.jpg)、[五页构图与成品](../docs/design/harbor/tide/compare.html)和[测试记录](../docs/design/harbor/tide/validation.md)。
- H5 版本 `950933`，包体 ID `362721`，文件名 `game.zip`。发布确认框显示竖屏、最低库版本 2.4.0、5.217 MB、小游戏广告开启，Android 和 iOS 沿用正式上线。平台自动保存后重新加载，核对了简介、开发者的话、包体、九张截图顺序和两段视频，再提交智能预审和正式审核。
- 单游戏生产批次 `20261223T183224714Z-fbbccb`。本地基准与当时的 `origin/dev` 均为 `c53ac4f496c5ae907f8fc56997e5efc80df060f7`，包含未提交的本游戏改版。H5 制品摘要 `040261bf4944b390a8c26ec9b70b7c583541cc5a5dd4a38622be36148f5fe058`。ZIP 共 5,470,046 字节、73 个文件，SHA-256 为 `f2a92fd36e63a12bcf044a97f88bef45591ac966502af5c03fe4215b3130efc9`。本机留存 `outputs/delivery/f2a92fd3/game.zip` 与 `build.json`，固定构建目录为 `outputs/platform-packages/taptap-h5/`。
- 正式 HTTPS API，开发模式关闭，宿主激励广告位 `1065042` 取自本次 TapTap MCP 核对。游客登录与元数据正常，生产社区、排行及钱包返回 `GAME_DISABLED`。本机追捕、无尽、电脑和同机竞速可玩，本机与在线档案分离。商店未承诺线上匹配。隔离环境双人联机通过，未启用生产联机。广告测试使用外置模拟 SDK，未验真实宿主和实体手机。

### 本轮八类资料

| 类别 | 本轮核验与平台关联 |
| --- | --- |
| 游戏简介 | 已提供并更新[简介](copy/introduction.md)，写明三街区、18 关与同机交棒 |
| 首页推荐语 | 已提供并保留[推荐语](copy/tagline.md) |
| 开发者的话 | 已提供并更新[开发手记](copy/developer-note.md)，补充港口场景和追距改版 |
| 游戏图标 | 已提供并保留[图标](icon/harbor.png)，1024×1024 PNG |
| 宣传图 | 已提供并保留[横图](promo/images/harbor-wide.jpg) 1920×1080 和[方图](promo/images/harbor-square.jpg) 1440×1440 |
| 宣传视频 | 已提供并替换[横版宣传片](promo/videos/harbor-race-1280x720.mp4)，平台 `6324991`，1280×720、26.67 秒，跨栏、岔路和双人竞速分别剪辑 |
| 游戏截图 | 已提供并替换 9 张 720×1280 JPEG，旧图只从本轮草稿移除，保留在平台素材库。新截图及顺序见下表 |
| 游戏实机录屏 | 已提供并替换[第 18 关连续实录](gameplay/videos/harbor-chase-720x1280.mp4)，平台 `6325005`，720×1280、29.60 秒，保留游戏声音，前 5 秒进入追逐 |

两段均为 MP4、H.264、yuv420p、30 fps、AAC。按本应用 H5 素材库提示核对横片 16:9 且至少 15 秒、录屏 15 秒至 30 分钟、截图 3 至 10 张且同一比例。浏览器触屏模拟实际运行，未使用概念图替代游戏截图。17 个文件的尺寸、校验值、视频时长和录制关卡见[本轮清单](media-manifest.json)，其中日期为 UTC。

| 顺序 | 实际画面 | TapTap 图片 ID |
| --- | --- | --- |
| 1 | [跨栏](gameplay/screenshots/harbor-01-overpass.jpg) | 1659854 |
| 2 | [同道竞速](gameplay/screenshots/harbor-03-duel.jpg) | 1659856 |
| 3 | [滑铲](gameplay/screenshots/harbor-02-slide.jpg) | 1659859 |
| 4 | [岔路](gameplay/screenshots/harbor-04-fork.jpg) | 1659857 |
| 5 | [追击](gameplay/screenshots/harbor-05-pursuit.jpg) | 1659858 |
| 6 | [灯塔海岸](gameplay/screenshots/harbor-08-lighthouse.jpg) | 1659852 |
| 7 | [最后冲刺](gameplay/screenshots/harbor-06-finish.jpg) | 1659855 |
| 8 | [满星追回](gameplay/screenshots/harbor-07-recapture.jpg) | 1659853 |
| 9 | [委托航图](gameplay/screenshots/harbor-09-map.jpg) | 1659860 |

下文为历史记录。同名媒体路径现已更新到本轮，旧文件可从当时的 Git 版本取回。

## 2026-12-22 TapTap H5 生产候选

- 原应用 `1003107`（开发者 `492506`），广告变现已生效，TapTap MCP 当次返回竖屏广告位 `1054324`。沿用无尽局暂停页的可选五秒碰撞保护奖励，正常玩法与免费重试可用。
- 生产构建批次 `20261222T035757932Z-e8ed21`，固定包 `outputs/platform-packages/taptap-h5/game.zip`，SHA-256 `3f5ccd3ceb9d86c3da9ccbf23ad91d0c817722430c75079a69449873463e967a`。正式 HTTPS API、开发模式关闭、真实宿主广告开启；源 HEAD `f022ed93fcf4`，构建记录包含工作区其他未提交改动。
- 已上传原应用，H5 包体版本 `924674`，竖屏，发布草稿已关联。更新简介、推荐语、开发者的话、新图标、两版封面、七张当前截图及两段视频，旧截图从草稿移除。发布方式显示过审后立即发布。小游戏备案以该包体提交，目前审核中。原创意工坊关卡应用仍需备案审核通过及开发者激励协议签署后完成独立游戏升级，方可设置上线状态并提交版本审核。
- 从正式 ZIP 逐文件核对 64 个摘要，Chromium 模拟 TapTap H5 页面首屏正常、开发模式关闭，无页面错误；生产游客接口返回 `422 INVALID_INPUT`，联机未通过。schema8 生产统一候选已准备，部署预检因其他未过期运行记录返回 `ACTIVE_GAME`，正式服务仍需升级及启用后复验。真实 TapTap 广告播放尚未验收。

## 2026-12-22 晴港飞追 1.0.0

`chase-thief` · 本次资料取自 1.0.0。北京时间 12 月 22 日核对，清单日期为 UTC。开发测试用途，未上传渠道，未提交审核。

| 类别         | 状态   | 内容与验证                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------ | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 游戏简介     | 已提供 | [简介](copy/introduction.md)，核对 18 份委托、三街区、620 米竞速和换装                                                                                                                                                                                                                                                                                                                                             |
| 一句话推荐语 | 已提供 | [追上橙衣小贼，只差一次漂亮的冲刺！](copy/tagline.md)                                                                                                                                                                                                                                                                                                                                                              |
| 开发者的话   | 已提供 | [开发手记](copy/developer-note.md)，说明追距、交棒和公平性                                                                                                                                                                                                                                                                                                                                                         |
| 游戏图标     | 已提供 | [晴港图标](icon/harbor.png)，1024×1024 PNG，按实际头像尺寸复查                                                                                                                                                                                                                                                                                                                                                     |
| 宣传图       | 已提供 | [横版](promo/images/harbor-wide.jpg) 1920×1080、[方版](promo/images/harbor-square.jpg) 1440×1440，JPEG，仅含标题，核对构图、标题及文件大小                                                                                                                                                                                                                                                                         |
| 宣传视频     | 已提供 | [晴港追逐宣传片](promo/videos/harbor-race-1280x720.mp4)，1280×720，26.67 秒，横版剪辑，含插画、追捕、双人同赛道竞速和游戏配乐                                                                                                                                                                                                                                                                                      |
| 实际游戏截图 | 已提供 | 7 张 720×1280 JPEG，逐张检查原画面。[跨栏](gameplay/screenshots/harbor-01-overpass.jpg) · [滑铲](gameplay/screenshots/harbor-02-slide.jpg) · [竞速](gameplay/screenshots/harbor-03-duel.jpg) · [岔路](gameplay/screenshots/harbor-04-fork.jpg) · [追击](gameplay/screenshots/harbor-05-pursuit.jpg) · [冲线](gameplay/screenshots/harbor-06-finish.jpg) · [追回失物](gameplay/screenshots/harbor-07-recapture.jpg) |
| 实际游戏录屏 | 已提供 | [第 18 关全城追缉](gameplay/videos/harbor-chase-720x1280.mp4)，720×1280，29.60 秒。完整连续一局，原速，保留游戏声音                                                                                                                                                                                                                                                                                                |

两段 MP4 均为 H.264/yuv420p、30 fps、AAC。使用 FFprobe 核对规格、Edge 从头播放至结束并抽帧查看。实际游戏截图与竖版实录来自 Chromium 模拟触屏的非开发 Web 版本，未使用无敌、跳关或改时。横版宣传片另行剪辑。逐文件字节数、SHA-256、录制版本、关卡结果见[媒体清单](media-manifest.json)。[美术来源](../docs/design/harbor/art.md)和[验收记录](../docs/design/harbor/validation.md)区分浏览器、隔离服务和微信开发者工具验证。

本次微信小游戏和 TapTap H5 均为测试包。未配置正式广告位，激励入口随构建关闭。微信使用游客预览身份。联网部分需要目标服务部署对应运行库、后管迁移并启用游戏。未验证正式域名、实体手机、原生 TapTap 宿主或真实广告。

### 共享 Docker 测试服联调（2026-12-22）

- 已备份并升级本地共享 PostgreSQL，应用运行库 028 与控制库 008，后管发布游戏开放策略（版本 3），保留其他游戏策略。SakuraFrp 公网 [试玩入口](https://nas.hc2a5c9f0.nyat.app:29549/games-test/play/chase-thief/) 已更新为本次 TapTap H5 制品。共享服务、管理端与 12 款试玩入口检查通过。
- 在公网入口使用两份独立 Chromium 触屏访客档案，完成好友申请、接受、约战、房主刷新返房、双方准备、有效竞速结算、再战冲线及积分榜。首关正式成绩经服务端验分入榜。后管公告版本 2 发布 76 金币测试补给，玩家领取、重新进入信箱和不同请求号重复领取均未重复增加余额。补给领取截止北京时间 2026-12-23 11:33。
- 构建批次 `20261222T032914617Z-eaf950` 同时生成微信游客预览包及 TapTap H5 测试包，均开启共享联机，使用上述 SakuraFrp origin 的 `/games-test/api/competition/v1`，关闭开发模式及广告。当时的固定目录为 `outputs/platform-packages/wechat-minigame/game/`、`outputs/platform-packages/taptap-h5/game.zip`，其中 H5 固定路径现已更新为上方生产包。测试 H5 SHA-256 为 `cc62f9015c0e0102ee3b335c384e1e3adad5a596045f90b94ae1c798dc4fc45a`，部署的 64 个 ZIP 文件均核对摘要。微信主包 2,508,638 字节，总计 6,248,134 字节。
- 微信开发者工具使用本次制品的独立测试副本直接连接 SakuraFrp，确认游客上线、公告读取、补偿领取及重复领取入口关闭、对战积分榜、商店试跑、无尽玩法、暂停、设置和竞速陪练。采用游客测试 AppID、关闭工具域名校验。尚未上传平台或提交审核，实体手机与 TapTap 宿主仍待验证。八类上架资料沿用本节上方清单。

以下是旧版记录。此前仅保存本地的交付约定及素材位置对应 2026-10-27 当轮。

## 2026-12-19 Web 联机演练

0.2.0 的 Web 制品 SHA-256 为 `956ade33ee7e4a2e72f1838b29e51d590dc2b4681d280690374bbd1870c2b773`。加载图标和街景图集改为无损 WebP，逐张解码后像素与 PNG 一致。保留以下八类资料及本地交付约定。31 项测试及 Chromium 三个街区触控、离线存档回归通过。好友挑战通过测试大厅生成限时链接，按本机记录对比，不作为公开排名。未上传渠道。

## 2026-10-27 历史交付

首页、配色和人物更新；Game ID 与版本仍为 `chase-thief` / 0.2.0。当前 Cocos 3.8.8 source-Web 制品 SHA-256：`f5d7029d46d42b3eff8127baff26de57af2db31df2eaaa18b29f946c302f76c8`。玩法、存档及奖励契约保留。

用户要求本轮宣传和录制素材仅保存在本地，不提交 Git。统一交付目录为仓库根目录 `outputs/chase-thief/delivery-2026-10-27/`；下表路径均相对该目录。新克隆不会包含这些文件，旧日期素材保留作历史记录。

| 类别         | 当前状态与位置                                                                                                                                                                                                                                                                                      |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 游戏简介     | 复用 `publishing/copy/introduction.md`，标题与三街区追逐玩法仍适用                                                                                                                                                                                                                                  |
| 一句话推荐语 | 复用 `publishing/copy/tagline.md`                                                                                                                                                                                                                                                                   |
| 开发者的话   | 复用 `publishing/copy/developer-note.md`                                                                                                                                                                                                                                                            |
| 游戏图标     | 复用 `publishing/icon/city-chase-icon.png`，不放进宣传图                                                                                                                                                                                                                                            |
| 宣传图       | `images/chase-thief-landscape-1920x1080.png`，1920×1080 PNG，2,553,523 bytes；`images/chase-thief-square-1440x1440.png`，1440×1440 PNG，2,545,609 bytes，用于竖版实录封面。两图仅含游戏标题，无图标或界面拼贴，蓝衣追逐者、橙衣小贼、骑楼街景、跨栏动作和标题风格一致；最终尺寸由生成原图规范化导出 |
| 宣传视频     | `video/chase-thief-trailer-1280x720.mp4`，1280×720、16:9、30 fps、22 秒，H.264/yuv420p + AAC，16,507,575 bytes；游戏资产重新编排分镜，与实录不同                                                                                                                                                    |
| 实际游戏截图 | `gameplay/home-600x1300.png`、`gameplay/chase-600x1300.png`，普通模式当前制品截图                                                                                                                                                                                                                   |
| 实际游戏录屏 | `gameplay/chase-thief-gameplay-600x1300.mp4`，600×1300、6:13、30 fps、37.97 秒，H.264/yuv420p，无声，21,078,206 bytes；Windows Chromium 真实运行和输入，无开发跳段、无敌或计时修改                                                                                                                  |

四份成品的尺寸、大小、SHA-256 和 Edge 连续播放结果记录于本地 `media-manifest.json`；两段视频完整解码及抽帧检查通过。`gameplay/recording.json` 和 `browser-report.json` 记录相同游戏制品身份。制作来源见 [ASSETS.md](../assets/ASSETS.md)，代码与消费者验证见[当前验收](../docs/design/endless-city-2026-10-22/verification/README.md)。本次尚未代用户上传新封面或提交审核；未验证物理手机/原生渠道及真实广告库存。

2026-10-27 方版封面更正：用户补充“已上传竖版实录，需额外 1:1 封面”，最低尺寸改为 1440×1440；原 1024×1024 仅保留本地历史文件，不再列为当前合格成品。用内置 imagegen 参考两张原宣传图重绘方图，输出 1254×1254，再经 Lanczos 规范化为 1440×1440；不是原生 1440 像素生成。已打开最终文件检查标题、清晰度、无图标及两种画幅核心视觉一致，并核验 PNG/RGB、1:1 和低于 4 MB。横图及宣传视频继续复用。完整用途、技术规格、内容限制和逐项验收统一维护在[上架资料规范](../../../../docs/game-publishing.md#宣传图)与[宣传片要求](../../../../docs/game-publishing.md#宣传片)，不以本表摘要代替。

## 2026-10-25 历史交付

- Game ID：`chase-thief`；更新：2026-10-25；版本：0.2.0，名称与街区视觉维护版。
- 源码与运行制品身份：[构建清单](../docs/design/endless-city-2026-10-22/verification/build-info.json)，artifact SHA-256：`d2bcba76ff670bddfcc38b81c0fdd553dd1dd6621c882fe2d795a4a030cd8ccc`；浏览器报告和实际录像记录相同制品身份。
- 当前交付：Cocos Engine 3.8.8 source-Web，竖屏浏览器版。开始、三街区选择预览、正常操作、失败结算、保存纪录与重试闭环已验证。
- 当前阶段：基础素材已提供，未上传、未提交审核、未上线。下一步为物理手机和目标渠道验收；基础概念宣传图不等于符合渠道最终物料规格。

| 类别         | 状态   | 当前文件、规格与核验                                                                                                                                                                                                                                                                                                                                                                                               |
| ------------ | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 游戏简介     | 已提供 | [introduction.md](copy/introduction.md)，UTF-8；新名称、三街区特色与无尽追逐玩法，2026-10-25 对照运行核验                                                                                                                                                                                                                                                                                                          |
| 一句话推荐语 | 已提供 | [tagline.md](copy/tagline.md)，UTF-8；“穿街过巷，一路追下去。”，核验后复用                                                                                                                                                                                                                                                                                                                                         |
| 开发者的话   | 已提供 | [developer-note.md](copy/developer-note.md)，UTF-8；补充街区差异及操作规则稳定的设计选择                                                                                                                                                                                                                                                                                                                           |
| 游戏图标     | 已提供 | [city-chase-icon.png](icon/city-chase-icon.png)，1254×1254 PNG；无旧名称，打开核验后复用原 AI 图标                                                                                                                                                                                                                                                                                                                 |
| 宣传图       | 已提供 | [三街区概念画板](promo/images/city-chase-concept-board.png)，1199×1312 PNG；内置 imagegen 根据实机参考生成，明确为概念素材，细节不作为实机证据                                                                                                                                                                                                                                                                     |
| 宣传视频     | 已提供 | [三街区宣传片](promo/videos/city-chase-promo-390x844.mp4)，390×844 H.264 MP4，24 秒，无声；新实录中三个街区各选 8 秒原速剪辑，加新名称标题；完整解码与抽帧核验                                                                                                                                                                                                                                                     |
| 实际游戏截图 | 已提供 | [首页](gameplay/screenshots/home-390x844.png)、[追逐](gameplay/screenshots/chase-390x844.png)、[选择](gameplay/screenshots/districts-390x844.png)、[结算](gameplay/screenshots/result-390x844.png)、[骑楼街](gameplay/screenshots/district-old-town.png)、[居民巷](gameplay/screenshots/district-alley.png)、[集市](gameplay/screenshots/district-market.png)；均为390×844 PNG，来自当前普通模式 Chromium 生产制品 |
| 实际游戏录屏 | 已提供 | [连续追逐](gameplay/videos/city-chase-390x844.webm)，390×844 VP8 WebM，41.76 秒，无声；普通模式真实输入，无开发跳段，游玩约42秒到650米，耐力3；[环境与终态](gameplay/videos/recording.json)                                                                                                                                                                                                                        |

八类资料于2026-10-25逐项核验；视频经 ffprobe、完整解码及抽帧检查，图片打开检查，尺寸、字节数与 SHA-256 见 [media-manifest.json](media-manifest.json)。实录环境为 Windows Chromium 156.0.8078.47，不代表物理手机或原生小游戏。素材来源见 [ASSETS.md](../assets/ASSETS.md)，概念生成提示词见[当前方案](../docs/design/endless-city-2026-10-22/plan.md)。

暂停页可完整观看后获得五秒普通碰撞保护，每局一次；只在游玩时递减，沟壑仍须跳跃，辅助局不保存纪录。奖励逻辑未改变，完成、取消、失败、迟到回调与纪录隔离测试通过；本轮没有验证真实广告库存。[奖励设计与验证边界](../docs/design/rewards-2026-10-24.md)。

2026-10-27 广告核对：用户确认 App 1003107（Developer 492506），MCP 已确认广告生效；方向读取失败，未返回可用广告位，当时尚未填写广告位。本次未生成广告开启包；[应用映射与阻塞记录](../../../../docs/operations/taptap-rewarded-ads.md#五款应用核对与-mcp-阻塞2026-10-27)。八类基础资料的本地链接及图像/视频规格已核对，原素材保留；现有截图分辨率、宣传视频或实录规格仍须按目标渠道调整，不表示可直接提审。

2026-10-27重试：MCP仍缺方向，未返回广告位。用户随后在根配置手工填写 1054324，本会话保留该编辑；上次五款批次的结构预检显示广告开启，但该ID尚无本应用本次MCP查询证据，未生成新的广告包或验证真实宿主。
