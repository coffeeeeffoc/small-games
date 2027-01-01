import {
  _decorator,
  Component,
  AudioSource,
  AudioClip,
  Node,
  SpriteFrame,
  Rect,
  Size,
  Texture2D,
  resources,
  input,
  Input,
  game,
  Game as Life,
  EventTouch,
  view,
} from 'cc';
import { gain } from './Soundscape';
import { assetsFor } from './Assets';
import { nativeEditor } from './Keyboard';
import { Paint } from './Paint';
import { Game, clips, pictures } from './Game';
import { SaveStore } from './SaveStore';
import { postcard, joinFields, shareQuery, clipboardCard, yardKeys } from './Invite';
import { NativeField } from './NativeField';
import { frames } from './Signs';
const env = globalThis as any;
const sdk = env.__COMPETITION_CONFIG__?.platform === 'taptap' ? env.tap : env.wx;
const { ccclass } = _decorator;
@ccclass('Club')
export class Club extends Component {
  private orchard?: Game;
  private field?: NativeField;
  private v!: Paint;
  private bg!: AudioSource;
  private insects!: AudioSource;
  private ended?: (name: string) => void;
  private wanted = new Map<AudioSource, string>();
  private loadingSounds = new Set<string>();
  private loop(source: AudioSource, name: string) {
    this.wanted.set(source, name);
    if (!name) {
      source.pause();
      return;
    }
    const clip = this.sounds[name];
    if (clip) {
      if (source.clip !== clip) {
        source.stop();
        source.clip = clip;
      }
      source.volume = gain(name);
      if (!source.playing) source.play();
    } else if (!this.loadingSounds.has(name)) {
      source.stop();
      this.loadingSounds.add(name);
      void this.loadTrack(name);
    }
  }
  private async loadTrack(name: string) {
    try {
      const pack = await assetsFor(name);
      if (!this.isValid) return;
      const clip = await new Promise<AudioClip>((resolve, reject) =>
        pack.load(name, AudioClip, (error, audio) => (error ? reject(error) : resolve(audio))),
      );
      if (!this.isValid) return;
      this.sounds[name] = clip;
      for (const [source, wanted] of this.wanted) {
        if (wanted === name) this.loop(source, name);
      }
    } catch {
      // Optional audio can be requested again on the next scene or sound toggle.
      console.warn('Orchard audio unavailable', name);
    } finally {
      this.loadingSounds.delete(name);
    }
  }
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
    // Ad returns can replay the original launch query. An invitation must
    // not cancel a running reward or move the player out of a payment.
    if (this.orchard?.busy || this.orchard?.saving) return;
    if (options?.query?.visit) {
      const q = options.query;
      const card = joinFields(
        q.visit,
        q.grove,
        q.cultivars,
        yardKeys.map((key) => q[key]),
      );
      if (this.orchard) this.orchard.receive(card);
      else this.opening = card;
    }
  };
  private invitation = (code: string) => {
    return {
      title: '来我的果园串门吧',
      query: shareQuery(code),
    };
  };
  private shareMenu = () => {
    const g = this.orchard;
    if (
      !g ||
      g.visitor ||
      g.page === 'arrival' ||
      g.save.welcome ||
      (g.page === 'city' && g.planner.previewCity !== g.save.climate.city)
    )
      return { title: '我的果园' };
    return this.invitation(postcard(g.save));
  };
  start() {
    this.v = new Paint(this.node, 'patrol');
    this.bg = this.node.addComponent(AudioSource);
    this.bg.loop = false;
    this.bg.playOnAwake = false;
    const ambience = new Node('Insects');
    this.node.addChild(ambience);
    this.insects = ambience.addComponent(AudioSource);
    this.insects.loop = false;
    for (const source of [this.bg, this.insects]) {
      source.node.on(
        AudioSource.EventType.ENDED,
        () => {
          const name = this.wanted.get(source);
          if (name && !source.playing && this.sounds[name] === source.clip) this.ended?.(name);
        },
        this,
      );
    }
    this.insects.playOnAwake = false;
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
      const [save, scene] = await Promise.all([
        this.store.open(),
        NativeField.load(this.node),
        Promise.all(
          pictures.map(
            (name) =>
              new Promise<void>((ok, fail) => {
                resources.load(name + '/texture', Texture2D, (error, tex) => {
                  if (error) return fail(error);
                  if (this.isValid && name === 'signs') {
                    frames((id, x, y, size) => {
                      const frame = new SpriteFrame();
                      frame.reset({
                        texture: tex,
                        rect: new Rect(x, y, size, size),
                        originalSize: new Size(size, size),
                      });
                      v.frame(id, frame);
                    });
                  } else if (this.isValid) {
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
      this.field = scene.field;
      this.last = '';
      this.layout();
      if (this.sounds.garden) this.bg.clip = this.sounds.garden;
      const config = env.__COMPETITION_CONFIG__;
      if (config?.game === 'my-orchard' && config.apiUrl && config.competitionEnabled !== false) {
        try {
          env.__installCompetition?.(config, sdk);
        } catch {
          console.warn('Orchard online features unavailable');
        }
      }
      const readClipboard = sdk?.getClipboardData
        ? () =>
            new Promise<string>((resolve, reject) =>
              sdk.getClipboardData({ success: (r: any) => resolve(r.data || ''), fail: reject }),
            )
        : undefined;
      this.orchard = new Game(save, this.store, {
        network:
          config?.apiUrl && env.__competition?.config === config
            ? (input, expectedMe) =>
                env.__competition.request(
                  '/games/my-orchard',
                  { body: JSON.stringify(input) },
                  expectedMe,
                )
            : undefined,
        pets: scene.petData,
        render: (frame) => scene.field.draw(frame),
        sound: (name) => {
          if (this.sounds[name]) this.bg.playOneShot(this.sounds[name]);
        },
        music: (track, ambience, ended) => {
          this.ended = ended;
          this.loop(this.bg, track);
          this.loop(this.insects, ambience);
        },
        buzz: sdk?.vibrateShort ? () => sdk.vibrateShort({ type: 'light' }) : undefined,
        ads: env.SmallGamesRewardAds,
        debug: env.__SMALL_GAMES_BUILD__?.type === 'development',
        editText: nativeEditor(sdk),
        readCode: readClipboard,
        pasteNote: readClipboard,
        canCopyCode: !!sdk?.setClipboardData && !!sdk?.shareAppMessage,
        share: async (code, copy) => {
          if (!copy && sdk?.shareAppMessage) {
            sdk.shareAppMessage(this.invitation(code));
            return '已请求打开分享';
          }
          if (sdk?.setClipboardData)
            return new Promise((resolve) =>
              sdk.setClipboardData({
                data: clipboardCard(code),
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
      console.error('Orchard startup', String(e));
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
    this.field?.layout(
      s.width,
      s.height,
      this.left,
      this.top,
      390 * this.scale,
      this.height * this.scale,
    );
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
  private cancel(e: EventTouch) {
    this.orchard?.cancel(e.getID() ?? 0);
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
    if (this.orchard.draw(this.v, this.height, dt, force)) this.v.end();
  }
  onDestroy() {
    this.orchard?.dispose();
    this.field?.dispose();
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
