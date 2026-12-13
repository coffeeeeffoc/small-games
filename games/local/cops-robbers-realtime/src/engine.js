import { recordCheckpoint, SPRINT_MULTIPLIER } from './support.js';

const EPS = 1e-7;
export const BODY_GAP = 23;
export const CAPTURE_RADIUS = 68;
export const CAPTURE_SECONDS = 0.8;
export const ESCAPE_SECONDS = 1.2;
// Give a human time to redirect at a junction. Level IDs must not silently
// accelerate the computer to six coordinated replans per second.
export const PURSUIT_REPLAN_SECONDS = 1.2;
// Movement stops a few floating-point steps before body contact.
const EXIT_GUARD_GAP = BODY_GAP + 1e-4;

const pointDistance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const finitePoint = (p) => p && Number.isFinite(p.x) && Number.isFinite(p.y);

function buildGraph(level) {
  if (
    !Array.isArray(level.nodes) ||
    !level.nodes.length ||
    !level.nodes.every(finitePoint)
  ) {
    throw new Error("关卡需要有效的道路节点");
  }
  const nodes = level.nodes.map((p) => ({ x: p.x, y: p.y }));
  const adjacent = nodes.map(() => []);
  const edges = level.edges.map(([a, b], id) => {
    if (
      !Number.isInteger(a) ||
      !Number.isInteger(b) ||
      !nodes[a] ||
      !nodes[b] ||
      a === b
    ) {
      throw new Error("道路端点无效");
    }
    const length = pointDistance(nodes[a], nodes[b]);
    if (length < EPS) throw new Error("道路长度不能为零");
    adjacent[a].push({ node: b, edge: id, length });
    adjacent[b].push({ node: a, edge: id, length });
    return { a, b, length };
  });
  if (!edges.length || adjacent.some((links) => !links.length))
    throw new Error("道路节点必须相连");
  const distances = nodes.map((_, i) =>
    nodes.map((__, j) => (i === j ? 0 : Infinity)),
  );
  for (const { a, b, length } of edges) {
    distances[a][b] = Math.min(distances[a][b], length);
    distances[b][a] = Math.min(distances[b][a], length);
  }
  for (let k = 0; k < nodes.length; k++) {
    for (let i = 0; i < nodes.length; i++) {
      for (let j = 0; j < nodes.length; j++) {
        distances[i][j] = Math.min(
          distances[i][j],
          distances[i][k] + distances[k][j],
        );
      }
    }
  }
  if (distances[0].some((d) => !Number.isFinite(d)))
    throw new Error("道路必须连通");
  return { nodes, edges, adjacent, distances };
}

function edgePoint(graph, edge, t) {
  const segment = graph.edges[edge];
  const a = graph.nodes[segment.a];
  const b = graph.nodes[segment.b];
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, edge, t };
}

function nodePoint(graph, node) {
  if (!Number.isInteger(node) || !graph.nodes[node])
    throw new Error("角色出生点无效");
  const edge = graph.adjacent[node][0].edge;
  return edgePoint(graph, edge, graph.edges[edge].a === node ? 0 : 1);
}

function actorAt(graph, node, id) {
  return {
    ...nodePoint(graph, node),
    id,
    angle: 0,
    moving: false,
    blocked: false,
    routePoints: [],
    destination: null,
  };
}

