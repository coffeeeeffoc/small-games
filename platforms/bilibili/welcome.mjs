/* global console */
import { attachBilibiliEntry } from './native-entry.mjs';

// Draw a single texture on the *same* WebGL canvas the engine will use.
// A visible canvas cannot switch between Canvas2D and WebGL after getContext().
function presenter(gl, sheet) {
  const program = gl.createProgram();
  const shaders = [];
  function shader(type, source) {
    const part = gl.createShader(type);
    gl.shaderSource(part, source);
    gl.compileShader(part);
    if (!gl.getShaderParameter(part, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(part));
    gl.attachShader(program, part);
    shaders.push(part);
  }
  shader(
    gl.VERTEX_SHADER,
    'attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x,-p.y)*.5+.5;gl_Position=vec4(p,0.,1.);}',
  );
  shader(
    gl.FRAGMENT_SHADER,
    'precision mediump float;uniform sampler2D page;varying vec2 uv;void main(){gl_FragColor=texture2D(page,uv);}',
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  const buffer = gl.createBuffer(),
    texture = gl.createTexture(),
    pos = gl.getAttribLocation(program, 'p');
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return {
    draw() {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.useProgram(program);
      gl.enableVertexAttribArray(pos);
      gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    dispose() {
      gl.disableVertexAttribArray(pos);
      gl.bindBuffer(gl.ARRAY_BUFFER, null);
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.useProgram(null);
      gl.deleteBuffer(buffer);
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
      for (const part of shaders) gl.deleteShader(part);
    },
  };
}

export function welcome(
  sdk,
  { gameId, title, icon, color, accent, engine, webgl2, preload = [] },
  start,
) {
  const entry = attachBilibiliEntry(sdk, { gameId, gameCenter: true });
  // Creator's webview adapter finds the DOM canvas without consuming the first
  // bl.createCanvas() call. Reserve that call for the screen, not the 2D sheet.
  const browser = globalThis.window;
  const creatorScreen = engine === 'creator' && (browser?.canvas || globalThis.canvas);
  const primary =
    (!creatorScreen || browser?.__isWebviewMain || browser?.isWebviewSubContext) &&
    sdk.createCanvas();
  const screen = creatorScreen || primary;
  const initial = [screen.width, screen.height];
  let visible = true,
    started = false,
    press = null,
    view = null,
    sheet,
    ctx,
    badge,
    regions = [];
  let state = entry.getSnapshot(),
    loading = false,
    ready = false,
    notice = '';
  const point = (t) => [t.clientX ?? t.x, t.clientY ?? t.y];
  function hit(t) {
    if (!t || !visible || started || loading) return null;
    const [x, y] = point(t);
    return (
      regions.find((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h)?.id ?? null
    );
  }
  const down = (e) => {
    const t = e.changedTouches?.[0] || e.touches?.[0];
    press = t && (e.touches?.length ?? 1) <= 1 ? { id: hit(t), finger: t.identifier } : null;
    draw();
  };
  const cancel = () => {
    press = null;
    draw();
  };
  const move = (e) => {
    if (press && hit(e.changedTouches?.[0] || e.touches?.[0]) !== press.id) cancel();
  };
  const hide = () => {
    visible = false;
    press = null;
  };
  const show = () => {
    visible = true;
    if (ready) launch();
    else draw();
  };
  const up = (e) => {
    const t = e.changedTouches?.[0],
      p = press;
    press = null;
    if (!t || !p || p.finger !== t.identifier || p.id === null || hit(t) !== p.id) return draw();
    if (p.id === 0) return play();
    const action = entry.menuActions[p.id - 1];
    if (action) action.run();
    draw();
  };
  const listeners = {
    TouchStart: down,
    TouchMove: move,
    TouchCancel: cancel,
    TouchEnd: up,
    Show: show,
    Hide: hide,
    WindowResize: cancel,
  };
  async function play() {
    if (started || loading) return;
    loading = true;
    notice = '';
    try {
      for (const name of preload) {
        draw();
        await new Promise((success, fail) => sdk.loadSubpackage({ name, success, fail }));
      }
    } catch {
      notice = '资源加载失败，点进入游戏重试';
      loading = false;
      draw();
      return;
    }
    ready = true;
    launch();
  }
  function launch() {
    // An engine mounted after onHide would miss that event and keep running.
    if (started || !visible) return;
    started = true;
    for (const [key, fn] of Object.entries(listeners)) sdk['off' + key]?.(fn);
    if (badge) badge.onload = null;
    view?.dispose();
    if (creatorScreen) {
      screen.width = initial[0];
      screen.height = initial[1];
    }
    if (sheet && sheet !== screen) sheet.width = sheet.height = 1;
    if (ctx && sheet === screen) ctx.setTransform(1, 0, 0, 1, 0, 0);
    sheet = ctx = badge = view = null;
    start(screen);
  }
  function draw() {
    if (!visible || started || !ctx) return;
    const info = sdk.getSystemInfoSync(),
      w = info.windowWidth || info.screenWidth,
      h = info.windowHeight || info.screenHeight;
    const dpr = Math.min(2, info.pixelRatio || 1);
    const safe = info.safeArea || {};
    const left = Math.max(14, safe.left || 0),
      right = Math.min(w - 14, safe.right || w);
    let top = Math.max(10, safe.top || 0);
    const bottom = Math.min(h - 10, safe.bottom || h);
    try {
      const m = sdk.getMenuButtonBoundingClientRect?.();
      if (m?.bottom > 0 && m.bottom < h * 0.35) top = Math.max(top, m.bottom + 5);
    } catch {
      // Clients without a capsule API still expose the screen's safe area.
    }
    if (sheet.width !== Math.round(w * dpr) || sheet.height !== Math.round(h * dpr)) {
      sheet.width = Math.round(w * dpr);
      sheet.height = Math.round(h * dpr);
      if (sheet !== screen) {
        screen.width = sheet.width;
        screen.height = sheet.height;
      }
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const wide = right - left > 530 && w > h;
    const cx = (left + right) / 2,
      cy = (top + bottom) / 2,
      W = right - left,
      H = bottom - top;
    const gx = wide ? left + W * 0.245 : cx,
      bx = wide ? right - W * 0.25 : cx;
    const bw = Math.min(wide ? W * 0.47 : W, 344);
    const gradient = ctx.createLinearGradient(0, 0, w, h);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, '#091622');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
    const badgeSize = Math.max(
      48,
      Math.min(wide ? H * 0.5 : H * 0.24, wide ? W * 0.27 : W * 0.44, 176),
    );
    const gap = wide ? 0 : Math.min(44, H * 0.055);
    const bh = Math.max(44, Math.min(56, (H - (wide ? 70 : badgeSize + 118 + gap)) / 3));
    const group = bh * 3 + 22 + 54;
    const y = wide ? cy - group / 2 : cy + (badgeSize + 52 + gap - group) / 2;
    const gy = wide ? cy - 22 : y - 44 - gap - badgeSize / 2;
    function round(x, y, width, height, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + width, y, x + width, y + height, r);
      ctx.arcTo(x + width, y + height, x, y + height, r);
      ctx.arcTo(x, y + height, x, y, r);
      ctx.arcTo(x, y, x + width, y, r);
      ctx.closePath();
    }
    function label(text, x, y, size, fill, max, bold = true) {
      ctx.font = (bold ? 'bold ' : '') + size + 'px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = fill;
      ctx.fillText(text, x, y, max);
    }
    ctx.save();
    const halo = ctx.createRadialGradient(gx, gy, 0, gx, gy, badgeSize * 1.6);
    halo.addColorStop(0, accent + '55');
    halo.addColorStop(1, accent + '00');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, w, h);
    round(gx - badgeSize / 2, gy - badgeSize / 2, badgeSize, badgeSize, badgeSize * 0.22);
    ctx.clip();
    ctx.fillStyle = color;
    ctx.fill();
    if (badge) ctx.drawImage(badge, gx - badgeSize / 2, gy - badgeSize / 2, badgeSize, badgeSize);
    ctx.restore();
    label(title, gx, gy + badgeSize / 2 + 27, Math.min(29, W / 11), '#ffffff', wide ? W * 0.45 : W);
    regions = [];
    const names = [loading ? '正在准备资源…' : '进入游戏', '小游戏中心礼包', '添加到桌面'];
    for (const [id, name] of names.entries()) {
      const x = bx - bw / 2,
        yy = y + id * (bh + 11);
      regions.push({ id, x, y: yy, w: bw, h: bh });
      round(x, yy + (press?.id === id ? 2 : 0), bw, bh, bh * 0.37);
      ctx.fillStyle = id === 0 ? accent : '#ffffff18';
      ctx.fill();
      ctx.strokeStyle = press?.id === id ? '#ffffff' : '#ffffff36';
      ctx.lineWidth = 1;
      ctx.stroke();
      label(
        name,
        bx,
        yy + bh / 2 + (press?.id === id ? 2 : 0),
        id === 0 ? 20 : 16,
        id === 0 ? '#10202b' : '#ffffff',
        bw - 20,
      );
    }
    label('每日收藏签  ' + state.count, bx, y + group - 33, 14, accent, bw);
    label(
      notice || state.message || '从小游戏中心「最近在玩」或桌面进入，每天各得一签',
      bx,
      y + group - 10,
      12,
      '#e2eff5',
      bw,
      false,
    );
    view?.draw();
  }
  entry.subscribe((next) => {
    if (started && state.count !== next.count)
      sdk.showToast?.({ title: next.message, icon: 'none' });
    state = next;
    draw();
  });
  try {
    sheet = engine === 'canvas' ? screen : sdk.createCanvas();
    if (engine !== 'canvas') {
      const options = {
        alpha: false,
        antialias: true,
        depth: true,
        stencil: true,
        premultipliedAlpha: false,
      };
      const gl =
        (webgl2 && screen.getContext('webgl2', options)) || screen.getContext('webgl', options);
      if (!gl || sheet === screen) throw Error('Separate WebGL screen unavailable');
      ctx = sheet.getContext('2d');
      view = presenter(gl, webgl2 && browser?.__isWebviewMain && ctx.canvas ? ctx.canvas : sheet);
    }
    ctx ??= sheet.getContext('2d');
    for (const [key, fn] of Object.entries(listeners)) sdk['on' + key]?.(fn);
    draw();
    const img = sdk.createImage();
    img.onload = () => {
      if (!started) {
        badge = img;
        draw();
      }
    };
    img.src = icon;
  } catch (error) {
    console.warn('Bilibili welcome', error.message);
    play();
  }
}
