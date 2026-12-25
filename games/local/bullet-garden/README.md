# 子弹花园 · Cocos Creator 3.8.8

竖屏、触屏优先的花园射击游戏。正式入口是 `assets/scenes/main.scene`；页面与战场由原生 Sprite、Graphics、Label 绘制。原 `src` 纯规则模块经 esbuild 生成 Creator 模块，始终只有一套战斗模拟。历史 `index.html`、`src/main.mjs`、旧网页 renderer/server 仅作参考，不是开发、构建或正式验收入口。游戏无全屏按钮。

本轮为「晨露温室」版本。参见[设计与范围](docs/design/dew/README.md)、[交互总图](docs/design/dew/atlas.html)、[同尺寸对照](docs/design/dew/review.html)、[验证记录](docs/design/dew/validation.md)和[上架资料](publishing/STATUS.md)。

- 冒险沿用十四关及原有闯关进度。普通攻击自动瞄准，拖动技能、闪避预警、选择局内强化。暂停可直接进演练场。演练场用独立战斗模拟示范移动、冲刺和五种技能，允许自由练习。
- 花枪挑战统一装备，限时 30 秒。支持三档电脑、同机双人、每日最佳和花签约战。八位花签携带场地、种子与自报击退数，末位查错。无需帐号，不能用于领奖或正式排名。
- 营地九类永久成长与九种外观分开。守园手记保留本机编号、昵称、通关星级和纪录。任务显示进度和领取状态，每日及每周任务按北京时间更新。花盘每天一次免费、最多两次金币加转。外观可以预览，已购项目可在背包切换或恢复默认。

## 构建与预览

仓库根安装锁定依赖后，在本目录执行：

```powershell
node scripts/typecheck.mjs
pnpm test
node scripts/build.mjs web-mobile
pnpm dev
# http://localhost:4356，仅预览生产 dist
node scripts/build.mjs web-desktop
node scripts/serve.mjs --desktop
node scripts/build.mjs wechatgame
```

要求真实 Creator 3.8.8（使用 carding-car 的 toolchain 查找）；根 `build.mjs` 保留薄转发。typecheck/build 都先 prepare，clean checkout 可按 typecheck → test → build 执行。`assets/scripts/generated/`、构建和导入缓存不提交。每目标输出 `build-info.json`，包含 Creator版本、渠道配置、源码 SHA-256、逐文件 inventory；移动目标另复制到 `dist`。

`BULLET_GARDEN_PREBUILT_DIR` 指向含 `dist/` 和真实 `cc.d.ts` 的游戏制品目录。恢复必须通过当前源码、渠道和完整 inventory 校验；错配直接失败，不降级为旧包。物理路径相同直接复用，目标内的源目录和目标 junction/symlink 被拒绝。`sourceHash` 只用 Node 内建模块，CI 安装依赖前可以运行；生成 core/channel 及其自动 meta 不参与源哈希。

## 渠道配置与广告

没有配置时固定 `{platform:"preview",appId:"",adUnitId:"",adsEnabled:false}`，默认隐藏广告并正常免费游玩。复制 `platform-build.example.json` 到自己的配置文件，只接受 `platform/appId/adUnitId/adsEnabled` 四字段；platform 为 `preview`、`taptap` 或 `taptap-h5`。真实 ID 必须属于本游戏。

```powershell
$env:BULLET_GARDEN_PLATFORM_CONFIG='F:/configs/bullet-garden-h5.json'
node scripts/build.mjs web-mobile
# 该文件必须声明 taptap-h5（或 preview）；原生使用 taptap（或 preview）。
```

配置编译进运行模块，typecheck/build/预制品验证使用相同配置；不通过 URL 或调试 API 注入。修改配置必须重建。公共 provider 为 `platforms/h5/platform-ads.js`。只在 completed 授予：每局一次50%生命复活并保护3秒，暂停页一次30%生命补给，满血不出现。SDK onShown 后的遮挡冻结游戏，隐藏中完成延后到可见时授予且保持暂停；离开、重开、销毁使迟到回调失效。原生允许 hide 先于 onShown。回到游戏仍未收到结果时，可点“取消等待”放弃本次领取，保留机会。此后到达的旧回调失效。

TapTap H5 生产包在仓库根使用 `$env:SMALL_GAMES_BUILD_PROFILE='bullet-garden'` 和 `pnpm build:games` 构建，实际渠道及后台状态以[上架记录](publishing/STATUS.md)为准。`tests/cocos-ads.browser.mjs` 明确标记 mockSDK，验证真实生产 JS bundle 与公共 provider 回调契约，不代表 TapTap SDK/真机/审核通过。

## TapTap 原生转换

```powershell
$env:TAPTAP_PLUGIN_DIR='F:/path/taptap-minigame-tools'
$env:TAPTAP_PLUGIN_ARCHIVE='F:/path/tap-minigame-ts-1.2.2.zip'
# 可选：BULLET_GARDEN_PLATFORM_CONFIG 指向本游戏 native 配置；无配置为空ID预览。
node scripts/build-taptap.mjs
```

wrapper 校验官方1.2.2归档及完整安装目录（包括归档自带依赖），先真实构建 wechatgame，再复用共享 `replayOfficialConversion`，在隔离环境中执行官方转换并确认 Babel 零失败，输出到本游戏 `build/taptap-*/converted/` 的新目录。随后注入 `startup/taptap.cjs`，将真实 TapTap SDK 提供给广告模块，并在宿主没有 wx 兼容入口时提供 Creator 所需入口；已有宿主兼容实现保留。不会执行登录或后台操作。插件目录必须来自原始归档，不执行额外依赖安装。

