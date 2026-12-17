# 无界滑行 · 从雪岭到星海

2026-12-17，横屏 2.0.0。规则复演版本 `skybound-2`，[本地 H5 逐文件指纹](runtime-sha256.json)为 `f4616494dd7b9ff5036d5ff6d9d6a8a59741e74389790bd994fa0eb4fd5f8118`。在线测试使用隔离数据库和带测试前缀的本地 Docker 服务。未向生产环境或渠道提交。

[操作与养成](../../README.md) · [设计与美术](../design/product.md) · [标配逐项验收](checklist.md) · [上架资料](../../publishing/STATUS.md)

## 画面对照

打开[交互总图](../design/atlas.html)可按金框跳转，打开[实际画面对照](comparison.html)可比较设计参考、桌面、开发者工具和安卓模拟器。总图用 36 页串起操作，有些页面复用同一张构图。对照页有 14 组并排画面和独立截图。`node tests/showcase.mjs` 检查 204 个跳转目标和 53 个图像元素，在 1440 和 390 像素宽的浏览器中打开。实玩证据来自游戏运行帧，未用概念图覆盖。

| 画面 | 实现与检查 |
| --- | --- |
| [首页](home-844x390.png) · [竖握](home-390x844.png) · [平板](home-1024x768.png) | 沿用题字和逆光的狐耳信使，按钮沿边排列，首次进入不弹签到。竖握时整个游戏及输入坐标一同旋转。原生包标题区优先避开胶囊与安全区。 |
| [预告](gallery/cue.jpg) · [越崖](gallery/jump.jpg) · [逐日](gallery/skill.jpg) | 同一断口可看地形缺口、落点光带和两条金弧。双铃、文字和起跳键亮圈同时给出时机。角色抬板收膝，彩屑和围巾回应速度。天空中的鲸、漂灯、蝴蝶和飘叶不参与碰撞。 |
| [暂停](pause-844x390.png) · [失败](failure-844x390.png) · [抵达](complete-844x390.png) | 失败后显示原因，坠落的短镜头在判定结束后播放。重试可以沿同一离线路线练习。减弱动态会收起额外转身、镜头扰动和翻页转场。 |
| [驿站](gallery/hub.jpg) · [英雄](gallery/heroes.jpg) · [属性](gallery/compare.jpg) · [天赋](gallery/talents.jpg) | 给灯塔、花枝和云海留出空白。低频设置和配装放到驿站，所有购买和合成先列出价格或消耗。17 个细节画面与[截图指纹](gallery/report.json)一一对应。 |
| [倒数](gallery/duel-countdown.png) · [起跳](gallery/duel-play.png) · [对手视角](gallery/duel-skill.png) · [结算](gallery/duel-result.png) · [公平挑战](gallery/duel-fair.png) | 同一局中两位玩家分别使用跳跃和逐日穿过断崖，蓝白色旅伴代表对手。并肩时两道剪影稍错开，超车恢复到原轨迹，显示位置不参与计分。倒计时上移避开耳朵，每秒一声铃。 |
| [设置](settings-844x390.png) · [指南](help-844x390.png) | 除音乐、音效、触感、动态、体感和前后调速外，还能调整操作侧、灵敏度、色调和转场。下方提示可关闭。 |

## 主线和成长

