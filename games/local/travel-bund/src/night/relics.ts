import { Geometry, type P, type Lens, type Prop, scale } from './street.ts';
import { footLevel } from './furniture.ts';
import { illumination, silhouette } from './lighting.ts';
import { trunk, token, impression, satchel, exhibit } from './luggage.ts';
import { metal, brass, black } from './workshop.ts';
import { timepiece, cone, canopy, pennant } from './curios.ts';

const cache = new Map<string, Float32Array>();
const clothFlag = new Geometry();
const dark: P = [0.033, 0.029, 0.044];
// Only the cloth in a reconstruction changes shape. Other meshes are reused
// by all instances, including frames in which a clue jumps or turns.
function mesh(p: Prop, color: P, near: boolean, t: number) {
  const kind = p.kind;
  if (kind === 'flag') {
    clothFlag.reset();
    pennant(clothFlag, color, t * 3.91);
    return clothFlag.values;
  }
  const keyed = kind === 'satchel' || kind === 'print';
  const id = kind + (keyed ? '/' + (p.paint ?? 'brass') : near ? '/near' : '/far');
  const data = cache.get(id);
  if (data) return data;
  const g = new Geometry();
  switch (kind) {
    case 'case':
    case 'lock':
      trunk(g, near, kind === 'lock');
      break;
    case 'satchel':
      satchel(g, color);
      break;
    case 'display':
      exhibit(g, near);
      break;
    case 'barrier':
      cone(g, near);
      break;
    case 'umbrella':
      canopy(g, near);
      break;
    case 'clock':
      timepiece(g, near);
      break;
    case 'tag':
      token(g);
      break;
    case 'print':
      impression(g, color);
      break;
    default:
      return g.values;
  }
  const result = g.values.slice();
  cache.set(id, result);
  return result;
}
function hands(
  g: Geometry,
  at: (x: number, y: number, z: number) => P,
  angle: number,
  hour = -1.02,
) {
  for (const s of [-1, 1]) {
    const radial = (a: number, r: number, x: number, z: number) =>
      at((Math.sin(a) * r + Math.cos(a) * x) * s, 1.79 + Math.cos(a) * r - Math.sin(a) * x, z * s);
    const hand = (a: number, r: number, w: number, z: number, col: P) => {
      const pt = (k: number, x: number) => radial(a, k, x, z);
      g.quad(
        pt(-0.049, -w * 0.66),
        pt(-0.049, w * 0.66),
        pt(r * 0.68, w),
        pt(r * 0.68, -w),
        col,
        64,
      );
      g.quad(pt(r * 0.68, -w), pt(r * 0.68, w), pt(r, 0.002), pt(r, -0.002), col, 64);
      g.beam(pt(0.023, 0), pt(r * 0.68, 0), w * 0.41, scale(col, 1.65), 0.003, metal);
    };
    hand(hour, 0.17, 0.021, 0.117, black);
    hand(angle, 0.288, 0.015, 0.124, [0.67, 0.065, 0.027]);
    for (let i = 0; i < 10; i++) {
      const pt = (k: number, r: number) => radial((k * Math.PI) / 5, r, 0, 0.131);
      g.quad(pt(i, 0.026), pt(i + 1, 0.026), pt(i + 1, 0.006), pt(i, 0.006), brass, metal);
    }
  }
}

export function renderProp(
  g: Geometry,
  decals: Geometry,
  cam: Lens,
  p: Prop,
  t: number,
  palette: P[],
) {
  const { kind } = p;
  const grip = kind === 'flag' ? 0.25 : 0;
  const x = grip ? p.x + grip * Math.sin(p.yaw ?? 0) : p.x;
  const z = grip ? p.z - grip * Math.cos(p.yaw ?? 0) : p.z;
  const h = footLevel(p);
  const y = h + (p.altitude ?? 0);
  const color = (p.paint !== undefined && palette[p.paint]) || brass;
  const near = (cam.x - x) ** 2 + (cam.z - z) ** 2 < 11.5 ** 2;
  const dir = kind === 'flag' ? (p.angle ?? 0) * Math.PI * 0.5 : (p.yaw ?? 0);
  const sway = kind === 'case' && p.turned ? 0.128 * Math.sin(p.angle ?? 0) : 0;
  const c = Math.cos(dir),
    s = Math.sin(dir);
  const light = illumination(p);
  const ca = Math.cos(sway),
    sa = Math.sin(sway);
  const at = (j: number, k: number, d: number): P => [x + j * s + d * c, y + k, z - j * c + d * s];
  g.offset = decals.offset = 0;
  if (kind !== 'flag' && kind !== 'print' && kind !== 'satchel') {
    const size =
      kind === 'clock' || kind === 'umbrella'
        ? 0.98
        : kind === 'display'
          ? 0.86
          : kind === 'barrier'
            ? 0.41
            : 0.344;
    if (kind !== 'tag') silhouette(decals, p, light, h + 0.014, size, 1.16, false, 2);
    const spread = 1 + Math.min(1, y - h) * 0.47;
    const w = (kind === 'tag' ? 0.35 : kind === 'case' || kind === 'lock' ? 0.89 : 0.641) * spread;
    const l = (kind === 'tag' ? 0.27 : kind === 'case' || kind === 'lock' ? 0.445 : 0.68) * spread;
    const pt = (a: number, b: number): P => [x + a * s + b * c, h + 0.017, z - a * c + b * s];
    decals.quad(pt(-w, -l), pt(w, -l), pt(w, l), pt(-w, l), dark, 25 + 0.69 / spread ** 3);
  }
  if (kind === 'lamp') {
    g.offset = y;
    g.lamp(x, z);
    g.billboard(x, 2.85, z, 2, 2, cam, color, 5);
    g.offset = 0;
    return;
  }
  const data = mesh(p, color, near, t);
  const warmth = light.strength;
  // Avoid tinting evidence colours. Both players must see the exact same
  // signal, even when the clue is sitting in the shadow of a building.
  const keep = p.paint !== undefined;
  const r = keep ? 1 : 0.828 + 0.277 * warmth,
    green = keep ? 1 : 0.864 + 0.16 * warmth,
    b = keep ? 1 : 1.015 - 0.091 * warmth;
  for (let i = 0; i < data.length; i += 9) {
    const u = data[i] * ca - (data[i + 1] - 0.33) * sa,
      v = data[i + 2];
    const fy = sway === 0 ? data[i + 1] : 0.33 + data[i] * sa + (data[i + 1] - 0.33) * ca;
    const wx = x + u * s + v * c,
      wz = z - u * c + v * s;
    const level = kind === 'print' ? footLevel({ x: wx, z: wz }) : y;
    g.vertex(
      wx,
      level + fy,
      wz,
      data[i + 3] * r,
      data[i + 4] * green,
      data[i + 5] * b,
      data[i + 6],
      data[i + 7],
      data[i + 8],
    );
  }
  if (kind === 'clock') hands(g, at, p.angle ?? 0);
  if (kind === 'display') {
    const angle = p.angle ?? 0;
    hands(
      g,
      (a, k, d) => at(a * 0.411, 1.485 + (k - 1.79) * 0.411, d * 0.34),
      angle,
      (Math.PI * 4) / 3 + angle / 12,
    );
  }
  if (kind === 'lock' || kind === 'tag' || kind === 'print') {
    const glow: P = kind === 'print' ? scale(color, 0.49) : [0.793, 0.451, 0.172];
    decals.disc(
      x,
      h + 0.024,
      z,
      kind === 'lock' ? 0.84 : 0.477,
      kind === 'lock' ? 0.695 : 0.434,
      glow,
      12,
    );
  }
}
