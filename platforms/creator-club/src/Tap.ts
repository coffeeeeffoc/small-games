import type { Club } from './Club';
import { host } from './Host';
import { Action, area, cards, header, list, row } from './Layout';

// Optional TapTap services are separate from the Runtime economy. Each game's
// legacy codec whitelists only rule-checked progress. Session tokens, coin
// balances and online room state never pass through this port.
export class Tap {
  private c: Club;
  private api: any = null;
  private config = host.__COMPETITION_CONFIG__;
  archives: any[] = [];
  busy = false;
  constructor(c: Club) {
    this.c = c;
  }
  get enabled() {
    return !!this.config?.tapServices?.enabled && !!host.__createClubTapServices;
  }
  get supported() {
    return !!host.tap?.login;
  }
  get leaderboard() {
    return !!this.config?.tapServices?.leaderboardId;
  }
  get canRestore() {
    return (
      !this.c.trial &&
      !this.c.save.failed &&
      !this.c.net.active &&
      this.c.page === 'tap' &&
      this.c.origin === 'home'
    );
  }
  get summary() {
    return this.c.g.tapPort.summary(this.c.g.exportProgress());
  }
  private get services() {
    if (this.api) return this.api;
    const c = this.c,
      codec = c.g.tapPort;
    this.api = host.__createClubTapServices({
      sdk: host.tap,
      config: this.config,
      storage: {
        getItem: (key: string) => c.data.tap?.[key] ?? null,
        setItem: (key: string, value: string) => {
          if (c.save.failed) throw Error('本机暂时无法保存');
          (c.data.tap ??= {})[key] = value;
          c.save.write();
        },
      },
      backendSession: c.net.enabled ? () => c.net.session() : undefined,
      savePort: {
        developer: () => c.trial || c.dev,
        canRestore: () => this.canRestore,
        export: () => c.g.exportProgress(),
        validate: codec.validate,
        summary: codec.summary,
        restore: (data: any) => {
          c.g.restoreProgress(data);
          c.save.write();
        },
        score: () => codec.score(c.g.exportProgress()),
      },
    });
    return this.api;
  }
  async run(action: string, item?: any) {
    const c = this.c;
    if (this.busy || c.closed || !this.enabled || c.page !== 'tap') return;
    if (!this.supported) {
      c.toast('请在 TapTap 客户端内打开');
      return;
    }
    if (c.trial || c.net.active || c.origin !== 'home') {
      c.toast('请退出试用和对局后再管理进度');
      return;
    }
    this.busy = true;
    c.cancel();
    try {
      const api = this.services;
      if (action === 'upload') {
        await api.upload();
        c.toast('已备份本机进度');
      }
      if (action === 'submit') {
        await api.submit();
        c.toast('已同步进度榜');
      }
      if (action === 'board') await api.openLeaderboard();
      if (action === 'list') {
        this.archives = await api.list();
        if (c.page === 'tap') c.go('tap', '云档');
      }
      if (action === 'download') {
        const data = await api.download(item);
        if (this.canRestore)
          c.confirm(
            '恢复云端进度',
            c.v.ink
              ? '保留最高星数，云端未完棋局会替换本机棋局。'
              : '将云端成绩与本机闯关进度合并，保留较佳纪录。',
            '合并进度',
            () => this.run('restore', data),
          );
      }
      if (action === 'restore') {
        api.restore(item);
        if (!(await c.save.write())) throw Error('本机保存失败，合并未写入存档');
        c.go('tap');
        c.toast('已合并进度，保留了本机备份');
      }
    } catch (e) {
      if (!c.closed)
        c.toast(/[\u3400-\u9fff]/.test(e.message) ? e.message : '平台服务未就绪，请稍后再试');
    } finally {
      this.busy = false;
      c.refresh();
    }
  }
  close() {
    this.api?.stop();
    this.api = null;
    this.archives = [];
  }
}
export function tapPanel(c: Club) {
  const v = c.v,
    t = v.t,
    link = c.tap;
  const b = header(
    c,
    'TapTap 小站',
    6,
    c.tab ? ['回小站', () => c.go('tap'), 'accent'] : ['帮助', () => c.open('help'), 'quiet'],
  );
  if (c.tab) {
    list(
      c,
      b,
      link.archives,
      '没有本游戏的云存档',
      (file, box) => {
        v.text(
          String(file.summary || '游戏进度'),
          box.x + 10,
          box.y + 18,
          16,
          t.ink,
          box.w - 96,
          true,
          'left',
        );
        const at = Number(file.modifiedTime);
        const time = new Date(at < 1e11 ? at * 1000 : at);
        v.text(
          Number.isFinite(time.valueOf()) ? time.toLocaleDateString() : '云存档',
          box.x + 10,
          box.y + 43,
          14,
          t.sub,
          box.w - 96,
          false,
          'left',
        );
        v.button(
          '恢复-' + file.uuid,
          '恢复',
          box.x + box.w - 81,
          box.y + 9,
          72,
          47,
          () => link.run('download', file),
          'accent',
        );
      },
      72,
    );
    return;
  }
  const choices: Action[] = [
    ['备份进度', () => link.run('upload'), 'hot', 24],
    ['查看云档', () => link.run('list'), 'light', 13],
  ];
  if (link.leaderboard)
    choices.push(
      ['同步进度榜', () => link.run('submit'), 'light', 12],
      ['打开平台榜', () => link.run('board'), 'accent', 6],
    );
  const wide = v.wide;
  const info = wide
    ? area(b.x, b.y, b.w * 0.41, b.h)
    : area(b.x, b.y, b.w, Math.min(b.h * 0.54, 306));
  const size = Math.min(145, info.w * 0.62, info.h - 73);
  v.image(26, info.cx, info.y + (info.h - 62) / 2, size);
  v.text(link.summary, info.cx, info.bottom - 42, 16, t.ink, info.w - 8, true);
  v.text(
    '仅同步闯关进度' + (v.ink ? '和本地棋局' : '') + '，保留本机装扮',
    info.cx,
    info.bottom - 14,
    13,
    t.sub,
    info.w - 6,
  );
  const box = wide
    ? area(b.x + b.w * 0.43, b.y, b.w * 0.57, b.h)
    : area(b.x, info.bottom + 18, b.w, b.bottom - info.bottom - 18);
  cards(
    v,
    area(box.x, box.y, box.w, Math.min(box.h - 45, 169)),
    choices.length,
    2,
    (r, i) => row(v, r, r.y, [choices[i]], r.h),
    9,
  );
  v.text(
    c.dev
      ? '开发版不上传存档和进度榜'
      : link.supported
        ? '云档每分钟可备份一次'
        : '请在 TapTap 客户端内打开',
    box.cx,
    box.bottom - 16,
    14,
    t.sub,
    box.w,
  );
}
