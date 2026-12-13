import { createCarromRooms } from '../src/carrom/rooms.js';
import type { Engine, Level, Repository, Room } from '../src/carrom/types.js';

const engineUrl = new URL('../../../games/local/carrom-club/src/friends-core.mjs', import.meta.url)
  .href;
const levelsUrl = new URL(
  '../../../games/local/carrom-club/src/friends-content.mjs',
  import.meta.url,
).href;
const engine = (await import(engineUrl)) as Engine;
const { FRIEND_LEVELS } = (await import(levelsUrl)) as { FRIEND_LEVELS: Level[] };

function setup() {
  const rooms = new Map<string, Room>();
  let time = 1_000;
  const repository: Repository = {
    async create(room) {
      rooms.set(room.code, structuredClone(room));
    },
    async name(id) {
      return `棋友 ${id}`;
    },
    async mutate(code, change) {
      if (code === null) throw new Error('Random selection requires the database fixture');
      const room = structuredClone(rooms.get(code)!);
      const result = change(room);
      rooms.set(code, room);
      return structuredClone(result);
    },
  };
  const store = createCarromRooms(repository, engine, FRIEND_LEVELS, () => time);
  return {
    store,
    rooms,
    advance(ms: number) {
      time += ms;
    },
  };
}

export { setup, FRIEND_LEVELS };
