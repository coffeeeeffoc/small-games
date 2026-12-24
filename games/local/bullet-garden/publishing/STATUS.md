# 子弹花园 · 晨露温室上架资料

2026-12-24，北京时间。游戏 `bullet-garden`，TapTap H5，竖屏。[店铺提审页](https://developer.taptap.cn/v3/492506/app/1000882/store/update)对应上海能工智人科技有限公司的应用 1000882。页面版本 V-20261025，沿用 Android、iOS、试玩和过审后立即发布的原有设置。

- 基本闭环已成立。玩家选关，移动和冲刺，自动射击，升级选择植物或弹芯，拖动释放技能。清场后结算，失败可重试。可返回营地培养能力，或用相同装备比一次 30 秒花枪挑战。见[操作与验证](../docs/design/dew/validation.md)。
- 资料版本为本次温室改版。用于录屏的 Creator 3.8.8 web-mobile 源指纹为 `7ed079d593e4e9c5e4a325357cb48059f1a4d14881d3e04507640adb239bd8d0`。随后更新首页适龄提示、花盘、改名、购买确认、存档及广告等待状态。店铺实玩画面取自战斗与局内强化。
- 渠道进度见下方记录。文案、图标、两张宣传图、六张游戏截图及两段视频已保存至当前应用。素材的文件大小、SHA-256、平台素材编号和拍摄场次见[逐项清单](dew-media.json)，文本按 Git 中的 UTF-8、LF 字节计算。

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
- 已核对游戏包体库。历史版本 ID 369468，上传于 2026-10-25，保留在库内，未绑定到新版草稿。
- [广告变现页面](https://developer.taptap.cn/v3/492506/app/1000882/operation/ad-monetization)显示已开启。下一步由该应用广告接口核实竖屏广告位，用生产包复核并提交版本审核。
