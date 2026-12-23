import assert from 'node:assert/strict';
import { test } from 'node:test';
import { styles } from '../src/night/attire.ts';
import { castBuild } from '../src/night/gait.ts';
import { pedestrians } from '../src/night/pedestrians.ts';
import { Geometry, type Walker } from '../src/night/street.ts';
import { visitor } from '../src/night/wardrobe.ts';
import { footLevel } from '../src/night/furniture.ts';
import { nodes } from '../src/night/trail.mjs';

const span = [1.03, 0.476];
const origin = nodes.view;

// A sealed sleeve can still look detached. Require a single component
// reaching both upper arms from the collar, and scan its projected outline
// just below the shoulder from the player's side of the street.
function inspect(g: Geometry, p: Walker, range: number) {
  const { size, build } = p.coat === undefined ? visitor(p.id) : castBuild(p.id, p.coat);
  const scale = size * build;
  const [cx, back] = styles[p.coat ?? visitor(p.id).outfit];
  const mesh = g.values,
    base = footLevel(p);
  const connections = new Map<string, Set<string>>();
  const marks = new Map<string, number>();
  const spans: [number, number][] = [];
  const u = Math.sin(p.yaw),
    v = Math.cos(p.yaw);
  const height = 1.366;
  // Sweep across the shoulder girdle only, not the projecting hand or elbow.
  const limit = 0.201 * scale * Math.abs(v) + 0.066 * size * Math.abs(u);
  for (let i = 0; i < mesh.length; i += 27) {
    const kind = mesh[i + 8];
    if (p.coat === undefined ? kind <= 27 || kind >= 47 : kind !== 1) continue;
    // The raised forearm of a pointing visitor can legitimately be separate.
    const row = Math.min(mesh[i + 7], mesh[i + 16], mesh[i + 25]) * 1024;
    if ((row > back ? row - back : row) > 141) continue;
    if (Math.max(mesh[i + 1], mesh[i + 10], mesh[i + 19]) < base + size * 1.1) continue;
    const tri: string[] = [],
      cut: number[] = [];
    for (let j = 0; j < 3; j++) {
      const a = i + j * 9,
        b = i + ((j + 1) % 3) * 9;
      const x = mesh[a] - origin.x,
        z = mesh[a + 2] - origin.z;
      const y = (mesh[a + 1] - base) / size,
        h = (mesh[b + 1] - base) / size;
      const across = (u * x - v * z) / scale;
      const key = mesh[a] + ',' + mesh[a + 1] + ',' + mesh[a + 2];
      tri.push(key);
      if (Math.abs(across) < 0.065 && y > 1.395) marks.set(key, 1);
      // Track the upper sleeve by its pattern piece. A raised hand or a
      // pronounced lean can move the whole sleeve inside the usual width.
      const v0 = mesh[a + 7] * 1024;
      const row = v0 > back ? v0 - back : v0;
      if (row >= 132 && row <= 178 && Math.abs(mesh[a + 6] * 1536 - cx) > 46 && y > 1.12)
        marks.set(key, across > 0 ? 2 : 4);
      if (y <= height !== h <= height)
        cut.push(z + ((mesh[b + 2] - mesh[a + 2]) * (height - y)) / (h - y));
    }
    for (const key of tri) {
      const edges = connections.get(key) ?? new Set<string>();
      for (const other of tri) edges.add(other);
      connections.set(key, edges);
    }
    if (cut.length === 2) spans.push([Math.min(...cut), Math.max(...cut)]);
  }
  let joined = false;
  for (const start of connections.keys()) {
    let coverage = 0;
    const queue = [start];
    while (queue.length) {
      const point = queue.pop()!;
      const links = connections.get(point);
      if (!links) continue;
      coverage |= marks.get(point) ?? 0;
      connections.delete(point);
      queue.push(...links);
    }
    if (coverage === 7) joined = true;
  }
  const label = 'id ' + p.id + ' at ' + range + ' m / ' + p.yaw.toFixed(2);
  assert.ok(joined, 'detached sleeve ' + label);
  spans.sort((a, b) => a[0] - b[0]);
  assert.ok(spans.length > 4, 'missing shoulder ' + label);
  let right = spans[0][0];
  for (const [low, high] of spans) {
    assert.ok(
      low <= -limit || right >= limit || low - right < 0.001,
      'open silhouette ' + label + ' gap ' + (low - right).toFixed(3),
    );
    right = Math.max(high, right);
  }
  assert.ok(right - spans[0][0] > size * 0.159, 'thin shoulder ' + label);
}

test('西装和各款路人外套从衣领缝到两袖，转身、持物和远近切换时肩线没有空隙', () => {
  const g = new Geometry();
  // The grey-haired suit, the six campaign coats and a mix of packs,
  // raised arms, phones and hands in pockets. 1034 raises her left arm.
  const cast = [
    211,
    101,
    102,
    103,
    104,
    105,
    106,
    ...Array.from({ length: 24 }, (_, i) => 1000 + i),
    1026,
    1027,
    1034,
    1054,
    1060,
    1065,
    1071,
    1078,
    1079,
  ];
  for (const range of [2.5, 6, 9, 19, 31.98]) {
    const cam = { ...origin, x: origin.x + range, yaw: Math.PI, pitch: 0, zoom: 1 };
    for (const id of cast)
      for (let i = 0; i < 8; i++) {
        const actor: Walker = {
          ...origin,
          id,
          yaw: i * Math.PI * 0.25,
          metres: i * 0.161,
          companion: 1,
          overlook: true,
          ...(id < 1000 ? { coat: id === 211 ? 2 : id - 101, passing: true } : {}),
        };
        g.reset();
        pedestrians(g, cam, [actor], span, i * 1.37);
        inspect(g, actor, range);
      }
  }
});
