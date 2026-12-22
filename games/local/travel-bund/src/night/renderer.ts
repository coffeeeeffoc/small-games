import { fireworks } from './fireworks';
import { roofStrip, roofWidth } from './roofs';
import { Geometry, street, moving, type Lens, type P } from './street';
import { quadVertex, overlay, environment, sceneVertex, sceneFragment } from './optics';
// @ts-ignore Cross-platform pure rules also run on Node.
import { ferry, eye } from './trail.mjs';
export const assets: Record<string, string> = {
  sky: 'sky.jpg',
  traffic: 'traffic.png',
  east: 'east.jpg',
  north: 'north.jpg',
  south: 'south.jpg',
  customs: 'customs.jpg',
  peace: 'peace.jpg',
  ground: 'ground.jpg',
  trees: 'trees.png',
  boat: 'boat.png',
  figures: 'figures.png',
  salon: 'salon.jpg',
};
type GL = WebGLRenderingContext;
type Art = Record<string, TexImageSource>;
export function optics(cam: Lens, aspect: number) {
  const c = Math.cos(cam.yaw),
    s = Math.sin(cam.yaw),
    h = Math.cos(cam.pitch),
    v = Math.sin(cam.pitch);
  const sy = Math.max(0.455, 0.825 / aspect) / cam.zoom;
  return {
    span: [sy * aspect, sy],
    eye: [cam.x, eye, cam.z],
    forward: [c * h, v, s * h],
    right: [-s, 0, c],
    up: [-c * v, h, -s * v],
  };
}
export function project(cam: Lens, width: number, height: number, [x, y, z]: P) {
  const { forward, right, up, span } = optics(cam, width / height);
  const dot = (u: number[]) => u[0] * (x - cam.x) + u[1] * (y - eye) + u[2] * (z - cam.z);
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
export function createRenderer(gl: GL, art: Art) {
  const env = program(gl, quadVertex, environment),
    city = program(gl, sceneVertex, sceneFragment),
    hud = program(gl, quadVertex, overlay);
  const textures: Record<string, WebGLTexture> = {};
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
  for (const key of [...Object.keys(assets).filter((x) => x !== 'salon'), 'roofs', 'overlay']) {
    textures[key] = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, textures[key]);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (key === 'roofs')
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.LUMINANCE,
        roofWidth,
        5,
        0,
        gl.LUMINANCE,
        gl.UNSIGNED_BYTE,
        roofStrip(),
      );
    else if (art[key])
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, art[key]);
    if (key === 'ground') {
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    }
  }
  function mesh(data: number[]) {
    const b = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    return b;
  }
  const quad = mesh([-1, -1, 3, -1, -1, 3]);
  const scene = street(),
    fixed = mesh(scene.values),
    count = scene.values.length / 9;
  scene.values.length = 0;
  const mobile = mesh([]),
    dynamic = new Geometry(),
    shells = new Geometry();
  let scratch = new Float32Array(0);
  const begin = (p: ReturnType<typeof program>, keys: string[]) => {
    gl.useProgram(p.result);
    gl.uniform1f(p.loc('rotateScreen'), gl.drawingBufferHeight > gl.drawingBufferWidth ? 1 : 0);
    keys.forEach((key, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, textures[key]);
      gl.uniform1i(p.loc(key), i);
    });
  };
  function attr(p: WebGLProgram, name: string, size: number, stride = 0, offset = 0) {
    const i = gl.getAttribLocation(p, name);
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, size, gl.FLOAT, false, stride * 4, offset * 4);
  }
  const paint = (p: ReturnType<typeof program>) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    attr(p.result, 'pos', 2);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  function streetPass(buffer: WebGLBuffer, n: number) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    attr(city.result, 'pos', 3, 9);
    attr(city.result, 'tint', 3, 9, 3);
    attr(city.result, 'coord', 2, 9, 6);
    attr(city.result, 'material', 1, 9, 8);
    gl.drawArrays(gl.TRIANGLES, 0, n);
    for (const name of ['pos', 'tint', 'coord', 'material'])
      gl.disableVertexAttribArray(gl.getAttribLocation(city.result, name));
  }
  function stream(g: Geometry) {
    const n = g.values.length;
    if (scratch.length < n) scratch = new Float32Array(n + 4096);
    scratch.set(g.values);
    gl.bindBuffer(gl.ARRAY_BUFFER, mobile);
    gl.bufferData(gl.ARRAY_BUFFER, scratch.subarray(0, n), gl.DYNAMIC_DRAW);
    streetPass(mobile, n / 9);
  }
  const off = [0, 0, 0];
  return {
    triangles: count / 3,
    draws: 0,
    scene(cam: Lens, time: number, film = 0, show = 0) {
      const w = gl.drawingBufferWidth,
        h = gl.drawingBufferHeight;
      const uniforms = optics(cam, w < h ? h / w : w / h);
      function camera(p: ReturnType<typeof program>) {
        for (const [key, v] of Object.entries(uniforms)) {
          if (key === 'span') gl.uniform2fv(p.loc(key), v);
          else gl.uniform3fv(p.loc(key), v);
        }
      }
      gl.viewport(0, 0, w, h);
      gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      begin(env, ['east', 'north', 'south', 'customs', 'peace', 'ground', 'sky', 'roofs']);
      camera(env);
      const active = show > 0 && time < 14.2;
      const [burst, glow] = active ? fireworks(shells, time, show === 2) : [off, off];
      gl.uniform3fv(env.loc('burst'), burst);
      gl.uniform3fv(env.loc('lightColor'), glow);
      gl.uniform1f(env.loc('clock'), time);
      gl.uniform1f(env.loc('film'), film);
      gl.uniform3fv(env.loc('ship'), ferry(time));
      paint(env);
      gl.enable(gl.BLEND);
      begin(city, ['figures', 'boat', 'trees', 'ground', 'traffic']);
      camera(city);
      if (active) {
        gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ZERO, gl.ONE);
        stream(shells);
      }
      gl.enable(gl.DEPTH_TEST);
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      streetPass(fixed, count);
      moving(dynamic, cam, time, uniforms.span);
      stream(dynamic);
      this.triangles =
        (count + (dynamic.values.length + (active ? shells.values.length : 0)) / 9) / 3;
      this.draws = active ? 4 : 3;
    },
    overlay(canvas: TexImageSource, dirty: boolean) {
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      begin(hud, ['overlay']);
      if (dirty) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
      paint(hud);
      this.draws++;
    },
    take(canvas: HTMLCanvasElement) {
      const w = gl.drawingBufferWidth,
        h = gl.drawingBufferHeight;
      canvas.width = Math.max(w, h);
      canvas.height = Math.min(w, h);
      const ctx = canvas.getContext('2d')!;
      const data = ctx.createImageData(canvas.width, canvas.height),
        raw = new Uint8Array(w * h * 4);
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, raw);
      if (w < h) {
        const from = new Uint32Array(raw.buffer),
          to = new Uint32Array(data.data.buffer);
        for (let x = 0; x < h; x++)
          for (let y = 0; y < w; y++) to[y * h + x] = from[(h - 1 - x) * w + w - 1 - y];
      } else
        for (let y = 0; y < h; y++)
          data.data.set(raw.subarray(y * w * 4, (y + 1) * w * 4), (h - 1 - y) * w * 4);
      ctx.putImageData(data, 0, 0);
      return canvas;
    },
    dispose() {
      for (const t of Object.values(textures)) gl.deleteTexture(t);
      for (const b of [quad, fixed, mobile]) gl.deleteBuffer(b);
      for (const p of [env, city, hud]) gl.deleteProgram(p.result);
    },
  };
}
