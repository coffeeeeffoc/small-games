# 小贼哪里跑

晴港飞追 1.0.0，竖屏 Cocos 3D。沿骑楼街、居民巷和集市完成 18 份追捕委托，也可从三个街区起跑挑战无尽纪录，或和朋友进行 620 米竞速。

2026-12-24 晴港海岸改版的[设计目标](docs/design/harbor/tide/plan.md)、[运行画面与验收](docs/design/harbor/tide/validation.md)和[TapTap 资料](publishing/STATUS.md)单列。若首次连接时服务明确返回 `GAME_DISABLED` 或 `GAME_UNAVAILABLE`，首页显示本机通关纪录、同机竞速和电脑陪练，好友与信箱入口收起。普通网络故障仍可重连，本机成绩不会补报在线榜。

## 操作和目标

- 左右滑换道，上滑跳跃，下滑滑铲。设置中可打开常驻动作键。键盘支持方向键或 WASD、空格跳跃、X 或 Shift 冲刺、Esc 暂停。
- 连续越障、捡回失物为闪电充能。点按闪电可加速、吸取附近失物和冲破普通障碍，沟壑仍须起跳。追捕委托要求在目标距离内追上并满足本关的失物数量。两格或更多体力通关拿两星，满体力且用不到九成路程拿三星。
- 无尽模式保留三份出发街区纪录。竞速可选三档电脑、同机交棒、随机匹配、公开房或口令房。双方都操作且至少一人成功越障才算有效。胜 3 分、平 1 分、负 0 分，同一对手每天只计首场有效对局，北京时间零点刷新。在线比赛不能暂停。
- 商店提供五款额外街景、四套跑服和主题色、冲刺特效、音效、表情、头像、徽章、转场。装扮不加属性，试跑不计成绩。失物用于本局得分，委托首通、签到、任务、转盘、公告补偿进入钱包。
- 本机和在线档案分开。Web 使用 IndexedDB，微信使用宿主存储，保留既有 `chase-thief.progress.v2` 的读取及 v1 历史迁移。离线游玩不会补报在线榜。在线交易与待核验记录按游戏、服务地址和玩家隔离。

## 运行与验证

仓库工具链使用 Node 24.21.0、pnpm 12.6.0。以下命令在仓库根执行。

```sh
pnpm --filter @coffeeeeffoc/chase-thief dev
pnpm --filter @coffeeeeffoc/chase-thief build
pnpm --filter @coffeeeeffoc/chase-thief test
pnpm --filter @coffeeeeffoc/chase-thief test:browser
```

独立 Web 入口为 `http://127.0.0.1:4417/`，大厅路由为 `#/games/chase-thief`。Web 包加载固定版本的官方 Cocos Engine 3.8.8，本地引擎校验失败时可在游戏目录用 `node scripts/build-cocos-engine.mjs --rebuild` 重新构建。源 Web 与 Creator 微信入口共享玩法、人物、HUD 和素材。开发面板仅通过规定的开发入口启用，`?dev=0` 关闭，`__chase.snapshot()` 提供只读诊断。

想先在电脑上联机试玩，可以启动 Docker Desktop，在仓库根执行 `pnpm --filter @coffeeeeffoc/chase-thief preview:duel`。命令会编译运行服务、管理服务和游戏，启动仅本机可访问的两个地址。分别在两个窗口打开，第一人点「好友 → 在线 → 邀请竞速」，另一人从「信箱 → 约战」接受，双方点「准备」。两个地址的身份与存档独立，共用一个临时数据库，信箱有测试公告和金币。按 Ctrl+C 关闭并清理，不使用现有共享数据库。

自动验证时，先编译 service-kit、management-api 和 runtime-api，启动 Docker Desktop，在 Web 构建完成后执行 `pnpm --filter @coffeeeeffoc/chase-thief test:harbor`。两名访客使用临时 PostgreSQL、实际 Management 与 Runtime，覆盖公告补偿、交易、排行榜、好友及联机竞速。测试结束清理独立数据库。设置 `CHASE_FULL_DUEL=1` 还会进行双客户端完整冲线再战，核对每日去重计分和双方距离。联机规则版本 `harbor-1`，客户端与服务端共用 `assets/scripts/core/`，物理步长为 1/60 秒。运行服务须应用 `028-chase-thief-club.sql`，启用策略的环境还要应用 `008-chase-thief-control.sql` 并在后管发布本游戏的启用状态和允许来源。详见[本地演练](../../../docs/operations/local-game-rehearsal.md)。

## 微信小游戏和 TapTap H5

```powershell
$env:SMALL_GAMES_BUILD_PROFILE = 'chase-thief'
pnpm build:games --dry-run
pnpm build:games
```

根配置为联网测试包，默认测试服可用 `CHASE_THIEF_API_URL` 覆盖。微信使用 Creator 3.8.8，单独暂存工程可执行 `pnpm --filter @coffeeeeffoc/chase-thief prepare:creator`。导入 `outputs/platform-packages/wechat-minigame/game/`，TapTap H5 交付 `outputs/platform-packages/taptap-h5/game.zip`，入口 `dist/index.html`。未指定 `CHASE_THIEF_WECHAT_APP_ID` 时为游客预览，只有游客开发或测试包连接默认本地隧道时关闭工具域名校验。正式包须另行配置应用身份、合法域名及服务。

激励广告按渠道在构建时由 `CHASE_THIEF_WECHAT_AD_UNIT_ID` 和 `CHASE_THIEF_TAPTAP_H5_AD_UNIT_ID` 注入，留空关闭。仅在非试玩无尽局的暂停页显示，每局至多一次。公共奖励端口回报 `completed` 后给予五秒普通碰撞保护，继续后开始计时，辅助局不计纪录。取消、失败、离开和重开均不发奖。正式使用前按[激励广告指南](../../../docs/operations/taptap-rewarded-ads.md)核对应用和广告位。

[设计方案](docs/design/harbor/plan.md) · [交互总图](docs/design/harbor/atlas.html) · [素材来源](assets/ASSETS.md) · [验证记录](docs/design/harbor/validation.md) · [上架资料](publishing/STATUS.md)
