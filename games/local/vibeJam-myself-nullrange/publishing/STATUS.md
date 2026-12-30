# 零域上架资料

## 2026-12-30 · 双航门版 TapTap 候选

沿用[图标](icon/sortie-1024.png)和[横版宣传图](promo/images/sortie-1920x1080.jpg)。替换[一句话](copy/taptap/flight/tagline.md)、[游戏介绍](copy/taptap/flight/introduction.md)、[开发者的话](copy/taptap/flight/developer-note.md)，区分穿过低门的护盾、冷却效果与连续俯冲触发的强化弹。晨雾巡航依次介绍机炮十字、航门选择和打断齐射，保留低空及来袭告警。

商店先展示[两道航门](gameplay/screenshots/flight-02-gates.png)，再看[机炮预判](gameplay/screenshots/flight-01-lead.png)、[俯冲突袭](gameplay/screenshots/flight-03-dive.png)、[打断齐射](gameplay/screenshots/flight-04-interrupt.png)和[云层高度](gameplay/screenshots/flight-05-clouds.png)。使用[完整首关实录](gameplay/videos/flight-dawn-patrol.mp4)和[飞行宣传片](promo/videos/flight-trailer.mp4)。截图和视频取自下方飞行改版验证批次，保留实际录制指纹。旧版候选只留作对照。

**2026-12-30 · 飞行、瞄准与战术升级 · 本地验证**

`vibeJam-myself-nullrange`，目标为 TapTap 横屏 H5。Cocos Creator 3.8.8 本地 Web Mobile 源码指纹为 `81a4beb48470e9e9dc9dc542061b8f13c5b43cb97322e9c52f3b11ca8da6a6af`。本次未上传、提审、发布或部署服务端。下方 12 月 29 日上线记录对应上一版本。

机炮十字指向实际预判交会点，导弹另用金框锁定。爬升、俯冲影响速度，左侧高度表显示海拔、升降率和距升限的余量。单人任务可选航门、积攒俯冲强化弹、打断重机齐射。[首关实录](gameplay/videos/flight-dawn-patrol.mp4)从起飞交战到任务报告，穿门、俯冲突袭、打断齐射各一次，击落 6 架，得分 1350。重飞和下一关均须主动选择，见[验收记录](../docs/design/sortie/validation.md)。

本次沿用现有身份、存档和激励广告接口。今后发布时需让客户端和 Runtime 同步采用 `nullrange-dogfight-v2` 进行战役核验与对战，再复测目标宿主。手动试飞与实际战役的统计范围见[玩法说明](../README.md)。

## 2026-12-30 · TapTap dev1 候选（未提审）

