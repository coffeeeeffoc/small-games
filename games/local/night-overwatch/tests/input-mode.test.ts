import assert from 'node:assert/strict';
import test from 'node:test';
import { registerHooks, stripTypeScriptTypes } from 'node:module';

class Node {
  listeners = new Map<string, () => void>();
  on(event: string, callback: () => void) { this.listeners.set(event, callback); }
  emit(event: string) { this.listeners.get(event)?.(); }
  addChild() {}
  addComponent(type: any) { const value = new type(); value.node = this; return value; }
}
class AudioSource {
  static EventType = { ENDED: 'ended' };
  playing = false; currentTime = 0;
  stop() { this.playing = false; this.currentTime = 0; }
  pause() { this.playing = false; }
  play() { this.playing = true; }
}
const cc = { Node, AudioSource, AudioClip: class {}, Component: class {},
  EventKeyboard: class {}, EventTouch: class {}, EventMouse: class {},
  _decorator: { ccclass: () => (type: any) => type },
  input: {}, Input: {}, game: {}, Game: {}, macro: {}, director: {},
  view: { getScaleX: () => 1, getScaleY: () => 1 },
  resources: { load(_name: string, _type: any, done: any) { done(null, {}); } },
  sys: { isMobile: false, isBrowser: false, localStorage: { getItem: () => null } }, screen: {} };
const folder = new URL('../assets/scripts/', import.meta.url), sourceURL = new URL('Overwatch.ts', folder);
(globalThis as any).__nightInputCC = cc;
const hooks = registerHooks({
  resolve(id, context, next) {
    if (context.parentURL?.startsWith(folder.href)) {
      if (id === 'cc' || id === './World' || id === './HUD') return { url: 'night-input:' + id, shortCircuit: true };
      if (id.startsWith('./') && !id.endsWith('.ts')) return next(new URL(id + '.ts', context.parentURL).href, context);
    }
    return next(id, context);
  },
  load(url, context, next) {
    if (url === 'night-input:cc') return { format: 'module', shortCircuit: true,
      source: `export const { ${Object.keys(cc).join(',')} } = globalThis.__nightInputCC;` };
    if (url === 'night-input:./World' || url === 'night-input:./HUD') return { format: 'module', shortCircuit: true,
      source: `export class World { constructor(parent, map = 'valley', light = 'day') { this.map = map; this.light = light; } root = { active: true, destroy() {} }; camera = {}; reset() {} updateCamera() {} setView(mode) { this.viewMode = mode; this.thermal = mode === 'thermal'; } } export class HUD {}` };
    const result = next(url, context);
    if (url === sourceURL.href) return { ...result, format: 'module', source:
      stripTypeScriptTypes(result.source!.toString().replace("@ccclass('Overwatch')", ''), { mode: 'transform' }) };
    return result;
  },
});
let Overwatch: any, Platform: any, getNightStorage: any;
try {
  ({ Overwatch } = await import(sourceURL.href));
  ({ Platform } = await import(new URL('Platform.ts', folder).href));
  ({ getNightStorage } = await import(new URL('Storage.ts', folder).href));
} finally { hooks.deregister(); delete (globalThis as any).__nightInputCC; }
const touch = (id: number, x = 950, y = 100, simulate = false) => ({ simulate,
  getTouches: () => [{ getID: () => id, getUILocation: () => ({ x, y }), getLocation: () => ({ x, y }) }] });
// Explicit test adapter: existing fault cases replace the channel store during the scenario.
const testStorage = { getItem:(key:string)=>cc.sys.localStorage.getItem(key),
  setItem:(key:string,value:string)=>(cc.sys.localStorage as any).setItem(key,value),
  removeItem:(key:string)=>(cc.sys.localStorage as any).removeItem(key),
  key:(index:number)=>(cc.sys.localStorage as any).key(index),get length(){return (cc.sys.localStorage as any).length||0;} };
function mission() {
  const g = new Overwatch();
  g.servicesReady = Promise.resolve();
  g.hud = { t: (value: string) => value, supplySelection: 'tracking', h: 600, modal: null, get activeModal(){return this.modal;}, hit: (x: number) => x > 900 ? { id: 'fire',x:900,y:450,w:68,h:68 } : undefined,
    controlPositions:{},controlBounds:()=>({x:0,y:0,w:932,h:532}),placeControl(){},
    controlAt: () => undefined, listAt: () => undefined, minimapPoint: () => undefined, blocksBattlefield: () => false };
  g.world = { map: 'valley', light: 'day', root: { active: true, destroy() {} }, camera: {}, viewMode: 'night', updateCamera() {}, reset() {}, setView(mode) { this.viewMode=mode;this.thermal=mode==='thermal'; }, sensor() { this.setView(this.viewMode==='night'?'enhanced':this.viewMode==='enhanced'?'thermal':'night'); } };
  g.platform = new Platform(new Node(), g.pause, g.clear, testStorage);
  g.sim.start(); g.sim.choose(0);
  return g;
}

test('offline choices clear held controls, block other actions and leave through the existing room path',()=>{
  for(const choice of ['online:peerContinue','online:peerLeave']){
    const g=mission();let visible=true,left=0;
    g.online={get peerChoice(){return visible;},continueWithoutPeer(){visible=false;},leave(){left++;},show(){},loadRooms:async()=>{},room:{code:'123456',status:'playing'}};
    g.sim.duelMode=true;g.sim.setFire('space',true);g.keys.add(32);g.touches.set(1,{role:'fire'});g.hud.layoutEditing=true;
    const current=g.sim,selected=g.sim.selected;
    g.action('weapon1');g.action('settings');assert.equal(g.sim.selected,selected);assert.equal(g.sim.paused,false);
    g.action(choice);assert.equal(g.keys.size,0);assert.equal(g.touches.size,0);assert.equal(current.held.size,0);
    if(choice==='online:peerContinue'){assert.equal(g.sim,current);assert.equal(g.sim.paused,false);assert.equal(g.sim.phase,'playing');assert.equal(left,0);}
    else {assert.equal(left,1);assert.equal(g.sim.phase,'briefing');}
    g.platform.dispose();
  }
});

test('ready-room reset discards duel simulation, old pauses, controls and overlays',()=>{
  const g=mission(),old=g.sim;old.duelMode=true;old.phase='failure';old.pauses.add('settings');
  g.hud.exitConfirm=g.hud.reportOpen=g.hud.layoutEditing=true;g.hud.controlPositions={weapon0:{x:.2,y:.4}};
  g.resetOnlineRoom();assert.notEqual(g.sim,old);assert.equal(g.sim.phase,'briefing');assert.equal(g.sim.duelMode,false);assert.equal(g.sim.paused,false);
  assert(!g.hud.exitConfirm&&!g.hud.reportOpen&&!g.hud.layoutEditing);assert.deepEqual(g.hud.controlPositions,{});g.platform.dispose();
});

test('stay in the result room requests a rematch while collapsed waiting rooms simply reopen',()=>{
  const g=mission();let rematches=0,shows=0;
  g.online={room:{code:'123456'},view:{finished:true},rematch:async()=>{rematches++;},show(){shows++;}};
  g.action('online:roomReturn');assert.equal(rematches,1);assert.equal(shows,0);
  g.online.view=undefined;g.action('online:roomReturn');assert.equal(shows,1);assert.equal(rematches,1);g.platform.dispose();
});

test('a private overlay blocks loadout and legacy scrolling while leaving its own chat scroll reachable',()=>{
  const g=mission();let pageScroll=0,chatScroll=0;
  g.quartermaster={page:'loadout',loadoutArea:{x:0,y:0,w:1000,h:600},scrollLoadout:()=>pageScroll++};
  Object.defineProperty(g.hud,'activeModal',{get:()=>({conversation:true})});
  Object.assign(g.hud,{modal:{page:true},hit:()=>undefined,scrollNode:{},scrollArea:{x:0,y:0,w:1000,h:600},scrollBy:()=>pageScroll++,moveList:()=>chatScroll++});
  g.mousePosition=()=>({x:400,y:300});
  assert.equal(g.beginLoadoutGesture('mouse',400,300),false);
  g.wheel({getScrollY:()=>-30});assert.equal(pageScroll,0);
  g.touchStart(touch(1,400,300));assert.equal(g.loadoutGesture,undefined);assert.equal(g.touches.size,0,'outside-chat touch cannot scroll or aim');
  g.hud.listAt=()=>({key:'direct',axis:'y'});g.wheel({getScrollY:()=>-30});assert.equal(chatScroll,1);assert.equal(pageScroll,0);
  g.platform.dispose();
});

test('each weapon and skill drags independently within the match and cancels without actions', () => {
  for (const mouse of [false,true]) for(const id of ['weapon0','weapon1','weapon2','weapon3','homing','weapon4','skillUse','weapon5']) {
    const g=mission(),actions:string[]=[];let disabled=false;
    g.platform.touchInput=!mouse;g.action=(id:string)=>actions.push(id);
    const button={id,x:100,y:100,w:100,h:44},other=id==='weapon0'?'weapon1':'weapon0';
    const hit=(x:number,y:number)=>x>=button.x&&x<=button.x+button.w&&y>=button.y&&y<=button.y+button.h?button:undefined;
    Object.assign(g.hud,{controlPositions:{[other]:{x:.8,y:.2}},controlBounds:()=>({x:0,y:0,w:400,h:200}),
      controlAt:hit,hit:(x:number,y:number)=>!disabled?hit(x,y):undefined,
      placeControl(key:string,p:any){if(p)this.controlPositions[key]={...p};else delete this.controlPositions[key];button.x=p?p.x*400:100;button.y=p?p.y*200:100;}});
    const event=(x:number,y:number)=>mouse?{getButton:()=>0,getUILocation:()=>({x,y:600-y}),getLocation:()=>({x,y:600-y})}:touch(1,x,600-y);
    const down=()=>{const p={x:button.x+20,y:button.y+20};if(mouse)g.mouseDown(event(p.x,p.y));else g.touchStart(event(p.x,p.y));return p;};
    const move=(x:number,y:number)=>mouse?g.mouseMove(event(x,y)):g.touchMove(event(x,y));
    const up=(x:number,y:number)=>mouse?g.mouseUp(event(x,y)):g.touchEnd(event(x,y));
    let p=down();up(p.x,p.y);assert.deepEqual(actions,[id]);actions.length=0;assert.equal(g.hud.controlPositions[id],undefined,'taps never customize layout');
    p=down();move(p.x+40,p.y-20);assert.deepEqual(g.hud.controlPositions[id],{x:.35,y:.4});
    g.clear();up(p.x+40,p.y-20);assert.equal(g.hud.controlPositions[id],undefined,'first cancelled drag restores default placement');
    p=down();move(p.x+40,p.y-20);
    if(!mouse){g.touchStart(touch(2,400,300));assert.equal(g.touches.get(2).role,'cancelled');}
    up(p.x+40,p.y-20);g.clear();assert.deepEqual(g.hud.controlPositions[id],{x:.35,y:.4});assert.deepEqual(actions,[]);assert.deepEqual([...g.sim.held],[]);
    const committed={...g.hud.controlPositions[id]};p=down();move(p.x+50,p.y-30);g.clear();up(p.x+50,p.y-30);
    assert.deepEqual(g.hud.controlPositions[id],committed);assert.deepEqual(actions,[]);
    p=down();move(p.x+50,p.y-30);g.pause('settings',true);up(p.x+50,p.y-30);assert.deepEqual(g.hud.controlPositions[id],committed);
    g.pause('settings',false);disabled=true;p=down();up(p.x,p.y);assert.deepEqual(actions,[]);
    p=down();up(p.x+40,p.y-20);assert.notDeepEqual(g.hud.controlPositions[id],committed,'release-only displacement is a drag, never activation');
    assert.deepEqual(g.hud.controlPositions[other],{x:.8,y:.2});assert.deepEqual(actions,[]);assert.equal(g.sim.fired,0);g.platform.dispose();
  }
});

