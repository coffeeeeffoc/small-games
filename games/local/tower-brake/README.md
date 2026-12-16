# 穿云落星 · 云朵游乐园

**4.0.0**　[从开发版大厅进入](https://coffeeeeffoc.github.io/small-games/dev/#/games/tower-brake) · [直接试玩 Web 版](https://coffeeeeffoc.github.io/small-games/dev/games/tower-brake/index.html)

[交互总图](docs/design/dream/atlas.html) · [逐页实拍与动作对照](docs/design/dream/review.html) · [伙伴清单](docs/design/dream/characters.md) · [验收和限制](docs/design/dream/validation.md) · [角色短片](publishing/promo/videos/dream.mp4)

![遇见栗栗、糯糯、团团和柚柚](docs/design/dream/screens/overview.webp)

栗栗从塔尖蹲身起跳，张臂下落，速度升高后俯冲。左右拖动塔身，让它穿过瓦檐的缺口。踩瓦会弹起，红刺会结束本次下落。金铃标记缺口正中，每次正中加 50 分。雷达显示下一层落点。风影响转角，鸟、云雾和雨雪只影响画面。

- **转塔与自救**　触屏或鼠标拖动，键盘用左右键或 A / D。底部刹车或空格悬停 0.8 秒，连穿三层补回。下落时点左下云跃或按 ↑ 再跳，收集三枚铃恢复。Esc 暂停单机，首次操作可跳过提示，也可在设置重看。
- **30 关**　前五关每关 24 层，之后每五关增加 6 层，第 30 关为 60 层。四章依次为星际空间、稀薄大气、中层大气、表层大气。逐步加入护盾、活动檐、侧风、加速、刹车补给和缓降。通关得一星，连穿六层、至少半数穿越命中金铃各加一星。每局关卡可免费续关一次。
- **无尽**　每 72 层为一段，末 24 层在相邻天空之间过渡，无尽不续关。
- **风铃竞速**　两档单机陪练、联网公开房和随机匹配。双方各自控制塔身，共用第 3 关的 24 层路线。联机限时 90 秒，双方完成看用时，否则比较进度和金铃，竞速不改主线或排行。左侧对手只作显示。两人需独立旋转视角，同一部设备可选「同机双人」，两人各有 90 秒，接手后点准备再计时。
- **本机进度**　沿用旧关卡 ID 和解锁。H5 从旧 localStorage 读取并迁至 IndexedDB，微信用平台存储。新路线首次取得星级时保留旧路线个人纪录。存储不可用时可继续体验，清除数据会丢失本机进度。好友挑战和开发试玩不解锁普通关卡。
- **伙伴**　点首页宝宝轮换轻拍回应。伙伴小屋可预览全部 29 个动作，也可免费用所选角色试跑一局。栗栗初始可用，垂耳兔糯糯、熊猫团团、小狐柚柚分别需要 6,800、9,800、12,800 金币。确认购买后永久解锁，再点「一起出发」换人。试跑从暂停或结算回到原伙伴详情，不消耗补给，不发金币或改关卡、成绩。
- **旅程和同行**　头像可看等级、加成和金币明细。单人结算按穿层、收铃、有效时长、通关累加经验。旅程每升一级送 100 金币和一份补给。旅程等级与有效时间增加基础结算金币，最多 +30%。各伙伴单独累计同行经验，增强羽毛、沙漏和磁铁。伙伴基础能力相同。
- **金币和补给**　签到、每日和每周心愿、成长里程碑、两封初次与更新信件、幸运转盘和单人结算都能获得奖励。自然日和周一按北京时间 0 点切换，未领周期任务到期作废。转盘每格概率 1/6，每日免费一次，还能确认花 120 金币加转一次。护盾、羽毛、沙漏、磁铁、弹跳星星和备用风铃可在商店购买，行囊选中一件，下次普通单机关卡或无尽开局才扣除，开局前可撤销。
- **可选激励**　信箱每天可完播一次领 160 金币，暂停时刹车已空可完整观看一次补满。未配置有效广告位的包隐藏入口。结算和完播入账发生本机写入冲突时可原页重试。补给局可开下一关，不能上正式榜或刷新个人最佳。试跑、练习、好友挑战和竞速不发单人经济奖励。
- **存档边界**　旅程、角色、签到、信箱和行囊独立保存在本机。浏览器不同站点、不同客户端之间不互通，清理存储会丢失进度。多人联机沿用原验证规则。

## 双人同步

本机按 120 Hz 运行规则，输入立即生效。联机通常约每 190 ms 批量发送带序号的旋转、刹车、云跃及步数。Runtime 复算后返回双方状态。自己从确认点重放未确认输入，偏差超过阈值才修正。对手按最新有效样本在本机模拟，最多外推 350 ms。小偏差平滑收敛，跨过三层以上直接复位，丢弃过期样本。断网限时预测，丢确认沿用原序号重试，服务端判定成绩与结算。

沿用共享身份和房间服务，按 `tower-brake` 隔离。上线需同步更新客户端、Runtime 的 `tower-ranked-v3` 与 `tower-race-v1`，并开通对应入口。房主可分享公开号码，接收者从竞速页确认加入。普通局不会被回前台的新邀请打断。未提供私密房、私聊或进程重启后恢复座位。历史设计见[风铃云塔](docs/design/cloud-temple/README.md)。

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
pnpm build:games --target taptap-h5
pnpm --filter @coffeeeeffoc/tower-brake build:bilibili
```

| 渠道 | 构建变量和验证入口 |
| --- | --- |
| 微信小游戏 | `TOWER_BRAKE_WECHAT_APP_ID`、`TOWER_BRAKE_WECHAT_AD_UNIT_ID`。在线测试接入 HTTPS 测试服务，正式包还要核对生产地址、合法域名与小游戏身份。 |
| TapTap H5 | `TOWER_BRAKE_TAPTAP_AD_UNIT_ID`。独立 ZIP 使用本机成长与离线玩法，解压后运行 `node tests/taptap.mjs <无广告包的dist> [有广告测试包的dist]`。 |
| B 站小游戏 | 首次构建先按仓库执行 `node games/local/carding-car/scripts/setup.mjs --bilibili`，使用官方扩展 1.0.3。指定 `TOWER_BRAKE_BILIBILI_APP_ID` 与可选的 `TOWER_BRAKE_BILIBILI_AD_UNIT_ID`。成品为 `build/bilibili`，未配置身份时仅限预览。用无广告包运行 `node tests/bilibili.mjs` 检查浏览器模拟的 WebView 路径。 |

各渠道需使用对应游戏的真实配置。未配置广告位时保持空值。带测试替身的自动化不会发起真实广告请求。

用微信开发者工具导入输出目录下的 `wechat-minigame/tower-brake-no-ads-online`。双浏览器验证在游戏目录设置上述 API 变量后运行 `node tests/race.browser.mjs`。模拟器专项 `node tests/wechat.mjs` 在本机开发者工具里打开独立的临时副本，复制自 `build/wechatgame`。

- `engine.mjs`、`levels.mjs`、`progress.mjs` 由准备脚本同步至 Creator，服务端直接复用规则。
- `assets/scripts/TowerBrake.ts` 管理流程、输入与存档，`TowerUI.ts` 绘制控件，`TowerWorld.ts` 和 `Sprout.ts` 管理三维场景和关节动作，`Race.ts` 负责竞速同步。
- `startup/host.js` 连接 Web，`startup/wechat.js` 按配置选择微信或 B 站宿主。H5 支持校验源码、引擎和文件摘要后使用 `TOWER_BRAKE_PREBUILT_DIR`。

[当前上架资料](publishing/STATUS.md) · [旧版设计与记录](docs/design/cocos-2026-10-22/README.md)
