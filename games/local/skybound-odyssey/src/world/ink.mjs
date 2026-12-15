import * as T from 'three';
import { clamp, randomFor } from '../content.mjs';

export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const TAU = 2 * Math.PI;
export const hex = (n) => (typeof n === 'number' ? n : parseInt(n.replace('#', ''), 16));
export function rgb(color) {
  const n = hex(color);
  return V(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}
export function shade(color, s) {
  const v = hex(color);
  return (
    (clamp(((v >> 16) & 255) * s, 0, 255) << 16) |
    (clamp(((v >> 8) & 255) * s, 0, 255) << 8) |
    clamp((v & 255) * s, 0, 255)
  );
}
export function blend(a, b, t) {
  const c = rgb(a)
    .lerp(rgb(b), clamp(t, 0, 1))
    .multiplyScalar(255);
  return (c.x << 16) | (c.y << 8) | c.z;
}

const box = new T.BoxGeometry();
const ball = new T.SphereGeometry(1, 14, 10);
const cylinders = new Map();
const pebble = new T.IcosahedronGeometry(1, 0);
const orientation = V(0, 1, 0);
const vector = V(),
  normal = V(),
  matrix = new T.Matrix4(),
  q = new T.Quaternion();
const normalMatrix = new T.Matrix3();

// Accumulate a whole static group in a single indexed, vertex-painted mesh.
// Poses are separate groups only at moving joints.
export class Ink {
  positions = [];
  colors = [];
  indices = [];
  uvs = [];
  normals = [];
  get count() {
    return this.positions.length / 3;
  }
  point(x, y, z, color, u = 0, v = 0, nx = 0, ny = 1, nz = 0) {
    const c = hex(color);
    this.positions.push(x, y, z);
    this.colors.push((c >> 16) & 255, (c >> 8) & 255, c & 255);
    this.normals.push(nx, ny, nz);
    this.uvs.push(u, v);
  }
  quad(a, b, c, d) {
    this.indices.push(a, b, c, c, d, a);
  }
  face(vertices, color, back = false) {
    const i = this.count;
    const p = vertices.map((v) => V(...v));
    const n = p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).normalize();
    if (back) n.negate();
    for (let k = 0; k < vertices.length; k++) {
      this.point(
        ...vertices[k],
        Array.isArray(color) ? color[k] : color,
        k === 1 || k === 2 ? 1 : 0,
        k > 1 ? 1 : 0,
        n.x,
        n.y,
        n.z,
      );
    }
    for (let j = 1; j < vertices.length - 1; j++) this.indices.push(i, i + j, i + j + 1);
  }
  add(geometry, pos, scale, color, rotation) {
    const at = this.count,
      { position, normal: ns, uv } = geometry.attributes;
    if (Array.isArray(rotation)) q.setFromEuler(new T.Euler(...rotation));
    else if (rotation) q.copy(rotation);
    else q.identity();
    matrix.compose(V(...pos), q, V(...scale));
    normalMatrix.getNormalMatrix(matrix);
    for (let i = 0; i < position.count; i++) {
      vector.fromBufferAttribute(position, i).applyMatrix4(matrix);
      normal.fromBufferAttribute(ns, i).applyMatrix3(normalMatrix).normalize();
      const c = typeof color === 'function' ? color(vector.x, vector.y, vector.z, i) : color;
      this.point(
        vector.x,
        vector.y,
        vector.z,
        c,
        uv?.getX(i) ?? 0,
        uv?.getY(i) ?? 0,
        normal.x,
        normal.y,
        normal.z,
      );
    }
    if (geometry.index) for (const i of geometry.index.array) this.indices.push(at + i);
    else for (let i = 0; i < position.count; i++) this.indices.push(at + i);
  }
  box(p, s, c, r) {
    this.add(box, p, s, c, r);
  }
  ball(p, s, c, r) {
    this.add(ball, p, s, c, r);
  }
  rock(p, s, c, r) {
    this.add(pebble, p, s, c, r);
  }
  rod(a, b, ra, rb, c, steps = 8) {
    const av = V(...a),
      bv = V(...b);
    const axis = bv.clone().sub(av);
    const len = axis.length();
    if (len < 1e-5) return;
    const rot = new T.Quaternion().setFromUnitVectors(orientation, axis.normalize());
    const centre = av.lerp(bv, 0.5).toArray();
    if (ra === rb && ra > 0) {
      if (!cylinders.has(steps)) cylinders.set(steps, new T.CylinderGeometry(1, 1, 1, steps));
      this.add(cylinders.get(steps), centre, [ra, len, ra], c, rot);
    } else {
      const geom = new T.CylinderGeometry(rb, ra, len, steps);
      this.add(geom, centre, [1, 1, 1], c, rot);
      geom.dispose();
    }
  }
  ring(p, r, thickness, color, rotation = [0, 0, 0], segments = 40, arc = TAU) {
    const geom = new T.TorusGeometry(r, thickness, 6, segments, arc);
    this.add(geom, p, [1, 1, 1], color, rotation);
    geom.dispose();
  }
  tube(points, radius, color, steps = 16, sides = 6) {
    const curve = new T.CatmullRomCurve3(points.map((p) => V(...p)));
    const geom = new T.TubeGeometry(curve, steps, radius, sides, false);
    this.add(geom, [0, 0, 0], [1, 1, 1], color);
    geom.dispose();
  }
  // Horizontal contours. Their normals include the slope between rings, so
  // a pinched fold catches a thin, painted rim instead of a flat band.
  loft(rows, segments = 24, wrinkle = 0) {
    const start = this.count;
    for (let j = 0; j < rows.length; j++) {
      const [x, y, z, w, depth, color] = rows[j];
      const a = rows[Math.max(0, j - 1)],
        b = rows[Math.min(rows.length - 1, j + 1)];
      for (let i = 0; i < segments; i++) {
        const t = (i * TAU) / segments,
          ct = Math.cos(t),
          st = Math.sin(t);
        const fold = (Math.sin(t * 5 + j * 0.7) + Math.sin(t * 8 - j * 0.2)) * 0.5;
        const f = 1 + wrinkle * fold;
        const tangent = V(-w * st, 0, depth * ct);
        const side = V(
          b[0] - a[0] + (b[3] - a[3]) * ct,
          b[1] - a[1],
          b[2] - a[2] + (b[4] - a[4]) * st,
        );
        const n = side.cross(tangent).normalize();
        this.point(
          x + w * ct * f,
          y,
          z + depth * st * f,
          shade(color, 1 + wrinkle * fold * 1.7),
          i / segments,
          j / rows.length,
          n.x,
          n.y,
          n.z,
        );
        if (j) {
          const k = start + (j - 1) * segments,
            l = k + ((i + 1) % segments);
          this.quad(k + i, k + i + segments, l + segments, l);
        }
      }
    }
  }
  mesh(material, recompute = false) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.positions, 3));
    g.setAttribute('color', new T.Uint8BufferAttribute(this.colors, 3, true));
    g.setAttribute('uv', new T.Float32BufferAttribute(this.uvs, 2));
    g.setIndex(this.indices);
    if (recompute) g.computeVertexNormals();
    else g.setAttribute('normal', new T.Float32BufferAttribute(this.normals, 3));
    // Compute bounds during construction instead of the first visible draw.
    g.computeBoundingSphere();
    return new T.Mesh(g, material);
  }
  attach(group, material) {
    const mesh = this.mesh(material);
    group.add(mesh);
    return mesh;
  }
}