export function createGame(level, { playerRole = "cop", ai = true, firstRole = null, orderRule = "standard" } = {}) {
  const graph = buildGraph(level);
  if (!level.cops?.length || !level.robbers?.length)
    throw new Error("关卡需要保安和小偷");
  if (
    level.exits !== undefined &&
    (!Array.isArray(level.exits) ||
      level.exits.some(
        (node) => !Number.isInteger(node) || !graph.nodes[node],
      ) ||
      new Set(level.exits).size !== level.exits.length)
  )
    throw new Error("逃脱出口必须是不同的有效道路节点");
  if (
    level.exitHoldSeconds !== undefined &&
    (!Number.isFinite(level.exitHoldSeconds) || level.exitHoldSeconds <= 0)
  )
    throw new Error("出口翻越时间必须大于零");
  const cops = level.cops.map((node, id) => actorAt(graph, node, id));
  const robbers = level.robbers.map((node, id) => ({
    ...actorAt(graph, node, id),
    caught: false,
    capture: 0,
    escaped: false,
    escapeProgress: 0,
    exitTarget: null,
    emotion: "smug",
    rethink: id * 0.07,
    lastTurn: -10,
  }));
  const speed = (n, fallback) =>
    Number.isFinite(n) && n > 0 && n <= 500 ? n : fallback;
  const game = {
    level,
    playerRole,
    firstRole,
    openingSeconds: firstRole ? 2 : 0,
    ai,
    orderRule: orderRule === "relay" ? "relay" : "standard",
    lastOrder: null,
    aiRethink: 0,
    graph,
    cops,
    robbers,
    exits: (level.exits ?? []).map((node) => ({
      ...nodePoint(graph, node),
      node,
    })),
    exitHoldSeconds: level.exitHoldSeconds ?? ESCAPE_SECONDS,
    time: 0,
    phase: "ready",
    events: [],
    policeSpeed: speed(level.policeSpeed, 102),
    robberSpeed: speed(level.robberSpeed, 108),
    seed: Number.isInteger(level.id) ? level.id + 1 : 1,
  };
  if (
    cops.some((cop) =>
      robbers.some((robber) => roadDistance(game, cop, robber) < BODY_GAP),
    )
  ) {
    throw new Error("保安和小偷出生点过近");
  }
  return game;
}

export function startGame(game) {
  if (game.phase !== "ready") return false;
  game.phase = "playing";
  return true;
}

export function pauseGame(game) {
  if (game.phase !== "playing") return false;
  game.phase = "paused";
  for (const actor of [...game.cops, ...game.robbers]) actor.moving = false;
  return true;
}

export function resumeGame(game) {
  if (game.phase !== "paused") return false;
  game.phase = "playing";
  return true;
}

export function roadTarget(game, point, maxDistance = 48) {
  if (!finitePoint(point) || !Number.isFinite(maxDistance) || maxDistance < 0)
    return null;
  let best = null;
  let distance = maxDistance;
  game.graph.edges.forEach(({ a, b }, edge) => {
    const start = game.graph.nodes[a];
    const end = game.graph.nodes[b];
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const t = Math.max(
      0,
      Math.min(
        1,
        ((point.x - start.x) * dx + (point.y - start.y) * dy) /
          (dx * dx + dy * dy),
      ),
    );
    const candidate = edgePoint(game.graph, edge, t);
    const d = pointDistance(point, candidate);
    if (d <= distance) {
      best = candidate;
      distance = d;
    }
  });
  return best;
}

function distanceToNode(game, p, node) {
  const { a, b, length } = game.graph.edges[p.edge];
  return Math.min(
    p.t * length + game.graph.distances[a][node],
    (1 - p.t) * length + game.graph.distances[b][node],
  );
}

export function roadDistance(game, p, q) {
  const { a, b, length } = game.graph.edges[q.edge];
  let result = Math.min(
    distanceToNode(game, p, a) + q.t * length,
    distanceToNode(game, p, b) + (1 - q.t) * length,
  );
  if (p.edge === q.edge)
    result = Math.min(result, Math.abs(p.t - q.t) * length);
  return result;
}

export function isExitBlocked(game, exit) {
  const entrance = game.graph.adjacent[exit.node];
  return game.cops.some((cop) => {
    const distance = roadDistance(game, cop, exit);
    if (distance <= EXIT_GUARD_GAP) return true;
    if (entrance.length !== 1 || distanceToNode(game, cop, entrance[0].node) > EXIT_GUARD_GAP)
      return false;
    // A guard at the alley mouth cannot stop a robber who already slipped past.
    return !game.robbers.some((robber) => !robber.caught && !robber.escaped &&
      robber.edge === entrance[0].edge && roadDistance(game, robber, exit) < distance);
  });
}

