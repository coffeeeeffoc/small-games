# 空间俄罗斯方块上架资料

**2026-12-30 · 哔哩哔哩小游戏 IAA 联调**

测试包 v1.0.0（竖屏），独立 ZIP 的 SHA-256 前 12 位为 `0c92afda8c19`。[联调批次与制品位置](../../../../docs/operations/bilibili-20261230.md) · [上架文案和试玩路径](copy/bilibili.md)。

开始挑战 → 关卡星图 01 第一道光 → 落下，整层消除。重编译读回 10 枚金币，复测三星 280 分、5.0 秒、最佳连消 1，调试器有手机短振动记录。

软著登记证及相关资质待提供，未取得正式 AppID，未上传、未提审。

## 2026-12-30 · TapTap dev1 候选（未提审）

[商店页](https://www.taptap.cn/app/1191893) · [17 款对照与验证范围](../../../../docs/operations/taptap-dev1-20261230.md)。仅供本地比较，线上版本和提审记录未变。

双人合作文案容易让一个人来的玩家以为得先找搭档。在首页区分选关挑战和直接开始的经典无尽。

至少一张侧视图和一张连消图在前，双人分工放第三张。

- 文案　[一句话](copy/taptap/20261230/tagline.md)、[游戏介绍](copy/taptap/20261230/introduction.md)、[开发者的话](copy/taptap/20261230/developer-note.md)
- 图标　[PNG 1024×1024](icon/taptap/orbit-1024.png)
- 宣传图　[JPG 1920×1080](promo/images/taptap/orbit-landscape-1920x1080.jpg)、[JPG 1440×1440](promo/images/taptap/orbit-square-1440x1440.jpg)
- 游戏截图　[1 · JPG 720×1280](gameplay/screenshots/taptap/20261221/02-orbit.jpg)、[2 · JPG 720×1280](gameplay/screenshots/taptap/20261221/06-combo.jpg)、[3 · JPG 720×1280](gameplay/screenshots/taptap/20261221/04-together.jpg)、[4 · JPG 720×1280](gameplay/screenshots/taptap/20261221/01-fold.jpg)、[5 · JPG 720×1280](gameplay/screenshots/taptap/20261221/05-relay.jpg)
- 实机录屏　[MP4 720×1280 · 25.97 秒](gameplay/videos/taptap/layer-master-720x1280.mp4)
- 宣传片　[MP4 1920×1080 · 45.50 秒](promo/videos/taptap/orbit-20261221-1080p.mp4)

本轮已提供并逐件核对以上八类。图片读取尺寸并看图，视频解码并抽帧，沿用素材保留原始录制环境。图集按建议顺序排列。

TapTap H5 测试包 · SakuraFrp · 批次 `20261229T174532486Z-4b378d` · SHA-256 `17d0a35523685e1d25f75bf35cc89a46a87749a69dc3ecccac6266ebe090aa26`。

Chrome 触控验证通过。从选关挑战进入第一题。开发模式和广告关闭，未在 TapTap 客户端、真机或生产服验证。

**2026-12-27 · 下一关修复**

[TapTap 版本记录](https://developer.taptap.cn/v3/492506/app/1191893/store/version-records) `V-20261227-1`，H5 `1001576`，包体 `389284`，已过审并上线。竖屏，激励广告与正式服务开启。04:11（北京时间）核对版本记录，当前版本为「已上线」，前一版 `V-20261227` 为「已发布」。

旧包 `388859` 在第一关消层期间暂停或失焦再恢复，会跳过通关记录。新包在胜负确定时结算一次，动画结束后再显示结果页。可恢复旧版最后一盘已经获胜、但尚未记入已解锁关卡的合法存档。读写异常时保留损坏的旧数据，允许本次游戏继续闯关。

验证覆盖 165 项规则测试、类型检查和 18 组浏览器场景。离线运行实际 ZIP，以触摸完成 18 关和 17 次下一关，四次中断后均可续玩。重载保留全部三星记录。旧档升级、损坏进度、存储不可用、抬手轻微移动和两种胶囊位置已复测。另在 390×844 和 320×568 下取消触摸、明显滑动、拖出按钮及双指操作，均停在结算页，随后正常点按均进入第 2 关。未用手机、真实广告或生产计榜验证。

合入 `dev` 后，[核心、独立入口和 Castle 回归](https://github.com/coffeeeeffoc/small-games/actions/runs/52000039790)覆盖 `b64df5b42..c7b639cb2`，三组与汇总均通过。核心组首次超时，重跑通过。[Pages](https://github.com/coffeeeeffoc/small-games/actions/runs/52000039840) 覆盖 `6bedd9dcc..c7b639cb2`，包含本作嵌入、390×844 触屏和返回检查，部署成功。

源码 `cf5b449df36e`，批次 `20261226T194008075Z-e2dc90`。归档 `outputs/archives/20261227-389284/game.zip`。ZIP 的 SHA-256 为 `e3f1d3842286a9554235b082cd00448ae4c01b6a360ec64e8d44c807525fd755`。

**2026-12-27 · TapTap 胶囊位置延迟更新**

[TapTap 后台](https://developer.taptap.cn/v3/492506/app/1191893/store/update) `V-20261227`，H5 `1000776`，包体 `388859`，曾上线，现已由 `389284` 替代。按预审意见删除开发者寄语中引导玩家评论的一句，其他文案不变。

在 390×844、DPR 3.5 的 Chromium 环境打开正式 ZIP，先不提供菜单信息，再由宿主模拟回调将胶囊切换到右上、居中、右上。未改变视口尺寸，设置按钮左边界随之移至 234 → 336 → 234 px，避开胶囊与 44 px 状态栏。另在右上和居中两种布局中实点打开设置。未做真机验证。

源码 `ca48dabe56dc`，批次 `20261226T180716824Z-46abc0`。归档 `outputs/archives/20261227-388859/game.zip`。ZIP 的 SHA-256 为 `688bf5aa69ca5bc41fe7242e0d66764f8823cd04142bd09284f5337b7adcb4ce`。

**2026-12-27 · TapTap H5 顶部适配**

[TapTap 后台](https://developer.taptap.cn/v3/492506/app/1191893/store/update) `V-20261226`，H5 `999645`，包体 `388240`，已上线。首屏和面板按局部遮挡安排操作入口，验证短屏与旋转后的触区。

源码 `6b508f1aee6d`，批次 `20261226T164002704Z-5e8799`。归档 `outputs/archives/20261227-388240/game.zip`。ZIP 的 SHA-256 为 `21fc2a0dccf21c96aac427e3610449f5b5575ffc5cd1b11ac71608e06e804d12`。Chromium 离线检查四档竖屏的右上与居中胶囊，另测无菜单定位和普通浏览器。沿用已有八类上架资料，本次未测真机、实际广告或生产联机。

## 2026-12-22 · TapTap H5 激励视频生产包

- TapTap MCP 复核应用 `1191893`，竖屏，激励广告已生效，H5 广告位 `1065042`。复用侧翻及复活奖励入口。
- 生产构建批次 `20261222T034108285Z-3e018e`，[生产 ZIP](../outputs/platform-packages/taptap-h5/game.zip)，5,938,720 B，SHA-256 `2df15ffc8699bcc136b71b3b78114331e4ebb0f68c9dccb8a3797a1627b336b3`。广告开启、开发模式锁定关闭、正式 HTTPS API `https://api.nenggongzhiren.cn/small-games/v1`。
- 164 项游戏规则测试及公共广告 31 项通过。逐项核对 ZIP 的 69 个文件，Chrome 加载实际生产包，模拟 TapTap SDK 确认广告位、取消／失败／完播状态与重复完成保护。真实宿主播放及奖励待验。既有八类上架素材沿用下方当前版本。
- 本轮构建前查询显示原版本审核中，新包待开发者后台上传、提审。

## 2026-12-22 · TapTap H5 初次填报记录（当时待提审）· 3.0.0

以下为原生产包首次填报时的状态与素材记录，后续审核状态见上节。

- **游戏与阶段**　tetracube · 空间俄罗斯方块，Cocos Creator 3.8.8，竖屏。基本闭环成立。已在上海能工智人科技有限公司新建 [TapTap 应用 1191893](https://developer.taptap.cn/v3/492506/app/1191893/store/update)，平台版本 `V-20261221`。H5 生产包已绑定，版本「待提审」，尚未确认上线。
- **闭环实测**　从首页逐关完成 18 关并获三星，另验证经典堆叠、同题竞速、双人合拍和星环接力。多人画面采用人机对局。构建批次期间运行 pnpm --dir games/local/tetracube test，164 项通过。构建命令本身只打包。
- **填报入口**　[基本信息](copy/taptap/fields.md) · [版本说明](copy/taptap/changelog.md) · [审核操作路径](copy/taptap/review.md) · [文件散列、分镜与播放记录](taptap-20261221.json)。本节为本次选用版本，下方历史批次保留原始证据。
- **后台复核**　2026-12-22 回读版本页「已自动保存」。已填写名称、益智分类、简介、首页推荐语、开发者的话。已选用图标 `image-1580693`、横方宣传图 2 张、游戏截图 7 张、首页推荐宣传片 `video-6306134` 和游戏实机录屏 `video-6306138`。视频均已选入草稿，未核验转码后在客户端的完整播放。
- **包体与发布**　网页游戏 / 需要联网服务，H5 包体 348227，版本号 920720，竖屏。Android 和 iOS 均选「正式上线」，设置为过审后立即发布。版本页已自动保存，隐私表单另行保存。平台提示当前无版号，正式上线将以试玩形式提供并标注「测试」。游戏内未接入生成式 AI，适龄分级选 12 周岁以上，以上两项已提交。隐私用途已在页面填写，保存时要求提供反馈联系方式，尚未提交隐私配置和游戏版本。

### 本次上传文件

| 类别 | 状态 | 选用文件与 2026-12-21 核验结果 |
| --- | --- | --- |
| 游戏简介 | 已提供 | [游戏简介](copy/taptap/introduction.md)，310 字符。按当前规则和实玩路径核对。 |
| 一句话推荐语 | 已提供 | [转个角度，刚好填满一整层！](copy/taptap/tagline.md) |
| 开发者的话 | 已提供 | [开发者的话](copy/taptap/developer-note.md)，169 字符。独立可粘贴文案。 |
| 游戏图标 | 已提供 | [星环猫与彩块](icon/taptap/orbit-1024.png)，项目原图，1024×1024 RGB PNG，满幅无预切圆角、无透明。 |
| 宣传图 | 已提供 | [横图](promo/images/taptap/orbit-landscape-1920x1080.jpg) 1920×1080、[方图](promo/images/taptap/orbit-square-1440x1440.jpg) 1440×1440。JPEG，成组复看，画面仅保留游戏标题。 |
| 宣传片 | 已提供 | [横版剪辑](promo/videos/taptap/orbit-20261221-1080p.mp4)，1920×1080，45.5 秒，16,168,046 字节，核心玩法段约 37.5 秒。 |
| 游戏截图 | 已提供 | [01 立体缺口](gameplay/screenshots/taptap/20261221/01-fold.jpg)、[02 绕舱](gameplay/screenshots/taptap/20261221/02-orbit.jpg)、[03 竞速表情](gameplay/screenshots/taptap/20261221/03-emote.jpg)、[04 合拍](gameplay/screenshots/taptap/20261221/04-together.jpg)、[05 接力](gameplay/screenshots/taptap/20261221/05-relay.jpg)、[06 连消](gameplay/screenshots/taptap/20261221/06-combo.jpg)、[07 落点](gameplay/screenshots/taptap/20261221/07-star.jpg)。共 7 张 720×1280 竖屏 JPEG，按序上传。每张是完整实玩画面。 |
| 游戏实机录屏 | 已提供 | [第 18 关连续消三层至三星结算](gameplay/videos/taptap/layer-master-720x1280.mp4)，720×1280，25.97 秒，4,845,435 字节。开场即为游戏操作，原声连续录制，无额外字幕、旁白或设备界面。 |

### 生产包与验证范围

- 当时的固定包为 ../outputs/platform-packages/taptap-h5/game.zip，批次 20261221T145617926Z-2a0c55，入口 dist/index.html，5,936,481 字节。固定路径现已更新为上节的激励视频生产包。已按当时的 build.json 核对 ZIP 的 CRC、69 个文件的长度、SHA-256 和录制用解包目录。仅上传对应游戏的 game.zip。
- 包 SHA-256 `758d6d27f3a529eb6689e050184344e3f82d54e67eb526f27dd7172604ec3cf2`。基准提交 `8d8868cdabaaa0b80451b619df37ab0a8dca3ca7`，源码指纹 `64fba67254f773ee59f089f4db05ffb1b913c04d8ed6ef3e50d04a42463b62cc`。构建器记录 sourceDirty=true，按本批次源码指纹和包散列识别，不能仅靠提交号重现。
- 生产模式，关闭开发入口，未配置广告位，广告关闭。2026-12-22 在 Windows Chrome 使用两个独立访客环境，以 https://ma-h5-al.tapimg.com 模拟静态资源来源。逐文件对照生产 ZIP，直接请求 https://api.nenggongzhiren.cn/small-games/v1，未模拟后端。双人合拍密码房首次不带密码入房按预期返回 403，填写正确密码后入房成功。双端同题，交替负责移动和旋转，共有 22 次操作请求成功，连续五轮双方确认落下。两端每轮星数相同，最终均为五星胜利。本地核验记录在仓库的 `outputs/tap-review-20261221/` 中，见 `tetracube-net.json`、`tetra-live-0.png` 和 `tetra-live-1.png`。未实测 TapTap 真机容器、随机匹配、排行榜和断线恢复。
- 录制于 Windows Chrome 159 触控模拟，隔离外部请求，非手机或 TapTap 原生录像。核心镜头为实玩剪辑，保留游戏音效，另加本次合成的器乐配乐。多人镜头为人机对局。36.5–39 秒的任务及装扮补镜在浏览器内临时关闭联网服务。交付 ZIP 未改变。竖放长条起手，接微调、绕舱消层、经典翻舱、竞速、合拍和接力。33–39 秒扫过玩法、教学、任务和装扮，再回到第 16 关。
- 复用星环版图标及双封面，原图与处理见[美术来源](../docs/design/orbit/art.md)。用 Pillow 解码图像、检查尺寸与颜色通道，逐图目检，所有交付图片均低于 2 MB。视频均为 MP4、H.264 yuv420p、30 fps、AAC 48 kHz 双声道。用 ffprobe 计帧、FFmpeg 完整解码无报错，Chrome 实时播放至结束，复看分镜和音轨。
- 线下核对依据为 [TapTap 小游戏宣发物料指引](https://developer.taptap.cn/minigameapidoc/quick-start/guide/game-publish/material/)及[商店游戏物料要求](https://developer.taptap.cn/docs/store/release/publish/material/)。具体栏目、版本号及首页推荐素材选项以目标应用上传页面为准。

<!-- taptap-20261221-end -->

## 2026-12-15 · 星环版历史批次

- 游戏 `tetracube`，3.0.0，Cocos Creator 3.8.8。2026-12-15 核对。
- 对应源码为本地工作区，构建指纹 `6235a1a5c767a3fc470a00b41d173f4e30b05a56efa7bb10478bf401ef3f2c60`。[制品与验收数据](../docs/design/orbit/actual/verification.json) 区分基准提交、工作区改动和双端包。
- 闭环已成立。实测从首页选关、三轴转向、补齐缺口到结算和下一关，完成全部 18 关。已跑通同题竞速、双人合拍和四人接力。[测试范围与画面](../docs/design/orbit/verification.md)
- 本批整理了 TapTap H5 素材与微信小游戏预览包，未上传、未提审、未发布。以下只选用星环版文件。

### 2026-12-15 素材

| 类别 | 状态 | 本轮文件 | 规格及核对 |
| --- | --- | --- | --- |
| 游戏简介 | 已提供 | [玩法与模式](copy/introduction.md) | 对照 3.0.0 的转向、落影、三种对战与单机补给 |
| 一句话推荐语 | 已提供 | [推荐语](copy/tagline.md) | 双人同时就绪的操作分工 |
| 开发者的话 | 已提供 | [开发者的话](copy/developer-note.md) | 复核合拍时机、辅助局、干扰范围和公平榜条件 |
| 游戏图标 | 已提供 | [星环猫与彩块](icon/taptap/orbit-1024.png) | 1024×1024 RGB PNG，满幅方图，无透明、外框或预切圆角 |
| 宣传图 | 已提供 | [横版](promo/images/taptap/orbit-landscape-1920x1080.jpg)、[方版](promo/images/taptap/orbit-square-1440x1440.jpg) | 1920×1080 和 1440×1440 JPG。画面仅有游戏标题，方图供竖版录像封面使用 |
| 宣传视频 | 已提供 | [星环对战](promo/videos/taptap/orbit-trailer-1280x720.mp4) | 1280×720，16∶9，24 秒。横屏实录剪辑，含首页、三种人机对战、插画片尾和游戏原创音乐 |
| 游戏内截图 | 已提供 | [挑战 14](gameplay/screenshots/taptap/orbit-01-fold-720x1280.png)、[挥手](gameplay/screenshots/taptap/orbit-02-wave-720x1280.png)、[合拍](gameplay/screenshots/taptap/orbit-03-together-720x1280.png)、[接棒](gameplay/screenshots/taptap/orbit-04-pass-720x1280.png)、[竞速连消](gameplay/screenshots/taptap/orbit-05-race-720x1280.png)、[观察落点](gameplay/screenshots/taptap/orbit-06-orbit-720x1280.png) | 6 张 720×1280 PNG，9∶16，每张小于 4 MB。独立竖屏游玩原图，2–5 为人机对局 |
| 游戏内视频 | 已提供 | [第 18 关](gameplay/videos/taptap/orbit-gameplay-720x1280.mp4) | 720×1280，9∶16，26.37 秒。连续游戏实录，绕看、俯视、三轴转向、微调、落下和结算。保留游戏原声，无外加文字、触点或旁白 |

### 2026-12-15 检查记录

- **运行环境**　Windows 上的 Chromium 159.0.8154.58，离线 Creator WebGL 构建。逻辑画布 360×640 和 640×360，设备像素比 2，真实计时与模拟触控。[采集脚本](../tests/orbit-media.mjs) 读取游戏状态后点按实际界面，未注入关卡完成或账户资产。渠道联机、微信开发者工具另有验证，宣传视频和截图均为浏览器画面。
- **美术来源**　[图标原画](icon/tetracube.png)、横版及方版插画由内置 imagegen 生成。[创作说明与提示词](../docs/design/orbit/art.md) 记录设计意图。图标从 1254×1254 缩小，横图从 1672×941、方图从 1254×1254 用 Lanczos 放大到交付规格。实拍画面独立保留。
- **文件核验**　2026-12-15 逐项检查文案、画面、比例、文件大小与时长。[导出和复验脚本](../tests/orbit-export.mjs) 对 11 个文件计算 SHA-256 并用 FFmpeg 完整解码。两段视频均为 MP4、H.264、yuv420p、30 fps、AAC，Chrome 实时播放至结束。逐项字节数、时长、摘要与播放帧数见[媒体清单](media-manifest.json)。
- **历史素材**　此前的 2.0 快捷操作版及更早记录沿用原文件名，仅作旧版依据。当前批次以本表与媒体清单中的 `orbit-` 文件为准，不能混用。
- **渠道边界**　八类基础资料均可提供。采用[上架资料规范](../../../../docs/game-publishing.md) 收录的 2026-10-26 和 10-27 上传页要求。本次未在正式账号复查渠道字段。正式提交前仍需按实际入口核对素材、AppID、域名和包体，并在手机与真实宿主验收。测试包均未启用广告。
