import { invitationURL } from '../../src/friends.mjs';
import type { CarromTable } from './CarromTable';
import { LEVELS } from '../../src/content.mjs';
import { STICKERS } from '../../src/club-wallet.mjs';
import { gold, muted } from './TableView';

export const communityScreens = new Set(['club', 'lobby', 'rooms', 'contacts']);
export function playerTag(p: any) {
  return p.name + '#' + (p.publicId ?? p.id);
}

const labels: Record<string, string> = {
  lobby: '消息大厅', rooms: '对局大厅', contacts: '棋友与申请', message: '留言详情',
  ranks: '排行榜', rankLevels: '选择关卡', board: '排行榜',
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
  private pendingBoard = 'level-score';
  private levelId = '';
  private rankData: any = null;
  private rankRequest = 0;
  constructor(private c: CarromTable) {}
  captureSelection() {
    const { selectedMessage, board, pendingBoard, levelId, rankData } = this;
    return () => {
      Object.assign(this, { selectedMessage, board, pendingBoard, levelId, rankData });
    };
  }
  private row(name: string, y: number, fn: (() => void) | null, detail = '') {
    this.c.v.button(name, 22, y, 346, detail ? 62 : 48, fn, false, detail);
  }
  private half(name: string, side: number, y: number, fn: (() => void) | null) {
    this.c.v.button(name, 22 + side * 177, y, 168, 46, fn);
  }
  private hint(text: string, y = 182) {
    this.c.v.text(text, 27, y, 336, 60, 17, muted, true);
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
  private openBoard(kind: string, levelId = '') {
    this.board = kind;
    this.levelId = levelId;
    this.rankData = null;
    if (this.c.screen === 'board') { this.c.page=0; this.c.render(); void this.loadBoard(); }
    else this.c.go('board');
  }
  async loadBoard() {
    const c = this.c, token = ++this.rankRequest, screen = c.screen;
    if (screen === 'ranks') { this.board='progress';this.levelId='';this.rankData=null; }
    if (!c.community.enabled) return;
    try {
      const data = await c.community.rankings(this.board, this.levelId);
      if (token !== this.rankRequest || !c.isValid || c.screen !== screen) return;
      this.rankData = data;
      c.render();
    } catch (error) {
      if (token === this.rankRequest && c.isValid && c.screen === screen) c.reportError(error);
    }
  }
  draw() {
    const c = this.c, v = c.v, screen = c.screen, data = c.lobbyData;
    const title = labels[screen];
    if (!title) return;
    const hint = screen === 'board' && this.levelId ? LEVELS.find((l: any) => l.id === this.levelId)?.title || '' : '';
    v.header(title, hint, () => c.back());
    if (!c.community.enabled) {
      this.hint('当前为离线模式。联网后可使用棋社服务。',126);
      if (screen === 'rooms') this.row('同机对战', 242, () => c.chooseTable('local'));
      return;
    }
    if (screen === 'ranks' || screen === 'board' || screen === 'rankLevels') {
      this.drawRankings();
      return;
    }
    const room = c.community.rooms.room;
    if (screen === 'contacts') {
      v.button('在线棋手',21,113,171,47,() => c.overlay.open('online'));
      v.button('我的信箱',198,113,171,47,() => c.overlay.open('mail'));
      const entries = [
        ...(data?.incoming || []).map((p: any) => ({ ...p, relation: '收到的好友申请' })),
        ...(data?.friends || []).map((p: any) => ({ ...p, relation: '我的棋友' })),
        ...(data?.outgoing || []).map((p: any) => ({ ...p, relation: '申请已发出' })),
      ];
      if (!entries.length) this.hint('暂无棋友与申请。');
      const offset = this.pages(entries.length, 5);
      entries.slice(offset, offset + 5).forEach((p: any, i: number) => {
        this.row(playerTag(p), 180 + i * 65, () => this.openPeer(p), p.relation || '在线 · 查看名片');
      });
      v.iconButton('刷新通讯录', 'refresh', 318, 517, () => c.reloadLobby());
      return;
    }
    if (screen === 'message' && this.selectedMessage) {
      const m = this.selectedMessage, mine = m.playerId === data.me.id;
      v.text(playerTag(m), 25, 135, 340, 45, 20, gold, true);
      const sticker = stickerFor(m.sticker);
      if (sticker) v.sticker(sticker.id, 158, 194, 74);
      v.text(m.text, 25, sticker ? 279 : 194, 340, sticker ? 70 : 192, 18, gold, true);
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
    v.button('消息大厅', 19, 104, 172, 48, rooms ? () => c.go('lobby',true) : null,!rooms);
    v.button('对局大厅', 199, 104, 172, 48, !rooms ? () => c.go('rooms',true) : null,rooms);
    if (rooms) {
      v.modeCard(room ? '我的棋桌' : '创建房间', room ? room.code : '自选桌规和人数','house','#568441',20,173,171,71,
        room ? () => c.go('room') : () => c.openRoomSetup());
      v.modeCard('加入房间','输入房号','table','#386fa9',199,173,171,71,
        () => { c.joinCode=''; c.go('joinRoom'); });
      v.text('公开约桌',25,255,338,40,20,gold,true);
    } else {
      this.half('写留言', 0, 179, () => c.editText('大厅留言', text => { void this.send(text); }));
      this.half(room ? '发布约桌邀请' : '先创建房间', 1, 179, room ? () => this.send('来我的棋桌 ' + room.code,undefined,room.code) : () => c.openRoomSetup());
      v.text('大厅动态',25,255,338,40,20,gold,true);
    }
    const size = 3, y = 303;
    const offset = this.pages(messages.length, size, v.h - 63);
    if (!messages.length) this.hint(rooms ? '暂无公开约桌。可以创建房间，邀请棋友。' : '暂无公开留言。', y + 12);
    messages.slice(offset, offset + size).forEach((m: any, i: number) => {
      const code = m.roomCode ?? m.text.match(/^来我的棋桌 ([A-F0-9]{12})$/)?.[1];
      const caption = m.recipientId && m.playerId === data.me.id && m.recipientName ?
        '发给 ' + playerTag({ name: m.recipientName, publicId: m.recipientPublicId, id: m.recipientId }) : playerTag(m);
      this.row(caption, y + i * 70, () => {
        this.selectedMessage = { ...m, roomCode: code };
        c.go('message');
      }, code ? '约桌邀请　' + code : m.text);
      const sticker = stickerFor(m.sticker);
      if (sticker) v.sticker(sticker.id, 31, y + i * 70 + 7, 44);
    });
    this.half('棋友与申请', 0, 533, () => c.go('contacts'));
    v.iconButton('刷新留言', 'refresh', 318, 533, () => c.reloadLobby());
    if (rooms && c.community.rooms.recoverable && !room) this.row('恢复好友桌', 587, () => c.resumeRoom());
  }
  private drawRankings() {
    const c = this.c;
    if (c.screen === 'rankLevels') {
      const offset = this.pages(LEVELS.length, 8);
      LEVELS.slice(offset, offset + 8).forEach((level: any, i: number) => {
        this.half((offset + i + 1) + ' ' + level.title, i % 2, 146 + Math.floor(i / 2) * 85,
          () => this.openBoard(this.pendingBoard, level.id));
      });
    } else {
      const v=c.v;
      Object.entries(boards).forEach(([key,label],i) => {
        const x=18+(i%3)*119,y=109+Math.floor(i/3)*53;
        v.button(label,x,y,114,46,() => {
          if (key.startsWith('level-')) { this.pendingBoard=key; c.go('rankLevels'); }
          else this.openBoard(key);
        },key===this.board,'','',label.replace('榜',''));
      });
      v.art('walnut',21,225,348,45);
      v.text('名次　　 棋手',42,226,236,42,16,'#fff0cc',true);
      v.text('成绩',284,226,72,42,16,'#ffe5aa');
      const entries=this.rankData?.entries ?? [], offset=this.pages(entries.length,5);
      if (!entries.length) this.hint(this.rankData ? '暂无已结算成绩。' : '正在读取榜单…',292);
      entries.slice(offset,offset+5).forEach((player:any,i:number) => {
        const y=278+i*59,rank=offset+i+1;
        v.art('parchment',21,y,348,55);
        v.text(String(rank),29,y,39,55,21,rank<=3 ? '#aa5a19' : '#725338');
        v.art('avatar',70,y+7,40,40);
        v.text(player.name,119,y+3,153,27,18,'#553017',true);
        v.text('#'+player.publicId,119,y+28,152,21,13,'#8a603e',true);
        v.text(valueLabel(this.board,player.value),270,y,87,55,16,'#754116');
        v.targets.push({name:playerTag(player),x:21,y,w:348,h:55,fn:() => this.openPeer(player)});
      });
      v.iconButton('刷新排行','refresh',320,576,() => this.loadBoard());
    }
  }
}
