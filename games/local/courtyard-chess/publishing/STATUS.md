# 童年石子棋 · 上架资料

- 游戏为 `courtyard-chess`，本次检查时间为 2026-12-23（北京时间）。
- 对应版本为 1.0.0 的 Creator 3.8.8 工作树，规则版本 `courtyard-v1`。美术源文件见 [creator/art](../creator/art)。目标为微信小游戏和 TapTap H5。
- 已跑通选棋、动图教学、点按与拖动、吃子、胜负结算、再次开局。见[浏览器用例](../tests/browser.mjs)与[双会话测试](../tests/community.mjs)。
- 当前仅整理素材和测试构建，未上传、未提审、未上线。正式提审前需在各渠道的实际入口复核规格并配置应用、广告和生产服务。

| 资料       | 状态   | 交付与本次核验                                                                                                                                      |
| ---------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| 游戏简介   | 已提供 | [简介](copy/introduction.md)，核对棋种、规则数、玩法和残局数                                                                                        |
| 一句话推荐 | 已提供 | [推荐语](copy/tagline.md)                                                                                                                           |
| 开发者的话 | 已提供 | [开发者的话](copy/developer-note.md)，介绍各地家规                                                                                                  |
| 图标       | 已提供 | [方图](icon/courtyard.png)，1024 × 1024 PNG，561500 字节，全幅背景，不透明，未切圆角                                                                |
| 宣传图     | 已提供 | [横版](promo/images/summer.jpg) 1920 × 1080，695919 字节。[方版](promo/images/friends.jpg) 1440 × 1440，667082 字节。两张均为 JPG，仅片名，均无图标 |
| 宣传视频   | 已提供 | [放学后](promo/videos/after-school.mp4)，1280 × 720，34.14 秒，横版 MP4，H.264 与 AAC，12265001 字节                                                |
| 游戏内截图 | 已提供 | [9 张原始游戏画面](gameplay/screenshots)，均为 720 × 1280 PNG，各自小于 1.3 MB，按文件编号排列                                                      |
| 游戏内视频 | 已提供 | [三狼连跳](gameplay/videos/wolf.mp4)，720 × 1280，37.89 秒，竖版 MP4，H.264 与 AAC，13247856 字节                                                   |

## 采集与核对

本轮新作。插画与图集在本次任务中生成，音效与配乐由[合成脚本](../scripts/sounds.mjs)制作。封面与图标已实际打开核对，含两人对弈的土路、石子和围观伙伴的两幅封面已并排检查。用 ffprobe 读取图像与音视频流参数，用 sharp 验证图标无透明通道。

游戏画面来自 Windows 上 Chromium 触屏模拟、双倍像素密度、Creator WebGL 与 WebAudio。竖版用同机轮玩，直接采集 28 步的画面和声音，首秒开始走子，四连跳收尾并展示结算，没有外加字幕、旁白和商业界面。横版用另一组对局剪辑，依次展示憋葫芦、炮击、散窑、三人暗选与连成四子，使用游戏配乐。FFmpeg 转码、完整解码，复看逐秒画面，听取音效并复查片头片尾。均非微信或 TapTap 原生真机录制。

截图顺序为[狼羊连跳](gameplay/screenshots/01-wolf-chain.png)、[憋葫芦](gameplay/screenshots/02-gourd.png)、[散窑](gameplay/screenshots/03-kiln.png)、[小猫钓鱼](gameplay/screenshots/04-cat.png)、[上刀山](gameplay/screenshots/05-hill.png)、[蚂蚁搬家](gameplay/screenshots/06-ant.png)、[钻牛角尖儿](gameplay/screenshots/07-horn.png)、[大炮小炮动图教学](gameplay/screenshots/08-guide.png)和[摆四龙](gameplay/screenshots/09-dragon.png)。无旧资料或缺项。本地以[仓库保存的 TapTap 规格](../../../../docs/game-publishing.md)核对，未据此判定平台审核结果。
