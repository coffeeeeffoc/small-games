import { Shape, Surface, V, gray, instance, random, rgb, woodUV, rad, add, turn } from './Geometry';
import { byId } from './Collection';
import { planting } from './Plantings';
// Stylised local silhouettes set beyond the fence, with a planted verge
// independent of the 16 editable beds. Rebuilt only on move / expansion.
export function district(land: number, back: number) {
  const g = new Shape('solid'),
    rng = random(713 + land);
  const block = (x: number, y: number, z: number, w: number, h: number, d: number, c: number) =>
    g.block([x, y, z], w, h, d, woodUV, rgb(c));
  const pole = (
    x: number,
    y: number,
    z: number,
    h: number,
    r: number,
    s: number,
    c: number,
    n = 9,
  ) => g.rod([x, y, z], [x, y + h, z], r, s, rgb(c), n, undefined, Surface.Matte);
  const z = back - 14;
  const red = 0xb74420,
    slate = 0x3d4b4f;
  if (land === 0) {
    for (let i = 0; i < 5; i++) {
      const w = 4 - i * 0.4;
      pole(-8, i * 3, z, 2.8, w * 0.71, w * 0.63, 0xefe0c1, 8);
      pole(-8, i * 3 + 2.2, z, 1.25, w, w * 0.42, slate, 8);
      pole(-8, i * 3 + 0.3, z, 0.36, w * 0.84, w * 0.84, red, 8);
    }
    pole(-8, 15, z, 2, 0.3, 0.02, slate);
  } else if (land === 1) {
    block(-8, 0, z, 5, 10, 5, 0xf3dbc4);
    pole(-8, 10, z, 5, 4.3, 0.02, red, 4);
    g.globe([-8, 8, z + 2.6], [1.4, 1.4, 0.2], rgb(0xfff7db));
    block(-8, 8, z + 2.84, 0.15, 1, 0.1, slate);
    block(-7.6, 8, z + 2.84, 0.8, 0.15, 0.1, slate);
  } else if (land === 2) {
    pole(-8, 0, z, 8, 3.4, 2.18, 0xffddac);
    pole(-8, 8, z, 3, 2.7, 0, red);
    for (let i = 0; i < 4; i++) {
      const a = 0.54 + (i * turn) / 4;
      g.rod(
        [-8, 7, z + 3],
        [-8 + 5 * Math.sin(a), 7 + 5 * Math.cos(a), z + 3],
        0.12,
        0.52,
        rgb(0x946646),
        4,
      );
    }
  } else if (land === 3) {
    pole(-12, 0, z - 3, 14, 14, 0, 0xddae63, 4);
    pole(5, 0, z - 10, 11, 11, 0, 0xf3cb83, 4);
  } else if (land === 4 || land === 6) {
    for (let j = 0; j < 12; j++) {
      const x = j * 3.3 - 19,
        h = 4 + rng() * 8;
      block(x, 0, z - 10, 3, h, 4, j % 2 ? 0x8099a2 : 0xabbcba);
      for (let k = 1; k < h - 1; k += 1.25) block(x, k, z - 7.96, 2.68, 0.65, 0.08, 0x43657a);
    }
    if (land === 6) {
      for (const x of [-12, -8, -4]) block(x, 0, z, 2.8, 13, 3, 0xe9ddba);
      g.globe([-8, 13, z], [8, 0.78, 2.3], rgb(0x659257));
    } else {
      pole(-9, 0, z, 15, 0.5, 0.4, slate);
      pole(-9, 12, z, 1.3, 2, 2.5, 0x829393);
    }
  } else if (land === 5) {
    for (let j = 0; j < 6; j++) {
      const h = 7 + 3 * Math.sin(j * 0.74);
      g.rod(
        [-14 + j * 2, 0, z],
        [-17 + j * 2, h, z],
        3.4,
        0.12,
        rgb(0xfff5df),
        8,
        undefined,
        Surface.Matte,
      );
    }
  } else {
    for (const x of [-11, -5]) pole(x, 0, z, 9, 0.48, 0.32, red);
    block(-8, 7, z, 10, 0.54, 0.7, red);
    block(-8, 9, z, 11, 0.72, 0.9, red);
    block(-8, 9.7, z, 12, 0.45, 1, slate);
  }
  const palms = land === 3 || land === 6 || land === 5;
  for (let j = 0; j < 30; j++) {
    const x = (j % 2 ? 1 : -1) * (13 + rng() * 19),
      zz = back - 9 + rng() * 17,
      h = 3 + rng() * 5;
    pole(x, 0, zz, h, 0.23, 0.15, 0x765132);
    if (palms) {
      const o: V = [x, h, zz];
      for (let l = 0; l < 9; l++) {
        const a = (l * turn) / 9;
        g.branch(
          [o, add(o, rad(a, 1, 0.6)), add(o, rad(a, 2.6, -1))],
          [0.09, 0.4, 0.02],
          4,
          rgb(l % 2 ? 0x597836 : 0x74914c),
          undefined,
          Surface.Matte,
        );
      }
    } else if (land === 1 || land === 4)
      for (let l = 0; l < 4; l++)
        pole(x, h * 0.34 + l * 0.16 * h, zz, h * 0.46, 1.95 - l * 0.25, 0, 0x315f49 + l * 0x051106);
    else
      for (let l = 0; l < 4; l++)
        g.globe(
          [x + rng() * 2 - 1, h + rng(), zz + rng()],
          [1.7, 1.62, 1.8],
          rgb(land === 7 ? 0xbb4f20 : 0x597d3e, 0.78 + rng() * 0.51),
          7,
          5,
        );
  }
  const border = [
    [65, 19],
    [82, 17],
    [27, 13],
    [50, 51],
    [81, 34],
    [72, 42],
    [49, 36],
    [80, 95],
  ][land];
  const models = [instance(g.finish())];
  for (let i = 0; i < 2; i++) {
    const mesh = planting(byId(border[i]));
    for (const side of [-1, 1])
      for (let j = 0; j < 3; j++) {
        models.push(
          instance(
            mesh,
            [side * (2.35 + i * 0.43), 0, -1.7 - j * 3.9 + i * 0.87],
            j * 1.4,
            gray(i ? 0.84 : 1.24),
          ),
        );
      }
  }
  return models;
}
