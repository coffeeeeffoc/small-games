import { Graphics, Color, tween } from 'cc';
import { drawShop } from './ClubShop';
import { controlRanges } from '../../src/aim.mjs';
import { drawDevPages } from '../../../../../platforms/dev-tools/session.mjs';
import { LEVELS, CHAPTERS, CHAPTER_SIZE } from '../../src/content.mjs';
import { LOCAL_GOODS, GOODS, ownsGood, clubDay, equippedGoods } from '../../src/club-wallet.mjs';
import { FRIEND_LEVELS } from '../../src/friends-content.mjs';
import { circle, node, ring, line, rect, ink, muted, gold } from './TableView';
import type { CarromTable } from './CarromTable';

export const TABLES = [
  ['classic', '经典单打', '2人 · 先进本色再盖红后，盖后先清本色胜。', 2, 2],
  ['classic-doubles', '经典双打', '4人 · 对坐组队，共用本色棋子与胜负。', 4, 4],
  ['count', '家庭抢子', '2–4人 · 任意普通子一枚一分，清台比总数。', 2, 4],
  ['points', '分值对战', '2–4人 · 黑1分、白2分，红后盖住得5分。', 2, 4],
  ['colors', '彩色个人战', '2–4人 · 每人一种标记，率先清完本色获胜。', 2, 4],
  ['hikone', '彦根收王', '2人 · 先清自己的十二枚，再单独打进王。', 2, 2],
  ['polarity', '冰封争色', '2–4人 · 击球子碰库并进本色，可冻住下家一子。', 2, 4],
  ['mixer', '北美数字环', '2–4人 · 争取高分环，大奖环25分。', 2, 4],
  ['singles', '棋社积分单打', '2人 · 本色每枚1分，红后盖住加3分。', 2, 2],
  ['doubles', '棋社积分双打', '4人 · 对坐共用积分，清台时比较总分。', 4, 4],
] as const;
export const TRICKS = [
  ['magnet', '两极引力', 'N 推开、S 吸引滑行中的棋子，六杆清三子。'],
  ['orbit', '流动磁极', 'N、S 沿轨道移动，八杆内清三子。'],
  ['glacier', '冰封棋阵', '撞开冰层再进袋，冰上的刻痕提示余量。'],
  ['rebound', '回弹工坊', '借助弹柱和库边，规划第二次碰撞。'],
  ['marsh', '沙洲慢台', '沙区减速，右侧软库吸力，七杆清三子。'],
  ['longboard', '长台远射', '大台、小袋、低阻力，八杆清四子。'],
  ['endless', '无尽球房', '进袋随机补子，连续进球提高每子得分。'],
] as const;

