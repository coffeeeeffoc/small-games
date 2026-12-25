# 从一款游戏接到公共服务

[标配清单](README.md) · [验收表](checklist.md) · [多游戏服务架构](../architecture/game-services.md#多游戏社区和对局)

以围捕小队的 `cops-robbers` 为可运行样例。下文的 `<game>` 换成新游戏在仓库中的稳定 ID。先让一局在本机成立，再走通登录、两人同房、结算、一次补偿和两端出包。新增游戏同时遵循[独立游戏接入](../standalone-games.md)。

## 先定身份与边界

| 键                    | 用途                                                                             | 核对方式                                                                                                                         |
| --------------------- | -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `game`                | 业务隔离键。客户端配置、会话授权、Runtime 路由、规则、数据库、后管与构建名单对齐 | 服务端核对令牌范围、目标游戏、对象归属和操作权限。查询、写入、缓存、唯一约束、排行榜及投影均带相应游戏范围。未注册游戏拒绝接入。 |
| 平台、AppID、服务地址 | 渠道登录和本地会话命名空间，与游戏 ID 一起使用                                   | 不用广告位、显示名或平台名替代游戏 ID。切账号、换游戏、切环境不沿用旧身份。跨端同服可对战，是否同一账号取决于已验证的身份绑定。  |
| 玩家 ID、公开编号     | 前者确定资产与成绩归属，后者区分同名玩家                                         | 改昵称后能找到原好友和战绩。私信、房内表情和补偿只提供给有权接收的身份。                                                         |
| 请求号、局号、公告 ID | 分别处理网络重试、重复结算、重复领取                                             | 同一操作重试沿用请求号，新的操作使用新号。换请求号也不能重领同一笔补偿或重结一局。                                               |

**接入顺序和容易遗漏的地方**

1. **登记游戏和规则。** 检查 [CONTROL_GAME_IDS](../../packages/service-kit/src/control-config.ts)、[sharedClubGames](../../packages/service-kit/src/carrom-announcements.ts)、[Runtime 规则装载](../../services/runtime-api/src/app.ts)与[路由](../../services/runtime-api/src/competition/routes.ts)。[服务装配](../../services/runtime-api/src/competition/store.ts)只为已登记且有规则的游戏创建共享社区。补齐登录许可、规则版本与测试网关白名单。新增 ID 时处理已有控制快照的兼容性。
2. **接入对局和验分。** 回合制参考[对战规则](../../services/runtime-api/rules/cops.mjs)与[关卡回放](../../services/runtime-api/rules/club-challenges.mjs)，实时制参考[对战规则](../../services/runtime-api/rules/realtime.mjs)与[实时回放](../../services/runtime-api/rules/street-runs.mjs)。检查[排位规则入口](../../services/runtime-api/rules/ranked-games.mjs)、[通关入账](../../services/runtime-api/src/competition/ranked-store.ts)及[各榜允许的模式与关数](../../services/runtime-api/src/carrom/rankings.ts)。提交输入，由服务端确定有效局、成绩与奖励。
3. **复用社区与经济。** [客户端 Online](../../platforms/creator-club/src/Online.ts) 对接[棋社路由](../../services/runtime-api/src/carrom/routes.ts)、[社区](../../services/runtime-api/src/carrom/community.ts)和[钱包](../../services/runtime-api/src/carrom/wallet.ts)。在[商品和任务规则](../../games/local/carrom-club/src/club-wallet.mjs)明确该游戏的目录、价格、期限和任务。检查现有按游戏分支的默认值，避免误用其他游戏的商品、关数或奖励。
4. **补齐运营和持久化。** 对照[多游戏迁移 023](../../infra/migrations/023-game-clubs.sql)新增迁移，为新游戏初始化公告记录，核对已发布视图、权限和审计。维护[后管游戏选择](../../apps/admin-web/src/control-api.ts)、[公告编辑器](../../apps/admin-web/src/carrom-bulletin-editor.tsx)及[管理路由](../../services/management-api/src/admin/control-routes.ts)。已有迁移不改写，旧服务与多游戏库的升级、备份和回退遵守[服务架构](../architecture/game-services.md#多游戏社区和对局)。
5. **按玩法装配客户端。** 复用 [Creator 公共场景](../../platforms/creator-club/src/Club.ts)时，参考[围捕小队适配](../../games/local/cops-robbers/creator/)提供本游戏的 `creator/project.json`、`Game.ts`、素材和规则，检查[组装脚本](../../platforms/creator-club/stage.mjs)的 `clubGames` 与目录映射。共用服务不要求相同布局。其他客户端可复用相同接口与 Host，保留自己的游玩层。不要编辑生成的 `.scratch` 工程。

## 沿一次玩家操作查代码

以下路径相对构建注入的 API 根地址，`G` 表示 `/games/<game>`。这是三款 Creator 客户端的接入方式。克朗棋仍有 `/carrom/club`、`/carrom/rooms` 和多座桌规，夜航守望保留专用协议。新游戏不要直接把 URL 指向这两款的业务数据。

| 功能       | 调用和检查位置                                                                                                                                                                                                                                                                                            |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| S1–S4      | 登录后通过 `/me` 改名，`G/club` 读名册与消息，`G/club/presence` 更新心跳，`friends`、`messages` 处理关系和收发。见[社交页面](../../platforms/creator-club/src/Social.ts)。                                                                                                                                |
| S5–S7、P3  | `G/rooms` 创建或列表，`G/rooms/join` 加入，`G/match` 匹配，`G/rooms/<code>` 拉取当前局。按快照执行准备、操作、离开和再战。对局表情走 `G/club/rooms/<code>/emotes`。                                                                                                                                       |
| G1、G3     | [Attempt](../../platforms/creator-club/src/Attempt.ts) 记录输入。回合挑战用 `G/runs`，街区围捕沿用 `/runs/cops-robbers-realtime`。查询 `G/club/rankings` 的 `progress`、`level-score`、`level-time`、`points`、`win-rate`。                                                                               |
| G2、G4–G7  | [商城与背包](../../platforms/creator-club/src/Shop.ts)通过 `G/club/wallet` 读取和提交意图。交易期间避免重复操作，到账后刷新任务、装备、余额和中奖记录。参考克朗棋的[主题](../../games/local/carrom-club/assets/scripts/ClubTheme.ts)和[转盘](../../games/local/carrom-club/assets/scripts/ClubWheel.ts)。 |
| P1、P2、P4 | [主页](../../platforms/creator-club/src/Home.ts)、[功能页](../../platforms/creator-club/src/Pages.ts)、[Host](../../platforms/creator-club/src/Host.ts) 与[开发会话](../../platforms/dev-tools/session.mjs)。H5 使用 IndexedDB，微信走原生存储。保留旧档，切前后台清理触摸与监听。                        |

**分享与恢复示例。** 房主从好友名片建房，邀请只带 `game=cops-robbers&room=ABCDEF123456`。微信处理分享参数、冷启动和 `onShow`，H5 生成当前游戏可访问的链接，用系统分享或复制链接。清除调试参数、口令和凭证。接收端校验游戏、重复参数及房号，不直接顶掉进行中的对局。密码由接收者另输。掉线先恢复会话，再按原房号拉取座位与最新局面，重放未确认的交易前先对账。房间已终止则清理续局入口并说明原因。

**B2 公告与补偿示例。** 依照[配置中心](../admin-console/control-center.md#克朗棋与三款-creator-游戏的公告和补偿)选定游戏，保存带金币补偿的草稿，确认玩家不可见，再发布并在信箱领取。新三款管理入口为 `/api/control/game-announcements/<game>`。Runtime 从已发布投影复核有效期和金额，锁定钱包后以 `bulletin:<公告ID>` 记领，并用 `runtime.carrom_wallet_receipts` 保存分游戏、玩家、请求的回执。重进信箱可见已领取，改金额再发布不会追加，补发新建公告。核对发布审计、玩家领取标记和交易结果，不能把发布日志当作逐人领取明细。按登录区间或指定玩家投递多种附件可参考[夜航运营](../admin-console/control-center.md#夜航公告补偿与游戏版本)，这部分需另做适配。

## 对局失活和重连

- 在线单人局按服务器确认的最近一批有效操作计时，无操作时从创建时间算起。连续 5 分钟没有进展即失效，重启服务也不能延长。大厅在线、查榜、读存档、无效输入、重复序号不续期。玩家回到已失效的局时提示重新挑战，保留已结算结果及本机进度。
- 连续模拟在形成一批完整输入后就上传，回合制按落子、答题等操作上传。未收到确认时沿用原序号与相同内容重试，按服务器已确认序号补交。禁止把后台定时器、空帧心跳或其他游戏的活动当成本局进度。
- 房间由本房有效席位的请求和已有规则允许的心跳维持。先检查超时，再允许加入、恢复、续租或再战。大厅列表及旧链接不续期。保留更短的快速匹配、回合判负、断线托管和自然结算期限。失活时钟与 HUD 的实际比赛倒计时分开。
- 验收覆盖 299999 和 300000 毫秒边界、同一局持续游玩超过 5 分钟、断网、切后台、旧版本存档、重启、并发回收、重复结算与资产防重。已离线完成的回放补交和结算回执不占用可恢复席位。参考[回收策略](../operations/ranked-run-retention.md)和[数据库回归](../../services/runtime-api/tests/inactivity.integration.test.ts)。

## 混合匹配和限时回合

[规则端口](../../services/runtime-api/src/competition/types.ts)提供可选的 `pickMatchMode` 和 `turnClock`。混合队列由服务端抽取模式与变体，只在首次配对时决定并保存。定向房间用房主选择的合法规则，重试、刷新和断线恢复读取原值。客户端显示的名称、局内示例和服务端允许的操作使用同一规则目录，明确不对称角色和第三方的分配方式。

- 在房间锁内先检查旧截止时间，再接纳心跳或走子。开局亮相、教学、思考、掉线提示和恢复窗口分别配置。只有完整换手才更新思考截止时间。强制连跳、取子和同步暗选要说明是否共享本手时间。同步暗选在全部提交前隐藏他人的值，连重发回执也要按座位过滤。
- [对局时钟](../../services/runtime-api/src/competition/turn-clock.ts)给出下次需要检查的时刻。请求和无人操作的后台清理都能触发同一结算。客户端按服务器时间计算倒计时，掉线只提示和重试，不能自行判胜或发奖。再来一局先清理旧房的输入和延迟响应。用[双浏览器](../../games/local/courtyard-chess/tests/community.mjs)分别让行动方、等待方断网，检查另一方能否继续操作。核对[两端的时钟和掉线提示](../../games/local/courtyard-chess/docs/design/qa/README.md#掉线和重连时钟)，覆盖思考时间先到和重连期限先到两种情况。
- 本地联调用独立的测试配置和实际 HTTPS 入口检查身份、排队、邀请、恢复、超时和补偿。仅向公网转发游戏静态资源及允许的玩家接口，管理服务保留本地访问边界。对已有游戏保留原有的时钟和匹配方式。

## 构建与广告

把每款游戏的公开配置集中在根 [game-build.local.mjs](../../game-build.local.mjs)。新游戏参照 `clubChannels`、`clubProfile` 和 `profiles`，逐游戏、逐渠道登记目标、包类型、服务地址、联网开关、公开 AppID、广告位与输出。同步核对[打包器的实际支持名单](../../scripts/build-games.mjs)、[H5 广告注入](../../scripts/h5-ad-config.mjs)、[Creator 构建](../../platforms/creator-club/build.mjs)和[增量消费者](../../scripts/creator-club-scope.mjs)。仅在配置中多写一个 ID 不会自动生成宿主适配。登录密钥和后台凭证留在服务端。

| 目标                          | 接线与验收                                                                                                                                             |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 微信小游戏 `wechat-minigame`  | 以小游戏工程导入。通过微信 Host 和 Creator 广告桥接入。默认 `wechatAd` 留空，保留播放及奖励回调。正式 AppID 的请求域名、资源、真机与实际视频单独验证。 |
| TapTap H5 `taptap-h5`         | 使用本应用 H5 广告位 `tapAd` 与 H5 适配层。检查 ZIP 内入口、登录、分享回流和真实宿主回调。                                                             |
| TapTap 原生 `taptap-minigame` | 独立核对目标支持、官方插件、原生应用和原生广告位。三款 Creator 示例用 `CLUB_GAMES_TAPTAP_NATIVE=1` 启用。H5 验收不能替代原生。                         |

需求明确增加 B 站等渠道时，先核对目标形态与实际打包支持，再复用玩法规则、内容及素材，通过渠道适配层处理身份、存储、分享和广告。按目标分别产出制品，实际检查冷启动、触屏与安全区、核心玩法和已接入的宿主能力。引擎选型沿用[通用开发规范](../game-development.md#产品方案cocos-与真实玩法)。

新模板用 `targets[].ads = 'configured'` 逐游戏、逐渠道判断广告位。微信正式 AppID 填入 `wechatApp`、本应用广告位填入 `wechatAd` 后重新构建即可启用已接通的链路，无需更改玩法。旧配置如克朗棋和夜航微信使用显式广告开关，须同时核对 `ads`。按[统一构建指南](../operations/game-builds.md)检查 `effectiveAdsEnabled` 和实际包内容。

A1 的参考调用在 [Club.reward](../../platforms/creator-club/src/Club.ts)。主动确认 → 锁定本局和奖励资格 → `SmallGamesRewardAds.offer` 请求播放 → 等待 SDK 完成和回前台 → 核对局面、页面、生命周期 → 兑现一次并恢复输入。仅 `completed` 可兑现，`dismissed`、`unavailable`、`failed`、缺完成标志、迟到及重复回调不发奖。具体播放和时序按[激励广告指南](../operations/taptap-rewarded-ads.md)验证。模拟 SDK 和配置预检都不能证明真实投放。

## 本地联调与出包

1. 启动 Docker Desktop，给引擎留出数分钟就绪时间。核对数据库、Runtime、预览网关和所需 Management 版本。已有服务可用时直接复用。首次迁移或升级先备份，再按[本地服务说明](../../platforms/creator-club/README.md#本地联机)执行对应步骤，保留已有卷。
2. 用已有 SakuraFrp HTTPS 隧道转到本机 `127.0.0.1:43003`。按所选配置的 `apiUrls.test` 核对实际路径，三款为 `/games-test/api/competition/v1`，克朗棋为 `/carrom-test/api/competition/v1`，夜航参考[独立联调说明](../operations/night-overwatch-local-selftest.md)。检查[网关名单](../../infra/docker/carrom-preview.conf)，管理端只走本机。
3. 在仓库根目录的新 PowerShell 会话里选择示例。先核对计划中的游戏、目标、`buildType`、`devMode`、`backend`、`apiUrl` 和广告开关，确认后执行构建。

```powershell
$env:SMALL_GAMES_BUILD_PROFILE = 'cops-robbers'
pnpm build:games --dry-run
pnpm build:games --target wechat-minigame --build-type test --dry-run
pnpm build:games
```

4. 从独立测试路径 `/games-test/play/<game>/`、聚合站 `pnpm --dir apps/shell-web dev:club`、微信开发者工具和 TapTap 目标宿主分别验证。检查聚合站实际端口和跨域，至少用两份独立会话走通登录、资产读取、约战和结算。抓取实际请求的游戏和地址，避免误连生产。管理端可用 `pnpm --dir apps/admin-web dev:club`。
5. 按[开发模式约定](../game-dev-mode.md)检查开发包、普通测试包和正式包。正式联网包改用正式 API。记录 `builds.json` 与制品身份。根配置控制客户端构建及连接目标，后端部署、平台上传、审核与上线分别记录结果。

## 可复用的验证入口

- [跨游戏集成测试](../../services/runtime-api/tests/club-games.integration.test.ts)覆盖范围、房间、好友、钱包和成绩。[管理端测试](../../services/management-api/tests/carrom-announcements.test.ts)检查公告路由和权限。
- [Creator 测试目录](../../platforms/creator-club/tests/)中的 `links`、`duel`、`disconnect`、`social`、`wallet`、`host`、`safe-area`、`shell` 和 `wechat` 可按功能选用。先看[准备条件与命令](../../platforms/creator-club/README.md#增量验证)，为新游戏增加对应消费者和真实断言。
- 提交和推送按[增量发布验证](../operations/incremental-publication.md)选择受影响范围，交付另核对[上架资料](../game-publishing.md)。
