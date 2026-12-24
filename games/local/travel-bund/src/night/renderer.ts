import { fireworks } from './fireworks';
import { quays } from './quays.ts';
import { architecture } from './facades.ts';
import { moving, Traffic } from './life.ts';
import { trafficSheet } from './vehicles.ts';
import { Geometry, type EventLayer, type Lens, type P } from './street';
import { quadVertex, overlay, environment, sceneVertex, sceneFragment, windows } from './optics';
import { height as elevation, eye } from './trail.mjs';
export const assets: Record<string, string> = {
  sky: 'sky.jpg',
  traffic: 'traffic.png',
  motors: 'motors.jpg',
  east: 'east.jpg',
  north: 'north.jpg',
  customs: 'customs.jpg',
  peace: 'peace.jpg',
  ground: 'ground.jpg',
  trees: 'trees.png',
  boat: 'boat.png',
  walkers: 'walkers.jpg',
  portraits: 'portraits.jpg',
  visitors: 'visitors.jpg',
  arcade: 'arcade.jpg',
  heritage: 'heritage.jpg',
  salon: 'salon.jpg',
  postcards: 'postcards.jpg',
};
type GL = WebGLRenderingContext;
type Art = Record<string, TexImageSource>;
export function optics(cam: Lens, aspect: number) {
  const c = Math.cos(cam.yaw),
    s = Math.sin(cam.yaw),
    h = Math.cos(cam.pitch),
    v = Math.sin(cam.pitch);
  const sy = Math.max(0.476, 0.847 / aspect) / cam.zoom;
  return {
    span: [sy * aspect, sy],
    eye: [cam.x, elevation(cam) + eye + (cam.lift || 0), cam.z],
    forward: [c * h, v, s * h],
    right: [-s, 0, c],
    up: [-c * v, h, -s * v],
  };
}
export function project(cam: Lens, width: number, height: number, [x, y, z]: P) {
  const { forward, right, up, span } = optics(cam, width / height);
  const dot = (u: number[]) =>
    u[0] * (x - cam.x) + u[1] * (y - elevation(cam) - eye - (cam.lift || 0)) + u[2] * (z - cam.z);
  const d = dot(forward);
  return {
    x: width * 0.5 * (1 + dot(right) / (d * span[0])),
    y: height * 0.5 * (1 - dot(up) / (d * span[1])),
    d,
  };
}
function program(gl: GL, vertex: string, fragment: string) {
  const result = gl.createProgram()!;
  for (const [kind, src] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const s = gl.createShader(kind)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
      throw Error('镜头初始化失败 ' + gl.getShaderInfoLog(s));
    gl.attachShader(result, s);
    gl.deleteShader(s);
  }
  gl.linkProgram(result);
  if (!gl.getProgramParameter(result, gl.LINK_STATUS))
    throw Error('场景初始化失败 ' + gl.getProgramInfoLog(result));
  const locs = new Map<string, WebGLUniformLocation | null>();
  const loc = (name: string) => {
    if (!locs.has(name)) locs.set(name, gl.getUniformLocation(result, name));
    return locs.get(name)!;
  };
  return { result, loc };
}
type Program = ReturnType<typeof program>;
export function createRenderer(gl: GL, art: Art) {
  const sky = program(gl, quadVertex, environment),
    block = program(gl, sceneVertex, windows),
    city = program(gl, sceneVertex, sceneFragment),
    hud = program(gl, quadVertex, overlay);
  const textures: Record<string, WebGLTexture> = {};
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
  for (const key of [
    ...Object.keys(assets).filter(
      (k) => k !== 'salon' && k !== 'postcards' && k !== 'visitors' && k !== 'motors',
    ),
    'signs',
    'overlay',
    'reflection',
  ]) {
    textures[key] = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, textures[key]);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    // Assemble both sheets directly on the GPU, without a canvas-sized
    // decoded copy or a ninth sampler on WebGL 1 / WeChat.
    if (key === 'portraits') {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1792, 1536, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, art.portraits);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 1024, 0, gl.RGBA, gl.UNSIGNED_BYTE, art.visitors);
    } else if (key === 'traffic') {
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        trafficSheet.width,
        trafficSheet.height,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        null,
      );
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, art.traffic);
      gl.texSubImage2D(
        gl.TEXTURE_2D,
        0,
        0,
        trafficSheet.top,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        art.motors,
      );
    } else if (art[key])
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, art[key]);
    else if (key === 'signs')
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        1,
        1,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        new Uint8Array([255, 255, 255, 255]),
      );
    if (key === 'ground') {
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    }
  }
  // Only the river needs a reflection buffer. The eighth city sampler is
  // available for the portrait atlas without another draw or texture fetch.
  const mw = 512,
    mh = 256,
    fb = gl.createFramebuffer(),
    depth = gl.createRenderbuffer();
  gl.bindTexture(gl.TEXTURE_2D, textures.reflection);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, mw, mh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.COLOR_ATTACHMENT0,
    gl.TEXTURE_2D,
    textures.reflection,
    0,
  );
  gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
  gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, mw, mh);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
    throw Error('无法初始化水面反射');
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.bindRenderbuffer(gl.RENDERBUFFER, null);
  function mesh(data: Float32Array<ArrayBuffer>) {
    const b = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return { b, n: data.length / 9 };
  }
  const quad = mesh(new Float32Array([-1, -1, 3, -1, -1, 3])),
    far = mesh(architecture().values),
    fixed = mesh(quays().values),
    mobile = mesh(new Float32Array(0));
  const flow = new Traffic(),
    dynamic = new Geometry(),
    decals = new Geometry(),
    shells = new Geometry();
  let draws = 0,
    triangles = 0;
  const begin = (p: Program, keys: string[], rotate = false) => {
    gl.useProgram(p.result);
    gl.uniform1f(p.loc('rotateScreen'), rotate ? 1 : 0);
    keys.forEach((key, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, textures[key]);
      gl.uniform1i(p.loc(key), i);
    });
  };
  function attr(p: Program, name: string, size: number, stride = 0, offset = 0) {
    const i = gl.getAttribLocation(p.result, name);
    if (i < 0) return;
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, size, gl.FLOAT, false, stride * 4, offset * 4);
  }
  function paint(p: Program) {
    gl.bindBuffer(gl.ARRAY_BUFFER, quad.b);
    attr(p, 'pos', 2);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disableVertexAttribArray(gl.getAttribLocation(p.result, 'pos'));
    draws++;
  }
  function draw(p: Program, model: ReturnType<typeof mesh>) {
    gl.bindBuffer(gl.ARRAY_BUFFER, model.b);
    attr(p, 'pos', 3, 9);
    attr(p, 'tint', 3, 9, 3);
    attr(p, 'coord', 2, 9, 6);
    attr(p, 'material', 1, 9, 8);
    gl.drawArrays(gl.TRIANGLES, 0, model.n);
    for (const name of ['pos', 'tint', 'coord', 'material']) {
      const i = gl.getAttribLocation(p.result, name);
      if (i >= 0) gl.disableVertexAttribArray(i);
    }
    draws++;
    triangles += model.n / 3;
  }
  function stream(g: Geometry) {
    const data = g.values;
    if (!data.length) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, mobile.b);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
    mobile.n = data.length / 9;
    draw(city, mobile);
  }
  const off = [0, 0, 0];
  let previous: number[] = [];
  return {
    triangles: 0,
    draws: 0,
    scene(cam: Lens, time: number, film = 0, show = 0, layer: EventLayer = {}) {
      const w = gl.drawingBufferWidth,
        h = gl.drawingBufferHeight;
      const view = optics(cam, w < h ? h / w : w / h);
      draws = 0;
      triangles = 0;
      const active = show > 0 && time < 14.2;
      const [burst, glow] = active ? fireworks(shells, time, show === 2) : [off, off];
      const camera = (p: Program, mirror: boolean) => {
        for (const [name, v] of Object.entries(view)) {
          if (name === 'span') gl.uniform2fv(p.loc(name), v);
          else if (mirror) gl.uniform3f(p.loc(name), v[0], -v[1] - (name === 'eye' ? 5 : 0), v[2]);
          else gl.uniform3fv(p.loc(name), v);
        }
        gl.uniform1f(p.loc('clock'), time);
        gl.uniform1f(p.loc('film'), film);
      };
      function skyline(mirror: boolean) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, mirror ? fb : null);
        gl.viewport(0, 0, mirror ? mw : w, mirror ? mh : h);
        gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);
        gl.disable(gl.DEPTH_TEST);
        gl.disable(gl.BLEND);
        const rotated = !mirror && w < h;
        begin(sky, ['sky', 'reflection'], rotated);
        if (mirror) gl.bindTexture(gl.TEXTURE_2D, textures.ground);
        camera(sky, mirror);
        gl.uniform1f(sky.loc('mirror'), mirror ? 1 : 0);
        gl.uniform3fv(sky.loc('burst'), burst);
        gl.uniform3fv(sky.loc('lightColor'), glow);
        paint(sky);
        gl.enable(gl.DEPTH_TEST);
        begin(
          block,
          ['east', 'peace', 'customs', 'north', 'ground', 'arcade', 'heritage'],
          rotated,
        );
        camera(block, mirror);
        draw(block, far);
      }
      const pose = [cam.x, cam.z, cam.yaw, cam.pitch, cam.zoom, cam.lift || 0, film, w, h];
      if (active || pose.some((v, i) => v !== previous[i])) {
        skyline(true);
        previous = pose;
      }
      skyline(false);
      begin(
        city,
        ['walkers', 'boat', 'trees', 'ground', 'traffic', 'portraits', 'signs', 'arcade'],
        w < h,
      );
      camera(city, false);
      gl.enable(gl.BLEND);
      if (active) {
        gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ZERO, gl.ONE);
        stream(shells);
      }
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      draw(city, fixed);
      moving(dynamic, cam, time, view.span, layer, flow, decals);
      // Contact shadows and lamp pools may overlap. Their transparent
      // fringes must not occlude later decals, soles or the hems of coats.
      gl.depthMask(false);
      stream(decals);
      gl.depthMask(true);
      stream(dynamic);
      this.draws = draws;
      this.triangles = triangles;
    },
    overlay(canvas: TexImageSource, dirty: boolean) {
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      begin(hud, ['overlay'], gl.drawingBufferWidth < gl.drawingBufferHeight);
      if (dirty) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
      paint(hud);
      this.draws++;
    },
    dispose() {
      for (const t of Object.values(textures)) gl.deleteTexture(t);
      for (const m of [quad, far, fixed, mobile]) gl.deleteBuffer(m.b);
      for (const p of [sky, city, block, hud]) gl.deleteProgram(p.result);
      gl.deleteFramebuffer(fb);
      gl.deleteRenderbuffer(depth);
    },
  };
}
