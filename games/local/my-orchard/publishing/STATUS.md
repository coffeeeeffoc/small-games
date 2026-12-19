# 我的果园 · 上架资料

- Game ID 为 `my-orchard`，核验于 2026-12-19（北京时间）。包版本 1.0.0，本轮为全果种哑光果皮、访客选宠、八格转盘与空转体验，存档 v2 兼容旧版。
- 目标为微信小游戏、TapTap 小游戏与 TapTap H5。当前闭环成立。已从 0 金币完成采摘、出售、买种、浇水施肥、离线开花结果、购买并切换伙伴和装扮、邀请参观。证据见[逐页实测](../docs/design/README.md)、[微信模拟器](../docs/design/wechat.jpg)与[录屏](gameplay/videos/picking.mp4)。
- 素材已完成。未上传，未提审，无审核结果，未上线。下一步是用正式主体核实应用标识、分享域名、广告条件和实际上传入口，再做两端真机测试。普通游玩和生长计算均不需要服务器。
- 本次按[仓库记录的 TapTap 上传规格](../../../../docs/game-publishing.md)核验，依据为 2026-10-26 与 2026-10-27 的需求记录。未登录后台比较平台最新字段。旧版存档与三维版互通范围见[游戏说明](../README.md)，原资料保存在[历史版本](https://github.com/coffeeeeffoc/small-games/tree/acd97f13/games/local/my-orchard/publishing)。

| 类别 | 状态 | 文件、格式和交付顺序 | 本轮验证 |
| --- | --- | --- | --- |
| 游戏简介 | 已提供 | [中文版](copy/introduction.md) | 逐项对照果园容量、成长、宠物与分享 |
| 一句话推荐语 | 已提供 | [推荐语](copy/tagline.md) | 核对绕树、樱桃、猫狗和星空 |
| 开发者的话 | 已提供 | [说明](copy/developer-note.md) | 核对采摘声音、宠物反馈与本地存档 |
| 游戏图标 | 已提供 | [红苹果](icon/orchard.png)，768×768 PNG，1,512,433 B | 内置 imagegen 原图 1254×1254，等比输出。实测 RGB 三通道，无透明、白底、黑底、文字或预切圆角。另验 144 像素启动图 |
| 宣传图 | 已提供 | [横图](promo/images/promo.jpg) 1920×1080 JPG，1,029,830 B。[竖版实录方封面](promo/images/cover.jpg) 1440×1440 JPG，1,112,591 B | 横版 1672×941、方版 1254×1254 原画，统一构图元素，按目标画幅重采样。金毛、橘猫、苹果和山谷保持一致。文字只有完整游戏名，无 App 图标 |
| 宣传片 | 已提供 | [果园日夜](promo/videos/orchard.mp4)，1280×720，27.60 秒，MP4，15,699,877 B | 16:9，H.264、AAC、30 帧。开头为标题插画，随后剪辑横屏逛园、桃花、苹果、喝水、抛球、摸猫和星夜 |
| 游戏截图 | 已提供 | [1 樱桃](gameplay/screenshots/cherry.jpg) · [2 逛园](gameplay/screenshots/walk.jpg) · [3 蜜桃](gameplay/screenshots/peach.jpg) · [4 桃花](gameplay/screenshots/blossom.jpg) · [5 叶脉与瓢虫](gameplay/screenshots/leaf.jpg) · [6 金毛喝水](gameplay/screenshots/dog.jpg) · [7 摸橘猫](gameplay/screenshots/cat.jpg) · [8 弯月](gameplay/screenshots/stars.jpg) | 8 张 720×1280 JPG，逐张解码与目视检查，单张小于 461 KB。全幅为游戏实拍，不包含商店界面 |
| 游戏实机录屏 | 已提供 | [枝头采摘](gameplay/videos/picking.mp4)，720×1280，30.43 秒，MP4，15,892,764 B | 9:16，H.264、AAC、30 帧。从樱桃近景开始，前 5 秒内摘下两颗，开启连摘后用相同落点再摘八颗，接着看叶片、切到桃树。无旁白、字幕或画中画 |

所有图像均解码核对格式、尺寸与内容。两段视频用 FFprobe 校验视频与音频流，用 FFmpeg 完整解码并按时间抽帧复看，未发现解码错误。画面和声音来自 Windows 桌面 Chrome 的实际游戏与模拟触控。用独立浏览器存档布置可达的种植和宠物状态，关闭对系统剪贴板的写入。原始录制程序为 [capture.mjs](../tests/capture.mjs)。上述素材适用于通用首版交付，不能替代渠道手机实测。参考[素材授权与完整提示词](../docs/design/prompts.md)和 [16 个交付文件的 SHA-256](SHA256SUMS)。

## 本地测试包与证据

本轮构建 `my-orchard` 三个开发包，批次 `20261219T144748873Z-2b5724`。微信归档子目录为 `wechat-minigame/my-orchard-no-ads-online`。游客预览使用本地 Docker 测试服务与 HTTPS 隧道，TapTap 两个包使用本机存档、内置地区策略和果园码。未配置果园正式 AppID 和激励广告位，视频礼物和加抽不显示，天气节奏每次修改扣 45 金币。免费抽奖和空转可用。未上传平台。

| 目标 | 产物和验证 |
| --- | --- |
| 微信小游戏 | Creator 3.8.8，主包 2,449,793 B，合计 13,621,645 B。[微信开发者工具临时副本](../docs/design/seasons-wx.jpg)实测开园、天气、排行榜、甜橙近景、奖品说明、抽奖和空转。测试存档抽到 100 金币，余额从 900 变为 1000。空转后余额、种子、肥料、收藏、领取标记与抽奖记录都未变。游客登录、天气和榜单均返回 HTTP 200。game.js 的 SHA-256 为 `d56709a55ee40dfe75429c596223eded30ecaac7e6d481b4b64635e6b95910af` |
| TapTap 小游戏 | 官方转换 ZIP 9,875,334 B，SHA-256 为 `d81565ab6ef1209f188a6f4bbd089a040b93e082795d845163120c2186e525be`。已检查转换、入口、资源分包，未在 TapTap 小游戏终端运行 |
| TapTap H5 | ZIP 9,505,178 B，SHA-256 为 `8fec7acb89198935e1412381cb80a6b73ffe4be63332df5c7c8de0db5a0dffca`。解压后在 Chrome 从头执行触摸、出售、跨果期、伙伴与邀约测试 |

微信开发者工具固定目录为 `outputs/platform-packages/wechat-minigame/game`。本轮开发包已更新此目录，194 个构建文件与本批次归档逐个比对一致。额外保留的 `project.private.config.json` 已移除覆盖项，使用开发包的域名校验配置。上线需使用正式服务与已备案白名单域名。两个 TapTap 包在 `outputs/platform-packages/{taptap-minigame,taptap-h5}/game.zip`。上方首版截图和宣传片保留原操作界面，本轮滑屏查看、浇水、社交与商店见[实测拼图](../docs/design/garden-live.jpg)与[天气及时光](../docs/design/garden-weather.jpg)，宠物指令、接球和夜间果实见[新交互实测](../docs/design/companions.jpg)。以上输出位于本地忽略目录，长期归档的素材在本文件上方逐项链接。

本轮更新开园与选址简介，沿用其他 15 份上架资料。16 份文件逐项比对 SHA-256 一致。本轮另有[果皮近景对照](../docs/design/fruit-light.jpg)和[测试果园与伙伴](../docs/design/test-gardens.jpg)，示例园丁只创建在本地测试服。首版图标、宣传、录屏和八张截图保持原版，未覆盖新增页面。正式发布前仍需复核真实渠道广告、授权、分享、域名、正式后端与设备性能。
