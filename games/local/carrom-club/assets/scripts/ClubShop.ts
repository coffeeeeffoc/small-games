import { Color, Graphics, tween, Vec3 } from 'cc';
import { GOODS, LOCAL_GOODS, ownsGood } from '../../src/club-wallet.mjs';
import { circle, coinInlay, impactSpark, line, node, rect, ring, TableView } from './TableView';
import type { CarromTable } from './CarromTable';

type Item = { id: string; name: string; slot: string; price: number; detail: string; days?: number };
const paint = (hex: string) => new Color().fromHEX(hex);

function sample(v: TableView, item: Item, x: number, y: number, size: number, animate = false) {
  const root = node(v.layer, item.name + '样品', x, y);
  root.setScale(size / 64, size / 64, 1);
  const g = root.addComponent(Graphics);
  const art = (key: string, x: number, y: number, w: number, h: number) => v.art(key, x, y, w, h, root);
  const id = item.id;
  switch (item.slot) {
    case '棋桌':
      art('board', 1, 1, 62, 62).color = paint(id === 'seaglass' ? '#9ed8c6' : '#cc9875');
      break;
    case '棋子':
      circle(g, 32, 35, 24, '#956830');
      circle(g, 32, 31, 24, '#f6dfa9');
      coinInlay(g, id, 32, 31, 24, '#ffe9ac');
      ring(g, 32, 31, 12, 1.3, '#fff4d7');
      break;
    case '首页': {
      const moon = id === 'moon-court';
      art('crown-court', 1, 1, 62, 62).color = paint(moon ? '#a3a7df' : '#ffbf87');
      const sky = node(root, '天光').addComponent(Graphics);
      circle(sky, 53, 12, 6, moon ? '#fff1c7' : '#ffc563');
      if (moon) circle(sky, 55, 11, 5, '#65789a');
      break;
    }
    case '头像':
      v.portraitMark(id, '', 32, 32, 27, root);
      break;
    case '装饰':
      art('avatar', 5, 5, 54, 54);
      v.portraitMark('', id, 32, 32, 28, root);
      break;
    case '碰撞': {
      circle(g, 26, 37, 14, '#b68a52');
      circle(g, 26, 35, 13, '#ffdfa2');
      const flash = node(root, '碰撞火花', 36, 26);
      impactSpark(flash.addComponent(Graphics), id, 0, 0, 16);
      if (animate) tween(flash).set({scale: new Vec3(.25,.25,1)})
        .to(.35, {scale: new Vec3(1.35,1.35,1)}, {easing:'quadOut'})
        .delay(.55).union().repeatForever().start();
      break;
    }
    case '声音':
      circle(g, 32, 32, 26, '#2c726c');
      ring(g, 32, 32, 23, 1.5, '#a9e6d4');
      v.text('♫', 0, 0, 64, 64, 36, '#ffeab5', false, root);
      break;
    case '布局':
      art('board', 8, 0, 48, 48);
      rect(g, 13, 51, 47, 8, '#e7b96a', 4);
      circle(g, 35, 55, 4, '#654225');
      rect(g, 1, 49, 10, 13, '#68b39c', 3);
      line(g, 4, 55, 8, 55, 1.5, '#fff3ce');
      break;
    case '表情':
      v.sticker('taunt', x, y + size*.2, size*.62);
      v.sticker('praise', x + size*.46, y + size*.13, size*.59);
      break;
    case '回复':
      rect(g, 2, 10, 60, 42, '#b9dbc5', 10);
      v.text('承让', 0, 9, 64, 42, 19, '#305147', false, root);
      break;
  }
}

