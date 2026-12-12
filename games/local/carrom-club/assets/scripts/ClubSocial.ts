import { Graphics } from 'cc';
import { ClubList } from './ClubList';
import { invitationURL } from '../../src/friends.mjs';
import type { CarromTable } from './CarromTable';
import { LEVELS, CHAPTERS, CHAPTER_SIZE } from '../../src/content.mjs';
import { STICKERS } from '../../src/club-wallet.mjs';
import { line, node, rect, type TableView } from './TableView';

export const communityScreens = new Set(['club', 'lobby', 'rooms', 'contacts']);
export function playerTag(p: any) {
  return p.name + '#' + (p.publicId ?? p.id);
}

// Stable illustrative portraits also distinguish players who share a nickname.
export function playerHead(person: any) {
  const identity=String(person.publicId || person.id || person.playerId || person.name || '');
  let sum=0;
  for (const char of identity) sum+=char.charCodeAt(0);
  return sum%2 ? 'head-girl' : 'head-boy';
}

export function clubTab(v: TableView, title: string, x:number, y:number, w:number, active:boolean, fn:() => void, caption=title) {
  const group=node(v.layer,title), h=46;
  v.plate(active ? 'gold':'copper',x,y,w,h,group);
  v.text(caption,x+4,y+1,w-8,h-4,17,active ? '#63350d' : '#ffebc8',false,group);
  v.targets.push({name:title,x,y,w,h,fn,group});
}

const labels: Record<string, string> = {
  lobby: '消息大厅', rooms: '对局大厅', contacts: '棋友与申请', message: '留言详情',
  ranks: '排行榜',
};
const boards: Record<string, string> = {
  progress: '最高通关榜', 'level-score': '关卡积分榜', 'level-time': '关卡用时榜',
  points: '对战积分榜', 'win-rate': '对战胜率榜',
};
const valueLabel = (kind: string, value: number) => kind === 'progress' ? '第 ' + value + ' 关'
  : kind === 'level-time' ? (value / 1000).toFixed(2) + ' 秒'
  : kind === 'win-rate' ? value.toFixed(1) + '%' : value + ' 分';
const stickerFor = (id: string) => STICKERS.find((s: any) => s.id === id);

