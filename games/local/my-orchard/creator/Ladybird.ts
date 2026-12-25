import { Geometry, Shape, Surface, V, add, along, gray, mul, rgb, white, zero } from './Geometry';

// Millimetre-scale walk on the plane of a particular leaf. The lens is
// anchored to the leaf, so following the beetle doesn't move the camera.
export class Ladybird {
  readonly mesh: Geometry;
  private positions: Float32Array;
  private normals: Float32Array;
  private tripods: number[];
  private tick = -1;
  constructor(
    readonly eye: V,
    readonly look: V,
    private side: V,
    private up: V,
    private forward: V,
    private phaseOffset = 0,
  ) {
    const body = new Shape('solid'),
      dark = rgb(0x16121a);
    const line = (a: V, b: V, r: number, s: number) =>
      body.rod(a, b, r, s, dark, 5, undefined, Surface.Beetle);
    body.globe(zero, [0.0046, 0.0034, 0.00535], rgb(0xdc2612), 15, 9, Surface.Beetle);
    body.globe([0, -0.00033, 0.00447], [0.003, 0.00262, 0.00283], dark, 10, 7, Surface.Beetle);
    for (const sign of [-1, 1]) {
      for (const j of [-1, 0, 1]) {
        body.globe(
          [sign * (j ? 0.00226 : 0.00269), 0.00295 - Math.abs(j) * 0.00042, j * 0.00239 - 0.00018],
          gray(0.00085),
          dark,
          7,
          4,
          Surface.Beetle,
        );
      }
      body.globe([0.00187 * sign, 0.00139, 0.00555], gray(0.00071), white, 6, 4, Surface.Beetle);
      const tip: V = [0.00298 * sign, 0.00082, 0.00838];
      line([sign * 0.001, -0.00046, 0.0061], tip, 0.00015, 0.000105);
      body.globe(tip, gray(0.0003), dark, 5, 3, Surface.Beetle);
    }
    for (let i = 0; i < 8; i++) {
      const a = (i - 4) * 0.352;
      const seam = (t: number): V => [0, 0.00348 * Math.cos(t), 0.00535 * Math.sin(t)];
      line(seam(a), seam(a + 0.352), 0.00011, 0.00011);
    }
    this.tripods = [body.size];
    for (const group of [1, -1]) {
      for (const j of [-1, 0, 1]) {
        const sign = (j ? -1 : 1) * group;
        const knee: V = [0.0049 * sign, -0.00072, j * 0.0032];
        line([0, -0.002, 0], knee, 0.00044, 0.00029);
        line(knee, [sign * 0.00594, -0.0035, j * 0.00382], 0.00031, 0.00018);
      }
      this.tripods.push(body.size);
    }
    this.mesh = body.finish();
    this.positions = this.mesh.positions.slice();
    this.normals = this.mesh.normals.slice();
    this.walk(0);
  }
  walk(time: number) {
    const tick = Math.floor(time * 30);
    if (tick === this.tick) return;
    this.tick = tick;
    const t = tick / 30;
    const phase = this.phaseOffset + 0.78 * t - 0.42 * Math.sin(1.86 * t);
    const angle = Math.atan2(-0.62 * Math.sin(phase), Math.cos(phase));
    const forward = add(mul(this.forward, Math.cos(angle)), mul(this.side, Math.sin(angle)));
    const right = add(mul(this.side, Math.cos(angle)), mul(this.forward, -Math.sin(angle)));
    const stride = Math.sin(phase * 19);
    const delta = 0.0084 * Math.sin(phase);
    const center = along(
      along(along(this.look, this.forward, delta), this.side, 0.0052 * Math.cos(phase)),
      this.up,
      -delta * 0.1,
    );
    const src = this.positions,
      n = this.normals,
      { positions, normals } = this.mesh;
    for (let i = 0; i < src.length; i += 3) {
      const leg = i < this.tripods[0] * 3 ? 0 : i < this.tripods[1] * 3 ? 1 : -1;
      const step = leg * stride * Math.min(1, Math.abs(src[i]) / 0.005);
      const y = src[i + 1] + Math.max(step, 0) * 0.00065,
        z = src[i + 2] + step * 0.00079;
      for (let j = 0; j < 3; j++) {
        positions[i + j] = center[j] + right[j] * src[i] + this.up[j] * y + forward[j] * z;
        normals[i + j] = right[j] * n[i] + this.up[j] * n[i + 1] + forward[j] * n[i + 2];
      }
    }
    this.mesh.revision++;
  }
}
