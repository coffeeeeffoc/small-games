import { Alert, Checkbox, Tag } from 'antd';
import {
  bulletinGames,
  dateLabel,
  type BulletinGame,
  type LinkedNotice,
  type LinkedNotices,
} from './control-api';
import { same } from './night-operations-model';
import './linked-notices.css';

export type NoticeActions = {
  state: LinkedNotices;
  game?: BulletinGame;
  busy: boolean;
  hasLocalChanges?: boolean;
  save: (notice: LinkedNotice, reason: string) => Promise<boolean>;
  publish?: (notice: LinkedNotice) => void;
};
export const targetGames = Object.keys(bulletinGames) as BulletinGame[];
export const targetNames = (ids: BulletinGame[]) => ids.map((id) => bulletinGames[id]).join('、');
export const lookupNotice = (items: LinkedNotice[], id: string) =>
  items.find((a) => a.announcement.id === id);
// Comparing by id keeps the release status independent of publication order.
export function byNoticeId<T extends { id: string }>(items: T[]) {
  return Object.fromEntries(items.map((a) => [a.id, a]));
}
export const noticeChanged = (state: LinkedNotices, id: string) =>
  !same(lookupNotice(state.draft, id), lookupNotice(state.published, id));

export function targetVersions(state: LinkedNotices, notice: LinkedNotice) {
  const id = notice.announcement.id;
  const affected = new Set([
    ...notice.targets,
    ...(lookupNotice(state.draft, id)?.targets ?? []),
    ...(lookupNotice(state.published, id)?.targets ?? []),
  ]);
  return Object.fromEntries([...affected].map((game) => [game, state.versions[game]]));
}

export function TargetPicker({
  value,
  disabled,
  change,
}: {
  value: BulletinGame[];
  disabled: boolean;
  change: (targets: BulletinGame[]) => void;
}) {
  return (
    <fieldset className="notice-targets">
      <legend>
        目标游戏{' '}
        <span>
          已选 {value.length} / {targetGames.length}
        </span>
      </legend>
      <div className="notice-tools">
        <Checkbox
          checked={value.length === targetGames.length}
          disabled={disabled}
          indeterminate={value.length > 0 && value.length < targetGames.length}
          onChange={(e) => change(e.target.checked ? [...targetGames] : [])}
        >
          全选游戏
        </Checkbox>
        <button type="button" disabled={disabled || !value.length} onClick={() => change([])}>
          清空选择
        </button>
      </div>
      <div className="notice-grid">
        {targetGames.map((id) => (
          <Checkbox
            key={id}
            checked={value.includes(id)}
            disabled={disabled}
            onChange={(e) =>
              change(targetGames.filter((g) => (g === id ? e.target.checked : value.includes(g))))
            }
          >
            {bulletinGames[id]}
          </Checkbox>
        ))}
      </div>
    </fieldset>
  );
}

export function noticeProblem(state: LinkedNotices, notice: LinkedNotice) {
  const { announcement: a, targets } = notice;
  if (!targets.length) return '请至少选择一款目标游戏。';
  for (const game of targets) {
    const adding = !lookupNotice(state.draft, a.id)?.targets.includes(game);
    if (adding && state.counts[game] >= 50) return bulletinGames[game] + '已达到 50 条公告上限。';
    if (
      a.enabled &&
      [...state.draft, ...state.published].some(
        (other) =>
          other.announcement.id !== a.id &&
          other.targets.includes(game) &&
          other.announcement.enabled &&
          (other.announcement.endsAt ?? Infinity) > a.startsAt &&
          (a.endsAt ?? Infinity) > other.announcement.startsAt,
      )
    )
      return bulletinGames[game] + '已有时间重叠的多游戏公告，请先调整或下线。';
  }
  return '';
}

export function NoticeImpact({ state, notice }: { state: LinkedNotices; notice: LinkedNotice }) {
  const { announcement: a, targets } = notice;
  const previous = lookupNotice(state.published, a.id);
  const removed = previous?.targets.filter((g) => !targets.includes(g)) ?? [];
  const changes = a.enabled
    ? targets.flatMap((game) =>
        state.live[game]
          .filter(
            (old) =>
              old.id !== a.id &&
              (old.endsAt ?? Infinity) > a.startsAt &&
              old.startsAt < (a.endsAt ?? Infinity),
          )
          .map((old) => (
            <li key={game + '-' + old.id}>
              {bulletinGames[game]}「{old.title}」
              {old.startsAt < a.startsAt ? '将在新公告开始时结束，领取期限同步缩短' : '将下线'}
            </li>
          )),
      )
    : [];
  return (
    <div className="notice-impact">
      <div className="tag-row">
        {targets.map((g) => (
          <Tag key={g} color="blue">
            {bulletinGames[g]}
          </Tag>
        ))}
      </div>
      {removed.length > 0 && <p>发布后解除关联并下线本条公告的游戏为 {targetNames(removed)}</p>}
      <p>
        {a.enabled
          ? `生效于 ${dateLabel(a.startsAt)}${a.endsAt ? '，至 ' + dateLabel(a.endsAt) : '，长期有效'}`
          : '发布后不展示该公告，也不开放领取。'}
      </p>
      {a.enabled && a.compensation && (
        <Alert
          type="warning"
          showIcon
          title={`每款游戏单独发放 ${a.compensation.coins} 金币，领取至 ${dateLabel(a.compensation.claimUntil)}`}
        />
      )}
      {changes.length > 0 && <ul>{changes}</ul>}
    </div>
  );
}
