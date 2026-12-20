import { Model, Surface, View } from './Geometry';
import { bankRadius, pond } from './Paths';

export const lakeLevel = 0.08;
export function reflection(view: View): View {
  return {
    ...view,
    eye: [view.eye[0], lakeLevel * 2 - view.eye[1], view.eye[2]],
    pitch: -view.pitch,
  };
}
export function inView(v: View) {
  if (v.pitch > v.fov / 2 || v.eye[1] < 0.18) return false;
  const x = pond[0] - v.eye[0],
    z = pond[2] - v.eye[2],
    d = Math.hypot(x, z);
  if (d <= bankRadius + 0.25) return true;
  const half = Math.atan((Math.tan(v.fov / 2) * v.width) / v.height);
  const toWater = (x * Math.sin(v.yaw) - z * Math.cos(v.yaw)) / d;
  return toWater > Math.cos(Math.asin(bankRadius / d) + half + 0.16);
}
// Only the sky, shore and above-water geometry participate. In particular
// the target texture is never simultaneously bound as a source and target.
export function reflectable(m: Model) {
  const g = m.mesh;
  if (g.texture === 'shadow' || g.texture === 'fur') return false;
  const material = g.colors[3];
  if (material === Surface.Sky || material === Surface.Star) return true;
  if (
    material === Surface.Drop ||
    material === Surface.PondBed ||
    material === Surface.Scales ||
    material === Surface.Fin ||
    material === Surface.Carapace ||
    (material > 0.087 && material < 0.5)
  )
    return false;
  // Omit small orchard attachments and grass patches well behind the fence.
  if (m.pos[0] > -25 && (m.pos[0] !== 0 || m.pos[2] !== 0)) return false;
  return true;
}
export function targetSize(width: number, height: number, software = false) {
  const cap = software ? 53000 : 198000,
    scale = Math.min(0.72, Math.sqrt(cap / (width * height)));
  return {
    width: Math.max(2, Math.round(width * scale)),
    height: Math.max(2, Math.round(height * scale)),
  };
}