function grainTexture() {
  const n = 256,
    data = new Uint8Array(n * n * 4),
    rng = randomFor(1919);
  const layers = [4, 8, 16, 32, 64, 128].map((size) => ({
    size,
    values: Float32Array.from({ length: size * size }, rng),
  }));
  const ease = (t) => t * t * (3 - 2 * t);
  function noise(layer, x, y) {
    const { size: k, values: vs } = layer;
    const i = (x * k) / n,
      j = (y * k) / n,
      a = Math.floor(i),
      b = Math.floor(j),
      sx = ease(i - a),
      sy = ease(j - b);
    const x1 = (a + 1) % k,
      y1 = (b + 1) % k;
    return (
      (vs[b * k + a] * (1 - sx) + vs[b * k + x1] * sx) * (1 - sy) +
      (vs[y1 * k + a] * (1 - sx) + vs[y1 * k + x1] * sx) * sy
    );
  }
  for (let x = 0; x < n; x++)
    for (let y = 0; y < n; y++) {
      const i = (y * n + x) * 4;
      let sum = 0,
        roughness = 0;
      for (let j = 0; j < layers.length; j++) {
        const v = noise(layers[j], x, y);
        sum += v * (0.42 * Math.pow(0.61, j));
        roughness += Math.abs(v - 0.5);
      }
      data[i] = Math.min(255, sum * 248);
      data[i + 1] = roughness * 77;
      data[i + 2] = rng() * 255;
      data[i + 3] = 255;
    }
  const t = new T.DataTexture(data, n, n, T.RGBAFormat);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.magFilter = T.LinearFilter;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}

