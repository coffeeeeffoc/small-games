# 单人对局的恢复上限与小时清理

所有游戏在线单人局的恢复截止取最近一次有效操作时间加 5 分钟、原截止和创建后 24 小时三者中最早的一个。24 小时是归档和离线补交的上限。新局在服务器接受新的操作序号后记录时间，旧局从同一榜单最后一个序号的回执还原，尚无操作的局按开局时刻计算。查询、恢复、重复提交、玩家在其他局的活动或大厅心跳不会续期。到点立即拒绝提交和重连，读取只显示终态。重启后无需重新观察 5 分钟。

Runtime 每 30 秒按规则登记表分页复核最多 32 个单人候选。跳过正被使用的锁，轮转游标避免停用的游戏阻塞后续游戏。在控制策略、根记录和玩家锁内复核状态、版本及同榜末次操作时间。到期走已有终止事务，释放尚未使用的装备，已使用的不返还。保留原结算，同一 finish 不会重复奖励。已离线完成的夜航回放沿用原上传期限。三选二按最后一次有效落子计时，到期按已确认的棋局回放核分。

普通等候房和长局按本房有效请求保留最多 5 分钟，短匹配票、比赛结束时刻和更短的重连期优先。夜航在线名单仍为 20 秒，等待房只认可有效成员或观战租约，进行中的断线接管仍为 30 秒。卡丁车保持全部离线 30 秒关闭，连接空闲也最多 5 分钟。服务端不因失活清理删除战绩、榜单或玩家资料。

维护协议 v2 由现役 Runtime 返回各游戏可识别的规则版本列表，包括夜航保留的历史版本。批次输入和规则清单使用同一注册表。每次引入排位游戏，同步核对 [维护脚本](../../infra/backend-update/ranked-retention.py) 的 `GAMES`。脚本独立校验游戏集合、版本列表和 24 小时上限，任一不符就在访问数据库前停止。

查询在分页前筛选规则版本和到期时间，避免已无法识别的历史记录反复占满每小时的名额。未到期的对局、未知版本和未知关卡都保留。游戏停用或控制版本变化后，若 Runtime 再次检查仍无法确认对局已终结，就跳过该条，继续核对其余对局。同一轮使用同一份版本映射，在部署锁内核对执行前后的 Runtime 和 PostgreSQL 容器及镜像身份。

infra/backend-update/ranked-retention.py 是首次手动和每小时运行的同一个入口。它以当前部署账号取得 /opt/small-games/deploy.lock 非阻塞锁，维护进行中则跳过。每次最多十批，每批一百条；不创建 HTTP 服务，不读取或打印密码、环境变量、Bearer、玩家或对局 ID，也不逐次计算全库摘要。日志只有清理数量、跳过数量或固定失败标记。

每批先调用现役 Runtime 编译产物 competition/ranked-maintenance.js，复用 createRankedStore 的事务、控制策略与 root 行锁。锁内重新检查截止、版本、状态和结算；普通到期只释放未使用的装备，已消费装备不因到期退回。已有规则失效、disabled 或 killEpoch 失效仍先走现有补偿，验证 root 已终结后才继续。退款和释放均保留原资产记录和事件；不在 owner 脚本复制钱包状态机。

随后 owner 事务重新锁定精确 root，复查身份、状态与失效条件，按已提交的 1..seq 生成精确回执主键，批量等值删除同 board 的回执，并将 root 的 state 设为 null、截止时间封顶及记录 retainedAt。seq 非整数、负数或超过 999999 时保留记录，避免无界生成。删除和精简在同一事务提交；已精简终态不能再产生合法新回执，后续选批直接跳过，避免每局正则扫描整表。超出已提交序号或不同 board 的异常回执保留。root 的身份、版本、请求幂等 ID、seq、settlement 继续保留，不能通过旧 requestId 重建对局或再领取资产。比赛结果、榜单、钱包历史、奖励防重记录、房间、控制发布历史和迁移标记均不清理；不授予 runtime_app 整表 DELETE 权限。中断或重复执行可以继续处理尚未精简的 root。数据库通过常规 vacuum 复用删除后的空间，不执行阻塞的 VACUUM FULL。

安装由主会话在准确候选验证和 Runtime 部署后完成。本服务器已核实部署账号为 ubuntu、具备原 Docker 权限和 sudo -n；服务文件使用该账号，不把应用改为数据库 owner。将已审脚本安装到 /opt/small-games/ranked-retention/ranked-retention.py，将同目录的 .service 和 .timer 安装到 /etc/systemd/system/，执行 systemctl daemon-reload。首次手动运行 sudo -u ubuntu python3 -B /opt/small-games/ranked-retention/ranked-retention.py 并核对数量及保护记录后，启用 small-games-ranked-retention.timer；OnCalendar=hourly、Persistent=true，最多随机延迟两分钟。停止任务时保留部署锁直至当前有界容器调用结束；容器内维护调用有一分钟 watchdog，宿主调用上限两分钟。

更新已有任务时，先让新 Runtime 通过健康检查，再用同一提交的维护脚本校验现役 `retentionContract()` 响应。保留旧脚本和校验值，原子替换已验证的脚本。服务定义和执行计划未变时无需重装定时器。下一轮核对服务的退出码、处理数量和保留记录，不能仅凭 timer 处于 active 判断任务成功。

[Runtime 测试](../../services/runtime-api/tests/ranked-retention.integration.test.ts) 在无数据库环境下也会将实际维护协议交给 Python 校验。真实数据库验证使用带 `io.small-games.ranked-retention-test=isolated-competition-test` 标签、名称前缀 `codex-ranked-retention-` 的独立 PostgreSQL 和 `competition_test` 数据库。设置 `RANKED_RETENTION_TEST_CONTAINER` 后执行 `ranked-retention.test.py --postgres`。Runtime 集成测试只接受 `COMPETITION_TEST_DATABASE_URL` 指向的 `/competition_test` 数据库。生产执行结果单独记录。
