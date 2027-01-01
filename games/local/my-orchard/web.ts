import { gain } from './creator/Soundscape';
import { journalEditor } from './WebDiary';
import type { Network } from './creator/Neighbors';
import { Game, pictures, clips, PaintPort } from './creator/Game';
import { frames } from './creator/Signs';
import { SaveStore } from './creator/SaveStore';
import { shareChallenge } from '../../../platforms/h5/publishing.js';
import { sceneScale, WebField } from './WebField';
import { fromQuery, shareFields } from './creator/Invite';
import { currentTree } from './creator/Orchard';
import { phase } from './creator/Crops';
import { animalFiles } from './creator/HerdRig';
declare const ORCHARD_API: string;
function connect(store: SaveStore): Network | undefined {
  const injected = (globalThis as any).__COMPETITION_CONFIG__;
  const apiUrl = injected
    ? injected.game === 'my-orchard' &&
      injected.platform === 'h5' &&
      injected.competitionEnabled === true
      ? injected.apiUrl
      : ''
    : typeof ORCHARD_API === 'string'
      ? ORCHARD_API
      : '';
  if (!apiUrl || !(globalThis as any).__createCompetitionIdentity) return;
  const config = { game: 'my-orchard', platform: 'h5', apiUrl };
  async function post(path: string, body: unknown, owner?: { token: string }) {
    const controller = typeof AbortController === 'function' ? new AbortController() : undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      return await Promise.race([
        (async () => {
          const response = await fetch(apiUrl + path, {
            credentials: 'omit',
            redirect: 'error',
            method: 'POST',
            body: JSON.stringify(body),
            signal: controller?.signal,
            headers: {
              'content-type': 'application/json',
              ...(owner ? { authorization: 'Bearer ' + owner.token } : {}),
            },
          });
          const result = await response.json();
          if (!response.ok)
            throw Object.assign(Error('Orchard request failed'), { code: result.error });
          return result;
        })(),
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => {
            controller?.abort();
            reject(Error('Orchard timeout'));
          }, 10000);
        }),
      ]);
    } finally {
      clearTimeout(timer);
    }
  }
  const identity = (globalThis as any).__createCompetitionIdentity({
    config,
    storage: store.identity(),
    request: post,
  });
  identity.saved();
  return async (input, expectedMe) => {
    const owner = await identity.current();
    if (expectedMe && owner.playerId !== expectedMe) throw Error('SESSION_CHANGED');
    try {
      const result = await post('/games/my-orchard', input, owner);
      identity.assertCurrent(owner);
      return result;
    } catch (error) {
      identity.invalidate(owner, error);
      throw error;
    }
  };
}
const main = document.querySelector('main')!,
  stage = document.querySelector('section')!,
  canvas = document.querySelector<HTMLCanvasElement>('#hud')!,
  field = document.querySelector<HTMLCanvasElement>('#garden')!,
  nav = document.querySelector('nav')!,
  loading = document.querySelector('aside')!,
  ctx = canvas.getContext('2d', { alpha: true })!;
