# 工作树与本地产物清理

在主仓库根目录执行。工具只使用 Node.js 标准库和 Git。默认不删除文件，清理命令需要显式传入 `--apply`。

## 每个会话的清理责任

1. 创建前记录已有工作树和拟使用的目录。临时文件按任务分目录存放，记录新建工作树的绝对路径及构建日志中的 `GAME_BUILD_OUTPUT`，不要凭修改时间判断归属。
2. 验证完毕后，先将需要交付或留证的包体、清单、回执和唯一输入保存到工作树之外。停止本次启动的临时进程，核对实际路径和链接边界，及时移除本次可重建的临时包、解压目录、录制中间帧和测试缓存。即使没有新建工作树，也要清理自己的临时产物。
3. 交付前按下文步骤回收本次创建的工作树，核对目录和 Git 登记。失败时同样收尾，不能安全删除的内容记录路径和保留原因。共享产物库的 `batches --apply` 是历史维护命令，不能代替本次清理，也不要在会话结束时自动对全库执行。

## 先看空间

```powershell
Get-PSDrive -PSProvider FileSystem
git worktree list
node scripts/workspace-space.mjs
node scripts/workspace-space.mjs batches
```

报告按逻辑文件大小统计，跳过符号链接和目录联接。根目录已包含其子目录，列出的明细不能再与总数相加。pnpm 硬链接、稀疏文件、NTFS 分配方式和其他进程会影响实际占用，释放量以盘符可用空间变化为准。

## 创建轻量工作树

下例将工作树放在主仓库旁。优先选与 pnpm store 同盘的位置，可用 `pnpm store path` 查看。不要复制整个主目录或共享可写的 `node_modules`。

```powershell
node scripts/workspace-space.mjs add ../sg-orchard --ref HEAD
Set-Location ../sg-orchard
git switch -c codex/orchard-example
pnpm --filter @coffeeeeffoc/small-games --filter @coffeeeeffoc/shell-minigame --filter @coffeeeeffoc/my-orchard install --offline --frozen-lockfile --ignore-scripts
node scripts/build-games.mjs --dry-run
```

新树默认处于分离 HEAD。需要提交时先创建分支，临时检查可略过 `git switch`。命令先配置稀疏规则再检出，略过根报告和各游戏报告、文档、实录与宣传目录中的大部分图片及视频。保留运行素材、图标、版本文件和瓷器纹理等构建输入。默认不初始化子模块。

- 编辑某款游戏的完整资料时，在 `add` 后追加 `--game my-orchard`，可重复指定游戏目录名。已有轻量树可在工作区干净时用 `git sparse-checkout disable` 恢复全部文件。
- 上面的过滤安装只验证《我的果园》的打包计划。缓存不足时去掉 `--offline`。实际构建按目标补齐依赖、安装脚本、引擎和需要的子模块。涉及 `workspace:*` 象五子棋依赖时先执行 `git submodule update --init -- games/submodules/xiangqi-five`。
- 视觉验收、全量素材检查和正式发布按[增量发布验证](incremental-publication.md)使用完整候选，不能用稀疏树的打包计划代替。

## 产物边界与保留

同级工作树沿用[打包配置](game-builds.md)的 `../small-games-artifacts/outputs/game-builds/<批次>`。每批路径唯一，主目录已有的 `outputs` 联接可以保留。联接到同盘只能便于集中管理。需要跨盘时，在构建配置显式填写外置 `outputRoot`，迁移前停写并核对复制内容，再切换入口。工具只清理默认同级产物库，不跟随改到其他位置的联接。

各工作树的 `games/local/*/outputs/platform-packages`、微信工程、`.scratch` 和 `dist` 保持独立。不要把固定目录联接到其他工作树，避免覆盖最新包和微信私有设置。临时导帧、模拟器、浏览器下载和测试部署副本用完即清，保留成片、回执及重建输入。

```powershell
node scripts/workspace-space.mjs batches
# 核对清单，停止相关构建后再执行
node scripts/workspace-space.mjs batches --apply
```

同一个库按批次名保留最近三个符合格式的标准批次。更早的批次只有在所有文件及目录七天未更新时才进入清单。工具校验 `builds.json` 与目标目录，跳过本地收集包、缺清单的失败批次、链接、额外顶层文件和可识别的资料文件。执行时将清单校验归档到 `outputs/build-records/` 后移除包体。需要长期复现的包、授权文件和唯一资料应单独归档，不放在批次内。工具不清理素材库、上架目录、Git 对象、共享依赖库、回收站或整个 `.scratch`。

## 回收已完成的工作树

回到主仓库，确认没有会话仍在使用目标目录，检查未提交文件、忽略项、待保存的提交和子模块。若有独立提交，先保留分支。若其他子模块通过 `objects/info/alternates` 借用该树对象，先保留被依赖的树。

```powershell
git -C ../sg-orchard status --short --ignored=matching
git -C ../sg-orchard log --oneline HEAD --not dev
git -C ../sg-orchard submodule status --recursive
node scripts/workspace-space.mjs links ../sg-orchard
node scripts/workspace-space.mjs links ../sg-orchard --apply
git -c core.longpaths=true worktree remove ../sg-orchard
git worktree list
Test-Path -LiteralPath ../sg-orchard
```

Windows 上 pnpm 的目录联接可能让 Git 在注销后遗留文件。`links` 只处理已登记且工作区干净的附属树，在其 `node_modules` 内解除指向同一树的链接，保留目标文件。确认即将回收时才执行，继续开发需要重新安装依赖。Git 拒绝移除时检查锁、子模块和改动，勿默认强制删除。若 Git 已注销但仍有残留，先核实绝对路径和占用进程，再逐项处理。
