import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
import * as route from '../assets/scripts/core/route.ts';
import * as simulation from '../assets/scripts/core/simulation.ts';
import { createHash } from 'node:crypto';

async function compile(file, result, bindings) {
  const code = stripTypeScriptTypes(await readFile(new URL(file, import.meta.url), 'utf8'))
    .replace(/^import [\s\S]*?from '[^']+';\s*/gm, '')
    .replace(/^export /gm, '');
  return new Function(...Object.keys(bindings), code + `;return ${result}`)(
    ...Object.values(bindings),
  );
}

async function geometry() {
  const { Batch, rgb } = await compile('../assets/scripts/Geometry.ts', '{ Batch, rgb }', {
    cc: {},
  });
  const Sculpt = await compile('../assets/scripts/Sculpt.ts', 'Sculpt', { Batch, rgb });
  const { cargoMesh, cargoShadow } = await compile(
    '../assets/scripts/Cargo.ts',
    '{cargoMesh,cargoShadow}',
    { Sculpt, rgb },
  );
  const harborProp = await compile('../assets/scripts/HarborProps.ts', 'harborProp', {
    Sculpt,
    rgb,
    ...route,
  });
  const waterfront = await compile('../assets/scripts/Waterfront.ts', 'waterfront', {
    Sculpt,
    Batch,
    rgb,
    harborProp,
    ...route,
  });
  return { Batch, rgb, cargoMesh, cargoShadow, waterfront, harborProp };
}

test('street vertex buffers preserve all triangle attributes across the 16-bit draw limit', async () => {
  const draws = [];
  const cc = {
    Node: class {
      addChild() {}
      addComponent() {
        return { setMaterial() {} };
      }
    },
    Mesh: class {
      reset(mesh) {
        draws.push(mesh);
      }
    },
    Vec3: class {
      constructor(x, y, z) {
        Object.assign(this, { x, y, z });
      }
    },
    gfx: { Format: {}, Attribute: class {}, PrimitiveMode: { TRIANGLE_LIST: 4 } },
  };
  const Batch = await compile('../assets/scripts/Geometry.ts', 'Batch', { cc });
  const batch = new Batch();
  for (let i = 0; i < 16386; i++) {
    const n = i * 4;
    batch.quad(
      [
        [n, 0, 0],
        [n + 1, 0, 0],
        [n + 2, 1, 0],
        [n + 3, 1, 0],
      ],
      [1, 0.25, 0.5, 1],
      [0, 0, 1],
    );
    if (i === 0) {
      batch.node('small', new cc.Node(), {});
      assert.equal(draws.length, 1);
      assert.deepEqual(
        Array.from(new Float32Array(draws.pop().data.buffer, 2 * 48, 12)),
        [2, 1, 0, 0, 0, 1, 1, 0.25, 0.5, 1, 1, 1],
      );
    }
  }
  batch.node('street', new cc.Node(), {});
  assert.equal(draws.length, 2);
  let offset = 0;
  for (const { struct, data } of draws) {
    const { view } = struct.vertexBundles[0],
      indices = struct.primitives[0].indexView;
    assert.ok(view.count < 65535);
    assert.equal(view.stride, 48);
    assert.equal(indices.offset, view.length);
    assert.equal(indices.stride, 2);
    assert.equal(indices.count % 3, 0);
    const vertices = new Float32Array(data.buffer, 0, view.count * 12);
    for (const i of new Uint16Array(data.buffer, indices.offset, indices.count)) {
      const original = batch.data.indices[offset++];
      assert.equal(vertices[i * 12], original);
      assert.equal(vertices[i * 12 + 5], 1);
      assert.equal(vertices[i * 12 + 7], 0.25);
      assert.equal(vertices[i * 12 + 11], batch.data.uvs[original * 2 + 1]);
    }
  }
  assert.equal(offset, batch.data.indices.length);
});

test('a beam in a parallel lane cannot reverse the jump cue for a trench', async () => {
  const routeCue = await compile('../assets/scripts/Play.ts', 'routeCue', {
    ...route,
    light: '#fff',
  });
  const run = simulation.createRun({ seed: 113, departure: 'old-town' });
  run.obstacles = route.waveAt(5, run.seed, run.departure);
  assert.deepEqual(
    run.obstacles.map((o) => [o.lane, o.type]),
    [
      [2, 'beam'],
      [0, 'gap'],
    ],
  );
  run.s = run.obstacles[0].at - run.speed;
  run.lane = 0;
  const arrows = [],
    labels = [];
  routeCue(
    {
      h: 844,
      t: 0,
      disc() {},
      box() {},
      glyph: (s) => arrows.push(s),
      text: (s) => labels.push(s),
    },
    { run },
  );
  assert.deepEqual(labels, ['沟壑']);
  assert.deepEqual(arrows, ['jump', 'jump']);
});

