import { Texture2D } from 'cc';
import { GATE_RADIUS } from './core/flight-geometry';

// The cloud field repeats beyond the fade distance. Every puff is fixed in
// world space, including its lighting and fine detail, without per-frame RNG.
function seeded(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
export function cloudGeometry() {
  const positions: number[] = [],
    normals: number[] = [],
    uvs: number[] = [],
    indices: number[] = [];
  const roll = seeded(1937);
  function cluster(x: number, y: number, z: number, r: number, thickness: number) {
    const phi = roll() * Math.PI;
    for (let i = -3; i <= 3; i++) {
      const k = positions.length / 3;
      const radius = r * (1 - Math.abs(i) * 0.117) * (0.73 + roll() * 0.41);
      const rise = radius * thickness * (0.52 + roll() * 0.6);
      const dx = i * r * 0.49;
      const center = [
        x + Math.cos(phi) * dx + (roll() - 0.5) * 0.37 * r,
        y + rise * 0.32,
        z + Math.sin(phi) * dx + (roll() - 0.5) * 0.44 * r,
      ];
      const variation = roll();
      for (let j = 0; j < 4; j++) {
        positions.push(...center);
        normals.push(radius, rise, variation);
      }
      uvs.push(0, 0, 1, 0, 0, 1, 1, 1);
      indices.push(k, k + 1, k + 2, k + 2, k + 1, k + 3);
    }
  }
  // Oriented banks below the peaks, broken cumulus and high ice wisps.
  for (const [altitude, radius, thickness] of [
    [1040, 540, 0.21],
    [2360, 970, 0.51],
    [4390, 1050, 0.32],
    [6550, 1190, 0.18],
  ]) {
    for (let i = -3; i < 3; i++)
      for (let j = -3; j < 3; j++) {
        const x = (i + 0.14 + 0.72 * roll()) * 4000,
          z = (j + 0.14 + 0.72 * roll()) * 4000;
        cluster(x, altitude + (roll() - 0.5) * 490, z, radius * (0.68 + roll() * 0.58), thickness);
      }
  }
  cluster(-740, 2140, -1320, 490, 0.42);
  cluster(670, 2490, -1680, 760, 0.46);
  cluster(-460, 3740, -2310, 920, 0.31);
  cluster(580, 5550, -3950, 950, 0.23);
  cluster(-460, 7390, -5700, 1070, 0.16);
  return { positions, normals, uvs, indices };
}

// Seamless fractal density and its sun-facing derivative packed once at load.
// The fragment shader takes two samples rather than integrating a noise volume.
export function cloudNoise() {
  const size = 256,
    random = seeded(717);
  const field = new Float32Array(size * size);
  for (let n = 8; n <= 128; n *= 2) {
    const values = Float32Array.from({ length: n * n }, () => random() - 0.5);
    const scale = 0.61 * Math.pow(8 / n, 0.76);
    for (let y = 0; y < size; y++) {
      const v = (y * n) / size,
        iy = Math.floor(v),
        b = v - iy,
        fy = b * b * (3 - 2 * b);
      const row = iy * n,
        next = ((iy + 1) % n) * n;
      for (let x = 0; x < size; x++) {
        const u = (x * n) / size,
          ix = Math.floor(u),
          j = (ix + 1) % n,
          a = u - ix,
          fx = a * a * (3 - 2 * a);
        const top = values[row + ix] * (1 - fx) + values[row + j] * fx;
        const bottom = values[next + ix] * (1 - fx) + values[next + j] * fx;
        field[y * size + x] += (top * (1 - fy) + bottom * fy) * scale;
      }
    }
  }
  const bytes = new Uint8ClampedArray(size * size * 4);
  for (let i = 0; i < field.length; i++) {
    bytes[4 * i] = 128 + field[i] * 220;
    bytes[4 * i + 1] = 128 + (field[i] - field[(i + size * 3 + 1) % field.length]) * 720;
    bytes[4 * i + 2] = 128 + field[(i + size * 101) % field.length] * 240;
    bytes[4 * i + 3] = 255;
  }
  const texture = new Texture2D();
  texture.reset({ width: size, height: size, format: Texture2D.PixelFormat.RGBA8888 });
  texture.setWrapMode(Texture2D.WrapMode.REPEAT, Texture2D.WrapMode.REPEAT);
  texture.setFilters(Texture2D.Filter.LINEAR, Texture2D.Filter.LINEAR);
  texture.uploadData(new Uint8Array(bytes.buffer));
  return texture;
}

export function hoopGeometry() {
  const positions: number[] = [],
    uvs: number[] = [],
    indices: number[] = [];
  for (let i = 0; i <= 112; i++) {
    const a = (i / 112) * 2 * Math.PI;
    for (const side of [-1, 1]) {
      const r = GATE_RADIUS + side * 17;
      positions.push(Math.sin(a) * r, Math.cos(a) * r, 0);
      uvs.push((side + 1) * 0.5, i / 112);
    }
    const k = i * 2;
    if (i < 112) indices.push(k, k + 1, k + 2, k + 1, k + 2, k + 3);
  }
  return { positions, uvs, indices };
}
