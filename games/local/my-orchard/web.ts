import { Game, pictures, clips, PaintPort } from './creator/Game';
import { SaveStore } from './creator/SaveStore';
import { shareChallenge } from '../../../platforms/h5/publishing.js';
const main = document.querySelector('main')!,
  stage = document.querySelector('section')!,
  canvas = document.querySelector('canvas')!,
  nav = document.querySelector('nav')!,
  loading = document.querySelector('aside')!,
  ctx = canvas.getContext('2d', { alpha: false })!;
const images = new Map<string, HTMLImageElement | HTMLCanvasElement>();
async function art(name: string) {
  const img = new Image();
  img.src = './art/' + name + (['valley', 'moon'].includes(name) ? '.jpg' : '.png');
  await img.decode();
  images.set(name, img);
}
function tinted(name: string, color: string) {
  const source = images.get(name)!;
  if (color === '#ffffff') return source;
  const key = name + color;
  if (!images.has(key)) {
    const tile = document.createElement('canvas');
    tile.width = source.width;
    tile.height = source.height;
    const c = tile.getContext('2d')!;
    c.drawImage(source, 0, 0);
    c.globalCompositeOperation = 'multiply';
    c.fillStyle = color;
    c.fillRect(0, 0, tile.width, tile.height);
    c.globalCompositeOperation = 'destination-in';
    c.drawImage(source, 0, 0);
    images.set(key, tile);
  }
  return images.get(key)!;
}
const painter: PaintPort = {
  image(name, x, y, w, h = w, tint = '#ffffff', angle = 0) {
    if (w <= 0 || h <= 0) return;
    const img = tinted(name, tint);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((-angle * Math.PI) / 180);
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    ctx.restore();
  },
  box(x, y, w, h, fill, r = 0, edge = '', stroke = 1) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
    ctx.fillStyle = fill;
    ctx.fill();
    if (edge) {
      ctx.strokeStyle = edge;
      ctx.lineWidth = stroke;
      ctx.stroke();
    }
  },
  text(label, x, y, size, color, max, bold, align, edge) {
    ctx.font = (bold ? '800 ' : '') + size + 'px "Microsoft YaHei", "PingFang SC",sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = align;
    ctx.fillStyle = color;
    if (edge) {
      ctx.lineJoin = 'round';
      ctx.strokeStyle = edge;
      ctx.lineWidth = size * 0.19;
      ctx.strokeText(label, x, y + 1, max);
    }
    ctx.fillText(label, x, y + 1, max);
  },
};
class Music {
  private ctx?: AudioContext;
  private buffers = new Map<string, AudioBuffer>();
  private loop?: AudioBufferSourceNode;
  private wanted = false;
  async load() {
    if (!window.AudioContext) return;
    this.ctx = new AudioContext();
    const context = this.ctx;
    await Promise.all(
      clips.map(async (name) => {
        const raw = await fetch('./art/' + name + (name === 'garden' ? '.mp3' : '.wav'));
        this.buffers.set(name, await context.decodeAudioData(await raw.arrayBuffer()));
      }),
    );
    this.music(this.wanted);
  }
  unlock() {
    if (this.ctx?.state === 'suspended') void this.ctx.resume();
  }
  play(name: string) {
    const c = this.ctx,
      b = this.buffers.get(name);
    if (!c || !b) return;
    const src = c.createBufferSource();
    src.buffer = b;
    src.loop = name === 'garden';
    if (src.loop) this.loop = src;
    src.connect(c.destination);
    src.start();
  }
  music(on: boolean) {
    this.wanted = on;
    if (on && !this.loop) this.play('garden');
    if (!on && this.loop) {
      this.loop.stop();
      this.loop = undefined;
    }
  }
}
async function start() {
  const audio = new Music(),
    store = new SaveStore(null);
  void audio.load().catch(() => {});
  const [save] = await Promise.all([store.open(), Promise.all(pictures.map(art))]);
  const game = new Game(save, store, {
    sound: (id) => audio.play(id),
    music: (on) => audio.music(on),
    buzz: navigator.vibrate ? () => navigator.vibrate(9) : undefined,
    ads: (globalThis as any).SmallGamesRewardAds,
    debug: window.SmallGamesDev?.isEnabled(),
    async readCode() {
      const dialog = document.querySelector<HTMLDialogElement>('#read-code')!,
        field = dialog.querySelector('input')!;
      field.value = '';
      dialog.returnValue = '';
      dialog.showModal();
      return new Promise<string>((resolve) => {
        dialog.onclose = () => resolve(dialog.returnValue === 'ok' ? field.value : '');
      });
    },
    async share(card) {
      const { url, status } = await shareChallenge({
        title: '来我的果园串门吧',
        text: '来看看我种的果树，试着摘一颗！',
        params: { visit: card },
      });
      if (status === 'copied') return '邀请链接已复制，可直接粘贴来串门';
      if (status === 'shared') return '已打开分享';
      if (status === 'cancelled') return '已取消分享';
      if (!url) return '这里无法生成邀请链接';
      const dialog = document.querySelector('dialog')!,
        field = dialog.querySelector('input')!;
      field.value = url;
      dialog.showModal();
      field.select();
      field.onclick = () => field.select();
      return '';
    },
  });
  const codes = new URLSearchParams(location.search).getAll('visit');
  if (codes.length) game.receive(codes.length === 1 ? codes[0] : 'invalid');
  let h = 780,
    previous = '',
    last = performance.now(),
    frame = 0;
  function layout() {
    const { clientWidth: w, clientHeight: height } = main;
    if (!w || !height) return;
    h = Math.min(900, Math.max(648, (390 * height) / w));
    const scale = Math.min(height / h, w / 390);
    stage.style.width = 390 * scale + 'px';
    stage.style.height = h * scale + 'px';
    const ratio = Math.max(1, Math.min(3, devicePixelRatio * scale));
    canvas.width = Math.round(390 * ratio);
    canvas.height = Math.round(h * ratio);
    ctx.setTransform(canvas.width / 390, 0, 0, canvas.height / h, 0, 0);
    game.cancel();
    previous = '';
    render(0, true);
  }
  function render(dt: number, force = false) {
    if (!game.draw(painter, h, dt, force)) return;
    const key = [
      game.page,
      game.playing,
      game.isNight,
      game.garden.tree,
      game.save.coins,
      game.save.picked,
      ...game.hits.map((a) => a.id + a.label),
    ].join(',');
    if (previous === key) return;
    previous = key;
    document.body.dataset.screen = game.page;
    document.body.dataset.picked = String(game.save.picked);
    document.body.dataset.coins = String(game.save.coins);
    document.body.classList.toggle('night', game.isNight);
    if (window.parent !== window)
      window.parent.postMessage(
        {
          type: 'small-games:display-state',
          gameId: 'my-orchard',
          screen: game.playing ? 'playing' : 'home',
        },
        location.origin,
      );
    const focus = document.activeElement?.id;
    nav.replaceChildren(
      ...game.hits.map((hit) => {
        const btn = document.createElement('button');
        btn.id = hit.id;
        btn.setAttribute('aria-label', hit.label);
        btn.style.cssText =
          'left:' +
          ((hit.x - hit.w / 2) / 390) * 100 +
          '%;top:' +
          ((hit.y - hit.h / 2) / h) * 100 +
          '%;width:' +
          (hit.w / 390) * 100 +
          '%;height:' +
          (hit.h / h) * 100 +
          '%';
        btn.onclick = (e) => {
          if (!e.detail && !('pointerType' in e && e.pointerType)) {
            audio.unlock();
            game.activate(btn.id);
            render(0, true);
          }
        };
        return btn;
      }),
    );
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  const point = (e: PointerEvent): [number, number, number] => {
    const r = stage.getBoundingClientRect();
    return [
      e.pointerId,
      ((e.clientX - r.left) * 390) / r.width,
      ((e.clientY - r.top) * h) / r.height,
    ];
  };
  nav.onpointerdown = (e) => {
    if (e.button) return;
    e.preventDefault();
    audio.unlock();
    nav.setPointerCapture(e.pointerId);
    game.down(...point(e));
  };
  nav.onpointermove = (e) => game.move(...point(e));
  nav.onpointerup = (e) => {
    game.up(...point(e));
    render(0, true);
  };
  nav.onpointercancel = nav.onlostpointercapture = (e) => game.cancel(e.pointerId);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !document.querySelector('dialog[open]')) game.back();
  });
  function animate(now: number) {
    render((now - last) / 1000);
    last = now;
    frame = requestAnimationFrame(animate);
  }
  window.addEventListener('blur', () => game.cancel());
  document.addEventListener('visibilitychange', () => game.visibility(document.hidden));
  window.addEventListener('pagehide', (e) => {
    if (!e.persisted) {
      game.dispose();
      cancelAnimationFrame(frame);
    }
  });
  window.SmallGamesDev?.registerActions([
    {
      id: 'orchard-trial',
      label: '切换试种（独立存档）',
      dismiss: true,
      run: () => game.trialMode(),
    },
  ]);
  window.SmallGamesDev?.registerSnapshot(() => ({
    page: game.page,
    tree: game.garden.tree,
    day: game.save.day,
    saveError: store.failed,
  }));
  new ResizeObserver(layout).observe(main);
  layout();
  loading.remove();
  frame = requestAnimationFrame(animate);
}
start().catch((error) => {
  console.error(error);
  loading.textContent = '果园暂时没打开。';
  const retry = document.createElement('button');
  retry.textContent = '重试';
  retry.onclick = () => location.reload();
  loading.append(retry);
});
