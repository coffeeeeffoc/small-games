# 空间俄罗斯方块 · 星环版上架资料

- 游戏 `tetracube`，3.0.0，Cocos Creator 3.8.8。2026-12-15 核对。
- 对应源码为本地工作区，构建指纹 `6235a1a5c767a3fc470a00b41d173f4e30b05a56efa7bb10478bf401ef3f2c60`。[制品与验收数据](../docs/design/orbit/actual/verification.json) 区分基准提交、工作区改动和双端包。
- 闭环已成立。实测从首页选关、三轴转向、补齐缺口到结算和下一关，完成全部 18 关。已跑通同题竞速、双人合拍和四人接力。[测试范围与画面](../docs/design/orbit/verification.md)
- 本批整理了 TapTap H5 素材与微信小游戏预览包，未上传、未提审、未发布。以下只选用星环版文件。

## 必需资料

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

## 本次检查记录

- **运行环境**　Windows 上的 Chromium 159.0.8154.58，离线 Creator WebGL 构建。逻辑画布 360×640 和 640×360，设备像素比 2，真实计时与模拟触控。[采集脚本](../tests/orbit-media.mjs) 读取游戏状态后点按实际界面，未注入关卡完成或账户资产。渠道联机、微信开发者工具另有验证，宣传视频和截图均为浏览器画面。
- **美术来源**　[图标原画](icon/tetracube.png)、横版及方版插画由内置 imagegen 生成。[创作说明与提示词](../docs/design/orbit/art.md) 记录设计意图。图标从 1254×1254 缩小，横图从 1672×941、方图从 1254×1254 用 Lanczos 放大到交付规格。实拍画面独立保留。
- **文件核验**　2026-12-15 逐项检查文案、画面、比例、文件大小与时长。[导出和复验脚本](../tests/orbit-export.mjs) 对 11 个文件计算 SHA-256 并用 FFmpeg 完整解码。两段视频均为 MP4、H.264、yuv420p、30 fps、AAC，Chrome 实时播放至结束。逐项字节数、时长、摘要与播放帧数见[媒体清单](media-manifest.json)。
- **历史素材**　此前的 2.0 快捷操作版及更早记录沿用原文件名，仅作旧版依据。当前批次以本表与媒体清单中的 `orbit-` 文件为准，不能混用。
- **渠道边界**　八类基础资料均可提供。采用[上架资料规范](../../../../docs/game-publishing.md) 收录的 2026-10-26 和 10-27 上传页要求。本次未在正式账号复查渠道字段。正式提交前仍需按实际入口核对素材、AppID、域名和包体，并在手机与真实宿主验收。测试包均未启用广告。
