import { Geometry, type Lens, type P, white } from './street.ts';

// Each station is a shared edge of the side, front and rear skins. The first
// three coordinates are pixels in the 432×288 side sheet. The last four are
// the scanline and visible half width on each end in the 1024×1536 artwork.
// Pack both sheets on one sampler, including on devices limited to eight.
export const trafficSheet = { width: 640, top: 288, height: 1248 };
const { width: sheetWidth, top: sheetTop, height: sheetHeight } = trafficSheet;
const endScale = sheetWidth / 1024;
type Station = [
  y: number,
  rear: number,
  front: number,
  halfWidth: number,
  frontY: number,
  frontHalf: number,
  backY: number,
  backHalf: number,
];
type Model = {
  width: number;
  length: number;
  height: number;
  floor: number;
  centres: [number, number];
  wheels: [number, number, number];
  lamps: [number, number, number];
  rows: Station[];
};
const models: Model[] = [
  {
    width: 1.22,
    length: 12.4,
    height: 3.46,
    floor: 119,
    centres: [262, 767],
    wheels: [104, 333, 22],
    lamps: [0.68, 0.76, 1.02],
    rows: [
      [7, 37, 394, 0.81, 42, 140, 43, 143],
      [11, 26, 406, 0.94, 66, 196, 68, 199],
      [17, 16, 410, 0.98, 107, 218, 104, 219],
      [56, 11, 415, 0.99, 332, 228, 309, 230],
      [61, 10, 417, 1, 354, 230, 329, 232],
      [91, 9, 420, 1, 550, 229, 550, 233],
      [95, 7, 424, 1, 574, 235, 574, 235],
      [102, 12, 421, 0.98, 611, 231, 611, 231],
    ],
  },
  {
    width: 0.89,
    length: 4.81,
    height: 1.55,
    floor: 203,
    centres: [257, 768],
    wheels: [153, 278, 16],
    lamps: [0.64, 0.73, 0.69],
    rows: [
      [137, 168, 220, 0.65, 756, 114, 756, 114],
      [141, 154, 231, 0.76, 773, 133, 773, 133],
      [154, 130, 254, 0.89, 865, 181, 864, 180],
      [157, 115, 270, 0.93, 880, 187, 883, 190],
      [162, 113, 302, 0.97, 911, 210, 920, 214],
      [167, 112, 311, 1, 934, 222, 934, 224],
      [178, 110, 315, 1, 992, 231, 992, 231],
      [181, 110, 316, 1, 1013, 236, 1013, 236],
      [189, 114, 312, 0.95, 1074, 222, 1069, 220],
    ],
  },
  {
    width: 0.93,
    length: 5.18,
    height: 1.53,
    floor: 285,
    centres: [257, 768],
    wheels: [144, 291, 17],
    lamps: [0.73, 0.72, 0.69],
    rows: [
      [215, 155, 221, 0.65, 1181, 120, 1181, 120],
      [219, 146, 234, 0.77, 1197, 134, 1197, 135],
      [232, 122, 257, 0.88, 1281, 180, 1277, 180],
      [235, 103, 270, 0.93, 1293, 186, 1292, 187],
      [240, 100, 310, 0.97, 1321, 216, 1318, 217],
      [245, 99, 325, 1, 1349, 231, 1351, 231],
      [258, 96, 328, 1, 1410, 236, 1408, 236],
      [262, 96, 329, 1, 1428, 241, 1428, 241],
      [272, 103, 323, 0.94, 1493, 226, 1493, 226],
    ],
  },
];
function shell(model: Model, close: boolean) {
  const { width, length, height, floor, centres, wheels, rows } = model;
  const g = new Geometry();
  const left = Math.min(...rows.map((r) => r[1])),
    right = Math.max(...rows.map((r) => r[2]));
  const x = (pixel: number) => ((pixel - left) / (right - left) - 0.5) * length;
  const y = (pixel: number) => 0.036 + (height * (floor - pixel)) / (floor - rows[0][0]);
  const corners = close ? [-1, -0.84, 0, 0.84, 1] : [-1, 1];
  const sheet = (a: number[], b: number[], c: number[], d: number[]) => {
    for (const p of [a, b, c, c, d, a])
      g.vertex(p[0], p[1], p[2], p[5], p[5], p[5], p[3] / sheetWidth, p[4] / sheetHeight, 8);
  };
  const top = rows[0],
    bottom = rows[rows.length - 1];
  const bands = close ? rows : [top, rows[2], rows[rows.length - 4], bottom];
  for (const sign of [-1, 1]) {
    const front = sign > 0;
    const side = (r: Station, end: number) => {
      const u = r[end];
      return [x(u), y(r[0]), width * sign * r[3], u, r[0], 1];
    };
    const face = (r: Station, k: number) => {
      const px = r[front ? 2 : 1];
      const arc = (1 - Math.abs(k) ** 4) * (model === models[0] ? 0.092 : 0.134);
      const u = centres[front ? 0 : 1] - sign * k * r[front ? 5 : 7];
      const v = r[front ? 4 : 6];
      return [
        x(px) + sign * arc,
        y(r[0]),
        width * k * r[3],
        u * endScale,
        sheetTop + v * endScale,
        1 - 0.15 * k ** 6,
      ];
    };
    for (let i = 1; i < bands.length; i++) {
      const a = bands[i - 1],
        b = bands[i];
      sheet(side(a, 1), side(a, 2), side(b, 2), side(b, 1));
      for (let j = 1; j < corners.length; j++) {
        const lo = corners[j - 1],
          hi = corners[j];
        sheet(face(a, lo), face(a, hi), face(b, hi), face(b, lo));
        if (i === 1 && close) {
          const edge = (k: number) => {
            const q = face(a, k);
            q[0] = x(a[front ? 2 : 1]);
            return q;
          };
          sheet(face(a, lo), face(a, hi), edge(hi), edge(lo));
        }
      }
    }
    // A tyre has real depth behind the photographed rim, including in a head-on view.
    const radius = wheels[2];
    for (const u of wheels.slice(0, 2)) {
      const w = width * bottom[3] * sign;
      g.quad(
        [x(u - radius), y(bottom[0]), w],
        [x(u + radius), y(bottom[0]), w],
        [x(u + radius), y(floor), w],
        [x(u - radius), y(floor), w],
        white,
        8,
        (u - radius) / sheetWidth,
        (u + radius) / sheetWidth,
        bottom[0] / sheetHeight,
        floor / sheetHeight,
      );
      if (close) {
        const tread = (a: number, d: number): P => [
          x(u + radius * 0.9 * Math.sin(a)),
          y(floor - radius * 0.94 * (1 - Math.cos(a))),
          w - d * sign,
        ];
        for (let j = -3; j < 3; j++) {
          const a = (j * Math.PI) / 6,
            b = ((j + 1) * Math.PI) / 6;
          g.quad(
            tread(a, 0.016),
            tread(b, 0.016),
            tread(b, 0.245),
            tread(a, 0.245),
            [0.041, 0.037, 0.045],
            6,
          );
        }
      }
    }
  }
  const roof = width * top[3];
  g.quad(
    [x(top[1]), height + 0.036, -roof],
    [x(top[2]), height + 0.036, -roof],
    [x(top[2]), height + 0.036, roof],
    [x(top[1]), height + 0.036, roof],
    white,
    8,
    top[1] / sheetWidth,
    top[2] / sheetWidth,
    top[0] / sheetHeight,
    (top[0] + 3) / sheetHeight,
  );
  if (model === models[1]) {
    const centre = x(199);
    g.box(centre, height + 0.101, 0, 0.47, 0.13, 0.32, [1.3, 1.06, 0.72]);
    g.box(centre, height + 0.053, 0, 0.53, 0.04, 0.35, [0.24, 0.182, 0.124]);
  }
  return g.values;
}
const meshes = models.map((model) => [shell(model, false), shell(model, true)]);