// Temporary route vertices preserve exact road positions when a command changes mid-edge.
function navigation(game, source, target, avoidCops, samples = false) {
  const { graph } = game;
  const vertices = graph.nodes.map((p) => ({ ...p }));
  const cuts = graph.edges.map(({ a, b }) => [
    { t: 0, id: a },
    { t: 1, id: b },
  ]);
  const blocked = new Set();
  const insert = (point) => {
    const list = cuts[point.edge];
    const existing = list.find((cut) => Math.abs(cut.t - point.t) < EPS);
    if (existing) return existing.id;
    const id = vertices.length;
    vertices.push({ ...point });
    list.push({ t: point.t, id });
    return id;
  };
  if (samples) {
    graph.edges.forEach(({ length }, edge) => {
      // ponytail: 70-unit AI choices; denser choices only if maps gain very short tactical alcoves.
      const count = Math.ceil(length / 70);
      for (let i = 1; i < count; i++) insert(edgePoint(graph, edge, i / count));
    });
  }
  if (avoidCops) {
    for (const cop of game.cops) {
      blocked.add(insert(cop));
      if (samples) {
        const gap = BODY_GAP / graph.edges[cop.edge].length;
        if (cop.t > gap) insert(edgePoint(graph, cop.edge, cop.t - gap));
        if (cop.t + gap < 1) insert(edgePoint(graph, cop.edge, cop.t + gap));
      }
    }
  }
  const from = insert(source);
  const to = target ? insert(target) : -1;
  if (avoidCops) {
    vertices.forEach((vertex, i) => {
      const point = vertex.edge === undefined ? nodePoint(graph, i) : vertex;
      if (nearestCop(game, point) < BODY_GAP - EPS) blocked.add(i);
    });
  }
  const adjacent = vertices.map(() => []);
  cuts.forEach((list, edge) => {
    list.sort((a, b) => a.t - b.t);
    for (let i = 1; i < list.length; i++) {
      const a = list[i - 1];
      const b = list[i];
      if (blocked.has(a.id) || blocked.has(b.id)) continue;
      const length = (b.t - a.t) * graph.edges[edge].length;
      adjacent[a.id].push({ node: b.id, length, edge });
      adjacent[b.id].push({ node: a.id, length, edge });
    }
  });
  const distances = vertices.map(() => Infinity);
  const previous = vertices.map(() => null);
  const visited = new Set();
  distances[from] = 0;
  for (;;) {
    let current = -1;
    let nearest = Infinity;
    for (let i = 0; i < vertices.length; i++) {
      if (!visited.has(i) && distances[i] < nearest) {
        current = i;
        nearest = distances[i];
      }
    }
    if (current < 0 || current === to) break;
    visited.add(current);
    for (const link of adjacent[current]) {
      const d = nearest + link.length;
      if (d < distances[link.node] - EPS) {
        distances[link.node] = d;
        previous[link.node] = { node: current, edge: link.edge };
      }
    }
  }
  return { vertices, adjacent, distances, previous, from, to };
}

function pathTo(game, network, target) {
  if (!Number.isFinite(network.distances[target])) return null;
  const path = [];
  for (let current = target; current !== network.from; ) {
    const previous = network.previous[current];
    if (!previous) return null;
    const vertex = network.vertices[current];
    const { a, b } = game.graph.edges[previous.edge];
    const start = game.graph.nodes[a];
    const end = game.graph.nodes[b];
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const t =
      ((vertex.x - start.x) * dx + (vertex.y - start.y) * dy) /
      (dx * dx + dy * dy);
    path.push(
      edgePoint(game.graph, previous.edge, Math.max(0, Math.min(1, t))),
    );
    current = previous.node;
  }
  return path.reverse();
}