test('new missions and retries reset temporary controls while settings resume preserves them',()=>{
  const g=mission(),position={weapon0:{x:.2,y:.3}};g.hud.controlPositions=structuredClone(position);
  g.pause('settings',true);g.pause('settings',false);assert.deepEqual(g.hud.controlPositions,position);
  g.sim.phase='briefing';g.beginCampaign();assert.deepEqual(g.hud.controlPositions,{});assert.equal(g.sim.phase,'playing');
  g.hud.controlPositions=structuredClone(position);g.retry();assert.deepEqual(g.hud.controlPositions,{});assert.equal(g.sim.phase,'playing');
  g.hud.controlPositions=structuredClone(position);g.sim.phase='success';g.selectMission('training-60');g.action('start');assert.deepEqual(g.hud.controlPositions,{});assert.equal(g.sim.phase,'playing');
  g.platform.dispose();
});

test('fire layout editing stays paused, never fires, and cancelling restores its last position',()=>{
 for(const mouse of [false,true]){
  const g=mission();g.platform.touchInput=!mouse;
  const button={id:'fire',x:100,y:100,w:68,h:68};
  const hit=(x:number,y:number)=>x>=button.x&&x<=button.x+button.w&&y>=button.y&&y<=button.y+button.h?button:undefined;
  Object.assign(g.hud,{controlPositions:{},controlBounds:()=>({x:0,y:0,w:400,h:200}),controlAt:hit,hit,
   placeControl(key:string,p:any){if(p)this.controlPositions[key]={...p};else delete this.controlPositions[key];button.x=p?p.x*400:100;button.y=p?p.y*200:100;}});
  const event=(x:number,y:number)=>mouse?{getButton:()=>0,getUILocation:()=>({x,y:600-y})}:touch(1,x,600-y);
  const down=(x:number,y:number)=>mouse?g.mouseDown(event(x,y)):g.touchStart(event(x,y));
  const move=(x:number,y:number)=>mouse?g.mouseMove(event(x,y)):g.touchMove(event(x,y));
  const up=(x:number,y:number)=>mouse?g.mouseUp(event(x,y)):g.touchEnd(event(x,y));
  g.action('buttonControls');g.action('layoutEdit');assert(g.hud.layoutEditing&&g.sim.paused);
  g.action('battleReport');assert(!g.hud.reportOpen,'layout editing never opens a hidden battle report');
  down(120,120);move(160,100);up(160,100);assert.deepEqual(g.hud.controlPositions.fire,{x:.35,y:.4});
  assert.equal(g.sim.fired,0);assert.equal(g.sim.held.size,0);
  down(160,100);move(200,130);g.clear();up(200,130);assert.deepEqual(g.hud.controlPositions.fire,{x:.35,y:.4});
  down(160,100);move(200,130);g.pause('background',true);up(200,130);assert.deepEqual(g.hud.controlPositions.fire,{x:.35,y:.4});
  g.pause('background',false);g.action('layoutDone');assert(!g.hud.layoutEditing&&g.hud.controlsOpen&&g.sim.paused);
  g.action('resume');assert(!g.sim.paused&&!g.hud.controlsOpen);assert.equal(g.sim.fired,0);
  g.platform.dispose();
 }
});

test('combat fire presses fire immediately, drag stops its source, and cancellation rolls back',()=>{
 for(const mouse of [false,true]){
  const g=mission();g.platform.touchInput=!mouse;
  const button={id:'fire',x:100,y:100,w:68,h:68},hit=(x:number,y:number)=>x>=button.x&&x<=button.x+button.w&&y>=button.y&&y<=button.y+button.h?button:undefined;
  Object.assign(g.hud,{controlPositions:{},controlBounds:()=>({x:0,y:0,w:400,h:200}),hit,controlAt:hit,
   placeControl(key:string,p:any){if(p)this.controlPositions[key]={...p};else delete this.controlPositions[key];button.x=p?p.x*400:100;button.y=p?p.y*200:100;}});
  const event=(x:number,y:number)=>mouse?{getButton:()=>0,getUILocation:()=>({x,y:600-y}),getLocation:()=>({x,y:600-y})}:touch(1,x,600-y);
  const down=(x:number,y:number)=>mouse?g.mouseDown(event(x,y)):g.touchStart(event(x,y)),move=(x:number,y:number)=>mouse?g.mouseMove(event(x,y)):g.touchMove(event(x,y)),up=(x:number,y:number)=>mouse?g.mouseUp(event(x,y)):g.touchEnd(event(x,y));
  const source=mouse?'mouse':'touch:1';down(120,120);assert(g.sim.held.has(source));assert.equal(g.sim.fired,1);
  move(125,120);assert(g.sim.held.has(source));for(let i=0;i<30;i++)g.sim.step(1/60);const heldFired=g.sim.fired;assert(heldFired>1,'holding advances repeated shots');up(125,120);assert.equal(g.sim.held.size,0);assert.equal(g.sim.fired,heldFired);assert.equal(g.hud.controlPositions.fire,undefined);
  down(120,120);move(160,100);assert(!g.sim.held.has(source));assert.deepEqual(g.hud.controlPositions.fire,{x:.35,y:.4});const fired=g.sim.fired;for(let i=0;i<30;i++)g.sim.step(1/60);assert.equal(g.sim.fired,fired,'dragging stops sustained fire');up(160,100);assert.equal(g.sim.fired,fired);
  const position={...g.hud.controlPositions.fire};down(160,100);move(200,140);g.clear();up(200,140);assert.deepEqual(g.hud.controlPositions.fire,position);assert.equal(g.sim.held.size,0);
  down(160,100);move(200,140);g.pause('background',true);up(200,140);assert.deepEqual(g.hud.controlPositions.fire,position);assert.equal(g.sim.held.size,0);g.pause('background',false);
  down(160,100);move(200,140);const beforeResize=(cc.view as any).getFrameSize;(cc.view as any).getFrameSize=()=>({width:1000,height:600});g.hud.resize=()=>{throw Error('resize reached');};
  try{assert.throws(()=>g.update(0),/resize reached/);assert.deepEqual(g.hud.controlPositions.fire,position);assert.equal(g.sim.held.size,0);}finally{(cc.view as any).getFrameSize=beforeResize;}
  down(160,100);const beforeUp=g.sim.fired;up(210,130);assert.notDeepEqual(g.hud.controlPositions.fire,position,'release-only displacement commits a drag');assert.equal(g.sim.fired,beforeUp);assert.equal(g.sim.held.size,0);g.platform.dispose();
 }
});

test('combat fire keeps both aim-finger orders, refuses a second fire finger, and yields to pinch',()=>{
 for(const fireFirst of [false,true]){
  const g=mission();g.platform.touchInput=true;
  const button={id:'fire',x:900,y:450,w:68,h:68};Object.assign(g.hud,{controlPositions:{},controlBounds:()=>({x:0,y:0,w:932,h:532}),placeControl(){}});
  const fire=()=>g.touchStart(touch(1,930,120)),aim=()=>g.touchStart(touch(2,300,300));
  if(fireFirst){fire();aim();}else{aim();fire();}
  assert.equal(g.touches.get(1).role,'fire');assert.equal(g.touches.get(2).role,'aim');assert(g.sim.held.has('touch:1'));
  g.touchStart(touch(3,940,120));assert.equal(g.touches.get(3).role,'cancelled');assert.equal(g.fireGesture.pointer,1);
  g.touchStart(touch(4,400,300));assert.equal(g.touches.get(1).role,'cancelled');assert.equal(g.fireGesture,undefined);assert.equal(g.sim.held.size,0);
  g.touchEnd(touch(1,930,120));assert.equal(g.sim.held.size,0);g.platform.dispose();
 }
});

test('control size preferences clamp, survive reload, and ignore invalid saved values',()=>{
 const storage=cc.sys.localStorage,values=new Map<string,string>();
 cc.sys.localStorage={getItem:(key:string)=>values.get(key)??null,setItem:(key:string,value:string)=>values.set(key,value)} as any;
 try{
  const g=mission();g.hud.fireScale=g.platform.fireScale;g.hud.controlScale=g.platform.controlScale;
  for(let i=0;i<20;i++)g.action('fireScale:up');
  for(let i=0;i<20;i++)g.action('controlScale:down');
  assert.equal(g.hud.fireScale,1.5);assert.equal(g.hud.controlScale,.8);
  const restored=new Platform(new Node(),()=>{},()=>{});assert.equal(restored.fireScale,1.5);assert.equal(restored.controlScale,.8);restored.dispose();
  for(const invalid of ['NaN','Infinity','0','2','-1']){values.set('night-overwatch-fireScale',invalid);const p=new Platform(new Node(),()=>{},()=>{});assert.equal(p.fireScale,1);p.dispose();}
  g.platform.dispose();
 }finally{cc.sys.localStorage=storage;}
});

test('rankings scroll with wheel and touch only inside the list, and cancellation releases the gesture', () => {
  const g=mission();let offset=0;
  Object.assign(g.hud,{modal:{},scrollNode:{},scrollArea:{x:50,y:100,w:400,h:200},scrollBy:(n:number)=>{offset+=n;}});
  g.wheel({getScrollY:()=>-120,getUILocation:()=>({x:100,y:450})});assert.equal(offset,24);
  g.touchStart(touch(1,100,450));assert.equal(g.touches.get(1).role,'scroll');
  g.touchMove(touch(1,100,480));assert.equal(offset,54);
  g.touchCancel(touch(1));g.touchMove(touch(1,100,490));assert.equal(offset,54);
  g.touchStart(touch(2,100,550));assert(!g.touches.has(2));assert.equal(g.sim.fired,0);
  g.platform.dispose();
});

test('keyboard fire is blocked by battle reports and settings', () => {
  const g = mission();
  g.hud.modal = {}; g.keyDown({ keyCode: 32 }); g.keyUp({ keyCode: 32 });
  assert.equal(g.sim.fired, 0); assert.deepEqual(Array.from(g.sim.held), []);
  g.hud.modal = null; g.sim.pause('settings', true); g.keyDown({ keyCode: 32 }); g.keyUp({ keyCode: 32 });
  assert.equal(g.sim.fired, 0); g.platform.dispose();
});

