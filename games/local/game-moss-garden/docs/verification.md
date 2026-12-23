# 一行一只兔验证记录

新版 2.0.0 的[验收记录](design/moon/validation.md)包含五档生产包触控、旧档隔离、激励提示和原生预览结果。[上架进展](../publishing/STATUS.md)独立维护。

## 苔光花园历史记录

2026-10-21 千关扩展、开发任意选关和激励提示已通过29项规则/状态测试、26组游戏浏览器流程和10组开发模式检查。最新结果、截图及真实平台验证边界见[千关扩展验证](design/expansion-2026-10-21/verification.md)。下文保留历史版本记录。

2026-10-11 关卡和移动端界面改版通过 17 项规则/存档检查、生产构建、14 组普通流程浏览器检查和 7 组邀请/分享/广告检查。包含五章浏览和锁定、主页继续关卡号、暂停选关后恢复原棋盘与计时、结算通关号、已完成关卡重玩、最后一关入口、刷新存档、手势取消、全屏及开发试玩隔离。`320 × 568` 选关和结算控件的实际热区不小于 44 CSS 像素。

最新验证环境为 Node `24.21.0`、pnpm `12.6.0`，Chromium `151.0.7922.173` 手机尺寸触屏模拟；不是手机真机测试。机器可读结果见 [普通流程报告](https://github.com/coffeeeeffoc/small-games/blob/57f0f85a9c69231108b1a2e172cb38993206985b/games/local/game-moss-garden/docs/design/mobile-levels-2026-10-11/actual/browser-report.json) 和 [邀请与分享报告](https://github.com/coffeeeeffoc/small-games/blob/57f0f85a9c69231108b1a2e172cb38993206985b/games/local/game-moss-garden/docs/design/mobile-levels-2026-10-11/actual/publishing-browser.json)，实际截图和效果图对照见 [本次设计说明](https://github.com/coffeeeeffoc/small-games/blob/57f0f85a9c69231108b1a2e172cb38993206985b/games/local/game-moss-garden/docs/design/mobile-levels-2026-10-11/README.md)。新增导航在生产 iframe 的同源沙箱验证宿主中以触屏输入走通；真实 Shell 兼容由最终候选的既有本游戏入口门禁复核，不将该验证宿主称为真实 Shell，也不将本地检查等同于线上 CI/Pages 发布。

以下保留初版验证记录。

浏览器回归使用生产构建和系统 Chromium，测试文件为 [tests/browser.mjs](../tests/browser.mjs)，机器可读结果为 [browser-report.json](./design/browser-report.json)。从游戏目录运行：

```sh
pnpm build
pnpm test:browser
```

脚本自动启动 `vite preview` 的 `4426` 端口；也可通过 `GAME_URL` 指向已有生产预览。默认浏览器可执行文件是 `/usr/bin/chromium`，可用 `PLAYWRIGHT_EXECUTABLE_PATH` 覆盖。

2026-10-06 的最终生产回归通过全部 9 组检查，浏览器版本 `151.0.7922.173`，未发现 console 错误、未捕获异常、请求失败或资源 HTTP 错误。普通玩家提示通关正确结算，开发试玩没有记录通关或解锁玩家关卡。

验证环境为 Linux 上的无头 Chromium 浏览器模拟：手机 `390 × 844`、DPR 2、触屏输入；小屏 `320 × 568`；物理横屏视口 `844 × 390`；桌面 `1280 × 900`。截图为真实生产页面的运行截图，不是效果图，也不是手机真机测试。

| 检查范围               | 验证方式                                                                           |
| ---------------------- | ---------------------------------------------------------------------------------- |
| 主页、选关、帮助及返回 | 普通模式启动；第 1 关可选，其余关锁定；帮助返回保留棋盘                            |
| 播种和错误反馈         | 触屏放置、取回；同行冲突拒绝，状态区提示原因并累计失误                             |
| 标记和撤回             | 格内标记与取消；撤回恢复上一步；CDP 原生触屏事件拖动连续标记                       |
| 手势取消               | 触屏拖动后 `touchCancel`，存档和棋盘不提交排除标记                                 |
| 暂停、恢复和刷新       | 暂停期间计时冻结；恢复后继续计时；刷新后从主页继续原棋盘和标记                     |
| 普通通关和进度         | 仅使用玩家提示按钮完成第 1 关；保存用时、提示次数和失误；解锁第 2 关并在刷新后保留 |
| 屏幕适配               | 小屏和横屏切换不重置对局；横屏维持居中竖屏布局，格内点击映射正确                   |
| H5 全屏和设置          | 浏览器真实全屏进入与退出；设置保存后刷新仍生效                                     |
| 开发模式               | URL 开启、存储开启、URL 显式关闭优先；调试完成仅试玩、不写通关或解锁               |
| 存储降级               | 禁用 `localStorage` 后正常启动，仍可触屏播种                                       |
| 运行错误               | 收集未捕获异常、console 错误、请求失败和资源 HTTP 错误，作为失败条件               |

实际画面与 [先行效果图](./design/mobile-concept.png) 对照检查：植物纸张主题、金色光种、分区边界、底部工具和主页主要操作保持一致；游玩页没有外围品牌顶栏；暂停图标为两根等高、等宽、平行且分离的实心竖条。

| 页面或视口 | 实际截图                                                              |
| ---------- | --------------------------------------------------------------------- |
| 主页       | [actual-home.png](./design/actual-home.png)                           |
| 选关       | [actual-levels.png](./design/actual-levels.png)                       |
| 核心游玩   | [actual-play.png](./design/actual-play.png)                           |
| 暂停       | [actual-pause.png](./design/actual-pause.png)                         |
| 完成结算   | [actual-result.png](./design/actual-result.png)                       |
| 小屏       | [actual-small-320x568.png](./design/actual-small-320x568.png)         |
| 横屏视口   | [actual-landscape-844x390.png](./design/actual-landscape-844x390.png) |

本记录不代表微信、抖音、快手或 B 站开发者工具和真机验收。渠道 SDK、宿主安全区、设备音效/震动、平台审核与账号权限需要在对应平台验证。