// Reconstruct road positions from the public coordinates only. Do not simulate
// a second match or assume a destination for the other team. The graph stays
// fixed for a room and the server still validates the command on receipt.
export function createLivePreview(map) {
  const graph = buildGraph(map);
  const position = (actor) => roadTarget({ graph }, actor);
  return (view, index, point, role) => {
    const cops = view.cops.map(position);
    const robbers = view.robbers.map(position);
    if (cops.some(p => !p) || robbers.some(p => !p)) return null;
    const current = { graph, cops, robbers, phase: view.phase };
    return routePreview(current, index, point, role);
  };
}

export function routePreview(game, index, point, role = game.playerRole) {
  const cop = (role === "robber" ? game.robbers : game.cops)[index];
  const target = roadTarget(game, point);
  if (!cop || !target || game.phase !== "playing" || !canRelayOrder(game, role, index)) return null;
  const network = navigation(game, cop, target, role === "robber");
  const path = pathTo(game, network, network.to);
  return path ? [{ x: cop.x, y: cop.y }, ...path] : null;
}

const canCommand = (game, role) => game.phase === "playing" && (!game.firstRole || game.time + EPS >= game.openingSeconds || game.firstRole === role);

export function canRelayOrder(game, role, index) {
  if (game.orderRule !== "relay" || role !== game.playerRole) return true;
  const actors = role === "robber" ? game.robbers.filter(actor => !actor.caught && !actor.escaped) : game.cops;
  // The final runner must remain controllable after teammates are captured.
  return actors.length <= 1 || game.lastOrder !== index;
}
function recordOrder(game, role, index, path) {
  if (game.orderRule !== "relay" || role !== game.playerRole) return true;
  const actor = (role === "robber" ? game.robbers : game.cops)[index], end = path.at(-1);
  if (!end || Math.hypot(end.x - actor.x, end.y - actor.y) < 1 || actor.destination && Math.hypot(end.x - actor.destination.x, end.y - actor.destination.y) < 1) return false;
  game.lastOrder = index;
  return true;
}

export function commandCop(game, index, point) {
  if (!canCommand(game, "cop") || !canRelayOrder(game, "cop", index)) return false;
  const cop = game.cops[index];
  const target = roadTarget(game, point);
  if (!cop || !target || game.phase !== "playing") return false;
  const network = navigation(game, cop, target, false);
  const path = pathTo(game, network, network.to);
  if (!path || !recordOrder(game, "cop", index, path)) return false;
  cop.routePoints = path;
  cop.destination = { ...target };
  cop.moving = path.length > 0;
  cop.blocked = false;
  return true;
}

export function holdCop(game, index) {
  if (!canCommand(game, "cop")) return false;
  const cop = game.cops[index];
  if (!cop || game.phase !== "playing") return false;
  cop.routePoints = [];
  cop.destination = null;
  cop.moving = false;
  cop.blocked = false;
  return true;
}