test('quartermaster Escape respects the foreground settings and suppresses held-key repeats',()=>{
  const g=mission();g.quartermaster={page:'warehouse',confirmation:{kind:'sell',item:'burst-match',quantity:1},revision:0,requestLeave(page:string){this.page=page;}};
  g.keyDown({keyCode:27});g.keyDown({keyCode:27});assert.equal(g.quartermaster.confirmation,undefined);assert.equal(g.quartermaster.page,'warehouse');g.keyUp({keyCode:27});
  g.quartermaster.confirmation={kind:'sell',item:'burst-match',quantity:1};g.sim.pause('settings',true);
  g.keyDown({keyCode:27});g.keyDown({keyCode:27});assert(!g.sim.pauses.has('settings'));assert.equal(g.quartermaster.page,'warehouse');assert(g.quartermaster.confirmation);g.keyUp({keyCode:27});
  g.platform.touchInput=false;g.sim.pause('settings',true);g.hud.hit=()=>({id:'close'});
  const mouse={getUILocation:()=>({x:10,y:10}),getButton:()=>0};g.mouseDown(mouse);assert.equal(g.mouseButton,'close');g.mouseUp(mouse);assert(!g.sim.pauses.has('settings'));assert(g.quartermaster.confirmation);g.platform.dispose();
});

test('a new campaign can start while the previous recorder handshake is pending', async () => {
  const g = mission(), requests: (() => void)[] = []; g.hud.t = (text: string) => text;
  g.online = { leave() {}, startRanking: () => new Promise(resolve => requests.push(()=>resolve({loadout:{version:'night-growth-v1',level:1,effects:[],skipped:[]}}))), recorder: { record() {}, invalidate() {} } };
  g.sim.phase = 'briefing'; const first = g.sim; g.beginCampaign();
  await new Promise(resolve=>setImmediate(resolve));
  g.retry(); await new Promise(resolve=>setImmediate(resolve)); const second = g.sim; assert.notEqual(first, second); assert.equal(requests.length, 2);
  requests[0](); await new Promise(resolve => setImmediate(resolve)); assert.equal(second.phase, 'briefing');
  g.beginCampaign(); assert.equal(requests.length, 2, 'old finally cannot unlock the new request');
  requests[1](); await new Promise(resolve => setImmediate(resolve)); assert.equal(second.phase, 'playing');
  g.platform.dispose();
});

test('campaign start waits for the delayed services bootstrap instead of silently dropping the run', async () => {
  const g=mission(),globals=globalThis as any;g.hud.t=(value:string)=>value;g.sim.phase='briefing';let started=0;
  const originalConfig=globals.__COMPETITION_CONFIG__, originalBridge=globals.SmallGamesServices;
  globals.__COMPETITION_CONFIG__={competitionEnabled:true};delete globals.SmallGamesServices;
  g.online={rankStatus:'local',leave(){},async connect(bridge:any){assert.equal(bridge,globals.SmallGamesServices);this.recorder={record(){}};},async startRanking(){started++;this.rankStatus='recording';return {loadout:{version:'night-growth-v1',level:1,effects:[],skipped:[]}};}};
  try {
    g.servicesReady=g.connectServices();g.beginCampaign();await new Promise(resolve=>setImmediate(resolve));
    assert.equal(g.sim.phase,'briefing');assert.equal(started,0);
    globals.SmallGamesServices={ready:Promise.resolve()};await g.servicesReady;await new Promise(resolve=>setImmediate(resolve));
    assert.equal(started,1);assert.equal(g.sim.phase,'playing');assert(!g.hud.toast.includes('仅保存'));
  } finally {globals.__COMPETITION_CONFIG__=originalConfig;globals.SmallGamesServices=originalBridge;g.platform.dispose();}
});

test('leaving a pending campaign clears its waiting message and ignores its late completion',async()=>{
 for(const action of ['homeMenu','training']){
  const g=mission();let finish!:(run:any)=>void,cancelled=0;
  g.online={leave(){},cancelRanking(){cancelled++;},startRanking:()=>new Promise(resolve=>{finish=resolve;}),recorder:{record(){}}};
  g.sim.phase='briefing';g.beginCampaign();await new Promise(resolve=>setImmediate(resolve));
  g.action(action);assert.equal(g.hud.toastUntil,0);assert.equal(g.starting,undefined);assert(cancelled>=2);
  if(action==='training')assert.equal(g.sim.phase,'playing','warmup starts with one click');
  finish({loadout:{version:'night-growth-v1',level:1,effects:[],skipped:[]}});await new Promise(resolve=>setImmediate(resolve));
  assert.equal(g.sim.phase,action==='training'?'playing':'briefing');assert.equal(g.hud.toastUntil,0);g.platform.dispose();
 }
});

test('formal campaign start preserves failure reasons and retries before gameplay; offline and practice remain playable',async()=>{
 const config=(globalThis as any).__COMPETITION_CONFIG__;
 try{
  (globalThis as any).__COMPETITION_CONFIG__={competitionEnabled:true};
  for(const status of ['update-required','identity-changed','storage-unavailable','needs-attention']){
   const g=mission();g.sim.phase='briefing';let invalidated=0;
   g.online={rankStatus:status,leave(){},startRanking:async()=>({}),recorder:{record(){},invalidate(){invalidated++;}}};
   g.beginCampaign();await new Promise(resolve=>setImmediate(resolve));
   assert.equal(g.sim.phase,'briefing');assert.equal(g.online.rankStatus,status);assert.equal(invalidated,0);
   assert(g.hud.missionsOpen);assert(g.hud.toast&&!g.hud.toast.includes('仅保存'));
   const copy=g.hud.toast;g.online.startRanking=async()=>{g.online.rankStatus='recording';return {loadout:{version:'night-growth-v1',level:1,effects:[],skipped:[]}};};
   g.beginCampaign();await new Promise(resolve=>setImmediate(resolve));assert.equal(g.sim.phase,'playing');assert.equal(g.hud.toastUntil,0);assert(copy.length>0);g.platform.dispose();
  }
  // An unreachable service journals the run offline instead of blocking the mission.
  for(const status of ['pending-sync','unavailable']){
   const g=mission();g.sim.phase='briefing';g.hud.t=(text:string)=>text;const levels:string[]=[];
   const loadout={version:'night-growth-v1',level:3,effects:['power'],skipped:[]};
   g.online={rankStatus:status,leave(){},startRanking:async()=>({}),recorder:{record(){},invalidate(){},startOffline(){}},
     async startOffline(levelId:string){levels.push(levelId);this.rankStatus='offline';return loadout;}};
   g.beginCampaign();await new Promise(resolve=>setImmediate(resolve));await new Promise(resolve=>setImmediate(resolve));
   assert.equal(g.sim.phase,'playing');assert.deepEqual(levels,[g.sim.mission.id]);assert.deepEqual(g.sim.loadout.effects,['power']);
   assert.match(g.hud.toast,/离线进行/);g.platform.dispose();
  }
  const refused=mission();refused.sim.phase='briefing';
  refused.online={rankStatus:'unavailable',storageDiagnostic:'stage=commit',leave(){},startRanking:async()=>undefined,recorder:{record(){},startOffline(){}},
    async startOffline(){this.rankStatus='storage-unavailable';return undefined;}};
  refused.beginCampaign();await new Promise(resolve=>setImmediate(resolve));await new Promise(resolve=>setImmediate(resolve));
  assert.equal(refused.sim.phase,'briefing');assert.equal(refused.hud.storageError,'stage=commit');refused.platform.dispose();
  // Services that never loaded cannot journal; the mission is still playable locally.
  const missing=mission();missing.sim.phase='briefing';missing.online={rankStatus:'unavailable',leave(){},startRanking:async()=>undefined};
  missing.beginCampaign();await new Promise(resolve=>setImmediate(resolve));await new Promise(resolve=>setImmediate(resolve));
  assert.equal(missing.sim.phase,'playing');missing.platform.dispose();
  delete (globalThis as any).__COMPETITION_CONFIG__;
  const offline=mission();offline.sim.phase='briefing';offline.online={rankStatus:'local',leave(){},startRanking:async()=>undefined};
  offline.beginCampaign();await new Promise(resolve=>setImmediate(resolve));assert.equal(offline.sim.phase,'playing');offline.platform.dispose();
  const practice=mission();practice.operationPractice=true;practice.sim.phase='briefing';practice.online={rankStatus:'practice',assetsReceivedAt:0,leave(){},startRanking:async()=>null,recorder:{record(){},invalidate(){}}};
  practice.beginCampaign();await new Promise(resolve=>setImmediate(resolve));assert.equal(practice.sim.phase,'playing');practice.platform.dispose();
 }finally{if(config===undefined)delete (globalThis as any).__COMPETITION_CONFIG__;else(globalThis as any).__COMPETITION_CONFIG__=config;}
});

test('campaign timeout switches to an offline run and ignores a late start response', async t => {
 t.mock.timers.enable({apis:['setTimeout']});
 const g=mission();g.sim.phase='briefing';g.hud.t=(text:string)=>text;
 const requests:Array<(value:any)=>void>=[];let cancelled=0,offline=0;
 g.online={rankStatus:'connecting',leave(){},connect:async()=>{},cancelRanking(){cancelled++;},startRanking:()=>new Promise(resolve=>requests.push(resolve)),recorder:{record(){},startOffline(){}},
   async startOffline(){offline++;this.rankStatus='offline';return {version:'night-growth-v1',level:1,effects:[],skipped:[]};}};
 g.beginCampaign();await new Promise(resolve=>setImmediate(resolve));
 assert.equal(requests.length,1);assert.equal(g.hud.toastUntil,Infinity);
 t.mock.timers.tick(11999);await new Promise(resolve=>setImmediate(resolve));assert.equal(g.sim.phase,'briefing');
 t.mock.timers.tick(1);await new Promise(resolve=>setImmediate(resolve));await new Promise(resolve=>setImmediate(resolve));
 assert.equal(g.sim.phase,'playing');assert.equal(offline,1);assert.equal(cancelled,2);assert.match(g.hud.toast,/离线进行/);
 const started=g.sim.time;
 requests[0]({loadout:{version:'night-growth-v1',level:1,effects:['power'],skipped:[]}});await new Promise(resolve=>setImmediate(resolve));
 assert.deepEqual(g.sim.loadout.effects,[],'late online completion cannot replace the offline loadout');
 assert.equal(g.sim.time,started);assert.equal(g.starting,undefined);g.platform.dispose();
});

