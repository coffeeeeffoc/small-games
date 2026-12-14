# 穿云落星 · 风铃云塔上架资料

`tower-brake` 3.0.0，2026-12-15。Cocos Creator 3.8.8，交付手机 Web 和微信小游戏联机测试工程。两端游戏源码指纹见[本版文件清单](manifest-v3.json)。[浏览器操作](../docs/design/cloud-temple/browser-report.json)已走通选关、下落、通关解锁、失败续关、重试及无尽。另有[微信开发者工具记录](../docs/design/cloud-temple/README.md)与双浏览器联机验证。

上架资料已整理，未上传、提审或上线。微信测试包主包 2,300,251 字节，共 4,116,352 字节，资源随包，未配置正式 AppID 和广告。正式上架前需核对渠道入口规格，配置正式身份、后端和域名，进行真机性能、联机和渠道验证。

## 八类资料

以下均对应 3.0.0，于 2026-12-15 核验。文件清单包含字节数和 SHA-256。图像用 ffprobe 查规格并打开查看，视频用 FFmpeg 完整解码并抽帧。采用[仓库记录的 TapTap 素材规格](../../../../docs/game-publishing.md)作为基础，未登录平台复核实际提审页。

| 类别         | 状态   | 文件与核验                                                                                                                                                                               |
| ------------ | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 游戏简介     | 已提供 | [简介](copy/introduction.md)，UTF-8，核对关卡、操作、竞速与陪练                                                                                                                          |
| 一句话推荐语 | 已提供 | [推荐语](copy/tagline.md)，UTF-8，核对角色与目标                                                                                                                                         |
| 开发者的话   | 已提供 | [开发者说明](copy/developer-note.md)，UTF-8，核对刹车与云跃机制                                                                                                                          |
| 图标         | 已提供 | [栗栗](icon/sprout.png)，1254×1254，RGB 不透明 PNG，AI 生成插画                                                                                                                          |
| 宣传图       | 已提供 | [横版](promo/images/wide.jpg) 1920×1080、[方版](promo/images/square.jpg) 1440×1440，JPG，均小于 1 MB，AI 生成插画                                                                        |
| 宣传视频     | 已提供 | [宣传剪辑](promo/videos/sprout.mp4)，1280×720，H.264 MP4，18 秒，无音轨。标题背景搭配陪练、雨、雪三段浏览器游戏画面                                                                      |
| 游戏内截图   | 已提供 | [无尽](gameplay/screenshots/endless.jpg)、[陪练](gameplay/screenshots/race.jpg)、[雨](gameplay/screenshots/rain.jpg)、[雪](gameplay/screenshots/snow.jpg)，780×1688 JPG，单张小于 400 KB |
| 游戏实机录屏 | 已提供 | [无尽连续录像](gameplay/videos/cloud-temple.mp4)，780×1688，H.264 MP4，18.6 秒，465 帧，无音轨。连续下落到第 64 层                                                                       |

截图和录像由[采集脚本](../tests/media.mjs)在桌面 Chromium 竖屏触控模拟下运行 Web 版，用自动触屏输入和受控时钟按每秒 25 帧采集。雨雪通过挑战入口进入，竞速为本机陪练。尚无手机真机录像。目录中旧版 PNG、旧剪辑及 [2.0 素材清单](media-manifest.json)仅作历史记录，本版以 manifest-v3.json 为准。
