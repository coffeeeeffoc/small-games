import { useEffect, useState } from 'react';
import { Alert, Card, Input, Modal, Radio, Tag } from 'antd';
import { ActionButton as Button, PageTitle } from './control-common';
import { dateLabel, type Session } from './control-api';
import { useUnsavedChanges } from './unsaved-changes';

type Game = {
  id: string;
  title: string;
  feature: string;
  path: string;
  open: boolean;
  notice: string;
  revision: number;
  count?: number;
  last?: number;
  artifact: string | null;
  healthy: boolean;
};
type Report = {
  origin: string;
  rows: Game[];
  events: {
    revision: number;
    game: string;
    actor: string;
    at: number;
    open: number;
    notice: string;
  }[];
};

export function LocalGames({ session }: { session: Session }) {
  const [report, setReport] = useState<Report>();
  const [draft, setDraft] = useState<Game>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState('');
  useUnsavedChanges(!!draft);
  async function load(signal?: AbortSignal) {
    setBusy(true);
    try {
      const response = await fetch('/api/local-games', { cache: 'no-store', signal });
      if (!response.ok) throw Error('读取失败，请确认已登录共享后管且试玩容器正常。');
      setReport(await response.json());
      setError('');
    } catch (e) {
      if (!signal?.aborted) setError((e as Error).message);
    } finally {
      if (!signal?.aborted) setBusy(false);
    }
  }
  useEffect(() => {
    const c = new AbortController();
    void load(c.signal);
    return () => c.abort();
  }, []);
  async function publish() {
    if (!draft || busy) return;
    const { id, open, revision, notice } = draft;
    setBusy(true);
    try {
      const response = await fetch('/api/local-games', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-csrf-token': session.csrfToken },
        body: JSON.stringify({ id, open, revision, notice }),
      });
      if (!response.ok)
        throw Error(
          response.status === 409
            ? '配置已被更新，请关闭弹窗，刷新列表后重新核对。'
            : '保存失败，请确认会话和发布权限仍有效。',
        );
      setDraft(undefined);
      setSaved(draft.title + '的试玩设置已生效。');
      await load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PageTitle
        title="试玩维护"
        note="管理本机 Sakura 试玩入口和新房间。已有对局可继续，游戏自身的准入策略仍然生效。"
      />
      <div className="control-actions">
        <Button onClick={() => void load()} loading={busy}>
          刷新状态
        </Button>
        {report && (
          <a href={report.origin + '/games-test/'} rel="noreferrer" target="_blank">
            打开试玩大厅 ↗
          </a>
        )}
      </div>
      {!draft && error && <Alert type="error" title={error} />}
      {saved && !error && <Alert type="success" title={saved} />}
      <div className="local-games">
        {report?.rows.map((game) => (
          <Card key={game.id} size="small">
            <h2>{game.title}</h2>
            <div>
              <Tag color={game.open ? 'green' : 'orange'}>{game.open ? '入口开放' : '维护中'}</Tag>
              <Tag color={game.artifact && game.healthy ? 'blue' : 'red'}>
                {!game.artifact ? '缺少制品' : game.healthy ? '服务正常' : '服务异常'}
              </Tag>
            </div>
            <p>{game.feature}</p>
            <p className="control-help">
              入口指纹 {game.artifact || '—'} · 打开 {game.count ?? 0} 次<br />
              最近访问 {game.last ? dateLabel(game.last) : '暂无'}
            </p>
            {game.notice && <p>{game.notice}</p>}
            <div className="control-actions">
              {session.permissions.includes('control.publish') && (
                <Button
                  aria-label={'维护' + game.title}
                  onClick={() => {
                    setDraft(game);
                    setError('');
                    setSaved('');
                  }}
                >
                  维护设置
                </Button>
              )}
              <a href={report.origin + game.path} rel="noreferrer" target="_blank">
                查看入口 ↗
              </a>
            </div>
          </Card>
        ))}
      </div>
      {report && (
        <Card title="最近 20 次试玩变更">
          {!report.events.length && '暂无记录'}
          {report.events.map((row) => (
            <p key={row.revision}>
              {dateLabel(row.at)} · {row.actor} ·{' '}
              {report.rows.find((g) => g.id === row.game)?.title} · {row.open ? '开放' : '维护'}{' '}
              {row.notice}
            </p>
          ))}
        </Card>
      )}
      <Modal
        open={!!draft}
        title={draft?.title + ' · 试玩设置'}
        onOk={() => void publish()}
        onCancel={() => {
          if (!busy) {
            setDraft(undefined);
            setError('');
          }
        }}
        confirmLoading={busy}
        okText="确认应用"
        cancelText="取消"
        mask={{ closable: false }}
      >
        {draft && (
          <>
            <Radio.Group
              value={draft.open}
              onChange={(e) => setDraft({ ...draft, open: e.target.value })}
              options={[
                { label: '开放入口', value: true },
                { label: '进入维护', value: false },
              ]}
            />
            <p>维护期间将拒绝新的试玩入口和建房请求。恢复开放不会覆盖原游戏的停服或版本限制。</p>
            <label htmlFor="local-notice">试玩大厅公告</label>
            <Input.TextArea
              id="local-notice"
              rows={2}
              maxLength={120}
              value={draft.notice}
              onChange={(e) =>
                setDraft({ ...draft, notice: e.target.value.replace(/[\r\n]+/g, ' ') })
              }
            />
            <p className="control-help">
              公告对所有试玩者可见。留空可撤下，确认后立即生效并记录操作人。
            </p>
            {error && <Alert type="error" title={error} />}
          </>
        )}
      </Modal>
    </>
  );
}
