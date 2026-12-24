# 词屿上架资料

- 游戏为 `letters-words2`，展示名《词屿》。
- 2026-12-24（北京时间）核对，对应 2.1.0。[18 个文件的 SHA-256 清单](SHA256SUMS)自身摘要为 `7033d70708b7186d36906dfbfe7fa5043982e2cef1220e51a61fcf9ad8b7f189`。
- 以手机竖屏为主，准备独立网页、TapTap H5 与微信小游戏。本批实录来自浏览器触屏环境。
- 基本闭环已成立。选词、练习、反馈、复习和再次进入均已实际操作。另测了双访客同题赛、商城与关卡结算，见[验证记录](../docs/design/voyage/validation.md)。
- [TapTap 版本发布](https://developer.taptap.cn/v3/492506/app/987557/store/update)的应用为 `987557`。网页游戏、需要联网服务，4 项资质全部通过，含隐私政策和检测。移动端 Android 与 iOS 均选择正式上线、过审后立即发布。无版号时平台按带「测试」标签的试玩提供。
- 北京时间 2026-12-24 16:56 完成提审，19:01 审核通过并上线。[版本记录](https://developer.taptap.cn/v3/492506/app/987557/store/version-records)中 `V-20261023` 为「已上线」。这个日期是草稿的创建日期。19:23 复核[包体库](https://developer.taptap.cn/v3/492506/app/987557/store/packages/h5)时 H5 版本 `958712` 标为「当前线上」，旧版 `333237` 标为「历史版本」。[玩家商店页](https://www.taptap.cn/app/987557)已显示新版选词介绍、十张游戏截图和「打开 APP 试玩」。
- 2.1.0 的[生产 ZIP](../outputs/check/letters-words2-taptap-h5-production-42f9d661e78da8a4.zip)在本机，69,371,812 字节，SHA-256 为 `42f9d661e78da8a4bf0edf67696de74779ca6d38b55145b7d85f1f69cf167ac2`。按竖屏预检和逐文件校验通过。2026-12-24 16:53 TapTap 解析完成。[包体库](https://developer.taptap.cn/v3/492506/app/987557/store/packages/h5)生成 H5 版本 `958712`，包体 `366765`，66.158 MB。刷新后确认草稿及提交页选择一致，竖屏，最低库 2.4.0，小游戏广告开启。
- 提审清单为「词屿」、教育、12 周岁以上，含三项文案、图标、两张宣传图、十张游戏截图和两个视频。图标为 image-1672097，宣传图为 image-1672071、image-1672072，截图为 image-1672229 至 image-1672238，横竖视频分别为 video-6328512、video-6328511。

## 必需资料

下表均对应上述工作区，检查日期为 2026-12-24。

| 类别 | 状态 | 文件与规格 | 检查方法 |
| --- | --- | --- | --- |
| 游戏简介 | 已提供 | [简介](copy/introduction.md)，215 字符 | 按实装选词、练习和同题赛入口逐句核对 |
| 一句话推荐语 | 已提供 | [推荐语](copy/tagline.md)，17 字符 | 一句，与实录中可用玩法对应 |
| 开发者的话 | 已提供 | [开发者的话](copy/developer-note.md)，150 字符 | 说明如何把同一册安排到两个学期及反馈方法 |
| 图标 | 已提供 | [信使海鸥](icon/ciyu-1024.png)，1024 × 1024 PNG，RGB，无透明通道 | 打开检查海天全幅背景和主体，保留直角，核对小尺寸识别 |
| 宣传图 | 已提供 | [横版](promo/images/ciyu-landscape.jpg) 1920 × 1080、[方版](promo/images/ciyu-square.jpg) 1440 × 1440，均为 JPG | 分别打开核对标题、构图和画面边缘 |
| 宣传视频 | 已提供 | [海岛旅程](promo/videos/ciyu-journey-1440x810.mp4)，1440 × 810，25.50 秒，MP4 / H.264，3,898,851 字节 | 横版，海岸插画结合真实翻卡、配对和拼字片段，逐段抽帧及全片解码 |
| 游戏内截图 | 已提供 | 10 张 1080 × 1920 PNG，依次为[识词](gameplay/screenshots/01-wave.png)、[配对](gameplay/screenshots/02-pairs.png)、[拼写](gameplay/screenshots/03-spelling.png)、[语境](gameplay/screenshots/04-context.png)、[翻卡](gameplay/screenshots/05-flashcard.png)、[拼盘](gameplay/screenshots/06-tiles.png)、[中选英](gameplay/screenshots/07-translate.png)、[音标](gameplay/screenshots/08-phonetics.png)、[选择单元](gameplay/screenshots/09-units.png)、[调整高中学期](gameplay/screenshots/10-schedule.png) | 运行 H5 后用手机视口截取实际练习画面。逐张核对场景、文字、尺寸和比例 |
| 游戏内视频 | 已提供 | [五词练习](gameplay/videos/ciyu-five-words-1080x1920.mp4)，1080 × 1920，34.93 秒，MP4 / H.264，1,746,942 字节 | Chrome 触屏视口 360 × 640，三倍像素，按录制时间戳编码。从操作进入练习到五题结算，结尾保留结果页。无后贴界面或字幕 |

## 本次检查记录

- 文案计数包含标点，不含空白。图标与封面为本次制作，[创作记录](../docs/design/voyage/art.md)含提示和来源。实际游玩素材采集自本地运行版本。录制后对读音消歧、下载和跨年级筛选做过修正，未将录制内容当作这些修正的验证。
- 以 ffprobe 核对全部图片和视频的实际格式、尺寸和流。两部视频都为无声画面，使用 FFmpeg 开启解码错误中止并完整解码通过。游戏内音效与单词读音另测。
- 八类基础资料无缺项。本目录无复用的旧版录屏。文件散列按本目录内相对路径计算。
- 对照仓库[上架资料规范](../../../../docs/game-publishing.md)中的 2026-10-26、27 日 TapTap 规格快照。已在实际版本页核对素材数量与位置，未验证 TapTap 或微信真机广告。
