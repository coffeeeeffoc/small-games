import { reflection, reflectable, targetSize } from './creator/Water';
import { Lens, Target } from './Lens';
import { WebFrame } from './WebFrame';
import { Frame, Geometry, Texture, viewMatrix } from './creator/Geometry';

type Buffers = { vertex: WebGLBuffer[]; index: WebGLBuffer; revision: number; seen: number };
type GL = WebGLRenderingContext;

// Compile the same two programs as Creator. Only replace the engine bindings
// and WebGL 1 qualifiers, keeping the actual lighting code in one asset.
function source(effect: string, vertex: boolean) {
  const prefix = 'CCProgram orchard-' + (vertex ? 'vs' : 'fs') + ' %{';
  const part = effect.split(prefix)[1].split('}%')[0];
  return (
    part
      .replace(
        /#include <builtin\/uniforms\/cc-global>/,
        'uniform mat4 cc_matViewProj; uniform vec4 cc_cameraPos;',
      )
      .replace(/#include <builtin\/uniforms\/cc-local>/, 'uniform mat4 cc_matWorld;')
      .replace(
        'uniform Garden { vec4 climate; vec4 viewportShift; vec4 atmosphere; vec4 lantern0; vec4 lantern1; vec4 lantern2; };',
        'uniform vec4 climate; uniform vec4 viewportShift; uniform vec4 atmosphere; uniform vec4 lantern0; uniform vec4 lantern1; uniform vec4 lantern2;',
      )
      .replace(/\bin (vec[234])/g, vertex ? 'attribute $1' : 'varying $1')
      .replace(/\bout (vec[234])/g, 'varying $1')
      .replace(/\btexture\(/g, 'texture2D(') +
    '\nvoid main(){' +
    (vertex ? 'gl_Position=vert();' : 'gl_FragColor=frag();') +
    '}'
  );
}
function program(gl: GL, effect: string) {
  const p = gl.createProgram()!;
  for (const vertex of [true, false]) {
    const shader = gl.createShader(vertex ? gl.VERTEX_SHADER : gl.FRAGMENT_SHADER)!;
    gl.shaderSource(shader, source(effect, vertex));
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(shader) || 'shader');
    gl.attachShader(p, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p) || 'program');
  return p;
}
/** A CPU rasterizer shares its frame budget with input, audio and compositing.
 * Limit the 3D framebuffer only, keeping the HUD and hit areas at full size. */
export function sceneScale(width: number, height: number, ratio: number, software: boolean) {
  const scale = Math.min(2.1, Math.max(1, ratio), 1340 / height, 1800 / width);
  return software ? Math.min(scale, Math.sqrt(128000 / (width * height))) : scale;
}

export class WebField {
  readonly software: boolean;
  private previous?: WebFrame;
  private cache = new Map<Geometry, Buffers>();
  private textures = new Map<Texture, WebGLTexture>();
  private tick = 0;
  private gl: GL;
  private lens!: Lens;
  private mirror?: Target;
  private p!: WebGLProgram;
  private attributes: number[] = [];
  private world!: WebGLUniformLocation;
  private model = new Float32Array(16);
  private constructor(
    private canvas: HTMLCanvasElement,
    private effect: string,
    private images: Map<Texture, HTMLImageElement>,
  ) {
    const gl = canvas.getContext('webgl', {
      alpha: false,
      depth: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    if (!gl) throw Error('此浏览器没有开启 WebGL，请开启硬件加速');
    this.gl = gl;
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = gl.getParameter(info?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER);
    this.software =
      /swiftshader|llvmpipe|softpipe|lavapipe|software rasterizer|microsoft basic render/i.test(
        renderer,
      );
    if (this.software) this.previous = new WebFrame();
    this.initialize();
    canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
    canvas.addEventListener('webglcontextrestored', () => this.initialize());
  }
  static async open(canvas: HTMLCanvasElement) {
    const images = new Map<Texture, HTMLImageElement>();
    const files = [
      'terrain',
      'plants',
      'sunrise',
      'starlight',
      'horizonA',
      'horizonB',
      'fur',
    ] as const;
    const [effect] = await Promise.all([
      fetch('./art/orchard.effect').then((r) => r.text()),
      ...files.map(async (key) => {
        const image = new Image();
        image.src = './art/' + key + (key === 'plants' ? '.png' : '.jpg');
        await image.decode();
        images.set(key, image);
      }),
    ]);
    return new WebField(canvas, effect, images);
  }
  invalidate() {
    this.previous?.reset();
  }
  private initialize() {
    const gl = this.gl;
    this.invalidate();
    this.textures.clear();
    this.cache.clear();
    this.mirror = undefined;
    this.lens = new Lens(gl);
    this.p = program(gl, this.effect);
    gl.useProgram(this.p);
    this.attributes = ['a_position', 'a_normal', 'a_color', 'a_texCoord'].map((n) =>
      gl.getAttribLocation(this.p, n),
    );
    for (const loc of this.attributes) gl.enableVertexAttribArray(loc);
    this.world = gl.getUniformLocation(this.p, 'cc_matWorld')!;
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
    const ext = !this.software && gl.getExtension('EXT_texture_filter_anisotropic');
    for (const [name, image] of this.images) {
      const t = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const power = (v: number) => !(v & (v - 1));
      if (power(image.width) && power(image.height)) {
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        if (ext)
          gl.texParameterf(
            gl.TEXTURE_2D,
            ext.TEXTURE_MAX_ANISOTROPY_EXT,
            Math.min(4, gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)),
          );
      } else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      this.textures.set(name, t);
    }
    gl.uniform1i(gl.getUniformLocation(this.p, 'albedo'), 0);
    for (const [i, n] of (['sunrise', 'starlight'] as const).entries()) {
      gl.uniform1i(gl.getUniformLocation(this.p, i ? 'nightClouds' : 'clouds'), i + 1);
      gl.activeTexture(gl.TEXTURE1 + i);
      gl.bindTexture(gl.TEXTURE_2D, this.textures.get(n)!);
    }
    gl.uniform1i(gl.getUniformLocation(this.p, 'waterMirror'), 3);
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, this.textures.get('sunrise')!);
    gl.activeTexture(gl.TEXTURE0);
  }
  private bind(g: Geometry) {
    const gl = this.gl;
    let entry = this.cache.get(g);
    if (!entry) {
      entry = {
        vertex: this.attributes.map(() => gl.createBuffer()!),
        index: gl.createBuffer()!,
        seen: this.tick,
        revision: -1,
      };
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, entry.index);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.indices16, gl.STATIC_DRAW);
      this.cache.set(g, entry);
    } else gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, entry.index);
    const size = [3, 3, 4, 2];
    const values = [g.positions, g.normals, g.colors, g.uvs];
    for (let i = 0; i < 4; i++) {
      gl.bindBuffer(gl.ARRAY_BUFFER, entry.vertex[i]);
      if (entry.revision < 0)
        gl.bufferData(gl.ARRAY_BUFFER, values[i], g.revision ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
      else if (
        (i < 2 && entry.revision !== g.revision) ||
        (i === 2 && entry.revision < (g.tintRevision ?? 0))
      )
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, values[i]);
      gl.vertexAttribPointer(this.attributes[i], size[i], gl.FLOAT, false, 0, 0);
    }
    entry.seen = this.tick;
    entry.revision = g.revision;
    gl.bindTexture(gl.TEXTURE_2D, this.textures.get(g.texture) ?? this.textures.get('terrain')!);
  }
  private pass(frame: Frame, mirror: boolean) {
    const gl = this.gl;
    const v = mirror ? reflection(frame.view) : frame.view;
    gl.clearColor(0.06, 0.085, 0.13, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(
      gl.getUniformLocation(this.p, 'cc_matViewProj'),
      false,
      viewMatrix(v, mirror ? 0.075 : undefined),
    );
    gl.uniform4f(gl.getUniformLocation(this.p, 'cc_cameraPos'), ...v.eye, 1);
    let last: Geometry | undefined;
    for (const shadow of [false, true]) {
      if (shadow && mirror) break;
      if (shadow) {
        gl.enable(gl.BLEND);
        gl.depthMask(false);
      }
      for (const m of frame.models) {
        if (mirror && !reflectable(m)) continue;
        const g = m.mesh;
        if (!g.indices16.length || shadow !== (g.texture === 'shadow')) continue;
        if (last !== g) {
          this.bind(g);
          last = g;
        }
        const c = Math.cos(m.yaw),
          s = Math.sin(m.yaw),
          [x, y, z] = m.scale;
        this.model.set([x * c, 0, -x * s, 0, 0, y, 0, 0, z * s, 0, z * c, 0, ...m.pos, 1]);
        gl.uniformMatrix4fv(this.world, false, this.model);
        gl.drawElements(gl.TRIANGLES, g.indices16.length, gl.UNSIGNED_SHORT, 0);
      }
    }
    gl.depthMask(true);
    gl.disable(gl.BLEND);
  }
  render(frame: Frame) {
    const gl = this.gl;
    if (gl.isContextLost()) return;
    if (this.previous?.repeat(frame, this.canvas.width, this.canvas.height)) return;
    this.tick++;
    gl.useProgram(this.p);
    gl.uniform4f(
      gl.getUniformLocation(this.p, 'atmosphere'),
      frame.weather ?? 0,
      frame.dogZ ?? 100,
      frame.land ?? 0,
      frame.hour ?? 12,
    );
    gl.uniform4f(
      gl.getUniformLocation(this.p, 'climate'),
      Number(frame.night),
      frame.wind,
      frame.lamp,
      frame.focus ?? 0,
    );
    for (let i = 0; i < 3; i++) {
      const [x, y, z, power] = frame.lights?.[i] ?? [0, 0, 0, 0];
      gl.uniform4f(gl.getUniformLocation(this.p, 'lantern' + i), x, y, z, power);
    }
    // The mirror pass uses a small, reusable colour/depth pair. Unbind
    // it from *every* sampler before issuing any draw into that target.
    const shift = gl.getUniformLocation(this.p, 'viewportShift');
    const { width, height } = this.canvas;
    let reflected = false;
    if (frame.reflectPond) {
      const size = targetSize(width, height, this.software);
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, this.textures.get('sunrise')!);
      gl.activeTexture(gl.TEXTURE0);
      this.mirror ??= new Target(gl);
      if (this.mirror.start(size.width, size.height)) {
        gl.bindTexture(gl.TEXTURE_2D, this.textures.get('terrain')!);
        gl.uniform4f(shift, 0, 0, 1, 1);
        gl.viewport(0, 0, size.width, size.height);
        this.pass(frame, true);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.activeTexture(gl.TEXTURE3);
        gl.bindTexture(gl.TEXTURE_2D, this.mirror.color);
        gl.activeTexture(gl.TEXTURE0);
        reflected = true;
      }
    }
    gl.uniform4f(shift, 0, 0, 1, Number(reflected));
    // Keep the CPU rasterizer on its single-sample colour buffer.
    const offscreen = (this.software || !!frame.focus) && this.lens.start(width, height);
    gl.viewport(0, 0, width, height);
    this.pass(frame, false);
    if (offscreen) this.lens.finish(frame.focus ?? 0, this.attributes);
    for (const [key, entry] of this.cache)
      if (this.tick - entry.seen > 4) {
        for (const q of entry.vertex) gl.deleteBuffer(q);
        gl.deleteBuffer(entry.index);
        this.cache.delete(key);
      }
  }
  dispose() {
    this.invalidate();
    for (const entry of this.cache.values())
      for (const b of [...entry.vertex, entry.index]) this.gl.deleteBuffer(b);
    for (const tex of this.textures.values()) this.gl.deleteTexture(tex);
    this.mirror?.dispose();
    this.lens.dispose();
    this.gl.deleteProgram(this.p);
    this.cache.clear();
    this.textures.clear();
  }
}
