// Each player takes one independent run. The handoff page has no running clock.
export const RELAY_LIMIT = 90;
export type Turn = { actor: string; won: boolean; floors: number; bells: number; seconds: number };
export function compareTurns(a: Turn, b: Turn) {
  if (a.won !== b.won) return a.won ? 1 : -1;
  const speed = a.won ? Math.round(b.seconds * 100) - Math.round(a.seconds * 100) : 0;
  return speed || a.floors - b.floors || a.bells - b.bells;
}
export class Relay {
  turns: Turn[] = [];
  actor: string;
  constructor(id: string) {
    this.actor = id;
  }
  change(owned: string[]) {
    if (!owned.length) return;
    this.actor = owned[(owned.indexOf(this.actor) + 1) % owned.length];
  }
  record(state: { status: string; totalFloors: number; bells: number; elapsed: number }) {
    if (this.turns.length >= 2 || (state.status === 'playing' && state.elapsed < RELAY_LIMIT))
      return false;
    this.turns.push({
      actor: this.actor,
      won: state.status === 'won',
      floors: state.totalFloors,
      bells: state.bells,
      seconds: Math.min(RELAY_LIMIT, state.elapsed),
    });
    return true;
  }
  get winner() {
    if (this.turns.length !== 2) return;
    const diff = compareTurns(this.turns[0], this.turns[1]);
    return diff > 0 ? 1 : diff < 0 ? 2 : 0;
  }
}
export function invitedRoom(code: unknown) {
  return typeof code === 'string' && /^[0-9A-F]{12}$/.test(code) ? code : '';
}
