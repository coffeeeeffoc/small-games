import {
  HZ,
  along,
  atZ,
  between,
  curbAt,
  distance,
  flights,
  heading,
  lip,
  locate,
  paths,
  projection,
  route,
  walkable,
  shore,
  wrap,
  zhongshan,
} from './trail.mjs';

// The closest centre line can be on the other side of a road or wall.
// Preserve the mission graph and add a reachable approach only for roaming.
export function walkingRoute(from, to) {
  const line = route(from, to);
  if (line.length < 2 || walkable(from, line[1])) return line;
  const near = paths
    .map((e) => projection(from, e))
    .filter((hit) => hit.d < 55)
    .sort((a, b) => a.d - b.d);
  for (const hit of near) {
    const { edge, t } = hit;
    for (const offset of [0, 3, -3, 9, -9]) {
      const k = t + offset / edge.length;
      if (k < 0 || k > 1) continue;
      const join = offset ? between(edge.a, edge.b, k) : hit.foot;
      if (distance(from, join) < 0.05 || !walkable(from, join)) continue;
      return [from, ...route(join, to)];
    }
  }
  // A trunk or lamp directly in front of the walker can hide every
  // approach. Try a short sidestep before joining the nearest trail.
  for (const { foot, d } of near) {
    if (d < 0.1) continue;
    for (const side of [-2, 2, -4, 4]) {
      const via = {
        x: from.x - (side * (foot.z - from.z)) / d,
        z: from.z + (side * (foot.x - from.x)) / d,
      };
      if (walkable(from, via) && walkable(via, foot)) return [from, via, ...route(foot, to)];
    }
  }
  return line;
}

export function walkingAim(path) {
  const next = along(path, 11);
  // Do not cut a tight corner across traffic or through a stair rail.
  if (path.length > 2 && distance(path[0], path[1]) < 11 && !walkable(path[0], next))
    return path[1];
  return next;
}

const obstacles = {
  tree: '前方有树，请从旁边绕行',
  lamp: '灯柱挡路，请从旁边绕行',
  post: '路杆挡路，请从旁边绕行',
  seat: '前方有长椅，请从旁边绕行',
  sculpture: '前方是雕像，请绕行',
  obelisk: '前方是纪念塔，请绕行',
  bull: '前方是铜牛，请绕行',
  tower: '前方是信号台，请绕行',
  river: '已到江边，请沿栏杆走',
  handrail: '有扶手，请从台阶两端绕行',
};
const crossings = paths.filter((e) => e.type === 'crossing');
const stairs = paths.filter((e) => e.type === 'stairs' || e.type === 'plaza');

// Aim at the mouth of the crossing on the player's side. A projection
// onto the full zebra line can land in traffic, or behind the player on
// a diagonal approach (notably the south side of Chen Yi Square).
function entrances(side) {
  const targets = [];
  const offset = (p) => p.x - curbAt(p.z, side);
  for (const { a, b } of crossings) {
    if (a.z < -625 || a.z > 476 || offset(a) * offset(b) > 0) continue;
    let west = offset(a) < 0 ? a : b;
    let east = west === a ? b : a;
    for (let i = 0; i < 12; i++) {
      const mid = between(west, east, 0.5);
      if (offset(mid) < 0) west = mid;
      else east = mid;
    }
    targets.push(side < 0 ? west : east);
  }
  return targets;
}
const west = entrances(-1),
  east = entrances(1);
function guide(cam, targets, label) {
  let nearest;
  for (const foot of targets) {
    const d = distance(cam, foot);
    if (!nearest || d < nearest.d) nearest = { foot, d };
  }
  const angle = wrap(heading(cam, nearest.foot) - cam.yaw);
  const index = (Math.round((angle * 4) / Math.PI) + 8) % 8;
  const side = ['前方', '右前方', '右侧', '右后方', '后方', '左后方', '左侧', '左前方'][index];
  return { text: label, sub: side + '约 ' + Math.ceil(nearest.d) + ' 米', angle };
}

export function walkingHint(cam, input, barrier) {
  if (obstacles[barrier]) return { text: obstacles[barrier] };
  const { x, z } = cam;
  const edge = locate(cam).edge;
  if (edge.type === 'bridge') return { text: '桥侧有护栏，请沿人行道走' };
  if (z >= -458 && x > shore(z) - 4 && input.x > 0) return { text: obstacles.river };
  const road = atZ(zhongshan, z);
  if (Math.abs(x - road) < 26 && z >= -620 && z <= 475) {
    if (edge.type === 'crossing' && Math.abs(x - road) < Math.abs(curbAt(z, 1) - road) + 0.05)
      return { text: '请沿斑马线直行过街' };
    if ((road - x) * input.x > 0) return guide(cam, x < road ? west : east, '过街请走斑马线');
  }
  if (z >= -400 && z < 456 && Math.abs(x - lip(z) + 4) < 10)
    return guide(
      cam,
      [
        ...stairs.map((e) => projection(cam, e).foot),
        ...flights.map((f) => ({ x: lip(f.z) - (x < lip(z) ? 8 : 0), z: f.z })),
      ],
      '高差处请走台阶',
    );
  if (edge.type === 'crossing') return { text: '请沿斑马线直行过街' };
  if (edge.type === 'park') return { text: '已到步道边缘，请沿园路走' };
  if (edge.type === 'pedestrian') return { text: '已到步行街边缘，请沿街走' };
  return { text: '已到步行区边缘，打开街区图查看路线' };
}

// Measure progress along the intended heading. A tiny sideways drift on a
// curved edge must not hide a blockage. Release leaves time to read it.
export function walkingFeedback(a, from, input, ticks, barrier) {
  const s = a.session;
  const cam = s.run.cam;
  const force = Math.hypot(input.x, input.z);
  if (s.fixed || s.run.hiding || !force) {
    if (s.fixed || s.run.hiding || a.clock >= s.barrier?.until) s.barrier = null;
    return;
  }
  const progress = ((cam.x - from.x) * input.x + (cam.z - from.z) * input.z) / force;
  const expected = ((input.sprint ? 6.2 : 3.45) * Math.min(1, force) * ticks) / HZ;
  if (!barrier || progress > expected * 0.79) {
    if (distance(from, cam) > 0.0001) s.barrier = null;
    return;
  }
  const hint = walkingHint(cam, input, barrier);
  if (s.barrier?.text !== hint.text)
    a.host.announce([hint.text, hint.sub].filter(Boolean).join('，'));
  s.barrier = { ...hint, until: a.clock + 1.45 };
}
