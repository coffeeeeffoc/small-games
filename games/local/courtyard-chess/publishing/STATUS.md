# 童年石子棋 · 上架资料

- 游戏为 `courtyard-chess`，本次检查时间为 2026-12-23（北京时间），[新版界面核对](../docs/design/summer/README.md#实际画面对照)。
- 对应版本为 1.0.0 的 Creator 3.8.8 工作树，规则版本 `courtyard-v1`。美术源文件见 [creator/art](../creator/art)。目标为微信小游戏和 TapTap H5。
- 已跑通选棋、切换玩法、开局前演示、局内重播、点按与拖动、吃子、胜负结算、再次开局。见[浏览器用例](../tests/browser.mjs)与[双会话测试](../tests/community.mjs)。
- 当前仅整理素材和测试构建，未上传、未提审、未上线。正式提审前需在各渠道的实际入口复核规格并配置应用、广告和生产服务。

| 资料       | 状态   | 交付与本次核验                                                                                                                                      |
| ---------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| 游戏简介   | 已提供 | [简介](copy/introduction.md)，核对收录的棋、玩法和残局数                                                                                            |
| 一句话推荐 | 已提供 | [推荐语](copy/tagline.md)                                                                                                                           |
| 开发者的话 | 已提供 | [开发者的话](copy/developer-note.md)，介绍各地玩法                                                                                                  |
| 图标       | 已提供 | [方图](icon/courtyard.png)，1024 × 1024 PNG，561500 字节，全幅背景，不透明，未切圆角                                                                |
| 宣传图     | 已提供 | [横版](promo/images/summer.jpg) 1920 × 1080，695919 字节。[方版](promo/images/friends.jpg) 1440 × 1440，667082 字节。两张均为 JPG，仅片名，均无图标 |
| 宣传视频   | 已提供 | [放学后](promo/videos/after-school.mp4)，1280 × 720，53.23 秒，横版 MP4，H.264 与 AAC，16691205 字节                                                |
| 游戏内截图 | 已提供 | [9 张原始游戏画面](gameplay/screenshots)，均为 720 × 1280 PNG，单张 838634 到 1315476 字节，按文件编号排列                                          |
| 游戏内视频 | 已提供 | [三狼连跳](gameplay/videos/wolf.mp4)，720 × 1280，42.80 秒，竖版 MP4，H.264 与 AAC，10371753 字节                                                   |

## 采集与核对

本轮沿用小院封面和图标，新增玩具、纸签、按钮底板、手写字和功能插画。用 sharp 核对实际尺寸、格式、透明通道和字节数，打开图标和两幅封面并排检查。两幅封面都有两个孩子在土路上用石子下棋，身后三个伙伴围观。声音沿用[游戏内原声](../creator/audio)，随构建复制，背景曲压缩为 MP3。

九张截图和两段录像来自 Windows 上 Chromium 触屏模拟、双倍像素密度和 Creator WebGL。视频采集 WebAudio 原声，竖版用同机轮流下，连续展示 30 次走子，首秒选棋，四连跳收尾并展示结算。没有外加字幕、旁白或商业界面。横版另录选棋、先看演示、憋葫芦儿、大炮小炮、散窑、上刀山、蚂蚁搬家、小猫钓鱼和摆四龙，包含「雪地小队」和夜景。FFmpeg 剪辑、调整原声音量、转码和完整解码，用 ffprobe 检查图像与声音轨道，30 帧每秒。逐秒复看动作、结算和切换。均未使用微信或 TapTap 原生真机录制。

截图顺序为[狼羊连跳](gameplay/screenshots/01-wolf-chain.png)、[憋葫芦](gameplay/screenshots/02-gourd.png)、[散窑](gameplay/screenshots/03-kiln.png)、[小猫钓鱼](gameplay/screenshots/04-cat.png)、[上刀山](gameplay/screenshots/05-hill.png)、[蚂蚁搬家](gameplay/screenshots/06-ant.png)、[钻牛角尖儿](gameplay/screenshots/07-horn.png)、[大炮小炮动图教学](gameplay/screenshots/08-guide.png)和[摆四龙](gameplay/screenshots/09-dragon.png)。本轮更新全部游戏截图和两段视频。本地以[仓库保存的 TapTap 规格](../../../../docs/game-publishing.md)核对，未据此判定平台审核结果。
