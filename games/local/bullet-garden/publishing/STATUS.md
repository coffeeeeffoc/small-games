# 子弹花园 · 晨露温室上架资料

2026-12-24，北京时间。游戏 `bullet-garden`，TapTap H5，竖屏。[店铺提审页](https://developer.taptap.cn/v3/492506/app/1000882/store/update)对应上海能工智人科技有限公司的应用 1000882。页面版本 V-20261025，沿用 Android、iOS、试玩和过审后立即发布的原有设置。

- 基本闭环已成立。玩家选关，移动和冲刺，自动射击，升级选择植物或弹芯，拖动释放技能。清场后结算，失败可重试。可返回营地培养能力，或用相同装备比一次 30 秒花枪挑战。见[操作与验证](../docs/design/dew/validation.md)。
- 资料版本为本次温室改版。用于录屏的 Creator 3.8.8 web-mobile 源指纹为 `7ed079d593e4e9c5e4a325357cb48059f1a4d14881d3e04507640adb239bd8d0`。随后更新首页适龄提示、花盘、改名、购买确认、存档及广告等待状态。店铺实玩画面取自战斗与局内强化。
- **2026-12-24 12:01 审核通过并自动上线**。[玩家页](https://www.taptap.cn/app/1000882)显示「测试」与「打开 APP 试玩」，适用年龄 12+。已核对新版介绍、开发者的话、六张截图和两个视频入口。文案、图标、两张宣传图、六张游戏截图及两段视频已保存至当前应用。素材的文件大小、SHA-256、平台素材编号和拍摄场次见[逐项清单](dew-media.json)，文本按 Git 中的 UTF-8、LF 字节计算。

## 本版八类资料

| 类别 | 状态 | 文件与规格 | 2026-12-24 核验 |
| --- | --- | --- | --- |
| 游戏简介 | 已提供 | [玩法与内容](copy/introduction.md) | 对照可玩关卡、演练、同机与花签规则，已在店铺核对 |
| 一句话推荐语 | 已提供 | [花枪与走位](copy/tagline.md) | 店铺保存后核对文字 |
| 开发者的话 | 已提供 | [给守园人的话](copy/developer-note.md) | 对照技能组合与左右手设置 |
| 图标 | 已提供 | [白雏菊守园人](icon/dew.png)，1024×1024，不透明 PNG | 解码确认无透明通道，核对店铺预览 |
| 宣传图 | 已提供 | [横图](promo/images/dew-wide.jpg) 1920×1080、[方图](promo/images/dew-square.jpg) 1440×1440，JPEG | 独立构图，已选择横竖视频封面 |
| 宣传视频 | 已提供 | [晨露温室宣传片](promo/videos/dew-trailer.mp4)，1920×1080，26 秒 | 片头片尾使用主视觉，中段为三场各 7 秒实玩剪辑，采用游戏原声音乐 |
| 游戏内截图 | 已提供 | [花枪挑战](gameplay/screenshots/dew/dew-01.jpg)、[花园施放技能](gameplay/screenshots/dew/dew-02.jpg)、[云上瞄准](gameplay/screenshots/dew/dew-03.jpg)、[局内强化](gameplay/screenshots/dew/dew-04.jpg)、[月下交战](gameplay/screenshots/dew/dew-05.jpg)、[挑战走位](gameplay/screenshots/dew/dew-06.jpg)，均为 720×1280 JPEG | Chromium 触屏模拟运行 Creator 成品，逐张核对取景和上传顺序 |
| 游戏内视频 | 已提供 | [连续守园实录](gameplay/videos/dew-garden.mp4)，720×1280，41.5 秒 | 同一场次，截取 0.20 至 41.70 秒，保留游戏音轨和画幅，平台显示 00:42 |

## 采集与核验

- [采集脚本](../tests/capture-dew.mjs)从指定的本地进度进入游戏，用实际触摸输入操控角色和技能。四场素材分别取自 `heartgarden`、`terraces`、`skyreach`、`wetland`。使用桌面浏览器触屏模拟，未据此认定手机真机或原生宿主通过。
- 两个 MP4 均是 H.264、30 fps、双声道 AAC 48 kHz。已用 ffprobe 核对规格，用 FFmpeg 完整解码、检查黑屏与音量并逐秒检查画面。两段视频分别为 780 帧和 1245 帧。图像来源见[原画指令](../docs/design/dew/prompts.md)。
- 旧版素材仍在原目录。历史版本、旧文件与校验依据见[2026-10-26 记录](https://github.com/coffeeeeffoc/small-games/blob/c0252cc9d5d738e21d5972c38ff605fd2de927a0/games/local/bullet-garden/publishing/STATUS.md)。

## TapTap 记录

- 在现有应用的基本信息与游戏素材编辑页核对[仓库规格](../../../../docs/game-publishing.md)及上传控件。保存后游戏素材 5/5，截图 6 张、宣传图 2 张、视频 2 条。包体选择前完成度为 12/13，待提审。
- 在启动画面及首页显示 12+，核对[安全合规指南](https://developer.taptap.cn/docs/store/release/policy/policy-guide/)与[小游戏行为规范](https://developer.taptap.cn/minigameapidoc/tap-operation/operation-standards/behavior-standards/)。开发者认证、游戏适龄分级、隐私政策与隐私检测均显示已通过。已按游戏运行时未接入生成式 AI 服务提交 AI 接入声明。资质审核与游戏版本审核分开记录。
- 保存包体后重新核对，AI 接入声明也已通过，所需四项资质全部已通过。11:26 首次预审返回后版本记录仍为新草稿。重新核对文件名、版本与广告开关再提交，11:30 显示“预审通过”“已提交审核”和“审核中”。11:31 强制刷新应用状态，审核状态为 1，上线状态为 0。
- [版本记录](https://developer.taptap.cn/v3/492506/app/1000882/store/version-records)显示 V-20261025 于 11:30 提交，12:01 审核通过并上线。12:02 按应用 ID 1000882 实时查询，审核状态为 4，上线状态为 1。[H5 包体库](https://developer.taptap.cn/v3/492506/app/1000882/store/packages/h5)将 `953718` 标记为当前线上版本，竖屏、6.132 MB、最低库版本 2.4.0，文件名与下方归档一致。`369468` 为历史版本。
- 首次查询广告变现已生效，缺少屏幕方向。经用户确认竖屏，在应用草稿中临时关联此前的竖屏 H5 版本 369468，核对方向后刷新应用并取得匹配广告位。新包上传后已替换旧版。广告位以本次 `check_ads_status` 和 `get_ad_integration_guide` 为准，见[广告接入记录](../../../../docs/operations/taptap-rewarded-ads.md)。

## 生产包与广告

- 2026-12-24 11:25:05 创建 H5 版本，TapTap H5 包体 ID `364190`，H5 版本号 `953718`，最低库版本 2.4.0。提审确认弹窗已核对竖屏、小游戏广告开启、12 周岁+、简体中文，过审后立即发布。
- 代码基于 `cc36a1680bd5a6d7bec7eda80aaa8e7cf9fd16ca`，构建时工作树干净。Creator 源指纹 `dc082cf6ed1a90c614787e51fc57bc53c292f0abb7cb621c53b085a023afd909`。根目录使用 `SMALL_GAMES_BUILD_PROFILE=bullet-garden`，从通过逐文件核验的 Creator web-mobile 构建执行 `pnpm build:games`。
- 构建批次 `20261224T032048019Z-847dac`，归档名 `bullet-garden-taptap-h5-production-ads-on-service-off.zip`。渠道固定副本在游戏目录的 `outputs/platform-packages/taptap-h5/game.zip` 和 `build.json`。原包及固定副本一致，6,430,076 字节，SHA-256 为 `391eae28de51f0017e95f434dbcf1c51dc2795ba3dc2bf5711e49f846d00fe24`。根目录仅有 `dist/`，含 `dist/index.html`。解压后全部 66 个文件长度和哈希与清单一致。
- 使用 `BULLET_QA_BUNDLE` 指向原包解压后的 `dist`，执行 `node tests/cocos-ads.browser.mjs` 和单尺寸 `node tests/dew.browser.mjs`，共 34 个界面状态。生产包不响应开发开关。无 SDK 时隐藏激励入口并可免费结算。模拟 SDK 的所有实例使用本应用广告位 `1065042`，补给、复苏、取消、失败、重复、迟到和切后台均符合预期，未观察到外部业务请求。本版无插屏，无业务服务部署。未在手机 TapTap 宿主内验证实际填充、播放和发奖。
