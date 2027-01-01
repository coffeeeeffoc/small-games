# 我的果园 · 上架资料

## 2027-01-02 · 我的果园 · 自由搭建与八地经营

游戏 `my-orchard`，本地 v1.0.0 开发候选。以下为本次可直接查看的资料，未提交商店。[设计与试玩记录](../docs/design/yard-20270102/verification.md) · [微信说明](copy/wechat.md) · [核对清单](SHA256SUMS)

| 资料 | 状态 | 文件 |
| --- | --- | --- |
| 一句话 | 已提供 | [摘一篮苹果，给自己搭座乘凉的棚子。](copy/taptap/20270102/tagline.md) |
| 介绍 | 已提供 | [从采摘到动手建造](copy/taptap/20270102/introduction.md) |
| 开发者的话 | 已提供 | [给木屋找门](copy/taptap/20270102/developer-note.md) |
| 图标 | 已提供 | [PNG 1024×1024](icon/orchard.png) |
| 宣传图 | 已提供 | [方版 JPG 1440×1440](promo/images/cover.jpg) · [横版 JPG 1920×1080](promo/images/promo.jpg) |
| 游戏截图 | 已提供 | 以下十张 JPG，均为 720×1280 |
| 游戏实录 | 已提供 | [零金币出发，亲手搭架晾苹果](gameplay/videos/yard-20270102.mp4) · MP4 720×1280，49.65 秒 |
| 宣传片 | 已提供 | [木工台到林间果摊](promo/videos/yard-tour-20270102.mp4) · MP4 1280×720，34.23 秒 |

[1 木屋](gameplay/screenshots/taptap/20270102/house.jpg) · [2 图册](gameplay/screenshots/taptap/20270102/book.jpg) · [3 选址](gameplay/screenshots/taptap/20270102/build.jpg) · [4 拉锯](gameplay/screenshots/taptap/20270102/saw.jpg) · [5 备料](gameplay/screenshots/taptap/20270102/costs.jpg) · [6 晾果](gameplay/screenshots/taptap/20270102/drying.jpg) · [7 金毛](gameplay/screenshots/taptap/20270102/dog.jpg) · [8 橘猫](gameplay/screenshots/taptap/20270102/cat.jpg) · [9 休息](gameplay/screenshots/taptap/20270102/quilt.jpg) · [10 世界果园](gameplay/screenshots/taptap/20270102/gardens.jpg)

2027-01-02 逐项读文、看图、读取尺寸并对视频抽帧和整段解码。两段新视频为 H.264、30 帧、AAC，直接录自本机 Chromium WebGL 游戏和游戏音轨。竖屏从开园礼的成树采摘，至三颗苹果上架，晾好出售另见试玩记录。横屏和图集包含独立拍摄存档。拍摄关闭开发面板，不代表真机性能。图标和宣传图沿用原素材。

本机测试批次 `20270101T190510454Z-29aa78`。微信与 TapTap H5 均为测试服、广告关闭、开发模式关闭。H5 ZIP 为 15,607,450 字节，SHA-256 为 `dcb316e0aba81f6d3a3e31f1d833877fcabe879a10a342efeebe5540779b6079`。微信按构建清单计主包 2,789,325 字节，合计 18,351,811 字节，另计本地私有配置与清单 1,152 字节。七个分包逐一核对，最大的地景包为 3,529,990 字节。核对图标图集，八份猫狗模型解压后与源文件逐字节一致。

连铺选位和地板画面调整后的测试批次 `20270101T224050309Z-9845d1`。微信和 TapTap H5 的测试服、广告和开发模式设置同上。微信主包 2,790,103 字节，七个分包中最大的地景包为 3,529,990 字节，合计 18,352,589 字节，另计私有配置与清单 1,152 字节。核对图集以及全部 16 份解压模型。H5 ZIP 为 15,608,095 字节，SHA-256 为 `be3aafd1eb28424e2a45f46f69847122ef1c1a77487493a1e225fcd0b9070efc`，从 ZIP 解压实测触控中断、画面恢复、横竖屏切换和铺地。

