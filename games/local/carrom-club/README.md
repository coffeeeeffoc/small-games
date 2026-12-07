# 克朗棋 · Carrom Club

在木棋桌上拖动底线滑轨摆位，从击球子往后回拉瞄准，松手出杆。首页直接开经典人机单打。「选桌对战」可选对手、人数和计分方式，也可切到机关挑战。电脑版、触屏版和微信小游戏共用 Cocos Creator 3.8.8 场景与 240 Hz 的规则模拟。

## 选哪张桌

| 想怎么下         | 棋桌                       | 本作单盘规则                                                                                                       |
| ---------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| 初次体验传统棋   | 经典单打、经典双打         | 单打各执一色，四人双打对坐为队。先入本色取得收后资格，补进本色盖后，再清完本色获胜。提前清台会输盘。               |
| 三五好友一起抢   | 家庭抢子、分值对战         | 2–4 人各自计分。家庭桌每枚普通子 1 分，积分桌黑 1、白 2、红后盖住 5。清台比较得分，同分可以并列。                  |
| 争夺特定棋子     | 彦根收王、北美数字环       | 彦根桌两人各清十二枚，再单独落王。数字环可坐 2–4 人，抢有分值的棋环和 25 分大奖环。                                |
| 每人有自己的目标 | 彩色个人战、冰封争色       | 2–4 人按颜色和形状认子。冰封桌每人一次，击球子碰库且进本色后，下家一枚棋子冻结；撞击可解冻，下家首杆结束也会解冻。 |
| 延续棋社旧规则   | 棋社积分单打、棋社积分双打 | 黑白阵营，进本色算 1 分、盖红后加 3 分，清台后比较总分。                                                           |

