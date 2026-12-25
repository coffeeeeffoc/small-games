# 灰烬防线 / ASHFALL FRONT

横屏双摇杆射击。单人战役保留 23 个战区、地上平台和地下通道。双人阻击按同一地图和时间挑战，可选陪练、同机轮流和联网对战。「战团军需」连接任务、补给、装扮、战友、通信和战绩。首次使用有分步提示，设置里可以减少动态反馈。

[本轮方案](docs/design/sortie/README.md) · [交互总图](docs/design/sortie/atlas.html) · [实战验收](docs/design/sortie/validation.md) · [发布记录](publishing/STATUS.md)

![工业战区实战](publishing/gameplay/screenshots/sortie-01-detonation.png)

## 运行

仓库根目录使用 Node 24.21.0、pnpm 12.6.0：

```sh
pnpm --filter @coffeeeeffoc/ashfall-front dev
pnpm --filter @coffeeeeffoc/ashfall-front build
pnpm --filter @coffeeeeffoc/ashfall-front test
pnpm --filter @coffeeeeffoc/ashfall-front test:browser
pnpm --filter @coffeeeeffoc/ashfall-front typecheck
pnpm --filter @coffeeeeffoc/ashfall-front package:taptap # Windows PowerShell/.NET
```

开发入口为 `http://localhost:4467`；构建产物在 `dist/`。浏览器检查可通过 `PLAYWRIGHT_EXECUTABLE_PATH` 指定 Chromium。

左下摇杆控制左右移动与上下攀梯；右下射击摇杆拖动控制360度射击方向，跳跃和冲刺位于右手操作区。未指定瞄准方向时沿角色朝向水平射击。A/D或左右方向键移动，W/S或上下方向键攀梯，空格跳跃，Shift冲刺，I斜上、J水平、K斜下射击；鼠标可自由瞄准。快速松手保留已接受的一发及方向，取消单指只释放该触点，暂停/失焦清除全部输入。Creator landscape适配负责竖持整页旋转及输入映射；没有浏览器全屏控件。844×390、568×320和390×844是验收尺寸。

TapTap 发布使用仓库根目录的 `SMALL_GAMES_BUILD_PROFILE=ashfall-front` 和 `pnpm build:games --target taptap-h5 --build-type production`。选取 `outputs/platform-packages/taptap-h5/game.zip`，检查同目录的 `build.json`。仅用 `dist/` 或历史脚本生成的本地包不代表渠道配置。

正常通关解锁后续战区，刷新保留进度。每次行动重新选择改装；仅从首关完成全部战区计入最佳时间。`?dev=1` 使用仓库公共开发面板，跳关、补血均标记试玩，不写入正常奖励。只读快照不改变游戏状态。

暂停页突出继续战斗，帮助/设置独立返回，重开/离开需确认；失败页重试本关或返回主页。重试保留当前战区与已获得改装，不计无重试的最佳时间。普通守军随路段进入视野激活，各阵地仍按序接通，Boss保留前置条件；增援从前方进入，远离当前阵地不再积压后方增援。

每处中继路段包含地下通道、攀梯平台和装甲炮台。非Boss敌人在首次开火前保留至少1点生命，并显示迎击护盾；开火后可正常击杀。完成全部中继、击败本关拆解者并清场后，右侧出口开放，到达出口才结算与解锁。地图箱子和击杀掉落可获得散弹枪、三连发、喷火枪、机关枪、小型炮及加特林，弹药耗尽后恢复无限弹步枪。

战役升级有免费选项。渠道存在可用广告位时才展示自愿强化、补给或续战。只有本局完整观看回执能发放一次奖励。退出和重新开始会使旧请求失效。辅助局不计最佳成绩，公平对战不开放增益。

`window.Ashfall.snapshot()`全模式只读，含ready/creator/screen/run/controls；controls坐标为CSS像素，供真实Creator触控测试。`window.Ashfall.dev(action,value)`仅公共dev开启存在，修改均隔离为试玩。`scripts/prepare.mjs`同步纯规则与meta，`scripts/build.mjs`调用真实Creator，`ASHFALL_FRONT_PREBUILT_DIR`须包含源码匹配dist和cc.d.ts；指纹包含共享奖励/开发模式/工具链与离线烘焙源。首次导入生成meta若改变输入须重建，不标记旧制品有效。

源码指纹统一 SVG 等文本输入的 LF/CRLF 换行，保证 Windows Creator 制品可在 Linux Pages 校验；文本实际内容与二进制字节仍参与校验。修改指纹实现后须用 Creator 重新生成制品，不能只修改制品记录。

## 结构与验证

- `src/core.mjs`：与 DOM 无关的固定步长规则、伤害、碰撞、升级和结算。
- `src/weapons.mjs`：七种枪械配置，包括射速、散布、连发、火焰穿透、炮弹爆炸、预热和弹药。
- `src/levels.mjs`：稳定关卡 ID、地形、波次、奖励、解锁与内容校验。
- `src/duel.mjs` 和 `platforms/competition/sortie/` 处理限时对战、联机和本机档案。`src/render.mjs` 保留早期离线制图用途。
- `assets/scripts/Ashfall.ts`、`FrontView.ts`：Creator页面、Sprite/Graphics/Label、多点输入、AudioSource与生命周期。
- `src/host.mjs`、`progress.mjs`：Game Host 兼容存储端口、存档校验及内存降级。
- `src/rewards.mjs`：奖励资格、当前局/关身份、严格完成及幂等。
- `tests/`：规则、存档与生产构建真实多点触控流程。

产品方案、实施前效果图见 [docs/design](docs/design/design.md)。实际浏览器截图与结果见 [docs/qa](docs/qa/verification.md)。本次交付 H5 独立入口及 Shell iframe；桌面 Chromium 的手机模拟不代表物理设备或原生小游戏平台验收。

早期战役方案和历史验证保留在[战役设计](docs/design/cocos-campaign.md)。新版媒体与渠道进度见上方发布记录。

2026-10-25 控件与遭遇修正：[设计与效果图](docs/design/controls-2026-10-25.md)、[当时验证与画面](docs/qa/controls-2026-10-25/verification.md)。

2026-10-26 双拇指分区与主题图标：[操作布局](docs/design/two-thumb-controls.svg)、[当时验证与画面](docs/qa/two-thumb-controls/verification.md)。

2026-10-27 战斗、地下路径与双摇杆改版：[设计](docs/design/combat-expansion-2026-10-27.md)、[验证](docs/qa/combat-expansion/verification.md)。