test('a stuck services connection still starts an offline run and quartermaster refresh never blocks a start', async t => {
 t.mock.timers.enable({apis:['setTimeout']});
 const g=mission();g.sim.phase='briefing';g.hud.t=(text:string)=>text;let starts=0;
 let connected!:()=>void;
 g.servicesReady=new Promise<void>(resolve=>{connected=resolve;});
 g.online={rankStatus:'local',leave(){},cancelRanking(){},connect:async()=>{},startRanking:async()=>{starts++;return{loadout:{version:'night-growth-v1',level:1,effects:[],skipped:[]}};},recorder:{record(){},startOffline(){}},
   async startOffline(){this.rankStatus='offline';return {version:'night-growth-v1',level:1,effects:[],skipped:[]};}};
 g.quartermaster={refresh:()=>new Promise(()=>{})};
 g.beginCampaign();await new Promise(resolve=>setImmediate(resolve));
 t.mock.timers.tick(3499);await new Promise(resolve=>setImmediate(resolve));assert.equal(g.sim.phase,'briefing');
 t.mock.timers.tick(1);await new Promise(resolve=>setImmediate(resolve));await new Promise(resolve=>setImmediate(resolve));
 assert.equal(starts,0);assert.equal(g.sim.phase,'playing');assert.equal(g.servicesReady,undefined,'the next start reconnects');
 connected();await new Promise(resolve=>setImmediate(resolve));t.mock.timers.tick(12000);
 assert.equal(starts,0,'late connection cannot create a second run');assert.equal(g.online.rankStatus,'offline');
 g.platform.dispose();
});

test('storage failure details open in production, close back to retry and clear on successful start',async()=>{
 const g=mission();g.sim.phase='briefing';assert.equal(g.platform.developer,false);
 const detail='stage=readback\nsource=window.localStorage\nname=QuotaExceededError\nwriteBytes=300 matches=false';
 g.online={rankStatus:'storage-unavailable',storageDiagnostic:detail,leave(){},startRanking:async()=>undefined,recorder:{record(){}}};
 g.beginCampaign();await new Promise(resolve=>setImmediate(resolve));assert.equal(g.sim.phase,'briefing');assert.equal(g.hud.storageError,detail);assert.equal(g.hud.toastUntil,0);
 g.action('start');assert.equal(g.sim.phase,'briefing','modal consumes underlying actions');g.action('close');assert.equal(g.hud.storageError,'');assert(g.hud.missionsOpen);
 g.online.startRanking=async()=>{g.online.rankStatus='recording';return{loadout:{version:'night-growth-v1',level:1,effects:[],skipped:[]}};};
 g.beginCampaign();await new Promise(resolve=>setImmediate(resolve));assert.equal(g.sim.phase,'playing');assert.equal(g.hud.storageError,'');g.platform.dispose();
});

test('offset aim survives slow microdrags, release-only displacement, taps and cancelled gestures', () => {
  const g = mission();
  g.world.project = (p: any) => ({ x: p.x, y: p.z, z: .5 });
  g.world.aimAt = (x: number, y: number) => ({ x, z: y });
  g.sim.setAim({ x: 20, z: 30 });
  g.touchStart(touch(1, 300, 200));
  for (let i = 1; i <= 10; i++) g.touchMove(touch(1, 300 + i, 200 + i));
  assert.deepEqual(g.sim.aim, { x: 30, z: 40 });
  assert.equal(g.touches.get(1).moved, true, 'motion accumulates from the original finger position');
  g.touchEnd(touch(1, 370, 260));
  assert.deepEqual(g.sim.aim, { x: 30, z: 40 });
  g.touchStart(touch(2, 200, 200)); g.touchEnd(touch(2, 200, 200));
  assert.deepEqual(g.sim.aim, { x: 200, z: 200 }, 'a tap moves the ordinary reticle without firing');
  g.touchStart(touch(3, 200, 200)); g.touchCancel(touch(3)); g.touchEnd(touch(3, 700, 200));
  assert.deepEqual(g.sim.aim, { x: 200, z: 200 }); assert.equal(g.sim.fired, 0);
  g.touchStart(touch(4, 300, 200)); g.touchEnd(touch(4, 370, 260));
  assert.deepEqual(g.sim.aim, { x: 200, z: 200 }, 'release-only displacement is not a tap');
  g.platform.dispose();
});

test('homing tap locks but cumulative movement and end-only displacement do not become taps', () => {
  const g = mission(); g.sim.homingAmmo = 2; g.sim.selectHoming();
  g.world.project = () => ({ x: 0, y: 0, z: .5 }); g.world.aimAt = () => ({ x: 0, z: 0 });
  let locks = 0; g.lockAt = () => { locks++; };
  g.touchStart(touch(1, 300, 200));
  for (let i = 1; i <= 10; i++) g.touchMove(touch(1, 300 + i, 200));
  g.touchMove(touch(1, 300, 200)); g.touchEnd(touch(1, 300, 200));
  assert.equal(locks, 0);
  g.touchStart(touch(2, 300, 200)); g.touchEnd(touch(2, 310, 200)); assert.equal(locks, 0);
  g.touchStart(touch(3, 300, 200)); g.touchEnd(touch(3, 301, 200)); assert.equal(locks, 1);
  g.platform.dispose();
});

test('radio has one voice, honors mute, stops with lifecycle and never queues a missing clip', () => {
  const g = mission(), p = g.platform; p.activate();
  p.speak('day', 'zh'); assert.equal(p.radio.playing, true);
  p.speak('priority', 'zh'); assert.equal(p.radio.clip, p.clips.get('radio-priority-zh'));
  g.pause('manual', true); assert.equal(p.radio.playing, false);
  p.muted = true; p.speak('critical', 'zh'); assert.equal(p.radio.playing, false);
  p.muted = false; p.clips.delete('radio-clear-zh'); p.speak('clear', 'zh'); assert.equal(p.radio.playing, false);
  p.dispose(); p.speak('day', 'zh'); assert.equal(p.radio.playing, false);
});

test('extraction waits for the actual radio end, and pauses resume the unfinished line', () => {
  const g = mission(), p = g.platform; p.activate(); g.hud.lang = 'zh';
  for (const u of g.sim.units) if (!u.friendly) u.hp = 0;
  g.sim.step(1 / 60); g.updateRadio(1 / 60);
  assert(g.sim.extractionRadioPending); assert.equal(p.radio.clip, p.clips.get('radio-clear-zh'));
  p.radio.currentTime = 1.5;
  g.pause('manual', true); g.pause('background', true); g.updateRadio(.1);
  assert(!p.radio.playing); assert(p.radioPending); assert.equal(p.radio.currentTime, 1.5);
  g.pause('manual', false); g.updateRadio(.1); assert(!p.radio.playing);
  g.pause('background', false); g.updateRadio(.1);
  assert(p.radio.playing); assert.equal(p.radio.currentTime, 1.5);
  for (let i = 0; i < 360; i++) { p.radio.currentTime += 1 / 60; g.sim.step(1 / 60); g.updateRadio(1 / 60); }
  assert.equal(g.sim.convoy, 'arrived'); assert.equal(g.sim.phase, 'playing', 'not a fixed three-second voice timeout');
  p.radio.playing = false; p.radio.node.emit(AudioSource.EventType.ENDED); g.updateRadio(1 / 60); g.sim.step(1 / 60);
  assert.equal(g.sim.phase, 'success'); assert(!g.sim.extractionRadioPending);
  p.dispose();
});

test('silent, unavailable and rejected audio cannot strand extraction; retry drops the old radio wait', () => {
  for (const mode of ['muted', 'missing', 'rejected', 'stalled', 'mute-during', 'retry']) {
    const g = mission(), p = g.platform; p.activate(); g.hud.lang = 'zh';
    if (mode === 'muted') p.muted = true;
    if (mode === 'missing') p.clips.delete('radio-clear-zh');
    if (mode === 'rejected') p.radio.play = () => {};
    for (const u of g.sim.units) if (!u.friendly) u.hp = 0;
    g.sim.step(1 / 60); g.updateRadio(1 / 60);
    if (mode === 'mute-during') { p.muted = true; p.stop(); }
    if (mode === 'retry') {
      g.retry(); g.updateRadio(1 / 60); assert(!g.sim.extractionRadioPending);
      assert.equal(p.radio.clip, p.clips.get('radio-night-zh'));
    } else {
      for (let i = 0; i < 240; i++) { g.sim.step(1 / 60); g.updateRadio(1 / 60); }
      assert.equal(g.sim.phase, 'success', mode); assert(!g.sim.extractionRadioPending, mode);
      if (mode === 'missing' || mode === 'stalled' || mode === 'rejected') {
        assert(p.radioPending, mode + ': completion speech may continue after extraction');
        assert.equal(p.radio.clip, p.clips.get('radio-complete-zh'));
      }
      if (mode === 'missing') {
        p.radio.playing = false; p.radio.node.emit(AudioSource.EventType.ENDED);
        assert(!p.radioPending, 'completion ENDED releases its audio wait');
      }
      const completedAt = g.sim.time;
      for (let i = 0; i < 130; i++) { g.sim.step(1 / 60); g.updateRadio(1 / 60); }
      assert(!p.radioPending, mode + ': a stalled result voice is released');
      assert.equal(g.sim.phase, 'success'); assert.equal(g.sim.time, completedAt);
    }
    p.dispose();
  }
});

test('two-finger translation preserves both midpoint positions and cancels the remaining finger', () => {
  const g = mission(), calls: number[][] = [];
  g.world.adjustZoom = (...args: number[]) => calls.push(args);
  g.touchStart(touch(1, 250, 300)); g.touchStart(touch(2, 350, 300));
  const event = (points: number[][]) => ({ simulate: false, getTouches: () => points.map(([id, x, y]) => ({
    getID: () => id, getUILocation: () => ({ x, y }), getLocation: () => ({ x, y }),
  })) });
  g.touchMove(event([[1, 280, 320], [2, 380, 320]]));
  assert.deepEqual(calls[0], [1, 330, 320, 300, 300], 'equal spacing still moves the view');
  g.touchMove(event([[1, 260, 320], [2, 400, 320]]));
  assert.deepEqual(calls[1], [1.4, 330, 320, 330, 320]);
  g.touchEnd(touch(2, 400, 320));
  assert.equal(g.touches.get(1).role, 'cancelled');
  g.touchMove(touch(1, 100, 300)); assert.equal(calls.length, 2);
  g.touchCancel(touch(1)); assert.equal(g.touches.size, 0); assert.equal(g.sim.fired, 0);
  g.platform.dispose();
});

test('browser mouse-generated touches with simulate=false never replace or cancel mouse input', () => {
  const g = mission();
  cc.sys.isBrowser = true;
  try {
    g.sim.setFire('mouse', true);
    g.touchStart(touch(0));
    g.touchMove(touch(0, 500));
    g.touchEnd(touch(0));
    g.touchCancel(touch(0));
    assert.equal(g.platform.touchInput, false);
    assert.deepEqual([...g.sim.held], ['mouse']);
    assert.equal(g.touches.size, 0);
    // A real browser pointerdown selects touch before Creator dispatches the touch event.
    g.platform.useTouchInput(true);
    g.touchStart(touch(1));
    assert.deepEqual([...g.sim.held], ['touch:1']);
    g.touchEnd(touch(1));
    assert.equal(g.sim.held.size, 0);
  } finally { cc.sys.isBrowser = false; g.platform.dispose(); }
});

