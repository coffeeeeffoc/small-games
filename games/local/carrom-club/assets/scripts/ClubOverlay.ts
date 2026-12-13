import { Color, EditBox, Graphics, Label, Node } from 'cc';
import { node, rect, circle, type Target } from './TableView';
import { ClubList } from './ClubList';
import type { CarromTable } from './CarromTable';
import { STICKERS, ownsGood } from '../../src/club-wallet.mjs';
import { playerHead, playerTag } from './ClubSocial';

type Person = { id: string; publicId: string; name: string };
type Route = {
  kind: 'online' | 'mail' | 'announcements' | 'peer' | 'message' | 'bulletin' | 'compose' | 'stickers';
  page: number; offset?: number; person?: Person; item?: any; replyOnly?: boolean;
};
const titles = {
  online: '在线玩家', mail: '消息', announcements: '棋社公告',
  peer: '棋友名片', message: '私信', bulletin: '公告详情', compose: '写私信', stickers: '选择表情',
};
const cocoa = '#60391f', cream = '#fff0c9';
const num = (n: number) => n > 99 ? '99+' : String(n);
const byMessage = (m: any): Person => ({ id: m.playerId, publicId: m.publicId, name: m.name });
const receiver = (m: any): Person => ({ id: m.recipientId, publicId: m.recipientPublicId, name: m.recipientName });

export class ClubOverlay {
  private root: Node | null = null;
  readonly targets: Target[] = [];
  list: ClubList | null = null;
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
  private listPending = false;
  constructor(private c: CarromTable) {}
  get modal() { return this.stack.length > 0; }
  get route() { return this.stack[this.stack.length - 1]; }
  get unreadCount() { return this.incoming.filter(m => !this.read.has(m.id)).length; }
  private get data() { return this.c.lobbyData; }
  private get unread() { return this.incoming.find(m => !this.read.has(m.id)); }

