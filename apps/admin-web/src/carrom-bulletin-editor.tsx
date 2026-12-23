import { useEffect, useState } from 'react';
import { Input, Modal, Popconfirm, Select } from 'antd';
import { ActionButton as Button, Failure, useOperation } from './control-common';
import {
  bulletinGames,
  type BulletinGame,
  type LinkedNotice,
  type LinkedNotices,
  dateLabel,
  type ControlApi,
  type Session,
  type CarromBulletins,
} from './control-api';
import { NightMessagesEditor } from './night-messages-editor';
import { same, nightOperationsError } from './night-operations-model';
import { byNoticeId, NoticeImpact, targetVersions, type NoticeActions } from './linked-notices';
import { useUnsavedChanges } from './unsaved-changes';

type Props = { api: ControlApi; session: Session; active: boolean };
export function CarromBulletinEditor({ api, session, active }: Props) {
  const [game, setGame] = useState<BulletinGame>('carrom-club');
  const [overview, setOverview] = useState(false);
  const [state, setState] = useState<LinkedNotices>();
  const [confirm, setConfirm] = useState<LinkedNotice>();
  const [reason, setReason] = useState('');
  const [saved, setSaved] = useState<{ id: string; reason: string }>();
  const op = useOperation();
  const reload = () => op.run(async () => setState(await api.linkedNotices()));
  useEffect(() => {
    if (active && !state) void reload();
  }, [active, api]);
  const canWrite = session.permissions.includes('control.write');
  const canPublish = session.permissions.includes('control.publish');
  const targeting: NoticeActions | undefined = state && {
    state,
    game: overview ? undefined : game,
    busy: op.busy,
    async save(notice, note) {
      let ok = false;
      await op.run(async () => {
        const next = await api.saveLinkedNotice(notice, targetVersions(state, notice), note);
        setState(next);
        setSaved({ id: notice.announcement.id, reason: note });
        setOverview(true);
        op.success('已保存一条多游戏公告草稿，尚未发布。');
        ok = true;
      });
      return ok;
    },
    publish: canPublish
      ? (notice) => {
          setReason(saved?.id === notice.announcement.id ? saved.reason : '');
          setConfirm(notice);
        }
      : undefined,
  };
  return (
    <>
      <Failure error={op.error} retry={!state ? reload : undefined} />
      {overview && state && targeting ? (
        <>
          <div className="control-actions">
            <Button onClick={() => setOverview(false)} disabled={op.busy}>
              返回单游戏公告
            </Button>
            <strong>多游戏公告 · {state.draft.length} 条</strong>
            <Button onClick={reload} disabled={op.busy}>
              重新读取
            </Button>
          </div>
          <NightMessagesEditor
            kind="announcements"
            carrom
            targeting={targeting}
            publishHelp="多款游戏共用一条公告。保存后，请在该行核对目标并发布。"
            value={{ announcements: state.draft.map((d) => d.announcement), compensations: [] }}
            published={{
              announcements: state.published.map((d) => d.announcement),
              compensations: [],
            }}
            disabled={!canWrite || op.busy}
            publishedIds={new Set()}
          />
          <Modal
            open={!!confirm}
            getContainer={false}
            destroyOnHidden
            className="message-editor"
            title="发布多游戏公告"
            onCancel={() => {
              if (!op.busy) setConfirm(undefined);
            }}
            cancelText="取消"
            cancelButtonProps={{ 'aria-label': '取消', disabled: op.busy }}
            okText="确认发布"
            confirmLoading={op.busy}
            okButtonProps={{ disabled: !reason.trim() || !canPublish || op.busy }}
            onOk={() =>
              op.run(async () => {
                if (!confirm || !reason.trim() || !canPublish) return;
                const next = await api.publishLinkedNotice(
                  confirm.announcement.id,
                  targetVersions(state, confirm),
                  reason.trim(),
                );
                setState(next);
                setConfirm(undefined);
                setSaved(undefined);
                op.success('已同步发布到所选游戏。');
              })
            }
          >
            {confirm && (
              <>
                <strong>{confirm.announcement.title}</strong>
                <p className="notice-content">{confirm.announcement.body}</p>
                <NoticeImpact state={state} notice={confirm} />
                <label htmlFor="notice-publish-reason">发布说明</label>
                <Input
                  id="notice-publish-reason"
                  maxLength={500}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                />
                <Failure error={op.error} />
              </>
            )}
          </Modal>
        </>
      ) : (
        <GameBulletinEditor
          key={game}
          api={api}
          session={session}
          active={active}
          game={game}
          select={setGame}
          targeting={targeting}
          overview={() => setOverview(true)}
          refreshLinks={reload}
        />
      )}
    </>
  );
}
function GameBulletinEditor({
  api,
  session,
  active,
  game,
  select,
  targeting,
  overview,
  refreshLinks,
}: Props & {
  game: BulletinGame;
  select: (game: BulletinGame) => void;
  targeting?: NoticeActions;
  overview: () => void;
  refreshLinks: () => Promise<void>;
}) {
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
  const load = () =>
    op.run(async () => {
      receive(await api.carromBulletins(game));
      if (state) await refreshLinks();
    });
  useEffect(() => {
    if (active && !state) void load();
  }, [active, api]);
  const changed = !!state && !same(draft, state.draft);
  const unpublished = !!state && !same(byNoticeId(state.draft), byNoticeId(state.published));
  // Never apply the newer version of the workspace to stale per-game text.
  const stale = !!state && !!targeting && targeting.state.versions[game] !== state.revision;
  const busy = op.busy || targeting?.busy;
  const writable = !busy && !!targeting && !stale;
  const linkedIds = new Set(
    targeting &&
      [...targeting.state.draft, ...targeting.state.published].map((n) => n.announcement.id),
  );
  const error = nightOperationsError({ announcements: draft, compensations: [] });
  const grants = draft.filter(
    (a) => a.enabled && a.compensation && a.compensation.claimUntil > Date.now(),
  );
  useUnsavedChanges(changed);
  const pendingLink =
    !!state &&
    !same(
      byNoticeId(state.draft.filter((a) => linkedIds.has(a.id))),
      byNoticeId(state.published.filter((a) => linkedIds.has(a.id))),
    );
  const canWrite = session.permissions.includes('control.write');
  const canPublish = session.permissions.includes('control.publish');
  return (
    <>
      <div className="control-actions">
        <label htmlFor="bulletin-game">查看游戏</label>
        <Select
          id="bulletin-game"
          virtual={false}
          value={game}
          style={{ minWidth: 160 }}
          disabled={changed || busy}
          onChange={select}
          options={Object.entries(bulletinGames).map(([value, label]) => ({ value, label }))}
        />
        <Button disabled={changed || op.busy || !targeting || targeting.busy} onClick={overview}>
          多游戏公告{targeting?.state.draft.length ? ' · ' + targeting.state.draft.length : ''}
        </Button>
        {changed && <span>切换游戏前，请保存或重新读取当前编辑。</span>}
      </div>
      <Failure error={op.error} retry={!state ? load : undefined} />
      {state && (
        <>
          <p>
            公告版本 {state.revision} ·{' '}
            {changed ? '有未保存的编辑' : unpublished ? '草稿已保存，等待发布' : '与线上一致'}
          </p>
          {stale && !busy && <p role="alert">公告已被其他管理员更新。请重新读取后再编辑。</p>}
          {pendingLink && (
            <p role="status">此游戏有待发布的关联改动，请到「多游戏公告」核对并发布。</p>
          )}
          <NightMessagesEditor
            targeting={targeting && { ...targeting, busy: !writable, hasLocalChanges: changed }}
            kind="announcements"
            carrom
            publishHelp="新增或复制时可多选目标游戏。单游戏公告上线后需在下方保存并发布。"
            value={{ announcements: draft, compensations: [] }}
            published={{ announcements: state.published, compensations: [] }}
            disabled={!canWrite || !writable}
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
              disabled={!changed || !!error || !reason.trim() || !canWrite || !writable}
              onClick={() =>
                op.run(async () => {
                  receive(
                    await api.saveCarromBulletins(state.revision, reason.trim(), draft, game),
                    reason.trim(),
                  );
                  await refreshLinks();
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
                  await refreshLinks();
                  op.success(name + '公告已发布。');
                })
              }
            >
              <Button
                type="primary"
                disabled={
                  changed ||
                  pendingLink ||
                  !!error ||
                  !unpublished ||
                  !reason.trim() ||
                  !canPublish ||
                  !writable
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
                disabled={busy}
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
