# 空间俄罗斯方块 · Tetracube 3.0

Cocos Creator 3.8.8。沿用 `tetracube` 游戏 ID、旧经典存档和 18 关挑战。星环版增加了三种多人玩法、社交、奖励和主题装扮。

[实录与玩法](docs/design/orbit/atlas.html#live-0) · [交互总图](docs/design/orbit/atlas.html) · [实测与玩法细节](docs/design/orbit/verification.md) · [上架资料](publishing/STATUS.md) · [通用功能清单](../../../docs/game-baseline/README.md)

## 玩一局

- **挑战**　选亮起的关卡，填满一整层。拖动移块，点眼睛后拖动绕舱，双指可缩放和平移。三枚立方体箭头键绕不同面转 90°，双箭头切换方向。对齐时薄荷色落影变金，点「落下」。点首页问号，在图解第二页实际试转。
- **经典**　在 8×8×18 方舱中堆叠八种四连方块。三个预告、暂存、逐层查看、俯视、整舱侧翻和连消均可用。出生口堵塞后结算。左右侧翻 90° 免费，挑战关限制翻转次数。经典在首页可续玩，进入对战会保留原局。
- **方向微调**　小屏点四向键展开逐格按钮。宽屏在大图周围直接微调。相机、分层和工具箱在控制区展开。键盘用方向键或 WASD 移动，Q / E / R 旋转，Shift 反转，空格落下，C 暂存，G 颠倒，P / Esc 暂停。
- **演示和偏好**　首页、暂停菜单均可调音乐、音效、震动、移动灵敏度、动态效果、外观和操作提示。设置里的重看仅重置新手引导。

## 星环对战

倒数结束后有 90 秒。双方从相同种子得到同一串立体缺口，每次手动落下并补齐一层点亮一颗星。失手会重试同题，连续成功有连消反馈。对战不使用单机道具和广告。

| 入口 | 一局的目标 | 可选路径 |
| --- | --- | --- |
| 1v1 同题竞速 | 先到五星，超时比星数。消层蓄一次闪电，流星雨遮住对手 3.4 秒预告，主块、落影、时间和按键始终可见 | 匹配、好友房、人机、同机轮流 |
| 1+1 双人合拍 | 两人共用一舱，一人移块一人旋转。双方在 2.5 秒内就绪才落下，改动姿态会清掉确认。相差至多 0.85 秒且消层计一次合拍，每成功一题互换职责 | 好友房、人机搭档 |
| 2v2 星环接力 | 房间前两席为青队，后两席为粉队。每队一舱，每落定一块换手，失手同样换人。等待时能看局面、发贴纸 | 四人房、人机队伍 |

对战卡片下可选三档人机难度。同机为独立计时的两次同题竞速，交接时停表，双方满星后比较用时。联机打开菜单继续计时。房号为 12 位，支持仅凭房号、公开、密码房三种入口，分享链接不带密码。登录后可从「返回房间」恢复。断网时可从对局菜单暂离，联网后再尝试返回。只有当前姿态的就绪信号有效，队友挪块后需要重新确认。

## 星友、成长与公平性

- 点头像改名、看资产与个人编号，点金币进任务。好友页处理申请、私聊、发表情或约战。信箱分私信、邀请、公告和补偿。选择公开房才可向大厅发布。
- 每日签到 30 金币，完成日常可领 15，首通每关 10。还有首局、三局和十局奖励。转盘每天免费一次，其后每次 30 金币，每日上限三次，奖池列出概率。联网交易以服务端回执为准。纯离线构建有独立钱包，离线资产不会转进联网账号。
- 联网商店 18 件，包含两套皮肤、两套主题、两种主题色、消层和落地特效、音效、头像、头像装饰、转场、限期表情与三种补给。纯离线版隐藏聊天贴纸包。可试装、试听、购买、装备或卸下。
- 消层脉冲、量子换块、时间沙漏均为永久解锁。经典每局各可用一次。分别清最高占用层但不加分、换成不同且能生成的块、让自动下落在 12 秒内减半。使用记录和剩余时间随局保存。补给、颠倒、救援、恢复的旧局及开发试玩不进公平榜。
- 经典积分和通关进度使用 120 Hz 固定步长回放验分。通关榜和经典积分榜同成绩按更少有效操作比较。另有单关得分与速通、对战积分与胜率。只有双方均有有效操作且至少一人消过层的联网 1v1 才可能计分，同一对手每天仅首场有效对局计分，按北京时间零点刷新。胜、平、负分别为 3、1、0 分。合拍与接力保留局内结果。
- 激励广告按[公共端口](../../../docs/operations/taptap-rewarded-ads.md)接入。没配广告时可免费颠倒，关闭广告救援。有广告时仅原局收到完播回调才兑现，复活清除顶部四层并恢复被挡方块，最多两次。

## 运行和校验

在仓库根目录准备锁定依赖和 Creator 3.8.8，可用 `COCOS_CREATOR` 指定编辑器。以下命令每行单独执行。源码变更后需重新构建。离线开发服务使用 4178 端口，测试前先退出占用该端口的开发服务。

```powershell
pnpm --filter @coffeeeeffoc/tetracube test
pnpm --filter @coffeeeeffoc/tetracube typecheck
pnpm --filter @coffeeeeffoc/tetracube build
pnpm --filter @coffeeeeffoc/tetracube test:browser
pnpm --filter @coffeeeeffoc/tetracube test:local
pnpm --filter @coffeeeeffoc/tetracube test:visual
pnpm --filter @coffeeeeffoc/tetracube dev
```

开发构建可用 `?dev=1`，在设置中临时选关、试装、调速和查日志。返回首页恢复原局与正式进度。普通测试包禁用开发入口。预构建需通过 `scripts/artifact.mjs` 校验源码、Creator 版本和实际资源，Linux CI 可用 `TETRACUBE_PREBUILT_DIR` 指定含 `dist` 与 `cc.d.ts` 的真实构建。

```powershell
$env:SMALL_GAMES_BUILD_PROFILE='tetracube'
pnpm build:games --dry-run
pnpm build:games
```

该配置构建无广告的 TapTap H5 和微信小游戏联网测试包。微信未配正式 AppID 时只生成开发者工具游客预览包。连接本机 Docker 测试服务使用 `/games-test/api/competition/v1`，需部署共享 Runtime、管理端及迁移 024。用 `TETRACUBE_API_URL` 指定测试服务，`TETRACUBE_OFFLINE=1` 可打离线包。联网专项使用 `TETRACUBE_QA_URL` 指向隔离测试站 `/games-test/play/tetracube/`，微信专项另设 `TETRACUBE_WECHAT_PATH` 指向测试成品目录，`WECHAT_DEVTOOLS_CLI` 指向开发者工具命令行。仅使用临时游客，在隔离环境运行 `test:online` 与 `test:wechat`。

客户端入口在 [Tetracube.ts](assets/scripts/Tetracube.ts)，视图和交互按 Orbit 模块组织。判定见 [arena.js](assets/scripts/core/arena.js)，联机预测与恢复见 [match.js](assets/scripts/core/match.js)，共享规则见 [Runtime](../../../services/runtime-api/rules/tetracube.mjs)。单人旧局迁移保留 `tetracube.save.v1` 和 snapshot v1–v4 的兼容路径，原 `rescueUsed` 折算已用次数。
