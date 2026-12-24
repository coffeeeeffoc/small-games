# 外滩漫游

从河南中路沿南京东路走向江边，抬头认钟楼，或过外白渡桥去北岸。自由漫游与各类挑战共用同一座城市。可以先逛一段再选玩法，十二个单人挑战均可直接进入。

[城市与玩法设计](docs/design/city/README.md) · [49 个交互页面](docs/design/city/atlas.html) · [地理数据、来源和误差](docs/design/city/geography.md) · [实录和上架资料](publishing/STATUS.md)

## 第一次玩

- **自由漫游**　从地图选地点，决定步行或直达。试试听声辨位，集齐四处足迹还可看烟花。H5 可在游戏地址后加 `?route=shopping` 从河南中路出发。另有 `architecture`、`bridges`、`skyline` 和各地点的独立入口。
- **侦探破案**　翻看物件两面，拖动时间轴找变化，判断去向，沿街找寄存箱并转动三位锁扣。
- **人群追踪**　按衣着与背包辨认目标，保持距离。看见回头预警要及时停下并按住隐蔽，最后冲刺截停。
- **异常搜寻**　转身、靠近或变焦看细节，标记不合常理的物件。辅助练习和正式成绩分开。
- **瞬间记忆（双人对决）**　记住物品的位置，在变化后抢先判断。可与电脑练习、同屏轮流、邀请朋友入房或快速匹配。

桌面用 WASD 行走，拖动画面或用方向键环顾，滚轮变焦。Shift 冲刺，Q 隐蔽，空格或 E 互动，M 看地图，G 切换玩法，P 暂停。设置可调灵敏度、声音和画面。单人挑战遇到长时间画面中断会自动暂停。联机对决不因单方离开前台而暂停。

触屏时，按住画面任意空白处拖动就能走。也可以直接按住左下摇杆的方向箭头，拉回圆心或松手停步。按住右侧「环顾」拖动转身，边走边看时用另一根手指拖动画面。静止时双指捏合缩放。

在中山东一路过街请走斑马线。走到路缘会看到最近入口的相对方向和距离。碰到挡墙先找台阶，遇到扶手从两端绕过。需要连续指路时，打开街区图，选好地点后点「步行导航」。

## 场景和玩法如何分开维护

- [街区与规则](src/night/trail.mjs)用米制坐标描述岸线、街道和地标。地图与任务通过地点 ID 查询路线、距离和方位。改线时重新寻路，任务沿可达路线取样。更换立面、光照和装饰不会改判题逻辑。新增挑战类型需一起维护判定、操作、回放、引导和服务端校验。
- [场景](src/night/renderer.ts)在进入前准备静态路网、立面、行人共用纹理及江面。走动和转身期间无需再下载建筑。约 6.6 公里是全部步行边的累计长度。建筑细节、高度和部分过街连接经过简化，场景不可作为现实导航。
- [H5 入口](src/night/web.mjs)和[微信入口](native/wechat.mjs)共用场景、玩法和界面。运行服务按同一规则复验正式成绩。账号、好友、房间、排行、任务、装扮和背包接入共用服务。未配置服务时可本机游玩。

## 开发与复验

1. 游戏目录运行 `pnpm dev`。改地理数据后按[复验步骤](docs/design/city/geography.md)重新导出地图与地点卡。
2. 执行 `pnpm test`、`pnpm build`，再以 `pnpm preview --port 4197` 提供构建结果。浏览器用例可用环境变量 `GAME_URL` 指定地址。运行 `pnpm test:browser`、`pnpm test:mobile`、`node tests/night-browser.mjs streets`、`pnpm test:routes`、`pnpm test:performance`，也可分别用 `node tests/night-browser.mjs cases`、`tail`、`puzzles` 复验三组挑战。
3. 在仓库根目录用 PowerShell 设置 `$env:SMALL_GAMES_BUILD_PROFILE='travel-bund'` 后运行 `pnpm build:games`。微信开发者工具导入 `outputs/platform-packages/wechat-minigame/game/`，TapTap H5 使用 `outputs/platform-packages/taptap-h5/game.zip`。默认联机测试配置关闭激励广告。微信未配置专用 AppID 时使用游客模式。
4. 参照[本地演练环境](../../../docs/operations/local-game-rehearsal.md)部署测试包并在本地后管启用本游戏。将 `GAME_URL` 设为本地隧道的 `/games-test/play/travel-bund/` 完整 HTTPS 地址。在游戏目录运行 `pnpm test:linked`、`node tests/linked.mjs campaign` 和 `node tests/linked.mjs recovery`。会写入独立的测试访客、房间与结算记录。
5. 发布 TapTap H5 时，在上述单游戏配置下按[广告接入要求](../../../docs/operations/taptap-rewarded-ads.md)核实本应用的横屏广告位。通过 `TRAVEL_BUND_PRODUCTION_API_URL` 和 `TRAVEL_BUND_TAPTAP_H5_AD_UNIT_ID` 提供正式接口和该广告位。使用 `pnpm build:games --target taptap-h5 --build-type production --dry-run` 核实只选中本游戏、正式地址、联网和激励均开启、开发入口关闭，再移除 `--dry-run` 构建并复核 ZIP 和 `build.json`。视频机会仅在单人挑战失误用尽后出现，完整观看可恢复一次判断，继续游戏转为练习，不计榜单和奖励。

