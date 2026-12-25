# 零域 · NULL RANGE

在连续山地空域驾驶三种战机。六个单人任务训练追击、回收、护航和精英战。「空中对决」提供陪练、同机轮流和 90 秒联网交锋。首页可直接出击、选关、进机库和对战。底栏直达任务与签到、补给、商店、背包、战友、信箱、排行和中队。点击左上角的飞行员徽章可管理档案。右上角依次为隐私政策、手册和设置。

联网版首次进入自动连接游戏访客档案，不打开模式选择框，不写入用户同意记录。保留老玩家明确选择的本机模式。灵敏度支持点按和连续拖动，范围 0.50× 至 1.50×，变化时预览，抬手保存，取消手势还原。

[本轮方案](docs/design/sortie/README.md) · [交互总图](docs/design/sortie/atlas.html) · [实战验收](docs/design/sortie/validation.md) · [发布记录](publishing/STATUS.md)

![山地空战](publishing/gameplay/screenshots/sortie-01-pursuit.png)

Game ID `vibeJam-myself-nullrange`、包名 `null-range-mobile-cn`、独立入口 `/games/vibeJam-myself-nullrange/index.html` 和 `dist/` 保持。旧 Vite/Three 原型可从 `8c4c821addb627e4196ccdc0b9437475e4b60f47` 找回，不是生产入口。

## 任务与机体

| 任务     | 实际决策与胜负                                                                             |
| -------- | ------------------------------------------------------------------------------------------ |
| 晨雾巡航 | 三段短教学；转向/散热/锁定，六敌清除即胜                                                   |
| 山脊截击 | 三批信标与护航；可先清护航再追信标，长按加速缩短接敌；信标越过35000m即失败                 |
| 回声回收 | 四组巡逻，每回收三份激活下一组；十二份全部回收才胜，目标残骸不超时消失                     |
| 峡谷护航 | 沿五点路线守护真实运输机；航程激活五波，运输机失去280机体即失败，安全抵达终点即胜          |
| 交叉火网 | 五组左右交替的截击/游击/重机组合；清空立即推进，不用定时空等                               |
| 终光决战 | 精英在2/3、1/3机体阈值进入新阶段；护航存在时精英护盾免伤，清护航后攻击核心，齐射随阶段变化 |

| 机体         | 解锁         | 巡航/加速m/s | 转向rad/s | 机体/护盾 | 单发热量/导弹 |
| ------------ | ------------ | ------------ | --------- | --------- | ------------- |
| Falcon 战隼  | 初始         | 240/380      | .72       | 100/70    | .105/6        |
| Kestrel 红隼 | 完成山脊截击 | 280/440      | .95       | 75/48     | .120/5        |
| Warden 守望  | 完成峡谷护航 | 215/350      | .58       | 145/100   | .074/8        |

纯规则正常输入解锁链样本：25.30 / 105.35 / 157.90 / 156.25 / 348.85 / 235.83 秒。前两关用Falcon，中两关用Kestrel，末两关用Warden。驾驶策略、浏览器实际结果和限制见[本轮验证](docs/design/airspace-2026-10-30.md)；[TEST_REPORT](TEST_REPORT.md)保留历史批次。这些是具体策略的实测值，不保证所有玩家/机型均为同一用时。

## 操作、成长与反馈

起飞海拔1600m，飞行上限6000m。49块地形覆盖10752m见方的活动区域，沿固定世界坐标补入下一组山岭；外圈同源粗网格覆盖23040m，雾化终点10000m，可接近、越过和回看山体。宽阔主山体承托平滑支脊、山鞍与山脚，避免将整片高度场折成薄墙；低坡草地、裸岩、碎石坡、阴坡积雪按高度与坡度混合，树木和石块固定贴地。岩石照片只提供近处微弱细纹，随距离淡出，避免大面积重复印记。海拔与离地高度分别显示。机身触地/触水立即撞毁，短暂爆炸碎片后结算；近地预警不自动拉机。锁定框跟随实际目标；黄色菱形标记主目标，红框标记敌机，显示真实公里距离、射程与接近提示，紧急告警优先。导弹无锁定时显示“待锁定”，耗尽后提示接近使用机炮。雷达半径6000m。

