import * as T from 'three';
import { LENGTH, SCENES, sceneAt, smooth, clamp } from '../content.mjs';
import { Ink, rgb } from './ink.mjs';

// Background paintings are distant light and atmosphere only. The independent
// foreground silhouettes, models, weather and course all live in world space.
export function library(renderer, { image, time = () => performance.now(), onLoad } = {}) {
  const loader = image
      ? {
          async loadAsync(path) {
            const texture = new T.Texture(await image(path));
            texture.needsUpdate = true;
            return texture;
          },
        }
      : new T.TextureLoader(),
    entries = new Map(),
    failed = new Map();
  let dead = false;
  function fetch(name, brush = false) {
    if (entries.has(name)) return entries.get(name);
    const entry = { brush };
    entry.promise = loader
      .loadAsync('./art/' + (brush ? 'brushes' : 'vistas') + '/' + name + '.webp')
      .then((texture) => {
        if (dead || entries.get(name) !== entry) {
          texture.dispose();
          return;
        }
        texture.colorSpace = T.NoColorSpace;
        texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
        if (!brush) {
          texture.generateMipmaps = false;
          texture.minFilter = T.LinearFilter;
        }
        entry.map = texture;
        renderer.initTexture(texture);
        failed.delete(name);
        onLoad?.(name);
        return texture;
      })
      .catch((err) => {
        if (entries.get(name) === entry) {
          entries.delete(name);
          failed.set(name, time() + 3500);
        }
        throw err;
      });
    entries.set(name, entry);
    return entry;
  }
  const atlases = ['foliage', 'islands', 'port', 'silk', 'textures'];
  function ready(key, progress) {
    const parts = [...atlases.map((n) => fetch(n, true)), fetch(key)];
    if (!progress) return Promise.all(parts.map((part) => part.promise));
    let completed = 0;
    progress(0, parts.length);
    return Promise.all(
      parts.map((part) =>
        part.promise.then((texture) => {
          if (!dead && texture) progress(++completed, parts.length);
          return texture;
        }),
      ),
    );
  }
  return {
    ready,
    get: (name) => entries.get(name)?.map,
    request(name) {
      if (!dead && !entries.has(name) && time() >= (failed.get(name) ?? 0))
        void fetch(name).promise.catch(() => {});
    },
    // Keep one previous vista while blending and one bend of lookahead.
    keep(a, b, c) {
      if (!entries.has(b) || !entries.get(b).map) return;
      for (const [name, e] of entries) {
        if (e.brush || name === a || name === b || name === c) continue;
        e.map?.dispose();
        entries.delete(name);
      }
    },
    clear() {
      dead = true;
      for (const e of entries.values()) e.map?.dispose();
      entries.clear();
    },
  };
}

