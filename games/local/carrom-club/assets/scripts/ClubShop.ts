import { Graphics, tween, Vec3 } from 'cc';
import { GOODS, LOCAL_GOODS, ownsGood } from '../../src/club-wallet.mjs';
import { impactSpark, node, rect, TableView } from './TableView';
import { clubTab } from './ClubSocial';
import type { CarromTable } from './CarromTable';

type Item = { id: string; name: string; slot: string; price: number; detail: string; days?: number };

function sample(v: TableView, item: Item, x: number, y: number, size: number, animate = false) {
  v.art('item-'+item.id,x,y,size,size);
  if (!animate || item.slot!=='碰撞') return;
  const flash=node(v.layer,'碰撞火花',x+size*.67,y+size*.31);
  impactSpark(flash.addComponent(Graphics),item.id,0,0,size*.12);
  tween(flash).set({scale:new Vec3(.25,.25,1)})
    .to(.35,{scale:new Vec3(1.35,1.35,1)},{easing:'quadOut'}).delay(.55).union().repeatForever().start();
}

const stockGroups = [
  { name:'棋盘', slots:['棋桌','布局'] },
  { name:'棋子', slots:['棋子'] },
  { name:'装饰', slots:['头像','装饰','首页'] },
  { name:'表情', slots:['表情','回复'] },
  { name:'特效', slots:['碰撞','声音'] },
];