本机微信开发者工具无法识别工程模板里的 AppID，提示「不存在此 AppID」。仅在隔离的模拟器副本改用本机已登录账号下对应的小游戏标识，逐项比对 335 个文件，除 `project.config.json` 的 AppID 外内容一致。仓库与构建制品未改标识。模拟器截图见[试玩记录](../docs/design/yard-20270102/verification.md)。尚未进行真机、真实广告及正式环境验收，未上传或提审。

**2026-12-30 · 哔哩哔哩小游戏 IAA 联调**

测试包 v1.0.0（竖屏），独立 ZIP 的 SHA-256 前 12 位为 `4267f1d55379`。[联调批次与制品位置](../../../../docs/operations/bilibili-20261230.md) · [上架文案和试玩路径](copy/bilibili.md)。

青竹湖畔开园 → 背包选甜橙 → D6 播种浇水 → 萌芽。重新编译后地图保持 2/120 棵、D6 甜橙树萌芽和背包 2。

软著登记证及相关资质待提供，未取得正式 AppID，未上传、未提审。

## 2026-12-30 · TapTap dev1 候选（未提审）

[商店页](https://www.taptap.cn/app/1182956) · [17 款对照与验证范围](../../../../docs/operations/taptap-dev1-20261230.md)。仅供本地比较，线上版本和提审记录未变。

风景、猫狗和种植容易盖过进园马上能摘果这一点。开园礼显示已选好的组合和直接安家后的采摘动作。

采摘近景先于风景，接上走动和猫狗互动，日记靠后。首张为从本轮浏览器测试包直接截取的苹果采摘近景。

- 文案　[一句话](copy/taptap/20261230/tagline.md)、[游戏介绍](copy/taptap/20261230/introduction.md)、[开发者的话](copy/taptap/20261230/developer-note.md)
- 图标　[PNG 1024×1024](icon/orchard.png)
- 宣传图　[JPG 1440×1440](promo/images/cover.jpg)、[JPG 1920×1080](promo/images/promo.jpg)
- 游戏截图　[1 · JPG 720×1280 · 新](gameplay/screenshots/taptap/apple-close-720x1280.jpg)、[2 · JPG 720×1280](gameplay/screenshots/cherry.jpg)、[3 · JPG 720×1280](gameplay/screenshots/walk.jpg)、[4 · JPG 720×1280](gameplay/screenshots/cat.jpg)、[5 · JPG 720×1280](gameplay/screenshots/dog.jpg)、[6 · JPG 720×1280](gameplay/screenshots/rider.jpg)、[7 · JPG 720×1280](gameplay/screenshots/blossom.jpg)、[8 · JPG 720×1280](gameplay/screenshots/boat.jpg)、[9 · JPG 720×1280](gameplay/screenshots/journal.jpg)
- 实机录屏　[MP4 720×1280 · 32.55 秒](gameplay/videos/picking.mp4)
- 宣传片　[MP4 1280×720 · 32.50 秒](promo/videos/orchard.mp4)

本轮已提供并逐件核对以上八类。图片读取尺寸并看图，视频解码并抽帧，沿用素材保留原始录制环境。图集按建议顺序排列。

TapTap H5 测试包 · SakuraFrp · 批次 `20261229T173418600Z-cfaf9c` · SHA-256 `5227b94555dbbb8f065362bb9415a1da69ece9af8add6bfd8ee8ed72af6b4b8b`。

Chrome 触控验证通过。选好开园礼并安家，靠近果树，对准后摘得首果，果篮数量增加。开发模式和广告关闭，未在 TapTap 客户端、真机或生产服验证。

**2026-12-27 · TapTap 胶囊位置延迟更新**

[TapTap 后台](https://developer.taptap.cn/v3/492506/app/1182956/store/update) `V-20261226`，H5 `1001486`，包体 `389239`，已上线。按授权将待发包 `387960` 换为补齐动态修复的新包，过审后立即发布。另在 320×568 依次进入果园、牧场和鱼塘，复测两种胶囊位置。

在 390×844、DPR 3.5 的 Chromium 环境打开正式 ZIP，先不提供菜单信息，再由宿主模拟回调将胶囊切换到右上、居中、右上。未改变视口尺寸，设置按钮左边界随之移至 228.5 → 330.5 → 228.5 px，避开胶囊与 44 px 状态栏。另在右上和居中两种布局中实点打开设置。未做真机验证。

源码 `ca48dabe56dc`，批次 `20261226T180635310Z-c26b22`。归档 `outputs/archives/20261227-389239/game.zip`。ZIP 的 SHA-256 为 `fa73c4671ebd1a454b23f67d0fdd48c5111c801a29778ca7f3635e9c7e38fde1`。

**2026-12-27 · TapTap H5 顶部适配**

[TapTap 后台](https://developer.taptap.cn/v3/492506/app/1182956/store/update) `V-20261226`，H5 `999152`，包体 `387960`。按授权取消旧待发包 `378780` 后提交含 30 种果树的新版，过审后原为手动待发，随后已换成包体 `389239`。在 320×568 双位置模拟中由新档入园，实点前往牧场和鱼塘，顶部返回和赏景控件可见。

源码 `e0decdc89e78`，批次 `20261226T161005698Z-dccb27`。归档 `outputs/archives/20261227-387960/game.zip`。ZIP 的 SHA-256 为 `208f7b8d8d67b580b4d58fc5bcaa99e23f8c81ff7e268e924f78cfa17601d08b`。Chromium 离线检查四档竖屏的右上与居中胶囊，另测无菜单定位和普通浏览器。沿用已有八类上架资料，本次未测真机、实际广告或生产联机。

## 2026-12-26 · 微信小游戏《我的小小果园》发布准备

- 官方开发者工具已核对 `wxa24882f1c263f128`，项目 `my-orchard`，Creator 3.8.8 竖屏原生版 1.0.0。正式批次 `20261226T111558464Z-8121ec`，工程 `outputs/wechat-release/game/`，不含私人设置和构建清单，共 17,934,305 B。运行文件 SHA-256 为 `999371e9a4d6cf7972ab99c517122ee8dd057f5eb047877b3214211048da3699`，已与模拟副本和构建批次比对。
- [微信简介、内容介绍及隐私核对稿](copy/wechat.md)和[图标候选](icon/orchard.png)。原八类材料均在，本轮核对清单及图片，完整解码当前实录和宣传视频。原浏览器素材保留原渠道标注。微信名为《我的小小果园》，画内标识和原宣传内容写作《我的果园》。建议换用无字果园头像，提交前核对标题一致性。
- 本机微信开发者工具模拟器画面保存在 `outputs/wechat-release/` 下。实测分包版首页金毛、进入果园、猫咪、牧场动物及小屋。未发现启动或音频加载错误，未核实真机听感。
- 由 1 个资源分包改为 7 个。主包 2,644,385 B，工程合计从 20,723,259 B 降至 17,934,305 B，按仓库预算剩余 3,037,215 B。16 个模型逐字节还原，果园测试 124 项通过。分包及新增素材的检查方式见[游戏说明](../README.md#微信资源分包)。原批次 `20261226T110539826Z-03b9bf` 已由本版替代。
- 开发模式与微信广告关闭，生产 API 为 `https://api.nenggongzhiren.cn/small-games/v1`。服务健康检查正常，模拟器报告 `https://api.nenggongzhiren.cn` 不在 request 合法域名列表。需核对该账号配置、刷新开发工具域名并复测。未完成真机及正式联机验收。
- 本轮官方助手工作区为 `outputs/wechat-release/`，项目为其下的 `game/`。最后核对停在登录绑定，微信基础资料、服务类目、认证、小游戏备案、资质、ICP 和版本记录尚未确认。本轮未向微信提交或发布。

## 2026-12-26 · 我的果园 · 30 种果树与窗边日记

- 北京时间 01:07 向 TapTap 提交 `V-20261226`，01:17 审核通过。[版本记录](https://developer.taptap.cn/v3/492506/app/1182956/store/version-records) 显示待上线，发布方式为过审后手动发布。本轮提交时原版 `V-20261219` 仍在线。商店更新了介绍和开发者的话，沿用后台原有的截图和视频。
- 审核包编号 `378780`，版本号 `981789`，最低基础库 `2.4.0`。[正式 ZIP](../outputs/archives/20261226-378780/game.zip) 为 15,294,602 B，SHA-256 `3fbc96fa784153f6cf8ff975c23fcdb882f13b90acf877f2870837104d4bf393`。批次 `20261225T163759154Z-dedb77`，构建源 `c6b4b62c4`。至 `790234722` 果园客户端目录无变动。
- 在同一 Chrome 站点从 12 月 22 日的生产 ZIP 升级到本次审核包。测试存档从 8 种果树扩展到 30 种，保留原有 120 块地、种子、果篮、金币及 48 篇日记。新增第 49 篇 55,001 字符，重载后逐字一致。自动化一次性输入 5,001 行时较慢，空白文本框也能复现。另测 1,024 篇本地日记，单篇最长 12 万字符，无日记网络请求，同时打开两个窗口时，旧窗口不能覆盖另一窗口的新内容。实际容量受本机存储限制。
- 分享链接经过果园、游戏大厅与服务端共 1,800 组组合验证。满园公开请求最大 589 B，旧版读者仍可看到基础品种，新版读者还原完整 30 种。使用本地 Docker 和 HTTPS 隧道测试两个访客账号之间的访问、山竹展示、点赞及撤销公开。
- 本地增量校验覆盖 `eb7c07f76..790234722`。随后 `dev` 合入联机修复和其他游戏的文档，GitHub 取消旧任务后按新提交验证。[CI](https://github.com/coffeeeeffoc/small-games/actions/runs/51830895566) 与 [Pages](https://github.com/coffeeeeffoc/small-games/actions/runs/51824760759) 通过。核对了[网页版](https://coffeeeeffoc.github.io/small-games/dev/games/my-orchard/index.html)部署号 `926b06cbe`、游戏入口、山竹、信箱、钢笔及两首新增配乐的文件校验值。
- 公开果园的 `cultivars` 支持已在正式服生效。北京时间 05:39 复核共享发布 `1fa0eaa548d8-1798231122162-208075` 的回执和运行镜像，源提交为 `1fa0eaa548`，控制库版本 11，果园策略为启用。公网健康检查通过，未登录请求公告返回 401，数据库中的果园公告列表为空。使用内存回调对运行镜像的路由做只读校验，旧版明信片和 168 块地、30 种树的新版明信片均通过，异常品种字段及夹带的日记字段被拒绝。未创建线上测试玩家，实际互访和领取流程在本地环境验证。
- 已核对 [TapTap 版本后台](https://developer.taptap.cn/v3/492506/app/1182956/store/update) 的应用身份。开发者 492506，应用 1182956，原线上版本 V-20261219，竖屏 H5 激励视频位 1065042 已生效。开发模式关闭，正式接口 https://api.nenggongzhiren.cn/small-games/v1 。
- 重新检查下方八类资料，仓库内更新介绍、开发者的话、10 张截图与两段视频，保留图标、推荐语、横版和方版宣传图。日记只写入设备，旧版本的账号接口保留兼容，当前客户端不调用。果树 28 种常规与 2 种隐藏，庭院、服装、伙伴和信箱见[本轮实测](../docs/design/README.md)。
- 本地规则 122 项、果园服务 6 项、分享路由 113 项、公共广告 39 项通过。实际生产 ZIP 共 150 个文件，逐个核对长度与 SHA-256。Chrome 触屏模拟验证公告有无、领补偿且重载防重、首页背包、音乐与虫声、写日记和存储恢复。TapTap SDK 以测试替身模拟，未实测宿主广告、跨设备分享和真机体验。

## 历史构建与上架素材

### 2026-12-22 · TapTap H5 激励视频生产包

- TapTap MCP 复核应用 `1182956`，竖屏，激励广告已生效，H5 广告位 `1065042`。沿用每日金币／加转、额外果园和天气节奏奖励入口。
- 生产构建批次 `20261222T034108285Z-3e018e`，[生产 ZIP](../outputs/archives/20261222-f097cef5/game.zip)，13,815,034 B，SHA-256 `f097cef5edf1b5b6b488b0465091ddfe28f4a7ba576611545d89d017b63aa46b`。广告开启、开发模式锁定关闭、正式 HTTPS API `https://api.nenggongzhiren.cn/small-games/v1`。
- 114 项游戏规则测试及公共广告 31 项通过。逐项核对 ZIP 的 121 个文件，Chrome 加载实际生产包首页，模拟 TapTap SDK 确认广告位、取消／失败／完播状态与重复完成保护。真实宿主播放及奖励待验。既有八类上架素材沿用下方当前版本。
- 本轮构建前查询确认原版本已上线，新包待开发者后台上传、提审。

- 2026-12-21（北京时间）补齐正式后管公告与金币补偿入口，存档兼容既有 v2。已通过 113 项本地规则与 Chrome 触屏领取、刷新防重回归，见[领取前](../docs/design/bulletin-before-claim.jpg)和[已到账](../docs/design/bulletin-claimed.jpg)。以下既有上架素材继续适用于本次增量功能，渠道上线版本须重新构建后才包含该入口。

- Game ID 为 `my-orchard`，核验于 2026-12-20（北京时间）。包版本 1.0.0，本轮将上架图标及首次加载图标更新为整座果园的景观，存档格式为 v2。
- 目标为微信小游戏、TapTap 小游戏与 TapTap H5。当前闭环成立。已从 0 金币完成采摘、出售、买种、浇水施肥、离线开花结果、购买并切换伙伴和装扮、邀请参观。证据见[逐页实测](../docs/design/README.md)、[划船视角实录](../docs/design/rowing.mp4)与[录屏](gameplay/videos/picking.mp4)。
- 素材已完成，并于 2026-12-20 上传至 TapTap 版本发布草稿。2026-12-21 首次审核反馈涉及游戏简介与游戏包体的真实国家／地区名指代，修订文案、游戏内地区名称及相应品种名称后更新生产 H5 包体，后台显示「审核中」。该版本后续已上线，当时设置为过审后立即发布。普通游玩和生长计算均不需要服务器。
- 本次按[仓库记录的 TapTap 上传规格](../../../../docs/game-publishing.md)核验，并于 2026-12-20 登录实际后台确认图标、宣传图、截图及视频字段。旧版存档与三维版互通范围见[游戏说明](../README.md)，原资料保存在[历史版本](https://github.com/coffeeeeffoc/small-games/tree/acd97f13/games/local/my-orchard/publishing)。

| 类别 | 状态 | 文件、格式和交付顺序 | 本轮验证 |
| --- | --- | --- | --- |
| 游戏简介 | 已提供 | [中文版](copy/introduction.md) | 对照果园容量、成长、宠物、骑乘、划船、小屋与分享 |
| 一句话推荐语 | 已提供 | [推荐语](copy/tagline.md) | 核对绕树、樱桃、猫狗和星空 |
| 开发者的话 | 已提供 | [说明](copy/developer-note.md) | 核对采摘声音、宠物反馈、本地存档和日记可见范围 |
| 游戏图标 | 已提供 | [果园景观](icon/orchard.png)，1024×1024 PNG，2,221,058 B | 2026-12-20 内置 imagegen 原图 1254×1254，经 Lanczos 重采样。实测 RGB 三通道，无透明、白底、黑底、文字或预切圆角。以果树、通往茅屋的小径及山谷为主体，另验 [144×144 启动图](../creator/startup.png) |
| 宣传图 | 已提供 | [横图](promo/images/promo.jpg) 1920×1080 JPG，1,029,830 B。[竖版实录方封面](promo/images/cover.jpg) 1440×1440 JPG，1,112,591 B | 横版 1672×941、方版 1254×1254 原画，统一构图元素，按目标画幅重采样。金毛、橘猫、苹果和山谷保持一致。文字只有完整游戏名，无 App 图标 |
| 宣传片 | 已提供 | [果园日夜](promo/videos/orchard.mp4)，1280×720，32.50 秒，MP4，17,062,367 B | 16:9，H.264、AAC、30 帧。开头为标题插画，随后剪辑横屏逛园、桃花、杨桃、苹果、喝水、抛球、摸猫和星夜 |
| 游戏截图 | 已提供 | [1 樱桃](gameplay/screenshots/cherry.jpg) · [2 逛园](gameplay/screenshots/walk.jpg) · [3 山竹](gameplay/screenshots/mangosteen.jpg) · [4 桃花](gameplay/screenshots/blossom.jpg) · [5 叶脉与瓢虫](gameplay/screenshots/leaf.jpg) · [6 金毛喝水](gameplay/screenshots/dog.jpg) · [7 摸橘猫](gameplay/screenshots/cat.jpg) · [8 窗边日记](gameplay/screenshots/journal.jpg) · [9 骑乘](gameplay/screenshots/rider.jpg) · [10 泛舟](gameplay/screenshots/boat.jpg) | 10 张 720×1280 JPG，逐张解码与目视检查，最大 461,901 B。全幅为游戏实拍，不包含商店界面 |
| 游戏实机录屏 | 已提供 | [枝头采摘](gameplay/videos/picking.mp4)，720×1280，32.55 秒，MP4，17,410,933 B | 9:16，H.264、AAC、30 帧。从樱桃近景开始，前 5 秒内摘下两颗，再用「找果子」逐颗定位、手动摘下八颗，接着看瓢虫、切到桃树摘桃。无旁白、字幕或画中画 |

所有图像均解码核对格式、尺寸与内容。两段视频用 FFprobe 校验视频与音频流，用 FFmpeg 完整解码并按时间抽帧复看，未发现解码错误。画面来自 Windows 桌面 Chromium 的实际游戏与模拟触控，实录保留原声，宣传片使用游戏配乐 canopy。用独立浏览器存档布置可达的种植和宠物状态，关闭对系统剪贴板的写入。原始录制程序为 [capture.mjs](../tests/capture.mjs)。录制环境为桌面浏览器，未以手机实录标注。参考[素材授权与完整提示词](../docs/design/prompts.md)和 [18 个交付文件的 SHA-256](SHA256SUMS)。

## TapTap 草稿配置

2026-12-20 通过 [TapTap 版本发布后台](https://developer.taptap.cn/v3/492506/app/1182956/store/update) 配置应用 `1182956` 的版本 `V-20261219`。游戏名称为「我的果园」，类型为模拟，填写上表三份文案；使用果园景观图标（素材编号 `image-1549859`，已替换红苹果图标）、横版及方版宣传图、按上表顺序的 10 张截图、横版宣传片与竖版采摘录屏。推荐语为 21/25 字，后台确认宣传图 2 张、截图 10 张、视频 2 段，完成度为「完成 / 可提审」且已自动保存。两段视频上传成功并已生成缩略图。

2026-12-20 草稿配置时，开发者认证及隐私政策与隐私检测已过审，AI 接入声明及游戏适龄分级审核中，关联既有 H5 包体 `334483`（版本号 `891313`）。2026-12-21 复核后台已显示全部 4 项资质通过。

## 2026-12-21 审核反馈修订与重新提审

收到 TapTap 反馈「游戏简介、游戏包体涉及真实国家／地区名指代」。将八个地区按原 ID 依次更名为青竹湖畔、雪杉岭、紫香原、暖沙绿洲、松风湾、蓝花屿、翠雨林和绯枫溪，保留固定气候参数、园址 ID 和存档结构。宠物及锦鲤使用中性名称，简介同步调整。旧存档（含其他已开果园）与旧版天气服务返回的名字在客户端统一转换；服务端地区目录版本提升至 2，尚未部署该服务端变更。依用户确认，本轮保留原远景地标素材。复核已上传十张截图的顶部 HUD 与两段视频内容抽帧，未发现本次修订的旧地区名或品种名。

使用 `pnpm build:games --build-type production --target taptap-h5` 构建批次 `20261220T195210067Z-cabc29`，正式 HTTPS API 为 `https://api.nenggongzhiren.cn/small-games/v1`，广告及开发模式关闭。包体 `outputs/platform-packages/taptap-h5/game.zip`（13,814,982 B，SHA-256 `1cadd54a5ebe4f9a1e8c2e858bc07903ef1103dbc94da932afb36086e46b86a8`），上传源为同批次归档 ZIP。实际生产包逐个检查 JS、HTML、JSON 和 CSS 文本，确认旧地区名及本轮修改的旧品种名不存在。114 项游戏规则测试、服务端果园 5 项专项通过；在桌面 Chrome 的独立网络隔离环境中运行实际生产 ZIP，[查看八个地区](../docs/design/fictional-weather.png)，选择雪杉岭安家并验证进入果园后的天气标签。

北京时间 03:55:43 上传并创建竖屏 H5 版本，包体 ID `342173`、版本号 `908280`。指定版本发布页已自动保存新简介和新包体；提交确认框核对相同包体 ID、文件名、竖屏设置，平台预检查未发现内容风险，随后显示「已提交审核」「审核中」。仍等待最终审核结果及上线；本轮未提交微信或 TapTap 原生小游戏包体，也未进行手机真机测试。

## 图标更新验证

开发包批次 `20261220T153615728Z-96c9bf` 通过统一构建入口生成并同步至各渠道固定目录。三端启动图片 SHA-256 均为 `a43fa10b8140e724f4121bc9015835bd6c5721f91bae61ff734c20101c94f190`（144×144 PNG，51,022 B）。检查微信工程和 TapTap 小游戏 ZIP 中的 `first-screen.js` 均启用及引用新 `logo.png`，H5 ZIP 中的 `index.html` 与 `startup.png` 均对应新图标。将本批次实际 H5 ZIP 解压，在桌面 Chrome 390×844 触屏模拟中短暂挂起游戏脚本，截图核对[首次加载页](../docs/design/startup-h5.png)，随后恢复实际脚本并正常进入果园，未出现页面错误。本轮未做原生小游戏真机加载验证。

| 目标 | 本批次实际产物 |
| --- | --- |
| 微信小游戏 | `outputs/platform-packages/wechat-minigame/game`，Creator 3.8.8 首屏资源已核对 |
| TapTap 小游戏 | `outputs/platform-packages/taptap-minigame/game.zip`，14,065,706 B，SHA-256 `82ae51951aafd4499f2c69331f888a2c2549f0702ec1e5834f9667162a50c6ae` |
| TapTap H5 | `outputs/platform-packages/taptap-h5/game.zip`，13,793,901 B，SHA-256 `79615c4398040c44d6acda7225d34760ebcfa4949d6b9e94fe702bbc5f31784a` |

## 昼夜图标开发包

代码 `ae9a5bac`，构建批次 `20261220T154430991Z-385a69`。白天显示太阳、星夜显示月亮。[H5 与微信实拍](../docs/design/README.md#当前昼夜图标)验证自然昼夜及手动往返切换。110 项规则测试和 TapTap H5 包的浏览器流程通过；微信开发者工具模拟触摸通过。TapTap 原生包通过官方转换、ZIP 完整性及图标资源检查。微信工程的 248 个构建文件及两个 ZIP 与批次归档校验一致。三端为联网开发包，手机真机未测。

| 目标 | 本批次产物 |
| --- | --- |
| 微信小游戏 | `outputs/platform-packages/wechat-minigame/game`，主包 2,585,004 B，总计 19,205,489 B |
| TapTap 小游戏 | `outputs/platform-packages/taptap-minigame/game.zip`，14,085,329 B，SHA-256 `2900774a3fbc8c2e6d6debfe716de443b3672dbc06c116974b53529b9a838f72` |
| TapTap H5 | `outputs/platform-packages/taptap-h5/game.zip`，13,812,578 B，SHA-256 `4cc3af486084b793fe6710246ff74fe953e8ab46cc94806aa8c8d76985c1ea52` |

## 两侧快捷入口开发包

构建批次 `20261220T162816966Z-c33e1e`，来自包含独立启动图标更新的本地工作树。两侧八个入口改为居中的纯图标，手账、转盘保留奖励红点，底部保留文字，首次安家提示图标顺序。[H5 前后对照与微信实拍](../docs/design/README.md#果园两侧快捷入口)和 110 项规则测试通过。已检查实际 H5 包的首次提示及首页布局，微信开发者工具模拟触摸检查手账、转盘、图鉴与引导。TapTap 小游戏通过官方转换、ZIP 与新引导文本检查，未在原生客户端或真机运行。八类上架资料仍适用，18 份交付文件的 SHA-256 均与现有清单一致。

| 目标 | 最新本地开发包 |
| --- | --- |
| 微信小游戏 | `outputs/platform-packages/wechat-minigame/game`，与本批归档 248 个构建文件相符 |
| TapTap 小游戏 | `outputs/platform-packages/taptap-minigame/game.zip`，14,085,422 B，SHA-256 `acad0d96be71b49967062e8e7428a6c7f4dd1e38d35de817029f8dab70be6896` |
| TapTap H5 | `outputs/platform-packages/taptap-h5/game.zip`，13,812,663 B，SHA-256 `6c861d4217115465353b46ff1238f78b5ca2131220f8d97e6b1af17b62be165f` |

## 本地测试包与证据

此前玩法验收开发包批次 `20261220T150402841Z-32484b`。微信和 TapTap 接入同一 Docker 测试服的 HTTPS 入口，使用各渠道的本地游客身份。开发模式可用试用金币。未配置正式 AppID、账号授权或广告位，另开新园每处 1200 金币，天气节奏每次修改 45 金币。自动化覆盖广告完播、取消、重复回调和分地区视频计数。

| 目标 | 产物与检查 |
| --- | --- |
| 微信小游戏 | Creator 3.8.8。主包 2,593,706 B，资源分包 16,601,556 B，总计 19,195,262 B。固定目录 `outputs/platform-packages/wechat-minigame/game` 与归档 244 个构建文件逐个相符，保留本机私有配置。在当前包的隔离副本中用微信开发者工具模拟触控，检查[唤鸡鸭走近、停步和骑马启停](../docs/design/gait-wx.jpg)。此前记录有[原地转向看牧场和鱼塘](../docs/design/sight-wx.jpg)、[船上双视角和投喂](../docs/design/rowing-wx.jpg)及[骑乘、日记和排行榜](../docs/design/lake-wx.jpg)。 |
| TapTap 小游戏 | 官方转换及复包，`outputs/platform-packages/taptap-minigame/game.zip`，14,074,498 B。SHA-256 为 `bd4b239d2f491e2b1b79a0501a7acb079ecf0c5ba76afc0346c64e78374ea4b5`。在隔离环境加载本轮 ZIP 的启动代码，通过模拟的 Tap 请求桥访问测试服，游客登录、八地天气、榜单请求均返回 HTTP 200。 |
| TapTap H5 | `outputs/platform-packages/taptap-h5/game.zip`，13,802,667 B。SHA-256 为 `7d9daf608874c6957140104cc873a9ea5c45fd6c230b5de902e464656d964f0a`。解压本轮渠道包后在桌面 Chrome 模拟触控，验证蹲下看牧场、查看鸡鸭、唤白鸭、船上两种视角、靠岸、小屋和日记。采摘出售、猫狗取球、喝水、绕圈、换装和串门流程通过。此前在桌面 Chrome 中模拟触控，检查[横屏远景](../docs/design/sight-h5.jpg)、骑乘、参观、点赞、宠物指令、读榜重试与云端日记的备份、取回、清空。[Android 14 模拟器](../docs/design/lake-android.jpg)内的 Chrome 113 打开解压后的页面，复测图册、泛舟、靠岸、日记软键盘、云端往返与图形恢复。 |

两个 ZIP 均和批次归档逐字节校验。微信工程与两个 ZIP 均包含本轮鸡鸭步态与宠物避让后更新动作的代码。[鸡鸭前后对比](../docs/design/gait.mp4)使用固定机位的桌面 WebGL 场景。TapTap 原生客户端和手机真机未测。三端全部匹配手部模型、七份三维动物数据、六枚图标和六份新增声音文件的源文件哈希。小游戏优先用用户文件，容量允许时另存键值副本。H5 使用 IndexedDB 和站点私有文件。主存储不可用时，自动尝试另一种存储。日记另存到独立的本机记录，手动备份到当前账号。服务端以身份和修订号校验，访客、排行榜和分享码不读取日记。自动测试构造 15 座满地块果园与 48 篇表情日记，分别为 436,990 B 和 48,001 B，验证配额不足、并发写入、重载和旧版本冲突。使用浏览器限制站点仅剩 1 KiB 时，写入失败会保留草稿，恢复配额后可重试并重载。上架前仍需部署支持日记的服务端与网关，在平台核对登录、域名、键盘和真机性能。未上传渠道、未提审。

本轮替换上架与启动图标，复核 18 份交付文件的 SHA-256 均与清单一致。此前复核八类资料时，图片与视频全部解码，并抽帧核对两段视频；已替换樱桃、蜜桃、第三人称泛舟截图及手动采摘录屏。用新版网页在桌面 Chrome 模拟触控录制，使用独立存档。继续使用两张宣传图、横版宣传片和其余七张截图。另有[模拟器和浏览器实拍](../docs/design/README.md)及可重复录制的田园体验片段。