export function commandRobber(game, index, point) {
  if (!canCommand(game, "robber") || !canRelayOrder(game, "robber", index)) return false;
  const actor = game.robbers[index], target = roadTarget(game, point);
  if (!actor || actor.caught || actor.escaped || !target || game.phase !== "playing") return false;
  const network = navigation(game, actor, target, true);
  const path = pathTo(game, network, network.to);
  if (!path || !recordOrder(game, "robber", index, path)) return false;
  actor.routePoints = path; actor.destination = {...target}; actor.moving = path.length > 0; actor.blocked = false;
  return true;
}
export function holdRobber(game, index) {
  if (!canCommand(game, "robber")) return false;
  const actor = game.robbers[index];
  if (!actor || actor.caught || actor.escaped || game.phase !== "playing") return false;
  actor.routePoints = []; actor.destination = null; actor.moving = false; actor.blocked = false;
  return true;
}
function pursue(game) {
  if (!canCommand(game, "cop")) return;
  const active = game.robbers.filter(actor => !actor.caught && !actor.escaped);
  if (!active.length) return;
  // Enclose one target first. Routes treat live opponents as obstacles, just as movement does.
  const routing = { ...game, cops: active };
  function planFor(robber) {
    const targets = [], distance = BODY_GAP + 6;
    const visit = (edgeId, t, direction, remaining) => {
      const edge = game.graph.edges[edgeId], available = (direction > 0 ? 1 - t : t) * edge.length;
      if (available >= remaining) { targets.push(edgePoint(game.graph, edgeId, t + direction * remaining / edge.length)); return; }
      const node = direction > 0 ? edge.b : edge.a;
      for (const next of game.graph.adjacent[node]) if (next.edge !== edgeId) {
        const segment = game.graph.edges[next.edge], forward = segment.a === node;
        visit(next.edge, forward ? 0 : 1, forward ? 1 : -1, remaining - available);
      }
    };
    visit(robber.edge, robber.t, -1, distance);
    visit(robber.edge, robber.t, 1, distance);
    if (!targets.length || targets.length > game.cops.length) return null;
    // The capture rule needs a nearby partner even in a dead end.
    if (targets.length === 1) targets.push(targets[0]);
    const routes = targets.map(target => game.cops.map(cop => {
      const network = navigation(routing, cop, target, true);
      return { path: pathTo(game, network, network.to), distance: network.distances[network.to] };
    }));
    let best = null, bestCost = Infinity;
    const assign = (target, used, chosen, cost) => {
      if (cost >= bestCost) return;
      if (target === targets.length) { best = [...chosen]; bestCost = cost; return; }
      for (let cop = 0; cop < game.cops.length; cop++) if (!used.includes(cop) && routes[target][cop].path) {
        assign(target + 1, [...used, cop], [...chosen, cop], cost + routes[target][cop].distance);
      }
    };
    assign(0, [], [], 0);
    return best ? { robber, targets, routes, assigned: best, cost: bestCost } : null;
  }
  let plan = active.find(actor => actor.id === game.aiTarget);
  plan = plan && planFor(plan);
  if (!plan) plan = active.map(planFor).filter(Boolean).sort((a, b) => a.cost - b.cost)[0];
  if (!plan) {
    // Keep pressure on moving formations until a complete approach opens.
    for (const cop of game.cops) commandCop(game, cop.id, [...active].sort((a, b) => roadDistance(game, cop, a) - roadDistance(game, cop, b))[0]);
    return;
  }
  game.aiTarget = plan.robber.id;
  for (const cop of game.cops) {
    let target = plan.assigned.indexOf(cop.id);
    if (target < 0) target = plan.routes.map((routes, index) => ({ index, route: routes[cop.id] })).filter(item => item.route.path).sort((a, b) => a.route.distance - b.route.distance)[0]?.index;
    if (target === undefined) continue;
    const path = plan.routes[target][cop.id].path;
    cop.routePoints = path;
    cop.destination = { ...plan.targets[target] };
    cop.moving = path.length > 0;
    cop.blocked = false;
  }
}

function nearestCop(game, point) {
  return Math.min(...game.cops.map((cop) => roadDistance(game, point, cop)));
}

