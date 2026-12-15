import { gate } from './core/arena.js';
import type { Tetracube } from './Tetracube';
import { C } from './TetracubeView';
import type { Vec } from './core/engine.js';

// The small plan follows camera yaw. Dark cells show spaces in the first
// incomplete layer. Outlines show the active footprint without hiding gaps.
export class OrbitRadar {
  opponentKey = '';
  opponentFloor: ReturnType<typeof gate> | null = null;
  opponentPose = '';
  previous: Vec[] = [];
  current: Vec[] = [];
  movedAt = 0;
  draw(g: Tetracube, x: number, y: number, w: number, h: number, opponent = false, large = false) {
    const u = g.ui,
      m = g.hub.match;
    let [cols, rows] = g.state.dims;
    let board = g.state.board;
    let active: Vec[];
    if (opponent) {
      const lane = m.other;
      const key = [m.epoch, m.state.seed, lane.stars, lane.turn].join(':');
      if (this.opponentKey !== key || !this.opponentFloor) {
        this.opponentKey = key;
        this.opponentFloor = gate(m.state.seed, Math.min(4, lane.stars));
        this.opponentPose = '';
        this.current = [];
      }
      board = this.opponentFloor.board;
      rows = cols = this.opponentFloor.side;
      const pose = JSON.stringify(lane.active);
      if (this.opponentPose !== pose) {
        this.opponentPose = pose;
        this.previous = this.current;
        this.current =
          lane.active?.cells.map((v: Vec) => v.map((n, i) => n + lane.active.pos[i])) || [];
        this.movedAt = g.time;
      }
      const t =
        g.reducedMotion || this.previous.length !== this.current.length
          ? 1
          : Math.min(1, (g.time - this.movedAt) / 0.125);
      active =
        t >= 1
          ? this.current
          : this.current.map((v, i) =>
              v.map((n, k) => n + (this.previous[i][k] - n) * (1 - t) ** 3),
            );
    } else active = g.state.ghost();
    const angle = u.projection.camera.yaw;
    const c = Math.cos(angle),
      s = Math.sin(angle);
    const pitch = 0.79;
    const size = Math.min(
      (w - 4) / (Math.abs(c) * cols + Math.abs(s) * rows),
      (h - 4) / pitch / (Math.abs(c) * rows + Math.abs(s) * cols),
    );
    const at = (a: number, b: number) => {
      const dx = a - cols / 2,
        dy = b - rows / 2;
      return { x: x + (dx * c - dy * s) * size, y: y + (dx * s + dy * c) * size * pitch };
    };
    const quad = (i: number, j: number, k = 0.05) => [
      at(i + k, j + k),
      at(i + 1 - k, j + k),
      at(i + 1 - k, j + 1 - k),
      at(i + k, j + 1 - k),
    ];
    const level =
      large && !g.inArena && !g.level && active.length ? Math.min(...active.map((c) => c[2])) : 0;
    const filled = new Map(
      board.filter((cell) => cell.z === level).map((cell) => [cell.x + cell.y * cols, cell.color]),
    );
    const aligned = !opponent && u.onTarget;
    const tint = aligned ? '#ffdf5e' : opponent ? '#ff90bc' : '#58ffe5';
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const full = filled.has(j * cols + i);
        const shape = quad(i, j);
        u.polygon(
          shape,
          full
            ? large
              ? u.tint(filled.get(j * cols + i)!)
              : opponent
                ? '#724d89'
                : '#425caa'
            : '#060f32',
          '',
          0,
          3,
        );
        if (!full && (large || !opponent)) {
          u.path([...shape, shape[0]], large ? '#ffa958' : '#ffe5a2', large ? 1.6 : 0.82, 3);
        } else if (large) u.line(shape[0], shape[1], '#ffffff99', 1.45, 3);
      }
    for (const [i, j] of active) {
      const footprint = quad(i, j, large ? 0.095 : 0.075);
      u.polygon(footprint, tint + (aligned ? 'ed' : large ? 'b2' : '81'), '', 0, 3);
      u.path(
        [...footprint, footprint[0]],
        large && !aligned ? '#f5fffc' : tint,
        large ? 2.6 : 1.1,
        3,
      );
      if (large) {
        const center = at(i + 0.5, j + 0.5);
        u.dot(
          center.x,
          center.y,
          Math.max(1.6, Math.min(5, size * 0.112)),
          aligned ? '#fffbe6' : '#164372',
          '',
          0,
          4,
        );
      }
    }
    const cy = y - 1,
      ix = x + w * 0.5 + 6;
    if (large) return level;
    if (aligned) u.icon('check', ix, cy, 15, C.amber);
    else if (opponent) u.cat('rival-cat', 7, ix, cy, Math.min(28, h - 6));
  }
}
