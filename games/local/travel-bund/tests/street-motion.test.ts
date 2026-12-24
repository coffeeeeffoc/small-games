import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Controls, pad } from '../src/night/controls.mjs';
import { Geometry } from '../src/night/street.ts';
import { trafficSheet, vehicle } from '../src/night/vehicles.ts';
import {
  walkingAim,
  walkingFeedback,
  walkingHint,
  walkingRoute,
} from '../src/night/wayfinding.mjs';
import {
  HZ,
  camera,
  curbAt,
  distance,
  flights,
  heading,
  paths,
  walkable,
  lamps,
  lip,
  nodes,
  run,
  shore,
  stairRails,
  start,
  walk,
} from '../src/night/trail.mjs';

test('轿车、出租车和公交在远近两档都有独立前脸、车尾和侧窗，正反车道一致', () => {
  for (const dir of [1, -1])
    for (const type of [0, 1, 2])
      for (const x of [10, 80]) {
        const g = new Geometry();
        g.offset = 0.74;
        vehicle(g, camera({ x, z: 0 }), { x: 0, z: 0, yaw: 0 }, type, dir);
        const v = g.values;
        assert(v.every(Number.isFinite));
        const ends = [new Set<number>(), new Set<number>()];
        let sides = 0;
        for (let i = 0; i < v.length; i += 9) {
          if (v[i + 8] !== 8) continue;
          const u = v[i + 6],
            y = v[i + 7];
          assert(u >= 0 && u <= 1 && y >= 0 && y <= 1);
          if (y * trafficSheet.height < trafficSheet.top) {
            sides++;
            continue;
          }
          assert(v[i + 1] > g.offset);
          const rear = v[i] * dir < 0;
          assert.equal(u > 0.5, rear);
          ends[Number(rear)].add(y);
        }
        assert(sides >= 36);
        assert(ends.every((rows) => rows.size >= (x < 48 ? 8 : 4)));
      }
});

test('南京东路两侧都能走到路缘，沿指引横移后能从斑马线过街', () => {
  for (const [id, dx, turn] of [
    ['nanjing', 1, -1],
    ['chen', -1, 1],
  ] as const) {
    const cam = camera(id);
    const barrier = walk(cam, dx, 0, 6, false, true);
    assert.equal(barrier, 'edge');
    assert(Math.abs(cam.x - curbAt(cam.z, -dx)) < 0.01);
    const hint = walkingHint(cam, { x: dx, z: 0 }, barrier);
    assert.match(hint.text, /斑马线/);
    assert.equal(Math.sign(hint.angle), turn);
    assert.match(hint.sub, turn < 0 ? /左侧约 21 米/ : /右侧约 19 米/);
    assert.equal(walk(cam, 0, turn, (turn < 0 ? 21 : 19) / 3.45, false, true), undefined);
    walk(cam, dx, 0, 8, false, true);
    assert((cam.x - curbAt(cam.z, dx)) * dx > 1);
  }
});

test('地面箭头能从新开放的路缘和挡墙下接回可行走路线，不横穿车道或高差', () => {
  for (const e of paths) assert(walkable(e.a, e.b), e.a.id + ' to ' + e.b.id);
  for (const [from, to] of [
    ['guild', 'clock'],
    ['jiuS', 'view'],
    ['nanjing', 'view'],
    ['view', 'nanjing'],
  ]) {
    const cam = camera(from);
    if (from === 'jiuS') walk(cam, 0, -1, 1.45, false, true);
    walk(cam, from === 'guild' ? -1 : 1, 0, 10, false, true);
    for (let i = 0; i < 300 && distance(cam, nodes[to]) >= 3.35; i++) {
      const line = walkingRoute(cam, to);
      const next = walkingAim(line);
      assert(walkable(cam, next), from + ' approaching ' + to);
      const yaw = heading(cam, next);
      walk(cam, Math.cos(yaw), Math.sin(yaw), 0.18, false, true);
    }
    assert(distance(cam, nodes[to]) < 3.35, from + ' reached ' + to);
  }
});

test('路线起步能绕过近处树干，沿江不会被前方灯柱拦下', () => {
  const tree = camera({ x: curbAt(-389, 1) + 0.7, z: -389 });
  const lamp = camera({ x: -350.997, z: -43.35 });
  for (const [cam, to] of [
    [tree, 'parkLook'],
    [lamp, 'clock'],
  ] as const) {
    const line = walkingRoute(cam, to);
    assert(walkable(cam, walkingAim(line)));
    assert(line.slice(1).every((p: typeof cam, i: number) => walkable(line[i], p)));
  }
});

test('黄浦公园与延安路口的短箭头与整段引路检查相同的拐角', () => {
  for (const [x, z, id] of [
    [-273.0277, 397.2919, 'mast'],
    [-356.9707, -407.9418, 'suzhou'],
  ] as const) {
    const from = camera({ x, z }),
      line = walkingRoute(from, id);
    assert(walkable(from, walkingAim(line)));
  }
});

test('自由漫游放宽到人行道，任务回放仍按原有走廊限制位置', () => {
  const base = camera('nanjing');
  walk(base, 1, 0, 5);
  assert(Math.abs(base.x + 440.9) < 0.01);
  const s = start({ mode: 'free' });
  s.cam = camera('nanjing');
  assert.equal(run(s, { x: 1, z: 0, yaw: 0, pitch: 0, zoom: 1 }, 5 * HZ), 'edge');
  assert(s.cam.x > base.x + 5);
  assert.equal(s.tick, 5 * HZ);
  for (const side of [-1, 1]) {
    const p = camera('view');
    assert.equal(walk(p, 0, side, 5, false, true), undefined);
    assert(distance(p, nodes.view) > 17);
  }
});