[商店页](https://www.taptap.cn/app/1206035) · [17 款对照与验证范围](../../../../docs/operations/taptap-dev1-20261230.md)。仅供本地比较，线上版本和提审记录未变。

原简介有追击，六架可直接试飞的区别靠后。实录开头残留任务页。晨雾巡航改成三波分步提示，保留临时告警。

先亮追击准星，再展示导弹锁定和山脊。六架试飞挪到首段。从已有实录剪去开头约 0.2 秒的任务界面，保留原声。

- 文案　[一句话](copy/taptap/20261230/tagline.md)、[游戏介绍](copy/taptap/20261230/introduction.md)、[开发者的话](copy/taptap/20261230/developer-note.md)
- 图标　[PNG 1024×1024](icon/sortie-1024.png)
- 宣传图　[JPG 1920×1080](promo/images/sortie-1920x1080.jpg)
- 游戏截图　[1 · PNG 1280×720](gameplay/screenshots/sortie-01-pursuit.png)、[2 · PNG 1280×720](gameplay/screenshots/sortie-04-lock.png)、[3 · PNG 1280×720](gameplay/screenshots/sortie-05-ridge.png)、[4 · PNG 1280×720](gameplay/screenshots/sortie-02-pass.png)、[5 · PNG 1280×720](gameplay/screenshots/sortie-03-intercept.png)
- 实机录屏　[MP4 1280×720 · 29.29 秒 · 新](gameplay/videos/taptap/dawn-opening-1280x720.mp4)
- 宣传片　[MP4 1280×720 · 25.90 秒](promo/videos/sortie-trailer.mp4)

本轮已提供并逐件核对以上八类。图片读取尺寸并看图，视频解码并抽帧，沿用素材保留原始录制环境。图集按建议顺序排列。

TapTap H5 测试包 · 本机直连 · 批次 `20261229T175656268Z-c1c351` · SHA-256 `dd8c0efc9c88fa3b5c20d3fff819d03ce4e0ee3860189438e57b3a0f2ef08f43`。

Chrome 触控验证通过。出击后拖动摇杆，战机进入操控状态。开发模式和广告关闭，未在 TapTap 客户端、真机或生产服验证。

**2026-12-29 · 盘面试转、在线玩家与约战**

首页底部第二项「转盘」、第五项「在线玩家」常显名称。轻点盘面空转一圈，不消耗金币和次数，也不发奖。正式抽奖先加速，再减速停在回执对应的奖格。点开在线玩家的名片可发送预设短语、加好友或公开开房约战。

[TapTap 版本记录](https://developer.taptap.cn/v3/492506/app/1206035/store/version-records) `V-20261229`，横屏包体 `409263`，H5 `1038451`，已上线。北京时间 2026-12-29 01:00 智能预审通过并提交审核，01:02 审核通过，同分钟记录「游戏上线」。Android、iOS 保持正式上线，过审后立即发布。四项资质已通过。核验八类现用资料中 12 个文件与清单一致，两段视频完整解码。沿用宣图 1 张、截图 5 张、视频 2 段及激励广告位 `1065044`。

从 `34e873d5ff6ac307e9b7963662f64ca9d1d233c9` 更新至正式构建提交 `7117863b52d2a4b9cca5140d0684a9e516b7e34b`，使用干净工作树，批次 `20261228T165742809Z-80c24b`。归档 `outputs/archives/20261229-7117863b5/game.zip` 共 13,237,400 字节，SHA-256 为 `a93d7a5e5ebebbdccb8c6b617a7613525ad5973ae6fc9aa8454373a8dce25641`。见[验证范围](../docs/design/sortie/validation.md)、[构建提交 CI](https://github.com/coffeeeeffoc/small-games/actions/runs/52341770464) 和 [Pages](https://github.com/coffeeeeffoc/small-games/actions/runs/52341770458)。

**2026-12-27 · 通关报告、在线约战与补给**

`vibeJam-myself-nullrange`，TapTap 横屏 H5。通关后停留在飞行报告，防止连续操作跳过结算。大厅人数直达名片，支持私信与公开开房邀请。签到、领奖和补给转盘使用分级操作与图标。保留本机档案和已保存的联网选择，移除游戏内政策提示，商店隐私资料不变。

复核本页八类现用资料，12 个文件与 `media-manifest.json` 的 current 清单及 SHA-256 一致。三份文案按 LF 核对。首次提审沿用原五张截图和两段视频。复审保留截图和宣传片，换入本版连续战役录屏。两段视频经 FFmpeg 完整解码及抽帧检查。后台核对 Android、iOS 正式上线和过审后立即发布设置。

[TapTap 版本记录](https://developer.taptap.cn/v3/492506/app/1206035/store/version-records) `V-20261227-1`，H5 `1017216`，横屏包体 `397692`，已上线。北京时间 2026-12-27 23:18 提交审核，Android、iOS 均为正式上线，过审后立即发布。提交时四项资质均已通过。沿用宣图 1 张、截图 5 张、视频 2 段及激励广告位 `1065044`。

正式构建源码 `fc7323e6d15a72f4cbbdbcd26488aad2ab52b0ca`，批次 `20261227T151245503Z-7b9325`。归档 `outputs/archives/20261227-fc7323e6d/game.zip`，13,236,135 字节，SHA-256 为 `b1ca04a564c55c335a660f91dbb3fc6264c0a1a80d161b353e1f3d551267938f`。干净提交，正式配置，开发模式关闭。归档解压并核对 147 项文件后，Chromium 接入生产服务并实点在线人数、任务与转盘入口。对战使用独立测试服务，未测真机或真实广告。[验证范围](../docs/design/sortie/validation.md)及 [CI 记录](https://github.com/coffeeeeffoc/small-games/actions/runs/52128335945)、[Pages 记录](https://github.com/coffeeeeffoc/small-games/actions/runs/52128335980)可追溯至本提交。

23:35 平台退回，实机录屏的画面时间戳被判不足 14 秒。重新采集《晨雾巡航》从起飞至三星报告的连续画面，实测战斗 25.65 秒，含结算全片 29.4755 秒。录制期间仅使用正常触控，采集引擎画布及游戏音效，未剪接、变速或叠加计时。最终视频完整解码，核对三波敌机和结算用时 00:25。原片保留为历史素材。平台解析为 1280×720、00:29，视频 `6371302`。保留原宣传片和 H5 包体，23:43 更新实机录屏并重新提交审核。平台操作记录显示，2026-12-27 23:49（北京时间）审核通过，同分钟「游戏上线」。

**2026-12-27 · TapTap H5 顶部适配**

[TapTap 后台](https://developer.taptap.cn/v3/492506/app/1206035/store/update) `V-20261227`，H5 `1000163`，包体 `388510`，已上线。首轮 V-20261226-2（H5 `999082`，包体 `387906`）上线后补齐窄屏居中胶囊下的档案、金币和飞行仪表。最终包实点头像打开档案、点出击打开战斗，航向角、离地高度、计时与速度一起避让。

源码 `fccfaf1718d4`，批次 `20261226T171853298Z-09ad61`。归档 `outputs/archives/20261227-388510/game.zip`。ZIP 的 SHA-256 为 `41f6f28fb558c8e083b21ef85417ce43a86aed1015188f0d3e2833980dce4a9e`。Chromium 离线检查四档横屏的右上与居中胶囊，另测无菜单定位和普通浏览器。沿用已有八类上架资料，本次未测真机、实际广告或生产联机。

- `vibeJam-myself-nullrange` · 2026-12-26 · Cocos Creator 3.8.8，手机横屏。TapTap 网页游戏使用 H5 包，微信小游戏保留联调包。
- [本轮验收](../docs/design/sortie/validation.md)记录实际输入和两端接口验证。12 月 26 日原批次录屏与截图使用的 Web 构建指纹为 `0bb7efd17f54b3d73d181cf5531fd51a78b952596c58691b542a5fca56cb625c`。
- [TapTap 版本发布](https://developer.taptap.cn/v3/492506/app/1206035/store/update)使用上海能工智人科技有限公司名下的应用 `1206035`。首批无广告横屏包体 `372252`，H5 版本 `968983`，上传大小 11900633 字节。
- 《零域》为商店标题，副标题 NULL RANGE 仅在游戏内展示。V-20261225-1 为「敬请期待」资料版。双端正式版 `V-20261225-2` 的适龄分级为 16 周岁以上。
- 2026-12-26 00:55（北京时间，平台回执）上传首发横屏包体 `378829`，H5 版本 `981859`。重载 `V-20261225-2` 确认包体、横屏、激励开关、1 张宣传图、5 张截图、2 段视频均保留。开发者认证、AI 接入声明、适龄分级和隐私资质四项均通过。
- 2026-12-26（北京时间）02:40 提交 Android、iOS 正式上线，智能预审通过。02:46 [版本记录](https://developer.taptap.cn/v3/492506/app/1206035/store/version-records)确认审核通过并上线。[玩家页](https://www.taptap.cn/app/1206035)展示「零域 测试」、五张截图和「打开 APP 试玩」。
- 12 月 26 日 03:54:45 上传横屏更新包 `379441`，H5 版本 `983106`。04:17 [版本记录](https://developer.taptap.cn/v3/492506/app/1206035/store/version-records)确认 `V-20261226` 已提交正式审核。04:24 审核通过，游戏上线。Android 和 iOS 过审立即上线，小游戏广告开启。保留主视觉和图标，替换全部五张实玩截图、宣传片 `6348086` 和实机录屏 `6348092`。公开试玩页的五个截图标识和顺序与本批一致。
- 05:10 生产服开放联网。原包自动登录、口令房、准备、重载恢复、战役取消和失活拒绝均通过。使用桌面浏览器模拟触摸，未用手机宿主播放激励视频。

## 六机试飞更新

当前五张实机截图、连续战役录屏、宣传片和简介已换为六机版本。保留图标、推荐语、开发者的话和宣传图。看视频每日额外加转一次，三种方式共用同一奖池。正式战役按六架战机的独立参数回放计榜。

横屏生产包批次 `20261226T042927992Z-9d5ca6`，13230341 字节，SHA-256 为 `7e60731d0c60f73bc172385d27306c2b29ef59869452c3ff0dcfc19c8a85aeea`。12:33:15 上传包体 `381161`，创建 H5 版本 `986632`，开发关闭、生产服务和激励视频开启。先前的兼容包 `381058` 未创建版本。

从已推送的 `92232ba1f` 复用已验证的 Creator 构建产物，干净工作区重封批次 `20261226T050945450Z-c9c56e`。与上述上传包的 SHA-256 相同，解压的 146 个文件也逐一吻合。

12 月 26 日 13:25（北京时间）生产计榜与共享奖池服务已更新。新版本保留原广告位，五张实玩截图、宣传片 `6351879` 和实机录屏 `6351898` 已绑定。13:26 [版本记录](https://developer.taptap.cn/v3/492506/app/1206035/store/version-records)确认 `V-20261226-1` 已提交 Android、iOS 正式审核，沿用过审立即上线。13:34 审核通过，平台记录「游戏上线」。[玩家页](https://www.taptap.cn/app/1206035)已展示六机试飞和磁吸回收简介、五张截图及「打开 APP 试玩」。依次翻阅图集，五张大图的资源标识和排序与本批本地 PNG 一致。

## 本批八类资料

2026-12-30 在本机核对。两份长文案、五张截图和两段视频已更新，沿用推荐语、图标和横版主视觉。游戏画面来自同一次 Creator Web Mobile 构建，在 Windows 桌面 Chromium 以 1280×720 横屏、关闭开发入口录制。未改战斗状态，音频只含游戏本身的声音。

| 类别 | 状态 | 文件和规格 | 验证方法 |
| --- | --- | --- | --- |
| 游戏简介 | 已提供 | [简介](copy/introduction.md) | 对照六机、六关、瞄准与航门规则 |
| 一句话推荐语 | 已提供 | [推荐语](copy/tagline.md) | 18 字符，含标点 |
| 开发者的话 | 已提供 | [开发者的话](copy/developer-note.md) | 按提示复现第二波俯冲与穿门 |
| 图标 | 已提供 | [方图](icon/sortie-1024.png)，1024×1024 PNG，不透明 | 核对尺寸、RGB 通道与文件摘要 |
| 宣传图 | 已提供 | [横版主视觉](promo/images/sortie-1920x1080.jpg)，1920×1080 JPG | 检查 16:9、标题与边距 |
| 宣传视频 | 已提供 | [空域与实战](promo/videos/flight-trailer.mp4)，1280×720，34.17 秒 | H.264/AAC、30 fps，解码并逐段核对 |
| 游戏内截图 | 已提供 | [提前量](gameplay/screenshots/flight-01-lead.png)、[双航门](gameplay/screenshots/flight-02-gates.png)、[俯冲](gameplay/screenshots/flight-03-dive.png)、[齐射预警](gameplay/screenshots/flight-04-interrupt.png)、[云上](gameplay/screenshots/flight-05-clouds.png) | 五张 1280×720 RGB PNG，逐张对照原始实录 |
| 游戏内录屏 | 已提供 | [首关连续战役](gameplay/videos/flight-dawn-patrol.mp4)，1280×720，34.95 秒 | H.264/AAC、30 fps，完整解码，无剪接、无变速 |

[媒体清单](media-manifest.json)列明本批 12 个文件、采集片段与摘要。文案以 UTF-8 LF 计算。保留旧版本图片和视频。本批按[仓库上架资料规范](../../../../docs/game-publishing.md)检查，未改渠道表单、未提交审核。
## 包体验证

更新包 `V-20261226` 来自批次 `20261225T194852800Z-76d6f5`，共 13021140 字节，SHA-256 为 `c03c656e0e53b0d33a1d002bcd013cc277889f1d6c3f66cdff652c47a6420288`。首发包 `378829` 保留作回溯，其 SHA-256 为 `e2a8e12f3d9d27fab827bac5439591f56b029962ab967bc747d5b4c77d852945`。本应用广告变现状态为「已生效」，包内横屏激励视频位为 `1065044`，开发开关关闭。

更新后首次启动默认连接游戏访客，不弹出隐私选择框，也不会将自动连接记录为玩家同意。当时首页右上盾牌可打开政策全文，本次已移除此入口。旧版明确选择的本机模式保留，飞行员档案内可切换。本机模式不登录、不加载广告。联网使用游戏生成的访客编号、呼号和预设通信内容，不读取 TapTap 账号资料或好友列表。服务器保存访客编号、呼号、游戏内好友、进度和对局数据。复制邀请仅向剪贴板写入房号。单人计榜局连续 5 分钟无有效操作将结束，无法恢复。

TapTap 约战卡「加入空中对决」模板 `2927` 已通过审核。卡片仅传游戏标识和房号，玩家确认后才尝试入房，私密房口令另输。微信保留房号直达，分享面板不可用时可手动复制房号。

解压原包后对接本机隔离服务，以模拟宿主回调验证首载、提前关闭、缺少完成标志、播放失败、打开重试一次和重复完播通知。仅完播发放一次补给并取消本次计榜。真机的登录、分享、广告库存和回调仍需在对应宿主验证。
