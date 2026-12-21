# 打破笼子接住人 · 云港救援队

一艘艇要接两个落点。先把光球弹向吊笼，再赶到降落伞下接人。全员归队才算过关，光球掉海里还能再发，队员漏接就要重来。

[设计与操作](docs/design/sky/README.md) · [可交互分镜](docs/design/sky/atlas.html) · [15 页对照](docs/design/sky/review.html) · [验收记录](docs/design/sky/validation.md) · [上架素材](publishing/STATUS.md)

## 第一局

1. 在首页点“出发”，或通过地图选已经解锁的航线。发射前点场地调整方向，按右下角三角发球。用下方滑杆横移，球落在艇的两端会斜向弹回。
2. 看伞下的落点标记。正中接人多得 200 分，两次连救可展翼。蓄满能量后点闪电或上划，雷翼把球召回艇头，向高亮吊笼冲刺。钢板仍会把球弹开。
3. 每关六人，至少剩两球和至少三次正中各加一颗星。30 关逐步引入多球、装甲、侧风、钥匙、脉冲、工程师和医疗员。无尽模式跨波累计人数。
4. 桌面可用鼠标，方向键或 A / D 横移，Q / E 瞄准，空格发射或释放雷翼，Esc 暂停或返回。设置可独立控制音乐、音效、振动、动态效果、灵敏度和引导，也可随时重读救援手册。

## 成长和竞速

- 9 个场景中有 3 个随进度开放。机库提供外观、音效、特效、转场等 22 件金币商品。场景可进局试驾，购买需确认。背包装备只改表现。
- 签到、首通、每日、每周和累计任务提供金币。转盘列出奖池、概率及个人记录。每天首次免费，之后每次 30 金币，最多再转 3 次。按北京时间换日。
- 云海竞速有三档人机、同机接力、快配和好友房。双方在同一航线比 60 秒，按总分、救援人数、正中次数比较。联机开菜单仍然计时。服务器按输入回放核分，同一对手每天仅首场有效竞速计分。
- 联机版提供进度、单关分数、速通、积分、胜率、无尽六个榜单。通过在线名单、名片或编号寻找玩家，支持加友、私信、公开招募、房号和口令房。信箱接收邀请、公告和限期补偿。
- 普通关耗尽球且仍能救回所有队员时，可完整观看一次激励视频补一球，该局退出排名。返回后可以先移艇，发球后降落伞再继续下降。队员已低于甲板时不再提供视频。未配置、取消或播放失败不发奖。始终可免费重试。无尽和竞速不提供补球。

## 开发与验证

在仓库根目录运行。独立开发端口默认 4451，Shell 构建入口为 `/games/cage-rescue/index.html`。

```powershell
pnpm --dir games/local/cage-rescue dev
pnpm --dir games/local/cage-rescue test
pnpm --dir games/local/cage-rescue build
pnpm --dir games/local/cage-rescue test:browser
node games/local/cage-rescue/tools/verify-media.mjs
```

- 游戏沿用 Canvas 2D、共享规则和 120 Hz 逻辑步长。`src/app.mjs` 管页面栈、触控和对局，`src/paint.mjs`、`pages.mjs`、`render.mjs` 管绘制，`src/core.mjs` 和 `src/race.mjs` 管规则与房间。Web 和微信原生小游戏共用场景和交互。音频生成器见 `tools/score.mjs`。
- 浏览器首选 IndexedDB，微信使用小游戏存储，旧本机 `cage-rescue:host:progress` 可迁入。账号和本机进度分开，联机资产由服务端核准。Web 支持 `?dev=1` 和 `?dev=0`，试玩不结算。
- 如果网关明确返回旧版 `rescue-ranked-v2`，且不支持双人和钱包，使用同一档案的关卡进度，只在本机结算任务、商店和转盘。旧服务下不提交新版成绩，不动账号钱包和待确认订单。服务升级后重新进入，恢复账号资产，本机奖励不合并。普通断网、维护和未知版本不会开启此钱包。
- 仅本机静态服务没有 Runtime。Web 可在构建或启动前注入 `COMPETITION_PUBLIC_API_URL`。`tests/operations-browser.mjs` 需要先构建游戏和 Runtime，并有本地 Docker 运行临时 PostgreSQL。`tests/cloud-browser.mjs` 仅在隔离的测试环境验证双账号和重连，使用 `RESCUE_PLAY_URL` 指定试玩入口。联机启用前要在对应环境部署匹配的服务、后管与迁移 `027-cage-rescue-club.sql`。

## 双端测试包

```powershell
$env:SMALL_GAMES_BUILD_PROFILE = 'cage-rescue'
pnpm build:games
```

- 微信开发者工具导入 `outputs/platform-packages/wechat-minigame/game/`。未提供 `CAGE_RESCUE_WECHAT_APP_ID` 时构建游客测试项目。本机开发者工具可用 `tests/wechat.mjs` 验证测试包副本。
- 构建默认关闭广告的微信游客包后，可在仓库根目录运行 `node games/local/cage-rescue/tests/wechat.mjs --rewards`。仅在临时副本中替换公开广告配置和微信视频接口，验证原包的广告策略、取消、失败、重复回调、移艇和恢复发球，不请求真实广告。
- TapTap H5 取 `outputs/platform-packages/taptap-h5/game.zip`，入口 `dist/index.html`。两个渠道的测试配置默认接本地 HTTPS 联机网关，`CAGE_RESCUE_API_URL` 覆盖测试地址，`CAGE_RESCUE_OFFLINE=1` 关闭服务。
- 构建时分别读取 `CAGE_RESCUE_WECHAT_AD_UNIT_ID`、`CAGE_RESCUE_TAPTAP_H5_AD_UNIT_ID`。留空即关闭对应广告。正式环境应另行指定生产构建、`CAGE_RESCUE_PRODUCTION_API_URL`、经核对的应用及广告位，并验证平台域名与真机播放。详见[构建规范](../../../docs/operations/game-builds.md)。