export const vertex = `
  attribute vec3 color;
  varying vec3 ink,world,N,E;
  varying vec2 tex;
  varying float range;
  void main(){
    vec4 pos=modelViewMatrix*vec4(position,1.);
    world=(modelMatrix*vec4(position,1.)).xyz;
    N=normalize(normalMatrix*normal);
    E=-pos.xyz;
    tex=uv;ink=color;
    range=-pos.z;
    gl_Position=projectionMatrix*pos;
  }
`;
export const base = `
  varying vec3 ink,world,N,E;
  varying vec2 tex;
  varying float range;
  uniform vec3 mist,lightColor,shadowColor;
  uniform sampler2D grain;
  uniform float clock;
  uniform sampler2D skyA,skyB;
  uniform vec2 viewport,skyOffset;
  uniform float skyRoll,skyZoom,skyBlend;
  vec3 distant(){
    vec2 uv=gl_FragCoord.xy/viewport-.5;
    float aspect=viewport.x/viewport.y;
    uv.x*=aspect;
    float s=sin(skyRoll),c=cos(skyRoll);
    uv=mat2(c,s,-s,c)*uv;
    uv=uv/vec2(2.,1.)*min(.82,1.66/aspect)*skyZoom+vec2(.5)+skyOffset;
    return mix(texture2D(skyA,uv).rgb,texture2D(skyB,uv).rgb,skyBlend);
  }
  float grit(vec2 coord){return texture2D(grain,coord).r;}
  vec3 haze(vec3 c) {
    float amount=smoothstep(7.,182.,range);
    vec3 outColor=mix(c,mist,.66*amount);
    if(range>92.)outColor=mix(outColor,distant(),smoothstep(92.,182.,range));
    return outColor;
  }
  vec3 lit(vec3 paint,vec3 n,float rim) {
    vec3 eye=normalize(E);
    float d=dot(n,normalize(vec3(.68,.78,-.46)));
    float border=pow(max(0.,1.-abs(dot(eye,n))),3.);
    float sky=dot(n,vec3(0.,.95,.31))*.5+.5;
    vec3 shade=mix(shadowColor*.84,vec3(1.),.32+sky*.4);
    vec3 body=paint*mix(shade*.82,lightColor*1.13,smoothstep(-.3,.72,d));
    body+=vec3(.045,.036,.072)*(1.-sky);
    return body+lightColor*border*rim*smoothstep(-.38,.55,d)+vec3(.05,.03,.05)*border;
  }
`;
export function paints() {
  const uniforms = {
    skyA: { value: null },
    skyB: { value: null },
    skyOffset: { value: new T.Vector2() },
    skyRoll: { value: 0 },
    skyZoom: { value: 1 },
    skyBlend: { value: 0 },
    viewport: { value: new T.Vector2() },
    clock: { value: 0 },
    mist: { value: rgb('#ffefe2') },
    lightColor: { value: rgb('#ffdfb0') },
    shadowColor: { value: rgb('#bac7ec') },
    grain: { value: grainTexture() },
  };
  const materials = [];
  function shader(fragment, options = {}, more = {}) {
    const mat = new T.ShaderMaterial({
      uniforms: { ...uniforms, ...more },
      side: T.DoubleSide,
      vertexShader: vertex,
      fragmentShader: options.vertexShader ? fragment : base + fragment,
      ...options,
    });
    materials.push(mat);
    return mat;
  }
  const porcelain = shader(`
    void main(){
      vec3 c=lit(ink,normalize(N),.64);
      c+=vec3(1.,.79,.3)*pow(max(0.,dot(reflect(normalize(-E),normalize(N)),normalize(vec3(.7,.74,.22)))),18.)*.17;
      gl_FragColor=vec4(haze(c),1.);
    }`);
  const stone = shader(`
    void main(){
      vec2 uv=vec2(world.x*.25+world.z*.17,world.y*.11);
      float grainy=grit(uv)+.4*grit(uv*4.)+.27*grit(uv*12.);
      vec3 c=lit(ink,normalize(N),.20)*(.677+.389*grainy);
      gl_FragColor=vec4(haze(c),1.);
    }`);
  const clear = shader('void main(){gl_FragColor=vec4(haze(ink),1.);}');
  return {
    uniforms,
    shader,
    porcelain,
    stone,
    clear,
    dispose() {
      for (const material of materials) material.dispose();
      uniforms.grain.value.dispose();
    },
  };
}
export function releaseGeometry(group) {
  group.traverse((obj) => obj.geometry?.dispose());
  group.removeFromParent();
}
