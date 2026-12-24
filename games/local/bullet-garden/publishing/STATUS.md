# 子弹花园 · 晨露温室上架资料

2026-12-24，北京时间。游戏 `bullet-garden`，TapTap H5，竖屏。[店铺提审页](https://developer.taptap.cn/v3/492506/app/1000882/store/update)对应上海能工智人科技有限公司的应用 1000882。页面版本 V-20261224，沿用 Android、iOS、试玩和过审后立即发布的原有设置。

- 基本闭环已成立。玩家选关，滑动屏幕走位和冲刺，自动射击，升级选择植物或弹芯，拖动释放技能。清场后结算，失败可重试。可返回营地培养能力，或用相同装备比一次 30 秒花枪挑战。见[操作与验证](../docs/design/dew/validation.md)。
- 每局开场显示「滑动屏幕移动，松手停下」。本版重新拍摄六张截图及两段视频，采集所用 Creator 3.8.8 web-mobile 源指纹为 `e15b8e02e7a3c7988ac4ce00db15c9bc3f14ef1e509f2ced98b10b2dcee42909`。文件大小、SHA-256 及拍摄场次见[逐项清单](dew-media.json)，文本按 Git 中的 UTF-8、LF 字节计算。
- 本次为滑动操作更新，后台草稿已保存游戏简介和开发者的话。上一版 V-20261025 于 12:01 审核通过并自动上线，H5 版本号 953718，见[首版上线记录](https://github.com/coffeeeeffoc/small-games/blob/b86ffe58e52f330f8f08960887abb15777b8e810/games/local/bullet-garden/publishing/STATUS.md)。

## 本版八类资料

| 类别 | 状态 | 文件与规格 | 2026-12-24 核验 |
| --- | --- | --- | --- |
| 游戏简介 | 已提供 | [玩法与内容](copy/introduction.md) | 对照可玩关卡、演练、同机与花签规则，已在店铺核对 |
| 一句话推荐语 | 已提供 | [花枪与走位](copy/tagline.md) | 店铺保存后核对文字 |
| 开发者的话 | 已提供 | [给守园人的话](copy/developer-note.md) | 对照技能组合与左右手设置 |
| 图标 | 已提供 | [白雏菊守园人](icon/dew.png)，1024×1024，不透明 PNG | 解码确认无透明通道，核对店铺预览 |
| 宣传图 | 已提供 | [横图](promo/images/dew-wide.jpg) 1920×1080、[方图](promo/images/dew-square.jpg) 1440×1440，JPEG | 独立构图，已选择横竖视频封面 |
| 宣传视频 | 已提供 | [晨露温室宣传片](promo/videos/dew-trailer.mp4)，1920×1080，26 秒 | 片头片尾使用主视觉，中段为三场各 7 秒实玩剪辑，采用游戏原声音乐 |
| 游戏内截图 | 已提供 | [花枪挑战](gameplay/screenshots/dew/dew-01.jpg)、[开场滑动提示](gameplay/screenshots/dew/dew-02.jpg)、[花园瞄准](gameplay/screenshots/dew/dew-03.jpg)、[云上射击](gameplay/screenshots/dew/dew-04.jpg)、[局内强化](gameplay/screenshots/dew/dew-05.jpg)、[月下交战](gameplay/screenshots/dew/dew-06.jpg)，均为 720×1280 JPEG | Chromium 触屏模拟运行 Creator 成品，已逐张核对画面 |
| 游戏内视频 | 已提供 | [连续守园实录](gameplay/videos/dew-garden.mp4)，720×1280，41.5 秒 | 同一场次，截取 0.20 至 41.70 秒，保留游戏音轨和画幅 |

## 采集与核验

- [采集脚本](../tests/capture-dew.mjs)从指定的本地进度进入游戏，用实际触摸输入操控角色和技能。四场素材分别取自 `heartgarden`、`terraces`、`skyreach`、`wetland`。使用桌面浏览器触屏模拟，未据此认定手机真机或原生宿主通过。
- 两个 MP4 均是 H.264、30 fps、双声道 AAC 48 kHz。已用 ffprobe 核对规格，用 FFmpeg 完整解码、检查黑屏与音量并逐秒检查画面。两段视频分别为 780 帧和 1245 帧。图像来源见[原画指令](../docs/design/dew/prompts.md)。
- 温室首版的截图与视频可从版本库追溯。历史版本、旧文件与校验依据见[2026-10-26 记录](https://github.com/coffeeeeffoc/small-games/blob/c0252cc9d5d738e21d5972c38ff605fd2de927a0/games/local/bullet-garden/publishing/STATUS.md)。

## TapTap 记录

- [版本发布页](https://developer.taptap.cn/v3/492506/app/1000882/store/update)生成 V-20261224，四项资质已通过。沿用原有的适龄 12+、简体中文和无版号试玩设置。商店的游戏名称、一句话推荐、图标、宣传横图与方图沿用首版。
- 竖屏激励视频位 `1065042` 经本应用的 `check_ads_status` 和 `get_ad_integration_guide` 核实。接入与审核说明见[广告接入记录](../../../../docs/operations/taptap-rewarded-ads.md)。
