# 穿云落星 · 云朵游乐园上架资料

## 2026-12-26 · 微信小游戏《穿云落星》发布准备

- 官方开发者工具已核对 `wx1fc5905c9083f681`，项目 `tower-brake`，Creator 3.8.8 竖屏原生版 4.0.0。正式批次 `20261226T110405490Z-898bf7`，工程 `outputs/wechat-release/game/`，不含私人设置和构建清单，共 5,537,233 B。运行文件 SHA-256 为 `79e7d987272bbd15f43452c6c34dd0e56a36a906ea62260ef080fafb8f5b8a9e`，已与模拟副本和构建批次比对。
- [微信简介、内容介绍及隐私核对稿](copy/wechat.md)和[图标候选](icon/dream.png)。原八类材料均在，本轮核对清单及图片，完整解码当前实录和宣传视频。原浏览器素材保留原渠道标注。用户截图显示旧版塔球头像，4.0.0 的主角是小猴栗栗。建议换用新版无字头像，未改动线上账号。
- 本机微信开发者工具模拟器画面保存在 `outputs/wechat-release/` 下。实测开始旅程、滑动转塔和红刺碰撞结算。同步固定目录首轮失败，已备份旧目录并从原批次恢复，源码摘要和工程运行摘要复核通过。
- 开发模式与微信广告关闭，生产 API 为 `https://api.nenggongzhiren.cn/small-games/v1`。服务健康检查正常，模拟器报告 `https://api.nenggongzhiren.cn` 不在 request 合法域名列表。需核对该账号配置、刷新开发工具域名并复测。未完成真机及正式联机验收。
- 本轮官方助手工作区为 `outputs/wechat-release/`，项目为其下的 `game/`。最后核对停在登录绑定，微信基础资料、服务类目、认证、小游戏备案、资质、ICP 和版本记录尚未确认。本轮未向微信提交或发布。

`tower-brake` 4.0.0，2026-12-17 更新，使用 Cocos Creator 3.8.8。已构建手机 Web、微信小游戏、TapTap H5 和 B 站小游戏预览包。源码身份和每份资料的字节数、SHA-256 见[本版文件清单](manifest-v4.json)。

**玩法闭环已验证。** [交互与渠道记录](../docs/design/dream/validation.md)覆盖初次启动、选角、免费试跑、关卡通关解锁、失败安慰与续关、无尽、任务领奖、购买换装、陪练、同机交接和双浏览器联网竞速。[实拍对照](../docs/design/dream/review.html)收录了 28 个场景及四位伙伴各 29 种动作。

**目前已完成素材准备和本地测试，未上传、提审或上线。** 正式提交前需要核对各渠道后台当前要求、正式身份、服务地址、合法域名及所选的广告位，并在对应客户端和手机上验证性能、音效、联机和激励流程。下列规格于 2026-12-17 对照[仓库留存的 TapTap 页面要求](../../../../docs/game-publishing.md)核验，未登录各渠道实际提审页。

## 八类资料

均为本次核验的 4.0.0 内容。文本为 UTF-8，摘要按 LF 换行计算。已查看图像和视频抽帧，用 ffprobe 检查编码和尺寸，并用 FFmpeg 完整解码两段视频。[检查脚本](../tests/publishing.mjs)同步核对游戏构建和采集记录的源码指纹。

| 类别 | 状态 | 文件与核验 |
| --- | --- | --- |
| 游戏简介 | 已提供 | [简介](copy/introduction.md)，核对 30 关、云跃、刹车、伙伴、成长和竞速 |
| 一句话推荐语 | 已提供 | [推荐语](copy/tagline.md)，核对主角、目标和操作 |
| 开发者的话 | 已提供 | [开发者说明](copy/developer-note.md)，核对触摸互动与体验设计 |
| 图标 | 已提供 | [小猴栗栗](icon/dream.png)，不透明 PNG，1254×1254 |
| 宣传图 | 已提供 | [横版](promo/images/dream-wide.jpg) 1920×1080、[方版](promo/images/dream-square.jpg) 1440×1440，JPG，均小于 1 MB |
| 宣传视频 | 已提供 | [伙伴短片](promo/videos/dream.mp4)，1280×720，H.264 MP4，AAC 音轨，25 帧/秒，676 帧，27.04 秒。展示迎接、四个伙伴、蹒跚、双角色试跑、下落、碰撞安慰和成功结算。附[剪辑记录](promo/videos/dream-edit.json) |
| 游戏内截图 | 已提供 | [无尽](gameplay/screenshots/dream-endless.jpg)、[本机陪练](gameplay/screenshots/dream-race.jpg)、[糯糯试跑](gameplay/screenshots/dream-bunny.jpg)、[第 20 关](gameplay/screenshots/dream-snow.jpg)、[柚柚试跑](gameplay/screenshots/dream-fox.jpg)、[第 27 关](gameplay/screenshots/dream-rain.jpg)、[碰到红刺](gameplay/screenshots/dream-comfort.jpg)、[三星通关](gameplay/screenshots/dream-win.jpg)，共 8 张 780×1688 JPG，单张小于 470 KB |
| 游戏实机录屏 | 已提供 | [无尽连续录像](gameplay/videos/dream.mp4)，780×1688，H.264 MP4，25 帧/秒，465 帧，18.6 秒，无音轨，连续下落到第 64 层 |

图标、海报和部分游戏美术使用生成式绘图工具，见[制作记录](../docs/design/dream/prompts.md)。游戏画面通过[采集脚本](../tests/media.mjs)在桌面 Chromium 竖屏模拟环境中录制 Creator Web 版，视口 390×844，像素比为 2，使用自动触摸和受控时钟。第 20、27 关使用挑战入口，糯糯和柚柚从伙伴小屋进入免费试跑。[宣传片](../tests/showreel.mjs)组合实际游戏画面、标题画和游戏的合成音效。尚未录制手机真机视频。

历史图像、视频和 [3.0 清单](manifest-v3.json)、[2.0 清单](media-manifest.json)留档。本目录的文案沿用统一文件名，旧版文字可从 Git 历史获取。当前交付以 [4.0 清单](manifest-v4.json)为准。
