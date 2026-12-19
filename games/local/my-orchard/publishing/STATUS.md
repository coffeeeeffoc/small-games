# 我的果园 · 上架资料

- Game ID 为 `my-orchard`，核验于 2026-12-19（北京时间）。包版本 1.0.0，本轮是第一人称三维果园改版，存档结构 v2。源文件指纹见下方。
- 目标为微信小游戏、TapTap 小游戏与 TapTap H5。当前闭环成立。已从 0 金币完成采摘、出售、买种、浇水施肥、离线开花结果、购买并切换伙伴和装扮、邀请试摘。证据见[逐页实测](../docs/design/README.md)、[微信模拟器](../docs/design/wechat.jpg)与[录屏](gameplay/videos/picking.mp4)。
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

本轮仅构建 `my-orchard` 微信开发包，批次 `20261219T073823073Z-999236`。商店能给临时副本添加试用金币。广告和后端关闭，开发包仅供本地预览。下列 TapTap 数据来自此前双摇杆版 test 包，不含本轮增量。未向任何平台发送构建。

| 目标 | 产物和验证 |
| --- | --- |
| 微信小游戏 | Creator 3.8.8，主包 2,380,635 B，合计 13,113,888 B。已在微信开发者工具临时副本验证 120 格满园、[双摇杆行走](../docs/design/stroll.jpg)、双指旋转缩放、售卖、试用金币隔离、猫狗选择和叼球。game.js 的 SHA-256 为 `945493e10890ba09dc63740e52350013f7b3b5734c156b10842676de7f2d36ed` |
| TapTap 小游戏 | 官方转换 ZIP 9,380,739 B，SHA-256 为 `28bbfc4d3a48c16d098a761885140d70d2042809fb591c9e73e3ae015adee4f8`。已检查转换、入口、资源分包，未在 TapTap 小游戏终端运行 |
| TapTap H5 | ZIP 9,025,678 B，SHA-256 为 `cd713955574c8ff6d4170e168b1d1e1581259f263de3a08391e76ddbde7c0cba`。解压后在 Chrome 从头执行触摸、出售、跨果期、伙伴与邀约测试 |

微信开发者工具固定导入 `outputs/platform-packages/wechat-minigame/game`。本轮开发包已更新此目录，190 个构建文件与本批次归档逐个比对一致。额外保留了原有的 `project.private.config.json`。两个 TapTap 包在 `outputs/platform-packages/{taptap-minigame,taptap-h5}/game.zip`。上方首版截图和宣传片保留原操作界面，新行走方式见双摇杆实测，宠物指令、接球和夜间果实见[新交互实测](../docs/design/companions.jpg)。以上输出位于本地忽略目录，长期归档的素材在本文件上方逐项链接。

本轮源码指纹为 `fa1a9085d67315627ff23c3089356ff9ac7891c54cb2a3d8cfc08a720b8fbecd`。取仓库相对路径按字符排序，每行由原始文件 SHA-256、两个空格、使用斜线的路径与 LF 组成，再对此清单求 SHA-256。共 118 文件，包括游戏 `creator/` 全部文件、`index.html`、`web.ts`、`WebField.ts`、`Lens.ts`、`dev-mode.js`、`build.mjs`、`package.json`、大厅 `game-sharing.ts` 与 Creator 公共工程的 `stage.mjs`、`build.mjs`。
