# 我的果园 · 上架资料

my-orchard，1.0.0，2026-12-18。目标为微信小游戏、TapTap 小游戏及 H5。已走通[采摘、出售、种树与存档](../docs/design/README.md)，处于本地测试和整理素材阶段，未上传、未提审。提交平台前需确认本游戏应用身份、广告配置、有效分享域名、真机及实际后台要求。

| 类别         | 状态   | 文件与规格                                                                                                                               | 1.0.0 验证                                                                        |
| ------------ | ------ | ---------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| 游戏简介     | 已提供 | [中文版](copy/introduction.md)                                                                                                           | 核对树种、明信片与伙伴                                                            |
| 一句话推荐语 | 已提供 | [推荐语](copy/tagline.md)                                                                                                                | 核对昼夜和采摘                                                                    |
| 开发者的话   | 已提供 | [说明](copy/developer-note.md)                                                                                                           | 核对音高变化与刷新                                                                |
| 图标         | 已提供 | [1254×1254 PNG](icon/orchard.png)                                                                                                        | RGB 无透明，满幅原图，检查头像缩略版                                              |
| 宣传图       | 已提供 | [1920×1080](promo/images/promo.jpg) 与 [1440×1440](promo/images/cover.jpg)，JPG                                                          | 横版和竖版录屏封面，原画等比重采样，均小于 1.1 MB                                 |
| 宣传视频     | 已提供 | [横版 MP4](promo/videos/orchard.mp4)，1280×720，19.30 秒，H.264 与 AAC                                                                   | 标题、桃树与伙伴、局部实录、隐藏树星夜，单独剪辑配乐                              |
| 游戏截图     | 已提供 | [1 晴天](gameplay/screenshots/peach.jpg)、[2 摸猫](gameplay/screenshots/cat.jpg)、[3 夜晚](gameplay/screenshots/stars.jpg)，720×1280 JPG | Chrome 触控模拟，实际游戏内画面，按此顺序使用                                     |
| 游戏录像     | 已提供 | [采摘与伙伴 MP4](gameplay/videos/picking.mp4)，720×1280，约 19.1 秒，H.264 与 AAC                                                        | Chrome 运行时 Canvas 和游戏音轨，开头即采摘，连续演示超过 10 秒，无外加字幕或配音 |

本表各行最近核查为 2026-12-18。依据[仓库上架资料规范](../../../../docs/game-publishing.md)检查图像、文件大小和画幅，ffprobe 读取媒体轨道，FFmpeg 完整解码两片并逐秒抽帧复看，另试听采摘原声。录屏脚本为 `node tests/browser.mjs --record`，取 outputs/check/harvest-sound.webm 转 MP4，实录和宣传片均非手机真机录制。美术由内置 imagegen 原创生成，见[提示词](../docs/design/prompts.md)。音乐及音效由本作 [sounds.mjs](../sounds.mjs) 合成。未使用第三方角色或商业曲目。

## 当前测试产物

统一打包配置 my-orchard，批次 `20261217T183042300Z-097d46`，本地工作树构建。均为 test、离线、广告关闭，非正式渠道包。

- 微信主包 2,036,632 B，总计 5,708,128 B。game.js SHA-256 为 `cf61488344a35867169dc81bda7ecf9b7831640c350d78eea2d9759161cd07c8`。
- TapTap 官方转换 ZIP 为 4,183,317 B，SHA-256 为 `5b65c91512ba4d8d6e210b43af253e46c87beb63a00daae8e99bd5d96f124db7`。
- TapTap H5 ZIP 的 SHA-256 为 `68ffd17e8fcafcdf4664c4c582f99c0b9f3bc0f0ca5151654a6a3f7fdf7c78b8`。