test('supply completion earns one choice, ammo grants two once, and inventory never blocks ads', async () => {
  const g = mission();
  g.hud.t = (zh: string) => zh;
  let complete: any;
  g.platform.rewardProvider = () => new Promise(resolve => { complete = resolve; });
  cc.sys.isBrowser = true;
  try {
    g.sim.setFire('touch:1', true);
    g.action('supply');
    assert(g.sim.paused); assert(g.hud.supplyOpen);
    const request = g.requestReward('supply');
    assert.equal(g.hud.advert.mock, false);
    assert(g.sim.pauses.has('advert')); assert.equal(g.sim.held.size, 0);
    await g.requestReward('supply');
    complete({ status: 'completed' }); await request;
    g.finishReward(true);
    assert.equal(g.sim.homingAmmo, 0); assert(g.platform.rewards.pendingSupply);
    assert(!g.sim.pauses.has('advert'));
    g.action('supplyLater'); assert.equal(g.sim.resumeCountdown, 0); assert(!g.sim.paused); assert.equal(g.hud.toast, '');
    for (let i = 0; i < 181; i++) g.sim.stepCountdown(1 / 60);
    assert(!g.sim.paused); assert(g.platform.rewards.pendingSupply);
    await g.requestReward('zoom');
    assert(g.hud.supplyOpen, 'pending choice takes precedence over another ad');
    assert.equal(g.world.zoomLimit, 10);
    g.action('reward:ammo'); g.action('supplyWatch'); g.action('reward:ammo'); g.action('supplyWatch');
    assert.equal(g.sim.homingAmmo, 2); assert.equal(g.platform.rewards.ammo, 2);
    assert.equal(g.platform.rewards.pendingSupply, false); assert.equal(g.sim.resumeCountdown, 0); assert(!g.sim.paused);
    assert.equal(g.sim.held.size, 0);
    for (let i = 0; i < 181; i++) g.sim.stepCountdown(1 / 60);
    assert(!g.sim.paused);
    g.platform.rewardProvider = async () => ({ status: 'completed' });
    await g.requestReward('zoom');
    assert.equal(g.world.zoomLimit, 20); assert.equal(g.sim.resumeCountdown, 0); assert(!g.sim.paused);
    for (let i = 0; i < 181; i++) g.sim.stepCountdown(1 / 60);
    g.retry(); assert.equal(g.sim.homingAmmo, 2);
    for (const status of ['dismissed', 'unavailable', 'failed']) {
      g.platform.rewardProvider = async () => ({ status });
      await g.requestReward('supply'); assert.equal(g.sim.homingAmmo, 2);
      assert(!g.hud.advert); assert(!g.sim.pauses.has('advert'));
      assert(g.sim.pauses.has('manual')); assert(!g.platform.rewards.pendingSupply);
    }
    g.platform.rewardProvider = async () => { throw Error('SDK unavailable'); };
    await g.requestReward('supply'); assert.equal(g.sim.homingAmmo, 2);
    g.platform.rewardProvider = async (opportunity: any) => {
      assert.equal(opportunity.id, 'night-overwatch:supply');
      assert.deepEqual(opportunity.reward, { supplyChoice: 1 });
      return { status: 'completed' };
    };
    await g.requestReward('supply'); assert(g.platform.rewards.pendingSupply);
    g.action('reward:ammo'); g.action('supplyWatch'); assert.equal(g.sim.homingAmmo, 4);
    g.platform.rewardProvider = undefined; cc.sys.isBrowser = false;
    assert.equal(await g.platform.offerReward('supply'), 'unavailable');
  } finally { cc.sys.isBrowser = false; g.platform.dispose(); }
});

test('completed restock grants the three ammunition amounts once; incomplete ads never grant', async () => {
  try {
    for (const status of ['dismissed', 'unavailable', 'failed', 'completed']) {
      const g = mission(); g.hud.t = (zh: string) => zh; cc.sys.isBrowser = true;
      try {
        const before = g.sim.guns.slice(1).map((gun: any) => gun.ammo);
        g.platform.rewardProvider = async () => ({ status });
        g.action('supply'); g.action('reward:restock'); await g.requestReward('supply', 'restock');
        g.finishReward(true); g.claimSupply('restock');
        assert.deepEqual(g.sim.guns.slice(1).map((gun: any) => gun.ammo),
          before.map((n: number, i: number) => n + (status === 'completed' ? [60, 24, 6, 0, 0][i] : 0)));
        assert(!g.platform.rewards.pendingSupply);
      } finally { cc.sys.isBrowser = false; g.platform.dispose(); }
    }
  } finally { cc.sys.isBrowser = false; }
});

test('timed buffs block supply and zoom providers; cancellation never grants and expiry reopens ads', async () => {
  for (const reward of ['tracking', 'rate']) {
    const g = mission(); g.hud.t = (zh: string) => zh;
    let offers = 0;
    g.platform.rewardProvider = async () => { offers++; return { status: 'completed' }; };
    await g.requestReward('supply'); g.action('reward:' + reward); g.action('supplyWatch');
    assert.equal(g.sim.buff.kind, reward); assert.equal(g.sim.buff.remaining, 60);
    assert.equal(g.sim.resumeCountdown, 0); assert(!g.sim.paused);
    g.sim.step(.1);
    assert(g.sim.buff.remaining < 60, 'reward starts on the next combat step without a countdown');
    await g.requestReward('supply'); await g.requestReward('zoom'); assert.equal(offers, 1);
    g.action('homing'); g.action('supplyWatch'); assert.equal(offers, 1);
    g.action('supplyLater');
    for (let i = 0; i < 181; i++) g.sim.stepCountdown(1 / 60);
    g.sim.buff.remaining = .05; g.sim.step(.1); assert(!g.sim.buff);
    await g.requestReward('zoom'); assert.equal(offers, 2);
    g.platform.dispose();
  }
  const g = mission(); g.hud.t = (zh: string) => zh; cc.sys.isBrowser = true;
  let complete: any;
  g.platform.rewardProvider = () => new Promise(resolve => { complete = resolve; });
  g.platform.cancelReward = () => complete({ status: 'dismissed' });
  try {
    const request = g.requestReward('supply'); g.action('adCancel'); g.action('adClose'); await request;
    assert(!g.platform.rewards.pendingSupply); assert(g.sim.pauses.has('manual'));
    g.action('resume'); assert.equal(g.sim.resumeCountdown, 0); assert(!g.sim.paused);
    for (let i = 0; i < 181; i++) g.sim.stepCountdown(1 / 60);
    const next = g.requestReward('supply'); g.action('close'); await next;
    assert(!g.platform.rewards.pendingSupply, 'Escape cancels without granting a reward');
  } finally { cc.sys.isBrowser = false; g.platform.dispose(); }
});

test('completed entitlement survives close, home, reload and background; repeated completion and claims are ignored', async () => {
  const original = cc.sys.localStorage, saved = new Map<string, string>();
  cc.sys.localStorage = { getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => saved.set(key, value) } as any;
  const g = mission(); g.hud.t = (zh: string) => zh;
  try {
    let complete: any, calls = 0;
    g.platform.rewardProvider = () => { calls++; return new Promise(resolve => { complete = resolve; }); };
    const request = g.requestReward('supply');
    await g.requestReward('zoom'); assert.equal(calls, 1);
    g.hide(); complete({ status: 'completed' }); complete({ status: 'completed' }); await request;
    assert(g.platform.rewards.pendingSupply); assert(g.sim.paused);
    g.show(); assert(g.sim.paused); g.action('supplyLater'); g.action('pause'); g.action('home'); g.action('exitConfirm');
    assert(g.platform.rewards.pendingSupply);
    const restored = mission(); restored.hud.t = (zh: string) => zh;
    assert(restored.platform.rewards.pendingSupply);
    restored.action('supply'); restored.action('reward:ammo'); restored.action('supplyWatch'); restored.action('reward:rate'); restored.action('supplyWatch');
    assert.equal(restored.platform.rewards.ammo, 2); assert(!restored.sim.buff);
    restored.hide(); assert(restored.sim.paused); restored.show(); assert(!restored.sim.paused);
    assert.equal(restored.sim.resumeCountdown, 0);
    assert(!restored.sim.paused);
    const consumed = new Platform(new Node(), () => {}, () => {}, testStorage);
    assert.equal(consumed.rewards.pendingSupply, false); assert.equal(consumed.rewards.ammo, 2);
    restored.platform.dispose(); consumed.dispose();
  } finally { cc.sys.localStorage = original; g.platform.dispose(); }
});

test('storage failure preserves in-session choice and completion after disposal still records the entitlement', async () => {
  const original = cc.sys.localStorage;
  cc.sys.localStorage = { getItem: () => { throw Error('denied'); }, setItem: () => { throw Error('denied'); } } as any;
  const g = mission(); g.hud.t = (zh: string) => zh;
  try {
    g.platform.rewardProvider = async () => ({ status: 'completed' });
    await g.requestReward('supply'); g.action('supplyLater');
    for (let i = 0; i < 181; i++) g.sim.stepCountdown(1 / 60);
    g.action('supply');
    g.action('reward:ammo'); g.action('supplyWatch'); assert.equal(g.platform.rewards.ammo, 2);
    g.retry();
    let complete: any;
    g.platform.rewardProvider = () => new Promise(resolve => { complete = resolve; });
    const request = g.requestReward('supply'); g.disposed = true;
    complete({ status: 'completed' }); await request;
    assert(g.platform.rewards.pendingSupply);
  } finally { cc.sys.localStorage = original; g.platform.dispose(); }
});

test('practice rewards stay in their startup namespace when developer mode changes', async () => {
  const globals = globalThis as any, saved = new Map<string, string>();
  const previous = { window: globals.window, document: globals.document, dev: globals.SmallGamesDev,
    storage: cc.sys.localStorage, browser: cc.sys.isBrowser };
  let developer = true;
  globals.window = Object.assign(new EventTarget(), { matchMedia: () => ({ matches: false }) });
  globals.document = Object.assign(new EventTarget(), { querySelector: () => null });
  globals.SmallGamesDev = { isEnabled: () => developer };
  cc.sys.isBrowser = true;
  cc.sys.localStorage = { getItem: key => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value) } as any;
  let practice: any, normal: any;
  try {
    practice = new Platform(new Node(), () => {}, () => {}, testStorage);
    assert.equal(await practice.offerReward('supply'), 'mock');
    developer = false;
    practice.grantReward('supply');
    assert(saved.has('night-overwatch-rewards-dev-v1'));
    assert(!saved.has('night-overwatch-rewards-v1'));
    normal = new Platform(new Node(), () => {}, () => {}, testStorage);
    assert.equal(normal.rewards.pendingSupply, false);
    developer = true;
    assert.equal(await normal.offerReward('supply'), 'unavailable', 'runtime dev switch cannot grant practice rewards into a normal session');
  } finally {
    practice?.dispose(); normal?.dispose();
    for (const [key, value] of [['window', previous.window], ['document', previous.document], ['SmallGamesDev', previous.dev]]) {
      if (value === undefined) delete globals[key as string]; else globals[key as string] = value;
    }
    cc.sys.localStorage = previous.storage; cc.sys.isBrowser = previous.browser;
  }
});

