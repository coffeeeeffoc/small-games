# 围捕小队上架资料

**2026-12-30 · 哔哩哔哩小游戏 IAA 联调**

测试包 v1.0.0（竖屏），独立 ZIP 的 SHA-256 前 12 位为 `c3bd066949f0`。[联调批次与制品位置](../../../../docs/operations/bilibili-20261230.md) · [上架文案和试玩路径](copy/bilibili.md)。

巡逻 01「三路合围」，拖一号队员到右侧出口，小偷走到最上方。已走 0→1 步，撤销后双方复位、步数回到 0。

软著登记证及相关资质待提供，未取得正式 AppID，未上传、未提审。

## 2026-12-30 · TapTap dev1 候选（未提审）

[商店页](https://www.taptap.cn/app/982507) · [17 款对照与验证范围](../../../../docs/operations/taptap-dev1-20261230.md)。仅供本地比较，线上版本和提审记录未变。

同为街区追逃，单看海湾围捕的题材很难和实时版区分。加载时显示真实资源进度和第一步走法，保留原关卡与续局规则。

首图显示可走路口和剩余出口，开头强调轮流走，和街区围捕区分。

- 文案　[一句话](copy/taptap/20261230/tagline.md)、[游戏介绍](copy/taptap/20261230/introduction.md)、[开发者的话](copy/taptap/20261230/developer-note.md)
- 图标　[PNG 1254×1254](icon/icon.png)
- 宣传图　[JPG 1440×1440](promo/images/cover-1440x1440.jpg)、[JPG 1920×1080](promo/images/cover-1920x1080.jpg)
- 游戏截图　[1 · JPG 780×1688](gameplay/screenshots/01-patrol-780x1688.jpg)、[2 · JPG 780×1688](gameplay/screenshots/03-pursuit-780x1688.jpg)、[3 · JPG 780×1688](gameplay/screenshots/02-trial-780x1688.jpg)、[4 · JPG 780×1688](gameplay/screenshots/04-duel-780x1688.jpg)
- 实机录屏　[MP4 780×1688 · 27.57 秒](gameplay/videos/gameplay-780x1688.mp4)
- 宣传片　[MP4 1280×720 · 20.53 秒](promo/videos/promo-1280x720.mp4)

本轮已提供并逐件核对以上八类。图片读取尺寸并看图，视频解码并抽帧，沿用素材保留原始录制环境。图集按建议顺序排列。

TapTap H5 测试包 · SakuraFrp · 批次 `20261229T173418600Z-cfaf9c` · SHA-256 `be4d4ca8e330f763839f65fcd67a3ad8e1dceae19b47f22b02d403a8fc83a7f6`。

Chrome 触控验证通过。进入第 1 张地图，选择队员并走到相邻路口。开发模式和广告关闭，未在 TapTap 客户端、真机或生产服验证。

**2026-12-27 · TapTap H5 顶部适配**

复用共享布局，居中胶囊下实点设置和每日任务均能打开。仅作为布局回归，不上传或提审。

源码 `2c47a7ec9dd5`，批次 `undefined`。ZIP 的 SHA-256 为 `57fd81e9ce19f90d9dd3e8c59f97aa0c1d18d72611c13430b753388f4e4ae4b1`。Chromium 离线检查四档竖屏的右上与居中胶囊，另测无菜单定位和普通浏览器。沿用已有八类上架资料，本次未测真机、实际广告或生产联机。

## 2026-12-26 · 微信小游戏《围捕小队》发布准备

- 官方开发者工具已核对 `wxb08f68fcf73f459c`，项目 `cops-robbers`，Creator 3.8.8 竖屏原生版 1.1.0。正式批次 `20261226T110502725Z-1c234d`，工程 `outputs/wechat-release/game/`，不含私人设置和构建清单，共 6,375,084 B。运行文件 SHA-256 为 `f59cca4a7a505202428291955d78ccd3e0bb7b12356089fde1547005f018cbf6`，已与模拟副本和构建批次比对。
- [微信简介、内容介绍及隐私核对稿](copy/wechat.md)和[图标候选](icon/icon.png)。原八类材料均在，本轮核对清单及图片，完整解码当前实录和宣传视频。原浏览器素材保留原渠道标注。绑定回合制解谜项目 cops-robbers，不能选实时追逐版或其他名称相近的游戏。
- 本机微信开发者工具模拟器画面保存在 `outputs/wechat-release/` 下。实测巡逻第一关、选择队员、移动一步及逃方应答。
- 开发模式与微信广告关闭，生产 API 为 `https://api.nenggongzhiren.cn/small-games/v1`。服务健康检查正常，模拟器报告 `https://api.nenggongzhiren.cn` 不在 request 合法域名列表。需核对该账号配置、刷新开发工具域名并复测。未完成真机及正式联机验收。
- 本轮官方助手工作区为 `outputs/wechat-release/`，项目为其下的 `game/`。最后核对停在登录绑定，微信基础资料、服务类目、认证、小游戏备案、资质、ICP 和版本记录尚未确认。本轮未向微信提交或发布。

- 游戏为 围捕小队（`cops-robbers`），本轮核对日期为 2026-12-14。
- 素材来自 Cocos Creator 3.8.8 的 1.1.0 交互更新。编译批次为 `20261214T151255593Z-07853d`，对应联网开发 H5 包 SHA-256 为 `84cf6b3ff4509bee21ba014108667724f077e205075c10a2d86b131612dcfdca`。截图和录像使用该构建的独立测试副本，关闭网络服务、开发按钮和广告。后续打包产生的 ZIP 单独计算指纹。
- 已在 Chromium 模拟手机竖屏跑通基本闭环。进入「小镇巡逻」第 1 关「三路合围」，切换三名队员，按七步路线封住退路，进入胜利结算。 [操作图集](../docs/design/creator/atlas.html)可离线查看，需保留同目录的 `screens.jpg`。
- 本次整理微信小游戏与 TapTap 的候选素材，尚未上传或提审。正式提交前还需核对实际账号素材规格、应用 ID、请求域名、生产服务和设备表现。

## 必需资料

| 类别 | 状态 | 文件和规格 | 版本及核验 |
| --- | --- | --- | --- |
| 游戏简介 | 已提供 | [简介](copy/introduction.md) | 1.1.0，2026-12-14 对照实际规则及模式 |
| 一句话推荐语 | 已提供 | [推荐语](copy/tagline.md) | 1.1.0，2026-12-14 核对核心目标 |
| 开发者的话 | 已提供 | [开发者的话](copy/developer-note.md) | 1.1.0，2026-12-14 核对操作与语气 |
| 图标 | 已提供 | [PNG 图标](icon/icon.png)，1254×1254，RGB 无透明通道 | 1.1.0，2026-12-14 检查细节和缩略图 |
| 宣传图 | 已提供 | [横版](promo/images/cover-1920x1080.jpg) 1920×1080 及 [方版](promo/images/cover-1440x1440.jpg) 1440×1440 | 1.1.0，2026-12-14 检查标题、人物、裁边和文件大小 |
| 宣传视频 | 已提供 | [宣传片](promo/videos/promo-1280x720.mp4)，1280×720，20.53 秒，MP4，H.264 和 AAC | 1.1.0，2026-12-14 检查两场短局试炼的实录、转场、封面和音轨 |
| 游戏内截图 | 已提供 | [巡逻包抄](gameplay/screenshots/01-patrol-780x1688.jpg)、[两侧夹击](gameplay/screenshots/02-trial-780x1688.jpg)、[出口竞速](gameplay/screenshots/03-pursuit-780x1688.jpg)、[限步周旋](gameplay/screenshots/04-duel-780x1688.jpg)、[三路合围](gameplay/screenshots/05-intercept-780x1688.jpg)，5 张同尺寸 JPG，780×1688 | 1.1.0，2026-12-14 逐张核对 Chromium 的 Cocos 画布和触摸操作 |
| 游戏内视频 | 已提供 | [完整实录](gameplay/videos/gameplay-780x1688.mp4)，780×1688，27.57 秒，MP4，H.264 和 AAC | 1.1.0，2026-12-14 Chromium 触屏模拟，游戏画布和原声音效直录 |

## 本次检查记录

- 实录覆盖首次提示、直接拖动、点选、双方依次移动、合围及庆祝。宣传片另录游戏画面，使用本游戏的封面、精灵与程序合成配乐。[动作与验证记录](../docs/design/creator/README.md)含失败与接触抓捕说明。没有用微信真机或 TapTap 客户端录制。
- 逐张检查图像，抽帧复看录像，使用 ffprobe 确认像素、时长、编码及音轨，并用 FFmpeg 完整解码。文件清单和摘要见 [SHA256SUMS](SHA256SUMS)。
- 规格核对采用 small-games 的 `docs/game-publishing.md` 所记录的 2026-10-26、2026-10-27 上传页要求。2026-12-14 未获得 TapTap 后台的有效授权，未能复核当前账号入口和历史上架状态。
- 八类本地素材已齐。本轮未替换渠道上的任何历史文件。真实广告位和提审结果另行验收。