export function makeSky(scene, paint, library) {
  const {
    skyA: a,
    skyB: b,
    skyOffset: offset,
    skyRoll: roll,
    skyZoom: zoom,
    skyBlend: blend,
  } = paint.uniforms;
  const uniforms = { a, b, offset, roll, zoom, blend, aspect: { value: 2 } };
  const sky = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      depthWrite: false,
      depthTest: false,
      uniforms,
      vertexShader: `varying vec2 coord;
      void main(){coord=uv-.5;gl_Position=vec4(position.xy,1.,1.);}`,
      fragmentShader: `varying vec2 coord;
      uniform sampler2D a,b;
      uniform float blend,roll,aspect,zoom;
      uniform vec2 offset;
      void main(){
        vec2 uv=coord*vec2(aspect,1.);
        float s=sin(roll),c=cos(roll);
        uv=mat2(c,s,-s,c)*uv;
        uv=uv/vec2(2.,1.)*min(.82,1.66/aspect)*zoom+vec2(.5)+offset;
        vec3 sky=mix(texture2D(a,uv).rgb,texture2D(b,uv).rgb,blend);
        gl_FragColor=vec4(sky,1.);
      }`,
    }),
  );
  sky.frustumCulled = false;
  sky.renderOrder = -999;
  scene.add(sky);
  const atlasMaterials = {};
  for (const name of ['foliage', 'islands', 'port', 'silk']) {
    const gauze = name === 'silk';
    atlasMaterials[name] = paint.shader(
      `
      uniform sampler2D sheet;
      void main(){
        vec4 c=texture2D(sheet,tex);
        float fade=smoothstep(0.3,4.4,range)*(1.-smoothstep(131.,199.,range));
        float alpha=c.a*fade;
        ${gauze ? 'if(alpha<.018)discard;' : 'if(alpha<.38) discard;'}
        gl_FragColor=vec4(haze(c.rgb*ink), ${gauze ? 'alpha*.84' : '1.'});
      }`,
      { transparent: gauze, depthWrite: !gauze },
      { sheet: { value: null } },
    );
  }
  function update(run, aspect, yaw, pitch, roll, surge) {
    const d = run.d;
    const boundary = Math.min(Math.floor((d + 52) / LENGTH), Math.ceil(run.length / LENGTH) - 1);
    const toKey = sceneAt(run, boundary + 1);
    const key = sceneAt(run, boundary);
    const a = sceneAt(run, boundary - 1);
    const step = smooth(-52, 26, d - boundary * LENGTH);
    const { lightColor, shadowColor, mist, clock } = paint.uniforms;
    const first = SCENES[a],
      second = SCENES[key];
    clock.value = run.time;
    lightColor.value.copy(rgb(first.sun)).lerp(rgb(second.sun), step);
    shadowColor.value.copy(rgb(first.ambient)).lerp(rgb(second.ambient), step);
    mist.value.copy(rgb(first.fog)).lerp(rgb(second.fog), step);
    library.request(key);
    if (boundary * LENGTH + LENGTH < run.length) library.request(toKey);
    uniforms.a.value =
      library.get(a) ?? library.get(run.key) ?? library.get(key) ?? uniforms.a.value;
    uniforms.b.value = library.get(key) ?? uniforms.a.value;
    library.keep(a, key, toKey);
    uniforms.blend.value = step;
    uniforms.aspect.value = aspect;
    uniforms.roll.value = roll * 0.76;
    uniforms.offset.value.set(clamp(yaw * 0.102, -0.06, 0.06), clamp(-pitch * 0.14, -0.065, 0.063));
    uniforms.zoom.value = 0.965 + surge * 0.035;
  }
  function bind() {
    for (const [key, mat] of Object.entries(atlasMaterials))
      mat.uniforms.sheet.value = library.get(key);
  }
  return { update, bind, atlasMaterials, dispose: () => sky.material.dispose() };
}

// Each sheet has four painted cutouts. Group by sheet and by depth bucket, so
// flowers can use depth testing and cloud wisps can blend back to front.
export class Scenery {
  constructor(group, materials) {
    this.group = group;
    this.materials = materials;
    this.batches = new Map();
  }
  put(sheet, id, x, y, d, w, h, tilt = 0, flip = false, color = 0xffffff) {
    const key = sheet + '-' + Math.floor(d / 56);
    if (!this.batches.has(key)) this.batches.set(key, { a: new Ink(), sheet });
    const a = this.batches.get(key).a;
    const k = a.count;
    const u0 = (id % 2) * 0.5,
      v0 = id > 1 ? 0 : 0.5;
    const dx = Math.cos(tilt) * w,
      dz = Math.sin(tilt) * w;
    for (const [u, v] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ]) {
      a.point(
        x + (u - 0.5) * dx,
        y + (v - 0.5) * h,
        -d + (u - 0.5) * dz,
        color,
        u0 + 0.003 + (flip ? 1 - u : u) * 0.494,
        v0 + 0.004 + v * 0.492,
      );
    }
    a.quad(k, k + 1, k + 2, k + 3);
  }
  finish() {
    for (const { a, sheet } of this.batches.values()) a.attach(this.group, this.materials[sheet]);
    this.batches.clear();
  }
}
