# 空间俄罗斯方块 3.0 · 星环版验收

2026-12-15，Windows，Cocos Creator 3.8.8，`game=tetracube`。单人回放沿用 `tetracube-20261031-1`，联机采用 `tetracube-orbit-2`。[八组画面与实录](atlas.html#live-0) · [玩法与本地命令](../../../README.md) · [交互图](atlas.html) · [逐屏对照](atlas.html?compare=1#home) · [操作录像](actual/guide.mp4) · [八类上架资料](../../../publishing/STATUS.md)

## 先玩一局

[打开联网版](https://nas.hc2a5c9f0.nyat.app:29549/games-test/play/tetracube/) · [手机扫码](actual/play-qr.png) · [24 秒对战实录](../../../publishing/promo/videos/taptap/orbit-trailer-1280x720.mp4)

有搭档时，两台设备分别打开试玩。第一台选「对战 → 1+1 → 好友房」并创建，第二台从「对战 → 加入」输入 12 位房号。双方准备后看左上角，负责移动的人拖块，负责转向的人点三轴箭头。落影变金后一起点「就绪」。每补齐一层，两人就换一次分工。独自试玩可选「对战 → 1+1 → 人机」。测试地址依赖本机 Docker Desktop 与 SakuraFrp 在线。

## 本轮制品

- [制品和实测数据](actual/verification.json) 记录测试批次 `20261214T191238866Z-96d56e`。基准提交 `c78d2b28bd1bcd7d8ca6be11babcf4b59f90f385` 上有未提交的工作区改动。实际游戏构建指纹为 `6235a1a5c767a3fc470a00b41d173f4e30b05a56efa7bb10478bf401ef3f2c60`。
- **TapTap H5**　`tetracube-taptap-h5-test-ads-off-service-on.zip`，5,936,410 字节，入口 `dist/index.html`。校验了 ZIP 摘要、69 个文件与测试站副本。联机实测为 Windows Chromium 159.0.8154.58 的触屏模拟，未进入 TapTap 客户端。离线交互、广告模拟、视觉矩阵和媒体采集使用同指纹的本地 web-mobile 构建。
- **微信小游戏**　`tetracube-no-ads-online`，主包 2,188,854 字节，总计 7,551,672 字节。微信开发者工具 2.02 系列，游客预览，390×844。成品未改动。[验收脚本](../../../tests/orbit-wechat.mjs) 复制成品到临时目录，在副本注册[测试探针](../../../tests/orbit-wechat-probe.js)，通过实际触摸回调与画布采集 52 个状态、446 个热区。入房使用模拟的 onShow 参数。未验证微信好友转发界面、合法域名强校验与生产 AppID。Creator 控制台提示主包压缩使用默认的 `merge_dep`，不影响本轮运行。
- **共享服务**　[联网试玩](https://nas.hc2a5c9f0.nyat.app:29549/games-test/play/tetracube/) 与微信包均指向本机 Docker Desktop 经 SakuraFrp 转发的 HTTPS 测试服务，路径为 `/games-test/api/competition/v1`。站点依赖本机容器和隧道。联调使用临时游客，数据库集成另用 `competition_test`，没有向其他玩家发送测试邀请。两包均关闭开发入口和广告。TapTap 原生包不在该配置内。没有物理手机、真实库存、渠道上传、线上部署或审核结论。

## 核心操作和对战实测

| 入口 | 操作与结果 | 实际画面 |
| --- | --- | --- |
| 挑战与经典 | 新档逐关用三轴、微调、落下通关，18 关均获三星。检查连续消层、暂存、俯视、分层、双指缩放和自由绕看。退出对战后保留经典原局。旧档和辅助标记另有规则测试 | [第 18 关连续实录](../../../publishing/gameplay/videos/taptap/orbit-gameplay-720x1280.mp4)、[经典](actual/classic.jpg) |
| 同题竞速 | 两名浏览器游客先取消再匹配，验证双方同题。在服务器已处理首批操作后丢弃响应，发流星雨、贴纸，再刷新返房。在一端离线期间另一端打开菜单仍计时。断网暂离后从大厅返回，保留座位、序号与进度，再注入 15 次 130 / 315 / 50 毫秒的轮换延迟。两端均为 5 比 0，用时 16.3 秒 | [排队](actual/match.jpg)、[流星雨](actual/storm.jpg)、[断线](actual/loss.jpg)、[暂离](actual/detach.jpg)、[联机菜单](actual/reopen.jpg)、[比分](actual/race-win.jpg) |
| 跨端竞速 | 微信工具和 H5 互传挥手贴纸。两端一致，5 比 0。胜方 3 分、负方 0 分，双方各得 10 金币 | [贴纸](actual/wx-emote.jpg)、[微信结算](actual/wx-end.jpg)、[H5 结算](actual/web-end.jpg) |
| 双人合拍 | 密码房空密与错密均被拒绝，再输入正确密码，同一块分工完成五题，五次合拍。再战得到新房，双方同房。另测微信与 H5 共用一个方舱，15.8 秒完成五次合拍。操作时先等对端确认旋转姿态，再移动到边缘，两人就绪后才落下 | [移动方](actual/pair-move.jpg)、[转向方](actual/pair-rotate.jpg)、[两人对齐](actual/wx-sync.jpg)、[跨端合拍](actual/wx-paired.jpg) |
| 四人接力 | 四浏览器分别入座、准备，交棒和失手均切换控制，5 比 1。另以三浏览器和一个微信工具入座，青队第二棒在微信端。微信暂时收不到房间数据，画面停止外推，重连后接棒。四人最终均为 5 比 2，用时 15.7 秒。两场跨端组队共对 116 次微信房间请求注入可变延迟 | [房间](actual/room.jpg)、[等待](actual/wx-watch.jpg)、[断线](actual/wx-loss.jpg)、[接棒](actual/wx-pilot.jpg)、[结算](actual/wx-relay-end.jpg) |
| 人机与同机 | 人机按三档反应时间执行移动、旋转和落下。合拍交换分工，接力换人。同机 1v1 用同一题序、各自计时，交接暂停。同机与人机不计竞技榜 | [交接](actual/hand-off.jpg)、[同机成绩](actual/pass-score.jpg)、[人机三模式](../../../publishing/promo/videos/taptap/orbit-trailer-1280x720.mp4) |

规则测试对 128 个种子逐题比较双方初始棋盘。另遍历 0 到 16,383 的种子，按题序、方块、旋转和目标位置去重。五道题分别取到 25、18、48、56、52 种布局，共 199 种。对每种布局分别从两边执行合法输入，两侧都可解开。首题直接落下均不能消层。落错重试同题，倒计时、失效回合、确认失效和计分由共享规则处理。合拍就绪绑定点击时的方块姿态。确认包晚到、姿态改变后重连以及超时的撤回操作均不会误落块。两人确认窗口为 2.5 秒，其中不超过 0.85 秒且成功消层记为合拍。排位限有有效操作和消层的 1v1，单人补给及装扮不影响竞技。详见[对战规则测试](../../../tests/arena.test.mjs)、[丢包与过期快照](../../../tests/match.test.mjs)、[浏览器联机测试](../../../tests/orbit-online.mjs)和[跨端接力测试](../../../tests/orbit-team.mjs)。

用 0 到 99 的同一组种子给三档人机跑完 300 场竞速。按 100 毫秒模拟步长，扣去开场倒数，「新手」「熟练」「高手」通关用时的中位数分别为 37.7、28.7、18.4 秒。对每个种子，高手都比熟练更快，熟练也比新手更快。此处用来检查难度顺序，真人通关时间和偏好需要另做试玩。

## 视觉和交互

[按玩法查看实录](atlas.html#live-0) 包含操作、对战、装扮等八组实拍，以及三段录像入口。[多页原图与实录](atlas.html?compare=1#home) 保留设计参照，左右键可切换 16 屏。同尺寸比较按 390×844 展示。两张分镜图为本次设计，尚未经玩家评审。逐页对照按真实数据、操作习惯和原画节奏作了以下调整。

| 页面 | 从示意到交付的调整 |
| --- | --- |
| [首页](actual/home.jpg)、[关卡](actual/levels.jpg) | 星环猫和彩色方块独立悬浮，标题留在主视觉上方。入口加问号和两字标签，星图按实际方块、存档、解锁和星级显示。 |
| [实战](actual/play.jpg)、[图解](actual/help.jpg) | 透视舱允许旋转观察。拖动是主移动方式，逐格微调收在快捷键。三轴弧线、反转和落点颜色前后一致，说明页可实际转动示范方块。 |
| [对战](actual/battle.jpg)、[竞速](actual/duel.jpg) | 保留三张插画，选中后出现对应的开局操作。双排星轨、真实缺口和对方的小棋盘替代示意分。队伍分色并标明当前职责。 |
| [暂停](actual/pause.jpg)、[结算](actual/win.jpg) | 月牙上的睡猫与举杯猫区分停下和完成。继续与下一关用金键。奖励到账、引导、断线提示按优先级分时显示，不相互覆盖。 |
| [设置](actual/settings.jpg)、[转场](actual/transitions.jpg) | 用图标和短标签分开音效、音乐、震动、动态、灵敏度、提示、装扮和重看。转场以速度线、弹跳、粒子三种插画区分，关闭大幅动态不改变计时。 |
| [房间](actual/room.jpg)、[匹配](actual/match.jpg) | 两排展示双方队伍和出场顺序。房号改为完整 12 位，邀请与准备独立。等待画面用双猫绕星和独立的取消键。 |
| [星友](actual/friends.jpg)、[信箱](actual/mail.jpg) | 依据实际好友数显示昵称与稳定编号，不补虚拟卡片。私信、邀请、公告和补偿分栏，空状态也有插图。 |
| [任务](actual/tasks.jpg)、[转盘](actual/wheel.jpg) | 礼盒下展示签到、日常和成长进度。奖盘绘制八格和当前奖品，公开概率另页列出，指针停在服务端或本地钱包实际抽中项。 |
| [商店](actual/shop.jpg)、[装扮](actual/styles.jpg) | 晶体、沙漏、环星等独立插画。横屏改三列，窄屏切短标签，详情保留价格、期限和效果，购买另行确认。 |

[触点录像](actual/guide.mp4) 以黄框和白点标记实际点击区域，演示图解试转、反转、跳过提示、重看以及前两关的落下与微调。覆盖层只用于排查，正式素材保留游戏原画面。每个步骤按对应玩家或本地档的 `tips.v1` 持久化。设置里的「重看」不会清空关卡和仓库。

[视觉矩阵](../../../tests/orbit-visual.mjs) 分别在 320×568、320×640、390×844、720×1280、568×320、640×360、844×390、1280×720、1280×800 走通 34 个状态。共 306 帧、3,019 个热区，最短边 44 CSS 像素，未发现重叠、越界或侵占拖动区。独立的商城、本地、联机和微信对端 H5 流程又记录 126 帧、944 个热区，使用同一规则检查，未发现越界和冲突。另验横屏底部 34 像素安全区。[小屏](actual/tiny.jpg) · [窄横屏](actual/phone.jpg) · [平板微调](actual/tablet.jpg)

## 标配功能与首次提示

按[标配清单](../../../../../../docs/game-baseline/README.md)记录本次已有游戏改造。「已验证」仅指格内列明的操作和环境。两个渠道都验证了设置提示的跳过、重进和重看。没有逐项在真机上复测全部引导的每一种关闭路径。操作提示不自动消费、发消息、分享、发奖或触发广告。

| 编号 | 首次提示与完成动作 | 微信小游戏 · 开发者工具 | TapTap H5 · 浏览器 |
| --- | --- | --- | --- |
| S1 资料 | 点名片上的铅笔改名，用编号认人 | 已实现待验，个人页和提示已打开，原生键盘改名待实测 | 已验证，两位同名游客编号不同，改名后按编号找人 |
| S2 好友 | 点头像查看名片，申请后去「申请」处理 | 已实现待验，进入星友与好友列表，双向操作待验 | 已验证，[申请与同意](actual/friends.jpg)，撤回和解除另由 HTTP 集成覆盖 |
| S3 大厅 | 提示大厅发言公开，点贴纸发送 | 已验证[聊天页](actual/wx-chat.jpg)和对局挥手，公开招募待验 | 已验证[私聊贴纸](actual/dual.jpg)与对局收发，公开邀请由隔离集成覆盖 |
| S4 信箱 | 点私信回复，点邀请加入，公告与补偿分开 | 已验证[四栏导航](actual/mail.jpg)，真实补偿领取待验 | 已验证[私信和邀请](actual/arrival.jpg)，第三人读不到两人的消息和邀请 |
| S5 大厅与房间 | 选人数、房间类型、密码，入座后准备 | 已验证[大厅](actual/wx-wait.jpg)、[入座](actual/wx-room.jpg)、准备和三模式，密码输入待验 | 已验证公开、房号、密码、错密重试、准备、退出与再战 |
| S6 分享 | 分享仅带公开定位信息，收方先确认 | 已验证模拟 onShow 到[入房确认](actual/wx-invite.jpg)，正式转发待验 | 已验证链接回流、错游戏、重复参数、锁关和密码不入链接，系统分享面板由测试截获 |
| S7 匹配 | 等待可取消，配对即倒计时 | 已验证[排队](actual/wx-queue.jpg)、取消，另由房间邀请入座 | 已验证[取消](actual/match.jpg)、重新匹配、同种子开局 |
| G1 关卡 | 亮起关卡可玩，金色落影直接落下，结算重试或继续 | 已验证[首关](actual/wx-core.jpg)、验分和返回 | 已验证 18 关、三星、下一关、试转和存档 |
| G2 任务 | 签到后按进度领取 | 已验证[签到、日常和首局](actual/wx-rewards.jpg) | 已验证首通 10、签到 30、日常 15 和首局 20，合计 75 金币 |
| G3 榜单 | 切榜，点自己的名次定位 | 已验证[原进度榜和本人名次](actual/wx-progress.jpg)、[速通](actual/wx-time.jpg)、[积分](actual/wx-board.jpg) | 已验证进度、得分、速通、胜率、经典、积分和本人定位 |
| G4 转盘 | 先查奖池，首转免费，加转先看费用 | 已验证奖池、免费转动、30 金币加转确认与[历史](actual/wx-draw.jpg) | 已验证免费转动，离线另测金币加转和[历史记录](actual/receipt.jpg) |
| G5 商品 | 详情预览、核对价格和期限，二次确认 | 已验证[商城](actual/wx-shop.jpg)、补给与主题预览，确认前不扣费，买入主题扣除 45 金币 | 已验证[18 件商品](../../../tests/orbit-catalog.mjs)两种布局预览不扣费，[付费表情](actual/pack.jpg)与主题购买 |
| G6 背包 | 点物品装备或还原，经典工具箱用补给 | 已验证背包、[装备](actual/wx-gear.jpg)及卸下主题 | 已验证三种[补给](actual/supply.jpg)每局一次，装备主题后重载生效，限时[贴纸](actual/paid-emote.jpg)可接收，过期由规则测试覆盖 |
| G7 主题和转场 | 分开改场景与颜色，点试播看动画 | 已验证[蜜桃星港](actual/wx-theme.jpg)，其他逐项待验 | 已验证[颜色](actual/sakura.jpg)、[特效](actual/effect.jpg)、三种转场，45 金币主题购买后余额 30，重载[首页](actual/gear.jpg)保持 |
| P1 对战 | 先选模式和难度，分工或换手看上方职责 | 已验证三种跨端对局，[转向](actual/wx-pair.jpg)、等待和接棒 | 已验证人机、同机、在线两人和四人 |
| P2 设置 | 单机可暂停，联机菜单不断表 | 已验证重看、[三轴示范](actual/wx-rotation.jpg)、暂存和暂停 | 已验证音效等开关、减弱动态保存、暂停恢复和联机计时 |
| P3 恢复 | 同步中禁止落子，恢复原座 | 已验证[等待重连](actual/wx-loss.jpg)后回到原房 | 已验证离线、[暂离](actual/detach.jpg)、刷新、返房、原序号与余额。交易回执丢失由[单测](../../../tests/club.test.mjs)覆盖 |
| P4 开发 | 试玩不污染正式进度 | 已验证交付包关闭开发入口，未运行微信开发变体 | 已验证[开发模式](actual/dev.jpg)临时解锁、调速、试装，退出还原 |
| P5 同步 | 双方看星轨和预告，断网停止本地推进 | 已验证延迟和临时中断后恢复，终局与 H5 一致 | 已验证操作响应丢失、抖动和重连。过期响应与换房由单测覆盖 |
| B1 隔离 | 登录提示在线身份，单机另存 | 已验证游客登录、存档和跨端对局，正式渠道身份待验 | 已验证游客续登、游戏隔离及收据重试。跨游戏越权由隔离集成验证 |
| B2 公告补偿 | 管理端选游戏、核对时限，玩家从信箱领取 | 已实现待验，核对公告和补偿空状态 | 已验证隔离环境下的[发奖](actual/bulletin-568-receipt.png)、[过期](actual/bulletin-568-expired.png)和[重进](actual/bulletin-390-return.png)，未在共享站发布公告 |
| A1 激励 | 有广告时可选完播领取，无广告保留基础玩法 | 已验证广告关闭的游客包，真实广告待验 | 已验证关闭路径，另模拟完成、取消、无库存、失败、切后台和迟到回调。真实广告待验 |

## 回归与复现

- [浏览器回归](../../../tests/browser.mjs) 通过 18 组检查，涉及手机、桌面、横屏安全区、后台恢复、广告迟到回调和旧榜单接口。测试覆盖浏览器鼠标和触屏模拟。
- [游戏测试](../../../tests) 覆盖规则、存档迁移、补给、控制映射、钱包和联机预测，共 164 项。[服务端回放](../../../../../../services/runtime-api/tests/tetracube-ranked.test.mjs) 从 18 条真实关卡配置逐一求解，经过 JSON 中转，拒绝客户端带分和越权操作。
- [游戏合集](../../../../../../apps/shell-web/scripts/standalone-game-checks.mjs)　以 `pnpm --dir apps/shell-web dev:club` 使用的 `creator-club` 模式启动 Vite，将 `/games/tetracube/` 代理到同一测试包。320×568、390×844、568×320、640×360、844×390、1280×800 分别实点首页、[设置](actual/shell-settings.png)、星图、[对战](actual/shell-landscape.png)、经典落下、暂停、恢复、人机合拍与返回目录，核对房号和关卡参数。窄横屏将「返回目录」独立放在左侧，其余尺寸用顶栏。开局隐藏导航，游戏占满窗口。
- [隔离数据库与 HTTP](../../../../../../services/runtime-api/tests/club-games.integration.test.ts) 使用独立游客，分别核对四游戏数据隔离、好友消息、回执和单人验分。[接力测试](../../../../../../services/runtime-api/tests/tetracube-room.fixture.ts)在倒计时后检验越权、正确首棒、失手交棒和过期输入。合拍迟到的确认被拒绝，新姿态仍可正常确认。另将两组游客的服务时钟放在北京时间 23:59、00:01 和 07:59、08:01，前一组两次计分，后一组只计一次，两人余额均随之变化。此处只对本游戏切换到上海日界。
- [管理端公告](../../../../../../services/management-api/tests/carrom-announcements.test.ts)、[运行端发奖](../../../../../../services/runtime-api/tests/carrom-control.test.ts) 使用测试夹具核对游戏隔离、幂等性和有效期。[启动契约](../../../../../../platforms/competition/tests/game-bootstrap.test.mjs) 覆盖隔离存储与身份校验。没有向玩家群发或修改线上配置。
- **信箱补测**　以联网 H5 原包启动 390×844 和 568×320 两个独立游客，浏览器把游戏请求送到进程内的 Fastify 测试实例，使用 `competition_test`。只对 `game_published` 的读取提供通过[公告校验](../../../../../../packages/service-kit/src/carrom-announcements.ts)的测试数据，依次切换普通长公告、过期补偿和可领补偿。停用及未来公告不显示。窄屏可翻页和返回，过期不可点。两人各点击领取 47 金币，重载后仍为 47，再点不发请求。服务端实际处理两次领取，真实钱包和回执写在隔离库。新增 11 帧、35 个热区，单独计数。
- 浏览器与模拟器的操作走真实控件。测试读快照做断言、规划触点，不提交分数、目标坐标或胜利状态。联网使用测试游客，操作会在本地测试库留下成绩和游戏金币记录。真实触摸手感、多人同网与异地环境、厂商审核和真实广告仍需单独验证。

### 工作区联检

本轮游戏、运行端及管理端专项分别通过 164、35 和 2 项，合集 Tetracube 专项 9 项、独立入口 14 项通过。游戏、服务工具包、运行端、管理端、管理网页及合集网页均通过类型检查。以下是同一工作区其余检查的结果，未修改其他游戏的断言或为它们放宽依赖限制。

- 平台及构建组合检查通过 164 / 165。[night-overwatch 构建测试](../../../../../../scripts/h5-game-services.test.mjs)仍期望 `night-input-replay-v17`，[实现](../../../../night-overwatch/assets/scripts/core/Replay.ts)使用 v18。
- 合集分享与目录评估通过 97 / 98。[分享测试](../../../../../../apps/shell-web/tests/game-sharing.test.tsx)期望 `tower-brake` 拒绝 20,001，[当前上限](../../../../../../apps/shell-web/src/game-sharing.ts)为 32,500。
- 工作区依赖扫描有 4 处跨包引用，3 处来自 `cops-robbers`，1 处来自 `skybound-odyssey`。

### 复现步骤

先按[构建说明](../../../README.md)生成两个联网测试包，将同批 H5 的 `dist` 放在本地测试网关的 `/games-test/play/tetracube/`。运行本地 Docker Desktop、SakuraFrp、配套 Runtime 和管理服务。微信工具需打开服务端口并支持命令行，`WECHAT_DEVTOOLS_CLI` 可指定本机 CLI。隔离数据库集成测试只在 `COMPETITION_TEST_DATABASE_URL` 指向单独的 `competition_test` 时启用。

在游戏根目录运行。将 `TETRACUBE_BATCH` 指向含 `builds.json` 的完整批次目录。后半段会重新生成截图、录像、上架媒体和对照数据，需要 FFmpeg、FFprobe 与 Playwright Chromium。

```powershell
$env:TETRACUBE_QA_URL='https://nas.hc2a5c9f0.nyat.app:29549/games-test/play/tetracube/'
$env:TETRACUBE_WECHAT_PATH=Join-Path $env:TETRACUBE_BATCH 'wechat-minigame/tetracube-no-ads-online'
node tests/orbit-catalog.mjs
$env:ORBIT_WECHAT_TEAMS=''
node tests/orbit-wechat.mjs
$env:ORBIT_WECHAT_TEAMS='1'
node tests/orbit-wechat.mjs
$env:ORBIT_ONLINE='pair,race,relay,club'
node tests/orbit-online.mjs

$env:TETRACUBE_QA_URL=''
node scripts/build.mjs web-mobile
node tests/browser.mjs
node tests/orbit-local.mjs
$env:ORBIT_MEDIA='guide'
node tests/orbit-media.mjs
$env:ORBIT_MEDIA='menu,challenge,race,pair,relay,poster-race,poster-pair,poster-relay'
node tests/orbit-media.mjs
$env:ORBIT_SIZES='390x844,320x568,640x360,568x320,844x390,1280x800,1280x720,720x1280,320x640'
node tests/orbit-visual.mjs
node tests/orbit-export.mjs
node tests/orbit-gallery.mjs
```

[对照生成器](../../../tests/orbit-gallery.mjs) 在写入报告前核验 H5 清单及 ZIP 摘要、微信包指纹、浏览器实录指纹、模拟器截图与上架清单。测试站和生成日志不作为正式发行凭据。