  tick(dt: number) {
    if (this.root) this.root.active = !this.c.v.transitioning;
    if (this.listPending && !this.c.touchingList) this.draw();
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
    if (this.route?.kind === 'announcements' || this.route?.kind === 'bulletin') {
      if (!data.announcements.length) this.close();
      else if (this.route.kind === 'bulletin') {
        const item = data.announcements.find((a: any) => a.id === this.route!.item.id);
        if (!item) this.back();
        else if (item.body !== this.route.item.body || item.title !== this.route.item.title || item.coins !== this.route.item.coins || item.compensation?.claimUntil !== this.route.item.compensation?.claimUntil || item.compensation?.coins !== this.route.item.compensation?.coins) {
          this.route.item = item;
          this.route.page = 0;
        }
      }
    }
    // Retain native keyboard focus and the in-progress composition during polling.
    const key = JSON.stringify([data.me, data.onlineCount, data.online, data.inbox, data.announcements, data.incoming, data.outgoing, data.friends]);
    if (this.dataKey !== key && this.route?.kind !== 'compose') {
      if (this.list && this.modal && this.c.touchingList) this.listPending = true;
      else this.draw();
    }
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
    if (kind === 'announcements' && !this.data?.announcements?.length) return;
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
    const key = [this.c.screen, v.width, v.h, v.theme.id, v.theme.style, this.c.serviceStatus].join('/');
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
  private text(label: string, x: number, y: number, w: number, h: number, size = 16, color = cocoa, left = false) {
    this.c.v.text(label, x, y, w, h, size, color, left, this.root!);
  }
  private box(x: number, y: number, w: number, h: number, fill: string, r: number) {
    const g = node(this.root!, '饰面').addComponent(Graphics);
    rect(g, x, y, w, h, fill, r);
  }
  private action(name: string, icon: string, x: number, y: number, w: number, fn: (() => void) | null,
      caption = '', dark = false, badge?: string) {
    const active=!!fn && !dark;
    if (active && caption) this.c.v.primaryPlate(this.root!,x+1,y+2,w-2,38);
    else {
      this.box(x+1,y+4,w-2,37,'#7e471f',15);
      this.box(x+2,y+2,w-4,37,dark ? '#b47733' : '#ce9852',14);
      this.box(x+4,y+4,w-8,32,dark ? '#8a481c' : '#ffe9bd',12);
    }
    if (icon) this.c.v.glyph(this.root!,icon,x+(caption ? 19 : w/2),y+21,.86);
    if (caption) this.text(caption,x+(icon ? 33 : 4),y+1,w-(icon ? 38 : 8),38,16,dark ? '#fff0c9' : '#532b0e');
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
    // A home dialog owns the top edge until it closes. Hide the Shell back button there.
    this.c.syncDisplayState();
    this.input = null;
    this.list = null;
    this.listPending = false;
    this.root?.removeFromParent(); this.root?.destroy(); this.targets.length = 0;
    const v = this.c.v, screen = this.c.screen, home = screen === 'home';
    this.root = node(v.layer.parent, '棋社快捷栏');
    this.root.active = !v.transitioning;
    this.pose();
    if (!this.modal) {
      if (home) {
        if (this.unreadCount) {
          const message=v.targets.find(t=>t.name==='消息');
          if (message) {
            const x=message.x+message.w-18;
            this.box(x,message.y,21,18,'#b23920',9);
            this.text(num(this.unreadCount),x,message.y,21,18,12,'#fff5dd');
          }
        }
      }
      if (home && this.c.serviceStatus) {
        const status = this.c.serviceStatus;
        const retryY=!v.theme.style && this.data?.announcements?.length ? v.h*.565 : v.h*.092;
        this.box(96,retryY+4,198,35,v.theme.dark+'ed',16);
        this.text(status,100,retryY+3,138,35,15,cream);
        this.action('重试棋社服务','refresh',244,retryY,44, this.c.community.enabled ? () => this.c.retryService() : null);
      }
      if (this.bubbleUntil && this.unread) this.notification();
      return;
    }
    this.panel();
  }
  private notification() {
    const m = this.unread, v = this.c.v, playing = this.c.screen === 'play';
    // Leave the board, return button, slider and cancellation area clear while aiming.
    const wide = playing && v.wide;
    const header = ['lobby','rooms','contacts'].includes(this.c.screen);
    const w = wide ? 242 : header ? 312 : 348;
    const x = wide || header ? 64 : (v.width-w)/2;
    const y = wide || header ? 1 : playing ? v.h-70 : this.c.screen === 'home' ? v.h*(v.theme.style ? .39 : .55) : 64;
    const left = wide ? 12 : 57, replyWidth = playing ? 68 : 44;
    const width = w-left-replyWidth-58;
    this.c.v.sheet(x,y,w,wide ? 54 : 62,this.root!);
    if (!wide) v.art(playerHead(byMessage(m)),x+8,y+9,43,43,this.root!);
    this.text(m.name+(this.unreadCount>1 ? '　·　'+this.unreadCount+' 条未读' : ''),x+left,y+4,width,23,16,cocoa,true);
    const preview = Array.from(String(m.text).replace(/\s+/g,' '));
    const limit = Math.floor(width/14);
    this.text(preview.length > limit ? preview.slice(0,limit-1).join('')+'…' : preview.join(''),x+left,y+27,width,22,14,'#845635',true);
    const read = () => {
      if (!playing) this.open('mail');
      this.showMessage(m,playing);
    };
    const buttonY = y+(wide ? 5 : 9);
    this.action('快捷回复', playing ? '' : 'chat', x+w-49-replyWidth, buttonY, replyWidth, () => {
      read(); this.compose(byMessage(m));
    },playing ? '回复' : '');
    this.action('稍后查看', 'close', x+w-47, buttonY, 44, () => { this.bubbleUntil = 0; this.draw(); });
    this.targets.push({ name:'查看新私信', x, y, w:w-replyWidth-50, h:wide ? 54 : 62, fn:read });
  }
  private get threadSize() {
    return Math.max(1,Math.min(3,Math.floor((Math.min(578,this.c.v.h-16)-224)/73)));
  }
  private showMessage(m: any, replyOnly = false) {
    this.mark([m]); this.bubbleUntil = 0;
    const peerId=m.playerId === this.owner ? m.recipientId : m.playerId;
    const thread=(this.data?.inbox || []).filter((it:any) => it.playerId === peerId || it.recipientId === peerId)
      .sort((a:any,b:any) => b.createdAt-a.createdAt);
    this.push({ kind: 'message', item: m, replyOnly, page: Math.max(0, Math.floor(thread.findIndex((it:any) => it.id===m.id)/this.threadSize)),
      person: m.playerId === this.owner ? receiver(m) : byMessage(m) });
  }
  private compose(person: Person) {
    this.push({ kind: 'compose', person, page: 0 });
  }
  private panel() {
    const route=this.route!,v=this.c.v;
    const compact=route.kind==='peer' || route.kind==='compose' || route.kind==='stickers';
    const roster = route.kind === 'mail' || route.kind === 'online';
    const h=Math.min(roster ? Math.min(686, v.h * .82) : compact ? 391 : 578,v.h-16);
    const w=Math.min(roster ? 370 : 360,v.width-20),x=(v.width-w)/2,y=(v.h-h)/2;
    this.box(-10,-10,v.width+20,v.h+20,'#231004be',0);
    this.box(x,y+4,w,h,'#4f260e',17);
    this.box(x,y,w,h,v.theme.trim,16);
    this.box(x+2,y+2,w-4,h-4,v.theme.dark,15);
    v.art('timber',x+7,y+6,w-14,h-13,this.root!);
    v.sheet(x+7,y+59,w-14,h-67,this.root!);
    const left=x+17,width=w-34,bottom=y+h-57;
    let top=y+73;
    if (this.stack.length > 1) this.action('返回', 'back', x + 7, y + 8, 44, () => this.back());
    const heading=route.kind==='online' && this.data ? '在线玩家（'+this.data.onlineCount+'）' :
      route.kind==='message' && route.person ? '与 '+route.person.name+' 的私信' : titles[route.kind];
    const padding = route.kind==='online' ? 98 : 54;
    this.text(heading,x+padding,y+8,w-2*padding,42,21,cream);
    if (['mail','online','announcements'].includes(route.kind))
      this.action('刷新', 'refresh', x + w - 97, y + 7, 44, () => this.refresh());
    this.action('关闭', 'close', x + w - 51, y + 7, 44, () => this.close());
    if (this.status) {
      this.text(this.status,left,top-8,width,22,14,'#89531e');
      top+=18;
    }
    if (route.kind === 'online' || route.kind === 'mail' || route.kind === 'announcements') {
      const mail = route.kind === 'mail', online = route.kind === 'online';
      const me = this.data?.me;
      const others = this.data?.online ?? [];
      const all = online ? (me ? [me, ...others.filter((p:Person) => p.id !== me.id)] : others)
        : mail ? this.data?.inbox ?? [] : this.data?.announcements ?? [];
      const markAll = mail && this.unreadCount > 0;
      const listHeight = (markAll ? bottom - 5 : y + h - 20) - top;
      if (!all.length) {
        v.emblem(online ? 'friends' : 'messages', x + w/2, top + listHeight/2 - 33, 76, this.root!);
        this.text(this.c.serviceStatus || (online ? '正在读取在线玩家…' : '暂无消息'),
          left, top + listHeight/2 + 12, width, 38, 17);
        return;
      }
      this.list = new ClubList(this.root!, {x:left,y:top,w:width,h:listHeight}, all.length,62,this.targets,(group,i) => {
        const item = all[i];
        const mine = online ? item.id === me?.id : item.playerId === this.owner;
        const self = online && mine;
        const peer = online ? item : mail ? (mine ? receiver(item) : byMessage(item)) : null;
        const title = peer ? (mail && mine ? '发给 ' : '') + playerTag(peer) : item.title;
        const g = group.addComponent(Graphics);
        if (self) {
          rect(g,0,1,width-6,59,'#dc9836',12);
          rect(g,2,3,width-10,55,'#ffe199',10);
        } else rect(g,4,60,width-13,1,'#d4af81');
        if (self) v.portrait(28,30,22,undefined,undefined,group);
        else if (peer) v.art(playerHead(peer),5,7,46,46,group);
        else v.glyph(group,'bulletin',25,30,1.12);
        if (mail && !mine && !this.read.has(item.id)) circle(g,47,9,5,'#cf3c20');
        const name=online ? item.name : mail ? (mine ? '发给 '+item.recipientName : item.name) : item.title;
        v.text(name,57,5,width-128,26,17,'#532b13',true,group);
        const gift=item.coins && item.compensation?.claimUntil > this.c.walletNow && !this.c.clubWallet.receipts?.includes('bulletin:'+item.id);
        const sub=online ? '在线　#'+item.publicId : mail ? item.text : gift ? '可领取 '+item.coins+' 金币' : new Date(item.startsAt).toLocaleDateString();
        const preview=v.text(sub,57,31,width-128,23,14,online ? '#426021' : '#79522d',true,group);
        if (mail) {
          const chars=Array.from(String(sub).replace(/\s+/g,' '));
          preview.string=chars.length>14 ? chars.slice(0,13).join('')+'…' : chars.join('');
        }
        v.plate(self ? 'green' : 'gold',width-66,14,55,33,group);
        v.text(self ? '我' : online ? '名片' : '查看',width-66,14,55,31,15,self ? '#fffae6' : '#683512',false,group);
        if (!self) return { name: title,
          fn: () => online ? this.openPeer(item) : mail ? this.showMessage(item) : this.push({kind:'bulletin',item,page:0}) };
      }, offset => { route.offset = offset; }, route.offset);
      if (markAll) this.action('全部标为已读','',left,bottom,115,() => {
        this.mark(this.incoming); this.bubbleUntil = 0; this.draw();
      }, '全部已读');
      return;
    }
    const person = route.person!;
    if (route.kind === 'bulletin') {
      const item = route.item;
      this.text(item.title,left,top+7,width,40,20,cocoa,true);
      const lines = String(item.body).split(/\r?\n/).flatMap(line => line.match(/.{1,16}/gu) || ['']);
      const time = new Date(item.compensation?.claimUntil + 8*3600000);
      const grant = Number.isFinite(time.getTime()) && item.compensation;
      const count = Math.max(1, Math.floor((bottom - top - (grant ? 90 : 50)) / 24));
      this.text(lines.slice(route.page * count, (route.page + 1) * count).join('\n'), left, top + 50, width, count * 24, 16, cocoa, true);
      this.pager(route, Math.ceil(lines.length / count), left + width - 98, bottom);
      if (grant) {
        const taken=this.c.clubWallet.receipts?.includes('bulletin:'+item.id);
        const expired=!item.coins || this.c.walletNow >= grant.claimUntil;
        const deadline=time.toISOString().slice(0,19).replace('T',' ');
        this.text('领取截止 '+deadline+'（北京时间）',left,bottom-38,width,30,14,cocoa);
        this.action('领取补偿','',left,bottom,156,taken || expired || !this.c.coinsKnown ? null : () =>
          this.run(async () => {
            const message = await this.c.claimBulletin(item.id,item.coins);
            if (!message.startsWith('补偿到账') && !message.includes('已领取')) throw new Error(message);
          },this.c.trial ? '试玩补偿已领取，仅本次有效' : '补偿已领取，金币余额已更新'),taken?'已领取':expired?'领取已截止':'领取 '+item.coins+' 金币');
      }
      return;
    }
    if (route.kind === 'peer') {
      const online=this.data?.online?.some((p:any) => p.id===person.id) || person.id===this.owner;
      this.box(left,top,width,123,'#bc8748',12);
      this.box(left+2,top+2,width-4,119,'#f9dfac',11);
      this.c.v.art(playerHead(person),left+13,top+15,84,84,this.root!);
      this.text(person.name,left+107,top+12,width-115,40,23,'#582a14',true);
      this.text('ID  '+person.publicId,left+108,top+52,width-116,27,15,'#704423',true);
      this.box(left+107,top+84,71,24,online ? '#b5cf78' : '#e2c18f',12);
      this.text(online ? '在线' : '离线',left+107,top+83,71,24,14,online ? '#36501d' : '#79583b');
    } else if (route.kind!=='message') {
      this.c.v.art(playerHead(person),left+4,top,40,40,this.root!);
      this.text(person.name,left+53,top,width-60,41,19,cocoa,true);
    }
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
        const mine=it.playerId===this.owner, indent=it.sticker ? 47 : 0;
        const widthChat=Math.min(width-40,Math.max(96,String(it.text).length*16+indent+24));
        const xx=left+(mine ? width-widthChat-5 : 5), yy=top+27+i*73;
        this.box(xx,yy+2,widthChat,63,mine ? '#a8b960' : '#d5ae7e',12);
        this.box(xx+1,yy,widthChat-2,62,mine ? '#d9e99e' : '#fff8e9',11);
        if (it.sticker) v.sticker(it.sticker,xx+4,yy+9,43,this.root!);
        this.text(it.text,xx+indent+10,yy+2,widthChat-indent-20,57,16,'#543215',true);
      });
      if (visible.length && visible[0].createdAt) {
        this.text(new Date(visible[0].createdAt).toLocaleDateString(),left,top-2,width,22,13,'#98734f');
      }
      this.pager(route,pages,left+width-98,bottom-45);
      this.action('回复私信','chat',left,bottom,101,() => this.compose(person),'回复');
      if (route.replyOnly) {
        this.action('回复表情','sticker',left+108,bottom,101,() => this.push({kind:'stickers',person,page:0}),'表情');
        if (this.c.screen === 'play') this.action('继续棋局','',left+216,bottom,103,() => this.close(),'继续棋局');
        return;
      }
      this.action('查看名片','online',left + 108,bottom,101,() => this.openPeer(person),'名片');
      if (m.roomCode) this.action('加入这张棋桌','invite',left + 216,bottom,103,() => { this.close(); void this.c.joinRoom(m.roomCode); },'入桌');
      return;
    }
    if (route.kind === 'compose') {
      this.drawInput(left, top + 59, width, Math.min(110, bottom - top - 74));
      if (this.c.trial || this.c.ownsOnlineGood('salute') || ownsGood(this.c.save.data.wallet, 'salute'))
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
        const active = this.c.trial || s.id === 'hello' || this.c.ownsOnlineGood('tea-stickers');
        const px = left + i * 107, yy = top + 64;
        this.box(px,yy,99,98,active ? '#f9ddaa' : '#e3d0b3',11);
        v.sticker(s.id, px + 21, yy + 5, 56, this.root!);
        this.text(s.text, px + 4, yy + 61, 91, 24, 14, cocoa);
        if (active) this.targets.push({name:s.text,x:px,y:yy,w:99,h:98,fn:() => {
          if (s.id !== 'hello' && !this.c.ownsOnlineGood('tea-stickers')) { this.status = this.c.trial ? '本机试玩 · ' + s.text : '此表情包已到期'; this.draw(); return; }
          void this.run(() => this.c.community.post('【' + s.text + '】', person.id, undefined, s.id), '私信已发送', () => this.stack.pop());
        }});
        else this.text('未解锁',px,yy + 82,99,16,11,'#7c6043');
      });
      return;
    }
    if (person.id === this.owner) return;
    const data = this.data;
    const friend = data?.friends?.some((p: any) => p.id === person.id);
    const available = friend || data?.online?.some((p: any) => p.id === person.id);
    const yy = top + 134;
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
      if (!rooms.room) await rooms.create({mode:'classic',maxPlayers:2,board:'ordinary',inviteOnly:true});
      await this.c.community.post('来我的棋桌 ' + rooms.room.code, person.id, rooms.room.code);
    },'约桌邀请已发送') : null,'邀战');
    if (incoming) this.action('婉拒申请','',left,bottom,116,() => void this.run(() => this.c.community.respond(person.id,false),'已婉拒申请'),'婉拒申请');
    if (!available && !incoming) this.text('这位棋友当前离线',left,bottom,width,39,14);
  }
  private pager(route: Route, pages: number, x: number, y: number) {
    if (pages < 2) return;
    this.action('向左翻','back',x,y,45,route.page ? () => { route.page--; this.draw(); } : null);
    this.action('向右翻','next',x + 49,y,45,route.page + 1 < pages ? () => { route.page++; this.draw(); } : null);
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
