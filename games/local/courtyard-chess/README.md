# 童年石子棋

放学后找两把石子，在院子里划个棋盘。这里收录 14 种民间棋、31 种玩法。选一种跟电脑下，和身边的朋友轮着玩，或者约朋友开房。找人对战只匹配真人，双方随机玩一种棋，玩法也随机。上刀山在本地可三人传机，联机由两名玩家和电脑东家同局。

[新版界面与对照](docs/design/summer/README.md) · [交互图与玩法依据](docs/design/README.md) · [初版实跑记录](docs/design/qa/README.md) · [上架资料](publishing/STATUS.md)

## 走一局

点「和电脑下」挑一种棋，点顶部标签比较玩法。点「看演示」就能先学一手，没开局不会计时。可以选自己想玩的一边和电脑难度。想试试没玩过的，点「帮我挑一个」会推荐另一种棋，确认后再开局。

点棋子再点亮点，也可拖动到目标。连跳以外，再点一次选中的棋子可取消。旋屏、看规则或从设置返回时，只要棋局没变，选中的棋子和提示都会保留。拖到一半旋屏，松手不会落子。散窑点己方小洞，上刀山选攥在手里的颗数。右上角的小书会演示当前规则，可反复播放。每手 18 到 40 秒，同一手中的强制连跳、取子不会重置时钟。局内打开小书或菜单可暂停本机练习。联机时服务器继续计时，关闭程序也不暂停。掉线提示和重连保留期以服务器为准，走子超时和离线超时取更早者。结束后只能查看结果或重新匹配。

残局共 16 关，每关在一手之内制胜，提示辅助不进服务器榜。看过的提示在同一局面可以再看。棋子与背景均无属性，试穿不扣金币。卸下已装备的棋子即可换回河石。练习存档与联机身份在 H5 使用 IndexedDB，微信使用平台存储。开发试用不写入正式进度。

## 容易弄混的几手棋

- **大炮小炮**　小炮贴住大炮可以封路。隔空打要排成「大炮、空点、小炮」。斜着打只能沿棋盘上画出的斜线。隔子打用六路盘，横竖隔一枚棋当炮架，瞄准第二枚棋。
- **小猫钓鱼**　「鸡毛蒜皮，小猫钓鱼」是八步的数拍歌。每字走一步，同一轮能换另一颗棋走。对方两子挤在同一条短边时，堵上标出的两个出口就赢。
- **仨子儿棋**　两人各放九颗。最后一放若成三，先取子再转走子。看到石子和箭头后，选自己的棋再点空位。三子拆开重连可以再取，原地保留的三连不重复计。
- **钻牛角尖儿**　「堵住三次」每次封尖都记一分，点下一轮再继续。小牛闯入任一底角立即胜。第二次重复会提醒，第三次只重摆本轮，已得分保留。想一轮决胜可选「堵住一次」。

每手最后五秒，计时牌变红并闪动。减弱动效时保持红底。联机对局的切换提示不会挡住落点，也不会暂停服务器时钟。

## 工程

- `rules/` 定义棋图、合法着法、局面、判胜、残局和示范。Creator 客户端和 [Runtime 适配器](../../../services/runtime-api/rules/courtyard.mjs)使用同一套规则。服务器持有抽签、暗手、回合截止时间和结算。
- `creator/` 是 [Creator 社区工程](../../../platforms/creator-club/README.md)的游戏适配器。桌面和手机共用一套点按、拖动与绘制流程。用 `scripts/sounds.mjs` 复制 `creator/audio/` 中已制作的音效和配乐。横屏自动分栏，微信包默认竖屏。
- 在仓库根目录使用 Node 24 和 pnpm，构建需要 Creator 3.8.8。独立 Web 和大厅常规构建离线可玩。独立地址为 `/games/courtyard-chess/index.html`，本地开发入口支持 `?dev=1`。

```powershell
pnpm --dir games/local/courtyard-chess test
pnpm --dir games/local/courtyard-chess typecheck
pnpm --dir games/local/courtyard-chess build
pnpm --dir games/local/courtyard-chess preview
```

`node games/local/courtyard-chess/tests/browser.mjs` 在 Web 产物上用触控和鼠标做交互检查。`node platforms/creator-club/tests/host.browser.mjs courtyard-chess` 仅在临时副本模拟广告、平台榜、云档和正式版关闭调试。`node games/local/courtyard-chess/tests/community.mjs` 需要已构建的 Runtime、Management 和 Docker，使用隔离的 PostgreSQL 与两个浏览器会话。追加 `--wait-for-timeout` 可实测单人排队 90 秒后重新匹配并取消。同样环境下运行 `node games/local/courtyard-chess/tests/duels.mjs` 可让两个临时访客按 31 种玩法依次下完整局，核对双方结果、暗选、连续动作和重复提交。

在游戏目录运行 `node tests/transitions.mjs` 验证换阶段、分轮和超时，运行 `node tests/balance.mjs` 查看固定种子模拟。每行依次为模式、各方胜场和和局数、平均操作次数。每模式八局入门和八局普通，仅用于发现异常开局和死循环。

## 联网测试包

```powershell
node scripts/build-games.mjs --config infra/builds/courtyard-chess.mjs --build-type test
```

目标为 `outputs/platform-packages/wechat-minigame/game/` 和 `outputs/platform-packages/taptap-h5/game.zip`。联网测试地址、维护页和升级顺序见[本地联机演练](../../../docs/operations/local-game-rehearsal.md)。微信游客工程只用于联调。广告、应用身份和测试域名见[构建配置](../../../docs/operations/game-builds.md)。不要拿测试包发布。
