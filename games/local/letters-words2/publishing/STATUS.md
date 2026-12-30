# 词屿上架资料

**2026-12-30 · 哔哩哔哩小游戏 IAA 联调**

测试包 v2.4.0（竖屏），独立 ZIP 的 SHA-256 前 12 位为 `824c2abc1635`。[联调批次与制品位置](../../../../docs/operations/bilibili-20261230.md) · [上架文案和试玩路径](copy/bilibili.md)。

「海风来信」收藏 wave，翻完 6 张预习卡，选 C 海浪，显示「答对了」和已独立答对 1/3 次。

软著登记证及相关资质待提供，未取得正式 AppID，未上传、未提审。

## 2026-12-30 · TapTap dev1 候选（未提审）

[商店页](https://www.taptap.cn/app/987557) · [17 款对照与验证范围](../../../../docs/operations/taptap-dev1-20261230.md)。仅供本地比较，线上版本和提审记录未变。

功能列表很长，第一次使用容易以为要先配置学习计划。首页说明可以直接练习，学习用途是可选的切换入口。

用拼写、配对、词卡说明具体怎么学，日历放在练习之后。

- 文案　[一句话](copy/taptap/20261230/tagline.md)、[游戏介绍](copy/taptap/20261230/introduction.md)、[开发者的话](copy/taptap/20261230/developer-note.md)
- 图标　[PNG 1024×1024](icon/ciyu-1024.png)
- 宣传图　[JPG 1920×1080](promo/images/ciyu-landscape.jpg)、[JPG 1440×1440](promo/images/ciyu-square.jpg)
- 游戏截图　[1 · PNG 1080×1920](gameplay/screenshots/01-tiles.png)、[2 · PNG 1080×1920](gameplay/screenshots/04-spelling.png)、[3 · PNG 1080×1920](gameplay/screenshots/05-pairs.png)、[4 · PNG 1080×1920](gameplay/screenshots/02-card.png)、[5 · PNG 1080×1920](gameplay/screenshots/06-context.png)、[6 · PNG 1080×1920](gameplay/screenshots/09-calendar.png)
- 实机录屏　[MP4 1080×1920 · 42.67 秒](gameplay/videos/ciyu-six-words-1080x1920.mp4)
- 宣传片　[MP4 1440×810 · 30.60 秒](promo/videos/ciyu-journey-1440x810.mp4)

本轮已提供并逐件核对以上八类。图片读取尺寸并看图，视频解码并抽帧，沿用素材保留原始录制环境。图集按建议顺序排列。

TapTap H5 测试包 · SakuraFrp · 批次 `20261229T174458405Z-1d4f14` · SHA-256 `fc2725f664b91de7cffe0f86c3a513cbb38941c13cc6354ef0d797263e4fa829`。

Chrome 触控验证通过。跳过用途设置，直接开始学习。开发模式和广告关闭，未在 TapTap 客户端、真机或生产服验证。

## 2.4.0 图标与辅助文字

- 北京时间 2026-12-27。游戏提交 `bacbe6e404938fa28317dab79b5c7cde3542335d`。图标主导分组入口，浅色文字辅助说明。详见[画面对照](../docs/design/voyage/study/review.html)和[触控复测](../docs/design/voyage/validation.md)。
- [竖屏正式包](../outputs/check/letters-words2-taptap-h5-production-482a9fafc51d30c7.zip)为 69,455,669 字节，SHA-256 为 `482a9fafc51d30c7813d46ee145547b9e0df3105fe6b25914b9f2fe09cccabb8`，构建批次 `20261226T191916386Z-38cc15`。逐个核对 2,548 个文件，包括 2,379 个录音分片。从 ZIP 解包后用浏览器核对首页、用途、排序、选词与听读入口。微信测试批次 `20261226T191941295Z-f062d5`，主包 2,029,834 字节，词书分包 2,655,532 字节。
- 03:21 在[词屿包体库](https://developer.taptap.cn/v3/492506/app/987557/store/packages/h5)创建 H5 版本 **1001426**，显示 66.238 MB，最低库 2.4.0，竖屏。刷新[版本发布](https://developer.taptap.cn/v3/492506/app/987557/store/update)后，草稿 V-20261226 已自动保存包体 **389212**，过审后立即发布。原有商店文案、十张截图和两段视频保留。仓库内的上架录屏取自下方首个候选，新的图标与标签位置请看本节画面对照。
- 03:34 智能预审通过，TapTap 已受理。核对[版本记录](https://developer.taptap.cn/v3/492506/app/987557/store/version-records)中的「更新游戏，提交审核」事件，V-20261226 状态为「审核中」。提审页显示 H5 版本 1001426、包体 389212，Android 和 iOS 均为正式上线，过审后立即发布。此时上一版 V-20261225-1 仍为「已上线」。

## 2.4.0 学习用途与词库概览

- 北京时间 2026-12-26。[词屿](https://www.taptap.cn/app/987557)应用 ID 为 `987557`，开发者 ID 为 `492506`。游戏提交 `10dd539c7bebf363a630d4d08a4ca3eb7e5a4ab5`。见[画面对照](../docs/design/voyage/study/review.html)与[验证记录](../docs/design/voyage/validation.md)。
- [正式竖屏 H5](../outputs/check/letters-words2-taptap-h5-production-66e6ce728bff1961.zip)为 69,453,668 字节，SHA-256 为 `66e6ce728bff19617190e284c3e94a7fa892776a5b61913e313823968bb9ea2c`。批次 `20261226T152029727Z-798802`，无开发入口，正式服务、广告位沿用原配置。核对 ZIP 内 2,548 个文件的大小与摘要，TapTap CLI 竖屏预检无警告或违规。
- [微信测试工程](../outputs/platform-packages/wechat-minigame/game/)批次 `20261226T152637113Z-c7ada0`，主包 2,025,219 字节，词书分包 2,655,532 字节。SDK 模拟通过，未向微信提审。
- [版本发布](https://developer.taptap.cn/v3/492506/app/987557/store/update)核对时草稿为 `V-20261226`，选择过审后立即发布。上次上线 H5 为 `981155`，包体为 `378468`。
- 北京时间 2026-12-27 00:00，在[包体库](https://developer.taptap.cn/v3/492506/app/987557/store/packages/h5)创建 H5 版本 **998854**，文件名 `letters-words2-taptap-h5-production-66e6ce728bff1961.zip`，显示 66.236 MB，竖屏，最低支持库 2.4.0。草稿已选择包体 **387777**，核对游戏简介、首页推荐语和开发者的话已自动保存。仓库内截图和视频已重录，后台十个截图位均已占用，批量上传未打开文件选择器，此次草稿沿用此前的十张截图和两段视频。
- 学习版与资料已从 `b303dc66d` 推至 `b64df5b42`，[CI](https://github.com/coffeeeeffoc/small-games/actions/runs/51969234509)和 [Pages 部署](https://github.com/coffeeeeffoc/small-games/actions/runs/51969234465)通过。00:09 在独立浏览器访问[公开网页](https://coffeeeeffoc.github.io/small-games/dev/games/letters-words2/)，确认四种用途、常用排序、词库概览、返回与拓展入口。部署后原 Chrome 标签一度仍显示旧导航。

## 2.3.1 学习日历与拾词修正版

- 北京时间 2026-12-26。[词屿](https://www.taptap.cn/app/987557)应用 ID 为 `987557`，对应提交 `77f9b7cd7fd9f7cd663424be5fdf8cac17408dd7`。见[画面对照与补学示例](../docs/design/voyage/tide/review.html)、[体验与验证](../docs/design/voyage/validation.md)和[数据范围](../docs/design/voyage/data.md)。
- [正式 H5](../outputs/check/letters-words2-taptap-h5-production-26881e78dda2bfcc.zip)为 69,447,707 字节，SHA-256 为 `26881e78dda2bfcc33c2f3ada56d64348dad09896b2772b3f8333a27358c8132`。批次 `20261225T155222426Z-b02c71`。在 2.3.0 基础上标明漏学原定日期，补上读屏信息，学习手记改用玩家设定的次数，小屏完整显示「初步掌握」。
- [微信测试工程](../outputs/platform-packages/wechat-minigame/game/)批次 `20261225T155218403Z-18383e`，主包 2,016,631 字节，词书分包 2,655,460 字节。固定路径已更新到本批次。微信 SDK 模拟通过，未向微信提审。
- 00:02 在[包体库](https://developer.taptap.cn/v3/492506/app/987557/store/packages/h5)创建竖屏 H5 版本 `981155`，包体 `378468`。在审期间无法选入新包，00:03 撤回刚提交的 2.3.0，沿用原草稿 `V-20261225-1` 换包。刷新[版本发布](https://developer.taptap.cn/v3/492506/app/987557/store/update)后核对包体 ID、文件名、最低库 2.4.0、教育类、12+、十张截图、两部视频和已开启的小游戏广告。四项资质已通过。
- 00:04 智能预审通过，[版本记录](https://developer.taptap.cn/v3/492506/app/987557/store/version-records)确认正式受理。Android、iOS 均选择正式上线、过审后立即发布。平台按带「测试」标记的试玩提供。00:51 复核时，`V-20261225-1` 处于「审核中」，`V-20261225` 为「已上线」。
- 00:38 [公开网页](https://coffeeeeffoc.github.io/small-games/dev/games/letters-words2/)已更新至相同游戏提交。旧档继续学习、断网重启和高中单元录音的验证见[公开网页复测](../docs/design/voyage/validation.md#公开网页复测)。
- 01:46 [版本记录](https://developer.taptap.cn/v3/492506/app/987557/store/version-records)先后记载「审核通过」和「游戏上线」，`V-20261225-1` 已上线。02:37 复核[包体库](https://developer.taptap.cn/v3/492506/app/987557/store/packages/h5)，「当前线上」为 `981155`，文件名 `letters-words2-taptap-h5-production-26881e78dda2bfcc.zip`，显示 66.23 MB。`980584` 和 `967598` 均已列为历史版本。[玩家页](https://www.taptap.cn/app/987557)显示学习日历和逐字母改错的新版简介、开发者的话、10 张游戏截图、12+ 与「打开 APP 试玩」。未在手机上实际启动 TapTap 或播放广告。

## 2.3.0 首次提审记录

- 2026-12-25 北京时间。应用[词屿](https://www.taptap.cn/app/987557)，ID 为 `987557`。游戏代码对应 `61f33a6aae386c3076c433096c8a363e4116b825`。见[画面对照](../docs/design/voyage/tide/review.html)、[体验与验证](../docs/design/voyage/validation.md)、[数据范围](../docs/design/voyage/data.md)。
- [正式 H5](../outputs/check/letters-words2-taptap-h5-production-af74d656e75e6a3d.zip)为 69,447,276 字节。SHA-256 为 `af74d656e75e6a3def8d1e43e6612ed94db78ed33a9cba10dd2dc08084315711`。批次 `20261225T151025034Z-bde236`，联网和激励广告配置开启，竖屏，正式 API。重新解压并逐件比对 2,547 个文件。
- 当时的微信测试批次为 `20261225T151022387Z-7510dd`，主包 2,015,713 字节，词书分包 2,655,460 字节。使用 SDK 模拟器检查，无微信审核或真机广告结论。
- 本版重新编写简介、推荐语和开发者的话，替换十张运行截图、实录与横版宣传片，复用海鸥图标和两张海岛宣传图。[18 项文件清单](SHA256SUMS)的 SHA-256 为 `09561400eea55918c9587ef1b7bf760bbd43949948bbef162ef54f68630e472c`。
- 12 月 25 日 23:24 选入竖屏 H5 版本 `980584`，包体 `378174`。23:37 首次提审。此包已在 12 月 26 日 00:03 撤回，改选上方的修正版。

## 2.2.0 联网版

- [玩家商店页](https://www.taptap.cn/app/987557)对应 `letters-words2`，游戏名《词屿》，应用 ID 为 `987557`。客户端和服务端代码见 `55a37d711a48908facd42845f1f6509d23f322e7`，测试范围见[验证记录](../docs/design/voyage/validation.md)。
- 北京时间 2026-12-25 07:17，[包体库](https://developer.taptap.cn/v3/492506/app/987557/store/packages/h5)确认 2.2 竖屏 H5 版本 `967598`，包体 `371506`。[生产 ZIP](../outputs/check/letters-words2-taptap-h5-production-63c37d5039d659b8.zip)为 69,372,422 字节，SHA-256 为 `63c37d5039d659b8d9db3dcc80dbb624efdeb74407beab62ac1bd70521520d82`。
- [版本发布](https://developer.taptap.cn/v3/492506/app/987557/store/update)草稿 `V-20261225` 重新选用上述 H5 包，刷新后版本 ID 和包体 ID 均与上传记录相符。最低库为 2.4.0，竖屏，小游戏广告开启。移动端 Android、iOS 均为正式上线、过审后立即发布。四项资质均已通过。平台按带「测试」标记的试玩提供。
- 当时沿用 2.1 的商店素材。重新校验 18 个文件，均与提交 `55a37d711` 的清单相符。发布页显示 10 张游戏截图和 2 个视频。原视频展示练习过程，新版社区与钱包另做实测。
- 北京时间 2026-12-25 10:33，智能预审通过，[版本记录](https://developer.taptap.cn/v3/492506/app/987557/store/version-records)确认已提交审核。12:59 审核通过并立即上线。13:47 复核[包体库](https://developer.taptap.cn/v3/492506/app/987557/store/packages/h5)，版本 `967598` 为「当前线上」，文件名和 66.159 MB 包体均与提交版本一致。`958712` 已转为「历史版本」。

## 2.1.0 上线记录

- 2026-12-24（北京时间）核对，对应 2.1.0。当时的 18 个文件清单自身摘要为 `7033d70708b7186d36906dfbfe7fa5043982e2cef1220e51a61fcf9ad8b7f189`。
- 以手机竖屏为主，准备独立网页、TapTap H5 与微信小游戏。本批实录来自浏览器触屏环境。
- 基本闭环已成立。选词、练习、反馈、复习和再次进入均已实际操作。另测了双访客同题赛、商城与关卡结算，见[验证记录](../docs/design/voyage/validation.md)。
- [TapTap 版本发布](https://developer.taptap.cn/v3/492506/app/987557/store/update)的应用为 `987557`。网页游戏、需要联网服务，4 项资质全部通过，含隐私政策和检测。移动端 Android 与 iOS 均选择正式上线、过审后立即发布。无版号时平台按带「测试」标签的试玩提供。
- 北京时间 2026-12-24 16:56 完成提审，19:01 审核通过并上线。[版本记录](https://developer.taptap.cn/v3/492506/app/987557/store/version-records)中 `V-20261023` 为「已上线」。这个日期是草稿的创建日期。19:23 复核[包体库](https://developer.taptap.cn/v3/492506/app/987557/store/packages/h5)时 H5 版本 `958712` 标为「当前线上」，旧版 `333237` 标为「历史版本」。[玩家商店页](https://www.taptap.cn/app/987557)已显示新版选词介绍、十张游戏截图和「打开 APP 试玩」。
- 2.1.0 的[生产 ZIP](../outputs/check/letters-words2-taptap-h5-production-42f9d661e78da8a4.zip)在本机，69,371,812 字节，SHA-256 为 `42f9d661e78da8a4bf0edf67696de74779ca6d38b55145b7d85f1f69cf167ac2`。按竖屏预检和逐文件校验通过。2026-12-24 16:53 TapTap 解析完成。[包体库](https://developer.taptap.cn/v3/492506/app/987557/store/packages/h5)生成 H5 版本 `958712`，包体 `366765`，66.158 MB。刷新后确认草稿及提交页选择一致，竖屏，最低库 2.4.0，小游戏广告开启。
- 提审清单为「词屿」、教育、12 周岁以上，含三项文案、图标、两张宣传图、十张游戏截图和两个视频。图标为 image-1672097，宣传图为 image-1672071、image-1672072，截图为 image-1672229 至 image-1672238，横竖视频分别为 video-6328512、video-6328511。

## 必需资料

下表对应 2.3.0 和 2.3.1 共用的商店资料，核对日期为 2026-12-26。

| 类别 | 状态 | 文件与规格 | 检查方法 |
| --- | --- | --- | --- |
| 游戏简介 | 已提供 | [简介](copy/introduction.md)，222 字符 | 对照四种学习用途、概览、练习与复习入口 |
| 一句话推荐语 | 已提供 | [推荐语](copy/tagline.md)，13 字符 | 一句，与实录中可用玩法对应 |
| 开发者的话 | 已提供 | [开发者的话](copy/developer-note.md)，131 字符 | 说明学习用途与自选常用功能 |
| 图标 | 已提供 | [信使海鸥](icon/ciyu-1024.png)，1024 × 1024 PNG，RGB，无透明通道 | 打开检查海天全幅背景和主体，保留直角，核对小尺寸识别 |
| 宣传图 | 已提供 | [横版](promo/images/ciyu-landscape.jpg) 1920 × 1080、[方版](promo/images/ciyu-square.jpg) 1440 × 1440，均为 JPG | 分别打开核对标题、构图和画面边缘 |
| 宣传视频 | 已提供 | [从预习到复习](promo/videos/ciyu-journey-1440x810.mp4)，1440 × 810，30.60 秒，MP4 / H.264，877,238 字节 | 横版，真实选词、学习与查日历片段，逐段抽帧及全片解码 |
| 游戏内截图 | 已提供 | 10 张 1080 × 1920 PNG，依次为[拾词](gameplay/screenshots/01-tiles.png)、[词卡](gameplay/screenshots/02-card.png)、[英选中](gameplay/screenshots/03-meaning.png)、[拼写](gameplay/screenshots/04-spelling.png)、[配对](gameplay/screenshots/05-pairs.png)、[语境](gameplay/screenshots/06-context.png)、[音标](gameplay/screenshots/07-phonetics.png)、[选择单元](gameplay/screenshots/08-units.png)、[学习日历](gameplay/screenshots/09-calendar.png)、[复习安排](gameplay/screenshots/10-schedule.png) | 运行 H5 后用手机视口截取实际练习画面。逐张核对场景、文字、尺寸和比例 |
| 游戏内视频 | 已提供 | [六词拾词](gameplay/videos/ciyu-six-words-1080x1920.mp4)，1080 × 1920，42.67 秒，MP4 / H.264，2,027,367 字节 | Chrome 触屏视口 360 × 640，三倍像素，按录制时间戳编码。从首帧开始拾词，六词全部拼对，演示改单个字母、看词卡和查复习日期，结尾保留结果页。无后贴界面或字幕 |

## 2.4 素材制作与检查记录

- 八类资料均可在本目录查看，文件摘要见 [SHA256SUMS](SHA256SUMS)。文案按非空白字符计数，图标、横版封面和方版封面保留原品牌插画。
- 从本次 ZIP 解包后加载的正式 H5 录制和截图。十张截图为竖屏实机尺寸的浏览器模拟画面。两段视频无声，横版分三段展示用途选择、词卡和复习安排，竖版保留完整六词练习。ffprobe 验证规格，FFmpeg 完整解码，逐张检查截图和分段抽帧。
- 对照[上架资料规范](../../../../docs/game-publishing.md)与应用后台。仓库资料与平台采用的资料分别记录，未做微信或 TapTap 手机实测。

## 2.3 素材制作与检查记录

- 文案计数包含标点，不含空白。图标与封面沿用海岛主题，[创作记录](../docs/design/voyage/art.md)含提示和来源。实际游玩素材采集自 2.3 的正式 H5 候选包 `a9d7def7bdd191ab`。后续补入中考词表 VCD 的词类键，修正学习手记、小屏和漏学日期提示，增加读屏内容，更新离线索引。核对候选包和提审包，录制中的拼词、词卡、正常排期和选词画面未受影响。
- 以 ffprobe 核对全部图片和视频的实际格式、尺寸和流。两部视频都为无声画面，使用 FFmpeg 开启解码错误中止并完整解码通过。Chromium 分别播放到结束，另核对逐段抽帧。游戏内音效与单词读音另测。
- 八类基础资料无缺项。本目录无复用的旧版录屏。文件散列按本目录内相对路径计算。
- 对照仓库[上架资料规范](../../../../docs/game-publishing.md)中的 2026-10-26、27 日 TapTap 规格快照。未验证 TapTap 或微信真机广告。