test('real road mesh removes trench surfaces and contains recessed floors across streets and chunk edges', async () => {
  const assets = await geometry();
  const { Batch } = assets;
  const meshes = new Map();
  Batch.prototype.node = function (name) {
    meshes.set(name, this.data);
  };
  class Node {
    addChild() {}
  }
  const World = await compile('../assets/scripts/World.ts', 'World', {
    cc: { Node, Color: class {} },
    ...assets,
    ...route,
    ...simulation,
  });
  const world = Object.create(World.prototype);
  world.root = new Node();
  world.art = JSON.parse(
    await readFile(new URL('../assets/resources/art/city-models.json', import.meta.url)),
  );
  const trianglesAt = (mesh, p) => {
    const hits = [];
    for (let i = 0; i < mesh.indices.length; i += 3) {
      const t = mesh.indices.slice(i, i + 3).map((n) => mesh.positions.slice(n * 3, n * 3 + 3));
      const cross = (a, b, x, z) => (b[0] - a[0]) * (z - a[2]) - (b[2] - a[2]) * (x - a[0]);
      if (Math.abs(cross(t[0], t[1], t[2][0], t[2][2])) < 1e-7) continue;
      const sides = t.map((v, j) => cross(v, t[(j + 1) % 3], p.x, p.z));
      if (sides.every((v) => v >= -1e-6) || sides.every((v) => v <= 1e-6)) hits.push(t);
    }
    return hits;
  };
  let checked = 0,
    seam = false;
  for (const departure of route.DISTRICTS)
    for (let wave = 4; wave < 70; wave++) {
      const obstacles = route.waveAt(wave, 15, departure);
      for (const gap of obstacles.filter((o) => o.type === 'gap')) {
        const run = simulation.createRun({ seed: 15, departure });
        for (const offset of [-1.8, 0, 1.8]) {
          const s = gap.at + offset;
          world.chunk(Math.floor(s / 40), run);
          const p = route.lanePosition(s, gap.lane, run.seed, departure);
          assert.equal(
            trianglesAt(meshes.get('Paved road'), p).length,
            0,
            `paving covers ${gap.id}/${departure}/${offset}`,
          );
          assert.ok(
            trianglesAt(meshes.get('Architecture and props'), p).some((t) =>
              t.every((v) => v[1] < p.y - 1.3),
            ),
            'missing recessed floor',
          );
          const safe = [0, 1, 2].find(
            (lane) => !obstacles.some((o) => o.type === 'gap' && o.lane === lane),
          );
          assert.ok(
            trianglesAt(meshes.get('Paved road'), route.lanePosition(s, safe, run.seed, departure))
              .length > 0,
          );
        }
        seam ||= (gap.at + route.GAP.length / 2) % 40 === 0;
        checked++;
      }
    }
  assert.ok(checked >= 20);
  assert.ok(seam);
});

test('district scenery differs and obstacle variants retain silhouettes, clearance and a bounded cache', async () => {
  const assets = await geometry();
  const { Batch } = assets;
  const chunks = new Map();
  Batch.prototype.node = function (name) {
    chunks.set(name, this.data);
  };
  class Node {
    addChild() {}
  }
  const World = await compile('../assets/scripts/World.ts', 'World', {
    cc: { Node, Color: class {}, utils: { createMesh: (data) => data } },
    ...assets,
    ...route,
    ...simulation,
  });
  const world = Object.create(World.prototype);
  world.root = new Node();
  world.meshes = new Map();
  world.art = JSON.parse(
    await readFile(new URL('../assets/resources/art/city-models.json', import.meta.url)),
  );
  const fingerprint = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
  const architecture = new Set(),
    facades = new Set();
  const bounds = (mesh, axis) => {
    const values = mesh.positions.filter((_, i) => i % 3 === axis);
    return [Math.min(...values), Math.max(...values)];
  };
  for (const district of route.DISTRICTS) {
    world.chunk(0, simulation.createRun({ seed: 15, departure: district }));
    architecture.add(fingerprint(chunks.get('Architecture and props').positions));
    facades.add(fingerprint(chunks.get('Shop facades')));
    for (const type of route.OBSTACLE_TYPES.filter((type) => type !== 'gap')) {
      const variants = [];
      for (const variant of [0, 1, 2]) {
        const mesh = world.obstacleMesh(type, district, variant);
        assert.equal(world.obstacleMesh(type, district, variant), mesh);
        assert.ok(mesh.positions.every(Number.isFinite));
        for (const axis of [0, 1, 2]) {
          const original = bounds(world.art.meshes[type], axis);
          // The rolling barrel now pivots about its true centre on the X axis.
          const pivot = type === 'barrel' && axis === 1 ? (original[0] + original[1]) / 2 : 0;
          const base = original.map((n) => n - pivot);
          const actual = bounds(mesh, axis);
          assert.ok(
            actual[0] >= base[0] - 1e-5 && actual[1] <= base[1] + 1e-5,
            `${district}/${type}/${variant} exceeds original silhouette on axis ${axis} at ${actual} vs ${base}`,
          );
        }
        if (type === 'beam') {
          // Check the entire mesh, including the beam itself and every fitting.
          for (let i = 0; i < mesh.indices.length; i += 3) {
            const face = mesh.indices
              .slice(i, i + 3)
              .map((k) => mesh.positions.slice(k * 3, k * 3 + 3));
            assert.ok(
              face.every(([x]) => x <= -0.79) ||
                face.every(([x]) => x >= 0.79) ||
                face.every(([, y]) => y >= 1.25),
              'triangle crosses the slide tunnel',
            );
          }
        }
        variants.push(fingerprint(mesh));
      }
      assert.equal(new Set(variants).size, 3, `${district}/${type} variants should differ`);
    }
  }
  assert.equal(architecture.size, 3);
  assert.equal(facades.size, 3);
  assert.equal(world.meshes.size, 45);
});