- 左摇杆驾驶/升降，右侧长按开火/加速、点按导弹/扫描。键盘 WASD/方向键、空格、Shift、E、Q、Esc 补充。脉冲前方12°/1800m辅助瞄准；导弹25°/3200m锁定；目标和弹道须有地形视线。
- 三类 AI 分别追击后脱离、侧向绕飞、蓄能重机通场；18°前射角限制，精英三阶段齐射。动态波次的新生目标使用安全的前后位置，死亡敌机不再移动/射击。
- 扫描6秒/冷却10秒，900m内吸引残骸，回收补盾20、能量25与分数50。任务HUD展示真实回收数/逃逸百分比/运输机血量与航程/精英阶段，导航菱形指向实际对象。
- 命中十字、破盾、销毁碎片、回收光点、重机蓄能、近地提示与加速视角均来自真实事件。复用10类原创音效；固定32个FX节点，弹丸/敌机/残骸复用池。减弱动态关闭镜头偏移、FOV变化和命中闪烁，不改变规则、计时或暂停。
- 正常胜利记录任务最高分、星级与最快用时，解锁后续任务和机体。金币、签到与装扮由独立账户管理。本机和联机不合并余额。单人补给在渠道支持时可自愿观看激励，获得护盾和导弹后切换为练习。练习、开发试玩和失败均不解锁成长。
- 保留 `nullrange-progress-v1` 键，schema升级为2；v1/旧best与muted只迁移合法数据，不从旧分数发明胜场。每次写入重新读取并只修改明确字段，Web Locks串行跨页写入；损坏/未来版本/读取失败拒绝覆盖，存储不可用时本次会话仍可推进。
- 手机横屏，竖持旋转完整画布与触控；Web CSS物理安全区只映射一次，原生使用系统安全区。双指取消、拖出、旋转、失焦/后台暂停、设置返回及退出清理保持。没有浏览器全屏入口。
- [统一开发模式](../../../docs/game-dev-mode.md)默认关闭，启用可自由预览/试玩六关三机型，`__nullrange.snapshot()`仅返回脱离状态的只读数据。正式模式的诊断可通过既有 `SmallGamesDev.inspect().game`读取，不改变开关或游戏状态。

## 构建与验证

Node 24.21.0 / pnpm 12.6.0，现有锁定依赖，真实 Creator 默认 `D:/tools/cocos/CocosCreator.exe`，`COCOS_CREATOR`可指定3.8.8。

```powershell
pnpm --filter null-range-mobile-cn typecheck
pnpm --filter null-range-mobile-cn build
pnpm --filter null-range-mobile-cn test
pnpm --filter null-range-mobile-cn test:browser
# 游戏目录内：默认正式模式实际输入战役链（较长，按需运行）
node tests/campaign.browser.mjs
```

`dev`/`preview`只服务已构建dist，默认43170；报告/日志放忽略的`reports/`。`tests/campaign.test.mjs`以普通Controls验证全链，独立边界测试可设置fixture但不作为自然可玩证明。

`NULLRANGE_PREBUILT_DIR`制品必须含真实dist、build-info与cc.d.ts；sourceHash、逐文件哈希、声明与Creator身份不符均拒绝。首次资源导入修改meta时需再次构建，不能绕过指纹保护。根声明缓存/缺失时真实安装声明回读保护继续保留。

## 实现与资源归属

- `core/content.ts`：唯一任务/机体目录、目标union、条件波次与配置校验；没有按任务ID写六份规则。
- `core/rules.ts` 提供飞行、开火与碰撞规则。`core/duel.ts` 和服务端复用同一套对战模拟，按输入推进双方，战绩由服务确认。
- `core/progress.ts`：v2迁移/显式字段写入/解锁/幂等；`presentation.ts`：安全区、雷达、导航、目标文案与星级。
- `NullRange.ts`：页面、正常模式门禁、存档写锁、音频、生命周期；`FlightInput.ts`：保留既有双拇指与键盘取消逻辑；`UI.ts`：原生Sprite图卡/Graphics/Label；`World.ts`：Prefab、摄像机、地形与池化反馈。
- 21个GLB总65,920面/6,640,468字节。新Kestrel3272面、Warden3816面，三机型有独立外形、喷口和8点碰撞采样。原19模型及其树林LOD、岩壁/NASA月面均保留。实际GPU计数见报告，不能当作手机FPS结论。
- [art/README.md](art/README.md)及manifest保存原创Blender生成器/可编辑源/哈希，运行GLB只存在`assets/resources/models`；Creator唯一路径仍为`models/<name>/<name>`。Hyper3D未下载。
- `art/sounds/` 保留十种原始音效。`scripts/sound-bank.mjs` 校验采样与音量，`scripts/prepare.mjs` 准备场景和资源。地形、金属、尾焰与翼尖凝迹见[美术来源](docs/design/sortie/art.md)。

TapTap 发布从仓库根目录指定 `SMALL_GAMES_BUILD_PROFILE=vibeJam-myself-nullrange` 后运行 `pnpm build:games --target taptap-h5 --build-type production`。包和参数记录位于 `outputs/platform-packages/taptap-h5/`。微信联调改用 `--target wechat-minigame --build-type test`。
