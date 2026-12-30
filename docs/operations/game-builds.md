# 统一游戏包构建

本文件维护当前批量入口的配置与产物边界。通用产品要求见[游戏开发规范](../game-development.md)，广告接口与多渠道接线见[广告指南](taptap-rewarded-ads.md)，上架资料在各游戏 `publishing/` 中按[统一规范](../game-publishing.md)维护。可扩展多平台不表示当前命令已经支持所有目标。

`pnpm build:games` 按根目录 `game-build.local.mjs` 串行构建。根配置默认使用 `my-orchard`，为我的果园构建微信小游戏与 TapTap H5 联网测试包，关闭开发模式和广告；设置 `MY_ORCHARD_TAPTAP_NATIVE=1` 后额外构建 TapTap 原生小游戏。通过 `SMALL_GAMES_BUILD_PROFILE=club-games` 选择围捕小队、街区围捕和象五子棋，或选择 `carrom-club`、`night-overwatch` 等单款配置。`targets[].games` 可给各平台选择不同的游戏，省略时沿用根 `games`。构建器按平台、包类型和游戏校验支持范围。带注释的模板见 `infra/builds/games.example.mjs`。

五款游戏的广告＋统一基础服务使用 `infra/builds/five-taptap-h5.mjs`，通过 `pnpm build:games --config infra/builds/five-taptap-h5.mjs` 构建。AppID、广告位和注意事项见 [TapTap 广告指南](taptap-rewarded-ads.md)。

2026-12-22 已核实克朗棋、空间俄罗斯方块、无界滑行、我的果园、小贼哪里跑、打破笼子接住人的激励视频广告位。选择 `SMALL_GAMES_BUILD_PROFILE=taptap-h5-rewards`，运行 `pnpm build:games --target taptap-h5`，一次生成六个启用激励广告、连接正式服务、关闭开发模式的生产 ZIP。单款既有开发与测试配置继续独立使用；广告位见下方广告指南。

```sh
pnpm build:games --dry-run
pnpm build:games
pnpm build:games --config path/to/config.mjs
pnpm build:games --target taptap-h5
pnpm build:games --target wechat-minigame --dry-run
pnpm build:games --target wechat-minigame
```

配置随 Git 管理，保留各 H5 应用的公开广告位与 Tap 服务信息。JavaScript 配置使用 `export default`，支持注释；显式配置也可为 `.js` / `.json`。默认 `.mjs` 缺失时才读取旧 `game-build.local.json`；语法或导入错误直接终止。

## 哔哩哔哩小游戏批量构建

在仓库根目录用 Node 24 和已安装的工作区依赖运行。游戏列表和对应的 TapTap 条目见 [catalog.mjs](../../platforms/bilibili/catalog.mjs)。不传游戏目录名时构建整个列表。Creator 项目需要 Cocos Creator 3.8.8，象五子棋需要已检出的子模块。每次选用新的批次名。

```powershell
node scripts/build-bilibili.mjs --batch bili-preview-01
node scripts/build-bilibili.mjs --batch bili-preview-02 game-moss-garden wulong-city
node scripts/build-bilibili.mjs --batch bili-review-01 --release --config outputs/bili-apps.json game-moss-garden
```

