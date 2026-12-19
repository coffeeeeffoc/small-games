import { Shape, V, add, gray, pi, rad, rgb, turn } from './Geometry';

// Both meshes use metres. The ball's local origin is its centre, the
// glove's is the point on the palm where the ball comes to rest.
function toy() {
  const g = new Shape('solid');
  g.globe([0, 0, 0], gray(0.061), rgb(0xd72b20), 24, 16);
  for (let i = 0; i < 6; i++) {
    const seam: V[] = [];
    for (let j = 0; j <= 16; j++) {
      const v = (pi * j) / 16;
      seam.push(rad((i * turn) / 6 + 0.62 * Math.cos(v), 0.061 * Math.sin(v), 0.061 * Math.cos(v)));
    }
    g.branch(
      seam,
      seam.map(() => 0.0027),
      4,
      rgb(i % 2 ? 0xffb13f : 0xffee9b),
      undefined,
      0,
    );
  }
  for (const y of [-0.061, 0.061]) g.globe([0, y, 0], [0.012, 0.004, 0.012], rgb(0xffda65));
  return g.finish();
}
function mitten() {
  const g = new Shape('solid'),
    hide = rgb(0xe4ac65),
    hem = rgb(0xffdb87),
    sleeve = rgb(0x4d7557);
  g.globe([0, -0.021, 0.024], [0.052, 0.023, 0.066], hide, 16, 10);
  for (let j = 0; j < 4; j++) {
    const x = (j - 1.5) * 0.023,
      reach = 0.092 - 0.008 * (j - 1.35) ** 2;
    const tip: V = [x * 0.91, 0.015, -reach];
    g.branch(
      [[x, -0.019, -0.005], [x * 1.05, -0.014, -0.053], tip],
      [0.014, 0.012, 0.01],
      8,
      hide,
      undefined,
      0,
    );
    g.globe(tip, gray(0.01), hide);
  }
  const thumb: V = [-0.051, 0.027, -0.014];
  g.branch(
    [[-0.029, -0.021, 0.047], [-0.058, 0.001, 0.026], thumb],
    [0.024, 0.017, 0.014],
    9,
    hide,
    undefined,
    0,
  );
  g.globe(thumb, gray(0.014), hide);
  const wrist: V = [0, -0.023, 0.072];
  g.rod(wrist, add(wrist, [0, -0.006, 0.048]), 0.043, 0.048, hide, 16, undefined, 0);
  g.rod([0, -0.029, 0.11], [0, -0.03, 0.128], 0.05, 0.05, hem, 16, undefined, 0);
  g.branch(
    [
      [0, -0.03, 0.12],
      [0, -0.038, 0.15],
      [0, -0.043, 0.17],
      [0, -0.122, 0.36],
      [0, -0.77, 1.8],
    ],
    [0.048, 0.06, 0.053, 0.077, 0.096],
    14,
    sleeve,
    undefined,
    0,
  );
  return g.finish();
}
export const ball = toy(),
  glove = mitten();