export function drawShop(c: CarromTable) {
  const v = c.v, wallet = c.clubWallet, now = c.walletNow;
  const catalog: Item[] = c.community.enabled ? GOODS : LOCAL_GOODS;
  const bag = c.screen === 'bag', detail = c.screen === 'goodsDetail';
  const item = catalog.find(g => g.id === c.shopSelection);
  v.header(detail ? '装扮详情' : bag ? '我的背包' : '商城','',() => c.back());
  if (detail && item) {
    const owned=ownsGood(wallet,item.id,now);
    const unlock=['表情','回复'].includes(item.slot);
    const equipped=owned && !unlock && wallet.equipped[item.slot]===item.id;
    const y=86, height=Math.min(v.h*.46,369);
    v.sheet(13,y,364,v.h-y-20);
    v.art('showcase',21,y+8,348,height);
    const size=Math.min(212,height*.69);
    sample(v,item,195-size/2,y+8+(height-size)/2,size,!c.save.data.reduced);
    const meta=y+height+22;
    v.text(item.name,29,meta,332,48,28,'#51250f');
    const term=item.days ? owned ? '至 '+new Date(wallet.expires[item.id]).toLocaleDateString() : item.days+' 天' : '永久';
    v.text(item.slot+'　·　'+term,29,meta+48,332,27,17,'#845129');
    v.text(item.detail,34,meta+79,322,42,17,'#6b4326');
    const baseline=v.h-91;
    if (item.id==='chime') v.button('试听',133,Math.min(meta+142,baseline-54),124,44,() => c.previewChime());
    const label=!owned ? '购买 · '+item.price+' 金币' : unlock ? '已解锁' : equipped ? '卸下' : '装备';
    const g=node(v.layer,'价签').addComponent(Graphics);
    rect(g,30,baseline+1,131,50,'#ae682c',24);
    rect(g,32,baseline+3,127,45,'#ffe6ab',22);
    v.art('coin',41,baseline+9,32,32);
    v.text(String(item.price),75,baseline+1,76,44,22,'#643813');
    v.button(label,171,baseline,184,50,c.coinsKnown && !(owned && unlock) ?
      () => c.wallet(!owned ? 'purchase' : equipped ? 'unequip' : 'equip',item.id) : null,true,'','',owned ? label : '购买');
    return;
  }
  const balance=node(v.layer,'金币余额').addComponent(Graphics);
  rect(balance,17,82,125,41,'#5e2a11',19);
  rect(balance,19,84,121,37,'#803f19',17);
  v.art('coin',24,87,31,31);
  v.text(c.coinsKnown ? String(wallet.balance) : '—',56,84,77,36,21,'#fff0b4',true);
  v.button(bag ? '去商城' : '我的背包',246,78,128,46,() => c.go(bag ? 'shop' : 'bag',true));
  const groups=[{name:bag ? '全部' : '热门推荐',slots:[] as string[]},...stockGroups];
  const group=Math.min(groups.length-1,Math.max(0,Math.floor(c.page/100)));
  const items=catalog.filter(g => (!bag || ownsGood(wallet,g.id,now)) && (!group || groups[group].slots.includes(g.slot)));
  if (!group) {
    const highlights=['walnut','seaglass','plum-rim','jade'];
    const order=(id:string) => highlights.includes(id) ? highlights.indexOf(id) : highlights.length;
    items.sort((a,b) => order(a.id)-order(b.id));
  }
  const pages=Math.max(1,Math.ceil(items.length/4));
  const page=Math.min(c.page%100,pages-1);
  c.page=group*100+page;
  const gx=bag ? 14 : 99, gy=bag ? 197 : 144;
  const end=v.h-(pages>1 ? 82 : 23);
  const cellW=(376-gx-5)/2, cellH=(end-gy-6)/2;
  groups.forEach((section,i) => {
    const x=bag ? 12+i*61 : 11, y=bag ? 140 : gy+i*53;
    const w=bag ? 60 : 81;
    clubTab(v,section.name,x,y,w,group===i,() => { c.page=i*100; c.render(); });
  });
  if (!items.length) {
    v.sheet(gx,gy,376-gx,end-gy);
    v.art('disks',gx+(376-gx-88)/2,gy+39,88,88);
    v.text(bag && !group ? '背包里还没有装扮' : '这一栏暂无装扮',gx+8,gy+139,360-gx,44,20,'#673817');
    v.button(bag ? '领取每日装扮' : '热门推荐',gx+14,gy+214,348-gx,48,
      bag ? () => c.go('wheel') : () => { c.page=0; c.render(); },true);
  }
  items.slice(page*4,page*4+4).forEach((goods,i) => {
    const x=gx+(i%2)*(cellW+5),y=gy+Math.floor(i/2)*(cellH+6);
    v.sheet(x,y,cellW,cellH);
    const size=Math.min(cellH-68,cellW-18);
    sample(v,goods,x+(cellW-size)/2,y+6+(cellH-66-size)/2,size);
    const owned=ownsGood(wallet,goods.id,now), worn=owned && wallet.equipped[goods.slot]===goods.id;
    v.text(goods.name,x+4,y+cellH-57,cellW-8,27,18,'#51270d');
    const pw=Math.min(99,cellW-15),px=x+(cellW-pw)/2,py=y+cellH-29;
    const tag=node(v.layer,'装扮价签').addComponent(Graphics);
    rect(tag,px,py,pw,23,worn ? '#71973c' : '#dfa65a',11);
    rect(tag,px+1,py+1,pw-2,20,worn ? '#a5ca57' : '#ffe8b3',10);
    if (owned) v.text(worn ? '已装备' : '已拥有',px,py,pw,22,14,worn ? '#31501b' : '#835523');
    else {
      v.art('coin',px+10,py+2,18,18);
      v.text(String(goods.price),px+30,py,pw-37,22,15,'#6b360d',true);
    }
    v.targets.push({name:goods.name,x,y,w:cellW,h:cellH,fn:() => {
      c.shopSelection=goods.id; c.go('goodsDetail');
      if (goods.id==='chime') c.previewChime();
    }});
  });
  if (pages>1) {
    const change=(step:number) => { c.page=group*100+page+step; c.render(); };
    const cy=v.h-69;
    v.button('‹ 上一页',gx,cy,82,46,page ? () => change(-1) : null,false,'','','‹');
    v.text((page+1)+' / '+pages,gx+83,cy,210-gx,46,16,'#ffe8be');
    v.button('下一页 ›',294,cy,82,46,page+1<pages ? () => change(1) : null,false,'','','›');
  }
}