第一、二条使用官方测试号，关闭真实广告。将 `outputs/<批次>/preview/<游戏目录名>/game/` 直接导入哔哩哔哩开发者工具。其上一级有独立 ZIP 和 `build.json`，包含文件摘要、包体大小和版本。测试号下可能共享缓存。构建器按[分包规则](https://miniapp.bilibili.com/small-game-doc/ability/subpackage)让子目录排在父目录前，逐文件计算主包和各分包的大小，单包上限 4 MiB，合计 30 MiB。

第三条需要平台已分配的正式 AppID。JSON 顶层以游戏目录名为键，每款可填写公开字段 `appId`、`version`（如 `1.0.0`）、`apiUrl` 和 `adUnitId`。留空服务地址或广告位会关闭相应功能。联机需要该游戏的 B 站接入、正式 HTTPS 服务和合法域名，登录密钥只放服务端。浪湾卡丁车的好友房还需在 `carding-car` 下同时配置身份服务 `apiUrl` 及 `multiplayerServerUrl`（`wss://已配置的域名/kart`），并核对 socket 允许域名。激励视频使用本游戏的 B 站广告位，运行时还需[基础库与广告接口支持](https://miniapp.bilibili.com/small-game-doc/api/ad/createRewardedVideoAd/)。正式包在 `release/` 下单独生成，不复用 `--engines` 联调缓存。完成包体与真机核对后再按[平台上传指引](https://miniapp.bilibili.com/small-game-doc/guide/publish)操作。构建命令不上传、不提审。

在本地创建 `outputs/bili-apps.json`，将下例的空值替换为该游戏正式项目的公开参数。预览时不传广告位。每款正式游戏的 AppID 和已填写的广告位都必须唯一，禁止存放 AppSecret、访问令牌或签名材料。

```json
{
  "game-moss-garden": { "appId": "", "version": "1.0.0", "adUnitId": "" },
  "carding-car": {
    "appId": "",
    "version": "1.0.0",
    "apiUrl": "",
    "multiplayerServerUrl": "",
    "adUnitId": ""
  }
}
```

Creator 先导出引擎工程，再接入校验过 SHA-256 的两份 B 站适配脚本及本渠道启动和存储接口。首次构建需要下载适配脚本。零域取 Git HEAD 的独立源码副本。夜航守望使用既有 `night-wechat/1.1.17/` 远端资源，构建时比对本地 `games/local/night-overwatch/outputs/wechat-release/1.1.17/game-remote/remote/`，资源变更时需同步处理远端版本。批次实测和限制见 [17 款联调记录](bilibili-20261230.md)。

可运行 `node --test scripts/build-bilibili.test.mjs` 单独检查名单、配置隔离、主分包预算和广告开关，无需启动开发者工具。增量检查只登记此测试与对应构建入口，共用平台包及小游戏壳的检查仍保留。

## 无界滑行

在根目录执行下列命令。第一条只检查配置，第二条生成同一批次的微信、TapTap、哔哩哔哩小游戏项目目录与 TapTap 横屏 H5 ZIP。等价的根配置为 `SMALL_GAMES_BUILD_PROFILE=skybound-odyssey`。

```powershell
pnpm --dir games/local/skybound-odyssey build:channels --dry-run
pnpm --dir games/local/skybound-odyssey build:channels
pnpm --dir games/local/skybound-odyssey build:channels --target wechat-minigame --build-type development
```

| 目标                | 应用标识环境变量                   | 激励视频环境变量                        |
| ------------------- | ---------------------------------- | --------------------------------------- |
| `wechat-minigame`   | `SKYBOUND_ODYSSEY_WECHAT_APP_ID`   | `SKYBOUND_ODYSSEY_WECHAT_AD_UNIT_ID`    |
| `taptap-minigame`   | `SKYBOUND_ODYSSEY_TAPTAP_APP_ID`   | `SKYBOUND_ODYSSEY_TAPTAP_AD_UNIT_ID`    |
| `bilibili-minigame` | `SKYBOUND_ODYSSEY_BILIBILI_APP_ID` | `SKYBOUND_ODYSSEY_BILIBILI_AD_UNIT_ID`  |
| `taptap-h5`         | 当前使用访客旅历                   | `SKYBOUND_ODYSSEY_TAPTAP_H5_AD_UNIT_ID` |

默认生成联网测试包，测试端点来自 `SKYBOUND_ODYSSEY_API_URL` 或本地开发隧道。`SKYBOUND_ODYSSEY_OFFLINE=1` 输出本机版。`--build-type production` 为正式构建，三个原生目标各自需要游戏的正式应用标识，联网还需 `SKYBOUND_ODYSSEY_PRODUCTION_API_URL`。正式服务须先完成运行库迁移 025 和启用控制面时的管理库迁移 006，由运营人员为本游戏明确启用策略。构建不会部署服务、修改策略或提交平台审核。

小游戏使用与 Web 同源的玩法、Three.js 场景和绘本菜单，宿主提供 WebGL 2、二维画布、触控、存储和生命周期。微信及哔哩哔哩按包体规则拆分资源，TapTap 原生按项目目录检查，H5 按 ZIP 检查。广告位留空即关闭该渠道入口，开发包隔离调试数据。领取补给还需要有效对局、渠道支持及完播确认。各平台的实测范围见[无界滑行复验说明](../../games/local/skybound-odyssey/docs/qa/verification.md)。

## 围捕小队、街区围捕与象五子棋

三个游戏使用 Creator 3.8.8 和各自的 `creator/project.json`、场景适配器、规则、插画与存档。`game-build.local.mjs` 中的 `clubChannels` 按游戏管理公开标识。可直接填写，也可在构建进程中设置同名环境变量。构建需要工作树中完整的象五子棋子模块。登录密钥留在 Runtime，不放入客户端、仓库或构建清单。

| 游戏           | `SMALL_GAMES_BUILD_PROFILE` 单款值 | 环境变量前缀            | 设计方向           |
| -------------- | ---------------------------------- | ----------------------- | ------------------ |
| 围捕小队       | `cops-robbers`                     | `COPS_ROBBERS`          | 竖屏               |
| 别跑！街区围捕 | `cops-robbers-realtime`            | `COPS_ROBBERS_REALTIME` | 横屏，提供竖屏布局 |
| 象五子棋       | `xiangqi-five`                     | `XIANGQI_FIVE`          | 竖屏               |

| `clubChannels` 字段 | 前缀后的变量名              | 用途                                                              |
| ------------------- | --------------------------- | ----------------------------------------------------------------- |
| `wechatApp`         | `_WECHAT_APP_ID`            | 微信小游戏正式 AppID，开发时留空使用游客预览                      |
| `wechatAd`          | `_WECHAT_AD_UNIT_ID`        | 微信激励视频 `adunit-…`                                           |
| `tapAd`             | `_TAPTAP_AD_UNIT_ID`        | TapTap H5 数字广告位                                              |
| `tapNativeApp`      | `_TAPTAP_MINIAPP_ID`        | TapTap 原生小游戏 MiniApp ID                                      |
| `tapNativeAd`       | `_TAPTAP_NATIVE_AD_UNIT_ID` | TapTap 原生游戏广告位                                             |
| `tapLogin`          | `_TAPTAP_LOGIN`             | 设为 `1` 后使用配置中的 H5 小站或原生登录。真实平台授权需单独验收 |

- `targets[].ads = 'configured'` 对每个游戏、每个渠道单独判断。空广告位关闭该包的激励视频，填写归属当前游戏的真实广告位并重新构建即可启用，其他游戏不受影响。先用 `--dry-run` 核实每个任务的 `effectiveAdsEnabled`。
- 默认开发包访问本地 Docker 经 SakuraFrp 暴露的 `/games-test/api/competition/v1`。`CLUB_GAMES_API_URL` 可替换测试地址。`CLUB_GAMES_OFFLINE=1` 提供离线变体。`--build-type test` 关闭开发入口并保留测试服务。`--build-type production` 的联网包需要 `CLUB_GAMES_PRODUCTION_API_URL`，原生包还需要该渠道的正式 AppID。
- 微信导入单款 `wechat-minigame` 目录下包含 `project.config.json` 的工程。主包与资源分包一并交付，无须夜航的远程资源目录。只有游客开发包连接默认测试隧道时使用本机调试设置。正式 AppID 保持域名检查，微信后台必须单独登记和验证实际 HTTPS 请求域名。
- `CLUB_GAMES_TAPTAP_NATIVE=1` 额外启用 `taptap-minigame`。`TAPTAP_PLUGIN_ARCHIVE` 或 `TAPTAP_OFFICIAL_PLUGIN_ARCHIVE` 指向官方 1.2.2 转换插件 ZIP，默认读取 `.scratch/taptap-local/tools/tap-minigame-ts-1.2.2.zip`。校验插件 SHA-256 后从独立的干净 Creator 构建转换，检查脚本、配置、资源清单与最终 ZIP。输出位于 `taptap-minigame/<变体>/game.zip`，同级 `conversion.json` 保留转换证据。该入口和旧 Canvas 原生清单相互独立。

```powershell
# 在仓库根目录选择三款共六个目标
$env:SMALL_GAMES_BUILD_PROFILE = 'club-games'
pnpm build:games --dry-run
pnpm build:games
# 单独构建街区围捕的微信测试包
$env:SMALL_GAMES_BUILD_PROFILE = 'cops-robbers-realtime'
pnpm build:games --target wechat-minigame --build-type test
# 三款 TapTap 原生预览包
$env:SMALL_GAMES_BUILD_PROFILE = 'club-games'
$env:CLUB_GAMES_TAPTAP_NATIVE = '1'
pnpm build:games --target taptap-minigame
```

构建不会上传平台。测试隧道的开发 H5 会更新本地预览副本。联调、回放、开发者工具与素材验收见[三款游戏运行说明](../../platforms/creator-club/README.md)。

## 童年石子棋

运行 `node scripts/build-games.mjs --config infra/builds/courtyard-chess.mjs --build-type test`，或设置 `SMALL_GAMES_BUILD_PROFILE=courtyard-chess`。目标为微信小游戏和 TapTap H5。未设置 `COURTYARD_CHESS_WECHAT_APP_ID` 时只生成游客预览，只有使用本地 SakuraFrp 约定地址的未配置微信测试和开发包会关闭开发工具域名校验。生产构建需另行配置正式身份和服务。

与其他社区游戏共用 `CLUB_GAMES_API_URL` 测试地址、`CLUB_GAMES_PRODUCTION_API_URL` 生产地址和 `CLUB_GAMES_OFFLINE=1` 离线开关。微信、TapTap H5 分别读取 `COURTYARD_CHESS_WECHAT_AD_UNIT_ID` 和 `COURTYARD_CHESS_TAPTAP_AD_UNIT_ID`，无配置时走无广告版本，不复用其他游戏的广告位。只有人机或残局的额外提示使用激励。布局和提示详见[游戏说明](../../games/local/courtyard-chess/README.md)。

## 六款游戏一键 TapTap H5

```powershell
pnpm build:taptap:h5 --dry-run
pnpm build:taptap:h5
```

配置文件为 `infra/builds/six-taptap-h5.mjs`，默认六款全选、无广告、无后端。可缩减 `games` 只构建所需游戏。Creator 3.8.8 用于浪湾卡丁车和夜航守望的真实 Web Mobile 构建；需要时设置 `COCOS_CREATOR` 为本机 Creator 可执行文件路径。其余四款使用现有 Vite 或静态构建，无新增依赖。

| ID                           | 游戏名称            | 手机方向           | 配置广告后增加的奖励入口       |
| ---------------------------- | ------------------- | ------------------ | ------------------------------ |
| carding-car                  | 浪湾卡丁车          | 横屏，竖持旋转兜底 | 完成比赛后的金币补给，每场一次 |
| vibeJam-myself-history-guess | 此时此地            | 竖屏               | 练习中的场景提示               |
| wulong-city                  | 乌龙城              | 横屏，竖持仍可玩   | 机关指引                       |
| night-overwatch              | 夜航守望            | 横屏，竖持旋转兜底 | 领取补给、增益                 |
| travel-bund                  | 江风入境 · 外滩漫游 | 横屏，竖持旋转兜底 | 摄影任务的到观景点             |
| letters-words2               | 词屿 · 字母叠叠乐   | 竖屏               | 逐字提示                       |

浪湾卡丁车的 TapTap H5 联网包从本次构建选定的 API 网关连接 `/kart`，保留端口，HTTPS 对应 WSS。本机回环 HTTP 测试对应 WS。网关须同时提供身份接口和卡丁车 WebSocket。关闭后端时隐藏好友入口。验证联网包时，用两份独立存储建房、加入并开跑，单看游客登录不能确认房间可用。

将 `ads` 改为 `[true]` 并在 `targets[0].adUnits` 填写每款自己的经 TapTap MCP 核实的 H5 广告位 ID 即可生成启用版；`[false, true]` 同时生成两种变体。六款的空 ID 即使选择广告开启也会保持隐藏，实际状态记录在构建计划和产物配置中。原有免费操作继续可用。不得把应用 AppID 当作广告位 ID：H5 的应用身份在上传后台关联，广告位属于该应用；原生 `appIds` 不适用于此 H5 配置。

奖励复用现有 TapTap provider，只在严格完成回调后发放；取消、错误、切页不发奖励，长视频播放期间不会被准备超时误取消。普通 Web 没有 TapTap SDK 时不会模拟成功。需在配置正式广告位后完成宿主验收。

五款正式 AppID 对应的广告与基础后端配置使用 `infra/builds/five-taptap-h5.mjs`，需显式指定 `--config infra/builds/five-taptap-h5.mjs`。基础后端提供各游戏独立匿名身份、个人资料读写及能力元数据；尚未实现服务端计分验证的游戏不开放排行榜提交。江风入境仍使用离线配置。插屏仅在预加载完成的自然结算节点尝试，频控及接入注意事项见统一广告指南。

每款 ZIP 根目录包含 `dist/index.html`，输出目录为 `outputs/game-builds/<batch>/taptap-h5/`。这些是 H5 包体，不是原生 `game.zip`，也不是宣传素材外层 ZIP。构建检查相对资源、入口和 ZIP 完整性；256 MiB 解压预算仅为本地 ZIP 安全保护，不代表 TapTap 的当前包体额度或平台审核通过。

## 配置

### 开发测试包、测试包与正式包

版本 2 配置可指定 `buildType: 'development' | 'test' | 'production'`。`development` 使用测试 API，强制启用常驻开发按钮；`test` 使用测试 API、锁定关闭开发模式；`production` 使用正式 API、锁定关闭开发模式。测试／正式包不能用 URL 或旧 `localStorage.dev` 打开开发模式。包类型控制构建配置，不代表已通过上线验收或已部署配套服务器。

```js
buildType: 'development',
apiUrls: { production: 'https://api.nenggongzhiren.cn/small-games/v1' },
gameOverrides: {
  'night-overwatch': {
    apiUrls: { test: 'https://nas.hc2a5c9f0.nyat.app:29549/api/competition/v1' },
    // buildType: 'test', // 可选：覆盖全局默认与命令行默认。
  },
},
```

```powershell
pnpm build:games --build-type development --dry-run
pnpm build:games --build-type test
pnpm build:games --build-type production
```

优先级为单游戏 `gameOverrides[game].buildType` → `--build-type` → `targets[].buildType` → 根 `buildType`。API 按单游戏 `apiUrls.test/production` 覆盖全局同名字段，开发测试与测试共用 `test`；未配置对应地址的联网包在编译前报错。`backend: false` 仍清空包内 API，目标级广告／后端布尔组合保持原语义。配置指定的测试地址不得与该游戏有效正式地址相同；正式地址拒绝回环地址和 HTTP，不能用 `localBackend` 绕过。开发按钮规则适用于 H5。

Runtime 源码按 game ID 隔离服务、可供多游戏共用；**当前上述 FRP 网关的 /api/competition/v1 路径只放行夜航守望**，因此根配置将它登记为夜航专用测试地址。其他游戏需配置已接通的测试地址；若日后网关和测试部署支持多款，才可移到全局 `apiUrls.test`。仅更改打包参数不会扩展服务器白名单。

计划、ZIP 名称和清单记录实际包类型，计划及清单记录有效 API 和客户端 `devMode`。服务器调试资产能力须另行显式启用并验证，客户端开发模式不构成授权。旧配置不指定 `buildType` 时仍支持原 `apiUrl`；新字段与旧 `apiUrl` 同时存在会报错，避免静默选错服务器。

```js
export default {
  version: 2,
  games: ['cops-robbers', 'cops-robbers-realtime', 'xiangqi-five'],
  targets: [{ platform: 'taptap', type: 'h5', adUnits: {}, tapServices: {} }],
  ads: [false],
  backend: [false],
  apiUrl: 'https://api.nenggongzhiren.cn/small-games/v1',
  localBackend: false,
};
```

`games` 显式选择游戏，目标的 `games` 必须是根名单的非空子集。可选名单以 `scripts/build-games.mjs` 及 `scripts/h5-ad-config.mjs` 的校验为准。TapTap H5 支持多款游戏，`wechat` / `minigame` 支持夜航守望、克朗棋与三款新接入的 Creator 游戏。`taptap` / `minigame` 目前支持这三款。每种 `platform` / `type` 组合只登记一次。TapTap H5 的应用归属由 H5 上传后台关联，`tapServices` 按游戏保存公开配置，独立于统一后端及广告开关。

TapTap H5 的广告配置按 `targets[].adUnits[gameId]` 传入，由 `prepareH5Ads()` 生成运行配置。微信目标使用该游戏的微信 `adunit-…`，启用广告时必须填写。游戏通过公共奖励端口使用广告。新增目标沿现有构建描述和校验扩展。Cocos 原生注入范围见[广告指南](taptap-rewarded-ads.md#平台扩展与实际支持2026-10-22-核对)。

`ads` 与 `backend` 为布尔数组，按所有组合生成包；目标内可覆盖全局值。原三款广告开启时必须填写所选游戏的 H5 广告位；新增六款的空广告位会关闭奖励入口。后端关闭会清空产物的 API 地址，开启时要求公开 HTTPS；`localBackend: true` 只允许本机 H5 的 loopback HTTP。缺失配置会在首款编译前报错。

夜航守望的 H5 `backend: true` 默认沿用游客身份；通过目标中的 `tapIdentityAppIds: { 'night-overwatch': 'tapmcjgwi2thafs87k' }` 显式启用 TapTap 登录。当前只接受夜航的公开 MiniApp ID；根配置与五款预设已启用，离线变体不安装登录桥接。普通 Web 构建仍用游客身份，不能仅凭联网开关启用平台登录，也不得在平台登录失败后静默换成游客。

登录包先安装共享 Tap 身份适配器，再建立服务；使用 `tap.login` 的临时 code 由 Runtime 换取 openid。首次绑定可验证的旧游客时保留 playerId、昵称和服务端成绩；Tap 账号已有另一玩家时登录该玩家，原游客记录不合并。旧游客已完成的待同步日志保留原 key，只能由同一 playerId 的已验证平台会话补传。构建清单记录 `identityProvider` 和 `identityAppId`。

MiniApp Secret 只配置到 Runtime 的 `COMPETITION_PLATFORM_CONFIG`，通过既有 `deploy:backend --services=runtime --platform-config-file=<私密JSON文件>` 合并；字段为 `platform/appId/secret/games`。本地 `.env.taptap.info.yaml` 是私密配置来源，不会自动注入构建或服务器；不要把 Server Secret 当成小游戏登录密钥。凭证接口校验、真实用户 code 换码和宿主验收分别留证。此配置不改变原生 TapTap 的独立身份入口。

版本 1 配置继续读取，沿用旧 H5 输出布局。升级版本 2 时将 `adUnits` 放到目标中。

### TapTap H5 顶部安全区

`scripts/h5-taptap-build.mjs` 仅对 `tapViewportGames` 中的 H5 包注入 [tap-viewport.js](../../platforms/h5/tap-viewport.js)。游戏读取 `SmallGamesTapViewport.project` 投影到画布坐标，CSS 走 `[data-tap-viewport]`。在 TapTap 中，顶部环境值可能包含胶囊底边。系统缺口和状态栏约束整行，胶囊只约束与之相交的控件。绘制与触区使用同一计算结果，横向收拢可用 `rightAt`，单个控件下移可用 `below`。没有菜单矩形时用局部保守范围。普通浏览器及微信小游戏保留原安全区路径。

回归用实际 ZIP 对照右上与居中胶囊、缺少定位、横竖屏切换和无宿主环境。除首页外，检查设置、返回、暂停和游戏内仪表，记录真实触区、点击结果和画面。浏览器模拟不能替代宿主真机验收。

## 输出与验证

版本 2 可用 `outputRoot` 指定公共产物目录，支持绝对路径或相对于工作树根的路径。当前根配置使用 `../small-games-artifacts/outputs`，批次位于 `<outputRoot>/game-builds/<batch>/`。每次构建都会创建新的公共批次，同时更新游戏内的固定目录。省略 `outputRoot` 时默认使用 `outputs/`，H5 还会在游戏内 `dist/h5-packages/<batch>/` 保留历史副本。批次子目录须是普通目录。

日常开发可用[工作树与本地产物清理](workspace-space.md)中的稀疏检出和批次预览命令，减少重复检出及历史包占用。

批次根的 `builds.json` 汇总各目标的交付文件。TapTap H5 在 `taptap-h5/` 下输出 ZIP 和 JSON，ZIP 入口为 `dist/index.html`。微信在 `wechat-minigame/` 下输出每个变体的小游戏工程。夜航另附同级 `-remote` 目录；克朗棋的棋面与音频随工程内的 `resources` 分包分发。历史批次单独保留。

### 游戏内固定包目录

`pnpm build:games` 成功生成批次后，将每款游戏每个已构建目标的最后一个变体同步到 `<游戏目录>/outputs/platform-packages/<目标>/`，并打印 `GAME_BUILD_LATEST`。即使配置了仓库外 `outputRoot`，该副本也会更新。象五子棋使用 `games/submodules/xiangqi-five/` 下的同一相对路径。固定目录不进入 Git，批次仍保留完整的变体和校验清单。

| 目标              | 游戏目录下的固定路径                                                                     |
| ----------------- | ---------------------------------------------------------------------------------------- |
| 微信小游戏        | `outputs/platform-packages/wechat-minigame/game/`                                        |
| 哔哩哔哩小游戏    | `outputs/platform-packages/bilibili-minigame/game/`                                      |
| TapTap 原生小游戏 | `outputs/platform-packages/taptap-minigame/game/`，如构建器生成 ZIP，另有同级 `game.zip` |
| TapTap H5         | `outputs/platform-packages/taptap-h5/game.zip`                                           |

在微信开发者工具中导入含 `project.config.json` 的 `game/` 一次。再次打包后在同一项目中重新编译即可，构建器保留 `project.private.config.json`。旧包文件会随目录替换清除。夜航远程资源位于主包旁的 `game-remote/`。固定目录下的 `build.json` 记录当前变体。夜航原有 `latestDirs[gameId]` 也会继续同步主包，并打印 `GAME_BUILD_WECHAT_LATEST`。

公共批次的 `builds.json` 用 `latest` 列出固定目录相对仓库根的路径，游戏内的 `build.json` 用 `batch` 记录来源批次。开发者工具占用目录导致重命名失败时，构建器保留目录，只替换变化的文件。文件写入失败时回滚该目录，继续同步其他游戏，最后汇总失败并返回非零状态。若回滚未完成，错误信息会列出备份位置。

### 本地联网测试合集

已有 H5 和原生测试包可以直接通过统一入口归档。使用版本 2 配置的公共输出根目录，游戏和渠道由合集清单选择。命令会校验所有输入，生成新批次，同步上述固定目录，并在原生工程旁保留 `game.zip`。它不会重编译源码、更换服务地址或上传。原生工程归档 ZIP 不代表平台已转换或验收。

```sh
pnpm build:games --package-local path/to/manifest.json --dry-run
pnpm build:games --package-local path/to/manifest.json
```

清单的 `entries` 数组每个游戏和渠道只写一项，包含 `game`、`channel`（`H5`、`WeChat` 或 `TapTap-native`）、相对清单的 ZIP 路径 `archive` 和 `sha256`。H5 入口为 `dist/index.html`。原生包还要给出与 ZIP 文件完全一致的 `project` 工程目录，排除私人设置。夜航微信另需 `version` 和对应的 `remoteDirectory`，默认在工程旁按版本号取资源。新批次的 `manifest.json` 可直接用作下次输入。重新归档历史批次会将相应游戏的固定目录切回该版本。

固定路径适用于现有渠道支持范围。无界滑行的 `build:channels` 使用这套目录。独立 `build:bilibili` 的游戏内固定路径为风铃云塔 `build/bilibili/`、浪湾卡丁车和夜航守望 `build/biligame/`。动物营救、浪湾卡丁车和街区追捕可以用 `SMALL_GAMES_BUILD_PROFILE=cage-rescue`、`carding-car` 或 `chase-thief` 单独生成离线 TapTap H5 测试包。通过统一入口可构建的微信、B站及 TapTap 目标以所选配置的 `--dry-run` 为准。

夜航守望使用远程目录。每个新版本还须部署该批次的`-remote`目录、逐项核对HTTPS下载和清单摘要，并在微信后台配置实际`request`／`downloadFile`合法域名；联网包另须登记准确的`service.release`。后台配置后仍报`url not in domain list`时，在开发者工具「详情→域名信息」刷新后重新编译，保持域名校验开启。开发者工具自动补写项目配置后，固定编辑目录可能不再与原始清单逐字一致，制品校验使用未修改的批次目录。夜航的实际排障证据见[微信接入说明](../../games/local/night-overwatch/docs/wechat.md#2026-11-16-当前包启动排障)。

`--dry-run` 只校验并列出计划，不创建输出。正式构建串行执行，允许未提交源码，不自动上传、提审、部署或提交代码。`qualityChecks: "not-run"` 与 `platformAcceptance: "not-run"` 表示本命令未执行质量和平台验收；仍需实际检查功能、宿主广告和真机表现。

首次执行需使用仓库规定的 Node / pnpm，并运行 `pnpm install --frozen-lockfile`。其他游戏沿用自身构建入口；`games:build` / `build` 是工作区编译命令，不替代 H5 渠道包交付。

## 十三款奖励游戏的 H5 配置

本轮支持名单和可选奖励见[广告接入表](taptap-rewarded-ads.md#十三款可选激励接入2026-10-24)。根 game-build.local.mjs 保留已有配置并加入十三款，新增空广告位保持关闭。一炮拆城未加入。moss-garden 对应源码目录 games/local/game-moss-garden。构建器使用各游戏现有 Creator、Cocos 源码或 Vite 入口，不更换引擎。

先执行 pnpm build:games --dry-run 检查选择、广告有效开关与后端关闭状态，再执行 pnpm build:games。需要只编译一款时缩减配置中的 games；每款 ID 必须由该应用的 MCP 返回。此次新增游戏不支持 backend:true。原有六款/五款预设成员保持原样。

灰烬防线 `ashfall-front` 与零域 `vibeJam-myself-nullrange` 均为 Creator 3.8.8 横屏游戏。以游戏 ID 作为 `SMALL_GAMES_BUILD_PROFILE`，运行 `pnpm build:games --target taptap-h5 --build-type production` 或 `pnpm build:games --target wechat-minigame --build-type test`。两者支持联机，测试包默认使用联调入口，生产包使用正式 API。单机战役与陪练可在本机玩。两个预设分别使用[已核实的横屏 H5 激励位](taptap-rewarded-ads.md)。微信只读取各自的微信广告位，缺省关闭。

配置前缀依次是 `ASHFALL_FRONT` 和 `NULLRANGE`。追加 `_PREBUILT_DIR` 指向包含同源 Web Mobile 的 `dist/`、`cc.d.ts` 的目录。编译器只传入所选游戏的路径。构建前验证源码、共享模块与产物摘要。追加 `_TAPTAP_H5_AD_UNIT_ID`、`_WECHAT_APP_ID` 或 `_WECHAT_AD_UNIT_ID` 设置对应渠道参数，微信正式包须有本游戏的合法 AppID。追加 `_OFFLINE=1` 可出单机包。正式包参数和候选证据见各游戏的 `publishing/STATUS.md`。

## 夜航微信目标与发布版本号

`wechat` / `minigame` 目标通过 `appIds[gameId]` 填微信 AppID。夜航的 `resourceUrls['night-overwatch']` 支持旧版单地址或 `{ test, production }` 两个不同的资源站根地址。使用分环境配置时，开发／测试包取 `test`，正式包取 `production`，显式 `release` 不得与构建类型冲突。正式模式要求有效 AppID 和 HTTPS 资源地址，API 与资源均拒绝测试隧道 `nyat.app`。URL 中的 `{version}` 在实际打包时替换为该变体预留的版本号，部署时以同批 `builds.json` 记录为准。

夜航微信目标默认是测试包。正式包须指定 `SMALL_GAMES_BUILD_PROFILE=night-overwatch` 和 `--target wechat-minigame --build-type production`，先用 `--dry-run` 核对。独立命令 `pnpm --filter @coffeeeeffoc/night-overwatch build:wechat` 继续使用单游戏配置。产物验证和导入流程见[微信接入说明](../../games/local/night-overwatch/docs/wechat.md)。

夜航每次实际前端编译/打包先从 `games/local/night-overwatch/publishing/versions.json` 预留 `nextVersion`，再将补丁位加一；必须显式维护 `major.minor.patch` 格式的起始版本和 `backendVersion` 兼容绑定。每个目标的广告/后端变体分别分配编号，失败的构建也消耗编号，避免重用已生成过的包身份。普通 Creator 构建和统一打包入口共用这项规则；Turbo 不缓存该游戏构建。

H5 配套 JSON 清单的 `release` 与包内 `game-service-config.js` 同时保留人类可读的前端版本、后端兼容版本、内容构建 ID 和两个规则版本。重盖章或更换 API 配置保留已分配版本，内容变化仍重新计算构建 ID；旧包重打标不虚构历史版本号。编译器内的版本环境变量由统一打包入口传递，不作为人工跳过自增的工作流。

版本配置随源码提交。工作区内并发分配使用独占锁与原子替换；多个分支或多台机器打包前应先同步这份配置并分配互不冲突的编号。本地锁不提供跨机器全局编号。编号分配不等于发布，后管登记和渠道上传仍是独立动作。

后端定向发布必须显式传入版本，例如 `pnpm deploy:backend --services=runtime --version=1.0.0 --prepare`。预备包和镜像标签记录版本、源码和规则；实际成功部署后才追加上线回执。后管的运行状态、兼容开关与快速回退语义见[配置中心说明](../admin-console/control-center.md#夜航公告补偿与游戏版本)。

## 克朗棋双端构建

`pnpm build:games --config infra/builds/carrom-club.mjs` 使用同一 Creator 3.8.8 场景构建 TapTap H5 ZIP 和微信小游戏工程。根配置管理平台、包类型、广告位、后端与无尽模式计分。默认通过 SakuraFrp 连接克朗棋本地 Docker 服务，关闭广告。独立测试路径与启动命令见[克朗棋运行说明](../../games/local/carrom-club/README.md#运行与打包)。开发包在两端均提供调试面板。兼容预设读取同一根配置，并沿用环境变量切换渠道广告与联网。微信模拟器请从「小游戏 → 导入」打开工程，并在提示游客身份受限时选择「使用测试号」。也可在构建前设置 `CARROM_WECHAT_TEST_APP_ID` 直接生成测试号预览包。启用联网时指定该游戏可访问的 competition API；启用奖励广告时分别填写两个渠道属于本应用的广告位。微信发布模式还需有效的微信 AppID。棋盘和音频使用本地分包，无需配置远程素材 URL。
