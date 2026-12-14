# 穿云落星 · 风铃云塔

栗栗从塔尖蹲身起跳，张臂下落，速度升高后俯冲。左右拖动塔身，让它穿过瓦檐的缺口。踩瓦会弹起，红刺会结束本次下落。金铃标记缺口正中，每次正中加 50 分。雷达显示下一层落点。风影响转角，鸟、云雾和雨雪只影响画面。

- **转塔与自救**　触屏或鼠标拖动，键盘用左右键或 A / D。底部刹车或空格悬停 0.8 秒，连穿三层补回。下落时点左下云跃或按 ↑ 再跳，收集三枚铃恢复。Esc 暂停单机，首次操作可跳过提示，也可在设置重看。
- **30 关**　前五关每关 24 层，之后每五关增加 6 层，第 30 关为 60 层。四章依次为星际空间、稀薄大气、中层大气、表层大气。逐步加入护盾、活动檐、侧风、加速、刹车补给和缓降。通关得一星，连穿六层、至少半数穿越命中金铃各加一星。每局关卡可免费续关一次。
- **无尽**　每 72 层为一段，末 24 层在相邻天空之间过渡，无尽不续关。
- **风铃竞速**　两档单机陪练、联网公开房和随机匹配。双方各自控制塔身，共用第 3 关的 24 层路线。联机限时 90 秒，双方完成看用时，否则比较进度和金铃，竞速不改主线或排行。左侧对手只作显示。两人需独立旋转视角，本版未做同屏双人。
- **本机进度**　沿用旧关卡 ID 和解锁。H5 从旧 localStorage 读取并迁至 IndexedDB，微信用平台存储。新路线首次取得星级时保留旧路线个人纪录。存储不可用时可继续体验，清除数据会丢失本机进度。好友挑战和开发试玩不解锁普通关卡。
- **可选奖励**　沿用[暂停补刹车规则](docs/design/rewards-2026-10-24.md)，只在平台可用且当前局有效、完整观看后生效。微信测试包关闭广告。

## 双人同步

本机按 120 Hz 运行规则，输入立即生效。联机通常约每 190 ms 批量发送带序号的旋转、刹车、云跃及步数。Runtime 复算后返回双方状态。自己从确认点重放未确认输入，偏差超过阈值才修正。对手按最新有效样本在本机模拟，最多外推 350 ms。小偏差平滑收敛，跨过三层以上直接复位，丢弃过期样本。断网限时预测，丢确认沿用原序号重试，服务端判定成绩与结算。

沿用共享身份和房间服务，按 `tower-brake` 隔离。上线需同步更新客户端、Runtime 的 `tower-ranked-v3` 与 `tower-race-v1`，并开通对应入口。竞速未实现进程重启返房、私密邀请、社交、商城与签到。已接入的范围和验证记录见[设计与验收](docs/design/cloud-temple/README.md)。

## 构建与验证

在仓库根目录安装工作区依赖和 Cocos Creator 3.8.8 后执行。开发服务读取实际导出的 `dist/`，修改源码后重新构建。

```powershell
pnpm --filter @coffeeeeffoc/tower-brake typecheck
pnpm --filter @coffeeeeffoc/tower-brake test
pnpm --filter @coffeeeeffoc/tower-brake build
pnpm --filter @coffeeeeffoc/tower-brake test:browser
pnpm --filter @coffeeeeffoc/tower-brake dev
```

微信测试包使用仓库配置的 HTTPS 测试地址，需先启动 Docker Desktop、本地测试服务和 SakuraFrp。可用 `TOWER_BRAKE_API_URL` 指定测试服务，用 `TOWER_BRAKE_OFFLINE=1` 改为离线。正式 AppID 通过 `TOWER_BRAKE_WECHAT_APP_ID` 提供。

```powershell
$env:SMALL_GAMES_BUILD_PROFILE = 'tower-brake'
pnpm build:games --target wechat-minigame
```

用微信开发者工具导入输出目录下的 `wechat-minigame/tower-brake-no-ads-online`。双浏览器验证在游戏目录设置上述 API 变量后运行 `node tests/race.browser.mjs`。模拟器专项 `node tests/wechat.mjs` 在本机开发者工具里打开独立的临时副本，复制自 `build/wechatgame`。

- `engine.mjs`、`levels.mjs`、`progress.mjs` 由准备脚本同步至 Creator，服务端直接复用规则。
- `assets/scripts/TowerBrake.ts` 管理流程、输入与存档，`TowerUI.ts` 绘制控件，`TowerWorld.ts` 和 `Sprout.ts` 管理三维场景和关节动作，`Race.ts` 负责竞速同步。
- `startup/host.js` 和 `startup/wechat.js` 分别连接 Web 和微信。H5 支持校验源码、引擎和文件摘要后使用 `TOWER_BRAKE_PREBUILT_DIR`。

[当前上架资料](publishing/STATUS.md) · [旧版设计与记录](docs/design/cocos-2026-10-22/README.md)
