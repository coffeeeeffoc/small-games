import { Color, EditBox, Graphics, Label, Node } from 'cc';
import { node, rect, circle, type Target } from './TableView';
import type { CarromTable } from './CarromTable';
import { STICKERS, ownsGood } from '../../src/club-wallet.mjs';
import { playerTag } from './ClubSocial';

type Person = { id: string; publicId: string; name: string };
type Route = {
  kind: 'online' | 'mail' | 'announcements' | 'peer' | 'message' | 'bulletin' | 'compose' | 'stickers';
  page: number; person?: Person; item?: any;
};
const titles = {
  online: '在线玩家', mail: '我的信箱', announcements: '棋社公告',
  peer: '棋友名片', message: '私信', bulletin: '公告详情', compose: '写私信', stickers: '选择表情',
};
const mint = '#ffead2', cream = '#ffe8b5';
const num = (n: number) => n > 99 ? '99+' : String(n);
const byMessage = (m: any): Person => ({ id: m.playerId, publicId: m.publicId, name: m.name });
const receiver = (m: any): Person => ({ id: m.recipientId, publicId: m.recipientPublicId, name: m.recipientName });

export class ClubOverlay {
  private root: Node | null = null;
  readonly targets: Target[] = [];
  private stack: Route[] = [];
  private input: EditBox | null = null;
  private draft = '';
  private owner = '';
  private read = new Set<string>();
  private incoming: any[] = [];
  private lastBubble = '';
  private bubbleUntil = 0;
  private pollIn = 4;
  private pendingPoll = false;
  private pendingAction = false;
  private status = '';
  private renderKey = '';
  private dataKey = '';
  constructor(private c: CarromTable) {}
  get modal() { return this.stack.length > 0; }
  get route() { return this.stack[this.stack.length - 1]; }
  get unreadCount() { return this.incoming.filter(m => !this.read.has(m.id)).length; }
  private get data() { return this.c.lobbyData; }
  private get unread() { return this.incoming.find(m => !this.read.has(m.id)); }