test('a real touch activates initially desktop-classified native devices and trigger release stays safe', () => {
  const g = mission();
  assert.equal(g.platform.touchInput, false);
  g.touchStart(touch(0, 950, 100, true));
  assert.equal(g.sim.held.size, 0, 'mouse-generated touch is ignored');
  g.sim.setFire('mouse', true);
  g.touchStart(touch(1));
  assert.equal(g.platform.touchInput, true);
  assert.deepEqual([...g.sim.held], ['touch:1'], 'the first real touch replaces old mouse fire');
  g.touchEnd(touch(1));
  assert.equal(g.sim.held.size, 0);
  g.touchStart(touch(2));
  g.touchMove(touch(2, 500));
  assert.equal(g.sim.held.size, 0, 'sliding out releases the trigger');
  g.touchMove(touch(2));
  assert.equal(g.sim.held.size, 0, 'sliding back never restarts firing');
  g.touchEnd(touch(2));
  g.touchStart(touch(3));
  g.platform.useTouchInput(false);
  assert.equal(g.sim.held.size, 0, 'switching back to mouse releases held touch fire');
  assert.equal(g.touches.size, 0);
  g.touchEnd(touch(3));
  assert.equal(g.sim.held.size, 0);
  g.touchStart(touch(4));
  g.touchCancel(touch(4));
  assert.equal(g.sim.held.size, 0);
  assert.equal(g.touches.size, 0);
  g.platform.dispose();
});

test('changing missions requires a briefing or result; retry preserves the chosen mission and system pauses', () => {
  const g = mission();
  g.action('missionNext');
  assert.equal(g.sim.mission.id, 'corridor-01', 'a live mission cannot be replaced by an accidental switch');
  g.sim.phase = 'success';
  g.sim.pause('background', true);
  g.sim.guns[2].ammo = 0;
  g.action('missionNext');
  assert.equal(g.sim.mission.id, 'ambush-02');
  assert.equal(g.sim.phase, 'playing', 'the result next-operation action starts the next task but retains lifecycle pauses');
  assert(g.sim.pauses.has('background'));
  assert.equal(g.sim.guns[2].ammo, 45);
  g.action('start');
  g.sim.pause('background', false);
  g.sim.setFire('touch:99', true);
  g.retry();
  assert.equal(g.sim.mission.id, 'ambush-02');
  assert.equal(g.sim.phase, 'playing');
  assert.equal(g.sim.spawned.size, 42);
  assert.equal(g.sim.held.size, 0);
  assert.equal(g.sim.time, 0);
});

test('actual warmup entry, retry and return keep saved escort preferences and system pauses independent', () => {
  const g = mission(), saved = new Map([['night-overwatch-mission-v1', 'ambush-02']]);
  const original = cc.sys.localStorage, writes: string[] = [];
  cc.sys.localStorage = { getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => { writes.push(key); saved.set(key, value); } } as any;
  try {
    g.prepareMission('?mission=training-60');
    assert.equal(g.sim.mission.id, 'training-60'); assert.equal(g.sim.phase, 'briefing');
    assert.equal(g.selectedMission, 'ambush-02'); assert.deepEqual(writes, []);
    g.sim.pause('background', true);
    g.action('start'); g.action('missionReturn');
    assert.equal(g.sim.mission.id, 'training-60', 'a live range cannot be abandoned by a hidden menu action');
    g.sim.guns[2].ammo = 1; g.retry();
    assert.equal(g.sim.time, 0); assert.equal(g.sim.spawned.size, 3);
    assert.equal(g.sim.guns[2].ammo, 45); assert(g.sim.pauses.has('background'));
    g.sim.phase = 'failure'; g.action('missionReturn');
    assert.equal(g.sim.mission.id, 'ambush-02'); assert.equal(g.sim.phase, 'briefing');
    assert(g.sim.pauses.has('background')); assert.deepEqual(writes, []);
    for (const query of ['?mission=unknown', '?mission=training-60&mission=training-60']) {
      g.prepareMission(query); assert.equal(g.sim.mission.id, 'ambush-02');
    }
    g.prepareMission('?mission=patrol-03');
    assert.equal(g.sim.mission.id, 'patrol-03'); assert.deepEqual(writes, []);
    g.action('training'); assert.equal(g.sim.mission.id, 'training-60');
    assert.equal(g.sim.phase,'playing');g.sim.phase='failure';
    g.action('missionReturn'); assert.equal(g.sim.mission.id, 'patrol-03');
    assert.equal(saved.get('night-overwatch-mission-v1'), 'ambush-02');
    g.platform.saveMission('training-60'); assert.deepEqual(writes, []);
  } finally { cc.sys.localStorage = original; g.platform.dispose(); }
});

test('training result saves only a clean successful range score in its separate key', () => {
  const g = mission(), saved = new Map([['night-overwatch-mission-v1', 'patrol-03'], ['night-overwatch-coach-v2', 'done']]);
  const original = cc.sys.localStorage, writes: string[] = [];
  cc.sys.localStorage = { getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => { writes.push(key); saved.set(key, value); } } as any;
  try {
    g.prepareMission('?mission=training-60'); g.action('start');
    for (const unit of g.sim.units) if (!unit.friendly) unit.hp = 0;
    Object.assign(g.sim, { phase: 'success', time: 20, fired: 5, hitShots: 5, ammoSpent: 5, kills: 3 });
    g.saveTrainingResult();
    assert.deepEqual(writes, ['night-overwatch-training-v1']);
    assert.equal(g.hud.trainingBest.time, 20);
    assert.equal(saved.get('night-overwatch-mission-v1'), 'patrol-03');
    assert.equal(saved.get('night-overwatch-coach-v2'), 'done');
    g.sim.time = 15; g.sim.friendlyDamage = 10; g.saveTrainingResult();
    assert.equal(writes.length, 1); assert.equal(g.hud.trainingBest.time, 20);
    g.sim.mission = { ...g.sim.mission, mode: 'escort' }; g.saveTrainingResult();
    assert.equal(writes.length, 1);
  } finally { cc.sys.localStorage = original; g.platform.dispose(); }
});

test('actual task choices update public entry URLs without carrying private fields or credentials', () => {
  const g = mission(); g.sim.phase = 'briefing';
  const names = ['location', 'history'] as const;
  const originals = names.map((name) => Object.getOwnPropertyDescriptor(globalThis, name));
  const browserLocation = { href: 'https://user:password@example.test/night/?mission=training-60&private=secret#old' };
  cc.sys.isBrowser = true;
  Object.defineProperties(globalThis, {
    location: { configurable: true, value: browserLocation },
    history: { configurable: true, value: { replaceState(_state: unknown, _title: string, url: string) { browserLocation.href = url; } } },
  });
  try {
    g.action('training');
    assert.equal(browserLocation.href, 'https://example.test/night/?mission=training-60');
    assert.equal(g.sim.phase,'playing');g.sim.phase='failure';
    g.action('missionReturn');
    assert.equal(browserLocation.href, 'https://example.test/night/?mission=corridor-01');
    g.action('missionNext');
    assert.equal(browserLocation.href, 'https://example.test/night/?mission=ambush-02');
    assert.equal(g.sim.phase, 'briefing');
  } finally {
    cc.sys.isBrowser = false;
    names.forEach((name, index) => {
      if (originals[index]) Object.defineProperty(globalThis, name, originals[index]!);
      else delete (globalThis as any)[name];
    });
    g.platform.dispose();
  }
});

test('returning home aborts a live mission, clears input and starts the next map cleanly', () => {
  const g = mission(); g.sim.choose(2); g.sim.setFire('mouse', true); g.keys.add(32);
  g.sim.pause('manual', true); g.action('home');
  assert.equal(g.sim.phase, 'playing'); assert(g.hud.exitConfirm); assert(g.sim.paused);
  const original = g.sim; g.action('exitCancel');
  assert.equal(g.sim, original); assert(!g.sim.paused); assert(!g.hud.exitConfirm);
  g.action('home'); g.action('exitConfirm');
  assert.equal(g.sim.phase, 'briefing'); assert.equal(g.sim.time, 0);
  assert.equal(g.sim.pauses.size, 0); assert.equal(g.keys.size, 0); assert.equal(g.sim.shots.length, 0);
  g.action('mission:ambush-02');
  assert.equal(g.sim.mission.map, 'highland'); assert.equal(g.world.map, 'highland');
  assert.equal(g.sim.phase, 'briefing');
  g.action('start'); assert.equal(g.sim.phase, 'playing'); assert.equal(g.sim.spawned.size, 42);
  g.action('home'); g.action('exitConfirm'); assert.equal(g.sim.phase, 'briefing'); assert.equal(g.sim.fired, 0);
});

test('operation lock applies to ordinary menu/URL, developer practice stays isolated, and denied storage keeps progression', () => {
  const originalStorage = cc.sys.localStorage, originalDev = (globalThis as any).SmallGamesDev;
  cc.sys.localStorage = { getItem: () => { throw Error('denied'); }, setItem: () => { throw Error('denied'); } } as any;
  const g = mission(); g.hud.t = (zh: string) => zh;
  try {
    g.prepareMission('?mission=operation-120');
    assert.equal(g.sim.mission.id, 'corridor-01');
    g.action('mission:operation-004'); assert.equal(g.sim.mission.id, 'corridor-01');
    g.action('mission:patrol-03');
    for (const unit of g.sim.units) if (!unit.friendly) unit.hp = 0;
    g.sim.start(); for (const unit of g.sim.units) if (!unit.friendly) unit.hp = 0;
    g.sim.phase = 'success'; g.saveMissionResult();
    assert.deepEqual(g.platform.missions.cleared, ['patrol-03']);
    g.action('missionNext'); assert.equal(g.sim.mission.id, 'operation-004');
    assert.equal(g.sim.phase, 'playing');
    g.sim.phase = 'briefing';
    cc.sys.isBrowser = true;
    (globalThis as any).SmallGamesDev = { isEnabled: () => true };
    g.prepareMission('?mission=operation-120'); assert.equal(g.sim.mission.id, 'operation-120');
    assert(g.operationPractice);
    g.sim.start(); for (const unit of g.sim.units) if (!unit.friendly) unit.hp = 0;
    g.sim.phase = 'success'; g.saveMissionResult();
    assert.deepEqual(g.platform.missions.cleared, ['patrol-03'], 'developer practice awards no progression');
  } finally {
    cc.sys.isBrowser = false; cc.sys.localStorage = originalStorage; g.platform.dispose();
    if (originalDev === undefined) delete (globalThis as any).SmallGamesDev;
    else (globalThis as any).SmallGamesDev = originalDev;
  }
});

