# 围捕小队、街区围捕、象五子棋与童年石子棋

四款适配器共用 Cocos Creator 3.8.8 的 `Club.scene`、触摸输入、图像池、声音、生命周期、社区、背包与渠道适配。各自的 `creator/Game.ts` 负责玩法，棋盘与道路分别由 `Board.ts`、`Roads.ts` 绘制。`stage.mjs` 只取当前游戏实际引用的规则和素材，在 `.scratch/creator-club/<game>/<target>` 生成独立工程。编辑源文件后由根构建命令重新生成。旧静态 Web 仍支持已有页面与开发脚本。

| 游戏                                                               | 交互设计与实机尺寸预览                                                                                                                                                 | 素材                                                                     |
| ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| [围捕小队](../../games/local/cops-robbers/creator/)                | [海滨小镇](../../games/local/cops-robbers/docs/design/creator/README.md) · [操作图集](../../games/local/cops-robbers/docs/design/creator/atlas.html)                   | [上架清单](../../games/local/cops-robbers/publishing/STATUS.md)          |
| [别跑！街区围捕](../../games/local/cops-robbers-realtime/creator/) | [霓虹港口](../../games/local/cops-robbers-realtime/docs/design/creator/README.md) · [操作图集](../../games/local/cops-robbers-realtime/docs/design/creator/atlas.html) | [上架清单](../../games/local/cops-robbers-realtime/publishing/STATUS.md) |
| [象五子棋](../../games/submodules/xiangqi-five/creator/)           | [竹林对弈](../../games/submodules/xiangqi-five/docs/design/creator/README.md) · [操作图集](../../games/submodules/xiangqi-five/docs/design/creator/atlas.html)         | [上架清单](../../games/submodules/xiangqi-five/publishing/STATUS.md)     |
| [童年石子棋](../../games/local/courtyard-chess/creator/)           | [院落棋摊](../../games/local/courtyard-chess/docs/design/README.md) · [操作图集](../../games/local/courtyard-chess/docs/design/atlas.html)                             | [上架清单](../../games/local/courtyard-chess/publishing/STATUS.md)       |

`clubGames` 是原有三款游戏的兼容预设，`creatorClubAdapters` 包含第四款适配器。童年石子棋按[单独的构建与验收说明](../../games/local/courtyard-chess/README.md)装配。其棋盘与棋子由 `Stones.ts` 绘制，房间规则和回合时钟由 Runtime 校验，H5 在线身份与练习存档均走 IndexedDB。下面三款的历史命令与专用测试不变。

## 本地联机

在父仓库根目录使用 Node 24、pnpm 12.6 和 Creator 3.8.8。先初始化象五子棋子模块、安装锁定依赖。Creator 路径由 `games/local/carding-car/scripts/toolchain.mjs` 解析。打开 Docker Desktop，等待引擎就绪。使用已有 SakuraFrp 服务将测试域名转发到 `127.0.0.1:43003`。本地首次升级前按[服务架构](../../docs/architecture/game-services.md)备份数据库与原有镜像。已迁移的测试库请保持原有卷。

```powershell
pnpm --dir games/local/carrom-club backend:rebuild --admin
$env:SMALL_GAMES_BUILD_PROFILE = 'club-games'
pnpm build:games --dry-run
pnpm build:games
pnpm --dir apps/shell-web dev:club
```

选定 `club-games` 后，`pnpm build:games` 生成三款游戏的联网开发包，关闭未配置的广告位。分平台参数、原生 TapTap 插件、生产配置和输出路径见[统一构建指南](../../docs/operations/game-builds.md)。组装好的微信工程在各游戏 `build/wechatgame` 及批次目录，H5 位于 `dist` 及渠道 ZIP。独立 Web 的普通构建会替换 `dist`，重跑渠道浏览器测试前应先构建所需的 Creator H5。

