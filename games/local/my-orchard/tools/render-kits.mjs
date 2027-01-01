// pnpm exec tsx tools/render-kits.mjs
// Orthographic snapshots of the construction meshes and the action buttons
// share a single atlas. Only the SVG buttons use the Playwright renderer.
import { renderSigns } from './paint-signs.mjs';
import { symbols, tilePixels, atlasColumns } from '../creator/Signs.ts';
import { crc32, deflateSync } from 'node:zlib';
import { writeFile } from 'node:fs/promises';
import { plans } from '../creator/Builder.ts';
import { carpentry } from '../creator/Timber.ts';
import { draft, tile } from '../creator/Joinery.ts';
import { add, rot, dot, unit, cross } from '../creator/Geometry.ts';

const size = tilePixels,
  aa = 3,
  w = size * aa;
const width = atlasColumns * size,
  height = Math.ceil(symbols.length / atlasColumns) * size;
const raw = Buffer.alloc(height * (4 * width + 1));
function u32(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}
function chunk(tag, bytes) {
  const data = Buffer.concat([Buffer.from(tag), bytes]);
  return Buffer.concat([u32(bytes.length), data, u32(crc32(data))]);
}
function tileAt(buffer, index) {
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const pixel =
        (width * 4 + 1) * (y + Math.floor(index / atlasColumns) * size) +
        (x + (index % atlasColumns) * size) * 4 +
        1;
      const mix = [0, 0, 0];
      let n = 0;
      for (let j = 0; j < aa; j++)
        for (let i = 0; i < aa; i++) {
          const c = buffer[(aa * y + j) * w + aa * x + i];
          if (c) {
            for (let k = 0; k < 3; k++) mix[k] += c[k];
            n++;
          }
        }
      if (!n) continue;
      for (let k = 0; k < 3; k++)
        raw[pixel + k] = Math.min(255, Math.round((mix[k] * 16) / n) * 16);
      raw[pixel + 3] = Math.round((n * 255) / (aa * aa));
    }
}
function render(plan) {
  const dir = unit([0.52, plan.cells[0][2] < 6 && plan.cells.length === 1 ? 1.14 : 0.59, 1]);
  const right = unit(cross([0, 1, 0], dir)),
    up = cross(dir, right);
  const light = unit([-0.38, 0.83, 0.46]);
  const vertices = [],
    faces = [];
  for (const p of draft(plan.cells, 0, 0)) {
    const {
      positions: pos,
      colors,
      indices16,
      normals: n,
    } = carpentry(p.k, p.c, true, true, true)[0];
    const first = vertices.length;
    for (let i = 0; i < pos.length; i += 3) {
      const a = add(rot(pos.subarray(i, i + 3), (p.r * Math.PI) / 2), [tile * p.x, 0, tile * p.z]);
      const normal = rot(n.subarray(i, i + 3), (p.r * Math.PI) / 2);
      const shade = 0.64 + 0.5 * dot(normal, light);
      vertices.push([
        dot(a, right),
        -dot(a, up),
        dot(a, dir),
        [...colors.subarray((i * 4) / 3, (i * 4) / 3 + 3)].map((v) => v * shade),
      ]);
    }
    for (let i = 0; i < indices16.length; i += 3)
      faces.push([first + indices16[i], first + indices16[i + 1], first + indices16[i + 2]]);
  }
  const span = (k) =>
    vertices.reduce(([a, b], v) => [Math.min(a, v[k]), Math.max(b, v[k])], [Infinity, -Infinity]);
  const [x0, x1] = span(0),
    [y0, y1] = span(1);
  const scale = (w - 9) / Math.max(x1 - x0, y1 - y0);
  for (const p of vertices) {
    p[0] = (p[0] - (x0 + x1) * 0.5) * scale + w / 2;
    p[1] = (p[1] - (y0 + y1) * 0.5) * scale + w / 2;
  }
  const depth = new Float32Array(w * w).fill(-Infinity),
    colours = [];
  for (const face of faces) {
    const [a, b, c] = face.map((i) => vertices[i]);
    const det = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (Math.abs(det) < 0.00001) continue;
    const maxX = Math.max(a[0], b[0], c[0]),
      maxY = Math.max(a[1], b[1], c[1]);
    for (let y = Math.ceil(Math.min(a[1], b[1], c[1])); y <= maxY; y++)
      for (let x = Math.ceil(Math.min(a[0], b[0], c[0])); x <= maxX; x++) {
        const v = ((x - a[0]) * (c[1] - a[1]) - (y - a[1]) * (c[0] - a[0])) / det;
        const t = ((y - a[1]) * (b[0] - a[0]) - (x - a[0]) * (b[1] - a[1])) / det;
        const u = 1 - v - t;
        if (u < 0 || v < 0 || t < 0) continue;
        const z = u * a[2] + v * b[2] + t * c[2],
          i = y * w + x;
        if (z <= depth[i]) continue;
        depth[i] = z;
        colours[i] = a[3].map((c0, j) => Math.max(0, u * c0 + v * b[3][j] + t * c[3][j]));
      }
  }
  return colours;
}
if (plans.length !== 36) throw Error('Check the placement of the plan tiles');
for (const [i, plan] of plans.entries()) tileAt(render(plan), i);
const pixels = await renderSigns();
const start = (plans.length / atlasColumns) * size;
for (let y = start; y < height; y++) {
  const i = (y - start) * width * 4;
  for (let k = 0; k < width * 4; k++)
    raw[y * (width * 4 + 1) + k + 1] = Math.min(255, Math.round(pixels[i + k] / 8) * 8);
}
const png = Buffer.concat([
  Buffer.from('89504e470d0a1a0a', 'hex'),
  chunk('IHDR', Buffer.concat([u32(width), u32(height), Buffer.from([8, 6, 0, 0, 0])])),
  chunk('IDAT', deflateSync(raw, { level: 9 })),
  chunk('IEND', Buffer.alloc(0)),
]);
await writeFile(new URL('../creator/art/signs.png', import.meta.url), png);
console.log(symbols.length + ' icons, ' + png.length + ' bytes');