test('explicit dev=0 is retained when mission shortcuts are synchronized', () => {
  const g = mission(); g.sim.phase = 'briefing';
  const originalLocation = Object.getOwnPropertyDescriptor(globalThis, 'location');
  const originalHistory = Object.getOwnPropertyDescriptor(globalThis, 'history');
  const browserLocation = { href: 'https://example.test/night/?mission=training-60&dev=0&private=secret' };
  cc.sys.isBrowser = true;
  Object.defineProperties(globalThis, {
    location: { configurable: true, value: browserLocation },
    history: { configurable: true, value: { replaceState(_state: unknown, _title: string, url: string) { browserLocation.href = url; } } },
  });
  try {
    g.action('mission:ambush-02');
    assert.equal(browserLocation.href, 'https://example.test/night/?mission=ambush-02&dev=0');
  } finally {
    cc.sys.isBrowser = false; g.platform.dispose();
    for (const [name, original] of [['location', originalLocation], ['history', originalHistory]] as const)
      if (original) Object.defineProperty(globalThis, name, original); else delete (globalThis as any)[name];
  }
});


test('support flow activates the chosen support immediately without countdown or held fire', async () => {
  for (const reward of ['tracking', 'ammo', 'rate', 'restock']) {
    const g = mission(); g.hud.t = (zh: string) => zh;
    let finish: any, offers = 0;
    g.platform.rewardProvider = () => { offers++; return new Promise(resolve => { finish = resolve; }); };
    try {
      g.sim.setFire('touch:1', true);
      const fired = g.sim.fired;
      const ammo = g.sim.guns.map((gun: any) => gun.ammo);
      g.action('supply'); g.action('reward:' + reward);
      assert.equal(offers, 0); assert.equal(g.hud.supplySelection, reward); assert(!g.sim.buff); assert.equal(g.sim.homingAmmo, 0);
      g.action('supplyWatch'); g.action('supplyWatch'); g.action('reward:tracking');
      assert.equal(offers, 1); assert(g.sim.pauses.has('advert'));
      finish({ status: 'completed' }); await new Promise(resolve => setImmediate(resolve));
      g.finishReward(true);
      assert.equal(g.sim.resumeCountdown, 0); assert(!g.sim.paused); assert(!g.hud.supplyOpen); assert(!g.platform.rewards.pendingSupply);
      assert.equal(g.sim.held.size, 0); assert.equal(g.sim.fired, fired);
      if (reward === 'ammo') { assert.equal(g.sim.homingAmmo, 2); assert(g.sim.homingSelected); }
      else if (reward === 'restock') assert.deepEqual(g.sim.guns.map((gun: any) => gun.ammo),
        ammo.map((value: number, index: number) => value + ([0, 60, 24, 6][index] || 0)));
      else { assert.equal(g.sim.buff.kind, reward); assert.equal(g.sim.buff.remaining, 60); }
      assert(g.hud.toast.includes(reward === 'ammo' ? '+2' : reward === 'rate' ? '30%' : reward === 'restock' ? '弹药已补充' : '自动追踪'));
      g.sim.step(.1); assert.equal(g.sim.time, .1, 'combat resumes on the very next step');
    } finally { g.platform.dispose(); }
  }
});

test('failed support ads return to the choice with no award; skip resumes battle without another ad', async () => {
  for (const status of ['dismissed', 'unavailable', 'failed']) {
    const g = mission(); g.hud.t = (zh: string) => zh; let offers = 0;
    g.platform.rewardProvider = async () => { offers++; return { status }; };
    try {
      g.action('supply'); g.action('reward:ammo'); g.action('supplyWatch');
      await new Promise(resolve => setImmediate(resolve));
      assert(g.hud.supplyOpen); assert(g.hud.supplyMessage.includes('未获得奖励'));
      assert.equal(g.hud.supplySelection, 'ammo'); assert.equal(g.sim.homingAmmo, 0); assert(!g.platform.rewards.pendingSupply);
      g.action('supplyLater'); assert.equal(g.sim.resumeCountdown, 0); assert(!g.sim.paused); assert.equal(g.hud.toast, ''); assert.equal(offers, 1);
    } finally { g.platform.dispose(); }
  }
});

test('zoom completion and foreground restoration resume immediately in either callback order', async () => {
  for (const order of ['completion-first', 'foreground-first']) {
    const g = mission(); g.hud.t = (zh: string) => zh; let finish: any;
    g.platform.rewardProvider = () => new Promise(resolve => { finish = resolve; });
    try {
      g.sim.setFire('touch:1', true);
      const fired = g.sim.fired, request = g.requestReward('zoom');
      g.hide(); g.pause('focus', true); g.pause('orientation', true);
      const foreground = () => { g.show(); g.pause('focus', false); g.pause('orientation', false); };
      if (order === 'foreground-first') {
        foreground(); g.sim.step(.1); assert.equal(g.sim.time, 0, 'ad still freezes combat');
      }
      finish({ status: 'completed' }); await request;
      assert.equal(g.world.zoomLimit, 20); assert.equal(g.sim.resumeCountdown, 0);
      if (order === 'completion-first') {
        assert.deepEqual([...g.sim.pauses].sort(), ['background', 'focus', 'orientation']);
        g.sim.step(.1); assert.equal(g.sim.time, 0, 'system pauses still freeze combat');
        foreground();
      }
      assert(!g.sim.paused); assert.equal(g.sim.resumeRequired, false); assert.equal(g.sim.held.size, 0);
      g.sim.step(.1); assert.equal(g.sim.time, .1); assert.equal(g.sim.fired, fired);
    } finally { g.platform.dispose(); }
  }
});

test('a chosen timed support completed in background activates once on foreground without a second ad', async () => {
  const g = mission(); g.hud.t = (zh: string) => zh; let finish: any, offers = 0;
  g.platform.rewardProvider = () => { offers++; return new Promise(resolve => { finish = resolve; }); };
  try {
    g.action('supply'); g.action('reward:rate'); g.action('supplyWatch'); g.hide();
    finish({ status: 'completed' }); await new Promise(resolve => setImmediate(resolve));
    assert(g.platform.rewards.pendingSupply); assert(!g.sim.buff); assert.equal(g.sim.resumeCountdown, 0);
    g.show();
    assert.equal(g.sim.buff.kind, 'rate'); assert.equal(g.sim.buff.remaining, 60); assert.equal(offers, 1);
    assert.equal(g.sim.resumeCountdown, 0); assert(!g.sim.paused);
  } finally { g.platform.dispose(); }
});


test('deferred support waits for every system pause and never consumes credit after skipping or changing battle', async () => {
  for (const action of ['restore', 'skip', 'retry']) {
    const g = mission(); g.hud.t = (zh: string) => zh; let finish: any;
    g.platform.rewardProvider = () => new Promise(resolve => { finish = resolve; });
    try {
      g.action('supply'); g.action('reward:rate'); g.action('supplyWatch');
      g.hide(); g.pause('focus', true); g.pause('orientation', true);
      finish({ status: 'completed' }); await new Promise(resolve => setImmediate(resolve));
      if (action === 'skip') g.closeSupply();
      if (action === 'retry') g.retry();
      g.show(); g.pause('focus', false); assert(!g.sim.buff); assert(g.platform.rewards.pendingSupply);
      g.pause('orientation', false);
      assert.equal(g.sim.buff?.kind, action === 'restore' ? 'rate' : undefined);
      assert.equal(g.platform.rewards.pendingSupply, action !== 'restore');
      assert.equal(g.sim.resumeCountdown, 0); assert(!g.sim.paused);
      g.pause('focus', false); assert.equal(g.sim.buff?.remaining, action === 'restore' ? 60 : undefined);
    } finally { g.platform.dispose(); }
  }
});


test('settings controls stay paused, subpages return to settings, and system pauses remain authoritative', () => {
  const g = mission(); g.hud.t = (zh: string) => zh;
  g.world.zoom = 1; g.world.adjustZoom = (factor: number) => { g.world.zoom *= factor; };
  g.world.sensor = () => { g.world.thermal = !g.world.thermal; };
  g.action('settings'); assert(g.sim.pauses.has('settings')); assert.equal(g.sim.held.size, 0);
  g.action('flightControls'); assert(g.hud.toolsOpen);
  g.action('sensor'); assert(g.world.thermal); assert(g.sim.paused);
  g.action('close'); assert(!g.hud.toolsOpen); assert(g.sim.paused);
  g.action('zoomControls'); g.action('lensIn'); assert.equal(g.world.zoom, 1.5); assert(g.sim.paused);
  g.action('lensOut'); assert.equal(g.world.zoom, 1); assert(g.sim.paused);
  g.action('close'); assert(!g.hud.zoomOpen); assert(g.sim.paused);
  g.action('convoy'); assert.equal(g.sim.convoy, 'holdRequested');
  g.hide(); g.action('convoy'); assert.equal(g.sim.convoy, 'holdRequested');
  g.action('resume'); assert(g.sim.pauses.has('background')); assert(!g.sim.pauses.has('settings'));
  g.show(); assert(!g.sim.paused); g.platform.dispose();
});

test('wheel audio resumes at elapsed time after focus, stops on skip and respects mute',()=>{
  const p=mission().platform;p.activate();let focused=true;Object.defineProperty(p,'focused',{get:()=>focused});
  const wheel={index:1,startAngle:0,started:Date.now()-500,duration:4800,shown:false,coins:0,packs:{}};
  p.wheelAudio(wheel,true);const spin=p.voices.get('wheel-spin');assert(spin.playing);assert(spin.currentTime>=.5);
  focused=false;p.wheelAudio(wheel,true);assert(!spin.playing);
  focused=true;p.wheelAudio(wheel,true);assert(spin.playing);assert(spin.currentTime>=.5);
  wheel.shown=true;p.wheelAudio(wheel,true);assert(!spin.playing);const win=p.voices.get('wheel-win');assert(win.playing);
  win.stop();p.wheelAudio(wheel,true);assert(!win.playing,'reveal audio plays only once');
  p.muted=true;wheel.started++;wheel.shown=false;p.wheelAudio(wheel,true);assert(!spin.playing);p.dispose();
});

test('muting through settings stops every voice, persists the choice and blocks new sound', () => {
  const g = mission(), p = g.platform, saved = new Map<string, string>(), previous = cc.sys.localStorage;
  cc.sys.localStorage = { getItem: key => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value) } as any;
  try {
    p.activate(); p.speak('priority', 'zh'); p.play('rapid'); p.ambience(true);
    g.action('sound'); assert(p.muted); assert(g.hud.muted); assert(!p.radio.playing);
    assert([...p.voices.values()].every((source: any) => !source.playing));
    p.speak('day', 'zh'); p.play('rapid'); p.ambience(true);
    assert(!p.radio.playing); assert(!p.engine.playing); assert([...p.voices.values()].every((source: any) => !source.playing));
    assert.equal(saved.get('night-overwatch-muted'), 'true');
    g.action('sound'); assert(!p.muted); assert(!g.hud.muted); p.play('rapid'); assert(p.voices.get('rapid').playing);
  } finally { cc.sys.localStorage = previous; p.dispose(); }
});

