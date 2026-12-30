# 子弹花园 · 晨露温室上架资料

**2026-12-30 · 哔哩哔哩小游戏 IAA 联调**

测试包 v1.0.0（竖屏），独立 ZIP 的 SHA-256 前 12 位为 `ab0794ff457f`。[联调批次与制品位置](../../../../docs/operations/bilibili-20261230.md) · [上架文案和试玩路径](copy/bilibili.md)。

开始冒险 → 滑动并冲刺，倒计时 1:00→0:50，击退 3，冲刺冷却 2.4 秒。接入频道奖励端口后重新编译，实测击退 4 次并暂停，显示「继续战斗」。

软著登记证及相关资质待提供，未取得正式 AppID，未上传、未提审。

## 2026-12-30 · TapTap dev1 候选（未提审）

[商店页](https://www.taptap.cn/app/1000882) · [17 款对照与验证范围](../../../../docs/operations/taptap-dev1-20261230.md)。仅供本地比较，线上版本和提审记录未变。

空场图看不出弹幕密度。玩家观察几秒才滑动，可能错过按时间消失的提示。首次滑动后留出时间说明自动开火，技能蓄满时优先提示拖放，提示同步给读屏。

战斗密集帧做第一张，展示走位和技能覆盖，撤掉空场截图。

- 文案　[一句话](copy/taptap/20261230/tagline.md)、[游戏介绍](copy/taptap/20261230/introduction.md)、[开发者的话](copy/taptap/20261230/developer-note.md)
- 图标　[PNG 1024×1024](icon/dew.png)
- 宣传图　[JPG 1440×1440](promo/images/dew-square.jpg)、[JPG 1920×1080](promo/images/dew-wide.jpg)
- 游戏截图　[1 · JPG 720×1280](gameplay/screenshots/dew/dew-03.jpg)、[2 · JPG 720×1280](gameplay/screenshots/dew/dew-04.jpg)、[3 · JPG 720×1280](gameplay/screenshots/dew/dew-01.jpg)、[4 · JPG 720×1280](gameplay/screenshots/dew/dew-06.jpg)、[5 · JPG 720×1280](gameplay/screenshots/dew/dew-05.jpg)
- 实机录屏　[MP4 720×1280 · 41.50 秒](gameplay/videos/dew-garden.mp4)
- 宣传片　[MP4 1920×1080 · 26.00 秒](promo/videos/dew-trailer.mp4)

本轮已提供并逐件核对以上八类。图片读取尺寸并看图，视频解码并抽帧，沿用素材保留原始录制环境。图集按建议顺序排列。

TapTap H5 测试包 · 单机 · 批次 `20261229T183358648Z-3be489` · SHA-256 `c9b6c923f37a5568e15665c54d8e8d17d9cc260b46a090c3203e7eaa5814651e`。

Chrome 触控验证通过。等 3 秒再移动仍收到自动开火提示，点按冲刺。另用挑战局蓄满技能并拖放一次。开发模式和广告关闭，未在 TapTap 客户端、真机或生产服验证。

**2026-12-27 · TapTap 胶囊位置延迟更新**

[TapTap 后台](https://developer.taptap.cn/v3/492506/app/1000882/store/update) `V-20261227`，H5 `1000774`，包体 `388856`，已上线。

在 390×844、DPR 3.5 的 Chromium 环境打开正式 ZIP，先不提供菜单信息，再由宿主模拟回调将胶囊切换到右上、居中、右上。未改变视口尺寸，设置按钮左边界随之移至 232 → 331 → 232 px，避开胶囊与 44 px 状态栏。另在右上和居中两种布局中实点打开设置。未做真机验证。

源码 `ca48dabe56dc`，批次 `20261226T180637995Z-be5913`。归档 `outputs/archives/20261227-388856/game.zip`。ZIP 的 SHA-256 为 `3014fc571d0c2a90fc434379fcd8856f1b6d168eb22880d7b3623973e33f9a94`。

**2026-12-27 · TapTap H5 顶部适配**

[TapTap 后台](https://developer.taptap.cn/v3/492506/app/1000882/store/update) `V-20261226`，H5 `999842`，包体 `388338`，已上线。窄屏顶部按钮与页面标题按可用空间排布，右上和居中两种菜单位置均已回归。

源码 `571b035dcd2b`，批次 `20261226T165355733Z-bf03bb`。归档 `outputs/archives/20261227-388338/game.zip`。ZIP 的 SHA-256 为 `aa73abde6470ff84fd350505e4bbe7b72cb35fcd259b1032c09b8ff93c067a34`。Chromium 离线检查四档竖屏的右上与居中胶囊，另测无菜单定位和普通浏览器。沿用已有八类上架资料，本次未测真机、实际广告或生产联机。

2026-12-25，北京时间。游戏 `bullet-garden`，TapTap H5，竖屏。[店铺提审页](https://developer.taptap.cn/v3/492506/app/1000882/store/update)对应上海能工智人科技有限公司的应用 1000882。V-20261225 沿用 Android、iOS、试玩和过审后立即发布的设置。

## 12 月 25 日操作与任务版

- **V-20261225 已于北京时间 13:48 审核通过并自动上线。** [版本记录](https://developer.taptap.cn/v3/492506/app/1000882/store/version-records)显示 13:36 创建新版本，13:39 更新游戏、提交审核，13:48 依次记录审核通过和游戏上线。
- 13:49 核对[包体库](https://developer.taptap.cn/v3/492506/app/1000882/store/packages/h5)，当前线上版本为 `971563`，文件名含 `72319d7a`，上一版 `955127` 已转为历史版本。[玩家页](https://www.taptap.cn/app/1000882?os=android)显示「测试」、12+、六张截图及「打开 APP 试玩」入口。
- 提审记录所在提交 `cf2264a363881d45d96f7be2ad05fa75f8537b34` 相对 `37972394bdbd4a52be6ad48f3dedd215c15f0625` 的本地增量验证通过。范围仅含子弹花园，覆盖类型、187 项游戏测试、独立触屏入口、大厅嵌入和返回。
- [包体库](https://developer.taptap.cn/v3/492506/app/1000882/store/packages/h5)已上传 `bullet-garden-feedback-72319d7a-taptap-h5-production.zip`，包体 ID `373567`，H5 版本 `971563`，竖屏，6.134 MB，最低库版本 2.4.0。草稿最初选中旧包，改选新包后重新载入，确认单核对了编号、文件名、方向、小游戏广告开启、12 周岁以上和简体中文。首次预审后仍是新草稿，确认未提交再操作，日志仅出现一次提交。
- 本版加入跟手方向盘、技能点按说明和任务进度，见[操作验证](../docs/design/dew/validation.md)。复核八类上架资料的 14 个文件，文本和媒体哈希与[原清单](dew-media.json)一致，图像及两段视频通过解码。沿用已通过的 4 项资质、图标、文案、2 张宣传图、6 张截图和 2 条视频。原录屏未展示新增方向盘。
- 在仅含本次改动的干净工作树 `8add935c7b408aadc3e1a6a836a2212ef217e7c3` 上使用 `bullet-garden` 预设，校验 Creator 3.8.8 成品与源码指纹 `5834384784123c233dd38534f0e79bedd87dcd4a547a1fe6d56e891616176c78` 后执行 `pnpm build:games --target taptap-h5 --build-type production`。批次 `20261225T053145874Z-db99cc`，6,432,239 字节，SHA-256 为 `72319d7a43e9ac6153cb1cefaaeae08afcd1ced53a25af255d34c5bd751fea68`。归档、固定副本、上传文件一致，入口 `dist/index.html`，66 个文件与清单逐项匹配。开发模式和业务服务关闭，无后端变更。
- 本应用的广告状态和接入指南均返回竖屏激励位 `1065042`。从上传 ZIP 解压运行任务与技能反馈、滑动、多指、演练、390×844 下 34 个界面状态及激励回调测试。无 SDK 时可免费结算。模拟 SDK 下补给、复苏、提前关闭、重复回调、切后台和取消等待均通过。未在手机 TapTap 宿主验证库存、播放或到账。

## 12 月 24 日滑动操作版

- 基本闭环已成立。玩家选关，滑动屏幕走位，点按闪电按钮冲刺，花枪自动射击，升级选择植物或弹芯，拖动释放技能。清场后结算，失败可重试。可返回营地培养能力，或用相同装备比一次 30 秒花枪挑战。见[操作与验证](../docs/design/dew/validation.md)。
- 每局开场默认显示「滑动屏幕移动，松手停下」。首次移动或 5 秒后提示收起，在设置里关闭新手提示可不再显示。本版重新拍摄六张截图及两段视频，采集所用 Creator 3.8.8 web-mobile 源指纹为 `e15b8e02e7a3c7988ac4ce00db15c9bc3f14ef1e509f2ced98b10b2dcee42909`。文件大小、SHA-256、平台素材编号及拍摄场次见[逐项清单](dew-media.json)，文本按 Git 中的 UTF-8、LF 字节计算。
- **滑动操作版已于北京时间 13:31 审核通过并自动上线**。[版本记录](https://developer.taptap.cn/v3/492506/app/1000882/store/version-records)显示 V-20261224 已上线，H5 版本号 `955127`。上一版 V-20261025 于 12:01 审核通过并自动上线，H5 版本号 953718，见[首版上线记录](https://github.com/coffeeeeffoc/small-games/blob/b86ffe58e52f330f8f08960887abb15777b8e810/games/local/bullet-garden/publishing/STATUS.md)。
- 下一步可在手机 TapTap 内核对广告库存、完整播放和奖励到账。此项需宿主的实际广告回调，网页模拟不能确认。

## 两版沿用的八类资料

| 类别 | 状态 | 文件与规格 | 2026-12-24 核验 |
| --- | --- | --- | --- |
| 游戏简介 | 已提供 | [玩法与内容](copy/introduction.md) | 对照可玩关卡、演练、同机与花签规则，已在店铺核对 |
| 一句话推荐语 | 已提供 | [花枪与走位](copy/tagline.md) | 店铺保存后核对文字 |
| 开发者的话 | 已提供 | [给守园人的话](copy/developer-note.md) | 对照技能组合与左右手设置 |
| 图标 | 已提供 | [白雏菊守园人](icon/dew.png)，1024×1024，不透明 PNG | 解码确认无透明通道，核对店铺预览 |
| 宣传图 | 已提供 | [横图](promo/images/dew-wide.jpg) 1920×1080、[方图](promo/images/dew-square.jpg) 1440×1440，JPEG | 独立构图，横版宣传片以横图开场 |
| 宣传视频 | 已提供 | [晨露温室宣传片](promo/videos/dew-trailer.mp4)，1920×1080，26 秒 | 片头片尾使用主视觉，中段为三场各 7 秒实玩剪辑，采用游戏原声音乐 |
| 游戏内截图 | 已提供 | [花枪挑战](gameplay/screenshots/dew/dew-01.jpg)、[开场滑动提示](gameplay/screenshots/dew/dew-02.jpg)、[花园瞄准](gameplay/screenshots/dew/dew-03.jpg)、[云上射击](gameplay/screenshots/dew/dew-04.jpg)、[局内强化](gameplay/screenshots/dew/dew-05.jpg)、[月下交战](gameplay/screenshots/dew/dew-06.jpg)，均为 720×1280 JPEG | Chromium 触屏模拟运行 Creator 成品，已逐张核对画面并按顺序选择 |
| 游戏内视频 | 已提供 | [连续守园实录](gameplay/videos/dew-garden.mp4)，720×1280，41.5 秒 | 同一场次，截取 0.20 至 41.70 秒，保留游戏音轨和画幅，平台显示 00:42 |

## 采集与核验

- [采集脚本](../tests/capture-dew.mjs)从指定的本地进度进入游戏，用实际触摸输入操控角色和技能。四场素材分别取自 `heartgarden`、`terraces`、`skyreach`、`wetland`。使用桌面浏览器触屏模拟，未据此认定手机真机或原生宿主通过。
- 两个 MP4 均是 H.264、30 fps、双声道 AAC 48 kHz。已用 ffprobe 核对规格，用 FFmpeg 完整解码、检查黑屏与音量并逐秒检查画面。两段视频分别为 780 帧和 1245 帧。图像来源见[原画指令](../docs/design/dew/prompts.md)。
- 温室首版的截图与视频可从版本库追溯。历史版本、旧文件与校验依据见[2026-10-26 记录](https://github.com/coffeeeeffoc/small-games/blob/c0252cc9d5d738e21d5972c38ff605fd2de927a0/games/local/bullet-garden/publishing/STATUS.md)。

## 12 月 24 日 TapTap 记录

- [版本发布页](https://developer.taptap.cn/v3/492506/app/1000882/store/update)生成 V-20261224，四项资质已通过。沿用原有的适龄 12+、简体中文和无版号试玩设置。商店的游戏名称、一句话推荐、图标、宣传横图与方图沿用首版。
- 竖屏激励视频位 `1065042` 经本应用的 `check_ads_status` 和 `get_ad_integration_guide` 核实。接入与审核说明见[广告接入记录](../../../../docs/operations/taptap-rewarded-ads.md)。
- [素材库](https://developer.taptap.cn/v3/492506/app/1000882/store/assets)已上传滑动操作版六张 720×1280 截图、连续守园实录 `6328293` 和首页推荐宣传片 `6328310`。第二张图展示新存档开局提示，旧素材可从库中找回。重新载入发布页，游戏名称、两段更新文案、两张宣传图、六张游戏截图、两条视频和新包体均已保存。
- 13:15 首次预审返回后，版本记录仍只有 12:56 创建新草稿一项。复核新文件名、包体、方向、小游戏广告开启、适龄及立即发布设置后重新提交，13:17 页面显示「已提交审核」，操作记录新增「更新游戏，提交审核」。此时上一版仍在[玩家页](https://www.taptap.cn/app/1000882)提供试玩。该时点应用级查询已经显示上线，未把它当作新版本过审证据。
- 13:31 版本记录依次新增「审核通过」和「游戏上线」。[包体库](https://developer.taptap.cn/v3/492506/app/1000882/store/packages/h5)显示 `955127` 为当前线上版本，核对文件名含 `bec6b056`、竖屏、6.132 MB 和最低库版本 2.4.0。`953718` 与 `369468` 均转入历史版本。
- 13:39 刷新公开玩家页，简介显示「滑动屏幕就能穿过怪群，松手停下」，开发者的话说明如何把技能和冲刺换到左侧。六张截图、宣传片、实机画面和「打开 APP 试玩」入口均可见，显示「测试」和适用年龄 12+。

## 12 月 24 日生产包与广告

- 13:13:15 创建竖屏 H5 版本 `955127`，包体 ID `364895`，最低库版本 2.4.0。提交页已核对方向、版本、广告开启及原有的过审后立即发布设置。
- 构建时工作树干净，Git 提交 `1ccf2276cccf861e3b7ddc6be325fa2373167d4c`。根目录以 `SMALL_GAMES_BUILD_PROFILE=bullet-garden` 和通过指纹校验的 Creator 成品执行 `pnpm build:games`。生产环境关闭开发入口与业务服务，不需要部署后端。
- 批次 `20261224T050644116Z-0d5e64`。归档名 `bullet-garden-taptap-h5-production-ads-on-service-off.zip`，固定副本在游戏目录 `outputs/platform-packages/taptap-h5/game.zip`，同目录有 `build.json`。为区分后台同样显示为 6.132 MB 的上一版，上传时使用同内容副本 `bullet-garden-swipe-bec6b056-taptap-h5-production.zip`。
- 文件为 6,430,059 字节，SHA-256 为 `bec6b0560b599b28af2134de817390ebc08710ecdd3ed5deaa57f177b8bb5994`。原包、固定副本和上传文件的长度与 SHA-256 一致。ZIP 根目录只有 `dist/`，入口为 `dist/index.html`。66 个成员文件的大小和哈希均与清单一致。
- 从上传文件解压后设置 `BULLET_QA_BUNDLE`，运行全屏滑动、多指操作、激励视频与 390×844 下 34 个界面状态测试。确认开局提示、轻触、防抖、回滑、松手、暂停、取消与失焦。另在 320×480 的左手模式关闭新手提示，验证两枚充能中的技能按钮均不会误触移动，右下留白可以起滑。生产包未启用开发开关。无 SDK 时隐藏激励入口，可免费结束战斗。模拟 TapTap SDK 覆盖补给、复苏、完成、取消、失败、重复回调、迟到回调和切后台，检查广告位 `1065042`。没有插屏，未观察到外部业务请求。未在手机 TapTap 宿主内实测库存填充、播放或发奖。
