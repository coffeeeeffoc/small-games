# 别跑！街区围捕

## Creator 1.1.0 渠道入口

微信小游戏、TapTap H5 和 TapTap 原生包从父仓库 `game-build.local.mjs` 构建。单款使用 `SMALL_GAMES_BUILD_PROFILE=cops-robbers-realtime`。新版名称为「别跑！街区围捕」，保留原游戏 ID、街区道路、关卡和实时运动规则。横屏左右分区下令，竖屏可用底部队员栏与道路触摸。单人支援会暂停本地画面等待视频回调，成功后立即冲刺或回溯，支援局单独记录。练习、同屏和联机对局无广告支援。联机使用公共对局大厅、密码房、邀请和随机匹配。

见[交互设计](docs/design/creator/README.md)、[操作图集](docs/design/creator/atlas.html)、[上架资料](publishing/STATUS.md)和[父仓库运行说明](../../../platforms/creator-club/README.md)。以下独立 Web 版本的支援需另点使用，保留原有静态站与 SDK 接口。

## 独立 Web 版本

手机触屏实时策略游戏：保安与小偷在道路上追逐，点角色选中、点道路下令，至少两名保安封住全部退路并持续合围才算抓获。街区挑战、自由追逐、出口竞速各 100 关，另有 3 关战术试炼和不消耗正式局数的夹击练习。

冲刺提速 20%、持续 4 秒，失败可回溯约 5 秒。前 5 个实际开始的正式对局各赠两种支援 1 次；每局每种可补领 1 次。广告完整观看后只增加次数，返回原页面后再次点击使用；取消或失败不消耗补领资格。广告关闭的构建可直接补领。辅助成绩与普通最佳分开保存，回溯不退还已用次数。暂停、切后台和练习返回保留同局，恢复须明确继续；广告关闭则恢复原游玩页面。

默认离线运行，进度与偏好存于本机；原有共享后端的好友房和纪录服务由 `backend` 配置启用。Web 首页提供开始、装扮、手册、设置及分享入口，随实际方向投影地图，不显示全屏按钮。存储不可用时仍能继续本次游戏。

父仓库通过 `game-build.local.mjs` 的 `tapServices` 配置启用首页“TapTap 小站”，提供宿主登录、手动云存档、平台排行榜和 SDK 好友房。这些能力不依赖 `backend` 开关；`backend` 控制原有共享竞赛与纪录服务，后端代码继续保留。SDK 好友房是独立休闲对局，不写单机成绩或正式积分。H5 与原生使用不同应用，云档和排行榜分别保存。普通游戏目录的 `pnpm build` 不等同于该渠道服务包。

[Tap 服务说明](../../../platforms/taptap/docs/game-services.md) · [好友房规则与验证](../../../platforms/taptap/docs/design/multiplayer-2026-10-19/README.md) · [统一构建](../../../docs/operations/game-builds.md)

## 目录

| 路径 | 职责 |
| --- | --- |
| `index.html`、`src/main.js`、`src/renderer.js`、CSS | H5 页面、输入、生命周期和 Canvas 绘制 |
| `src/engine.js`、`src/support.js` | 平台无关的道路模拟、胜负、冲刺与回溯 |
| `src/levels.js`、`challenge-finals.js`、`quick-trials.js`、`layout-variants.js` | 关卡目录及配置；`level-safety.js` 校验逃生路线 |
| `src/competition-renderer.js` | H5 联机模式的 Canvas 玩法渲染器 |
| `src/records.js`、`src/taptap-h5-ads.js`、`src/share.js` | 纪录协议、广告回调与公开分享 |
| `src/tap-save.js`、`src/tap-multiplayer.js` | 云档白名单、榜单计分与平台好友房规则适配 |
| `tests/`、`scripts/` | 规则测试、浏览器验收、构建与专项工具 |
| `docs/`、`src/assets/` | 设计、验证、营销证据与运行素材 |


## 开发与验证

依赖使用仓库根 `pnpm-lock.yaml`，从根目录安装后执行：

```sh
pnpm --filter cops-robbers-realtime dev
pnpm --filter cops-robbers-realtime test
pnpm --filter cops-robbers-realtime test:levels
pnpm --filter cops-robbers-realtime build
pnpm --filter cops-robbers-realtime test:browser
```

`test:browser` 自行启动生产产物服务，覆盖手机触屏、分享、暂停、练习恢复、异步开局取消、支援、存档、iframe 与安全区。默认截图/报告写入本游戏忽略目录 `outputs/browser/`；`OUTPUT_DIR` 可指定输出根目录，两个专项分别使用 `publishing/`、`safe-area/`，不会覆盖历史设计证据。`PLAYWRIGHT_EXECUTABLE_PATH` 可指定浏览器。小偷通关见证在 `tests/fixtures/runner-witnesses.json`，由规则测试真实复演；`test:runner-browser` 是需先启动服务的额外浏览器专项。

游戏包统一从仓库根配置 `game-build.local.mjs`，先运行 `pnpm build:games --dry-run`，再按需运行 `pnpm build:games`；H5 应用、广告位及上传包说明见[统一游戏包构建](../../../docs/operations/game-builds.md)。游戏目录 `pnpm build` 仅产生本游戏静态 `dist/`。不要手改公共副本：`dev-mode.js`/类型由根 `pnpm sync:dev-mode` 同步，`src/fullscreen.js` 仍由根 H5 全屏同步清单管理。

[文档与历史证据索引](docs/README.md) · [TapTap H5 接入](docs/deployment/taptap-h5.md)

浏览器手机尺寸模拟、SDK 夹具和打包校验不代表实体手机、真实商业广告或平台审核通过。