经典桌采用传统棋面中间值换算。有效边长 860 单位，袋口直径 52，约占 6.05%。此前画面内孔约占 8.84%，碰撞判定约占 7.44%。旧房间和旧比赛回放使用其原始判定。「超过两个人」有两种常见组织方式，传统四人对坐搭档、仍分黑白，家庭局则可不分色争分。国际赛事还包含多盘赛制与裁判程序，本作提供移动端单盘简化版。[印度克朗棋协会](https://www.indiancarrom.co.in/laws-of-carrom/) · [英国玩法说明](https://www.carrom.co.uk/carrom-rules/)

彦根桌采用当地“各十二枚、清完收王”的目标，保留本作底线操作和黑白配色。北美数字环取自 Carrom Company 的 Mixer 玩法；长台远射借鉴卡拉奇 Duboo 的大棋面。各地棋盘还承载其他桌游，选桌页收录能用本作弹射操作表达的代表玩法。[日本カロム協会](https://www.biwako.ne.jp/~carom/cn4/rule.html) · [Carrom Company](https://carrom.com/blogs/rules/carrom-game-rules) · [Dawn 对 Duboo 的报道](https://www.dawn.com/news/1106275/long-live-the-queen)

## 挑战与收藏

120 个稳定关卡 ID 延续旧星级、章节和顺序解锁。第 4 关起可遇到弹柱；后续关卡穿插沙带、挡子与红后补进，杆数随棋阵调整。机关桌可独立选择固定磁极、巡航磁极、破冰、弹柱、流沙软库、远台低阻以及无尽续台。首页可直接进入无尽模式。每杆进袋的目标子全部随机补回；一杆进多子，每子都按该杆的档位得分。默认第 1–2、3–5、6–10 个连续进球杆分别每子 1、2、3 分，此后每 5 杆再升一档。一次空杆断连，连续两次空杆结算。

每日签到得 30 棋票，每日抽奖从未拥有的五件收藏中等概率抽一件。收齐后抽奖给 15 棋票。完成一局得 10 棋票，开启该渠道激励后可在结算页完整观看一次，再得 10 票。棋子镶环、音色、星芒、棋面与回复只改变表现。星级、胜场、无尽纪录与钱包保存在当前设备；H5 使用 IndexedDB，首次读取旧本地存档，微信使用渠道存储。

## 联机与服务

联网版的全局大厅支持公开留言、好友申请与接受、私信和房号邀请。可开 2–4 人服务端裁定的棋桌，房主选择玩法，玩家准备后开局，每人从本侧底线出杆。中断时可重试上一杆或重连，续局轮换先手。离线包提供人机、同机轮流、机关与关卡。

Runtime 增加游戏专属的 `/carrom/club` 以及 SQL 迁移 `infra/migrations/019-carrom-club.sql`，复用 competition 玩家身份及 `/carrom/rooms`。服务端按玩家身份检查好友关系与私信可见性，重试使用原请求号。在线发布需要部署相应 Runtime、数据库迁移、域名与跨域配置。两个渠道分别使用本渠道身份与广告配置。

## 运行与打包

从仓库根目录运行，Creator 路径可通过 `COCOS_CREATOR` 配置。

```powershell
pnpm --filter @coffeeeeffoc/carrom-club dev
pnpm --filter @coffeeeeffoc/carrom-club test
pnpm --filter @coffeeeeffoc/carrom-club build
pnpm --filter @coffeeeeffoc/carrom-club test:browser
pnpm build:games --dry-run
pnpm build:games
```

根目录 `game-build.local.mjs` 默认选择 `carrom-club` 的开发、离线、无广告配置。`targets` 选择平台，`ads`、`adUnits` 控制广告开关与各渠道广告位，`backend`、`apiUrls` 和 `localBackend` 控制联网与本地接口。H5 本地开发地址默认是 `http://127.0.0.1:43002/api/competition/v1`，微信联网使用本设备能访问的 HTTPS 地址。正式联网地址用 `CARROM_PRODUCTION_API_URL`。无尽规则在 `gameOverrides['carrom-club'].endlessRules` 中配置，续局使用开局时的规则。统一构建产出 TapTap H5 ZIP、微信小游戏工程与批次清单。

首页与棋桌右上角的设置图标可打开规则和全局设置。反向拖动时，母球后方的弹簧沿击球方向伸长，力度百分比跟随有效拉距。拖到棋盘外固定的红色垃圾桶松手即可取消，再用底线滑轨重新摆位。棋子滑行期间，滑轨保留出手前的位置。棋桌左上角返回首页，设置页返回原页面。

「击球手感」可独立调整力度和旋转灵敏度（50%～200%，默认 100%）。母球的基础虚线默认显示，子球路线由视频图标表示的激励权益开启。开发调试还可分别拖动两条线的长度，0% 为短线，100% 到下一次接触位置。逐页效果图见[街机画册](docs/design/arcade/screens.html)。

请在微信开发者工具的项目列表选「小游戏 → 导入」，选择仓库下的 `games/local/carrom-club/build/wechatgame`。未配置账号时，工程会填写小游戏游客标识。若导入页提示「游客 AppID 无法使用此功能」，点 AppID 右侧的「使用测试号」，再点「创建」和「编译」，模拟器就会显示「克朗棋会所」。旧包使用普通小程序游客标识 `touristappid`，请重新构建后导入固定目录。

经常在同一账号下调试时，可在运行上述统一构建前设置 `CARROM_WECHAT_TEST_APP_ID` 为自己的小游戏测试号 AppID，构建器会生成带该测试号的预览包。

手机扫码预览请配置本游戏的 `CARROM_WECHAT_APP_ID` 后重新构建，再点开发者工具的「预览」。启用 `backend` 并设置本游戏的 `CARROM_API_URL` 可构建联网测试变体；`CARROM_WECHAT_AD_UNIT_ID` 和 `CARROM_TAPTAP_AD_UNIT_ID` 分别指定本应用的渠道广告位。微信需要在后台登记该 API 合法域名。引擎与资源随本地包分发。

`assets/scenes/Table.scene` 与 `assets/scripts/CarromTable.ts` 为实际场景入口。`src/` 下纯规则供 Creator 和 Runtime 共用。旧 Canvas 界面只供 `server.mjs --legacy` 运行历史兼容用例。正常 dev、preview、Shell 和渠道制品运行 Creator。默认本地端口 4428，Shell 路由 `#/games/carrom-club`。

[上架资料](publishing/STATUS.md) · [改版设计](docs/design/creator-club.md) · [实际画面和交互验证](docs/design/creator-validation/README.md) · [历史设计及原版素材](docs/design/product.md)