export function drawShop(c: CarromTable) {
  const v = c.v, wallet = c.clubWallet, now = c.walletNow;
  const catalog: Item[] = c.community.enabled ? GOODS : LOCAL_GOODS;
  const bag = c.screen === 'bag', detail = c.screen === 'goodsDetail';
  const items = bag ? catalog.filter(g => ownsGood(wallet,g.id,now)) : catalog;
  const pages = Math.max(1,Math.ceil(items.length/6));
  c.page = Math.max(0,Math.min(c.page,pages-1));
  const item = catalog.find(g => g.id === c.shopSelection);
  v.header(detail ? '装扮详情' : bag ? '我的背包' : '装扮商城','',() => c.back());
  v.art('coin',25,85,28,28);
  v.text(c.coinsKnown ? String(wallet.balance) : '—',57,83,88,32,20,'#ffe6a3',true);
  if (detail && item) {
    const owned=ownsGood(wallet,item.id,now);
    const unlock=['表情','回复'].includes(item.slot);
    const equipped=owned && !unlock && wallet.equipped[item.slot]===item.id;
    const y=144, height=Math.min(305,v.h*.36);
    const g=node(v.layer,'试穿台').addComponent(Graphics);
    rect(g,24,y+4,342,height,'#4e250f',18);
    rect(g,24,y,342,height,'#e5b671',18);
    rect(g,27,y+3,336,height-6,'#fff0d6',16);
    const cy=y+height*.51;
    circle(g,195,cy,Math.min(112,height*.44),'#f6daad');
    ring(g,195,cy,Math.min(111,height*.43),2,'#dfb779');
    const size=Math.min(174,height-69);
    sample(v,item,195-size/2,y+(height-size)/2-3,size,!c.save.data.reduced);
    v.text(item.name,32,y+height+10,326,47,27,'#ffe4a5');
    const term=item.days ? owned ? '至 '+new Date(wallet.expires[item.id]).toLocaleDateString() : item.days+' 天' : '永久';
    v.text(item.slot+'　·　'+term,32,y+height+60,326,30,17,'#fae6c9');
    v.text(item.detail,32,y+height+98,326,45,16,'#f9dfb9');
    if (item.id==='chime') v.button('试听',121,y+height+148,148,44,() => c.previewChime());
    const label=!owned ? '购买 · '+item.price+' 金币' : unlock ? '已解锁' : equipped ? '卸下' : '装备';
    v.button(label,44,v.h-102,302,54,c.coinsKnown && !(owned && unlock) ?
      () => c.wallet(!owned ? 'purchase' : equipped ? 'unequip' : 'equip',item.id) : null,true);
    return;
  }
  v.button(bag ? '去商城' : '我的背包',234,85,132,44,() => c.go(bag ? 'shop' : 'bag',true));
  if (!items.length) {
    v.art('disks',143,196,104,104);
    v.text('背包里还没有装扮',28,327,334,47,22,'#fff1cc');
    v.button('领取每日装扮',75,408,240,51,() => c.go('wheel'),true);
    return;
  }
  const cellH=Math.min(161,(v.h-252)/3);
  items.slice(c.page*6,c.page*6+6).forEach((g,i) => {
    const x=18+(i%2)*181, y=150+Math.floor(i/2)*(cellH+8);
    const frame=node(v.layer,g.name).addComponent(Graphics);
    rect(frame,x,y+3,173,cellH,'#482611',12);
    rect(frame,x,y,173,cellH,'#d5a25b',12);
    rect(frame,x+2,y+2,169,cellH-4,'#fff0d7',10);
    const size=cellH-62;
    sample(v,g,x+(173-size)/2,y+5,size);
    v.text(g.name,x+5,y+cellH-59,163,29,18,'#4e2d16');
    const owned=ownsGood(wallet,g.id,now);
    const state=owned ? wallet.equipped[g.slot]===g.id ? '已装备' : '已拥有' : g.price+' 金币';
    v.text(state,x+6,y+cellH-31,161,24,15,owned ? '#36704c' : '#9a551e');
    v.targets.push({name:g.name,x,y,w:173,h:cellH,fn:() => {
      c.shopSelection=g.id; c.go('goodsDetail');
      if (g.id==='chime') c.previewChime();
    }});
  });
  if (pages>1) {
    const change=(step:number) => { c.page+=step; c.render(); };
    v.button('‹ 上一页',20,v.h-91,100,46,c.page ? () => change(-1) : null,false,'','','‹');
    v.text((c.page+1)+' / '+pages,141,v.h-91,108,46,16,'#ffe8be');
    v.button('下一页 ›',270,v.h-91,100,46,c.page+1<pages ? () => change(1) : null,false,'','','›');
  }
}