// Some Android builds report detail=0 even for a real finger tap.
// Keyboard activation has neither a click count nor a pointer type.
function pointerClick(e: MouseEvent) {
  return !!(e.detail || ('pointerType' in e && e.pointerType));
}
function showDialog(dialog: HTMLDialogElement) {
  // A nav pointerup may place a dialog button directly under that finger.
  // Do not submit on the compatibility click from the opening tap.
  let startedInside = false;
  dialog.onpointerdown = () => {
    startedInside = true;
  };
  dialog.onclick = (e) => {
    if (!startedInside && pointerClick(e)) e.preventDefault();
  };
  dialog.showModal();
}
const images = new Map<string, HTMLImageElement>();
const cuts = new Map<string, [number, number, number, number]>();
frames((id, x, y, size) => cuts.set(id, [x, y, size, size]));
const tiles = new Map<string, HTMLCanvasElement>();
let tintedPixels = 0;
const maxTintedPixels = 1024 * 1024;
async function art(name: string) {
  const img = new Image();
  img.src = './art/' + name + (name.startsWith('breed') ? '.jpg' : '.png');
  await img.decode();
  images.set(name, img);
}
function tinted(name: string, color: string) {
  const source = images.get(name)!;
  if (color === '#ffffff') return source;
  const key = name + color;
  if (!tiles.has(key)) {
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
    const pixels = tile.width * tile.height;
    if (pixels > maxTintedPixels) return tile;
    while (tiles.size >= 32 || tintedPixels + pixels > maxTintedPixels) {
      const oldest = tiles.keys().next().value!;
      const stale = tiles.get(oldest)!;
      tintedPixels -= stale.width * stale.height;
      tiles.delete(oldest);
      stale.width = stale.height = 0;
    }
    tiles.set(key, tile);
    tintedPixels += pixels;
  }
  return tiles.get(key)!;
}
const painter: PaintPort = {
  image(name, x, y, w, h = w, tint = '#ffffff', angle = 0) {
    if (w <= 0 || h <= 0) return;
    const tile = cuts.get(name);
    const img = tile ? images.get('signs')! : tinted(name, tint);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((-angle * Math.PI) / 180);
    if (tile) ctx.drawImage(img, ...tile, -w / 2, -h / 2, w, h);
    else ctx.drawImage(img, -w / 2, -h / 2, w, h);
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
  private loops = new Map<string, AudioBufferSourceNode>();
  private pending = new Set<string>();
  private track = '';
  private ambience = '';
  private ended?: (name: string) => void;
  async load() {
    if (!window.AudioContext) return;
    this.ctx = new AudioContext();
    const context = this.ctx;
    await Promise.all(
      clips.map(async (name) => {
        const raw = await fetch('./art/' + name + '.wav');
        this.buffers.set(name, await context.decodeAudioData(await raw.arrayBuffer()));
      }),
    );
    this.update();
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
    src.connect(c.destination);
    src.start();
  }
  private update() {
    const c = this.ctx;
    if (!c) return;
    const list = [this.track, this.ambience].filter(Boolean);
    for (const [name, src] of this.loops)
      if (!list.includes(name)) {
        src.onended = null;
        src.stop();
        src.disconnect();
        this.loops.delete(name);
      }
    for (const name of list) {
      if (this.loops.has(name)) continue;
      const buffer = this.buffers.get(name);
      if (buffer) {
        const src = c.createBufferSource();
        src.buffer = buffer;
        const volume = c.createGain();
        volume.gain.value = gain(name);
        src.connect(volume);
        volume.connect(c.destination);
        src.onended = () => {
          if (this.loops.get(name) !== src) return;
          this.loops.delete(name);
          src.disconnect();
          volume.disconnect();
          this.ended?.(name);
        };
        this.loops.set(name, src);
        src.start();
      } else if (!this.pending.has(name)) {
        this.pending.add(name);
        void fetch('./art/' + name + '.mp3')
          .then((res) => res.arrayBuffer())
          .then((bytes) => c.decodeAudioData(bytes))
          .then((clip) => {
            this.buffers.set(name, clip);
            this.update();
          })
          .catch(() => {})
          .finally(() => this.pending.delete(name));
      }
    }
  }
  music(track: string, ambience: string, ended: (name: string) => void) {
    this.track = track;
    this.ambience = ambience;
    this.ended = ended;
    this.update();
  }
}
async function start() {
  const audio = new Music(),
    store = new SaveStore(null);
  void audio.load().catch(() => {});
  const [save, world, pets] = await Promise.all([
    store.open(),
    WebField.open(field),
    Promise.all(
      animalFiles.map(async (file) => {
        const raw = await fetch('./art/' + file + '.bin');
        if (!raw.ok) throw Error('伙伴加载失败');
        return raw.arrayBuffer();
      }),
    ),
    Promise.all(pictures.map(art)),
  ]);
  const game = new Game(save, store, {
    network: connect(store),
    pets,
    render: (frame) => world.render(frame),
    clear() {
      // A restored 2D context starts at identity, even without a resize.
      ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
      ctx.clearRect(0, 0, w, h);
    },
    sound: (id) => audio.play(id),
    music: (track, ambience, ended) => audio.music(track, ambience, ended),
    buzz: navigator.vibrate ? () => navigator.vibrate(9) : undefined,
    ads: (globalThis as any).SmallGamesRewardAds,
    debug: window.SmallGamesDev?.isEnabled(),
    overlay() {
      const toggle = document
        .querySelector('[data-game-dev-tools]')
        ?.shadowRoot?.querySelector('[data-toggle]');
      if (!toggle) return;
      const r = toggle.getBoundingClientRect(),
        stage = canvas.getBoundingClientRect();
      if (!r.width || !stage.height) return;
      const k = h / stage.height;
      return {
        left: (r.left - stage.left) * k,
        right: (r.right - stage.left) * k,
        top: (r.top - stage.top) * k,
        bottom: (r.bottom - stage.top) * k,
      };
    },
    editText: journalEditor(showDialog),
    async readCode() {
      const dialog = document.querySelector<HTMLDialogElement>('#read-code')!,
        field = dialog.querySelector('input')!;
      field.value = '';
      dialog.returnValue = '';
      showDialog(dialog);
      return new Promise<string>((resolve) => {
        dialog.onclose = () => resolve(dialog.returnValue === 'ok' ? field.value : '');
      });
    },
    async share(card) {
      const { url, status } = await shareChallenge({
        title: '来我的果园串门吧',
        text: '到园里看花果，和猫狗打个招呼吧！',
        params: shareFields(card),
      });
      if (status === 'copied') return '邀请链接已复制，可直接粘贴来串门';
      if (status === 'shared') return '已打开分享';
      if (status === 'cancelled') return '已取消分享';
      if (!url) return '这里无法生成邀请链接';
      const dialog = document.querySelector('dialog')!,
        field = dialog.querySelector('input')!;
      field.value = url;
      showDialog(dialog);
      field.select();
      field.onclick = () => field.select();
      return '';
    },
  });
  if (world.software) game.yard.grove.detailedNeighbours = 0;
  const params = new URLSearchParams(location.search);
  if (params.has('visit')) game.receive(fromQuery((key) => params.getAll(key)));
  let h = 780,
    w = 390,
    previous = '',
    last = performance.now(),
    frame = 0;
  const controls = new Map<string, HTMLButtonElement>();
  let size = '';
  function layout() {
    const { clientWidth: width, clientHeight: height } = main;
    if (!width || !height) return;
    const tap = (window as any).SmallGamesTapViewport;
    const next = [width, height, devicePixelRatio, tap?.top, JSON.stringify(tap?.menu)].join(',');
    if (next === size) return;
    size = next;
    h = Math.max(648, (height * 390) / width);
    w = (width * h) / height;
    const scale = height / h;
    stage.style.width = width + 'px';
    stage.style.height = height + 'px';
    if (tap) {
      const bounds = stage.getBoundingClientRect();
      game.tap = tap.project(w, h, scale, bounds.left, bounds.top);
    } else game.tap = undefined;
    const ratio = Math.max(1, Math.min(3, devicePixelRatio * scale));
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    const resolution = sceneScale(width, height, devicePixelRatio, world.software);
    field.width = Math.round(width * resolution);
    field.height = Math.round(height * resolution);
    // Assigning canvas dimensions clears its contents, even at the same size.
    world.invalidate();
    game.cancel();
    previous = '';
    render(0, true);
  }
  function render(dt: number, force = false) {
    if (!game.draw(painter, h, dt, force, w)) return;
    const c = game.camera;
    const data = document.body.dataset;
    const key = [
      game.page,
      game.playing,
      game.isNight,
      game.garden.tree,
      game.save.coins,
      game.save.picked,
      game.quiet,
    ].join(',');
    if (previous !== key) {
      previous = key;
      data.screen = game.page;
      data.scenery = String(game.quiet);
      data.picked = String(game.save.picked);
      data.coins = String(game.save.coins);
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
    }
    const garden = game.garden;
    const stage = String(phase(currentTree(garden), garden.now));
    const companion = game.yard.kennel.byId(c.watching)?.state ?? '';
    if (data.area !== c.area) data.area = c.area;
    if (data.phase !== stage) data.phase = stage;
    if (data.tree !== String(garden.tree)) data.tree = String(garden.tree);
    if (data.pet !== companion) data.pet = companion;
    if (data.turning !== String(c.turning)) data.turning = String(c.turning);
    if (data.save !== String(!store.failed)) data.save = String(!store.failed);
    if (data.mode !== c.mode) data.mode = c.mode;
    if (data.zoom !== c.zoom.toFixed(2)) data.zoom = c.zoom.toFixed(2);
    const live = new Set<string>();
    for (const hit of game.hits) {
      live.add(hit.id);
      let btn = controls.get(hit.id);
      if (!btn) {
        btn = document.createElement('button');
        btn.id = hit.id;
        btn.type = 'button';
        btn.onclick = (e) => {
          if (!pointerClick(e)) {
            audio.unlock();
            game.activate(hit.id);
            render(0, true);
          }
        };
        nav.append(btn);
        controls.set(hit.id, btn);
      }
      if (btn.getAttribute('aria-label') !== hit.label) btn.setAttribute('aria-label', hit.label);
      const bounds = [hit.x + game.pad - hit.w / 2, hit.y - hit.h / 2, hit.w, hit.h]
        .map(Math.round)
        .join('/');
      if (btn.dataset.box !== bounds) {
        btn.dataset.box = bounds;
        btn.style.cssText =
          'left:' +
          ((hit.x + game.pad - hit.w / 2) / w) * 100 +
          '%;top:' +
          ((hit.y - hit.h / 2) / h) * 100 +
          '%;width:' +
          (hit.w / w) * 100 +
          '%;height:' +
          (hit.h / h) * 100 +
          '%;z-index:' +
          (hit.role === 'ui' ? 4 : hit.role === 'fruit' ? 3 : hit.role === 'tree' ? 1 : 2);
      }
    }
    for (const [id, btn] of controls)
      if (!live.has(id)) {
        btn.remove();
        controls.delete(id);
      }
  }
  const point = (e: MouseEvent): [number, number] => {
    const r = stage.getBoundingClientRect();
    return [((e.clientX - r.left) * w) / r.width - game.pad, ((e.clientY - r.top) * h) / r.height];
  };
  nav.oncontextmenu = (e) => e.preventDefault();
  const captured = new Set<number>();
  nav.onpointerdown = (e) => {
    if (e.button !== 0 && e.button !== 2) return;
    e.preventDefault();
    audio.unlock();
    nav.setPointerCapture(e.pointerId);
    captured.add(e.pointerId);
    game.down(e.pointerId, ...point(e), e.button === 2 || e.shiftKey);
  };
  nav.onpointermove = (e) => game.move(e.pointerId, ...point(e));
  nav.onpointerup = (e) => {
    captured.delete(e.pointerId);
    game.up(e.pointerId, ...point(e));
    render(0, true);
  };
  // A normal pointerup already ended this gesture. Ignore its automatic
  // capture release, while preserving a real interruption of a single finger.
  nav.onpointercancel = nav.onlostpointercapture = (e) => {
    if (captured.delete(e.pointerId)) game.cancel(e.pointerId);
  };
  nav.addEventListener(
    'wheel',
    (e) => {
      if (game.input) {
        e.preventDefault();
        game.wheel(...point(e), e.deltaY * (e.deltaMode === 1 ? 16 : 1));
      }
    },
    { passive: false },
  );
  document.addEventListener('keydown', (e) => {
    if (document.querySelector('dialog[open]') || e.metaKey || e.altKey || e.ctrlKey) return;
    if (e.key === 'Escape') game.back();
    else if (/^Key[WASDQEMHIJKL]$|^Arrow|^Equal$|^Minus$|^Shift/.test(e.code)) {
      e.preventDefault();
      if (!e.repeat || e.code !== 'KeyH') game.key(e.code, true);
    }
  });
  document.addEventListener('keyup', (e) => game.key(e.code, false));
  let yieldFrame = false;
  function animate(now: number) {
    // Leave one presentation turn for the browser's input and compositor
    // threads on CPU renderers, including when a single frame is expensive.
    // The wheel animates on the HUD over a frozen world at display speed.
    if (!world.software || game.lottery.active || (now - last >= 80 && !yieldFrame)) {
      render((now - last) / 1000);
      last = now;
      yieldFrame = world.software;
    } else yieldFrame = false;
    frame = requestAnimationFrame(animate);
  }
  window.addEventListener('blur', () => {
    captured.clear();
    game.cancel();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) captured.clear();
    else world.invalidate();
    game.visibility(document.hidden);
  });
  window.addEventListener('pagehide', (e) => {
    if (!e.persisted) {
      game.dispose();
      world.dispose();
      cancelAnimationFrame(frame);
    }
  });
  window.SmallGamesDev?.registerActions([
    {
      id: 'orchard-coins',
      label: '添加试用金币',
      input: { label: '金币', min: 1, max: 99999, step: 1, value: 1000 },
      dismiss: true,
      run: (value) => game.addCoins(value),
    },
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
    mode: game.camera.mode,
    plots: game.save.plots.length,
    zoom: game.camera.zoom,
    saveError: store.failed,
  }));
  const repaint = () => render(0, true);
  canvas.addEventListener('contextrestored', repaint);
  field.addEventListener('webglcontextrestored', repaint);
  new ResizeObserver(layout).observe(main);
  // TapTap can update the menu after launch without changing the main element's size.
  window.addEventListener('resize', () => {
    if ((window as any).SmallGamesTapViewport) layout();
  });
  layout();
  loading.remove();
  frame = requestAnimationFrame(animate);
}
start().catch((error) => {
  console.error(error);
  loading.textContent = String(error).includes('WebGL')
    ? '请开启浏览器硬件加速。'
    : '果园暂时没打开。';
  const retry = document.createElement('button');
  retry.textContent = '重试';
  retry.onclick = () => location.reload();
  loading.append(retry);
});