function chooseEscape(game, robber) {
  const threatened = nearestCop(game, robber) < 190;
  if (
    !game.exits.length &&
    !threatened &&
    robber.routePoints.length &&
    !robber.blocked
  )
    return;
  const network = navigation(game, robber, null, true, true);
  let best = -1;
  let bestScore = -Infinity;
  let exitDistance = Infinity;
  robber.exitTarget = null;
  for (const exit of game.exits) {
    const travel = network.distances[exit.node];
    if (travel < exitDistance && nearestCop(game, exit) > EXIT_GUARD_GAP) {
      best = exit.node;
      exitDistance = travel;
    }
  }
  if (best >= 0) robber.exitTarget = best;
  game.seed = (Math.imul(game.seed, 1664525) + 1013904223) >>> 0;
  for (
    let i = 0;
    robber.exitTarget === null && i < network.vertices.length;
    i++
  ) {
    const travel = network.distances[i];
    if (!Number.isFinite(travel) || travel < 24) continue;
    const raw = network.vertices[i];
    const point = raw.edge === undefined ? nodePoint(game.graph, i) : raw;
    const safety = nearestCop(game, point);
    if (safety < BODY_GAP - EPS) continue;
    let score;
    if (threatened) {
      score = Math.min(safety, 320) * 1.3 - travel * 0.24;
      if (i < game.graph.nodes.length)
        score += Math.min(game.graph.adjacent[i].length, 3) * 5;
      const dx = point.x - robber.x;
      const dy = point.y - robber.y;
      score +=
        ((Math.cos(robber.angle) * dx + Math.sin(robber.angle) * dy) /
          Math.max(1, Math.hypot(dx, dy))) *
        9;
    } else {
      if (i >= game.graph.nodes.length || travel < 75) continue;
      const random =
        ((Math.imul(i + 1, 2654435761) ^ game.seed) >>> 0) / 4294967296;
      score =
        random * 100 -
        Math.abs(travel - 240) * 0.12 +
        Math.min(safety, 320) * 0.1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = i;
    }
  }
  if (best < 0) {
    robber.routePoints = [];
    robber.moving = false;
    return;
  }
  const path = pathTo(game, network, best);
  if (!path) return;
  const angle = path.length
    ? Math.atan2(path[0].y - robber.y, path[0].x - robber.x)
    : robber.angle;
  const turn = Math.abs(
    Math.atan2(Math.sin(angle - robber.angle), Math.cos(angle - robber.angle)),
  );
  if (robber.moving && turn > 2 && game.time - robber.lastTurn > 0.7) {
    robber.lastTurn = game.time;
    game.events.push({
      type: "turn",
      id: robber.id,
      robberId: robber.id,
      x: robber.x,
      y: robber.y,
      time: game.time,
    });
  }
  robber.routePoints = path;
  robber.destination = path.length ? { ...path.at(-1) } : null;
}

function moveActor(game, actor, distance, opponents) {
  actor.moving = false;
  actor.blocked = false;
  while (distance > EPS && actor.routePoints.length) {
    const target = actor.routePoints[0];
    const remaining = pointDistance(actor, target);
    if (remaining < EPS) {
      Object.assign(actor, {
        x: target.x,
        y: target.y,
        edge: target.edge,
        t: target.t,
      });
      actor.routePoints.shift();
      continue;
    }
    const amount = Math.min(distance, remaining);
    const { a, b } = game.graph.edges[target.edge];
    const start = game.graph.nodes[a];
    const end = game.graph.nodes[b];
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const initialT =
      ((actor.x - start.x) * dx + (actor.y - start.y) * dy) /
      (dx * dx + dy * dy);
    const candidateAt = (fraction) =>
      edgePoint(
        game.graph,
        target.edge,
        initialT + (((target.t - initialT) * amount) / remaining) * fraction,
      );
    const limits = opponents.map((opponent) =>
      Math.min(BODY_GAP, roadDistance(game, actor, opponent)),
    );
    const valid = (candidate) =>
      opponents.every(
        (opponent, i) =>
          roadDistance(game, candidate, opponent) >= limits[i] - EPS,
      );
    let fraction = 1;
    if (!valid(candidateAt(1))) {
      let low = 0;
      let high = 1;
      for (let i = 0; i < 20; i++) {
        const middle = (low + high) / 2;
        if (valid(candidateAt(middle))) low = middle;
        else high = middle;
      }
      fraction = low;
      actor.blocked = true;
    }
    const moved = amount * fraction;
    if (moved > EPS) {
      actor.angle = Math.atan2(target.y - actor.y, target.x - actor.x);
      Object.assign(actor, candidateAt(fraction));
      actor.moving = true;
    }
    distance -= moved;
    if (fraction < 1) break;
    if (amount >= remaining - EPS) actor.routePoints.shift();
  }
  if (!actor.routePoints.length) actor.destination = null;
}