export function vehicle(
  g: Geometry,
  cam: Lens,
  p: { x: number; z: number; yaw: number },
  type: number,
  dir: number,
) {
  const c = Math.cos(p.yaw) * dir,
    s = Math.sin(p.yaw) * dir;
  const close = Math.hypot(cam.x - p.x, cam.z - p.z) < 48 * cam.zoom;
  const mesh = meshes[type][close ? 1 : 0];
  for (let i = 0; i < mesh.length; i += 9) {
    const u = mesh[i],
      d = mesh[i + 2];
    g.vertex(
      p.x + c * u - s * d,
      g.offset + mesh[i + 1],
      p.z + s * u + c * d,
      mesh[i + 3],
      mesh[i + 4],
      mesh[i + 5],
      mesh[i + 6],
      mesh[i + 7],
      mesh[i + 8],
    );
  }
  const { length, width, lamps } = models[type];
  const at = (u: number, d: number, h: number): P => [p.x + c * u - s * d, h, p.z + s * u + c * d];
  const half = length * 0.5;
  g.quad(
    at(-half, -width, 0.043),
    at(half, -width, 0.043),
    at(half, width, 0.043),
    at(-half, width, 0.043),
    [0.015, 0.014, 0.028],
    4,
  );
  for (const end of [-1, 1]) {
    const front = end > 0;
    if ((c * (cam.x - p.x) + s * (cam.z - p.z)) * end < half) continue;
    for (const side of [-1, 1]) {
      const [x, y, z] = at((half + 0.028) * end, side * width * lamps[front ? 0 : 1], lamps[2]);
      const size = front ? 0.86 : 0.52;
      g.billboard(
        x,
        y - size * 0.5,
        z,
        size,
        size,
        cam,
        front ? [1, 0.814, 0.48] : [0.98, 0.085, 0.045],
        5,
      );
    }
  }
  g.quad(
    at(half, -width, 0.044),
    at(half, width, 0.044),
    at(half + 4.2, width * 1.9, 0.044),
    at(half + 4.2, -width * 1.9, 0.044),
    [1, 0.71, 0.46],
    12,
  );
}