## 旧版记录 · 江风入境

以下保留原模型、原生渠道兼容工具和历史验收记录。旧包与新双端入口分开维护，原文中的主入口、请求数量和操作以当时版本为准。

2026-10-06 移动端适配：首页、漫游与菜单统一横屏，竖持手机或关闭自动旋转时自动旋转完整游戏界面。点击进入或首页路线时由该手势请求全屏；方向锁定或全屏不可用时仍可继续游览。游览设置提供全屏/退出全屏，继续漫游保留所选全屏状态。短横屏设置采用两列、固定页头和底部操作，地图、小摊与手记可触屏滚动；方向和窗口切换清除旧手势，保留场景、位置与收藏。设计和浏览器记录见 [移动端适配](docs/design/mobile-2026-10-06/README.md)。`pnpm --filter @coffeeeeffoc/travel-bund test:mobile` 检查横屏兜底、真实全屏、拒绝降级、前后台和嵌入入口。

基于根目录 `assets/bund` 的第一视角室外漫游。React 19 + React Three Fiber 9 + Three.js + Drei + Rapier，独立 Vite Game，通过 Shell 的同源 iframe 接入。

2026-10-06 照片寻景：增加四个逐关解锁的找景关卡，先看参考照片，再在城市中找到相同的江边视角并拍照确认。历史建筑增加石材错缝、檐口饰线、菱形与扇纹、砖缝、窗框和窗棂；原始、均衡、轻量模型共用装饰规则，无新增模型或纹理下载。效果图、参考照片来源与实景验证见 [照片寻景设计记录](docs/design/photo-hunts-2026-10-06/README.md)。

2026-10-06 操作修正：默认 18 m/s 高速移动、Esc 后点击场景恢复鼠标、触摸跟手环顾、滚轮和双指缩放、中文动作按钮与柔边白云。设计与验收见 [操作与天空调整](docs/design/controls-2026-10-06/README.md)。

2026-10-05 生活场景改版：新增手机首页设置入口、沉浸式游览、生活小摊、游客挥手、鸽子起飞、花箱、近处绿植、白云、飘带、接触阴影与生活手记。效果图、修正过程、Blender 模型和实景见 [设计与实现记录](docs/design/README.md)。新增完整场景验收命令：`pnpm --filter @coffeeeeffoc/travel-bund test:life`。