实际 `game.json.appId`、`project.config.json.appid` 与配置绑定，`deviceOrientation` 固定 portrait；manifest 修改后重新生成 `game.zip`，核对 ZIP 与目录逐文件一致，压缩和解压内容均受20MiB门禁约束。`receipt.json` 和 `build/taptap-latest.json` 记录源码、Creator输入、官方插件与包体哈希以及真实验收边界。无真实ID的结果仅用于预览，不声称可直接提交平台审核。

## 操作与存档

在战斗画面的任意非按钮位置按下，方向盘会出现在触点附近。向想去的方向滑动，松手停下。开场提示默认显示最多 5 秒，首次移动后收起。遇敌自动射击，冲刺和技能可在设置中换到左侧。电脑支持 WASD / 方向键移动、空格冲刺。松手、取消、暂停或失焦会清除移动输入。

守园人 2 级起解锁技能。点按图标可查看用法或充能状态，不消耗能量。充满后按住图标，拖到战场瞄准，松手释放。拖回按钮或取消区可取消，每个技能最多储存三次。倒计时后清空余敌才胜利。局内经验可用于选择植物祝福或武器强化。

基础射击间隔 0.4 秒；局内经验门槛从 16 起、每级增加 12。击杀积累足够经验后，首次强化最早在 20 战斗秒出现，选择后至少再战斗 15 秒才出现下一次；溢出经验保留，暂停/选卡不推进间隔，时间本身不产生经验。营地升级只影响下一次冒险。

Web 初次进入从旧 `bullet-garden.profile.v1` 和 `bullet-garden.settings.v1` 只读迁移到 IndexedDB。之后按档案、操作设置和引导分别检测冲突，串行提交事务。同值写入可合并，不同值发生冲突时只停写对应记录，并提示重新打开。禁用存储时明确提示进度仅留在内存。地图身份绑定关卡；敌人从数据定义的竖屏范围出生。失败先进入可复活阶段，点击“结束并结算”才提交失败奖励；胜利结算一次。没有新设置时兼容旧 `bullet-garden.sound`。

Web 开机加载公共 `scripts/dev-mode.js`。未指定包类型的预览支持 `?dev=1`，生产包锁定关闭，全关试玩不结算正式奖励。原生使用 `sys.localStorage`，无 DOM/fullscreen 调用。Shell 同源 iframe 启动及映射状态变化发送精确 origin 的 `small-games:display-state`：菜单 home；游戏、暂停、强化、失败、结算 playing。

## 验证与证据

```powershell
pnpm test
pnpm test:balance
$env:QA_OUTPUT='outputs/dew-qa'
pnpm test:campaign-balance
node tests/dew.browser.mjs
node tests/archive.browser.mjs
node tests/duel.browser.mjs
node tests/lesson.browser.mjs
node tests/gesture.browser.mjs
node tests/feedback.browser.mjs
node tests/pointer.browser.mjs
node tests/motion.browser.mjs
node tests/cocos.browser.mjs
node tests/cocos-ads.browser.mjs
pnpm test:polish
Remove-Item Env:QA_OUTPUT
```

所有正式 browser/rendering/screens/display package scripts 都进入生产 Creator 验收，浏览器串行1个worker。默认自建短期 dist 静态服务器；`GAME_URL` 可指定同一生产产物，`QA_OUTPUT` 可改证据目录。覆盖320/390/430及横屏、菜单/选关、全屏滑动与多指冲刺、技能拖动取消、暂停/失焦/resize、60秒自然首关胜利与存档重载。后期技能/自然失败使用明确的历史进度存档 fixture，战斗仍由真实输入驱动，没有可写游戏调试注入。

当前验收及重录方式见[晨露温室](docs/design/dew/validation.md)。

## 历史记录

早期只读快照契约见 [03-runtime-contract.md](docs/design/cocos-mobile-2026-10-22/03-runtime-contract.md)。效果图、实际截图和执行记录位于 `docs/design/cocos-mobile-2026-10-22/`。桌面 Chromium 手机视口不等于手机真机，官方转换成功不等于平台审核通过。

2026-10 操作和界面优化见 [方案](docs/design/garden-polish-2026-10-24/01-plan.md)、[验证记录](docs/design/garden-polish-2026-10-24/03-validation.md)。当前宣传及实际游戏资料统一见 [上架资料](publishing/STATUS.md)。

固定战场与角色动作追加优化见 [方案](docs/design/garden-motion-2026-10-24/01-plan.md)、[验证记录](docs/design/garden-motion-2026-10-24/02-validation.md)。角色采用八方向四步态的 2.5D 图集，步伐按实际位移推进，开火反馈读取真实普通射击角度；镜头不跟随玩家。横屏将触控区放在两侧。`node tests/motion.browser.mjs` 检查真实输入下四边移动、固定投影、步态、射击与暂停。

鼠标/手机输入与战斗首页更新见 [方案](docs/design/garden-input-home-2026-10-24/01-plan.md)、[验证记录](docs/design/garden-input-home-2026-10-24/02-validation.md)。Web 使用 Pointer Events 和指针捕获统一鼠标、触摸、取消及画布外松手，原生小游戏保留 Cocos 触摸路径。手指可从提示、战场、状态栏或底部留白开始滑动，第二指操作冲刺或技能。仅在存活、可命中、射程内目标存在时自动开火，自动连射也检查目标；显式手动瞄准接口保留。`node tests/pointer.browser.mjs` 覆盖鼠标与触摸切换。

dev 整合继续保留共享 H5 奖励 provider 和广告遮罩切后台的生命周期处理；补给与失败续战可选，仅完整观看发奖。素材与验收边界见 [上架资料](publishing/STATUS.md)，合并验证见 [dev 交付记录](docs/design/garden-input-home-2026-10-24/03-dev-delivery.md)。