export function drawMenu(c: CarromTable) {
  const v = c.v,
    h = v.h,
    d = c.save.data,
    w = c.clubWallet,
    goods = c.community.enabled ? GOODS : LOCAL_GOODS,
    room = c.community.rooms.room;
  const go = (s: string) => () => c.go(s),
    back = () => c.back();
  const row = (t: string, y: number, fn: (() => void) | null, info = '', hi = false) =>
    v.button(t, 22, y, 346, info ? 64 : 47, fn, hi, info);
  const half = (t: string, i: number, y: number, fn: (() => void) | null, hi = false) =>
    v.button(t, 22 + i * 178, y, 168, 46, fn, hi);
  const nav = (page: number, pages: number, set: (n: number) => void, y = h - 82) => {
    if (pages < 2) return;
    v.button('向左翻', 73, y, 62, 46, page > 0 ? () => set(page - 1) : null, false, '', '', '‹');
    v.text((page+1)+' / '+pages, 139, y, 112, 46, 17, c.screen === 'club' ? ink : '#ffe8be');
    v.button('向右翻', 255, y, 62, 46, page + 1 < pages ? () => set(page + 1) : null, false, '', '', '›');
  };
  const tip = (t: string, y: number) => v.text(t, 24, y, 342, 44, 15, muted, true);
  switch (c.screen) {
    case 'home': {
      const resume = !!(d.table || d.legacy.match);
      const earnedStars = Object.values(d.legacy.stars) as number[];
      v.homeBar(
        c.coinsKnown ? w.balance : '—',
        earnedStars.length,
        earnedStars.reduce((sum, n) => sum + n, 0),
        () => c.openSettings(),
        c.lobbyData?.me ? c.lobbyData.me.name : undefined,
      );
      const announcement = c.lobbyData?.announcements?.[0]?.title;
      if (announcement) v.bulletin('棋社公告', announcement, h*.092, () => c.overlay.open('announcements'));
      const side = (name: string, icon: string, right: boolean, i: number, fn: () => void, count?: number) =>
        v.shortcut(name, icon, right ? 326 : 8, v.shortcutY(i,c.dev.enabled), fn, count);
      side('转盘','wheel-icon',false,0,go('wheel'));
      side('消息','messages',false,1,() => c.overlay.open('mail'));
      side('棋友','friends',false,2,go('contacts'));
      side('任务','missions',false,3,go('tasks'));
      side('商城','present',true,0,go('shop'));
      side('背包','wardrobe',true,1,go('bag'));
      side('在线玩家','head-girl',true,2,() => c.overlay.open('online'),c.lobbyData?.onlineCount);
      side('选择玩法','play-modes',true,3,go('modes'));
      v.targets.push({name:'我的会所',x:8,y:3,w:134,h:46,fn:go('club')});
      const roomResume = c.community.enabled && (room || c.community.rooms.recoverable);
      const play = roomResume ? '回到好友桌' : resume ? '继续棋局' : '开始对局';
      v.homeAction(play, 73, h*.738, 244, h*.088,
        roomResume ? (room ? go('room') : () => c.resumeRoom()) : resume ? () => c.continueGame() : go('modes'));
      if (roomResume && resume) v.button('继续本机棋局',125,h*.83,140,32,() => c.continueGame());
      const bottom = h * .861;
      [['对局大厅','rooms','purple','house'],['排行榜','ranks','purple','trophy'],['关卡挑战','levels','orange','target']]
        .forEach(([label,dest,tint,icon],i) => v.modeCard(label, '', icon, tint, 9+i*125, bottom, 122, h*.129, go(dest)));
      if (c.notice || c.save.warning) v.text(c.notice || c.save.warning, 10, h*.828, 370, 29, 14, '#fff2ce');
      break;
    }
    case 'modes': {
      v.header('开始对局', '', back);
      const modes: [string,string,() => void][] = [
        ['经典对战','与阿洛单打，收本色、盖红后', () => c.newSolo(null,'classic')],
        ['人机对战','选择桌规、人数，与电脑切磋', () => c.chooseTable('ai')],
        ['同机对战','共用一部手机，轮流出杆', () => c.chooseTable('local')],
        ['好友联机','创建棋桌，或凭房号加入', go('rooms')],
        ['自由练习','不限杆数，自由试打', () => c.newSolo(null,'training')],
        ['关卡挑战','十章棋谱，挑战三星', go('levels')],
        ['无尽模式','连续进球，挑战自己的纪录', () => c.newSolo(null,'endless')],
        ['机关挑战','磁极、冰层与回弹棋桌',go('tricks')],
      ];
      const gap=(h-83)/9;
      modes.forEach(([name,detail,fn],i) => v.modeBanner(i,name,detail,69+i*gap,gap-1,fn));
      v.modeCard('更多规则','查看击球操作与各类玩法规则','scroll','purple',12,69+8*gap,366,gap-1,go('help'));
      break;
    }
    case 'tasks': {
      v.header('任务','',back);
      const today=c.community.enabled ? new Date(c.walletNow+8*3600000).toISOString().slice(0,10) : clubDay(new Date(c.walletNow));
      const cleared=Object.keys(d.legacy.stars).length;
      const count=goods.filter(item => ownsGood(w,item.id,c.walletNow)).length;
      const page=Math.min(c.page,2);
      const select=(n:number) => {c.page=n; c.render();};
      const top=h*.147;
      [['全部任务',0],['每日任务',1],['成长任务',2]].forEach(([name,n],i) =>
        v.button(String(name),9,top+8+i*62,88,55,() => select(Number(n)),i===page));
      type TaskRow = [string,string,string,number,string,() => void];
      const daily: TaskRow[] = [
        ['每日签到','签到领取 30 金币',w.lastSign===today ? '1/1':'0/1',w.lastSign===today ? 1:0,w.lastSign===today?'已领取':'领取',() => c.wallet('sign')],
        ['每日装扮','幸运转盘抽取赠礼',w.lastDraw===today?'1/1':'0/1',w.lastDraw===today ? 1:0,'去转盘',go('wheel')],
      ];
      const progress: TaskRow[] = [
        ['关卡挑战','完成棋谱挑战',cleared+'/'+LEVELS.length,cleared/LEVELS.length,'去挑战',go('levels')],
        ['本机对局','已完成的对局',String(w.games)+' 局',0,'去对局',go('modes')],
        ['我的收藏','已拥有的装扮',count+'/'+goods.length,count/goods.length,'去查看',go('bag')],
      ];
      const rows = page===0 ? [...daily, ...progress] : page===1 ? daily : progress;
      v.sheet(101,top,281,rows.length*100+19);
      rows.forEach(([name,info,value,progress,action,fn],i) => {
        const y=top+9+i*100, g=node(v.layer,'任务进度').addComponent(Graphics);
        if (i) line(g,111,y-2,371,y-2,1,'#e5c8a3');
        v.art(i===0?'currency':'gift-box',111,y+14,37,37);
        v.text(name,151,y+2,144,29,18,'#502d18',true);
        v.text(info,151,y+33,140,24,13,'#875331',true);
        rect(g,151,y+72,78,8,'#dabb91',4);
        if (progress>0) rect(g,151,y+72,Math.max(8,78*progress),8,'#edae27',4);
        v.text(value,228,y+60,53,31,13,'#704522');
        v.button(name,288,y+21,82,45,fn,true,'','',action);
      });
      break;
    }
    case 'wheel': {
      v.header('幸运转盘','',back);
      const cy=h*.44, cx=122, rad=107;
      const wheel=node(v.layer,'鎏金奖盘').addComponent(Graphics);
      circle(wheel,cx,cy+5,rad+9,'#64300c'); circle(wheel,cx,cy,rad+9,'#f7ae26');
      ring(wheel,cx,cy,rad+8,2,'#ffe99a');
      const pool=c.wheelPool || goods.filter(g => !ownsGood(w,g.id,c.walletNow)).map(g => g.slot);
      const slots=pool.length ? pool : ['金币'], names=Array.from(new Set<string>(slots));
      let angleStart=0,selectedAngle=90;
      const tints=['#e57251','#b871cc','#6f80db','#f6b23a','#82aa69','#d98bc7'];
      const prizes: Record<string,string>={'棋子':'currency','棋桌':'gold-lobby','头像':'head-boy','首页':'scroll','表情':'head-girl','装饰':'gold-crown','金币':'currency'};
      names.forEach((slot,i) => {
        const a=angleStart,b=a+2*Math.PI*slots.filter(s => s===slot).length/slots.length;
        angleStart=b;
        if (slot===c.wheelPrize) selectedAngle=(a+b)*90/Math.PI;
        wheel.fillColor=new Color().fromHEX(tints[i%tints.length]);
        wheel.moveTo(cx,-cy); wheel.arc(cx,-cy,rad,a,b,true); wheel.lineTo(cx,-cy); wheel.close(); wheel.fill();
        const mid=(a+b)/2, x=cx+Math.cos(mid)*78, y=cy-Math.sin(mid)*78;
        v.art(prizes[slot]||'gift-box',x-12,y-19,24,24);
        v.text(slot,x-24,y+5,48,17,12,'#fff7dd');
      });
      for (let i=0;i<32;i++) {
        const a=2*Math.PI*i/32;
        circle(wheel,cx+(rad+4)*Math.cos(a),cy+(rad+4)*Math.sin(a),2.5,'#fff0a2');
      }
      const pointer=node(v.layer,'转盘指针',cx,cy),arrow=pointer.addComponent(Graphics);
      arrow.fillColor=new Color().fromHEX('#fff0a1');
      arrow.moveTo(20,-9);arrow.lineTo(51,0);arrow.lineTo(20,9);arrow.close();arrow.fill();
      circle(arrow,0,0,31,'#ffdb73');circle(arrow,0,0,28,'#cc4324');
      v.text('大奖',cx-28,cy-17,56,34,19,'#fff5cf');
      if (c.wheelAnimate && !d.reduced) tween(pointer).to(1.4,{angle:selectedAngle+720},{easing:'cubicOut'}).start();
      else pointer.angle=selectedAngle;
      c.wheelAnimate=false;
      v.button('今日抽奖',243,cy-72,137,65,() => c.wallet('draw'),true,'','','领取装扮');
      v.button('我的背包',243,cy+4,137,55,go('bag'));
      v.text('每日可领取一次',239,cy+67,143,26,14,'#ffdfb3');
      v.art('gift-box',24,cy+rad+4,53,53);
      v.art('present',64,cy+rad+30,44,44);
      break;
    }
    case 'tables':
    case 'tricks': {
      const all = c.screen === 'tables' ? TABLES : TRICKS,
        traditional = c.screen === 'tables';
      v.header(
        traditional ? '对战棋桌' : '机关棋桌',
        traditional ? '先选一张桌，再选对手与人数。' : '每桌一个新规则，棋面会标出机关。',
        back,
      );
      half('传统与家庭', 0, 136, () => c.go('tables', true), traditional);
      half('机关挑战', 1, 136, () => c.go('tricks', true), !traditional);
      const page = c.page;
      all
        .slice(page * 5, page * 5 + 5)
        .forEach((a, i) =>
          row(
            a[1],
            196 + 73 * i,
            () => (traditional ? c.setup(a[0]) : c.newSolo(null, a[0])),
            a[2],
          ),
        );
      nav(c.page, Math.ceil(all.length / 5), (p) => {
        c.page = p;
        c.render();
      });
      break;
    }
    case 'setup': {
      const t = TABLES.find((a) => a[0] === c.mode)!;
      v.header(t[1], t[2], back);
      tip('参与人数', 142);
      for (let i = 2; i <= 4; i++)
        v.button(
          i + ' 人',
          22 + (i - 2) * 117,
          190,
          110,
          49,
          i < t[3] || i > t[4]
            ? null
            : () => {
                c.count = i;
                c.render();
              },
          c.count === i,
        );
      if (c.tableIntent !== 'local') row('与电脑切磋', 268, () => c.startTable(true), '你先手，阿洛与其他电脑按顺序出杆。', true);
      if (c.tableIntent !== 'ai') row('同机轮流', c.tableIntent === 'local' ? 268 : 344, () => c.startTable(false), '轮到谁，就把设备交给谁。');
      if (!c.tableIntent) row(
        '创建联机桌',
        420,
        c.community.enabled ? () => c.openRoomSetup(false,true) : null,
        c.community.enabled ? '朋友各用自己的手机，准备后由房主开局。' : '当前为离线配置',
      );
      break;
    }
    case 'levels': {
      const pages = Math.ceil(LEVELS.length / 6),
        p = c.levelPage;
      v.header('关卡挑战', '限杆内清台即可过关。零犯规并达到标杆可得三星。', back);
      v.text(
        '第 ' +
          (Math.floor((p * 6) / CHAPTER_SIZE) + 1) +
          ' 章   ' +
          CHAPTERS[Math.floor((p * 6) / CHAPTER_SIZE)].title +
          '     ' +
          (p * 6 + 1) +
          '–' +
          Math.min(p * 6 + 6, LEVELS.length) +
          ' 关',
        22,
        123,
        346,
        32,
        17,
        gold,
        true,
      );
      LEVELS.slice(p * 6, p * 6 + 6).forEach((l: any, i: number) => {
        const j = p * 6 + i,
          open = c.unlocked(j),
          stars = d.legacy.stars[l.id] || 0;
        const cardHeight = Math.min(136, (h - 269) / 3);
        v.lesson(
          22 + (i % 2) * 178,
          159 + Math.floor(i / 2) * (cardHeight + 8),
          168,
          cardHeight,
          l,
          j,
          stars,
          open ? () => c.newSolo(l.id, 'classic') : null,
        );
      });
      nav(p, pages, (n) => {
        c.levelPage = n;
        c.render();
      });
      break;
    }
    case 'dev':
    case 'console':
    case 'requests':
      drawDevPages(c.dev, c.screen, c.page, {
        header: (title: string, hint: string) => v.header(title, hint, back),
        row: (label: string, y: number, fn: () => void) => {
          const match = label.match(/^(.*?)  ·  (开|关)$/);
          if (match) v.toggle(match[1], 'settings', y, match[2] === '开', fn, label);
          else row(label, y, fn);
        },
        actions: [['引导线长度', () => c.showLengths()]],
        tip,
        nav,
        go,
        line: (text: string, y: number) => v.text(text, 22, y, 346, 50, 14, ink, true),
        refresh: () => c.render(),
        setPage: (p: number) => {
          c.page = p;
          c.render();
        },
      });
      break;
    case 'pause': {
      v.header('全局设置', '', back);
      v.emblem('gear',119,30,36);
      const top = h * .119;
      v.plate('mahogany',12,top-9,366,190);
      const space = Math.min(102, (h - top - 380) / 3);
      const actions = top + 199;
      const switches = [
        ['声音', 'sound', d.legacy.sound, () => c.setting('sound')],
        ['减弱动态', 'motion', d.reduced, () => c.setting('reduced')],
        [
          '球路提示',
          c.guideEntitled ? 'guide' : 'video',
          c.guideVisible,
          c.guideAvailable ? () => c.toggleGuide() : null,
        ],
      ] as const;
      switches.forEach(([title, icon, on, fn], i) =>
        v.toggle(
          title === '球路提示' && !c.guideEntitled
            ? fn
              ? '球路提示 · 视频解锁'
              : '球路提示 · 暂不可用'
            : title,
          icon,
          top + i * 61,
          on,
          fn,
          title + '  ·  ' + (on ? '开启' : '关闭'),
        ),
      );
      v.modeBanner(7,'击球手感','力度 '+c.controls.power+'%   旋转 '+c.controls.rotation+'%',actions,space-5,go('tuning'));
      v.modeBanner(4,'引导线长度','母球 '+c.controls.cue+'%   子球 '+c.controls.object+'%',actions+space,space-5,() => c.showLengths());
      v.modeBanner(0,'操作与规则','摆位、出杆与各桌玩法',actions+space*2,space-5,go('help'));
      if (c.dev.enabled) v.button('开发调试',117,actions+space*3+5,156,46,go('dev'),false,'','settings');
      v.homeAction(c.settingsFrom === 'play' ? '继续棋局' : '回到会所',80,h-114,230,63,back);
      break;
    }
    case 'tuning':
    case 'guideLengths': {
      const guides = c.screen === 'guideLengths';
      v.header(
        guides ? '引导线长度' : '击球手感',
        guides ? '0% 为短线，100% 延伸到下一次接触。' : '回拉经过球心瞄准。调高旋转灵敏度，转向更直接。',
        back,
      );
      (guides ? ['cue', 'object'] : ['power', 'rotation']).forEach((key, i) => {
        const range = controlRanges[key as keyof typeof controlRanges];
        v.range(key, range.label, 22, 157 + i * 98, 346, range.min, range.max, c.controls[key]);
      });
      break;
    }
    case 'help': {
      const rules = c.rules;
      v.header('操作与规则', '', back);
      tip('拖动底线滑轨摆位，按住母球向后拉。上方力度条越满，击球越重。', 113);
      tip('松手击球。要重新摆位，拖到滑轨右侧的「撤杆」再松手。', 171);
      tip('开启球路提示后，可查看首碰位置和目标子的运动方向。', 229);
      tip(
        c.settingsFrom === 'play'
          ? c.ruleText()
          : '经典单打先收本色，再收红后并补进一枚本色子，最后清完本色获胜。',
        300,
      );
      tip(
        '无尽模式每进一子随机补一子。每杆有进球就续连击，连续 ' +
          rules.missLimit +
          ' 杆未进球结束。',
        368,
      );
      let from = 1;
      const tiers = rules.tiers.map((t: any) => {
        const label = from + '–' + t.through + ' 连击：每子 ' + t.points + ' 分';
        from = t.through + 1;
        return label;
      });
      v.text(
        tiers.join('　') +
          '。此后每 ' +
          rules.extraEvery +
          ' 连击，每子再加 ' +
          rules.extraPoints +
          ' 分。',
        24,
        430,
        342,
        94,
        15,
        gold,
      );
      break;
    }
    case 'result': {
      const hostCanRematch = room && room.hostId === room.players[room.you]?.id;
      const replay = c.online ? (hostCanRematch ? '同桌再战' : '回到好友桌') : '再来一局';
      const next = c.nextLesson();
      v.resultCard(
        c.resultSummary(),
        replay,
        () => c.again(),
        () => c.exitPlay(),
        c.canBonus() ? () => c.claimBonus() : null,
        next ? () => c.newSolo(next.id, 'classic') : null,
      );
      break;
    }
    case 'club': {
      v.header('我的会所', '', back);
      const me = c.lobbyData?.me;
      const online = c.community.enabled;
      const owned = goods.filter(item => ownsGood(w, item.id, c.walletNow));
      const worn = equippedGoods(w, c.walletNow);
      const stars = Object.values(d.legacy.stars) as number[];
      const summary = [
        ['我的金币', c.coinsKnown ? w.balance : '—'],
        ['完成对局', c.coinsKnown ? w.games : '—'],
        ['对战积分', online ? me?.points ?? '—' : '—'],
        ['本机通关', stars.length + ' / ' + LEVELS.length],
        ['累计星数', stars.reduce((sum,n) => sum+n,0)],
        ['无尽最高', d.best],
      ];
      v.sheet(15, 83, 360, 309);
      v.art('head-boy', 33, 102, 75, 75);
      v.portraitMark(worn['头像'], worn['装饰'], 70, 139, 36);
      v.text(online ? me?.name ?? '棋社棋手' : '本机棋手', 120, 101, 231, 37, 23, '#603316', true);
      v.text(me ? '#' + (me.publicId ?? me.id) : online ? '等待连接' : '本机存档',
        120, 142, 119, 30, 16, '#85502c', true);
      if (online)
        v.button('修改昵称', 244, 135, 111, 46, () => c.editText('修改昵称（2–16 字，可重名）', name =>
          c.act(async () => {
            await c.community.rooms.profile(name);
            await c.reloadLobby();
            c.alert('昵称已更新');
          })), true);
      const rules = node(v.layer, '个人战绩').addComponent(Graphics);
      line(rules, 33, 193, 357, 193, 1, '#ddb988');
      summary.forEach(([label,value],i) => {
        const x=30+(i%3)*110, y=205+Math.floor(i/3)*87;
        v.text(String(value),x,y,110,40,23,'#96420f');
        v.text(String(label),x,y+39,110,30,16,'#85502c');
      });
      const perPage = 3, pages = Math.ceil(owned.length / perPage);
      c.page = Math.max(0, Math.min(c.page, pages-1));
      const top = 409, bottom = Math.min(h-15, top+287);
      v.sheet(15,top,360,bottom-top);
      v.text('我的收藏',35,top+12,160,40,21,'#603316',true);
      v.text(c.coinsKnown ? owned.length+' / '+goods.length : '—',270,top+12,85,40,18,'#85502c');
      if (!owned.length) {
        v.art('satchel',153,top+64,84,84);
        v.text(c.coinsKnown ? '暂未收藏装扮' : '正在读取收藏…',32,top+152,326,42,17,'#85502c');
      }
      const start = c.page * perPage;
      owned.slice(start,start+perPage).forEach((item,i) => {
        const x = 33+i*111, y=top+58;
        v.art('item-'+item.id,x+9,y,84,84);
        v.text(item.name,x,y+87,102,30,16,'#603316');
        const state = worn[item.slot]===item.id ? '已装备' : item.days
          ? '至 '+new Date(w.expires[item.id]).toLocaleDateString() : '已拥有';
        v.text(state,x,y+117,102,27,14,'#85502c');
      });
      if (pages>1) nav(c.page,pages,n => {c.page=n; c.render();},bottom-53);
      break;
    }
    case 'goodsDetail':
    case 'bag':
    case 'shop':
      drawShop(c);
      break;
    case 'joinRoom': {
      v.header('加入房间','',back);
      v.text('输入房间号',50,h*.16,290,42,24,'#fff0cf');
      const code = c.joinCode;
      const step=51;
      for (let i=0;i<12;i++) {
        const x=43+(i%6)*step,y=h*.264+Math.floor(i/6)*55;
        v.sheet(x,y,46,51);
        v.text(code[i] || '·',x,y,46,51,24,code[i] ? '#47250f' : '#c9a57a');
      }
      const edit = () => c.editText('输入房号或邀请链接',text => c.setJoinCode(text));
      v.targets.push({name:'输入房号',x:40,y:h*.264,w:310,h:109,fn:edit});
      const editY=h*.264+123;
      v.button(code ? '修改房号' : '填写房号',111,editY,168,46,edit);
      v.sheet(22,editY+59,346,64);
      v.text('房间密码',36,editY+68,101,45,17,'#693d23',true);
      c.drawPassword(editY+68);
      v.button('加入房间',57,editY+143,276,57,code ? () => c.joinRoom(code) : null,true);
      if (c.notice) {
        v.plate('copper',22,editY+207,346,44);
        v.text(c.notice,30,editY+208,330,39,16,'#fff0cf');
      }
      break;
    }
    case 'roomSetup':
      c.drawRoomSetup();
      break;
    case 'room':
      c.drawRoom();
      break;
    default:
      c.social.draw();
  }
  if (!['home','result','ranks','joinRoom'].includes(c.screen) && c.notice)
    v.text(c.notice, 18, h - 45, 354, 32, 15, '#fff0cf');
}
