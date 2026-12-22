# 近月小游戏本地联机演练

范围按北京时间 2026-11-18 至 2026-12-19 的 `dev` 提交和子模块版本确定。包含期间新增的我的果园，以及仅涉及专项测试或共用构建的打破笼子接住人、小贼哪里跑和浪湾卡丁车。12 款游戏在同一个[本机试玩维护页](http://127.0.0.1:5182/games?local)操作。玩家打开 Sakura 隧道下的 `/games-test/` 选择游戏。

## 部署和构建

启动 Docker Desktop 和 Sakura Frp。现有 HTTPS 隧道指向 `127.0.0.1:43003`。首次部署先按[夜航本地联调说明](night-overwatch-local-selftest.md)创建独立栈并配置本机 OAuth，准备下表中的 Web 制品。共享测试 PostgreSQL 保留原数据卷。已有库升级前用 `pg_dump -Fc` 备份，并用 `pg_restore -l` 检查归档可读。以下命令从仓库根目录运行。

```powershell
pnpm --dir games/local/carrom-club backend:rebuild --admin
pnpm --dir apps/admin-web build
node infra/admin-console/local-games/start.mjs
```

启动器带起 Runtime、Management、Kart 和静态预览。Management 和[管理前端](http://127.0.0.1:5182/login)只向本机开放。沿用 [GitHub OAuth 本地配置](night-overwatch-local-selftest.md)。常规重启可用 `node scripts/carrom-local-backend.mjs --admin`，后端源码更新时再重建。

后管和试玩服务使用独立的 Docker Compose 项目 `small-games-admin-local`、`small-games-rehearsal`。关闭终端后仍然运行，Docker 重启时自动恢复，手动停止的容器除外。后管镜像只复制前端构建产物和三个服务脚本。更新后管时重新运行上面最后两条命令。健康检查要求登录页返回 200，未登录的 `/api/session` 返回 401。端口 5182 与 Vite 开发服务互斥，切回开发时先运行 `docker compose -f infra/admin-console/compose.local.yaml stop`。

已有栈可用 `node infra/admin-console/local-games/start.mjs --all` 唤起夜航、共享后端、试玩服务及共享后管。启动器复用现有制品，先跑 `maintenance.test.mjs`，再按标记更新本机夜航网关，检查 nginx 配置、各款入口和管理接口隔离。网关配置或本地检查失败会还原改动。仅验收用 `--check`，只移除本工具追加的网关规则用 `--rollback`，该操作会撤掉大厅、好友邀请和试玩限制，保留原游戏入口及数据库。切换隧道需同时检查环境变量 `PUBLIC_ORIGIN`、游戏构建地址、后端允许来源和测试策略。

| 游戏           | 测试包或 Web 构建                    | Sakura 页面路径                           | 上架资料                                                                 |
| -------------- | ------------------------------------ | ----------------------------------------- | ------------------------------------------------------------------------ |
| 无界滑行       | `skybound-odyssey` H5                | `/games-test/play/skybound-odyssey/`      | [八类目录](../../games/local/skybound-odyssey/publishing/STATUS.md)      |
| 围捕小队       | `club-games` H5                      | `/games-test/play/cops-robbers/`          | [八类目录](../../games/local/cops-robbers/publishing/STATUS.md)          |
| 别跑！街区围捕 | `club-games` H5                      | `/games-test/play/cops-robbers-realtime/` | [八类目录](../../games/local/cops-robbers-realtime/publishing/STATUS.md) |
| 象五子棋       | `club-games` H5                      | `/games-test/play/xiangqi-five/`          | [八类目录](../../games/submodules/xiangqi-five/publishing/STATUS.md)     |
| 空间俄罗斯方块 | `tetracube` H5                       | `/games-test/play/tetracube/`             | [八类目录](../../games/local/tetracube/publishing/STATUS.md)             |
| 克朗棋         | `carrom-club` H5                     | `/carrom-test/play/`                      | [八类目录](../../games/local/carrom-club/publishing/STATUS.md)           |
| 穿云落星       | 独立 Creator Web                     | `/games-test/play/tower-brake/`           | [八类目录](../../games/local/tower-brake/publishing/STATUS.md)           |
| 夜航守望       | 独立 Creator Web                     | `/games-test/play/night-overwatch/`       | [八类目录](../../games/local/night-overwatch/publishing/STATUS.md)       |
| 打破笼子接住人 | 独立 Web，匿名身份、回放验分、排行榜 | `/games-test/play/cage-rescue/`           | [基础资料及状态](../../games/local/cage-rescue/publishing/STATUS.md)     |
| 浪湾卡丁车     | 独立 Creator Web，使用 `/kart` WSS   | `/games-test/play/carding-car/`           | 需要归档当前版本的八类资料                                               |
| 小贼哪里跑     | 晴港追捕、在线竞速与好友距离挑战     | `/games-test/play/chase-thief/`           | [八类目录](../../games/local/chase-thief/publishing/STATUS.md)           |
| 我的果园       | 独立 Web，在线邀请与果园快照         | `/games-test/play/my-orchard/`            | [八类目录](../../games/local/my-orchard/publishing/STATUS.md)            |

H5 预设通过 `SMALL_GAMES_BUILD_PROFILE` 选择，运行 `pnpm build:games --target taptap-h5 --build-type test`。无界滑行使用 `pnpm --dir games/local/skybound-odyssey preview:club <批次目录>`。围捕两款与象五子棋在联网 Web 构建时同步预览。替换其他测试目录时核对 ZIP 和文件 SHA-256，只复制 Web 运行文件，最后替换入口。克朗棋的挂载点为游戏目录内的 `dist`，其余游戏各有 `.scratch/carrom-selftest/play/<game-id>` 挂载点。

独立 Web 使用相应游戏的 `build` 命令。`COMPETITION_PUBLIC_API_URL` 设为当前隧道下的 `/games-test/api/competition/v1`，夜航使用独立测试库的 `/api/competition/v1`。卡丁车在实际 Creator 构建时设置 `KART_SERVER_URL` 为同一隧道的 `wss://…/kart`。需要应用新地址时使用真实构建，避免沿用包含旧地址的预构建文件。部署时核对页面、构建配置、访客会话及各游戏业务请求。[统一构建指南](game-builds.md)

### 童年石子棋的联网演练

在原有清单上新增 [童年石子棋](../../games/local/courtyard-chess/README.md)。按[构建说明](game-builds.md)生成两个测试包。将联网 H5 的 `dist/` 内容放到 `.scratch/carrom-selftest/play/courtyard-chess/`，对应 `/games-test/play/courtyard-chess/`。保留原有数据库和已发布策略，应用本游戏的公告迁移和控制目录迁移。策略初始关闭，限本地用管理服务只开启该游戏并重新检查允许来源。

用两个独立访客先后匹配。核对等待、双方亮相、规则与阵营、入局教学和右上角小书。走一手后让当前走子方断网约 6 秒，双方都应看到掉线提示，联网后棋局不变。再次断开，超过本手时限或 32 秒保留期后不得再落子。检查双方结果及继续匹配。约战还需核对私信、密码房和分享链接不带口令。微信游客测试工程可用 `node platforms/creator-club/tests/wechat.mjs courtyard-chess` 在临时副本验证。

### 小贼哪里跑的联网演练

选择 `SMALL_GAMES_BUILD_PROFILE=chase-thief`，不设 `CHASE_THIEF_OFFLINE`，核对 `build.json` 中的 `serviceEnabled`、`apiUrl` 与本次隧道一致。需要改地址时用 `CHASE_THIEF_API_URL` 重建。将 TapTap H5 ZIP 中 `dist/` 的**内容**放在上述游戏的挂载点。单独的 Web 开发构建默认使用本机档案。

共享数据库需要运行库迁移 `028-chase-thief-club.sql`，启用了控制策略的环境还需后管迁移 `008-chase-thief-control.sql`。初始策略为关闭。通过后管核对游戏状态与允许来源，按测试环境授权发布后再验。用两部设备以不同访客进入游戏。第一人在「好友」的在线列表或好友列表中打开对方名片并发起约战，第二人从信箱中的邀请加入。同样可从「竞速」进入公开房或随机匹配。两边都操作并成功越障，核对双方抵达时间、积分及再战。可在隔离环境向测试身份发放一条限时补偿，刷新后核对只能领取一次。看到本机成绩或大厅旧的距离挑战均不能证明在线竞速已连通。

## 本地管理控制

在同一浏览器打开[试玩维护](http://127.0.0.1:5182/games?local)，用共享后管账号登录。外部浏览器和内联浏览器各自持有会话。若登录后回到欢迎页，点「试玩维护」。列表来自[统一登记表](../../infra/admin-console/local-games/catalog.mjs)。`control.read` 可查每款的入口、制品指纹、服务探活、打开次数和最近 20 次变更。次数按允许的入口 GET 累计，包含重复打开。入口指纹只涵盖入口页和存在的配置、清单等文件。服务探活不代表各渠道均已放行。

有 `control.publish` 权限可点「维护设置」单独暂停或恢复试玩、发布或清空大厅公告。应用时校验当前登录、来源、CSRF 和该游戏的修订号。操作人和历史记录只对后管可见。状态、计数及邀请存放在独立 SQLite 数据卷中，重建容器时保留。管理端口 43005 不映射到宿主机或隧道。维护拦截该游戏入口、创建和加入房间、匹配、新开单局或卡丁车新连接，保留已有连接和结算，卡丁车断线重连需等重新开放。已打开的单机客户端仍可本地游玩。此层不改变正式 Runtime 策略、玩家资产或版本登记。

小贼哪里跑的「竞速」提供好友房、在线约战和随机匹配，使用共享 Runtime。原有无尽距离挑战与我的果园串门仍可从大厅异步邀请。先在同一设备同一浏览器通过大厅进入游戏，采摘保存一次或结束一场无尽追逐。返回大厅，点「邀请串门」或「发起挑战」并复制链接。仅在主动点击后上传果园外观快照或街区与距离，邀请 24 小时有效。访客试摘不改好友存档，距离由好友在同街区完成后返回链接对比，不计公开排名。维护时暂停签发和读取邀请。

### 接入另一款游戏

1. 在登记表填写稳定 ID、中文名、玩法和服务类型。共享 Runtime 使用默认类型，现有独立服务按其真实健康地址接入。普通 Web 入口约定为 `/games-test/play/<id>/`。构建时只把可公开的 Web 文件放入该游戏的挂载目录。
2. 共享服务在 [previewGames](../../scripts/club-preview.mjs) 登记制品挂载，在 [预览网关](../../infra/docker/carrom-preview.conf) 逐项开放实际用到的玩家 API。新协议同时补充 `admission` 和 `gateway.mjs` 的入口匹配，保留已有对局的退出和结算。带邀请的独立游戏需显式定义可分享字段、校验和消费方式。
3. 运行 `node --test infra/admin-console/local-games/maintenance.test.mjs` 和上面的部署命令。用两个独立访客实测业务链路，在后管短时关闭一款，检查对应入口和新局返回 503、其他入口仍可访问，恢复并查审计。最后运行 `node infra/admin-console/local-games/start.mjs --check`。

### 原有后端策略和版本管理

共享库的首次控制发布需要通过 GitHub OAuth 绑定该库管理员。在「公共配置」保存并发布实际测试来源，包括当前 Sakura HTTPS origin 和仍在使用的本机或渠道 origin。在「游戏状态」发布所需启用策略，无界滑行和空间俄罗斯方块在空库默认关闭。完成两个发布后再运行 `node scripts/carrom-local-backend.mjs --admin`。启动器检测到已发布配置时给 Runtime 和 Kart 启用策略执行。Kart 的 WSS 接入来源仍由本地 Compose 配置维护。

在本地验证一个临时测试游戏的准入变更和恢复，通过后管审计和新开局请求核对相同发布版次。存量对局、排行榜和公告补偿分开检查。正式发布需要对应环境的域名、角色和策略确认。[配置中心说明](../admin-console/control-center.md)

夜航有自己的数据库、Management 和发布记录。两套后管使用同一个 OAuth 回调地址，容器按目标网络隔离登录会话和授权流程的 Cookie。切换会影响本机所有后管标签页，先保存草稿，切换后刷新页面并核对发布记录。每套后管首次访问都需单独登录。让普通浏览器通过 Sakura 打开夜航联网包时，需在夜航的「公共配置」中加入隧道 HTTPS origin 并保留 TapTap 已用来源。[夜航本地联调说明](night-overwatch-local-selftest.md)

```powershell
# 切换到夜航
$env:ADMIN_STACK = 'night-overwatch-taptap-test'
docker compose -f infra/admin-console/compose.local.yaml up -d --force-recreate --wait

# 切回共享后管
Remove-Item Env:ADMIN_STACK
docker compose -f infra/admin-console/compose.local.yaml up -d --force-recreate --wait
```

## 渠道准备

按表中每款的上架状态核查八类资料。克朗棋的 12 张归档截图需按渠道数量要求选择，优先使用回拉瞄准、传统棋桌、两极引力、冰封棋阵、无尽模式和练习球路。核对选中的宣传片和实录开头是否出现核心操作。素材准备之后由发行主体核对权属、隐私政策、合法域名、平台登录、广告位和实体设备。Git 中只提交源码、可公开的素材和复现说明。测试数据库、会话、备份、批次制品、私有配置和包含测试身份的原始记录保存在本机。[上架资料规范](../game-publishing.md)