function captureGeometry(game) {
  const { graph } = game;
  const blockedNodes = new Set();
  graph.nodes.forEach((_, node) => {
    if (
      game.cops.some((cop) => distanceToNode(game, cop, node) < BODY_GAP - EPS)
    )
      blockedNodes.add(node);
  });
  const uncovered = (radius) =>
    graph.edges.map(({ a, b, length }, id) => {
      const covered = [];
      for (const cop of game.cops) {
        const fromA = radius - distanceToNode(game, cop, a);
        const fromB = radius - distanceToNode(game, cop, b);
        if (fromA >= 0) covered.push([0, Math.min(length, fromA)]);
        if (fromB >= 0) covered.push([Math.max(0, length - fromB), length]);
        if (cop.edge === id)
          covered.push([
            Math.max(0, cop.t * length - radius),
            Math.min(length, cop.t * length + radius),
          ]);
      }
      covered.sort((x, y) => x[0] - y[0]);
      const intervals = [];
      let end = 0;
      for (const [a, b] of covered) {
        if (a > end + EPS) intervals.push([end, a]);
        end = Math.max(end, b);
      }
      if (end < length - EPS) intervals.push([end, length]);
      return intervals;
    });
  // Collision and reachability use the same body radius, including cops just before a junction.
  return {
    free: uncovered(BODY_GAP),
    blockedNodes,
    safe: uncovered(CAPTURE_RADIUS),
  };
}

// The HUD and simulation share this diagnosis, so a hint never invents another capture rule.
export function captureStatus(game, robber, geometry = captureGeometry(game)) {
  // One officer can block a lane, but an arrest needs a nearby partner.
  // Two capture ranges can meet up to 2 * CAPTURE_RADIUS along the road.
  const nearby = game.cops.filter((cop) => roadDistance(game, cop, robber) <= CAPTURE_RADIUS * 2).length;
  if (nearby < 2) return { nearby, enclosed: false, gap: null };
  const { free, blockedNodes, safe } = geometry;
  const queue = [];
  const visited = new Set();
  const inspect = (edgeId, position) => {
    const edge = game.graph.edges[edgeId];
    const [lo, hi] = free[edgeId].find(
      ([a, b]) => position >= a - EPS && position <= b + EPS,
    ) ?? [position, position];
    const gap = safe[edgeId].find(([a, b]) => Math.min(b, hi) - Math.max(a, lo) > EPS);
    if (gap) return {
      from: edgePoint(game.graph, edgeId, Math.max(gap[0], lo) / edge.length),
      to: edgePoint(game.graph, edgeId, Math.min(gap[1], hi) / edge.length),
    };
    if (lo < EPS && !blockedNodes.has(edge.a) && !visited.has(edge.a)) {
      visited.add(edge.a);
      queue.push(edge.a);
    }
    if (
      hi > edge.length - EPS &&
      !blockedNodes.has(edge.b) &&
      !visited.has(edge.b)
    ) {
      visited.add(edge.b);
      queue.push(edge.b);
    }
    return null;
  };
  const edge = game.graph.edges[robber.edge];
  let gap = inspect(robber.edge, robber.t * edge.length);
  if (gap) return { nearby, enclosed: false, gap };
  for (let i = 0; i < queue.length; i++) {
    const node = queue[i];
    for (const link of game.graph.adjacent[node]) {
      const edge = game.graph.edges[link.edge];
      gap = inspect(link.edge, edge.a === node ? 0 : edge.length);
      if (gap) return { nearby, enclosed: false, gap };
    }
  }
  return { nearby, enclosed: true, gap: null };
}