test('independent guidance preferences persist and cancelling voice during extraction cannot block completion', () => {
  const saved = new Map<string,string>(), previous = cc.sys.localStorage;
  cc.sys.localStorage = { getItem:key=>saved.get(key)??null, setItem:(key,value)=>saved.set(key,value) } as any;
  const g=mission(),p=g.platform;p.activate();g.hud.lang='zh';
  try {
    assert(p.voicePrompts && p.autoPriority);assert.equal(p.viewMode,'night');
    for(const u of g.sim.units)if(!u.friendly)u.hp=0;
    g.sim.step(1/60);g.updateRadio(1/60);assert(p.radioPending);
    g.action('voicePrompts');assert(!p.radioPending&&!g.sim.extractionRadioPending);assert(!p.muted&&p.autoPriority);
    p.play('rapid');assert(p.voices.get('rapid').playing);p.speak('critical','zh');assert(!p.radio.playing);
    for(let i=0;i<300;i++){g.sim.step(1/60);g.updateRadio(1/60);}assert.equal(g.sim.phase,'success');
    g.action('autoPriority');assert(!p.autoPriority);g.action('view:enhanced');
    const restored=new Platform(new Node(),()=>{},()=>{});
    assert(!restored.voicePrompts&&!restored.autoPriority&&!restored.muted);assert.equal(p.viewMode,'enhanced');assert.equal(restored.viewMode,'night');restored.dispose();
    for (const oldView of ['enhanced','thermal']) {
      saved.set('night-overwatch-view',oldView);
      const fresh=new Platform(new Node(),()=>{},()=>{});assert.equal(fresh.viewMode,'night');fresh.dispose();
    }
  } finally {p.dispose();cc.sys.localStorage=previous;}
});

test('views preserve the mission and camera while respecting system pauses and allowing spectators', () => {
  const g=mission();g.online={spectator:true};g.world.zoom=2;g.world.sensorRotation=37;g.world.center={x:4,z:6};
  const before={aim:{...g.sim.aim},time:g.sim.time,center:{...g.world.center},zoom:g.world.zoom,rotation:g.world.sensorRotation};
  g.pause('settings',true);g.action('view:enhanced');assert.equal(g.world.viewMode,'enhanced');
  for(const reason of ['background','focus','orientation']){
    g.pause(reason,true);g.action('sensor');g.action('view:thermal');assert.equal(g.world.viewMode,'enhanced');g.pause(reason,false);
  }
  g.action('view:thermal');assert(g.world.thermal);g.action('view:night');assert(!g.world.thermal);
  assert.deepEqual({aim:g.sim.aim,time:g.sim.time,center:g.world.center,zoom:g.world.zoom,rotation:g.world.sensorRotation},before);
  g.platform.dispose();
});

test('skipping support keeps background frozen without reintroducing a countdown', () => {
  const g = mission(); g.hud.t = (zh: string) => zh; g.platform.rewards.pendingSupply = true;
  g.action('settings'); g.action('supply'); g.hide(); g.action('supplyLater');
  assert.equal(g.sim.resumeCountdown, 0); assert(g.sim.pauses.has('background')); assert(g.platform.rewards.pendingSupply);
  g.show(); assert(!g.sim.paused); assert.equal(g.sim.resumeCountdown, 0); g.platform.dispose();
});

test('priority action moves both view and reticle, clears firing and stays inert while paused', () => {
  const g = mission(), target = g.sim.units.find((u: any) => !u.friendly);
  Object.assign(target, { x: g.sim.rescue.x + 5, z: g.sim.rescue.z, born: -30, attack: 3 });
  const threat = g.sim.priorityThreat; assert(threat);
  g.sim.setFire('touch:1', true); g.action('priority');
  assert.equal(g.world.follow, false); assert.equal(g.world.center.x, threat.unit.x); assert.equal(g.world.center.z, threat.unit.z);
  assert.equal(g.sim.aim.x, threat.unit.x); assert.equal(g.sim.aim.z, threat.unit.z); assert.equal(g.sim.held.size, 0);
  g.action('settings'); const aim = { ...g.sim.aim }; target.x += 4; g.action('priority'); assert.deepEqual(g.sim.aim, aim);
  g.platform.dispose();
});

test('browser ad return reconciles missing focus events without resuming an actually hidden or unfocused game', async()=>{
  const globals=globalThis as any, previous={window:globals.window,document:globals.document};
  const windowMock=Object.assign(new EventTarget(),{matchMedia:()=>({matches:false})});
  let focused=true;
  const canvas=Object.assign(new EventTarget(),{tabIndex:0,setAttribute(){},focus(){focused=true;}});
  const doc=Object.assign(new EventTarget(),{hidden:false,hasFocus:()=>focused,activeElement:{tagName:'CANVAS'},querySelector:()=>canvas});
  globals.window=windowMock; globals.document=doc; cc.sys.isBrowser=true;
  try {
    for(const kind of ['zoom','supply']) for(const trigger of ['completion','visibility','canvas']) {
      focused=true;doc.hidden=false;const g=mission();g.hud.t=(zh:string)=>zh;
      let finish:any;g.platform.rewardProvider=()=>new Promise(r=>{finish=r;});
      try {
        if(kind==='supply'){g.action('supply');g.action('reward:rate');}
        const request=g.requestReward(kind,kind==='supply'?'rate':undefined);
        focused=false;windowMock.dispatchEvent(new Event('blur'));assert(g.sim.pauses.has('focus'));
        if(trigger==='completion')focused=true;
        else if(trigger==='visibility'){doc.hidden=true;doc.dispatchEvent(new Event('visibilitychange'));}
        finish({status:'completed'});await request;
        if(trigger!=='completion')assert(g.sim.paused,'unfocused page cannot resume on ad completion alone');
        if(trigger==='visibility'){
          doc.hidden=false;doc.dispatchEvent(new Event('visibilitychange'));assert(g.sim.paused);
          focused=true;doc.dispatchEvent(new Event('visibilitychange'));
        }
        if(trigger==='canvas')canvas.dispatchEvent(Object.assign(new Event('pointerdown'),{pointerType:'touch'}));
        assert(!g.sim.paused,kind+'/'+trigger);assert.equal(g.sim.held.size,0);
        if(kind==='supply'){assert.equal(g.sim.buff.kind,'rate');assert.equal(g.sim.buff.remaining,60);}
        g.sim.step(.1);assert.equal(g.sim.time,.1);
      }finally{g.platform.dispose();}
    }
  }finally{
    cc.sys.isBrowser=false;
    for(const [key,value] of Object.entries(previous))if(value===undefined)delete globals[key];else globals[key]=value;
  }
});

test('support entered from the battle report returns to an unobstructed battlefield',async()=>{
 const g=mission();g.hud.t=(zh:string)=>zh;g.hud.reportOpen=true;g.platform.rewardProvider=async()=>({status:'completed'});
 try{g.openSupply();assert.equal(g.hud.reportOpen,false);await g.requestReward('supply','ammo');assert(!g.hud.supplyOpen);assert(!g.sim.paused);assert.equal(g.sim.homingAmmo,2);}finally{g.platform.dispose();}
});


test('refinement: report tabs work without quartermaster and every close or Escape clears both flags',()=>{
 const g=mission();for(const close of ['close','equipmentClose','escape']){
  g.action('battleReport');assert(g.hud.reportOpen&&!g.hud.equipmentOpen);g.action('equipment');assert(g.hud.reportOpen&&g.hud.equipmentOpen);
  g.action('reportOverview');assert(g.hud.reportOpen&&!g.hud.equipmentOpen);g.action('equipment');
  if(close==='escape'){g.keyDown({keyCode:27});g.keyUp({keyCode:27});}else g.action(close);
  assert(!g.hud.reportOpen&&!g.hud.equipmentOpen);assert.equal(g.sim.fired,0);
 }g.platform.dispose();
});
test('refinement: horizontal mouse and touch drags cancel activation, including release-only displacement',()=>{
 const g=mission();let offset=0,activated=0;g.hud.listAt=()=>({key:'missions',axis:'x'});g.hud.hit=()=>({id:'mission:01'});g.hud.moveList=(_key,amount)=>offset+=amount;g.action=()=>activated++;
 for(const pointer of [1,'mouse']){g.beginListGesture(pointer,100,100);g.moveListGesture(pointer,60,102);g.endListGesture(pointer,60,102);assert.equal(activated,0);}
 assert.equal(offset,80);g.beginListGesture(2,100,100);g.endListGesture(2,80,100);assert.equal(activated,0);
 g.beginListGesture(3,100,100);g.clear();assert.equal(g.listGesture,undefined);g.endListGesture(3,100,100);assert.equal(activated,0);
 g.beginListGesture(4,100,100);g.endListGesture(4,100,100);assert.equal(activated,1);
 g.resizeKey='same';g.show();assert.equal(g.resizeKey,'');g.platform.dispose();
});
test('refinement: horizontal wheel moves right and vertical wheel remains a forward-scroll fallback',()=>{
 const g=mission();let offset=0;g.hud.modal=true;g.mousePosition=()=>({x:80,y:140});g.hud.listAt=()=>({key:'missions',axis:'x'});g.hud.moveList=(_key,amount)=>offset+=amount;
 g.wheel({getScrollX:()=>30,getScrollY:()=>0});assert.equal(offset,6);
 g.wheel({getScrollX:()=>0,getScrollY:()=>-20});assert.equal(offset,10);
 g.wheel({getScrollX:()=>-50,getScrollY:()=>0});assert.equal(offset,0);g.platform.dispose();
});

 test('unified Night storage is explicit on H5 and retains the exact native channel instance',()=>{
  const globals=globalThis as any,previous=globals.__nightStorage,browser=cc.sys.isBrowser;
  try {
   cc.sys.isBrowser=false;assert.equal(getNightStorage(),cc.sys.localStorage);
   cc.sys.isBrowser=true;delete globals.__nightStorage;assert.throws(()=>getNightStorage(),{code:'STORAGE_UNAVAILABLE'});
   globals.__nightStorage={getItem:()=> 'backend'};assert.equal(getNightStorage(),globals.__nightStorage);
  }finally{cc.sys.isBrowser=browser;if(previous===undefined)delete globals.__nightStorage;else globals.__nightStorage=previous;}
 });


test('campaign best-time keys preserve old records without treating them as current physics',()=>{
  const old=JSON.stringify({'corridor-01':{bestMs:12000,attempts:4}}),values=new Map([['night-overwatch-times-v1',old]]);
  const storage={getItem:(key:string)=>values.get(key)??null,setItem:(key:string,value:string)=>{values.set(key,value);},removeItem:(key:string)=>{values.delete(key);}};
  const first=new Platform(new Node(),()=>{},()=>{},storage);
  assert.deepEqual(first.times,{});first.times={'corridor-01':{bestMs:26000,attempts:1}};first.saveTimes();first.dispose();
  assert.equal(values.get('night-overwatch-times-v1'),old);
  assert(values.has('night-overwatch-times:night-campaign-v4'));
  const restored=new Platform(new Node(),()=>{},()=>{},storage);assert.deepEqual(restored.times,{'corridor-01':{bestMs:26000,attempts:1}});restored.dispose();
});
