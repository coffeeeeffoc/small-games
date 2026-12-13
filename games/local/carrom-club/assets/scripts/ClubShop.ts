import { Graphics } from 'cc';
import { GOODS, LOCAL_GOODS, ownsGood } from '../../src/club-wallet.mjs';
import { node, rect, TableView } from './TableView';
import { drawHome } from './ClubHome';
import { clubTab } from './ClubSocial';
import type { CarromTable } from './CarromTable';

type Item = { id: string; name: string; slot: string; price: number; detail: string; days?: number };

function sample(v: TableView, item: Item, x: number, y: number, size: number) {
  v.previewItem(item.slot,item.id,x+size/2,y+size/2,size,false);
}

const stockGroups = [
  { name:'主题', slots:['主题色','主题风格'] },
  { name:'转场', slots:['转场'] },
  { name:'棋盘', slots:['棋桌','布局'] },
  { name:'棋子', slots:['棋子'] },
  { name:'装饰', slots:['头像','装饰','首页'] },
  { name:'表情', slots:['表情','回复'] },
  { name:'特效', slots:['碰撞','声音'] },
];

export const themePage = (stockGroups.findIndex(group => group.name==='主题')+1)*100;

export function drawShop(c: CarromTable) {
  const v = c.v, wallet = c.clubWallet, now = c.walletNow;
  const catalog: Item[] = c.community.enabled ? GOODS : LOCAL_GOODS;
  const bag = c.screen === 'bag', detail = c.screen === 'goodsDetail';
  const item = catalog.find(g => g.id === c.shopSelection);
  const theme=!!item?.slot.startsWith('主题');
  const motion=item?.slot==='转场';
  v.header(detail ? motion ? '转场详情' : theme ? '主题详情' : '装扮详情' : bag ? '我的背包' : '商城','',() => c.back());
  if (detail && item) {
    const owned=ownsGood(wallet,item.id,now);
    const unlock=['表情','回复'].includes(item.slot);
    const equipped=owned && !unlock && wallet.equipped[item.slot]===item.id;
    const y=81, height=Math.min(v.h-385,373);
    v.sheet(13,y,364,v.h-y-20);
    if (!theme && !motion) v.art('showcase',21,y+8,348,height);
    const canCompare=!unlock && item.slot!=='声音' && !equipped;
    const current=canCompare && c.shopCurrent;
    const id=current ? wallet.equipped[item.slot] || '' : item.id;
    if ((theme || motion) && c.shopLarge) {
      v.targets=[];
      drawHome(c,v.previewHome(item.slot,id,195,v.h/2,v.h),true);
      v.button('返回详情',109,59,172,46,()=>c.back(),false,'','','预览中 · 返回详情');
      return;
    }
    if (motion) {
      const panel=node(v.layer,'转场预览').addComponent(Graphics);
      rect(panel,21,y+8,348,height,v.theme.dark,14);
      const middle=y+8+height/2;
      const label=catalog.find(g=>g.id===id)?.name || '默认翻页';
      v.text(label,55,y+18,280,36,22,v.theme.trim);
      v.previewItem(item.slot,id,195,middle-20,Math.min(196,height-150),false);
      const note=c.save.data.reduced && id!=='instant' ? '已开启减弱动态，使用轻柔淡出' : owned ? '可随时更换，卸下后恢复默认翻页' : '购买前可免费预览，解锁后不限次数';
      v.text(note,32,y+height-89,326,31,15,v.theme.light);
      v.button('预览转场',100,y+height-52,190,46,()=>c.previewTransition(id),true);
    } else if (theme) {
      const middle=y+8+height/2;
      const panel=node(v.layer,'主题展台').addComponent(Graphics);
      rect(panel,21,y+8,348,height,v.theme.dark,14);
      const preview=v.previewHome(item.slot,id,195,middle,height-8);
      drawHome(c,preview,true);
      for(const [i,key] of ['base','panel','accent','light'].entries())
        rect(panel,52,middle-70+i*37,30,30,preview.theme[key],9);
      rect(panel,306,middle-33,48,66,preview.theme.panel,9);
      v.text('全屏\n查看',308,middle-30,44,60,16,'#fff4ca');
      v.targets.push({name:'全屏查看',x:21,y:y+8,w:348,h:height,fn:()=>{c.shopLarge=true;c.render();}});
    } else v.previewItem(item.slot,id,195,y+8+height/2,Math.min(height-20,318),!c.save.data.reduced);
    const meta=y+height+13;
    v.text(item.name,30,meta,200,45,25,'#51250f',true);
    if (canCompare) v.button(current ? motion?'查看商品':'查看试穿' : '查看当前',237,meta+2,118,45,()=>{
      c.shopCurrent=!current; c.notice=''; c.render();
    });
    if (item.id==='chime') v.button('试听',237,meta+2,118,45,() => c.previewChime());
    const term=item.days ? owned ? '至 '+new Date(wallet.expires[item.id]).toLocaleDateString() : item.days+' 天' : '永久';
    const state=equipped ? '已装备' : current ? '当前效果' : motion ? owned ? '已拥有' : '未购买' : canCompare ? '试穿中' : owned ? '已拥有' : '预览';
    v.text(item.slot+'  ·  '+term+'  ·  '+state,30,meta+46,330,28,16,'#845129',true);
    const tint=wallet.equipped['主题色'];
    const description=item.slot==='主题风格' && tint ? item.detail.split('，')[0]+'，沿用'+catalog.find(g=>g.id===tint)?.name : item.detail;
    v.text(description,30,meta+77,330,46,16,'#6b4326',true).enableWrapText=false;
    const baseline=v.h-90;
    const hint=c.notice || (motion && equipped ? '卸下后恢复默认翻页转场' : owned ? unlock ? '发送消息时即可使用' : equipped?'已在使用，可随时卸下':'已拥有，装备后生效' :
      wallet.balance<item.price ? '还差 '+(item.price-wallet.balance)+' 金币，可签到或完成棋局' : '购买后可在背包装备');
    v.text(c.coinsKnown ? hint : '正在同步金币…',26,baseline-51,338,43,16,'#924216');
    const label=!owned ? '购买 · '+item.price+' 金币' : unlock ? '已解锁' : equipped ? '卸下' : '装备';
    v.art('coin',32,baseline+10,30,30);
    v.text('余额 '+(c.coinsKnown?wallet.balance:'—'),66,baseline,97,49,16,'#643813',true);
    v.button(label,164,baseline,195,50,c.coinsKnown && !(owned && unlock) && (owned || wallet.balance>=item.price) ?
      () => c.wallet(!owned ? 'purchase' : equipped ? 'unequip' : 'equip',item.id) : null,true);
    return;
  }
  const balance=node(v.layer,'金币余额').addComponent(Graphics);
  rect(balance,17,82,125,41,v.theme.dark,19);
  rect(balance,19,84,121,37,v.theme.panel,17);
  v.art('coin',24,87,31,31);
  v.text(c.coinsKnown ? String(wallet.balance) : '—',56,84,77,36,21,'#fff0b4',true);
  if (!bag) v.button('赚金币',253,80,122,46,()=>c.go('tasks'));
  if (bag) v.text('已拥有 '+catalog.filter(g => ownsGood(wallet,g.id,now)).length+' 件',200,80,166,43,18,'#ffebba');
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
    const stride=366/groups.length;
    const x=bag ? 12+i*stride : 11, y=bag ? 140 : gy+i*53;
    const w=bag ? stride-1 : 81;
    clubTab(v,section.name,x,y,w,group===i,() => { c.page=i*100; c.render(); });
  });
  if (!items.length) {
    v.sheet(gx,gy,376-gx,end-gy);
    v.art('disks',gx+(376-gx-88)/2,gy+39,88,88);
    v.text(bag && !group ? '背包里还没有装扮' : '这一栏暂无装扮',gx+8,gy+139,360-gx,44,20,'#673817');
    if (!bag) v.button('热门推荐',gx+14,gy+214,348-gx,48,() => { c.page=0; c.render(); },true);
  }
  items.slice(page*4,page*4+4).forEach((goods,i) => {
    const x=gx+(i%2)*(cellW+5),y=gy+Math.floor(i/2)*(cellH+6);
    v.sheet(x,y,cellW,cellH);
    const size=Math.min(cellH-68,cellW-18);
    sample(v,goods,x+(cellW-size)/2,y+6+(cellH-66-size)/2,size);
    const owned=ownsGood(wallet,goods.id,now), worn=owned && wallet.equipped[goods.slot]===goods.id;
    if (goods.slot.startsWith('主题')) {
      v.plate('copper',x+5,y+5,78,24);
      v.text(goods.slot,x+5,y+5,78,24,14,'#fff4cf');
    }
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
      c.shopSelection=goods.id; c.shopCurrent=false; c.go('goodsDetail');
      if (goods.id==='chime') c.previewChime();
    }});
  });
  if (pages>1) {
    const change=(step:number) => { c.page=group*100+page+step; c.render(); };
    const cy=v.h-69;
    v.button('向左翻',gx,cy,82,46,page ? () => change(-1) : null,false,'','','‹');
    v.text((page+1)+' / '+pages,gx+83,cy,210-gx,46,16,'#ffe8be');
    v.button('向右翻',294,cy,82,46,page+1<pages ? () => change(1) : null,false,'','','›');
  }
}