先前修正：图片动画首页曾延迟加载整个 3D 场景，增加柏油/花岗岩颗粒与接缝、游客实体碰撞、栏杆外连续水面；统一精修各类弹窗。进一步移除路面凸条、修复桥墩/引桥与桥面碰撞，使用自定义触摸选项，调整建筑石材、暖色侧光与近景阴影，见 [新效果图与实景](https://github.com/coffeeeeffoc/small-games/blob/57f0f85a9c69231108b1a2e172cb38993206985b/games/local/travel-bund/docs/design/revision-2026-10-05/README.md)。

最新交互修正：设置仅由按钮手动打开；内层滚动、固定关闭/完成入口、紧凑开关、分组选择与保留展开的模型说明。首页直接预览同一个实际 3D 场景，进入和返回复用镜头与资源，暂停预览按需渲染；初次打开会加载附近场景，不能再按“首页零 3D 请求”验收。见 [效果图与实景对照](https://github.com/coffeeeeffoc/small-games/blob/57f0f85a9c69231108b1a2e172cb38993206985b/games/local/travel-bund/docs/design/settings-2026-10-05/README.md)。

## 运行

在仓库根目录：

```powershell
pnpm install --frozen-lockfile
pnpm --filter @coffeeeeffoc/travel-bund dev
pnpm --filter @coffeeeeffoc/travel-bund test
pnpm --filter @coffeeeeffoc/travel-bund build
pnpm --filter @coffeeeeffoc/travel-bund test:browser
pnpm --filter @coffeeeeffoc/travel-bund test:controls
pnpm --filter @coffeeeeffoc/travel-bund test:settings
pnpm --filter @coffeeeeffoc/travel-bund test:preview
pnpm --filter @coffeeeeffoc/travel-bund test:routes
pnpm --filter @coffeeeeffoc/travel-bund test:photo-hunts
pnpm --filter @coffeeeeffoc/travel-bund test:photo-hunts:scene
pnpm --filter @coffeeeeffoc/travel-bund test:performance
```

开发/预览地址 `http://localhost:4186/`。追加 `?dev=1` 显示统一开发者面板、帧率、绘制次数、三角面数量和人物坐标，也支持 `localStorage.dev` 开关。浏览器测试自动选择空闲端口；`GAME_URL` 可覆盖目标，报告位于仓库 `.scratch/travel-bund-browser/`。

## 操作

- 电脑：WASD / 方向键默认快速移动（18 m/s，约 65 km/h），鼠标环顾，滚轮放大/缩小，空格跳上或跳下台阶，E 与附近地标或长椅交互，P 拍照，M 地图，Esc 释放鼠标，页面控件保持可点击；点击场景或“鼠标环顾”恢复锁定。鼠标锁定不可用时支持按住画面拖动转头。
- 手机：左侧摇杆默认快速移动，拖动画面跟手环顾，可同时操作；场景内双指张开放大、捏合缩小。跳跃、拍照、手记按钮均有图标与文字，无速度切换。默认横屏，竖屏视口自动旋转完整界面。
- 地图提供外滩、和平饭店、外白渡桥、陆家嘴滨江、上海中心五个落脚点。
- 日夜切换、空间化的车辆声与船笛、江风、脚步声、游船与车辆动画。
- 地标手记使用 `travel-bund.visits.v1` 本地保存。照片仅保留本次取景，需从手记下载到设备。
- 页面隐藏、失焦会暂停、清除输入并打开暂停设置，点击“继续漫游”恢复。鼠标解锁只清除当前输入，仍可点击场景工具、按住画面拖动转头或点击“鼠标环顾”重新锁定。触摸取消不会持续行走。
- 摇杆由首次按下的手指控制，额外手指不会抢走移动控制。场景内两根手指进行缩放，摇杆触点不参与缩放；缩放时暂停转头，松开后重新触摸继续转头，避免镜头突跳。触摸取消、丢失捕获和暂停会清除对应控制。
- 手机默认选择“流畅”与“轻量模型”：0.85 像素比例、单次绘制的波纹水面、低面树和合批简化建筑、一张 512 像素近景阴影图。暂停设置的画面精度控制像素比例、水面反射和阴影；独立的“模型细节”控制建筑/树几何，任何画面精度下都可以回到原模型。桌面默认“清晰”与“原始模型”。
- 地图新增三条轻量探索路线：“钟楼与旧石墙”“桥边的三段故事”“三种摩天轮廓”。每条三处，走近真实地标并收入手记后才计为打卡，界面显示下一处目标；原有收藏继续计入，无时间限制。分享邀请从下一处目标附近的既有安全落脚点开始。
- 首屏可直接挑路线出发，初始镜头朝向首个目标；漫游提示显示下一处距离和方向箭头，帮助第一次来的玩家找到风景。
- 手记可保存 1080×1350 的个人漫游纪念卡，并邀请朋友走同一条路线。系统分享取消会直接结束；不支持时复制公开链接，剪贴板也不可用时显示可选中的链接。链接只保留自身 origin/path、合法 `route=architecture|bridges|skyline` 和所选 `renderDetail=original|balanced|light`，不会携带进度或其它页面参数；重复/非法路线参数会忽略。

## 照片寻景关卡

从首页、地图或手记打开“照片寻景”，依次挑战“钟声入镜”“石墙与柱廊”“绿色屋顶”“隔江的明珠”。已通过的关卡可以重拍，尚未解锁的关卡需先完成上一关。每关从附近的安全步道出发，左上角的小照片卡可打开大图；“找景提示”按需说明地标和拍摄区域。

按快门时必须站在对应拍摄区域、地标模型已加载、人物已站稳，并让目标进入当前镜头的取景范围。地点、距离、朝向、仰角或缩放不合适时显示原因，继续寻找；正确照片进入参考图与本次照片的对比页，解锁下一关。地标收藏和小摊明信片不会代替拍照通关。

关卡配置与规则位于 `src/photo-hunts.ts`，照片由真实游戏城市场景捕获，位于 `src/assets/photo-hunts/`。这是游戏内的拍摄位置判断。四张图片总量约数百 KB，只有照片和界面资源新增；城市模型继续分块加载。进度独立保存在 `travel-bund.photo-hunts.v1`，兼容既有旅行手记；照片请下载到设备。浏览器无法存档时仍可在本次会话继续解锁。

开发模式增加四个“寻景试玩”站位动作，仅供检查镜头和参考照片；试玩照片不授予正式进度。`test:photo-hunts` 隔离 3D Scene 验证真实 App 的选关、失败反馈、四关解锁、结算、存档与旋转触屏流程；`test:photo-hunts:scene` 使用完整场景验证真实参考照片、建筑着色与物理触屏拍摄。软件 WebGL 和触屏模拟不代表真机性能或 Safari 验收。

## 资产管线

直接引用 Git 子仓库 `assets/bund/runtime/`，无需在游戏目录复制模型。首次克隆后执行 `git submodule update --init assets`。Vite 的 `publicDir` 指向该目录，开发时读取子仓库，构建时仅打包到 `dist`；Turbo 构建输入也包含该目录，资产变更会使缓存失效。普通 CI 无需 Blender。

```powershell
& 'D:\setup\Blender\blender.exe' --background --python-exit-code 1 --python assets/bund/build.py -- --no-render
& 'D:\setup\Blender\blender.exe' --background --python-exit-code 1 --python assets/bund/export-runtime.py
```

- 198 个建筑分块，按视野和附近 180 米范围加载，每次最多请求四块，近处优先；各块有独立 Suspense，后续下载不会阻塞整个场景。已访问分块保留缓存。
- 地形、岸线和碰撞资料先加载；设施分别懒加载。碰撞数据提前存在，未加载建筑不会被穿过。
- 20 位 Draco 位置量化和对数深度缓冲保留薄立面，避免远景重叠闪烁；玻璃按房间点亮，水面使用连续波纹及平面反射。
- 道路使用实体碰撞，基础地面使用解析半空间，避免公里级盒体的扫掠精度问题。跨阶采用上方净空、水平路径、落脚点三次胶囊扫掠；空格提供主动跳跃。
- 汽车渲染跟随同一个运动学刚体，靠近行人时停车；轮胎接触沥青，车身与车顶均有碰撞。
- 静止街景按 128 米街区分别实例化，让视锥剔除远处整批物件。保留全部 572 棵树与原来的位置；车辆和游船保留连续的运动索引。
- “轻量模型”每株树从 3,328 个三角面改为保留树池、树干和四色树冠的 96 个三角面，四种颜色合为一次实例绘制。城市仍加载所有地标的原始体量，0.35 米网格只聚合相近表面方向的细部；材料颜色写入顶点，单块建筑合为一次绘制，夜景仅点亮窗格。原模型、地面、台阶和碰撞数据不修改。

模型参数集中在 `src/render-settings.ts`，独立设置保存到 `travel-bund.render-detail.v1`。入口支持唯一的白名单参数 `renderDetail=original|balanced|light`；未知/重复值回退到合法本机设置或设备默认。路线分享保留当前所选模型档，朋友也可以自行调整。

若入口已有 `renderDetail` 公参，在设置里切档会把地址同步为新档、保留合法路线并清掉其它查询/hash，刷新后继续使用新档。普通无此公参的入口只保存设备设置。

| 模型细节        | 建筑聚类网格（米） | 树几何               | 视觉代价                                             |
| --------------- | ------------------ | -------------------- | ---------------------------------------------------- |
| original / 原始 | **0，完全关闭**    | 原始 3,328 三角面    | 直接使用原场景、原几何与原材料，不进行合批或几何替换 |
| balanced / 轻度 | 0.12               | 300 三角面，较细树冠 | 合并较小饰线，建筑材质合为顶点颜色，树冠为近似形状   |
| light / 轻量    | 0.35               | 96 三角面            | 更少细部与反射材质效果，降低绘制成本                 |

聚类网格是视觉细部的分组尺寸，不是定位/碰撞误差，也不保证最大视觉误差；这些参数不改变地标坐标、触发条件、地面、台阶、岸线、碰撞或安全落脚点。对建筑外观精度有要求时选择“原始”。

- 普通柏油路标高 0.02 米，路侧人行道 0.17 米；路口扣除步道交叠，步道模型与碰撞共用同一份几何。人行道也按空间分块懒加载，不增加首屏地形包的体积。
- 保留 OpenStreetMap 来源署名与 Draco Apache-2.0 授权。

## 验证

```powershell
pnpm --filter @coffeeeeffoc/travel-bund test
pnpm --filter @coffeeeeffoc/travel-bund build
pnpm --filter @coffeeeeffoc/travel-bund test:browser
```

规则/物理检查覆盖默认 18 m/s 高速移动、薄墙防穿透和栏杆防落水、多角度跨阶、跳跃落地、头顶净空、墙体与汽车阻挡、真实陆家嘴坐标下站立不下沉、资产落地与分块完整性。Chrome 回归覆盖桌面、390×844 / 844×390 触屏模拟、跳跃与疾行、双指输入与取消、五处落脚点、桥面、长椅、日夜、照片与存档、加载失败重试，并检查首屏没有请求整座城市。汽车相撞浏览器检查通过路由提供一个确定性的迎面车位，实际运动、渲染与碰撞仍使用正式代码。

报告与截图位于根目录 `.scratch/travel-bund-browser/`。真实手机的温升、持续帧率及 Safari 需真机验收。

浏览器回归支持 `PLAYWRIGHT_EXECUTABLE_PATH` 指定 Chromium，并检查三指接触时摇杆与转头仍由原手指控制。

`test:controls` 用真实 App 与 CDP 触摸事件检查横竖屏多指控制、指针捕获丢失、暂停恢复和画质设置，隔离 3D Scene，适合软件 WebGL 的云环境；它不代替完整场景的视效与性能验收。报告位于 `.scratch/travel-bund-controls/`。规则测试加载真实树 GLB，验证街区剔除保留全部位置，并使初始竖屏/桌面视锥的树三角面分别减少约 69% / 34%。

`test:settings` 隔离 3D，在真实 App 与 Chromium 原生 Pointer Lock 检查独立/iframe 的 Esc 释放、释放后的工具点击、手动设置、选项保持展开、失焦恢复，以及三种触屏尺寸下固定关闭/完成按钮。`test:preview` 使用完整生产场景，检查首页/进入的实际镜头一致、同一个 Canvas、横竖屏触摸行走/转头/取消、设置、拍照、手记和返回后暂停。报告分别在 `.scratch/travel-bund-settings/` 与 `.scratch/travel-bund-preview/`。

`test:routes` 同样隔离 3D Scene，在真实 App 检查附近地标收藏、路线进度、手机交互按钮可点击、实际 PNG 纪念卡下载、公开链接复制/取消/手动回退与重复参数，也检查模型设置与地址同步、刷新保留及分享等待期间的切档/换路线。分享请求单次执行，旧请求结束前保持锁定，迟到结果不写回旧链接或反馈。三条路线的九个目标另外与真实 `world.json` 校验；探索 UI 和纪念卡仅用 DOM/2D Canvas，没有新增模型或场景绘制。本轮未完整实走三条 3D 路线，实体机帧率和完整场景限制继续适用。

`test:performance` 使用完整生产 Scene，在 390×844、固定质量 0、Chromium ANGLE SwiftShader 中每 8 秒记录实际三角面、绘制次数和帧率，共 48 秒；统计包含水面反射等所有渲染 passes。`PROFILE_LABEL` 命名报告，`CHECK_WALK=1` 额外真实触摸走路、转向钟楼、收藏及检查桥/上海中心安全落脚点。报告在 `.scratch/travel-bund-performance/`，不会设一个假定真机通过的 FPS 门槛。

## 范围

当前为艺术化室外场景，建筑内部、驾驶及登船未开放。建筑碰撞采用外部体量，复杂内院需要单独制作。已加载分块在本次漫游中保留；若后续扩展到更大的城市，再增加显存淘汰策略。

当前交付支持 Web / H5 浏览器。React Three Fiber、DOM 工具栏、Pointer Lock 与 Web Audio 依赖浏览器运行环境；微信、B 站、抖音、快手原生小游戏需要独立的渲染与输入入口、资源管线及渠道验收，不能把本 Vite 产物直接标记为原生小游戏包。

## 2026-10-01 云环境验证

- 第一轮 13 项规则、物理和真实 GLB 检查通过；第二轮加入 3 项路线规则检查，第三轮加入 5 项低面/合批/水面、原始回退/资源清理、参数检查，共 21 项。TypeScript 检查与生产构建通过。
- 第三轮完整 Scene 同视口与软件渲染器比较，优化数据仅对应**画面精度 0、light 模型**：稳定三角面从 2,702,504 降为 482,080（约少 82%），绘制从 681 次降为 112 次（约少 84%）；基线末两次约 0.56 FPS，优化末两次 2.62 / 2.96 FPS。基线为第三轮改动前的质量 0，包含水面反射，不代表现在 original/balanced 两档的帧率。共享云 CPU 与加载编译会影响帧率，另一次优化采样加载阶段出现 0.24 FPS，仍不能称为流畅或实体手机验收。新统计累计全部绘制 passes，与第一轮的逐 pass 统计口径不同。
- 完整生产 Scene 的触摸走路/取消、钟楼收藏、桥与上海中心安全落脚检查通过；钟楼路线的新抬头视角确认可见钟楼，上海中心抬头画面的天空占比偏高，尚未确认塔楼首屏视效。本轮没有完整走完九个打卡目标，也没有完成旧 `test:browser` 的全部桌面/夜景情景。
- 第二轮 `test:routes` 使用真实 App、隔离 3D Scene，检查共享路线不导入打卡进度、实际收集记一处、保存真实 1080×1350 PNG、取消分享不复制、手动复制入口和手机地图选线；该结果不代表完整 3D 路线走访或实体机性能验收。
- `test:controls` 的 390×844 / 844×390 真实 App 和 CDP 触摸专项通过，包含三指所有权、丢失捕获、暂停恢复、手机默认“流畅”和画质切换；3D Scene 在该专项中被隔离。
- 真实树模型的初始视锥检查保留全部 572 个位置：竖屏可见树三角面由 1,903,616 减为 589,056，桌面减为 1,257,984。该结果验证几何剔除，不等于整场景帧率达标。
- 第一轮优化后真实生产入口以手机“流畅”配置启动，控制台错误为 0，初始视角记录约 2161k–2286k 三角面、约 1 FPS。该结果早于第三轮轻量模型/合批修改，与上方第三轮统计口径不同；尚无实体手机、Safari 或硬件 GPU 的性能验收。
- 第一轮完整 `test:browser` 未通过：优化前的完整场景约 0 FPS、4939k 三角面，400 ms 跳跃采样断言失败。第一轮优化后重验了真实入口、静态场景截图和控件专项；第三轮进行了上方完整 Scene 定点实玩与性能比较，未重复完成这个全部实玩脚本，也未验证整站 Pages。
- “流畅”模式不再创建 `Water` 反射目标；“清晰/精细”切换仍重建内部反射目标，当前清理只处理几何与材质，多次切换的反射目标释放和显存占用仍需单独验证。

## 既有历史验收记录（本轮未重复确认）

- 12 项规则、真实坐标物理与资产检查通过，包含实际人行道与柏油路的高差、三档速度往返路沿、GLB 可见路面高度；Blender 93 个 GLB 重新导入和 3 个源文件重新打开通过。
- Chrome 桌面与横竖屏触摸回归、汽车迎面阻挡、跳跃、三档移动、加载失败重试通过，控制台错误为 0。
- Pages 构建与本机 Chrome 的整站目录、独立/内嵌入口检查通过。
- Playwright 默认的 SwiftShader 纯软件渲染在 3D 入口点击时超时，不作为目标高端设备性能证明。Windows 验证整站可沿用已有环境变量：

```powershell
$env:PLAYWRIGHT_EXECUTABLE_PATH = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
pnpm test:pages
```

资产版本由主仓库的 `assets` 子模块指针锁定。本轮构建与浏览器验收记录见上方设计目录，线上更新以 dev 的部署结果为准。
