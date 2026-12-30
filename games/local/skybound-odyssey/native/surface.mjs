import * as T from 'three';
import { createWorld } from '../src/world/world.mjs';

export const now = () => globalThis.performance?.now?.() ?? Date.now();
const blank = () => {};
export function viewportInfo(sdk) {
  const sys = sdk.getWindowInfo?.() ?? sdk.getSystemInfoSync();
  const w = sys.windowWidth || sys.screenWidth,
    h = sys.windowHeight || sys.screenHeight;
  const a = sys.safeArea;
  let menu;
  try {
    menu = sdk.getMenuButtonBoundingClientRect?.();
  } catch {}
  let safe = a
    ? {
        left: a.left,
        top: a.top,
        right: Math.max(0, w - a.right),
        bottom: Math.max(0, h - a.bottom),
      }
    : { top: 0, left: 0, right: 0, bottom: 0 };
  const rotated = h > w,
    width = rotated ? h : w,
    height = rotated ? w : h;
  if (rotated) safe = { top: safe.right, right: safe.bottom, bottom: safe.left, left: safe.top };
  if (menu?.width > 0 && menu.left > w * 0.58 && menu.bottom < h * 0.35) {
    if (rotated) safe.left = Math.max(safe.left, menu.bottom + 4);
    else if (w - menu.left + 4 <= width * 0.16)
      safe.right = Math.max(safe.right, w - menu.left + 4);
    else safe.top = Math.max(safe.top, menu.bottom + 3);
  }
  return { width, height, rotated, safe, dpr: sys.pixelRatio || 1 };
}

// Create exactly one foreground WebGL2 canvas. The journal and HUD are a
// transparent 2D texture; no DOM overlay or browser renderer is required.
export function surface(sdk, image, screen = sdk.createCanvas()) {
  const context = screen.getContext('webgl2', {
    alpha: false,
    depth: true,
    antialias: true,
    powerPreference: 'high-performance',
  });
  if (!context?.createVertexArray) throw Error('此设备需要支持 WebGL 2，建议更新客户端');
  const canvas = {
    get width() {
      return screen.width;
    },
    set width(v) {
      screen.width = v;
    },
    get height() {
      return screen.height;
    },
    set height(v) {
      screen.height = v;
    },
    addEventListener: screen.addEventListener?.bind(screen) ?? blank,
    removeEventListener: screen.removeEventListener?.bind(screen) ?? blank,
    getContext: screen.getContext.bind(screen),
    style: {},
  };
  const overlay = sdk.createCanvas();
  const ctx = overlay.getContext('2d');
  if (!ctx) throw Error('无法创建旅历画布');
  // The Bilibili webview wraps its canvas. WebGL2 requires the backing
  // HTMLCanvasElement when Three uploads it through texSubImage2D.
  const texture = new T.CanvasTexture(globalThis.window?.__isWebviewMain && ctx.canvas ? ctx.canvas : overlay);
  texture.generateMipmaps = false;
  texture.minFilter = T.LinearFilter;
  const plane = new T.PlaneGeometry(2, 2);
  const material = new T.ShaderMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      sheet: { value: texture },
      world: { value: null },
      rotate: { value: false },
      premix: { value: false },
    },
    vertexShader: `varying vec2 st;
      uniform bool rotate;
      void main(){
        st=rotate?vec2(1.-uv.y,uv.x):uv;
        gl_Position=vec4(position.xy,0.,1.);
      }`,
    fragmentShader: `varying vec2 st;
      uniform sampler2D sheet,world;
      uniform bool premix;
      void main(){
        vec4 ink=texture2D(sheet,st);
        gl_FragColor=premix?vec4(mix(texture2D(world,st).rgb,ink.rgb,ink.a),1.):ink;
      }`,
  });
  const layer = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
  const mesh = new T.Mesh(plane, material);
  mesh.frustumCulled = false;
  layer.add(mesh);
  let target, metrics;
  const host = {
    image,
    time: now,
    context,
    maxPixels: 1660000,
    render(renderer, scene, eye) {
      if (host.rotated) {
        target ??= new T.WebGLRenderTarget(screen.height, screen.width);
        target.setSize(screen.height, screen.width);
        renderer.setRenderTarget(target);
      }
      renderer.autoClear = true;
      renderer.render(scene, eye);
      if (host.rotated) renderer.setRenderTarget(null);
    },
  };
  const world = createWorld(canvas, host);
  const { renderer } = world;
  function resize() {
    const size = viewportInfo(sdk);
    const { dpr, width, height, rotated } = size;
    metrics = { ...size, scale: Math.min(dpr, 2, Math.sqrt(1600000 / (width * height))) };
    host.rotated = rotated;
    host.dpr = dpr;
    material.uniforms.rotate.value = rotated;
    overlay.width = Math.round(width * metrics.scale);
    overlay.height = Math.round(height * metrics.scale);
    world.resize(width, height);
  }
  function clear() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, overlay.width, overlay.height);
  }
  function present(play = false, update = true) {
    if (update) texture.needsUpdate = true;
    material.uniforms.world.value = target?.texture ?? null;
    material.uniforms.premix.value = play && host.rotated;
    renderer.autoClear = !play || host.rotated;
    renderer.render(layer, camera);
    renderer.autoClear = true;
  }
  function dispose() {
    target?.dispose();
    texture.dispose();
    material.dispose();
    plane.dispose();
    world.dispose();
  }
  resize();
  return {
    ctx,
    screen,
    clear,
    resize,
    present,
    world,
    dispose,
    get metrics() {
      return metrics;
    },
  };
}