- `pnpm test` 共 42 项通过。[规则测试](../../tests/core.test.mjs)对主线、三条挑战和无尽航线逐一测试。每条 50 个种子分别不输入、持续加速、持续刹车或一直右转，1,000 次都在 110 米内失败。另用每条 80 个种子走观赏驾驶，其中四条有限航线逐一通过，无尽至少到 7,500 米。观赏通过普通转向、控速和跳跃指令前进，主线种子 1049 越过 20 处断口，拾取 230 颗星。接管、开发试飞和旅伴试玩不计成长或榜单。
- [四位旅伴的起跳测试](../../tests/growth.test.mjs)用固定种子 1049，在 30 帧/秒下只按画面提示或只按双铃起跳。转向沿星线，起跳不读取地形数据。四位旅伴、五条路线、初始和满级两套配装、即时与 300 毫秒延迟、两种提示共 160 种组合，均未消耗复活。有限航程全部到达，无尽航程均完成首圈。另测 20 种满级配装与路线组合，全程无操作时每局仅复活一次，仍会坠落且不发奖励。
- 另以 24 个种子测不同帧率的输入时机。四位旅伴各走五条路线，在 20、24、30、40、60、120 帧/秒下分别只听铃声和只看提示，以星线控速或取消加速，每次延迟 150 到 289 毫秒并取下一个输入帧。480 组都能抵达终点或无尽首圈，无需复活。以上为规则模拟，不代表新玩家的实际通关率。
- [浏览器记录](report.json)覆盖 568×320、667×320、844×360、844×390、896×414、390×844、1024×768、1366×768。除主页与游戏中各按钮的命中检查外，还测试了触摸移出、双指分工、暂停、失焦、转屏、体感拒绝或失去数据、调速、旧档升级和[存储不可用](small-storage-blocked-667x320.png)。三条挑战顺序解锁，分别完成 1,008、1,344、1,680 米。主线完成 3,360 米，无尽到第二圈 3,656 米。
- [驿站触控](../../tests/journal.mjs)在四种尺寸检查可见按钮中心可点，热区至少 44 × 44 CSS 像素。覆盖购买与取消、护臂、三合一、跨树分配与免费重置、每日签到、周常、转盘记录、外观预览、同机轮流、风影挑战、邀请和重启。[英雄试玩](../../tests/tryouts.mjs)逐一释放四个技能，重试和退出回角色详情，检查正式资产不变。
- [离线文件](portable.json)只加载本地 HTML 及内部资源，沿观赏路线完成十境，全程没有外部请求。文件指纹 `d4bd7d5505089d9478f4727378f0f844a940294265052942ba51d8ed73cc7f09`。浏览器可能按文件路径隔离存档，体感权限可能受限。
- 文件版将图片保存在文档内，用对象 URL 引用。测试逐一解码 30 张美术资源，核对首页及四条航线封面，并限制每条图片样式值的长度。先前把整段 Base64 放在根元素的样式变量里，界面更新会反复处理大段文本。1440×900 桌面 Chrome 159 复测，雪岭重试起滑后的 2.36 秒平均帧率从 15.4 提高到 56.6。短程测量不含冷启动。首次启动时还需准备三维场景和着色器。
- [断网实时观赏](realtime-portable.json)在同机 Chromium 140 中直接打开本地文件，1920×1080 全程 91.15 秒，5,157 帧，平均 56.61 帧/秒。95 分位帧间隔 18.1 毫秒，最长 52.2 毫秒，超过 50 毫秒共一次。十境从雪岭到星海全部依序经过。
- [大厅嵌入](shell.json)在 1366×768、844×390、390×844 实测。外层返回只在首页可用。隔离的 Shell 根路径有浏览器自动请求 `favicon.ico` 的 404 提示，游戏资源没有缺失。[开发模式](dev-mode.json)对独立页和 iframe 运行 10 项检查。
- [原生时钟](realtime.json)使用 Windows、Chromium 140.0.7339.186、RTX 3070 Ti、1920×1080。十境观赏耗时 91.14 秒，5,150 帧，平均 56.53 帧/秒，95 分位帧间隔 18.1 毫秒，最长 35.8 毫秒。独立于固定时间步录制的上架影片。

## 星海手册

