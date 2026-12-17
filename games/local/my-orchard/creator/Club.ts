import {
  _decorator,
  Component,
  AudioSource,
  AudioClip,
  SpriteFrame,
  Texture2D,
  resources,
  input,
  Input,
  game,
  Game as Life,
  EventTouch,
  view,
} from 'cc';
import { Paint } from './Paint';
import { Game, clips, pictures } from './Game';
import { SaveStore } from './SaveStore';
import { postcard } from './Orchard';
const env = globalThis as any;
const sdk = env.__COMPETITION_CONFIG__?.platform === 'taptap' ? env.tap : env.wx;
const { ccclass } = _decorator;
@ccclass('Club')
export class Club extends Component {
  private orchard?: Game;
  private v!: Paint;
  private bg!: AudioSource;
  private sounds: Record<string, AudioClip> = {};
  private height = 780;
  private failed = false;
  private loading = false;
  private scale = 1;
  private left = 0;
  private top = 0;
  private last = '';
  private checkSize = 0;
  private store = new SaveStore(sdk);
  private opening: any;
  private onLaunch = (options: any) => {
    if (options?.query?.visit) {
      if (this.orchard) this.orchard.receive(options.query.visit);
      else this.opening = options.query.visit;
    }
  };
  private invitation = (code: string) => ({ title: '来我的果园串门吧', query: 'visit=' + code });
  private shareMenu = () =>
    this.orchard ? this.invitation(postcard(this.orchard.save)) : { title: '我的果园' };
  start() {
    this.v = new Paint(this.node, 'patrol');
    this.bg = this.node.addComponent(AudioSource);
    this.bg.loop = true;
    this.bg.playOnAwake = false;
    this.onLaunch(sdk?.getLaunchOptionsSync?.());
    sdk?.onShow?.(this.onLaunch);
    sdk?.onShareAppMessage?.(this.shareMenu);
    input.on(Input.EventType.TOUCH_START, this.down, this);
    input.on(Input.EventType.TOUCH_MOVE, this.move, this);
    input.on(Input.EventType.TOUCH_END, this.up, this);
    input.on(Input.EventType.TOUCH_CANCEL, this.cancel, this);
    game.on(Life.EVENT_HIDE, this.hide, this);
    game.on(Life.EVENT_SHOW, this.show, this);
    void this.boot();
  }
  private async boot() {
    if (this.loading) return;
    this.loading = true;
    this.failed = false;
    this.layout();
    const v = this.v;
    v.begin();
    v.box(0, 0, 390, this.height, '#365639');
    v.text('正在走进果园…', 195, this.height / 2, 20, '#fff3d1', 320, true);
    v.end();
    try {
      const [save] = await Promise.all([
        this.store.open(),
        Promise.all(
          pictures.map(
            (name) =>
              new Promise<void>((ok, fail) => {
                resources.load(name + '/texture', Texture2D, (error, tex) => {
                  if (error) return fail(error);
                  if (this.isValid) {
                    const f = new SpriteFrame();
                    f.texture = tex;
                    v.frame(name, f);
                  }
                  ok();
                });
              }),
          ),
        ),
        Promise.all(
          clips.map(
            (name) =>
              new Promise<void>((ok) =>
                resources.load(name, AudioClip, (error, clip) => {
                  if (!error) this.sounds[name] = clip;
                  ok();
                }),
              ),
          ),
        ),
      ]);
      if (!this.isValid) return;
      if (this.sounds.garden) this.bg.clip = this.sounds.garden;
      this.orchard = new Game(save, this.store, {
        sound: (name) => {
          if (this.sounds[name]) this.bg.playOneShot(this.sounds[name]);
        },
        music: (on) => {
          if (!on) this.bg.pause();
          else if (this.bg.clip && !this.bg.playing) this.bg.play();
        },
        buzz: sdk?.vibrateShort ? () => sdk.vibrateShort({ type: 'light' }) : undefined,
        ads: env.SmallGamesRewardAds,
        debug: env.__SMALL_GAMES_BUILD__?.type === 'development',
        readCode: sdk?.getClipboardData
          ? () =>
              new Promise((resolve, reject) =>
                sdk.getClipboardData({ success: (r: any) => resolve(r.data || ''), fail: reject }),
              )
          : undefined,
        share: async (code) => {
          if (sdk?.shareAppMessage) {
            sdk.shareAppMessage(this.invitation(code));
            return '已请求打开分享';
          }
          if (sdk?.setClipboardData)
            return new Promise((resolve) =>
              sdk.setClipboardData({
                data: code,
                success: () => resolve('果园码已复制'),
                fail: () => resolve('复制未完成'),
              }),
            );
          return '当前设备没有分享功能';
        },
      });
      this.orchard.receive(this.opening);
    } catch (e) {
      if (!this.isValid) return;
      this.failed = true;
      v.begin();
      v.box(0, 0, 390, this.height, '#365639');
      v.text('果园加载失败，点这里重试', 195, this.height / 2, 19, '#fff3d1', 350, true);
      v.end();
    } finally {
      this.loading = false;
    }
  }
  private layout() {
    const s = view.getVisibleSize(),
      info = sdk?.getWindowInfo?.() || sdk?.getSystemInfoSync?.();
    const safe = info?.safeArea,
      dx = s.width / (info?.windowWidth || s.width),
      dy = s.height / (info?.windowHeight || s.height);
    const left = (safe?.left || 0) * dx,
      top = Math.max(safe?.top || 0, sdk?.getMenuButtonBoundingClientRect?.()?.bottom || 0) * dy;
    const w = (safe ? safe.right * dx : s.width) - left,
      h = (safe ? safe.bottom * dy : s.height) - top;
    const key = [w, h, left, top, s.width, s.height].join('/');
    if (key === this.last) return false;
    this.last = key;
    this.height = Math.max(648, Math.min(900, (390 * h) / w));
    this.scale = Math.min(w / 390, h / this.height);
    this.left = left + (w - 390 * this.scale) / 2;
    this.top = top + (h - this.height * this.scale) / 2;
    this.v.root.setScale(this.scale, this.scale, 1);
    this.v.root.setPosition(this.left - s.width / 2, s.height / 2 - this.top, 0);
    this.orchard?.cancel();
    return true;
  }
  private coords(e: EventTouch): [number, number, number] {
    const { x, y } = e.getUILocation();
    return [
      e.getID() ?? 0,
      (x - this.left) / this.scale,
      (view.getVisibleSize().height - y - this.top) / this.scale,
    ];
  }
  private down(e: EventTouch) {
    this.orchard?.down(...this.coords(e));
  }
  private move(e: EventTouch) {
    this.orchard?.move(...this.coords(e));
  }
  private up(e: EventTouch) {
    if (this.failed) void this.boot();
    else this.orchard?.up(...this.coords(e));
  }
  private cancel() {
    this.orchard?.cancel();
  }
  private hide() {
    this.orchard?.visibility(true);
  }
  private show() {
    this.orchard?.visibility(false);
    this.last = '';
  }
  update(dt: number) {
    if (!this.orchard || this.orchard.hidden) return;
    this.checkSize -= dt;
    const force = (!this.last || this.checkSize <= 0) && this.layout();
    if (this.checkSize <= 0) this.checkSize = 0.5;
    this.v.begin();
    const s = view.getVisibleSize();
    // Continue the sky and meadow behind native system insets.
    const paint = {
      box: this.v.box.bind(this.v),
      text: this.v.text.bind(this.v),
      image: (key: string, x: number, y: number, w: number, h = w, tint = '#ffffff', angle = 0) => {
        if (key === 'moon' || key === 'valley') {
          const width = s.width / this.scale,
            height = s.height / this.scale;
          this.v.image(
            key,
            width / 2 - this.left / this.scale,
            height / 2 - this.top / this.scale,
            Math.max(width, height * 0.5625),
            height,
          );
        } else this.v.image(key, x, y, w, h, tint, angle);
      },
    };
    if (this.orchard.draw(paint, this.height, dt, force)) this.v.end();
  }
  onDestroy() {
    this.orchard?.dispose();
    sdk?.offShow?.(this.onLaunch);
    sdk?.offShareAppMessage?.(this.shareMenu);
    input.off(Input.EventType.TOUCH_START, this.down, this);
    input.off(Input.EventType.TOUCH_MOVE, this.move, this);
    input.off(Input.EventType.TOUCH_END, this.up, this);
    input.off(Input.EventType.TOUCH_CANCEL, this.cancel, this);
    game.off(Life.EVENT_HIDE, this.hide, this);
    game.off(Life.EVENT_SHOW, this.show, this);
  }
}
