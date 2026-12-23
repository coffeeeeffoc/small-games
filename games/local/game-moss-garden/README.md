# 一行一只兔

一款竖屏逻辑解谜游戏。每行、每列、每块同色草场各放一只兔，彼此不能紧邻，斜角也不行。保留《苔光花园》原有的 1000 道唯一解谜题、关卡编号、分享参数与 `moss-garden` 身份。

[上架进度和素材](publishing/STATUS.md) · [设计说明](docs/design/moon/design.md) · [交互总图](docs/design/moon/atlas.html) · [改版验收](docs/design/moon/validation.md) · [素材来源](docs/design/moon/art.md)

## 玩法与进度

- 主线有 167 章，从 4×4 到 8×8。点空格放兔，点兔子取回。切到排除可以连划做记号，一次撤回整笔。手册可重播示范或进入四步带练。普通闯关可开启禁放圆点，同色字母在各模式可用。
- 每局第一次提示免费。配置了激励位的渠道可在确认后完整观看，获得一次纠错或落子。闯关不消耗体力。结算可按未撤回的棋盘记录复盘最近 100 步。选关页保留首过成绩，按提示、失误、耗时的先后顺序显示个人最佳。
- 每日一题按北京时间零点更换。每日题和竞速禁用提示及自动排除，保留主线现场。陪练按所选档位的固定节奏计时。双人同机轮流解同一题，每人三分钟，交接时隐藏第一人的解法。好友分享是独立的同题链接，目标为对方自报数据。
- 签到、每日、周常、成长任务与转盘提供星光和装扮。星光用于外观和额外转盘机会，无现金购买或兑换。装扮只影响表现，购买和装备分两步完成。设置含面板配色、转场、动效、背景音乐、音效、震动与重看引导。
- 本版采用设备本地进度。H5 将旧版 `moss-garden.save.v1` 读取迁移至 IndexedDB，保留旧键，在同一事务中比对存档修订号后写入。存储不可用时仍可解题。原生继续使用 Game Host 存储。换设备或清除站点数据不会恢复进度。

## 开发和验证

在仓库根目录用 Node.js 24 和 pnpm 12 执行。

```powershell
pnpm --filter @coffeeeeffoc/game-moss-garden dev
pnpm --filter @coffeeeeffoc/game-moss-garden build
pnpm --filter @coffeeeeffoc/game-moss-garden test
pnpm --filter @coffeeeeffoc/game-moss-garden test:browser
```

开发入口为 `http://localhost:4426/?dev=1`。任意选关、直接完成与下一关试玩不解锁主线。开发工具只在允许的构建启用。普通入口 `?dev=0`。静态题库见 `src/content.ts` 和 `src/generated-levels.ts`，生成器保留在 `scripts/generate-levels.mjs`。规则层不依赖 DOM，Web 与原生共享 Controller、画面、输入和本地成长逻辑。

## 渠道

```powershell
$env:SMALL_GAMES_BUILD_PROFILE = 'moss-garden'
pnpm build:games --dry-run
pnpm build:games
Remove-Item Env:SMALL_GAMES_BUILD_PROFILE
pnpm minigame:build --game moss-garden --platform wechat --preview
pnpm minigame:build --game moss-garden --platform douyin --preview
pnpm minigame:build --game moss-garden --platform bilibili --preview
pnpm minigame:build --game moss-garden --platform kuaishou --preview
node scripts/native-game-smoke.mjs --standalone --game moss-garden
```

TapTap 正式 H5 固定交付到 [game.zip](outputs/platform-packages/taptap-h5/game.zip)，包内入口 `dist/index.html`。产物和 [build.json](outputs/platform-packages/taptap-h5/build.json) 由构建器生成，未入库。解压后可在游戏目录设置 `MOON_DIST` 指向解压出的 `dist`，用 `node tests/expansion.browser.mjs` 检查发布配置和模拟激励，再用 `node tests/moon.browser.mjs` 检查交互。

原生预览包在 `apps/shell-minigame/dist/<platform>/moss-garden/`。正式构建须使用对应 AppID 和实际广告位，原生 SDK 模拟无法证明真机能力。图像和音频在 `assets/moon/`，Vite 与原生仅发布本版素材。历史 `public/moss-garden-audio/` 未装入本版。
