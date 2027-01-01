// Metres, Y up, +Z towards the initial viewer. Both clients draw these same
// indexed triangles, with the same camera convention and material shader.
export type V = [number, number, number];
export const pi = Math.PI,
  turn = pi * 2,
  up: V = [0, 1, 0],
  east: V = [1, 0, 0],
  zero: V = [0, 0, 0];
export const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k];
export const along = (a: V, b: V, k: number): V => [
  a[0] + b[0] * k,
  a[1] + b[1] * k,
  a[2] + b[2] * k,
];
export const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const len = (a: V) => Math.sqrt(dot(a, a));
export const unit = (a: V) => mul(a, 1 / (len(a) || 1));
export const cross = (a: V, b: V): V => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const mix = (a: V, b: V, t: number) => along(a, sub(b, a), t);
export const clamp = (a: number, min = 0, max = 1) => Math.min(max, Math.max(min, a));
export const smooth = (t: number) => clamp(t) ** 2 * (3 - 2 * clamp(t));
export const rad = (a: number, r = 1, y = 0): V => [Math.sin(a) * r, y, Math.cos(a) * r];
export const rot = (v: V, a: number): V => [
  v[0] * Math.cos(a) + v[2] * Math.sin(a),
  v[1],
  v[2] * Math.cos(a) - v[0] * Math.sin(a),
];
export const angleDiff = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
export function random(seed: number) {
  let x = seed >>> 0;
  return () => (x = (Math.imul(1664525, x) + 1013904223) >>> 0) / 4294967296;
}
export const rgb = (hex: number, f = 1): V => [
  ((hex >> 16) * f) / 255,
  (((hex >> 8) & 255) * f) / 255,
  ((hex & 255) * f) / 255,
];
export const white: V = [1, 1, 1];
export const gray = (v: number): V => [v, v, v];
export type UV = [number, number, number, number];
export const all: UV = [0, 0, 1, 1];
export const tiles = (i: number, w: number, h: number, margin = 0.008): UV => [
  ((i % w) + margin) / w,
  (Math.floor(i / w) + margin) / h,
  (1 - 2 * margin) / w,
  (1 - 2 * margin) / h,
];
export const barkUV = tiles(2, 4, 2),
  woodUV = tiles(3, 4, 2),
  soilUV = tiles(1, 4, 2);
export const lifeUV = (i: number) => tiles(i, 4, 4, 0.004);
export const flowerUV = (i: number) => tiles(52 + (i % 4) + Math.floor(i / 4) * 8, 8, 8, 0.007);
export const fruitUV = (i: number) => tiles(16 + i, 8, 4, 0.018);
export enum Surface {
  Matte,
  Leaf,
  Fruit,
  Fur,
  Eye,
  Sky,
  Grass,
  Ground,
  Shadow,
  Lamp,
  Bloom,
  Water,
  Bark,
  Guard = 13,
  Rock = 14, // The effect uses fixed material IDs.
  Magic,
  Nose,
  Tongue,
  Glaze,
  Star,
  Beetle,
  Denim,
  Drop,
  Thatch,
  Livestock,
  Scales,
  Carapace,
  Fin,
  Iris,
  PondBed,
  Pond,
  Ripple,
  Gravel = 14.24,
  Loam = 14.43,
  Gourd = 18.07,
  Cap = 18.17,
  Bronze = 18.27,
  Snow = 18.39,
  Shade = 9.2,
  Mark = 9.34,
  Flame = 9.43,
  Sail = 0.082,
  Peel = 15.25,
  Herb = 10.09,
  Needles = 10.22,
  Petal = 10.34,
  Floret = 10.43,
  Lily = 0.025,
  Sedge = 0.053,
  Sleeve = 0.12,
  Skin = 0.32,
}
export type Texture =
  | 'terrain'
  | 'plants'
  | 'sunrise'
  | 'starlight'
  | 'horizonA'
  | 'horizonB'
  | 'solid'
  | 'shadow'
  | 'fur';
export type Geometry = {
  texture: Texture;
  positions: Float32Array;
  normals: Float32Array;
  colors: Float32Array;
  uvs: Float32Array;
  indices16: Uint16Array;
  revision: number;
  tintRevision?: number;
};
export type Model = { mesh: Geometry; pos: V; yaw: number; scale: V };
export type View = {
  eye: V;
  yaw: number;
  pitch: number;
  fov: number;
  near?: number;
  width: number;
  height: number;
};
export type Frame = {
  models: Model[];
  view: View;
  night: boolean;
  wind: number;
  weather?: number;
  period?: number;
  hour?: number;
  land?: number;
  dogZ?: number;
  lamp: number;
  focus?: number;
  reflectPond?: boolean;
  lights?: [number, number, number, number][];
};
export const near = 0.009,
  far = 155;