export function stepGame(game, dt) {
  if (game.phase !== "playing" || !Number.isFinite(dt) || dt <= 0) return;
  recordCheckpoint(game);
  // A suspended tab never receives a long catch-up simulation; the UI also pauses on visibility changes.
  let remaining = Math.min(dt, 1);
  while (remaining > EPS && game.phase === "playing") {
    const slice = Math.min(remaining, 1 / 120);
    remaining -= slice;
    game.time += slice;
    const active = game.robbers.filter(
      (robber) => !robber.caught && !robber.escaped,
    );
    if (game.ai && game.playerRole === "robber") {
      game.aiRethink -= slice;
      if (game.aiRethink <= 0) { pursue(game); game.aiRethink = PURSUIT_REPLAN_SECONDS; }
    }
    for (const robber of active) {
      robber.rethink -= slice;
      if (game.ai && game.playerRole !== "robber" && robber.capture === 0 && robber.rethink <= 0) {
        chooseEscape(game, robber);
        robber.rethink = 0.32;
      }
      if (robber.capture === 0 && canCommand(game, "robber"))
        moveActor(game, robber, game.robberSpeed * slice * (robber.sprintUntil > game.time ? SPRINT_MULTIPLIER : 1), game.cops);
      else robber.moving = false;
    }
    for (const cop of game.cops)
      if (canCommand(game, "cop")) moveActor(game, cop, game.policeSpeed * slice * (cop.sprintUntil > game.time ? SPRINT_MULTIPLIER : 1), active);
    const geometry = captureGeometry(game);
    for (const robber of active) {
      const { enclosed } = captureStatus(game, robber, geometry);
      robber.capture = enclosed
        ? Math.min(1, robber.capture + slice / CAPTURE_SECONDS)
        : 0;
      const exit = game.exits.find(
        (candidate) => roadDistance(game, robber, candidate) < EPS,
      );
      robber.escapeProgress =
        exit && !enclosed && nearestCop(game, exit) > EXIT_GUARD_GAP
          ? Math.min(1, robber.escapeProgress + slice / game.exitHoldSeconds)
          : 0;
      robber.emotion = enclosed
        ? "panic"
        : nearestCop(game, robber) < 150
          ? "alert"
          : game.exits.some(
                (candidate) => roadDistance(game, robber, candidate) < 90,
              )
            ? "escaping"
            : "smug";
      if (robber.capture >= 1 - EPS) {
        robber.capture = 1;
        robber.caught = true;
        robber.escapeProgress = 0;
        robber.exitTarget = null;
        robber.emotion = "caught";
        robber.moving = false;
        robber.routePoints = [];
        robber.destination = null;
        game.events.push({
          type: "capture",
          id: robber.id,
          robberId: robber.id,
          x: robber.x,
          y: robber.y,
          time: game.time,
        });
      } else if (robber.escapeProgress >= 1 - EPS) {
        robber.escapeProgress = 1;
        robber.escaped = true;
        // Human orders do not set the AI's exitTarget. The renderer needs the
        // actual crossed exit for the escape animation and result screen.
        robber.exitTarget = exit.node;
        robber.emotion = "escaped";
        robber.routePoints = [];
        robber.destination = null;
        game.phase = "lost";
        for (const actor of [...game.cops, ...game.robbers])
          actor.moving = false;
        game.events.push(
          {
            type: "escape",
            id: robber.id,
            robberId: robber.id,
            exitNode: exit.node,
            x: robber.x,
            y: robber.y,
            time: game.time,
          },
          {
            type: "lose",
            robberId: robber.id,
            exitNode: exit.node,
            time: game.time,
          },
        );
        break;
      }
    }
    if (game.phase === "playing" && game.level.timeLimit && game.time >= game.level.timeLimit && !game.robbers.every(r => r.caught)) {
      game.phase = "lost";
      for (const actor of [...game.cops, ...game.robbers]) actor.moving = false;
      game.events.push({type:"lose", reason:"timeout", time:game.time});
    }
    if (
      game.phase === "playing" &&
      game.robbers.every((robber) => robber.caught)
    ) {
      game.phase = "won";
      for (const cop of game.cops) cop.moving = false;
      game.events.push({ type: "win", time: game.time });
    }
  }
}