export class ClubSocial {
  private selectedMessage: any;
  private board = 'progress';
  private levelIndex = 0;
  private rankFailed = false;
  private rankData: any = null;
  private rankRequest = 0;
  private rankOffset = 0;
  list: ClubList | null = null;
  constructor(private c: CarromTable) {}
  captureSelection() {
    const { selectedMessage, board, levelIndex, rankData, rankOffset } = this;
    return () => {
      Object.assign(this, { selectedMessage, board, levelIndex, rankData, rankOffset });
    };
  }
  private row(name: string, y: number, fn: (() => void) | null, detail = '') {
    this.c.v.button(name, 22, y, 346, detail ? 62 : 48, fn, false, detail);
  }
  private half(name: string, side: number, y: number, fn: (() => void) | null) {
    this.c.v.button(name, 22 + side * 177, y, 168, 46, fn);
  }
  private hint(text: string, y = 182) {
    this.c.v.text(text, 27, y, 336, 60, 17, '#704624', true);
  }
  private entry(title:string, caption:string, detail:string, head:string, x:number,y:number,w:number,h:number,fn:() => void, badge='查看') {
    const v=this.c.v, group=node(v.layer,title), g=group.addComponent(Graphics);
    line(g,x+7,y+h-1,x+w-7,y+h-1,1,'#dbb88a');
    const icon=Math.min(48,h-13);
    v.art(head,x+6,y+(h-icon)/2,icon,icon,group);
    const tx=x+icon+13, tw=w-icon-86;
    v.text(caption,tx,y+5,tw,h*.44,18,'#54290f',true,group);
    v.text(detail,tx,y+h*.48,tw,h*.38,14,'#865d3c',true,group);
    v.primaryPlate(group,x+w-61,y+(h-31)/2,54,31);
    v.text(badge,x+w-60,y+(h-31)/2,52,29,14,'#66340b',false,group);
    v.targets.push({name:title,x,y,w,h,fn,group});
  }
  private pages(count: number, size: number, y = this.c.v.h - 101) {
    const c = this.c, total = Math.ceil(count / size);
    c.page = Math.max(0, Math.min(c.page, total - 1));
    if (total > 1) {
      this.half('‹ 上一页', 0, y, c.page ? () => { c.page--; c.render(); } : null);
      this.half('下一页 ›', 1, y, c.page + 1 < total ? () => { c.page++; c.render(); } : null);
    }
    return c.page * size;
  }
  private openPeer(person: any) {
    this.c.overlay.openPeer(person);
  }
  private async send(text: string, recipient?: string, code?: string, sticker?: string) {
    const c = this.c;
    await c.act(async () => {
      await c.community.post(text, recipient, code, sticker);
      await c.reloadLobby();
      c.alert(recipient ? '私信已发送' : '大厅留言已发布');
    });
  }
  resetBoard() {
    this.board = 'progress';
    this.levelIndex = 0;
    this.rankOffset = 0;
    this.rankData = null;
    this.rankFailed = false;
  }
  private selectBoard(kind: string, index = this.levelIndex) {
    this.board = kind;
    this.levelIndex = (index + LEVELS.length) % LEVELS.length;
    this.c.page = 0;
    this.rankOffset = 0;
    this.rankData = null;
    this.rankFailed = false;
    this.c.render();
    void this.loadBoard();
  }
  async loadBoard() {
    const c = this.c, token = ++this.rankRequest;
    if (!c.community.enabled) return;
    const id = this.board.startsWith('level-') ? LEVELS[this.levelIndex].id : '';
    try {
      const data = await c.community.rankings(this.board, id);
      if (token !== this.rankRequest || !c.isValid || c.screen !== 'ranks') return;
      this.rankData = data;
      this.rankFailed = false;
      c.render();
    } catch (error) {
      if (token !== this.rankRequest || !c.isValid || c.screen !== 'ranks') return;
      this.rankFailed = true;
      c.reportError(error);
      c.render();
    }
  }
  draw() {
    const c = this.c, v = c.v, screen = c.screen, data = c.lobbyData;
    const title = labels[screen];
    if (!title) return;
    v.header(title, '', () => c.back());
    if (!c.community.enabled) {
      v.sheet(16,102,358,123);
      this.hint('当前为离线模式。联网后可使用棋社服务。',126);
      if (screen === 'rooms') this.row('同机对战', 242, () => c.chooseTable('local'));
      return;
    }
    if (screen === 'ranks') {
      this.drawRankings();
      return;
    }
    const room = c.community.rooms.room;
    if (screen === 'contacts') {
      const entries = [
        ...(data?.incoming || []).map((p: any) => ({ ...p, relation:'收到的好友申请',badge:'处理' })),
        ...(data?.friends || []).map((p: any) => ({ ...p, relation:'我的棋友',badge:'名片' })),
        ...(data?.outgoing || []).map((p: any) => ({ ...p, relation:'申请已发出',badge:'名片' })),
      ];
      const size = Math.min(8, Math.floor((v.h-206)/79));
      const offset = this.pages(entries.length,size,v.h-74);
      const bottom = v.h - (entries.length > size ? 90 : 27);
      v.sheet(16,85,358,bottom-85);
      v.text('棋友 '+(data?.friends?.length ?? 0)+'　申请 '+((data?.incoming?.length ?? 0)+(data?.outgoing?.length ?? 0)),
        32,96,245,40,20,'#69350e',true);
      if (!entries.length) {
        v.art('friends',150,205,90,90);
        v.text('暂无棋友与申请',30,303,330,43,18,'#704624');
      }
      const rh=Math.min(82,(bottom-151)/size);
      entries.slice(offset,offset+size).forEach((p:any,i:number) =>
        this.entry(playerTag(p),playerTag(p),p.relation,playerHead(p),24,146+i*rh,342,rh,() => this.openPeer(p),p.badge));
      v.iconButton('刷新通讯录','refresh',313,92,() => c.reloadLobby());
      return;
    }
    if (screen === 'message' && this.selectedMessage) {
      const m = this.selectedMessage, mine = m.playerId === data.me.id;
      v.sheet(16,102,358,426);
      v.art(playerHead(m),32,119,55,55);
      v.text(playerTag(m),99,122,251,46,20,'#603316',true);
      const sticker = stickerFor(m.sticker);
      if (sticker) v.sticker(sticker.id, 158, 194, 74);
      v.text(m.text, 25, sticker ? 279 : 194, 340, sticker ? 70 : 192, 18, '#643b20', true);
      if (m.roomCode) {
        this.half('加入这张棋桌', 0, 406, () => c.joinRoom(m.roomCode));
        this.half('分享邀请', 1, 406, () => c.act(async () => {
          const native = (globalThis as any).wx;
          if (native?.shareAppMessage) {
            native.shareAppMessage({title:'来我的克朗棋桌',query:'pk=' + m.roomCode});
          } else {
            const url = invitationURL(m.roomCode);
            if (navigator.share) {
              try { await navigator.share({title:'克朗棋约桌',url}); }
              catch (error) { if ((error as Error).name !== 'AbortError') throw error; }
            } else {
              await navigator.clipboard.writeText(url);
              c.alert('邀请链接已复制');
            }
          }
        }));
      }
      if (!mine || m.recipientId) this.row('查看棋友名片', 476, () =>
        this.openPeer(mine ? { id: m.recipientId, publicId: m.recipientPublicId, name: m.recipientName || '棋友' } :
          { id: m.playerId, publicId: m.publicId, name: m.name }));
      return;
    }
    if (screen !== 'lobby' && screen !== 'rooms') return;
    const rooms = screen === 'rooms';
    const publicNotes = data?.publicMessages ?? data?.messages?.filter((m:any) => !m.recipientId) ?? [];
    const codeFor = (m:any) => m.roomCode || m.text.match(/^来我的棋桌 ([A-F0-9]{12})$/)?.[1];
    const messages = rooms ? publicNotes.filter((m:any) => codeFor(m)) : publicNotes;
    clubTab(v,'消息大厅',16,86,175,!rooms,() => { if (rooms) c.go('lobby',true); });
    clubTab(v,'对局大厅',199,86,175,rooms,() => { if (!rooms) c.go('rooms',true); });
    if (rooms) {
      v.modeCard(room ? '我的棋桌' : '创建房间',room ? room.code : '自定义规则','house','green',16,146,175,87,
        room ? () => c.go('room') : () => c.openRoomSetup());
      v.modeCard('加入房间','输入房号','scroll','blue',199,146,175,87,() => { c.joinCode=''; c.go('joinRoom'); });
    } else {
      this.half('写留言',0,147,() => c.editText('大厅留言',text => { void this.send(text); }));
      this.half(room ? '发布约桌邀请' : '先创建房间',1,147,room ?
        () => this.send('来我的棋桌 '+room.code,undefined,room.code) : () => c.openRoomSetup());
    }
    const top=rooms ? 248 : 207;
    const restore=rooms && c.community.rooms.recoverable && !room;
    const footer=v.h-86-(restore ? 55 : 0);
    v.sheet(16,top,358,footer-top-10);
    v.text(rooms ? '公开房间列表' : '大厅动态',31,top+7,242,41,20,'#683913',true);
    v.iconButton('刷新留言','refresh',312,top+2,() => c.reloadLobby());
    const y=top+54, size=3, rh=Math.min(90,(footer-y-21)/size);
    const offset=this.pages(messages.length,size,v.h-71);
    if (!messages.length) this.hint(rooms ? '暂无公开约桌。可以创建房间，邀请棋友。' : '暂无公开留言。',y+9);
    messages.slice(offset,offset+size).forEach((m:any,i:number) => {
      const code=codeFor(m), sticker=stickerFor(m.sticker);
      const name=m.recipientId && m.playerId===data.me.id && m.recipientName ?
        '发给 '+playerTag({name:m.recipientName,publicId:m.recipientPublicId,id:m.recipientId}) : playerTag(m);
      const head=rooms ? 'item-walnut' : playerHead(m);
      this.entry(name,rooms ? m.name+'的棋房' : m.name,code ? '约桌邀请　'+code : m.text,head,
        22,y+i*rh,346,rh,() => { this.selectedMessage={...m,roomCode:code}; c.go('message'); },rooms ? '详情' : '查看');
      if (sticker) v.sticker(sticker.id,29,y+i*rh+(rh-44)/2,44);
    });
    if (restore) this.row('恢复好友桌',footer,() => c.resumeRoom());
  }
  private drawRankings() {
    const c = this.c, v = c.v;
    const top = 82, x = 107, w = 273, footer = v.h - 80;
    Object.entries(boards).forEach(([key,label],i) =>
      clubTab(v,label,10,top+i*55,91,key===this.board,() => this.selectBoard(key),label.replace('榜','')));
    v.sheet(x,top,w,footer-top-6);
    let head = top + 6;
    if (this.board.startsWith('level-')) {
      const level = LEVELS[this.levelIndex];
      const chapter = CHAPTERS[Math.floor(this.levelIndex / CHAPTER_SIZE)];
      const jump = (delta: number) => () => this.selectBoard(this.board, this.levelIndex + delta);
      v.plate('mahogany',x+5,head,w-10,105);
      v.text('第 '+(this.levelIndex+1)+' 关 · '+level.title,x+9,head+3,w-18,27,17,'#fff2c7');
      v.text(chapter.title+' · 限 '+level.shots+' 杆',x+9,head+29,w-18,21,14,'#ffd695');
      v.button('上一章',x+12,head+52,69,46,jump(-CHAPTER_SIZE),false,'','','上章');
      v.button('上一关',x+85,head+52,49,46,jump(-1),true,'','','‹');
      v.button('下一关',x+139,head+52,49,46,jump(1),true,'','','›');
      v.button('下一章',x+192,head+52,69,46,jump(CHAPTER_SIZE),false,'','','下章');
      head += 106;
    }
    v.text('名次',x+5,head,43,38,15,'#73421b');
    v.text('棋手',x+63,head,103,38,15,'#73421b',true);
    v.text(this.board==='level-time' ? '用时 ↑' : '成绩 ↓',x+w-81,head,70,38,15,'#73421b');
    const entries = this.rankData?.entries ?? [], me = this.rankData?.me;
    const rank = me?.rank ?? (me ? entries.findIndex((p:any) => p.id === me.id) + 1 : 0);
    const personal = rank ? '第 ' + rank + ' 名' : !this.rankData ? '—' : me ? '榜外' : '暂无成绩';
    v.plate('gold',x,footer,w,60);
    v.emblem('gold-crown',x+26,footer+29,35);
    v.text('我的排名',x+48,footer+3,77,53,16,'#753f16',true);
    v.text(personal,x+119,footer+3,w-129,me ? 29 : 53,18,'#63320d');
    if (me) v.text(valueLabel(this.board,me.value),x+119,footer+29,w-129,24,14,'#864c1c');
    if (!entries.length) {
      v.text(this.rankFailed ? '读取失败，点左侧榜单重试' : this.rankData ? '暂无已结算成绩' : '正在读取榜单…',x+8,head+76,w-16,55,16,'#865d36');
      return;
    }
    const rh=66, y=head+38;
    this.list = new ClubList(v.layer,{x:x+6,y,w:w-12,h:footer-y-16},entries.length,rh,v.targets,(group,i) => {
      const player=entries[i], rank=player.rank ?? i+1, g=group.addComponent(Graphics);
      const mine = player.id === me?.id;
      if (mine) rect(g,0,1,w-17,rh-2,'#ffda83',10);
      line(g,4,rh-1,w-20,rh-1,1,'#deb88a');
      if (rank<=3) rect(g,3,(rh-28)/2,28,27,['#efb437','#afb5c7','#d89a67'][rank-1],12);
      v.text(String(rank),0,0,34,rh,17,'#70380c',false,group);
      v.art(playerHead(player),34,(rh-38)/2,38,38,group);
      v.text(player.name,76,4,101,32,17,'#51280e',true,group);
      v.text('#'+player.publicId,76,33,101,24,12,'#805b3b',true,group);
      v.text(valueLabel(this.board,player.value),178,0,78,rh,15,'#753f16',false,group);
      if (!mine) return {name:playerTag(player), fn:() => this.openPeer(player)};
    }, offset => { this.rankOffset = offset; }, this.rankOffset);
  }
}
