import {
  add,
  angleDiff,
  clamp,
  gray,
  instance,
  len,
  Model,
  Shape,
  smooth,
  Surface,
  turn,
  unit,
  V,
} from './Geometry';
import { pondCount, residents } from './Husbandry';

const mounts = [
  // Rider eye height, walking speed, trotting speed, stride, neck width.
  [1.65, 1.62, 2.27, 1.21, 0.42],
  [2.1, 1.85, 2.85, 1.82, 0.46],
  [2.36, 2.45, 4.35, 2.63, 0.43],
];
export const mountIndex = (animal: number) => animal - pondCount - 2;

// Tessellate a curved neck from poll to withers. Perspective foreshortens
// the neck naturally when looking down. The head lags behind a turn.
function neck(index: number) {
  const g = new Shape('riding');
  const [left, right] = [
    [1, 510],
    [514, 1034],
    [1041, 1534],
  ][index];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24,
      crest = Math.sin(t * Math.PI);
    for (let j = 0; j <= 16; j++) {
      const x = j / 8 - 1,
        depth = 0.97 - 0.79 * t;
      const k = g.vertex(
        [x * mounts[index][4] * 0.5, -0.214 - 0.67 * t - 0.078 * x * x * crest, -depth],
        unit([x * 0.52 * crest, 0.83, 0.67]),
        gray(1.05),
        Surface.Livestock,
        (left + ((right - left) * j) / 16) / 1536,
        0.003 + t * 0.994,
      );
      if (i && j) g.panel(k - 18, k - 17, k - 1, k);
    }
  }
  return g.finish();
}

export class Riding {
  readonly index: number;
  readonly name: string;
  readonly radius: number;
  private mesh: ReturnType<typeof neck>;
  private heading: number;
  private progress = 0;
  private phase = 0;
  private time = 0;
  private motion = 0;
  private pos: V = [0, 0, 0];
  fast = false;
  constructor(
    readonly animal: number,
    yaw: number,
  ) {
    this.index = mountIndex(animal);
    this.name = residents[animal].name;
    this.radius = [0.56, 0.78, 0.85][this.index];
    this.mesh = neck(this.index);
    this.heading = yaw;
  }
  pace(fast: boolean) {
    return mounts[this.index][this.fast || fast ? 2 : 1] * smooth(this.progress);
  }
  get stride() {
    return Math.floor(this.phase / Math.PI);
  }
  step(feet: V, yaw: number, delta: V, dt: number, reduced: boolean) {
    const [height, , , stride] = mounts[this.index];
    const distance = len(delta);
    this.progress = reduced ? 1 : Math.min(1, this.progress + dt / 0.75);
    const climb = smooth(this.progress);
    this.phase += (turn * distance) / stride;
    this.motion += ((distance > 0.001 ? 1 : 0) - this.motion) * Math.min(1, dt * 8);
    this.time += dt;
    const roll = reduced ? 0 : Math.sin(this.phase) * this.motion;
    const lift = reduced ? 0 : Math.sin(this.phase * 2) * this.motion;
    const shift = angleDiff(this.heading, yaw);
    this.heading = yaw - clamp(shift * Math.exp(-dt * 6), -0.48, 0.48);
    const heightNow =
      1.55 + (height - 1.55) * climb + (reduced ? 0 : Math.sin(climb * Math.PI) * 0.16);
    const eye = add(feet, [
      0.021 * roll * Math.cos(yaw),
      heightNow + lift * 0.021,
      0.021 * roll * Math.sin(yaw),
    ]);
    this.pos = add(feet, [
      0.014 * roll * Math.cos(yaw),
      heightNow -
        0.84 * (1 - climb) -
        0.026 * lift +
        (reduced ? 0 : 0.007 * Math.sin(this.time * 2)),
      0.014 * roll * Math.sin(yaw),
    ]);
    return eye;
  }
  draw(): Model {
    return instance(this.mesh, this.pos, -this.heading);
  }
}
