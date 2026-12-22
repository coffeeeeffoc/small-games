import { useEffect, useState } from 'react';
import { Input, Popconfirm, Select } from 'antd';
import { ActionButton as Button, Failure, useOperation } from './control-common';
import {
  bulletinGames,
  type BulletinGame,
  dateLabel,
  type ControlApi,
  type Session,
  type CarromBulletins,
} from './control-api';
import { NightMessagesEditor } from './night-messages-editor';
import { same, nightOperationsError } from './night-operations-model';
import { useUnsavedChanges } from './unsaved-changes';

type Props = { api: ControlApi; session: Session; active: boolean };
export function CarromBulletinEditor(props: Props) {
  const [game, setGame] = useState<BulletinGame>('carrom-club');
  return <GameBulletinEditor key={game} {...props} game={game} select={setGame} />;
}
function GameBulletinEditor({
  api,
  session,
  active,
  game,
  select,
}: Props & { game: BulletinGame; select: (game: BulletinGame) => void }) {
  const name = bulletinGames[game];
  const op = useOperation();
  const [state, setState] = useState<CarromBulletins>();
  const [draft, setDraft] = useState<CarromBulletins['draft']>([]);
  const [reason, setReason] = useState('');
  function receive(next: CarromBulletins, nextReason = '') {
    setState(next);
    setDraft(next.draft);
    setReason(nextReason);
  }
  const load = () => op.run(async () => receive(await api.carromBulletins(game)));
  useEffect(() => {
    if (active && !state) void load();
  }, [active, api]);
  const changed = !!state && !same(draft, state.draft);
  const unpublished = !!state && !same(state.draft, state.published);
  const error = nightOperationsError({ announcements: draft, compensations: [] });
  const grants = draft.filter(
    (a) => a.enabled && a.compensation && a.compensation.claimUntil > Date.now(),
  );
  useUnsavedChanges(changed);
  const canWrite = session.permissions.includes('control.write');
  const canPublish = session.permissions.includes('control.publish');
  return (
    <>
      <div className="control-actions">
        <label htmlFor="bulletin-game">目标游戏</label>
        <Select
          id="bulletin-game"
          virtual={false}
          value={game}
          style={{ minWidth: 160 }}
          disabled={changed || op.busy}
          onChange={select}
          options={Object.entries(bulletinGames).map(([value, label]) => ({ value, label }))}
        />
        {changed && <span>切换游戏前，请保存或重新读取当前编辑。</span>}
      </div>
      <Failure error={op.error} retry={!state ? load : undefined} />
      {state && (
        <>
          <p>
            公告版本 {state.revision} ·{' '}
            {changed ? '有未保存的编辑' : unpublished ? '草稿已保存，等待发布' : '与线上一致'}
          </p>
          <NightMessagesEditor
            kind="announcements"
            carrom
            publishHelp="需要补偿时，在公告中勾选发放金币补偿。上线公告后请填写变更说明、保存草稿并发布。"
            value={{ announcements: draft, compensations: [] }}
            published={{ announcements: state.published, compensations: [] }}
            disabled={!canWrite || op.busy}
            publishedIds={new Set()}
            change={(next) => setDraft(next.announcements)}
          />
          {error && <p role="alert">{error}</p>}
          <label htmlFor="carrom-bulletin-reason">变更说明</label>
          <Input
            id="carrom-bulletin-reason"
            maxLength={500}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <div className="control-actions">
            <Button
              disabled={!changed || !!error || !reason.trim() || !canWrite || op.busy}
              onClick={() =>
                op.run(async () => {
                  receive(
                    await api.saveCarromBulletins(state.revision, reason.trim(), draft, game),
                    reason.trim(),
                  );
                  op.success(name + '公告草稿已保存。');
                })
              }
            >
              保存草稿
            </Button>
            <Popconfirm
              title={`将已保存的公告发布到${name}？`}
              description={
                grants.length ? (
                  <div className="carrom-grants">
                    {grants.map((a) => (
                      <div key={a.id}>
                        {a.title} · {a.compensation!.coins} 金币 · 领取至{' '}
                        {dateLabel(a.compensation!.claimUntil)}
                      </div>
                    ))}
                  </div>
                ) : (
                  '本次没有可领取或待生效的补偿。'
                )
              }
              okText="确认发布"
              cancelText="取消"
              onConfirm={() =>
                op.run(async () => {
                  receive(await api.publishCarromBulletins(state.revision, reason.trim(), game));
                  op.success(name + '公告已发布。');
                })
              }
            >
              <Button
                type="primary"
                disabled={
                  changed || !!error || !unpublished || !reason.trim() || !canPublish || op.busy
                }
              >
                发布公告
              </Button>
            </Popconfirm>
            <Popconfirm
              title="重新读取草稿并放弃此处编辑？"
              okText="重新读取"
              cancelText="取消"
              disabled={!changed}
              onConfirm={load}
            >
              <Button
                disabled={op.busy}
                onClick={() => {
                  if (!changed) void load();
                }}
              >
                重新读取
              </Button>
            </Popconfirm>
          </div>
        </>
      )}
    </>
  );
}
