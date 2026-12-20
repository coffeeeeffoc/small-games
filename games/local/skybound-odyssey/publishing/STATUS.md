# 无界滑行 · 上架资料

- 游戏 ID 为 `skybound-odyssey`。2026-12-21 更新。横屏 H5 2.0.0，规则 `skybound-2`。素材对应构建指纹 `d284f9f771e64d76205cfec487f7fce96d13c9210fc33b090e007db5d4fe37fb`，见[逐文件清单](../docs/qa/runtime-sha256.json)。
- 玩法已形成闭环。从雪峰出发，躲开赤晶、跳过断崖，坠落或生命耗尽后可重试。抵达终点时结算旅程。在云上驿站选择英雄、装备与技能，重新出发。见[触屏与联机验证](../docs/qa/verification.md)、[浏览器结果](../docs/qa/report.json)和[安卓模拟器报告](../docs/qa/android.json)。
- 面向手机 Web／H5 准备基础素材，另有微信、TapTap 和哔哩哔哩小游戏测试包。2026-12-18 已确认[荣耀安卓微信预览](../docs/qa/verification.md#微信安卓预览)可进入首页和滑行。2026-12-21 TapTap 商店资料和 H5 发布版本已提审，后台显示审核中、4 项资质全部通过，配置为过审后立即发布。下一步核对平台审核结果及实际试玩入口。其他渠道提交前需核对当前规格、主体授权及签署文件，各渠道仍需分别验证正式登录、广告、体感、安全区、温升和续航。

## 八类资料

2026-12-17 检查了以下实际文件。尺寸、来源帧、字节数和 SHA-256 见[媒体清单](media-validation.json)，浏览器原速播放记录见[播放验证](playback-validation.json)。

| 类别 | 状态 | 文件与规格 | 核验 |
| --- | --- | --- | --- |
| 游戏简介 | 已提供 | [简介](copy/introduction.md)，UTF-8 | 核对飞跃、英雄技能、成长、联机和观赏 |
| 一句话推荐语 | 已提供 | [推荐语](copy/tagline.md)，UTF-8 | 双铃、雪岭、鹰背和星海均取自实景 |
| 开发者的话 | 已提供 | [开发者的话](copy/developer-note.md)，UTF-8 | 核对云鲸、双铃和首次起跳 |
| 图标 | 已提供 | [狐耳信使](icon/courier-1024.png)，1024×1024 PNG | 复看原图和缩略图，RGB 不透明、直角满底，无文字、水印或渠道标志 |
| 宣传图 | 已提供 | [山巅云海](promo/images/skybound-1920x1080.jpg)，1920×1080 JPG，871,311 字节 | 核对标题、滑板、角色及金色尾迹，无附加标语 |
| 宣传视频 | 已提供 | [穿越十境](promo/videos/skybound-1920x1080.mp4)，1920×1080，40.4 秒，69,720,307 字节 | 观赏镜头分 20 段剪辑，宣传画收尾。MP4、H.264、60 帧/秒、AAC 双声道，完整解码和播放 |
| 游戏内截图 | 已提供 | [雪岭起滑](gameplay/screenshots/01-snow-1920x1080.jpg)至[近地轨道](gameplay/screenshots/10-orbit-1920x1080.jpg)，共 10 张 1920×1080 JPG，最大 1,030,525 字节 | 逐张查看路线、角色和界面，核对截图与源帧的摘要。均为全幅实景 |
| 游戏内视频 | 已提供 | [一局穿越](gameplay/videos/tilt-journey-1920x1080.mp4)，1920×1080，93.617 秒，88,724,359 字节 | Chromium 触屏环境，模拟体感调速和转向、按空格起跳。MP4、H.264、60 帧/秒、AAC 双声道。开局至结算连续录制，完整解码和播放 |

## 十境与录像时间点

取自连续操作录像，时间精确到 0.1 秒。

| 场景 | 录像时间 | 米数 | 画面 |
| --- | ---: | ---: | --- |
| [雪岭晨曦](gameplay/screenshots/01-snow-1920x1080.jpg) | 00:02.6 | 87 | 从石桥下起跳，雪林上方浮现一头发光的鲸 |
| [万年之枝](gameplay/screenshots/02-bough-1920x1080.jpg) | 00:11.4 | 418 | 沿红枫树枝随弯道转向 |
| [悬瀑千重](gameplay/screenshots/03-falls-1920x1080.jpg) | 00:20.2 | 749 | 迎着彩虹展翼，越过悬瀑间的逆风 |
| [风暴之眼](gameplay/screenshots/04-cloud-1920x1080.jpg) | 00:30.9 | 1,123 | 落在鹰背，看清前方升起的赤晶 |
| [原野来信](gameplay/screenshots/05-meadow-1920x1080.jpg) | 00:40.3 | 1,475 | 跟着溪水滑过草甸，与老虎同向奔跑 |
| [日落列车](gameplay/screenshots/06-rail-1920x1080.jpg) | 00:47.9 | 1,748 | 列车迎面驶来，前方铁轨出现缺口 |
| [霓虹天际](gameplay/screenshots/07-city-1920x1080.jpg) | 00:57.3 | 2,102 | 车流之间，高架断口的双弧亮起 |
| [潮汐之巅](gameplay/screenshots/08-tide-1920x1080.jpg) | 01:08.9 | 2,527 | 贴着浪壁滑行，鲸尾轻掠海面 |
| [熔心裂谷](gameplay/screenshots/09-rift-1920x1080.jpg) | 01:18.1 | 2,861 | 穿过岩柱，借风飞越熔岩 |
| [星海彼岸](gameplay/screenshots/10-orbit-1920x1080.jpg) | 01:27.0 | 3,194 | 越过空间站的太阳翼，穿向星门 |

## 核对记录

- Windows 桌面 Chromium 140.0.7339.186、WebGL 2、1920×1080 横屏，种子 1049，关闭开发入口。每秒提交 60 次姿态输入，起跳走游戏键盘事件，按固定时间步采集浏览器画面。使用普通滑行的碰撞、能量和计分规则。共收集 230 颗星，3,360 米处出现「飞越星海」。影片帧率不代表实体手机性能。
- 宣传片单独取自「观赏」路线，裁去边缘的淡色暂停键，以浪潮、熔岩、鹰翼和星门开场，再回到雪岭。两条影片的声音来自游戏的 Web Audio。连续版按游玩时间渲染音乐、风声和动作音，宣传片按剪辑点另编节拍。编码前调节整轨增益并淡出片尾。
- FFprobe 检查容器、音视频轨、尺寸和时长。FFmpeg 完整解码，检测黑屏、冻结与音轨峰值。Chrome 159.0.8154.60 离线原速播放到结束，无快进和媒体错误。另逐段抽帧并试听音轨。

| 成片 | 视频帧数 | 浏览器丢帧 | 响度 LUFS | 真峰值 dBTP |
| --- | ---: | ---: | ---: | ---: |
| 连续版 | 5,617 | 328 | -17.5 | -2.8 |
| 宣传片 | 2,424 | 140 | -17.5 | -2.4 |

- 加 `--gpu` 后用相同文件[再次播放](../docs/qa/playback-gpu.json)，Chrome 报告使用 D3D11 硬件解码，连续版和宣传片分别丢 325 帧和 139 帧。浏览器在播放时未展示这些帧。两次播放均从头至尾无跳转，文件本身帧数与原始录制和剪辑一致。
- 同机以 1920×1080、无头模式、离线空白页连续采样 10 秒的 `requestAnimationFrame`，Chrome 159 平均 55.80 帧/秒，Chromium 140 平均 56.23 帧/秒。实测[游戏运行](../docs/qa/realtime.json)平均 56.67 帧/秒。以上测量受桌面环境影响。
- 图像来源和制作过程见[美术提示词](../docs/design/prompts.md)。图标、宣传画与远景延续本作原图，新增旅伴、道具、表情和驿站。近景角色、道路与动态场景由本地三维绘制。Three.js 许可随包携带。尚未经发行主体确认权属或签署渠道材料。
- 2026-12-17 按[仓库规格快照](../../../../docs/game-publishing.md)核对 2026-10-26 至 27 的 TapTap 参考条件。本批次均为横屏，没有竖版录像对应的额外方形宣传图要求。微信开发者工具、桌面及模拟器结果均不可替代各平台宿主真机验收。
- 2026-12-21 在 [TapTap 版本发布后台](https://developer.taptap.cn/v3/492506/app/1188194/store/update)复核实际素材要求，上传前重新计算媒体清单全部文件的 SHA-256，均与归档一致。实际入口要求图标至少 512×512 px、横版宣传图 16:9 且至少 1920×1080 px、同一比例截图 3～10 张且单张不超过 4 MB、横版宣传片至少 15 秒、游戏实机录屏 15 秒～30 分钟。本批次素材满足对应规格。
- `V-20261221` 已保存简介、20 字首页推荐语、开发者的话、1024×1024 游戏图标、1 张横版宣传图、按十境顺序排列的 10 张截图、40.4 秒宣传片及 93.617 秒实际游玩录像。商店预览已显示图标、宣传图和视频入口。
- 2026-12-21 用户提交审核后，TapTap 版本发布页显示 `V-20261221`「审核中」，必填完成度「完成 / 可提审」，所需资质「全部资质已通过：4 项」。本次发布选择 H5 包体版本 `908137`（包体 ID `342114`），发布设置为「过审后立即发布」，当前等待平台审核。

## 复现素材

本游戏目录内运行。需要工作区依赖、带 WebGL 2 的 Playwright Chromium、支持 libx264 的 FFmpeg、FFprobe 和可播放 H.264 的 Chrome。

```powershell
pnpm build:portable
node tests/portable.mjs --evidence
node tests/browser.mjs --evidence
node tests/shell.mjs --evidence
node scripts/capture.mjs tilt
node scripts/capture.mjs tour
node scripts/export-media.mjs tilt
node scripts/export-media.mjs tour
node scripts/verify-media.mjs --evidence
node scripts/playback.mjs --masters --evidence
```

如需在手机上播放未剪辑的观赏版，可在保留观赏帧和音频时再运行 `node scripts/export-media.mjs mobile`、`node scripts/verify-media.mjs --mobile` 和 `node scripts/playback.mjs --mobile`。这份本地 MP4 沿用 1080p、60 帧/秒，降低码率以减小传输体积。另存于 `outputs/tour-mobile-1080p60.mp4`。

重录后须按[复验说明](../docs/qa/verification.md)核对开发者模式，重新检查每张图片和两条视频。逐帧图像和 PCM 可通过上述脚本重新生成。两条高码率本地母版保留在忽略目录 `outputs/`，上表链接均为持久资料。仅复核归档文件可执行 `pnpm verify:media` 和 `pnpm test:playback`。