test('可见梯段均可登临，扶手、江边和路灯提示准确，绕开后继续走', () => {
  for (const { z } of flights) {
    const cam = camera({ x: lip(z) - 10, z });
    walk(cam, 1, 0, 3.7, false, true);
    assert(cam.x > lip(z) + 2, 'stairs at ' + z);
  }
  for (const z of stairRails) {
    const p = camera({ x: lip(z) - 4, z: z - 1 });
    assert.equal(walk(p, 0, 1, 1, false, true), 'handrail');
    assert(p.z < z && p.z > z - 0.3);
    assert.equal(walk(p, 1, 0, 1.5, false, true), undefined);
    walk(p, 0, 1, 0.3, false, true);
    assert(p.z > z);
  }
  const edge = camera('view');
  const barrier = walk(edge, 1, 0, 4, false, true);
  assert.match(walkingHint(edge, { x: 1, z: 0 }, barrier).text, /江边/);
  assert(Math.abs(edge.x - shore(edge.z) + 0.68) < 0.001);
  const lamp = lamps.find((l) => l.z > -200 && l.z < 0);
  const cam = camera({ x: lamp.x - 1.2, z: lamp.z });
  assert.equal(walk(cam, 1, 0, 1, false, true), 'lamp');
  assert.match(walkingHint(cam, { x: 1, z: 0 }, 'lamp').text, /灯柱/);
});

test('连续顶着路缘只播报一次，松手短暂保留，退回人行道立即消失', () => {
  const cam = camera({ x: curbAt(-210, -1), z: -210 });
  const messages: string[] = [];
  const a = {
    clock: 1,
    session: { run: { cam }, barrier: null },
    host: { announce: (s: string) => messages.push(s) },
  };
  const push = (x: number) => {
    const before = { ...cam };
    const barrier = walk(cam, x, 0, 0.1, false, true);
    walkingFeedback(a, before, { x, z: 0 }, 12, barrier);
  };
  push(1);
  push(1);
  push(0);
  assert.equal(messages.length, 1);
  assert.match(messages[0], /斑马线/);
  assert(a.session.barrier);
  push(-1);
  assert(!a.session.barrier);
  push(1);
  push(1);
  a.clock += 1.5;
  push(0);
  assert(!a.session.barrier);
});

function controller() {
  const app = {
    rooms: {},
    zoom(n: number) {
      this.session.run.cam.zoom = n;
    },
    playing: true,
    session: { run: { def: { mode: 'free' }, cam: camera('view') } },
    size: { h: 388 },
    u: { items: [] },
    view: {},
    sound: { wake() {}, play() {} },
    settings: { sensitivity: 1 },
    clock: 0,
    dirty() {},
  };
  return new Controls(app);
}

test('轻触位置短显但不走动，摇杆跟手，取消与切页不留残余输入', () => {
  const c = controller();
  c.down(9, 660, 215);
  c.up(9, 660, 215);
  assert.equal(c.tap.cx, 660);
  assert.equal(c.input(0.05).z, 0);
  c.down(1, 525, 122);
  c.move(1, 518, 122);
  assert(c.input(0.02).z < -0.1);
  c.down(2, 362, 204);
  c.move(2, 452, 204);
  assert(c.input(0.02).yaw > 0.2);
  c.up(1, 518, 122, true);
  assert.equal(c.input(0.02).z, 0);
  c.reset();
  const base = pad(388);
  c.down(7, base.x + 16, base.y);
  assert(c.joy.dx > 0 && c.joy.dx < 0.5);
  c.move(7, base.x, base.y);
  assert.equal(c.joy.dx, 0);
  c.up(7, base.x, base.y);
  c.down(4, base.x - 39, base.y);
  assert.equal(c.joy.dx, -1);
  c.move(4, base.x + 36, base.y + 2);
  assert.equal(c.joy.dx, 1);
  assert.equal(c.joy.dy, 0);
  c.reset();
  assert.equal(c.pointers.size, 0);
  assert(!c.joy && !c.tap);
});

test('固定摇杆优先于背后物证，屏幕其他位置点按调查、拖动行走', () => {
  const c = controller();
  let picked = 0;
  c.a.u.items = [
    { id: 'case-item', x: 44, y: 276, w: 74, h: 73, fn: () => picked++ },
    { id: 'item-0', x: 384, y: 112, w: 90, h: 80, fn: () => picked++ },
  ];
  c.down(1, 82, 308);
  c.move(1, 125, 308);
  assert.equal(c.joy.dx, 1);
  c.up(1, 82, 308);
  c.down(2, 408, 126);
  c.move(2, 451, 126);
  assert.equal(c.joy.dx, 1);
  c.up(2, 451, 126);
  assert.equal(picked, 0);
  c.down(3, 408, 126);
  c.up(3, 408, 126);
  assert.equal(picked, 1);
});

test('捏合后保留一根手指再捏合不会误走，仍能用左下角起步', () => {
  const c = controller();
  c.down(1, 341, 192);
  c.down(2, 455, 192);
  c.move(2, 525, 192);
  c.up(2, 525, 192);
  const first = c.input(0.02).zoom;
  c.down(3, 450, 192);
  c.move(3, 500, 192);
  assert(c.input(0.02).zoom > first);
  assert(!c.joy);
  c.up(3, 500, 192);
  c.down(4, 123, 308);
  assert.equal(c.joy.dx, 1);
});