export const instance = (mesh: Geometry, pos: V = zero, yaw = 0, scale: V = white): Model => ({
  mesh,
  pos,
  yaw,
  scale,
});
export function axes(v: View) {
  const c = Math.cos(v.pitch);
  const right: V = [Math.cos(v.yaw), 0, Math.sin(v.yaw)];
  const dir: V = [Math.sin(v.yaw) * c, Math.sin(v.pitch), -Math.cos(v.yaw) * c];
  return { dir, right, top: cross(right, dir), focal: v.height / (2 * Math.tan(v.fov / 2)) };
}
// Reject a world-space box or horizontal disk only when it lies wholly outside one plane.
// The centre can be off screen even when part of a field is in the frame.
export function frustum(v: View) {
  const { dir, right, top, focal } = axes(v);
  const horizontal = mul(dir, v.width / (2 * focal));
  const vertical = mul(dir, v.height / (2 * focal));
  const plane = (n: V, clip = 0) => ({
    n,
    extent: n.map(Math.abs) as V,
    horizontal: Math.hypot(n[0], n[2]),
    offset: dot(n, v.eye) + clip,
  });
  const planes = [
    plane(add(horizontal, right)),
    plane(sub(horizontal, right)),
    plane(add(vertical, top)),
    plane(sub(vertical, top)),
    plane(dir, v.near ?? near),
    plane(mul(dir, -1), -far),
  ];
  return (center: V, half: V | number) => {
    for (const p of planes) {
      const reach = typeof half === 'number' ? p.horizontal * half : dot(p.extent, half);
      if (dot(p.n, center) + reach < p.offset) return false;
    }
    return true;
  };
}
export function project(v: View, p: V) {
  const { dir, right, top, focal } = axes(v);
  const d = sub(p, v.eye),
    z = dot(d, dir),
    scale = focal / Math.max(v.near ?? near, z);
  return {
    x: v.width / 2 + dot(d, right) * scale,
    y: v.height / 2 - dot(d, top) * scale,
    z,
    scale,
  };
}
export function ray(v: View, x: number, y: number) {
  const { dir, right, top, focal } = axes(v);
  return unit(along(along(dir, right, (x - v.width / 2) / focal), top, (v.height / 2 - y) / focal));
}
export const pointAt = (eye: V, p: V) => {
  const d = sub(p, eye);
  return { yaw: Math.atan2(d[0], -d[2]), pitch: Math.atan2(d[1], Math.hypot(d[0], d[2])) };
};
export function viewMatrix(v: View, clip = v.near ?? near) {
  const { dir, right, top, focal } = axes(v);
  const r = mul(right, (focal * 2) / v.width),
    u = mul(top, (focal * 2) / v.height),
    b = mul(dir, (far + clip) / (far - clip));
  return new Float32Array([
    r[0],
    u[0],
    b[0],
    dir[0],
    r[1],
    u[1],
    b[1],
    dir[1],
    r[2],
    u[2],
    b[2],
    dir[2],
    -dot(r, v.eye),
    -dot(u, v.eye),
    -dot(b, v.eye) - (2 * clip * far) / (far - clip),
    -dot(dir, v.eye),
  ]);
}
export class Shape {
  private positions: number[] = [];
  private normals: number[] = [];
  private colors: number[] = [];
  private uvs: number[] = [];
  private indices: number[] = [];
  constructor(public texture: Texture) {}
  get size() {
    return this.positions.length / 3;
  }
  vertex(p: V, n: V, c: V, s: Surface = Surface.Matte, u = 0, v = 0) {
    const i = this.size;
    this.positions.push(p[0], p[1], p[2]);
    this.normals.push(n[0], n[1], n[2]);
    this.colors.push(c[0], c[1], c[2], s);
    this.uvs.push(u, v);
    return i;
  }
  tri(a: number, b: number, c: number) {
    this.indices.push(a, b, c);
  }
  panel(a: number, b = a + 1, c = a + 2, d = a + 3) {
    this.indices.push(a, b, c, b, d, c);
  }
  quad(
    o: V,
    w: V,
    h: V,
    uv: UV,
    color: V = white,
    s = Surface.Matte,
    normal = unit(cross(w, h)),
    high = color,
  ) {
    const [u, v, du, dv] = uv;
    const a = this.vertex(o, normal, color, s, u, v + dv);
    this.vertex(add(o, w), normal, color, s, u + du, v + dv);
    this.vertex(add(o, h), normal, high, s, u, v);
    this.vertex(add(add(o, w), h), normal, high, s, u + du, v);
    this.panel(a);
  }
  // Tapered branch between two arbitrary world points. Use a shared ring
  // along curves, so grazing light doesn't reveal cuts at branch bends.
  branch(points: V[], radii: number[], sides: number, color: V, uv: UV = barkUV, s = Surface.Bark) {
    const [u, v, du, dv] = uv;
    let normal: V | undefined;
    for (let j = 0; j < points.length; j++) {
      const dir = unit(sub(points[Math.min(j + 1, points.length - 1)], points[Math.max(0, j - 1)]));
      const b = unit(cross(dir, normal ?? (Math.abs(dir[1]) > 0.9 ? east : up)));
      normal = unit(cross(b, dir));
      const radius = radii[j],
        y = j / (points.length - 1);
      for (let k = 0; k <= sides; k++) {
        const a = (k * turn) / sides;
        const n = along(mul(normal, Math.cos(a)), b, Math.sin(a));
        const i = this.vertex(
          along(points[j], n, radius),
          n,
          color,
          s,
          u + (du * k) / sides,
          v + dv * (1 - y),
        );
        if (j && k) this.panel(i - sides - 2, i - sides - 1, i - 1, i);
      }
    }
  }
  rod(a: V, b: V, r: number, R: number, color: V, sides = 5, uv: UV = barkUV, s = Surface.Bark) {
    this.branch([a, b], [r, R], sides, color, uv, s);
  }
  globe(
    p: V,
    r: V,
    c: V,
    cols = 10,
    rows = 7,
    s = Surface.Matte,
    uv: UV = all,
    profile?: (n: V, angle: number) => V,
  ) {
    const [u, v, du, dv] = uv;
    for (let j = 0; j <= rows; j++) {
      const t = j / rows;
      for (let i = 0; i <= cols; i++) {
        const a = (i * turn) / cols;
        const n = rad(a, Math.sin(pi * t), Math.cos(pi * t)),
          d = profile ? profile(n, a) : n;
        const index = this.vertex(
          [p[0] + r[0] * d[0], p[1] + r[1] * d[1], p[2] + r[2] * d[2]],
          unit([n[0] / r[0], n[1] / r[1], n[2] / r[2]]),
          c,
          s,
          // Peel atlas tiles are not seamless. Fold at the sides of the globe
          // so both ends of the longitude strip sample the same texels.
          u + du * (s === Surface.Fruit ? 0.5 + 0.5 * n[0] : i / cols),
          v + dv * t,
        );
        if (i && j) this.panel(index - cols - 2, index - cols - 1, index - 1, index);
      }
    }
  }
  block(base: V, w: number, h: number, d: number, uv: UV, c = white, s = Surface.Matte) {
    const o = add(base, [-w / 2, 0, -d / 2]),
      a: V = [w, 0, 0],
      b: V = [0, h, 0],
      z: V = [0, 0, d];
    this.quad(o, z, b, uv, c, s, [-1, 0, 0]);
    this.quad(add(o, a), z, b, uv, c, s, east);
    this.quad(o, a, b, uv, c, s, [0, 0, -1]);
    this.quad(add(o, z), a, b, uv, c, s, [0, 0, 1]);
    this.quad(add(o, b), a, z, uv, c, s, up);
    this.quad(o, a, z, uv, c, s, [0, -1, 0]);
  }
  disk(p: V, rx: number, rz: number, opacity: number, angle = 0) {
    const w = rad(angle + pi / 2, 2 * rx),
      h = rad(angle, 2 * rz);
    this.quad(along(along(p, w, -0.5), h, -0.5), w, h, all, [opacity, 0, 0], Surface.Shadow, up);
  }
  finish(): Geometry {
    if (this.size > 65535)
      throw Error('Orchard mesh exceeds 16-bit index budget: ' + this.texture + ' ' + this.size);
    return {
      texture: this.texture,
      positions: new Float32Array(this.positions),
      normals: new Float32Array(this.normals),
      colors: new Float32Array(this.colors),
      uvs: new Float32Array(this.uvs),
      indices16: new Uint16Array(this.indices),
      revision: 0,
    };
  }
}
