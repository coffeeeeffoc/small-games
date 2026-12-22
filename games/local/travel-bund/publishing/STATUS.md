# 外滩漫游 · 上架资料状态

- 游戏 ID 为 `travel-bund`，本次副标题为「遗落的底片」。
- 2026-12-23（北京时间）核验，版本 1.0.0，单人规则 `bund-photo-v1`，双人规则 `bund-race-v1`。[取景与路线源码](../src/night/trail.mjs) 按 LF 归一化的 SHA-256 为 `5e91b7cee68526439ae843ceae87adaadad339f4986a67ce5d0b5b3838b166fd`。
- 目标为微信小游戏与 TapTap H5，均使用本地 SakuraFrp 联机测试配置。基本闭环已成立，见[关卡与交互实测](../docs/design/night-walk/README.md#实测记录)。
- 目前仅整理素材，未上传平台、未提审、未上线。发行前需绑定正式应用身份，配置允许的域名和生产服务，在微信真机及 TapTap 宿主复验登录、入房、相册和性能。两份测试包均关闭广告，计划开启时另配广告位并实测。

## 必需资料

| 类别 | 状态 | 文件与规格 | 版本、验证日期与方法 |
| --- | --- | --- | --- |
| 游戏简介 | 已提供 | [玩法、地标与互动](copy/introduction.md) | 1.0.0，2026-12-23，按实际游玩路径核对 |
| 一句话推荐语 | 已提供 | [推荐语](copy/tagline.md) | 1.0.0，2026-12-23，核对十二卷主线 |
| 开发者的话 | 已提供 | [开发者的话](copy/developer-note.md) | 1.0.0，2026-12-23，核对钟楼、乐手与机位重访 |
| 图标 | 已提供 | [镜头里的外滩](icon/lens.png)，1024×1024，RGB PNG，不透明 | 1.0.0，2026-12-23，检查色彩通道、轮廓和缩略图 |
| 宣传图 | 已提供 | [横版夜色](promo/images/twilight.jpg) 1920×1080、[方版江岸](promo/images/promenade.jpg) 1440×1440，JPEG | 1.0.0，2026-12-23，检查标题、裁切与分辨率 |
| 宣传视频 | 已提供 | [入夜之后](promo/videos/after-dusk-1280x720.mp4)，1280×720，34.32 秒，含游戏声 | 1.0.0，2026-12-23，核验剪辑、画面和音轨 |
| 游戏内截图 | 已提供 | [明珠](gameplay/screenshots/01-pearl-1280x720.jpg)、[红衣人](gameplay/screenshots/02-red-1280x720.jpg)、[钢桥](gameplay/screenshots/03-bridge-1280x720.jpg)、[钟楼](gameplay/screenshots/04-clock-1280x720.jpg)、[琴键](gameplay/screenshots/05-keys-1280x720.jpg)、[烟花](gameplay/screenshots/06-fireworks-1280x720.jpg)、[结算](gameplay/screenshots/07-result-1280x720.jpg)、[自动认楼](gameplay/screenshots/08-sight-1280x720.jpg)、[地标故事](gameplay/screenshots/09-tower-1280x720.jpg)，Chrome 触屏模拟，1280×720 JPEG | 1.0.0，2026-12-23，原始游戏画面逐张检查 |
| 游戏内视频 | 已提供 | [第三卷连续实录](gameplay/videos/roll03-1280x720.mp4)，Chrome 触屏模拟，1280×720，22.12 秒，含游戏声 | 1.0.0，2026-12-23，检查找人、取景、快门和显影全程 |

## 本次检查记录

- 使用 [H5 浏览器脚本](../tests/night-browser.mjs) 验证开始、观察、拍摄、失败、重试、通关及收藏。通过 [联机脚本](../tests/linked.mjs) 在本地测试服务打通十二卷，复测双人房、匹配和返回。微信开发者工具使用游客模式测试第一卷、自由拍摄及相册。未用真机录制。
- 图标和宣传图采用[原创生成美术](../docs/design/night-walk/image-prompts.md)。视频源自游戏画布与游戏混音，使用 FFmpeg 编码，ffprobe 检查流信息，两条片均全程解码并检查抽帧。均为 H.264、30 fps、AAC 双声道，无配音。第三卷为无附加字幕的连续游戏画面，宣传片另行选取多段实录剪辑。
- 本次八类资料无缺项。旧版「江风入境」画面未复用。首轮主线录制后补充了行人、自由认楼和商店细节，相关界面请参见[最新对照图](../docs/design/night-walk/live.webp)。
- 2026-12-23 按仓库[上架资料规范](../../../../docs/game-publishing.md)核验基础素材。未进入平台提交环节，正式发布时以目标应用后台当日要求复核。