- 独立测试可进入[围捕小队](https://nas.hc2a5c9f0.nyat.app:29549/games-test/play/cops-robbers/)、[街区围捕](https://nas.hc2a5c9f0.nyat.app:29549/games-test/play/cops-robbers-realtime/)和[象五子棋](https://nas.hc2a5c9f0.nyat.app:29549/games-test/play/xiangqi-five/)。链接依赖本机 Docker 与隧道持续运行。
- 聚合站从 `http://127.0.0.1:49373/#/games/<game>` 进入。预览静态资源来自本机容器。两个入口和微信模拟器都向同一 HTTPS 服务请求，存档和会话在不同宿主分开。
- 管理端在另一终端运行 `pnpm --dir apps/admin-web dev:club`，打开 `http://127.0.0.1:5182`。该模式指向只绑定本机的 Management `43011`，普通 `dev` 仍指向夜航原有端口 `43001`。OAuth 使用私有的本地配置，允许登录的账号和应用回调需与该地址一致。管理端不通过游戏隧道暴露。操作见[配置中心](../../docs/admin-console/control-center.md)。
- 微信开发者工具按「小游戏」导入项目。游客标识可能令 CLI 返回 `APPID_ERROR`。以真实模拟器的页面、交互和业务请求为准。游客包、平台应用授权、合法域名与真机分别验收。

## 玩家路径

首页点头像可以修改昵称，点金币打开每日任务，信箱收公告与补偿、私信和邀请。在线列表和排行榜名片显示稳定编号。好友申请可撤回，已建立的关系可以解除。消息大厅可以直接加入公开约战。房主可设置密码，邀请不附带密码。房间双方准备后开局。随机匹配使用服务端队列。返回游戏时可以恢复已加入的对局。联机菜单不暂停服务器。

关卡可从暂停或结算分享。打开邀请仍需玩家确认并遵循本机解锁顺序。个人进度保存在 IndexedDB 或原生本机存储，读取已支持的旧档时保留原键。试用支持全关卡和装扮预览，不计分。有效成绩由服务端动作回放或双人对局结算生成。进度、关卡高分、关卡速通、对战积分和胜率可分开查询。金币与积分分开计算，首通和有效联机对局各得 10 金币，重复通关可推进成长任务。

商城商品按主题、主题色、皮肤、头像、装饰、转场、表情与特效分类。买入后可单独装备或卸下。表情包有效期七天，消息和对局发送时复核所有权与期限。转盘每天一次免费，之后每次 30 金币，每天至多追加三次。奖池提供实际概率与最近记录。服务端交易按身份、游戏与请求编号去重。

## 激励视频

| 游戏     | 领取场景和限制                                                                                                                         |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| 围捕小队 | 本地提示先检查当前局面是否有建议，再询问是否观看。成功时选中队员并显示金星路口，原局面可重复查看。撤销或提示后不计排名。               |
| 街区围捕 | 前五次实际出发的单人对局各赠冲刺和回溯一次。每局每种可再补一次，确认后完整观看才立即使用。冲刺四秒，失败可回溯约五秒，支援局单独记录。 |
| 象五子棋 | 战术题的提示按题局解锁，组合题后半段不再收取一次观看。人机提示按局面，第一次悔棋免费，再次悔棋需观看。战术题用提示最多一星，不计排名。 |

广告关闭时以上可用操作不请求视频。在线对局不提供奖励辅助。具体回调约定见[广告指南](../../docs/operations/taptap-rewarded-ads.md)。

## 增量验证

按改动选择消费者。下面的工具分开运行，均可在浏览器脚本名后传单款游戏 ID。

```powershell
node platforms/creator-club/typecheck.mjs
node --test platforms/creator-club/build.test.mjs platforms/creator-club/tap-native.test.mjs platforms/creator-club/tests/challenges.test.mjs
$env:CLUB_BROWSER_EDGE = '1'
node platforms/creator-club/tests/solo.browser.mjs
node platforms/creator-club/tests/solo.browser.mjs --offline
node platforms/creator-club/tests/save.browser.mjs
node platforms/creator-club/tests/safe-area.browser.mjs
node platforms/creator-club/tests/links.browser.mjs
node platforms/creator-club/tests/duel.browser.mjs
node platforms/creator-club/tests/disconnect.browser.mjs
node platforms/creator-club/tests/host.browser.mjs
node platforms/creator-club/tests/shell.browser.mjs
node platforms/creator-club/tests/wechat.mjs
```

`shell.browser.mjs` 自行在 49373 端口运行测试实例。`wechat.mjs` 仅使用联通默认测试域名、未配置正式 AppID、广告关闭的微信开发包，复制到隔离目录再注册模拟器回调。可用 `WECHAT_DEVTOOLS_CLI` 指向 Windows 上已登录工具的 `cli.bat`。该脚本验证微信画布、真实关卡验分、接收邀请、入房准备和与 Chromium 的双向表情。测试探针不会写入待交付工程。

```powershell
pnpm --dir packages/service-kit build
pnpm --dir services/runtime-api build
pnpm --dir services/management-api build
node platforms/creator-club/tests/social.browser.mjs
node platforms/creator-club/tests/wallet.browser.mjs
node platforms/creator-club/tests/atlas.browser.mjs
node platforms/creator-club/tests/atlas.mjs
node platforms/creator-club/tests/review.mjs
node platforms/creator-club/tests/publishing.mjs
```

`social.browser.mjs` 与 `atlas.browser.mjs` 启动独立临时 PostgreSQL，在隔离库中发布测试公告与补偿并建立多人会话，结束时关闭容器。图集使用这些玩家产生的实际屏幕，`atlas.mjs` 将它们和触摸坐标写到各游戏的 `docs/design/creator`。`review.mjs` 利用已存入仓库的拼图和 HTML 生成可单独携带的 `outputs/trio/index.html`，并离线检查三款游戏共 236 页的桌面和手机访问。图集是可点击的离线演示，完整交互以实际游戏为准。`host.browser.mjs` 的平台登录、云档、榜单和激励视频仅在临时副本中使用模拟 SDK。上述测试不上传、不提审，不代表真实授权、广告库存、真机适配或生产服务可用。