[手册生成器](../../scripts/handbook.mjs)与[离线检查](../../tests/handbook.mjs)共用本次构建。默认目录 20 个文件，选 `--android --tour` 时 22 个文件。命令和附加内容准备方式见[离线试玩](../../README.md#星海手册与离线试玩)。

- 在 Windows 的 Chrome 159 上检查了两个版本，Edge 158 上复测含观赏版和安卓试玩包的版本。1440×900、390×844、320×620、844×390 均无横向溢出，页内导航和图片可用，可见链接与按钮的热区至少 44×44 像素。
- 1440×900 从封面进入游戏，390×844 从首跳示范进入。半速示范从第 1 秒开始，第 4 秒落地后停止，也可中途停止。再播放时恢复原速。打开另一段影片时前一段暂停。进入游戏后零输入坠落，再次出发，在双铃提示帧触摸起跳键中心，越过首道断口，行程达到 200 米以上。页面不需要联网。

- 本地完整体验 ZIP 为 281,753,781 字节，SHA-256 为 `f1dc8c9da554164434b0d472c8195fe54e3d571d6dd6c728cadda8ab4cfed125`。重新解压后核对全部 22 个文件摘要，并在 Chrome 重跑以上四种尺寸的离线检查。ZIP 和本地签名 APK 只在工作区保留。

## 安卓离线试玩

[Android 14 报告](android.json) · [首页](android-home.jpg) · [起跳前](android-play.jpg) · [坠落](android-fall.jpg) · [到达](android-complete.jpg)

Pixel 3a 配置的独立 Android 14 x86_64 模拟器，WebView 113.0.5672.136，808×393 CSS 像素，横屏，飞行模式。测试 APK 使用本地调试签名，不声明互联网权限，包名 `com.coffeeeeffoc.skybound.preview`。H5 运行指纹与上文相同。

实测 9 项。系统加速度输入能校准、左右转向、前倾加速和减速。只控方向、不跳跃会失败。不操作在 94 米坠落，重试在 73 米附近触屏起跳，到 109 米时已落在对岸。系统返回、切后台和重进、设置持久化均通过。十境观赏 91.34 秒，平均 59.33 帧/秒，95 分位帧间隔 17 毫秒。结果限桌面显卡加速下的模拟器，不能推断真机握持、续航、温升和帧率。

## 渠道包

以仓库默认的 Three.js 和原生 Canvas 构建。`pnpm build:channels` 一次生成三个小游戏目录和一个 H5 ZIP。下表按批次 `20261216T233812363Z-fbf1c5` 的 `builds.json` 记录内容，均为联网测试包，未配置正式平台身份或广告位。时间戳采用 UTC。批次来自工作区，以下摘要只标识实测文件。

| 平台 | 文件和总字节数 | 指纹与验证 |
| --- | --- | --- |
| 微信小游戏 | 主包 3,785,100，总计 12,656,535 | `ff74e54ff6be338e802c8dd1331ccac3748a2da86f112456272757f06082b786`。微信开发者工具，Windows 程序版本 2.02.0。联网包独立副本 17 个画面，离线开发包 14 个。 |
| TapTap 小游戏 | 原生目录 12,655,928 | `66b8d21542cb8bbacc158c0517da9365149b40fb89d820ff8b194c27db102826`。构建通过，另测过离线开发包的渠道接口模拟。 |
| 哔哩哔哩小游戏 | 主包 3,785,192，总计 12,656,627 | `c14a360563505e487350be08de3aa600b33e0da48c9140b070cb5c579131810f`。构建通过，另测过竖屏窗口下的旋转触控模拟。 |
| TapTap H5 | ZIP 11,763,337 | `cb7651e62bda06334cef6f2797b986ed6de89afe8b3bef7a6c322241b4828869`。解压后核对 41 个文件，Chromium 触控访问已登记本地预览来源，通过测试域名完成 18 次 API 请求，包括登录、房间、起跳、结算和恢复钱包。 |

- [微信实测](../../tests/wechat.mjs)使用临时访客项目，由本机回环地址收取状态和截图，关闭该副本的域名检查。不改变交付目录。联网包在[首页](gallery/wx-home.jpg)进入竞逐、房间和信箱，查看补偿、装备、符文、天赋、任务、星愿、行囊、集市与英雄。夜猫[试玩](gallery/wx-trial.jpg)实际释放星隐，赤狐在 94 米处[坠落](gallery/wx-fall.jpg)，重试后[跃至对岸](gallery/wx-jump.jpg)。开发包使用独立调试入口。
- 离线开发批次 `20261216T233815638Z-4c6763`。[小游戏回归](../../tests/native.mjs)用三个渠道实际打出的脚本，在 Chromium 提供画布、存储、音频和触摸桥，微信和 TapTap 用 844×390，哔哩哔哩用 375×812。校验分包、角色试玩与返回、购买取消、穿戴、合成、跨树加点和重置、签到、转盘历史、头像预览、分享参数、前后台、坠落、跳跃与开发档。离线 H5 ZIP 摘要 `2c76936d42637e650c7200f9843d4e80f02f30dbdf66fa83351166119df2f60f`。解压后加载 41 个文件清单，实测没有访问外部接口。
- [渠道激励回归](../../tests/channel-rewards.mjs)使用离线测试批次 `20261216T233818863Z-148c77`。保留构建产物中的广告适配器，只模拟宿主视频接口。在微信、TapTap、哔哩哔哩的游戏包和解压后的 TapTap H5 逐个起跳，实测拒绝、未完播、错误、重复完播，已获航程奖励不被取消。三个原生包另核对本机存档只增加 20 金币和一枚青泉碎片。微信再测无法确认关闭时阻止重复广告，不阻止重新开始。
- [激励端口](../../tests/rewards.mjs)在 568×320 和 390×844 验证资格、询问、关闭、完成与每日上限。单元测试另测重复回调、失效、并发和重连。未配置时隐藏入口。测试端口不代表真实平台广告库存或结算。未在 TapTap 和哔哩哔哩官方宿主、实体 Android 或 iPhone 上测试，未上传、提审或启用生产服务。

## 联机与运营

- 从本地 Docker 预览目录直接打开联网测试包，地址路径为 `/games-test/play/skybound-odyssey/`。在 HTTPS 入口跑完触屏用例，启动、坠落、跳跃、登录与旅历恢复共 18 次服务请求，含 4 份钱包响应。两名测试访客另完成密码房同场竞逐以及取消对局。首次启动等候云端超过 2.7 秒会先使用本机旅历，点击「竞逐 → 连接驿站」可恢复云端旅历。另用 `--slow-start` 延后首次登录 3.1 秒，复测这条恢复流程。一次本机 Chromium 报 `ERR_CERT_VERIFIER_CHANGED`，保留证书校验和出错断言，以同一批文件从头重跑通过。
- [双窗口用例](../../tests/club.mjs)在本地测试库和 Docker Desktop 加 SakuraFrp 的 HTTPS 测试入口分别运行。两个独立浏览器从访客登录开始，改名、签到时丢一次响应后核对余额 90、加好友、私信、口令房重载、邀请加入、同时准备、分别起跳和使用逐日、服务端确认双人成绩、再赛、排行榜、公平挑战。暂停中重试断网时保留原局，继续后仍能结算。公开约战与随机匹配取消只在隔离数据库运行。
- [联机回归](../../tests/cloud.test.mjs)覆盖存储写满、跨窗口已读、重复请求、失联重入、处于不同规则版本、未收到匹配响应和重连时程。对方位置短期预测最多 420 毫秒，按更新平滑修正。离开比赛只终止自己的滑行，已经坠落的成绩保留。未启动的比赛可取消。
- [运行服务](../../../../../services/runtime-api/tests/skybound.integration.test.mjs)使用隔离 PostgreSQL，服务端校验帧序号和输入、复算碰撞和进度。公平挑战与竞逐采用基础属性，个人配装不换取正式排名。19 个测试文件共 104 项通过。对无界滑行另验证了同一补偿换请求号仍只发一次及过期不发。管理端公告编辑、发布和游戏隔离见[用例](../../../../../services/management-api/tests/carrom-announcements.test.ts)。管理控制中心另完成 32 项隔离数据库检查，覆盖升级、版本保护、回滚及重启。
- [运行迁移](../../../../../infra/migrations/025-skybound-club.sql)和[控制库迁移](../../../../../infra/admin-console/migrations/006-skybound-control.sql)须随对应服务交付。新增运营策略在正式控制面默认关闭，需按发布流程启用。此处的测试结果不构成正式服务切换、生产域名白名单或真实渠道登录验收。

## 复验

本游戏目录内运行。工作区先安装依赖。`--evidence` 用于明确更新本轮证据，平时可省略。录制和验证时保持 `dist` 不变。

```powershell
pnpm test
pnpm build:portable
node tests/portable.mjs --evidence
node tests/browser.mjs --evidence
pnpm test:journal
pnpm test:tryouts
pnpm test:rewards
node tests/shell.mjs --evidence --dev-fixture
$env:DEV_MODE_GAME_IDS = 'skybound-odyssey'
pnpm --dir outputs/shell-smoke test:dev-mode:browser
node tests/gallery.mjs --evidence
node tests/showcase.mjs
node tests/realtime.mjs --evidence
node tests/realtime.mjs --portable --evidence
```

指定测试后端时 `SKYBOUND_TEST_URL` 只能指向隔离的本机测试或 `games-test`。双窗口用例会创建两个测试账号与测试消息。渠道批次使用构建命令输出的根目录，离线开发包交给 `node tests/native.mjs <批次目录>`，微信使用 `node tests/wechat.mjs <批次目录>`，联网测试包加 `--online`。解压 H5 ZIP 后用 `node tests/taptap.mjs <批次目录> <解压目录>` 检查入口及文件指纹。本机运行 `pnpm preview:club <批次目录>` 后可用 `node tests/taptap.mjs <批次目录> --preview` 直接从 HTTPS 入口验收。设置上面的 `SKYBOUND_TEST_URL` 后再运行 `node tests/club.mjs --preview` 复测双人流程。实机、模拟器、开发者工具和桌面结果分别报告。录像及复现命令见[上架资料](../../publishing/STATUS.md)。

### 渠道包激励回归

以下仅用于本机自动化测试。用独立的 PowerShell 进程在本游戏目录执行，测试标识对应 [SDK 模拟](../../tests/channel-rewards.mjs)。不要导入真实广告环境或把这个批次用于发布。普通试玩不需要设置这些变量。

```powershell
$env:SKYBOUND_ODYSSEY_OFFLINE = '1'
$env:SKYBOUND_ODYSSEY_WECHAT_APP_ID = 'wx0123456789abcdef'
$env:SKYBOUND_ODYSSEY_TAPTAP_APP_ID = 'taptest123'
$env:SKYBOUND_ODYSSEY_BILIBILI_APP_ID = 'biligameABC123'
$env:SKYBOUND_ODYSSEY_WECHAT_AD_UNIT_ID = 'adunit-123abc'
$env:SKYBOUND_ODYSSEY_TAPTAP_AD_UNIT_ID = 'adunit-sky-taptap'
$env:SKYBOUND_ODYSSEY_BILIBILI_AD_UNIT_ID = 'adunit-sky-bilibili'
$env:SKYBOUND_ODYSSEY_TAPTAP_H5_AD_UNIT_ID = 'adunit-sky-h5'
pnpm build:channels --build-type test
```

把上述命令输出的 `GAME_BUILD_OUTPUT` 和该批次 H5 ZIP 的解压目录分别传给以下命令。H5 用例核对完整 ZIP 及解压后 41 个文件的散列，禁止访问外部域名。

```powershell
node tests/native.mjs <批次目录> --rewards
node tests/taptap.mjs <批次目录> <解压目录> --rewards
```