  tick(dt: number) {
    if (!this.c.community?.enabled) return;
    this.pollIn -= dt;
    if (this.pollIn <= 0 && !this.pendingPoll) this.refresh();
    if (this.bubbleUntil && Date.now() >= this.bubbleUntil) {
      this.bubbleUntil = 0;
      if (!this.modal) this.draw();
    }
  }
  resume() {
    this.pollIn = 0;
    if (this.unread) {
      this.bubbleUntil = Date.now() + 9000;
      if (!this.modal) this.draw();
    }
  }
  refresh() {
    if (this.pendingPoll || !this.c.community.enabled) return;
    this.pendingPoll = true;
    this.pollIn = 7;
    void this.c.reloadLobby(true).finally(() => { this.pendingPoll = false; });
  }
  received() {
    const data = this.data;
    if (!data?.me) return;
    if (this.owner !== data.me.id) {
      const changed = !!this.owner;
      this.owner = data.me.id;
      this.read = new Set(this.c.save.data.roomCache?.['read:' + this.owner] || []);
      this.incoming = []; this.lastBubble = ''; this.bubbleUntil = 0;
      if (changed) { this.stack = []; this.draft = ''; this.c.enablePageEditor(true); }
    }
    this.incoming = (data.inbox ?? []).filter((m: any) => m.recipientId === this.owner);
    const latest = this.unread;
    if (latest && latest.id !== this.lastBubble) {
      this.lastBubble = latest.id;
      this.bubbleUntil = Date.now() + 9000;
    }
    // Retain native keyboard focus and the in-progress composition during polling.
    const key = JSON.stringify([data.onlineCount, data.online, data.inbox, data.announcements, data.incoming, data.outgoing, data.friends]);
    if (this.dataKey !== key && this.route?.kind !== 'compose') this.draw();
    this.dataKey = key;
  }
  private mark(items: any[]) {
    const ids = items.filter(m => m?.recipientId === this.owner).map(m => String(m.id));
    if (!ids.some(id => !this.read.has(id))) return;
    ids.forEach(id => this.read.add(id));
    const key = 'read:' + this.owner;
    void this.c.save.edit(d => {
      const all = new Set<string>([...(d.roomCache[key] || []), ...ids]);
      // Only the most recent 50 conversation records can be returned by the service.
      d.roomCache[key] = Array.from(all).slice(-150);
    }).catch(() => {});
  }
  open(kind: 'online' | 'mail' | 'announcements') {
    this.stack = []; this.push({ kind, page: 0 });
    this.refresh();
  }
  openPeer(person: Person) {
    this.push({ kind: 'peer', page: 0, person });
  }
  private push(next: Route) {
    this.stack.push(next); this.status = ''; this.draft = '';
    this.c.enablePageEditor(false);
    this.draw();
  }
  private back() {
    if (this.pendingAction) return;
    this.stack.pop(); this.status = ''; this.draft = '';
    this.c.enablePageEditor(!this.modal); this.draw();
  }
  close() {
    this.stack = []; this.status = ''; this.draft = ''; this.c.enablePageEditor(true); this.draw();
  }
  hit(x: number, y: number) {
    return this.targets.find(t => x >= t.x && x < t.x + t.w && y >= t.y && y < t.y + t.h);
  }
  sync() {
    const v = this.c.v;
    // This portal is a sibling of the page. Repainting the board or a room poll cannot
    // destroy an active EditBox, change its geometry or dismiss the software keyboard.
    const key = [this.c.screen, v.width, v.h, this.c.serviceStatus].join('/');
    if (!this.root || key !== this.renderKey) { this.renderKey = key; this.draw(); }
    this.pose();
    this.c.enablePageEditor(!this.modal);
  }
  private pose() {
    const v = this.c.v;
    if (!this.root?.isValid) return;
    this.root.setPosition(v.layer.position);
    this.root.setScale(v.layer.scale);
    this.root.setSiblingIndex(this.root.parent!.children.length - 1);
  }
  private async run(work: () => Promise<void>, success: string, after?: () => void) {
    if (this.pendingAction) return;
    const from = this.route;
    this.pendingAction = true;
    try {
      await work();
      if (!this.c.isValid) return;
      if (this.route === from) {
        after?.();
        this.status = success;
      }
      void this.c.reloadLobby(true);
    } catch (err) {
      if (!this.c.isValid) return;
      const detail = this.c.reportError(err);
      if (this.route === from) this.status = detail;
    } finally {
      this.pendingAction = false;
      if (this.c.isValid) this.draw();
    }
  }
  private text(label: string, x: number, y: number, w: number, h: number, size = 16, color = mint, left = false) {
    this.c.v.text(label, x, y, w, h, size, color, left, this.root!);
  }
  private box(x: number, y: number, w: number, h: number, fill: string, r: number) {
    const g = node(this.root!, '饰面').addComponent(Graphics);
    rect(g, x, y, w, h, fill, r);
  }
  private action(name: string, icon: string, x: number, y: number, w: number, fn: (() => void) | null,
      caption = '', dark = false, badge?: string) {
    // Visible brass plate sits within a larger hit area.
    this.box(x + 2, y + 3, w - 4, 38, dark ? '#977345' : '#ac824d', 14);
    this.box(x + 3, y + 4, w - 6, 35, fn ? '#f0d295' : '#abaf9d', 12);
    if (icon) this.c.v.glyph(this.root!, icon, x + (caption ? 19 : w / 2), y + 21, .9);
    if (caption) this.text(caption, x + (icon ? 33 : 4), y + 2, w - (icon ? 38 : 8), 39, 16, '#482a1b');
    if (badge) {
      const bw = Math.max(18, badge.length * 9 + 7);
      this.box(x + w - bw, y, bw, 17, '#a83729', 8);
      this.text(badge, x + w - bw, y, bw, 17, 12, '#fff7db');
    }
    if (fn) this.targets.push({ name, x, y, w, h: 44, fn });
  }
  private draw() {
    if (!this.c.isValid || !this.c.v?.layer?.parent) return;
    if (this.input?.isValid && this.route?.kind === 'compose') this.draft = this.input.string;
    this.input = null;
    this.root?.removeFromParent(); this.root?.destroy(); this.targets.length = 0;
    const v = this.c.v, screen = this.c.screen, home = screen === 'home';
    this.root = node(v.layer.parent, '棋社快捷栏');
    this.pose();
    if (!this.modal) {
      const y = home ? 101 : screen === 'play' && v.wide ? 5 : screen === 'result' ? 2 : 23;
      const x = v.wide && screen === 'play' ? 68 : screen === 'play' ? 167 : v.width - 162;
      const count = this.data && !this.c.serviceStatus ? num(this.data.onlineCount ?? (this.data.online?.length ?? 0) + 1) : '—';
      if (home) {
        this.action('在线玩家','online', 15, y, 62, () => this.open('online'), count);
        if (this.unreadCount) {
          const sy = v.h * .467;
          this.box(41,sy,21,18,'#b23920',9);
          this.text(num(this.unreadCount),41,sy,21,18,12,'#fff5dd');
        }
      } else if (screen === 'play') {
      this.action('在线玩家', 'online', x, y, 62, () => this.open('online'), count);
      this.action('我的信箱', 'mail', x + 62, y, 45, () => this.open('mail'), '', false,
        this.unreadCount ? num(this.unreadCount) : undefined);
      this.action('棋社公告', 'bulletin', x + 107, y, 45, () => this.open('announcements'));
       } else {
        this.action('我的信箱','mail',v.width-58,18,45,() => this.open('mail'),'',false,
          this.unreadCount ? num(this.unreadCount) : undefined);
      }
      if (home && this.c.serviceStatus) {
        const status = this.c.serviceStatus;
        this.box(206, y + 5, 168, 33, '#643319ed', 16);
        this.text(status, 210, y + 4, 106, 35, 14, cream);
        this.action('重试棋社服务', 'refresh', 329, y, 44, this.c.community.enabled ? () => this.c.retryService() : null);
      }
      if (this.bubbleUntil && this.unread) this.notification(y + 46);
      return;
    }
    this.panel();
  }
  private notification(y: number) {
    const m = this.unread, w = Math.min(348, this.c.v.width - 22), x = (this.c.v.width - w) / 2;
    this.box(x, y, w, 54, '#b99960', 14);
    this.box(x + 1, y + 1, w - 2, 52, '#703711', 13);
    this.text(playerTag(byMessage(m)) + (this.unreadCount > 1 ? '　·　' + this.unreadCount + ' 条未读' : ''), x + 12, y + 2, w - 117, 24, 15, cream, true);
    this.text(String(m.text).slice(0, 32), x + 12, y + 26, w - 117, 23, 13, mint, true);
    this.action('快捷回复', 'chat', x + w - 93, y + 6, 44, () => {
      this.open('mail'); this.showMessage(m); this.compose(byMessage(m));
    });
    this.action('稍后查看', 'close', x + w - 47, y + 6, 44, () => { this.bubbleUntil = 0; this.draw(); });
    this.targets.push({name:'查看新私信', x, y, w:w - 95, h:54, fn: () => { this.open('mail'); this.showMessage(m); }});
  }
  private get threadSize() {
    return Math.max(1,Math.min(3,Math.floor((Math.min(495,this.c.v.h-16)-224)/73)));
  }
  private showMessage(m: any) {
    this.mark([m]); this.bubbleUntil = 0;
    const peerId=m.playerId === this.owner ? m.recipientId : m.playerId;
    const thread=(this.data?.inbox || []).filter((it:any) => it.playerId === peerId || it.recipientId === peerId)
      .sort((a:any,b:any) => b.createdAt-a.createdAt);
    this.push({ kind: 'message', item: m, page: Math.max(0, Math.floor(thread.findIndex((it:any) => it.id===m.id)/this.threadSize)),
      person: m.playerId === this.owner ? receiver(m) : byMessage(m) });
  }
  private compose(person: Person) {
    this.push({ kind: 'compose', person, page: 0 });
  }
  private panel() {
    const route = this.route!, v = this.c.v, h = Math.min(495, v.h - 16);
    const w = Math.min(352, v.width - 24), x = (v.width - w) / 2, y = (v.h - h) / 2;
    this.box(-10, -10, v.width + 20, v.h + 20, '#241006b8', 0);
    this.box(x, y, w, h, '#c69a59', 19);
    this.box(x + 2, y + 2, w - 4, h - 4, '#824420', 18);
    const left = x + 15, width = w - 30, bottom = y + h - 54;
    let top = y + 67;
    if (this.stack.length > 1) this.action('返回', 'back', x + 7, y + 8, 44, () => this.back());
    this.text(titles[route.kind], x + 56, y + 9, w - 147, 43, 21, cream, true);
    if (['mail','online','announcements'].includes(route.kind))
      this.action('刷新', 'refresh', x + w - 97, y + 7, 44, () => this.refresh());
    this.action('关闭', 'close', x + w - 51, y + 7, 44, () => this.close());
    if (this.status) this.text(this.status, left, y + 49, width, 22, 13, '#f9cd83');
    if (route.kind === 'online' || route.kind === 'mail' || route.kind === 'announcements') {
      const kinds=['online','mail','announcements'] as const;
      kinds.forEach((kind,i) => this.action('查看'+titles[kind],'',left+i*width/3,top,width/3-3,
        route.kind === kind ? null : () => this.open(kind),titles[kind]));
      top+=55;
      const mail = route.kind === 'mail', online = route.kind === 'online';
      const all = online ? this.data?.online || [] : mail ? this.data?.inbox || [] : this.data?.announcements || [];
      const available = Math.max(2, Math.floor((bottom - top - 6) / 56));
      const pages = Math.max(1, Math.ceil(all.length / available));
      route.page = Math.min(route.page, pages - 1);
      if (!all.length) this.text(online ? '暂时没有其他在线棋友' : mail ? '暂无私信' : '暂无公告', left, top + 44, width, 68);
      all.slice(route.page * available, (route.page + 1) * available).forEach((item: any, i: number) => {
        const mine = item.playerId === this.owner;
        const title = online ? playerTag(item) : mail ? (mine ? '发给 ' + playerTag(receiver(item)) : playerTag(byMessage(item))) : item.title;
        const yy = top + i * 56;
        this.box(left, yy, width, 50, '#f9e4c2', 9);
        if (mail && !mine && !this.read.has(item.id)) {
          const g = node(this.root!, '未读').addComponent(Graphics);
          circle(g, left + 9, yy + 14, 3, '#f1ba62');
        }
        this.text(title, left + 18, yy + 1, width - 48, online ? 49 : 26, 17, '#532b13', true);
        if (!online) this.text(mail ? item.text : new Date(item.startsAt).toLocaleDateString(), left + 18, yy + 26, width - 51, 22, 13, '#79522d', true);
        this.text('›', left + width - 31, yy, 22, 49, 25, '#834516');
        this.targets.push({ name: title, x: left, y: yy, w: width, h: 50,
          fn: () => online ? this.openPeer(item) : mail ? this.showMessage(item) : this.push({kind:'bulletin',item,page:0}) });
      });
      if (mail && this.unreadCount) this.action('全部标为已读','',left,bottom,115,() => {
        this.mark(this.incoming); this.bubbleUntil = 0; this.draw();
      }, '全部已读');
      this.pager(route, pages, left + width - 98, bottom);
      return;
    }
    const person = route.person!;
    if (route.kind === 'bulletin') {
      const item = route.item;
      this.text(item.title, left, top + 7, width, 40, 20, cream, true);
      const lines = String(item.body).split(/\r?\n/).flatMap(line => line.match(/.{1,16}/gu) || ['']);
      const count = Math.max(1, Math.floor((bottom - top - 50) / 24));
      this.text(lines.slice(route.page * count, (route.page + 1) * count).join('\n'), left, top + 50, width, count * 24, 16, mint, true);
      this.pager(route, Math.ceil(lines.length / count), left + width - 98, bottom);
      return;
    }
    if (route.kind === 'peer') {
      this.box(left,top,width,121,'#f6dfb6',13);
      v.art('avatar',left+12,top+17,78,78,this.root!);
      this.text(person.name,left+99,top+16,width-108,40,24,'#582a14',true);
      this.text('棋手 #'+person.publicId,left+101,top+60,width-110,34,16,'#855527',true);
    } else this.text(playerTag(person), left, top + 3, width, 41, 20, cream, true);
    if (route.kind === 'message') {
      const m = route.item;
      const thread = (this.data?.inbox || []).filter((it:any) =>
        (it.playerId === person.id && it.recipientId === this.owner) ||
        (it.playerId === this.owner && it.recipientId === person.id));
      if (!thread.some((it:any) => it.id === m.id)) thread.push(m);
      thread.sort((a:any,b:any) => b.createdAt - a.createdAt);
      const count = this.threadSize, pages=Math.ceil(thread.length/count);
      const visible = thread.slice(route.page*count,(route.page+1)*count).reverse();
      this.mark(visible);
      visible.forEach((it:any,i:number) => {
        const mine=it.playerId===this.owner, xx=left+(mine ? 35 : 1), yy=top+55+i*73;
        const widthChat=width-36;
        this.box(xx,yy,widthChat,65,mine ? '#d4e49e' : '#fff0d8',12);
        const indent=it.sticker ? 48 : 0;
        if (it.sticker) v.sticker(it.sticker,xx+4,yy+11,43,this.root!);
        this.text(it.text,xx+indent+10,yy+3,widthChat-indent-20,59,16,'#543215',true);
      });
      this.pager(route,pages,left+width-98,bottom-45);
      this.action('回复私信','chat',left,bottom,101,() => this.compose(person),'回复');
      this.action('查看名片','online',left + 108,bottom,101,() => this.openPeer(person),'名片');
      if (m.roomCode) this.action('加入这张棋桌','invite',left + 216,bottom,103,() => { this.close(); void this.c.joinRoom(m.roomCode); },'入桌');
      return;
    }
    if (route.kind === 'compose') {
      this.drawInput(left, top + 59, width, Math.min(110, bottom - top - 74));
      if (this.c.ownsOnlineGood('salute') || ownsGood(this.c.save.data.wallet, 'salute'))
        this.action('抱拳承让', 'chat', left, bottom, 108, () => {
          this.draft = '承让了！';
          if (this.input) this.input.string = this.draft;
        }, '承让了');
      this.action('发送私信','chat',left + width - 109,bottom,109,() => {
        const text = this.input?.string.trim();
        if (!text) return;
        void this.run(() => this.c.community.post(text, person.id), '私信已发送', () => { this.stack.pop(); this.draft = ''; });
      },'发送');
      return;
    }
    if (route.kind === 'stickers') {
      STICKERS.forEach((s: any, i: number) => {
        const active = s.id === 'hello' || this.c.ownsOnlineGood('tea-stickers');
        const px = left + i * 107, yy = top + 64;
        this.box(px, yy, 99, 98, active ? '#8a5632' : '#6f503c', 13);
        v.sticker(s.id, px + 21, yy + 5, 56, this.root!);
        this.text(s.text, px + 4, yy + 61, 91, 24, 14, cream);
        if (active) this.targets.push({name:s.text,x:px,y:yy,w:99,h:98,fn:() => {
          if (s.id !== 'hello' && !this.c.ownsOnlineGood('tea-stickers')) { this.status = '此表情包已到期'; this.draw(); return; }
          void this.run(() => this.c.community.post('【' + s.text + '】', person.id, undefined, s.id), '私信已发送', () => this.stack.pop());
        }});
        else this.text('未解锁',px,yy + 82,99,16,11,'#e6d2b1');
      });
      return;
    }
    if (person.id === this.owner) return;
    const data = this.data;
    const friend = data?.friends?.some((p: any) => p.id === person.id);
    const available = friend || data?.online?.some((p: any) => p.id === person.id);
    const yy = top + 148;
    this.action('写私信','chat',left,yy,151,available ? () => this.compose(person) : null,'留言');
    this.action('发表情','sticker',left + 165,yy,151,available ? () => this.push({kind:'stickers',person,page:0}) : null,'表情');
    const incoming = data?.incoming?.some((p: any) => p.id === person.id);
    const outgoing = data?.outgoing?.some((p: any) => p.id === person.id);
    this.action(incoming ? '接受申请' : '加为棋友','friend',left,yy + 59,151,incoming ?
      () => void this.run(() => this.c.community.respond(person.id,true),'已成为棋友')
      : friend || outgoing ? null : () => void this.run(() => this.c.community.add(person.id),'好友申请已发送'),
      incoming ? '接受申请' : friend ? '已是棋友' : outgoing ? '已申请' : '加好友');
    this.action('邀请对战','invite',left + 165,yy + 59,151,available ? () => void this.run(async () => {
      const rooms = this.c.community.rooms;
      if (!rooms.room) await rooms.create({mode:'classic',maxPlayers:2,board:'ordinary'});
      await this.c.community.post('来我的棋桌 ' + rooms.room.code, person.id, rooms.room.code);
    },'约桌邀请已发送') : null,'邀战');
    if (incoming) this.action('婉拒申请','',left,bottom,116,() => void this.run(() => this.c.community.respond(person.id,false),'已婉拒申请'),'婉拒申请');
    if (!available && !incoming) this.text('这位棋友当前离线',left,bottom,width,39,14);
  }
  private pager(route: Route, pages: number, x: number, y: number) {
    if (pages < 2) return;
    this.action('上一页','back',x,y,45,route.page ? () => { route.page--; this.draw(); } : null);
    this.action('下一页','next',x + 49,y,45,route.page + 1 < pages ? () => { route.page++; this.draw(); } : null);
  }
  private drawInput(x: number, y: number, w: number, h: number) {
    this.box(x,y,w,h,'#f5e7c6',10);
    const n = node(this.root!,'私信输入',x + w/2,y + h/2,w - 20,h - 8);
    const box = n.addComponent(EditBox);
    box.maxLength = 120;
    for (const ph of [false,true]) {
      const label = node(n, ph ? '提示' : '内容',0,0,w - 20,h - 8).addComponent(Label);
      label.fontSize = 18; label.lineHeight = 25;
      label.color = new Color().fromHEX(ph ? '#85714e' : '#412d1d');
      if (ph) box.placeholderLabel = label; else box.textLabel = label;
    }
    box.placeholder = '写给棋友…'; box.string = this.draft;
    this.input = box;
  }
}
