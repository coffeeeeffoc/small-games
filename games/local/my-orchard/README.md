# 我的果园

点一下树上的果子，听一声咔哒，看它落进竹篮。卖果子，种新树，给橘子和布丁安个家。晚上六点起，果园里有星星。

## 试玩

仓库根目录执行 `pnpm --dir games/local/my-orchard dev`，打开 [本地果园](http://127.0.0.1:4179/)。鼠标或单指即可游玩，拖出松开取消。用 Tab 和回车也可以操作。第一次点树果，之后点果篮出售。点头像试装、点动物摸摸头、点果树翻图鉴，手账有签到和任务。设置可暂停、重看采摘提示、控制昼夜与声音。

每棵树每天有 12 颗果子，按设备的本地零点刷新，留在篮子里的果子不会消失。六种普通树之外，月光晶果每次采摘有 1.2% 提前发现机会，累计 36 颗必得，星蜜果累计 72 颗解锁。每日手账前三项零点重置，种三棵树奖励只领一次。视频礼物每天可选一次，完整观看得 30 金币，无可用广告时隐藏。

## 邀请

在「邀请」里打开系统分享或复制链接。浏览器地址必须是朋友可达的地址，本机 localhost 链接只在本机有效。朋友可以在自己的同版本游戏里通过「使用果园码串门」粘贴邀请链接或其 visit 参数。微信与 TapTap 使用宿主分享或剪贴板能力。邀请只包含分享时的树种、剩余果位、所选树、装扮、伙伴和光照，不含余额或账号。来访可切树、试摘、摸猫狗，离开销毁副本。没有实时同步、公开大厅或跨设备云档。浏览器存档在当前站点的 IndexedDB，原生版在当前渠道本地存储。

## 构建与验证

- `pnpm --dir games/local/my-orchard build` 产出可独立托管的 dist。Shell 入口为 `/games/my-orchard/index.html`。页面和输入均由 creator/Game.ts 驱动，Web 用 Canvas 2D 提供轻量桌面预览与 TapTap H5，两个原生包使用 Creator 3.8.8 场景、Paint 图元、触控和 AudioSource。同一份规则、素材、热区和存档结构。
- PowerShell 设置 `$env:SMALL_GAMES_BUILD_PROFILE='my-orchard'` 后执行 `pnpm build:games --dry-run` 和 `pnpm build:games`。使用项目本机 Creator 与 TapTap 官方转换插件，默认离线测试包、无正式广告位。各平台独立变量见根目录 game-build.local.mjs。输出在 outputs/platform-packages。正式应用需使用本游戏自己的 AppID 与广告位。
- 在游戏目录执行 `pnpm test` 和 `pnpm test:browser`。使用本机 Chrome 时可设置 `$env:ORCHARD_CHROME='1'`。浏览器测试读取 dist，先构建。开发面板的「切换试种」临时体验全树与装扮，再次点击恢复原进度。运行 `node sounds.mjs` 可用 FFmpeg 重制原创音效和音乐。

[交互设计](docs/design/README.md) · [可点击总图](docs/design/atlas.html) · [美术来源](docs/design/prompts.md) · [上架资料](publishing/STATUS.md)
